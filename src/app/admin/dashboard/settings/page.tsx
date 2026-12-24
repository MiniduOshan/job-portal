import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { settingsService } from "@/modules/settings/settings.service";
import { SettingsForm } from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Site Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const [session, settings] = await Promise.all([auth(), settingsService.getAll()]);
  const canEdit = session?.user?.role === "ADMIN";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage public site branding, contact email, and announcement banner.
        </p>
      </div>

      <SettingsForm initialSettings={settings} canEdit={canEdit} />
    </div>
  );
}
