/** Live pixel materials: surfaces deform and relight inside a stable silhouette. */
export const ART_VERTEX = `
  attribute vec2 position;
  varying vec2 uv;
  void main(){ uv = vec2(position.x * .5 + .5, .5 - position.y * .5); gl_Position = vec4(position,0.,1.); }
`;
export const ART_FRAGMENT = `
  precision highp float;
  varying vec2 uv;
  uniform sampler2D source;
  uniform vec4 rect;
  uniform vec2 resolution;
  uniform float time;
  uniform float kind;
  uniform float identity;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+identity*17.3)*43758.5453);}
  vec4 sampleArt(vec2 p){
    if(p.x<0.002||p.x>0.998||p.y<0.002||p.y>0.998)return vec4(0.);
    vec4 color=texture2D(source,rect.xy+clamp(p,vec2(.002),vec2(.998))*rect.zw);
    color.rgb*=smoothstep(.06,.3,color.a);
    return color;
  }
  vec2 flow(vec2 p,float t){
    return vec2(sin(p.y*15.+t*.8)+sin(p.x*21.-p.y*8.+t*.45),cos(p.x*17.-t*.65)+sin(p.y*26.+p.x*9.-t*.5))*.5;
  }
  void main(){
    vec2 p=uv;
    vec2 q=p;
    vec4 rest=sampleArt(p);
    float light=1.;
    float r=length(p-.5);
    // Gas/rock: advect longitude over a projected sphere, not a translated disc.
    if(kind<2.5){
      float radius=kind>1.5 ? .255 : .40;
      if(kind>1.5 && identity==8.)radius=.30;
      vec2 n=(p-.5)/radius;
      float d=dot(n,n);
      if(d<.96){
        float nz=sqrt(max(.001,1.-d));
        float speed=kind<.5 ? .11 : .055;
        float longitude=atan(n.x,nz)+time*speed;
        q.x=.5+sin(longitude)*sqrt(max(.001,1.-n.y*n.y))*radius*.78;
        if(kind<.5||kind>1.5)q.x+=sin(p.y*65.+time*.8)*.009;
        light=.83+.22*nz-.09*n.x;
      }else if(kind>1.5){
        // Ring material glints travel along the ellipse; the ring plane stays fixed.
        light=1.+.1*sin(atan(n.y,n.x)*18.-time*.9);
      }
    }
    // Nebulae: coherent gas currents, moving emission filaments and dark dust.
    if(kind>2.5&&kind<3.5){
      q+=flow(p,time)*.013+flow(p*1.8,time*.6)*.004;
      light=.94+.1*sin(p.x*27.+p.y*19.-time*.7);
    }
    // Star clusters: small orbital motion plus independently phased stellar glints.
    if(kind>3.5&&kind<4.5){
      vec2 d=p-.5;
      float a=.009*sin(time*.25+r*7.);
      q=.5+mat2(cos(a),-sin(a),sin(a),cos(a))*d;
    }
    // Remnants: expanding shock fronts and independently brightening knots.
    if(kind>4.5&&kind<5.5){
      q=.5+(p-.5)/(1.+.014*sin(time*.35));
      q+=flow(p,time*.55)*.005;
      light=.94+.14*sin(r*65.-time*1.7+identity);
    }
    // Comet: gas streams along two slightly different tail currents; head stays anchored.
    if(kind>5.5&&kind<6.5){
      float tail=smoothstep(.08,.5,length(p-vec2(.25,.63)));
      q+=flow(p+vec2(-time*.03,time*.02),time)*.018*tail;
      light=.94+.12*sin((p.x-p.y)*29.-time*2.3)*tail;
    }
    // Rigid orbital coordinates: no cumulative winding, stretching or radial drift.
    if(kind>6.5){
      // The original outer arms reach radius .655 in the deprojected disk.
      // A .75 scale reserves enough transparent space for every orbital angle,
      // including the quarter turns that previously crossed the canvas edges.
      vec2 d=(p-.5)/.75;
      float c=cos(-.35),s=sin(-.35);
      d=mat2(c,-s,s,c)*d; d.y/=.58;
      float phase=mod(time,48.)*(6.28318530718/48.);
      float angle=phase;
      d=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*d;
      d.y*=.58; q=.5+mat2(c,s,-s,c)*d;
      q+=vec2(sin(p.y*18.+phase),cos(p.x*17.+phase))*.001;
    }
    vec4 color=sampleArt(q);
    if(kind<2.5){
      // Fixed limb and atmosphere, independently drifting bright Earth cloud layers.
      if(identity==3.){
        vec4 cloud=sampleArt(q+vec2(sin(time*.18+p.y*8.)*.025,0.));
        float white=smoothstep(.68,.9,min(cloud.r,min(cloud.g,cloud.b)))*smoothstep(.25,.8,cloud.a);
        color.rgb=mix(color.rgb,cloud.rgb,white*.7);
      }
      color.rgb=mix(rest.rgb,color.rgb,smoothstep(.3,.95,color.a));
      color.a=rest.a;
    }
    float brightness=max(color.r,max(color.g,color.b));
    float star=pow(smoothstep(.57,.95,brightness),3.);
    if(kind>2.5){
      vec2 cell=floor(q*resolution*.7);
      light+=star*(.18*sin(time*(.8+hash(cell)*1.8)+hash(cell+2.)*6.28));
    }
    // Stationary dither and a small amount of evolving grain; reduced motion freezes time.
    float grain=(hash(floor(p*resolution))-.5)*.07;
    float liveGrain=(hash(floor(p*resolution)+floor(time*3.))-.5)*.012;
    color.rgb=clamp(color.rgb*light+grain+liveGrain,0.,1.);
    float bayer=mod(floor(p.x*resolution.x),2.)+2.*mod(floor(p.y*resolution.y),2.);
    color.rgb=floor(color.rgb*23.+bayer*.19)/23.;
    if(color.a<.055)discard;
    gl_FragColor=color;
  }
`;

class ArtRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private textures = new WeakMap<HTMLImageElement, WebGLTexture>();
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  constructor() {
    this.canvas=document.createElement("canvas");
    this.canvas.width=432;this.canvas.height=288;
    const gl=this.canvas.getContext("webgl",{alpha:true,antialias:false,depth:false,premultipliedAlpha:false});
    if(!gl)throw new Error("WebGL unavailable");
    this.gl=gl;
    const compile=(type:number,code:string)=>{
      const shader=gl.createShader(type)!;gl.shaderSource(shader,code);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader)||"Shader compilation failed");
      return shader;
    };
    const vertex=compile(gl.VERTEX_SHADER,ART_VERTEX),fragment=compile(gl.FRAGMENT_SHADER,ART_FRAGMENT);
    this.program=gl.createProgram()!;gl.attachShader(this.program,vertex);gl.attachShader(this.program,fragment);gl.linkProgram(this.program);
    if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw new Error("Artwork shader linking failed");
    gl.deleteShader(vertex);gl.deleteShader(fragment);gl.useProgram(this.program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(this.program,"position");gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    for(const name of ["rect","resolution","time","kind","identity"])this.uniforms[name]=gl.getUniformLocation(this.program,name);
    gl.uniform1i(gl.getUniformLocation(this.program,"source"),0);
  }
  draw(image:HTMLImageElement,rect:[number,number,number,number],kind:number,identity:number,time:number,target:HTMLCanvasElement):boolean{
    const gl=this.gl;if(gl.isContextLost())return false;
    let texture=this.textures.get(image);
    if(!texture){
      texture=gl.createTexture()!;this.textures.set(image,texture);gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    }else gl.bindTexture(gl.TEXTURE_2D,texture);
    const w=target.width,h=target.height;
    gl.viewport(0,this.canvas.height-h,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4fv(this.uniforms.rect,rect);gl.uniform2f(this.uniforms.resolution,w,h);
    gl.uniform1f(this.uniforms.time,time);gl.uniform1f(this.uniforms.kind,kind);gl.uniform1f(this.uniforms.identity,identity);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    const ctx=target.getContext("2d")!;ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(this.canvas,0,0,w,h,0,0,w,h);
    if (target.dataset && target.dataset.renderer !== "webgl") target.dataset.renderer = "webgl";
    return true;
  }
}
let renderer:ArtRenderer|null=null;
let unavailable=false;
export function renderPixelArt(image:HTMLImageElement,rect:[number,number,number,number],kind:number,identity:number,time:number,target:HTMLCanvasElement):boolean{
  if(unavailable)return false;
  try{renderer??=new ArtRenderer();return renderer.draw(image,rect,kind,identity,time,target);}catch{unavailable=true;return false;}
}
