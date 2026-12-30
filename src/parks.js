// Concrete and smooth tarmac (Finn, 2026-12-26: "another map with skateparks and hills and all that good stuff"): skateparks, a drainage ditch, a dam's
// spillway, empty swimming pools and paved downhill roads, as exact shapes rather than squares of the land's grid. No drawing: world.js asks `at` for the ground
// wherever a map has any (`places.parks`, tools/dropout_parks.mjs), and parkMesh.js draws the same shapes. A map without them never makes this.
//
// A park is a level slab { n, x, z, yaw, y, w, d, shapes }, its shapes in its own frame, u to its right and v ahead (yaw 0 looks toward +z). They are:
//   bowl   { blobs: [[u, v, r] or [u, v, u2, v2, r], ...], soft, deep, to: [u, v, u2, v2, deep2] }   cut down into the slab: circles and thick lines run together,
//          the depth going from `deep` to `deep2` between the two points of `to`
//   mound  { poly: [[u, v], ...], faces: ['arc' | 'bank' | 'step' | 'stair', ...], h }   built up on it: each face of a convex outline rises its own way to h
//   ledge  { a, b, w, h }, rail { pts: [[u, v, over], ...] }   things to grind, `over` the height above whatever is under them
//   roll   { pts: [[u, v], ...], half, h, every, bank, shut }   a paved pump track: a tread with rollers in it, `every` metres apart, banked round its bends
// A transition is part of a circle that ends at LIP, whatever its height, so every curve in the game feels like one of the family.
import { ready } from './grind.js';

