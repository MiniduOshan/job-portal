import { NextRequest, NextResponse } from "next/server";
import type { EmploymentType, WorkMode } from "@prisma/client";
import { jobService } from "@/modules/jobs/job.service";
import { requireAdmin } from "@/modules/auth/auth.service";
import { ALL_STAFF_ROLES } from "@/modules/auth/roles";
import { jobFormSchema } from "@/modules/jobs/job.schema";
import {
  EMPLOYMENT_TYPE_VALUES,
  WORK_MODE_VALUES,
  parseEnumParam,
  parsePaginationParam,
} from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const rawType = searchParams.get("type");
    const rawMode = searchParams.get("mode");

    const employmentType = parseEnumParam<EmploymentType>(rawType, EMPLOYMENT_TYPE_VALUES);
    if (rawType && !employmentType) {
      return NextResponse.json(
        { error: `Invalid employment type "${rawType}".` },
        { status: 400 }
      );
    }

    const workMode = parseEnumParam<WorkMode>(rawMode, WORK_MODE_VALUES);
    if (rawMode && !workMode) {
      return NextResponse.json(
        { error: `Invalid work mode "${rawMode}".` },
        { status: 400 }
      );
    }

    const result = await jobService.listPublic({
      query: searchParams.get("q") ?? undefined,
      categorySlug: searchParams.get("category") ?? undefined,
      companySlug: searchParams.get("company") ?? undefined,
      location: searchParams.get("location") ?? undefined,
      employmentType,
      workMode,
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
    const admin = await requireAdmin(ALL_STAFF_ROLES);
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
