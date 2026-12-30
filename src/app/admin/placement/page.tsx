"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArabicText } from "@/components/ui/arabic-text";

interface PlacementTestRow {
  id: string;
  version: number;
  title: string;
  isActive: boolean;
  vocabWeight: number;
  sentenceWeight: number;
  readingWeight: number;
  listeningWeight: number;
  _count: { attempts: number };
  questions: Array<{
    id: string;
    skill: string;
    difficulty: number;
    orderIndex: number;
    prompt: string;
    arabicPrompt: string | null;
  }>;
}

export default function AdminPlacementPage() {
  const [tests, setTests] = useState<PlacementTestRow[]>([]);
  const [selectedTestId, setSelectedTestId] = useState("");
  const [newTitle, setNewTitle] = useState("");

  // Question form
  const [skill, setSkill] = useState<"VOCABULARY" | "SENTENCE_COMPREHENSION" | "READING" | "LISTENING">("VOCABULARY");
  const [difficulty, setDifficulty] = useState(1);
  const [prompt, setPrompt] = useState("");
  const [arabicPrompt, setArabicPrompt] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctIndex, setCorrectIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  const load = () => {
    fetch("/api/admin/placement")
      .then((res) => res.json())
      .then((data) => {
        const list: PlacementTestRow[] = data.tests ?? [];
        setTests(list);
        if (list[0] && !selectedTestId) {
          setSelectedTestId(list[0].id);
        }
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      await fetch("/api/admin/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CREATE_TEST", title: newTitle }),
      });
      setNewTitle("");
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleActivate = async (testId: string) => {
    await fetch("/api/admin/placement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ACTIVATE_TEST", testId }),
    });
    load();
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTestId) return;
    setSaving(true);
    try {
      const options = [optA, optB, optC, optD].filter(Boolean);
      await fetch("/api/admin/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADD_QUESTION",
          testId: selectedTestId,
          skill,
          difficulty,
          prompt,
          arabicPrompt: arabicPrompt || undefined,
          options,
          correctIndex,
        }),
      });
      setPrompt("");
      setArabicPrompt("");
      setOptA("");
      setOptB("");
      setOptC("");
      setOptD("");
      load();
    } finally {
      setSaving(false);
    }
  };

  const activeTest = tests.find((t) => t.id === selectedTestId) ?? tests[0];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Manajemen Placement Test</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Buat Versi Placement Test Baru</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateTest} className="flex flex-wrap gap-3">
            <Input
              placeholder="Judul tes baru (misal: Placement Test LISAN v2)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="max-w-md"
              required
            />
            <Button type="submit" isLoading={saving}>
              <Plus className="h-4 w-4" /> Buat Versi Baru
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {tests.map((t) => (
          <Card
            key={t.id}
            className={
              selectedTestId === t.id ? "border-[var(--brand-primary)]" : ""
            }
          >
            <CardContent className="pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant={t.isActive ? "success" : "outline"}>
                  {t.isActive ? "Aktif" : `Versi ${t.version}`}
                </Badge>
                <span className="text-xs text-[var(--text-secondary)]">
                  {t.questions.length} Soal • {t._count.attempts} Pengerjaan
                </span>
              </div>
              <p className="font-semibold">{t.title}</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Bobot: Kosakata {Math.round(t.vocabWeight * 100)}% • Kalimat{" "}
                {Math.round(t.sentenceWeight * 100)}% • Qira&apos;ah{" "}
                {Math.round(t.readingWeight * 100)}% • Istima&apos;{" "}
                {Math.round(t.listeningWeight * 100)}%
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedTestId(t.id)}
                >
                  Kelola Soal
                </Button>
                {!t.isActive && (
                  <Button size="sm" onClick={() => handleActivate(t.id)}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Aktifkan
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {activeTest && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Tambah Soal ke {activeTest.title} (Versi {activeTest.version})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleAddQuestion} className="grid gap-3 sm:grid-cols-2">
              <select
                value={skill}
                onChange={(e) => setSkill(e.target.value as typeof skill)}
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="VOCABULARY">Kosakata (30%)</option>
                <option value="SENTENCE_COMPREHENSION">Pemahaman Kalimat (25%)</option>
                <option value="READING">Qira&apos;ah (20%)</option>
                <option value="LISTENING">Istima&apos; (25%)</option>
              </select>

              <select
                value={difficulty}
                onChange={(e) => setDifficulty(Number(e.target.value))}
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                {[1, 2, 3, 4, 5].map((d) => (
                  <option key={d} value={d}>
                    Kesulitan Level {d}
                  </option>
                ))}
              </select>

              <Input
                placeholder="Pertanyaan (Bahasa Indonesia)"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                required
                className="sm:col-span-2"
              />
              <Input
                placeholder="Teks Arab berharakat (opsional)"
                value={arabicPrompt}
                onChange={(e) => setArabicPrompt(e.target.value)}
                dir="rtl"
                className="sm:col-span-2"
              />
              <Input placeholder="Opsi A" value={optA} onChange={(e) => setOptA(e.target.value)} required />
              <Input placeholder="Opsi B" value={optB} onChange={(e) => setOptB(e.target.value)} required />
              <Input placeholder="Opsi C (opsional)" value={optC} onChange={(e) => setOptC(e.target.value)} />
              <Input placeholder="Opsi D (opsional)" value={optD} onChange={(e) => setOptD(e.target.value)} />

              <select
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value))}
                className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value={0}>Kunci Jawaban: Opsi A</option>
                <option value={1}>Kunci Jawaban: Opsi B</option>
                <option value={2}>Kunci Jawaban: Opsi C</option>
                <option value={3}>Kunci Jawaban: Opsi D</option>
              </select>

              <Button type="submit" isLoading={saving}>
                <Plus className="h-4 w-4" /> Tambah Soal
              </Button>
            </form>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Daftar Soal ({activeTest.questions.length})
              </p>
              {activeTest.questions.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm"
                >
                  <div>
                    <span className="font-medium">
                      {q.orderIndex}. {q.prompt}
                    </span>
                    {q.arabicPrompt && (
                      <ArabicText size="sm" className="ml-2 inline text-base text-[var(--brand-primary)]">
                        {q.arabicPrompt}
                      </ArabicText>
                    )}
                  </div>
                  <Badge variant="outline">
                    {q.skill} • Lv.{q.difficulty}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
