import type { Paper } from "@/game/types";

export type Difficulty = { level: 1 | 2 | 3 | 4 | 5; name: string; reasons: string[] };

const NAMES = ["Cadet", "Pilot", "Navigator", "Commander", "Admiral"];

function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w.replace(/e$/, "").match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

/**
 * Relative difficulty of a paper's English and information extraction.
 * Level 1 is the standard AICE Global Perspectives level; it never goes below it.
 */
export function computeDifficulty(paper: Paper): Difficulty {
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
    reasons: [
      `Reading grade ≈ ${fk.toFixed(1)}`,
      `${(longRatio * 100).toFixed(0)}% long words`,
      `${figures} figures / statistics to weigh`,
    ],
  };
}
