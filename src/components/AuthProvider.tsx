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
  getToken: () => Promise<string | null>;
};

const Ctx = createContext<AuthState>({
  user: null,
  configured: false,
  loading: false,
  login: async () => {},
  logout: async () => {},
  getToken: async () => null,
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

  const getToken = useCallback(async () => (ref.current ? ref.current.getIdToken() : null), []);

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
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
