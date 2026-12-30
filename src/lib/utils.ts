import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Strip Arabic diacritics (harakat/tashkeel) for plain-text search matching.
 */
export function stripArabicHarakat(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670]/g, "").trim();
}

/**
 * Format a Date into YYYY-MM-DD in the user's IANA timezone (e.g. "Asia/Jakarta").
 */
export function getDateKeyInTimezone(date: Date = new Date(), timezone = "Asia/Jakarta"): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/**
 * Get yesterday's YYYY-MM-DD dateKey in the user's timezone.
 */
export function getPreviousDateKey(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  utc.setUTCDate(utc.getUTCDate() - 1);
  return utc.toISOString().slice(0, 10);
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}d`;
  return `${mins}m ${secs}d`;
}
