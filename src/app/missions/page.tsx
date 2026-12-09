import type { Metadata } from "next";
import Link from "next/link";
import { PAPERS } from "@/content";
import { computeDifficulty } from "@/lib/difficulty";
import { GamePageHeader, WindowBar } from "@/components/GameUI";
import { PixelSprite } from "@/components/PixelSprite";
import { missionGalaxy } from "@/game/galaxies";
import { JsonLd, breadcrumbs } from "@/lib/structured-data";
import { absoluteUrl } from "@/lib/site";
export const metadata: Metadata = {
  title: "AICE Global Perspectives Past Paper Missions",
  description: "Practise AICE Global Perspectives (9239) with past paper missions: youth justice, universal healthcare, climate activism, trophy hunting and more. Free source-based exam practice with mark schemes.",
  alternates: { canonical: "/missions" },
  openGraph: { url: "/missions", title: "AICE Global Perspectives Past Paper Missions | The Telescope" },
};
export default function MissionsPage() {
  return <section className="page game-page">
    <JsonLd data={breadcrumbs([{ name: "The Telescope", path: "/" }, { name: "Missions", path: "/missions" }])} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "AICE Global Perspectives past paper missions", itemListElement: PAPERS.map((paper, i) => ({ "@type": "ListItem", position: i + 1, name: paper.theme, url: absoluteUrl(`/missions/${paper.id}`) })) }} />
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
