// How the things Pinch Flats mends look (rules and words in pinchflats.js; longwayMesh.js makes this and gives it a frame): the tide post, the snow at one end of a bench,
// a ship's wheel, the lip of the ice and what it drips, the coconuts, and a bathing hut coming out of a glacier. Only in a game on the chapter. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { box, rod, group, words } from './repairMesh.js';
import { fixed, over, partOf } from './repairs.js';
import { seen, near, who } from './longway.js';
import { POST, LIP, HUT, HEAP } from './pinchflats.js';

const WHITE = 0xf2efe6, WOOD = 0xb08a57, DARK = 0x6a5038, BRASS = 0xd0a54a, BLUE = 0x4a86b8, SNOW = 0xeef4f8, ICE = 0x9fd4e4;
const icy = (geo, o = 0.62, c = ICE) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); return m; };

// A lump of ice or old snow: a box gone soft, its corners off and every face a little out.
export const crag = (w, h, d, color, seed = 1) => {
  const geo = new THREE.BoxGeometry(1, 1, 1, Math.max(3, Math.round(w * 2.2)), 3, 3).toNonIndexed(), p = geo.attributes.position, v = new THREE.Vector3(), jog = (x, y, z, k) => Math.sin(x * 91.7 + y * 47.3 + z * 63.1 + seed * 12.9 + k * 5) * 0.5;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const x = v.x, y = v.y, z = v.z, e = 1 - 0.32 * Math.max(0, Math.abs(y) * 2 - 0.4) * Math.max(0, Math.abs(z) * 2 - 0.4) - 0.2 * Math.max(0, Math.abs(x) * 2 - 0.7); p.setXYZ(i, x * w * (1 - 0.12 * Math.abs(y * z) * 4) + jog(x, y, z, 1) * 0.1, y * h * e + jog(x, y, z, 2) * h * 0.13, z * d * e + jog(x, y, z, 3) * d * 0.13); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, flatShading: true })); m.castShadow = m.receiveShadow = true; return m;
};
const lump3 = (g, w, h, d, color, x, y, z, ry = 0, seed = 1) => { const m = crag(w, h, d, color, seed); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
export const coconut = (r = 0.12) => group(g => {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshLambertMaterial({ color: 0x6b4a2e, flatShading: true })); m.scale.set(1, 1.08, 1); m.castShadow = true; g.add(m);
  for (const [x, y] of [[-0.3, 0.22], [0.3, 0.22], [0, -0.2]]) box(g, r * 0.24, r * 0.24, r * 0.1, 0x2c1d12, x * r, y * r, r * 0.94);
});
// The post: a white board on a tall leg, three words, and a brass pointer that is let up and down it by `set` (0 low, 1 high).
export function tidePost() {
  const root = new THREE.Group(), H = 1.75;
  root.add(group(g => { box(g, 0.2, 3.3, 0.2, WHITE, 0, 1.65, 0); box(g, 0.62, 2.1, 0.06, WHITE, 0.16, 2.2, 0.13); box(g, 0.3, 0.08, 0.3, BLUE, 0, 3.34, 0); for (let i = 0; i <= 10; i++) box(g, i % 5 ? 0.08 : 0.16, 0.02, 0.02, 0x2f4a63, -0.06, 1.3 + i * H / 10, 0.165); }));
  for (const [w, k] of [['LOW', 0], ['HALF', 0.5], ['HIGH', 1]]) { const m = words(w, 0.32, 0.17, '#f2efe6', '#2f4a63'); m.position.set(0.28, 1.3 + k * H, 0.165); root.add(m); }
  const hand = group(g => { box(g, 0.3, 0.05, 0.03, BRASS, -0.24, 0, 0.18); box(g, 0.07, 0.07, 0.03, BRASS, -0.07, 0, 0.18, 0, 0, Math.PI / 4); });
  root.add(hand);
  return { root, set(k) { hand.position.y = 1.3 + Math.max(0, Math.min(1, k)) * H; } };
}
// Eight spokes and a grip on every one; turned by its z.
export const shipWheel = (r = 0.46) => group(g => {
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 28), new THREE.MeshLambertMaterial({ color: 0x8a5a34 })); rim.castShadow = true; g.add(rim);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, m = rod(g, 0.017, r, 0xa06c40, Math.sin(a) * r / 2, Math.cos(a) * r / 2, 0); m.rotation.z = -a; const h = rod(g, 0.026, 0.17, i ? 0x8a5a34 : BRASS, Math.sin(a) * (r + 0.11), Math.cos(a) * (r + 0.11), 0); h.rotation.z = -a; }
  rod(g, 0.075, 0.09, BRASS, 0, 0, 0, Math.PI / 2, 0, 14);
});
export const binnacle = () => group(g => { box(g, 0.34, 1.0, 0.3, DARK, 0, 0.5, -0.26); rod(g, 0.05, 0.3, BRASS, 0, 1.05, -0.12, Math.PI / 2); box(g, 0.44, 0.06, 0.4, WOOD, 0, 1.03, -0.26); });
// The hut: stripes, a little roof, a door hung on its left; `open` 0 to 1.
export function bathingHut() {
  const root = new THREE.Group(), W = 1.7, D = 1.6, H = 2.1;
  root.add(group(g => {
    for (let i = 0; i < 8; i++) { const c = i % 2 ? WHITE : BLUE, w = W / 8; box(g, w, H, 0.05, c, -W / 2 + w * (i + 0.5), H / 2 + 0.15, -D / 2); for (const s of [-1, 1]) box(g, 0.05, H, D / 8, c, s * W / 2, H / 2 + 0.15, -D / 2 + D / 8 * (i + 0.5)); if (i < 2 || i > 5) box(g, w, H, 0.05, c, -W / 2 + w * (i + 0.5), H / 2 + 0.15, D / 2); }
    box(g, W, 0.1, D, WOOD, 0, 0.12, 0); box(g, W / 2, 0.3, 0.05, BLUE, 0, H + 0.02, D / 2); for (const z of [-1, 1]) for (const [w, y] of [[1.45, 0.24], [1.0, 0.4], [0.55, 0.56]]) box(g, w, 0.17, 0.05, WHITE, 0, H + y, z * D / 2);
    for (const s of [-1, 1]) box(g, W * 0.64, 0.06, D + 0.3, 0xd8584a, s * W * 0.27, H + 0.42, 0, 0, 0, -s * 0.6);
    for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, 0.14, 0.2, 0.14, DARK, x * 0.7, 0.05, z * 0.65);
    rod(g, 0.012, 0.12, BRASS, 0.5, 1.7, -D / 2 + 0.08, Math.PI / 2); box(g, 0.34, 0.12, 0.24, 0xf0c9a8, -0.5, 0.95, -D / 2 + 0.2); box(g, 0.5, 0.04, 0.34, WOOD, -0.5, 0.87, -D / 2 + 0.2);
  }));
  const door = new THREE.Group(); door.position.set(-W / 4, 0.15, D / 2); root.add(door);
  door.add(group(g => { for (let i = 0; i < 4; i++) box(g, W / 8, H - 0.2, 0.05, i % 2 ? WHITE : BLUE, W / 8 * (i + 0.5), H / 2 - 0.1, 0); rod(g, 0.035, 0.05, BRASS, W / 2 - 0.1, 1.0, 0.04, Math.PI / 2); }));
  return { root, open(k) { door.rotation.y = -k * 1.9; } };
}
const nut = () => { const g = coconut(0.13); return g; };

