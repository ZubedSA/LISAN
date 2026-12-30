import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/auth-helpers";

const createListeningSchema = z.object({
  kind: z.literal("ISTIMA"),
  title: z.string().trim().min(2),
  description: z.string().trim().optional().nullable(),
  type: z.enum(["CONVERSATION", "VOCABULARY", "SENTENCE"]).default("CONVERSATION"),
  levelId: z.string().min(1),
  audioUrl: z.string().trim().min(1),
  transcriptAr: z.string().trim().min(1),
  translationId: z.string().trim().min(1),
  questionText: z.string().trim().optional(),
  options: z.array(z.string().trim().min(1)).optional(),
  correctIndex: z.number().int().min(0).optional(),
});

const createSpeakingSchema = z.object({
  kind: z.literal("KALAM"),
  title: z.string().trim().min(2),
  description: z.string().trim().optional().nullable(),
  type: z.enum(["PRONUNCIATION", "QA", "DIALOGUE", "CONVERSATION"]).default("PRONUNCIATION"),
  levelId: z.string().min(1),
  arabicPrompt: z.string().trim().min(1),
  transliteration: z.string().trim().optional().nullable(),
  translationId: z.string().trim().min(1),
  sampleAudioUrl: z.string().trim().optional().nullable(),
});

const createReadingSchema = z.object({
  kind: z.literal("QIRAAH"),
  title: z.string().trim().min(2),
  arabicTitle: z.string().trim().optional().nullable(),
  levelId: z.string().min(1),
  arabicText: z.string().trim().min(1),
  translationId: z.string().trim().min(1),
  questionText: z.string().trim().optional(),
  options: z.array(z.string().trim().min(1)).optional(),
  correctIndex: z.number().int().min(0).optional(),
});

const createTarkibSchema = z.object({
  kind: z.literal("TARKIB"),
  patternArabic: z.string().trim().min(2),
  patternTranslit: z.string().trim().min(2),
  patternMeaningId: z.string().trim().min(2),
  usageNotes: z.string().trim().optional().nullable(),
  levelId: z.string().min(1),
  exampleArabic: z.string().trim().min(2),
  exampleTranslit: z.string().trim().min(2),
  exampleMeaningId: z.string().trim().min(2),
});

const createHiwarSchema = z.object({
  kind: z.literal("HIWAR"),
  title: z.string().trim().min(2),
  scenario: z.string().trim().min(2),
  levelId: z.string().min(1),
  speakerA: z.string().trim().min(1),
  lineAAr: z.string().trim().min(2),
  lineAId: z.string().trim().min(2),
  speakerB: z.string().trim().min(1),
  lineBAr: z.string().trim().min(2),
  lineBId: z.string().trim().min(2),
  questionText: z.string().trim().optional(),
  options: z.array(z.string().trim().min(1)).optional(),
  correctIndex: z.number().int().min(0).optional(),
});

const archiveMaterialSchema = z.object({
  kind: z.enum(["ISTIMA", "KALAM", "QIRAAH", "TARKIB", "HIWAR"]),
  id: z.string().min(1),
  archive: z.boolean(),
});

