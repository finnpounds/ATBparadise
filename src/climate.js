// Climates (Finn, 2026-12-21: "maybe one island is kind of at the [latitude] of the northeast, maybe one is more close to the center
// ... different day lengths, different intensities of seasons"). Every island keeps the same calendar and clock (state.year,
// state.clock, the rider's save, so a crossing never jumps the date); what a month is like there is its climate's. No rendering.
//
// keys: the year's keyframes, as in seasons.js, or none for New England's own. water: a pond's temperature by month from March, °C
// (fishing, swimming). life: the time of year its small animals, birds and flowers keep, from the calendar's. bloom: how far off
// New England's the blossom comes, in months (null: none). aurora: the months the northern lights can show, or null.
// odds: how often each dry sky comes (weather.js SKIES; they sum to 1). turning: what is said when the leaves start to turn.
import { MAP_ID } from './maps.js';

const NEW_ENGLAND = { name: 'New England', aurora: [8.4, 9, 11.6, 12] };
export const CLIMATES = {
  // Wisconsin's coulees: colder and snowier, winter from late November to the end of March, the maples over by early November.
  driftless: { name: 'the upper Midwest', aurora: [7.6, 8.4, 11.8, 12],
    water: [2, 7, 14, 20, 24, 23, 18, 11, 5, 1, 1, 1],
    keys: [
      { t: 0,    snow: 0.95, frozen: 1, mud: 0.05, leaves: 0,   turn: 0, fresh: 1, fall: 0,    showers: 1 },
      { t: 0.9,  snow: 0.45, frozen: 0, mud: 0.6,  leaves: 0,   turn: 0, fresh: 1, fall: 0,    showers: 1.1 },
      { t: 1.4,  snow: 0,    frozen: 0, mud: 0.9,  leaves: 0,   turn: 0, fresh: 1, fall: 0,    showers: 1.3 },
      { t: 2.3,  snow: 0,    frozen: 0, mud: 0.3,  leaves: 0.8, turn: 0, fresh: 1, fall: 0.05, showers: 1.3 },
      { t: 3.2,  snow: 0,    frozen: 0, mud: 0.05, leaves: 1,   turn: 0, fresh: 0, fall: 0.05, showers: 1.2 },
      { t: 5.4,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,   turn: 0, fresh: 0, fall: 0.1,  showers: 1 },
      { t: 6.3,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,   turn: 0.4, fresh: 0, fall: 0.4, showers: 0.9 },
      { t: 7.2,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,   turn: 1, fresh: 0, fall: 1,    showers: 0.9 },
      { t: 8,    snow: 0.05, frozen: 0, mud: 0.1,  leaves: 0.2, turn: 1, fresh: 0, fall: 0.7,  showers: 0.9 },
      { t: 8.6,  snow: 0.35, frozen: 0, mud: 0.05, leaves: 0,   turn: 1, fresh: 0, fall: 0.1,  showers: 1 },
      { t: 9.1,  snow: 0.9,  frozen: 1, mud: 0,    leaves: 0,   turn: 1, fresh: 0, fall: 0,    showers: 1.2 },
      { t: 9.6,  snow: 1,    frozen: 1, mud: 0,    leaves: 0,   turn: 1, fresh: 0, fall: 0,    showers: 1.2 },
      { t: 12,   snow: 0.95, frozen: 1, mud: 0.05, leaves: 0,   turn: 0, fresh: 1, fall: 0,    showers: 1 },
    ] },
  // The Hebrides: wet, windy and mild for how far north it is. Snow comes and goes in patches, the lochans never bear, the ground
  // is soft all winter, the birches are out late.
  highland: { name: 'the Hebrides', aurora: [6.4, 7.4, 12, 12.6], turning: 'The birches are starting to turn.',
    odds: { clear: 0.12, fair: 0.36, high: 0.12, grey: 0.28, fog: 0.12 },
    water: [5, 7, 10, 13, 15, 15, 13, 10, 7, 5, 4, 4],
    keys: [
      { t: 0,    snow: 0.3,  frozen: 0, mud: 0.45, leaves: 0,   turn: 0, fresh: 1, fall: 0,   showers: 1.4 },
      { t: 0.8,  snow: 0,    frozen: 0, mud: 0.45, leaves: 0,   turn: 0, fresh: 1, fall: 0,   showers: 1.2 },
      { t: 1.6,  snow: 0,    frozen: 0, mud: 0.3,  leaves: 0.1, turn: 0, fresh: 1, fall: 0,   showers: 1 },
      { t: 2.6,  snow: 0,    frozen: 0, mud: 0.15, leaves: 0.8, turn: 0, fresh: 1, fall: 0,   showers: 0.9 },
      { t: 3.6,  snow: 0,    frozen: 0, mud: 0.1,  leaves: 1,   turn: 0, fresh: 0, fall: 0,   showers: 1.1 },
      { t: 5.6,  snow: 0,    frozen: 0, mud: 0.15, leaves: 1,   turn: 0, fresh: 0, fall: 0.1, showers: 1.3 },
      { t: 6.4,  snow: 0,    frozen: 0, mud: 0.2,  leaves: 1,   turn: 0.4, fresh: 0, fall: 0.4, showers: 1.4 },
      { t: 7.3,  snow: 0,    frozen: 0, mud: 0.3,  leaves: 0.8, turn: 1, fresh: 0, fall: 0.9, showers: 1.5 },
      { t: 8.2,  snow: 0,    frozen: 0, mud: 0.4,  leaves: 0,   turn: 1, fresh: 0, fall: 0.3, showers: 1.5 },
      { t: 9.4,  snow: 0.2,  frozen: 0, mud: 0.45, leaves: 0,   turn: 1, fresh: 0, fall: 0,   showers: 1.5 },
      { t: 10.3, snow: 0.45, frozen: 0, mud: 0.35, leaves: 0,   turn: 1, fresh: 0, fall: 0,   showers: 1.5 },
      { t: 11.4, snow: 0.45, frozen: 0, mud: 0.35, leaves: 0,   turn: 1, fresh: 0, fall: 0,   showers: 1.4 },
      { t: 12,   snow: 0.3,  frozen: 0, mud: 0.45, leaves: 0,   turn: 0, fresh: 1, fall: 0,   showers: 1.4 },
    ] },
  // California's North Coast: wet winters, dry foggy summers, no snow; the alders and maples yellow late and stand bare a while.
  redwood: { name: 'the North Coast', aurora: null, bloom: -0.7, turning: 'The alders and big-leaf maples are starting to yellow.',
    odds: { clear: 0.1, fair: 0.22, high: 0.13, grey: 0.2, fog: 0.35 },
    water: [11, 12, 14, 16, 18, 18, 17, 15, 12, 10, 9, 10],
    keys: [
      { t: 0,    snow: 0, frozen: 0, mud: 0.4,  leaves: 0.35, turn: 0,   fresh: 1, fall: 0,   showers: 1.7 },
      { t: 1,    snow: 0, frozen: 0, mud: 0.2,  leaves: 0.8,  turn: 0,   fresh: 1, fall: 0,   showers: 1.3 },
      { t: 2.2,  snow: 0, frozen: 0, mud: 0.05, leaves: 1,    turn: 0,   fresh: 0.2, fall: 0, showers: 0.8 },
      { t: 3.5,  snow: 0, frozen: 0, mud: 0,    leaves: 1,    turn: 0,   fresh: 0, fall: 0,   showers: 0.4 },
      { t: 6.5,  snow: 0, frozen: 0, mud: 0,    leaves: 1,    turn: 0.1, fresh: 0, fall: 0.2, showers: 0.5 },
      { t: 8,    snow: 0, frozen: 0, mud: 0.15, leaves: 0.9,  turn: 0.7, fresh: 0, fall: 0.6, showers: 1.3 },
      { t: 9.2,  snow: 0, frozen: 0, mud: 0.35, leaves: 0.35, turn: 0.7, fresh: 0, fall: 0.2, showers: 1.8 },
      { t: 11,   snow: 0, frozen: 0, mud: 0.45, leaves: 0.25, turn: 0.4, fresh: 0, fall: 0,   showers: 1.8 },
      { t: 12,   snow: 0, frozen: 0, mud: 0.4,  leaves: 0.35, turn: 0,   fresh: 1, fall: 0,   showers: 1.7 },
    ] },
  // Tuscany by the sea: spring by March, a long dry summer, vines gold in October and November, a short mild winter with a dusting
  // of snow in January that hardly lies.
  strade: { name: 'Tuscany', aurora: null, bloom: -0.9, life: t => t < 6 ? Math.min(6, t + 0.8) : t, turning: 'The vines are starting to turn.',
    odds: { clear: 0.38, fair: 0.36, high: 0.12, grey: 0.1, fog: 0.04 },
    water: [11, 14, 19, 23, 26, 26, 22, 18, 13, 9, 8, 9],
    keys: [
      { t: 0,    snow: 0,    frozen: 0, mud: 0.2,  leaves: 0.4,  turn: 0,   fresh: 1, fall: 0,   showers: 1 },
      { t: 0.8,  snow: 0,    frozen: 0, mud: 0.15, leaves: 0.8,  turn: 0,   fresh: 1, fall: 0,   showers: 1 },
      { t: 1.8,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0,   fresh: 0.5, fall: 0, showers: 0.8 },
      { t: 2.8,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0,   fresh: 0, fall: 0,   showers: 0.5 },
      { t: 5.6,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0.05, fresh: 0, fall: 0.05, showers: 0.4 },
      { t: 7,    snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0.35, fresh: 0, fall: 0.3, showers: 1 },
      { t: 8.2,  snow: 0,    frozen: 0, mud: 0.15, leaves: 0.85, turn: 1,   fresh: 0, fall: 0.8, showers: 1.4 },
      { t: 9.3,  snow: 0,    frozen: 0, mud: 0.25, leaves: 0.35, turn: 1,   fresh: 0, fall: 0.2, showers: 1.2 },
      { t: 10.2, snow: 0.15, frozen: 0, mud: 0.2,  leaves: 0.3,  turn: 1,   fresh: 0, fall: 0,   showers: 1 },
      { t: 11,   snow: 0,    frozen: 0, mud: 0.2,  leaves: 0.3,  turn: 0.6, fresh: 0.3, fall: 0, showers: 1 },
      { t: 12,   snow: 0,    frozen: 0, mud: 0.2,  leaves: 0.4,  turn: 0,   fresh: 1, fall: 0,   showers: 1 },
    ] },
  // The tropics: green all year. The year is only a wetter winter and a drier summer.
  volcano: { name: 'the tropics', aurora: null, bloom: null, life: () => 4.3,
    odds: { clear: 0.28, fair: 0.5, high: 0.1, grey: 0.08, fog: 0.04 },
    water: [24, 24, 25, 25, 26, 26, 26, 26, 25, 25, 24, 24],
    keys: [
      { t: 0,  snow: 0, frozen: 0, mud: 0.1, leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 1.5 },
      { t: 4,  snow: 0, frozen: 0, mud: 0,   leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 0.8 },
      { t: 9,  snow: 0, frozen: 0, mud: 0.1, leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 1.5 },
      { t: 12, snow: 0, frozen: 0, mud: 0.1, leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 1.5 },
    ] },
};
export const climateOf = id => CLIMATES[id] ?? NEW_ENGLAND;
export const CLIMATE = climateOf(MAP_ID);
// The time of year the wild things here keep, from the calendar's (state.year).
export const lifeOf = (t, C = CLIMATE) => { t = (((t ?? 7.5) % 12) + 12) % 12; return C.life ? C.life(t) : t; };
// How far into the northern lights' season t is, 0 to 1.
export function auroraAt(t, C = CLIMATE) {
  if (!C.aurora) return 0;
  const [a, b, c, d] = C.aurora, ramp = (p, q, x) => { const k = Math.max(0, Math.min(1, (x - p) / (q - p))); return k * k * (3 - 2 * k); };
  const at = x => ramp(a, b, x) * (1 - ramp(c, d, x));
  return Math.max(at(t), at(t + 12));                 // a season can run past the end of February
}
