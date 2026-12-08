"use client";
import { useEffect, useRef } from "react";
import { subscribeAnimation, motionTime } from "@/engine/animation-clock";
import { drawWebb } from "@/engine/webb-model";

export function Telescope() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    return subscribeAnimation(t => drawWebb(ctx, motionTime(t)));
  }, []);
  return <div className="webb-telescope" aria-hidden="true"><canvas ref={ref} width={252} height={300} className="webb-canvas" /><span className="webb-label">WEBB / DEEP SPACE OBSERVATORY</span></div>;
}
