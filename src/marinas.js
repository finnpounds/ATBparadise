// Where the boats with engines are (motors.js): a small dock at each fishing town, and by the open water of the other islands, with what is tied up at it, the lobster boat lying
// off at anchor, and its trap buoys. `layMarinas()` (main.js and check.mjs, after everything else, no dice) finds each dock's edge of the water from a stored spot and adds its boards to
// the floors (floors.js), so nothing placed before it moved. No rendering. Not in the told stories, which were written without them; in Story mode the docks always, the boats from when the plot allows (year/fleet.js).
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { MOTORS, fits, outOf } from './motors.js';
import { afloat } from './boats.js';
import { pieceAt } from './fishing.js';
import { laySlack } from './slackline.js';

// n: its name. x, z: a spot on dry land behind it. h: the way the dock runs out. left, right: what is tied up on each side, from the shore out. off: [metres past the dock's end, metres to
// its left] a lobster boat lies at anchor. gap: metres left free by the shore, where the tide goes out from under a boat.
export const PLACES = {
  tutorial: [{ n: 'Little Ringham harbor', x: -182, z: 236, h: Math.PI / 2, left: ['lobster'], right: ['skiff', 'jetski'] }],
  fourwinds: [
    { n: 'Fog Cove', x: -1010, z: 486, h: -Math.PI / 2, left: ['lobster'], right: ['skiff', 'jetski'], off: [38, -14] },
    { n: 'Mango Cay', x: -1296, z: -255, h: 0.785, left: ['jetski', 'jetski'], right: ['airboat'] },
    { n: 'Shiosai', x: 1430, z: 605, h: 2.356, left: ['jetski'], right: ['skiff', 'skiff'] },
  ],
  homespoke: [
    { n: 'the harbor front', x: -430, z: 424, h: 0, left: ['lobster'], right: ['skiff', 'jetski'], off: [34, 16], gap: 3 },
    { n: 'The Long Look', x: 373, z: 253, h: 4.189, left: ['skiff'], right: ['jetski'] },
  ],
  highland: [{ n: 'Shore Street', x: -566, z: 81, h: 0, left: ['lobster'], right: ['skiff', 'airboat'] }],
  fellsisland: [{ n: 'Fells Harbour', x: -566, z: 116, h: 4.078, left: ['lobster'], right: ['skiff', 'jetski'], off: [36, 12] }],
  bridges: [{ n: 'Big Lake', x: 364, z: -641, h: 2.618, left: ['skiff'], right: ['jetski'] }],
  paradise: [{ n: 'Bluebird Lake', x: 481, z: 344, h: 0.524, left: ['skiff'], right: ['jetski'] }],
  dropout: [{ n: 'The Strand', x: -708, z: 158, h: 4.974, left: ['jetski', 'jetski'], right: ['skiff'] }],
  fattire: [{ n: 'Blue Lagoon', x: -388, z: 390, h: 2.356, left: ['airboat'], right: ['jetski', 'skiff'] }],
  redwood: [
    { n: 'Elk Lagoon', x: -607, z: -642, h: Math.PI, left: ['airboat'], right: ['skiff'] },
    { n: 'the crab dock', x: 414, z: 842, h: Math.PI / 2, left: ['lobster'], right: ['skiff'], off: [36, -12] },
  ],
  ridgegap: [{ n: 'Beaver Ponds', x: -383, z: 435, h: 4.189, left: ['airboat'], right: ['skiff'] }],
  driftless: [{ n: 'Mill Pond', x: 120, z: 64, h: 3.665, left: ['skiff'], right: ['airboat'] }],
  harvard: [{ n: 'the Charles', x: 6, z: 604, h: Math.PI, left: ['skiff'], right: ['jetski'] }],
  strade: [{ n: 'the Tyrrhenian', x: -215, z: 663, h: 0.262, left: ['lobster'], right: ['skiff', 'jetski'] }],
  volcano: [{ n: 'the Ember Sea', x: 770, z: 491, h: 1.047, left: ['jetski'], right: ['skiff', 'airboat'] }],
  wheelhouse: [{ n: 'Big Lake', x: 300.7, z: 134.6, h: 3.703, left: ['airboat'], right: ['skiff', 'jetski'] }],
  highflange: [{ n: 'the Sound', x: 60, z: 540, h: 0, left: ['skiff'], right: ['jetski'] }],
};
// What they are painted, and called. The lobster boats have a name on the transom, like any.
const PAINT = { skiff: [0x6f8f7a, 0xb8432f, 0x3f6f94, 0xd8d2c0], jetski: [0xe05a2b, 0x2f8f8a, 0xf2c230, 0x7a4fa0], airboat: [0x7f9f6a, 0xd9a441, 0x5f93a8], lobster: [['Second Wind', 0xf2efe6, 0x2f5d8a], ['Miss Patricia', 0xeef0ea, 0x8f2f2a], ['Slow Leak', 0xf4ecd6, 0x2f6f4f], ['Low Tide Clyde', 0xe8eef0, 0x3a3f46]] };
export const DECK = 0.62, WIDE = 2.2;                   // a dock's top over the water, and how wide it is

