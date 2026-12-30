// The boxes (boxes.js), drawn: a few sorts, each a body and a lid that swings back on its hinges, and what was inside coming up out of it. One shut is one mesh (two once its lid
// has moved), made when you first come near and hidden far off. The only thing that says "over here" is a glint on the latch, now and then, on the few nearest: no light shafts,
// nothing hanging in the air (Finn, 2026-12-17 and 2026-12-27: "have them not be distracting").
import * as THREE from 'three';
import { left, emptied, locked, colour } from './boxes.js';

const NEAR = 150, GLINT = 55, GLINTS = 3, OPEN = 1.95;    // m a box is drawn within; m a glint shows within, and how many at once; rad a lid goes back
const BRASS = 0xd8a93c, IRON = 0x3b3f44, DARK = 0x1d1812;
const mix = (hex, k) => { const c = new THREE.Color(hex); return c.multiplyScalar(k).getHex(); };

// Boxes gathered into one shape, a color a face. (x, y, z) is the middle; roll turns it about the way the box faces, tip about across.
function gather() {
  const P = [], C = [], unit = new THREE.BoxGeometry(1, 1, 1).toNonIndexed().attributes.position, m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), c = new THREE.Color();
  const box = (x, y, z, w, h, d, hex, tip = 0, roll = 0) => { m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(new THREE.Euler(tip, 0, roll)), new THREE.Vector3(w, h, d)); c.set(hex); for (let i = 0; i < 36; i++) { v.fromBufferAttribute(unit, i).applyMatrix4(m); P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); } };
  return { box, shape(dy = 0, dz = 0) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.translate(0, dy, dz); g.computeVertexNormals(); return g; } };
}
// Each sort: how wide, high (to the hinge) and deep, its colors, and what is particular to it. b draws on the body, l on the lid, whose foot is at y = 0 and hinge at z = -d / 2.
const SORTS = {
  ammo: { w: 0.44, h: 0.34, d: 0.24, up: 0.07, c: [0x5c6b3c, 0x6a6a45, 0x50613f], b(B, s, c) { B.box(0, 0.2, s.d / 2 + 0.004, 0.26, 0.05, 0.01, 0xd8c86a); B.box(s.w / 2 + 0.012, 0.24, 0, 0.024, 0.14, 0.08, mix(c, 0.7)); }, l(B, s, c) { B.box(0, s.up + 0.03, 0, 0.2, 0.02, 0.03, IRON); for (const x of [-0.1, 0.1]) B.box(x, s.up + 0.01, 0, 0.02, 0.05, 0.03, IRON); } },
  trunk: { w: 0.84, h: 0.34, d: 0.46, up: 0.16, round: true, c: [0x2f5f58, 0x8a4a2e, 0x3d5478], b(B, s) { for (const x of [-0.3, 0.3]) B.box(x, s.h / 2, 0, 0.06, s.h + 0.012, s.d + 0.024, 0xa9793f); for (const x of [-1, 1]) B.box(x * (s.w / 2 + 0.012), 0.2, 0, 0.022, 0.04, 0.16, 0x6b4526); }, l(B, s) { for (const x of [-0.3, 0.3]) B.box(x, 0.06, 0, 0.06, 0.13, s.d + 0.024, 0xa9793f); } },
  toolbox: { w: 0.58, h: 0.24, d: 0.28, up: 0.09, c: [0xc4382c, 0x2f62a3, 0xd9822b], b(B, s) { B.box(0, 0.05, s.d / 2 + 0.003, s.w * 0.98, 0.02, 0.008, 0xe9e4d6); }, l(B, s) { for (const x of [-0.13, 0.13]) B.box(x, s.up + 0.035, 0, 0.025, 0.07, 0.03, IRON); B.box(0, s.up + 0.075, 0, 0.3, 0.03, 0.035, IRON); } },
  lunch: { w: 0.42, h: 0.22, d: 0.22, up: 0.12, round: true, c: [0xe0b23a, 0x4f9a94, 0xd0604a, 0x6d86b8], b(B, s) { B.box(0, 0.11, 0, s.w + 0.006, 0.05, s.d + 0.006, 0xf3ecd8); }, l(B, s) { B.box(0, s.up + 0.035, 0, 0.16, 0.025, 0.03, 0xe8e2d0); for (const x of [-0.08, 0.08]) B.box(x, s.up + 0.015, 0, 0.02, 0.05, 0.03, 0xe8e2d0); } },
  tackle: { w: 0.5, h: 0.24, d: 0.27, up: 0.07, c: [0x2f7f86, 0x4b7a4e, 0x7a8a92], b(B, s, c) { B.box(0, 0.13, s.d / 2 + 0.004, s.w * 0.94, 0.015, 0.01, mix(c, 0.6)); }, l(B, s) { B.box(0, s.up + 0.03, 0, 0.24, 0.03, 0.03, 0xe6dfcb); for (const x of [-0.11, 0.11]) B.box(x, s.up + 0.01, 0, 0.02, 0.04, 0.03, 0xe6dfcb); } },
  case: { w: 0.66, h: 0.2, d: 0.44, up: 0.08, c: [0x8a5a34, 0x5d4a6b, 0x3f5e4c], b(B, s) { B.box(0, 0.13, s.d / 2 + 0.03, 0.2, 0.03, 0.05, 0x3a2617); for (const x of [-1, 1]) for (const z of [-1, 1]) B.box(x * (s.w / 2 - 0.035), s.h / 2, z * (s.d / 2 - 0.035), 0.09, s.h + 0.004, 0.09, 0xb98a4e); }, l(B, s) { B.box(-0.16, s.up + 0.003, 0.05, 0.15, 0.008, 0.11, 0xd9c48a); B.box(0.13, s.up + 0.003, -0.07, 0.12, 0.008, 0.12, 0xc8553d); B.box(0.2, s.up + 0.004, 0.1, 0.09, 0.008, 0.07, 0x5f9ec0); } },
  crate: { w: 0.66, h: 0.36, d: 0.44, up: 0.05, c: [0xb08a55, 0xa27d4c, 0xbd9a66], slats: true, b() {}, l(B, s, c) { for (const x of [-0.24, 0.24]) B.box(x, s.up + 0.012, 0, 0.07, 0.025, s.d, mix(c, 0.8)); } },
  strong: { w: 0.9, h: 0.42, d: 0.52, up: 0.2, round: true, c: [0x5a3a24], b(B, s) { for (const x of [-0.36, 0, 0.36]) B.box(x, s.h / 2, 0, 0.055, s.h + 0.014, s.d + 0.03, IRON); for (const x of [-1, 1]) B.box(x * (s.w / 2 + 0.014), 0.24, 0, 0.026, 0.05, 0.2, BRASS); }, l(B, s) { for (const x of [-0.36, 0, 0.36]) B.box(x, 0.075, 0, 0.055, 0.17, s.d + 0.03, IRON); } },
  jewel: { w: 0.36, h: 0.17, d: 0.26, up: 0.09, round: true, c: [0xf4f1ea], b(B, s) { B.box(0, 0.015, 0, s.w + 0.03, 0.03, s.d + 0.03, BRASS); for (const x of [-1, 1]) for (const z of [-1, 1]) B.box(x * s.w / 2, s.h / 2, z * s.d / 2, 0.03, s.h, 0.03, BRASS); }, l(B, s) { B.box(0, 0.012, 0, s.w + 0.02, 0.024, s.d + 0.02, BRASS); B.box(0, s.up + 0.015, 0, 0.05, 0.05, 0.05, 0xbfe9ff, 0.6, 0.7); } },
  parcel: { w: 0.48, h: 0.3, d: 0.36, up: 0.03, c: [0xc49a66, 0xb98f5c], b(B, s) { B.box(0, 0.15, s.d / 2 + 0.003, 0.17, 0.1, 0.008, 0xf6f2e6); }, l(B, s) { B.box(0, s.up + 0.002, 0, 0.06, 0.006, s.d + 0.004, 0xe2cfa0); } },
};
const BIG = 1.25;                          // a little larger than life, to be seen from a saddle
const made = new Map();
function shapes(style, n) {
  const s = SORTS[style], c = s.c[n % s.c.length], key = `${style}${n % s.c.length}`;
  if (made.has(key)) return made.get(key);
  const B = gather(), L = gather(), t = 0.03, side = mix(c, 0.92);
  if (s.slats) { for (const y of [0.06, 0.18, 0.3]) { for (const z of [-1, 1]) B.box(0, y, z * (s.d / 2 - t / 2), s.w, 0.1, t, y > 0.1 && y < 0.2 ? side : c); for (const x of [-1, 1]) B.box(x * (s.w / 2 - t / 2), y, 0, t, 0.1, s.d - t * 2, side); } B.box(0, s.h / 2, 0, s.w - t * 2.1, s.h * 0.96, s.d - t * 2.1, DARK); }
  else { for (const z of [-1, 1]) B.box(0, s.h / 2, z * (s.d / 2 - t / 2), s.w, s.h, t, c); for (const x of [-1, 1]) B.box(x * (s.w / 2 - t / 2), s.h / 2, 0, t, s.h, s.d - t * 2, side); B.box(0, 0.03, 0, s.w - t * 2, 0.06, s.d - t * 2, DARK); }
  s.b(B, s, c);
  if (s.round) { L.box(0, s.up * 0.28, 0, s.w, s.up * 0.56, s.d, mix(c, 1.06)); L.box(0, s.up * 0.66, 0, s.w, s.up * 0.3, s.d * 0.8, mix(c, 1.14)); L.box(0, s.up * 0.9, 0, s.w, s.up * 0.22, s.d * 0.5, mix(c, 1.2)); } else L.box(0, s.up / 2, 0, s.w + 0.012, s.up, s.d + 0.012, mix(c, 1.12));
  s.l(L, s, c);
  if (!['crate', 'parcel'].includes(style)) L.box(0, 0.005, s.d / 2 + 0.012, 0.07, 0.07, 0.022, style === 'ammo' ? IRON : BRASS);      // the latch
  const lock = gather(); lock.box(0, s.h - 0.09, s.d / 2 + 0.05, 0.13, 0.12, 0.05, BRASS); lock.box(0, s.h - 0.1, s.d / 2 + 0.078, 0.02, 0.045, 0.006, DARK); for (const x of [-0.04, 0.04]) lock.box(x, s.h - 0.005, s.d / 2 + 0.05, 0.02, 0.07, 0.025, IRON); lock.box(0, s.h + 0.035, s.d / 2 + 0.05, 0.1, 0.02, 0.025, IRON);
  const out = { s, body: B.shape(), lid: L.shape(0, s.d / 2), lock: style === 'strong' ? lock.shape() : null };
  made.set(key, out); return out;
}

