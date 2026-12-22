// The story's cutscenes (Finn, 2026-12-22: "make little cutscenes for it"): what happens in each, as data, with no drawing. cutscene.js plays
// them. All are 5 to 17 seconds (19 where the 4:10 stops), looks only, and any button skips one: nothing in the save waits on them.
//
// SCENES[id] is a function of the stage S, called as the scene starts. It gives { sun?, black?, shots }, or null where it can't be set here.
//   id: a work order's id plays when that order is done (repairs.js finish); any other when something pushes { kind: 'scene', id } to storyEvents.
//   sun: the hour it is played at by the sun (18 is sunset), whatever the clock says. black: it opens on black, with no view before it.
//   A shot: { s, from, to?, look, lookTo?, near? (metres round what it looks at where something may stand in front), fov?, title?, sub?, say?: [who, words], start?(), frame?(t, dt) }. from and look are [x, y, z] in the
//   world; the camera eases from `from` to `to` over its s seconds. t is the time into the shot.
// What S does is in cutscene.js (stage). To add a scene for a new repair, add an entry with its order's id; check.mjs then tries its cameras.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { STATION } from './venues.js';
import { PEOPLE } from './people.js';
import { anglers } from './fishing.js';
import { CHAPTER } from './repairs.js';
import { FIRST_DAY, TOWN, THIEF, BRIDGE } from './firstday.js';

const R = world.REPAIRS ?? {}, HERE = MAP_ID === FIRST_DAY.map;
// These are Little Ringham's, but for the 4:10, which goes by wherever a chapter calls it.
export const playable = id => id in SCENES && (HERE || id === 'train');
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
// How the 4:10 goes, for repairMesh.js too: `lead(t)` is how far along the platform its first car is, t seconds in, and `doors(t)` how far open its
// doors are. It goes straight through; a chapter's `train.stops` has it slow over 5 s, stand 7 with its last car at the platform, and go.
export const TRAIN = (() => {
  const CARS = 3, CAR = 11.5, V = 13.5, SLOW = 5, STAND = 7, stops = !!CHAPTER?.train?.stops, IN = 1 + ((CARS - 1) * CAR - 7 + 46 - V * SLOW / 2) / V;
  const lead = t => {
    if (!stops) return -46 + (t - 1) * V;
    const u = t - IN, a = Math.min(SLOW, Math.max(0, u)), off = Math.max(0, u - SLOW - STAND);
    return -46 + (Math.min(t, IN) - 1) * V + V * (a - a * a / (2 * SLOW)) + 1.3 * off * off;
  };
  const doors = t => { const u = t - IN - SLOW; return stops ? smooth(Math.min((u - 0.8) / 1.2, (STAND - 0.4 - u) / 1.2)) : 0; };
  return { CARS, CAR, stops, lead, doors, s: stops ? IN + SLOW + STAND + 4 : 11 };
})();
const ground = (x, z) => world.height(x, z);
// A point `right` and `ahead` of a thing that faces yaw, `up` over the ground at the thing.
const by = (q, right, ahead, up = 0) => { const s = Math.sin(q.yaw), c = Math.cos(q.yaw); return [q.x + c * right + s * ahead, ground(q.x, q.z) + up, q.z - s * right + c * ahead]; };
// Is the way from the camera at a to what it looks at (b) clear of the ground, walls and trunks? near: how close to b it stops mattering.
export function clear(a, b, near = 1.6) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.4);
  for (let i = 0; i <= n; i++) {
    const k = i / (n || 1), x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k, up = y - ground(x, z);
    if (Math.hypot(b[0] - x, b[2] - z) < near) break;
    if (up < 0.25 || (up < 5 && world.blocked(x, z))) return false;
  }
  return true;
}
// A place for the camera r metres from look and `up` over the ground at it, as near to the direction yaw as the view is clear from.
export function seat(look, r, up, yaw, near) {
  let first = null;
  const far = r;
  for (let i = 0; i < 96; i++) {
    if (i && i % 24 === 0) r = far * (1 - i / 24 * 0.18);     // nothing clear all round: nearer
    const a = yaw + (i % 2 ? -1 : 1) * Math.ceil((i % 24) / 2) * 0.26, x = look[0] + Math.sin(a) * r, z = look[2] + Math.cos(a) * r;
    const at = [x, Math.max(ground(x, z) + 0.7, ground(look[0], look[2]) + up), z];
    first ??= at;
    if (clear(at, look, near)) return at;
  }
  return first;
}
// A smooth way through the points [x, z]: its length, and where it is d metres along: [x, z, yaw].
export function way(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
    for (let k = 0; k < 12; k++) { const t = k / 12, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([f(0), f(1)]); }
  }
  out.push(pts.at(-1));
  const far = [0];
  for (let i = 1; i < out.length; i++) far.push(far[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { len: far.at(-1), at(d) {
    let i = 1;
    while (i < out.length - 1 && far[i] < d) i++;
    const [a, b] = [out[i - 1], out[i]], k = Math.max(0, Math.min(1, (d - far[i - 1]) / (far[i] - far[i - 1] || 1)));
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], b[1] - a[1])];
  } };
}
// Whoever a repair lets move, as they look: [name, colours].
const looks = id => { const p = PEOPLE.find(q => q.id === id) ?? anglers().find(a => a.name === id) ?? FIRST_DAY.moves.find(m => m.who === id)?.new; return p && [p.name, p.look]; };
const KIDS = [[0xe8b53a, 0x2f5d8a, 0xc98d62, 0x2a1a12, 0xd23b2a], [0x5fae7a, 0x7a4f8f, 0xf0c8a0, 0x9e5b2a, null]];
// A place by the station's platform: a along it, b out toward the track (the platform is b 1 to 4.5, the track 6.4).
const platform = (a, b, up = 0) => { const f = STATION.facing, s = Math.sin(f), c = Math.cos(f), x = STATION.x + c * a + s * b, z = STATION.z - s * a + c * b; return [x, ground(STATION.x, STATION.z) + up, z]; };

