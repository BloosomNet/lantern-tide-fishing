// cast-and-fight.js — the feel of the game, in four beats.
// 1. Aim and charge: hold to bend the rod, release to throw the bobber.
// 2. Wait and read: nibbles telegraph, the real bite opens a strike window.
// 3. Strike: one click, inside the window, or the fish is gone.
// 4. Fight: hold to reel, ease off on the surge, keep tension in the green.

import { CAST_MAX_X, CAST_MIN_X, ROD_TIP, WATER_Y, clamp, depthForZone, zoneForX } from './layout.js';
import { pickBitingFish, rollWeight } from './species.js';
import { CAST_MINUTES, DAY_END, creelCapacity, recordCatch } from './state.js';
import { sfx } from './audio.js';

export function createCastState() {
  return {
    phase: 'aim',            // aim | charging | flying | waiting | bite | fight | caught | escaped | dayend
    aimX: 820,
    charge: 0,
    chargeDir: 1,
    bobber: { x: ROD_TIP.x, y: ROD_TIP.y + 26, vx: 0, vy: 0 },
    hook: { x: 0, y: 0 },
    zone: 1,
    waitTimer: 0,
    nibbleTimer: 0,
    nibblesLeft: 0,
    biteWindow: 0,
    biteTotal: 1,
    fishOn: null,            // species taking / on the hook
    fishWeight: 0,
    fishPos: { x: 0, y: 0, dir: -1 },
    fight: null,
    phaseTimer: 0,
    catchCard: null,
    message: '',
    messageTimer: 0,
  };
}

export function say(game, text, seconds = 2.6) {
  game.cast.message = text;
  game.cast.messageTimer = seconds;
}

function splash(game, x, y, count, colour) {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      x, y,
      vx: (game.rand() - 0.5) * 190,
      vy: -60 - game.rand() * 190,
      life: 0.55 + game.rand() * 0.4,
      age: 0,
      r: 1.6 + game.rand() * 2.8,
      colour,
      gravity: 520,
    });
  }
  game.ripples.push({ x, y: WATER_Y + 3, r: 6, age: 0, life: 1.4 });
}

export function beginCharge(game) {
  if (game.cast.phase !== 'aim') return;
  game.cast.phase = 'charging';
  game.cast.charge = 0;
  game.cast.chargeDir = 1;
}

export function releaseCast(game) {
  const c = game.cast;
  if (c.phase !== 'charging') return;
  const rodBonus = game.state.gear.rod * 46;
  const reach = CAST_MIN_X + (CAST_MAX_X + rodBonus - CAST_MIN_X) * c.charge;
  const targetX = clamp(Math.min(reach, c.aimX + 130), CAST_MIN_X, CAST_MAX_X);
  c.zone = zoneForX(targetX);
  c.bobber = { x: ROD_TIP.x, y: ROD_TIP.y + 10, vx: 0, vy: 0 };
  const flight = 0.85 + c.charge * 0.35;
  c.bobber.vx = (targetX - c.bobber.x) / flight;
  c.bobber.vy = (WATER_Y - c.bobber.y) / flight - 0.5 * 900 * flight;
  c.flightTime = flight;
  c.phase = 'flying';
  c.phaseTimer = 0;
  game.state.castsToday += 1;
  sfx.castWhoosh();
}

function landBobber(game) {
  const c = game.cast;
  c.bobber.y = WATER_Y;
  c.hook = { x: c.bobber.x, y: depthForZone(c.zone) };
  c.phase = 'waiting';
  c.waitTimer = 1.6 + game.rand() * 3.4;
  c.nibblesLeft = 1 + Math.floor(game.rand() * 3);
  c.nibbleTimer = 0.7 + game.rand() * 0.9;
  c.fishOn = pickBitingFish(game.state.spot, c.zone, game.state.hour, game.state.bait, game.rand);
  c.fishWeight = rollWeight(c.fishOn, game.rand);
  c.fishPos = { x: c.hook.x + 190 + game.rand() * 90, y: c.hook.y + 26, dir: -1 };
  splash(game, c.bobber.x, WATER_Y, 16, '#dff6ff');
  sfx.plop();
  say(game, 'Bobber down. Watch it — nibbles lie, the dip does not.');
}

