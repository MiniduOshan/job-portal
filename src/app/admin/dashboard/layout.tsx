import { redirect } from "next/navigation";
import { requireAdmin } from "@/modules/auth/auth.service";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { settingsService } from "@/modules/settings/settings.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    redirect("/admin/login");
  }

  const settings = await settingsService.getAll();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar
        siteName={settings.site_name}
        userName={admin.name}
        userEmail={admin.email}
        role={admin.role}
      />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
