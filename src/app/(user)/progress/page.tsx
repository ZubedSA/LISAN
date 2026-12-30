import { Award, Calendar, Flame, Sparkles, Target } from "lucide-react";
import { requireAuth } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default async function ProgressPage() {
  const session = await requireAuth();
  const userId = session.user.id;

  const [
    stats,
    dailyActivities,
    quizAttempts,
    challenges,
    userAchievements,
    allAchievements,
    vocabProgressSummary,
  ] = await Promise.all([
    prisma.userStatistics.findUnique({ where: { userId } }),
    prisma.dailyActivity.findMany({
      where: { userId },
      orderBy: { dateKey: "desc" },
      take: 14,
    }),
    prisma.quizAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { score: true, correctCount: true, totalQuestions: true, context: true, createdAt: true },
    }),
    prisma.dailyChallenge.findMany({
      where: { userId },
      orderBy: { dateKey: "desc" },
      take: 10,
    }),
    prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
    }),
    prisma.achievement.findMany({ orderBy: { threshold: "asc" } }),
    prisma.vocabularyProgress.groupBy({
      by: ["status"],
      where: { userId },
      _count: { _all: true },
    }),
  ]);

  const avgAccuracy =
    quizAttempts.length > 0
      ? Math.round(
          quizAttempts.reduce((acc, q) => acc + q.score, 0) / quizAttempts.length
        )
      : Math.round(stats?.averageAccuracy ?? 0);

  const maxDailyXp = Math.max(
    10,
    ...dailyActivities.map((d) => d.xpEarned)
  );

  const unlockedIds = new Set(userAchievements.map((u) => u.achievementId));

  const statusCount = (status: string) =>
    vocabProgressSummary.find((v) => v.status === status)?._count._all ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Progres &amp; Statistik</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Pantau perkembangan penguasaan kosakata, konsistensi belajar, dan pencapaian Anda.
        </p>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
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
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <Target className="h-3.5 w-3.5" /> Akurasi
            </div>
            <p className="text-2xl font-bold mt-1">{avgAccuracy}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <Calendar className="h-3.5 w-3.5" /> Hari Aktif
            </div>
            <p className="text-2xl font-bold mt-1">{stats?.activeDaysCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <Flame className="h-3.5 w-3.5 text-amber-500" /> Streak
            </div>
            <p className="text-2xl font-bold mt-1">{stats?.currentStreak ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-primary)]" /> Total XP
            </div>
            <p className="text-2xl font-bold mt-1">{stats?.totalXp ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Daily XP Chart (14 days) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Aktivitas Harian (14 Hari Terakhir)</CardTitle>
          <CardDescription>Perolehan XP dan kata yang dipelajari per hari.</CardDescription>
        </CardHeader>
        <CardContent>
          {dailyActivities.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              Belum ada catatan aktivitas harian.
            </p>
          ) : (
            <div className="space-y-3">
              {[...dailyActivities].reverse().map((day) => (
                <div key={day.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{day.dateKey}</span>
                    <span className="text-[var(--text-secondary)]">
                      {day.xpEarned} XP • {day.wordsLearned} kata baru • {day.wordsReviewed} muraja&apos;ah
                    </span>
                  </div>
                  <Progress value={day.xpEarned} max={maxDailyXp} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mastery Breakdown & Achievements */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribusi Penguasaan Kosakata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              { label: "Sedang Dipelajari", count: statusCount("LEARNING") },
              { label: "Dalam Muraja'ah", count: statusCount("REVIEWING") },
              { label: "Dikuasai (Mastered)", count: statusCount("MASTERED") },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between rounded-xl bg-[var(--bg-muted)] px-4 py-2.5">
                <span>{row.label}</span>
                <Badge variant="accent">{row.count} kata</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="h-4 w-4 text-[var(--brand-primary)]" />
              Pencapaian (Achievements)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {allAchievements.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                Belum ada daftar pencapaian yang dikonfigurasi.
              </p>
            ) : (
              allAchievements.map((ach) => {
                const unlocked = unlockedIds.has(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                      unlocked
                        ? "border-[var(--brand-primary)]/40 bg-[var(--brand-secondary-soft)]"
                        : "border-[var(--border-subtle)] opacity-60"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium">{ach.title}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{ach.description}</p>
                    </div>
                    <Badge variant={unlocked ? "success" : "outline"}>
                      {unlocked ? "Tercapai" : "Terkunci"}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Challenge History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Riwayat Tantangan Harian</CardTitle>
        </CardHeader>
        <CardContent>
          {challenges.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">Belum ada riwayat tantangan.</p>
          ) : (
            <div className="space-y-2">
              {challenges.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium">{c.dateKey}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {c.learnedCount} / {c.targetCount} kosakata dipelajari
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.evaluationScore !== null && (
                      <span className="text-xs text-[var(--text-secondary)]">
                        Evaluasi: {Math.round(c.evaluationScore)}%
                      </span>
                    )}
                    <Badge variant={c.status === "COMPLETED" ? "success" : "warning"}>
                      {c.status === "COMPLETED" ? "Selesai" : "Berjalan"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
