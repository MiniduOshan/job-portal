import type { Metadata } from "next";
import { Mail, Newspaper, ShieldCheck } from "lucide-react";
import { settingsService } from "@/modules/settings/settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with our editorial desk about publishing vacancies or reporting issues.",
};

export default async function ContactPage() {
  const settings = await settingsService.getAll();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">Editorial Desk</p>
      <h1 className="mt-1 font-serif text-4xl font-bold tracking-tight text-foreground">
        Contact {settings.site_name}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted">
        Have a vacancy to share, a correction to request, or a question about a published listing?
        Reach our editorial team directly.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-soft text-primary">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-semibold text-foreground">Email the Desk</h2>
          <p className="mt-1.5 text-sm text-muted">
            For new job submissions, company profile updates, or removal requests:
          </p>
          <a
            href={`mailto:${settings.contact_email}`}
            className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
          >
            {settings.contact_email}
          </a>
        </div>

        <div className="rounded-lg border border-border bg-surface p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-soft text-primary">
            <Newspaper className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-semibold text-foreground">Submission Checklist</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">
            <li>&bull; Official job title &amp; department</li>
            <li>&bull; Location, work mode &amp; employment type</li>
            <li>&bull; Description, requirements &amp; closing date</li>
            <li>&bull; Official apply URL or contact email</li>
          </ul>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-border bg-surface-muted/70 p-5 text-sm text-muted">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p>
          <strong className="text-foreground">Note:</strong> Applications are handled directly by
          each employer via external links or contact details. Please do not send resumes or
          sensitive personal documents to the editorial email address.
        </p>
      </div>
    </div>
  );
}
