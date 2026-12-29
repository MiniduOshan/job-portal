import Link from "next/link";
import { Newspaper, Search } from "lucide-react";
import { siteConfig } from "@/config/site";

interface SiteHeaderProps {
  siteName?: string;
}

export function SiteHeader({ siteName = siteConfig.name }: SiteHeaderProps) {
  return (
    <header className="glass-nav sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5 text-foreground">
          <span className="glass-button-primary flex h-9 w-9 items-center justify-center rounded-lg">
            <Newspaper className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-serif text-xl font-bold tracking-tight">{siteName}</span>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
          <Link
            href="/jobs"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
          >
            Browse Jobs
          </Link>
          <Link
            href="/categories"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
          >
            Categories
          </Link>
          <Link
            href="/companies"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
          >
            Companies
          </Link>
          <Link
            href="/about"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
          >
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/jobs"
            aria-label="Search jobs"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-muted transition-colors hover:bg-slate-50 hover:text-foreground md:hidden"
          >
            <Search className="h-4 w-4" />
          </Link>
          <Link
            href="/contact"
            className="glass-button-primary inline-flex items-center rounded-lg px-3.5 py-2 text-xs font-semibold transition-all"
          >
            Post a Job
          </Link>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile Navigation"
        className="flex items-center gap-5 overflow-x-auto border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium md:hidden"
      >
        <Link href="/jobs" className="shrink-0 font-semibold text-primary">
          Jobs
        </Link>
        <Link href="/categories" className="shrink-0 text-muted hover:text-primary">
          Categories
        </Link>
        <Link href="/companies" className="shrink-0 text-muted hover:text-primary">
          Companies
        </Link>
        <Link href="/about" className="shrink-0 text-muted hover:text-primary">
          About
        </Link>
        <Link href="/contact" className="shrink-0 text-muted hover:text-primary">
          Contact
        </Link>
      </nav>
    </header>
  );
}
