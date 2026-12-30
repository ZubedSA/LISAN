import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import { awardXpInTx, checkAndUnlockAchievements } from "@/features/statistics/xp-service";
import { XP_REWARDS } from "@/lib/constants";
import { getDateKeyInTimezone } from "@/lib/utils";

const submitKalamSchema = z.object({
  materialId: z.string().min(1),
  transcriptText: z.string().max(1000).optional(),
  durationSec: z.number().int().min(0).max(600).default(0),
  audioUrl: z.string().url().optional(),
});

export async function GET() {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const [materials, attempts] = await Promise.all([
    prisma.speakingMaterial.findMany({
      where: { archivedAt: null },
      orderBy: [{ level: { order: "asc" } }, { createdAt: "asc" }],
      include: {
        level: { select: { id: true, order: true, nameLatin: true, nameArabic: true } },
      },
    }),
    prisma.speakingAttempt.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        material: { select: { title: true, arabicPrompt: true } },
      },
    }),
  ]);

  return NextResponse.json({ materials, attempts });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const body = await req.json();
    const parsed = submitKalamSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data latihan Kalam tidak valid." }, { status: 400 });
    }

    const material = await prisma.speakingMaterial.findFirst({
      where: { id: parsed.data.materialId, archivedAt: null },
    });
    if (!material) {
      return NextResponse.json({ error: "Materi Kalam tidak ditemukan." }, { status: 404 });
    }

    const settings = await prisma.userSettings.findUnique({
      where: { userId: session.user.id },
      select: { timezone: true },
    });
    const timezone = settings?.timezone || "Asia/Jakarta";
    const dateKey = getDateKeyInTimezone(new Date(), timezone);

    const feedbackNotes = parsed.data.transcriptText
      ? "Transkripsi suara dicatat sebagai alat bantu latihan mandiri. Pengenalan suara otomatis tidak menggantikan evaluasi pengucapan langsung."
      : "Rekaman latihan berbicara berhasil disimpan ke riwayat Anda.";

    const result = await prisma.$transaction(async (tx) => {
      const attempt = await tx.speakingAttempt.create({
        data: {
          userId: session.user.id,
          materialId: material.id,
          transcriptText: parsed.data.transcriptText || null,
          durationSec: parsed.data.durationSec,
          audioUrl: parsed.data.audioUrl || null,
          feedbackNotes,
        },
      });

      const xpRes = await awardXpInTx(tx, {
        userId: session.user.id,
        source: "SKILL_MODULE_COMPLETE",
        amount: XP_REWARDS.SKILL_MODULE_COMPLETE,
        idempotencyKey: `kalam:${session.user.id}:${material.id}:${dateKey}`,
        description: `Latihan Kalam: ${material.title}`,
        timezone,
        sessionsDelta: 1,
      });

      await tx.learningSession.create({
        data: {
          userId: session.user.id,
          type: "KALAM",
          referenceId: material.id,
          durationSec: parsed.data.durationSec,
          xpEarned: xpRes.xpAdded,
          completedAt: new Date(),
        },
      });

      await checkAndUnlockAchievements(tx, session.user.id);

      return { attempt, xpEarned: xpRes.xpAdded };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("[KALAM_POST_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan latihan Kalam." },
      { status: 500 }
    );
  }
}
