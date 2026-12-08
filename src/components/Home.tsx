"use client";
import { useEffect } from "react";
import Link from "next/link";
import type { Paper } from "@/game/types";
import type { Difficulty } from "@/lib/difficulty";
import { useSpace } from "@/engine/SpaceProvider";

import { GalaxyArt } from "./GalaxyArt";
import { Telescope } from "./Telescope";

export function Home({ date, paper, difficulty }: { date: string; paper: Paper; difficulty: Difficulty }) {

  const space = useSpace();
  useEffect(() => { space.setMode("idle"); }, [space]);

  return (
    <section className="hero" aria-label="Today's mission">
      <div className="hero-coordinate">EST. EARTH<br/><span>YOUR NEXT FRONTIER AWAITS</span></div>
      <div className="hero-content">
        <div className="hero-eyebrow"><span className="signal-dot" /> THE DAILY GLOBAL PERSPECTIVES EXPEDITION</div>
        <h1 className="title"><span>The Darrin Schwartz</span> Telescope<span className="title-star">✦</span></h1>
        <p className="sub">A little further into space. A little closer to exam-ready.</p>
        <div className="galaxy-art" aria-hidden="true"><GalaxyArt /><span className="galaxy-caption">FIG. 001 <i /> MILKY WAY · ARTIST’S RECONSTRUCTION</span></div>
        <div className="mission-card">
          <div className="mission-meta"><span>TODAY’S FLIGHT PLAN</span><span>{date}</span></div>
          <div className="mission-details"><div><h2>{paper.theme}</h2><div className="difficulty" title={difficulty.reasons.join(" · ")}><span className="diff-pips" aria-label={`Difficulty ${difficulty.level} of 5`}>{[1,2,3,4,5].map(n => <i key={n} className={n <= difficulty.level ? "on" : ""} />)}</span>{difficulty.name} difficulty <span className="meta-divider">/</span> 3 stages · 9 tasks</div></div><Link className="btn btn-play" href="/todays-mission">Launch mission <span aria-hidden="true">↗</span></Link></div>
        </div>
        <div className="mission-skills"><span><b>01</b> Identify</span><i /><span><b>02</b> Evaluate</span><i /><span><b>03</b> Write</span></div>
      </div>
      <Telescope />
      <footer className="observatory-footer"><span>RA 17h 45m <span className="footer-location"> / DEC −29° 00′</span></span><span className="observatory-status"><span className="signal-dot" /> ALL SYSTEMS READY</span><Link href="/field-guide" className="footer-location atlas-home-link">EXPLORE 50 REAL OBJECTS ↗</Link></footer>
    </section>
  );
}
