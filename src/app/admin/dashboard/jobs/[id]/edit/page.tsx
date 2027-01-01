import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jobService } from "@/modules/jobs/job.service";
import { categoryService } from "@/modules/categories/category.service";
import { companyService } from "@/modules/companies/company.service";
import { JobForm } from "@/components/admin/job-form";
import { isUuid, toDateInputValue } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Job",
  robots: { index: false, follow: false },
};

interface EditJobPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditJobPage({ params }: EditJobPageProps) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [job, categories, companies] = await Promise.all([
    jobService.getAdminById(id),
    categoryService.listAdmin(),
    companyService.listAdmin(),
  ]);

  if (!job) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
          Edit Job Post
        </h1>
        <p className="mt-1 text-sm text-muted">Update vacancy content, status, or SEO metadata.</p>
      </div>

      <JobForm
        jobId={job.id}
        categories={categories}
        companies={companies}
        initialValues={{
          title: job.title,
          slug: job.slug,
          summary: job.summary ?? "",
          description: job.description,
          requirements: job.requirements ?? "",
          categoryId: job.categoryId,
          companyId: job.companyId ?? "",
          location: job.location,
          employmentType: job.employmentType,
          workMode: job.workMode,
          salary: job.salary ?? "",
          applicationUrl: job.applicationUrl ?? "",
          contactEmail: job.contactEmail ?? "",
          contactPhone: job.contactPhone ?? "",
          status: job.status,
          isFeatured: job.isFeatured,
          expiresAt: toDateInputValue(job.expiresAt),
          seoTitle: job.seoTitle ?? "",
          seoDescription: job.seoDescription ?? "",
          tagsInput: job.tags.map((t) => t.tag.name).join(", "),
        }}
      />
    </div>
  );
}
