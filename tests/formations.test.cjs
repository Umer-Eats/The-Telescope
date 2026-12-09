const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
const sharp=require('sharp');
const formations=require('../src/game/formations.json');

test('77 individually illustrated formations have unique identities and atlas cells',()=>{
  assert.equal(formations.length,77);
  assert.equal(new Set(formations.map(f=>f.id)).size,77);
  assert.equal(new Set(formations.map(f=>`${f.sprite.sheet}:${f.sprite.slot}`)).size,77);
  assert.deepEqual(formations.reduce((groups,f)=>(groups[f.galaxyId]=(groups[f.galaxyId]||0)+1,groups),{}),{'milky-way':31,andromeda:5,lmc:15,triangulum:3,smc:3,whirlpool:4,pinwheel:3,bodes:3,cigar:3,sombrero:4,'centaurus-a':3});
  for(const f of formations){assert.match(f.sourceUrl,/^https:\/\//);assert.ok(f.blurb&&f.colorNote);}
});
test('mission scenes contain only objects belonging to their host galaxy and expose all 77',()=>{
  const output=ts.transpileModule(fs.readFileSync('src/game/galaxies.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
  const context={exports:{},require:()=>formations};vm.runInNewContext(output,context);
  const seen=new Set();
  for(const galaxy of context.exports.GALAXIES){
    assert.equal(galaxy.tasks.length,3);
    for(const f of [...galaxy.tasks,...galaxy.ambient]){assert.equal(f.galaxyId,galaxy.id);assert.equal(seen.has(f.id),false);seen.add(f.id);}
  }
  assert.equal(seen.size,77);
  assert.equal(formations.find(f=>f.id==='47-tuc').galaxyId,'milky-way');
  assert.equal(formations.find(f=>f.id==='ngc-206').galaxyId,'andromeda');
  assert.equal(formations.find(f=>f.id==='tarantula').galaxyId,'lmc');
});
test('every referenced artwork cell contains actual visible image data',async()=>{
  const sheets=new Map();
  for(const f of formations){
    if(!sheets.has(f.sprite.sheet))sheets.set(f.sprite.sheet,await sharp(`public/art/formations-natural-${f.sprite.sheet}.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true}));
    const {data,info}=sheets.get(f.sprite.sheet);
    const w=info.width/3,h=info.height/3,slot=f.sprite.slot;
    let visible=0;
    for(let y=Math.floor(Math.floor(slot/3)*h);y<Math.floor((Math.floor(slot/3)+1)*h);y++)for(let x=Math.floor(slot%3*w);x<Math.floor((slot%3+1)*w);x++)if(data[(y*info.width+x)*4+3]>128)visible++;
    assert.ok(visible>1000,`${f.id} must not have a blank sprite`);
  }
});
test('sprite loading shares each sheet but draws different objects from different source cells',async()=>{
  let imageLoads=0;const drawn=[];
  class ImageMock{naturalWidth=1254;naturalHeight=1254;set src(value){this.url=value;imageLoads++;queueMicrotask(()=>this.onload());}}
  const context={exports:{},require:()=>({}),Image:ImageMock,document:{createElement:()=>({width:0,height:0,getContext:()=>({clearRect(){},drawImage(...args){drawn.push(args);}})})}};
  const output=ts.transpileModule(fs.readFileSync('src/engine/sprites.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
  vm.runInNewContext(output,context);
  const api=context.exports,mercury=formations[0],earth=formations[2];
  api.makeSprite(mercury);api.makeSprite(earth);
  await api.prepareSprites(mercury);
  assert.equal(imageLoads,1);
  assert.equal(drawn.length,2);
  assert.notEqual(drawn[0][1],drawn[1][1]);
  assert.equal(api.makeSprite(earth),api.makeSprite(earth));
});
