const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
const context={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/engine/flight-motion.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,context);
const {flightNodes,flightScenery,flightPosition,approach,turnToward}=context.exports;
test('each completed task reaches its actual formation, including low-score completions',()=>{
 for(let stage=0;stage<3;stage++){
  const nodes=flightNodes(stage);assert.equal(flightPosition(0,stage),5);
  nodes.forEach((node,i)=>assert.equal(flightPosition((i+1)/3,stage),node.x));
  for(let p=0;p<1;p+=.01)assert.ok(flightPosition(p+.01,stage)>flightPosition(p,stage));
 }
});
test('off-center formation placement is stable through rerenders and varies by galaxy',()=>{
 assert.equal(JSON.stringify(flightNodes(0)),JSON.stringify(flightNodes(0)));
 assert.notEqual(JSON.stringify(flightNodes(0)),JSON.stringify(flightNodes(1)));
 for(let stage=0;stage<3;stage++)for(const n of flightNodes(stage)){assert.ok(n.x>20&&n.x<85);assert.ok(Math.abs(n.y-53)>10);}
});
test('travel easing is independent of frame rate and never overshoots',()=>{
 let x=5;for(let i=0;i<60;i++)x=approach(x,80,1/60);
 assert.ok(Math.abs(x-approach(5,80,1))<1e-10);assert.ok(x>5&&x<80);
 assert.equal(approach(5,80,0),5);
});
test('Webb turns through the shortest angle across the full-turn seam',()=>{
 const current=Math.PI-.01,target=-Math.PI+.01;
 const next=turnToward(current,target,.1);assert.ok(next>current);assert.ok(next-current<.02);
});
test('extra scenery fills the mission map without moving scored destinations',()=>{
 for(let stage=0;stage<3;stage++){
  const scenery=flightScenery(stage,9),nodes=flightNodes(stage);
  assert.equal(scenery.length,9);assert.equal(flightScenery(stage,2).length,2);
  for(const f of scenery){assert.ok(f.x>2&&f.x<98&&f.y>8&&f.y<92);assert.ok(f.size>=14&&f.size<=26);assert.ok(nodes.every(n=>Math.hypot((f.x-n.x)*3.1,(f.y-n.y)*1.55)>27));}
 }
});
