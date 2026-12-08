import type { Box, BoxResult, KeyItem, Paper, Pick, PickResult } from "./types";

/** Base Stardust available per task in each galaxy (stage). */
export const STAGE_BASE = [100, 150, 250];

export function sentenceText(paper: Paper, sid: string): string {
  for (const d of paper.documents) for (const p of d.paragraphs) for (const s of p) if (s.id === sid) return s.text;
  return "";
}

/** Has the student put enough into this box to boost? */
export function boxReady(box: Box, picks: Pick[]): boolean {
  if (picks.length >= box.min) return true;
  if (!box.items) return false;
  // One sentence naming several items may answer the whole box.
  return picks.some((p) => (box.key.find((k) => k.id === p.sid)?.items?.length ?? 0) >= box.min);
}

export function scoreBox(paper: Paper, box: Box, picks: Pick[], mode: "drag" | "highlight"): BoxResult {
  const results: PickResult[] = [];
  const covered = new Map<string, number>();

  for (const p of picks) {
    const k = box.key.find((x) => x.id === p.sid);
    let credit = 0;
    if (k) {
      if (mode === "drag") credit = 1;
      else {
        const full = sentenceText(paper, p.sid);
        const txt = (p.text ?? "").toLowerCase();
        if (k.phrase && txt.includes(k.phrase.toLowerCase())) credit = 1;
        else {
          const cov = ((p.end ?? 0) - (p.start ?? 0)) / Math.max(1, full.length);
          credit = cov >= 0.35 ? 1 : 0.5;
        }
      }
      for (const it of k.items ?? []) covered.set(it, Math.max(covered.get(it) ?? 0, credit));
    }
    results.push({ sid: p.sid, credit, correct: credit > 0, note: k?.note });
  }

  let score: number;
  if (box.items) {
    let sum = 0;
    covered.forEach((v) => (sum += v));
    score = Math.min(1, sum / box.min);
  } else {
    const sum = results.reduce((a, r) => a + r.credit, 0);
    score = Math.min(1, sum / Math.max(box.min, picks.length));
  }
  return { boxId: box.id, title: box.title, score, picks: results, covered: [...covered.keys()] };
}

/** Stage 3 short answers: count how many expected items the text mentions. */
export function keywordScore(items: KeyItem[], text: string, need: number) {
  const t = text.toLowerCase();
  const matched = items.filter((it) => it.keywords.some((k) => t.includes(k.toLowerCase()))).map((i) => i.label);
  return { matched, score: Math.min(1, matched.length / need) };
}
