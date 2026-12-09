/** RAF timestamps may precede performance.now() by part of the current frame. */
export function travelProgress(now:number,start:number,duration:number){
  return Math.max(0,Math.min(1,(now-start)/Math.max(1,duration)));
}
