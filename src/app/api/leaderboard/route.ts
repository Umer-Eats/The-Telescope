import { db } from "@/lib/db";
import { verifyRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const me = await verifyRequest(req);
  try {
    const c = await db();
    const r = await c.execute("SELECT uid, display_name, total_stardust FROM users ORDER BY total_stardust DESC, created_at ASC LIMIT 100");
    return Response.json({
      rows: r.rows.map((x) => ({
        name: String(x.display_name),
        stardust: Number(x.total_stardust),
        you: me?.uid === String(x.uid),
      })),
    });
  } catch (error) {
    console.error("[leaderboard GET] Database read failed", error);
    return Response.json({ error: "Rankings are temporarily unavailable. Please try again." }, { status: 503 });
  }
}
