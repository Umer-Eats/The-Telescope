import type { Formation, Galaxy } from "@/game/galaxies";
import { makeSprite, watchSprite } from "./sprites";
import { advanceVertical } from "./space-motion";

export type Mode = "idle" | "cruise" | "boost" | "hyper";
const SPEED: Record<Mode, number> = { idle: 19, cruise: 30, boost: 85, hyper: 210 };
type Star = { x: number; y: number; depth: number; phase: number; size: number };
type Obj = { sprite: HTMLCanvasElement; x: number; y: number; size: number; phase: number; release: () => void };

/** Subpixel currents at native resolution; all expensive artwork is cached. */
export class SpaceEngine {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private stars: Star[] = [];
  private objs: Obj[] = [];
  private mode: Mode = "idle";
  private baseMode: Mode = "idle";
  private speed = SPEED.idle;
  private raf = 0;
  private last = 0;
  private elapsed = 0;
  private ambientIn = 12;
  private ambient: Formation[] = [];
  private boostTimer: ReturnType<typeof setTimeout> | undefined;
  private media = window.matchMedia("(prefers-reduced-motion: reduce)");
  onPass?: (name: string) => void;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d", { alpha: true })!;
    this.resize();
    window.addEventListener("resize", this.resize);
    document.addEventListener("visibilitychange", this.visibility);
    this.media.addEventListener("change", this.visibility);
    this.raf = requestAnimationFrame(this.frame);
  }
  destroy() {
    cancelAnimationFrame(this.raf);
    this.objs.forEach(o => o.release());
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.visibility);
    this.media.removeEventListener("change", this.visibility);
    if (this.boostTimer) clearTimeout(this.boostTimer);
  }
  private visibility = () => {
    cancelAnimationFrame(this.raf);
    this.last = 0;
    if (!document.hidden) this.raf = requestAnimationFrame(this.frame);
  };
  private resize = () => {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.stars = Array.from({ length: Math.min(210, Math.floor(this.w * this.h / 5500)) }, () => ({
      x: Math.random() * this.w, y: Math.random() * this.h,
      depth: .2 + Math.random() * .8, phase: Math.random() * Math.PI * 2, size: Math.random() > .9 ? 2 : 1,
    }));
    this.draw(0);
  };
  setMode(m: Mode) {
    this.mode = this.baseMode = m;
    if (m === "idle") {
      if (this.boostTimer) clearTimeout(this.boostTimer);
      this.objs.forEach(o => o.release());
      this.objs = [];
      this.ambient = [];
      this.ambientIn = 12;
      this.onPass?.("");
    }
  }
  boost(ms = 2400) {
    if (this.baseMode === "idle") return;
    if (this.boostTimer) clearTimeout(this.boostTimer);
    this.mode = "boost";
    this.boostTimer = setTimeout(() => { this.mode = this.baseMode; }, ms);
  }
  setGalaxy(g: Galaxy) { this.ambient = [...g.ambient]; this.objs.forEach(o => o.release()); this.objs = []; this.ambientIn = 12; }
  spawn(f: Formation, big = true) {
    if (this.baseMode === "idle") return;
    const size = big ? 140 : 80;
    // Formations stay at the edges of the workspace, away from the reading surface.
    this.objs.push({ release: watchSprite(f, () => {}), sprite: makeSprite(f), x: Math.random() < .5 ? -size * .4 : this.w - size * .6, y: -size, size, phase: Math.random() * 6 });
    while (this.objs.length > 4) this.objs.shift()!.release();
    this.onPass?.(f.name);
  }
  private frame = (t: number) => {
    const dt = this.media.matches ? 0 : Math.min(.035, (t - (this.last || t)) / 1000);
    this.last = t;
    this.elapsed += dt;
    this.speed += (SPEED[this.mode] - this.speed) * (1 - Math.exp(-dt * 2));
    this.draw(dt);
    if (!this.media.matches && !document.hidden) this.raf = requestAnimationFrame(this.frame);
  };
  private draw(dt: number) {
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    if (this.baseMode !== "idle" && !this.media.matches) {
      this.ambientIn -= dt;
      if (this.ambientIn <= 0 && this.ambient.length) {
        this.spawn(this.ambient[Math.floor(Math.random() * this.ambient.length)], false);
        this.ambientIn = 18;
      }
    }
    for (const o of this.objs) {
      o.y += this.speed * dt * .4;
      ctx.globalAlpha = .35;
      ctx.drawImage(o.sprite, o.x, o.y, o.size, o.size);
    }
    this.objs = this.objs.filter(o => { if (o.y < h + o.size) return true; o.release(); return false; });
    for (const s of this.stars) {
      s.y = advanceVertical(s.y, this.speed * s.depth * dt, h);
      ctx.globalAlpha = (.18 + s.depth * .4) * (.85 + .15 * Math.sin(this.elapsed * .4 + s.phase));
      ctx.fillStyle = s.depth > .7 ? "#eee6d7" : "#c5ced4";
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }
}
