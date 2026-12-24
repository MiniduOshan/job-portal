import Link from "next/link";
import { Newspaper } from "lucide-react";
import { siteConfig, staticExport } from "@/config/site";

interface SiteFooterProps {
  siteName?: string;
  description?: string;
  contactEmail?: string;
}

export function SiteFooter({
  siteName = siteConfig.name,
  description = siteConfig.description,
  contactEmail = "hello@jobdispatch.local",
}: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 text-foreground">
              <span className="glass-button-primary flex h-8 w-8 items-center justify-center rounded-lg">
                <Newspaper className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-serif text-lg font-bold tracking-tight">{siteName}</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{description}</p>
            <p className="mt-4 text-xs text-muted">
              Editorial inquiries:{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {contactEmail}
              </a>
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Directory
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/jobs" className="transition-colors hover:text-primary">
                  All Open Vacancies
                </Link>
              </li>
              <li>
                <Link href="/categories" className="transition-colors hover:text-primary">
                  Job Categories
                </Link>
              </li>
              <li>
                <Link href="/companies" className="transition-colors hover:text-primary">
                  Hiring Companies
                </Link>
              </li>
              <li>
                <Link href="/jobs?featured=true" className="transition-colors hover:text-primary">
                  Featured Roles
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Publication
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/about" className="transition-colors hover:text-primary">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-primary">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-primary">
                  Privacy Policy
                </Link>
              </li>
              {!staticExport && (
                <li>
                  <Link href="/admin/login" className="transition-colors hover:text-primary">
                    Editor Login
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {year} {siteName}. All vacancy listings link directly to employers&apos; external
            application portals or contact details.
          </p>
          <p>
            <Link href="/sitemap.xml" className="hover:text-primary">
              Sitemap
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
