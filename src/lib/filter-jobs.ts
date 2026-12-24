import type { JobSummary, PublicJobFilters } from "@/modules/jobs/job.types";

export function filterJobs<T extends JobSummary>(items: T[], filters: PublicJobFilters) {
  if (filters.query?.trim()) {
    const q = filters.query.trim().toLowerCase();
    items = items.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        (j.summary ?? "").toLowerCase().includes(q) ||
        (j.company?.name ?? "").toLowerCase().includes(q)
    );
  }
  if (filters.categorySlug) {
    items = items.filter((j) => j.category.slug === filters.categorySlug);
  }
  if (filters.companySlug) {
    items = items.filter((j) => j.company?.slug === filters.companySlug);
  }
  if (filters.location?.trim()) {
    const loc = filters.location.trim().toLowerCase();
    items = items.filter((j) => j.location.toLowerCase().includes(loc));
  }
  if (filters.employmentType) {
    items = items.filter((j) => j.employmentType === filters.employmentType);
  }
  if (filters.workMode) {
    items = items.filter((j) => j.workMode === filters.workMode);
  }
  if (filters.featured) {
    items = items.filter((j) => j.isFeatured);
  }

  return items;
}
