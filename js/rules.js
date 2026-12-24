// RETROKINGS: DAILY GRIND. Every number and name in the studio.
// Sizes are in quarter inches: 28 is a 7" print.
// The number is seconds per run of your own tees, then what each tee earns on top of the base price.
// From two minutes up a run is slow: it goes by the real clock, needs no second ink, and finishes while the game is closed.
export const INKS=[
  ["red","Press Red","#e23b3f",15,0],["hi","Highlighter","#ffdf3a",20,1],["cyan","True Cyan","#2fb9e6",30,2],
  ["orange","Safety Cone","#ff8a1f",45,3],["pink","Bubble Pink","#ff66ab",60,4],["mat","Cutting Mat","#45b04c",120,5],
  ["blueprint","Blueprint","#3c62e0",240,6],["grape","Grape Soda","#9a52dd",480,7],["bone","Bone White","#f0e4c8",900,8],
  ["mint","Dead Mint","#7fe6c0",1800,9],["gold","Gold Foil","#c8962c",3600,10],["night","Midnight","#4a4478",7200,11]
].map(([id,name,color,secs,extra],i)=>({id,i,name,color,secs,extra,slow:secs>=120}));
export const span=s=>{s=Math.ceil(s);if(s<60)return Math.max(1,s)+"s";const m=Math.ceil(s/60),h=Math.floor(m/60);return h?h+"h"+(m%60?" "+m%60+"m":""):m+"m";};
export const ink=id=>INKS.find(s=>s.id===id);
// your own line: every can mixes to five shades, light to dark. The middle one is the ink straight from the can.
const MIX={red:"ff9a8f f2625c e23b3f a81f33 64142a",hi:"fff3a0 ffe96b ffdf3a dcb414 9a7a08",cyan:"a8ecff 62d3f5 2fb9e6 1583b0 0d5273",orange:"ffc58a ffa64f ff8a1f cf5f10 8a3a0c",pink:"ffc2df ff94c6 ff66ab d23a86 8a1f5c",mat:"b4e8a0 78cf72 45b04c 2a7d3c 17502e",
  blueprint:"a9beff 6f90f5 3c62e0 2440a8 152668",grape:"d9b5ff b97cf0 9a52dd 6e30ab 431b70",bone:"ffffff f8f1e0 f0e4c8 cdb88e 94805a",mint:"d5fff0 a8f3da 7fe6c0 3fbf9a 1f7f6a",gold:"f0d080 dcb04c c8962c 96691a 5e3f12",night:"9a96c8 6c66a2 4a4478 2e2a56 101116"};
for(const s of INKS)s.mix=MIX[s.id].split(" ").map(h=>"#"+h);
export const TEES=[["White","#ffffff"],["Black","#2a2630"],["Heather","#b4b8c2"],["Sand","#d8c6a0"],["Varsity red","#b3202c"],["Royal","#23449c"],["Forest","#1f4a33"],["Gold","#f0b92a"]].map(([name,color])=>({name,color}));
export const mixed=(id,k=2)=>ink(id).mix[k]||ink(id).color;
// can you see this ink on that tee?
export const reads=(a,b)=>{const q=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),[x,y]=[q(a),q(b)],l=v=>v[0]*.3+v[1]*.59+v[2]*.11;return Math.abs(l(x)-l(y))*1.6+Math.hypot(...x.map((v,i)=>v-y[i]))*.6>112;};
export const teeFor=(color,want)=>[want,0,1,2,3,4,5,6,7].find(i=>TEES[i]&&reads(color,TEES[i].color))??1;
export const HOT=3;   // what the design of the day adds to each tee
// a well-mixed number for a date, the same for everyone that day
export const daily=(d,salt=0)=>{let x=Math.imul(d+salt*7919,2654435761)>>>0;x=Math.imul(x^x>>>15,2246822519)>>>0;return(x^x>>>13)>>>0;};
export const PACKS=[{id:"sticker",name:"Sticker Pack",icon:0},{id:"poster",name:"Poster Tube",icon:1},{id:"cards",name:"Biz Cards",icon:2}];
export const pack=id=>PACKS.find(p=>p.id===id);

