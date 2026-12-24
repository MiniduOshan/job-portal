import type { Metadata } from "next";
import { categoryService } from "@/modules/categories/category.service";
import { companyService } from "@/modules/companies/company.service";
import { JobForm } from "@/components/admin/job-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Job",
  robots: { index: false, follow: false },
};

export default async function NewJobPage() {
  const [categories, companies] = await Promise.all([
    categoryService.listAdmin(),
    companyService.listAdmin(),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
          Create Job Post
        </h1>
        <p className="mt-1 text-sm text-muted">
          Save as a draft to review later or publish directly to the public website.
        </p>
      </div>

      <JobForm categories={categories} companies={companies} />
    </div>
  );
}
