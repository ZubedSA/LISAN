import Link from "next/link";
import { BookOpen, ClipboardCheck, Headphones, BookText, MessageSquare, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminDashboardPage() {
  const [
    totalUsers,
    activeUsers,
    totalVocab,
    totalSessions,
    listeningCount,
    speakingCount,
    readingCount,
    placementCount,
    recentLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.vocabulary.count({ where: { archivedAt: null } }),
    prisma.learningSession.count(),
    prisma.listeningMaterial.count({ where: { archivedAt: null } }),
    prisma.speakingMaterial.count({ where: { archivedAt: null } }),
    prisma.readingMaterial.count({ where: { archivedAt: null } }),
    prisma.placementTest.count({ where: { archivedAt: null } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { actor: { select: { name: true, email: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Admin</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Ringkasan pengguna, materi pembelajaran, dan log aktivitas administratif.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Users className="h-4 w-4" /> Total Pengguna
            </div>
            <p className="text-3xl font-bold mt-1">{totalUsers}</p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">{activeUsers} aktif</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <BookOpen className="h-4 w-4" /> Kosakata Aktif
            </div>
            <p className="text-3xl font-bold mt-1">{totalVocab}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <ClipboardCheck className="h-4 w-4" /> Sesi Belajar
            </div>
            <p className="text-3xl font-bold mt-1">{totalSessions}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs text-[var(--text-secondary)]">Materi Keterampilan</p>
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
              <Badge variant="outline">
                <Headphones className="h-3 w-3" /> {listeningCount}
              </Badge>
              <Badge variant="outline">
                <MessageSquare className="h-3 w-3" /> {speakingCount}
              </Badge>
              <Badge variant="outline">
                <BookText className="h-3 w-3" /> {readingCount}
              </Badge>
              <Badge variant="accent">Tes: {placementCount}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aksi Cepat</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <Link
              href="/admin/vocabulary"
              className="block rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)]"
            >
              <p className="font-semibold">Kelola Kosakata</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Tambah, edit, arsipkan, atau unggah audio mufradat.
              </p>
            </Link>
            <Link
              href="/admin/materials"
              className="block rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)]"
            >
              <p className="font-semibold">Kelola Materi Keterampilan</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Tambah dan kelola materi Istima&apos;, Kalam, dan Qira&apos;ah.
              </p>
            </Link>
            <Link
              href="/admin/placement"
              className="block rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)]"
            >
              <p className="font-semibold">Kelola Placement Test</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Atur versi tes, soal 4 keterampilan, dan tes aktif.
              </p>
            </Link>
            <Link
              href="/admin/users"
              className="block rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)]"
            >
              <p className="font-semibold">Kelola Pengguna</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Pantau progres pelajar dan kelola status akun.
              </p>
            </Link>
            <Link
              href="/admin/settings"
              className="block rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)]"
            >
              <p className="font-semibold">Pengaturan &amp; Audit Log</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Konfigurasi sistem dan tinjau riwayat perubahan konten.
              </p>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Audit Log Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            {recentLogs.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">Belum ada log aktivitas.</p>
            ) : (
              <div className="space-y-2">
                {recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold">{log.action}</span>{" "}
                      <span className="text-[var(--text-secondary)]">
                        {log.entityType} ({log.entityId.slice(0, 8)})
                      </span>
                    </div>
                    <span className="text-[var(--text-secondary)]">
                      {log.actor.name || log.actor.email}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
