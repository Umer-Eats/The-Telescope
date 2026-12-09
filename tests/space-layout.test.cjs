const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
const context={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/engine/space-layout.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,context);
const {placeBackdrop,backdropDepth}=context.exports;
test('background depth varies apparent size, brightness and downward speed together',()=>{
 const far=backdropDepth(()=>0),near=backdropDepth(()=>1);
 assert.ok(near.size>far.size*3);assert.ok(near.speed>far.speed*2);assert.ok(near.opacity>far.opacity);
 assert.ok(far.size>=18&&near.size<=83);
});
test('initial background formations have breathing room and uneven positions',()=>{
 let seed=33;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const objects=[];
 for(let i=0;i<4;i++)objects.push({...placeBackdrop(1280,720,objects,50,true,random),size:50});
 for(let i=0;i<objects.length;i++)for(let j=i+1;j<objects.length;j++)assert.ok(Math.hypot(objects[i].x-objects[j].x,objects[i].y-objects[j].y)>150);
 assert.ok(new Set(objects.map(o=>Math.round(o.y/30))).size>2);
});
test('new background bodies enter above the viewport instead of popping into view',()=>{
 const p=placeBackdrop(1280,720,[],80,false);assert.ok(p.y+80<0);assert.ok(p.x>=0&&p.x+80<=1280);
});
