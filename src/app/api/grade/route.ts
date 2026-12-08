import { getPaper } from "@/content";
import { gradeAnswer } from "@/lib/gemini";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Very small in-memory limiter (per server instance) to protect the Gemini quota.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 30;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "Too many grading requests. Try again later." }, { status: 429 });

  let b: { paperId?: string; qid?: string; answer?: string };
  try {
    b = await req.json();
  } catch {
    return Response.json({ error: "Bad JSON." }, { status: 400 });
  }
  const paper = getPaper(String(b.paperId));
  if (!paper || (b.qid !== "q2" && b.qid !== "q3")) return Response.json({ error: "Invalid request." }, { status: 400 });
  const answer = String(b.answer ?? "").trim();
  if (answer.length < 1) return Response.json({ error: "Empty answer." }, { status: 400 });

  const grade = await gradeAnswer(paper, b.qid, answer);
  return Response.json({ grade });
}
