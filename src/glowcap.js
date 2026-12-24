// The glowcap: a mushroom that slows the kendama down and colours the sky (Finn, 2026-12-24: "a mushroom that you eat in the game that
// makes Kendama go slow motion ... give some visuals in the sky for a little bit ... some warping of the screen, some diffeomorphisms in the
// middle ... just kind of an Easter egg"; the spliff "the same thing ... just like to a very slight extent"). Made up: it is no real
// species, so nobody learns to pick one here. Rules only, no rendering, so check.mjs can run them; glowcapView.js draws all of it.
//   state.trip          seconds left of it, real ones, on the bike or off (the rider's save)
//   state.glowcapAt     the restock this map's clump was last picked in

export const TRIP = { lasts: 180, most: 360, rise: 14, fade: 40 };   // seconds: a whole one, the most at once, coming on, going off. All guesses
export const SPLIFF = 0.16;                               // how much of the bending being high gives: hardly there
export const CLUMP = 3;                                   // caps in a clump, once a restock (weed's: 4 km ridden)
export const restock = state => Math.floor((state.odo || 0) / 4000);

const clamp = v => Math.max(0, Math.min(1, v)), smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };

// How strong it is now, eased, so it comes on and goes off slowly whatever was eaten: step it once a frame with real seconds.
export function createTrip() {
  const T = {
    cap: 0, weed: 0, t: 0, slow: 1,                       // the mushroom's strength and the smoke's, 0 to 1; its clock; the kendama's pace
    step(state, dt) {
      state.trip = Math.max(0, (state.trip || 0) - dt);
      const cap = clamp(state.trip / TRIP.fade), weed = clamp((state.high || 0) / 240);
      T.cap += Math.max(-dt / TRIP.fade, Math.min(dt / TRIP.rise, cap - T.cap));
      T.weed += Math.max(-dt / TRIP.fade, Math.min(dt / TRIP.rise, weed - T.weed));
      if (T.cap || T.weed) T.t += dt; else T.t = 0;
    },
    get bend() { return Math.max(smooth(T.cap), SPLIFF * smooth(T.weed)); },
    get sky() { return Math.max(smooth(T.cap), 0.2 * smooth(T.weed)); },
    // The kendama's pace, 1 as ever. What flies hangs in the air; in the hand it is nearly as quick as always, so nothing feels stuck.
    pace(dt, flying) {
      const c = smooth(T.cap), w = smooth(T.weed), goal = 1 - Math.max((flying ? 0.6 : 0.15) * c, flying ? 0.08 * w : 0);
      T.slow += (goal - T.slow) * Math.min(1, 9 * dt);
      return T.slow;
    },
  };
  return T;
}

// The bending of the picture, a point at a time: u, v (0 to 1) of the screen to where the picture is read from. It is a diffeomorphism of the
// screen onto itself: smooth, never folding over (check.mjs takes its Jacobian all over) and still at the edges. Two parts: a slow swirl
// and swell in the middle, and a breathing tied to the way each point looks (`look`: the direction out in the world), so that it is the trees that
// bend and they go on bending as you turn, not a wobbly pane in front of them. glowcapView.js has the same in GLSL (`WARP`): keep the two alike.
export const BEND = { swirl: 0.13, swell: 0.07, breathe: 0.011 };
export function warp(u, v, t, k, aspect, look) {
  let x = (u - 0.5) * aspect, y = v - 0.5;
  const [dx, dy, dz] = look(u, v), edge = smooth(Math.min(u, 1 - u) / 0.14) * smooth(Math.min(v, 1 - v) / 0.14), A = k * BEND.breathe * edge;
  const ox = A * (Math.sin(dy * 11 + dx * 5 - dz * 4 + t * 0.7) + 0.6 * Math.sin(dx * 13 + dy * 6 + dz * 9 - t * 0.45));
  const oy = A * (Math.sin(dx * 9 - dz * 10 + t * 0.55) + 0.6 * Math.sin(dz * 14 + dx * 8 - dy * 7 + t * 0.38));
  const b = smooth(1 - Math.hypot(x, y) / (0.5 * Math.min(aspect, 1))), a = k * BEND.swirl * Math.sin(t * 0.31) * b, s = 1 + k * BEND.swell * Math.sin(t * 0.47) * b;
  const c = Math.cos(a) * s, n = Math.sin(a) * s;
  [x, y] = [x * c - y * n + ox, x * n + y * c + oy];
  return [x / aspect + 0.5, y + 0.5];
}

// Where this map's clump grows: { x, z, near } or null. Deep in the woods, dry and fairly level, 9 to 26 m off a trail, with the most trees round it. Worked
// out on the finished land with dice of its own and laid on nothing, so nothing else can move for it. at: a trail to be by. ring: [x, z, nearest, farthest], round a spot.
// On Homespoke it is just outside the fairy ring (fairyring.js: 2.3 m across its half), whose middle is for sitting in.
export const BESIDE = { homespoke: { ring: [-546, -281, 3.4, 4.8] }, fourwinds: { at: 'Lantern Wood' } };
export function findGlowcap(world, { at = null, ring = null } = {}) {
  let s = 90210;
  const dice = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const { HALF, TREES } = world, squares = new Map(), S = 12, key = (x, z) => Math.floor(x / S) + ',' + Math.floor(z / S);
  for (const t of TREES) { const k = key(t[0], t[1]); squares.set(k, (squares.get(k) ?? 0) + 1); }
  const line = at && world.PATHS.find(p => p.name === at)?.pts, wet = (x, z) => /water|ice|road|gravel|dirt/.test(world.surfaceAt(x, z));
  for (const woods of [true, false]) {                    // an island with no woods to speak of: anywhere quiet will do
    let best = null;
    for (let i = 0; i < 1600; i++) {
      let x = (dice() * 2 - 1) * (HALF - 60), z = (dice() * 2 - 1) * (HALF - 60);
      if (line) { const j = 2 * Math.floor(dice() * line.length / 2); x = line[j] + (dice() * 2 - 1) * 26; z = line[j + 1] + (dice() * 2 - 1) * 26; }
      if (ring) { const a = dice() * 6.2832, r = ring[2] + dice() * (ring[3] - ring[2]); x = ring[0] + Math.sin(a) * r; z = ring[1] + Math.cos(a) * r; }
      if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 50 || (woods && !world.woodsAt(x, z)) || wet(x, z) || world.blocked(x, z, 0)) continue;
      const [gap, p] = world.nearestPath(x, z), off = gap - (p?.half ?? 0);
      if (off < 9 || off > 26) continue;
      const h = world.height(x, z); let tilt = 0;
      for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) tilt = Math.max(tilt, Math.abs(world.height(x + a, z + b) - h), wet(x + a, z + b) ? 9 : 0);
      if (tilt > 0.8) continue;
      let deep = 0; for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) deep += squares.get(key(x + a, z + b)) ?? 0;
      const score = Math.min(deep, 30) - tilt * 6 + dice() * 4;
      if (!best || score > best.score) best = { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, score, near: p?.name || world.nearestPath(x, z, q => !!q.name)[1]?.name };
    }
    if (best) return best;
  }
  return null;
}
