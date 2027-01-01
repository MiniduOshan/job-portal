"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { Prisma, type AdminRole, type JobStatus } from "@prisma/client";
import { z } from "zod";
import { signIn, signOut } from "@/lib/auth";
import { requireAdmin } from "@/modules/auth/auth.service";
import {
  ADMIN_OR_ABOVE_ROLES,
  ALL_STAFF_ROLES,
  SUPER_ADMIN_ONLY_ROLES,
} from "@/modules/auth/roles";
import {
  adminUsersService,
  changePasswordSchema,
  createAdminUserSchema,
  type ChangePasswordInput,
  type CreateAdminUserInput,
} from "@/modules/admins/admin-users.service";
import { jobFormSchema, jobStatusEnum, type JobFormInput } from "@/modules/jobs/job.schema";
import { jobService } from "@/modules/jobs/job.service";
import { categoryFormSchema, type CategoryFormInput } from "@/modules/categories/category.schema";
import { categoryService } from "@/modules/categories/category.service";
import { companyFormSchema, type CompanyFormInput } from "@/modules/companies/company.schema";
import { companyService } from "@/modules/companies/company.service";
import { siteSettingsSchema, settingsService, type SiteSettingsMap } from "@/modules/settings/settings.service";

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  data?: T;
}

const uuidSchema = z.string().uuid("Invalid identifier.");
const adminRoleEnum = z.enum(["ADMIN", "EDITOR"]);

function handleActionError(error: unknown): ActionResult<never> {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return { ok: false, error: "A record with this unique value already exists." };
    }
    if (error.code === "P2025") {
      return { ok: false, error: "The requested record was not found." };
    }
    if (error.code === "P2003") {
      return { ok: false, error: "This record is linked to other data and cannot be changed." };
    }
    return { ok: false, error: "Database request failed. Please try again." };
  }
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return { ok: false, error: "Your session has expired. Please sign in again." };
    }
    if (error.message === "FORBIDDEN") {
      return { ok: false, error: "You do not have permission to perform this action." };
    }
    // Only forward intentional domain errors (never raw database internals)
    if (
      error.message.startsWith("Cannot delete") ||
      error.message.startsWith("Current password") ||
      error.message.startsWith("An account with this email") ||
      error.message.startsWith("You cannot ") ||
      error.message.startsWith("At least one ") ||
      error.message === "Job not found." ||
      error.message === "Account not found."
    ) {
      return { ok: false, error: error.message };
    }
  }
  console.error("Admin action error:", error);
  return { ok: false, error: "An unexpected error occurred. Please try again." };
}

function revalidatePublicSite() {
  revalidatePath("/");
  revalidatePath("/jobs");
  revalidatePath("/categories");
  revalidatePath("/companies");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/dashboard/jobs");
}

/* ---------- Auth ---------- */

export async function loginAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { ok: false, error: "Please enter both your email and password." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/admin/dashboard",
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { ok: false, error: "Invalid email or password." };
      }
      return { ok: false, error: "Unable to sign in right now. Please try again." };
    }
    throw error; // Re-throw Next.js redirect
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

/* ---------- Jobs ---------- */

