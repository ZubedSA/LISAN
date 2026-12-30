"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, GitBranch, Heart } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArabicText } from "@/components/ui/arabic-text";
import { AudioPlayer } from "@/components/ui/audio-player";
import { HarakatToggle } from "@/components/ui/harakat-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { MASTERY_STATUS_LABELS, PART_OF_SPEECH_LABELS } from "@/lib/constants";

interface RelatedWordItem {
  id: string;
  arabic: string;
  transliteration: string;
  meaningId: string;
  partOfSpeech: string;
}

interface VocabDetail {
  id: string;
  arabic: string;
  transliteration: string;
  meaningId: string;
  partOfSpeech: string;
  singularForm: string | null;
  pluralForm: string | null;
  rootLetters: string | null;
  rootCoreMeaning: string | null;
  notes: string | null;
  category: { nameId: string };
  level: { nameLatin: string; nameArabic: string };
  audios: Array<{ id: string; audioUrl: string }>;
  examples: Array<{
    id: string;
    arabicText: string;
    transliteration: string | null;
    translationId: string;
    audioUrl: string | null;
  }>;
  rootSiblings: RelatedWordItem[];
  relationsFrom: Array<{ id: string; type: string; target: RelatedWordItem }>;
  relationsTo: Array<{ id: string; type: string; source: RelatedWordItem }>;
  userProgress: {
    status: string;
    isFavorite: boolean;
    correctCount: number;
    wrongCount: number;
  } | null;
}

const RELATION_LABELS: Record<string, string> = {
  SYNONYM: "Sinonim (Murādif)",
  ANTONYM: "Lawan Kata (Ḍidd)",
  ROOT_FAMILY: "Seakar",
  PLURAL_PAIR: "Pasangan Jamak",
};

