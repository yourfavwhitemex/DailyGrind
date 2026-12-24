// Sprite renderer. WebGL2 with one shader: every pixel of every sprite is lit by its place in the shop.
// The lighting follows LutLight2D (github.com/NullTale/LutLight2D, MIT): a pixel slides along a ramp from a cool shadow
// to its own colour, and lamp pools are banded and dithered on the light map's own pixel grid.
export const W=1671,H=942,LW=557,LH=314,GW=209,GH=118;
const VS=`#version 300 es
layout(location=0) in vec2 p;layout(location=1) in vec2 t;layout(location=2) in vec4 c;layout(location=3) in vec2 m;
uniform vec4 V;out vec2 u,w;out vec4 k;out vec2 n;
void main(){u=t;w=p;k=c;n=m;gl_Position=vec4((p.x-V.x)*V.z-1.,1.-(p.y-V.y)*V.w,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;
in vec2 u;in highp vec2 w;in vec4 k;in vec2 n;out vec4 o;
uniform sampler2D T,L,P;
const float M[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main(){
  vec2 z=vec2(textureSize(T,0)),p=u*z,e=floor(p+.5);   // sharp, even pixels at any zoom
  p=e+clamp((p-e)/max(fwidth(p),vec2(.0001)),-.5,.5);
  vec4 s=texture(T,p/z);if(s.a<.004)discard;
  vec3 c=s.rgb/s.a;c=mix(c*k.rgb,k.rgb,n.x);
  if(n.y>0.){
    vec2 q=w/vec2(${W}.,${H}.);
    vec3 a=texture(L,q).rgb*1.5,b=texture(P,q).rgb*1.5;
    float I=max(b.r,max(b.g,b.b));
    ivec2 g=ivec2(mod(floor(q*vec2(${LW}.,${LH}.)),4.));
    float d=(M[g.x+g.y*4]+.5)/16.;
    float band=floor(I*5.+.5+(d-.5)*.6)/5.;
    vec3 l=a+(I>.003?b/I:vec3(0.))*band;
    float J=max(l.r,max(l.g,l.b));vec3 h=J>.003?l/J:vec3(1.);float z=min(J,1.5);
    vec3 dark=c*vec3(.2,.21,.3)+vec3(.005,.005,.01);
    vec3 r=mix(dark,c*mix(vec3(1.),h,.72),min(z,1.))+c*h*max(z-1.,0.)*.9;
    c=mix(c,r,n.y);
  }
  float al=s.a*k.a;o=vec4(c*al,al);
}`;
export function createGfx(cv,force2d){
  const o={antialias:false,alpha:false,powerPreference:"high-performance"};
  let gl=null; if(!force2d)try{gl=cv.getContext("webgl2",o);}catch{}
  return gl?glBackend(cv,gl):canvasBackend(cv);
}
const WHITE=[1,1,1];
function glBackend(cv,gl){
  const N=10,MAXQ=512,data=new Float32Array(MAXQ*4*N);let q=0,cur=null,add=false,prog,U,vb;
  const texs=new WeakMap();
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;};
  let light,pool;
  const mk=f=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t;};
  let gen=0;
  function init(){
    gen++;prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);U=gl.getUniformLocation(prog,"V");["T","L","P"].forEach((n,i)=>gl.uniform1i(gl.getUniformLocation(prog,n),i));
    vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
    const ix=new Uint16Array(MAXQ*6);for(let i=0;i<MAXQ;i++)ix.set([0,1,2,0,2,3].map(v=>v+i*4),i*6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
    [[0,2,0],[1,2,2],[2,4,4],[3,2,8]].forEach(([l,n,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,N*4,f*4);});
    gl.enable(gl.BLEND);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.activeTexture(gl.TEXTURE1);light=mk(gl.LINEAR);gl.activeTexture(gl.TEXTURE2);pool=mk(gl.NEAREST);gl.activeTexture(gl.TEXTURE0);
  }
  init();
  let lost=false;
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();lost=true;});
  cv.addEventListener("webglcontextrestored",()=>{init();lost=false;});
  function flush(){
    if(!q)return;
    gl.bindTexture(gl.TEXTURE_2D,cur);gl.blendFunc(gl.ONE,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data.subarray(0,q*4*N));gl.drawElements(gl.TRIANGLES,q*6,gl.UNSIGNED_SHORT,0);q=0;
  }
  function tex(im,live){
    let e=texs.get(im);
    if(!e||e.gen!==gen){flush();e={t:mk(live?gl.NEAREST:gl.LINEAR),gen,fresh:true};texs.set(im,e);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);}
    else if(live){flush();gl.bindTexture(gl.TEXTURE_2D,e.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);}
    return e.t;
  }
  const api={kind:"webgl",get lost(){return lost;},
    begin(vx,vy,vw,vh,L){
      if(lost)return;
      gl.viewport(0,0,cv.width,cv.height);gl.uniform4f(U,vx,vy,2/vw,2/vh);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,light);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,L.amb);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,pool);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,L.pool);
      gl.activeTexture(gl.TEXTURE0);cur=null;q=0;
    },
    // quad: optional 4 corners [x,y]x4 (tl,tr,br,bl); lit 0..1; mix 0..1 replaces the colour with tint
    img(im,sx,sy,sw,sh,x,y,w,h,{alpha=1,flip=false,tint=WHITE,mix=0,lit=1,glow=false,quad=null,live=false}={}){
      if(lost||!im||!im.width)return;
      const t=tex(im,live);if(t!==cur||glow!==add||q>=MAXQ){flush();cur=t;add=glow;}
      const iw=im.width,ih=im.height;let u0=sx/iw,u1=(sx+sw)/iw;const v0=sy/ih,v1=(sy+sh)/ih;if(flip)[u0,u1]=[u1,u0];
      const Q=quad||[x,y,x+w,y,x+w,y+h,x,y+h],uv=[u0,v0,u1,v0,u1,v1,u0,v1];let i=q*4*N;
      for(let c=0;c<4;c++){data[i++]=Q[c*2];data[i++]=Q[c*2+1];data[i++]=uv[c*2];data[i++]=uv[c*2+1];data[i++]=tint[0];data[i++]=tint[1];data[i++]=tint[2];data[i++]=alpha;data[i++]=mix;data[i++]=lit;}
      q++;
    },
    end(){if(!lost)flush();}
  };
  return api;
}
// plain canvas version for browsers without WebGL2: same calls, softer lighting
function canvasBackend(cv){
  const c=cv.getContext("2d");let V,L,done;const tmp=document.createElement("canvas"),tc=tmp.getContext("2d");
  const applyLight=()=>{if(done)return;done=true;c.globalCompositeOperation="multiply";c.globalAlpha=1;c.drawImage(L.mix,0,0,W,H);c.globalCompositeOperation="source-over";};
  return {kind:"canvas",
    begin(vx,vy,vw,vh,l){V=[vx,vy,vw,vh];L=l;done=false;c.setTransform(cv.width/vw,0,0,cv.height/vh,-vx*cv.width/vw,-vy*cv.height/vh);},
    img(im,sx,sy,sw,sh,x,y,w,h,{alpha=1,flip=false,tint=WHITE,mix=0,lit=1,glow=false,quad=null}={}){
      if(!im||!im.width)return;if(!lit)applyLight();
      c.globalAlpha=alpha;c.globalCompositeOperation=glow?"lighter":"source-over";c.save();
      if(mix>.5){tmp.width=sw;tmp.height=sh;tc.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);tc.globalCompositeOperation="source-in";tc.fillStyle=`rgb(${tint.map(v=>v*255|0)})`;tc.fillRect(0,0,sw,sh);im=tmp;sx=sy=0;}
      if(quad){c.transform((quad[2]-quad[0])/sw,(quad[3]-quad[1])/sw,(quad[6]-quad[0])/sh,(quad[7]-quad[1])/sh,quad[0],quad[1]);c.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);}
      else if(flip){c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,sx,sy,sw,sh,0,0,w,h);}
      else c.drawImage(im,sx,sy,sw,sh,x,y,w,h);
      c.restore();c.globalAlpha=1;c.globalCompositeOperation="source-over";
    },
    end(){applyLight();}
  };
}

