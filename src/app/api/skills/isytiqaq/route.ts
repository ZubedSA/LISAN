import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import {
  generateRootQuizQuestions,
  getRootCoreMeaning,
  getRootFirstLetter,
  type RootFamilyGroup,
} from "@/features/roots/root-families";
import { awardXpInTx, checkAndUnlockAchievements } from "@/features/statistics/xp-service";
import { XP_REWARDS } from "@/lib/constants";
import { getDateKeyInTimezone } from "@/lib/utils";

const submitIsytiqaqSchema = z.object({
  answers: z.record(z.string(), z.string()),
});

async function loadRootFamilies(userId: string): Promise<RootFamilyGroup[]> {
  const words = await prisma.vocabulary.findMany({
    where: {
      archivedAt: null,
      rootLetters: { not: null },
    },
    orderBy: [{ level: { order: "asc" } }, { frequencyRank: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      arabic: true,
      transliteration: true,
      meaningId: true,
      partOfSpeech: true,
      rootLetters: true,
      level: { select: { order: true, nameLatin: true } },
      audios: { where: { isPrimary: true }, take: 1, select: { audioUrl: true } },
      progress: {
        where: { userId },
        take: 1,
        select: { status: true, isFavorite: true },
      },
    },
  });

  const grouped = new Map<string, RootFamilyGroup>();
  for (const w of words) {
    if (!w.rootLetters) continue;
    const existing = grouped.get(w.rootLetters);
    const entry = {
      id: w.id,
      arabic: w.arabic,
      transliteration: w.transliteration,
      meaningId: w.meaningId,
      partOfSpeech: w.partOfSpeech,
      audioUrl: w.audios[0]?.audioUrl ?? null,
      levelName: w.level.nameLatin,
      levelOrder: w.level.order,
      masteryStatus: w.progress[0]?.status ?? "NEW",
      isFavorite: w.progress[0]?.isFavorite ?? false,
    };
    if (existing) {
      existing.words.push(entry);
    } else {
      grouped.set(w.rootLetters, {
        root: w.rootLetters,
        firstLetter: getRootFirstLetter(w.rootLetters),
        coreMeaningId: getRootCoreMeaning(w.rootLetters),
        words: [entry],
      });
    }
  }

  return Array.from(grouped.values()).sort(
    (a, b) => b.words.length - a.words.length
  );
}

export async function GET() {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const families = await loadRootFamilies(session.user.id);
  const questions = generateRootQuizQuestions(families, 6);

  return NextResponse.json({
    families,
    questions: questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      arabicWord: q.arabicWord,
      options: q.options,
    })),
  });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const body = await req.json();
    const parsed = submitIsytiqaqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Jawaban tidak valid." }, { status: 400 });
    }

    const families = await loadRootFamilies(session.user.id);
    const questions = generateRootQuizQuestions(families, 6);

    let correctCount = 0;
    const results = questions.map((q) => {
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

    const total = questions.length;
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
        idempotencyKey: `isytiqaq:${session.user.id}:${dateKey}`,
        description: "Menyelesaikan evaluasi Peta Akar Kata (Al-Isytiqaq)",
        timezone,
        sessionsDelta: 1,
      });

      await tx.learningSession.create({
        data: {
          userId: session.user.id,
          type: "ISYTIQAQ",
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
    console.error("[ISYTIQAQ_POST_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal memproses evaluasi Isytiqaq." },
      { status: 500 }
    );
  }
}
