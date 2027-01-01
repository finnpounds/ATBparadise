// No Hurry's cutscenes (docs/no-hurry.md, ?hurry only), as data, in the shape scenes.js has them: the opening, your bike coming together, sitting down at each camp, what happens at a stump when you have gone, the first look at each island, three jobs, and the end.
// Finn, 2026-12-31: "We're going to need some more cutscenes". Looks only: any button skips one, and nothing in the save waits on them. cutscene.js plays them; who and what is in them is put there through the cast C (filmcast.js). check.mjs flies every camera.
import * as world from '../world.js';
import { clear, seat, way } from '../scenes.js';
import * as L from './leg.js';

const { sin, cos, PI, min, max, hypot: hyp, atan2 } = Math, ground = (x, z) => world.height(x, z), smooth = t => { const k = max(0, min(1, t)); return k * k * (3 - 2 * k); };
// 'Bix: “One.” Hetty: “Two.”' as [who, words] each.
export const lines = text => [...text.matchAll(/([A-Z][\w. ]*?): “([^”]*)”/g)].map(m => [m[1], m[2]]);
const long = words => max(2.2, min(4.6, 1.5 + words.length * 0.055));
export const NAMES = { ridgegap: 'Clearanceville', driftless: 'Spindle Creek', strade: 'Monte Cassetta', redwood: 'Tallstem', highland: 'Loch Ring' };
// Where a camera can stand to see somebody's face: in front of them, a little to one side.
function face(p, up, r = 2.3, side = 0.4) { const look = [p.x, ground(p.x, p.z) + up, p.z]; return { look, from: seat(look, r, up + 0.12, p.a + side, 0.9) }; }

