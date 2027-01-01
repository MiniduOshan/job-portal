import Link from "next/link";
import { staticExport } from "@/config/site";
import { ArrowUpRight, Briefcase, Clock, MapPin, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
  cn,
  formatDate,
  formatRelativeDate,
} from "@/lib/utils";
import type { JobSummary } from "@/modules/jobs/job.types";

interface JobCardProps {
  job: JobSummary;
  featuredStyle?: boolean;
}

export function JobCard({ job, featuredStyle = false }: JobCardProps) {
  const formatPostedDate = staticExport ? formatDate : formatRelativeDate;
  const companyName = job.company?.name ?? "Direct Employer";

  return (
    <article
      className={cn(
        "glass-card-hover group relative flex flex-col gap-4 rounded-2xl p-5",
        featuredStyle ? "glass-card-featured" : "glass-card"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <CompanyAvatar name={companyName} logo={job.company?.logo} size="md" />
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2">
              <Link
                href={`/categories/${job.category.slug}`}
                className="relative z-10 truncate text-xs font-semibold uppercase tracking-wide text-primary hover:underline"
              >
                {job.category.name}
              </Link>
              {job.isFeatured && !featuredStyle ? (
                <Badge variant="featured" className="shrink-0 whitespace-nowrap">
                  <Star className="h-3 w-3 fill-emerald-500 text-emerald-600" aria-hidden="true" />
                  Featured
                </Badge>
              ) : null}
            </div>
            {job.isFeatured && featuredStyle ? (
              <div className="mb-1.5">
                <Badge variant="featured" className="whitespace-nowrap">
                  <Star className="h-3 w-3 fill-emerald-500 text-emerald-600" aria-hidden="true" />
                  Featured
                </Badge>
              </div>
            ) : null}
            <h3 className="text-lg font-semibold leading-snug text-foreground">
              <Link
                href={`/jobs/${job.slug}`}
                className="transition-colors group-hover:text-primary after:absolute after:inset-0"
              >
                {job.title}
              </Link>
            </h3>
            <p className="mt-0.5 text-sm font-medium text-muted">{companyName}</p>
          </div>
        </div>

        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      {job.summary ? (
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">{job.summary}</p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-muted">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {EMPLOYMENT_TYPE_LABELS[job.employmentType]} &middot; {WORK_MODE_LABELS[job.workMode]}
          </span>
          {job.salary ? (
            <span className="font-semibold text-slate-900">{job.salary}</span>
          ) : null}
        </div>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {formatPostedDate(job.publishedAt ?? job.createdAt)}
        </span>
      </div>
    </article>
  );
}
