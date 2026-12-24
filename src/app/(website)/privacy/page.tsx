import type { Metadata } from "next";
import { settingsService } from "@/modules/settings/settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How this job publishing website handles visitor privacy and external links.",
};

export default async function PrivacyPage() {
  const settings = await settingsService.getAll();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">Legal</p>
      <h1 className="mt-1 font-serif text-4xl font-bold tracking-tight text-foreground">
        Privacy Policy
      </h1>
      <div className="editorial-prose mt-6 rounded-lg border border-border bg-surface p-7 sm:p-9">
        <p>
          {settings.site_name} respects your privacy. This website is a public job vacancy
          publishing platform and does not require visitor registration, candidate profiles, or
          resume uploads.
        </p>
        <h3>Information We Collect</h3>
        <p>
          We record aggregate page view counts on published job listings to understand overall
          readership. We do not collect candidate names, CVs, or application submissions through
          this website.
        </p>
        <h3>External Application Links</h3>
        <p>
          Job advertisements contain links to external employer websites or direct employer contact
          details. Once you follow an external link, the employer&apos;s own privacy policy governs
          how your information is handled.
        </p>
        <h3>Administrator Accounts</h3>
        <p>
          Session cookies are used strictly for authenticated administrators and editors accessing
          the internal content management panel.
        </p>
        <h3>Contact</h3>
        <p>
          If you have questions about this privacy policy or wish to request removal of an outdated
          listing, please email{" "}
          <a
            href={`mailto:${settings.contact_email}`}
            className="font-semibold text-primary hover:underline"
          >
            {settings.contact_email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
