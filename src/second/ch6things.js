// The five things lying about his room in chapter 6 of Second Best Day Ever, each of which he picks up, plays with and wishes for in the game: a disc,
// a lure, a camera, a tent in its bag, a balsa glider. A thing has where it lies, where to look for it, and hands(k): what it does once it is in his.
import * as THREE from 'three';
import { solid, B, C } from './props.js';
import { lureMesh } from '../tackleMesh.js';
import { ease } from './stage.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), T = (r, t, a = Math.PI * 2) => new THREE.TorusGeometry(r, t, 6, 40, a).rotateX(Math.PI / 2);
const disc = () => { const g = solid([[C(0.092, 0.104, 0.012, 40), 0xe8622c, 0, 0.004, 0], [T(0.101, 0.0075), 0xe8622c, 0, -0.003, 0], [C(0.05, 0.05, 0.0135, 30), 0xf2d15a, 0, 0.004, 0], [C(0.03, 0.03, 0.0145, 24), 0xe8622c, 0, 0.004, 0], [B(0.05, 0.0005, 0.008), 0x3a2a22, 0.01, 0.0113, 0.072]]); return g; };
const lure = () => { const g = new THREE.Group(), l = lureMesh('beetlespin'); l.scale.setScalar(1.5); l.rotation.x = 1.35; l.position.y = -0.03; g.add(l, solid([[C(0.0008, 0.0008, 0.16, 4), 0xdfe6dc, 0, 0.07, 0]])); return g; };
const camera = () => solid([[B(0.125, 0.068, 0.036), 0x26282c], [B(0.127, 0.03, 0.038), 0x6b4a34, 0, -0.004, 0], [B(0.05, 0.022, 0.03), 0xb9bcc0, 0, 0.044, 0], [B(0.125, 0.008, 0.036), 0xb9bcc0, 0, 0.035, 0], [C(0.027, 0.029, 0.03, 24).rotateX(Math.PI / 2), 0x1b1c1f, 0, -0.002, 0.032], [C(0.02, 0.02, 0.003, 24).rotateX(Math.PI / 2), 0x5a7f9c, 0, -0.002, 0.047],
  [C(0.008, 0.008, 0.01, 14), 0xd8dadd, 0.045, 0.044, 0], [C(0.011, 0.011, 0.008, 14), 0x3a3d42, -0.046, 0.043, 0], [B(0.018, 0.01, 0.002), 0x9fc0d0, 0, 0.044, 0.0155]]);
const tent = () => solid([[new THREE.CapsuleGeometry(0.075, 0.34, 6, 18).rotateZ(Math.PI / 2), 0xd98a2b], [T(0.076, 0.006).rotateZ(Math.PI / 2), 0x3b4148, -0.1, 0, 0], [T(0.076, 0.006).rotateZ(Math.PI / 2), 0x3b4148, 0.1, 0, 0], [T(0.045, 0.007, Math.PI).rotateX(-Math.PI / 2), 0x3b4148, 0, 0.066, 0], [C(0.012, 0.012, 0.05, 10).rotateZ(Math.PI / 2), 0x3b4148, 0.265, 0, 0], [B(0.07, 0.035, 0.003), 0xf0e8d8, 0, 0.0, 0.0755]]);
export const glider = () => { const w = 0xe6cfa0, d = 0xd2b27c; return solid([[B(0.007, 0.018, 0.34), d], [B(0.24, 0.003, 0.075), w, -0.119, 0.021, 0.03, 0, 0, -0.13], [B(0.24, 0.003, 0.075), w, 0.119, 0.021, 0.03, 0, 0, 0.13], [B(0.16, 0.003, 0.045), w, 0, 0.008, -0.15], [B(0.003, 0.07, 0.05), w, 0, 0.04, -0.15], [B(0.012, 0.012, 0.03), 0x8a8d92, 0, -0.002, 0.172], [B(0.05, 0.0006, 0.03), 0xc9362b, -0.15, 0.029, 0.03, 0, 0, -0.13], [B(0.05, 0.0006, 0.03), 0xc9362b, 0.15, 0.029, 0.03, 0, 0, 0.13]]); };

