// Rain: when it comes and how long it stays, planned a few spells ahead so a forecast can be told truthfully.
// No rendering. main.js steps it and draws the rain; workshops read the forecast out (workshop.js Shop tab).
//
// Finn, 2026-12-19: "make the periodicity of the rain kind of random so that like sometimes there's really short
// rain and sometimes it rains for a little longer. Maybe you have like a little weather forecast". So a spell of
// rain is one of three kinds, and the dry gaps between run from a few minutes to most of twenty, mostly shortish:
//   a passing shower, 30-90 s (about 45% of spells): the trails only get damp (they soak through in 90 s);
//   a shower, 2-4 minutes (about 40%), as rain always was before;
//   steady rain, 6-12 minutes (about 15%): properly wet, with the wind up.
// Dry gaps are 4 to 22 minutes (240 + 1080 x^1.3 s, mean about 12). Rain is about a fifth of the time, as before.
//
// Finn, 2026-12-24: "have a bunch of nice variety in a way that makes sense". Three more kinds (drizzle, a thunderstorm, rain with the sun
// out), three more skies (broken cloud, a mackerel sky, tall clouds building), and one now follows from the one before, as it does
// outside: high thin cloud comes ahead of steady rain, tall clouds on a hot afternoon turn into thunder, a storm leaves clear air behind
// it, damp still nights leave fog, drizzle comes out of grey. Each is settled when it is planned (`s.sky`, `s.kind`), so the forecast holds.

import { CLIMATE } from './climate.js';
import * as US from './units.js';

// snow: what it is called when it comes down as snow.
export const KINDS = {
  passing: { name: 'a passing shower', snow: 'flurries', lo: 30, hi: 90 },
  shower: { name: 'a shower', snow: 'a snow shower', lo: 120, hi: 240 },
  steady: { name: 'steady rain', snow: 'steady snow', lo: 360, hi: 720 },
  drizzle: { name: 'drizzle', snow: 'light snow', lo: 180, hi: 420 },
  sun: { name: 'rain with the sun out', snow: 'flurries in the sunshine', lo: 45, hi: 110 },
  thunder: { name: 'a thunderstorm', snow: 'a snow squall', lo: 120, hi: 270 },
};
export const rainName = (kind, snowing = false) => { const K = KINDS[kind] ?? KINDS.shower; return snowing ? K.snow : K.name; };
const dryLen = (r = Math.random) => 240 + 1080 * r() ** 1.3;

// The sky in a dry spell (2026-12-20, Finn: "different cloud types and fog ... just better weather"): clear, fair-weather
// heaps (the sky as it always was, and the sky of an old save), high thin cloud with a halo round the sun, grey overcast,
// or fog; since 2026-12-24 also broken cloud (sun and shade racing over the hills), a mackerel sky, and tall clouds building. p: how
// often, of the first five; the last three are parts of those (PART), so an island's own odds need not know them.
export const SKIES = {
  clear: { name: 'clear skies', p: 0.2 }, fair: { name: 'fair-weather clouds', p: 0.4 }, high: { name: 'high thin cloud', p: 0.15 },
  grey: { name: 'grey and overcast', p: 0.15 }, fog: { name: 'foggy', p: 0.1 },
  broken: { name: 'sun and broken cloud', p: 0 }, mackerel: { name: 'a mackerel sky', p: 0 }, towers: { name: 'tall clouds building', p: 0 },
};
// An island's climate can deal them its own odds (climate.js: Redwood Coast is the fog belt, Highland Isle is often grey, Strade
// Bianche and Volcano Isle mostly blue).
// A spell planned before 2026-12-24 has no sky of its own: it is read from its length, as it always was.
export function skyFor(s) {
  if (s.rain) return 'rain';
  if (SKIES[s.sky]) return s.sky;
  let x = (Math.sin(s.len * 12.9898) * 43758.5453) % 1; x = x < 0 ? x + 1 : x;
  const odds = CLIMATE.odds;
  for (const [k, { p }] of Object.entries(SKIES)) if ((x -= odds?.[k] ?? p) < 0) return k;
  return 'fair';
}

