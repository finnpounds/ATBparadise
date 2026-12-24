// What the world round you sounds like, with no drawing or Web Audio (Finn, 2026-12-21: "just focus on ambient sound being nice in the
// game"): how much of each of soundkit.js's ambient loops is heard here and now, 0 to 1, and which small animals are about (the
// frogs, turtles and fireflies pondlife.js draws). main.js looks at what is round the camera a couple of times a second,
// sound.js plays the mix; it goes on on foot, afloat, on a lift and in the air, not only on the bike.
//
// t is months from 1 March (state.year), h the hour, dark 0 (day) to 1 (night), rain 0 to 1.
const ramp = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const during = (t, a, b, c, d) => ramp(a, b, t) * (1 - ramp(c, d, t));   // comes in from a to b, goes out from c to d
const evening = h => h > 12 ? 1 : 1 - 0.75 * ramp(0, 3, h);              // most of it is over by three in the morning

// Fireflies: late May to early August, best round midsummer; from dusk, thinning after midnight; not in the rain. On Homespoke
// (long) every warm night has them, mid-April to the end of September (Finn, 2026-12-24: "Fireflies are really, really nice, but I like fireflies, all the time").
export const fireflies = (t, h, dark, rain = 0, long = false) => (long ? during(t, 1.2, 2, 6.2, 7) : during(t, 2.6, 3.3, 4.6, 5.4)) * ramp(0.35, 0.75, dark) * evening(h) * (1 - ramp(0.1, 0.5, rain));
// Frogs sat on the banks (0 none to 1): April to October. Which: green frogs, and bullfrogs in the warm months on still water.
export const frogsOut = t => during(t, 0.9, 1.8, 6.8, 7.9);
export const bullfrogs = t => during(t, 2.2, 3, 5.2, 6.5);
// How often one of them calls, 0 to 1: they breed from late May to mid-August, mostly at night.
export const frogsCall = (t, dark) => during(t, 2, 2.8, 5, 6) * (0.25 + 0.75 * dark);
// Turtles out on a log in the sun: mid-April to October, by day, not in the rain.
export const turtlesOut = (t, dark, rain = 0) => dark < 0.25 && rain < 0.15 ? during(t, 1.2, 1.9, 7, 8) : 0;

// Every layer's level, 0 to 1. at: { woods (0 to 1, trees round you), pine (the share of them that are evergreen), leaves (how much
// leaf is on the rest, the season's), wind (m/s here), still, stream, sea (0 to 1: how near and how much water), rain, snowing,
// frozen, t, h, dark, speed (m/s: your own noise covers it) }.
export function mix(at) {
  const { woods, pine, wind, t, h, dark } = at, rain = at.snowing ? 0 : at.rain, blow = Math.min(1.3, 0.22 + wind / 7), hush = 1 - 0.55 * Math.min(1, at.speed / 9), ice = at.frozen ? 0 : 1;
  const warm = 1 - ramp(6.6, 8.2, t), damp = 1 - 0.7 * ramp(0.1, 0.6, rain);
  const out = {
    leaves: woods * (1 - 0.7 * pine) * (0.08 + 0.92 * at.leaves) * blow,             // bare branches hardly make a sound
    pines: (0.12 + 0.88 * woods * Math.max(pine, 0.25)) * blow * blow,
    lap: at.still * ice * (0.45 + 0.08 * Math.min(7, wind)),
    brook: at.stream * (ice || 0.3),                                                   // under the ice it goes on, muffled
    surf: at.sea,
    rain: rain * (0.55 + 0.45 * woods),
    rainwater: rain * ice * Math.max(at.still, at.stream * 0.5, at.sea * 0.4),
    // Crickets from mid-July: nights, and the field crickets by day too once August is out; fewer and slower as it cools.
    crickets: during(t, 4.3, 5.2, 7.2, 8.4) * Math.max(evening(h) * dark, 0.28 * ramp(5, 5.8, t) * (1 - 0.6 * woods)) * damp * (0.5 + 0.5 * warm),
    katydids: during(t, 4.6, 5.3, 6.5, 7.3) * woods * (1 - 0.8 * pine) * ramp(0.5, 0.9, dark) * evening(h) * damp,
    // Peepers: the first warm nights, mid-March to mid-May, by still water; a few by day in the rain. They don't mind rain at all.
    peepers: during(t, 0.6, 1.1, 2.1, 2.8) * ice * Math.min(1, at.still + 0.35 * at.stream) * Math.max(dark, 0.3 * ramp(0.1, 0.5, rain)),
  };
  for (const k in out) out[k] = Math.max(0, Math.min(1, out[k] * hush));
  return out;
}
// How fast the crickets go: with the warmth (a snowy tree cricket is a thermometer).
export const cricketRate = t => 0.8 + 0.24 * (1 - ramp(5.8, 8, t));
