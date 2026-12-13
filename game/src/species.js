// species.js — the three waters of Lantern Tide and every fish that lives in them.
// A species carries its look (body plan, colours, markings), where and when it
// feeds, how hard it fights, and what the shop pays for it by weight.

export const SPOTS = [
  {
    id: 'reedpond',
    name: 'Dawn Reedpond',
    short: 'Reedpond',
    note: 'Still fresh water. Gentle fish, honest bites.',
    sky: ['#2e4a7a', '#7fb0d8', '#f7c98b'],
    sun: { x: 1010, y: 150, r: 44, colour: '#ffd9a0' },
    hills: ['#3d5a73', '#2c465c'],
    water: ['#3f8ea6', '#1d5d78', '#123c55'],
    bed: '#274b4a',
    plants: '#2e7d5b',
    accent: '#ffb86b',
    depthLabel: 'reed shallows → lily deep',
  },
  {
    id: 'coralcove',
    name: 'Noon Coral Cove',
    short: 'Coral Cove',
    note: 'Bright salt water. Fast, colourful, fussy.',
    sky: ['#2f9fd8', '#8fdcf2', '#e8fbff'],
    sun: { x: 640, y: 92, r: 40, colour: '#fff3b0' },
    hills: ['#5aa7a0', '#3d857e'],
    water: ['#35c4c9', '#1286a8', '#0b5578'],
    bed: '#d9c08a',
    plants: '#ff8fa3',
    accent: '#ffcf5c',
    depthLabel: 'sand flats → coral drop',
  },
  {
    id: 'lanterndeep',
    name: 'Dusk Lantern Deep',
    short: 'Lantern Deep',
    note: 'Dark water under paper lanterns. The rare ones glow.',
    sky: ['#1b1e4b', '#4b2e63', '#c65d3b'],
    sun: { x: 1040, y: 196, r: 52, colour: '#ff9e5e' },
    hills: ['#2c2450', '#1e1a3d'],
    water: ['#2a5d8a', '#173f66', '#0b2444'],
    bed: '#1c2f4a',
    plants: '#3f7d8c',
    accent: '#ffd166',
    depthLabel: 'lantern light → the black deep',
  },
];

