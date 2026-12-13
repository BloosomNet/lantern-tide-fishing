// state.js — one day on the water: clock, creel, coins, gear, and the catch log.
// Everything the shop and log panels show is read from here, and every coin the
// day was worth is added up here.

import { FISH, lengthFor } from './species.js';

export const DAY_START = 6;      // 06:00, mist on the reedpond
export const DAY_END = 19;       // 19:00, lanterns lit, last light
export const CAST_MINUTES = 35;  // a cast, a wait, a fight: about half an hour

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', cost: 0, note: 'Common fish love it. Free forever.' },
  { id: 'spoon', name: 'Golden Spoon', cost: 60, note: 'Flash that strong fighters chase.' },
  { id: 'glow', name: 'Glow Lure', cost: 90, note: 'Calls the glowing deep ones up.' },
];

export const UPGRADES = [
  { id: 'rod', name: 'Bamboo Rod', levels: ['Willow switch', 'Split bamboo', 'Carbon whisper'], prices: [0, 70, 160], note: 'Longer casts, softer tension spikes.' },
  { id: 'line', name: 'Line', levels: ['Cotton thread', 'Braided silk', 'Moonwire'], prices: [0, 55, 140], note: 'Holds more tension before it sings.' },
  { id: 'creel', name: 'Creel', levels: ['Cloth sack · 6', 'Wicker creel · 10', 'Iced chest · 16'], prices: [0, 50, 120], note: 'Room for more of the day.' },
  { id: 'boots', name: 'Waders', levels: ['Bare feet', 'Reed waders', 'Deep waders'], prices: [0, 45, 110], note: 'Steadier strike window, calmer reel.' },
];

export function createDayState() {
  return {
    day: 1,
    hour: DAY_START,
    spot: 0,
    coins: 40,
    earnedToday: 0,
    castsToday: 0,
    caughtToday: 0,
    escapedToday: 0,
    creel: [],            // { speciesId, weight, length, value, hour }
    log: {},              // speciesId -> { count, bestWeight, bestLength }
    gear: { rod: 0, line: 0, creel: 0, boots: 0 },
    bait: 'worm',
    ownedBaits: ['worm'],
    bestCatch: null,
    muted: false,
  };
}

export function clockLabel(hour) {
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function creelCapacity(state) {
  return [6, 10, 16][state.gear.creel];
}

export function creelValue(state) {
  return state.creel.reduce((s, c) => s + c.value, 0);
}

export function speciesById(id) {
  return FISH.find((f) => f.id === id);
}

export function valueOf(species, weightKg) {
  return Math.max(2, Math.round(species.value * weightKg));
}

// Record a landed fish. Returns what the catch card needs to celebrate.
export function recordCatch(state, species, weightKg) {
  const entry = {
    speciesId: species.id,
    weight: weightKg,
    length: lengthFor(species, weightKg),
    value: valueOf(species, weightKg),
    hour: state.hour,
  };
  const before = state.log[species.id];
  const isNew = !before;
  const isBest = !before || weightKg > before.bestWeight;
  state.log[species.id] = {
    count: (before?.count ?? 0) + 1,
    bestWeight: Math.max(before?.bestWeight ?? 0, weightKg),
    bestLength: Math.max(before?.bestLength ?? 0, entry.length),
  };
  state.creel.push(entry);
  state.caughtToday += 1;
  if (!state.bestCatch || entry.value > state.bestCatch.value) state.bestCatch = entry;
  return { entry, isNew, isBest };
}

export function sellCreel(state) {
  const total = creelValue(state);
  const count = state.creel.length;
  state.coins += total;
  state.earnedToday += total;
  state.creel = [];
  return { total, count };
}

export function nextUpgrade(state, upgrade) {
  const level = state.gear[upgrade.id];
  if (level >= upgrade.levels.length - 1) return null;
  return { level: level + 1, name: upgrade.levels[level + 1], price: upgrade.prices[level + 1] };
}

export function buyUpgrade(state, upgrade) {
  const next = nextUpgrade(state, upgrade);
  if (!next || state.coins < next.price) return false;
  state.coins -= next.price;
  state.gear[upgrade.id] = next.level;
  return true;
}

export function buyBait(state, bait) {
  if (state.ownedBaits.includes(bait.id)) { state.bait = bait.id; return true; }
  if (state.coins < bait.cost) return false;
  state.coins -= bait.cost;
  state.ownedBaits.push(bait.id);
  state.bait = bait.id;
  return true;
}

export function speciesDiscovered(state) {
  return Object.keys(state.log).length;
}

// The day's verdict, for the summary panel: what the day was worth, graded.
export function dayGrade(state) {
  const worth = state.earnedToday + creelValue(state);
  const kinds = speciesDiscovered(state);
  const score = worth + kinds * 25 + state.caughtToday * 6;
  const grade = score >= 650 ? 'S' : score >= 420 ? 'A' : score >= 260 ? 'B' : score >= 140 ? 'C' : 'D';
  return { worth, kinds, score, grade };
}

export function startNextDay(state) {
  state.day += 1;
  state.hour = DAY_START;
  state.spot = 0;
  state.earnedToday = 0;
  state.castsToday = 0;
  state.caughtToday = 0;
  state.escapedToday = 0;
  state.bestCatch = null;
}
