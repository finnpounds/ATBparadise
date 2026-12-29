// Draws the mountain with a cave in it (cavern.js) and rides it: cave.html, for looking at on localhost only. The trial for The Big Ring's second
// draft (docs/four-winds.md). The rock is one mesh, inside and out, made from the grid; how much daylight finds its way to each bit of it is
// worked out once, by letting light seep in from the openings (seep), and the sun itself falls through them with real shadows. No beams are drawn.
import * as THREE from 'three';
import * as C from './cavern.js';
import { normalise, PRESETS } from './catalogue.js';
import { openSet } from './second/props.js';
import { rideKit } from './second/little.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const { CELL, X0, Y0, Z0, NX, NY, NZ, HALL, SEA } = C, SKY = 0xa9cde6, SUN = V(-0.08, 0.9, 0.42).normalize();

// ---- Daylight: on a coarse lattice of the air, full where it can see straight up, then shared out between neighbours; rock gives some of it back ----
const LAMPS = [[-86, 28.4, 21], [-72.5, 26.8, 38], [50.5, 21.3, 59], [53, 18.8, 30], [40, 15.4, -19.5], [2, 9.6, -37], [-31, 7, -21], [-14.5, 4.6, 47]];
const D = 4, LX = Math.ceil(NX * CELL / D), LY = Math.ceil(NY * CELL / D) + 1, LZ = Math.ceil(NZ * CELL / D);
function seep() {
  const N = LX * LY * LZ, id = (i, j, k) => (k * LY + j) * LX + i, air = new Uint8Array(N), fix = new Uint8Array(N); let day = new Float32Array(N), lamp = new Float32Array(N), day2 = new Float32Array(N), lamp2 = new Float32Array(N); const src = new Float32Array(N);
  for (let k = 0; k < LZ; k++) for (let i = 0; i < LX; i++) { let open = 1; for (let j = LY - 1; j >= 0; j--) { const n = id(i, j, k), r = C.rock(X0 + i * D, Y0 + j * D, Z0 + k * D); air[n] = r < 0 ? 1 : 0; if (r >= 0) open = 0; if (open) { day[n] = 1; fix[n] = 1; } } }
  for (const [x, y, z] of LAMPS) src[id(Math.round((x - X0) / D), Math.round((y - Y0) / D), Math.round((z - Z0) / D))] = 1.6;
  const list = []; for (let k = 1; k < LZ - 1; k++) for (let j = 1; j < LY - 1; j++) for (let i = 1; i < LX - 1; i++) { const n = id(i, j, k); if (air[n] && !fix[n]) list.push(n); else { day2[n] = day[n]; } }
  for (let k = 0; k < LZ; k++) for (let j = 0; j < LY; j++) for (let i = 0; i < LX; i++) { const n = id(i, j, k); if (fix[n]) day2[n] = 1; }
  const by = [1, -1, LX, -LX, LX * LY, -LX * LY];
  for (let t = 0; t < 90; t++) {
    for (const n of list) { let d = 0, l = 0; for (const o of by) { const m = n + o; if (air[m]) { d += day[m]; l += lamp[m]; } else { d += day[n] * 0.86; l += lamp[n] * 0.8; } } day2[n] = d / 6 * 0.992; lamp2[n] = l / 6 * 0.97 + src[n]; }
    [day, day2] = [day2, day]; [lamp, lamp2] = [lamp2, lamp];
  }
  // Read anywhere: the air's share of the eight points round it.
  return (x, y, z, out) => {
    const u = (x - X0) / D, v = (y - Y0) / D, w = (z - Z0) / D, i = Math.floor(u), j = Math.floor(v), k = Math.floor(w); let s = 0, d = 0, l = 0;
    if (i < 0 || j < 0 || k < 0 || i >= LX - 1 || j >= LY - 1 || k >= LZ - 1) { out.day = 1; out.lamp = 0; return out; }
    for (let q = 0; q < 8; q++) { const a = q & 1, b = q >> 1 & 1, c = q >> 2, n = id(i + a, j + b, k + c), f = (a ? u - i : 1 - u + i) * (b ? v - j : 1 - v + j) * (c ? w - k : 1 - w + k); if (air[n]) { s += f; d += f * day[n]; l += f * lamp[n]; } }
    out.day = s > 1e-3 ? d / s : 0.1; out.lamp = s > 1e-3 ? l / s : 0; return out;
  };
}
// A material lit by the sun (with shadows) and, in place of the scene's own sky light, by what seeped in to each corner of it.
function seeped(o = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = s => {
    THREE.Material.prototype.onBeforeCompile.call(m, s);     // the island's light and mist, where there are any (sky.js)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow; varying vec3 vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGlow;').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse = diffuseColor.rgb * vGlow * RECIPROCAL_PI;');
  };
  return m;
}
const got = { day: 1, lamp: 0 }, DAY = [2.15, 2.5, 2.95], LAMP = [3.6, 2.1, 0.95], DARK = [0.3, 0.33, 0.4];
const glowOf = (light, x, y, z, k = 1) => { light(x, y, z, got); const d = Math.pow(got.day, 0.62); return [0, 1, 2].map(i => (DARK[i] + DAY[i] * d + LAMP[i] * Math.min(1.1, got.lamp)) * k); };

