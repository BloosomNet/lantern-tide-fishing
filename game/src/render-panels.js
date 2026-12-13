// render-panels.js — the catch log, the shop, and the day's reckoning.
// The log proves the collection, the shop turns fish into gear, and the
// summary says plainly what the day was worth.

import { W } from './layout.js';
import { FISH, RARITY_COLOUR, SPOTS, fishAtSpot } from './species.js';
import { BAITS, UPGRADES, clockLabel, creelValue, dayGrade, nextUpgrade, speciesById, speciesDiscovered } from './state.js';
import { drawFish } from './render-fish.js';

const PANEL = { x: 130, y: 92, w: 1020, h: 548 };

function frame(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(4,14,26,0.55)';
  ctx.fillRect(0, 0, W, 720);
  ctx.fillStyle = 'rgba(10,28,46,0.96)';
  ctx.strokeStyle = 'rgba(255,209,102,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 20); ctx.fill(); ctx.stroke();
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'left';
  ctx.fillText(title, PANEL.x + 34, PANEL.y + 52);
  ctx.font = '600 15.5px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8f5';
  ctx.fillText(subtitle, PANEL.x + 34, PANEL.y + 80);
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(234,246,255,0.75)';
  ctx.textAlign = 'right';
  ctx.fillText('Esc / click outside to close', PANEL.x + PANEL.w - 30, PANEL.y + 52);
}

function button(ctx, r, label, { fill = '#f2b544', colour = '#3a2408', size = 16 } = {}) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 11); ctx.fill();
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + size * 0.36);
}

export function shopRects() {
  const rects = { sell: { x: PANEL.x + 34, y: PANEL.y + 452, w: 400, h: 52 }, upgrades: [], baits: [] };
  UPGRADES.forEach((u, i) => rects.upgrades.push({ id: u.id, x: PANEL.x + 560, y: PANEL.y + 128 + i * 74, w: 420, h: 62 }));
  BAITS.forEach((b, i) => rects.baits.push({ id: b.id, x: PANEL.x + 560 + i * 142, y: PANEL.y + 452, w: 134, h: 52 }));
  return rects;
}

export function summaryRects() {
  return {
    sellAndNext: { x: W / 2 - 210, y: PANEL.y + 452, w: 420, h: 56 },
  };
}

function inside(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

// Returns an action string for main.js, or null. Same rects the drawing uses.
export function panelClick(game, x, y) {
  if (!inside(PANEL, x, y)) return 'close';
  if (game.panel === 'shop') {
    const r = shopRects();
    if (inside(r.sell, x, y)) return 'sell';
    for (const u of r.upgrades) if (inside(u, x, y)) return `upgrade:${u.id}`;
    for (const b of r.baits) if (inside(b, x, y)) return `bait:${b.id}`;
  }
  if (game.panel === 'summary' && inside(summaryRects().sellAndNext, x, y)) return 'nextday';
  return null;
}

function drawLog(ctx, game) {
  const s = game.state;
  frame(ctx, 'Catch Log', `${speciesDiscovered(s)} of 18 species found · ${s.caughtToday} caught today · creel worth ${creelValue(s)} coins`);
  SPOTS.forEach((spot, si) => {
    const colX = PANEL.x + 34 + si * 332;
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillStyle = spot.accent;
    ctx.textAlign = 'left';
    ctx.fillText(spot.name, colX, PANEL.y + 122);
    fishAtSpot(si).forEach((f, i) => {
      const y = PANEL.y + 138 + i * 66;
      const known = s.log[f.id];
      ctx.fillStyle = known ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.04)';
      ctx.beginPath(); ctx.roundRect(colX, y, 312, 58, 12); ctx.fill();
      if (known) {
        drawFish(ctx, f, colX + 58, y + 29, 86, 1, game.time, { phase: i });
        ctx.font = '800 15.5px system-ui, sans-serif';
        ctx.fillStyle = '#fff';
        ctx.fillText(f.name, colX + 116, y + 25);
        ctx.font = '600 13px system-ui, sans-serif';
        ctx.fillStyle = RARITY_COLOUR[f.rarity];
        ctx.fillText(`${f.rarity} · ×${known.count} · best ${known.bestWeight.toFixed(2)} kg`, colX + 116, y + 45);
      } else {
        ctx.font = '900 26px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(207,232,245,0.4)';
        ctx.fillText('?', colX + 46, y + 38);
        ctx.font = '700 14.5px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(234,246,255,0.72)';
        ctx.fillText('Not yet caught', colX + 116, y + 25);
        ctx.font = '600 12.5px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(207,232,245,0.6)';
        const zone = ['shallows', 'mid-water', 'the deep'][f.zone];
        ctx.fillText(`feeds ${f.hours[0]}:00–${f.hours[1]}:00 · ${zone}`, colX + 116, y + 45);
      }
    });
  });
}

