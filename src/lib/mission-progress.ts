import type { Pick, TaskResult } from "@/game/types";

export type MissionDraft = {
  version: 1;
  stage: number;
  task: number;
  phase: "work" | "result" | "done";
  activeDoc: "A" | "B";
  activeBox: string;
  picks: Record<string, Pick[]>;
  writes: Record<string, string>;
  results: TaskResult[];
  current: TaskResult | null;
};
const key = (date: string, paperId: string) => `tdst.progress.v1:${date}:${paperId}`;

export function readMissionDraft(date: string, paperId: string): MissionDraft | null {
  try {
    const raw = localStorage.getItem(key(date, paperId));
    if (!raw) return null;
    const draft = JSON.parse(raw) as MissionDraft;
    if (draft.version !== 1 || !Number.isInteger(draft.stage) || draft.stage < 0 || draft.stage > 2 || !Number.isInteger(draft.task) || draft.task < 0 || draft.task > 2) return null;
    if (!["work", "result", "done"].includes(draft.phase) || !["A", "B"].includes(draft.activeDoc)) return null;
    if (!draft.picks || !draft.writes || !Array.isArray(draft.results) || typeof draft.activeBox !== "string") return null;
    if (!Object.values(draft.picks).every(list => Array.isArray(list) && list.every(p => p && typeof p.sid === "string"))) return null;
    if (!Object.values(draft.writes).every(value => typeof value === "string")) return null;
    if (!draft.results.every(result => result && typeof result.score === "number" && typeof result.stardust === "number")) return null;
    if (draft.phase === "result" && (!draft.current || typeof draft.current.score !== "number")) return null;
    return draft;
  } catch { return null; }
}

export function saveMissionDraft(date: string, paperId: string, draft: MissionDraft): boolean {
  try {
    localStorage.setItem(key(date, paperId), JSON.stringify(draft));
    // Answers stay on this device; the small cookie identifies the resumable mission.
    const marker = encodeURIComponent(JSON.stringify({ date, paperId, stage: draft.stage, task: draft.task }));
    document.cookie = `tdst_guest_progress=${marker}; Max-Age=2592000; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    return true;
  } catch { return false; }
}
