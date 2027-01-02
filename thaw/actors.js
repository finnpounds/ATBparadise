// Everybody drawn: you, Juniper, the skiff, the robots. Shapes and poses only; what they do is in moves.js and robots.js.
// In a body's own space +x is its left, +y up, +z ahead (as the horse's: lib/horseMesh.js).
import * as THREE from 'three';
import { mergeGeometries } from '../robots/lib/merge.js';
import { painted as P, merged, PAINT } from './scenery.js';
import { clamp, mix } from './planet.js';
import { strideOf } from './moves.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DOWN = V(0, -1, 0), UP = V(0, 1, 0), AX = V(1, 0, 0), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion();
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), tube = (a, b, l, n = 8) => new THREE.CylinderGeometry(a, b, l, n), basic = (color, more) => new THREE.MeshBasicMaterial({ color, ...more });
export const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// ---- The guns ---- each points along +z from the grip.
const COOL_ = [0.5, 1.9, 2.1], LAMP_ = [2.3, 1.2, 0.4];
export const GUNS = [
  // The Rattler: a drum of barrels in a white shell, warm at the mouth.
  () => merged([P(box(0.16, 0.2, 0.5), 0xf0ebdf, 0, 0.07, 0.08), P(tube(0.115, 0.13, 0.5, 12), 0xd6cfc0, 0, 0.08, 0.52, 0, Math.PI / 2), ...[0, 1, 2, 3, 4, 5].map(i => P(tube(0.026, 0.026, 0.4, 6), 0x26343c, Math.sin(i * 1.047) * 0.075, 0.08 + Math.cos(i * 1.047) * 0.075, 0.9, 0, Math.PI / 2)), P(new THREE.TorusGeometry(0.1, 0.022, 6, 14), LAMP_, 0, 0.08, 0.79), P(tube(0.17, 0.17, 0.13, 14), 0xf0785a, 0, -0.08, 0.16, 0, 0, Math.PI / 2), P(tube(0.1, 0.1, 0.14, 12), LAMP_, 0, -0.08, 0.16, 0, 0, Math.PI / 2), P(box(0.06, 0.18, 0.08), 0x26343c, 0, -0.1, -0.06), P(box(0.09, 0.14, 0.3), 0x2f9c98, 0, 0.04, -0.26), P(box(0.04, 0.06, 0.3), 0x26343c, 0, 0.21, 0.12)]),
  // The Double Door: two wide pipes, side by side.
  () => merged([...[-1, 1].map(s => P(tube(0.062, 0.062, 0.66, 10), 0x3b3f47, s * 0.065, 0.08, 0.38, 0, Math.PI / 2)), ...[-1, 1].map(s => P(tube(0.074, 0.074, 0.05, 10), 0xf6c04a, s * 0.065, 0.08, 0.7, 0, Math.PI / 2)), P(box(0.2, 0.16, 0.26), 0xf0785a, 0, 0.06, 0.0), P(box(0.1, 0.09, 0.3), 0x8a5a4a, 0, 0.0, 0.32), P(box(0.07, 0.14, 0.36), 0x8a5a4a, 0, -0.03, -0.24, 0, -0.25)]),
  // The Long Goodbye: two long rails of pale stone with a line of cold light between them, and a big round glass.
  () => merged([P(box(0.11, 0.16, 0.6), 0xf0ebdf, 0, 0.05, 0.05), P(box(0.05, 0.05, 1.15), 0xe6e0d2, 0, 0.115, 0.85), P(box(0.05, 0.05, 1.05), 0xd6cfc0, 0, 0.0, 0.8), P(box(0.018, 0.05, 1.0), COOL_, 0, 0.058, 0.82), P(box(0.09, 0.17, 0.1), 0x7a4f86, 0, 0.06, 1.38), P(tube(0.085, 0.085, 0.26, 16), 0x26343c, 0, 0.25, 0.08, 0, Math.PI / 2), P(new THREE.TorusGeometry(0.095, 0.022, 6, 18), 0xe6e0d2, 0, 0.25, 0.22), P(tube(0.07, 0.07, 0.02, 14), COOL_, 0, 0.25, -0.06, 0, Math.PI / 2), P(box(0.06, 0.17, 0.08), 0x26343c, 0, -0.09, -0.06), P(box(0.07, 0.16, 0.34), 0x7a4f86, 0, 0.0, -0.36), P(box(0.075, 0.03, 0.34), 0xf0ebdf, 0, 0.095, -0.36)]),
  // The Rocket Swarm: a rack of nine.
  () => merged([P(box(0.36, 0.32, 0.44), 0x44566b, 0, 0.15, 0.1), P(box(0.4, 0.05, 0.46), 0xf2792b, 0, 0.33, 0.1), P(box(0.38, 0.34, 0.04), 0x2b2f36, 0, 0.15, 0.32), ...[-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => P(new THREE.ConeGeometry(0.045, 0.1, 6), (i + j) & 1 ? 0xfff1d6 : 0xe8452f, i * 0.115, 0.15 + j * 0.1, 0.38, 0, Math.PI / 2))), P(box(0.05, 0.17, 0.07), 0x2b2f36, 0, -0.08, 0)]),
  // The Pinecone: a stubby launcher with one sat in its mouth.
  () => merged([P(tube(0.12, 0.1, 0.5, 10), 0x5a8a50, 0, 0.07, 0.16, 0, Math.PI / 2), P(tube(0.15, 0.13, 0.08, 10), 0xf6c04a, 0, 0.07, 0.42, 0, Math.PI / 2), P(ball(0.12, 1).scale(1, 1, 1.35), 0x9a5a3a, 0, 0.07, 0.5), P(box(0.05, 0.17, 0.07), 0x5b4238, 0, -0.08, 0), P(tube(0.11, 0.11, 0.14, 8), 0x5b4238, 0, -0.05, 0.2, 0, 0, Math.PI / 2)]),
  // The Old Argument: two prongs that never agree.
  () => merged([P(box(0.12, 0.14, 0.36), 0x3c5a74, 0, 0.05, 0.02), P(ball(0.1, 1), [0.7, 1.9, 2.2], 0, 0.08, 0.22), P(new THREE.TorusGeometry(0.13, 0.025, 6, 12), 0xf6c04a, 0, 0.08, 0.22), ...[-1, 1].flatMap(s => [P(box(0.035, 0.05, 0.42), 0xf4f1ea, s * 0.11, 0.08, 0.46, s * -0.1), P(ball(0.04, 0), [0.7, 1.9, 2.2], s * 0.09, 0.08, 0.68)]), P(box(0.05, 0.16, 0.07), 0x2b2540, 0, -0.08, 0)]),
  () => merged([P(box(0.1, 0.12, 0.34), 0x4a3f78, 0, 0.04, 0.08), P(new THREE.TorusGeometry(0.15, 0.03, 6, 12), 0xb79bf0, 0, 0.06, 0.4), P(ball(0.085, 0), 0x7df0e6, 0, 0.06, 0.4), P(box(0.03, 0.03, 0.26), 0xe8e2ff, 0.11, 0.06, 0.28), P(box(0.03, 0.03, 0.26), 0xe8e2ff, -0.11, 0.06, 0.28), P(box(0.05, 0.16, 0.07), 0x2b2540, 0, -0.07, 0)]),
  () => merged([P(ball(0.15).scale(1, 1.2, 1), 0xfff6e2, 0, 0.09, 0.0), P(tube(0.05, 0.075, 0.36, 8), 0xf2c14e, 0, 0.07, 0.28, 0, Math.PI / 2), P(tube(0.13, 0.05, 0.1, 9), 0xf2792b, 0, 0.07, 0.5, 0, Math.PI / 2), P(box(0.03, 0.12, 0.16), 0xd8412f, 0, 0.27, 0), P(box(0.05, 0.17, 0.07), 0x7b4a2a, 0, -0.1, 0)]),
  // The Last Word: a railgun. Two slabs of poured stone, five coils round them, and it is all one gap.
  () => merged([P(box(0.24, 0.24, 0.56), 0xd6cfc0, 0, 0.07, -0.02), P(box(0.26, 0.05, 0.58), 0x4f8a45, 0, 0.2, -0.02), ...[-1, 1].map(s => P(box(0.075, 0.17, 1.35), s > 0 ? 0xe6e0d2 : 0xd6cfc0, s * 0.092, 0.08, 0.86)), P(box(0.05, 0.05, 1.3), [2.1, 0.75, 1.9], 0, 0.08, 0.86), ...[0, 1, 2, 3, 4].map(i => P(new THREE.TorusGeometry(0.165 - 0.012 * i, 0.03, 6, 14), i % 2 ? 0x26343c : 0xf0785a, 0, 0.08, 0.36 + i * 0.25)), P(tube(0.09, 0.09, 0.3, 12), [2.1, 0.75, 1.9], 0, 0.08, -0.32, 0, Math.PI / 2), P(new THREE.TorusGeometry(0.11, 0.03, 6, 14), 0x26343c, 0, 0.08, -0.4), P(box(0.07, 0.18, 0.09), 0x26343c, 0, -0.1, -0.04), P(box(0.05, 0.1, 0.2), 0x26343c, 0, -0.08, 0.5)]),
  // The Three Wishes: a long shell cut away under the barrel, three green lights in a row along it, and a fin to hold against you.
  () => merged([P(box(0.12, 0.19, 0.52), 0xf0ebdf, 0, 0.07, 0.06), P(box(0.08, 0.07, 0.62), 0xd6cfc0, 0, 0.13, 0.6), P(box(0.05, 0.05, 0.5), 0x26343c, 0, 0.05, 0.56), P(tube(0.035, 0.045, 0.22, 8), 0x26343c, 0, 0.12, 0.98, 0, Math.PI / 2), ...[0, 1, 2].map(i => P(ball(0.042), [0.5, 2.3, 1.2], 0, 0.185, 0.36 + i * 0.16)), P(box(0.13, 0.05, 0.3), 0x2f9c98, 0, 0.18, 0.02), P(box(0.07, 0.24, 0.12), 0x26343c, 0, -0.12, 0.2, 0, -0.2), P(box(0.06, 0.17, 0.08), 0x26343c, 0, -0.09, -0.08), P(box(0.05, 0.2, 0.28), 0x2f9c98, 0, 0.03, -0.32), P(box(0.055, 0.05, 0.26), 0xf0ebdf, 0, 0.13, -0.32)]),
  // The Loose Change: short, square and mostly drum, with a fat vented snout.
  () => merged([P(box(0.15, 0.17, 0.4), 0x3b4754, 0, 0.08, 0.05), P(tube(0.075, 0.075, 0.3, 10), 0xe6e0d2, 0, 0.09, 0.38, 0, Math.PI / 2), ...[0, 1, 2].map(i => P(new THREE.TorusGeometry(0.08, 0.018, 6, 12), 0xf0785a, 0, 0.09, 0.3 + i * 0.09)), P(tube(0.05, 0.05, 0.04, 10), LAMP_, 0, 0.09, 0.54, 0, Math.PI / 2), P(tube(0.17, 0.17, 0.11, 16), 0xf6c04a, 0, -0.1, 0.17, 0, 0, Math.PI / 2), P(tube(0.11, 0.11, 0.125, 14), 0xb57a1c, 0, -0.1, 0.17, 0, 0, Math.PI / 2), P(box(0.055, 0.17, 0.075), 0x26343c, 0, -0.08, -0.08), P(box(0.03, 0.03, 0.26), 0x26343c, 0.05, 0.1, -0.26), P(box(0.03, 0.03, 0.26), 0x26343c, -0.05, 0.1, -0.26), P(box(0.14, 0.13, 0.03), 0x26343c, 0, 0.06, -0.39)]),
  // The Ping Ping: a long octagonal barrel over a tube of rounds, a brass box, and a loop of a lever that is a piece of its own, so it can be worked.
  () => { const g = new THREE.Group(), lever = merged([P(new THREE.TorusGeometry(0.062, 0.014, 6, 14).scale(0.6, 1, 1).rotateY(Math.PI / 2), 0xf6c04a, 0, -0.07, -0.03), P(box(0.025, 0.03, 0.16), 0xf6c04a, 0, -0.005, 0.05)]); lever.position.set(0, -0.015, 0.02); g.lever = lever; g.add(lever, merged([P(box(0.075, 0.15, 0.3), 0xf6c04a, 0, 0.07, 0.03), P(box(0.08, 0.03, 0.22), 0x26343c, 0, 0.15, 0.02), P(tube(0.034, 0.038, 0.95, 8), 0x3b4754, 0, 0.115, 0.65, 0, Math.PI / 2), P(tube(0.024, 0.024, 0.8, 8), 0xf6c04a, 0, 0.055, 0.58, 0, Math.PI / 2), P(box(0.075, 0.075, 0.36), 0x9a5a3a, 0, 0.06, 0.38), P(box(0.085, 0.085, 0.03), 0xe6e0d2, 0, 0.065, 0.57), P(box(0.014, 0.05, 0.02), LAMP_, 0, 0.17, 1.08), P(box(0.06, 0.12, 0.16), 0x9a5a3a, 0, 0.0, -0.17, 0, -0.35), P(box(0.065, 0.16, 0.26), 0x9a5a3a, 0, -0.05, -0.33, 0, -0.12), P(box(0.07, 0.17, 0.03), 0xe6e0d2, 0, -0.065, -0.465, 0, -0.12)])); return g; },
  // Yes and No: a fat cylinder, a long heavy barrel with a rib along the top, a bone grip. One of them is for each hand.
  () => merged([P(box(0.085, 0.13, 0.2), 0x3b4754, 0, 0.07, 0.06), P(tube(0.085, 0.085, 0.17, 10), 0xe6e0d2, 0, 0.075, 0.09, 0, Math.PI / 2), ...[0, 1, 2, 3, 4, 5].map(i => P(tube(0.018, 0.018, 0.175, 5), 0x26343c, Math.sin(i * 1.047) * 0.062, 0.075 + Math.cos(i * 1.047) * 0.062, 0.095, 0, Math.PI / 2)), P(tube(0.042, 0.042, 0.46, 8), 0x3b4754, 0, 0.105, 0.4, 0, Math.PI / 2), P(box(0.035, 0.035, 0.44), 0xf6c04a, 0, 0.155, 0.38), P(tube(0.055, 0.055, 0.06, 8), LAMP_, 0, 0.105, 0.63, 0, Math.PI / 2), P(box(0.03, 0.07, 0.05), 0xf6c04a, 0, 0.17, -0.05, 0, -0.5), P(box(0.065, 0.2, 0.09), 0xf0e2c4, 0, -0.06, -0.06, 0, -0.35), P(box(0.07, 0.03, 0.1), 0xf0785a, 0, -0.155, -0.095, 0, -0.35)]),
  // Salt and Pepper: two little shakers that shoot.
  () => merged([P(box(0.085, 0.12, 0.3), 0xf0ebdf, 0, 0.08, 0.08), P(box(0.09, 0.04, 0.32), 0xf0785a, 0, 0.155, 0.08), P(tube(0.035, 0.035, 0.16, 8), 0x26343c, 0, 0.09, 0.3, 0, Math.PI / 2), P(tube(0.06, 0.05, 0.05, 10), LAMP_, 0, 0.09, 0.39, 0, Math.PI / 2), P(box(0.045, 0.28, 0.07), 0x26343c, 0, -0.1, 0.1), P(box(0.055, 0.03, 0.08), 0xf0785a, 0, -0.24, 0.1), P(box(0.055, 0.16, 0.075), 0x3b4754, 0, -0.05, -0.05, 0, -0.25)]),
  // Short Notice: a plain long rifle with a good glass on it, and a bolt you can see being worked.
  () => { const g = new THREE.Group(), bolt = merged([P(tube(0.024, 0.024, 0.2, 7), 0xe6e0d2, 0, 0, -0.02, 0, Math.PI / 2), P(tube(0.013, 0.013, 0.13, 6), 0xe6e0d2, -0.065, -0.02, -0.08, 0, 0, Math.PI / 2 - 0.3), P(ball(0.032), 0xf0785a, -0.13, -0.045, -0.08)]); bolt.position.set(0, 0.105, 0.0); g.bolt = bolt; g.add(bolt, merged([P(box(0.085, 0.11, 0.62), 0x2f7f6c, 0, 0.03, 0.22), P(box(0.075, 0.15, 0.3), 0x2f7f6c, 0, -0.03, -0.3, 0, -0.1), P(box(0.08, 0.17, 0.035), 0x26343c, 0, -0.045, -0.455, 0, -0.1), P(box(0.06, 0.16, 0.08), 0x2f7f6c, 0, -0.08, -0.08, 0, -0.35), P(tube(0.04, 0.046, 0.3, 8), 0x3b4754, 0, 0.1, 0.18, 0, Math.PI / 2), P(tube(0.026, 0.034, 0.95, 8), 0x3b4754, 0, 0.1, 0.8, 0, Math.PI / 2), P(tube(0.045, 0.045, 0.14, 8), 0xe6e0d2, 0, 0.1, 1.3, 0, Math.PI / 2), P(box(0.05, 0.13, 0.11), 0x26343c, 0, -0.06, 0.16), P(tube(0.045, 0.045, 0.4, 12), 0x26343c, 0, 0.225, 0.1, 0, Math.PI / 2), P(tube(0.066, 0.05, 0.1, 12), 0x26343c, 0, 0.225, 0.33, 0, Math.PI / 2), P(tube(0.055, 0.055, 0.02, 12), [1.4, 1.9, 0.6], 0, 0.225, 0.385, 0, Math.PI / 2), P(box(0.03, 0.07, 0.04), 0xe6e0d2, 0, 0.165, 0.02), P(box(0.03, 0.07, 0.04), 0xe6e0d2, 0, 0.165, 0.22)])); return g; },
  // Return to Sender: a fat tube off the shoulder, a square shield at the front, and the nose of the rocket looking out of it.
  () => merged([P(tube(0.15, 0.15, 1.0, 12), 0x3c6a62, 0, 0.14, 0.12, 0, Math.PI / 2), P(tube(0.19, 0.155, 0.16, 12), 0xf0ebdf, 0, 0.14, 0.64, 0, Math.PI / 2), P(tube(0.135, 0.19, 0.18, 12), 0xf0ebdf, 0, 0.14, -0.42, 0, Math.PI / 2), P(tube(0.125, 0.125, 0.02, 12), 0x26343c, 0, 0.14, 0.715, 0, Math.PI / 2), P(new THREE.ConeGeometry(0.1, 0.24, 10), 0xe8452f, 0, 0.14, 0.82, 0, Math.PI / 2), ...[-0.14, 0.36].map(z => P(new THREE.TorusGeometry(0.155, 0.02, 6, 14), 0xf6c04a, 0, 0.14, z)), P(box(0.07, 0.11, 0.2), 0x26343c, 0.17, 0.25, 0.22), P(box(0.06, 0.08, 0.02), [2.3, 0.5, 0.4], 0.17, 0.25, 0.115), P(box(0.055, 0.17, 0.075), 0x26343c, 0, -0.07, -0.05), P(box(0.05, 0.16, 0.06), 0x26343c, 0, -0.05, 0.34)]),
  // Fair and Square: a blaster. A square white body, a ribbed barrel, a little glass on top, and red light in the slots.
  () => merged([P(box(0.085, 0.13, 0.28), 0xf0ebdf, 0, 0.07, 0.06), P(box(0.09, 0.03, 0.2), [2.3, 0.45, 0.6], 0, 0.075, 0.07), P(tube(0.036, 0.04, 0.34, 8), 0x26343c, 0, 0.09, 0.35, 0, Math.PI / 2), ...[0, 1, 2].map(i => P(tube(0.052, 0.052, 0.022, 8), 0x3b4754, 0, 0.09, 0.27 + i * 0.06, 0, Math.PI / 2)), P(tube(0.055, 0.04, 0.07, 8), 0xe6e0d2, 0, 0.09, 0.53, 0, Math.PI / 2), P(tube(0.028, 0.028, 0.2, 8), 0x26343c, 0.0, 0.175, 0.06, 0, Math.PI / 2), P(box(0.03, 0.04, 0.05), 0x26343c, 0, 0.145, 0.06), P(box(0.06, 0.08, 0.1), 0x3b4754, 0.06, 0.06, 0.16), P(box(0.06, 0.18, 0.08), 0x7a4f86, 0, -0.06, -0.05, 0, -0.3)]),
];
// How far along each the left hand holds it, and where its mouth is.
const FORE_AT = [0.46, 0.34, 0.42, 0.3, 0.3, 0.32, 0.3, 0.26, 0.5, 0.42, 0.34, 0.4, 0.3, 0.3, 0.44, 0.34, 0.3], MOUTH = [1.25, 0.85, 1.65, 0.75, 0.75, 0.9, 0.75, 0.75, 1.8, 1.2, 0.65, 1.2, 0.7, 0.45, 1.5, 0.95, 0.6];
// What the last of them makes.
export const createHen = () => { const m = merged([P(ball(0.24).scale(0.85, 0.85, 1.15), 0xfff6e2, 0, 0.36, 0), P(box(0.07, 0.24, 0.16), 0xf0e2c4, 0, 0.52, -0.27, 0, -0.5), P(box(0.05, 0.15, 0.27), 0xf0e2c4, 0.2, 0.38, -0.03), P(box(0.05, 0.15, 0.27), 0xf0e2c4, -0.2, 0.38, -0.03), P(ball(0.125), 0xfff6e2, 0, 0.63, 0.2), P(box(0.035, 0.1, 0.15), 0xd8412f, 0, 0.77, 0.19), P(box(0.05, 0.09, 0.03), 0xd8412f, 0, 0.53, 0.31), P(new THREE.ConeGeometry(0.045, 0.12, 5), 0xf2a22b, 0, 0.62, 0.36, 0, Math.PI / 2), ...[-1, 1].flatMap(s => [P(box(0.02, 0.035, 0.035), 0x1f1a1a, s * 0.105, 0.66, 0.25), P(box(0.03, 0.17, 0.03), 0xf2a22b, s * 0.08, 0.08, 0), P(box(0.07, 0.02, 0.12), 0xf2a22b, s * 0.08, 0.01, 0.04)])]); m.scale.setScalar(1.35); return m; };

