// The footpaths (hikes.js), drawn: log and stone steps set into the slope, timber stairs with their landings, posts and rails, boardwalks, the deck a walk leads to with its
// bench and register, slides, and a signpost where each one leaves a trail. The trodden earth is the ground's own (groundlook.js). Each is two or three meshes, made when you
// first come near, one a frame at the most, and hidden again far off: the steps and small things sooner than the stairs.
import * as THREE from 'three';
import { HIKES, HALF_TREAD, LANDING, RAIL, RISER, DECK, CHUTE } from './hikes.js';
import { buildSights } from './sightMesh.js';
import * as US from './units.js';

const NEAR = 130, FAR = 420;
const WOOD = [0x9b7a50, 0xa88558, 0x8e6f48, 0xb08f63], POST = 0x6d5134, LOG = [0x7a5a3a, 0x86643f, 0x6e5033], STONE = [0x908d84, 0x9c988c, 0x84817a, 0xa7a396], STEEL = 0xb9c1c7, BRIM = 0xc8452f, PAPER = 0xf1ead8;
const rough = (n, k = 0) => { const s = Math.sin(n * 91.7 + k * 13.3) * 4375.5; return s - Math.floor(s); };

// Boxes gathered into one mesh, coloured by face. Each has its middle at (x, y, z), turned `yaw`, tipped `tip` along the way it faces and `roll` across it.
function gather() {
  const P = [], C = [], one = new THREE.BoxGeometry(1, 1, 1).toNonIndexed().attributes.position, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), at = new THREE.Vector3(), size = new THREE.Vector3(), col = new THREE.Color();
  const box = (x, y, z, w, h, d, hex, yaw = 0, tip = 0, roll = 0) => { m.compose(at.set(x, y, z), q.setFromEuler(e.set(tip, yaw, roll, 'YXZ')), size.set(w, h, d)); col.set(hex); for (let i = 0; i < 36; i++) { v.fromBufferAttribute(one, i).applyMatrix4(m); P.push(v.x, v.y, v.z); C.push(col.r, col.g, col.b); } };
  // A bar from one point to another.
  const bar = (a, b, w, h, hex) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dz); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, h, Math.hypot(l, dy), hex, Math.atan2(dx, dz), -Math.atan2(dy, l)); };
  return { box, bar, get empty() { return !P.length; }, mesh(mat, shadow) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, mat); o.castShadow = shadow; o.receiveShadow = true; return o; } };
}

