import type { Formation } from "@/game/galaxies";

export const SPRITE_SIZE = 48;
const cache = new Map<string, HTMLCanvasElement>();

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(x: number, y: number, seed: number) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise(x: number, y: number, seed: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const fbm = (x: number, y: number, s: number) =>
  vnoise(x, y, s) * 0.55 + vnoise(x * 2, y * 2, s + 7) * 0.3 + vnoise(x * 4, y * 4, s + 13) * 0.15;

/** Draws a tiny pixel-art sprite for a formation (48x48, palette-limited, deterministic per seed). */
export function makeSprite(f: Formation): HTMLCanvasElement {
  const hit = cache.get(f.id);
  if (hit) return hit;

  const S = SPRITE_SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  const R = rng(f.seed);
  const pal = f.palette;
  const last = pal.length - 1;
  const c = S / 2;
  const P = (x: number, y: number, col: string) => {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  };

  const planet = (r: number, banded: boolean, ox = 0, oy = 0) => {
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - c - ox;
        const dy = y + 0.5 - c - oy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / r) ** 2));
        const light = ((-dx - dy) / r) * 0.5 + nz * 0.5;
        let idx = light > 0.6 ? 0 : light > 0.35 ? 1 : light > 0.1 ? 2 : 3;
        if (banded) {
          const band = Math.floor((y + (f.seed % 5)) / 3 + Math.sin(y * 0.55) * 0.7) % 2 === 0 ? 0 : 1;
          idx += band;
        } else if (hash2(x, y, f.seed) < 0.07) idx += 1;
        if (d > r - 1) idx = last;
        P(x, y, pal[Math.min(last, idx)]);
      }
  };

  switch (f.kind) {
    case "gas":
      planet(S * 0.38, true);
      break;
    case "rocky":
      planet(S * 0.34, false);
      break;
    case "ringed": {
      const ring = (front: boolean) => {
        for (let y = 0; y < S; y++)
          for (let x = 0; x < S; x++) {
            const dx = x + 0.5 - c;
            const dy = y + 0.5 - c - dx * 0.22;
            const d = Math.hypot(dx / (S * 0.48), dy / (S * 0.13));
            if (d < 0.68 || d > 1) continue;
            const isFront = dy >= 0;
            if (isFront !== front) continue;
            P(x, y, pal[d > 0.86 ? 2 : d > 0.78 ? 1 : 0]);
          }
      };
      ring(false);
      planet(S * 0.25, true);
      ring(true);
      break;
    }
    case "nebula": {
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const fall = 1 - Math.hypot(x - c, y - c) / (S * 0.52);
          if (fall <= 0) continue;
          const d = fbm(x / 7, y / 7, f.seed) * fall * 1.7;
          if (d < 0.42) continue;
          const band = d > 0.85 ? 2 : d > 0.62 ? 1 : 0;
          P(x, y, pal[Math.min(last - 1, band)]);
        }
      for (let i = 0; i < 26; i++) P(R() * S, R() * S, pal[last]);
      break;
    }
    case "cluster": {
      for (let i = 0; i < 260; i++) {
        const a = R() * Math.PI * 2;
        const r = Math.abs(R() + R() + R() - 1.5) * S * 0.3;
        const col = r < S * 0.07 ? pal[last] : pal[Math.floor(R() * last)];
        P(c + Math.cos(a) * r, c + Math.sin(a) * r, col);
      }
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) <= 2) P(c + x, c + y, pal[last]);
      break;
    }
    case "spiral": {
      for (let i = 0; i < 900; i++) {
        const t = R() * 3.4;
        const arm = (i % 2) * Math.PI;
        const r = 3 + t * S * 0.11;
        const a = t * 1.7 + arm + (R() - 0.5) * 0.55;
        const col = r < S * 0.14 ? pal[last] : R() < 0.7 ? pal[0] : pal[1];
        P(c + Math.cos(a) * r, c + Math.sin(a) * r * 0.72, col);
      }
      for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 9) P(c + x, c + y * 0.7, pal[2]);
      for (let i = 0; i < 12; i++) P(R() * S, R() * S, pal[last]);
      break;
    }
    case "elliptical": {
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const dx = x + 0.5 - c;
          const dy = y + 0.5 - c;
          const rx = dx * 0.9 + dy * 0.45;
          const ry = -dx * 0.45 + dy * 0.9;
          const d = Math.hypot(rx / (S * 0.42), ry / (S * 0.26));
          if (d >= 1) continue;
          if (R() > (1 - d) * 1.5 + 0.12) continue;
          P(x, y, pal[d < 0.25 ? last : d < 0.55 ? 1 : 0]);
        }
      break;
    }
    case "supernova": {
      for (let i = 0; i < 320; i++) {
        const a = R() * Math.PI * 2;
        const r = S * (0.28 + (R() - 0.5) * 0.14);
        P(c + Math.cos(a) * r, c + Math.sin(a) * r, pal[R() < 0.5 ? 0 : 1]);
      }
      for (let i = 0; i < 16; i++) {
        const a = R() * Math.PI * 2;
        for (let k = 4; k < S * 0.34; k += 1 + Math.floor(R() * 2)) P(c + Math.cos(a) * k, c + Math.sin(a) * k, pal[2]);
      }
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) P(c + x, c + y, pal[last]);
      break;
    }
    case "pulsar": {
      for (let k = -S / 2; k < S / 2; k++) {
        const x = c + k * 0.32;
        P(x, c + k, pal[1]);
        P(x + 1, c + k, pal[0]);
      }
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2;
        P(c + Math.cos(a) * S * 0.2, c + Math.sin(a) * S * 0.07 * 1.4, pal[0]);
      }
      for (let y = -2; y <= 1; y++) for (let x = -2; x <= 1; x++) P(c + x, c + y, pal[last]);
      break;
    }
    case "blackhole": {
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const dx = x + 0.5 - c;
          const dy = y + 0.5 - c;
          const d = Math.hypot(dx / (S * 0.45), dy / (S * 0.13));
          if (d < 0.45 || d > 1) continue;
          P(x, y, pal[d < 0.62 ? 2 : d < 0.8 ? 1 : 0]);
        }
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const d = Math.hypot(x + 0.5 - c, y + 0.5 - c);
          if (d < S * 0.13) P(x, y, "#000000");
          else if (d < S * 0.13 + 1.2) P(x, y, pal[0]);
        }
      break;
    }
    case "comet": {
      const hx = S * 0.7;
      const hy = S * 0.7;
      for (let i = 0; i < 520; i++) {
        const t = R() * S * 0.78;
        const spread = (R() - 0.5) * t * 0.35;
        const x = hx - t * 0.707 - spread * 0.707;
        const y = hy - t * 0.707 + spread * 0.707;
        P(x, y, t < S * 0.22 ? pal[1] : pal[0]);
      }
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 16) P(hx + x, hy + y, pal[last]);
      break;
    }
    case "asteroids": {
      for (let i = 0; i < 16; i++) {
        const x = 4 + R() * (S - 8);
        const y = 4 + R() * (S - 8);
        const r = 1 + Math.floor(R() * 3);
        for (let yy = -r; yy <= r; yy++)
          for (let xx = -r; xx <= r; xx++)
            if (xx * xx + yy * yy <= r * r + (R() < 0.3 ? 1 : 0)) P(x + xx, y + yy, pal[(xx + yy < 0 ? 0 : Math.floor(R() * pal.length)) % pal.length]);
      }
      break;
    }
  }

  cache.set(f.id, canvas);
  return canvas;
}