// ---- A person ----
const THIGH = 0.37, SHIN = 0.4, UPPER = 0.27, FORE = 0.27;
function limb(len, r0, r1, color, end) { const L = [P(tube(r0, r1, len, 8), color, 0, -len / 2), P(ball(r0 * 1.02), color)]; if (end) L.push(...end(len)); return merged(L); }
const boot = c => l => [P(box(0.125, 0.13, 0.25), c, 0, -l + 0.02, 0.05), P(box(0.135, 0.05, 0.27), 0x2f2a28, 0, -l - 0.05, 0.05), P(tube(0.075, 0.07, 0.14), c, 0, -l + 0.13)], glove = c => l => [P(ball(0.068), c, 0, -l - 0.01), P(tube(0.058, 0.05, 0.07), c, 0, -l + 0.07)];
function solve(a, c, l1, l2, toward, mid) {                      // the elbow or knee between a and c; c comes nearer if it is out of reach
  const d = c.clone().sub(a), most = (l1 + l2) * 0.995; let l = d.length(); if (l > most) { d.multiplyScalar(most / l); l = most; c.copy(a).add(d); }
  const u = d.divideScalar(l || 1), along = (l1 * l1 - l2 * l2 + l * l) / (2 * Math.max(l, 0.05)), out = Math.sqrt(Math.max(0, l1 * l1 - along * along)), side = toward.clone().addScaledVector(u, -toward.dot(u)).normalize();
  return mid.copy(a).addScaledVector(u, along).addScaledVector(side, out);
}
const lay = (m, a, b) => { m.position.copy(a); m.quaternion.setFromUnitVectors(DOWN, b.clone().sub(a).normalize()); };
export function createPerson({ jacket = 0x2f8f8a, trim = 0xf4e3c0, legs = 0x4a5872, boots = 0x7b4a2a, scarf = 0xf2792b, hair = 0x5a3420, skin = 0xd99a6c, pack = true, hat = null } = {}) {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const torso = merged([P(tube(0.165, 0.135, 0.3, 9).scale(1.12, 1, 0.82), jacket, 0, 0.29), P(tube(0.135, 0.15, 0.17, 9).scale(1.12, 1, 0.86), jacket, 0, 0.07), P(tube(0.15, 0.15, 0.05, 9).scale(1.12, 1, 0.88), 0x3a2a20, 0, 0.0), P(ball(0.1).scale(1.7, 0.7, 1), jacket, 0, 0.42), P(box(0.05, 0.3, 0.02), trim, 0, 0.27, 0.13), P(box(0.07, 0.06, 0.04), 0xf6c04a, 0, 0.0, 0.13),
    ...(pack ? [P(box(0.27, 0.3, 0.13), 0xe7e2d6, 0, 0.27, -0.2), P(box(0.29, 0.06, 0.14), 0xf2792b, 0, 0.36, -0.2), ...[-1, 1].flatMap(s => [P(tube(0.065, 0.065, 0.3, 9), 0xd8512f, s * 0.12, 0.24, -0.27), P(tube(0.045, 0.075, 0.08, 9), 0x3b3f47, s * 0.12, 0.06, -0.27)])] : [])]);
  const bits = [P(ball(0.19, 2).scale(0.95, 1.06, 1), skin, 0, 0.04, 0.01), P(ball(0.032), skin, 0, 0.0, 0.2), P(ball(0.05), skin, 0.185, 0.02, 0), P(ball(0.05), skin, -0.185, 0.02, 0), P(tube(0.07, 0.075, 0.12), skin, 0, -0.17)];
  for (const s of [-1, 1]) bits.push(P(ball(0.028).scale(0.8, 1.35, 0.5), 0x1f1a1a, s * 0.068, 0.045, 0.182), P(box(0.07, 0.016, 0.02), hair, s * 0.07, 0.105, 0.184));
  bits.push(P(new THREE.SphereGeometry(0.212, 9, 6, 0, Math.PI * 2, 0, 1.55), hair, 0, 0.075, -0.025, 0, -0.28)); for (let i = 0; i < 6; i++) bits.push(P(new THREE.ConeGeometry(0.055, 0.17, 4), hair, (i - 2.5) * 0.055, 0.21 - 0.012 * Math.abs(i - 2.5) ** 2, 0.1 - 0.02 * (i % 2), 0, 1.0 + 0.15 * (i % 3), (2.5 - i) * 0.12));
  if (hat) bits.push(P(tube(0.36, 0.38, 0.03, 12), hat, 0, 0.17, 0), P(tube(0.15, 0.21, 0.17, 10), hat, 0, 0.26, 0), P(tube(0.215, 0.215, 0.05, 10), 0xd8512f, 0, 0.2, 0));
  else for (const s of [-1, 1]) bits.push(P(tube(0.062, 0.062, 0.05, 10), 0x3a2a20, s * 0.075, 0.185, 0.145, 0, Math.PI / 2 - 0.5), P(tube(0.047, 0.047, 0.056, 10), 0x7fd8e8, s * 0.075, 0.187, 0.148, 0, Math.PI / 2 - 0.5));
  const head = merged(bits), neckband = merged([P(new THREE.TorusGeometry(0.105, 0.045, 6, 10), scarf, 0, 0, 0, 0, Math.PI / 2)]);
  const L = {}; for (const s of ['L', 'R']) { L['thigh' + s] = limb(THIGH, 0.088, 0.066, legs); L['shin' + s] = limb(SHIN, 0.066, 0.052, legs, boot(boots)); L['upper' + s] = limb(UPPER, 0.066, 0.054, jacket); L['fore' + s] = limb(FORE, 0.054, 0.042, jacket, glove(0x7b4a2a)); }
  g.add(torso, head, neckband, ...Object.values(L));
  const flame = (r, l, color) => new THREE.Mesh(new THREE.ConeGeometry(r, l, 7).rotateX(Math.PI).translate(0, -l / 2, 0), basic(color, { transparent: true, opacity: 0.9 }));
  const flames = pack ? [-1, 1].map(s => { const f = flame(0.075, 0.6, 0xffb347); f.add(flame(0.04, 0.34, 0xfff3c4)); f.position.set(s * 0.12, 0.03, -0.27); f.visible = false; torso.add(f); return f; }) : [];
  // The wingsuit's cloth: hand, hip and foot on each side, and between the legs.
  const cloth = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(5 * 9), 3)), new THREE.MeshLambertMaterial({ color: scarf, side: THREE.DoubleSide, flatShading: true })); cloth.frustumCulled = false; cloth.castShadow = true; cloth.visible = false; g.add(cloth);
  const J = {}; for (const k of ['pelvis', 'neck', 'head', ...['hip', 'knee', 'foot', 'shoulder', 'elbow', 'hand'].flatMap(k => [k + 'L', k + 'R'])]) J[k] = V();
  const spine = V(), aimL = V(), left = V(), front = V(), basis = new THREE.Matrix4(), gunAt = V(), gunTo = V(), gunX = V(), gunY = V(), gunQ = new THREE.Quaternion(), tmp = V(); let t = 0, guns = [], twins = [], held = -1, both = false; const twinAt = V();
  if (pack) { guns = GUNS.map(f => f()); twins = guns.map(m => m.clone()); for (const m of [...guns, ...twins]) { m.visible = false; g.add(m); } }
  // Where the gun is, before the hands: they go to it. Let be, it hangs low across you; running, it is up across the chest and rides the steps; aimed, its butt is in your shoulder.
  const throwOf = c => Math.sin(Math.PI * clamp((c - 0.12) / 0.76, 0, 1));                 // a lever, out and home again
  function hold(s, { aim, carry, fast, ph, run, air, breathe, kick }) {
    const sh = tmp.copy(J.neck).addScaledVector(left, -0.185).addScaledVector(spine, -0.045), up = Math.max(fast, 0.7 * air), bob = Math.cos(2 * ph) * run, sway = Math.cos(ph) * run, at = (l, u, f, o) => o.addScaledVector(left, l).addScaledVector(spine, u).addScaledVector(front, f);
    gunAt.copy(J.neck); at(mix(-0.13, -0.15, up) + 0.018 * sway, mix(-0.27, -0.31, up) - 0.022 * bob + breathe, mix(0.17, 0.2, up), gunAt); gunTo.set(0, 0, 0); at(mix(0.42, 0.66, up) + 0.05 * sway, mix(-0.5, 0.42, up) - 0.05 * bob, mix(0.75, 0.42, up), gunTo).normalize();
    if (s.aim && aim > 0.01) { aimL.copy(s.aim).normalize(); sh.addScaledVector(aimL, 0.3).addScaledVector(left, 0.035); sh.y += 0.012 * bob * (1 - 0.5 * aim) + breathe; const k = carry > 0.02 || s.ride || s.canopy || s.hook ? (carry > 0.02 ? aim : 1) : 1; gunAt.lerp(sh, k); gunTo.lerp(aimL, k).normalize(); }
    if (both) {                                                    // one in each hand: low by the hips, or out in front of you at arm's length
      const c = clamp(aim, 0, 1); twinAt.copy(J.neck); at(0, mix(mix(-0.42, -0.34, up), -0.05, c) - 0.02 * bob * (1 - c) + breathe, mix(0.26, 0, c), twinAt); if (s.aim) { aimL.copy(s.aim).normalize(); twinAt.addScaledVector(aimL, 0.46 * c); } const low = at(0, -0.3, 1, V()).normalize(); gunTo.copy(low); if (s.aim) gunTo.lerp(aimL, c).normalize();
      gunX.copy(UP).cross(gunTo).normalize(); gunY.copy(gunTo).cross(gunX); gunQ.setFromRotationMatrix(basis.makeBasis(gunX, gunY, gunTo)); const w = mix(0.29, 0.2, c), k = -0.14 * kick; gunAt.copy(twinAt).addScaledVector(gunX, -w).addScaledVector(gunTo, s.side < 0 ? 0 : k); twinAt.addScaledVector(gunX, w).addScaledVector(gunTo, s.side < 0 ? k : 0); return;
    }
    const c = throwOf(s.cycle ?? 0); gunAt.addScaledVector(gunTo, -0.16 * kick); gunX.copy(UP).addScaledVector(front, -0.25 * (1 - aim)).cross(gunTo).normalize(); gunY.copy(gunTo).cross(gunX); gunTo.addScaledVector(gunY, 0.22 * kick + 0.1 * c).normalize(); gunY.copy(gunTo).cross(gunX); gunQ.setFromRotationMatrix(basis.makeBasis(gunX, gunY, gunTo));
  }
  // The right hand on the grip (and out with the lever as it is worked), the left under the barrel.
  const onGun = (q, cycle) => { if (both) return (q < 0 ? gunAt : twinAt).clone().addScaledVector(gunY, -0.07).addScaledVector(gunTo, -0.06); const c = guns[held]?.lever || guns[held]?.bolt ? throwOf(cycle) : 0; if (guns[held]?.bolt && q < 0 && c > 0.05) return gunAt.clone().addScaledVector(gunX, -0.1).addScaledVector(gunY, 0.06 + 0.05 * c).addScaledVector(gunTo, -0.08 - 0.16 * c); return q < 0 ? gunAt.clone().addScaledVector(gunY, -0.07 - 0.07 * c).addScaledVector(gunTo, -0.06 + 0.1 * c) : gunAt.clone().addScaledVector(gunY, -0.0).addScaledVector(gunTo, FORE_AT[held] ?? 0.35).addScaledVector(gunX, 0.03); };
  const S = { carry: 0, step: 0, hips: 0, land: 0, run: 0, air: 0, aim: 0, wing: 0, hang: 0, ride: 0, sit: 0, fold: 0, rail: 0, twist: 0 };
  return {
    root, joints: J, flames, muzzle: V(),
    gun(n) { if (n !== held) { held = n; guns.forEach((m, i) => { m.visible = i === n; }); } },
    // s: { speed, stride, along: [x, z] the way it goes in its own space, grounded, vy, tuck, wing, canopy, hook: V in its own space or null, jet, ride: 'horse' | 'skiff' | null, bob, aim: V in its own space or null, wave, slide }
    pose(s, dt) {
      t += dt; const soft = r => 1 - Math.exp(-r * dt), to = (k, v, r = 12) => { S[k] += (v - S[k]) * soft(r); return S[k]; };
      const rail = to('rail', s.rail ? 1 : 0, 14), run = to('run', s.grounded && !s.ride ? clamp(s.speed / 7, 0, 1.15) : 0), air = to('air', !s.grounded && !s.ride ? 1 : 0, 16), wing = to('wing', s.wing ? 1 : 0, 9), hang = to('hang', s.canopy ? 1 : 0, 8), ride = to('ride', s.ride === 'horse' ? 1 : 0, 14), sit = to('sit', s.ride === 'skiff' || s.ride === 'plane' ? 1 : 0, 14), aim = to('aim', s.aim && !s.wing ? 1 : 0, 18);
      both = !!s.dual; const armed = held >= 0 && guns.length > 0, carry = to('carry', armed && !s.wing && !s.canopy && !s.ride && !s.hook ? 1 : 0, 14), step = to('step', s.grounded && !s.ride ? clamp(s.speed / 2.5, 0, 1) : 0), fast = Math.min(1, run), dent = to('land', s.land ?? 0, 30), kick = s.kick ?? 0, frac = x => x - Math.floor(x);
      // A stride: a foot is planted and goes back with the ground, then it is picked up behind and comes through. Quicker, it is planted for less of it.
      const planted = mix(0.56, 0.3, fast), reach = Math.min(planted * strideOf(s.speed ?? 0) / 2, 0.52);
      const ph = (s.stride - planted / 2) * Math.PI * 2, [ax, az] = s.along ?? [0, 1], tuck = s.tuck ?? 0, breathe = Math.sin(t * 2) * 0.008 * (1 - run);
      const lean = 0.05 + 0.3 * run * az * (1 - 0.5 * aim) - 0.09 * kick + 0.25 * dent + 0.12 * air * (1 - wing) + 0.12 * ride + (s.fold ?? 0) * ride - 0.05 * sit + 0.7 * tuck + 0.22 * rail, side = -0.14 * run * ax * (1 - aim);
      let py = 0.79 - 0.06 * run - 0.035 * run * Math.cos(2 * ph) - 0.2 * dent - 0.03 * aim * (1 - step) - 0.03 * (1 - run) * (1 - air); py -= 0.17 * rail; if (ride) py = mix(py, 1.55, ride); if (sit) py = mix(py, 0.96, sit);
      J.pelvis.set(0, py + (s.bob ?? 0) * (ride + sit), ride ? -0.05 * ride : 0); spine.set(side, 1, Math.tan(clamp(lean, -0.6, 1.1))).normalize();
      let turn = 0; if (s.aim) { turn = clamp(Math.atan2(s.aim.x, s.aim.z), -1.25, 1.25) * 0.75; } to('twist', turn - (carry > 0.5 ? 0.12 : 0.18) * Math.cos(ph) * run * (1 - 0.7 * aim), 16);
      // The hips go the way you run, as far as they can, while the chest stays with the gun; backwards, they run backwards.
      { const a = Math.atan2(ax, az), b = Math.abs(a) > 1.85 ? a - Math.sign(a) * Math.PI : a; to('hips', clamp(b, -1.05, 1.05) * step, 12); } const hc = Math.cos(S.hips), hs = Math.sin(S.hips), hipwise = (x, y, z) => V(x * hc + z * hs, y, z * hc - x * hs);
      left.set(Math.cos(S.twist), 0, -Math.sin(S.twist)); left.addScaledVector(spine, -left.dot(spine)).normalize(); front.copy(left).cross(spine);
      J.neck.copy(J.pelvis).addScaledVector(spine, 0.44); J.head.copy(J.neck).addScaledVector(spine, 0.12).add(V(0, 0.12, 0.02));
      for (const [k, q] of [['L', 1], ['R', -1]]) {
        const hip = J['hip' + k].copy(J.pelvis).add(hipwise(0.095 * q, -0.02, 0)), foot = J['foot' + k], p = ph + (q > 0 ? 0 : Math.PI), u = frac(s.stride + (q > 0 ? 0 : 0.5)), c = (u - planted) / (1 - planted);
        const st = step * (c < 0 ? reach * (1 - 2 * u / planted) : mix(-reach, reach, ease(c)) - 0.1 * fast * Math.sin(Math.PI * c)), lift = c < 0 ? 0 : step * Math.sin(Math.PI * c ** 0.72) * mix(0.1, 0.36, fast), still = (1 - step) * (0.05 * carry + 0.12 * aim) * q;
        foot.copy(hipwise(mix(0.11, 0.065, run) * q, 0, 0)).add(V(ax * st, 0.09 + lift, az * st - 0.05 * run + still));
        if (air) { const up = clamp(s.vy / 9, -1, 1); foot.lerp(V(0.13 * q, py - 0.62 + 0.16 * (q > 0 ? 1 : 0) + 0.2 * Math.max(0, up) * (q > 0 ? 1 : 0), (q > 0 ? 0.2 : -0.22) + 0.05 * Math.sin(t * 9 + q)), air); }
        if (s.jet) foot.lerp(V(0.12 * q, py - 0.72, -0.16 + 0.05 * q), 0.7);
        if (rail) foot.lerp(V(0.05 * q, 0.07, 0.3 * q), rail);
        if (tuck) foot.lerp(V(0.12 * q, py - 0.32, 0.3), tuck);
        if (hang) foot.lerp(V(0.12 * q, py - 0.68, 0.2 + 0.06 * Math.sin(t * 1.6 + q)), hang); if (wing) foot.lerp(V(0.3 * q, py - 0.74, -0.02), wing);
        if (ride) foot.lerp(V(0.36 * q, 0.86, 0.12 - 0.15 * (s.fold ?? 0)), ride); if (sit) foot.lerp(V(0.13 * q, 0.84, 0.6), sit);
        solve(hip, foot, THIGH, SHIN, hipwise((mix(0.25, 0.08, run) + 0.7 * ride) * q, 0.1, 1), J['knee' + k]);
      }
      if (armed) hold(s, { aim, carry, fast, ph, run, air, breathe, kick });
      for (const [k, q] of [['L', 1], ['R', -1]]) {
        const p = ph + (q > 0 ? 0 : Math.PI);
        const sh = J['shoulder' + k].copy(J.neck).addScaledVector(left, 0.185 * q).addScaledVector(spine, -0.045), hand = J['hand' + k];
        const sw = -Math.cos(p) * run; hand.copy(sh).add(V(0.09 * q, -0.42 + 0.2 * run + breathe, 0.06 + 0.32 * sw * az + 0.12 * run));
        if (air) hand.lerp(sh.clone().add(V(0.36 * q, 0.05 + 0.1 * Math.sin(t * 8 + q) + 0.18 * clamp(-s.vy / 10, 0, 1), 0.04)), air * (1 - 0.4 * tuck)); if (s.jet) hand.lerp(sh.clone().add(V(0.3 * q, -0.32, 0.12)), 0.8);
        if (hang) hand.lerp(V(0.27 * q, py + 0.93, 0.1), hang); if (wing) hand.lerp(sh.clone().add(V(0.5 * q, 0.03, -0.02)), wing);
        if (ride) hand.lerp(V(0.1 * q, py + 0.16, 0.42), ride); if (sit) hand.lerp(V(0.2 * q, py + 0.2, 0.44), sit);
        if (s.hook && q > 0) hand.copy(sh).addScaledVector(aimL.copy(s.hook).sub(sh).normalize(), 0.53);
        if (s.wave && q < 0) hand.copy(sh).add(V(-0.3 + 0.12 * Math.sin(t * 9), 0.4, 0.1));
        if (s.aim && aim > 0.02 && !(s.hook && q > 0)) {
          if (!armed) { aimL.copy(s.aim).normalize(); hand.lerp(sh.clone().addScaledVector(aimL, 0.45), aim); } else if (q < 0 || !s.ride || both) hand.lerp(onGun(q, s.cycle ?? 0), aim * (q > 0 && s.canopy ? 0 : 1));
        }
        if (armed && carry > 0.02 && !(s.hook && q > 0)) hand.lerp(onGun(q, s.cycle ?? 0), carry);
        solve(sh, hand, UPPER, FORE, V(0.6 * q, -0.8, -0.35), J['elbow' + k]);
        lay(L['thigh' + k], J['hip' + k], J['knee' + k]); lay(L['shin' + k], J['knee' + k], J['foot' + k]); lay(L['upper' + k], sh, J['elbow' + k]); lay(L['fore' + k], J['elbow' + k], hand);
      }
      basis.makeBasis(left, spine, front.copy(left).cross(spine)); torso.position.copy(J.pelvis); torso.quaternion.setFromRotationMatrix(basis);
      neckband.position.copy(J.neck).addScaledVector(spine, 0.02); neckband.quaternion.copy(torso.quaternion);
      head.position.copy(J.head); const look = s.aim ? clamp(Math.atan2(s.aim.x, s.aim.z), -1.3, 1.3) : 0, nod = s.aim ? clamp(-Math.asin(clamp(s.aim.y / s.aim.length(), -1, 1)), -0.7, 0.6) : 0.05 * run; head.quaternion.setFromEuler(new THREE.Euler(nod - wing * 1.0, look, 0.13 * aim * (1 - ride), 'YXZ'));
      const m = guns[held]; if (m) { m.visible = aim > 0.3 || carry > 0.3; m.position.copy(gunAt); m.quaternion.copy(gunQ); m.scale.setScalar(1.08); { const o = twins[held]; for (const q of twins) if (q !== o || !both) q.visible = false; if (both) { o.visible = m.visible && !s.hook; o.position.copy(twinAt); o.quaternion.copy(gunQ); o.scale.setScalar(1.08); } } if (m.bolt) { const c = throwOf(s.cycle ?? 0), u = clamp((s.cycle ?? 1) * 5, 0, 1) * clamp((1 - (s.cycle ?? 1)) * 5, 0, 1); m.bolt.rotation.z = -1.1 * u; m.bolt.position.z = -0.2 * c; } if (m.lever) m.lever.rotation.x = 1.0 * throwOf(s.cycle ?? 0); this.muzzle.copy(both && s.side < 0 ? twinAt : gunAt).addScaledVector(gunTo, MOUTH[held] ?? 0.75).addScaledVector(gunY, 0.08); }
      for (const f of flames) { f.visible = !!s.jet; if (s.jet) f.scale.set(1, 0.75 + 0.5 * Math.random(), 1); }
      cloth.visible = wing > 0.15; if (cloth.visible) { const p = cloth.geometry.attributes.position; let i = 0; for (const v of [J.handL, J.shoulderL, J.hipL, J.handL, J.hipL, J.kneeL, J.shoulderR, J.handR, J.hipR, J.hipR, J.handR, J.kneeR, J.hipL, J.hipR, J.footL]) p.setXYZ(i++, v.x, v.y, v.z - 0.06); p.needsUpdate = true; cloth.geometry.computeVertexNormals(); }
    },
  };
}
// A ribbon in the wind behind your neck, its points kept in the world.
export function createScarf(scene, color = 0xf2792b) {
  const n = 9, pts = Array.from({ length: n }, () => V()), old = pts.map(p => p.clone()), g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)), idx = []; for (let i = 0; i + 1 < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, flatShading: true })); m.frustumCulled = false; m.castShadow = true; scene.add(m); let t = 0;
  return { mesh: m, update(at, side, dt, fresh) {
    if (fresh || pts[0].distanceTo(at) > 12) pts.forEach((p, i) => { p.copy(at); p.y -= i * 0.05; old[i].copy(p); }); if (dt <= 0) return; t += dt; pts[0].copy(at);
    for (let i = 1; i < n; i++) { const p = pts[i], v = p.clone().sub(old[i]).multiplyScalar(0.93); old[i].copy(p); p.add(v); p.y -= 5 * dt * dt; p.x += dt * dt * (6 + 9 * Math.sin(t * 5 + i)); p.z += dt * dt * 7 * Math.sin(t * 4.1 + i * 1.3); }
    for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) { const d = pts[i].clone().sub(pts[i - 1]), l = d.length() || 1; pts[i].copy(pts[i - 1]).addScaledVector(d, 0.125 / l); }
    const a = g.attributes.position; pts.forEach((p, i) => { const w = 0.055 + 0.035 * i / n; a.setXYZ(i * 2, p.x + side.x * w, p.y + 0.03, p.z + side.z * w); a.setXYZ(i * 2 + 1, p.x - side.x * w, p.y - 0.03, p.z - side.z * w); }); a.needsUpdate = true; g.computeVertexNormals();
  } };
}
export function createCanopy() {
  const pos = [], col = [], c = new THREE.Color(), n = 12, at = (i, j) => { const a = (i / n - 0.5) * 2.1, w = 1 - 0.32 * Math.abs(i / n - 0.5) * 2; return [Math.sin(a) * 3.1, 2.2 + Math.cos(a) * 2.1, (j - 0.42) * 1.9 * w]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { c.set([0xf2792b, 0xfff1d6, 0x2f8f8a, 0xfff1d6][i % 4]); const [a, b, d, e] = [at(i, j / 2), at(i + 1, j / 2), at(i, (j + 1) / 2), at(i + 1, (j + 1) / 2)]; for (const p of [a, d, b, b, d, e]) { pos.push(p[0], p[1] + (Math.abs(p[2]) < 0.4 ? 0.22 : 0), p[2]); col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true })); m.castShadow = true;
  const ln = []; for (let i = 0; i <= n; i += 2) for (const j of [0.1, 0.9]) ln.push(...at(i, j), (i < n / 2 ? -1 : 1) * 0.27, 0.1, 0.05); m.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ln, 3)), new THREE.LineBasicMaterial({ color: 0xf6f1e6 }))); return m;
}

