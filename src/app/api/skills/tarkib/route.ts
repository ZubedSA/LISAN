import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import {
  shuffleTokensDeterministic,
  tokenizeArabicSentence,
  verifyAssembledSentence,
  type SentencePatternExample,
} from "@/features/tarkib/sentence-builder";
import { awardXpInTx, checkAndUnlockAchievements } from "@/features/statistics/xp-service";
import { XP_REWARDS } from "@/lib/constants";
import { getDateKeyInTimezone } from "@/lib/utils";

const submitTarkibSchema = z.object({
  patternId: z.string().min(1),
  submissions: z.array(
    z.object({
      exampleIndex: z.number().int().min(0),
      assembledTokens: z.array(z.string()),
    })
  ),
});

export async function GET() {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const patterns = await prisma.sentencePattern.findMany({
    where: { archivedAt: null },
    orderBy: [{ level: { order: "asc" } }, { orderIndex: "asc" }],
    include: {
      level: { select: { id: true, order: true, nameLatin: true, nameArabic: true } },
    },
  });

  const formatted = patterns.map((p) => {
    const rawExamples = (p.examplesJson as unknown as SentencePatternExample[]) ?? [];
    const exercises = rawExamples.map((ex, idx) => {
      const tokens =
        ex.tokens && ex.tokens.length > 0
          ? ex.tokens
          : tokenizeArabicSentence(ex.arabic);
      return {
        exampleIndex: idx,
        arabic: ex.arabic,
        transliteration: ex.transliteration,
        meaningId: ex.meaningId,
        scrambledTokens: shuffleTokensDeterministic(tokens, `${p.id}-${idx}`),
        tokenCount: tokens.length,
      };
    });

    return {
      id: p.id,
      slug: p.slug,
      patternArabic: p.patternArabic,
      patternTranslit: p.patternTranslit,
      patternMeaningId: p.patternMeaningId,
      usageNotes: p.usageNotes,
      level: p.level,
      exercises,
    };
  });

  return NextResponse.json({ patterns: formatted });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const body = await req.json();
    const parsed = submitTarkibSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data susunan kalimat tidak valid." }, { status: 400 });
    }

    const pattern = await prisma.sentencePattern.findFirst({
      where: { id: parsed.data.patternId, archivedAt: null },
    });
    if (!pattern) {
      return NextResponse.json({ error: "Pola kalimat tidak ditemukan." }, { status: 404 });
    }

    const examples = (pattern.examplesJson as unknown as SentencePatternExample[]) ?? [];

    let correctCount = 0;
    const results = examples.map((ex, idx) => {
      const sub = parsed.data.submissions.find((s) => s.exampleIndex === idx);
      const isCorrect = sub
        ? verifyAssembledSentence(sub.assembledTokens, ex.arabic)
        : false;
      if (isCorrect) correctCount += 1;
      return {
        exampleIndex: idx,
        isCorrect,
        expectedArabic: ex.arabic,
        meaningId: ex.meaningId,
      };
    });

    const total = examples.length;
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
        idempotencyKey: `tarkib:${session.user.id}:${pattern.id}:${dateKey}`,
        description: `Menyelesaikan latihan Pola Kalimat (Tarkib): ${pattern.patternMeaningId}`,
        timezone,
        sessionsDelta: 1,
      });

      await tx.learningSession.create({
        data: {
          userId: session.user.id,
          type: "TARKIB",
          referenceId: pattern.id,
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
    console.error("[TARKIB_POST_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal memproses latihan Tarkib." },
      { status: 500 }
    );
  }
}
