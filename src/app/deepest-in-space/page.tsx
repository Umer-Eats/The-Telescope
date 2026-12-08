"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";

type Row = { name: string; stardust: number; you: boolean };

export default function DeepestInSpace() {
  const { getToken, user } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const token = await getToken();
      try {
        const r = await fetch("/api/leaderboard", { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const j = await r.json();
        setRows(j.rows ?? []);
        if (j.error) setError(j.error);
      } catch {
        setRows([]);
        setError("Could not reach the rankings.");
      }
    })();
  }, [getToken, user]);

  return (
    <section className="page">
      <h2 className="page-title">Deepest in Space</h2>
      <p className="muted">All-time Stardust collected. Log in to put your name on the board.</p>
      {error && <p className="notice">{error}</p>}
      <div className="card">
        {rows === null ? (
          <p>Scanning the cosmos…</p>
        ) : rows.length === 0 ? (
          <p>No explorers yet. Be the first to launch!</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Explorer</th>
                <th className="num">Stardust ✦</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className={r.you ? "you" : ""}>
                  <td>{i + 1}</td>
                  <td>{r.name}{r.you ? " (you)" : ""}</td>
                  <td className="num">{r.stardust.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
