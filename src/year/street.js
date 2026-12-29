// The first evening's rain (docs/story-water.md, "Sizes"): the storm drain in the middle of town has been blocked since August, so the street stands in water, and in the water it is April. You ride about on it for as long
// as you like; then you clear the drain, and it goes. Finn, 2026-12-27, of the thaw: "the one you ride around in is especially good and very visually nice. more of that earlier in the story could be good as well".
// Nobody says a word till you stop by Dot. Wren is not in it, and nobody rides under you: that is the thaw's (thaw.js), and this is not to be as big. A step of dusk.js.
import * as THREE from 'three';
import { set } from '../momentStage.js';
import { solid, B, C } from '../second/solid.js';
import { TREES } from '../world.js';
import { treeOf } from '../flora.js';
import { flood, only } from './flood.js';
import { PARTY } from './thaw.js';
import { PEOPLE, OCT } from './kit.js';
import { STREET } from './words.js';

const PI = Math.PI, IRON = 0x3a3f44;
export const BOUNDS = [-184, -106, 143, 177], LEVEL = 10.76, DRAIN = { x: -133, z: 163.6, face: PI };      // the town is dead level here, at 10.7
// The same hour both sides, and a light not far from the one above it: the end of an evening in October, and in the water one in April, which is longer (Finn, 2026-12-28, when it was nearly night over bright day: "really weird, kind of").
export const EVENING = 18.05, AIR = [0.7, 0.54, 0.66, 0.95];
const START = { x: -119, z: 161.5, face: -PI / 2 }, BLOSSOM = [0xf6c6d6, 0xf9dbe4, 0xf1b3c8, 0xfbe9ee];

// The drain, full of leaves: there all evening, before there is any more water on it than a puddle's worth (dusk.js).
export function drain(D, q = set(D, null, DRAIN, { exact: true, yaw: DRAIN.face })) {
  const { S, height } = D, mud = q.at(0, 1.15), grate = S.add(solid([[B(0.72, 0.03, 0.52), IRON, 0, 0, 0], ...[-2, -1, 0, 1, 2].map(i => [B(0.07, 0.034, 0.4), 0x15181b, i * 0.13, 0.002, 0])])); grate.position.set(mud.x, height(mud.x, mud.z) + 0.02, mud.z); grate.rotation.y = q.yaw;
  const clump = i => { const o = S.add(solid(Array.from({ length: 16 }, (_, j) => { const r = 0.2 * Math.sqrt((j * 0.618 + i * 0.3) % 1), a = j * 2.4 + i; return [B(0.13, 0.012, 0.09), [0xb5532a, 0x8a4a24, 0xd08a2e, 0x6a3c22][(i + j) % 4], Math.cos(a) * r, 0.03 + (j % 5) * 0.014, Math.sin(a) * r, 0.4 * Math.sin(j), a, 0.4 * Math.cos(j * 2)]; }))), c = q.at((i - 1) * 0.24, 1.15 + (i % 2) * 0.08); o.position.set(c.x, LEVEL - 0.02, c.z); return o; };
  return { leaves: [0, 1, 2].map(clump), mud };
}

