// Game state machine: idle -> casting -> waiting -> bite -> reeling -> caught.
import { SPOTS, GEAR, pickFish, timeName } from "./fish.js";
export function mulberry(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export function newGame(seed=20261213){
  return { seed, rng:mulberry(seed), screen:"pond", phase:"idle", spot:0, hour:6.2, day:1,
    coins:35, gear:[], bait:0, log:[], earnedToday:0, casts:0,
    power:0, powerDir:1, bobber:{x:760,y:430}, waitT:0, biteT:0, fish:null, fishKg:0,
    tension:0, progress:0, surge:0, surgeT:0, holding:false, message:"Click CAST, then click again to lock the power. Far casts reach deeper fish.",
    splash:[], lastCatch:null, quest:{text:"Catch 3 fish today",need:3,done:0,reward:40} };
}
export const spotOf=g=>SPOTS[g.spot];
export function startCast(g){ if(g.phase==="idle"){ g.phase="casting"; g.power=0; g.powerDir=1; g.message="Click again to lock cast power — the gold zone is deep water."; } }
export function lockCast(g){
  if(g.phase!=="casting") return;
  g.casts++; const depth=g.power;
  g.bobber={x:520+depth*560, y:415+depth*95};
  g.phase="waiting"; g.waitT=1.2+g.rng()*3.2*(g.bait>0?0.5:1);
  if(g.bait>0) g.bait--;
  g.fish=pickFish(spotOf(g).id,g.hour,depth,g.rng,g.gear);
  g.message="Bobber out… watch it. Click the instant it plunges!";
  splash(g,g.bobber.x,g.bobber.y,10);
}
export function splash(g,x,y,n){ for(let i=0;i<n;i++) g.splash.push({x,y,vx:(g.rng()-0.5)*5,vy:-g.rng()*4-1,t:0}); }
export function hook(g){
  if(g.phase==="bite"){ g.phase="reeling"; g.tension=0.35; g.progress=g.gear.includes("net")?0.25:0.08;
    g.fishKg=+(g.fish.kg[0]+g.rng()*(g.fish.kg[1]-g.fish.kg[0])).toFixed(1);
    g.message="HOOKED! Hold mouse/SPACE to reel, release when tension hits red — it surges!"; splash(g,g.bobber.x,g.bobber.y,22); }
  else if(g.phase==="waiting"){ g.phase="idle"; g.message="Too soon — you yanked the bait away. Cast again."; advanceTime(g); }
}
export function update(g,dt){
  for(const s of g.splash){ s.t+=dt; s.x+=s.vx; s.y+=s.vy; s.vy+=0.22; }
  g.splash=g.splash.filter(s=>s.t<0.8);
  if(g.phase==="casting"){ g.power+=g.powerDir*dt*0.85; if(g.power>1){g.power=1;g.powerDir=-1;} if(g.power<0){g.power=0;g.powerDir=1;} }
  if(g.phase==="waiting"){ g.waitT-=dt; if(g.waitT<=0){ g.phase="bite"; g.biteT=0.85; g.message="!!! BITE — CLICK NOW !!!"; splash(g,g.bobber.x,g.bobber.y,16); } }
  if(g.phase==="bite"){ g.biteT-=dt; if(g.biteT<=0){ g.phase="idle"; g.message="It slipped the hook… The ripples fade. Cast again."; advanceTime(g); } }
  if(g.phase==="reeling"){
    g.surgeT-=dt;
    if(g.surgeT<=0){ g.surge=g.rng()<0.45?1:0; g.surgeT=0.9+g.rng()*1.1; if(g.surge) g.message="It surges! Ease off or the line snaps!"; }
    const rod=g.gear.includes("rod2")?1.3:1;
    if(g.holding){ g.progress+=dt*0.16*rod/(0.6+g.fish.strength*0.55); g.tension+=dt*(0.34+g.fish.strength*0.22)*(g.surge?1.9:1); }
    else { g.tension-=dt*0.5; g.progress-=dt*0.02*(g.surge?2.2:1); }
    g.tension=Math.max(0,g.tension); g.progress=Math.max(0,Math.min(1,g.progress));
    g.bobber.x=520+(1-g.progress)*480; g.bobber.y=430+Math.sin(performance.now()/90)*7;
    if(g.tension>=1){ g.phase="idle"; g.message="SNAP! The line broke. "+g.fish.name+" keeps the bait as a trophy."; splash(g,g.bobber.x,g.bobber.y,26); advanceTime(g); }
    else if(g.progress>=1) landFish(g);
  }
}
export function landFish(g){
  const value=Math.round(g.fish.price*(0.6+g.fishKg/g.fish.kg[1]));
  g.lastCatch={name:g.fish.name,kg:g.fishKg,value,color:g.fish.color,shape:g.fish.shape,spot:spotOf(g).name,time:timeName(g.hour)};
  g.log.unshift(g.lastCatch); g.coins+=value; g.earnedToday+=value; g.quest.done++;
  if(g.quest.done===g.quest.need){ g.coins+=g.quest.reward; g.message=`Quest complete! +${g.quest.reward} coins. `; } else g.message="";
  g.message+=`Caught ${g.fish.name} — ${g.fishKg} kg, worth ${value} coins!`;
  g.phase="caught"; splash(g,430,430,30); advanceTime(g);
}
export function advanceTime(g){
  g.hour+=0.55;
  if(g.hour>=22){ g.hour=6; g.day++; g.earnedToday=0; g.quest={text:"Catch 3 fish today",need:3,done:0,reward:40};
    g.message="A new dawn over Lantern Tide. The log keeps yesterday's worth."; }
}
export function buyGear(g,i){
  const item=GEAR[i]; if(!item||g.coins<item.price) return false;
  if(item.id==="bait"){ g.coins-=item.price; g.bait+=5; return true; }
  if(g.gear.includes(item.id)) return false;
  g.coins-=item.price; g.gear.push(item.id); return true;
}
