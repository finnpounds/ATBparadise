// The gardens drawn and put to work (gardens.js says where everything is, what grows in it and what is said; docs/gardens.md). What grows is baked by plants.js, one mesh a garden, as it is in the month
// it is there, and again when the month moves on. Everything else is one mesh, with the glass, the signs and the lights one each. Far off, only the shapes are left; nothing at all past FAR.
// After dark Perennial is lit from inside: what is in it gives its own colour back, warm, so that it is a lantern from across the bay with no light in the scene for it. No light shafts.
import * as THREE from 'three';
import * as world from './world.js';
import { bakeFlat } from './partMesh.js';
import { put, box, tube, rod, group, merge, shade, hash, sheet } from './slacklineMesh.js';
import { pools, halos } from './homeCountry.js';
import { bakeNow } from './plants.js';
import { LOW } from './flora.js';
import { person, live, act } from './peopleMesh.js';
import { MAPS } from './maps.js';
import { MONTHS } from './seasons.js';
import { quest } from './pay.js';
import { GARDENS, GROWN, YEAR, R, YEWS, MAPLE, LANTERNS, wedge, monthAngle, ringAt, planted, lanternAt, openAt, HULL, BEDS, skin, widthAt, highAt, hullAt, hullIn, potted, NOE, LORNE, SAYS, HOOPS, THAW, WOOD, windAt, smallPlants, creeper } from './gardens.js';

const PI = Math.PI, TAU = PI * 2, FAR = 1100, NEAR = 170, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TIMBER = 0x9a6f45, DARK = 0x5a4432, STONE = 0x8d897f, KERB = 0xb4aa98, IRON = 0x2f3437, CREAM = 0xf3ead6, GREEN = 0x2f5d50, PATH = 0xd8c49e, EARTH = 0x5e4634;
const kindOf = id => GROWN[id] ?? LOW[id], more = (id, y) => ({ kind: kindOf(id), ...(y !== undefined && { y }) });
const geo = (pos, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return g; };

// What stands in Perennial, lit from inside by `glow`: its own colour, warmer.
// After dark (Finn, 2026-12-28: "for lighting at night, think swedish/danish hygge"): small and low and all one gold, windowlight.js's, with dark between.
const GLOW = { value: 0 }, gold = k => [k, 0.4 * k, 0.085 * k], AIR = [1, 0.5, 0.16];
function litInside() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  m.onBeforeCompile = function (s, r) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, r);                    // sky.js gives every material the light there
    s.uniforms.gardenGlow = GLOW; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float gardenGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * gardenGlow * vec3( 1.0, 0.74, 0.42 );');
  };
  return m;
}

