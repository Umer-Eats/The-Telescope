"use client";
import { useEffect, useRef } from "react";
import type { Formation } from "@/game/galaxies";
import { watchSprite, SPRITE_SIZE } from "@/engine/sprites";

/** Visible artwork is reconstructed at 24fps; offscreen atlas cards do no animation work. */
export function PixelSprite({ formation, size = 48, motionRate = 1 }: { formation: Formation; size?: number; motionRate?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !stop) stop = watchSprite(formation, sprite => {
        ctx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
        ctx.drawImage(sprite, 0, 0);
        if (canvas.dataset.renderer !== sprite.dataset.renderer) canvas.dataset.renderer = sprite.dataset.renderer || "poster";
      }, motionRate);
      else if (!entry.isIntersecting && stop) { stop(); stop = undefined; }
    }, { rootMargin: "60px" });
    observer.observe(canvas);
    return () => { observer.disconnect(); stop?.(); };
  }, [formation,motionRate]);
  return <canvas ref={ref} width={SPRITE_SIZE} height={SPRITE_SIZE} style={{ width: size, height: size, imageRendering: "pixelated" }} role="img" aria-label={`${formation.name}, animated pixel art`} />;
}
export function PixelShip({ scale = 4 }: { scale?: number }) {
  return <span className="flight-beacon" style={{ width: 9 * scale, height: 10 * scale }} aria-label="Your position"><i /><b /><em /></span>;
}
