import type { Paper } from "@/game/types";
import { robotsInHealthcare } from "./papers/robots-in-healthcare";
import { pastPapers } from "./papers/past-papers";

/**
 * Add new papers here. Each paper appears as a playable mission in the mission catalogue.
 * See README.md ("Adding a daily paper") for the content format.
 */
export const PAPERS: Paper[] = [robotsInHealthcare, ...pastPapers];

export function getPaper(id: string): Paper | undefined {
  return PAPERS.find((p) => p.id === id);
}

export function todayUTC(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function paperForDate(date: string): Paper {
  const day = Math.floor(Date.parse(date + "T00:00:00Z") / 86_400_000);
  return PAPERS[((day % PAPERS.length) + PAPERS.length) % PAPERS.length];
}
