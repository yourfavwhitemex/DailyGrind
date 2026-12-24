// RETROKINGS: DAILY GRIND. The day: tap ahead and the designer works through the list; the size of the logo is up to you.
import {SHIFTS,INKS,PACKS,REGULARS,SLOTS,UPGRADES,HEAVY,OWN,RUN,ink,pack,makeTicket,print,itemName,inch,price,span,mixed,TEES,teeFor,HOT,daily} from "./rules.js";
import {createWorld,A,coreReady,SPOT,PLOTS,rgb1,darkTee,plotSpot,route,walkIn,custPos,custLen,clipLen,stageOf,SWING} from "./world.js";
import {createBench} from "./bench.js";
import {nextPrint,PRINTS} from "./prints.js";
import {audio} from "./audio.js";
import {fx,PAL} from "./fx.js";
import {ui} from "./ui.js";
import {createTitle} from "./title.js";
import {PACKSETS,CUTS,WAYS,OWNED,designs,lockedDesigns,PAY,today,challenge,pickDay,REWARD,SWEEP,streakPay,brand} from "./meta.js";
const KEY="make-it-pop-v1",rnd=Math.random,pickOf=l=>l[rnd()*l.length|0];
const EMPTY=()=>({open:0,bank:0,bests:{},upgrades:{},learned:false,seen:{},plots:Array(6).fill(null),rack:[],hype:0,sold:0,after:0,look:{art:-1,mix:2,tee:0,cut:0},campaign:false,own:OWNED(),fails:{},day:null,streak:{n:0,last:0,best:0}});
let away=0;   // runs that finished while the game was closed
function load(){try{const f=JSON.parse(localStorage.getItem(KEY)||"null")||{};const p={...EMPTY(),...f};if(!Array.isArray(p.plots)||p.plots.length!==6)p.plots=Array(6).fill(null);if(!p.look||!(p.look.mix>=0))p.look={art:-1,mix:2,tee:0};p.own={...OWNED(),...(p.own||{})};p.look.cut=p.look.cut||0;if(p.look.art>=0&&!designs(p.own).includes(p.look.art))p.look.art=-1;if(!Array.isArray(p.rack))p.rack=[];const now=Date.now();for(const q of p.plots){const s=q&&ink(q.ink);if(!s||!s.slow)continue;if(!q.t1){q.done=q.done>=20?s.secs:0;q.t0=now;q.t1=q.done?now:now+s.secs*1000;q.wet=1;}else{q.t1=Math.min(q.t1,q.t0+s.secs*1000);if(q.done>=s.secs)q.done=s.secs;}if(q.done<s.secs&&now>=q.t1){q.done=s.secs;away++;}}if(p.bests[5]?.medal)p.campaign=true;return p;}catch{return EMPTY();}}
const has=k=>!!G.save.upgrades[k];
export const G={
  save:load(),screen:"home",room:"shop",level:0,t:0,real:0,elapsed:0,next:0,n:0,orders:[null,null,null],leaving:[],sel:0,tasks:[],cur:null,wait:null,task:null,
  player:{x:985,y:640,face:"down",path:[],act:null},stock:{},heat:0,camT:4,camS:"away",stats:null,fade:0,doors:[],reg:-1,bagT:-1,pick:[],lamp:{reg:0,scale:0},tutorial:false,school:null,plot:0,seed:"red",hits:0,lives:3,
  persist(){if(G.school)return;try{localStorage.setItem(KEY,JSON.stringify(G.save));}catch{}},
  // two misses on a day and its goal eases, by two orders at most
  goal(i=G.level){return Math.max(0,SHIFTS[i].goal-Math.max(0,Math.min(2,(G.save.fails[i]||0)-1)));},shift(){return{...SHIFTS[G.level],goal:G.goal()};},tol(){return has("scale")?2:1;},cap(){return has("pots")?20:12;},
  hype(n){const s=G.save,a=s.hype;s.hype=Math.max(0,Math.min(100,a+n));if(G.stats)G.stats.hype+=s.hype-a;},
  ready(){return G.save.plots.filter(p=>p&&p.done>=ink(p.ink).secs).length;},
  dry(){return G.save.plots.filter(p=>p&&p.wet<=0&&p.done<ink(p.ink).secs).length;},
  left(p){const s=ink(p.ink);return s.slow?Math.max(0,(p.t1-Date.now())/1000):(s.secs-p.done)/(has("lights")?1.4:1);},
  get away(){return away;},get tour(){return G.room==="press"&&!G.save.seen.room;},
  // what the next run looks like. art -1 shuffles the designs; a tee the ink would vanish on is swapped for one it shows on
  get color(){return mixed(G.seed,G.save.look.mix);},get tee(){return teeFor(G.color,G.save.look.tee);},get hot(){const l=G.designs;return l[daily(today())%l.length];},get designs(){return designs(G.save.own);},
  get day(){const d=today();if(G.save.day?.d!==d)G.save.day=pickDay(d,G.save.open);return G.save.day;},
  onHold(){return G.room==="press"&&G.screen==="play";}
};
let world,bench,title;
const say=(x,y,text,o)=>ui.word(x,y,text,o);

