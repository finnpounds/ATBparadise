// Seasons inside one map (Finn, 2026-12-22: "there's more snow that sticks around longer in the north and, you know, doesn't stick
// around as long in the south"; and for Wheelhouse Island "a much slighter sense"). No rendering, and nothing placed reads it.
//
// The island's own climate (climate.js) is what a month is like in its middle. A map in ZONES has two more, COLD and WARM, and
// `chill` says how far toward one of them a place is: 1 is COLD's year, -1 WARM's, 0 the island's own. It is a smooth field, so a
// country runs into the next with no line between them, and it never changes, so riding across the map redraws nothing: main.js
// draws every tree and patch of ground by the season where it stands. A map not in ZONES has one season all over, as before.
//   open: waters that never freeze (the sea).    cold, warm: what those ends are called in the morning's line.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { CLIMATE } from './climate.js';
import { seasonAt } from './seasons.js';

// High alpine: gold in September, the first snow lying in November, deep from December, the last of it gone in May.
const COLD = { bloom: 0.8, keys: [
  { t: 0,    snow: 0.75, frozen: 1, mud: 0.05, leaves: 0,    turn: 0,   fresh: 1, fall: 0,    showers: 1 },
  { t: 0.7,  snow: 0.6,  frozen: 1, mud: 0.1,  leaves: 0,    turn: 0,   fresh: 1, fall: 0,    showers: 1.1 },
  { t: 1.3,  snow: 0.38, frozen: 0, mud: 0.4,  leaves: 0,    turn: 0,   fresh: 1, fall: 0,    showers: 1.3 },
  { t: 1.7,  snow: 0.25, frozen: 0, mud: 0.65, leaves: 0,    turn: 0,   fresh: 1, fall: 0,    showers: 1.3 },
  { t: 2.4,  snow: 0,    frozen: 0, mud: 0.55, leaves: 0.4,  turn: 0,   fresh: 1, fall: 0,    showers: 1.2 },
  { t: 3.2,  snow: 0,    frozen: 0, mud: 0.1,  leaves: 1,    turn: 0,   fresh: 0.6, fall: 0,  showers: 1 },
  { t: 3.8,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0,   fresh: 0, fall: 0.05, showers: 0.9 },
  { t: 5.3,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0.1, fresh: 0, fall: 0.1,  showers: 0.8 },
  { t: 6.4,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 1,   fresh: 0, fall: 0.8,  showers: 1 },
  { t: 7.4,  snow: 0,    frozen: 0, mud: 0.05, leaves: 0.6,  turn: 1,   fresh: 0, fall: 1,    showers: 1 },
  { t: 8,    snow: 0.15, frozen: 0, mud: 0.1,  leaves: 0,    turn: 1,   fresh: 0, fall: 0.2,  showers: 1 },
  { t: 8.5,  snow: 0.5,  frozen: 0, mud: 0.05, leaves: 0,    turn: 1,   fresh: 0, fall: 0,    showers: 1 },
  { t: 9.2,  snow: 0.95, frozen: 1, mud: 0,    leaves: 0,    turn: 1,   fresh: 0, fall: 0,    showers: 1 },
  { t: 11.4, snow: 1,    frozen: 1, mud: 0,    leaves: 0,    turn: 1,   fresh: 0, fall: 0,    showers: 1 },
  { t: 12,   snow: 0.75, frozen: 1, mud: 0.05, leaves: 0,    turn: 0,   fresh: 1, fall: 0,    showers: 1 },
] };
// Desert and warm shore: green by April, dry, gold in November, in January a dusting that hardly lies.
const WARM = { bloom: -0.7, keys: [
  { t: 0,    snow: 0,    frozen: 0, mud: 0.1,  leaves: 0.35, turn: 0,   fresh: 1, fall: 0,    showers: 0.8 },
  { t: 0.8,  snow: 0,    frozen: 0, mud: 0.2,  leaves: 0.8,  turn: 0,   fresh: 1, fall: 0,    showers: 1 },
  { t: 1.6,  snow: 0,    frozen: 0, mud: 0.2,  leaves: 1,    turn: 0,   fresh: 1, fall: 0.05, showers: 1 },
  { t: 2.6,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0,   fresh: 0.2, fall: 0.05, showers: 0.7 },
  { t: 3,    snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0,   fresh: 0, fall: 0.05, showers: 0.6 },
  { t: 6.8,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0,   fresh: 0, fall: 0.1,  showers: 0.7 },
  { t: 7.6,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 0.5, fresh: 0, fall: 0.5,  showers: 0.8 },
  { t: 8.5,  snow: 0,    frozen: 0, mud: 0,    leaves: 1,    turn: 1,   fresh: 0, fall: 1,    showers: 0.9 },
  { t: 9.3,  snow: 0,    frozen: 0, mud: 0.05, leaves: 0.4,  turn: 1,   fresh: 0, fall: 0.6,  showers: 1 },
  { t: 10,   snow: 0.05, frozen: 0, mud: 0.1,  leaves: 0,    turn: 1,   fresh: 0, fall: 0.1,  showers: 1 },
  { t: 10.5, snow: 0.15, frozen: 0, mud: 0.1,  leaves: 0,    turn: 1,   fresh: 0, fall: 0,    showers: 1 },
  { t: 11.2, snow: 0,    frozen: 0, mud: 0.1,  leaves: 0,    turn: 1,   fresh: 0, fall: 0,    showers: 0.9 },
  { t: 12,   snow: 0,    frozen: 0, mud: 0.1,  leaves: 0.35, turn: 0,   fresh: 1, fall: 0,    showers: 0.8 },
] };