// ---- Perennial ----
function hullMesh() {
  const H = GARDENS.hull, root = new THREE.Group(), out = new THREE.Group(), inn = new THREE.Group(), signs = sheet(); root.position.set(H.x, H.y, H.z); root.rotation.y = H.a; root.add(out, inn);
  const L = HULL.L, N = 15, KS = [0, 0.2, 0.42, 0.66, 0.86, 1], low = (u, v) => world.height(...hullAt(u, v), false) - H.y, [dw, dh] = HULL.door;
  // Ribs and stringers, a keel along the top, and the stone it stands on.
  for (let i = 0; i <= N; i++) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) rod(inn, skin(i / N, KS[k], s), skin(i / N, KS[k + 1], s), i % N ? 0.075 : 0.11, i % N ? TIMBER : DARK, 4);
  for (let i = 0; i < N; i++) { for (const s of [-1, 1]) for (const [k, r, c] of [[0, 0.12, DARK], [0.2, 0.035, TIMBER], [0.42, 0.045, TIMBER], [0.66, 0.045, TIMBER], [0.86, 0.035, TIMBER]]) rod(inn, skin(i / N, k, s), skin((i + 1) / N, k, s), r, c, 4); const a = skin(i / N, 1, 1), b = skin((i + 1) / N, 1, 1); rod(out, [0, a[1] + 0.1, a[2]], [0, b[1] + 0.1, b[2]], 0.17, DARK, 4); }
  { const b = skin(1, 1, 1); rod(out, [0, b[1] + 0.12, b[2] - 0.05], [0, b[1] + 0.75, b[2] + 0.85], 0.16, DARK, 4, 0.09); const q = skin(0, 1, 1); rod(out, [0, q[1] + 0.1, q[2]], [0, q[1] + 0.5, q[2] - 0.5], 0.16, DARK, 4, 0.1); }      // the stem and the skeg run on past the glass, as a boat's do
  { const pos = []; for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const f = (t, o) => { const [u, , v] = skin(t, 0, s); return [u + s * o, v]; }, q = (p, y) => [p[0], y, p[1]], A = f(i / N, 0.26), B = f((i + 1) / N, 0.26), a = f(i / N, -0.16), b = f((i + 1) / N, -0.16), ya = Math.min(0, low(...A)) - 0.3, yb = Math.min(0, low(...B)) - 0.3, h = 0.22, quad = (p, q2, r, t) => pos.push(...(s > 0 ? [...p, ...r, ...q2, ...p, ...t, ...r] : [...p, ...q2, ...r, ...p, ...r, ...t]));
      quad(q(A, ya), q(B, yb), q(B, h), q(A, h)); quad(q(A, h), q(B, h), q(b, h), q(a, h)); quad(q(b, -0.1), q(a, -0.1), q(a, h), q(b, h)); }
    put(out, geo(pos), STONE); }
  // The two ends: a frame to ride through, and glass from it out to the last rib.
  const ends = []; for (const t of [0, 1]) { const z = -L / 2 + L * t; for (const s of [-1, 1]) box(inn, 0.16, dh, 0.2, DARK, s * dw, dh / 2, z); box(inn, dw * 2 + 0.16, 0.18, 0.22, DARK, 0, dh, z);
    if (widthAt(t) > 2) for (const s of [-1, 1]) { box(out, widthAt(t) - dw, 0.6, 0.3, STONE, s * (dw + widthAt(t)) / 2, -0.08, z); for (let k = 0; k < 5; k++) { const P = skin(t, KS[k], s), c = Math.min(dw / Math.max(1e-3, Math.abs(P[0])), dh / Math.max(1e-3, P[1])); if (k) rod(inn, [P[0] * c, P[1] * c, z], P, 0.045, TIMBER, 4); ends.push([t, k, s]); } } else for (let k = 0; k < 5; k++) for (const s of [-1, 1]) ends.push([t, k, s]); }
  for (const r of H.ramps) { const s = r.e, z0 = s * L / 2, z1 = s * (L / 2 + r.l + 0.15), w = HULL.way; put(out, geo([[-w, 0, z0], [w, 0, z0], [w, -r.down, z1], [-w, 0, z0], [w, -r.down, z1], [-w, -r.down, z1]].flatMap((p, i, l) => s > 0 ? l[i - i % 3 + 2 - i % 3] : p)), PATH); for (const e of [-1, 1]) rod(out, [e * w, -0.02, z0], [e * w, -r.down, z1], 0.08, DARK, 4); }
  // The glass, a pane to a cell, no two quite the same; it shows more by day where the sky is in it, and at night it is what is lit.
  const pane = [], tint = []; const add = (a, b, c, d, n) => { const k = 0.82 + 0.3 * hash(n), col = new THREE.Color(0xc4e2dc).multiplyScalar(k); pane.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) tint.push(col.r, col.g, col.b); };
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const a = skin(i / N, KS[k], s), b = skin((i + 1) / N, KS[k], s), c = skin((i + 1) / N, KS[k + 1], s), d = skin(i / N, KS[k + 1], s); s > 0 ? add(a, d, c, b, i * 7 + k * 3.3) : add(a, b, c, d, i * 5 + k * 2.1); }
  for (const [t, k, s] of ends) { const p = skin(t, KS[k], s), q = skin(t, KS[k + 1], s), f = P => { const c = Math.min(dw / Math.max(1e-3, Math.abs(P[0])), dh / Math.max(1e-3, P[1]), 1); return [P[0] * c, P[1] * c, P[2]]; }; add(p, q, f(q), f(p), t * 9 + k * 1.7 + s); }
  const glass = new THREE.Mesh(geo(pane, tint), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false, emissive: 0xff9c3c, emissiveIntensity: 0 })); glass.renderOrder = 3; root.add(glass);
  // Inside: boards underfoot, the beds in their timber, each with what the island it is from has for earth.
  for (let i = 0; i < 40; i++) { const z = -L / 2 + (i + 0.5) * L / 40, w = Math.abs(z) < HULL.bay ? 3.9 : HULL.way; box(inn, w * 2, 0.06, L / 40 - 0.03, shade(0xa98a62, 0.88 + 0.2 * hash(i)), 0, -0.02, z); }
  for (const [n, B] of BEDS.entries()) {
    const m = 5, h = HULL.bed, edge = v => widthAt((v + L / 2) / L) - 0.2; box(inn, 0.1, h + 0.06, B.v1 - B.v0, shade(TIMBER, 0.86), B.s * (HULL.way + 0.05), h / 2, (B.v0 + B.v1) / 2); for (const v of [B.v0, B.v1]) { const w = edge(v) - HULL.way; box(inn, w, h + 0.06, 0.1, shade(TIMBER, 0.86), B.s * (HULL.way + w / 2), h / 2, v); }
    const pos = [], P = (i, j) => { const v = B.v0 + (B.v1 - B.v0) * i / m, f = j / 3, u = HULL.way + 0.08 + (edge(v) - HULL.way - 0.1) * f; return [B.s * u, h - 0.05 + 0.22 * f + 0.07 * hash(i * 3 + j * 7 + n), v]; }; for (let i = 0; i < m; i++) for (let j = 0; j < 3; j++) { const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; pos.push(...(B.s > 0 ? [...a, ...b, ...c, ...a, ...c, ...d] : [...a, ...c, ...b, ...a, ...d, ...c])); } put(inn, geo(pos), B.soil);
    const mid = (B.v0 + B.v1) / 2, a = -B.s * PI / 2; signs.add(MAPS[B.from].name.toUpperCase(), B.what, CREAM, GREEN, 1.5, 0.27, B.s * (HULL.way - 0.03), 0.3, mid, a);
  }
  for (let i = 0; i < 9; i++) { const n = i % 2 ? 1 : -1, v = -9 + i * 2.25 + 0.4, u = n * (1.9 + 1.1 * hash(i)), s = 0.16 + 0.22 * hash(i + 4); if (Math.abs(v) < HULL.bay + 0.6) continue; put(inn, new THREE.DodecahedronGeometry(s, 0), i < 3 && n > 0 ? 0xb0764e : 0x4a4648, u, HULL.bed + 0.1, v); }      // stones in the beds
  // Amidships: a bench looking out to sea, a potting table across from it, cans and pots, and the cord.
  box(inn, 0.46, 0.07, 1.9, TIMBER, 3.55, 0.45, 0); for (const z of [-0.8, 0.8]) box(inn, 0.4, 0.42, 0.08, DARK, 3.55, 0.21, z); box(inn, 0.06, 0.5, 1.9, TIMBER, 3.82, 0.8, 0, 0, 0, -0.14);
  box(inn, 0.6, 0.07, 1.3, TIMBER, -3.5, 0.86, 0.75); for (const z of [0.2, 1.3]) for (const x of [-3.72, -3.28]) box(inn, 0.06, 0.84, 0.06, DARK, x, 0.42, z);
  for (let i = 0; i < 7; i++) tube(inn, 0.1, 0.07, 0.17, [0xb5613e, 0xc27048, 0xa3543a][i % 3], -3.6 + 0.2 * (i % 2), i < 5 ? 0.98 : 1.14, 0.3 + (i % 5) * 0.2, 7); tube(inn, 0.13, 0.15, 0.3, 0x5f8a80, -3.2, 0.15, -1.2, 8); rod(inn, [-3.1, 0.12, -1.2], [-2.8, 0.38, -1.2], 0.022, 0x5f8a80, 5);
  const top = highAt(0.5); rod(inn, [-1.5, top - 0.9, 0], [-1.5, 1.55, 0], 0.012, 0xe8dcc0, 4); tube(inn, 0.03, 0.045, 0.14, 0xc8553d, -1.5, 1.5, 0, 6); for (const v of [-9, -3, 3, 8]) rod(inn, [-1.5, highAt((v + 12) / 24) - 0.85, v - 3], [-1.5, highAt((v + 12) / 24) - 0.85, v + 3], 0.03, 0xb08a4a, 5);      // the pipe the rain comes out of
  // Lamps hung down the middle: paper-white by day.
  const bulbs = [], LAMPS = [-9.4, -5.6, -1.9, 1.9, 5.6, 9.2]; for (const [i, v] of LAMPS.entries()) { const y = highAt((v + 12) / 24), drop = 1.15 + 0.35 * (i % 2); rod(inn, [0, y - 0.1, v], [0, y - drop, v], 0.012, IRON, 4); bulbs.push(new THREE.IcosahedronGeometry(0.23, 1).translate(0, y - drop - 0.2, v)); tube(inn, 0.05, 0.09, 0.08, IRON, 0, y - drop + 0.02, v, 6); }
  const lamp = new THREE.Mesh(merge(bulbs), new THREE.MeshBasicMaterial({ color: CREAM })); root.add(lamp);
  signs.add('PERENNIAL', 'of Ardmore', CREAM, GREEN, 2.5, 0.62, 0, dh + 0.62, -L / 2 - 0.12, PI); signs.add('PERENNIAL', '', CREAM, GREEN, 1.7, 0.32, 0, dh + 0.32, L / 2 + 0.12, 0);
  bakeFlat(out); bakeFlat(inn); const inside = litInside(); for (const m of inn.children) { m.material = inside; m.castShadow = true; m.receiveShadow = true; } for (const m of out.children) m.receiveShadow = true; const board = signs.mesh(); board.material.emissive = new THREE.Color(0xffc070); board.material.emissiveMap = board.material.map; board.material.emissiveIntensity = 0; root.add(board);
  // The rain that comes when the cord is pulled.
  const drops = new Float32Array(260 * 6), wet = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(drops, 3)), new THREE.LineBasicMaterial({ color: 0xdcecf0, transparent: true, opacity: 0.55 })), D = Array.from({ length: 260 }, (_, i) => { const v = -11 + 22 * hash(i + 0.3), t = (v + 12) / 24; return { v, u: (hash(i * 1.7) * 2 - 1) * widthAt(t) * 0.86, top: highAt(t) * 0.9, at: hash(i * 2.9) * 4 }; });
  for (const q of D) q.top *= Math.sqrt(Math.max(0.2, 1 - (q.u / widthAt((q.v + 12) / 24)) ** 2)); wet.visible = false; wet.frustumCulled = false; root.add(wet);
  // The light it throws on the grass, and round its lamps.
  const spill = pools([-9, -5, -1, 3, 7].flatMap(v => [-1, 1].map(s => { const [x, z] = hullAt(s * (widthAt((v + 12) / 24) + 1.3), v); return { x, z, r: 8.5, color: gold(0.12) }; })).concat([-1, 1].map(e => { const [x, z] = hullAt(0, e * 15); return { x, z, r: 6, color: gold(0.13) }; })), (x, z) => world.height(x, z, false));
  spill.material.polygonOffsetFactor = -0.5; spill.material.polygonOffsetUnits = -2;      // (or it shows through the floor from inside)
  const halo = halos(LAMPS.map((v, i) => { const y = highAt((v + 12) / 24) - 1.35 - 0.35 * (i % 2), [x, z] = hullAt(0, v); return { x, y: H.y + y, z, r: 2.6, color: AIR, drop: 0, time: i }; }));
  const A = new THREE.Color(), B = new THREE.Color(); let who = null;
  return {
    root, more: [spill, halo], inside, wet, plants: () => BEDS.flatMap((_, i) => potted(i).map(([u, v, s, id]) => { const deep = (Math.abs(u) - HULL.way) / (widthAt((v + 12) / 24) - HULL.way); return [...hullAt(u, v), s, id, more(id, H.y + HULL.bed - 0.02 + 0.2 * deep)]; })),
    // Whoever works in there has the light on them too.
    lit(me) { const m = me.material, q = m.clone(); if (Object.hasOwn(m, 'onBeforeCompile')) { q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; } me.material = q; who = q; },
    look(night, day) { const e = clamp((night - 0.3) / 0.4); who?.emissive?.setRGB(0.2 * e, 0.13 * e, 0.07 * e); GLOW.value = 1.15 * e; glass.material.opacity = 0.28 - 0.1 * e; glass.material.emissiveIntensity = 0.75 * e; board.material.emissiveIntensity = 0.6 * e; lamp.material.color.copy(A.setHex(CREAM)).multiplyScalar(0.35 + 0.65 * day).lerp(B.setHex(0xffc266), e); spill.userData.light(Array(12).fill(e)); halo.userData.light(Array(6).fill(e)); },
    rain(t) { wet.visible = t > 0; if (!wet.visible) return; for (let i = 0; i < D.length; i++) { const q = D[i], y = q.top - ((t * 6.5 + q.at * 3) % q.top), k = i * 6; drops[k] = drops[k + 3] = q.u; drops[k + 1] = y; drops[k + 4] = y - 0.28; drops[k + 2] = drops[k + 5] = q.v; } wet.geometry.attributes.position.needsUpdate = true; wet.material.opacity = 0.55; },
    snow() {},
  };
}

