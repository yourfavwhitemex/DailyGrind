// The studio and the print room: art, clips, the camera, and everything that gets drawn.
// All art is on one pixel grid: one art pixel is 3 world units.
import {createGfx,lightMaps,nightAt,sunAt,W,H,GW,GH} from "./gfx.js";
import {STAGES,ink,mixed,TEES} from "./rules.js";
import {fx} from "./fx.js";
import {small} from "./prints.js";
import {repaint,CUTS} from "./meta.js";
export const A={};
const ART={studio:"studio",night:"night",press:"press",hero:"hero",clients:"clients",tv:"tv",logo:"logo",marks:"marks",items:"items",inks:"inks",espresso:"espresso",boombox:"boombox",
  room:"printroom",front:"front",garb:"garb",flat:"flat"};
for(const k in ART){const i=new Image();i.src="art/"+ART[k]+".webp";A[k]=i;}
export const coreReady=Promise.all(Object.values(A).map(i=>i.decode().catch(()=>{})));
const Z=3,CW=92,CH=104,AX=46,AY=99;

/* ---------- the designer: hero.webp, 8 frames a row ---------- */
const F={down:[0,4],up:[4,6],side:[10,6],idle_d:16,idle_q:17,idle_s:18,idle_u:19,shades:20,crossed:21,peace:22,phone:23,pocket:24,thumb:25,guard:26,jump:27,crouch:28,run:29,reach:30,cheer:31};
const ACT={grab:.3,hand:.55,load:.55,reink:.6,fold:.5,cool:.7,cheer:9};
export const clipLen=n=>ACT[n];
/* ---------- clients.webp: a row each ---------- */
const CL={walk_in:[[0,1,2,3],.115],walk_out:[[10,11,12,13,14,15],.085],wait:[[4,4,4,5,5],.8],impatient:[[6,6,7,6],.4],served:[[8,9],.45]};
export const custLen=pose=>CL[pose][0].length*CL[pose][1];

export const PLOTS=[[330,369],[636,369],[942,369],[268,682],[612,682],[956,682]];
export const SPOT={ink:[438,438,505,505,575,575,652,652,738,738,828,828].map((y,i)=>[326-(i>>1)*5,y,"left"]),scale:[962,716,"left"],poster:[345,474,"up"],sticker:[546,474,"up"],cards:[326,692,"right"],serve:[1118,490,"right"],door:[1072,404,"up"],
  pressIn:[1476,412,"down"],pressOut:[1476,404,"up"]};
export const plotSpot=i=>i<3?[PLOTS[i][0]+18,548,"up"]:[PLOTS[i][0]+112,898,"up"];
const DOORWAY=[1500,366],INSIDE=[1496,420];
export const SWING=.2;
export const walkIn=f=>(54+Math.hypot(f[0]-INSIDE[0],f[1]-INSIDE[1]))/340;
export function custPos(f,k){const[x,y]=f,a=54,b=Math.hypot(x-INSIDE[0],y-INSIDE[1]),d=k*(a+b);if(d<=a)return[DOORWAY[0],DOORWAY[1]+d];const r=(d-a)/b;return[INSIDE[0]+(x-INSIDE[0])*r,INSIDE[1]+(y-INSIDE[1])*r];}
// walk around the press table (or down the aisle beside the presses)
export function route(room,a,b){
  if(room==="press"){const out=[];if(Math.abs(a[1]-b[1])>90){const x=1165;out.push([x,a[1]],[x,b[1]]);}out.push(b);return out;}
  const B=[352,572,928,822],cut=(p,q)=>{const x0=B[0]+3,y0=B[1]+3,x1=B[2]-3,y1=B[3]-3;let t0=0,t1=1;const dx=q[0]-p[0],dy=q[1]-p[1];for(const[d,n,m]of[[dx,x0-p[0],x1-p[0]],[dy,y0-p[1],y1-p[1]]]){if(!d){if(n>0||m<0)return false;continue;}let u=n/d,v=m/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>=t1)return false;}return true;};
  if(!cut(a,b))return[b];
  const C=[[350,566],[930,566],[930,826],[350,826]];let best=null,bd=1e9;const D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  for(const p of C){if(!cut(a,p)&&!cut(p,b)){const d=D(a,p)+D(p,b);if(d<bd){bd=d;best=[p,b];}}for(const q of C)if(q!==p&&!cut(a,p)&&!cut(p,q)&&!cut(q,b)){const d=D(a,p)+D(p,q)+D(q,b);if(d<bd){bd=d;best=[p,q,b];}}}
  return best||[b];
}
export const stageOf=p=>{const f=p.done/ink(p.ink).secs;let s=0;STAGES.forEach((v,i)=>{if(f>=v)s=i;});return f<1&&s===4?3:s;};
export const rgb1=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
// light inks go on dark tees
export const darkTee=id=>["hi","bone","mint"].includes(id);

