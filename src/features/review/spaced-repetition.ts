import type { MasteryStatus, ReviewRating } from "@prisma/client";

const INITIAL_INTERVALS = [1, 2, 4, 8, 15, 30];

export interface SpacedRepetitionState {
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
}

export interface NextSpacedRepetitionResult extends SpacedRepetitionState {
  dueDate: Date;
  nextMasteryStatus: MasteryStatus;
}

/**
 * Adaptive Spaced Repetition algorithm for LISAN Muraja'ah.
 * - Initial intervals: 1 -> 2 -> 4 -> 8 -> 15 -> 30 days
 * - WRONG: reset repetitions to 0, schedule sooner (1 day), increment lapses
 * - HARD: grow interval slowly (1.2x), slight easeFactor decrease
 * - GOOD: follow progressive intervals then easeFactor multiplier
 * - EASY: grow interval further (1.3x bonus), slight easeFactor increase
 */
export function calculateNextReview(
  current: SpacedRepetitionState,
  rating: ReviewRating,
  now: Date = new Date()
): NextSpacedRepetitionResult {
  let { intervalDays, easeFactor, repetitions, lapses } = current;

  if (rating === "WRONG") {
    repetitions = 0;
    intervalDays = 1;
    lapses += 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else if (rating === "HARD") {
    repetitions = Math.max(1, repetitions);
    intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    easeFactor = Math.max(1.3, Number((easeFactor - 0.1).toFixed(2)));
  } else if (rating === "GOOD") {
    if (repetitions < INITIAL_INTERVALS.length) {
      intervalDays = INITIAL_INTERVALS[repetitions];
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  } else if (rating === "EASY") {
    const base =
      repetitions < INITIAL_INTERVALS.length
        ? INITIAL_INTERVALS[repetitions]
        : Math.round(intervalDays * easeFactor);
    intervalDays = Math.max(2, Math.round(base * 1.3));
    repetitions += 1;
    easeFactor = Math.min(3.0, Number((easeFactor + 0.15).toFixed(2)));
  }

  const dueDate = new Date(now);
  dueDate.setUTCDate(dueDate.getUTCDate() + intervalDays);

  let nextMasteryStatus: MasteryStatus = "REVIEWING";
  if (rating === "WRONG" || repetitions <= 1) {
    nextMasteryStatus = "LEARNING";
  } else if (repetitions >= 4 && intervalDays >= 15) {
    nextMasteryStatus = "MASTERED";
  }

  return {
    intervalDays,
    easeFactor,
    repetitions,
    lapses,
    dueDate,
    nextMasteryStatus,
  };
}

export interface ReviewPriorityCandidate {
  id: string;
  dueDate: Date;
  lapses: number;
  wrongCount: number;
  masteryScore: number; // recognitionScore + activeRecallScore (0..200)
}

/**
 * Prioritize overdue/difficult words without overwhelming the learner:
 * 1. Frequently wrong (wrongCount + lapses)
 * 2. Most overdue
 * 3. Lowest mastery score
 */
export function prioritizeReviewQueue<T extends ReviewPriorityCandidate>(
  items: T[],
  now: Date = new Date(),
  maxBatchSize = 20
): T[] {
  const nowMs = now.getTime();

  return [...items]
    .sort((a, b) => {
      const errA = a.wrongCount + a.lapses * 2;
      const errB = b.wrongCount + b.lapses * 2;
      if (errB !== errA) return errB - errA;

      const overdueA = Math.max(0, nowMs - a.dueDate.getTime());
      const overdueB = Math.max(0, nowMs - b.dueDate.getTime());
      if (overdueB !== overdueA) return overdueB - overdueA;

      return a.masteryScore - b.masteryScore;
    })
    .slice(0, maxBatchSize);
}
