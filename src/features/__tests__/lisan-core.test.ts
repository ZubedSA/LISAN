import { describe, expect, it } from "vitest";
import {
  calculatePlacementScores,
  determineLevelCode,
} from "@/features/placement/scoring";
import {
  calculateNextReview,
  prioritizeReviewQueue,
} from "@/features/review/spaced-repetition";
import {
  checkAnswerCorrect,
  generateEvaluationQuestions,
} from "@/features/challenge/evaluation";
import { computeNextStreak } from "@/features/statistics/xp-service";
import {
  ARABIC_ROOT_CATALOG,
  generateRootQuizQuestions,
} from "@/features/roots/root-families";
import {
  shuffleTokensDeterministic,
  tokenizeArabicSentence,
  verifyAssembledSentence,
} from "@/features/tarkib/sentence-builder";
import { stripArabicHarakat } from "@/lib/utils";
import { validateAudioUpload } from "@/lib/s3";
import { VOCAB_PART_1 } from "../../../prisma/data/vocab-part1";
import { VOCAB_PART_2 } from "../../../prisma/data/vocab-part2";
import { VOCAB_PART_3 } from "../../../prisma/data/vocab-part3";
import { VOCAB_PART_4 } from "../../../prisma/data/vocab-part4";
import { VOCAB_PART_5 } from "../../../prisma/data/vocab-part5";
import { VOCAB_PART_6 } from "../../../prisma/data/vocab-part6";
import { VOCAB_PART_7 } from "../../../prisma/data/vocab-part7";

describe("Placement Test Scoring", () => {
  it("computes weighted 4-skill scores and assigns the right level", () => {
    const questions = [
      { id: "q1", skill: "VOCABULARY" as const, correctKey: "a", difficulty: 1 },
      { id: "q2", skill: "SENTENCE_COMPREHENSION" as const, correctKey: "b", difficulty: 1 },
      { id: "q3", skill: "READING" as const, correctKey: "c", difficulty: 1 },
      { id: "q4", skill: "LISTENING" as const, correctKey: "d", difficulty: 1 },
    ];

    const result = calculatePlacementScores(questions, [
      { questionId: "q1", selectedKey: "a" },
      { questionId: "q2", selectedKey: "b" },
      { questionId: "q3", selectedKey: "x" },
      { questionId: "q4", selectedKey: "d" },
    ]);

    expect(result.vocabScore).toBe(100);
    expect(result.sentenceScore).toBe(100);
    expect(result.readingScore).toBe(0);
    expect(result.listeningScore).toBe(100);
    expect(result.totalScore).toBe(80);
    expect(result.assignedLevelCode).toBe("MUTAQADDIM");
  });

  it("maps boundary scores to the 5 levels accurately", () => {
    expect(determineLevelCode(0)).toBe("MUBTADI");
    expect(determineLevelCode(29)).toBe("MUBTADI");
    expect(determineLevelCode(30)).toBe("ASASI");
    expect(determineLevelCode(55)).toBe("MUTAWASSITH");
    expect(determineLevelCode(75)).toBe("MUTAQADDIM");
    expect(determineLevelCode(95)).toBe("MUMTAZ");
  });
});

describe("Muraja'ah Spaced Repetition", () => {
  it("follows progressive intervals on GOOD and resets on WRONG", () => {
    const baseNow = new Date("2026-01-01T00:00:00Z");
    const step1 = calculateNextReview(
      { intervalDays: 1, easeFactor: 2.5, repetitions: 0, lapses: 0 },
      "GOOD",
      baseNow
    );
    expect(step1.intervalDays).toBe(1);
    expect(step1.repetitions).toBe(1);

    const step2 = calculateNextReview(
      { intervalDays: 1, easeFactor: 2.5, repetitions: 1, lapses: 0 },
      "GOOD",
      baseNow
    );
    expect(step2.intervalDays).toBe(2);

    const step3 = calculateNextReview(
      { intervalDays: 2, easeFactor: 2.5, repetitions: 2, lapses: 0 },
      "GOOD",
      baseNow
    );
    expect(step3.intervalDays).toBe(4);

    const wrong = calculateNextReview(
      { intervalDays: 8, easeFactor: 2.5, repetitions: 3, lapses: 0 },
      "WRONG",
      baseNow
    );
    expect(wrong.intervalDays).toBe(1);
    expect(wrong.repetitions).toBe(0);
    expect(wrong.lapses).toBe(1);
  });

  it("prioritizes frequently wrong and overdue items first", () => {
    const now = new Date("2026-01-10T00:00:00Z");
    const queue = prioritizeReviewQueue(
      [
        {
          id: "easy-due",
          dueDate: new Date("2026-01-09T00:00:00Z"),
          lapses: 0,
          wrongCount: 0,
          masteryScore: 120,
        },
        {
          id: "hard-word",
          dueDate: new Date("2026-01-09T00:00:00Z"),
          lapses: 3,
          wrongCount: 4,
          masteryScore: 20,
        },
      ],
      now,
      20
    );

    expect(queue[0].id).toBe("hard-word");
  });
});

