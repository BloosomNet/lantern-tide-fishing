// Mouse + keyboard: cast, hook, hold-to-reel, spots, log/shop.
import { startCast, lockCast, hook, buyGear } from "./state.js";
const inBox=(x,y,bx,by,w,h)=>x>=bx&&x<=bx+w&&y>=by&&y<=by+h;
export function press(g,x,y){
  if(g.screen!=="pond"){
    if(inBox(x,y,540,612,200,52)) g.screen="pond";
    else if(g.screen==="shop") for(let i=0;i<4;i++) if(inBox(x,y,280,222+i*92,720,76)) buyGear(g,i);
    return;
  }
  if(inBox(x,y,1050,74,196,50)){ g.screen="log"; return; }
  if(inBox(x,y,1050,136,196,50)){ g.screen="shop"; return; }
  for(let i=0;i<3;i++) if(inBox(x,y,36+i*238,74,224,58)&&g.phase==="idle"){ g.spot=i; return; }
  if(g.phase==="reeling"){ g.holding=true; return; }
  act(g);
}
export function release(g){ g.holding=false; }
export function act(g){
  if(g.phase==="idle"||g.phase==="caught"){ g.phase="idle"; startCast(g); }
  else if(g.phase==="casting") lockCast(g);
  else if(g.phase==="waiting"||g.phase==="bite") hook(g);
}
export function key(g,k,down){
  if(k===" "){ if(down){ if(g.phase==="reeling") g.holding=true; else act(g); } else g.holding=false; }
  if(down&&k>="1"&&k<="3"&&g.phase==="idle"&&g.screen==="pond") g.spot=Number(k)-1;
  if(down&&(k==="l"||k==="L")) g.screen=g.screen==="log"?"pond":"log";
  if(down&&(k==="s"||k==="S")) g.screen=g.screen==="shop"?"pond":"shop";
  if(down&&k==="Escape") g.screen="pond";
}
