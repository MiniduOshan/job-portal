import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/modules/auth/auth.service";
import { isAdminOrAbove, isSuperAdmin } from "@/modules/auth/roles";
import { settingsService } from "@/modules/settings/settings.service";
import { adminUsersService } from "@/modules/admins/admin-users.service";
import { SettingsForm } from "@/components/admin/settings-form";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { AdminUsersManager } from "@/components/admin/admin-users-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Site Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  let currentAdmin;
  try {
    currentAdmin = await requireAdmin();
  } catch {
    redirect("/admin/login");
  }

  const settings = await settingsService.getAll();
  const canEditSettings = isAdminOrAbove(currentAdmin.role);
  const canManageStaff = isSuperAdmin(currentAdmin.role);
  // Only query and transmit staff account details to SUPER_ADMIN users
  const adminUsers = canManageStaff ? await adminUsersService.list() : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          {canManageStaff
            ? "Manage public site branding, contact email, password, and staff accounts."
            : "Manage public site branding, contact email, and your password."}
        </p>
      </div>

      <SettingsForm initialSettings={settings} canEdit={canEditSettings} />
      <ChangePasswordForm />
      {canManageStaff ? (
        <AdminUsersManager users={adminUsers} currentUserId={currentAdmin.id} />
      ) : null}
    </div>
  );
}
