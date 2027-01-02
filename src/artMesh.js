// Bringing the sculptures in as you come to them (artWorks.js draws them, art.js says where and what each is): one a frame, a few draw calls each, what moves or changes with the light stepped only from near by.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';
import { person, live } from './artFigures.js';
import { BUILD } from './artWorks.js';
import { signFor, twoParts } from './artSign.js';
import { LIT } from './artStone.js';
import { polish, createMirrors } from './artMirror.js';
import { some, wholly } from './bits.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, V = (x, y, z) => new THREE.Vector3(x, y, z), BRONZE = 0x9a7a45;

// ---- Bronzes of people ----
// Somebody posed as the game poses them (peopleMesh.js), cast: every corner put where its bone has it, all the figures of a work in one mesh.
const metal = new THREE.MeshLambertMaterial({ vertexColors: true });
function* cast(list) {
  const p = [], n = [], c = [], a = V(0, 0, 0), b = V(0, 0, 0), M = new THREE.Matrix4(), O = new THREE.Matrix4(), N = new THREE.Matrix3(), base = new THREE.Color(BRONZE), clay = new THREE.Color(0xb9b2a4);
  for (const f of list) {
    const me = person(f.who); live(me, 0.02, { x: 0, y: 0, z: 0, face: 0, look: [0, 1.5, 4], ...f.want }); yield; const G = me.geometry, P = G.attributes.position, Q = G.attributes.normal, B = G.attributes.skinIndex, C = G.attributes.color, I = G.index, bones = me.skeleton.boneMatrices;
    O.compose(V(f.x, f.y, f.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, f.a, 0)), V(f.scale, f.scale, f.scale)); N.setFromMatrix4(new THREE.Matrix4().makeRotationY(f.a));
    for (let k = 0; k < I.count; k++) { const v = I.getX(k); M.fromArray(bones, B.getX(v) * 16); a.fromBufferAttribute(P, v).applyMatrix4(M).applyMatrix4(O); b.fromBufferAttribute(Q, v).transformDirection(M).applyMatrix3(N); p.push(a.x, a.y, a.z); n.push(b.x, b.y, b.z); const l = 0.75 + 0.5 * (C.getX(v) * 0.3 + C.getY(v) * 0.5 + C.getZ(v) * 0.2), t = f.clay ? clay : base, worn = b.y > 0.6 ? 1.25 : 1; c.push(t.r * l * worn, t.g * l * worn, t.b * l * worn); }
    me.geometry.dispose(); yield;
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(G, metal); m.castShadow = true; return m;
}

