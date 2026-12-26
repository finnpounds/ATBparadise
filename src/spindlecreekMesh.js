// How the things Spindle Creek's chapter mends look (rules and words in spindlecreek.js; longwayMesh.js makes this and gives it a frame): the flap in a fibreglass cow and the door under
// her, a kite in a windmill, a vat stirred by bicycle, seven crows and where they sit, and a great many hats. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { box, rod, group, glow } from './repairMesh.js';
import { fixed, over } from './repairs.js';
import { near, seen, who } from './longway.js';
import { VAT, HATS } from './spindlecreek.js';
import { buildBike, poseBike, fuse } from './bikeMesh.js';
import { PRESETS } from './catalogue.js';

const WOOD = 0xb08a57, POST = 0x6a5038, IRON = 0x2c3034, STEEL = 0xb4bcc0, CROW = 0x17181c, RED = 0xc8372d;

// A crow, looking down its own +z: wings(k) 0 folded, 1 out.
export function crow() {
  const g = new THREE.Group(), head = new THREE.Group(), W = [];
  g.add(group(b => { box(b, 0.11, 0.12, 0.26, CROW, 0, 0.13, 0, 0.35); box(b, 0.08, 0.025, 0.17, CROW, 0, 0.1, -0.19, 0.25); for (const s of [-1, 1]) rod(b, 0.007, 0.08, 0x3a3a3e, s * 0.03, 0.04, 0.02); }));
  head.add(group(b => { box(b, 0.085, 0.085, 0.1, CROW, 0, 0.02, 0.02); box(b, 0.028, 0.03, 0.09, 0x2c2d33, 0, 0.01, 0.105); for (const s of [-1, 1]) box(b, 0.006, 0.014, 0.014, 0xe8e4d8, s * 0.044, 0.035, 0.045); })); head.position.set(0, 0.2, 0.11); g.add(head);
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.add(group(b => { box(b, 0.3, 0.014, 0.17, CROW, s * 0.15, 0, -0.02); box(b, 0.16, 0.01, 0.12, CROW, s * 0.36, 0, -0.05); })); w.position.set(s * 0.05, 0.17, 0); g.add(w); W.push([w, s]); }
  return { g, head, wings(k, beat = 0) { for (const [w, s] of W) { w.rotation.set(k ? 0 : 0.35, s * (1 - k) * 1.45, s * (k ? 0.75 * beat : -0.9)); w.scale.setScalar(0.55 + 0.45 * k); } } };
}
// A red diamond with a tail, flat in its own x and y; its string goes from 0.
export const kite = (c = RED, d = 0xf4e8cc) => { const g = new THREE.Group(), side = (pts, col) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); q.computeVertexNormals(); const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide })); g.add(m); }; side([0, 0.5, 0, -0.36, 0.12, 0, 0, -0.55, 0], c); side([0, 0.5, 0, 0, -0.55, 0, 0.36, 0.12, 0], d); return g; };
export const cheeseVat = () => group(b => { rod(b, 0.72, 0.62, STEEL, 0, 0.75, 0, 0, 0, 20); rod(b, 0.76, 0.05, 0x8d979c, 0, 1.06, 0, 0, 0, 20); rod(b, 0.66, 0.02, 0xf4ecd0, 0, 1.09, 0, 0, 0, 20); for (const [x, z] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) rod(b, 0.04, 0.5, IRON, x, 0.24, z); for (let i = 0; i < 16; i++) box(b, 0.13, 0.07, 0.11, i % 3 ? 0xf6e3a0 : 0xfbefc4, Math.cos(i * 2.4) * 0.14 * Math.sqrt(i), 1.11, Math.sin(i * 2.4) * 0.14 * Math.sqrt(i), 0, i * 1.3, 0.2); });

