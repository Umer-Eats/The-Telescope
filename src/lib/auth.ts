import { adminAuth } from "./firebase-admin";

export type AuthedUser = { uid: string; name: string };

/** Verifies the Firebase ID token in the Authorization header. Returns null if absent or invalid. */
export async function verifyRequest(req: Request): Promise<AuthedUser | null> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  try {
    const auth = adminAuth();
    if (!auth) return null;
    const d = await auth.verifyIdToken(token);
    return { uid: d.uid, name: (d.name as string | undefined) || "Cadet" };
  } catch {
    // Credential initialization can fail too; never crash public rankings.
    return null;
  }
}
