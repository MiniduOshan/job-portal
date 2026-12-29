"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import type { AdminRole, JobStatus } from "@prisma/client";
import { signIn, signOut } from "@/lib/auth";
import { requireAdmin } from "@/modules/auth/auth.service";
import {
  adminUsersService,
  changePasswordSchema,
  createAdminUserSchema,
  type ChangePasswordInput,
  type CreateAdminUserInput,
} from "@/modules/admins/admin-users.service";
import { jobFormSchema, type JobFormInput } from "@/modules/jobs/job.schema";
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

function handleActionError(error: unknown): ActionResult<never> {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return { ok: false, error: "Your session has expired. Please sign in again." };
    }
    if (error.message === "FORBIDDEN") {
      return { ok: false, error: "You do not have permission to perform this action." };
    }
    return { ok: false, error: error.message };
  }
  return { ok: false, error: "An unexpected error occurred." };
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
    const admin = await requireAdmin(["ADMIN", "EDITOR"]);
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
    await requireAdmin(["ADMIN", "EDITOR"]);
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
    await requireAdmin(["ADMIN", "EDITOR"]);
    await jobService.updateStatus(id, status);
    revalidatePublicSite();
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function toggleJobFeaturedAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin(["ADMIN", "EDITOR"]);
    await jobService.toggleFeatured(id);
    revalidatePublicSite();
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function deleteJobAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin(["ADMIN"]);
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
    await requireAdmin(["ADMIN", "EDITOR"]);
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
    await requireAdmin(["ADMIN", "EDITOR"]);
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
    await requireAdmin(["ADMIN"]);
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
    await requireAdmin(["ADMIN", "EDITOR"]);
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
    await requireAdmin(["ADMIN", "EDITOR"]);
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
    await requireAdmin(["ADMIN"]);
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
    await requireAdmin(["ADMIN"]);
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
    const current = await requireAdmin(["ADMIN", "EDITOR"]);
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
    await requireAdmin(["ADMIN"]);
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
    const current = await requireAdmin(["ADMIN"]);
    await adminUsersService.updateRole(targetId, role, current.id);
    revalidatePath("/admin/dashboard/settings");
    return { ok: true };
  } catch (error) {
    return handleActionError(error);
  }
}
