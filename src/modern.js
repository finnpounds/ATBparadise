// Concrete, glass and turf: a few buildings an island, each there for a reason you can see (Finn, 2026-12-28: "some brutalist buildings here and there, and eichler home style dwellings", "just stuff that artfully
// accentuates the world and builds it into this beautiful dream", "don't place houses totally randomly, build world"). Streets of glass houses you can ride straight through, umbrellas where people wait, a
// waterworks you ride up onto, a turf house round somebody's garden. After no real building, and no real names.
//
// Where each stands is in modernspots.js (tools/modernspots.mjs looks for the places). This is how big everything in one is: what is stood on, what is solid, where you sit. Laid last of all, with no dice:
// what grows on its ground goes and nothing else moves. No drawing here: modernMesh.js draws them and modernLife.js has who lives there. docs/modern.md.
//
// A building's own frame: u across, v out of its front, toward the trail; y over its ground floor, which is level and just clears the highest ground under it (`pads`). Metres.
import { MAP_ID } from './maps.js';
import { MODERN_SPOTS } from './modernspots.js';
import { treeIn } from './clearance.js';

const box = (u0, u1, v0, v1, more) => ({ u: (u0 + u1) / 2, v: (v0 + v1) / 2, w: u1 - u0, d: v1 - v0, ...more });

export const WORKS = { w: 9, z0: -8.6, crest: -5.6, z1: 9, h: 3.8 };                  // the slope: how wide, its high end, where it is level, its foot, how high
export const CRESCENT = { mid: 1.5, inn: 5.4, out: 9.4, turn: 1.83, n: 14, door: 4 };      // a ring round (0, mid) from inn to out, `turn` each way from its back, in n lengths
export const UMBRELLAS = [[0, 0.6, 3.5, 3.1], [-5.7, -1.4, 4.7, 2.8], [4.9, -3, 5.6, 2.5]];      // [u, v, how high its rim is, half its width]
const rise = v => WORKS.h * Math.min(1, (WORKS.z1 - v) / (WORKS.z1 - WORKS.crest)), lengths = Array.from({ length: 7 }, (_, i) => [WORKS.z1 - i * 2.52, WORKS.z1 - (i + 1) * 2.52]);

