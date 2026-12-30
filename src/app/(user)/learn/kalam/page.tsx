"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Headphones,
  Info,
  MessageSquare,
  Mic,
  Square,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArabicText } from "@/components/ui/arabic-text";
import { AudioPlayer } from "@/components/ui/audio-player";
import { HarakatToggle } from "@/components/ui/harakat-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

interface SpeakingMaterial {
  id: string;
  title: string;
  description: string | null;
  type: string;
  arabicPrompt: string;
  transliteration: string | null;
  translationId: string;
  sampleAudioUrl: string | null;
  level: { nameLatin: string };
}

interface SpeakingAttempt {
  id: string;
  transcriptText: string | null;
  durationSec: number;
  feedbackNotes: string | null;
  createdAt: string;
  material: { title: string };
}

export default function KalamPage() {
  const [loading, setLoading] = useState(true);
  const [materials, setMaterials] = useState<SpeakingMaterial[]>([]);
  const [attempts, setAttempts] = useState<SpeakingAttempt[]>([]);
  const [selected, setSelected] = useState<SpeakingMaterial | null>(null);

  const [practiceMode, setPracticeMode] = useState<"standard" | "shadowing">("shadowing");
  const [blindShadowing, setBlindShadowing] = useState(false);
  const [showHarakat, setShowHarakat] = useState(true);
  const [shadowSpeed, setShadowSpeed] = useState<0.75 | 1>(0.75);

  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const [durationSec, setDurationSec] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const shadowAudioRef = useRef<HTMLAudioElement | null>(null);
  const startTimeRef = useRef<number>(0);

  const loadData = () => {
    fetch("/api/skills/kalam")
      .then((res) => res.json())
      .then((data) => {
        const mats = data.materials ?? [];
        setMaterials(mats);
        setAttempts(data.attempts ?? []);
        if (mats.length > 0 && !selected) setSelected(mats[0]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playReferenceForShadowing = () => {
    if (!selected) return;
    const isRealAudio = Boolean(
      selected.sampleAudioUrl &&
        !selected.sampleAudioUrl.startsWith("tts://") &&
        !selected.sampleAudioUrl.startsWith("placeholder://")
    );

    if (isRealAudio && shadowAudioRef.current) {
      shadowAudioRef.current.currentTime = 0;
      shadowAudioRef.current.playbackRate = shadowSpeed;
      shadowAudioRef.current.play().catch(() => {});
      return;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(selected.arabicPrompt);
      utterance.lang = "ar-SA";
      utterance.rate = shadowSpeed;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startRecording = async (simultaneousShadow = false) => {
    setSavedMsg(null);
    setRecordedUrl(null);
    setTranscript("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        setDurationSec(Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000)));
      };

      startTimeRef.current = Date.now();
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);

      if (simultaneousShadow) {
        playReferenceForShadowing();
      }

      // Optional Web Speech API helper (never treated as absolute judgment)
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => unknown })
          .webkitSpeechRecognition;
      if (SpeechRec) {
        const rec = new SpeechRec() as {
          lang: string;
          interimResults: boolean;
          onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          start: () => void;
        };
        rec.lang = "ar-SA";
        rec.interimResults = false;
        rec.onresult = (ev) => {
          const text = ev.results[0]?.[0]?.transcript || "";
          setTranscript(text);
        };
        try {
          rec.start();
        } catch {
          // Ignore if speech recognition cannot start
        }
      }
    } catch {
      setSavedMsg("Izin mikrofon tidak tersedia. Anda tetap dapat berlatih menyimak & menirukan suara.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    shadowAudioRef.current?.pause();
    setRecording(false);
  };

  const handleSaveAttempt = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/skills/kalam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialId: selected.id,
          transcriptText: transcript || undefined,
          durationSec,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSavedMsg(
          `Latihan Kalam tersimpan!${data.xpEarned ? ` (+${data.xpEarned} XP)` : ""}`
        );
        loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-72 w-full" />;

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
          <Badge variant="accent">Kalam &amp; Shadowing (الكلام)</Badge>
        </div>
      </div>

      {materials.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-6 w-6" />}
          title="Materi Kalam Belum Tersedia"
          description="Admin belum menambahkan materi latihan berbicara."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)] px-1">
              Latihan Berbicara
            </h2>
            {materials.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelected(m);
                  setRecordedUrl(null);
                  setTranscript("");
                  setSavedMsg(null);
                  setBlindShadowing(false);
                }}
                className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  selected?.id === m.id
                    ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <p className="font-medium text-sm">{m.title}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {m.level.nameLatin} • {m.type}
                </p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-2 space-y-5">
              {selected.sampleAudioUrl &&
                !selected.sampleAudioUrl.startsWith("tts://") && (
                  <audio ref={shadowAudioRef} src={selected.sampleAudioUrl} className="hidden" />
                )}

              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant={practiceMode === "shadowing" ? "primary" : "outline"}
                        onClick={() => setPracticeMode("shadowing")}
                      >
                        <Headphones className="h-3.5 w-3.5" />
                        Mode Shadowing
                      </Button>
                      <Button
                        size="sm"
                        variant={practiceMode === "standard" ? "primary" : "outline"}
                        onClick={() => {
                          setPracticeMode("standard");
                          setBlindShadowing(false);
                        }}
                      >
                        Mode Standar
                      </Button>
                    </div>

                    {practiceMode === "shadowing" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setBlindShadowing((v) => !v)}
                      >
                        {blindShadowing ? (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Tampilkan Teks
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Blind Shadowing
                          </>
                        )}
                      </Button>
                    )}
                  </div>

                  <CardTitle>{selected.title}</CardTitle>
                  {selected.description && (
                    <CardDescription>{selected.description}</CardDescription>
                  )}
                </CardHeader>

                <CardContent className="space-y-5">
                  {practiceMode === "shadowing" && (
                    <div className="grid gap-2 sm:grid-cols-3 text-xs">
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
                        <p className="font-semibold text-[var(--brand-primary)]">1. Simak &amp; Loop</p>
                        <p className="text-[var(--text-secondary)] mt-0.5">
                          Aktifkan <strong>Loop</strong> pada kecepatan 0.75x sambil mengikuti makhraj.
                        </p>
                      </div>
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
                        <p className="font-semibold text-[var(--brand-primary)]">2. Tirukan Serentak</p>
                        <p className="text-[var(--text-secondary)] mt-0.5">
                          Tekan <strong>Shadowing (Putar &amp; Rekam)</strong> lalu ucapkan membayangi audio.
                        </p>
                      </div>
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
                        <p className="font-semibold text-[var(--brand-primary)]">3. Blind Shadowing</p>
                        <p className="text-[var(--text-secondary)] mt-0.5">
                          Sembunyikan teks Arab dan tirukan murni dari pendengaran.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl bg-[var(--bg-muted)] p-5 text-center space-y-2">
                    {blindShadowing ? (
                      <div className="py-4 space-y-1">
                        <p className="text-sm font-semibold text-[var(--brand-primary)]">
                          Mode Blind Shadowing Aktif
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Fokuskan telinga Anda pada audio contoh dan tirukan intonasinya secara langsung.
                        </p>
                      </div>
                    ) : (
                      <>
                        <ArabicText
                          size="xl"
                          showHarakat={showHarakat}
                          className="block text-[var(--brand-primary)]"
                        >
                          {selected.arabicPrompt}
                        </ArabicText>
                        {selected.transliteration && (
                          <p className="text-sm text-[var(--text-secondary)]">
                            {selected.transliteration}
                          </p>
                        )}
                      </>
                    )}
                    <p className="text-sm font-medium">{selected.translationId}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <AudioPlayer
                      audioUrl={selected.sampleAudioUrl}
                      fallbackArabicText={selected.arabicPrompt}
                      allowLoop
                      initialSpeed={practiceMode === "shadowing" ? 0.75 : 1.0}
                      label="Audio Contoh"
                    />

                    {practiceMode === "shadowing" && (
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-[var(--text-secondary)]">Tempo Shadowing:</span>
                        {([0.75, 1] as const).map((spd) => (
                          <button
                            key={spd}
                            type="button"
                            onClick={() => setShadowSpeed(spd)}
                            className={`rounded-lg px-2.5 py-1 font-medium cursor-pointer ${
                              shadowSpeed === spd
                                ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
                                : "border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                            }`}
                          >
                            {spd}x
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {!recording ? (
                      <>
                        {practiceMode === "shadowing" && (
                          <Button type="button" onClick={() => startRecording(true)}>
                            <Headphones className="h-4 w-4" />
                            Shadowing (Putar &amp; Rekam)
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant={practiceMode === "shadowing" ? "outline" : "primary"}
                          onClick={() => startRecording(false)}
                        >
                          <Mic className="h-4 w-4" />
                          Rekam Mandiri
                        </Button>
                      </>
                    ) : (
                      <Button type="button" variant="danger" onClick={stopRecording}>
                        <Square className="h-4 w-4" />
                        Hentikan Rekaman
                      </Button>
                    )}

                    {recordedUrl && (
                      <Button
                        type="button"
                        variant="secondary"
                        isLoading={saving}
                        onClick={handleSaveAttempt}
                      >
                        Simpan Latihan
                      </Button>
                    )}
                  </div>

                  {recordedUrl && (
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 space-y-2">
                      <p className="text-xs font-semibold text-[var(--text-secondary)]">
                        Evaluasi Mandiri — Putar Rekaman Anda ({durationSec} detik) &amp; Bandingkan dengan Audio Contoh:
                      </p>
                      <audio controls src={recordedUrl} className="w-full" />
                    </div>
                  )}

                  {transcript && (
                    <div className="rounded-xl border border-[var(--border-subtle)] p-3.5 space-y-1">
                      <p className="text-xs font-medium text-[var(--text-secondary)]">
                        Hasil Transkripsi Suara (Alat Bantu):
                      </p>
                      <ArabicText size="md" showHarakat={showHarakat} className="block">
                        {transcript}
                      </ArabicText>
                    </div>
                  )}

                  <div className="flex items-start gap-2 rounded-xl bg-[var(--bg-muted)] p-3 text-xs text-[var(--text-secondary)]">
                    <Info className="h-4 w-4 shrink-0 mt-0.5 text-[var(--brand-primary)]" />
                    <p>
                      Tips Shadowing: Gunakan earphone agar suara contoh terdengar jernih tanpa terekam ulang ke mikrofon. Pengenalan suara otomatis hanya alat bantu dan tidak menggantikan penilaian guru.
                    </p>
                  </div>

                  {savedMsg && (
                    <p className="text-sm font-medium text-[var(--success)]">{savedMsg}</p>
                  )}
                </CardContent>
              </Card>

              {attempts.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Riwayat Latihan Kalam</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {attempts.slice(0, 5).map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-medium">{att.material.title}</p>
                          {att.transcriptText && (
                            <ArabicText size="sm" showHarakat={showHarakat} className="text-base block">
                              {att.transcriptText}
                            </ArabicText>
                          )}
                        </div>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {att.durationSec}d
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
