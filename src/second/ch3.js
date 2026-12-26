// Chapter three of Second Best Day Ever, "My bike". He types a line, goes to the fridge, and when he comes back a frame is falling out of the sky,
// very slowly, followed by every bike part there has ever been. Then three builds: one that only has to roll, one where the obvious part
// doesn't fit, and his. Then home. What happens and why is in docs/story.md. The parts he handles are the real ones out of the catalogue, and
// what doesn't fit is what the catalogue says doesn't (why()). The land is chapter two's (toy.js); the pile is ch3pile.js; walking and riding, little.js.
import * as THREE from 'three';
import { normalise, PARTS, title, why } from '../catalogue.js';
import { buildBike, fuse } from '../bikeMesh.js';
import { person, live } from '../peopleMesh.js';
import { EDGE, height as land, world as green, build as buildLand, cat0 } from './toy.js';
import { HIS_BIKE, HIS, openHome, bikeOf } from './home.js';
import { ease } from './stage.js';
import { B, C, solid, can, theCat, bloop, meow, squeak } from './props.js';
import { lostGlove } from './glove.js';
import { V, lerp, clamp, wrapA, inTurn, openLittle, arrowOver, rideKit, walkKit, getAbout, catIn } from './little.js';
import { PILE, heap, makePile } from './ch3pile.js';

export const LINES = ['build me a bike game where you can ride around this area', 'and let me ride my bike in there and let me play kendama', 'let me build bikes in the game'];
let shot = null;   // the last picture of his bike in the game, for the screen on the desk

export const play = how => inTurn(how, [{ ids: ['type'], play: before }, { ids: ['sky', 'first', 'second', 'mine'], play: inside }, { ids: ['wall'], play: after }]);

// ---------------------------------------------------------------- the fridge
// A round-shouldered old fridge, 1.56 m tall, its door toward -z and hinged on its -x side as you face it. open(k) 0 to 1. What's in it is a bachelor's.
function fridge() {
  const mint = 0xa9cdbd, chrome = 0xd5d8dc, inside = 0xf2f0e8, body = [], g = new THREE.Group();
  body.push([B(0.62, 1.44, 0.03), mint, 0, 0.8, 0.3], [B(0.03, 1.44, 0.56), mint, -0.3, 0.8, 0.03], [B(0.03, 1.44, 0.56), mint, 0.3, 0.8, 0.03], [B(0.62, 0.05, 0.6), mint, 0, 1.535, 0.02], [B(0.54, 0.03, 0.54), mint, 0, 1.57, 0.02], [B(0.6, 0.1, 0.52), 0x3a3d40, 0, 0.05, 0.03],
    [B(0.57, 1.4, 0.01), inside, 0, 0.8, 0.28], [B(0.01, 1.4, 0.53), inside, -0.28, 0.8, 0.02], [B(0.01, 1.4, 0.53), inside, 0.28, 0.8, 0.02], [B(0.57, 0.01, 0.53), inside, 0, 1.505, 0.02], [B(0.57, 0.02, 0.53), inside, 0, 0.11, 0.02], [B(0.54, 0.2, 0.4), 0xdfe6e4, 0, 0.23, 0.06], [B(0.5, 0.012, 0.01), 0xb9c4c2, 0, 0.3, -0.145]);
  for (const y of [0.42, 0.78, 1.12]) for (let i = -6; i < 7; i++) body.push([B(0.005, 0.005, 0.44), chrome, i * 0.042, y, 0.05]);
  for (const y of [0.42, 0.78, 1.12]) for (const z of [-0.17, 0.27]) body.push([B(0.56, 0.008, 0.008), chrome, 0, y, z]);
  // Mustard, a jar of pickles, half a lemon, eggs, a pot with its lid on, something in foil, and beer.
  body.push([C(0.027, 0.03, 0.13, 10), 0xe3b23c, -0.2, 1.19, 0.0], [C(0.008, 0.02, 0.04, 8), 0xc9362b, -0.2, 1.275, 0.0], [C(0.045, 0.045, 0.12, 12), 0x8aa34a, -0.1, 1.185, 0.06], [C(0.047, 0.047, 0.02, 12), chrome, -0.1, 1.255, 0.06], [new THREE.SphereGeometry(0.032, 10, 6, 0, 6.3, 0, 1.57), 0xf0d43c, 0.02, 1.125, -0.02], [B(0.15, 0.05, 0.22), 0xb9b3a6, 0.17, 1.15, 0.04],
    [C(0.11, 0.1, 0.11, 16), 0xb8432f, -0.13, 0.84, 0.05], [C(0.112, 0.112, 0.014, 16), 0xa23a28, -0.13, 0.902, 0.05], [new THREE.SphereGeometry(0.014, 8, 6), 0x26272a, -0.13, 0.92, 0.05], [B(0.16, 0.05, 0.1), 0xc6cad0, 0.14, 0.81, 0.05, 0, 0.3, 0.06], [B(0.1, 0.03, 0.07), 0xd8dbe0, 0.14, 0.845, 0.05, 0.2, 0.1, 0]);
  const G = solid(body), cans = [];
  for (let i = 0; i < 5; i++) { const c = can(0x2f6fa8); c.position.set(-0.17 + (i % 3) * 0.085, 0.424, -0.1 + Math.floor(i / 3) * 0.09 + 0.02); c.rotation.y = i * 2.1; g.add(c); cans.push(c); }
  // The door: rounded by a second, smaller slab, a long chrome handle; and on it a picture of a cat, a menu, a card for the hospital.
  const d = [[B(0.62, 1.42, 0.05), mint, 0.31, 0, 0], [B(0.56, 1.36, 0.075), mint, 0.31, 0, -0.005], [B(0.57, 1.36, 0.01), inside, 0.31, 0, 0.03], [B(0.018, 0.34, 0.018), chrome, 0.55, 0.08, -0.085], [B(0.018, 0.02, 0.05), chrome, 0.55, 0.24, -0.06], [B(0.018, 0.02, 0.05), chrome, 0.55, -0.08, -0.06], [B(0.16, 0.03, 0.006), chrome, 0.31, 0.52, -0.045],
    [B(0.5, 0.012, 0.09), 0xdfe6e4, 0.31, 0.2, 0.08], [B(0.5, 0.05, 0.008), 0xdfe6e4, 0.31, 0.225, 0.125], [B(0.5, 0.012, 0.09), 0xdfe6e4, 0.31, -0.3, 0.08], [B(0.5, 0.05, 0.008), 0xdfe6e4, 0.31, -0.275, 0.125], [C(0.03, 0.033, 0.2, 10), 0xf6f6f2, 0.18, -0.19, 0.08], [C(0.025, 0.028, 0.16, 10), 0x7a2f22, 0.3, -0.21, 0.08], [C(0.02, 0.026, 0.1, 10), 0x3f7d4f, 0.4, 0.26, 0.08],
    // magnets and paper
    [B(0.13, 0.17, 0.003), 0xf7f3ea, 0.2, 0.3, -0.044, 0, 0, 0.05], [B(0.1, 0.09, 0.004), 0xd98a2b, 0.2, 0.32, -0.046, 0, 0, 0.05], [B(0.02, 0.02, 0.005), 0xd98a2b, 0.178, 0.372, -0.046, 0, 0, 0.8], [B(0.02, 0.02, 0.005), 0xd98a2b, 0.224, 0.374, -0.046, 0, 0, 0.8], [C(0.012, 0.012, 0.01, 10).rotateX(1.57), 0xc9362b, 0.2, 0.39, -0.05],
    [B(0.11, 0.2, 0.003), 0xf3d9b0, 0.38, 0.26, -0.044, 0, 0, -0.04], [B(0.07, 0.02, 0.004), 0xb8432f, 0.38, 0.33, -0.046, 0, 0, -0.04], ...[0, 1, 2, 3, 4].map(i => [B(0.075 - 0.01 * (i % 3), 0.006, 0.004), 0x6b5a45, 0.38, 0.29 - i * 0.022, -0.046, 0, 0, -0.04]), [C(0.012, 0.012, 0.01, 10).rotateX(1.57), 0x2f6fa8, 0.38, 0.352, -0.05],
    [B(0.12, 0.08, 0.003), 0xdfeaf2, 0.24, 0.08, -0.044, 0, 0, -0.07], [B(0.03, 0.009, 0.004), 0xc9362b, 0.2, 0.1, -0.046, 0, 0, -0.07], [B(0.009, 0.03, 0.004), 0xc9362b, 0.2, 0.1, -0.046, 0, 0, -0.07], [B(0.05, 0.005, 0.004), 0x4a5a6a, 0.255, 0.1, -0.046, 0, 0, -0.07], [B(0.08, 0.005, 0.004), 0x4a5a6a, 0.245, 0.065, -0.046, 0, 0, -0.07], [C(0.012, 0.012, 0.01, 10).rotateX(1.57), 0xe3b23c, 0.24, 0.112, -0.05]];
  const door = solid(d); door.position.set(-0.31, 0.8, -0.285); g.add(G, door);
  const bulb = new THREE.PointLight(0xfff0cf, 0, 3.2, 1.6); bulb.position.set(0, 1.42, -0.12); g.add(bulb);
  return { root: g, cans, door, handle: () => door.localToWorld(V(0.55, 0.08, -0.085)), open: k => { door.rotation.y = 1.9 * k; bulb.intensity = 2.6 * Math.min(1, k * 5); } };
}
// The rest of that corner: a counter with a sink, a kettle on a ring, a shelf of two plates and a plant doing fine.
const counter = () => solid([[B(0.9, 0.82, 0.54), 0xe9e2d2, 0, 0.45, 0.03], [B(0.86, 0.08, 0.5), 0x4a4038, 0, 0.04, 0.05], [B(0.94, 0.04, 0.6), 0xb98a52, 0, 0.88, 0.02], ...[-1, 1].flatMap(s => [[B(0.4, 0.62, 0.02), 0xf4eedf, s * 0.215, 0.48, -0.245], [B(0.1, 0.012, 0.016), 0xc9a24a, s * 0.215, 0.74, -0.262]]), [B(0.4, 0.012, 0.32), 0xc4c9cc, -0.2, 0.903, 0.02], [B(0.34, 0.013, 0.26), 0x7d8488, -0.2, 0.904, 0.02], [C(0.012, 0.014, 0.2, 8), 0xd5d8dc, -0.2, 1.0, 0.2], [B(0.018, 0.018, 0.14), 0xd5d8dc, -0.2, 1.1, 0.14],
  [C(0.08, 0.08, 0.012, 16), 0x2a2c2f, 0.22, 0.908, 0.02], [C(0.055, 0.08, 0.13, 16), 0xb8432f, 0.22, 0.98, 0.02], [new THREE.SphereGeometry(0.055, 12, 6, 0, 6.3, 0, 1.57).scale(1, 0.4, 1), 0xb8432f, 0.22, 1.045, 0.02], [new THREE.SphereGeometry(0.011, 8, 6), 0x1d1e20, 0.22, 1.072, 0.02], [C(0.01, 0.018, 0.09, 8), 0xb8432f, 0.145, 1.0, 0.02, 0, 0, 0.9], [new THREE.TorusGeometry(0.06, 0.007, 6, 14, 3.14), 0x1d1e20, 0.22, 1.05, 0.02, 0, 0.3, 0],
  [B(0.86, 0.025, 0.2), 0x8a5a36, 0, 1.5, 0.2], ...[0, 1, 2].map(i => [C(0.075, 0.05, 0.016, 16), i % 2 ? 0xdfe6e4 : 0x6f9bb0, -0.22, 1.522 + i * 0.013, 0.2]), [C(0.04, 0.03, 0.07, 12), 0xb5603f, 0.24, 1.548, 0.2], ...[0, 1, 2, 3, 4, 5].map(i => [new THREE.SphereGeometry(0.03, 6, 4).scale(0.5, 1.5, 0.25), i % 2 ? 0x5b8f4a : 0x4a7a3c, 0.24 + 0.035 * Math.cos(i * 1.05), 1.61 + 0.012 * (i % 3), 0.2 + 0.03 * Math.sin(i * 1.05), 0.5 * Math.sin(i), i, -0.6 * Math.cos(i * 1.05)])]);
