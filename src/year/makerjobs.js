// The five makers in Story mode, one on each island: each has one small thing to do, and gives you their pieces of a groupset there is no other way to get (Many Hands, handparts.js); the saddle comes when all five are done.
// sides.js runs them and hands each what it has itself (H); every word is in makerwords.js. None of it needs a place of its own: whoever you missed is on Little Ringham at the very end (sidelist.js, `came`), and asks the same there.
import { solid, B, C } from '../second/solid.js';
import { SPOTS, TRADE } from '../trade.js';
import { MAKERS5, give, fit as putOn, canFit, handsDone, clearWay } from './hands.js';
import { tuneFor } from '../tune.js';
import * as world from '../world.js';
import { LAST, HANDS_SAID } from './makerwords.js';

const { height } = world, onBike = D => D.me() === D.b, there = F => ({ x: F.want.x, z: F.want.z }), keeper = id => Object.values(SPOTS).flat().find(p => p.id === id).keep;
const LOOKS = {
  hobday: { kit: { head: 'mill-cap', top: 'wool-sweater', bottoms: 'cords', socks: 'darn-tough', shoes: 'boots' }, look: { skin: 3, hair: 'short', hairColor: 'grey', beard: 'moustache', height: 167 } },
  rae: keeper('dottie'), al: keeper('whetstone'), bertil: keeper('apiary'), osamu: keeper('kitamori'),
};
const noClicks = state => tuneFor(state.build).byFeel > 0;      // (not the part's `friction`: many that click can be switched to it)
const SHED = { rae: 'dottie', bertil: 'apiary', osamu: 'kitamori' };
const fit = (D, who) => { putOn(D.state, who); D.host.refit(); D.host.save?.(); };

function* begin(D, q, W, H) {
  const F = H.who(W.take.split(' ').at(-1), q.at, {}, LOOKS[q.id]), P = TRADE.find(p => p.id === SHED[q.id]); if (P && !q.came) { P.out = true; D.S.later(() => { P.out = false; }); }      // the keeper of the shed is out in front of it
  yield* H.meet(q, W, F, q.came ? W.came ?? W.ask : W.ask); return F;
}
// What they made is yours; if it was the last of the five, so is the saddle. on: it is on the bike already.
function* finish(D, q, W, H, F, on) {
  const { S, state, sound } = D; give(state, q.id); if (on) fit(D, q.id); yield* H.chat(F, W.done); yield* H.finish(q, W);
  if (handsDone(state) === MAKERS5.length && !state.hands) { state.hands = 1; give(state, 'last'); yield* H.chat(F, LAST(F.name)); sound.pickup?.(); H.keep(); S.say(HANDS_SAID.all, 5); yield* S.wait(3); }
}
// Ever after: it can be put on your bike there and then, if it isn't; else they've something to say.
function* after(D, q, W, H, F) {
  const { S, state, sound } = D; for (;;) {
    const sets = [q.id, ...state.hands ? ['last'] : []].filter(k => canFit(state, k));
    if (sets.length) { yield* D.taken(H.spot(F), HANDS_SAID.fit, 3.4); yield* S.cut(() => { for (const k of sets) fit(D, k); sound.clank?.(); }, 0.6); yield* S.wait(1); }
    else { yield* D.taken(H.spot(F), W.take, 3.4); yield* H.chat(F, W.after); }
  }
}