function drawShop(ctx, game) {
  const s = game.state;
  const r = shopRects();
  frame(ctx, 'Dockside Shop', `You have ${s.coins} · sell the creel, then gear up for deeper water`);
  // Left: the creel, itemised — what the day is worth so far.
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'left';
  ctx.fillText(`In the creel (${s.creel.length})`, PANEL.x + 34, PANEL.y + 122);
  if (s.creel.length === 0) {
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillStyle = '#cfe8f5';
    ctx.fillText('Empty. The water is right there.', PANEL.x + 34, PANEL.y + 156);
  }
  s.creel.slice(0, 8).forEach((c, i) => {
    const f = speciesById(c.speciesId);
    const y = PANEL.y + 140 + i * 38;
    drawFish(ctx, f, PANEL.x + 74, y + 12, 64, 1, game.time, { phase: i * 1.7 });
    ctx.font = '700 14.5px system-ui, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`${f.name} · ${c.weight.toFixed(2)} kg`, PANEL.x + 122, y + 17);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`${c.value} coins`, PANEL.x + 434, y + 17);
    ctx.textAlign = 'left';
  });
  if (s.creel.length > 8) {
    ctx.font = '600 13.5px system-ui, sans-serif';
    ctx.fillStyle = '#cfe8f5';
    ctx.fillText(`…and ${s.creel.length - 8} more`, PANEL.x + 122, PANEL.y + 140 + 8 * 38 + 12);
  }
  button(ctx, r.sell, s.creel.length ? `Sell all ${s.creel.length} fish · +${creelValue(s)} coins` : 'Nothing to sell yet',
    { fill: s.creel.length ? '#57cc7a' : 'rgba(255,255,255,0.18)', colour: s.creel.length ? '#0d2b16' : '#cfe8f5' });

  // Right: upgrades and bait.
  ctx.textAlign = 'left';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('Gear', PANEL.x + 560, PANEL.y + 122);
  UPGRADES.forEach((u, i) => {
    const rect = r.upgrades[i];
    const next = nextUpgrade(s, u);
    const afford = next && s.coins >= next.price;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
    ctx.font = '800 15.5px system-ui, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`${u.name} · ${u.levels[s.gear[u.id]]}`, rect.x + 16, rect.y + 25);
    ctx.font = '600 12.5px system-ui, sans-serif';
    ctx.fillStyle = '#cfe8f5';
    ctx.fillText(u.note, rect.x + 16, rect.y + 46);
    ctx.textAlign = 'right';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillStyle = !next ? '#7fd08c' : afford ? '#ffd166' : '#ff8fa3';
    ctx.fillText(!next ? 'MAX' : `${next.price} coins`, rect.x + rect.w - 14, rect.y + 25);
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9b8';
    if (next) ctx.fillText(`next: ${next.name}`, rect.x + rect.w - 14, rect.y + 46);
    ctx.textAlign = 'left';
  });
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('Bait on the hook', PANEL.x + 560, PANEL.y + 442);
  BAITS.forEach((b, i) => {
    const rect = r.baits[i];
    const owned = s.ownedBaits.includes(b.id);
    const active = s.bait === b.id;
    const short = { worm: 'Garden Worm', spoon: 'Golden Spoon', glow: 'Glow Lure' }[b.id];
    button(ctx, rect, active ? `${short} · ON` : owned ? short : `${short} ${b.cost}c`,
      { fill: active ? '#57cc7a' : 'rgba(255,255,255,0.14)', colour: active ? '#0d2b16' : '#eaf6ff', size: 12.5 });
  });
}

