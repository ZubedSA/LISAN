import { stripArabicHarakat } from "@/lib/utils";

export interface SentencePatternExample {
  arabic: string;
  transliteration: string;
  meaningId: string;
  tokens?: string[];
}

/**
 * Splits an Arabic sentence into clean word tokens (removing trailing punctuation for word chips).
 */
export function tokenizeArabicSentence(sentence: string): string[] {
  return sentence
    .replace(/[.،؟!?,;]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Deterministic shuffle based on a string seed so server/client or re-renders don't flicker,
 * while guaranteeing the order differs from the original when length >= 2.
 */
export function shuffleTokensDeterministic(tokens: string[], seedStr: string): string[] {
  if (tokens.length <= 1) return [...tokens];

  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
  }

  const copy = tokens.map((token, idx) => ({
    token,
    idx,
    weight: Math.abs(Math.sin(hash + idx * 97.13)),
  }));

  copy.sort((a, b) => a.weight - b.weight);
  const result = copy.map((c) => c.token);

  // Ensure it's not accidentally identical to original order
  if (result.every((tok, idx) => tok === tokens[idx])) {
    const first = result.shift()!;
    result.push(first);
  }

  return result;
}

export function normalizeArabicSentence(text: string): string {
  return stripArabicHarakat(
    text
      .replace(/[.،؟!?,;]+/g, " ")
      .trim()
      .replace(/\s+/g, " ")
  );
}

export function verifyAssembledSentence(
  assembledTokens: string[],
  targetSentence: string
): boolean {
  const userJoined = normalizeArabicSentence(assembledTokens.join(" "));
  const expected = normalizeArabicSentence(targetSentence);
  return Boolean(userJoined && userJoined === expected);
}
