// The Gap Line: Clearanceville's Rail Trail as the railway it was (Finn, 2026-12-28: "I like history and trains", of "a bike path along an abandoned railway, with stations that turned into a bakery, a bathhouse
// and someone's home"). Where everything along it is, what of it is solid, what can be stood on, and the rules of its signals. oldlineMesh.js draws it; oldlinePlay.js is who is there and what there is to do.
//
// Laid last of all (main.js, check.mjs) on the trail as it runs, with no dice: nothing placed moves. What it was, none of which anybody in the game explains: opened in 1887 to carry cloth down from the mills; the
// last train ran on a Sunday in October 1961. The youngest signalman had been in the job a week. He lives in his signal box still, and the signals still clear for whatever comes along.
//
// Everything is told by `s`, metres along it from the west end, and `v`, metres to its left going east (north on the western half, up the hill on the eastern).
import { MAP_ID } from './maps.js';

export const NAME = 'Rail Trail';
export const OLD = { on: false, signals: [], poles: [], stones: [], apples: [], rails: [], sites: {}, bridge: null, wigwags: [], boxes: [] };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = k => k * k * (3 - 2 * k);

// ---- the line itself ----
let P = null, S = null;
export function at(s, v = 0) {                          // [x, z, the way it runs east] at s along it and v beside it
  let lo = 1, hi = S.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (S[m] < s) lo = m + 1; else hi = m; }
  const i = 2 * (lo - 1), t = clamp((s - S[lo - 1]) / (S[lo] - S[lo - 1])), dx = P[i + 2] - P[i], dz = P[i + 3] - P[i + 1], a = Math.atan2(dx, dz);
  return [P[i] + dx * t + Math.cos(a) * v, P[i + 1] + dz * t - Math.sin(a) * v, a];
}
export const long = () => S?.at(-1) ?? 0;
// Where (x, z) is along it: { s, v }, looked for near `by` when that is given.
export function along(x, z, by = null) {
  let best = Infinity, s = 0, v = 0;
  for (let i = 0; i + 3 < P.length; i += 2) {
    if (by !== null && Math.abs(S[i / 2] - by) > 60) continue;
    const dx = P[i + 2] - P[i], dz = P[i + 3] - P[i + 1], l2 = dx * dx + dz * dz || 1, t = clamp(((x - P[i]) * dx + (z - P[i + 1]) * dz) / l2), ex = x - P[i] - dx * t, ez = z - P[i + 1] - dz * t, d = ex * ex + ez * ez;
    if (d < best) { best = d; s = S[i / 2] + Math.sqrt(l2) * t; v = (ex * dz - ez * dx) / Math.sqrt(l2); }
  }
  return { s, v };
}

// ---- the signals ----
// A signal drops for whatever is coming, either way, and goes back up behind it. The faster you come the farther off it hears you, so there is always one dropping ahead.
export const SIGNAL = { hear: 84, more: 8.5, behind: 26, drop: 0.42, rise: 1.5 };
const SIGNALS = [[96, 1], [262, -1], [408, 1], [585, -1], [846, 1], [968, -1], [1098, 1], [1236, -1], [1338, 1], [1446, -1], [1600, 1], [1718, -1], [1850, 1]];
export const wantsClear = (sig, s, dir, v) => { const d = (sig.s - s) * dir; return d > 0 ? d < SIGNAL.hear + SIGNAL.more * v : d > -SIGNAL.behind; };
// The arm falls faster and faster and stops dead with a bounce; it is wound back up slowly. k: 0 across (stop) to 1 down (clear). Returns true as it lands.
export function stepSignal(sig, clear, dt) {
  const was = sig.k;
  if (clear) { if (sig.k < 1) { sig.fall = (sig.fall ?? 0) + dt; sig.k = Math.min(1, (sig.fall / SIGNAL.drop) ** 2); } } else { sig.fall = 0; if (sig.k > 0) { sig.k = Math.max(0, sig.k - dt / SIGNAL.rise); sig.fall = Math.sqrt(sig.k) * SIGNAL.drop; } }
  sig.bounce = Math.max(0, (sig.bounce ?? 0) - dt); if (sig.k === 1 && was < 1) { sig.bounce = 0.5; return true; }
  return false;
}
export const armAt = sig => 0.86 * sig.k + (sig.bounce > 0 ? 0.1 * Math.sin(sig.bounce * 32) * sig.bounce : 0);      // radians below level

