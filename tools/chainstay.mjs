// The second stage of build_bridges.mjs: takes Covered Bridge Country as that has made it (its map and the ground at full precision) and lays the islands of chainstay_plan.mjs round, over and through it. What the story stands on is
// held to the centimetre (HOLD). No dice but `rand`'s own.
import { readFileSync } from 'node:fs';
import * as P from './chainstay_plan.mjs';
const { HALF, SEA, C, T, G, shape, curve, lineD, seg, inside, ss, mix, cl, noise } = P;
const CELL = 2, N = 2 * HALF / CELL + 1, X = i => i * CELL - HALF;
// The story's places: [x, z, how far round the ground is as it was].
const HOLD = [[-41,27.4,8],[-31,9,16],[-19,31,12],[-113,112,14],[-259,221.5,14],[-362.6,-255.6,16],[-385,-262,10],[356,603,20],[440,-620,60],[-62,-36,60],[6,28,12],[408,-300,10],[330,-560,12],[-112,772,10],[160,179,8],[-4,-12,10],[-79,41,10],[-72,52,4],[-251,789,12],[-240,793,8],[120.7,-55.6,12],[372,-727,10],[0,-50,60]];
const rand = (() => { let s = 77123; return () => { let t = s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();

export function remake(out, { H: WAS, COLS, OLDHALF, lo, RIVER }) {
  const say = [], pts = a => Array.from({ length: a.length / 2 }, (_, i) => [a[2 * i], a[2 * i + 1]]), flat = l => l.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
  const oldH = (x, z) => { const u = cl((x + OLDHALF) / CELL, 0, COLS - 1.001), v = cl((z + OLDHALF) / CELL, 0, COLS - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * COLS + i; return (WAS[k] * (1 - a) + WAS[k + 1] * a) * (1 - b) + (WAS[k + COLS] * (1 - a) + WAS[k + COLS + 1] * a) * b - lo; };
  const lakes = out.water.filter(w => w.n !== 'Wild Branch').map(w => ({ ...w, v: pts(w.p) })), boxed = l => { const xs = l.map(p => p[0]), zs = l.map(p => p[1]); return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; };
  for (const w of lakes) w.box = boxed(w.v);
  const lakeAt = (x, z, r = 0) => lakes.find(({ box: b, v }) => x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r && (inside(x, z, v) || r && lineD(x, z, [...v, v[0]]) < r));
  const o = { h: oldH, lake: lakeAt, river: RIVER, keep: out.places.bridges.filter(b => b.a[0] < 100).flatMap(b => [b.a, b.b]) };

  // ---------- the land ----------
  const H = new Float32Array(N * N), IN = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [y, d] = shape(X(i), X(j), o); H[j * N + i] = y; IN[j * N + i] = d; }
  const at = (A, x, z) => { const u = cl((x + HALF) / CELL, 0, N - 1.001), v = cl((z + HALF) / CELL, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + N] * (1 - a) + A[k + N + 1] * a) * b; };
  const h = (x, z) => at(H, x, z), dry = (x, z) => at(IN, x, z) > 0;
  const cells = (x0, z0, x1, z1, f) => { for (let j = Math.max(0, Math.ceil((z0 + HALF) / CELL)); j <= Math.min(N - 1, (z1 + HALF) / CELL); j++) for (let i = Math.max(0, Math.ceil((x0 + HALF) / CELL)); i <= Math.min(N - 1, (x1 + HALF) / CELL); i++) f(j * N + i, X(i), X(j)); };
  const LOCK = new Uint8Array(N * N);
  for (const [x, z, r] of HOLD) cells(x - r, z - r, x + r, z + r, (k, a, b) => { if (Math.hypot(a - x, b - z) > r) return; LOCK[k] = 1; const was = oldH(a, b); if (IN[k] > 0 && was > SEA) H[k] = was; });
  // a lake's banks stand over it wherever the new shore comes near
  for (const w of lakes) { const b = w.box; cells(b[0] - 6, b[1] - 6, b[2] + 6, b[3] + 6, (k, x, z) => { if (IN[k] > 0 && !inside(x, z, w.v) && lineD(x, z, [...w.v, w.v[0]]) < 5) H[k] = Math.max(H[k], w.y + 0.3); }); }
  for (const [x0, z0, x1, z1, y, ease] of P.LEVELS) cells(x0 - ease, z0 - ease, x1 + ease, z1 + ease, (k, x, z) => { if (IN[k] <= 0) return; const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)); H[k] = Math.max(SEA + 0.3, mix(y, H[k], ss(d / ease))); if (d < 0.1) LOCK[k] = 1; });
  // new waters: [name, x, z, rx, rz, how deep]
  const water = lakes.filter(w => w.v.filter(p => dry(...p)).length > w.v.length * 0.7).map(({ n, y, p }) => ({ n, y, p }));
  for (const [n, x, z, rx, rz, deep] of P.PONDS) {
    const p = Array.from({ length: 36 }, (_, i) => { const a = i / 18 * Math.PI, r = 1 + 0.14 * noise(Math.cos(a) * 1.7 + x, Math.sin(a) * 1.7 + z); return [x + Math.cos(a) * rx * r, z + Math.sin(a) * rz * r]; }), y = Math.min(...p.map(q => h(...q))) - 0.35;
    cells(x - rx - 30, z - rz - 30, x + rx + 30, z + rz + 30, (k, a, b) => { const d = lineD(a, b, [...p, p[0]]); if (inside(a, b, p)) H[k] = y - 0.4 - deep * ss(d / 9); else if (d < 24) H[k] = Math.max(y + 0.35, mix(y + 0.45, H[k], ss(d / 24))); });
    water.push({ n, y: +y.toFixed(2), p: flat(p) }); lakes.push({ n, y, v: p, box: boxed(p) }); say.push(`${n} at ${y.toFixed(1)}`);
  }

  // ---------- the ways ----------
  const line = p => { const v = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let k = 1; k <= n; k++) v.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]); } return v; };
  const even = (p, st = 3) => { const v = [p[0]]; let left = st; for (let i = 1; i < p.length; i++) { let a = p[i - 1]; const b = p[i]; for (let d = Math.hypot(b[0] - a[0], b[1] - a[1]); d >= left;) { a = [mix(a[0], b[0], left / d), mix(a[1], b[1], left / d)]; v.push(a); d -= left; left = st; } left -= Math.hypot(b[0] - a[0], b[1] - a[1]); } if (Math.hypot(v.at(-1)[0] - p.at(-1)[0], v.at(-1)[1] - p.at(-1)[1]) > st / 2) v.push(p.at(-1)); else v[v.length - 1] = p.at(-1); return v; };
  const cum = l => l.reduce((s, p, i) => (s.push(i ? s[i - 1] + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), s), []), long = l => cum(l).at(-1);
  const PATHS = [], WIDE = { road: 3, gravel: 1.9, dirt: 1.3 }, near = new Uint8Array(701 * 701), cell4 = (x, z) => Math.round((z + HALF) / 4) * 701 + Math.round((x + HALF) / 4);
  const mark = l => { for (const [x, z] of l) for (let a = -8; a <= 8; a += 4) for (let b = -8; b <= 8; b += 4) near[cell4(cl(x + a, -HALF, HALF), cl(z + b, -HALF, HALF))] = 1; };
  const lock = (l, w) => { for (const [x, z] of l) cells(x - w, z - w, x + w, z + w, (k, a, b) => { if (Math.hypot(a - x, b - z) <= w) LOCK[k] = 1; }); };
  // The trails of today, wherever there is still land under them.
  let kept = 0, lost = 0; const onOld = q => out.places.bridges.some(b => b.a[0] < 100 && seg(...q, [b.a[0] * 1.6 - b.b[0] * .6, b.a[1] * 1.6 - b.b[1] * .6], [b.b[0] * 1.6 - b.a[0] * .6, b.b[1] * 1.6 - b.a[1] * .6]) < 3);
  // Where one ran on toward what is sea now it ends at the top of the new shore, not on its way down the cliff: its last CLIFF metres hold nothing steeper than STEEPEST.
  const CLIFF = 24, STEEPEST = 0.42, ended = run => { for (let t = 0; t < 2; t++) { run.reverse(); for (let i = 0, s = 0, cut = 0; ; i++) { if (i + 2 >= run.length || s > CLIFF) { run.splice(0, cut); break; } const d = Math.hypot(run[i + 2][0] - run[i][0], run[i + 2][1] - run[i][1]) || 1; if (Math.abs(h(...run[i + 2]) - h(...run[i])) / d > STEEPEST) { cut = i + 2; s = 0; } s += d / 2; } } return run; };
  for (const p of out.paths) {
    const l = pts(p.p); if (P.GONE.test(p.n)) { lost += long(l); continue; }
    let run = []; for (const q of [...l, null]) { if (q && !(q[0] > 600 && q[1] < 380 && q[1] > -140 || q[0] < -770 && q[1] < -300) && (at(IN, ...q) > (/road|gravel/.test(p.k) ? 5 : 9) || onOld(q))) { run.push(q); continue; } if (run.length !== l.length) run = ended(run); if (run.length > (p.n ? 14 : 1) && (p.n || run.length === l.length)) { PATHS.push({ ...p, p: flat(run) }); kept += long(run); lock(run, p.w + 1.5); mark(run); } else if (run.length) lost += long(run); run = []; }
  }
  // A way from place to place: on a 4 m grid, dearer the steeper it is past its grade, over water, or beside a trail already there; turning costs too.
  const DIRS = []; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if ((a || b) && (Math.abs(a) < 2 && Math.abs(b) < 2 || Math.abs(a) + Math.abs(b) === 3)) DIRS.push([a, b, Math.hypot(a, b) * 4, Math.atan2(b, a)]);
  const ND = DIRS.length, COSTT = DIRS.map(a => DIRS.map(b => { const t = Math.abs(Math.atan2(Math.sin(a[3] - b[3]), Math.cos(a[3] - b[3]))); return t < 0.01 ? 0 : t < 0.5 ? 0.8 : t < 1 ? 4 : t < 1.6 ? 12 : 60; }));
  function route(from, to, g, box = 90) {
    const x0 = Math.floor((Math.min(from[0], to[0]) - box) / 4) * 4, z0 = Math.floor((Math.min(from[1], to[1]) - box) / 4) * 4, W = Math.ceil((Math.abs(from[0] - to[0]) + 2 * box) / 4) + 1, L = Math.ceil((Math.abs(from[1] - to[1]) + 2 * box) / 4) + 1;
    const Y = new Float32Array(W * L), bad = new Float32Array(W * L); for (let j = 0; j < L; j++) for (let i = 0; i < W; i++) { const x = x0 + i * 4, z = z0 + j * 4, k = j * W + i; Y[k] = h(x, z); bad[k] = !dry(x, z) || at(IN, x, z) < 4 || lakeAt(x, z) ? 60 : at(IN, x, z) < 16 ? 2 : near[cell4(cl(x, -HALF, HALF), cl(z, -HALF, HALF))] ? 0.7 : 0; }
    const s = Math.round((from[1] - z0) / 4) * W + Math.round((from[0] - x0) / 4), e = Math.round((to[1] - z0) / 4) * W + Math.round((to[0] - x0) / 4), best = new Float32Array(W * L * ND).fill(1e9), back = new Int32Array(W * L * ND).fill(-1), heap = [];
    const push = (f, id) => { let i = heap.length; heap.push([f, id]); while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= f) break; heap[i] = heap[q]; i = q; } heap[i] = [f, id]; };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= last[0]) break; heap[i] = heap[c]; i = c; } heap[i] = last; } return top; };
    const ex = e % W, ez = (e / W) | 0, guess = k => Math.hypot(k % W - ex, ((k / W) | 0) - ez) * 4;
    for (let d = 0; d < ND; d++) { best[s * ND + d] = 0; push(guess(s), s * ND + d); }
    while (heap.length) {
      const [, id] = pop(), k = (id / ND) | 0, d = id % ND, c = best[id];
      if (k === e) { const l = []; for (let q = id; q >= 0; q = back[q]) { const m = (q / ND) | 0; l.push([x0 + (m % W) * 4, z0 + ((m / W) | 0) * 4]); } l.reverse(); l[0] = from; l[l.length - 1] = to; return l; }
      const i = k % W, j = (k / W) | 0;
      for (let q = 0; q < ND; q++) {
        const [a, b, len] = DIRS[q], u = i + a, v = j + b; if (u < 0 || v < 0 || u >= W || v >= L) continue;
        const m = v * W + u, gr = Math.abs(Y[m] - Y[k]) / len, n = c + len * (1 + 14 * Math.max(0, gr - g) + 1.2 * gr + bad[m]) + COSTT[d][q];
        if (n < best[m * ND + q] - 1e-3) { best[m * ND + q] = n; back[m * ND + q] = id; push(n + guess(m), m * ND + q); }
      }
    }
    return [from, to];
  }
  const smooth = (l, times = 4) => { for (let t = 0; t < times; t++) l = l.map((p, i) => i && i < l.length - 1 ? [0, 1].map(c => (l[i - 1][c] + 2 * p[c] + l[i + 1][c]) / 4) : p); return l; };
  // As near the ground as a grade of g lets it lie: halfway between the lowest line over it and the highest under it. Where another trail is (LOCK) it keeps to that one's ground.
  function grade(l, g) {
    const s = cum(l), y = l.map(q => h(...q)), n = l.length, hi = [...y], low = [...y];
    for (let i = 1; i < n; i++) { hi[i] = Math.max(hi[i], hi[i - 1] - g * (s[i] - s[i - 1])); low[i] = Math.min(low[i], low[i - 1] + g * (s[i] - s[i - 1])); }
    for (let i = n - 2; i >= 0; i--) { hi[i] = Math.max(hi[i], hi[i + 1] - g * (s[i + 1] - s[i])); low[i] = Math.min(low[i], low[i + 1] + g * (s[i + 1] - s[i])); }
    let o = hi.map((v, i) => (v + low[i]) / 2); const fast = l.map(([x, z]) => LOCK[Math.round((z + HALF) / 2) * N + Math.round((x + HALF) / 2)]);
    const held = () => { const top = o.map((v, i) => fast[i] ? y[i] : 1e9), bot = o.map((v, i) => fast[i] ? y[i] : -1e9), G = g * 1.15; for (let i = 1; i < n; i++) { const d = G * (s[i] - s[i - 1]); if (!fast[i]) { top[i] = Math.min(top[i], top[i - 1] + d); bot[i] = Math.max(bot[i], bot[i - 1] - d); } } for (let i = n - 2; i >= 0; i--) { const d = G * (s[i + 1] - s[i]); if (!fast[i]) { top[i] = Math.min(top[i], top[i + 1] + d); bot[i] = Math.max(bot[i], bot[i + 1] - d); } } o = o.map((v, i) => fast[i] ? y[i] : top[i] < bot[i] ? (top[i] + bot[i]) / 2 : cl(v, bot[i], top[i])); };
    held(); for (let t = 0; t < 10; t++) o = o.map((v, i) => fast[i] ? y[i] : i && i < n - 1 ? (o[i - 1] + 2 * v + o[i + 1]) / 4 : t ? v : y[i]);
    return [o, y];
  }
  // Lays the ground to it: level across the way, easing back to the land beside it.
  function bed(l, y, w) {
    const best = new Map();
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i], cut = Math.max(Math.abs(y[i] - h(...b)), Math.abs(y[i - 1] - h(...a))), by = w + 1 + Math.min(40, 3 + cut * 2), dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz || 1;
      cells(Math.min(a[0], b[0]) - by, Math.min(a[1], b[1]) - by, Math.max(a[0], b[0]) + by, Math.max(a[1], b[1]) + by, (k, x, z) => { if (LOCK[k]) return; const t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / q, 0, 1), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < by && d < (best.get(k)?.[0] ?? 1e9)) best.set(k, [d, mix(y[i - 1], y[i], t), by]); });
    }
    for (const [k, [d, v, by]] of best) if (!(IN[k] <= 0 && d > w)) H[k] = mix(v, H[k], ss((d - w - 0.6) / (by - w - 0.6)));
  }
  const BOARDS = [], GRADE = { road: 0.12, gravel: 0.13, dirt: 0.2 }, report = [];
  // One stretch on land.
  function lay(n, k, v, { g = GRADE[k], w = WIDE[k], exact = false, via = exact ? null : v, more } = {}) {
    if (v.length < 2) return null;
    let l = even(exact ? v : curve(v));
    const over = q => { const [y, was] = grade(q, g); return Math.max(...y.map((a, i) => Math.abs(a - was[i]))); };
    let off = over(l);
    if (via && off > 1.6) { const r = []; for (let i = 1; i < via.length; i++) r.push(...route(via[i - 1], via[i], g * 0.85).slice(i > 1 ? 1 : 0)); const alt = even(smooth(even(r), 5)), o2 = over(alt); if (o2 < off * 0.8) { l = alt; off = o2; } }
    const [y, W0] = grade(l, g), s = cum(l), gr = y.slice(4).map((a, i) => Math.abs(a - y[i]) / (s[i + 4] - s[i])); bed(l, y, w);
    PATHS.push({ k, w, n, p: flat(l), ...more }); lock(l, w + 0.8); mark(l); { const [y2, was] = [y, W0], i = y2.reduce((b, v, k) => Math.abs(v - was[k]) > Math.abs(y2[b] - was[b]) ? k : b, 0); report.push([n, Math.round(long(l)), Math.round(100 * Math.max(0, ...gr)), +off.toFixed(1), ...(off > 3 ? ['at', Math.round(l[i][0]), Math.round(l[i][1])] : [])]); } return l;
  }
  // A way that goes over water: its stretches of land are laid, and the rest is boards from shore to shore, rising toward the middle where it asks to.
  const SPANS = { planks: 0, cover: 0, arch: 9, rope: 4, hop: 0.6, trestle: 5, spoke: 9 };
  function cross(n, k, v, span, { exact = false } = {}) {
    const l = even(exact ? v : curve(v), 2.5), wet = l.map(([x, z]) => at(IN, x, z) < 2.5 || !!lakeAt(x, z)), n0 = PATHS.length;
    // where the shore is steep the span goes on to the top of it
    for (const d of [1, -1]) for (let i = d > 0 ? 1 : l.length - 2; i > 0 && i < l.length - 1; i += d) if (!wet[i] && wet[i - d] && at(IN, ...l[i]) < 34 && Math.max(...[1, 2, 3].map(q => l[i + d * q] ? (h(...l[i + d * q]) - h(...l[i])) / (2.5 * q) : 0)) > (k === 'dirt' ? 0.26 : 0.17)) wet[i] = true;
    for (let i = 1; i < l.length; i++) if (!wet[i] && wet[i - 1] && wet.slice(i, i + 5).some(Boolean)) wet[i] = true;
    for (let i = 0; i < l.length;) {
      let j = i; while (j + 1 < l.length && wet[j + 1] === wet[i]) j++;
      if (!wet[i]) {
        const p = l.slice(Math.max(0, i - 1), j + 2), via = exact ? [] : v.filter(q => p.some(e => Math.hypot(e[0] - q[0], e[1] - q[1]) < 6) && Math.min(Math.hypot(q[0] - p[0][0], q[1] - p[0][1]), Math.hypot(q[0] - p.at(-1)[0], q[1] - p.at(-1)[1])) > 12);
        lay(n, k, p, { exact: true, via: exact ? null : [p[0], ...via, p.at(-1)] });
      }
      i = j + 1;
    }
    for (let i = 0; i < l.length;) {
      let j = i; while (j + 1 < l.length && wet[j + 1] === wet[i]) j++;
      if (wet[i]) {
        const a = Math.max(0, i - 3), b = Math.min(l.length - 1, j + 3), p = l.slice(a, b + 1), s = cum(p), L = s.at(-1), ya = h(...p[0]) + 0.03, yb = h(...p.at(-1)) + 0.03, up = Math.min(SPANS[span] ?? 0, L * 0.05), lake = lakeAt(...l[(i + j) >> 1]), base = (lake?.y ?? SEA) + 0.7;
        if (span === 'cover') { const [p0, p1] = [p[0], p.at(-1)]; out.places.bridges.push({ n: 'Strait Bridge', a: p0.map(q => +q.toFixed(1)), b: p1.map(q => +q.toFixed(1)), w: 6.4 }); PATHS.push({ k, w: WIDE[k], n, p: flat([p0, p1]) }); }
        else {
          let y = p.map((q, m) => Math.max(mix(ya, yb, s[m] / L) + up * Math.sin(Math.PI * s[m] / L), m && m < p.length - 1 ? Math.max(base, h(...q) + 0.12) : -99)); for (let t = 0; t < 6; t++) y = y.map((q, m) => m && m < y.length - 1 ? Math.max(base - 0.2, (y[m - 1] + 2 * q + y[m + 1]) / 4, h(...p[m]) + 0.06) : q);
          BOARDS.push({ n, w: k === 'dirt' ? 1.1 : k === 'road' ? 2.8 : 1.7, ...(span && span !== 'planks' && { look: span }), p: p.flatMap(([x, z], m) => [+x.toFixed(1), +z.toFixed(1), +y[m].toFixed(2)]) }); PATHS.push({ k: 'dirt', w: k === 'dirt' ? 1 : 1.6, n, p: flat(p) });
        }
      }
      i = j + 1;
    }
    return PATHS.slice(n0);
  }
  // The land leans to its steep ways: again and again each line is eased to its grade, and what it moved by is spread over the hill about it, wide at first and narrower each time. So a road lies on the mountain, not on a bank.
  function settle(lines, x0, z0, x1, z1) {
    const W = Math.round((x1 - x0) / 4) + 1, L = Math.round((z1 - z0) / 4) + 1, ls = lines.map(([l, g, free]) => { const v = even(l, 3); return [v, cum(v), g, free ? null : h(...v[0]), h(...v.at(-1))]; }); let most = 0;
    const blur = (A, r) => { for (let t = 0; t < 3; t++) for (const [n, m, sa, sb] of [[L, W, W, 1], [W, L, 1, W]]) for (let j = 0; j < n; j++) { const row = new Float32Array(m + 1); for (let i = 0; i < m; i++) row[i + 1] = row[i] + A[j * sa + i * sb]; for (let i = 0; i < m; i++) { const a = Math.max(0, i - r), b = Math.min(m, i + r + 1); A[j * sa + i * sb] = (row[b] - row[a]) / (2 * r + 1); } } };
    for (const r of [9, 9, 9, 7, 7, 7, 5, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1]) {
      const A = new Float32Array(W * L), B = new Float32Array(W * L); most = 0;
      for (const [l, s, g, y0, y1] of ls) {
        const n = l.length, dryAt = l.map(q => at(IN, ...q) > 3), y = l.map(q => h(...q)); for (let i = 1; i < n - 1; i++) if (!dryAt[i]) { let j = i; while (j < n - 1 && !dryAt[j]) j++; for (let k = i; k < j; k++) y[k] = mix(y[i - 1], y[j], (s[k] - s[i - 1]) / (s[j] - s[i - 1])); i = j; } const hi = [...y], low = [...y];
        for (let i = 1; i < n; i++) { hi[i] = Math.max(hi[i], hi[i - 1] - g * (s[i] - s[i - 1])); low[i] = Math.min(low[i], low[i - 1] + g * (s[i] - s[i - 1])); } for (let i = n - 2; i >= 0; i--) { hi[i] = Math.max(hi[i], hi[i + 1] - g * (s[i + 1] - s[i])); low[i] = Math.min(low[i], low[i + 1] + g * (s[i + 1] - s[i])); }
        for (let i = 0; i < n; i++) { if (!dryAt[i]) continue; const u = s[i] * g, v = (s[n - 1] - s[i]) * g, d = cl(y0 === null ? (hi[i] + low[i]) / 2 : cl((hi[i] + low[i]) / 2, y0 - u, y0 + u), y1 - v, y1 + v) - y[i], k = Math.round((l[i][1] - z0) / 4) * W + Math.round((l[i][0] - x0) / 4); A[k] += d; B[k] += 1; most = Math.max(most, Math.abs(d)); }
      }
      blur(A, r); blur(B, r); const mid = .35 / (2 * r + 1);
      cells(x0, z0, x1, z1, (k, x, z) => { if (IN[k] <= 0 || LOCK[k]) return; const u = (x - x0) / 4, v = (z - z0) / 4, i = Math.min(W - 2, u | 0), j = Math.min(L - 2, v | 0), a = u - i, b = v - j, q = j * W + i, m = D => (D[q] * (1 - a) + D[q + 1] * a) * (1 - b) + (D[q + W] * (1 - a) + D[q + W + 1] * a) * b, w = m(B); if (w > 1e-5) H[k] = Math.max(SEA + .4, H[k] + m(A) / (w + mid * .1) * ss(IN[k] / 14)); });
    }
    return most;
  }
  const ROADS4 = JSON.parse(readFileSync(new URL('./crownroads.json', import.meta.url)));
  const STEEP = { 'Press Fit': .4, 'Stack Height': .4, 'Pigtail': .42, 'Long Slide': .4, 'Ball and Cup': .44, 'Crush Washer': .52, 'Spiral Relief': .4, 'Knurled': .4 };
  const SHORE = (() => { const v = []; for (let a = 0; a <= 360; a += 4) { let r = .97, q; for (; r > .4; r -= .01) { const e = P.crR(a) * r; q = [C.x + Math.cos(a / P.D) * e, C.z + Math.sin(a / P.D) * e]; if (h(...q) > SEA + 7 || Math.hypot(q[0] - P.COVE.x, q[1] - P.COVE.z) < P.COVE.r + 5) break; } v.push(q); }return even(smooth(v, 4), 3); })();
  // Every way down leaves the ring at the top, and the four roads end where they meet the shore's.
  const started = (n, l) => { const v = P.STARTS[n], e = v.at(-1); let b = [1e9]; l.slice(0, l.length >> 1).forEach((q, i) => { const d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (d < b[0]) b = [d, i]; }); return smooth(even([...curve(v), ...l.slice(b[1] + 2)], 3), 3); };
  for (const n of Object.keys(P.STARTS)) if (ROADS4[n]) ROADS4[n] = started(n, ROADS4[n]);
  for (const [n, v] of Object.entries(P.ENDS)) { const l = ROADS4[n]; let b = [1e9]; l.forEach((q, i) => { const d = i < l.length / 4 ? 1e9 : Math.hypot(q[0] - v[0][0], q[1] - v[0][1]); if (d < b[0]) b = [d, i]; }); ROADS4[n] = smooth(even([...l.slice(0, b[1] - 1), ...curve(v)], 3), 3); }
  for (const n of ['Press Fit', 'Stack Height', 'Pigtail', 'Long Slide']) { const l = ROADS4[n], i = l.findIndex((q, k) => k > l.length - 25 && SHORE.some(e => Math.hypot(e[0] - q[0], e[1] - q[1]) < 4.2)); if (i > 0) ROADS4[n] = l.slice(0, i + 1); }
  for (const [at, run] of [[432, 84], [534, 80]]) { const l = ROADS4['Press Fit'], s = cum(l); ROADS4['Press Fit'] = l.map((q, i) => { const u = (s[i] - at) / run; if (u <= 0 || u >= 1) return q; const a = l[i - 1], b = l[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), o = 4.5 * Math.sin(u * 4 * Math.PI) * Math.sin(u * Math.PI); return [q[0] + (b[1] - a[1]) / d * o, q[1] - (b[0] - a[0]) / d * o]; }); }   // chicanes where it ran straight
  for (const [n, t] of [['Press Fit', 28], ['Long Slide', 16]]) ROADS4[n] = even(smooth(ROADS4[n], t), 3);          // rounder where they were too tight to hold
  const LONGWAY = started('The Long Way Down', curve(P.CROWN[0][2])), RING = Array.from({ length: 49 }, (_, i) => [P.RING.x + Math.sin(i / 24 * Math.PI) * P.RING.r, P.RING.z + Math.cos(i / 24 * Math.PI) * P.RING.r]);
  { const { x, z, r } = P.RING, y = RING.reduce((s, q) => s + h(...q), 0) / RING.length; cells(x - 60, z - 60, x + 60, z + 60, (k, a, b) => { const d = Math.hypot(a - x, b - z); if (IN[k] > 0) H[k] = mix(y, H[k], ss((d - r - 5) / 22)); }); }
  say.push(`Crown Race settles to ${settle([...Object.keys(STEEP).map(n => [ROADS4[n], STEEP[n]]), [LONGWAY, .22], [RING, .001], [SHORE, .1]], C.x - 440, C.z - 440, C.x + 440, C.z + 440).toFixed(1)} m of its ways`);
  say.push(`Grommet to ${settle(P.TOWNWAYS.map(([, k, v]) => [curve(v), GRADE[k]]), 640, -200, 1400, 380).toFixed(1)} m`);
  // Level ground for each of the lifts' stations, eased into the hill; the ways then lie to it.
  const TOPY = RING.reduce((s, q) => s + h(...q), 0) / RING.length;
  for (const l of P.LIFTS) for (const [x, z] of [l.a, l.b]) { const y = Math.hypot(x - P.RING.x, z - P.RING.z) < 62 ? TOPY : h(x, z); cells(x - 30, z - 30, x + 30, z + 30, (k, a, b) => { const d = Math.hypot(a - x, b - z); if (IN[k] > 0 && !LOCK[k] && d < 30) H[k] = mix(y, H[k], ss((d - 10) / 20)); }); }
  { const { x, z, r } = P.RING, y = TOPY; cells(x - 54, z - 54, x + 54, z + 54, (k, a, b) => { const d = Math.hypot(a - x, b - z); if (IN[k] > 0) H[k] = mix(y, H[k], ss((d - r - 7) / 16)); }); }
  // Crown Race: the road round its shore, then its trails, each on the line that was found for it.
  cross('Shore Road', 'gravel', SHORE, 'planks', { exact: true }); lay('Crown Circle', 'road', RING, { exact: true });
  for (const n of ['Ball and Cup', 'Crush Washer', 'Spiral Relief', 'Knurled']) lay(n, 'dirt', ROADS4[n], { g: STEEP[n] + .02, exact: true });
  for (const [n, k, v] of P.CROWN) lay(n, k, n === 'The Long Way Down' ? LONGWAY : curve(v), { g: .25, exact: true });
  for (const [n, k, v] of P.TOWNWAYS) cross(n, k, v, 'arched');
  for (const [n, a, b, w] of P.RUNWAYS) lay(n, 'road', [a, b], { w, exact: true });
  for (const [n, k, v] of P.SKYWAYS) lay(n, k, v, { exact: k === 'road' });
  for (const [n, k, v, span] of P.JOINS) cross(n, k, v, span);
  for (const [n, k, v] of P.FILL) {
    if (n === 'Rope Bridge Way') { cross(n, k, v, 'rope'); continue; }
    if (k !== 'plank') { lay(n, k === 'rail' ? 'gravel' : k, v, k === 'rail' ? { w: 1.5, g: 0.09 } : /Star Nut|Sheep|Slab/.test(n) ? { g: .3 } : {}); continue; }
    const l = even(curve(v), 2.5), p = l.map(([x, z]) => { const w = lakeAt(x, z); return [x, z, dry(x, z) ? w ? w.y + 0.5 : h(x, z) + 0.2 : SEA + 0.7]; });      // boards a hand over the ground, or over whatever water there is
    for (let t = 0; t < 3; t++) for (let i = 1; i < p.length - 1; i++) p[i][2] = Math.max(h(p[i][0], p[i][1]) + 0.08, (p[i - 1][2] + 2 * p[i][2] + p[i + 1][2]) / 4);
    BOARDS.push({ n, w: 1, bog: 1, p: p.flatMap(q => q.map((c, i) => +c.toFixed(i < 2 ? 1 : 2))) }); PATHS.push({ k: 'dirt', w: 1, n, p: flat(l) });
  }

  // ---------- Crown Race's four roads ----------
  // Exact ribbons (src/toproads.js), steep as Finn asked ("it isn't steep enough", of High Flange's): along the land, with dips, and well over any trail they cross.
  const DIPS = { 'Press Fit': [[150, 1, 40], [420, 1.2, 46]], 'Stack Height': [[210, 1.1, 42], [470, 1, 38]], 'Pigtail': [[120, .9, 36], [390, 1.2, 44]], 'Long Slide': [[260, 1.3, 50], [520, 1, 40]] };
  const TOPWAYS = ['Press Fit', 'Stack Height', 'Pigtail', 'Long Slide'].map(n => {
    const l = even(ROADS4[n], 3), s = cum(l), m = l.length, gmax = n === 'Stack Height' ? 0.45 : 0.41, ground = l.map(q => h(...q)), low = l.map(() => -99); let y;
    for (let round = 0; round < 6; round++) {
      y = ground.map((v, i) => Math.max(v, low[i])); for (let t = 0; t < 24; t++) y = y.map((v, i) => i && i < m - 1 ? Math.max(low[i], (y[i - 1] + 2 * v + y[i + 1]) / 4) : v);
      for (let i = 1; i < m; i++) y[i] = Math.max(y[i], y[i - 1] - gmax * (s[i] - s[i - 1])); for (let i = m - 2; i >= 0; i--) y[i] = Math.max(y[i], y[i + 1] - gmax * (s[i + 1] - s[i]));
      for (const [a, deep, w] of DIPS[n]) y = y.map((v, i) => Math.max(low[i], v - deep * Math.max(0, Math.cos(Math.PI * cl((s[i] - a) / w, -.5, .5))) ** 2)); for (let t = 0; t < 14; t++) y = y.map((v, i) => i && i < m - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v);
      let more = 0; for (const p of PATHS) if (Math.hypot(p.p[0] - C.x, p.p[1] - C.z) < 420) for (let q = 0; q < p.p.length; q += 2) for (let i = 14; i < m - 24; i++) if (Math.hypot(l[i][0] - p.p[q], l[i][1] - p.p[q + 1]) < p.w + 5) { const u = h(p.p[q], p.p[q + 1]); if (low[i] < u + 5.3) { low[i] = u + 5.3; more++; } }
      if (!more) break;
    }
    let cap = y[0], grade = 0.03; for (let i = 1; i < 70 && i < m; i++) { grade = s[i] < 4 ? 0.03 : Math.min(gmax, 0.03 + (s[i] - 4) / 18 * gmax); cap -= grade * (s[i] - s[i - 1]); y[i] = Math.max(low[i], cap, Math.min(y[i], y[0] - 0.03 * s[i])); }   // almost level off the ring, then over the edge no quicker than a wheel follows
    for (let t = 0; t < 6; t++) y = y.map((v, i) => i > 2 && i < m - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v);
    const lean = l.map((q, i) => { const a = l[Math.max(0, i - 3)], b = l[Math.min(m - 1, i + 3)], u = [q[0] - a[0], q[1] - a[1]], w = [b[0] - q[0], b[1] - q[1]]; return cl(-(u[0] * w[1] - u[1] * w[0]) / 81 * .36, -.2, .2); }); for (let t = 0; t < 8; t++) for (let i = 1; i < m - 1; i++) lean[i] = (lean[i - 1] + 2 * lean[i] + lean[i + 1]) / 4; lean[0] = lean[m - 1] = 0;
    const gr = y.slice(4).map((v, i) => (y[i] - v) / (s[i + 4] - s[i]));
    say.push(`${n}: ${s.at(-1).toFixed(0)} m, ${((y[0] - y.at(-1)) / s.at(-1) * 100).toFixed(0)}% on average, ${(100 * Math.max(...gr)).toFixed(0)}% at most, up to ${Math.max(...y.map((v, i) => v - ground[i])).toFixed(1)} m over the land at ${l[y.reduce((b, v, i) => v - ground[i] > y[b] - ground[b] ? i : b, 0)].map(Math.round)} (${s[y.reduce((b, v, i) => v - ground[i] > y[b] - ground[b] ? i : b, 0)] | 0} m down)`);
    return { n, half: 4.1, high: 1.4, pts: l.flatMap(([x, z], i) => [+x.toFixed(2), +z.toFixed(2), +y[i].toFixed(2), +lean[i].toFixed(4)]) };
  });
  // The top itself, level, where the lifts, the roads and the trails meet.
  // ---------- the sea ----------
  const M = 701, F = (i, j) => { const x = i * 4 - HALF, z = j * 4 - HALF, edge = i < 1 || j < 1 || i > M - 2 || j > M - 2; const v = -at(IN, x, z); return edge ? -1 : Math.abs(v) < .05 ? .05 : v; }, f = new Float32Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) f[j * M + i] = F(i, j);
  const next = new Map(), pt = new Map();
  for (let j = 0; j < M - 1; j++) for (let i = 0; i < M - 1; i++) {
    const c = [j * M + i, j * M + i + 1, (j + 1) * M + i + 1, (j + 1) * M + i], on = c.map(k => f[k] > 0); if (on.every(Boolean) || !on.some(Boolean)) continue;
    const cut = e => { const a = c[e], b = c[(e + 1) % 4], id = Math.min(a, b) * 2 + (Math.abs(a - b) === 1 ? 0 : 1); if (!pt.has(id)) { const t = f[a] / (f[a] - f[b]), xz = k => [(k % M) * 4 - HALF, ((k / M) | 0) * 4 - HALF], [p, q] = [xz(a), xz(b)]; pt.set(id, [mix(p[0], q[0], t), mix(p[1], q[1], t)]); } return id; };
    const ins = [], outs = []; for (let e = 0; e < 4; e++) { if (on[e] && !on[(e + 1) % 4]) outs.push(e); if (!on[e] && on[(e + 1) % 4]) ins.push(e); }
    for (const q of outs) { let e = q; do e = (e + 3) % 4; while (!ins.includes(e)); next.set(cut(q), cut(e)); }
  }
  const loops = []; while (next.size) { const l = []; let id = next.keys().next().value; while (next.has(id)) { l.push(pt.get(id)); const n = next.get(id); next.delete(id); id = n; } if (l.length > 5) loops.push(l); }
  const area = l => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2, big = loops.reduce((a, b) => Math.abs(area(b)) > Math.abs(area(a)) ? b : a), way = Math.sign(area(big));
  const thin = l => { const e = l.map((p, i) => [0, 1].map(c => (l.at(i - 1)[c] + 2 * p[c] + l[(i + 1) % l.length][c]) / 4)), q = [e[0]]; for (let i = 1; i < e.length; i++) { const a = q.at(-1), b = e[(i + 1) % e.length]; if (seg(...e[i], a, b) > .4 || Math.hypot(e[i][0] - a[0], e[i][1] - a[1]) > 16) q.push(e[i]); } return q; };
  const E = HALF + 2; let sea = [[-E, -E], [E, -E], [E, E], [-E, E], [-E, -E]]; sea = line(sea).filter((_, i) => i % 13 === 0); if (area(sea) * way < 0) sea.reverse();
  const isles = loops.filter(l => area(l) * way < -60 ), seas = loops.filter(l => l !== big && area(l) * way > 60);
  for (const l of isles.map(thin).sort((a, b) => Math.min(...a.map(p => p[0])) - Math.min(...b.map(p => p[0])))) { let b = [1e9]; sea.forEach((p, i) => l.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < b[0]) b = [d, i, j]; })); sea = [...sea.slice(0, b[1] + 1), ...l.slice(b[2]), ...l.slice(0, b[2] + 1), ...sea.slice(b[1])]; }
  water.unshift({ n: P.SEANAME, y: SEA, p: flat(sea) }); for (const l of seas) water.unshift({ n: P.SEANAME, y: SEA, p: flat(thin(l)) });
  say.push(`${isles.length} islands, ${seas.length} salt pools, sea ${sea.length} points`);

  // ---------- what stood here ----------
  const stands = (x, z, r = 0) => at(IN, x, z) > 5 + r && Math.abs(h(x, z) - oldH(x, z)) < 1.2 && Math.abs(x) < OLDHALF && !(x > 640 && z < 380);
  const clear = (x, z, r) => !PATHS.some(p => { for (let i = 0; i < p.p.length; i += 2) if (Math.abs(p.p[i] - x) < r && Math.abs(p.p[i + 1] - z) < r) return true; return false; });
  const pl = out.places, was = { b: pl.buildings.length, r: out.rocks.length, t: out.trees.length };
  // A group of things standing on (x, z, half its size): moved by the smallest step from `by` that puts them all on level, dry ground, off every way and off each other's neighbours.
  const boardAt = (x, z, r) => BOARDS.some(b => { for (let i = 0; i < b.p.length; i += 3) if (Math.hypot(b.p[i] - x, b.p[i + 1] - z) < r) return true; return false; }), topAt = (x, z, r) => TOPWAYS.some(b => { for (let i = 0; i < b.pts.length; i += 4) if (Math.hypot(b.pts[i] - x, b.pts[i + 1] - z) < r) return true; return false; });
  const wayD = (x, z) => { let d = 1e9; for (const p of PATHS) for (let i = 2; i < p.p.length; i += 2) d = Math.min(d, seg(x, z, [p.p[i - 2], p.p[i - 1]], [p.p[i], p.p[i + 1]]) - p.w); return d; };
  const good = (x, z, r, others) => { if (P.LEVELS.some(b => x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r) || at(IN, x, z) < r + 7 || lakeAt(x, z, r + 3)) return false; const y = [[0, 0], [r, r], [-r, r], [r, -r], [-r, -r]].map(([a, b]) => h(x + a, z + b)); return Math.max(...y) - Math.min(...y) < .22 * r + .3 && wayD(x, z) > r + 1 && !boardAt(x, z, r + 3) && !topAt(x, z, r + 6) && others.every(b => Math.hypot(b.x - x, b.z - z) > r + Math.hypot(b.w, b.d) / 2 + 1); };
  const shift = (group, [dx, dz], others) => { for (let r = 0; r < 260; r += 4) for (let i = 0, n = Math.max(1, Math.round(r * 1.6 / 4)); i < n; i++) { const a = i / n * 2 * Math.PI + r, u = dx + Math.cos(a) * r, v = dz + Math.sin(a) * r; if (group.every(([x, z, q]) => good(x + u, z + v, q, others)) && wayD(group[0][0] + u, group[0][1] + v) < 60) return [Math.round(u), Math.round(v)]; } say.push(`no room for what stood at ${group[0]}`); return null; };
  const size = b => Math.hypot(b.w, b.d) / 2 * .85, fits = b => stands(b.x, b.z, 2) && wayD(b.x, b.z) > Math.hypot(b.w, b.d) / 2 + 1.7;
  const homeless = pl.buildings.filter(b => !fits(b)), homes = pl.buildings.filter(fits); pl.sheds = pl.sheds.map(s => [...s]); const moved = [];
  for (const m of P.MOVES) {
    const g = m.box ? homeless.filter(b => b.x > m.box[0] && b.x < m.box[2] && b.z > m.box[1] && b.z < m.box[3]) : [], sh = pl.sheds.filter(s => m.sheds?.includes(s[0])), by = shift([...g.map(b => [b.x, b.z, size(b)]), ...sh.map(s => [s[1], s[2], 5])], m.by, homes); if (!by) continue;
    for (const b of g) { homeless.splice(homeless.indexOf(b), 1); homes.push({ ...b, x: b.x + by[0], z: b.z + by[1] }); } for (const s of sh) { s[1] += by[0]; s[2] += by[1]; homes.push({ x: s[1], z: s[2], w: 9, d: 9, not: 1 }); moved.push(`${s[0]} ${s[1]},${s[2]}`); } if (m.dominoes) pl.dominoes = pl.dominoes.map(d => d.name === 'Bridgewater Corners' ? { ...d, x: d.x + by[0], z: d.z + by[1] } : d);
  }
  for (const b of homeless) { const by = shift([[b.x, b.z, size(b)]], [0, 0], homes); if (by) homes.push({ ...b, x: +(b.x + by[0]).toFixed(1), z: +(b.z + by[1]).toFixed(1) }); }
  // Level ground under each that moved, or that a new way has tipped; near neighbours share one level.
  const span = b => { const v = []; for (let x = -b.w / 2 - 1; x <= b.w / 2 + 1; x += 1) for (let z = -b.d / 2 - 1; z <= b.d / 2 + 1; z += 1) v.push(h(b.x + x, b.z + z)); return Math.max(...v) - Math.min(...v); };
  const under = homes.filter(b => !pl.buildings.includes(b) || span(b) > .14).map(b => ({ x: b.x, z: b.z, r: Math.hypot(b.w, b.d) / 2 + 1.6 })), yards = [];
  for (const b of under) { const near = yards.filter(g => g.some(q => Math.hypot(q.x - b.x, q.z - b.z) < q.r + b.r + 5)); for (const g of near) yards.splice(yards.indexOf(g), 1); yards.push([b, ...near.flat()]); }
  for (const g of yards) {
    const y = g.reduce((s, b) => s + h(b.x, b.z), 0) / g.length;
    cells(Math.min(...g.map(b => b.x - b.r)) - 10, Math.min(...g.map(b => b.z - b.r)) - 10, Math.max(...g.map(b => b.x + b.r)) + 10, Math.max(...g.map(b => b.z + b.r)) + 10, (k, x, z) => { const d = Math.min(...g.map(b => Math.hypot(x - b.x, z - b.z) - b.r)); if (d < 10 && IN[k] > 0 && (d < 0 || !LOCK[k])) H[k] = mix(y, H[k], ss(d / 10)); });
  }
  pl.buildings = homes.filter(b => !b.not); say.push('moved ' + moved.join('; ')); pl.sheds = pl.sheds.filter(s => stands(s[1], s[2]) || at(IN, s[1], s[2]) > 8);
  pl.dominoes = pl.dominoes.filter(d => stands(d.x, d.z) || at(IN, d.x, d.z) > 8); pl.courses = pl.courses.map(c => c.name === 'Hemlock Hollow' ? { ...c, at: [-330, -690] } : c); pl.bridges = pl.bridges.filter(b => b.n === 'Strait Bridge' || b.a[0] < 100);
  pl.lifts = [...pl.lifts.filter(l => stands(...l.from) && stands(...l.to)), ...P.LIFTS.map(l => ({ name: l.n, from: l.a.map(v => +v.toFixed(1)), to: l.b.map(v => +v.toFixed(1)), ...(l.kind && { kind: l.kind }), ...(l.look && { look: l.look }), ...('mid' in l && { mid: null }), ...(l.span && { span: l.span }), top: 'Crown Race' }))];
  pl.sprints = pl.sprints.filter(([n]) => PATHS.some(p => p.n === n));
  out.rocks = out.rocks.filter(r => stands(r[0], r[1]) && clear(r[0], r[1], 2.6)); out.trees = out.trees.filter(t => stands(t[0], t[1]) && !lakeAt(t[0], t[1], 1.5) && clear(t[0], t[1], 3));
  out.trees.push(...P.PLANTED);
  // Topcap's own trees: loose groups, clear of the ways, the houses, the lake and the way in over the edge.
  for (let k = 0, n = 0; k < 900 && n < 95; k++) { const a = rand() * 360, r = Math.sqrt(rand()) * (P.skyR(a) - 22), x = T.x + Math.cos(a / P.D) * r, z = T.z + Math.sin(a / P.D) * r; if (noise(x / 38, z / 38) < 0.05 || lakeAt(x, z, 7) || !clear(x, z, 7) || Math.abs(z + 1083) < 30 || z > -1048 && z < -966 && Math.abs(x - 1040) < 95) continue; out.trees.push([+x.toFixed(1), +z.toFixed(1), +(1 + rand()).toFixed(2), rand() < 0.3 ? 0 : 1]); n++; }
  out.jumps = out.jumps.filter(j => stands(j[0], j[1])); out.berms = out.berms.filter(b => stands(b[2], b[3]));
  out.open = out.open.map(q => { const v = pts(q.p), c = [0, 1].map(k => v.reduce((s, p) => s + p[k], 0) / v.length); return [q, c]; }).filter(([, c]) => at(IN, ...c) > 0 && !(c[0] > 640 && c[1] < 380)).map(([q]) => q).concat(P.GROUND.map(([t, n, p]) => ({ t, n, p: flat(p) })));
  pl.quays = [...(pl.quays ?? []), ...P.QUAYS];
  for (const [n, w, a, b, y0, y1] of P.PIERS) { const l = even([a, b], 3); BOARDS.push({ n, w, p: l.flatMap((q, i) => [+q[0].toFixed(1), +q[1].toFixed(1), +mix(y0, y1, ss((i - 2) / 5)).toFixed(2)]) }); }
  pl.sky = { n: 'Topcap', x: T.x, z: T.z, y: T.y, sea: SEA, rim: Array.from({ length: 72 }, (_, i) => +P.skyR(i * 5).toFixed(1)) };
  pl.runways = P.RUNWAYS.map(([n, a, b, w]) => ({ n, a, b, w, y: +h((a[0] + b[0]) / 2, (a[1] + b[1]) / 2).toFixed(2) })); pl.moorings = P.MOORINGS; pl.pads = P.PADS.map(([n, x, z, r]) => ({ n, x, z, r, y: +h(x, z).toFixed(2) }));
  pl.droneruns = TOPWAYS.map(t => ({ n: t.n, top: t.pts.slice(0, 2), foot: t.pts.slice(-4, -2) }));
  pl.boards = BOARDS; pl.topways = TOPWAYS;
  say.push(`kept ${(kept / 1609).toFixed(1)} mi of trail, lost ${(lost / 1609).toFixed(1)}; buildings ${pl.buildings.length} of ${was.b}, rocks ${out.rocks.length} of ${was.r}, trees ${out.trees.length} of ${was.t}, lifts ${pl.lifts.map(l => l.name).join(', ')}`);
  const dm = new Int16Array(N * N); for (let k = 0; k < N * N; k++) dm[k] = Math.round(H[k] * 10);
  console.log(say.join('\n')); console.log('ways: name, m, steepest %, cut or bank m\n ' + report.map(r => r.join(' ')).join('; ')); console.log('boards', BOARDS.map(b => `${b.n} ${b.p.length / 3}`).join(', '));
  return { ...out, name: 'Old Chainstay', size: 2 * HALF, cell: CELL, base: -SEA, height: Buffer.from(dm.buffer).toString('base64'), paths: PATHS, water };
}
