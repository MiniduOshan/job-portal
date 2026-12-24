import type { Metadata } from "next";
import { Suspense } from "react";
import { jobService } from "@/modules/jobs/job.service";
import { categoryService } from "@/modules/categories/category.service";
import { staticExport } from "@/config/site";
import { JobListing, StaticJobListing } from "@/components/jobs/job-listing";
import { readFilters } from "@/lib/job-filters";

export const metadata: Metadata = {
  title: "Browse Open Jobs",
  description: "Search and filter verified, active job vacancies by title, category, location, and work mode.",
};

interface JobsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const filters = readFilters(staticExport ? {} : await searchParams);
  const [categories, locations, result] = await Promise.all([
    categoryService.listPublic(),
    jobService.listLocations(),
    jobService.listPublic({ ...filters, pageSize: staticExport ? 50 : 10 }),
  ]);
  const props = { categories, locations };
  const items = result.items.map((job) => ({
    id: job.id,
    slug: job.slug,
    title: job.title,
    summary: job.summary,
    location: job.location,
    employmentType: job.employmentType,
    workMode: job.workMode,
    salary: job.salary,
    isFeatured: job.isFeatured,
    publishedAt: job.publishedAt,
    createdAt: job.createdAt,
    company: job.company,
    category: job.category,
  }));
  const listing = <JobListing {...props} filters={filters} result={{ ...result, items }} />;
  if (staticExport) {
    return (
      <Suspense fallback={listing}>
        <StaticJobListing {...props} jobs={items} />
      </Suspense>
    );
  }
  return listing;
}
