import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";

let initError: string | null = null;

/** Normalizes a private key pasted into a hosting dashboard: strips wrapping quotes and turns literal \n into newlines. */
function normalizeKey(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let key = raw.trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) key = key.slice(1, -1);
  return key.replace(/\\n/g, "\n");
}

/** Returns the Admin auth service, or null when the FIREBASE_* env vars are missing or invalid (see adminAuthError). */
export function adminAuth(): Auth | null {
  if (!getApps().length) {
    const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = normalizeKey(process.env.FIREBASE_PRIVATE_KEY);
    const missing = [!projectId && "FIREBASE_PROJECT_ID", !clientEmail && "FIREBASE_CLIENT_EMAIL", !privateKey && "FIREBASE_PRIVATE_KEY"].filter(Boolean);
    if (missing.length) {
      initError = `Missing env vars: ${missing.join(", ")}`;
      return null;
    }
    try {
      initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
      initError = null;
    } catch (error) {
      initError = `Firebase Admin init failed: ${error instanceof Error ? error.message : String(error)}`;
      return null;
    }
  }
  return getAuth();
}

/** Why adminAuth() last returned null, if it did. */
export function adminAuthError(): string | null {
  return initError;
}