// C: who(name, { x, z, a, sit }) somebody of the story or 'you', on foot; ride(name, build, { x, z, a }, v) on a bike; act(name, what); thing(key, make, place) something made for the film; put away again by itself. hide(keys) things of the game not wanted in it.
export function films(C, H, map) {
  const N = L.NIGHTS[map], D = L.DAWNS[map], home = map === 'ridgegap', out = {};
  // Somebody saying each line of a talk, the camera on whoever it is. all(t, dt): puts everybody where they are.
  const talk = (S, text, spots, up, all, r) => lines(text).filter(([who]) => spots[who]).map(([who, words], i) => { const f = face(spots[who], up, r, i % 2 ? -0.42 : 0.42); return { s: long(words), ...f, to: f.from.map((v, k) => v + (f.look[k] - v) * 0.07), near: 0.9, fov: 38, say: [who, words], start: () => i && C.act(who, 'nod'), frame: all }; });

  // ---- A night: down to the fire as the sun goes, and what they say ----
  if (N) {
    const P = N.camp, at = ([x, z]) => ({ x: P.x + x, z: P.z + z, a: atan2(-x, -z), sit: 1 });
    // You sit where there is most room.
    const taken = Object.values(P.seats), yours = Array.from({ length: 24 }, (_, i) => [1.95 * sin(i * PI / 12), 1.95 * cos(i * PI / 12)]).reduce((a, q) => { const room = s => min(...taken.map(o => hyp(o[0] - s[0], o[1] - s[1])), hyp(P.stump[0] - s[0], P.stump[1] - s[1]) - 0.6); return room(q) > room(a) ? q : a; });
    const spots = () => ({ ...Object.fromEntries([...L.friends(H()), ...(N.host && (!N.only || N.only(H())) ? [N.host] : [])].filter(w => P.seats[w]).map(w => [w, at(P.seats[w])])), you: at(yours) });
    out.camp = S => {
      const who = spots(), all = (t, dt) => { C.dt = dt; C.fire(); C.you(S, null); for (const [n, p] of Object.entries(who)) C.who(n, p); C.log('youlog', who.you); }, y = ground(P.x, P.z), out = N.dark ? 0 : atan2(-(yours[0]), -(yours[1])), look = [P.x, y + 0.8, P.z];
      const far = N.dark ? seat(look, 7, 1.7, PI / 2, 2) : seat(look, 15, 5.5, out + 0.5, 3), nearer = N.dark ? seat(look, 4.6, 1.4, PI / 2, 2) : seat(look, 6.5, 2, out + 0.25, 2), ok = [0.25, 0.5, 0.75].every(k => clear(far.map((v, i) => v + (nearer[i] - v) * k), look, 2)); let was = 0;
      return { sun: 17.2, shots: [
        { s: 5.4, from: ok ? far : nearer, to: nearer, look, near: 2, fov: 52, start() { S.sound('pickup'); C.hide(['gift']); }, frame(t, dt) { all(t, dt); if (t - was > 0.2) { was = t; S.sun(17.2 + 2.6 * smooth(t / 5.2)); } } },
        ...talk(S, N.sit, who, 0.98, all, 2), ...(who[N.host] && N.met ? talk(S, N.met, who, 0.98, all, 2) : []).slice(0, 2),
      ], end: C.end };
    };
    // Somebody comes along when you have gone. You never see who: wheels that don't stop where they meant to, then boots, and what you left goes up and away.
    if (N.leg < 5) out.later = S => {
      const [sx, sz] = P.stump, k = hyp(sx, sz), Q = { x: P.x + sx, z: P.z + sz }, y = ground(Q.x, Q.z), base = N.dark ? 0 : atan2(sx, sz), side = N.dark ? -1 : 1;
      const cam = seat([Q.x, y + 0.45, Q.z], N.dark ? 2.1 : 3.5, 0.62, base, 0.8), c = atan2(cam[0] - Q.x, cam[2] - Q.z), X = -cos(c), Z = sin(c), along = (u, off) => ({ x: Q.x + X * u + sin(c) * off, z: Q.z + Z * u + cos(c) * off });       // X, Z: across the picture
      const near = [Q.x + (cam[0] - Q.x) * 0.72, 0, Q.z + (cam[2] - Q.z) * 0.72], a = atan2(X, Z); near[1] = max(y + 0.72, ground(near[0], near[2]) + 0.45); let hit = 0, took = 0;
      const boots = t => { const u = 2.9 - 2.35 * smooth((t - 3.3) / 1.5); if (t > 3.3) C.who('Tilly', { ...along(u, -0.75 * side), a: t > 4.8 ? c : a + PI }); };
      return { black: true, sun: 14, shots: [
        { s: 5.4, from: cam, look: [Q.x, y + 0.42, Q.z], near: 0.9, fov: N.dark ? 40 : 27, title: 'The next day', start() { C.gone(); }, frame(t, dt) { C.dt = dt; const u = -7 + 4.4 * t; if (u < 6) C.ride('kid', C.kids(), { ...along(u, -0.95 * side), a }, 4.4, 'Tilly'); else C.away('kid'); if (t > 2.9 && !hit) { hit = 1; S.sound('clank'); S.sound('rustle'); S.sound('ting', 700, 0.1); } boots(t); } },
        { s: 3.6, from: near, to: near.map((v, i) => i === 1 ? v + 0.08 : v), look: [Q.x, y + 0.55, Q.z], near: 0.9, fov: N.dark ? 36 : 26, frame(t, dt) { C.dt = dt; boots(9); const u = smooth((t - 1.1) / 1); if (u > 0 && !took) { took = 1; S.sound('pickup'); } C.lift(u); } },
      ], end: C.end };
    };
  }

  // ---- A morning: the island, and its name; then your friends by you ----
  if (D) out.dawn = S => {
    const P = D.camp, s = P.start, e = D.ends, a = atan2(e.x - s.x, e.z - s.z), spots = Object.fromEntries(L.friends(H()).concat(P.stand.Ilde ? ['Ilde'] : []).filter(w => P.stand[w]).map(w => { const x = P.x + P.stand[w][0], z = P.z + P.stand[w][1]; return [w, { x, z, a: atan2(s.x - x, s.z - z) }]; }));
    const all = (t, dt) => { C.dt = dt; C.airy = false; C.yours(S, { x: s.x, z: s.z, heading: s.heading }); for (const [n, p] of Object.entries(spots)) C.who(n, p); };
    // Over its town, from the side you will come in by.
    const g = ground(e.x, e.z), up = (r, h) => { const q = [e.x - sin(a - 0.35) * r, 0, e.z - cos(a - 0.35) * r]; q[1] = max(g + h, ...[-20, 0, 20].map(k => ground(q[0] + sin(a) * k, q[2] + cos(a) * k) + 27)); return q; }, back = up(150, 48), over = up(105, 36), town = [e.x, g + 4, e.z];
    return { black: true, sun: D.sun ?? 9.5, shots: [
      { s: 6.4, from: back, to: over, look: town, near: 100, fov: 50, title: NAMES[map], far: true, frame(t, dt) { all(t, dt); C.airy = true; } },
      ...talk(S, D.hi, spots, 1.5, all, 2.2).map((q, i) => i ? q : { ...q, far: true }),
    ], end: C.end };
  };

  if (home) {
    const P = L.HOME, z0 = -121.2, y = ground(-53, z0), bix = P.Bix, het = P.Hetty, stood = (t, dt, watch) => { C.dt = dt; for (const [n, q] of [['Bix', bix], ['Hetty', het]]) C.who(n, watch ? { ...q, a: atan2(watch.x - q.x, watch.z - q.z), see: watch } : q); };
    // ---- The opening: how you come to need a bike ----
    out.open = S => {
      const roll = t => -20 - 5.2 * t, stop = -47.5, wheel = t => { const u = t < 2.4 ? 5.6 * t - 0.95 * t * t : 5.6 * 2.4 - 0.95 * 5.76 + 0.35 * (1 - Math.exp(-(t - 2.4) * 2)); return { x: stop - 0.6 - u, z: z0 + 0.9 * smooth(t / 2.4) + (t > 2.2 ? 0.25 * sin((t - 2.2) * 5) * Math.exp(-(t - 2.2)) : 0), over: smooth((t - 2.5) / 1.1), u }; }; let went = 0, fell = 0;
      const end = (t, dt) => { const w = wheel(t); C.wheel(w, dt); return w; };
      return { black: true, sun: 11, shots: [
        { s: 5.6, from: [40, y + 34, -205], to: [33, y + 31, -194], look: [-70, y + 8, -100], lookTo: [-46, y + 3, -119], near: 20, fov: 50, title: 'No Hurry', sub: 'It’s mostly about bikes', start: () => S.sound('bell', 620), frame(t, dt) { stood(t, dt); C.you(S, { x: 0 - 2 * t, z: z0, heading: -PI / 2, v: 4 }, true); } },
        { s: 3.9, from: [-40, y + 0.75, z0 - 3.6], to: [-43.5, y + 0.8, z0 - 3.3], look: [-26, y + 0.9, z0], lookTo: [-39.5, y + 0.8, z0], near: 2.6, fov: 44, frame(t, dt) { stood(t, dt); C.you(S, { x: roll(t), z: z0 + 0.07 * sin(t * 9), heading: -PI / 2 + 0.05 * sin(t * 9), v: 5.2 }, true); if (t > went * 0.55) { went++; S.sound('ting', 300 + 90 * (went % 2), 0.05); } } },
        { s: 4.4, from: [-52.5, y + 1.25, z0 - 6.2], to: [-54, y + 1.2, z0 - 5.8], look: [-49, y + 0.8, z0 + 1], lookTo: [-55.5, y + 0.75, z0 + 1.6], near: 3, fov: 50, start() { S.sound('clank'); }, frame(t, dt) { const w = end(t, dt); stood(t, dt, w); C.you(S, { x: stop + 1.6 * max(0, 1 - t / 0.5), z: z0, heading: -PI / 2, v: t < 0.5 ? 3 : 0, foot: t > 0.3 ? 1 : 0, drop: smooth(t / 0.35) }, false); if (t > 2.9 && !fell) { fell = 1; S.sound('clank'); } } },
        { s: 2.9, ...(f => ({ from: f.from, look: f.look }))(face({ ...bix, a: atan2(-47.5 - bix.x, z0 - bix.z) }, 1.5, 2.3, -0.3)), near: 0.9, fov: 38, say: ['Bix', 'You need a bike.'], frame(t, dt) { end(9, dt); stood(t, dt, { x: -47.5, z: z0 }); C.you(S, { x: stop, z: z0, heading: -PI / 2, v: 0, foot: 1, drop: 1 }, false); } },
      ], end: C.end };
    };
    // ---- Your bike coming together, a part at a time ----
    out.built = S => {
      const Q = { x: -53.6, z: -119.6 }, g = ground(Q.x, Q.z), at = (a, r, up) => [Q.x + sin(a) * r, g + up, Q.z + cos(a) * r], tower = [L.CAMP.x, ground(L.CAMP.x, L.CAMP.z) + 7, L.CAMP.z], a0 = PI * 0.72, a1 = PI * 1.28; let n = 0;
      return { shots: [
        { s: 6.6, from: at(a0, 3, 1.05), to: at(PI, 3, 1.15), look: [Q.x, g + 0.95, Q.z], near: 1.4, fov: 40, start() { C.hide(['pile', 'frames']); }, frame(t, dt) { stood(t, dt, Q); C.you(S, null); const k = C.assemble(Q, PI / 2, t / 5.6, dt); if (k > n) { n = k; S.sound('ting', 420 + 45 * n, 0.09); } } },
        { s: 3.4, from: at(PI + 0.2, 4.6, 1.5), to: at(PI + 0.1, 4.2, 1.45), look: [Q.x - 0.2, g + 1, Q.z + 2], near: 4, fov: 46, say: ['Hetty', 'Look at that. That’s a bike.'], start() { C.act('Bix', 'cheer'); }, frame(t, dt) { stood(t, dt, Q); C.you(S, null); C.assemble(Q, PI / 2, 2, dt); } },
        { s: 5, from: [tower[0] - 40, tower[1] + 26, tower[2] - 46], to: [tower[0] - 26, tower[1] + 18, tower[2] - 32], look: tower, far: true, near: 12, fov: 46, say: ['Hetty', 'We’re camping up there tonight. No hurry.'], frame(t, dt) { C.dt = dt; } },
      ], end: C.end };
    };
    // ---- The kite, from where Odie's camera is ----
    out.kite = S => { const K = L.jobFor('kite').at, y = ground(K.x, K.z), a = K.a, X = K.x + sin(a) * 5, Z = K.z + cos(a) * 5; let snap = 0;
      return { shots: [{ s: 5.2, ...(l => ({ look: [l[0], l[1] - 1, l[2]], lookTo: [K.x + 1.8 + 3, y + 5.8, K.z - 6.5], from: seat(l, 7.5, 1.3, a, 1.4) }))([K.x, y + 1.6, K.z]), near: 3, fov: 58, start: () => S.sound('whoosh'), frame(t, dt) { C.dt = dt; C.who('Odie', K); C.kite(smooth(t / 2.6), t); const u = -13 + 9 * t; C.you(S, { x: X + cos(a) * u, z: Z - sin(a) * u, heading: a + PI / 2, v: 8 }, true); if (t > 1.7 && !snap) { snap = 1; S.sound('camera'); C.act('Odie', 'cheer'); } } }], end: C.end }; };
    // ---- Mr. Purcell, 84, who has had an ice cream ----
    out.race = S => { const j = L.jobFor('race'), T = j.to, y = ground(T.x, T.z), a = atan2(j.from.x - T.x, j.from.z - T.z), f = { x: T.x, z: T.z, a };
      return { shots: [
        { s: 3.2, from: seat([T.x, y + 1, T.z], 6.5, 1.5, a + 0.5, 1.6), look: [T.x, y + 1, T.z], near: 1.6, fov: 44, frame(t, dt) { C.dt = dt; C.who('Mr. Purcell', f); C.act('Mr. Purcell', 'offer'); C.cone(f); const u = max(0, 9 - 5 * t); C.you(S, { x: T.x + sin(a) * (3 + u), z: T.z + cos(a) * (3 + u), heading: a + PI, v: u ? 5 : 0, foot: u ? 0 : 1 }, !!u); } },
        ...j.done.map((words, i) => ({ s: long(words), ...face(f, 1.42, 2, i ? -0.35 : 0.35), near: 0.9, fov: 36, say: ['Mr. Purcell', words], frame(t, dt) { C.dt = dt; C.who('Mr. Purcell', f); C.cone(f); C.you(S, { x: T.x + sin(a) * 3, z: T.z + cos(a) * 3, heading: a + PI, v: 0, foot: 1 }, false); } })),
      ], end: C.end }; };
    // ---- The end: everybody out of town, together ----
    out.last = S => {
      const crew = ['Tilly', 'Hetty', 'Bix', 'Lyle', ...L.friends(H()).filter(w => w === 'Arvid')], x0 = -70, u = (i, t) => x0 + 4.6 * t - i * 2.4;
      return { black: true, sun: 16.4, shots: [
        { s: 5.2, from: [-58, y + 1.1, z0 - 5.2], to: [-52, y + 1.2, z0 - 5.4], look: [-66, y + 1, z0], lookTo: [-52, y + 1, z0], near: 4, fov: 50, start: () => S.sound('bell', 620), frame(t, dt) { C.dt = dt; crew.forEach((w, i) => C.ride(w, C.bikeOf(w), { x: u(i + 1, t), z: z0 + 0.8 * (i % 2 ? 1 : -1), a: PI / 2 }, 4.6)); C.you(S, { x: u(0, t), z: z0, heading: PI / 2, v: 4.6 }, true); } },
        { s: 8.4, from: [-60, y + 2.4, z0 + 0.4], to: [-72, y + 24, z0 - 10], look: [-40, y + 1.4, z0], lookTo: [30, y + 10, z0 + 20], near: 14, fov: 54, title: 'No Hurry', sub: 'That’s the whole way round', frame(t, dt) { C.dt = dt; const T = 5.2 + t; crew.forEach((w, i) => C.ride(w, C.bikeOf(w), { x: u(i + 1, T), z: z0 + 0.8 * (i % 2 ? 1 : -1), a: PI / 2 }, 4.6)); C.you(S, { x: u(0, T), z: z0, heading: PI / 2, v: 4.6 }, true); } },
      ], end: C.end };
    };
  }
  return out;
}