// ---- A clock in pieces, and nothing to count a minute with but you. ----
export function* hobday(D, q, W, H) {
  const { S, sound } = D, { s, aim, chat, far, stand, spot } = H, [x, z, a] = q.at, bench = [x + Math.cos(a) * 1.1, z - Math.sin(a) * 1.1];
  stand(solid([[B(0.7, 0.45, 0.5), 0x8a6640, 0, 0.225, 0], [C(0.17, 0.17, 0.05, 24).rotateX(Math.PI / 2 - 0.35), 0xf4ecd6, 0, 0.6, -0.05], [C(0.19, 0.19, 0.04, 24).rotateX(Math.PI / 2 - 0.35), 0x3a5a52, 0, 0.6, -0.075], ...Array.from({ length: 7 }, (_, i) => [C(0.03 + 0.008 * (i % 3), 0.03 + 0.008 * (i % 3), 0.012, 10), 0xb5924f, -0.28 + i * 0.09, 0.457, 0.14 + 0.05 * (i % 2)])]), ...bench, a);
  const F = yield* begin(D, q, W, H); let tries = 0;
  while (!s.done) {
    aim(q, W.goal, there(F)); S.say(tries ? W.again : W.go, 2.4); let t = 0, tick = 0, away = false, back = false;      // (the first ten seconds are ticked for you)
    const off = D.offer(() => away && t > 15 ? spot(F)() : null, W.back, () => { back = true; }, 5); while (!back && t < 240) { const dt = yield; t += dt; if (far(x, z) > 18) away = true; if (t < 10 && Math.floor(t) > tick) { tick = Math.floor(t); sound.tock?.(0.35); } } off(); tries++;
    const n = Math.round(t), out = Math.abs(t - 60); if (out <= 7) { yield* chat(F, [W.right(n)]); } else if (tries > 2) { yield* chat(F, [W.near(n)]); } else { yield* chat(F, [t < 60 ? W.early(n) : W.late(n)]); continue; }
    for (let i = 0; i < 4; i++) { sound.tock?.(0.6); yield* S.wait(0.5); } yield* finish(D, q, W, H, F, noClicks(D.state));      // (straight on, if yours had no clicks to lose)
  }
  yield* after(D, q, W, H, F);
}

// ---- Brakes, and a yellow line. The line is across the nearest trail, a little way along. ----
function lineBy(x, z) {
  const [, p, i] = world.nearestPath(x, z), P = p.pts; let best = null;      // (pts is flat: x, z, x, z)
  for (let j = 2; j + 3 < P.length; j += 2) {
    const a = P[j], b = P[j + 1], d = Math.hypot(a - x, b - z); if (d < 9 || d > 40) continue;
    const u = P[j + 2] - P[j - 2], v = P[j + 3] - P[j - 1], n = Math.hypot(u, v) || 1, slope = Math.abs(height(P[j + 2], P[j + 3]) - height(P[j - 2], P[j - 1])) / n, k = Math.abs(d - 18) / 10 + slope * 12; if (!best || k < best.k) best = { k, x: a, z: b, u: u / n, v: v / n, w: world.halfAt(p, j) };
  }
  return best ?? { x: P[i], z: P[i + 1], u: 0, v: 1, w: 1.5 };
}
export function* rae(D, q, W, H) {
  const { S, sound } = D, { s, aim, far, stand } = H, L = lineBy(q.at[0], q.at[1]), F = yield* begin(D, q, W, H); let tries = 0;
  if (!s.done) {
    yield* S.cut(() => { give(D.state, 'rae'); fit(D, 'rae'); sound.clank?.(); }, 0.6);
    const n = 9, line = Array.from({ length: n }, (_, i) => { const c = (i / (n - 1) - 0.5) * 2 * (L.w + 0.2), x = L.x - L.v * c, z = L.z + L.u * c, g = solid([[B(2 * (L.w + 0.2) / n + 0.02, 0.016, 0.34), 0xffd23f, 0, 0.03, 0]]); return stand(g, x, z, Math.atan2(L.u, L.v)); });
    while (!s.done) {
      aim(q, W.goal, { x: L.x, z: L.z }); let top = 0, from = 0; const b = D.b, along = () => (b.x - L.x) * L.u + (b.z - L.z) * L.v;
      while (!s.done) {
        yield; const v = Math.hypot(b.vx, b.vz), d = far(L.x, L.z), k = along(); if (!onBike(D) || d > 34) { top = 0; from = 0; continue; } if (v > top) { top = v; from = Math.sign(k); } if (v > 0.35 || d > 13 || top < 1.5) continue;
        const over = k * -from, side = Math.abs((b.x - L.x) * -L.v + (b.z - L.z) * L.u) < L.w + 2, was = top; top = 0; if (was < 4.6) { S.say(W.slow, 2); yield* S.wait(1.5); break; } tries++;
        const nose = over + 0.52, ok = side && Math.abs(nose) < 0.95; if (ok || tries > 2 && Math.abs(nose) < 6) { if (!ok) yield* H.chat(F, [W.near]); H.chime(784); F.do?.('clap'); yield* finish(D, q, W, H, F, true); line.forEach(g => S.drop(g)); break; } S.say(nose < 0 ? W.short : W.long, 2.4); yield* S.wait(1.5); break;
      }
    }
  }
  yield* after(D, q, W, H, F);
}