export function pinchFlats({ scene, state, show = {} }) {
  const at = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; };
  const mended = id => fixed(state, id), stepOf = id => partOf(state, id).step ?? 0, asked = id => !!state.side?.done?.includes(id);

  // The post, a little past where you stand to it, turned to whoever comes off the bridge; and towels, rolled along the rail, then not.
  const post = tidePost(), pq = POST(), py = Math.atan2(-45 - pq.x, 469 - pq.z) + 0.5; at(post.root, pq.x - Math.sin(py) * 1.1, pq.z - Math.cos(py) * 1.1, py);
  world.addSolid(post.root.position.x, post.root.position.z, 1, 0, 0.14, 0.14);
  const TOWELS = [0xd8584a, 0xf2c531, BLUE, 0x5fa88a, 0xe8a06a, 0xc9588a, WHITE];
  const rolled = group(g => { for (let i = 0; i < 7; i++) rod(g, 0.09, 0.46, TOWELS[i], i * 0.62 - 1.9, 0.12 + (i % 3 === 2 ? 0 : 0), 0, 0, Math.PI / 2 + (i % 2 ? 0.1 : -0.08), 10); });
  at(rolled, pq.x + 2.6, pq.z + 2.2, 0.5);
  const spread = group(g => { for (let i = 0; i < 7; i++) { const x = (i * 5.3) % 23 - 11, z = (i * 3.7) % 9, h = world.height(-16 + x, 478 + z); for (let k = 0; k < 4; k++) box(g, 0.24, 0.02, 1.8, k % 2 ? WHITE : TOWELS[i], x + (k - 1.5) * 0.24, h + 0.03, z, 0, 0); } });
  at(spread, -16, 478, 0, 0);

  // One end of the bench is in the snow. And a coconut's friend: a pair of elevens on a man with no feet.
  const b = seen('Snowline Bench'), bx = Math.cos(b.a), bz = -Math.sin(b.a), tilt = (x, z, r) => world.height(x, z) - r;
  at(group(g => { for (const [d, e, r, h] of [[1.5, 0.1, 1.5, 0.5], [2.7, -0.5, 1.9, 0.55], [2.3, 1.1, 1.3, 0.4], [0.8, -0.8, 0.8, 0.3]]) { const x = b.x + bx * d + Math.sin(b.a) * e, z = b.z + bz * d + Math.cos(b.a) * e, m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6, 0, 7, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: SNOW, flatShading: true })); m.scale.set(r, h, r); m.position.set(x, tilt(x, z, 0.08), z); m.receiveShadow = true; g.add(m); } }), 0, 0, 0, 0);
  const s = seen('The Snowman of Windward Key'), shoes = at(group(g => { for (const x of [-0.17, 0.17]) { box(g, 0.13, 0.1, 0.32, 0x3a5f8a, x, 0.06, 0); box(g, 0.14, 0.03, 0.34, WHITE, x, 0.02, 0); } }), s.x + Math.sin(s.a) * 0.3, s.z + Math.cos(s.a) * 0.3, s.a);

  // The wheel: on Zuri's wall, and then where it was always meant to be.
  const w = seen('The Wreck of the Tubby Ann'), sq = near('ship:helm', () => ({ x: w.x + 7, z: w.z + 6 }), 0, 10)(), helm = at(new THREE.Group(), sq.x, sq.z, Math.atan2(sq.x - w.x, sq.z - w.z) + Math.PI);
  helm.add(binnacle()); const wheel = shipWheel(); wheel.position.set(0, 1.05, 0.06); helm.add(wheel); world.addSolid(sq.x, sq.z, 1, 0, 0.25, 0.25);

  // The lip of the ice: a shelf of it over a pool, with icicles, and one place where it drips.
  const l = LIP(), ly = 0.5, g0 = at(new THREE.Group(), l.x + Math.sin(ly + Math.PI) * 2.3, l.z + Math.cos(ly + Math.PI) * 2.3, ly);
  g0.add(group(g => { lump3(g, 6.4, 1.5, 2.4, 0xb8dbe6, 0, 0.35, -1.5, 0.04, 1); lump3(g, 5.6, 0.95, 2.3, 0xe9f3f8, 0.2, 1.3, -1.15, -0.03, 2); lump3(g, 3.6, 0.8, 2.0, SNOW, -0.7, 1.75, -1.5, 0.12, 3); lump3(g, 2.1, 1.3, 1.7, 0xd5e9f1, 2.9, 0.35, -0.9, 0.5, 4); lump3(g, 1.9, 1.1, 1.6, 0xc9e3ec, -3.0, 0.25, -0.9, -0.5, 6); }));
  const teeth = group(g => { for (let i = 0; i < 13; i++) { const h = 0.16 + 0.3 * ((i * 7) % 5) / 5, m = new THREE.Mesh(new THREE.ConeGeometry(0.035 + h * 0.05, h, 6).rotateX(Math.PI), new THREE.MeshLambertMaterial({ color: 0xbfe6f2 })); m.position.set(-1.9 + i * 0.32, 0.98 - h / 2, -0.06 + 0.05 * (i % 3)); g.add(m); } }); g0.add(teeth);
  const pool = icy(new THREE.CylinderGeometry(0.62, 0.62, 0.03, 20), 0.85, 0x6fb4cc); pool.position.set(0, 0.05, 0.35); g0.add(pool);
  g0.add(group(g => { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; box(g, 0.2, 0.13, 0.16, i % 2 ? 0x8a9096 : 0x767c82, Math.sin(a) * 0.68, 0.05, 0.35 + Math.cos(a) * 0.68, 0, a, 0.1); } }));
  const stuck = nut(); stuck.position.set(0, 0.95, 0.06); g0.add(stuck);
  const drop = icy(new THREE.SphereGeometry(0.03, 8, 6), 0.95, 0xd4f1fa), ring = icy(new THREE.TorusGeometry(1, 0.03, 4, 26).rotateX(Math.PI / 2), 0.8, 0xe8f8fd); ring.position.set(0, 0.075, 0.35); g0.add(drop, ring);

  // Terry's collection, one for each that has turned up. One is always facing the hill.
  const hq = HEAP(), found = ['gauge', 'thaw', 'drip'].map((id, i) => { const g = nut(); at(g, hq.x + Math.sin(i * 2.1) * 0.2, hq.z + Math.cos(i * 2.1) * 0.2, [0.4, 1.1, 3.4][i], world.height(hq.x, hq.z) + 0.13); return [id, g]; });

  // The hut. In the ice you can only see that something in there has stripes.
  const hut = bathingHut(), h = HUT(), hy = 1.9; at(hut.root, h.x - Math.sin(hy) * 2.6, h.z - Math.cos(hy) * 2.6, hy); hut.root.rotation.z = 0.05;
  const lump = new THREE.Group(); lump.add(icy(new THREE.DodecahedronGeometry(2.0, 0).scale(1.05, 1.05, 1.0).translate(0, 0.95, 0), 0.72, 0xa8dcea)); lump.add(group(g => { lump3(g, 4.4, 0.9, 3.8, SNOW, 0, 0.05, 0, 0.3, 2); lump3(g, 2.2, 0.6, 2.2, SNOW, 0.2, 2.85, -0.2, 0.2, 3); })); at(lump, hut.root.position.x, hut.root.position.z, hy + 0.1);
  const melt = at(group(g => { let n = 0; for (const [x, z, r] of [[-1.75, -0.2, 1.1], [1.85, -0.5, 1.2], [0.2, -2.0, 1.5], [-1.5, -1.6, 1.0]]) lump3(g, r * 1.5, r, r * 1.2, x > 0 ? 0xcfe6ee : SNOW, x, r * 0.2, z, x, ++n); }), hut.root.position.x, hut.root.position.z, hy);
  const inside = group(g => { for (const s of [-1, 1]) { box(g, 0.05, 0.05, 1.2, WHITE, s * 0.27, 0.22, 0.05); box(g, 0.04, 0.9, 0.04, WOOD, s * 0.25, 0.65, -0.12, -0.5); box(g, 0.04, 0.8, 0.04, WOOD, s * 0.25, 0.5, 0.1, 0.8); } for (let i = 0; i < 6; i++) box(g, 0.46 / 6, 0.95, 0.02, i % 2 ? WHITE : 0xd8584a, -0.23 + 0.46 / 6 * (i + 0.5), 0.72, -0.05, -0.62); });
  inside.position.set(0.15, 0.1, -0.15); hut.root.add(inside);

  let open = 0, was = null, k = 1;
  return t => {
    const dt = Math.min(0.1, Math.max(0, t - (was ?? t))); was = t;
    const low = mended('gauge') ? 1 - (world.WATERS.find(q => q.tidal) ? (world.WATERS.find(q => q.tidal).high - world.WATERS.find(q => q.tidal).y) / world.TIDE : 0) : 1;
    k += (low - k) * Math.min(1, dt * 2); post.set(show.tide ?? k);
    rolled.visible = !mended('gauge'); spread.visible = mended('gauge') && low < 0.6 && show.towels !== false; shoes.visible = mended('gauge');
    helm.visible = show.helm !== false; wheel.visible = mended('tubby'); if (wheel.visible) wheel.rotation.z = Math.sin(t * 0.21) * 0.5 + Math.sin(t * 0.09) * 0.7;
    const drips = mended('drip') || stepOf('drip') >= 3; stuck.visible = !drips; drop.visible = ring.visible = drips && show.drip !== false; teeth.visible = show.drip !== false;
    if (drips) { const u = (t % 1.7) / 1.7, f = u * 3; drop.position.set(0, 0.86 - Math.min(1, f) ** 2 * 0.78, 0.35); drop.visible &&= f < 1; const r = Math.max(0, f - 1) / 2; ring.visible &&= r > 0; ring.scale.set(0.05 + r * 0.5, 1, 0.05 + r * 0.5); ring.material.opacity = 0.8 * (1 - r); }
    for (const [id, g] of found) g.visible = mended(id) || (id !== 'drip' ? stepOf(id) >= 3 : drips);
    const out = ['gauge', 'thaw', 'tubby', 'drip'].every(mended), told = over(state) || !!state.late?.fattire;
    lump.visible = !out; melt.visible = out; open += ((told ? 1 : 0) - open) * Math.min(1, dt * 1.4); hut.open(open); inside.visible = !told || open < 0.96;
  };
}
