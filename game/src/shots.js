// shots.js — screenshot presets (?shot=cover|bite|shop|catch&seed=1).
// Each preset is a real moment of the game arranged through its own state:
// the cover fight, a dawn bite, the noon shop, and a landed catch.

import { speciesById } from './state.js';

function fillCreel(state, items) {
  state.creel = items.map(([id, weight]) => {
    const f = speciesById(id);
    return { speciesId: id, weight, length: 30, value: Math.round(f.value * weight), hour: state.hour };
  });
}

function fillLog(state, entries) {
  for (const [id, count, best] of entries) {
    state.log[id] = { count, bestWeight: best, bestLength: 34 };
  }
}

export function applyShotPreset(game, name) {
  const s = game.state;
  const c = game.cast;
  if (name === 'cover') {
    s.spot = 2; s.hour = 18.35; s.coins = 286; s.castsToday = 15; s.caughtToday = 9; s.escapedToday = 2;
    s.gear = { rod: 1, line: 1, creel: 1, boots: 1 };
    s.bait = 'glow'; s.ownedBaits = ['worm', 'spoon', 'glow'];
    fillCreel(s, [['embertetra', 0.12], ['violetperch', 0.94], ['lanterneel', 1.21], ['moonscale', 1.84], ['sunperch', 0.36], ['mirrorcarp', 2.41], ['violetperch', 0.67]]);
    fillLog(s, [['sunperch', 4, 0.4], ['mirrorcarp', 2, 2.41], ['embertetra', 3, 0.13], ['violetperch', 3, 0.94], ['lanterneel', 1, 1.21], ['moonscale', 1, 1.84], ['goldkoi', 1, 1.12], ['azuretang', 2, 0.55]]);
    c.phase = 'fight';
    c.fishOn = speciesById('heartlantern');
    c.fishWeight = 1.62;
    c.zone = 2;
    c.fishPos = { x: 788, y: 468, dir: -1 };
    c.bobber = { x: 758, y: 338 };
    c.hook = { x: 764, y: 462 };
    c.fight = { distance: 34, tension: 0.66, stamina: 0.38, surge: 0, surgeTimer: 2, surgeWarn: 1, slackTimer: 0, dangerTimer: 0, reelHeld: true, clickTimer: 0 };
    c.message = 'Hooked! A Heart Lantern — it is about to RUN, ease off!';
    c.messageTimer = 99;
  } else if (name === 'bite') {
    s.spot = 0; s.hour = 6.4; s.coins = 74; s.castsToday = 3; s.caughtToday = 2;
    fillCreel(s, [['sunperch', 0.34], ['reedminnow', 0.11]]);
    fillLog(s, [['sunperch', 1, 0.34], ['reedminnow', 1, 0.11]]);
    c.phase = 'bite';
    c.fishOn = speciesById('goldkoi');
    c.fishWeight = 1.48;
    c.zone = 2;
    c.bobber = { x: 1018, y: 338 };
    c.hook = { x: 1018, y: 588 };
    c.fishPos = { x: 1046, y: 596, dir: -1 };
    c.biteTotal = 1; c.biteWindow = 0.72;
    c.message = 'BITE! Strike now — click or Space!';
    c.messageTimer = 99;
  } else if (name === 'shop') {
    s.spot = 1; s.hour = 13.2; s.coins = 412; s.castsToday = 11; s.caughtToday = 8;
    s.gear = { rod: 1, line: 0, creel: 1, boots: 0 };
    s.bait = 'spoon'; s.ownedBaits = ['worm', 'spoon'];
    fillCreel(s, [['clownband', 0.24], ['azuretang', 0.58], ['parrotfish', 1.36], ['silverdart', 0.82], ['coralgrouper', 3.9], ['sailfin', 2.64]]);
    fillLog(s, [['clownband', 3, 0.27], ['azuretang', 2, 0.58], ['parrotfish', 1, 1.36], ['silverdart', 2, 0.82], ['coralgrouper', 1, 3.9], ['sailfin', 1, 2.64], ['sunperch', 2, 0.38], ['mirrorcarp', 1, 1.9]]);
    c.phase = 'aim';
    game.panel = 'shop';
  } else if (name === 'catch') {
    s.spot = 1; s.hour = 14.6; s.coins = 198; s.castsToday = 12; s.caughtToday = 8; s.escapedToday = 1;
    s.gear = { rod: 1, line: 1, creel: 1, boots: 1 };
    s.bait = 'spoon'; s.ownedBaits = ['worm', 'spoon'];
    fillCreel(s, [['clownband', 0.2], ['azuretang', 0.5], ['parrotfish', 1.1], ['silverdart', 0.7], ['sailfin', 3.12]]);
    fillLog(s, [['clownband', 2, 0.24], ['azuretang', 2, 0.58], ['parrotfish', 1, 1.36], ['silverdart', 1, 0.82], ['sailfin', 1, 3.12], ['sunperch', 2, 0.38]]);
    const species = speciesById('sailfin');
    c.phase = 'caught';
    c.fishOn = species;
    c.catchCard = {
      species,
      entry: { speciesId: 'sailfin', weight: 3.12, length: 71.4, value: 265, hour: 14.6 },
      isNew: true, isBest: true,
    };
    c.message = '';
    c.messageTimer = 0;
  }
  game.refreshAmbient();
}
