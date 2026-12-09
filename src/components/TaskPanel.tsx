"use client";

import { useState } from "react";
import type { Paper, Pick, TaskDef } from "@/game/types";
import { sentenceText } from "@/game/score";

type PickPanelProps = {
  paper: Paper;
  task: TaskDef;
  mode: "drag" | "highlight";
  picks: Record<string, Pick[]>;
  activeBox: string;
  setActiveBox: (id: string) => void;
  onDrop: (boxId: string, sid: string) => void;
  onRemove: (boxId: string, index: number) => void;
  disabled: boolean;
};

/** Drag-and-drop / highlight collection boxes (galaxies 1 and 2). */
export function PickPanel({ paper, task, mode, picks, activeBox, setActiveBox, onDrop, onRemove, disabled }: PickPanelProps) {
  const [over, setOver] = useState("");
  return (
    <div className="boxes">
      <p className="hint">
        {mode === "drag"
          ? "Drag highlighted sentences from the paper into the boxes (or click a sentence to add it to the selected box)."
          : "Select words or sentences on the paper with your mouse. They are added to the selected box."}
      </p>
      {task.boxes.map((b, bi) => {
        const list = picks[b.id] ?? [];
        return (
          <div
            key={b.id}
            data-dropbox={disabled ? undefined : b.id}
            className={`box ${activeBox === b.id ? "active" : ""} ${over === b.id ? "over" : ""}`}
            onClick={() => setActiveBox(b.id)}
            onDragOver={(e) => {
              if (disabled) return;
              e.preventDefault();
              setOver(b.id);
            }}
            onDragLeave={() => setOver("")}
            onDrop={(e) => {
              e.preventDefault();
              setOver("");
              const sid = e.dataTransfer.getData("text/plain");
              if (!disabled && sid) onDrop(b.id, sid);
            }}
          >
            <div className="box-title">
              <span className={`dot dot${bi % 3}`} /> {b.title}
            </div>
            <div className="box-prompt">{b.prompt}</div>
            <div className="counter">
              {new Set(list.map(p => p.sid)).size}/{b.max} sentences · {b.items ? `identify ${b.min} distinct answers` : `need at least ${b.min}`} · Document {b.doc} only
            </div>
            {list.length === 0 && <div className="slot empty">{`Drop Document ${b.doc} sentences here`}</div>}
            {list.map((p, i) => (
              <div key={`${p.sid}-${i}`} className="slot" data-pick-sid={p.sid}>
                <span className="slot-text">{mode === "drag" ? sentenceText(paper, p.sid) : `“${p.text}”`}</span>
                {!disabled && (
                  <button
                    className="x"
                    aria-label="Remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(b.id, i);
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

const wc = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

type WriteProps = {
  paper: Paper;
  task: number;
  values: Record<string, string>;
  onChange: (id: string, v: string) => void;
  disabled: boolean;
};

/** Free-text answers (galaxy 3). */
export function WritePanel({ paper, task, values, onChange, disabled }: WriteProps) {
  const q = paper.questions;
  const fields =
    task === 0
      ? [
          { id: "q1a", label: `Question 1(a) · Document A [${paper.q1Marks?.q1a ?? 2}]`, prompt: q.q1a, rows: 3 },
          { id: "q1b", label: `Question 1(b) · Document B [${paper.q1Marks?.q1b ?? 3}]`, prompt: q.q1b, rows: 4 },
        ]
      : task === 1
        ? [{ id: "q2", label: "Question 2 [15]", prompt: `${q.q2} ${q.q2extra}`, rows: 14 }]
        : [{ id: "q3", label: "Question 3 [25]", prompt: q.q3, rows: 16 }];
  return (
    <div className="boxes">
      <p className="hint">Write your answer from scratch, just like the exam. Use continuous prose for Questions 2 and 3.</p>
      {fields.map((f) => (
        <div key={f.id} className="box active">
          <div className="box-title">{f.label}</div>
          <div className="box-prompt">{f.prompt}</div>
          <textarea
            className="answer"
            rows={f.rows}
            disabled={disabled}
            value={values[f.id] ?? ""}
            onChange={(e) => onChange(f.id, e.target.value)}
            placeholder="Type your answer…"
          />
          <div className="counter">{wc(values[f.id] ?? "")} words</div>
        </div>
      ))}
    </div>
  );
}
