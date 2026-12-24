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

import { CLIMATE } from './climate.js';
import * as US from './units.js';

export const KINDS = {
  passing: { name: 'a passing shower', lo: 30, hi: 90 },
  shower: { name: 'a shower', lo: 120, hi: 240 },
  steady: { name: 'steady rain', lo: 360, hi: 720 },
};
const dryLen = (r = Math.random) => 240 + 1080 * r() ** 1.3;
const rainKind = (r = Math.random) => { const x = r(); return x < (CLIMATE.brief ? 0.75 : 0.45) ? 'passing' : x < 0.85 || CLIMATE.brief ? 'shower' : 'steady'; };   // brief: Starling Island's rain (climate.js)
const spell = (rain, r = Math.random) => {
  if (!rain) return { rain: false, len: dryLen(r) };
  const kind = rainKind(r), K = KINDS[kind];
  return { rain: true, kind, len: K.lo + (K.hi - K.lo) * r() };
};

// The sky in a dry spell (2026-12-20, Finn: "different cloud types and fog ... just better weather"): clear, fair-weather
// heaps (the sky as it always was, and the sky of an old save), high thin cloud with a halo round the sun, grey overcast,
// or fog. It is read from the spell's length, not a fresh roll of the dice, so every plan and forecast stays as it was.
export const SKIES = {
  clear: { name: 'clear skies', p: 0.2 }, fair: { name: 'fair-weather clouds', p: 0.4 }, high: { name: 'high thin cloud', p: 0.15 },
  grey: { name: 'grey and overcast', p: 0.15 }, fog: { name: 'foggy', p: 0.1 },
};
// An island's climate can deal them its own odds (climate.js: Redwood Coast is the fog belt, Highland Isle is often grey, Strade
// Bianche and Volcano Isle mostly blue). The same spell's length picks it, so the forecast there still matches.
export function skyFor(s) {
  if (s.rain) return 'rain';
  let x = (Math.sin(s.len * 12.9898) * 43758.5453) % 1; x = x < 0 ? x + 1 : x;
  const odds = CLIMATE.odds;
  for (const [k, { p }] of Object.entries(SKIES)) if ((x -= odds?.[k] ?? p) < 0) return k;
  return 'fair';
}

// Keep three spells planned after the one now. Old saves ({ wet, raining, next }) get a plan on their first step.
function plan(W, r) {
  W.plan ??= [];
  while (W.plan.length < 3) W.plan.push(spell(!(W.plan.at(-1)?.rain ?? W.raining), r));
}

// Move the weather on by dt seconds. Returns 'start' or 'stop' on the step the rain does, else ''. start: begin a
// spell of rain now (?rain, for testing). r: a random source (check.mjs passes a seeded one).
export function stepWeather(W, dt, { start = false, r = Math.random } = {}) {
  plan(W, r);
  let changed = '';
  if (start && !W.raining) {
    const s = spell(true, r);
    Object.assign(W, { raining: true, kind: s.kind, next: s.len });
    W.plan = [spell(false, r)];
    plan(W, r);
    changed = 'start';
  } else if ((W.next -= dt) <= 0) {
    const s = W.plan.shift();
    Object.assign(W, { raining: s.rain, kind: s.kind || null, next: s.len, sky: skyFor(s), see: Math.abs(Math.sin(s.len * 7.31) * 9301) % 1 });   // see: how far a dry spell lets you see, 0 hazy to 1 crisp
    plan(W, r);
    changed = s.rain ? 'start' : 'stop';
  }
  W.wet = Math.max(0, Math.min(1, W.wet + dt * (W.raining ? 1 / 90 : -1 / 300)));
  // Puddles (world.PUDDLES): fill with how hard it is raining, full after two minutes of a shower (a passing
  // shower leaves them under half), and take fifteen minutes to dry, so they outlast the wet trails.
  W.puddles = Math.max(0, Math.min(1, (W.puddles || 0) + dt * (W.raining ? rainHeavy(W) / 120 : -1 / 900)));
  return changed;
}

// The spells from now to at least `secs` seconds on, as they will come: [{ in: seconds from now, len, rain, kind, sky }], the one now first. For whoever has to be
// right about tomorrow (the phone box, cozy.js). It only plans further ahead than stepWeather would have by now. brisk: how fast dry spells go (year.showers).
export function ahead(W, secs, { brisk = 1, r = Math.random } = {}) {
  plan(W, r);
  const out = [{ in: 0, len: (W.next ?? 0) / (W.raining ? 1 : brisk), rain: !!W.raining, kind: W.kind, sky: W.sky ?? 'fair' }];
  for (let i = 0; ; i++) {
    const last = out.at(-1), t = last.in + last.len; if (t > secs) return out;
    if (!W.plan[i]) W.plan.push(spell(!W.plan.at(-1).rain, r));
    const s = W.plan[i]; out.push({ in: t, len: s.len / (s.rain ? 1 : brisk), rain: s.rain, kind: s.kind, sky: skyFor(s) });
  }
}

// How hard the rain is falling, 0 to 1, for the rain drawn and the wind it brings: a passing shower is light.
export const rainHeavy = W => !W.raining ? 0 : W.kind === 'passing' ? 0.5 : W.kind === 'steady' ? 1 : 0.8;

// The forecast as a workshop would give it: about the next half hour, to the nearest minute, and the wind.
// wind is state.wind (wind.js) or null.
const mins = s => { const m = Math.max(1, Math.round(s / 60)); return m === 1 ? 'a minute' : `${m} minutes`; };
const about = s => s < 90 ? 'a minute or so' : `about ${mins(s)}`;
export function forecast(W, wind = null, fromWord = null) {
  plan(W);
  const lines = [];
  lines.push(W.raining ? `Raining now (${KINDS[W.kind ?? 'shower'].name}), clearing in ${about(W.next)}.` : `Dry now, ${SKIES[W.sky ?? 'fair'].name}${W.wet > 0.15 ? ', the trails still drying' : ''}.`);
  let t = W.next;
  for (const s of W.plan) {
    if (t > 40 * 60) break;
    lines.push(s.rain ? `In ${mins(t)}: ${KINDS[s.kind].name}, ${about(s.len)}.` : `In ${mins(t)}: dry again, ${SKIES[skyFor(s)].name}, for ${about(s.len)}.`);
    t += s.len;
  }
  if (wind) {
    const word = v => v < 1.5 ? 'calm' : v < 3.5 ? 'a light breeze' : v < 6 ? 'breezy' : 'windy';
    const trend = wind.goal > wind.speed + 0.8 ? ', picking up' : wind.goal < wind.speed - 0.8 ? ', easing' : '';
    lines.push(`Wind: ${word(wind.speed)}${wind.speed >= 1.5 && fromWord ? ` from the ${fromWord(wind.from)}` : ''}, ${US.mph(wind.speed)} mph in the open${trend}.`);
  }
  return lines;
}
