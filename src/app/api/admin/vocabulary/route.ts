import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { stripArabicHarakat } from "@/lib/utils";

const createVocabSchema = z.object({
  arabic: z.string().trim().min(1, "Tulisan Arab wajib diisi."),
  transliteration: z.string().trim().min(1, "Transliterasi wajib diisi."),
  meaningId: z.string().trim().min(1, "Arti bahasa Indonesia wajib diisi."),
  partOfSpeech: z
    .enum(["ISM", "FIIL", "HARF", "SIFAH", "DHARF", "DHAMIR", "OTHER"])
    .default("ISM"),
  singularForm: z.string().trim().optional().nullable(),
  pluralForm: z.string().trim().optional().nullable(),
  rootLetters: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
  levelId: z.string().min(1),
  categoryId: z.string().min(1),
  audioUrl: z.string().trim().optional().nullable(),
  exampleArabic: z.string().trim().optional().nullable(),
  exampleTranslation: z.string().trim().optional().nullable(),
});

const archiveVocabSchema = z.object({
  id: z.string().min(1),
  archive: z.boolean(),
});

export async function GET() {
  const { error, status } = await requireApiAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const [vocabularies, categories, levels] = await Promise.all([
    prisma.vocabulary.findMany({
      orderBy: [{ level: { order: "asc" } }, { createdAt: "desc" }],
      take: 100,
      include: {
        category: { select: { id: true, nameId: true } },
        level: { select: { id: true, order: true, nameLatin: true } },
        audios: { take: 1 },
        examples: { take: 1 },
      },
    }),
    prisma.vocabularyCategory.findMany({
      where: { archivedAt: null },
      orderBy: { orderIndex: "asc" },
    }),
    prisma.learningLevel.findMany({ orderBy: { order: "asc" } }),
  ]);

  return NextResponse.json({ vocabularies, categories, levels });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAdmin();
  if (error || !session) return NextResponse.json({ error }, { status });

  try {
    const body = await req.json();
    const parsed = createVocabSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data kosakata tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const arabicPlain = stripArabicHarakat(d.arabic);

    const created = await prisma.$transaction(async (tx) => {
      const vocab = await tx.vocabulary.create({
        data: {
          arabic: d.arabic,
          arabicPlain,
          transliteration: d.transliteration,
          meaningId: d.meaningId,
          partOfSpeech: d.partOfSpeech,
          singularForm: d.singularForm || null,
          pluralForm: d.pluralForm || null,
          rootLetters: d.rootLetters || null,
          notes: d.notes || null,
          levelId: d.levelId,
          categoryId: d.categoryId,
          audios: d.audioUrl
            ? { create: { audioUrl: d.audioUrl, isPrimary: true } }
            : undefined,
          examples:
            d.exampleArabic && d.exampleTranslation
              ? {
                  create: {
                    arabicText: d.exampleArabic,
                    translationId: d.exampleTranslation,
                  },
                }
              : undefined,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: session.user.id,
          action: "CREATE",
          entityType: "Vocabulary",
          entityId: vocab.id,
          afterJson: vocab,
        },
      });

      return vocab;
    });

    return NextResponse.json({ vocabulary: created }, { status: 201 });
  } catch (err) {
    console.error("[ADMIN_VOCAB_CREATE]", err);
    return NextResponse.json({ error: "Gagal menambah kosakata." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const { error, status, session } = await requireApiAdmin();
  if (error || !session) return NextResponse.json({ error }, { status });

  try {
    const body = await req.json();
    const parsed = archiveVocabSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }

    const before = await prisma.vocabulary.findUnique({ where: { id: parsed.data.id } });
    if (!before) {
      return NextResponse.json({ error: "Kosakata tidak ditemukan." }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const vocab = await tx.vocabulary.update({
        where: { id: parsed.data.id },
        data: { archivedAt: parsed.data.archive ? new Date() : null },
      });

      await tx.auditLog.create({
        data: {
          actorId: session.user.id,
          action: parsed.data.archive ? "ARCHIVE" : "RESTORE",
          entityType: "Vocabulary",
          entityId: vocab.id,
          beforeJson: { archivedAt: before.archivedAt },
          afterJson: { archivedAt: vocab.archivedAt },
        },
      });

      return vocab;
    });

    return NextResponse.json({ vocabulary: updated });
  } catch (err) {
    console.error("[ADMIN_VOCAB_PATCH]", err);
    return NextResponse.json({ error: "Gagal memperbarui kosakata." }, { status: 500 });
  }
}