/* ---------- walking and doing ---------- */
const P=G.player;
const walk=s=>{P.path=route(G.room,[P.x,P.y],[s[0],s[1]]);return()=>{if(P.path.length)return false;P.face=s[2];return true;};};
const act=(clip,secs)=>{P.act={clip,t:0,dur:secs||clipLen(clip),loop:!!secs};return()=>!P.act;};
const rest=s=>{let k=s;return dt=>(k-=dt)<=0;};
function stepPlayer(dt){
  if(P.act){P.act.t+=dt;if(P.act.t>=P.act.dur)P.act=null;}
  P.idle=P.path.length||P.act||G.cur||bench.on?0:(P.idle||0)+dt;if(P.idle>.9&&G.room==="shop")P.face="down";P.work=bench.on&&(bench.state.pour||bench.state.locked);
  let d=dt*(has("shoes")?940:740);
  while(d>0&&P.path.length){const[x,y]=P.path[0],dx=x-P.x,dy=y-P.y,l=Math.hypot(dx,dy);
    if(l<=d){P.x=x;P.y=y;P.path.shift();d-=l;}else{P.face=Math.abs(dx)>=Math.abs(dy)*.8?(dx<0?"left":"right"):(dy<0?"up":"down");P.x+=dx/l*d;P.y+=dy/l*d;d=0;}}
  if(P.path.length){P.foot=(P.foot||0)+dt;if(P.foot>.21){P.foot=0;audio.sfx("step",{vol:.13,rate:.9+rnd()*.3});}}
}
function runTasks(dt){
  if(G.wait){if(!G.wait(dt))return;G.wait=null;}
  if(!G.cur){if(!G.tasks.length)return;G.task=G.tasks[0];G.cur=JOB[G.task.type](G.task);ui.dirty();}
  const r=G.cur.next();
  if(r.done){G.cur=null;if(G.tasks[0]===G.task)G.tasks.shift();G.task=null;ui.dirty();}else G.wait=r.value;
}
const alive=o=>o&&o.alive&&!o.gone;
const JOB={
  *print(j){
    const s=ink(j.item.id);yield walk(SPOT.ink[s.i]);if(!alive(j.o))return;
    audio.sfx("release",{vol:.7,rate:1.1});yield act("grab");P.carry=["ink",s.i];yield walk(SPOT.scale);if(!alive(j.o))return;
    P.carry=null;G.sel=j.o.id;openBench(j);yield()=>!bench.on;
    if(j.exact&&alive(j.o)){yield act("cool");}
  },
  *pack(j){
    yield walk(SPOT[j.item.id]);if(!alive(j.o))return;
    audio.sfx("paper",{vol:.7,rate:1.2});yield act("grab");if(!alive(j.o))return;
    j.item.state=2;audio.sfx("stamp",{vol:.55});const[x,y]=[P.x,P.y-250];say(x,y,"Got it",{color:"#fff0d4"});landed(j.o);
  },
  *serve(j){
    const o=j.o;yield walk(SPOT.serve);if(!alive(o))return;
    yield()=>o.phase!=="in"||!alive(o);if(!alive(o))return;
    o.serving=true;audio.sfx("key1",{vol:.8});audio.sfx("key2",{vol:.8,delay:.09});audio.sfx("snap",{vol:.6,delay:.16});
    act("hand");yield rest(.22);serveNow(o);yield rest(.2);
  },
  *door(){yield walk(SPOT.door);yield*fadeTo("press");},
  *exit(){yield walk(SPOT.pressOut);if(G.screen==="press"){ui.home();return;}yield*fadeTo("shop");},
  *load(j){yield walk(plotSpot(j.i));if(G.save.plots[j.i])return;
    if(G.screen==="play"){if((G.stock[j.s]||0)<OWN){audio.sfx("noentry",{vol:.5});return ui.toast("Not enough "+ink(j.s).name+" left for your own tees.");}G.stock[j.s]-=OWN;}
    yield act("load");const s=ink(j.s),now=Date.now();const k=j.k,l=G.designs,art=k.art<0?l[rnd()*l.length|0]:k.art;G.save.plots[j.i]={ink:j.s,art,mix:k.mix,tee:teeFor(mixed(j.s,k.mix),k.tee),cut:k.cut||0,hot:art===G.hot,done:0,...(s.slow?{wet:1,t0:now,t1:now+s.secs*1000/(has("lights")?1.4:1)}:{wet:s.secs*.55})};audio.sfx("place",{vol:.6});const c=G.day.seen;if(!c.includes(j.s)){c.push(j.s);bump("colors");}G.persist();ui.dirty();},
  *reink(j){yield walk(plotSpot(j.i));const p=G.save.plots[j.i];if(!p||ink(p.ink).slow||p.done>=ink(p.ink).secs)return;act("reink");yield rest(.27);world.splat(PLOTS[j.i][0],PLOTS[j.i][1]-60,mixed(p.ink,p.mix));audio.splash();p.wet=ink(p.ink).secs*.55;G.persist();ui.dirty();yield()=>!P.act;},
  *fold(j){
    yield walk(plotSpot(j.i));const p=G.save.plots[j.i];if(!p||p.done<ink(p.ink).secs)return;const room=G.cap()-G.save.rack.length;if(room<=0)return ui.toast("The rack is full. It all drops at closing time.");
    act("fold");yield rest(.25);const n=Math.min(RUN,room),[x,y]=PLOTS[j.i];for(let k=0;k<n;k++)G.save.rack.push({i:p.ink,m:p.mix??2,h:p.hot?1:0,c:p.cut||0});
    world.splat(x,y-40,"#ffe066",10);audio.sfx("grow",{vol:.6});G.save.plots[j.i]=null;away=0;bump("fold",n);say(x,y-170,"+"+n+(p.hot?" hot":"")+" tee"+(n>1?"s":""),{color:mixed(p.ink,Math.min(2,p.mix??2))});G.persist();ui.dirty();yield()=>!P.act;
  }
};
function*fadeTo(room){
  audio.sfx("lid",{vol:.6,rate:.7});yield dt=>(G.fade=Math.min(1,G.fade+dt*6))>=1;
  ui.hush();G.room=room;const s=room==="press"?SPOT.pressIn:SPOT.door;P.x=s[0];P.y=s[1];P.path=[];P.face="down";P.carry=null;world.snap();
  if(room==="press")pickSeed();ui.mode();audio.mix(0,false,true);yield dt=>(G.fade=Math.max(0,G.fade-dt*6))<=0;
}
function clearTasks(f){const keep=[];for(const j of G.tasks){if(j===G.task||!f(j)){keep.push(j);continue;}if(j.item&&j.item.state===1)j.item.state=0;if(j.o&&j.type==="serve")j.o.called=false;}G.tasks=keep;ui.dirty();}
function add(j){if(G.tasks.length>=6){audio.sfx("noentry",{vol:.4});ui.toast("One thing at a time. Six in the queue is plenty.");return false;}G.tasks.push(j);audio.sfx("click",{vol:.5,rate:1+G.tasks.length*.06});ui.dirty();return true;}

