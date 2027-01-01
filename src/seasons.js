// Seasons (Finn, 2026-12-19: "Seasons are great"): a New England year, as data and maths, no rendering.
// The year is state.year, in months from the first of March (0) to the end of February (12). It turns
// while you ride or play, a month a day (clock.js: it turns over in the small hours), so a year is twelve days,
// about six hours; the settings screen can change the pace or hold it at one time of year instead.
// main.js draws what this says (trees, ground, snow, ice, falling leaves) and feeds the ride numbers to
// physics.js (b.snow, a floor under b.wet); world.js's setFrozen() turns ponds to ice.
//
// The calendar. A day is one month, seen at its middle (t = 0.5, 1.5 ...), so each has something of its own and winter is two of the
// twelve (Finn, 2026-12-22: "seasonality to be shown well, but for it to never get in the way"): the ice goes out in March; April is
// mud and cherry blossom; the leaves come out in May; June to August are green and dry; the maples turn in September and peak in mid
// October (the game always looked like that); November is bare oaks hanging on to brown leaves; December has a dusting of snow;
// January is deep snow and frozen ponds; February is bright and thawing, the ice still good.

// How fast the clock and the year go (Finn, 2026-12-19: sliders for "the lengths of seasons and the lengths of days ... maybe
// 2 days per month"): a day of DAY_MINUTES real minutes (state.settings.dayMinutes), a month of MONTH_DAYS days (settings.monthDays).
// A third of a day a month is a season a day. Unless changed: 30 minutes and a day a month (Finn, 2026-12-22; it was 24 and two).
export const DAY_MINUTES = [6, 12, 24, 30, 48, 96], MONTH_DAYS = [1 / 3, 1 / 2, 1, 2, 4, 8, 30];
export const dayMinutes = settings => settings?.dayMinutes ?? 30;
export const monthDays = settings => settings?.monthDays ?? 1;
export const monthMinutes = settings => dayMinutes(settings) * monthDays(settings);
export const monthDaysName = d => d < 0.4 ? 'a season a day' : d < 0.6 ? 'half a day a month' : d === 1 ? 'a day a month' : `${d} days a month`;
export const MONTHS = ['March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February'];
export const SEASON_OF = ['spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter', 'winter', 'winter'];
export const START = 7.5;               // a new save starts in mid-October, as the game has always looked

// Times of year the settings screen can hold at, as state.year values.
export const HOLD = { turn: null, spring: 1.6, summer: 4.5, autumn: 7.5, winter: 10.5 };

// Keyframes through the year (t in months from 1 March). Between them every number goes in a straight line.
//   snow:   how much of the ground lies under snow, 0 to 1
//   frozen: the ponds bear a bike (0 or 1; held until the next keyframe that changes it)
//   mud:    the least the trails are ever wet (the frost coming out of the ground), 0 to 1
//   leaves: how much of a broadleaf crown is there, 0 bare to 1 full
//   turn:   how far the leaves have turned, 0 green to 1 the full autumn colours
//   fresh:  how new and pale the green is (spring), 0 to 1
//   fall:   leaves coming down in the woods, 0 to 1 (1 is mid-October's rate)
//   showers: how often it rains, 1 as before (summer has fewer, spring more)
const NEW_ENGLAND = [
  { t: 0,    snow: 0.2,  frozen: 1, mud: 0.2,  leaves: 0,    turn: 0,    fresh: 1, fall: 0,    showers: 1 },
  { t: 0.3,  snow: 0.1,  frozen: 0, mud: 0.35, leaves: 0,    turn: 0,    fresh: 1, fall: 0,    showers: 1.1 },
  { t: 1.2,  snow: 0,    frozen: 0, mud: 0.85, leaves: 0.1,  turn: 0,    fresh: 1, fall: 0,    showers: 1.3 },
  { t: 2,    snow: 0,    frozen: 0, mud: 0.45, leaves: 0.75, turn: 0,    fresh: 1, fall: 0.05, showers: 1.2 },
  { t: 3,    snow: 0,    frozen: 0, mud: 0.05, leaves: 1,    turn: 0,    fresh: 0, fall: 0.05, showers: 0.8 },
  { t: 5.5,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0,    fresh: 0, fall: 0.1,  showers: 0.7 },
  { t: 6.6,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0.35, fresh: 0, fall: 0.4,  showers: 0.9 },
  { t: 7.5,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 1,    fresh: 0, fall: 1,    showers: 1 },
  { t: 8.3,  snow: 0,    frozen: 0, mud: 0.1,  leaves: 0.3,  turn: 1,    fresh: 0, fall: 0.8,  showers: 1 },
  { t: 9,    snow: 0.05, frozen: 0, mud: 0.1,  leaves: 0,    turn: 1,    fresh: 0, fall: 0.1,  showers: 1 },
  { t: 9.7,  snow: 0.25, frozen: 0, mud: 0.05, leaves: 0,    turn: 1,    fresh: 0, fall: 0,    showers: 1 },
  { t: 10.1, snow: 0.8,  frozen: 1, mud: 0,    leaves: 0,    turn: 1,    fresh: 0, fall: 0,    showers: 1 },
  { t: 10.4, snow: 1,    frozen: 1, mud: 0,    leaves: 0,    turn: 1,    fresh: 0, fall: 0,    showers: 1 },
  { t: 10.8, snow: 1,    frozen: 1, mud: 0,    leaves: 0,    turn: 1,    fresh: 0, fall: 0,    showers: 1 },
  { t: 11.5, snow: 0.5,  frozen: 1, mud: 0.05, leaves: 0,    turn: 1,    fresh: 0, fall: 0,    showers: 0.8 },
  { t: 12,   snow: 0.2, frozen: 1, mud: 0.2,  leaves: 0,    turn: 0,    fresh: 1, fall: 0,    showers: 1 },
];

