import { adminAuth, adminAuthError } from "./firebase-admin";

export type AuthedUser = { uid: string; name: string };

export type AuthResult =
  | { ok: true; user: AuthedUser }
  | { ok: false; status: 401 | 503; error: string };

/** Verifies the Firebase ID token, distinguishing a bad/missing token (401) from a server misconfiguration (503). */
export async function authenticate(req: Request): Promise<AuthResult> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token || token === "null" || token === "undefined") return { ok: false, status: 401, error: "Please log in." };

  const auth = adminAuth();
  if (!auth) {
    console.error("[auth] Firebase Admin is not configured:", adminAuthError());
    return { ok: false, status: 503, error: "Sign-in verification is temporarily unavailable." };
  }
  try {
    const d = await auth.verifyIdToken(token);
    return { ok: true, user: { uid: d.uid, name: (d.name as string | undefined) || "Cadet" } };
  } catch (error) {
    const code = (error as { code?: string })?.code ?? "";
    console.error("[auth] verifyIdToken failed", code, error instanceof Error ? error.message : error);
    if (code === "auth/id-token-expired" || code === "auth/id-token-revoked") {
      return { ok: false, status: 401, error: "Your session expired. Please log in again." };
    }
    return { ok: false, status: 401, error: "Please log in." };
  }
}

/** Returns the user or null. For routes where login is optional (e.g. public rankings). */
export async function verifyRequest(req: Request): Promise<AuthedUser | null> {
  const r = await authenticate(req);
  return r.ok ? r.user : null;
}
