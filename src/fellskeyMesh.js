// How the things of Fells Island's chapter look (fellskey.js has the rules and the words; longwayMesh.js makes this, and gives it a frame): the card and the chair by the hives, how tall each
// of the two cairns is, the map at Post 28, the ferry going round and the ferry tied on, the locker under the fire tower, the library's boxes, the kettle on the sheep meadow.
// Only in a game on the chapter. Looks only. show.away: a scene has the ferry (fellskeyMoments.js draws its own); show.bare: a scene has the cairn on Melrose Ledge.
import * as THREE from 'three';
import * as world from './world.js';
import { box, rod, group, words, glow } from './repairMesh.js';
import { CHAPTER, fixed, partOf, smalls } from './repairs.js';
import { seen } from './longway.js';
import { BOLLARD, FERRY, BERTH, LOCKER, POST } from './fellskey.js';

const PI = Math.PI, WOOD = 0xb08a57, WOODY = 0x6a5038, IRON = 0x2c3034, WHITE = 0xf2efe6, ROPE = 0xd9c79a, STEEL = 0x7d8a86;

// Stones, all one mesh: [r, x, y, z] each.
export function stones(list, color = 0x9a9c96) {
  const pos = [];
  list.forEach(([r, x, y, z], i) => { const g = new THREE.IcosahedronGeometry(r, 0).toNonIndexed(); g.scale(1.15, 0.66, 1).rotateY(i * 2.1).rotateX((i % 3 - 1) * 0.12).translate(x, y, z); pos.push(...g.attributes.position.array); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, flatShading: true })); m.castShadow = m.receiveShadow = true; return m;
}
// A cairn round a middle, h tall, leaning `lean` meters by its top.
export const heap = (h, wide, lean = 0) => { const out = []; for (let y = 0.1, i = 0; y < h; i++) { const k = y / h, r = wide * (1 - k * 0.86), n = Math.max(1, Math.round(r * 9)), s = 0.13 + 0.15 * (1 - k); for (let j = 0; j < n; j++) { const a = j / n * PI * 2 + i * 0.8, d = n > 1 ? r : 0; out.push([s * (0.85 + 0.3 * ((i * 7 + j * 3) % 5) / 5), Math.cos(a) * d + lean * k * k, y, Math.sin(a) * d]); } y += s * 0.95; } return out; };