// ---- The rock: surface nets over the grid (a point in every cell the surface goes through, a square across every edge it crosses) ----
function shell(light) {
  const idx = new Int32Array(NX * NY * NZ).fill(-1), P = [], I = [], id = (i, j, k) => (k * NY + j) * NX + i, at = C.at;
  for (let k = 0; k < NZ - 1; k++) for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0; const v = [];
    for (let q = 0; q < 8; q++) v.push(at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2)));
    if (v.every(q => q > 0) || v.every(q => q <= 0)) continue;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) { if (a & b) continue; const p = v[a], q = v[a | b]; if (p > 0 === q > 0) continue; const t = p / (p - q); n++; sx += (a & 1) + (b === 1 ? t : 0); sy += (a >> 1 & 1) + (b === 2 ? t : 0); sz += (a >> 2) + (b === 4 ? t : 0); }
    let x = X0 + (i + sx / n) * CELL, y = Y0 + (j + sy / n) * CELL, z = Z0 + (k + sz / n) * CELL;
    const on = C.onTrail(x, y, z, 0.3); if (on && Math.abs(y - on.y) < 1) { C.world.y = on.y; y = C.world.height(x, z) - 0.12; }   // the trail's floor just as it is ridden
    idx[id(i, j, k)] = P.length / 3; P.push(x, y, z);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); };
  for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
    const v = at(i, j, k) > 0;
    if (v !== at(i + 1, j, k) > 0) quad(idx[id(i, j - 1, k - 1)], idx[id(i, j, k - 1)], idx[id(i, j - 1, k)], idx[id(i, j, k)], !v);
    if (v !== at(i, j + 1, k) > 0) quad(idx[id(i - 1, j, k - 1)], idx[id(i, j, k - 1)], idx[id(i - 1, j, k)], idx[id(i, j, k)], v);
    if (v !== at(i, j, k + 1) > 0) quad(idx[id(i - 1, j - 1, k)], idx[id(i, j - 1, k)], idx[id(i - 1, j, k)], idx[id(i, j, k)], !v);
  }
  // Corners of their own, so that every face is one flat colour; the light runs smoothly over them.
  const n = I.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), glow = new Float32Array(n * 3), lit = new Float32Array(P.length), c = new THREE.Color(), a = V(), b = V(), d = V(), u = V(), w = V(), N = V(), tint = new THREE.Color();
  const lean = new Float32Array(P.length);
  for (let t = 0; t < n; t += 3) { a.fromArray(P, I[t] * 3); u.fromArray(P, I[t + 1] * 3).sub(a); w.fromArray(P, I[t + 2] * 3).sub(a); N.crossVectors(u, w); for (let q = 0; q < 3; q++) for (let r = 0; r < 3; r++) lean[I[t + q] * 3 + r] += N.getComponent(r); }
  for (let q = 0; q < P.length; q += 3) { N.fromArray(lean, q).normalize(); const g = glowOf(light, P[q] + N.x * 2.2, P[q + 1] + N.y * 2.2, P[q + 2] + N.z * 2.2, 0.8 + 0.2 * N.y); lit.set(g, q); }
  const ROCK = [0xb9a07f, 0xae9474, 0xc2ab8a, 0xa68c6d], GREEN = [0x6f8f45, 0x7c9a4c, 0x64843f], MOSS = 0x5d7a3c, WET = 0x5f5b4f, TRAIL = [0xb9905f, 0xb08756], SHELF = [0xcdb692, 0xc4ac87], SAND = 0xe2cf9f, UNDER = 0x4f7f78;
  for (let t = 0; t < n; t += 3) {                                         // coloured a square at a time, so that the layers in the rock run level
    if (t % 6) { for (let q = 0; q < 3; q++) { const o = (t + q) * 3, i = I[t + q] * 3; pos[o] = P[i]; pos[o + 1] = P[i + 1]; pos[o + 2] = P[i + 2]; c.toArray(col, o); glow[o] = lit[i]; glow[o + 1] = lit[i + 1]; glow[o + 2] = lit[i + 2]; } continue; }
    let x = 0, y = 0, z = 0; N.set(0, 0, 0); for (let q = 0; q < 6; q++) { const i = I[t + q] * 3; x += P[i] / 6; y += P[i + 1] / 6; z += P[i + 2] / 6; }
    for (let q = 0; q < 6; q += 3) { a.fromArray(P, I[t + q] * 3); b.fromArray(P, I[t + q + 1] * 3); d.fromArray(P, I[t + q + 2] * 3); N.add(w.crossVectors(b.sub(a), d.sub(a))); } N.normalize(); light(x + N.x * 2, y + N.y * 2, z + N.z * 2, got);
    const r = C.noise(x * 1.9, y * 1.9, z * 1.9), out = Math.abs(C.hill(x, z) - y) < 1.6, on = N.y > 0.6 && C.onTrail(x, y, z, 0.2), day = got.day;
    c.setHex(ROCK[Math.floor(((y + 1.6 * C.noise(x / 16, y / 9, z / 16)) / 4.4 % 4 + 4) % 4)]);
    if (y < 1.4 && N.y < 0.7) c.lerp(tint.setHex(WET), 0.65);
    if (y < -0.4) c.setHex(UNDER).lerp(tint.setHex(0x274f52), smooth(-1, -5, y));
    else if (on) c.setHex((on.p.kind === 'sky' ? TRAIL : SHELF)[Math.floor((on.p.s / 2.5) % 2)]);
    else if (N.y > 0.72 && y < 3 && day > 0.8) c.setHex(SAND);
    else if (out && N.y > 0.66 && y > 3) c.setHex(GREEN[Math.floor((r + 1) * 1.49)]);
    else if (N.y > 0.55 && day > 0.45 && r > 0.1) c.lerp(tint.setHex(MOSS), 0.3);
    c.offsetHSL(0, 0, r * 0.028);
    for (let q = 0; q < 3; q++) { const o = (t + q) * 3, i = I[t + q] * 3; pos[o] = P[i]; pos[o + 1] = P[i + 1]; pos[o + 2] = P[i + 2]; c.toArray(col, o); glow[o] = lit[i]; glow[o + 1] = lit[i + 1]; glow[o + 2] = lit[i + 2]; }
  }
  return [pos, col, glow];
}
function mesh([pos, col, glow], o, n = 3) {
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['color', col], ['glow', glow]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, k === 'color' ? n : 3));
  g.computeVertexNormals(); const m = new THREE.Mesh(g, seeped(o)); m.castShadow = m.receiveShadow = true; return m;
}

