// The big nights (Finn, 2026-12-24: "I kind of like this over-the-top thing where you can have a sunset and like the sunset's over
// the snow and there's the northern lights and the moon is somewhere and you can see the Milky Way and the stars ... the supercharged
// natural beauty moments are really wonderful. And don't overdo it"). One kind for each season; everything at once, from the last of
// the sun until past midnight. No rendering: main.js asks how much of it there is, sky.js draws it.
//
// Rare, and earned: `luck` fills with the weather you ride through and the hills you climb, and when it is full the next evening that
// will be dry anyway is one. It never changes the weather, so the forecast stays right, and the shops know about it that day.
// Never in the second story, whose own last sky is its own; and northern lights never come with mother-of-pearl clouds here.
import { CLIMATE, sunTimes, auroraAt, lifeOf } from './climate.js';
import { seasonAt } from './seasons.js';
import { minutesTo } from './clock.js';
import { skyFor } from './weather.js';

export const KINDS = {
  winter: 'a red sunset held over the snow, northern lights to the top of the sky, a full moon, the Milky Way',
  summer: 'the Milky Way, shooting stars by the handful, a storm far off flickering without a sound',
  autumn: 'a huge orange moon coming up as the sun goes down under a sky on fire',
  spring: 'a comet with its tail up over the last of the sunset, a thin moon beside it',
};
export const FULL = 45, FIRST = 20;       // what it takes, and what a new rider starts with
const UP = 5, SEEN = 20;                  // the hour people are up again, and the seconds under it that count as having seen it
const SKIES_OK = ['clear', 'fair', 'high', 'mackerel', 'broken'];

const own = s => s.bigsky ??= { luck: FIRST, night: null, kind: null, seen: 0 };
// A stretch ridden or walked: dt seconds, metres climbed. Rain and snow count a point a minute, grey and fog a third of one, a hundred metres up one.
export function earn(state, dt, climb = 0) {
  const B = own(state), W = state.weather;
  if (B.night == null) B.luck = Math.min(FULL, B.luck + dt / 60 * (W.raining ? 1 : W.sky === 'grey' || W.sky === 'fog' ? 0.33 : 0.1) + Math.max(0, climb) / 100);
}
// The evening a moment belongs to: after midnight it is still last night's.
export const nightOf = (n, h) => h < 12 ? n - 1 : n;
export function kindFor(t, C = CLIMATE) {
  const y = seasonAt(t, C), life = lifeOf(t, C);
  if (auroraAt(t, C) > 0.6 && (y.snow > 0.3 || !y.leaves)) return 'winter';
  if (y.turn > 0.3 && y.leaves > 0.25) return 'autumn';
  return life >= 2.8 && life < 6.4 ? 'summer' : 'spring';
}
// Whether the weather already planned stays dry, under a sky that lets it be seen, from one time to another (seconds from now).
export function dryThrough(W, from, to, showers = 1) {
  let t = (W.next ?? 0) / (W.raining ? 1 : showers), dry = !W.raining, sky = W.sky ?? 'fair';
  for (const s of [...(W.plan ?? []), null]) {
    if (t > from && !(dry && SKIES_OK.includes(sky))) return false;
    if (t >= to) return true;
    if (!s) return false;
    dry = !s.rain; sky = skyFor(s); t += s.len / (s.rain ? 1 : showers);
  }
  return false;
}
// Once a while (every second or so): decides in the day whether tonight is one, and calls it off, luck and all kept, if rain came after all.
export function decide(state, n, showers = 1, C = CLIMATE) {
  const B = own(state), h = state.clock, t = state.year, { set } = sunTimes(t, C), W = state.weather;
  if (B.night != null) {
    if (n > B.night + 1 || n > B.night && h >= UP) {                 // it was last night: what there is to say of it
      B.last = { n: B.night, kind: B.kind, saw: (B.up ?? 0) >= SEEN, beside: B.beside ?? [], told: [] };
      B.night = B.kind = null; B.seen++; return '';
    }
    if (h > 12 && h < set - 0.2 && !dryThrough(W, minutesTo(h, set, t, state.settings) * 60, minutesTo(h, set, t, state.settings) * 60 + 60, showers) || W.raining && h > set - 0.2 && h < set + 1) { B.night = B.kind = null; B.luck = FULL; return 'off'; }
    return '';
  }
  if (B.luck < FULL || h < 9 || h > set - 0.6) return '';
  const from = minutesTo(h, set - 0.3, t, state.settings) * 60, to = minutesTo(h, set + 3, t, state.settings) * 60 + 90;
  if (!dryThrough(W, from, to, showers)) return '';
  B.night = n; B.kind = kindFor(t, C); B.luck = 0; B.up = 0; B.beside = [];
  return 'on';
}
// You are out under it: dt seconds more, with these riders stood by you (ids).
export function watch(state, dt, ids = []) {
  const B = own(state);
  B.up = (B.up ?? 0) + dt; B.beside ??= [];
  for (const id of ids) if (!B.beside.includes(id)) B.beside.push(id);
}
// The big night just gone, all of the day after it, or null: { n, kind, saw: you were out under it, beside, told }.
export const lastNight = (state, n) => { const L = state.bigsky?.last; return L && n === L.n + 1 && state.clock >= UP ? L : null; };
// How much of it there is now, 0 to 1: coming in as the sun reaches the horizon, whole by the time it is down, gone by two.
const S = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export function amount(state, n, C = CLIMATE) {
  const B = state.bigsky, h = state.clock;
  if (B?.night == null || nightOf(n, h) !== B.night) return 0;
  if (h < 12) return 1 - S(0.5, 2, h);
  const { set } = sunTimes(state.year, C);
  return S(set - 0.35, set + 0.25, h);
}
