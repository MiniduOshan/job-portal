import type { Metadata } from "next";
import Link from "next/link";
import { settingsService } from "@/modules/settings/settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn how our editorial job publishing platform curates and shares open vacancies.",
};

export default async function AboutPage() {
  const settings = await settingsService.getAll();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">About</p>
      <h1 className="mt-1 font-serif text-4xl font-bold tracking-tight text-foreground">
        About {settings.site_name}
      </h1>
      <div className="editorial-prose mt-6 rounded-lg border border-border bg-surface p-7 sm:p-9">
        <p>{settings.site_description}</p>
        <p>
          Unlike traditional applicant tracking portals, {settings.site_name} operates like a modern
          news publication. Our editors verify and publish open positions directly from hiring
          organizations, keeping every announcement clear, readable, and easy to search.
        </p>
        <h3>No Account Required</h3>
        <p>
          Visitors can browse, search, and read every active vacancy without creating an account or
          uploading a resume. When you find a role that fits, use the external{" "}
          <strong>Apply Now</strong> link or employer contact information provided on the listing.
        </p>
        <h3>Active &amp; Up-to-Date</h3>
        <p>
          Vacancies with a closing date are automatically removed from public listings the moment
          they expire, ensuring you only spend time on current opportunities.
        </p>
        <p className="pt-2 text-sm text-muted">
          Looking for your next role?{" "}
          <Link href="/jobs" className="font-semibold text-primary hover:underline">
            Explore open vacancies
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
