import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { companyService } from "@/modules/companies/company.service";
import { CompanyAvatar } from "@/components/jobs/company-avatar";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hiring Companies",
  description: "Discover employers currently publishing vacancies on our job board.",
};

export default async function CompaniesPage() {
  const companies = await companyService.listPublic();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-border pb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Directory</p>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Hiring Companies
        </h1>
        <p className="mt-2 text-sm text-muted">
          Browse {companies.length} organizations with vacancies featured in our publication.
        </p>
      </div>

      {companies.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <Link
              key={company.id}
              href={`/companies/${company.slug}`}
              className="group flex flex-col rounded-lg border border-border bg-surface p-5 transition-all hover:border-primary/40 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <CompanyAvatar name={company.name} logo={company.logo} size="lg" />
                <Badge variant="neutral">
                  {company._count.jobs} open
                </Badge>
              </div>
              <h2 className="mt-4 text-lg font-semibold text-foreground group-hover:text-primary">
                {company.name}
              </h2>
              {company.location ? (
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {company.location}
                </p>
              ) : null}
              {company.description ? (
                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">
                  {company.description}
                </p>
              ) : null}
              <span className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                View company profile
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center text-sm text-muted">
          No company profiles published yet.
        </div>
      )}
    </div>
  );
}
