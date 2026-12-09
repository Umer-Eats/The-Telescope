import type { Paper, TaskDef } from "./types";

/** The three drag/highlight tasks derived from a paper (Q1, Q2, Q3). */
export function buildTasks(paper: Paper): TaskDef[] {
  const q = paper.questions;
  return [
    {
      id: "identify",
      verb: "Identify",
      boxes: [
        {
          id: "q1a",
          title: "Question 1(a) · Document A",
          prompt: q.q1a,
          doc: "A",
          min: paper.q1Marks?.q1a ?? 2,
          max: paper.q1Marks?.q1a ?? 2,
          key: paper.key.q1a.sentences,
          items: paper.key.q1a.items,
        },
        {
          id: "q1b",
          title: "Question 1(b) · Document B",
          prompt: q.q1b,
          doc: "B",
          min: paper.q1Marks?.q1b ?? 3,
          max: paper.q1Marks?.q1b ?? 3,
          key: paper.key.q1b.sentences,
          items: paper.key.q1b.items,
        },
      ],
    },
    {
      id: "evidence",
      verb: "Evidence",
      boxes: [
        {
          id: "q2-strong",
          title: "Question 2 · Strong evidence",
          prompt: "Document A: choose at least two pieces of STRONG evidence.",
          doc: "A",
          min: 2,
          max: 4,
          key: paper.key.q2.strong,
        },
        {
          id: "q2-weak",
          title: "Question 2 · Weak evidence",
          prompt: "Document A: choose at least two pieces of WEAK evidence.",
          doc: "A",
          min: 2,
          max: 4,
          key: paper.key.q2.weak,
        },
      ],
    },
    {
      id: "argument",
      verb: "Argument",
      boxes: [
        {
          id: "q3-a",
          title: "Question 3 · Author of Document A",
          prompt: "Which sentence(s) state the main argument of Document A?",
          doc: "A",
          min: 1,
          max: 2,
          key: paper.key.q3.A,
        },
        {
          id: "q3-b",
          title: "Question 3 · Author of Document B",
          prompt: "Which sentence(s) state the main argument of Document B?",
          doc: "B",
          min: 1,
          max: 2,
          key: paper.key.q3.B,
        },
      ],
    },
  ];
}
