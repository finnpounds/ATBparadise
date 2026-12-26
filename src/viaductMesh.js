// The railway on its arches, drawn (viaduct.js lays it out): brick arches from pier to pier with a stone course along the top, a steel girder wherever a road
// goes under too low for an arch, timbers with the rails on them, and a buffer stop at each end. A mesh for every 200 m or so of it, so what is behind you is not drawn. Looks only.
import * as THREE from 'three';
import { VIA, WIDE, SINK, GAUGE, WALL, PIER, DEAD, alongVia, alongside } from './viaduct.js';
import { past } from './crews.js';
import { trainMesh } from './trains.js';

const BRICK = [0xb4674a, 0xad6046, 0xba6f50], STONE = 0xcdbf9f, SHADE = 0x8d4f3a, DECK = 0x8b7f70, TIMBER = 0x5f4937, STEEL = 0x9aa3a6, GIRDER = 0x3f6a5c, RED = 0xb23a2c;
const THICK = 0.55, LOW = 5.6;                          // m of brick over the top of an arch, and the least room under the deck for one

export function buildViaduct() {
  const all = new THREE.Group(); if (!VIA?.len) return all;
  const c = new THREE.Color(); let pos = [], col = [];
  const tri = (p, q, r, colour) => { pos.push(...p, ...q, ...r); c.set(colour); for (let i = 0; i < 3; i++) col.push(c.r, c.g, c.b); };
  const quad = (p, q, r, s, colour) => { tri(p, q, r, colour); tri(p, r, s, colour); };
  // A point s along it, v to its right, y up.
  const P = (s, v, y) => { const [x, z, , ux, uz] = alongVia(s); return [x - uz * v, y, z + ux * v]; }, top = s => alongVia(s)[2];
  // A bar along it from s0 to s1, v0 to v1, its top and foot given over the rails; `ends` closes it.
  const bar = (s0, s1, v0, v1, lo, hi, colour, ends = false, under = colour) => {
    const a = top(s0), b = top(s1), q = (s, v, y) => P(s, v, y);
    quad(q(s0, v0, a + hi), q(s0, v1, a + hi), q(s1, v1, b + hi), q(s1, v0, b + hi), colour);
    quad(q(s0, v1, a + hi), q(s0, v1, a + lo), q(s1, v1, b + lo), q(s1, v1, b + hi), colour);
    quad(q(s0, v0, a + lo), q(s0, v0, a + hi), q(s1, v0, b + hi), q(s1, v0, b + lo), colour);
    quad(q(s0, v1, a + lo), q(s0, v0, a + lo), q(s1, v0, b + lo), q(s1, v1, b + lo), under);
    if (ends) { quad(q(s0, v0, a + hi), q(s0, v0, a + lo), q(s0, v1, a + lo), q(s0, v1, a + hi), colour); quad(q(s1, v1, b + hi), q(s1, v1, b + lo), q(s1, v0, b + lo), q(s1, v0, b + hi), colour); }
  };
  const W = WIDE + 0.12, deep = -SINK - 0.3;            // the foot of the deck's slab, under the rails
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, shadowSide: THREE.BackSide });
  const done = () => {
    if (!pos.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; all.add(m); pos = []; col = [];
  };
  // From the ground at a to the ground at b: an arch, or a girder where it is low; past the last pier at either end a wall down into the bank.
  const span = (a, b, n) => {
    const s0 = a.s + PIER.along, s1 = b.s - PIER.along, brick = BRICK[n % 3];
    let room = Infinity; for (let s = s0; s <= s1; s += 1) { const [, , y, , , g] = alongVia(s); room = Math.min(room, y + deep - g); }
    if (room < LOW) {
      bar(s0 - 0.5, s1 + 0.5, -W, -W + 0.3, deep - 0.75, deep + 0.02, GIRDER); bar(s0 - 0.5, s1 + 0.5, W - 0.3, W, deep - 0.75, deep + 0.02, GIRDER);
      for (let s = s0; s < s1; s += 2) bar(s, s + 0.22, -W + 0.3, W - 0.3, deep - 0.45, deep, 0x35584d);
      return;
    }
    const half = (s1 - s0) / 2, rise = Math.min(half, room - THICK - 2.7), K = 10, y = k => { const u = k / K * 2 - 1; return -THICK - rise * (1 - Math.sqrt(Math.max(0, 1 - u * u))); };
    for (let k = 0; k < K; k++) {
      const p = s0 + (s1 - s0) * k / K, q = s0 + (s1 - s0) * (k + 1) / K, tp = top(p) + deep, tq = top(q) + deep;
      for (const v of [-W, W]) quad(P(p, v, tp), P(p, v, tp + y(k)), P(q, v, tq + y(k + 1)), P(q, v, tq), brick);
      for (const v of [-W, W]) { const o = Math.sign(v) * 0.05, r = 0.34; quad(P(p, v + o, tp + y(k) + r), P(p, v + o, tp + y(k)), P(q, v + o, tq + y(k + 1)), P(q, v + o, tq + y(k + 1) + r), STONE); }   // the ring of stone round it
      quad(P(p, -W, tp + y(k)), P(p, W, tp + y(k)), P(q, W, tq + y(k + 1)), P(q, -W, tq + y(k + 1)), SHADE);
    }
  };
  const pier = (p, n) => {
    const lo = p.g - p.y - 1.5, sp = -THICK, s0 = p.s - PIER.along, s1 = p.s + PIER.along;
    bar(s0, s1, -W, W, lo, deep, BRICK[n % 3], true); bar(s0 - 0.12, s1 + 0.12, -W - 0.12, W + 0.12, lo, p.g - p.y + 0.5, STONE, true);
    if (p.y - p.g > LOW + 3) bar(s0 - 0.1, s1 + 0.1, -W - 0.1, W + 0.1, deep + sp - 3.2, deep + sp - 2.9, STONE, true);
  };
  const Q = VIA.piers, ends = [0, VIA.len];
  bar(ends[0], Q[0].s, -W, W, -6, deep, BRICK[0], true); 
  let mark = 0;
  Q.forEach((p, i) => { pier(p, i); if (Q[i + 1]) span(p, Q[i + 1], i); });
  bar(Q.at(-1).s, ends[1], -W, W, -6, deep, BRICK[1], true);
  done();
  // The deck and the rails, following the curve.
  const P2 = VIA.pts;
  for (let i = 1; i < P2.length; i++) {
    const a = P2[i - 1].s, b = P2[i].s;
    bar(a, b, -W, W, deep, -SINK, DECK, false, SHADE);
    for (const s of [-1, 1]) {
      const v = s * WIDE; bar(a, b, Math.min(v, v + s * 0.3), Math.max(v, v + s * 0.3), -SINK, -SINK + WALL - 0.1, BRICK[i % 3]); bar(a, b, Math.min(v - s * 0.05, v + s * 0.36), Math.max(v - s * 0.05, v + s * 0.36), -SINK + WALL - 0.1, -SINK + WALL, STONE);
      const r = s * GAUGE; bar(a, b, r - 0.14, r + 0.14, -SINK, -0.12, TIMBER); bar(a, b, r - 0.045, r + 0.045, -0.12, 0, STEEL);
    }
    for (const s of [a + 1, a + 4, a + 7]) if (s + 0.2 < b) bar(s, s + 0.2, -GAUGE, GAUGE, -SINK, -0.2, TIMBER);
    if (b - mark > 200) { mark = b; done(); }
  }
  for (const [s, d] of [[1.2, 1], [VIA.len - 1.2, -1]]) {   // a buffer stop at each end
    for (const v of [-0.8, 0.8]) bar(s - 0.12, s + 0.12, v - 0.1, v + 0.1, -SINK, 0.95, TIMBER, true);
    bar(s - 0.1 + d * 0.14, s + 0.1 + d * 0.14, -1.15, 1.15, 0.6, 0.92, RED, true);
  }
  done();
  return all;
}

