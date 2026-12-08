"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Formation, Galaxy } from "@/game/galaxies";
import { SpaceEngine, type Mode } from "./space";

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
  const [mode, setModeState] = useState<Mode>("idle");
  const [passing, setPassing] = useState("");

  useEffect(() => {
    const e = new SpaceEngine(canvasRef.current!);
    e.onPass = setPassing;
    engine.current = e;
    return () => {
      e.destroy();
      engine.current = null;
    };
  }, []);

  const setMode = useCallback((m: Mode) => {
    engine.current?.setMode(m);
    setModeState(m);
  }, []);

  const api = useMemo<SpaceApi>(
    () => ({
      setMode,
      boost: (ms) => engine.current?.boost(ms),
      setGalaxy: (g) => engine.current?.setGalaxy(g),
      spawn: (f, big) => engine.current?.spawn(f, big),
    }),
    [setMode]
  );

  return (
    <Ctx.Provider value={api}>
      <canvas ref={canvasRef} className={`space-canvas ${mode === "hyper" ? "warp" : ""}`} aria-hidden="true" />
      <div className={`warp-overlay ${mode === "hyper" ? "on" : ""}`} aria-hidden="true" />
      {passing && <div className="passing">Now passing: {passing}</div>}
      <div className="app-layer">{children}</div>
    </Ctx.Provider>
  );
}
