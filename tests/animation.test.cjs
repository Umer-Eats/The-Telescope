const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
function moduleFor(file,globals={}){const context={exports:{},...globals};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,context);return context.exports;}

test('Webb has eighteen distinct mirror segments around an open center and five shield layers',()=>{
 const m=moduleFor('src/engine/webb-model.ts');assert.equal(m.WEBB_SEGMENTS.length,18);assert.equal(new Set(m.WEBB_SEGMENTS.map(s=>`${s.q}:${s.r}`)).size,18);assert.equal(m.WEBB_SEGMENTS.some(s=>s.q===0&&s.r===0),false);assert.equal(m.WEBB_SHIELD_LAYERS,5);
});
test('Webb optical axis points up and left toward the central artwork',()=>{
 const m=moduleFor('src/engine/webb-model.ts');for(const t of [0,20,100]){const start=m.projectWebb(m.WEBB_OPTICAL_AXIS[0],t),end=m.projectWebb(m.WEBB_OPTICAL_AXIS[1],t);assert.ok(end[0]<start[0]);assert.ok(end[1]<start[1]);}
});
test('downward travel preserves fractional motion and wraps without a jump in distance',()=>{
 const m=moduleFor('src/engine/space-motion.ts');assert.equal(m.advanceVertical(20,1.25,720),21.25);assert.equal(m.advanceVertical(723,3,720),-2);assert.equal(m.advanceVertical(m.advanceVertical(20,5.5,720),7.25,720),m.advanceVertical(20,12.75,720));
});
test('one clock serves multiple artwork surfaces and stops after the last unsubscribe',()=>{
 let id=0;const frames=new Map(),listeners={},media={matches:false,addEventListener:(name,fn)=>{listeners[name]=fn;}};
 const m=moduleFor('src/engine/animation-clock.ts',{window:{matchMedia:()=>media},document:{hidden:false,addEventListener(){}},performance:{now:()=>1000},requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:i=>frames.delete(i)});
 let a=0,b=0;const stopA=m.subscribeAnimation(()=>a++),stopB=m.subscribeAnimation(()=>b++);assert.equal(frames.size,1);
 const [i,callback]=[...frames.entries()][0];frames.delete(i);callback(1000);assert.equal(a,2);assert.equal(b,2);
 stopA();assert.equal(frames.size,1);stopB();assert.equal(frames.size,0);
});
test('reduced motion freezes material time and schedules no continuous artwork frames',()=>{
 let scheduled=0;const m=moduleFor('src/engine/animation-clock.ts',{window:{matchMedia:()=>({matches:true,addEventListener(){}})},document:{hidden:false,addEventListener(){}},performance:{now:()=>1000},requestAnimationFrame:()=>{scheduled++;return 1;},cancelAnimationFrame(){}});
 let value=-1;const stop=m.subscribeAnimation(t=>{value=t;});assert.equal(value,0);assert.equal(scheduled,0);assert.equal(m.motionTime(50),0);stop();
});
