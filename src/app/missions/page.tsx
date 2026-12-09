import Link from "next/link";
import { PAPERS } from "@/content";
import { computeDifficulty } from "@/lib/difficulty";
import { GamePageHeader, WindowBar } from "@/components/GameUI";
import { PixelSprite } from "@/components/PixelSprite";
import { GALAXIES } from "@/game/galaxies";
export const metadata = { title: "Missions" };
export default function MissionsPage() {
  return <section className="page game-page">
    <GamePageHeader code="MISSION CONTROL" title="Missions" description="Choose your paper. Explore space as you identify, assess evidence, and compare arguments." icon="rocket" />
    <div className="mission-grid">
      {PAPERS.map((paper, i) => {
        const difficulty = computeDifficulty(paper);
        return <article key={paper.id} className="game-window mission-option">
          <WindowBar label={`MISSION ${String(i + 1).padStart(2, "0")}`} detail="READY TO LAUNCH" />
          <div className="mission-option-body">
            <div className="mission-object"><PixelSprite formation={GALAXIES[i % GALAXIES.length].tasks[0]} size={100} /><span>{GALAXIES[i % GALAXIES.length].name}</span></div>
            <h2>{paper.theme}</h2><p className="muted">{paper.title}</p>
            <div className="difficulty" title={difficulty.reasons.join(" · ")}><span className="diff-pips" aria-label={`Difficulty ${difficulty.level} of 5`}>{[1,2,3,4,5].map(n => <i key={n} className={n <= difficulty.level ? "on" : ""} />)}</span>{difficulty.name} difficulty</div>
            <p>{paper.exam}<br />2 documents · 3 stages · 9 tasks<br />Exam: 45 marks · 1 hour 30 minutes</p>
            <p className="muted">Drag sentences → highlight evidence → write exam answers. Travel through the Milky Way, Andromeda, and the Large Magellanic Cloud.</p>
            <Link href={`/missions/${paper.id}`} className="btn btn-primary">Launch · {paper.theme}</Link>
          </div>
        </article>;
      })}
      {[1,2].map(slot => <article key={slot} className="game-window mission-option mission-placeholder">
        <WindowBar label={`RESERVED SLOT ${slot}`} detail="COMING SOON" />
        <div className="mission-option-body"><div className="mission-object"><PixelSprite formation={GALAXIES[slot].tasks[slot]} size={100} /><span>{GALAXIES[slot].name} · {GALAXIES[slot].tasks[slot].name}</span></div>
          <h2>Next mission incoming</h2><p className="muted">A new paper and destination await.</p><p>Topic, difficulty, and exam details will appear when the question paper, documents, and mark scheme are added.</p><button className="btn" disabled>Awaiting paper</button>
        </div>
      </article>)}
    </div>
  </section>;
}
