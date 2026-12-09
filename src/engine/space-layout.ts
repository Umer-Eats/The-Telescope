export type BackdropBody = { x: number; y: number; size: number };
/** Choose the most spacious of several candidates, rather than a repeated edge column. */
export function placeBackdrop(width: number, height: number, existing: BackdropBody[], size: number, initial: boolean, random = Math.random) {
  let best = { x:0,y:0 }, bestScore = -Infinity;
  for (let i=0;i<30;i++) {
    const x=(.035+random()*.93)*width-size/2;
    const y=initial ? (.08+random()*.80)*height : -size-10-random()*50;
    const centerX=(x+size/2)/width, centerY=(y+size/2)/height;
    const spacing=existing.length ? Math.min(...existing.map(o=>Math.hypot(x-o.x,y-o.y)-(size+o.size)/2)) : random()*height;
    // Leave the central title and spiral readable while allowing broad, uneven margins.
    const central = centerX>.25&&centerX<.75&&centerY<.85;
    const score=spacing-(central ? width*.55 : 0);
    if(score>bestScore){bestScore=score;best={x,y};}
  }
  return best;
}
export function backdropDepth(random = Math.random) {
  const depth=.1+random()*.9;
  return {depth,size:18+depth*depth*65,opacity:.22+depth*.43,speed:.18+depth*.52};
}
