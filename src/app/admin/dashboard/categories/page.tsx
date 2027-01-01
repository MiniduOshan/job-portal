import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/modules/auth/auth.service";
import { categoryService } from "@/modules/categories/category.service";
import { CategoryManager } from "@/components/admin/category-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manage Categories",
  robots: { index: false, follow: false },
};

export default async function AdminCategoriesPage() {
  let currentAdmin;
  try {
    currentAdmin = await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  const categories = await categoryService.listAdmin();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
          Categories
        </h1>
        <p className="mt-1 text-sm text-muted">
          Organize job announcements into browsable editorial desks.
        </p>
      </div>

      <CategoryManager categories={categories} role={currentAdmin.role} />
    </div>
  );
}
