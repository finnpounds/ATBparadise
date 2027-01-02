// No Hurry's cutscenes (docs/no-hurry.md, ?hurry only), as data, in the shape scenes.js has them: the opening, your bike coming together, sitting down at each camp, the first look at each island, three jobs, and the end.
// Finn, 2026-12-31: "We're going to need some more cutscenes". Looks only: any button skips one, and nothing in the save waits on them. cutscene.js plays them; who and what is in them is put there through the cast C (filmcast.js). check.mjs flies every camera.
import * as world from '../world.js';
import { clear, seat, way } from '../scenes.js';
import * as L from './leg.js';
import { PLACES } from './shops.js';
import { SPOTS, LOOKS } from '../trade.js';
import { track } from '../rides.js';
import { STOP, WHOSE } from './arrive.js';

const { sin, cos, PI, min, max, hypot: hyp, atan2 } = Math, ground = (x, z) => world.height(x, z), smooth = t => { const k = max(0, min(1, t)); return k * k * (3 - 2 * k); };
// 'Hank: “One.” Pinion: “Two.”' as [who, words] each.
export const lines = text => [...text.matchAll(/([A-Z][\w. ]*?): “([^”]*)”/g)].map(m => [m[1], m[2]]);
const long = words => max(2.2, min(4.6, 1.5 + words.length * 0.055));
export const NAMES = { ridgegap: 'Clearanceville', driftless: 'Spindle Creek', strade: 'Monte Cassetta', redwood: 'Tallstem', highland: 'Loch Ring', bridges: 'Old Chainstay' };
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
    const taken = Object.values(P.seats), yours = Array.from({ length: 24 }, (_, i) => [1.95 * sin(i * PI / 12), 1.95 * cos(i * PI / 12)]).reduce((a, q) => { const room = s => min(...taken.map(o => hyp(o[0] - s[0], o[1] - s[1]))); return room(q) > room(a) ? q : a; });
    const spots = () => ({ ...Object.fromEntries([...L.friends(H()), ...(N.host && (!N.only || N.only(H())) ? [N.host] : [])].filter(w => P.seats[w]).map(w => [w, at(P.seats[w])])), you: at(yours) });
    out.camp = S => {
      const who = spots(), all = (t, dt) => { C.dt = dt; C.fire(); C.you(S, null); for (const [n, p] of Object.entries(who)) C.who(n, p); C.log('youlog', who.you); }, y = ground(P.x, P.z), out = N.dark ? 0 : atan2(-(yours[0]), -(yours[1])), look = [P.x, y + 0.8, P.z];
      const far = N.dark ? seat(look, 7, 1.7, PI / 2, 2) : seat(look, 15, 5.5, out + 0.5, 3), nearer = N.dark ? seat(look, 4.6, 1.4, PI / 2, 2) : seat(look, 6.5, 2, out + 0.25, 2), ok = [0.25, 0.5, 0.75].every(k => clear(far.map((v, i) => v + (nearer[i] - v) * k), look, 2)); let was = 0;
      return { sun: 17.2, shots: [
        { s: 5.4, from: ok ? far : nearer, to: nearer, look, near: 2, fov: 52, start() { S.sound('pickup'); }, frame(t, dt) { all(t, dt); if (t - was > 0.2) { was = t; S.sun(17.2 + 2.6 * smooth(t / 5.2)); } } },
        ...talk(S, N.sit, { ...who, You: who.you }, 0.98, all, 2), ...(who[N.host] && N.met ? talk(S, N.met, who, 0.98, all, 2) : []).slice(0, 2),
      ], end: C.end };
    };
  }

  // ---- A morning: the island, and its name; then your friends by you ----
  if (D) out.dawn = S => {
    const P = D.camp, s = P.start, e = D.town ?? D.ends, a = atan2(e.x - s.x, e.z - s.z), spots = Object.fromEntries(L.friends(H()).concat(P.stand.Ilde ? ['Ilde'] : []).filter(w => P.stand[w]).map(w => { const x = P.x + P.stand[w][0], z = P.z + P.stand[w][1]; return [w, { x, z, a: atan2(s.x - x, s.z - z) }]; }));
    const all = (t, dt) => { C.dt = dt; C.airy = false; if (D.fly) C.you(S, null); else C.yours(S, { x: s.x, z: s.z, heading: s.heading });      // (by seaplane you are still in the air)
      for (const [n, p] of Object.entries(spots)) C.who(n, p); };
    // Over its town, from the side you will come in by.
    const g = ground(e.x, e.z), up = (r, h) => { const q = [e.x - sin(a - 0.35) * r, 0, e.z - cos(a - 0.35) * r]; q[1] = max(g + h, ...[-20, 0, 20].map(k => ground(q[0] + sin(a) * k, q[2] + cos(a) * k) + 27)); return q; }, back = up(150, 48), over = up(105, 36), town = [e.x, g + 4, e.z];
    return { black: true, sun: D.sun ?? 9.5, shots: [
      { s: 6.4, from: back, to: over, look: town, near: 100, fov: 50, title: NAMES[map], far: true, frame(t, dt) { all(t, dt); C.airy = true; } },
      ...talk(S, D.hi, { ...spots, You: { x: s.x, z: s.z, a: s.heading } }, 1.5, all, 2.2).map((q, i) => i ? q : { ...q, far: true }),
    ], end: C.end };
  };

  // ---- Into each town, all of you together, and what they make of it ----
  if (D && !home) {
    const way = track({ x: D.way.at(-2)[0], z: D.way.at(-2)[1] }, { x: D.ends.x, z: D.ends.z }), by = (u, off = 0) => { const q = way.at(max(0, min(way.long - 2.5, u))), on = min(0, u); return { x: q.x + sin(q.a) * on + cos(q.a) * off, z: q.z + cos(q.a) * on - sin(q.a) * off, a: q.a }; };
    out.town = S => {
      const all = L.friends(H()).filter(w => w !== 'Arvid' || map !== 'driftless'), spots = Object.fromEntries(all.map((w, i) => [w, { x: D.there[i][0], z: D.there[i][1], a: PI }])), m = by(way.long - 14), look = [m.x, ground(m.x, m.z) + 1, m.z], from = seat(look, 6.5, 1.35, m.a + 0.7, 3), e = by(way.long - 8);
      return { sun: D.sun ?? 10.5, shots: [
        { s: 5.2, from, look: (b => [b.x, ground(b.x, b.z) + 1, b.z])(by(way.long - 20)), lookTo: [e.x, ground(e.x, e.z) + 1, e.z], near: 3, fov: 48, start: () => S.sound('bell', 620), frame(t, dt) { C.dt = dt; const u = way.long - 30 + 5.6 * t; all.forEach((w, i) => C.ride(w, L.bikeOf(H(), w).build, by(u - 3.4 * i + 2, i % 2 ? 0.9 : -0.9), 6.2)); const q = by(u - 2.6, 0); C.you(S, { x: q.x, z: q.z, heading: q.a, v: 6.2 }, true); } },
        ...talk(S, D.talk, spots, 1.5, (t, dt) => { C.dt = dt; for (const w of all) C.away(w); for (const [w, p] of Object.entries(spots)) C.who(w, p); C.you(S, null); }, 2.2),
      ], end: C.end };
    };
  }
  // ---- While you were busy: what is the next road like? ----
  const A = L.ASKED[map];
  if (A) out.asked = S => {
    const P = [...PLACES[map] ?? [], ...SPOTS[map] ?? []].find(p => p.keep?.name === A.who), K = P && LOOKS[P.look], s = P && sin(P.a), c = P && cos(P.a), v = P && K.D / 2 + 1.5, q = A.at ?? { x: P.x + c * K.at[0] + s * v, z: P.z - s * K.at[0] + c * v, a: P.a };
    const off = (r, side) => ({ x: q.x + sin(q.a) * r + cos(q.a) * side, z: q.z + cos(q.a) * r - sin(q.a) * side, a: q.a + PI - atan2(side, r) * -1 }), spots = { [A.who]: q, Hank: off(3.1, 1.15), Pinion: off(3.1, -1.15) }, all = (t, dt) => { C.dt = dt; for (const [w, p] of Object.entries(spots)) C.who(w, p); C.you(S, null); };
    const look = [q.x + sin(q.a) * 1.2, ground(q.x, q.z) + 1.25, q.z + cos(q.a) * 1.2], from = seat(look, 7.5, 1.9, q.a + 1.05, 3.4);
    return { black: true, sun: 11, shots: [{ s: 2.8, from, to: from.map((n, i) => n + (look[i] - n) * 0.1), look, near: 3.4, fov: 56, far: true, title: 'Meanwhile', start() { C.keeper(A.who); }, frame: all }, ...talk(S, A.said, spots, 1.5, all, 2)], end: C.end };
  };
  // ---- Favors that come to something ----
  const job = id => L.LATER.find(j => j.id === id && j.map === map);
  if (job('arvid')) out.arvid = S => {       // Arvid, who hasn't ridden since fourth grade
    const j = job('arvid'), way = track(j.stand, { x: -124, z: -560 }), at = u => { const q = way.at(u), w = 0.4 * sin(u * 0.9) * max(0, 1 - u / 30); return { x: q.x + cos(q.a) * w, z: q.z - sin(q.a) * w, a: q.a + w * 0.5 }; }, m = way.at(13), n = way.at(20), eye = (q, r, up, turn) => seat([q.x, ground(q.x, q.z) + 1.1, q.z], r, up, q.a + turn, 3), [one, two] = [j.done.split('! ').slice(0, 2).join('! ') + '!', j.done.split('! ').slice(2).join('! ')];
    const ride = (u, v, dt) => { C.dt = dt; C.you(S, null); C.ride('Arvid', C.bikeOf('Arvid'), at(u), v); };
    return { shots: [
      { s: 4.6, from: eye(m, 6, 1.2, 0.5), look: [m.x, ground(m.x, m.z) + 1.1, m.z], near: 3, fov: 50, say: ['Arvid', one], frame(t, dt) { ride(1 + 2.5 * t, 2.5, dt); } },
      { s: 4.8, from: eye(n, 5, 1.7, PI - 0.3), look: [n.x, ground(n.x, n.z) + 1.1, n.z], lookTo: (q => [q.x, ground(q.x, q.z) + 1.1, q.z])(way.at(38)), near: 3, fov: 50, say: ['Arvid', two], start: () => S.sound('bell', 620), frame(t, dt) { ride(17 + 4 * t, 4, dt); } },
    ], end: C.end };
  };
  if (job('notes')) out.notes = S => {       // eight o'clock
    const T = job('notes').table, y = ground(T.x, T.z), L1 = { x: T.x, z: T.z - 0.85, a: 0, sit: 1 }, F1 = { x: T.x, z: T.z + 0.85, a: PI, sit: 1 }, all = (t, dt) => { C.dt = dt; C.who('Lucio', L1); C.who('Fiamma', F1); C.you(S, null); }, look = [T.x, y + 0.95, T.z], from = seat(look, 6, 1.6, PI / 2, 1.6), one = (p, words, who, side) => ({ s: long(words), ...(f => ({ from: f.from, look: f.look }))(face({ ...p, a: p.a + side }, 1.05, 2, 0)), near: 1.2, fov: 38, say: [who, words], frame: all });
    return { black: true, sun: 18.05, shots: [
      { s: 3.6, from, to: from.map((v, i) => v + (look[i] - v) * 0.2), look, near: 1.6, fov: 48, title: 'Eight o’clock', start() { C.keeper('Lucio'); }, frame: all },
      one(L1, 'I was here at six.', 'Lucio', 0.75), one(F1, 'I know. I can see you from the shop.', 'Fiamma', -0.75), one(L1, 'It isn’t a small cake.', 'Lucio', 0.75),
    ], end: C.end };
  };
  if (job('lookout')) out.lookout = S => {   // pie, after four years
    const t0 = job('lookout').there, p = { x: t0.x, z: t0.z, a: t0.a }, off = (r, side) => ({ x: p.x + sin(p.a) * r + cos(p.a) * side, z: p.z + cos(p.a) * r - sin(p.a) * side, a: p.a + PI + (side > 0 ? 0.35 : -0.35) }), spots = { Lettie: p, Hank: off(2.6, 1.3), Pinion: off(2.6, -1.3) }, all = (t, dt) => { C.dt = dt; for (const [w, q] of Object.entries(spots)) C.who(w, q); C.act('Lettie', 'offer'); C.pie(p); C.you(S, null); }, look = [p.x, ground(p.x, p.z) + 1.2, p.z];
    return { black: true, sun: 11, shots: [
      { s: 3.2, from: seat(look, 5.6, 1.5, p.a + 0.3, 1.8), look, near: 1.8, fov: 46, title: 'Ten minutes later', frame: all },
      ...talk(S, 'Lettie: “I’ve thought about this pie for four years.” Hank: “Is it good?” Lettie: “It’s cherry. I was thinking about apple.” Pinion: “They have apple.” Lettie: “Then I’m having two.”', spots, 1.42, all, 2),
    ], end: C.end };
  };
  if (job('una')) out.una = S => {           // off round the world
    const j = job('una'), way = track(j.to, { x: 62, z: -158 }), q0 = way.at(3), m = way.at(1), look = [q0.x, ground(q0.x, q0.z) + 1.2, q0.z], from = seat(look, 6.5, 1.7, m.a + PI - 0.35, 3), e = way.at(44), st = way.at(0), P = { x: st.x, z: st.z, a: st.a };
    return { shots: [
      { s: 4.6, ...(f => ({ from: f.from, look: f.look }))(face(P, 1.35, 3.2, 0.35)), near: 2, fov: 42, say: ['Una', j.done], frame(t, dt) { C.dt = dt; C.you(S, null); C.ride('Una', C.bikeOf('Una'), P, 0); C.load('Una'); } },
      { s: 6.6, from, look, lookTo: [e.x, ground(e.x, e.z) + 1.5, e.z], near: 3, fov: 44, title: 'Nineteen thousand miles', sub: 'to go', start: () => S.sound('bell', 620), frame(t, dt) { C.dt = dt; C.you(S, null); const v = min(6, 2 + t * 1.5); C.ride('Una', C.bikeOf('Una'), way.at(2 * t + (t < 2.7 ? 0.75 * t * t : 5.47 + 4 * (t - 2.7))), v); C.load('Una'); } },
    ], end: C.end };
  };

  if (home) {
    const P = L.HOME, z0 = -121.2, y = ground(-53, z0), hank = P.Hank, pinion = P.Pinion, stood = (t, dt, watch) => { C.airy = false; C.dt = dt; for (const [n, q] of [['Hank', hank], ['Pinion', pinion]]) C.who(n, watch ? { ...q, a: atan2(watch.x - q.x, watch.z - q.z), see: watch } : q); };
    // ---- The opening (Finn, 2027-01-01: "You just start off like on the plane and you're flying and ... your bike falls off the plane ... in like the second island you go to ... and you just keep flying ... and you just like get another bike and some supplies, and your friends give you some like coins") ----
    // Finn, 2027-01-02: "you still start on the airplane, which you all stole. it crashes, and you're all totally fine because you paraglide off the plane."
    // The three of you on the mail plane's lower wing, the bikes up on the top one, and nobody in its seat. Yours has one strap. Then out from under it, and the wing is yours to fly (arriving.js).
    out.open = S => {
      const A = { x: 560, z: -560, a: 0.35 }, V = 24, H0 = 130 + max(...[0, 120, 240, 360, 480, 600].map(u => ground(A.x + sin(A.a) * u, A.z + cos(A.a) * u))), s = sin(A.a), c = cos(A.a), WHO = [['Hank', 1.35], ['Pinion', -1.35], ['you', -2.5]], MINE = [-2.1, 2.98, 0.05]; let T0 = 0, off = null;
      const plane = t => { const u = V * (T0 + t); return { x: A.x + s * u, y: H0 + 0.7 * sin((T0 + t) * 0.8), z: A.z + c * u, a: A.a, roll: 0.035 * sin((T0 + t) * 0.6) }; }, out_ = (p, [x, y, z]) => [p.x + c * x + s * z, p.y + y, p.z - s * x + c * z];
      // A shot that goes along with it. from, look: metres to its left, up and ahead (e: 0 to 1 through the shot).
      const air = (len, from, look, more = {}) => { const q = { s: len, from: [0, H0, 0], look: [0, H0, 9], near: 30, ...more, start() { more.start?.(); }, frame(t, dt) { C.dt = dt; C.airy = true; C.you(S, null); const p = plane(t), e = t / len; C.plane(p, WHO, off ? null : MINE); q.from.splice(0, 3, ...out_(p, from(e))); q.look.splice(0, 3, ...out_(p, look(e))); more.each?.(t, p, q); if (t + dt >= len && !q.past) { q.past = 1; T0 += len; } } }; const p = out_(plane(0), from(0)), l = out_(plane(0), look(0)); q.from = p; q.look = l; return q; };
      const one = (x, side) => [e => [x + side, 1.95, 3.1 - 0.25 * e], () => [x, 1.7, 0.3]];
      return { black: true, sun: 11.2, shots: [
        air(4.6, e => [13 - 4 * e, 5.5 - 1.5 * e, 17 - 3 * e], () => [0, 1.6, 0], { far: true, fov: 46, title: 'No Hurry', sub: 'It’s mostly about bikes', start: () => S.sound('whoosh') }),
        air(3.1, ...one(1.35, 0.7), { fov: 42, say: ['Hank', 'Have you heard about the Echelon, man?'] }),
        air(3.1, ...one(-2.5, -0.7), { fov: 42, say: ['You', 'Every day for a month. It isn’t real.'] }),
        air(3, ...one(-1.35, 0.5), { fov: 42, say: ['Pinion', 'It’s an island. We’re going.'] }),
        air(3.4, ...one(1.35, 0.7), { fov: 42, say: ['Hank', 'We quit our jobs! You did too! Was that right?'] }),
        air(2.2, () => [-5.4, 3.9, 2.2], () => [-2.1, 3.3, 0], { fov: 44, start: () => S.sound('clank'), each(t, p) { if (t > 1.1 && !off) { off = { t: 0, p: out_(p, MINE) }; S.sound('ting', 620, 0.1); } if (off) { off.t = t - 1.1; C.falling(off.p[0] + s * V * 0.8 * off.t, off.p[1] - 3.2 * off.t ** 2, off.p[2] + c * V * 0.8 * off.t, A.a, off.t); } } }),
        { s: 3.2, far: true, near: 30, fov: 52, from: [0, H0, 0], look: [0, H0 - 40, 5], say: ['Pinion', 'That was your bike. Who’s flying?'], start() { S.sound('whoosh'); S.sound('bell', 620); }, frame(t, dt) { C.dt = dt; C.airy = true; C.you(S, null); C.plane(plane(t), WHO, null); const u = V * T0 + 11 * t, x = A.x + s * u, z = A.z + c * u, y = H0 - 8 - 9 * t - 2.2 * t * t; C.falling(x, y, z, A.a, 1.3 + t); this.from.splice(0, 3, x - s * (2.6 + 0.7 * t) + c * 1.2, y + 2.4 + 1.1 * t, z - c * (2.6 + 0.7 * t) - s * 1.2); this.look.splice(0, 3, x, y - 1, z); if (t + dt >= 3.2 && !this.past) { this.past = 1; T0 += 3.2; } } },
        air(3, e => [1.9 - 0.3 * e, 3.3, 4.2], () => [0, 1.9, 0.4], { fov: 46, say: ['Hank', 'I thought you were.'], start: () => C.falling(0, -300, 0, 0, 0) }),
        // It goes down without you.
        { s: 4.4, far: true, near: 30, fov: 52, from: [0, H0, 0], look: [0, H0 - 5, 20], start() { S.sound('whoosh'); }, frame(t, dt) { C.dt = dt; C.airy = true; C.you(S, null); if (!this.cut) { this.cut = 1; C.unplane(); } const u = V * T0 + 10 * t, x = A.x + s * u, z = A.z + c * u, y = H0 - 1.1 * t, at = (l, up, f) => [x + c * l + s * f, y + up, z - s * l + c * f], go = 22 + 17 * t, P = at(9 + 3 * t, -4 - 3.4 * t - 1.1 * t * t, go); C.plane({ x: P[0], y: P[1], z: P[2], a: A.a + 0.05 * t, roll: -0.3 - 0.08 * t, nose: 0.16 + 0.05 * t }, [], null);
          for (const [n, l, up, f, r] of [['Hank', 6.5, -1.5, 9, 0.14], ['you', -0.5, -4.5, 5, 0.02], ['Pinion', -7.5, -2.5, 8, -0.12]]) { const q = at(l, up, f); C.wing(n, { x: q[0], y: q[1], z: q[2], a: A.a, roll: r + 0.05 * sin(t * 1.3 + l) }); } this.from.splice(0, 3, ...at(2, 2.5, -15)); this.look.splice(0, 3, ...at(0, -3, 20)); } },
      ], end: C.end };
    };
    // ---- Somebody's bus stop: one bike for three ----
    out.lend = S => {
      const Q = STOP, off = (l, f, turn = 0) => ({ x: Q.x + cos(Q.a) * l + sin(Q.a) * f, z: Q.z - sin(Q.a) * l + cos(Q.a) * f, a: Q.a + turn }), P = off(0, 2.2, PI), B = off(1.3, 2, PI / 2 + 0.2), spots = { [WHOSE]: P, Hank: off(1.5, -0.7, -0.15), Pinion: off(-1.4, -0.6, 0.2), you: off(0.1, -0.9) }, all = (t, dt) => { C.airy = false; C.dt = dt; C.unplane(); C.you(S, null); C.lent(B); for (const [n, p] of Object.entries(spots)) C.who(n, p); }, m = off(0.3, 0.8), look = [m.x, ground(m.x, m.z) + 1, m.z];
      return { black: true, sun: 11.4, shots: [{ s: 3, from: seat(look, 7, 1.8, Q.a + PI / 2, 2.4), look, near: 2.4, fov: 48, far: true, title: 'A bus stop', sub: 'Near Clearanceville', frame: all },
        ...talk(S, 'Hank: “Have you heard about the Echelon?” Mr. Purcell: “No such place. I’ve looked.” You: “Thank you.” Pinion: “Is that your bike?” Mr. Purcell: “Take it. I get the bus.” Hank: “For all three of us?” Pinion: “Yes.”', { ...spots, You: spots.you }, 1.5, all, 2.2)], end: C.end };
    };
    // ---- In town, all three of you, and what is in their pockets ----
    out.pockets = S => {
      const Y = { x: -52.9, z: -118.4 }, by = { ...Y, a: atan2(-53 - Y.x, -115 - Y.z) }, M = { x: -56.2, z: -119.6 }, mr = { ...M, a: atan2(Y.x - M.x, Y.z - M.z) }, town = (t, dt) => { stood(t, dt, Y); C.you(S, null); C.who('you', by); C.who(WHOSE, mr); C.lent({ x: M.x - 1.1, z: M.z - 0.3, a: 1.2 }); }, f = (p, r, side, up = 1.5) => (q => ({ from: q.from, look: q.look, to: q.from.map((v, i) => v + (q.look[i] - v) * 0.06) }))(face(p, up, r, side));
      return { black: true, sun: 11.8, shots: [
        { s: 2.8, black: true, ...(q => ({ from: seat(q, 6.4, 1.5, PI + 0.25, 2), look: q }))([P.pile.x, y + 1.1, P.pile.z - 1]), near: 2, fov: 50, far: true, title: 'Clearanceville', start: () => S.sound('bell', 620), frame: town },
        { s: 2.8, ...f(mr, 2.3, 0.35), near: 0.9, fov: 38, say: [WHOSE, 'The bus was quicker.'], frame: town },
        { s: 2.6, ...f({ ...hank, a: atan2(Y.x - hank.x, Y.z - hank.z) }, 2.4, -0.3), near: 0.9, fov: 38, say: ['Hank', 'We turned out our pockets. Twice, to be sure.'], start: () => C.act('Hank', 'offer'), frame: town },
        { s: 3.4, ...f({ ...pinion, a: atan2(Y.x - pinion.x, Y.z - pinion.z) }, 2.3, 0.3), near: 0.9, fov: 38, say: ['Pinion', 'Twenty caps, a button, and a pile of old frames.'], start: () => S.sound('pickup'), frame: town },
      ], end: C.end };
    };
    // ---- Your bike coming together, a part at a time ----
    out.built = S => {
      const Q = { x: -53.6, z: -119.6 }, g = ground(Q.x, Q.z), at = (a, r, up) => [Q.x + sin(a) * r, g + up, Q.z + cos(a) * r], tower = [L.CAMP.x, ground(L.CAMP.x, L.CAMP.z) + 7, L.CAMP.z], a0 = PI * 0.72, a1 = PI * 1.28; let n = 0;
      return { shots: [
        { s: 6.6, from: at(a0, 3, 1.05), to: at(PI, 3, 1.15), look: [Q.x, g + 0.95, Q.z], near: 1.4, fov: 40, start() { C.hide(['pile', 'frames']); }, frame(t, dt) { stood(t, dt, Q); C.you(S, null); const k = C.assemble(Q, PI / 2, t / 5.6, dt); if (k > n) { n = k; S.sound('ting', 420 + 45 * n, 0.09); } } },
        { s: 3.4, from: at(PI + 0.2, 4.6, 1.5), to: at(PI + 0.1, 4.2, 1.45), look: [Q.x - 0.2, g + 1, Q.z + 2], near: 4, fov: 46, say: ['Pinion', 'That’s a bike.'], start() { C.act('Hank', 'cheer'); }, frame(t, dt) { stood(t, dt, Q); C.you(S, null); C.assemble(Q, PI / 2, 2, dt); } },
        { s: 5, from: [tower[0] - 40, tower[1] + 26, tower[2] - 46], to: [tower[0] - 26, tower[1] + 18, tower[2] - 32], look: tower, far: true, near: 12, fov: 46, say: ['Pinion', 'We’re camping up there tonight. No hurry.'], frame(t, dt) { C.dt = dt; } },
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
      const crew = ['Tilly', 'Pinion', 'Hank', ...L.friends(H()).filter(w => w === 'Arvid')], x0 = -70, u = (i, t) => x0 + 4.6 * t - i * 2.4;
      return { black: true, sun: 16.4, shots: [
        { s: 5.2, from: [-58, y + 1.1, z0 - 5.2], to: [-52, y + 1.2, z0 - 5.4], look: [-66, y + 1, z0], lookTo: [-52, y + 1, z0], near: 4, fov: 50, start: () => S.sound('bell', 620), frame(t, dt) { C.dt = dt; crew.forEach((w, i) => C.ride(w, C.bikeOf(w), { x: u(i + 1, t), z: z0 + 0.8 * (i % 2 ? 1 : -1), a: PI / 2 }, 4.6)); C.you(S, { x: u(0, t), z: z0, heading: PI / 2, v: 4.6 }, true); } },
        { s: 8.4, from: [-60, y + 2.4, z0 + 0.4], to: [-72, y + 24, z0 - 10], look: [-40, y + 1.4, z0], lookTo: [30, y + 10, z0 + 20], near: 14, fov: 54, title: 'No Hurry', sub: 'That’s the whole way round', frame(t, dt) { C.dt = dt; const T = 5.2 + t; crew.forEach((w, i) => C.ride(w, C.bikeOf(w), { x: u(i + 1, T), z: z0 + 0.8 * (i % 2 ? 1 : -1), a: PI / 2 }, 4.6)); C.you(S, { x: u(0, T), z: z0, heading: PI / 2, v: 4.6 }, true); } },
      ], end: C.end };
    };
  }
  return out;
}
