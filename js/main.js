import {G,boot,step,draw} from "./game.js";
import {ui,menus,wire,fit} from "./ui.js";
import {audio} from "./audio.js";
const $=s=>document.querySelector(s);
await Promise.all([boot($("#world"),$("#bench")),document.fonts.load('20px Retro'),document.fonts.load('bold 20px Retro'),document.fonts.load('bold 20px Big')]);
wire();ui.mode();fit();G.world.snap();menus.home();audio.play("calm");$("#boot").remove();window.G=G;
let last=performance.now(),save=0;
(function loop(now){
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(!window.HOLD){step(dt);draw(dt);ui.frame(dt);if((save+=dt)>4){save=0;if(G.screen==="play"||G.screen==="press")G.persist();}}
  requestAnimationFrame(loop);
})(last);
