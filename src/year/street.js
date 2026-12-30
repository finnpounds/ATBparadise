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
export const BOUNDS = [-194, -96, 136, 186], LEVEL = 10.76, DRAIN = { x: -133, z: 163.6, face: PI };      // the town is dead level here, at 10.7
// The same hour both sides, and a light not far from the one above it: the end of an evening in October, and in the water one in April, which is longer (Finn, 2026-12-28, when it was nearly night over bright day: "really weird, kind of").
export const EVENING = 18.05, AIR = [0.7, 0.54, 0.66, 0.95];
const START = { x: -119, z: 161.5, face: -PI / 2 }, BLOSSOM = [0xf6c6d6, 0xf9dbe4, 0xf1b3c8, 0xfbe9ee];

// The pool's own edge, and not a square's (Finn, 2026-12-30: "make the edges of the wetness more like a big puddle, more natural, not like a big square"): one long shape with bays in it, and a few puddles off its ends. In meters in from the edge.
const POOL = { x: -146, z: 160, a: 39, b: 17 }, OFF = [[-101.5, 164.5, 3.4], [-105, 154, 2.4], [-187.5, 166, 3.2], [-184, 153.5, 2.2], [-160, 180, 2.6], [-124, 181, 2.2], [-131, 141.5, 2.4], [-172, 141, 2]];
export const shore = (x, z) => {
  const u = (x - POOL.x) / POOL.a, v = (z - POOL.z) / POOL.b, t = Math.atan2(v, u), l = Math.hypot(x - POOL.x, z - POOL.z), r = (Math.abs(Math.cos(t)) ** 2.5 + Math.abs(Math.sin(t)) ** 2.5) ** -0.4 * (1 + 0.07 * Math.sin(2 * t + 1) + 0.06 * Math.sin(3 * t + 2.2) + 0.05 * Math.sin(5 * t + 0.7) + 0.035 * Math.sin(9 * t + 2)), k = Math.hypot(u, v) || 1e-6;
  return OFF.reduce((d, [ox, oz, or]) => Math.max(d, or * (1 + 0.15 * Math.sin(3 * Math.atan2(z - oz, x - ox) + ox)) - Math.hypot(x - ox, z - oz)), (r / k - 1) * l * 0.8);
};

// The drain, full of leaves: there all evening, before there is any more water on it than a puddle's worth (dusk.js). A cast-iron grate in a ring of setts, with a mat of leaves and twigs pulled down onto it, and more adrift round it.
const LEAVES = [0xb5532a, 0x8a4a24, 0xd08a2e, 0x6a3c22, 0xc9a03a, 0x9c3a26];
// level: what they float on; with nothing to float on, they lie on the ground.
export function drain(D, q = set(D, null, DRAIN, { exact: true, yaw: DRAIN.face }), level = null) {
  const { S, height } = D, mud = q.at(0, 1.15), W = 0.92, H = 0.66, setts = [], sett = (x, z, along, i) => setts.push([B(along ? 0.2 : 0.15, 0.05, along ? 0.15 : 0.2), [0x8d8f92, 0x7d8084, 0x9a9a98][i % 3], x, 0.0, z, 0, 0.03 * Math.sin(i * 5), 0]);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) sett((i - 2.5) * 0.212, s * (H / 2 + 0.1), true, i + s + 1); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) sett(s * (W / 2 + 0.1), (i - 1) * 0.215, false, i + s + 2);
  const bars = Array.from({ length: 9 }, (_, i) => [B(0.045, 0.045, H - 0.1), IRON, (i - 4) * 0.095, 0.022, 0]);
  const grate = S.add(solid([[B(W, 0.02, H), 0x0c0e10, 0, 0.004, 0], ...setts, ...[-1, 1].map(s => [B(W, 0.05, 0.06), IRON, 0, 0.024, s * (H / 2 - 0.03)]), ...[-1, 1].map(s => [B(0.06, 0.05, H), IRON, s * (W / 2 - 0.03), 0.024, 0]), ...bars, [B(W - 0.1, 0.04, 0.045), IRON, 0, 0.024, 0]]));
  grate.position.set(mud.x, height(mud.x, mud.z) + 0.02, mud.z); grate.rotation.y = q.yaw;
  const leaf = (j, x, y, z, tip) => [B(0.09 + 0.05 * ((j * 7) % 5) / 5, 0.007, 0.07 + 0.03 * ((j * 3) % 4) / 4), LEAVES[j % 6], x, y, z, tip * Math.sin(j * 1.9), j * 2.1, tip * Math.cos(j * 2.7)];
  // Three armfuls, matted together, a twig or two through each; they come off one at a time.
  const clump = i => { const o = S.add(solid([...Array.from({ length: 34 }, (_, j) => { const r = 0.27 * Math.sqrt((j * 0.618 + i * 0.3) % 1), a = j * 2.4 + i; return leaf(j + i, Math.cos(a) * r, 0.035 + 0.075 * (1 - r / 0.3) * ((j % 6) / 5), Math.sin(a) * r * 0.95, 0.45); }), ...[0, 1].map(j => [C(0.006, 0.009, 0.42 - 0.1 * j, 5).rotateZ(PI / 2), 0x54402e, 0.05 * j, 0.085, 0.06 - 0.12 * j, 0, 0.6 + i + j * 1.3, 0.1])])), c = q.at((i - 1) * 0.27, 1.15 + (i % 2) * 0.1 - 0.05); o.position.set(c.x, LEVEL - 0.02, c.z); return o; };
  // And what the water has brought and can't take any further: they go down after it (street, below).
  const adrift = Array.from({ length: 16 }, (_, j) => { const o = S.add(solid([leaf(j, 0, 0, 0, 0.08), ...j % 3 ? [] : [leaf(j + 2, 0.1, 0.003, 0.05, 0.08)]])), r = 0.62 + 0.75 * ((j * 0.618) % 1), a = j * 2.4; const x = mud.x + Math.cos(a) * r, z = mud.z + Math.sin(a) * r; o.position.set(x, level === null ? height(x, z) + 0.02 : level + 0.008, z); o.r = r; o.a = a; return o; });
  return { leaves: [0, 1, 2].map(clump), adrift, mud };
}

