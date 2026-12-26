// How the things Braze Peak's chapter mends look (rules and words in brazepeak.js; longwayMesh.js makes this and gives it a frame): a jukebox, a ninth nail, a pump that gives orange and
// the hen beside it, a tank under a cinder cone, a bell in the steam with a white cow and a white bike standing about in it, a stick with some blue wool on it, and a very small door. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { box, rod, group, words, glow } from './repairMesh.js';
import { CHAPTER, fixed, over, partOf } from './repairs.js';
import { near, seen, who } from './longway.js';
import { PUMP, TANK, POST, WARM, BIKES } from './brazepeak.js';
import { buildBike, poseBike, fuse } from './bikeMesh.js';
import { PRESETS } from './catalogue.js';
import { cow } from './livestock.js';

const WOOD = 0xb08a57, POST_ = 0x6a5038, IRON = 0x2c3034, RUST = 0xc4602a, ORANGE = 0xd9742c, STONE = 0x86837b, PAPER = 0xf2ead4;

export function jukebox() {
  const g = group(b => {
    box(b, 0.86, 1.02, 0.5, 0x6b2f22, 0, 0.55, 0); box(b, 0.92, 0.08, 0.56, 0x3a2018, 0, 0.04, 0); box(b, 0.7, 0.26, 0.03, 0x2a1c16, 0, 0.36, 0.26); for (let i = 0; i < 6; i++) box(b, 0.035, 0.24, 0.02, 0xc9a24a, -0.25 + i * 0.1, 0.36, 0.28);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.48, 20, 1, false, -Math.PI / 2, Math.PI), new THREE.MeshLambertMaterial({ color: 0x6b2f22 })); top.rotation.x = Math.PI / 2; top.rotation.y = Math.PI; top.position.y = 1.06; top.scale.z = 1; b.add(top);
    box(b, 0.62, 0.09, 0.05, PAPER, 0, 0.62, 0.27); for (let i = 0; i < 10; i++) box(b, 0.036, 0.03, 0.03, i % 2 ? 0xc2321a : 0x25406b, -0.25 + i * 0.056, 0.7, 0.28);
    rod(b, 0.12, 0.012, 0x17171a, 0, 0.95, 0.2, 0.5, 0, 18); rod(b, 0.035, 0.014, 0xc2321a, 0, 0.955, 0.206, 0.5, 0, 12);
  });
  const lit = new THREE.Group(), m = c => new THREE.MeshBasicMaterial({ color: c });
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.96, 0.05), m(0xffb84a)); o.position.set(s * 0.4, 0.58, 0.26); lit.add(o); }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.032, 6, 24, Math.PI), m(0xff7a4a)); arch.position.set(0, 1.06, 0.25); lit.add(arch); const inner = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.02, 6, 24, Math.PI), m(0x7fe0c8)); inner.position.set(0, 1.06, 0.25); lit.add(inner);
  const halo = glow(0xffa050, 2.4); halo.position.set(0, 0.9, 0.5); lit.add(halo); g.add(lit);
  return { g, lit, halo };
}
export const hen = c => { const g = new THREE.Group(), head = new THREE.Group(); g.add(group(b => { box(b, 0.2, 0.2, 0.3, c, 0, 0.24, 0); box(b, 0.16, 0.16, 0.1, c, 0, 0.33, -0.17, 0.5); for (const s of [-1, 1]) { box(b, 0.03, 0.13, 0.2, c, s * 0.11, 0.25, -0.01); rod(b, 0.009, 0.16, 0xd9a43a, s * 0.05, 0.08, 0.02); } })); head.add(group(b => { box(b, 0.1, 0.18, 0.1, c, 0, 0.05, 0); box(b, 0.03, 0.07, 0.1, 0xc8372d, 0, 0.17, 0); box(b, 0.035, 0.03, 0.06, 0xe2b93b, 0, 0.07, 0.07); for (const s of [-1, 1]) box(b, 0.012, 0.018, 0.018, 0x17171a, s * 0.052, 0.1, 0.025); })); head.position.set(0, 0.34, 0.14); g.add(head); return { g, head }; };
export const bell = (c = 0x5f8a72) => group(b => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.27, 0.36, 18), new THREE.MeshLambertMaterial({ color: c })); s.position.y = -0.24; s.castShadow = true; b.add(s); rod(b, 0.285, 0.05, c, 0, -0.43, 0, 0, 0, 18); rod(b, 0.05, 0.08, IRON, 0, -0.03, 0); });