/* ---------- orders ---------- */
const orders=()=>G.orders.filter(Boolean);
const byId=id=>orders().find(o=>o.id===id);
function landed(o){if(o.items.every(i=>i.state===2)&&!o.full){o.full=true;audio.sfx("point",{vol:.45});ui.dirty();}else ui.dirty();}
function restock(items){
  return items.map(i=>{if(i.kind!=="print"||(G.stock[i.id]||0)>=i.w+4)return i;
    const alt=INKS.slice(0,G.shift().inks).filter(s=>(G.stock[s.id]||0)>=i.w+4&&!items.some(k=>k.id===s.id)).sort((a,b)=>G.stock[b.id]-G.stock[a.id])[0];if(alt)return{...i,id:alt.id};
    const p=PACKS.find(p=>!items.some(k=>k.id===p.id));return p?{kind:"pack",id:p.id}:null;}).filter(Boolean);
}
function spawn(){
  const free=[0,1,2].filter(s=>!G.orders[s]&&!G.leaving.some(c=>c.slot===s&&c.phase!=="out"));if(!free.length)return false;
  const here=[...orders(),...G.leaving].map(o=>o.who),cast=REGULARS.slice(0,Math.min(5,3+G.level)).filter(w=>!here.includes(w));
  const slot=G.n<3&&free.includes(G.n)?G.n:pickOf(free),who=G.level===0&&G.n<3?REGULARS[G.n]:pickOf(cast.length?cast:REGULARS),S=G.shift(),floor=SLOTS[slot];
  const max=Math.max(17,S.patience+who.patience+(has("counter")?5:0)+(S.endless?-Math.min(14,G.n*.26):6*Math.min(3,G.save.fails[G.level]||0)));   // short days earn you patience next time
  let items=restock(makeTicket(G.level,G.n));if(!items.length)items=[{kind:"pack",id:"sticker"}];for(const i of items)if(i.kind==="print")i.art=nextPrint();
  const o={id:++G.n,slot,who,floor,items:items.map(i=>({...i,state:0})),max,patience:max,alive:true,phase:"in",t:0,x:1500,y:366,exact:0,bonus:0,pose:"walk_in",hop:0};
  G.orders[slot]=o;G.doors.push(G.t);audio.doorbell();if(!byId(G.sel))G.sel=o.id;ui.dirty();return true;
}
function stepCustomers(dt,frozen){
  for(const o of [...orders(),...G.leaving]){
    o.t+=dt;o.hop=0;o.flash=Math.max(0,(o.flash||0)-dt*2);
    if(o.phase==="in"){const k=(o.t-SWING)/walkIn(o.floor);if(k>=1){o.phase="wait";o.t=0;o.pose="wait";ui.bubble(o,pickOf(o.who.hi));audio.talk(o.who.voice);}else[o.x,o.y]=custPos(o.floor,Math.max(0,k));}
    else if(o.phase==="wait"){[o.x,o.y]=o.floor;
      if(o.mad){o.madT=(o.madT||0)+dt;const c=o.madT%2.2;o.pose="impatient";o.t=c;}}
    else if(o.phase==="react"){if(o.pose==="served")o.hop=Math.abs(Math.sin(o.t*13))*9*Math.max(0,1-o.t*1.4);if(o.t>custLen(o.pose)+(o.pose==="served"?.25:0)){o.phase="out";o.t=0;o.pose="walk_out";G.doors.push(G.t+walkIn(o.floor)-.2);}}
    else if(o.phase==="out"){const k=1-o.t/walkIn(o.floor);if(k<=0)o.dead=true;else[o.x,o.y]=custPos(o.floor,k);}
    if(o.alive&&!frozen&&!o.serving){
      if(o.phase==="wait"||o.t>1)o.patience-=dt;const k=o.patience/o.max;
      if(k<.28&&!o.mad){o.mad=true;o.flash=.8;fx.pop("exclaim",o.floor[0],o.floor[1]-150);ui.bubble(o,pickOf(o.who.mad),true);audio.tone(300,{type:"sawtooth",vol:.05,dur:.18});}
      if(o.patience<=0)walkOut(o);
    }
  }
  G.leaving=G.leaving.filter(o=>!o.dead);
}
function leave(o,pose){o.alive=false;o.gone=true;o.phase="react";o.pose=pose;o.t=0;[o.x,o.y]=o.floor;G.orders[o.slot]=null;G.leaving.push(o);clearTasks(j=>j.o===o);if(G.sel===o.id)G.sel=mostUrgent()?.id||0;}
const mostUrgent=()=>orders().sort((a,b)=>a.patience-b.patience)[0];
function walkOut(o){
  if(bench.on&&bench.state.j.o===o){bench.close();ui.bench(false);ui.toast(o.who.name+" left. The ink went back in the tub.");}
  ui.burn(o.id);leave(o,"impatient");G.stats.lost++;G.stats.streak=0;G.hype(-6);audio.sfx("fail",{vol:.6});world.V.shake=.5;ui.bubble(o,pickOf(o.who.gone),true);ui.band(o.who.name+" walked out","bad");
  if(G.shift().endless&&G.stats.lost>=3)finish();
}
function serveNow(o){
  const s=G.stats,k=Math.max(0,o.patience/o.max);s.served++;s.streak++;s.best=Math.max(s.best,s.streak);bump("ship");bump("run",s.streak,true);
  const speed=Math.round(5*k),run=s.streak%3===0?4:0,tess=o.who.name==="Tess"&&o.exact?3*o.exact:0,dre=o.who.name==="Dre"?Math.ceil(o.bonus*.5):0,nia=o.who.name==="Nia"?3:0;
  const tip=3+speed+o.exact+o.bonus+run+tess+dre+nia+(has("boombox")?1:0);s.tips+=tip;G.hype(1);bump("tips",tip);
  if(o.who.name==="Rosa"){let n=0;for(const q of orders())if(q!==o){q.patience=Math.min(q.max,q.patience+7);if(q.patience/q.max>.28)q.mad=false;n++;}if(n)ui.band("Pan dulce","good","Everyone in line calms down");}
  leave(o,"served");G.lamp.reg=1;world.V.punch=1;
  audio.sfx("receipt",{vol:.4});audio.sfx("bigpoint",{vol:.45,delay:.05});audio.sfx("chips",{vol:.8,delay:.12});
  ui.packed(o,tip);if(tess||dre||nia)setTimeout(()=>say(1300,330,tess?"Pixel perfect!":dre?"HUGE!":"Rush fee!",{color:"#ffd84f"}),160);
  if(run){ui.band(s.streak+" in a row","warn","+$4 bonus");audio.sfx("power",{vol:.4,delay:.3});}
  ui.bubble(o,pickOf(o.who.bye));audio.talk(o.who.voice);ui.tips();ui.coins(1300,480);
  if(G.school){G.school.done=G.t;return;}
  if(G.tutorial){G.tutorial=false;G.save.learned=true;G.persist();ui.band("Clock's running","good",G.shift().goal+" orders before closing");}
}

