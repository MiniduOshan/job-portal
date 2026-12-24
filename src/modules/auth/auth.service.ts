import { auth } from "@/lib/auth";
import type { AdminRole } from "@prisma/client";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export async function requireAdmin(allowedRoles?: AdminRole[]): Promise<AuthenticatedAdmin> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("UNAUTHORIZED");
  }
  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    throw new Error("FORBIDDEN");
  }
  return {
    id: session.user.id,
    email: session.user.email ?? "",
    name: session.user.name ?? "Editor",
    role: session.user.role,
  };
}
