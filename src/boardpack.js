// People on longboards who ride a road by themselves: the four of the Long Road crew (crews.js), in their scenes (longroadMoments.js) and about on the island (longroad.js). They are the same figure on the
// same board as you are (boardlook.js), but nobody steps their physics: each is so many metres along the road and so far to one side of it, and says how fast. Everything they lean by is worked out from
// that. The fifth board has nobody on it.
import * as THREE from 'three';
import { PUSH, speed } from './board.js';
import { makeGround, boardAt } from './boardground.js';
import { buildBoard, buildRider, poseAll } from './boardlook.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const kit = (top, bottoms, shoes, more = {}) => ({ top, bottoms, shoes, cleats: 'none', socks: 'crew-white', head: 'pro-tec', eyes: 'none', hands: 'none', wrist: 'none', carry: 'none', mouth: 'none', over: 'none', layer: 'on', ...more });
const look = (skin, hair, hairColor, beard, height) => ({ skin, hair, hairColor, beard, height });
// Marit has skated this road for thirty years. Teo films it. Pip is nine and faster than you. Duncan came for the breakfast.
export const ROAD_CREW = {
  Marit: { name: 'Marit', kit: kit('thermal', 'work-pants', 'vans-old-skool', { over: 'puffer-vest' }), look: look(1, 'ponytail', 'grey', 'none', 171), goofy: false },
  Teo: { name: 'Teo', kit: kit('tee-mustard', 'dickies-cutoffs', 'chucks-black', { carry: 'hip-pack' }), look: look(5, 'curly', 'black', 'stubble', 180), goofy: true },
  Pip: { name: 'Pip', kit: kit('tee-cream', 'jorts-knee', 'vans-old-skool', { over: 'hoodie-navy' }), look: look(3, 'shaggy', 'blond', 'none', 132), goofy: false },
  Duncan: { name: 'Duncan', kit: kit('flannel-green', 'cords', 'samba', { carry: 'daypack' }), look: look(2, 'short', 'ginger', 'full', 187), goofy: true },
};

// A road as a line you can be so many metres along: at(s, side) gives { x, z, h (which way it goes), k (how hard it turns, 1/m, + to the left) }; near(x, z) the metres nearest there, and how far off to its left.
export function lane(pts) {
  const P = [], N = pts.length / 2, S = [0];
  for (let i = 1; i < N; i++) S.push(S[i - 1] + Math.hypot(pts[2 * i] - pts[2 * i - 2], pts[2 * i + 1] - pts[2 * i - 1]));
  const long = S.at(-1), n = Math.floor(long / 2), raw = s => { let a = 0, b = N - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } const k = clamp((s - S[a]) / (S[b] - S[a]), 0, 1); return [pts[2 * a] + (pts[2 * b] - pts[2 * a]) * k, pts[2 * a + 1] + (pts[2 * b + 1] - pts[2 * a + 1]) * k]; };
  for (let i = 0; i <= n; i++) P.push(raw(i * 2));
  const turn = P.map((_, i) => { const a = P[Math.max(0, i - 3)], b = P[Math.min(n, i + 3)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); });
  const bend = turn.map((_, i) => { const a = Math.max(0, i - 3), b = Math.min(n, i + 3); return wrap(turn[b] - turn[a]) / ((b - a) * 2); });
  const L = { long, at(s, side = 0) {
    const u = clamp(s, 0, long - 0.01) / 2, i = Math.min(n - 1, Math.floor(u)), f = u - i, x = P[i][0] + (P[i + 1][0] - P[i][0]) * f, z = P[i][1] + (P[i + 1][1] - P[i][1]) * f, h = turn[i] + wrap(turn[i + 1] - turn[i]) * f;
    return { x: x + Math.cos(h) * side, z: z - Math.sin(h) * side, h, k: bend[i] + (bend[i + 1] - bend[i]) * f };
  }, near(x, z, about = null) {
    let best = Infinity, at = 0; const a = about === null ? 0 : Math.max(0, Math.floor((about - 40) / 2)), b = about === null ? n : Math.min(n, Math.ceil((about + 40) / 2));
    for (let i = a; i <= b; i++) { const d = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2; if (d < best) { best = d; at = i; } }
    const h = turn[at], dx = x - P[at][0], dz = z - P[at][1];
    return { s: clamp(at * 2 + dx * Math.sin(h) + dz * Math.cos(h), 0, long), side: dx * Math.cos(h) - dz * Math.sin(h) };
  } };
  return L;
}

