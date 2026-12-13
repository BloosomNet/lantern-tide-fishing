// Screens: pond (cast/bite/reel), catch log, and gear shop.
import { SPOTS, GEAR, timeName } from "./fish.js";
import { scene, drawFish } from "./art.js";
export function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
export function text(ctx,s,x,y,size=20,color="#fff",align="left",weight="700"){ctx.fillStyle=color;ctx.font=`${weight} ${size}px Georgia,serif`;ctx.textAlign=align;ctx.fillText(s,x,y);}
function topBar(ctx,g){
  ctx.fillStyle="rgba(6,24,34,.82)"; ctx.fillRect(0,0,1280,56);
  text(ctx,"LANTERN TIDE",22,38,25,"#ffd166");
  const hh=Math.floor(g.hour), mm=Math.floor((g.hour-hh)*60);
  text(ctx,`Day ${g.day} · ${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")} (${timeName(g.hour)})`,250,38,20,"#dff3ff");
  text(ctx,`● ${g.coins} coins`,540,38,20,"#ffd166");
  text(ctx,`Catch: ${g.log.length} fish · today +${g.earnedToday}`,700,38,20,"#a8dadc");
  text(ctx,`Quest: ${g.quest.text} ${Math.min(g.quest.done,g.quest.need)}/${g.quest.need}`,1010,38,17,"#f4f1de");
}
export function render(ctx,g,t){
  scene(ctx,g,t); topBar(ctx,g);
  if(g.screen==="log") return logScreen(ctx,g);
  if(g.screen==="shop") return shopScreen(ctx,g);
  pond(ctx,g,t);
}
function pond(ctx,g,t){
  // spot signs
  SPOTS.forEach((s,i)=>{ const x=36+i*238;
    rr(ctx,x,74,224,58,12); ctx.fillStyle=g.spot===i?"rgba(198,93,59,.92)":"rgba(6,24,34,.72)"; ctx.fill();
    ctx.strokeStyle=g.spot===i?"#ffd166":"#5a7d8c"; ctx.lineWidth=2; ctx.stroke();
    text(ctx,`${i+1} · ${s.name}`,x+112,100,19,"#fff","center","900");
    text(ctx,s.desc,x+112,122,12.5,"#dff3ff","center","600"); });
  // log / shop buttons
  for(const [label,x] of [["📖 Catch Log",1050],["🛒 Gear Shop",1050]]){
    const y=label.includes("Log")?74:136;
    rr(ctx,x,y,196,50,12); ctx.fillStyle="rgba(6,24,34,.8)"; ctx.fill(); ctx.strokeStyle="#ffd166"; ctx.stroke();
    text(ctx,label,x+98,y+33,19,"#fff","center","800");
  }
  // fish shadows while waiting
  if(g.phase==="waiting"||g.phase==="bite"){
    ctx.fillStyle="rgba(4,26,38,.55)";
    for(let i=0;i<3;i++){ const x=g.bobber.x-90+i*80+Math.sin(t*1.4+i*2)*26, y=g.bobber.y+44+i*26;
      ctx.beginPath(); ctx.ellipse(x,y,44,13,0,0,7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x-42,y); ctx.lineTo(x-64,y-12); ctx.lineTo(x-64,y+12); ctx.fill(); }
  }
  if(g.phase!=="idle"&&g.phase!=="casting"){
    const plunge=g.phase==="bite"?16:Math.sin(t*4)*4;
    ctx.fillStyle="#e63946"; ctx.beginPath(); ctx.arc(g.bobber.x,g.bobber.y+plunge,11,0,7); ctx.fill();
    ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(g.bobber.x,g.bobber.y+plunge-5,6,0,7); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.6)"; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(g.bobber.x,g.bobber.y+8,30+Math.sin(t*3)*7,8,0,0,7); ctx.stroke();
    if(g.phase==="bite") text(ctx,"!!!",g.bobber.x,g.bobber.y-52,54,"#ffd166","center","900");
  }
  if(g.phase==="reeling"&&g.fish){
    drawFish(ctx,g.fish,g.bobber.x+70,g.bobber.y+34,0.9+g.fish.strength*0.35,t,-1);
    // tension + progress meters
    rr(ctx,390,150,500,30,12); ctx.fillStyle="rgba(6,24,34,.85)"; ctx.fill();
    const grad=ctx.createLinearGradient(390,0,890,0); grad.addColorStop(0,"#7fb069"); grad.addColorStop(0.65,"#ffd166"); grad.addColorStop(1,"#e63946");
    rr(ctx,394,154,492*Math.min(1,g.tension),22,9); ctx.fillStyle=grad; ctx.fill();
    text(ctx,g.surge?"LINE TENSION — IT SURGES!":"LINE TENSION",640,142,19,g.surge?"#ff8fa3":"#fff","center","900");
    rr(ctx,390,196,500,24,11); ctx.fillStyle="rgba(6,24,34,.85)"; ctx.fill();
    rr(ctx,394,200,492*g.progress,16,8); ctx.fillStyle="#4cc9f0"; ctx.fill();
    text(ctx,`Reeling in ${g.fish.name} (${g.fishKg} kg) — ${Math.round(g.progress*100)}%`,640,242,19,"#dff3ff","center","800");
  }
  if(g.phase==="casting"){
    rr(ctx,390,620,500,34,14); ctx.fillStyle="rgba(6,24,34,.88)"; ctx.fill();
    rr(ctx,700,624,186,26,10); ctx.fillStyle="rgba(255,209,102,.45)"; ctx.fill();
    rr(ctx,394,624,492*g.power,26,11); ctx.fillStyle="#ffd166"; ctx.fill();
    text(ctx,"CAST POWER — click in the gold for deep water",640,606,20,"#fff","center","900");
  }
  if(g.phase==="caught"&&g.lastCatch){
    rr(ctx,390,120,500,250,22); ctx.fillStyle="rgba(6,24,34,.92)"; ctx.fill(); ctx.strokeStyle="#ffd166"; ctx.lineWidth=3; ctx.stroke();
    text(ctx,"🎣 CAUGHT!",640,172,38,"#ffd166","center","900");
    drawFish(ctx,g.lastCatch,640,238,1.25,t);
    text(ctx,`${g.lastCatch.name} — ${g.lastCatch.kg} kg · +${g.lastCatch.value} coins`,640,318,23,"#fff","center","900");
    text(ctx,`Logged. Day's catch is worth ${g.earnedToday} coins so far. Click to cast again.`,640,348,16,"#a8dadc","center","600");
  }
  for(const s of g.splash){ ctx.fillStyle="rgba(220,245,255,.9)"; ctx.beginPath(); ctx.arc(s.x,s.y,3.4,0,7); ctx.fill(); }
  // bottom message + cast button
  rr(ctx,36,676,900,62,16); ctx.fillStyle="rgba(6,24,34,.85)"; ctx.fill();
  text(ctx,g.message,58,714,19,"#f4f1de","left","600");
  rr(ctx,968,664,276,76,18); ctx.fillStyle=g.phase==="idle"||g.phase==="caught"?"#c65d3b":"#33566b"; ctx.fill();
  ctx.strokeStyle="#ffd166"; ctx.lineWidth=3; ctx.stroke();
  const label={idle:"🎣 CAST",casting:"LOCK POWER!",waiting:"…wait…",bite:"HOOK IT!",reeling:g.holding?"REELING…":"HOLD TO REEL",caught:"CAST AGAIN"}[g.phase];
  text(ctx,label,1106,712,27,"#fff","center","900");
  text(ctx,`Gear: ${g.gear.length?g.gear.join(", "):"basic rod"}${g.bait?` · glow bait ×${g.bait}`:""} · casts ${g.casts}`,58,662,16,"#dff3ff");
}
function panel(ctx,title,sub){
  rr(ctx,190,86,900,600,24); ctx.fillStyle="rgba(6,24,34,.94)"; ctx.fill(); ctx.strokeStyle="#ffd166"; ctx.lineWidth=3; ctx.stroke();
  text(ctx,title,640,148,40,"#ffd166","center","900");
  text(ctx,sub,640,184,19,"#dff3ff","center","600");
  rr(ctx,540,612,200,52,14); ctx.fillStyle="#c65d3b"; ctx.fill();
  text(ctx,"← Back to pond",640,646,20,"#fff","center","900");
}
function logScreen(ctx,g){
  panel(ctx,"📖 CATCH LOG",`Day ${g.day} at Lantern Tide — ${g.log.length} fish caught · earned today ${g.earnedToday} coins · purse ${g.coins}`);
  if(!g.log.length) text(ctx,"No fish yet. The lanterns are lit and the water is waiting…",640,300,22,"#a8dadc","center","600");
  g.log.slice(0,7).forEach((c,i)=>{ const y=232+i*52;
    drawFish(ctx,c,300,y-8,0.55,0);
    text(ctx,`${c.name}`,390,y,21,"#fff","left","900");
    text(ctx,`${c.kg} kg · ${c.spot} · ${c.time}`,640,y,18,"#a8dadc","left","600");
    text(ctx,`+${c.value} coins`,1010,y,20,"#ffd166","right","900"); });
  const total=g.log.reduce((s,c)=>s+c.value,0);
  text(ctx,`All-time catch value: ${total} coins · Quest: ${g.quest.text} ${Math.min(g.quest.done,g.quest.need)}/${g.quest.need} (+${g.quest.reward})`,640,592,19,"#f4f1de","center","700");
}
function shopScreen(ctx,g){
  panel(ctx,"🛒 GEAR SHOP",`Purse: ${g.coins} coins — gear changes the cast, the bite, and the fight`);
  GEAR.forEach((item,i)=>{ const y=222+i*92, owned=item.id!=="bait"&&g.gear.includes(item.id);
    rr(ctx,280,y,720,76,16); ctx.fillStyle=owned?"rgba(45,106,79,.85)":"rgba(20,50,70,.9)"; ctx.fill();
    ctx.strokeStyle=g.coins>=item.price&&!owned?"#ffd166":"#5a7d8c"; ctx.lineWidth=2; ctx.stroke();
    text(ctx,item.name,312,y+34,23,"#fff","left","900");
    text(ctx,item.desc,312,y+60,16,"#a8dadc","left","600");
    text(ctx,owned?"OWNED":`${item.price} coins`,968,y+46,21,owned?"#8fd9a8":"#ffd166","right","900"); });
}