// ---- Al says their crank won't bend, and holds on to the back of your bike while you try. ----
const TOW = { far: 12.2, rope: 2.4, limp: 1.5 };      // meters to pull Al (40 ft); the rope; seconds stood still and you have to begin again (all guesses)
const pace = m => m < 4 ? 1.7 : m < 7 ? 1 : 2.6;      // the most the rope lets you do, m/s: Al leans, digs both heels in, and then the heels go
export function* al(D, q, W, H) {
  const { S, sound, input, V } = D, { s, aim, chat, stand, spot } = H, [x, z, a] = q.at; if (s.dirt !== undefined) { delete s.dirt; if (!s.done) s.told = 0; }      // (Al used to want your bike filthy: a save with that under way is asked this instead)
  stand(solid([[B(1.5, 0.05, 0.6), 0xf0ece0, 0, 0.78, 0], ...[-1, 1].flatMap(i => [-1, 1].map(j => [B(0.05, 0.76, 0.05), 0x8a6640, i * 0.68, 0.38, j * 0.24])), ...[-0.5, -0.15, 0.2, 0.52].map((u, i) => [C(0.08 - 0.008 * i, 0.08 - 0.008 * i, 0.012, 22), 0xe6eaee, u, 0.815, 0.02 * (i % 2)]), [B(0.24, 0.02, 0.2), 0xffffff, 0, 0.815, -0.18]]), x + Math.sin(a) * 1, z + Math.cos(a) * 1, a);
  let asked = !s.told && !s.done; const F = yield* begin(D, q, W, H), b = D.b, home = [F.want.x, F.want.z, F.want.face]; let lean = 0; F.g.rotation.order = 'YXZ'; F.tick = () => { F.g.rotation.x = -lean; };
  while (!s.done) {
    aim(q, W.goal(0), there(F)); if (!asked) yield* D.taken(spot(F), W.tie, 3.4); asked = false;
    const way = clearWay(world, x, z, a); yield* S.cut(() => { give(D.state, 'al'); fit(D, 'al'); sound.clank?.(); [F.want.x, F.want.z] = home; F.want.face = way; D.place(x + Math.sin(way) * TOW.rope, z + Math.cos(way) * TOW.rope, way); }, 0.8);
    const rope = S.add(solid([[C(0.014, 0.014, 1, 6).rotateX(Math.PI / 2), 0xd9b45a, 0, 0, 0]])), p = V(0, 0, 0), h = V(0, 0, 0); F.want.hands = [[-0.08, 1.02, 0.48], [0.08, 1.02, 0.48]]; F.want.glide = true; F.see(null);
    const tied = () => { F.hand(0, h); p.set(b.x - Math.sin(b.heading) * 0.42, b.y + 0.82, b.z - Math.cos(b.heading) * 0.42); rope.position.copy(p).add(h).multiplyScalar(0.5); rope.scale.z = p.distanceTo(h); rope.lookAt(h); };
    S.say(W.go, 2.4); let m = 0, limp = 0, said = 0, step = -1, scrape = 0;
    while (onBike(D) && m < TOW.far) {
      const dt = yield, v = Math.hypot(b.vx, b.vz), top = pace(m); if (v > top) { b.vx *= top / v; b.vz *= top / v; } if (!b.pedalling) { const k = Math.exp(-3 * dt); b.vx *= k; b.vz *= k; } const go = Math.min(v, top); lean += ((go > 0.3 ? 0.42 : 0.12) - lean) * Math.min(1, dt * 5);
      const dx = b.x - F.want.x, dz = b.z - F.want.z, d = Math.hypot(dx, dz) || 1, on = Math.max(0, d - TOW.rope); F.want.x += dx / d * on; F.want.z += dz / d * on; F.want.face = Math.atan2(dx, dz); tied(); if (go > 0.3) { m += on; limp = 0; } else if (m > 0.4) limp += dt;
      if (go > 0.3 && (scrape -= dt) < 0) { scrape = 0.24; sound.tone({ noise: true, freq: 700 + 500 * go, len: 0.22, vol: 0.05 }); input.rumble?.(0.12, 0.05, 120); }
      if (limp > TOW.limp) { S.say(W.slack, 2.4); m = limp = said = 0; } else if (said < 1 && m > 4) { said = 1; S.say(W.dig, 1.8); } else if (said < 2 && m > 7.4) { said = 2; S.say(W.slide, 1.8); }
      const n = Math.min(40, Math.floor(m / TOW.far * 8) * 5); if (n !== step) { step = n; aim(q, W.goal(n), null); }
    }
    S.drop(rope); F.want.hands = null; F.want.glide = false; lean = 0;
    if (m >= TOW.far) { F.want.sit = 'out'; sound.land?.(0.5); H.chime(1175); yield* S.wait(0.4); const f = F.want.face; yield* S.cut(() => { D.place(F.want.x + Math.sin(f) * 2.7 + Math.cos(f) * 1.5, F.want.z + Math.cos(f) * 2.7 - Math.sin(f) * 1.5, f + Math.PI);      /* round in front of Al, and not in the way of the view */ }, 0.6); yield* finish(D, q, W, H, F, true); F.want.sit = 0; yield* S.wait(0.8); }
    yield* F.walk(home[0], home[1], 1.5); F.want.face = home[2];
  }
  yield* after(D, q, W, H, F);
}

