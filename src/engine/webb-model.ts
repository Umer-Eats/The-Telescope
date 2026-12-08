/** Pixel geometry rebuilt from Webb's 18-segment mirror and five-layer sunshield. */
export type Point3 = [number, number, number];
export const WEBB_SEGMENTS = Array.from({ length: 5 }, (_, row) => row - 2).flatMap(q =>
  Array.from({ length: 5 }, (_, row) => row - 2).filter(r => Math.abs(q + r) <= 2 && (q !== 0 || r !== 0)).map(r => ({ q, r }))
);
export const WEBB_SHIELD_LAYERS = 5;
export const WEBB_OPTICAL_AXIS: [Point3, Point3] = [[0, 1.15, 0], [0, 1.15, -1.1]];
export function projectWebb([x, y, z]: Point3, time = 0): [number, number] {
  const a = -.12 + Math.sin(time * .11) * .009;
  const rx = x * Math.cos(a) + z * Math.sin(a), rz = z * Math.cos(a) - x * Math.sin(a);
  return [Math.round(126 + (rx * .73 + rz * .54) * 66), Math.round(176 + (-y + rz * .29 - rx * .14) * 66)];
}
function noise(x: number, y: number, seed: number) {
  let n = Math.imul(x + seed * 73, 374761393) ^ Math.imul(y + seed * 17, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function drawWebb(ctx: CanvasRenderingContext2D, time: number) {
  ctx.clearRect(0, 0, 252, 300);
  ctx.imageSmoothingEnabled = false;
  const project = (p: Point3) => projectWebb(p, time);
  function poly(points: Point3[], fill: string, seed: number, grain = true) {
    const ps = points.map(project);
    ctx.beginPath(); ps.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = "#151619"; ctx.lineWidth = 1; ctx.stroke();
    if (!grain) return;
    ctx.save(); ctx.clip();
    const minX = Math.min(...ps.map(p => p[0])), maxX = Math.max(...ps.map(p => p[0]));
    const minY = Math.min(...ps.map(p => p[1])), maxY = Math.max(...ps.map(p => p[1]));
    for (let y = minY; y <= maxY; y += 2) for (let x = minX; x <= maxX; x += 2) {
      const n = noise(x, y, seed);
      if (n < .12 || n > .87) { ctx.fillStyle = n < .12 ? "#0000002c" : "#fff5d522"; ctx.fillRect(x, y + (x % 4 ? 1 : 0), 1, 1); }
    }
    ctx.restore();
  }
  function line(a: Point3, b: Point3, color: string, width = 1) {
    const pa = project(a), pb = project(b); ctx.beginPath();ctx.moveTo(...pa);ctx.lineTo(...pb);ctx.strokeStyle = color;ctx.lineWidth = width;ctx.stroke();
  }
  // Dark solar array, spacecraft bus and antenna beneath the sunshield.
  poly([[.1,-.6,.7],[1.25,-.6,1.2],[1.25,-.6,2.1],[.1,-.6,1.6]], "#131b2c", 2);
  for (let i = 1; i < 6; i++) line([.1 + i * .19,-.6,.7 + i * .083],[.1 + i * .19,-.6,1.6 + i * .083], "#657080");
  line([.1,-.6,1.15],[1.25,-.6,1.65], "#657080");
  poly([[-.38,-.32,-.3],[.38,-.32,-.3],[.38,-.9,-.3],[-.38,-.9,-.3]], "#b69a5c", 4);
  poly([[.38,-.32,-.3],[.38,-.32,.4],[.38,-.9,.4],[.38,-.9,-.3]], "#70664e", 5);
  poly([[-.38,-.9,-.3],[.38,-.9,-.3],[.38,-.9,.4],[-.38,-.9,.4]], "#a4a29b", 6);
  // Five separate kite-shaped foil layers, with small moving illumination across facets.
  for (let layer = WEBB_SHIELD_LAYERS - 1; layer >= 0; layer--) {
    const y = -.03 - layer * .055;
    const scale = 1 + layer * .018;
    const points: Point3[] = [[0,y,-1.9*scale],[1.23*scale,y,-.1],[.85*scale,y,1.8*scale],[-.85*scale,y,1.8*scale],[-1.23*scale,y,-.1]];
    const shades = layer > 2 ? ["#8d7972","#ba9f95","#a78c82","#c0a69d","#877a77"] : ["#b7b8b5","#d7d6ce","#92979b","#c8c9c4","#a9a9a7"];
    const center: Point3 = [0, y + .006, .2];
    for (let i = 0; i < points.length; i++) {
      poly([center,points[i],points[(i+1)%points.length]],shades[(i+layer)%5],layer*9+i);
      if (layer === 0) line(center,points[i], "#f1e9dd55");
    }
  }
  // Telescope tower: the entire mirror/secondary system has a common optical axis.
  poly([[-.18,0,.1],[.18,0,.1],[.2,1.25,.1],[-.2,1.25,.1]], "#34363b", 12);
  const segmentRadius = .225;
  for (let i = 0; i < WEBB_SEGMENTS.length; i++) {
    const {q,r} = WEBB_SEGMENTS[i];
    const cx = q * segmentRadius * 1.5, cy = 1.15 + Math.sqrt(3) * segmentRadius * (r + q / 2);
    const points: Point3[] = Array.from({length:6},(_,k)=>[cx+Math.cos(k*Math.PI/3)*segmentRadius*.96,cy+Math.sin(k*Math.PI/3)*segmentRadius*.96,0]);
    const illumination = Math.sin(cx*3+cy*2-time*.4);
    const colors = ["#af7728","#bd8d38","#d6a746","#e9c267","#f4d582"];
    poly(points, colors[Math.max(0,Math.min(4,Math.floor((illumination+1)*2.4)))],40+i);
    line(points[3],points[4],"#ffe6a455");
  }
  // Black central instrument opening and the three secondary-mirror struts.
  poly([[-.13,1.02,-.01],[.13,1.02,-.01],[.13,1.28,-.01],[-.13,1.28,-.01]],"#202229",81);
  const secondary: Point3 = WEBB_OPTICAL_AXIS[1];
  for (const anchor of [[-.67,1.5,0],[.67,1.5,0],[0,.42,0]] as Point3[]) { line(anchor,secondary,"#15171b",3);line(anchor,secondary,"#b1ada2",1); }
  const p = project(secondary); ctx.fillStyle="#2a2b2e";ctx.fillRect(p[0]-4,p[1]-4,8,8);ctx.fillStyle="#bc8e39";ctx.fillRect(p[0]-2,p[1]-2,4,4);
  // Motion is illumination and slight attitude variation, never a CSS-floating photograph.
}
