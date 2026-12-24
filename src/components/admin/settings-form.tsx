"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveSettingsAction } from "@/modules/admin/admin.actions";
import type { SiteSettingsMap } from "@/modules/settings/settings.service";

interface SettingsFormProps {
  initialSettings: SiteSettingsMap;
  canEdit: boolean;
}

export function SettingsForm({ initialSettings, canEdit }: SettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState<SiteSettingsMap>(initialSettings);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await saveSettingsAction(values);
      if (!res.ok) {
        setMessage({ type: "err", text: res.error ?? "Failed to save settings." });
        return;
      }
      setMessage({ type: "ok", text: "Site settings saved successfully." });
      router.refresh();
    });
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Publication Settings</CardTitle>
        <CardDescription>
          Control public masthead branding, contact email, and announcement banner.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {message ? (
            <div
              role="status"
              className={
                message.type === "ok"
                  ? "flex items-center gap-2 rounded-md border border-emerald-200 bg-success-soft px-3 py-2 text-sm text-success"
                  : "flex items-center gap-2 rounded-md border border-red-200 bg-danger-soft px-3 py-2 text-sm text-danger"
              }
            >
              {message.type === "ok" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          ) : null}

          {!canEdit ? (
            <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Only users with the <strong>ADMIN</strong> role can modify site settings.
            </div>
          ) : null}

          <div>
            <Label htmlFor="site_name">Site Name</Label>
            <Input
              id="site_name"
              value={values.site_name}
              onChange={(e) => setValues((v) => ({ ...v, site_name: e.target.value }))}
              disabled={!canEdit}
              required
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="site_tagline">Homepage Headline</Label>
            <Input
              id="site_tagline"
              value={values.site_tagline}
              onChange={(e) => setValues((v) => ({ ...v, site_tagline: e.target.value }))}
              disabled={!canEdit}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="site_description">Site Description</Label>
            <Textarea
              id="site_description"
              value={values.site_description}
              onChange={(e) => setValues((v) => ({ ...v, site_description: e.target.value }))}
              disabled={!canEdit}
              className="mt-1.5 min-h-[90px]"
            />
          </div>

          <div>
            <Label htmlFor="contact_email">Editorial Contact Email</Label>
            <Input
              id="contact_email"
              type="email"
              value={values.contact_email}
              onChange={(e) => setValues((v) => ({ ...v, contact_email: e.target.value }))}
              disabled={!canEdit}
              required
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="announcement_banner">Top Announcement Banner (Optional)</Label>
            <Input
              id="announcement_banner"
              value={values.announcement_banner ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, announcement_banner: e.target.value }))}
              placeholder="Leave blank to hide the banner."
              disabled={!canEdit}
              className="mt-1.5"
            />
          </div>

          {canEdit ? (
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Settings
            </Button>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
