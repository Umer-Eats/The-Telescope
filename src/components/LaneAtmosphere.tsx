"use client";
import { useEffect,useRef } from "react";
import { subscribeAnimation,motionTime } from "@/engine/animation-clock";
import { makeStars,drawStars,makeAsteroids,drawAsteroids } from "@/engine/cosmic-field";
export function LaneAtmosphere(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!,ctx=canvas.getContext('2d')!;let last=0,width=1,height=1;
    let stars=makeStars(1,1,0),rocks=makeAsteroids(1,1,true);
    const resize=()=>{const r=canvas.getBoundingClientRect();width=canvas.width=Math.max(1,Math.round(r.width));height=canvas.height=Math.max(1,Math.round(r.height));stars=makeStars(width,height,Math.max(40,Math.floor(width/14)));rocks=makeAsteroids(width,height,true);};
    const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
    const stop=subscribeAnimation(seconds=>{const t=motionTime(seconds),dt=last?Math.max(0,Math.min(.08,t-last)):0;last=t;ctx.clearRect(0,0,width,height);drawStars(ctx,stars,t,dt,height,3);drawAsteroids(ctx,rocks,dt,width,height);});
    return()=>{observer.disconnect();stop();};
  },[]);
  return <canvas ref={ref} className="lane-atmosphere" aria-hidden="true"/>;
}
