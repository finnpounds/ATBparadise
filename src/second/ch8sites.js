// Everything that is broken in chapter eight of Second Best Day Ever, one thing a place: where it is, how it looks broken (put), and the mending of it
// (mend), which is always the same wrench and never the same thing. Whoever lives there is sure it has always been like that. ch8.js plays them, in
// any order. set(k) on what put gives: 0 broken, 1 mended, and everything between, because the wrench stops where you let go of it.
import * as THREE from 'three';
import { solid, B, C, dice, tree } from './props.js';
import { MADE, PLAYERS, TOWN, TRAVELER, CITY } from './cast.js';
import { turnIt, hide, smooth, wrench } from './ch8kit.js';
import { stop, put as hold } from './statues.js';
import { OPEN_CABIN, boxes } from '../lifts.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lam = (color, o) => new THREE.MeshLambertMaterial({ color, ...o });
const CROWD = TOWN.shopper, { murph, clerk, bev, pell, captain } = MADE, { kenlord9000: ken, hedge, wrongshoes, guest7 } = PLAYERS;
// Lines said on the way through, each once: [how far, words].
const cues = (K, list) => { const left = [...list]; return k => { if (left.length && k >= left[0][0]) K.say(left.shift()[1]); }; };
// Small things that fly off and come to rest: leaves, turf. go(at, n, spread).
function bits(D, n, geo, colors) {
  const m = new THREE.InstancedMesh(geo, lam(0xffffff, { side: THREE.DoubleSide }), n), o = new THREE.Object3D(), L = Array.from({ length: n }, () => null), c = new THREE.Color(); let i = 0; m.frustumCulled = false; m.castShadow = true;
  for (let j = 0; j < n; j++) { m.setColorAt(j, c.setHex(colors[j % colors.length])); o.scale.setScalar(0); o.updateMatrix(); m.setMatrixAt(j, o.matrix); } o.scale.setScalar(1); D.S.add(m);
  D.S.par((function* () { for (;;) { const dt = yield; let any = false; L.forEach((q, j) => { if (!q || q.down) return; any = true; q.vy = Math.max(-q.fall, q.vy - 6 * dt); q.t += dt; q.x += (q.vx + 0.5 * Math.sin(q.t * 2.3 + j)) * dt; q.z += (q.vz + 0.5 * Math.cos(q.t * 1.9 + j)) * dt; q.y += q.vy * dt; const y = D.height(q.x, q.z, true) + 0.03; if (q.y < y) { q.y = y; q.down = true; } o.position.set(q.x, q.y, q.z); o.rotation.set(q.down ? 0.1 : q.t * 2 + j, j, q.down ? 0 : q.t * 1.4); o.updateMatrix(); m.setMatrixAt(j, o.matrix); }); if (any) m.instanceMatrix.needsUpdate = true; } })());
  return (at, many = 1, wide = 1, fall = 1.4) => { while (many-- > 0) { L[i++ % n] = { x: at.x + (Math.random() - 0.5) * wide, y: at.y + (Math.random() - 0.5) * wide * 0.6, z: at.z + (Math.random() - 0.5) * wide, vx: Math.random() - 0.5, vz: Math.random() - 0.5, vy: Math.random(), t: 0, fall }; } };
}
const LEAF = new THREE.PlaneGeometry(0.13, 0.1);
// The gondola's cabins on the way up, people in the lowest of them, and none by the time they come out. on(): the hill is gone, and they ride on.
export function cabins(D, l) {
  const { S } = D, n = 5, m = new THREE.InstancedMesh(boxes(OPEN_CABIN), l.hung.material, n), o = new THREE.Object3D(), gap = 24; m.frustumCulled = false; m.castShadow = true; S.add(m); l.hung.visible = false; S.later(() => { l.hung.visible = true; });
  const riders = Array.from({ length: n }, (_, i) => D.folk([TRAVELER, PLAYERS.quiet_please, TRAVELER, CROWD, TRAVELER][i], 0, 0, 0, { rest: 0 })); let t = 0, through = false;
  S.par((function* () { for (;;) { t += yield; for (let i = 0; i < n; i++) { const s = (t * 3.4 + i * gap) % (n * gap), p = l.rope.at(s), F = riders[i]; o.position.set(p.x, p.y, p.z); o.rotation.y = p.heading; o.updateMatrix(); m.setMatrixAt(i, o.matrix); F.g.visible = through || s < 50; Object.assign(F.want, { x: p.x, z: p.z, face: p.heading + Math.PI / 2 }); F.y = p.y - 3.68; } m.instanceMatrix.needsUpdate = true; } })());
  return { on() { through = true; } };
}
// The post a person mends from, and the way they look, from a place's `mend`.
const face = (x, z, tx, tz) => ({ x, z, face: Math.atan2(tx - x, tz - z) });