// w, d, tall: the room it takes, in the middle of its frame (off: where that middle is). fall: how much the ground may drop across it. ways: how you get up onto its floor, { at: [u, v] on its edge, out: the way it
// goes, w } ; how long each is comes from the ground. seats: [u, v, the way you look, height]. who: where somebody who lives there is.
export const KIND = {
  // Three concrete umbrellas, each on one stem with a bench round it: somewhere to be when it rains.
  umbrellas: { style: 'concrete', tall: 5.8, w: 16, d: 11, off: [-0.4, -1.2], fall: [0, 0.7], pads: UMBRELLAS.map(([u, v]) => [u - 1, u + 1, v - 1, v + 1]), level: 'mean', floors: [], ways: [],
    solids: UMBRELLAS.map(([u, v]) => box(u - 0.8, u + 0.8, v - 0.8, v + 0.8, { up: 1.2, foot: 0 })), seats: UMBRELLAS.flatMap(([u, v]) => [[u - 0.35, v + 0.72, 0, 0.45], [u + 0.72, v + 0.2, Math.PI / 2, 0.45]]) },
  // Post and beam round a court open to the sky. Front door, court, living room, garden: all in one line, and all of it open.
  atrium: { style: 'glass', home: true, tall: 4.6, w: 17, d: 18, off: [0, -1.5], fall: [0, 1.3], pads: [[-8.2, 8.2, -9.8, 7]],
    floors: [box(-8.2, 8.2, -9.8, 7, { y: 0 })], ways: [{ at: [0, 7], out: [0, 1], w: 3 }, { at: [-5.7, 7], out: [0, 1], w: 4 }, { at: [0, -9.8], out: [0, -1], w: 5 }],
    solids: [box(-3.4, -0.95, 6.2, 6.4), box(0.95, 3.4, 6.2, 6.4), box(3.4, 8, -6.5, 6.4), box(-8, -3.4, -6.5, 1.4), box(-3.5, -3.3, 1.4, 6.4), box(-7.95, -7.8, 1.4, 6.4),
      box(-3.4, -1.25, 0.5, 0.62), box(1.25, 3.4, 0.5, 0.62), box(-3.4, -1.7, -6.5, -6.38), box(1.7, 3.4, -6.5, -6.38), box(-3.2, -2.3, -4.8, -2, { up: 0.42, foot: 0 }), box(2.9, 3.4, -4.6, -2.2), box(1.6, 3, 2.2, 4.6, { up: 0.5, foot: 0 }), box(-7.4, -6.9, 2.2, 4.4, { up: 1, foot: 0 }),
      box(-4.4, -3.2, -9.1, -8.3, { up: 0.42, foot: 0 })],
    seats: [[-2.75, -4, Math.PI / 2, 0.42], [-2.75, -2.8, Math.PI / 2, 0.42], [-3.8, -8.7, Math.PI, 0.42]], who: [1.9, -8.3, Math.PI] },
  // A smaller one: one roof turned up at both edges, a wall of pierced blocks, a round pool.
  butterfly: { style: 'glass', home: true, tall: 4.6, w: 15.4, d: 13.4, off: [0, 0.8], fall: [0, 1.1], pads: [[-7.4, 7.4, -5.6, 7]],
    floors: [box(-7.4, 7.4, -5.6, 7, { y: 0 })], ways: [{ at: [0, 7], out: [0, 1], w: 3.4 }, { at: [7.4, 4.6], out: [1, 0], w: 3 }],
    solids: [box(-6.4, -0.2, -4.4, 1.6), box(-0.2, 6.4, -4.4, -4.25), box(6.25, 6.4, -4.4, 1.6), box(3.6, 6.4, 1.5, 1.6), box(3.4, 5.6, -4.2, -3.3, { up: 0.42, foot: 0 }), box(0, 0.7, -3.6, -1, { up: 0.95, foot: 0 }), { round: 1.95, u: -4, v: 4.5, foot: 0, up: 0.35 }, box(3.7, 6.9, 5.6, 5.8)],
    seats: [[4, -3.65, 0, 0.42], [5, -3.65, 0, 0.42], [-1.2, 5.2, -Math.PI / 2, 0.4]], benches: [box(-1.55, -0.8, 4.85, 5.55, { foot: 0, up: 0.38 })], who: [2.1, 3.4, 0.2] },
  // A slope of concrete and grass that you ride up from the trail to a lookout at its high end; under that end, all glass, the pumps of a waterworks (or a town's books: `use`).
  works: { style: 'concrete', w: 9.6, d: 20, tall: 5.6, off: [0, 0.6], fall: [0, 2.6], pads: [[-4.4, 4.4, 5.5, 9]],
    floors: [box(-4.4, 4.4, WORKS.crest, WORKS.z1, { y: WORKS.h / 2, down: WORKS.h / (WORKS.z1 - WORKS.crest) }), box(-4.4, 4.4, WORKS.z0, WORKS.crest, { y: WORKS.h })], ways: [{ at: [0, WORKS.z1], out: [0, 1], w: 5.4 }],
    solids: [...lengths.flatMap(([a, b]) => [-1, 1].map(s => box(s * 4.35 - 0.17, s * 4.35 + 0.17, Math.max(b, WORKS.z0), a, { foot: -4, up: 4 + rise(b) + 0.5 }))), box(-4.5, 4.5, WORKS.z0, WORKS.z0 + 0.3, { foot: -4, up: 4 + WORKS.h + 0.95 }), { round: 0.62, u: 3.5, v: WORKS.z1 + 0.55, foot: 0, up: 0.42 }, { round: 0.5, u: -2.8, v: WORKS.z0 + 1.2, foot: WORKS.h, up: 0.4 }],
    benches: [box(1.2, 3.4, WORKS.z0 + 2, WORKS.z0 + 2.45, { foot: WORKS.h, up: 0.45 })], seats: [[1.8, WORKS.z0 + 2.2, Math.PI, WORKS.h + 0.45], [2.8, WORKS.z0 + 2.2, Math.PI, WORKS.h + 0.45]] },
  // A half ring of stone and turf with its back to the wind, all glass on the inside, round a garden. `use` is what whoever lives there does: bees, pots, boat, wool.
  crescent: { style: 'turf', home: true, w: 20.6, d: 15.6, tall: 4.2, off: [0, -1.2], fall: [0, 1.5], pads: [[-8.8, 8.8, -7.6, 6.4]],
    floors: [box(-6.4, 6.4, -3.8, 6.4, { y: 0 })], ways: [{ at: [0, 6.4], out: [0, 1], w: 4 }],
    solids: [...Array.from({ length: 7 }, (_, i) => { const t = -CRESCENT.turn + 2 * CRESCENT.turn * (i + 0.5) / 7, q = (CRESCENT.inn + CRESCENT.out) / 2; return { u: q * Math.sin(t), v: CRESCENT.mid - q * Math.cos(t), w: 2 * CRESCENT.out * Math.tan(CRESCENT.turn / 7), d: CRESCENT.out - CRESCENT.inn, turn: Math.PI - t }; }),
      box(-5.6, -3.5, 4.3, 5.9, { foot: 0, up: 0.38 }), box(3.5, 5.6, 4.3, 5.9, { foot: 0, up: 0.38 }), { round: 0.6, u: 0, v: 1.4, foot: 0, up: 0.3 }, box(-4.2, -2.4, -1.5, -0.4, { foot: 0, up: 1 })],
    benches: [box(-2.53, -2.07, 0.75, 2.05, { foot: 0, up: 0.46 }), box(2.07, 2.53, 0.75, 2.05, { foot: 0, up: 0.46 })], seats: [[-2.3, 1.4, Math.PI / 2, 0.46], [2.3, 1.4, -Math.PI / 2, 0.46]], who: [4.5, 3.4, 0] },
};

