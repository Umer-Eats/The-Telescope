const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
function moduleFor(file){const context={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,context);return context.exports;}
const {makeStars,makeAsteroids,advanceAsteroid}=moduleFor('src/engine/cosmic-field.ts');
let seed=150;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
test('star fields contain distinct bright and dim populations',()=>{
 const stars=makeStars(1280,720,220,random);assert.ok(stars.some(s=>s.brightness>.8));assert.ok(stars.some(s=>s.brightness<.2));assert.ok(new Set(stars.map(s=>s.color)).size>2);
 for(const s of stars)assert.ok(s.x>=0&&s.x<1280&&s.y>=0&&s.y<720);
});
test('asteroids vary in size, include clusters and singles, and move diagonally',()=>{
 const bodies=makeAsteroids(1280,720,false,random),clusters=new Map();for(const b of bodies)clusters.set(b.cluster,(clusters.get(b.cluster)||0)+1);
 assert.ok([...clusters.values()].some(n=>n===1));assert.ok([...clusters.values()].some(n=>n>=3));assert.ok(Math.max(...bodies.map(b=>b.size))>Math.min(...bodies.map(b=>b.size))*1.5);
 for(const b of bodies){const x=b.x,y=b.y;advanceAsteroid(b,1/60,1280,720);assert.ok(b.x>x&&b.y>y);}
});
test('asteroid travel wraps inside its virtual tile even after a long elapsed interval',()=>{
 const b=makeAsteroids(390,155,true,random)[0];advanceAsteroid(b,100000,390,155,3);assert.ok(b.x>=-120&&b.x<510&&b.y>=-120&&b.y<275);
});
const {dragPreviewPosition}=moduleFor('src/engine/drag-position.ts');
const {travelProgress}=moduleFor('src/engine/travel-motion.ts');
test('travel animation clamps an early RAF timestamp and always reaches completion',()=>{
 assert.equal(travelProgress(990,1000,1900),0);assert.equal(travelProgress(1950,1000,1900),.5);assert.equal(travelProgress(5000,1000,1900),1);assert.equal(travelProgress(1010,1000,0),1);
});
test('Boost and Hyper Jump render valid geometry even at early and final frames',()=>{
 const {drawTravelFrame}=moduleFor('src/engine/travel-renderer.ts');let arcs=0;
 const ctx=new Proxy({arc(x,y,r){assert.ok(Number.isFinite(r)&&r>=0);arcs++;}}, {get:(target,key)=>key in target?target[key]:()=>{},set:(target,key,value)=>{target[key]=value;return true;}});
 for(const kind of ['boost','hyper'])for(const p of [-.02,0,.25,.5,.75,1,1.1])drawTravelFrame(ctx,p,kind,432,272);
 assert.equal(arcs,2*7*36);
});
test('travel streaks use neutral starlight and flyby objects grow as they approach',()=>{
 const {drawTravelFrame,drawTravelBodies}=moduleFor('src/engine/travel-renderer.ts');const colors=[],draws=[];
 const ctx=new Proxy({drawImage(...args){draws.push(args);}}, {get:(target,key)=>key in target?target[key]:()=>{},set:(target,key,value)=>{if(key==='strokeStyle')colors.push(value);target[key]=value;return true;}});
 drawTravelFrame(ctx,.5,'hyper',432,272);
 assert.ok(colors.length>100);for(const color of colors){const rgb=color.match(/^rgba\((\d+),(\d+),(\d+),/);assert.ok(rgb);const values=rgb.slice(1).map(Number);assert.ok(Math.max(...values)-Math.min(...values)<=20);}
 drawTravelBodies(ctx,[{}],.2,'boost',432,272);const small=draws[0][3];draws.length=0;drawTravelBodies(ctx,[{}],.5,'boost',432,272);assert.ok(draws[0][3]>small);draws.length=0;drawTravelBodies(ctx,[{}],1,'boost',432,272);assert.equal(draws.length,0);
});
test('sentence previews flip left near the right edge and stay inside all edges',()=>{
 const right=dragPreviewPosition(1100,300,380,130,1280,720);assert.equal(right.side,'left');assert.ok(right.x+380<1100);
 for(const [w,h] of [[1280,720],[390,844]])for(const x of [0,20,w/2,w-1])for(const y of [0,h/2,h-1]){const pw=Math.min(380,w-24),p=dragPreviewPosition(x,y,pw,180,w,h);assert.ok(p.x>=12&&p.y>=12&&p.x+pw<=w-12&&p.y+180<=h-12);}
});
test('sentence preview side has hysteresis to prevent flicker at the threshold',()=>{
 const a=dragPreviewPosition(890,100,380,150,1280,720);assert.equal(a.side,'left');const b=dragPreviewPosition(880,100,380,150,1280,720,a.side);assert.equal(b.side,'left');assert.equal(dragPreviewPosition(700,100,380,150,1280,720,b.side).side,'right');
});
