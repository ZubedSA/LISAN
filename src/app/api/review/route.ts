import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import {
  calculateNextReview,
  prioritizeReviewQueue,
} from "@/features/review/spaced-repetition";
import { awardXpInTx, checkAndUnlockAchievements } from "@/features/statistics/xp-service";
import { XP_REWARDS } from "@/lib/constants";
import { getDateKeyInTimezone } from "@/lib/utils";

const submitReviewSchema = z.object({
  scheduleId: z.string().min(1),
  rating: z.enum(["WRONG", "HARD", "GOOD", "EASY"]),
  completeSession: z.boolean().optional(),
});

export async function GET() {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const now = new Date();

  const schedules = await prisma.reviewSchedule.findMany({
    where: { userId: session.user.id },
    include: {
      vocabulary: {
        include: {
          category: { select: { nameId: true } },
          level: { select: { nameLatin: true } },
          audios: { where: { isPrimary: true }, take: 1 },
          examples: { orderBy: { orderIndex: "asc" }, take: 1 },
          progress: { where: { userId: session.user.id }, take: 1 },
        },
      },
    },
  });

  const dueItems = schedules.filter((s) => s.dueDate <= now);
  const overdueItems = schedules.filter(
    (s) => s.dueDate.getTime() < now.getTime() - 24 * 60 * 60 * 1000
  );
  const difficultItems = schedules.filter(
    (s) => s.lapses >= 2 || (s.vocabulary.progress[0]?.wrongCount ?? 0) >= 2
  );
  const masteredItems = schedules.filter(
    (s) => s.vocabulary.progress[0]?.status === "MASTERED"
  );

  const prioritized = prioritizeReviewQueue(
    dueItems.map((s) => ({
      ...s,
      wrongCount: s.vocabulary.progress[0]?.wrongCount ?? 0,
      masteryScore:
        (s.vocabulary.progress[0]?.recognitionScore ?? 0) +
        (s.vocabulary.progress[0]?.activeRecallScore ?? 0),
    })),
    now,
    20
  );

  return NextResponse.json({
    queue: prioritized,
    summary: {
      dueCount: dueItems.length,
      overdueCount: overdueItems.length,
      difficultCount: difficultItems.length,
      masteredCount: masteredItems.length,
      totalScheduled: schedules.length,
    },
  });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const body = await req.json();
    const parsed = submitReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data review tidak valid." }, { status: 400 });
    }

    const { scheduleId, rating, completeSession } = parsed.data;

    const settings = await prisma.userSettings.findUnique({
      where: { userId: session.user.id },
      select: { timezone: true },
    });
    const timezone = settings?.timezone || "Asia/Jakarta";
    const dateKey = getDateKeyInTimezone(new Date(), timezone);

    const result = await prisma.$transaction(async (tx) => {
      const schedule = await tx.reviewSchedule.findFirst({
        where: { id: scheduleId, userId: session.user.id },
      });

      if (!schedule) {
        throw new Error("NOT_FOUND");
      }

      const next = calculateNextReview(
        {
          intervalDays: schedule.intervalDays,
          easeFactor: schedule.easeFactor,
          repetitions: schedule.repetitions,
          lapses: schedule.lapses,
        },
        rating
      );

      await tx.reviewSchedule.update({
        where: { id: schedule.id },
        data: {
          intervalDays: next.intervalDays,
          easeFactor: next.easeFactor,
          repetitions: next.repetitions,
          lapses: next.lapses,
          dueDate: next.dueDate,
          lastReviewedAt: new Date(),
          lastRating: rating,
        },
      });

      const isCorrect = rating !== "WRONG";
      await tx.vocabularyProgress.upsert({
        where: {
          userId_vocabularyId: {
            userId: session.user.id,
            vocabularyId: schedule.vocabularyId,
          },
        },
        update: {
          status: next.nextMasteryStatus,
          correctCount: isCorrect ? { increment: 1 } : undefined,
          wrongCount: !isCorrect ? { increment: 1 } : undefined,
          lastStudiedAt: new Date(),
          masteredAt:
            next.nextMasteryStatus === "MASTERED" ? new Date() : undefined,
        },
        create: {
          userId: session.user.id,
          vocabularyId: schedule.vocabularyId,
          status: next.nextMasteryStatus,
          correctCount: isCorrect ? 1 : 0,
          wrongCount: !isCorrect ? 1 : 0,
          lastStudiedAt: new Date(),
        },
      });

      // Update mastered count in statistics
      const masteredCount = await tx.vocabularyProgress.count({
        where: { userId: session.user.id, status: "MASTERED" },
      });
      await tx.userStatistics.upsert({
        where: { userId: session.user.id },
        update: { totalWordsMastered: masteredCount },
        create: { userId: session.user.id, totalWordsMastered: masteredCount },
      });

      let xpAdded = 0;
      if (completeSession) {
        const xpRes = await awardXpInTx(tx, {
          userId: session.user.id,
          source: "MURAJAAH_COMPLETE",
          amount: XP_REWARDS.MURAJAAH_COMPLETE,
          idempotencyKey: `murajaah:${session.user.id}:${dateKey}`,
          description: "Menyelesaikan sesi Muraja'ah harian",
          timezone,
          wordsReviewedDelta: 1,
          sessionsDelta: 1,
        });
        xpAdded = xpRes.xpAdded;

        await tx.learningSession.create({
          data: {
            userId: session.user.id,
            type: "MURAJAAH",
            xpEarned: xpAdded,
            completedAt: new Date(),
          },
        });
      }

      await checkAndUnlockAchievements(tx, session.user.id);

      return {
        nextIntervalDays: next.intervalDays,
        nextDueDate: next.dueDate,
        nextMasteryStatus: next.nextMasteryStatus,
        xpAdded,
      };
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("[REVIEW_POST_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal menyimpan hasil Muraja'ah." },
      { status: 500 }
    );
  }
}