// ---- Little Ringham: First Day ----
// The ferry's way in and where it lies with its ramp on the shingle, and yours from there to where the game begins.
const FERRY = way([[-168, 334], [-150, 322], [-130, 302], [-115.5, 296.5]]), SEA = world.WATERS.at(-1)?.y ?? 0;
const ASHORE = way([[-115.5, 296.5], [-108, 296], [-100.5, 292], [-95.5, 282], [world.SPAWN.x, world.SPAWN.z + 6], [world.SPAWN.x, world.SPAWN.z]]);
export const LANDING = { ferry: FERRY, ashore: ASHORE, sea: SEA };

export const SCENES = {
  // Off the ferry, with the letter still in your pocket.
  arrive(S) {
    const boat = S.prop('ferry'), IN = 10.2;
    const sail = t => { const k = Math.min(1, t / IN), d = FERRY.len * (1 - (1 - k) ** 2), [x, z, yaw] = FERRY.at(d); boat.at(x, SEA + 0.03 * Math.sin(t * 1.7), z, yaw); boat.rock(0.018 * Math.sin(t * 1.3)); boat.ramp(smooth((t - IN + 0.3) / 0.9)); return [x, z, yaw]; };
    const aboard = t => { const [x, z, yaw] = sail(t); S.you({ x: x - Math.sin(yaw) * 1.6, y: SEA + 1.02 + 0.03 * Math.sin(t * 1.7), z: z - Math.cos(yaw) * 1.6, heading: yaw, foot: 1 }); };
    const off = d => {                                    // d metres along the way ashore: off the deck, down the ramp, over the grass
      sail(IN + 5);
      const [x, z, yaw] = ASHORE.at(d), bow = Math.hypot(x - ASHORE.at(0)[0], z - ASHORE.at(0)[1]);
      const land = ground(x, z), y = bow < 6 ? SEA + 1.02 : bow < 10.5 ? SEA + 1.02 + (Math.max(land, SEA) - SEA - 1.02) * (bow - 6) / 4.5 : land;
      S.you({ x, y, z, heading: d >= ASHORE.len ? world.SPAWN.heading : yaw, pedal: d < ASHORE.len - 0.5, v: d < ASHORE.len ? 5 : 0, foot: d < ASHORE.len ? 0 : 1 });
    };
    const [fx, fz] = FERRY.at(FERRY.len * 0.5), town = [-120, SEA + 5, 185], home = world.SPAWN, up0 = ground(home.x, home.z);
    return { black: true, shots: [
      { s: 5.4, from: [fx - 12, SEA + 4.2, fz + 21], to: [fx - 7, SEA + 5.2, fz + 17], look: [fx + 6, SEA + 4, fz - 22], lookTo: town, fov: 46, title: TOWN, sub: 'Chapter one: First Day', start: () => S.sound('bell', 620), frame: aboard },
      { s: 4.8, from: [-97, ground(-97, 306) + 1.7, 306], to: [-98.5, ground(-98.5, 304) + 1.6, 304], look: [-124, SEA + 1.4, 299], lookTo: [-114, SEA + 1.4, 296.5], fov: 44, frame: t => { aboard(5.4 + t * 1.12); if (t > 4.4 && !boat.down) { boat.down = true; S.sound('clank'); } } },
      { s: 2.9, from: [-101, ground(-101, 301.5) + 1.3, 301.5], look: [-111, SEA + 1.7, 296.3], lookTo: [-105.5, SEA + 1.8, 294.5], fov: 48, frame: t => off(Math.min(1, t / 1.2) * t * 3.6) },
      { s: 3.6, from: [home.x + 1.9, up0 + 1.75, home.z + 9.5], to: [home.x + 1.2, up0 + 1.9, home.z + 6.5], look: [home.x - 1, up0 + 1.9, home.z - 14], fov: 56, frame: t => off(ASHORE.len - 17 * Math.max(0, 1 - t / 3) ** 1.6) },
    ] };
  },

  // The shed's door, which never meant anything by it.
  shed(S) {
    const q = R.shed, mid = by(q, 0, 0, 1.25), swing = t => t < 0.9 ? 0.05 * Math.max(0, Math.sin(t * 16)) * (t % 0.5 < 0.25 ? 1 : 0) : smooth((t - 0.9) / 2.2);
    let creak = 0;
    return { shots: [
      { s: 4.4, from: by(q, 3, 4.6, 1.9), to: by(q, 2.3, 3.9, 1.7), look: mid, fov: 46, start: () => { S.show.tick = 0; }, frame(t) { S.show.door = swing(t); if (t > 0.9 + creak * 0.45 && creak < 4) { S.sound(creak++ ? 'tock' : 'axe'); } } },
      { s: 4.2, from: by(q, 1.2, 3.4, 1.7), to: by(q, 2.1, 2.2, 1.6), look: by(q, 2.1, 0, 1.55), lookTo: by(q, 2.35, 0, 1.55), fov: 40, say: ['', S.done > 1 ? 'The order wall was in here all along. That’s another tick.' : 'Eight cards on the order wall. One of them has a green tick.'], start: () => { S.show.door = 1; S.show.tick = 0; }, frame(t) { const k = smooth((t - 1.6) / 0.3); if (k > 0 && !S.show.tick) S.sound('pickup'); S.show.tick = k; } },
    ] };
  },

  // Hal tries the stand, as anyone would.
  stand(S) {
    const q = R.stand, look = by(q, 0, 0, 1.1), side = clear(by(q, 5, 1.2, 1.2), look) ? 1 : -1, hal = S.person('Hal');
    const near = by(q, side * 0.78, 0.1), far = by(q, side * 5.4, 1.3), in_ = way([[far[0], far[2]], [near[0], near[2]]]), cam = seat(look, 4.6, 1.5, q.yaw), close = seat(look, 3.3, 1.5, q.yaw - side * 0.95);
    return { shots: [
      { s: 3.4, from: cam, to: [cam[0], cam[1] - 0.15, cam[2]], look, fov: 46, frame: t => hal.along(in_, t * 1.75, q) },
      { s: 4.8, from: close, look: by(q, side * 0.3, 0, 1.25), fov: 42, say: ['Hal', '“It holds.”'], frame(t) {
        const push = t < 2 ? Math.max(0, Math.sin(t * 5)) : 0;
        hal.stand(near[0], near[2], q); hal.hands = t < 2.2 ? [[-0.16, 1.22, 0.42 + push * 0.12], [0.16, 1.18, 0.42 + push * 0.12]] : null;
        if (t > 0.3 && !hal.tried) { hal.tried = true; S.sound('clank'); }
        if (t > 2.6 && !hal.nodded) { hal.nodded = true; hal.act('nod'); }
      } },
    ] };
  },

  // The lamps come on up the lane, one after another, like geese, and somebody walks home under them.
  lamps(S) {
    const L = R.lamps, n = L.length, on = t => Math.max(0, Math.floor((t - 0.9) / 0.62) + 1), home = S.person(...(looks('priya') ?? ['', KIDS[0]]));
    const at = i => [L[i].x, ground(L[i].x, L[i].z) + 2.2, L[i].z], a = at(0), b = at(Math.min(2, n - 1)), back = Math.atan2(a[0] - b[0], a[2] - b[2]);
    const xs = L.map(q => q.x), zs = L.map(q => q.z), mid = [(Math.min(...xs) + Math.max(...xs)) / 2, a[1] - 2, (Math.min(...zs) + Math.max(...zs)) / 2], high = [a[0] + 14, a[1] + 22, a[2] + 24];
    const walk = way(L.slice(0, 5).map(q => [q.x + Math.sin(q.yaw) * 1.5, q.z + Math.cos(q.yaw) * 1.5]));
    let lit = 0;
    const light = t => { const k = Math.min(n, on(t)); S.show.lamps = k; if (k > lit) { lit = k; S.sound('tock'); } home.along(walk, 4 + t * 1.25); };
    const low = seat(b, Math.hypot(a[0] - b[0], a[2] - b[2]) + 6, 1.9, back);
    return { sun: 18.45, shots: [
      { s: 4, from: low, look: b, fov: 44, start: () => { S.show.lamps = 0; }, frame: light },
      { s: 4.6, from: high, to: [high[0] + 5, high[1] - 3, high[2] - 7], look: mid, fov: 46, frame: t => light(4 + t) },
    ] };
  },

  // Up from the last sign, over the trails that have their names again.
  signs(S) {
    const q = [...R.signs].sort((a, b) => Math.hypot(a.x - S.here.x, a.z - S.here.z) - Math.hypot(b.x - S.here.x, b.z - S.here.z))[0], g = ground(q.x, q.z);
    const face = by(q, 0, 0.1, 1.15), from = seat(face, 3.4, 1.5, q.yaw), a = Math.atan2(from[0] - q.x, from[2] - q.z), mo = S.person(...looks('mo'));
    const top = [q.x + Math.sin(a) * 15, g + 17, q.z + Math.cos(a) * 15], run = way([by(q, -7, 2.4), by(q, 0, 2.6), by(q, 9, 2)].map(p => [p[0], p[2]]));
    return { shots: [
      { s: 2.8, from, look: face, fov: 42, start: () => S.sound('pickup'), frame: () => mo.hide() },
      { s: 5, from: [q.x + Math.sin(a) * 5, g + 3, q.z + Math.cos(a) * 5], to: top, look: face, lookTo: [q.x - Math.sin(a) * 3, g + 1, q.z - Math.cos(a) * 3], fov: 50, say: ['', 'You could get lost on purpose now.'], frame: t => mo.along(run, t * 4.4) },
    ] };
  },

  // Two of them were waiting for this.
  bridge(S) {
    const c = world.CROSSINGS.find(q => q.name === BRIDGE);
    if (!c) return null;
    const [ax, az] = c.a, [bx, bz] = c.b, len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, mid = [(ax + bx) / 2, ground((ax + bx) / 2, (az + bz) / 2) + 0.7, (az + bz) / 2];
    const run = k => way([[ax - ux * 8 - uz * k, az - uz * 8 + ux * k], [ax - uz * k, az + ux * k], [bx - uz * k, bz + ux * k], [bx + ux * 9 - uz * k, bz + uz * 9 + ux * k]]), lanes = [run(0.35), run(-0.4)];
    // They come into the view from the near end, and are off the far one as it ends.
    const kids = KIDS.map(look => S.person('', look, 0.68)), go = t => kids.forEach((p, i) => { p.along(lanes[i], Math.max(0, len + 12 - (6.8 - t) * 5.2 - i * 2.4)); }), side = Math.atan2(uz, -ux);
    const on = d => { const x = bx + ux * d, z = bz + uz * d; return [x, ground(x, z) + 1, z]; }, wide = seat(mid, Math.min(10, Math.max(8, len * 0.5)), 0.5, side, 3), out = on(8.5), end = [out[0] + uz * 1.3, out[1] + 0.25, out[2] - ux * 1.3];
    let step = 0;
    return { shots: [
      { s: 3.2, from: wide, look: mid, near: 3, fov: 44, frame(t) { go(t); if (t > step * 0.17) { step++; S.sound('footstep', 'wood', true); } } },
      { s: 3.6, from: end, look: on(-6), lookTo: on(1), fov: 46, frame(t) { go(3.2 + t); if (t > 2) kids.forEach(p => p.act('cheer')); } },
    ] };
  },

  // One chair, then the next.
  lift(S) {
    const l = world.LIFTS.find(q => q.name === FIRST_DAY.lift);
    if (!l) return null;
    const [ax, az] = l.from, [bx, bz] = l.to, len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, at = (d, up) => [ax + ux * d, ground(ax + ux * d, az + uz * d) + up, az + uz * d];
    const a = Math.atan2(-ux, -uz), low = at(6, 2.6), from = seat(low, 12, 2.4, a - 1.75), hill = at(len * 0.45, 4), over = seat(hill, 26, 9, a + 1.1);
    let gone = 0, said = 0;
    const turn = (t, dt) => { const v = t < 1.1 ? 0 : t < 1.5 ? 0.7 : t < 2.1 ? 0.05 : 2.4 * smooth((t - 2.1) / 1.6); S.show.lift = gone += v * dt; for (const [k, s] of [[1.1, 'axe'], [1.5, 'clank'], [2.1, 'chains'], [3.1, 'chains']]) if (t > k && said < k) { said = k; S.sound(s); } };
    return { shots: [
      { s: 4.2, from, look: low, fov: 48, start: () => { S.show.lift = 0; }, frame: turn },
      { s: 4.4, from: over, to: [over[0] + ux * 5, over[1] + 1.5, over[2] + uz * 5], look: hill, lookTo: at(len * 0.6, 4), fov: 50, frame: (t, dt) => turn(4.2 + t, dt) },
    ] };
  },

  // It rings. The cat was expecting it.
  phone(S) {
    const q = R.phone, box = by(q, 0, 0, 1.35), cat = S.prop('cat', THIEF?.coat ?? 'ginger'), sit = by(q, 0.75, 1.25), from = seat(box, 5, 1.3, q.yaw + 0.5), low = by(q, 1.9, 2.9, 0.55);
    const come = way([by(q, 5, 3.4), by(q, 2.6, 2), sit].map(p => [p[0], p[2]]));
    let rang = 0;
    const ring = t => { if (t > rang * 1.5 && rang < 5) { rang++; S.sound('bell', 1500); } };
    return { shots: [
      { s: 4, from, look: box, fov: 46, frame(t) { ring(t); cat.walk(come, t * 1.45, q); } },
      { s: 3.6, from: clear(low, [sit[0], sit[1] + 0.4, sit[2]], 0.8) ? low : from, look: [sit[0], sit[1] + 0.35, sit[2]], lookTo: by(q, 0.3, 0.6, 0.75), fov: 40, say: ['', THIEF ? `${THIEF.name} knows who it is.` : 'The cat knows who it is.'], frame(t) { ring(4 + t); cat.walk(come, 99, q); if (t > 2.4 && !cat.said) { cat.said = true; S.sound('meow'); } } },
    ] };
  },

  // The last one: green, and the train stops.
  signal(S) {
    if (!STATION || STATION.depot) return null;
    const q = R.signal, eye = by(q, 0, 0.2, 3.4), from = seat(eye, 3.6, 2.6, q.yaw + 0.35);
    const crowd = ['Hal', 'rosa', 'priya', 'mo', 'Walt', 'Dee', 'pete'].map((id, i) => ({ p: id === 'Hal' ? S.person('Hal') : looks(id) && S.person(...looks(id)), at: platform(-7.5 + i * 1.45, 2.1 + (i % 2) * 0.75) })).filter(k => k.p), juno = S.person(...looks('juno'));
    const track = { x: platform(-4, 6.4)[0], z: platform(-4, 6.4)[2] }, door = platform(-3, 4.7), wait = () => crowd.forEach(({ p, at }) => p.stand(at[0], at[2], track));
    const roll = t => 30 * (1 - Math.min(1, t / 5.2)) ** 2;      // metres short of where it stops
    const off = way([platform(-3, 5.4), door, platform(-2.2, 3.7)].map(p => [p[0], p[2]]));
    let waved = 0;
    const wave = t => crowd.forEach(({ p }, i) => { if (t > i * 0.22 && waved <= i) { waved = i + 1; p.act(i % 3 === 1 ? 'cheer' : 'wave'); } });
    return { shots: [
      { s: 3, from, look: eye, fov: 36, start: () => { S.show.signal = false; S.train(null); juno.hide(); }, frame(t) { wait(); if (t > 1.2 && !S.show.signal) { S.show.signal = true; S.sound('bell', 1900); } } },
      { s: 5.6, from: platform(6.5, 0.6, 2.5), to: platform(5.6, 0.9, 2.3), look: platform(-8, 5, 1.5), lookTo: platform(-5, 5, 1.5), fov: 50, start: () => S.sound('bell', 620), frame(t) { wait(); S.train(-roll(t)); if (t > 3.6) wave(t - 3.6); if (t > 5 && !S.hissed) { S.hissed = true; S.sound('whoosh'); } } },
      { s: 5, from: platform(-9.4, 3.9, 1.85), to: platform(-8.7, 3.8, 1.75), look: platform(-2.4, 3.9, 1.25), fov: 46, say: ['Juno', '“Is this it? It’s lovely.”'], start: () => { waved = 0; }, frame(t) { wait(); S.train(0); wave(t - 1.6); juno.along(off, Math.max(0, t - 0.5) * 1.1, { x: STATION.x, z: STATION.z }); if (t > 3) juno.act('wave'); } },
      { s: 3.6, from: platform(-15, -9, 7), to: platform(-18, -12, 10.5), look: platform(-2, 5, 1), fov: 48, title: 'First Day', sub: 'Everything on this island works.', frame() { wait(); S.train(0); juno.stand(...off.at(99).slice(0, 2), { x: STATION.x, z: STATION.z }); } },
    ] };
  },

  // The 4:10 goes by, and Hal goes on sweeping.
  train(S) {
    if (!STATION || STATION.depot) return null;
    const hal = HERE && S.person('Hal'), at = platform(-5.4, 2.5), track = platform(-5.4, 6), broom = hal && S.prop('broom', hal);
    return { sun: 18.3, shots: [{ s: TRAIN.s, from: platform(-9.2, 1.2, 1.35), look: platform(TRAIN.stops ? -2 : -6, 9, 1.8), lookTo: platform(TRAIN.stops ? -2 : 8, 9, 1.8), fov: 52, start: () => { S.train(null); S.sound('bell', 620); }, frame(t) {
      S.ghost(t);
      if (!hal) return;                                 // nobody about: only the train
      const s = Math.sin(t * 2.6);
      hal.stand(at[0] + 0.02 * s, at[2], { x: track[0], z: track[2] }); hal.look = false;
      hal.hands = [[-0.12 + s * 0.1, 0.86, 0.3], [0.1 + s * 0.05, 1.16, 0.22]];
      broom.sweep(s);
    } }] };
  },

  // Half up for six years; and out goes the Half Tide. The bridge and the boat are the game's own, put where a shot wants them: they carry on from there.
  bascule(S) {
    const o = world.DRAWBRIDGE_SPOTS.find(q => q.id === 'bascule');
    if (!o) return null;
    const sea = SEA, h = Math.atan2(o.b[0] - o.a[0], o.b[1] - o.a[1]), s = Math.sin(h), c = Math.cos(h);
    const at = (u, v, up) => [o.a[0] + s * u + c * v, sea + up, o.a[1] + c * u - s * v];    // u along the bridge, v out to sea from it, up over the water
    return { shots: [
      { s: 3.8, from: at(o.at - 7.55, -50, 2.4), to: at(o.at - 7.55, -46, 2.7), look: at(o.at - 3, 0, 6), fov: 46, near: 12, start: () => { S.draw('bascule', 0.5, -27); S.sound('clank'); } },
      { s: 5.6, from: at(o.at - 8, 21, 1.9), to: at(o.at - 9, 23, 2.2), look: at(o.at, 0, 4.2), lookTo: at(o.at, 5, 3.6), fov: 50, near: 12, say: ['', 'Six years. Eleven coats of varnish. One bottle of oil.'], start: () => S.draw('bascule', 1, -9) },
      { s: 4.4, from: at(o.at + 10, -13, 6.5), to: at(o.at + 9, -15, 8.5), look: at(o.at - 2, 22, 2), lookTo: at(o.at - 2, 38, 2), fov: 48, near: 12, start: () => { S.draw('bascule', 1, 15); S.sound('horn', 0.8); } },
    ] };
  },

  // What was in the drawer all along.
  drawer(S) {
    const [bx, bz] = world.GARAGE.shed.bench, [fx, fz] = world.GARAGE.face, q = { x: bx + fx * 0.25, z: bz + fz * 0.25, yaw: Math.atan2(fx, fz) };      // the front edge of your workbench
    const desk = S.prop('drawer', ['Bascule, harbour.', 'Crank.', 'Oil?']);
    desk.at(q.x, ground(q.x, q.z), q.z, q.yaw);
    return { shots: [
      { s: 3.6, from: by(q, 0.35, 1.25, 1.35), to: by(q, 0.15, 0.95, 1.45), look: by(q, 0, 0.1, 0.78), fov: 44, start: () => S.sound('tock'), frame: t => desk.pull(t < 0.7 ? 0.12 * smooth(t / 0.3) : 0.12 + 0.88 * smooth((t - 1) / 1.3)) },
      { s: 4.8, from: by(q, 0, 1.02, 1.42), to: by(q, 0, 0.9, 1.36), look: by(q, 0, 0.34, 1.06), fov: 34, say: ['', 'Wren’s writing. Wren’s coffee.'], start: () => { desk.pull(1); S.sound('pickup'); }, frame: t => desk.lift(smooth(t / 0.9)) },
    ] };
  },
};
