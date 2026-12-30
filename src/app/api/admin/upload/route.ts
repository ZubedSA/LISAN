import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/auth-helpers";
import {
  createAudioPresignedUpload,
  isS3Configured,
  validateAudioUpload,
} from "@/lib/s3";

const presignSchema = z.object({
  filename: z.string().min(1).max(120),
  contentType: z.string().min(1),
  sizeBytes: z.number().int().positive(),
  folder: z.enum(["vocabulary", "istima", "kalam"]).default("vocabulary"),
});

export async function POST(req: Request) {
  const { error, status } = await requireApiAdmin();
  if (error) return NextResponse.json({ error }, { status });

  if (!isS3Configured()) {
    return NextResponse.json(
      { error: "S3 object storage belum dikonfigurasi pada environment variables." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = presignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Metadata file tidak valid." }, { status: 400 });
    }

    const validation = validateAudioUpload(
      parsed.data.contentType,
      parsed.data.sizeBytes
    );
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const safeName = parsed.data.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `${parsed.data.folder}/${Date.now()}-${safeName}`;
    const result = await createAudioPresignedUpload(key, parsed.data.contentType);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[ADMIN_UPLOAD_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal membuat presigned URL upload." },
      { status: 500 }
    );
  }
}