// ---- Once Around ----
// The timetable: what is in, and what is due. Written again when the month turns.
function departures() {
  const c = document.createElement('canvas'); c.width = 768; c.height = 448; const q = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  return { map, write(t, snow) {
    const m = Math.floor(t) % 12, rows = [], due = id => { const ft = kindOf(id).ft; return ft && ((Math.ceil(ft[0]) % 12) + 12) % 12; }, open = id => { const ft = kindOf(id).ft; return ft && [t - 12, t, t + 12].some(v => v >= ft[0] && v < ft[1]); }, all = [0, 1, 2, 3, 4, 5].flatMap(k => [...YEAR[(m + k) % 12].low, ...YEAR[(m + k) % 12].tall]), ids = [...new Set(all)];
    for (const id of ids.filter(open).slice(0, 4)) rows.push([kindOf(id).name, 'IN']); for (const id of ids.filter(id => !open(id) && kindOf(id).ft).sort((a, b) => (due(a) - m + 12) % 12 - (due(b) - m + 12) % 12).slice(0, 7 - rows.length)) rows.push([kindOf(id).name, MONTHS[due(id)].toUpperCase()]);
    q.fillStyle = '#20302c'; q.fillRect(0, 0, 768, 448); q.fillStyle = '#f3ead6'; q.fillRect(0, 0, 768, 66); q.fillStyle = '#20302c'; q.font = '700 38px Georgia, serif'; q.textBaseline = 'middle'; q.textAlign = 'left'; q.fillText('ONCE AROUND', 24, 36); q.textAlign = 'right'; q.font = 'italic 400 30px Georgia, serif'; q.fillText(snow > 0.4 ? 'running through snow' : MONTHS[m], 744, 36);
    rows.forEach(([n, s], i) => { const y = 98 + i * 52; q.fillStyle = i % 2 ? '#263a35' : '#20302c'; q.fillRect(0, y - 26, 768, 52); q.textAlign = 'left'; q.font = '500 31px "Courier New", monospace'; q.fillStyle = '#f3ead6'; q.fillText(n, 24, y, 470); q.textAlign = 'right'; q.fillStyle = s === 'IN' ? '#9fe08a' : '#f0c25a'; q.fillText(s, 744, y); });
    map.needsUpdate = true; } };
}
function ringMesh() {
  const O = GARDENS.ring, root = new THREE.Group(), g = new THREE.Group(), signs = sheet(), y = (x, z) => world.height(x, z, false); root.add(g);
  // The ground: gravel on the ways, dark earth in the beds, in one mesh that lies on the land. The beds hold a little of their month's colour, which is what is left of them from far off.
  const pos = [], col = [], C = new THREE.Color(), cell = (a0, a1, r0, r1, lift, color, n) => { const P = (a, r) => { const [x, z] = ringAt(a, r); return [x, y(x, z) + lift, z]; }, [p, q, s, t] = [P(a0, r0), P(a1, r0), P(a1, r1), P(a0, r1)]; pos.push(...p, ...t, ...s, ...p, ...s, ...q); C.set(color).multiplyScalar(0.965 + 0.07 * hash(n)); for (let i = 0; i < 6; i++) col.push(C.r, C.g, C.b); };
  const ring = (r0, r1, n, m, lift, color) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) cell(O.a0 + i / n * PI * 2, O.a0 + (i + 1) / n * PI * 2, r0 + (r1 - r0) * j / m, r0 + (r1 - r0) * (j + 1) / m, lift, color, i * 3.7 + j * 11); };
  ring(0.6, R.hub, 32, 4, 0.05, PATH); ring(R.path - R.half, R.path + R.half, 96, 4, 0.05, PATH);
  for (const i of [0, 3, 6, 9]) for (let j = 0; j < 6; j++) { const r0 = R.hub - 0.1 + j * 0.95, r1 = r0 + 0.95, w = 0.8, a = monthAngle(i); cell(a - w / (r0 + 0.5), a + w / (r0 + 0.5), r0, r1, 0.045, PATH, i + j); }
  for (const i of [0, 6]) for (let j = 0; j < 8; j++) for (const k of [-1, 0]) { const r0 = R.path + R.half - 0.1 + j * 0.85, r1 = r0 + 0.86, w = 1.42, a = monthAngle(i); cell(a + k * w / r0, a + (k + 1) * w / r0, r0, r1, 0.045, PATH, i + j + k); }
  for (let i = 0; i < 12; i++) for (const outer of [false, true]) { const [r0, r1] = outer ? [R.out0, R.out1] : [R.in0, R.in1], m = outer ? 6 : 5, n = outer ? 9 : 5, F = kindOf((outer ? YEAR[i].tall : YEAR[i].low)[0]).fl?.[0] ?? 0x5f8a48, soil = new THREE.Color(EARTH).lerp(new THREE.Color(F), 0.08).getHex();
    for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) { const ra = r0 + (r1 - r0) * j / m, rb = r0 + (r1 - r0) * (j + 1) / m, [a, b] = wedge(i, (ra + rb) / 2, outer), h = 0.1 + 0.05 * Math.sin((j + 0.5) / m * PI); cell(a + (b - a) * k / n, a + (b - a) * (k + 1) / n, ra, rb, h, soil, i * 31 + j * 5 + k * 1.3); }
    // A kerb of pale stones, set by hand, along the ring's side of each bed and up its ends.
    const stone = (r, a, turn, l) => { const [x, z] = ringAt(a, r), q = i * 7 + r * 13 + a * 91; box(g, l * (0.86 + 0.12 * hash(q)), 0.2, 0.2 + 0.05 * hash(q + 1), shade(KERB, 0.86 + 0.24 * hash(q + 2)), x, y(x, z) + 0.05 + 0.04 * hash(q + 3), z, 0, turn + (hash(q + 4) - 0.5) * 0.08, 0); };
    for (const r of outer ? [r0 - 0.1] : [r0 - 0.1, r1 + 0.1]) { const [a, b] = wedge(i, r, outer), c = Math.round((b - a) * r / 0.5); for (let k = 0; k < c; k++) { const t = a + (b - a) * (k + 0.5) / c; stone(r, t, t, (b - a) * r / c); } }
  }
  const ground = new THREE.Mesh(geo(pos, col), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); ground.receiveShadow = true; root.add(ground);
  // Each month's name on a slate, low, on the ring's own side of its outer bed.
  for (let i = 0; i < 12; i++) { const a = monthAngle(i + 0.5), [x, z] = ringAt(a, R.out0 + 0.12), h = y(x, z); for (const e of [-0.45, 0.45]) rod(g, [x + Math.cos(a) * e, h - 0.1, z - Math.sin(a) * e], [x + Math.cos(a) * e, h + 0.5, z - Math.sin(a) * e], 0.03, DARK, 5); signs.add(MONTHS[i], '', CREAM, 0x33413d, 1.2, 0.215, x - Math.sin(a) * 0.03, h + 0.5, z - Math.cos(a) * 0.03, a + PI, -0.3); box(g, 1.24, 0.25, 0.03, DARK, x + Math.sin(a) * 0.015, h + 0.5, z + Math.cos(a) * 0.015, 0.3, a, 0); }
  // Clipped yews between the months, a cone on a drum, and lanterns at the four corners.
  for (const i of YEWS) { const [x, z] = ringAt(monthAngle(i), 17.2), h = y(x, z), s = 0.92 + 0.16 * hash(i), q = group(g, x, h, z, hash(i) * 3); tube(q, 0.62 * s, 0.68 * s, 0.8 * s, 0x2f5a35, 0, 0.42 * s, 0, 7); tube(q, 0, 0.6 * s, 1.75 * s, 0x37663c, 0, 1.75 * s, 0, 7); }
  const bulbs = [], posts = LANTERNS.map(i => { const [x, z] = lanternAt(i), h = y(x, z); rod(g, [x, h - 0.1, z], [x, h + 1.15, z], 0.035, IRON, 6); tube(g, 0.05, 0.19, 0.12, IRON, x, h + 1.52, z, 6); tube(g, 0.13, 0.13, 0.04, IRON, x, h + 1.16, z, 6); bulbs.push(new THREE.CylinderGeometry(0.1, 0.1, 0.27, 6).translate(x, h + 1.32, z)); return { x, y: h + 1.32, z }; });
  // The seat round the tree, six-sided, looking out over the year; and the board, on two posts.
  for (const q of O.seats) { const s = group(g, q.x, q.y - 0.45, q.z, q.a); box(s, 1.75, 0.07, 0.46, TIMBER, 0, 0.44, 0); for (const e of [-0.6, 0.6]) box(s, 0.09, 0.44, 0.36, DARK, e, 0.21, 0); box(s, 1.45, 0.4, 0.05, TIMBER, 0, 0.78, -0.24, -0.16); }
  const D = departures(); { const { x, z, a, y: h } = O.board, q = group(g, x, h, z, a); for (const e of [-1.32, 1.32]) { box(q, 0.12, 2.5, 0.12, DARK, e, 1.2, 0); } box(q, 2.6, 1.56, 0.1, GREEN, 0, 1.62, 0); box(q, 3, 0.1, 0.62, GREEN, 0, 2.52, 0, 0.12); for (const e of [0, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.43), new THREE.MeshLambertMaterial({ map: D.map, emissive: 0xffc070, emissiveMap: D.map, emissiveIntensity: 0.12 })); m.position.set(x + Math.sin(a) * (e ? -0.06 : 0.06), h + 1.62, z + Math.cos(a) * (e ? -0.06 : 0.06)); m.rotation.y = a + e * PI; root.add(m); (D.faces ??= []).push(m.material); } }
  { const a = monthAngle(0) + 2.1 / R.edge, [x, z] = ringAt(a, R.edge - 0.2), h = y(x, z); for (const e of [-1.18, 1.18]) rod(g, [x + Math.cos(O.a0) * e, h - 0.1, z - Math.sin(O.a0) * e], [x + Math.cos(O.a0) * e, h + 1.35, z - Math.sin(O.a0) * e], 0.05, DARK, 6); signs.add('ONCE AROUND', 'a garden, by the month', CREAM, GREEN, 2.5, 0.62, x, h + 1.05, z, O.a0, 0, 0, true); }
  bakeFlat(g); for (const m of g.children) m.castShadow = m.receiveShadow = true; const board = signs.mesh(); board.material.side = THREE.DoubleSide; root.add(board);
  const lamp = new THREE.Mesh(merge(bulbs), new THREE.MeshBasicMaterial({ color: CREAM })), spill = pools(posts.map(p => ({ x: p.x, z: p.z, r: 4.6, color: gold(0.5) })), (x, z) => y(x, z) + 0.06), halo = halos(posts.map((p, i) => ({ ...p, r: 1.5, color: AIR, drop: 0, time: i }))); root.add(lamp); const A = new THREE.Color(), B = new THREE.Color();
  return {
    root, more: [spill, halo], plants: () => YEAR.flatMap((_, i) => planted(i).map(([x, z, s, id]) => [x, z, s, id, more(id, y(x, z) + 0.07)])).concat([[O.x, O.z, MAPLE[1], MAPLE[0], more(MAPLE[0], y(O.x, O.z))]]), board: D,
    look(night, day) { const e = clamp((night - 0.35) / 0.35); lamp.material.color.copy(A.setHex(CREAM)).multiplyScalar(0.3 + 0.7 * day).lerp(B.setHex(0xffc266), e); spill.userData.light(Array(4).fill(e)); halo.userData.light(Array(4).fill(e)); for (const m of D.faces) m.emissiveIntensity = 0.1 + 0.4 * e; },
    snow(k) { ground.material.color.setScalar(1 + 0.6 * k); },
  };
}

