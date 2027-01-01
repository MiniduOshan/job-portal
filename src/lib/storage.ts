import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export type StorageDriver = "local" | "s3" | "r2";

export interface UploadResult {
  url: string;
  fileName: string;
  storageDriver: StorageDriver;
  mimeType: string;
  sizeBytes: number;
}

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

function matchesImageSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/gif") {
    const header = buffer.subarray(0, 6).toString("ascii");
    return header === "GIF87a" || header === "GIF89a";
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

function resolveStorageDriver(): StorageDriver {
  const raw = (process.env.STORAGE_DRIVER || "local").trim().toLowerCase();
  if (raw === "s3" || raw === "r2") return raw;
  return "local";
}

export async function uploadImageFile(file: File, folder = "logos"): Promise<UploadResult> {
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) {
    throw new Error("Unsupported file type. Allowed formats: PNG, JPG, WEBP, GIF.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("File is too large. Maximum allowed size is 2 MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesImageSignature(buffer, file.type)) {
    throw new Error("Invalid image file content. Please upload a real PNG, JPG, WEBP, or GIF.");
  }
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const objectKey = `${folder}/${uniqueName}`;
  const driver = resolveStorageDriver();

  // Neon S3 / AWS S3 / generic S3-compatible object storage
  if (driver === "s3") {
    const endpoint = process.env.AWS_ENDPOINT_URL_S3?.replace(/\/$/, "");
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const region = process.env.AWS_REGION || "ap-southeast-1";
    const bucket = process.env.S3_BUCKET_NAME || process.env.AWS_BUCKET_NAME;
    const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL?.replace(/\/$/, "");

    if (!accessKeyId || !secretAccessKey || !bucket) {
      throw new Error(
        "S3 storage is not fully configured. Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and S3_BUCKET_NAME."
      );
    }

    const client = new S3Client({
      region,
      ...(endpoint ? { endpoint, forcePathStyle: true } : {}),
      credentials: { accessKeyId, secretAccessKey },
    });

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: objectKey,
        Body: buffer,
        ContentType: file.type,
      })
    );

    const url = publicBaseUrl
      ? `${publicBaseUrl}/${objectKey}`
      : endpoint
        ? `${endpoint}/${bucket}/${objectKey}`
        : `https://${bucket}.s3.${region}.amazonaws.com/${objectKey}`;

    return {
      url,
      fileName: uniqueName,
      storageDriver: "s3",
      mimeType: file.type,
      sizeBytes: file.size,
    };
  }

  // Cloudflare R2 object storage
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

  // Default: local filesystem uploads (public/uploads)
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
