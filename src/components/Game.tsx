"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Grade, Paper, Pick, TaskResult } from "@/game/types";
import { missionGalaxy } from "@/game/galaxies";
import { buildTasks } from "@/game/tasks";
import { boxReady, keywordScore, scoreBox, STAGE_BASE } from "@/game/score";
import { RUBRICS } from "@/lib/rubric";
import { useSpace } from "@/engine/SpaceProvider";
import { useAuth } from "./AuthProvider";
import { DocViewer, type Hl, type NewHl } from "./DocViewer";
import { FlightLane } from "./FlightLane";
import { PickPanel, WritePanel } from "./TaskPanel";
import { ResultPanel } from "./ResultPanel";
import { readMissionDraft, saveMissionDraft } from "@/lib/mission-progress";
import { PixelIcon } from "./GameUI";

type Phase = "work" | "grading" | "result" | "jumping" | "done";

const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

export function Game({ paper, date, onExit }: { paper: Paper; date: string; onExit: () => void }) {
  const space = useSpace();
  const { getToken } = useAuth();
  const tasks = useMemo(() => buildTasks(paper), [paper]);

  const [stage, setStage] = useState(0);
  const [task, setTask] = useState(0);
  const [phase, setPhase] = useState<Phase>("work");
  const [activeDoc, setActiveDoc] = useState<"A" | "B">("A");
  const [picks, setPicks] = useState<Record<string, Pick[]>>({});
  const [activeBox, setActiveBox] = useState("");
  const [writes, setWrites] = useState<Record<string, string>>({});
  const [results, setResults] = useState<TaskResult[]>([]);
  const [current, setCurrent] = useState<TaskResult | null>(null);
  const [saved, setSaved] = useState<"idle" | "saved" | "guest" | "error">("idle");
  const [width, setWidth] = useState(390);
  const [validation, setValidation] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [localSave, setLocalSave] = useState<"saved" | "unavailable">("saved");
  const restoredTask = useRef<string | null>(null);
  const jumpTimer = useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const missionActive = useRef(true);

  const mode = stage === 0 ? "drag" : stage === 1 ? "highlight" : "plain";
  const galaxy = missionGalaxy(paper.id);
  const taskDef = tasks[task];
  const locked = phase !== "work";

  // restore panel width
  useEffect(() => {
    let w = 0; try { w = Number(localStorage.getItem("tdst.panelW")); } catch { /* Browser storage is optional. */ }
    if (w >= 220 && w <= 520) setWidth(w);
  }, []);

  // enter a new task: set the scene
  useEffect(() => {
    space.setGalaxy(galaxy);
    space.setMode("cruise");
    space.spawn(galaxy.tasks[task], true);
    if (restoredTask.current === `${stage}:${task}`) return;
    restoredTask.current = null;
    setValidation("");
    setPicks({});
    setActiveBox(tasks[task].boxes[0].id);
    setActiveDoc(stage < 2 ? tasks[task].boxes[0].doc : "A");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, task]);

  useEffect(() => {
    const draft = readMissionDraft(date, paper.id);
    if (draft) {
      restoredTask.current = `${draft.stage}:${draft.task}`;
      setStage(draft.stage); setTask(draft.task); setPhase(draft.phase);
      setActiveDoc(draft.activeDoc); setActiveBox(draft.activeBox);
      setPicks(draft.picks); setWrites(draft.writes);
      setResults(draft.results); setCurrent(draft.current);
    }
    setDraftReady(true);
  }, [date, paper.id]);

  useEffect(() => {
    if (!draftReady || phase === "grading" || phase === "jumping") return;
    const ok = saveMissionDraft(date, paper.id, {
      version: 1, stage, task, phase, activeDoc, activeBox, picks, writes, results, current,
    });
    setLocalSave(ok ? "saved" : "unavailable");
  }, [draftReady, date, paper.id, stage, task, phase, activeDoc, activeBox, picks, writes, results, current]);

  useEffect(() => {missionActive.current=true;return()=>{missionActive.current=false;if(jumpTimer.current)clearTimeout(jumpTimer.current);space.setMode("idle");};}, [space]);

  const pickedIds = useMemo(() => new Set(Object.values(picks).flat().map((p) => p.sid)), [picks]);

  const highlights = useMemo<Hl[]>(() => {
    if (mode !== "highlight") return [];
    return taskDef.boxes.flatMap((b, bi) =>
      (picks[b.id] ?? []).filter((p) => p.start !== undefined).map((p) => ({ sid: p.sid, start: p.start!, end: p.end!, color: bi }))
    );
  }, [mode, taskDef, picks]);

  const reveal = useMemo(() => {
    if (phase !== "result" || stage > 1) return new Set<string>();
    return new Set(taskDef.boxes.flatMap((b) => b.key.map((k) => k.id)));
  }, [phase, stage, taskDef]);

  function addPick(boxId: string, p: Pick) {
    const box = taskDef.boxes.find((b) => b.id === boxId);
    if (!box || locked) return;
    if (!paper.documents.find(d => d.id === box.doc)?.paragraphs.flat().some(s => s.id === p.sid)) {
      setValidation(`${box.title}: choose sentences from Document ${box.doc} only.`);
      return;
    }
    setValidation("");
    setPicks((prev) => {
      const next = { ...prev };
      if (mode === "drag") for (const k of Object.keys(next)) next[k] = next[k].filter((x) => x.sid !== p.sid);
      const cur = next[boxId] ?? [];
      if (cur.length >= box.max) return prev;
      next[boxId] = [...cur, p];
      return next;
    });
  }

  function addHighlights(list: NewHl[]) {
    const box = taskDef.boxes.find((b) => b.id === activeBox);
    if (!box || locked) return;
    const allowed = new Set(paper.documents.find(d => d.id === box.doc)?.paragraphs.flat().map(s => s.id));
    if (list.some(h => !allowed.has(h.sid))) {
      setValidation(`${box.title}: highlight Document ${box.doc} only.`);
      return;
    }
    setValidation("");
    setPicks((prev) => {
      const arr = [...(prev[box.id] ?? [])];
      for (const h of list) if (arr.length < box.max && !arr.some(p => p.sid === h.sid)) arr.push({ sid: h.sid, start: h.start, end: h.end, text: h.text });
      return { ...prev, [box.id]: arr };
    });
  }

  function removePick(boxId: string, i: number) {
    setPicks((prev) => ({ ...prev, [boxId]: (prev[boxId] ?? []).filter((_, j) => j !== i) }));
  }

  function clickSentence(sid: string) {
    if (pickedIds.has(sid)) {
      const boxId = Object.keys(picks).find((k) => picks[k].some((p) => p.sid === sid));
      if (boxId) removePick(boxId, picks[boxId].findIndex((p) => p.sid === sid));
    } else addPick(activeBox, { sid });
  }

  const ready =
    stage < 2
      ? taskDef.boxes.every((b) => boxReady(b, picks[b.id] ?? []))
      : task === 0
        ? words(writes.q1a ?? "") >= 1 && words(writes.q1b ?? "") >= 1
        : words(writes[task === 1 ? "q2" : "q3"] ?? "") >= 15;

  async function grade(qid: "q2" | "q3"): Promise<Grade> {
    const fail = (error: string): Grade => ({ mark: 0, max: RUBRICS[qid].max, level: "Ungraded", summary: "", strengths: [], improvements: [], error });
    try {
      const r = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paperId: paper.id, qid, answer: writes[qid] ?? "" }),
      });
      const j = await r.json();
      return j.grade ?? fail(j.error ?? "Grading failed.");
    } catch {
      return fail("Could not reach the grading service.");
    }
  }

  async function boost() {
    if (phase !== "work") return;
    if (!ready) {
      setValidation(stage < 2
        ? taskDef.boxes.filter(b => !boxReady(b, picks[b.id] ?? [])).map(b => `${b.title}: add ${b.min === 1 ? "at least one sentence" : `at least ${b.min} different sentences`} from Document ${b.doc}${b.items ? `, or selections identifying ${b.min} distinct answers` : ""}.`).join(" ")
        : task === 0 ? "Answer both Question 1(a) and Question 1(b) before boosting." : "Write at least 15 words before boosting.");
      return;
    }
    setValidation("");
    space.boost();
    setPhase("grading");
    const title = galaxy.tasks[task].name;
    let result: TaskResult;

    if (stage < 2) {
      const boxes = taskDef.boxes.map((b) => scoreBox(paper, b, picks[b.id] ?? [], mode === "drag" ? "drag" : "highlight"));
      const score = boxes.reduce((a, b) => a + b.score, 0) / boxes.length;
      result = { stage, task, title, score, stardust: Math.round(score * STAGE_BASE[stage]), boxes, answers: picks };
    } else if (task === 0) {
      const aMax = paper.q1Marks?.q1a ?? 2;
      const bMax = paper.q1Marks?.q1b ?? 3;
      const a = keywordScore(paper.key.q1a.items, writes.q1a ?? "", aMax);
      const b = keywordScore(paper.key.q1b.items, writes.q1b ?? "", bMax);
      const score = (a.score + b.score) / 2;
      result = {
        stage,
        task,
        title,
        score,
        stardust: Math.round(score * STAGE_BASE[stage]),
        answers: { q1a: writes.q1a ?? "", q1b: writes.q1b ?? "" },
        written: [
          { id: "q1a", label: "Question 1(a)", items: a.matched, matched: a.matched, max: aMax, got: Math.min(aMax, a.matched.length) },
          { id: "q1b", label: "Question 1(b)", items: b.matched, matched: b.matched, max: bMax, got: Math.min(bMax, b.matched.length) },
        ],
      };
    } else {
      const qid = task === 1 ? "q2" : "q3";
      const g = await grade(qid);
      const score = g.max ? g.mark / g.max : 0;
      result = {
        stage,
        task,
        title,
        score,
        stardust: Math.round(score * STAGE_BASE[stage]),
        answers: { [qid]: writes[qid] ?? "" },
        grades: { [qid]: g },
        written: [{ id: qid, label: qid === "q2" ? "Question 2" : "Question 3", max: g.max, got: g.mark }],
      };
    }

    if(!missionActive.current)return;
    space.boostReward({earned:result.stardust,possible:STAGE_BASE[stage],task:title,ungraded:Object.values(result.grades??{}).some(g=>Boolean(g.error))});
    setCurrent(result);
    setResults((r) => [...r, result]);
    setPhase("result");
    void save(result);
  }

  async function save(r: TaskResult) {
    try {
      const token = await getToken();
      if (!token) return setSaved("guest");
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          launchDate: date,
          paperId: paper.id,
          stage: r.stage,
          task: r.task,
          score: r.score,
          answers: r.answers,
          feedback: { title: r.title, boxes: r.boxes, grades: r.grades, written: r.written },
        }),
      });
      setSaved(res.ok ? "saved" : "error");
    } catch {
      setSaved("error");
    }
  }

  function next() {
    setCurrent(null);
    if (task < 2) {
      setTask(task + 1);
      setPhase("work");
    } else if (stage < 2) {
      setPhase("jumping");
      space.setMode("hyper");
      jumpTimer.current=setTimeout(() => {
        setStage((s) => s + 1);
        setTask(0);
        setPhase("work");
        space.setMode("cruise");
      }, 4200);
    } else setPhase("done");
  }

  function startResize(e: React.PointerEvent) {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = width;
    const move = (ev: PointerEvent) => setWidth(Math.max(220, Math.min(520, startWidth + startX - ev.clientX)));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setWidth((w) => {
        localStorage.setItem("tdst.panelW", String(w));
        return w;
      });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  const totalStardust = results.reduce((a, r) => a + r.stardust, 0);
  const stageResults = results.filter((r) => r.stage === stage);
  const progress = (task + (current ? 1 : task === 0 ? 0 : .12)) / 3;
  const lastOfStage = task === 2;
  const finalTask = lastOfStage && stage === 2;
  const doc = paper.documents.find((d) => d.id === activeDoc)!;

  const nextLabel = !lastOfStage ? `Next: ${galaxy.tasks[task + 1].name} →` : finalTask ? "Finish mission" : "HYPER JUMP";

  return (
    <div className="game">
      <FlightLane
        galaxy={galaxy}
        stage={stage}
        task={task}
        progress={progress}
        completed={stageResults.length}
        stardust={totalStardust}
        hyper={phase === "jumping"}
        onExit={onExit}
      />

      <div className={`game-body ${phase === "done" ? "mission-finished" : ""}`} id="mission-reading">
        <section className="paper-area" aria-label="Source documents">
          <div className="reading-label">SOURCE MATERIAL <span>Read, select, discover.</span></div><div className="doc-switch" role="tablist" aria-label="Document">
            <div className="thumb" style={{ transform: activeDoc === "A" ? "translateX(0)" : "translateX(100%)" }} />
            {paper.documents.map((d) => (
              <button key={d.id} role="tab" aria-selected={activeDoc === d.id} onClick={() => setActiveDoc(d.id)}>
                {d.label}
              </button>
            ))}
          </div>
          <div className="paper-scroll">
            <DocViewer
              doc={doc}
              mode={mode}
              picked={pickedIds}
              highlights={highlights}
              reveal={reveal}
              locked={locked}
              onSentenceClick={clickSentence}
              onSentenceDrop={(boxId,sid) => {
                const box=taskDef.boxes.find(b=>b.id===boxId);
                if (box && !sid.startsWith(box.doc)) { setValidation(`${box.title}: choose sentences from Document ${box.doc} only.`); return false; }
                if(locked || !box || (picks[boxId]??[]).filter(p=>p.sid!==sid).length>=box.max)return false;
                addPick(boxId,{sid}); return true;
              }}
              onHighlight={addHighlights}
            />
          </div>
        </section>

        {!collapsed && <div className="resizer" role="separator" aria-label="Resize task panel" aria-orientation="vertical" aria-valuenow={width} aria-valuemin={220} aria-valuemax={520} tabIndex={0} onPointerDown={startResize} onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          const next = Math.max(220, Math.min(520, width + (e.key === "ArrowLeft" ? 20 : -20)));
          setWidth(next);
          localStorage.setItem("tdst.panelW", String(next));
        }} title="Drag to resize, or use arrow keys" />}
        <aside className="panel" data-collapsed={collapsed} style={{ width: collapsed ? 46 : width }} aria-label="Mission tasks">
          <button className="collapse" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? "Expand tasks" : "Collapse tasks"} aria-expanded={!collapsed}>
            {collapsed ? "«" : "»"}
          </button>
          {!collapsed && (
            <div className="panel-inner">
              <div className="panel-head">
                <div className="workspace-eyebrow">YOUR MISSION · TASK {task + 1} OF 3</div><div className="task-name">{galaxy.tasks[task].name}</div>
                <div className="task-sub">
                  {taskDef.verb} · {galaxy.tasks[task].blurb}
                </div>
              </div>

              <details className="formation-task-reference">
                <summary>About this formation</summary>
                <p>{galaxy.tasks[task].colorNote}</p>
                <a href={galaxy.tasks[task].sourceUrl} target="_blank" rel="noreferrer">Astronomy reference <PixelIcon name="arrow"/></a>
              </details>

              {phase === "result" && current ? (
                <>
                  <ResultPanel paper={paper} result={current} />
                  <div className="save-note">
                    {saved === "saved" && <><PixelIcon name="check"/> Saved to your Old Launches</>}
                    {saved === "guest" && "Progress saved on this device. Log in to sync results and join the rankings."}
                    {saved === "error" && <>Could not save this result. <button className="btn" onClick={() => current && void save(current)}>Retry save</button></>}
                  </div>
                </>
              ) : phase === "done" ? (
                <div className="result">
                  <div className="result-score">
                    <strong>Mission complete!</strong>
                  </div>
                  <p>Total Stardust collected: <PixelIcon name="star"/> {totalStardust}</p>
                  <div className="mission-review">
                    <h3>Your answers and the mark scheme</h3>
                    {paper.markSchemeUrl && <a className="btn" href={paper.markSchemeUrl} target="_blank" rel="noreferrer">Open official mark scheme</a>}
                    {results.map((r, i) => <details className="game-window" key={i}>
                      <summary>Stage {r.stage + 1} · Question {r.task + 1} · {r.title} · {Math.round(r.score * 100)}%</summary>
                      <ResultPanel paper={paper} result={r} />
                    </details>)}
                  </div>
                  <button className="btn btn-primary" onClick={onExit}>
                    Back to missions
                  </button>
                </div>
              ) : stage < 2 ? (
                <PickPanel
                  paper={paper}
                  task={taskDef}
                  mode={mode as "drag" | "highlight"}
                  picks={picks}
                  activeBox={activeBox}
                  setActiveBox={(id) => {
                    setActiveBox(id);
                    const b = taskDef.boxes.find((x) => x.id === id);
                    if (b && stage < 2) setActiveDoc(b.doc);
                  }}
                  onDrop={(boxId, sid) => addPick(boxId, { sid })}
                  onRemove={removePick}
                  disabled={locked}
                />
              ) : (
                <WritePanel paper={paper} task={task} values={writes} onChange={(id, v) => setWrites((w) => ({ ...w, [id]: v }))} disabled={locked} />
              )}
            </div>
          )}
          {!collapsed && (
            <div className="panel-foot"><div className="local-save" role="status">{localSave === "saved" ? <><PixelIcon name="check"/> Progress saved on this device</> : "Browser storage unavailable · keep this tab open"}</div>
              {validation && <p id="boost-requirements" className="notice" role="alert">{validation}</p>}
              {phase === "work" || phase === "grading" ? (
                <button className="btn btn-boost" disabled={phase === "grading"} aria-describedby={validation ? "boost-requirements" : undefined} onClick={boost}>
                  {phase === "grading" ? "Scanning transmission…" : <><PixelIcon name="rocket"/> Boost</>}
                </button>
              ) : phase === "result" ? (
                <button className={`btn ${lastOfStage && !finalTask ? "btn-hyper" : "btn-boost"}`} onClick={next}>
                  {nextLabel}
                </button>
              ) : null}
            </div>
          )}
        </aside>

      </div>

      {phase === "jumping" && (
        <div className="jump-announcement" role="status">
          <div>ENGAGING HYPERDRIVE</div>
          <small>{galaxy.name} · Stage {stage + 2} of 3</small>
        </div>
      )}
    </div>
  );
}
