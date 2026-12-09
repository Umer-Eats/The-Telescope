/** Generates a temporary browser test against the actual production GLSL shader. */
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
const context={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/engine/art-renderer.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,context);
const shaders={vertex:context.exports.ART_VERTEX,fragment:context.exports.ART_FRAGMENT};
const html=`<!doctype html><html><head><meta charset="utf-8"><title>Galaxy time regression</title><style>body{background:#08090c;color:#ddd;font:14px monospace;padding:24px}canvas{image-rendering:pixelated;width:432px;height:272px}pre{white-space:pre-wrap}</style></head><body><h1>Galaxy time regression</h1><canvas width="432" height="272"></canvas><pre id="report">Running…</pre><script>
const shaders=${JSON.stringify(shaders)};
(async()=>{
 const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
 if(!gl)throw Error('WebGL unavailable');
 function compile(type,code){const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader;}
 const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,shaders.vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,shaders.fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
 const image=new Image();image.src='/art/observatory-galaxy-natural.png';await image.decode();const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 const uniform=name=>gl.getUniformLocation(program,name);gl.uniform1i(uniform('source'),0);gl.uniform4f(uniform('rect'),0,0,1,1);gl.uniform2f(uniform('resolution'),432,272);gl.uniform1f(uniform('kind'),7);gl.uniform1f(uniform('identity'),81);gl.viewport(0,0,432,272);
 function frame(time){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(uniform('time'),time);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);const pixels=new Uint8Array(432*272*4);gl.readPixels(0,0,432,272,gl.RGBA,gl.UNSIGNED_BYTE,pixels);let area=0,flux=0,minX=432,maxX=0,minY=272,maxY=0,hash=0;for(let i=0;i<pixels.length;i+=4){const alpha=pixels[i+3],x=i/4%432,y=Math.floor(i/4/432);if(alpha>16){area++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);flux+=(pixels[i]+pixels[i+1]+pixels[i+2])*alpha/255;}hash=(Math.imul(hash,31)+pixels[i]+pixels[i+1]*3+pixels[i+2]*7)>>>0;}return{time,area,bounds:[minX,minY,maxX,maxY],flux,hash};}
 const times=[...Array.from({length:48},(_,i)=>i),48,72,96,600,3600,86400,604800,10000000];const frames=times.map(frame),base=frames[0];
 // The silhouette now rotates. Compare the same orbital phase after many loops,
 // and bound occupied area so rotation cannot erode into a thin ring.
 const shapeStable=frames.every(f=>{const phase=frame(f.time%48);return f.area===phase.area&&f.bounds.every((v,i)=>v===phase.bounds[i])&&f.area/base.area>.88&&f.area/base.area<1.12;});
 const densityStable=frames.every(f=>Math.abs(f.flux/base.flux-1)<.12);
 const stillAnimated=new Set(frames.slice(0,6).map(f=>f.hash)).size>3;
 const noClipping=frames.every(f=>f.bounds[0]>5&&f.bounds[1]>5&&f.bounds[2]<426&&f.bounds[3]<266);
 const result={pass:shapeStable&&densityStable&&stillAnimated&&noClipping,shapeStable,densityStable,stillAnimated,noClipping,testedFrames:frames.length,frames:frames.filter((_,i)=>i%12===0||i>=48)};
 document.querySelector('#report').textContent=JSON.stringify(result,null,2);document.title=result.pass?'PASS: stable animated spiral':'FAIL: galaxy shape regression';
})().catch(error=>{document.querySelector('#report').textContent=error.stack;document.title='FAIL: renderer error';});
</script></body></html>`;
fs.writeFileSync('public/__galaxy-regression.html',html);
console.log('Created public/__galaxy-regression.html; remove after browser verification.');
