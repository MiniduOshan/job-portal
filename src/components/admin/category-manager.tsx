"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AdminRole } from "@prisma/client";
import { AlertCircle, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/modules/admin/admin.actions";
import { isAdminOrAbove } from "@/modules/auth/roles";
import { slugify } from "@/lib/utils";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count: { jobs: number };
}

interface CategoryManagerProps {
  categories: CategoryItem[];
  role: AdminRole;
}

export function CategoryManager({ categories, role }: CategoryManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setError(null);
  }

  function startEdit(cat: CategoryItem) {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? "");
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const payload = { name, slug, description };
      const res = editingId
        ? await updateCategoryAction(editingId, payload)
        : await createCategoryAction(payload);
      if (!res.ok) {
        setError(res.error ?? "Unable to save category.");
        return;
      }
      resetForm();
      router.refresh();
    });
  }

  function handleDelete(cat: CategoryItem) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteCategoryAction(cat.id);
      if (!res.ok) {
        setError(res.error ?? "Unable to delete category.");
        return;
      }
      if (editingId === cat.id) resetForm();
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <Card className="h-fit">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>{editingId ? "Edit Category" : "New Category"}</CardTitle>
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
              <Label htmlFor="cat-name">Name *</Label>
              <Input
                id="cat-name"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!editingId) setSlug(slugify(val));
                }}
                placeholder="e.g. Software Engineering"
                required
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="cat-slug">Slug</Label>
              <Input
                id="cat-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="software-engineering"
                className="mt-1.5 font-mono text-xs"
              />
            </div>

            <div>
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short editorial description for the category page."
                className="mt-1.5 min-h-[85px]"
              />
            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {editingId ? "Update Category" : "Create Category"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/70 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Slug</th>
                <th className="px-4 py-3 font-semibold">Jobs</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-surface-muted/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{cat.name}</p>
                    {cat.description ? (
                      <p className="line-clamp-1 text-xs text-muted">{cat.description}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{cat.slug}</td>
                  <td className="px-4 py-3">
                    <Badge variant="neutral">{cat._count.jobs}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-foreground hover:bg-surface-muted"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {isAdminOrAbove(role) ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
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
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted">
                    No categories yet. Add your first category using the form.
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
