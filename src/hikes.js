// Footpaths through the country between the trails (Finn, 2026-12-27: "hiking trails and stairs and stuff filling out all the worlds too"): narrow trodden ways up to a
// place with something at it, and stairs straight up a bank between two trails. hikespots.js says where they go (tools/hikespots.mjs finds the ways); what each stretch is
// follows from the ground under it: trodden earth, steps where it is steep, a timber stair with a rail where it is steeper than that, boards over water.
// Laid last of all (main.js, check.mjs), with no dice: trees, bushes and plants in the way go, nothing else moves. They are not among world.PATHS: riders, races and
// `rescue` keep to the trails. Stairs and boards are floors like any other (floors.js), so feet, bikes and horses go up them. No rendering: hikeMesh.js.
import { HIKING } from './hikespots.js';
import { MAP_ID } from './maps.js';

export const HALF_TREAD = 0.55, WIDE = 2, LANDING = 1.25, RAIL = 0.95;     // m: half a path, a stair's width, half a landing, how high a rail stands
const STEP = 2.5, STEEP = { cut: 0.28, walk: 0.36 }, STEPS = 0.17, FLIGHT = 6.5, OVER = 0.32;    // between points of a way; climbs that want a stair, and steps; the longest flight; boards over water
export const RISER = 0.17;

export const HIKES = [];                 // { n, id, end, at, pts: [[x, z, ground]], parts: [{ k: 'path' | 'steps' | 'deck', a, b, knots }], len, up, box }

// The corners of a way rounded off and put `STEP` apart.
export function eased(flat) {
  let p = []; for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1]]);
  for (let n = 0; n < 2; n++) { const q = [p[0]]; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]]; if (i) q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]); if (i + 2 < p.length) q.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q.push(p.at(-1)); p = q; }
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const n = Math.max(2, Math.round(s.at(-1) / STEP)), out = [];
  for (let i = 0, k = 1; i <= n; i++) { const d = s.at(-1) * i / n; while (k < p.length - 1 && s[k] < d) k++; const t = (d - s[k - 1]) / (s[k] - s[k - 1] || 1); out.push([p[k - 1][0] + (p[k][0] - p[k - 1][0]) * t, p[k - 1][1] + (p[k][1] - p[k - 1][1]) * t]); }
  return out;
}

// What the top of anything built at (x, z) has to clear: the ground, or the water and a bit.
const needs = (world, x, z) => { const w = world.waterAt(x, z); return w >= 0 ? world.WATERS[w].y + OVER : world.height(x, z, false) + 0.05; };

