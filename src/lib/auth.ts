import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";
import { isMockMode, mockStore } from "@/lib/mock-data";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Admin Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.trim().toLowerCase();

        // UI preview mode (no PostgreSQL required while building UIs)
        if (isMockMode()) {
          const demoAdmin = mockStore.getAdmin();
          const demoPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
          if (email === demoAdmin.email.toLowerCase() && parsed.data.password === demoPassword) {
            return { ...demoAdmin };
          }
          return null;
        }

        const admin = await prisma.admin.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            name: true,
            passwordHash: true,
            role: true,
          },
        });

        if (!admin) return null;

        const isValidPassword = await bcrypt.compare(parsed.data.password, admin.passwordHash);
        if (!isValidPassword) return null;

        return {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
        };
      },
    }),
  ],
});
