"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  MessagesSquare,
  Play,
  Square,
  Volume2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArabicText } from "@/components/ui/arabic-text";
import { HarakatToggle } from "@/components/ui/harakat-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

interface DialogueLine {
  speakerAr: string;
  speakerId: string;
  arabic: string;
  transliteration: string;
  translationId: string;
}

interface SituationalDialogueItem {
  id: string;
  slug: string;
  title: string;
  arabicTitle: string | null;
  scenario: string;
  level: { order: number; nameLatin: string; nameArabic: string };
  linesJson: DialogueLine[];
  keyVocabJson: Array<{ arabic: string; transliteration?: string; meaningId: string }> | null;
  questions: Array<{
    id: string;
    questionText: string;
    options: Array<{ id: string; text: string }>;
  }>;
}

export default function HiwarPage() {
  const [loading, setLoading] = useState(true);
  const [dialogues, setDialogues] = useState<SituationalDialogueItem[]>([]);
  const [selected, setSelected] = useState<SituationalDialogueItem | null>(null);

  const [showHarakat, setShowHarakat] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [roleSpeaker, setRoleSpeaker] = useState<string>("ALL");
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    total: number;
    xpEarned: number;
  } | null>(null);

  const cancelPlaybackRef = useRef(false);

  useEffect(() => {
    fetch("/api/skills/hiwar")
      .then((res) => res.json())
      .then((data) => {
        const list: SituationalDialogueItem[] = data.dialogues ?? [];
        setDialogues(list);
        if (list.length > 0) setSelected(list[0]);
      })
      .finally(() => setLoading(false));

    return () => {
      cancelPlaybackRef.current = true;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopPlayback = () => {
    cancelPlaybackRef.current = true;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAll(false);
    setActiveLineIdx(null);
  };

  const speakSingleLine = (text: string, idx: number) => {
    stopPlayback();
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    cancelPlaybackRef.current = false;
    setActiveLineIdx(idx);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ar-SA";
    u.rate = 0.92;
    u.onend = () => setActiveLineIdx(null);
    u.onerror = () => setActiveLineIdx(null);
    window.speechSynthesis.speak(u);
  };

  const playFullDialogue = () => {
    if (!selected || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    stopPlayback();
    cancelPlaybackRef.current = false;
    setIsPlayingAll(true);

    const lines = selected.linesJson;
    const playStep = (idx: number) => {
      if (cancelPlaybackRef.current || idx >= lines.length) {
        setIsPlayingAll(false);
        setActiveLineIdx(null);
        return;
      }
      setActiveLineIdx(idx);
      const line = lines[idx];

      // If user is practicing a specific speaker role, give a silent pause for them to speak aloud!
      if (roleSpeaker !== "ALL" && line.speakerId === roleSpeaker) {
        setTimeout(() => {
          playStep(idx + 1);
        }, 3200);
        return;
      }

      const u = new SpeechSynthesisUtterance(line.arabic);
      u.lang = "ar-SA";
      u.rate = 0.92;
      u.onend = () => {
        setTimeout(() => playStep(idx + 1), 450);
      };
      u.onerror = () => {
        setIsPlayingAll(false);
        setActiveLineIdx(null);
      };
      window.speechSynthesis.speak(u);
    };

    playStep(0);
  };

  const handleSelectDialogue = (d: SituationalDialogueItem) => {
    stopPlayback();
    setSelected(d);
    setRoleSpeaker("ALL");
    setAnswers({});
    setResult(null);
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/skills/hiwar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dialogueId: selected.id, answers }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Skeleton className="h-80 w-full" />;

  const uniqueSpeakers = selected
    ? Array.from(new Set(selected.linesJson.map((l) => l.speakerId)))
    : [];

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
          <Badge variant="accent">Al-Ḥiwār (الحوار)</Badge>
        </div>
      </div>

      {dialogues.length === 0 ? (
        <EmptyState
          icon={<MessagesSquare className="h-6 w-6" />}
          title="Dialog Situasional Belum Tersedia"
          description="Skenario percakapan sehari-hari belum dimuat."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)] px-1">
              Skenario Kehidupan Nyata
            </h2>
            {dialogues.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => handleSelectDialogue(d)}
                className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  selected?.id === d.id
                    ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--brand-primary)]">
                    {d.scenario}
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    Lv.{d.level.order} {d.level.nameLatin}
                  </span>
                </div>
                <p className="font-semibold text-sm mt-0.5">{d.title}</p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-2 space-y-5">
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{selected.scenario}</Badge>
                      <Badge>{selected.level.nameLatin}</Badge>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowTranslation((v) => !v)}
                    >
                      {showTranslation ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Sembunyikan Arti
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Tampilkan Arti
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="flex flex-wrap items-baseline justify-between gap-2 pt-2">
                    <CardTitle className="text-xl">{selected.title}</CardTitle>
                    {selected.arabicTitle && (
                      <ArabicText
                        size="md"
                        showHarakat={showHarakat}
                        className="text-[var(--brand-primary)]"
                      >
                        {selected.arabicTitle}
                      </ArabicText>
                    )}
                  </div>
                  <CardDescription>
                    Comprehensible Input: Simak alur percakapan utuh, pahami konteks situasinya, lalu latih peran salah satu pembicara.
                  </CardDescription>

                  {/* Controls: Play All & Roleplay Selector */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                    {!isPlayingAll ? (
                      <Button size="sm" onClick={playFullDialogue}>
                        <Play className="h-3.5 w-3.5" />
                        Putar Seluruh Dialog
                      </Button>
                    ) : (
                      <Button size="sm" variant="danger" onClick={stopPlayback}>
                        <Square className="h-3.5 w-3.5" />
                        Hentikan Dialog
                      </Button>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-[var(--text-secondary)]">Mode Peran:</span>
                      <button
                        type="button"
                        onClick={() => setRoleSpeaker("ALL")}
                        className={`rounded-lg px-2.5 py-1 font-medium cursor-pointer ${
                          roleSpeaker === "ALL"
                            ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
                            : "border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                        }`}
                      >
                        Simak Semua
                      </button>
                      {uniqueSpeakers.map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setRoleSpeaker(sp)}
                          className={`rounded-lg px-2.5 py-1 font-medium cursor-pointer ${
                            roleSpeaker === sp
                              ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
                              : "border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                          }`}
                        >
                          Saya: {sp}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5">
                  {/* Dialogue Turns */}
                  <div className="space-y-3">
                    {selected.linesJson.map((line, idx) => {
                      const isActive = activeLineIdx === idx;
                      const isUserRole =
                        roleSpeaker !== "ALL" && line.speakerId === roleSpeaker;
                      const isFirstSpeaker = line.speakerId === uniqueSpeakers[0];

                      return (
                        <div
                          key={idx}
                          className={`rounded-2xl border p-4 transition-all space-y-2 ${
                            isActive
                              ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)] shadow-sm"
                              : isUserRole
                              ? "border-[var(--brand-primary)]/40 bg-[var(--bg-page)]"
                              : isFirstSpeaker
                              ? "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                              : "border-[var(--border-subtle)] bg-[var(--bg-muted)]/50"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[var(--brand-primary)]">
                                {line.speakerId}
                              </span>
                              <ArabicText size="sm" showHarakat={showHarakat} className="text-sm text-[var(--text-secondary)]">
                                ({line.speakerAr})
                              </ArabicText>
                              {isUserRole && (
                                <Badge variant="accent">Peran Anda — Ucapkan Nyaring</Badge>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => speakSingleLine(line.arabic, idx)}
                              title="Putar baris ini"
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              Dengar
                            </button>
                          </div>

                          <ArabicText
                            size="lg"
                            showHarakat={showHarakat}
                            className="block text-right leading-[2.2]"
                          >
                            {line.arabic}
                          </ArabicText>

                          <p className="text-xs italic text-[var(--text-secondary)]">
                            {line.transliteration}
                          </p>

                          {showTranslation && (
                            <p className="text-sm font-medium">{line.translationId}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Key Vocab */}
                  {selected.keyVocabJson && selected.keyVocabJson.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <p className="text-xs font-semibold text-[var(--text-secondary)]">
                        Ungkapan &amp; Kosakata Kunci Situasi Ini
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

                  {/* Comprehension Questions */}
                  {selected.questions.length > 0 && (
                    <div className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
                      <h3 className="text-sm font-semibold">Uji Pemahaman Situasi</h3>
                      {selected.questions.map((q, i) => (
                        <div
                          key={q.id}
                          className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-3"
                        >
                          <p className="text-sm font-medium">
                            {i + 1}. {q.questionText}
                          </p>
                          <div className="space-y-2">
                            {q.options.map((opt) => {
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

                      {!result ? (
                        <Button
                          onClick={handleSubmit}
                          isLoading={submitting}
                          disabled={
                            Object.keys(answers).length < selected.questions.length
                          }
                        >
                          Selesaikan Latihan Dialog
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
