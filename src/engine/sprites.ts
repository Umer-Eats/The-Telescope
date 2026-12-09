import type { Formation } from "@/game/galaxies";
import { subscribeAnimation, motionTime } from "./animation-clock";
import { renderPixelArt } from "./art-renderer";

/** 96 native pixels become crisp two-pixel clusters in the 192px atlas cards. */
export const SPRITE_SIZE = 96;
const sheets = new Map<number, Promise<HTMLImageElement | null>>();
const loaded = new Map<number, HTMLImageElement>();
const cache = new Map<string, { canvas: HTMLCanvasElement; formation: Formation; frame: number }>();
const KIND = { gas: 0, rocky: 1, ringed: 2, nebula: 3, cluster: 4, supernova: 5, comet: 6, galaxy: 7, "planet-candidate": 0 };

export function prepareSprites(formation: Formation): Promise<HTMLImageElement | null> {
  const sheet = formation.sprite.sheet;
  const existing = sheets.get(sheet);
  if (existing) return existing;
  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => {
      loaded.set(sheet, image);
      for (const entry of cache.values()) if (entry.formation.sprite.sheet === sheet) paintPoster(entry.canvas, entry.formation, image);
      resolve(image);
    };
    image.onerror = () => { sheets.delete(sheet); resolve(null); };
    image.src = `/art/formations-natural-${sheet}.png`;
  });
  sheets.set(sheet, promise);
  return promise;
}
function paintPoster(canvas: HTMLCanvasElement, formation: Formation, image: HTMLImageElement) {
  const ctx = canvas.getContext("2d")!;
  const cellW = image.naturalWidth / 3, cellH = image.naturalHeight / 3;
  const slot = formation.sprite.slot;
  ctx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, (slot % 3) * cellW, Math.floor(slot / 3) * cellH, cellW, cellH, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
}
const spriteKey = (formation: Formation, rate: number) => rate === 1 ? formation.id : `${formation.id}@${rate}`;
export function makeSprite(formation: Formation, rate = 1): HTMLCanvasElement {
  const key = spriteKey(formation,rate);
  const hit = cache.get(key);
  if (hit) return hit.canvas;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SPRITE_SIZE;
  cache.set(key, { canvas, formation, frame: -1 });
  const image = loaded.get(formation.sprite.sheet);
  if (image) paintPoster(canvas, formation, image);
  else void prepareSprites(formation);
  return canvas;
}
/** Shared by the atlas, waypoints and stage background; one render per object per tick. */
export function watchSprite(formation: Formation, onFrame: (canvas: HTMLCanvasElement) => void, rate = 1): () => void {
  const canvas = makeSprite(formation,rate);
  let alive = true;
  let unsubscribe: (() => void) | undefined;
  void prepareSprites(formation).then(image => {
    if (!alive || !image) return;
    unsubscribe = subscribeAnimation(seconds => {
      const time = motionTime(seconds)*rate;
      const entry = cache.get(spriteKey(formation,rate))!;
      const frame = Math.floor(time * 24);
      if (entry.frame !== frame) {
        const { slot, sheet } = formation.sprite;
        renderPixelArt(image, [(slot % 3) / 3, Math.floor(slot / 3) / 3, 1 / 3, 1 / 3], KIND[formation.kind], (sheet - 1) * 9 + slot + 1, time, canvas);
        entry.frame = frame;
      }
      onFrame(canvas);
    });
  });
  return () => { alive = false; unsubscribe?.(); };
}
