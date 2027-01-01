import type { AdminRole } from "@prisma/client";

export const ALL_STAFF_ROLES: AdminRole[] = ["SUPER_ADMIN", "ADMIN", "EDITOR"];
export const ADMIN_OR_ABOVE_ROLES: AdminRole[] = ["SUPER_ADMIN", "ADMIN"];
export const SUPER_ADMIN_ONLY_ROLES: AdminRole[] = ["SUPER_ADMIN"];

export function isSuperAdmin(role: AdminRole | undefined | null): boolean {
  return role === "SUPER_ADMIN";
}

export function isAdminOrAbove(role: AdminRole | undefined | null): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  EDITOR: "Editor",
};