// The 4:10, the one train that uses it: at ten past four by the island's clock it sets off from the west end and runs the whole of it, east, at 28 mph. It never hits anybody: with
// you up on the line ahead of it, it comes up behind, sounds its horn once and keeps its distance until you are off. An hour after it gets in it is gone, and nobody has seen it go back.
// Past the platform with no number it slows, a little more for every lamp hung there (crews.js), and for three it stops, waits, and goes on.
const TEN_PAST = 16 + 1 / 6, SPEED = 12.5, KEEP = 13, WAIT = 45;     // hours; m/s; m it keeps behind you; s it stands at the platform
export function createFourTen(scene, sound) {
  const mesh = trainMesh(false), half = mesh.userData.len / 2; mesh.visible = false; scene.add(mesh);
  let s = 0, v = 0, on = false, hooted = false, was = null, stood = 0;
  const put = () => {
    const [ax, az, ay] = alongVia(s - half + 1), [bx, bz, by] = alongVia(s + half - 1);
    mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); mesh.rotation.set(-Math.atan2(by - ay, Math.hypot(bx - ax, bz - az)), Math.atan2(bx - ax, bz - az), 0, 'YXZ');
  };
  return {
    s: () => (on ? s : null), v: () => v, go(from = half + 2) { on = true; s = from; v = from > half + 2 ? SPEED : 0; hooted = false; stood = 0; },
    // hour: the island's clock; you: { x, y, z }; lamps: how many hang on the platform with no number.
    frame(dt, hour, you, lamps = 0) {
      if (was !== null && was < TEN_PAST && hour >= TEN_PAST && hour - was < 1) { this.go(); sound?.horn?.(0.5); }
      was = hour;
      if (on && (hour > TEN_PAST + 1.2 || hour < TEN_PAST - 0.1) && s > VIA.len - half - 3 && Math.hypot(you.x - mesh.position.x, you.z - mesh.position.z) > 90) on = false;
      mesh.visible = on; if (!on) return;
      const at = alongside(you.x, you.z, WIDE + 0.5), up = at && Math.abs(you.y - alongVia(at.s)[2]) < 3, gap = up ? at.s - (s + half) : Infinity;
      let want = Math.min(SPEED, Math.max(0, (VIA.len - half - 2 - s) * 0.35));
      if (gap > -half && gap < 90) { want = Math.min(want, Math.max(0, (gap - KEEP) * 0.6)); if (gap < 45 && !hooted) { hooted = true; sound?.horn?.(0.8); } }
      if (lamps && stood < WAIT) { const off = Math.abs(s - DEAD.mid), slow = SPEED * past(lamps); want = Math.min(want, slow ? slow + Math.max(0, off - 14) * 0.3 : s < DEAD.mid ? Math.sqrt(2 * 0.8 * off) : 0); if (!slow && v < 0.15 && off < 1) stood += dt; }
      v += Math.max(-4 * dt, Math.min(0.9 * dt, want - v)); if (v < 0.02 && want < 0.02) v = 0;
      s = Math.min(VIA.len - half - 1.9, s + v * dt); put();
    },
  };
}