function drawSummary(ctx, game) {
  const s = game.state;
  const g = dayGrade(s);
  frame(ctx, `Day ${s.day} — the reckoning`, 'Lanterns lit, creel counted. This is what the day was worth.');
  ctx.textAlign = 'center';
  ctx.font = '900 92px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(g.grade, W / 2 - 300, PANEL.y + 250);
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8f5';
  ctx.fillText('day grade', W / 2 - 300, PANEL.y + 282);

  const rows = [
    ['Fish caught', `${s.caughtToday}  (escaped ${s.escapedToday})`],
    ['Species in the log', `${g.kinds} of 18`],
    ['Sold today', `${s.earnedToday} coins`],
    ['Still in the creel', `${s.creel.length} fish · ${creelValue(s)} coins`],
    ['What the day was worth', `${g.worth} coins`],
    ['Coins in pocket', `${s.coins} coins`],
  ];
  rows.forEach(([label, value], i) => {
    const y = PANEL.y + 150 + i * 44;
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillStyle = '#cfe8f5';
    ctx.textAlign = 'left';
    ctx.fillText(label, W / 2 - 130, y);
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillStyle = i === 4 ? '#ffd166' : '#fff';
    ctx.textAlign = 'right';
    ctx.fillText(value, W / 2 + 330, y);
  });

  if (s.bestCatch) {
    const f = speciesById(s.bestCatch.speciesId);
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9b8';
    ctx.textAlign = 'center';
    ctx.fillText(`Best of the day: ${f.name}, ${s.bestCatch.weight.toFixed(2)} kg, caught at ${clockLabel(s.bestCatch.hour)}`, W / 2, PANEL.y + 428);
    drawFish(ctx, f, W / 2, PANEL.y + 392, 170, 1, game.time, { glow: f.rarity === 'legendary' });
  }
  button(ctx, summaryRects().sellAndNext, `Sell the creel & start Day ${s.day + 1} →`, { fill: '#57cc7a', colour: '#0d2b16', size: 18 });
}

function drawHelp(ctx, game) {
  frame(ctx, 'How to fish', 'Three waters, one day, eighteen fish. Read the water, not the mash.');
  const lines = [
    ['Aim', 'Mouse moves the ring. Shallows: small and bold. The deep: rare and strong.'],
    ['Cast', 'Hold click / Space to charge, release to throw. Rod upgrades reach farther.'],
    ['Bite', 'Nibbles dip the bobber a little. The real bite slams it under with a ! — strike then.'],
    ['Fight', 'Hold to reel. Tension in the green tires the fish; red snaps the line; slack shakes the hook.'],
    ['Surges', '“about to RUN…” means ease off. Reeling through a run spikes tension hard.'],
    ['Waters', '1 Dawn Reedpond · 2 Noon Coral Cove · 3 Dusk Lantern Deep. Fish feed at their hours.'],
    ['Bait', 'Worm for commons, Golden Spoon for fighters, Glow Lure for the glowing deep.'],
    ['Day', '06:00 to 19:00, about 35 minutes a cast. Sell at the shop, upgrade, fill the log.'],
  ];
  lines.forEach(([k, v], i) => {
    const y = PANEL.y + 140 + i * 50;
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'left';
    ctx.fillText(k, PANEL.x + 44, y);
    ctx.font = '600 15.5px system-ui, sans-serif';
    ctx.fillStyle = '#eaf6ff';
    ctx.fillText(v, PANEL.x + 150, y);
  });
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8f5';
  ctx.fillText('Keys: 1–3 water · B shop · L log · H help · M mute · Enter next cast', PANEL.x + 44, PANEL.y + 516);
}

export function drawPanel(ctx, game) {
  if (!game.panel) return;
  if (game.panel === 'log') drawLog(ctx, game);
  else if (game.panel === 'shop') drawShop(ctx, game);
  else if (game.panel === 'summary') drawSummary(ctx, game);
  else if (game.panel === 'help') drawHelp(ctx, game);
}
