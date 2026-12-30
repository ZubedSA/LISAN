"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, Info, RotateCcw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArabicText } from "@/components/ui/arabic-text";
import { AudioPlayer } from "@/components/ui/audio-player";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

interface PlacementOption {
  id: string;
  text: string;
  arabicText?: string;
}

interface PlacementQuestion {
  id: string;
  skill: "VOCABULARY" | "SENTENCE_COMPREHENSION" | "READING" | "LISTENING";
  difficulty: number;
  orderIndex: number;
  prompt: string;
  arabicPrompt: string | null;
  audioUrl: string | null;
  optionsJson: PlacementOption[];
}

interface PlacementAttemptResult {
  id: string;
  vocabScore: number;
  sentenceScore: number;
  readingScore: number;
  listeningScore: number;
  totalScore: number;
  completedAt: string;
  assignedLevel: {
    code: string;
    order: number;
    nameArabic: string;
    nameLatin: string;
    nameId: string;
    description: string;
  } | null;
}

const SKILL_LABELS: Record<PlacementQuestion["skill"], string> = {
  VOCABULARY: "Kosakata (30%)",
  SENTENCE_COMPREHENSION: "Pemahaman Kalimat (25%)",
  READING: "Membaca / Qira'ah (20%)",
  LISTENING: "Mendengarkan / Istima' (25%)",
};

