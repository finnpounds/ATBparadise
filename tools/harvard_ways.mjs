// The places and the ways the student's story asks of Square Taper (docs/square-taper.md): finds each way over the finished map, clear of every wall, trunk, lamp and fence, and
// tests the places. Writes tools/harvard_study.json; run the generator again after it: MAP=harvard node tools/harvard_ways.mjs && node tools/build_harvard.mjs
import { writeFileSync } from 'node:fs';
import { SPOTS, WAYS } from './harvard_places.mjs';
const w = await import('../src/world.js');
if (!w.CITY) throw new Error('run it with MAP=harvard');
const free = (x, z, r = 1) => !w.blocked(x, z, 0, undefined, r) && w.surfaceAt(x, z) !== 'water', r1 = v => Math.round(v * 10) / 10;
const COST = { 1: 1.5, 2: 1, 3: 1.05, 4: 1.05, 5: 0.9, 6: 1.2 }, cost = (x, z) => COST[w.CITY.kindAt(x, z)] ?? { road: 0.8, gravel: 0.9, dirt: 1 }[w.surfaceAt(x, z)] ?? 2.2;
const near = (x, z) => { for (let r = 0; r < 14; r++) for (let a = 0; a < 16; a++) { const X = Math.round(x + Math.cos(a / 2.546) * r), Z = Math.round(z + Math.sin(a / 2.546) * r); if (free(X, Z)) return [X, Z]; } throw new Error(`nowhere clear near ${x}, ${z}`); };
function find(a, b) {
  const [ax, az] = near(...a), [bx, bz] = near(...b), key = (x, z) => (x + 2048) * 4096 + z + 2048, best = new Map([[key(ax, az), 0]]), from = new Map(), heap = [[0, ax, az]], ok = new Map(), clear = (x, z) => { const k = key(x, z); let v = ok.get(k); if (v === undefined) ok.set(k, v = free(x, z)); return v; };
  const push = n => { let i = heap.push(n) - 1; while (i && heap[(i - 1) >> 1][0] > n[0]) { heap[i] = heap[(i - 1) >> 1]; i = (i - 1) >> 1; } heap[i] = n; }, pop = () => { const top = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (heap[c + 1]?.[0] < heap[c][0]) c++; if (heap[c][0] >= n[0]) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return top; };
  while (heap.length) {
    const [, x, z] = pop(), k = key(x, z), g = best.get(k);
    if (x === bx && z === bz) { const out = []; for (let q = k; q !== undefined; q = from.get(q)) out.unshift([Math.floor(q / 4096) - 2048, q % 4096 - 2048]); return out; }
    if (ok.get(k) === 'done') continue; ok.set(k, 'done');
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (!i && !j) continue; const X = x + i, Z = z + j, K = key(X, Z); if (ok.get(K) === 'done' || !clear(X, Z)) continue; const d = Math.hypot(i, j), up = Math.abs(w.height(X, Z) - w.height(x, z)) / d, n = g + d * (cost(X, Z) + (up > 0.14 ? up * 8 : 0)); if (n < (best.get(K) ?? Infinity)) { best.set(K, n); from.set(K, k); push([n + 0.8 * Math.hypot(bx - X, bz - Z), X, Z]); } }
  }
  throw new Error(`no way from ${a} to ${b}`);
}
// Pulled straight wherever the straight line is clear and no worse underfoot, then a point every four metres.
const line = (a, b, r = 0.8) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L * 2) || 1; let c = 0; for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (!free(x, z, r)) return Infinity; c += cost(x, z) * L / n; } return c; };
const pulled = l => { const out = [l[0]]; for (let i = 0; i < l.length - 1;) { let j = Math.min(l.length - 1, i + 45); for (; j > i + 1; j--) { let c = 0; for (let k = i; k < j; k++) c += Math.hypot(l[k + 1][0] - l[k][0], l[k + 1][1] - l[k][1]) * cost(...l[k]); if (line(l[i], l[j]) < c * 1.06) break; } i = j; out.push(l[i]); } return out; };
const long = l => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
const spaced = (l, step = 4) => { const n = Math.max(1, Math.round(long(l) / step)), out = []; for (let k = 0, i = 0, done = 0; k <= n; k++) { const at = long(l) * k / n; while (i < l.length - 2 && done + Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]) < at) { done += Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); i++; } const d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]) || 1, t = Math.min(1, (at - done) / d); out.push([r1(l[i][0] + (l[i + 1][0] - l[i][0]) * t), r1(l[i][1] + (l[i + 1][1] - l[i][1]) * t)]); } return out; };
const study = {};
for (const [k, [x, z, face]] of Object.entries(SPOTS)) { study[k] = { x, z, face: +face.toFixed(3) }; if (!free(x, z, 0.5)) console.log('IN THE WAY at', k, w.blocked(x, z, 0, undefined, 0.5)); }
for (const [k, W] of Object.entries(WAYS)) {
  let l;
  if (W.water) {                                                              // down the river beside a way, `off` metres out from the bank
    const R = study[W.water].route, out = []; for (const [x, z] of R) { let best = null; for (let a = 0; a < 48; a++) for (let r = 6; r < 60; r += 1) { const X = x + Math.cos(a / 7.639) * r, Z = z + Math.sin(a / 7.639) * r; if (w.surfaceAt(X, Z) === 'water') { if (!best || r < best[0]) best = [r, Math.cos(a / 7.639), Math.sin(a / 7.639)]; break; } } if (best) out.push([x + best[1] * (best[0] + W.off), z + best[2] * (best[0] + W.off)]); }
    let s = out; for (let k = 0; k < 14; k++) s = s.map((p, i) => i && i < s.length - 1 ? [0, 1].map(q => (s[i - 1][q] + p[q] * 2 + s[i + 1][q]) / 4) : p);
    study[k] = { route: spaced(s, 8) }; console.log(k, study[k].route.length, 'points', study[k].route.every(p => w.surfaceAt(...p) === 'water') ? 'all on the water' : 'NOT ALL ON THE WATER'); continue;
  }
  if (W.on) { const p = w.PATHS.find(q => q.name === W.on).pts, P = Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]]), nearest = q => P.reduce((b, r, i) => Math.hypot(r[0] - q[0], r[1] - q[1]) < Math.hypot(P[b][0] - q[0], P[b][1] - q[1]) ? i : b, 0), i = nearest(W.from), j = nearest(W.to); l = i < j ? P.slice(i, j + 1) : P.slice(j, i + 1).reverse(); }
  else { l = []; for (let i = 0; i + 1 < W.by.length; i++) { const s = pulled(find(W.by[i], W.by[i + 1])); l.push(...(i ? s.slice(1) : s)); } }
  const route = spaced(l); study[k] = { route };
  let bad = 0, steep = 0; for (let i = 1; i < route.length; i++) { if (line(route[i - 1], route[i], 0.5) === Infinity) { if (!bad++) console.log('  in the way at', route[i], w.surfaceAt(...route[i]), w.blocked(...route[i], 0, undefined, 0.8)); } steep = Math.max(steep, Math.abs(w.height(...route[i]) - w.height(...route[i - 1])) / Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1])); }
  console.log(k, Math.round(long(route) * 3.281), 'ft', route.length, 'points, up to', Math.round(steep * 100) + '%', Math.round((w.height(...route.at(-1)) - w.height(...route[0])) * 3.281), 'ft up', bad ? `BLOCKED ${bad}` : 'clear');
}
writeFileSync(new URL('./harvard_study.json', import.meta.url), JSON.stringify(study));
