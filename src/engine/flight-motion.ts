/** Repeatable, irregular stops: rerenders never shuffle the mission's geography. */
export function flightNodes(stage: number) {
  return [0,1,2].map(i => ({ x: 26+i*28+Math.sin(stage*7+i*4)*2, y: i%2 ? 68+(stage%2)*7 : 24+(stage*13+i*5)%14 }));
}
export function flightPosition(progress: number, stage: number) {
  const stops = [5,...flightNodes(stage).map(n=>n.x)];
  const p = Math.max(0,Math.min(3,progress*3));
  const segment = Math.min(2,Math.floor(p));
  return stops[segment]+(stops[segment+1]-stops[segment])*(p-segment);
}
/** Extra scenery occupies gaps between the three scored destinations. */
export function flightScenery(stage: number, count: number) {
  const positions = [[10,18],[16,82],[39,20],[42,85],[63,17],[68,83],[94,72],[74,46],[6,58]];
  return positions.slice(0,count).map(([x,y],i)=>({
    x:x+Math.sin(stage*13+i*9)*2,
    y:y+Math.sin(stage*7+i*3)*3,
    size:14+(i*7+stage*3)%13,
    delay:-i*1.7-stage,
  }));
}
export function approach(current: number, target: number, dt: number, speed = 3) {
  return current+(target-current)*(1-Math.exp(-Math.max(0,dt)*speed));
}
export function turnToward(current: number, target: number, dt: number) {
  const delta = Math.atan2(Math.sin(target-current),Math.cos(target-current));
  return current+delta*(1-Math.exp(-Math.max(0,dt)*4));
}
