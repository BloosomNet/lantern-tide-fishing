// Procedural scenery and fish, tinted by time of day (no assets).
const SKIES={dawn:["#2e4a6b","#e8906f","#f7d08a"],day:["#3a7ca5","#9fd3e8","#e8f6ff"],dusk:["#3b2d5c","#c65d3b","#f2c14e"],night:["#0d1b2e","#1d3557","#a8dadc"]};
export function scene(ctx,g,t){
  const phase=g.hour<6||g.hour>=19?"night":g.hour<9?"dawn":g.hour<17?"day":"dusk";
  const [top,mid,glow]=SKIES[phase];
  const sky=ctx.createLinearGradient(0,0,0,430); sky.addColorStop(0,top); sky.addColorStop(1,mid);
  ctx.fillStyle=sky; ctx.fillRect(0,0,1280,430);
  ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(phase==="night"?1080:1020,phase==="night"?96:150,phase==="night"?34:52,0,7); ctx.fill();
  if(phase==="night") for(let i=0;i<70;i++){ ctx.fillStyle=`rgba(255,255,255,${0.35+(i%5)*0.12})`; ctx.fillRect((i*173)%1280,(i*97)%300,2.4,2.4); }
  ctx.fillStyle="rgba(20,40,50,.75)";
  for(let i=0;i<6;i++){ const x=i*240-60,h=150+((i*61)%90);
    ctx.beginPath(); ctx.moveTo(x,430); ctx.lineTo(x+110,430-h); ctx.lineTo(x+230,430); ctx.fill(); }
  const water=ctx.createLinearGradient(0,430,0,760);
  water.addColorStop(0,phase==="night"?"#123a52":"#2a7f9e"); water.addColorStop(1,phase==="night"?"#081c2c":"#14506e");
  ctx.fillStyle=water; ctx.fillRect(0,430,1280,330);
  ctx.strokeStyle="rgba(255,255,255,.28)"; ctx.lineWidth=2;
  for(let i=0;i<26;i++){ const y=452+i*12,x=((i*211+t*36)%1400)-60;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+34,y-5,x+72,y); ctx.stroke(); }
  // reeds at the edges, denser at Reed Bend
  ctx.strokeStyle="#2d6a4f"; ctx.lineWidth=5;
  const reeds=g.spot===1?46:18;
  for(let i=0;i<reeds;i++){ const x=1160+(i*37)%120, h=90+(i*53)%110;
    ctx.beginPath(); ctx.moveTo(x,560); ctx.quadraticCurveTo(x+Math.sin(t+i)*9,560-h*0.6,x+Math.sin(t*1.3+i)*14,560-h); ctx.stroke(); }
  // dock + lanterns
  ctx.fillStyle="#5b3a29"; ctx.fillRect(0,500,430,22);
  for(let i=0;i<7;i++) ctx.fillRect(18+i*62,500,12,120);
  ctx.strokeStyle="rgba(0,0,0,.25)"; for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(i*62,500);ctx.lineTo(i*62,522);ctx.stroke();}
  for(const lx of [70,250,405]){
    ctx.strokeStyle="#3a2418"; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(lx,500); ctx.lineTo(lx,392); ctx.stroke();
    ctx.fillStyle="#ffd166"; ctx.beginPath(); ctx.arc(lx,378,17,0,7); ctx.fill();
    ctx.fillStyle="rgba(255,209,102,.22)"; ctx.beginPath(); ctx.arc(lx,378,42,0,7); ctx.fill();
    ctx.fillStyle="rgba(255,209,102,.35)"; ctx.fillRect(lx-9,540,18,120);
  }
  angler(ctx,t,g);
}
function angler(ctx,t,g){
  const x=340,y=500, lean=g.phase==="reeling"?-14:g.phase==="casting"?10:0;
  ctx.save(); ctx.translate(x,y);
  ctx.strokeStyle="#26324a"; ctx.lineWidth=13; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(0,-62); ctx.lineTo(-16,0); ctx.moveTo(0,-62); ctx.lineTo(22,0); ctx.stroke();
  ctx.fillStyle="#c65d3b"; ctx.beginPath(); ctx.moveTo(-24,-150+lean*0.2); ctx.quadraticCurveTo(0,-168,26,-148); ctx.lineTo(16,-58); ctx.lineTo(-16,-58); ctx.fill();
  ctx.fillStyle="#e8b48c"; ctx.beginPath(); ctx.arc(4+lean*0.4,-176,24,0,7); ctx.fill();
  ctx.fillStyle="#f2c14e"; ctx.beginPath(); ctx.ellipse(4+lean*0.4,-194,40,10,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(4+lean*0.4,-198,22,Math.PI,0); ctx.fill();
  ctx.strokeStyle="#e8b48c"; ctx.lineWidth=10;
  ctx.beginPath(); ctx.moveTo(10,-132); ctx.lineTo(58+lean,-104); ctx.stroke();
  ctx.restore();
  // rod + line
  const tip={x:470+lean,y:318};
  ctx.strokeStyle="#7a4a21"; ctx.lineWidth=6; ctx.beginPath();
  ctx.moveTo(388,398); ctx.quadraticCurveTo(440,340,tip.x,tip.y); ctx.stroke();
  if(g.phase!=="idle"&&g.phase!=="casting"){
    ctx.strokeStyle="rgba(255,255,255,.9)"; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(tip.x,tip.y);
    ctx.quadraticCurveTo((tip.x+g.bobber.x)/2,Math.min(tip.y,g.bobber.y)-30+(g.phase==="reeling"?26:70),g.bobber.x,g.bobber.y); ctx.stroke();
  }
  return tip;
}
export function drawFish(ctx,fish,x,y,s,t,flip=1){
  ctx.save(); ctx.translate(x,y+Math.sin(t*3)*3); ctx.scale(s*flip,s);
  ctx.fillStyle=fish.color;
  const long=fish.shape==="pike"||fish.shape==="eel"||fish.shape==="sturgeon"||fish.shape==="leviathan";
  ctx.beginPath(); ctx.ellipse(0,0,long?74:52,long?20:30,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-(long?70:48),0); ctx.lineTo(-(long?104:80),-26); ctx.lineTo(-(long?104:80),26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6,-24); ctx.lineTo(16,-44); ctx.lineTo(28,-20); ctx.closePath(); ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(8,10,long?52:36,12,0,0,7); ctx.fill();
  if(fish.shape==="koi"||fish.shape==="carp"){ ctx.fillStyle="#e76f51"; ctx.beginPath(); ctx.arc(-14,-6,13,0,7); ctx.arc(22,8,9,0,7); ctx.fill(); }
  if(fish.shape==="perch"||fish.shape==="bass"){ ctx.fillStyle="rgba(0,0,0,.3)"; for(const sx of [-24,-4,16]) ctx.fillRect(sx,-26,8,52); }
  if(fish.shape==="catfish"){ ctx.strokeStyle=fish.color; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(48,6); ctx.quadraticCurveTo(76,16,92,4); ctx.moveTo(48,-2); ctx.quadraticCurveTo(74,-12,90,-22); ctx.stroke(); }
  ctx.fillStyle="#10222e"; ctx.beginPath(); ctx.arc(long?52:34,-7,6,0,7); ctx.fill();
  ctx.strokeStyle="#10222e"; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(long?62:44,6,9,0.2,2.4); ctx.stroke();
  ctx.restore();
}
