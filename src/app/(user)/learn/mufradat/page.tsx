"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Heart, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { ArabicText } from "@/components/ui/arabic-text";
import { AudioPlayer } from "@/components/ui/audio-player";
import { HarakatToggle } from "@/components/ui/harakat-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PART_OF_SPEECH_LABELS } from "@/lib/constants";

interface ChallengeWord {
  id: string;
  vocabularyId: string;
  isLearned: boolean;
  vocabulary: {
    id: string;
    arabic: string;
    transliteration: string;
    meaningId: string;
    partOfSpeech: string;
    category: { nameId: string };
    level: { nameLatin: string; nameArabic: string };
    audios: Array<{ audioUrl: string }>;
    examples: Array<{ arabicText: string; translationId: string }>;
    progress: Array<{ isFavorite: boolean }>;
  };
}

interface EvalQuestion {
  id: string;
  vocabularyId: string;
  type: "ARABIC_TO_MEANING" | "MEANING_TO_ARABIC" | "AUDIO_TO_WORD" | "FILL_BLANK" | "ACTIVE_RECALL";
  prompt: string;
  arabicPrompt?: string;
  audioUrl?: string | null;
  options?: Array<{ id: string; text: string; arabicText?: string }>;
  correctAnswer: string;
}

export default function MufradatDailyPage() {
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"cards" | "quiz" | "done">("cards");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [words, setWords] = useState<ChallengeWord[]>([]);
  const [evalQuestions, setEvalQuestions] = useState<EvalQuestion[]>([]);
  const [cardIdx, setCardIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [showHarakat, setShowHarakat] = useState(true);
  const [evalResult, setEvalResult] = useState<{
    score: number;
    correctCount: number;
    totalQuestions: number;
    totalXpEarned: number;
    unlockedAchievements: string[];
  } | null>(null);

  useEffect(() => {
    fetch("/api/challenge")
      .then((res) => res.json())
      .then((data) => {
        if (data.challenge) {
          setChallengeId(data.challenge.id);
          setWords(data.challenge.words ?? []);
          setEvalQuestions(data.evaluationQuestions ?? []);
          if (data.challenge.status === "COMPLETED") {
            setMode("done");
            setEvalResult({
              score: data.challenge.evaluationScore ?? 100,
              correctCount: data.challenge.words?.length ?? 0,
              totalQuestions: data.challenge.words?.length ?? 0,
              totalXpEarned: 0,
              unlockedAchievements: [],
            });
          } else if (data.challenge.status === "LEARNING_DONE") {
            setMode("quiz");
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleMarkLearnedAndNext = async () => {
    const current = words[cardIdx];
    if (!current || !challengeId) return;

    if (!current.isLearned) {
      await fetch("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "LEARN_WORD",
          challengeId,
          vocabularyId: current.vocabularyId,
        }),
      });
      setWords((prev) =>
        prev.map((w, i) => (i === cardIdx ? { ...w, isLearned: true } : w))
      );
    }

    if (cardIdx < words.length - 1) {
      setCardIdx((i) => i + 1);
    } else {
      setMode("quiz");
    }
  };

  const handleToggleFavorite = async (vocabId: string) => {
    const res = await fetch(`/api/vocabulary/${vocabId}/favorite`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setWords((prev) =>
        prev.map((w) =>
          w.vocabularyId === vocabId
            ? {
                ...w,
                vocabulary: {
                  ...w.vocabulary,
                  progress: [{ isFavorite: data.isFavorite }],
                },
              }
            : w
        )
      );
    }
  };

  const handleSubmitEvaluation = async () => {
    if (!challengeId) return;
    setSubmitting(true);

    try {
      const payload = {
        action: "SUBMIT_EVALUATION",
        challengeId,
        durationSec: 120,
        answers: evalQuestions.map((q) => ({
          vocabularyId: q.vocabularyId,
          questionType: q.type,
          userAnswer: answers[q.id] || "",
          correctAnswer: q.correctAnswer,
        })),
      };

      const res = await fetch("/api/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setEvalResult(data);
        setMode("done");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-80 w-full max-w-2xl mx-auto" />;
  }

  if (words.length === 0) {
    return (
      <div className="max-w-2xl mx-auto">
        <EmptyState
          title="Belum Ada Kosakata Baru untuk Level Ini"
          description="Semua kosakata yang tersedia pada level Anda telah dipelajari, atau materi belum ditambahkan oleh admin."
          action={
            <Link href="/learn/murajaah">
              <Button>Lanjut ke Muraja&apos;ah</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const currentWord = words[cardIdx];
  const currentQ = evalQuestions[quizIdx];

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
          <Badge variant="accent">
            {mode === "cards"
              ? `Kartu ${cardIdx + 1} / ${words.length}`
              : mode === "quiz"
              ? `Evaluasi ${quizIdx + 1} / ${evalQuestions.length}`
              : "Tantangan Selesai"}
          </Badge>
        </div>
      </div>

      {mode === "cards" && currentWord && (
        <Card>
          <CardHeader>
            <Progress value={cardIdx + 1} max={words.length} />
            <div className="flex items-center justify-between pt-3">
              <div className="flex gap-1.5">
                <Badge variant="outline">{currentWord.vocabulary.level.nameLatin}</Badge>
                <Badge>{currentWord.vocabulary.category.nameId}</Badge>
              </div>
              <button
                type="button"
                onClick={() => handleToggleFavorite(currentWord.vocabularyId)}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] cursor-pointer"
                aria-label="Favorit"
              >
                <Heart
                  className={`h-4 w-4 ${
                    currentWord.vocabulary.progress[0]?.isFavorite
                      ? "fill-red-500 text-red-500"
                      : "text-[var(--text-secondary)]"
                  }`}
                />
              </button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 text-center pb-8">
            <ArabicText
              size="2xl"
              showHarakat={showHarakat}
              className="block text-[var(--brand-primary)]"
            >
              {currentWord.vocabulary.arabic}
            </ArabicText>

            <div>
              <p className="text-base text-[var(--text-secondary)]">
                {currentWord.vocabulary.transliteration}
              </p>
              <h2 className="mt-1 text-2xl font-bold">{currentWord.vocabulary.meaningId}</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {PART_OF_SPEECH_LABELS[currentWord.vocabulary.partOfSpeech] ||
                  currentWord.vocabulary.partOfSpeech}
              </p>
            </div>

            <div className="flex justify-center">
              <AudioPlayer
                audioUrl={currentWord.vocabulary.audios[0]?.audioUrl}
                fallbackArabicText={currentWord.vocabulary.arabic}
                label="Dengar Pelafalan"
              />
            </div>

            {currentWord.vocabulary.examples[0] && (
              <div className="rounded-xl bg-[var(--bg-muted)] p-4 text-left space-y-1">
                <p className="text-xs font-medium text-[var(--text-secondary)]">Contoh Penggunaan</p>
                <ArabicText size="sm" showHarakat={showHarakat} className="block text-right">
                  {currentWord.vocabulary.examples[0].arabicText}
                </ArabicText>
                <p className="text-xs text-[var(--text-primary)]">
                  {currentWord.vocabulary.examples[0].translationId}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                disabled={cardIdx === 0}
                onClick={() => setCardIdx((i) => Math.max(0, i - 1))}
              >
                Sebelumnya
              </Button>
              <Button onClick={handleMarkLearnedAndNext}>
                {cardIdx < words.length - 1 ? "Lanjut" : "Mulai Evaluasi"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {mode === "quiz" && currentQ && (
        <Card>
          <CardHeader>
            <Progress value={quizIdx + 1} max={evalQuestions.length} />
            <CardTitle className="pt-3 text-lg">{currentQ.prompt}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {currentQ.arabicPrompt && currentQ.type !== "AUDIO_TO_WORD" && (
              <div className="rounded-xl bg-[var(--bg-muted)] p-5 text-center">
                <ArabicText
                  size="xl"
                  showHarakat={showHarakat}
                  className="text-[var(--brand-primary)]"
                >
                  {currentQ.arabicPrompt}
                </ArabicText>
              </div>
            )}

            {currentQ.type === "AUDIO_TO_WORD" && (
              <div className="flex justify-center py-2">
                <AudioPlayer
                  audioUrl={currentQ.audioUrl}
                  fallbackArabicText={currentQ.arabicPrompt}
                  label="Putar Audio Kata"
                />
              </div>
            )}

            {currentQ.type === "ACTIVE_RECALL" ? (
              <div className="space-y-2">
                <Input
                  placeholder="Ketik arti dalam bahasa Indonesia..."
                  value={answers[currentQ.id] || ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                  }
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                {currentQ.options?.map((opt) => {
                  const selected = answers[currentQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.id }))
                      }
                      className={`w-full text-left rounded-xl border px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        selected
                          ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)]"
                          : "border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                      }`}
                    >
                      <span className="text-sm font-medium">{opt.text}</span>
                      {opt.arabicText && (
                        <ArabicText size="sm" showHarakat={showHarakat} className="text-xl">
                          {opt.arabicText}
                        </ArabicText>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                disabled={quizIdx === 0}
                onClick={() => setQuizIdx((i) => Math.max(0, i - 1))}
              >
                Sebelumnya
              </Button>
              {quizIdx < evalQuestions.length - 1 ? (
                <Button
                  disabled={!answers[currentQ.id]}
                  onClick={() => setQuizIdx((i) => i + 1)}
                >
                  Lanjut
                </Button>
              ) : (
                <Button
                  disabled={!answers[currentQ.id]}
                  isLoading={submitting}
                  onClick={handleSubmitEvaluation}
                >
                  Kirim Evaluasi
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {mode === "done" && evalResult && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-[var(--success)]">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-sm font-semibold">Tantangan Harian Selesai</span>
            </div>
            <CardTitle className="text-2xl mt-2">
              Nilai Evaluasi: {Math.round(evalResult.score)}%
            </CardTitle>
            <CardDescription>
              Anda menjawab benar {evalResult.correctCount} dari {evalResult.totalQuestions} soal.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {evalResult.totalXpEarned > 0 && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-secondary-soft)] px-4 py-2 text-sm font-semibold text-[var(--brand-primary)]">
                <Sparkles className="h-4 w-4" />
                +{evalResult.totalXpEarned} XP diperoleh!
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/dashboard">
                <Button>Kembali ke Beranda</Button>
              </Link>
              <Link href="/learn/murajaah">
                <Button variant="outline">Lanjut Muraja&apos;ah</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