export default function VocabularyDetailPage() {
  const params = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [vocab, setVocab] = useState<VocabDetail | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [revealMeaning, setRevealMeaning] = useState(false);
  const [showHarakat, setShowHarakat] = useState(true);

  useEffect(() => {
    fetch(`/api/vocabulary/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.vocabulary) {
          setVocab(data.vocabulary);
          setIsFavorite(data.vocabulary.userProgress?.isFavorite ?? false);
        }
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleFavorite = async () => {
    if (!vocab) return;
    const res = await fetch(`/api/vocabulary/${vocab.id}/favorite`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setIsFavorite(data.isFavorite);
    }
  };

  if (loading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (!vocab) {
    return (
      <div className="space-y-4">
        <Link href="/vocabulary" className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Kamus
        </Link>
        <p className="text-sm text-[var(--danger)]">Kosakata tidak ditemukan.</p>
      </div>
    );
  }

  const status = vocab.userProgress?.status || "NEW";
  const semanticRelations = [
    ...(vocab.relationsFrom ?? [])
      .filter((r) => r.type !== "ROOT_FAMILY")
      .map((r) => ({ id: r.id, type: r.type, word: r.target })),
    ...(vocab.relationsTo ?? [])
      .filter((r) => r.type !== "ROOT_FAMILY")
      .map((r) => ({ id: r.id, type: r.type, word: r.source })),
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/vocabulary"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Kosakata
        </Link>
        <div className="flex items-center gap-2">
          <HarakatToggle
            showHarakat={showHarakat}
            onToggle={() => setShowHarakat((v) => !v)}
          />
          <Button variant="outline" size="sm" onClick={handleFavorite}>
            <Heart className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
            {isFavorite ? "Favorit" : "Tandai Favorit"}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-8 pb-6 text-center space-y-4">
          <div className="flex flex-wrap justify-center gap-2">
            <Badge variant="outline">{vocab.level.nameLatin}</Badge>
            <Badge variant="default">{vocab.category.nameId}</Badge>
            <Badge variant={status === "MASTERED" ? "success" : "accent"}>
              {MASTERY_STATUS_LABELS[status] || status}
            </Badge>
          </div>

          <ArabicText
            size="2xl"
            showHarakat={showHarakat}
            className="block text-[var(--brand-primary)]"
          >
            {vocab.arabic}
          </ArabicText>

          <div>
            <p className="text-lg font-medium text-[var(--text-secondary)]">
              {vocab.transliteration}
            </p>
            <h1 className="mt-1 text-2xl font-bold">{vocab.meaningId}</h1>
          </div>

          <div className="flex justify-center pt-1">
            <AudioPlayer
              audioUrl={vocab.audios[0]?.audioUrl}
              fallbackArabicText={vocab.arabic}
              label="Dengar Pelafalan"
            />
          </div>
        </CardContent>
      </Card>

      {/* Peta Akar Kata (Al-Isytiqaq) */}
      {vocab.rootLetters && (
        <Card className="border-[var(--brand-primary)]/30">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-[var(--brand-primary)]" />
                <CardTitle>Peta Akar Kata (Al-Isytiqaq)</CardTitle>
              </div>
              <Link
                href={`/vocabulary?tab=akar&root=${encodeURIComponent(vocab.rootLetters)}`}
                className="text-xs font-medium text-[var(--brand-primary)] hover:underline"
              >
                Buka di Peta Akar Kata →
              </Link>
            </div>
            <CardDescription>
              Akar:{" "}
              <ArabicText size="sm" className="inline text-base font-bold text-[var(--brand-primary)]">
                {vocab.rootLetters}
              </ArabicText>
              {vocab.rootCoreMeaning ? ` — Makna dasar: ${vocab.rootCoreMeaning}` : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {vocab.rootSiblings && vocab.rootSiblings.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {vocab.rootSiblings.map((sib) => (
                  <Link
                    key={sib.id}
                    href={`/vocabulary/${sib.id}`}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 hover:border-[var(--brand-primary)] transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{sib.meaningId}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">
                        {sib.transliteration} •{" "}
                        {(PART_OF_SPEECH_LABELS[sib.partOfSpeech] || sib.partOfSpeech).split(" ")[0]}
                      </p>
                    </div>
                    <ArabicText
                      size="sm"
                      showHarakat={showHarakat}
                      className="text-xl text-[var(--brand-primary)] shrink-0"
                    >
                      {sib.arabic}
                    </ArabicText>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                Kata ini berasal dari akar {vocab.rootLetters}.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Morfologi & Detail */}
      <Card>
        <CardHeader>
          <CardTitle>Informasi Kata</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Jenis Kata</p>
            <p className="font-medium">
              {PART_OF_SPEECH_LABELS[vocab.partOfSpeech] || vocab.partOfSpeech}
            </p>
          </div>
          {vocab.rootLetters && (
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Akar Kata (Jidzr)</p>
              <ArabicText size="sm" className="text-lg">{vocab.rootLetters}</ArabicText>
            </div>
          )}
          {vocab.singularForm && (
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Bentuk Tunggal (Mufrad)</p>
              <ArabicText size="sm" showHarakat={showHarakat} className="text-lg">
                {vocab.singularForm}
              </ArabicText>
            </div>
          )}
          {vocab.pluralForm && (
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Bentuk Jamak (Jama&apos;)</p>
              <ArabicText size="sm" showHarakat={showHarakat} className="text-lg">
                {vocab.pluralForm}
              </ArabicText>
            </div>
          )}
          {semanticRelations.length > 0 && (
            <div className="sm:col-span-2 space-y-2 pt-1">
              <p className="text-xs text-[var(--text-secondary)]">Relasi Makna</p>
              <div className="flex flex-wrap gap-2">
                {semanticRelations.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/vocabulary/${rel.word.id}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs hover:bg-[var(--bg-muted)]"
                  >
                    <span className="text-[var(--text-secondary)]">
                      {RELATION_LABELS[rel.type] || rel.type}:
                    </span>
                    <ArabicText size="sm" showHarakat={showHarakat} className="text-base text-[var(--brand-primary)]">
                      {rel.word.arabic}
                    </ArabicText>
                    <span className="font-medium">({rel.word.meaningId})</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {vocab.notes && (
            <div className="sm:col-span-2">
              <p className="text-xs text-[var(--text-secondary)]">Catatan</p>
              <p className="mt-0.5 text-[var(--text-primary)]">{vocab.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contoh Kalimat */}
      <Card>
        <CardHeader>
          <CardTitle>Contoh Kalimat</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {vocab.examples.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">Belum ada contoh kalimat.</p>
          ) : (
            vocab.examples.map((ex) => (
              <div
                key={ex.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 space-y-2"
              >
                <ArabicText size="md" showHarakat={showHarakat} className="block">
                  {ex.arabicText}
                </ArabicText>
                {ex.transliteration && (
                  <p className="text-xs italic text-[var(--text-secondary)]">
                    {ex.transliteration}
                  </p>
                )}
                <p className="text-sm font-medium">{ex.translationId}</p>
                <AudioPlayer
                  audioUrl={ex.audioUrl}
                  fallbackArabicText={ex.arabicText}
                  label="Putar Kalimat"
                />
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Mini Recall Check */}
      <Card>
        <CardHeader>
          <CardTitle>Uji Pemahaman Mandiri</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">
            Tutup arti di atas dalam pikiran Anda, lalu ucapkan kembali makna dari{" "}
            <ArabicText size="sm" showHarakat={showHarakat} className="inline font-semibold">
              {vocab.arabic}
            </ArabicText>.
          </p>
          {revealMeaning ? (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-[var(--success)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Arti: <strong>{vocab.meaningId}</strong> ({vocab.transliteration})
              </span>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setRevealMeaning(true)}>
              Tampilkan Jawaban
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
