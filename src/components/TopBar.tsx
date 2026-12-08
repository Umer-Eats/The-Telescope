"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

const TABS = [
  { href: "/", label: "Today's Mission" },
  { href: "/deepest-in-space", label: "Deepest in Space" },
  { href: "/old-launches", label: "Old Launches" },
];

export function TopBar() {
  const path = usePathname();
  const { user, login, logout, loading } = useAuth();
  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label="TDST home">
        TDST
      </Link>
      <nav className="tabs">
        {TABS.map((t) => {
          const active = t.href === "/" ? path === "/" : path.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href} className={`tab ${active ? "active" : ""}`}>
              {t.label}
            </Link>
          );
        })}
      </nav>
      <div className="topbar-right">
        {user ? (
          <>
            <span className="who">{user.name}</span>
            <button className="btn" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={login} disabled={loading}>
            Login
          </button>
        )}
      </div>
    </header>
  );
}
