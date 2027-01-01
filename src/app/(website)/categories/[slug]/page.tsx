import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { categoryService } from "@/modules/categories/category.service";
import { jobService } from "@/modules/jobs/job.service";
import { JobCard } from "@/components/jobs/job-card";
import { PaginationNav } from "@/components/jobs/pagination-nav";
import { parsePaginationParam } from "@/lib/utils";
import { siteConfig, staticExport } from "@/config/site";

export async function generateStaticParams() {
  if (!staticExport) return [];
  const entries = await categoryService.listPublic();
  return entries.map(({ slug }) => ({ slug }));
}

interface CategoryDetailProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: CategoryDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await categoryService.getBySlug(slug);
  if (!category) return { title: "Category Not Found" };

  return {
    title: `${category.name} Jobs`,
    description:
      category.description || `Browse active ${category.name} vacancies on ${siteConfig.name}.`,
    alternates: { canonical: `${siteConfig.url}/categories/${category.slug}` },
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: CategoryDetailProps) {
  const { slug } = await params;
  const sp = staticExport ? {} : await searchParams;
  const page = parsePaginationParam(sp.page, 1);

  const category = await categoryService.getBySlug(slug);
  if (!category) notFound();

  const result = await jobService.listPublic({
    categorySlug: slug,
    page,
    pageSize: staticExport ? 50 : 10,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/categories"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All categories
      </Link>

      <div className="mb-8 border-b border-border pb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Category</p>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {category.name}
        </h1>
        {category.description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            {category.description}
          </p>
        ) : null}
        <p className="mt-2 text-xs font-medium text-muted">
          {result.total} active {result.total === 1 ? "vacancy" : "vacancies"}
        </p>
      </div>

      {result.items.length > 0 ? (
        <div className="grid gap-4">
          {result.items.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border-strong bg-surface p-12 text-center">
          <p className="font-medium text-foreground">No active jobs in {category.name} right now.</p>
          <p className="mt-1 text-sm text-muted">
            <Link href="/jobs" className="text-primary hover:underline">
              Browse all open positions
            </Link>
          </p>
        </div>
      )}

      <PaginationNav
        basePath={`/categories/${category.slug}`}
        page={result.page}
        totalPages={result.totalPages}
      />
    </div>
  );
}
