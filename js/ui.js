// Everything that is not the studio itself. It is all his computer: a menu bar, job windows, an ink wall, a taskbar.
// Icons: HackerNoon Pixel Icon Library (CC BY 4.0). Window language after Paradise OS UI (MIT).
import {PRINTS} from "./prints.js";
import {SHIFTS,INKS,PACKS,UPGRADES,REGULARS,OWN,ink,pack,itemName,inch,rankOf,price,span} from "./rules.js";
import {G,tap,start,openPress,pause,toHome,buy} from "./game.js";
import {stageOf,PLOTS} from "./world.js";
import {audio} from "./audio.js";
const $=s=>document.querySelector(s),el=(h)=>{const t=document.createElement("template");t.innerHTML=h.trim();return t.content.firstChild;};
const calm=matchMedia("(prefers-reduced-motion: reduce)");
let dirtyFlag=true,labels=[],toastT=0,bandT=0,tipShown=0,menuName="";
const it=(n,c="pk")=>`<i class="${c}" style="--x:${n}"></i>`,CASH=3,DOOR=4,LOAD=5,DROP=6,FOLD=7;
const icon=i=>i.kind==="pack"?it(pack(i.id).icon):"";
const face=(who,m)=>`<i class="face" style="--r:${who.row};--m:${m}"></i>`;
const UI=["shifts","book","up","sound","music","play","back","scale","shoes","counter","lights","pots","boombox","gum"];
const ic=n=>`<i class="ui" style="--x:${UI.indexOf(n)}"></i>`;   // the coloured add-on pictures
const PX=["calendar","print","cart","brush","sound","mute","music","lock","star","play","back","clock","check","close","mail","crown","alert","trophy","video","home","pause","folder","plus","minus","globe","receipt","user","door"];
const px=n=>`<i class="px" style="--i:${PX.indexOf(n)}"></i>`;
const code=i=>String(i+1).padStart(2,"0");
const dk=h=>{const[a,b,c]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return a*.3+b*.59+c*.11<125?"dk":"";};
const btn=(t,a,c="",x="")=>`<button class="btn ${c}" data-a="${a}" ${x}>${t}</button>`;
export const ui={
  dirty(){dirtyFlag=true;},
  shift(){tipShown=-1;this.mode();this.close();$("#band").innerHTML="";},
  mode(){
    const s=G.screen,g=G.room==="press";document.body.dataset.screen=s;document.body.dataset.room=G.room;
    const on=s==="play"||s==="over"||s==="paused";$("#tray").hidden=!(on||s==="press");$("#hud").hidden=!on;$("#tickets").hidden=!on;$("#cam").hidden=!on||g;
    $("#goods").hidden=g||G.bench?.on;$("#pressui").hidden=!g;dirtyFlag=true;fit();ui.cam();
  },
  bench(on){$("#benchbox").hidden=!on;$("#goods").hidden=on||G.room==="press";if(on){const j=G.bench.state.j;$("#bname").textContent=`${PRINTS[j.item.art]}_v${1+j.o.id%7}`;$("#bgoal").textContent=inch(j.item.w);G.bench.size();if(!G.tutorial&&!G.save.seen.heavy){G.save.seen.heavy=1;G.persist();ui.toast("Go past the green for a fatter tip. Just not while the critic is live.",7);}}ui.cam();dirtyFlag=true;},
  // the critic's little tube powers on to a line, then a picture, and collapses to a dot. After Paradise OS UI's CRT tabs (MIT)
  cam(){
    const c=$("#cam"),n="cam "+G.camS,play=G.screen==="play";document.body.dataset.cam=play?G.camS:"";
    if(c.className!==n){c.className=n;if(play&&G.room==="shop"&&!c.hidden){if(G.camS==="away")audio.tone(900,{type:"sine",to:90,vol:.05,dur:.22});else if(G.camS==="turn")audio.tone(120,{type:"sine",to:1400,vol:.04,dur:.16});}}
    c.lastElementChild.textContent={away:"Offline",turn:"Dialing",watch:"LIVE"}[G.camS];
  },
  // a client walked: their window burns away from one side, a pixel at a time. After Moveset UI's delete (MIT)
  burn(id){
    const e=$("#tk"+id);if(!e||calm.matches)return;
    const b=e.getBoundingClientRect(),z=6,m=10,cv=document.createElement("canvas"),c=cv.getContext("2d"),W=Math.ceil(b.width/z),H=Math.ceil(b.height/z),P=[];
    cv.width=W+m*2;cv.height=H+m*2;cv.className="burn";Object.assign(cv.style,{left:b.left-m*z+"px",top:b.top-m*z+"px",width:cv.width*z+"px",height:cv.height*z+"px"});$("#app").append(cv);
    const its=[...e.querySelectorAll(".it")].map(i=>{const q=i.getBoundingClientRect();return[q.left-b.left,q.top-b.top,q.right-b.left,q.bottom-b.top,getComputedStyle(i).backgroundColor];});
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x*z+3,Y=y*z+3,q=its.find(i=>X>i[0]&&X<i[2]&&Y>i[1]&&Y<i[3]);
      P.push({x,y,f:x===0||y===0||x===W-1||y===H-1?"#101116":Y<26?"#c22532":q?q[4]:"#eef0f4",t:x/W*.34+Math.random()*.16,vx:6+Math.random()*16,vy:-4-Math.random()*20});}
    const t0=performance.now();
    (function f(){const t=(performance.now()-t0)/1000;c.clearRect(0,0,cv.width,cv.height);let live=false;
      for(const p of P){const a=t-p.t;if(a>.55)continue;live=true;const k=Math.max(0,a);c.fillStyle=a>-.05&&a<.06?"#fff":a>=.06&&a<.16?"#ffb347":p.f;c.fillRect(Math.round(m+p.x+p.vx*k),Math.round(m+p.y+p.vy*k+26*k*k),1,1);}
      if(live)requestAnimationFrame(f);else cv.remove();})();
    for(let i=0;i<7;i++)audio.sfx(i%2?"tick1":"tick2",{vol:.5,rate:1.5-i*.12,delay:i*.05});
  },
  toast(t,s=3){const e=$("#toast");e.innerHTML=face({row:5},0);e.append(t);e.classList.add("on");toastT=s;},
  nope(t){audio.sfx("error",{vol:.4});this.toast(t,2.4);const e=$("#readout");e.classList.remove("no");void e.offsetWidth;e.classList.add("no");},
  shake(id){const e=$(`[data-id="${id}"]`);if(e){e.classList.remove("no");void e.offsetWidth;e.classList.add("no");}},
  band(t,k="good",sub=""){const b=$("#band");b.innerHTML="";const e=el(`<div class="win alert ${k}"><div class="tb"><i class="x"></i><b>${{good:"Retrokings",warn:"Heads up",bad:"Error"}[k]}</b></div><p>${px({good:"star",warn:"clock",bad:"alert"}[k])}<span><b></b><small></small></span></p></div>`);e.querySelector("p b").textContent=t;e.querySelector("small").textContent=sub;b.append(e);bandT=2;},
  stamp(t,k){const e=el(`<div class="bstamp ${k}"></div>`);e.textContent=t;if(k==="gold"){e.append(el(`<i class="tack"></i>`));audio.sfx("bartack",{vol:.7,delay:.12});}$("#benchbox").append(e);setTimeout(()=>e.remove(),700);},
  packed(o,tip){for(const q of document.querySelectorAll(".poly"))q.remove();const e=el(`<div class="poly"><div><b>Order packed</b><small><span></span><b>+$${tip}</b></small></div></div>`);e.querySelector("span").textContent=`#${String(o.id).padStart(3,"0")} ${o.who.name}`;$("#labels").append(e);audio.sfx("poly1",{vol:.8});audio.sfx("crinkle",{vol:.6,delay:.18});audio.sfx("poly2",{vol:.5,delay:1.15});setTimeout(()=>e.remove(),1380);},
  // caught on camera: error windows pile up, one behind the other
  flash(){const f=$("#flash");f.innerHTML="";const T=["Too big","Tacky","No notes","1 star","Kerning??","Too big","Unsubscribed"];
    (calm.matches?T.slice(0,1):T).forEach((t,i)=>{const e=el(`<div class="win alert bad" style="--n:${i}"><div class="tb"><i class="x"></i><b>critic.exe</b></div><p>${px("alert")}<span><b>${t}</b></span></p></div>`);f.append(e);if(i)setTimeout(()=>audio.tone(420-i*34,{vol:.05,dur:.07}),i*70);});setTimeout(()=>{f.innerHTML="";},1500);},
  word(x,y,t,o={}){if(G.screen!=="play"&&G.screen!=="press")return;const e=el(`<div class="word"></div>`);e.textContent=t;e.style.color=o.color||"#ffe066";if(o.big)e.classList.add("big");$("#labels").append(e);labels.push({e,x,y,t:0,life:1});},
  bubble(o,t,mad){labels=labels.filter(l=>{if(l.o===o){l.e.remove();return false;}return true;});const e=el(`<div class="bub ${mad?"mad":""}"></div>`);e.textContent=t;$("#labels").append(e);labels.push({e,o,t:0,life:mad?2.2:o.alive?2:1.5});},
  hush(){for(const l of labels)l.e.remove();labels=[];$("#labels").innerHTML="";},
  coins(x,y){if(calm.matches)return;const[a,b]=G.world.toView(x,y),r=$("#tips").getBoundingClientRect(),v=$("#view").getBoundingClientRect(),tx=r.left-v.left+14,ty=r.top-v.top+14;
    for(let i=0;i<6;i++){const e=el(`<i class="coin"></i>`);$("#labels").append(e);const m=[(a+tx)/2+(Math.random()-.5)*120,Math.min(b,ty)+Math.random()*60];e.animate([{transform:`translate(${a}px,${b}px)`},{transform:`translate(${m[0]}px,${m[1]}px)`,offset:.5},{transform:`translate(${tx}px,${ty}px)`}],{duration:520+i*55,delay:260+i*40,easing:"ease-in",fill:"both"}).onfinish=()=>{e.remove();audio.sfx("chip"+(1+i%3),{vol:.3,rate:1.2+i*.05});bump("#tips");};}},
  tips(){bump("#tips");},
  wipe(fn){wipe(fn);},
  home(){wipe(()=>{toHome();ui.mode();menus.home();});},
  close(){$("#menu").innerHTML="";$("#menu").className="";menuName="";},
  pause(on){if(on)menus.pause();else ui.close();ui.mode();},
  results(r){menus.results(r);},
  frame(dt){frame(dt);placeLabels(dt);}
};
// score reels: each digit is a drum that rolls to its number and settles. After Pinball UI's stepper (finktheartist, MIT)
function reel(e,text){
  if(e._v===text)return;e._v=text;e.setAttribute("aria-label",text);const ch=[...text],num=c=>c>="0"&&c<="9",d=ch.filter(num);
  if(e.querySelectorAll(".reel").length!==d.length||!d.length)e.innerHTML=ch.map(c=>num(c)?`<span class="reel" aria-hidden="true"><i>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</i></span>`:`<span aria-hidden="true">${c}</span>`).join("");
  void e.offsetWidth;e.querySelectorAll(".reel i").forEach((i,k)=>{i.style.transitionDelay=(d.length-1-k)*40+"ms";i.style.transform=`translateY(${-d[k]*10}%)`;});
}
const bump=s=>{const e=$(s);e.classList.remove("bump");void e.offsetWidth;e.classList.add("bump");};

