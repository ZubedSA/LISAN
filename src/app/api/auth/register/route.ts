import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rate = checkRateLimit(`register:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan pendaftaran. Silakan coba lagi nanti." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const { name, email, password, timezone } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk atau gunakan email lain." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.$transaction(async (tx) => {
      const userRole = await tx.role.upsert({
        where: { name: "USER" },
        update: {},
        create: { name: "USER", description: "Pengguna standar LISAN" },
      });

      const created = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          status: "ACTIVE",
          roles: {
            create: { roleId: userRole.id },
          },
          profile: {
            create: {
              displayName: name,
              dailyWordTarget: 10,
              placementCompleted: false,
            },
          },
          settings: {
            create: {
              theme: "LIGHT",
              timezone: timezone || "Asia/Jakarta",
            },
          },
          statistics: {
            create: {},
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });

      return created;
    });

    return NextResponse.json(
      { message: "Pendaftaran berhasil.", user },
      { status: 201 }
    );
  } catch (err) {
    console.error("[REGISTER_ERROR]", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mendaftar." },
      { status: 500 }
    );
  }
}
