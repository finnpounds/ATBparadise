// What you get for each of what you have done besides in Story mode (sides.js). An island's nine hang on your tree, on a string along the top (skilltree.js): an empty loop for each still to do. What is over and above them stands on the shelf by your shed.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { REPAIRS } from '../world.js';
import { ALL_SIDES, NINE, isDone } from './sidelist.js';
import { noted } from '../second/save.js';

const PI = Math.PI, ball = (r, c, x = 0, y = r, z = 0) => [new THREE.SphereGeometry(r, 14, 10), c, x, y, z];
const THINGS = {
  sketches: [0, 1, 2].map(i => [B(0.13, 0.17, 0.004), [0xf3ecd8, 0xe9e0c6, 0xf6f0de][i], i * 0.03 - 0.03, 0.09, -0.03 + i * 0.012, -0.16, 0, 0.06 * (i - 1)]),
  race: [ball(0.035, 0x3f9a5a), ball(0.028, 0x3f7fd0, 0.07, 0.028)],
  signs: [[B(0.1, 0.05, 0.02), 0xf7f1e0, 0, 0.025, 0], ...[-1, 1].flatMap(s => [-1, 0, 1].flatMap(i => [-1, 1].map(k => [B(0.008, 0.008, 0.003), 0x23272c, s * 0.025 + i * 0.012, 0.025 + k * 0.012, 0.011])))],
  gull: [[B(0.03, 0.22, 0.006), 0xf6f7f4, 0, 0.12, 0, 0, 0, 0.3], [B(0.026, 0.06, 0.007), 0x34383d, -0.03, 0.22, 0, 0, 0, 0.3], [C(0.03, 0.035, 0.05, 10), 0x3f6f8a, 0.03, 0.025, 0]],
  record: [[C(0.055, 0.055, 0.05, 18).rotateX(PI / 2), 0xe9b03a, 0, 0.055, 0], [C(0.045, 0.045, 0.052, 18).rotateX(PI / 2), 0xf7f1e0, 0, 0.055, 0], [B(0.005, 0.035, 0.004), 0x22262a, 0, 0.07, 0.028]],
  mail: [[B(0.16, 0.1, 0.006), 0xf6f0de, 0, 0.05, 0, -0.15], [B(0.022, 0.026, 0.007), 0xc8402f, 0.055, 0.075, 0.003, -0.15]],
  finn: [[new THREE.TorusGeometry(0.05, 0.011, 6, 16, PI * 1.5).rotateZ(-PI / 4 + PI / 2 + PI / 4), 0x8a9298, 0, 0.055, 0]],
  flat: [[new THREE.SphereGeometry(0.05, 14, 8, 0, PI * 2, 0, PI / 2), 0xc9ced2, 0, 0.012, 0], [C(0.03, 0.03, 0.014, 10), 0x3a3f44, 0, 0.007, 0]],
  kite: [[B(0.09, 0.05, 0.012), 0xe9b03a, -0.045, 0.03, 0, 0, 0, 0.35], [B(0.09, 0.05, 0.012), 0xd9543a, 0.045, 0.03, 0, 0, 0, -0.35], ball(0.014, 0xf7f1e0, 0, 0.03)],
  mo: [[C(0.075, 0.08, 0.016, 22).rotateX(PI / 2), 0x3a78b0, 0, 0.08, 0], [C(0.04, 0.04, 0.02, 18).rotateX(PI / 2), 0xf4ecd6, 0, 0.08, 0.002]],
  walt: [[new THREE.SphereGeometry(0.045, 12, 8).scale(0.45, 1.5, 0.8), 0x5b8f9a, 0, 0.085, 0], [new THREE.SphereGeometry(0.03, 10, 6).scale(0.5, 1.5, 0.75), 0xe8dcc0, 0.006, 0.08, 0.012], [new THREE.ConeGeometry(0.036, 0.05, 4).scale(1, 1, 0.3), 0x3f6b75, 0, 0.012, 0]],
  sketches2: [0, 1].map(i => [B(0.16, 0.13, 0.004), [0xe6ecf0, 0xf3ecd8][i], i * 0.04 - 0.02, 0.07, i * 0.014, -0.16, 0, 0.05 - 0.1 * i]),
  bread: [[C(0.075, 0.075, 0.06, 18), 0xb4372f, 0, 0.03, 0], [C(0.078, 0.078, 0.014, 18), 0xefe4c8, 0, 0.067, 0]],
  hats: [[C(0.035, 0.037, 0.045, 12), 0x26262a, 0, 0.028, 0], [C(0.058, 0.058, 0.006, 14), 0x26262a, 0, 0.004, 0]],
  wood: [[B(0.012, 0.16, 0.012), 0x3a3f44, 0, 0.08, 0, 0, 0, 0.1], [new THREE.SphereGeometry(0.05, 10, 8).scale(0.6, 1, 0.12), 0x5a636b, 0.03, 0.17, 0, 0, 0, -0.5]],
  lamp: [[B(0.012, 0.13, 0.012), 0xd8b98a, 0, 0.065, 0, 0, 0, 0.12], [B(0.015, 0.045, 0.015), 0x2a2523, -0.01, 0.15, 0, 0, 0, 0.3]],
  sled: [[new THREE.TorusGeometry(0.05, 0.012, 6, 18), 0xb8372b, 0, 0.065, 0], [C(0.012, 0.012, 0.07, 7), 0xb8372b, 0.04, 0.02, 0, 0, 0, 0.6]],
  cans: [[C(0.055, 0.055, 0.008, 18), 0xc9cdd2, 0, 0.06, 0, PI / 2], [new THREE.TorusGeometry(0.055, 0.005, 5, 18), 0x9aa3a8, 0, 0.06, 0]],
  fish: [[B(0.02, 0.1, 0.006), 0xd8d8d8, 0, 0.07, 0, 0, 0, 0.2], [new THREE.TorusGeometry(0.014, 0.003, 5, 10), 0x3a3f44, 0.012, 0.012, 0], [B(0.012, 0.03, 0.004), 0xd0473a, -0.004, 0.1, 0.004, 0, 0, 0.2]],
  cocoa: [[C(0.042, 0.038, 0.08, 16), 0x4d7f8f, 0, 0.04, 0], [new THREE.TorusGeometry(0.024, 0.006, 6, 14), 0x4d7f8f, 0.05, 0.042, 0], [C(0.037, 0.037, 0.004, 14), 0x5a3322, 0, 0.078, 0]],
  bells: [[C(0.02, 0.045, 0.065, 14), 0xc9a24a, 0, 0.035, 0], [C(0.012, 0.012, 0.02, 8), 0x3a3f44, 0, 0.075, 0]],
  sketches3: [0, 1].map(i => [B(0.16, 0.13, 0.004), [0xeef0dc, 0xf3ecd8][i], i * 0.04 - 0.02, 0.07, i * 0.014, -0.16, 0, 0.05 - 0.1 * i]),
  posters: [[C(0.02, 0.02, 0.17, 12), 0xf6e3a8, 0, 0.085, 0, 0, 0, 0.3], [C(0.022, 0.022, 0.014, 12), 0x8c3b2e, 0, 0.085, 0, 0, 0, 0.3]],
  lost: [[C(0.075, 0.08, 0.016, 22).rotateX(PI / 2), 0x2f6fd0, 0, 0.08, 0], [C(0.04, 0.04, 0.02, 18).rotateX(PI / 2), 0xf0ece0, 0, 0.08, 0.002]],
  road: [[C(0.05, 0.05, 0.045, 20), 0xf0ece0, 0, 0.025, 0], [C(0.052, 0.052, 0.012, 20), 0xc8402f, 0, 0.025, 0]],
  cones: [[new THREE.ConeGeometry(0.035, 0.11, 12), 0xe8702a, 0, 0.06, 0], [C(0.022, 0.027, 0.016, 12), 0xf6f1e6, 0, 0.055, 0], [B(0.085, 0.008, 0.085), 0x2b2f33, 0, 0.004, 0]],
  pig: [[C(0.038, 0.038, 0.012, 18).rotateX(PI / 2), 0x3f6fb0, 0, 0.1, 0], [B(0.022, 0.08, 0.006), 0x3f6fb0, -0.016, 0.045, -0.002, 0, 0, -0.2], [B(0.022, 0.08, 0.006), 0x3f6fb0, 0.016, 0.045, -0.002, 0, 0, 0.2]],
  maypole: [[new THREE.TorusGeometry(0.03, 0.008, 6, 14), 0xc8402f, -0.03, 0.09, 0], [new THREE.TorusGeometry(0.03, 0.008, 6, 14), 0xc8402f, 0.03, 0.09, 0], [B(0.016, 0.08, 0.005), 0xc8402f, -0.012, 0.045, 0, 0, 0, -0.25], [B(0.016, 0.08, 0.005), 0xc8402f, 0.012, 0.045, 0, 0, 0, 0.25]],
  express: [[C(0.045, 0.045, 0.006, 22).rotateX(PI / 2).scale(1.35, 1, 1), 0xb8703a, 0, 0.05, 0]],
  throws: [[C(0.042, 0.042, 0.1, 16), 0xe9a03a, 0, 0.05, 0], [C(0.043, 0.043, 0.008, 16), 0xc9cdd2, 0, 0.1, 0], [C(0.043, 0.043, 0.008, 16), 0xc9cdd2, 0, 0.004, 0]],
  sketches4: [0, 1].map(i => [B(0.16, 0.13, 0.004), [0xeef0dc, 0xf3ecd8][i], i * 0.04 - 0.02, 0.07, i * 0.014, -0.16, 0, 0.05 - 0.1 * i]),
  museum: [[C(0.045, 0.055, 0.018, 18), 0x4d7f8f, 0, 0.03, 0], [new THREE.SphereGeometry(0.016, 10, 8), 0x3b6472, 0, 0.05, 0]],
  buoys: [[new THREE.ConeGeometry(0.04, 0.11, 16), 0xf0ece0, 0, 0.055, 0], [new THREE.SphereGeometry(0.014, 10, 8), 0xffd58a, 0, 0.115, 0]],
  sail: [[B(0.04, 0.13, 0.004), 0xf3ead6, -0.02, 0.07, 0, 0, 0, 0.12], [B(0.04, 0.13, 0.004), 0xd9543a, 0.02, 0.07, 0, 0, 0, 0.12]],
  hobday: [[B(0.012, 0.12, 0.004), 0x2a2523, 0, 0.07, 0, 0, 0, -0.3], [C(0.012, 0.012, 0.006, 12).rotateX(PI / 2), 0xb5924f, 0.018, 0.016, 0]],
  rae: [[C(0.007, 0.009, 0.1, 8), 0xc98a45, 0, 0.05, 0], [B(0.03, 0.02, 0.012), 0xb8bdc2, 0, 0.105, 0], [B(0.03, 0.03, 0.01), 0xffd23f, 0, 0.13, 0]],
  al: [[B(0.12, 0.012, 0.09), 0x8d8a80, 0, 0.006, 0, 0, 0.3, 0], [B(0.09, 0.012, 0.07), 0x5a5046, 0.01, 0.018, 0, 0, -0.2, 0]],
  osamu: [[new THREE.ConeGeometry(0.026, 0.05, 4), 0xc6cad1, 0, 0.045, 0], [B(0.05, 0.02, 0.022), 0x1f3767, 0, 0.01, 0]],
  bertil: [[C(0.04, 0.036, 0.09, 16), 0xd9e6e4, 0, 0.045, 0], [C(0.034, 0.034, 0.016, 16), 0xe3b23c, 0, 0.098, 0], [B(0.05, 0.035, 0.004), 0xf3ecd8, 0, 0.045, 0.039]],
  ups: [[B(0.07, 0.09, 0.004), 0xf3ecd8, 0, 0.055, 0], [B(0.056, 0.076, 0.006), 0x4d7f8f, 0, 0.055, 0], [new THREE.SphereGeometry(0.02, 10, 8).scale(1.3, 0.6, 0.3), 0xf0b93a, 0, 0.055, 0.003]],
  ducks: [[new THREE.SphereGeometry(0.05, 10, 8).scale(0.32, 1, 0.1), 0xe6cf6a, 0, 0.08, 0, 0, 0, 0.4], [C(0.002, 0.003, 0.05, 5), 0xf0ece0, 0.018, 0.025, 0, 0, 0, 0.4]],
  ice: [...[-1, 1].map(s => [new THREE.TorusGeometry(0.045, 0.006, 6, 14, 2.4), 0x3a3f44, s * 0.012, 0.055, 0, 0, s > 0 ? 0 : 3.14, 0]), [C(0.007, 0.007, 0.05, 7), 0x3a3f44, 0, 0.12, 0]],
  owls: [[new THREE.SphereGeometry(0.07, 10, 8).scale(0.26, 1, 0.08), 0x7a6248, 0, 0.09, 0, 0, 0, -0.35], [B(0.03, 0.01, 0.012), 0xcdb894, 0.01, 0.11, 0, 0, 0, -0.35]],
  tow: [0, 1, 2].map(i => [new THREE.TorusGeometry(0.045 - i * 0.004, 0.009, 6, 18).rotateX(1.571), 0xc9ac74, 0, 0.012 + i * 0.016, 0]),
  quarry: [[new THREE.IcosahedronGeometry(0.045, 1).scale(1, 0.7, 0.85), 0x3f86a8, 0, 0.032, 0]],
  rolls: [[new THREE.SphereGeometry(0.05, 12, 8).scale(1.3, 0.75, 1), 0xc98a45, 0, 0.04, 0], [B(0.06, 0.006, 0.01), 0xe8c48a, 0, 0.078, 0]],
  sunny: [[new THREE.SphereGeometry(0.05, 12, 8).scale(0.6, 1, 0.3), 0x2a2523, 0, 0.055, 0], ...[-1, 0, 1].map(i => [B(0.006, 0.07, 0.004), 0xf3ead6, i * 0.014, 0.055, 0.014])],
  grapes: [[C(0.03, 0.026, 0.09, 12), 0xc9a070, 0, 0.045, 0], [C(0.027, 0.026, 0.02, 12), 0x6d2a5e, 0, 0.01, 0]],
  apples: [ball(0.05, 0xc8352b), [B(0.006, 0.035, 0.006), 0x5a4030, 0, 0.11, 0, 0, 0, 0.2], [new THREE.SphereGeometry(0.02, 8, 5).scale(1.4, 0.2, 0.7), 0x6a9a40, 0.025, 0.118, 0]],
  sit: [[new THREE.SphereGeometry(0.075, 14, 6).scale(1, 0.32, 0.06), 0xbfe0ea, 0, 0.05, 0, 0, 0, 0.35], [B(0.012, 0.006, 0.007), 0x2f5f70, 0.045, 0.078, 0]],
  stones: [[new THREE.IcosahedronGeometry(0.055, 1).scale(1, 0.5, 0.8), 0xb8704a, 0, 0.03, 0], [new THREE.IcosahedronGeometry(0.035, 1).scale(1, 0.55, 0.8), 0xefe2cc, 0, 0.075, 0]],
  cows: [[C(0.03, 0.055, 0.08, 4), 0xb8923e, 0, 0.045, 0, 0, PI / 4], [new THREE.TorusGeometry(0.02, 0.005, 5, 12), 0x5a4030, 0, 0.1, 0], ball(0.012, 0x3a3f44, 0, 0.006)],
  skips: [[new THREE.SphereGeometry(0.06, 14, 8).scale(1.15, 0.26, 0.9), 0x6f7a80, 0, 0.02, 0]],
  cranes: [[new THREE.ConeGeometry(0.03, 0.07, 4), 0xc8352b, 0, 0.04, 0, PI / 2], [B(0.09, 0.003, 0.05), 0xd9543a, 0.045, 0.075, 0, 0, 0, 0.55], [B(0.09, 0.003, 0.05), 0xd9543a, -0.045, 0.075, 0, 0, 0, -0.55], [B(0.006, 0.07, 0.01), 0xc8352b, 0, 0.075, 0.05, 0.6]],
  leaf: [[new THREE.ConeGeometry(0.055, 0.09, 5).scale(1, 1, 0.08), 0xc8352b, 0, 0.09, 0], ...[-1, 1].map(k => [new THREE.ConeGeometry(0.03, 0.07, 4).scale(1, 1, 0.08), 0xd9543a, k * 0.04, 0.075, 0, 0, 0, -k]), [B(0.005, 0.05, 0.005), 0x8a4a30, 0, 0.025, 0]],
  cup: [[C(0.045, 0.03, 0.055, 16), 0xf0ece0, 0, 0.045, 0], [C(0.046, 0.045, 0.01, 16), 0x2f6f9f, 0, 0.068, 0], [new THREE.TorusGeometry(0.018, 0.005, 6, 12), 0xf0ece0, 0.052, 0.045, 0], [C(0.065, 0.045, 0.01, 18), 0xf0ece0, 0, 0.007, 0]],
  door: [[new THREE.TorusGeometry(0.022, 0.006, 6, 14), 0xc99a3f, 0, 0.115, 0], [B(0.01, 0.08, 0.01), 0xc99a3f, 0, 0.055, 0], ...[0.02, 0.036].map(y => [B(0.026, 0.009, 0.009), 0xc99a3f, 0.013, y, 0])],
  cloud: [[C(0.005, 0.005, 0.1, 6), 0x5d8f4a, 0, 0.05, 0], [new THREE.SphereGeometry(0.024, 10, 8).scale(0.85, 1.3, 0.85), 0xc8402f, 0, 0.115, 0], [new THREE.ConeGeometry(0.014, 0.07, 4).scale(1, 1, 0.3), 0x6fa055, 0.018, 0.04, 0, 0, 0, -0.35]],
  basket: [[B(0.04, 0.09, 0.022), 0xc8402f, 0, 0.075, 0], [B(0.042, 0.018, 0.024), 0xf0ece0, 0, 0.12, 0], [B(0.07, 0.032, 0.024), 0xc8402f, 0.015, 0.018, 0]],
  brollies: [[new THREE.ConeGeometry(0.018, 0.085, 8).rotateX(Math.PI), 0x2f6f8f, 0, 0.06, 0, 0, 0, 0.25], [C(0.003, 0.003, 0.05, 5), 0x5a4030, -0.018, 0.12, 0, 0, 0, 0.7]],
  storm: [[B(0.13, 0.09, 0.004), 0xf3ecd8, 0, 0.055, 0, -0.16], [B(0.114, 0.074, 0.006), 0x8d9499, 0, 0.055, 0, -0.16]],
  dropped: [[C(0.036, 0.036, 0.09, 16), 0xcfe3ea, 0, 0.045, 0], [C(0.03, 0.03, 0.016, 14), 0xb98a52, 0, 0.097, 0], ...[[-0.012, 0.045, 0.03], [0.014, 0.052, 0.028], [0, 0.06, 0.03]].map(([x, y, z]) => [new THREE.SphereGeometry(0.02, 8, 6), 0xffffff, x, y, z])],
};
export const SHELF = { off: [3.0, 0.9], w: 1.5 };      // from the shed's own spot, across and out of its front
const OVER = ALL_SIDES.filter(q => !Object.values(NINE).flat().includes(q.id));
// The nine of each island so far, for the tree: the thing, or null for one still to do.
export const strung = state => Object.values(NINE).flatMap(l => l.map(id => isDone(id, state, noted) ? THINGS[id] : null));
export function shelf(D, all) {
  const { S, height } = D, s = REPAIRS.shed; if (!s) return; const [a, b] = SHELF.off, x = s.x + a, z = s.z + b, w = SHELF.w, g = S.add(new THREE.Group()); g.position.set(x, height(x, z), z);
  g.add(solid([...[-1, 1].flatMap(k => [[B(0.05, 1.5, 0.26), 0x7a5a38, k * w / 2, 0.75, 0]]), ...[0.45, 0.88, 1.31].map(y => [B(w, 0.03, 0.28), 0xa57b4c, 0, y, 0]), [B(w, 1.2, 0.015), 0x8a6640, 0, 0.88, -0.13]]));
  const on = new Set(), put = () => OVER.forEach((q, i) => { if (!all[q.id]?.done || on.has(q.id)) return; on.add(q.id); const o = solid(THINGS[q.id]); o.scale.setScalar(1.35); o.position.set(-w / 2 + 0.2 + i % 6 * (w - 0.4) / 5, 1.325 - Math.floor(i / 6) * 0.43, 0.02); g.add(o); });
  S.par((function* () { for (;;) { put(); yield* S.wait(2); } })());
}
export const HAS_THING = Object.keys(THINGS);