/* ---------- light maps ---------- */
const mk=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return[c,c.getContext("2d")];};
const [amb,A]=mk(LW,LH),[poolC,B]=mk(LW,LH),[glowC,G]=mk(GW,GH),[mixC,X]=mk(LW,LH);
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const lerp=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k;
const key=(K,x)=>{for(let i=1;i<K.length;i++)if(x<=K[i][0])return lerp(K[i-1][1],K[i][1],(x-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[K.length-1][1];};
const IN_I=[[0,.8],[.35,.72],[.6,.62],[1,.54]],IN_C=[[0,[1,.96,.92]],[.35,[.92,.92,.96]],[.6,[.8,.84,.98]],[1,[.7,.77,1]]];
const OUT_C=[[0,[1,.95,.88]],[.5,[1,.88,.84]],[1,[1,1,1]]],SUN=[[0,.42],[.25,.2],[.4,0],[1,0]];
const LAMPS=[[150,520,300],[640,650,320],[440,360,250],[985,560,300],[1290,470,280],[1500,640,300]];
const rgb=(c,i,k=1.5)=>`rgb(${c.map(v=>Math.max(0,Math.min(255,v*i*255/k|0)))})`;
function spot(c,s,x,y,r,col,i,k){if(i<.01)return;const g=c.createRadialGradient(x*s,y*s,0,x*s,y*s,r*s);g.addColorStop(0,rgb(col,i,k));g.addColorStop(.55,rgb(col,i*.45,k));g.addColorStop(1,"#000");c.fillStyle=g;c.beginPath();c.arc(x*s,y*s,r*s,0,7);c.fill();}
function bloom(x,y,rx,ry,c,i){const s=GW/W;G.save();G.translate(x*s,y*s);G.scale(1,ry/rx);const g=G.createRadialGradient(0,0,0,0,0,rx*s);g.addColorStop(0,rgb(c,i,1));g.addColorStop(1,"#000");G.fillStyle=g;G.beginPath();G.arc(0,0,rx*s,0,7);G.fill();G.restore();}
const reset=(c,w,h,f)=>{c.globalCompositeOperation="source-over";c.fillStyle=f;c.fillRect(0,0,w,h);};
export const sunAt=tod=>key(SUN,tod);
export const nightAt=tod=>smooth(.5,.8,tod);
// st: {room,tod,t,door,register,scale,camPose,hot:[[x,y]...]}
export function lightMaps(st){
  const s=LW/W,{t,tod}=st;
  if(st.room==="press"){
    reset(A,LW,LH,rgb([.92,.88,1],.72));reset(B,LW,LH,"#000");reset(G,GW,GH,"#000");B.globalCompositeOperation=G.globalCompositeOperation="lighter";
    for(const[x,y,r]of[[480,520,520],[1000,520,480],[1480,560,360]])spot(B,s,x,y,r,[1,.95,.88],.42,1.5);
    spot(B,s,1500,150,260,[1,.82,.5],.4,1.5);
    st.hot.forEach(([x,y],i)=>{const f=.9+.1*Math.sin(t*11+i*2);spot(B,s,x,y-40,230,[1,.55,.25],.55*f,1.5);bloom(x,y-112,104,22,[1,.45,.15],.5*f);});
  }else{
    const i=key(IN_I,tod),c=key(IN_C,tod),oc=key(OUT_C,tod);
    reset(A,LW,LH,rgb(c,i));A.fillStyle=rgb(oc,1.02);A.fillRect(1184*s,0,222*s,190*s);A.beginPath();[[1470,40],[1602,40],[1566,284],[1432,284]].forEach(([x,y])=>A.lineTo(x*s,y*s));A.fill();
    reset(B,LW,LH,"#000");B.globalCompositeOperation="lighter";
    const sun=sunAt(tod)*(1+.05*Math.sin(t*.7));
    if(sun>.01){const g=B.createLinearGradient(0,340*s,0,760*s);g.addColorStop(0,rgb([1,.86,.66],sun));g.addColorStop(1,"#000");B.fillStyle=g;
      for(const x of[1178,1288,1440]){B.beginPath();[[x,346],[x+96,346],[x-150,760],[x-246,760]].forEach(([a,b])=>B.lineTo(a*s,b*s));B.fill();}}
    const on=.72+.28*smooth(0,.6,tod);   // the lamps never go off in here
    for(const[x,y,r]of LAMPS)spot(B,s,x,y,r,[1,.95,.86],.54*on,1.5);
    const dark=1-i,neon=(.2+.8*dark)*(.95+.05*Math.sin(t*13)*Math.sin(t*3.1)),tv=[[.35,.8,.85],[1,.75,.3],[1,.2,.25]][st.camPose];
    spot(B,s,395,90,380,[1,.24,.22],neon*.8,1.5);spot(B,s,806,110,220,tv,st.camPose?.75:.2+.3*dark,1.5);spot(B,s,806,290,150,[.45,.75,1],.12+.4*dark,1.5);spot(B,s,895,220,150,[1,.8,.45],.8*on,1.5);spot(B,s,1079,120,170,[1,.78,.4],.15+.5*dark,1.5);
    spot(B,s,1265,384,200,[1,.9,.55],.75*st.register,1.5);spot(B,s,640,640,230,[1,.95,.75],.7*st.scale,1.5);spot(B,s,1500,390,190,oc,.5*st.door,1.5);
    if(st.camPose===2)spot(B,s,640,640,360,[1,.16,.2],.28+.1*Math.sin(t*9),1.5);
    reset(G,GW,GH,"#000");G.globalCompositeOperation="lighter";
    bloom(395,56,300,70,[1,.16,.16],.06+.34*dark*neon);bloom(806,88,120,70,tv,st.camPose?.32:.06+.12*dark);bloom(895,214,70,60,[1,.7,.35],.3*on*dark);bloom(806,272,70,44,[.3,.6,1],.05+.2*dark);bloom(1079,114,80,60,[1,.65,.25],.04+.22*dark);
  }
  if(st.need2d){reset(X,LW,LH,"#000");X.globalCompositeOperation="lighter";X.globalAlpha=1;for(let k=0;k<2;k++){X.globalAlpha=k?.5:1;X.drawImage(amb,0,0);X.drawImage(poolC,0,0);}X.globalAlpha=1;X.fillStyle="#18141c";X.fillRect(0,0,LW,LH);}
  return {amb,pool:poolC,glow:glowC,mix:mixC};
}