// ---- The skiff ---- a smooth pebble of the air: a keel of light, a hoop behind you, and a ring at each side that turns.
const COOL = [0.5, 1.9, 1.8], LAMP = [2.3, 1.3, 0.5];
export function createSkiff() {
  const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt); const hull = (r0, r1) => new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, r0, r1);
  tilt.add(merged([P(hull(1.35, 1.8).scale(0.92, 0.55, 2.35), 0xb9b3a6, 0, 0.62, 0), P(hull(1.05, 0.42).scale(0.98, 0.6, 2.42), 0xf0ebdf, 0, 0.55, 0), P(box(0.72, 0.08, 1.7), 0x3b3f47, 0, 0.78, -0.1), P(box(0.5, 0.42, 0.14), 0xd8512f, 0, 1.0, -0.72, 0, -0.18), P(box(0.62, 0.16, 0.12), 0x26343c, 0, 0.94, 0.72, 0, -0.5), P(box(0.44, 0.04, 0.05), COOL, 0, 1.0, 0.66, 0, -0.5), P(box(0.16, 0.08, 3.1), COOL, 0, 0.06, 0), P(new THREE.TorusGeometry(0.98, 0.09, 8, 28), 0xf0ebdf, 0, 0.98, -1.15, 0, -0.35), P(new THREE.TorusGeometry(0.86, 0.035, 6, 28), LAMP, 0, 0.98, -1.12, 0, -0.35), ...[-1, 1].flatMap(s => [P(box(0.9, 0.1, 0.5), 0xf0ebdf, s * 1.2, 0.6, 0.1), P(tube(0.14, 0.14, 0.16, 10), 0xd8512f, s * 1.85, 0.6, 0.1), P(ball(0.09), LAMP, s * 0.42, 0.6, 2.06)])]));
  const fans = [-1, 1].map(s => { const f = merged([P(new THREE.TorusGeometry(0.62, 0.09, 6, 22), 0xe6e0d2, 0, 0, 0, 0, Math.PI / 2), P(new THREE.TorusGeometry(0.5, 0.03, 5, 22), COOL, 0, 0, 0, 0, Math.PI / 2), ...[0, 1, 2].map(i => P(box(0.5, 0.03, 0.16).translate(0.3, 0, 0), 0x3b3f47, 0, 0, 0, i * 2.094, 0.3))]); f.position.set(s * 1.85, 0.6, 0.1); tilt.add(f); return f; });
  return { root, tilt, fans };
}

