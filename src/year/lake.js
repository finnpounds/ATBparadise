// Story mode on Old Chainstay in May (docs/story-islands.md, "The long rope"): the lake is full to the brim, and the rope the fair is pulled up with is out in it, since Wren swims to the end of it every year. A seaplane comes down while you haul it in.
// In July (low.js) the lake is gone, so this is the one time you see it. The words are in earlywords.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { solid, B, C } from '../second/solid.js';
import { SLACK, FOLK as AT } from '../slackline.js';
import { WHO } from '../slackfolk.js';
import { planeMesh, PAINT } from '../planeMesh.js';
import { createWake } from '../motorMesh.js';
import { people, yours as island, board, platform, COAT, LINNET } from './kit.js';
import { LOCALS } from './locals.js';
import { holdGates, SKY } from '../skytown.js';
import { LAKE as W } from './earlywords.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), PI = Math.PI, N = PI, MAY = 2.6, TIED = [15, 75.4], DEEP = 0.36;      // TIED: where the plane lies, beside the swimming platform. DEEP: how far its hull sits in (planes.js DRAFT)
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, V, lerp, ease, sound, input, state } = D, K = handy(D), { talk, folk, face } = people(D, K, { ...LOCALS, Linnet: LINNET }), SKIN = { sleeve: 0x2f56a8 }, T = window.slack;
  const deck = (u, v, up = 0) => { const [x, z] = SLACK.at(u, v); return V(x, SLACK.y + up, z); }, lake = (u, v, up = 0) => { const [x, z] = SLACK.at(u, v); return V(x, SLACK.wy + up, z); };
  const held = h => { holdGates(false); S.later(() => holdGates(true)); D.dress(state.build, { who: COAT, mark: null }); D.host.month(MAY); D.clock(h); D.sky('fair', { wind: 3 }); state.weather.wet = 0; T.mesh.look(0, 1); S.add(new THREE.HemisphereLight(0xfff1dc, 0x6f8a92, 0.4)); };
  // Some of them, where the town keeps them, as low.js has them.
  const here = (...ids) => Object.fromEntries(ids.map(id => { const [u, v, a] = AT[id].at, w = WHO[id], sat = AT[id].sit, [x, z] = SLACK.at(u, v), n = w.n.replace('Mrs. ', ''), F = folk(n, x, z, a, sat ? { sit: 1, seat: sat, hands: [[0.02, 0.72, 0.4], [0.16, 0.9, 0.52]] } : {}); F.y = SLACK.y; F.want.y = SLACK.y; if (sat) { F.high = (w.look.height - 45) / 174; F.see(deck(u + Math.sin(a) * 2.6, v - Math.cos(a) * 2.6, -1)); } return [n, F]; }));
  // The seaplane. put(u, v, up, heading, nose, spin): where it is, in the town's own frame.
  const seaplane = () => { const m = planeMesh('sea', PAINT.sea); m.wheels?.(0); m.body.rotation.order = 'YXZ'; S.add(m.body); return { ...m, put(p, heading, nose = 0) { m.body.position.copy(p); m.body.rotation.set(-nose, heading, 0); } }; };
  const moored = () => { const p = seaplane(); p.put(lake(...TIED, -DEEP), PI / 2); S.par((function* () { for (let t = 0; ;) { t += yield; p.body.position.y = SLACK.wy - DEEP + 0.03 * Math.sin(t * 1.1); p.body.rotation.z = 0.012 * Math.sin(t * 0.8); } })()); return p; };
  const coil = n => { const g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(solid([[new THREE.TorusGeometry(0.34 + 0.03 * (i % 2), 0.022, 6, 26).rotateX(PI / 2), 0xc9ac74, 0, 0.022 + i * 0.036, 0]])); return g; };

  // ---- Out over it, on the Long Plank. ----
  function* full() {
    held(10.2); here('casper', 'tunde', 'enid', 'edda', 'zelda', 'solange', 'vesna'); D.show('none'); S.wide(true); S.dark = 1; S.title(W.title); S.par(S.fade(0, 1.2));
    { const eye = lake(-44, 62, 3.2), to = deck(-4, 30, 2), eye2 = lake(-36, 54, 4.4); S.par(S.shot([eye, to, 56], [eye2, to, 52], 6.5)); } yield* S.wait(3.2); S.title(''); yield* S.line(W.full); yield* S.wait(0.8); yield* S.fade(1, 0.35); S.wide(false);
    S.par(S.fade(0, 0.5)); yield* D.rideTo({ way: D.spread([[0, -7], [0, -4], [0, 0], [0, 5], [0, 12], [0, 17]].map(([u, v]) => SLACK.at(u, v))), name: W.out, within: 3.4, clear: false, marks: false }); yield* S.fade(1, 0.35); D.show('none');
    const [x, z] = SLACK.at(-0.2, 21.2), E = D.eyes({ x, z, face: N, h: 1.6, pitch: -0.08, turn: [1.4, 1.1], fov: 58 }), cast = D.about; E.at.y = SLACK.y + 1.6; K.eyes(E, 0.6); yield* S.fade(0, 0.5); yield* S.wait(0.5);
    yield* talk(E, cast, W.luck); yield* S.wait(0.3); yield* talk(E, cast, W.ask); yield* S.wait(0.3); yield* S.fade(1, 0.5);
  }

  // ---- Hauling it in; and what comes down meanwhile. ----
  function* rope() {
    held(11); D.show('none'); const [lu, lv, la] = AT.lottie.at, [lx, lz] = SLACK.at(lu, lv), zelda = folk('Zelda', lx, lz, la), cast = { Zelda: zelda }, [x, z] = SLACK.at(1.7, 76.2), E = D.eyes({ x, z, face: N, h: 1.6, pitch: -0.12, turn: [1.7, 0.9], fov: 58 }), arm = K.hand(SKIN), other = K.hand({ ...SKIN, left: true }); E.at.y = SLACK.y + 1.6; zelda.y = zelda.want.y = SLACK.y; K.eyes(E, 0.6);
    // From the hands to where it goes into the water, and the cork on the far end of it, a long way out.
    const post = S.add(solid([[C(0.09, 0.1, 0.62, 10), 0x7a5a3c, 0, 0.31, 0], [C(0.11, 0.11, 0.05, 10), 0xc8402f, 0, 0.62, 0]])); post.position.copy(deck(1.5, 77.7)); const heap = deck(2.5, 77.3); let done = null;
    const legs = Array.from({ length: 9 }, () => S.add(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: 0xc9ac74 }))));
    const cork = S.add(solid([[new THREE.SphereGeometry(0.3, 16, 10).scale(1, 0.72, 1), 0xc8402f, 0, 0, 0], [C(0.305, 0.305, 0.09, 18), 0xf3ead6, 0, 0, 0], [B(0.04, 0.2, 0.02), 0x2b2f35, -0.1, 0.02, 0.3, 0, 0, 0.3], [B(0.04, 0.14, 0.02), 0x2b2f35, -0.035, 0, 0.305, 0, 0, -0.3], [B(0.04, 0.14, 0.02), 0x2b2f35, 0.035, 0, 0.305, 0, 0, 0.3], [B(0.04, 0.2, 0.02), 0x2b2f35, 0.1, 0.02, 0.3, 0, 0, -0.3]]));
    const FARS = [128, 112, 97, 86, 79.6]; let far = FARS[0], pull = 0, held2 = false, bob = 0, up = 0;
    const hands = () => held2 ? E.p(0.1, -0.32 - 0.1 * Math.sin(pull * PI), 0.72 - 0.16 * Math.sin(pull * PI)) : deck(1.5, 77.7, 0.56);
    S.par((function* () { for (;;) { bob += yield; const h = hands(), c = lake(1.9, far, 0.08 + 0.05 * Math.sin(bob * 1.6) + up); cork.position.copy(c); cork.rotation.set(0.1 * Math.sin(bob * 1.3), 0, 0.1 * Math.sin(bob)); let p = h; legs.forEach((l, i) => { const k = (i + 1) / legs.length, q = h.clone().lerp(c, k); q.y = lerp(h.y, c.y, 1 - (1 - k) ** 3) + (k < 1 ? 0.02 : 0); l.position.copy(p); l.scale.y = Math.max(0.01, p.distanceTo(q)); l.quaternion.setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()); p = q; }); if (held2) { arm.grip(h.clone(), E.p(0.42, -0.6, 0.02), V(0, 1, 0), 0.03, 0.9); } } })());
    void other; S.dark = 1; yield* S.fade(0, 0.8); yield* S.wait(0.5); yield* K.turn(E, lake(1.9, far), 0.8, 40); yield* S.wait(0.6); yield* talk(E, cast, W.hers); yield* K.turn(E, deck(1.5, 79.5, 0.2), 0.7, 56); yield* S.press(W.take); held2 = true; sound.pickup?.();
    const haul = function* (n) { yield* S.press(W.haul); const a = far, to = FARS[n + 1]; sound.creak?.(0.4); sound.dip?.(0, 1, 0); input.rumble(0.4, 0.2, 200); for (let t = 0; t < 1.1;) { t += yield; const k = clamp(t / 1.1); pull = (k * 2) % 1; far = lerp(a, to, ease(k)); } pull = 0; if (done) S.drop(done); done = S.add(coil((n + 1) * 3)); done.position.copy(heap); };
    yield* haul(0); yield* haul(1);
    // It comes in over the far shore, sits down on the water, and comes up to the platform with its engine off.
    const plane = seaplane(), wake = createWake(D.scene ?? S.scene); S.later(() => { wake.mesh.removeFromParent(); wake.drops.removeFromParent(); }); const A = lake(82, 262, 34), L = lake(40, 128, -DEEP), Z = lake(TIED[0], TIED[1] + 1, -DEEP), way = Math.atan2(L.x - A.x, L.z - A.z), T1 = 4.2, T2 = 5.5; let spin = 0, down = false, home = false; const at = A.clone(); plane.put(at, way);
    S.par((function* () {
      for (let t = 0, a = 0; ;) {
        const dt = yield; t += dt; a += dt * (3 + 50 * (home ? 0 : 1 - clamp((t - T1 - T2 + 2) / 2))); spin = clamp(1 - (t - T1 - T2 + 1.5) / 1.5); plane.turn(a, spin);
        if (t < T1) { const k = t / T1; at.lerpVectors(A, L, k); at.y = L.y + (A.y - L.y) * (1 - k) ** 1.5; plane.put(at, way, lerp(-0.12, 0.09, ease(clamp((k - 0.6) / 0.4)))); }
        else { if (!down) { down = true; sound.dip?.(0, 2, 0); for (let i = 0; i < 40; i++) { const q = Math.random() * 7; wake.drop(L.x, L.y + 0.5, L.z, Math.sin(q) * 4, 2 + Math.random() * 3, Math.cos(q) * 4); } } const k = clamp((t - T1) / T2), e = 1 - (1 - k) ** 2.2, h = Math.atan2(Z.x - L.x, Z.z - L.z); at.lerpVectors(L, Z, e); at.y = L.y + 0.03 * Math.sin(t * 1.1); home = k >= 1; plane.put(at, home ? h : way + D.wrap(h - way) * ease(clamp(k * 3)), 0.03 * (1 - k)); if (!home) wake.lay(at.x - Math.sin(h) * 3, at.z - Math.cos(h) * 3, SLACK.wy, h, 0.65, 0.8 * (1 - k)); }
        wake.frame(dt, 1);
      }
    })());
    // You watch it touch down, and then the eyes go back to the rope while it comes in by itself; a press takes them back sooner. They used to be held on it till it was tied up, 14 seconds with nothing to press (Finn, 2026-12-30: "The camera is stuck on the airplane").
    sound.rotor?.(0.25, 10, 0); let seen = 0; E.still = true;
    zelda.see(plane.body.position); yield* K.turn(E, plane.body.position.clone(), 0.5, 40);
    while (seen < T1 + 0.9 && !(seen > 0.8 && input.press)) { const dt = yield, p = plane.body.position, k = Math.min(1, dt * 6); seen += dt; E.yaw += D.wrap(Math.atan2(p.x - E.at.x, p.z - E.at.z) - E.yaw) * k; E.pitch = lerp(E.pitch, Math.atan2(p.y + 1 - E.at.y, Math.hypot(p.x - E.at.x, p.z - E.at.z)), k); E.fov = lerp(E.fov, 26, Math.min(1, dt * 1.5)); }
    E.still = false; yield* K.turn(E, lake(1.9, far), 0.7, 52); yield* haul(2); yield* S.until(() => home, T2); sound.rotor?.(0, 10, 0); yield* S.wait(0.4);
    // Whoever flies it, up on the wing root.
    const m = SLACK.at(3.3, 77.4), F = folk('Linnet', m[0], m[1], D.toward(m[0], m[1], E.at.x, E.at.z)); F.y = F.want.y = SLACK.y; cast.Linnet = F; yield* K.turn(E, face(F), 0.6, 48); yield* talk(E, cast, W.plane); yield* S.wait(0.4);
    // The town in the sky, a good while before you go (docs/story-islands.md, "What falls out of the sky"): Linnet points, and you look.
    yield* S.line(W.cloud[0]); yield* K.turn(E, V(SKY.x, SKY.y + 30, SKY.z), 0.9, 50); yield* S.line(W.cloud[1]); yield* S.wait(1);
    yield* K.turn(E, lake(1.9, far), 0.7, 52); yield* haul(3); yield* K.turn(E, cork.position.clone(), 0.5, 40); held2 = false; arm.hide(); yield* S.wait(0.3); yield* S.line(W.cork); yield* S.wait(0.8); yield* S.fade(1, 0.7);
  }

  // ---- As long as you like; and back with it. ----
  function* after() {
    const q = SLACK.at(0, -9); held(11.6); D.show('ride'); D.may = true; const line = { goal: W.goal, take: W.board };
    island(D, { jobs: () => [{ id: 'train', group: 'Story', title: W.goal, note: W.note, at: platform() }], shop: W.shop, book: null, bridge: false }); D.place(q[0], q[1], 0); moored();
    yield* D.free(function* () { S.par((function* () { yield* S.wait(1); S.say(W.say, 5); })()); yield* board(D, line); }, { hour: 11.6, month: MAY }); yield* S.fade(1, 0.8);
  }
  return [{ id: 'full', run: full }, { id: 'rope', run: rope }, { id: 'after', run: after }];
}
