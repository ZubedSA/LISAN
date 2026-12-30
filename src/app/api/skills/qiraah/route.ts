import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import { awardXpInTx, checkAndUnlockAchievements } from "@/features/statistics/xp-service";
import { XP_REWARDS } from "@/lib/constants";
import { getDateKeyInTimezone } from "@/lib/utils";

const submitQiraahSchema = z.object({
  materialId: z.string().min(1),
  answers: z.record(z.string(), z.string()),
});

export async function GET() {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const materials = await prisma.readingMaterial.findMany({
    where: { archivedAt: null },
    orderBy: [{ level: { order: "asc" } }, { orderIndex: "asc" }],
    include: {
      level: { select: { id: true, order: true, nameLatin: true, nameArabic: true } },
      questions: {
        orderBy: { orderIndex: "asc" },
        select: {
          id: true,
          orderIndex: true,
          questionText: true,
          optionsJson: true,
        },
      },
    },
  });

  return NextResponse.json({ materials });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const body = await req.json();
    const parsed = submitQiraahSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data jawaban tidak valid." }, { status: 400 });
    }

    const material = await prisma.readingMaterial.findFirst({
      where: { id: parsed.data.materialId, archivedAt: null },
      include: { questions: { orderBy: { orderIndex: "asc" } } },
    });

    if (!material) {
      return NextResponse.json({ error: "Materi Qira'ah tidak ditemukan." }, { status: 404 });
    }

    let correctCount = 0;
    const results = material.questions.map((q) => {
      const userKey = parsed.data.answers[q.id] || "";
      const isCorrect = userKey === q.correctKey;
      if (isCorrect) correctCount += 1;
      return {
        questionId: q.id,
        userKey,
        correctKey: q.correctKey,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const total = material.questions.length;
    const score = total > 0 ? Number(((correctCount / total) * 100).toFixed(2)) : 100;

    const settings = await prisma.userSettings.findUnique({
      where: { userId: session.user.id },
      select: { timezone: true },
    });
    const timezone = settings?.timezone || "Asia/Jakarta";
    const dateKey = getDateKeyInTimezone(new Date(), timezone);

    const xpResult = await prisma.$transaction(async (tx) => {
      const xpRes = await awardXpInTx(tx, {
        userId: session.user.id,
        source: "SKILL_MODULE_COMPLETE",
        amount: XP_REWARDS.SKILL_MODULE_COMPLETE,
        idempotencyKey: `qiraah:${session.user.id}:${material.id}:${dateKey}`,
        description: `Menyelesaikan bacaan Qira'ah: ${material.title}`,
        timezone,
        sessionsDelta: 1,
      });

      await tx.learningSession.create({
        data: {
          userId: session.user.id,
          type: "QIRAAH",
          referenceId: material.id,
          score,
          xpEarned: xpRes.xpAdded,
          completedAt: new Date(),
        },
      });

      await checkAndUnlockAchievements(tx, session.user.id);
      return xpRes;
    });

    return NextResponse.json({
      score,
      correctCount,
      total,
      results,
      xpEarned: xpResult.xpAdded,
    });
  } catch (err) {
    console.error("[QIRAAH_POST_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal memproses evaluasi Qira'ah." },
      { status: 500 }
    );
  }
}
