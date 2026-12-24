import type { EmploymentType, WorkMode } from "@prisma/client";
import { parsePaginationParam } from "@/lib/utils";

type Params = Record<string, string | string[] | undefined>;

function getParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export function readFilters(params: Params) {
  const query = getParam(params.q);
  const categorySlug = getParam(params.category);
  const location = getParam(params.location);
  const employmentTypeRaw = getParam(params.type) as EmploymentType | "";
  const workModeRaw = getParam(params.mode) as WorkMode | "";
  const featured = getParam(params.featured) === "true";
  const page = parsePaginationParam(params.page, 1);

  return {
    query: query || undefined,
    categorySlug: categorySlug || undefined,
    location: location || undefined,
    employmentType: employmentTypeRaw || undefined,
    workMode: workModeRaw || undefined,
    featured: featured || undefined,
    page,
  };
}
