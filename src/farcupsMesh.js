// Wren's far cups, drawn (farcups.js has where, and what is under each): a big yellow and white kite on a line pegged in the ground with a cup at the end of its tail, and a round float
// with a little flag and a cup on it. Drawn larger than life, since they are looked for from a long way off. Once you have a cup its kite or its float stays, without it. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { cups, got } from './farcups.js';
import { pieceAt } from './fishing.js';
import { story } from './loot.js';

const YELLOW = 0xf2c12e, WHITE = 0xf6f0de, WOOD = 0x9a734c, FAR = 900, NEAR = 260;   // metres: how far off one is there at all, and how near before it stirs
const tint = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const tri = (c, ...p) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length * 2).fill(0), 2)); return tint(g, c); };
const rod = (c, r, h, x, y, z, r2 = r) => tint(new THREE.CylinderGeometry(r2, r, h, 14).translate(x, y, z), c);
const joined = list => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = list.map(q => q.attributes[k].array), out = new Float32Array(a.reduce((n, q) => n + q.length, 0)); let at = 0; for (const q of a) { out.set(q, at); at += q.length; } g.setAttribute(k, new THREE.BufferAttribute(out, 3)); } return g; };
const cupShape = k => joined([rod(0xf1ead8, 0.034, 0.085, 0, 0.043, 0, 0.04), rod(YELLOW, 0.0385, 0.016, 0, 0.05, 0, 0.0395), rod(0x5a4636, 0.034, 0.004, 0, 0.0845, 0), tint(new THREE.TorusGeometry(0.024, 0.006, 5, 10).translate(0.045, 0.045, 0), 0xf1ead8)]).scale(k, k, k);

export function createFarCups({ scene, state }) {
  if (!story(state)) return null;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), string = new THREE.LineBasicMaterial({ color: 0xefe9d8, transparent: true, opacity: 0.6 });
  const sail = joined([tri(YELLOW, [0, 2, 0], [-1.7, 0.4, -0.25], [0, 0.4, 0.2]), tri(WHITE, [0, 2, 0], [0, 0.4, 0.2], [1.7, 0.4, -0.25]), tri(WHITE, [-1.7, 0.4, -0.25], [0, -2.4, 0], [0, 0.4, 0.2]), tri(YELLOW, [0, 0.4, 0.2], [0, -2.4, 0], [1.7, 0.4, -0.25])]);
  const raft = joined([rod(YELLOW, 0.95, 0.24, 0, 0.1, 0), rod(WHITE, 0.8, 0.05, 0, 0.235, 0), rod(WOOD, 0.025, 1.9, -0.45, 1.15, 0), tri(YELLOW, [-0.43, 2.1, 0], [0.5, 1.85, 0.05], [-0.43, 1.6, 0])]), cupBig = cupShape(5);
  sail.scale(1.7, 1.7, 1.7);
  const each = cups().map((c, i) => {
    const g = new THREE.Group(), cup = new THREE.Mesh(cupBig, mat), top = new THREE.Mesh(c.kite ? sail : raft, mat), o = { c, g, cup, top, p: i * 1.7 };
    g.add(top, cup); g.visible = false; scene.add(g);
    if (c.kite) {
      top.position.set(c.x, c.y + 6.5, c.z);
      const down = world.height(c.x + 9, c.z + 9), P = new Float32Array(12 * 3), T = new Float32Array(8 * 3);
      o.line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(P, 3)), string); o.tail = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(T, 3)), string);
      o.peg = [c.x + 9, down, c.z + 9]; o.line.frustumCulled = o.tail.frustumCulled = false; g.add(o.line, o.tail);
    } else { o.y = (pieceAt(c.x, c.z)?.y ?? world.height(c.x, c.z) + 0.3); g.position.set(c.x, o.y, c.z); cup.position.set(0.25, 0.26, 0); }
    return o;
  });
  function stir(o, t) {
    const { c, p } = o;
    if (!c.kite) { o.g.position.y = o.y + 0.05 * Math.sin(t * 1.1 + p); o.g.rotation.set(0.05 * Math.sin(t * 0.9 + p), 0.2 * Math.sin(t * 0.2 + p), 0.05 * Math.cos(t * 0.8)); return; }
    const s = t * 0.5 + p, x = c.x + 1.3 * Math.sin(s), y = c.y + 9 + 0.7 * Math.sin(s * 1.3), z = c.z + 0.9 * Math.cos(s * 0.8);
    o.top.position.set(x, y, z); o.top.rotation.set(-0.55, 0.4 * Math.sin(s * 0.3), -0.25 * Math.cos(s));
    const w = 0.5 * Math.sin(t * 1.9 + p); o.cup.position.set(c.x + w, c.y - 0.2, c.z); o.cup.rotation.z = 0.25 * Math.sin(t * 1.9 + p);
    const L = o.line.geometry.attributes.position; for (let i = 0; i < 12; i++) { const f = i / 11; L.setXYZ(i, o.peg[0] + (x - o.peg[0]) * f, o.peg[1] + (y - o.peg[1]) * f - 3 * Math.sin(f * Math.PI), o.peg[2] + (z - o.peg[2]) * f); } L.needsUpdate = true;
    const T = o.tail.geometry.attributes.position; for (let i = 0; i < 8; i++) { const f = i / 7; T.setXYZ(i, x + (c.x + w - x) * f + 0.35 * Math.sin(t * 3 - f * 6) * Math.sin(f * Math.PI), y - 4 + (c.y + 0.2 - y + 4) * f, z + (c.z - z) * f); } T.needsUpdate = true;
  }
  for (const o of each) stir(o, 0);
  return { list: each, frame(t, eye) {
    for (const o of each) {
      const d = Math.hypot(o.c.x - eye.x, o.c.z - eye.z); o.g.visible = d < FAR; if (!o.g.visible) continue;
      o.cup.visible = !got(state, o.c.id); if (d < NEAR) stir(o, t);
    }
  } };
}