/* ---------- the scale ---------- */
function openBench(j){
  const s=ink(j.item.id);let tee=j.o.who.tee;const light=t=>rgb1(t).reduce((a,b)=>a+b)>1.6;if(darkTee(s.id)&&light(tee))tee="#2a2630";if(s.id==="night"&&!light(tee))tee="#ffffff";
  G.lamp.scale=.4;bench.open({j,item:j.item,n:j.item.art,color:s.color,tee,lightTee:light(tee),tol:G.tol(),max:Math.floor(G.stock[s.id]||0)});ui.bench(true);audio.sfx("paper",{vol:.6,rate:.8});P.face="left";
}
function closeBench(putBack){if(!bench.on)return;const j=bench.state.j;if(putBack&&j.item.state===1)j.item.state=0;bench.close();ui.bench(false);ui.dirty();}
export function seal(){
  const b=bench.state;if(!b||b.locked||b.air>0||b.wide<=4){if(b&&!b.locked&&b.wide<=4)ui.nope("Hold the tee to scale the logo up first.");return;}
  const z=bench.zone(),{j}=b,o=j.o,w=b.wide;
  if(z==="low")return ui.nope("Too small. The ticket says "+inch(j.item.w)+" inches.");
  if(z==="over")return ui.nope("That's off the shirt. Shrink it.");
  if(G.school?.i===2&&z!=="heavy")return ui.nope("Go bigger on this one. Hold past the green.");
  if(G.school?.i===3&&z==="heavy")return ui.nope("He's live! Shrink it back to the green.");
  bench.seal();G.stock[j.item.id]-=w;j.item.state=2;G.lamp.scale=1;audio.squeegee();audio.sfx("stamp",{vol:.7,delay:.34});world.splat(640,600,ink(j.item.id).color,10);
  if(z==="exact"){j.exact=true;o.exact++;G.stats.exact++;bump("exact");G.hype(2);audio.sfx("clang",{vol:.4,rate:1.15,delay:.3});fx.pop("sunburst",640,560,{life:.4});ui.stamp("Exact!","gold");world.V.punch=1;}
  else if(z==="heavy")heavy(o,w-j.item.w-b.tol);
  else ui.stamp("Printed","mint");
  const left=G.stock[j.item.id],s=ink(j.item.id);if(left<14)ui.band("Out of "+s.name,"warn","Fresh tubs come tomorrow");
  landed(o);
}
function heavy(o,over){
  G.stats.heavy++;const seen=G.camS==="watch"&&!G.tutorial;G.heat=Math.min(100,G.heat+12+over*3);
  if(seen){const f=Math.min(10,G.stats.tips);G.stats.tips-=f;G.stats.caught++;G.stats.streak=0;G.heat=100;G.hype(-10);audio.sfx("losecoins",{vol:.7});world.V.shake=1;ui.flash();ui.stamp("Tacky!","red");ui.band("Called tacky, live","bad",f?"One star. You refund $"+f:"One star, no notes");ui.tips();return;}
  const b=over+1;o.bonus+=b;G.hype(1);bump("big");ui.stamp("Bigger! +$"+(b+(o.who.name==="Dre"?Math.ceil(b*.5):0)),"orange");audio.sfx("power",{vol:.4,rate:1.2});fx.pop("poof",640,600);
}
// the critic video-calls the wall screen. Amber means he is dialing, red means he can see your press.
function stepCam(dt){
  if((G.camT-=dt)>0)return;const h=G.heat/100,gum=has("gum")?1.5:1;
  if(G.camS==="away"){G.camS="turn";G.camT=1.3;if(bench.on)audio.tone(740,{vol:.035,dur:.07}),audio.tone(740,{vol:.035,dur:.07,at:.14});}
  else if(G.camS==="turn"){G.camS="watch";G.camT=2.6+h*2.6;if(!G.save.seen.critic){G.save.seen.critic=1;G.persist();ui.toast("That's the critic. While he's LIVE, don't go past the green.",6);}}
  else{G.camS="away";G.camT=(7-h*4.2+rnd()*2.5)*gum;}
  ui.cam();
}