const FRIDGE = V(0.42, 0, 1.68), COUNTER = V(1.2, 0, 1.68);
function kitchen(H) { const f = fridge(); H.R.place(f.root, FRIDGE.x, 0, FRIDGE.z); H.R.place(counter(), COUNTER.x, 0, COUNTER.z); f.open(0);
  // A lamp of its own, hung over the rug.
  H.R.place(solid([[C(0.004, 0.004, 0.42, 5), 0x2a2c2f, 0, 0.3, 0], [C(0.03, 0.17, 0.13, 18), 0xb8432f, 0, 0.05, 0], [new THREE.SphereGeometry(0.045, 10, 8), 0xffefcf, 0, -0.01, 0]]), 0.75, 2.0, 0.75);
  const hung = new THREE.PointLight(0xffca8a, 3.4, 6, 1.5); hung.position.set(0.75, 1.9, 0.75); H.scene.add(hung); return f; }

// The screen while he is away: the green square's sky, and a frame coming down it, turning over, in no hurry at all.
function drawFall(l, t, near = 0) {
  const x = l.screen.ctx, W0 = 1024, H0 = 672;
  x.fillStyle = '#8ec5ff'; x.fillRect(0, 0, W0, H0);
  const up = lerp(0, 420, ease(near)); x.fillStyle = '#4caf50'; x.fillRect(0, 520 + up, W0, 200); x.fillStyle = '#5cc45f'; x.beginPath(); x.moveTo(540, 522 + up); x.lineTo(720, 420 + up); x.lineTo(800, 420 + up); x.lineTo(1024, 522 + up); x.fill(); x.fillStyle = '#46a64b'; x.beginPath(); x.moveTo(0, 600 + up); x.lineTo(1024, 560 + up); x.lineTo(1024, 672 + up); x.lineTo(0, 672 + up); x.fill();
  const a = t * 0.55, b = 0.4 + t * 0.33, s = lerp(120, 330, ease(near)), cy = lerp(-60 + 26 * t, 336, ease(near)), P = [[-0.42, -0.2], [0, -0.22], [-0.13, 0.26], [0.4, 0.2], [0.44, 0.04], [0.52, -0.34]].map(([z, y]) => { const c = Math.cos(b), n = Math.sin(b), z1 = z * Math.cos(a), y2 = y * c - z1 * n; return [512 + s * 1.5 * (y * n + z1 * c), Math.min(cy, 380) - s * 1.5 * y2]; });
  x.strokeStyle = '#1d3f73'; x.lineCap = x.lineJoin = 'round'; const L = (...i) => { x.beginPath(); i.forEach((k, j) => j ? x.lineTo(...P[k]) : x.moveTo(...P[k])); x.stroke(); };
  x.lineWidth = s * 0.055; L(0, 1); L(0, 2); x.lineWidth = s * 0.085; L(1, 2, 3); L(1, 4); x.lineWidth = s * 0.1; L(3, 4); x.lineWidth = s * 0.05; L(4, 5);
  l.screen.texture.needsUpdate = true;
}

// ---------------------------------------------------------------- at home, before
async function before(how) {
  const H = openHome({ season: 'winter', friend: { shoes: 'in' }, how }), { S, sound, input, R, top, TYPE } = H, F = kitchen(H);
  function* type() {
    const { l, beer } = H.deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), lines = LINES.slice(0, 2), text = LINES[2]; let resting = true, busy = 0, screen = 'wait', falling = 0;
    beer.position.x = -1.36; beer.rotation.z = 1.5; beer.position.y = top + 0.034;           // the last one, on its side
    S.par((function* () { for (; ;) { const dt = yield; if (resting) H.castRest(cast); if (screen === 'busy') { busy += dt; l.screen.draw({ lines: [...lines, text], busy }); } if (screen === 'fall') { falling += dt; drawFall(l, falling); } } })());
    l.screen.draw({ lines, typing: '' }); arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27));
    S.dark = 1; const a = S.par(S.shot([[-0.8, 1.34, -0.82], [-0.92, 0.86, -1.66], 44], TYPE, 2.2)); yield* S.fade(0, 0.8); yield* S.join(a);
    yield* H.typeLine(l, arm, text, { lines }); screen = 'busy';
    arm.set(V(-1.24, top + 0.035, -1.45), V(-1.24, top + 0.05, -1.15), 0.3, 1);
    yield* S.shot(TYPE, [[-0.95, 1.2, -1.02], [-0.92, 0.9, -1.8], 42], 1.6);
    // The can: nothing in it.
    yield* S.shot([[-0.95, 1.2, -1.02], [-0.92, 0.9, -1.8], 42], [[-1.0, 1.24, -1.0], [-1.34, 0.78, -1.5], 40], 0.9); yield* S.wait(0.5);
    // Up, and across the room to the fridge, on his own feet.
    arm.hide(); resting = false; cast.hide();
    const eye = V(-0.75, 1.2, -0.85), me = { x: -0.45, z: -0.55, a: Math.PI * 0.28, bob: 0, v: 0 };
    let has = null, cat = null;
    const from = [S.camera.position.clone(), V(-1.34, 0.78, -1.5), 40], see = () => [V(me.x, 1.6 + 0.018 * Math.sin(me.bob * 2), me.z), V(me.x + Math.sin(me.a), 1.6 - 0.2, me.z + Math.cos(me.a)), 58];
    yield* S.shot(from, see(), 1.5);
    const carry = () => {                                         // his good hand, with a beer in it or without; the cast held in against him
      const s = Math.sin(me.a), c = Math.cos(me.a), at = (x, y, z) => V(me.x + c * -x + s * z, 1.6 + y + 0.012 * Math.sin(me.bob * 2 + 0.6), me.z + s * x + c * z);
      cast.set(at(0.12, -0.33, 0.42), at(0.34, -0.42, 0.2), 0.32, 0.4);
      if (has) { const p = at(-0.2, -0.31, 0.44); has.position.copy(p).y -= 0.055; has.rotation.set(0, me.a, 0); arm.grip(p, at(-0.36, -0.46, 0.12), V(0, 1, 0), 0.034, 0.62); }
    };
    const box = (x, z) => {                                       // walls, bed, desk, fridge, counter, the open door
      x = clamp(x, -2.1, 2.1); z = clamp(z, -1.05, 1.7);
      if (x < -1.2 && z > -0.4) x > -1.35 || z > 0 ? x = -1.2 : z = -0.4;
      if (z > 1.02) z = 1.02;
      if (x < -0.55 && x > -1.3 && z < -0.62) z = -0.62;
      return [x, z];
    };
    const walk = function* (there, words, near) {
      S.hint(S.btn('walk', words)); let done = false, u = input.using, turned = 0;
      const button = document.getElementById('touch'); if (input.using === 'touch') H.set.buttons('work');
      for (; !done;) {
        const dt = yield, { x: sx, y: sy } = input.stick;
        if (u !== input.using) { u = input.using; S.hint(S.btn('walk', words)); if (u === 'touch' && button) H.set.buttons('work'); }
        me.v += (Math.max(-0.7, sy) * 1.55 - me.v) * Math.min(1, dt * 8); const to = Math.atan2(there.x - me.x, there.z - me.z), off = wrapA(to - me.a);
        turned = (sx || input.look.x) ? 0 : turned + dt;
        me.a = wrapA(me.a - (sx * 1.9 + input.look.x * 2.2) * dt + (sy > 0.3 && turned > 0.25 ? clamp(off, -1, 1) * 1.5 * dt : 0));   // pushed straight ahead, he goes where he was going
        const [x, z] = box(me.x + Math.sin(me.a) * me.v * dt, me.z + Math.cos(me.a) * me.v * dt), went = Math.hypot(x - me.x, z - me.z); const b0 = Math.floor(me.bob / Math.PI); me.x = x; me.z = z; me.bob += went * 4.6;
        if (Math.floor(me.bob / Math.PI) !== b0) sound.tone({ type: 'sine', freq: 105 + 20 * Math.random(), to: 60, len: 0.07, vol: 0.07 });
        S.look(...see()); carry();
        done = Math.hypot(there.x - me.x, there.z - me.z) < near && Math.abs(off) < 0.75;
      }
      S.hint(); H.set.buttons(null);
    };
    yield* walk(V(FRIDGE.x, 0, 1.5), 'To the fridge', 0.78);
    cast.hide(); arm.hide();
    // The fridge.
    const f0 = [V(0.5, 1.5, 0.42), V(0.46, 1.08, 1.6), 50], f1 = [V(0.42, 1.28, 0.5), V(0.36, 0.62, 1.7), 48];
    yield* S.shot(see(), f0, 0.7);
    let pull = 0, reach = 0; const door = S.par((function* () { for (; ;) { yield; if (reach <= 0) { continue; } const h = F.handle(), k = ease(reach), p = V(lerp(h.x + 0.05, h.x, k), lerp(h.y - 0.5, h.y, k), lerp(h.z - 0.3, h.z, k)); arm.grip(p, V(p.x + 0.12, p.y - 0.24, p.z - 0.3), V(0, 1, 0), 0.012, 0.8 * k); } })());
    S.par((function* () { for (; reach < 1;) reach = Math.min(1, reach + (yield) * 2.4); })());
    yield* S.press('Open it');
    sound.tone({ type: 'sine', freq: 90, to: 60, len: 0.1, vol: 0.12 }); sound.tone({ noise: true, freq: 900, len: 0.06, vol: 0.05 });
    for (; pull < 1;) { pull = Math.min(1, pull + (yield) * 1.25); F.open(ease(pull)); S.look(f0[0].clone().lerp(f1[0], ease(pull)), f0[1].clone().lerp(f1[1], ease(pull)), lerp(50, 48, pull)); if (pull > 0.55) { reach = 0; arm.hide(); } }
    let hum = 0; S.par((function* () { for (; F.door.rotation.y > 0.1;) { hum -= yield; if (hum < 0) { hum = 0.9; sound.tone({ type: 'triangle', freq: 60, to: 60, len: 1, vol: 0.012 }); } } })());
    yield* S.wait(0.35);
    yield* S.press('Take one');
    const c = F.cans[1], c0 = c.getWorldPosition(V(0, 0, 0)), go = V(0, 0, 0);
    for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) * 2); go.set(lerp(0.62, c0.x, ease(q)), lerp(0.62, c0.y + 0.055, ease(q)), lerp(0.95, c0.z, ease(q))); arm.grip(go, V(go.x + 0.24, go.y + 0.3, go.z - 0.62), V(0, 1, 0), 0.034, lerp(0.25, 0.62, ease(q))); }
    sound.tock(); S.add(c); c.position.copy(c0); yield* S.wait(0.12);
    bloop(sound, 0.05); screen = 'fall';                                // from across the room
    for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) * 1.5); const k = ease(q); c.position.set(lerp(c0.x, 0.58, k), lerp(c0.y, 1.12, k), lerp(c0.z, 0.74, k)); go.copy(c.position).y += 0.055; arm.grip(go, V(go.x + 0.16, go.y - 0.1 + 0.26 * (1 - k), go.z - 0.3), V(0, 1, 0), 0.034, 0.62); S.look(f1[0].clone().lerp(V(0.36, 1.5, 0.3), k), f1[1].clone().lerp(V(0.36, 1.05, 1.6), k), lerp(48, 54, k)); if (q > 0.35) { pull = 1 - ease((q - 0.35) / 0.65); F.open(pull); } }
    F.open(0); sound.thunk(); has = c;
    // And back. Somebody has his chair.
    cat = theCat(); S.add(cat.root); const seat = R.seat.position; cat.at(seat.x, 0.495, seat.z, Math.PI);
    S.par((function* () { for (; ;) { const dt = yield; if (!cat.busy) cat.step(dt, 0, H.t); cat.q.headDown = -0.1 + 0.2 * Math.min(1, falling / 12); } })());
    me.a = Math.PI * 0.94; me.x = 0.3; me.z = 0.45; me.v = 0; carry();
    const turn = [V(0.36, 1.5, 0.3), V(0.36, 1.05, 1.6), 54], round = see(); round[1].y = 1.35;
    { const a0 = 0, n = see()[0]; for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) * 0.95); const w = lerp(a0, -Math.PI * 1.06, ease(q)); me.a = w; me.x = lerp(0.36, 0.3, q); me.z = lerp(0.3, 0.45, q); S.look(V(me.x, lerp(1.5, 1.6, q), me.z), V(me.x + Math.sin(w), lerp(1.3, 1.4, q), me.z + Math.cos(w)), lerp(54, 58, q)); carry(); } me.a = wrapA(me.a); void turn; void n; }
    yield* walk(V(-0.9, 0, -1.3), 'Back to the desk', 1.0);
    // They both look at it.
    const over = [V(-0.62, 1.42, -0.42), V(-0.92, 0.86, -1.75), 46];
    { const w = see(), p0 = has.position.clone(), p1 = V(-1.3, top, -1.5), p = V(0, 0, 0); cast.hide();
      for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) / 1.3); const k = ease(q); S.look(w[0].clone().lerp(over[0], k), w[1].clone().lerp(over[1], k), lerp(w[2], over[2], k)); has.position.lerpVectors(p0, p1, ease(q * 1.25)).y += 0.12 * k * (1 - k); p.copy(has.position).y += 0.055; arm.grip(p, V(p.x - 0.12, p.y + 0.12, p.z + 0.34), V(0, 1, 0), 0.034, 0.62); } }
    has.position.set(-1.3, top, -1.5); has.rotation.set(0, 0, 0); arm.hide(); cast.hide(); sound.tock(); has = null;
    yield* S.wait(1.7); cat.q.headYaw = 0.75; yield* S.wait(1); cat.q.headYaw = 0; yield* S.wait(0.5);
    yield* S.press('Sit down');
    cat.busy = true; const j0 = cat.root.position.clone(), j1 = V(-0.4, top, -1.62); meow(sound, 0.04);
    for (let q = 0; q < 1;) { const dt = yield; q = Math.min(1, q + dt * 2.2); cat.step(dt * 0.2, 1, H.t); cat.at(lerp(j0.x, j1.x, q), lerp(j0.y, j1.y, q) + 0.5 * q * (1 - q), lerp(j0.z, j1.z, q), lerp(Math.PI, 2.2, q)); S.look(over[0], over[1], 46); }
    cat.busy = false; sound.tock(0.5); cat.root.rotation.y = -2.4;
    // Down into it: the screen, then only the sky and the frame.
    let near = 0; screen = 'near'; const start = falling;
    S.par((function* () { for (; ;) { falling += yield; drawFall(l, lerp(Math.min(start, 14), 14, near) + (falling - start), near); } })());
    yield* S.shot(over, [V(-0.93, 1.02, -1.25), V(-0.93, 0.86, -1.76), 42], 1.6);
    { const p0 = V(-0.93, 1.02, -1.25), a0 = V(-0.93, 0.86, -1.76); for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) / 2.4); near = q; const k = ease(q); S.look(p0.clone().lerp(V(-0.93, 0.868, -1.735), k), a0.clone().lerp(V(-0.93, 0.862, -1.79), k), lerp(42, 44, k)); } }
    S.dark = 1;
  }
  await H.run([{ id: 'type', run: type }], how.from, how.each);
}

