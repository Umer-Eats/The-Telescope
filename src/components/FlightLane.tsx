"use client";

import type { Galaxy } from "@/game/galaxies";
import { PixelShip, PixelSprite } from "./PixelSprite";

type Props = {
  galaxy: Galaxy;
  stage: number;
  task: number;
  /** 0..1 along the lane (sum of this galaxy's task scores / 3) */
  progress: number;
  completed: number;
  stardust: number;
  hyper: boolean;
  onExit: () => void;
};

const LEFT0 = 5;
const SPAN = 86;

/** Art-based progress HUD: a pixel ship flies between the galaxy's real formations. */
export function FlightLane({ galaxy, stage, task, progress, completed, stardust, hyper, onExit }: Props) {
  const shipLeft = LEFT0 + progress * SPAN;
  return (
    <div className={`lane ${hyper ? "lane-hyper" : ""}`}>
      <div className="lane-head">
        <span className="lane-galaxy">
          <small>Galaxy {stage + 1}/3</small> {galaxy.name}
        </span>
        <span className="lane-stardust">✦ {stardust}</span>
        <button className="btn btn-small" onClick={onExit}>
          Exit
        </button>
      </div>
      <div className="lane-track">
        <div className="lane-line" />
        <div className="lane-fill" style={{ width: `${shipLeft}%` }} />
        {galaxy.tasks.map((f, i) => {
          const left = LEFT0 + ((i + 1) / 3) * SPAN;
          const state = i < completed ? "done" : i === task ? "current" : "";
          return (
            <div key={f.id} className={`node ${state}`} style={{ left: `${left}%` }}>
              <PixelSprite formation={f} size={44} />
              <span className="node-name">{f.name}</span>
            </div>
          );
        })}
        <div className="ship" style={{ left: `${shipLeft}%` }}>
          <div className="ship-rot">
            <PixelShip scale={3} />
          </div>
        </div>
      </div>
    </div>
  );
}