// cross: ridden over by somebody who isn't stopping (april.js): in what, on what, and how the crossing goes, in place of Dot and the drain.
export function* street(D, K, { talk, folk, face }, { bike, pims, SKIN, who = PEOPLE.You, cross = null }) {
  const { S, V, lerp, clamp, ease, sound, input, b, height } = D; D.show('none');
  const A = flood(D, { bounds: BOUNDS, level: LEVEL, month: OCT, hour: EVENING, sky: 'rain', air: AIR, lit: 3.1, sun: 1.5, tint: [1, 0.93, 0.88], far: 70, shore }); D.dress(bike, { who, mark: null }); D.sunset('rose'); D.host.mended.show.lamps = 8;
  const fill = new THREE.HemisphereLight(0xd9c2ff, 0x8a6a52, 0.7); S.add(fill); S.par((function* () { for (;;) { D.host.mended.frame(); yield; } })());
  // ---- April, in the water only: trees in blossom, people out on the street, and a kite. ----
  // The blossom is on the town's own trees, so that there is always the real one, in October, standing over it (Finn, 2026-12-28, of trees that were only in the water: "there's a few trees that don't have mirrors. The pink ones specifically").
  for (const t of TREES) if (t[0] > -184 && t[0] < -106 && t[1] > 143 && t[1] < 177 && treeOf(t) !== 'paperbirch') { const o = only(S.add(solid(Array.from({ length: 40 }, (_, i) => { const k = 1 - (i + 0.5) / 40 * 1.6, r = Math.sqrt(Math.max(0, 1 - k * k)), a = i * 2.4; return [new THREE.IcosahedronGeometry(0.95 + 0.25 * Math.sin(i * 1.7), 1), BLOSSOM[i % 4], 2.7 * r * Math.sin(a), 7 + 2.2 * k, 2.7 * r * Math.cos(a)]; })))); o.position.set(t[0], height(t[0], t[1]), t[1]); o.scale.setScalar(t[2]); o.rotation.y = t[0]; o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissive?.set(0x8a4a62); S.later(() => m.material.dispose()); } }); }      // (lit a little from inside: you look up into them, and the underside of a crown is dark)
  const at = (x, z, a, i, more = {}) => { const F = only(D.folk(PARTY[i % PARTY.length], x, z, a, { rest: i % 3, ...more })); F.g.castShadow = false; return F; };
  at(-164, 156, 0.3, 0); at(-162.8, 156.9, -2.6, 3); at(-151, 167.5, PI, 1); at(-149.8, 166.6, -1.2, 4); at(-137, 155.5, 0.4, 2); at(-122, 166.5, PI + 0.5, 5); at(-172, 164.5, 1.4, 1);
  const tulip = [0xe0452c, 0xf0b429, 0xe88aa8]; for (const [x, z] of [[-136.5, 160], [-129.5, 160.5], [-135, 156.5], [-130.5, 156]]) { const o = only(S.add(solid(Array.from({ length: 14 }, (_, i) => { const u = (i % 7 - 3) * 0.3, w = i > 6 ? 0.35 : 0, h = 0.45 + 0.1 * Math.sin(i * 2.3); return [[C(0.012, 0.012, h, 5), 0x4f8a3a, u, h / 2, w], [C(0.085, 0.05, 0.17, 7), tulip[i % 3], u, h + 0.07, w]]; }).flat()))); o.position.set(x, height(x, z), z); o.scale.setScalar(1.5); }
  const kid = only(D.cyclist(PEOPLE.Pim, pims)); kid.g.scale.setScalar(0.72); const kite = only(S.add(solid([[new THREE.OctahedronGeometry(0.8).scale(0.75, 1.1, 0.06), 0xe9b03a, 0, 0, 0], ...[1, 2, 3, 4].map(i => [B(0.3, 0.12, 0.02), i % 2 ? 0xd9543a : 0x3f7fd0, 0.12 * Math.sin(i * 2), -0.9 - i * 0.42, 0, 0, 0, i])]))); kite.scale.setScalar(1.5);
  let out = 0; S.par((function* () { for (;;) { const dt = yield, t = out += dt; const a = t * 0.3, x = -146 + Math.cos(a) * 21, z = 160.5 + Math.sin(a) * 5.4, u = -146 + Math.cos(a + 0.05) * 21, w = 160.5 + Math.sin(a + 0.05) * 5.4, was = kid.heading; kid.x = x; kid.z = z; kid.heading = Math.atan2(u - x, w - z); kid.v = Math.hypot(u - x, w - z) / 0.05 * 0.3; kid.lay(dt, was, true); kite.position.set(x - Math.sin(kid.heading) * 6, LEVEL + 11 + Math.sin(t * 1.3), z - Math.cos(kid.heading) * 6); kite.rotation.set(0.3, t * 0.4, 0.3 * Math.sin(t * 1.9)); } })());

  // ---- The drain, and what is in it. Dot beside it, in boots. ----
  const q = set(D, K, DRAIN, { exact: true, yaw: DRAIN.face }), dot = folk('Dot', q.at(0.95, 1.5).x, q.at(0.95, 1.5).z, q.yaw + PI + 0.4), cast = { Dot: dot }, mud = q.at(0, 1.15), { leaves, adrift } = drain(D, q, LEVEL);

  if (cross) { dot.leave(); return yield* cross(A); }
  // ---- What it is, and what is wrong with it; and there is somebody in it. Then it's yours to ride about on, and the drain is there whenever you like. ----
  // Finn, 2026-12-30: "have some text, like "the whole square flooded, the drain backed up" and then she says "come here and unclog it" or something to that end but you say wait, I see someone riding in the water" but you can go to help her unclog the drain whenever you want".
  D.place(START.x, START.z, START.face); { const eye = V(-117.5, LEVEL + 2.1, 162.2), to = V(-138, LEVEL + 0.5, 160); S.wide(true); S.dark = 1; S.par(S.fade(0, 1.2)); S.par((function* () { yield* S.wait(1.6); D.sky('broken', { wind: 1, ease: 1.5 }); })()); S.par(S.shot([eye, to, 46], [eye.clone().lerp(to, 0.2), to, 42], 6)); dot.see(V(START.x, LEVEL + 1.5, START.z)); yield* S.wait(1.4); yield* S.line(STREET.flooded[0]); dot.do('wave'); yield* S.line(STREET.flooded[1]);
    // Down into the water, where a kid goes by on a bike, with a kite.
    let on = true; out = -6.6; const from = V(-146, LEVEL + 2.6, 163), aim = V(-150, LEVEL - 0.7, 156); yield; S.par((function* () { while (on) { S.look(from, aim.lerp(V(kid.x, LEVEL - 0.7, kid.z), 0.1), 46); yield; } })());      // (out: he is just coming on to the paving, and goes by in front of you)
    yield* S.wait(0.5); yield* S.line(STREET.flooded[2]); yield* S.wait(0.9); yield* S.fade(1, 0.35); on = false; S.wide(false); }
  D.show('ride'); D.buttons('ride'); S.par(S.fade(0, 0.7)); dot.see(null); const guide = D.guide([[START.x, START.z], [(START.x + mud.x) / 2, (START.z + mud.z) / 2], [mud.x, mud.z]], STREET.when, false); let hint = '';
  for (let t = 0, by = 0; ;) {
    const dt = yield; t += dt; D.ride(dt); b.puddleIce = false; D.chase(dt); yield* D.astray(START); guide.step(2); const near = Math.hypot(b.x - mud.x, b.z - mud.z) < 5, glass = input.using === 'touch'; by = near && Math.hypot(b.vx, b.vz) < 1.5 ? by + dt : 0;
    const now = near ? glass ? `<b>Stop here</b>${STREET.clear}` : S.btn('alt', STREET.clear) : ''; if (now !== hint) S.hint(hint = now); if (near && (glass ? by > 0.6 : input.alt)) break;
    if (t > 45 && !dot.called) { dot.called = true; dot.do('wave'); S.say(STREET.over, 2.6); }
  }
  S.hint(); guide.off(); for (let u = 0; u < 1.5 && Math.hypot(b.vx, b.vz) > 0.3;) { const dt = yield; u += dt; D.ride(dt, { still: true }); D.chase(dt); } D.hush(); D.buttons(null); yield* S.fade(1, 0.45);

  // ---- Clearing it. ----
  D.show('none'); fill.intensity = 1.5; const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.55, pitch: -0.12, turn: [1, 0.6], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); dot.see(V(q.at(0, 4).x, LEVEL, q.at(0, 4).z)); yield* S.fade(0, 0.5); yield* S.wait(1); yield* talk(E, cast, STREET.dot); const low = V(mud.x, LEVEL, mud.z); dot.see(low); yield* K.turn(E, low, 0.7, 48);
  for (let i = 0; i < 3; i++) {
    yield* S.press(STREET.pull[i]); const o = leaves[i], from = o.position.clone(), side = q.v(i % 2 ? 1.6 : -1.5, 0.3, 1.4); sound.dip?.(0, 1, 0.5); input.rumble(0.3, 0.4, 120);
    S.par((function* () { for (let t = 0; t < 0.75;) { t += yield; const k = ease(clamp(t / 0.75)); o.position.lerpVectors(from, side, k); o.position.y += 0.45 * Math.sin(k * PI); arm.grip(o.position.clone().add(V(0, 0.05, 0)), E.p(0.42, -0.5, 0.05), V(0, 1, 0), 0.05, 0.6); } arm.hide(); })()); yield* S.wait(0.8);
  }
  // It goes: round and down the drain, what was adrift with it, the edge of the pool coming in after it from all over the square; and April with it.
  const deep = LEVEL + 0.012, swirl = S.add(new THREE.Group()), foam = new THREE.MeshBasicMaterial({ color: 0x9db1c6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); swirl.position.set(mud.x, deep, mud.z); S.later(() => foam.dispose());
  for (let i = 0; i < 9; i++) { const N = 30, long = 0.55 + 0.45 * ((i * 0.618) % 1), pos = [], idx = []; for (let j = 0; j <= N; j++) { const k = j / N, a = i * 0.7 + 0.3 * Math.sin(i * 4) + k * 4.4 * long, r = 0.09 + 1.05 * long * k ** 1.3, w = (0.006 + 0.006 * ((i * 3) % 4) / 3) * Math.sin(Math.min(1, k * 1.15) * PI); for (const e of [-w, w]) pos.push(Math.cos(a) * (r + e), 0, Math.sin(a) * (r + e)); if (j < N) idx.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 1, 2 * j + 3, 2 * j + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); swirl.add(new THREE.Mesh(g, foam)); S.later(() => g.dispose()); }
  sound.tone({ type: 'sine', freq: 170, to: 70, len: 3.4, vol: 0.06 }); sound.tone({ noise: true, freq: 420, len: 4.4, vol: 0.07 }); input.rumble(0.4, 0.2, 700); const wide = q.v(0, 0.2, 12); dot.see(low); S.par((function* () { yield* S.wait(2); dot.see(wide); yield* K.turn(E, wide, 1.6, 56); })());
  for (let t = 0; t < 5.4;) { const dt = yield; t += dt; const k = clamp(t / 5.2), e = ease(k), reach = 62 * (1 - e) ** 1.2; A.k = 1 - ease(clamp((t - 2.2) / 3)); A.m.position.y = A.pd.y = lerp(LEVEL, LEVEL - 0.045, e); A.shape((x, z) => { const a = Math.atan2(z - mud.z, x - mud.x); return Math.min(shore(x, z), reach * (1 + 0.12 * Math.sin(3 * a + 1) + 0.08 * Math.sin(7 * a)) - 0.4 - Math.hypot(x - mud.x, z - mud.z)); });
    swirl.rotation.y += dt * (2 + 5 * k); swirl.scale.setScalar(1.15 - 0.6 * k); swirl.position.y = A.pd.y + 0.012; foam.opacity = 0.3 * clamp(t / 0.6) * clamp((5 - t) / 0.8);
    for (const o of adrift) { o.a -= dt * (0.6 + 2.6 * k) / Math.max(0.35, o.r); o.r = Math.max(0, o.r - dt * (0.08 + 0.5 * k)); o.position.set(mud.x + Math.cos(o.a) * o.r, A.pd.y + 0.01 - 0.05 * clamp(1 - o.r / 0.3), mud.z + Math.sin(o.a) * o.r); o.rotation.y -= dt * 2; if (o.r < 0.12) o.visible = false; } }
  A.m.visible = swirl.visible = false; D.state.weather.wet = 0.7;
  yield* S.wait(0.8); dot.see(E.at); yield* K.turn(E, face(dot), 0.7, 52); yield* talk(E, cast, STREET.gone); yield* S.wait(0.6); yield* S.fade(1, 0.8);
}