// ---------------------------------------------------------------- the pile
const STAND = { x: -6, z: 88, up: 0.16, face: Math.PI * 0.5 };            // where a bike hangs in the air to be built, a hand's breadth off the ground, as things do in games
const COURSE = [[5, 88], [13, 86], [20, 80.5], [23, 72.5], [23.5, 63.5], [21, 55], [15, 49], [7.5, 46], [1.5, 48.5], [0, 55], [0, 65.2, 2.3], [-0.5, 75], [-5, 82.5], [-12, 86.5, 0.3], [-20, 86, 1.5]];   // x, z, and how far over the ground
const WHEELS = ['tyres', 'rims', 'spokes', 'nipples', 'hubs', 'skewers'], COCKPIT = ['bars', 'stem', 'grips', 'levers', 'shifters', 'frontShifter', 'headset'], CABLES = ['brakeHousing', 'shiftHousing'], SEAT = ['saddle', 'collar'];
const one = (slot, id) => PARTS[slot].find(p => p.id === id);
const inches = mm => (mm / 25.4).toFixed(1).replace(/\.0$/, '');

async function inside(how) {
  const L = openLittle({ settings: how.settings, leave: how.leave, near: 26, far: 70 }), { S, scene, camera, sound, input, ticks } = L, land3 = buildLand(scene), arrow = arrowOver(L);
  land3.arrow.visible = false;
  let there = false;                                                     // whether the pile has come down
  const high = (x, z) => land(x, z) + (there ? heap(x, z) : 0), world = { ...green, height: high, surfaceAt: (x, z) => there && heap(x, z) > 0.1 ? 'rock' : green.surfaceAt(x, z), blocked: (x, z, up) => Math.hypot(x - cat0.x, z - cat0.z) < 1 ? null : green.blocked(x, z, up) };
  const pile = makePile(scene, land, sound), W = walkKit(L, { world, edge: EDGE }), cat = catIn(L, world);
  W.soft = (x, z) => there && heap(x, z) > 0.1 ? () => { Math.random() < 0.5 ? sound.clank() : sound.clack(0.7 + Math.random() * 0.6, 0.6); } : null;
  W.clear = (x, z) => there && heap(x, z) > 0.05 ? 1.25 : 0.35;
  cat0.set(0, -99, 0);
  { const g = lostGlove(), x = STAND.x - 1.75, z = STAND.z - 0.7; g.position.set(x, land(x, z) + 0.03, z); g.rotation.y = 0.7; scene.add(g); }   // glove.js; in the grass by where the bikes hang
  const G = getAbout(L, null, W); S.me = () => G.at(); S.about = G;   // where he is, for whoever tests it
  const middle = V(STAND.x, 0, STAND.z); middle.y = land(STAND.x, STAND.z);

  // ---- Kits: the real parts of a build, each lot (a wheel, the cockpit) lifted out of a bike drawn with them, to be held up and put on. ----
  // P is about its own middle; home is where that is on the bike, in the bike's own space.
  const lift = (bike, slots, pick = () => true) => {
    bike.updateMatrixWorld(true); const K = new THREE.Group(), P = new THREE.Group(), bb = new THREE.Box3(), c = V(0, 0, 0);
    for (const s of slots) for (const g of bike.userData.slots[s] ?? []) { const q = new THREE.Box3().expandByObject(g); if (q.isEmpty() || !pick(q.getCenter(c))) continue; K.attach(g); g.traverse(o => o.updateMatrix()); bb.union(q); }
    const mid = bb.isEmpty() ? V(0, 0, 0) : bb.getCenter(V(0, 0, 0)); K.position.copy(mid).negate(); P.add(K);
    return { P, home: mid, size: bb.isEmpty() ? 0.1 : bb.getSize(V(0, 0, 0)).length() };
  };
  const drawn = build => buildBike(build, { rider: false, lite: true });
  const wheels = build => { const m = drawn(build); return [lift(m, WHEELS, c => c.z > 0), lift(m, [...WHEELS, 'cassette'], c => c.z <= 0)]; };
  const rest = build => { const m = drawn(build), not = new Set([...WHEELS, ...COCKPIT, ...CABLES, ...SEAT, 'cassette', 'pedals']); return lift(m, Object.keys(m.userData.slots).filter(s => !not.has(s))); };
  // The bike in the air: put(kit) sets a kit where it belongs; send(kit, secs) flies it there.
  const hang = () => {
    const A = new THREE.Group(); A.position.set(middle.x, middle.y + STAND.up, middle.z); A.rotation.y = STAND.face; S.add(A);
    const plate = S.add(new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.05, 6), new THREE.MeshBasicMaterial({ color: 0xffd91a }))); plate.position.set(middle.x, middle.y + 0.02, middle.z);
    let on = true, base = STAND.face; S.par((function* () { for (; on;) { yield; A.position.y = middle.y + STAND.up + 0.035 * Math.sin(L.t * 1.6); } })());
    const X = { A, plate, turn(a) { A.rotation.y = base + a; },
      put(k) { A.add(k.P); k.P.position.copy(k.home); k.P.quaternion.identity(); k.P.scale.setScalar(1); },
      *send(k, secs = 0.5, noise = () => { sound.ratchet(); }, arc = 0.25) {
        A.attach(k.P); const p = k.P.position.clone(), q = k.P.quaternion.clone(), s = k.P.scale.x, none = new THREE.Quaternion();
        for (let t = 0; t < 1;) { t = Math.min(1, t + (yield) / secs); const e = ease(t); k.P.position.lerpVectors(p, k.home, e).y += arc * 4 * e * (1 - e); k.P.quaternion.slerpQuaternions(q, none, e); k.P.scale.setScalar(lerp(s, 1, e)); }
        X.put(k); noise(); input.rumble(0.2, 0.4, 70); for (let t = 0; t < 0.16;) { t += yield; A.rotation.z = 0.03 * Math.sin(t * 60) * (1 - t / 0.16); } A.rotation.z = 0;
      }, gone() { on = false; } };
    return X;
  };
  // Where the camera stands to build: side on, low enough that the parts held up in front lie under the bike.
  const away = V(Math.cos(STAND.face), 0, -Math.sin(STAND.face)), right = V(-away.z * -1, 0, away.x * -1);   // away: out from the bike's left side
  const bench = (d = 3.3, y = 1.12, aim = 0.56, fov = 42) => [V(middle.x + away.x * -d, middle.y + y, middle.z + away.z * -d), V(middle.x, middle.y + aim, middle.z), fov];
  const across = V(0, 0, 0).crossVectors(V(away.x, 0, away.z), V(0, 1, 0));     // to the right, on the screen
  const front = (i, n, y = 0.02) => V(middle.x + away.x * -1.25 + across.x * (i - (n - 1) / 2) * 0.78, middle.y + y, middle.z + away.z * -1.25 + across.z * (i - (n - 1) / 2) * 0.78);
  void right;
  // Pick one of a few, held up in front. [{ kits, name }]. Stick to look, press to take.
  function* pick(X, list, words) {
    let at = 0, was = 0, turned = 0; const n = list.length;
    list.forEach((o, i) => { const k = o.kits[0]; scene.add(k.P); k.P.position.copy(front(i, n)); k.P.rotation.set(0, STAND.face, 0); k.P.scale.setScalar(0.01); });
    S.later(() => list.forEach(o => o.kits.forEach(k => k.P.removeFromParent())));
    const hint = () => S.hint(`${n > 1 ? S.btn('stick', 'Look &nbsp; ') : ''}${n > 1 ? L.say('go', words) : S.btn('go', words)}`); let u = input.using; if (n > 1) L.controls('walk'); hint(); S.top(list[0].name);
    for (yield; ;) {
      const dt = yield, x = input.stick.x, dir = Math.abs(x) > 0.5 ? Math.sign(x) : 0; turned += dt;
      if (dir && !was && n > 1) { at = (at + dir + n) % n; sound.clack(1.3, 0.35); S.top(list[at].name); } was = dir; X.turn(0.12 * Math.sin(L.t * 0.7));
      if (u !== input.using) { u = input.using; hint(); }
      list.forEach((o, i) => { const { P, size } = o.kits[0], me = i === at, s = (me ? 1 : 0.62) * clamp(0.62 / size, 0.6, 1.5); P.scale.setScalar(P.scale.x + (s - P.scale.x) * Math.min(1, dt * 10)); P.position.copy(front(i, n, 0.3 + (me ? 0.05 + 0.02 * Math.sin(L.t * 3) : -0.04))); P.rotation.y = me ? P.rotation.y + dt * 1.4 : STAND.face + 0.5; });
      if (input.press) break;
    }
    S.hint(); S.top(); sound.tock(); L.controls(null);
    list.forEach((o, i) => { if (i !== at) S.par((function* () { const { P } = o.kits[0]; for (let t = 0; t < 0.35;) { t += yield; P.scale.multiplyScalar(0.85); P.position.y -= 0.02; } P.removeFromParent(); })()); });
    return list[at];
  }
  // The first bike once it has been let go: it rolls on by itself, over the pile and round the world, for good.
  const loose = { on: false, x: 0, y: 0, z: 0, vy: 0, v: 0, h: Math.PI / 2, held: false, bike: null, passes: 0,
    make(build) { loose.bike?.m.removeFromParent(); loose.bike = bikeOf(build, { lite: true }); fuse(loose.bike.m); scene.add(loose.bike.m); loose.build = build; },
    stand(x, z, h) { Object.assign(loose, { x, z, y: high(x, z), h, v: 0, vy: 0, on: false }); loose.pose(0); },
    pose(dt) { const { b } = loose.bike; b.vx = Math.sin(loose.h) * loose.v; b.vz = Math.cos(loose.h) * loose.v; loose.bike.pose(loose.x, loose.y, loose.z, loose.h, false, dt); },
    step(dt, want = 5.4) {
      if (!loose.on) return;
      loose.v += (want - loose.v) * Math.min(1, dt * 0.9); loose.x += Math.sin(loose.h) * loose.v * dt; loose.z += Math.cos(loose.h) * loose.v * dt;
      if (Math.abs(loose.x) > EDGE) { loose.x -= Math.sign(loose.x) * EDGE * 2; loose.passes++; }
      if (Math.abs(loose.z) > EDGE) loose.z -= Math.sign(loose.z) * EDGE * 2;
      const g = high(loose.x, loose.z); loose.vy -= 9.8 * dt; loose.y += loose.vy * dt; if (loose.y <= g) { if (loose.vy < -4) { sound.land(0.4); } loose.vy = loose.was != null ? clamp((g - loose.was) / Math.max(dt, 1e-3), -3, 5) : 0; loose.y = g; } loose.was = g;
      loose.pose(dt);
    } };
  S.loose = loose;
  // Bells that came down with the rest, as big as pumpkins, out on the grass: ride through one and it rings, and rung in their order they are a tune. spots: [[x, z, how far up]].
  const BELL = [0xffd91a, 0xe0473a, 0x3f7fd6, 0xf7f1e3, 0xff8fb0], NOTES = [0, 4, 7, 9, 7, 12, 9, 7, 4, 7, 9, 12, 14, 16, 12, 19];
  const bells = spots => {
    const B1 = { rung: 0, all: spots.map(([x, z, up = 0], i) => { const m = solid([[new THREE.SphereGeometry(0.42, 14, 8, 0, 6.3, 0, 1.6), BELL[i % BELL.length], 0, 0.06, 0], [C(0.44, 0.4, 0.07, 16), 0xc4c8ce, 0, 0.03, 0], [new THREE.SphereGeometry(0.07, 8, 6), 0xc4c8ce, 0, 0.5, 0], [B(0.26, 0.09, 0.1), 0x3a3b3f, 0.5, 0.06, 0]]); S.add(m); return { m, x, z, y: high(x, z) + up + 0.12, i, t: 9, was: false }; }),
      reached: -1, next: () => B1.all[B1.reached + 1],   // one ridden by isn't gone back for
      step(dt, ...who) { for (const q of B1.all) { q.t += dt; const k = Math.exp(-q.t * 2.6); q.m.position.set(q.x, q.y + 0.07 * Math.sin(L.t * 2 + q.i) + 1.1 * k * Math.abs(Math.sin(q.t * 7)), q.z); q.m.rotation.set(0.3 * k * Math.sin(q.t * 30), q.i + L.t * 0.4 + 9 * (1 - k), 0.3 * k * Math.cos(q.t * 27)); q.m.scale.setScalar(1 + 0.35 * k); if (q.i > B1.reached && q.i < B1.reached + 5 && who[0] && Math.hypot(who[0].x - q.x, who[0].z - q.z) < 3.4) B1.reached = q.i;
        if (q.t > 1.6 && who.some(p => p && Math.hypot(p.x - q.x, p.z - q.z) < 1.6 && Math.abs(p.y + 0.6 - q.y) < 1.5)) { q.t = 0; if (!q.was) { q.was = true; B1.rung++; } const f = 523 * 2 ** (NOTES[q.i % NOTES.length] / 12); sound.tone({ type: 'sine', freq: f, to: f, len: 0.7, vol: 0.07 }); sound.bell(f * 4); input.rumble(0.12, 0.4, 70); } } },
    };
    B1.step(0); S.bells = B1; return B1;
  };
  const things = [];                                                     // bikes parked about, taken away with the set
  const parked = (build, x, z, h) => { const k = bikeOf(normalise({ ...build, kickstand: 'greenfield-sk2' }), { lite: true }); k.b.onStand = true; fuse(k.m); k.pose(x, high(x, z), z, h, false, 0.016); S.add(k.m); things.push(k); return k; };

  // ---- The builds ----
  const FIRST = { frame: 'univega-alpina-pro-90', brakes: HIS_BIKE.brakes };
  const FIRST_CHOICES = [
    ['The wheels', WHEELS, [{ tyres: 'panaracer-smoke' }, { tyres: 'schwalbe-fat-frank', rims: 'velocity-cliffhanger-gold' }, { tyres: 'rene-herse-rat-trap-pass', rims: 'velocity-cliffhanger-purple' }], 'tyres'],
    ['The bars', COCKPIT, [{ bars: 'nitto-b352-albatross', grips: 'cork' }, { bars: 'jones-loop-h-bar', grips: 'esi-chunky-orange' }, { bars: 'crust-towel-rack' }], 'bars'],
    ['A seat', SEAT, [{ saddle: 'brooks-flyer' }, { saddle: 'brooks-swift-racing-green' }, { saddle: 'wtb-speed-v' }], 'saddle']];
  const TRACK = normalise({ ...HIS_BIKE, frame: 'bianchi-pista-10', tyres: 'continental-gatorskin', rims: 'velocity-deep-v-red', bars: 'nitto-b352-albatross', grips: 'cork', saddle: 'selle-san-marco-regal', pedals: 'mks-sylvan-touring' });
  const FAT = normalise({ ...HIS_BIKE, frame: 'surly-krampus', tyres: 'maxxis-minion-dhf-plus', rims: 'velocity-cliffhanger-gold' });

  const sky = { m: null };                                                // his frame, up there, all this while
  const hisFrame = () => { const m = drawn(normalise({ ...HIS_BIKE })), k = lift(m, ['frame']); k.P.traverse(o => { if (o.material) o.material.fog = false; }); return k; };
  const float = (y, x = -11, z = 84) => { sky.k ??= hisFrame(); sky.y = y; sky.on = true; scene.add(sky.k.P); sky.k.P.scale.setScalar(sky.size ?? 1); sky.at = [x, z]; };
  ticks.push(dt => { if (!sky.on) return; sky.y -= dt * (sky.rate ?? 0.1); const P = sky.k.P; P.position.set(sky.at[0], Math.max(sky.least ?? 24, sky.y), sky.at[1]); P.rotation.set(L.t * 0.21, L.t * 0.34, 0.5 + 0.3 * Math.sin(L.t * 0.23)); });

  const begin = (pileUp = true) => { there = pileUp; if (pileUp) pile.done(); else pile.root.visible = false; arrow.over(null); L.fresh(); G.stop(); S.later(() => { G.stop(); arrow.over(null); S.hint(); S.top(); }); };

  // ---------------------------------------------------------------- it comes down
  function* skyStep() {
    begin(false); loose.bike?.m.removeFromParent(); loose.on = false; loose.bike = null;
    const x = 2.2, z = 91; W.put(x, z, -1.9); W.show(true); cat.put(3.3, 90.2, -1.7); Object.assign(sky, { least: 3, rate: 1.05, size: 1 }); float(39);
    let up = 0, shake = 0; const see = V(0, 0, 0);
    S.par((function* () { for (; ;) { const dt = yield; see.copy(sky.k.P.position); W.look = up > 0 ? [see.x, see.y, see.z] : null; W.pose(dt); cat.step(dt, up ? null : { x: -11, z: 84 }); cat.cat.q.headDown = up ? 0.25 : -0.55; } })());
    S.dark = 1;
    // Only the sky, and it.
    const watch = secs => (function* () { for (let t = 0; t < secs;) { t += yield; const p = sky.k.P.position; S.look([p.x + 1.9, p.y + 0.1 - 0.12 * t, p.z + 2.6], [p.x, p.y, p.z], 44); } })();
    S.par(S.fade(0, 0.5)); yield* watch(3.6);
    // The ground: he hasn't seen it. The cat has.
    const low = [V(x + 2.6, land(x, z) + 1.2, z + 2.8), V(x - 0.4, land(x, z) + 1.25, z - 0.5), 46];
    for (let t = 0; t < 1.6;) { t += yield; S.look(...low); }
    S.say('Where’s my bike?', 1.8); for (let t = 0; t < 2.1;) { t += yield; S.look(...low); }
    meow(sound, 0.05); up = 1; for (let t = 0; t < 1.1;) { t += yield; S.look(...low); }
    const back = [V(x + 1.9, land(x, z) + 0.75, z + 1.5), V(-4, 16, 87), 52];
    yield* S.shot(low, [back[0], V(-3, 7, 87), 52], 1.6); yield* S.shot([back[0], V(-3, 7, 87), 52], [back[0], V(sky.at[0] + 2, Math.max(8, sky.y - 1.5), 85), 52], 1.6);
    yield* S.wait(0.7);
    // One pedal. A wheel. Then the rest.
    const fall = (k, p, from, vx, vz) => { scene.add(k.P); S.add(k.P); const v = V(vx, 0, vz), q = V(p.x - vx * Math.sqrt(from / 4.9), p.y + from, p.z - vz * Math.sqrt(from / 4.9)); return { k, v, q, n: 0 }; };
    const pedals = drawn(normalise(HIS_BIKE)), one1 = lift(pedals, ['pedals'], c => c.x > 0), w1 = wheels(normalise(HIS_BIKE))[0], g0 = land(x, z);
    const f1 = fall(one1, V(x - 1.5, g0 + 0.05, z + 0.2), 9, 0.1, 0); one1.P.scale.setScalar(1.2);
    const eye = [V(x + 1.9, g0 + 1.15, z + 3.4), V(x - 0.9, g0 + 0.85, z), 48]; S.look(...eye);
    for (let t = 0; t < 2.2;) { const dt = yield; t += dt; f1.v.y -= 9.8 * dt; f1.q.addScaledVector(f1.v, dt); if (f1.q.y < g0 + 0.05) { f1.q.y = g0 + 0.05; if (f1.n < 4) { [() => sound.clank(), () => sound.clack(1.2, 0.8), () => sound.clack(1.5, 0.4), () => sound.clack(1.7, 0.2)][f1.n++](); f1.v.y = Math.abs(f1.v.y) * 0.34; } else f1.v.set(0, 0, 0); } if (f1.n < 4) one1.P.rotation.set(t * 7, t * 3, t * 5); one1.P.position.copy(f1.q); W.look = f1.n ? [f1.q.x, f1.q.y, f1.q.z] : W.look; if (f1.n) up = -1; S.look(...eye); }
    up = -1; W.look = [f1.q.x, f1.q.y, f1.q.z];
    const f2 = fall(w1, V(x - 3.2, g0 + 0.33, z - 1.3), 14, 0, 0); w1.P.rotation.set(0, 1.5, 0);
    for (let t = 0; t < 4;) { const dt = yield; t += dt; f2.v.y -= 9.8 * dt; f2.q.addScaledVector(f2.v, dt); if (f2.q.y < g0 + 0.33 && f2.v.y < 0) { f2.q.y = g0 + 0.33; if (f2.n < 5) { sound.land(0.7 / (1 + f2.n)); f2.v.y *= -0.52; } else f2.v.y = 0; f2.n++; f2.v.x = 2.1; f2.v.z = 0.12; } if (f2.n) w1.P.rotateX(dt * 6.6); w1.P.position.copy(f2.q); W.look = [f2.q.x, f2.q.y, f2.q.z]; S.look(eye[0], V(lerp(eye[1].x, f2.q.x, ease(t / 2.5) * 0.45), eye[1].y, eye[1].z), 48); }
    one1.P.removeFromParent(); w1.P.removeFromParent();
    // From off to one side, all of it, with him small in front.
    const wide = [V(-2.2, 1.35, 100.4), V(-15.5, 5.5, 87), 60]; S.wide(true); W.put(-6.6, 95.2, -2.1); cat.put(-5.7, 95.9, -2.1); W.look = [PILE.x, 8, PILE.z];
    for (let t = 0, said = false; t < pile.LONG;) {
      const dt = yield; t += dt; const n = pile.at(t, dt); shake = lerp(shake, Math.min(1, n / 120), 0.1); const j = 0.035 * shake, k = ease(t / pile.LONG);
      if (n > 40 && Math.random() < 0.2) input.rumble(0.4 * shake, 0.3, 80);
      S.look(V(lerp(wide[0].x, -3.4, k) + (Math.random() - 0.5) * j, wide[0].y + (Math.random() - 0.5) * j, wide[0].z), V(wide[1].x, lerp(7.4, 3.2, k), wide[1].z), 60);
      if (t > pile.LONG * 0.35 && !said) { said = true; cat.to = V(-4.4, land(-4.4, 96.2), 96.2); }
    }
    pile.done(); there = true; sky.y = Math.max(sky.y, 30); sky.least = 24; sky.rate = 0.08;
    yield* S.wait(0.9); sound.bell(2300); yield* S.wait(0.9); S.wide(false);
    const face = [V(W.x - 1.9, W.y + 1.5, W.z - 0.9), V(W.x, W.y + 1.48, W.z), 40]; for (let t = 0; t < 0.9;) { t += yield; S.look(...face); }
    yield* S.line('Every one?', 1.8); yield* S.wait(0.4);
    yield* S.fade(1, 0.5);
  }

  // Walking about till he is by the stand and asks for it.
  // A few steps to the stand, and it starts by itself.
  function* toStand(goal) {
    G.walk([W.x, W.z, W.face]); S.dark > 0.5 && S.par(S.fade(0, 0.5)); arrow.over(V(middle.x, middle.y, middle.z), 2.7); L.goal(goal);
    for (; ;) { const dt = yield; loose.step(dt); W.frame(dt); W.chase(dt); cat.step(dt, W); arrow.lead(W, high); L.hits.on = L.hits.off = 0; L.tell(input.stick.x || input.stick.y ? '' : S.btn('walk', 'Walk to the arrow')); if (W.near(middle, 2.3)) break; }
    S.hint(); L.fresh(); arrow.over(null); arrow.lead(null); L.controls(null); sound.tock(); yield* atStand();
  }
  function* atStand() {
    // He stands behind it, to look at what he's doing.
    const p = V(middle.x + away.x * 0.75 + across.x * 1.35, 0, middle.z + away.z * 0.75 + across.z * 1.35); W.put(p.x, p.z, Math.atan2(-away.x - across.x * 0.9, -away.z - across.z * 0.9)); W.look = [middle.x, middle.y + 0.8, middle.z];
    const c0 = [camera.position.clone(), V(middle.x, middle.y + 1, middle.z), camera.fov]; yield* S.shot(c0, bench(), 0.7);
  }
  const working = () => { let on = true; S.par((function* () { for (; on;) { const dt = yield; loose.step(dt); W.pose(dt); cat.step(dt, middle); if (Math.hypot(loose.x - middle.x, loose.z - middle.z) < 14 && loose.on && loose.bike) W.look = [loose.x, loose.y + 0.8, loose.z]; else W.look = [middle.x, middle.y + 0.8, middle.z]; } })()); return () => { on = false; W.look = null; }; };

  // ---------------------------------------------------------------- one: it only has to roll
  function* firstStep() {
    begin(); if (!sky.on || sky.y < 24) { sky.least = 24; sky.rate = 0.08; float(34); }
    loose.bike?.m.removeFromParent(); loose.on = false;
    const base = normalise({ ...HIS_BIKE, ...FIRST }), X = hang(); X.put(rest(base)); X.put(lift(drawn(base), ['pedals']));
    // Drawn while it is still dark.
    const lots = FIRST_CHOICES.map(([, slots, list, slot]) => list.map(o => { const build = normalise({ ...base, ...o }), m = drawn(build); return { o, name: title(one(slot, build[slot])), kits: slots === WHEELS ? wheels(build) : [lift(m, slots)], cables: slots === COCKPIT ? lift(m, CABLES) : null }; }));
    W.put(-2.4, 91.6, -2.4); W.show(true); cat.put(-3.4, 91.8, 2);
    yield* toStand('Build a bike');
    const over = working(); let build = { ...base };
    yield* S.line('It only has to roll.', 1.7);
    for (let i = 0; i < 3; i++) {
      L.goal(['Pick some wheels', 'Pick some bars', 'Pick a seat'][i], i + 1, 3); const c = yield* pick(X, lots[i], 'Put it on'); Object.assign(build, c.o);
      for (const k of c.kits) { if (!k.P.parent) { scene.add(k.P); k.P.position.copy(c.kits[0].P.position); k.P.scale.setScalar(0.3); } }
      if (c.cables) S.par((function* () { yield* S.wait(0.55); X.put(c.cables); })());
      if (c.kits.length > 1) { S.par(X.send(c.kits[1], 0.7, () => sound.clack(0.8, 0.7))); yield* S.wait(0.18); yield* X.send(c.kits[0], 0.6); yield* S.wait(0.3); } else yield* X.send(c.kits[0], 0.55, i === 2 ? () => sound.thunk() : undefined);
    }
    L.goal(''); build = normalise(build); X.turn(0); sound.pickup(); yield* S.wait(0.5);
    // Down onto the ground, turned the way it will go, and shoved.
    loose.make(build); loose.passes = 0; const from = STAND.face, to = Math.PI / 2; loose.stand(STAND.x, STAND.z, from); X.gone(); X.A.removeFromParent(); sound.land(0.3);
    over(); W.put(STAND.x - 0.66, STAND.z + 0.42, to); W.hands = [[0.06, 1.0, 0.42], [0.42, 1.02, 0.62]];
    let hold = true; S.par((function* () { for (; hold;) { const dt = yield; W.pose(dt); cat.step(dt, middle); } })());
    const side = [V(STAND.x + 1.4, middle.y + 1.35, STAND.z + 3.9), V(STAND.x + 0.4, middle.y + 0.8, STAND.z), 44]; yield* S.shot(bench(), side, 0.9);
    X.plate.visible = false; L.goal('Give it a push');
    yield* S.hold('Hold, then let it go', 0.9, k => { const q = ease(k); W.x = STAND.x - 0.66 - 0.45 * q; loose.x = STAND.x - 0.45 * q; loose.v = -0.2; loose.pose(0.016); }, 0);
    L.goal(''); loose.v = 1; loose.on = true; sound.whoosh(); W.hands = [[-0.1, 1.15, 0.6], [0.3, 1.15, 0.62]];
    for (let t = 0; t < 0.35;) { const dt = yield; t += dt; W.x += dt * 2.6; loose.v = lerp(1, 5.4, t / 0.35); loose.step(dt, 5.6); S.look(...side); }
    W.hands = null; hold = false; W.v = 0;
    for (let t = 0; t < 4.6;) { const dt = yield; t += dt; loose.step(dt); W.look = [loose.x, loose.y + 0.6, loose.z]; W.pose(dt); cat.step(dt, loose); const k = ease(t / 3); S.look(side[0].clone().lerp(V(STAND.x - 2.4, middle.y + 1.75, STAND.z + 1.7), k), side[1].clone().lerp(V(STAND.x + 9, middle.y + 0.7, STAND.z), k), 44); if (t > 2.6 && t - dt <= 2.6) S.say('It rolls.', 1.6); }
    W.look = null; yield* S.fade(1, 0.6);
  }

  // Things hung in the air over the pile to be taken: [{ kits, at, size, take() }].
  const hover = o => { o.kits.forEach((k, i) => { S.add(k.P); k.P.scale.setScalar(o.size); }); o.t = Math.random() * 6; o.step = dt => { o.t += dt; o.kits.forEach((k, i) => { k.P.position.set(o.at.x + (o.gap ?? 0) * (i - 0.5) * Math.cos(o.t), o.at.y + 0.08 * Math.sin(o.t * 2), o.at.z + (o.gap ?? 0) * (i - 0.5) * -Math.sin(o.t)); k.P.rotation.set(0, o.t * 1.2, o.tilt ?? 0); }); }; o.step(0); return o; };

  // ---------------------------------------------------------------- two: the obvious part doesn't fit
  function* secondStep() {
    begin(); if (!sky.on) { sky.least = 24; sky.rate = 0.08; float(28); } sky.y = Math.min(sky.y, 28); sky.least = 19;
    if (!loose.bike) loose.make(normalise({ ...HIS_BIKE, ...FIRST, tyres: 'schwalbe-fat-frank', rims: 'velocity-cliffhanger-gold', bars: 'nitto-b352-albatross', saddle: 'brooks-flyer' }));
    if (!loose.on) { loose.stand(60, STAND.z + 1.5, Math.PI / 2); loose.v = 5; loose.on = true; }
    const X = hang(), m0 = drawn(TRACK); X.put(rest(TRACK)); X.put(lift(m0, ['pedals'])); X.put(lift(drawn(TRACK), [...COCKPIT, ...CABLES])); X.put(lift(drawn(TRACK), SEAT));
    const thin = wheels(TRACK), fat = wheels(FAT), tyre = one('tyres', 'maxxis-minion-dhf-plus'), said = why('tyres', tyre, TRACK), most = +(/up to (\d+) mm/.exec(why('tyres', one('tyres', 'panaracer-gravelking-sk'), TRACK) ?? '')?.[1] ?? 25);
    void said;
    W.put(STAND.x + 3.4, STAND.z + 2.6, -2.2); W.show(true); cat.put(-3.6, 90.4, 2);
    yield* toStand('Build a faster one');
    let over = working();
    L.goal('Put some wheels on it'); const c = yield* pick(X, [{ kits: fat, name: title(tyre) }], 'Put them on'); L.goal('');
    // As far as the fork will let it.
    const f = c.kits[0], home = thin[0].home, jam = V(home.x, home.y - 0.13, home.z + 0.1); scene.attach(f.P); X.A.attach(f.P); const p0 = f.P.position.clone(), q0 = f.P.quaternion.clone(), s0 = f.P.scale.x, none = new THREE.Quaternion();
    for (let t = 0; t < 1;) { t = Math.min(1, t + (yield) / 0.6); const e = ease(t); f.P.position.lerpVectors(p0, jam, e); f.P.quaternion.slerpQuaternions(q0, none, e); f.P.scale.setScalar(lerp(s0, 1, e)); }
    sound.bonk(); input.rumble(0.6, 0.3, 120); const near = [V(bench()[0].x * 0.45 + (middle.x + away.x * -0.2) * 0.55 + across.x * 0.75, middle.y + 0.95, bench()[0].z * 0.45 + (middle.z) * 0.55 + across.z * 0.75), V(middle.x + Math.sin(STAND.face) * 0.55, middle.y + 0.62, middle.z + Math.cos(STAND.face) * 0.55), 38];
    for (let t = 0; t < 0.25;) { t += yield; X.A.rotation.z = 0.04 * Math.sin(t * 50) * (1 - t / 0.25); } X.A.rotation.z = 0;
    yield* S.shot(bench(), near, 0.7);
    S.top(`<span style="font-size:1.35em">The tire: ${inches(75)} in wide. &nbsp; The gap: ${inches(most)} in.</span>`);
    let creak = 0;
    yield* S.hold('Hold to push harder', 1.1, (k, dt) => { f.P.position.set(jam.x + 0.004 * Math.sin(L.t * 70) * k, lerp(jam.y, jam.y + 0.05, k), lerp(jam.z, jam.z - 0.03, k)); X.A.rotation.z = 0.05 * k * Math.sin(L.t * 9); X.A.position.y = middle.y + STAND.up + 0.12 * k; if ((creak -= dt) < 0) { creak = 0.22; squeak(sound, 0.35 + 0.3 * k, 0.03); } }, 1.2);
    // No.
    sound.boing(); sound.bonk(); input.rumble(1, 0.6, 180); X.A.rotation.z = 0; S.top(); scene.attach(f.P); const v = V(-away.x * 1.6 + across.x * 1.2, 5.2, -away.z * 1.6 + across.z * 1.2); let hits = 0;
    S.par(S.shot(near, bench(3.9, 1.5, 0.8), 0.6));
    cat.to = V(cat.at.x + 1.6, land(cat.at.x + 1.6, cat.at.z + 1.4), cat.at.z + 1.4);
    for (let t = 0; t < 3;) { const dt = yield; t += dt; v.y -= 9.8 * dt; f.P.position.addScaledVector(v, dt); const g = land(f.P.position.x, f.P.position.z) + 0.37; if (f.P.position.y < g && v.y < 0) { f.P.position.y = g; v.y *= -0.5; if (hits++ < 4) sound.land(0.5 / hits); } f.P.rotation.x += dt * 6; if (t > 1.3 && t - dt <= 1.3) S.say('Skinny ones, then.', 1.9); }
    f.P.removeFromParent(); over();
    // They are at the very top, of course. Up there on foot; back down is a cut.
    const spot = V(PILE.x, high(PILE.x, PILE.z) + 0.75, PILE.z), H1 = hover({ kits: thin, at: spot, size: 1.15, gap: 0.5 }); W.put(STAND.x - 1.7, STAND.z + 0.6, -1.7); G.walk([W.x, W.z, W.face]); arrow.over(spot, 1.1); L.goal('Get the skinny wheels');
    yield* S.shot(bench(3.9, 1.5, 0.8), [V(W.x + 3.4, W.y + 2.1, W.z + 0.6), V(PILE.x, 3.2, PILE.z), 58], 0.8);
    for (; ;) { const dt = yield; loose.step(dt); W.frame(dt); W.chase(dt); cat.step(dt, W); H1.step(dt); arrow.lead(W, high); L.hits.on = L.hits.off = 0; L.tell(W.v < 0.3 || W.near(V(STAND.x, 0, STAND.z), 4) ? S.btn('walk', 'Up the pile') : ''); if (W.near(spot, 1.7)) break; }
    S.hint(); L.fresh(); sound.clank(); sound.chains(); input.rumble(0.3, 0.5, 120);
    // One in each hand, held up to be looked at, and down again.
    const holds = () => thin.forEach((k, i) => { const s = i ? 1 : -1, a = W.face; k.P.scale.setScalar(1); k.P.position.set(W.x - Math.cos(a) * s * -0.42 + Math.sin(a) * 0.1, W.y + 0.72, W.z + Math.sin(a) * s * -0.42 + Math.cos(a) * 0.1); k.P.rotation.set(0, a, 0); });
    W.hands = [[-0.4, 0.98, 0.16], [0.4, 0.98, 0.16]]; arrow.over(null); arrow.lead(null); L.controls(null); L.goal('');
    for (let t = 0; t < 0.9;) { const dt = yield; t += dt; loose.step(dt); W.frame(dt, { free: false }); W.chase(dt); cat.step(dt, W); holds(); }
    yield* S.fade(1, 0.2); W.hands = null; { const p = V(middle.x + away.x * 0.75 + across.x * 1.35, 0, middle.z + away.z * 0.75 + across.z * 1.35); W.put(p.x, p.z, Math.atan2(-away.x - across.x * 0.9, -away.z - across.z * 0.9)); } thin.forEach((k, i) => { k.P.position.copy(front(i, 2)); k.P.rotation.set(0, STAND.face, 0); }); over = working(); S.look(...bench()); yield* S.fade(0, 0.25); L.goal('Put them on'); yield* S.press('Put them on'); L.goal('');
    S.par(X.send(thin[1], 0.7, () => sound.clack(1, 0.7))); yield* S.wait(0.35); yield* X.send(thin[0], 0.7); yield* S.wait(0.35); sound.pickup(); yield* S.wait(0.6);
    // Fast. And there is something to catch.
    over(); const R = rideKit(L, { build: TRACK, world, edge: EDGE }); S.later(() => R.drop()); G.R = R; X.gone(); X.A.removeFromParent(); X.plate.visible = false;
    yield* S.fade(1, 0.25); loose.x = clamp(loose.x, -200, 200); loose.stand(STAND.x + 16, STAND.z - 0.5, Math.PI / 2); loose.v = 4.6; loose.on = true; loose.was = null; loose.vy = 0;
    G.ride([STAND.x, STAND.z + 0.6, Math.PI / 2]); G.may = false; G.frame(0.016); S.par(S.fade(0, 0.35)); S.say('Get back here.', 1.8); L.goal('Catch the first bike');
    // It goes from side to side, and there is a bell at the end of every swing or thereabouts: it rings them, and he can too.
    const swing = x => 2.9 * Math.sin((x - loose0.x) / 7), loose0 = { x: loose.x, z: loose.z }, ring = bells(Array.from({ length: 12 }, (_, i) => { const x = loose0.x + 9 + i * 7; return [x, loose0.z + swing(x)]; }).filter(q => q[0] < EDGE - 4 && !green.blocked(q[0], q[1], 0)));
    let grab = 0, rode = 0, long = 0;   // the longer it takes, the slower it goes and the longer his arm
    for (; grab < 0.15;) { const dt = yield; G.frame(dt); const b = R.b; let dx = loose.x - b.x, dz = loose.z - b.z; if (Math.abs(dx) > EDGE) dx -= Math.sign(dx) * EDGE * 2; const d = Math.hypot(dx, dz); if (!loose.passes) loose.h = Math.PI / 2 - Math.atan2(2.9 / 7 * Math.cos((loose.x - loose0.x) / 7), 1); long += dt; loose.step(dt, Math.max(1.6, (d < 14 ? 3.9 : 4.6) - Math.max(0, long - 8) * 0.12)); ring.step(dt, R.at(), loose); cat.step(dt, R.at()); arrow.over(V(b.x + dx, loose.y, b.z + dz), 1.9, 0.6); arrow.lead(b, high); rode += R.speed() * dt; L.tell(rode < 12 ? S.btn('pedal', 'Catch it') : ''); grab = d < 2.4 + Math.min(2, long * 0.05) ? grab + dt : 0; }
    S.hint(); L.fresh(); sound.tock(); input.rumble(0.4, 0.4, 100); S.say('Got you.', 1.5); loose.on = false; arrow.over(null); arrow.lead(null); L.goal('');
    let gx = 0; const beside = dt => { const b = R.b, h = b.heading; gx = Math.min(1, gx + dt * 2.5); const x = b.x + Math.cos(h) * 0.78, z = b.z - Math.sin(h) * 0.78; loose.x = lerp(loose.x, x, gx < 1 ? 0.25 : 1); loose.z = lerp(loose.z, z, gx < 1 ? 0.25 : 1); loose.y = high(loose.x, loose.z); loose.h = h; loose.v = R.speed(); loose.pose(dt); loose.bike.m.rotation.z += 0; };
    // Side by side for a moment, one hand on it, and that's that: no need to ride all the way back.
    for (let t = 0; t < 2.4;) { const dt = yield; t += dt; if (t < 1.4) { G.frame(dt); } else { R.frame(dt, true); R.chase(dt); } beside(dt); ring.step(dt, R.at()); cat.step(dt, R.at()); }
    yield* S.fade(1, 0.6); loose.stand(-2.6, 93.2, 2.4);
  }

  // ---------------------------------------------------------------- three: his
  function* mineStep() {
    begin(); const mine = normalise({ ...HIS_BIKE }), g = middle.y;
    if (loose.bike) loose.bike.m.removeFromParent();
    parked(loose.build ?? normalise({ ...HIS_BIKE, ...FIRST, bars: 'nitto-b352-albatross' }), -1.6, 93.4, 2.5); parked(TRACK, -3.1, 93.9, 2.6);
    const all = drawn(mine), base = drawn(mine), kFrame = sky.k ?? hisFrame(); sky.k = kFrame; sky.on = false;
    const parts = [['rearMech', 'frontMech', 'brakes', 'cranks', 'chain'], null, null, [...COCKPIT, ...CABLES].filter(s => s !== 'grips'), SEAT], kits = [lift(base, ['collar', 'ferrules', ...parts[0]]), ...wheels(mine).reverse(), lift(all, parts[3]), lift(all, ['saddle'])], own = { pedals: lift(drawn(mine), ['pedals']), grips: lift(drawn(mine), ['grips']) };
    const X = hang(); W.put(STAND.x + 0.5, STAND.z + 2.9, -2.9); W.show(true); G.walk([W.x, W.z, W.face]); L.controls(null); cat.put(STAND.x + 1.1, STAND.z + 2.3, -2.4);
    // It gets here. It took its time.
    const P = kFrame.P; S.later(() => { P.removeFromParent(); }); scene.add(P); const turn = q => P.quaternion.slerpQuaternions(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.9, 2.2, 0.7)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, STAND.face, 0)), q), end = V(0, 0, 0).copy(kFrame.home).applyAxisAngle(V(0, 1, 0), STAND.face).add(V(middle.x, middle.y + STAND.up, middle.z));
    const view = [V(STAND.x + 4.1, g + 0.9, STAND.z + 3.3), V(STAND.x + 0.2, g + 2.4, STAND.z + 0.3), 50]; S.dark = 1; S.par(S.fade(0, 0.8));
    let home1 = false;
    for (let t = 0; t < 5;) { const dt = yield; t += dt; const k = Math.min(1, t / 4.4), e = 1 - (1 - k) ** 1.7; if (!home1) { P.position.set(end.x, end.y + 9 * (1 - e), end.z); turn(ease(e)); W.look = [P.position.x, P.position.y, P.position.z]; } W.pose(dt); cat.step(dt, middle); cat.cat.q.headDown = -0.5 * (1 - e); S.look(view[0], [view[1].x, lerp(g + 2.6, g + 0.95, ease(e)), view[1].z], 50); if (k === 1 && !home1) { home1 = true; X.A.attach(P); P.position.copy(kFrame.home); P.quaternion.identity(); sound.bell(2100); input.rumble(0.1, 0.3, 90); } }
    yield* S.line('That one’s mine.', 1.9); W.look = null;
    // Two things about it came out of a drawer: they are in the pile, among others nearly the same. The arrow has the right ones, one after the other; the rest are there to be made fun of.
    const got = { pedals: false, grips: false }, count = () => S.count([['pedals', 'The pedals'], ['grips', 'The grips']].map(([k, n]) => got[k] ? `<div style="color:#ffe27a">✓ ${n}</div>` : `<div>☐ ${n}</div>`).join(''));
    const at = (a, d, up = 0.85) => { const x = PILE.x + Math.cos(a) * d, z = PILE.z + Math.sin(a) * d; return V(x, high(x, z) + up, z); };
    const near = [['pedals', 'oneup-aluminum-green', at(1.25, 6.4), 'Not green.'], ['pedals', 'oneup-aluminum-orange', at(2.3, 5.6), 'No.'], ['pedals', 'oneup-aluminum-purple', at(0.5, 5.4), 'There they are.'], ['grips', 'oury-black', at(-1.25, 6.2), 'Too sensible.'], ['grips', 'esi-chunky-orange', at(3.3, 4.4), 'Nope.'], ['grips', 'odi-mushroom-red', at(-0.45, 4.6), 'Mushrooms.']];
    const list = near.map(([slot, id, p, words]) => { const m = drawn(normalise({ ...mine, [slot]: id })), both = m.userData.slots[slot], a = lift(m, [slot], c => c.x > 0), b = lift(m, [slot], c => c.x <= 0); void both; return hover({ slot, id, words, right: own[slot] && mine[slot] === id, kits: [a, b], at: p, size: slot === 'pedals' ? 3 : 2.6, gap: 0.55, tilt: 0.3 }); });
    G.walk([W.x, W.z, W.face]); count(); S.say('Purple pedals. Red grips.', 2.8);
    yield* S.shot([view[0], V(view[1].x, g + 0.95, view[1].z), 50], [V(W.x + 3.2, W.y + 1.95, W.z + 2.2), V(PILE.x, 1.6, PILE.z), 58], 0.9); L.controls('walk');
    const carried = [];
    for (; !(got.pedals && got.grips);) {
      const dt = yield; W.frame(dt); W.chase(dt); cat.step(dt, W); L.hits.on = L.hits.off = 0; for (const o of list) if (!o.gone) o.step(dt);
      const want = list.find(q => q.right && !q.gone); L.goal(want?.slot === 'grips' ? 'Now the red grips' : 'Get the purple pedals'); arrow.over(want.at, 1, 0.8); arrow.lead(W, high);
      const o = list.find(q => q === want && W.near(q.at, 1.5)) ?? list.find(q => !q.gone && !q.right && W.near(q.at, 1.4)); L.tell(o && o !== want ? L.say('go', 'Have a look') : W.v < 0.3 ? S.btn('walk', 'Walk to the arrow') : '');
      if (o && (o === want || input.press)) {
        o.gone = true; S.say(o.words, 1.7); sound.clank();
        if (o.right) { got[o.slot] = true; count(); sound.pickup(); carried.push(o); S.par((function* () { for (let t = 0; t < 0.5;) { t += yield; o.kits.forEach(k => { k.P.position.lerp(V(W.x, W.y + 1.1, W.z), 0.2); k.P.scale.multiplyScalar(0.9); }); } o.kits.forEach(k => k.P.removeFromParent()); })()); }
        else { const a = Math.random() * 6; W.hands = null; S.par((function* () { const v = o.kits.map((k, i) => V(Math.cos(a + i) * 2.6, 4.6, Math.sin(a + i) * 2.6)); let n = 0; for (let t = 0; t < 2;) { const q = yield; t += q; o.kits.forEach((k, i) => { v[i].y -= 9.8 * q; k.P.position.addScaledVector(v[i], q); k.P.rotation.x += q * 9; const y = high(k.P.position.x, k.P.position.z) + 0.05; if (k.P.position.y < y) { k.P.position.y = y; v[i].multiplyScalar(0.4).y *= -1; if (n++ < 5) sound.clack(1.3, 0.5); } if (t > 1.5) k.P.scale.multiplyScalar(0.9); }); } o.kits.forEach(k => k.P.removeFromParent()); })()); }
      }
    }
    // Home to the stand, and it all comes to him: hold, and every piece finds its place.
    S.count(); L.tell(''); L.fresh(); arrow.over(null); arrow.lead(null); L.goal(''); L.controls(null); yield* S.wait(0.7); yield* S.fade(1, 0.2); S.par(S.fade(0, 0.3)); yield* atStand(); const over = working(); L.goal('Build your own');
    for (const o of list) if (!o.gone) o.kits.forEach(k => k.P.removeFromParent());
    const fly = [...kits], from = i => V(middle.x + away.x * 0.6 + across.x * (-4.2 + 0.3 * i), middle.y + 1.6 + 0.3 * (i % 2), middle.z + away.z * 0.6 + across.z * (-4.2 + 0.3 * i)), home = fly.map(k => k.home.clone().applyAxisAngle(V(0, 1, 0), STAND.face)), low = [0, 0.16, 0.3, 0.52, 0.72], rang = new Set();
    fly.forEach((k, i) => { S.add(k.P); k.P.visible = false; k.P.position.copy(from(i)); });
    yield* S.hold('Hold to build it', 3.2, k => {
      X.turn(lerp(0, -0.5, ease(k))); X.A.updateMatrixWorld(true);
      fly.forEach((q, i) => { const e = clamp((k - low[i]) / 0.26), s = ease(e); q.P.visible = e > 0; const to = X.A.localToWorld(q.home.clone()); q.P.position.lerpVectors(from(i), to, s).y += 1.3 * s * (1 - s); q.P.rotation.set((1 - s) * 5, STAND.face + lerp(0, -0.5, ease(k)) + (1 - s) * 7, (1 - s) * 3); if (e >= 1 && !rang.has(i)) { rang.add(i); [() => sound.ratchet(), () => sound.clack(0.8, 0.8), () => sound.clack(1, 0.8), () => sound.thunk(), () => sound.tock()][i](); input.rumble(0.3, 0.4, 80); } });
      const b = bench(lerp(3.3, 2.9, ease(k)), lerp(1.12, 1.3, ease(k)), 0.6); S.look(...b);
    });
    fly.forEach(k => X.put(k)); void home;
    const b1 = bench(2.9, 1.3, 0.6);
    for (const [slot, words] of [['pedals', 'The pedals'], ['grips', 'And the grips']]) { const k = own[slot]; S.add(k.P); k.P.position.copy(front(0, 1, 0.42)); k.P.scale.setScalar(0.9); let up = true; S.par((function* () { for (; up;) { k.P.rotation.y += (yield) * 1.6; } })()); yield* S.press(words); up = false; yield* X.send(k, 0.6, () => { sound.bolt(); sound.tock(0.6); }); yield* S.wait(0.2); }
    // All the way round it.
    L.goal(''); sound.pickup(); S.wide(true); const a0 = Math.atan2(b1[0].x - middle.x, b1[0].z - middle.z);
    for (let t = 0; t < 4;) { t += yield; const k = ease(t / 4), a = a0 + 1.25 * k, d = lerp(2.9, 2.5, k); S.look([middle.x + Math.sin(a) * d, middle.y + lerp(1.3, 0.75, k), middle.z + Math.cos(a) * d], [middle.x, middle.y + 0.66, middle.z], 42); }
    yield* S.wait(0.5); S.wide(false); yield* S.fade(1, 0.35); over();
    // And it rides: a line of bells round to the jump, off it, and up over the pile, with the last one hung in the air on top. When they're done, or he is, that's it.
    const R = rideKit(L, { build: normalise({ ...mine, kickstand: 'greenfield-sk2' }), world, edge: EDGE }); S.later(() => R.drop()); G.R = R; X.gone(); X.A.removeFromParent(); X.plate.visible = false; G.may = false;
    G.ride([STAND.x, STAND.z, Math.PI / 2]); G.frame(0.016); S.par(S.fade(0, 0.4)); let rode = 0, late = 0, time = 0;
    const line = bells(COURSE);
    for (; ;) {
      const dt = yield; time += dt; L.pads(); const off = L.hits.off; G.frame(dt); cat.step(dt, G.at()); line.step(dt, R.at()); rode += Math.min(1, R.speed() * dt); const q = line.next();
      arrow.over(q ? V(q.x, q.y, q.z) : null, 1.7, 0.42); arrow.lead(q ? R.b : null, high); L.goal(q ? 'Ring the bells' : '', line.reached + 1, COURSE.length); if (!q) late += dt;
      L.tell(rode < 8 ? S.btn('pedal', 'Ride it') : q && time > 25 ? L.say('off', 'That’ll do') : ''); if ((off && time > 25) || late > 2.2 || time > 100) break;
    }
    S.hint(); L.fresh(); arrow.over(null); arrow.lead(null); L.goal(''); L.controls(null); yield* S.fade(1, 0.35);
    // Stood on the grass, by the stand, for the picture.
    G.walk([0, 0, 0]); L.controls(null); R.put(3.2, 88.4, Math.PI / 2); R.show('off'); const enough = R.at(); { const s = 0.75; W.put(enough.x, enough.z - s, Math.PI / 2 - 0.5); W.show(true); } W.look = [R.b.x, R.b.y + 0.6, R.b.z];
    const h = R.b.heading, seat = q => [enough.x - Math.cos(h) * 2.5 * q + Math.sin(h) * 1.1, enough.z + Math.sin(h) * 2.5 * q + Math.cos(h) * 1.1], open = q => { const [x, z] = seat(q); return ![0, 0.25, 0.5, 0.75].some(k => green.blocked(lerp(x, enough.x, k), lerp(z, enough.z, k), 0)); }, [cx, cz] = seat(open(1) || !open(-1) ? 1 : -1), c = [V(cx, land(cx, cz) + 0.95, cz), V(enough.x, enough.y + 0.62, enough.z), 42];
    S.par((function* () { for (; ;) W.pose(yield); })()); const c1 = [c[0].clone().sub(c[1]).multiplyScalar(1.35).add(c[1]).setY(c[0].y + 0.4), c[1], 44]; S.look(...c1); S.par(S.fade(0, 0.4));
    yield* S.shot(c1, c, 1.8); yield* S.wait(1);
    // What the screen on his desk will show.
    { const s = document.createElement('canvas'); s.width = 1024; s.height = 672; L.renderer.render(scene, camera); const cv = L.renderer.domElement, w = Math.min(cv.width, cv.height * 1024 / 672), hh = w * 672 / 1024; s.getContext('2d').drawImage(cv, (cv.width - w) / 2, (cv.height - hh) / 2, w, hh, 0, 0, 1024, 672); shot = s; }
    yield* S.wait(0.8); yield* S.fade(1, 0.8);
  }
  await L.run([['sky', skyStep], ['first', firstStep], ['second', secondStep], ['mine', mineStep]].map(([id, run]) => ({ id, run })), how.from, how.each);
}

