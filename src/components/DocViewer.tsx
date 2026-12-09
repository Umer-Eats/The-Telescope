"use client";

import { useEffect, useRef } from "react";
import type { Doc } from "@/game/types";
import { startSentenceTransfer } from "@/engine/sentence-transfer";

export type Hl = { sid: string; start: number; end: number; color: number };
export type NewHl = { sid: string; start: number; end: number; text: string };

type Props = {
  doc: Doc;
  mode: "drag" | "highlight" | "plain";
  picked: Set<string>;
  highlights: Hl[];
  reveal: Set<string>;
  locked: boolean;
  onSentenceClick: (sid: string) => void;
  onSentenceDrop: (boxId: string, sid: string) => boolean;
  onHighlight: (h: NewHl[]) => void;
};

function Marked({ text, hls }: { text: string; hls: Hl[] }) {
  if (!hls.length) return <>{text}</>;
  const sorted = [...hls].sort((a, b) => a.start - b.start);
  const out: React.ReactNode[] = [];
  let pos = 0;
  sorted.forEach((h, i) => {
    const s = Math.max(h.start, pos);
    if (h.end <= s) return;
    if (s > pos) out.push(text.slice(pos, s));
    out.push(
      <mark key={i} className={`hm hm${h.color % 3}`}>
        {text.slice(s, h.end)}
      </mark>
    );
    pos = h.end;
  });
  if (pos < text.length) out.push(text.slice(pos));
  return <>{out}</>;
}

/** The white-paper document with per-sentence interaction. */
export function DocViewer({ doc, mode, picked, highlights, reveal, locked, onSentenceClick, onSentenceDrop, onHighlight }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const cancelDrag = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => cancelDrag.current?.(), [doc.id,mode,locked]);

  function handleMouseUp() {
    if (mode !== "highlight" || locked) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0 || !root.current) return;
    const r = sel.getRangeAt(0);
    const found: NewHl[] = [];
    root.current.querySelectorAll<HTMLElement>("[data-sid]").forEach((span) => {
      if (!r.intersectsNode(span)) return;
      const full = span.textContent ?? "";
      let start = 0;
      let end = full.length;
      if (span.contains(r.startContainer)) {
        const pr = document.createRange();
        pr.selectNodeContents(span);
        pr.setEnd(r.startContainer, r.startOffset);
        start = pr.toString().length;
      }
      if (span.contains(r.endContainer)) {
        const pr = document.createRange();
        pr.selectNodeContents(span);
        pr.setEnd(r.endContainer, r.endOffset);
        end = pr.toString().length;
      }
      const text = full.slice(start, end).trim();
      if (text.length >= 3) found.push({ sid: span.dataset.sid!, start, end, text });
    });
    sel.removeAllRanges();
    if (found.length) onHighlight(found);
  }

  return (
    <article className="paper" ref={root} onMouseUp={handleMouseUp}>
      <h3 className="paper-title">
        <b>{doc.label}</b>: <i>{doc.source}</i>
      </h3>
      {doc.paragraphs.map((para, pi) => (
        <p key={pi}>
          {para.map((s) => {
            const isPicked = picked.has(s.id);
            const cls = [
              "sent",
              mode === "drag" && !isPicked ? "hl" : "",
              mode === "drag" && !locked ? "grab" : "",
              isPicked && mode === "drag" ? "picked" : "",
              reveal.has(s.id) ? "reveal" : "",
            ]
              .filter(Boolean)
              .join(" ");
            const hls = highlights.filter((h) => h.sid === s.id);
            return (
              <span key={s.id}>
                <span
                  data-sid={s.id}
                  className={cls}
                  role={mode === "drag" && !locked ? "button" : undefined}
                  tabIndex={mode === "drag" && !locked ? 0 : undefined}
                  aria-pressed={mode === "drag" ? isPicked : undefined}
                  onPointerDown={(e) => {
                    if (mode !== "drag" || locked) return;
                    cancelDrag.current?.();
                    cancelDrag.current = startSentenceTransfer(e,s.id,s.text,onSentenceDrop,()=>onSentenceClick(s.id));
                  }}
                  onKeyDown={e => { if(mode === "drag" && !locked && (e.key === "Enter" || e.key === " ")){e.preventDefault();onSentenceClick(s.id);} }}
                >
                  <Marked text={s.text} hls={hls} />
                </span>{" "}
              </span>
            );
          })}
        </p>
      ))}
    </article>
  );
}
