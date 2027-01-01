"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AdminRole } from "@prisma/client";
import { AlertCircle, Loader2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import {
  createCompanyAction,
  deleteCompanyAction,
  updateCompanyAction,
} from "@/modules/admin/admin.actions";
import { isAdminOrAbove } from "@/modules/auth/roles";
import { slugify } from "@/lib/utils";

interface CompanyItem {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  website: string | null;
  location: string | null;
  description: string | null;
  _count: { jobs: number };
}

interface CompanyManagerProps {
  companies: CompanyItem[];
  role: AdminRole;
}

export function CompanyManager({ companies, role }: CompanyManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [website, setWebsite] = useState("");
  const [location, setLocation] = useState("");
  const [logo, setLogo] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setName("");
    setSlug("");
    setWebsite("");
    setLocation("");
    setLogo("");
    setDescription("");
    setError(null);
  }

  function startEdit(comp: CompanyItem) {
    setEditingId(comp.id);
    setName(comp.name);
    setSlug(comp.slug);
    setWebsite(comp.website ?? "");
    setLocation(comp.location ?? "");
    setLogo(comp.logo ?? "");
    setDescription(comp.description ?? "");
    setError(null);
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Logo upload failed.");
      } else {
        setLogo(data.url);
      }
    } catch {
      setError("Network error while uploading logo.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const payload = { name, slug, website, location, logo, description };
      const res = editingId
        ? await updateCompanyAction(editingId, payload)
        : await createCompanyAction(payload);
      if (!res.ok) {
        setError(res.error ?? "Unable to save company.");
        return;
      }
      resetForm();
      router.refresh();
    });
  }

  function handleDelete(comp: CompanyItem) {
    if (!window.confirm(`Delete company "${comp.name}"? Linked jobs will remain as Direct Employer.`)) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await deleteCompanyAction(comp.id);
      if (!res.ok) {
        setError(res.error ?? "Unable to delete company.");
        return;
      }
      if (editingId === comp.id) resetForm();
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <Card className="h-fit">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>{editingId ? "Edit Company" : "New Company"}</CardTitle>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-muted hover:text-foreground"
              aria-label="Cancel edit"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-200 bg-danger-soft px-3 py-2 text-xs text-danger"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <div>
              <Label htmlFor="comp-name">Company Name *</Label>
              <Input
                id="comp-name"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!editingId) setSlug(slugify(val));
                }}
                placeholder="e.g. Northstar Digital"
                required
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="comp-slug">Slug</Label>
              <Input
                id="comp-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="northstar-digital"
                className="mt-1.5 font-mono text-xs"
              />
            </div>

            <div>
              <Label>Company Logo</Label>
              <div className="mt-1.5 flex items-center gap-3">
                <CompanyAvatar name={name || "CO"} logo={logo || null} size="lg" />
                <div className="flex-1 space-y-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted">
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploading ? "Uploading..." : "Upload Logo"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      onChange={handleLogoUpload}
                      disabled={uploading}
                    />
                  </label>
                  <Input
                    value={logo}
                    onChange={(e) => setLogo(e.target.value)}
                    placeholder="Or paste logo URL"
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="comp-website">Website</Label>
                <Input
                  id="comp-website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://example.com"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="comp-location">HQ Location</Label>
                <Input
                  id="comp-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Colombo, Sri Lanka"
                  className="mt-1.5"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="comp-desc">Description</Label>
              <Textarea
                id="comp-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief company overview shown on job pages."
                className="mt-1.5 min-h-[85px]"
              />
            </div>

            <Button type="submit" className="w-full" disabled={isPending || uploading}>
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {editingId ? "Update Company" : "Add Company"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/70 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Company</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Jobs</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {companies.map((comp) => (
                <tr key={comp.id} className="hover:bg-surface-muted/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <CompanyAvatar name={comp.name} logo={comp.logo} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{comp.name}</p>
                        {comp.website ? (
                          <p className="truncate text-xs text-muted">{comp.website}</p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{comp.location ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant="neutral">{comp._count.jobs}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(comp)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-foreground hover:bg-surface-muted"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {isAdminOrAbove(role) ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(comp)}
                          disabled={isPending}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-danger hover:bg-danger-soft disabled:opacity-40"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {companies.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted">
                    No companies added yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
