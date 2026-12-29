// The little things that carry you over Wrenchberg's water, bike and all (Finn, 2026-12-29: "more little things that bring you over the water"): rafts pulled along a rope, ziplines you hang from
// with the bike under you, baskets wound across by hand, and a small steam launch. A map's own list, `places.carriers`: { kind, n, a: [x, z], b: [x, z], via }, the ends on dry land, from its
// tools/build_*.mjs. Where each goes and how high is worked out here, after the floors are laid; drawn and ridden by carrierMesh.js. No dice, nothing placed moves. No rendering.
import * as world from './world.js';

// How fast, m/s; how far out from the shore a hull lies; how high its deck is over the water. Guesses, not yet felt.
export const KINDS = {
  raft: { pace: 4.2, out: 2.6, deck: 0.32, says: 'pulls you over on its rope', icon: '🪵' }, steamer: { pace: 9, out: 4.6, deck: 0.7, says: 'steams across the lake', icon: '⛴️' },
  zip: { pace: 15, says: 'hangs you and the bike off a wire', icon: '➰' }, basket: { pace: 4.5, says: 'winds you over in a basket', icon: '🧺' },
};
export const CARRIERS = [];
const wet = (x, z) => world.waterAt(x, z) >= 0 && !world.onFloor?.(x, z), lerp = (a, b, t) => a + (b - a) * t;
export function layCarriers() {
  if (CARRIERS.length) return CARRIERS;
  for (const c of world.PLACES_CARRIERS) {
    const K = KINDS[c.kind], ends = [c.a, c.b].map(([x, z]) => ({ x, z, y: world.height(x, z) })), way = [];
    const pts = [c.a, ...(c.via ?? []), c.b], S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const full = S.at(-1), raw = s => { let i = 1; while (i < pts.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)]; };
    const steps = Math.max(4, Math.round(full / 2));
    for (let i = 0; i <= steps; i++) way.push(raw(full * i / steps));
    if (c.via) for (let k = 0; k < 12; k++) for (let i = 1; i < steps; i++) way[i] = [0, 1].map(j => (way[i - 1][j] + 2 * way[i][j] + way[i + 1][j]) / 4);
    let P;
    if (K.deck) {                                             // afloat: from where the water starts to where it stops
      const first = way.findIndex(q => wet(...q)), last = way.findLastIndex(q => wet(...q)), y = world.WATERS[world.waterAt(...way[first])].y + K.deck, off = Math.round(K.out / 2);
      P = way.slice(first + off, last - off + 1).map(([x, z]) => [x, y, z]);
    } else {                                                  // hung: hoisted off the ground by as much as clears all that is under the wire
      const g = way.map(q => world.height(...q)), sag = full * 0.012;
      let up = 1.2; const at = i => lerp(g[0], g.at(-1), i / steps) + up - 4 * sag * (i / steps) * (1 - i / steps);
      while (up < 9 && way.some((q, i) => i > 2 && i < steps - 2 && at(i) < g[i] + 1.1)) up += 0.2;
      P = way.map(([x, z], i) => [x, at(i), z]); c.up = up;
    }
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]));
    const at = s => { s = Math.max(0, Math.min(L.at(-1), s)); let i = 1; while (i < P.length - 1 && L[i] < s) i++; const p = P[i - 1], q = P[i], t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return { x: lerp(p[0], q[0], t), y: lerp(p[1], q[1], t), z: lerp(p[2], q[2], t), heading: Math.atan2(q[0] - p[0], q[2] - p[2]), tip: Math.atan2(p[1] - q[1], L[i] - L[i - 1] || 1) }; };
    CARRIERS.push({ ...c, ...K, up: c.up ?? 0, P, at, len: L.at(-1), ends, wire: !K.deck });
  }
  return CARRIERS;
}
// The one you stand by, and from which end: { c, end }.
export const carrierAt = (x, z, d = 5) => { for (const c of CARRIERS) for (const end of [0, 1]) if (Math.hypot(c.ends[end].x - x, c.ends[end].z - z) < d) return { c, end }; return null; };
