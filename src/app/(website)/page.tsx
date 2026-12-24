import { staticExport } from "@/config/site";
import Link from "next/link";
import { ArrowRight, Briefcase, FolderOpen, Star, TrendingUp } from "lucide-react";
import { JobSearchBar } from "@/components/home/job-search-bar";
import { JobCard } from "@/components/jobs/job-card";
import { Badge } from "@/components/ui/badge";
import { jobService } from "@/modules/jobs/job.service";
import { categoryService } from "@/modules/categories/category.service";
import { settingsService } from "@/modules/settings/settings.service";
import { formatDate } from "@/lib/utils";

export default async function HomePage() {
  const [settings, categories, featuredResult, latestResult, locations] = await Promise.all([
    settingsService.getAll(),
    categoryService.listPublic(),
    jobService.listPublic({ featured: true, pageSize: 3 }),
    jobService.listPublic({ pageSize: 8 }),
    jobService.listLocations(),
  ]);

  const featuredJobs = featuredResult.items;
  const latestJobs = latestResult.items;
  const chronologicalJobs = [...latestJobs].sort(
    (a, b) =>
      new Date(b.publishedAt ?? b.createdAt).getTime() -
      new Date(a.publishedAt ?? a.createdAt).getTime()
  );
  const totalOpenRoles = latestResult.total;
  const topCategories = [...categories].sort((a, b) => b._count.jobs - a._count.jobs).slice(0, 6);

  return (
    <div>
      {/* Editorial Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>{totalOpenRoles} verified open vacancies</span>
            </div>
            <h1 className="font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              {settings.site_tagline}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {settings.site_description}
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-4xl">
            <JobSearchBar categories={categories} locations={locations} />
          </div>

          {/* Quick Category Pills */}
          {topCategories.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-muted">Popular desks:</span>
              {topCategories.slice(0, 5).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  {cat.name}
                  <span className="ml-1.5 text-slate-400">{cat._count.jobs}</span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6">
        {/* Featured Jobs */}
        {featuredJobs.length > 0 ? (
          <section aria-labelledby="featured-heading">
            <div className="mb-5 flex items-end justify-between gap-4 border-b border-slate-200 pb-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  <Star className="h-3.5 w-3.5 fill-emerald-500 text-emerald-600" aria-hidden="true" />
                  Editor&apos;s Picks
                </div>
                <h2
                  id="featured-heading"
                  className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground"
                >
                  Featured Vacancies
                </h2>
              </div>
              <Link
                href="/jobs?featured=true"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View featured
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {featuredJobs.map((job) => (
                <JobCard key={job.id} job={job} featuredStyle />
              ))}
            </div>
          </section>
        ) : null}

        {/* Main Content Grid: Latest Feed + Sidebar (Categories & Recent Announcements) */}
        <section className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="mb-5 flex items-end justify-between gap-4 border-b border-border pb-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  Latest Dispatch
                </div>
                <h2 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground">
                  Recent Job Announcements
                </h2>
              </div>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                All jobs ({totalOpenRoles})
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {latestJobs.length > 0 ? (
              <div className="grid gap-4">
                {latestJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center">
                <p className="font-medium text-foreground">No published jobs yet.</p>
                {!staticExport && (
                  <p className="mt-1 text-sm text-muted">
                    Check back soon, or sign in to the{" "}
                    <Link href="/admin/dashboard" className="text-primary underline">
                      admin dashboard
                    </Link>{" "}
                    to publish your first vacancy.
                  </p>
                )}
              </div>
            )}

            {totalOpenRoles > latestJobs.length ? (
              <div className="mt-6 text-center">
                <Link
                  href="/jobs"
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-border-strong bg-surface px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  Browse all {totalOpenRoles} open roles
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </div>

          {/* Right Editorial Rail */}
          <aside className="space-y-6">
            <div className="glass-card rounded-2xl p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <FolderOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                  Browse Categories
                </h3>
                <Link href="/categories" className="text-xs font-semibold text-primary hover:underline">
                  All
                </Link>
              </div>
              <ul className="divide-y divide-emerald-900/8">
                {topCategories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/categories/${cat.slug}`}
                      className="flex items-center justify-between py-2.5 text-sm transition-colors hover:text-primary"
                    >
                      <span className="font-medium">{cat.name}</span>
                      <Badge variant="default">{cat._count.jobs}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {latestJobs.length > 0 ? (
              <div className="glass-card rounded-2xl p-5">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
                  Announcement Log
                </h3>
                <ul className="space-y-3">
                  {chronologicalJobs.slice(0, 5).map((job) => (
                    <li key={job.id} className="border-b border-emerald-900/8 pb-3 last:border-b-0 last:pb-0">
                      <Link
                        href={`/jobs/${job.slug}`}
                        className="text-sm font-medium leading-snug text-foreground hover:text-primary"
                      >
                        {job.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted">
                        {job.company?.name ?? "Direct Employer"} &middot;{" "}
                        {formatDate(job.publishedAt ?? job.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="glass-card-featured rounded-2xl p-5">
              <h3 className="font-serif text-lg font-bold text-foreground">Hiring a team?</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Every listing is curated by our editorial desk and links directly to your official
                application portal or contact email.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Contact the editorial desk
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
