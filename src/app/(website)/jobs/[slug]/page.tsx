import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  Eye,
  Globe,
  Mail,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { jobService } from "@/modules/jobs/job.service";
import { siteConfig, staticExport } from "@/config/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import { FormattedText } from "@/components/jobs/formatted-text";
import { JobCard } from "@/components/jobs/job-card";
import { JobShareButtons } from "@/components/jobs/job-share-buttons";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
  formatDate,
  getSafeExternalUrl,
} from "@/lib/utils";

export async function generateStaticParams() {
  if (!staticExport) return [];
  const entries = await jobService.getSitemapJobs();
  return entries.map(({ slug }) => ({ slug }));
}

interface JobDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: JobDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = await jobService.getPublicBySlug(slug);
  if (!job) {
    return { title: "Job Not Found" };
  }

  const companyName = job.company?.name ? ` at ${job.company.name}` : "";
  const title = job.seoTitle || `${job.title}${companyName}`;
  const description =
    job.seoDescription ||
    job.summary ||
    `${job.title}${companyName} in ${job.location}. ${EMPLOYMENT_TYPE_LABELS[job.employmentType]} opportunity.`;
  const canonicalUrl = `${siteConfig.url}/jobs/${job.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "article",
      publishedTime: job.publishedAt?.toISOString(),
    },
  };
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { slug } = await params;
  const job = await jobService.getPublicBySlug(slug);

  if (!job) {
    notFound();
  }

  // Record view count non-blockingly for analytics (FR-22)
  if (!staticExport) await jobService.recordView(job.id).catch(() => {});

  const relatedJobs = await jobService.getRelated(job.id, job.categoryId, 3);
  const safeApplyUrl = getSafeExternalUrl(job.applicationUrl);
  const safeCompanyWebsite = getSafeExternalUrl(job.company?.website);
  const canonicalUrl = `${siteConfig.url}/jobs/${job.slug}`;
  const companyName = job.company?.name ?? "Direct Employer";

  // Schema.org JobPosting JSON-LD (FR-21)
  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    title: job.title,
    description: [job.summary, job.description, job.requirements].filter(Boolean).join("\n\n"),
    datePosted: (job.publishedAt ?? job.createdAt).toISOString(),
    ...(job.expiresAt ? { validThrough: job.expiresAt.toISOString() } : {}),
    employmentType: job.employmentType,
    hiringOrganization: {
      "@type": "Organization",
      name: companyName,
      ...(safeCompanyWebsite ? { sameAs: safeCompanyWebsite } : {}),
      ...(job.company?.logo ? { logo: job.company.logo } : {}),
    },
    ...(job.workMode === "REMOTE"
      ? {
          jobLocationType: "TELECOMMUTE",
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: job.location,
            },
          },
        }),
    ...(safeApplyUrl ? { url: canonicalUrl, directApply: false } : { url: canonicalUrl }),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Link
        href="/jobs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all jobs
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* Main Editorial Job Body */}
        <article className="glass-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/categories/${job.category.slug}`}
              className="text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
            >
              {job.category.name}
            </Link>
            {job.isFeatured ? (
              <Badge variant="featured">
                <Star className="h-3 w-3 fill-emerald-500 text-emerald-600" aria-hidden="true" />
                Featured
              </Badge>
            ) : null}
            <Badge variant="neutral">{EMPLOYMENT_TYPE_LABELS[job.employmentType]}</Badge>
            <Badge variant="outline">{WORK_MODE_LABELS[job.workMode]}</Badge>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
            {job.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-3.5 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
              {job.company ? (
                <Link href={`/companies/${job.company.slug}`} className="hover:text-primary hover:underline">
                  {companyName}
                </Link>
              ) : (
                companyName
              )}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Posted {formatDate(job.publishedAt ?? job.createdAt)}
            </span>
            {!staticExport && (
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-4 w-4" aria-hidden="true" />
                {job.viewCount + 1} views
              </span>
            )}
          </div>

          {job.summary ? (
            <p className="mt-6 rounded-md border-l-4 border-primary bg-primary-soft/50 px-4 py-3 text-base font-medium leading-relaxed text-foreground">
              {job.summary}
            </p>
          ) : null}

          <section className="mt-7">
            <h2 className="mb-3 font-serif text-2xl font-bold text-foreground">
              About the Role
            </h2>
            <FormattedText text={job.description} />
          </section>

          {job.requirements ? (
            <section className="mt-8 border-t border-border pt-7">
              <h2 className="mb-3 font-serif text-2xl font-bold text-foreground">
                Requirements &amp; Qualifications
              </h2>
              <FormattedText text={job.requirements} />
            </section>
          ) : null}

          {job.tags.length > 0 ? (
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-border pt-5">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted">Tags:</span>
              {job.tags.map(({ tag }) => (
                <Badge key={tag.id} variant="neutral">
                  #{tag.name}
                </Badge>
              ))}
            </div>
          ) : null}

          <div className="mt-7 border-t border-border pt-5">
            <JobShareButtons title={job.title} url={canonicalUrl} />
          </div>
        </article>

        {/* Sticky Sidebar: Apply & Company Info */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="glass-card-featured rounded-2xl p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              How to Apply
            </h2>

            <dl className="mt-4 space-y-2.5 text-sm">
              {job.salary ? (
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Compensation</dt>
                  <dd className="text-right font-semibold text-foreground">{job.salary}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Employment</dt>
                <dd className="font-medium text-foreground">
                  {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Work Mode</dt>
                <dd className="font-medium text-foreground">{WORK_MODE_LABELS[job.workMode]}</dd>
              </div>
              {job.expiresAt ? (
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Closing Date</dt>
                  <dd className="font-medium text-foreground">{formatDate(job.expiresAt)}</dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-5 space-y-3">
              {safeApplyUrl ? (
                <Button asChild size="lg" className="w-full">
                  <a href={safeApplyUrl} target="_blank" rel="noopener noreferrer">
                    Apply Now
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
              ) : null}

              {job.contactEmail ? (
                <div className="space-y-1">
                  <a
                    href={`mailto:${job.contactEmail}?subject=${encodeURIComponent(`Application: ${job.title}`)}`}
                    title={job.contactEmail}
                    className="flex w-full items-center justify-center gap-2 rounded-md border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>Email Employer</span>
                  </a>
                  <p className="break-all text-center text-[11px] text-muted">{job.contactEmail}</p>
                </div>
              ) : null}

              {job.contactPhone ? (
                <a
                  href={`tel:${job.contactPhone}`}
                  className="flex w-full items-center justify-center gap-2 rounded-md border border-border bg-surface-muted px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-border/60"
                >
                  <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{job.contactPhone}</span>
                </a>
              ) : null}

              {!safeApplyUrl && !job.contactEmail && !job.contactPhone ? (
                <p className="rounded-md bg-surface-muted p-3 text-xs text-muted">
                  Please check the job description or employer website for application instructions.
                </p>
              ) : (
                <p className="text-center text-xs leading-relaxed text-muted">
                  You will apply directly with the employer outside this website.
                </p>
              )}
            </div>
          </div>

          {job.company ? (
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <CompanyAvatar name={job.company.name} logo={job.company.logo} size="lg" />
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-foreground">{job.company.name}</h3>
                  {job.company.location ? (
                    <p className="text-xs text-muted">{job.company.location}</p>
                  ) : null}
                </div>
              </div>
              {job.company.description ? (
                <p className="mt-3 text-sm leading-relaxed text-muted">{job.company.description}</p>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium">
                <Link
                  href={`/companies/${job.company.slug}`}
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  All company roles
                </Link>
                {safeCompanyWebsite ? (
                  <a
                    href={safeCompanyWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-muted hover:text-foreground hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    Website
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {/* Related Jobs (FR-23) */}
      {relatedJobs.length > 0 ? (
        <section className="mt-14" aria-labelledby="related-heading">
          <h2
            id="related-heading"
            className="mb-5 border-b border-border pb-3 font-serif text-2xl font-bold text-foreground"
          >
            {relatedJobs.every((r) => r.categoryId === job.categoryId)
              ? `Related Vacancies in ${job.category.name}`
              : "More Open Vacancies"}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {relatedJobs.map((related) => (
              <JobCard key={related.id} job={related} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
