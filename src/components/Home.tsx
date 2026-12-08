"use client";

import { useEffect, useState } from "react";
import type { Paper } from "@/game/types";
import type { Difficulty } from "@/lib/difficulty";
import { useSpace } from "@/engine/SpaceProvider";
import { Game } from "./Game";
import { GalaxyArt } from "./GalaxyArt";

export function Home({ date, paper, difficulty }: { date: string; paper: Paper; difficulty: Difficulty }) {
  const [playing, setPlaying] = useState(false);
  const space = useSpace();

  useEffect(() => {
    if (!playing) space.setMode("idle");
  }, [playing, space]);

  if (playing) return <Game paper={paper} date={date} onExit={() => setPlaying(false)} />;

  return (
    <section className="hero" aria-label="Today's mission">
      <div className="hero-content">
        <div className="galaxy-art" aria-hidden="true">
          <GalaxyArt />
        </div>
        <div className="hero-eyebrow"><span className="signal-dot" /> DAILY GLOBAL PERSPECTIVES EXPEDITION</div>
        <h1 className="title">The Darrin Schwartz Telescope</h1>
        <p className="sub">A little further into space. A little closer to exam-ready.</p>
        <div className="mission-card">
        <div className="difficulty" title={difficulty.reasons.join(" · ")}>
          <span className="diff-pips" aria-label={`Difficulty ${difficulty.level} of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <i key={n} className={n <= difficulty.level ? "on" : ""} />
            ))}
          </span>
          <span className="diff-label">DIFFICULTY:</span>
          <span className="diff-name">{difficulty.name}</span>
        </div>
        <button className="btn btn-play" onClick={() => setPlaying(true)}>
          <span aria-hidden="true">▶</span> Play <span className="play-arrow" aria-hidden="true">↗</span>
        </button>
        <div className="mission-date">{paper.theme} <span> / </span> {date}</div>
        </div>
        <div className="mission-skills" aria-label="Three ways to study">
          <span><i /> Identify</span><b>·</b><span><i /> Evaluate</span><b>·</b><span><i /> Write</span>
        </div>
      </div>
      <footer className="observatory-footer">
        <span>RA 17h 45m / DEC −29° 00′ <span className="footer-location"> / MILKY WAY</span></span>
        <span className="observatory-status"><span className="signal-dot" /> OBSERVATORY ONLINE</span>
      </footer>
    </section>
  );
}
