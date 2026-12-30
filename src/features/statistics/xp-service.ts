import type { Prisma, XpSource } from "@prisma/client";
import { getDateKeyInTimezone, getPreviousDateKey } from "@/lib/utils";

export interface AwardXpInput {
  userId: string;
  source: XpSource;
  amount: number;
  idempotencyKey: string;
  description?: string;
  timezone?: string;
  wordsLearnedDelta?: number;
  wordsReviewedDelta?: number;
  sessionsDelta?: number;
}

/**
 * Compute updated streak based on lastActiveDateKey and today's dateKey in user's timezone.
 */
export function computeNextStreak(
  currentStreak: number,
  longestStreak: number,
  lastActiveDateKey: string | null,
  todayDateKey: string
): {
  nextStreak: number;
  nextLongest: number;
  isNewActiveDay: boolean;
} {
  if (lastActiveDateKey === todayDateKey) {
    return {
      nextStreak: Math.max(1, currentStreak),
      nextLongest: Math.max(longestStreak, currentStreak, 1),
      isNewActiveDay: false,
    };
  }

  const yesterdayKey = getPreviousDateKey(todayDateKey);
  const nextStreak = lastActiveDateKey === yesterdayKey ? currentStreak + 1 : 1;
  const nextLongest = Math.max(longestStreak, nextStreak);

  return {
    nextStreak,
    nextLongest,
    isNewActiveDay: true,
  };
}

/**
 * Award XP idempotently inside an existing Prisma transaction.
 */
export async function awardXpInTx(
  tx: Prisma.TransactionClient,
  input: AwardXpInput
): Promise<{ awarded: boolean; xpAdded: number }> {
  if (input.amount <= 0) {
    return { awarded: false, xpAdded: 0 };
  }

  const existing = await tx.xpTransaction.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    select: { id: true },
  });

  if (existing) {
    return { awarded: false, xpAdded: 0 };
  }

  await tx.xpTransaction.create({
    data: {
      userId: input.userId,
      source: input.source,
      amount: input.amount,
      idempotencyKey: input.idempotencyKey,
      description: input.description,
    },
  });

  const dateKey = getDateKeyInTimezone(new Date(), input.timezone || "Asia/Jakarta");

  const stats = await tx.userStatistics.upsert({
    where: { userId: input.userId },
    update: {},
    create: { userId: input.userId },
  });

  const streak = computeNextStreak(
    stats.currentStreak,
    stats.longestStreak,
    stats.lastActiveDateKey,
    dateKey
  );

  await tx.userStatistics.update({
    where: { userId: input.userId },
    data: {
      totalXp: { increment: input.amount },
      currentStreak: streak.nextStreak,
      longestStreak: streak.nextLongest,
      activeDaysCount: streak.isNewActiveDay ? { increment: 1 } : undefined,
      lastActiveDateKey: dateKey,
      totalWordsLearned: input.wordsLearnedDelta
        ? { increment: input.wordsLearnedDelta }
        : undefined,
    },
  });

  await tx.dailyActivity.upsert({
    where: {
      userId_dateKey: {
        userId: input.userId,
        dateKey,
      },
    },
    update: {
      xpEarned: { increment: input.amount },
      wordsLearned: input.wordsLearnedDelta
        ? { increment: input.wordsLearnedDelta }
        : undefined,
      wordsReviewed: input.wordsReviewedDelta
        ? { increment: input.wordsReviewedDelta }
        : undefined,
      sessionsCount: input.sessionsDelta
        ? { increment: input.sessionsDelta }
        : undefined,
    },
    create: {
      userId: input.userId,
      dateKey,
      xpEarned: input.amount,
      wordsLearned: input.wordsLearnedDelta ?? 0,
      wordsReviewed: input.wordsReviewedDelta ?? 0,
      sessionsCount: input.sessionsDelta ?? 0,
    },
  });

  return { awarded: true, xpAdded: input.amount };
}

/**
 * Check and unlock achievement milestones for a user.
 */
export async function checkAndUnlockAchievements(
  tx: Prisma.TransactionClient,
  userId: string
): Promise<string[]> {
  const [stats, allAchievements, existing] = await Promise.all([
    tx.userStatistics.findUnique({ where: { userId } }),
    tx.achievement.findMany(),
    tx.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true },
    }),
  ]);

  if (!stats || allAchievements.length === 0) return [];

  const unlockedSet = new Set(existing.map((e) => e.achievementId));
  const newlyUnlocked: string[] = [];

  for (const ach of allAchievements) {
    if (unlockedSet.has(ach.id)) continue;

    let qualified = false;
    if (ach.code === "FIRST_DAY" && stats.activeDaysCount >= 1) qualified = true;
    if (ach.code === "STREAK_7" && stats.currentStreak >= 7) qualified = true;
    if (ach.code === "STREAK_30" && stats.currentStreak >= 30) qualified = true;
    if (ach.code === "WORDS_100" && stats.totalWordsLearned >= 100) qualified = true;
    if (ach.code === "WORDS_500" && stats.totalWordsMastered >= 500) qualified = true;

    if (qualified) {
      await tx.userAchievement.create({
        data: {
          userId,
          achievementId: ach.id,
        },
      });
      newlyUnlocked.push(ach.title);
    }
  }

  return newlyUnlocked;
}
