// The first of the small trees (thingtrees.js) in Story mode: every thing you use grows one of its own (Finn, 2026-12-28: "and have skill tree well introduced in the story"; docs/story-mode.md, "A very small tree").
// Something is caught in your back wheel. You stop on some grass, and it is a tree; its page opens with one skill lit, and flowers come up behind you as you ride off. In any free stretch once the
// big tree is yours, so a game already under way gets it too. The others' open as you are given the thing. Which are open is the save's (state.things).
import * as THREE from 'three';
import { solid, C } from '../second/solid.js';
import { openTree, isOpen } from '../thingtrees.js';
import { noted } from '../second/save.js';
import { surfaceAt } from '../world.js';
import { SPROUT as W } from './words.js';

const SOFT = ['grass', 'dirt', 'sparse', 'gravel', 'marsh'], PI = Math.PI;      // where flowers grow (bikemagicMesh.js)
const FIRST = 12, AGAIN = 60, SEEN = 14;                                        // s into the stretch, s till it is said again, m near enough for somebody to remark on it (guesses)

// Knee high, with a few leaves and one flower. grow(k), 0 to 1.
export function sapling() {
  const g = new THREE.Group(), leaf = (s, tone) => { const m = solid([[new THREE.SphereGeometry(0.05, 9, 6).scale(1.5, 0.24, 0.8).translate(0.07, 0, 0), tone, 0, 0, 0]]); m.scale.setScalar(s); return m; };
  const stem = solid([[C(0.009, 0.015, 0.24, 7), 0x7a5a3c, 0, 0.12, 0], [C(0.006, 0.009, 0.17, 7), 0x7a5a3c, 0.02, 0.31, 0, 0, 0, -0.24], [C(0.004, 0.007, 0.13, 6), 0x7a5a3c, -0.035, 0.27, 0.01, 0, 0, 0.8]]); g.add(stem);
  const leaves = [[0.01, 0.17, 0, 0.4, 1], [0, 0.2, 0, 3.5, 1.1], [-0.075, 0.31, 0.01, 2.6, 0.95], [-0.05, 0.28, 0.01, 4.6, 0.8], [0.035, 0.36, 0, 0.9, 1.05], [0.03, 0.33, 0, 5.4, 0.9]].map(([x, y, z, a, s], i) => { const m = leaf(s, i % 2 ? 0x7fae5a : 0x5f9150); m.position.set(x, y, z); m.rotation.set(0, a, 0.3); g.add(m); return [m, s, i]; });
  const flower = solid([...Array.from({ length: 5 }, (_, i) => [new THREE.SphereGeometry(0.024, 8, 6).scale(1, 0.4, 0.75).translate(0.028, 0, 0).rotateY(i / 5 * PI * 2), 0xf08a5d, 0, 0, 0]), [new THREE.SphereGeometry(0.014, 8, 6), 0xf6d860, 0, 0.006, 0]]); flower.position.set(0.045, 0.405, 0); flower.rotation.set(0.5, 0, -0.35); g.add(flower);
  const pop = k => k <= 0 ? 0.001 : k >= 1 ? 1 : k * (1 + 0.5 * Math.sin(k * PI));
  g.grow = k => { stem.scale.set(Math.min(1, 0.4 + k), Math.max(0.001, Math.min(1, k * 1.8)), Math.min(1, 0.4 + k)); for (const [m, s, i] of leaves) m.scale.setScalar(s * pop((k - 0.4 - i * 0.05) / 0.2)); flower.scale.setScalar(pop((k - 0.85) / 0.15)); };
  g.grow(0); return g;
}

