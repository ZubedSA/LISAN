import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/auth-helpers";

const createTestSchema = z.object({
  action: z.literal("CREATE_TEST"),
  title: z.string().trim().min(3),
  description: z.string().trim().optional().nullable(),
  vocabWeight: z.number().min(0).max(1).default(0.3),
  sentenceWeight: z.number().min(0).max(1).default(0.25),
  readingWeight: z.number().min(0).max(1).default(0.2),
  listeningWeight: z.number().min(0).max(1).default(0.25),
});

const activateTestSchema = z.object({
  action: z.literal("ACTIVATE_TEST"),
  testId: z.string().min(1),
});

const addQuestionSchema = z.object({
  action: z.literal("ADD_QUESTION"),
  testId: z.string().min(1),
  skill: z.enum(["VOCABULARY", "SENTENCE_COMPREHENSION", "READING", "LISTENING"]),
  difficulty: z.number().int().min(1).max(5).default(1),
  prompt: z.string().trim().min(2),
  arabicPrompt: z.string().trim().optional().nullable(),
  audioUrl: z.string().trim().optional().nullable(),
  options: z.array(z.string().trim().min(1)).min(2).max(4),
  correctIndex: z.number().int().min(0).max(3),
});

export async function GET() {
  const { error, status } = await requireApiAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const tests = await prisma.placementTest.findMany({
    orderBy: { version: "desc" },
    include: {
      questions: {
        where: { archivedAt: null },
        orderBy: { orderIndex: "asc" },
      },
      _count: { select: { attempts: true } },
    },
  });

  return NextResponse.json({ tests });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAdmin();
  if (error || !session) return NextResponse.json({ error }, { status });

  try {
    const body = await req.json();

    if (body?.action === "CREATE_TEST") {
      const parsed = createTestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data tes tidak valid." }, { status: 400 });
      }
      const d = parsed.data;
      const latest = await prisma.placementTest.findFirst({
        orderBy: { version: "desc" },
        select: { version: true },
      });
      const nextVersion = (latest?.version ?? 0) + 1;

      const created = await prisma.$transaction(async (tx) => {
        const test = await tx.placementTest.create({
          data: {
            version: nextVersion,
            title: d.title,
            description: d.description || null,
            vocabWeight: d.vocabWeight,
            sentenceWeight: d.sentenceWeight,
            readingWeight: d.readingWeight,
            listeningWeight: d.listeningWeight,
            isActive: false,
          },
        });
        await tx.auditLog.create({
          data: {
            actorId: session.user.id,
            action: "CREATE",
            entityType: "PlacementTest",
            entityId: test.id,
            afterJson: { version: test.version, title: test.title },
          },
        });
        return test;
      });
      return NextResponse.json({ test: created }, { status: 201 });
    }

    if (body?.action === "ACTIVATE_TEST") {
      const parsed = activateTestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        await tx.placementTest.updateMany({
          data: { isActive: false },
        });
        await tx.placementTest.update({
          where: { id: parsed.data.testId },
          data: { isActive: true },
        });
        await tx.auditLog.create({
          data: {
            actorId: session.user.id,
            action: "UPDATE",
            entityType: "PlacementTest",
            entityId: parsed.data.testId,
            afterJson: { isActive: true },
          },
        });
      });
      return NextResponse.json({ ok: true });
    }

    if (body?.action === "ADD_QUESTION") {
      const parsed = addQuestionSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data soal tidak valid." }, { status: 400 });
      }
      const d = parsed.data;
      const optionKeys = ["a", "b", "c", "d"];

      const lastQ = await prisma.placementQuestion.findFirst({
        where: { testId: d.testId },
        orderBy: { orderIndex: "desc" },
        select: { orderIndex: true },
      });
      const nextOrder = (lastQ?.orderIndex ?? 0) + 1;

      const created = await prisma.$transaction(async (tx) => {
        const q = await tx.placementQuestion.create({
          data: {
            testId: d.testId,
            skill: d.skill,
            difficulty: d.difficulty,
            orderIndex: nextOrder,
            prompt: d.prompt,
            arabicPrompt: d.arabicPrompt || null,
            audioUrl: d.audioUrl || null,
            optionsJson: d.options.map((text, idx) => ({
              id: optionKeys[idx] ?? `opt-${idx}`,
              text,
            })),
            correctKey: optionKeys[d.correctIndex] ?? "a",
          },
        });
        await tx.auditLog.create({
          data: {
            actorId: session.user.id,
            action: "CREATE",
            entityType: "PlacementQuestion",
            entityId: q.id,
            afterJson: { testId: d.testId, skill: d.skill },
          },
        });
        return q;
      });
      return NextResponse.json({ question: created }, { status: 201 });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("[ADMIN_PLACEMENT_POST]", err);
    return NextResponse.json({ error: "Gagal memproses placement test." }, { status: 500 });
  }
}
