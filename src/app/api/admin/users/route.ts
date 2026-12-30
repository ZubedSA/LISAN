import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/auth-helpers";

const updateUserStatusSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(["ACTIVE", "SUSPENDED"]),
});

export async function GET() {
  const { error, status } = await requireApiAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      createdAt: true,
      roles: { include: { role: true } },
      profile: {
        select: {
          placementCompleted: true,
          currentLevel: { select: { nameLatin: true, order: true } },
        },
      },
      statistics: {
        select: {
          totalXp: true,
          currentStreak: true,
          totalWordsLearned: true,
        },
      },
    },
  });

  return NextResponse.json({ users });
}

export async function PATCH(req: Request) {
  const { error, status, session } = await requireApiAdmin();
  if (error || !session) return NextResponse.json({ error }, { status });

  try {
    const body = await req.json();
    const parsed = updateUserStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }

    if (parsed.data.userId === session.user.id) {
      return NextResponse.json(
        { error: "Tidak dapat mengubah status akun Anda sendiri." },
        { status: 400 }
      );
    }

    const before = await prisma.user.findUnique({
      where: { id: parsed.data.userId },
      select: { status: true },
    });
    if (!before) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: parsed.data.userId },
        data: { status: parsed.data.status },
        select: { id: true, status: true },
      });

      await tx.auditLog.create({
        data: {
          actorId: session.user.id,
          action: "UPDATE",
          entityType: "User",
          entityId: user.id,
          beforeJson: { status: before.status },
          afterJson: { status: user.status },
        },
      });

      return user;
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("[ADMIN_USERS_PATCH]", err);
    return NextResponse.json({ error: "Gagal mengubah status pengguna." }, { status: 500 });
  }
}
