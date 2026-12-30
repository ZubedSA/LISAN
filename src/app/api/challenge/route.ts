import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import { getOrCreateDailyChallenge } from "@/features/challenge/daily-challenge";
import {
  checkAnswerCorrect,
  generateEvaluationQuestions,
  isPassiveRecognitionType,
} from "@/features/challenge/evaluation";
import { awardXpInTx, checkAndUnlockAchievements } from "@/features/statistics/xp-service";
import { XP_REWARDS } from "@/lib/constants";

const learnWordSchema = z.object({
  action: z.literal("LEARN_WORD"),
  challengeId: z.string().min(1),
  vocabularyId: z.string().min(1),
});

const submitEvalSchema = z.object({
  action: z.literal("SUBMIT_EVALUATION"),
  challengeId: z.string().min(1),
  durationSec: z.number().int().min(0).default(0),
  answers: z.array(
    z.object({
      vocabularyId: z.string().min(1),
      questionType: z.enum([
        "ARABIC_TO_MEANING",
        "MEANING_TO_ARABIC",
        "AUDIO_TO_WORD",
        "FILL_BLANK",
        "ACTIVE_RECALL",
      ]),
      userAnswer: z.string(),
      correctAnswer: z.string(),
      confidenceLevel: z.number().int().min(1).max(5).optional(),
      timeSpentMs: z.number().int().min(0).optional(),
    })
  ),
});

