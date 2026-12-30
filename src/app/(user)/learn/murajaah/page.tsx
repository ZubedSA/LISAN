"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Eye, Repeat } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArabicText } from "@/components/ui/arabic-text";
import { AudioPlayer } from "@/components/ui/audio-player";
import { HarakatToggle } from "@/components/ui/harakat-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

interface ReviewItem {
  id: string;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  vocabulary: {
    id: string;
    arabic: string;
    transliteration: string;
    meaningId: string;
    category: { nameId: string };
    audios: Array<{ audioUrl: string }>;
    examples: Array<{ arabicText: string; translationId: string }>;
  };
}

interface ReviewSummary {
  dueCount: number;
  overdueCount: number;
  difficultCount: number;
  masteredCount: number;
  totalScheduled: number;
}

export default function MurajaahPage() {
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<ReviewItem[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [showHarakat, setShowHarakat] = useState(true);

  useEffect(() => {
    fetch("/api/review")
      .then((res) => res.json())
      .then((data) => {
        setQueue(data.queue ?? []);
        setSummary(data.summary ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRate = async (rating: "WRONG" | "HARD" | "GOOD" | "EASY") => {
    const item = queue[idx];
    if (!item) return;
    setSubmitting(true);
    const isLast = idx >= queue.length - 1;

    try {
      await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduleId: item.id,
          rating,
          completeSession: isLast,
        }),
      });
      setDoneCount((c) => c + 1);
      setRevealed(false);
      setIdx((i) => i + 1);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-72 w-full max-w-2xl mx-auto" />;
  }

  const current = queue[idx];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Modul Belajar
        </Link>
        <div className="flex items-center gap-2">
          <HarakatToggle
            showHarakat={showHarakat}
            onToggle={() => setShowHarakat((v) => !v)}
          />
          <Badge variant="accent">Muraja&apos;ah Adaptif</Badge>
        </div>
      </div>

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card>
            <CardContent className="pt-4 pb-4">
              <p className="text-xs text-[var(--text-secondary)]">Jatuh Tempo</p>
              <p className="text-xl font-bold">{summary.dueCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4">
              <p className="text-xs text-[var(--text-secondary)]">Terlambat</p>
              <p className="text-xl font-bold text-[var(--warning)]">{summary.overdueCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4">
              <p className="text-xs text-[var(--text-secondary)]">Kata Sulit</p>
              <p className="text-xl font-bold text-[var(--danger)]">{summary.difficultCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4">
              <p className="text-xs text-[var(--text-secondary)]">Dikuasai</p>
              <p className="text-xl font-bold text-[var(--success)]">{summary.masteredCount}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {queue.length === 0 || !current ? (
        <EmptyState
          icon={doneCount > 0 ? <CheckCircle2 className="h-6 w-6" /> : <Repeat className="h-6 w-6" />}
          title={
            doneCount > 0
              ? `Sesi Muraja'ah Selesai (${doneCount} kata)`
              : "Tidak Ada Kosakata Jatuh Tempo"
          }
          description={
            doneCount > 0
              ? "Jadwal pengulangan telah diperbarui secara adaptif sesuai tingkat penguasaan Anda."
              : "Pelajari kosakata baru di modul Mufradat untuk mulai membangun jadwal Muraja'ah."
          }
          action={
            <Link href="/learn/mufradat">
              <Button>Belajar Kosakata Baru</Button>
            </Link>
          }
        />
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>{current.vocabulary.category.nameId}</span>
              <span>
                {idx + 1} / {queue.length}
              </span>
            </div>
            <Progress value={idx + 1} max={queue.length} className="mt-2" />
            <CardTitle className="sr-only">Kartu Muraja&apos;ah</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6 text-center pb-8">
            <ArabicText
              size="2xl"
              showHarakat={showHarakat}
              className="block text-[var(--brand-primary)]"
            >
              {current.vocabulary.arabic}
            </ArabicText>

            <div className="flex justify-center">
              <AudioPlayer
                audioUrl={current.vocabulary.audios[0]?.audioUrl}
                fallbackArabicText={current.vocabulary.arabic}
                label="Putar Pelafalan"
              />
            </div>

            {!revealed ? (
              <div className="pt-2">
                <Button variant="secondary" onClick={() => setRevealed(true)}>
                  <Eye className="h-4 w-4" />
                  Tampilkan Arti
                </Button>
              </div>
            ) : (
              <div className="space-y-5 pt-2">
                <div className="rounded-xl bg-[var(--bg-muted)] p-4 space-y-1">
                  <p className="text-sm text-[var(--text-secondary)]">
                    {current.vocabulary.transliteration}
                  </p>
                  <p className="text-xl font-bold">{current.vocabulary.meaningId}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-[var(--text-secondary)]">
                    Seberapa baik Anda mengingat kata ini?
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={submitting}
                      onClick={() => handleRate("WRONG")}
                    >
                      Salah (Ulangi)
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={submitting}
                      onClick={() => handleRate("HARD")}
                    >
                      Benar (Ragu)
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={submitting}
                      onClick={() => handleRate("GOOD")}
                    >
                      Benar
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={submitting}
                      onClick={() => handleRate("EASY")}
                    >
                      Mudah
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