// The harbor ferry, floating at y = 0, her bow at +z.
export function ferry() {
  const root = new THREE.Group(), man = new THREE.Group(), arm = new THREE.Group(), lamps = [];
  root.add(group(g => {
    box(g, 3.2, 1.1, 7, WHITE, 0, 0.3, 0); box(g, 2.3, 1.05, 1.1, WHITE, 0, 0.32, 3.8); box(g, 3.26, 0.24, 7.04, 0x2f5d8a, 0, 0.56, 0); box(g, 2.36, 0.24, 1.14, 0x2f5d8a, 0, 0.58, 3.8); box(g, 3.0, 0.04, 6.8, 0xb98f5a, 0, 0.87, 0);
    for (const x of [-1, 1]) for (const z of [-1.95, 0.75]) box(g, 0.1, 1.6, 0.1, WHITE, x * 1.1, 1.65, z); for (const x of [-1, 1]) box(g, 0.06, 0.7, 2.7, 0xe8dcc0, x * 1.1, 1.2, -0.6); for (const z of [-1.95, 0.75]) box(g, 2.2, 0.7, 0.06, 0xe8dcc0, 0, 1.2, z); box(g, 2.7, 0.14, 3.3, 0xc0362c, 0, 2.5, -0.6); rod(g, 0.2, 0.8, 0x2f5d8a, 0, 2.95, -1.1, 0, 0, 14); rod(g, 0.21, 0.16, 0xd9ad55, 0, 3.2, -1.1, 0, 0, 14);
    for (const x of [-1, 1]) { box(g, 0.05, 0.05, 6.8, WHITE, x * 1.5, 1.75, 0); for (let i = 0; i < 6; i++) rod(g, 0.025, 0.9, WHITE, x * 1.5, 1.3, -3.3 + i * 1.32); } box(g, 1.5, 0.08, 0.4, WOOD, 0, 1.25, 1.7); for (const x of [-1, 1]) box(g, 0.08, 0.35, 0.36, WOOD, x * 0.6, 1.05, 1.7); rod(g, 0.07, 0.35, IRON, 0, 1.05, 3.6);
  }));
  for (const [x, y, z] of [[1.25, 2.4, 0.9], [-1.25, 2.4, 0.9], [1.25, 2.4, -2.1], [-1.25, 2.4, -2.1], [0, 2.2, -0.6]]) { const l = glow(0xffe0a0, 1.3); l.position.set(x, y, z); root.add(l); lamps.push(l); }
  man.add(group(g => { box(g, 0.4, 0.55, 0.24, 0x4a4f5a, 0, 0.32, 0); box(g, 0.23, 0.26, 0.22, 0xe0ac86, 0, 0.74, 0); rod(g, 0.2, 0.03, 0x6b5a48, 0, 0.88, 0, 0, 0, 16); rod(g, 0.13, 0.13, 0x6b5a48, 0, 0.95, 0, 0, 0, 16); for (const x of [-1, 1]) { box(g, 0.15, 0.14, 0.44, 0x3b3f48, x * 0.11, 0.05, 0.2); box(g, 0.14, 0.4, 0.14, 0x3b3f48, x * 0.11, -0.2, 0.4); } box(g, 0.4, 0.28, 0.2, 0x7a4a34, 0, 0.26, 0.26); box(g, 0.1, 0.4, 0.12, 0x4a4f5a, -0.25, 0.38, 0.06, 0, -0.5); }));
  arm.add(group(g => { box(g, 0.1, 0.36, 0.11, 0x4a4f5a, 0, 0.16, 0); box(g, 0.09, 0.12, 0.09, 0xe0ac86, 0, 0.4, 0); })); arm.position.set(0.25, 0.55, 0); man.add(arm); man.position.set(0, 1.3, 1.7); root.add(man);
  return { root, man, wave(t) { arm.rotation.z = -0.35 + 0.45 * Math.sin(t * 5); }, rest() { arm.rotation.z = PI * 0.93; }, lit(k) { for (const l of lamps) l.material.opacity = 0.25 + 0.65 * k; } };
}
// Walter P.'s map of the island: the old one has gone the color of tea.
export function chart(w = 0.8, h = 0.62, old = false) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 400;
  x.fillStyle = old ? '#cdb98c' : '#f4efdc'; x.fillRect(0, 0, 512, 400); x.strokeStyle = old ? '#8f7a52' : '#3c5a4a'; x.fillStyle = old ? '#b8ab7c' : '#cfe0b8'; x.lineWidth = 4;
  x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, r = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7); x.lineTo(256 + Math.cos(a) * 190 * r, 205 + Math.sin(a) * 140 * r); } x.fill(); x.stroke();
  x.fillStyle = old ? '#a9a27e' : '#8fc4d8'; for (const [a, b, r] of [[190, 170, 24], [215, 215, 30], [240, 265, 22]]) { x.beginPath(); x.ellipse(a, b, r * 0.7, r, 0.4, 0, 7); x.fill(); }
  x.setLineDash([9, 7]); x.lineWidth = 3; x.beginPath(); x.moveTo(110, 220); x.bezierCurveTo(200, old ? 210 : 120, 300, 300, 400, 160); x.stroke(); x.beginPath(); x.ellipse(330, 220, 60, 46, 0.3, 0, 7); x.stroke(); x.setLineDash([]);
  x.fillStyle = old ? '#6b5836' : '#22303a'; x.font = '700 26px Georgia, serif'; x.textAlign = 'center'; x.fillText('FELLS ISLAND', 256, 36); x.font = '600 17px Georgia, serif'; x.fillText('Tea shop', 320, 118); x.fillText('YOU ARE HERE', 390, 256); x.beginPath(); x.arc(390, 270, 6, 0, 7); x.fill(); if (old) x.fillText('Bear', 170, 110);
  x.font = '13px Georgia, serif'; x.fillText('any mistakes, tell W. P., Bear Hill', 256, 388);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }));
}
export const bollard = () => group(g => { rod(g, 0.2, 0.75, IRON, 0, 0.3, 0, 0, 0, 14); rod(g, 0.27, 0.12, IRON, 0, 0.7, 0, 0, 0, 14); });
// A rope from a to b, sagging by `sag`.
export function rope(a, b, sag = 0.5, r = 0.035) { const m = a.clone().lerp(b, 0.5); m.y -= sag; return new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 24, r, 6), new THREE.MeshLambertMaterial({ color: ROPE })); }