export function strike(game) {
  const c = game.cast;
  if (c.phase === 'waiting') {
    // Struck at a nibble: the fish spooks, the cast is spent.
    c.phase = 'escaped';
    c.phaseTimer = 0;
    game.state.escapedToday += 1;
    splash(game, c.bobber.x, WATER_Y, 10, '#dff6ff');
    say(game, 'Too soon — that was only a nibble. It spooked.');
    advanceClock(game);
    return;
  }
  if (c.phase !== 'bite') return;
  const strength = c.fishOn.fight;
  c.phase = 'fight';
  c.fight = {
    distance: 44 + strength * 3,       // metres of line to win back
    tension: 0.42,
    stamina: 1,
    surge: 0,
    surgeTimer: 1.4 + game.rand() * 1.6,
    surgeWarn: 0,
    slackTimer: 0,
    dangerTimer: 0,
    reelHeld: false,
    clickTimer: 0,
  };
  splash(game, c.bobber.x, WATER_Y, 22, '#ffffff');
  sfx.strike();
  say(game, `Hooked! A ${c.fishOn.name} — hold to reel, ease off when it runs.`, 3.2);
}

function advanceClock(game) {
  game.state.hour += CAST_MINUTES / 60;
  if (game.state.hour >= DAY_END) {
    game.state.hour = DAY_END;
    game.cast.phase = 'dayend';
    game.panel = 'summary';
    sfx.dayEnd();
  }
}

function landFish(game) {
  const c = game.cast;
  const full = game.state.creel.length >= creelCapacity(game.state);
  if (full) {
    c.phase = 'escaped';
    c.phaseTimer = 0;
    say(game, 'Creel is full! Sell at the shop (B), then cast again.', 3.4);
    sfx.denied();
    advanceClock(game);
    return;
  }
  const { entry, isNew, isBest } = recordCatch(game.state, c.fishOn, c.fishWeight);
  c.catchCard = { species: c.fishOn, entry, isNew, isBest };
  c.phase = 'caught';
  c.phaseTimer = 0;
  splash(game, 430, WATER_Y, 34, '#ffffff');
  splash(game, 430, WATER_Y, 18, c.fishOn.body);
  sfx.splash();
  sfx.catchChime(c.fishOn.rarity === 'rare' || c.fishOn.rarity === 'legendary');
  advanceClock(game);
}

function loseFish(game, why) {
  const c = game.cast;
  c.phase = 'escaped';
  c.phaseTimer = 0;
  game.state.escapedToday += 1;
  say(game, why, 3.2);
  advanceClock(game);
}

export function updateCastAndFight(game, dt) {
  const c = game.cast;
  if (c.messageTimer > 0) c.messageTimer -= dt;

  if (c.phase === 'charging') {
    c.charge += c.chargeDir * dt * 0.85;
    if (c.charge >= 1) { c.charge = 1; c.chargeDir = -1; }
    if (c.charge <= 0.04 && c.chargeDir < 0) c.chargeDir = 1;
  }

  if (c.phase === 'flying') {
    c.phaseTimer += dt;
    c.bobber.vy += 900 * dt;
    c.bobber.x += c.bobber.vx * dt;
    c.bobber.y += c.bobber.vy * dt;
    if (c.bobber.y >= WATER_Y && c.bobber.vy > 0) landBobber(game);
  }

  if (c.phase === 'waiting') {
    // The fish drifts in under the hook while the bobber tells the story.
    c.fishPos.x += (c.hook.x + 34 - c.fishPos.x) * dt * 0.55;
    c.fishPos.y += (c.hook.y + 14 - c.fishPos.y) * dt * 0.8;
    c.nibbleTimer -= dt;
    if (c.nibbleTimer <= 0 && c.nibblesLeft > 0) {
      c.nibblesLeft -= 1;
      c.nibbleTimer = 0.8 + game.rand() * 1.1;
      c.nibblePulse = 1;
      game.ripples.push({ x: c.bobber.x, y: WATER_Y + 3, r: 4, age: 0, life: 1.1 });
      sfx.nibble();
    }
    c.waitTimer -= dt;
    if (c.waitTimer <= 0) {
      c.phase = 'bite';
      c.biteTotal = 0.95 + game.state.gear.boots * 0.22 - c.fishOn.fight * 0.028;
      c.biteWindow = c.biteTotal;
      c.fishPos.x = c.hook.x + 26;
      c.fishPos.y = c.hook.y + 8;
      game.ripples.push({ x: c.bobber.x, y: WATER_Y + 3, r: 8, age: 0, life: 1.5 });
      sfx.bite();
      say(game, 'BITE! Strike now — click or Space!', 1.4);
    }
  }

  if (c.phase === 'bite') {
    c.biteWindow -= dt;
    c.fishPos.x -= dt * 26;
    if (c.biteWindow <= 0) loseFish(game, `It tasted the ${game.state.bait} and left. Strike on the dip.`);
  }

  if (c.phase === 'fight') updateFight(game, dt);

  if (c.phase === 'caught' || c.phase === 'escaped') {
    c.phaseTimer += dt;
  }
}