// at, turn: where it lies. see: how wide the look at it is. hold: how it is held, a turn of its own, and the point and way the hand closes on (its own axes).
// A play gets { H, o, arm, eye, basis: { r, u, f }, home (where it is held, a point), put(dx, dy, dz, rx, ry, rz) } and is a generator.
export const THINGS = {
  disc: { make: disc, at: [-1.86, 0.63, 0.12], turn: [0.5, 0.4, -0.12], see: 38, hold: [0, 0, 0], grip: [V(0.098, 0, 0), V(0, 0, 1), 0.011, 0.75],
    line: 'I want to throw a disc and have the wind take it',
    *play({ H, put }) { let spin = 0; for (const h of [0.16, 0.26]) { const T = 2 * Math.sqrt(2 * h / 9.81) * 1.25; H.sound.swish?.(0.3); for (let t = 0; t < T; ) { const dt = yield; t += dt; const k = Math.min(1, t / T); spin += dt * 17; put(0, 4 * h * k * (1 - k), 0, 0, spin, 0.12 * Math.sin(k * 9), true); } spin = 0; put(0, 0, 0, 0, 0, 0); H.sound.tock?.(); for (let t = 0; t < 0.35;) { t += yield; put(0, -0.018 * Math.sin(Math.min(1, t / 0.35) * Math.PI), 0, 0, 0, 0); } } yield* H.S.wait(0.35); } },
  lure: { make: lure, at: [-0.2, 1.62, -1.955], turn: [0, 0.5, 0], see: 20, hold: [0, 0.4, 0], grip: [V(0, 0.145, 0), V(0, 1, 0), 0.004, 0.85], near: 0.3,
    line: 'you should be able to go fishing. in the rain',
    *play({ put }) { for (let t = 0; t < 3.2;) { t += yield; const a = Math.min(1, t) * Math.exp(-Math.max(0, t - 1) * 0.6); put(0, 0.012 * Math.sin(t * 5) * a, 0, 0.12 * a * Math.cos(t * 6), 0.4 + Math.sin(t * 2.2) * 1.4 * a, 0.35 * a * Math.sin(t * 6)); } } },
  camera: { make: camera, at: [-2.3, 1.572, -0.44], turn: [0, 1.25, 0], see: 26, hold: [0, Math.PI, 0], grip: [V(-0.062, -0.01, 0), V(0, 1, 0), 0.02, 0.7],
    line: 'can the sun wait until I’ve got the picture',
    *play({ H, put }) { for (let t = 0; t < 0.9;) { t += yield; const k = ease(t / 0.9); put(0, 0.075 * k, -0.17 * k, 0, 0, 0); } yield* H.S.wait(0.55); H.sound.clack(0.5, 1.5); const b = H.S.el.black, was = b.style.background; b.style.background = '#f6f1e6'; H.S.later(() => { b.style.background = was; }); H.S.dark = 0.75; yield* H.S.fade(0, 0.22); b.style.background = was; yield* H.S.wait(0.25); for (let t = 0; t < 0.7;) { t += yield; const k = 1 - ease(t / 0.7); put(0, 0.075 * k, -0.17 * k, 0, 0, 0); } } },
  tent: { make: tent, at: [0.72, 0.085, 1.55], turn: [0, 0.35, 0], see: 34, hold: [0, 0.25, 0], grip: [V(0, 0.111, 0), V(1, 0, 0), 0.01, 0.85], near: 0.52,
    line: 'a clear night, and somewhere to put the tent',
    *play({ H, put }) { for (let i = 0; i < 3; i++) { H.sound.swish?.(0.15); for (let t = 0; t < 0.62;) { t += yield; const k = Math.min(1, t / 0.62), h = [0.03, 0.03, 0.09][i]; put(0, h * Math.sin(k * Math.PI), 0, 0, 0, 0.1 * Math.sin(k * Math.PI * 2)); } } yield* H.S.wait(0.4); } },
  glider: { make: glider, at: [0.55, 1.95, 0.3], turn: [0.06, 2.6, 0.1], see: 40, hang: true, hold: [0.1, Math.PI, 0], grip: [V(0, -0.006, 0.02), V(0, 0, 1), 0.008, 0.8],
    line: 'what if you could fly' },
};