describe("Daily Evaluation & Utilities", () => {
  it("generates mixed evaluation questions and checks active recall", () => {
    const words = [
      { id: "w1", arabic: "كِتَابٌ", transliteration: "kitabun", meaningId: "Buku" },
      { id: "w2", arabic: "قَلَمٌ", transliteration: "qalamun", meaningId: "Pena" },
      { id: "w3", arabic: "بَيْتٌ", transliteration: "baytun", meaningId: "Rumah" },
      { id: "w4", arabic: "مَاءٌ", transliteration: "ma'un", meaningId: "Air" },
      { id: "w5", arabic: "أَبٌ", transliteration: "abun", meaningId: "Ayah" },
    ];
    const qs = generateEvaluationQuestions(words, words);
    expect(qs).toHaveLength(5);
    expect(checkAnswerCorrect("ACTIVE_RECALL", "ayah", "Ayah")).toBe(true);
    expect(checkAnswerCorrect("ACTIVE_RECALL", "ibu", "Ayah")).toBe(false);
  });

  it("computes consecutive and broken streaks accurately", () => {
    expect(computeNextStreak(3, 5, "2026-05-10", "2026-05-11")).toEqual({
      nextStreak: 4,
      nextLongest: 5,
      isNewActiveDay: true,
    });
    expect(computeNextStreak(3, 5, "2026-05-08", "2026-05-11")).toEqual({
      nextStreak: 1,
      nextLongest: 5,
      isNewActiveDay: true,
    });
    expect(computeNextStreak(3, 5, "2026-05-11", "2026-05-11")).toEqual({
      nextStreak: 3,
      nextLongest: 5,
      isNewActiveDay: false,
    });
  });

  it("strips Arabic harakat for search/gundul mode and validates audio uploads", () => {
    expect(stripArabicHarakat("مَدْرَسَةٌ")).toBe("مدرسة");
    expect(stripArabicHarakat("أُرِيدُ أَنْ أَشْرَبَ الْمَاءَ")).toBe("أريد أن أشرب الماء");
    expect(validateAudioUpload("audio/mpeg", 1024).valid).toBe(true);
    expect(validateAudioUpload("text/plain", 1024).valid).toBe(false);
    expect(validateAudioUpload("audio/mpeg", 20 * 1024 * 1024).valid).toBe(false);
  });
});

describe("Methods 1-5: Al-Isytiqaq, Tarkib & 1000+ Vocabulary Dataset", () => {
  it("contains over 1,000 unique high-frequency Arabic vocabulary items", () => {
    const all = [
      ...VOCAB_PART_1,
      ...VOCAB_PART_2,
      ...VOCAB_PART_3,
      ...VOCAB_PART_4,
      ...VOCAB_PART_5,
      ...VOCAB_PART_6,
      ...VOCAB_PART_7,
    ];
    const uniqueArabic = new Set(all.map((v) => v.arabic));
    expect(uniqueArabic.size).toBeGreaterThanOrEqual(1000);
  });

  it("generates valid Al-Isytiqaq root-family quiz questions", () => {
    expect(ARABIC_ROOT_CATALOG.length).toBeGreaterThanOrEqual(25);

    const mockFamilies = [
      {
        root: "ك - ت - ب",
        firstLetter: "ك",
        coreMeaningId: "Menulis",
        words: [
          { id: "1", arabic: "كِتَابٌ", transliteration: "kitabun", meaningId: "Buku", partOfSpeech: "ISM" },
          { id: "2", arabic: "مَكْتَبَةٌ", transliteration: "maktabatun", meaningId: "Perpustakaan", partOfSpeech: "ISM" },
        ],
      },
      {
        root: "ع - ل - م",
        firstLetter: "ع",
        coreMeaningId: "Ilmu",
        words: [
          { id: "3", arabic: "عِلْمٌ", transliteration: "ilmun", meaningId: "Ilmu", partOfSpeech: "ISM" },
          { id: "4", arabic: "مُعَلِّمٌ", transliteration: "muallimun", meaningId: "Guru", partOfSpeech: "ISM" },
        ],
      },
      {
        root: "د - ر - س",
        firstLetter: "د",
        coreMeaningId: "Belajar",
        words: [
          { id: "5", arabic: "دَرْسٌ", transliteration: "darsun", meaningId: "Pelajaran", partOfSpeech: "ISM" },
          { id: "6", arabic: "مَدْرَسَةٌ", transliteration: "madrasatun", meaningId: "Sekolah", partOfSpeech: "ISM" },
        ],
      },
      {
        root: "س - ل - م",
        firstLetter: "س",
        coreMeaningId: "Damai",
        words: [
          { id: "7", arabic: "سَلَامٌ", transliteration: "salamun", meaningId: "Salam", partOfSpeech: "ISM" },
          { id: "8", arabic: "إِسْلَامٌ", transliteration: "islamun", meaningId: "Islam", partOfSpeech: "ISM" },
        ],
      },
    ];

    const qs = generateRootQuizQuestions(mockFamilies, 4);
    expect(qs).toHaveLength(4);
    expect(qs[0].options).toHaveLength(4);
  });

  it("tokenizes, shuffles deterministically, and verifies Tarkib sentences", () => {
    const target = "أُرِيدُ أَنْ أَشْرَبَ الْمَاءَ.";
    const tokens = tokenizeArabicSentence(target);
    expect(tokens).toEqual(["أُرِيدُ", "أَنْ", "أَشْرَبَ", "الْمَاءَ"]);

    const scrambled = shuffleTokensDeterministic(tokens, "seed-1");
    expect(scrambled).toHaveLength(4);
    expect(scrambled).not.toEqual(tokens);

    expect(verifyAssembledSentence(tokens, target)).toBe(true);
    expect(verifyAssembledSentence(scrambled, target)).toBe(false);
  });
});