function updateFight(game, dt) {
  const c = game.cast;
  const f = c.fight;
  const strength = c.fishOn.fight;
  const lineBonus = game.state.gear.line * 0.14;
  const rodSoftness = 1 - game.state.gear.rod * 0.16;

  // Surges: telegraphed, then the fish runs. Reeling through one spikes tension.
  f.surgeTimer -= dt;
  if (f.surgeTimer <= 0.55 && f.surge === 0) f.surgeWarn = 1;
  if (f.surgeTimer <= 0 && f.surge === 0) {
    f.surge = 0.55 + strength * 0.045;
    f.surgeWarn = 0;
    sfx.surge();
  }
  if (f.surge > 0) {
    f.surge -= dt;
    f.distance += dt * (1.1 + strength * 0.3) * (f.reelHeld ? 0.35 : 1);
    if (f.surge <= 0) { f.surge = 0; f.surgeTimer = 2.3 + game.rand() * 2.2 - strength * 0.09; }
  }

  if (f.reelHeld) {
    const gain = (11.5 - strength * 0.42) * (0.6 + f.stamina * 0.4);
    f.distance -= gain * dt;
    f.tension += dt * (0.32 + strength * 0.04 + (f.surge > 0 ? 1.05 : 0)) * rodSoftness;
    f.clickTimer -= dt;
    if (f.clickTimer <= 0) { f.clickTimer = 0.09; sfx.reelClick(); }
    if (game.rand() < dt * 7) splash(game, c.fishPos.x, WATER_Y, 3, '#dff6ff');
  } else {
    f.tension -= dt * 0.62;
    f.distance += dt * 0.7;
  }
  f.tension = clamp(f.tension, 0, 1.15);

  // The green band is where the fish tires; red breaks line, slack shakes hooks.
  const inGreen = f.tension > 0.34 && f.tension < 0.78 + lineBonus;
  if (inGreen && f.reelHeld) f.stamina = clamp(f.stamina - dt * (0.27 - strength * 0.013), 0, 1);
  if (f.tension > 0.92 + lineBonus) {
    f.dangerTimer += dt;
    if (f.dangerTimer > 0.55) { sfx.snap(); loseFish(game, 'The line sang, then snapped. Ease off in the red.'); return; }
  } else f.dangerTimer = Math.max(0, f.dangerTimer - dt * 2);
  if (f.tension < 0.12) {
    f.slackTimer += dt;
    if (f.slackTimer > 1.6) { loseFish(game, 'Slack line — it shook the hook free.'); return; }
  } else f.slackTimer = 0;

  // The fish itself: closer and higher as distance falls, thrashing on surges.
  const t = clamp(1 - f.distance / 100, 0, 1);
  c.fishPos.x = 1020 - t * 560 + Math.sin(game.time * (f.surge > 0 ? 9 : 3.2)) * (f.surge > 0 ? 26 : 12);
  c.fishPos.y = depthForZone(c.zone) - t * 150 + Math.cos(game.time * 2.6) * 12;
  c.bobber.x = c.fishPos.x - 30;
  c.bobber.y = WATER_Y;
  c.hook = { x: c.fishPos.x - 24, y: c.fishPos.y - 6 };

  if (f.distance <= 4 || (f.stamina <= 0 && f.distance <= 26)) landFish(game);
}

export function nextCast(game) {
  const c = game.cast;
  if (game.state.hour >= DAY_END) { c.phase = 'dayend'; game.panel = 'summary'; return; }
  c.phase = 'aim';
  c.charge = 0;
  c.catchCard = null;
  c.fishOn = null;
  c.fight = null;
  c.bobber = { x: ROD_TIP.x, y: ROD_TIP.y + 26, vx: 0, vy: 0 };
}