// shape: 'round' | 'long' | 'flat' | 'eel' | 'ray' — the body plan render-fish draws.
// zone: 0 shallow, 1 mid, 2 deep. hours: [first, last] feeding window on the day clock.
// fight: 1 (a nod) .. 10 (a story). value: coins per kilogram at the shop.
export const FISH = [
  // Dawn Reedpond
  { id: 'sunperch', name: 'Sunperch', spot: 0, shape: 'round', body: '#f2a541', belly: '#ffe3ae', fin: '#d96f32', mark: 'stripes', size: [0.14, 0.42], zone: 0, hours: [6, 12], fight: 2, value: 18, rarity: 'common', blurb: 'Warm as toast, bold as a sparrow.' },
  { id: 'reedminnow', name: 'Reed Minnow', spot: 0, shape: 'long', body: '#b8d977', belly: '#eef7d0', fin: '#7fb069', mark: 'dots', size: [0.05, 0.16], zone: 0, hours: [6, 19], fight: 1, value: 10, rarity: 'common', blurb: 'A green comma that bites first.' },
  { id: 'mirrorcarp', name: 'Mirror Carp', spot: 0, shape: 'round', body: '#c98f4e', belly: '#f0d7a8', fin: '#8a5a33', mark: 'scales', size: [0.8, 3.4], zone: 1, hours: [7, 17], fight: 5, value: 26, rarity: 'uncommon', blurb: 'Big loose scales, slow strong runs.' },
  { id: 'pikelet', name: 'Pikelet', spot: 0, shape: 'long', body: '#5d8a5a', belly: '#d9e8c3', fin: '#3f6b45', mark: 'spots', size: [0.5, 1.9], zone: 1, hours: [6, 10], fight: 6, value: 34, rarity: 'uncommon', blurb: 'All teeth and first-light temper.' },
  { id: 'goldkoi', name: 'Gilded Koi', spot: 0, shape: 'round', body: '#f6c453', belly: '#fff1c9', fin: '#e07a3f', mark: 'patches', size: [0.6, 2.2], zone: 2, hours: [6, 8], fight: 4, value: 90, rarity: 'rare', blurb: 'Only feeds while the mist is on.' },
  { id: 'oldmoss', name: 'Old Mossback', spot: 0, shape: 'flat', body: '#4a6741', belly: '#a8b98a', fin: '#33482e', mark: 'moss', size: [2.2, 6.5], zone: 2, hours: [16, 19], fight: 8, value: 55, rarity: 'rare', blurb: 'The pond elder. Wears the pond.' },

  // Noon Coral Cove
  { id: 'clownband', name: 'Bandtail', spot: 1, shape: 'round', body: '#ff8c42', belly: '#fff4e0', fin: '#e56b2d', mark: 'bands', size: [0.08, 0.3], zone: 0, hours: [8, 18], fight: 2, value: 22, rarity: 'common', blurb: 'Stripes like a tiny lifeguard.' },
  { id: 'azuretang', name: 'Azure Tang', spot: 1, shape: 'flat', body: '#2d7dd2', belly: '#a8d8f0', fin: '#f2c14e', mark: 'sweep', size: [0.2, 0.7], zone: 1, hours: [9, 17], fight: 4, value: 38, rarity: 'common', blurb: 'A blue coin that darts sideways.' },
  { id: 'parrotfish', name: 'Parrotbeak', spot: 1, shape: 'round', body: '#3fbf8f', belly: '#c9f2dd', fin: '#e56399', mark: 'patches', size: [0.5, 1.8], zone: 1, hours: [10, 16], fight: 5, value: 44, rarity: 'uncommon', blurb: 'Crunches coral, fights in circles.' },
  { id: 'silverdart', name: 'Silver Dart', spot: 1, shape: 'long', body: '#cfd8dc', belly: '#ffffff', fin: '#90a4ae', mark: 'stripe', size: [0.3, 1.1], zone: 0, hours: [6, 19], fight: 6, value: 40, rarity: 'uncommon', blurb: 'Hooks itself, then leaves fast.' },
  { id: 'coralgrouper', name: 'Coral Grouper', spot: 1, shape: 'round', body: '#b5654d', belly: '#e8c4a8', fin: '#7d4030', mark: 'spots', size: [1.4, 5.2], zone: 2, hours: [11, 18], fight: 8, value: 62, rarity: 'rare', blurb: 'Sits in a doorway and owns it.' },
  { id: 'sailfin', name: 'Sailfin Runner', spot: 1, shape: 'long', body: '#4361ee', belly: '#c7d2fe', fin: '#7209b7', mark: 'sail', size: [1.0, 3.8], zone: 2, hours: [12, 15], fight: 9, value: 85, rarity: 'rare', blurb: 'Noon only. Runs for the horizon.' },

  // Dusk Lantern Deep
  { id: 'embertetra', name: 'Ember Tetra', spot: 2, shape: 'long', body: '#e4572e', belly: '#ffd9a0', fin: '#f2a541', mark: 'glowdots', size: [0.04, 0.14], zone: 0, hours: [15, 19], fight: 1, value: 30, rarity: 'common', blurb: 'A spark with fins, near the lanterns.' },
  { id: 'violetperch', name: 'Violet Perch', spot: 2, shape: 'round', body: '#7b5ea7', belly: '#d6c6f0', fin: '#4b2e63', mark: 'stripes', size: [0.3, 1.2], zone: 1, hours: [14, 19], fight: 5, value: 52, rarity: 'uncommon', blurb: 'Dusk-coloured, dusk-tempered.' },
  { id: 'lanterneel', name: 'Lantern Eel', spot: 2, shape: 'eel', body: '#2a9d8f', belly: '#bfe8dd', fin: '#1d6f65', mark: 'glowdots', size: [0.4, 1.6], zone: 1, hours: [16, 19], fight: 6, value: 70, rarity: 'uncommon', blurb: 'Carries its own light down the line.' },
  { id: 'moonscale', name: 'Moonscale', spot: 2, shape: 'flat', body: '#dfe6f5', belly: '#ffffff', fin: '#93a8d8', mark: 'scales', size: [0.7, 2.6], zone: 2, hours: [17, 19], fight: 7, value: 110, rarity: 'rare', blurb: 'Pale as the moon it waits for.' },
  { id: 'abyssray', name: 'Abyss Ray', spot: 2, shape: 'ray', body: '#33415c', belly: '#8fa3c7', fin: '#1d273d', mark: 'glowdots', size: [1.8, 6.0], zone: 2, hours: [17, 19], fight: 9, value: 130, rarity: 'legendary', blurb: 'A slow wing in black water.' },
  { id: 'heartlantern', name: 'Heart Lantern', spot: 2, shape: 'round', body: '#ef476f', belly: '#ffd6e0', fin: '#c9184a', mark: 'glowheart', size: [0.5, 1.9], zone: 2, hours: [18, 19], fight: 8, value: 200, rarity: 'legendary', blurb: 'Glows where its heart is. Last light only.' },
];

export const RARITY_COLOUR = {
  common: '#cfd8dc', uncommon: '#7fd08c', rare: '#5ec8e6', legendary: '#ffd166',
};

export function fishAtSpot(spotIndex) {
  return FISH.filter((f) => f.spot === spotIndex);
}

// Pick the fish that takes the bait: the spot's table, weighted by depth zone,
// feeding hours, and the bait on the hook. Farther casts reach deeper zones.
export function pickBitingFish(spotIndex, zone, hour, baitId, rand) {
  const table = fishAtSpot(spotIndex).map((f) => {
    let w = f.rarity === 'common' ? 30 : f.rarity === 'uncommon' ? 16 : f.rarity === 'rare' ? 6 : 2.2;
    w *= f.zone === zone ? 3.2 : Math.abs(f.zone - zone) === 1 ? 0.8 : 0.18;
    const feeding = hour >= f.hours[0] && hour <= f.hours[1];
    w *= feeding ? 1.6 : 0.12;
    if (baitId === 'glow' && (f.mark.startsWith('glow') || f.rarity === 'legendary')) w *= 3.4;
    if (baitId === 'spoon' && f.fight >= 6) w *= 2.4;
    if (baitId === 'worm' && f.rarity === 'common') w *= 1.7;
    return { f, w };
  });
  let total = table.reduce((s, t) => s + t.w, 0);
  let roll = rand() * total;
  for (const t of table) { roll -= t.w; if (roll <= 0) return t.f; }
  return table[0].f;
}

export function rollWeight(species, rand) {
  const [lo, hi] = species.size;
  const t = Math.pow(rand(), 1.6); // most fish modest, a few are stories
  return Math.round((lo + (hi - lo) * t) * 100) / 100;
}

export function lengthFor(species, weightKg) {
  const base = species.shape === 'eel' ? 46 : species.shape === 'ray' ? 58 : 24;
  return Math.round(base * Math.cbrt(weightKg + 0.12) * 10) / 10;
}