// Bottom Road by the river: [x, z, how high it is there], eased from each to the next; without a height, as the land is.
const RIVER = [[355, 351], [369, 348.5, 3.9], [384, 348, 3.9], [400, 355, 3.75], [448, 376, 3.6], [476, 384.6, 3.2], [521, 355.5]];
export const ARCH = { R: 14.4 };                     // the viaduct's one arch

// ---- laying it ----
export function layOldLine(world) {
  if (OLD.on || MAP_ID !== 'ridgegap') return OLD;
  const way = world.PATHS.find(p => p.name === NAME); if (!way) return OLD;
  P = way.pts; S = [0]; for (let i = 2; i < P.length; i += 2) S.push(S.at(-1) + Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]));
  OLD.on = true;
  const was = world.feetAt(null), bare = (x, z) => world.height(x, z, false), floors = [], clear = [], line = s => { const [x, z] = at(s); return bare(x, z); };

  // The viaduct: the trail crossed the Sawmill River on a wall of earth 80 ft high with the river stopped dead at it. Now the river runs under, and so does a canoe.
  {
    const a = at(1613.5), b = at(1650.5), rivers = world.WATERS.filter(w => Math.abs(w.y - 2.16) < 1.2), inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
    const wet = (x, z) => rivers.find(w => [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([i, j]) => inside(w.p, x + i, z + j)));
    const br = { name: 'the Gap Viaduct', style: 'viaduct', a: a.slice(0, 2), b: b.slice(0, 2), w: 5.6, surface: 'gravel' };
    // Fire Tower Road crossed on the same bank, slantwise and wider than any bridge. It comes up to the end of the viaduct now at one steady grade, goes over in the line, and leaves it on the far side as it did.
    { const R = world.PATHS.find(p => p.name === 'Fire Tower Road'), n = R.pts.length / 2, q = Array.from({ length: n }, (_, i) => along(R.pts[2 * i], R.pts[2 * i + 1])), near = q.map((o, i) => o.s > 1578 && o.s < 1670 && Math.abs(o.v) < 14 && Math.hypot(at(o.s, o.v)[0] - R.pts[2 * i], at(o.s, o.v)[1] - R.pts[2 * i + 1]) < 1 ? i : -1).filter(i => i >= 0), i0 = near[0], to = [];
      for (let i = i0; i <= near.at(-1); i++) { const { s, v } = q[i], k = ease(clamp((s - 1594) / 16)) * ease(clamp((1670 - s) / 16)); to.push(at(s, v * (1 - k) + clamp(v, -0.9, 0.9) * k)); }
      world.moveRoad(R, i0, to.flatMap(p => p.slice(0, 2)));
      const ends = to.findIndex(p => Math.abs(along(p[0], p[1]).v) < 3.4), up = to.slice(0, ends + 1), run = [0]; for (let i = 1; i < up.length; i++) run.push(run[i - 1] + Math.hypot(up[i][0] - up[i - 1][0], up[i][1] - up[i - 1][1]));
      const y0 = bare(...up[0].slice(0, 2)), y1 = line(along(...up.at(-1).slice(0, 2)).s), xs = up.map(p => p[0]), zs = up.map(p => p[1]);
      world.shapeLand(Math.min(...xs) - 7, Math.min(...zs) - 7, Math.max(...xs) + 7, Math.max(...zs) + 7, (x, z) => { let best = [Infinity, 0]; for (let i = 0; i + 1 < up.length; i++) { const [ax, az] = up[i], dx = up[i + 1][0] - ax, dz = up[i + 1][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < best[0]) best = [d, run[i] + (run[i + 1] - run[i]) * t]; }
        const [d, r] = best, o = along(x, z); if (d > 7 || Math.abs(o.v) < 2.9) return null; return [ease(clamp((7 - d) / 4)) * ease(clamp((Math.abs(o.v) - 2.9) / 2.5)), y0 + (y1 - y0) * r / run.at(-1)]; });
      OLD.moved = { i0, n: to.length };
    }
    const mid = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 - 0.4;
    br.room = 13;
    // Under the arch the dry ground is a low bank at its foot, and to either side the gorge is opened out from there up to where it was: any higher and it comes through the stone.
    OLD.bridge = world.layOver(br, (x, z, h, deck, u, v) => { const w = wet(x, z), out = Math.max(0, v - 4.6), inside = Math.abs(u - mid) - ARCH.R - 1.6; if (w) return w.y - 0.6; const bank = rivers[0].y + 0.5 + (out + Math.max(0, inside) * 1.5) * 2.6; return v < 4.6 ? Math.min(h, inside < 0 ? bank : deck - 1.1) : Math.min(h, bank); });
    br.water = rivers[0]?.y ?? 2; clear.push([...br.a, ...br.b, 4.2]);
  }
  // Bottom Road goes under it (Finn, 2027-01-01, of this island's tangles: docs/old-line.md; it used to climb the bank and weave over the line): over a shallow ford, along the foot of the bank by the water, through the arch, and up to the farm stand.
  {
    const R = world.PATHS.find(p => p.name === 'Bottom Road').pts, near = (x, z) => { let d = Infinity, k = 0; for (let i = 0; i < R.length; i += 2) { const e = Math.hypot(R[i] - x, R[i + 1] - z); if (e < d) [d, k] = [e, i]; } return k; };
    const i0 = near(...RIVER[0]), i1 = near(...RIVER.at(-1)), pts = [], run = [0]; for (let i = i0; i <= i1; i += 2) { pts.push([R[i], R[i + 1]]); if (i > i0) run.push(run.at(-1) + Math.hypot(R[i] - R[i - 2], R[i + 1] - R[i - 1])); }
    const marks = RIVER.map(([x, z, y]) => [run[(near(x, z) - i0) / 2], y ?? bare(x, z)]), high = r => { let k = 1; while (k < marks.length - 1 && marks[k][0] < r) k++; const [r0, y0] = marks[k - 1], [r1, y1] = marks[k]; return y0 + (y1 - y0) * ease(clamp((r - r0) / (r1 - r0))); };
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), WALL = 2.6, EDGE = 2.9, OUT = 13;
    const by = (x, z) => { let d = Infinity, r = 0, end = false, hill = false; for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], dx = pts[i + 1][0] - ax, dz = pts[i + 1][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)), e = Math.hypot(x - ax - dx * t, z - az - dz * t); if (e < d) { d = e; r = run[i] + (run[i + 1] - run[i]) * t; hill = (x - ax) * dz - (z - az) * dx > 0; end = i === 0 && t === 0 || i === pts.length - 2 && t === 1; } } return [d, r, end, hill]; };   // how far off it, how far along, past its end, on the bank's side and not the river's
    const box = [Math.min(...xs) - OUT, Math.min(...zs) - OUT, Math.max(...xs) + OUT, Math.max(...zs) + OUT];
    world.fillBank(...box.map(Math.floor), (x, z) => { const [d, r, , hill] = by(x, z); return d < EDGE + (hill ? 4 : 0.6) && r > marks[2][0]; });
    world.shapeLand(...box, (x, z, h) => {
      const [d, r, end, hill] = by(x, z), wall = hill || r > marks[5][0]; if (d > (wall ? OUT : EDGE + 3) || end && d > 0.5) return null;
      const o = along(x, z), over = o.s > 1616 && o.s < 1648, hold = over ? 1 : ease(clamp((Math.abs(o.v) - 3.1) / 1.2)); if (!hold) return null;      // the line's own bed stays, but where the line is a bridge
      const y = high(r), cut = y + Math.max(0, d - EDGE) * (wall ? WALL : -0.6);
      if (!wall && r > marks[2][0]) return [hold, cut];
      return h > cut ? [hold, cut] : d < EDGE + 2 ? [hold * ease(clamp((EDGE + 2 - d) / 2)), y] : null;
    });
    for (let i = 0; i + 1 < pts.length; i++) clear.push([...pts[i], ...pts[i + 1], 5]);
  }

  // A place beside the line: its own frame has x along the line (east to west when it is on the right, going east) and z toward the line, y from the line's own height there.
  const site = (id, s, v, y = 0) => {
    const [x, z, a] = at(s, v), yaw = a + (v < 0 ? Math.PI / 2 : -Math.PI / 2), sn = Math.sin(yaw), cs = Math.cos(yaw), q = { id, s, v, x, z, y: line(s) + y, yaw, line: Math.abs(v) };
    q.out = (u, w) => [x + u * cs + w * sn, z - u * sn + w * cs]; q.in = (X, Z) => [(X - x) * cs - (Z - z) * sn, (X - x) * sn + (Z - z) * cs];
    q.floor = (u, w, hw, hd, y, more) => { const [X, Z] = q.out(u, w); floors.push({ k: 'oldline', x: X, z: Z, s: sn, c: cs, hw, hd, y: q.y + y, fall: 0, ...more }); };
    q.solid = (u, w, wide, deep, { low = Infinity, top = Infinity, foot } = {}) => { const [X, Z] = q.out(u, w); world.addSolid(X, Z, sn, cs, wide / 2, deep / 2, low, top, foot); };
    // Ground made level at y over a box, eased back into the hill over `soft` metres and never on the trail's own bed.
    q.level = (u0, u1, w0, w1, y, soft = 3) => { const c = [[u0, w0], [u1, w0], [u0, w1], [u1, w1]].map(([u, w]) => [u + Math.sign(u - (u0 + u1) / 2) * soft, w + Math.sign(w - (w0 + w1) / 2) * soft]).map(p => q.out(...p)), X = c.map(p => p[0]), Z = c.map(p => p[1]);
      world.shapeLand(Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), (gx, gz, h) => { const [u, w] = q.in(gx, gz), d = Math.hypot(Math.max(0, u0 - u, u - u1), Math.max(0, w0 - w, w - w1)); if (d >= soft || w > q.line - 2.9) return null; return [ease(1 - d / soft), q.y + y]; }); };
    q.clear = (u0, w0, u1, w1, r) => clear.push([...q.out(u0, w0), ...q.out(u1, w1), r]);
    q.box = (u, w, wide, deep, y0, y1) => { const [X, Z] = q.out(u, w); OLD.boxes.push({ x: X, z: Z, a: yaw, hw: wide / 2, hd: deep / 2, y0: q.y + y0, y1: q.y + y1 }); };
    q.spot = (u, w, y = 0, face = 0) => { const [X, Z] = q.out(u, w); return { x: X, z: Z, y: q.y + y, a: yaw + face }; };
    return OLD.sites[id] = q;
  };

  // The bakery: the old station at Tansy, its platform low enough to ride up on to, and the goods shed at its end where the ovens are.
  { const b = site('bakery', 503, -11.2); b.deck = 0.42;
    b.level(-14, 12.5, -5, 7.4, 0.02, 3.5);
    b.floor(-1, 5.5, 12.5, 1.95, b.deck);
    b.solid(1.5, 0, 11, 6.2); b.solid(-8.2, -0.4, 6.6, 5.4);
    b.solid(3.3, 4.05, 1.9, 0.8, { low: 0.9 });                                                 // the luggage barrow the loaves are on
    b.solid(-3.1, 3.55, 1.7, 0.5, { low: 0.5 }); b.solid(10.4, 5.2, 0.3, 1.7, { low: 2.2 });
    b.clear(-13, 1, 12, 1, 9); b.box(0, 0, 25, 9.5, -1, 7);
    b.cart = b.spot(3.3, 4.05, b.deck); b.baker = b.spot(1.95, 4.35, b.deck, 0.25); b.oven = b.spot(-8.2, 2.3, 0); b.pot = b.spot(-10.1, -1.2, 6.3); b.seats = [{ ...b.spot(-3.5, 3.62, b.deck + 0.46), n: 'the platform at Tansy' }, { ...b.spot(-2.7, 3.62, b.deck + 0.46), n: 'the platform at Tansy' }];
  }
  // The bathhouse: where the engines stopped for water. The tank the brook fills, the crane that hung over the line, and a wood-fired bath on a deck looking down the valley.
  { const b = site('bath', 1012, -10.4); b.deck = 0.3; b.tub = { u: -4.6, w: -4.4, r: 1.25, y: 0.62 };
    b.level(-9.5, 10.5, -7.5, 7, 0, 5);
    b.floor(-3.1, -2.6, 5.4, 4.2, b.deck);
    b.solid(1.2, 0.2, 5.4, 4); b.solid(7.2, 1.6, 3.2, 3.2);                                      // the house; the tank's legs
    b.solid(b.tub.u, b.tub.w, 1.9, 1.9, { low: 0.9 }); b.solid(7.2, 6.6, 0.4, 0.4, { low: 4 });
    b.clear(-9, 0, 9, -3, 8.5); b.clear(-6, -8, -14, -26, 5); b.box(1, 0, 19, 12, -1, 8);
    b.crane = b.spot(7.2, 6.6); b.under = b.spot(7.2, b.line - 0.2); b.keeper = b.spot(-0.6, -3.3, b.deck, Math.PI + 0.5); b.flue = b.spot(1.2, -0.6, 5.6);
    b.seats = [[-0.35, 0.55], [0.75, -0.1], [-0.8, -0.35]].map(([u, w]) => { const f = Math.atan2(-u, -w); return { ...b.spot(b.tub.u + u * 0.75, b.tub.w + w * 0.75, b.deck + b.tub.y - 0.34, f), n: 'the bath at Kettle Brook', bath: true }; });
  }
  // The signal box: his home. Brick up the bank to the line, then the glass room with the levers in it, and at the back a porch over the river that gets the whole of the evening.
  { const b = site('box', 1362, -7.3); b.up = 2.35; const F = b.up;
    b.solid(0, 0, 6.4, 3.6, {});
    b.floor(0, -2.9, 3.2, 1.15, F); b.floor(-4, -1.05, 0.8, 3, F);
    for (const [u, w, wide, deep] of [[-0.8, -4.05, 8, 0.12], [3.2, -2.9, 0.12, 2.3], [-4.8, -1.65, 0.12, 4.8], [-4, 1.95, 1.6, 0.12]]) b.solid(u, w, wide, deep, { foot: b.y + F + 2.05, top: b.y + F + 0.95 });      // its rails, there for whoever is up on it
    b.level(-9.8, 9.5, 0.6, 4.3, -0.03, 1.2);
    { const L = 3.5, u = -4.9 - L / 2 + 0.1; b.floor(u, 1.4, L / 2, 0.55, F / 2, {}); const f = floors.at(-1); Object.assign(f, { s: Math.sin(b.yaw + Math.PI / 2), c: Math.cos(b.yaw + Math.PI / 2), hw: 0.55, hd: L / 2, fall: -F / L }); b.stair = { u, w: 1.4, L }; }
    b.clear(-8, 0, 9, 0, 5.5); b.clear(0, -4, 0, -30, 6); b.clear(-6, -14, 6, -30, 6); b.box(0, -0.5, 9.6, 7, -5, 7);
    b.frame = b.spot(5.3, 3.5, 0); b.solid(5.3, 3.5, 1.1, 0.5, { low: 1 }); b.garden = [6.4, 13.4];
    b.him = { day: b.spot(6.6, 3.15, 0, 0.3), eve: b.spot(1.1, -2.55, F, Math.PI) }; b.seats = [{ ...b.spot(-0.25, -2.55, F + 0.46, Math.PI), n: 'the porch of the signal box' }]; b.flue = b.spot(2.3, -0.9, 6.6);
  }

  // What is in the way beside the line, asked of the finished map: other trails and roads, buildings, water, what there is to find.
  const spots = [...world.STASHES, ...world.DROP_SPOTS, ...world.PLATES, ...world.SIGHTS, ...world.CAPS.filter(c => Math.abs(along(c.x ?? c[0], c.z ?? c[1]).v) > 1.5), ...world.GRINDS.map(g => ({ x: g.x ?? g.a?.[0], z: g.z ?? g.a?.[1] }))].map(o => [o.x ?? o[0], o.z ?? o[1]]);
  const others = world.PATHS.filter(p => p !== way && !(p.bridge && p.gap));
  const free = (x, z, r = 1) => world.waterAt(x, z) < 0 && !spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.2 + r) && !world.BUILDINGS.some(b => Math.abs(b.x - x) < b.w / 2 + 2 + r && Math.abs(b.z - z) < b.d / 2 + 2 + r) && !world.solidsBy(x, z, r + 0.5).length && !world.ROCKS.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + 0.5)
    && !OLD.boxes.some(b => { const dx = x - b.x, dz = z - b.z, s = Math.sin(b.a), c = Math.cos(b.a); return Math.abs(dx * c - dz * s) < b.hw + 1 + r && Math.abs(dx * s + dz * c) < b.hd + 1 + r; })
    && !others.some(p => { for (let i = 0; i + 3 < p.pts.length; i += 2) { const ax = p.pts[i], az = p.pts[i + 1], dx = p.pts[i + 2] - ax, dz = p.pts[i + 3] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < p.half + 1 + r) return true; } return false; });
  const DEPOT = [684, 812], ours = s => s < DEPOT[0] || s > DEPOT[1];                              // the working station's own ground (stations.js)
  const stand = (s, v, r, low = Infinity) => { const [x, z, a] = at(s, v), y = bare(x, z); world.addSolid(x, z, Math.sin(a), Math.cos(a), r, r, low); clear.push([x, z, x, z, 1.1]); return { s, v, x, z, y, a }; };

  for (const [s0, side] of SIGNALS) for (const d of [0, 4, -4, 8, -8, 12, -12]) { const v = side * 3.9, [x, z] = at(s0 + d, v); if (!free(x, z, 0.3)) continue; OLD.signals.push({ ...stand(s0 + d, v, 0.14), k: 0, n: OLD.signals.length }); break; }
  // The telegraph: a pole every 44 m, on the uphill side, missed out where something is in the way.
  let run = []; const put = () => { if (run.length > 1) OLD.poles.push(run); run = []; };
  for (let s = 20; s < long() - 10; s += 44) { const v = 5.6, [x, z] = at(s, v); if (!ours(s) || s > 1580 && s < 1680) { put(); continue; } if (free(x, z, 0.2)) run.push(stand(s, v, 0.13)); }
  put();
  // Mileposts, every quarter of a mile from the mills' end; and a W before each crossing, for the whistle.
  for (let m = 1; m * 402.34 < long(); m++) for (const d of [0, 3, -3, 6]) { const s = m * 402.34 + d, [x, z] = at(s, 3.5); if (!ours(s) || !free(x, z, 0.2)) continue; OLD.stones.push({ ...stand(s, 3.5, 0.16, 0.7), k: 'mile', n: m }); break; }
  for (const [s, v] of [[372, -3.6], [520, 3.6], [1476, 3.6]]) { const [x, z] = at(s, v); if (free(x, z, 0.2)) OLD.stones.push({ ...stand(s, v, 0.12, 1.4), k: 'whistle' }); }
  // Apple trees, where people threw the cores from the train.
  for (const [s, v] of [[318, -4.9], [346, 5.4], [548, 5], [560, -5.2], [894, -4.9], [1130, -5.3], [1164, 5.4], [1210, -5.4], [1286, -5.3], [1424, 5.6], [1572, -5], [1690, 5.2], [1730, -5.3], [1790, 5.2], [1812, -5.2], [1872, 5.2]]) { const [x, z] = at(s, v); if (free(x, z, 0.6)) OLD.apples.push(stand(s, v, 0.2)); }
  // The road crossing: a wigwag each side, that still swings for a bike.
  for (const [s, v, face] of [[438.5, 4.6, 1], [457.5, -4.4, -1]]) { const p = stand(s, v, 0.16); OLD.wigwags.push({ ...p, face, k: 0, t: 0 }); }
  // Where there are still rails: both ends, the road's crossing, along the platform, by the box.
  OLD.rails = [[0, 58], [441, 449], [1874, long()]];

  world.clearLanes(clear); world.setFloors(floors); world.feetAt(was);
  return OLD;
}
