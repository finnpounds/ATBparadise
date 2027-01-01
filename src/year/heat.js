// July's two trains in Story mode (docs/story-islands.md): Pim's boat, the hills going brown on the way, and ice (july); and home by night at a walk, with a lake on the back (tank).
// The carriage, the window and the hands are train.js's: T is what it hands over. Words: lowwords.js (HEAT).
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { PEOPLE } from './kit.js';
import { HEAT as W } from './lowwords.js';
import { TOWN } from './words.js';
import { MAPS } from '../maps.js';
import { paperBoat, tankCar, vessel } from './lowthings.js';

const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
// Where the boat stands on the way there.
const sill = T => T.V(T.WIN.x - 0.13, 0.806, T.WIN.z + 0.13);
const afloat = T => { const o = T.S.add(paperBoat()); o.position.copy(sill(T)); o.rotation.y = 0.5; return o; };

// ---- Little Ringham, a minute before the train goes. Then the window: green, then yellow, then brown. ----
export function* july(T) {
  const { S, E, K, V, sound } = T, arm = K.hand(T.hands), P = S.add(T.platform(TOWN)), top = 0.02, z0 = T.WIN.z; P.position.set(0, -0.35, z0 - 0.6); T.speed(0); T.open(); T.season('may'); T.near(false); E.yaw = PI - 0.5; E.pitch = -0.02; E.still = true; K.eyes(E, 0.7);
  const pim = T.stood(PEOPLE.Pim, 2.5, top, z0, -PI / 2), boat = S.add(paperBoat()), v = V(0, 0, 0); pim.g.scale.setScalar(0.86); const crate = S.add(solid([[B(0.7, 0.3, 0.7), 0x8a6640, 1.5, -0.13, z0]])); pim.want.look = [E.at.x, E.at.y, E.at.z]; let his = true; S.par((function* () { while (his) { yield; if (pim.hand(1, v)) boat.position.copy(v).add(V(-0.02, 0.05, 0)); boat.rotation.y = 0.9; } })());
  S.dark = 1; S.title(W.title); yield* S.fade(0, 1.4); yield* S.wait(1.4); S.title(''); S.par(T.toward(V(1.9, 1.15, z0), 0.9)); for (let t = 0; t < 1.6;) { t += yield; pim.g.position.x = lerp(2.5, 1.5, ease(clamp(t / 1.6))); } pim.want.x = 1.5; pim.want.hands = [[-0.34, 1.62, 0.08], [0.5, 1.5, 0.06]]; yield* S.wait(0.6);
  yield* S.line(W.pim[0]); yield* S.line(W.pim[1]); pim.want.hands = [undefined, [0.12, 1.16, 0.42]]; yield* S.wait(1.3); yield* S.line(W.pim[2]);      // (what you told Wren to come home for, and you haven't the time yourself)
  yield* K.choose(E, arm, [{ words: W.take, at: V(WINx(T) + 0.12, 1.12, z0) }], { near: 0.9 }); his = false; yield* K.get(arm, E, boat, { up: 0.02, r: 0.03, secs: 0.6, reach: 0.4 }); pim.want.hands = undefined; boat.visible = false; yield* S.wait(0.2);
  sound.whistle?.(); const s = sill(T); S.par((function* () { for (let t = 0; t < 7;) { t += yield; T.speed(19 * ease(clamp(t / 7))); } })()); let gone = 0; S.par((function* () { for (;;) { const dt = yield; gone += T.speed() * dt; P.position.z = z0 - 0.6 + gone; pim.g.position.z = z0 + gone; crate.position.z = gone; if (gone > 130) { P.visible = false; T.near(true); return; } if (gone > 34) T.near(true); } })()); pim.wave();
  const b = afloat(T); yield* T.toward(s.clone(), 0.8); { b.position.copy(E.p(0.2, -0.4, 0.4)); const from = b.position.clone(); for (let t = 0; t < 0.7;) { t += yield; b.position.lerpVectors(from, s, ease(clamp(t / 0.7))); arm.grip(b.position.clone().add(V(0, 0.06, 0)), E.p(0.42, -0.6, 0.02), V(0, 0, 1), 0.02, 0.8); } b.position.copy(s); arm.hide(); }
  yield* T.toward(T.glass, 1); S.par((function* () { for (let q = 0; q < 6;) { q += yield; T.season('may', 'hay', ease(clamp(q / 6))); } for (let q = 0; q < 6;) { q += yield; T.season('hay', 'parched', ease(clamp(q / 6))); } })()); yield* S.wait(7.5); for (const l of W.dry) yield* S.line(l); yield* S.wait(1.6); yield* ice(T, arm, b);
}
const WINx = T => T.WIN.x;

