// The snow day (homeWeather.js says when, and how a sled goes): the morning after the first big snow Spoke Street is closed, and the town goes down it, from the
// hill behind the houses, over the bump somebody built, through the gap, round the bend and along the street to the square, on whatever they had. The man
// with the plow has parked it across the end and taken his shovel up the hill.
import * as THREE from 'three';
import { Kit } from './countryBuildings.js';
import { buildMachine } from './crewMesh.js';
import { person, live, act } from './peopleMesh.js';
import * as W from './homeWeather.js';
import * as US from './units.js';

const WOOD = 0x8a6644, PALE = 0xb08b5e, IRON = 0x2b3033, SNOWY = 0xe9eff6, SHADE = 0xc3d2e4, RED = 0xb5412f, WHITE = 0xf1ede2;
const kit = (head, top, bottoms, more) => ({ head, top, bottoms, socks: 'darn-tough', shoes: 'work-boots', gloves: 'none', ...more }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', height: 174, ...o });
// Who is out, and on what. slow: how badly it slides.
const OUT = [
  { on: 'toboggan', slow: 1, kit: kit('pom-beanie', 'fair-isle', 'jeans-rolled'), look: look({ skin: 1, hair: 'long', hairColor: 'auburn', height: 166 }) },
  { on: 'saucer', slow: 1.15, kit: kit('beanie', 'ringer-red', 'overalls'), look: look({ skin: 4, hair: 'shaggy', hairColor: 'dark', height: 143 }) },
  { on: 'shovel', slow: 1.35, kit: kit('mill-cap', 'flannel-green', 'work-pants'), look: look({ skin: 2, hairColor: 'white', beard: 'full', height: 180 }) },
  { on: 'tray', slow: 1.5, kit: kit('beret', 'argyle-sweater', 'dickies-khaki'), look: look({ skin: 5, hair: 'bun', hairColor: 'black', height: 168 }) },
  { on: 'tube', slow: 1.1, kit: kit('pom-beanie', 'flannel-red', 'work-pants'), look: look({ skin: 3, hair: 'curly', hairColor: 'dark', beard: 'stubble', height: 184 }) },
  { on: 'saucer', slow: 1.05, kit: kit('beanie', 'wool-sweater', 'jeans-rolled'), look: look({ skin: 2, hair: 'shaggy', hairColor: 'brown', height: 138 }) },
  { on: 'bath', slow: 1.7, kit: kit('bucket', 'wool-sweater', 'dickies-khaki', { eyes: 'wire-specs' }), look: look({ skin: 1, hair: 'bun', hairColor: 'grey', height: 163 }) },
  { on: 'toboggan', slow: 0.95, kit: kit('cap-green', 'rugby', 'work-pants'), look: look({ skin: 4, hairColor: 'grey', beard: 'moustache', height: 177 }) },
];
// How each sits, its seat over the snow and how far out the feet go.
const SEAT = { toboggan: [0.12, 0.72], saucer: [0.1, 0.42], shovel: [0.08, 0.6], tray: [0.06, 0.55], tube: [0.3, 0.66], bath: [0.16, 0.5] };
export function sled(kind, seed = 1) {
  const k = new Kit(130 + seed);
  if (kind === 'toboggan') { const c = [RED, 0x2f6f7a, 0xe0a83a][seed % 3]; for (let i = 0; i < 5; i++) k.box(0.1, 0.03, 1.45, PALE, (i - 2) * 0.105, 0.05, -0.08); for (let i = 0; i < 5; i++) { k.beam([(i - 2) * 0.105, 0.05, 0.64], [(i - 2) * 0.105, 0.17, 0.82], 0.1, 0.03, PALE); k.beam([(i - 2) * 0.105, 0.17, 0.82], [(i - 2) * 0.105, 0.34, 0.8], 0.1, 0.03, PALE); } for (const z of [-0.65, 0, 0.55]) k.box(0.54, 0.035, 0.07, WOOD, 0, 0.085, z); k.box(0.46, 0.07, 1.0, c, 0, 0.1, -0.2); k.beam([-0.2, 0.34, 0.8], [0, 0.42, 0.35], 0.015, 0.015, 0xd8c7a0); k.beam([0.2, 0.34, 0.8], [0, 0.42, 0.35], 0.015, 0.015, 0xd8c7a0); }
  else if (kind === 'saucer') { const c = [0xc8743f, 0x4d7f8f][seed % 2]; k.tub(0.5, 0.26, 0.13, 14, c, 0, 0.085, 0, { open: true }); k.tub(0.46, 0.25, 0.012, 14, c, 0, 0.045, 0); for (const e of [-1, 1]) k.box(0.05, 0.05, 0.2, IRON, e * 0.47, 0.17, 0); }
  else if (kind === 'shovel') { k.box(0.46, 0.03, 0.42, 0x8b9298, 0, 0.06, -0.05); k.box(0.46, 0.13, 0.03, 0x8b9298, 0, 0.11, -0.26, { r: [-0.3, 0, 0] }); k.beam([0, 0.09, 0.12], [0, 0.42, 1.0], 0.04, 0.04, PALE); k.box(0.16, 0.04, 0.05, PALE, 0, 0.43, 1.02); }
  else if (kind === 'tray') { k.box(0.5, 0.02, 0.38, 0xc4583a, 0, 0.04, 0); for (const z of [-0.19, 0.19]) k.box(0.52, 0.04, 0.02, 0xa8483a, 0, 0.055, z); for (const x of [-0.25, 0.25]) k.box(0.02, 0.04, 0.38, 0xa8483a, x, 0.055, 0); }
  else if (kind === 'tube') { const n = 12; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; k.beam([Math.cos(a) * 0.38, 0.19, Math.sin(a) * 0.38], [Math.cos(b) * 0.38, 0.19, Math.sin(b) * 0.38], 0.27, 0.27, i % 6 ? 0x24262a : 0x3a3f44); } }
  else { k.tub(0.42, 0.3, 0.34, 12, 0xaab4ba, 0, 0.2, 0, { open: true }); k.tub(0.44, 0.44, 0.03, 12, 0x8b9298, 0, 0.375, 0, { open: true }); for (const e of [-1, 1]) k.box(0.05, 0.04, 0.16, IRON, e * 0.45, 0.31, 0); }
  const g = k.done('sled'); g.rotation.order = 'YXZ'; return g;
}

