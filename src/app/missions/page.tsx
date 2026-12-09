import Link from "next/link";
import { PAPERS } from "@/content";
import { computeDifficulty } from "@/lib/difficulty";
import { GamePageHeader, WindowBar } from "@/components/GameUI";
import { PixelSprite } from "@/components/PixelSprite";
import { missionGalaxy } from "@/game/galaxies";
export const metadata = { title: "Missions" };
export default function MissionsPage() {
  return <section className="page game-page">
    <GamePageHeader code="MISSION CONTROL" title="Missions" description="Choose your paper. Explore space as you identify, assess evidence, and compare arguments." icon="rocket" />
    <div className="mission-grid">
      {PAPERS.map((paper, i) => {
        const difficulty = computeDifficulty(paper);
        const galaxy = missionGalaxy(paper.id);
        return <article key={paper.id} className="game-window mission-option">
          <WindowBar label={`MISSION ${String(i + 1).padStart(2, "0")}`} detail="READY TO LAUNCH" />
          <div className="mission-option-body">
            <div className="mission-object"><PixelSprite formation={galaxy.tasks[0]} size={100} /><span>{galaxy.name}</span></div>
            <h2>{paper.theme}</h2><p className="muted">{paper.title}</p>
            <div className="difficulty" title={difficulty.reasons.join(" · ")}><span className="diff-pips" aria-label={`Difficulty ${difficulty.level} of 5`}>{[1,2,3,4,5].map(n => <i key={n} className={n <= difficulty.level ? "on" : ""} />)}</span>{difficulty.name} difficulty{difficulty.basis === "provisional" ? " (provisional)" : ""}</div>
            <details className="mission-difficulty">
              <summary>Why this difficulty?</summary>
              <ul>{difficulty.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
              <p className="muted">Relative practice estimate across this catalogue. All missions use the full AICE exam standard.</p>
            </details>
            <p>{paper.exam}<br />2 documents · 3 stages · 9 tasks<br />Exam: 45 marks · 1 hour 30 minutes</p>
            <p className="muted">Drag sentences → highlight evidence → write exam answers. Explore {galaxy.name} through all three stages.</p>
            <Link href={`/missions/${paper.id}`} className="btn btn-primary">Launch · {paper.theme}</Link>
            <div className="mission-resources" aria-label={`${paper.theme} exam resources`}>
              <a href={paper.questionPaperUrl} target="_blank" rel="noreferrer">Question paper</a>{" · "}
              <a href={paper.documentsUrl} target="_blank" rel="noreferrer">Documents</a>{" · "}
              <a href={paper.markSchemeUrl} target="_blank" rel="noreferrer">Mark scheme</a>
            </div>
          </div>
        </article>;
      })}
    </div>
  </section>;
}
