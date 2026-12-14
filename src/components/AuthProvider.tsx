"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { fb, firebaseConfigured } from "@/lib/firebase-client";

type AuthState = {
  user: { uid: string; name: string } | null;
  configured: boolean;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  getToken: (forceRefresh?: boolean) => Promise<string | null>;
  /** fetch with the ID token attached; retries once with a refreshed token on 401. */
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
};

const Ctx = createContext<AuthState>({
  user: null,
  configured: false,
  loading: false,
  login: async () => {},
  logout: async () => {},
  getToken: async () => null,
  authFetch: (input, init) => fetch(input, init),
});
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(firebaseConfigured);
  const ref = useRef<User | null>(null);

  useEffect(() => {
    if (!firebaseConfigured) return;
    return fb.onChange((u) => {
      ref.current = u;
      setFbUser(u);
      setLoading(false);
    });
  }, []);

  const getToken = useCallback(async (forceRefresh = false) => (ref.current ? ref.current.getIdToken(forceRefresh) : null), []);

  const authFetch = useCallback(async (input: string, init: RequestInit = {}) => {
    const send = async (force: boolean) => {
      const token = await getToken(force);
      const headers = new Headers(init.headers);
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return fetch(input, { ...init, headers });
    };
    const res = await send(false);
    return res.status === 401 && ref.current ? send(true) : res;
  }, [getToken]);

  const value: AuthState = {
    user: fbUser ? { uid: fbUser.uid, name: fbUser.displayName || "Cadet" } : null,
    configured: firebaseConfigured,
    loading,
    login: async () => {
      if (!firebaseConfigured) {
        alert("Login is not configured yet. Add your Firebase keys to .env.local (see .env.example).");
        return;
      }
      try {
        await fb.login();
      } catch (e) {
        console.warn("Login cancelled or failed", e);
      }
    },
    logout: async () => {
      if (firebaseConfigured) await fb.logout();
    },
    getToken,
    authFetch,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
