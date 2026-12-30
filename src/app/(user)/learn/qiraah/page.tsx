"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookText, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArabicText } from "@/components/ui/arabic-text";
import { AudioPlayer } from "@/components/ui/audio-player";
import { HarakatToggle } from "@/components/ui/harakat-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { stripArabicHarakat } from "@/lib/utils";

interface ReadingMaterial {
  id: string;
  title: string;
  arabicTitle: string | null;
  arabicText: string;
  translationId: string;
  keyVocabJson: Array<{
    arabic: string;
    transliteration?: string;
    meaningId: string;
  }> | null;
  level: { nameLatin: string; nameArabic: string };
  questions: Array<{
    id: string;
    questionText: string;
    optionsJson: Array<{ id: string; text: string }>;
  }>;
}

export default function QiraahPage() {
  const [loading, setLoading] = useState(true);
  const [materials, setMaterials] = useState<ReadingMaterial[]>([]);
  const [selected, setSelected] = useState<ReadingMaterial | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showHarakat, setShowHarakat] = useState(true);
  const [peekedWordIdx, setPeekedWordIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    total: number;
    xpEarned: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/skills/qiraah")
      .then((res) => res.json())
      .then((data) => {
        const list = data.materials ?? [];
        setMaterials(list);
        if (list.length > 0) setSelected(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (mat: ReadingMaterial) => {
    setSelected(mat);
    setAnswers({});
    setResult(null);
    setShowTranslation(false);
    setPeekedWordIdx(null);
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/skills/qiraah", {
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

  const words = selected ? selected.arabicText.split(/\s+/).filter(Boolean) : [];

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
            onToggle={() => {
              setShowHarakat((v) => !v);
              setPeekedWordIdx(null);
            }}
          />
          <Badge variant="accent">Qira&apos;ah (القراءة)</Badge>
        </div>
      </div>

      {materials.length === 0 ? (
        <EmptyState
          icon={<BookText className="h-6 w-6" />}
          title="Materi Qira'ah Belum Tersedia"
          description="Admin belum menambahkan materi bacaan."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)] px-1">
              Teks Bacaan
            </h2>
            {materials.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelect(m)}
                className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  selected?.id === m.id
                    ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <p className="font-medium text-sm">{m.title}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {m.level.nameLatin} • {m.questions.length} Pertanyaan
                </p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-2 space-y-5">
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="outline">{selected.level.nameLatin}</Badge>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowTranslation((v) => !v)}
                    >
                      {showTranslation ? (
                        <>
                          <EyeOff className="h-4 w-4" /> Sembunyikan Terjemahan
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4" /> Tampilkan Terjemahan
                        </>
                      )}
                    </Button>
                  </div>
                  <CardTitle className="text-xl pt-1">{selected.title}</CardTitle>
                  {selected.arabicTitle && (
                    <ArabicText
                      size="md"
                      showHarakat={showHarakat}
                      className="text-[var(--brand-primary)]"
                    >
                      {selected.arabicTitle}
                    </ArabicText>
                  )}
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="rounded-xl bg-[var(--bg-muted)] p-5 space-y-2">
                    {showHarakat ? (
                      <ArabicText size="lg" className="block text-right leading-[2.3]">
                        {selected.arabicText}
                      </ArabicText>
                    ) : (
                      <>
                        <div
                          dir="rtl"
                          lang="ar"
                          className="arabic-text text-3xl leading-[2.3] text-right flex flex-wrap gap-x-2.5 gap-y-1"
                        >
                          {words.map((w, idx) => {
                            const isPeeked = peekedWordIdx === idx;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  setPeekedWordIdx(isPeeked ? null : idx)
                                }
                                title="Ketuk kata untuk melihat harakatnya"
                                className={`rounded-lg px-1 transition-colors cursor-pointer ${
                                  isPeeked
                                    ? "bg-[var(--brand-secondary-soft)] text-[var(--brand-primary)] font-semibold"
                                    : "hover:bg-[var(--bg-surface)]"
                                }`}
                              >
                                {isPeeked ? w : stripArabicHarakat(w)}
                              </button>
                            );
                          })}
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          Mode Teks Gundul aktif — ketuk kata mana pun di atas untuk mengintip harakatnya.
                        </p>
                      </>
                    )}
                  </div>

                  <AudioPlayer
                    fallbackArabicText={selected.arabicText}
                    label="Dengarkan Bacaan"
                  />

                  {showTranslation && (
                    <div className="rounded-xl border border-[var(--border-subtle)] p-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {selected.translationId}
                    </div>
                  )}

                  {selected.keyVocabJson && selected.keyVocabJson.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[var(--text-secondary)]">
                        Kosakata Penting
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selected.keyVocabJson.map((kv, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs flex items-center gap-2"
                          >
                            <ArabicText
                              size="sm"
                              showHarakat={showHarakat}
                              className="text-base text-[var(--brand-primary)]"
                            >
                              {kv.arabic}
                            </ArabicText>
                            <span>— {kv.meaningId}</span>
                          </div>
                        ))}
                      </div>
                    </div>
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
                      Periksa Pemahaman
                    </Button>
                  ) : (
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
