// The table in your yard and the chairs that have come home to it (keys.js), on Little Ringham. Built once, on load: a chair only ever comes while you are on another island. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { box, rod, group, glow } from './repairMesh.js';
import { bakeFlat } from './partMesh.js';
import { TABLE, sat } from './keys.js';

const WOOD = 0xb08a57, DARK = 0x6a5038, IRON = 0x2c3034, CREAM = 0xf1ead8, YELLOW = 0xe2b93b;
const legs = (g, w, d, h, c, r = 0.02) => { for (const x of [-w, w]) for (const z of [-d, d]) rod(g, r, h, c, x, h / 2, z); };
// Each looks along +z, at the table, its feet at 0.
const CHAIR = {
  volcano: g => { rod(g, 0.19, 0.06, 0xc23a2c, 0, 0.7, 0, 0, 0, 16); rod(g, 0.2, 0.02, 0xd9b04a, 0, 0.665, 0, 0, 0, 16); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; rod(g, 0.016, 0.68, IRON, Math.sin(a) * 0.15, 0.33, Math.cos(a) * 0.15, Math.cos(a) * -0.14, Math.sin(a) * 0.14); } rod(g, 0.17, 0.014, IRON, 0, 0.24, 0, 0, 0, 14); },
  driftless: g => { rod(g, 0.18, 0.05, WOOD, 0, 0.36, 0, 0, 0, 14); for (let i = 0; i < 3; i++) { const a = i * 2.094; rod(g, 0.022, 0.36, DARK, Math.sin(a) * 0.13, 0.17, Math.cos(a) * 0.13, Math.cos(a) * -0.2, Math.sin(a) * 0.2); } },
  fattire: g => { for (const x of [-0.27, 0.27]) { box(g, 0.035, 0.03, 1.15, 0xb8372b, x, 0.03, 0); box(g, 0.035, 0.03, 0.2, 0xb8372b, x, 0.09, 0.62, -0.7); box(g, 0.035, 1.0, 0.04, WOOD, x, 0.52, -0.2, -0.45); box(g, 0.035, 0.7, 0.04, WOOD, x, 0.3, 0, 0.85); } for (let i = 0; i < 6; i++) box(g, 0.5, 0.03, 0.13, i % 2 ? 0xf4efe0 : 0x3f8fa8, 0, 0.3 + i * 0.12, 0.05 - i * 0.075, 0.9); },
  ridgegap: g => { box(g, 0.56, 0.05, 0.42, 0x3f6a4a, 0, 0.45, 0); box(g, 0.56, 0.44, 0.05, 0x3f6a4a, 0, 0.75, -0.22, -0.12); for (const x of [-0.29, 0.29]) rod(g, 0.018, 0.5, 0x8a9096, x, 0.68, 0, Math.PI / 2); rod(g, 0.028, 1.9, 0x8a9096, 0.33, 1.4, -0.18); rod(g, 0.028, 0.4, 0x8a9096, 0.14, 2.33, -0.18, 0, Math.PI / 2); legs(g, 0.24, 0.18, 0.44, WOOD, 0.028); },
  paradise: g => { for (const x of [-0.25, 0.25]) { for (let i = 0; i < 5; i++) box(g, 0.04, 0.03, 0.2, DARK, x, 0.04 + (i - 2) ** 2 * 0.018, (i - 2) * 0.18, (2 - i) * 0.19); rod(g, 0.02, 0.62, DARK, x, 0.35, 0.2); rod(g, 0.02, 1.12, DARK, x, 0.6, -0.24, -0.1); box(g, 0.05, 0.03, 0.5, WOOD, x, 0.66, 0); } box(g, 0.52, 0.04, 0.48, WOOD, 0, 0.42, 0); for (let i = 0; i < 5; i++) rod(g, 0.011, 0.66, WOOD, -0.18 + i * 0.09, 0.78, -0.25, -0.1); box(g, 0.54, 0.09, 0.03, WOOD, 0, 1.13, -0.29, -0.1); },
  fellsisland: g => { box(g, 0.38, 0.04, 0.34, WOOD, 0, 0.5, 0); legs(g, 0.15, 0.13, 0.42, DARK, 0.02); for (const x of [-0.15, 0.15]) for (const z of [-0.13, 0.13]) rod(g, 0.034, 0.07, 0x8fc0b0, x, 0.035, z, 0, 0, 10); for (const z of [-0.13, 0.13]) box(g, 0.3, 0.02, 0.02, DARK, 0, 0.2, z); },
  over: g => { legs(g, 0.18, 0.18, 0.44, CREAM); box(g, 0.42, 0.04, 0.42, CREAM, 0, 0.45, 0); for (const x of [-0.18, 0.18]) rod(g, 0.02, 0.5, CREAM, x, 0.7, -0.19, -0.08); box(g, 0.4, 0.1, 0.025, CREAM, 0, 0.88, -0.21, -0.08); box(g, 0.405, 0.03, 0.03, YELLOW, 0, 0.88, -0.21, -0.08); },
};
export const chair = id => group(CHAIR[id]);
// Three a side and one at the end, which is the one over's; a chair not here yet leaves its gap.
export const TOP = 0.7625, SEATS = { volcano: [-0.85, -1], driftless: [0, -1], fattire: [0.9, -1.25], ridgegap: [-0.85, 1], paradise: [0, 1.05], fellsisland: [0.85, 1], over: [-1.95, 0] };
// A candle in a jar lid; and the key that is left, with its blank tag.
export const candle = () => group(g => { rod(g, 0.045, 0.014, IRON, 0, 0.007, 0, 0, 0, 14); rod(g, 0.021, 0.115, 0xf3ead2, 0, 0.07, 0, 0, 0, 12); rod(g, 0.0015, 0.014, 0x26262a, 0, 0.134, 0); });
export const lastKey = () => group(g => { rod(g, 0.018, 0.005, 0xc9a24a, 0, 0, 0, Math.PI / 2, 0, 12); rod(g, 0.004, 0.05, 0xc9a24a, 0, -0.04, 0); box(g, 0.016, 0.009, 0.004, 0xc9a24a, 0.009, -0.058, 0); box(g, 0.045, 0.028, 0.002, 0xc9a878, 0.036, 0.018, 0); });
// The table. evening(on, dark): what is left on it once everybody has been to supper, the candles, a plate at the end, and at night they are lit.
export function createTable({ scene, state }) {
  const here = TABLE && sat(state);
  if (!here?.length) return;
  const p = TABLE(), root = new THREE.Group();
  root.add(group(g => { for (const z of [-0.26, 0, 0.26]) box(g, 2.9, 0.045, 0.25, WOOD, 0, 0.74, z); for (const x of [-1.1, 1.1]) { for (const s of [-1, 1]) box(g, 0.08, 0.84, 0.08, DARK, x, 0.37, s * 0.22, s * -0.42); box(g, 0.07, 0.07, 0.72, DARK, x, 0.69, 0); } box(g, 2.2, 0.06, 0.06, DARK, 0, 0.4, 0); }));
  for (const id of [...here, 'over']) { const c = chair(id), [x, z] = SEATS[id]; c.position.set(x, 0, z); c.rotation.y = z ? (z < 0 ? 0 : Math.PI) : Math.PI / 2; root.add(c); }
  root.position.set(p.x, world.height(p.x, p.z), p.z);
  scene.add(root);
  world.addSolid(p.x, p.z, 1, 0, 1.5, 0.45);
  let left = null, halos;
  return { evening(on, dark) {
    if (on && !left) {
      const at = [...Object.values(SEATS).map(([x, z]) => z ? [x > 0.8 ? 0.85 : x, Math.sign(z) * 0.15] : [-1.2, 0]), [1.2, 0]], all = new THREE.Group();
      for (const [x, z] of at) { const c = candle(); c.position.set(x, TOP, z); all.add(c); } all.add(group(g => rod(g, 0.115, 0.014, 0xf4f1e6, -1.36, TOP + 0.007, 0, 0, 0, 18)));
      left = new THREE.Group(); left.add(all); halos = new THREE.Group(); for (const [x, z] of at) { const s = glow(0xffa848, 0.3); s.position.set(x, TOP + 0.15, z); halos.add(s); } left.add(halos); bakeFlat(all); root.add(left);
    }
    if (left) { left.visible = on; halos.visible = dark > 0.5; }
  } };
}
