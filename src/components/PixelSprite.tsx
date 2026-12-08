"use client";

import { useEffect, useRef } from "react";
import type { Formation } from "@/game/galaxies";
import { makeSprite, SPRITE_SIZE } from "@/engine/sprites";

/** A formation's procedurally drawn pixel-art sprite, shown crisp at any size. */
export function PixelSprite({ formation, size = 48 }: { formation: Formation; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    ctx.drawImage(makeSprite(formation), 0, 0);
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

const SHIP = [
  "....c....",
  "...ccc...",
  "...cbc...",
  "..ccbcc..",
  "..ccccc..",
  ".cccccrc.",
  ".cc.c.rc.",
  ".c..c..r.",
  "...fff...",
  "....f....",
];
const SHIP_COLORS: Record<string, string> = { c: "#dfe7f5", b: "#4cc9f0", r: "#ff5a7a", f: "#ffb347" };

/** The player's pixel-art spaceship (points right when rotated by the lane). */
export function PixelShip({ scale = 4 }: { scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.clearRect(0, 0, 9, SHIP.length);
    SHIP.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch === ".") return;
        ctx.fillStyle = SHIP_COLORS[ch];
        ctx.fillRect(x, y, 1, 1);
      })
    );
  }, []);
  return <canvas ref={ref} width={9} height={SHIP.length} style={{ width: 9 * scale, height: SHIP.length * scale, imageRendering: "pixelated" }} />;
}
