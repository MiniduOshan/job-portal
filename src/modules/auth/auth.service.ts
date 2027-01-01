import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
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

  // Always check the live role in PostgreSQL so demotions take effect immediately
  const admin = await prisma.admin.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, name: true, role: true },
  });

  if (!admin) {
    throw new Error("UNAUTHORIZED");
  }
  if (allowedRoles && !allowedRoles.includes(admin.role)) {
    throw new Error("FORBIDDEN");
  }
  return admin;
}