/* ---------- what a tap means ---------- */
const need=(kind,id)=>{const ok=o=>o.items.some(i=>i.kind===kind&&i.id===id&&!i.state),s=byId(G.sel);return s&&ok(s)?s:orders().filter(ok).sort((a,b)=>a.patience-b.patience)[0];};
export const tap={
  goods(kind,id){
    if(G.screen!=="play"||G.room!=="shop"||bench.on)return;
    if(kind==="print"&&(G.stock[id]||0)<14){audio.sfx("noentry",{vol:.5});return ui.toast(ink(id).name+" ran out for today.");}
    const o=need(kind,id);if(!o){audio.sfx("error",{vol:.35});ui.toast("Nobody ordered "+(kind==="pack"?pack(id):ink(id)).name+".");return ui.shake(id);}
    const item=o.items.find(i=>i.kind===kind&&i.id===id&&!i.state);
    if(kind==="print"&&G.stock[id]<item.w-G.tol()){audio.sfx("noentry",{vol:.5});return ui.toast("Not enough "+ink(id).name+" for a "+inch(item.w)+"-inch print.");}
    if(add({type:kind,o,item})){item.state=1;G.sel=o.id;ui.dirty();}
  },
  ticket(id){
    const o=byId(id);if(!o||G.screen!=="play"||G.room!=="shop")return;
    if(o.items.every(i=>i.state===2)){if(!o.called&&add({type:"serve",o}))o.called=true;}
    else{G.sel=id;audio.sfx("select",{vol:.4});}
    ui.dirty();
  },
  door(){if(G.screen!=="play"||bench.on||G.room!=="shop"||G.tasks.some(j=>j.type==="door"))return;if(G.tutorial&&G.school?.i!==4)return ui.toast(G.school?"Finish this lesson first.":"Finish your first order, then have a look at your own line.");add({type:"door"});},
  back(){if(G.room!=="press"||G.tasks.some(j=>j.type==="exit"))return;clearTasks(()=>true);G.tasks.push({type:"exit"});audio.sfx("click",{vol:.5});ui.dirty();},
  plot(i){
    if(G.room!=="press")return;const p=G.save.plots[i];G.plot=i;if(G.tasks.some(j=>j.i===i))return;
    if(!p){if(dryTub())return;add({type:"load",i,s:G.seed,k:{...G.save.look}});}else if(p.done>=ink(p.ink).secs){if(full())return;add({type:"fold",i});}
    else if(ink(p.ink).slow)ui.toast(`${ink(p.ink).name}: ${span(G.left(p))} to go. It keeps printing while you're away.`);
    else if(p.wet<ink(p.ink).secs*.3)add({type:"reink",i});else ui.toast("Printing. It'll want more ink soon.");
  },
  all(kind){
    if(kind==="load"&&dryTub()||kind==="fold"&&full())return;
    let n=0;for(let i=0;i<6;i++){const p=G.save.plots[i],done=p&&p.done>=ink(p.ink).secs;if(G.tasks.some(j=>j.i===i))continue;
      if(kind==="load"&&!p)n+=add({type:"load",i,s:G.seed,k:{...G.save.look}})?1:0;else if(kind==="fold"&&done)n+=add({type:"fold",i})?1:0;else if(kind==="reink"&&p&&!done&&!ink(p.ink).slow&&p.wet<ink(p.ink).secs*.45)n+=add({type:"reink",i})?1:0;}
    if(!n){audio.sfx("noentry",{vol:.4});ui.toast({load:"Every press is busy.",reink:"Nothing needs ink yet.",fold:whyNot()}[kind]);}
  },
  look(o){Object.assign(G.save.look,o);audio.sfx("select",{vol:.4});G.persist();ui.dirty();},
  seed(id){G.seed=id;audio.sfx("select",{vol:.4});ui.dirty();},
  undo(k){const j=G.tasks[k];if(!j||j===G.task)return;clearTasks(q=>q===j);audio.sfx("chip1",{vol:.5});},
  world(px,py){
    const[x,y]=world.toWorld(px,py);if(G.screen==="play"&&bench.on)return;
    if(G.room==="press"){const row=b=>y>b-170&&y<b+140,k=44/world.V.s/world.V.zoom;let i=PLOTS.findIndex(([a,b])=>Math.abs(x-a)<120&&row(b));if(i<0)i=PLOTS.findIndex(([a,b])=>x>a&&x<a+62+k&&row(b));   // the tee, or the icon on its corner
      if(i>=0)return tap.plot(i);if(x>1400&&y<400)tap.back();return;}
    if(G.screen!=="play")return;
    const c=orders().find(o=>Math.abs(x-o.x)<70&&y>o.y-265&&y<o.y+15);if(c)return tap.ticket(c.id);
    if(x>985&&x<1150&&y<360)return tap.door();
    if(x>1165&&x<1390&&y>320&&y<800){const o=byId(G.sel);if(o&&o.items.every(i=>i.state===2))return tap.ticket(o.id);const f=orders().find(o=>o.items.every(i=>i.state===2));return f&&tap.ticket(f.id);}
    if(y>100&&y<420&&x>258&&x<430)return tap.goods("pack","poster");if(y>150&&y<420&&x>=430&&x<645)return tap.goods("pack","sticker");
    if(x>375&&x<520&&y>570&&y<740)return tap.goods("pack","cards");
    if(x<262&&y>270&&y<790){let b=-1,d=1e9;[[110,307],[206,307],[89,376],[188,376],[67,450],[169,450],[44,528],[148,528],[19,611],[127,611],[0,699],[104,699]].forEach(([a,c],i)=>{const q=Math.hypot(x-a,y-c);if(q<d){d=q;b=i;}});if(d<60&&b<G.shift().inks)tap.goods("print",INKS[b].id);}
  },
  hold(v){bench.hold(v);},less(){if(bench.on&&!bench.state.locked)bench.nudge();},seal,
  cancel(){if(bench.on&&!bench.state.locked){audio.sfx("release",{vol:.6});closeBench(true);}}
};
function whyNot(){ // why there is nothing to fold
  const l=G.save.plots.filter(Boolean);if(!l.length)return"No tees yet. Tap Load first.";
  if(l.some(p=>p.wet<=0))return"Not finished. They ran out of ink, so tap Ink.";
  const ok=l.filter(p=>ink(p.ink).slow||p.wet>=G.left(p));return ok.length?`Still printing. Next one in ${span(Math.min(...ok.map(G.left)))}.`:"Still printing. They need more ink halfway.";
}
const full=()=>{if(G.save.rack.length<G.cap())return false;audio.sfx("noentry",{vol:.4});ui.toast("The rack is full. It all drops at closing time.");return true;};
const dryTub=()=>{if(G.screen!=="play"||(G.stock[G.seed]||0)>=OWN)return false;audio.sfx("noentry",{vol:.5});ui.toast("Not enough "+ink(G.seed).name+". Pick another ink.");return true;};
function pickSeed(){if(G.screen!=="play")return;const l=INKS.slice(0,G.shift().inks);G.seed=l.slice().sort((a,b)=>(G.stock[b.id]||0)-(G.stock[a.id]||0))[0].id;}