// Steps set into the ground, one for every RISER climbed: logs in the woods, slabs on bare hills.
function steps(B, h, part, bare, world) {
  let last = null, d = 0; const stone = world.surfaceAt(h.pts[part.a][0] + 3, h.pts[part.a][1] + 3) === 'rock' || rough(Math.round(h.pts[0][0]), 3) < 0.4;
  for (let i = part.a; i < part.b; i++) {
    const [ax, az] = h.pts[i], [bx, bz] = h.pts[i + 1], l = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az), up = Math.sign(h.pts[i + 1][2] - h.pts[i][2]) || 1;
    for (let k = 0; k < l; k += 0.12) {
      const x = ax + (bx - ax) * k / l, z = az + (bz - az) * k / l, y = bare(x, z); d += 0.12; if (last === null) last = y;
      if (Math.abs(y - last) < RISER || d < 0.3) continue; last = y;
      const [away, path, at] = world.nearestPath(x, z); if (away < world.halfAt(path, at) + 0.7 || world.surfaceAt(x, z) === 'road') continue;      // none on the trail it leaves, nor on a road over it
      const n = Math.round(x * 7 + z * 13), cx = Math.cos(yaw) * 0.6, cz = -Math.sin(yaw) * 0.6, lie = Math.atan2(bare(x + cx, z + cz) - bare(x - cx, z - cz), 1.2), turn = yaw + (rough(n) - 0.5) * 0.14;
      if (stone) B.box(x, y + 0.01, z, HALF_TREAD * 2 + 0.25 + rough(n, 1) * 0.3, 0.2, 0.36 + rough(n, 2) * 0.12, STONE[Math.floor(rough(n, 4) * 4)], turn, 0, lie * 0.8 + (rough(n, 5) - 0.5) * 0.05);
      else { B.box(x - Math.sin(yaw) * 0.1 * up, y + 0.01, z - Math.cos(yaw) * 0.1 * up, HALF_TREAD * 2 + 0.3 + rough(n, 1) * 0.25, 0.17, 0.17, LOG[Math.floor(rough(n, 4) * 3)], turn, 0, lie * 0.9); }
      d = 0;
    }
  }
}
// A timber stair or a boardwalk, from its floors, which are what you stand on.
function timber(B, f, bare) {
  const side = [f.c, -f.s];
  if (f.r) {                                                     // a landing: eight-sided, boards across it, a post under each corner, a rail but where the flights come in
    const w = LANDING * 0.92, n = 6, face = Math.atan2(f.s, f.c); for (let i = 0; i < n; i++) { const v = -LANDING + LANDING * 2 * (i + 0.5) / n, half = Math.min(LANDING, Math.sqrt(Math.max(0.15, (LANDING + 0.12) ** 2 - v * v))); B.box(f.x + f.s * v, f.y - 0.04, f.z + f.c * v, half * 2, 0.08, LANDING * 2 / n - 0.03, WOOD[Math.floor(rough(Math.round(f.x) + i) * 4)], face); }
    const P = Array.from({ length: 8 }, (_, i) => { const a = face + (i + 0.5) * Math.PI / 4; return [f.x + Math.sin(a) * w, f.z + Math.cos(a) * w]; }), shut = (x, z) => !f.open.some(([ox, oz]) => { const dx = x - f.x, dz = z - f.z; return dx * ox + dz * oz > 0 && Math.abs(dx * oz - dz * ox) < 0.92; });
    P.forEach(([x, z], i) => { const lo = bare(x, z) - 0.3, top = f.rail && shut(x, z) ? f.y + RAIL : f.y - 0.05; if (i % 2 || top > f.y) B.box(x, (lo + top) / 2, z, 0.1, top - lo, 0.1, POST); const q = P[(i + 1) % 8]; if (f.rail && shut((x + q[0]) / 2, (z + q[1]) / 2) && shut(x, z) && shut(q[0], q[1])) for (const u of [RAIL, RAIL * 0.52]) B.bar([x, f.y + u, z], [q[0], f.y + u, q[1]], 0.07, 0.06, POST); });
    return;
  }
  const L = f.hd * 2, rise = Math.abs(f.fall) * L, yaw = Math.atan2(f.s, f.c), at = (v, u = 0) => [f.x + f.s * v + side[0] * u, f.z + f.c * v + side[1] * u], top = v => f.y - f.fall * v, hw = f.hw;
  if (Math.abs(f.fall) > 0.22) { const n = Math.max(1, Math.round(rise / RISER)); for (let i = 0; i < n; i++) { const v = -f.hd + L * (i + 0.5) / n, [x, z] = at(v); B.box(x, top(v) - 0.02, z, hw * 2 - 0.1, 0.06, Math.max(0.26, L / n * 0.96), WOOD[Math.floor(rough(Math.round(f.x) + i, 1) * 4)], yaw); } }
  else { const n = Math.max(1, Math.round(L / 0.24)); for (let i = 0; i < n; i++) { const v = -f.hd + L * (i + 0.5) / n, [x, z] = at(v); B.box(x, top(v) - 0.035, z, hw * 2 + (rough(i, 2) - 0.5) * 0.08, 0.07, L / n - 0.025, WOOD[Math.floor(rough(Math.round(f.x) + i, 1) * 4)], yaw, Math.atan(f.fall)); } }
  const posts = Math.max(1, Math.round(L / 2));
  for (const s of [-1, 1]) {
    const [ax, az] = at(-f.hd, s * (hw - 0.04)), [bx, bz] = at(f.hd, s * (hw - 0.04)), y0 = top(-f.hd), y1 = top(f.hd); B.bar([ax, y0 - 0.16, az], [bx, y1 - 0.16, bz], 0.08, 0.24, POST);
    for (let i = 0; i <= posts; i++) { const v = -f.hd + 0.1 + (L - 0.2) * i / posts, [x, z] = at(v, s * (hw - 0.04)), lo = bare(x, z) - 0.3, hi = f.rail ? top(v) + RAIL : top(v) - 0.1; if (hi > lo + 0.2) B.box(x, (lo + hi) / 2, z, 0.1, hi - lo, 0.1, POST); }
    if (f.rail) for (const u of [RAIL, RAIL * 0.52]) B.bar([ax, y0 + u, az], [bx, y1 + u, bz], 0.07, 0.06, u === RAIL ? WOOD[1] : POST);
  }
}
function lookout(B, D, bare, end) {
  const yaw = D.a, n = 15, box = (u, v, y, w, h, d, hex) => { const [x, z] = D.put(u, v); B.box(x, y, z, w, h, d, hex, yaw); };
  for (let i = 0; i < n; i++) box(-DECK.hw + DECK.hw * 2 * (i + 0.5) / n, 0, D.y - 0.04, DECK.hw * 2 / n - 0.03, 0.08, DECK.hd * 2, WOOD[Math.floor(rough(i, Math.round(D.x)) * 4)]);
  for (const v of [-1, 0, 1]) { box(0, v * (DECK.hd - 0.1), D.y - 0.17, DECK.hw * 2, 0.18, 0.1, POST); for (const u of [-1, 0, 1]) { const [x, z] = D.put(u * (DECK.hw - 0.1), v * (DECK.hd - 0.1)), lo = bare(x, z) - 0.3; if (D.y - 0.1 > lo) B.box(x, (lo + D.y - 0.1) / 2, z, 0.14, D.y - 0.1 - lo, 0.14, POST, yaw); } }
  if (end === 'tin') { const [x, z] = D.thing; B.box(x, D.y + 0.24, z, 0.78, 0.44, 0.46, 0xc23b2e, yaw + 0.3); B.box(x, D.y + 0.5, z, 0.84, 0.1, 0.52, 0xf2eee2, yaw + 0.3); B.box(x, D.y + 0.57, z, 0.3, 0.04, 0.06, 0x7d858b, yaw + 0.3); }   // a cooler
  // The register: a box on a post with a sloped lid, a pencil on a string.
  { const [x, z] = D.book, lid = 0.35; B.box(x, D.y + 0.5, z, 0.1, 1, 0.1, POST, yaw); B.box(x, D.y + 1.06, z, 0.46, 0.2, 0.36, WOOD[2], yaw, lid); B.box(x, D.y + 1.17, z, 0.5, 0.03, 0.4, 0x4d6b4a, yaw, lid); B.box(x + 0.02, D.y + 1.19, z, 0.26, 0.012, 0.2, PAPER, yaw, lid); }
}
function chute(B, S, bare) {
  const { pts, a, ux, uz } = S;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]], off = s => [[p[0] - uz * s, p[1] + 0.13, p[2] + ux * s], [q[0] - uz * s, q[1] + 0.13, q[2] + ux * s]];
    B.bar(p, q, CHUTE * 2, 0.03, STEEL); for (const s of [-1, 1]) { const [m, n] = off(s * CHUTE); B.bar(m, n, 0.05, 0.3, STEEL); const [t, w] = off(s * CHUTE); t[1] += 0.17; w[1] += 0.17; B.bar(t, w, 0.09, 0.06, BRIM); }
    if (i % 3 === 1) for (const s of [-1, 1]) { const x = p[0] - uz * s * CHUTE, z = p[2] + ux * s * CHUTE, lo = bare(x, z) - 0.2; if (p[1] > lo + 0.15) B.box(x, (lo + p[1]) / 2, z, 0.07, p[1] - lo, 0.07, 0x7d858b, a); }
  }
  // Where you sit down: two posts and a bar over it to swing off.
  const [x, y, z] = pts[0]; for (const s of [-1, 1]) { const px = x - uz * s * 0.62, pz = z + ux * s * 0.62, lo = bare(px, pz) - 0.2, top = y + 1.89; B.box(px, (lo + top) / 2, pz, 0.09, top - lo, 0.09, BRIM, a); }
  B.box(x, y + 1.85, z, 1.34, 0.08, 0.08, BRIM, a);
}