// One of them on it. who null: a board by itself. want: { v, side, tuck }: how fast, how far to the left of the middle, and tucked or stood up.
export function skater(world, road, who, { s = 0, side = 0, v = 0, board = 'downhill', scene } = {}) {
  const ground = makeGround(world), deck = buildBoard(board), rider = buildRider(who ?? ROAD_CREW.Pip), p = road.at(s, side), b = boardAt(ground, p.x, p.z, p.h, v, { board, goofy: !!who?.goofy });
  rider.visible = !!who; scene.add(deck, rider);
  const K = { b, deck, rider, who, s, side, v, sway: 0, slide: 0, still: false, want: { v, side, tuck: v > 9 ? 1 : 0 }, sign: '',
    get x() { return b.x; }, get z() { return b.z; }, get y() { return b.alt; },
    // Set down somewhere else along the road, at once.
    set(at, off = K.side, fast = K.v) { K.s = at; K.side = off; K.v = fast; Object.assign(K.want, { v: fast, side: off }); K.step(1e-4); },
    step(dt) {
      const W = K.want, was = K.side, foot = b.foot;
      if (K.still) { b.vx = b.vz = 0; } else {
        const push = W.v > K.v + 0.4 && K.v < 7;
        if (push && b.pushT <= 0 && who) b.pushT = PUSH; else b.pushT = Math.max(0, b.pushT - dt); b.pushAgain = push;
        K.v += clamp(W.v - K.v, -3.6 * dt, (K.v < 7 ? 2.2 : 3.4) * dt);
        K.s = Math.min(road.long, K.s + K.v * dt); K.side += clamp((W.side - K.side) * 0.9, -2.2, 2.2) * Math.min(dt, 0.1) * Math.min(1, K.v / 3);
      }
      const q = road.at(K.s, K.side), across = dt > 1e-3 ? (K.side - was) / dt : 0, way = q.h + Math.atan2(across, Math.max(3, K.v));
      K.sway += (clamp(K.v * K.v * q.k / 9.81 + (W.side - K.side) * 0.06 * Math.min(1, K.v / 6), -0.7, 0.7) - K.sway) * Math.min(1, dt * 5);
      const g = K.sway * 9.81;
      Object.assign(b, { x: q.x, z: q.z, y: 0, alt: world.height(q.x, q.z), chi: way, h: way + K.slide, vx: Math.sin(way) * K.v, vz: Math.cos(way) * K.v, ax: Math.cos(q.h) * g, az: -Math.sin(q.h) * g, lean: K.sway * 0.42, out: Math.abs(K.slide) > 0.06,
        glove: clamp((Math.abs(K.slide) - 0.2) * 2, 0, 1) * (W.glove ?? 0), sign: K.sign });
      b.tuck += clamp((K.sign || K.v < 6 ? 0 : W.tuck) - b.tuck, -3 * dt, 2.4 * dt); b.foot = foot + clamp((K.v < 0.4 || W.foot ? 1 : 0) - foot, -5 * dt, 5 * dt);
      ground.at(b.x, b.z, b); K.out = poseAll(rider, deck, b, ground, dt);
    },
    // Put exactly so, for a film of somebody: what a board of the physics has (x, z, alt, h, chi, vx, vz, tuck, lean, fall, glove, foot, out).
    pose(q, dt) { const w = [b.vx, b.vz]; Object.assign(b, { y: 0, pushT: 0, sign: '', ...q }); if (dt > 1e-3) { b.ax += ((b.vx - w[0]) / dt - b.ax) * Math.min(1, dt * 6); b.az += ((b.vz - w[1]) / dt - b.az) * Math.min(1, dt * 6); } ground.at(b.x, b.z, b); K.out = poseAll(rider, deck, b, ground, dt); },
    show(on) { deck.visible = on; rider.visible = on && !!who; },
    away() { deck.removeFromParent(); rider.removeFromParent(); },
    speed: () => speed(b),
  };
  K.step(1e-4);
  return K;
}
// A board stood on its tail beside somebody, or lying: only the board.
export const plank = (kind = 'downhill') => { const g = new THREE.Group(), d = buildBoard(kind); g.add(d); return g; };