export const SITES = [
  // ---- The sky has come loose. A bolt in the square; the wrench turns the day and the year. ----
  { id: 'sky', need: true, goal: 'The sky has come loose. There is a bolt in the square', at: P => face(P.square.x + 6, P.square.z + 6, P.square.x + 6, P.square.z - 40),
    put(K, o) { return { set() {} }; },
    *mend(K) {
      const { D } = K, { S, sound } = D, p = this.at(D.P), h0 = K.hour, m0 = K.month, to = D.off(p, 1.6); to.y += 1;
      const left = D.off(p, 4.6, 3.1), right = D.off(p, 5.2, -2.7), far = D.off(p, 6.6, 1.6);
      const A = K.round([[ken, left.x, left.z], [hedge, far.x, far.z], [murph, right.x, right.z]], to), up = D.off(p, 60); up.y += 40; A.forEach(F => F.see([up.x, up.y, up.z]));
      // From wherever it had got to, as many whole days and what is left of the year, to a clear night in July.
      const months = ((4.5 - m0 + 12) % 12) + (((4.5 - m0 + 12) % 12) < 3.5 ? 12 : 0), hours = 24 * 7 + ((2.4 - h0 + 24) % 24), say = cues(K, [[0.08, 'kenlord9000: its thursday'], [0.24, 'hedge: its thursday again'], [0.42, 'Murph: That was my birthday.'], [0.66, 'hedge: go back a bit'], [0.86, 'kenlord9000: stop. there. no.']]);
      S.dark = 1; let last = 0;
      D.sun(K.up); D.clock(h0); D.host.month(m0);
      const T = yield* turnIt(D, p, { strokes: 9, pitch: 0.13, fov: 68, words: 'Hold to turn it. All of it', look: [0.7, 0.4], pull: 0.95, back: 0.26, each(k, dt, pull) {
        K.hour = (h0 + hours * k) % 24; K.month = (m0 + months * k) % 12; K.wrong = 1 - smooth((k - 0.72) / 0.28); D.clock(K.hour); D.host.month(K.month); say(k);
        const wheel = Math.floor(k * 84); if (wheel !== last) { last = wheel; sound.tone({ type: 'triangle', freq: 330 + 260 * k + 30 * (wheel % 3), len: 0.09, vol: 0.03, wet: 0.3 }); }
      } });
      K.mend('sky'); K.settled(2.4); K.hour = 2.4; K.month = 4.5;
      yield* S.wait(1.1); sound.song('owl', -0.4, 30);
      // It has stopped, and it's a summer night. They look at it for a while.
      T.stop(); A.forEach(F => F.see([up.x, up.y, up.z])); S.wide(true);
      const him = K.him(p.x, p.z, p.face); him.see([up.x, up.y, up.z]); T.bolt.root.visible = true; const w = S.add(wrench()); him.want.hands = [[-0.24, 0.82, 0.2], null]; him.tick = () => { him.hand(0, w.position); w.quaternion.setFromEuler(new THREE.Euler(0, him.want.face + 1.2, -1.2, 'YXZ')); };
      yield* S.shot(K.see(p, [-3.6, -1.3, 1.35], [8, 0.6, 3.2], 58), K.see(p, [-4.6, -1.3, 1.7], [8, 0.6, 5], 58), 5.5);
      yield* K.line('hedge: it was kind of nice'); yield* S.line('Murph: You have to pick one.'); yield* S.wait(0.8);
      yield* S.fade(1, 0.7);
    } },

  // ---- A tree is growing through the station. ----
  { id: 'station', need: true, goal: 'Something is wrong at the station', at: P => face(P.station.x + 17.4, P.station.z + 2, P.station.x, P.station.z),
    put(K) {
      const { D } = K, { P } = D, x = P.station.x + 3.3, z = P.station.z - 1.6, y = D.height(P.station.x + 10, z) + 0.33, H = 12.5;
      const T = K.keep('maple', () => tree({ h: H, leaves: 1, seed: 8, color: 0x7da03c })), R = K.keep('hole', () => { const r = dice(5), out = []; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283, q = 0.62 + r() * 0.16; out.push([B(0.2, 0.045, 0.75 + r() * 0.5), [0x9c9384, 0x8c8274, 0xb98f58][i % 3], q * Math.sin(a), 0.1 + r() * 0.2, q * Math.cos(a), -0.55 - r() * 0.6, a, 0]); } const g = new THREE.Group(); g.add(solid(out)); for (const c of g.children) for (const m of c.children) m.rotation.order = 'YXZ'; return g; });
      T.position.set(x, y, z); T.rotation.y = 0.6; R.position.set(x, y + 4.68, z);
      const o = { x, y, z, H, T, R, set(k) { const e = smooth(k), s = lerp(1, 0.062, e); T.scale.set(lerp(1, 0.09, e), s, lerp(1, 0.09, e)); const q = smooth((k - 0.62) / 0.3); R.scale.set(lerp(1, 0.6, q), lerp(1, 0.12, q), lerp(1, 0.6, q)); R.visible = k < 0.97; }, top: () => V(x, y + H * T.scale.y * 0.75, z) };
      o.set(K.is('station') ? 1 : 0); return o;
    },
    *mend(K, o) {
      const { D } = K, { S, sound } = D, p = this.at(D.P), foot = V(o.x, o.y + 1.6, o.z), leaves = bits(D, 260, LEAF, [0x7da03c, 0x8fb04a, 0x6b8f34, 0xb5b04a]);
      const cl = D.folk(clerk, o.x + 1.0, o.z - 2.6, Math.PI / 2, { rest: 3 }); cl.y = o.y; cl.see([p.x, D.height(p.x, p.z) + 1.6, p.z]);
      const a = D.off(p, 3.4, 3), b = D.off(p, 4.4, -2.9), c = D.off(p, 6, -4.1), crew = K.round([[ken, a.x, a.z], [murph, b.x, b.z], [hedge, c.x, c.z]], foot);
      const say = cues(K, [[0.06, 'Clerk: The tree on platform one is delayed.'], [0.25, 'kenlord9000: other way'], [0.45, 'hedge: have you tried watering it'], [0.68, "Clerk: It's always been there. We go round."], [0.88, 'Murph: It was smaller yesterday.']]);
      S.dark = 1; let was = 0;
      const T = yield* turnIt(D, p, { strokes: 6, pitch: 0.1, fov: 66, each(k, dt, pull) {
        o.set(k); say(k); if (pull && (was += dt) > 0.12) { was = 0; leaves(o.top(), 4, 4.5 * (1 - k) + 1); sound.tone({ type: 'sawtooth', freq: 95 - 30 * k + Math.random() * 20, to: 60, len: 0.16, vol: 0.03, noise: 0.3 }); }
      } });
      K.mend('station'); o.set(1); sound.thunk(); yield* S.wait(0.9); T.stop(); S.wide(true);
      // What is left of it, on the platform, and the clerk looking down at it.
      cl.want.x = o.x + 0.25; cl.want.z = o.z - 1.25; cl.want.face = 0; cl.see([o.x, o.y + 0.5, o.z]); cl.want.rest = 1;
      const eye = V(o.x + 3.6, o.y + 1.35, o.z + 1.5), aim = V(o.x + 0.1, o.y + 0.78, o.z - 0.5);
      S.par(S.shot([eye, aim, 40], [eye.clone().add(V(-0.7, -0.1, -0.2)), aim, 38], 7));
      yield* S.wait(1.6); cl.want.talk = 1; yield* S.line('Clerk: The tree on platform one has departed.'); cl.want.talk = 0; yield* S.wait(0.5); cl.do('nod'); yield* S.wait(1);
      yield* S.fade(1, 0.7);
    } },

  // ---- The gondola goes into a hill and comes out with fewer people. ----
  { id: 'hill', need: true, goal: 'Someone moved a hill in front of the gondola', near: 27, R: 16,
    line: () => (window.lifts ?? []).find(l => /Town Gondola/.test(l.name)),
    at() { const l = this.line(), c = this.mid(); if (!l) return face(c.x + 31, c.z + 15, c.x, c.z); return face(...on(l, 11, 5.6), ...on(l, 52, 0)); },
    mid() { const l = this.line(), q = l ? l.rope.at(50) : { x: -120, y: 48, z: -228, heading: 0 }; return q; },
    put(K) {
      const { D } = K, q = this.mid(), g = D.height(q.x, q.z), R = this.R, H = q.y - g + 4;
      const hill = K.keep('hill', () => {
        let tone = 1; const green = new THREE.Color(0x72a042), r = dice(9), geo = new THREE.IcosahedronGeometry(1, 9), P = geo.attributes.position, col = [], c = new THREE.Color(), v = V(0, 0, 0);
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const a = Math.atan2(v.x, v.z), e = v.y, w = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7), f = 1 + 0.05 * Math.sin(v.x * 9) * Math.cos(v.z * 8); P.setXYZ(i, v.x * R * w * (v.y < 0 ? 1 / Math.max(0.35, Math.hypot(v.x, v.z)) : 1), (e < 0 ? e * 0.9 : e ** 0.85) * H * f, v.z * R * w * (v.y < 0 ? 1 / Math.max(0.35, Math.hypot(v.x, v.z)) : 1)); }
        geo.computeVertexNormals(); for (let i = 0; i < P.count; i++) { if (i % 3 === 0) tone = 0.9 + 0.2 * r(); c.set(0x6b4e33).lerp(green, smooth((P.getY(i) + 0.6) / 1.6)).multiplyScalar(tone); col.push(c.r, c.g, c.b); }
        geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); m.castShadow = m.receiveShadow = true;
        const G = new THREE.Group(), list = []; G.add(m);
        for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = R * (0.1 + 0.6 * r()), y = H * Math.sqrt(Math.max(0, 1 - (d / R) ** 2)) - 0.7, h = 3.4 + 2.6 * r(); list.push([C(0.11, 0.17, 1, 6), 0x5b4a3c, d * Math.sin(a), y + 0.5, d * Math.cos(a)], [new THREE.ConeGeometry(h * 0.27, h * 0.55, 7), 0x3f6b3c, d * Math.sin(a), y + 0.7 + h * 0.27, d * Math.cos(a)], [new THREE.ConeGeometry(h * 0.2, h * 0.45, 7), 0x47753f, d * Math.sin(a), y + 0.7 + h * 0.6, d * Math.cos(a)]); }
        G.add(solid(list)); return G;
      });
      const o = { q, g, R, H, hill, set(k) { hill.position.set(q.x, g - 0.5 - (H + 7) * smooth(k), q.z); hill.visible = k < 0.995; } };
      o.set(K.is('hill') ? 1 : 0); return o;
    },
    *mend(K, o) {
      const { D } = K, { S, sound } = D, p = this.at(D.P), l = this.line(), turf = bits(D, 120, new THREE.DodecahedronGeometry(0.16, 0), [0x6f9a3f, 0x7a5a3a, 0x5d4630]);
      const a = D.off(p, 3.8, 2.7), b = D.off(p, 4.2, -2.5), c = D.off(p, 6.4, 3.4), e = D.off(p, 6.6, -4.2), base = V(...(([x, z]) => [x, D.height(x, z) + 1.5, z])(on(l, 38, 2))), crew = K.round([[murph, a.x, a.z], [ken, b.x, b.z], [hedge, c.x, c.z]], base);
      const B0 = D.folk(bev, e.x, e.z, p.face + Math.PI, { rest: 1 }); B0.see([p.x, D.height(p.x, p.z) + 1.6, p.z]);
      const ride = l && cabins(D, l), say = cues(K, [[0.04, 'Bev: Six go in. Four come out.'], [0.2, "Bev: It's always been like that."], [0.4, 'kenlord9000: maybe its full'], [0.62, 'Murph: I went in once.'], [0.82, 'hedge: and??']]);
      // Who went in: in a line, in the dark, waiting. They are there all along.
      const lost = Array.from({ length: 5 }, (_, i) => { const t = (i - 2) * 1.25, F = D.folk(TRAVELER, o.q.x + 1.5 + t * 0.35, o.q.z + 1 + t, Math.PI * 0.95, { rest: [3, 1, 0, 2, 3][i] }); return F; });
      S.dark = 1; let was = 0;
      const T = yield* turnIt(D, p, { strokes: 7, pitch: 0.12, fov: 66, heavy: 1.5, words: 'Hold to lower the hill', each(k, dt, pull) {
        o.set(k); say(k); if (pull && (was += dt) > 0.09) { was = 0; const w = Math.random() * 6.28, r = o.R * 0.95; turf(V(o.q.x + r * Math.sin(w), o.g + 1.4 + Math.random(), o.q.z + r * Math.cos(w)), 2, 2, 7); sound.tone({ type: 'sine', freq: 46 + Math.random() * 14, len: 0.24, vol: 0.16, noise: 0.5 }); D.input.rumble(0.4, 0.5, 120); }
      } });
      K.mend('hill'); o.set(1); sound.land(0.8); yield* S.wait(1); T.stop(); S.wide(true); ride?.on();
      lost.forEach((F, i) => { if (i) F.see([p.x, D.height(p.x, p.z) + 1.6, p.z]); });
      const f = lost[0].at(), eye = D.ground(f.x + 6.2, f.z + 0.6, 1.5), aim = V(f.x + 0.4, f.y + 1.15, f.z + 1.9);
      S.par(S.shot([eye, aim, 46], [eye.clone().add(V(-1, 0.05, 0.2)), aim, 42], 8)); yield* S.wait(1.7);
      lost[2].want.talk = 1; yield* S.line('Is this the top?'); lost[2].want.talk = 0; yield* S.wait(1.3); lost.forEach((F, i) => { if (i % 2) F.do('shrug'); }); yield* S.wait(1.4);
      yield* S.fade(1, 0.7);
    } },

  // ---- The covered bridge throws you six feet in the air, and there's a line for it. They vote. ----
  { id: 'bridge', need: true, goal: 'The covered bridge has a problem', keep: true,
    ends(D) { const q = D.world.BRIDGES?.filter(b => /West Road/.test(b.name))[0] ?? { a: [D.P.bridge.x + 14, D.P.bridge.z], b: [D.P.bridge.x - 14, D.P.bridge.z] }; const l = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), u = [(q.b[0] - q.a[0]) / l, (q.b[1] - q.a[1]) / l]; return { a: q.a, b: q.b, l, u, face: Math.atan2(u[0], u[1]) }; },
    at(P, D) { const e = this.ends(D); return { x: e.b[0] + e.u[0] * 6.5 - e.u[1] * 4.2, z: e.b[1] + e.u[1] * 6.5 + e.u[0] * 4.2, face: Math.atan2(-e.u[0] * 5 + e.u[1] * 3.4, -e.u[1] * 5 - e.u[0] * 3.4) }; },
    put(K) { return { e: this.ends(K.D), set() {} }; },
    // Out in the game: whoever comes out of the far end at any speed goes up.
    watch(K, o) { const { D } = K, { b, S, sound } = D, e = o.e; let inside = false; return () => { const u = (b.x - e.a[0]) * e.u[0] + (b.z - e.a[1]) * e.u[1], v = Math.abs(-(b.x - e.a[0]) * e.u[1] + (b.z - e.a[1]) * e.u[0]), go = b.vx * e.u[0] + b.vz * e.u[1]; const now = v < 3 && u > 1 && u < e.l - 0.6; if (inside && !now && v < 3 && Math.abs(go) > 2.4 && (go > 0 ? u >= e.l - 0.6 : u <= 1)) { b.vy = 6; b.y += 0.05; b.grounded = false; sound.boing(); D.input.rumble(0.9, 0.6, 220); if (!K.whee) { K.whee = 1; K.say('kenlord9000: YES'); } } inside = now; }; },
    line(K, o, n = 4) { const { D } = K, e = o.e, who = [guest7, PLAYERS.quiet_please, TRAVELER, TRAVELER].slice(0, n); return who.map((w, i) => { const s = -1.6 - i * 1.5, F = D.folk(w, e.a[0] + e.u[0] * s - e.u[1] * 3.3, e.a[1] + e.u[1] * s + e.u[0] * 3.3, e.face, { rest: [0, 2, 3, 1][i] }); if (w.at) F.tag(w.name); return F; }); },
    *mend(K, o) {
      const { D } = K, { S, sound } = D, p = this.at(D.P, D), e = o.e, along = (s, v = 0) => [e.a[0] + e.u[0] * s - e.u[1] * v, e.a[1] + e.u[1] * s + e.u[0] * v];
      // Where they stand: on the grass by the far end, and one of them has gone offline with a hand up.
      const spots = [[7.5, -3.6], [9, -4.6], [10.7, -2.6], [12.2, -4.8], [13.2, -2.5]].map(([s, v]) => along(e.l + s, v)), mouth = V(...[along(e.l + 0.5)[0], D.height(...along(e.l)) + 1.4, along(e.l + 0.5)[1]]);
      const crew = K.round([[murph, ...spots[0]], [ken, ...spots[2]], [clerk, ...spots[4]]], mouth), g7 = D.folk(guest7, ...spots[1], D.toward(...spots[1], mouth.x, mouth.z)), tr = D.folk(TRAVELER, ...spots[3], D.toward(...spots[3], mouth.x, mouth.z), { rest: 2 });
      g7.tag(guest7.name); K.who['Guest 7'] = g7; g7.want.hands = [[-0.29, 1.98, 0.1], null]; S.par((function* () { yield* S.wait(1.2); stop(g7); })());
      const out = (who, parts, name, v = 7) => { const c = D.cyclist(who, parts); c.go([along(e.l - 15), along(e.l + 30, 0.4)], { v }); c.v = v; c.air = 0; c.up = 0; c.high = 0; S.par((function* () { for (;;) { const dt = yield, u = (c.x - e.a[0]) * e.u[0] + (c.z - e.a[1]) * e.u[1]; if (!c.gone && u > e.l - 0.4) { c.gone = 1; c.up = 6; sound.boing(); } if (c.up || c.air > 0) { c.up -= 9.81 * dt; c.air = Math.max(0, c.air + c.up * dt); if (!c.air) { c.up = 0; sound.land(0.5); } } if (c.air) { c.g.position.y += c.air; c.g.rotation.x -= 0.06 * c.up; } } })()); return c; };
      // One goes, so that everybody can see what the trouble is.
      S.dark = 1; S.wide(true); const side = along(e.l + 7, 9.5), eye = D.ground(...side, 1.5), aim = V(...[along(e.l + 2.6)[0], mouth.y + 0.7, along(e.l + 2.6)[1]]);
      S.par(S.shot([eye, aim, 52], [eye.clone().add(V(0, 0.2, 0)), aim, 50], 6)); const first = out(hedge, CITY[1], 'hedge'); yield* S.fade(0, 0.5); yield* S.until(() => first.gone, 8); yield* S.wait(0.35); K.say('hedge: again'); yield* S.wait(1.6);
      yield* S.fade(1, 0.5); S.wide(false); first.g.visible = false; const h2 = K.round([[hedge, ...along(e.l + 15.2, -4)]], mouth);
      let voted = 0; const T = yield* turnIt(D, p, { strokes: 4, upto: 0.22, pitch: 0, fov: 62, done: false, words: 'Hold to fix the bridge', each(k) { if (k > 0.05 && !voted) { voted = 1; K.say('kenlord9000: wait. wait wait wait'); } } }); yield* S.wait(1); yield* S.fade(1, 0.5);
      const everyone = [...crew, ...h2, tr]; T.stop(); S.wide(true); S.par(S.fade(0, 0.6));
      // The vote.
      const mid = along(e.l + 10.4, -4), from = D.ground(...along(e.l + 8.4, 1.8), 1.55), at = V(mid[0], D.height(...mid) + 1.45, mid[1]);
      const him = K.him(...along(e.l + 5.4, -3), D.toward(...along(e.l + 5.4, -3), ...mid));
      S.par(S.shot([from, at, 56], [from.clone().lerp(at, 0.08), at, 54], 9)); crew[0].see([mid[0], at.y, mid[1]]); crew[0].want.face = D.toward(...spots[0], ...spots[3]);
      yield* S.line('Murph: All in favor of the bridge.'); for (const F of everyone) { F.put?.(); F.want.hands = [[-0.3, 1.97 + 0.05 * Math.random(), 0.1], null]; yield* S.wait(0.14 + 0.2 * Math.random()); } yield* S.wait(1);
      yield* K.line('kenlord9000: guest 7 says yes'); yield* S.wait(0.5); yield* S.line('Murph: Carried.'); yield* S.wait(0.4); yield* S.fade(1, 0.5); S.wide(false);
      // So it only wants a quarter of a turn, to throw a little straighter.
      for (const F of everyone) F.want.hands = null;
      const Q = yield* turnIt(D, p, { strokes: 1, pull: 1.1, pitch: 0, fov: 62, words: 'A quarter turn', post: T.bolt }); K.mend('bridge'); yield* S.wait(0.5);
      const c2 = out(PLAYERS.quiet_please, CITY[0], '', 7.6); yield* S.until(() => c2.gone, 7); yield* S.wait(0.2); for (const F of everyone) F.do(Math.random() < 0.5 ? 'cheer' : 'laugh'); yield* S.wait(1.9); Q.stop(); yield* S.fade(1, 0.7);
    } },

  // ---- Somebody has gone invisible and is being very brave about it. ----
  { id: 'invisible', need: true, goal: 'Somebody up the hill says they are fine', at: P => face(P.onlyhill.x, P.onlyhill.z + 7, P.onlyhill.x, P.onlyhill.z - 6),
    put(K) {
      const { D } = K, { P } = D; if (K.is('invisible')) return { set() {} };
      const n = D.off(this.at(P), 4.3, 1.9), F = D.folk(wrongshoes, n.x, n.z, Math.PI + this.at(P).face, { rest: 1 }), show = hide(F.g); F.tag(wrongshoes.name); K.who.wrongshoes = F;
      return { F, set: show };
    },
    *mend(K, o) {
      const { D } = K, { S, sound } = D, p = this.at(D.P), F = o.F ?? { want: {}, do() {}, see() {}, at: () => D.off(p, 4.4) };
      const a = D.off(p, 5, -2.1), b = D.off(p, 6.4, 3.9), c = D.off(p, 6.6, -4), at = F.at(), to = V(at.x, at.y + 1.1, at.z), crew = K.round([[murph, a.x, a.z], [hedge, b.x, b.z], [ken, c.x, c.z]], to);
      // The pose of somebody who is sure nobody can see it.
      let t = 0; F.want.rest = 0; F.tick = dt => { t += dt; const s = Math.sin(t * 5.2); F.want.hands = [[-0.24 - 0.1 * s, 1.72, 0.1], [0.3, 1.5 + 0.22 * s, 0.22]]; F.want.beat = t * 1.6; F.want.dance = 1; }; F.see([p.x, D.height(p.x, p.z) + 1.6, p.z]);
      const say = cues(K, [[0.02, 'wrongshoes: im fine'], [0.2, 'wrongshoes: its actually fine'], [0.38, 'wrongshoes: you can all stop pointing at me'], [0.6, 'Murph: Where?'], [0.8, 'wrongshoes: nobody can see me right']]);
      S.dark = 1; const T = yield* turnIt(D, p, { strokes: 5, pitch: -0.03, fov: 56, each(k) { o.set(smooth((k - 0.12) / 0.84)); say(k); } });
      K.mend('invisible'); o.set(1); sound.pickup(); yield* S.wait(1.3);
      // He goes on a little, and then he sees them looking.
      F.tick = null; F.want.beat = undefined; F.want.dance = 0; F.want.hands = [[-0.27, 1.75, 0.12], [0.3, 1.3, 0.22]]; yield* S.wait(1.4); F.want.hands = null; F.want.rest = 3; yield* S.wait(0.5);
      T.stop(); const near = D.off(p, 1.4, 0.6), eye = V(near.x, near.y + 1.5, near.z), aim = V((at.x * 2 + a.x) / 3, at.y + 1.2, (at.z * 2 + a.z) / 3); S.par(S.shot([eye, aim, 56], [eye.clone().lerp(aim, 0.07), aim, 55], 9));
      yield* K.line('wrongshoes: how long'); yield* S.line('Murph: Since the elbows.'); F.do('nod'); yield* S.wait(1.1);
      yield* S.fade(1, 0.7);
    } },

  // ---- One small cloud rains on one spot and won't leave. ----
  { id: 'rain', need: true, goal: 'It is raining at the mill. Only on the oven', at: () => face(-141, 207.5, -180, 168),
    put(K) {
      const { D } = K, p = this.at(D.P), c = D.off(p, 5.2, 2), y = c.y, r = dice(3);
      const G = K.keep('cloud', () => { const g = new THREE.Group(), out = []; for (let i = 0; i < 13; i++) { const a = i * 2.4, d = 0.42 * Math.sqrt(i); out.push([new THREE.IcosahedronGeometry(0.62 + 0.5 * r() - d * 0.12, 1).scale(1.15, 0.72, 1), [0x8f99a6, 0xa3adb9, 0x7f8a98][i % 3], d * Math.sin(a), 0.18 * r() + (i < 4 ? 0.35 : 0), d * Math.cos(a)]); } g.add(solid(out)); return g; });
      const n = 90, drops = K.keep('drops', () => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.34, 0.012), new THREE.MeshBasicMaterial({ color: 0xb9cfe0, transparent: true, opacity: 0.55, depthWrite: false }), n); m.frustumCulled = false; return m; }), at = Array.from({ length: n }, () => { const a = r() * 6.28, d = 1.75 * Math.sqrt(r()); return [d * Math.sin(a), r() * 5, d * Math.cos(a), 0]; }), M = new THREE.Object3D();
      const wet = K.keep('wet', () => { const m = new THREE.Mesh(new THREE.CircleGeometry(2.1, 26).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3b4a3a, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); return m; }); wet.position.set(c.x, y + 0.05, c.z);
      // What it rains on: the baker's oven, brick below and clay above, its mouth toward whoever has come to mend it. lit: its fire, 0 to 1.
      const O = K.keep('oven', () => { const g = new THREE.Group(), f = p.face + Math.PI; g.add(solid([[C(0.78, 0.84, 0.74, 14), 0xa8573f, 0, 0.37, 0], [C(0.88, 0.88, 0.08, 14), 0xcfc4b0, 0, 0.78, 0], [new THREE.SphereGeometry(0.74, 16, 9, 0, 6.2832, 0, 1.5708).scale(1, 1.02, 1), 0xd9b48c, 0, 0.82, 0], [B(0.62, 0.42, 0.2), 0xb8654a, 0, 1.02, 0.68], [B(0.4, 0.3, 0.03), 0x17120f, 0, 0.98, 0.782], [C(0.1, 0.12, 0.62, 10), 0xb8654a, 0, 1.78, -0.26], [C(0.14, 0.14, 0.05, 10), 0x8f4a36, 0, 2.1, -0.26], ...[-0.24, 0, 0.24].map((x, j) => [C(0.055, 0.055, 0.5, 7).rotateX(Math.PI / 2), 0x8a6a48, x + 0.04 * j, 0.12, 0.95])])); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.28), new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0 })); m.position.set(0, 0.98, 0.8); g.add(m); g.fire = m; g.rotation.y = f; return g; });
      O.position.set(c.x, y, c.z); const puff = K.keep('puff', () => { const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 1), new THREE.MeshLambertMaterial({ color: 0xf1ede6, transparent: true, opacity: 0.5, depthWrite: false }), 7); m.frustumCulled = false; return m; });
      let k0 = 0, t = 0, pat = 0; G.position.set(c.x, y + 5.3, c.z);
      const o = { c, y, G, set(k) { k0 = k; const s = 1 - 0.75 * smooth((k - 0.6) / 0.4); G.scale.set(s, s, s); G.visible = k < 0.99; wet.visible = k < 1; }, tick(dt) {
        const fire = smooth((k0 - 0.9) / 0.1); O.fire.material.opacity = fire * (0.78 + 0.14 * Math.sin(t * 11) + 0.08 * Math.sin(t * 17.3)); for (let i = 0; i < 7; i++) { const u = (t * 0.22 + i / 7) % 1; M.position.set(c.x + 0.26 * Math.sin(p.face) + 0.5 * u * u, y + 2.15 + 2.4 * u, c.z + 0.26 * Math.cos(p.face) + 0.1 * Math.sin(u * 5 + i)); M.scale.setScalar(fire * Math.sin(Math.PI * u) * (0.6 + 1.5 * u)); M.updateMatrix(); puff.setMatrixAt(i, M.matrix); } puff.instanceMatrix.needsUpdate = true;
        t += dt; G.position.y = y + 5.3 + 0.1 * Math.sin(t * 0.8) + 3 * smooth((k0 - 0.7) / 0.3); G.rotation.y = 0.2 * Math.sin(t * 0.21);
        const on = Math.ceil(n * (1 - k0) ** 1.3); at.forEach((q, i) => { q[1] -= dt * 9; if (q[1] < 0) q[1] += 5; M.position.set(c.x + q[0], y + q[1], c.z + q[2]); M.scale.setScalar(i < on && k0 < 1 ? 1 : 0); M.updateMatrix(); drops.setMatrixAt(i, M.matrix); }); drops.instanceMatrix.needsUpdate = true;
        const me = D.me(), d = Math.hypot(me.x - c.x, me.z - c.z); if (k0 < 1 && d < 26 && (pat -= dt) < 0) { pat = 0.05 + 0.1 * Math.random() + 0.3 * k0; D.sound.tone({ type: 'sine', freq: 1400 + 1500 * Math.random(), len: 0.025, vol: 0.016 * (1 - d / 26), noise: 0.6 }); } } };
      o.set(K.is('rain') ? 1 : 0); beside(D, o.tick); return o;
    },
    *mend(K, o) {
      const { D } = K, { S, sound } = D, p = this.at(D.P), a = D.off(p, 4.7, -2.1), b = D.off(p, 6.3, 0.75), to = V(o.c.x, o.y + 0.9, o.c.z); K.round([[murph, a.x, a.z], [hedge, b.x, b.z]], to);
      // Pell beside it, with the loaves that ought to be in it on a board, and her umbrella over the loaves.
      const w = D.off(p, 5.0, 3.35), P0 = D.folk(pell, w.x, w.z, D.toward(w.x, w.z, p.x, p.z), { rest: 0 }), n = D.off(p, 4.45, 3.2), dough = (x, z, c) => [new THREE.SphereGeometry(1, 12, 7).scale(0.13, 0.085, 0.2), c, x, 0.86, z], loaves = S.add(solid([[B(0.95, 0.05, 0.5), 0xb98a5a, 0, 0.79, 0], ...[[-0.4, -0.18], [0.4, -0.18], [-0.4, 0.18], [0.4, 0.18]].map(([x, z]) => [B(0.05, 0.78, 0.05), 0x8a5a36, x, 0.39, z]), dough(-0.3, 0, 0xeadfc8), dough(0, 0.02, 0xefe5d0), dough(0.3, -0.01, 0xe8dcc2)]));
      loaves.position.set(n.x, n.y, n.z); loaves.rotation.y = p.face; hold(P0, 'umbrella'); P0.want.hands = [[-0.16, 1.32, 0.42], null];
      P0.see([p.x, D.height(p.x, p.z) + 1.6, p.z]); const say = cues(K, [[0.05, "Pell: It's always rained on it."], [0.27, 'Pell: The bread comes out at six. It comes out wet.'], [0.5, 'hedge: im soaked'], [0.66, 'Murph: Step left.']]);
      S.dark = 1; const T = yield* turnIt(D, p, { strokes: 4, pitch: 0.06, fov: 64, heavy: 0.6, words: 'Hold to turn it off', each(k) { o.set(k * 0.9); say(k); } });
      K.mend('rain'); for (const [w, f] of [[0.5, 1900], [0.8, 1700], [1.0, 1500]]) { yield* S.wait(w); sound.tone({ type: 'sine', freq: f, to: f * 1.6, len: 0.05, vol: 0.05, wet: 0.4 }); }
      // It has a go, and then it's lit.
      P0.see([o.c.x, o.y + 1, o.c.z]); sound.tone({ type: 'triangle', freq: 90, to: 150, len: 0.7, vol: 0.05, noise: 0.9 }); for (let q = 0; q < 0.9;) { q += yield; o.set(0.9 + 0.1 * Math.min(1, q / 0.9)); } yield* S.wait(1.5);
      yield* S.line('Pell: Oh. It gets hot.'); P0.see([p.x, D.height(p.x, p.z) + 1.6, p.z]); yield* S.wait(1.1); T.stop(); yield* S.fade(1, 0.7);
    } },

  // ---- The Captain's boat rides a little high. ----
  { id: 'boat', goal: "The Captain's boat is ready to sail. It is very ready", house: 'chandlery',
    boat() { const h = [...(window.ownTown?.houses?.values() ?? [])].find(q => q.kind === 'chandlery'); return h?.g ?? null; },
    at() { const g = this.boat(); if (!g) return { x: -375, z: 446, face: 0 }; const q = g.localToWorld(V(2.2, 0, 6.8)), t = g.localToWorld(V(1, 0, 30)); return face(q.x, q.z, t.x, t.z); },
    put(K) {
      const { D } = K, g = this.boat(); if (!g) return { set() {} };
      const src = g.userData.boats[0], b = K.keep('boat', () => src.clone(true)); g.userData.open(1);
      const sea = g.localToWorld(V(0, g.userData.water - 0.16, 0)).y; b.scale.copy(src.scale); let t = 0, k0 = 0;
      const p = this.at(), c = D.off(p, 9.4, 0); b.rotation.set(0, p.face + Math.PI / 2, 0);
      const o = { b, sea, c, set(k) { k0 = k; }, tick(dt) { t += dt; const up = 3.1 * (1 - k0); b.position.set(c.x, sea + up + (k0 >= 1 ? 0.035 : 0.09) * Math.sin(t * 0.9), c.z); b.rotation.z = (k0 >= 1 ? 0.03 : 0.06) * Math.sin(t * 0.7); } };
      o.set(K.is('boat') ? 1 : 0); o.tick(0); beside(D, o.tick); return o;
    },
    *mend(K, o) {
      const { D } = K, { S, sound } = D, p = this.at(), a = D.off(p, 3.4, 2), m = D.off(p, 3.6, -2.4), C0 = D.folk(captain, a.x, a.z, p.face, { rest: 1 }); K.round([[murph, m.x, m.z]], V(o.c.x, o.sea + 2, o.c.z)); C0.see([o.c.x, o.sea + 3, o.c.z]);
      const say = cues(K, [[0.05, "Captain: She's always ridden high."], [0.4, 'Captain: Dry as a bone, that boat.'], [0.7, 'Murph: How do you get on?'], [0.85, "Captain: That's why I haven't left."]]);
      S.dark = 1; let was = 0; const T = yield* turnIt(D, p, { strokes: 5, pitch: 0.08, fov: 64, words: 'Hold to let her down', each(k, dt, pull) { o.set(Math.min(0.97, k)); say(k); if (pull && (was += dt) > 0.3) { was = 0; sound.hull?.(1); sound.tone({ type: 'sawtooth', freq: 130 - 40 * k, to: 90, len: 0.26, vol: 0.02 }); } } });
      K.mend('boat'); for (let q = 0; q < 0.3;) { q += yield; o.set(0.97 + 0.03 * Math.min(1, q / 0.3)); } o.set(1); sound.splash();
      T.stop(); const e = D.off(p, 0.7, -0.5), eye = V(e.x, e.y + 1.62, e.z), aim = V(o.c.x, o.sea + 0.9, o.c.z); S.par(S.shot([eye, aim, 60], [eye.clone().lerp(aim, 0.05), aim, 58], 10)); yield* S.wait(1.4); C0.see([p.x, D.height(p.x, p.z) + 1.6, p.z]); C0.want.talk = 1; yield* S.line("Captain: We'll sail at once."); C0.want.talk = 0; yield* S.wait(1.6); yield* S.line('Captain: Tomorrow.'); yield* S.wait(0.6);
      yield* S.fade(1, 0.7);
    } },
];
const on = (l, s, v) => [l.from[0] + l.ux * s + l.uz * v, l.from[1] + l.uz * s - l.ux * v];
const beside = (D, f) => D.S.par((function* () { for (;;) f(yield); })());
