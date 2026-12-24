import type { Metadata } from "next";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileEdit,
  FolderOpen,
  Plus,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { jobService } from "@/modules/jobs/job.service";
import { JOB_STATUS_LABELS, formatDate, getEffectiveJobStatus } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

const STATUS_BADGE_VARIANT = {
  PUBLISHED: "success",
  DRAFT: "neutral",
  EXPIRED: "warning",
  ARCHIVED: "danger",
} as const;

export default async function AdminDashboardPage() {
  const [metrics, recentJobs] = await Promise.all([
    jobService.getDashboardMetrics(),
    jobService.listAdmin({ page: 1, pageSize: 6 }),
  ]);

  const statCards = [
    {
      label: "Total Jobs",
      value: metrics.totalJobs,
      icon: Briefcase,
      color: "text-slate-700 bg-slate-100 border border-slate-200",
    },
    {
      label: "Published (Active)",
      value: metrics.publishedJobs,
      icon: CheckCircle2,
      color: "text-emerald-700 bg-emerald-50 border border-emerald-200",
    },
    {
      label: "Drafts",
      value: metrics.draftJobs,
      icon: FileEdit,
      color: "text-slate-600 bg-slate-100 border border-slate-200",
    },
    {
      label: "Expired",
      value: metrics.expiredJobs,
      icon: Clock,
      color: "text-amber-700 bg-amber-50 border border-amber-200",
    },
    {
      label: "Featured",
      value: metrics.featuredJobs,
      icon: Star,
      color: "text-emerald-700 bg-emerald-50 border border-emerald-200",
    },
    {
      label: "Total Page Views",
      value: metrics.totalViews.toLocaleString(),
      icon: Eye,
      color: "text-emerald-700 bg-emerald-50 border border-emerald-200",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
            Editorial Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Overview of published vacancies, drafts, expirations, and readership.
          </p>
        </div>

        <Button asChild>
          <Link href="/admin/dashboard/jobs/new">
            <Plus className="h-4 w-4" />
            Create Job
          </Link>
        </Button>
      </div>

      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {label}
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">{value}</p>
              </div>
              <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${color}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        {/* Recent Jobs Table */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border py-4">
            <CardTitle className="text-base">Recently Updated Vacancies</CardTitle>
            <Link
              href="/admin/dashboard/jobs"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Manage all
            </Link>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/60 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Title</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Views</th>
                  <th className="px-4 py-2.5 font-semibold">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentJobs.items.map((job) => {
                  const status = getEffectiveJobStatus(job.status, job.expiresAt);
                  return (
                    <tr key={job.id} className="hover:bg-surface-muted/40">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/dashboard/jobs/${job.id}/edit`}
                          className="font-medium text-foreground hover:text-primary"
                        >
                          {job.title}
                        </Link>
                        <p className="text-xs text-muted">
                          {job.company?.name ?? "Direct Employer"} &middot; {job.category.name}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={STATUS_BADGE_VARIANT[status]}>
                          {JOB_STATUS_LABELS[status]}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted">{job.viewCount}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                        {formatDate(job.updatedAt)}
                      </td>
                    </tr>
                  );
                })}
                {recentJobs.items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted">
                      No jobs created yet. Click <strong>Create Job</strong> to publish your first
                      vacancy.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Quick Links */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Directory Snapshot</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link
                href="/admin/dashboard/categories"
                className="flex items-center justify-between rounded-md border border-border bg-surface-muted/50 px-3.5 py-2.5 text-sm font-medium text-foreground hover:border-primary/40 hover:bg-primary-soft/50"
              >
                <span className="inline-flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-primary" />
                  Categories
                </span>
                <span className="font-bold">{metrics.totalCategories}</span>
              </Link>
              <Link
                href="/admin/dashboard/companies"
                className="flex items-center justify-between rounded-md border border-border bg-surface-muted/50 px-3.5 py-2.5 text-sm font-medium text-foreground hover:border-primary/40 hover:bg-primary-soft/50"
              >
                <span className="inline-flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" />
                  Companies
                </span>
                <span className="font-bold">{metrics.totalCompanies}</span>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button asChild variant="outline" size="sm" className="justify-start">
                <Link href="/admin/dashboard/jobs/new">Publish new vacancy</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="justify-start">
                <Link href="/admin/dashboard/jobs?status=DRAFT">Review drafts</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="justify-start">
                <Link href="/admin/dashboard/settings">Site &amp; SEO settings</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
