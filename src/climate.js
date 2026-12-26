// Climates (Finn, 2026-12-21: "maybe one island is kind of at the [latitude] of the northeast, maybe one is more close to the center
// ... different day lengths, different intensities of seasons"). Every island keeps the same calendar and clock (state.year,
// state.clock, the rider's save, so a crossing never jumps the date); what a month is like there is its climate's. No rendering.
//
// keys: the year's keyframes, as in seasons.js, or none for New England's own. water: a pond's temperature by month from March, °C
// (fishing, swimming). life: the time of year its small animals, birds and flowers keep, from the calendar's. bloom: how far off
// New England's the blossom comes, in months (null: none). aurora: the months the northern lights can show, or null.
// lat: degrees north, for the sun (sunAt). soft: how much of winter's tilt it gets (1), so a far northern December is short but playable.
// brief: rain never settles in for the day. odds: how often each dry sky comes (weather.js SKIES; they sum to 1). turning: what is said when the leaves start to turn.
import { MAP_ID } from './maps.js';

const NEW_ENGLAND = { name: 'New England', lat: 42.4, aurora: [8.4, 9, 11.6, 12] };
export const CLIMATES = {
  // Starling Island, the one a new rider starts on (Finn, 2026-12-22: "it should always just pretty much be nice there. Like the
  // winter should be really short or not exist"): a long summer, a golden autumn, and buds again by January. No snow, no ice; rain is
  // rare (showers) and over soon (brief: no steady rain).
  tutorial: { name: 'a kind corner of the coast', lat: 42.4, aurora: null, bloom: -0.6, brief: true, life: t => t > 9.5 ? 1.3 : Math.max(1.3, t), turning: 'The trees round Little Ringham are going gold.',
    odds: { clear: 0.38, fair: 0.48, high: 0.1, grey: 0.03, fog: 0.01 },
    water: [11, 14, 18, 22, 24, 24, 21, 17, 13, 11, 10, 10],
    keys: [
      { t: 0,    snow: 0, frozen: 0, mud: 0.05, leaves: 0.7,  turn: 0,    fresh: 1,   fall: 0,    showers: 0.4 },
      { t: 1,    snow: 0, frozen: 0, mud: 0.05, leaves: 1,    turn: 0,    fresh: 1,   fall: 0.02, showers: 0.4 },
      { t: 2.6,  snow: 0, frozen: 0, mud: 0,    leaves: 1,    turn: 0,    fresh: 0,   fall: 0.03, showers: 0.3 },
      { t: 6.4,  snow: 0, frozen: 0, mud: 0,    leaves: 1,    turn: 0.1,  fresh: 0,   fall: 0.08, showers: 0.3 },
      { t: 7.4,  snow: 0, frozen: 0, mud: 0,    leaves: 1,    turn: 0.8,  fresh: 0,   fall: 0.5,  showers: 0.3 },
      { t: 8.6,  snow: 0, frozen: 0, mud: 0,    leaves: 0.85, turn: 1,    fresh: 0,   fall: 0.8,  showers: 0.4 },
      { t: 9.6,  snow: 0, frozen: 0, mud: 0.05, leaves: 0.4,  turn: 1,    fresh: 0,   fall: 0.2,  showers: 0.4 },
      { t: 10.4, snow: 0, frozen: 0, mud: 0.05, leaves: 0.4,  turn: 0,    fresh: 1,   fall: 0,    showers: 0.4 },
      { t: 12,   snow: 0, frozen: 0, mud: 0.05, leaves: 0.7,  turn: 0,    fresh: 1,   fall: 0,    showers: 0.4 },
    ] },
  // Dropout, the skate island: golden hills and dry roads nine months of the year, and then a real ski winter (Finn, 2026-12-26: "it becomes winter and the
  // trails look perfect"): deep snow from early December to the end of February, mostly under a blue sky, and gone in a fortnight. A Californian coast with a Tahoe winter.
  dropout: { name: 'a golden coast with a ski winter', lat: 39.1, aurora: null, bloom: -0.7, brief: true, turning: 'The hills have gone from gold to rust.',
    odds: { clear: 0.42, fair: 0.38, high: 0.1, grey: 0.06, fog: 0.04 },
    water: [9, 11, 14, 17, 20, 20, 18, 14, 9, 4, 3, 4],
    keys: [
      { t: 0,    snow: 0,    frozen: 0, mud: 0.25, leaves: 0.3,  turn: 0,   fresh: 1,   fall: 0,    showers: 0.8 },
      { t: 0.8,  snow: 0,    frozen: 0, mud: 0.1,  leaves: 0.9,  turn: 0,   fresh: 1,   fall: 0,    showers: 0.6 },
      { t: 2,    snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0,   fresh: 0.4, fall: 0,    showers: 0.3 },
      { t: 6,    snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0.1, fresh: 0,   fall: 0.05, showers: 0.2 },
      { t: 7.2,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0.8, fresh: 0,   fall: 0.5,  showers: 0.4 },
      { t: 8.3,  snow: 0,    frozen: 0, mud: 0.05, leaves: 0.4,  turn: 1,   fresh: 0,   fall: 0.6,  showers: 0.6 },
      { t: 8.7,  snow: 0.85, frozen: 0, mud: 0,    leaves: 0.05, turn: 1,   fresh: 0,   fall: 0,    showers: 1.1 },
      { t: 9.2,  snow: 1,    frozen: 1, mud: 0,    leaves: 0,    turn: 1,   fresh: 0,   fall: 0,    showers: 1 },
      { t: 11.2, snow: 1,    frozen: 1, mud: 0,    leaves: 0,    turn: 1,   fresh: 0,   fall: 0,    showers: 0.9 },
      { t: 11.6, snow: 0.5,  frozen: 0, mud: 0.2,  leaves: 0,    turn: 0,   fresh: 0.6, fall: 0,    showers: 0.8 },
      { t: 12,   snow: 0,    frozen: 0, mud: 0.25, leaves: 0.3,  turn: 0,   fresh: 1,   fall: 0,    showers: 0.8 },
    ] },
  // High Flange: every season at its best, since the island is for doing everything on. A deep snowy winter for the runs, a long green summer, and an autumn that takes its time.
  highflange: { name: 'a round island with four good seasons', lat: 43.9, aurora: [8.8, 9.6, 11, 12], brief: true, turning: 'The maples round the square have started.',
    odds: { clear: 0.4, fair: 0.4, high: 0.1, grey: 0.06, fog: 0.04 },
    water: [5, 8, 13, 18, 22, 22, 18, 13, 8, 3, 2, 3],
    keys: [
      { t: 0,    snow: 0.3,  frozen: 0, mud: 0.25, leaves: 0,    turn: 0,    fresh: 1,   fall: 0,    showers: 0.9 },
      { t: 0.6,  snow: 0,    frozen: 0, mud: 0.35, leaves: 0.1,  turn: 0,    fresh: 1,   fall: 0,    showers: 1 },
      { t: 1.6,  snow: 0,    frozen: 0, mud: 0.1,  leaves: 0.9,  turn: 0,    fresh: 1,   fall: 0,    showers: 0.8 },
      { t: 2.8,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0,    fresh: 0.2, fall: 0,    showers: 0.6 },
      { t: 6,    snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0.15, fresh: 0,   fall: 0.1,  showers: 0.5 },
      { t: 7,    snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 1,    fresh: 0,   fall: 0.6,  showers: 0.5 },
      { t: 8.1,  snow: 0,    frozen: 0, mud: 0.05, leaves: 0.45, turn: 1,    fresh: 0,   fall: 1,    showers: 0.7 },
      { t: 8.7,  snow: 0.4,  frozen: 0, mud: 0.05, leaves: 0.05, turn: 1,    fresh: 0,   fall: 0.1,  showers: 1 },
      { t: 9.1,  snow: 1,    frozen: 1, mud: 0,    leaves: 0,    turn: 1,    fresh: 0,   fall: 0,    showers: 1.1 },
      { t: 11.4, snow: 1,    frozen: 1, mud: 0,    leaves: 0,    turn: 1,    fresh: 0,   fall: 0,    showers: 1 },
      { t: 12,   snow: 0.3,  frozen: 0, mud: 0.25, leaves: 0,    turn: 0,    fresh: 1,   fall: 0,    showers: 0.9 },
    ] },
  // Wisconsin's coulees: colder and snowier, three winter months where New England has two, the maples over by early November.
  driftless: { name: 'the upper Midwest', lat: 43.6, aurora: [7.6, 8.4, 11.8, 12],
    water: [2, 7, 14, 20, 24, 23, 18, 11, 5, 1, 1, 1],
    keys: [
      { t: 0,    snow: 0.6,  frozen: 1, mud: 0.1,  leaves: 0,   turn: 0, fresh: 1, fall: 0,    showers: 1 },
      { t: 0.45, snow: 0.2,  frozen: 0, mud: 0.45, leaves: 0,   turn: 0, fresh: 1, fall: 0,    showers: 1.1 },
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
      { t: 11.2, snow: 0.95, frozen: 1, mud: 0,    leaves: 0,   turn: 1, fresh: 0, fall: 0,    showers: 1.1 },
      { t: 12,   snow: 0.6,  frozen: 1, mud: 0.1,  leaves: 0,   turn: 0, fresh: 1, fall: 0,    showers: 1 },
    ] },
  // The Hebrides: wet, windy and mild for how far north it is. Snow comes and goes in patches, the lochans never bear, the ground
  // is soft all winter, the birches are out late.
  highland: { name: 'the Hebrides', lat: 57.5, soft: 0.77, aurora: [6.4, 7.4, 12, 12.6], turning: 'The birches are starting to turn.',
    odds: { clear: 0.12, fair: 0.36, high: 0.12, grey: 0.28, fog: 0.12 },
    water: [5, 7, 10, 13, 15, 15, 13, 10, 7, 5, 4, 4],
    keys: [
      { t: 0,    snow: 0.15, frozen: 0, mud: 0.45, leaves: 0,   turn: 0, fresh: 1, fall: 0,   showers: 1.4 },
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
      { t: 11.4, snow: 0.35, frozen: 0, mud: 0.35, leaves: 0,   turn: 1, fresh: 0, fall: 0,   showers: 1.4 },
      { t: 12,   snow: 0.15, frozen: 0, mud: 0.45, leaves: 0,   turn: 0, fresh: 1, fall: 0,   showers: 1.4 },
    ] },
  // California's North Coast: wet winters, dry foggy summers, no snow; the alders and maples yellow late and stand bare a while.
  redwood: { name: 'the North Coast', lat: 40.4, aurora: null, bloom: -0.9, turning: 'The alders and big-leaf maples are starting to yellow.',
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
  strade: { name: 'Tuscany', lat: 43.3, aurora: null, bloom: -0.9, life: t => t < 6 ? Math.min(6, t + 0.8) : t, turning: 'The vines are starting to turn.',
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
  volcano: { name: 'the tropics', lat: 19.5, aurora: null, bloom: null, life: () => 4.3,
    odds: { clear: 0.28, fair: 0.5, high: 0.1, grey: 0.08, fog: 0.04 },
    water: [24, 24, 25, 25, 26, 26, 26, 26, 25, 25, 24, 24],
    keys: [
      { t: 0,  snow: 0, frozen: 0, mud: 0.1, leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 1.5 },
      { t: 4,  snow: 0, frozen: 0, mud: 0,   leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 0.8 },
      { t: 9,  snow: 0, frozen: 0, mud: 0.1, leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 1.5 },
      { t: 12, snow: 0, frozen: 0, mud: 0.1, leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 1.5 },
    ] },
  // Fat Tire Island (Finn, 2026-12-21: "a tropical island ... but it also gets winter ... in the winter, maybe like the sun takes a
  // lower angle"): the palms are green all year, summer is hot, and from late November to early March the snow comes right down to
  // the beach. The sea keeps everything from freezing over. The glacier in the middle keeps its snow (world.js capAt).
  fattire: { name: 'the snowy tropics', lat: 46, aurora: [8.8, 9.6, 11.4, 12], bloom: null, life: t => t > 2 && t < 8 ? 4.3 : t,
    odds: { clear: 0.34, fair: 0.42, high: 0.12, grey: 0.09, fog: 0.03 },
    water: [9, 12, 17, 21, 24, 25, 23, 19, 14, 10, 7, 7],
    keys: [
      { t: 0,    snow: 0.6,  frozen: 0, mud: 0.2,  leaves: 1, turn: 0, fresh: 0, fall: 0.02, showers: 1.2 },
      { t: 0.7,  snow: 0.1,  frozen: 0, mud: 0.3,  leaves: 1, turn: 0, fresh: 0, fall: 0.02, showers: 1.2 },
      { t: 1.3,  snow: 0,    frozen: 0, mud: 0.15, leaves: 1, turn: 0, fresh: 0, fall: 0.02, showers: 1 },
      { t: 2.5,  snow: 0,    frozen: 0, mud: 0,    leaves: 1, turn: 0, fresh: 0, fall: 0.02, showers: 0.7 },
      { t: 7.8,  snow: 0,    frozen: 0, mud: 0.05, leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 0.9 },
      { t: 8.5,  snow: 0.15, frozen: 0, mud: 0.15, leaves: 1, turn: 0, fresh: 0, fall: 0.03, showers: 1.2 },
      { t: 9.2,  snow: 0.8,  frozen: 0, mud: 0.05, leaves: 1, turn: 0, fresh: 0, fall: 0.02, showers: 1.4 },
      { t: 10.5, snow: 1,    frozen: 0, mud: 0,    leaves: 1, turn: 0, fresh: 0, fall: 0.02, showers: 1.4 },
      { t: 12,   snow: 0.6,  frozen: 0, mud: 0.2,  leaves: 1, turn: 0, fresh: 0, fall: 0.02, showers: 1.2 },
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

// ---- The sun. Real solar geometry for the island's latitude and the month, with noon at 12:00 and no time zones or summer time:
// h is the hour, t months from 1 March (the spring equinox is about 0.63). ----
const RAD = Math.PI / 180;
const tilt = (t, C) => { const d = 23.44 * Math.sin((t - 0.63) / 6 * Math.PI); return (d < 0 ? d * (C.soft ?? 1) : d) * RAD; };
// Where the sun is: up, its height in radians (below 0 at night); east and south, the way to it over the ground.
export function sunAt(h, t, C = CLIMATE) {
  const d = tilt(t ?? 7.5, C), L = C.lat * RAD, H = (h - 12) / 12 * Math.PI;
  return { up: Math.asin(Math.sin(L) * Math.sin(d) + Math.cos(L) * Math.cos(d) * Math.cos(H)),
    east: -Math.cos(d) * Math.sin(H), south: Math.sin(L) * Math.cos(d) * Math.cos(H) - Math.cos(L) * Math.sin(d) };
}
// Where the moon is at a phase (evening.js: 0 new, 0.5 full): it goes where the sun was or will be, so a full moon comes up as the sun goes
// down, rides high in winter and low in summer, and a thin one follows the sun down in the evening.
export const moonAt = (h, t, phase, C = CLIMATE) => sunAt(h - 24 * phase, (t ?? 7.5) + 12 * phase, C.soft ? { ...C, soft: 1 } : C);
// The hours it rises and sets.
export function sunTimes(t, C = CLIMATE) {
  const half = Math.acos(Math.max(-1, Math.min(1, -Math.tan(C.lat * RAD) * Math.tan(tilt(t ?? 7.5, C))))) / Math.PI * 12;
  return { rise: 12 - half, set: 12 + half };
}
// The hour as the sun has it: sunrise is 6 and sunset 18 whatever the time of year, for what goes by the light and not the
// clock (morning mist, thermals, when fish feed).
export function sunHour(h, t, C = CLIMATE) {
  const { rise, set } = sunTimes(t, C), day = set - rise;
  if (h >= rise && h <= set) return 6 + (h - rise) / day * 12;
  return (18 + ((h - set + 24) % 24) / (24 - day) * 12) % 24;
}
// How light it is, 0 (night) to 1 (day), from the sun's height (radians).
export const lightAt = up => { const k = Math.max(0, Math.min(1, (up / 0.94 + 0.35) / 0.6)); return k * k * (3 - 2 * k); };
// Bed time and morning (camp.js): an hour after sunset, between six and nine; up half an hour after sunrise, five at the earliest.
export function nightHours(t, C = CLIMATE) {
  const { rise, set } = sunTimes(t, C), wake = Math.max(5, rise + 0.5);
  return { bed: Math.max(18, Math.min(21, set + 1)), wake, up: wake - 2.5 };
}
export const hhmm = h => { const m = Math.round(h * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
