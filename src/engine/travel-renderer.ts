const depthSeed=(i:number)=>{const n=Math.sin(i*73.17+19)*43758.5453;return n-Math.floor(n);};
const STARLIGHT=[[234,232,224],[190,196,194],[250,249,244],[142,151,153]];
const rays=Array.from({length:135},(_,i)=>({angle:i*2.39996,depth:depthSeed(i),color:STARLIGHT[i%4],width:i%7===0?2:1}));
/** Deterministic frame rendering also allows inspection of the brightest mid-flight frame. */
export function drawTravelFrame(ctx:CanvasRenderingContext2D,progress:number,kind:"boost"|"hyper",width:number,height:number){
  const p=Math.max(0,Math.min(1,progress)),envelope=Math.sin(Math.PI*p),cx=width*.5,cy=height*.44;
  ctx.clearRect(0,0,width,height);
  ctx.fillStyle=`rgba(6,8,7,${envelope*(kind==='hyper'?.86:.48)})`;ctx.fillRect(0,0,width,height);
  ctx.save();ctx.globalCompositeOperation='screen';
  const max=Math.hypot(width,height)*.65,count=kind==='hyper'?135:85;
  for(let i=0;i<count;i++){
    const ray=rays[i],d=(ray.depth+p*(kind==='hyper'?4:2.2))%1,radius=8+d*d*max;
    const trail=(4+d*d*(kind==='hyper'?75:38))*envelope;
    const x=cx+Math.cos(ray.angle)*radius,y=cy+Math.sin(ray.angle)*radius;
    ctx.strokeStyle=`rgba(${ray.color.join(',')},${envelope*(.2+d*.7)})`;ctx.lineWidth=ray.width;
    ctx.beginPath();ctx.moveTo(Math.round(x),Math.round(y));ctx.lineTo(Math.round(x+Math.cos(ray.angle)*trail),Math.round(y+Math.sin(ray.angle)*trail));ctx.stroke();
  }
  // Broken pixel rings expand out of the vanishing point without a white flash.
  for(let ring=0;ring<3;ring++){
    const r=((p*1.5+ring/3)%1)*max;
    ctx.strokeStyle=`rgba(201,208,194,${envelope*.3})`;ctx.lineWidth=1;
    for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.beginPath();ctx.arc(cx,cy,r,a,a+.13);ctx.stroke();}
  }
  ctx.restore();
}
export function drawTravelBodies(ctx:CanvasRenderingContext2D,bodies:CanvasImageSource[],progress:number,kind:"boost"|"hyper",width:number,height:number){
  const angles=[2.8,.35,4.4,1.4,5.9],count=Math.min(bodies.length,kind==='hyper'?5:3);
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=false;
  for(let i=0;i<count;i++){
    const t=(progress-i*.065)/.72;if(t<=0||t>=1)continue;
    const depth=t*t,distance=10+depth*Math.hypot(width,height)*.68,size=4+depth*(34+(i%3)*7);
    const x=width*.5+Math.cos(angles[i])*distance,y=height*.44+Math.sin(angles[i])*distance;
    ctx.globalAlpha=Math.sin(Math.PI*t)*.95;ctx.drawImage(bodies[i],Math.round(x-size/2),Math.round(y-size/2),size,size);
  }
  ctx.restore();
}
