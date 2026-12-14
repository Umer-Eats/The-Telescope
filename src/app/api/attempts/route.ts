import { db } from "@/lib/db";
import { authenticate } from "@/lib/auth";
import { getPaper, todayUTC } from "@/content";
import { STAGE_BASE } from "@/game/score";

export const dynamic = "force-dynamic";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** GET /api/attempts            -> the user's launches (grouped by day)
 *  GET /api/attempts?date=YYYY-MM-DD -> every saved task of that launch, with answers and feedback */
export async function GET(req: Request) {
  const auth = await authenticate(req);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  const me = auth.user;
  try {
    const c = await db();
    const params = new URL(req.url).searchParams;
    const date = params.get("date");
    const paperId = params.get("paper");
    if (date) {
      if (!DATE_RE.test(date)) return Response.json({ error: "Bad date." }, { status: 400 });
      const r = await c.execute({
        sql: `SELECT paper_id, stage, task, score, stardust, answers, feedback FROM mission_attempts WHERE uid = ? AND launch_date = ?${paperId ? " AND paper_id = ?" : ""} ORDER BY paper_id, stage, task`,
        args: paperId ? [me.uid, date, paperId] : [me.uid, date],
      });
      return Response.json({
        attempts: r.rows.map((x) => ({
          paper_id: String(x.paper_id),
          stage: Number(x.stage),
          task: Number(x.task),
          score: Number(x.score),
          stardust: Number(x.stardust),
          answers: JSON.parse(String(x.answers)),
          feedback: x.feedback ? JSON.parse(String(x.feedback)) : null,
        })),
      });
    }
    const r = await c.execute({
      sql: "SELECT launch_date, paper_id, SUM(stardust) AS stardust, COUNT(*) AS tasks FROM mission_attempts WHERE uid = ? GROUP BY launch_date, paper_id ORDER BY launch_date DESC",
      args: [me.uid],
    });
    return Response.json({
      launches: r.rows.map((x) => ({
        launch_date: String(x.launch_date),
        paper_id: String(x.paper_id),
        stardust: Number(x.stardust),
        tasks: Number(x.tasks),
      })),
    });
  } catch (error) {
    console.error("[attempts GET] Database read failed", error);
    return Response.json({ error: "Flight records are temporarily unavailable. Please try again." }, { status: 503 });
  }
}

/** Saves (or replaces) one task result and refreshes the user's Stardust total. */
export async function POST(req: Request) {
  const auth = await authenticate(req);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  const me = auth.user;

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return Response.json({ error: "Bad JSON." }, { status: 400 });
  }
  const launchDate = String(b.launchDate ?? "");
  const paperId = String(b.paperId ?? "");
  const stage = Number(b.stage);
  const task = Number(b.task);
  const score = Number(b.score);
  if (!DATE_RE.test(launchDate) || launchDate > todayUTC() || !getPaper(paperId)) return Response.json({ error: "Invalid launch." }, { status: 400 });
  if (![0, 1, 2].includes(stage) || ![0, 1, 2].includes(task) || !(score >= 0 && score <= 1)) return Response.json({ error: "Invalid task." }, { status: 400 });

  // Never trust the client's Stardust: recompute from the score.
  const stardust = Math.round(score * STAGE_BASE[stage]);
  const answers = JSON.stringify(b.answers ?? null);
  const feedback = JSON.stringify(b.feedback ?? null);
  if (answers.length + feedback.length > 200_000) return Response.json({ error: "Too large." }, { status: 413 });

  try {
    const c = await db();
    await c.batch(
      [
        {
          sql: "INSERT INTO users (uid, display_name) VALUES (?, ?) ON CONFLICT(uid) DO UPDATE SET display_name = excluded.display_name",
          args: [me.uid, me.name],
        },
        {
          sql: `INSERT INTO mission_attempts (uid, launch_date, paper_id, stage, task, score, stardust, answers, feedback)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(uid, launch_date, paper_id, stage, task) DO UPDATE SET
                  score = excluded.score, stardust = excluded.stardust, answers = excluded.answers, feedback = excluded.feedback`,
          args: [me.uid, launchDate, paperId, stage, task, score, stardust, answers, feedback],
        },
        {
          sql: "UPDATE users SET total_stardust = (SELECT COALESCE(SUM(stardust), 0) FROM mission_attempts WHERE uid = ?) WHERE uid = ?",
          args: [me.uid, me.uid],
        },
      ],
      "write"
    );
    return Response.json({ ok: true, stardust });
  } catch (error) {
    console.error("[attempts POST] Database save failed", error);
    return Response.json({ error: "Could not save. Please try again." }, { status: 503 });
  }
}
