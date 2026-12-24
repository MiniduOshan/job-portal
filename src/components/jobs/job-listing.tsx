"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { JobCard } from "@/components/jobs/job-card";
import { JobsFilterForm } from "@/components/jobs/jobs-filter-form";
import { PaginationNav } from "@/components/jobs/pagination-nav";
import { Button } from "@/components/ui/button";
import { readFilters } from "@/lib/job-filters";
import type { JobSummary, PaginatedResult } from "@/modules/jobs/job.types";
import { filterJobs } from "@/lib/filter-jobs";

interface ListingProps {
  categories: { name: string; slug: string }[];
  locations: string[];
}

export function StaticJobListing({ jobs, ...props }: ListingProps & { jobs: JobSummary[] }) {
  const params = useSearchParams();
  const filters = readFilters(Object.fromEntries(params));
  const items = filterJobs(jobs, filters);
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(filters.page, totalPages);
  const result = {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length,
    page,
    pageSize,
    totalPages,
  };
  return <JobListing {...props} result={result} filters={filters} />;
}

export function JobListing({ categories, locations, result, filters }: ListingProps & {
  result: PaginatedResult<JobSummary>;
  filters: ReturnType<typeof readFilters>;
}) {
  const {
    query = "",
    categorySlug = "",
    location = "",
    employmentType = "",
    workMode = "",
    featured = false,
  } = filters;
  const hasFilters = Boolean(
    query || categorySlug || location || employmentType || workMode || featured
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-border pb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Active Listings
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Open Job Vacancies
        </h1>
        <p className="mt-2 text-sm text-muted">
          Showing {result.total} active {result.total === 1 ? "position" : "positions"}. Expired and
          archived listings are automatically removed.
        </p>
      </div>

      {/* Filters Form */}
      <JobsFilterForm
        categories={categories}
        locations={locations}
        query={query}
        categorySlug={categorySlug}
        location={location}
        employmentType={employmentType}
        workMode={workMode}
        featured={featured}
        hasFilters={hasFilters}
      />

      {/* Results */}
      {result.items.length > 0 ? (
        <div className="grid gap-4">
          {result.items.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border-strong bg-surface p-12 text-center">
          <h2 className="text-lg font-semibold text-foreground">No matching vacancies found</h2>
          <p className="mt-1.5 text-sm text-muted">
            Try removing one of your filters or searching with a broader keyword.
          </p>
          <div className="mt-5">
            <Button asChild variant="outline">
              <Link href="/jobs">View all open jobs</Link>
            </Button>
          </div>
        </div>
      )}

      <PaginationNav
        basePath="/jobs"
        page={result.page}
        totalPages={result.totalPages}
        searchParams={{
          q: query || undefined,
          category: categorySlug || undefined,
          location: location || undefined,
          type: employmentType || undefined,
          mode: workMode || undefined,
          featured: featured ? "true" : undefined,
        }}
      />
    </div>
  );
}
