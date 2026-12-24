import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { settingsService } from "@/modules/settings/settings.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/admin/login");
  }

  const settings = await settingsService.getAll();

  return (
    <div className="flex min-h-screen flex-col bg-surface-muted/50 lg:flex-row">
      <AdminSidebar
        siteName={settings.site_name}
        userName={session.user.name ?? "Administrator"}
        userEmail={session.user.email ?? ""}
        role={session.user.role}
      />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