const BUMP = 47.5, bump = s => s < BUMP - 4 || s > BUMP ? 0 : 0.5 * ((s - BUMP + 4) / 4) ** 1.6;      // somebody built it: packed snow and a dustbin lid
export function createHomeSnow({ scene, bike, world, state, stage, sound, toast }) {
  const D = () => state.homeDays ??= {}, flat = (x, z) => world.height(x, z, false), lie = 0.1, group = new THREE.Group(); group.name = 'homeSnow'; group.visible = false; scene.add(group);
  const H = (s, u = 0) => { const p = W.runAt(s, u); return flat(p.x, p.z) + lie + bump(s) * Math.max(0, 1 - Math.max(0, Math.abs(u) - 1.3) * 1.2); }, slope = s => (flat(W.runAt(Math.min(W.RUN_LONG, s + 1)).x, W.runAt(Math.min(W.RUN_LONG, s + 1)).z) - flat(W.runAt(Math.max(0, s - 1)).x, W.runAt(Math.max(0, s - 1)).z)) / 2;
  let built = null, puff = null, folkNear = 0, said = false, night = -1;

  // The run itself: packed snow with a bank thrown up either side, blue in the hollows, ruts down the middle.
  function ribbon() {
    const across = [-4.3, -3.5, -2.9, -2.45, -1.2, -0.4, 0.4, 1.2, 2.45, 2.9, 3.5, 4.3], up = [-0.12, 0.42, 0.5, 0.05, 0, 0.02, 0.02, 0, 0.05, 0.5, 0.42, -0.12], pos = [], col = [], idx = [], A = new THREE.Color(SNOWY), B = new THREE.Color(SHADE), c = new THREE.Color(), n = across.length;
    let r = 0; const cut = [...Array(Math.ceil(W.RUN_LONG / 2) + 1)].map((_, i) => Math.min(W.RUN_LONG - 0.02, i * 2)); cut.push(BUMP - 0.01, BUMP + 0.02); cut.sort((a, b) => a - b);
    for (const s of cut) {
      const end = Math.min(1, s / 5, (W.RUN_LONG - s) / 6 + 0.02), wob = Math.sin(s * 0.9) * 0.5 + Math.sin(s * 0.37 + 1) * 0.5;
      across.forEach((u, j) => { const p = W.runAt(s, u), side = Math.abs(u) > 2.7, y = flat(p.x, p.z) + (side ? up[j] * (0.85 + 0.35 * wob * (j < 6 ? 1 : -1)) * end : up[j] + H(s, u) - flat(p.x, p.z)); pos.push(p.x, y, p.z); c.copy(A).lerp(B, Math.abs(u) < 2.5 && Math.abs(u) > 0.5 && Math.abs(u) < 1.5 ? 0.45 + 0.2 * wob : side ? 0.1 : 0.22); col.push(c.r, c.g, c.b); });
      if (r) for (let j = 0; j + 1 < n; j++) { const a = r * n + j, b = a - n; idx.push(b, a, b + 1, a, a + 1, b + 1); } r++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const q = g.toNonIndexed(); q.computeVertexNormals();
    const m = new THREE.Mesh(q, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); m.receiveShadow = true; m.name = 'sled run'; return m;
  }
  // The barriers, a line of flags at the finish, and a table at the bottom with a pot on it.
  function dressing() {
    const k = new Kit(141), put = (x, z, yaw, f) => k.put(x, flat(x, z), z, [0, yaw], f), end = W.runAt(W.RUN_LONG - 1), start = W.runAt(1);
    const horse = (x, z, yaw, words, ink = 0x2b3033) => put(x, z, yaw, () => { for (const e of [-1, 1]) for (const f of [-1, 1]) k.beam([e * 0.95, 0, f * 0.3], [e * 0.95, 1.05, 0], 0.07, 0.07, WOOD); for (let i = 0; i < 8; i++) k.box(0.3, 0.2, 0.05, i % 2 ? WHITE : 0xe8743a, (i - 3.5) * 0.3, 0.92, 0.03); if (words) k.board(words, 0, 0.55, 0.12, 1.7, 0.3, 0xf1e6c8, ink); k.lamp(0.95, 1.2, 0, 1.2); });
    horse(-33, -20.4, 1.2, 'STREET CLOSED'); horse(-32.2, -23, 1.45); horse(-122.5, 58, Math.PI + 0.1, 'NO CARS. SLEDS'); horse(-118.6, 60.2, Math.PI); horse(-114.8, 60, Math.PI - 0.1);
    for (const [p, words] of [[end, 'THE SQUARE'], [start, 'GO']]) { const s = Math.sin(p.face), c = Math.cos(p.face), q = e => [p.x + c * e * 3.7, p.z - s * e * 3.7]; const [a, b] = [q(-1), q(1)], ya = flat(...a), yb = flat(...b); k.tub(0.05, 0.06, 3.7, 6, WOOD, a[0], ya + 1.75, a[1]); k.tub(0.05, 0.06, 3.7, 6, WOOD, b[0], yb + 1.75, b[1]); k.string([a[0], ya + 3.5, a[1]], [b[0], yb + 3.5, b[1]], 0.25, 12, [RED, 0xe0a83a, WHITE, 0x2f6f7a]); k.put(p.x, (ya + yb) / 2 + 3.62, p.z, [0, p.face + Math.PI], () => k.board(words, 0, 0, 0, words.length * 0.24 + 0.3, 0.42, 0xf1e6c8, RED)); }
    put(-111.3, 47, -Math.PI / 2, () => { k.box(1.9, 0.06, 0.75, PALE, 0, 0.8, 0); for (const e of [-0.85, 0.85]) k.box(0.07, 0.78, 0.6, WOOD, e, 0.39, 0); k.tub(0.24, 0.2, 0.36, 12, 0x8b9298, -0.35, 1.01, 0); k.tub(0.21, 0.21, 0.01, 12, 0x5a3322, -0.35, 1.19, 0); for (let i = 0; i < 6; i++) k.tub(0.05, 0.045, 0.1, 8, [RED, WHITE, 0x2f6f7a][i % 3], 0.2 + (i % 3) * 0.17, 0.88, (i < 3 ? 1 : -1) * 0.14); k.board('COCOA. TAKE ONE', 0, 0.5, 0.33, 1.5, 0.25, 0xf1e6c8, 0x5a3322); });
    // a snowman at the bend, in a bicycle helmet
    put(-54.6, -25.6, 2.5, () => { k.lump(0.62, SNOWY, 0, 0.5, 0, [1, 0.92, 1], 0.02); k.lump(0.45, SNOWY, 0, 1.25, 0, [1, 0.95, 1], 0.02); k.lump(0.31, SNOWY, 0, 1.83, 0, [1, 1, 1], 0.02); k.lump(0.33, 0xe8743a, 0, 2.03, -0.03, [1, 0.6, 1.15], 0.03); k.tub(0.001, 0.045, 0.3, 5, 0xe08a3a, 0, 1.83, 0.4, { r: [Math.PI / 2, 0, 0] }); for (const e of [-1, 1]) { k.lump(0.04, IRON, e * 0.11, 1.92, 0.27); k.beam([e * 0.38, 1.35, 0], [e * 0.95, 1.7 + e * 0.12, 0.2], 0.035, 0.035, WOOD); } for (const y of [1.1, 1.3]) k.lump(0.04, IRON, 0, y, 0.44); });
    const g = k.done('snowday'); return g;
  }
  function build() {
    const run = ribbon(), things = dressing(), plow = buildMachine('plow'); group.add(run, things, plow.g); plow.g.children[2].visible = false; { const [x, z] = [-126.5, 52]; plow.at = { x, y: flat(x, z), z, heading: 2.75, pitch: 0 }; }
    const out = OUT.map((o, i) => { const me = person(o), g = sled(o.on, i); me.rotation.order = 'YXZ'; group.add(me, g); return { ...o, me, g, i, b: { s: i * 26 % 200, u: 0, v: 0, w: 0 }, is: 'walk', t: 0, u: 0, line: (i % 3 - 1) * 1.1 }; });
    // Three who only came to watch, and do not mind being asked.
    const watch = [[-112.6, 44.6, 1.9], [-112.4, 40.6, 1.5], [-53.2, -27.4, -0.4]].map(([x, z, face], i) => { const me = person({ kit: kit(['mill-cap', 'beanie', 'none'][i], ['wool-sweater', 'fair-isle', 'thermal'][i], ['work-pants', 'jeans-rolled', 'overalls'][i]), look: look({ skin: 1 + i * 2, hairColor: ['white', 'dark', 'auburn'][i], hair: ['short', 'bun', 'long'][i], height: 165 + i * 7 }) }); group.add(me); return { me, x, z, face }; });
    const P = new Float32Array(90 * 3).fill(-99), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xf6f9fc, size: 0.13 })); pts.frustumCulled = false; group.add(pts); const V = new Float32Array(90 * 3); let at = 0;
    puff = { throw(x, y, z, n, k = 1) { for (let i = 0; i < n; i++) { const j = at++ % 90 * 3; P[j] = x; P[j + 1] = y; P[j + 2] = z; V[j] = (Math.random() - 0.5) * 3 * k; V[j + 1] = (0.6 + Math.random() * 2) * k; V[j + 2] = (Math.random() - 0.5) * 3 * k; } }, step(dt) { for (let j = 0; j < 270; j += 3) if (P[j + 1] > -50) { V[j + 1] -= 7 * dt; for (let q = 0; q < 3; q++) P[j + q] += V[j + q] * dt; if (V[j + 1] < -3.2) P[j + 1] = -99; } geo.attributes.position.needsUpdate = true; } };
    built = { run, things, plow, out, watch };
  }
  // Where a sled at b sits, and the way it tips.
  function sit(one, g, b, dt, want = {}, kind = 'toboggan') {
    const p = W.runAt(b.s, b.u), y = b.y ?? H(b.s, b.u), pitch = (one.air ?? 0) > 0 ? (one.tip = (one.tip ?? 0) + (0.05 - (one.tip ?? 0)) * Math.min(1, dt * 3)) : (one.tip = Math.atan(-(slope(b.s) + (bump(b.s + 0.4) - bump(b.s - 0.4 > BUMP - 4 ? b.s - 0.4 : b.s)) / 0.8 * 0.8))), yaw = p.face + Math.atan2(b.w, Math.max(3, b.v)) * 0.9 + (b.spin ?? 0), roll = -b.w * 0.05;
    g.position.set(p.x, y, p.z); g.rotation.set(pitch, yaw, roll); const [seat, feet] = SEAT[kind];
    return { p, pitch, roll, want: { x: p.x, y, z: p.z, face: yaw, glide: true, sit: 1, seat, feet: [Math.max(0, seat - 0.08), feet], ...want } };
  }
  const holding = (b, k = 1) => [[-0.13 + 0.05 * b.w * 0.3, 0.55, 0.42 * k], [0.13 + 0.05 * b.w * 0.3, 0.55, 0.42 * k]], hurrah = t => [[-0.36, 1.12 + 0.06 * Math.sin(t * 13), 0.1], [0.36, 1.12 + 0.06 * Math.cos(t * 12), 0.1]];

  // Everybody else: down, a rest in the snow, up again on foot beside the run with the thing on a string.
  function others(dt, p, t, riding) {
    for (const o of built.out) {
      const b = o.b, near = Math.hypot(o.me.position.x - p.x, o.me.position.z - p.z);
      o.me.visible = o.g.visible = near < (o.me.visible ? 125 : 115);
      const cast = near < 55; if (o.cast !== cast) { o.cast = cast; for (const g of [o.me, o.g]) g.traverse(q => { if (q.isMesh) q.castShadow = cast; }); }      // a shadow a hundred yards off is only work
      if (o.is === 'wait') {
        const q = W.runAt(0.8, o.line * 1.4); o.t -= dt; const y = flat(q.x, q.z) + lie; live(o.me, dt, { x: q.x, y, z: q.z, face: q.face, look: null, rest: 1 }); o.me.rotation.x = 0; o.g.position.set(q.x + Math.sin(q.face) * 0.9, y, q.z + Math.cos(q.face) * 0.9); o.g.rotation.set(0, q.face, 0);
        const clear = built.out.every(e => e === o || e.is !== 'slide' || e.b.s > 26) && !(riding && riding.s < 30); if (o.t < 0 && clear) { o.is = 'slide'; Object.assign(b, { s: 0.8, u: o.line, v: W.SLEDS.push * 0.8, w: 0, spin: 0 }); }
      } else if (o.is === 'slide') {
        const steer = Math.max(-1, Math.min(1, (o.line * Math.cos(b.s * 0.03 + o.i) - b.u) * 0.9 + W.runAt(b.s).bend * b.v * b.v * 0.12)); W.stepSled(b, { steer, grade: slope(b.s), bend: W.runAt(b.s).bend }, dt, o.slow); if (o.on === 'saucer' || o.on === 'tube' || o.on === 'bath') b.spin = (b.spin ?? 0) + dt * 0.35 * Math.min(1, b.v / 6) * (o.i % 2 ? 1 : -1);
        const G = H(b.s, b.u); b.vy = (b.vy ?? 0) - 9.8 * dt; b.y = (b.y ?? G) + b.vy * dt; if (b.y <= G) { b.vy = Math.max(b.vy, (G - (b.g ?? G)) / Math.max(dt, 1e-3) * (b.s < BUMP + 1 ? 1 : 0.2)); b.vy = Math.min(b.vy, 2.6); b.y = G; o.air = 0; } else if (b.y > G + 0.12) o.air = 1; b.g = G;
        const q = sit(o, o.g, b, dt, { hands: o.air || o.i % 3 === 1 && b.v > 7 ? hurrah(t + o.i) : holding(b) }, o.on); live(o.me, dt, q.want); o.me.rotation.x = q.pitch - 0.12; o.me.rotation.z = q.roll;
        if (b.v > 4 && Math.random() < dt * b.v && near < 90) puff.throw(q.p.x, q.want.y + 0.1, q.p.z, 2, 0.5); if (b.puff > 0.1) puff.throw(q.p.x, q.want.y + 0.3, q.p.z, 8);
        if (b.v < 0.35 && b.s > 20 || b.s > W.RUN_LONG - 4) { o.is = 'rest'; o.t = 2.5 + Math.random() * 4; act(o.me, Math.random() < 0.6 ? 'laugh' : 'cheer'); b.v = 0; }
      } else if (o.is === 'rest') { const q = sit(o, o.g, { ...b, w: 0, y: undefined }, dt, { look: near < 14 ? [p.x, p.y + 1.4, p.z] : null }, o.on); live(o.me, dt, q.want); if ((o.t -= dt) < 0) { o.is = 'walk'; o.off = b.u; } }
      else {
        // Up the side, on the outside of the bank, one arm back to the string.
        b.s = Math.max(0, b.s - dt * (1.35 + 0.12 * (o.i % 4))); o.off = (o.off ?? 0) + (4.75 - (o.off ?? 0)) * Math.min(1, dt * 0.9); const q = W.runAt(b.s, o.off), back = W.runAt(Math.min(W.RUN_LONG, b.s + 1.5), o.off), y = flat(q.x, q.z) + 0.05; live(o.me, dt, { x: q.x, y, z: q.z, face: q.face + Math.PI, hands: [[-0.2, 0.72, -0.32], null] }); o.me.rotation.x = 0.05; o.me.rotation.z = 0;
        o.g.position.set(back.x, flat(back.x, back.z) + 0.06, back.z); o.g.rotation.set(Math.atan(slope(b.s)), q.face + Math.PI, 0); if (b.s <= 0.8) { o.is = 'wait'; o.t = 1.5 + Math.random() * 4; }
      }
    }
    for (const w of built.watch) { const o = built.out.filter(e => e.is === 'slide').sort((a, b) => Math.hypot(a.me.position.x - w.x, a.me.position.z - w.z) - Math.hypot(b.me.position.x - w.x, b.me.position.z - w.z))[0], q = o?.me.position; const d = q ? Math.hypot(q.x - w.x, q.z - w.z) : 99; live(w.me, dt, { x: w.x, y: flat(w.x, w.z) + 0.05, z: w.z, face: w.face, look: d < 45 ? [q.x, q.y + 0.9, q.z] : null, rest: 3 }); if (d < 6 && Math.random() < dt * 0.6) act(w.me, Math.random() < 0.5 ? 'cheer' : 'wave'); }
  }

  // ---- Your turn. ----
  let mine = null;
  function* ride(S) {
    if (!built) build();
    for (let again = true; again;) {
      yield* S.out(0.45); if (S.g) S.remove(S.g); const g = S.g = sled('toboggan', (D().sleds ?? 0) % 3), b = mine = { s: 1.2, u: 0, v: 0, w: 0, y: H(1.2), vy: 0, g: H(1.2) }; S.add(g); S.bike({ x: S.from.x, z: S.from.z, heading: S.from.heading, lean: -0.12, onStand: true }); D().sleds = (D().sleds ?? 0) + 1;
      const one = {}, cam = (cut = false) => { const p = W.runAt(b.s, b.u * 0.7), a = W.runAt(Math.min(W.RUN_LONG - 0.1, b.s + 8), b.u * 0.4), k = Math.min(1, b.v / 13), back = 4.6 + 1.2 * k, fx = Math.sin(p.face), fz = Math.cos(p.face), px = p.x - fx * back, pz = p.z - fz * back; S.cam([px, Math.max(b.y + 1.75 - 0.35 * k, flat(px, pz) + 1.2), pz], [a.x, flat(a.x, a.z) + 0.85 + (b.y - H(b.s, b.u)) * 0.5, a.z], { fov: 58 + 16 * k, ease: 5.5, cut }); };
      let top = 0, time = 0, off = false, air = 0, best = 0, wind = 0, push = 0; const put = () => { const q = sit(one, g, b, S.dt, { hands: !off ? [[-0.42, 0.3, 0.05], [0.42, 0.3, 0.05]] : air > 0.15 ? hurrah(S.t) : holding(b), look: null }, 'toboggan'); Object.assign(S.me.want, q.want); S.me.pitch = q.pitch - 0.14 * Math.min(1, b.v / 8) + 0.16 * (S.input.fwd > 0 ? 1 : 0); S.me.roll = q.roll - 0.1 * (S.input.steer || 0); return q.p; };
      put(); cam(true); yield* S.in(0.6); S.cue(S.input.pad ? 'Hold ✕ to push off, stick to steer, L2 digs your heels in' : 'W to push off, A D to steer, S digs your heels in');
      while (true) {
        const fwd = S.input.fwd > 0.1, pt = W.runAt(b.s), dt = S.dt; if (!off && fwd) { off = true; b.v = W.SLEDS.push; S.cue(''); sound.whoosh?.(); }
        if (off) { time += dt; const tuck = fwd ? 0.8 : 1; W.stepSled(b, { steer: air > 0.1 ? 0 : -(S.input.steer || 0), brake: S.input.back > 0.1 ? 1 : 0, grade: slope(b.s), bend: pt.bend }, dt, air > 0.1 ? 0.2 : tuck); }
        const G = H(b.s, b.u); b.vy -= 9.8 * dt; b.y += b.vy * dt;
        if (b.y <= G) { if (air > 0.18) { best = Math.max(best, air); puff.throw(g.position.x, G + 0.1, g.position.z, 26, 1.3); sound.land?.(0.5); S.me.act('laugh'); } b.vy = b.s < BUMP + 0.3 ? Math.min(3.1, (G - b.g) / Math.max(dt, 1e-3)) : Math.min(0, (G - b.g) / Math.max(dt, 1e-3)); b.y = G; air = 0; one.air = 0; } else if (b.y > G + 0.06) { air += dt; one.air = air; } b.g = G; top = Math.max(top, b.v);
        const p = put(); cam(); if ((wind -= dt * b.v) < 0 && b.v > 1) { wind = 1.6; sound.tone?.({ noise: true, freq: 500 + b.v * 70, len: 0.3, vol: Math.min(0.09, 0.008 * b.v) }); }
        if (b.v > 3 && air < 0.05) { if (Math.random() < dt * b.v * (1 + 2 * Math.abs(b.w))) puff.throw(p.x, b.y + 0.08, p.z, 2, 0.5 + 0.2 * Math.abs(b.w)); if (S.input.back > 0.1) puff.throw(p.x + Math.sin(p.face) * 0.8, b.y + 0.1, p.z + Math.cos(p.face) * 0.8, 3, 1); } if (b.puff > 0.15) { puff.throw(p.x, b.y + 0.35, p.z, 16); sound.tone?.({ noise: true, freq: 380, len: 0.18, vol: 0.16 }); }
        if (off && (b.s > W.RUN_LONG - 5 || time > 3 && b.v < 0.3) || time > 90 || !off && S.input.leave) break; yield;
      }
      if (!off) break;
      // Over: on your back in the snow, or as good as.
      const feet = US.ft ? Math.round(US.ft(b.s)) : Math.round(b.s * 3.281), rec = D().sledBest ?? 0; D().sledBest = Math.max(rec, top); b.w = 0; const vEnd = b.v; for (let t = 0; t < 1.1; t += S.dt) { b.v = Math.max(0, vEnd * (1 - t / 1.1)); b.s = Math.min(W.RUN_LONG - 0.4, b.s + b.v * S.dt); b.y = H(b.s, b.u); put(); cam(); yield; }
      S.me.act(b.s > W.RUN_LONG - 8 ? 'cheer' : 'laugh'); toast(`${b.s > W.RUN_LONG - 8 ? 'All the way to the square.' : `${feet.toLocaleString('en-US')} feet.`} ${US.mph(top)} mph at the fastest${best > 0.25 ? `, and ${best.toFixed(1)} seconds of not touching anything` : ''}.${rec && top > rec + 0.1 ? ' Your best yet.' : ''}`, 6);
      S.cue(`${S.input.pad ? '△' : 'Enter'}: again  ·  ${S.input.pad ? '✕' : 'Space'}: back to your bike`); again = false;
      const p = W.runAt(b.s, b.u); S.cam([p.x + Math.sin(p.face + 0.7) * 4.4, b.y + 1.5, p.z + Math.cos(p.face + 0.7) * 4.4], [p.x, b.y + 0.7, p.z], { fov: 52, ease: 1.8 });
      for (let t = 0; t < 40; t += S.dt) { put(); if (t > 0.5 && S.input.press) { again = true; break; } if (t > 0.5 && S.input.leave) break; yield; } S.cue('');
    }
    mine = null; yield* S.out(0.45); return S.from;
  }

  return {
    group,
    offers(x, z, add) {
      if (W.held() || !group.visible) return; const a = W.runAt(0.5), b = W.runAt(W.RUN_LONG - 1);
      if (Math.hypot(x - a.x, z - a.z) < 9 || Math.hypot(x - b.x, z - b.z) < 9) add('take a sled down Spoke Street', () => stage.play(ride), { note: 'Somebody’s left a spare', direct: true });
    },
    frame(dt, p, dark, on, free, t) {
      const near = Math.min(Math.hypot(p.x + 60, p.z + 50), Math.hypot(p.x + 100, p.z - 10)); group.visible = on && near < 420;
      if (on && free && !said && near < 160) { said = true; toast('Spoke Street is closed today. It’s full of sleds.', 5); } if (!on) said = false;
      if (!group.visible) return; if (!built) build(); if (Math.abs(dark - night) > 0.03) { night = dark; built.things.userData.night(dark); }
      if (near > 230) { for (const o of built.out) o.me.visible = false; return; } built.things.userData.tick(t);
      built.plow.frame(built.plow.at, t * 1000); others(dt, p, t, mine); puff.step(dt);
    },
    scenes: { ride }, get built() { if (!built) build(); return built; },
  };
}
