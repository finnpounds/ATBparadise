// How the day and the year go by (Finn, 2026-12-22: "a month per day could be cool ... I think the shorter nights overall are nice
// ... it is at its core the best day ever ... maybe 30 or 28"). No rendering, no imports from the game but the sun and the seasons.
//
// The clock (state.clock, 0 to 24, one for every island) doesn't run evenly: slowest while the sun is low, quicker once it is dark,
// quickest in the small hours. PACE is how long a game hour lasts beside an hour of full daylight; a whole day is always
// settings.dayMinutes real minutes (seasons.js; 30 unless changed). Because it goes by the island's own sun (climate.js), a Hebridean
// June is mostly long golden evening and a tropical sunset is over quickly.
//
// The month turns over in the small hours, once a day (settings.monthDays days to a month; 1 unless changed), so a day has one
// month from morning to bed time and the change is there when you wake. With day and night off there is no night to do it in:
// the year then goes by evenly (main.js).
import { CLIMATE, sunAt, sunTimes, lifeOf, auroraAt } from './climate.js';
import { MONTHS, dayMinutes, monthDays, seasonAt } from './seasons.js';

export const PACE = {
  gold: 1.34,       // the sun between 6 degrees under the horizon and 8 over it
  sunset: 1.9,      // the evening's, a little longer than the morning's: from 5 degrees up until the last colour goes (Finn, 2026-12-24: "how a sunset evolves")
  evening: 0.5,     // dark, up to about ten o'clock: fires, the beer ride, the walk to a party
  night: 0.17,      // the small hours
  party: 0.6,       // at a party, at least this: it is worth staying for
  grand: 0.8,       // and on a big night (bigsky.js)
};
export const TURN = [2, 4];              // the hours of the night the month turns over in

const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// How long the hour h lasts, beside one of full daylight. t: months from 1 March.
export function weight(h, t, C = CLIMATE) {
  const up = sunAt(h, t, C).up * 180 / Math.PI, lit = smooth(-8, -4, up), gold = lit * (1 - smooth(6, 10, up));
  const dark = h < 12 ? PACE.night : PACE.evening + (PACE.night - PACE.evening) * smooth(21.5, 22.5, h);
  return dark * (1 - lit) + lit + gold * (PACE.gold - 1) + (h > 12 ? (PACE.sunset - PACE.gold) * smooth(9, 4, up) * smooth(-11, -8, up) : 0);
}
// The whole day's, kept: it only changes with the time of year.
let kept = { t: null, C: null, sum: 24 };
const STEPS = 288;
export function dayWeight(t, C = CLIMATE) {
  t = Math.round(t * 50) / 50;
  if (kept.t !== t || kept.C !== C) {
    let sum = 0;
    for (let i = 0; i < STEPS; i++) sum += weight((i + 0.5) * 24 / STEPS, t, C) * 24 / STEPS;
    kept = { t, C, sum };
  }
  return kept.sum;
}
// Game hours gone by in dt real seconds. party: you are at one.
export function hoursIn(dt, h, t, settings, { party = false, grand = 0, C = CLIMATE } = {}) {
  const w = Math.max(weight(h, t, C), grand > 0.2 ? PACE.grand : 0);
  return dt * dayWeight(t, C) / ((party ? Math.max(w, PACE.party) : w) * dayMinutes(settings) * 60);
}
// Real minutes from one hour to another (past midnight if `to` is the earlier).
export function minutesTo(from, to, t, settings, C = CLIMATE) {
  const span = ((to - from) % 24 + 24) % 24, n = Math.max(1, Math.ceil(span * 12));
  let sum = 0;
  for (let i = 0; i < n; i++) sum += weight((from + (i + 0.5) * span / n) % 24, t, C) * span / n;
  return sum / dayWeight(t, C) * dayMinutes(settings);
}

// ---- The year ----
const wrap = t => ((t % 12) + 12) % 12;
// Where the year goes tonight. Its steps are counted from the middle of a month, so at a month a day every day is the middle of one.
export function nextStop(t, settings) {
  const step = 1 / monthDays(settings);
  return wrap(0.5 + step * (Math.round((t - 0.5) / step) + 1));
}
// Moves the year on as the night goes by: call every frame with the clock as it is. Over TURN it goes from one stop to the next, a
// little at a time. The clock being set (settings, photo mode, a friend's world) is not a night gone by. Says true when it has turned.
let seen = null;
export function turnYear(state) {
  const h = state.clock, from = seen ?? h, d = ((h - from) % 24 + 24) % 24, [a, b] = TURN;
  seen = h;
  if (d > 0 && d < 1.5 && ((a - from) % 24 + 24) % 24 < d) state.yearTo = nextStop(state.year, state.settings);
  if (state.yearTo == null) return false;
  if (h < a || h >= b) { state.year = state.yearTo; state.yearTo = null; return true; }
  const left = wrap(state.yearTo - state.year);
  if (d < 1.5) state.year = wrap(state.year + left * Math.min(1, d / (b - from)));
  return false;
}
// The time of year it will be on waking, for when the sun is up then.
export function wakeYear(state) {
  if (!state.settings?.daynight || (state.settings.seasons ?? 'turn') !== 'turn') return state.year;
  if (state.yearTo != null) return state.yearTo;
  return state.clock >= TURN[0] && state.clock < 12 ? state.year : nextStop(state.year, state.settings);
}

// The new month, in a line or two: what there is to notice this time (only things the game shows). from and to: the time of year
// before and after.
export function monthSays(from, to, C = CLIMATE) {
  const was = seasonAt(from, C), now = seasonAt(to, C), life = lifeOf(to, C), day = t => { const s = sunTimes(t, C); return s.set - s.rise; }, out = [];
  if (was.snow < 0.3 && now.snow >= 0.3) out.push('Snow in the night. The crews have been out: any bike gets around on the roads and the groomed trails.');
  else if (now.snow >= 0.3) out.push(now.snow < was.snow - 0.2 ? 'Bright and thawing: the snow is on its way out.' : 'Snow on the ground still. Wide tyres float in the deep stuff.');
  if (!was.frozen && now.frozen) out.push('The ponds will bear a bike.');
  if (was.frozen && !now.frozen) out.push('The ice has gone out on the ponds.');
  if (now.snow > 0.05 && now.snow < 0.3 && now.snow > was.snow) out.push('A dusting of snow.');
  if (now.bloom > 0.5) out.push('The cherries are in blossom.');
  if (now.mud >= 0.6) out.push('Mud season: the trails are soft, and knobby tyres help.');
  if (was.leaves < 0.5 && now.leaves >= 0.5) out.push('The leaves are out.');
  if (life >= 3.1 && life <= 4.8 && lifeOf(from, C) < 3.1 && !C.life) out.push('Fireflies over the grass after dark.');
  if (Math.floor(to) === 5) out.push('Shooting stars tonight, if it stays clear.');
  if (was.turn < 0.3 && now.turn >= 0.3 && now.leaves > 0.5) out.push(C.turning ?? 'The maples are starting to turn.');
  else if (now.turn > 0.9 && now.leaves > 0.7) out.push('The leaves are at their best.');
  if (was.leaves > 0.5 && now.leaves <= 0.5) out.push('Most of the leaves are down.');
  if (auroraAt(to, C) > 0.5) out.push('On a clear night, look north for the lights.');
  if (!out.length) out.push(Math.abs(day(to) - day(from)) < 0.35 ? 'Another good one.' : day(to) > day(from) ? 'The days are getting longer.' : 'The evenings are drawing in.');
  return `${MONTHS[Math.floor(wrap(to))]}. ${out.slice(0, 2).join(' ')}`;
}
