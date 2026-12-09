/** Original pixel mark: a gold segmented mirror held inside an orbital frame. */
export function TelescopeLogo({ className = "" }: { className?: string }) {
  return <svg className={`telescope-logo ${className}`} viewBox="0 0 32 32" aria-hidden="true" shapeRendering="crispEdges">
    <path fill="#586c79" d="M8 2h16v2h4v4h2v16h-2v4h-4v2H8v-2H4v-4H2V8h2V4h4z"/>
    <path fill="#090f14" d="M9 4h14v2h4v4h1v12h-2v4h-4v2H10v-2H6v-4H4V10h2V6h3z"/>
    <path fill="#ddba66" d="M18 6h6v2h2v6h-2v2h-6v-2h-2V8h2zM12 12h5v2h2v5h-2v2h-5v-2h-2v-5h2z"/>
    <path fill="#f6e0a3" d="M19 8h4v4h-4zM12 14h4v4h-4z"/>
    <path fill="#8ba4b3" d="M8 20h3v-2h2v5h-2v2H6v-2h2zM16 21h2v5h-2zM12 26h12v2H12z"/>
    <path fill="#e2d6b2" d="M5 8h2v2H5zM24 22h2v2h-2z"/>
  </svg>;
}
