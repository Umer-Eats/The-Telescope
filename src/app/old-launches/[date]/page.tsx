"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ResultPanel } from "@/components/ResultPanel";
import { getPaper } from "@/content";
import { GALAXIES } from "@/game/galaxies";
import type { TaskResult } from "@/game/types";

type Row = { paper_id: string; stage: number; task: number; score: number; stardust: number; answers: unknown; feedback: Partial<TaskResult> | null };

export default function LaunchDetail() {
  const { date } = useParams<{ date: string }>();
  const { user, getToken } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const token = await getToken();
      const r = await fetch(`/api/attempts?date=${encodeURIComponent(date)}`, { headers: { Authorization: `Bearer ${token}` } });
      const j = await r.json();
      setRows(j.attempts ?? []);
    })().catch(() => setRows([]));
  }, [user, getToken, date]);

  const paper = rows?.[0] ? getPaper(rows[0].paper_id) : undefined;

  return (
    <section className="page">
      <Link href="/old-launches" className="back">← All launches</Link>
      <h2 className="page-title">Launch of {date}</h2>
      {!user ? (
        <div className="card"><p>Log in to view this launch.</p></div>
      ) : rows === null ? (
        <div className="card"><p>Loading…</p></div>
      ) : !paper ? (
        <div className="card"><p>No saved results for this launch.</p></div>
      ) : (
        <>
          <p className="muted">{paper.theme} · {paper.title}</p>
          {rows.map((r) => {
            const galaxy = GALAXIES[r.stage];
            const formation = galaxy.tasks[r.task];
            const result: TaskResult = {
              stage: r.stage,
              task: r.task,
              title: formation.name,
              score: r.score,
              stardust: r.stardust,
              answers: r.answers,
              ...(r.feedback ?? {}),
            };
            return (
              <details key={`${r.stage}-${r.task}`} className="card review">
                <summary>
                  <strong>{galaxy.name}</strong> · {formation.name} — {Math.round(r.score * 100)}% · ✦ {r.stardust}
                </summary>
                <ResultPanel paper={paper} result={result} />
              </details>
            );
          })}
        </>
      )}
    </section>
  );
}
