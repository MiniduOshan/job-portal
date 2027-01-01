import type { JobStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { jobFormSchema, type JobFormInput } from "./job.schema";
import { jobInclude, jobRepository } from "./job.repository";
import type { AdminJobFilters, PublicJobFilters } from "./job.types";

async function ensureUniqueJobSlug(base: string, excludeId?: string): Promise<string> {
  const normalized = slugify(base) || `job-${Date.now()}`;
  let candidate = normalized;
  let counter = 1;

  while (true) {
    const existing = await prisma.job.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return candidate;
    counter += 1;
    candidate = `${normalized}-${counter}`;
  }
}

function parseTags(raw?: string): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const piece of raw.split(",")) {
    const trimmed = piece.trim();
    if (!trimmed) continue;
    const key = slugify(trimmed);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result.slice(0, 12);
}

function parseExpiresAt(raw?: string): Date | null {
  if (!raw) return null;
  // Treat YYYY-MM-DD as end of day UTC so jobs stay live throughout their closing date
  const iso = raw.length === 10 ? `${raw}T23:59:59.000Z` : raw;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

async function syncJobTags(jobId: string, tagsInput?: string): Promise<void> {
  const tagNames = parseTags(tagsInput);
  await prisma.jobTag.deleteMany({ where: { jobId } });

  for (const name of tagNames) {
    const slug = slugify(name);
    const tag = await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    await prisma.jobTag.create({
      data: { jobId, tagId: tag.id },
    });
  }
}

export const jobService = {
  listPublic(filters: PublicJobFilters) {
    return jobRepository.findActiveJobs(filters);
  },

  listLocations() {
    return jobRepository.findDistinctActiveLocations();
  },

  async getPublicBySlug(slug: string) {
    const job = await jobRepository.findBySlug(slug);
    if (!job) return null;
    if (job.status !== "PUBLISHED") return null;
    if (job.expiresAt && job.expiresAt.getTime() <= Date.now()) return null;
    return job;
  },

  getRelated(jobId: string, categoryId: string, take = 4) {
    return jobRepository.findRelatedJobs(jobId, categoryId, take);
  },

  recordView(jobId: string) {
    return jobRepository.incrementViewCount(jobId);
  },

  listAdmin(filters: AdminJobFilters) {
    return jobRepository.findAdminJobs(filters);
  },

  getAdminById(id: string) {
    return jobRepository.findById(id);
  },

  getDashboardMetrics() {
    return jobRepository.getDashboardMetrics();
  },

  getSitemapJobs() {
    return jobRepository.findAllEligibleSitemapJobs();
  },

  async create(input: JobFormInput, adminId: string) {
    const data = jobFormSchema.parse(input);
    const slug = await ensureUniqueJobSlug(data.slug || data.title);
    const publishedAt = data.status === "PUBLISHED" ? new Date() : null;
    const expiresAt = parseExpiresAt(data.expiresAt);

    const created = await prisma.job.create({
      data: {
        title: data.title,
        slug,
        summary: data.summary || null,
        description: data.description,
        requirements: data.requirements || null,
        categoryId: data.categoryId,
        companyId: data.companyId || null,
        adminId,
        location: data.location,
        employmentType: data.employmentType,
        workMode: data.workMode,
        salary: data.salary || null,
        applicationUrl: data.applicationUrl || null,
        contactEmail: data.contactEmail || null,
        contactPhone: data.contactPhone || null,
        status: data.status,
        isFeatured: data.isFeatured,
        seoTitle: data.seoTitle || null,
        seoDescription: data.seoDescription || null,
        publishedAt,
        expiresAt,
      },
      include: jobInclude,
    });

    await syncJobTags(created.id, data.tagsInput);
    return jobRepository.findById(created.id);
  },

  async update(id: string, input: JobFormInput) {
    const existing = await prisma.job.findUnique({ where: { id } });
    if (!existing) throw new Error("Job not found.");

    const data = jobFormSchema.parse(input);
    const slug = await ensureUniqueJobSlug(data.slug || data.title, id);
    const expiresAt = parseExpiresAt(data.expiresAt);
    const publishedAt =
      data.status === "PUBLISHED" ? existing.publishedAt ?? new Date() : existing.publishedAt;

    await prisma.job.update({
      where: { id },
      data: {
        title: data.title,
        slug,
        summary: data.summary || null,
        description: data.description,
        requirements: data.requirements || null,
        categoryId: data.categoryId,
        companyId: data.companyId || null,
        location: data.location,
        employmentType: data.employmentType,
        workMode: data.workMode,
        salary: data.salary || null,
        applicationUrl: data.applicationUrl || null,
        contactEmail: data.contactEmail || null,
        contactPhone: data.contactPhone || null,
        status: data.status,
        isFeatured: data.isFeatured,
        seoTitle: data.seoTitle || null,
        seoDescription: data.seoDescription || null,
        publishedAt,
        expiresAt,
      },
    });

    await syncJobTags(id, data.tagsInput);
    return jobRepository.findById(id);
  },

  async updateStatus(id: string, status: JobStatus) {
    const existing = await prisma.job.findUnique({ where: { id } });
    if (!existing) throw new Error("Job not found.");

    const isExpiredDate = existing.expiresAt && existing.expiresAt.getTime() <= Date.now();
    return prisma.job.update({
      where: { id },
      data: {
        status,
        publishedAt:
          status === "PUBLISHED" ? existing.publishedAt ?? new Date() : existing.publishedAt,
        // Clear a past closing date when explicitly re-publishing so the job goes live immediately
        expiresAt: status === "PUBLISHED" && isExpiredDate ? null : existing.expiresAt,
      },
    });
  },

  async toggleFeatured(id: string) {
    const existing = await prisma.job.findUnique({ where: { id }, select: { isFeatured: true } });
    if (!existing) throw new Error("Job not found.");
    return prisma.job.update({
      where: { id },
      data: { isFeatured: !existing.isFeatured },
    });
  },

  async remove(id: string) {
    return prisma.job.delete({ where: { id } });
  },
};