/* ---------- view ---------- */
export function createWorld(cv){
  const force=new URLSearchParams(location.search).has("flat");
  let g;try{g=createGfx(cv,force);}catch(e){console.warn("WebGL unavailable, using canvas",e);const n=cv.cloneNode();cv.replaceWith(n);cv=n;g=createGfx(cv,true);}
  const V={x:0,y:0,w:W,h:H,s:1,cw:1,ch:1,drag:0,zoom:1,punch:0,shake:0};
  let L=null,lt=0;const drops=[],motes=Array.from({length:34},()=>({x:900+Math.random()*500,y:380+Math.random()*340,p:Math.random()*7,s:.5+Math.random()}));
  const dot=document.createElement("canvas");dot.width=dot.height=8;{const c=dot.getContext("2d");c.fillStyle="#fff";c.fillRect(2,2,4,4);}
  const solid=document.createElement("canvas");solid.width=solid.height=2;solid.getContext("2d").fillRect(0,0,2,2);
  const oval=document.createElement("canvas");oval.width=32;oval.height=10;{const c=oval.getContext("2d");c.fillStyle="#fff";for(let y=0;y<10;y++){const w=Math.round(Math.sqrt(1-((y-4.5)/5)**2)*16);c.fillRect(16-w,y,w*2,1);}}
  const halo=document.createElement("canvas");halo.width=halo.height=24;{const c=halo.getContext("2d"),q=c.createRadialGradient(12,12,0,12,12,12);q.addColorStop(0,"#f2f5ff");q.addColorStop(.4,"#aebcff44");q.addColorStop(1,"#0000");c.fillStyle=q;c.fillRect(0,0,24,24);}
  // strings of bulbs along the wall
  const BULBS=[];[[-10,330],[330,664],[664,980],[1160,1420],[1420,1690]].forEach(([a,b],n)=>{const k=Math.round((b-a)/52);for(let i=0;i<=k;i++){const u=i/k;BULBS.push([Math.round((a+(b-a)*u)/3)*3,Math.round((9+u*(1-u)*96)/3)*3,n+i]);}});
  const strings=t=>{for(let i=1;i<BULBS.length;i++){const[a,b]=BULBS[i-1],[c,d]=BULBS[i];if(c-a>70||c<a)continue;for(let k=0;k<1;k+=3/(c-a))g.img(solid,0,0,2,2,a+(c-a)*k,Math.round((b+(d-b)*k)/3)*3,3,3,{lit:0});}for(const[x,y,i]of BULBS){const on=.8+.2*Math.sin(t*1.4+i*1.9);g.img(dot,2,2,4,4,x,y+3,6,6,{tint:[1*on,.98*on,.92*on],mix:1,lit:0});g.img(halo,0,0,24,24,x-24,y-21,54,54,{glow:true,lit:0,alpha:.55*on});}};
  const px=(im,sx,sy,sw,sh,x,y,o)=>g.img(im,sx,sy,sw,sh,x,y,sw*Z,sh*Z,o);
  const RAW={};for(const k of["studio","night","press","room","front"])RAW[k]=A[k];const KEEP={studio:[[0,86,90,264],[262,212,290,244]],press:[[138,68,168,100]]};
  const api={V,colorway(hex){for(const k in RAW)A[k]=repaint(RAW[k],hex,KEEP[k]);},get cv(){return cv;},kind:g.kind,
    resize(w,h){const d=Math.min(2,devicePixelRatio||1);V.cw=w;V.ch=h;const cw=Math.round(w*d),ch=Math.round(h*d);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}V.s=Math.max(h/H,w/W);if(w/h>W/H*1.25)V.s=Math.max(w/W,h/(H*.86));},
    snap(){V.cam=null;},
    splat(x,y,color,n=14){for(let i=0;i<n;i++){const a=Math.random()*6.3,s=60+Math.random()*170;drops.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6-160,t:0,c:rgb1(color),r:3*(1+(i%3))});}},
    toWorld(x,y){return[V.x+x/V.s/V.zoom,V.y+y/V.s/V.zoom];},toView(x,y){return[(x-V.x)*V.s*V.zoom,(y-V.y)*V.s*V.zoom];},
    draw(st,dt){
      const z=V.zoom=1+.05*V.punch;V.punch=Math.max(0,V.punch-dt*3);V.shake=Math.max(0,V.shake-dt*3.2);
      const vw=V.cw/V.s/z,vh=V.ch/V.s/z,want=Math.max(0,Math.min(W-vw,st.focus-vw/2+V.drag));
      if(V.cam==null)V.cam=want;V.cam+=(want-V.cam)*Math.min(1,dt*(V.drag?14:4.2));if(!V.dragging)V.drag*=Math.max(0,1-dt*3);
      V.x=V.cam+(V.shake?(Math.random()-.5)*V.shake*14:0);V.y=Math.max(0,(H-vh)*(vh<H-40?.62:.5))+(V.shake?(Math.random()-.5)*V.shake*10:0);if(V.cw/V.ch<1.2)V.y=Math.max(0,H-vh);
      V.cam=Math.max(0,Math.min(W-vw,V.cam));V.x=Math.max(0,Math.min(W-vw,V.x));V.y=Math.max(0,Math.min(H-vh,V.y));
      lt+=dt;if(!L||lt>.045){lt=0;L=lightMaps({...st.light,need2d:g.kind==="canvas"});}
      g.begin(V.x,V.y,vw,vh,L);
      if(st.room==="press")pressroom(st);else studio(st);
      for(const d of drops){d.t+=dt;d.vy+=620*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;g.img(dot,2,2,4,4,Math.round(d.x/3)*3,Math.round(d.y/3)*3,d.r,d.r,{tint:d.c,mix:1,lit:.4});}
      for(let i=drops.length;i--;)if(drops[i].t>.55)drops.splice(i,1);
      g.img(L.glow,0,0,GW,GH,0,0,W,H,{lit:0,glow:true,live:true});
      fx.step(dt);const f=fx.render();if(f)g.img(f,0,0,f.width,f.height,0,0,W,H,{lit:0,live:true});
      if(st.fade>0)g.img(solid,0,0,2,2,V.x-20,V.y-20,vw+40,vh+40,{lit:0,alpha:st.fade,tint:[.05,.03,.07],mix:1});
      g.end();
    }
  };
  function person(a,sun){
    const x=Math.round(a.x/3)*3,y=Math.round(a.y/3)*3;
    g.img(oval,0,0,32,10,x-54,y-15,108,27,{tint:[.1,.05,.12],mix:1,alpha:.34,lit:0});
    if(sun>.05){const l=x-AX*Z,r=l+CW*Z,h=AY*Z,dx=-.42*h,dy=.36*h;g.img(a.im,a.sx,a.sy,CW,AY,0,0,0,0,{quad:[l+dx,y+dy,r+dx,y+dy,r,y,l,y],tint:[.08,.06,.16],mix:1,alpha:.3*Math.min(1,sun*1.8),lit:0,flip:a.flip});}
    px(a.im,a.sx,a.sy,CW,CH,x-AX*Z,y-AY*Z-Math.round((a.hop||0)/3)*3,{flip:a.flip,tint:a.tint,mix:a.mix||0});
    if(a.carry){const[im,i]=a.carry;g.img(im,i*24,0,24,24,x+(a.flip?-72:18),y-132,54,54,{});}
  }
  function player(p,t){
    let n,flip=false,hop=0;const left=p.face==="left",lr=left||p.face==="right";
    if(p.act){const c=p.act.clip,k=p.act.t;
      if(c==="grab"){n=F.guard;flip=left;}else if(c==="hand")n=F.thumb;else if(c==="cool")n=F.shades;else if(c==="fold")n=F.peace;
      else if(c==="cheer"){n=(k%.9)<.45?F.jump:F.cheer;hop=n===F.jump?Math.sin((k%.9)/.45*Math.PI)*33:0;}
      else{n=F.up[0]+(Math.floor(k*9)%2?0:2);hop=Math.floor(k*9)%2*3;}}
    else if(p.path.length){const c=lr?F.side:p.face==="up"?F.up:F.down,ms=lr?.072:p.face==="up"?.08:.11;n=c[0]+Math.floor(t/ms)%c[1];flip=left;}
    else if(p.work){n=Math.floor(t*7)%2?F.guard:F.reach;flip=true;}
    else if(p.pose)n=F[p.pose];
    else if((p.idle||0)>2.6)n=[F.pocket,F.crossed,F.phone,F.shades][Math.floor(p.idle/3.4)%4];
    else{n=lr?F.idle_q:p.face==="up"?F.idle_u:F.idle_d;flip=left;}
    return{im:A.hero,sx:n%8*CW,sy:(n>>3)*CH,x:p.x,y:p.y,flip,hop,carry:p.carry&&!p.act?p.carry[0]==="ink"?[A.inks,p.carry[1]]:[A.items,p.carry[1]]:null};
  }
  function studio(st){
    const{t,light}=st,nk=nightAt(light.tod),sun=sunAt(light.tod);
    px(A.studio,0,0,557,314,0,0);
    if(nk>.01)px(A.night,0,0,557,154,0,0,{alpha:nk});
    if(!st.home)px(A.logo,0,0,150,31,168,12,{lit:.75-.55*nk});
    strings(t);
    const live=light.camPose,fr=live===0?Math.floor(t*.6)%4:live===1?4+Math.floor(t*10)%2:6+(t%2.4>2.1?1:0);
    px(A.tv,fr*54,0,54,30,726,42,{lit:.15});
    if(st.own.counter)px(A.espresso,0,0,A.espresso.width,A.espresso.height,st.at.espresso[0]*3,st.at.espresso[1]*3);
    if(st.own.boombox)px(A.boombox,0,0,A.boombox.width,A.boombox.height,st.at.boombox[0]*3,st.at.boombox[1]*3-(Math.floor(t*6)%2?3:0));
    const list=st.customers.map(c=>{const[f,s]=CL[c.pose],k=c.pose==="served"?f[c.id%2]:f[Math.floor(c.t/s)%f.length];return{im:A.clients,sx:k*CW,sy:c.who.row*CH,x:c.x,y:c.y,hop:c.hop,flip:k===4,tint:c.flash?[1,.35,.3]:undefined,mix:c.flash||0};});
    if(st.player)list.push(player(st.player,t));
    list.push({y:792,table:true});
    list.sort((a,b)=>a.y-b.y);
    for(const a of list){if(!a.table){person(a,sun*(a.x>1230?.6:1));continue;}
      px(A.press,0,0,A.press.width,A.press.height,366,429);
      if(st.art){const{n,w,color}=st.art,k=Math.min(1,w/42),hw=66*k,hh=40*k,y=640,m=small(A.marks,n,color,88*k);g.img(m,0,0,m.width,m.height,0,0,0,0,{quad:[641-hw*.95,y-hh,641+hw*.95,y-hh,641+hw,y+hh,641-hw,y+hh],lit:.8});}}
    if(sun>.1)for(const m of motes){const y=380+((m.y-380+t*7*m.s)%340),x=m.x+Math.sin(t*.5+m.p)*22-(y-380)*.55;g.img(dot,2,2,4,4,Math.round(x/3)*3,Math.round(y/3)*3,3,3,{lit:0,glow:true,tint:[1,.8,.5],mix:1,alpha:sun*(.35+.35*Math.sin(t*1.3+m.p))});}
  }
  function pressroom(st){
    const{t}=st;px(A.room,0,0,557,314,0,0);
    const tee=i=>{const p=st.plots[i];if(!p)return;const[x,y]=PLOTS[i],c=ink(p.ink),col=mixed(p.ink,p.mix),cloth=p.tee??(darkTee(p.ink)?1:0),f=Math.min(1,p.done/c.secs),run=p.wet>0&&f<1,j=run&&Math.floor(t*14+i)%2?3:0;
      const cut=CUTS[p.cut]?p.cut:0;px(A.garb,cut*78,0,78,52,x-117,y-93+j,{tint:cloth===1?[.24,.21,.3]:rgb1(TEES[cloth].color)});if(cut)px(A.garb,cut*78,52,78,52,x-117,y-93+j,{tint:rgb1(col),mix:1});
      const m=small(A.marks,p.art??37,col,88),rows=Math.round(26*f);if(rows)g.img(m,0,0,88,rows*m.height/26,x-68,y-36+j,132,rows*3);
      if(run){const Y=y-48+rows*3;g.img(dot,2,2,4,4,x-81,Y,162,9,{tint:[.78,.52,.27],mix:1,lit:.7});g.img(dot,2,2,4,4,x-81,Y+9,162,3,{tint:rgb1(col),mix:1,lit:.4});}};
    [0,1,2].forEach(tee);const me=player(st.player,t);
    if(st.player.y<760)person(me,0);px(A.front,0,0,A.front.width,A.front.height,135,516);[3,4,5].forEach(tee);if(st.player.y>=760)person(me,0);
  }
  return api;
}
