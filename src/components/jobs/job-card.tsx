import Link from "next/link";
import { ArrowUpRight, Briefcase, Clock, MapPin, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
  cn,
  formatRelativeDate,
} from "@/lib/utils";
import type { JobWithRelations } from "@/modules/jobs/job.types";

interface JobCardProps {
  job: JobWithRelations;
  featuredStyle?: boolean;
}

export function JobCard({ job, featuredStyle = false }: JobCardProps) {
  const companyName = job.company?.name ?? "Direct Employer";

  return (
    <article
      className={cn(
        "group relative flex flex-col gap-4 rounded-lg border bg-surface p-5 transition-all hover:border-border-strong hover:shadow-sm",
        featuredStyle ? "border-amber-200/90 bg-gradient-to-b from-amber-50/40 to-surface" : "border-border"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <CompanyAvatar name={companyName} logo={job.company?.logo} size="md" />
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <Link
                href={`/categories/${job.category.slug}`}
                className="text-xs font-semibold uppercase tracking-wide text-primary hover:underline"
              >
                {job.category.name}
              </Link>
              {job.isFeatured ? (
                <Badge variant="featured">
                  <Star className="h-3 w-3 fill-amber-600 text-amber-600" aria-hidden="true" />
                  Featured
                </Badge>
              ) : null}
            </div>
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

        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-muted/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </div>

      {job.summary ? (
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">{job.summary}</p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border/80 pt-3 text-xs text-muted">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            {EMPLOYMENT_TYPE_LABELS[job.employmentType]} &middot; {WORK_MODE_LABELS[job.workMode]}
          </span>
          {job.salary ? (
            <span className="font-semibold text-foreground">{job.salary}</span>
          ) : null}
        </div>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {formatRelativeDate(job.publishedAt ?? job.createdAt)}
        </span>
      </div>
    </article>
  );
}
