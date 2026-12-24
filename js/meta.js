// What lives outside a single day: the store, the daily challenges, the streak, and the studio's colorway.
import {PRINTS} from "./prints.js";
import {daily} from "./rules.js";
export const STARTERS=[0,1,3,4,6,7,21,24,26,33,37,39,41,44];
export const PACKSETS=[
  {id:"court",name:"Court pack",cost:80,art:[9,17,18,22,23,29,20]},{id:"street",name:"Street pack",cost:120,art:[5,14,28,25,13,15,10]},{id:"classic",name:"Classic pack",cost:160,art:[2,8,12,16,19,11,30]},
  {id:"crown",name:"Crown pack",cost:200,art:[27,31,32,34,35,36,38]},{id:"bruisers",name:"Bruisers pack",cost:280,art:[40,42,43,45,46,47,48]}];
// garments, in the order they sit in garb.webp and flat.webp. extra: what each one adds to the price
export const CUTS=[{id:"tee",name:"Tee",cost:0,extra:0},{id:"ringer",name:"Ringer",cost:100,extra:1},{id:"long",name:"Long sleeve",cost:180,extra:2},{id:"jersey",name:"Jersey",cost:280,extra:3},{id:"hoodie",name:"Hoodie",cost:400,extra:5}];
export const WAYS=[{id:"red",name:"Varsity red",hex:"#d3202c",cost:0},{id:"royal",name:"Royal",hex:"#2450d8",cost:150},{id:"purple",name:"Purple",hex:"#7a2fd0",cost:150},{id:"forest",name:"Forest",hex:"#1c8248",cost:150},{id:"teal",name:"Teal",hex:"#0f8590",cost:150},{id:"gold",name:"Gold",hex:"#e6a81c",cost:150,tx:"#101116"},{id:"blackout",name:"Blackout",hex:"#747b8c",cost:300}];
export const OWNED=()=>({packs:{},cuts:{tee:true},ways:{red:true},way:"red",art:[]});
export const designs=o=>[...new Set([...STARTERS,...PACKSETS.filter(p=>o.packs[p.id]).flatMap(p=>p.art),...o.art])].sort((a,b)=>a-b);
export const lockedDesigns=o=>{const h=new Set(designs(o));return PRINTS.map((_,i)=>i).filter(i=>!h.has(i));};
export const packOf=n=>PACKSETS.find(p=>p.art.includes(n));

export const PAY={Gold:60,Silver:35,Bronze:20};
export const today=(t=Date.now())=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/864e5);
// three challenges a day, one from each list, the same for everyone on that date
const C={
  ship:["Ship 12 orders",12],exact:["Nail 4 exact sizes",4],tips:["Earn $100 in tips",100],run:["Ship 5 in a row",5],
  fold:["Fold 8 of your own tees",8],sell:["Sell 10 tees in the drop",10],hot:["Sell 4 tees with the hot design",4],colors:["Load 4 different colors",4],
  clean:["Finish a day with no walkouts",1],big:["Go bigger 4 times, uncaught",4],days:["Finish 2 days",2]};
const LISTS=[["ship","tips","exact","run"],["fold","sell","colors","hot"],["clean","days","big"]];
export const REWARD=[25,30,40],SWEEP=50;
export const challenge=id=>({id,text:C[id][0],need:C[id][1]});
export const pickDay=(d,open)=>({d,ids:LISTS.map((l,i)=>{const q=i===2&&open<1?l.slice(0,1):l;return q[daily(d,i+1)%q.length];}),n:[0,0,0],seen:[]});
export const streakPay=n=>10*Math.min(7,n);

export const shade=(h,k)=>"#"+[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16);return Math.round(k<0?v*(1+k):v+(255-v)*k).toString(16).padStart(2,"0");}).join("");
export const brand={hex:"#d3202c"};
// repaint the studio's varsity red. skip: boxes that must keep their color, such as the ink tubs
export function repaint(im,hex,skip=[]){
  const v=document.createElement("canvas"),w=v.width=im.naturalWidth||im.width,h=v.height=im.naturalHeight||im.height,q=v.getContext("2d",{willReadFrequently:true});q.drawImage(im,0,0);if(hex===WAYS[0].hex)return v;
  const I=q.getImageData(0,0,w,h),d=I.data,t=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const r=d[i],g=d[i+1],b=d[i+2];if(!d[i+3]||r<46||r-g<r*.5||b>r*.46||g>r*.31||skip.some(s=>x>=s[0]&&x<s[2]&&y>=s[1]&&y<s[3]))continue;
    const k=r/205,a=Math.min(1,k),e=Math.max(0,k-1)*.8;for(let c=0;c<3;c++)d[i+c]=Math.min(255,t[c]*a+(255-t[c]*a)*e);}
  q.putImageData(I,0,0);return v;
}