// ---- Bertil hears what is wrong with yours as you coast by, and you ride off on one of his. ----
const LISTEN = 2.2;      // seconds of coasting he needs
export function* bertil(D, q, W, H) {
  const { S, sound, state } = D, { s, aim, chat, far } = H, F = yield* begin(D, q, W, H);
  // Past him with your legs still. sing: what your back wheel sounds like meanwhile.
  const coast = function* (goal, sing) {
    aim(q, goal, there(F)); let t = 0, beat = 0, told = 0;
    while (t < LISTEN) {
      const dt = Math.min(0.05, yield), b = D.b, v = Math.hypot(b.vx, b.vz); told -= dt; if (!onBike(D) || far(q.at[0], q.at[1]) > 26 || v < 1.6) { t = 0; continue; }
      if (b.pedalling) { if (t > 0.7 && told < 0) { S.say(W.pedal, 1.8); told = 6; } t = 0; continue; } if (t === 0 && told < 0) { S.say(W.near, 1.4); told = 6; } t += dt; if ((beat -= dt) < 0) beat = sing(v, t / LISTEN);
    }
  };
  if (!s.done) {
    yield* coast(W.goal, () => { sound.tone({ type: 'triangle', freq: 1500, to: 1150, len: 0.09, vol: 0.05 }); return 0.34; }); yield* chat(F, W.sand);
    yield* S.cut(() => { give(state, 'bertil'); fit(D, 'bertil'); const a = q.at[2] + Math.PI / 2; D.place(q.at[0] + Math.sin(q.at[2]) * 2.4 - Math.sin(a) * 9, q.at[1] + Math.cos(q.at[2]) * 2.4 - Math.cos(a) * 9, a); }, 0.9); S.say(W.fitted, 2.6); yield* S.wait(1.2);
    yield* coast(W.again, (v, k) => { for (const f of [196, 294]) sound.tone({ type: 'sine', freq: f * (1 + 0.12 * k), len: 0.5, vol: 0.05 }); return 0.22; }); H.chime(588); yield* finish(D, q, W, H, F, true);
  }
  yield* after(D, q, W, H, F);
}

// ---- Osamu would like to hear your gears. ----
export function* osamu(D, q, W, H) {
  const { S, sound } = D, { s, aim, far } = H, F = yield* begin(D, q, W, H);
  if (!s.done) {
    const b = D.b, cogs = b.tune?.cogs?.length ?? 1, need = Math.min(5, cogs), seen = new Set(); let t = 0, was = -1, i = 0; aim(q, W.goal(1, need), there(F));
    while (seen.size < need && !(need < 2 && t > 8)) { const dt = yield; if (!onBike(D) || far(q.at[0], q.at[1]) > 55 || Math.hypot(b.vx, b.vz) < 1.2) continue; t += dt; if (b.cog === was || b.shifting) continue; was = b.cog; if (seen.has(was)) continue; seen.add(was); aim(q, W.goal(seen.size, need), there(F)); if (seen.size > 1) { sound.tone({ type: 'sine', freq: 392 * 2 ** (seen.size / 6), len: 0.5, vol: 0.06 }); S.say(W.hear[Math.min(i++, W.hear.length - 1)], 1.4); } }
    yield* S.wait(1.4); aim(q, W.name, there(F)); yield* D.taken(H.spot(F), W.take, 5); yield* S.cut(() => { give(D.state, 'osamu'); fit(D, 'osamu'); sound.clank?.(); }, 0.8); yield* finish(D, q, W, H, F, true);
  }
  yield* after(D, q, W, H, F);
}
