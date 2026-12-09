import type { Formation, Galaxy } from "@/game/galaxies";
import { makeSprite, watchSprite } from "./sprites";
import { makeStars, drawStars, makeAsteroids, drawAsteroids, drawFormationAura, type CosmicStar, type Asteroid } from "./cosmic-field";
import { FORMATIONS } from "@/game/galaxies";
import { placeBackdrop, backdropDepth } from "./space-layout";

export type Mode = "idle" | "cruise" | "boost" | "hyper";
const SPEED: Record<Mode, number> = { idle: 19, cruise: 30, boost: 85, hyper: 210 };
type Obj = { sprite: HTMLCanvasElement; x: number; y: number; size: number; opacity: number; speed: number; phase: number; release: () => void };

/** Subpixel currents at native resolution; all expensive artwork is cached. */
export class SpaceEngine {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private stars: CosmicStar[] = [];
  private asteroids: Asteroid[] = [];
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
    this.stars = makeStars(this.w,this.h,Math.min(240,Math.floor(this.w*this.h/4200)));
    this.asteroids = makeAsteroids(this.w,this.h);
    this.draw(0);
  };
  setMode(m: Mode) {
    this.mode = this.baseMode = m;
    if (m === "idle") {
      if (this.boostTimer) clearTimeout(this.boostTimer);
      this.objs.forEach(o => o.release());
      this.objs = [];
      this.ambient = [...FORMATIONS];
      this.ambientIn = 5;
      this.onPass?.("");
      for (let i = 0; i < 4; i++) {
        this.spawn(this.ambient[Math.floor(Math.random() * this.ambient.length)], false, true);
      }
    }
  }
  boost(ms = 2400) {
    if (this.baseMode === "idle") return;
    if (this.boostTimer) clearTimeout(this.boostTimer);
    this.mode = "boost";
    this.boostTimer = setTimeout(() => { this.mode = this.baseMode; }, ms);
  }
  setGalaxy(g: Galaxy) { this.ambient = [...g.ambient]; this.objs.forEach(o => o.release()); this.objs = []; this.ambientIn = 12; }
  spawn(f: Formation, big = true, initial = false) {
    const body = backdropDepth();
    const size = big ? 65 : body.size;
    const position = placeBackdrop(this.w,this.h,this.objs,size,initial);
    this.objs.push({ release: watchSprite(f, () => {}), sprite: makeSprite(f), ...position, size, opacity:body.opacity, speed:body.speed, phase:Math.random()*6 });
    while (this.objs.length > 7) this.objs.shift()!.release();
    if (this.baseMode !== "idle") this.onPass?.(f.name);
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
    if (!this.media.matches) {
      this.ambientIn -= dt;
      if (this.ambientIn <= 0 && this.ambient.length) {
        // Keep visible bodies until they leave naturally; density limits never
        // evict a distant object halfway through its pass.
        if (this.objs.length < 7) this.spawn(this.ambient[Math.floor(Math.random() * this.ambient.length)], false);
        this.ambientIn = 7+Math.random()*10;
      }
    }
    for (const o of this.objs) {
      o.y += this.speed * dt * o.speed;
      drawFormationAura(ctx,o.x+o.size/2,o.y+o.size/2,o.size,this.elapsed,o.phase);
      ctx.globalAlpha = o.opacity;
      ctx.drawImage(o.sprite, o.x, o.y, o.size, o.size);
    }
    this.objs = this.objs.filter(o => { if (o.y < h + o.size) return true; o.release(); return false; });
    drawStars(ctx,this.stars,this.elapsed,dt,h,this.speed);
    drawAsteroids(ctx,this.asteroids,dt,w,h,this.mode==='hyper'?3:this.mode==='boost'?1.8:1);
    ctx.globalAlpha = 1;
  }
}