// A signpost's board: the name, how far it goes and how much it climbs.
function board(h) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 160; g.fillStyle = '#5a4128'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#6b4e31'; for (let i = 0; i < 9; i++) g.fillRect(0, i * 18 + 3, 512, 9); g.strokeStyle = '#e9d9b4'; g.lineWidth = 5; g.strokeRect(9, 9, 494, 142);
  g.fillStyle = '#f4e7c6'; g.textAlign = 'center'; let px = 54; do g.font = `700 ${px}px Georgia, serif`; while (g.measureText(h.n).width > 460 && (px -= 2) > 20); g.fillText(h.n, 256, 78); g.font = '34px Georgia, serif'; g.fillText(saysHow(h), 256, 126);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t });
}
export const saysHow = h => `${US.far(h.len)}${h.up > 3 ? ` · ${US.feet(h.up)} of climb` : ''}`;
// Where the signposts stand: at each end that meets a trail, a few paces in and to one side. [x, z, the way its face looks]
export function signsOf(h, world) {
  const out = [], n = h.pts.length;
  for (const [i, j] of [[2, 3], [n - 3, n - 4]]) {
    if (n < 8) { if (out.length) break; } const [ax, az] = h.pts[i], [bx, bz] = h.pts[j], l = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l, uz = (bz - az) / l;
    if (world.nearestPath(ax, az)[0] > 14) continue;             // the far end of one that comes back the same way
    for (const s of [1.5, -1.5]) { const x = ax - uz * s, z = az + ux * s; if (!world.blocked(x, z, 0, undefined, 0.2) && world.surfaceAt(x, z) !== 'water') { out.push([x, z, Math.atan2(-ux, -uz)]); break; } }
  }
  return out;
}