export function brazePeak({ scene, state, show = {} }) {
  const at = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; };
  const mended = id => fixed(state, id), stepOf = id => partOf(state, id).step ?? 0, asked = id => !!state.side?.done?.includes(id);

  // The Lounge: a jukebox at the corner of the bar, the little door in the back of it, and the lanterns once everything goes.
  const L = seen('The Lava Lounge'), c = Math.cos(L.a), s = Math.sin(L.a), by = (a, b) => [L.x + c * a + s * b, L.z - s * a + c * b], [jx, jz] = by(-2.75, 1.5), juke = jukebox();
  at(juke.g, jx, jz, L.a + 0.25); world.addSolid(jx, jz, 0.45, 0.45, 0.28, 1.5);
  const [dx, dz] = by(0.7, -1.32), hatch = at(new THREE.Group(), dx, dz, L.a + Math.PI, world.height(L.x, L.z)), shut = group(g => { box(g, 0.5, 0.62, 0.05, 0x7a4a2a, 0, 0.36, 0); rod(g, 0.022, 0.05, 0xc9a24a, 0.17, 0.36, 0.04, Math.PI / 2); }), open = group(g => { box(g, 0.5, 0.62, 0.03, 0x15110f, 0, 0.36, 0); box(g, 0.05, 0.62, 0.5, 0x7a4a2a, -0.27, 0.36, 0.24); });
  hatch.add(shut, open);
  const lamps = Array.from({ length: 6 }, (_, i) => { const g = glow(0xffc060, 0.9), [x, z] = by(-3 + i * 1.2, 3.3 + 0.3 * Math.sin(i * 2)); g.position.set(x, world.height(x, z) + 0.35, z); scene.add(g); return g; });

  // The ninth nail: by Ignacio's board, with him on it, and then without.
  const I = who('cauldron').board ?? { ...who('cauldron'), facing: 0 }, n = { x: I.x - Math.cos(I.facing) * 1.5, z: I.z + Math.sin(I.facing) * 1.5 }, nail = at(group(g => { box(g, 0.1, 1.5, 0.1, POST_, 0, 0.75, 0); box(g, 0.62, 0.4, 0.05, WOOD, 0, 1.4, 0.06); rod(g, 0.012, 0.09, 0xc9ccd0, 0, 1.5, 0.12, Math.PI / 2); }), n.x, n.z, I.facing);
  const him = group(g => { rod(g, 0.034, 0.24, 0xe4e8ea, 0, 1.4, 0.14, 0, Math.PI / 2, 12); for (const q of [-1, 1]) rod(g, 0.052, 0.07, 0xcfd6da, q * 0.13, 1.4, 0.14, 0, 0, 12); }), card = words('No. 9', 0.24, 0.09, '#f2ead4', '#33302a'), gone = words('No. 9: AT WORK', 0.46, 0.09, '#f2ead4', '#33302a'); for (const w of [card, gone]) w.position.set(0, 1.27, 0.092); nail.add(him, card, gone);

  // Red Cone's pump, and what comes out of it; and the hen.
  const P = PUMP(), K = who('redcone'), pa = Math.atan2(K.x - P.x, K.z - P.z) + 1.2, px = P.x + Math.sin(pa) * 1.3, pz = P.z + Math.cos(pa) * 1.3, pump = at(group(g => {
    box(g, 0.8, 0.14, 0.8, STONE, 0, 0.05, 0); rod(g, 0.09, 1.0, 0x2f5d46, 0, 0.6, 0, 0, 0, 12); rod(g, 0.12, 0.1, 0x2f5d46, 0, 1.1, 0, 0, 0, 12); rod(g, 0.035, 0.34, 0x2f5d46, 0, 0.84, 0.2, Math.PI / 2 + 0.25); box(g, 0.05, 0.05, 0.75, IRON, 0, 1.22, -0.3, 0.35);
    const pail = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.26, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0x9aa3a8, side: THREE.DoubleSide })); pail.position.set(0, 0.25, 0.42); g.add(pail); rod(g, 0.13, 0.01, 0x8a9398, 0, 0.13, 0.42, 0, 0, 16);
  }), px, pz, pa); world.addSolid(px, pz, 1, 0, 0.35, 1.1);
  const fill = col => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.14, 0.012, 16), new THREE.MeshLambertMaterial({ color: col })); m.position.set(0, 0.31, 0.42); pump.add(m); return m; }, orange = fill(ORANGE), star = group(g => { for (let i = 0; i < 5; i++) box(g, 0.022, 0.004, 0.1, 0xe2b93b, 0.035 * Math.sin(i * 1.257), 0, 0.035 * Math.cos(i * 1.257), 0, i * 1.257); }); star.position.set(0, 0.145, 0.42); pump.add(star);
  const hens = [hen(ORANGE), hen(0xf4f1e8)], h0 = near('henspot', () => ({ x: px, z: pz }), 1.8, 10)(); for (const h of hens) at(h.g, h0.x, h0.z, 0.6);

  // The tank under the cone: half buried, then dug out, with a hat drying on it.
  const T = TANK(), X = seen('Red Cone Cross'), ta = Math.atan2(X.x - T.x, X.z - T.z), tx = T.x + Math.sin(ta) * 1.9, tz = T.z + Math.cos(ta) * 1.9, tank = at(group(g => { box(g, 1.9, 1.0, 1.3, STONE, 0, 0.3, 0); box(g, 2.0, 0.09, 1.4, 0x6d6a63, 0, 0.82, 0); box(g, 0.5, 0.36, 0.04, IRON, 0, 0.42, 0.67); rod(g, 0.05, 1.4, IRON, 0.7, 0.2, 0.9, Math.PI / 2); }), tx, tz, ta + Math.PI);
  world.addSolid(tx, tz, 1, 0, 1.05, 0.85);
  const heap = group(g => { for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.16 * Math.sqrt(i) * 1.5; box(g, 0.42, 0.34, 0.42, [0x8c3b24, 0x6f2f20, RUST][i % 3], Math.cos(a) * r, 0.62 - r * 0.42, 0.62 + Math.sin(a) * r * 0.7, i, i * 1.7, i * 0.6); } }), hat = group(g => { rod(g, 0.2, 0.02, 0xc9a968, 0.45, 0.9, 0.2, 0.06, 0.05, 18); rod(g, 0.1, 0.12, 0xc9a968, 0.45, 0.96, 0.2, 0.06, 0.05, 14); rod(g, 0.104, 0.03, 0x25406b, 0.45, 0.92, 0.2, 0.06, 0.05, 14); }); tank.add(heap, hat);

  // Theo's loaf, wherever he put it.
  const W = WARM(), stick = at(group(g => { rod(g, 0.014, 0.8, POST_, 0, 0.4, 0, 0.06, 0.05); for (let i = 0; i < 4; i++) rod(g, 0.024, 0.02, 0x3a6fb0, 0.002 * i, 0.68 + i * 0.022, 0, 0.1 * i, 0.1, 8); for (let i = 0; i < 7; i++) box(g, 0.2, 0.1, 0.2, i % 2 ? 0x6f2f20 : 0x8c3b24, Math.cos(i * 0.9) * 0.3, 0.02, Math.sin(i * 0.9) * 0.3, 0, i); }), W.x, W.z);

  // The cove: the post and its bell, what stands about in there, and the steam, which thins once the bell goes.
  const B = POST(), S = seen('Steam Cove Spring'), ba = Math.atan2(S.x - B.x, S.z - B.z), bx = B.x + Math.sin(ba) * 1.2, bz = B.z + Math.cos(ba) * 1.2, post = at(group(g => { rod(g, 0.09, 2.7, POST_, 0, 1.35, 0); box(g, 0.09, 0.09, 0.9, POST_, 0, 2.6, 0.3); rod(g, 0.03, 0.75, POST_, 0, 2.36, 0.24, 0.8); }), bx, bz, ba + Math.PI), ding = bell(), moss = group(g => { for (let i = 0; i < 9; i++) box(g, 0.13, 0.1, 0.13, i % 2 ? 0x5f8f3a : 0x7aa84a, Math.cos(i * 2.1) * 0.1, -0.46 - (i % 3) * 0.05, Math.sin(i * 2.1) * 0.1, i, i, 0); });
  ding.position.set(0, 2.56, 0.6); ding.add(moss); post.add(ding); world.addSolid(bx, bz, 1, 0, 0.2, 2.7);
  const [b0, b1] = BIKES.map(f => f()), C = cow(['', 0xf6f5f0, 0xf6f5f0, 'plain'], 0.95, 5); at(C.g, b0.x + 1.1, b0.z + 0.7, 2.2);
  const lost = buildBike({ ...PRESETS['My Hardrock'], paint: 'cream', cargo: 'none' }, { rider: false, lite: true }), w1 = new THREE.Group(); poseBike(lost, { x: 0, y: 0, z: 0, heading: 0, pitch: 0, lean: -0.09, wheelie: 0, nose: 0, stand: 0, grounded: true, walking: false, skid: false, backing: false, drift: 0, table: 0, steer: 0, crank: 0, foot: -1, vx: 0, vz: 0 }, false, 0.02); w1.add(fuse(lost)); at(w1, b1.x + 0.8, b1.z + 0.5, 1.1);
  const steam = Array.from({ length: 12 }, (_, i) => { const p = glow(0xf2f5f6, 1), a = i * 2.4, r = 3 + 1.9 * Math.sqrt(i) * 1.3; p.material.blending = THREE.NormalBlending; p.userData = { x: S.x + Math.cos(a) * r, z: S.z + Math.sin(a) * r, i }; p.userData.y = world.height(p.userData.x, p.userData.z); scene.add(p); return p; });

  return (t, dark) => {
    const all = CHAPTER.orders.every(o => mended(o.id)), sung = mended('jukebox') || show.juke;
    juke.lit.visible = !!sung; juke.halo.material.opacity = (0.12 + 0.4 * dark) * (0.88 + 0.12 * Math.sin(t * 3.1)); shut.visible = !over(state); open.visible = !shut.visible;
    lamps.forEach((g, i) => { g.visible = all; g.material.opacity = (0.12 + 0.75 * dark) * (0.9 + 0.1 * Math.sin(t * 6 + i * 2)); });
    him.visible = card.visible = !mended('grip') && stepOf('grip') < 2; gone.visible = !him.visible;
    orange.visible = !mended('cinder'); star.visible = !orange.visible; hens[0].g.visible = orange.visible && show.hen !== false; hens[1].g.visible = !orange.visible && show.hen !== false;
    for (const h of hens) { const k = Math.sin(t * 0.9) > 0.55 ? 1 : 0; h.head.rotation.set(k * (0.9 + 0.35 * Math.sin(t * 9)), 0.5 * Math.sin(t * 0.63), 0); }
    heap.visible = !mended('cinder') && stepOf('cinder') < 2; hat.visible = !heap.visible; stick.visible = mended('cinder') && !asked('underground');
    moss.visible = !mended('bells'); ding.rotation.x = mended('bells') ? 0.07 * Math.sin(t * 1.3) : 0; w1.visible = !asked('inthewhite'); C.head.rotation.set(0.15 + 0.1 * Math.sin(t * 0.5), 0.4 * Math.sin(t * 0.21), 0);
    const thick = mended('bells') ? 0.3 : 0.62; steam.forEach(p => { const { x, y, z, i } = p.userData, k = (t * 0.045 + i / 12) % 1; p.visible = show.steam !== false && (i < 6 || !mended('bells')); p.position.set(x + Math.sin(t * 0.2 + i) * 0.8 + k * 1.2, y + 0.6 + k * 2.6, z + Math.cos(t * 0.17 + i) * 0.6); p.scale.setScalar(4.2 + k * 3); p.material.opacity = thick * Math.min(1, k * 5) * (1 - k) * (1 - 0.55 * dark); });
  };
}
