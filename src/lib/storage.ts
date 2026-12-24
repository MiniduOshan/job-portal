import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export interface UploadResult {
  url: string;
  fileName: string;
  storageDriver: "local" | "r2";
  mimeType: string;
  sizeBytes: number;
}

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export async function uploadImageFile(file: File, folder = "logos"): Promise<UploadResult> {
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) {
    throw new Error("Unsupported file type. Allowed formats: PNG, JPG, WEBP, GIF, SVG.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("File is too large. Maximum allowed size is 2 MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const driver = process.env.STORAGE_DRIVER === "r2" ? "r2" : "local";

  if (driver === "r2") {
    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucket = process.env.R2_BUCKET_NAME;
    const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL?.replace(/\/$/, "");

    if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicBaseUrl) {
      throw new Error("Cloudflare R2 environment variables are not fully configured.");
    }

    const client = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    });

    const objectKey = `${folder}/${uniqueName}`;
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: objectKey,
        Body: buffer,
        ContentType: file.type,
      })
    );

    return {
      url: `${publicBaseUrl}/${objectKey}`,
      fileName: uniqueName,
      storageDriver: "r2",
      mimeType: file.type,
      sizeBytes: file.size,
    };
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(uploadDir, { recursive: true });
  const destination = path.join(uploadDir, uniqueName);
  await writeFile(destination, buffer);

  return {
    url: `/uploads/${folder}/${uniqueName}`,
    fileName: uniqueName,
    storageDriver: "local",
    mimeType: file.type,
    sizeBytes: file.size,
  };
}