/* ---------- words over the shop ---------- */
// Every bubble gets clear space: it moves off tickets, tip words and other bubbles, and waits out of sight if there is none.
let tkBoxes=[],tkT=0;
function placeLabels(dt){
  labels=labels.filter(l=>{l.t+=dt;if(l.t<=l.life&&!(l.o&&l.o.dead))return true;l.e.remove();return false;});
  if(!labels.length)return;
  const V=$("#view"),w=V.clientWidth,h=V.clientHeight,gap=9,tail=14,to=(x,y)=>G.world.toView(x,y);
  if((tkT-=dt)<=0){tkT=.2;const e=$("#cam");tkBoxes=e.hidden?[]:[{l:e.offsetLeft-4,r:e.offsetLeft+e.offsetWidth+4,t:-999,b:e.offsetTop+e.offsetHeight+4}];}
  const top=8,taken=[...tkBoxes],size=l=>{if(!l.w){l.w=l.e.offsetWidth;l.h=l.e.offsetHeight;}};
  for(const l of labels)if(!l.o){size(l);let[a,y]=to(l.x,l.y);a=Math.max(l.w/2+4,Math.min(w-l.w/2-4,a));y-=l.t*34;
    for(let n=0;n<5;n++){const k=taken.find(k=>a-l.w/2<k.r&&k.l<a+l.w/2&&y-l.h/2<k.b&&k.t<y+l.h/2);if(!k)break;y=k.b+l.h/2+2;}   // tips drop below a ticket, never behind it
    l.e.style.transform=`translate(${a}px,${y}px) translate(-50%,-50%)`;taken.push({l:a-l.w/2,r:a+l.w/2,t:y-l.h/2,b:y+l.h/2});}
  const rank=l=>l.o.phase==="wait"?0:1;
  for(const l of labels.filter(l=>l.o).sort((a,b)=>rank(a)-rank(b)||b.t-a.t)){
    size(l);const[a,b]=to(l.o.x-6,l.o.y-(l.o.who.row>2?290:268)),hw=l.w/2+6,x=Math.max(hw,Math.min(w-hw,a)),box=y=>({l:x-l.w/2-3,r:x+l.w/2+3,t:y-l.h-3,b:y+tail});
    const free=y=>{const q=box(y);return q.t>=top&&q.b<=h&&!taken.some(k=>q.l<k.r+gap&&k.l<q.r+gap&&q.t<k.b+gap&&k.t<q.b+gap);};
    let y=null;if(a>-8&&a<w+8)for(let d=0;d<=96&&y===null;d+=4){if(free(b-d))y=b-d;else if(d<=64&&free(b+d))y=b+d;}
    if(y===null){l.e.style.opacity=0;l.y0=null;continue;}
    if(l.y0!=null){const n=l.y0+(y-l.y0)*Math.min(1,dt*16);if(free(n))y=n;}l.y0=y;   // glide, unless that would cross something
    taken.push(box(y));l.e.style.opacity=1;l.e.style.setProperty("--tail",Math.max(12-l.w/2,Math.min(l.w/2-12,a-x))+"px");
    l.e.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;
  }
}