// ---- Hoops, First to Thaw and Blue Floor ----
// The ground of a small one, laid on the land in rings of cells: `color(u, v, ring)` for each, or null for none.
const onLand = (pos, col) => { const m = new THREE.Mesh(geo(pos, col), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; return m; };
function cells(o, at, I, J, color, lift) {
  const pos = [], col = [], C = new THREE.Color(), P = (i, j) => { const [u, v] = at(i, j), [x, z] = o.at(u, v); return [x, world.height(x, z, false) + lift, z]; };
  for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) { const c = color(i, j); if (c == null) continue; const [a, b, d, e] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; pos.push(...a, ...b, ...d, ...a, ...d, ...e); C.set(c).multiplyScalar(0.96 + 0.08 * hash(i * 3.1 + j * 7.7)); for (let k = 0; k < 6; k++) col.push(C.r, C.g, C.b); }
  return onLand(pos, col);
}
const discOf = (o, rings, n, color, lift = 0.045) => cells(o, (i, j) => { const a = j / n * TAU, r = rings[i] * (i === rings.length - 1 ? 1 + 0.03 * Math.sin(a * 5) : 1); return [Math.sin(a) * r, Math.cos(a) * r]; }, rings.length - 1, n, (i, j) => color((rings[i] + rings[i + 1]) / 2, Math.atan2(Math.sin((j + 0.5) / n * TAU), Math.cos((j + 0.5) / n * TAU))), lift);
const things = k => smallPlants(k).map(([x, z, s, id]) => [x, z, s, id, more(id, world.height(x, z, false) + 0.02)]);
function boardAt(g, signs, o, u, v, a, name, under, w = 1.6) { const [x, z] = o.at(u, v), h = world.height(x, z, false), c = Math.cos(a), s = Math.sin(a); for (const e of [0.07 - w / 2, w / 2 - 0.07]) rod(g, [x + c * e, h - 0.1, z - s * e], [x + c * e, h + 1.15, z - s * e], 0.045, DARK, 6); signs.add(name, under, CREAM, GREEN, w, 0.5, x, h + 0.92, z, a, 0, 0, true); }
const done = (g, signs) => { bakeFlat(g); for (const m of g.children) m.castShadow = m.receiveShadow = true; const b = signs.mesh(); b.material.side = THREE.DoubleSide; return b; };
// Small lanterns stood on the ground, lit at dusk: [x, z] each, over y if they stand on something.
function lanterns(g, root, at) {
  const bulbs = at.map(([x, z, y = world.height(x, z, false)]) => { tube(g, 0.09, 0.1, 0.05, IRON, x, y + 0.03, z, 7); tube(g, 0.02, 0.11, 0.08, IRON, x, y + 0.33, z, 7); return new THREE.CylinderGeometry(0.07, 0.08, 0.24, 7).translate(x, y + 0.17, z); }), A = new THREE.Color(), B = new THREE.Color();
  const lamp = new THREE.Mesh(merge(bulbs), new THREE.MeshBasicMaterial({ color: CREAM })), spill = pools(at.map(([x, z]) => ({ x, z, r: 2.6, color: gold(0.42) })), (x, z) => world.height(x, z, false) + 0.09), halo = halos(at.map(([x, z, y = world.height(x, z, false)], i) => ({ x, y: y + 0.17, z, r: 1.1, color: AIR, drop: 0, time: i }))); root.add(lamp);
  return { more: [spill, halo], look(night, day) { const e = clamp((night - 0.3) / 0.35); lamp.material.color.copy(A.setHex(CREAM)).multiplyScalar(0.35 + 0.65 * day).lerp(B.setHex(0xffc266), e); for (const m of [spill, halo]) m.userData.light(Array(at.length).fill(e)); } };
}
function hoopsMesh() {
  const o = GARDENS.hoops, root = new THREE.Group(), g = new THREE.Group(), signs = sheet(), RIM = [0x9aa2a6, 0xb4b8b8, 0x6f7a80, 0x8a5a44], bells = []; root.add(g);
  for (let i = 0; i < HOOPS.n; i++) { const v = (i - (HOOPS.n - 1) / 2) * HOOPS.gap, [x, z] = o.at(0, v), y = world.height(x, z, false), P = k => { const a = PI * k, [X, Z] = o.at(-Math.cos(a) * HOOPS.w, v); return [X, y + HOOPS.h * Math.sin(a) ** 0.7 - (k % 1 ? 0 : 0.2), Z]; }; for (let k = 0; k < 14; k++) rod(g, P(k / 14), P((k + 1) / 14), 0.04, RIM[i % 4], 5);
    rod(g, [x, y + HOOPS.h, z], [x, y + HOOPS.h - 0.24, z], 0.01, IRON, 4); tube(g, 0.045, 0.085, 0.08, 0xc99a3a, x, y + HOOPS.h - 0.27, z, 8); bells.push(v); }
  boardAt(g, signs, o, 2.6, -HOOPS.n * HOOPS.gap / 2 - 1.6, o.a + PI, 'HOOPS', 'as fast as you like');
  const lit = lanterns(g, root, [-5.25, -1.75, 1.75, 5.25].map((v, i) => o.at((i % 2 ? 1 : -1) * (HOOPS.w - 0.22), v * HOOPS.gap / 1.75)));
  root.add(done(g, signs)); return { root, ...lit, bells, plants: () => [...things('hoops'), ...creeper().map(([x, z, s, h]) => [x, z, s, 'creeper', more('creeper', world.height(x, z, false) + h)])], snow() {} };
}
function thawMesh() {
  const o = GARDENS.thaw, root = new THREE.Group(), g = new THREE.Group(), signs = sheet(), y = (x, z) => world.height(x, z, false), Y = o.y, W = THAW.wide, WARM = [0xc8a884, 0xb89474, 0xd4b896, 0xb08a6e, 0xc09c80]; root.add(g);
  const at = (a, r) => o.at(Math.sin(a) * r, Math.cos(a) * r), curve = (r0, r1, y0, y1, a0, a1, n, c) => { const pos = [], p = (a, r, h) => { const [x, z] = at(a, r); return [x, h, z]; }, quad = (a, b, d, e) => pos.push(...a, ...b, ...d, ...a, ...d, ...e); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; quad(p(a, r1, y0), p(b, r1, y0), p(b, r1, y1), p(a, r1, y1)); quad(p(b, r0, y0), p(a, r0, y0), p(a, r0, y1), p(b, r0, y1)); quad(p(a, r0, y1), p(a, r1, y1), p(b, r1, y1), p(b, r0, y1)); } quad(p(a0, r0, y0), p(a0, r1, y0), p(a0, r1, y1), p(a0, r0, y1)); quad(p(a1, r1, y0), p(a1, r0, y0), p(a1, r0, y1), p(a1, r1, y1)); put(g, geo(pos), c); };
  // The wall, course on course, highest at its back and stepping down to its ends, with a cap; the seat along it, warm boards on stone.
  for (let j = 0; j < 7; j++) { const top = 0.32 * (j + 1), w = W * (j < 4 ? 1 : 1 - 0.13 * (j - 3)), n = 22; for (let i = 0; i < n; i++) { const a = PI + ((i + (j % 2) * 0.5) / n - 0.5) * 2 * w, b = Math.min(PI + w, a + 2 * w / n - 0.012), q = i * 3.1 + j * 7.7; if (a >= PI + w - 0.02) continue; curve(THAW.r - 0.25 - 0.05 * hash(q), THAW.r + 0.25 + 0.05 * hash(q + 1), Y + top - 0.34 - (j ? 0 : 0.4), Y + top, a, b, 1, shade(WARM[Math.floor(hash(q + 2) * 5)], 0.92 + 0.16 * hash(q + 3))); } }
  curve(5.55, 6.35, Y - 0.3, Y + 0.38, PI - 1.02, PI + 1.02, 18, 0xa88c74); for (let i = 0; i < 24; i++) { const a = PI + ((i + 0.5) / 24 - 0.5) * 2.04, [x, z] = at(a, 5.92); box(g, 0.47, 0.07, 0.86, shade(TIMBER, 0.95 + 0.2 * hash(i)), x, Y + 0.42, z, 0, o.a + a, 0); }
  // Lanterns on the seat's back, one to each place between two.
  const bulbs = [], posts = [-2, -1, 0, 1, 2].map(k => { const a = PI + k * 0.42, [x, z] = at(a, THAW.r - 0.42), h = Y + 1.32; box(g, 0.34, 0.05, 0.24, 0x8a6a54, x, h - 0.17, z, 0, o.a + a, 0); bulbs.push(new THREE.CylinderGeometry(0.08, 0.09, 0.26, 7).translate(x, h, z)); tube(g, 0.02, 0.11, 0.08, IRON, x, h + 0.17, z, 7); return { x, y: h, z }; });
  boardAt(g, signs, o, 3.2, 8, o.a, 'FIRST TO THAW', 'sit down, it is warm', 2.3);
  root.add(discOf(o, [0, 1.6, 3.4, THAW.floor, 6, 7.1], 48, (r, a) => r < THAW.floor || Math.abs(a) < 0.27 || Math.abs(a) > 1.32 ? 0xcdb28e : EARTH, 0.05)); root.add(done(g, signs));
  const lamp = new THREE.Mesh(merge(bulbs), new THREE.MeshBasicMaterial({ color: CREAM })), spill = pools([...posts.map(p => ({ x: p.x, z: p.z, r: 3.2, color: gold(0.42) })), { x: o.x, z: o.z, r: 6, color: gold(0.16) }], (x, z) => y(x, z) + 0.05), halo = halos(posts.map((p, i) => ({ ...p, r: 1.6, color: AIR, drop: 0, time: i }))), A = new THREE.Color(), B = new THREE.Color(); root.add(lamp);
  return { root, more: [spill, halo], bare: true, plants: () => things('thaw'), snow() {}, look(night, day) { const e = clamp((night - 0.3) / 0.35); lamp.material.color.copy(A.setHex(CREAM)).multiplyScalar(0.35 + 0.65 * day).lerp(B.setHex(0xffc266), e); spill.userData.light(Array(6).fill(e)); halo.userData.light(Array(5).fill(e)); } };
}
function woodMesh() {
  const o = GARDENS.wood, root = new THREE.Group(), g = new THREE.Group(), signs = sheet(); root.add(g);
  const [q] = o.seats, s = group(g, q.x, q.y - 0.45, q.z, q.a); box(s, 1.7, 0.1, 0.42, 0xb8a48a, 0, 0.42, 0); for (const e of [-0.6, 0.6]) tube(s, 0.17, 0.19, 0.42, 0xe8e4dc, e, 0.18, 0, 7);      // a plank on two birch logs
  boardAt(g, signs, o, -1.9, -WOOD.r - 0.4, o.a + PI, 'BLUE FLOOR', 'best in May'); const floor = discOf(o, [0, 2, 4, 6, 8, 10, 12, 14, 16, WOOD.r + 0.6], 60, () => 0x4f6a38),
    path = cells(o, (i, j) => { const v = (i / 48 - 0.5) * 2 * (WOOD.r + 0.4); return [windAt(v) + (j - 1) * (0.95 + 0.16 * hash(i * 2.3 + j)), v]; }, 48, 2, () => 0xb39c78, 0.075); path.material.polygonOffsetFactor = -4;
  const lit = lanterns(g, root, [[...o.at(windAt(3) - 2.6, 4.25)], [...o.at(windAt(-9) + 1.5, -9)], [...o.at(windAt(11) + 1.5, 11)]]);
  root.add(floor, path, done(g, signs));
  return { root, ...lit, plants: () => things('wood'), snow(k, t) { path.material.color.setScalar(1 + 1.4 * k); const b = clamp(1 - Math.abs(t - 2.1) / 1.1); floor.material.color.setRGB(1 + 1.4 * k + 0.1 * b, 1 + 1.4 * k - 0.12 * b, 1 + 1.4 * k + 2.4 * b); } };      // (between the flowers, what the eye makes of more of them)
}

