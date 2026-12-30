import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import { awardXpInTx, checkAndUnlockAchievements } from "@/features/statistics/xp-service";
import { XP_REWARDS } from "@/lib/constants";
import { getDateKeyInTimezone } from "@/lib/utils";

interface DialogueQuestionStored {
  id: string;
  questionText: string;
  options: Array<{ id: string; text: string }>;
  correctKey: string;
}

const submitHiwarSchema = z.object({
  dialogueId: z.string().min(1),
  answers: z.record(z.string(), z.string()),
});

export async function GET() {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const dialogues = await prisma.situationalDialogue.findMany({
    where: { archivedAt: null },
    orderBy: [{ level: { order: "asc" } }, { orderIndex: "asc" }],
    include: {
      level: { select: { id: true, order: true, nameLatin: true, nameArabic: true } },
    },
  });

  const sanitized = dialogues.map((d) => {
    const rawQuestions = (d.questionsJson as unknown as DialogueQuestionStored[] | null) ?? [];
    return {
      id: d.id,
      slug: d.slug,
      title: d.title,
      arabicTitle: d.arabicTitle,
      scenario: d.scenario,
      level: d.level,
      linesJson: d.linesJson,
      keyVocabJson: d.keyVocabJson,
      questions: rawQuestions.map((q) => ({
        id: q.id,
        questionText: q.questionText,
        options: q.options,
      })),
    };
  });

  return NextResponse.json({ dialogues: sanitized });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const body = await req.json();
    const parsed = submitHiwarSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Jawaban tidak valid." }, { status: 400 });
    }

    const dialogue = await prisma.situationalDialogue.findFirst({
      where: { id: parsed.data.dialogueId, archivedAt: null },
    });
    if (!dialogue) {
      return NextResponse.json({ error: "Dialog tidak ditemukan." }, { status: 404 });
    }

    const questions =
      (dialogue.questionsJson as unknown as DialogueQuestionStored[] | null) ?? [];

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
        idempotencyKey: `hiwar:${session.user.id}:${dialogue.id}:${dateKey}`,
        description: `Menyelesaikan Dialog Situasional: ${dialogue.title}`,
        timezone,
        sessionsDelta: 1,
      });

      await tx.learningSession.create({
        data: {
          userId: session.user.id,
          type: "HIWAR",
          referenceId: dialogue.id,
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
    console.error("[HIWAR_POST_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal memproses evaluasi dialog." },
      { status: 500 }
    );
  }
}
