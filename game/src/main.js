// main.js — boot, input, and the loop that ties Lantern Tide together.
// Mouse aims and holds; Space mirrors the mouse; 1–3 change the water;
// B opens the shop, L the catch log, H help, M mute, Enter casts again.

import { CAST_MAX_X, CAST_MIN_X, H, W, WATER_Y, clamp } from './layout.js';
import { fishAtSpot, SPOTS } from './species.js';
import {
  BAITS, DAY_END, UPGRADES, buyBait, buyUpgrade, createDayState,
  sellCreel, startNextDay,
} from './state.js';
import { beginCharge, createCastState, nextCast, releaseCast, say, strike, updateCastAndFight } from './cast-and-fight.js';
import { drawScene } from './render-scene.js';
import { HUD_BUTTONS, SPOT_TABS, drawHud } from './render-hud.js';
import { drawPanel, panelClick } from './render-panels.js';
import { applyShotPreset } from './shots.js';
import { setMuted, sfx, unlockAudio } from './audio.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
const shot = params.get('shot');

const game = {
  state: createDayState(),
  cast: createCastState(),
  panel: null,
  time: 0,
  rand: mulberry32(seed),
  ambient: [],
  particles: [],
  ripples: [],
  refreshAmbient() {
    const table = fishAtSpot(this.state.spot);
    this.ambient = Array.from({ length: 9 }, (_, i) => {
      const species = table[i % table.length];
      const dir = i % 2 ? 1 : -1;
      return {
        species,
        x: 400 + this.rand() * 720,
        y: 420 + this.rand() * 230,
        dir,
        speed: 14 + this.rand() * 26,
        len: 40 + this.rand() * 42,
        phase: this.rand() * 6.28,
      };
    });
  },
};

// A returning fisher keeps their log, gear, and coins between visits.
const SAVE_KEY = 'lantern-tide-save-v1';
function loadSave() {
  if (shot) return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && saved.log && saved.gear) Object.assign(game.state, saved);
  } catch { /* file:// or private mode: play unsaved */ }
}
function save() {
  if (shot) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(game.state)); } catch { /* unsaved is fine */ }
}

loadSave();
game.refreshAmbient();
if (shot) applyShotPreset(game, shot);
else say(game, 'Dawn on the Reedpond. Aim far for deep fish, near for bold ones.', 4.5);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

function changeSpot(index) {
  const c = game.cast;
  if (index === game.state.spot) return;
  if (['charging', 'flying', 'waiting', 'bite', 'fight'].includes(c.phase)) {
    say(game, 'Land this one first — then we move.');
    return;
  }
  game.state.spot = index;
  game.state.hour += 25 / 60; // the walk along the shore takes time
  game.panel = null;
  nextCast(game);
  game.refreshAmbient();
  say(game, `${SPOTS[index].name} — ${SPOTS[index].note}`, 3.6);
  if (game.state.hour >= DAY_END) {
    game.state.hour = DAY_END;
    game.cast.phase = 'dayend';
    game.panel = 'summary';
  }
  save();
}

function panelAction(action) {
  const s = game.state;
  if (!action) return;
  if (action === 'close') { if (game.panel !== 'summary') game.panel = null; return; }
  if (action === 'sell') {
    const { total, count } = sellCreel(s);
    if (count) { sfx.coin(); say(game, `Sold ${count} fish for ${total} coins.`, 3); }
    else sfx.denied();
  } else if (action.startsWith('upgrade:')) {
    const upgrade = UPGRADES.find((u) => u.id === action.slice(8));
    if (upgrade && buyUpgrade(s, upgrade)) { sfx.coin(); say(game, `${upgrade.name}: ${upgrade.levels[s.gear[upgrade.id]]}.`, 3); }
    else sfx.denied();
  } else if (action.startsWith('bait:')) {
    const bait = BAITS.find((b) => b.id === action.slice(5));
    if (bait && buyBait(s, bait)) { sfx.coin(); say(game, `${bait.name} on the hook. ${bait.note}`, 3.2); }
    else sfx.denied();
  } else if (action === 'nextday') {
    sellCreel(s);
    startNextDay(s);
    game.panel = null;
    nextCast(game);
    game.refreshAmbient();
    say(game, `Day ${s.day}. Mist on the Reedpond, log and gear kept.`, 4);
  }
  save();
}

