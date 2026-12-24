import {brand,shade} from "./meta.js";
// The title screen: a rooftop court at night. Everything is painted in code on its own pixel grid, and it moves:
// searchlights sweep, a police chopper crosses downtown, windows flicker, and the jerseys swing on the line.
const HEX=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const RAMP=["#07080d","#0a0c14","#0e111c","#141927","#1b2234","#263047","#38425c","#565f78"].map(HEX);   // night, down to the city haze
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const KIT=[["#c22532","#f4f5f8","13"],["#f4f5f8","#101116","08"],["#1a1c25","#c6cad3","34"],["#1f49c8","#f4f5f8","21"],["#f0b92a","#101116","55"],["#aeb4c2","#101116","02"],["#c22532","#101116","90"]];
const DIG={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,7,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],8:[7,5,7,5,7],9:[7,5,7,1,7]};   // 3 x 5 digits
const INK="#0b0c11";
export function createTitle(cv){
  const c=cv.getContext("2d",{alpha:false}),calm=matchMedia("(prefers-reduced-motion: reduce)");
  let W=0,H=0,S=2,sig="",t=0,wait=0,sky,sc,city,roof,lit=[],g=null;
  const layer=()=>{const v=document.createElement("canvas");v.width=W;v.height=H;return[v,v.getContext("2d")];};
  function measure(){ // stand the roof under his feet, wherever the layout put him
    const m=document.querySelector(".mascot"),l=document.querySelector(".logo");if(!m||!l)return false;
    const w=innerWidth,h=innerHeight,r=m.getBoundingClientRect(),q=l.getBoundingClientRect(),k=[w,h,r.left|0,r.top|0].join();if(k===sig)return true;sig=k;
    S=w>=900&&h>=560?3:2;W=Math.ceil(w/S);H=Math.ceil(h/S);cv.width=W;cv.height=H;
    const feet=Math.round((r.top+r.height*.952)/S),me=Math.round((r.left+r.width/2)/S),R=Math.round(Math.min(W*.36,H*.3));
    g={feet,me,R,x:Math.round((q.left+q.width/2)/S),y:feet-Math.round(R*.62),edge:feet-11,left:Math.round(q.left/S),right:Math.round(q.right/S),top:Math.round(q.top/S)};build();return true;
  }
  function build(){
    let k0=11;const rnd=()=>(k0=k0*16807%2147483647)/2147483647;let q;
    g.big=S===3&&W>300;
    // sky: once, dithered
    [sky,sc]=layer();const im=sc.createImageData(W,H),d=im.data;for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j+=4){const v=Math.min(6.99,Math.max(0,y/g.edge)**1.5*7.2),f=v|0,C=RAMP[f+(v-f>BAYER[(y&3)*4+(x&3)]?1:0)];d[j]=C[0];d[j+1]=C[1];d[j+2]=C[2];d[j+3]=255;}
    sc.putImageData(im,0,0);for(let i=0;i<W*H/900;i++){sc.fillStyle=rnd()<.3?"#c6cad3":"#5e6371";sc.fillRect(rnd()*W|0,rnd()*g.edge*.55|0,1,1);}
    const mx=Math.round(W*(g.big?.2:.84)),my=Math.round(g.big?H*.17:Math.max(34,g.top-52));sc.fillStyle="#dfe3eb";for(let y=-9;y<=9;y++){const w=Math.sqrt(90-y*y)|0;sc.fillRect(mx-w,my+y,w*2,1);}sc.fillStyle="#aeb4c2";for(const[a,b,e]of[[-4,-3,4],[2,2,5],[-3,5,3],[4,-5,2]])sc.fillRect(mx+a,my+b,e,2);
    [city,q]=layer();lit=[];const box=(x,y,w,h,f)=>{q.fillStyle=f;q.fillRect(x|0,y|0,w|0,h|0);},base=g.edge+2;
    for(const[f,hi,lo,wMin,wMax,win]of[["#2b3246",.56,.2,7,15,.05],["#1a1f2e",.64,.16,9,19,.2],["#0e1119",.46,.1,11,24,.34]]){
      for(let x=-4;x<W;){const w=wMin+rnd()*(wMax-wMin)|0,mid=1-Math.min(1,Math.abs(x+w/2-g.x)/(Math.max(W*.42,70))),h=(lo+(hi-lo)*mid*(.45+rnd()*.55))*Math.min(H*.36,g.edge*.62)|0,y=base-h,k=rnd();
        box(x,y,w,h+9,f);if(k<.2)box(x+2,y-4,w-4,4,f);else if(k<.36){box(x+w/2-1,y-11,1,11,f);lit.push([x+w/2-1|0,y-12,2]);}else if(k<.48){for(let n=0;n<w/2;n++)box(x+n,y-n*.7,w-n*2,1,f);}
        box(x,y,1,h,"#ffffff14");for(let a=y+3;a<base-2;a+=4)for(let b=x+2;b<x+w-2;b+=3){if(rnd()<win)lit.push([b,a,rnd()<.6?1:rnd()<.3?3:0,rnd()*7]);}
        x+=w+(rnd()<.25?2:0);}
    }
    for(const[p,h]of[[.05,.3],[.16,.2],[.86,.24],[.97,.33]]){const x=W*p|0,y=base-H*h*.72|0,f="#07080c";for(let k=0;k<base-y;k++)box(x+Math.sin(k*.035)*3,y+k,2,1,f);for(const[a,b]of[[-11,3],[-9,-3],[-4,-6],[4,-6],[9,-3],[11,4],[-7,7],[7,7]])for(let n=0;n<=10;n++){const e=n/10;box(x+a*e,y+b*e+e*e*4,2,1,f);}}
    // the court: chain-link, blacktop, painted lines
    let v;[roof,v]=layer();const R=(x,y,w,h,f)=>{v.fillStyle=f;v.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));},E=g.edge,fh=g.big?46:34;
    for(let y=E-fh;y<E;y++)for(let x=0;x<W;x++){const a=(x+y)%6,b=((x-y)%6+6)%6;if(a===0||b===0)R(x,y,1,1,"#8b91a066");}
    R(0,E-fh-2,W,2,"#aeb4c2");R(0,E-fh,W,1,INK);for(let x=(g.me+17)%(g.big?74:62);x<W;x+=g.big?74:62){R(x-1,E-fh-5,5,fh+7,INK);R(x,E-fh-4,3,fh+4,"#8b91a0");R(x,E-fh-4,1,fh+4,"#dfe3eb");}
    R(0,E-1,W,1,INK);R(0,E,W,H,"#2a2d36");for(let y=E,n=0;y<H;y++,n++)for(let x=(y&1);x<W;x+=2)if(rnd()<.06+Math.min(.42,n/170))R(x,y,1,1,"#20232b");for(let i=0;i<W*.9;i++)R(rnd()*W,E+2+rnd()*(H-E),1+rnd()*2,1,rnd()<.5?"#3a3e49":"#1a1c23");
    // the key in varsity red, in rough perspective, with the arc behind it
    const kx=g.big?W*.5:W*.5,line="#e4e7ee",slope=(y,o)=>o+(y-E)*(o/(g.big?170:120));for(let y=E+13;y<H;y++){const a=slope(y,g.big?74:46);R(kx-a,y,a*2,1,shade(brand.hex,-.34));if((y*7)%5===0)for(let i=0;i<5;i++)R(kx-a+rnd()*a*2,y,3+rnd()*8,1,shade(brand.hex,-.45));R(kx-a-2,y,3,1,line);R(kx+a-1,y,3,1,line);const b=slope(y,g.big?186:96);R(kx-b,y,2,1,line);R(kx+b,y,2,1,line);}
    R(0,E+11,W,2,line);for(let i=0;i<W*1.4;i++)R(rnd()*W,E+11+rnd()*(H-E),1+rnd()*3,1,"#2a2d3699");
    if(g.big)hoop(R,Math.round(W*.89),E+20);
    ballAt(R,g.big?g.me-52:g.me-31,g.feet-6);
  }
  function hoop(R,x,y){ // backboard, rim and net on a pole
    R(x+9,y-104,7,104,INK);R(x+10,y-104,5,104,"#8b91a0");R(x+10,y-104,2,104,"#c6cad3");R(x+2,y-92,10,4,INK);R(x+4,y-2,18,4,INK);R(x-33,y-122,46,34,INK);R(x-32,y-121,44,32,"#e4e7ee");R(x-32,y-92,44,3,"#aeb4c2");for(const[a,b,w,h]of[[-19,-111,18,2],[-19,-99,18,2],[-19,-111,2,14],[-3,-111,2,14]])R(x+a,y+b,w,h,"#c22532");
    R(x-21,y-92,22,3,INK);R(x-20,y-91,20,2,"#e05a1e");for(let k=0;k<14;k++)for(let i=0;i<=4;i++){const s=1-k*.032;if((k+i)%2===0)R(x-10+(i*5-10)*s,y-89+k,1,1,"#f4f5f8");}
  }
  function ballAt(R,x,y){const r=7;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r+2-j*j));R(x-w-1,y+j,w*2+2,1,INK);if(Math.abs(j)<r)R(x-w,y+j,w*2,1,j<-2?"#e8803a":j<3?"#d4662a":"#a84a1c");}R(x-r+1,y,r*2-2,1,INK);R(x,y-r+1,1,r*2-2,INK);for(const j of[-5,-4,4,5]){R(x-5,y+j,1,1,INK);R(x+4,y+j,1,1,INK);}for(const j of[-3,-2,-1,1,2,3]){R(x-4,y+j,1,1,INK);R(x+3,y+j,1,1,INK);}}
  function beam(x,y,a,len,w){ // a searchlight, checkered so it stays pixels
    for(let k=0;k<len;k++){const px=x+Math.sin(a)*k,py=y-Math.cos(a)*k,h=2+k*w;if(py<0)break;c.fillStyle=k<len*.5?"#dfe6ff3a":"#dfe6ff22";for(let i=-h;i<h;i++)if(((px+i|0)+(py|0))&1)c.fillRect(px+i|0,py|0,1,1);}
  }
  function paint(){
    const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w|0,h|0);};
    c.drawImage(sky,0,0);const L=g.edge*1.25|0;
    beam(W*.26,g.edge,Math.sin(t*.32)*.5+.18,L,.075);beam(W*.7,g.edge,Math.sin(t*.27+2)*.55-.12,L,.075);if(g.big)beam(W*.48,g.edge,Math.sin(t*.22+4)*.6,L,.07);
    c.drawImage(city,0,0);
    for(const[x,y,k,p]of lit){if(k===2){if(t%1.6<.8)box(x,y,1,1,"#ff4a3c");}else if(k===1||Math.sin(t*.35+p)>-.2)box(x,y,1,2,k===3?"#c6d4ff":k?"#ffd98a":"#ffb95e");}
    // the chopper, light on
    {const x=((t*13)%(W+150))-60,y=(g.big?H*.16:Math.max(30,g.top-16))+Math.sin(t*.9)*3,n=Math.floor(t*14)%2;for(let k=0;k<g.edge-y-10;k++){const h=1+k*.11;c.fillStyle="#f4f5f81e";for(let i=-h;i<h;i++)if(((x+i+k*.35|0)+(y+k|0))&1)c.fillRect(x+7+i+k*.35|0,y+7+k|0,1,1);}
      box(x,y,12,5,INK);box(x+9,y+1,4,3,"#5e6d92");box(x-12,y+1,12,2,INK);box(x-14,y-2,2,5,INK);box(x+2,y+5,8,1,INK);box(x+5,y-2,1,2,INK);box(n?x-6:x+1,y-3,n?22:9,1,"#8b91a0");if(t%.8<.4)box(x-13,y+2,1,1,"#ff4a3c");box(x+7,y+5,2,2,"#fff");}
    c.drawImage(roof,0,0);line();
  }
  // game jerseys on the line
  function line(){
    // (on phones it runs right across, above the logo, so the words do not cover it)
    const big=g.big,x1=big?g.me-62:W>300?g.right+14:W+6,x0=big?Math.max(6,g.left-58):-6,y=big?g.edge-52:Math.max(24,g.top-34),sag=x=>{const k=(x-x0)/(x1-x0);return y+k*(1-k)*(big?18:26);},box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h);};
    const pole=x=>{box(x-1,y-4,4,g.edge-y+16,INK);box(x,y-3,2,g.edge-y+14,"#8b91a0");box(x-5,y-3,12,3,INK);box(x-4,y-2,10,1,"#dfe3eb");};if(big){pole(x0);pole(x1);}
    for(let x=x0;x<x1;x++)box(x,sag(x),1,1,"#9aa1b0");
    const n=Math.floor((x1-x0-8)/27);
    for(let i=0;i<n;i++){const x=x0+17+i*27,w=Math.sin(t*1.7+i*.8),[base,trim,num]=KIT[i%7],Y0=Math.round(sag(x))+1;
      for(let r=0;r<24;r++){const o=Math.round(w*r*.12),Y=Y0+r,a=r<8?6:9,neck=r<4?3-(r>1?r-1:0):0;   // straps, armholes, body
        box(x-a-1+o,Y,a*2+2,1,INK);box(x-a+o,Y,a*2,1,r===23?INK:r===22||r===21?trim:base);box(x-a+o,Y,1,1,trim);box(x+a-1+o,Y,1,1,trim);if(neck>0){box(x-neck-1+o,Y,neck*2+2,1,trim);box(x-neck+o,Y,neck*2,1,INK);}
        if(r>=9&&r<19){const row=(r-9)>>1;[...num].forEach((ch,k)=>{const bits=DIG[ch][row];for(let b=0;b<3;b++)if(bits&(4>>b))box(x-7+k*8+b*2+o,Y,2,1,trim);});}
      }
      box(x-6,sag(x)-1,2,4,"#dfe3eb");box(x+4,sag(x)-1,2,4,"#dfe3eb");}
  }
  return{frame(dt){t+=calm.matches?0:dt;if((wait-=dt)>0)return;wait=.08;const old=sig;if(!measure())return;if(calm.matches&&old===sig)return;paint();},reset(){sig="";wait=0;}};
}
