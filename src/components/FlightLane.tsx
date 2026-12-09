"use client";
import { useEffect, useMemo, useRef } from "react";
import type { Galaxy } from "@/game/galaxies";
import { drawWebb, projectWebb, WEBB_OPTICAL_AXIS } from "@/engine/webb-model";
import { subscribeAnimation, motionTime } from "@/engine/animation-clock";
import { flightNodes, flightScenery, flightPosition, approach, turnToward } from "@/engine/flight-motion";
import { PixelSprite } from "./PixelSprite";
import { PixelIcon } from "./GameUI";
import { LaneAtmosphere } from "./LaneAtmosphere";

type Props = { galaxy: Galaxy; stage: number; task: number; progress: number; completed: number; stardust: number; hyper: boolean; onExit: () => void };
export function FlightLane({ galaxy, stage, task, progress, completed, stardust, hyper, onExit }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const ship = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<(() => void) | undefined>(undefined);
  const destination = useRef({ stage, progress });
  destination.current = { stage, progress };
  const nodes = flightNodes(stage);
  const scenery = useMemo(() => {
    const formations = [...galaxy.ambient].sort((a,b)=>Math.sin(a.sprite.slot*17+stage*9+a.sprite.sheet*23)-Math.sin(b.sprite.slot*17+stage*9+b.sprite.sheet*23)).slice(0,9);
    return flightScenery(stage,formations.length).map((position,i)=>({...position,formation:formations[i]}));
  }, [galaxy,stage]);
  useEffect(() => {
    const canvas = ship.current!, ctx = canvas.getContext("2d")!;
    const art = document.createElement("canvas"); art.width = 252; art.height = 300;
    const artCtx = art.getContext("2d")!;
    let x = 5, angle = 0, last = 0, currentStage = destination.current.stage;
    const frame = (seconds: number) => {
      const time = motionTime(seconds), reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dt = last ? Math.min(.08, seconds-last) : 1/24; last = seconds;
      const state = destination.current;
      if (currentStage !== state.stage) { currentStage = state.stage; x = 5; }
      const target = flightPosition(state.progress, state.stage);
      x = reduced ? target : approach(x,target,dt,2.4);
      const bounds = track.current!.getBoundingClientRect();
      const nearby = flightNodes(state.stage).reduce((a,b) => Math.hypot((b.x-x)*bounds.width/100,(b.y-53)*bounds.height/100) < Math.hypot((a.x-x)*bounds.width/100,(a.y-53)*bounds.height/100) ? b : a);
      const desired = Math.atan2((nearby.y-53)*bounds.height,(nearby.x-x)*bounds.width);
      angle = reduced ? desired : turnToward(angle,desired,dt);
      const a = projectWebb(WEBB_OPTICAL_AXIS[0],time), b = projectWebb(WEBB_OPTICAL_AXIS[1],time);
      const baseAngle = Math.atan2(b[1]-a[1],b[0]-a[0]);
      canvas.style.left = `${x}%`;
      canvas.style.transform = `translate(-50%,-50%) rotate(${angle-baseAngle}rad)`;
      drawWebb(artCtx,time); ctx.clearRect(0,0,84,100); ctx.imageSmoothingEnabled = false; ctx.drawImage(art,0,0,84,100);
    };
    redraw.current = () => frame(last);
    const stop = subscribeAnimation(frame);
    return () => { redraw.current = undefined; stop(); };
  }, []);
  useEffect(() => { redraw.current?.(); }, [stage,progress]);
  return <div className={`lane flight-map ${hyper ? "lane-hyper" : ""}`}>
    <div className="lane-head"><span className="lane-galaxy"><small>Galaxy {stage+1}/3</small>{galaxy.name}</span><span className="lane-stardust"><PixelIcon name="star"/>{stardust}</span><button className="btn btn-small" onClick={onExit}>Exit</button></div>
    <div className="lane-track" ref={track} role="progressbar" aria-label={`Expedition through ${galaxy.name}`} aria-valuemin={0} aria-valuemax={3} aria-valuenow={completed} aria-valuetext={`${completed} of 3 formations explored. Next: ${galaxy.tasks[task].name}`}>
      <LaneAtmosphere/>
      <div className="lane-scenery" aria-hidden="true">{scenery.map(f=><div className="lane-distant" key={f.formation.id} style={{left:`${f.x}%`,top:`${f.y}%`,animationDelay:`${f.delay}s`}}><PixelSprite formation={f.formation} size={f.size} motionRate={1.8}/></div>)}</div>
      {galaxy.tasks.map((f,i)=><div key={f.id} className={`node ${i<completed ? "done" : i===task ? "current" : ""}`} style={{left:`${nodes[i].x}%`,top:`${nodes[i].y}%`}}><div className="waypoint-orbit" style={{animationDelay:`${-i*2}s`}}><PixelSprite formation={f} size={44} motionRate={1.8}/></div><span className="node-name">{f.name}</span>{i<completed && <PixelIcon name="check"/>}</div>)}
      <canvas ref={ship} width={84} height={100} className="lane-webb" aria-hidden="true"/>
    </div>
    <div className="lane-caption"><span>WEBB / EXPLORATION TRACK</span><a className="lane-read" href="#mission-reading">{completed}/3 EXPLORED <span aria-hidden="true">/</span> EXPAND READING VIEW ↓</a></div>
  </div>;
}
