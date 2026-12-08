"use client";

import { useEffect, useRef } from "react";
import type { Formation } from "@/game/galaxies";
import { makeSprite, prepareSprites, SPRITE_SIZE } from "@/engine/sprites";

/** Individually illustrated, reference-based pixel artwork for a named formation. */
export function PixelSprite({ formation, size = 48 }: { formation: Formation; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let alive = true;
    void prepareSprites(formation).then(() => {
      if (!alive || !ref.current) return;
      const ctx = ref.current.getContext("2d")!;
      ctx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(makeSprite(formation), 0, 0);
    });
    return () => { alive = false; };
  }, [formation]);
  return (
    <canvas
      ref={ref}
      width={SPRITE_SIZE}
      height={SPRITE_SIZE}
      style={{ width: size, height: size, imageRendering: "pixelated" }}
      aria-label={formation.name}
    />
  );
}

/** A new pixel navigation beacon replaces the old low-resolution ship structure. */
export function PixelShip({ scale = 4 }: { scale?: number }) {
  return <span className="flight-beacon" style={{ width: 9 * scale, height: 10 * scale }} aria-label="Your position"><i /><b /><em /></span>;
}
