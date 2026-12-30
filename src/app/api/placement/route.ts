import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import { calculatePlacementScores } from "@/features/placement/scoring";

const submitPlacementSchema = z.object({
  testId: z.string().min(1),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedKey: z.string().min(1),
        timeSpentMs: z.number().int().min(0).optional(),
      })
    )
    .min(1, "Minimal satu jawaban harus dikirim."),
});

export async function GET() {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const activeTest = await prisma.placementTest.findFirst({
    where: { isActive: true, archivedAt: null },
    orderBy: { version: "desc" },
    include: {
      questions: {
        where: { archivedAt: null },
        orderBy: { orderIndex: "asc" },
        select: {
          id: true,
          skill: true,
          difficulty: true,
          orderIndex: true,
          prompt: true,
          arabicPrompt: true,
          audioUrl: true,
          optionsJson: true,
        },
      },
    },
  });

  const latestAttempt = await prisma.placementAttempt.findFirst({
    where: { userId: session.user.id, completedAt: { not: null } },
    orderBy: { completedAt: "desc" },
    include: {
      assignedLevel: true,
      test: { select: { version: true, title: true } },
    },
  });

  return NextResponse.json({
    test: activeTest,
    latestAttempt,
  });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const body = await req.json();
    const parsed = submitPlacementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data jawaban tidak valid." },
        { status: 400 }
      );
    }

    const test = await prisma.placementTest.findUnique({
      where: { id: parsed.data.testId },
      include: {
        questions: {
          where: { archivedAt: null },
          orderBy: { orderIndex: "asc" },
        },
      },
    });

    if (!test || test.questions.length === 0) {
      return NextResponse.json(
        { error: "Placement test tidak ditemukan atau belum memiliki soal." },
        { status: 404 }
      );
    }

    const result = calculatePlacementScores(
      test.questions.map((q) => ({
        id: q.id,
        skill: q.skill,
        correctKey: q.correctKey,
        difficulty: q.difficulty,
      })),
      parsed.data.answers,
      {
        vocabWeight: test.vocabWeight,
        sentenceWeight: test.sentenceWeight,
        readingWeight: test.readingWeight,
        listeningWeight: test.listeningWeight,
      }
    );

    const assignedLevel = await prisma.learningLevel.findUnique({
      where: { code: result.assignedLevelCode },
    });

    if (!assignedLevel) {
      return NextResponse.json(
        { error: "Konfigurasi level pembelajaran belum tersedia di database." },
        { status: 500 }
      );
    }

    const attempt = await prisma.$transaction(async (tx) => {
      const createdAttempt = await tx.placementAttempt.create({
        data: {
          userId: session.user.id,
          testId: test.id,
          assignedLevelId: assignedLevel.id,
          vocabScore: result.vocabScore,
          sentenceScore: result.sentenceScore,
          readingScore: result.readingScore,
          listeningScore: result.listeningScore,
          totalScore: result.totalScore,
          completedAt: new Date(),
          answers: {
            create: result.gradedAnswers.map((a) => ({
              questionId: a.questionId,
              selectedKey: a.selectedKey,
              isCorrect: a.isCorrect,
              timeSpentMs: a.timeSpentMs,
            })),
          },
        },
        include: {
          assignedLevel: true,
        },
      });

      await tx.userProfile.upsert({
        where: { userId: session.user.id },
        update: {
          currentLevelId: assignedLevel.id,
          placementCompleted: true,
          placementDate: new Date(),
        },
        create: {
          userId: session.user.id,
          currentLevelId: assignedLevel.id,
          placementCompleted: true,
          placementDate: new Date(),
        },
      });

      return createdAttempt;
    });

    return NextResponse.json({ attempt });
  } catch (err) {
    console.error("[PLACEMENT_SUBMIT_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal memproses hasil placement test." },
      { status: 500 }
    );
  }
}
