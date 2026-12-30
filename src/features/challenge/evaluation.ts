import type { QuizQuestionType } from "@prisma/client";

export interface ChallengeVocabForEval {
  id: string;
  arabic: string;
  transliteration: string;
  meaningId: string;
  audioUrl?: string | null;
  exampleArabic?: string | null;
  exampleTranslation?: string | null;
}

export interface GeneratedEvaluationQuestion {
  id: string;
  vocabularyId: string;
  type: QuizQuestionType;
  prompt: string;
  arabicPrompt?: string;
  audioUrl?: string | null;
  options?: Array<{ id: string; text: string; arabicText?: string }>;
  correctAnswer: string;
}

const QUESTION_TYPES: QuizQuestionType[] = [
  "ARABIC_TO_MEANING",
  "MEANING_TO_ARABIC",
  "AUDIO_TO_WORD",
  "FILL_BLANK",
  "ACTIVE_RECALL",
];

function pickDistractors<T extends { id: string }>(
  pool: T[],
  excludeId: string,
  count: number
): T[] {
  const others = pool.filter((item) => item.id !== excludeId);
  return others.slice(0, count);
}

/**
 * Generates mixed-type evaluation questions for a set of daily challenge words.
 * Separates passive recognition (ARABIC_TO_MEANING, AUDIO_TO_WORD) from active recall
 * (MEANING_TO_ARABIC, FILL_BLANK, ACTIVE_RECALL).
 */
export function generateEvaluationQuestions(
  words: ChallengeVocabForEval[],
  distractorPool: ChallengeVocabForEval[]
): GeneratedEvaluationQuestion[] {
  const pool = distractorPool.length >= 4 ? distractorPool : words;

  return words.map((word, idx) => {
    const type = QUESTION_TYPES[idx % QUESTION_TYPES.length];
    const distractors = pickDistractors(pool, word.id, 3);

    if (type === "ARABIC_TO_MEANING") {
      const options = [
        { id: word.id, text: word.meaningId },
        ...distractors.map((d) => ({ id: d.id, text: d.meaningId })),
      ].sort((a, b) => a.text.localeCompare(b.text));

      return {
        id: `eval-${word.id}-a2m`,
        vocabularyId: word.id,
        type,
        prompt: "Pilih arti bahasa Indonesia yang tepat untuk kata berikut:",
        arabicPrompt: word.arabic,
        options,
        correctAnswer: word.id,
      };
    }

    if (type === "MEANING_TO_ARABIC") {
      const options = [
        { id: word.id, text: word.transliteration, arabicText: word.arabic },
        ...distractors.map((d) => ({
          id: d.id,
          text: d.transliteration,
          arabicText: d.arabic,
        })),
      ].sort((a, b) => a.text.localeCompare(b.text));

      return {
        id: `eval-${word.id}-m2a`,
        vocabularyId: word.id,
        type,
        prompt: `Pilih kata Arab yang berarti "${word.meaningId}":`,
        options,
        correctAnswer: word.id,
      };
    }

    if (type === "AUDIO_TO_WORD") {
      const options = [
        { id: word.id, text: word.meaningId, arabicText: word.arabic },
        ...distractors.map((d) => ({
          id: d.id,
          text: d.meaningId,
          arabicText: d.arabic,
        })),
      ].sort((a, b) => a.text.localeCompare(b.text));

      return {
        id: `eval-${word.id}-aud`,
        vocabularyId: word.id,
        type,
        prompt: "Dengarkan audio dan pilih kosakata yang sesuai:",
        arabicPrompt: word.arabic,
        audioUrl: word.audioUrl,
        options,
        correctAnswer: word.id,
      };
    }

    if (type === "FILL_BLANK" && word.exampleArabic) {
      const blanked = word.exampleArabic.replace(word.arabic, "______");
      const options = [
        { id: word.id, text: word.transliteration, arabicText: word.arabic },
        ...distractors.map((d) => ({
          id: d.id,
          text: d.transliteration,
          arabicText: d.arabic,
        })),
      ].sort((a, b) => a.text.localeCompare(b.text));

      return {
        id: `eval-${word.id}-fill`,
        vocabularyId: word.id,
        type,
        prompt: `Lengkapi kalimat berikut (${word.exampleTranslation || word.meaningId}):`,
        arabicPrompt: blanked,
        options,
        correctAnswer: word.id,
      };
    }

    // ACTIVE_RECALL
    return {
      id: `eval-${word.id}-recall`,
      vocabularyId: word.id,
      type: "ACTIVE_RECALL",
      prompt: `Tuliskan arti bahasa Indonesia dari kata berikut tanpa bantuan pilihan:`,
      arabicPrompt: word.arabic,
      correctAnswer: word.meaningId,
    };
  });
}

export function isPassiveRecognitionType(type: QuizQuestionType): boolean {
  return type === "ARABIC_TO_MEANING" || type === "AUDIO_TO_WORD";
}

export function checkAnswerCorrect(
  type: QuizQuestionType,
  userAnswer: string,
  correctAnswer: string
): boolean {
  const normUser = userAnswer.trim().toLowerCase();
  const normCorrect = correctAnswer.trim().toLowerCase();

  if (type === "ACTIVE_RECALL") {
    if (!normUser) return false;
    // Allow matching any comma/slash separated synonym in meaningId
    const validMeanings = normCorrect
      .split(/[,/;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    return validMeanings.some((m) => m === normUser || normUser.includes(m) || m.includes(normUser));
  }

  return normUser === normCorrect;
}