export const MODERN = { list: [] };
// The ground as it lies under a building at (x, z) facing a: every metre of its pads, [highest, lowest, mean].
export function groundOf(world, S, at) {
  let top = -Infinity, low = Infinity, sum = 0, n = 0;
  for (const [u0, u1, v0, v1] of S.pads) { const i = Math.ceil(u1 - u0), j = Math.ceil(v1 - v0); for (let p = 0; p <= i; p++) for (let q = 0; q <= j; q++) { const y = world.height(...at(u0 + (u1 - u0) * p / i, v0 + (v1 - v0) * q / j), false); top = Math.max(top, y); low = Math.min(low, y); sum += y; n++; } }
  return [top, low, sum / n];
}
// One, worked out on the ground it stands on: its floors, solids, seats and the ways up to it, in the world.
export function placed(world, { k, x, z, a, ...more }) {
  const S = KIND[k], s = Math.sin(a), c = Math.cos(a), at = (u, v) => [x + c * u + s * v, z - s * u + c * v], turn = (u, v) => [c * u + s * v, c * v - s * u], bare = (u, v) => world.height(...at(u, v), false);
  const [top, , mean] = groundOf(world, S, at), y = S.level === 'mean' ? mean + 0.02 : top + 0.06, floors = [], solids = [];
  let foot = y; for (let u = -S.w / 2; u <= S.w / 2; u += 1) for (let v = -S.d / 2; v <= S.d / 2; v += 1) foot = Math.min(foot, bare(u + S.off[0], v + S.off[1]));
  for (const f of S.floors) {
    const [X, Z] = at(f.u, f.v), base = { k: 'modern', x: X, z: Z, y: y + f.y, fall: 0, stone: true, ...(f.rail && { rail: f.rail }) };
    if (f.down) floors.push({ ...base, s, c, hw: f.w / 2, hd: f.d / 2 + 0.05, fall: f.down });
    else if (f.r) floors.push({ ...base, s, c, r: f.r, open: f.open.map(o => turn(...o)) });
    else floors.push({ ...base, s, c, hw: f.w / 2, hd: f.d / 2 });
  }
  const ways = S.ways.map(({ at: [u, v], out: [ou, ov], w }) => {
    let L = 0.8, drop = 0; for (let i = 0; i < 30; i++) { drop = y - Math.min(...[-1, 0, 1].map(q => bare(u + ou * L + ov * q * w * 0.4, v + ov * L + ou * q * w * 0.4))); const want = Math.max(0.8, drop / 0.3); if (want <= L) break; L += 0.25; }
    const [X, Z] = at(u + ou * L / 2, v + ov * L / 2), [ds, dc] = turn(ou, ov); if (drop > 0.1) floors.push({ k: 'modern', x: X, z: Z, s: ds, c: dc, hw: w / 2, hd: L / 2 + 0.02, y: y - drop / 2, fall: drop / L, stone: true });
    return { u, v, ou, ov, w, L, drop, end: at(u + ou * L, v + ov * L) };
  });
  for (const o of [...S.solids, ...S.benches ?? []]) {
    const [X, Z] = at(o.u, o.v), feet = o.foot !== undefined ? y + o.foot : undefined, roof = o.under ? y - 0.1 : o.top !== undefined ? y + o.top : o.up !== undefined ? feet + o.up : Infinity, low = o.up ?? Infinity;
    if (o.round) for (const t of [15, 45, 75]) { const q = t * Math.PI / 180; solids.push([X, Z, s, c, o.round * Math.cos(q), o.round * Math.sin(q), low, roof, feet]); } else solids.push([X, Z, Math.sin(a + (o.turn ?? 0)), Math.cos(a + (o.turn ?? 0)), o.w / 2, o.d / 2, low, roof, feet]);
  }
  const seats = S.seats.map(([u, v, t, h]) => { const [X, Z] = at(u, v); return { x: X, z: Z, a: a + t, y: y + h }; });
  const who = S.who && (([u, v, t]) => { const [X, Z] = at(u, v); return { x: X, z: Z, y, a: a + t }; })(S.who), mid = at(...S.off);
  return { k, x, z, a, ...more, S, y, foot, at, floors, solids, ways, seats, who, mid, r: Math.hypot(S.w, S.d) / 2 };
}

