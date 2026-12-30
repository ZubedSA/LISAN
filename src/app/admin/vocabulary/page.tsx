"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Archive, Pencil, Plus, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArabicText } from "@/components/ui/arabic-text";

interface AdminVocab {
  id: string;
  arabic: string;
  transliteration: string;
  meaningId: string;
  partOfSpeech: string;
  archivedAt: string | null;
  category: { nameId: string };
  level: { order: number; nameLatin: string };
}

export default function AdminVocabularyPage() {
  const [vocabularies, setVocabularies] = useState<AdminVocab[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; nameId: string }>>([]);
  const [levels, setLevels] = useState<Array<{ id: string; order: number; nameLatin: string }>>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [arabic, setArabic] = useState("");
  const [transliteration, setTransliteration] = useState("");
  const [meaningId, setMeaningId] = useState("");
  const [levelId, setLevelId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [exampleArabic, setExampleArabic] = useState("");
  const [exampleTranslation, setExampleTranslation] = useState("");

  const load = () => {
    fetch("/api/admin/vocabulary")
      .then((res) => res.json())
      .then((data) => {
        setVocabularies(data.vocabularies ?? []);
        setCategories(data.categories ?? []);
        setLevels(data.levels ?? []);
        if (data.levels?.[0] && !levelId) setLevelId(data.levels[0].id);
        if (data.categories?.[0] && !categoryId) setCategoryId(data.categories[0].id);
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/vocabulary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          arabic,
          transliteration,
          meaningId,
          levelId,
          categoryId,
          exampleArabic: exampleArabic || undefined,
          exampleTranslation: exampleTranslation || undefined,
        }),
      });
      if (res.ok) {
        setArabic("");
        setTransliteration("");
        setMeaningId("");
        setExampleArabic("");
        setExampleTranslation("");
        setMsg("Kosakata berhasil ditambahkan.");
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleArchive = async (id: string, archive: boolean) => {
    await fetch("/api/admin/vocabulary", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, archive }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Manajemen Kosakata</h1>

      {msg && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-sm text-[var(--success)]">
          {msg}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tambah Kosakata Baru</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              placeholder="Tulisan Arab berharakat (مَدْرَسَةٌ)"
              value={arabic}
              onChange={(e) => setArabic(e.target.value)}
              dir="rtl"
              required
            />
            <Input
              placeholder="Transliterasi (madrasatun)"
              value={transliteration}
              onChange={(e) => setTransliteration(e.target.value)}
              required
            />
            <Input
              placeholder="Arti Indonesia (Sekolah)"
              value={meaningId}
              onChange={(e) => setMeaningId(e.target.value)}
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
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameId}
                </option>
              ))}
            </select>
            <Input
              placeholder="Contoh kalimat Arab (opsional)"
              value={exampleArabic}
              onChange={(e) => setExampleArabic(e.target.value)}
              dir="rtl"
            />
            <Input
              placeholder="Terjemahan contoh (opsional)"
              value={exampleTranslation}
              onChange={(e) => setExampleTranslation(e.target.value)}
              className="sm:col-span-2"
            />
            <Button type="submit" isLoading={saving}>
              <Plus className="h-4 w-4" />
              Tambah Kosakata
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daftar Kosakata ({vocabularies.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {vocabularies.map((v) => (
            <div
              key={v.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm"
            >
              <div className="flex items-center gap-3">
                <ArabicText size="sm" className="text-xl text-[var(--brand-primary)]">
                  {v.arabic}
                </ArabicText>
                <div>
                  <p className="font-medium">
                    {v.meaningId}{" "}
                    <span className="text-xs text-[var(--text-secondary)]">
                      ({v.transliteration})
                    </span>
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {v.level.nameLatin} • {v.category.nameId}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link href={`/admin/vocabulary/${v.id}`}>
                  <Button size="sm" variant="outline">
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </Link>
                {v.archivedAt ? (
                  <>
                    <Badge variant="warning">Diarsipkan</Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleArchive(v.id, false)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Pulihkan
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleToggleArchive(v.id, true)}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Arsipkan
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
