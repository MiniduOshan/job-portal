import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Newspaper } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { settingsService } from "@/modules/settings/settings.service";
import { isMockMode } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const settings = await settingsService.getAll();
  const mockMode = isMockMode();
  const demoEmail = process.env.SEED_ADMIN_EMAIL || "admin@jobdispatch.local";
  const demoPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="glass-panel w-full max-w-md rounded-2xl p-8">
        <div className="mb-6 text-center">
          <span className="glass-button-primary mx-auto flex h-11 w-11 items-center justify-center rounded-xl">
            <Newspaper className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-bold tracking-tight text-foreground">
            {settings.site_name} CMS
          </h1>
          <p className="mt-1 text-sm text-muted">
            Sign in with your administrator or editor account.
          </p>
        </div>

        {mockMode ? (
          <div className="mb-5 rounded-md border border-primary/25 bg-primary-soft/60 px-3.5 py-2.5 text-xs text-foreground">
            <p className="font-semibold text-primary">UI Preview Mode (No Database)</p>
            <p className="mt-1 text-muted">
              Email: <code className="font-mono text-foreground">{demoEmail}</code>
              <br />
              Password: <code className="font-mono text-foreground">{demoPassword}</code>
            </p>
          </div>
        ) : null}

        <LoginForm />

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
