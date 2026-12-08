import type { Formation, Galaxy } from "@/game/galaxies";
import { makeSprite, SPRITE_SIZE } from "./sprites";

export type Mode = "idle" | "cruise" | "boost" | "hyper";

const SPEED: Record<Mode, number> = { idle: 3, cruise: 18, boost: 150, hyper: 560 };
/** The canvas is rendered at 1/PIXEL of the screen size and scaled up for a chunky pixel look. */
const PIXEL = 4;

type Star = { x: number; y: number; l: number; c: string };
type Obj = { sprite: HTMLCanvasElement; x: number; y: number; s: number; name: string };

export class SpaceEngine {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private stars: Star[] = [];
  private objs: Obj[] = [];
  private speed = SPEED.idle;
  private mode: Mode = "idle";
  private baseMode: Mode = "idle";
  private raf = 0;
  private last = 0;
  private ambientIn = 1.5;
  private ambient: Formation[] = [];
  private boostTimer: ReturnType<typeof setTimeout> | undefined;
  private reduced = false;
  private background: CanvasGradient | undefined;
  onPass?: (name: string) => void;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    this.resize();
    window.addEventListener("resize", this.resize);
    document.addEventListener("visibilitychange", this.visibility);
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.visibility);
    if (this.boostTimer) clearTimeout(this.boostTimer);
  }

  private visibility = () => {
    cancelAnimationFrame(this.raf);
    this.last = 0;
    if (!document.hidden) this.raf = requestAnimationFrame(this.frame);
  };

  private resize = () => {
    this.w = Math.ceil(window.innerWidth / PIXEL);
    this.h = Math.ceil(window.innerHeight / PIXEL);
    this.canvas.width = this.w;
    this.canvas.height = this.h;
    const count = Math.min(700, Math.floor((this.w * this.h) / 130));
    const cols = ["#ffffff", "#9be8ec", "#ffe9b8", "#b8a5eb", "#ed8acb"];
    this.background = this.ctx.createLinearGradient(0, 0, 0, this.h);
    this.background.addColorStop(0, "#04050d");
    this.background.addColorStop(1, "#080714");
    this.stars = Array.from({ length: count }, () => {
      const l = [0.25, 0.5, 1][Math.floor(Math.random() * 3)];
      return { x: Math.random() * this.w, y: Math.random() * this.h, l, c: cols[Math.floor(Math.random() * cols.length)] };
    });
  };

  setMode(m: Mode) {
    this.baseMode = m;
    this.mode = m;
  }

  /** Temporary burst of speed (the Boost button). */
  boost(ms = 2400) {
    if (this.boostTimer) clearTimeout(this.boostTimer);
    this.mode = "boost";
    this.boostTimer = setTimeout(() => (this.mode = this.baseMode), ms);
  }

  setGalaxy(g: Galaxy) {
    this.ambient = [...g.ambient, ...g.tasks];
  }

  /** Brings a formation drifting past the camera. */
  spawn(f: Formation, big = true) {
    const s = big ? 2 : 1;
    const size = SPRITE_SIZE * s;
    const x = Math.floor(this.w * (0.08 + Math.random() * 0.84) - size / 2);
    this.objs.push({ sprite: makeSprite(f), x, y: -size - 4, s, name: f.name });
    this.onPass?.(f.name);
  }

  private frame = (t: number) => {
    const dt = Math.min(0.05, (t - (this.last || t)) / 1000);
    this.last = t;
    const motion = this.reduced ? 0 : 1;
    const target = SPEED[this.mode] * motion;
    this.speed += (target - this.speed) * Math.min(1, dt * (this.mode === "hyper" ? 1.6 : 2.2));
    this.draw(dt);
    this.raf = requestAnimationFrame(this.frame);
  };

  private draw(dt: number) {
    const { ctx, w, h } = this;
    const warp = Math.min(1, this.speed / SPEED.hyper);

    ctx.fillStyle = "#04050d";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = this.background ?? "#04050d";
    ctx.fillRect(0, 0, w, h);

    // distant formations / ambient spawns
    this.ambientIn -= dt * Math.max(0.6, this.speed / 30);
    if (this.ambientIn <= 0 && this.ambient.length) {
      this.spawn(this.ambient[Math.floor(Math.random() * this.ambient.length)], Math.random() < 0.6);
      this.ambientIn = 5 + Math.random() * 4;
    }
    ctx.imageSmoothingEnabled = false;
    for (const o of this.objs) {
      o.y += this.speed * 0.55 * dt;
      ctx.globalAlpha = 0.92;
      ctx.drawImage(o.sprite, Math.round(o.x), Math.round(o.y), SPRITE_SIZE * o.s, SPRITE_SIZE * o.s);
    }
    ctx.globalAlpha = 1;
    this.objs = this.objs.filter((o) => o.y < h + 8);

    // star layers (streaks when fast)
    for (const s of this.stars) {
      s.y += this.speed * s.l * dt;
      if (s.y > h) {
        s.y -= h + 6;
        s.x = Math.random() * w;
      }
      ctx.fillStyle = s.c;
      ctx.globalAlpha = 0.35 + s.l * 0.65;
      const len = Math.min(70, Math.floor(this.speed * s.l * 0.07));
      if (len > 1) ctx.fillRect(Math.floor(s.x), Math.floor(s.y - len), 1, len + 1);
      else ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.l > 0.9 ? 2 : 1, s.l > 0.9 ? 2 : 1);
    }
    ctx.globalAlpha = 1;

    if (warp > 0.15) {
      const rg = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, Math.max(w, h) * 0.7);
      rg.addColorStop(0, `rgba(255,255,255,${0.35 * warp})`);
      rg.addColorStop(0.35, `rgba(120,200,255,${0.22 * warp})`);
      rg.addColorStop(1, `rgba(120,60,255,${0.18 * warp})`);
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
