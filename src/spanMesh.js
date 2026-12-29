// What holds the archipelago's big bridges up, as drawn (Finn, 2026-12-29: "in a cool way", "cool good bridge design"). The deck you ride is a line of boardwalks.js, with its `look` from tools/chainstay_plan.mjs;
// this is only what stands under, over and beside it, all of it outside the boards. arched: brick over the canals; arch: a steel bow with the road hung from it; rope: two timber towers and their cables;
// trestle: braced timber legs down to the sea bed; hop: stacks of chainrings, small on top as a cassette is; spoke: the road goes between two wheels as tall as a church. Looks only; sizes are guesses.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';

const TIMBER = 0x6f5a41, DARK = 0x54442f, ROPE = 0xb7a27a, STEEL = 0xb9bec2, RUST = 0xa3492f, BRICK = 0x9a5743, STONE = 0xb9ab94, TIRE = 0x2b2826, GUM = 0xb98a55, GOLD = 0xc99a3f;
const lerp = (a, b, k) => a + (b - a) * k;

export function buildSpan({ P, half: h, look, g }, world) {
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = S.at(-1), m = P.length >> 1, [ox, oz, oy] = P[m], K = new Kit(7);
  // A place `u` metres along the deck, `v` across it, `y` over it (or at a height, `at`); and how the deck runs there.
  const spot = u => { let i = 1; while (i < P.length - 1 && S[i] < u) i++; const k = Math.min(1, Math.max(0, (u - S[i - 1]) / (S[i] - S[i - 1] || 1))), a = P[i - 1], b = P[i], l = S[i] - S[i - 1] || 1; return { x: lerp(a[0], b[0], k), z: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l }; };
  const at = (u, v, y, high = null) => { const s = spot(u); return [s.x + s.uz * v - ox, (high ?? s.y + y) - oy, s.z - s.ux * v - oz]; };
  const bed = (u, v = 0) => { const s = spot(u), x = s.x + s.uz * v, z = s.z - s.ux * v; return world.height(x, z, false); }, over = u => spot(u).y - bed(u);
  const legs = (us, half, r, color, tiers = 8) => { for (const u of us) {                  // a bent: two legs that lean in, with ties and crosses between them all the way down
    const top = spot(u).y - 0.35, foot = Math.min(bed(u, half), bed(u, -half)) - 0.6, tall = top - foot; if (tall < 1.5) continue; const n = Math.max(1, Math.round(tall / tiers)), w = k => half + 0.13 * tall * k;
    for (const s of [-1, 1]) K.rod(at(u, s * w(0), 0, top), at(u, s * w(1), 0, foot), r, color, 4);
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, ya = top - tall * a, yb = top - tall * b; K.rod(at(u, -w(a), 0, ya), at(u, w(a), 0, ya), r * 0.8, color, 4); for (const s of [-1, 1]) K.rod(at(u, s * w(a), 0, ya), at(u, -s * w(b), 0, yb), r * 0.5, color, 4); }
  } };
  const from = Math.max(2, S[P.findIndex((p, i) => p[2] - g[i] > 2.2)] ?? 2), to = Math.min(L - 2, S[P.findLastIndex((p, i) => p[2] - g[i] > 2.2)] ?? L - 2), long = to - from, mid = (from + to) / 2;
  if (look === 'arched') {
    const N = 14, a0 = L * 0.12, a1 = L * 0.88, foot = Math.min(bed(mid), spot(mid).y - 1.6);   // the bow: from the water's edge up to just under the road
    const under = u => { const k = (u - a0) / (a1 - a0), crown = spot(mid).y - 0.55; return k <= 0 || k >= 1 ? foot - 0.5 : lerp(foot - 0.2, crown, Math.sin(Math.PI * k) ** 0.55); };
    for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const u = lerp(0, L, i / N), w = lerp(0, L, (i + 1) / N), v = s * (h + 0.12), q = [at(u, v, -0.02), at(w, v, -0.02), at(w, v, 0, Math.min(under(w), spot(w).y - 0.3)), at(u, v, 0, Math.min(under(u), spot(u).y - 0.3))]; K.face(s < 0 ? q : q.reverse(), BRICK);
      const [A, B] = [at(u, s * (h + 0.05), 0), at(w, s * (h + 0.05), 0)], [C, D] = [at(u, s * (h + 0.36), 0), at(w, s * (h + 0.36), 0)], up = p => [p[0], p[1] + 0.26, p[2]]; K.face(s > 0 ? [up(A), up(B), up(D), up(C)] : [up(C), up(D), up(B), up(A)], STONE); K.face(s > 0 ? [C, up(C), up(D), D] : [D, up(D), up(C), C], STONE); K.face(s > 0 ? [B, up(B), up(A), A] : [A, up(A), up(B), B], STONE); }
    for (let i = 0; i < N; i++) { const u = lerp(a0, a1, i / N), w = lerp(a0, a1, (i + 1) / N); K.face([at(u, -h - 0.12, 0, under(u)), at(w, -h - 0.12, 0, under(w)), at(w, h + 0.12, 0, under(w)), at(u, h + 0.12, 0, under(u))], 0x84493a); }
  } else if (look === 'arch') {
    const N = 26, rise = Math.min(17, long * 0.17), v = h + 0.55, y = k => rise * 4 * k * (1 - k) - 2.2 * (1 - 4 * k * (1 - k)), p = (s, i) => { const k = i / N, u = lerp(from, to, k); return at(u, s * (v + 0.6 * (1 - 4 * k * (1 - k))), y(k)); };
    for (const s of [-1, 1]) for (let i = 0; i < N; i++) { K.rod(p(s, i), p(s, i + 1), 0.3, RUST, 4); const k = i / N, u = lerp(from, to, k); if (i && y(k) > 1) K.rod(p(s, i), at(u, s * v, -0.2), 0.05, STEEL, 3); }
    for (let i = 5; i <= N - 5; i += 2) { K.rod(p(-1, i), p(1, i), 0.14, RUST, 4); if (i < N - 6) K.rod(p(-1, i), p(1, i + 2), 0.08, RUST, 3); }
    legs([from, to], h + 0.3, 0.3, STONE, 40);
  } else if (look === 'rope') {
    const t0 = from + long * 0.13, t1 = to - long * 0.13, tall = Math.min(15, 5 + long * 0.07), v = h + 0.35, cab = u => u < t0 ? lerp(0.3, tall, Math.max(0, (u - 1) / (t0 - 1))) : u > t1 ? lerp(tall, 0.3, Math.min(1, (u - t1) / (L - 1 - t1))) : 1.3 + (tall - 1.3) * ((u - (t0 + t1) / 2) / ((t1 - t0) / 2)) ** 2;
    legs([t0, t1], v + 0.15, 0.26, TIMBER, 9);
    for (const u of [t0, t1]) { for (const s of [-1, 1]) { K.rod(at(u, s * (v + 0.15), -0.4), at(u, s * (v - 0.1), tall + 0.5), 0.26, TIMBER, 4); K.rod(at(u, s * v, tall * 0.62), at(u, -s * v, tall * 0.95), 0.09, DARK, 4); } for (const y of [0.6, 0.97]) K.rod(at(u, -v - 0.4, tall * y), at(u, v + 0.4, tall * y), 0.2, TIMBER, 4); }
    const n = Math.round(L / 3); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = 1 + (L - 2) * i / n, b = 1 + (L - 2) * (i + 1) / n; K.rod(at(a, s * v, cab(a)), at(b, s * v, cab(b)), 0.09, ROPE, 4); K.rod(at(a, s * v, 1.02), at(b, s * v, 1.02), 0.035, ROPE, 3); if (i) K.rod(at(a, s * v, cab(a)), at(a, s * v, -0.15), 0.03, ROPE, 3); }
  } else if (look === 'trestle') {
    const us = []; for (let u = from; u <= to; u += 8) us.push(u); legs(us, h, 0.17, TIMBER, 5);
    for (let i = 1; i < us.length; i++) for (const s of [-1, 1]) { const [a, b] = [us[i - 1], us[i]], t = Math.min(over(a), over(b)); K.rod(at(a, s * (h + 0.05), -0.45), at(b, s * (h + 0.05), -0.45), 0.14, DARK, 4); for (let d = 5; d < t - 2; d += 10) K.rod(at(a, s * (h + 0.13 * d), -d), at(b, s * (h + 0.13 * d), -d), 0.09, DARK, 4); if (i % 2 && t > 4) K.rod(at(a, s * h, -0.4), at(b, s * (h + 0.13 * Math.min(t, 9)), -Math.min(t, 9)), 0.08, DARK, 4); }
  } else if (look === 'hop') {
    const n = Math.max(2, Math.round(long / 26)); for (let i = 0; i < n; i++) { const u = lerp(from, to, (i + 0.5) / n), s = spot(u), foot = bed(u) - 0.5, tall = s.y - 0.4 - foot, c = Math.max(5, Math.min(11, Math.round(tall / 2.4))), x = s.x - ox, z = s.z - oz; if (tall < 2.5) continue;
      K.lathe([[0.75, 0], [0.75, tall]], 10, STEEL, x, foot - oy, z);
      for (let q = 0; q < c; q++) { const y = tall - 0.35 - q * (tall - 1) / c, r = 1.7 + q * 0.42, T = 12 + q * 2, col = q % 3 === 2 ? GOLD : STEEL; K.lathe([[r - 0.9, y - 0.24], [r, y - 0.24], [r, y], [r - 0.9, y]], T, col, x, foot - oy, z); K.lathe([[r - 0.9, y], [r - 0.9, y - 0.24]], 8, STEEL, x, foot - oy, z);
        for (let t = 0; t < T; t++) { const a = t / T * 6.2832; K.in(x + Math.sin(a) * r, foot + y - 0.21 - oy, z + Math.cos(a) * r, a, () => K.box(-0.16, 0, -0.1, 0.16, 0.18, 0.34, col, { skip: 'f' })); } } }
  } else if (look === 'spoke') {
    const R = Math.min(36, long * 0.24), c = spot(mid), N = 44, d = Math.atan2(c.ux, c.uz), hub = 1.2, bar = v => (a, r) => [c.x - ox + c.uz * v + c.ux * Math.cos(a) * r, c.y - oy + hub + Math.sin(a) * r, c.z - oz - c.ux * v + c.uz * Math.cos(a) * r]; void d;
    for (const s of [-1, 1]) { const rim = bar(s * (h + 1.5)), nave = bar(s * (h + 0.7)), out = bar(s * (h + 2.3));
      for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832; K.rod(rim(a, R), rim(b, R), 0.62, STEEL, 4); K.rod(rim(a, R + 1), rim(b, R + 1), 0.7, i % 22 === 0 ? GUM : TIRE, 5); }
      for (let i = 0; i < 32; i++) { const a = (i + 0.5) / 32 * 6.2832, lead = a + (i % 4 < 2 ? 1.25 : -1.25); K.rod((i % 2 ? nave : out)(lead, 1.7), rim(a, R - 0.4), 0.075, STEEL, 3); }                    // laced three over, as a wheel is
      for (const q of [nave, out]) for (let i = 0; i < 12; i++) K.face([q(0, 0), q(i / 12 * 6.2832, 2.1), q((i + 1) / 12 * 6.2832, 2.1)], GOLD, { both: true });
      K.rod(nave(0, 0), out(0, 0), 0.8, GOLD, 8); const [A, B] = [rim(1.9, R), rim(1.24, R)]; for (const k of [0.62, 0.8, 0.95]) { K.rod(A, at(mid - (mid - 2) * k, s * (h + 0.2), -0.1), 0.06, STEEL, 3); K.rod(B, at(mid + (L - 2 - mid) * k, s * (h + 0.2), -0.1), 0.06, STEEL, 3); } }
    const [l, r] = [bar(-h - 1.5), bar(h + 1.5)]; for (let i = -4; i <= 4; i++) K.rod(l(Math.PI / 2 + i * 0.16, R), r(Math.PI / 2 + i * 0.16, R), 0.2, STEEL, 4);
    const us = []; for (let u = from + 6; u < to - 5; u += 22) if (Math.abs(u - mid) > 14) us.push(u); legs(us, h - 0.3, 0.3, STONE, 14);
  } else return null;
  const mesh = K.finish(); mesh.position.set(ox, oy, oz); mesh.traverse(o => { o.userData.far = true; }); mesh.updateMatrixWorld(true); return mesh;
}