// What each stretch of a way is, from the ground under it.
export function planned(world, flat, end) {
  const pts = eased(flat).map(([x, z]) => [x, z, world.height(x, z, false)]), n = pts.length, kind = pts.map(([x, z], i) => {
    if (world.waterAt(x, z) >= 0) return 'wet';
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], g = Math.abs(b[2] - a[2]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    return g > (end ? STEEP.walk : STEEP.cut) ? 'deck' : g > STEPS ? 'steps' : 'path';
  });
  // Boards reach the bank on both sides, and a stair less than two flights' points long is only steps.
  const deck = kind.map((k, i) => k === 'wet' || kind[i - 1] === 'wet' || kind[i + 1] === 'wet' || k === 'deck');
  for (let i = 1; i < n - 1; i++) if (!deck[i] && deck[i - 1] && (deck[i + 1] || deck[i + 2])) deck[i] = true;
  for (let i = 0; i < n; i++) if (deck[i]) { let j = i; while (deck[j + 1]) j++; if (j - i < 2 && !kind.slice(i, j + 1).includes('wet')) for (let k = i; k <= j; k++) { deck[k] = false; kind[k] = 'steps'; } i = j; }
  deck[0] = deck[n - 1] = false;
  const on = pts.map(([x, z]) => { const [d, p, n] = world.nearestPath(x, z); return !!p && d < world.halfAt(p, n) + 0.8; });      // on the trail it leaves, where nothing may stand
  const what = i => (deck[i] || deck[i + 1]) && !on[i] && !on[i + 1] ? 'deck' : kind[i] === 'path' && kind[i + 1] === 'path' ? 'path' : Math.abs(pts[i + 1][2] - pts[i][2]) > 0.3 ? 'steps' : 'path';
  const parts = []; for (let i = 0; i + 1 < n; i++) { const k = what(i); if (parts.at(-1)?.k === k) parts.at(-1).b = i + 1; else parts.push({ k, a: i, b: i + 1 }); }
  for (const p of parts) if (p.k === 'deck') p.knots = flights(world, pts.slice(p.a, p.b + 1));
  let len = 0, up = 0; for (let i = 1; i < n; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const hs = pts.map(p => p[2]); up = Math.max(...hs) - Math.min(...hs);
  const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
  return { pts, parts, len, up, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] };
}
// A stair or boardwalk: straight flights from landing to landing, [x, z, top], high enough that no ground comes up through them.
function flights(world, run) {
  const keep = [0], line = (i, j) => { const [ax, az] = run[i], dx = run[j][0] - ax, dz = run[j][1] - az, l = Math.hypot(dx, dz) || 1; let off = 0; for (let k = i + 1; k < j; k++) off = Math.max(off, Math.abs((run[k][0] - ax) * dz - (run[k][1] - az) * dx) / l); return [off, l]; };
  for (let i = 0; i < run.length - 1;) { let j = i + 1; while (j + 1 < run.length) { const [off, l] = line(i, j + 1); if (off > 0.45 || l > FLIGHT) break; j++; } keep.push(j); i = j; }
  if (keep.length > 2 && line(keep.at(-2), keep.at(-1))[1] < 3.2) keep.splice(-2, 1);
  const K = keep.map(i => { const [x, z] = run[i]; let y = -1e9; for (let a = 0; a < 6; a++) y = Math.max(y, needs(world, x + LANDING * 0.8 * Math.cos(a), z + LANDING * 0.8 * Math.sin(a))); return [x, z, y]; });
  for (const i of [0, K.length - 1]) K[i][2] = needs(world, K[i][0], K[i][1]);
  for (let turn = 0; turn < 12; turn++) {
    let moved = false;
    for (let i = 0; i + 1 < K.length; i++) {
      const a = K[i], b = K[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
      for (let d = 0.4; d < l - 0.3; d += 0.6) for (const v of [-0.9, 0, 0.9]) {
        const t = d / l, gap = needs(world, a[0] + ux * d - uz * v, a[1] + uz * d + ux * v) - (a[2] + (b[2] - a[2]) * t); if (gap <= 0.01) continue;
        const wa = i ? 1 - t : 0, wb = i + 2 < K.length ? t : 0, w = wa * wa + wb * wb; if (w < 0.02) continue;      // (its two ends stay on the ground)
        a[2] += gap * wa / w; b[2] += gap * wb / w; moved = true;
      }
    }
    if (!moved) break;
  }
  return K;
}
// The floors of one: a landing at each turn, open where the flights come to it, and the flights. A rail wherever there is a drop beside it.
export function floorsOf(world, knots) {
  const out = [], n = knots.length;
  const high = (x, z, y, ux, uz) => [-1, 1].some(s => y - needs(world, x - uz * s * 1.6, z + ux * s * 1.6) > 0.55 || world.waterAt(x - uz * s * 1.6, z + ux * s * 1.6) >= 0);
  const way = i => { const a = knots[i], b = knots[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
  const railed = []; for (let i = 0; i + 1 < n; i++) { const [ux, uz, l] = way(i), a = knots[i], b = knots[i + 1]; railed.push([0.25, 0.5, 0.75].some(t => high(a[0] + ux * l * t, a[1] + uz * l * t, a[2] + (b[2] - a[2]) * t, ux, uz))); }
  for (let i = 0; i + 1 < n; i++) {
    const [ux, uz, l] = way(i), a = knots[i], b = knots[i + 1], in0 = i ? LANDING * 0.95 : 0, in1 = i + 2 < n ? LANDING * 0.95 : 0, L = l - in0 - in1, m = in0 + L / 2;
    out.push({ k: 'hike', x: a[0] + ux * m, z: a[1] + uz * m, s: ux, c: uz, hw: WIDE / 2, hd: L / 2, y: (a[2] + b[2]) / 2, fall: -(b[2] - a[2]) / L, rail: railed[i] ? RAIL : 0 });
  }
  for (let i = 1; i + 1 < n; i++) {
    const [ax, az] = way(i - 1), [bx, bz] = way(i), [x, z, y] = knots[i];
    const tx = ax + bx, tz = az + bz, tl = Math.hypot(tx, tz) || 1; out.push({ k: 'hike', x, z, s: tx / tl, c: tz / tl, r: LANDING, y, fall: 0, rail: railed[i - 1] || railed[i] ? RAIL : 0, open: [[-ax, -az], [bx, bz]] });
  }
  return out;
}

// What a walk leads to: a small level deck looking out over whatever is there, a bench on it, a register to sign and one thing more (`end`). at: [x, z, the way it looks].
export const DECK = { hw: 2.4, hd: 1.8 };
export function deckOf(world, [x, z, a]) {
  const s = Math.sin(a), c = Math.cos(a), put = (u, v) => [x + s * v + c * u, z + c * v - s * u]; let y = -1e9, low = 1e9;
  for (let u = -DECK.hw; u <= DECK.hw; u += 0.8) for (let v = -DECK.hd; v <= DECK.hd; v += 0.6) { const h = needs(world, ...put(u, v)); y = Math.max(y, h); low = Math.min(low, h); }
  y += 0.05;
  return { x, z, a, y, low, put, step: y - world.height(...put(0, -DECK.hd - 0.5), false), bench: { x: put(-1.1, -0.1)[0], z: put(-1.1, -0.1)[1], a }, book: put(1.9, -1.3), thing: put(1.45, 0.75),
    floor: { k: 'hike', x, z, s, c, ...DECK, y, fall: 0, rail: 0 } };
}
// A slide down beside the stairs: a steel chute from [x, z] to [x, z], as low over the ground as a smooth one can be. pts: [x, y, z] every metre or so, the last of them level.
export const CHUTE = 0.45;
export function slideOf(world, [ax, az, bx, bz]) {
  const len = Math.hypot(bx - ax, bz - az), n = Math.round(len), ux = (bx - ax) / len, uz = (bz - az) / len, over = [], pts = [], floors = [];
  for (let i = 0; i <= n; i++) { const d = len * i / n, x = ax + ux * d, z = az + uz * d; over.push(Math.max(needs(world, x, z), needs(world, x - uz * 0.5, z + ux * 0.5), needs(world, x + uz * 0.5, z - ux * 0.5)) + 0.22); pts.push([x, over[i], z]); }
  for (let k = 0; k < 60; k++) for (let i = 1; i < n; i++) pts[i][1] = Math.max(over[i], (pts[i - 1][1] + pts[i + 1][1]) / 2 - 0.004);
  const foot = Math.max(...over.slice(n - 3)); for (let i = n - 3; i <= n; i++) pts[i][1] = foot; for (let i = n - 4; i > 0; i--) pts[i][1] = Math.max(pts[i][1], pts[i + 1][1]);
  for (let i = 0; i < n; i += 3) { const a = pts[i], b = pts[Math.min(n, i + 3)], l = Math.hypot(b[0] - a[0], b[2] - a[2]); if (l > 0.2) floors.push({ k: 'hike', x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, s: ux, c: uz, hw: CHUTE + 0.08, hd: l / 2, y: (a[1] + b[1]) / 2, fall: (a[1] - b[1]) / l, rail: 0 }); }
  return { pts, len, ux, uz, a: Math.atan2(ux, uz), drop: pts[0][1] - foot, floors };
}
// Sat on one: how far down it (m) and how fast, a step at a time. True while still going.
export function slideStep(S, q, dt) {
  const n = S.pts.length - 1, i = Math.min(n - 1, Math.floor(q.d / S.len * n)), g = (S.pts[i][1] - S.pts[i + 1][1]) / (S.len / n), l = Math.hypot(1, g);
  q.v = Math.max(0.6, q.v + (9.8 * g / l - 1.1 - 0.035 * q.v * q.v) * dt); q.d += q.v / l * dt; q.g = (q.g ?? g) + (g - (q.g ?? g)) * Math.min(1, dt * 10);
  const t = Math.min(n, q.d / S.len * n), k = Math.min(n - 1, Math.floor(t)), f = t - k, [a, b] = [S.pts[k], S.pts[k + 1]];
  q.x = a[0] + (b[0] - a[0]) * f; q.y = a[1] + (b[1] - a[1]) * f; q.z = a[2] + (b[2] - a[2]) * f; q.t = (q.t ?? 0) + dt;
  return q.d < S.len;
}

export function layHikes(world, list = HIKING[MAP_ID] ?? []) {         // list: only for the tool that looks for them
  if (HIKES.length || !list.length) return HIKES;
  const was = world.feetAt(null), floors = [];
  for (const h of list) {
    const o = { ...h, id: `${MAP_ID}:${h.n}`, ...planned(world, h.p, h.end) }; delete o.p;
    o.floors = o.parts.filter(p => p.k === 'deck').flatMap(p => floorsOf(world, p.knots)); floors.push(...o.floors);
    HIKES.push(o);
  }
  for (const o of HIKES) {
    if (o.end) { o.deck = deckOf(world, o.at); floors.push(o.deck.floor); }
    if (o.slide) { o.slide = slideOf(world, o.slide); floors.push(...o.slide.floors); }
  }
  world.treadHikes(HIKES);
  world.setFloors(floors); world.feetAt(was);
  return HIKES;
}
// The ways as the ground is drawn with them (groundlook.js): only where feet are on it.
const DRAWN = 0.82;                      // m: any narrower and the ground's own squares, a metre or more across, break it up
export const treads = () => HIKES.flatMap(h => h.parts.filter(p => p.k !== 'deck').map(p => ({ surface: 'dirt', half: DRAWN, pts: h.pts.slice(p.a, p.b + 1).flatMap(q => [q[0], q[1]]) })));
// The one (x, z) is on, within `within` metres, or null.
export function hikeAt(x, z, within = 2.5) {
  for (const h of HIKES) {
    const [x0, x1, z0, z1] = h.box; if (x < x0 - within || x > x1 + within || z < z0 - within || z > z1 + within) continue;
    if (h.pts.some(p => Math.hypot(p[0] - x, p[1] - z) < within + 0.6)) return h;
  }
  return null;
}