// cross: ridden over by somebody who isn't stopping (april.js): in what, on what, and how the crossing goes, in place of Dot and the drain.
export function* street(D, K, { talk, folk, face }, { bike, pims, SKIN, who = PEOPLE.You, cross = null }) {
  const { S, V, lerp, clamp, ease, sound, input, b, height } = D; D.show('none');
  const A = flood(D, { bounds: BOUNDS, level: LEVEL, month: OCT, hour: EVENING, sky: 'rain', air: AIR, lit: 3.1, sun: 1.5, tint: [1, 0.93, 0.88], far: 70 }); D.dress(bike, { who, mark: null }); D.sunset('rose'); D.host.mended.show.lamps = 8;
  const fill = new THREE.HemisphereLight(0xd9c2ff, 0x8a6a52, 0.7); S.add(fill); S.par((function* () { for (;;) { D.host.mended.frame(); yield; } })());
  // ---- April, in the water only: trees in blossom, people out on the street, and a kite. ----
  // The blossom is on the town's own trees, so that there is always the real one, in October, standing over it (Finn, 2026-12-28, of trees that were only in the water: "there's a few trees that don't have mirrors. The pink ones specifically").
  for (const t of TREES) if (t[0] > BOUNDS[0] && t[0] < BOUNDS[1] && t[1] > BOUNDS[2] && t[1] < BOUNDS[3] && treeOf(t) !== 'paperbirch') { const o = only(S.add(solid(Array.from({ length: 40 }, (_, i) => { const k = 1 - (i + 0.5) / 40 * 1.6, r = Math.sqrt(Math.max(0, 1 - k * k)), a = i * 2.4; return [new THREE.IcosahedronGeometry(0.95 + 0.25 * Math.sin(i * 1.7), 1), BLOSSOM[i % 4], 2.7 * r * Math.sin(a), 7 + 2.2 * k, 2.7 * r * Math.cos(a)]; })))); o.position.set(t[0], height(t[0], t[1]), t[1]); o.scale.setScalar(t[2]); o.rotation.y = t[0]; o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissive?.set(0x8a4a62); S.later(() => m.material.dispose()); } }); }      // (lit a little from inside: you look up into them, and the underside of a crown is dark)
  const at = (x, z, a, i, more = {}) => { const F = only(D.folk(PARTY[i % PARTY.length], x, z, a, { rest: i % 3, ...more })); F.g.castShadow = false; return F; };
  at(-164, 156, 0.3, 0); at(-162.8, 156.9, -2.6, 3); at(-151, 167.5, PI, 1); at(-149.8, 166.6, -1.2, 4); at(-137, 155.5, 0.4, 2); at(-122, 166.5, PI + 0.5, 5); at(-172, 164.5, 1.4, 1);
  const tulip = [0xe0452c, 0xf0b429, 0xe88aa8]; for (const [x, z] of [[-136.5, 160], [-129.5, 160.5], [-135, 156.5], [-130.5, 156]]) { const o = only(S.add(solid(Array.from({ length: 14 }, (_, i) => { const u = (i % 7 - 3) * 0.3, w = i > 6 ? 0.35 : 0, h = 0.45 + 0.1 * Math.sin(i * 2.3); return [[C(0.012, 0.012, h, 5), 0x4f8a3a, u, h / 2, w], [C(0.085, 0.05, 0.17, 7), tulip[i % 3], u, h + 0.07, w]]; }).flat()))); o.position.set(x, height(x, z), z); o.scale.setScalar(1.5); }
  const kid = only(D.cyclist(PEOPLE.Pim, pims)); kid.g.scale.setScalar(0.72); const kite = only(S.add(solid([[new THREE.OctahedronGeometry(0.8).scale(0.75, 1.1, 0.06), 0xe9b03a, 0, 0, 0], ...[1, 2, 3, 4].map(i => [B(0.3, 0.12, 0.02), i % 2 ? 0xd9543a : 0x3f7fd0, 0.12 * Math.sin(i * 2), -0.9 - i * 0.42, 0, 0, 0, i])]))); kite.scale.setScalar(1.5);
  S.par((function* () { for (let t = 0; ;) { const dt = yield; t += dt; const a = t * 0.3, x = -146 + Math.cos(a) * 21, z = 160.5 + Math.sin(a) * 5.4, u = -146 + Math.cos(a + 0.05) * 21, w = 160.5 + Math.sin(a + 0.05) * 5.4, was = kid.heading; kid.x = x; kid.z = z; kid.heading = Math.atan2(u - x, w - z); kid.v = Math.hypot(u - x, w - z) / 0.05 * 0.3; kid.lay(dt, was, true); kite.position.set(x - Math.sin(kid.heading) * 6, LEVEL + 11 + Math.sin(t * 1.3), z - Math.cos(kid.heading) * 6); kite.rotation.set(0.3, t * 0.4, 0.3 * Math.sin(t * 1.9)); } })());

  // ---- The drain, and what is in it. Dot beside it, in boots. ----
  const q = set(D, K, DRAIN, { exact: true, yaw: DRAIN.face }), dot = folk('Dot', q.at(0.95, 1.5).x, q.at(0.95, 1.5).z, q.yaw + PI + 0.4), cast = { Dot: dot }, mud = q.at(0, 1.15), { leaves } = drain(D, q);

  if (cross) { dot.leave(); return yield* cross(A); }
  // ---- The street; the rain stops; and it's yours to ride about on. ----
  D.place(START.x, START.z, START.face); { const eye = V(-117, LEVEL + 2.1, 166), to = V(-150, LEVEL + 0.4, 157.5); S.wide(true); S.dark = 1; S.par(S.fade(0, 1.2)); S.par((function* () { yield* S.wait(1.6); D.sky('broken', { wind: 1, ease: 1.5 }); })()); S.par(S.shot([eye, to, 48], [eye.clone().lerp(to, 0.13), to, 45], 7)); yield* S.wait(5.6); yield* S.fade(1, 0.4); S.wide(false); }
  D.show('ride'); S.par(S.fade(0, 0.7));
  for (let t = 0, by = 0; ;) { const dt = yield; t += dt; D.ride(dt); b.puddleIce = false; D.chase(dt); const near = Math.hypot(b.x - dot.want.x, b.z - dot.want.z); by = near < 5.5 && Math.hypot(b.vx, b.vz) < 5 ? by + dt : 0; if (t > 8 && by > 0.5 || t > 100) break; if (t > 25 && !dot.called) { dot.called = true; dot.do('wave'); S.say(STREET.over, 2.6); } }      // (she calls you over, if you are a while)
  for (let u = 0; u < 1.5 && Math.hypot(b.vx, b.vz) > 0.3;) { const dt = yield; u += dt; D.ride(dt, { still: true }); D.chase(dt); } D.hush(); yield* S.fade(1, 0.45);

  // ---- Clearing it. ----
  D.show('none'); fill.intensity = 1.5; const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.55, pitch: -0.12, turn: [1, 0.6], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); dot.see(V(q.at(0, 4).x, LEVEL, q.at(0, 4).z)); yield* S.fade(0, 0.5); yield* S.wait(1); yield* talk(E, cast, STREET.dot); const low = V(mud.x, LEVEL, mud.z); dot.see(low); yield* K.turn(E, low, 0.7, 48);
  for (let i = 0; i < 3; i++) {
    yield* S.press(STREET.pull[i]); const o = leaves[i], from = o.position.clone(), side = q.v(i % 2 ? 1.6 : -1.5, 0.3, 1.4); sound.dip?.(0, 1, 0.5); input.rumble(0.3, 0.4, 120);
    S.par((function* () { for (let t = 0; t < 0.75;) { t += yield; const k = ease(clamp(t / 0.75)); o.position.lerpVectors(from, side, k); o.position.y += 0.45 * Math.sin(k * PI); arm.grip(o.position.clone().add(V(0, 0.05, 0)), E.p(0.42, -0.5, 0.05), V(0, 1, 0), 0.05, 0.6); } arm.hide(); })()); yield* S.wait(0.8);
  }
  // It goes: the water down, and April with it.
  sound.tone({ type: 'sine', freq: 170, to: 70, len: 2.6, vol: 0.06 }); sound.tone({ noise: true, freq: 420, len: 3.2, vol: 0.07 }); input.rumble(0.4, 0.2, 700); const wide = q.v(0, 0.2, 12); S.par(K.turn(E, wide, 1.6, 56)); dot.see(wide);
  for (let t = 0; t < 4.2;) { t += yield; const k = ease(clamp(t / 4)); A.k = 1 - ease(clamp(t / 3.4)); A.m.position.y = A.pd.y = lerp(LEVEL, LEVEL - 0.075, k); } A.m.visible = false; D.state.weather.wet = 0.7;
  yield* S.wait(0.8); dot.see(E.at); yield* K.turn(E, face(dot), 0.7, 52); yield* talk(E, cast, STREET.gone); yield* S.wait(0.6); yield* S.fade(1, 0.8);
}
