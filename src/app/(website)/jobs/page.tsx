import type { Metadata } from "next";
import Link from "next/link";
import type { EmploymentType, WorkMode } from "@prisma/client";
import { JobCard } from "@/components/jobs/job-card";
import { JobsFilterForm } from "@/components/jobs/jobs-filter-form";
import { PaginationNav } from "@/components/jobs/pagination-nav";
import { Button } from "@/components/ui/button";
import { jobService } from "@/modules/jobs/job.service";
import { categoryService } from "@/modules/categories/category.service";
import {
  EMPLOYMENT_TYPE_VALUES,
  WORK_MODE_VALUES,
  parseEnumParam,
  parsePaginationParam,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Browse Open Jobs",
  description: "Search and filter verified, active job vacancies by title, category, location, and work mode.",
};

interface JobsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const params = await searchParams;
  const query = getParam(params.q);
  const categorySlug = getParam(params.category);
  const location = getParam(params.location);
  const employmentType = parseEnumParam<EmploymentType>(
    getParam(params.type),
    EMPLOYMENT_TYPE_VALUES
  );
  const workMode = parseEnumParam<WorkMode>(getParam(params.mode), WORK_MODE_VALUES);
  const featured = getParam(params.featured) === "true";
  const page = parsePaginationParam(params.page, 1);

  const [categories, locations, result] = await Promise.all([
    categoryService.listPublic(),
    jobService.listLocations(),
    jobService.listPublic({
      query: query || undefined,
      categorySlug: categorySlug || undefined,
      location: location || undefined,
      employmentType,
      workMode,
      featured: featured || undefined,
      page,
      pageSize: 10,
    }),
  ]);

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
        employmentType={employmentType ?? ""}
        workMode={workMode ?? ""}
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
          type: employmentType,
          mode: workMode,
          featured: featured ? "true" : undefined,
        }}
      />
    </div>
  );
}
