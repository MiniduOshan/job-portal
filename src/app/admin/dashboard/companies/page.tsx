import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/modules/auth/auth.service";
import { companyService } from "@/modules/companies/company.service";
import { CompanyManager } from "@/components/admin/company-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manage Companies",
  robots: { index: false, follow: false },
};

export default async function AdminCompaniesPage() {
  let currentAdmin;
  try {
    currentAdmin = await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  const companies = await companyService.listAdmin();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
          Companies
        </h1>
        <p className="mt-1 text-sm text-muted">
          Maintain employer profiles, websites, and logos shown on job pages.
        </p>
      </div>

      <CompanyManager companies={companies} role={currentAdmin.role} />
    </div>
  );
}
