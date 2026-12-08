"use client";
import { useState } from "react";
import Link from "next/link";
import { FORMATIONS, GALAXIES, type GalaxyId } from "@/game/galaxies";
import { PixelSprite } from "./PixelSprite";

export function FieldGuide() {
  const [host, setHost] = useState<GalaxyId | "all">("all");
  const visible = FORMATIONS.filter(f => host === "all" || f.galaxyId === host);
  return (
    <section className="atlas-page">
      <header className="atlas-header">
        <div className="workspace-eyebrow">THE OBSERVATORY / FIELD ATLAS</div>
        <h1 className="page-title">A universe worth knowing.</h1>
        <p className="muted">50 real objects. Three real galaxies. Every formation has its own pixel artwork, host galaxy, and reference.</p>
        <p className="atlas-color-note">Planets use approximate natural colors. Deep-space artwork interprets visible starlight, gas emission and dust; it is not a naked-eye view or a calibrated photograph. Objects are shown at different scales. Motion is stylized and time-compressed.</p>
      </header>
      <div className="atlas-toolbar">
        <div className="atlas-filters" aria-label="Filter by host galaxy">
          <button className={`btn ${host === "all" ? "selected" : ""}`} aria-pressed={host === "all"} onClick={() => setHost("all")}>All galaxies <span>50</span></button>
          {GALAXIES.map(g => <button key={g.id} className={`btn ${host === g.id ? "selected" : ""}`} aria-pressed={host === g.id} onClick={() => setHost(g.id)}>{g.name} <span>{FORMATIONS.filter(f => f.galaxyId === g.id).length}</span></button>)}
        </div>
        <span className="atlas-count" role="status">{visible.length} formations</span>
      </div>
      <div className="formation-grid">
        {visible.map(f => (
          <article className="formation-card" key={f.id} data-formation={f.id}>
            <div className="formation-art"><PixelSprite formation={f} size={192} /></div>
            <div className="formation-host">{GALAXIES.find(g => g.id === f.galaxyId)?.name}</div>
            <h2>{f.name}</h2>
            <p>{f.blurb}</p>
            <details className="formation-reference">
              <summary>Color &amp; reference</summary>
              <p>{f.colorNote}</p>
              <a href={f.sourceUrl} target="_blank" rel="noreferrer">Read the astronomy reference ↗</a>
            </details>
          </article>
        ))}
      </div>
      <footer className="atlas-footer"><Link className="back" href="/">← Back to the observatory</Link><Link className="btn" href="/todays-mission">Launch today’s mission ↗</Link></footer>
    </section>
  );
}
