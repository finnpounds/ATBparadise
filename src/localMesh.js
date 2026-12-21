// How the locals' things look (locals.js, localbook.js): the hidden curios (a gnome, a disco ball, a television in the woods...)
// and the board a local shows their collection on, with the real parts on it as partMesh.js draws them. Looks only, nothing here is
// solid. Origins are on the ground; +z is the front. Everything stands still, so each is baked down to a mesh or a few.
import * as THREE from 'three';
import { partModel } from './itemMesh.js';
import { bakeFlat, still } from './partMesh.js';
import { PARTS } from './catalogue.js';
import { barShape } from './geometry.js';

const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, n = 10) => new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), cone = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n);

const CURIOS = {
  gnome(put) {
    put(cyl(0.17, 0.2, 0.34), 0x2f5d8a, 0, 0.29, 0);                                    // coat
    for (const s of [-1, 1]) { put(box(0.13, 0.1, 0.22), 0x3b2a1c, s * 0.09, 0.05, 0.04); put(cyl(0.05, 0.055, 0.26, 7), 0x2f5d8a, s * 0.12, 0.38, 0.13, [0, 0, s * 1.15]); }   // boots, arms crossed
    put(ball(0.13), 0xe8b48c, 0, 0.55, 0);
    put(cone(0.13, 0.3, 8), 0xf1eee6, 0, 0.45, 0.08, [Math.PI, 0, 0]);                  // beard
    put(ball(0.035, 6), 0xd98a70, 0, 0.56, 0.13);
    put(cone(0.16, 0.42, 10), 0xc8372d, 0, 0.82, -0.02, [-0.12, 0, 0]);
    for (const s of [-1, 1]) put(ball(0.09, 6), 0x5f7a45, s * 0.17, 0.02, 0.05, [0, 0, 0], [1, 0.5, 1]);   // moss
  },
  disco(put) {
    put(cyl(0.03, 0.04, 1.5, 7), 0x6b4a2f, 0, 0.75, 0);
    put(new THREE.IcosahedronGeometry(0.36, 3), 0xdfe7ee, 0, 1.8, 0);
    for (let i = 0; i < 40; i++) {                                                      // tiles that catch the light, in the colours of the night
      const y = 1 - (i + 0.5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.4;
      put(box(0.09, 0.09, 0.03), [0xffffff, 0xf9a8d4, 0x93c5fd, 0xfde68a][i % 4], Math.sin(a) * r * 0.355, 1.8 + y * 0.355, Math.cos(a) * r * 0.355, [-Math.asin(y), a, 0], [1, 1, 1], 'YXZ');
    }
  },
  flamingo(put) {
    put(cyl(0.014, 0.014, 0.75, 6), 0x55585c, 0, 0.37, 0);
    put(ball(0.2), 0xf472a6, 0, 0.88, -0.02, [0.25, 0, 0], [0.8, 0.8, 1.35]);
    put(cone(0.12, 0.26, 7), 0xec5f98, 0, 0.93, -0.32, [-1.9, 0, 0]);
    put(cyl(0.035, 0.05, 0.42, 7), 0xf472a6, 0, 1.15, 0.24, [0.25, 0, 0]);
    put(cyl(0.035, 0.035, 0.16, 7), 0xf472a6, 0, 1.37, 0.35, [1.2, 0, 0]);
    put(ball(0.07, 8), 0xf472a6, 0, 1.37, 0.42);
    put(cone(0.035, 0.15, 6), 0x26221f, 0, 1.31, 0.52, [2.3, 0, 0]);
  },
  duck(put) {
    put(ball(0.42, 12), 0xfacc15, 0, 0.33, 0, [0, 0, 0], [0.95, 0.78, 1.2]);
    put(cone(0.2, 0.34, 8), 0xfacc15, 0, 0.52, -0.5, [-0.9, 0, 0]);
    put(ball(0.27, 12), 0xfacc15, 0, 0.82, 0.24);
    put(box(0.2, 0.06, 0.2), 0xf97316, 0, 0.77, 0.54);
    for (const s of [-1, 1]) { put(ball(0.045, 7), 0x1c1c1e, s * 0.13, 0.9, 0.46); put(ball(0.2, 8), 0xeab308, s * 0.38, 0.38, -0.04, [0, 0, 0], [0.35, 0.7, 1.2]); }
  },
  tv(put) {
    put(box(0.85, 0.62, 0.5), 0x6b4a2f, 0, 0.62, 0);
    put(box(0.58, 0.46, 0.03), 0x9fb4b8, -0.09, 0.63, 0.25);
    put(box(0.5, 0.38, 0.02), 0x3b4a4e, -0.09, 0.63, 0.27);
    for (const y of [0.75, 0.6]) put(cyl(0.045, 0.045, 0.05, 8), 0xd6d3c8, 0.32, y, 0.27, [Math.PI / 2, 0, 0]);
    for (const [x, z] of [[-0.36, 0.18], [0.36, 0.18], [-0.36, -0.18], [0.36, -0.18]]) put(cyl(0.025, 0.018, 0.32, 6), 0x3b2a1c, x, 0.16, z);
    for (const s of [-1, 1]) put(cyl(0.008, 0.008, 0.6, 5), 0xb8bcc2, s * 0.14, 1.2, 0, [0, 0, -s * 0.5]);
    put(cyl(0.24, 0.14, 0.12, 9), 0x8a7349, 0.12, 0.98, -0.1);                          // the nest
  },
  trophy(put) {
    put(box(0.34, 0.16, 0.34), 0x3b2a1c, 0, 0.08, 0); put(box(0.2, 0.08, 0.01), 0xf1d27a, 0, 0.08, 0.175);
    put(cyl(0.04, 0.1, 0.2, 8), 0xd4a72c, 0, 0.26, 0);
    put(cyl(0.24, 0.07, 0.4, 12), 0xe0b43a, 0, 0.55, 0);
    put(cyl(0.21, 0.21, 0.01, 12), 0x4d7f94, 0, 0.752, 0);                              // rainwater
    for (const s of [-1, 1]) put(new THREE.TorusGeometry(0.13, 0.022, 6, 12), 0xd4a72c, s * 0.25, 0.58, 0);
    put(ball(0.07, 7), 0x5f9a45, 0.08, 0.79, 0.06, [0, 0, 0], [1, 0.7, 1.2]);           // and a frog
    for (const s of [-1, 1]) put(ball(0.022, 5), 0xf1eee6, 0.08 + s * 0.035, 0.84, 0.1);
  },
  moai(put) {
    const S = 0x8d8d86, D = 0x6f6f69;
    put(box(1, 0.5, 0.75), S, 0, 0.2, 0); put(box(0.82, 1.5, 0.7), S, 0, 1.15, 0, [-0.06, 0, 0]);
    put(box(0.92, 0.2, 0.34), S, 0, 1.55, 0.3); put(box(0.2, 0.62, 0.26), S, 0, 1.25, 0.42, [-0.12, 0, 0]);   // brow, nose
    for (const s of [-1, 1]) { put(box(0.2, 0.12, 0.05), D, s * 0.23, 1.38, 0.36); put(box(0.1, 0.7, 0.26), S, s * 0.45, 1.2, -0.02); }
    put(box(0.42, 0.06, 0.06), D, 0, 0.84, 0.4); put(box(0.6, 0.2, 0.24), S, 0, 0.66, 0.32);
  },
  boot(put) {
    const L = 0x7a4a26, D = 0x3b2a1c;
    put(box(0.52, 0.12, 1.35), D, 0, 0.06, 0.12); put(box(0.5, 0.1, 0.4), D, 0, 0.12, -0.36);
    put(box(0.48, 0.34, 1.1), L, 0, 0.29, 0.18); put(ball(0.27, 9), L, 0, 0.3, 0.66, [0, 0, 0], [0.92, 0.75, 0.8]);
    put(cyl(0.29, 0.26, 0.85, 10), L, 0, 0.85, -0.24); put(cyl(0.31, 0.31, 0.12, 10), 0x9a6a3c, 0, 1.26, -0.24); put(cyl(0.25, 0.25, 0.02, 10), 0x1c1410, 0, 1.325, -0.24);
    for (let i = 0; i < 5; i++) put(cyl(0.02, 0.02, 0.32, 5), 0xe6dcc4, 0, 0.5 + i * 0.15, 0.03 + (i ? 0 : 0.1), [0, 0, Math.PI / 2 + (i % 2 ? 0.25 : -0.25)]);
  },
  robot(put) {
    const T = 0x8a9096, R = 0x9a5a34;
    put(cyl(0.38, 0.38, 0.95, 12), R, 0, 1.12, 0); for (const y of [0.72, 1.12, 1.52]) put(cyl(0.395, 0.395, 0.05, 12), 0x5c4030, 0, y, 0);   // the boiler
    put(cyl(0.13, 0.13, 0.03, 12), 0xf1eee6, 0, 1.3, 0.385, [Math.PI / 2, 0, 0]); put(box(0.015, 0.1, 0.02), 0xc8372d, 0.02, 1.33, 0.41, [0, 0, -0.5]);
    put(box(0.46, 0.36, 0.4), T, 0, 1.84, 0); for (const s of [-1, 1]) {
      put(cyl(0.07, 0.07, 0.05, 10), 0xfde68a, s * 0.11, 1.88, 0.21, [Math.PI / 2, 0, 0]);
      put(cyl(0.08, 0.08, 0.62, 8), T, s * 0.18, 0.36, 0); put(box(0.22, 0.12, 0.36), 0x55585c, s * 0.18, 0.06, 0.05);
      put(cyl(0.06, 0.06, 0.6, 8), T, s * 0.5, 1.2, 0.05, [-0.2, 0, s * 0.25]); put(new THREE.TorusGeometry(0.08, 0.03, 5, 8, 4.6), 0x55585c, s * 0.57, 0.86, 0.12);
    }
    put(box(0.24, 0.03, 0.02), 0x1c1c1e, 0, 1.73, 0.205); put(cyl(0.012, 0.012, 0.26, 5), T, 0, 2.14, 0); put(ball(0.045, 7), 0xc8372d, 0, 2.29, 0);
  },
  rocket(put) {
    put(cyl(0.26, 0.32, 1.9, 12), 0xf1eee6, 0, 1.4, 0); put(cone(0.26, 0.6, 12), 0xc8372d, 0, 2.65, 0); put(cyl(0.325, 0.325, 0.12, 12), 0xc8372d, 0, 0.75, 0);
    put(cyl(0.12, 0.12, 0.04, 12), 0x5aa6c8, 0, 1.85, 0.265, [Math.PI / 2, 0, 0]); put(new THREE.TorusGeometry(0.13, 0.025, 6, 14), 0x8a9096, 0, 1.85, 0.27);
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; put(box(0.05, 0.75, 0.42), 0xc8372d, Math.sin(a) * 0.42, 0.42, Math.cos(a) * 0.42, [0, a, 0]); }
    put(cyl(0.2, 0.28, 0.3, 10), 0x3b3b40, 0, 0.36, 0);
  },
  armchair(put) {
    const C = 0x7c3a2e, D = 0x64291f;
    put(box(0.95, 0.3, 0.85), C, 0, 0.3, 0); put(box(0.68, 0.16, 0.66), D, 0, 0.5, 0.08); put(box(0.95, 0.85, 0.22), C, 0, 0.82, -0.36, [-0.14, 0, 0]);
    for (const s of [-1, 1]) { put(box(0.17, 0.42, 0.85), C, s * 0.43, 0.56, 0.02); put(cyl(0.1, 0.1, 0.85, 8), C, s * 0.43, 0.77, 0.02, [Math.PI / 2, 0, 0]); }
    for (const [x, z] of [[-0.38, 0.34], [0.38, 0.34], [-0.38, -0.34], [0.38, -0.34]]) put(box(0.07, 0.16, 0.07), 0x3b2a1c, x, 0.08, z);
    put(box(0.5, 0.03, 0.4), 0xc9a227, 0.1, 0.6, 0.12, [0, 0.3, 0]);                     // a blanket, folded
  },
  bowling(put) {
    put(ball(0.22, 14), 0x1e3a6b, -0.2, 0.2, 0.05); for (const [x, y] of [[-0.03, 0.05], [0.04, 0.05], [0, -0.03]]) put(cyl(0.022, 0.022, 0.03, 6), 0x0b1220, -0.2 + x, 0.33 + y, 0.21, [0.9, 0, 0]);
    put(cyl(0.05, 0.075, 0.18, 9), 0xf1eee6, 0.3, 0.09, -0.1); put(ball(0.095, 9), 0xf1eee6, 0.3, 0.2, -0.1); put(cyl(0.035, 0.07, 0.16, 9), 0xf1eee6, 0.3, 0.32, -0.1);
    put(cyl(0.04, 0.04, 0.03, 9), 0xc8372d, 0.3, 0.37, -0.1); put(ball(0.055, 8), 0xf1eee6, 0.3, 0.43, -0.1);
  },
};
export const CURIO_KINDS = Object.keys(CURIOS);
export function curioMesh(kind) {
  const g = new THREE.Group();
  CURIOS[kind]((geo, color, x, y, z, turn = [0, 0, 0], scale = [1, 1, 1], order = 'XYZ') => {
    const m = new THREE.Mesh(geo, flat(color));
    m.position.set(x, y, z); m.rotation.set(...turn, order); m.scale.set(...scale);
    g.add(m);
  });
  return bakeFlat(g);
}