// stock: ink per tub at opening. every: seconds between clients
export const SHIFTS=[
  {name:"Soft Launch",time:90,goal:6,inks:3,every:9.5,patience:37,stock:240,at:"MON 9:02A",page:"HI CAN U DO A QUICK LOGO. SHOULD TAKE 5 MIN",news:"Three inks. Learn the press."},
  {name:"Word of Mouth",time:90,goal:8,inks:5,every:8,patience:34,stock:240,at:"TUE 11:40A",page:"LOVE IT. CAN THE LOGO BE BIGGER THO",news:"New: Safety Cone and Bubble Pink. A design critic found your number."},
  {name:"Rush Job",time:100,goal:9,inks:7,every:7.2,patience:34,stock:230,at:"WED 4:58P",page:"NEED IT BY 5. TODAY. SORRY. THX",news:"New: Cutting Mat and Blueprint. The shelf stops lighting up for you."},
  {name:"Final Final v7",time:100,goal:9,inks:9,every:7,patience:34,stock:220,at:"THU 6:15P",page:"PLS USE FINAL_FINAL_V7 NOT FINAL_V7_REAL",news:"New: Grape Soda and Bone White. Two-print tickets."},
  {name:"Festival Merch",time:105,goal:10,inks:11,every:6.4,patience:33,stock:220,at:"FRI 8:20P",page:"GATES OPEN AT 9. WHERE ARE THE SHIRTS",news:"New: Dead Mint and Gold Foil. Bigger tickets."},
  {name:"The Big Drop",time:110,goal:11,inks:12,every:5.9,patience:33,stock:220,at:"SAT 7:00P",page:"WHOLE CITY IS OUTSIDE. GO BIG.",news:"New: Midnight. The full shelf."},
  {name:"All-Nighter",time:Infinity,goal:0,inks:12,every:7,patience:30,stock:260,endless:true,at:"SUN 3:47A",page:"U UP? NEED 1 SMALL CHANGE",news:"No closing time. Three walkouts and you go to bed."}
];
export const HEAVY=10;             // how far past the green a logo can go: 2.5"
export const OWN=30;               // ink one run of your own tees uses
export const RUN=2;                // tees per run
export const STAGES=[0,.1,.4,.75,1];
export const RANKS=[[0,"Unknown"],[15,"Local"],[35,"Buzzing"],[60,"Everywhere"],[85,"Iconic"]];
export const rankOf=h=>RANKS.filter(r=>h>=r[0]).pop()[1];
export const price=(h,id="red")=>3+Math.floor(h/20)+ink(id).extra;
export const UPGRADES=[
  {id:"scale",name:"Snap to grid",cost:34,about:"The green zone is twice as wide."},
  {id:"shoes",name:"Fresh kicks",cost:48,about:"Move 28% faster."},
  {id:"counter",name:"Espresso machine",cost:60,about:"Clients wait 5 seconds longer."},
  {id:"lights",name:"Flash dryer",cost:75,about:"Your own tees print 40% faster."},
  {id:"pots",name:"Bigger rack",cost:95,about:"Drop up to 20 tees at closing, up from 12."},
  {id:"boombox",name:"Boombox",cost:110,about:"Good vibes. +$1 on every order."},
  {id:"gum",name:"Block the critic",cost:140,about:"He finds a new number, but it takes him longer."}
];
// one row each in clients.webp and faces.webp
export const REGULARS=[
  {name:"Gus",row:0,row:0,patience:5,likes:"Never in a hurry",tee:"#ffffff",voice:.68,hi:["Morning, legend.","Take your time.","Need tees for the run."],mad:["Tide's going out, man."],bye:["Beautiful. Thank you.","That's the one!"],gone:["Another day, maybe."]},
  {name:"Tess",row:1,row:1,patience:0,likes:"Tips extra for exact size",tee:"#fff0d4",voice:1.3,hi:["Exactly this size.","I brought a ruler.","I sent a spec sheet."],mad:["Hello? Studio?"],bye:["Pixel perfect.","To the quarter inch!"],gone:["Unprofessional."]},
  {name:"Dre",row:2,row:2,patience:-2,likes:"Tips extra when you go bigger",tee:"#2a2630",voice:.6,hi:["Bigger. Trust me.","Make it LOUD.","They gotta see it from the back."],mad:["Doors open soon!"],bye:["That's HUGE!","Now THAT's a logo."],gone:["I'll use clip art."]},
  {name:"Nia",row:3,row:3,patience:-5,likes:"In a rush. Always pays $3 more",tee:"#ffffff",voice:1.15,hi:["We launch in an hour.","ASAP. Yesterday.","Quick one!"],mad:["My meeting's NOW."],bye:["Shipped it!","You saved the launch."],gone:["Going with the intern."]},
  {name:"Rosa",row:4,row:4,patience:3,likes:"Brings pan dulce. The whole line calms down",tee:"#fff0d4",voice:1.5,hi:["Mijo, you're too skinny.","For the league, mijo.","I brought conchas!"],mad:["My bread is in the oven!"],bye:["Ay, que bonito!","Eat something, mijo."],gone:["Ay, no."]}
];
export const SLOTS=[[1428,480],[1560,622],[1452,786]];   // where clients stand
export const print=(id,w)=>({kind:"print",id,w});
export const goods=id=>({kind:"pack",id});
export const itemName=i=>i.kind==="pack"?pack(i.id).name:ink(i.id).name;
export const inch=n=>n%4?(n/4).toFixed(2):String(n/4);

export function makeTicket(level,n,rnd=Math.random){
  if(level===0&&n<3)return [[print("red",28),goods("sticker")],[goods("cards")],[print("cyan",16)]][n].map(x=>({...x}));
  const S=SHIFTS[level], open=INKS.slice(0,S.inks), any=l=>l[Math.floor(rnd()*l.length)];
  const tier=S.endless?Math.min(5,2+Math.floor(n/8)):level;
  const quick=n%4===1;
  const w=()=>tier<2?any([16,28]):any([12,20,28,38]);
  const main=n%3===0&&level>0?open[Math.max(0,open.length-1-Math.floor(rnd()*2))]:any(open);
  const out=quick?[goods(any(PACKS).id)]:[print(main.id,w())];
  if(!quick&&(n%3!==0||tier>=2))out.push(goods(any(PACKS).id));
  if(tier>=3&&!quick&&n%(tier===3?6:3)===0)out.push(print(any(open.filter(s=>s.id!==main.id)).id,w()));
  if(tier>=4&&n%2===0){const left=PACKS.filter(p=>!out.some(i=>i.id===p.id));if(left.length)out.push(goods(any(left).id));}
  return out;
}
