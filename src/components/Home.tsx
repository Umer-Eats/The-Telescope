"use client";

import { useEffect, useState } from "react";
import type { Paper } from "@/game/types";
import type { Difficulty } from "@/lib/difficulty";
import { useSpace } from "@/engine/SpaceProvider";
import { Game } from "./Game";

export function Home({ date, paper, difficulty }: { date: string; paper: Paper; difficulty: Difficulty }) {
  const [playing, setPlaying] = useState(false);
  const space = useSpace();

  useEffect(() => {
    if (!playing) space.setMode("idle");
  }, [playing, space]);

  if (playing) return <Game paper={paper} date={date} onExit={() => setPlaying(false)} />;

  return (
    <section className="hero">
      <h1 className="title">
        <span>The Darrin Schwartz</span>
        <span className="title-big">Telescope</span>
      </h1>
      <p className="sub">TDST · Daily AICE Global Perspectives launch</p>

      <div className="mission-card">
        <div className="mission-date">{date} · {paper.theme}</div>
        <div className="difficulty" title={difficulty.reasons.join(" · ")}>
          <span className="diff-label">Difficulty</span>
          <span className="diff-pips" aria-label={`Difficulty ${difficulty.level} of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <i key={n} className={n <= difficulty.level ? "on" : ""} />
            ))}
          </span>
          <span className="diff-name">{difficulty.name}</span>
        </div>
        <div className="diff-reasons">{difficulty.reasons.join(" · ")}</div>
        <button className="btn btn-play" onClick={() => setPlaying(true)}>
          ▶ Play
        </button>
      </div>
    </section>
  );
}
