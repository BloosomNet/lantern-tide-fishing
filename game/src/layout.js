// layout.js — the fixed stage every other file agrees on.
// A side view with the water cut open: sky and dock above the surface line,
// the whole underwater world visible below it, so the fish are always in frame.

export const W = 1280;
export const H = 720;
export const WATER_Y = 338;          // the surface line
export const BED_Y = 692;            // the bottom of the water
export const DOCK_X = 288;           // end of the dock the fisher stands on
export const FISHER_X = 232;
export const FISHER_Y = WATER_Y - 6; // feet on the dock boards
export const ROD_TIP = { x: 386, y: 196 };
export const CAST_MIN_X = 470;       // nearest splash a cast can land
export const CAST_MAX_X = 1210;      // farthest, before rod upgrades

export function zoneForX(x) {
  if (x < 700) return 0;
  if (x < 960) return 1;
  return 2;
}

export const ZONE_NAMES = ['shallows', 'mid-water', 'the deep'];

export function depthForZone(zone) {
  return [452, 540, 622][zone];
}

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
