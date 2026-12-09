"use client";
import { useEffect,useRef } from "react";
import { drawTravelFrame,drawTravelBodies } from "@/engine/travel-renderer";
import { travelProgress } from "@/engine/travel-motion";
import { PixelIcon } from "./GameUI";
import type { Formation } from "@/game/galaxies";
import { makeSprite,watchSprite } from "@/engine/sprites";
export type BoostReward={earned:number;possible:number;task:string;ungraded?:boolean};
export type TravelEvent={id:number;kind:"boost"|"hyper";duration:number;reward?:BoostReward;formations?:Formation[]};
/** Low-resolution foreground particles give acceleration a visible pixel-art tunnel. */
export function TravelEffect({event,onComplete}:{event:TravelEvent;onComplete:()=>void}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!,ctx=canvas.getContext('2d')!;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width=canvas.width=Math.ceil(innerWidth/3),height=canvas.height=Math.ceil(innerHeight/3);
    const duration=reduced&&!event.reward?700:event.duration;
    if(reduced){const timer=setTimeout(onComplete,duration);return()=>clearTimeout(timer);}
    const formations=(event.formations??[]).slice(0,5);
    const bodies=formations.map(f=>makeSprite(f));
    const release=formations.map(f=>watchSprite(f,()=>{}));
    const start=performance.now();let raf=0;
    function frame(now:number){
      const p=travelProgress(now,start,duration);
      if(reduced)ctx.clearRect(0,0,width,height);
      else {drawTravelFrame(ctx,p,event.kind,width,height);drawTravelBodies(ctx,bodies,p,event.kind,width,height);}
      if(p<1)raf=requestAnimationFrame(frame);else onComplete();
    }
    raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);release.forEach(stop=>stop());};
  },[event,onComplete]);
  return <div className={`travel-effect travel-${event.kind}`} aria-hidden={event.reward?undefined:true}><canvas ref={ref} aria-hidden="true"/><div className="travel-title"><span>{event.kind==='hyper'?'HYPER JUMP':'BOOST ENGAGED'}</span>{event.reward?<div className="boost-reward" role="status" aria-live="polite"><small className="boost-task">{event.reward.task}</small><strong><PixelIcon name="star"/>{event.reward.ungraded?'Pending':event.reward.earned}<span> / {event.reward.possible}</span></strong><small>{event.reward.ungraded?'STARDUST · AWAITING GRADING':'STARDUST EARNED THIS TASK'}</small></div>:<small>{event.kind==='hyper'?'Traversing the starfield':'Calculating your Stardust…'}</small>}</div></div>;
}
