// How the weekend's meets look (weekend.js has the rules): at the swap meet a blanket in front of each seller with their parts laid
// out on it and a free box by the board; at the bike show a card in front of each bike and the prize table; at a crew dig the crew's
// McLeods going and a cooler. Looks only: nothing here is solid. Each blanket is one baked mesh a material, made again when a part
// goes; nothing exists until you come near, and one thing is made a frame. meetups.js calls frame().
import * as THREE from '../vendor/three.module.js';
import { bake } from './partMesh.js';
import { buildItem } from './itemMesh.js';
import { PARTS } from './catalogue.js';

const RUGS = [0x9c3d3d, 0x3d5f8c, 0x4f7a4a, 0xb98a3a, 0x6b4a86, 0x3f7f7f];
export function createWeekendLooks({ scene, world }) {
  const ground = (x, z) => world.height(x, z), B = world.BAR, mats = new Map();
  const mat = hex => mats.get(hex) ?? mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })).get(hex);
  const box = (g, w, h, d, hex, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(hex)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const drop = g => { if (!g) return; scene.remove(g); g.traverse(o => { o.geometry?.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } }); };
  // A painted board, standing at the ground at g's origin, read from +z.
  function board(lines, w, h, up, back = '#f3ead2', ink = '#23342b') {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
    const x = c.getContext('2d');
    x.fillStyle = back; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = ink; x.lineWidth = 8; x.strokeRect(10, 10, c.width - 20, c.height - 20);
    x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
    lines.forEach((t, i) => { x.font = `${i ? '600' : 'bold'} ${Math.round(c.height / (lines.length + 1) * (i ? 0.62 : 0.85))}px Georgia, serif`; x.fillText(t, 256, c.height * (i + 1) / (lines.length + 1), 460); });
    const g = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }));
    face.position.set(0, up, 0.03); face.userData.own = true;
    box(g, w + 0.06, h + 0.06, 0.04, 0x6b4a2f, 0, up, 0);
    for (const s of [-1, 1]) box(g, 0.05, up, 0.05, 0x6b4a2f, s * w * 0.42, up / 2, -0.02);
    g.add(face);
    return g;
  }
  const at = (g, x, z, yaw) => { g.position.set(x, ground(x, z), z); g.rotation.y = yaw; scene.add(g); return g; };

  // A seller's blanket, 1.3 m in front of them, with what is left on it.
  function blanket(k, [x, z, facing], parts) {
    const g = new THREE.Group();
    box(g, 2.9, 0.025, 1.2, RUGS[k % RUGS.length], 0, 0.02, 0);
    for (const s of [-1, 1]) box(g, 0.12, 0.03, 1.2, 0xe9dcc0, s * 1.3, 0.022, 0);
    parts.forEach((o, i) => {
      const it = buildItem(o.slot, PARTS[o.slot].find(p => p.id === o.id));
      const stump = it.userData.stump;
      if (stump) it.remove(...stump);                  // on the blanket itself, not up on a stump
      it.position.set(-1.05 + (o.place ?? i) * 0.7, stump ? -0.285 : 0.03, 0); it.rotation.y = Math.PI + (i % 2 ? 0.3 : -0.2);
      g.add(it);
    });
    bake(g, true);
    return at(g, x + Math.sin(facing) * 1.35, z + Math.cos(facing) * 1.35, facing);
  }
  const rugs = [], fixed = [];
  let was = '', tools = null, cards = [], named = '';
  const clear = () => { rugs.forEach(r => drop(r?.g)); rugs.length = 0; fixed.forEach(drop); fixed.length = 0; cards.forEach(drop); cards = []; named = ''; drop(tools?.g); tools = null; };
  function sign(lines) { const [x, z] = B.at(6.3, 13.4); fixed.push(at(board(lines, 1.7, 1.1, 1.25), x, z, B.yaw)); }

  // McLeods: one a digger, in front of them, chopping.
  function crewKit(stands) {
    const g = new THREE.Group();
    const sticks = stands.map(([x, z, a]) => {
      const t = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 1.35, 6), mat(0xb98a55)); pole.position.y = 0.68; t.add(pole);
      box(t, 0.26, 0.2, 0.012, 0xc0392b, 0, 0.06, 0.05).rotation.x = -0.9;
      const px = x + Math.sin(a) * 0.55 + Math.cos(a) * 0.12, pz = z + Math.cos(a) * 0.55 - Math.sin(a) * 0.12;
      t.position.set(px, ground(px, pz), pz); t.rotation.order = 'YXZ'; t.rotation.y = a;
      bake(t); g.add(t); return t;
    });
    const [x, z, a] = stands[0], cx = x - Math.sin(a) * 1.2, cz = z - Math.cos(a) * 1.2, c = new THREE.Group();   // the cooler, behind the first of them
    box(c, 0.6, 0.34, 0.36, 0x2f6fb5, 0, 0.17, 0); box(c, 0.62, 0.07, 0.38, 0xf1f1ee, 0, 0.38, 0);
    c.position.set(cx, ground(cx, cz), cz); c.rotation.y = a; bake(c); g.add(c);
    scene.add(g);
    return { g, sticks };
  }
  // on: { id: 'swap' | 'show' | 'dig', stalls: [[stand, parts] | null], theme, cards: [[x, z, facing, name]], stands, digging } or null; from: where you are.
  return { frame(now, on, from) {
    const where = on?.id === 'dig' ? { x: on.stands[0][0], z: on.stands[0][1] } : on && B && { x: B.yard[0], z: B.yard[1] };
    const near = where && Math.hypot(where.x - from.x, where.z - from.z) < 130, key = near ? `${on.id}${on.n}` : '';
    if (key !== was) { clear(); was = key; if (!near) return; }
    if (!near) return;
    if (on.id === 'swap') {
      if (!fixed.length) return sign(['SWAP MEET', 'part for part', 'no caps, no fuss']);
      for (let k = 0; k < on.stalls.length; k++) {
        const s = on.stalls[k], sig = s ? s[1].map(o => o.id).join() + s[0][0] : '';
        if ((rugs[k]?.sig ?? '') === sig) continue;
        drop(rugs[k]?.g); rugs[k] = s && { sig, g: blanket(k, ...s) };
        return;                                      // one blanket a frame
      }
    }
    if (on.id === 'show') {
      if (!fixed.length) return sign(['BIKE SHOW', on.theme, 'three judges · all welcome']);
      if (fixed.length === 1) {
        const [tx, tz] = B.at(-6.6, 8.6), t = new THREE.Group();   // the prize table: a cloth and three rosettes
        box(t, 1.3, 0.72, 0.55, 0xf3ead2, 0, 0.36, 0);
        [0x2a5bc0, 0xc0392b, 0xe8c53a].forEach((c, i) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 14).rotateX(Math.PI / 2.6), mat(c)); r.position.set(-0.4 + i * 0.4, 0.82, 0.05); t.add(r); box(t, 0.05, 0.02, 0.16, c, -0.4 + i * 0.4, 0.735, 0.18); });
        bake(t); fixed.push(at(t, tx, tz, B.yaw + Math.PI / 2));
      }
      const sig = on.cards.map(c => c[3]).join();     // each bike's name on a card on the judges' side, once its rider is there
      if (sig !== named) { cards.forEach(drop); named = sig; cards = on.cards.map(([x, z, a, name]) => at(board([name], 0.62, 0.2, 0.3, '#ffffff', '#333333'), x - Math.sin(a) * 1.3, z - Math.cos(a) * 1.3, a + Math.PI)); }
    }
    if (on.id === 'dig') {
      tools ??= crewKit(on.stands);
      tools.sticks.forEach((t, i) => { const u = (now / 900 + i * 0.31) % 1; t.rotation.x = on.digging ? (u < 0.6 ? -0.9 * Math.sin(u / 0.6 * Math.PI) : 0) - 0.25 : -0.08; });
    }
  } };
}
