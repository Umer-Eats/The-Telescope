"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { getPaper } from "@/content";

type Launch = { launch_date: string; paper_id: string; stardust: number; tasks: number };

export default function OldLaunches() {
  const { user, getToken, loading, login } = useAuth();
  const [launches, setLaunches] = useState<Launch[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    (async () => {
      const token = await getToken();
      try {
        const r = await fetch("/api/attempts", { headers: { Authorization: `Bearer ${token}` } });
        const j = await r.json();
        setLaunches(j.launches ?? []);
        if (j.error) setError(j.error);
      } catch {
        setLaunches([]);
        setError("Could not load your launches.");
      }
    })();
  }, [user, getToken]);

  return (
    <section className="page">
      <h2 className="page-title">Old Launches</h2>
      {!user ? (
        <div className="card">
          <p>{loading ? "Checking your flight record…" : "Log in to see your previous launches, answers and results."}</p>
          {!loading && (
            <button className="btn btn-primary" onClick={login}>
              Login
            </button>
          )}
        </div>
      ) : (
        <>
          {error && <p className="notice">{error}</p>}
          <div className="card">
            {launches === null ? (
              <p>Loading…</p>
            ) : launches.length === 0 ? (
              <p>No launches saved yet. Play today&apos;s mission while logged in!</p>
            ) : (
              <ul className="launch-list">
                {launches.map((l) => (
                  <li key={l.launch_date}>
                    <Link href={`/old-launches/${l.launch_date}`}>
                      <span className="ld">{l.launch_date}</span>
                      <span className="lt">{getPaper(l.paper_id)?.theme ?? l.paper_id}</span>
                      <span className="ls">{l.tasks}/9 tasks · ✦ {l.stardust}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}
