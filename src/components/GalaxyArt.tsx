"use client";
import { useEffect, useRef } from "react";
import { subscribeAnimation, motionTime } from "@/engine/animation-clock";
import { renderPixelArt } from "@/engine/art-renderer";

/** Differential stellar orbits and dust currents, rebuilt within the galaxy every frame. */
export function GalaxyArt() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let stop: (() => void) | undefined;
    let alive = true;
    const image = new Image();
    image.onload = () => {
      if (!alive) return;
      stop = subscribeAnimation(t => {
        if (!renderPixelArt(image, [0, 0, 1, 1], 7, 81, motionTime(t), canvas)) {
          const ctx = canvas.getContext("2d")!;
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        }
      });
    };
    image.src = "/art/observatory-galaxy-natural.png";
    return () => { alive = false; image.onload = null; stop?.(); };
  }, []);
  return <div className="pixel-galaxy-scene"><canvas ref={ref} width={432} height={272} className="living-galaxy" aria-hidden="true" /></div>;
}
