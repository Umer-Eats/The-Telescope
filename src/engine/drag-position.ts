export function dragPreviewPosition(x:number,y:number,width:number,height:number,viewWidth:number,viewHeight:number,side:"left"|"right"="right") {
  const gap=16,margin=12;
  const nextSide=side==="left" ? (x+width+gap+40<viewWidth ? "right" : "left") : (x+width+gap>viewWidth-margin ? "left" : "right");
  return {side:nextSide as "left"|"right",x:Math.max(margin,Math.min(viewWidth-width-margin,nextSide==="left"?x-width-gap:x+gap)),y:Math.max(margin,Math.min(viewHeight-height-margin,y+gap))};
}
