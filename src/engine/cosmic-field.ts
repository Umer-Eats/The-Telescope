/** Shared pixel stars and cached asteroid rocks for the sky and mission map. */
export type CosmicStar={x:number;y:number;size:number;brightness:number;phase:number;color:string;depth:number};
export function makeStars(width:number,height:number,count:number,random=Math.random):CosmicStar[] {
  return Array.from({length:count},()=>{const bright=random()>.83;return{x:random()*width,y:random()*height,size:bright?2:1,brightness:bright?.72+random()*.28:.10+random()*.30,phase:random()*Math.PI*2,color:["#d8eaff","#ffe7af","#e3d4ff","#c4fff3"][Math.floor(random()*4)],depth:.2+random()*.8};});
}
export function drawStars(ctx:CanvasRenderingContext2D,stars:CosmicStar[],time:number,dt:number,height:number,speed:number) {
  for(const s of stars){s.y=(s.y+speed*s.depth*dt+height)%height;const glint=.73+.27*Math.sin(time*(.5+s.depth*.7)+s.phase);ctx.globalAlpha=s.brightness*glint;ctx.fillStyle=s.color;ctx.fillRect(s.x,s.y,s.size,s.size);
    if(s.brightness>.7){ctx.globalAlpha=s.brightness*glint*.25;ctx.fillRect(s.x-2,s.y, s.size+4,1);ctx.fillRect(s.x,s.y-2,1,s.size+4);ctx.globalAlpha=s.brightness*.08;ctx.fillRect(s.x-2,s.y-2,s.size+4,s.size+4);}
  }ctx.globalAlpha=1;
}
export type Asteroid={x:number;y:number;vx:number;vy:number;size:number;angle:number;spin:number;rock:number;cluster:number};
export function makeAsteroids(width:number,height:number,map=false,random=Math.random):Asteroid[]{
  const rocks:Asteroid[]=[];
  for(let group=0;group<(map?4:5);group++){
    const x=random()*width,y=random()*height,depth=.25+random()*.75,vx=(map?5:10)+depth*(map?7:14),vy=vx*.58;
    const count=group%2===0?3+Math.floor(random()*3):1;
    for(let i=0;i<count;i++)rocks.push({x:x+(random()-.5)*(map?34:95),y:y+(random()-.5)*(map?20:65),vx,vy,size:(map?3:5)+random()*(map?6:12)*depth,angle:random()*6.28,spin:(random()-.5)*.24,rock:Math.floor(random()*4),cluster:group});
  }return rocks;
}
export function advanceAsteroid(a:Asteroid,dt:number,width:number,height:number,speed=1){
  a.x+=a.vx*dt*speed;a.y+=a.vy*dt*speed;a.angle+=a.spin*dt;
  // Wrap a whole belt through a larger virtual tile so its cluster stays together.
  const margin=120;a.x=((a.x+margin)%(width+margin*2)+(width+margin*2))%(width+margin*2)-margin;
  a.y=((a.y+margin)%(height+margin*2)+(height+margin*2))%(height+margin*2)-margin;
}
let rockArt:HTMLCanvasElement[]|undefined;
function asteroidArt(){
  if(rockArt)return rockArt;
  rockArt=Array.from({length:4},(_,variant)=>{const c=document.createElement('canvas');c.width=c.height=16;const ctx=c.getContext('2d')!;
    ctx.fillStyle=['#656470','#79716b','#686d73','#8a7a6b'][variant];ctx.beginPath();[[5,1],[10,1],[14,5],[13,11],[9,15],[3,13],[1,7]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
    ctx.fillStyle='#b4ada0';ctx.fillRect(5,2,5,2);ctx.fillRect(3,4,2,4);ctx.fillStyle='#272d36';ctx.fillRect(7,6,4,3);ctx.fillRect(4,10,3,2);ctx.fillStyle='#4a4b56';ctx.fillRect(10,10,2,3);ctx.fillRect(5,6,1,1);return c;});return rockArt;
}
export function drawAsteroids(ctx:CanvasRenderingContext2D,rocks:Asteroid[],dt:number,width:number,height:number,speed=1){
  const art=asteroidArt();for(const a of rocks){advanceAsteroid(a,dt,width,height,speed);ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.angle);ctx.globalAlpha=.35+a.size*.025;ctx.imageSmoothingEnabled=false;ctx.drawImage(art[a.rock],-a.size/2,-a.size/2,a.size,a.size);ctx.restore();}
}
export function drawFormationAura(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,time:number,phase:number){
  const hue=(195+Math.sin(time*.25+phase)*120+360)%360,pulse=.7+.3*Math.sin(time*.8+phase),radius=size*.8;
  const g=ctx.createRadialGradient(x,y,size*.12,x,y,radius);g.addColorStop(0,`hsla(${hue},85%,67%,${.2*pulse})`);g.addColorStop(.45,`hsla(${hue},85%,57%,${.1*pulse})`);g.addColorStop(1,`hsla(${hue},85%,45%,0)`);
  ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);ctx.restore();
}
