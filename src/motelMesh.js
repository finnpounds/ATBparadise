// How the inns and motels look (motels.js puts them up; main.js draws their walls and roofs with every other building's): the
// doors and windows, a walkway roof on posts along a motel's front with chairs out by the doors, an inn's awning, the paved
// lot, the name over the door and a sign on a pole by the road. After dark the signs shine and most of the windows are lit.
// Static pieces are baked into one mesh a material for each place (partMesh.js bake). Looks only: only the building is solid.
import * as THREE from '../vendor/three.module.js';
import { bake, bakeFlat } from './partMesh.js';
import { roomsFor, hash } from './hygge.js';
import { townSpill } from './windowlight.js';

export function createMotelLooks({ scene, MOTELS, ground }) {
  const spills = [];                                        // the light its lit windows lay on the lot (windowlight.js)
  const mats = new Map(), mat = hex => mats.get(hex) ?? mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })).get(hex);
  const GLASS = new THREE.Color(0x3a4a55), rooms = new Map(), glows = [], glints = [];      // glows: the lit panes of each place, a mesh each, a lamp in every room (hygge.js)
  const signs = [];
  // A painted board: the name, and a line under it.
  const board = (w, h, name, under, back, ink, accent) => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = 512; c.height = Math.round(512 * h / w);
    g.fillStyle = back; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = accent; g.lineWidth = 8; g.strokeRect(9, 9, c.width - 18, c.height - 18);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const line = (text, y, size, fill, face) => { do g.font = `bold ${size}px ${face}`; while (g.measureText(text).width > 456 && (size -= 2) > 14); g.fillStyle = fill; g.fillText(text, 256, y); };
    line(name, c.height * (under ? 0.4 : 0.52), Math.round(c.height * 0.44), ink, 'Georgia, serif');
    if (under) line(under, c.height * 0.76, Math.round(c.height * 0.2), accent, 'system-ui, sans-serif');
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map });
    signs.push(m);
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  };
  for (const m of MOTELS) {
    // Its own frame: u along the front, v out from the wall, up from the level plot.
    const g = new THREE.Group(), front = m.d / 2, inn = m.kind === 'inn', trim = m.box.tiles, panes = [], lit = new THREE.Group();
    g.position.set(m.box.x, ground(m.box.x, m.box.z), m.box.z);
    g.rotation.y = Math.atan2(m.face[0], m.face[1]);
    const box = (w, h, d, hex, u, y, v) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof hex === 'number' ? mat(hex) : hex); o.position.set(u, y, front + v); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const door = (u, hex) => { box(1.16, 2.16, 0.05, 0xf4f1e8, u, 1.08, 0.02); box(1, 2.05, 0.05, hex, u, 1.03, 0.05); box(0.07, 0.07, 0.07, 0xd9b44a, u + 0.38, 1, 0.1); };
    const win = (u, y, w, h, on) => { box(w + 0.16, h + 0.16, 0.05, 0xf4f1e8, u, y, 0.02); if (!on) box(w, h, 0.05, 0x3a4a55, u, y, 0.05); else { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), new THREE.MeshLambertMaterial({ color: GLASS, flatShading: true })); o.position.set(u, y, front + 0.05); lit.add(o); rooms.set(o, { w, h, side: 0, seed: Math.floor(hash(m.box.x + u * 3.7, m.box.z + y * 5.3) * 250) }); } if (on) panes.push({ x: m.box.x + m.side[0] * u + m.face[0] * front, y: g.position.y + y, z: m.box.z + m.side[1] * u + m.face[1] * front, w, h, face: g.rotation.y }); box(0.05, h, 0.05, 0xf4f1e8, u, y, 0.07); };
    const sign = (o, u, y, v, turn = 0) => { o.position.set(u, y, front + v); o.rotation.y = turn; o.userData.keep = true; g.add(o); };
    box(m.w, 0.46, m.lot, inn ? 0x9a9184 : 0x56585a, 0, -0.17, m.lot / 2);   // the lot, going down a way: beside a road the ground may fall off a little before its edge
    if (inn) {
      door(0, trim);
      for (const u of [-4.4, -2.4, 2.4, 4.4]) win(u, 1.55, 1.1, 1.3, u !== 4.4);
      [-4.4, -2.2, 0, 2.2, 4.4].forEach((u, i) => { win(u, 4.3, 0.95, 1.2, i % 2 === 0); box(1.1, 0.2, 0.24, 0x7a4a2f, u, 3.56, 0.14); box(1, 0.16, 0.2, [0xc8415a, 0xe9b63c][i % 2], u, 3.72, 0.14); });   // window boxes
      box(2.6, 0.12, 1.4, trim, 0, 2.5, 0.7);                              // the awning
      for (const u of [-1.2, 1.2]) box(0.1, 2.5, 0.1, 0xf4f1e8, u, 1.25, 1.3);
      sign(board(4.4, 0.66, m.name, '', '#26332f', '#f7ecd2', '#d9b44a'), 0, 3.02, 0.09);
      for (const u of [-3.4, 3.4]) { box(1.5, 0.08, 0.4, 0x8b6d47, u, 0.45, 0.6); for (const s of [-0.6, 0.6]) box(0.08, 0.45, 0.36, 0x5a4630, u + s, 0.22, 0.6); }   // benches
    } else {
      const rooms = 5, step = (m.w - 1) / rooms;
      for (let i = 0; i < rooms; i++) {
        const u = -m.w / 2 + 1.6 + i * step;
        door(u, i ? trim : 0x9b2d2d);
        win(u + 1.35, 1.45, 1, 1, i !== 2);
        if (i) { box(0.5, 0.06, 0.5, 0xd9d3c4, u + 1.35, 0.44, 0.75); box(0.5, 0.5, 0.05, 0xd9d3c4, u + 1.35, 0.72, 0.52); for (const s of [-0.2, 0.2]) box(0.05, 0.44, 0.4, 0x8a8f94, u + 1.35 + s, 0.22, 0.75); }   // a chair out front
      }
      box(m.w, 0.1, 1.5, 0xb9b2a2, 0, 0.07, 0.75);                          // the walkway and its roof
      box(m.w + 0.4, 0.14, 1.8, trim, 0, 2.62, 0.85);
      for (let i = 0; i <= 5; i++) box(0.1, 2.55, 0.1, 0xf4f1e8, -m.w / 2 + 0.2 + i * (m.w - 0.4) / 5, 1.3, 1.6);
      sign(board(1.5, 0.34, 'OFFICE', '', '#f4f1e8', '#9b2d2d', '#9b2d2d'), m.office, 2.34, 0.09);
      for (let i = 0; i <= 5; i++) box(0.09, 0.01, 2.6, 0xe9e6dc, -m.w / 2 + 0.5 + i * (m.w - 1) / 5, 0.066, 3.2);   // parking lines
    }
    // The sign by the road, read from both ways along it.
    const pu = m.w / 2 - 0.5, pv = m.lot - 0.4, ph = inn ? 2.5 : 4.3, sw = inn ? 1.7 : 2.9, sh = inn ? 0.95 : 1.45;
    box(0.14, ph + (inn ? sh : 0), 0.14, 0x4b5058, pu, (ph + (inn ? sh : 0)) / 2, pv);
    box(0.12, sh + 0.12, sw + 0.12, trim, pu, ph + sh / 2, pv);
    for (const s of [1, -1]) sign(board(sw, sh, m.name, inn ? 'ROOMS · BIKES WELCOME' : 'VACANCY · HOT SHOWERS', inn ? '#26332f' : '#14323a', '#fff3d6', inn ? '#d9b44a' : '#ff6f61'), pu + s * 0.08, ph + sh / 2, pv, s * Math.PI / 2);
    if (inn) { box(0.12, 0.1, 0.12, 0x4b5058, 0.82, 0.12, 0.2); glints.push({ x: m.box.x + m.side[0] * 0.82 + m.face[0] * (front + 0.2), y: g.position.y + 0.23, z: m.box.z + m.side[1] * 0.82 + m.face[1] * (front + 0.2), r: 0.75, jar: true, pool: 1.7, ground: g.position.y + 0.06 }); }      // a candle by the door
    bake(g, true);
    const furnish = roomsFor(lit, rooms); bakeFlat(lit); furnish(); const pane = lit.children[0]; pane.castShadow = false; pane.material.emissive.set(0xffb55a); pane.material.emissiveIntensity = 0; glows.push(pane.material); g.add(lit);
    scene.add(g);
    spills.push(townSpill(m.box, g.position.y, panes));
  }
  // dark: 0 by day to 1 at night.
  function frame(dark) {
    const k = Math.min(1, Math.max(0, (dark - 0.25) / 0.35)) * 0.85; for (const m of glows) m.emissiveIntensity = k;      // with the town's (townMesh.js)
    for (const s of signs) s.color.setScalar(0.82 + 0.18 * dark);
  }
  return { frame, spills, glints };
}
