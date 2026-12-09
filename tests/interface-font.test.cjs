const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('lowercase p and y share the x-height and have real descenders',()=>{
 const font=fs.readFileSync('public/fonts/telescope-relay.ttf'),tables={};
 for(let i=0;i<font.readUInt16BE(4);i++){const p=12+i*16;tables[font.toString('ascii',p,p+4)]=font.readUInt32BE(p+8);}
 function bounds(char){const glyphId=char.charCodeAt(0)-31,p=tables.glyf+font.readUInt32BE(tables.loca+glyphId*4);return{bottom:font.readInt16BE(p+4),top:font.readInt16BE(p+8)};}
 for(const c of ['p','y','q','g']){assert.equal(bounds(c).top,bounds('e').top);assert.ok(bounds(c).bottom<0);assert.ok(bounds(c).top<bounds(c.toUpperCase()).top);}
});
