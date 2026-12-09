import { dragPreviewPosition } from "./drag-position";
/** Text-only pointer transfer; no native drag bitmap or captured paper background. */
export function startSentenceTransfer(
  event: React.PointerEvent<HTMLElement>, sid: string, text: string,
  drop: (box: string, sid: string) => boolean, click: () => void,
) {
  if (event.button !== 0) return () => {};
  event.preventDefault();
  const start = { x:event.clientX, y:event.clientY };
  const source = event.currentTarget;
  let dragging = false, target: HTMLElement | null = null;
  let previewSide:"left"|"right"="right",previewWidth=0,previewHeight=0;
  const ghost = document.createElement("div");
  ghost.className = "sentence-transfer"; ghost.textContent = text; ghost.setAttribute("aria-hidden","true");
  ghost.style.left = "0px"; ghost.style.top = "0px";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clearTarget() { target?.classList.remove("transfer-over"); target = null; }
  function cleanup() {
    window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",up);
    window.removeEventListener("pointercancel",cancel); window.removeEventListener("keydown",key);
    window.removeEventListener("blur",cancel);
    source.classList.remove("transferring"); document.body.classList.remove("moving-sentence"); clearTarget();
  }
  function cancel() { cleanup(); ghost.remove(); }
  function key(e: KeyboardEvent) { if (e.key === "Escape") cancel(); }
  function move(e: PointerEvent) {
    if (e.pointerId !== event.pointerId) return;
    if (!dragging && Math.hypot(e.clientX-start.x,e.clientY-start.y)>5) {
      dragging = true; document.body.append(ghost); source.classList.add("transferring"); document.body.classList.add("moving-sentence");
      previewWidth=ghost.offsetWidth;previewHeight=ghost.offsetHeight;
    }
    if (!dragging) return;
    const position=dragPreviewPosition(e.clientX,e.clientY,previewWidth,previewHeight,window.innerWidth,window.innerHeight,previewSide);
    previewSide=position.side;ghost.dataset.side=previewSide;
    ghost.style.transform = `translate(${position.x}px,${position.y}px)`;
    const next = document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>("[data-dropbox]") ?? null;
    if (next !== target) { clearTarget(); target = next; target?.classList.add("transfer-over"); }
    // Allow a long task panel to scroll while carrying evidence to a lower box.
    const panel = document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>(".panel-inner");
    if (panel) { const r=panel.getBoundingClientRect(); if(e.clientY>r.bottom-42)panel.scrollTop+=12; else if(e.clientY<r.top+42)panel.scrollTop-=12; }
  }
  function up(e: PointerEvent) {
    if (e.pointerId !== event.pointerId) return;
    const box = target; cleanup();
    if (!dragging) { click(); ghost.remove(); return; }
    if (!box || !drop(box.dataset.dropbox!,sid)) {
      const animation=ghost.animate([{opacity:1},{opacity:0,transform:`${ghost.style.transform} scale(.95)`}],{duration:reduced?0:180});
      animation.onfinish=()=>ghost.remove(); return;
    }
    requestAnimationFrame(() => {
      const slots = Array.from(box.querySelectorAll<HTMLElement>("[data-pick-sid]"));
      const slot = slots.find(el=>el.dataset.pickSid===sid) ?? box;
      const from=ghost.getBoundingClientRect(), to=slot.getBoundingClientRect();
      const tx=from.left,ty=from.top;
      const animation=ghost.animate([
        {transform:`translate(${tx}px,${ty}px)`,opacity:1},
        {transform:`translate(${tx+to.left-from.left}px,${ty+to.top-from.top}px) scale(.92)`,opacity:0},
      ],{duration:reduced?0:300,easing:"cubic-bezier(.2,.7,.2,1)",fill:"forwards"});
      slot.animate([{opacity:.25,transform:"translateY(7px)"},{opacity:1,transform:"translateY(0)"}],{delay:reduced?0:120,duration:reduced?0:280});
      animation.onfinish=()=>ghost.remove();
    });
  }
  window.addEventListener("pointermove",move); window.addEventListener("pointerup",up);
  window.addEventListener("pointercancel",cancel); window.addEventListener("keydown",key);
  window.addEventListener("blur",cancel);
  return cancel;
}
