import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  AdminJobFilters,
  DashboardMetrics,
  JobWithRelations,
  PaginatedResult,
  PublicJobFilters,
} from "./job.types";

export const publicJobInclude = {
  category: {
    select: { id: true, name: true, slug: true },
  },
  company: {
    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
      website: true,
      location: true,
      description: true,
    },
  },
  tags: {
    include: {
      tag: { select: { id: true, name: true, slug: true } },
    },
  },
} satisfies Prisma.JobInclude;

export const jobInclude = {
  ...publicJobInclude,
  admin: {
    select: { id: true, name: true, email: true },
  },
} satisfies Prisma.JobInclude;

export function activePublicJobWhere(now = new Date()): Prisma.JobWhereInput {
  return {
    status: "PUBLISHED",
    OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
  };
}

export const jobRepository = {
  async findActiveJobs(filters: PublicJobFilters): Promise<PaginatedResult<JobWithRelations>> {
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.min(50, Math.max(1, filters.pageSize ?? 10));
    const skip = (page - 1) * pageSize;
    const now = new Date();

    const andConditions: Prisma.JobWhereInput[] = [activePublicJobWhere(now)];

    if (filters.query?.trim()) {
      const q = filters.query.trim();
      andConditions.push({
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { summary: { contains: q, mode: "insensitive" } },
          { company: { name: { contains: q, mode: "insensitive" } } },
        ],
      });
    }

    if (filters.categorySlug) {
      andConditions.push({ category: { slug: filters.categorySlug } });
    }

    if (filters.companySlug) {
      andConditions.push({ company: { slug: filters.companySlug } });
    }

    if (filters.location?.trim()) {
      andConditions.push({
        location: { contains: filters.location.trim(), mode: "insensitive" },
      });
    }

    if (filters.employmentType) {
      andConditions.push({ employmentType: filters.employmentType });
    }

    if (filters.workMode) {
      andConditions.push({ workMode: filters.workMode });
    }

    if (filters.featured) {
      andConditions.push({ isFeatured: true });
    }

    const where: Prisma.JobWhereInput = { AND: andConditions };

    const [items, total] = await Promise.all([
      prisma.job.findMany({
        where,
        include: publicJobInclude,
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
      prisma.job.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async findDistinctActiveLocations(): Promise<string[]> {
    const rows = await prisma.job.findMany({
      where: activePublicJobWhere(),
      select: { location: true },
      distinct: ["location"],
      orderBy: { location: "asc" },
    });
    return rows.map((r) => r.location).filter(Boolean);
  },

  async findBySlug(slug: string): Promise<JobWithRelations | null> {
    return prisma.job.findUnique({
      where: { slug },
      include: publicJobInclude,
    });
  },

  async findById(id: string): Promise<JobWithRelations | null> {
    return prisma.job.findUnique({
      where: { id },
      include: jobInclude,
    });
  },

  async findRelatedJobs(jobId: string, categoryId: string, take = 4): Promise<JobWithRelations[]> {
    const sameCategory = await prisma.job.findMany({
      where: {
        ...activePublicJobWhere(),
        categoryId,
        id: { not: jobId },
      },
      include: publicJobInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take,
    });

    if (sameCategory.length >= take) return sameCategory;

    const excludeIds = [jobId, ...sameCategory.map((j) => j.id)];
    const fallback = await prisma.job.findMany({
      where: {
        ...activePublicJobWhere(),
        id: { notIn: excludeIds },
      },
      include: publicJobInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: take - sameCategory.length,
    });

    return [...sameCategory, ...fallback];
  },

  async incrementViewCount(id: string): Promise<void> {
    await prisma.job.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
  },

  async findAdminJobs(filters: AdminJobFilters): Promise<PaginatedResult<JobWithRelations>> {
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? 15));
    const skip = (page - 1) * pageSize;

    const where: Prisma.JobWhereInput = {};
    if (filters.query?.trim()) {
      const q = filters.query.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
        { company: { name: { contains: q, mode: "insensitive" } } },
      ];
    }
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    const [items, total] = await Promise.all([
      prisma.job.findMany({
        where,
        include: jobInclude,
        orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
      prisma.job.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const now = new Date();
    const [
      totalJobs,
      publishedActive,
      draftJobs,
      explicitOrPastExpired,
      archivedJobs,
      featuredJobs,
      totalCategories,
      totalCompanies,
      viewsAgg,
    ] = await Promise.all([
      prisma.job.count(),
      prisma.job.count({ where: activePublicJobWhere(now) }),
      prisma.job.count({ where: { status: "DRAFT" } }),
      prisma.job.count({
        where: {
          OR: [
            { status: "EXPIRED" },
            { status: "PUBLISHED", expiresAt: { lte: now } },
          ],
        },
      }),
      prisma.job.count({ where: { status: "ARCHIVED" } }),
      prisma.job.count({ where: { ...activePublicJobWhere(now), isFeatured: true } }),
      prisma.category.count(),
      prisma.company.count(),
      prisma.job.aggregate({ _sum: { viewCount: true } }),
    ]);

    return {
      totalJobs,
      publishedJobs: publishedActive,
      draftJobs,
      expiredJobs: explicitOrPastExpired,
      archivedJobs,
      featuredJobs,
      totalCategories,
      totalCompanies,
      totalViews: viewsAgg._sum.viewCount ?? 0,
    };
  },

  async findAllEligibleSitemapJobs(): Promise<Array<{ slug: string; updatedAt: Date }>> {
    return prisma.job.findMany({
      where: activePublicJobWhere(),
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });
  },
};