/* ---------- daily challenges ---------- */
function bump(id,n=1,max=false){
  if(G.school)return;const d=G.day,i=d.ids.indexOf(id);if(i<0||G.tutorial&&G.level)return;const need=challenge(id).need,was=d.n[i];if(was>=need)return;
  d.n[i]=Math.min(need,max?Math.max(was,n):was+n);if(d.n[i]<need){G.persist();return;}
  const all=d.ids.every((k,q)=>d.n[q]>=challenge(k).need),cash=REWARD[i]+(all?SWEEP:0);G.save.bank+=cash;G.won=(G.won||0)+cash;G.persist();audio.sfx("high",{vol:.5});ui.band(all?"All three done":"Challenge done","good","+$"+cash+" in the bank");
}
// one finished day keeps the streak. A single missed day is forgiven
function keepStreak(){
  const s=G.save.streak,d=today();if(s.last===d)return null;const gap=d-s.last;s.n=s.last&&gap<=2&&gap>0?s.n+1:1;s.last=d;s.best=Math.max(s.best,s.n);
  const cash=streakPay(s.n);let gift=-1;G.save.bank+=cash;if(s.n%7===0){const l=lockedDesigns(G.save.own);if(l.length){gift=pickOf(l);G.save.own.art.push(gift);}else G.save.bank+=100;}
  return{n:s.n,cash,gift,extra:s.n%7===0&&gift<0?100:0};
}
/* ---------- the store ---------- */
export function shop(kind,id){
  const o=G.save.own,q=kind==="pack"?PACKSETS.find(p=>p.id===id):kind==="cut"?CUTS.find(c=>c.id===id):WAYS.find(w=>w.id===id),box=kind==="pack"?o.packs:kind==="cut"?o.cuts:o.ways;if(!q)return false;
  if(!box[id]){if(G.save.bank<q.cost)return false;G.save.bank-=q.cost;box[id]=true;audio.sfx("lock",{vol:.9});audio.sfx("chips",{vol:.6,delay:.12});}else audio.sfx("select",{vol:.5});
  if(kind==="way"){o.way=id;colorway();}if(kind==="cut")G.save.look.cut=CUTS.indexOf(q);G.persist();return true;
}
export function colorway(){const w=WAYS.find(w=>w.id===G.save.own.way)||WAYS[0];brand.hex=w.hex;world.colorway(w.hex);title.reset();ui.brand(w);}

/* ---------- shifts ---------- */
function resetWorld(){ui.hush();G.orders=[null,null,null];G.leaving=[];G.tasks=[];G.cur=G.wait=G.task=null;P.path=[];P.act=null;P.x=985;P.y=640;P.face="down";P.carry=null;P.pose=null;P.idle=0;G.room="shop";G.fade=0;G.doors=[];fx.clear();if(bench.on)bench.close();ui.bench(false);}
export function start(level,practice=false){
  if(!practice)endSchool();
  resetWorld();G.level=level;const S=G.shift();G.screen="play";G.elapsed=0;G.n=0;G.sel=0;G.next=.4;G.heat=0;G.camS="away";G.camT=8;G.tutorial=level===0&&!G.save.learned;
  G.stats={served:0,lost:0,tips:0,exact:0,heavy:0,caught:0,streak:0,best:0,hype:0};G.won=0;
  G.stock=Object.fromEntries(INKS.slice(0,S.inks).map(s=>[s.id,S.stock]));G.seed="red";G.persist();
  ui.shift();if(practice)ui.band("Practice","good","No clock, nobody walks out");else ui.band(S.name,"good",S.endless?"Three walkouts and it's over":"Ship "+S.goal+" orders");
  audio.sfx("startgame",{vol:.6});audio.play("shop");audio.mix(0,false);world.snap();
}
/* ---------- how to play: five lessons on a stand-in save, so nothing here touches the real one ---------- */
export const SCHOOL=[
  {name:"Fill an order",who:0,items:[print("red",28),{kind:"pack",id:"sticker"}]},
  {name:"Tap ahead",who:1,items:[print("cyan",28),{kind:"pack",id:"poster"},{kind:"pack",id:"cards"}]},
  {name:"Go bigger",who:2,items:[print("red",28)]},
  {name:"The critic",who:3,items:[print("hi",28)]},
  {name:"Your own line"}];
