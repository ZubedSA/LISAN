"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminEditVocabularyPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [levels, setLevels] = useState<Array<{ id: string; order: number; nameLatin: string }>>([]);
  const [categories, setCategories] = useState<Array<{ id: string; nameId: string }>>([]);

  const [arabic, setArabic] = useState("");
  const [transliteration, setTransliteration] = useState("");
  const [meaningId, setMeaningId] = useState("");
  const [partOfSpeech, setPartOfSpeech] = useState("ISM");
  const [singularForm, setSingularForm] = useState("");
  const [pluralForm, setPluralForm] = useState("");
  const [rootLetters, setRootLetters] = useState("");
  const [notes, setNotes] = useState("");
  const [levelId, setLevelId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [audioUrl, setAudioUrl] = useState("");

  useEffect(() => {
    fetch(`/api/admin/vocabulary/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        setLevels(data.levels ?? []);
        setCategories(data.categories ?? []);
        if (data.vocabulary) {
          const v = data.vocabulary;
          setArabic(v.arabic);
          setTransliteration(v.transliteration);
          setMeaningId(v.meaningId);
          setPartOfSpeech(v.partOfSpeech);
          setSingularForm(v.singularForm || "");
          setPluralForm(v.pluralForm || "");
          setRootLetters(v.rootLetters || "");
          setNotes(v.notes || "");
          setLevelId(v.levelId);
          setCategoryId(v.categoryId);
          setAudioUrl(v.audios?.[0]?.audioUrl || "");
        }
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const presignRes = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || "audio/mpeg",
          sizeBytes: file.size,
          folder: "vocabulary",
        }),
      });
      const presignData = await presignRes.json();
      if (!presignRes.ok) {
        setError(presignData.error || "Gagal menyiapkan upload audio.");
        return;
      }

      const putRes = await fetch(presignData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "audio/mpeg" },
        body: file,
      });
      if (!putRes.ok) {
        setError("Upload file audio ke S3 gagal.");
        return;
      }
      setAudioUrl(presignData.publicUrl);
      setMsg("Audio berhasil diunggah ke object storage.");
    } catch {
      setError("Terjadi kesalahan saat mengunggah audio.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMsg(null);

    try {
      const res = await fetch(`/api/admin/vocabulary/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          arabic,
          transliteration,
          meaningId,
          partOfSpeech,
          singularForm: singularForm || null,
          pluralForm: pluralForm || null,
          rootLetters: rootLetters || null,
          notes: notes || null,
          levelId,
          categoryId,
          audioUrl: audioUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui kosakata.");
      } else {
        setMsg("Perubahan kosakata berhasil disimpan.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-80 w-full" />;

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/admin/vocabulary"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Manajemen Kosakata
      </Link>

      <h1 className="text-2xl font-bold tracking-tight">Edit Kosakata</h1>

      {msg && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-sm text-[var(--success)]">
          {msg}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detail Kosakata &amp; Audio</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Tulisan Arab</label>
              <Input value={arabic} onChange={(e) => setArabic(e.target.value)} dir="rtl" required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Transliterasi</label>
              <Input value={transliteration} onChange={(e) => setTransliteration(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Arti Bahasa Indonesia</label>
              <Input value={meaningId} onChange={(e) => setMeaningId(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Jenis Kata</label>
              <select
                value={partOfSpeech}
                onChange={(e) => setPartOfSpeech(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="ISM">Ism (Kata Benda)</option>
                <option value="FIIL">Fi&apos;il (Kata Kerja)</option>
                <option value="HARF">Harf (Kata Tugas)</option>
                <option value="SIFAH">Shifah (Kata Sifat)</option>
                <option value="DHARF">Dharf (Kata Keterangan)</option>
                <option value="DHAMIR">Dhamir (Kata Ganti)</option>
                <option value="OTHER">Lainnya</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Level</label>
              <select
                value={levelId}
                onChange={(e) => setLevelId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                {levels.map((l) => (
                  <option key={l.id} value={l.id}>
                    Level {l.order} — {l.nameLatin}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Kategori</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameId}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Bentuk Tunggal</label>
              <Input value={singularForm} onChange={(e) => setSingularForm(e.target.value)} dir="rtl" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Bentuk Jamak</label>
              <Input value={pluralForm} onChange={(e) => setPluralForm(e.target.value)} dir="rtl" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Akar Kata</label>
              <Input value={rootLetters} onChange={(e) => setRootLetters(e.target.value)} dir="rtl" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Catatan</label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="sm:col-span-2 space-y-2 border-t border-[var(--border-subtle)] pt-4">
              <label className="text-xs font-medium">URL Audio / Upload ke Neon Object Storage</label>
              <div className="flex flex-wrap gap-2">
                <Input
                  value={audioUrl}
                  onChange={(e) => setAudioUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1"
                />
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium cursor-pointer hover:bg-[var(--bg-muted)]">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Mengunggah..." : "Upload Audio"}
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2 pt-2">
              <Button type="submit" isLoading={saving}>
                <Save className="h-4 w-4" /> Simpan Perubahan
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