// ---- What comes next ----
const pick = (odds, r) => { let x = r() * Object.values(odds).reduce((a, b) => a + b, 0); for (const [k, p] of Object.entries(odds)) if ((x -= p) < 0) return k; return Object.keys(odds).at(-1); };
const scaled = (odds, by = {}) => Object.fromEntries(Object.entries(odds).map(([k, p]) => [k, p * (by[k] ?? 1)]));
// Which rain a sky brings, and which sky a rain leaves, as so many times likelier than usual.
const RAIN = { passing: 0.38, shower: 0.32, steady: 0.13, drizzle: 0.07, sun: 0.1, thunder: 0 };
const BRINGS = {
  clear: { steady: 0.3, drizzle: 0, sun: 1.3 }, fair: { steady: 0.4, drizzle: 0.3, sun: 1.5 }, broken: { steady: 0.4, drizzle: 0.3, sun: 2 },
  high: { steady: 5, sun: 0.2, passing: 0.4 }, mackerel: { shower: 1.6, steady: 1.5, sun: 0.4 }, grey: { drizzle: 4, steady: 2, sun: 0, passing: 0.5 },
  fog: { drizzle: 4, steady: 0.6, passing: 0.7 }, towers: { shower: 0.5, passing: 0.3, steady: 0, drizzle: 0, sun: 0.3 },
};
const LEAVES = {
  passing: { clear: 0.8, fair: 1.3, grey: 0.7, fog: 0.8 }, shower: { clear: 1.1, high: 0.8 }, steady: { clear: 2, grey: 0.6, fog: 1.6, high: 0.3 },
  drizzle: { clear: 0.4, fair: 0.7, grey: 2.2, fog: 2 }, sun: { clear: 1.6, fair: 1.4, grey: 0.2, fog: 0.2 }, thunder: { clear: 3, fair: 1.2, grey: 0.3, high: 0.6 },
};
// at: the time it will be then, { h: hour, warm: 0 to 1 summer heat, cold: 0 to 1 } from outlook.js, or none (then it is nobody's season).
function spell(last, r, at = null) {
  if (!last.rain) {
    const sky = last.sky ?? skyFor(last), hot = at ? at.warm * (at.h > 11 && at.h < 21 ? 1 : 0.35) : 0;
    const kind = pick(CLIMATE.brief ? { passing: 0.7, sun: 0.2, shower: 0.1 } : scaled({ ...RAIN, thunder: (sky === 'towers' ? 2.2 : 0.2) * hot, steady: RAIN.steady * (1 - 0.6 * hot) }, BRINGS[sky]), r), K = KINDS[kind];
    return { rain: true, kind, len: K.lo + (K.hi - K.lo) * r() };
  }
  const len = dryLen(r), base = Object.fromEntries(['clear', 'fair', 'high', 'grey', 'fog'].map(k => [k, CLIMATE.odds?.[k] ?? SKIES[k].p]));
  const h = at?.h ?? 12, dawn = h > 3 && h < 9, noon = h > 10 && h < 18;
  let sky = pick(scaled(scaled(base, LEAVES[last.kind]), at ? { fog: dawn ? 2.5 : noon ? 0.35 : 1, clear: 1 + 0.5 * at.cold } : {}), r);
  const x = r();                                       // the parts of the first five
  if (sky === 'fair' && x < 0.3 || sky === 'grey' && x < 0.25) sky = 'broken';
  else if (sky === 'high' && x < 0.45) sky = 'mackerel';
  else if ((sky === 'fair' || sky === 'clear') && at && at.warm > 0.4 && h > 9 && h < 17 && x > 0.4) sky = 'towers';
  return { rain: false, len, sky };
}

// Keep three spells planned after the one now. Old saves ({ wet, raining, next }) get a plan on their first step. when(seconds): the
// time it will be that far on (outlook.js), if anyone can say.
function plan(W, r, when = null, least = 3) {
  W.plan ??= [];
  while (W.plan.length < least) {
    const last = W.plan.at(-1) ?? { rain: W.raining, kind: W.kind, sky: W.sky ?? 'fair' };
    W.plan.push(spell(last, r, when?.(Math.max(0, W.next ?? 0) + W.plan.reduce((n, s) => n + s.len, 0))));
  }
}

// The spells from now to at least `secs` seconds on, as they will come: [{ in: seconds from now, len, rain, kind, sky }], the one now first. For whoever
// has to be right about tomorrow. It only plans further ahead than stepWeather would have by now. brisk: how fast dry spells go (year.showers).
export function ahead(W, secs, { brisk = 1, r = Math.random, when = null } = {}) {
  const out = [{ in: 0, len: (W.next ?? 0) / (W.raining ? 1 : brisk), rain: !!W.raining, kind: W.kind, sky: W.sky ?? 'fair' }];
  for (let i = 0; ; i++) {
    const last = out.at(-1), t = last.in + last.len;
    plan(W, r, when, Math.max(3, i + 1));
    if (t > secs) return out;
    const s = W.plan[i]; out.push({ in: t, len: s.len / (s.rain ? 1 : brisk), rain: s.rain, kind: s.kind, sky: skyFor(s) });
  }
}