// ---- The Manta ---- grown more than built: one soft wing you sit in the back of, whose tips beat, with a long tail and light in its belly. It hovers, it swims, and it goes like nothing else.
export function createManta() {
  const root = new THREE.Group(), tilt = new THREE.Group(), cream = [0.83, 0.8, 0.72], grey = [0.62, 0.62, 0.6], coral = [0.85, 0.22, 0.12], teal = [0.08, 0.36, 0.35]; root.add(tilt);
  // Along the span: where its front and back edges are, how high it lies and how thick it is.
  const S = [[0, 2.9, -2.7, 0.55, 0.46], [0.55, 2.8, -2.65, 0.56, 0.45], [1.15, 2.25, -2.3, 0.62, 0.36], [1.9, 1.75, -1.75, 0.74, 0.27], [2.8, 1.15, -1.5, 0.9, 0.18], [3.8, 0.35, -1.55, 1.04, 0.11], [4.8, -0.65, -1.95, 1.08, 0.07], [5.6, -1.75, -2.6, 0.98, 0.02]], C = [0, 0.1, 0.32, 0.62, 0.86, 1], F = [0, 0.62, 1, 0.8, 0.36, 0];
  const skin = (from, to, side) => { const pos = [], col = [], at = (i, j, up) => { const [x, f, b, y, t] = S[i]; return [side * x, y + (up ? 1 : -0.8) * t * F[j] - 0.05 * C[j], f + (b - f) * C[j]]; };
    for (let i = from; i < to; i++) for (let j = 0; j + 1 < C.length; j++) for (const up of [true, false]) { const q = [at(i, j, up), at(i + 1, j, up), at(i, j + 1, up), at(i + 1, j + 1, up)], c = !up ? grey : j === 0 ? coral : i === 6 ? coral : i === 3 && j > 0 ? teal : cream; for (const k of (side > 0) === up ? [0, 1, 2, 1, 3, 2] : [0, 2, 1, 1, 2, 3]) { pos.push(...q[k]); col.push(...c); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  const body = [skin(0, 4, 1), skin(0, 4, -1), P(box(0.8, 0.1, 1.7), 0x3b3f47, 0, 0.95, -0.02), P(box(0.56, 0.52, 0.14), 0xd8512f, 0, 1.2, -0.66, 0, -0.2), P(new THREE.TorusGeometry(0.62, 0.1, 6, 18, Math.PI).rotateX(-0.75), 0x26343c, 0, 0.98, 0.72), P(box(0.62, 0.05, 0.06), COOL, 0, 1.12, 0.72), P(box(0.1, 0.05, 4.4), LAMP, 0, 0.1, 0), P(tube(0.2, 0.26, 0.24, 8), 0x9a5a3a, 0, 1.12, -1.15), P(ball(0.24), 0x6ea23e, 0, 1.38, -1.15), P(ball(0.17), 0x9cc046, 0.14, 1.5, -1.05)];
  for (const s of [-1, 1]) body.push(P(new THREE.TorusGeometry(0.72, 0.13, 8, 26), 0xe6e0d2, s * 1.62, 0.95, -0.35, 0, Math.PI / 2), P(tube(0.66, 0.66, 0.1, 24), 0x26343c, s * 1.62, 0.92, -0.35), P(tube(0.56, 0.3, 0.16, 20), COOL, s * 1.62, 0.36, -0.35), P(ball(0.13), LAMP, s * 0.62, 0.62, 2.74), P(tube(0.05, 0.07, 1.0, 6), 0x26343c, s * 0.62, 0.72, 2.3, 0, Math.PI / 2)); tilt.add(merged(body));
  const fans = [-1, 1].map(s => { const f = merged([0, 1, 2, 3, 4].map(i => P(box(0.52, 0.03, 0.17).translate(0.32, 0, 0), i ? 0xcfc8ba : COOL, 0, 0, 0, i * 1.2566, 0.3))); f.position.set(s * 1.62, 1.0, -0.35); tilt.add(f); return f; });
  const tips = [1, -1].map(s => { const g = new THREE.Group(), m = merged([skin(4, 7, s), P(ball(0.12), COOL, s * 5.55, 1.0, -2.3)]); m.geometry.translate(-s * 2.8, -0.9, 0); g.add(m); g.position.set(s * 2.8, 0.9, 0); g.side = s; tilt.add(g); return g; });
  const tail = []; let on = tilt; for (let i = 0; i < 6; i++) { const r = 0.2 * (1 - i / 6.5), g = new THREE.Group(); g.position.set(0, i ? 0 : 0.6, i ? -0.72 : -2.5); g.add(merged([P(tube(r, r * 0.82, 0.8, 7).rotateX(-Math.PI / 2), i % 2 ? 0xcfc8ba : 0xe6e0d2, 0, 0, -0.36), ...(i === 5 ? [P(box(0.06, 0.8, 0.5), 0xd8512f, 0, 0.1, -0.8), P(ball(0.11), LAMP, 0, 0.55, -0.9)] : [])])); on.add(g); on = g; tail.push(g); } let beat = 0;
  return { root, tilt, pose(dt, t, { v, bank, dip, going, boost }) {
    for (const f of fans) f.rotation.y += dt * (going ? 26 + v * 0.4 : 3); beat += dt * (going ? 2.2 + 4 * boost : 1); for (const g of tips) g.rotation.z = g.side * (0.1 + (0.13 + 0.16 * boost) * Math.sin(beat) + 0.2 * clamp(-dip, -0.6, 0.8)) + 0.22 * bank * g.side * g.side; tail.forEach((g, i) => { g.rotation.y = 0.09 * Math.sin(t * 2.4 - i * 0.7) - 0.09 * bank; g.rotation.x = 0.05 * Math.sin(t * 1.7 - i * 0.8) + 0.07 * dip; });
  } };
}
