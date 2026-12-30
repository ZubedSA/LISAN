import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";

export async function POST(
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
    select: { id: true },
  });
  if (!vocab) {
    return NextResponse.json({ error: "Kosakata tidak ditemukan." }, { status: 404 });
  }

  const existing = await prisma.vocabularyProgress.findUnique({
    where: {
      userId_vocabularyId: {
        userId: session.user.id,
        vocabularyId: id,
      },
    },
  });

  const nextFavorite = !(existing?.isFavorite ?? false);

  const updated = await prisma.vocabularyProgress.upsert({
    where: {
      userId_vocabularyId: {
        userId: session.user.id,
        vocabularyId: id,
      },
    },
    update: { isFavorite: nextFavorite },
    create: {
      userId: session.user.id,
      vocabularyId: id,
      isFavorite: nextFavorite,
      status: "NEW",
    },
  });

  return NextResponse.json({ isFavorite: updated.isFavorite });
}