export const LIP = Math.PI / 3, BANK = 0.7, STAIR = 0.5;               // rad at the coping; how much a flat bank and a flight of steps rise a metre
const ROUND = 1 / (1 - Math.cos(LIP)), SIN = Math.sin(LIP);           // radius for each metre of height
export const runOf = (face, h) => face === 'arc' ? h * ROUND * SIN : face === 'bank' ? h / BANK : face === 'stair' ? h / STAIR : 0.04;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// How high a face has got s metres in from its foot.
export function rise(face, s, h) {
  if (s <= 0) return 0;
  if (face === 'arc') { const R = h * ROUND, run = R * SIN; return s >= run ? h : R - Math.sqrt(R * R - s * s); }
  if (face === 'bank') { const f = 0.35; return Math.min(h, s < f ? BANK * s * s / (2 * f) : BANK * (s - f / 2)); }      // the foot of a bank is rolled, not creased
  if (face === 'stair') return Math.min(h, s * STAIR);
  return h * Math.min(1, s / 0.04);
}
const smax = (a, b, k) => { if (!(k > 0)) return Math.max(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k / 4; };
const segGap = (u, v, a, b, c, d) => { const du = c - a, dv = d - b, t = clamp(((u - a) * du + (v - b) * dv) / (du * du + dv * dv || 1), 0, 1); return Math.hypot(u - a - du * t, v - b - dv * t); };
// How far inside a bowl's rim a spot is; less than nothing outside it.
export function bowlIn(s, u, v) { let m = -1e9; for (const b of s.blobs) m = smax(m, b.length === 3 ? b[2] - Math.hypot(u - b[0], v - b[1]) : b[4] - segGap(u, v, b[0], b[1], b[2], b[3]), s.soft ?? 0); return m; }
export function bowlDeep(s, u, v) { if (!s.to) return s.deep; const [a, b, c, d, deep2] = s.to, du = c - a, dv = d - b; return s.deep + (deep2 - s.deep) * ease(((u - a) * du + (v - b) * dv) / (du * du + dv * dv)); }
// How far down it is there.
export function bowlDrop(s, u, v) { const d = bowlIn(s, u, v); if (d <= 0) return 0; const D = bowlDeep(s, u, v); return D - rise('arc', runOf('arc', D) - d, D); }
// A mound's edges as lines, worked out once: { u, v (a point), nu, nv (into it), face }.
function edges(s) {
  if (s.edges) return s.edges;
  let turn = 0; const P = s.poly, n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; turn += a[0] * b[1] - b[0] * a[1]; }
  const g = Math.sign(turn);
  return s.edges = P.map((a, i) => { const b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { u: a[0], v: a[1], nu: -(b[1] - a[1]) / L * g, nv: (b[0] - a[0]) / L * g, face: s.faces[i] ?? s.faces.at(-1) }; });
}
export function moundUp(s, u, v) { let y = s.h; for (const e of edges(s)) { const d = (u - e.u) * e.nu + (v - e.v) * e.nv; if (d <= 0) return 0; y = Math.min(y, rise(e.face, d, s.h)); } return y; }
// The nearest of a line's points [[a, b], ...]: { d, side (its right is 1), s, len, i, t }.
function near(P, S, u, v, shut) {
  let best = null, m = 1e9;
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], b = P[i + 1], du = b[0] - a[0], dv = b[1] - a[1], L2 = du * du + dv * dv || 1, t = clamp(((u - a[0]) * du + (v - a[1]) * dv) / L2, 0, 1), eu = u - a[0] - du * t, ev = v - a[1] - dv * t, d = eu * eu + ev * ev;
    if (d < m) { m = d; best = { i, t, side: Math.sign(eu * -dv + ev * du) || 1 }; }
  }
  best.d = Math.sqrt(m); best.s = S[best.i] + (S[best.i + 1] - S[best.i]) * best.t;
  return best;
}
const sums = P => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return s; };
// The way a line faces at each of its points: halfway between the stretch before and the one after.
const faces = P => P.map((p, i) => {
  let x = 0, z = 0; for (const k of [i - 1, i]) if (k >= 0 && k + 1 < P.length) { const dx = P[k + 1][0] - P[k][0], dz = P[k + 1][1] - P[k][1], l = Math.hypot(dx, dz) || 1; x += dx / l; z += dz / l; }
  const l = Math.hypot(x, z) || 1; return [x / l, z / l];
});
// How sharply a line bends at each of its points, softened (1 / metres; positive bends to its left as u is right and v ahead).
function bends(P, shut) {
  const n = P.length, k = P.map((_, i) => { const a = P[shut ? (i - 1 + n - 1) % (n - 1) : Math.max(0, i - 1)], b = P[i], c = P[shut ? (i + 1) % (n - 1) : Math.min(n - 1, i + 1)], h0 = Math.atan2(b[0] - a[0], b[1] - a[1]), h1 = Math.atan2(c[0] - b[0], c[1] - b[1]), L = (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2; return L < 0.01 ? 0 : Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0)) / L; });
  for (let r = 0; r < 6; r++) { const was = [...k]; for (let i = 0; i < n; i++) k[i] = (was[Math.max(0, i - 1)] + 2 * was[i] + was[Math.min(n - 1, i + 1)]) / 4; }
  return k;
}
const SHOULDER = 1;                                                    // a pump track's tread goes on this far past its half before it falls away
function rollUp(s, u, v) {
  s.sum ??= sums(s.pts); s.bend ??= bends(s.pts, s.shut);
  const q = near(s.pts, s.sum, u, v), out = q.d - s.half; if (out > SHOULDER + 1.4) return 0;
  const k = s.bend[q.i] + (s.bend[q.i + 1] - s.bend[q.i]) * q.t, L = s.sum.at(-1), ends = s.shut ? 1 : ease(Math.min(q.s, L - q.s) / 4), turn = clamp(Math.abs(k) * 9 - 0.25, 0, 1);
  const wave = s.h * 0.5 * (1 - Math.cos(2 * Math.PI * q.s / (L / Math.round(L / s.every)))) * (1 - turn), high = q.side * Math.sign(k) > 0 ? q.d : -q.d;   // the outside of a bend is up
  const berm = (s.bank ?? 0) * turn * ease((high + s.half * 0.6) / (s.half * 1.6 + SHOULDER));
  return (0.12 + wave + berm) * ends * (1 - ease((out - SHOULDER) / 1.4));
}
// A thing built on the slab at (u, v) of park p: how far it is over (or under) the slab.
export function lieOf(p, u, v) {
  let y = 0, down = 0;
  for (const s of p.shapes) {
    if (s.box && (u < s.box[0] || u > s.box[1] || v < s.box[2] || v > s.box[3])) continue;
    if (s.k === 'mound') y = Math.max(y, moundUp(s, u, v));
    else if (s.k === 'bowl') down = Math.max(down, bowlDrop(s, u, v));
    else if (s.k === 'roll') y = Math.max(y, rollUp(s, u, v));
  }
  return y - down;
}
const boxOf = s => {
  const P = s.k === 'mound' ? s.poly : s.k === 'roll' ? s.pts : s.k === 'bowl' ? s.blobs.flatMap(b => b.length === 3 ? [[b[0] - b[2], b[1] - b[2]], [b[0] + b[2], b[1] + b[2]]] : [[b[0] - b[4], b[1] - b[4]], [b[0] + b[4], b[1] + b[4]], [b[2] - b[4], b[3] - b[4]], [b[2] + b[4], b[3] + b[4]]]) : null;
  if (!P) return null;
  const m = s.k === 'roll' ? s.half + SHOULDER + 1.5 : (s.soft ?? 0) / 4 + 0.1, a = P.map(q => q[0]), b = P.map(q => q[1]);
  return [Math.min(...a) - m, Math.max(...a) + m, Math.min(...b) - m, Math.max(...b) + m];
};