const ramp = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// North is -z. y: the ground's height there.
const ZONES = {
  // The Nordkette is alpine, more so the higher; the Slickrock is desert; the Headlands have the sea to keep them mild and the Cays
  // hardly have a winter. Hollis Square and Momiji keep New England's year.
  fourwinds: { cold: 'the Nordkette', warm: 'the Slickrock', open: ['the Bay', 'Shiosai Bay'], even: 2,
    chill: (x, z, y) => ramp(-300, -950, z) * (0.55 + 0.45 * ramp(100, 260, y)) + 0.35 * ramp(120, 280, y) * (1 - ramp(-300, -950, z))
      - ramp(280, 850, z) - 0.45 * ramp(-780, -1050, x) - 0.5 * ramp(-1130, -1250, x) },
  // Only a hint of it: the north hill a little behind the town in spring and ahead of it in autumn, the south hill the other way.
  wheelhouse: { cold: 'the north hill', warm: 'the south hill', open: ['the Sound'],
    chill: (x, z, y) => 0.3 * ramp(-150, -600, z) - 0.3 * ramp(150, 600, z) },
};
export const ZONE = ZONES[MAP_ID] ?? null;

// ---- How far toward cold or warm a place is, -1 to 1: worked out once every STEP metres, on first asking, and evened out between. ----
const STEP = 25, N = Math.ceil(2 * world.HALF / STEP) + 1;
let field = null;
export function chillAt(x, z) {
  if (!ZONE) return 0;
  if (!field) {
    field = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const X = i * STEP - world.HALF, Z = j * STEP - world.HALF;
      field[j * N + i] = Math.max(-1, Math.min(1, ZONE.chill(X, Z, world.height(X, Z, false))));
    }
    // Where it goes by height and there are cliffs it is evened out over the ground round about too, or the snow would stop at the foot of one.
    for (let n = 0; n < (ZONE.even ?? 0); n++) { const F = field; field = F.map((_, k) => { const i = k % N, j = (k - i) / N; let t = 0, c = 0; for (let v = Math.max(0, j - 1); v <= Math.min(N - 1, j + 1); v++) for (let u = Math.max(0, i - 1); u <= Math.min(N - 1, i + 1); u++) { t += F[v * N + u]; c++; } return t / c; }); }
  }
  const u = Math.max(0, Math.min(N - 1.001, (x + world.HALF) / STEP)), v = Math.max(0, Math.min(N - 1.001, (z + world.HALF) / STEP)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * N + i;
  return (field[k] * (1 - a) + field[k + 1] * a) * (1 - b) + (field[k + N] * (1 - a) + field[k + N + 1] * a) * b;
}

