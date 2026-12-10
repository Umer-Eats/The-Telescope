"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { GamePageHeader, GameEmptyState, WindowBar, PixelIcon } from "@/components/GameUI";

type Row = { name: string; stardust: number; you: boolean };
export default function DeepestInSpace() {
  const { getToken, user } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    setRows(null);
    setError("");
    let active = true;
    (async () => {
      try {
        const token = await getToken();
        const r = await fetch("/api/leaderboard", { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Request failed.");
        if (active) { setRows(j.rows ?? []); setError(j.error ?? ""); }
      } catch { if (active) { setRows([]); setError("Could not reach the rankings. Try again shortly."); } }
    })();
    return () => { active = false; };
  }, [getToken, user?.uid, retry]);
  return (
    <section className="page game-page">
      <GamePageHeader code="02 / EXPLORER RANKINGS" title="Deepest in Space" description="Every mission takes you further. Collect Stardust and climb the all-time rankings." icon="trophy" />
      {error && <div className="notice" role="alert">{error} <button className="btn" onClick={() => setRetry(value => value + 1)}>Try again</button></div>}
      <div className="game-window leaderboard-window">
        <WindowBar label="ALL-TIME STARDUST" detail={rows === null ? "SCANNING" : `${rows.length} EXPLORERS`} />
        {rows === null ? <GameEmptyState icon="signal" title="Scanning the cosmos" loading>Picking up explorer signals…</GameEmptyState> : rows.length === 0 ? (
          <GameEmptyState icon="trophy" title={error ? "Signal interrupted" : "The first rank is yours to claim"} actions={<Link href="/missions" className="btn btn-primary">Launch a mission <PixelIcon name="arrow"/></Link>}>
            {error ? "The rankings are temporarily out of range. Your next mission is ready." : "No explorers on the board yet. Finish a mission while logged in to start collecting Stardust."}
          </GameEmptyState>
        ) : (
          <div className="table-scroll"><table className="table ranking-table"><thead><tr><th scope="col">Rank</th><th scope="col">Explorer</th><th scope="col" className="num">Stardust</th></tr></thead><tbody>
            {rows.map((r,i)=><tr key={`${r.name}-${i}`} className={`${r.you ? "you" : ""} ${i < 3 ? `podium podium-${i+1}` : ""}`}><td><span className="rank-marker">{i < 3 && <PixelIcon name="star" />}<span>{String(i+1).padStart(2,"0")}</span></span></td><td><span className="explorer-name">{r.name}</span>{r.you && <span className="pixel-tag">YOU</span>}</td><td className="num"><PixelIcon name="star"/> {r.stardust.toLocaleString()}</td></tr>)}
          </tbody></table></div>
        )}
        <div className="window-foot"><span>STARDUST IS EARNED IN MISSIONS</span><PixelIcon name="star"/></div>
      </div>
      <div className="page-actions"><Link className="back" href="/">← Observatory</Link><Link className="btn" href="/field-guide">Explore the atlas</Link></div>
    </section>
  );
}