// The board: a sheet of plywood on two posts under a little roof, the parts in two rows, each with its name under it, and the
// collection's name along the top. Small parts are shown up to three times life size, so a bell reads from the trail.
// A handlebar as it is, its real bends and loops (partModel's is a stand-in the size of a stump).
function barMesh(part) {
  const g = new THREE.Group(), { line, extra = [] } = barShape(part), metal = flat(part.color ?? 0xc3c7cc), V = s => p => new THREE.Vector3(s * p[0], p[1], p[2]);
  metal.flatShading = false;
  for (const s of [-1, 1]) for (const l of [line, ...extra])
    g.add(new THREE.Mesh(new THREE.TubeGeometry(l === line ? l.slice(1).reduce((c, p, i) => (c.add(new THREE.LineCurve3(V(s)(l[i]), V(s)(p))), c), new THREE.CurvePath()) : new THREE.CatmullRomCurve3(l.map(V(s))), 40, 0.012, 6), metal));
  return g;
}
const W = 2.3, H = 1.35, FOOT = 0.75;
export function boardMesh({ title, slot, ids }) {
  const g = new THREE.Group(), props = new THREE.Group();
  const put = (geo, color, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); m.rotation.x = rx; props.add(m); };
  for (const s of [-1, 1]) put(box(0.08, FOOT + H + 0.3, 0.08), 0x5b3a22, s * (W / 2 + 0.03), (FOOT + H + 0.3) / 2, -0.03);
  put(box(W, H, 0.03), 0xb98d56, 0, FOOT + H / 2, -0.02);
  put(box(W + 0.4, 0.03, 0.5), 0x4a3b2c, 0, FOOT + H + 0.3, 0.08, 0.28);
  g.add(bakeFlat(props));
  const parts = ids.map(id => PARTS[slot].find(p => p.id === id)), cols = Math.ceil(parts.length / 2), cw = (W - 0.1) / cols, rows = parts.length > cols ? 2 : 1, rh = (H - 0.24) / rows;
  const at = i => [(i % cols - (Math.min(cols, i < cols ? cols : parts.length - cols) - 1) / 2) * cw, FOOT + H - 0.24 - (Math.floor(i / cols) + 0.44) * rh];
  // The writing: one sheet of canvas over the board.
  const c = document.createElement('canvas'), K = 440;
  c.width = W * K; c.height = H * K;
  const t = c.getContext('2d');
  t.fillStyle = '#b98d56'; t.fillRect(0, 0, c.width, c.height);
  t.fillStyle = 'rgba(70, 40, 15, .16)'; for (let y = 0; y < c.height; y += 13) t.fillRect(0, y, c.width, 2);
  t.fillStyle = '#23342b'; t.fillRect(0, 0, c.width, 0.2 * K);
  t.textAlign = 'center'; t.fillStyle = '#f3e7c9'; t.font = `bold ${0.12 * K}px Georgia, serif`; t.fillText(title, c.width / 2, 0.143 * K, c.width - 40);
  parts.forEach((p, i) => {
    const [x, y] = at(i), px = (x + W / 2) * K, py = (FOOT + H - y + rh * 0.44) * K;
    t.fillStyle = '#f3efe2'; t.fillRect(px - cw * K * 0.46, py - 0.055 * K, cw * K * 0.92, 0.072 * K);
    t.fillStyle = '#26221f'; t.font = `600 ${0.044 * K}px sans-serif`; t.fillText(`${p.brand} ${p.name}`.replace(/ (cantilever|crankset|thumb shifters)$/, ''), px, py - 0.004 * K, cw * K * 0.88);
  });
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map }));
  face.position.set(0, FOOT + H / 2, 0); g.add(face);
  const hung = new THREE.Group(), b = new THREE.Box3(), size = new THREE.Vector3(), mid = new THREE.Vector3();
  parts.forEach((p, i) => {
    const m = slot === 'bars' ? barMesh(p) : partModel(slot, p), turn = new THREE.Group(), hold = new THREE.Group();
    turn.add(m); hold.add(turn);
    b.setFromObject(turn).getSize(size);
    // Hung flat: bars and saddles seen from above, a pair or a stem as it sits, the rest drive side out.
    if (slot === 'bars' || slot === 'saddle' || slot === 'pedals') turn.rotation.x = Math.PI / 2;
    else if (slot === 'cranks') turn.rotation.y = Math.PI / 2;
    b.setFromObject(hold).getSize(size); b.getCenter(mid);
    const k = slot === 'bars' ? cw * 0.86 / 0.86 : Math.min(3, cw * 0.86 / size.x, rh * 0.68 / size.y), [x, y] = at(i);
    hold.scale.setScalar(k);
    hold.position.set(x - mid.x * k, y - mid.y * k, 0.012 - b.min.z * k);
    hung.add(hold);
  });
  g.add(still(hung));
  g.traverse(o => { if (o.isMesh) o.castShadow = o !== face; });
  return g;
}
