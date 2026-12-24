// The press, up close. Hold to scale the logo up from the center; it coasts a little when you let go.
import {audio} from "./audio.js";
import {HEAVY,ink,inch} from "./rules.js";
import {render} from "./prints.js";
const K="#101116",COL={low:"#2f7fe0",ok:"#8ff07f",exact:"#ffe066",heavy:"#ffa445",over:"#ff6a78"};
export function createBench(cv,art){
  const c=cv.getContext("2d");let W=260,H=130,b=null,back=null,stamp=null,made="";   // drawn at double size, so small lettering survives
  const TL=20,RH=19;   // tool strip and ruler
  const geo=()=>{const max=(b?b.item.w:28)+(b?b.tol:1)+HEAVY+5,u=Math.min((W-TL)*.84/max,(H-RH-12)/(max*.583));return{max,u,x:Math.round((W+TL)/2),y:Math.round((H+RH)/2)+1};};
  const api={
    get on(){return !!b;},get state(){return b;},
    size(){const r=cv.getBoundingClientRect();if(!r.width)return;W=Math.round(r.width/1.5);H=Math.round(r.height/1.5);cv.width=W*2;cv.height=H*2;back=null;},
    open(o){b={...o,wide:4,f:4,show:4,air:0,pour:0,v:0,t:0,flash:0,shake:0,drops:[]};made="";api.size();},
    close(){b=null;},
    zone(){if(!b)return"";const d=b.wide-b.item.w;if(d===0)return"exact";if(Math.abs(d)<=b.tol)return"ok";if(d>0&&d<=b.tol+HEAVY)return"heavy";return d<0?"low":"over";},
    hold(v){if(b&&!b.locked){if(v&&!b.pour)b.v=Math.max(b.v,7);b.pour=v?1:0;}},
    nudge(){if(b&&b.wide>4&&!b.air){b.f=b.wide-1;b.wide--;audio.tone(180*2**(b.wide/26),{vol:.05,dur:.06});}},
    set(w){b.f=b.wide=b.show=w;b.v=b.air=0;},
    seal(){if(b){b.locked=true;b.pour=0;b.v=0;}},
    step(dt){
      if(!b)return;b.t+=dt;b.shake=Math.max(0,b.shake-dt*4);b.flash=Math.max(0,b.flash-dt*3);
      if(b.locked)b.lockT=(b.lockT||0)+dt;
      else{
        if(b.pour)b.v=Math.min(17,b.v+dt*7);else b.v=b.v<1.2?0:b.v*Math.exp(-dt*11);
        const top=Math.min(b.item.w+b.tol+HEAVY+4,b.max);b.f=Math.min(top,b.f+b.v*dt);if(b.f>=top)b.v=0;b.air=b.v>0?1:0;
        const n=Math.floor(b.f+.001);if(n>b.wide){b.wide=n;audio.tone(180*2**(n/26),{type:"square",vol:.03,dur:.05});}
      }
      b.show+=(b.f-b.show)*Math.min(1,dt*26);
      const z=api.zone();if(z!==b.last){if(z==="exact"){audio.tone(1568,{vol:.05,dur:.18});b.flash=1;}else if(z==="ok"&&b.last==="low")audio.tone(1046,{vol:.045,dur:.1});else if(z==="heavy")audio.tone(392,{type:"sawtooth",vol:.04,dur:.16});else if(z==="over")audio.tone(160,{type:"sawtooth",vol:.05,dur:.2});b.last=z;}
    },
    draw(){
      if(!b)return;c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;c.drawImage(back||(back=paint()),0,0);
      const g=geo(),z=api.zone(),t=b.item.w,col=COL[z],w=Math.round(b.show*g.u/2)*2,h=Math.round(w*.583),x=g.x-w/2,y=Math.round(g.y-h/2);
      // what the ticket asks for
      const tw=Math.round(t*g.u/2)*2,th=Math.round(tw*.583);if(!b.locked){c.globalAlpha=.75;dash(g.x-tw/2,Math.round(g.y-th/2),tw,th,b.lightTee?"#2f9a4a":"#7fe08a",4,0);c.globalAlpha=1;}
      const key=b.n+b.color+w+"x"+h;if(key!==made){made=key;stamp=render(art.marks,b.n,b.color,w*2,h*2,stamp||undefined);}const m=stamp;
      const p=b.locked?Math.min(1,b.lockT/.36):0,cut=Math.round(h*p);
      if(!b.locked){c.globalAlpha=.94;c.drawImage(m,x,y,w,h);c.globalAlpha=1;}
      else{if(cut)c.drawImage(m,0,0,w*2,cut*2,x,y,w,cut);c.globalAlpha=.35;if(h>cut)c.drawImage(m,0,cut*2,w*2,(h-cut)*2,x,y+cut,w,h-cut);c.globalAlpha=1;
        const sw=Math.max(60,w+22),sx=g.x-sw/2|0,sy=y+cut-15;R(sx-1,sy-1,sw+2,17,K);R(sx,sy,sw,9,"#c98446");R(sx,sy,sw,2,"#f4b878");R(sx,sy+9,sw,4,"#3a3446");R(sx,sy+13,sw,2,b.color);}
      if(!b.locked){
        dash(x-3,y-3,w+6,h+6,col,3,Math.floor(b.t*14));
        for(const[a,q]of[[0,0],[.5,0],[1,0],[0,.5],[1,.5],[0,1],[.5,1],[1,1]]){const hx=Math.round(x-3+(w+6)*a),hy=Math.round(y-3+(h+6)*q),s=b.pour?4:3;R(hx-s,hy-s,s*2+1,s*2+1,K);R(hx-s+1,hy-s+1,s*2-1,s*2-1,"#fff");}
        c.fillStyle=col;for(const e of[x,x+w-1])for(let q=RH+2;q<y-4;q+=4)c.fillRect(Math.round(e),q,1,2);
      }
      ruler(g,z,col,w);
      if(z==="exact"&&!b.locked)for(let i=0;i<8;i++){const k=(b.t*1.3+i*.31)%1,sx=x+(i*53%Math.max(1,w)),sy=y-4-k*22,s=k<.5?k*8:(1-k)*8;c.fillStyle=i%2?"#fff":"#ffe066";c.fillRect(Math.round(sx-s),Math.round(sy),Math.round(s*2)+1,1);c.fillRect(Math.round(sx),Math.round(sy-s),1,Math.round(s*2)+1);}
      if(b.flash&&!b.locked){c.globalAlpha=b.flash*.35;R(x-3,y-3,w+6,h+6,"#ffe066");c.globalAlpha=1;}
      if(b.locked&&b.lockT>.36){c.globalAlpha=Math.max(0,1-(b.lockT-.36)/.12)*.7;R(x-4,y-4,w+8,h+8,"#fff");c.globalAlpha=1;}
    }
  };
  const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x|0,y|0,w|0,h|0);};
  function dash(x,y,w,h,f,n,o){c.fillStyle=f;x=Math.round(x);y=Math.round(y);const P=[[1,0,w],[0,1,h],[-1,0,w],[0,-1,h]];let px=x,py=y,k=1000-o;for(const[dx,dy,l]of P)for(let i=0;i<l;i++){if(Math.floor(k++/n)%2)c.fillRect(px,py,1,1);px+=dx;py+=dy;}}
  // the ruler: both ends of the logo have to land in the green
  function ruler(g,z,col,w){
    const t=b.item.w,X=(v,s)=>g.x+s*v*g.u/2,seg=(a,q,f)=>{for(const s of[-1,1]){const x0=X(a,s),x1=X(q,s);R(Math.min(x0,x1),2,Math.abs(x1-x0)+1,8,f);}};
    R(0,0,W,RH,"#f4f5f8");R(0,RH-1,W,1,K);
    seg(t-b.tol-.5,t+b.tol+.5,"#3fae4a");seg(t+b.tol+.5,t+b.tol+HEAVY+.5,"#ff9a2e");seg(t+b.tol+HEAVY+.5,g.max+1,"#e8432c");seg(t-.4,t+.4,"#fff");
    for(let v=0;v<=g.max+24;v+=2)for(const s of v?[-1,1]:[1]){const l=v%8===0?7:v%4===0?5:2;R(X(v,s),RH-1-l,1,l,"#5e6371");}
    for(const s of[-1,1]){const x=Math.round(g.x+s*w/2)-(s>0?1:0);R(x-3,0,7,12,K);R(x-2,1,5,10,z==="low"?"#fff":col);R(x-1,12,3,3,K);R(x,15,1,3,K);}
    tools();
  }
  const ICON=["1000000 1100000 1110000 1111000 1111100 1111110 1110000 1011000 0001100","0001000 0011100 0010100 0110110 0100010 0100010 0110110 0011100 0011100","1111111 1001001 0001000 0001000 0001000 0001000 0001000 0011100 0000000","0011100 0100010 1000001 1000001 1000001 0100010 0011100 0000000 0000000","1110111 1100011 1000001 0001000 0000000 0001000 1000001 1100011 1110111"];
  function tools(){R(0,0,TL,H,"#c6cad3");R(TL-1,0,1,H,K);ICON.forEach((m,i)=>{const y=RH+3+i*17,on=i===4;if(y+15>H)return;R(2,y,15,15,on?K:"#ffffff");m.split(" ").forEach((r,j)=>[...r].forEach((v,k)=>v==="1"&&R(6+k,y+3+j,1,1,on?"#fff":K)));});}
  function paint(){ // the pasteboard with the tee on it, painted once per size
    const v=document.createElement("canvas");v.width=W;v.height=H;const q=v.getContext("2d"),r=(x,y,w,h,f)=>{q.fillStyle=f;q.fillRect(x|0,y|0,w|0,h|0);},g=geo(),dark=!b.lightTee;
    r(0,0,W,H,"#23262f");for(let y=RH+4;y<H;y+=8)for(let x=TL+4;x<W;x+=8)r(x,y,1,1,"#454a58");
    const bw=Math.max(g.max*g.u*.54,H*.42),T=RH-2,h=H-T,shape=(ox,oy,f)=>{q.fillStyle=f;q.beginPath();[[-bw*.62,-4],[bw*.62,-4],[bw*1.42,h*.26],[bw*1.28,h*.56],[bw,h*.42],[bw,h+9],[-bw,h+9],[-bw,h*.42],[-bw*1.28,h*.56],[-bw*1.42,h*.26]].forEach(([x,y],i)=>i?q.lineTo(g.x+x+ox,T+y+oy):q.moveTo(g.x+x+ox,T+y+oy));q.fill();};
    shape(5,5,"#17141b");for(const[a,c2]of[[-2,0],[2,0],[0,2],[0,-2]])shape(a,c2,K);shape(0,0,b.tee);
    r(g.x+bw-8,T+h*.45,8,h,dark?"#1c1822":"#d9d0dc");q.fillStyle=dark?"#3c3646":"#d9d0dc";q.beginPath();q.ellipse(g.x,T,bw*.36,13,0,0,7);q.fill();
    q.fillStyle=dark?"#ffffff0d":"#5a3a6e12";for(let y=T;y<H;y+=2)for(let x=Math.ceil(g.x-bw)+(y>>1)%2*2;x<g.x+bw;x+=4)q.fillRect(x,y,2,1);
    const im=q.getImageData(0,0,W,H),d=im.data;for(let i=0;i<d.length;i++)if(i%4<3)d[i]=Math.round(d[i]/8)*8;q.putImageData(im,0,0);
    return v;
  }
  return api;
}
