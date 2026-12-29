// What you mended, going again: five or six seconds of the thing itself, played the moment it is done and before the scene with somebody in it (Finn, 2026-12-26:
// "when you fix something, nice little video of it running or being fixed after"). Close to, and then from farther off; no words, and any button skips it.
// One line an order, by map: every order with a scene in moments.js has one (check.mjs asks). cutscene.js plays them as `run.<order>`; docs/moments.md says how to write one.
import * as world from './world.js';
import { RAIL } from './railway.js';
import { machine } from './machines.js';
import { CHAPTER, smalls } from './repairs.js';
import { near, seen, sight, who } from './longway.js';
import { PUMP, POST as BELL } from './brazepeak.js';
import { VAT, HATS } from './spindlecreek.js';
import { POST as TIDE, LIP } from './pinchflats.js';
import { LOOM, ROBOT, DAM, PAN } from './clearanceville.js';
import { SIGN, SCOPE, HUSH } from './paradisekey.js';
import { POST as POST28, BOLLARD, BERTH } from './fellskey.js';
import { TREE } from './tallstem.js';
import { inRing } from './lochring.js';

const PI = Math.PI, DUSK = 18.75;                       // the sun's hour (18 at sunset) for what is only seen lit
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// From scenes.js: ground, clear, by, seat, dial, railAt, old (its own scenes for this map).
export function running({ ground, clear, by, seat: clearSeat, dial, railAt, old, map }) {
  // The top of the water where there is some, else the ground: the camera is not put under it.
  const top = (x, z) => { const w = world.WATERS[world.waterAt(x, z)]; return Math.max(ground(x, z), w ? w.y : -Infinity); };
  // Nothing in the way that clearSeat does not know of: a tree's crown (it looks at trunks only), or you, stood in front of what you mended.
  let you = null;
  const open = (a, b, close, wide = 0.9, room = 1.4) => {
    const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz) || 1, end = Math.max(0, 1 - close / len);
    const off = (x, z, from, to) => { const k = Math.max(from, Math.min(to, ((x - a[0]) * dx + (z - a[2]) * dz) / len ** 2)); return Math.hypot(a[0] + dx * k - x, a[2] + dz * k - z); };
    return (!you || off(you.x, you.z, 0, 1) > room) && !world.TREES.some(([x, z, size]) => Math.abs(x - a[0]) < len + 6 && Math.abs(z - a[2]) < len + 6 && off(x, z, -0.1, end) < wide * (1 + size));
  };
  const seat = (look, r, up, yaw, close = 1.6) => {
    for (const [wide, room] of [[0.9, 1.4], [0.9, 0.5], [0.45, 0.5]]) for (const k of [1, 0.82, 0.64, 0.5]) for (let i = 0; i < 24; i++) {
      const a = yaw + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.26, x = look[0] + Math.sin(a) * r * k, z = look[2] + Math.cos(a) * r * k, q = [x, Math.max(top(x, z) + 0.8, ground(look[0], look[2]) + up), z];
      if ([0, -0.04, -0.08, 0.06, 0.12].every(d => clear(lerp(q, look, d), look, close)) && open(q, look, close, wide, room)) return q;   // and from where it drifts to
    }
    const q = clearSeat(look, r, up, yaw, close); q[1] = Math.max(q[1], top(q[0], q[2]) + 0.8); return q;
  };
  const over = (x, z, up) => [x, ground(x, z) + up, z], facing = q => ({ x: q.x, z: q.z, yaw: q.a ?? q.yaw ?? 0 });
  // A sound every so many seconds of a shot.
  const beat = (every, sound, first = 0.2) => S => { let n = 0; return t => { if (t >= first + n * every) { n++; sound(S, n); } }; };

  // One look at a thing: [r, up, yaw] is how far off, how high over the ground at it, and which way round it the camera is. It drifts in, or (`out`) away.
  const view = (look, [r, up, yaw], { s = 2.9, close = 1.6, fov = 46, out = false, lookTo } = {}) => {
    const a = seat(look, r, up, yaw, close), b = lerp(a, look, out ? -0.08 : 0.12); b[1] = Math.max(a[1] + (out ? r * 0.05 : -0.05), top(b[0], b[2]) + 0.7);
    return { s, from: a, to: b, look, lookTo, near: close, fov };
  };
  // Close, then farther off. `noise(S)` gives a function called with the seconds gone; `tick(S, t)`: whatever else is to move. `lit`: it wants the dark.
  const thing = (look, a, b, { noise, start, tick, lit, close, far = close, fov, look2 = look, s, s2 = 3.1 } = {}) => S => {
    const n = noise?.(S), shots = [view(look, a, { close, fov, s }), view(look2, b, { close: far, out: true, fov: 50, s: s2 })];
    shots[0].start = () => start?.(S); let gone = 0;
    for (const q of shots) { const t0 = gone; gone += q.s; q.frame = t => { n?.(t0 + t); tick?.(S, t0 + t); }; }
    return { sun: lit ? DUSK : S.night ? 17.4 : undefined, shots };
  };
  const lift = name => world.LIFTS.find(q => q.name === name);
  // A lift: the wheel at its foot, or (`end`) a chair coming in at its top, and then along the line with the chairs.
  const foot = name => {
    const l = lift(name), [ax, az] = l.from, [bx, bz] = l.to, len = Math.hypot(bx - ax, bz - az), u = [(bx - ax) / len, (bz - az) / len], low = over(ax + u[0] * 6, az + u[1] * 6, 2.8), a = Math.atan2(-u[0], -u[1]);
    const from = seat(low, 12, 2.6, a - 1.5, 3); return { s: 2.9, from, to: lerp(from, low, 0.1), look: low, near: 3, fov: 50 };
  };
  const up = name => {   // in the swath the line is cut through the woods, beside the chairs and going with them
    const l = lift(name), [ax, az] = l.from, [bx, bz] = l.to, len = Math.hypot(bx - ax, bz - az), u = [(bx - ax) / len, (bz - az) / len], h = l.kind === 'gondola' ? 7 : 4.5;
    const at = (d, side, up) => over(ax + u[0] * d - u[1] * side, az + u[1] * d + u[0] * side, up), all = [0.35, 0.25, 0.45, 0.55, 0.15, 0.65, 0.75].flatMap(k => [4.2, -4.2].map(side => [Math.min(len * k, k * 260), side]));
    const [d, side] = all.find(([d, side]) => open(at(d, side, h), at(d + 26, 0, h), 0)) ?? all[0];
    return { s: 3.4, from: at(d, side, h + 0.6), to: at(d + 7, side, h + 0.9), look: at(d + 24, -side / 8, h), lookTo: at(d + 34, -side / 8, h), near: 12, fov: 56 };
  };
  const runs = (names, more = {}) => S => {
    const low = foot(names[0]), high = names[1] ? foot(names[1]) : up(names[0]), rattle = beat(1.1, S => S.sound('chains'))(S); low.start = () => S.sound('clank'); low.frame = rattle; high.frame = t => rattle(low.s + t);
    return { sun: more.lit ? 18.95 : S.night ? 17.4 : undefined, shots: [low, high] };
  };
  // The older cutscene of the same thing, or some of its shots: nothing said, nobody in it (`folk`: with them), the last title off it.
  const again = (id, which, { folk = false, s } = {}) => S => {
    const nobody = new Proxy({}, { get: () => () => {} , set: () => true });
    const def = old[id]?.(folk ? S : { ...S, person: () => nobody, prop: (kind, ...a) => kind === 'cat' ? S.prop(kind, ...a) : nobody });
    return def && { sun: def.sun ?? (S.night ? 17.4 : undefined), shots: which.map((n, i) => ({ ...def.shots[n], say: undefined, title: undefined, sub: undefined, s: s?.[i] ?? def.shots[n].s })) };
  };
  const then = (...all) => S => { const defs = all.map(f => f(S)); return defs.every(Boolean) ? { sun: defs.find(d => d.sun)?.sun, shots: defs.flatMap(d => d.shots) } : null; };
  const only = (f, n) => S => { const d = f(S); return d && { ...d, shots: [d.shots[n]] }; };
  // A train of a line, going past (x, z).
  const train = (name, x, z, [side, high, ahead] = [13, 3, 8]) => S => {
    const l = RAIL.lines.find(q => q.name === name); if (!l) return null;
    let s0 = 0, best = Infinity; for (let s = 0; s < l.len; s += 4) { const p = railAt(l, s), d = Math.hypot(p.x - x, p.z - z); if (d < best) { best = d; s0 = s; } }
    s0 = Math.max(40, Math.min(l.len - 40, s0));
    const p = railAt(l, s0), a = p.heading + PI / 2, look = [p.x, p.y + 1.4, p.z], from = seat(look, side, high, a + 0.3, 5), end = railAt(l, s0 + ahead);
    from[1] = Math.max(from[1], p.y + 2.4);
    return { sun: S.night ? 17.4 : undefined, shots: [{ s: 5.2, from, look: [railAt(l, s0 - 10).x, p.y + 1.2, railAt(l, s0 - 10).z], lookTo: [end.x, end.y + 1.2, end.z], near: 7, fov: 54, start: () => S.sound('bell', 620), frame: t => S.rail({ name, s: s0 - 26 + t * 9, dir: 1 }) }] };
  };
  // The clock's face i, going again since a piece of it was sent there.
  const face = i => S => { const d = again(['rack', 'rope', 'mesa', 'light'][i], [0])(S); return d && { shots: [d.shots[0]] }; };
  const kit = (S, kind, else_) => S.kits?.find(q => q.kind === kind) ?? { ...else_, a: else_.a ?? 0 };
  const splash = S => S.sound('splash'), clank = S => S.sound('clank');

  const ISLANDS = {
    tutorial: () => ({
      shed: again('shed', [0], { s: [5.2] }),
      stand: S => { const q = world.REPAIRS.stand, look = by(q, 0, 0, 1.0); return thing(look, [2.7, 1.5, q.yaw + 0.5], [5.4, 1.9, q.yaw + 0.9], { start: clank, close: 0.8 })(S); },
      lamps: again('lamps', [0, 1], { s: [3.4, 3.2] }),
      signs: again('signs', [0], { s: [5.2] }),
      bridge: again('bridge', [1], { folk: true, s: [5.2] }),
      lift: again('lift', [0, 1], { s: [4.2, 3] }),
      phone: again('phone', [0, 1], { s: [3, 2.6] }),
    }),
    wheelhouse: () => ({
      gondola: S => ({ shots: [only(runs(['Lake Gondola']), 0)(S).shots[0], ...again('gondola', [1], { s: [4] })(S).shots] }),
      spring: S => { const q = CHAPTER.room(), look = by(q, 0, 0, 1.6); return thing(look, [4.4, 1.7, q.yaw + 0.2], [6.5, 2.4, q.yaw + 0.35], { start: S => S.sound('whoosh'), noise: beat(1.5, S => S.sound('pumpStroke')), close: 1.4 })(S); },
      mill: S => { const m = facing(seen('River Mill')), look = by(m, 0, 2, 8.5); return { ...then(again('mill', [0], { s: [3.4] }), only(thing(look, [20, 4, m.yaw], [25, 4, m.yaw + 0.6], { close: 7 }), 1))(S) }; },
      meadow: runs(['Meadow Chair']), north: runs(['North Gondola']), maple: runs(['Maple Chair']), summit: runs(['Summit Chair']), sides: runs(['West Chair', 'East Chair']), lantern: runs(['Lantern Chair'], { lit: true }),
      canal: again('canal', [0], { s: [5.2] }),
      swing: again('swing', [0, 1], { s: [3, 3.4] }),
      works: again('works', [0], { s: [5.2] }),
      farm: S => { const m = machine('weed-farm'), [x, z] = m.spots.pump.at, look = over(x, z, 0.9), a = Math.atan2(x - m.x, z - m.z); return thing(look, [4, 1.7, a], [7, 2.4, a + 0.5], { noise: beat(1.1, S => S.sound('pumpStroke')), close: 1.4 })(S); },
      metro: again('metro', [0], { folk: true, s: [5.4] }),
      light: again('light', [0, 2], { s: [3, 3.6] }),
    }),
    highland: () => {
      const wheel = over(-437.1, 40, 2.3), turn = beat(1.45, (S, n) => { S.sound(n % 2 ? 'splash' : 'creak'); });
      return {
        wheel: thing(wheel, [8, 2, 1.15], [15, 3.4, 0.55], { noise: turn, close: 3 }),
        stove: S => {
          const b = world.BOTHIES.find(q => q.n === 'Corrie Bothy'), h = world.BUILDINGS[b.house], look = over(h.x, h.z, h.h + 2.6), a = Math.atan2(b.door[0] - h.x, b.door[1] - h.z), puff = S.prop('smoke'); puff.at(h.x, ground(h.x, h.z) + h.h + 1.4, h.z); S.show.smoke = false;
          return thing(look, [12, 2.2, a + 0.5], [15, 3, a - 0.7], { start: S => S.sound('thunk'), tick: (S, t) => puff.rise(t - 0.3), close: 5, fov: 40 })(S);
        },
        stone: S => { const q = inRing(6.5), r = seen('Clach an Tursa'), a = Math.atan2(q.x - r.x, q.z - r.z), look = over(q.x, q.z, 1.3); return thing(look, [6.5, 1.6, a + 0.7], [17, 4.2, a + 0.2], { start: S => S.sound('stone'), look2: over(r.x, r.z, 1.4), close: 1.8, far: 7 })(S); },
        bus: S => {   // it comes from 60 m back along the road, the once (longwayMesh.js), and pulls up
          const q = seen('Bus Shelter'), [, road, o] = world.nearestPath(q.x, q.z), P = road.pts, k = Math.min(o, P.length - 4) & ~1, h = Math.atan2(P[k + 2] - P[k], P[k + 3] - P[k + 1]), d = (q.x - P[k]) * Math.sin(h) + (q.z - P[k + 1]) * Math.cos(h);
          const x = P[k] + Math.sin(h) * d, z = P[k + 1] + Math.cos(h) * d, back = over(x - Math.sin(h) * 12, z - Math.cos(h) * 12, 1.4), a = Math.atan2(x - q.x, z - q.z);
          return thing(back, [19, 1.9, h + 0.18], [13, 2.6, a + 0.35], { look2: over((x + q.x) / 2, (z + q.z) / 2, 1.3), close: 8, far: 4, s: 3.6, s2: 4.4, noise: beat(3.9, (S, n) => S.sound(n > 1 ? 'thunk' : 'honk'), 1) })(S);
        },
      };
    },
    bridges: () => {
      const bridge = n => world.BRIDGES.find(b => b.name === n), out = (b, k, d, u) => { const [x, z] = k ? b.b : b.a, h = b.heading; return [x + Math.sin(h) * d, (k ? b.yb : b.ya) + u, z + Math.cos(h) * d]; };
      return {
        walk: S => { const b = bridge('Hartwell Bridge'), look = out(b, 1, 0.2, 2.9); return thing(look, [6.5, 2.2, b.heading + 0.15], [15, 3, b.heading - 0.45], { start: S => S.sound('snort'), close: 2.5 })(S); },
        roof: S => { const b = bridge('West Branch Bridge'), look = out(b, 0, 1, 3.2), mid = [(b.a[0] + b.b[0]) / 2, Math.max(b.ya, b.yb) + 2.5, (b.a[1] + b.b[1]) / 2]; return thing(look, [11, 2.6, b.heading + PI + 0.4], [30, 7, b.heading + PI / 2], { start: S => S.sound('axe'), noise: beat(0.7, (S, n) => n < 4 && S.sound('tock')), close: 3.5, look2: mid, far: 12 })(S); },
        reel: S => { const q = facing(seen('Moonlight Drive-In')), look = by(q, 0, -1.4, 3.9); return thing(look, [9, 2, q.yaw + 0.15], [15, 2.4, q.yaw - 0.3], { lit: true, noise: beat(0.35, S => S.sound('tick')), close: 3, s: 3.4 })(S); },
        line: S => { const q = smalls().find(q => q.id === 'phone').where(), y = q.yaw ?? q.stand?.[2] ?? 0, look = over(q.x, q.z, 1.45); return thing(look, [2.2, 1.55, y + 0.35], [7, 2.2, y - 0.4], { noise: beat(1.5, S => S.sound('bell', 1500)), close: 0.8 })(S); },
      };
    },
    redwood: () => ({
      radio: S => { const L = seen('King Ridge Lookout'), q = near('onair', () => sight('King Ridge Lookout', 4, 16)(), 1.6, 8)(), a = Math.atan2(q.x - L.x, q.z - L.z); return thing(over(q.x, q.z, 1.65), [2.8, 1.6, a + 0.8], [26, 4, a - 0.5], { start: S => S.sound('dial'), look2: over(L.x, L.z, 13), close: 0.8, far: 6 })(S); },
      first: S => {
        const of = n => { const w = world.WORKSHOPS.find(q => q.name === n), d = q => Math.hypot(q.x - w.x, q.z - w.z); return world.BUILDINGS.reduce((a, q) => d(q) < d(a) ? q : a); }, shop = of('Redwood Frame Works'), hook = [shop.x - shop.w / 2 - 0.1, ground(shop.x, shop.z) + 1.7, shop.z + 1.7], look = S.gift ?? hook;
        return thing(look, [2.6, 1.6, -PI / 2 + 0.3], [6.5, 2.2, -PI / 2 - 0.4], { start: S => S.sound('ding'), close: 0.8 })(S);
      },
      horn: S => { const T = seen('Punta Niebla Light'), a = 1.9, look = [T.x + Math.sin(a) * 2, ground(T.x, T.z) + 2.6, T.z + Math.cos(a) * 2]; return thing(look, [9, 1.8, a + 0.5], [30, 6, a - 0.35], { noise: beat(3.1, S => S.sound('horn', 0.9), 0.5), look2: over(T.x, T.z, 6), close: 3, far: 6 })(S); },
      vote: S => { const t = seen('The Chandelier Tree'), q = TREE(), a = Math.atan2(q.x - t.x, q.z - t.z) + 0.75; return thing(over(t.x, t.z, 2.7), [11.5, 1.9, a], [23, 4, a - 0.4], { start: S => S.sound('ding'), close: 6 })(S); },
    }),
    strade: () => ({
      cork: S => { const d = q => Math.hypot(q.x + 150, q.z + 151), b = world.BUILDINGS.reduce((a, q) => d(q) < d(a) ? q : a), look = over(b.x, b.z, b.h - 2); return thing(look, [17, 3, 2.4], [40, 9, 1.8], { noise: beat(1.6, S => S.sound('bell', 392)), close: 6 })(S); },
      red: S => { const q = seen('Fonte del Corso'); return thing(over(q.x, q.z, 1.5), [5.2, 1.9, q.a + 0.3], [11, 3.2, q.a - 0.4], { noise: beat(1.3, splash), close: 2.4 })(S); },
      eight: S => { const q = seen('Lo Spaventapasseri'); return thing(over(q.x, q.z, 1.3), [4.2, 1.5, q.a + 0.45], [10, 2.6, q.a - 0.5], { start: S => S.sound('song', 'raven', 0, 6), close: 1.2 })(S); },
      lunch: S => { const p = near('press', () => who('cipressi'), 2.5, 12)(), q = near('lunchtable', () => p, 3, 14)(); return thing(over(q.x, q.z, 0.85), [3.2, 1.7, 0.6], [8, 2.6, -0.2], { noise: beat(0.9, (S, n) => n < 5 && S.sound('ting', 1900 + n * 60, 0.03)), close: 1.6 })(S); },
    }),
    volcano: () => ({
      jukebox: S => { const L = seen('The Lava Lounge'), [x, , z] = by(facing(L), -2.75, 1.5), a = L.a + 0.25, TUNE = [0, 4, 7, 9, 7, 4, 5, 2, 0]; const d = thing(over(x, z, 0.9), [2.9, 1.4, a + 0.75], [7, 2.2, a + 0.5], { lit: true, noise: beat(0.42, (S, n) => S.sound('tone', { type: 'triangle', freq: 330 * 2 ** (TUNE[(n - 1) % 9] / 12), len: 0.34, vol: 0.045 }), 0.4), close: 1.5, s: 5.2 })(S); d.shots.pop(); return d; },
      grip: runs(['Ember Chair']),
      cinder: S => { const P = PUMP(), K = who('redcone'), a = Math.atan2(K.x - P.x, K.z - P.z) + 1.2, x = P.x + Math.sin(a) * 1.3, z = P.z + Math.cos(a) * 1.3; return thing(over(x, z, 0.7), [2.8, 1.5, a + 0.5], [6, 2.2, a - 0.4], { noise: beat(1.2, S => { S.sound('pumpStroke'); S.sound('splash'); }), close: 0.9 })(S); },
      bells: S => { const B = BELL(), q = seen('Steam Cove Spring'), a = Math.atan2(q.x - B.x, q.z - B.z), x = B.x + Math.sin(a) * 1.4, z = B.z + Math.cos(a) * 1.4; return thing(over(x, z, 2.2), [4.6, 1.6, a + PI + 0.4], [8, 2.4, a + PI - 0.3], { noise: beat(2.2, S => S.sound('bell', 760)), close: 1.2 })(S); },
    }),
    driftless: () => ({
      moo: S => { const q = seen('Bessie'); return thing(over(q.x, q.z, 3), [12, 2.4, q.a + 0.9], [17, 3.4, q.a + 1.5], { noise: beat(3.2, S => S.sound('tone', { type: 'sawtooth', freq: 156, to: 118, len: 1.3, vol: 0.06 }), 0.5), close: 5 })(S); },
      gust: S => { const q = seen('Hegg Windmill'), h = HATS(); return thing(over(q.x, q.z, 6), [16, 1.8, q.a + 0.4], [6, 1.9, 0.6], { noise: beat(1.4, (S, n) => S.sound(n % 2 ? 'creak' : 'splash')), look2: over(h.x, h.z, 0.4), close: 3, far: 2.4 })(S); },
      curds: S => { const [x, z] = VAT().mark, d = who('coonprairie'), a = Math.atan2(d.x - x, d.z - z); return thing(over(x, z, 0.95), [3.6, 2.2, a + 0.3], [6.5, 2.6, a + 0.9], { noise: beat(1.3, S => S.sound('ratchet')), close: 1.5 })(S); },
      bishop: S => { const q = seen('The Corn Bishop'); return thing(over(q.x, q.z, 1.7), [4.2, 1.7, q.a + 0.35], [7.5, 2.2, q.a - 0.4], { start: S => S.sound('song', 'raven', 0, 6), close: 1.2 })(S); },
    }),
    fattire: () => ({
      gauge: S => { const p = TIDE(), a = Math.atan2(-45 - p.x, 469 - p.z) + 0.5, x = p.x - Math.sin(a) * 1.1, z = p.z - Math.cos(a) * 1.1; return thing(over(x, z, 1.9), [4, 1.7, a + 0.2], [13, 3.4, a - 0.5], { start: splash, close: 1, tick: (S, t) => { const k = Math.max(0, Math.min(1, (t - 0.5) / 2.2)); S.tide(k * k * (3 - 2 * k)); S.show.tide = 1 - 0.85 * k * k * (3 - 2 * k); } })(S); },
      thaw: runs(['Glacier Chair']),
      tubby: S => { const w = seen('The Wreck of the Tubby Ann'), q = near('ship:helm', () => ({ x: w.x + 7, z: w.z + 6 }), 0, 10)(), a = Math.atan2(q.x - w.x, q.z - w.z); return thing(over(q.x, q.z, 1.1), [2.8, 1.6, a + 0.3], [13, 3.4, a - 0.4], { noise: beat(1.6, S => S.sound('creak')), look2: over(q.x, q.z, 1.6), close: 0.9 })(S); },
      drip: S => { const [x, z] = LIP().mark; return thing(over(x, z, 0.55), [2.5, 0.95, 0.5], [7.5, 2, 0.95], { noise: beat(1.7, S => { S.sound('plop', 0.3); S.sound('ting', 698, 0.06); }, 0.4), close: 1 })(S); },
    }),
    ridgegap: () => ({
      loom: S => thing(over(LOOM.x + 0.5, LOOM.z, 1.1), [3.4, 1.8, PI + 0.45], [8, 2.4, PI - 0.4], { noise: beat(0.7, S => S.sound('clack', 0.7, 0.5)), close: 1.6 })(S),
      sap: S => { const [x, z] = PAN().mark; return thing(over(x, z, 1.4), [4.2, 1.8, 0.5], [12, 3, 0], { noise: beat(1.2, S => S.sound('plop', 0.25)), close: 1.8 })(S); },
      robot: S => thing(over(ROBOT.x, ROBOT.z, 1.2), [3.4, 1.6, ROBOT.turn + 0.45], [5.5, 2, ROBOT.turn + PI - 0.6], { noise: beat(1.4, clank), close: 1.2 })(S),
      lodgers: S => { const [x, , z] = by(DAM, 1.3, 1.9), look = [x, ground(x, z) + 0.5, z]; return thing(look, [5.5, 1.7, DAM.yaw + 0.3], [13, 4, DAM.yaw - 0.35], { noise: beat(1.1, splash), close: 2.4 })(S); },
    }),
    paradise: () => ({
      freezer: S => thing(over(617.2, 243.4, 0.8), [2.8, 1.7, -PI / 2 + 0.35], [6, 2.3, -PI / 2 - 0.4], { start: S => S.sound('ding'), close: 1.2 })(S),
      neon: S => { const g = Math.max(...[-1, 0, 1].map(k => ground(SIGN.x, SIGN.z + k * SIGN.half))), look = [SIGN.x, g + 6, SIGN.z]; return thing(look, [14, 2, -PI / 2 + 0.12], [30, 3.4, -PI / 2 - 0.08], { lit: true, noise: beat(0.5, (S, n) => n < 9 && S.sound('tick')), close: 5 })(S); },
      scope: S => thing(over(SCOPE.x, SCOPE.z, 1.35), [2.8, 1.8, 0.8], [7, 2.6, 0.2], { noise: beat(1.1, (S, n) => n < 4 && S.sound('ratchet')), close: 0.9 })(S),
      frogs: S => { const h = HUSH(), a = h.stand[2]; return thing(over(h.x, h.z, 1.3), [3.4, 1.6, a + 0.3], [8, 2, a - 0.5], { noise: beat(0.75, (S, n) => S.sound('frog', n % 3 ? 'green' : 'bull', n % 2 ? -0.4 : 0.4, 5)), close: 1 })(S); },
    }),
    fellsisland: () => ({
      bees: S => { const q = seen('Bellevue Farm Hives'); return thing(over(q.x, q.z, 0.8), [4.4, 1.6, q.a + 0.35], [7, 2.3, q.a - 0.4], { noise: beat(0.6, S => S.sound('tone', { type: 'sawtooth', freq: 218, to: 226, len: 0.7, vol: 0.008 })), close: 1.8 })(S); },
      cairn: S => { const q = seen('Melrose Ledge Cairn'); return thing(over(q.x, q.z, 1.2), [5.5, 1.7, 0.6], [10, 2.6, 0], { start: S => S.sound('stone'), close: 1.6 })(S); },
      maps: S => { const P = seen('Fells Post 28'), n = POST28(), a = Math.atan2(n.x - P.x, n.z - P.z), x = P.x + Math.cos(a) * 0.85, z = P.z - Math.sin(a) * 0.85; return thing(over(x, z, 1.25), [1.9, 1.45, a + 0.12], [6.5, 2.2, a - 0.45], { start: S => S.sound('page'), close: 0.8 })(S); },
      mooring: S => { const a = Math.atan2(BOLLARD.x - BERTH.x, BOLLARD.z - BERTH.z), look = [BERTH.x, top(BERTH.x, BERTH.z) + 1.4, BERTH.z]; return thing(over(BOLLARD.x, BOLLARD.z, 0.6), [3.4, 1.5, a + 0.35], [19, 4, a - 0.6], { noise: beat(1.8, S => S.sound('creak')), look2: look, close: 0.9, far: 5 })(S); },
    }),
    fourwinds: () => ({
      rack: then(train('Nordkette Rack Railway', 62, -860), face(0)),
      middle: S => { const l = lift('Hollis Gondola'), look = over(l.mid[0], l.mid[1], 3), a = Math.atan2(l.to[0] - l.from[0], l.to[1] - l.from[1]) + PI / 2; return thing(look, [15, 3, a + 0.4], [30, 8, a - 0.4], { noise: beat(1.2, S => S.sound('chains')), close: 6 })(S); },
      lake: runs(['Spiegelsee Chair']), tea: runs(['Kasumi Chair']),
      mesa: then(only(runs(['Mesa Chair']), 0), face(2)),
      rope: S => { const q = seen('Fox Shrine'), look = over(q.x, q.z, 1.8); return then(only(thing(look, [6.5, 1.8, q.a + 0.3], [6, 2, 0], { start: S => S.sound('bell', 392), close: 2 }), 0), face(1))(S); },
      tunnel: train('Shiosai Line', 1301.5, 274.6),
      trestle: again('trestle', [0, 1], { s: [4, 3.4] }),
      pump: S => { const q = kit(S, 'pump', { x: -519, z: 1129 }); return thing(over(q.x, q.z, 0.8), [2.8, 1.5, q.a + 0.5], [9, 2.8, q.a - 0.3], { noise: beat(1.2, S => { S.sound('pumpStroke'); S.sound('splash'); }), close: 1 })(S); },
      light: S => { const q = seen('Point Hollis Light'); return { sun: 18.5, shots: [view(over(q.x, q.z, 11), [26, 2.4, 2], { close: 8, fov: 54, s: 3.2 }), ...face(3)(S).shots] }; },
      bay: again('bay', [0, 1], { s: [3, 3.6] }),
      ferry: S => { const q = kit(S, 'winch', { x: -1041.5, z: 546 }); return thing(over(q.x, q.z, 0.75), [2.8, 1.5, q.a + 0.4], [10, 3, q.a - 0.4], { noise: beat(0.6, S => S.sound('ratchet')), close: 1 })(S); },
      board: S => { const q = kit(S, 'board', { x: -16, z: 57 }); return thing(over(q.x, q.z, 1.2), [2.5, 1.5, q.a + 0.25], [9, 2.6, q.a - 0.4], { noise: beat(0.16, (S, n) => n < 22 && S.sound('tick')), close: 1 })(S); },
      gnome: S => ({ sun: S.night ? 17.4 : undefined, shots: [{ ...view(dial(3, 0, 0, -7), [16, 3, -PI / 2 - 0.4], { close: 6, s: 5.2 }), start: () => S.sound('tock') }] }),
      clock: again('clock', [0], { s: [5.4] }),
    }),
  };
  const all = ISLANDS[map]?.() ?? {};
  return Object.fromEntries(Object.entries(all).map(([id, f]) => [`run.${id}`, S => { you = S.here; return f(S); }]));
}
