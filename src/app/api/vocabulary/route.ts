import { NextResponse } from "next/server";
import type { MasteryStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import { stripArabicHarakat } from "@/lib/utils";

export async function GET(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const categoryId = searchParams.get("categoryId") || "";
  const levelId = searchParams.get("levelId") || "";
  const rootLetters = searchParams.get("root")?.trim() || "";
  const mastery = searchParams.get("mastery") as MasteryStatus | "" | null;
  const favoriteOnly = searchParams.get("favorite") === "true";
  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize") || "24")));

  const where: Prisma.VocabularyWhereInput = {
    archivedAt: null,
  };

  if (q) {
    const plain = stripArabicHarakat(q);
    where.OR = [
      { arabic: { contains: q, mode: "insensitive" } },
      { arabicPlain: { contains: plain, mode: "insensitive" } },
      { transliteration: { contains: q, mode: "insensitive" } },
      { meaningId: { contains: q, mode: "insensitive" } },
      { rootLetters: { contains: q, mode: "insensitive" } },
    ];
  }

  if (rootLetters) {
    where.rootLetters = rootLetters;
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (levelId) {
    where.levelId = levelId;
  }

  if (favoriteOnly) {
    where.progress = {
      some: {
        userId: session.user.id,
        isFavorite: true,
      },
    };
  } else if (mastery) {
    if (mastery === "NEW") {
      where.AND = [
        {
          OR: [
            { progress: { none: { userId: session.user.id } } },
            { progress: { some: { userId: session.user.id, status: "NEW" } } },
          ],
        },
      ];
    } else {
      where.progress = {
        some: {
          userId: session.user.id,
          status: mastery,
        },
      };
    }
  }

  const [total, items, categories, levels] = await Promise.all([
    prisma.vocabulary.count({ where }),
    prisma.vocabulary.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: [{ level: { order: "asc" } }, { frequencyRank: "asc" }, { createdAt: "asc" }],
      include: {
        category: { select: { id: true, nameId: true, nameArabic: true } },
        level: { select: { id: true, order: true, nameLatin: true, nameArabic: true } },
        audios: { where: { isPrimary: true }, take: 1 },
        progress: {
          where: { userId: session.user.id },
          take: 1,
        },
      },
    }),
    prisma.vocabularyCategory.findMany({
      where: { archivedAt: null },
      orderBy: { orderIndex: "asc" },
      select: { id: true, nameId: true, nameArabic: true },
    }),
    prisma.learningLevel.findMany({
      orderBy: { order: "asc" },
      select: { id: true, order: true, nameLatin: true, nameArabic: true },
    }),
  ]);

  return NextResponse.json({
    items: items.map((v) => ({
      ...v,
      userProgress: v.progress[0] ?? null,
    })),
    total,
    page,
    pageSize,
    categories,
    levels,
  });
}
