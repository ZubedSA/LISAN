import { prisma } from "@/lib/prisma";
import { getDateKeyInTimezone } from "@/lib/utils";

/**
 * Idempotently retrieves or creates today's DailyChallenge for a user in their timezone.
 * Guarantees no duplicate words within a challenge and never counts already-learned words.
 */
export async function getOrCreateDailyChallenge(userId: string) {
  const [profile, settings] = await Promise.all([
    prisma.userProfile.findUnique({
      where: { userId },
      include: { currentLevel: true },
    }),
    prisma.userSettings.findUnique({
      where: { userId },
      select: { timezone: true },
    }),
  ]);

  const timezone = settings?.timezone || "Asia/Jakarta";
  const targetCount = profile?.dailyWordTarget ?? 10;
  const dateKey = getDateKeyInTimezone(new Date(), timezone);

  const includeChallenge = {
    words: {
      orderBy: { orderIndex: "asc" as const },
      include: {
        vocabulary: {
          include: {
            category: { select: { nameId: true } },
            level: { select: { nameLatin: true, nameArabic: true } },
            audios: { where: { isPrimary: true }, take: 1 },
            examples: { orderBy: { orderIndex: "asc" as const }, take: 1 },
            progress: { where: { userId }, take: 1 },
          },
        },
      },
    },
  };

  const existing = await prisma.dailyChallenge.findUnique({
    where: { userId_dateKey: { userId, dateKey } },
    include: includeChallenge,
  });

  if (existing) {
    return { challenge: existing, dateKey, timezone };
  }

  // Determine target level (fallback to Level 1 if placement not done)
  let levelId = profile?.currentLevelId ?? null;
  if (!levelId) {
    const level1 = await prisma.learningLevel.findFirst({
      orderBy: { order: "asc" },
      select: { id: true },
    });
    levelId = level1?.id ?? null;
  }

  // Find unlearned words for the user at their level
  const unlearnedAtLevel = levelId
    ? await prisma.vocabulary.findMany({
        where: {
          archivedAt: null,
          levelId,
          progress: {
            none: {
              userId,
              status: { in: ["LEARNING", "REVIEWING", "MASTERED"] },
            },
          },
          dailyChallengeWords: {
            none: {
              challenge: { userId },
            },
          },
        },
        orderBy: [{ frequencyRank: "asc" }, { createdAt: "asc" }],
        take: targetCount,
        select: { id: true },
      })
    : [];

  // Deduplicate just in case
  const uniqueWordIds = Array.from(new Set(unlearnedAtLevel.map((w) => w.id)));

  try {
    const created = await prisma.dailyChallenge.create({
      data: {
        userId,
        dateKey,
        targetCount: uniqueWordIds.length > 0 ? uniqueWordIds.length : targetCount,
        status: "PENDING",
        words: {
          create: uniqueWordIds.map((vocabularyId, index) => ({
            vocabularyId,
            orderIndex: index,
          })),
        },
      },
      include: includeChallenge,
    });

    return { challenge: created, dateKey, timezone };
  } catch {
    // Handle concurrent creation race safely
    const refetched = await prisma.dailyChallenge.findUnique({
      where: { userId_dateKey: { userId, dateKey } },
      include: includeChallenge,
    });
    return { challenge: refetched, dateKey, timezone };
  }
}
