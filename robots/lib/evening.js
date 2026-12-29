// What a sunset is like, and the moon's nights. No rendering: sky.js draws what this says, outlook.js tells the shops.
//
// Finn, 2026-12-24: "sunset should be ... more dramatic and beautiful with various different types of clouds. Like there's so many
// different types of sunsets, you know, that are framed by the clouds and the angle of the sun ... and how a sunset evolves through
// the night". The clouds of the day pick which one you get. Four evenings in ten or so stay plain, so the good ones count.
//
// fire: how strong its colours are (1: a good one). hue: 1 gold, 0 orange, -1 pink. bank: a dark bank of far cloud standing on the
// horizon under it, with a bright edge, 0 to 1. slit: under a grey deck, a clear strip along the west that the sun drops into and lights
// the whole deck from below. name: what the forecast calls it.
export const SUNSETS = {
  plain:  { fire: 0.4,  hue: 0.2,  bank: 0.15, slit: 0, name: '' },
  gold:   { fire: 0.8,  hue: 1,    bank: 0.35, slit: 0, name: 'a gold one' },
  ember:  { fire: 1.05, hue: 0,    bank: 0.6,  slit: 0, name: 'a red one' },
  rose:   { fire: 1,    hue: -1,   bank: 0.3,  slit: 0, name: 'a pink one' },
  slit:   { fire: 1.15, hue: -0.1, bank: 0,    slit: 1, name: 'grey till the very end, then keep looking' },
  storm:  { fire: 1.1,  hue: 0.45, bank: 1,    slit: 0, name: 'a wild one' },
  grand:  { fire: 1.3,  hue: -0.35, bank: 0.45, slit: 0, name: 'worth staying up for' },
};
// Which sky gives which, and how often. High thin cloud, mackerel and broken cloud are what the sun lights from below, so they make the
// best; an empty sky is clean but quiet, and fog has none.
const FROM = {
  clear: { plain: 0.45, gold: 0.4, rose: 0.15 },
  fair: { plain: 0.45, gold: 0.25, ember: 0.3 },
  broken: { plain: 0.25, gold: 0.15, ember: 0.45, storm: 0.15 },
  towers: { plain: 0.2, gold: 0.35, storm: 0.45 },
  high: { plain: 0.25, ember: 0.25, rose: 0.5 },
  mackerel: { plain: 0.15, ember: 0.5, rose: 0.35 },
  grey: { plain: 0.7, slit: 0.3 },
  fog: { plain: 1 },
  rain: { plain: 0.75, slit: 0.25 },
};
const hash = x => { const v = Math.sin(x * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); };
// n: which day it is (weekend.js); am: its sunrise. Always the same answer for the same evening and sky, so a forecast can say it.
export function sunsetFor(n, sky = 'fair', am = false) {
  let x = hash(n * 1.7 + (am ? 0.5 : 0));
  for (const [k, p] of Object.entries(FROM[sky] ?? FROM.fair)) if ((x -= p) < 0) return k;
  return 'plain';
}

// The colour of a low sun's light on something it stands e degrees above the horizon of: cloud high up still sees it when the
// ground no longer does. White, gold, orange, red, and last magenta, then nothing. The same sum is in sky.js's shaders (wlLow).
const S = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export function lowSun(e, hue = 0, out = [0, 0, 0]) {
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  let c = mix([1, 0.3, 0.1], [1, 0.56, 0.2], S(-0.5, 3, e));
  c = mix(c, [1, 0.8, 0.5], S(2.5, 8, e)); c = mix(c, [1, 0.95, 0.86], S(8, 16, e));
  c = mix([0.8, 0.16, 0.3], c, S(-2.5, 0, e));
  const warm = 1 - S(6, 12, e), on = S(-4, -1, e);
  c[1] += warm * (hue > 0 ? 0.14 : 0.03) * hue; c[2] += warm * (hue < 0 ? -0.24 : -0.02) * hue;
  for (let i = 0; i < 3; i++) out[i] = c[i] * on;
  return out;
}

// The moon goes round in MOON days. phase: 0 new, 0.5 full, 1 new again; it goes on evenly, through midnight too.
export const MOON = 8;
export const phaseAt = (n, hour) => (((n + hour / 24) / MOON) % 1 + 1) % 1;
export const litOf = phase => (1 - Math.cos(phase * 2 * Math.PI)) / 2;      // how much of its face is lit
export const moonName = p => ['a new moon', 'a thin moon', 'half a moon', 'a fat moon', 'a full moon', 'a fat moon', 'half a moon', 'a thin moon'][Math.round(p * 8) % 8];
