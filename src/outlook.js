// What the weather will be doing, for whoever tells you: the shops' forecast (workshop.js), and anything else that reads it out. It knows
// the clock and the time of year, which weather.js doesn't. No rendering.
import { CLIMATE, sunTimes, lifeOf } from './climate.js';
import { seasonAt } from './seasons.js';
import { hoursIn, nextStop, minutesTo, TURN } from './clock.js';
import { forecast, skyFor } from './weather.js';
import { sunsetFor, SUNSETS } from './evening.js';
import { week } from './weekend.js';
import { fromWord } from './wind.js';
import { seasonHere } from './zones.js';

const clamp = v => Math.max(0, Math.min(1, v));
// The hour and the time of year so many seconds of riding from now.
export function later(state, secs) {
  let h = state.clock ?? 12, t = state.year ?? 7.5;
  if (!state.settings?.daynight) return { h: 12.5, t };
  for (let left = Math.min(secs, 7200); left > 0; left -= 20) {
    const was = h; h += hoursIn(Math.min(20, left), h, t, state.settings);
    if (was < TURN[0] && h >= TURN[0] && (state.settings.seasons ?? 'turn') === 'turn' || h >= 24 + TURN[0]) t = (state.settings.seasons ?? 'turn') === 'turn' ? nextStop(t, state.settings) : t;
    h %= 24;
  }
  return { h, t };
}
// The same, as weather.js plans by it: how hot and how cold it is then.
export const when = state => secs => {
  const { h, t } = later(state, secs), y = seasonAt(t, CLIMATE), life = lifeOf(t, CLIMATE);
  return { h, warm: clamp((life - 2.4) / 0.8) * clamp((6.6 - life) / 0.8), cold: clamp(y.snow * 2) };
};
// The sky there will be at sunset today, or null: past it, hidden by rain, or too far on to say.
export function tonight(state) {
  const { set } = sunTimes(state.year, CLIMATE), h = state.clock, W = state.weather, n = week(state).n;
  if (!state.settings?.daynight || h > set || h < 6) return null;
  const at = minutesTo(h, set, state.year, state.settings) * 60, showers = seasonAt(state.year, CLIMATE).showers;
  if (state.bigsky?.night === n) return { mins: at / 60, kind: 'grand' };
  let t = W.raining ? W.next : W.next / showers, now = { rain: W.raining, sky: W.sky ?? 'fair' };
  for (const s of [...(W.plan ?? []), null]) {
    if (t > at) return now.rain ? null : { mins: at / 60, kind: sunsetFor(n, skyFor(now)) };
    if (!s) return null;
    now = s; t += s.rain ? s.len : s.len / showers;
  }
  return null;
}
// The forecast's lines. A good sunset on the way is worth a line; a plain one is not mentioned.
// (x, z): where it is read out, for whether it is snow there (zones.js).
export function outlook(state, { x = 0, z = 0 } = {}) {
  const y = seasonHere(state.year, x, z), turning = (state.settings?.seasons ?? 'turn') === 'turn';
  const lines = forecast(state.weather, state.wind, fromWord, { showers: y.showers, snow: s => seasonHere(turning ? later(state, s).t : state.year, x, z).snowing });
  const eve = tonight(state);
  if (eve && SUNSETS[eve.kind].name) lines.push(`Sunset in ${Math.max(1, Math.round(eve.mins))} minutes: ${SUNSETS[eve.kind].name}.`);
  return lines;
}
