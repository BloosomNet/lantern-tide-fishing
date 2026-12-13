// render-hud.js — everything the player reads at a glance.
// Clock, coins, and the counted creel stay on screen; the prompt line always
// says the one thing to do next; tension gets the biggest gauge in the game.

import { H, W, WATER_Y, clamp } from './layout.js';
import { RARITY_COLOUR, SPOTS } from './species.js';
import { clockLabel, creelCapacity, creelValue, speciesDiscovered } from './state.js';
import { drawFish, fishLengthPx } from './render-fish.js';

export const SPOT_TABS = SPOTS.map((s, i) => ({ x: 392 + i * 168, y: 14, w: 158, h: 44, spot: i }));
export const HUD_BUTTONS = [
  { id: 'log', label: 'Catch Log · L', x: 1012, y: 66, w: 122, h: 34 },
  { id: 'shop', label: 'Shop · B', x: 1142, y: 66, w: 122, h: 34 },
];

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(8,24,40,${alpha})`;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
}

function text(ctx, str, x, y, { size = 16, weight = 600, colour = '#fff', align = 'left' } = {}) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

function drawTopBar(ctx, game) {
  const s = game.state;
  panel(ctx, 14, 12, 352, 84);
  text(ctx, 'Lantern Tide', 30, 44, { size: 25, weight: 900 });
  text(ctx, `Day ${s.day} · ${clockLabel(s.hour)}  ·  ${s.castsToday} casts · ${s.caughtToday} caught`, 30, 72, { size: 15, colour: '#cfe8f5' });
  // Day progress: dawn to lantern-light.
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(30, 80, 318, 7, 4); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.roundRect(30, 80, 318 * clamp((s.hour - 6) / 13, 0, 1), 7, 4); ctx.fill();

  for (const tab of SPOT_TABS) {
    const active = s.spot === tab.spot;
    ctx.fillStyle = active ? 'rgba(255,183,92,0.95)' : 'rgba(8,24,40,0.72)';
    ctx.strokeStyle = active ? '#ffe3ae' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(tab.x, tab.y, tab.w, tab.h, 12); ctx.fill(); ctx.stroke();
    text(ctx, `${tab.spot + 1} · ${SPOTS[tab.spot].short}`, tab.x + tab.w / 2, tab.y + 28,
      { size: 16, weight: 800, colour: active ? '#3a2408' : '#eaf6ff', align: 'center' });
  }

  panel(ctx, 920, 12, 346, 48);
  text(ctx, `${s.coins} coins`, 938, 44, { size: 19, weight: 900, colour: '#ffd166' });
  text(ctx, `creel ${s.creel.length}/${creelCapacity(s)} · ${creelValue(s)} coins`, 1058, 44, { size: 15, weight: 700 });
  for (const b of HUD_BUTTONS) {
    ctx.fillStyle = game.panel === b.id ? 'rgba(255,183,92,0.95)' : 'rgba(8,24,40,0.72)';
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill(); ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + 22, { size: 14, weight: 700, colour: game.panel === b.id ? '#3a2408' : '#eaf6ff', align: 'center' });
  }
  panel(ctx, 1012, 106, 252, 26, 0.72);
  text(ctx, `species found ${speciesDiscovered(s)}/18 · bait: ${s.bait}`, 1138, 124, { size: 13, colour: 'rgba(234,246,255,0.92)', align: 'center' });
}

const PROMPTS = {
  aim: 'Move mouse to aim · HOLD click / Space to charge the cast · 1–3 change water',
  charging: 'Release to throw — farther water, deeper fish!',
  flying: '…',
  waiting: 'Wait for the dip. Nibbles lie — striking early spooks it.',
  bite: 'BITE! Click or press Space NOW!',
  fight: 'HOLD to reel · ease off when it RUNS · keep tension in the green',
  caught: 'Enter / click — back to the water',
  escaped: 'Enter / click — cast again',
  dayend: 'The lanterns are lit. The day is counted below.',
};

function drawPrompt(ctx, game) {
  const c = game.cast;
  panel(ctx, 240, H - 52, 800, 40, 0.82);
  text(ctx, PROMPTS[c.phase] ?? '', W / 2, H - 26, { size: 17, weight: 700, align: 'center' });
  if (c.messageTimer > 0 && c.message) {
    ctx.font = '700 17px system-ui, sans-serif';
    const tw = ctx.measureText(c.message).width;
    panel(ctx, W / 2 - tw / 2 - 18, 112, tw + 36, 38, 0.85);
    text(ctx, c.message, W / 2, 137, { size: 17, weight: 700, colour: '#ffe9b8', align: 'center' });
  }
}

function drawPowerGauge(ctx, game) {
  const c = game.cast;
  if (c.phase !== 'charging' && c.phase !== 'aim') return;
  const x = 36, y = WATER_Y + 120, w = 250, h = 22;
  panel(ctx, x - 14, y - 38, w + 28, 84);
  text(ctx, 'CAST POWER', x, y - 14, { size: 13, weight: 800, colour: '#cfe8f5' });
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08c'); grad.addColorStop(0.62, '#ffd166'); grad.addColorStop(1, '#ff8fa3');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = grad;
  if (c.charge > 0.01) { ctx.beginPath(); ctx.roundRect(x, y, w * c.charge, h, 8); ctx.fill(); }
  text(ctx, 'shallows        mid-water        the deep', x, y + 42, { size: 12.5, colour: '#cfe8f5' });
}

function drawTensionGauge(ctx, game) {
  const c = game.cast;
  if (c.phase !== 'fight' || !c.fight) return;
  const f = c.fight;
  const x = 330, y = H - 122, w = 620, h = 26;
  panel(ctx, x - 18, y - 46, w + 36, 104, 0.86);
  text(ctx, `LINE TENSION — ${c.fishOn.name} · ${Math.max(0, Math.round(f.distance))} m out`, x, y - 18, { size: 15, weight: 900 });
  text(ctx, f.surge > 0 ? 'RUNNING — let it run!' : f.reelHeld ? 'reeling…' : 'hold to reel', x + w, y - 18,
    { size: 15, weight: 800, colour: f.surge > 0 ? '#ff8fa3' : '#ffe9b8', align: 'right' });
  // Zones: slack (blue), green (tiring), danger (red).
  const zones = [[0, 0.34, '#5ec8e6'], [0.34, 0.8, '#57cc7a'], [0.8, 1, '#ff6b5e']];
  for (const [a, b, colour] of zones) {
    ctx.fillStyle = colour;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x + a * w, y, (b - a) * w, h);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.strokeRect(x, y, w, h);
  const nx = x + clamp(f.tension, 0, 1) * w;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 8, y - 20); ctx.lineTo(nx + 8, y - 20);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y - 4, 5, h + 8);
  text(ctx, 'slack', x + 4, y + h + 18, { size: 12.5, colour: '#a8d8f0' });
  text(ctx, 'green: it tires', x + w * 0.57, y + h + 18, { size: 12.5, colour: '#a7e8b8', align: 'center' });
  text(ctx, 'snap!', x + w - 4, y + h + 18, { size: 12.5, colour: '#ffb3ab', align: 'right' });
  // Fish stamina.
  text(ctx, 'fish stamina', x + w + 0, y + h + 18, { size: 1, colour: 'rgba(0,0,0,0)' });
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x + w * 0.36, y + h + 24, w * 0.28, 7, 4); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.roundRect(x + w * 0.36, y + h + 24, w * 0.28 * f.stamina, 7, 4); ctx.fill();
}

function drawCatchCard(ctx, game) {
  const c = game.cast;
  if (c.phase !== 'caught' || !c.catchCard) return;
  const { species, entry, isNew, isBest } = c.catchCard;
  const x = 806, y = 150, w = 420, h = 330;
  panel(ctx, x, y, w, h, 0.92);
  ctx.strokeStyle = RARITY_COLOUR[species.rarity];
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
  text(ctx, 'CAUGHT!', x + w / 2, y + 44, { size: 30, weight: 900, colour: '#ffd166', align: 'center' });
  drawFish(ctx, species, x + w / 2, y + 140, Math.min(248, fishLengthPx(species, entry.weight) * 1.45), 1, game.time,
    { thrash: true, glow: species.rarity === 'legendary' });
  text(ctx, species.name, x + w / 2, y + 212, { size: 27, weight: 900, align: 'center' });
  text(ctx, `${species.rarity.toUpperCase()} · ${entry.weight.toFixed(2)} kg · ${entry.length} cm · ${entry.value} coins`,
    x + w / 2, y + 242, { size: 16, weight: 700, colour: RARITY_COLOUR[species.rarity], align: 'center' });
  text(ctx, species.blurb, x + w / 2, y + 270, { size: 14.5, colour: '#cfe8f5', align: 'center' });
  text(ctx, `creel now ${game.state.creel.length} fish · ${creelValue(game.state)} coins of fish`,
    x + w / 2, y + 300, { size: 15, weight: 700, colour: '#ffe9b8', align: 'center' });
  if (isNew || isBest) {
    ctx.save();
    ctx.translate(x + w - 74, y + 58);
    ctx.rotate(0.22);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-52, -20, 104, 40, 8); ctx.stroke();
    text(ctx, isNew ? 'NEW!' : 'BEST!', 0, 8, { size: 22, weight: 900, colour: '#ffd166', align: 'center' });
    ctx.restore();
  }
}

function drawEscapedNote(ctx, game) {
  if (game.cast.phase !== 'escaped') return;
  panel(ctx, 440, 196, 400, 74, 0.88);
  text(ctx, 'It got away…', W / 2, 230, { size: 24, weight: 900, colour: '#ffb3ab', align: 'center' });
  text(ctx, `escaped today: ${game.state.escapedToday} · caught: ${game.state.caughtToday}`, W / 2, 256, { size: 14.5, colour: '#cfe8f5', align: 'center' });
}

export function drawHud(ctx, game) {
  drawTopBar(ctx, game);
  drawPowerGauge(ctx, game);
  drawTensionGauge(ctx, game);
  drawCatchCard(ctx, game);
  drawEscapedNote(ctx, game);
  drawPrompt(ctx, game);
}