// Move the weather on by dt seconds. Returns 'start' or 'stop' on the step the rain does, else ''. start: begin a
// spell of rain now (?rain, for testing). r: a random source (check.mjs passes a seeded one).
export function stepWeather(W, dt, { start = false, r = Math.random, when = null } = {}) {
  plan(W, r, when);
  let changed = '';
  if (start && !W.raining) {
    const s = spell({ rain: false, sky: W.sky ?? 'fair' }, r, when?.(0));
    Object.assign(W, { raining: true, kind: s.kind, next: s.len });
    W.plan = [];
    plan(W, r, when);
    changed = 'start';
  } else if ((W.next -= dt) <= 0) {
    const s = W.plan.shift();
    // see: how far a dry spell lets you see, 0 hazy to 1 crisp. Rain washes the air; the longer and harder, the clearer after it.
    const washed = { steady: 0.35, thunder: 0.45, shower: 0.15 }[W.raining ? W.kind : ''] ?? 0;
    Object.assign(W, { raining: s.rain, kind: s.kind || null, next: s.len, sky: skyFor(s), see: Math.min(1, Math.abs(Math.sin(s.len * 7.31) * 9301) % 1 + washed), after: s.rain ? null : W.kind ?? null });
    plan(W, r, when);
    changed = s.rain ? 'start' : 'stop';
  }
  W.wet = Math.max(0, Math.min(1, W.wet + dt * (W.raining ? 1 / 90 : -1 / 300)));
  // Puddles (world.PUDDLES): fill with how hard it is raining, full after two minutes of a shower (a passing
  // shower leaves them under half), and take fifteen minutes to dry, so they outlast the wet trails.
  W.puddles = Math.max(0, Math.min(1, (W.puddles || 0) + dt * (W.raining ? rainHeavy(W) / 120 : -1 / 900)));
  return changed;
}

// How hard the rain is falling, 0 to 1, for the rain drawn and the wind it brings: a passing shower is light.
export const rainHeavy = W => !W.raining ? 0 : HEAVY[W.kind] ?? 0.8;
const HEAVY = { passing: 0.5, steady: 1, drizzle: 0.3, sun: 0.4, thunder: 1 };
// How much of the sky a rain takes, 0 to 1: rain with the sun out leaves nearly all of it.
export const rainVeil = W => W.kind === 'sun' ? 0.3 : 1;

// The forecast as a workshop would give it: about the next half hour, to the nearest minute, and the wind.
// wind is state.wind (wind.js) or null.
const mins = s => { const m = Math.max(1, Math.round(s / 60)); return m === 1 ? 'a minute' : `${m} minutes`; };
const about = s => s < 90 ? 'a minute or so' : `about ${mins(s)}`;
// snow(seconds): whether it will come down as snow that far on. showers: how fast dry spells run out this season (seasons.js), so the minutes are true.
export function forecast(W, wind = null, fromWord = null, { snow = () => false, showers = 1 } = {}) {
  plan(W, Math.random);
  const lines = [], dry = s => s / showers;
  let t = W.raining ? W.next : dry(W.next);
  lines.push(W.raining ? `${snow(0) ? 'Snowing' : 'Raining'} now (${rainName(W.kind, snow(0))}), clearing in ${about(t)}.` : `Dry now, ${SKIES[W.sky ?? 'fair'].name}${W.wet > 0.15 ? ', the trails still drying' : ''}.`);
  for (const s of W.plan) {
    if (t > 40 * 60) break;
    lines.push(s.rain ? `In ${mins(t)}: ${rainName(s.kind, snow(t))}, ${about(s.len)}.` : `In ${mins(t)}: dry again, ${SKIES[skyFor(s)].name}, for ${about(dry(s.len))}.`);
    t += s.rain ? s.len : dry(s.len);
  }
  if (wind) {
    const word = v => v < 1.5 ? 'calm' : v < 3.5 ? 'a light breeze' : v < 6 ? 'breezy' : 'windy';
    const trend = wind.goal > wind.speed + 0.8 ? ', picking up' : wind.goal < wind.speed - 0.8 ? ', easing' : '';
    lines.push(`Wind: ${word(wind.speed)}${wind.speed >= 1.5 && fromWord ? ` from the ${fromWord(wind.from)}` : ''}, ${US.mph(wind.speed)} mph in the open${trend}.`);
  }
  return lines;
}
