"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Heart,
  Library,
  Search,
  Sparkles,
  Table2,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArabicText } from "@/components/ui/arabic-text";
import { HarakatToggle } from "@/components/ui/harakat-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { MASTERY_STATUS_LABELS, PART_OF_SPEECH_LABELS } from "@/lib/constants";
import { stripArabicHarakat } from "@/lib/utils";

interface VocabItem {
  id: string;
  arabic: string;
  transliteration: string;
  meaningId: string;
  partOfSpeech: string;
  rootLetters: string | null;
  audios?: Array<{ audioUrl: string }>;
  category: { id: string; nameId: string };
  level: { id: string; order: number; nameLatin: string };
  userProgress: { status: string; isFavorite: boolean } | null;
}

interface RootWordItem {
  id: string;
  arabic: string;
  transliteration: string;
  meaningId: string;
  partOfSpeech: string;
  audioUrl?: string | null;
  levelName?: string;
  levelOrder?: number;
  masteryStatus?: string;
  isFavorite?: boolean;
}

interface RootFamilyGroup {
  root: string;
  firstLetter: string;
  coreMeaningId: string;
  words: RootWordItem[];
}

interface RootQuizQ {
  id: string;
  prompt: string;
  arabicWord: string;
  options: Array<{ id: string; text: string; arabicText?: string }>;
}

type VocabTab = "tabel" | "akar" | "kuis";

const PAGE_SIZE = 50;

function speakQuickArabic(arabic: string, audioUrl?: string | null) {
  if (typeof window === "undefined") return;
  if (
    audioUrl &&
    !audioUrl.startsWith("tts://") &&
    !audioUrl.startsWith("placeholder://")
  ) {
    const audio = new Audio(audioUrl);
    audio.play().catch(() => {});
    return;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(arabic);
    u.lang = "ar-SA";
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  }
}

function VocabularyUnifiedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTabParam = searchParams.get("tab");
  const initialRootParam = searchParams.get("root");

  const [activeTab, setActiveTab] = useState<VocabTab>(
    initialTabParam === "akar" || initialTabParam === "roots"
      ? "akar"
      : initialTabParam === "kuis"
      ? "kuis"
      : "tabel"
  );
  const [showHarakat, setShowHarakat] = useState(true);

  // ==========================================
  // TAB 1: TABEL MUFRADAT STATE
  // ==========================================
  const [tableLoading, setTableLoading] = useState(true);
  const [items, setItems] = useState<VocabItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState<Array<{ id: string; nameId: string }>>([]);
  const [levels, setLevels] = useState<Array<{ id: string; order: number; nameLatin: string }>>([]);

  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [levelId, setLevelId] = useState("");
  const [mastery, setMastery] = useState("");
  const [favoriteOnly, setFavoriteOnly] = useState(false);

  // ==========================================
  // TAB 2 & 3: PETA AKAR KATA & KUIS STATE
  // ==========================================
  const [rootsLoading, setRootsLoading] = useState(true);
  const [families, setFamilies] = useState<RootFamilyGroup[]>([]);
  const [rootSearch, setRootSearch] = useState("");
  const [selectedLetter, setSelectedLetter] = useState<string>("ALL");
  const [expandedRoots, setExpandedRoots] = useState<Record<string, boolean>>(() =>
    initialRootParam ? { [initialRootParam]: true } : {}
  );

  // Quick inline drill state for a single root family
  const [drillRoot, setDrillRoot] = useState<string | null>(null);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillFeedback, setDrillFeedback] = useState<"correct" | "wrong" | null>(null);
  const [drillScore, setDrillScore] = useState(0);
  const [drillDone, setDrillDone] = useState(false);

  // Mixed Root Quiz (+XP) state
  const [questions, setQuestions] = useState<RootQuizQ[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    correctCount: number;
    total: number;
    xpEarned: number;
    results: Array<{ questionId: string; isCorrect: boolean; explanation: string }>;
  } | null>(null);

  const fetchVocabulary = useCallback(async () => {
    setTableLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("pageSize", String(PAGE_SIZE));
    if (q) params.set("q", q);
    if (categoryId) params.set("categoryId", categoryId);
    if (levelId) params.set("levelId", levelId);
    if (mastery) params.set("mastery", mastery);
    if (favoriteOnly) params.set("favorite", "true");

    try {
      const res = await fetch(`/api/vocabulary?${params.toString()}`);
      const data = await res.json();
      setItems(data.items ?? []);
      setTotal(data.total ?? 0);
      if (data.categories) setCategories(data.categories);
      if (data.levels) setLevels(data.levels);
    } finally {
      setTableLoading(false);
    }
  }, [page, q, categoryId, levelId, mastery, favoriteOnly]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVocabulary();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchVocabulary]);

  useEffect(() => {
    let active = true;
    fetch("/api/skills/isytiqaq")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const list: RootFamilyGroup[] = data.families ?? [];
        setFamilies(list);
        setQuestions(data.questions ?? []);

        if (initialRootParam && list.some((f) => f.root === initialRootParam)) {
          setExpandedRoots({ [initialRootParam]: true });
        } else if (list.length > 0) {
          const defaults: Record<string, boolean> = {};
          list.slice(0, 2).forEach((f) => {
            defaults[f.root] = true;
          });
          setExpandedRoots((prev) => (Object.keys(prev).length > 0 ? prev : defaults));
        }
      })
      .finally(() => {
        if (active) setRootsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialRootParam]);

  const jumpToRootMap = (root: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedLetter("ALL");
    setRootSearch("");
    setExpandedRoots((prev) => ({ ...prev, [root]: true }));
    setActiveTab("akar");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleFavorite = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const res = await fetch(`/api/vocabulary/${id}/favorite`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                userProgress: {
                  status: item.userProgress?.status ?? "NEW",
                  isFavorite: data.isFavorite,
                },
              }
            : item
        )
      );
      setFamilies((prev) =>
        prev.map((fam) => ({
          ...fam,
          words: fam.words.map((w) =>
            w.id === id ? { ...w, isFavorite: data.isFavorite } : w
          ),
        }))
      );
    }
  };

  // Available Arabic first letters across root families
  const availableLetters = useMemo(() => {
    const set = new Set(families.map((f) => f.firstLetter));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ar"));
  }, [families]);

  const normalizedRootQuery = rootSearch.trim().toLowerCase();
  const plainArabicQuery = stripArabicHarakat(rootSearch.trim());

  const filteredFamilies = useMemo(() => {
    return families.filter((f) => {
      if (selectedLetter !== "ALL" && f.firstLetter !== selectedLetter) {
        return false;
      }
      if (!normalizedRootQuery) return true;

      const rootNoSpace = f.root.replace(/[\s-]+/g, "");
      if (
        f.root.includes(normalizedRootQuery) ||
        rootNoSpace.includes(plainArabicQuery) ||
        f.coreMeaningId.toLowerCase().includes(normalizedRootQuery)
      ) {
        return true;
      }

      return f.words.some(
        (w) =>
          w.arabic.includes(rootSearch.trim()) ||
          stripArabicHarakat(w.arabic).includes(plainArabicQuery) ||
          w.meaningId.toLowerCase().includes(normalizedRootQuery) ||
          w.transliteration.toLowerCase().includes(normalizedRootQuery)
      );
    });
  }, [families, selectedLetter, normalizedRootQuery, plainArabicQuery, rootSearch]);

  const isWordMatchingSearch = (w: RootWordItem) => {
    if (!normalizedRootQuery) return false;
    return (
      w.meaningId.toLowerCase().includes(normalizedRootQuery) ||
      w.transliteration.toLowerCase().includes(normalizedRootQuery) ||
      (plainArabicQuery.length > 0 &&
        stripArabicHarakat(w.arabic).includes(plainArabicQuery))
    );
  };

  const toggleExpandRoot = (root: string) => {
    setExpandedRoots((prev) => ({ ...prev, [root]: !prev[root] }));
  };

  const setAllExpanded = (open: boolean) => {
    const next: Record<string, boolean> = {};
    if (open) {
      filteredFamilies.forEach((f) => {
        next[f.root] = true;
      });
    }
    setExpandedRoots(next);
  };

  const startRootDrill = (root: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedRoots((prev) => ({ ...prev, [root]: true }));
    setDrillRoot(root);
    setDrillIdx(0);
    setDrillScore(0);
    setDrillFeedback(null);
    setDrillDone(false);
  };

  const handleDrillChoice = (chosenId: string, targetId: string, totalWords: number) => {
    if (drillFeedback) return;
    const ok = chosenId === targetId;
    setDrillFeedback(ok ? "correct" : "wrong");
    if (ok) setDrillScore((s) => s + 1);

    setTimeout(() => {
      setDrillFeedback(null);
      if (drillIdx + 1 >= totalWords) {
        setDrillDone(true);
      } else {
        setDrillIdx((i) => i + 1);
      }
    }, 650);
  };

  const handleSubmitQuiz = async () => {
    setQuizSubmitting(true);
    try {
      const res = await fetch("/api/skills/isytiqaq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: quizAnswers }),
      });
      const data = await res.json();
      if (res.ok) setQuizResult(data);
    } finally {
      setQuizSubmitting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const totalRootLinkedWords = useMemo(
    () => families.reduce((sum, f) => sum + f.words.length, 0),
    [families]
  );

  return (
    <div className="space-y-4">
      {/* Unified Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Kosakata &amp; Peta Akar Kata
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Telusuri {total || "1.000+"} mufradat lewat tabel kamus atau kelompok akar kata 3 huruf (Al-Isytiqaq).
          </p>
        </div>
        <HarakatToggle
          showHarakat={showHarakat}
          onToggle={() => setShowHarakat((v) => !v)}
        />
      </div>

      {/* Unified 3-Mode Segmented Bar */}
      <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 sm:gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => setActiveTab("tabel")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 sm:px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors min-w-0 ${
            activeTab === "tabel"
              ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Table2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
          <span className="truncate">
            <span className="sm:hidden">Tabel</span>
            <span className="hidden sm:inline">Tabel Kamus</span>
          </span>
          {total > 0 && (
            <span className="hidden sm:inline-block rounded-full bg-black/15 dark:bg-white/15 px-2 py-0.5 text-[11px]">
              {total}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("akar")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 sm:px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors min-w-0 ${
            activeTab === "akar"
              ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <GitBranch className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
          <span className="truncate">
            <span className="sm:hidden">Peta Akar</span>
            <span className="hidden sm:inline">Peta Akar Kata</span>
          </span>
          {families.length > 0 && (
            <span className="hidden sm:inline-block rounded-full bg-black/15 dark:bg-white/15 px-2 py-0.5 text-[11px]">
              {families.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("kuis")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 sm:px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors min-w-0 ${
            activeTab === "kuis"
              ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
          <span className="truncate">
            <span className="sm:hidden">Kuis</span>
            <span className="hidden sm:inline">Kuis Akar (+XP)</span>
          </span>
        </button>
      </div>

      {/* ====================================================
          MODE 1: TABEL KAMUS (SPREADSHEET + ROOT JUMP)
      ==================================================== */}
      {activeTab === "tabel" && (
        <div className="space-y-3">
          <div className="grid gap-2 grid-cols-2 lg:grid-cols-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
            <div className="relative col-span-2 lg:col-span-1">
              <Search className="h-3.5 w-3.5 text-[var(--text-secondary)] absolute left-3 top-3" />
              <Input
                value={q}
                onChange={(e) => {
                  setPage(1);
                  setQ(e.target.value);
                }}
                placeholder="Cari Arab, latin, arti, akar..."
                className="h-9 pl-8 text-xs sm:text-sm"
              />
            </div>

            <select
              value={levelId}
              onChange={(e) => {
                setPage(1);
                setLevelId(e.target.value);
              }}
              className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs sm:text-sm"
            >
              <option value="">Semua Level</option>
              {levels.map((l) => (
                <option key={l.id} value={l.id}>
                  Lv.{l.order} {l.nameLatin}
                </option>
              ))}
            </select>

            <select
              value={categoryId}
              onChange={(e) => {
                setPage(1);
                setCategoryId(e.target.value);
              }}
              className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs sm:text-sm"
            >
              <option value="">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameId}
                </option>
              ))}
            </select>

            <select
              value={mastery}
              onChange={(e) => {
                setPage(1);
                setMastery(e.target.value);
              }}
              className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs sm:text-sm"
            >
              <option value="">Semua Status</option>
              <option value="NEW">Baru</option>
              <option value="LEARNING">Dipelajari</option>
              <option value="REVIEWING">Muraja&apos;ah</option>
              <option value="MASTERED">Dikuasai</option>
            </select>

            <Button
              type="button"
              variant={favoriteOnly ? "primary" : "outline"}
              size="sm"
              className="h-9"
              onClick={() => {
                setPage(1);
                setFavoriteOnly((v) => !v);
              }}
            >
              <Heart className={`h-3.5 w-3.5 ${favoriteOnly ? "fill-current" : ""}`} />
              Favorit Saja
            </Button>
          </div>

          {tableLoading ? (
            <Skeleton className="h-80 w-full" />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Library className="h-6 w-6" />}
              title="Kosakata Tidak Ditemukan"
              description="Belum ada kosakata yang sesuai dengan pencarian atau filter Anda."
            />
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[11px] sm:text-xs font-semibold text-[var(--text-secondary)]">
                      <th className="w-9 px-2 py-2.5 border-r border-[var(--border-subtle)] text-center">
                        #
                      </th>
                      <th className="w-9 px-2 py-2.5 border-r border-[var(--border-subtle)] text-center">
                        🔊
                      </th>
                      <th className="px-3 py-2.5 border-r border-[var(--border-subtle)] text-right">
                        Arab
                      </th>
                      <th className="px-3 py-2.5 border-r border-[var(--border-subtle)]">
                        Arti
                      </th>
                      <th className="hidden sm:table-cell px-3 py-2.5 border-r border-[var(--border-subtle)] text-center">
                        Akar Kata
                      </th>
                      <th className="hidden md:table-cell px-3 py-2.5 border-r border-[var(--border-subtle)]">
                        Transliterasi
                      </th>
                      <th className="hidden lg:table-cell px-3 py-2.5 border-r border-[var(--border-subtle)]">
                        Jenis
                      </th>
                      <th className="hidden sm:table-cell px-3 py-2.5 border-r border-[var(--border-subtle)]">
                        Level
                      </th>
                      <th className="px-2.5 py-2.5 border-r border-[var(--border-subtle)]">
                        Status
                      </th>
                      <th className="w-9 px-2 py-2.5 text-center">♥</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {items.map((item, idx) => {
                      const rowNum = (page - 1) * PAGE_SIZE + idx + 1;
                      const status = item.userProgress?.status || "NEW";
                      const fav = item.userProgress?.isFavorite ?? false;
                      const posShort = (
                        PART_OF_SPEECH_LABELS[item.partOfSpeech] || item.partOfSpeech
                      ).split(" ")[0];

                      return (
                        <tr
                          key={item.id}
                          onClick={() => router.push(`/vocabulary/${item.id}`)}
                          className="cursor-pointer transition-colors hover:bg-[var(--brand-secondary-soft)]/50 even:bg-[var(--bg-page)]/40"
                        >
                          <td className="px-2 py-2 border-r border-[var(--border-subtle)] text-center text-[11px] text-[var(--text-secondary)] tabular-nums">
                            {rowNum}
                          </td>
                          <td className="px-1.5 py-2 border-r border-[var(--border-subtle)] text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakQuickArabic(item.arabic, item.audios?.[0]?.audioUrl);
                              }}
                              title="Dengar pelafalan"
                              aria-label="Dengar pelafalan"
                              className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] text-[var(--brand-primary)] cursor-pointer"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                          <td className="px-3 py-1.5 border-r border-[var(--border-subtle)] text-right whitespace-nowrap">
                            <ArabicText
                              size="sm"
                              showHarakat={showHarakat}
                              className="text-lg sm:text-xl text-[var(--brand-primary)] leading-normal"
                            >
                              {item.arabic}
                            </ArabicText>
                          </td>
                          <td className="px-3 py-2 border-r border-[var(--border-subtle)]">
                            <p className="font-medium leading-tight">{item.meaningId}</p>
                            <div className="sm:hidden flex flex-wrap items-center gap-1.5 mt-1">
                              <span className="text-[11px] text-[var(--text-secondary)]">
                                {item.transliteration} • {item.level.nameLatin}
                              </span>
                              {item.rootLetters && (
                                <button
                                  type="button"
                                  onClick={(e) => jumpToRootMap(item.rootLetters!, e)}
                                  className="inline-flex items-center gap-1 rounded-md border border-[var(--brand-primary)]/30 bg-[var(--brand-secondary-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--brand-primary)] cursor-pointer"
                                >
                                  <GitBranch className="h-2.5 w-2.5" />
                                  {item.rootLetters}
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="hidden sm:table-cell px-2.5 py-2 border-r border-[var(--border-subtle)] text-center whitespace-nowrap">
                            {item.rootLetters ? (
                              <button
                                type="button"
                                onClick={(e) => jumpToRootMap(item.rootLetters!, e)}
                                title={`Lihat semua kata turunan dari akar ${item.rootLetters}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--brand-primary)]/30 bg-[var(--brand-secondary-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--brand-primary)] hover:opacity-85 cursor-pointer"
                              >
                                <GitBranch className="h-3 w-3" />
                                <ArabicText size="sm" className="text-sm leading-none">
                                  {item.rootLetters}
                                </ArabicText>
                              </button>
                            ) : (
                              <span className="text-[11px] text-[var(--text-secondary)]/50">—</span>
                            )}
                          </td>
                          <td className="hidden md:table-cell px-3 py-2 border-r border-[var(--border-subtle)] text-[var(--text-secondary)]">
                            {item.transliteration}
                          </td>
                          <td className="hidden lg:table-cell px-3 py-2 border-r border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                            {posShort}
                          </td>
                          <td className="hidden sm:table-cell px-3 py-2 border-r border-[var(--border-subtle)] text-xs whitespace-nowrap">
                            {item.level.nameLatin}
                          </td>
                          <td className="px-2.5 py-2 border-r border-[var(--border-subtle)] whitespace-nowrap">
                            <Badge
                              variant={status === "MASTERED" ? "success" : "default"}
                              className="text-[10px] px-2 py-0"
                            >
                              {MASTERY_STATUS_LABELS[status] || status}
                            </Badge>
                          </td>
                          <td className="px-1.5 py-2 text-center">
                            <button
                              type="button"
                              onClick={(e) => toggleFavorite(item.id, e)}
                              aria-label="Tandai favorit"
                              className="p-1 rounded-md hover:bg-[var(--bg-muted)] text-[var(--text-secondary)] cursor-pointer"
                            >
                              <Heart
                                className={`h-3.5 w-3.5 ${
                                  fav ? "fill-red-500 text-red-500" : ""
                                }`}
                              />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-muted)]/50 px-3 py-2 text-xs">
                <span className="text-[var(--text-secondary)]">
                  Halaman {page} dari {totalPages} ({total} kata)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================
          MODE 2: PETA AKAR KATA (SIMPLIFIED GROUPED SHEET)
      ==================================================== */}
      {activeTab === "akar" && (
        <div className="space-y-3">
          {/* Step-by-step effortless search & alphabet index */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="h-4 w-4 text-[var(--text-secondary)] absolute left-3 top-2.5" />
                <Input
                  value={rootSearch}
                  onChange={(e) => setRootSearch(e.target.value)}
                  placeholder="Cari kata Indonesia, Latin, atau Arab (buku, guru, كتب)..."
                  className="h-9 pl-9 pr-8 text-xs sm:text-sm"
                />
                {rootSearch && (
                  <button
                    type="button"
                    onClick={() => setRootSearch("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-end gap-1.5 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs"
                  onClick={() => setAllExpanded(true)}
                >
                  Buka Semua
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 text-xs"
                  onClick={() => setAllExpanded(false)}
                >
                  Ringkas
                </Button>
              </div>
            </div>

            {/* Arabic First-Letter Quick Filter (wraps cleanly on mobile!) */}
            {availableLetters.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedLetter("ALL")}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    selectedLetter === "ALL"
                      ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
                      : "bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Semua ({families.length} akar • {totalRootLinkedWords} kata)
                </button>
                {availableLetters.map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    onClick={() =>
                      setSelectedLetter((prev) => (prev === letter ? "ALL" : letter))
                    }
                    className={`h-7 w-7 sm:w-8 rounded-lg text-sm font-bold cursor-pointer transition-colors flex items-center justify-center arabic-text ${
                      selectedLetter === letter
                        ? "bg-[var(--brand-primary)] text-white dark:text-[#111B17]"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[var(--brand-primary)]"
                    }`}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            )}
          </div>

          {rootsLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : filteredFamilies.length === 0 ? (
            <EmptyState
              icon={<GitBranch className="h-6 w-6" />}
              title="Akar Kata Tidak Ditemukan"
              description="Coba ketik kata dasar lain dalam bahasa Indonesia atau Arab."
            />
          ) : (
            <div className="space-y-2.5">
              {filteredFamilies.map((fam) => {
                // Auto-expand when user is actively searching so matching words appear immediately!
                const isOpen =
                  Boolean(normalizedRootQuery) || Boolean(expandedRoots[fam.root]);
                const learnedInFamily = fam.words.filter(
                  (w) => w.masteryStatus && w.masteryStatus !== "NEW"
                ).length;

                const isDrillingThis = drillRoot === fam.root;
                const currentDrillTarget = isDrillingThis
                  ? fam.words[drillIdx % fam.words.length]
                  : null;

                return (
                  <div
                    key={fam.root}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
                  >
                    {/* Accordion Header Row */}
                    <div
                      onClick={() => toggleExpandRoot(fam.root)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 sm:px-3.5 sm:py-3 cursor-pointer transition-colors ${
                        isOpen
                          ? "bg-[var(--brand-secondary-soft)]/60 border-b border-[var(--border-subtle)]"
                          : "hover:bg-[var(--bg-muted)]/60"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1 shrink-0">
                          <ArabicText
                            size="sm"
                            className="text-base sm:text-xl font-bold text-[var(--brand-primary)] leading-none"
                          >
                            {fam.root}
                          </ArabicText>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-semibold truncate">
                            {fam.coreMeaningId}
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)] truncate">
                            {fam.words.length} turunan • {learnedInFamily}/{fam.words.length} dipelajari
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {fam.words.length >= 2 && (
                          <Button
                            type="button"
                            size="sm"
                            variant={isDrillingThis ? "primary" : "outline"}
                            className="h-7 px-2 sm:px-2.5 text-[11px] sm:text-xs"
                            onClick={(e) =>
                              isDrillingThis
                                ? (e.stopPropagation(), setDrillRoot(null))
                                : startRootDrill(fam.root, e)
                            }
                          >
                            <Zap className="h-3 w-3 shrink-0" />
                            <span className="hidden sm:inline">
                              {isDrillingThis ? "Tutup Latihan" : "Latih Akar Ini"}
                            </span>
                            <span className="sm:hidden">
                              {isDrillingThis ? "Tutup" : "Latih"}
                            </span>
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Inline Quick Drill for This Specific Root */}
                    {isOpen && isDrillingThis && (
                      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
                        {drillDone ? (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--success)]">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>
                                Latihan Akar {fam.root} Selesai! Skor: {drillScore}/{fam.words.length}
                              </span>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={(e) => startRootDrill(fam.root, e)}
                              >
                                Ulangi
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs"
                                onClick={() => setDrillRoot(null)}
                              >
                                Selesai
                              </Button>
                            </div>
                          </div>
                        ) : (
                          currentDrillTarget && (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                                <span>
                                  Latihan Cepat ({drillIdx + 1}/{fam.words.length}) — Ketuk kata Arab yang sesuai:
                                </span>
                                <span className="font-semibold text-[var(--brand-primary)]">
                                  Benar: {drillScore}
                                </span>
                              </div>
                              <p className="text-sm sm:text-base font-bold">
                                Manakah kata turunan yang berarti:{" "}
                                <span className="text-[var(--brand-primary)] underline">
                                  &ldquo;{currentDrillTarget.meaningId}&rdquo;
                                </span>
                                ?
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {fam.words.map((choice) => {
                                  const isTarget = choice.id === currentDrillTarget.id;
                                  let feedbackClass =
                                    "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]";
                                  if (drillFeedback && isTarget) {
                                    feedbackClass =
                                      "border-emerald-500 bg-emerald-500/15 text-[var(--success)]";
                                  } else if (drillFeedback === "wrong" && !isTarget) {
                                    feedbackClass = "opacity-50 border-[var(--border-subtle)]";
                                  }

                                  return (
                                    <button
                                      key={choice.id}
                                      type="button"
                                      onClick={() =>
                                        handleDrillChoice(
                                          choice.id,
                                          currentDrillTarget.id,
                                          fam.words.length
                                        )
                                      }
                                      className={`rounded-xl border px-3.5 py-2 cursor-pointer transition-all ${feedbackClass}`}
                                    >
                                      <ArabicText size="sm" showHarakat={showHarakat} className="text-xl">
                                        {choice.arabic}
                                      </ArabicText>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {/* Compact Excel-style Sub-Table of Derived Words */}
                    {isOpen && (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-xs sm:text-sm">
                          <tbody className="divide-y divide-[var(--border-subtle)]">
                            {fam.words.map((w) => {
                              const matched = isWordMatchingSearch(w);
                              const status = w.masteryStatus || "NEW";
                              const posLabel =
                                PART_OF_SPEECH_LABELS[w.partOfSpeech] || w.partOfSpeech;

                              return (
                                <tr
                                  key={w.id}
                                  onClick={() => router.push(`/vocabulary/${w.id}`)}
                                  className={`cursor-pointer transition-colors ${
                                    matched
                                      ? "bg-[var(--brand-secondary-soft)]"
                                      : "hover:bg-[var(--bg-muted)]/60"
                                  }`}
                                >
                                  <td className="w-10 px-2 py-2 border-r border-[var(--border-subtle)] text-center">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        speakQuickArabic(w.arabic, w.audioUrl);
                                      }}
                                      title="Dengar pelafalan"
                                      aria-label="Dengar pelafalan"
                                      className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] text-[var(--brand-primary)] cursor-pointer"
                                    >
                                      <Volume2 className="h-3.5 w-3.5" />
                                    </button>
                                  </td>
                                  <td className="w-32 sm:w-40 px-3 py-1.5 border-r border-[var(--border-subtle)] text-right whitespace-nowrap">
                                    <ArabicText
                                      size="sm"
                                      showHarakat={showHarakat}
                                      className="text-lg sm:text-xl text-[var(--brand-primary)] leading-normal"
                                    >
                                      {w.arabic}
                                    </ArabicText>
                                  </td>
                                  <td className="px-3 py-2 border-r border-[var(--border-subtle)]">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{w.meaningId}</span>
                                      {matched && (
                                        <Badge variant="accent" className="text-[10px] px-1.5 py-0">
                                          Cocok
                                        </Badge>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-[var(--text-secondary)]">
                                      {w.transliteration}
                                      <span className="sm:hidden"> • {posLabel.split(" ")[0]}</span>
                                    </p>
                                  </td>
                                  <td className="hidden sm:table-cell px-3 py-2 border-r border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] whitespace-nowrap">
                                    {posLabel}
                                  </td>
                                  <td className="hidden md:table-cell px-3 py-2 border-r border-[var(--border-subtle)] text-xs whitespace-nowrap">
                                    {w.levelName || "—"}
                                  </td>
                                  <td className="w-24 px-2.5 py-2 border-r border-[var(--border-subtle)] whitespace-nowrap">
                                    <Badge
                                      variant={status === "MASTERED" ? "success" : "default"}
                                      className="text-[10px] px-2 py-0"
                                    >
                                      {MASTERY_STATUS_LABELS[status] || status}
                                    </Badge>
                                  </td>
                                  <td className="w-9 px-2 py-2 text-center">
                                    <button
                                      type="button"
                                      onClick={(e) => toggleFavorite(w.id, e)}
                                      aria-label="Tandai favorit"
                                      className="p-1 rounded-md hover:bg-[var(--bg-muted)] text-[var(--text-secondary)] cursor-pointer"
                                    >
                                      <Heart
                                        className={`h-3.5 w-3.5 ${
                                          w.isFavorite ? "fill-red-500 text-red-500" : ""
                                        }`}
                                      />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ====================================================
          MODE 3: KUIS AKAR KATA (+XP)
      ==================================================== */}
      {activeTab === "kuis" && (
        <Card>
          <CardHeader>
            <CardTitle>Kuis Penguasaan Akar Kata (Al-Isytiqaq)</CardTitle>
            <CardDescription>
              Hubungkan kosakata Arab dengan akar 3 huruf dan saudara katanya untuk memperoleh XP keterampilan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {rootsLoading ? (
              <Skeleton className="h-60 w-full" />
            ) : questions.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                Soal kuis akar kata belum tersedia.
              </p>
            ) : (
              <>
                {questions.map((qz, idx) => {
                  const resRow = quizResult?.results.find((r) => r.questionId === qz.id);
                  return (
                    <div
                      key={qz.id}
                      className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium">
                          {idx + 1}. {qz.prompt}
                        </p>
                        <ArabicText
                          size="md"
                          showHarakat={showHarakat}
                          className="text-[var(--brand-primary)]"
                        >
                          {qz.arabicWord}
                        </ArabicText>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        {qz.options.map((opt) => {
                          const chosen = quizAnswers[qz.id] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={Boolean(quizResult)}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [qz.id]: opt.id }))
                              }
                              className={`text-left rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                                chosen
                                  ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)]"
                                  : "border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                              }`}
                            >
                              <span className="text-xs sm:text-sm">{opt.text}</span>
                              {opt.arabicText && (
                                <ArabicText
                                  size="sm"
                                  showHarakat={showHarakat}
                                  className="text-lg shrink-0"
                                >
                                  {opt.arabicText}
                                </ArabicText>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {resRow && (
                        <p
                          className={`text-xs ${
                            resRow.isCorrect
                              ? "text-[var(--success)]"
                              : "text-[var(--danger)]"
                          }`}
                        >
                          {resRow.isCorrect ? "✓ Benar — " : "✗ Kurang tepat — "}
                          {resRow.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}

                {!quizResult ? (
                  <Button
                    onClick={handleSubmitQuiz}
                    isLoading={quizSubmitting}
                    disabled={Object.keys(quizAnswers).length < questions.length}
                  >
                    Periksa Jawaban Kuis Akar
                  </Button>
                ) : (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[var(--success)]">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="font-semibold text-sm">
                        Skor: {Math.round(quizResult.score)}% ({quizResult.correctCount}/{quizResult.total} benar)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {quizResult.xpEarned > 0 && (
                        <Badge variant="accent">+{quizResult.xpEarned} XP</Badge>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizResult(null);
                        }}
                      >
                        Coba Lagi
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function VocabularyKeyedWrapper() {
  const searchParams = useSearchParams();
  const navKey = `${searchParams.get("tab") ?? ""}-${searchParams.get("root") ?? ""}`;
  return <VocabularyUnifiedContent key={navKey} />;
}

export default function VocabularyPage() {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full" />}>
      <VocabularyKeyedWrapper />
    </Suspense>
  );
}
