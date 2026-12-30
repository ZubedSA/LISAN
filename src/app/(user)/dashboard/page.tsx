import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Flame,
  Repeat,
  Sparkles,
  Target,
  CheckCircle2,
  ClipboardCheck,
} from "lucide-react";
import { requireAuth } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getOrCreateDailyChallenge } from "@/features/challenge/daily-challenge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArabicText } from "@/components/ui/arabic-text";

export default async function DashboardPage() {
  const session = await requireAuth();
  const userId = session.user.id;

  const [user, stats, dueReviewsCount, recentSessions, daily] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        profile: {
          include: { currentLevel: true },
        },
      },
    }),
    prisma.userStatistics.findUnique({ where: { userId } }),
    prisma.reviewSchedule.count({
      where: { userId, dueDate: { lte: new Date() } },
    }),
    prisma.learningSession.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    getOrCreateDailyChallenge(userId),
  ]);

  const displayName = user?.profile?.displayName || user?.name || "Pelajar";
  const level = user?.profile?.currentLevel;
  const placementCompleted = user?.profile?.placementCompleted ?? false;
  const challenge = daily.challenge;
  const learnedToday = challenge?.learnedCount ?? 0;
  const targetToday = challenge?.targetCount ?? 10;

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--text-secondary)]">
            Assalamu&apos;alaikum,{" "}
            <ArabicText size="sm" className="inline text-base text-[var(--brand-primary)]">
              أَهْلًا وَسَهْلًا
            </ArabicText>
          </p>
          <h1 className="text-2xl font-bold tracking-tight mt-0.5">{displayName}</h1>
        </div>
        <div className="flex items-center gap-2">
          {level ? (
            <Badge variant="accent">
              Level {level.order}: {level.nameLatin} ({level.nameArabic})
            </Badge>
          ) : (
            <Link href="/placement-test">
              <Badge variant="warning">Ikuti Placement Test</Badge>
            </Link>
          )}
        </div>
      </div>

      {/* Placement Test Reminder if not done */}
      {!placementCompleted && (
        <Card className="border-[var(--brand-primary)]/40 bg-[var(--brand-secondary-soft)]">
          <CardContent className="pt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ClipboardCheck className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Tentukan Level Belajar Anda</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Ikuti Placement Test singkat agar materi kosakata dan latihan sesuai dengan kemampuan Anda.
                </p>
              </div>
            </div>
            <Link href="/placement-test">
              <Button size="sm">
                Mulai Placement Test <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Primary Focus: Tantangan Harian */}
      <Card className="border-[var(--brand-primary)]/30">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-[var(--brand-primary)]" />
              <CardTitle className="text-lg">Tantangan Harian</CardTitle>
            </div>
            <Badge variant={challenge?.status === "COMPLETED" ? "success" : "accent"}>
              {challenge?.status === "COMPLETED"
                ? "Selesai"
                : `${learnedToday} / ${targetToday} Kosakata`}
            </Badge>
          </div>
          <CardDescription>
            Target 10 kosakata baru hari ini ({daily.dateKey}) beserta evaluasi pemahaman.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={learnedToday} max={Math.max(1, targetToday)} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--text-secondary)]">
              {challenge?.status === "COMPLETED"
                ? "Alhamdulillah! Tantangan harian hari ini telah diselesaikan."
                : "Pelajari kosakata baru satu per satu lalu selesaikan evaluasi singkat."}
            </p>
            <Link href="/learn/mufradat">
              <Button>
                {challenge?.status === "COMPLETED" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Lihat Ringkasan
                  </>
                ) : (
                  <>
                    <BookOpen className="h-4 w-4" /> Lanjutkan Tantangan
                  </>
                )}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Streak
            </div>
            <p className="text-2xl font-bold mt-1">{stats?.currentStreak ?? 0} hari</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
              Total XP
            </div>
            <p className="text-2xl font-bold mt-1">{stats?.totalXp ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-[var(--text-secondary)]">Dipelajari</p>
            <p className="text-2xl font-bold mt-1">{stats?.totalWordsLearned ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs text-[var(--text-secondary)]">Dikuasai</p>
            <p className="text-2xl font-bold mt-1 text-[var(--success)]">
              {stats?.totalWordsMastered ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="col-span-2 lg:col-span-1">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Repeat className="h-3.5 w-3.5 text-[var(--warning)]" />
              Perlu Diulang
            </div>
            <p className="text-2xl font-bold mt-1">{dueReviewsCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations & Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rekomendasi Materi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {dueReviewsCount > 0 && (
              <Link
                href="/learn/murajaah"
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)] transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold">Muraja&apos;ah Kosakata</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {dueReviewsCount} kosakata jatuh tempo untuk diulang.
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" />
              </Link>
            )}
            <Link
              href="/learn/tarkib"
              className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)] transition-colors"
            >
              <div>
                <p className="text-sm font-semibold">Pola &amp; Susun Kalimat (Tarkib)</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Latih pola kalimat siap pakai untuk mempercepat kemampuan berbicara.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" />
            </Link>
            <Link
              href="/learn/hiwar"
              className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)] transition-colors"
            >
              <div>
                <p className="text-sm font-semibold">Dialog Situasional (Al-Ḥiwār)</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Percakapan nyata di bandara, pasar, masjid, dan kampus.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" />
            </Link>
            <Link
              href="/vocabulary?tab=akar"
              className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)] transition-colors"
            >
              <div>
                <p className="text-sm font-semibold">Kosakata &amp; Peta Akar Kata</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Telusuri 1.000+ mufradat lewat tabel kamus atau kelompok akar 3 huruf.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" />
            </Link>
            <Link
              href="/learn/kalam"
              className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5 hover:bg-[var(--bg-muted)] transition-colors"
            >
              <div>
                <p className="text-sm font-semibold">Shadowing Kalam &amp; Qira&apos;ah Gundul</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tirukan pelafalan serentak dan latih membaca teks tanpa harakat.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aktivitas Belajar Terakhir</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSessions.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                Belum ada aktivitas belajar tercatat. Mulailah tantangan harian Anda!
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentSessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium">{s.type.replace("_", " ")}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {s.createdAt.toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      {s.xpEarned > 0 && (
                        <Badge variant="accent">+{s.xpEarned} XP</Badge>
                      )}
                      {s.score !== null && (
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          Skor {Math.round(s.score)}%
                        </p>
                      )}
                    </div>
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