// Butterflies: two triangles each, one mesh, over whatever is out.
function butterflies(n) {
  const p = new Float32Array(n * 18), c = [], g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { const q = new THREE.Color([0xf4a028, 0xf6efe0, 0x6a9ae0, 0xf6d84a, 0xe0603a][i % 5]); for (let k = 0; k < 6; k++) c.push(q.r, q.g, q.b); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false; m.visible = false;
  return { mesh: m, fly(t, spots, day) { m.material.color.setScalar(0.25 + 0.75 * day); for (let i = 0; i < n; i++) { const s = spots[(i + Math.floor(t / 11 + i * 0.37)) % spots.length], o = i * 2.4, r = 0.7 + 0.5 * Math.sin(t * 0.31 + o), x = s[0] + Math.sin(t * 0.8 + o) * r, z = s[2] + Math.cos(t * 0.63 + o * 1.3) * r, y = s[1] + 0.3 * Math.sin(t * 1.7 + o), a = t * 0.7 + o, f = 0.25 + 0.6 * Math.abs(Math.sin(t * 11 + o)), S = Math.sin(a), C = Math.cos(a), w = 0.085;
    for (const e of [0, 1]) { const k = i * 18 + e * 9, q = e ? 1 : -1, X = Math.cos(f) * w * q, Y = Math.sin(f) * w; p.set([x + S * 0.06, y, z + C * 0.06, x - S * 0.05, y, z - C * 0.05, x + C * X, y + Y, z - S * X], k); } } g.attributes.position.needsUpdate = true; } };
}

export function createGardens(d) {
  const { scene, camera, state } = d, parts = []; let t = 0, wet = 0, under = false, wetWas = 0;
  const S = state.gardens ??= {}, you = () => d.activities.walker()?.position ?? d.bike, riding = () => !d.activities.walker();
  if (GARDENS.hull) parts.push({ id: 'hull', at: GARDENS.hull, M: hullMesh(), who: { ...NOE, at: hullAt(NOE.u, NOE.v), a: GARDENS.hull.a + PI / 2, y: GARDENS.hull.y, say: SAYS.noe(MAPS.volcano.name) }, n: 'Perennial', what: 'a warm garden in a boat turned over' });
  if (GARDENS.ring) { const O = GARDENS.ring, [x, z, a] = O.lorne; parts.push({ id: 'ring', at: O, M: ringMesh(), who: { ...LORNE, at: [x, z], a, y: world.height(x, z, false) + 0.05, say: d.story ? SAYS.loop : SAYS.lorne }, n: 'Once Around', what: 'a garden, by the month' }); }
  for (const [id, make, n, what] of [['hoops', hoopsMesh, 'Hoops', 'a tunnel to ring your way through'], ['thaw', thawMesh, 'First to Thaw', 'a warm wall in the snow'], ['wood', woodMesh, 'Blue Floor', 'birches, and bluebells in spring']]) if (GARDENS[id]) parts.push({ id, at: GARDENS[id], M: make(), who: null, n, what });
  const kept = id => parts.find(P => P.id === id).who;
  for (const P of parts) { scene.add(P.M.root, ...P.M.more); if (d.mirror !== undefined) P.M.root.traverse(o => { if (o.isMesh) o.layers.enable(d.mirror); }); for (const s of P.at.seats ?? []) d.activities.seats.push(s); P.fly = butterflies(P.id === 'ring' ? 9 : 5); scene.add(P.fly.mesh); P.M.root.updateMatrixWorld(true); }
  const pay = what => { if (!d.story) d.earn(quest(1), what); };                      // (Story mode has no quest of it)
  const say = (w, words) => { d.speak(w.n, words); w.talk = 1.4 + words.length * 0.05; };
  const lookOf = P => { const L = d.look(P.at.x, P.at.z); return `${Math.round(L.t * 2)}|${Math.round((L.snow ?? 0) * 3)}|${Math.round(L.leaves * 4)}|${Math.round(L.turn * 4)}`; }, EARLY = { at: (x, z) => { const L = d.look(x, z); return { ...L, turn: L.t > 6.3 && L.t < 9 ? 1 : L.turn }; } }, WARM = { at: () => ({ leaves: 1, turn: 0, fresh: 0, snow: 0, t: 4.5 }) };
  function grow(P) {
    const key = P.id === 'hull' ? 'warm' : lookOf(P); if (P.grown === key) return; P.grown = key; if (P.plants) { scene.remove(P.plants); P.plants.geometry.dispose(); }
    P.plants = bakeNow(P.M.plants(), P.id === 'hull' ? WARM : P.M.bare ? { at: (x, z) => ({ ...d.look(x, z), snow: 0 }) } : P.id === 'hoops' ? EARLY : { at: d.look }); if (P.M.inside) { P.plants.material = P.M.inside; P.plants.castShadow = false; } if (d.mirror !== undefined) P.plants.layers.enable(d.mirror); scene.add(P.plants);
    if (P.id === 'ring') { const L = d.look(P.at.x, P.at.z), m = Math.floor(L.t) % 12; P.M.board.write(L.t, L.snow ?? 0); P.spots = [m, m, (m + 1) % 12].flatMap(i => [8, 14].map(r => { const [x, z] = ringAt(monthAngle(i + 0.5), r); return [x, world.height(x, z, false) + 1, z]; })); P.air = !(L.snow > 0.1) && L.t > 0.8 && L.t < 8.4; }
    else if (P.id === 'wood') { const t = d.look(P.at.x, P.at.z).t; P.spots = [-10, -3, 4, 11].map(v => { const [x, z] = P.at.at(v % 2 ? 4 : -4, v); return [x, world.height(x, z, false) + 0.8, z]; }); P.air = t > 1 && t < 7; } else if (P.id === 'hull') { P.spots = BEDS.map(B => { const [x, z] = hullAt(B.s * 2.1, (B.v0 + B.v1) / 2); return [x, P.at.y + 1.75, z]; }); P.air = true; }
  }
  // Round the ring, on a bike or on foot, twelve months one after the other: that's a year.
  const lap = { last: null, sum: 0 };
  function round(p) {
    const O = GARDENS.ring, r = Math.hypot(p.x - O.x, p.z - O.z); if (Math.abs(r - R.path) > R.half + 0.7) { lap.last = null; lap.sum = 0; return; }
    const a = Math.atan2(p.x - O.x, p.z - O.z); if (lap.last !== null) lap.sum += Math.atan2(Math.sin(a - lap.last), Math.cos(a - lap.last)); lap.last = a; if (Math.abs(lap.sum) < PI * 2) return;
    const back = lap.sum < 0, w = kept('ring'); lap.sum = 0; lap.n = (lap.n ?? 0) + 1; const first = !S.round; if (first) { S.round = 1; pay('Once around the year'); d.save(); } if (w.me) act(w.me, 'wave');
    if ((first || lap.n < 4) && !(d.story && back)) say(w, back ? ['That’s last year you’re in.', 'And the year before.', 'You’ll be young again.'][Math.min(2, lap.n - 1)] : ['Happy new year.', 'And another.', 'They do go by.'][Math.min(2, lap.n - 1)]);
  }
  // Under a hoop, its bell: up the scale one way, down it the other, as fast as you go.
  const SCALE = [0, 2, 4, 7, 9]; let under0 = null;
  function chime(P, p) { const o = P.at, s = Math.sin(o.a), c = Math.cos(o.a), u = (p.x - o.x) * c - (p.z - o.z) * s, v = (p.x - o.x) * s + (p.z - o.z) * c, i = Math.floor(v / HOOPS.gap + HOOPS.n / 2 + 0.5), on = Math.abs(u) < HOOPS.w && Math.abs(v) < HOOPS.n * HOOPS.gap / 2 + 1; if (on && under0 !== null && i !== under0) { const k = clamp(Math.max(i, under0) - 1, 0, HOOPS.n - 1); d.sound.ting?.(523.25 * 2 ** ((SCALE[k % 5] + 12 * Math.floor(k / 5)) / 12), 0.09); } under0 = on ? i : null; }
  // The rain at eleven: fourteen seconds of it, warm, with its own sound.
  function rain() { if (wet > 0) return; wet = 14; const w = kept('hull'); if (w.me) act(w.me, 'nod'); if (!S.rain) { S.rain = 1; pay('Rain at eleven'); d.save(); }
    const k = d.sound.desk?.(); if (!k) return; const { ctx, out, hiss } = k, now = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = hiss; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 0.5; v.gain.setValueAtTime(0, now); v.gain.linearRampToValueAtTime(0.05, now + 1.2); v.gain.setValueAtTime(0.05, now + 11.5); v.gain.linearRampToValueAtTime(0, now + 14); s.connect(f).connect(v).connect(out); s.start(); s.stop(now + 14.1); }
  const chat = P => { const w = P.who; w.i ??= 0; if (P.id === 'hull' && 1 - d.day().day > 0.6 && !w.told) { w.told = true; return say(w, SAYS.night); } say(w, w.say[w.i++ % w.say.length]); };
  // The label on the bed in front of you: one of what grows there, another each time.
  const read = (key, ids) => () => { const i = (lap[key] = (lap[key] ?? -1) + 1) % ids.length, K = kindOf(ids[i]); d.speak(K.name, K.note); d.sound.page?.(); };

  return {
    list: parts, rain, get under() { return under; }, growAll: () => parts.forEach(grow),
    roofs: () => GARDENS.hull ? [{ a: hullAt(0, -HULL.L / 2), len: HULL.L, heading: GARDENS.hull.a, ya: GARDENS.hull.y, yb: GARDENS.hull.y, w: 8.4 }] : [],
    marks: () => d.story ? [] : parts.map(P => ({ x: P.at.x, z: P.at.z, color: '#4f8a4a', icon: '🌷', kind: 'places', label: `${P.n}: ${P.what}` })),
    here(x, z) {
      const out = [], add = (q, reach, name, words, label, go) => { if (q < reach) out.push({ q, name, say: words, label, go }); };
      for (const P of parts) {
        if (Math.hypot(P.at.x - x, P.at.z - z) > 24) continue; const w = P.who; if (w?.me?.visible) add(Math.hypot(w.at[0] - x, w.at[1] - z), 2.4, w.n, `talks to ${w.n}`, `talk to ${w.n}`, () => chat(P));
        if (P.id === 'hull') { const [u, v] = hullIn(x, z); if (wet <= 0) add(Math.hypot(u + 1.5, v) * 0.7, 1.1, 'Rain', 'pulls the cord', 'pull the cord', rain); if (Math.abs(u) < HULL.way + 0.2) for (const [i, B] of BEDS.entries()) if (v > B.v0 && v < B.v1 && B.s * u > 0.35) add(1.9, 2, MAPS[B.from].name, 'reads a label', 'read a label', read(`h${i}`, B.grow.map(q => q[0]))); }
        else if (P.id === 'ring') { const r = Math.hypot(x - P.at.x, z - P.at.z), i = Math.floor((((Math.atan2(x - P.at.x, z - P.at.z) - P.at.a0) % (PI * 2) + PI * 2) % (PI * 2)) / (PI / 6)) % 12; if (r > R.path + 0.35 && r < R.out0 + 0.5) add(2.1, 2.2, MONTHS[i], 'reads a label', `read a ${MONTHS[i]} label`, read(`o${i}`, YEAR[i].tall)); else if (r > R.in1 - 0.2 && r < R.path - 0.35) add(2.1, 2.2, MONTHS[i], 'reads a label', `read a ${MONTHS[i]} label`, read(`i${i}`, YEAR[i].low)); }
      }
      return out.sort((a, b) => a.q - b.q);
    },
    // lent: a story's scene has the world, so nobody is out and nothing answers.
    world(dt, lent = false) {
      t += dt; const p = you(), sky = d.day(); under = false; if (wet > 0) wet -= dt;
      for (const P of parts) {
        const M = P.M, w = P.who, away = Math.hypot(camera.position.x - P.at.x, camera.position.z - P.at.z), seen = away < FAR; M.root.visible = seen; for (const o of M.more) if (!seen) o.visible = false; if (!seen) continue;
        M.look(1 - sky.day, sky.day); if (away < NEAR) grow(P); if (P.plants) P.plants.visible = away < NEAR + 20; const L = d.look(P.at.x, P.at.z); M.snow(clamp(L.snow ?? 0), L.t);
        P.fly.mesh.visible = away < 45 && !!P.air && !!P.spots && sky.day > 0.35; if (P.fly.mesh.visible) P.fly.fly(t, P.spots, sky.day);
        if (lent) { if (w?.me) w.me.visible = false; continue; }
        if (w) { const near = Math.hypot(w.at[0] - p.x, w.at[1] - p.z), here = near < 70; if (here && !w.me) { w.me = person({ kit: w.kit, look: w.look }); if (P.M.lit) P.M.lit(w.me); scene.add(w.me); } if (w.me) { w.me.visible = here; if (here) { w.talk = Math.max(0, (w.talk ?? 0) - dt); if (near < 6 && !w.met) { w.met = true; act(w.me, 'wave'); } if (near > 30) w.met = false; live(w.me, dt, { x: w.at[0], y: w.y, z: w.at[1], face: w.a, look: near < 6 ? [p.x, (p.y ?? w.y) + 1.5, p.z] : null, talk: w.talk > 0 }); } } }
        if (P.id === 'hull') { const [u, v] = hullIn(camera.position.x, camera.position.z); under = Math.abs(v) < HULL.L / 2 && Math.abs(u) < widthAt((v + 12) / 24); if (wet > 0 || wetWas > 0) M.rain(wet); wetWas = wet; } else if (P.id === 'hoops') chime(P, p); else if (P.id === 'ring') { round(p); const r = Math.hypot(p.x - P.at.x, p.z - P.at.z); if (riding() && (r > R.out0 + 0.8 && r < R.out1 - 0.8 || r > R.in0 + 0.8 && r < R.in1 - 0.8)) { const A = ((Math.atan2(p.x - P.at.x, p.z - P.at.z) - P.at.a0) % (PI * 2) + PI * 2) % (PI * 2), f = A % (PI / 6) * r; if (f > 1.7 && f < PI / 6 * r - 1.7 && !(t < (lap.told ?? 0))) { lap.told = t + 25; say(w, `Mind the ${MONTHS[Math.floor(A / (PI / 6)) % 12]}.`); } } }
      }
    },
  };
}
