"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { TelescopeLogo } from "./TelescopeLogo";

const TABS = [
  { href: "/todays-mission", label: "Today's Mission" },
  { href: "/deepest-in-space", label: "Deepest in Space" },
  { href: "/old-launches", label: "Old Launches" },
  { href: "/field-guide", label: "Atlas" },
];

export function TopBar() {
  const path = usePathname();
  const { user, login, logout, loading } = useAuth();
  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label="The Telescope home">
        <TelescopeLogo />
        <span className="brand-name">The Telescope</span>
      </Link>
      <nav className="tabs" aria-label="Main navigation">
        {TABS.map((t) => {
          const active = t.href === "/" ? path === "/" : path.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined} className={`tab ${active ? "active" : ""}`}>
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
          <button className="btn btn-login" onClick={login} disabled={loading}>
            Log in
          </button>
        )}
      </div>
    </header>
  );
}