// Small things, all in one mesh with the rock's own lighting: trees, stalactites and stumps, planks, lamps' posts.
function bits(light) {
  const pos = [], col = [], glow = [], c = new THREE.Color(), v = V();
  const add = (g, hex, x, y, z, { ry = 0, s = 1, sy = 1, lit = null } = {}) => {
    g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position; c.setHex(hex); const G = lit ?? glowOf(light, x, y + 1.2, z);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.set(v.x * s, v.y * sy, v.z * s).applyAxisAngle(V(0, 1, 0), ry); pos.push(v.x + x, v.y + y, v.z + z); col.push(c.r, c.g, c.b); glow.push(...G); }
  };
  const cone = (r, h, n) => new THREE.ConeGeometry(r, h, n), box = (a, b, d) => new THREE.BoxGeometry(a, b, d), PINE = [0x2f5d3a, 0x3a6b40, 0x466f3a];
  for (const t of C.TREES) { add(new THREE.CylinderGeometry(0.16, 0.24, 2, 5), 0x6b4a32, t.x, t.y + 0.8, t.z, { s: t.s }); for (const [r, h, y] of [[1.9, 2.8, 2.6], [1.45, 2.5, 4.1], [0.95, 2.2, 5.5]]) add(cone(r, h, 6), PINE[t.k], t.x, t.y + y * t.s, t.z, { s: t.s, sy: t.s, ry: t.x }); }
  // Dripstone: hung where the roof is, stood under it where there is a floor and no trail.
  const rnd = i => C.noise(i * 7.31, i * 3.17, 0.5); let hung = 0;
  for (let i = 0; i < 1600 && hung < 120; i++) {
    const x = rnd(i) * 62, z = rnd(i + 5000) * 62, y0 = C.under(x, 8, z); if (y0 > 9 || C.rock(x, 8, z) > -1) continue;
    let y = 8; while (y < 60 && C.rock(x, y, z) < 0) y += 0.5; if (y >= 60 || Math.hypot(x - C.EYE.x, z - C.EYE.z) < C.EYE.r + 2) continue;
    const L = 1.2 + 5 * Math.abs(rnd(i + 900)) ** 0.7 * (y > 20 ? 1.7 : 0.6); if (y - L < 8 && C.onTrail(x, y - L, z, 2)) continue;
    const g = cone(0.35 + L * 0.09, L, 5); g.rotateX(Math.PI); add(g, [0xc9b48f, 0xb8a07c][i % 2], x, y - L / 2 + 0.6, z, { lit: glowOf(light, x, y - L, z) }); hung++;
  }
  for (const [x, y, z] of LAMPS) { let f = C.under(x, y, z); add(box(0.12, y - f, 0.12), 0x5a4632, x, (y + f) / 2, z); }
  // The gondola's two stations: a deck, two posts and a wheel.
  for (const [x, y, z] of [C.LIFT.from, C.LIFT.to]) { const f = C.under(x, y, z); add(box(3.4, 0.24, 3.4), 0x9c6f45, x, f + 0.14, z); for (const k of [-1, 1]) add(box(0.26, y + 1.4 - f, 0.26), 0x7b5535, x + 1.75 * k, (y + 1.4 + f) / 2, z); add(box(3.9, 0.26, 0.34), 0x7b5535, x, y + 1.4, z); }
  // A plank rail along the open side of the shelves that hang over something.
  C.RAILS.forEach((p, n) => { if (p.i % 3) return; const q = C.RAILS[n + 3]; add(box(0.14, 1.1, 0.14), 0x8a6240, p.x, p.y + 0.45, p.z); if (!q || q.k !== p.k || q.i !== p.i + 3) return; const d = Math.hypot(q.x - p.x, q.z - p.z); add(box(0.1, 0.13, Math.hypot(d, q.y - p.y) + 0.08).rotateX(-Math.atan2(q.y - p.y, d)), 0xa87b50, (p.x + q.x) / 2, (p.y + q.y) / 2 + 0.88, (p.z + q.z) / 2, { ry: Math.atan2(q.x - p.x, q.z - p.z) }); });
  // The worn line down the middle of the trail, laid close on the floor as it is ridden.
  const T = C.TRAIL, lay = (p, u) => { const w = u * (0.85 + 0.25 * C.noise(p.s / 5, u, 2)), x = p.x - p.tz * w, z = p.z + p.tx * w; C.world.y = p.y; return [x, C.world.height(x, z) + 0.03, z]; };
  for (let i = 0; i < T.length - 1; i++) for (const [u, v] of [[-1, 0], [0, 1]]) {
    const p = T[i], q = T[i + 1], a = lay(p, u), b = lay(p, v), d = lay(q, u), e = lay(q, v), g = glowOf(light, p.x, p.y + 2.2, p.z); c.setHex(p.kind === 'sky' ? 0x9d7446 : 0xb99a70).offsetHSL(0, 0, 0.02 * C.noise(i / 3, u, 0));
    for (const w of [a, b, d, d, b, e]) { pos.push(...w); col.push(c.r, c.g, c.b); glow.push(...g); }
  }
  return mesh([pos, col, glow], { side: THREE.DoubleSide });
}

