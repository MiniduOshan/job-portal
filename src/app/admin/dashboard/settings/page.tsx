import type { Metadata } from "next";
import { auth } from "@/lib/auth";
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
  const [session, settings] = await Promise.all([auth(), settingsService.getAll()]);
  const isAdmin = session?.user?.role === "ADMIN";
  const adminUsers = isAdmin ? await adminUsersService.list() : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage public site branding, contact email, password, and staff accounts.
        </p>
      </div>

      <SettingsForm initialSettings={settings} canEdit={isAdmin} />
      <ChangePasswordForm />
      {isAdmin && session?.user?.id ? (
        <AdminUsersManager users={adminUsers} currentUserId={session.user.id} />
      ) : null}
    </div>
  );
}