// ---- The seasons there are ----
const PARTS = ['snow', 'mud', 'leaves', 'turn', 'fresh', 'fall', 'showers', 'bloom', 'flowers'];
function blend(a, b, k) {
  const out = { ...a, frozen: k > 0.5 ? b.frozen : a.frozen };
  for (const p of PARTS) out[p] = a[p] + (b[p] - a[p]) * k;
  out.snowing = out.snow > 0.3;
  return out;
}
const toward = (t, k, base = seasonAt(t, CLIMATE)) => k ? blend(base, seasonAt(t, k > 0 ? COLD : WARM), Math.abs(k)) : base;
// The season at time of year t where (x, z) is.
export const seasonHere = (t, x, z) => toward(t, chillAt(x, z));
// The whole map's at once, for drawing: the island's own season, with `at(x, z)` giving the one to draw a place in. There are LEVELS
// of them between cold and warm, and a place between two is dealt to one or the other at random, so no edge shows.
export const LEVELS = ZONE ? 33 : 1;
const HALFWAY = (LEVELS - 1) / 2;
const deal = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
export const levelAt = (x, z) => ZONE ? Math.max(0, Math.min(LEVELS - 1, Math.floor(chillAt(x, z) * HALFWAY + HALFWAY + deal(x, z)))) : 0;
export function seasonsAt(t) {
  const base = seasonAt(t, CLIMATE), all = ZONE ? Array.from({ length: LEVELS }, (_, i) => toward(t, (i - HALFWAY) / HALFWAY, base)) : [base];
  const own = all[HALFWAY];
  own.all = all;
  own.at = (x, z) => all[levelAt(x, z)];
  if (!ZONE && world.topSnow()) { const tops = Array.from({ length: 9 }, (_, i) => ({ ...base, snow: Math.max(base.snow, i / 8) })); own.all = [base, ...tops]; own.at = (x, z) => tops[Math.min(8, Math.floor(world.capAt(x, z) * 8 + deal(x, z) * 0.99))]; }      // snow on the tops only: the trees and roofs up there have it, the leaves stay as they were
  return own;
}

// Which waters are frozen, for world.setFrozen: all or none of them on a map with one season, else each by the season at its middle.
export function frozenNow(look) {
  if (!ZONE) return look.frozen;
  return world.WATERS.map(w => {
    if (ZONE.open?.includes(w.name)) return false;
    let x = 0, z = 0;
    for (let i = 0; i < w.p.length; i += 2) { x += w.p[i]; z += w.p[i + 1]; }
    return toward(look.t, chillAt(x / (w.p.length / 2), z / (w.p.length / 2)), look).frozen;
  });
}

// What the two ends of the island have to add to the morning's line (clock.js monthSays), or ''. Only where they differ enough to go
// and see.
const KINDS_OF = () => { let lo = 0, hi = 0; for (let x = -world.HALF; x <= world.HALF; x += 100) for (let z = -world.HALF; z <= world.HALF; z += 100) { const k = chillAt(x, z); lo = Math.min(lo, k); hi = Math.max(hi, k); } return [lo, hi]; };
let ends = null;
export function endsSay(t) {
  if (!ZONE) return '';
  const [lo, hi] = ends ??= KINDS_OF(), own = seasonAt(t, CLIMATE), cold = toward(t, hi, own), warm = toward(t, lo, own), up = s => s[0].toUpperCase() + s.slice(1);
  if (own.snow >= 0.3) return warm.snow < 0.2 ? `${up(ZONE.warm)} is nearly clear of it.` : '';
  if (cold.snow >= 0.3) return `There's snow lying on ${ZONE.cold}.`;
  if (cold.turn > 0.8 && own.turn < 0.5 && cold.leaves > 0.5) return `The trees on ${ZONE.cold} have turned already.`;
  if (warm.leaves > 0.6 && own.leaves < 0.3 && warm.fresh > 0.5) return `It's green already on ${ZONE.warm}.`;
  if (warm.turn > 0.8 && warm.leaves > 0.7 && own.leaves < 0.5) return `The leaves are still up on ${ZONE.warm}.`;
  return '';
}
