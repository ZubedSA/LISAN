import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/auth-helpers";

const settingSchema = z.object({
  key: z.string().min(1).max(64),
  valueJson: z.unknown(),
  description: z.string().max(200).optional(),
});

export async function GET() {
  const { error, status } = await requireApiAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const [settings, auditLogs] = await Promise.all([
    prisma.systemSetting.findMany({ orderBy: { key: "asc" } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        actor: { select: { name: true, email: true } },
      },
    }),
  ]);

  return NextResponse.json({ settings, auditLogs });
}

export async function POST(req: Request) {
  const { error, status, session } = await requireApiAdmin();
  if (error || !session) return NextResponse.json({ error }, { status });

  try {
    const body = await req.json();
    const parsed = settingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pengaturan tidak valid." }, { status: 400 });
    }

    const before = await prisma.systemSetting.findUnique({
      where: { key: parsed.data.key },
    });

    const updated = await prisma.$transaction(async (tx) => {
      const setting = await tx.systemSetting.upsert({
        where: { key: parsed.data.key },
        update: {
          valueJson: parsed.data.valueJson as object,
          description: parsed.data.description,
        },
        create: {
          key: parsed.data.key,
          valueJson: parsed.data.valueJson as object,
          description: parsed.data.description,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: session.user.id,
          action: "SETTING_UPDATE",
          entityType: "SystemSetting",
          entityId: setting.id,
          beforeJson: before ? { valueJson: before.valueJson } : undefined,
          afterJson: { key: setting.key, valueJson: setting.valueJson },
        },
      });

      return setting;
    });

    return NextResponse.json({ setting: updated });
  } catch (err) {
    console.error("[ADMIN_SETTINGS_POST]", err);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}
