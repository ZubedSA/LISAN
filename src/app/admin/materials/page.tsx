"use client";

import React, { useEffect, useState } from "react";
import {
  Archive,
  BookText,
  Headphones,
  MessageSquare,
  MessagesSquare,
  Plus,
  Puzzle,
  RotateCcw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface LevelOption {
  id: string;
  order: number;
  nameLatin: string;
}

interface BaseMaterialRow {
  id: string;
  title?: string;
  patternMeaningId?: string;
  patternArabic?: string;
  scenario?: string;
  archivedAt: string | null;
  level: { nameLatin: string; order: number };
}

type MaterialTab = "ISTIMA" | "KALAM" | "QIRAAH" | "TARKIB" | "HIWAR";

export default function AdminMaterialsPage() {
  const [tab, setTab] = useState<MaterialTab>("ISTIMA");
  const [levels, setLevels] = useState<LevelOption[]>([]);
  const [listening, setListening] = useState<BaseMaterialRow[]>([]);
  const [speaking, setSpeaking] = useState<BaseMaterialRow[]>([]);
  const [reading, setReading] = useState<BaseMaterialRow[]>([]);
  const [patterns, setPatterns] = useState<BaseMaterialRow[]>([]);
  const [dialogues, setDialogues] = useState<BaseMaterialRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Common form state
  const [title, setTitle] = useState("");
  const [levelId, setLevelId] = useState("");
  const [arabicText, setArabicText] = useState("");
  const [transliteration, setTransliteration] = useState("");
  const [translationId, setTranslationId] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [opt1, setOpt1] = useState("");
  const [opt2, setOpt2] = useState("");
  const [opt3, setOpt3] = useState("");
  const [correctIndex, setCorrectIndex] = useState(0);

  // Extra Tarkib / Hiwar state
  const [usageNotes, setUsageNotes] = useState("");
  const [exampleArabic, setExampleArabic] = useState("");
  const [exampleTranslit, setExampleTranslit] = useState("");
  const [exampleMeaningId, setExampleMeaningId] = useState("");
  const [scenario, setScenario] = useState("");
  const [speakerA, setSpeakerA] = useState("Pembicara A");
  const [speakerB, setSpeakerB] = useState("Pembicara B");
  const [lineBAr, setLineBAr] = useState("");
  const [lineBId, setLineBId] = useState("");

  const load = () => {
    fetch("/api/admin/materials")
      .then((res) => res.json())
      .then((data) => {
        setListening(data.listening ?? []);
        setSpeaking(data.speaking ?? []);
        setReading(data.reading ?? []);
        setPatterns(data.patterns ?? []);
        setDialogues(data.dialogues ?? []);
        setLevels(data.levels ?? []);
        if (data.levels?.[0] && !levelId) setLevelId(data.levels[0].id);
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setTitle("");
    setArabicText("");
    setTransliteration("");
    setTranslationId("");
    setAudioUrl("");
    setQuestionText("");
    setOpt1("");
    setOpt2("");
    setOpt3("");
    setCorrectIndex(0);
    setUsageNotes("");
    setExampleArabic("");
    setExampleTranslit("");
    setExampleMeaningId("");
    setScenario("");
    setLineBAr("");
    setLineBId("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const options = [opt1, opt2, opt3].filter(Boolean);

    let payload: Record<string, unknown> = { kind: tab, levelId };
    if (tab === "ISTIMA") {
      payload = {
        ...payload,
        title,
        audioUrl: audioUrl || `tts://${arabicText}`,
        transcriptAr: arabicText,
        translationId,
        questionText: questionText || undefined,
        options: options.length >= 2 ? options : undefined,
        correctIndex,
      };
    } else if (tab === "KALAM") {
      payload = {
        ...payload,
        title,
        arabicPrompt: arabicText,
        transliteration: transliteration || undefined,
        translationId,
        sampleAudioUrl: audioUrl || undefined,
      };
    } else if (tab === "QIRAAH") {
      payload = {
        ...payload,
        title,
        arabicText,
        translationId,
        questionText: questionText || undefined,
        options: options.length >= 2 ? options : undefined,
        correctIndex,
      };
    } else if (tab === "TARKIB") {
      payload = {
        ...payload,
        patternArabic: arabicText,
        patternTranslit: transliteration,
        patternMeaningId: title,
        usageNotes: usageNotes || undefined,
        exampleArabic,
        exampleTranslit,
        exampleMeaningId,
      };
    } else {
      payload = {
        ...payload,
        title,
        scenario,
        speakerA,
        lineAAr: arabicText,
        lineAId: translationId,
        speakerB,
        lineBAr,
        lineBId,
        questionText: questionText || undefined,
        options: options.length >= 2 ? options : undefined,
        correctIndex,
      };
    }

    try {
      const res = await fetch("/api/admin/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        resetForm();
        setMsg(`Materi ${tab} berhasil ditambahkan.`);
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (kind: MaterialTab, id: string, archive: boolean) => {
    await fetch("/api/admin/materials", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, archive }),
    });
    load();
  };

  const currentList =
    tab === "ISTIMA"
      ? listening
      : tab === "KALAM"
      ? speaking
      : tab === "QIRAAH"
      ? reading
      : tab === "TARKIB"
      ? patterns
      : dialogues;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Manajemen Materi Keterampilan</h1>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "ISTIMA", label: "Istima'", icon: Headphones },
              { id: "KALAM", label: "Kalam", icon: MessageSquare },
              { id: "QIRAAH", label: "Qira'ah", icon: BookText },
              { id: "TARKIB", label: "Tarkib", icon: Puzzle },
              { id: "HIWAR", label: "Hiwār", icon: MessagesSquare },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <Button
                key={t.id}
                variant={tab === t.id ? "primary" : "outline"}
                size="sm"
                onClick={() => {
                  setTab(t.id);
                  setMsg(null);
                }}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </Button>
            );
          })}
        </div>
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-sm text-[var(--success)]">
          {msg}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tambah Materi {tab}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder={
                tab === "TARKIB"
                  ? "Arti pola kalimat (misal: Saya ingin...)"
                  : "Judul materi"
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <select
              value={levelId}
              onChange={(e) => setLevelId(e.target.value)}
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              {levels.map((l) => (
                <option key={l.id} value={l.id}>
                  Level {l.order} — {l.nameLatin}
                </option>
              ))}
            </select>

            {tab === "TARKIB" ? (
              <>
                <Input
                  placeholder="Rumus Pola Arab (أُرِيدُ أَنْ ...)"
                  value={arabicText}
                  onChange={(e) => setArabicText(e.target.value)}
                  dir="rtl"
                  required
                />
                <Input
                  placeholder="Transliterasi Pola (Urīdu an ...)"
                  value={transliteration}
                  onChange={(e) => setTransliteration(e.target.value)}
                  required
                />
                <Input
                  placeholder="Catatan penggunaan (opsional)"
                  value={usageNotes}
                  onChange={(e) => setUsageNotes(e.target.value)}
                  className="sm:col-span-2"
                />
                <Input
                  placeholder="Contoh kalimat Arab untuk disusun"
                  value={exampleArabic}
                  onChange={(e) => setExampleArabic(e.target.value)}
                  dir="rtl"
                  required
                  className="sm:col-span-2"
                />
                <Input
                  placeholder="Transliterasi contoh"
                  value={exampleTranslit}
                  onChange={(e) => setExampleTranslit(e.target.value)}
                  required
                />
                <Input
                  placeholder="Arti contoh kalimat"
                  value={exampleMeaningId}
                  onChange={(e) => setExampleMeaningId(e.target.value)}
                  required
                />
              </>
            ) : tab === "HIWAR" ? (
              <>
                <Input
                  placeholder="Skenario (misal: Bandara, Pasar, Kampus)"
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  required
                  className="sm:col-span-2"
                />
                <Input
                  placeholder="Nama Pembicara A"
                  value={speakerA}
                  onChange={(e) => setSpeakerA(e.target.value)}
                  required
                />
                <Input
                  placeholder="Arti baris Pembicara A"
                  value={translationId}
                  onChange={(e) => setTranslationId(e.target.value)}
                  required
                />
                <Input
                  placeholder="Kalimat Arab Pembicara A"
                  value={arabicText}
                  onChange={(e) => setArabicText(e.target.value)}
                  dir="rtl"
                  required
                  className="sm:col-span-2"
                />
                <Input
                  placeholder="Nama Pembicara B"
                  value={speakerB}
                  onChange={(e) => setSpeakerB(e.target.value)}
                  required
                />
                <Input
                  placeholder="Arti baris Pembicara B"
                  value={lineBId}
                  onChange={(e) => setLineBId(e.target.value)}
                  required
                />
                <Input
                  placeholder="Kalimat Arab Pembicara B"
                  value={lineBAr}
                  onChange={(e) => setLineBAr(e.target.value)}
                  dir="rtl"
                  required
                  className="sm:col-span-2"
                />
              </>
            ) : (
              <>
                <Input
                  placeholder={
                    tab === "ISTIMA"
                      ? "Transkrip Arab berharakat"
                      : tab === "KALAM"
                      ? "Teks prompt Arab"
                      : "Teks bacaan Arab berharakat"
                  }
                  value={arabicText}
                  onChange={(e) => setArabicText(e.target.value)}
                  dir="rtl"
                  required
                  className="sm:col-span-2"
                />

                {tab === "KALAM" && (
                  <Input
                    placeholder="Transliterasi (opsional)"
                    value={transliteration}
                    onChange={(e) => setTransliteration(e.target.value)}
                  />
                )}

                <Input
                  placeholder="Terjemahan bahasa Indonesia"
                  value={translationId}
                  onChange={(e) => setTranslationId(e.target.value)}
                  required
                  className={tab === "KALAM" ? "" : "sm:col-span-2"}
                />

                {(tab === "ISTIMA" || tab === "KALAM") && (
                  <Input
                    placeholder="URL Audio (kosongkan untuk TTS otomatis)"
                    value={audioUrl}
                    onChange={(e) => setAudioUrl(e.target.value)}
                    className="sm:col-span-2"
                  />
                )}
              </>
            )}

            {(tab === "ISTIMA" || tab === "QIRAAH" || tab === "HIWAR") && (
              <>
                <Input
                  placeholder="Pertanyaan pemahaman (opsional)"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  className="sm:col-span-2"
                />
                <Input placeholder="Opsi A" value={opt1} onChange={(e) => setOpt1(e.target.value)} />
                <Input placeholder="Opsi B" value={opt2} onChange={(e) => setOpt2(e.target.value)} />
                <Input placeholder="Opsi C (opsional)" value={opt3} onChange={(e) => setOpt3(e.target.value)} />
                <select
                  value={correctIndex}
                  onChange={(e) => setCorrectIndex(Number(e.target.value))}
                  className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  <option value={0}>Jawaban Benar: Opsi A</option>
                  <option value={1}>Jawaban Benar: Opsi B</option>
                  <option value={2}>Jawaban Benar: Opsi C</option>
                </select>
              </>
            )}

            <div className="sm:col-span-2">
              <Button type="submit" isLoading={saving}>
                <Plus className="h-4 w-4" />
                Simpan Materi
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daftar Materi {tab}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {currentList.map((row) => (
            <div
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm"
            >
              <div>
                <p className="font-medium">
                  {row.title || row.patternMeaningId}{" "}
                  {row.scenario ? `(${row.scenario})` : ""}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Level {row.level.order} — {row.level.nameLatin}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {row.archivedAt ? (
                  <>
                    <Badge variant="warning">Diarsipkan</Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleArchive(tab, row.id, false)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Pulihkan
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleArchive(tab, row.id, true)}
                  >
                    <Archive className="h-3.5 w-3.5" /> Arsipkan
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
