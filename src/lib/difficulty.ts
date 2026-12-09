import type { Paper } from "@/game/types";
import reviews from "@/content/difficulty-reviews.json";

export type Difficulty = { level: 1 | 2 | 3 | 4 | 5; name: string; reasons: string[]; basis: "reviewed" | "provisional" };

const NAMES = ["Cadet", "Pilot", "Navigator", "Commander", "Admiral"];

function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w.replace(/e$/, "").match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

/**
 * Relative practice difficulty within this catalogue, not an official exam grade.
 * Reviewed documents and question demands take precedence over reading formulas.
 * Q2/Q3 account for 40 of 45 exam marks, so evaluation and comparison dominate.
 * Level 1 still requires the full AICE standard; it is the most accessible tier here.
 */
export function computeDifficulty(paper: Paper): Difficulty {
  const review = reviews.papers[paper.id as keyof typeof reviews.papers];
  if (review) {
    const score = review.reading.score * .20 + review.extraction.score * .15
      + review.evidence.score * .35 + review.comparison.score * .30;
    const level = (score <= 2 ? 1 : score <= 2.7 ? 2 : score <= 3.4 ? 3 : score <= 4.2 ? 4 : 5) as Difficulty["level"];
    return {
      level, name: NAMES[level - 1], basis: "reviewed",
      reasons: [
        `Reading and concepts (${review.reading.score}/5): ${review.reading.reason}`,
        `Answer extraction (${review.extraction.score}/5): ${review.extraction.reason}`,
        `Evidence evaluation (${review.evidence.score}/5): ${review.evidence.reason}`,
        `Argument comparison (${review.comparison.score}/5): ${review.comparison.reason}`,
      ],
    };
  }

  // New, unreviewed papers receive an explicitly provisional reading estimate.
  const sentences = paper.documents.flatMap((d) => d.paragraphs.flat().map((s) => s.text));
  const words = sentences.join(" ").split(/\s+/).filter(Boolean);
  const nW = words.length || 1;
  const nS = sentences.length || 1;
  const syl = words.reduce((a, w) => a + syllables(w), 0);
  const fk = 0.39 * (nW / nS) + 11.8 * (syl / nW) - 15.59;
  const longRatio = words.filter((w) => w.replace(/[^A-Za-z]/g, "").length >= 9).length / nW;
  const figures = (sentences.join(" ").match(/\d[\d,.]*/g) ?? []).length;
  const figDensity = figures / (nW / 100);

  // Composite: reading grade plus a small bump for dense statistics and long words.
  const composite = fk + figDensity * 0.25 + longRatio * 10;
  const thresholds = [11, 12.5, 14, 15.5];
  let level = 1;
  for (const t of thresholds) if (composite > t) level++;

  return {
    level: level as Difficulty["level"],
    name: NAMES[level - 1],
    basis: "provisional",
    reasons: [
      "Provisional reading-only estimate; question demands have not yet been reviewed.",
      `Reading grade ≈ ${fk.toFixed(1)}`,
      `${(longRatio * 100).toFixed(0)}% long words`,
      `${figures} figures / statistics to weigh`,
    ],
  };
}