export const MARINAS = [], MOORED = [], TRAPS = [];
let laid = false;
// Metres out from (x, z) at heading h to the water, and to water that stays: [first, always], or null.
function shore(x, z, h) {
  const s = Math.sin(h), c = Math.cos(h); let first = null;
  for (let r = 0; r < 70; r += 0.5) { const px = x + s * r, pz = z + c * r; if (first === null && world.surfaceAt(px, pz) === 'water' && afloat(px, pz) && afloat(px + s * 1.5, pz + c * 1.5)) first = r; if (first !== null && world.alwaysWet(px, pz) && world.alwaysWet(px + s * 2, pz + c * 2)) return [first, r]; }
  return null;
}
export function layMarinas() { if (!laid) { laid = true; world.asLaidOut(lay); } return MARINAS; }
function lay() {
  const floors = [], count = { skiff: 0, jetski: 0, airboat: 0, lobster: 0 };
  for (const P of PLACES[MAP_ID] ?? []) {
    const e = shore(P.x, P.z, P.h); if (!e) continue;
    const s = Math.sin(P.h), c = Math.cos(P.h), [first, always] = e, at = (u, v) => [P.x + s * v + c * u, P.z + c * v - s * u], ground = v => world.height(...at(0, v), false);
    const wy = pieceAt(...at(0, always + 1))?.y; if (wy === undefined) continue;
    const y = wy + DECK; let stay = always + (P.gap ?? 1);
    // From dry ground: a ramp from where the bank is no more than a third steeper or lower than the boards.
    const wetEnd = v => [-1, 0, 1].some(u => world.surfaceAt(...at(u, v - 0.4)) === 'water');      // (a bank that runs slantwise)
    const steep = v => [0.5, 1, 1.5].some(d => Math.abs(ground(v - d) - ground(v - d + 0.5)) > 0.27);                          // nor off the brow of a bank too steep to ride back up
    // The ramp's two ends, the shortest there is that never dips into the bank: it reaches out over the water where the bank is high.
    const over = (f, e) => { const g = ground(f) + 0.03; if (Math.abs(g - y) > 0.34 * (e - f)) return false; for (let v = f; v < e; v += 0.25) if (ground(v) > g + (y - g) * (v - f) / (e - f) + 0.08) return false; return true; };
    let foot = first - 1, end = first + 1; seek: for (let e = first + 1; e < first + 9; e += 0.5) for (let f = first - 1; f > first - 9; f -= 0.5) if (!wetEnd(f) && !steep(f) && over(f, e)) { foot = f; end = e; break seek; }
    stay = Math.max(stay, end - 1);
    const boats = []; let long = stay + 3;
    for (const [side, list] of [[1, P.left], [-1, P.right]]) { let v = stay + 1.5; for (const kind of list ?? []) { const K = MOTORS[kind]; boats.push({ kind, u: side * (WIDE / 2 + K.beam / 2 + 0.22), v: v + K.len / 2 }); v += K.len + 1.4; } long = Math.max(long, v - 0.6); }
    const boards = (v0, v1, y0, y1, w = WIDE) => { const [x, z] = at(0, (v0 + v1) / 2); floors.push({ k: 'dock', x, z, s, c, hw: w / 2, hd: (v1 - v0) / 2, y: (y0 + y1) / 2, fall: (y0 - y1) / (v1 - v0), stone: false, marina: true }); return [v0, v1, y0, y1]; };
    const parts = [boards(foot, end, ground(foot) + 0.03, y), boards(end - 0.06, long, y, y)];
    const M = { n: P.n, x: P.x, z: P.z, h: P.h, wy, y, foot, first, stay, long, parts, at, get tide() { return pieceAt(...at(0, long + 2))?.y ?? wy; }, end: at(0, long), start: at(0, foot), piece: pieceAt(...at(0, long + 2)) };
    MARINAS.push(M);
    const moor = (kind, x, z, heading, more) => { const n = count[kind]++, p = PAINT[kind][n % PAINT[kind].length]; MOORED.push({ kind, x, z, heading, y: wy, marina: M, id: `${MARINAS.length}-${MOORED.length}`, ...(kind === 'lobster' ? { name: p[0], color: p[1], trim: p[2] } : { name: MOTORS[kind].name, color: p }), ...more }); };
    for (const b of boats) moor(b.kind, ...at(b.u, b.v), P.h, { tied: true });
    if (P.off) moor('lobster', ...at(P.off[1], long + P.off[0]), P.h + 0.6, { anchored: true });
    // Its traps: round about, on open water that stays, 45 m apart or more and none in the way out.
    if (MOORED.some(b => b.marina === M && b.kind === 'lobster')) {
      let n = 0; const [ex, ez] = M.end;
      for (const far of [false, true]) for (const [r, a] of [[70, 0.5], [75, -0.5], [115, 0], [125, 0.75], [125, -0.75], [170, 0.35], [170, -0.35], [90, 1.1], [90, -1.1], [55, 0.1], [140, 1.3], [140, -1.3], [210, 0.8], [210, -0.8], [240, 1.3], [240, -1.3]]) {
        const h = P.h + a, x = ex + Math.sin(h) * r, z = ez + Math.cos(h) * r;
        if (n >= 6 || TRAPS.some(t => Math.hypot(t.x - x, t.z - z) < 40) || MOORED.some(b => Math.hypot(b.x - x, b.z - z) < 14) || Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 60 || pieceAt(x, z)?.body !== M.piece?.body) continue;
        let open = true; for (let k = 0; k < 8 && open; k++) for (const q of [4, 9]) { const px = x + q * Math.sin(k * 0.785), pz = z + q * Math.cos(k * 0.785); if (!afloat(px, pz) || !world.alwaysWet(px, pz)) open = false; }
        for (let k = 0; k < r && open && !far; k += 5) if (!afloat(ex + Math.sin(h) * k, ez + Math.cos(h) * k)) open = false;      // first the ones in sight of the dock, then round the corner
        if (open) { TRAPS.push({ x, z, marina: M, id: TRAPS.length }); n++; }
      }
    }
  }
  if (floors.length) world.setFloors(floors);
  // The bayou boats drawn up in the swamps, bow to the water (AIRBOATS in world.js: [{ x, z, heading }]): no dock, only a low bank.
  for (const q of world.AIRBOATS ?? []) {
    let wl; for (let v = 0; v < 26 && wl === undefined; v += 0.5) wl = pieceAt(q.x + Math.sin(q.heading) * v, q.z + Math.cos(q.heading) * v)?.y; if (wl === undefined) continue;
    const n = count.airboat++; MOORED.push({ kind: 'airboat', x: q.x, z: q.z, heading: q.heading, y: Math.max(wl, world.height(q.x, q.z) + 0.08), wl, on: 'bank', marina: { n: q.n ?? 'the swamp', x: q.x, z: q.z, h: q.heading }, id: `swamp-${n}`, name: MOTORS.airboat.name, color: PAINT.airboat[n % PAINT.airboat.length] });
  }
  laySlack({ MOORED, TRAPS, deck: DECK, pieceAt });     // Old Chainstay's fishing town, and the boats at its piers
}
// The marina whose dock (x, z) is on or by, or null.
export const marinaAt = (x, z, r = 6) => MARINAS.find(M => { const dx = x - M.x, dz = z - M.z, v = dx * Math.sin(M.h) + dz * Math.cos(M.h), u = dx * Math.cos(M.h) - dz * Math.sin(M.h); return v > M.foot - r && v < M.long + r && Math.abs(u) < WIDE / 2 + r; }) ?? null;
export { outOf, fits };
