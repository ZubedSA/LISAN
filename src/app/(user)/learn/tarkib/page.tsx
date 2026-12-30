"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Puzzle, RotateCcw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArabicText } from "@/components/ui/arabic-text";
import { AudioPlayer } from "@/components/ui/audio-player";
import { HarakatToggle } from "@/components/ui/harakat-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

interface TarkibExercise {
  exampleIndex: number;
  arabic: string;
  transliteration: string;
  meaningId: string;
  scrambledTokens: string[];
  tokenCount: number;
}

interface TarkibPattern {
  id: string;
  slug: string;
  patternArabic: string;
  patternTranslit: string;
  patternMeaningId: string;
  usageNotes: string | null;
  level: { order: number; nameLatin: string; nameArabic: string };
  exercises: TarkibExercise[];
}

export default function TarkibPage() {
  const [loading, setLoading] = useState(true);
  const [patterns, setPatterns] = useState<TarkibPattern[]>([]);
  const [selected, setSelected] = useState<TarkibPattern | null>(null);
  const [mode, setMode] = useState<"study" | "build">("study");
  const [showHarakat, setShowHarakat] = useState(true);

  // Per-exercise selected chip indices from scrambledTokens
  const [pickedIndices, setPickedIndices] = useState<Record<number, number[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    total: number;
    xpEarned: number;
    results: Array<{
      exampleIndex: number;
      isCorrect: boolean;
      expectedArabic: string;
    }>;
  } | null>(null);

  useEffect(() => {
    fetch("/api/skills/tarkib")
      .then((res) => res.json())
      .then((data) => {
        const list: TarkibPattern[] = data.patterns ?? [];
        setPatterns(list);
        if (list.length > 0) setSelected(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectPattern = (pat: TarkibPattern) => {
    setSelected(pat);
    setPickedIndices({});
    setResult(null);
    setMode("study");
  };

  const toggleToken = (exIdx: number, tokenIdx: number) => {
    if (result) return;
    setPickedIndices((prev) => {
      const current = prev[exIdx] ?? [];
      if (current.includes(tokenIdx)) {
        return { ...prev, [exIdx]: current.filter((i) => i !== tokenIdx) };
      }
      return { ...prev, [exIdx]: [...current, tokenIdx] };
    });
  };

  const resetExercise = (exIdx: number) => {
    if (result) return;
    setPickedIndices((prev) => ({ ...prev, [exIdx]: [] }));
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const submissions = selected.exercises.map((ex) => {
        const indices = pickedIndices[ex.exampleIndex] ?? [];
        return {
          exampleIndex: ex.exampleIndex,
          assembledTokens: indices.map((i) => ex.scrambledTokens[i]),
        };
      });

      const res = await fetch("/api/skills/tarkib", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patternId: selected.id,
          submissions,
        }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Skeleton className="h-80 w-full" />;

  const allAssembled =
    selected?.exercises.every(
      (ex) => (pickedIndices[ex.exampleIndex]?.length ?? 0) === ex.scrambledTokens.length
    ) ?? false;

  return (
    <div className="space-y-6">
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
          <Badge variant="accent">Tarkib &amp; Qawālib (التركيب)</Badge>
        </div>
      </div>

      {patterns.length === 0 ? (
        <EmptyState
          icon={<Puzzle className="h-6 w-6" />}
          title="Pola Kalimat Belum Tersedia"
          description="Materi pola kalimat (Qawālib) belum dimuat."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)] px-1">
              Daftar Pola Kalimat
            </h2>
            {patterns.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPattern(p)}
                className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer space-y-1 ${
                  selected?.id === p.id
                    ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text-secondary)]">
                    Lv.{p.level.order} {p.level.nameLatin}
                  </span>
                  <ArabicText
                    size="sm"
                    showHarakat={showHarakat}
                    className="text-base text-[var(--brand-primary)]"
                  >
                    {p.patternArabic}
                  </ArabicText>
                </div>
                <p className="font-medium text-sm">{p.patternMeaningId}</p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-2 space-y-5">
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="outline">
                      Level {selected.level.order} — {selected.level.nameLatin}
                    </Badge>
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant={mode === "study" ? "primary" : "outline"}
                        onClick={() => setMode("study")}
                      >
                        1. Pelajari Pola
                      </Button>
                      <Button
                        size="sm"
                        variant={mode === "build" ? "primary" : "outline"}
                        onClick={() => setMode("build")}
                      >
                        2. Susun Kalimat
                      </Button>
                    </div>
                  </div>

                  <div className="pt-3 text-center rounded-xl bg-[var(--bg-muted)] p-5 mt-2 space-y-1.5">
                    <ArabicText
                      size="xl"
                      showHarakat={showHarakat}
                      className="block text-[var(--brand-primary)]"
                    >
                      {selected.patternArabic}
                    </ArabicText>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {selected.patternTranslit}
                    </p>
                    <CardTitle className="text-lg">{selected.patternMeaningId}</CardTitle>
                  </div>

                  {selected.usageNotes && (
                    <CardDescription className="pt-2 leading-relaxed">
                      {selected.usageNotes}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  {mode === "study" ? (
                    <>
                      <div className="space-y-3">
                        {selected.exercises.map((ex) => (
                          <div
                            key={ex.exampleIndex}
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 space-y-2"
                          >
                            <ArabicText
                              size="md"
                              showHarakat={showHarakat}
                              className="block text-right"
                            >
                              {ex.arabic}
                            </ArabicText>
                            <p className="text-xs italic text-[var(--text-secondary)]">
                              {ex.transliteration}
                            </p>
                            <p className="text-sm font-medium">{ex.meaningId}</p>
                            <AudioPlayer
                              fallbackArabicText={ex.arabic}
                              label="Putar Kalimat"
                            />
                          </div>
                        ))}
                      </div>
                      <Button onClick={() => setMode("build")}>
                        Mulai Latihan Susun Kalimat →
                      </Button>
                    </>
                  ) : (
                    <div className="space-y-5">
                      {selected.exercises.map((ex, idx) => {
                        const chosenIdxList = pickedIndices[ex.exampleIndex] ?? [];
                        const resRow = result?.results.find(
                          (r) => r.exampleIndex === ex.exampleIndex
                        );

                        return (
                          <div
                            key={ex.exampleIndex}
                            className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold">
                                {idx + 1}. &ldquo;{ex.meaningId}&rdquo;
                              </p>
                              {!result && chosenIdxList.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => resetExercise(ex.exampleIndex)}
                                  className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                                >
                                  <RotateCcw className="h-3 w-3" /> Reset
                                </button>
                              )}
                            </div>

                            {/* Assembled Dropzone (RTL) */}
                            <div
                              dir="rtl"
                              className="min-h-14 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-muted)]/60 p-3 flex flex-wrap items-center gap-2"
                            >
                              {chosenIdxList.length === 0 ? (
                                <span
                                  dir="ltr"
                                  className="text-xs text-[var(--text-secondary)] w-full text-center"
                                >
                                  Ketuk potongan kata di bawah secara berurutan (kanan ke kiri)
                                </span>
                              ) : (
                                chosenIdxList.map((tokIdx) => (
                                  <button
                                    key={`picked-${tokIdx}`}
                                    type="button"
                                    disabled={Boolean(result)}
                                    onClick={() => toggleToken(ex.exampleIndex, tokIdx)}
                                    className="rounded-xl bg-[var(--brand-primary)] text-white dark:text-[#111B17] px-3 py-1.5 cursor-pointer shadow-sm"
                                  >
                                    <ArabicText size="sm" showHarakat={showHarakat}>
                                      {ex.scrambledTokens[tokIdx]}
                                    </ArabicText>
                                  </button>
                                ))
                              )}
                            </div>

                            {/* Word Bank */}
                            <div dir="rtl" className="flex flex-wrap gap-2 pt-1">
                              {ex.scrambledTokens.map((tok, tokIdx) => {
                                const used = chosenIdxList.includes(tokIdx);
                                return (
                                  <button
                                    key={`bank-${tokIdx}`}
                                    type="button"
                                    disabled={used || Boolean(result)}
                                    onClick={() => toggleToken(ex.exampleIndex, tokIdx)}
                                    className={`rounded-xl border px-3 py-1.5 transition-opacity cursor-pointer ${
                                      used
                                        ? "opacity-25 border-[var(--border-subtle)]"
                                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]"
                                    }`}
                                  >
                                    <ArabicText size="sm" showHarakat={showHarakat}>
                                      {tok}
                                    </ArabicText>
                                  </button>
                                );
                              })}
                            </div>

                            {resRow && (
                              <div
                                className={`rounded-lg px-3 py-2 text-xs ${
                                  resRow.isCorrect
                                    ? "bg-emerald-500/10 text-[var(--success)]"
                                    : "bg-red-500/10 text-[var(--danger)]"
                                }`}
                              >
                                {resRow.isCorrect ? (
                                  <span>✓ Susunan kalimat tepat!</span>
                                ) : (
                                  <div className="space-y-1">
                                    <p>✗ Susunan yang tepat:</p>
                                    <ArabicText
                                      size="sm"
                                      showHarakat={showHarakat}
                                      className="block text-base"
                                    >
                                      {resRow.expectedArabic}
                                    </ArabicText>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {!result ? (
                        <Button
                          onClick={handleSubmit}
                          isLoading={submitting}
                          disabled={!allAssembled}
                        >
                          Periksa Susunan Kalimat
                        </Button>
                      ) : (
                        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-[var(--success)]">
                            <CheckCircle2 className="h-5 w-5" />
                            <span className="font-semibold text-sm">
                              Skor: {Math.round(result.score)}% ({result.correctCount}/{result.total} kalimat benar)
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {result.xpEarned > 0 && (
                              <Badge variant="accent">+{result.xpEarned} XP</Badge>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setPickedIndices({});
                                setResult(null);
                              }}
                            >
                              Susun Ulang
                            </Button>
                          </div>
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