export const SEA = 8.5, ALONG = Math.atan2(18, -18);                          // the Sound's height, and which way the shore runs by the bollard

export function fellsKey({ scene, state, show = {} }) {
  const ground = (x, z) => world.height(x, z), at = (g, x, z, yaw = 0, y = ground(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; }, mended = id => fixed(state, id), asked = id => state.side?.done?.includes(id);

  // By the hives: a kitchen chair, a card on a nail; and thirty-eight years of news.
  const H = seen('Bellevue Farm Hives'), hs = Math.sin(H.a), hc = Math.cos(H.a), off = (a, b) => [H.x + hc * a + hs * b, H.z - hs * a + hc * b];
  at(group(g => { box(g, 0.42, 0.05, 0.42, 0x5f8fa8, 0, 0.45, 0); box(g, 0.42, 0.5, 0.05, 0x5f8fa8, 0, 0.76, 0.2); for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, 0.045, 0.45, 0.045, 0x4d7a92, x * 0.18, 0.22, z * 0.18); }), ...off(0.5, 1.7), H.a + 0.25);
  const card = at(group(g => { box(g, 0.07, 1.3, 0.07, WOODY, 0, 0.6, 0); box(g, 0.62, 0.8, 0.03, WHITE, 0, 1.15, 0.045); for (let i = 0; i < 6; i++) box(g, 0.34 + 0.06 * (i % 2), 0.018, 0.006, 0x8f938c, -0.04, 1.2 - i * 0.07, 0.063); }), ...off(-1.7, 0.7), H.a); { const w = words('TELL THE BEES', 0.56, 0.2, '#f2efe6', '#26343a'); w.position.set(0, 1.4, 0.064); card.add(w); }
  const news = at(group(g => { for (let i = 0; i < 9; i++) box(g, 0.4 - 0.01 * (i % 3), 0.045, 0.3, i % 2 ? 0xe6dfca : 0xd6cdb2, 0.01 * (i % 2), 0.03 + i * 0.046, 0, 0.05 * (i % 3 - 1)); box(g, 0.02, 0.43, 0.32, ROPE, 0, 0.215, 0); }), ...off(1.15, 1.6), H.a + 0.4);

  // Two cairns: the one that has been going down, and the one that has been going up. What stood there already is the middle of both.
  const M = seen('Melrose Ledge Cairn'), O = seen('Boojum Rock'), tall = at(stones(heap(2.35, 0.95)), M.x, M.z, 0.4), laps = at(stones(heap(2.9, 0.8, 0.45)), O.x, O.z, 1.1);
  const px = O.x + 1.7, pz = O.z + 0.6, tally = at(group(g => { box(g, 0.09, 1.5, 0.09, WOODY, 0, 0.7, 0); for (let i = 0; i < 24; i++) for (const s of [-1, 1]) box(g, 0.03, 0.035, 0.012, i % 2 ? 0x9aa0a4 : 0x5f666b, s * (0.06 + 0.02 * Math.sin(i * 0.13)), 1.34 - i * 0.042, 0.06); box(g, 0.14, 0.03, 0.014, 0x9aa0a4, 0, 1.36, 0.06); box(g, 0.05, 0.05, 0.02, 0xd9ad55, 0.06, 1.0, 0.07); }), px, pz, 0.8);

  // The map at Post 28, on a board of its own beside the post, facing whoever has come up to it.
  const P = seen('Fells Post 28'), near28 = POST(), pf = Math.atan2(near28.x - P.x, near28.z - P.z), mx = P.x + Math.cos(pf) * 0.85, mz = P.z - Math.sin(pf) * 0.85, board = at(group(g => { for (const x of [-1, 1]) box(g, 0.07, 1.6, 0.07, WOODY, x * 0.46, 0.7, 0); box(g, 1.0, 0.78, 0.04, WOOD, 0, 1.25, 0.02); box(g, 1.12, 0.05, 0.2, WOODY, 0, 1.68, 0.06); }), mx, mz, pf);
  const old = chart(0.86, 0.66, true), fresh = chart(0.86, 0.66); for (const m of [old, fresh]) { m.position.set(0, 1.25, 0.045); board.add(m); } world.addSolid(mx, mz, Math.cos(pf), -Math.sin(pf), 0.5, 0.1);

  // The bollard, its rope, and the ferry: going round, or tied on.
  const by = ground(BOLLARD.x, BOLLARD.z), boat = ferry(); at(bollard(), BOLLARD.x, BOLLARD.z); world.addSolid(BOLLARD.x, BOLLARD.z, 1, 0, 0.25, 0.25); scene.add(boat.root);
  const top = new THREE.Vector3(BOLLARD.x, by + 0.55, BOLLARD.z), out = [], slack = new THREE.Group(), fast = new THREE.Group(); for (let i = 0; i <= 12; i++) { const k = i / 12, x = BOLLARD.x - 7 * k, z = BOLLARD.z - 5 * k + Math.sin(k * 8) * 0.6; out.push(new THREE.Vector3(x, i ? Math.max(ground(x, z), SEA - 0.05) + 0.05 : top.y, z)); }
  slack.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(out), 48, 0.035, 6), new THREE.MeshLambertMaterial({ color: ROPE })));
  const bow = new THREE.Vector3(BERTH.x + Math.sin(ALONG) * 3.6, SEA + 1.25, BERTH.z + Math.cos(ALONG) * 3.6), stern = new THREE.Vector3(BERTH.x - Math.sin(ALONG) * 3.2, SEA + 1.0, BERTH.z - Math.cos(ALONG) * 3.2); fast.add(rope(top, bow, 0.7), rope(top, stern, 0.7)); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.034, 6, 18).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: ROPE })); r.position.set(BOLLARD.x, by + 0.42 + i * 0.05, BOLLARD.z); fast.add(r); } scene.add(slack, fast);

  // The locker under the tower, and Walter's sandwiches, on it.
  const L = LOCKER(), ly = ground(L.x, L.z), cab = at(group(g => { box(g, 0.7, 1.15, 0.03, STEEL, 0, 0.62, -0.27); for (const s of [-1, 1]) box(g, 0.03, 1.15, 0.56, STEEL, s * 0.35, 0.62, 0); box(g, 0.74, 0.04, 0.6, STEEL, 0, 1.2, 0); box(g, 0.7, 0.04, 0.56, STEEL, 0, 0.06, 0); box(g, 0.66, 1.1, 0.01, 0x1a1d1e, 0, 0.62, -0.24); box(g, 0.26, 0.09, 0.18, 0xe9e2cf, 0.05, 1.27, 0.02, 0.3); }), L.x, L.z, L.stand[2], ly); world.addSolid(L.x, L.z, Math.cos(L.stand[2]), -Math.sin(L.stand[2]), 0.38, 0.3);
  const hinge = new THREE.Group(); hinge.position.set(-0.35, 0.62, 0.28); hinge.add(group(g => { box(g, 0.7, 1.12, 0.03, 0x8b9894, 0.35, 0, 0); for (let i = 0; i < 4; i++) box(g, 0.34, 0.018, 0.01, 0x55605c, 0.35, 0.4 - i * 0.06, 0.018); box(g, 0.03, 0.12, 0.04, IRON, 0.63, 0, 0.03); })); cab.add(hinge); { const w = words('SIT. WAIT. COUNT.', 0.44, 0.2, '#f2efe6', '#26343a'); w.position.set(0, 0.75, -0.225); cab.add(w); }

  // The library's: a drawer of cards on legs, and Dorothea's board.
  const book = smalls().find(q => q.id === 'bearbook')?.at; if (book) at(group(g => { box(g, 0.8, 0.5, 0.4, 0x8a5a38, 0, 0.9, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, 0.05, 0.66, 0.05, WOODY, x * 0.36, 0.33, z * 0.16); for (let i = 0; i < 12; i++) { const x = (i % 4 - 1.5) * 0.19, y = 0.74 + Math.floor(i / 4) * 0.16; box(g, 0.17, 0.13, 0.02, 0xb07c4c, x, y, 0.2); box(g, 0.07, 0.035, 0.01, WHITE, x, y + 0.02, 0.214); } }), book.x, book.z, book.yaw ?? 0);
  const D = CHAPTER.cast.find(c => c.id === 'dorothea').home(); at(group(g => { for (const s of [-1, 1]) box(g, 0.05, 1.5, 0.05, WOODY, s * 0.42 + 1.3, 0.75, -0.5); box(g, 0.95, 0.7, 0.05, 0x3a2f4a, 1.3, 1.2, -0.46); for (let i = 0; i < 4; i++) box(g, 0.3, 0.13, 0.012, WHITE, 1.1 + 0.4 * (i % 2), 1.33 - 0.24 * Math.floor(i / 2), -0.43, 0); }), D.x, D.z, D.stand[2]);

  // The tea shop.
  const T = seen('Sheepfold Picnic Tables'), tea = at(group(g => { rod(g, 0.1, 0.13, 0xb8372b, 0, 0.09, 0, 0, 0, 14); rod(g, 0.06, 0.03, 0xb8372b, 0, 0.17, 0, 0, 0, 12); rod(g, 0.012, 0.1, IRON, 0.12, 0.12, 0, 0, -0.8); for (const x of [-0.25, -0.38]) rod(g, 0.04, 0.08, WHITE, x, 0.06, 0.05, 0, 0, 12); box(g, 0.3, 0.2, 0.012, WHITE, 0.38, 0.11, 0.05); }), T.x, T.z, T.a, ground(T.x, T.z) + 0.76); { const w = words('TEA', 0.28, 0.17, '#f2efe6', '#26343a'); w.position.set(0.38, 0.11, 0.058); tea.add(w); }

  return (t, dark) => {
    news.visible = mended('bees'); tally.visible = mended('cairn') || !!partOf(state, 'cairn').chain; laps.visible = !tally.visible; tall.visible = mended('cairn') && !show.bare;
    old.visible = !mended('maps'); fresh.visible = !old.visible; tea.visible = !!asked('teashop'); hinge.rotation.y = state.late?.fellsisland ? -1.8 : 0;
    const tied = mended('mooring'), R = boat.root; R.visible = !show.away; fast.visible = tied && !show.away; slack.visible = !tied && !show.away;
    if (tied) { R.position.set(BERTH.x, SEA + 0.04 * Math.sin(t * 0.8), BERTH.z); R.rotation.set(0, ALONG, 0.012 * Math.sin(t * 0.9), 'YXZ'); boat.man.visible = false; }
    else { const a = t * 0.06; R.position.set(FERRY.x + Math.cos(a) * FERRY.r, SEA + 0.05 * Math.sin(t * 0.8), FERRY.z + Math.sin(a) * FERRY.r); R.rotation.set(0, -a, 0.03 * Math.sin(t * 0.9), 'YXZ'); boat.man.visible = true; if (Math.sin(t * 0.4) > 0) boat.wave(t); else boat.rest(); }
    boat.lit(Math.max(dark, tied ? 0 : 0.35));
  };
}