/* ---------- per frame ---------- */
let sig="",clock="";
function frame(dt){
  if(toastT>0&&(toastT-=dt)<=0)$("#toast").classList.remove("on");if(bandT>0&&(bandT-=dt)<=0)$("#band").innerHTML="";
  if(G.screen==="home"&&menuName==="home")line();
  if(G.screen!=="play"&&G.screen!=="press"){if(G.screen==="over"&&tipShown!==G.stats.tips){tipShown=G.stats.tips;reel($("#tips b"),"$"+tipShown);}coach();return;}
  if(dirtyFlag){dirtyFlag=false;tkT=0;if(G.screen==="play")tickets();if(G.room==="press")pressUI();else goods();queue();}
  if(G.screen==="play"){
    const S=G.shift(),left=Math.max(0,Math.ceil(S.time-G.elapsed)),c=G.onHold()?"HOLD":G.tutorial?"OPEN":S.endless?"♥".repeat(Math.max(0,3-G.stats.lost)):Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
    if(c!==clock){clock=c;$("#clock").textContent=c;}$("#clock").classList.toggle("hot",!S.endless&&!G.tutorial&&left<=10);
    if(tipShown!==G.stats.tips){tipShown=G.stats.tips;reel($("#tips b"),"$"+tipShown);}
    const p=S.endless?G.stats.served+" served":`${G.stats.served}/${S.goal}`;if($("#goal b").textContent!==p){$("#goal b").textContent=p;const g=$("#goal");g.style.setProperty("--n",S.endless?1:S.goal);g.firstElementChild.style.width=S.endless?"100%":Math.min(1,G.stats.served/S.goal)*100+"%";if(G.stats.served)bump("#goal");}
    for(const o of G.orders){if(!o)continue;const b=$("#pt"+o.id);if(!b)continue;const k=Math.max(0,o.patience/o.max);b.style.transform=`scaleX(${k})`;b.className=k<.28?"low":k<.55?"mid":"";const f=$("#fc"+o.id);if(f)f.style.setProperty("--m",o.mad?1:0);}
    if(G.bench.on){const b=G.bench.state,z=G.bench.zone();$("#readout").dataset.z=z;$("#bw").textContent=inch(b.wide);$("#seal").classList.toggle("go",!b.pour&&(z==="ok"||z==="exact"||z==="heavy"));$("#seal").dataset.z=z;}
  }
  if(G.room==="press")for(let i=0;i<6;i++){const e=$("#pot"+i),p=G.save.plots[i];if(e&&p){const T=ink(p.ink).secs;e.style.setProperty("--g",Math.min(1,p.done/T));e.style.setProperty("--w",Math.min(1,p.wet/(T*.55)));const b=$("#eta"+i),s=b&&span(G.left(p));if(b&&b.textContent!==s)b.textContent=s;}
    const[x,y]=G.world.toView(PLOTS[i][0],PLOTS[i][1]+(p?84:20));const q=$("#pin"+i);if(q){q.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;q.style.setProperty("--o",G.world.toView(PLOTS[i][0]+62,0)[0]-x+"px");}}
  coach();
}
function tickets(){
  const h=[0,1,2].map(s=>{const o=G.orders[s];if(!o)return`<div class="tk empty"><span>${G.screen==="play"?"No job":""}</span></div>`;const full=o.items.every(i=>i.state===2);
    return`<button class="tk win ${G.sel===o.id?"sel":""} ${full?"full":""} ${o.called?"called":""} ${o.mad?"mad":""}" id="tk${o.id}" data-tk="${o.id}" aria-label="${o.who.name}: ${full?"ready to ship":o.items.map(i=>(i.kind==="print"?inch(i.w)+" inch ":"")+itemName(i)+(i.state===2?", done":"")).join("; ")}">
      <span class="tb"><i class="face" id="fc${o.id}" style="--r:${o.who.row};--m:${o.mad?1:full?2:0}"></i><b>${o.mad&&!full?"Hurry!":o.who.name}</b></span><span class="pt"><i id="pt${o.id}"></i></span>
      ${full?`<span class="serve"><span>${o.called?"Sending":"Ship it"}</span></span>`:`<span class="its k${o.items.length}">${o.items.map(i=>{const c=i.kind==="print"&&ink(i.id);return`<span class="it s${i.state} ${c?dk(c.color):"pkg"}" ${c?`style="--c:${c.color}"`:""}>${c?`<b>${code(c.i)}</b>`:icon(i)}<em>${itemName(i)}</em></span>`;}).join("")}</span>`}</button>`;}).join("");
  if(h===sig)return;const old=new Set([...document.querySelectorAll(".tk[id]")].map(e=>e.id));sig=h;$("#tickets").innerHTML=h;
  document.querySelectorAll(".tk[id]").forEach(e=>{if(!old.has(e.id))e.classList.add("new");});
}
const SHORT=["Red","Marker","Cyan","Cone","Pink","Mat","Blue","Grape","Bone","Mint","Gold","Night"];   // for very narrow phones
// a spray can on the ink wall: the colour drains as the ink runs out
const can=(s,pc=100)=>`<i class="can" style="--c:${s.color};--l:${(pc/100).toFixed(2)}"><b>${code(s.i)}</b></i>`;
const chip=(s,pc,cls,attr,note,key="")=>`<button class="spray ${cls}" ${attr} aria-label="${s.name}, ${pc} percent left">${can(s,pc)}<span>${note||`<q>${s.name}</q><q>${SHORT[s.i]}</q>`}</span>${key?`<kbd>${key}</kbd>`:""}</button>`;
const pane=(title,cls,h)=>`<section class="win ${cls}"><div class="tb"><i class="x"></i><b>${title}</b></div>${h}</section>`;
let gsig="";
function goods(){
  const S=G.shift(),help=G.level<2,wants=(k,id)=>G.orders.some(o=>o&&o.items.some(i=>i.kind===k&&i.id===id&&!i.state)),sel=G.orders.find(o=>o&&o.id===G.sel),mine=(k,id)=>sel&&sel.items.some(i=>i.kind===k&&i.id===id&&!i.state);
  const list=INKS.slice(0,S.inks),keys="QWERASDFZXCV",glow=(k,id)=>help&&mine(k,id)?"want mine":help&&wants(k,id)?"want":"";
  const h=pane("Ink wall","sws",`<div class="jars n${list.length}">${list.map((s,i)=>{const g=G.stock[s.id]||0,out=g<14,pc=Math.min(100,Math.round(g/S.stock*100));return chip(s,out?0:pc,out?"out":(pc<25?"low ":"")+glow("print",s.id),`data-id="${s.id}" data-g="print"`,out?"Empty":"",keys[i]);}).join("")}</div>`)
    +pane("Kit","kit",PACKS.map((p,i)=>`<button class="good pack ${glow("pack",p.id)}" data-id="${p.id}" data-g="pack" aria-label="${p.name}">${icon({kind:"pack",id:p.id})}<span>${["Stickers","Posters","Cards"][i]}</span><kbd>${4+i}</kbd></button>`).join(""));
  if(h!==gsig){gsig=h;$("#goods").innerHTML=h;}
}
function queue(){
  const f=j=>j.type==="serve"?face(j.o.who,2):j.type==="print"?`<i class="dot" style="--c:${ink(j.item.id).color}"></i>`:j.item?icon(j.item):it({door:DOOR,exit:DOOR,load:LOAD,reink:DROP,fold:FOLD}[j.type],"ic"),room=G.room==="press";
  const h=G.tasks.length?G.tasks.map((j,k)=>`<button class="q ${j===G.task?"now":""}" data-undo="${k}" aria-label="${j===G.task?"Doing now":"Cancel"}">${f(j)}</button>`).join(""):`<span class="hint">${room?`${ink(G.seed).name}: ${span(ink(G.seed).secs)}, $${price(G.save.hype,G.seed)} a tee`:"Tap ahead, up to 6"}</span>`;
  const e=$("#task .queue");if(e._h!==h){const n=e._n||0;e._h=h;e._n=G.tasks.length;e.innerHTML=h;if(e._n>n)e.lastElementChild.classList.add("in");}
  const r=G.ready(),d=G.dry(),b=$("#topress"),t=room?px(G.screen==="play"?"back":"home")+(G.screen==="play"?"Studio":"Desktop"):px("print")+`Print room${r?`<u>${r}</u>`:d?`<u class="dry">${d}</u>`:""}`;if(b._h!==t){b._h=t;b.innerHTML=t;b.dataset.a=room?"back":"topress";}
}
let usig="",psig="";
function pressUI(){
  const play=G.screen==="play",S=play?G.shift():SHIFTS[Math.min(5,G.save.open)],n=S.inks;
  const h=pane(`Your line: ${G.save.rack.length}/${G.cap()} on the rack`,"sws",`<div class="jars n${n}">${INKS.slice(0,n).map(s=>{const g=play?G.stock[s.id]||0:999,pc=play?Math.min(100,Math.round(g/S.stock*100)):100;return chip(s,pc,(G.seed===s.id?"on ":"")+(g<OWN?"out":""),`data-seed="${s.id}"`,play&&g<OWN?"Low":span(s.secs));}).join("")}</div>`)
    +pane("Press","kit",[["load",LOAD,"Load",0],["reink",DROP,"Ink",G.dry()],["fold",FOLD,"Fold",G.ready()]].map(([k,x,t,b])=>`<button data-all="${k}" class="good pack ${k==="fold"&&!b?"idle":""}" aria-label="${t} all">${it(x,"pk")}<span>${t}</span>${b?`<u class="${k}">${b}</u>`:""}</button>`).join(""));
  if(h!==usig){usig=h;$("#pressui").innerHTML=h;}
  const pins=G.save.plots.map((p,i)=>{const T=p&&ink(p.ink).secs,busy=G.tasks.find(j=>j.i===i),st=!p?LOAD:p.done>=T?FOLD:p.wet<=0?DROP:0;return`<div class="pin ${!p?"empty":""} ${busy?"busy":""}" id="pin${i}">${st?it(st,"ic"):""}${p?`<span class="pot" id="pot${i}"><i></i>${ink(p.ink).slow?"":"<i></i>"}</span>${ink(p.ink).slow&&p.done<T?`<b class="eta" id="eta${i}"></b>`:""}`:""}</div>`;}).join("");
  if(pins!==psig){psig=pins;$("#pins").innerHTML=pins;}
}