// All the air one takes up, as clearance.js has it.
export const bodyOf = M => ({ k: 'modern', x: M.mid[0], z: M.mid[1], s: Math.sin(M.a), c: Math.cos(M.a), hw: M.S.w / 2, hd: M.S.d / 2, y0: M.foot, y1: M.y + M.S.tall });

// Called once, after everything that is laid (main.js, check.mjs). told: a told story keeps its ground.
export function layModern(world, told = false, list = MODERN_SPOTS[MAP_ID] ?? []) {
  if (told || MODERN.list.length || !list.length) return MODERN;
  const was = world.feetAt(null), all = list.map(o => placed(world, o));
  for (const M of all) {
    const { S, at } = M, [cu, cv] = S.off, hu = S.w / 2, hv = S.d / 2, r = Math.min(hu, hv), long = hu >= hv, e = Math.max(0, (long ? hu : hv) - r * 0.7);
    // Its ground, two metres of air round it, and each way in to the end of its steps. (Lanes have round ends: side by side they fill the corners.)
    const lines = []; for (let q = -1; q <= 1; q += 0.5) { const o = q * r * 0.8; lines.push(long ? [...at(cu - e, cv + o), ...at(cu + e, cv + o), r * 0.45 + 2] : [...at(cu + o, cv - e), ...at(cu + o, cv + e), r * 0.45 + 2]); }
    for (const w of M.ways) lines.push([...at(w.u, w.v), ...at(w.u + w.ou * (w.L + 2.5), w.v + w.ov * (w.L + 2.5)), w.w / 2 + 0.8]);
    if (M.lane) for (let i = 0; i + 3 < M.lane.length; i += 2) lines.push([M.lane[i], M.lane[i + 1], M.lane[i + 2], M.lane[i + 3], 1.6]);
    world.clearLanes(lines);
  }
  // And whatever tree farther off reaches a branch in over it (but not one with a race plate on it).
  const bulk = all.map(bodyOf); world.clearTrees((x, z, t) => { const near = bulk.filter(b => Math.hypot(b.x - x, b.z - z) < 45); return near.length > 0 && !!treeIn(t, near) && !world.PLATES.some(p => Math.hypot(p.x - x, p.z - z) < 1.5); });
  world.treadWays(modernWays(all)); world.setFloors(all.flatMap(M => M.floors)); for (const M of all) for (const o of M.solids) world.addSolid(...o);
  MODERN.list.push(...all); world.feetAt(was);
  return MODERN;
}
// The way to each from the trail it is by, as the ground is drawn with it (main.js `gapsAt`).
export const modernWays = (all = MODERN.list) => all.filter(M => M.lane).map(M => ({ surface: 'gravel', half: 1.1, pts: M.lane }));