// What the year is like at t (months from 1 March, any number: it wraps). C: the island's climate (climate.js); without one,
// New England's year.
export function seasonAt(t, C = null) {
  const KEYS = C?.keys ?? NEW_ENGLAND;
  t = ((t % 12) + 12) % 12;
  let i = 0;
  while (KEYS[i + 1].t < t) i++;
  const a = KEYS[i], b = KEYS[i + 1], k = (t - a.t) / (b.t - a.t), out = { t };
  for (const key of ['snow', 'mud', 'leaves', 'turn', 'fresh', 'fall', 'showers']) out[key] = a[key] + (b[key] - a[key]) * k;
  out.frozen = !!a.frozen;
  // Spring blossom (Finn, 2026-12-20: "in the spring, there should be like cherry blossoms and flowers ... they all fall in the
  // wind"): cherries are full in mid-April and over by mid-May; meadow flowers run April to June.
  const ramp = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
  const b0 = t - (C?.bloom ?? 0);                    // earlier or later where the climate says so, or never
  out.bloom = C?.bloom === null ? 0 : ramp((b0 - 1) / 0.4) * (1 - ramp((b0 - 2.05) / 0.35));
  out.flowers = ramp((t - 1.4) / 0.6) * (1 - ramp((t - 3.7) / 0.7));
  out.life = C?.life ? C.life(t) : t;                // the time of year its flowers and small animals keep
  out.month = Math.floor(t);
  out.season = SEASON_OF[out.month];
  // Precipitation falls as snow once the ground holds it.
  out.snowing = out.snow > 0.3;
  return out;
}

// "October", "early January": for the HUD.
export function dateName(t) {
  t = ((t % 12) + 12) % 12;
  const m = Math.floor(t), f = t - m;
  return `${f < 1 / 3 ? 'early ' : f < 2 / 3 ? '' : 'late '}${MONTHS[m]}`;
}

// What changed between two times of year that is worth a word on screen, or null.
export function news(before, now, C = null) {
  if (!before.frozen && now.frozen) return 'The ponds have frozen over: you can ride on the ice. Studded tyres bite into it; without them it is like glass.';
  if (before.frozen && !now.frozen) return 'The ice has gone out on the ponds.';
  if (before.snow < 0.3 && now.snow >= 0.3) return 'Snow is lying in the woods. The crews keep the roads salted, the gravel plowed and nearly every trail groomed, so any bike gets around. A few are left deep, like the woods: wide tyres float, narrow ones wallow. Bare rock is icy: studded tyres grip.';
  if (before.mud < 0.6 && now.mud >= 0.6) return 'Mud season: the frost is coming out of the ground and the trails are soft. Knobby tyres help.';
  if (before.leaves < 0.5 && now.leaves >= 0.5) return 'The leaves are out.';
  if (before.turn < 0.3 && now.turn >= 0.3) return C?.turning ?? 'The maples are starting to turn.';
  if (before.leaves > 0.5 && now.leaves <= 0.5) return 'Most of the leaves are down.';
  return null;
}
// A scene of the repairs (moments.js) that can't be in every month says which it can (`months: [from, to]`, as state.year counts them, March 0): fireflies, or a boat where there would be ice. Played outside them, it is given the nearest
// one that will do, and the calendar is where it was when it is over. null: the month it is will do.
export const monthFor = (months, year) => { if (!months || year >= months[0] && year <= months[1]) return null; const off = m => { const d = Math.abs(m - year) % 12; return Math.min(d, 12 - d); }; return off(months[0]) < off(months[1]) ? months[0] : months[1]; };
