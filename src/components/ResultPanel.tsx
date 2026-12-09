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

      {result.boxes?.map((br) => {
        const box = task.boxes.find((b) => b.id === br.boxId);
        const mine = (answers[br.boxId] ?? []) as Pick[];
        return (
          <div key={br.boxId} className="result-box">
            <div className="box-title">{br.title}</div>
            <div className="mine">
              {br.picks.length === 0 && <div className="slot empty">Nothing selected</div>}
              {br.picks.map((p, i) => (
                <div key={i} className={`slot ${p.correct ? (p.credit < 1 ? "part" : "ok") : "bad"}`}>
                  <span className="verdict" aria-label={p.correct ? (p.credit < 1 ? "Partial credit" : "Correct") : "Incorrect"}><PixelIcon name={p.correct ? "check" : "cross"}/></span>{" "}
                  {mine[i]?.text ? `“${mine[i].text}”` : sentenceText(paper, p.sid)}
                  {p.note && <div className="note">{p.note}</div>}
                </div>
              ))}
            </div>
            {box && (
              <>
                <KeyList paper={paper} list={box.key.filter((k) => !k.alt)} title="Correct answers" />
                <KeyList paper={paper} list={box.key.filter((k) => k.alt)} title="Other acceptable answers" />
              </>
            )}
          </div>
        );
      })}

      {result.written?.map((w) => (
        <div key={w.id} className="result-box">
          <div className="box-title">
            {w.label} · {w.got}/{w.max}
          </div>
          <div className="slot">{String(answers[w.id] ?? "")}</div>
          {w.items && <div className="note">Matched: {w.matched?.length ? w.matched.join(", ") : "none"}</div>}
          {result.grades?.[w.id] && <GradeCard g={result.grades[w.id]} />}
        </div>
      ))}

      {result.written && (
        <div className="result-box">
          <div className="box-title">Model answers for this task</div>
          {task.boxes.map((b) => (
            <div key={b.id}>
              <div className="box-prompt">{b.title}</div>
              <KeyList paper={paper} list={b.key.filter((k) => !k.alt)} title="Correct answers" />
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
        Examiner mark: <strong>{g.mark}/{g.max}</strong> {g.level && <span>· {g.level}</span>}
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