// ---------------------------------------------------------------- at home, after
async function after(how) {
  const H = openHome({ season: 'winter', friend: { shoes: 'out', lamp: 1, note: 'whose\nbike\nis that' }, how }), { S, sound, top } = H, F = kitchen(H);
  function* wall() {
    const { l, beer } = H.deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), cat = theCat(); S.add(cat.root); cat.at(-0.4, top, -1.62, -2.4);
    if (shot) { l.screen.ctx.drawImage(shot, 0, 0); l.screen.texture.needsUpdate = true; } else l.screen.draw({ lines: LINES, square: 2 });
    S.par((function* () { for (; ;) { const dt = yield; cat.step(dt, 0, H.t); H.castRest(cast); } })());
    arm.set(V(-1.24, top + 0.035, -1.45), V(-1.24, top + 0.05, -1.15), 0.3, 1);
    const a = [V(-0.93, 1.06, -1.2), V(-0.93, 0.87, -1.76), 40], b = [V(-0.95, 1.2, -0.98), V(-0.86, 0.95, -1.8), 44], c = [V(-0.85, 1.28, -0.85), V(1.18, 1.3, -1.6), 42];
    S.look(...a); S.dark = 1; yield* S.fade(0, 0.7); yield* S.shot(a, b, 2.2); yield* S.wait(0.4);
    // The real one.
    yield* S.shot(b, c, 1.7); yield* S.wait(2.1);
    // The can says what it says.
    const d = [V(-0.95, 1.22, -1.0), V(-1.24, 0.86, -1.52), 42], b0 = beer.position.clone(); yield* S.shot(c, d, 1.1);
    const hold = p => arm.grip(V(p.x, p.y + 0.055, p.z), V(p.x - 0.1, p.y, p.z + 0.27), V(0, 1, 0), 0.034, 0.6); for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) * 3); const p = b0.clone(); p.z += 0.1 * (1 - q); p.y += 0.02 * (1 - q); hold(p); }
    for (let q = 0; q < 1.5;) { const dt = yield; q += dt; const k = ease(q / 0.4) * (1 - ease((q - 1.1) / 0.4)); beer.position.set(b0.x + 0.02 * Math.sin(q * 24) * k, b0.y + 0.17 * k, b0.z + 0.05 * k); beer.rotation.z = 0.25 * Math.sin(q * 24) * k; hold(beer.position); if (q > 0.5 && q - dt <= 0.5) sound.tone({ noise: true, freq: 2600, len: 0.05, vol: 0.03 }); }
    beer.position.copy(b0); beer.rotation.set(0, 0, 0); sound.tock(0.6); yield* S.wait(0.4); arm.hide(); cast.hide();
    // To the fridge again.
    S.par((function* () { for (let t = 0, n = 0; ;) { t += yield; cast.hide(); if (t > 0.5 + n * 0.55 && n < 4) { n++; sound.tone({ type: 'sine', freq: 110, to: 60, len: 0.07, vol: 0.07 }); } } })());
    yield* S.shot(d, [V(-0.35, 1.58, -0.35), V(0.42, 1.2, 1.7), 52], 1.4); yield* S.shot([V(-0.35, 1.58, -0.35), V(0.42, 1.2, 1.7), 52], [V(0.3, 1.52, 0.45), V(0.4, 1.0, 1.7), 50], 1.4);
    S.par((function* () { for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.3); const e = ease(k); F.open(e); if (e < 0.55) { const h = F.handle(); arm.grip(h, V(h.x + 0.12, h.y - 0.24, h.z - 0.3), V(0, 1, 0), 0.012, 0.8); } else arm.hide(); } })()); sound.tone({ type: 'sine', freq: 90, to: 60, len: 0.1, vol: 0.12 });
    yield* S.wait(0.9); yield* S.fade(1, 0.9); yield* S.wait(0.4);
  }
  await H.run([{ id: 'wall', run: wall }], how.from, how.each);
}
void person; void live; void HIS;