/* ---------- coaching: only the first order ever ---------- */
function coach(){
  const c=$("#coach"),f=$("#finger");let t="",at=null;
  if(G.tutorial&&G.screen==="play"){
    const o=G.orders[0],b=G.bench.state;
    if(o&&o.phase==="wait"||b){const[a,k]=o?o.items:[];
      if(b){const z=G.bench.zone();if(b.locked)t="";else if(b.wide<=4&&!b.pour)[t,at]=["Hold here to scale the logo. Let go in the green.","#bench"];else if(b.pour)t=z==="low"?"Keep going…":"Let go!";else if(z==="low")[t,at]=["Bigger. Hold again.","#bench"];else if(z==="ok"||z==="exact")[t,at]=[z==="exact"?"Perfect size! Print it.":"Good. Print it.","#seal"];else[t,at]=["Way too big. Shrink it.","#less"];}
      else if(o){if(o.items.every(i=>i.state===2)){if(!o.called)[t,at]=["All done. Tap Gus's window to ship it.","#tk"+o.id];}
        else if(!a.state)[t,at]=["Gus wants a Press Red print. Tap can 01.",'[data-id="red"]'];else if(!k.state)[t,at]=["Tap ahead: grab his stickers too.",'[data-id="sticker"]'];}}
  }
  c.hidden=!t;if(t&&c.lastElementChild.textContent!==t)c.lastElementChild.textContent=t;const e=at&&$(at);f.hidden=!e;if(e){const r=e.getBoundingClientRect(),k=at==="#bench"?.62:.5;f.style.transform=`translate(${r.left+r.width*k}px,${r.top+r.height*(at==="#bench"?.45:.6)}px)`;}
}