export default function PlacementTestPage() {
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<"intro" | "quiz" | "result">("intro");
  const [test, setTest] = useState<{
    id: string;
    version: number;
    title: string;
    description: string | null;
    questions: PlacementQuestion[];
  } | null>(null);
  const [latestAttempt, setLatestAttempt] = useState<PlacementAttemptResult | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/placement")
      .then((res) => res.json())
      .then((data) => {
        setTest(data.test ?? null);
        if (data.latestAttempt) {
          setLatestAttempt(data.latestAttempt);
          setStep("result");
        }
      })
      .catch(() => setError("Gagal memuat Placement Test."))
      .finally(() => setLoading(false));
  }, []);

  const handleSelectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    if (!test) return;
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        testId: test.id,
        answers: test.questions.map((q) => ({
          questionId: q.id,
          selectedKey: answers[q.id] || "",
        })).filter((a) => a.selectedKey !== ""),
      };

      const res = await fetch("/api/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan hasil tes.");
      } else {
        setLatestAttempt(data.attempt);
        setStep("result");
      }
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!test || test.questions.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="Placement Test Belum Tersedia"
          description="Admin belum mempublikasikan soal Placement Test aktif. Anda tetap dapat masuk ke dashboard."
          action={
            <Link href="/dashboard">
              <Button>Ke Beranda</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const currentQuestion = test.questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-[var(--bg-page)] py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant="accent">Versi {test.version}</Badge>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">{test.title}</h1>
          </div>
          <Link href="/dashboard" className="text-sm text-[var(--text-secondary)] hover:underline">
            Ke Beranda
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </div>
        )}

        {step === "intro" && (
          <Card>
            <CardHeader>
              <CardTitle>Instruksi Placement Test</CardTitle>
              <CardDescription>
                {test.description ||
                  "Tes ini menentukan level awal pembelajaran bahasa Arab Anda secara objektif."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--bg-muted)] p-3.5">
                  <p className="font-medium">Kosakata (30%)</p>
                  <p className="text-xs text-[var(--text-secondary)]">Pengenalan makna &amp; kata dasar.</p>
                </div>
                <div className="rounded-xl bg-[var(--bg-muted)] p-3.5">
                  <p className="font-medium">Pemahaman Kalimat (25%)</p>
                  <p className="text-xs text-[var(--text-secondary)]">Struktur kalimat &amp; konteks.</p>
                </div>
                <div className="rounded-xl bg-[var(--bg-muted)] p-3.5">
                  <p className="font-medium">Membaca / Qira&apos;ah (20%)</p>
                  <p className="text-xs text-[var(--text-secondary)]">Memahami teks Arab berharakat.</p>
                </div>
                <div className="rounded-xl bg-[var(--bg-muted)] p-3.5">
                  <p className="font-medium">Mendengarkan / Istima&apos; (25%)</p>
                  <p className="text-xs text-[var(--text-secondary)]">Menyimak pelafalan audio.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] p-3.5 text-xs text-[var(--text-secondary)]">
                <Info className="h-4 w-4 shrink-0 text-[var(--brand-primary)] mt-0.5" />
                <p>
                  Catatan: Tes pilihan ganda ini mengukur kemampuan reseptif (kosakata, membaca, menyimak). Evaluasi berbicara (Kalam) dilakukan terpisah pada modul Latihan Kalam.
                </p>
              </div>

              <Button onClick={() => setStep("quiz")} size="lg" className="w-full sm:w-auto">
                Mulai Tes ({test.questions.length} Soal)
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === "quiz" && currentQuestion && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline">{SKILL_LABELS[currentQuestion.skill]}</Badge>
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Soal {currentIdx + 1} dari {test.questions.length}
                </span>
              </div>
              <Progress value={currentIdx + 1} max={test.questions.length} className="mt-2" />
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="space-y-3">
                <p className="text-base font-medium">{currentQuestion.prompt}</p>
                {currentQuestion.arabicPrompt && (
                  <div className="rounded-xl bg-[var(--bg-muted)] p-4 text-center">
                    <ArabicText size="lg">{currentQuestion.arabicPrompt}</ArabicText>
                  </div>
                )}
                {currentQuestion.skill === "LISTENING" && (
                  <div className="flex justify-center">
                    <AudioPlayer
                      audioUrl={currentQuestion.audioUrl}
                      fallbackArabicText={currentQuestion.arabicPrompt || undefined}
                      label="Putar Audio Soal"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                {currentQuestion.optionsJson.map((opt) => {
                  const selected = answers[currentQuestion.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                      className={`w-full text-left rounded-xl border px-4 py-3 transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                        selected
                          ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)]"
                          : "border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                      }`}
                    >
                      <span className="text-sm font-medium">{opt.text}</span>
                      {opt.arabicText && (
                        <ArabicText size="sm" className="text-xl">
                          {opt.arabicText}
                        </ArabicText>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                >
                  Sebelumnya
                </Button>

                {currentIdx < test.questions.length - 1 ? (
                  <Button
                    type="button"
                    disabled={!answers[currentQuestion.id]}
                    onClick={() => setCurrentIdx((i) => i + 1)}
                  >
                    Lanjut
                  </Button>
                ) : (
                  <Button
                    type="button"
                    disabled={answeredCount < test.questions.length}
                    isLoading={submitting}
                    onClick={handleSubmit}
                  >
                    Selesaikan Tes
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {step === "result" && latestAttempt && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-[var(--success)]">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-semibold">Placement Test Selesai</span>
              </div>
              <CardTitle className="text-2xl mt-2">
                Level Anda: {latestAttempt.assignedLevel?.nameLatin}{" "}
                <ArabicText size="md" className="inline ml-2 text-[var(--brand-primary)]">
                  {latestAttempt.assignedLevel?.nameArabic}
                </ArabicText>
              </CardTitle>
              <CardDescription>{latestAttempt.assignedLevel?.description}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="rounded-2xl bg-[var(--bg-muted)] p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">Skor Total Tertimbang</p>
                  <p className="text-3xl font-bold">{Math.round(latestAttempt.totalScore)} / 100</p>
                </div>
                <Badge variant="accent">
                  Level {latestAttempt.assignedLevel?.order} — {latestAttempt.assignedLevel?.nameId}
                </Badge>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Profil Kemampuan</h3>
                {[
                  { label: "Kosakata", score: latestAttempt.vocabScore },
                  { label: "Pemahaman Kalimat", score: latestAttempt.sentenceScore },
                  { label: "Membaca (Qira'ah)", score: latestAttempt.readingScore },
                  { label: "Mendengarkan (Istima')", score: latestAttempt.listeningScore },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{item.label}</span>
                      <span className="font-medium">{Math.round(item.score)}%</span>
                    </div>
                    <Progress value={item.score} />
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] p-4 text-sm space-y-1">
                <p className="font-medium">Rekomendasi Belajar</p>
                <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
                  Mulailah dengan tantangan 10 kosakata harian pada level{" "}
                  <strong>{latestAttempt.assignedLevel?.nameLatin}</strong>, lalu lanjutkan dengan latihan Istima&apos;, Qira&apos;ah, dan evaluasi Kalam secara bertahap.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/dashboard">
                  <Button>
                    Masuk ke Beranda Belajar
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={() => {
                    setAnswers({});
                    setCurrentIdx(0);
                    setStep("intro");
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  Ulangi Tes
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
