import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth-helpers";
import { updateProfileSchema } from "@/lib/validators/auth";

export async function GET() {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
      profile: {
        include: {
          currentLevel: true,
        },
      },
      settings: true,
      roles: {
        include: { role: true },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const { error, status, session } = await requireApiAuth();
  if (error || !session) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    await prisma.$transaction(async (tx) => {
      if (data.name !== undefined) {
        await tx.user.update({
          where: { id: session.user.id },
          data: { name: data.name },
        });
      }

      if (
        data.displayName !== undefined ||
        data.bio !== undefined ||
        data.dailyWordTarget !== undefined
      ) {
        await tx.userProfile.upsert({
          where: { userId: session.user.id },
          update: {
            ...(data.displayName !== undefined && { displayName: data.displayName }),
            ...(data.bio !== undefined && { bio: data.bio }),
            ...(data.dailyWordTarget !== undefined && {
              dailyWordTarget: data.dailyWordTarget,
            }),
          },
          create: {
            userId: session.user.id,
            displayName: data.displayName ?? session.user.name ?? "Pelajar",
            bio: data.bio ?? null,
            dailyWordTarget: data.dailyWordTarget ?? 10,
          },
        });
      }

      const settingsFields = {
        ...(data.theme !== undefined && { theme: data.theme }),
        ...(data.timezone !== undefined && { timezone: data.timezone }),
        ...(data.audioAutoplay !== undefined && { audioAutoplay: data.audioAutoplay }),
        ...(data.audioSpeed !== undefined && { audioSpeed: data.audioSpeed }),
        ...(data.notificationsEnabled !== undefined && {
          notificationsEnabled: data.notificationsEnabled,
        }),
        ...(data.dailyReminderTime !== undefined && {
          dailyReminderTime: data.dailyReminderTime,
        }),
        ...(data.showTransliteration !== undefined && {
          showTransliteration: data.showTransliteration,
        }),
        ...(data.showTranslation !== undefined && {
          showTranslation: data.showTranslation,
        }),
      };

      if (Object.keys(settingsFields).length > 0) {
        await tx.userSettings.upsert({
          where: { userId: session.user.id },
          update: settingsFields,
          create: {
            userId: session.user.id,
            ...settingsFields,
          },
        });
      }
    });

    return NextResponse.json({ message: "Profil dan pengaturan berhasil diperbarui." });
  } catch (err) {
    console.error("[PROFILE_PATCH_ERROR]", err);
    return NextResponse.json(
      { error: "Gagal memperbarui profil." },
      { status: 500 }
    );
  }
}