export function learn(){
  endSchool();const real=G.save;G.school={i:0,o:null,t:0,at:0,done:0,over:false,real};
  G.save={...EMPTY(),own:structuredClone(real.own),learned:true,hype:real.hype,seen:{critic:1,heavy:1}};start(0,true);G.tutorial=true;G.school.t=G.t+.9;ui.lesson();ui.mode();
}
function endSchool(){if(!G.school)return;G.save=G.school.real;G.school=null;G.tutorial=false;ui.lesson();}
// done: the real save learns that you know the job. The first time pays
export function graduate(){const r=G.school.real,first=!r.seen.school;r.learned=true;Object.assign(r.seen,{school:1,room:1,critic:1,heavy:1});if(first)r.bank+=25;toHome();G.persist();return first;}
function stepSchool(){
  const s=G.school,L=SCHOOL[s.i],o=s.o;if(s.over)return;
  if(s.i===4){if(G.save.seen.room){s.over=true;ui.graduate();}return;}
  if(!o){if(G.t<s.t)return;const slot=[0,1,2].find(k=>!G.orders[k]&&!G.leaving.some(c=>c.slot===k&&c.phase!=="out"))??0;
    s.at=0;s.o=G.orders[slot]={id:++G.n,slot,who:REGULARS[L.who],floor:SLOTS[slot],items:L.items.map(i=>({...i,state:0,...(i.kind==="print"?{art:nextPrint()}:{})})),max:30,patience:30,alive:true,phase:"in",t:0,x:1500,y:366,exact:0,bonus:0,pose:"walk_in",hop:0};
    G.doors.push(G.t);audio.doorbell();G.sel=s.o.id;ui.dirty();return;}
  if(!s.at&&o.phase==="wait")s.at=G.t;
  if(s.i===1&&s.at&&!s.done)o.patience=o.max*(1-.62*Math.max(0,Math.sin(Math.min(1,(G.t-s.at)/4.6)*Math.PI)));   // show the bar running down
  if(s.i===3){const c=s.at&&o.items[0].state!==2?"watch":"away";if(G.camS!==c){G.camS=c;ui.cam();}}
  if(s.done&&G.t-s.done>1.5){s.i++;s.o=null;s.done=0;s.t=G.t+.5;ui.lesson();ui.mode();ui.band("Lesson "+(s.i+1),"good",SCHOOL[s.i].name);audio.sfx("grow",{vol:.5});}
}
function finish(){
  if(G.screen!=="play")return;G.screen="over";const S=G.shift(),s=G.stats,ok=S.endless||s.served>=S.goal,rank={Bronze:1,Silver:2,Gold:3};
  const medal=S.endless||!ok?null:s.lost===0&&s.exact>=2&&!s.caught?"Gold":s.served>=S.goal+2||s.lost===0?"Silver":"Bronze";let record=false;
  if(S.endless){record=s.served>(G.save.after||0);if(record)G.save.after=s.served;}
  else if(ok){const b=G.save.bests[G.level];if(!b||rank[medal]>rank[b.medal]||medal===b.medal&&s.tips>b.tips)G.save.bests[G.level]={medal,tips:s.tips,served:s.served};
    if(G.level<5)G.save.open=Math.max(G.save.open,G.level+1);else G.save.campaign=true;}
  if(!S.endless)G.save.fails[G.level]=ok?0:(G.save.fails[G.level]||0)+1;
  const pay=PAY[medal]||0,streak=ok?keepStreak():null;if(ok){bump("days");if(!s.lost)bump("clean");}
  // the drop: everything on your rack goes live at closing time, and hype sets the price
  const inks=G.save.rack.map(r=>typeof r==="string"?{i:r,m:2,h:0}:r),vals=inks.map(r=>price(G.save.hype,r.i)+(r.h?HOT:0)+(CUTS[r.c||0]?.extra||0)),drop={inks,vals,cash:vals.reduce((a,b)=>a+b,0)};G.lastDrop=inks;G.save.rack=[];G.save.sold+=inks.length;if(inks.length){bump("sell",inks.length);bump("hot",inks.filter(r=>r.h).length);}if(inks.length)G.hype(Math.min(6,Math.ceil(inks.length/2)));
  G.save.bank+=s.tips+drop.cash+pay;const won=G.won||0;G.won=0;G.persist();G.tasks=[];G.cur=G.wait=G.task=null;P.path=[];if(bench.on)bench.close();ui.bench(false);if(G.room!=="shop"){P.x=985;P.y=640;}G.room="shop";G.fade=0;P.carry=null;P.face="down";P.act=null;if(ok)act("cheer");
  audio.stop(.6);if(ok&&!S.endless){audio.sfx("clear",{vol:.8});for(const[x,d]of[[500,0],[1200,.3],[850,.6]])fx.pop("confetti",x,880,{delay:d});}else audio.sfx("fail",{vol:.7});
  ui.band(S.endless?"Pencils down":ok?"Day cleared":"Closing time",ok?"good":"bad",s.served+(S.endless?" served":" of "+S.goal+" orders"));
  setTimeout(()=>ui.wipe(()=>ui.results({S,s,ok,medal,record,drop,pay,streak,won})),1900);
}
export function openPress(){resetWorld();G.screen="press";G.room="press";P.x=1476;P.y=412;P.path=route("press",[1476,412],plotSpot(1));pickSeed();ui.mode();audio.play("calm");world.snap();}
export function pause(v){if(v&&G.screen==="play"){G.screen="paused";bench.hold(0);ui.pause(true);audio.mix(0,false,true);}else if(!v&&G.screen==="paused"){G.screen="play";ui.pause(false);}}
export function toHome(){resetWorld();endSchool();G.screen="home";audio.play("calm");}
export function buy(id){const u=UPGRADES.find(u=>u.id===id);if(!u||has(id)||G.save.bank<u.cost)return false;G.save.bank-=u.cost;G.save.upgrades[id]=true;G.persist();audio.sfx("lock",{vol:.9});audio.sfx("chips",{vol:.6,delay:.12});return true;}

