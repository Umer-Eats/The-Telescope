/** One clock for every artwork surface; offscreen components unsubscribe. */
type Frame = (seconds: number) => void;
const clients = new Set<Frame>();
let raf = 0;
let last = -Infinity;
let origin = 0;
let media: MediaQueryList | null = null;
function tick(now: number) {
  raf = 0;
  if (!origin) origin = now;
  if (now - last >= 1000 / 24) {
    last = now;
    const seconds = (now - origin) / 1000;
    for (const frame of clients) frame(seconds);
  }
  if (clients.size && !document.hidden && !media?.matches) raf = requestAnimationFrame(tick);
}
function resume() {
  cancelAnimationFrame(raf);
  raf = 0;
  last = -Infinity;
  if (clients.size && !document.hidden) raf = requestAnimationFrame(tick);
}
export function subscribeAnimation(frame: Frame): () => void {
  if (!media) {
    media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
  }
  clients.add(frame);
  frame(media.matches ? 0 : Math.max(0, (performance.now() - (origin || performance.now())) / 1000));
  if (!raf && !document.hidden && !media.matches) raf = requestAnimationFrame(tick);
  return () => {
    clients.delete(frame);
    if (!clients.size) { cancelAnimationFrame(raf); raf = 0; }
  };
}
export function motionTime(seconds: number): number {
  return media?.matches ? 0 : seconds;
}
