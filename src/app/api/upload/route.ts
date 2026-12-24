import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/modules/auth/auth.service";
import { uploadImageFile } from "@/lib/storage";
import { prisma } from "@/lib/prisma";
import { isMockMode } from "@/lib/mock-data";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(["ADMIN", "EDITOR"]);
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
    }

    const uploaded = await uploadImageFile(file, "logos");

    if (isMockMode()) {
      return NextResponse.json({ url: uploaded.url, id: crypto.randomUUID() }, { status: 201 });
    }

    const media = await prisma.media.create({
      data: {
        fileName: uploaded.fileName,
        url: uploaded.url,
        mimeType: uploaded.mimeType,
        sizeBytes: uploaded.sizeBytes,
        storageDriver: uploaded.storageDriver,
        uploadedById: admin.id,
      },
    });

    return NextResponse.json({ url: media.url, id: media.id }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    const message = error instanceof Error ? error.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