export async function GET() {
  const { error, status } = await requireApiAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const [listening, speaking, reading, patterns, dialogues, levels] = await Promise.all([
    prisma.listeningMaterial.findMany({
      orderBy: [{ level: { order: "asc" } }, { createdAt: "desc" }],
      include: {
        level: { select: { id: true, order: true, nameLatin: true } },
        questions: { orderBy: { orderIndex: "asc" } },
      },
    }),
    prisma.speakingMaterial.findMany({
      orderBy: [{ level: { order: "asc" } }, { createdAt: "desc" }],
      include: {
        level: { select: { id: true, order: true, nameLatin: true } },
      },
    }),
    prisma.readingMaterial.findMany({
      orderBy: [{ level: { order: "asc" } }, { createdAt: "desc" }],
      include: {
        level: { select: { id: true, order: true, nameLatin: true } },
        questions: { orderBy: { orderIndex: "asc" } },
      },
    }),
    prisma.sentencePattern.findMany({
      orderBy: [{ level: { order: "asc" } }, { createdAt: "desc" }],
      include: {
        level: { select: { id: true, order: true, nameLatin: true } },
      },
    }),
    prisma.situationalDialogue.findMany({
      orderBy: [{ level: { order: "asc" } }, { createdAt: "desc" }],
      include: {
        level: { select: { id: true, order: true, nameLatin: true } },
      },
    }),
    prisma.learningLevel.findMany({ orderBy: { order: "asc" } }),
  ]);

  return NextResponse.json({ listening, speaking, reading, patterns, dialogues, levels });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAdmin();
  if (error || !session) return NextResponse.json({ error }, { status });

  try {
    const body = await req.json();
    const optionKeys = ["a", "b", "c", "d"];

    if (body?.kind === "ISTIMA") {
      const parsed = createListeningSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data Istima' tidak valid." }, { status: 400 });
      }
      const d = parsed.data;
      const created = await prisma.$transaction(async (tx) => {
        const mat = await tx.listeningMaterial.create({
          data: {
            title: d.title,
            description: d.description || null,
            type: d.type,
            levelId: d.levelId,
            audioUrl: d.audioUrl,
            transcriptAr: d.transcriptAr,
            translationId: d.translationId,
            questions:
              d.questionText && d.options && d.options.length >= 2
                ? {
                    create: {
                      orderIndex: 1,
                      questionText: d.questionText,
                      optionsJson: d.options.map((text, idx) => ({
                        id: optionKeys[idx] ?? `opt-${idx}`,
                        text,
                      })),
                      correctKey: optionKeys[d.correctIndex ?? 0] ?? "a",
                    },
                  }
                : undefined,
          },
        });
        await tx.auditLog.create({
          data: {
            actorId: session.user.id,
            action: "CREATE",
            entityType: "ListeningMaterial",
            entityId: mat.id,
            afterJson: { title: mat.title, levelId: mat.levelId },
          },
        });
        return mat;
      });
      return NextResponse.json({ material: created }, { status: 201 });
    }

    if (body?.kind === "KALAM") {
      const parsed = createSpeakingSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data Kalam tidak valid." }, { status: 400 });
      }
      const d = parsed.data;
      const created = await prisma.$transaction(async (tx) => {
        const mat = await tx.speakingMaterial.create({
          data: {
            title: d.title,
            description: d.description || null,
            type: d.type,
            levelId: d.levelId,
            arabicPrompt: d.arabicPrompt,
            transliteration: d.transliteration || null,
            translationId: d.translationId,
            sampleAudioUrl: d.sampleAudioUrl || null,
          },
        });
        await tx.auditLog.create({
          data: {
            actorId: session.user.id,
            action: "CREATE",
            entityType: "SpeakingMaterial",
            entityId: mat.id,
            afterJson: { title: mat.title, levelId: mat.levelId },
          },
        });
        return mat;
      });
      return NextResponse.json({ material: created }, { status: 201 });
    }

    if (body?.kind === "QIRAAH") {
      const parsed = createReadingSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data Qira'ah tidak valid." }, { status: 400 });
      }
      const d = parsed.data;
      const created = await prisma.$transaction(async (tx) => {
        const mat = await tx.readingMaterial.create({
          data: {
            title: d.title,
            arabicTitle: d.arabicTitle || null,
            levelId: d.levelId,
            arabicText: d.arabicText,
            translationId: d.translationId,
            questions:
              d.questionText && d.options && d.options.length >= 2
                ? {
                    create: {
                      orderIndex: 1,
                      questionText: d.questionText,
                      optionsJson: d.options.map((text, idx) => ({
                        id: optionKeys[idx] ?? `opt-${idx}`,
                        text,
                      })),
                      correctKey: optionKeys[d.correctIndex ?? 0] ?? "a",
                    },
                  }
                : undefined,
          },
        });
        await tx.auditLog.create({
          data: {
            actorId: session.user.id,
            action: "CREATE",
            entityType: "ReadingMaterial",
            entityId: mat.id,
            afterJson: { title: mat.title, levelId: mat.levelId },
          },
        });
        return mat;
      });
      return NextResponse.json({ material: created }, { status: 201 });
    }

    if (body?.kind === "TARKIB") {
      const parsed = createTarkibSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data Pola Kalimat tidak valid." }, { status: 400 });
      }
      const d = parsed.data;
      const slug = `pat-${Date.now()}`;
      const created = await prisma.$transaction(async (tx) => {
        const pat = await tx.sentencePattern.create({
          data: {
            slug,
            patternArabic: d.patternArabic,
            patternTranslit: d.patternTranslit,
            patternMeaningId: d.patternMeaningId,
            usageNotes: d.usageNotes || null,
            levelId: d.levelId,
            examplesJson: [
              {
                arabic: d.exampleArabic,
                transliteration: d.exampleTranslit,
                meaningId: d.exampleMeaningId,
              },
            ],
          },
        });
        await tx.auditLog.create({
          data: {
            actorId: session.user.id,
            action: "CREATE",
            entityType: "SentencePattern",
            entityId: pat.id,
            afterJson: { patternMeaningId: pat.patternMeaningId },
          },
        });
        return pat;
      });
      return NextResponse.json({ material: created }, { status: 201 });
    }

    if (body?.kind === "HIWAR") {
      const parsed = createHiwarSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Data Dialog Situasional tidak valid." }, { status: 400 });
      }
      const d = parsed.data;
      const slug = `hiwar-${Date.now()}`;
      const created = await prisma.$transaction(async (tx) => {
        const dlg = await tx.situationalDialogue.create({
          data: {
            slug,
            title: d.title,
            scenario: d.scenario,
            levelId: d.levelId,
            linesJson: [
              {
                speakerAr: d.speakerA,
                speakerId: d.speakerA,
                arabic: d.lineAAr,
                transliteration: "",
                translationId: d.lineAId,
              },
              {
                speakerAr: d.speakerB,
                speakerId: d.speakerB,
                arabic: d.lineBAr,
                transliteration: "",
                translationId: d.lineBId,
              },
            ],
            questionsJson:
              d.questionText && d.options && d.options.length >= 2
                ? [
                    {
                      id: "q1",
                      questionText: d.questionText,
                      options: d.options.map((text, idx) => ({
                        id: optionKeys[idx] ?? `opt-${idx}`,
                        text,
                      })),
                      correctKey: optionKeys[d.correctIndex ?? 0] ?? "a",
                    },
                  ]
                : [],
          },
        });
        await tx.auditLog.create({
          data: {
            actorId: session.user.id,
            action: "CREATE",
            entityType: "SituationalDialogue",
            entityId: dlg.id,
            afterJson: { title: dlg.title, scenario: dlg.scenario },
          },
        });
        return dlg;
      });
      return NextResponse.json({ material: created }, { status: 201 });
    }

    return NextResponse.json({ error: "Jenis materi tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("[ADMIN_MATERIALS_POST]", err);
    return NextResponse.json({ error: "Gagal menambah materi." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const { error, status, session } = await requireApiAdmin();
  if (error || !session) return NextResponse.json({ error }, { status });

  try {
    const body = await req.json();
    const parsed = archiveMaterialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }

    const { kind, id, archive } = parsed.data;
    const archivedAt = archive ? new Date() : null;

    await prisma.$transaction(async (tx) => {
      if (kind === "ISTIMA") {
        await tx.listeningMaterial.update({ where: { id }, data: { archivedAt } });
      } else if (kind === "KALAM") {
        await tx.speakingMaterial.update({ where: { id }, data: { archivedAt } });
      } else if (kind === "QIRAAH") {
        await tx.readingMaterial.update({ where: { id }, data: { archivedAt } });
      } else if (kind === "TARKIB") {
        await tx.sentencePattern.update({ where: { id }, data: { archivedAt } });
      } else {
        await tx.situationalDialogue.update({ where: { id }, data: { archivedAt } });
      }

      await tx.auditLog.create({
        data: {
          actorId: session.user.id,
          action: archive ? "ARCHIVE" : "RESTORE",
          entityType: `Material_${kind}`,
          entityId: id,
          afterJson: { archivedAt },
        },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[ADMIN_MATERIALS_PATCH]", err);
    return NextResponse.json({ error: "Gagal memperbarui status materi." }, { status: 500 });
  }
}
