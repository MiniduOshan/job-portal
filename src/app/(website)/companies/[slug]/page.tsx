import { staticExport } from "@/config/site";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Globe, MapPin } from "lucide-react";
import { companyService } from "@/modules/companies/company.service";
import { jobService } from "@/modules/jobs/job.service";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import { JobCard } from "@/components/jobs/job-card";
import { getSafeExternalUrl } from "@/lib/utils";

export async function generateStaticParams() {
  if (!staticExport) return [];
  const entries = await companyService.listPublic();
  return entries.map(({ slug }) => ({ slug }));
}

interface CompanyDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CompanyDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const company = await companyService.getBySlug(slug);
  if (!company) return { title: "Company Not Found" };

  return {
    title: `${company.name} — Open Roles`,
    description: company.description || `View open vacancies at ${company.name}.`,
  };
}

export default async function CompanyDetailPage({ params }: CompanyDetailProps) {
  const { slug } = await params;
  const company = await companyService.getBySlug(slug);
  if (!company) notFound();

  const result = await jobService.listPublic({ companySlug: slug, pageSize: 20 });
  const safeWebsite = getSafeExternalUrl(company.website);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/companies"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All companies
      </Link>

      <div className="glass-card mb-8 flex flex-col gap-5 rounded-2xl p-6 sm:flex-row sm:items-start">
        <CompanyAvatar name={company.name} logo={company.logo} size="lg" className="h-16 w-16" />
        <div className="flex-1">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
            {company.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted">
            {company.location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {company.location}
              </span>
            ) : null}
            {safeWebsite ? (
              <a
                href={safeWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                {safeWebsite.replace(/^https?:\/\//, "")}
              </a>
            ) : null}
          </div>
          {company.description ? (
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
              {company.description}
            </p>
          ) : null}
        </div>
      </div>

      <h2 className="mb-4 border-b border-border pb-3 font-serif text-2xl font-bold text-foreground">
        Open Positions ({result.total})
      </h2>

      {result.items.length > 0 ? (
        <div className="grid gap-4">
          {result.items.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center text-sm text-muted">
          {company.name} currently has no active published openings.
        </div>
      )}
    </div>
  );
}
