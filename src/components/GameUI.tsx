import type { ReactNode } from "react";

const ICONS = {
  arrow: ["..ggggggg.",".......gg.","......g.g.",".....g..g.","....g...g.","...g......","..g.......",".g........",".........."],
  check: [".........g","........gg",".......gg.",".g....gg..",".gg..gg...","..gggg....","...gg.....","..........",".........."],
  cross: ["gg......gg",".gg....gg.","..gg..gg..","...gggg...","....gg....","...gggg...","..gg..gg..",".gg....gg.","gg......gg"],
  rocket: ["....gg....","...gggg...","...g..g...","...gggg...","..gggggg..",".gggggggg.",".g.gggg.g.","...g..g...","....gg...."],
  trophy: ["...gggg...","...g..g...",".gggggggg.",".g.g..g.g.",".ggg..ggg.","...gggg...","....gg....","....gg....","..gggggg.."],
  archive: ["..gggggg..",".gg....gg.",".gggggggg.",".g......g.",".g.gggg.g.",".g......g.",".g.gggg.g.",".g......g.",".gggggggg."],
  signal: ["....gg....","...g..g...","..g.gg.g..",".g.g..g.g.","...g..g...","....gg....","....gg....","...g..g...","..gggggg.."],
  atlas: ["...gggg...","..g....g..",".g..gg..g.","g..g..g..g","g.g.gg.g.g","g..g..g..g",".g..gg..g.","..g....g..","...gggg..."],
  lock: ["...gggg...","..gg..gg..","..g....g..","..g....g..",".gggggggg.",".g......g.",".g..gg..g.",".g..gg..g.",".gggggggg."],
  star: ["....gg....","....gg....","...gggg...","gggggggggg",".gggggggg.","..gggggg..","..gg..gg..",".gg....gg.",".g......g."],
} as const;
export type HudIcon = keyof typeof ICONS;
export function PixelIcon({ name, className = "" }: { name: HudIcon; className?: string }) {
  return <svg className={`hud-icon ${className}`} viewBox="0 0 10 9" aria-hidden="true" shapeRendering="crispEdges">{ICONS[name].flatMap((row,y)=>[...row].flatMap((pixel,x)=>pixel==='g'?[<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />]:[]))}</svg>;
}
export function GamePageHeader({ code, title, description, icon }: { code: string; title: string; description: string; icon: HudIcon }) {
  return <header className="game-page-header"><div className="page-emblem"><PixelIcon name={icon} /></div><div className="page-heading-copy"><div className="workspace-eyebrow">THE TELESCOPE <span aria-hidden="true">/</span> {code}</div><h1 className="page-title">{title}</h1><p className="muted">{description}</p></div></header>;
}
export function GameEmptyState({ icon, title, children, actions, loading = false }: { icon: HudIcon; title: string; children?: ReactNode; actions?: ReactNode; loading?: boolean }) {
  return <div className={`game-empty ${loading ? "is-loading" : ""}`} role={loading ? "status" : undefined}><div className="empty-emblem"><PixelIcon name={icon} /></div><h2>{title}</h2>{children && <div className="empty-copy">{children}</div>}{actions && <div className="empty-actions">{actions}</div>}{loading && <span className="loading-pips" aria-hidden="true"><i/><i/><i/></span>}</div>;
}
export function WindowBar({ label, detail }: { label: string; detail?: string }) {
  return <div className="window-bar"><span><i aria-hidden="true" />{label}</span>{detail && <span className="window-detail">{detail}</span>}</div>;
}
