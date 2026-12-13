// Boot, loop, and deterministic screenshot poses (?shot=cover|bite|log|shop).
import { newGame } from "./state.js";
import { render } from "./render.js";
import { press, release, key } from "./input.js";
import { FISH } from "./fish.js";
const canvas=document.getElementById("game"), ctx=canvas.getContext("2d");
let g=newGame();
const shot=new URLSearchParams(location.search).get("shot");
function seedLog(){
  g.log=[
    {name:"Bell Sturgeon",kg:11.4,value:74,color:"#7f8c9b",shape:"sturgeon",spot:"The Deep Bell",time:"dawn"},
    {name:"Reed Bass",kg:2.8,value:24,color:"#7fb069",shape:"bass",spot:"Reed Bend",time:"day"},
    {name:"Paper Koi",kg:1.6,value:41,color:"#f4f1de",shape:"koi",spot:"Reed Bend",time:"day"},
    {name:"Moon Carp",kg:2.4,value:15,color:"#cdbfe0",shape:"carp",spot:"Lantern Dock",time:"night"},
    {name:"Ember Perch",kg:0.9,value:8,color:"#e07a3f",shape:"perch",spot:"Lantern Dock",time:"day"},
  ];
  g.earnedToday=162; g.coins=197; g.quest.done=3; g.casts=14; g.gear=["rod2"]; g.bait=3;
}
if(shot==="cover"){ seedLog(); g.spot=2; g.hour=19.6; g.phase="reeling"; g.fish=FISH.find(f=>f.id==="sturgeon");
  g.fishKg=11.4; g.tension=0.68; g.progress=0.57; g.surge=1; g.holding=true; g.bobber={x:726,y:438};
  g.message="It surges! Ease off or the line snaps!"; }
else if(shot==="bite"){ seedLog(); g.spot=1; g.hour=7.4; g.phase="bite"; g.bobber={x:920,y:492};
  g.message="!!! BITE — CLICK NOW !!!"; }
else if(shot==="log"){ seedLog(); g.hour=20.2; g.screen="log"; }
else if(shot==="shop"){ seedLog(); g.hour=16.8; g.screen="shop"; }
function pos(ev){ const r=canvas.getBoundingClientRect();
  return {x:(ev.clientX-r.left)*1280/r.width, y:(ev.clientY-r.top)*760/r.height}; }
canvas.addEventListener("mousedown",ev=>{ const p=pos(ev); press(g,p.x,p.y); });
addEventListener("mouseup",()=>release(g));
addEventListener("keydown",ev=>{ if(!ev.repeat) key(g,ev.key,true); if(ev.key===" ") ev.preventDefault(); });
addEventListener("keyup",ev=>key(g,ev.key,false));
let last=performance.now();
import { update } from "./state.js";
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  if(!shot) update(g,dt);
  render(ctx,g,now/1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.lanternTide={get game(){return g;}};