/* ---------- menus ---------- */
const open=(name,h,c="")=>{menuName=name;const m=$("#menu");m.className="on "+c+" m-"+name;m.innerHTML=h;m.scrollTop=0;const f=m.querySelector(".go");if(f&&matchMedia("(hover:hover)").matches)f.focus({preventScroll:true});};
const win=(title,h,c="",close="home")=>`<section class="win dlg ${c}"><div class="tb">${close?`<button class="x" data-a="${close}" aria-label="Close">${px("close")}</button>`:`<i class="x"></i>`}<b>${title}</b></div><div class="in">${h}</div></section>`;
const hypeBar=()=>`<div class="hype"><span>${rankOf(G.save.hype)}</span><i><b style="width:${G.save.hype}%"></b></i><span>Hype ${G.save.hype}</span></div>`;
const snd=()=>`${btn(px(audio.sound?"sound":"mute")+"<span>Sound</span>","sound",audio.sound?"tog":"tog off")}${btn(px("music")+"<span>Music</span>","music",audio.music?"tog":"tog off")}`;
const DAYS=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],FROM=[0,1,3,1,2,3,3],MED={Gold:"#ffcf3a",Silver:"#d5d8e4",Bronze:"#e8935a"};
const desk=(n,a,c,t,bad="")=>`<button class="app" data-a="${a}"><i style="--c:${c}">${px(n)}</i><span>${t}</span>${bad}</button>`;
// the start menu keeps an eye on the presses: what is ready, or when to come back
function line(){
  const e=$("#line"),u=$("#lineu");if(!e)return;const r=G.ready(),slow=G.save.plots.filter(p=>p&&ink(p.ink).slow&&p.done<ink(p.ink).secs).sort((a,b)=>G.left(a)-G.left(b))[0],full=G.save.rack.length>=G.cap();
  const t=r?(G.away?`<b>While you were out,</b> ${G.away} ${G.away>1?"prints":"print"} finished.`:`<b>${r} ${r>1?"prints":"print"} ready</b> to fold.`):slow?`<b>${ink(slow.ink).name}</b> tees ready in ${span(G.left(slow))}.`:full?"<b>Your rack is full.</b> Finish a day to sell it.":"";
  if(e._h!==t){e._h=t;e.innerHTML=t;e.hidden=!t;}if(u._h!==r){u._h=r;u.textContent=r;u.hidden=!r;}
}
export const menus={
  home(){const lvl=Math.min(5,G.save.open),fresh=!G.save.learned;
    open("home",`<div class="bar"><b>File</b><b>Edit</b><b>Vibe</b><span></span>${snd()}</div>
      <h1 class="logo" aria-label="Retrokings: Daily Grind"><i class="rk"></i><b class="mk">Daily</b><b class="pop"><span>Grind</span><i></i><i></i><i></i><i></i></b><em class="mascot"></em></h1>
      <div class="start">${win(fresh?"Welcome":"Today",`${hypeBar()}<p>${fresh?"You run a design studio. Clients want it bigger. Start your first day?":`<b>${DAYS[lvl]}: ${SHIFTS[lvl].name}.</b> ${SHIFTS[lvl].goal} orders to ship.`}</p><p id="line" hidden></p>${btn(px("play")+"Open the studio","brief-"+lvl,"go big")}`,"",null)}
      <nav>${desk("calendar","shifts","#101116","Days")}${desk("print","press","#1f49c8","Print room",`<u id="lineu" hidden></u>`)}${desk("cart","upgrades","#c22532","Add-ons")}${desk("brush","book","#6b7180","Inks")}</nav></div><p class="by">A MexGaming game</p>`);line();},
  shifts(){open("shifts",win("Calendar",`<div class="cal">${SHIFTS.map((s,i)=>{const lock=s.endless?!G.save.campaign:i>G.save.open,b=G.save.bests[i],now=i===Math.min(5,G.save.open)&&!b;return`<button class="day ${lock?"lock":""} ${now?"now":""}" data-a="brief-${i}" ${lock?"disabled":""}><b>${DAYS[i]}</b><span>${s.name}<small>${lock?(s.endless?"Finish Saturday first":"Finish "+DAYS[i-1]+" first"):s.endless?(G.save.after?"Best: "+G.save.after+" shipped":"No closing time"):s.goal+" orders"+(b?"<br>Best $"+b.tips:"")}</small></span>${lock?px("lock"):b&&b.medal?`<i class="med" style="--c:${MED[b.medal]}">${px("crown")}</i>`:""}</button>`;}).join("")}</div>`));},
  brief(i){const s=SHIFTS[i],w=REGULARS[FROM[i]];open("brief",win("New message",`<dl class="mail"><dt>From</dt><dd>${face(w,0)}${w.name}</dd><dt>Sent</dt><dd>${s.at}</dd><dt>Subject</dt><dd><b>${s.name}</b></dd></dl><p id="pg" class="body"></p>
      <ul><li>${s.endless?"No goal. Stay up as long as you can.":`Ship <b>${s.goal} orders</b> before closing.`}</li><li>${s.news}</li></ul><div class="row">${btn("Later",G.save.learned?"shifts":"home")}${btn("Reply: On it","start-"+i,"go")}</div>`,"narrow",G.save.learned?"shifts":"home"));
    let k=0;const p=$("#pg"),type=()=>{if(!p.isConnected)return;p.textContent=s.page.slice(0,++k);if(k%2===0)audio.sfx(k%4?"key1":"key2",{vol:.22,rate:1.3});if(k<s.page.length)setTimeout(type,30);};audio.tone(880,{type:"sine",vol:.07,dur:.12});audio.tone(1174,{type:"sine",vol:.07,dur:.2,at:.11});setTimeout(type,420);},
  book(){const n=SHIFTS[Math.min(5,G.save.open)].inks;open("book",win("Ink wall",`<div class="bookgrid">${INKS.map((s,i)=>i<n?`<div class="spray">${can(s)}<span>${SHORT[i]}</span><small>${span(s.secs)}<br>$${price(G.save.hype,s.id)} a tee</small></div>`:`<div class="spray lk">${can({...s,color:"#2a2d38"})}<span>${px("lock")}${DAYS[SHIFTS.findIndex(q=>q.inks>i)]}</span></div>`).join("")}</div>`)
      +win("Contacts",`<div class="regs">${REGULARS.map(r=>`<div>${face(r,2)}<span><b>${r.name}</b>${r.likes}</span></div>`).join("")}<div><i class="crit"></i><span><b>The critic</b>Hates a big logo. Never go oversize while he's live</span></div></div>`)
      +win("Your line",`${hypeBar()}<p>Print Retrokings tees in the print room. They drop when the day ends, from $${price(G.save.hype)} each at your current hype. The longer an ink takes, the more its tees sell for. ${G.save.sold} sold so far.</p>`)
      +win("Credits",`<p class="cred">Icons: Pixel Icon Library by HackerNoon, CC BY 4.0 (recolored). Music and 8-bit sounds: Hunter Audio Production. Effects: pixelfx. Furniture: Kenney. Windows, polybag, launch button, reels and burn-away after Fink's Paradise OS, Hangtag, Cockpit, Pinball and Moveset UI.</p>`));},
  upgrades(){open("upgrades",win(`Add-ons <em>$${G.save.bank}</em>`,`<div class="adds">${UPGRADES.map(u=>{const o=G.save.upgrades[u.id];return`<div class="add ${o?"own":""}">${ic(u.id)}<b>${u.name}</b><p>${u.about}</p>${o?`<span class="got">${px("check")}Installed</span>`:`<span class="price"><b>$${u.cost}</b></span>`+btn(G.save.bank<u.cost?"Need $"+(u.cost-G.save.bank):"Install","buy-"+u.id,G.save.bank<u.cost?"":"go",G.save.bank<u.cost?"disabled":"")}</div>`;}).join("")}</div>`));},
  pause(){open("pause",`<div class="saver"><i><b></b></i></div>`+win("On break",`<p>The clock is stopped. Your logo is not.</p><div class="row two">${snd()}</div><div class="row">${btn("Quit","home")}${btn(px("play")+"Resume","resume","go")}</div>`,"narrow","resume"));},
  results({S,s,ok,medal,record,drop}){const last=G.level===5&&ok,n=drop.inks.length,L=[["Orders shipped",S.endless?s.served:s.served+" of "+S.goal],["Walked out",s.lost],["Exact sizes",s.exact],["Went bigger",s.heavy],["Best run",s.best],["Tips","$"+s.tips]];
    open("results",win("Invoice",`<div class="inv"><header><h2>${S.endless?(record?"New record":"Pencils down"):last?"You made it":ok?"Paid in full":"Past due"}</h2><span>${DAYS[G.level]}, ${S.name}</span></header>${medal?`<div class="seal" style="--c:${MED[medal]}">${px("crown")}<b>${medal}</b></div>`:""}
        <dl>${L.map(([a,b],i)=>`<div style="--d:${i}"><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
        <p>${s.caught?"The critic called you tacky on air. That costs hype, and Gold. ":""}${S.endless?`You stayed up for ${s.served} clients.`:last?"The whole city is wearing Retrokings. All-Nighter is open now.":ok?(medal==="Gold"?"Clean, fast, sized to the quarter inch.":"Gold takes no walkouts, two exact sizes and no tacky calls."):`${S.goal-s.served} short. Tap ahead while he's walking, it saves the most time.`}</p></div>`,"","home")
      +win("retrokings shop",`<div class="drop"><header><img src="art/logo-m.webp" alt="Retrokings"><b id="dropcash">$0</b></header>${n?`<div class="tees">${drop.inks.map((id,i)=>`<i class="tee" style="--c:${ink(id).color};--k:${(i*.11).toFixed(2)}s"></i>`).join("")}</div>
        <button id="launch"><span class="scr">${n}</span><span class="lamps">${"<i></i>".repeat(10)}</span><b>Hold to drop</b></button>`:`<p>Nothing to drop today. Print your own tees between orders and they sell here at closing.</p>`}${hypeBar()}</div>`,"shop","home")
      +`<div class="row end">${btn(px("home"),"home","sq",'aria-label="Desktop"')}${btn(px("cart"),"upgrades","sq",'aria-label="Add-ons"')}${btn(px("print")+(G.ready()?`<u>${G.ready()}</u>`:""),"press","sq",'aria-label="Print room"')}${btn("Again","brief-"+G.level,ok?"":"go")}${ok&&!S.endless?btn(last?"All-Nighter":"Next day","brief-"+(G.level+1),"go"):""}</div>`);
    // the invoice feeds out of the printer and is cut. After Hangtag UI's label printer (MIT)
    for(let i=0;i<13;i++)audio.sfx(i%2?"tick1":"tick2",{vol:.7,delay:.15+i*.07});audio.sfx("snap",{vol:.7,delay:1.1});
    if(medal){audio.sfx("stamp",{vol:.9,delay:1.2});if(medal==="Gold")audio.sfx("high",{vol:.6,delay:1.35});}
    reel($("#dropcash"),"$"+"0".repeat(String(drop.cash).length));if(n)launch(drop);
  }
};
// hold to launch: lamps climb from amber to red, the screen counts down, let go and it winds back. After Cockpit UI's launch (MIT)
function launch(drop){
  const b=$("#launch"),scr=b.querySelector(".scr"),word=b.lastElementChild,lamps=[...b.querySelectorAll(".lamps i")],HOLD=1.5,N=drop.inks.length;let k=0,on=false,done=false,last=performance.now(),lit=0;
  const cash=v=>reel($("#dropcash"),"$"+String(v).padStart(String(drop.cash).length,"0"));
  const go=()=>{
    done=true;b.classList.remove("on");b.classList.add("done");word.textContent="Live!";scr.textContent="GO";const w=b.closest(".win");if(!calm.matches){w.classList.add("impact");setTimeout(()=>w.classList.remove("impact"),180);}
    audio.sfx("lock",{vol:.9});audio.sfx("power",{vol:.5});audio.hiss({vol:.3,dur:.5,lp:900});$(".tees").classList.add("live");
    for(let i=0;i<N;i++){audio.sfx("chips",{vol:.35,rate:1+i*.04,delay:.15+i*.11});setTimeout(()=>{if(!b.isConnected)return;cash(drop.vals.slice(0,i+1).reduce((a,b)=>a+b,0));if(i===N-1){word.textContent="Sold out";scr.textContent="$"+drop.cash;}},150+i*110);}
    audio.sfx("bigpoint",{vol:.5,delay:.3+N*.11});
  };
  const set=v=>{if(done||v===on)return;if(v)audio.sfx("release",{vol:.6});on=v;b.classList.toggle("on",v);word.textContent=v?"Hold it…":"Keep holding";};
  b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}audio.unlock();set(true);});for(const t of["pointerup","pointercancel","lostpointercapture","blur","keyup"])b.addEventListener(t,()=>set(false));
  b.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!e.repeat)set(true);}});
  (function f(now){
    if(!b.isConnected||done)return;const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;k=Math.max(0,Math.min(1,k+(on?dt/HOLD:-dt*1.6)));const n=Math.floor(k*10+.001);
    if(n!==lit){lamps.forEach((l,i)=>l.className=i<n?(i>6?"red":"amb"):"");if(n>lit)audio.tone(300+n*70,{vol:.05,dur:.06});lit=n;scr.textContent=n?Math.max(1,3-Math.floor(k*3)):N;}
    b.style.setProperty("--h",k);if(k>=1)go();else requestAnimationFrame(f);})(last);
}
function act(a){
  const[k,v]=a.split("-");
  if(k==="home"){if(G.screen==="home"){menus.home();audio.sfx("click",{vol:.5});}else ui.home();return;}
  if(k==="shifts"||k==="book"||k==="upgrades"||k==="brief"){audio.sfx("select",{vol:.45});if(G.screen==="over"){toHome();ui.mode();}return menus[k](+v);}
  if(k==="buy"){if(buy(v))menus.upgrades();return;}
  if(k==="start")return wipe(()=>start(+v));
  if(k==="press")return wipe(()=>{ui.close();openPress();});
  if(k==="topress")return tap.door();if(k==="back")return tap.back();if(k==="pause")return pause(true);if(k==="resume")return pause(false);
  if(k==="less")return tap.less();if(k==="seal")return tap.seal();if(k==="cancel")return tap.cancel();
  if(k==="sound"||k==="music"){k==="sound"?audio.setSound(!audio.sound):audio.setMusic(!audio.music);audio.sfx("click");const o=audio[k];document.querySelectorAll(`[data-a="${k}"]`).forEach(b=>{b.classList.toggle("off",!o);if(k==="sound")b.firstElementChild.style.setProperty("--i",PX.indexOf(o?"sound":"mute"));});}
}

/* ---------- wipes: the ordered-dither dissolve from Universal Transition Shader (cashew-olddew, CC0), on canvas ---------- */
let wiping=false;
const BAYER=(()=>{let m=[[0]];for(let k=0;k<3;k++){const n=m.length,q=[];for(let y=0;y<n*2;y++){q.push([]);for(let x=0;x<n*2;x++)q[y][x]=4*m[y%n][x%n]+[[0,2],[3,1]][y/n|0][x/n|0];}m=q;}return m.map(r=>r.map(v=>(v+.5)/64));})();
function wipe(fn){
  if(wiping)return;if(calm.matches){fn();return;}wiping=true;
  const cv=$("#wipe"),c=cv.getContext("2d"),W=cv.width=Math.ceil(innerWidth/10),H=cv.height=Math.ceil(innerHeight/10),S=["#101116","#c22532","#f4f5f8","#aeb4c2","#101116"];cv.hidden=false;audio.sfx("paper",{vol:.4,rate:.7});
  const cover=p=>{c.clearRect(0,0,W,H);for(let y=0;y<H;y++){c.fillStyle=S[Math.min(4,y/H*5|0)];for(let x=0;x<W;x++)if(BAYER[y%8][x%8]<p)c.fillRect(x,y,1,1);}};
  const t0=performance.now();let done=false;(function f(){const t=performance.now()-t0;if(t<240)cover(t/240);else{if(!done){done=true;cover(1);try{fn();}catch(e){console.error(e);}}const k=(t-330)/260;if(k>=1){cv.hidden=true;wiping=false;return;}if(k>0)cover(1-k);}requestAnimationFrame(f);})();
}

function fly(i,n){ // from the shelf to the end of the queue
  if(calm.matches||!i)return;const a=i.getBoundingClientRect(),q=$("#task .queue").getBoundingClientRect(),z=$("#app").getBoundingClientRect(),e=i.cloneNode(),x=Math.min(q.right-24,q.left+6+n*42),y=q.top+2;
  e.classList.add("fly");e.style.width=a.width+"px";e.style.height=a.height+"px";$("#app").append(e);const X=a.left-z.left,Y=a.top-z.top,tx=x-z.left,ty=y-z.top;
  e.animate([{transform:`translate(${X}px,${Y}px)`},{transform:`translate(${(X+tx)/2}px,${Math.min(Y,ty)-34}px) scale(.8)`,offset:.45},{transform:`translate(${tx}px,${ty}px) scale(.4)`}],{duration:250,easing:"ease-in-out"}).onfinish=()=>e.remove();
}

/* ---------- input ---------- */
export function fit(){const v=$("#view");if(!G.world)return;const r=v.getBoundingClientRect();if(r.width)G.world.resize(r.width,r.height);if(G.bench?.on)G.bench.size();}
export function wire(){
  addEventListener("resize",fit);new ResizeObserver(fit).observe($("#view"));
  document.addEventListener("pointerdown",()=>audio.unlock(),true);document.addEventListener("keydown",()=>audio.unlock(),true);document.addEventListener("touchend",()=>audio.unlock(),true);
  // goods and tickets react on press, not release, so tapping ahead feels instant
  document.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-g],[data-tk]");if(!b||e.button)return;b._t=performance.now();press(b);});
  document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;
    if(b.dataset.g||b.dataset.tk){if(!b._t&&e.detail===0)press(b);return;}
    if(b.dataset.a)act(b.dataset.a);else if(b.dataset.undo)tap.undo(+b.dataset.undo);else if(b.dataset.seed)tap.seed(b.dataset.seed);else if(b.dataset.all)tap.all(b.dataset.all);});
  const press=b=>{if(!b.dataset.g)return tap.ticket(+b.dataset.tk);const n=G.tasks.length;b.classList.add("tap");setTimeout(()=>b.classList.remove("tap"),260);tap.goods(b.dataset.g,b.dataset.id);if(G.tasks.length>n)fly(b.querySelector("i"),n);};
  const bc=$("#bench"),up=()=>tap.hold(false);bc.addEventListener("pointerdown",e=>{e.preventDefault();try{bc.setPointerCapture(e.pointerId);}catch{}tap.hold(true);});for(const t of["pointerup","pointercancel","lostpointercapture"])bc.addEventListener(t,up);addEventListener("blur",up);
  document.addEventListener("contextmenu",e=>{if(e.target.closest("#app"))e.preventDefault();});
  // drag the studio to look around, tap it to act
  const v=$("#view");let d=null;v.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;d={x:e.clientX,y:e.clientY,id:e.pointerId,go:G.world.V.drag,mv:false};});
  addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x;if(Math.abs(dx)>9)d.mv=true;if(d.mv){G.world.V.dragging=true;G.world.V.drag=d.go-dx/G.world.V.s;}});
  addEventListener("pointerup",e=>{if(!d||e.pointerId!==d.id)return;if(!d.mv){const r=v.getBoundingClientRect();tap.world(e.clientX-r.left,e.clientY-r.top);}G.world.V.dragging=false;d=null;});addEventListener("pointercancel",()=>{if(G.world)G.world.V.dragging=false;d=null;});
  addEventListener("keydown",e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();
    if(k==="escape"||k==="p"){if(G.screen==="play"){if(G.bench.on&&k==="escape")tap.cancel();else pause(true);}else if(G.screen==="paused")pause(false);else if(G.screen==="press")tap.back();else if(G.screen==="home"&&menuName!=="home")menus.home();return;}
    if(G.screen!=="play"&&G.screen!=="press")return;
    if(G.bench.on){if(k===" "){e.preventDefault();if(!e.repeat)tap.hold(true);}else if(k==="enter"){e.preventDefault();tap.seal();}else if(k==="backspace"||k==="-"){e.preventDefault();tap.less();}return;}
    if(e.repeat)return;
    if(G.room==="press"){if(/^[1-6]$/.test(k))tap.plot(+k-1);else if(k==="g"||k==="backspace")tap.back();return;}
    if("123".includes(k)){const o=G.orders[+k-1];if(o)tap.ticket(o.id);}else if("456".includes(k))tap.goods("pack",PACKS[+k-4].id);else if(k==="g")tap.door();
    else{const i="qwerasdfzxcv".indexOf(k);if(i>=0&&k.length===1&&i<G.shift().inks)tap.goods("print",INKS[i].id);}
  });
  addEventListener("keyup",e=>{if(e.key===" ")tap.hold(false);});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){pause(true);G.persist();audio.suspend();}else audio.resume();});addEventListener("pagehide",()=>G.persist());
}