function star() {                          // a four-pointed glint
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64; g.translate(32, 32); g.fillStyle = '#fff'; g.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? 3.6 : 31, a = i * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); return new THREE.CanvasTexture(c);
}

// itemFor(thing): what is inside, as main.js draws a found thing.
export function createBoxMesh({ scene, world, state, itemFor }) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), all = new Map(), moving = new Set(), out = [];
  const glints = Array.from({ length: GLINTS }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: null, transparent: true, depthWrite: false, fog: false })); m.visible = false; m.scale.setScalar(0); scene.add(m); return m; }); { const map = star(); for (const g of glints) g.material.map = map; }
  let shown = [], turn = 0, gone = false;
  function make(b) {
    const flat = b.deck ? 0 : 1, n = Math.abs(Math.round(b.x * 3 + b.z)), sh = shapes(b.style, n), g = new THREE.Group(), y = world.height(b.x, b.z, !!b.deck) + (b.deck ? 0 : world.snowed(b.x, b.z)), nx = world.height(b.x + 0.4, b.z, false) - world.height(b.x - 0.4, b.z, false), nz = world.height(b.x, b.z + 0.4, false) - world.height(b.x, b.z - 0.4, false);
    const body = new THREE.Mesh(sh.body, mat), lid = new THREE.Mesh(sh.lid, mat); lid.position.set(0, sh.s.h, -sh.s.d / 2); body.castShadow = true; g.add(body, lid);
    const lock = sh.lock && locked(state, b) ? new THREE.Mesh(sh.lock, mat) : null; if (lock) g.add(lock);
    g.position.set(b.x, y - 0.02, b.z); g.scale.setScalar(BIG);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-nx * flat, 0.8, -nz * flat).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.a + ((n * 7) % 5 - 2) * 0.12));
    const me = { b, g, body, lid, lock, s: sh.s, k: 0 }; lie(me, b.taken || b.holds && emptied(state, b) ? 1 : 0); scene.add(g); return me;
  }
  const lie = (me, k) => { me.k = k; me.lid.rotation.x = -OPEN * k; me.g.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; }); };
  const get = b => { let me = all.get(b.id); if (!me) { me = make(b); all.set(b.id, me); } return me; };
  return {
    // Every box there is now, the parcels lying out among them. One gone from the list goes from the world.
    show(list) { shown = list; const ids = new Set(list.map(b => b.id)); for (const [id, me] of all) if (!ids.has(id)) { scene.remove(me.g); all.delete(id); moving.delete(me); } },
    // Its lid goes back, and what is in it comes up, one after another, and is gone into your bag.
    open(b, things) {
      const me = get(b); me.g.visible = true; me.t = 0; moving.add(me); if (me.lock) { me.g.remove(me.lock); me.lock = null; }
      things.slice(0, 5).forEach((s, i) => { const o = itemFor(s); o.visible = false; scene.add(o); out.push({ o, me, t: -0.35 - i * 0.28, a: (i - (Math.min(5, things.length) - 1) / 2) * 0.75 }); });
    },
    unlock(b) { const me = all.get(b.id); if (me?.lock) { me.g.remove(me.lock); me.lock = null; } },
    frame(dt, now, x, z) {
      if (gone) return;
      for (let i = 0; i < Math.min(8, shown.length); i++) { const b = shown[turn = (turn + 1) % shown.length], d = Math.hypot(b.x - x, b.z - z), me = all.get(b.id); if (d < NEAR) { if (!me || !me.g.visible) { get(b).g.visible = true; break; } } else if (me && d > NEAR + 15) me.g.visible = false; }
      for (const me of moving) { me.t += dt; const k = Math.min(1, me.t / 0.5), e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; lie(me, e); if (k >= 1) moving.delete(me); }      // a little past, and back
      for (let i = out.length; i--;) {
        const p = out[i], { b } = p.me; p.t += dt; if (p.t < 0) continue; const T = 1.9, k = p.t / T; if (k >= 1) { scene.remove(p.o); out.splice(i, 1); continue; }
        const up = 1 - (1 - Math.min(1, k * 2.4)) ** 3, size = Math.min(1, k * 6) * (k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1), a = b.a + p.a * up; p.o.visible = true;
        p.o.position.set(b.x + Math.sin(a) * 0.75 * up, p.me.g.position.y + 0.3 + 0.75 * up + Math.sin(p.t * 3) * 0.03, b.z + Math.cos(a) * 0.75 * up); p.o.rotation.y = b.a + p.t * 1.6; p.o.scale.setScalar(Math.max(0.001, size * 0.8));
      }
      // The glints: the nearest few not opened yet, each at its own time. A locked one glints only once you have its key.
      const want = shown.map(b => ({ b, d: (b.x - x) ** 2 + (b.z - z) ** 2 })).filter(o => o.d < GLINT * GLINT && !spent(o.b)).sort((p, q) => p.d - q.d);
      glints.forEach((g, i) => {
        const w = want[i], me = w && all.get(w.b.id); if (!me) return void (g.visible = false);
        const beat = (now / 1000 + Math.abs(w.b.x * 0.37 + w.b.z * 0.73)) % 3.4, k = beat < 0.7 ? Math.sin(beat / 0.7 * Math.PI) : 0; g.visible = k > 0.02; if (!g.visible) return;
        g.position.set(w.b.x + Math.sin(w.b.a) * 0.32, me.g.position.y + me.s.h * BIG + 0.12, w.b.z + Math.cos(w.b.a) * 0.32); g.scale.setScalar(k * (0.28 + Math.sqrt(w.d) * 0.012)); g.material.rotation = beat * 0.8; g.material.color.set(w.b.tint ?? colour(state, w.b));
      });
    },
    // Put away while a scene has the world, and out again after it.
    away(on) { gone = on; for (const me of all.values()) me.g.visible = false; for (const g of glints) g.visible = false; },
    all,
  };
  function spent(b) { return b.holds || b.lock ? !left(state, b).length || locked(state, b) : !!b.taken; }
}
