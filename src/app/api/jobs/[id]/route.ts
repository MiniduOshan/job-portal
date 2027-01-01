import { NextRequest, NextResponse } from "next/server";
import { jobService } from "@/modules/jobs/job.service";
import { requireAdmin } from "@/modules/auth/auth.service";
import { ADMIN_OR_ABOVE_ROLES, ALL_STAFF_ROLES } from "@/modules/auth/roles";
import { jobFormSchema } from "@/modules/jobs/job.schema";
import { isUuid } from "@/lib/utils";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const job = isUuid(id)
      ? await jobService.getAdminById(id)
      : await jobService.getPublicBySlug(id);

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    // Only allow viewing unpublished/expired/archived jobs (or UUID admin lookups) to authenticated admins/editors
    const isPubliclyVisible =
      job.status === "PUBLISHED" && (!job.expiresAt || job.expiresAt.getTime() > Date.now());
    if (!isPubliclyVisible || isUuid(id)) {
      await requireAdmin(ALL_STAFF_ROLES);
    }

    return NextResponse.json(job);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }
    console.error("GET /api/jobs/[id] error:", error);
    return NextResponse.json({ error: "Failed to load job." }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(ALL_STAFF_ROLES);
    const { id } = await context.params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: "Invalid job ID." }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }
    const parsed = jobFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await jobService.update(id, parsed.data);
    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Insufficient permissions." }, { status: 403 });
    }
    if (error instanceof Error && error.message === "Job not found.") {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }
    console.error("PUT /api/jobs/[id] error:", error);
    return NextResponse.json({ error: "Failed to update job." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(ADMIN_OR_ABOVE_ROLES);
    const { id } = await context.params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: "Invalid job ID." }, { status: 400 });
    }
    await jobService.remove(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Only administrators can permanently delete jobs." },
        { status: 403 }
      );
    }
    console.error("DELETE /api/jobs/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete job." }, { status: 500 });
  }
}
