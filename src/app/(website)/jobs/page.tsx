import type { Metadata } from "next";
import Link from "next/link";
import type { EmploymentType, WorkMode } from "@prisma/client";
import { X } from "lucide-react";
import { JobCard } from "@/components/jobs/job-card";
import { PaginationNav } from "@/components/jobs/pagination-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { jobService } from "@/modules/jobs/job.service";
import { categoryService } from "@/modules/categories/category.service";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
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
  const employmentTypeRaw = getParam(params.type) as EmploymentType | "";
  const workModeRaw = getParam(params.mode) as WorkMode | "";
  const featured = getParam(params.featured) === "true";
  const page = parsePaginationParam(params.page, 1);

  const [categories, locations, result] = await Promise.all([
    categoryService.listPublic(),
    jobService.listLocations(),
    jobService.listPublic({
      query: query || undefined,
      categorySlug: categorySlug || undefined,
      location: location || undefined,
      employmentType: employmentTypeRaw || undefined,
      workMode: workModeRaw || undefined,
      featured: featured || undefined,
      page,
      pageSize: 10,
    }),
  ]);

  const hasFilters = Boolean(
    query || categorySlug || location || employmentTypeRaw || workModeRaw || featured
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
      <form
        action="/jobs"
        method="GET"
        className="mb-8 grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="lg:col-span-2">
          <label htmlFor="q" className="mb-1 block text-xs font-medium text-muted">
            Keyword or Title
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={query}
            placeholder="e.g. Engineer, Designer..."
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-xs font-medium text-muted">
            Category
          </label>
          <Select id="category" name="category" defaultValue={categorySlug}>
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="location" className="mb-1 block text-xs font-medium text-muted">
            Location
          </label>
          <Input
            id="location"
            name="location"
            list="jobs-location-list"
            defaultValue={location}
            placeholder="Any location"
          />
          <datalist id="jobs-location-list">
            {locations.map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="type" className="mb-1 block text-xs font-medium text-muted">
            Type
          </label>
          <Select id="type" name="type" defaultValue={employmentTypeRaw}>
            <option value="">All types</option>
            {(Object.keys(EMPLOYMENT_TYPE_LABELS) as EmploymentType[]).map((key) => (
              <option key={key} value={key}>
                {EMPLOYMENT_TYPE_LABELS[key]}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="mode" className="mb-1 block text-xs font-medium text-muted">
            Work Mode
          </label>
          <Select id="mode" name="mode" defaultValue={workModeRaw}>
            <option value="">Any mode</option>
            {(Object.keys(WORK_MODE_LABELS) as WorkMode[]).map((key) => (
              <option key={key} value={key}>
                {WORK_MODE_LABELS[key]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:col-span-2 lg:col-span-6">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
            <input
              type="checkbox"
              name="featured"
              value="true"
              defaultChecked={featured}
              className="h-4 w-4 rounded border-border-strong accent-primary"
            />
            Featured roles only
          </label>

          <div className="flex items-center gap-2">
            {hasFilters ? (
              <Link
                href="/jobs"
                className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-surface px-3 text-xs font-medium text-muted hover:bg-surface-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear filters
              </Link>
            ) : null}
            <Button type="submit" size="sm" className="h-9 px-5">
              Apply Filters
            </Button>
          </div>
        </div>
      </form>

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
          type: employmentTypeRaw || undefined,
          mode: workModeRaw || undefined,
          featured: featured ? "true" : undefined,
        }}
      />
    </div>
  );
}
