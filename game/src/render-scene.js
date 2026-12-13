// render-scene.js — sky, water, dock, fisher, line: the stage itself.
// The water is cut open so the underwater world is always visible; each spot
// re-lights the same stage (dawn mist, noon coral, dusk lanterns).

import { BED_Y, FISHER_X, FISHER_Y, H, ROD_TIP, W, WATER_Y, ZONE_NAMES, clamp, zoneForX } from './layout.js';
import { SPOTS } from './species.js';
import { drawFish, fishLengthPx } from './render-fish.js';

export function rodTipFor(game) {
  const c = game.cast;
  let bend = Math.sin(game.time * 1.6) * 3;
  if (c.phase === 'charging') bend = -c.charge * 46;
  if (c.phase === 'fight' && c.fight) bend = c.fight.tension * 58;
  if (c.phase === 'bite') bend = 22;
  return { x: ROD_TIP.x + bend * 0.45, y: ROD_TIP.y + Math.abs(bend) * 0.55 };
}

function drawSky(ctx, game, spot) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, spot.sky[0]);
  grad.addColorStop(0.62, spot.sky[1]);
  grad.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y);

  // Sun / low dusk disc with a halo, plus its glitter path on the water.
  const sun = spot.sun;
  const halo = ctx.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, sun.r * 4.2);
  halo.addColorStop(0, 'rgba(255,220,160,0.55)');
  halo.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sun.x - sun.r * 4.2, sun.y - sun.r * 4.2, sun.r * 8.4, sun.r * 8.4);
  ctx.fillStyle = sun.colour;
  ctx.beginPath(); ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2); ctx.fill();

  if (game.state.spot === 2) {
    // Early stars and a crescent moon over the Lantern Deep.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % W;
      const sy = (i * 97) % 190;
      ctx.globalAlpha = 0.35 + ((i * 31) % 60) / 100;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4ecd8';
    ctx.beginPath(); ctx.arc(150, 78, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = spot.sky[0];
    ctx.beginPath(); ctx.arc(162, 70, 23, 0, Math.PI * 2); ctx.fill();
  }

  // Drifting cloud bands.
  ctx.fillStyle = game.state.spot === 2 ? 'rgba(70,50,100,0.5)' : 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 + game.time * (6 + i * 2)) % (W + 320)) - 160;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 92, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 52, cy + 6, 64, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 56, cy + 7, 58, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two hill ridges and a treeline silhouette.
  for (const [ridge, colour, base] of [[0, spot.hills[0], 268], [1, spot.hills[1], 306]]) {
    ctx.fillStyle = colour;
    ctx.globalAlpha = ridge === 0 ? 0.65 : 0.92;
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 64) {
      ctx.lineTo(x, base - Math.sin(x * 0.004 + ridge * 2.1) * 34 - Math.cos(x * 0.011 + ridge) * 13);
    }
    ctx.lineTo(W, WATER_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = spot.hills[1];
  for (let i = 0; i < 26; i++) {
    const tx = 330 + i * 38 + ((i * 47) % 19);
    const th = 26 + ((i * 29) % 30);
    ctx.beginPath();
    ctx.moveTo(tx, WATER_Y - 4);
    ctx.lineTo(tx + 9, WATER_Y - 4 - th);
    ctx.lineTo(tx + 18, WATER_Y - 4);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWater(ctx, game, spot) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(0.45, spot.water[1]);
  grad.addColorStop(1, spot.water[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // Light rays slanting down, stronger at noon, lantern-warm at dusk.
  ctx.save();
  ctx.globalAlpha = game.state.spot === 1 ? 0.16 : 0.1;
  ctx.fillStyle = game.state.spot === 2 ? '#ffd166' : '#ffffff';
  for (let i = 0; i < 6; i++) {
    const rx = 380 + i * 150 + Math.sin(game.time * 0.4 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(rx, WATER_Y);
    ctx.lineTo(rx + 54, WATER_Y);
    ctx.lineTo(rx + 150, BED_Y);
    ctx.lineTo(rx + 30, BED_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // The bed: sand, stone, or dark silt, with rocks.
  ctx.fillStyle = spot.bed;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, BED_Y + Math.sin(x * 0.008 + game.state.spot) * 10);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 12; i++) {
    const rx = 60 + ((i * 211) % 1160);
    ctx.beginPath();
    ctx.ellipse(rx, BED_Y + 14 + ((i * 37) % 16), 26 + ((i * 53) % 34), 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawUnderwaterPlants(ctx, game, spot);

  // Surface: a bright skin line with travelling wavelets and sun glitter.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = WATER_Y + Math.sin(x * 0.03 + game.time * 2.2) * 2.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,200,0.34)';
  for (let i = 0; i < 15; i++) {
    const gx = spot.sun.x - 130 + ((i * 67 + Math.floor(game.time * 9) * 13) % 260);
    const gy = WATER_Y + 8 + ((i * 41) % 44);
    ctx.fillRect(gx, gy, 14 + (i % 4) * 6, 2.4);
  }
}

function drawUnderwaterPlants(ctx, game, spot) {
  const sway = Math.sin(game.time * 1.3);
  for (let i = 0; i < 17; i++) {
    const px = 46 + i * 74 + ((i * 41) % 29);
    const ph = 58 + ((i * 67) % 96);
    if (game.state.spot === 1) {
      // Coral fans and branches in the cove.
      ctx.strokeStyle = i % 3 === 0 ? '#ff8fa3' : i % 3 === 1 ? '#ffb86b' : '#c77dff';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(px, BED_Y + 16);
        ctx.quadraticCurveTo(px + b * 12 + sway * 4, BED_Y + 16 - ph * 0.55, px + b * 22 + sway * 7, BED_Y + 16 - ph * (1 - Math.abs(b) * 0.16));
        ctx.stroke();
      }
    } else {
      // Kelp / reed stems with leaves, bending in the current.
      ctx.strokeStyle = spot.plants;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, BED_Y + 18);
      ctx.quadraticCurveTo(px + sway * 12, BED_Y + 18 - ph * 0.55, px + sway * 24, BED_Y + 18 - ph);
      ctx.stroke();
      ctx.fillStyle = spot.plants;
      ctx.globalAlpha = 0.8;
      for (let leaf = 0; leaf < 4; leaf++) {
        const ly = BED_Y + 10 - ph * (0.3 + leaf * 0.2);
        const lx = px + sway * (8 + leaf * 5);
        ctx.beginPath();
        ctx.ellipse(lx + (leaf % 2 ? 13 : -13), ly, 15, 5, (leaf % 2 ? -0.6 : 0.6) + sway * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
  // Rising bubble columns.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 22; i++) {
    const bx = 90 + ((i * 157) % 1120) + Math.sin(game.time * 2 + i) * 4;
    const by = BED_Y - ((game.time * (22 + (i % 5) * 7) + i * 61) % 320);
    ctx.beginPath();
    ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawSpotDressing(ctx, game, spot) {
  if (game.state.spot === 0) {
    // Reeds at the edges and lily pads with one pink flower.
    ctx.strokeStyle = '#2e7d5b';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const rx = i < 7 ? 14 + i * 17 : W - 120 + (i - 7) * 17;
      const rh = 74 + ((i * 43) % 58);
      ctx.beginPath();
      ctx.moveTo(rx, WATER_Y + 16);
      ctx.quadraticCurveTo(rx + Math.sin(game.time + i) * 6, WATER_Y - rh * 0.6, rx + Math.sin(game.time * 1.2 + i) * 10, WATER_Y - rh);
      ctx.stroke();
      ctx.fillStyle = '#7a4a2b';
      ctx.fillRect(rx - 3 + Math.sin(game.time * 1.2 + i) * 10, WATER_Y - rh - 16, 6, 20);
    }
    for (const [lx, lr] of [[560, 34], [640, 26], [1130, 38]]) {
      ctx.fillStyle = '#3d9970';
      ctx.beginPath(); ctx.ellipse(lx, WATER_Y + 5, lr, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ff9ec6';
    for (let p = 0; p < 5; p++) {
      ctx.beginPath();
      ctx.ellipse(1130 + Math.cos(p * 1.26) * 8, WATER_Y - 4 + Math.sin(p * 1.26) * 4, 8, 5, p, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dawn mist band.
    ctx.fillStyle = 'rgba(255,244,224,0.28)';
    ctx.beginPath(); ctx.ellipse(760, WATER_Y - 26, 520, 26, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (game.state.spot === 2) {
    // A string of paper lanterns sagging over the dock and the deep.
    ctx.strokeStyle = 'rgba(20,16,40,0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(30, 96);
    ctx.quadraticCurveTo(640, 196, 1250, 84);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = 0.06 + i * 0.11;
      const lx = 30 + (1250 - 30) * t;
      const ly = 96 + (84 - 96) * t + Math.sin(t * Math.PI) * 62 + Math.sin(game.time * 1.8 + i * 1.4) * 3;
      const glow = ctx.createRadialGradient(lx, ly + 18, 2, lx, ly + 18, 52);
      glow.addColorStop(0, 'rgba(255,190,90,0.5)');
      glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 52, ly - 34, 104, 104);
      ctx.fillStyle = i % 2 ? '#ffb86b' : '#ff8fa3';
      ctx.beginPath(); ctx.ellipse(lx, ly + 18, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,50,20,0.55)';
      ctx.lineWidth = 1.6;
      for (const off of [-9, 0, 9]) {
        ctx.beginPath(); ctx.ellipse(lx + off, ly + 18, 6, 20, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#5a3220';
      ctx.fillRect(lx - 7, ly - 5, 14, 5);
      ctx.fillRect(lx - 7, ly + 37, 14, 5);
    }
    // Fireflies over the water.
    ctx.fillStyle = '#ffe9a3';
    for (let i = 0; i < 16; i++) {
      const fx = 320 + ((i * 211 + Math.sin(game.time * 0.7 + i * 2) * 40) % 920);
      const fy = 250 + ((i * 53) % 70) + Math.cos(game.time * 1.1 + i) * 8;
      ctx.globalAlpha = 0.4 + Math.abs(Math.sin(game.time * 2 + i * 1.7)) * 0.6;
      ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (game.state.spot === 1) {
    // A leaning palm and a beach umbrella on the far shore.
    ctx.strokeStyle = '#7a4a2b';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1186, WATER_Y - 2);
    ctx.quadraticCurveTo(1150, WATER_Y - 110, 1086, WATER_Y - 152);
    ctx.stroke();
    ctx.strokeStyle = '#2e9e6b';
    ctx.lineWidth = 6;
    for (let f = 0; f < 6; f++) {
      const a = -0.4 - f * 0.42;
      ctx.beginPath();
      ctx.moveTo(1086, WATER_Y - 152);
      ctx.quadraticCurveTo(1086 + Math.cos(a) * 62, WATER_Y - 152 + Math.sin(a) * 52 - 18, 1086 + Math.cos(a) * 108, WATER_Y - 152 + Math.sin(a) * 78 + 22);
      ctx.stroke();
    }
  }
}

function drawDockAndFisher(ctx, game) {
  // Dock boards on posts, a bucket, a lantern, and the creel beside her.
  ctx.fillStyle = '#6b4a2f';
  for (const px of [46, 150, 262]) ctx.fillRect(px, WATER_Y - 2, 14, 120);
  ctx.fillStyle = '#8a623d';
  ctx.fillRect(8, WATER_Y - 16, 308, 15);
  ctx.strokeStyle = 'rgba(60,38,20,0.6)';
  ctx.lineWidth = 2;
  for (let x = 30; x < 308; x += 34) { ctx.beginPath(); ctx.moveTo(x, WATER_Y - 16); ctx.lineTo(x, WATER_Y - 1); ctx.stroke(); }
  ctx.fillStyle = '#546e7a';
  ctx.beginPath();
  ctx.moveTo(52, WATER_Y - 16); ctx.lineTo(58, WATER_Y - 46); ctx.lineTo(94, WATER_Y - 46); ctx.lineTo(100, WATER_Y - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#90caf9';
  ctx.beginPath(); ctx.ellipse(76, WATER_Y - 46, 18, 4, 0, 0, Math.PI * 2); ctx.fill();
  // Wicker creel with the day's catch peeking out.
  ctx.fillStyle = '#b07d45';
  ctx.beginPath();
  ctx.moveTo(126, WATER_Y - 16); ctx.lineTo(132, WATER_Y - 52); ctx.lineTo(176, WATER_Y - 52); ctx.lineTo(182, WATER_Y - 16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,28,0.7)';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(130, WATER_Y - 24 - i * 8); ctx.lineTo(178, WATER_Y - 24 - i * 8); ctx.stroke(); }
  if (game.state.creel.length > 0) {
    ctx.fillStyle = '#7fd0e0';
    ctx.beginPath();
    ctx.moveTo(146, WATER_Y - 52); ctx.lineTo(132, WATER_Y - 72); ctx.lineTo(158, WATER_Y - 66);
    ctx.closePath(); ctx.fill();
  }
  // Dock lantern, lit at dusk.
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(292, WATER_Y - 58, 5, 44);
  ctx.fillStyle = game.state.spot === 2 ? '#ffd166' : '#d8cfc0';
  if (game.state.spot === 2) { ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 22; }
  ctx.beginPath(); ctx.ellipse(294, WATER_Y - 68, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  drawFisher(ctx, game);
}

function drawFisher(ctx, game) {
  const c = game.cast;
  const lean = c.phase === 'fight' && c.fight ? -c.fight.tension * 9 : c.phase === 'charging' ? -c.charge * 7 : Math.sin(game.time * 1.4) * 1.6;
  const x = FISHER_X + lean;
  const feet = FISHER_Y - 14;
  ctx.save();
  ctx.lineCap = 'round';
  // Legs and boots.
  ctx.strokeStyle = '#37474f';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x - 4, feet - 52); ctx.lineTo(x - 13, feet - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, feet - 52); ctx.lineTo(x + 17, feet - 4); ctx.stroke();
  ctx.fillStyle = '#263238';
  ctx.fillRect(x - 24, feet - 7, 22, 8);
  ctx.fillRect(x + 8, feet - 7, 23, 8);
  // Coat: a warm mustard raincoat with a teal scarf.
  ctx.fillStyle = '#f2b544';
  ctx.beginPath();
  ctx.moveTo(x - 21, feet - 46);
  ctx.quadraticCurveTo(x - 24, feet - 104, x - 6, feet - 118);
  ctx.lineTo(x + 17, feet - 116);
  ctx.quadraticCurveTo(x + 26, feet - 80, x + 21, feet - 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(180,110,20,0.55)';
  ctx.fillRect(x - 21, feet - 58, 42, 7);
  // Head, hair bun, and a wide hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(x + 5, feet - 134, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2f23';
  ctx.beginPath(); ctx.arc(x - 8, feet - 146, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e7d6b';
  ctx.beginPath(); ctx.ellipse(x + 5, feet - 146, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 5, feet - 152, 16, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17323e';
  ctx.beginPath(); ctx.arc(x + 14, feet - 134, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b06a3b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 12, feet - 126, 5, 0.2, 1.5); ctx.stroke();
  // Scarf tails in the breeze.
  ctx.strokeStyle = '#2e9e8f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 2, feet - 118);
  ctx.quadraticCurveTo(x - 26, feet - 112 + Math.sin(game.time * 3) * 3, x - 38, feet - 96 + Math.sin(game.time * 3.4) * 5);
  ctx.stroke();
  // Arms to the rod handle.
  const hand = { x: x + 42, y: feet - 92 };
  ctx.strokeStyle = '#e09a2e';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + 14, feet - 108); ctx.quadraticCurveTo(x + 34, feet - 104, hand.x, hand.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 10, feet - 102); ctx.quadraticCurveTo(x + 30, feet - 88, hand.x - 12, hand.y + 9); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(hand.x, hand.y, 6, 0, Math.PI * 2); ctx.fill();
  // The rod: a bending curve from hands to tip, with guides and a reel.
  const tip = rodTipFor(game);
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(hand.x - 22, hand.y + 16);
  ctx.quadraticCurveTo((hand.x + tip.x) / 2, Math.min(hand.y, tip.y) - 8, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#37474f';
  ctx.beginPath(); ctx.arc(hand.x - 4, hand.y + 14, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfd8dc';
  ctx.beginPath(); ctx.arc(hand.x - 4, hand.y + 14, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  game.rodHand = hand;
}

function drawLineAndBobber(ctx, game) {
  const c = game.cast;
  const tip = rodTipFor(game);
  const fighting = c.phase === 'fight';
  const danger = fighting && c.fight.tension > 0.85;

  if (c.phase === 'aim' || c.phase === 'charging') {
    // Aim ring on the water and the depth zone it promises.
    const zone = zoneForX(c.aimX);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.ellipse(c.aimX, WATER_Y + 6, 42 + Math.sin(game.time * 4) * 5, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(10,30,45,0.72)';
    const label = `${ZONE_NAMES[zone]} · ${['small & bold', 'the honest middle', 'rare & strong'][zone]}`;
    ctx.font = '600 15px system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    ctx.beginPath(); ctx.roundRect(c.aimX - tw / 2 - 10, WATER_Y + 22, tw + 20, 26, 8); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(label, c.aimX, WATER_Y + 40);
    // A short dangling line and bobber at the rod tip.
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x + 6, tip.y + 34); ctx.stroke();
    drawBobber(ctx, tip.x + 6, tip.y + 40);
    return;
  }

  // The line itself: slack curve while waiting, a singing straight line in a fight.
  const end = fighting ? { x: c.fishPos.x - 30, y: c.fishPos.y - 4 }
    : c.phase === 'caught' ? { x: 572, y: WATER_Y - 96 } : c.bobber;
  ctx.strokeStyle = danger ? '#ff6b5e' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = fighting ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  if (fighting) {
    const vib = Math.sin(game.time * 46) * c.fight.tension * 3;
    ctx.lineTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + vib);
    ctx.lineTo(end.x, end.y);
  } else {
    ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + 46, end.x, end.y);
  }
  ctx.stroke();

  if (c.phase === 'waiting' || c.phase === 'bite' || c.phase === 'flying') {
    const dip = c.phase === 'bite' ? 13 : (c.nibblePulse > 0 ? Math.sin(c.nibblePulse * Math.PI) * 7 : Math.sin(game.time * 2.6) * 2.4);
    drawBobber(ctx, c.bobber.x, c.bobber.y + dip);
    // Leader line down to the hook and bait.
    if (c.phase !== 'flying') {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(c.bobber.x, c.bobber.y + dip + 6);
      ctx.quadraticCurveTo(c.bobber.x + 8, (c.bobber.y + c.hook.y) / 2, c.hook.x, c.hook.y);
      ctx.stroke();
      drawHookAndBait(ctx, game, c.hook.x, c.hook.y);
    }
  }
  if (c.phase === 'bite') {
    // The bite, readable across the room: a shrinking ring and a bang.
    const t = clamp(c.biteWindow / c.biteTotal, 0, 1);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(c.bobber.x, WATER_Y - 44, 16 + (1 - t) * 4, -Math.PI / 2, -Math.PI / 2 + t * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = '900 46px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', c.bobber.x, WATER_Y - 30);
  }
}

function drawBobber(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f8f9fa';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(-1.6, -17, 3.2, 9);
  ctx.restore();
}

function drawHookAndBait(ctx, game, x, y) {
  ctx.strokeStyle = '#e8eef2';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, y + 5, 7, Math.PI * 0.9, Math.PI * 2.15);
  ctx.stroke();
  const bait = game.state.bait;
  if (bait === 'worm') {
    ctx.strokeStyle = '#e5989b';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 2);
    ctx.quadraticCurveTo(x, y + 12 + Math.sin(game.time * 6) * 3, x + 9, y + 4);
    ctx.stroke();
  } else if (bait === 'spoon') {
    ctx.fillStyle = '#ffd166';
    ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.ellipse(x, y + 6, 6, 11, Math.sin(game.time * 5) * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  } else {
    ctx.fillStyle = '#a7f3ea';
    ctx.shadowColor = '#a7f3ea'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(x, y + 6, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function drawHookedFish(ctx, game) {
  const c = game.cast;
  if (!c.fishOn) return;
  if (c.phase === 'waiting' || c.phase === 'bite') {
    // The interested fish, nosing up to the bait where the player can see it.
    drawFish(ctx, c.fishOn, c.fishPos.x, c.fishPos.y, fishLengthPx(c.fishOn, c.fishWeight), -1, game.time, { phase: 1.3 });
  } else if (c.phase === 'fight') {
    const surge = c.fight.surge > 0;
    drawFish(ctx, c.fishOn, c.fishPos.x, c.fishPos.y, fishLengthPx(c.fishOn, c.fishWeight) * 1.12, surge ? 1 : -1, game.time,
      { thrash: true, glow: c.fishOn.rarity === 'legendary' || c.fishOn.mark.startsWith('glow'), tilt: surge ? 0.12 : -0.08 });
    if (c.fight.surgeWarn) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '800 19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('it is about to RUN…', c.fishPos.x, c.fishPos.y - 62);
    } else if (surge) {
      ctx.fillStyle = '#ff8fa3';
      ctx.font = '900 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RUNNING!', c.fishPos.x, c.fishPos.y - 62);
    }
  } else if (c.phase === 'caught' && c.catchCard) {
    // Landed: hanging from the line by the dock, still kicking, spray flying.
    const hangY = WATER_Y - 86 + Math.sin(game.time * 7) * 5;
    drawFish(ctx, c.catchCard.species, 512, hangY, fishLengthPx(c.catchCard.species, c.catchCard.entry.weight) * 0.8, 1, game.time,
      { thrash: true, glow: c.catchCard.species.rarity === 'legendary', tilt: 0.34 });
  }
}

function drawParticlesAndRipples(ctx, game) {
  for (const r of game.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.65 * (1 - r.age / r.life)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of game.particles) {
    ctx.globalAlpha = clamp(1 - p.age / p.life, 0, 1);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, game) {
  const spot = SPOTS[game.state.spot];
  drawSky(ctx, game, spot);
  drawSpotDressing(ctx, game, spot);
  drawWater(ctx, game, spot);
  // Ambient fish going about their day, behind the action.
  for (const a of game.ambient) {
    ctx.globalAlpha = 0.88;
    drawFish(ctx, a.species, a.x, a.y + Math.sin(game.time * 1.7 + a.phase) * 6, a.len, a.dir, game.time, { phase: a.phase });
  }
  ctx.globalAlpha = 1;
  drawHookedFish(ctx, game);
  drawDockAndFisher(ctx, game);
  drawLineAndBobber(ctx, game);
  drawParticlesAndRipples(ctx, game);
  // A soft vignette keeps the eye on the water.
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,12,24,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}