/* ---------- the loop ---------- */
function slowTick(){ // slow runs go by the real clock
  const now=Date.now();for(const[i,p]of G.save.plots.entries()){const s=p&&ink(p.ink);if(!s||!s.slow||p.done>=s.secs)continue;
    const s0=stageOf(p);p.done=s.secs*Math.max(0,Math.min(1,(now-p.t0)/Math.max(1,p.t1-p.t0)));if(stageOf(p)!==s0)staged(i,p);if(p.done>=s.secs)G.persist();}
}
function staged(i,p){
  const s1=stageOf(p);if(G.room==="press"){if(s1===4)world.splat(PLOTS[i][0],PLOTS[i][1]-40,"#ffffff",8);audio.sfx(s1===4?"point":"chip3",{vol:.35});}else if(s1===4&&G.screen==="play")ui.toast("Your "+ink(p.ink).name+" tees are done. Go fold them.");ui.dirty();
}
function pressTick(dt){
  const boost=has("lights")?1.4:1;for(const[i,p]of G.save.plots.entries()){if(!p||ink(p.ink).slow)continue;const T=ink(p.ink).secs;if(p.done>=T||p.wet<=0)continue;const s0=stageOf(p),d=Math.min(dt,p.wet);p.wet-=d;p.done=Math.min(T,p.done+d*boost);
    if(stageOf(p)!==s0)staged(i,p);
    else if(p.wet<=0)ui.dirty();}
}
export function step(dt){
  G.real+=dt;slowTick();
  if(G.screen==="paused")return;
  G.t+=dt;const play=G.screen==="play",S=G.shift();
  if(play||G.screen==="over"||G.screen==="press"){stepPlayer(dt);if(G.screen!=="over")runTasks(dt);}
  if(bench.on){bench.step(dt);if(bench.state.lockT>.43)closeBench();}
  if(play){
    const moving=G.cur&&(G.task?.type==="door"||G.task?.type==="exit")&&G.fade>0,frozen=G.onHold()||moving;
    if(!frozen&&!G.tutorial){
      G.elapsed+=dt;G.heat=Math.max(0,G.heat-2*dt);if(G.level)stepCam(dt);   // the critic starts on Tuesday
      const left=S.time-G.elapsed,gap=S.endless?Math.max(3.8,S.every-G.n*.07):S.every;
      if(G.elapsed>=G.next&&left>7){G.next=G.elapsed+(spawn()?gap*(.85+rnd()*.3):.5);if(orders().length<2)G.next=Math.min(G.next,G.elapsed+gap*.62);}
      if(left<=10&&!G.last){G.last=true;ui.band("Last ten seconds","warn");audio.sfx("power",{vol:.5});}
      if(left<=10&&Math.ceil(left)!==G.tick){G.tick=Math.ceil(left);audio.tone(880,{vol:.03,dur:.05});}
      audio.mix(S.endless?Math.min(1,G.n/20):G.elapsed/S.time,left<20||S.endless&&G.n>26,bench.on);
      if(left<=0)finish();
    }else if(G.school)stepSchool();else if(G.tutorial&&!G.n)spawn();
    if(!G.last&&S.time-G.elapsed>10)G.last=false;
    pressTick(moving||G.tutorial&&!G.school?0:G.tour?dt*4:dt);   // the presses keep running while clients are on hold
  }else if(G.screen==="press")pressTick(G.tour?dt*4:dt);
  if(!G.onHold())stepCustomers(dt,G.tutorial||!play);
  if(G.screen==="home"){P.path=[];P.act=null;}
  G.lamp.reg=Math.max(0,G.lamp.reg-dt*1.8);G.lamp.scale=Math.max(bench.on?.35:0,G.lamp.scale-dt*1.4);
}
const tod=()=>{if(G.screen==="home")return .5+.48*Math.sin(G.real*.07-1.1);const S=G.shift();if(S.endless)return .85+.12*Math.sin(G.elapsed*.05);return G.tutorial?.05:Math.min(1,G.elapsed/S.time);};
export function draw(dt){
  if(G.screen==="home"){title.frame(dt);return;}   // the title has its own scene; the studio waits
  let door=0;for(const d of G.doors){const a=G.t-d;if(a>=0&&a<.95)door=Math.max(door,Math.min(1,a/.22,(.95-a)/.22));}G.doors=G.doors.filter(d=>G.t-d<1.2);
  const home=G.screen==="home",T=tod(),cs=home?SLOTS.map((f,i)=>{const w=REGULARS[(i+Math.floor(G.real/16))%5];return{id:i,who:w,pose:"wait",t:G.real+i*1.7,x:f[0],y:f[1]};}):[...orders(),...G.leaving].filter(o=>o.phase!=="in"||o.t>SWING*.6);
  let focus=P.x;if(home)focus=850+Math.sin(G.real*.11+1)*480;else if(G.room==="press")focus=Math.min(1250,Math.max(620,P.x));else if(P.x>1040)focus=P.x+190;else if(bench.on)focus=700;
  const b=bench.on&&bench.state,C=G.screen==="play"?{away:0,turn:1,watch:2}[G.camS]:0;
  world.draw({home,room:G.room,t:G.real,focus,player:home?null:P,customers:cs,plots:G.save.plots,fade:G.fade,own:G.save.upgrades,at:{espresso:[418,124],boombox:[412,155]},art:b?{n:b.n,w:b.show,color:b.color}:null,
    light:{room:G.room,t:G.real,tod:T,door,register:G.lamp.reg,scale:G.lamp.scale,camPose:C,hot:G.save.plots.map((p,i)=>p&&p.wet>0&&p.done<ink(p.ink).secs?PLOTS[i]:null).filter(Boolean)}},dt);
  if(bench.on)bench.draw();
}
export async function boot(cv,benchCv){await coreReady;world=createWorld(cv);bench=createBench(benchCv,A);title=createTitle(document.querySelector("#title"));G.world=world;G.bench=bench;colorway();return world;}
