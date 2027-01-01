import type { EmploymentType, WorkMode } from "@prisma/client";
import {
  EMPLOYMENT_TYPE_VALUES,
  WORK_MODE_VALUES,
  parseEnumParam,
  parsePaginationParam,
} from "@/lib/utils";

type Params = Record<string, string | string[] | undefined>;

function getParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export function readFilters(params: Params) {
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

  return {
    query: query || undefined,
    categorySlug: categorySlug || undefined,
    location: location || undefined,
    employmentType,
    workMode,
    featured: featured || undefined,
    page,
  };
}