export function createHikes({ scene, world, stones = () => 0, frames = true }) {
  const bare = (x, z) => world.height(x, z, false), mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), list = HIKES.map(h => ({ h, near: null, far: null, bell: 0 }));
  const gap = (h, x, z) => { const [x0, x1, z0, z1] = h.box; return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)); }, plate = new THREE.PlaneGeometry(1.25, 0.39);
  function makeFar(o) {                                          // what is seen from a way off: stairs, boards, the deck, the slide
    const B = gather(), { h } = o; h.floors.forEach(f => timber(B, f, bare)); if (h.deck) lookout(B, h.deck, bare, h.end); if (h.slide) chute(B, h.slide, bare);
    o.far = new THREE.Group(); if (!B.empty) o.far.add(B.mesh(mat, true));
    if (h.deck) { const { bench, thing, a } = h.deck, k = { cairn: 'cairn', bell: 'bell', glass: 'spyglass' }[h.end]; o.things = buildSights([{ ...bench, k: 'bench', n: '' }, ...(k ? [{ k, x: thing[0], z: thing[1], a: k === 'spyglass' ? a + Math.PI : a, n: '', c: 1, ...(k === 'bell' ? { size: 0.62 } : k === 'cairn' ? { size: 0.8 } : {}) }] : [])], () => h.deck.y); o.things.forEach(m => o.far.add(m)); }
    scene.add(o.far);
  }
  function makeNear(o) {                                         // and from close by: the steps in the ground, the signs
    const B = gather(), { h } = o; o.near = new THREE.Group(); for (const p of h.parts) if (p.k === 'steps') steps(B, h, p, bare, world);
    const signs = signsOf(h, world), face = signs.length && board(h);
    for (const [x, z, a] of signs) { const y = bare(x, z); B.box(x, y + 0.75, z, 0.11, 1.9, 0.11, POST, a); B.box(x + Math.sin(a) * 0.04, y + 1.42, z + Math.cos(a) * 0.04, 1.32, 0.46, 0.05, LOG[0], a); const m = new THREE.Mesh(plate, face); m.position.set(x + Math.sin(a) * 0.07, y + 1.42, z + Math.cos(a) * 0.07); m.rotation.y = a; m.receiveShadow = true; o.near.add(m); }
    if (!B.empty) o.near.add(B.mesh(mat, false)); o.pile = new THREE.Group(); o.near.add(o.pile); o.had = -1; scene.add(o.near);
  }
  const lump = new THREE.DodecahedronGeometry(1, 0), stoneMat = new THREE.MeshLambertMaterial({ color: 0x9a968b, flatShading: true });
  return {
    list,
    ring(h) { const o = list.find(o => o.h === h); if (o) { o.bell = 1; o.ph = 0; } },
    frame(dt, eye) {
      let made = !frames;
      for (const o of list) {
        const d = gap(o.h, eye.x, eye.z);
        if (d < FAR && !o.far && !made) { makeFar(o); made = frames; }
        if (d < NEAR && !o.near && !made) { makeNear(o); made = frames; }
        if (o.far) o.far.visible = d < FAR + 30; if (!o.near) continue; o.near.visible = d < NEAR + 20;
        if (o.h.end === 'cairn' && o.near.visible && o.had !== (o.had = Math.min(12, stones(o.h)))) {      // the stones you have put on it, round its foot and then on top
          o.pile.clear(); const { deck } = o.h; for (let i = 0; i < o.had; i++) { const a = i * 2.4, r = 0.62 - i * 0.012, m = new THREE.Mesh(lump, stoneMat); m.position.set(deck.thing[0] + Math.cos(a) * r, deck.y + 0.07, deck.thing[1] + Math.sin(a) * r); m.scale.set(0.13, 0.09, 0.11); m.rotation.set(0, a, 0); o.pile.add(m); }
        }
        if (o.bell > 0.01 && o.things?.[1]) { o.ph += dt * 5; o.bell *= Math.exp(-0.9 * dt); o.things[1].rotation.z = 0.03 * o.bell * Math.sin(o.ph); }
      }
    },
  };
}
