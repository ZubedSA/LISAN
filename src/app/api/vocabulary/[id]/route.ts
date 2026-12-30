import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import { getRootCoreMeaning } from "@/features/roots/root-families";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const { id } = await context.params;

  const vocab = await prisma.vocabulary.findFirst({
    where: { id, archivedAt: null },
    include: {
      category: true,
      level: true,
      examples: { orderBy: { orderIndex: "asc" } },
      audios: { orderBy: { isPrimary: "desc" } },
      relationsFrom: {
        include: {
          target: {
            select: {
              id: true,
              arabic: true,
              transliteration: true,
              meaningId: true,
              partOfSpeech: true,
            },
          },
        },
      },
      relationsTo: {
        include: {
          source: {
            select: {
              id: true,
              arabic: true,
              transliteration: true,
              meaningId: true,
              partOfSpeech: true,
            },
          },
        },
      },
      progress: {
        where: { userId: session.user.id },
        take: 1,
      },
      reviewSchedules: {
        where: { userId: session.user.id },
        take: 1,
      },
    },
  });

  if (!vocab) {
    return NextResponse.json({ error: "Kosakata tidak ditemukan." }, { status: 404 });
  }

  const rootSiblings = vocab.rootLetters
    ? await prisma.vocabulary.findMany({
        where: {
          rootLetters: vocab.rootLetters,
          archivedAt: null,
          id: { not: vocab.id },
        },
        orderBy: { frequencyRank: "asc" },
        take: 12,
        select: {
          id: true,
          arabic: true,
          transliteration: true,
          meaningId: true,
          partOfSpeech: true,
        },
      })
    : [];

  return NextResponse.json({
    vocabulary: {
      ...vocab,
      rootCoreMeaning: vocab.rootLetters ? getRootCoreMeaning(vocab.rootLetters) : null,
      rootSiblings,
      userProgress: vocab.progress[0] ?? null,
      reviewSchedule: vocab.reviewSchedules[0] ?? null,
    },
  });
}