// ---- All of them, as you go ----
const NEAR = 75, TURNING = 260;       // m: the plate and the bench; how far off what the wind turns still turns
export function createArtMesh({ scene, all, layer, mirror }) {
  const mirrors = mirror ? createMirrors({ scene, ...mirror }) : null, shiny = [];
  const list = all.map(o => ({ o, far: null, near: null, parts: [], step: -1, last: {} }));
  // How far on the piece in a yard is, in eighths, by the month the game shows (0 at the start of March).
  const eighth = month => Math.floor(((month % 12) + 12) % 12 / 12 * 8);
  function* make(q, month) {      // in steps (bits.js): a work with people in it is 100 ms and more
    const { o } = q, K = new Kit(400 + (o.v ?? 0)), out = { nodes: [], parts: [], cast: [], shine: () => q.mat ??= polish(o.x, o.y, o.z) }, G = new THREE.Group(); q.step = eighth(month); BUILD[o.k](K, o.ground, o, out, o.k === 'yard' ? q.step / 7 : 1); yield;
    if (K.p.length) { q.body = K.finish(); G.add(q.body); } for (const n of out.nodes) G.add(n); if (out.cast.length) G.add(yield* cast(out.cast)); G.position.set(o.x, o.y, o.z); G.rotation.y = o.a; if (layer !== undefined) G.traverse(m => { if (m.isMesh) m.layers.enable(layer); });
    if (q.far) scene.remove(q.far); q.far = G; if (q.mat) { const had = shiny.find(p => p.mat === q.mat); if (had) had.group = G; else shiny.push({ mat: q.mat, group: G, x: o.x, z: o.z }); } q.parts = out.parts; q.last = {}; q.kits = []; G.traverse(m => { if (m.userData.snow) q.kits.push(m); }); q.strike = out.strike; scene.add(G);
  }
  function makeNear(q) {
    const { o } = q, K = new Kit(3), G = new THREE.Group(), w = o.by === 'Ndidi' ? 1 : o.by === 'Magnus' ? 2 : 0;
    if (o.bench) { const b = o.bench, y = b.y - 0.45 - o.y; K.in(...rel(o, b.x, y, b.z), b.a - o.a, () => { if (w === 1) { K.in(-0.95, 0.23, 0, Math.PI / 2, () => K.lathe([[0, 0], [0.2, 0.01], [0.23, 0.1], [0.21, 1.8], [0, 1.9]], 9, 0x86694a), Math.PI / 2); } else { const c = w === 2 ? 0x97948b : 0x9b7d58; for (const u of [-0.62, 0.62]) K.box(u - 0.12, -0.2, -0.17, u + 0.12, 0.38, 0.17, 0x8b8880); K.box(-0.95, 0.38, -0.22, 0.95, 0.45, 0.22, c, { skip: '' }); } }); }
    if (o.plate) { const p = o.plate, S = signFor({ title: o.n, by: o.by, ...twoParts(o.K.what) }); S.position.set(...rel(o, p.x, p.y - o.y, p.z)); S.rotation.y = p.a - o.a + (o.bench ? Math.PI : 0); G.add(S); }
    if (K.p.length) G.add(q.nearKit = K.finish()); G.position.set(o.x, o.y, o.z); G.rotation.y = o.a; q.near = G; scene.add(G);
  }
  const rel = (o, x, y, z) => { const s = sin(o.a), c = cos(o.a), dx = x - o.x, dz = z - o.z; return [dx * c - dz * s, y, dx * s + dz * c]; };
  let t = 0;
  return {
    list, mirrors, strike(o, i) { list.find(q => q.o === o)?.strike?.(i); }, push(o, k = 2.2) { for (const p of list.find(q => q.o === o)?.parts ?? []) p.push(k * (0.6 + 0.6 * Math.random())); },
    // Every frame. eye: the camera's place; wind: [x, z], m/s; month: 0 to 12 from March; night 0 to 1; you: { x, z, sat }; iceAt(x, z), snowAt(x, z).
    frame(dt, { eye, wind, month, night, you, snowAt, iceAt, light, when }) {
      t += dt; let made = false; const L = { dir: [0.4, 0.8, 0.4], strong: 0, low: 0, dusk: 0, rain: 0, wet: 0, moon: 0.5, ...light };
      LIT.sunAt.value.set(...L.dir); LIT.low.value = L.low; LIT.wet.value = L.wet; LIT.dark.value = night; LIT.bright.value = L.strong; if (L.sky) LIT.sky.value.copy(L.sky); const blow = Math.hypot(...wind), from = Math.atan2(wind[0], wind[1]) - Math.PI / 2, dark = Math.round(night * 20) / 20;
      for (const q of list) {
        const { o } = q, d = Math.hypot(o.x - eye.x, o.z - eye.z), far = o.K.far;
        if (q.making || d < far && !made && (!q.far || o.k === 'yard' && d > 25 && q.step !== eighth(month))) { q.making ??= make(q, month); made = true; if (!q.far && d < 40 ? (wholly(q.making), true) : some(q.making)) q.making = null; }
        if (!q.far) continue; q.far.visible = d < far + 20; if (layer !== undefined) d < 130 ? q.far.layers.enable(layer) : q.far.layers.disable(layer);      // in the ponds' pictures from near by only
        if (!q.far.visible) { if (q.near) q.near.visible = false; continue; }
        if (d < NEAR && !q.near && !made && (o.bench || o.plate)) { makeNear(q); made = true; } if (q.near) q.near.visible = d < NEAR + 10;
        const snow = Math.round(snowAt(o.x, o.z) * 10) / 10; if (snow !== q.last.snow || q.near && !q.last.near) { q.last.snow = snow; q.last.near = !!q.near; for (const k of q.kits) k.userData.snow(snow); q.nearKit?.userData.snow(snow); } if (dark !== q.last.dark) { q.last.dark = dark; q.body?.userData.night(dark); }
        if (d < TURNING && q.parts.length) { const s = sin(o.a), c = cos(o.a), dx = you.x - o.x, dz = you.z - o.z, near = { u: dx * c - dz * s, v: dx * s + dz * c, d: Math.hypot(dx, dz), sat: you.sat && Math.hypot(dx, dz) < 24, ice: o.k === 'floats' && iceAt(o.x, o.z), sun: [L.dir[0] * c - L.dir[2] * s, L.dir[1], L.dir[0] * s + L.dir[2] * c], strong: L.strong, low: L.low, dusk: L.dusk, dark: night, rain: L.rain, moon: L.moon }; for (const p of q.parts) p.step(Math.min(dt, 0.05), blow, t, from, near); }
      }
      mirrors?.frame(dt, shiny, eye, when);
    },
  };
}
