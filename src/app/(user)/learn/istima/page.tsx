"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, FileText, Headphones } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AudioPlayer } from "@/components/ui/audio-player";
import { ArabicText } from "@/components/ui/arabic-text";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

interface ListeningMaterial {
  id: string;
  title: string;
  description: string | null;
  type: string;
  audioUrl: string;
  level: { order: number; nameLatin: string; nameArabic: string };
  questions: Array<{
    id: string;
    orderIndex: number;
    questionText: string;
    optionsJson: Array<{ id: string; text: string }>;
  }>;
}

export default function IstimaPage() {
  const [loading, setLoading] = useState(true);
  const [materials, setMaterials] = useState<ListeningMaterial[]>([]);
  const [selected, setSelected] = useState<ListeningMaterial | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    total: number;
    transcriptAr: string;
    translationId: string;
    xpEarned: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/skills/istima")
      .then((res) => res.json())
      .then((data) => {
        const list = data.materials ?? [];
        setMaterials(list);
        if (list.length > 0) setSelected(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectMaterial = (mat: ListeningMaterial) => {
    setSelected(mat);
    setAnswers({});
    setResult(null);
    setShowTranscript(false);
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/skills/istima", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId: selected.id, answers }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Skeleton className="h-72 w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Modul Belajar
        </Link>
        <Badge variant="accent">Istima&apos; (الاستماع)</Badge>
      </div>

      {materials.length === 0 ? (
        <EmptyState
          icon={<Headphones className="h-6 w-6" />}
          title="Materi Istima' Belum Tersedia"
          description="Admin belum menambahkan materi latihan mendengarkan."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)] px-1">
              Daftar Materi
            </h2>
            {materials.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMaterial(m)}
                className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  selected?.id === m.id
                    ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <p className="font-medium text-sm">{m.title}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {m.level.nameLatin} • {m.questions.length} Soal
                </p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-2 space-y-5">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{selected.level.nameLatin}</Badge>
                    <Badge>{selected.type}</Badge>
                  </div>
                  <CardTitle className="text-xl pt-1">{selected.title}</CardTitle>
                  {selected.description && (
                    <CardDescription>{selected.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-5">
                  <AudioPlayer audioUrl={selected.audioUrl} label="Putar Audio Istima'" />

                  {!result && (
                    <p className="text-xs text-[var(--text-secondary)]">
                      Transkrip disembunyikan selama latihan untuk melatih fokus pendengaran Anda. Anda dapat membukanya setelah menyelesaikan evaluasi.
                    </p>
                  )}

                  <div className="space-y-4 pt-2">
                    {selected.questions.map((q, i) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-3"
                      >
                        <p className="text-sm font-medium">
                          {i + 1}. {q.questionText}
                        </p>
                        <div className="space-y-2">
                          {q.optionsJson.map((opt) => {
                            const chosen = answers[q.id] === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                disabled={Boolean(result)}
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                                }
                                className={`w-full text-left rounded-lg border px-3.5 py-2 text-sm cursor-pointer transition-colors ${
                                  chosen
                                    ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)]"
                                    : "border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                                }`}
                              >
                                {opt.text}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {!result ? (
                    <Button
                      onClick={handleSubmit}
                      isLoading={submitting}
                      disabled={
                        Object.keys(answers).length < selected.questions.length
                      }
                    >
                      Periksa Jawaban
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[var(--success)]">
                          <CheckCircle2 className="h-5 w-5" />
                          <span className="font-semibold text-sm">
                            Skor: {Math.round(result.score)}% ({result.correctCount}/{result.total} benar)
                          </span>
                        </div>
                        {result.xpEarned > 0 && (
                          <Badge variant="accent">+{result.xpEarned} XP</Badge>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowTranscript((v) => !v)}
                      >
                        <FileText className="h-4 w-4" />
                        {showTranscript ? "Sembunyikan Transkrip" : "Buka Transkrip & Terjemahan"}
                      </Button>

                      {showTranscript && (
                        <div className="rounded-xl bg-[var(--bg-muted)] p-4 space-y-2">
                          <ArabicText size="md" className="block text-right">
                            {result.transcriptAr}
                          </ArabicText>
                          <p className="text-sm text-[var(--text-secondary)]">
                            {result.translationId}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
