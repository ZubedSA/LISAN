import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { stripArabicHarakat } from "@/lib/utils";

const updateVocabSchema = z.object({
  arabic: z.string().trim().min(1),
  transliteration: z.string().trim().min(1),
  meaningId: z.string().trim().min(1),
  partOfSpeech: z.enum(["ISM", "FIIL", "HARF", "SIFAH", "DHARF", "DHAMIR", "OTHER"]),
  singularForm: z.string().trim().optional().nullable(),
  pluralForm: z.string().trim().optional().nullable(),
  rootLetters: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
  levelId: z.string().min(1),
  categoryId: z.string().min(1),
  audioUrl: z.string().trim().optional().nullable(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error, status } = await requireApiAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const { id } = await context.params;
  const [vocabulary, categories, levels] = await Promise.all([
    prisma.vocabulary.findUnique({
      where: { id },
      include: {
        audios: { where: { isPrimary: true }, take: 1 },
        examples: { take: 1 },
      },
    }),
    prisma.vocabularyCategory.findMany({
      where: { archivedAt: null },
      orderBy: { orderIndex: "asc" },
    }),
    prisma.learningLevel.findMany({ orderBy: { order: "asc" } }),
  ]);

  if (!vocabulary) {
    return NextResponse.json({ error: "Kosakata tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ vocabulary, categories, levels });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error, status, session } = await requireApiAdmin();
  if (error || !session) return NextResponse.json({ error }, { status });

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateVocabSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    const before = await prisma.vocabulary.findUnique({ where: { id } });
    if (!before) {
      return NextResponse.json({ error: "Kosakata tidak ditemukan." }, { status: 404 });
    }

    const d = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      const vocab = await tx.vocabulary.update({
        where: { id },
        data: {
          arabic: d.arabic,
          arabicPlain: stripArabicHarakat(d.arabic),
          transliteration: d.transliteration,
          meaningId: d.meaningId,
          partOfSpeech: d.partOfSpeech,
          singularForm: d.singularForm || null,
          pluralForm: d.pluralForm || null,
          rootLetters: d.rootLetters || null,
          notes: d.notes || null,
          levelId: d.levelId,
          categoryId: d.categoryId,
        },
      });

      if (d.audioUrl) {
        const existingAudio = await tx.vocabularyAudio.findFirst({
          where: { vocabularyId: id, isPrimary: true },
        });
        if (existingAudio) {
          await tx.vocabularyAudio.update({
            where: { id: existingAudio.id },
            data: { audioUrl: d.audioUrl },
          });
        } else {
          await tx.vocabularyAudio.create({
            data: { vocabularyId: id, audioUrl: d.audioUrl, isPrimary: true },
          });
        }
      }

      await tx.auditLog.create({
        data: {
          actorId: session.user.id,
          action: "UPDATE",
          entityType: "Vocabulary",
          entityId: id,
          beforeJson: {
            arabic: before.arabic,
            meaningId: before.meaningId,
            levelId: before.levelId,
          },
          afterJson: {
            arabic: vocab.arabic,
            meaningId: vocab.meaningId,
            levelId: vocab.levelId,
          },
        },
      });

      return vocab;
    });

    return NextResponse.json({ vocabulary: updated });
  } catch (err) {
    console.error("[ADMIN_VOCAB_EDIT]", err);
    return NextResponse.json({ error: "Gagal memperbarui kosakata." }, { status: 500 });
  }
}