const TILE = 16, EDGE = 2.5;                                          // metres outside a slab over which the land comes to meet it
export const WAY_OUT = 6;                                             // and outside a road
// parks as above; ways: { n, kind: 'road' | 'ditch' | 'chute', half, pts: [x, z, y, tilt or depth, ...], half2 }, y the height of its middle (a ditch's: of its rim).
// A road's tilt is how much its right side is over its middle, a metre. half2: how wide a chute has got by its end. A ditch and a chute stop square at their ends.
// jibs: rails and boxes out on a hillside, { k: 'rail' | 'ledge', a: [x, y, z], b, w, h }, a and b the ends of its top, h how far that is over the ground.
export function createParks({ parks = [], ways = [], jibs = [] }) {
  const tiles = new Map(), key = (i, j) => (i + 2048) * 4096 + j + 2048, NONE = [];
  const put = (o, x0, z0, x1, z1) => { for (let i = Math.floor(x0 / TILE); i <= Math.floor(x1 / TILE); i++) for (let j = Math.floor(z0 / TILE); j <= Math.floor(z1 / TILE); j++) { const k = key(i, j); let l = tiles.get(k); if (!l) tiles.set(k, l = []); if (!l.includes(o)) l.push(o); } };
  const list = parks.map(p => ({ ...p, shapes: p.shapes.map(s => ({ ...s, box: boxOf(s) })), s: Math.sin(p.yaw), c: Math.cos(p.yaw) }));
  // Each way in pieces of a few points, so a spot looks only at the ones by it.
  const byTiles = ({ P, reach }) => {
    const byTile = new Map(), R = reach + WAY_OUT;
    for (let i = 0; i + 1 < P.length; i++) {
      const [a, b] = [P[i], P[i + 1]];
      for (let x = Math.floor((Math.min(a[0], b[0]) - R) / TILE); x <= Math.floor((Math.max(a[0], b[0]) + R) / TILE); x++) for (let z = Math.floor((Math.min(a[1], b[1]) - R) / TILE); z <= Math.floor((Math.max(a[1], b[1]) + R) / TILE); z++) { const k = key(x, z); byTile.has(k) ? byTile.get(k).push(i) : byTile.set(k, [i]); }
    }
    return byTile;
  };
  const laid = ways.map(w => {
    const P = [], n = w.pts.length / 4; for (let i = 0; i < n; i++) P.push(w.pts.slice(4 * i, 4 * i + 4));
    const o = { ...w, P, S: sums(P), reach: w.kind === 'ditch' ? w.half + 7 : Math.max(w.half, w.half2 ?? 0) + 1.2 };
    o.byTile = byTiles(o);
    return o;
  });
  for (const w of [...laid].sort((a, b) => (a.kind === 'road') - (b.kind === 'road'))) for (const k of w.byTile.keys())   // a road last: where the ditch meets one, the road's own slope wins
    { const l = tiles.get(k); l ? l.push(w) : tiles.set(k, [w]); }
  for (const p of list) { const r = Math.hypot(p.w, p.d) / 2 + EDGE; put(p, p.x - r, p.z - r, p.x + r, p.z + r); }
  // A road laid another way from its point `a` on, before anything is drawn (toproads.js): pts, its points there now, as many as they were.
  function move(w, a, pts) {
    pts.forEach((q, i) => { w.P[a + i] = q; }); w.S = sums(w.P); w.T = null; w.byTile = byTiles(w);
    for (const k of w.byTile.keys()) { const l = tiles.get(k); if (!l) tiles.set(k, [w]); else if (!l.includes(w)) l.push(w); }
  }
  const local = (p, x, z) => { const dx = x - p.x, dz = z - p.z; return [dx * p.c - dz * p.s, dx * p.s + dz * p.c]; };
  const world = (p, u, v) => [p.x + u * p.c + v * p.s, p.z - u * p.s + v * p.c];
  const slabGap = (p, u, v) => { const r = p.round ?? 2, a = Math.abs(u) - p.w / 2 + r, b = Math.abs(v) - p.d / 2 + r; return Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - r; };   // metres outside its edge, corners rounded
  const on = [0, 0, 0, 0, 0, 0];                                           // of a way: [metres from its middle, its height there, tilt or depth, metres along, side, half its width]
  function onWay(w, x, z) {
    const near = w.byTile.get(key(Math.floor(x / TILE), Math.floor(z / TILE)));
    if (!near) return null;
    let m = 1e9, past = false, i = 0;
    for (const k of near) {
      const a = w.P[k], b = w.P[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, raw = ((x - a[0]) * dx + (z - a[1]) * dz) / L2, t = clamp(raw, 0, 1), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = ex * ex + ez * ez;
      if (d < m) { m = d; i = k; past = k === 0 && raw < 0 || k === w.P.length - 2 && raw > 1; on[1] = a[2] + (b[2] - a[2]) * t; on[2] = a[3] + (b[3] - a[3]) * t; on[3] = w.S[k] + (w.S[k + 1] - w.S[k]) * t; on[4] = Math.sign(ex * -dz + ez * dx) || 1; }
    }
    if (past && w.kind !== 'road') return null;
    if (w.kind === 'road') {
      // How far along by the way the road faces at each point, square off its middle at a point being the same spot for the stretch before and after: by the nearest spot
      // there was a step where they meet on the inside of a bend, an inch and a half on a steep one.
      w.T ??= faces(w.P);
      const off = k => (x - w.P[k][0]) * w.T[k][0] + (z - w.P[k][1]) * w.T[k][1];
      if (i > 0 && off(i) < 0) i--; else if (i < w.P.length - 2 && off(i + 1) > 0) i++;
      const a = w.P[i], b = w.P[i + 1], back = off(i), ahead = -off(i + 1), t = clamp(back / (back + ahead || 1), 0, 1);
      on[1] = a[2] + (b[2] - a[2]) * t; on[2] = a[3] + (b[3] - a[3]) * t; on[3] = w.S[i] + (w.S[i + 1] - w.S[i]) * t;
      // One that toproads.js took over goes through its points in a curve, with no kink in the grade at each.
      if (w.curve) { const [y, d] = w.curve(i, t, x, z); on[1] = y; on[2] = 0; m = d * d; }
    }
    on[0] = Math.sqrt(m); on[5] = w.half2 === undefined ? w.half : w.half + (w.half2 - w.half) * on[3] / w.S.at(-1);
    return on;
  }
  const reachOf = (w, q) => w.kind === 'ditch' ? w.half + runOf('arc', Math.max(0.3, q[2])) + 0.8 : q[5] + (w.kind === 'road' ? 1 : 0.6);          // how far out its own paving goes
  // The shape across a way: a road leans into its bends; a ditch has a flat floor, two curved banks and a kerb of concrete; a chute (the spillway) is a road between low walls.
  const lies = (w, q) => {
    if (w.kind === 'road') return q[1] + q[2] * q[4] * Math.min(q[0], w.half + 0.8);
    if (w.kind === 'chute') return q[1] + rise('arc', q[0] - (q[5] - runOf('arc', q[2])), q[2]);
    const D = q[2]; return D < 0.02 ? q[1] : q[1] - D + rise('arc', q[0] - w.half, D);
  };
  // The ground at (x, z), where the land without any of this is at h.
  function at(x, z, h) {
    const l = tiles.get(key(Math.floor(x / TILE), Math.floor(z / TILE)));
    if (!l) return h;
    for (const o of l) {
      if (o.P) { const q = onWay(o, x, z); if (!q) continue; const out = q[0] - reachOf(o, q); if (out < WAY_OUT) { const y = lies(o, q); h = out <= 0 ? y : y + (h - y) * ease(out / WAY_OUT); } }
      else { const [u, v] = local(o, x, z), out = slabGap(o, u, v); if (out < EDGE) { const y = o.y + (out < 0 ? lieOf(o, u, v) : 0); h = out <= 0 ? y : y + (h - y) * ease(out / EDGE); } }
    }
    return h;
  }
  // What is there: the park or the way whose own ground it is, or null. pad: metres more all round.
  function on2(x, z, pad = 0) {
    const l = tiles.get(key(Math.floor(x / TILE), Math.floor(z / TILE))); if (!l) return null;
    for (let i = l.length; i--;) { const o = l[i]; if (o.P) { const q = onWay(o, x, z); if (q && q[0] < reachOf(o, q) + pad) return o; } else { const [u, v] = local(o, x, z); if (slabGap(o, u, v) < pad) return o; } }
    return null;
  }
  // Every half metre of concrete there is, for world.js to pave; the roads are paved as any road is.
  function cells(each) {
    for (const p of list) { const r = Math.hypot(p.w, p.d) / 2; for (let x = Math.floor(p.x - r) + 0.25; x < p.x + r; x += 0.5) for (let z = Math.floor(p.z - r) + 0.25; z < p.z + r; z += 0.5) if (slabGap(p, ...local(p, x, z)) < 0) each(x, z); }
    for (const w of laid) if (w.kind !== 'road') for (const [x0, z0] of w.P) for (let a = -w.reach; a <= w.reach; a += 0.5) for (let b = -w.reach; b <= w.reach; b += 0.5) { const x = Math.floor((x0 + a) * 2) / 2 + 0.25, z = Math.floor((z0 + b) * 2) / 2 + 0.25, q = onWay(w, x, z); if (q && q[0] < reachOf(w, q)) each(x, z); }
  }
  // What there is to grind, and what is solid: ledges, rails, and the copings of the bowls and transitions.
  const grinds = [], solids = [];
  for (const p of list) for (const s of p.shapes) {
    const up = (u, v) => p.y + lieOf(p, u, v), pt = (u, v, y) => { const [x, z] = world(p, u, v); return [x, y, z]; };
    if (s.k === 'ledge') {
      const [a, b] = [s.a, s.b], L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = s.w ?? 0.5, y0 = up(...a), y1 = up(...b), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [mx, mz] = world(p, ...m), [ax, az] = world(p, ...a), [bx, bz] = world(p, ...b);
      grinds.push(ready({ kind: 'ledge', park: p.n, solid: true, w: w / 2, h: s.h, pts: [pt(...a, y0 + s.h), pt(...b, y1 + s.h)] }));
      solids.push({ x: mx, z: mz, ux: (bx - ax) / L, uz: (bz - az) / L, hw: w / 2, hd: L / 2, low: s.h, y0, y1, h: s.h });
    } else if (s.k === 'rail') grinds.push(ready({ kind: 'rail', park: p.n, solid: true, w: 0.03, pts: s.pts.map(([u, v, over]) => pt(u, v, up(u, v) + over)) }));
  }
  for (const p of list) for (const [u, v, r] of p.posts ?? []) { const [x, z] = world(p, u, v); solids.push({ x, z, ux: 1, uz: 0, hw: r, hd: r, low: Infinity, post: true }); }
  for (const j of jibs) {
    const [a, b] = [j.a, j.b], L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    grinds.push(ready({ kind: j.k, park: j.n, solid: true, w: j.w / 2, h: j.h, pts: [[...a], [...b]] }));
    if (j.k === 'ledge') solids.push({ x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, ux: (b[0] - a[0]) / L, uz: (b[2] - a[2]) / L, hw: j.w / 2, hd: L / 2, low: j.h });
  }
  // How far the land's own squares, `cell` metres wide, are to be drawn under the concrete: not at all by its edge, where the two meet.
  function sunk(x, z, cell) {
    const l = tiles.get(key(Math.floor(x / TILE), Math.floor(z / TILE))); if (!l) return 0;
    let most = 0;
    for (const o of l) {
      let deep; if (o.P) { const q = onWay(o, x, z); if (!q) continue; deep = reachOf(o, q) - q[0]; } else deep = -slabGap(o, ...local(o, x, z));
      if (deep <= 0) continue;
      const inner = deep >= cell * 1.05;
      if (o.kind === 'road') { if (!inner) continue; most = Math.max(most, 0.2 + cell * 0.04); continue; }
      const y = at(x, z, 0); let low = y; for (let a = 0; a < 8; a++) low = Math.min(low, at(x + Math.sin(a * 0.785) * cell, z + Math.cos(a * 0.785) * cell, y));
      most = Math.max(most, y - low + (inner ? 0.25 : 0));
    }
    return most;
  }
  return { parks: list, ways: laid, jibs, move, sunk, at, on: on2, onWay, cells, grinds, solids, local, world, slabGap, lies, reachOf };
}
