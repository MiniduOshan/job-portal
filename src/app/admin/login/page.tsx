import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Newspaper } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { settingsService } from "@/modules/settings/settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const settings = await settingsService.getAll();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-muted px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-8 shadow-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-white shadow-xs">
            <Newspaper className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-bold tracking-tight text-foreground">
            {settings.site_name} CMS
          </h1>
          <p className="mt-1 text-sm text-muted">
            Sign in with your administrator or editor account.
          </p>
        </div>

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