export async function GET() {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const { challenge, dateKey, timezone } = await getOrCreateDailyChallenge(session.user.id);

  const pendingPastChallenges = await prisma.dailyChallenge.findMany({
    where: {
      userId: session.user.id,
      dateKey: { lt: dateKey },
      status: { not: "COMPLETED" },
    },
    orderBy: { dateKey: "desc" },
    take: 5,
    select: {
      id: true,
      dateKey: true,
      learnedCount: true,
      targetCount: true,
      status: true,
    },
  });

  // Build evaluation questions for the challenge words
  const words =
    challenge?.words.map((w) => ({
      id: w.vocabulary.id,
      arabic: w.vocabulary.arabic,
      transliteration: w.vocabulary.transliteration,
      meaningId: w.vocabulary.meaningId,
      audioUrl: w.vocabulary.audios[0]?.audioUrl ?? null,
      exampleArabic: w.vocabulary.examples[0]?.arabicText ?? null,
      exampleTranslation: w.vocabulary.examples[0]?.translationId ?? null,
    })) ?? [];

  const distractorPool =
    words.length > 0
      ? await prisma.vocabulary.findMany({
          where: { archivedAt: null },
          take: 20,
          select: {
            id: true,
            arabic: true,
            transliteration: true,
            meaningId: true,
          },
        })
      : [];

  const evaluationQuestions = generateEvaluationQuestions(words, distractorPool);

  return NextResponse.json({
    challenge,
    dateKey,
    timezone,
    pendingPastChallenges,
    evaluationQuestions,
  });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const body = await req.json();

    if (body?.action === "LEARN_WORD") {
      const parsed = learnWordSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
      }

      const { challengeId, vocabularyId } = parsed.data;

      const settings = await prisma.userSettings.findUnique({
        where: { userId: session.user.id },
        select: { timezone: true },
      });
      const timezone = settings?.timezone || "Asia/Jakarta";

      const result = await prisma.$transaction(async (tx) => {
        const challenge = await tx.dailyChallenge.findFirst({
          where: { id: challengeId, userId: session.user.id },
        });
        if (!challenge) {
          throw new Error("NOT_FOUND");
        }

        const wordRow = await tx.dailyChallengeWord.findUnique({
          where: {
            challengeId_vocabularyId: { challengeId, vocabularyId },
          },
        });
        if (!wordRow) {
          throw new Error("WORD_NOT_IN_CHALLENGE");
        }

        let xpAdded = 0;
        if (!wordRow.isLearned) {
          await tx.dailyChallengeWord.update({
            where: { id: wordRow.id },
            data: { isLearned: true, learnedAt: new Date() },
          });

          const learnedCount = await tx.dailyChallengeWord.count({
            where: { challengeId, isLearned: true },
          });

          await tx.dailyChallenge.update({
            where: { id: challengeId },
            data: {
              learnedCount,
              status:
                learnedCount >= challenge.targetCount
                  ? "LEARNING_DONE"
                  : "IN_PROGRESS",
            },
          });

          await tx.vocabularyProgress.upsert({
            where: {
              userId_vocabularyId: {
                userId: session.user.id,
                vocabularyId,
              },
            },
            update: {
              status: "LEARNING",
              lastStudiedAt: new Date(),
            },
            create: {
              userId: session.user.id,
              vocabularyId,
              status: "LEARNING",
              lastStudiedAt: new Date(),
            },
          });

          // Schedule first Muraja'ah review for tomorrow
          const tomorrow = new Date();
          tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
          await tx.reviewSchedule.upsert({
            where: {
              userId_vocabularyId: {
                userId: session.user.id,
                vocabularyId,
              },
            },
            update: {},
            create: {
              userId: session.user.id,
              vocabularyId,
              intervalDays: 1,
              easeFactor: 2.5,
              repetitions: 0,
              dueDate: tomorrow,
            },
          });

          const xpRes = await awardXpInTx(tx, {
            userId: session.user.id,
            source: "NEW_WORD",
            amount: XP_REWARDS.NEW_WORD,
            idempotencyKey: `new_word:${session.user.id}:${vocabularyId}`,
            description: "Mempelajari kosakata baru",
            timezone,
            wordsLearnedDelta: 1,
          });
          xpAdded = xpRes.xpAdded;
          await checkAndUnlockAchievements(tx, session.user.id);
        }

        return { xpAdded };
      });

      return NextResponse.json({ ok: true, ...result });
    }

    if (body?.action === "SUBMIT_EVALUATION") {
      const parsed = submitEvalSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data evaluasi tidak valid." }, { status: 400 });
      }

      const { challengeId, durationSec, answers } = parsed.data;
      const settings = await prisma.userSettings.findUnique({
        where: { userId: session.user.id },
        select: { timezone: true },
      });
      const timezone = settings?.timezone || "Asia/Jakarta";

      const result = await prisma.$transaction(async (tx) => {
        const challenge = await tx.dailyChallenge.findFirst({
          where: { id: challengeId, userId: session.user.id },
        });
        if (!challenge) {
          throw new Error("NOT_FOUND");
        }

        const graded = answers.map((a) => {
          const isCorrect = checkAnswerCorrect(
            a.questionType,
            a.userAnswer,
            a.correctAnswer
          );
          return { ...a, isCorrect };
        });

        const correctCount = graded.filter((g) => g.isCorrect).length;
        const score =
          graded.length > 0
            ? Number(((correctCount / graded.length) * 100).toFixed(2))
            : 0;

        const attempt = await tx.quizAttempt.create({
          data: {
            userId: session.user.id,
            challengeId,
            context: "DAILY_EVALUATION",
            score,
            totalQuestions: graded.length,
            correctCount,
            durationSec,
            completedAt: new Date(),
            answers: {
              create: graded.map((g) => ({
                vocabularyId: g.vocabularyId,
                questionType: g.questionType,
                userAnswer: g.userAnswer,
                correctAnswer: g.correctAnswer,
                isCorrect: g.isCorrect,
                confidenceLevel: g.confidenceLevel,
                timeSpentMs: g.timeSpentMs ?? 0,
              })),
            },
          },
        });

        let totalXpEarned = 0;

        // Update recognition vs active recall scores + award 2 XP per correct answer
        for (const g of graded) {
          const passive = isPassiveRecognitionType(g.questionType);
          const existingProg = await tx.vocabularyProgress.findUnique({
            where: {
              userId_vocabularyId: {
                userId: session.user.id,
                vocabularyId: g.vocabularyId,
              },
            },
          });

          const prevRec = existingProg?.recognitionScore ?? 0;
          const prevAct = existingProg?.activeRecallScore ?? 0;

          await tx.vocabularyProgress.upsert({
            where: {
              userId_vocabularyId: {
                userId: session.user.id,
                vocabularyId: g.vocabularyId,
              },
            },
            update: {
              correctCount: g.isCorrect ? { increment: 1 } : undefined,
              wrongCount: !g.isCorrect ? { increment: 1 } : undefined,
              recognitionScore: passive
                ? g.isCorrect
                  ? Math.min(100, prevRec + 25)
                  : Math.max(0, prevRec - 10)
                : undefined,
              activeRecallScore: !passive
                ? g.isCorrect
                  ? Math.min(100, prevAct + 25)
                  : Math.max(0, prevAct - 10)
                : undefined,
              lastStudiedAt: new Date(),
            },
            create: {
              userId: session.user.id,
              vocabularyId: g.vocabularyId,
              status: "LEARNING",
              correctCount: g.isCorrect ? 1 : 0,
              wrongCount: g.isCorrect ? 0 : 1,
              recognitionScore: passive && g.isCorrect ? 25 : 0,
              activeRecallScore: !passive && g.isCorrect ? 25 : 0,
              lastStudiedAt: new Date(),
            },
          });

          if (g.isCorrect) {
            const xpQ = await awardXpInTx(tx, {
              userId: session.user.id,
              source: "QUIZ_CORRECT",
              amount: XP_REWARDS.QUIZ_CORRECT,
              idempotencyKey: `quiz_correct:${challengeId}:${g.vocabularyId}`,
              description: "Jawaban evaluasi benar",
              timezone,
            });
            totalXpEarned += xpQ.xpAdded;
          }
        }

        await tx.dailyChallenge.update({
          where: { id: challengeId },
          data: {
            status: "COMPLETED",
            evaluationScore: score,
            xpAwarded: true,
            completedAt: new Date(),
          },
        });

        const xpBonus = await awardXpInTx(tx, {
          userId: session.user.id,
          source: "DAILY_CHALLENGE_COMPLETE",
          amount: XP_REWARDS.DAILY_CHALLENGE_COMPLETE,
          idempotencyKey: `challenge_complete:${challengeId}`,
          description: "Menyelesaikan tantangan harian",
          timezone,
          sessionsDelta: 1,
        });
        totalXpEarned += xpBonus.xpAdded;

        await tx.learningSession.create({
          data: {
            userId: session.user.id,
            type: "DAILY_CHALLENGE",
            referenceId: challengeId,
            score,
            durationSec,
            xpEarned: totalXpEarned,
            completedAt: new Date(),
          },
        });

        const unlockedAchievements = await checkAndUnlockAchievements(
          tx,
          session.user.id
        );

        return {
          attemptId: attempt.id,
          score,
          correctCount,
          totalQuestions: graded.length,
          totalXpEarned,
          unlockedAchievements,
          graded,
        };
      });

      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("[CHALLENGE_POST_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal memproses tantangan harian." },
      { status: 500 }
    );
  }
}
