import type { PlacementSkill } from "@prisma/client";
import { LEARNING_LEVELS, PLACEMENT_WEIGHTS } from "@/lib/constants";

export interface PlacementQuestionScoreInput {
  id: string;
  skill: PlacementSkill;
  correctKey: string;
  difficulty: number;
}

export interface PlacementAnswerInput {
  questionId: string;
  selectedKey: string;
  timeSpentMs?: number;
}

export interface PlacementWeights {
  vocabWeight: number;
  sentenceWeight: number;
  readingWeight: number;
  listeningWeight: number;
}

export interface PlacementScoreResult {
  vocabScore: number;
  sentenceScore: number;
  readingScore: number;
  listeningScore: number;
  totalScore: number;
  assignedLevelCode: string;
  gradedAnswers: Array<{
    questionId: string;
    selectedKey: string;
    isCorrect: boolean;
    timeSpentMs: number;
  }>;
}

export function determineLevelCode(totalScore: number): string {
  const clamped = Math.max(0, Math.min(100, Math.round(totalScore)));
  for (const level of LEARNING_LEVELS) {
    if (clamped >= level.minScore && clamped <= level.maxScore) {
      return level.code;
    }
  }
  return "MUBTADI";
}

export function calculatePlacementScores(
  questions: PlacementQuestionScoreInput[],
  answers: PlacementAnswerInput[],
  weights: PlacementWeights = {
    vocabWeight: PLACEMENT_WEIGHTS.VOCABULARY,
    sentenceWeight: PLACEMENT_WEIGHTS.SENTENCE_COMPREHENSION,
    readingWeight: PLACEMENT_WEIGHTS.READING,
    listeningWeight: PLACEMENT_WEIGHTS.LISTENING,
  }
): PlacementScoreResult {
  const answerMap = new Map(answers.map((a) => [a.questionId, a]));

  const buckets: Record<PlacementSkill, { earned: number; possible: number }> = {
    VOCABULARY: { earned: 0, possible: 0 },
    SENTENCE_COMPREHENSION: { earned: 0, possible: 0 },
    READING: { earned: 0, possible: 0 },
    LISTENING: { earned: 0, possible: 0 },
  };

  const gradedAnswers: PlacementScoreResult["gradedAnswers"] = [];

  for (const q of questions) {
    const ans = answerMap.get(q.id);
    const weight = Math.max(1, q.difficulty);
    const isCorrect = Boolean(ans && ans.selectedKey === q.correctKey);

    buckets[q.skill].possible += weight;
    if (isCorrect) {
      buckets[q.skill].earned += weight;
    }

    if (ans) {
      gradedAnswers.push({
        questionId: q.id,
        selectedKey: ans.selectedKey,
        isCorrect,
        timeSpentMs: Math.max(0, ans.timeSpentMs ?? 0),
      });
    }
  }

  const pct = (skill: PlacementSkill) => {
    const b = buckets[skill];
    if (b.possible === 0) return 0;
    return Number(((b.earned / b.possible) * 100).toFixed(2));
  };

  const vocabScore = pct("VOCABULARY");
  const sentenceScore = pct("SENTENCE_COMPREHENSION");
  const readingScore = pct("READING");
  const listeningScore = pct("LISTENING");

  const weightSum =
    weights.vocabWeight +
    weights.sentenceWeight +
    weights.readingWeight +
    weights.listeningWeight;

  const normalizedTotal =
    weightSum > 0
      ? (vocabScore * weights.vocabWeight +
          sentenceScore * weights.sentenceWeight +
          readingScore * weights.readingWeight +
          listeningScore * weights.listeningWeight) /
        weightSum
      : 0;

  const totalScore = Number(normalizedTotal.toFixed(2));
  const assignedLevelCode = determineLevelCode(totalScore);

  return {
    vocabScore,
    sentenceScore,
    readingScore,
    listeningScore,
    totalScore,
    assignedLevelCode,
    gradedAnswers,
  };
}
