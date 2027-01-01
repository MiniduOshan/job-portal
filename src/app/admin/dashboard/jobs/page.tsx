import type { Metadata } from "next";
import Link from "next/link";
import type { JobStatus } from "@prisma/client";
import { Plus, Star } from "lucide-react";
import { requireAdmin } from "@/modules/auth/auth.service";
import { redirect } from "next/navigation";
import { jobService } from "@/modules/jobs/job.service";
import { categoryService } from "@/modules/categories/category.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PaginationNav } from "@/components/jobs/pagination-nav";
import { JobRowActions } from "@/components/admin/job-row-actions";
import {
  JOB_STATUS_LABELS,
  JOB_STATUS_VALUES,
  formatDate,
  getEffectiveJobStatus,
  isUuid,
  parseEnumParam,
  parsePaginationParam,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manage Jobs",
  robots: { index: false, follow: false },
};

const STATUS_BADGE_VARIANT = {
  PUBLISHED: "success",
  DRAFT: "neutral",
  EXPIRED: "warning",
  ARCHIVED: "danger",
} as const;

interface AdminJobsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

export default async function AdminJobsPage({ searchParams }: AdminJobsPageProps) {
  let currentAdmin;
  try {
    currentAdmin = await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  const role = currentAdmin.role;

  const params = await searchParams;
  const query = getParam(params.q);
  const status = parseEnumParam<JobStatus>(getParam(params.status), JOB_STATUS_VALUES);
  const rawCategoryId = getParam(params.categoryId);
  const categoryId = isUuid(rawCategoryId) ? rawCategoryId : "";
  const page = parsePaginationParam(params.page, 1);

  const [result, categories] = await Promise.all([
    jobService.listAdmin({
      query: query || undefined,
      status,
      categoryId: categoryId || undefined,
      page,
      pageSize: 15,
    }),
    categoryService.listAdmin(),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
            Job Posts
          </h1>
          <p className="mt-1 text-sm text-muted">
            {result.total} total {result.total === 1 ? "vacancy" : "vacancies"} in the CMS.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/dashboard/jobs/new">
            <Plus className="h-4 w-4" />
            New Job Post
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <form
        method="GET"
        action="/admin/dashboard/jobs"
        className="glass-panel grid gap-3 rounded-2xl p-4 sm:grid-cols-[1.5fr_1fr_1fr_auto]"
      >
        <Input name="q" defaultValue={query} placeholder="Search title, company, or location..." />
        <Select name="status" defaultValue={status}>
          <option value="">All statuses</option>
          {(Object.keys(JOB_STATUS_LABELS) as JobStatus[]).map((st) => (
            <option key={st} value={st}>
              {JOB_STATUS_LABELS[st]}
            </option>
          ))}
        </Select>
        <Select name="categoryId" defaultValue={categoryId}>
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/70 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Vacancy</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Expires</th>
                <th className="px-4 py-3 font-semibold">Views</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.items.map((job) => {
                const effectiveStatus = getEffectiveJobStatus(job.status, job.expiresAt);
                return (
                  <tr key={job.id} className="hover:bg-surface-muted/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/admin/dashboard/jobs/${job.id}/edit`}
                          className="font-medium text-foreground hover:text-primary"
                        >
                          {job.title}
                        </Link>
                        {job.isFeatured ? (
                          <Star
                            className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500"
                            aria-label="Featured"
                          />
                        ) : null}
                      </div>
                      <p className="text-xs text-muted">
                        {job.company?.name ?? "Direct Employer"} &middot; {job.location}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{job.category.name}</td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_BADGE_VARIANT[effectiveStatus]}>
                        {JOB_STATUS_LABELS[effectiveStatus]}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                      {job.expiresAt ? formatDate(job.expiresAt) : "No expiry"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{job.viewCount}</td>
                    <td className="px-4 py-3">
                      <JobRowActions
                        jobId={job.id}
                        title={job.title}
                        status={effectiveStatus}
                        isFeatured={job.isFeatured}
                        role={role}
                      />
                    </td>
                  </tr>
                );
              })}
              {result.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted">
                    No jobs match the current filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      <PaginationNav
        basePath="/admin/dashboard/jobs"
        page={result.page}
        totalPages={result.totalPages}
        searchParams={{
          q: query || undefined,
          status: status || undefined,
          categoryId: categoryId || undefined,
        }}
      />
    </div>
  );
}
