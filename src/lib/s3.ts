import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Endpoint = process.env.S3_ENDPOINT || process.env.AWS_ENDPOINT_URL_S3;
const s3Region = process.env.S3_REGION || process.env.AWS_REGION || "ap-southeast-1";
const s3Bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET || "lisan-audio";
const s3AccessKey = process.env.S3_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
const s3SecretKey = process.env.S3_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY;

export function isS3Configured(): boolean {
  return Boolean(s3Endpoint && s3AccessKey && s3SecretKey && s3Bucket);
}

export function getS3Client(): S3Client | null {
  if (!isS3Configured()) return null;
  return new S3Client({
    region: s3Region,
    endpoint: s3Endpoint,
    credentials: {
      accessKeyId: s3AccessKey!,
      secretAccessKey: s3SecretKey!,
    },
    forcePathStyle: true,
  });
}

const ALLOWED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/aac",
]);

export function validateAudioUpload(contentType: string, sizeBytes: number) {
  if (!ALLOWED_AUDIO_TYPES.has(contentType)) {
    return { valid: false, error: "Format audio tidak didukung. Gunakan MP3, WAV, WEBM, OGG, atau M4A." };
  }
  const maxBytes = 15 * 1024 * 1024; // 15 MB
  if (sizeBytes <= 0 || sizeBytes > maxBytes) {
    return { valid: false, error: "Ukuran file audio maksimal 15 MB." };
  }
  return { valid: true as const };
}

export async function createAudioPresignedUpload(key: string, contentType: string) {
  const client = getS3Client();
  if (!client) {
    throw new Error("S3 object storage belum dikonfigurasi.");
  }

  const command = new PutObjectCommand({
    Bucket: s3Bucket,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
  const publicBase =
    process.env.S3_PUBLIC_URL?.replace(/\/$/, "") || `${s3Endpoint}/${s3Bucket}`;
  const publicUrl = `${publicBase}/${key}`;

  return { uploadUrl, publicUrl, key };
}
