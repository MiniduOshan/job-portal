import { NextRequest, NextResponse } from "next/server";
import type { EmploymentType, WorkMode } from "@prisma/client";
import { jobService } from "@/modules/jobs/job.service";
import { requireAdmin } from "@/modules/auth/auth.service";
import { jobFormSchema } from "@/modules/jobs/job.schema";
import { parsePaginationParam } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const result = await jobService.listPublic({
      query: searchParams.get("q") ?? undefined,
      categorySlug: searchParams.get("category") ?? undefined,
      companySlug: searchParams.get("company") ?? undefined,
      location: searchParams.get("location") ?? undefined,
      employmentType: (searchParams.get("type") as EmploymentType) || undefined,
      workMode: (searchParams.get("mode") as WorkMode) || undefined,
      featured: searchParams.get("featured") === "true" ? true : undefined,
      page: parsePaginationParam(searchParams.get("page") ?? undefined, 1),
      pageSize: parsePaginationParam(searchParams.get("pageSize") ?? undefined, 10),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/jobs error:", error);
    return NextResponse.json({ error: "Failed to load jobs." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(["ADMIN", "EDITOR"]);
    const body = await request.json();
    const parsed = jobFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const created = await jobService.create(parsed.data, admin.id);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Insufficient permissions." }, { status: 403 });
    }
    console.error("POST /api/jobs error:", error);
    return NextResponse.json({ error: "Failed to create job." }, { status: 500 });
  }
}
