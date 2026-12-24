import type { EmploymentType, JobStatus, Prisma, WorkMode } from "@prisma/client";

export type JobWithRelations = Prisma.JobGetPayload<{
  include: {
    category: {
      select: { id: true; name: true; slug: true };
    };
    company: {
      select: {
        id: true;
        name: true;
        slug: true;
        logo: true;
        website: true;
        location: true;
        description: true;
      };
    };
    admin: {
      select: { id: true; name: true; email: true };
    };
    tags: {
      include: {
        tag: { select: { id: true; name: true; slug: true } };
      };
    };
  };
}>;

export type JobSummary = Pick<JobWithRelations,
  | "id" | "slug" | "title" | "summary" | "location" | "employmentType" | "workMode"
  | "salary" | "isFeatured" | "publishedAt" | "createdAt" | "company" | "category"
>;

export interface PublicJobFilters {
  query?: string;
  categorySlug?: string;
  companySlug?: string;
  location?: string;
  employmentType?: EmploymentType;
  workMode?: WorkMode;
  featured?: boolean;
  page?: number;
  pageSize?: number;
}

export interface AdminJobFilters {
  query?: string;
  status?: JobStatus;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DashboardMetrics {
  totalJobs: number;
  publishedJobs: number;
  draftJobs: number;
  expiredJobs: number;
  archivedJobs: number;
  featuredJobs: number;
  totalCategories: number;
  totalCompanies: number;
  totalViews: number;
}
