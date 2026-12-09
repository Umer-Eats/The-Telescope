"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Formation, Galaxy } from "@/game/galaxies";
import { SpaceEngine, type Mode } from "./space";
import { TravelEffect,type TravelEvent } from "@/components/TravelEffect";

type SpaceApi = {
  setMode: (m: Mode) => void;
  boost: (ms?: number) => void;
  setGalaxy: (g: Galaxy) => void;
  spawn: (f: Formation, big?: boolean) => void;
};

const Ctx = createContext<SpaceApi>({ setMode() {}, boost() {}, setGalaxy() {}, spawn() {} });
export const useSpace = () => useContext(Ctx);

/** Renders the pixel-art space background behind the whole app and exposes controls to the game. */
export function SpaceProvider({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<SpaceEngine | null>(null);
  const desiredMode = useRef<Mode>("idle");
  const desiredGalaxy = useRef<Galaxy | null>(null);
  const queuedSpawn = useRef<{ formation: Formation; big?: boolean } | null>(null);
  const [mode, setModeState] = useState<Mode>("idle");
  const [passing, setPassing] = useState("");
  const [travel,setTravel]=useState<TravelEvent|null>(null);
  const travelId=useRef(0);
  const clearTravel=useCallback(()=>setTravel(null),[]);

  useEffect(() => {
    const e = new SpaceEngine(canvasRef.current!);
    e.onPass = setPassing;
    engine.current = e;
    if (desiredGalaxy.current) e.setGalaxy(desiredGalaxy.current);
    e.setMode(desiredMode.current);
    if (queuedSpawn.current) e.spawn(queuedSpawn.current.formation, queuedSpawn.current.big);
    return () => {
      e.destroy();
      engine.current = null;
    };
  }, []);

  const setMode = useCallback((m: Mode) => {
    if(m==='hyper')setTravel({id:++travelId.current,kind:'hyper',duration:4200});
    if(m==='idle')setTravel(null);
    desiredMode.current = m;
    if (m === "idle") { desiredGalaxy.current = null; queuedSpawn.current = null; }
    engine.current?.setMode(m);
    setModeState(m);
  }, []);

  const api = useMemo<SpaceApi>(
    () => ({
      setMode,
      boost: (ms=1900) => {engine.current?.boost(ms);setTravel({id:++travelId.current,kind:'boost',duration:ms});},
      setGalaxy: (g) => { desiredGalaxy.current = g; engine.current?.setGalaxy(g); },
      spawn: (f, big) => { queuedSpawn.current = { formation: f, big }; engine.current?.spawn(f, big); },
    }),
    [setMode]
  );

  return (
    <Ctx.Provider value={api}>
      <canvas ref={canvasRef} className={`space-canvas ${mode === "hyper" ? "warp" : ""}`} aria-hidden="true" />
      <div className={`warp-overlay ${mode === "hyper" ? "on" : ""}`} aria-hidden="true" />
      {passing && <div className="passing">Now passing: {passing}</div>}
      <div className="app-layer">{children}</div>
      {travel&&<TravelEffect key={travel.id} event={travel} onComplete={clearTravel}/>}
    </Ctx.Provider>
  );
}
