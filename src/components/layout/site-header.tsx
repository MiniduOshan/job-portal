import Link from "next/link";
import { Newspaper, Search, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";

interface SiteHeaderProps {
  siteName?: string;
  announcement?: string;
}

export function SiteHeader({ siteName = siteConfig.name, announcement }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
      {announcement ? (
        <div className="border-b border-border bg-[#0f172a] px-4 py-1.5 text-center text-xs font-medium text-slate-100">
          <span>{announcement}</span>
        </div>
      ) : null}

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-foreground group">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white shadow-xs transition-colors group-hover:bg-primary-hover">
            <Newspaper className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-serif text-xl font-bold tracking-tight">{siteName}</span>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-6 md:flex">
          <Link
            href="/jobs"
            className="text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Browse Jobs
          </Link>
          <Link
            href="/categories"
            className="text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Categories
          </Link>
          <Link
            href="/companies"
            className="text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Companies
          </Link>
          <Link
            href="/about"
            className="text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/jobs"
            aria-label="Search jobs"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-muted transition-colors hover:bg-surface-muted hover:text-foreground md:hidden"
          >
            <Search className="h-4 w-4" />
          </Link>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Admin</span>
          </Link>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile Navigation"
        className="flex items-center gap-5 overflow-x-auto border-t border-border bg-surface-muted/60 px-4 py-2 text-xs font-medium md:hidden"
      >
        <Link href="/jobs" className="shrink-0 text-foreground hover:text-primary">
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
