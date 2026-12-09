"use client";
import { useEffect } from "react";
import Link from "next/link";
import type { Paper } from "@/game/types";
import type { Difficulty } from "@/lib/difficulty";
import { FORMATIONS } from "@/game/galaxies";
import { useSpace } from "@/engine/SpaceProvider";

import { GalaxyArt } from "./GalaxyArt";
import { Telescope } from "./Telescope";
import { PixelIcon } from "./GameUI";

export function Home({ date, paper, difficulty }: { date: string; paper: Paper; difficulty: Difficulty }) {

  const space = useSpace();
  useEffect(() => { space.setMode("idle"); }, [space]);

  return (
    <section className="hero" aria-label="Mission launchpad">
      <div className="hero-content">
        <div className="hero-eyebrow">THE GLOBAL PERSPECTIVES EXPEDITION</div>
        <h1 className="title"><span className="title-name">The Telescope</span></h1>
        <p className="sub">A little further into space. A little closer to exam-ready.</p>
        <div className="galaxy-art" aria-hidden="true"><GalaxyArt /><span className="galaxy-caption">FIG. 001 <i /> MILKY WAY</span></div>
        <div className="mission-card">
          <div className="mission-meta"><span>YOUR NEXT EXPEDITION</span><span>{date}</span></div>
          <div className="mission-details"><div><h2>{paper.theme}</h2><div className="difficulty" title={difficulty.reasons.join(" · ")}><span className="diff-pips" aria-label={`Difficulty ${difficulty.level} of 5`}>{[1,2,3,4,5].map(n => <i key={n} className={n <= difficulty.level ? "on" : ""} />)}</span>{difficulty.name} difficulty <span className="meta-divider">/</span> 3 stages · 9 tasks</div></div><Link className="btn btn-play" href="/missions">Launch mission <span aria-hidden="true"><PixelIcon name="arrow"/></span></Link></div>
        </div>
      </div>
      <Telescope />
      <footer className="observatory-footer"><span>RA 17h 45m <span className="footer-location"> / DEC −29° 00′</span></span><Link href="/field-guide" className="footer-location atlas-home-link">EXPLORE {FORMATIONS.length} ATLAS ENTRIES <PixelIcon name="arrow"/></Link></footer>
    </section>
  );
}