// ---- And in to Old Chainstay, with every window down. Somebody has ice. ----
function* ice(T, arm, boat) {
  const { S, E, K, V, sound } = T;
  const c = T.stood(CONDUCTOR, -0.62, 0, -1.0, 0.9), pail = S.add(vessel('bucket', 0)), cubes = solid(Array.from({ length: 9 }, (_, i) => [B(0.05, 0.05, 0.05), i % 2 ? 0xdff2f8 : 0xc4e4ef, 0.07 * Math.sin(i * 2.4) * (i ? 1 : 0), 0.23 + 0.02 * (i % 3), 0.07 * Math.cos(i * 2.4) * (i ? 1 : 0), i, i * 0.7])), a = V(0, 0, 0); pail.add(cubes); c.want.hands = [[-0.12, 0.96, 0.4], [0.12, 0.96, 0.4]]; c.want.look = [E.at.x, E.at.y, E.at.z]; S.par((function* () { for (;;) { yield; if (c.hand(1, a)) pail.position.copy(a).add(V(0.02, -0.12, 0.04)); } })());
  yield* T.toward(V(-0.45, 1.12, -0.75), 0.9); yield* S.line(W.ice[0]); yield* K.choose(E, arm, [{ words: W.have, at: V(-0.42, 1.08, -0.72) }], { near: 0.9 }); const one = S.add(solid([[B(0.05, 0.05, 0.05), 0xdff2f8, 0, 0, 0]])); one.position.copy(pail.position).y += 0.25; yield* K.get(arm, E, one, { up: 0.02, r: 0.026, secs: 0.6, reach: 0.4 }); sound.tone({ type: 'sine', freq: 1900, to: 1500, len: 0.05, vol: 0.05 }); yield* S.wait(0.4); yield* S.line(W.ice[1]); T.pullIn(MAPS.bridges.name, 120, 62, 1.7)(); yield* T.toward(T.glass, 0.9); yield* T.halted(); yield* S.line(W.stop);
  yield* K.choose(E, arm, [{ words: W.boat, at: boat.position.clone().add(V(0, 0.05, 0)) }], { near: 0.9 }); yield* K.get(arm, E, boat, { up: 0.05, r: 0.02, secs: 0.6, reach: 0.4 }); sound.page(); yield* T.bagOut(arm);
}
export const CONDUCTOR = { kit: { ...PEOPLE.Hal.kit, over: 'none', top: 'tee-cream' }, look: { ...PEOPLE.Hal.look, skin: 5, hair: 'short', hairColor: 'white', beard: 'none', height: 176 } };

// ---- And home. Seen from beside the line first: what it is that is so slow. ----
export function* tank(T) {
  const { S, E, K, V, sound } = T, arm = K.hand(T.hands); T.season('moon'); T.speed(4.2); T.open();
  const far = S.add(new THREE.Group()); far.position.set(300, -40, 0); far.add(solid([[B(700, 0.5, 700), 0x223c52, 0, -3.4, 0], [B(5, 3, 260), 0x2b3440, 0, -1.6, 0], ...[-0.72, 0.72].map(x => [B(0.08, 0.1, 260), 0x7d8790, x, -0.05, 0])], false), Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(9, 260).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xbfd4e4, transparent: true, opacity: 0.35 })), { name: 'moonlight' })); far.children[1].rotation.y = PI / 2; far.children[1].position.set(-90, -3.1, -20);
  const cars = new THREE.Group(), box = z => solid([[B(2.3, 2.1, 9), 0x35604f, 0, 1.95, z], [B(2.4, 0.16, 9.2), 0x2a3338, 0, 3.08, z], [B(2, 0.5, 8.6), 0x20262a, 0, 0.62, z], ...[-3, -2.4, 2.4, 3].map(a => [C(0.4, 0.4, 2, 14).rotateZ(PI / 2), 0x1c2023, 0, 0.4, z + a])]), lit = new THREE.MeshBasicMaterial({ color: 0xffcf8a }); for (const z of [-7, -16.6]) { cars.add(box(z)); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.75), lit); m.position.set(s * 1.16, 2.2, z - 3.4 + i * 1.7); m.rotation.y = s * PI / 2; cars.add(m); } } const t0 = tankCar(); t0.position.z = 1.6; cars.add(t0); far.add(cars);
  for (const [i, x] of [-2.0, -0.9, 0.9, 1.9].entries()) { const o = T.stood(RIDERS[i], 0, 2.86, 1.6 + x, i % 2 ? PI / 2 : -PI / 2, { sit: 1, seat: 0.05 }); cars.add(o.g); } { const l = S.add(new THREE.PointLight(0xffc27a, 9, 12, 1.3)); cars.add(l); l.position.set(0, 4.1, 1.6); const g = solid([[C(0.09, 0.11, 0.24, 10), 0x2c3034, 0, 3.3, 1.6]]); cars.add(g); }
  const knock = (vol = 0.13) => { sound.dip?.(0, 4, 0.5); sound.tone({ noise: true, freq: 130, len: 0.3, vol }); sound.tone({ type: 'sine', freq: 82, to: 60, len: 0.35, vol }); }; let z = 14; S.par((function* () { for (let t = 0, k = 2; ;) { const dt = yield; t += dt; z -= 2.1 * dt; cars.position.z = z; cars.rotation.z = 0.006 * Math.sin(t * 1.3); if ((k -= dt) < 0) { k = 3.4; knock(0.09); } } })());
  E.shut = true; S.dark = 1; S.wide(true); const o = far.position, eye = V(o.x + 13, o.y + 2.0, 11), to = V(o.x, o.y + 1.9, 3); S.par(S.fade(0, 1.2)); yield* S.shot([eye, to, 44], [V(o.x + 12, o.y + 2.2, 1), V(o.x, o.y + 2, -4.5), 44], 7.5); yield* S.fade(1, 0.5); S.wide(false); far.visible = false; E.shut = false;
  // And from your seat: the cup, and what is in it, leaning one way and then the other.
  E.yaw = PI - 0.75; E.pitch = -0.1; E.still = true; K.eyes(E, 0.7); yield* S.fade(0, 0.7); yield* S.wait(1.6); const c = T.stood(CONDUCTOR, -0.62, 0, -1.0, 0.9); c.want.look = [E.at.x, E.at.y, E.at.z]; yield* T.toward(V(-0.6, 1.5, -1), 0.9); for (const l of W.night) yield* S.line(l); yield* T.toward(T.glass, 1.2); yield* S.wait(3.2); yield* S.line(W.home); yield* T.bagOut(arm);
}
const RIDERS = [PEOPLE.Mo, PEOPLE.Wendell, PEOPLE.Ferris, PEOPLE.Nell].map(p => ({ kit: { ...p.kit, over: 'none', head: 'straw-hat', top: 'tee-cream' }, look: p.look }));