let holding = false;

function pressDown(x, y) {
  holding = true;
  unlockAudio();
  if (game.panel) { panelAction(panelClick(game, x, y)); return; }
  for (const tab of SPOT_TABS) {
    if (x >= tab.x && x <= tab.x + tab.w && y >= tab.y && y <= tab.y + tab.h) { changeSpot(tab.spot); return; }
  }
  for (const b of HUD_BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { game.panel = b.id; return; }
  }
  const c = game.cast;
  if (c.phase === 'aim') beginCharge(game);
  else if (c.phase === 'waiting' || c.phase === 'bite') strike(game);
  else if (c.phase === 'fight' && c.fight) c.fight.reelHeld = true;
  else if ((c.phase === 'caught' || c.phase === 'escaped') && c.phaseTimer > 0.6) { nextCast(game); save(); }
}

function pressUp() {
  holding = false;
  const c = game.cast;
  if (c.phase === 'charging') releaseCast(game);
  if (c.phase === 'fight' && c.fight) c.fight.reelHeld = false;
}

canvas.addEventListener('pointermove', (event) => {
  const { x } = toGameCoords(event);
  game.cast.aimX = clamp(x, CAST_MIN_X, CAST_MAX_X);
});
canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGameCoords(event);
  pressDown(x, y);
});
addEventListener('pointerup', pressUp);

addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ') {
    event.preventDefault();
    pressDown(game.cast.aimX, WATER_Y);
  } else if (key === '1' || key === '2' || key === '3') changeSpot(Number(key) - 1);
  else if (key === 'b') game.panel = game.panel === 'shop' ? null : 'shop';
  else if (key === 'l') game.panel = game.panel === 'log' ? null : 'log';
  else if (key === 'h') game.panel = game.panel === 'help' ? null : 'help';
  else if (key === 'm') {
    game.state.muted = !game.state.muted;
    setMuted(game.state.muted);
    say(game, game.state.muted ? 'Sound off.' : 'Sound on.');
  } else if (key === 'escape') { if (game.panel !== 'summary') game.panel = null; }
  else if (key === 'enter') {
    if (game.panel === 'summary') panelAction('nextday');
    else if (['caught', 'escaped'].includes(game.cast.phase)) { nextCast(game); save(); }
  } else if (key === 'arrowleft' || key === 'a') game.cast.aimX = clamp(game.cast.aimX - 36, CAST_MIN_X, CAST_MAX_X);
  else if (key === 'arrowright' || key === 'd') game.cast.aimX = clamp(game.cast.aimX + 36, CAST_MIN_X, CAST_MAX_X);
});
addEventListener('keyup', (event) => {
  if (event.key === ' ') pressUp();
});

function updateAmbient(dt) {
  for (const a of game.ambient) {
    a.x += a.dir * a.speed * dt;
    if (a.x > W + 90) { a.x = -90; }
    if (a.x < 300) { a.dir = 1; }
    if (a.x > W - 60) { a.dir = -1; }
  }
  for (const p of game.particles) {
    p.age += dt;
    p.vy += (p.gravity ?? 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  game.particles = game.particles.filter((p) => p.age < p.life);
  for (const r of game.ripples) { r.age += dt; r.r += dt * 46; }
  game.ripples = game.ripples.filter((r) => r.age < r.life);
  if (game.cast.nibblePulse > 0) game.cast.nibblePulse = Math.max(0, game.cast.nibblePulse - dt * 2.4);
}

const status = document.getElementById('status');
let last = performance.now();
let statusTimer = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;
  if (!game.panel && !shot) updateCastAndFight(game, dt); // shot presets hold their moment
  updateAmbient(dt);
  drawScene(ctx, game);
  drawHud(ctx, game);
  drawPanel(ctx, game);
  statusTimer -= dt;
  if (statusTimer <= 0 && status) {
    statusTimer = 0.25;
    const s = game.state;
    status.textContent = `Lantern Tide, ${SPOTS[s.spot].name}, ${s.creel.length} fish in the creel, phase ${game.cast.phase}.`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