export async function createJobAction(input: JobFormInput): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await requireAdmin(ALL_STAFF_ROLES);
    const parsed = jobFormSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please fix the highlighted fields before saving.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const created = await jobService.create(parsed.data, admin.id);
    revalidatePublicSite();
    return { ok: true, data: { id: created!.id } };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function updateJobAction(
  id: string,
  input: JobFormInput
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin(ALL_STAFF_ROLES);
    if (!uuidSchema.safeParse(id).success) {
      return { ok: false, error: "Invalid job ID." };
    }
    const parsed = jobFormSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please fix the highlighted fields before saving.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const updated = await jobService.update(id, parsed.data);
    revalidatePublicSite();
    if (updated?.slug) {
      revalidatePath(`/jobs/${updated.slug}`);
    }
    return { ok: true, data: { id } };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function updateJobStatusAction(
  id: string,
  status: JobStatus
): Promise<ActionResult> {
  try {
    await requireAdmin(ALL_STAFF_ROLES);
    if (!uuidSchema.safeParse(id).success) {
      return { ok: false, error: "Invalid job ID." };
    }
    const parsedStatus = jobStatusEnum.safeParse(status);
    if (!parsedStatus.success) {
      return { ok: false, error: "Invalid job status." };
    }
    await jobService.updateStatus(id, parsedStatus.data);
    revalidatePublicSite();
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function toggleJobFeaturedAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin(ALL_STAFF_ROLES);
    if (!uuidSchema.safeParse(id).success) {
      return { ok: false, error: "Invalid job ID." };
    }
    await jobService.toggleFeatured(id);
    revalidatePublicSite();
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function deleteJobAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin(ADMIN_OR_ABOVE_ROLES);
    if (!uuidSchema.safeParse(id).success) {
      return { ok: false, error: "Invalid job ID." };
    }
    await jobService.remove(id);
    revalidatePublicSite();
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function saveAndRedirectJob(id: string | null, input: JobFormInput) {
  const result = id ? await updateJobAction(id, input) : await createJobAction(input);
  if (result.ok) {
    redirect("/admin/dashboard/jobs");
  }
  return result;
}

/* ---------- Categories ---------- */

export async function createCategoryAction(
  input: CategoryFormInput
): Promise<ActionResult> {
  try {
    await requireAdmin(ALL_STAFF_ROLES);
    const parsed = categoryFormSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please check the category fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }
    await categoryService.create(parsed.data);
    revalidatePublicSite();
    revalidatePath("/admin/dashboard/categories");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function updateCategoryAction(
  id: string,
  input: CategoryFormInput
): Promise<ActionResult> {
  try {
    await requireAdmin(ALL_STAFF_ROLES);
    if (!uuidSchema.safeParse(id).success) {
      return { ok: false, error: "Invalid category ID." };
    }
    const parsed = categoryFormSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please check the category fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }
    await categoryService.update(id, parsed.data);
    revalidatePublicSite();
    revalidatePath("/admin/dashboard/categories");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin(ADMIN_OR_ABOVE_ROLES);
    if (!uuidSchema.safeParse(id).success) {
      return { ok: false, error: "Invalid category ID." };
    }
    await categoryService.remove(id);
    revalidatePublicSite();
    revalidatePath("/admin/dashboard/categories");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

/* ---------- Companies ---------- */

export async function createCompanyAction(input: CompanyFormInput): Promise<ActionResult> {
  try {
    await requireAdmin(ALL_STAFF_ROLES);
    const parsed = companyFormSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please check the company fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }
    await companyService.create(parsed.data);
    revalidatePublicSite();
    revalidatePath("/admin/dashboard/companies");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function updateCompanyAction(
  id: string,
  input: CompanyFormInput
): Promise<ActionResult> {
  try {
    await requireAdmin(ALL_STAFF_ROLES);
    if (!uuidSchema.safeParse(id).success) {
      return { ok: false, error: "Invalid company ID." };
    }
    const parsed = companyFormSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please check the company fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }
    await companyService.update(id, parsed.data);
    revalidatePublicSite();
    revalidatePath("/admin/dashboard/companies");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function deleteCompanyAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin(ADMIN_OR_ABOVE_ROLES);
    if (!uuidSchema.safeParse(id).success) {
      return { ok: false, error: "Invalid company ID." };
    }
    await companyService.remove(id);
    revalidatePublicSite();
    revalidatePath("/admin/dashboard/companies");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

/* ---------- Settings ---------- */

export async function saveSettingsAction(input: SiteSettingsMap): Promise<ActionResult> {
  try {
    await requireAdmin(ADMIN_OR_ABOVE_ROLES);
    const parsed = siteSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please fix the highlighted settings fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }
    await settingsService.saveAll(parsed.data);
    revalidatePublicSite();
    revalidatePath("/admin/dashboard/settings");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

/* ---------- Admin Users & Password ---------- */

export async function changePasswordAction(input: ChangePasswordInput): Promise<ActionResult> {
  try {
    const current = await requireAdmin(ALL_STAFF_ROLES);
    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please fix the highlighted password fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }
    await adminUsersService.changePassword(current.id, parsed.data);
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function createAdminUserAction(input: CreateAdminUserInput): Promise<ActionResult> {
  try {
    await requireAdmin(SUPER_ADMIN_ONLY_ROLES);
    const parsed = createAdminUserSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please check the staff account fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }
    await adminUsersService.create(parsed.data);
    revalidatePath("/admin/dashboard/settings");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function updateAdminRoleAction(
  targetId: string,
  role: AdminRole
): Promise<ActionResult> {
  try {
    const current = await requireAdmin(SUPER_ADMIN_ONLY_ROLES);
    if (!uuidSchema.safeParse(targetId).success) {
      return { ok: false, error: "Invalid user ID." };
    }
    const parsedRole = adminRoleEnum.safeParse(role);
    if (!parsedRole.success) {
      return { ok: false, error: "Invalid role." };
    }
    await adminUsersService.updateRole(targetId, parsedRole.data, current.id);
    revalidatePath("/admin/dashboard/settings");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}