export function* sprout(D, { hush, keep, part }) {
  const { S, b, state, sound, height, V } = D, near = f => Object.entries(D.about ?? {}).find(([, F]) => !F.gone && F.g?.visible && f(Math.hypot(F.g.position.x - b.x, F.g.position.z - b.z)));
  // What you were given before there were trees keeps what it could do: teleport.
  if (noted('mo') || noted('moTold')) openTree(state, 'disc', 'warp');
  if (state.sides?.finn?.done) openTree(state, 'horse');
  const later = function* (id, ready, words) { if (isOpen(state, id)) return; while (!ready() || !isOpen(state, 'bike')) yield* S.wait(1); if (!openTree(state, id)) return; keep(); yield* S.wait(9); yield* hush(); S.say(words, 5); };
  S.par(later('disc', () => noted('moTold'), W.disc)); S.par(later('horse', () => state.sides?.finn?.done, W.horse));
  if (isOpen(state, 'bike')) return;
  while (part === 'dusk' && !noted('tree')) yield* S.wait(1);
  yield* S.wait(FIRST); yield* hush();
  let still = 0, told = 1e9, look = false, off = null, asking = false;
  const alone = () => { if (asking) return true; asking = true; const n = D.offered(b.x, b.z).length; asking = false; return n < 2 && S.quiet; };      // anybody with something to say goes first: the wheel can wait
  const riding = () => { const m = D.me(); return !window.horseback?.on?.() && Math.hypot(m.x - b.x, m.z - b.z) < 0.4 && b.grounded && !b.looped && !b.crashed; };
  while (!look) {
    const dt = yield; told += dt; still = riding() && Math.hypot(b.vx, b.vz) < 0.5 && SOFT.includes(surfaceAt(b.x, b.z)) ? still + dt : 0;
    if (S.quiet && told > AGAIN && +S.el.say.style.opacity <= 0) { told = 0; sound.tone({ noise: true, freq: 2400, len: 0.12, vol: 0.05 }); S.say(W.caught, 5); }
    if (still > 0.4 && !off) off = D.offer(() => alone() ? { x: b.x, z: b.z } : null, W.look, () => { look = true; }, 4); else if (!still && off) { off(); off = null; }
  }
  off?.();
  const s = Math.sin(b.heading), c = Math.cos(b.heading), x = b.x - s * 0.62 + c * 0.2, z = b.z - c * 0.62 - s * 0.2, T = sapling(), y = height(x, z); let shown = false;
  yield* D.aside(function* () {
    const at = [b.x, b.z, b.heading], eye = V(x + c * 1.5 - s * 0.7, y + 0.6, z - s * 1.5 - c * 0.7), to = V(x + s * 0.1, y + 0.17, z + c * 0.1);
    eye.y = Math.max(eye.y, height(eye.x, eye.z) + 0.3); D.dress(state.build); D.place(...at); D.show('stand'); D.pose(false, 0.02); T.position.set(x, y, z); T.rotation.y = b.heading - 0.6; S.add(T); S.wide(true); shown = true;
    S.par(S.shot([eye, to, 38], [eye.clone().lerp(to, 0.22), to.clone().add(V(0, 0.05, 0)), 34], 6)); yield* S.fade(0, 0.5);
    for (let t = 0, n = 0; t < 2.6;) { t += yield; T.grow(t / 2.6); if (t > 1 + n * 0.22 && n < 7) sound.tone({ type: 'sine', freq: [523, 587, 659, 784, 880, 1047, 1319][n++], len: 0.4, vol: 0.05 }); }
    yield* S.wait(0.5); yield* S.line(W.tree); yield* S.wait(0.8); openTree(state, 'bike', 'bloom'); keep();
  });
  if (shown) S.add(T); T.grow(1);
  window.treeView?.things('bike', 'bloom'); yield; while (window.treeView?.isOpen()) yield;
  yield* S.wait(0.4); S.say(W.ride, 4);
  let gone = 0, was = [b.x, b.z]; while (gone < 14) { yield; const d = Math.hypot(b.x - was[0], b.z - was[1]); if (riding() && SOFT.includes(surfaceAt(b.x, b.z)) && d < 3) gone += d; was = [b.x, b.z]; }
  yield* hush(); yield* S.line(W.oh); yield* S.wait(1.5); S.say(W.where, 6); yield* S.wait(7);
  // Somebody is bound to say something.
  for (let F; ;) { F = near(d => d < SEEN); if (F && b.grounded && Math.hypot(b.vx, b.vz) > 0.5) { yield* hush(); for (const w of W.remark) yield* S.line(`${F[0]}: ${w}`); return; } yield* S.wait(0.4); }
}
