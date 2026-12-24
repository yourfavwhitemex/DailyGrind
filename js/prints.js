// What gets printed: 40 Retrokings marks and 9 Bruisers graphics, one 274 x 160 cell each in marks.webp.
// Pure red in the art takes the ink on the ticket; black and white stay. Every size is re-pixeled, so it never blurs.
const CW=274,CH=160,COLS=7;
export const PRINTS=("retro_block retro_script triangle box_flip crown_shield street_tag pennant hexagon shadow_block hoop_banner strike_first heart_kings split_bar skyline spike ribbon_kings torn_serif sunset_ball hands_up incline speed_block "
  +"varsity_script rks_sports hoop_star parks_and_rec drip_script globe strike_seal wild_style rk_wedge worldwide_ring crown_script race_flag arch tail_fin old_english eagle_seal big_crown crossbones streetball "
  +"bruisers_23rd bruisers_drip bruisers_ko bruisers_chain bruisers_pennant bruisers_ink bruisers_air_strike bruisers_shield bruisers_stars").split(" ");
// "bruisers_23rd" to "Bruisers 23rd"
export const pretty=n=>PRINTS[n].split("_").map(w=>/^(rks?|ko)$/.test(w)?w.toUpperCase():w==="and"?w:w[0].toUpperCase()+w.slice(1)).join(" ");
let bag=[];
export function nextPrint(){ // a shuffled deck: no repeats until all of them have been out
  if(!bag.length){bag=PRINTS.map((_,i)=>i);for(let i=bag.length;i--;){const j=Math.random()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]];}}
  return bag.pop();
}
const cells=new Map(),made=new Map();
function cell(im,n){ // one byte a pixel: 0 clear, 1 ink, 2 black, 3 white
  let o=cells.get(n);if(o)return o;
  const v=document.createElement("canvas");v.width=CW;v.height=CH;const q=v.getContext("2d",{willReadFrequently:true});q.drawImage(im,n%COLS*CW,(n/COLS|0)*CH,CW,CH,0,0,CW,CH);
  const d=q.getImageData(0,0,CW,CH).data;o=new Uint8Array(CW*CH);for(let i=0,j=0;i<o.length;i++,j+=4)o[i]=d[j+3]<128?0:d[j]>128?(d[j+1]>128?3:1):2;
  cells.set(n,o);return o;
}
export function render(im,n,color,w,h=Math.round(w*CH/CW),v=document.createElement("canvas")){
  const s=cell(im,n%PRINTS.length),K=w>CW?1:3,T=K*K*.42,c=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));v.width=w=Math.max(1,w);v.height=h=Math.max(1,h);const q=v.getContext("2d"),I=q.createImageData(w,h),d=I.data;
  const X=new Int32Array(w*K),Y=new Int32Array(h*K);for(let i=0;i<X.length;i++)X[i]=(i+.5)/X.length*CW;for(let i=0;i<Y.length;i++)Y[i]=((i+.5)/Y.length*CH|0)*CW;
  for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j+=4){let a=0,b=0,e=0;for(let m=0;m<K;m++)for(let k=0;k<K;k++){const p=s[Y[y*K+m]+X[x*K+k]];if(p===1)a++;else if(p===2)b++;else if(p===3)e++;}
    if(a+b+e<T)continue;const f=a>=b&&a>=e?c:b>=e?[16,17,22]:[255,255,255];d[j]=f[0];d[j+1]=f[1];d[j+2]=f[2];d[j+3]=255;}
  q.putImageData(I,0,0);return v;
}
export function small(im,n,color,w){ // kept, for the tees in the room
  w=Math.max(16,Math.round(w/8)*8);const k=n+color+w;let v=made.get(k);if(!v){if(made.size>80)made.clear();made.set(k,v=render(im,n,color,w));}return v;
}
