"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ResultPanel } from "@/components/ResultPanel";
import { getPaper } from "@/content";
import { missionGalaxy } from "@/game/galaxies";
import { PixelSprite } from "@/components/PixelSprite";
import { GamePageHeader, GameEmptyState, WindowBar, PixelIcon } from "@/components/GameUI";
import type { TaskResult } from "@/game/types";

type Row = { paper_id: string; stage: number; task: number; score: number; stardust: number; answers: unknown; feedback: Partial<TaskResult> | null };
export default function LaunchDetail() {
  const { date } = useParams<{ date: string }>();
  const paperId = useSearchParams().get("paper");
  const { user, getToken, loading, login } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!user) { setRows(null); setError(""); return; }
    setRows(null);
    setError("");
    let active = true;
    (async () => {
      const token = await getToken();
      const r = await fetch(`/api/attempts?date=${encodeURIComponent(date)}${paperId ? `&paper=${encodeURIComponent(paperId)}` : ""}`, { headers: { Authorization: `Bearer ${token}` } });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Request failed.");
      if (active) { setRows(j.attempts ?? []); setError(j.error ?? ""); }
    })().catch(() => { if (active) { setRows([]); setError("Could not retrieve this flight record."); } });
    return () => { active = false; };
  }, [user?.uid, getToken, date, paperId, retry]);
  const paper = rows?.[0] ? getPaper(rows[0].paper_id) : undefined;
  return (
    <section className="page game-page">
      <Link href="/old-launches" className="back breadcrumb">← All launches</Link>
      <GamePageHeader code={`FLIGHT LOG / ${date}`} title="Mission debrief" description={paper ? `${paper.theme} · ${paper.title}` : `Review the expedition launched on ${date}.`} icon="archive" />
      {error && <div className="notice" role="alert">{error} <button className="btn" onClick={() => setRetry(value => value + 1)}>Try again</button></div>}
      {!user ? <div className="game-window"><WindowBar label="FLIGHT RECORD" detail="EXPLORER LOGIN"/><GameEmptyState icon={loading ? "signal" : "lock"} title={loading ? "Checking your flight record" : "This record belongs to your explorer profile"} loading={loading} actions={!loading && <button className="btn btn-primary" onClick={login}>Log in to view this launch</button>}>Log in to see saved answers and feedback for this expedition.</GameEmptyState></div> : rows === null ? <div className="game-window"><WindowBar label="FLIGHT RECORD" detail="RETRIEVING"/><GameEmptyState icon="signal" title="Retrieving the mission debrief" loading>Collecting answers, feedback, and Stardust…</GameEmptyState></div> : !paper ? <div className="game-window"><WindowBar label="FLIGHT RECORD" detail="NO RECORD"/><GameEmptyState icon="archive" title="No flight record found" actions={<Link className="btn" href="/old-launches">Return to the archive</Link>}>There are no saved results for this launch.</GameEmptyState></div> : (
        <div className="debrief-list">{rows.map((r) => {
          const rowPaper = getPaper(r.paper_id);
          if (!rowPaper) return null;
          const galaxy = missionGalaxy(rowPaper.id);
          const formation = galaxy?.tasks[r.task];
          if (!formation) return null;
          const result: TaskResult = {stage:r.stage,task:r.task,title:formation.name,score:r.score,stardust:r.stardust,answers:r.answers,...(r.feedback ?? {})};
          return <details key={`${r.paper_id}-${r.stage}-${r.task}`} className="game-window review"><summary><PixelSprite formation={formation} size={48}/><span className="review-heading"><span className="review-sector">STAGE {r.stage+1} / TASK {r.task+1}</span><strong>{formation.name}</strong><span>{galaxy.name}</span></span><span className="review-reward"><strong>{Math.round(r.score*100)}%</strong><span><PixelIcon name="star"/> {r.stardust}</span></span><span className="review-toggle" aria-hidden="true">+</span></summary><div className="debrief-content"><ResultPanel paper={rowPaper} result={result}/></div></details>;
        })}</div>
      )}
    </section>
  );
}
