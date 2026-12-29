// A pilot for Bunty's jobs (src/skyjobs.js), so that check.mjs can fly every one on every map: flies like somebody careful who has done it before, with the stick and the climb only. `MAP=redwood node tools/skybot.mjs` flies the
// island's and says how each went. It proves that a job can be done and about how long it takes; not that it is fun, nor how it feels in the hand.
import * as world from '../src/world.js';
import { HELI, createHeli, stepHeli, createGlide, stepGlide, paraKick, PARA } from '../src/flight.js';
import { landing } from '../src/helicall.js';
import * as J from '../src/skyjobs.js';
const { height, HALF } = world, hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), DT = 1 / 30;
// The stick for going to (x, z) at y, no faster than `fast`: over the land on the way, slower as it comes near.
function to(h, x, z, y, fast = 40, slow = 0.35, over = 22) {
  const dx = x - h.x, dz = z - h.z, d = hyp(dx, dz), off = d > 0.8 ? wrap(Math.atan2(dx, dz) - h.heading) : 0; let top = -Infinity; for (let s = 0; s < Math.min(d, 220); s += 15) top = Math.max(top, height(h.x + dx / d * s, h.z + dz / d * s));
  const up = d > 45 ? Math.max(y, top + over) : y, v = Math.abs(off) > 1 ? Math.min(3, d * 0.1) : Math.min(fast, d * slow) * Math.cos(off);
  return { roll: clamp(-off * 1.6, -1, 1), pitch: clamp(v / HELI.fast + (v - h.v) * 0.05, -1, 1), up: clamp((up - h.y) / 5 - h.vy * 0.05, -1, 1) };
}
export const plan = {
  geese: (G, h) => { const b = G.birds.filter(q => !q.up).sort((p, q) => hyp(p.x - h.x, p.z - h.z) - hyp(q.x - h.x, q.z - h.z))[0]; return b ? to(h, b.x, b.z, b.y + 14, hyp(b.x - h.x, b.z - h.z) < 110 ? 26 : 38, 0.6) : to(h, G.S.lake.x, G.S.lake.z, G.S.lake.y + 16, 21, 0.35); },
  // up and down over what is still bare, seeds held whenever it is under where they would land.
  sow(G, h) { const c = G.bare({ x: h.x + 14 * Math.sin(h.heading), z: h.z + 14 * Math.cos(h.heading) }), d = hyp(G.S.x - h.x, G.S.z - h.z); return { ...to(h, c.x, c.z, height(h.x, h.z) + 13, d < 90 ? 9 : 34, 0.8, 14), seeds: d < 60 }; },
  ball(G, h) {
    const b = G.b, S = G.S.to, D = hyp(S.x - b.x, S.z - b.z) || 1, ux = (S.x - b.x) / D, uz = (S.z - b.z) / D, dx = h.x - b.x, dz = h.z - b.z, d = hyp(dx, dz), behind = -(dx * ux + dz * uz), side = dx * uz - dz * ux, y = height(h.x, h.z) + 2.5;
    if (d < 34 && (behind < 3 || Math.abs(side) > Math.max(3, behind * 0.7))) { const s = side >= 0 ? 1 : -1; return behind < 4 ? to(h, b.x + (uz * 17 * s) - ux * 9, b.z - (ux * 17 * s) - uz * 9, y + 14, 12, 0.6) : to(h, b.x - ux * 11, b.z - uz * 11, y + 8, 9, 0.6); }
    const v = hyp(b.vx, b.vz), lead = D < 30 ? 9 : 6.5; return to(h, b.x - ux * lead - b.vx * 0.1, b.z - uz * lead - b.vz * 0.1, y, clamp(v + 5, 5, 14), 0.8, 8);
  },
  lunch(G, h) {
    if (h.onGround && G.sat && (G.sat -= DT) > 0) return { up: -1 };
    const o = G.S.filter(q => !q.got).sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z))[0]; if (!o) return {};
    const p = o.kind === 'raft' ? { ...o, y: o.y + 0.55 } : o.spot ??= landing(o.x, o.z, [[o.x, o.z]]), d = hyp(p.x - h.x, p.z - h.z); if (h.onGround && d < 3) return { up: -1 };
    return to(h, p.x, p.z, d < 2.2 && Math.abs(h.v) < 2 ? p.y - 4 : p.y + 14, 40, 0.3);
  },
  wash: (G, h) => { const b = G.next(h); return b ? to(h, b.x, b.z, b.y, 30, 0.45, 0) : {}; },
  piano(G, h) {
    const p = G.p, L = J.PIANO.rope, d = hyp(p.x - h.x, p.z - h.z); if (!G.on) return to(h, p.x, p.z, d < 4 ? p.y + L : p.y + L + 12, 20, 0.3);
    const S = G.S.to, D = hyp(S.x - h.x, S.z - h.z), up = h.y - L - p.y; if (D > 40 && h.y < height(h.x, h.z) + L + 8) return { up: 0.6 };
    if (G.down && D < 5) return { up: -0.1 };
    return to(h, S.x, S.z, D < 3 && Math.abs(h.v) < 1.2 ? h.y - 1.1 : Math.max(S.y + L + 5, D < 45 ? 0 : height(h.x, h.z) + L + 8), 22, 0.16, L + 12);
  },
};
// Flies one: { ok, t, score, G }. Off the pad, as it would be.
export function flyJob(j, most = 600) {
  const P = world.HELIPAD, G = j.make(), S = J.createSeeds(), h = createHeli(P.x, P.z, height(P.x, P.z), 0), floor = (x, z) => Math.max(height(x, z), G.deck?.(x, z) ?? -Infinity); let t = 0;
  for (; t < most && !G.done; t += DT) { const c = plan[j.id](G, h); stepHeli(h, DT, c, floor, HALF); for (const q of S.step(DT, c.seeds, { ...h, vx: Math.sin(h.heading) * h.v, vz: Math.cos(h.heading) * h.v })) G.sow?.(q); G.step(DT, h); if (![h.x, h.y, h.z, h.v].every(isFinite)) return { ok: false, t, G }; const g = G.goal(h); if (!g.goal || g.target && !isFinite(g.target.x)) return { ok: false, t, G }; G.goal(); }
  return { ok: G.done && isFinite(G.score), t: Math.round(t), score: G.score, G };
}
// The hat, on a bike: up to the post, the scarecrow and the sheep, who runs till she is bored. True if she can be got to.
export function chaseSheep() {
  const S = J.hatSpots(), sheep = J.createHatSheep(S.sheep), you = { x: S.sheep.x + 25, z: S.sheep.z }; let t = 0;
  for (; t < 120 && !(sheep.tired() && hyp(you.x - sheep.q.x, you.z - sheep.q.z) < J.TAKE); t += DT) { const d = hyp(sheep.q.x - you.x, sheep.q.z - you.z); if (d > 2) { you.x += (sheep.q.x - you.x) / d * 3 * DT; you.z += (sheep.q.z - you.z) / d * 3 * DT; } sheep.step(DT, you); }
  return { ok: t < 120 && world.surfaceAt(sheep.q.x, sheep.q.z) !== 'water', t: Math.round(t), far: Math.round(hyp(sheep.q.x - S.sheep.x, sheep.q.z - S.sheep.z)) };
}
// Off the top under the paraglider: at the teapot; low down the hill; and with the ribbon (the moves themselves are acro.js's, checked there: here they are called as they'd be done).
export function flyWing(id) { let r; for (const go of { rug: [6.5, 5, 3.5, 0], seeds: [0, 0.5, -0.5, 0.75, -0.75, 1] }[id] ?? [0]) if ((r = flyOff(id, go)).ok) break; return r; }   // a few goes at it, as anybody has
function flyOff(id, go) {
  const W = J.wingSite(), S = J.createSeeds(), G = J.createWingGame(id), g = createGlide(W.x, W.z, W.y, W.out, PARA); g.v = PARA.trim; g.vy = paraKick([0, 0], W.out);
  for (let t = 0; t < 240 && !g.landed; t += DT) {
    const dx = W.rug.x - g.x, dz = W.rug.z - g.z, d = hyp(dx, dz), off = wrap(Math.atan2(dx, dz) - g.heading), agl = g.y - height(g.x, g.z), glide = d / Math.max(1, g.y - W.rug.y);
    const free = t > 4 && agl > 14, burn = free && glide < go && d < 110;                       // too high over it: round in circles to lose the height
    const roll = id === 'rug' && t > 4 ? burn ? 1 : clamp(-off * 1.5, -1, 1) : id === 'seeds' && t > 5 && t < 9 ? go : 0, pitch = id === 'seeds' ? t < 3 ? 0 : clamp((agl - 9) * 0.3, -0.7, 1) : id === 'rug' && free && go && glide < 6 ? 0.5 : 0;
    stepGlide(g, DT, { roll, pitch }, [0, 0], height, HALF); G.fly(DT); for (const q of S.step(DT, id === 'seeds', { ...g, vx: Math.sin(g.heading) * g.v, vz: Math.cos(g.heading) * g.v })) G.sow(q); if (id === 'ribbon') { if (t > 5) G.trick('roll'); if (t > 9) G.trick('loop'); if (t > 13) G.trick('wingover'); } G.goal();
  }
  const r = G.land(g); return { ok: r.ok, score: r.score, t: Math.round(g.t), G };
}
if (globalThis.process?.argv?.[1]?.endsWith('skybot.mjs')) {
  if (J.hasPad) { const c = chaseSheep(); console.log(`  ${c.ok ? 'ok ' : 'BAD'} sheep ${c.t} s, ${c.far} m`); for (const j of J.jobsHere()) { const r = flyJob(j); console.log(`  ${r.ok ? 'ok ' : 'BAD'} ${j.id} ${r.t} s, ${r.score}`); } }
  if (J.wingSite()) for (const w of J.WING) { const r = flyWing(w.id); console.log(`  ${r.ok ? 'ok ' : 'BAD'} ${w.id} ${r.t} s, ${r.score}`); }
}
