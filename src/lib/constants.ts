export const LEARNING_LEVELS = [
  {
    code: "MUBTADI",
    order: 1,
    nameArabic: "مُبْتَدِئٌ",
    nameLatin: "Mubtadi'",
    nameId: "Pemula",
    description: "Mengenal huruf, harakat, salam, dan kosakata dasar sehari-hari.",
    minScore: 0,
    maxScore: 29,
  },
  {
    code: "ASASI",
    order: 2,
    nameArabic: "أَسَاسِيٌّ",
    nameLatin: "Asasi",
    nameId: "Dasar",
    description: "Memahami pola kalimat sederhana, kata kerja dasar, dan percakapan ringan.",
    minScore: 30,
    maxScore: 49,
  },
  {
    code: "MUTAWASSITH",
    order: 3,
    nameArabic: "مُتَوَسِّطٌ",
    nameLatin: "Mutawassith",
    nameId: "Menengah",
    description: "Mampu membaca teks pendek berharakat dan memahami dialog tematik.",
    minScore: 50,
    maxScore: 69,
  },
  {
    code: "MUTAQADDIM",
    order: 4,
    nameArabic: "مُتَقَدِّمٌ",
    nameLatin: "Mutaqaddim",
    nameId: "Lanjutan",
    description: "Menguasai struktur kalimat kompleks, idiom, dan bacaan tingkat lanjut.",
    minScore: 70,
    maxScore: 84,
  },
  {
    code: "MUMTAZ",
    order: 5,
    nameArabic: "مُمْتَازٌ",
    nameLatin: "Mumtaz",
    nameId: "Mahir",
    description: "Kemampuan berbahasa Arab komprehensif untuk teks klasik dan modern.",
    minScore: 85,
    maxScore: 100,
  },
] as const;

export const XP_REWARDS = {
  NEW_WORD: 5,
  QUIZ_CORRECT: 2,
  DAILY_CHALLENGE_COMPLETE: 20,
  MURAJAAH_COMPLETE: 10,
  SKILL_MODULE_COMPLETE: 10,
} as const;

export const PLACEMENT_WEIGHTS = {
  VOCABULARY: 0.3,
  SENTENCE_COMPREHENSION: 0.25,
  READING: 0.2,
  LISTENING: 0.25,
} as const;

export const PART_OF_SPEECH_LABELS: Record<string, string> = {
  ISM: "Ism (Kata Benda)",
  FIIL: "Fi'il (Kata Kerja)",
  HARF: "Harf (Kata Tugas)",
  SIFAH: "Shifah (Kata Sifat)",
  DHARF: "Dharf (Kata Keterangan)",
  DHAMIR: "Dhamir (Kata Ganti)",
  OTHER: "Lainnya",
};

export const MASTERY_STATUS_LABELS: Record<string, string> = {
  NEW: "Baru",
  LEARNING: "Sedang Dipelajari",
  REVIEWING: "Muraja'ah",
  MASTERED: "Dikuasai",
};
