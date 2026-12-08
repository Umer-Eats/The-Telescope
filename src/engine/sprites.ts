import type { Formation } from "@/game/galaxies";

export const SPRITE_SIZE = 192;
const sheets = new Map<number, Promise<HTMLImageElement | null>>();
const loaded = new Map<number, HTMLImageElement>();
const cache = new Map<string, { canvas: HTMLCanvasElement; formation: Formation }>();

/** Each named formation has its own artwork cell, never a hue-shifted generic sprite. */
export function prepareSprites(formation: Formation): Promise<HTMLImageElement | null> {
  const sheet = formation.sprite.sheet;
  const existing = sheets.get(sheet);
  if (existing) return existing;
  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => {
      loaded.set(sheet, image);
      for (const entry of cache.values()) if (entry.formation.sprite.sheet === sheet) paint(entry.canvas, entry.formation, image);
      resolve(image);
    };
    image.onerror = () => { sheets.delete(sheet); resolve(null); };
    image.src = `/art/formations-natural-${sheet}.png`;
  });
  sheets.set(sheet, promise);
  return promise;
}
function paint(canvas: HTMLCanvasElement, formation: Formation, image: HTMLImageElement) {
  const ctx = canvas.getContext("2d")!;
  const cellW = image.naturalWidth / 3, cellH = image.naturalHeight / 3;
  const slot = formation.sprite.slot;
  ctx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, (slot % 3) * cellW, Math.floor(slot / 3) * cellH, cellW, cellH, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
}
export function makeSprite(formation: Formation): HTMLCanvasElement {
  const hit = cache.get(formation.id);
  if (hit) return hit.canvas;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SPRITE_SIZE;
  cache.set(formation.id, { canvas, formation });
  const image = loaded.get(formation.sprite.sheet);
  if (image) paint(canvas, formation, image);
  else void prepareSprites(formation);
  return canvas;
}