// ---- The sea and the lake, one sheet: clear and green over the shallows, and as light as the cave is over it ----
function water(light, t) {
  const pos = [], col = [], glow = [], c = new THREE.Color(), far = new THREE.Color(0x2c7f97), shoal = new THREE.Color(0x58c2b4);
  const S = 3; const put = (x, z, big) => { const d = big ? 9 : -clamp(C.under(x, 0.2, z), -6, 0.4); c.copy(shoal).lerp(far, smooth(0.3, 4, d)); pos.push(x, SEA, z); col.push(c.r, c.g, c.b, lerp(0.55, 1, smooth(0.8, 3.6, d))); glow.push(...(big ? glowOf(() => { got.day = 1; got.lamp = 0; }, 0, 0, 0) : glowOf(light, x, 2.5, z))); };
  const xs = [], zs = []; for (let x = -186; x <= 186; x += S) xs.push(x); for (let z = -186; z <= 120; z += S) zs.push(z);
  const cell = (x0, z0, x1, z1, big) => { put(x0, z0, big); put(x0, z1, big); put(x1, z0, big); put(x1, z0, big); put(x0, z1, big); put(x1, z1, big); };
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) { const x = xs[i] + S / 2, z = zs[j] + S / 2; if (C.rock(x, 0.6, z) > 2.5) continue; cell(xs[i], zs[j], xs[i + 1], zs[j + 1]); }
  const F = 900, x0 = xs[0], x1 = xs.at(-1), z0 = zs[0], z1 = zs.at(-1); cell(-F, -F, F, z0, 1); cell(-F, z1, F, F, 1); cell(-F, z0, x0, z1, 1); cell(x1, z0, F, z1, 1);
  const m = mesh([pos, col, glow], { transparent: true }, 4); m.castShadow = false;
  // Glints and a slow swell in the colour, and the sky or the dark roof in it at a shallow look.
  const seepIn = m.material.onBeforeCompile;
  m.material.onBeforeCompile = s => { /* the island's LIGHT comes with it */ seepIn(s); s.uniforms.t = t;
    s.vertexShader = s.vertexShader.replace('varying vec3 vGlow;', 'varying vec3 vGlow; varying vec3 vAt;').replace('vGlow = glow;', 'vGlow = glow; vAt = position;');
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vGlow;', 'varying vec3 vGlow; varying vec3 vAt; uniform float t;')
      .replace('#include <opaque_fragment>', 'vec3 toEye = normalize(cameraPosition - vAt); float glance = pow(1.0 - clamp(toEye.y, 0.0, 1.0), 4.0); vec2 q = vAt.xz; float w = sin(q.x * 0.9 + t * 1.1 + sin(q.y * 0.31)) * sin(q.y * 1.3 - t * 0.9 + sin(q.x * 0.23) * 1.7) + sin(q.x * 2.3 - q.y * 3.1 + t * 1.7) * 0.6; float near = 1.0 / (1.0 + length(cameraPosition - vAt) * 0.03); outgoingLight *= 1.0 + 0.16 * w * near; outgoingLight += vGlow * vec3(0.10, 0.12, 0.13) * glance; outgoingLight += step(1.42, w) * vGlow * 0.07 * near; diffuseColor.a = max(diffuseColor.a, glance);\n#include <opaque_fragment>'); };
  return m;
}