export function spindleCreek({ scene, state, show = {} }) {
  const at = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; };
  const mended = id => fixed(state, id), asked = id => !!state.side?.done?.includes(id);

  // Bessie: a flap in her side, open till she's patched, and a little door in the block she stands on. The pies, once anybody knows when they're done.
  const B = seen('Bessie'), c = Math.cos(B.a), s = Math.sin(B.a), by = (a, b) => [B.x + c * a + s * b, B.z - s * a + c * b], y0 = Math.max(...[[-2, -1], [2, 1], [-2, 1], [2, -1]].map(([a, b]) => world.height(...by(a, b)))), cowAt = (g, a, up, b, turn = 0) => { const [x, z] = by(a, b); return at(g, x, z, B.a + turn, y0 + up); };
  const flap = cowAt(group(g => { box(g, 0.04, 0.6, 0.6, 0x17120f, 0, 0, 0); box(g, 0.5, 0.03, 0.62, 0xf2f0ea, 0.26, -0.3, 0, 0, 0, -0.5); box(g, 0.14, 0.3, 0.42, 0x7a4a2a, 0.06, -0.06, 0.02); for (let i = 0; i < 4; i++) box(g, 0.16, 0.02, 0.44, 0x4a2c18, 0.06, -0.17 + i * 0.075, 0.02); rod(g, 0.09, 0.05, 0xc9a24a, 0.08, 0.2, -0.05, 0, Math.PI / 2, 12); }), 1.03, 2.75, -0.35);
  const shut = cowAt(group(g => { box(g, 0.52, 0.42, 0.04, 0x3a4a44, 0, 0, 0); rod(g, 0.02, 0.05, 0xc9a24a, 0.17, 0, 0.03, Math.PI / 2); for (const q of [-1, 1]) box(g, 0.06, 0.05, 0.05, IRON, -0.24, q * 0.13, 0.01); }), 1.31, 0.3, 0.6, Math.PI / 2), open = cowAt(group(g => { box(g, 0.5, 0.4, 0.02, 0x15110f, 0, 0, 0); box(g, 0.04, 0.42, 0.5, 0x3a4a44, -0.27, 0, 0.25); }), 1.31, 0.3, 0.6, Math.PI / 2), low = glow(0xffc060, 0.5); low.position.set(0, 0, 0.12); open.add(low);
  const T = near('pietable', () => ({ x: B.x, z: B.z }), 5, 20)(), pies = at(group(g => { box(g, 1.7, 0.05, 0.7, WOOD, 0, 0.76, 0); for (const x of [-0.75, 0.75]) box(g, 0.06, 0.74, 0.6, POST, x, 0.37, 0); [0x7a2438, 0xc98a3a, 0x4b3a86, 0xb8442f].forEach((k, i) => { rod(g, 0.14, 0.05, 0xd9b27a, -0.6 + i * 0.4, 0.81, 0, 0, 0, 16); rod(g, 0.115, 0.02, k, -0.6 + i * 0.4, 0.835, 0, 0, 0, 16); }); }), T.x + 0.9, T.z, 0.3);
  const barn = glow(0xffc060, 1.1); { const [x, z] = by(2.2, 1.9); barn.position.set(x, y0 + 0.5, z); scene.add(barn); }

  // The Hegg Windmill: the kite and its string; the water, once the rod is let go.
  const H = seen('Hegg Windmill'), hy = world.height(H.x, H.z), mill = at(new THREE.Group(), H.x, H.z, H.a, hy), caught = new THREE.Group(), k0 = kite(); k0.position.set(0.55, 6.3, 0.75); k0.rotation.set(0.2, 0.5, 2.2); caught.add(k0, group(g => { for (let i = 0; i < 26; i++) { const y = 1.4 + i * 0.19, r = 0.86 * (1 - y / 8.4); box(g, r * 2.05, 0.014, 0.014, 0xf4e8cc, 0, y, (i % 2 ? 1 : -1) * r, 0, 0, 0.12); box(g, 0.014, 0.014, r * 2.05, 0xf4e8cc, (i % 2 ? 1 : -1) * r, y + 0.09, 0, 0.12); } for (let i = 0; i < 6; i++) box(g, 0.12, 0.06, 0.02, i % 2 ? RED : 0xf4e8cc, 0.6 + 0.08 * i, 5.7 - i * 0.28, 0.72, 0, 0, i); }));
  const flow = group(g => { rod(g, 0.045, 7, IRON, 0, 3.6, 0); rod(g, 0.045, 1.3, IRON, 0.75, 1.35, 0, 0, Math.PI / 2); }), pour = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.75, 8), new THREE.MeshLambertMaterial({ color: 0x9fc4d0, transparent: true, opacity: 0.8 })); pour.position.set(1.42, 1.0, 0); mill.add(caught, flow, pour);

  // Delmar's vat, his brother's bike that stirs it, and the arm that goes round.
  const V = VAT(), D = who('coonprairie'), va = Math.atan2(D.x - V.x, D.z - V.z), vx = V.x - Math.sin(va) * 1.7, vz = V.z - Math.cos(va) * 1.7, vat = at(cheeseVat(), vx, vz, va); world.addSolid(vx, vz, 1, 0, 0.75, 0.75, 1.1);
  const arm = group(g => { rod(g, 0.03, 0.75, IRON, 0, 1.4, 0); box(g, 1.1, 0.05, 0.05, 0x8d979c, 0, 1.2, 0); for (const x of [-0.45, 0, 0.45]) box(g, 0.05, 0.22, 0.03, WOOD, x, 1.1, 0); }); vat.add(arm);
  const ride = buildBike({ ...PRESETS['My Fuji Sundance'], paint: 'cream', cargo: 'none' }, { rider: false, lite: true }), rig = new THREE.Group(); poseBike(ride, { x: 0, y: 0, z: 0, heading: 0, pitch: 0, lean: 0, wheelie: 0, nose: 0, stand: 0, grounded: true, walking: false, skid: false, backing: false, drift: 0, table: 0, steer: 0, crank: 0, foot: -1, vx: 0, vz: 0 }, false, 0.02); rig.add(fuse(ride), group(g => { for (const q of [-1, 1]) { rod(g, 0.022, 0.62, IRON, q * 0.16, 0.22, -0.5, 0, q * 0.4); } box(g, 0.6, 0.05, 0.06, IRON, 0, 0.03, -0.5); box(g, 0.05, 0.05, 1.2, IRON, 0.3, 0.42, 0.1); })); rig.position.set(1.5, 0.05, 0.1); vat.add(rig);
  world.addSolid(vx + Math.cos(va) * 1.5, vz - Math.sin(va) * 1.5, Math.sin(va), Math.cos(va), 0.9, 0.3, 1.2);

  // The Corn Bishop: a fence with seven backs along it; and then where they'd rather be.
  const C = seen('The Corn Bishop'), ca = C.a, fx = C.x - Math.sin(ca) * 4.6, fz = C.z - Math.cos(ca) * 4.6, cy = world.height(C.x, C.z), rail = at(group(g => { for (const x of [-1.9, 0, 1.9]) box(g, 0.11, 1.2, 0.11, POST, x, 0.5, 0); for (const y of [0.55, 1.05]) box(g, 4.1, 0.09, 0.05, WOOD, 0, y, 0.06); }), fx, fz, ca); world.addSolid(fx, fz, Math.cos(ca), -Math.sin(ca), 2.05, 0.1, 1.2);
  const away = Array.from({ length: 7 }, (_, i) => { const k = crow(); k.wings(0); k.g.position.set(-1.65 + i * 0.55 + 0.05 * Math.sin(i * 3), 1.09, 0.06); k.g.rotation.y = Math.PI + 0.25 * Math.sin(i * 5); rail.add(k.g); return k; });
  const back = [[-0.75, 1.6], [-0.45, 1.6], [0.42, 1.6], [0.72, 1.6], [0.02, 2.17]].map(([x, y], i) => { const k = crow(); k.wings(0); at(k.g, C.x + Math.cos(ca) * x, C.z - Math.sin(ca) * x, ca + 0.3 * Math.sin(i * 4), cy + y); return k; }), collar = at(group(g => { rod(g, 0.13, 0.05, 0xf6f3ea, 0, 1.7, 0, 0, 0, 12); }), C.x, C.z, ca, cy), handle = at(group(g => { rod(g, 0.03, 0.5, WOOD, 0.24, 1.12, 0.12, 0, 0.15); for (let i = 0; i < 9; i++) rod(g, 0.008, 0.34, 0xd9c27a, 0.2 + 0.03 * i, 0.12, 0.2 - 0.05 * i, 0.3 * i, 1.2, 4); }), C.x, C.z, ca, cy);

  // The hats, where the wind stops.
  const G = HATS(), hats = new THREE.Group(); { const cols = [0xd9bf7a, 0x2c2d33, 0xc8372d, 0x3f6fb5, 0xe9c53a, 0x6a4a34, 0x3f7a4e, 0xf0ead8]; const cairn = seen('Bluff Top Cairn'), ga = Math.atan2(cairn.x - G.x, cairn.z - G.z) + Math.PI / 2, spots = [];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.62, b = 1.2 + r * 0.6, x = G.x + Math.sin(ga) * a + Math.cos(ga) * b, z = G.z + Math.cos(ga) * a - Math.sin(ga) * b; if (!world.blocked(x, z, 0.1) && world.nearestPath(x, z)[0] > 1.4) spots.push([x, z, r * 9 + i]); }
    hats.add(group(g => { for (const [x, z, n] of spots) { const k = 0.7 + 0.45 * n / 36, col = cols[n * 5 % 8], y = world.height(x, z) + 0.05; if (n % 3 === 1) { rod(g, 0.115 * k, 0.09, col, x, y + 0.05, z, 0, 0, 10); box(g, 0.13 * k, 0.015, 0.12 * k, col, x, y + 0.02, z + 0.14 * k); } else { rod(g, 0.2 * k, 0.016, col, x, y, z, 0, 0, 14); rod(g, 0.105 * k, 0.12 * k, col, x, y + 0.06 * k, z, 0, 0, 12); rod(g, 0.108 * k, 0.025, 0x3a2a20, x, y + 0.025, z, 0, 0, 12); } } })); scene.add(hats); }

  return (t, dark) => {
    flap.visible = !mended('moo'); pies.visible = !flap.visible; shut.visible = !over(state); open.visible = !shut.visible; low.material.opacity = 0.35 + 0.1 * Math.sin(t * 5); barn.visible = asked('porridge') && dark > 0.3; barn.material.opacity = dark * (0.8 + 0.08 * Math.sin(t * 6));
    caught.visible = !mended('gust'); pour.visible = !caught.visible; pour.scale.set(1, 1, 1).multiplyScalar(0.85 + 0.15 * Math.sin(t * 2.2)); hats.visible = mended('gust');
    if (mended('curds')) arm.rotation.y = t * 0.7;
    const home = mended('bishop') && show.crows !== false; rail.visible = show.fence !== false; collar.visible = mended('bishop'); handle.visible = !collar.visible; for (const k of away) k.g.visible = !mended('bishop') && show.crows !== false; for (const k of back) k.g.visible = home;
    (home ? back : away).forEach((k, i) => { const n = Math.floor(t * 0.4 + i * 0.37); k.head.rotation.set(0.12 * Math.sin(t * 0.9 + i), ((n * 7 + i * 3) % 5 - 2) * 0.3, ((n + i) % 3 - 1) * 0.15); });
  };
}
