"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { getPaper } from "@/content";
import { GamePageHeader, GameEmptyState, WindowBar, PixelIcon } from "@/components/GameUI";

type Launch = { launch_date: string; paper_id: string; stardust: number; tasks: number };
export default function OldLaunches() {
  const { user, getToken, loading, login } = useAuth();
  const [launches, setLaunches] = useState<Launch[] | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!user) { setLaunches(null); setError(""); return; }
    setLaunches(null);
    setError("");
    let active = true;
    (async () => {
      try {
        const token = await getToken();
        const r = await fetch("/api/attempts", { headers: { Authorization: `Bearer ${token}` } });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Request failed.");
        if (active) { setLaunches(j.launches ?? []); setError(j.error ?? ""); }
      } catch { if (active) { setLaunches([]); setError("Could not load your launches. Try again shortly."); } }
    })();
    return () => { active = false; };
  }, [user?.uid, getToken, retry]);
  return (
    <section className="page game-page">
      <GamePageHeader code="03 / FLIGHT ARCHIVE" title="Old Launches" description="Your past expeditions, collected Stardust, and the answers that got you there." icon="archive" />
      {error && <div className="notice" role="alert">{error} <button className="btn" onClick={() => setRetry(value => value + 1)}>Try again</button></div>}
      <div className="game-window">
        <WindowBar label="PERSONAL FLIGHT RECORD" detail={user ? `${launches?.length ?? "—"} LAUNCHES` : "EXPLORER LOGIN"} />
        {!user ? (
          <GameEmptyState icon={loading ? "signal" : "lock"} title={loading ? "Checking your flight record" : "Your flight record awaits"} loading={loading} actions={!loading && <><button className="btn btn-primary" onClick={login}>Log in to view records</button><Link className="btn" href="/missions">Play as a guest</Link></>}>
            {loading ? "Connecting to the observatory…" : "Log in to view saved launches, revisit your answers, and see your mission results."}
          </GameEmptyState>
        ) : launches === null ? <GameEmptyState icon="signal" title="Retrieving flight records" loading>Searching the archive for your expeditions…</GameEmptyState> : launches.length === 0 ? (
          <GameEmptyState icon="archive" title={error ? "Archive connection interrupted" : "Your next launch starts the story"} actions={<Link className="btn btn-primary" href="/missions">Browse missions <PixelIcon name="arrow"/></Link>}>{error ? "Your records will be available when the connection returns." : "No saved launches yet. Complete a mission while logged in to add your first flight record."}</GameEmptyState>
        ) : (
          <ul className="launch-list game-launch-list">{launches.map((l)=><li key={`${l.launch_date}-${l.paper_id}`}><Link href={`/old-launches/${l.launch_date}?paper=${encodeURIComponent(l.paper_id)}`} className="launch-record"><div className="launch-date"><PixelIcon name="archive"/><span>{l.launch_date}</span></div><div className="launch-info"><strong>{getPaper(l.paper_id)?.theme ?? l.paper_id}</strong><span className="launch-progress-label">{l.tasks}/9 tasks completed</span><span className="launch-progress" aria-hidden="true">{Array.from({length:9},(_,i)=><i key={i} className={i<l.tasks ? "filled" : ""}/>)}</span></div><div className="launch-reward"><strong><PixelIcon name="star"/> {l.stardust.toLocaleString()}</strong><span>VIEW FLIGHT →</span></div></Link></li>)}</ul>
        )}
        <div className="window-foot"><span>EVERY EXPEDITION LEAVES A RECORD</span><PixelIcon name="star"/></div>
      </div>
      <div className="page-actions"><Link className="back" href="/">← Observatory</Link><Link className="btn" href="/deepest-in-space">View rankings</Link></div>
    </section>
  );
}
