// Reads a road as a co-driver would: every corner with its way, radius and how far round, the straight before it and the grade through it.
//   MAP=highflange node tools/corners.mjs [part of a name]      feet; "even" is how alike the corners are (0: all the same, over 0.5: well mixed)
import { TOP_WAYS } from '../src/toproadspots.js';
import { plateauWays } from '../src/plateaus.js';
const FT = 3.281, ways = [...(TOP_WAYS[process.env.MAP] ?? []), ...plateauWays()];
export function corners(pts) {
  const n = pts.length / 4, P = i => pts.slice(i * 4, i * 4 + 4), S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(P(i)[0] - P(i - 1)[0], P(i)[1] - P(i - 1)[1]));
  const K = S.map((_, i) => { if (i < 1 || i > n - 2) return 0; const j = Math.max(0, i - 2), k = Math.min(n - 1, i + 2), a = P(j), b = P(i), c = P(k), h = Math.atan2(b[0] - a[0], b[1] - a[1]), q = Math.atan2(c[0] - b[0], c[1] - b[1]); return -Math.atan2(Math.sin(q - h), Math.cos(q - h)) / ((S[k] - S[j]) / 2); });
  const out = []; let last = 0;
  for (let i = 0; i < n;) { if (Math.abs(K[i]) < 1 / 90) { i++; continue; } const s = Math.sign(K[i]); let j = i, turn = 0, top = 0; while (j < n && K[j] * s > 1 / 90) { turn += K[j] * 3; top = Math.max(top, K[j] * s); j++; }
    if (Math.abs(turn) > 0.2) { const e = Math.min(j, n - 1); out.push({ way: s > 0 ? 'R' : 'L', deg: Math.abs(turn) * 57.3, r: 1 / top * FT, gap: (S[i] - last) * FT, at: S[i] * FT, g: 100 * (P(i)[2] - P(e)[2]) / (S[e] - S[i] || 1) }); last = S[e]; } i = j; }
  const G = []; for (let i = 0; i + 5 < n; i += 5) G.push(Math.round(100 * (P(i)[2] - P(i + 5)[2]) / (S[i + 5] - S[i])));
  return { out, G, len: S.at(-1) * FT, fall: (P(0)[2] - P(n - 1)[2]) * FT };
}
const cv = v => { const m = v.reduce((a, b) => a + b, 0) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length) / m; };
for (const w of ways) if (!process.argv[2] || w.n.includes(process.argv[2])) {
  const c = corners(w.pts); if (!c.out.length) continue;
  console.log(`${w.n}${w.on ? ' ' + w.on : ''}: ${c.len.toFixed(0)} ft, falls ${c.fall.toFixed(0)}; mixed: radius ${cv(c.out.map(o => o.r)).toFixed(2)}, turn ${cv(c.out.map(o => o.deg)).toFixed(2)}, gaps ${cv(c.out.map(o => o.gap)).toFixed(2)}`);
  console.log('  ' + c.out.map(o => `${o.gap.toFixed(0)}> ${o.way}${o.deg.toFixed(0)}° r${o.r.toFixed(0)} ${o.g.toFixed(0)}%`).join(' | ')); console.log('  grade: ' + c.G.join(' '));
}
