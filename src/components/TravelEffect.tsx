"use client";
import { useEffect,useRef } from "react";
import { drawTravelFrame } from "@/engine/travel-renderer";
import { travelProgress } from "@/engine/travel-motion";
export type TravelEvent={id:number;kind:"boost"|"hyper";duration:number};
/** Low-resolution foreground particles give acceleration a visible pixel-art tunnel. */
export function TravelEffect({event,onComplete}:{event:TravelEvent;onComplete:()=>void}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!,ctx=canvas.getContext('2d')!;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width=canvas.width=Math.ceil(innerWidth/3),height=canvas.height=Math.ceil(innerHeight/3);
    const duration=reduced?700:event.duration;
    const start=performance.now();let raf=0;
    function frame(now:number){
      const p=travelProgress(now,start,duration);
      if(reduced)ctx.clearRect(0,0,width,height);
      else drawTravelFrame(ctx,p,event.kind,width,height);
      if(p<1)raf=requestAnimationFrame(frame);else onComplete();
    }
    raf=requestAnimationFrame(frame);return()=>cancelAnimationFrame(raf);
  },[event,onComplete]);
  return <div className={`travel-effect travel-${event.kind}`} aria-hidden="true"><canvas ref={ref}/><div className="travel-title"><span>{event.kind==='hyper'?'HYPER JUMP':'BOOST ENGAGED'}</span><small>{event.kind==='hyper'?'Traversing the starfield':'Accelerating to the next discovery'}</small></div></div>;
}