export async function playCave({ settings = {} } = {}) {
  const set = openSet({ settings, leave: () => location.reload(), sky: SKY, fov: 62, exposure: 1.12 }), { S, scene, camera, sound, input, ticks, renderer } = set;
  const t0 = performance.now(); C.carve(); C.plant(); C.rails(); const t1 = performance.now(), light = seep(), t2 = performance.now();
  const time = { value: 0 }, rock = mesh(shell(light), { side: THREE.FrontSide }), small = bits(light), sea = water(light, time); rock.material.shadowSide = THREE.DoubleSide; scene.add(rock, small, sea);
  console.log(`cave: carved ${Math.round(t1 - t0)} ms, light ${Math.round(t2 - t1)}, drawn ${Math.round(performance.now() - t2)}; ${Math.round(rock.geometry.attributes.position.count / 3)} + ${Math.round(small.geometry.attributes.position.count / 3)} triangles`);
  camera.far = 1200; camera.near = 0.1; camera.updateProjectionMatrix(); scene.fog = new THREE.Fog(SKY, 160, 900);
  const sun = new THREE.DirectionalLight(0xfff0d2, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.position.copy(SUN).multiplyScalar(260); Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 135, bottom: -135, near: 60, far: 480 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.12;
  const sky = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(sun, sun.target, sky);   // the sky light is only the bike's: the rock has its own
  const flame = new THREE.MeshBasicMaterial({ color: 0xffd58a, fog: false }); for (const [x, y, z] of LAMPS) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), flame); m.position.set(x, y + 0.2, z); scene.add(m); }

  // The gondola, going up and down through the hole in the roof by itself.
  const A = V(...C.LIFT.from).add(V(0, 1.3, 0)), B = V(...C.LIFT.to).add(V(0, 1.3, 0)), rope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, A.distanceTo(B), 5), new THREE.MeshBasicMaterial({ color: 0x3a3a3c })); rope.position.lerpVectors(A, B, 0.5); rope.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); scene.add(rope);
  const cabin = new THREE.Group(), paint = c => new THREE.MeshLambertMaterial({ color: c }), part = (g, c, x, y, z) => { const m = new THREE.Mesh(g, paint(c)); m.position.set(x, y, z); m.castShadow = true; cabin.add(m); }, bx = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  part(bx(2.7, 0.14, 2.7), 0x8a6240, 0, -3.9, 0); for (const k of [-1, 1]) { part(bx(2.7, 0.75, 0.08), 0xb5392f, 0, -3.5, 1.32 * k); part(bx(0.08, 0.75, 2.7), 0xb5392f, 1.32 * k, -3.5, 0); for (const q of [-1, 1]) part(bx(0.09, 2.6, 0.09), 0xf1e6cf, 1.3 * k, -2.6, 1.3 * q); } part(new THREE.ConeGeometry(2.2, 0.6, 4).rotateY(Math.PI / 4), 0xf1e6cf, 0, -1.05, 0); part(bx(0.12, 0.9, 0.12), 0x3a3a3c, 0, -0.4, 0);
  scene.add(cabin); let k = 0, way = 1, wait = 3;

  const L = { S, scene, camera, sound, input, settings }, R = rideKit(L, { build: normalise({ ...PRESETS['My Moondance'], cargo: 'none' }), world: C.world }), b = R.b;
  const steps = [{ id: 'ride', *run() {
    const put = i => { const p = C.TRAIL[i]; C.world.y = p.y; R.put(p.x, p.z, Math.atan2(p.tx, p.tz)); b.y = p.y; best = 1; };
    let best = 1, ridden = null, last = 2, told = 0, hint = '', splash = 0, wet = 0; const cam = V(), head = V(), tell = s => { if (s !== hint) { hint = s; S.hint(s); } };
    set.buttons('ride'); R.show('on'); put(2); S.par(S.fade(0, 0.6)); window.cave = { b, C, put, set, R, sun, get best() { return best; } };
    for (; ;) {
      const dt = Math.max(0.001, yield), h = window.cave.hold; time.value += dt;
      // The cabin.
      const at = !ridden && Math.hypot(b.x - A.x, b.z - A.z) < 7 && b.y < 8; if (at) { way = -1; wait = k > 0 ? 0 : 9; }   // somebody is waiting at the bottom: it comes down for them, quickly, and stays
      if (wait > 0 && !ridden) wait -= dt; else { k += way * dt / (at ? 7 : 26); if (k >= 1 || k <= 0) { k = clamp(k, 0, 1); way = k ? -1 : 1; wait = 9; if (ridden && k === 1) { ridden = null; put(2); } } }
      const e = smooth(0, 1, k); cabin.position.lerpVectors(A, B, e); cabin.rotation.z = 0.02 * Math.sin(time.value * 1.3);
      if (h) { h(dt); continue; }
      if (ridden) {
        b.vx = b.vz = 0; b.x = cabin.position.x; b.z = cabin.position.z; b.y = cabin.position.y - 3.82; C.world.y = b.y; b.onStand = false; b.heading = ridden; R.m.position.set(b.x, b.y, b.z);
        const a = 2.2 + e * 2.6; cam.set(b.x + Math.sin(a) * 7, b.y + 2.6 - e * 1.5, b.z + Math.cos(a) * 7); head.set(b.x, b.y + 1.2, b.z);
      } else {
        C.world.y = b.y; R.frame(dt); C.world.y = b.y;
        // Kept: the last bit of trail with both wheels down, to go back to from the water.
        const on = b.grounded && C.onTrail(b.x, b.y, b.z); if (on) last = on.p.i;
        if (b.y < SEA - 0.9) { if (!wet) { splash = 1.1; sound.tone({ noise: true, freq: 700, to: 200, len: 0.7, vol: 0.25 }); } wet = 1; } if (wet && (splash -= dt) < 0) { wet = 0; put(Math.max(2, last - 6)); }
        R.chase(dt); cam.copy(camera.position); head.set(b.x, b.y + 1.45, b.z);
      }
      // The camera comes in along the line to the rider when rock is in the way, at once, and goes back out slowly.
      const to = C.clearTo(head, cam); best = to < best ? to : Math.min(to, best + dt * 0.8); if (best < 1 || ridden) { camera.position.lerpVectors(head, cam, Math.max(0.12, best)); if (ridden) camera.lookAt(head); }
      const g = glowOf(light, b.x, b.y + 1.2, b.z); sky.color.setRGB(g[0], g[1], g[2]); sky.groundColor.setRGB(g[0] * 0.55, g[1] * 0.55, g[2] * 0.55);
      const by = at && k === 0, slow = Math.hypot(b.vx, b.vz) < 4; told += dt;
      tell(ridden ? '' : by ? S.btn('alt', 'Ride the gondola up') : told < 9 ? S.btn('pedal', 'Ride down into the mountain') : '');
      if (input.alt && by && slow) { ridden = b.heading; way = 1; wait = 0; k = 0.001; sound.quiet(); }
      else if (input.alt && !by) put(2);
    }
  } }];
  await set.run(steps.map(s => ({ id: s.id, run: () => s.run() })));
}
