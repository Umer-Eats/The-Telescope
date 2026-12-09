"use client";
import { useState } from "react";
import Link from "next/link";
import { FORMATIONS, GALAXIES, type GalaxyId } from "@/game/galaxies";
import { PixelSprite } from "./PixelSprite";
import { GamePageHeader, WindowBar, PixelIcon } from "./GameUI";

export function FieldGuide() {
  const [host, setHost] = useState<GalaxyId | "all">("all");
  const visible = FORMATIONS.filter(f => host === "all" || f.galaxyId === host);
  return (
    <section className="atlas-page">
      <GamePageHeader code="04 / FIELD ATLAS" title="Field Atlas" description={`${FORMATIONS.length} objects, regions and candidates. ${GALAXIES.length} real galaxies. Discover each formation, its home, and its story.`} icon="atlas" />
      <p className="atlas-color-note">Planets use approximate natural colors. Deep-space artwork interprets visible starlight, gas emission and dust; it is not a naked-eye view or a calibrated photograph. Objects are shown at different scales. Motion is stylized and time-compressed.</p>
      <p className="atlas-color-note">Exoplanets use artist concepts because their surfaces have not been imaged. M51-ULS-1b is an unconfirmed planet candidate; the Centaurus A jet illustrates a high-energy feature.</p>
      <div className="atlas-toolbar">
        <div className="atlas-filters" aria-label="Filter by host galaxy">
          <button className={`btn ${host === "all" ? "selected" : ""}`} aria-pressed={host === "all"} onClick={() => setHost("all")}>All galaxies <span>{FORMATIONS.length}</span></button>
          {GALAXIES.map(g => <button key={g.id} className={`btn ${host === g.id ? "selected" : ""}`} aria-pressed={host === g.id} onClick={() => setHost(g.id)}>{g.name} <span>{FORMATIONS.filter(f => f.galaxyId === g.id).length}</span></button>)}
        </div>
        <span className="atlas-count" role="status">{visible.length} formations</span>
      </div>
      <div className="formation-grid">
        {visible.map(f => (
          <article className="formation-card" key={f.id} data-formation={f.id}>
            <WindowBar label={`OBJECT ${String(FORMATIONS.findIndex(object => object.id === f.id) + 1).padStart(2,"0")}`} detail={GALAXIES.find(g => g.id === f.galaxyId)?.name}/><div className="formation-art"><PixelSprite formation={f} size={192} /></div>
            <div className="formation-host">{GALAXIES.find(g => g.id === f.galaxyId)?.name}</div>
            <h2>{f.name}</h2>
            <p>{f.blurb}</p>
            <details className="formation-reference">
              <summary>Color &amp; reference</summary>
              <p>{f.colorNote}</p>
              <a href={f.sourceUrl} target="_blank" rel="noreferrer">Read the astronomy reference <PixelIcon name="arrow"/></a>
            </details>
          </article>
        ))}
      </div>
      <footer className="atlas-footer"><Link className="back" href="/">← Back to the observatory</Link><Link className="btn" href="/missions">Browse missions <PixelIcon name="arrow"/></Link></footer>
    </section>
  );
}
