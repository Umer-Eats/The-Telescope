"use client";

import type { KeySentence, Paper, Pick, TaskResult } from "@/game/types";
import { buildTasks } from "@/game/tasks";
import { sentenceText } from "@/game/score";
import { WindowBar, PixelIcon } from "./GameUI";

function KeyList({ paper, list, title }: { paper: Paper; list: KeySentence[]; title: string }) {
  if (!list.length) return null;
  return (
    <div className="keylist">
      <div className="keylist-title">{title}</div>
      <ul>
        {list.map((k) => (
          <li key={k.id}>
            <span className="sid">{k.id}</span> {sentenceText(paper, k.id)}
            {k.note && <div className="note">{k.note}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Score, the student's own answers with verdicts, and the correct / other acceptable answers. */
export function ResultPanel({ paper, result }: { paper: Paper; result: TaskResult }) {
  const task = buildTasks(paper)[result.task];
  const answers = (result.answers ?? {}) as Record<string, unknown>;

  return (
    <div className="result">
      <div className="score-readout">
        <WindowBar label="MISSION RESULT" detail="TRANSMISSION RECEIVED" />
        <div className="result-score"><strong>{Math.round(result.score * 100)}<small>%</small></strong><span className="stardust-earned"><span><PixelIcon name="star"/> +{result.stardust}</span><small>STARDUST</small></span></div>
        <div className="score-pips" role="img" aria-label={`Score: ${Math.round(result.score * 100)} percent`}>{Array.from({length:12},(_,i)=><i key={i} className={i < Math.round(Math.max(0,Math.min(1,result.score))*12) ? "filled" : ""} />)}</div>
      </div>

      {paper.markSchemeUrl && <a className="btn" href={paper.markSchemeUrl} target="_blank" rel="noreferrer">Official mark scheme · 9239/01</a>}
      {result.stage < 2 && <p className="hint">Selection practice based on the mark scheme. Essay questions also require analysis and evaluation; selecting a sentence alone is not a full exam answer.</p>}
      {result.boxes?.map((br) => {
        const box = task.boxes.find((b) => b.id === br.boxId);
        const mine = (answers[br.boxId] ?? []) as Pick[];
        return (
          <div key={br.boxId} className="result-box">
            <div className="box-title">{br.title}</div>
            <div className="answer-comparison"><div className="mine"><h4>Your selections</h4>
              {br.picks.length === 0 && <div className="slot empty">Nothing selected</div>}
              {br.picks.map((p, i) => (
                <div key={i} className={`slot ${p.correct ? (p.credit < 1 ? "part" : "ok") : "bad"}`}>
                  <span className="verdict" aria-label={p.correct ? (p.credit < 1 ? "Partial credit" : "Correct") : "Incorrect"}><PixelIcon name={p.correct ? "check" : "cross"}/></span>{" "}
                  {mine[i]?.text ? `“${mine[i].text}”` : sentenceText(paper, p.sid)}
                  {p.note && <div className="note">{p.note}</div>}
                </div>
              ))}
            </div>
            <div>{box && (
              <>
                <KeyList paper={paper} list={box.key.filter((k) => !k.alt)} title={result.task === 1 ? "Supported examples · explain their impact" : "Mark scheme answers"} />
                <KeyList paper={paper} list={box.key.filter((k) => k.alt)} title="Other acceptable answers" />
              </>
            )}</div></div>
          </div>
        );
      })}

      {result.written?.map((w) => (
        <div key={w.id} className="result-box">
          <div className="box-title">
            {w.label} · {w.got}/{w.max}
          </div>
          <div className="answer-comparison"><div><h4>Your answer</h4><div className="slot">{String(answers[w.id] ?? "")}</div></div>
          <div><h4>Mark scheme</h4>
            {w.id === "q1a" || w.id === "q1b" ? <><p>Any {w.max} of: {paper.key[w.id].items.map(i => i.label).join("; ")}.</p><p>{w.id === "q1a" ? "Do not accept practical robots still being developed (carrying, flushing, tracking)." : "Do not accept legal responsibility or safety standards: these are not ethical issues in this mark scheme."}</p></> : <><p className="marking-criteria">{paper.marking?.[w.id as "q2" | "q3"]}</p><details><summary>Assessment criteria</summary><p className="marking-criteria">{paper.marking?.[w.id === "q2" ? "q2grid" : "q3grid"]}</p></details></>}
          </div></div>
          {w.items && <div className="note">Matched: {w.matched?.length ? w.matched.join(", ") : "none"}</div>}
          {result.grades?.[w.id] && <GradeCard g={result.grades[w.id]} />}
        </div>
      ))}

      {result.written && (
        <div className="result-box">
          <div className="box-title">Guided sentence examples for this task</div>
          {task.boxes.map((b) => (
            <div key={b.id}>
              <div className="box-prompt">{b.title}</div>
              <KeyList paper={paper} list={b.key.filter((k) => !k.alt)} title={result.task === 1 ? "Supported examples · explain their impact" : "Mark scheme answers"} />
              <KeyList paper={paper} list={b.key.filter((k) => k.alt)} title="Other acceptable answers" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GradeCard({ g }: { g: NonNullable<TaskResult["grades"]>[string] }) {
  if (g.error) return <div className="notice">{g.error}</div>;
  return (
    <div className="grade">
      <div className="grade-head">
        AI practice mark: <strong>{g.mark}/{g.max}</strong> {g.level && <span>· {g.level}</span>}
      </div>
      <p>{g.summary}</p>
      {g.strengths.length > 0 && (
        <>
          <div className="keylist-title">Strengths</div>
          <ul>{g.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </>
      )}
      {g.improvements.length > 0 && (
        <>
          <div className="keylist-title">To improve</div>
          <ul>{g.improvements.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </>
      )}
    </div>
  );
}
