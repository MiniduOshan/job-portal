import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z.string().min(8, "New password must be at least 8 characters."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  });

// Only ADMIN and EDITOR can be created via the UI — SUPER_ADMIN accounts are locked.
export const createAdminUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["ADMIN", "EDITOR"]).default("EDITOR"),
});

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CreateAdminUserInput = z.infer<typeof createAdminUserSchema>;

export const adminUsersService = {
  list() {
    return prisma.admin.findMany({
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: { jobs: true },
        },
      },
    });
  },

  async changePassword(adminId: string, input: ChangePasswordInput) {
    const data = changePasswordSchema.parse(input);
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: { id: true, passwordHash: true },
    });
    if (!admin) throw new Error("Account not found.");

    const matches = await bcrypt.compare(data.currentPassword, admin.passwordHash);
    if (!matches) {
      throw new Error("Current password is incorrect.");
    }

    const passwordHash = await bcrypt.hash(data.newPassword, 12);
    await prisma.admin.update({
      where: { id: adminId },
      data: { passwordHash },
    });
  },

  async create(input: CreateAdminUserInput) {
    const data = createAdminUserSchema.parse(input);
    const existing = await prisma.admin.findUnique({
      where: { email: data.email },
      select: { id: true },
    });
    if (existing) {
      throw new Error("An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    return prisma.admin.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: data.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  },

  async updateRole(targetId: string, role: "ADMIN" | "EDITOR", actingAdminId: string) {
    const target = await prisma.admin.findUnique({
      where: { id: targetId },
      select: { id: true, role: true },
    });
    if (!target) throw new Error("Account not found.");

    if (target.role === "SUPER_ADMIN") {
      throw new Error("You cannot change the role of a Super Admin.");
    }
    if (targetId === actingAdminId) {
      throw new Error("You cannot change your own role.");
    }

    return prisma.admin.update({
      where: { id: targetId },
      data: { role },
      select: { id: true, role: true },
    });
  },
};
