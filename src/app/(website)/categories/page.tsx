import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FolderOpen } from "lucide-react";
import { categoryService } from "@/modules/categories/category.service";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Job Categories",
  description: "Browse open vacancies organized by industry, discipline, and function.",
};

export default async function CategoriesPage() {
  const categories = await categoryService.listPublic();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-border pb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Desks</p>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Job Categories
        </h1>
        <p className="mt-2 text-sm text-muted">
          Explore published vacancies grouped across {categories.length} career categories.
        </p>
      </div>

      {categories.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col justify-between rounded-lg border border-border bg-surface p-5 transition-all hover:border-primary/40 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-soft text-primary">
                    <FolderOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <Badge variant="neutral">
                    {cat._count.jobs} {cat._count.jobs === 1 ? "role" : "roles"}
                  </Badge>
                </div>
                <h2 className="mt-4 text-lg font-semibold text-foreground group-hover:text-primary">
                  {cat.name}
                </h2>
                {cat.description ? (
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{cat.description}</p>
                ) : null}
              </div>

              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Browse vacancies
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center text-sm text-muted">
          No categories published yet.
        </div>
      )}
    </div>
  );
}
