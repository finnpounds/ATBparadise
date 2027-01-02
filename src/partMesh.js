// How each kind of part looks: one builder per part type, shared by the bike (bikeMesh.js), the parts
// found at stashes (itemMesh.js) and the parts gallery (parts.html). Real sizes, in metres. Low-poly but
// with the detail that tells parts apart: toothed rings and cogs, a derailleur's parallelogram and
// jockey wheels, the cage of a bear-trap pedal, a Brooks saddle's rivets and springs.
//
// Every builder is (part, M, options) => THREE.Group. part is the catalogue entry; M(color) gives a
// material (the caller owns and disposes materials). Each group's meshes are merged per material
// (bake), so a detailed part still costs a handful of draw calls.
// Axes match the bike: +z forward, +y up, -x is the rider's right (the drive side).
//
// What each style is based on. Looked up on 2026-12-17: the SunTour XC-II has a taller cage than the
// MKS XC-III, toothed plates with tall teeth over shorter ones, and a two-bolt cage (The Radavist);
// the MKS Lambda is 120 × 75 mm and the Sylvan Touring 94 × 63 mm (SCV Imports); the Paul Neo-Retro
// is a wide-profile cantilever with long T-section arms after the Mafac Tandem (Paul Component); the
// Brooks B67 has a steel frame with springs, a single rail and tubular steel rivets (Brooks); the Selle
// Anatomica X1 has a long slot down the middle and a tension bolt under the nose (Road Bike Rider);
// the Wald 137 is 15 × 10 × 4.75 inches. The rest (which saddles have copper rivets, which cantilevers
// are wide or low profile, grip patterns, bolt circles) is from memory. Drivetrain looks (LOOK) come from
// product photos viewed 2026-12-17 (eBay and shop listings via image search): XT M730/M735 silver with a
// black parallelogram plate and an S-curved cage; XTR M900 silver with a blue-grey plate and a fat round
// knuckle bolt, broad flat crank arms; M950 graphite and squarer; SunTour XC Pro's swooping cage, some with
// red pulleys; Cook Bros. round tubular arms on a separate star spider.
import * as THREE from 'three';
import { lighten } from './coarse.js';
import { oneMeshSteps } from './onemesh.js';
import { wholly } from './bits.js';
import { TOP_STACK, TOOTH, RING_X, RING_STEP, ARM_X } from './geometry.js';
import { madeBy } from './makers.js';
import { houseOf } from './houses.js';
import { WEBS, boltHead } from './swaplooks.js';
import { gripLook, touchGrip, saddleLook, touchSaddle } from './holds.js';
import { PEDALS, LAMPS } from './trimshapes.js';
import { leverSpec, bladeAt, perch, ownBlade, dimples, triggerSpec, drawTrigger } from './perches.js';
import { CAGES, LONG } from './cages.js';
import { PATTERNS } from './treads.js';
import { rae, inkOn } from './raemark.js';
import { windows, edgeOf, cutsOf, combOf, flakeOf } from './rotorlooks.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = v(0, 1, 0);
export { TOOTH };
const SILVER = 0xc4c8cf, BLACK = 0x1c1c1e, STEEL = 0x8d9096, COPPER = 0xb87333, RUBBER = 0x26262a;

// ---- small shape helpers ----
// Fine drawing: rounder rounds, broken edges and the little parts, for what is seen close up (the bike you ride, the parts
// screen, the gallery). Everything else (other people's bikes, parts lying in the woods) is drawn plainer.
let FINE = false;
export const isFine = () => FINE;
export function fine(on, draw) {
  const was = FINE;
  FINE = on;
  try { return draw(); } finally { FINE = was; }
}
const CORNER = Math.cos(34 * Math.PI / 180);
// An extruded shape comes with every face flat, so its curves show as facets. This shades across any edge that turns less
// than 34 degrees and leaves the sharper ones sharp. The triangles stay as they are.
export function creased(geo) {
  const p = geo.attributes.position.array, n = p.length / 9, face = new Float32Array(n * 3), unit = new Float32Array(n * 3), at = new Map(), nor = new Float32Array(p.length);
  const key = i => (Math.round(p[i] * 5e4) + 65536) * 17179869184 + (Math.round(p[i + 1] * 5e4) + 65536) * 131072 + Math.round(p[i + 2] * 5e4) + 65536;
  for (let f = 0; f < n; f++) {
    const i = f * 9, ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1;
    face.set([x, y, z], f * 3); unit.set([x / l, y / l, z / l], f * 3);
    for (let c = 0; c < 3; c++) { const k = key(i + c * 3), list = at.get(k); if (list) list.push(f); else at.set(k, [f]); }
  }
  for (let f = 0; f < n; f++) for (let c = 0; c < 3; c++) {
    const i = f * 9 + c * 3, u = f * 3;
    let x = 0, y = 0, z = 0;
    for (const o of at.get(key(i))) { const q = o * 3; if (unit[q] * unit[u] + unit[q + 1] * unit[u + 1] + unit[q + 2] * unit[u + 2] > CORNER) { x += face[q]; y += face[q + 1]; z += face[q + 2]; } }
    const l = Math.hypot(x, y, z) || 1;
    nor[i] = x / l; nor[i + 1] = y / l; nor[i + 2] = z / l;
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return geo;
}
// A solid turned on a lathe, its axis along x: prof is [x, radius] pairs with x rising. Corners of 34 degrees and more stay
// sharp, gentler ones are shaded round.
function turnedGeo(prof, seg) {
  const pos = [], nor = [], n = prof.length - 1, N = prof.slice(1).map(([x, r], i) => { const dx = x - prof[i][0], dr = r - prof[i][1], l = Math.hypot(dx, dr) || 1; return [-dr / l, dx / l]; });
  const meet = (i, j) => { const a = N[i], b = N[j]; if (!b || a[0] * b[0] + a[1] * b[1] < CORNER) return a; const x = a[0] + b[0], r = a[1] + b[1], l = Math.hypot(x, r); return [x / l, r / l]; };
  const cos = [], sin = [];
  for (let k = 0; k <= seg; k++) { cos.push(Math.cos(k / seg * Math.PI * 2)); sin.push(Math.sin(k / seg * Math.PI * 2)); }
  for (let i = 0; i < n; i++) {
    const [x0, r0] = prof[i], [x1, r1] = prof[i + 1], a = meet(i, i - 1), b = meet(i, i + 1);
    const p = (x, r, m, k) => { pos.push(x, r * cos[k], r * sin[k]); nor.push(m[0], m[1] * cos[k], m[1] * sin[k]); };
    for (let k = 0; k < seg; k++) {
      if (r0 > 0) { p(x0, r0, a, k); p(x0, r0, a, k + 1); p(x1, r1, b, k + 1); }
      if (r1 > 0) { p(x0, r0, a, k); p(x1, r1, b, k + 1); p(x1, r1, b, k); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return geo;
}
const many = seg => FINE && seg >= 8 ? Math.min(32, Math.round(seg * 1.4)) : seg;       // sides of a round thing
const turned = (g, m, prof, at, seg = 16, turn) => put(g, turnedGeo(prof, many(seg)), m, at, turn);
// A round bar's ends with their edges broken, from x0 to x1.
const barrel = (r, x0, x1, r1 = r) => { const c = Math.min(0.0008, r * 0.14, (x1 - x0) * 0.25); return [[x0, 0], [x0, r - c], [x0 + c, r], [x1 - c, r1], [x1, r1 - c], [x1, 0]]; };
// A box; fine ones have every edge broken, so machined and moulded edges catch the light.
function boxGeo(w, h, d) {
  const s = Math.min(w, h, d);
  if (!FINE || s < 0.0022) return new THREE.BoxGeometry(w, h, d);
  const c = Math.min(0.0014, s * 0.2), H = [w / 2, h / 2, d / 2], pos = [], nor = [];
  const at = (sg, ax) => H.map((e, i) => sg[i] * (i === ax ? e : e - c)), dir = (sg, ax) => [0, 1, 2].map(i => i === ax ? sg[i] : 0);
  const tri = (...q) => {                      // corners [signs, axis of the face it is on], turned to face out
    const P = q.map(([sg, ax]) => at(sg, ax)), M = q.map(([sg, ax]) => dir(sg, ax)), a = P[1].map((e, i) => e - P[0][i]), b = P[2].map((e, i) => e - P[0][i]);
    const out = [0, 1, 2].reduce((t, i) => t + (a[(i + 1) % 3] * b[(i + 2) % 3] - a[(i + 2) % 3] * b[(i + 1) % 3]) * (M[0][i] + M[1][i] + M[2][i]), 0);
    for (const k of out > 0 ? [0, 1, 2] : [0, 2, 1]) { pos.push(...P[k]); nor.push(...M[k]); }
  };
  for (let ax = 0; ax < 3; ax++) for (const e of [-1, 1]) {
    const S = (p, q) => { const o = [0, 0, 0]; o[ax] = e; o[(ax + 1) % 3] = p; o[(ax + 2) % 3] = q; return o; }, F = (p, q) => [S(p, q), ax];
    tri(F(-1, -1), F(1, -1), F(1, 1)); tri(F(-1, -1), F(1, 1), F(-1, 1));                                  // the face
    const o = (ax + 1) % 3;                                                                              // its two edges with the next axis's faces
    for (const p of [-1, 1]) { const A = S(p, -1), B = S(p, 1); tri([A, ax], [B, ax], [B, o]); tri([A, ax], [B, o], [A, o]); }
  }
  for (let k = 0; k < 8; k++) { const sg = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1]; tri([sg, 0], [sg, 1], [sg, 2]); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return geo;
}
// A forged or moulded bar: a rounded section run through stations [centre, width, thickness], its width along `wide` and its
// thickness square to that and to the way it runs. sq 2 is an ellipse, higher is squarer. Both ends are closed and rounded off.
function loft(g, m, stations, wide = v(1, 0, 0), sq = 2.8, n = 14, dome = 0.22) {      // dome: how far the ends swell, as a share of the narrower way
  if (!FINE) n = 8;
  const ends = (a, b, k) => [a[0].clone().addScaledVector(a[0].clone().sub(b[0]).normalize(), Math.min(a[1], a[2]) * dome * k), a[1] * (1 - 0.45 * k), a[2] * (1 - 0.45 * k)];
  const st = FINE ? [ends(stations[0], stations[1], 1), ends(stations[0], stations[1], 0.6), ...stations, ends(stations.at(-1), stations.at(-2), 0.6), ends(stations.at(-1), stations.at(-2), 1)] : stations;
  const pos = [], idx = [], pw = 2 / sq, bend = t => Math.sign(t) * Math.abs(t) ** pw, L = st.length;
  st.forEach(([c, w, t], i) => {
    const d = st[Math.min(L - 1, i + 1)][0].clone().sub(st[Math.max(0, i - 1)][0]).normalize(), x = wide.clone().addScaledVector(d, -wide.dot(d)).normalize(), y = d.clone().cross(x);
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, p = c.clone().addScaledVector(x, bend(Math.cos(a)) * w / 2).addScaledVector(y, bend(Math.sin(a)) * t / 2); pos.push(p.x, p.y, p.z); }
    if (i) for (let k = 0; k < n; k++) { const a = (i - 1) * n + k, b = (i - 1) * n + (k + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); }
  });
  for (let k = 1; k < n - 1; k++) { idx.push(0, k + 1, k); const e = (L - 1) * n; idx.push(e, e + k, e + k + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return put(g, geo, m);
}
function put(g, geometry, m, at = [0, 0, 0], turn = [0, 0, 0]) {
  if (geometry.type === 'ExtrudeGeometry' && !geometry.userData.flat) creased(geometry);
  else if (FINE && geometry.type === 'CylinderGeometry') {          // a round bar or disc: rounder, its ends' edges broken
    const { radiusTop: a, radiusBottom: b, height: h, radialSegments: n, openEnded } = geometry.parameters;
    if (!openEnded && n >= 8 && Math.min(a, b) > 0.0035) geometry = turnedGeo(barrel(b, -h / 2, h / 2, a), many(n)).rotateZ(Math.PI / 2);
  }
  const o = new THREE.Mesh(geometry, m);
  o.position.set(...at);
  o.rotation.set(...turn);
  o.castShadow = true;
  g.add(o);
  return o;
}
const box = (g, m, [w, h, d], at, turn) => put(g, boxGeo(w, h, d), m, at, turn);
const ball = (g, m, r, at, seg = 8) => put(g, new THREE.SphereGeometry(r, many(seg), many(Math.max(4, seg - 2))), m, at);
// A round rod from a to b (Vector3s); r2 tapers it.
function rod(g, m, r, a, b, seg = 8, r2 = r) {
  const o = put(g, new THREE.CylinderGeometry(r2, r, a.distanceTo(b), seg), m);
  o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  return o;
}
// A cable end cap: the little crimped tube squeezed over a bare wire's cut end so it doesn't fray (Finn, 2026-12-20: "revisit
// the cable end caps"). at: the wire's end; dir: the way the wire runs out there (unit). An open sleeve over the wire, a crimp
// pressed into its middle, a domed end. About 2.4 mm across and 9 mm long, as the alloy and brass ones are.
export function cableEnd(g, m, at, dir, r = 0.0012) {
  const p = t => at.clone().addScaledVector(dir, t);
  rod(g, m, r, p(-0.0085), p(-0.005), 8);
  rod(g, m, r * 0.72, p(-0.005), p(-0.0032), 8);          // the crimp
  rod(g, m, r, p(-0.0032), p(0), 8);
  ball(g, m, r, [at.x, at.y, at.z], 8);
}
// A bare wire's tail: out of its clamp bolt along pts, an end cap on the last point. wire, cap: materials.
export function wireTail(g, wire, cap, pts) {
  const c = new THREE.CatmullRomCurve3(pts), q = c.getSpacedPoints(Math.max(2, pts.length * 3));
  for (let i = 1; i < q.length; i++) rod(g, wire, 0.0008, q[i - 1], q[i], 4);
  const end = q.at(-1), dir = end.clone().sub(q.at(-2)).normalize();
  cableEnd(g, cap, end.clone().addScaledVector(dir, 0.0075), dir);
}

// Housing skins (Finn, 2026-12-20: "different textures of shift housing"). A housing part's `skin`:
//   'clear': a tinted see-through jacket over the stainless inside (SimWorks by Nissen's Clear colours): a brake
//            housing's flat coil shows as close rings round it, a shift housing's straight strands as lines along it;
//   'braid': a braided stainless jacket, a cross-hatch over the colour.
// The pattern is grey on a canvas, repeated, tinted by the housing's colour. Not in node (no canvas): plain there.
const SKIN_TEX = {};
function skinTexture(skin) {
  if (SKIN_TEX[skin]) return SKIN_TEX[skin];
  const n = 64, cv = document.createElement('canvas'); cv.width = cv.height = n;
  const x = cv.getContext('2d');
  const grey = k => `rgb(${k},${k},${k})`;
  if (skin === 'braid') {             // two sets of strands crossing, over and under
    x.fillStyle = grey(70); x.fillRect(0, 0, n, n);
    x.lineWidth = 7;
    for (const [s, k] of [[1, 225], [-1, 190]]) {
      x.strokeStyle = grey(k);
      for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * n / 2, s > 0 ? 0 : n); x.lineTo(i * n / 2 + n, s > 0 ? n : 0); x.stroke(); }
    }
  } else if (skin === 'woven') {      // cotton cord: short stitches leaning both ways, a paler thread now and then
    x.fillStyle = grey(120); x.fillRect(0, 0, n, n); x.lineWidth = 5; x.lineCap = 'round';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.strokeStyle = grey((i + j) % 4 === 0 ? 255 : 205 - (i * 7 + j * 13) % 3 * 14); const a = i * 8 + 4, b = j * 8 + 4, s = (i + j) % 2 ? 2.4 : -2.4; x.beginPath(); x.moveTo(a - 2, b - s); x.lineTo(a + 2, b + s); x.stroke(); }
  } else if (skin === 'cane') {       // one red stripe winding round
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, n, n); x.fillStyle = '#c8202a';
    for (const o of [-n, 0, n]) { x.beginPath(); x.moveTo(o, 0); x.lineTo(o + n * 0.42, 0); x.lineTo(o + n * 1.42, n); x.lineTo(o + n, n); x.closePath(); x.fill(); }
  } else if (skin === 'coil') {       // rings round the housing (u runs along it, across the canvas)
    x.fillStyle = grey(150); x.fillRect(0, 0, n, n);
    for (let i = 0; i < 4; i++) {
      const g = x.createLinearGradient(i * 16, 0, i * 16 + 16, 0);
      g.addColorStop(0, grey(120)); g.addColorStop(0.45, grey(255)); g.addColorStop(0.8, grey(175)); g.addColorStop(1, grey(95));
      x.fillStyle = g; x.fillRect(i * 16, 0, 16, n);
    }
  } else {                            // 'strands': lines along the housing
    x.fillStyle = grey(150); x.fillRect(0, 0, n, n);
    for (let i = 0; i < 4; i++) {
      const g = x.createLinearGradient(0, i * 16, 0, i * 16 + 16);
      g.addColorStop(0, grey(110)); g.addColorStop(0.5, grey(255)); g.addColorStop(1, grey(110));
      x.fillStyle = g; x.fillRect(0, i * 16, n, 16);
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return SKIN_TEX[skin] = t;
}
const skinOf = part => !part.skin || typeof document === 'undefined' ? null : part.skin === 'clear' ? (part.kind === 'shift' ? 'strands' : 'coil') : part.skin;
const SKIN_MAT = {};
// The material for a run of this housing: textured if it has a skin (shared, so runs merge), else plain(color).
export function housingMat(part, plain) {
  const skin = skinOf(part);
  if (!skin) return plain(part.color);
  return SKIN_MAT[skin + part.color] ??= new THREE.MeshPhongMaterial({ color: part.color, map: skinTexture(skin),
    specular: part.skin === 'clear' ? 0x9a9a9a : 0x6a6a6a, shininess: part.skin === 'clear' ? 80 : 50 });
}
// A tube along curve for a run of housing: its texture laid so one repeat is a few millimetres of housing whatever the run's length.
export function housingTube(part, curve, segs, r) {
  const geo = new THREE.TubeGeometry(curve, segs, r, part.skin ? 8 : 6);
  if (skinOf(part)) {
    const uv = geo.attributes.uv, len = curve.getLength(), along = skinOf(part) === 'coil' ? len / 0.0048 : len / 0.012;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * along, uv.getY(i) * 2);
  }
  return geo;
}

// A flat bar from a to b: w wide across, t thick (t lies along `flat`, default x).
function bar(g, m, w, t, a, b, flat = v(1, 0, 0)) {
  const d = b.clone().sub(a), len = d.length(), o = put(g, boxGeo(t, len, w), m);
  o.position.copy(a).add(b).multiplyScalar(0.5);
  const y = d.normalize(), x = flat.clone().sub(y.clone().multiplyScalar(flat.dot(y))).normalize(), z = x.clone().cross(y);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return o;
}
// A disc whose axis runs along x.
const discX = (g, m, r, t, x = 0, y = 0, z = 0, seg = 14) => put(g, new THREE.CylinderGeometry(r, r, t, seg), m, [x, y, z], [0, 0, Math.PI / 2]);
// A line through pts with its corners bent round, each bend starting `cut` metres before the corner (less on short pieces): bent tubing.
export function rounded(pts, cut, closed = false) {
  const path = new THREE.CurvePath(), n = pts.length, at = i => pts[(i + n) % n];
  const toward = (a, b) => a.clone().lerp(b, Math.min(0.5, cut / a.distanceTo(b)));
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i), b = at(i + 1), p = closed || i > 0 ? toward(a, b) : a, q = closed || i < n - 2 ? toward(b, a) : b;
    if (p.distanceTo(q) > 1e-5) path.add(new THREE.LineCurve3(p, q));
    if (closed || i < n - 2) path.add(new THREE.QuadraticBezierCurve3(q, b, toward(b, at(i + 2))));
  }
  return path;
}
// A ring around the x axis.
const hoopX = (g, m, R, r, at = [0, 0, 0], seg = 16) => put(g, new THREE.TorusGeometry(R, r, FINE ? 8 : 5, many(seg)), m, at, [0, Math.PI / 2, 0]);

// A closed outline (Vector2s) with every corner rounded off, r metres back along each side (less on a short side).
function softened(pts, r, n = 3) {
  const out = [];
  pts.forEach((p, i) => {
    const a = pts.at(i - 1), b = pts[(i + 1) % pts.length], A = p.clone().lerp(a, Math.min(0.48, r / p.distanceTo(a))), B = p.clone().lerp(b, Math.min(0.48, r / p.distanceTo(b)));
    for (let k = 0; k <= n; k++) { const t = k / n; out.push(A.clone().lerp(p, t).lerp(p.clone().lerp(B, t), t)); }
  });
  return out;
}
// The same for a plate drawn as [z, y] pairs.
export const soft = (pts, r, n) => softened(pts.map(p => new THREE.Vector2(...p)), r, n).map(p => [p.x, p.y]);

// A toothed ring with its axis along x, centred on x = 0: chainrings, cogs, jockey wheels.
// windows cuts round holes in a wide web, like the lightening holes in a big cog.
// ring: a chainring, seen close up: a rounder hole, and pointed teeth with the rollers' round seats between them.
export function gearGeometry(teeth, inner, thick, windows = 0, ring = false) {
  const pitch = teeth * TOOTH, h = 0.0042, step = Math.PI * 2 / teeth, s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = i * step, p = (r, t) => [Math.cos(a + t * step) * r, Math.sin(a + t * step) * r];
    if (ring) {
      if (ring === 'cog' && i % 7 === 3) { s.lineTo(...p(pitch - h * 0.62, 0)); s.lineTo(...p(pitch + h * 0.12, 0.34)); s.lineTo(...p(pitch + h * 0.05, 0.62)); s.lineTo(...p(pitch - h * 0.62, 0.83)); continue; }   // a tooth cut short, where the chain climbs
      for (const [up, t] of [[-0.75, 0], [-0.62, 0.17], [0.25, 0.32], [0.95, 0.44], [0.95, 0.56], [0.25, 0.68], [-0.62, 0.83]]) (i || t ? s.lineTo : s.moveTo).apply(s, p(pitch + h * up, t));
      continue;
    }
    if (i === 0) s.moveTo(...p(pitch - h * 0.6, 0)); else s.lineTo(...p(pitch - h * 0.6, 0));
    s.lineTo(...p(pitch + h * 0.5, 0.3));
    s.lineTo(...p(pitch + h * 0.5, 0.55));
    s.lineTo(...p(pitch - h * 0.6, 0.85));
  }
  s.closePath();
  const hole = new THREE.Path();
  if (ring) hole.setFromPoints(Array.from({ length: 40 }, (_, k) => new THREE.Vector2(Math.cos(k / 40 * Math.PI * 2) * inner, -Math.sin(k / 40 * Math.PI * 2) * inner)));
  else hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const web = pitch - h - inner;
  // Drillium: rows of holes right round the web, each row's holes between the last one's, bigger further out.
  if (typeof windows === 'function') {        // a maker's own (houses.js)
    for (const w of windows(inner + 0.006, pitch - h - 0.0065)) s.holes.push(new THREE.Path(w.map(p => new THREE.Vector2(...p))));
  } else if (windows === 'drilled') {
    const from = inner + 0.0022, room = pitch - h - 0.0008 - from, rows = Math.min(3, Math.floor(room / 0.0068)), n = Math.round((from + room / 2) * Math.PI * 2 / 0.0125);
    for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) {
      const R = from + room * (k + 0.5) / rows, a = (i + (k % 2) / 2) / n * Math.PI * 2, w = new THREE.Path();
      w.absarc(Math.cos(a) * R, Math.sin(a) * R, Math.min(room / rows * 0.36, R * Math.PI / n * 0.62), 0, Math.PI * 2, true);
      s.holes.push(w);
    }
  } else if (windows === 'arms') {            // a direct-mount ring: five short arms between big openings
    const r0 = inner + 0.007, r1 = pitch - h - 0.0085;
    if (r1 - r0 > 0.006) for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + 0.3, side = (r, q) => { const d = Math.PI / 5 - 0.0065 / r; return new THREE.Vector2(Math.cos(a + d * q) * r, Math.sin(a + d * q) * r); };
      const w = new THREE.Path();
      w.setFromPoints(softened([side(r0, -1), side(r0, 0), side(r0, 1), side(r1, 1), side(r1, 0.5), side(r1, 0), side(r1, -0.5), side(r1, -1)], 0.004).reverse());
      s.holes.push(w);
    }
  } else if (windows && web > 0.022) for (let i = 0; i < windows; i++) {
    const a = (i + 0.5) / windows * Math.PI * 2, r = inner + web / 2, w = new THREE.Path();
    w.absarc(Math.cos(a) * r, Math.sin(a) * r, web * 0.28, 0, Math.PI * 2, true);
    s.holes.push(w);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: FINE ? 5 : 3 });
  geo.translate(0, 0, -thick / 2);
  geo.rotateY(Math.PI / 2);
  geo.userData.flat = true;
  return geo;
}

// Materials that differ only in colour are one kind: plain Lambert or Phong, nothing on them that is changed later (clothes
// that get muddy keep userData.clean, lamps glow). Null for anything else.
const kindOf = m => (m.isMeshLambertMaterial || m.isMeshPhongMaterial) && !m.map && !m.transparent && m.opacity === 1 && !m.vertexColors && !m.wireframe
  && !m.polygonOffset && m.emissive.getHex() === 0 && !Object.hasOwn(m, 'onBeforeCompile') && !Object.keys(m.userData).length
  ? [m.type, m.isMeshPhongMaterial ? m.specular.getHex() + '/' + m.shininess : '', m.flatShading, m.side].join() : null;
// Merge every mesh under g that shares a material into one mesh, so a detailed part draws cheaply.
// Meshes marked userData.keep (they move by themselves) are left alone.
// blend: materials that differ only in colour (kindOf) share a mesh too, the colours going onto its vertices. For things
// whose colours are never changed again (a bike on show, a bike being ridden).
const MX = new THREE.Matrix4(), NM = new THREE.Matrix3();
export const bake = (g, blend) => wholly(bakeSteps(g, blend));
export function* bakeSteps(g, blend = false) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), groups = new Map(); let some = 0;
  g.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.keep) return;
    let k = o.parent;
    while (k !== g) { if (k.userData.keep) return; k = k.parent; }
    const key = blend && !o.geometry.attributes.color && kindOf(o.material) || o.material;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  });
  for (const [key, list] of groups) {
    if (list.length < 2) continue;
    const mixed = typeof key === 'string', m = mixed ? list[0].material.clone() : key;
    if (mixed) { m.color.set(0xffffff); m.vertexColors = true; }
    const mapped = !!m.map && list.every(o => o.geometry.attributes.uv);   // a textured material (bling.js's pavé) keeps its UVs
    // Every corner of every triangle is written once, straight into the merged arrays (it used to go through an unindexed
    // copy, a moved copy and a joined copy; building a bike is mostly this). The sums are three's own applyMatrix4 and
    // applyNormalMatrix, so the numbers are the same to the bit.
    let n = 0;
    for (const o of list) n += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = mapped ? new Float32Array(n * 2) : null, col = mixed ? new Float32Array(n * 3) : null;
    let at = 0;
    for (const o of list) {
      const G = o.geometry, P = G.attributes.position.array, N = G.attributes.normal.array, U = mapped ? G.attributes.uv.array : null, I = G.index?.array;
      const e = MX.multiplyMatrices(inv, o.matrixWorld).elements, q = NM.getNormalMatrix(MX).elements, flip = MX.determinant() < 0, c = o.material.color;
      for (let i = 0, k = I ? I.length : P.length / 3; i < k; i++, at++) {
        const r = i % 3, j = flip && r ? i + (r === 1 ? 1 : -1) : i, v = (I ? I[j] : j) * 3;   // a mirrored part (scale.x -1): its triangles turned back round
        let x = P[v], y = P[v + 1], z = P[v + 2];
        const w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
        pos[at * 3] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; pos[at * 3 + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; pos[at * 3 + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
        x = N[v]; y = N[v + 1]; z = N[v + 2];
        const nx = q[0] * x + q[3] * y + q[6] * z, ny = q[1] * x + q[4] * y + q[7] * z, nz = q[2] * x + q[5] * y + q[8] * z, l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        nor[at * 3] = nx * l; nor[at * 3 + 1] = ny * l; nor[at * 3 + 2] = nz * l;
        if (uv) { uv[at * 2] = U[v / 3 * 2]; uv[at * 2 + 1] = U[v / 3 * 2 + 1]; }
        if (col) { col[at * 3] = c.r; col[at * 3 + 1] = c.g; col[at * 3 + 2] = c.b; }
      }
      G.dispose();
      o.removeFromParent();
      if ((some += I ? I.length : P.length / 3) > 6000) { some = 0; yield; }      // (between two pieces: MX and NM are everybody's)
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    if (uv) geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const merged = new THREE.Mesh(geo, m);
    merged.castShadow = true;
    g.add(merged);
  }
  // Empty groups left behind are harmless but untidy.
  const empty = [];
  g.traverse(o => { if (o !== g && o.isGroup && !o.children.length && !o.userData.keep) empty.push(o); });
  empty.forEach(o => o.removeFromParent());
  return g;
}

// A thing that will never move again (a bike in a workshop's stand, a kept bike at home): every mesh that shares a
// material becomes one, moving parts and all, and no matrix is worked out again. Fewer objects for three to walk each frame.
// one: a bike, or a few, as nearly one mesh whatever they are made of (onemesh.js).
export const still = (g, one) => wholly(stillSteps(g, one));
export function* stillSteps(g, one = false) {
  g.traverse(o => { if (o.userData.keep) o.userData.keep = false; });
  yield* bakeSteps(g, true);
  one &&= yield* oneMeshSteps(g, new Set());
  g.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; });
  return one || lighten(g);
}

// Loose flat-coloured props that never move (posts, signs, pads): all of them under g become one mesh with vertex colours,
// one draw call whatever their colours. For plain Lambert materials with no texture only; g itself is returned, holding the
// one mesh (in g's own space). Anything else under g is left as it is.
export function bakeFlat(g, only = () => true) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), list = [], pos = [], nor = [], col = [];
  g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.material.isMeshLambertMaterial && !o.material.map && !o.material.transparent && !o.material.wireframe && o.material.side === THREE.FrontSide && !o.children.length && only(o)) list.push(o); });
  if (list.length < 2) return g;
  let n = 0, flatShading = false;
  for (const o of list) {
    const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)), c = o.material.color, k = geo.attributes.position.count;
    const tint = new Float32Array(k * 3);
    for (let i = 0; i < k; i++) { tint[i * 3] = c.r; tint[i * 3 + 1] = c.g; tint[i * 3 + 2] = c.b; }
    pos.push(geo.attributes.position.array); nor.push(geo.attributes.normal.array); col.push(tint);
    n += k; flatShading ||= o.material.flatShading;
    geo.dispose(); o.geometry.dispose(); o.material.dispose(); o.removeFromParent();
  }
  const join = arrays => { const out = new Float32Array(n * 3); let at = 0; for (const a of arrays) { out.set(a, at); at += a.length; } return out; };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(join(pos), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(join(nor), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(join(col), 3));
  const merged = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading }));
  merged.castShadow = true;
  merged.matrixAutoUpdate = false;
  g.add(merged);
  const empty = [];
  g.traverse(o => { if (o !== g && o.isGroup && !o.children.length) empty.push(o); });
  empty.forEach(o => o.removeFromParent());
  return g;
}

// ---- looks by part id, where the catalogue's own fields don't say enough ----
const PEDAL = {
  'kitamori-kamoshika-pedals': 'beartrap', 'kitamori-rainshadow-pedals': 'spd',
  'suntour-xc-ii': 'beartrap', 'mks-sylvan-touring': 'quill', 'mks-lambda': 'ribbed', 'mks-allways': 'ribbed',
  'wellgo-mg1': 'pins', 'crank-brothers-stamp': 'pins', 'mks-gr9': 'blocks', 'shimano-pd-m737': 'spd', 'shimano-pd-m520': 'spd',
  'shimano-xt-m730-pedals': 'beartrap', 'mks-xc-iii': 'beartrap', 'mks-bm-7': 'beartrap', 'dmr-v8': 'thin', 'oneup-aluminum': 'thin',
  'specialized-boomslang': 'thin', 'deity-black-kat': 'thin', 'race-face-chester': 'thin', 'shimano-pd-m747': 'spd', 'shimano-pd-m959': 'spd',
  'shimano-pd-m8120': 'spdTrail', 'shimano-pd-eh500': 'spdPlatform', 'crank-brothers-eggbeater': 'egg', 'crank-brothers-mallet-e': 'egg',
  'shimano-pd-m324': 'spdPlatform', 'time-atac': 'atac', 'onza-ho': 'onza', 'simworks-tiny-bubbly': 'pierced', 'yoshimura-chilao': 'pins',
};
// Bear trap cages. teeth along each plate; tall: every other tooth stands proud; sag dips the plate's middle; h is its height;
// ends: the cage goes on round both ends (a BMX cage); body: the middle's colour.
const TRAP = {
  'suntour-xc-ii': {}, 'mks-xc-iii': { teeth: 10, sag: 0.0035 },
  'shimano-xt-m730-pedals': { teeth: 9, sag: 0.002, h: 0.024, body: 0x3a3c42, slots: true },
  'mks-bm-7': { teeth: 13, tall: false, sag: 0, h: 0.02, ends: true },
};
// Thin platforms, seen from above in halves of the pedal: k is the corners' cut (m), waist how far the ends draw in at the spindle,
// ribs the windows a side of the spindle, edge and mid the thickness (m) at the rim and over the spindle, pins [x, z] on the +z half.
const THIN = {
  'dmr-v8': { k: 0.013, waist: 0, ribs: 2, edge: 0.0135, mid: 0.021, pins: [[-0.82, 0.88], [-0.27, 0.9], [0.27, 0.9], [0.82, 0.88]] },
  'oneup-aluminum': { k: 0.016, waist: 0.03, ribs: 2, edge: 0.0084, mid: 0.012, pins: [[-0.72, 0.88], [-0.24, 0.92], [0.24, 0.92], [0.72, 0.88], [0.92, 0.5]] },
  'specialized-boomslang': { k: 0.024, waist: 0.08, ribs: 3, edge: 0.0105, mid: 0.0129, pins: [[-0.6, 0.9], [-0.2, 0.93], [0.2, 0.93], [0.6, 0.9], [0.9, 0.52]] },
  'deity-black-kat': { k: 0.01, waist: 0.05, ribs: 3, edge: 0.009, mid: 0.0125, pins: [[-0.84, 0.88], [-0.3, 0.92], [0.3, 0.92], [0.84, 0.88]] },
  'race-face-chester': { k: 0.018, waist: 0.04, ribs: 2, edge: 0.0149, mid: 0.0185, pins: [[-0.7, 0.88], [-0.24, 0.92], [0.24, 0.92], [0.7, 0.88]] },
};
// shape: 'leather' (a stretched hide on a frame), 'padded', 'cambium'; rivets: 'steel' | 'copper' | 'big';
// springs; slot (a cut-out down the middle); kick (how far the tail turns up).
const SADDLE = {
  'brooks-b17': { shape: 'leather', rivets: 'steel' }, 'brooks-b17-black': { shape: 'leather', rivets: 'steel' },
  'brooks-b67': { shape: 'leather', rivets: 'steel', springs: true }, 'brooks-flyer': { shape: 'leather', rivets: 'steel', springs: true },
  'brooks-swift': { shape: 'leather', rivets: 'copper' }, 'selle-san-marco-regal': { shape: 'leather', rivets: 'big' },
  'gilles-berthoud-aspin': { shape: 'leather', rivets: 'steel' }, 'selle-anatomica-x1': { shape: 'leather', rivets: 'steel', slot: true },
  'brooks-c17': { shape: 'cambium' }, 'brooks-c15': { shape: 'cambium' }, 'brooks-team-pro': { shape: 'leather', rivets: 'big' }, 'brooks-b17-narrow': { shape: 'leather', rivets: 'steel' },
  'selle-italia-flite': { shape: 'padded', thin: true, kick: 0.25 }, 'selle-italia-turbo': { shape: 'padded', kick: 0.1 },
  'selle-san-marco-rolls': { shape: 'padded', kick: 0.15 }, 'wtb-sst': { shape: 'padded', kick: 0.3 },
  'wtb-rocket-v': { shape: 'padded', kick: 0.55 }, 'wtb-speed-v': { shape: 'padded', kick: 0.4 },
};
// Wide-profile cantilevers stick their arms far out; low-profile ones stand nearly upright.
const CANTI = { 'paul-neo-retro': 'wide', 'mafac-cantilever': 'wide', 'dia-compe-986': 'wide', 'tektro-cr720': 'wide', 'tektro-oryx': 'wide', 'kitamori-kamoshika-cantis': 'wide' };
const GRIP = {
  'oury-black': 'ribbed', 'oury-olive': 'ribbed', 'ritchey-true-grip': 'ribbed', 'pdw-whiskey': 'leather', 'brooks-slender': 'leather',
  'esi-chunky-orange': 'chunky', 'cork': 'cork', 'odi-mushroom-red': 'mushroom', 'ergon-gc1': 'wing', 'ergon-gp1': 'wing',
  'grab-on-foam': 'foam', 'odi-ruffian-blue': 'lockon',
};
// Flange radius of each hub, metres; large-flange hubs make the spokes start further out.
// A hub shell's outline between its flanges: [how far out from the middle, 0 to 1; radius in mm] from one side to the other half's
// mirror. 'cup': Shimano's and its kin, a slim barrel flaring to each flange over the bearing cups; 'tube': a fat straight barrel;
// 'waist': machined, a big smooth curve in to a narrow middle; 'step': Hope's and Industry Nine's, a fat middle stepping up.
const SHELL = { cup: [[0, 11.5], [0.5, 11.5], [0.78, 14.5], [0.93, 16.5]], tube: [[0, 16], [0.8, 16], [0.93, 18]],
  waist: [[0, 12], [0.35, 12.8], [0.65, 15.5], [0.93, 20]], step: [[0, 14.5], [0.42, 14.5], [0.46, 17], [0.74, 17], [0.93, 21]] };
const HUBLOOK = { 'chris-king-classic': 'waist', 'chris-king-iso-disc': 'waist', 'white-industries-mi5': 'waist', 'white-industries-xmr': 'waist',
  'white-industries-eno-eccentric': 'waist', 'phil-wood-track': 'tube', 'phil-wood-touring-135': 'tube', 'phil-wood-disc-135': 'tube', 'ringle-super-bubba-boost': 'waist', 'surly-ultra-new-135': 'tube', 'suntour-xc-pro-hub': 'tube', 'salsa-mukluk-177': 'tube',
  'hope-pro-4': 'step', 'hope-pro-2-evo': 'step', 'hope-fatsno-177': 'step', 'hope-fatsno-197': 'step', 'industry-nine-hydra': 'step', 'onyx-vesper': 'step' };
const FLANGE = { 'normandy-high-flange': 0.0325, 'hope-pro-4': 0.031, 'chris-king-classic': 0.0255, 'industry-nine-hydra': 0.029, 'onyx-vesper': 0.03, 'white-industries-mi5': 0.026, 'phil-wood-touring-135': 0.0295, 'phil-wood-disc-135': 0.033 };

// Drivetrain looks by group. A part's id minus its slot suffix (-rd, -fd, -cranks, -shifters) is the key.
// rd: the rear derailleur's family, its shape in the RD table; fd: the front one's kind ('old', 'sleek', 'side', 'road');
// plate, body, cage, ink: the colours of the parallelogram's outer plate (where the model name is printed), the knuckles, the
// cage and the name; pulley: jockey wheel colour; clutch: a clutch housing on the front knuckle.
// arm: crank arm shape: 'forged' (slim, tapered), 'xtr' (broad and flat with a bright face), 'cook'
// (round tubes with a separate star spider), 'hollow4' (wide, four arms), 'hollow' (chunky, direct-mount ring).
// thumb: 'shimano' | 'suntour' (a round ratchet dome) | 'silver' (a round barrel body); indicator: Rapidfire's gear window.
const LOOK = {
  'shimano-xt-m730': { rd: 'classic', plate: BLACK, label: true, arm: 'forged', thumb: 'shimano' },
  'shimano-lx-m550': { rd: 'classic', plate: BLACK, label: true, arm: 'forged', thumb: 'shimano' },
  'shimano-dx-m650': { rd: 'classic', plate: BLACK, label: true, arm: 'forged', thumb: 'shimano' },
  'shimano-xt-m735': { rd: 'classic', plate: BLACK, label: true, arm: 'forged', indicator: true },
  'shimano-xt-m737': { rd: 'bow', plate: BLACK, label: true, arm: 'xtr', indicator: true },
  'shimano-xt-m739': { rd: 'bow', plate: 0x2a2a2e, label: true, arm: 'xtr', indicator: true },
  'shimano-xtr-m900': { rd: 'classic', plate: 0x56657a, label: true, arm: 'xtr', indicator: true },
  'shimano-xtr-m950': { fd: 'sleek', rd: 'sleek', plate: 0x5b5f67, cage: 0x2a2a2e, arm: 'xtr', indicator: true },
  'shimano-xtr-m952': { fd: 'sleek', rd: 'sleek', plate: 0x4a4e56, cage: 0x2a2a2e, arm: 'hollow4' },
  'shimano-xt-m750': { fd: 'sleek', rd: 'sleek', plate: 0x7a7e86, cage: 0x2a2a2e, arm: 'hollow4' },
  'shimano-xt-m772': { rd: 'shadow', plate: 0xc4c8cf, body: 0x232326, cage: 0xaeb2b8 },
  'shimano-stx-rc': { rd: 'classic', plate: 0x2c2c30, label: true, arm: 'forged', indicator: true },
  'suntour-xc-pro': { rd: 'suntour', plate: BLACK, label: true, body: 0xc9cdd3, cage: 0xb4b8bf, pulley: 0xa9adb3, arm: 'forged', thumb: 'suntour' },
  'suntour-xc-comp': { rd: 'suntour', plate: BLACK, label: true, arm: 'forged', thumb: 'suntour' },
  'suntour-power-ratchet': { thumb: 'suntour' },
  'simplex-prestige': { fd: 'road', rd: 'campy', ink: '#c8412f', plate: 0x202023, body: 0x202023, cage: 0xb9bcc2, label: true }, 'raleigh-52-40': { arm: 'forged' },
  'sram-esp-9': { rd: 'sram', plate: 0x34363b, body: 0x34363b, cage: 0xb9bcc2 },
  'microshift-advent-x': { rd: 'shadow', plate: 0x8a8d93, clutch: true, gold: true },
  'shimano-cues-u6000': { rd: 'shadow', plate: 0x3a3a3e, clutch: true, arm: 'hollow' },
  'shimano-deore-m6100': { rd: 'shadow', plate: 0x3a3a3e, clutch: true, arm: 'hollow' },
  'cook-bros-e': { arm: 'cook' }, 'sugino-xd2': { arm: 'forged' }, 'white-industries-mr30': { arm: 'cnc' }, 'white-industries-m30': { arm: 'cnc' },
  'white-industries-vbc-46-30': { arm: 'cnc' }, 'middleburn-rs7': { arm: 'cnc' }, 'middleburn-rs8-xtype': { arm: 'cnc' }, 'hope-evo': { arm: 'cnc' }, 'cane-creek-eewings': { arm: 'cnc' },
  'shimano-xt-m8100': { arm: 'hollow' }, 'sram-gx-eagle': { arm: 'hollow' }, 'race-face-turbine-cinch': { arm: 'hollow' }, 'rivendell-silver1-double': { arm: 'forged' }, 'rivendell-silver3-low-double': { arm: 'forged' },
  'rivendell-silver2-thumb': { thumb: 'silver' },
  'shimano-deore-m6000': { rd: 'shadow', plate: 0x3a3a3e, clutch: true }, 'shimano-xt-m8000': { rd: 'shadow', plate: 0x3f4248, body: 0x2a2a2e, cage: 0x26262a, clutch: true }, 'shimano-grx-rx810': { rd: 'shadow', plate: 0x3a3a3e, clutch: true },
  'shimano-deore-m6025': { silver: true, plate: 0x3a3a3e }, 'shimano-xt-m8025': { fd: 'side', silver: true, plate: 0x2a2a2e }, 'campagnolo-record-4-hole': { fd: 'road' },
  'campagnolo-super-record-drilled': { rd: 'campy', plate: 0xc9cdd3 }, 'huret-jubilee-drilled': { rd: 'jubilee', plate: 0xd8dbe0 },
  'madrone-jab': { rd: 'jab', plate: 0x1e1e21, cage: 0x1e1e21, clutch: true }, 'paul-powerglide': { rd: 'paul', plate: 0xc9cdd3 },
  'huret-duopar': { rd: 'duopar', plate: 0x232326, body: 0x84888f, cage: 0x9a9ea6 }, 'suntour-v-gt': { rd: 'vgt', ink: '#33353a', plate: 0xd8dbe0, label: true },
  'rene-herse': { arm: 'forged' }, 'ta-cyclotouriste': { arm: 'forged' }, 'kooka': { arm: 'cnc' }, 'grafton-speed-stix': { arm: 'cnc' }, 'appleman-2xr': { arm: 'cnc' }, 'ingrid-crs-r2': { arm: 'cnc' },
};
// A colourway of a part (catalogue.js) looks like the part: tables here are keyed by the first colour's id.
// A drilled-out part looks like the one it was made from (`looks`), with holes.
const pid = part => part.base ?? part.looks ?? part.id;
const look = part => part.by && !part.house && houseOf(part)?.look || LOOK[pid(part)] || LOOK[pid(part).replace(/-(rd|fd|cranks|shifters?)$/, '')] || houseOf(part)?.look || {};

// A flat plate in the y-z plane, extruded along -x from x: points are [z, y] pairs.
function plateYZ(g, m, pts, x, t = 0.002, holes = []) {
  const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
  for (const [z, y, rz, ry, a] of holes) { const h = new THREE.Path(); h.absellipse(z, y, rz, ry, 0, Math.PI * 2, true, a); sh.holes.push(h); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false });
  geo.rotateY(-Math.PI / 2);
  return put(g, geo, m, [x + t / 2, 0, 0]);
}

// ---- drivetrain ----

// Moves everything on a baked part more than 2 cm from the middle `by` metres farther out, stretching what spans it (a spindle):
// a crankset for a wide frame.
function apart(g, by) {
  if (by) g.traverse(o => {
    if (o.isMesh) {                          // bake leaves a mesh alone in its material where it was put (a single ring): into its corners first
      o.updateMatrix();
      o.geometry.applyMatrix4(o.matrix);
      o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);
    }
    const p = o.geometry?.attributes.position;
    if (p) for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (Math.abs(x) > 0.02) p.setX(i, x + Math.sign(x) * by); }
  });
  return g;
}

// How a crank arm is cut, by style (LOOK): half its width at the axle and at the pedal's eye, how deep it is, and its bevel.
const armCut = part => {
  const st = look(part).arm, modern = (part.arms ?? 5) === 4 && (part.year ?? 0) >= 2010 || part.color === 0x26262a;
  return [...{ xtr: [0.019, 0.011, 0.012], hollow4: [0.02, 0.012, 0.015], hollow: [0.022, 0.013, 0.017], cnc: [0.0165, 0.0102, 0.0125] }[st] ?? (modern ? [0.019, 0.0125, 0.013] : [0.0175, 0.0118, 0.013]), st === 'cnc' ? 0.0035 : 0.002];
};
// How far out from the arm's middle its outer face is at the pedal's eye: a pedal's axle screws in there.
export const eyeFace = part => { if (houseOf(part)?.arm) return houseOf(part).face; if (look(part).arm === 'cook') return 0.008; const [, , depth, bevel] = armCut(part); return depth / 2 + bevel; };
// How far a pedal's middle is from that face. The pedal's body stops short of the arm by a neck of bare axle, 5 mm past the boss on its
// inner end (`ends` in pedal); a clip pedal's narrow body still sits 53 mm out, where its cleat goes (a guess at what real ones are).
export const pedalOut = part => Math.max(0.053, (part.size?.[0] ?? 0.09) / 2 + 0.01);

// Chainrings, spider and both arms. Origin on the axle. The right arm points down (-y) at x = -armX.
// bolts and caps are the build's chainring bolts and crank caps (Hardware tab), when it has them.
export function crankset(part, M, { crank = 0.17, armX = ARM_X, wide = 0, bolts = null, caps = null } = {}) {
  const g = new THREE.Group(), alloy = M(part.color ?? SILVER), bolt = M(STEEL), st = look(part);
  // direct: the ring fits straight onto the arm, no spider (Hollowtech-style, White Industries, Middleburn X-type);
  // ext: the spindle is fixed to the right arm, in bearings outside the shell. 'cnc' arms are machined from bar stock
  // (White Industries, Middleburn, Hope): slim, softly rounded, a groove down the face.
  const direct = !!part.direct || st.arm === 'hollow', ext = part.spindle === 'external' || st.arm === 'hollow', cnc = st.arm === 'cnc';
  // White Industries bolt both arms onto the spindle, an extractor cap over each bolt (whiteind.com); so does any crank given extractor caps.
  const own = houseOf(part);                      // a maker with a look of its own draws the arms and the ring's windows
  const wi = pid(part).startsWith('white-industries-'), bolted = wi || caps?.style === 'extractor';
  const swapped = direct && part.ringColor != null;        // another maker's direct mount ring on it: not its own web
  const rings = [...(part.rings ?? [40])].sort((a, b) => b - a), n = rings.length, arms = part.arms ?? 5;
  const ringX = i => -RING_X - (n - 1 - i) * RING_STEP;
  // Bolt circles: 110/74 on the early triples, 94/58 once the granny went to 22 or less, 104/64 on 4-arm cranks.
  // The smallest ring of a triple, or of a double whose small ring is too small for the outer circle, bolts to
  // the inner circle behind the spider.
  const std = part.bcd < 90 ? part.bcd / 2000 : arms === 4 ? 0.052 : n > 1 && rings[n - 1] <= 22 ? 0.047 : n === 1 ? 0.065 : 0.055;
  const low = n > 1 && rings[n - 1] * TOOTH < std + 0.012, onOuter = low ? rings.slice(0, n - 1) : rings;
  const outer = Math.min(onOuter[onOuter.length - 1] * TOOTH - 0.012, std);
  const inner = arms === 4 ? 0.032 : n > 1 && rings[n - 1] <= 22 ? 0.029 : 0.037;
  const dark = M(BLACK), hardware = M(bolts?.color ?? STEEL), capKind = { extractor: 'pins', dust: 'dust', bolt: 'hex' }[caps?.style];
  const capM = caps?.color != null ? M(caps.color) : hardware;
  // The extractor cap in each arm's boss: threads for the crank puller, closed by a dust cap with two pin holes
  // (older Shimano and SunTour) or a self-extracting cap with an 8 mm hex socket (XTR, later XT, Cook Bros).
  const cap = (s, x, kind) => {
    discX(g, dark, 0.0118, 0.0012, s * (x - 0.0004), 0, 0, 14);          // the shadow line round the recess
    kind = capKind ?? kind;
    discX(g, capM, 0.0105, 0.0026, s * x, 0, 0, caps?.sides ?? 14);
    if (kind === 'hex') discX(g, dark, 0.0046, 0.0012, s * (x + 0.0009), 0, 0, 6);
    else if (kind === 'dust') box(g, dark, [0.0012, 0.012, 0.0018], [s * (x + 0.0009), 0, 0]);   // a plain dust cap with a coin slot
    else for (const k of [-1, 1]) discX(g, dark, 0.0016, 0.0012, s * (x + 0.0009), k * 0.0055, 0, 5);
  };
  rings.forEach((teeth, i) => {
    const granny = low && i === n - 1, pitch = teeth * TOOTH;
    const web = WEBS[part.ringWeb];            // a ring with a look of its own (swaplooks.js): its windows go from the bolts, or the axle, out to the teeth
    const hole = web ? direct ? 0.024 : outer - 0.007 : direct && own?.star && !swapped ? pitch - 0.0185 : direct ? 0.024 : Math.max((granny ? inner : outer) - 0.007, pitch - (i === 0 ? 0.022 : 0.015));
    // The big ring is alloy with a bright machined chamfer round its inside edge; the steel middle and small
    // rings are a darker grey, so the three read apart.
    const steelRing = part.color === 0x26262a ? 0x3a3a3e : n > 1 ? 0x666a71 : STEEL;
    // Swapped rings (the rings slot) are all in their own colour; a machined direct-mount ring has windows cut in its web.
    const ringM = part.ringColor != null ? M(part.ringColor) : i === 0 && (n > 1 || own) ? alloy : M(steelRing);
    put(g, gearGeometry(teeth, hole, 0.0028, web ?? ((part.ringColor != null ? part.ringDrilled : part.drilled) ? 'drilled' : direct && own?.star && !swapped ? 0 : direct ? 'arms' : part.ringColor != null && n === 1 ? 4 : 0), true), ringM, [ringX(i), 0, 0]);
    if (i === 0 && part.guard) {               // a guard ring outside the big ring, to keep trousers off the teeth
      const ga = new THREE.RingGeometry(pitch - 0.012, pitch + 0.008, 56, 1);
      put(g, ga, alloy, [ringX(0) - 0.0045, 0, 0], [0, Math.PI / 2, 0]);
      put(g, ga.clone(), alloy, [ringX(0) - 0.0046, 0, 0], [0, -Math.PI / 2, 0]);
    }
    if (i === 0) hoopX(g, M(part.color === 0x26262a ? 0x55585e : 0xe8ebef), hole + 0.0011, 0.0011, [ringX(0) - 0.0015, 0, 0], 40);
    if (i === 0) hoopX(g, M(part.color === 0x26262a ? 0x55585e : 0xe8ebef), pitch - 0.0052, 0.0008, [ringX(0) - 0.0015, 0, 0], 48);   // the root of the teeth
    // tabs from the bolt circle out to each ring
    for (let k = 0; k < arms; k++) {
      const a = (k / arms) * Math.PI * 2 + 0.3, r0 = granny ? inner : outer;
      // in the ring's own metal: round the bolt, flaring out to meet the ring
      if (!direct && hole > r0 - 0.004) {
        const c = Math.cos(a), s = Math.sin(a), P = (r, q) => [s * r + c * q, c * r - s * q], tab = [];
        for (let j = 0; j <= 6; j++) { const t = Math.PI * j / 6; tab.push(P(r0 - Math.sin(t) * 0.0068, Math.cos(t) * 0.0068)); }
        tab.push(P((r0 + hole) / 2, -0.0072), P(hole + 0.0012, -0.0125), P(hole + 0.003, 0), P(hole + 0.0012, 0.0125), P((r0 + hole) / 2, 0.0072));
        plateYZ(g, ringM, tab, ringX(i), 0.0026);
      }
    }
    // Shift pins and ramps on the inside of a Hyperglide-era big ring, to lift the chain up.
    if (i === 0 && n > 1 && (part.year ?? 2000) >= 1990) for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + 0.9;
      discX(g, hardware, 0.0013, 0.004, ringX(0) + 0.002, Math.cos(a) * (pitch - 0.008), Math.sin(a) * (pitch - 0.008), 5);
    }
  });
  const sx = n > 1 ? ringX(1) : ringX(0) - 0.003;
  if (direct && own?.star && !swapped) { const o = new THREE.Group(); own.star(o, { part, M, x: ringX(0) - 0.0014, r: rings[0] * TOOTH - 0.0185, from: -armX + 0.006, arms }); g.add(o); }
  else if (direct) discX(g, cnc ? M(STEEL) : alloy, 0.026, 0.008, sx + 0.004, 0, 0, 16);   // direct mount: the ring bolts to a lockring, no spider
  else {
    let front = 9;                               // how far out the spider comes at its tips: the bolts' heads are on top of that
    if (own?.spider) { const o = new THREE.Group(); own.spider(o, { part, M, alloy, arms, outer, x: n > 1 ? (ringX(0) + ringX(1)) / 2 : ringX(0) - 0.0006 });     // deeper than the plain one below, so a lone ring sits in the middle of it: farther in and it meets a fat chain stay
      const c = Math.cos(0.3) * outer, s = Math.sin(0.3) * outer; o.updateMatrixWorld(true); o.traverse(m => { const p = m.geometry?.attributes.position, q = new THREE.Vector3(); if (p) for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (Math.hypot(q.y - c, q.z - s) < 0.014) front = Math.min(front, q.x); } }); g.add(o); }
    else if (st.arm !== 'cook') {                // the spider, cast in one with the right arm: broad arms tapering out
      const broad = st.arm === 'xtr' || st.arm === 'hollow4', wr = broad ? 0.011 : 0.0095, wt = broad ? 0.0075 : 0.0068, r0 = Math.min(0.021, outer * 0.62);
      const sp = new THREE.Shape(), P = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
      for (let k = 0; k < arms; k++) {
        const a = (k / arms) * Math.PI * 2 + 0.3, pts = [];
        pts.push(P(r0, a - wr / r0 - 0.25), P(r0 + 0.004, a - wr / (r0 + 0.004)), P(Math.max(outer, r0 + 0.005), a - wt / outer));
        for (let j = 1; j < 6; j++) { const t = -Math.PI / 2 + j / 6 * Math.PI; pts.push([Math.cos(a) * outer + Math.cos(a + t) * wt, Math.sin(a) * outer + Math.sin(a + t) * wt]); }
        pts.push(P(outer, a + wt / outer), P(r0 + 0.004, a + wr / (r0 + 0.004)), P(r0, a + wr / r0 + 0.25));
        pts.forEach(([y, z], j) => (k === 0 && j === 0 ? sp.moveTo(z, y) : sp.lineTo(z, y)));
      }
      sp.closePath();
      const spx = n > 1 ? (ringX(0) + ringX(1)) / 2 : ringX(0) + 0.0035;     // between the big ring and the next, where it shows
      plateYZ(g, alloy, sp.getPoints(1).map(p => [p.x, p.y]), spx, 0.0042);
      discX(g, alloy, Math.min(0.024, outer - 0.0075), 0.012, sx - 0.006, 0, 0, 28);                 // the boss where spider meets arm
    }
    for (let k = 0; k < arms; k++) {          // the chainring bolts at the spider's tips
    const a = (k / arms) * Math.PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a);
    if (st.arm === 'cook') bar(g, M(0x9a9ea6), 0.008, 0.006, v(sx, c * 0.016, s * 0.016), v(sx, c * outer, s * outer));
    if (st.arm === 'cook') discX(g, M(0x9a9ea6), 0.006, 0.006, sx, c * outer, s * outer, 8);   // Cook's separate star spider
    // Chainring bolts: a sleeve nut through the rings, a domed head with a hex socket outside, a slotted nut behind.
    const last = low ? n - 2 : n - 1;
    discX(g, bolt, 0.0042, (ringX(last) - ringX(0)) + 0.006, (ringX(0) + ringX(last)) / 2, c * outer, s * outer, 6);
    boltHead(g, M, bolts ?? { color: STEEL }, Math.min(ringX(0) - 0.0016, front), c * outer, s * outer, k, arms);
    discX(g, hardware, 0.0048, 0.0022, Math.max(sx, ringX(last)) + 0.0042, c * outer, s * outer, 6);
    if (low) {                                   // the small ring's bolts go in from behind
      discX(g, bolt, 0.0035, 0.008, ringX(n - 1), c * inner, s * inner, 6);
      discX(g, hardware, 0.0045, 0.002, ringX(n - 1) + 0.0035, c * inner, s * inner, 10);
      discX(g, dark, 0.0017, 0.001, ringX(n - 1) + 0.0046, c * inner, s * inner, 6);
    }
  }
  }
  if (low) for (let k = 0; k < arms; k++) {      // the small ring's own little bolt circle
    const a = (k / arms) * Math.PI * 2 + 0.3;
    bar(g, alloy, 0.008, 0.005, v(ringX(n - 1), 0, 0), v(ringX(n - 1), Math.cos(a) * inner, Math.sin(a) * inner));
  }
  // Arms, by style (LOOK): a flat taper from a round boss to the pedal eye, or Cook Bros' round tubes.
  if (own?.arm) for (const s of [-1, 1]) {
    const a = new THREE.Group();
    own.arm(a, { part, M, crank });
    a.position.x = s * armX; if (s < 0) a.rotation.z = Math.PI;
    g.add(a);
    cap(s, armX + (own.boss ?? own.face) + 0.0006, 'hex');
    discX(g, M(STEEL), 0.0062, 0.0012, s * (armX + own.face), s * crank, 0, 8);
  } else if (st.arm === 'cook') for (const s of [-1, 1]) {
    rod(g, alloy, 0.0105, v(s * armX, 0, 0), v(s * armX, s * crank, 0), 10, 0.0088);
    discX(g, alloy, 0.018, 0.019, s * armX, 0, 0, 14);
    discX(g, alloy, 0.013, 0.016, s * armX, s * crank, 0, 10);
    cap(s, armX + 0.0095, 'hex');
  } else {
    const [w0, w1, depth, bevel] = armCut(part), arm = new THREE.Shape();
    arm.moveTo(-w0, 0);
    arm.absarc(0, 0, w0, Math.PI, Math.PI * 2, false);
    if (st.arm === 'xtr') arm.quadraticCurveTo(w0 * 0.85, crank * 0.45, w1, crank); else arm.bezierCurveTo(w0 * 0.8, crank * 0.22, w1 * 0.72, crank * 0.72, w1, crank);     // waisted, then swelling round the pedal's eye
    arm.absarc(0, crank, w1, 0, Math.PI, false);
    if (st.arm === 'xtr') arm.quadraticCurveTo(-w0 * 0.85, crank * 0.45, -w0, 0); else arm.bezierCurveTo(-w1 * 0.72, crank * 0.72, -w0 * 0.8, crank * 0.22, -w0, 0);
    if (part.drilled) for (let k = 0; k < 8; k++) {      // drillium: a row of holes down the arm, smaller toward the pedal
      const t = 0.19 + k * 0.085, h = new THREE.Path();
      h.absarc(0, crank * t, 0.002 + (w0 + (w1 - w0) * t) * 0.42, 0, Math.PI * 2, true);
      arm.holes.push(h);
    }
    for (const s of [-1, 1]) {
      const geo = new THREE.ExtrudeGeometry(arm, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: cnc ? 0.003 : 0.002, bevelSegments: !FINE ? 1 : cnc ? 3 : 2, curveSegments: FINE ? 10 : 4 });
      geo.translate(0, 0, -depth / 2);
      geo.rotateY(Math.PI / 2);
      if (s < 0) geo.rotateX(Math.PI);
      put(g, geo, alloy, [s * armX, 0, 0]);
      if (cnc) {                     // a machined groove down the outer face, darker
        const gr = new THREE.Shape(); gr.moveTo(-0.0024, crank * 0.2); gr.lineTo(0.0024, crank * 0.2); gr.lineTo(0.0018, crank * 0.78); gr.lineTo(-0.0018, crank * 0.78); gr.closePath();
        const face = new THREE.ShapeGeometry(gr); face.rotateY(s * Math.PI / 2); if (s < 0) face.rotateX(Math.PI);
        put(g, face, M(part.color === 0x26262a || part.color === 0x1e1e21 ? 0x55585e : 0x6a6e75), [s * (armX + depth / 2 + 0.0039), 0, 0]);
      } else if (st.arm !== 'hollow' && !part.drilled) {     // the flat outer face, polished brighter: broad on XTR, a narrow flat on a forged arm
        const face = new THREE.ShapeGeometry(arm, 6), broad = st.arm === 'xtr' || st.arm === 'hollow4';
        face.scale(broad ? 0.72 : 0.5, 0.9, 1); face.translate(0, crank * 0.06, 0);
        face.rotateY(s * Math.PI / 2); if (s < 0) face.rotateX(Math.PI);   // facing outwards on both sides
        put(g, face, M(part.color === 0x26262a ? 0x45474d : broad ? 0xe4e7ec : 0xdadde2), [s * (armX + depth / 2 + 0.0021), 0, 0]);
      }
      const face = armX + depth / 2 + bevel;      // the arm's outer face, bevel and all: what is on it has to stand proud of this
      if (ext && bolted) {                       // an extractor cap on both arms: a threaded ring, two holes for the pin spanner, the arm bolt's hex in the middle
        discX(g, dark, 0.0136, 0.0012, s * face, 0, 0, 20);
        discX(g, capM, 0.0124, 0.003, s * face, 0, 0, caps?.sides ?? 20);
        discX(g, dark, 0.0056, 0.0012, s * (face + 0.0013), 0, 0, 6);
        for (const k of [-1, 1]) discX(g, dark, 0.0013, 0.0012, s * (face + 0.0013), k * 0.0089, 0, 6);
      } else if (ext) {                          // two-piece crank: a preload cap on the left; the right arm's spindle is flush
        if (s > 0) {
          discX(g, caps?.color != null ? capM : dark, cnc ? 0.0125 : 0.0105, 0.003, armX + depth / 2 + 0.003, 0, 0, caps?.sides ?? (cnc ? 16 : 12));
          for (const k of [-1, 1]) discX(g, dark, 0.0018, 0.001, armX + depth / 2 + 0.0047, k * 0.004, 0, 5);
        } else discX(g, M(STEEL), 0.011, 0.002, -face, 0, 0, 12);
      } else cap(s, face + 0.0008, st.arm === 'xtr' || st.arm === 'hollow4' ? 'hex' : 'pins');
      if (ext && !wi && s > 0) for (const y of [0.026, 0.036]) {     // the left arm's pinch bolts
        rod(g, hardware, 0.0022, v(armX, y, -w0 - 0.003), v(armX, y, w0 + 0.003), 6);
        discX(g, hardware, 0.0032, 0.004, armX, y, w0 + 0.004, 6).rotation.set(Math.PI / 2, 0, 0);
      }
      discX(g, M(STEEL), w1 * 0.55, 0.002, s * (armX + depth / 2 + 0.002), s * crank, 0, 8);   // pedal thread insert
    }
  }
  bar(g, alloy, 0.016, 0.006, v(-0.064, 0, 0), v(sx, 0, 0));          // the arm's root, out to the spider
  discX(g, M(STEEL), 0.008, armX * 2, 0, 0, 0, 8);                     // the bottom-bracket spindle (hidden in the frame on a bike)
  if (ext) for (const s of [-1, 1]) {                                   // external bearing cups, outside the 68 mm shell
    discX(g, dark, 0.0205, 0.011, s * 0.0405, 0, 0, 16);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; box(g, dark, [0.009, 0.003, 0.003], [s * 0.0405, Math.cos(a) * 0.0215, Math.sin(a) * 0.0215], [a, 0, 0]); }
  }
  return apart(bake(g), wide);
}

// One pedal: its body centred on the origin, the spindle along x. s is the side (-1 right, +1 left);
// the outer end of the pedal is at x = s * w/2. Looks from product photos: the bear trap's silver X-shaped
// body in a black saw-toothed cage that dips in the middle; the Sylvan's flat toothed plates with
// windows and a quill on the outer end; SPD and ATAC as a rounded body with a steel binding on each face.
export function pedal(part, M, s = 1) {
  const g = new THREE.Group(), [w, l] = part.size ?? [0.09, 0.08], c = M(part.color ?? SILVER), dark = M(BLACK), steel = M(STEEL);
  const style = part.thin ? 'thin' : PEDAL[pid(part)] ?? 'ribbed', bright = M(0xd8dbe0);
  const barrel = (r, m = steel, len = w * 0.92) => discX(g, m, r, len, 0, 0, 0, 12);
  const ends = (r, m = steel) => {          // the dust cap outboard, the locknut boss where the spindle goes in
    discX(g, m, r, 0.006, s * (w / 2 + 0.003), 0, 0, 12);
    discX(g, m, r * 0.7, 0.002, s * (w / 2 + 0.0065), 0, 0, 6);
    discX(g, m, r * 1.05, 0.006, -s * (w / 2 + 0.002), 0, 0, 12);
  };
  // a cage plate across the pedal, toothed top and bottom; sag dips its middle, holes are [x, y, rx, ry]
  const toothed = (m, z, h, teeth, tall, sag = 0, holes = [], depth = 0.0028) => {
    const sh = new THREE.Shape(), step = w / teeth, dip = x => sag * (1 - (2 * x / w) ** 2);
    sh.moveTo(-w / 2, -h / 2 - dip(-w / 2));
    for (let i = 0; i < teeth; i++) {
      const x = -w / 2 + i * step, t = tall && i % 2 ? 0.0055 : 0.0032;
      const p0 = tall ? 0.45 : 0.3, p1 = tall ? 0.55 : 0.6;
      sh.lineTo(x + step * p0, -h / 2 - t - dip(x + step * p0)); sh.lineTo(x + step * p1, -h / 2 - t - dip(x + step * p1)); sh.lineTo(x + step, -h / 2 - dip(x + step));
    }
    for (let i = teeth - 1; i >= 0; i--) {
      const x = -w / 2 + i * step, t = tall && i % 2 ? 0.0055 : 0.0032;
      const p0 = tall ? 0.55 : 0.7, p1 = tall ? 0.45 : 0.4;
      sh.lineTo(x + step * p0, h / 2 + t - dip(x + step * p0)); sh.lineTo(x + step * p1, h / 2 + t - dip(x + step * p1)); sh.lineTo(x, h / 2 - dip(x));
    }
    for (const [x, y, rx, ry] of holes) { const p = new THREE.Path(); p.absellipse(x, y - dip(x), rx, ry, 0, Math.PI * 2, true); sh.holes.push(p); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
    geo.translate(0, 0, z - depth / 2);
    put(g, geo, m);
  };
  // a flat body seen from above (points [x, z]), t thick, centred on y, edges bevelled
  const slab = (m, pts, t, y = 0, holes = []) => {
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)));
    for (const h of holes) sh.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, z))));
    const b = Math.min(0.0015, t / 4), geo = new THREE.ExtrudeGeometry(sh, { depth: t - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1 });
    geo.translate(0, 0, -(t - 2 * b) / 2);
    geo.rotateX(Math.PI / 2);
    return put(g, geo, m, [0, y, 0]);
  };
  const oct = (a, b, k) => [[-a, -b + k], [-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k], [a - k, b], [-a + k, b], [-a, b - k]];
  // an SPD binding on one face (f = 1 top, -1 bottom): the steel claw the cleat's nose hooks under, the sprung jaw behind it that snaps
  // over its tail, the plate the cleat rests on, the coil springs on their pin and the tension screw
  const binding = (f, y, span, l = part.size[1]) => {
    const a = span / 2, q = l * 0.3, at = (m, pts, t, up) => slab(m, pts, t, (y + up) * f);
    box(g, dark, [span * 0.62, 0.0016, l * 0.4], [0, y * f, 0]);
    for (const e of [-1, 1]) box(g, steel, [span * 0.13, 0.0022, l * 0.34], [e * span * 0.27, (y + 0.0008) * f, 0]);          // the rails under the cleat
    at(bright, [[-a, q * 0.35], [-a, q * 0.95], [-a * 0.55, q * 1.3], [a * 0.55, q * 1.3], [a, q * 0.95], [a, q * 0.35], [a * 0.62, q * 0.3], [a * 0.5, q * 0.72], [-a * 0.5, q * 0.72], [-a * 0.62, q * 0.3]].reverse(), 0.0026, 0.0042);   // the front claw, a U
    for (const e of [-1, 1]) box(g, bright, [a * 0.36, 0.0045, q * 0.5], [e * a * 0.8, (y + 0.0018) * f, q * 0.62]);           // its feet
    at(bright, [[-a, -q * 1.0], [-a * 0.86, -q * 0.42], [-a * 0.45, -q * 0.55], [a * 0.45, -q * 0.55], [a * 0.86, -q * 0.42], [a, -q * 1.0], [a * 0.6, -q * 1.18], [-a * 0.6, -q * 1.18]], 0.0026, 0.0044);                                      // the rear jaw
    for (const e of [-1, 1]) box(g, bright, [0.0022, 0.0062, q * 0.62], [e * a * 0.96, (y + 0.0016) * f, -q * 0.86]);          // its cheeks
    discX(g, steel, 0.0014, span * 1.02, 0, (y + 0.0012) * f, -q * 1.1, 8);                                                    // the pin
    if (FINE) for (const e of [-1, 1]) for (let i = 0; i < 5; i++) put(g, new THREE.TorusGeometry(0.0026, 0.0007, 5, 12).rotateY(Math.PI / 2), steel, [e * (a * 0.35 + i * 0.0016), (y + 0.0012) * f, -q * 1.1]);   // the springs
    put(g, new THREE.CylinderGeometry(0.0019, 0.0019, 0.0045, 6).rotateX(Math.PI / 2), dark, [0, (y + 0.0022) * f, -q * 1.22]);   // the tension screw
  };
  // the amber reflector bolted to a cage's or platform's edge, in its dark frame (the pedals sold for the road have them)
  const reflector = (z, wide, h) => { box(g, dark, [w * wide + 0.004, h + 0.003, 0.003], [0, 0, z]); box(g, M(0xe8871e), [w * wide, h, 0.004], [0, 0, z + Math.sign(z) * 0.0008]); };
  const pin = (x, y, z, f, tall = 0.0045) => put(g, new THREE.CylinderGeometry(0.0013, 0.0015, tall, 6), steel, [x, (y + tall / 2) * f, z]);
  const own = houseOf(part);
  if (part.look?.pedal) {
    PEDALS[part.look.pedal](g, { M, part, c, w, l, s }); discX(g, steel, 0.0058, 0.01, -s * (w / 2), 0, 0, 12);
  } else if (own?.pedal) {
    own.pedal(g, { M, part, w, l, s });
    discX(g, steel, 0.0065, w * 0.98, 0, 0, 0, 12);
    ends(0.0078, c);
  } else if (style === 'beartrap') {
    const { teeth = 8, tall = true, sag = 0.003, h = 0.022, ends: boxed, slots, body: tone } = TRAP[pid(part)] ?? {}, body = M(tone ?? SILVER);
    const holes = (slots ? [-0.24, 0, 0.24] : [-0.3, -0.1, 0.1, 0.3]).map(k => [k * w, 0, w * (slots ? 0.09 : 0.045), slots ? 0.0035 : 0.003]);
    for (const z of [-1, 1]) toothed(c, z * l / 2, h, teeth, tall, sag, holes);
    barrel(0.0105, body, w * 0.86);
    for (const e of [-1, 1]) {
      if (boxed) {                                                        // the cage's own ends, rounded into the plates, bolted to a straight body
        box(g, c, [0.0028, h, l], [e * w * 0.5, 0, 0]);
        for (const z of [-1, 1]) discX(g, body, 0.0035, 0.005, e * (w / 2), 0, z * l * 0.3, 6);
        box(g, body, [0.014, h * 0.6, l * 0.94], [e * w * 0.3, 0, 0]);
        continue;
      }
      for (const z of [-1, 1]) bar(g, body, 0.008, 0.006, v(e * w * 0.3, 0, 0), v(e * w * 0.48, 0, z * (l / 2 - 0.002)), v(0, 1, 0));   // the X
      box(g, body, [0.005, h * 0.7, l * 0.5], [e * w * 0.47, 0, 0]);
    }
    if (!boxed) for (const z of [-1, 1]) for (const e of [-1, 1]) discX(g, body, 0.0035, 0.004, e * (w / 2 - 0.004), 0, z * (l / 2 - 0.003), 6);   // cage screws
    ends(0.0095, body);
  } else if (style === 'thin') {             // a machined or moulded platform you can see through, thin at the rim, on steel pins
    const { k, waist, ribs, edge, mid, pins } = (part.thin ?? THIN[pid(part)]), a = w / 2, b = l / 2, hub = 0.0085, rim = 0.0075, rib = 0.0055, wa = a * (1 - waist);
    const outline = [[-a, -b + k], [-a + k, -b], [a - k, -b], [a, -b + k], [wa, 0], [a, b - k], [a - k, b], [-a + k, b], [-a, b - k], [-wa, 0]];
    const windows = [];
    for (const z of [-1, 1]) for (let i = 0; i < ribs; i++) {             // each window: straight along the spindle, following the cut corners outside
      const span = (2 * a - 2 * rim - (ribs - 1) * rib) / ribs, x0 = -a + rim + i * (span + rib), x1 = x0 + span, c0 = i ? 0.002 : k * 0.75, c1 = i < ribs - 1 ? 0.002 : k * 0.75;
      const q = [[x0 + (i ? 0 : a * waist), hub + 0.003], [x1 - (i < ribs - 1 ? 0 : a * waist), hub + 0.003], [x1, b - rim - c1], [x1 - c1, b - rim], [x0 + c0, b - rim], [x0, b - rim - c0]].map(([x, y]) => [x, y * z]);
      windows.push(z > 0 ? q.reverse() : q);
    }
    slab(c, outline, edge, 0, windows);
    for (let i = 0; i < 2; i++) box(g, c, [w * 0.86, mid * (1 - 0.18 * i), hub * (1.1 + 0.75 * i)], [0, 0, 0]);   // the axle's housing, stepping down to the frame
    discX(g, c, Math.max(0.0088, mid * 0.56), w * 0.24, -s * w * 0.4, 0, 0, 14);                                  // the bearing's bulge by the crank
    for (const y of [-1, 1]) for (const z of [-1, 1]) for (const [x, q] of pins) pin(x * a * z, edge / 2, q * b * z, y);
    discX(g, steel, 0.0065, 0.006, -s * (w / 2 + 0.002), 0, 0, 12);
    discX(g, M(BLACK), 0.005, 0.0015, s * (w * 0.43 + 0.001), 0, 0, 8);
  } else if (style === 'spdTrail') {         // XT trail SPD: the race pedal's body and bindings in a slim cage, open fore and aft
    const a = w / 2, b = l / 2, t = 0.0155;
    const rail = [[-a * 0.42, b * 0.64], [a * 0.42, b * 0.64], [a * 0.52, b * 0.8], [a * 0.34, b * 0.87], [-a * 0.34, b * 0.87], [-a * 0.52, b * 0.8]];
    const cheek = e => [[e * a * 0.62, -b * 0.6], [e * a * 0.86, -b * 0.52], [e * a * 0.86, b * 0.52], [e * a * 0.62, b * 0.6]];
    slab(c, oct(a, b, 0.018), t * 0.66, 0, [[...rail].reverse(), rail.map(([x, z]) => [x, -z]), cheek(1).reverse(), cheek(-1)]);   // windows fore, aft and beside
    for (const z of [-1, 1]) box(g, c, [w * 0.42, t * 0.86, 0.004], [0, 0, z * (b - 0.003)]);                                      // the toe and heel rests
    slab(c, oct(w * 0.29, 0.029, 0.006), t);
    for (const e of [-1, 1]) discX(g, c, t * 0.44, w * 0.2, e * w * 0.38, 0, 0, 12);
    for (const f of [-1, 1]) binding(f, t / 2, w * 0.52, l * 0.62);
    barrel(0.0085, steel, w * 1.02);
    ends(0.0085);
  } else if (style === 'egg') {              // Crank Brothers: four wings round the spindle, bare (Eggbeater) or in a pinned platform (Mallet)
    const mallet = pid(part).includes('mallet'), a = w / 2, b = l / 2, reach = 0.0215, half = 0.018, wing = M(mallet ? 0xb9bdc4 : part.color ?? SILVER);
    if (mallet) {
      const t = 0.013;
      slab(c, oct(a, b, 0.016), t, 0, [oct(a * 0.7, 0.031, 0.006).reverse()]);
      for (const z of [-1, 1]) for (const e of [-1, 1]) slab(M(0x3a3c42), oct(a * 0.24, 0.0055, 0.002), t + 0.0006).position.set(e * a * 0.4, 0, z * b * 0.82);   // pockets in the plate
      for (const f of [-1, 1]) for (const z of [-1, 1]) for (const x of [-0.78, 0, 0.78]) pin(x * a, t / 2, z * b * (x ? 0.7 : 0.92), f);
      for (const f of [-1, 1]) for (const z of [-1, 1]) box(g, M(0x8e2a26), [a * 1.1, 0.0016, 0.004], [0, f * (t / 2 + 0.0004), z * b * 0.58]);                  // the red traction pads
    }
    for (let i = 0; i < 4; i++) {                                          // each wing: an arm at each end and the bar a cleat snaps under
      const q = i * Math.PI / 2 + (mallet ? 0.35 : Math.PI / 4), y = Math.cos(q) * reach, z = Math.sin(q) * reach, side = i % 2 ? 0.82 : 1;
      for (const e of [-1, 1]) bar(g, wing, 0.0065, 0.0028, v(e * half * side, y * 0.36, z * 0.36), v(e * half * side, y, z), v(-0, Math.cos(q + Math.PI / 2), Math.sin(q + Math.PI / 2)));
      discX(g, wing, 0.0024, half * 2 * side + 0.0028, 0, y, z, 10);
    }
    barrel(0.0085, wing, half * 2 + 0.006);
    for (let i = -4; i <= 4; i++) put(g, new THREE.TorusGeometry(0.0098, 0.0009, 5, 14).rotateY(Math.PI / 2), steel, [i * 0.0021, 0, 0]);   // the spring wound on the body
    discX(g, steel, 0.006, w * 0.96, 0, 0, 0, 12);
    ends(0.0075, mallet ? steel : wing);
  } else if (style === 'quill') {           // MKS Sylvan: two flat plates with windows, a quill on the outer end
    const h = 0.018, holes = [-0.3, -0.1, 0.1, 0.3].map(k => [k * w, 0, w * 0.065, 0.004]);
    for (const z of [-1, 1]) toothed(c, z * l / 2, h, 9, false, 0, holes);
    for (const z of [-1, 1]) reflector(z * (l / 2 + 0.0022), 0.4, 0.0095);
    barrel(0.0095);
    for (const e of [-1, 1]) {
      slab(c, oct(0.0025, l / 2, 0.001), h * 0.8, 0).position.x = e * w / 2;
      box(g, c, [0.004, 0.006, l * 0.6], [e * w / 2, 0, 0]);
    }
    discX(g, c, 0.011, 0.008, -s * (w / 2 - 0.004), 0, 0, 12);                                // the inner boss
    bar(g, c, 0.01, 0.004, v(s * w / 2, h / 2 - 0.002, l / 2 - 0.004), v(s * w / 2, h / 2 + 0.012, l / 2 - 0.014));   // the quill
    ends(0.0085, M(SILVER));
  } else if (style === 'spd' || style === 'atac' || style === 'onza') {
    const a = w / 2, b = l / 2, t = 0.018;
    if (style === 'spd' && ['shimano-pd-m520', 'shimano-pd-m959'].includes(pid(part))) {   // an open body: two side wings round a middle block
      slab(c, oct(a, b, 0.012), t * 0.8, 0, [oct(a * 0.72, b * 0.7, 0.006).reverse()]);
      slab(c, oct(a * 0.42, b * 0.86, 0.004), t);
    } else if (style === 'spd') {                             // the dense early body: a waisted block, its ends stepped down under the bindings
      slab(c, [[-a * 0.8, -b], [a * 0.8, -b], [a, -b * 0.7], [a * 0.9, 0], [a, b * 0.7], [a * 0.8, b], [-a * 0.8, b], [-a, b * 0.7], [-a * 0.9, 0], [-a, -b * 0.7]], t * 0.66);
      slab(c, oct(a * 0.8, b * 0.8, 0.007), t);
      for (const e of [-1, 1]) box(g, c, [a * 0.3, t * 0.86, b * 0.7], [e * a * 0.76, 0, 0]);
    } else slab(c, oct(a, b, 0.012), t);
    barrel(0.0085, steel, w * 1.02);
    if (style === 'spd') for (const f of [-1, 1]) binding(f, t / 2, w * 0.55);
    if (style === 'atac') for (const f of [-1, 1]) for (const z of [-1, 1]) {        // ATAC: a steel bar front and back, the rear one on a spring
      discX(g, bright, 0.0028, w * 0.85, 0, f * (t / 2 + 0.003), z * l * 0.32, 8);
      for (const e of [-1, 1]) box(g, steel, [0.004, 0.006, 0.008], [e * w * 0.4, f * (t / 2 + 0.002), z * l * 0.32]);
    }
    if (style === 'onza') for (const f of [-1, 1]) {        // Onza: an open steel hoop with yellow elastomers
      for (const z of [-1, 1]) discX(g, M(0xe2b93b), 0.0055, w * 0.22, 0, f * (t / 2 + 0.003), z * l * 0.3, 8);
      bar(g, bright, 0.004, 0.003, v(-w * 0.35, f * (t / 2 + 0.003), -l * 0.3), v(w * 0.35, f * (t / 2 + 0.003), l * 0.3));
      bar(g, bright, 0.004, 0.003, v(w * 0.35, f * (t / 2 + 0.003), -l * 0.3), v(-w * 0.35, f * (t / 2 + 0.003), l * 0.3));
    }
    ends(0.0085);
  } else if (style === 'spdPlatform') {      // PD-M324, EH500: a platform cage round an SPD body, the binding on top only
    const a = w / 2, b = l / 2, t = 0.016;
    slab(c, oct(a, b, 0.01), t, 0, [oct(a * 0.8, b * 0.8, 0.006).reverse()]);
    slab(M(0x3a3c42), oct(w * 0.24, l * 0.3, 0.005), t * 1.15);
    binding(1, t * 0.575, w * 0.4);
    for (const z of [-1, 1]) for (let k = -1; k <= 1; k++) put(g, new THREE.CylinderGeometry(0.0016, 0.0016, t + 0.004, 5), steel, [k * w * 0.3, 0, z * (b - 0.005)]);   // studs
    barrel(0.0085);
    ends(0.0085);
  } else if (style === 'blocks') {           // MKS GR-9: two ribbed rubber blocks in an alloy frame
    const t = 0.018;
    for (const e of [-1, 1]) slab(c, oct(0.003, l / 2, 0.002), t).position.x = e * (w / 2 - 0.003);
    barrel(0.0095, c);
    for (const z of [-1, 1]) {
      box(g, c, [w, 0.004, 0.004], [0, 0, z * l * 0.47]);
      box(g, M(RUBBER), [w * 0.9, 0.022, 0.026], [0, 0, z * l * 0.27]);
      for (let k = -3; k <= 3; k++) box(g, M(RUBBER), [0.0035, 0.026, 0.024], [k * w * 0.13, 0, z * l * 0.27]);
    }
    ends(0.009, c);
  } else {                                   // a platform: ribbed (MKS Lambda, Allways) or with pins and a window
    const pins = style === 'pins', pierced = style === 'pierced', t = pins ? 0.014 : 0.016, a = w / 2, b = l / 2;
    // pierced: a plate full of round holes, big and small, like bubbles (SimWorks' Tiny Bubbly)
    const bubble = [[-0.62, 0.55, 0.15], [-0.2, 0.62, 0.12], [0.22, 0.52, 0.17], [0.66, 0.62, 0.11], [-0.66, -0.55, 0.12], [-0.25, -0.52, 0.17], [0.2, -0.62, 0.12], [0.62, -0.53, 0.15]];
    const round = ([x, z, r]) => Array.from({ length: FINE ? 16 : 8 }, (_, i, n = FINE ? 16 : 8) => [x * a + Math.cos(-i / n * Math.PI * 2) * r * w * 0.5, z * b + Math.sin(-i / n * Math.PI * 2) * r * w * 0.5]);
    slab(c, oct(a, b, 0.009), pierced ? t * 0.7 : t, 0, pins ? [oct(a * 0.62, b * 0.6, 0.008).reverse()] : pierced ? bubble.map(round) : []);
    if (pierced) discX(g, c, 0.0095, w * 0.95, 0, 0, 0, 12);
    if (pins) {
      discX(g, c, 0.0095, w * 0.62, 0, 0, 0, 12);                     // the spindle bulge across the window
      for (const z of [-1, 1]) box(g, c, [w, 0.004, 0.006], [0, 0, z * (b - 0.003)]);   // raised edges make it concave
      for (const y of [-1, 1]) {
        for (let k = 0; k < 4; k++) for (const z of [-1, 1]) put(g, new THREE.CylinderGeometry(0.0016, 0.0016, 0.005, 5), steel, [-w * 0.36 + k * w * 0.24, y * (t / 2 + 0.0035), z * (b - 0.004)]);
        for (const e of [-1, 1]) put(g, new THREE.CylinderGeometry(0.0016, 0.0016, 0.005, 5), steel, [e * (a - 0.004), y * (t / 2 + 0.003), 0]);
      }
    } else if (!pierced) {
      for (const z of [-1, 1]) reflector(z * (b + 0.0005), 0.45, 0.009);
      // Lambda's humped top: ridges across, highest over the spindle
      for (const y of [-1, 1]) for (let k = -3; k <= 3; k++) {
        const hump = 0.003 * (1 - (k / 3.5) ** 2);
        box(g, c, [w * 0.88, 0.003 + hump, 0.004], [0, y * (t / 2 + (0.003 + hump) / 2 - 0.0005), k * l * 0.13]);
      }
    }
    barrel(0.0095);
    ends(0.009, pins ? steel : c);
  }
  return bake(g);
}

// The sprockets on the rear hub, axis along x; largest cog inboard at x = -0.025, smallest outboard.
// Where a cog sits along the axle (x, from the wheel's middle): the biggest inboard by the spokes, the rest stepping out.
// A lone cog (a single speed or a track cog) is spaced out to the chain line of a single ring, 45 mm from the middle.
export function cogX(part, teeth) {
  const cogs = [...(part.cogs ?? [18])].sort((a, b) => b - a), n = cogs.length, width = Math.min(0.04, n * 0.0045);
  return n > 1 ? -0.025 - Math.max(0, cogs.indexOf(teeth)) * width / (n - 1) : -0.044;
}
const shade = c => [16, 8, 0].reduce((n, k) => n | Math.round((c >> k & 255) * 0.74) << k, 0);     // every other cog a little darker, so they can be told apart
export function cassette(part, M) {
  const g = new THREE.Group(), cogs = [...(part.cogs ?? [18])].sort((a, b) => b - a), n = cogs.length;
  const width = Math.min(0.04, n * 0.0045), c = M(part.color ?? SILVER);
  const grey = M(STEEL), carrier = part.color === 0x26262a ? grey : M(0x4a4c52), own = houseOf(part);
  cogs.forEach((t, i) => {
    const x = cogX(part, t), big = n > 4 && t >= 24 && !part.drilled, tops = part.big ?? own?.big, top = Array.isArray(tops) ? tops[i] : tops, tint = top != null && i < 3 ? top : part.color;       // `big`: the three biggest in a color of their own
    put(g, gearGeometry(t, big ? t * TOOTH - 0.0125 : 0.0165, 0.0018, part.drilled ? 'drilled' : 0, FINE && n > 1 ? 'cog' : FINE), (own?.cog ? !big && own.small != null || i % 2 && n > 6 : i % 2 && n > 6) ? own?.cog ? M(big || own.small == null ? own.alt ?? shade(tint) : own.small) : grey : tint === part.color ? c : M(tint), [x, 0, 0]);
    if (big && own?.cog && FINE) own.cog(g, { M, color: i % 2 && n > 6 ? own.alt ?? shade(tint) : tint, teeth: t, x, TOOTH });                       // a maker's own web
    else if (big) for (let k = 0; k < 5; k++) {       // the big cogs are riveted to the arms of a dark spider
      const a = k / 5 * Math.PI * 2 + i * 0.12, r = t * TOOTH - 0.0105;
      bar(g, carrier, 0.0085, 0.0024, v(x - 0.0006, Math.cos(a) * 0.014, Math.sin(a) * 0.014), v(x - 0.0006, Math.cos(a) * r, Math.sin(a) * r), v(1, 0, 0));
      discX(g, grey, 0.0022, 0.0034, x - 0.0004, Math.cos(a) * (r - 0.0008), Math.sin(a) * (r - 0.0008), 6);
    }
  });
  if (n > 1) discX(g, M(part.kind === 'freewheel' ? BLACK : STEEL), 0.0175, width, -0.025 - width / 2, 0, 0, 12);   // the body the cogs sit on
  const lx = n > 1 ? -0.026 - width : cogX(part, cogs[0]) - 0.003, lock = n > 1 ? 0.0148 : 0.016;          // the lockring, splined inside for its tool
  turned(g, grey, [[lx - 0.0018, 0.0112], [lx - 0.0018, lock - 0.0006], [lx - 0.0008, lock + 0.0012], [lx + 0.002, lock + 0.0016], [lx + 0.002, 0.0112]], [0, 0, 0], 16);
  turned(g, M(BLACK), [[lx - 0.0008, 0], [lx - 0.0007, 0.0114]], [0, 0, 0], 12);
  if (FINE) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; box(g, grey, [0.0014, 0.0016, 0.002], [lx - 0.0011, Math.cos(a) * 0.0106, Math.sin(a) * 0.0106], [a, 0, 0]); }
  return bake(g);
}

// A chain tensioner (Singleator, Melvin): a round sprung body bolted to the derailleur hanger, one arm down to a single
// jockey wheel that pushes up into the chain's slack. `to` is the pulley's centre from the mounting bolt.
export function tensioner(part, M, { to = v(0, -0.06, 0.05) } = {}) {
  const g = new THREE.Group(), c = M(part.color ?? BLACK), steel = M(STEEL), pulley = M(BLACK), bright = M(0xe2e5ea);
  discX(g, c, 0.013, 0.014, -0.004, 0, 0, 16);                     // the spring body on the hanger
  discX(g, bright, 0.006, 0.003, -0.0125, 0, 0, 8);                 // its bolt
  const arm = to.clone().add(v(0, 0, 0)), w = 0.0045;
  rod(g, c, w, v(-0.008, 0, 0), v(-0.008, arm.y, arm.z), 8);         // the arm
  put(g, pulleyGeometry(13), pulley, [0, arm.y, arm.z]);
  discX(g, steel, 0.0045, 0.019, 0, arm.y, arm.z, 6);               // its bolt
  discX(g, c, 0.0075, 0.003, -0.008, arm.y, arm.z, 10);
  return bake(g);
}

// A jockey wheel, axis along x: a solid disc with short rounded teeth, its hub standing proud.
export function pulleyGeometry(teeth = 11, R = 0.0215, thick = 0.0045) {
  const s = new THREE.Shape(), n = teeth * 6;
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI * 2, k = (i % 6) / 6, r = R - 0.0017 + 0.0029 * Math.max(0, Math.cos((k - 0.5) * Math.PI * 1.6)) ** 0.6;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: thick - 0.001, bevelEnabled: true, bevelThickness: 0.0005, bevelSize: 0.0004, bevelSegments: 1 });
  geo.translate(0, 0, -(thick - 0.001) / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

// ---- cast and stamped shapes, for the derailleurs and the Paul brakes ----
// The outline of an arm: a smooth line through [u, v, half width] points with that much either side of it and round ends.
export function strap(ctrl, n = FINE ? 7 : 3) {
  const c = new THREE.CatmullRomCurve3(ctrl.map(p => v(...p)), false, 'centripetal'), N = (ctrl.length - 1) * n, left = [], right = [], q = [];
  for (let i = 0; i <= N; i++) q.push(c.getPoint(i / N));
  const dir = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(N, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.x - a.x) / l, (b.y - a.y) / l]; };
  q.forEach((p, i) => { const [dx, dy] = dir(i); left.push([p.x - dy * p.z, p.y + dx * p.z]); right.push([p.x + dy * p.z, p.y - dx * p.z]); });
  const cap = (p, [dx, dy], from) => Array.from({ length: n }, (_, k) => { const a = from - Math.PI * (k + 1) / (n + 1), s = Math.sin(a), o = Math.cos(a); return [p.x + p.z * (dx * o - dy * s), p.y + p.z * (dy * o + dx * s)]; });
  return [...left, ...cap(q[N], dir(N), Math.PI / 2), ...right.reverse(), ...cap(q[0], dir(0), -Math.PI / 2)];
}
// The window a pulley shows through: a stretch of ring round c, from r0 to r1, w radians wide about the angle a.
const crescentHole = ([u, w0], r0, r1, a, w) => {
  const n = FINE ? 12 : 5, at = (r, k) => [u + Math.cos(a + (k / n - 0.5) * w) * r, w0 + Math.sin(a + (k / n - 0.5) * w) * r];
  return soft([...Array.from({ length: n + 1 }, (_, k) => at(r1, k)), ...Array.from({ length: n + 1 }, (_, k) => at(r0, n - k))], 0.0012, FINE ? 2 : 1);
};
// A casting from an outline in the y-z plane ([z, y] points), filling x from x0 (outside) to x1, its edges rounded over by b.
function cast(g, m, pts, x0, x1, b = 0.0015, holes = []) {
  const V2 = ([p, q]) => new THREE.Vector2(p, q), sh = new THREE.Shape(pts.map(V2));
  b = FINE ? Math.min(b, (x1 - x0) * 0.4) : 0;            // square edged on a bike that isn't yours
  for (const h of holes) sh.holes.push(new THREE.Path(h.map(V2)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0 - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: FINE ? 3 : 1 });
  geo.rotateY(-Math.PI / 2);
  return put(g, geo, m, [x1 - b, 0, 0]);
}

// Rear derailleurs, by family: where each one's castings run, in millimetres from the upper jockey as seen from the drive side
// ([forward, up, half width]). Traced by eye from photos. On a real one the arm drops back from the bolt under the axle to the
// barrel adjuster, the linkage comes forward from there, and the cage hangs from the knuckle at the front.
// arm: the B-knuckle's; link: the outer parallelogram plate's; p: the front knuckle's outline; barrel: [from, to, radius];
// tongue: the cable clamp's; cage: [half width at the top loop, waist, bottom loop]; loop: how open its windows are (radians).
const SHIELD = [[8, 15], [18, 19], [28, 15], [32, 5], [31, -8], [25, -17], [14, -18], [8, -9]];
const RD = {
  classic: { arm: [[0, 39, 13], [-14, 34, 10], [-25, 25, 8.5], [-29, 14, 8.5]], link: [[-25, 14, 8.5], [-4, 12, 9.5], [15, 7, 9]], barrel: [[-34, 19], [-55, 20], 6],
    tongue: [[-5, 6, 5.5], [-4, -6, 5]], p: SHIELD, cage: [15.5, 8.5, 17], loop: 3.4 },
  bow: { arm: [[0, 39, 13], [-13, 34, 9.5], [-24, 25, 8.5], [-29, 14, 8]], link: [[-25, 14, 9], [-8, 9, 7.5], [4, 9, 8.5], [16, 6, 10.5]], barrel: [[-34, 19], [-55, 20], 6],
    tongue: [[-7, 8, 7], [-3, -7, 5]], p: SHIELD, cage: [15.5, 9, 17], loop: 3.2 },
  sleek: { arm: [[0, 39, 12.5], [-13, 36, 9], [-24, 27, 8], [-28, 15, 8]], link: [[-26, 14, 8], [-6, 13.5, 11], [16, 5, 10.5]], barrel: [[-34, 20], [-52, 23], 5.5],
    tongue: [[-6, 6, 5.5], [-6, -6, 4.8]], p: [[8, 14], [17, 18], [26, 14], [33, 3], [30, -9], [21, -19], [12, -14], [8, -4]], cage: [15, 7.5, 16.5], loop: 3, cover: true },
  suntour: { arm: [[0, 39, 12], [-12, 32, 10], [-19, 21, 9.5], [-22, 10, 9]], link: [[-19, 11, 9.5], [-2, 10.5, 9.5], [15, 9, 9.5]], barrel: [[-28, 15], [-44, 15], 4.2],
    tongue: [[-5, 4, 5], [-4, -8, 4.8]], p: [[7, 18], [20, 20], [29, 14], [31, 2], [27, -12], [18, -19], [9, -12]], cage: [17, 7, 18], loop: 4, disc: true },
  sram: { arm: [[0, 39, 14], [-14, 34, 11.5], [-27, 25, 11], [-34, 13, 8]], link: [[-27, 13, 9], [-4, 11, 10], [16, 5, 9.5]], barrel: [[-38, 14], [-50, 8], 4.5], hole: [[-19, 33], [-28, 28], [-29, 20], [-22, 24]],
    tongue: [[-6, 5, 7], [-2, -10, 4]], p: [[7, 14], [16, 17], [25, 14], [31, 6], [28, -3], [31, -12], [23, -19], [12, -15], [7, -5]], cage: [15, 9, 16], loop: 2.8 },
  shadow: { arm: [[0, 39, 8.5], [-9, 34, 7], [-15, 25, 9]], link: [[-14, 22, 8.5], [0, 16, 8.5], [15, 9, 9.5]], stop: [[-15, 23, 8], [-27, 27, 5.5], [-33, 28, 4]], barrel: null,
    tongue: [[-9, 14, 6], [-11, 5, 4.5]], p: [[6, 16], [18, 20], [29, 15], [33, 3], [30, -9], [21, -17], [10, -14], [6, -3]], cage: [15, 8.5, 17], loop: 2.6, cover: true, slots: true },
  vgt: { arm: [[0, 39, 12], [-13, 38, 8.5], [-23, 29, 8], [-24, 16, 9]], link: [[-22, 18, 9], [-3, 18, 9], [17, 17, 9]], barrel: [[-32, 11], [-46, 11], 4],
    tongue: null, clamp: [20, 5], p: [[12, 26], [23, 26], [26, 20], [25, 2], [18, -3], [11, 2]], pivot: [6, -3, 12], cage: [18, 6, 17], loop: 2.6 },
  campy: { arm: [[-4, 40, 9], [1, 38, 11]], link: [[2, 33, 9.5], [20, 3, 9.5]], square: true, barrel: [[-11, 40], [-21, 40], 2.6],
    tongue: [[4, 17, 5], [-4, 11, 4.5]], p: strapOf([[21, 1, 10], [24, -4, 11]]), pbolt: [23, -3], cage: [15, 7, 16.5], loop: 4 },
  jubilee: { arm: [[0, 39, 8], [-3, 33, 6]], link: [[-3, 32, 3.4], [16, 2, 3.4]], twin: [6, 7], barrel: [[-8, 32], [-17, 30], 2.4],
    tongue: [[-1, 18, 3], [-7, 15, 3.5]], p: strapOf([[17, 3, 7], [20, -2, 8]]), pbolt: [19, -1], cage: [13, 6, 14], loop: 3.6 },
  duopar: { arm: [[0, 39, 9.5], [-9, 33, 8]], link: [[-6, 32, 7.5], [8, 27, 8.5], [21, 22, 7.5]], barrel: [[-13, 27], [-24, 23], 3.6],
    tongue: [[5, 22, 5], [4, 13, 4.5]], p: [[14, 32], [25, 29], [29, 22], [27, 12], [18, 10], [14, 18]], second: true, pivot: [3, -2, 10], cage: [15.5, 7, 17], loop: 3.6 },
  paul: { arm: [[0, 39, 10.5], [-9, 32, 8.5], [-19, 26, 8.5], [-27, 18, 8.5]], link: [[-22, 14, 8.5], [14, 8, 8.5]], square: true, barrel: [[-33, 24], [-46, 31], 5.5], ribs: true, blocks: true,
    tongue: [[-6, 6, 6.5], [-6, -5, 6]], p: [[8, 15], [28, 17], [32, 6], [31, -10], [24, -17], [12, -15], [8, -8]], pbolt: [21, 1], cage: [17, 14, 18], loop: 3.6 },
  jab: { arm: [[0, 39, 10.5], [-9, 32, 9], [-16, 24, 9]], link: [[-15, 21, 8], [15, 9, 8]], square: true, stop: [[-15, 24, 7], [-30, 26, 5], [-43, 30, 6.5]], barrel: null, wheel: [-43, 30],
    tongue: [[-9, 12, 5], [-10, 5, 4.5]], p: [[6, 18], [20, 21], [31, 14], [34, 1], [28, -13], [17, -18], [7, -10]], cage: [16, 11, 18], loop: 0 },
};
function strapOf(p) { return { strap: p }; }

// How long a rear derailleur's cage is, bolt to bolt, in metres (Finn, 2026-12-28: "different cage lengths proportional to their max chainring size"): from the biggest cog it takes and the slack it can
// take up between the big rings and the small ones. 2 in for a road double, 3 for a triple, 3 3/4 for one ring and a cog of 52. The ends are from real ones, from memory; the line between them is a guess.
export const cageLen = part => Math.min(0.096, Math.max(0.049, (((part.capacity ?? 40) * 1.1 + (part.maxCog ?? 32) * 0.7) * 1.35 - 18) / 1000));
export const cageTo = part => { const l = cageLen(part); return v(0, -0.936 * l, 0.351 * l); };     // from its upper jockey wheel to its lower one, as it hangs
// The rear derailleur. Origin at the centre of the upper jockey wheel; lower is the lower jockey's offset from it (a Vector3).
// The hanger is under the rear axle at (0, axleY, 0). out, if given, gets the cable clamp bolt's head (out.anchor), for the
// wire's tail, and where the housing goes into the barrel (out.barrel) and the way out of it (out.into).
export function rearMech(part, M, { lower = cageTo(part), axleY = 0.065, out = null, words = false } = {}) {
  if (part.kind === 'tensioner') return tensioner(part, M, { to: lower });
  const g = new THREE.Group(), st = look(part), own = houseOf(part), k = own?.mech ?? RD[st.rd ?? (part.cage === 'shadow' ? 'shadow' : 'classic')], c = M(st.body ?? part.color ?? SILVER);
  const dark = M(BLACK), steel = M(STEEL), bright = M(0xe2e5ea), pulley = M(st.pulley ?? BLACK), plate = M(st.plate ?? part.color ?? SILVER), cageM = M(st.cage ?? part.color ?? SILVER);
  const mm = pts => pts.map(p => p.map(e => e / 1000)), up = axleY - 0.065, lift = pts => mm(pts).map(([z, y, r]) => [z, y + up * Math.min(1, Math.max(0, y / 0.039)), r]);
  const line = pts => strap(lift(pts)), outline = p => p.strap ? line(p.strap) : soft(lift(p), (k.round ?? 7) / 1000, FINE ? 5 : 2);
  const bolt = (z, y, x, r, m = bright, ringM = dark) => {                    // a bolt's face: its ring, its head, the hex socket in it
    if (ringM) discX(g, ringM, r * 1.22, 0.0016, x, y, z, 18);
    discX(g, m, r, 0.0026, x - 0.0008, y, z, 18);
    discX(g, dark, r * 0.42, 0.0006, x - 0.0022, y, z, 6);
  };
  const X = -0.031, small = !!k.twin;                                          // the outside face of the linkage
  // The jockey wheels: toothed discs with a hub cap and the bolt through each.
  const jock = [[0, 0], [lower.z, lower.y]];
  for (const [z, y] of jock) {
    put(g, pulleyGeometry(st.teeth ?? 11), pulley, [0, y, z]);
    discX(g, st.pulley ? pulley : M(0x34353a), 0.0078, 0.0074, 0, y, z, 14);
    discX(g, steel, 0.004, 0.02, 0.0005, y, z, 8);
  }
  // The cage. The outer plate runs in one piece from the front knuckle round the upper wheel and down to a loop round the lower one;
  // the wheels show through its windows.
  const [ru, rw, rl] = k.cage.map(e => e / 1000), L = jock[1], len = Math.hypot(...L), u = [L[0] / len, L[1] / len], a = Math.atan2(u[1], u[0]), at = (t, off = 0) => [u[0] * len * t - u[1] * off, u[1] * len * t + u[0] * off];
  const body = strap([[...at(-0.02), ru * 0.97], [...at(0.2), Math.max(rw * 1.25, ru * 0.72)], [...at(0.5), rw], [...at(0.78), rl * 0.8], [...at(1.02), rl]]);
  const open = r => [0.0062, r - (small ? 0.0032 : 0.0042)], wins = [];
  if (k.loop) wins.push(crescentHole([0, 0], ...open(ru), a + Math.PI * 0.86, Math.min(2.6, k.loop)), crescentHole(L, ...open(rl), a + 0.25, k.loop));
  else wins.push(crescentHole(L, 0.0075, rl - 0.004, a, 1.8));
  if (k.truss) for (const [t, e] of [[0.33, 1], [0.45, -1], [0.57, 1], [0.69, -1]]) wins.push([at(t - 0.085, e * rw * 0.62), at(t + 0.085, e * rw * 0.62), at(t, -e * rw * 0.5)].reverse());     // triangles, one way up and then the other
  if (k.slab) wins.push([at(0.24, -rw * 0.5), at(0.34, -rw * 0.5), at(0.66, rw * 0.5), at(0.56, rw * 0.5)].reverse());                                      // one slanting slot
  if (part.drilled) wins.push(...[0.29, 0.38, 0.47, 0.56, 0.64].map(t => ringYZ(...at(t), rw * 0.42)));
  else if (k.slots) wins.push(strap([[...at(0.3), 0.0028], [...at(0.42), 0.0032]], 4), strap([[...at(0.52), 0.003], [...at(0.62), 0.003]], 4));
  const cut2 = k.profile && !part.drilled && (part.long && LONG[k.profile] || CAGES[k.profile])(len * 1000).map(p => { const turn = q => q.map(([z, y]) => at(z / 1000 / len, y / 1000)); return { up: p.up, pts: turn(p.pts), holes: (p.holes ?? []).map(turn) }; });      // a cage outline of its own (cages.js)
  if (cut2) for (const { pts, holes, up } of cut2) cast(g, up === 2 ? dark : cageM, pts, up ? -0.0094 - (up === 2 ? 0.0003 : 0) : -0.0088, up ? -0.0086 : -0.0062, 0.0006, holes);
  else if (k.form?.cage) k.form.cage(g, { M, part, m: cageM, at, L, a, ru, rw, rl }); else cast(g, cageM, body, -0.0088, -0.0062, 0.0007, wins);      // form: a family that shapes these pieces itself (setlooks.js)
  cast(g, cageM, strap([[0.02, 0.001, 0.0105], [0.008, 0, 0.0085], [0, 0, 0.0058]]), -0.0089, -0.0062, 0.0007);
  if (!small && !cut2 && !k.form?.back) cast(g, st.pulley || k === RD.paul ? cageM : dark, strap([[...at(0.94, -rl * 0.55), 0.0035], [...at(1.02, -rl * 1.12), 0.0026]]), -0.0084, 0.0112, 0.0007);   // the tab that keeps the chain in
  if (cut2) { for (const { pts, holes, up } of cut2) if (!up) cast(g, st.both ? cageM : st.cage || part.color === 0x26262a ? dark : steel, pts, 0.0089, 0.0107, 0.0004, holes); }
  else if (k.form?.back) k.form.back(g);
  else plateYZ(g, st.cage || part.color === 0x26262a ? dark : steel, strap([[...at(-0.02), ru * 0.8], [...at(0.5), rw * 0.75], [...at(1.02), rl * 0.78]]), 0.0098, 0.0018, part.drilled ? [0.3, 0.42, 0.54, 0.66].map(t => [...at(t), rw * 0.4, rw * 0.4, 0]) : []);
  for (const [z, y] of jock) bolt(z, y, -0.0092, 0.0042, bright, null);
  if (k.disc) for (const [z, y] of jock) discX(g, dark, 0.0072, 0.0012, -0.0092, y, z, 16);
  // The arm on the hanger, with the mounting bolt through its round end.
  const B = [k.arm[0][0] / 1000, k.arm[0][1] / 1000 + up], rB = k.arm[0][2] / 1000, black = k === RD.campy, ends = black ? dark : c;
  if (k.form?.arm) k.form.arm(g, { M, part, m: ends, pts: lift(k.arm), x0: X + 0.0035, x1: -0.0095 }); else cast(g, ends, line(k.arm), X + 0.0035, -0.0095, 0.003, k.hole ? [soft(lift(k.hole).map(p => p.slice(0, 2)), 0.002, 2)] : []);
  discX(g, ends, rB * 0.97, 0.004, X + 0.004, B[1], B[0], 20);
  discX(g, steel, 0.005, 0.014, -0.004, axleY - 0.026, 0, 8);
  bolt(B[0], B[1], X + 0.0015, rB * 0.62);
  if (k.stop) cast(g, c, line(k.stop), X + 0.006, -0.014, 0.003);               // where the cable comes in from behind
  if (k.arm.length > 2) rod(g, steel, 0.0016, v(-0.013, B[1] + 0.004, B[0] - 0.01), v(-0.013, B[1] + 0.009, B[0] - 0.021), 6);   // the B-tension screw
  if (k.ribs) for (const t of [0.3, 0.52, 0.74]) { const p = lift(k.arm), i = t * 3 | 0, f = t * 3 - i, z = p[i][0] + (p[i + 1][0] - p[i][0]) * f, y = p[i][1] + (p[i + 1][1] - p[i][1]) * f; discX(g, c, 0.0098, 0.003, X + 0.0045, y, z, 18); }
  // The front knuckle, over the cage's pivot.
  const P = k.pbolt ? mm([k.pbolt])[0] : [0.02, 0.001];
  if (k.form?.knuckle) k.form.knuckle(g, { M, part, m: ends, P, x0: X + 0.002, x1: -0.0095 }); else cast(g, ends, outline(k.p), X + 0.002, k.pivot ? -0.014 : -0.0095, 0.0035, k === RD.paul ? [[14, -9], [20, -11], [26, -9]].map(([z, y]) => ringYZ(z / 1000, y / 1000, 0.0016)) : []);
  if (k.pbolt) bolt(P[0], P[1], X + 0.0005, 0.0066, bright, black ? steel : null);
  if (k.pivot) {                                                                // a cage pivot of its own, under the linkage
    const [z, y, r] = mm([k.pivot])[0];
    if (k.second) for (const [p, q] of [[[24, 25], [12, 3]], [[17, 14], [5, -7]]]) cast(g, steel, line([[...p, 4.2], [...q, 4.2]]), X + 0.0045, X + 0.0075, 0.0008);    // Duopar's second linkage
    else cast(g, c, line([[18, 4, 8], [6, -3, 9]]), X + 0.008, -0.0095, 0.002);
    discX(g, c, r, 0.014, -0.0165, y, z, 20);
    bolt(z, y, -0.0245, r * 0.66);
  }
  if (st.clutch) {                                                              // the clutch's housing and its switch
    if (k === RD.jab) {
      discX(g, dark, 0.0145, 0.007, X - 0.0005, 0, 0.0215, 20);
      for (let i = 0; i < 3; i++) { const q = i / 3 * Math.PI * 2 + 0.5; discX(g, c, 0.0042, 0.004, X - 0.005, Math.sin(q) * 0.0055, 0.0215 + Math.cos(q) * 0.0055, 12); }
    } else {
      cast(g, dark, soft([[0.0075, 0.013], [0.024, 0.0155], [0.0335, 0.008], [0.0325, -0.0105], [0.018, -0.0145], [0.0085, -0.007]], 0.006, FINE ? 5 : 2), X - 0.0035, X + 0.004, 0.0018);
      cast(g, M(st.gold ? 0xc9a34a : 0x55585e), strap([[0.026, 0.004, 0.003], [0.0345, 0.0135, 0.0024]]), X - 0.0056, X - 0.003, 0.0007);
      discX(g, steel, 0.0024, 0.0008, X - 0.0037, -0.007, 0.0265, 6);
    }
  } else if (!k.pbolt && !k.pivot && !k.form) for (const [z, y] of [[0.0135, -0.0125], [0.0235, 0.0095]]) discX(g, steel, 0.0021, 0.0014, X + 0.0017, y, z, 8);   // the pins' heads in its face
  // The linkage.
  const open4 = !small && (k.open ?? !(st.clutch || k.cover)), la = lift(k.link).map(([z, y, r]) => [z, y, open4 ? r * 0.78 : r]), e0 = la[0], e1 = la.at(-1), tilt = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]), nz = -Math.sin(tilt), ny = Math.cos(tilt), mid = [(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2], hw = la[la.length >> 1][2];
  const box4 = (s, l, r) => soft([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const h = l * p, w = s * q; return [mid[0] + Math.cos(tilt) * h + nz * w, mid[1] + Math.sin(tilt) * h + ny * w]; }), r, FINE ? 4 : 1);
  const long = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) / 2, face = k.square ? box4(e0[2], long + 0.006, 0.0022) : strap(la);
  const holes = part.drilled && !small ? [-0.52, 0, 0.52].map(t => ringYZ(mid[0] + (e1[0] - e0[0]) * t / 2, mid[1] + (e1[1] - e0[1]) * t / 2, hw * 0.42)) : (k.pierce ?? []).map(([t, r]) => ringYZ(mid[0] + (e1[0] - e0[0]) * t / 2, mid[1] + (e1[1] - e0[1]) * t / 2, hw * r));
  const x0 = k.cover ? X - 0.0015 : X;
  // The parallelogram (Finn, 2026-12-28: "Think about like including parallelograms in the derailleur"): two link plates side by side, each on a pin at either end, so the front knuckle swings in under
  // the wheel without turning. The pins stand across the plates. The inner plate hangs lower, so both are seen from the side with the spring pulled corner to corner between them: with
  // daylight between on the old ones, tucked up close under a cover or beside a clutch (k.open). The pair is swung out over the smallest cog, where the chain is drawn (k.skew, radians).
  const swing = new THREE.Group(), skew = small ? 0 : k.skew ?? (st.clutch ? 0.03 : 0.13), axis = v(0, ny, nz), C = v(X + 0.01, mid[1], mid[0]);
  const drop = small ? 0 : open4 ? hw * 1.6 + 0.0032 : hw * 0.75, xi = -0.0145;
  swing.quaternion.setFromAxisAngle(axis, -skew); swing.position.copy(C).sub(C.clone().applyQuaternion(swing.quaternion)); swing.position.x -= skew * long * 0.95; g.add(swing);
  const on = (x, [z, y], w) => v(x, y + ny * w, z + nz * w);                   // a place on a link: how far out, which end, how far across
  if (small) for (const o of [0, 1]) cast(g, c, strap(la.map(([z, y, r]) => [z + (o ? 0.008 : 0) , y + (o ? 0.005 : 0), r])), X + 0.004, X + 0.0075, 0.0008);
  else {
    const face1 = k.cover ? 0.0068 : 0.0042, low = la.map(([z, y, r]) => [z - nz * drop, y - ny * drop, r * 0.6]);
    if (k.form?.link) k.form.link(swing, { M, part, m: plate, la, x0, x1: x0 + face1 }); else cast(swing, st.label ? c : plate, face, x0, x0 + face1, k.cover ? 0.003 : 0.0013, holes);
    cast(swing, st.label ? c : plate, k.square ? soft(box4(low[0][2], long + 0.004, 0).map(([z, y]) => [z - nz * drop, y - ny * drop]), 0.0018, FINE ? 3 : 1) : strap(low), xi - 0.0018, xi + 0.0018, 0.0008);
    if (st.label && !part.drilled) cast(swing, st.label === true ? plate : M(st.label), k.square ? box4(e0[2] * 0.68, long * 0.86, 0.0015) : strap([[e0[0] + 0.004, e0[1] - 0.0006, e0[2] * 0.66], ...la.slice(1, -1).map(([z, y, r]) => [z, y, r * 0.72]), [e1[0] - 0.006, e1[1] + 0.0008, e1[2] * 0.66]]), X - 0.0009, X + 0.001, 0.0005);
    // The knuckles' ends, round which each link turns, and the four pins.
    const xo = x0 + face1 + 0.0012, pinM = k.blocks ? M(0xb08a3e) : steel, n = FINE ? 14 : 6;
    for (const e of [e0, e1]) {
      const w = e[2], wi = w * 0.6;
      rod(swing, ends, 0.0044, on(xo, e, -w * 0.62), on(xo, e, w * 0.62), n); rod(swing, ends, 0.0038, on(xi, e, -drop - wi * 0.7), on(xi, e, -drop + wi * 0.7), n);
      rod(swing, pinM, 0.002, on(xo, e, -w - 0.0016), on(xo, e, w + 0.0016), n); if (FINE) for (const t of [-1, 1]) rod(swing, pinM, 0.0031, on(xo, e, t * (w + 0.0002)), on(xo, e, t * (w + 0.0014)), n);
      rod(swing, pinM, 0.0018, on(xi, e, -drop - wi - 0.0014), on(xi, e, -drop + wi + 0.0014), n);
      for (const t of [-1, 1]) rod(swing, st.label ? c : plate, 0.0042, on(xo, e, t * w * 0.66), on(xo, e, t * (w - 0.0001)), n);   // the plate's own ears, either side of the knuckle
    }
    for (const [e, x] of [[e0, X + 0.0045], [e1, X + 0.0035]]) cast(g, ends, strap([[e[0], e[1], e[2] * 0.95], [e[0] - nz * drop, e[1] - ny * drop, e[2] * 0.78]]), x, xi - 0.0008, 0.0022);   // each knuckle, from the outer plate's end to the inner's
    // The spring, from the back knuckle's low corner to the front one's high corner.
    const s0 = on(xi - 0.003, e0, -drop * 0.86), s1 = on(xo + 0.003, e1, -hw * 0.3), sd = s1.clone().sub(s0), turns = FINE ? 13 : 5, q = new THREE.Quaternion().setFromUnitVectors(v(1, 0, 0), sd.clone().normalize());
    for (let i = 0; i < turns; i++) { const at = s0.clone().addScaledVector(sd, 0.2 + 0.6 * i / (turns - 1)); hoopX(swing, steel, 0.0036, 0.0008, [at.x, at.y, at.z], FINE ? 12 : 7).quaternion.premultiply(q); }
  }
  own?.more?.(swing, { M, part, X: x0, e0, e1, mid, tilt, long, hw });
  // The cable's clamp, on a tongue under the linkage; under the inner plate, if that hangs clear.
  const hang = open4 ? drop : 0, xt = open4 ? xi - 0.0058 : X, T = lift(k.tongue ?? [[...k.clamp, 5]]).map(([z, y, r]) => [z - nz * hang, y - ny * hang, r]), t1 = T.at(-1);
  if (k.tongue) cast(g, st.label || k.cover ? plate : k === RD.paul ? plate : c, strap(T), xt + 0.0015, xt + (open4 ? 0.0042 : 0.0065), 0.0012);
  discX(g, bright, Math.min(0.0046, t1[2]), 0.0014, xt + 0.0005, t1[1], t1[0], 14);
  discX(g, steel, 0.0034, 0.0036, xt - 0.0015, t1[1], t1[0], 6);
  discX(g, dark, 0.0016, 0.0005, xt - 0.0034, t1[1], t1[0], 6);
  if (out) out.anchor = v(xt - 0.0005, t1[1] + 0.0004, t1[0] - 0.001);
  // The barrel adjuster, knurled, at the back of the arm.
  if (k.barrel) {
    const [p, q, r] = k.barrel, [[z0, y0], [z1, y1]] = lift([[...p, 0], [...q, 0]]), xb = X + 0.012, b0 = v(xb, y0, z0), b1 = v(xb, y1, z1), R = r / 1000, bm = k === RD.paul || st.barrel ? steel : r > 5 || k === RD.suntour ? dark : steel;
    rod(g, steel, R * 0.5, b0.clone().lerp(b1, -0.35), b0.clone().lerp(b1, 0.3), 8);
    rod(g, bm, R * 0.92, b0.clone().lerp(b1, 0.18), b0.clone().lerp(b1, 0.92), 14);
    if (FINE) for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2, d = b1.clone().sub(b0).normalize(), s = v(1, 0, 0), w = d.clone().cross(s), off = s.multiplyScalar(Math.cos(an) * R * 0.94).addScaledVector(w, Math.sin(an) * R * 0.94); rod(g, bm, R * 0.14, b0.clone().lerp(b1, 0.24).add(off), b0.clone().lerp(b1, 0.86).add(off), 4); }
    if (k === RD.paul) rod(g, steel, R * 0.7, b0.clone().lerp(b1, 0.9), b0.clone().lerp(b1, 1.35), 12);
    rod(g, bm, R * 0.6, b0.clone().lerp(b1, 0.9), b1, 10);
    if (out) { out.barrel = b1; out.into = b1.clone().sub(b0).normalize(); }
  } else {
    const [z, y] = lift(k.stop).at(-1);
    if (out) out.into = v(0, 0, -1);
    if (k.wheel) { discX(g, dark, 0.0068, 0.005, X + 0.0115, y, z, 18); bolt(z, y, X + 0.0052, 0.0032, bright, null); if (out) out.barrel = v(X + 0.0115, y + 0.0068, z); }
    else { rod(g, dark, 0.0038, v(X + 0.0115, y, z + 0.004), v(X + 0.0115, y + 0.0006, z - 0.006), 12); if (out) out.barrel = v(X + 0.0115, y + 0.0006, z - 0.006); }
  }
  swing.updateMatrix();
  const baked = bake(g), name = words && !small && !k.plain && !k.pierce && part.name.replace(/\s*(rear derailleur|, \d+-speed|RD-\S+|\bShadow( Plus)?|titanium|, drilled.*|\(.*\))/gi, '').trim().replace(/(\S) [MU]\d+$/, '$1').toUpperCase();
  if (name && !part.drilled) {                                                // the model's name along the linkage, as plain text
    const { tex, aspect } = wordsTexture(name, st.ink ?? (st.label || (st.plate ?? part.color) < 0x808080 ? '#e4e6ea' : '#33353a')), h = Math.min(hw * 0.95, long * (k.name ?? 1.5) / aspect);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(h * aspect, h).rotateY(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
    const my = k.square || la.length < 3 ? mid[1] : la[1][1] * 0.6 + mid[1] * 0.4;
    m.position.set(x0 - 0.0012, my, mid[0] - 0.001); m.rotation.x = -tilt; m.applyMatrix4(swing.matrix);
    baked.add(m);
  }
  return baked;
}
const ringYZ = (z, y, r) => Array.from({ length: FINE ? 14 : 8 }, (_, i, n = FINE ? 14 : 8) => [z + Math.cos(-i / n * Math.PI * 2) * r, y + Math.sin(-i / n * Math.PI * 2) * r]);

// The front derailleur. Origin at the middle of its cage, over the big ring; clamp is where the seat
// tube is (offset from the origin), seatDir the way up the seat tube, seatR the tube's radius. The cage
// plates run round the big ring's teeth, just clear of them from end to end (Finn, 2026-12-28: "just slightly up and over the biggest ring ... Match that contour"); the ring's
// radius comes from tilt: sin(tilt) = 0.012 / ring radius, since the cage sits 12 mm behind the ring's top and 12 above it (bikeMesh.js).
// Four kinds, from photos: 'old' (Shimano and SunTour of the 80s and 90s: a polished cage hung on a dark upright link, whose
// lever runs on up to the cable bolt), 'sleek' (the late 90s: the same with a smooth grey cover), 'side' (today's doubles: a
// broad black cover on a slotted plate against the seat tube, a windowed cage) and 'road' (two plain polished links).
// out, if given, gets the cable bolt (out.anchor).
export function frontMech(part, M, { clamp = v(0.06, 0.02, -0.03), seatDir = v(0, 1, 0), seatR = 0.016, tilt = 0.12, out = null, words = false } = {}) {
  const g = new THREE.Group(), st = look(part), black = part.color === 0x26262a || part.color === BLACK, kind = st.fd ?? (black ? 'side' : 'old');
  const c = M(part.color ?? SILVER), steel = M(STEEL), dark = M(BLACK), bright = M(0xe2e5ea), side = kind === 'side', road = kind === 'road';
  const shine = black && !st.silver ? c : M(0xd9dce1), back = black && !st.silver ? c : steel, linkM = side || road ? c : M(kind === 'old' ? st.plate ?? BLACK : st.plate ?? 0x6a6e76);
  const cage = new THREE.Group();
  cage.rotation.x = -tilt;                                      // back a little, as the ring's edge is there
  g.add(cage);
  const ring = 0.012 / Math.max(0.05, Math.sin(tilt)), Rr = ring + 0.004 + 0.0016, far = Math.hypot(ring + 0.012, 0.012) - 0.011, arc = z => Math.sqrt(Math.max(0, Rr * Rr - z * z)) - far;   // 11 mm over the plates' bottom edge
  // A cage plate: its bottom edge on the ring's curve, low at the tail, rising to full height over the front, corners rounded.
  const crescent = (z0, z1, h0, h1, sink = 0) => {
    const pts = [], n = FINE ? 14 : 8, z = i => z0 + (z1 - z0) * i / n, base = z => arc(z) - 0.011 - sink;
    for (let i = 0; i <= n; i++) pts.push([z(i), base(z(i))]);
    for (let i = n; i >= 0; i--) { const t = i / n, e = t * t * (3 - 2 * t); pts.push([z(i) - 0.006 * (t > 0.8 ? (t - 0.8) / 0.2 : 0), base(z(i)) + h0 + (h1 - h0) * Math.min(1, e * 1.25) - 0.004 * Math.max(0, t - 0.75) * 4]); }
    return soft(pts, 0.0035, 2);
  };
  // A line along the plate, h up from its bottom edge, w thick: the steps pressed into it.
  const along = (z0, z1, h, w, rise = 0.06) => { const zs = Array.from({ length: 6 }, (_, i) => z0 + (z1 - z0) * i / 5), at = q => z => [z, arc(z) - 0.011 + q + (z - z0) * rise]; return soft([...zs.map(at(h)), ...zs.reverse().map(at(h + w))], w * 0.45, FINE ? 2 : 1); };
  const holes = part.drilled ? [[-0.022, 0.0032], [-0.008, 0.004], [0.007, 0.0047], [0.022, 0.0052]].map(([z, r]) => ringYZ(z, arc(z) - 0.006 + 0.011 * Math.sin(Math.PI * (z + 0.05) / 0.164), r))
    : side ? [soft([[-0.016, arc(-0.016) + 0.0005], [0.021, arc(0.021) + 0.0015], [0.021, arc(0.021) + 0.008], [0.004, 0.0065]].reverse(), 0.002, 2)] : [];
  cast(cage, shine, crescent(-0.054, 0.036, 0.008, side ? 0.03 : 0.027), -0.0095, -0.0072, 0.0008, holes);           // the outer plate: tall in front, a long tail behind
  cast(cage, back, crescent(-0.052, 0.034, 0.008, road ? 0.02 : 0.03, road ? 0 : 0.003), 0.0088, 0.0108, 0.0008);      // the inner one: deeper, to push the chain up
  if (!part.drilled) {
    cast(cage, back, along(-0.045, 0.03, 0.0012, 0.0016, 0.01), -0.0102, -0.009, 0.0004);                             // the lip pressed along the bottom
    if (!side && !road) for (const q of st.press ?? [[-0.03, 0.028, 0.0095, 0.0022, 0.16]]) cast(cage, shine, along(...q), -0.0105, -0.009, 0.0005);        // and the shoulder over it
    if (side) cast(cage, M(0x55585e), along(-0.05, 0.028, 0.0035, 0.0012, 0.04), 0.0104, 0.0116, 0.0004);
  }
  // The two are joined by a bolt through a spacer at the tail and a folded bridge over the front.
  const tail = arc(-0.048) - 0.007;
  discX(cage, steel, 0.0034, 0.018, 0.0008, tail, -0.048, 10);
  discX(cage, M(0xb08a3e), 0.0026, 0.0016, -0.0102, tail, -0.048, 8);
  cast(cage, shine, soft([[0.004, 0.0125], [0.021, 0.0105], [0.0215, 0.013], [0.004, 0.015]], 0.001, 1), -0.0085, 0.0098, 0.0004);
  // The band round the seat tube: a strap with a raised edge each side, its bolt behind, and the body out from it to the links.
  const lift = seatDir.clone().normalize(), high = side ? 0.016 : road ? 0.012 : 0.006, on = clamp.clone().addScaledVector(lift, high / lift.y);
  const band = new THREE.Group();
  turned(band, side ? dark : c, [[-0.0075, seatR], [-0.0075, seatR + 0.0024], [-0.006, seatR + 0.0032], [-0.0045, seatR + 0.0024], [0.0045, seatR + 0.0024], [0.006, seatR + 0.0032], [0.0075, seatR + 0.0024], [0.0075, seatR]], [0, 0, 0], 22, [0, 0, Math.PI / 2]);
  for (const e of [-1, 1]) box(band, side ? dark : c, [0.006, 0.013, 0.009], [e * 0.0042 + seatR * 0.2, 0, -seatR - 0.0055]);
  discX(band, steel, 0.0028, 0.018, seatR * 0.2, 0, -seatR - 0.006, 8);
  discX(band, bright, 0.0044, 0.003, seatR * 0.2 - 0.0085, 0, -seatR - 0.006, 12);
  band.position.copy(on); band.quaternion.setFromUnitVectors(v(0, 1, 0), lift);
  g.add(band);
  const hub = on.clone().add(v(-seatR - 0.002, 0, 0.002)), topY = side ? 0.041 : road ? 0.03 : 0.0345, z0 = side ? 0.006 : road ? 0.004 : 0.002;       // the upper pivot's line
  const arms = side ? dark : c;
  loft(g, arms, [[hub.clone(), 0.015, 0.017], [v(hub.x * 0.6, (hub.y + topY) / 2 + 0.002, (hub.z + z0) / 2), 0.014, 0.016], [v(0.0015, topY, z0), 0.012, 0.015]], v(0, 1, 0), 3.4);   // the body
  for (const z of [-0.0045, 0.0035]) { rod(g, steel, 0.0013, v(hub.x * 0.55, hub.y * 0.5 + topY * 0.5 + 0.006, hub.z * 0.5 + z), v(hub.x * 0.55, hub.y * 0.5 + topY * 0.5 + 0.013, hub.z * 0.5 + z), 6); }   // limit screws
  // The inner link, mostly behind the body, from it down to the cage.
  cast(g, arms, strap([[z0 - 0.004, topY - 0.004, 0.0046], [0.012, 0.0135, 0.0048]]), 0.0035, 0.0072, 0.001);
  const pin = (z, y, x, r = 0.0032) => { discX(g, steel, r, 0.022, x + 0.0105, y, z, 10); discX(g, bright, r * 0.8, 0.0012, x - 0.0008, y, z, 10); };
  let anchor;
  if (side) {
    cast(g, linkM, soft([[-0.013, 0.013], [0.021, 0.0125], [0.019, 0.034], [0.012, 0.047], [-0.004, 0.046], [-0.011, 0.034]], 0.004, FINE ? 4 : 2), -0.0125, -0.0065, 0.0022);        // the broad cover
    cast(g, dark, strap([[-0.004, 0.036, 0.007], [-0.02, 0.031, 0.0062], [-0.024, 0.043, 0.004], [-0.023, 0.053, 0.0025]]), -0.0065, 0.001, 0.0018);                                      // the toggle the cable pulls
    pin(0.013, 0.0405, -0.0125); pin(0.0145, 0.0165, -0.0125, 0.0024);
    anchor = v(-0.0075, 0.031, -0.0205);
  } else if (road) {
    for (const [z, x] of [[-0.009, -0.0095], [0.011, -0.0095]]) { cast(g, c, strap([[z, 0.0125, 0.0052], [z - 0.0015, topY, 0.0052]]), x - 0.0025, x + 0.0015, 0.0009); pin(z, 0.0135, x - 0.0025, 0.0026); pin(z - 0.0015, topY - 0.0005, x - 0.0025, 0.0026); }
    loft(g, c, [[v(-0.004, topY, -0.016), 0.012, 0.011], [v(-0.004, topY + 0.0005, 0.015), 0.012, 0.011]], v(1, 0, 0), 4);
    cast(g, c, strap([[-0.01, topY, 0.0055], [-0.021, topY + 0.006, 0.0046]]), -0.0118, -0.007, 0.001);
    anchor = v(-0.0124, topY + 0.006, -0.021);
  } else {
    const cover = kind === 'sleek', wide = cover ? 0.0094 : 0.0074;
    const [lb, lm, lt] = st.link ?? [1, 1, 1];
    cast(g, linkM, st.fdSquare ? soft([[0.006 - wide * lb, 0.0065], [0.006 + wide * lb, 0.0065], [0.003 + wide * lm, 0.0235], [z0 + wide * lt, topY + 0.0075], [z0 - wide * lt, topY + 0.0075], [0.003 - wide * lm, 0.0235]], 0.0022, 2) : strap([[0.006, 0.0135, wide * 0.86 * lb], [0.003, 0.0235, wide * lm], [z0, topY, wide * 0.94 * lt]]), -0.0168, -0.0112, cover ? 0.0024 : 0.0013);          // the upright link
    cast(g, linkM, strap([[z0, topY, wide * 0.8], [-0.0045, 0.0445, 0.0058], [-0.0095, 0.054, 0.0054]]), -0.0135, -0.0078, 0.0014);                             // its lever, up to the cable
    pin(0.0065, 0.0128, -0.0168, 0.0036); pin(z0, topY, -0.0168, 0.0042);
    cast(cage, shine, soft([[-0.002, 0.006], [0.015, 0.006], [0.013, 0.018], [0.001, 0.018]], 0.003, 2), -0.0112, -0.0072, 0.0006);                               // the lug on the cage it holds
    anchor = v(-0.0142, 0.054, -0.0095);
  }
  discX(g, c, 0.0052, 0.003, anchor.x + 0.0008, anchor.y, anchor.z, 14);                       // the washer over the wire, and the bolt
  discX(g, steel, 0.0036, 0.0036, anchor.x - 0.0018, anchor.y, anchor.z, 6);
  discX(g, dark, 0.0017, 0.0005, anchor.x - 0.0037, anchor.y, anchor.z, 6);
  if (out) out.anchor = anchor.clone();
  const baked = bake(g), name = words && !road && part.name.replace(/\s*(double )?front derailleur.*/i, '').trim().replace(/(\S) [MR][\dX]\d+$/, '$1').toUpperCase();
  if (name) {                              // the name on the link: up it on the old ones, across the cover on the new
    const { tex, aspect } = wordsTexture(name, side || kind === 'old' || (st.plate ?? 0) < 0x808080 ? '#e4e6ea' : '#33353a'), h = Math.min(side ? 0.0068 : 0.0078, (side ? 0.024 : 0.0135) / aspect);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(h * aspect, h).rotateY(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(side ? -0.0128 : -0.0171, side ? 0.027 : 0.0238, side ? 0.004 : 0.0036); m.rotation.x = side ? 0.55 : Math.PI / 2 - 0.14;
    baked.add(m);
  }
  return baked;
}

// A run of chain from a to b: alternating inner and outer links.
// Links as real chains show them: a pair of side plates per link, the outer pair a little taller and
// further out, and a roller between the inner plates at every pin. Inner plates are a shade darker.
const DIM = new WeakMap();
const dimmed = m => {
  if (!DIM.has(m)) { const d = m.clone(); d.color = m.color.clone().multiplyScalar(0.72); DIM.set(m, d); }
  return DIM.get(m);
};
export function chainRun(g, m, a, b) {
  const d = b.clone().sub(a), n = Math.max(1, Math.round(d.length() / PITCH));
  links(g, m, Array.from({ length: n + 1 }, (_, i) => a.clone().addScaledVector(d, i / n)));
}
const PITCH = 0.0127;
// One link plate, pin to pin along y: two round ends and a waist between them. up: half its height; flat: 1 mm or so thick.
const LINK = {};
const linkPlate = up => LINK[up] ??= (() => {
  const pts = [], n = 3;
  for (const e of [1, -1]) {
    for (let i = 0; i <= n; i++) { const a = (-0.62 + 1.24 * i / n) * Math.PI; pts.push(new THREE.Vector2(Math.sin(a) * up * e, e * (PITCH / 2 + Math.cos(a) * up))); }
    pts.push(new THREE.Vector2(-e * -0.68 * up, 0));
  }
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.001, bevelEnabled: false });
  geo.translate(0, 0, -0.0005);
  return geo.rotateY(Math.PI / 2);
})();
// The chain as it is close up, for the bike you ride: waisted plates, the outer pair lapped over the inner, a pin's head at each end.
function fineLinks(g, m, pins) {
  const inner = dimmed(m), X = v(1, 0, 0), M4 = new THREE.Matrix4();
  for (let i = 0; i + 1 < pins.length; i++) {
    const p = pins[i], q = pins[i + 1], outer = i % 2 === 0, y = q.clone().sub(p).normalize(), x = X.clone().addScaledVector(y, -y.x).normalize();
    M4.makeBasis(x, y, x.clone().cross(y));
    for (const e of [-1, 1]) {
      const o = put(g, linkPlate(outer ? 0.0043 : 0.0041).clone(), outer ? m : inner);
      o.position.copy(p).add(q).multiplyScalar(0.5).addScaledVector(x, e * (outer ? 0.0038 : 0.0027));
      o.quaternion.setFromRotationMatrix(M4);
      if (outer && e < 0) for (const k of [p, q]) discX(g, inner, 0.0018, 0.0008, k.x + e * 0.0046, k.y, k.z, 6);   // on the side you see
    }
    discX(g, m, 0.0038, 0.0044, p.x, p.y, p.z, 6);     // the roller
  }
}
function links(g, m, pins) {
  const inner = dimmed(m), side = v(1, 0, 0);
  for (let i = 0; i + 1 < pins.length; i++) {
    const p = pins[i], q = pins[i + 1], outer = i % 2 === 0;
    const off = outer ? 0.0043 : 0.0029, mm = outer ? m : inner;
    for (const e of [-1, 1]) bar(g, mm, outer ? 0.0086 : 0.0074, 0.0012, p.clone().addScaledVector(side, e * off), q.clone().addScaledVector(side, e * off));
    discX(g, outer ? inner : m, 0.0036, 0.0052, p.x, p.y, p.z, 6);      // roller (or the pin's end)
  }
}
// The whole chain, wrapped round the ring, the cog and any jockey wheels: wheels is a list in the order the chain meets them,
// each { at (its centre, a Vector3: x is where along the axle the chain runs on it), r (the chain's pitch radius on it), turn }.
// turn is +1 for a wheel the chain goes round with the wheel's middle on its left as it travels (seen from the drive side with
// the front to the right, the ring and cog, a derailleur's lower jockey), -1 for the other way (the upper jockey, a
// tensioner pushing up). Straight runs are the common tangents; pins are laid every 12.7 mm all round, rollers in the teeth.
export function chainLoop(g, m, wheels, fine = false) {
  const n = wheels.length, P = (x, y, z) => v(x, y, z), lefty = d => [-d[1], d[0]];   // (z, y) plane: d rotated a quarter turn
  const legs = wheels.map((A, i) => {
    const B = wheels[(i + 1) % n], D = [B.at.z - A.at.z, B.at.y - A.at.y], len = Math.hypot(...D), r1 = A.turn * A.r, r2 = B.turn * B.r;
    const phi = Math.atan2(D[1], D[0]), psi = phi + Math.acos(Math.max(-1, Math.min(1, (r2 - r1) / len)));
    const nrm = [Math.cos(psi), Math.sin(psi)], d = [nrm[1], -nrm[0]];
    return { from: [A.at.z - r1 * nrm[0], A.at.y - r1 * nrm[1]], to: [B.at.z - r2 * nrm[0], B.at.y - r2 * nrm[1]], d };
  });
  // The path as a dense line: each wheel's arc (from where the last leg arrives to where the next leaves), then the leg.
  const path = [];
  wheels.forEach((W, i) => {
    const inn = legs[(i + n - 1) % n].to, out = legs[i].from, a0 = Math.atan2(inn[1] - W.at.y, inn[0] - W.at.z), a1 = Math.atan2(out[1] - W.at.y, out[0] - W.at.z);
    let da = a1 - a0;
    if (W.turn > 0) { while (da < 0) da += Math.PI * 2; } else { while (da > 0) da -= Math.PI * 2; }
    const k = Math.max(1, Math.ceil(Math.abs(da) * W.r / 0.002));
    for (let j = 0; j <= k; j++) { const a = a0 + da * j / k; path.push(P(W.at.x, W.at.y + Math.sin(a) * W.r, W.at.z + Math.cos(a) * W.r)); }
    const B = wheels[(i + 1) % n];
    path.push(P(B.at.x, legs[i].to[1], legs[i].to[0]));
  });
  // Pins every pitch along it, measured along the line (on an arc that puts them on the pitch circle, near enough).
  const pins = [path[0]];
  let need = PITCH, last = path[0];
  for (let i = 1; i < path.length; i++) {
    let a = last, b = path[i], seg = a.distanceTo(b);
    while (seg >= need) { const p = a.clone().lerp(b, need / seg); pins.push(p); a = p; seg -= need; need = PITCH; }
    need -= seg; last = b;
  }
  if (pins.length % 2) pins.pop();               // an even number of links, outer and inner in turn
  pins.push(pins[0]);
  (fine ? fineLinks : links)(g, m, pins);
}

// ---- cockpit ----
// Cockpit parts are built in a bar frame: x along the bar (outwards), y up, z forward, origin on the
// bar's centre line. orient() turns such a group to sit on a bar running in direction dir.
export function orient(group, dir, mirror = dir.x < 0, up = UP) {
  const x = dir.clone().normalize();
  if (mirror) x.negate();                    // the right-hand side is the left mirrored
  const z = x.clone().cross(up).normalize(), y = z.clone().cross(x).normalize();
  group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  group.scale.x = mirror ? -1 : 1;
  return group;
}

// A flat-bar brake lever: clamp at the origin, the blade reaching out over the grip in front of it.
// From photos of the XT M732, XTR M950 and Deore hydraulic levers: a band clamp with its bolt underneath,
// a rounded body running forward to the blade's pivot, the barrel adjuster with its knurled locknut on the
// inboard side, a long four-finger blade (two-finger on V-brake levers) that bows out and down and ends in
// a ball; hydraulic levers carry a master cylinder and a reservoir with a cap on top.
export function lever(part, M, mirrored = false) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), dark = M(BLACK), steel = M(STEEL), bright = M(0xd8dbe0), spec = PAUL[pid(part)] ? null : leverSpec(part);
  if (spec) perch(g, spec, { M, part, c });                              // a body of its own (perches.js), the blade from its groupset's look
  if (spec && !part.drilled) {
    const at = bladeAt(spec, part.pull === 'long'), mine = houseOf(part);
    if (mine?.blade) { mine.blade(g, { M, part, c, at }); if (spec.dimples && FINE) dimples(g, M, at, 4); } else ownBlade(g, spec, { M, part, c, at });
    return bake(g);
  }
  if (!spec) {
  turned(g, c, [[-0.0072, 0.0114], [-0.0072, 0.0134], [-0.006, 0.0146], [0.006, 0.0146], [0.0072, 0.0134], [0.0072, 0.0114]], [0, 0, 0], 16);   // the band round the bar
  box(g, c, [0.0132, 0.0085, 0.013], [0, -0.0165, 0.003]);                                         // its ears, split, and the clamp bolt up through them
  box(g, dark, [0.0136, 0.0088, 0.0012], [0, -0.0165, 0.0035]);
  rod(g, steel, 0.0034, v(0, -0.017, -0.0036), v(0, -0.017, -0.0066), 10);
  rod(g, dark, 0.0017, v(0, -0.017, -0.0064), v(0, -0.017, -0.0069), 6);
  // The body: a rounded casting from the band out to the pivot.
  const bs = new THREE.Shape(); bs.moveTo(-0.009, 0.006); bs.lineTo(0.009, 0.006); bs.quadraticCurveTo(0.013, 0.03, 0.006, 0.046);
  bs.quadraticCurveTo(0, 0.05, -0.006, 0.044); bs.quadraticCurveTo(-0.012, 0.03, -0.009, 0.006);
  const bodyG = new THREE.ExtrudeGeometry(bs, { depth: 0.0125, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.0034, bevelSegments: FINE ? 4 : 2, curveSegments: FINE ? 10 : 6 });
  bodyG.translate(0.002, 0, -0.007); bodyG.rotateX(Math.PI / 2); bodyG.translate(0, 0.003, 0);
  put(g, bodyG, c);
  if (FINE) rae(g, M(inkOn(part.color ?? SILVER)), 0.0052, v(0.0012, 0.014, 0.0205), v(mirrored ? 1 : -1, 0, 0), UP, mirrored);     // read from the saddle
  rod(g, steel, 0.0046, v(0.006, -0.0132, 0.04), v(0.006, 0.0092, 0.04), 12);                      // the pivot bolt, its head on top
  rod(g, dark, 0.0021, v(0.006, 0.009, 0.04), v(0.006, 0.0095, 0.04), 6);
  }
  // The blade: a bowed strip, wider at its root, out over the grip and ending in a ball.
  const len = part.pull === 'long' ? 0.085 : 0.11, pts = [];
  // One smooth forged piece: its outline seen from above, swept down a little along its length.
  const N = 16, at = t => [0.006 + len * t, 0.04 + 0.022 * Math.sin(Math.PI * t * 0.8) - 0.004 * t], left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, z] = at(t), [x2, z2] = at(Math.min(1, t + 0.01)), [x1, z1] = at(Math.max(0, t - 0.01));
    const dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz), hw = (0.0085 - 0.0035 * t) * (t < 0.12 ? 1.25 - t * 2 : 1);
    left.push([x - dz / l * hw, z + dx / l * hw]); right.push([x + dz / l * hw, z - dx / l * hw]);
    pts.push(v(x, -0.004 - 0.02 * t * t, z));
  }
  const bl = new THREE.Shape([...left, ...right.reverse()].map(([x, z]) => new THREE.Vector2(x, z)));
  const own = houseOf(part);
  if (part.drilled) for (let k = 0; k < 7; k++) {         // drillium: holes down the blade, smaller toward the tip
    const t = 0.2 + k * 0.105, [x, z] = at(t), h = new THREE.Path();
    h.absarc(x, z, (0.0085 - 0.0035 * t) * 0.45 + 0.0012, 0, Math.PI * 2, true);
    bl.holes.push(h);
  }
  if (own?.blade) own.blade(g, { M, part, c, at: t => v(at(t)[0], -0.004 - 0.02 * t * t, at(t)[1]) });
  else {
  const bg = new THREE.ExtrudeGeometry(bl, { depth: 0.0034, bevelEnabled: true, bevelThickness: 0.0019, bevelSize: 0.0016, bevelSegments: FINE ? 4 : 2 });
  bg.translate(0, 0, -0.002);
  bg.rotateX(Math.PI / 2);                  // shape y becomes +z, thickness along y
  const q = bg.attributes.position;
  for (let i = 0; i < q.count; i++) { const t = Math.max(0, Math.min(1, (q.getX(i) - 0.006) / len)); q.setY(i, q.getY(i) - 0.004 - 0.02 * t * t); }
  bg.computeVertexNormals();
  put(g, bg, c);
  ball(g, c, 0.0058, [pts[N].x, pts[N].y, pts[N].z]);
  }
  if (spec) return bake(g);
  if (part.hose) {                                                                               // master cylinder and reservoir
    put(g, new THREE.CylinderGeometry(0.0075, 0.0075, 0.038, 12), c, [-0.012, 0.012, 0.022], [0, 0, Math.PI / 2]);
    put(g, new THREE.ExtrudeGeometry(new THREE.Shape(softened([[-0.024, 0.008], [0.009, 0.008], [0.009, 0.028], [-0.024, 0.028]].map(p => new THREE.Vector2(...p)), 0.006)), { depth: 0.008, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 2 }).rotateX(Math.PI / 2), c, [0, 0.0275, 0]);
    box(g, dark, [0.027, 0.003, 0.015], [-0.0075, 0.0288, 0.018]);                                // the reservoir cap
    for (const x of [-0.019, 0.003]) discX(g, steel, 0.0018, 0.002, x, 0.03, 0.018, 6).rotation.set(0, 0, 0);
    rod(g, steel, 0.003, v(-0.03, 0.012, 0.022), v(-0.036, 0.012, 0.02), 6);                    // the banjo for the hose
    rod(g, steel, 0.0016, v(0.012, -0.004, 0.032), v(0.024, -0.004, 0.03), 5);                 // reach adjust screw
  } else {
    // Cable barrel adjuster, inboard and pointing back toward the rider, with a knurled locknut.
    const b0 = v(-0.008, 0.004, 0.03), b1 = v(-0.022, 0.012, 0.018);
    rod(g, steel, 0.0045, b0, b1, 8);
    for (let k = 0; k < 4; k++) rod(g, bright, 0.0062, b0.clone().lerp(b1, 0.15 + k * 0.08), b0.clone().lerp(b1, 0.19 + k * 0.08), 10);
    rod(g, steel, 0.0016, v(0.01, -0.003, 0.03), v(0.02, -0.003, 0.03), 5);                    // reach adjust screw
  }
  if (pid(part) === 'avid-speed-dial-7') discX(g, dark, 0.008, 0.004, -0.012, 0.004, 0.024, 10);   // the Speed Dial
  return bake(g);
}

// A drop-bar brake lever: hood and blade, in bike space with the hood's base at the origin.
export function roadLever(part, M) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), hood = M(part.hood ?? BLACK), steel = M(STEEL);
  // Extrude a side profile (points [z, y]) across x, centred on x = 0, with rounded edges.
  const side = (pts, w, bev, m) => {
    const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: w - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 8 });
    geo.translate(0, 0, -(w - 2 * bev) / 2); geo.rotateY(-Math.PI / 2);
    return put(g, geo, m);
  };
  // The rubber hood: one moulded piece seen from the side, low at the bar, rising to a rounded horn in front.
  const hs = new THREE.Shape();
  if (part.top) {                          // an old one: a slim body of bare alloy, a rubber half hood behind it, the cable's stop on its top
    hs.moveTo(-0.004, -0.007); hs.lineTo(0.046, -0.006); hs.quadraticCurveTo(0.054, 0, 0.05, 0.012); hs.quadraticCurveTo(0.047, 0.021, 0.036, 0.021); hs.lineTo(-0.004, 0.017); hs.closePath();
    turned(g, c, [[-0.003, 0], [-0.003, 0.0052], [0.006, 0.0052], [0.008, 0.0038], [0.008, 0]].map(([h, q]) => [h, q]), [0, 0.0225, 0.04], 12, [0, 0, Math.PI / 2]);
  } else {
  hs.moveTo(0.006, -0.008); hs.lineTo(0.042, -0.008); hs.quadraticCurveTo(0.054, -0.004, 0.055, 0.014);
  hs.quadraticCurveTo(0.057, 0.036, 0.048, 0.04); hs.quadraticCurveTo(0.04, 0.042, 0.036, 0.032);
  hs.quadraticCurveTo(0.03, 0.024, 0.014, 0.024); hs.quadraticCurveTo(-0.004, 0.024, -0.01, 0.014);
  hs.quadraticCurveTo(-0.011, 0.004, 0.006, -0.008);      // tucked up behind, where the bar bends down through it
  }
  if (part.top) side([[-0.008, -0.009], [0.018, -0.0085], [0.014, 0.019], [-0.008, 0.018]], 0.021, 0.004, M(0x6d4a30));
  if (part.hose) hs.curves.forEach(q => { for (const p of Object.values(q)) if (p?.isVector2 && !p.up && p.y > 0.024) { p.y = 0.024 + (p.y - 0.024) * 1.4; p.up = true; } });      // the tank is in the horn, so it stands up
  const hg = side(hs.getPoints(8).map(p => [p.x, p.y]), part.top ? 0.017 : 0.026, part.top ? 0.003 : 0.0055, part.top ? c : hood).geometry, hq = hg.attributes.position;
  for (let i = 0; i < hq.count; i++) hq.setX(i, hq.getX(i) * (1 - 0.35 * Math.max(0, Math.min(1, (hq.getY(i) + 0.008) / 0.05))));   // narrower toward the top
  hg.computeVertexNormals();
  put(g, new THREE.CylinderGeometry(0.0028, 0.0028, 0.03, 8), steel, [0, 0.002, 0.046], [0, 0, Math.PI / 2]);   // the pivot
  // The blade: one forged piece down from the pivot, curving back toward the drop, broad at the top.
  const N = 14, at = t => [0.05 + 0.014 * Math.sin(Math.PI * t * 0.9) - 0.02 * t * t, 0.002 - 0.1 * t], fwd = [], back = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, [z, y] = at(t), [z2, y2] = at(Math.min(1, t + 0.01)), [z1, y1] = at(Math.max(0, t - 0.01));
    const dz = z2 - z1, dy = y2 - y1, l = Math.hypot(dz, dy), hw = 0.0072 - 0.0028 * t + (t < 0.15 ? 0.004 * (1 - t / 0.15) : 0);
    fwd.push([z + dy / l * hw, y - dz / l * hw]); back.push([z - dy / l * hw, y + dz / l * hw]);
  }
  if (part.drilled) {         // drillium: the blade as a broad strip facing forward, a row of holes through it front to back
    const wide = t => 0.0066 - 0.002 * t, L = [], R = [];
    for (let i = 0; i <= N; i++) { L.push(new THREE.Vector2(-wide(i / N), i / N * 0.1)); R.push(new THREE.Vector2(wide(i / N), i / N * 0.1)); }
    const strip = new THREE.Shape([...L, ...R.reverse()]);
    for (let k = 0; k < 9; k++) { const t = 0.13 + k * 0.095, h = new THREE.Path(); h.absarc(0, t * 0.1, wide(t) * 0.55 + 0.001, 0, Math.PI * 2, true); strip.holes.push(h); }
    const geo = new THREE.ExtrudeGeometry(strip, { depth: 0.0035, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 2, curveSegments: 6 });
    geo.translate(0, 0, -0.00175);
    const q = geo.attributes.position;
    for (let i = 0; i < q.count; i++) {        // bend the flat strip along the blade's curve
      const t = q.getY(i) / 0.1, d = q.getZ(i), [z, y] = at(t), [z2, y2] = at(t + 0.01), dz = z2 - z, dy = y2 - y, l = Math.hypot(dz, dy);
      q.setXYZ(i, -q.getX(i), y + dz / l * d, z - dy / l * d);
    }
    geo.computeVertexNormals();
    put(g, geo, c);
  } else side([...fwd, ...back.reverse()], 0.0075, 0.0018, c);
  const [ez, ey] = at(1);
  houseOf(part)?.hoods?.(g, { M, part, c });
  ball(g, c, 0.0044, [0, ey, ez], 8).scale.set(0.85, 1, 1);                                     // the rounded tip
  return bake(g);
}

// Shifters, in the bar frame. Thumb shifters sit on top of the bar; Rapidfire pods and triggers
// hang under it; a Grip Shift is a twist collar; a bar-end shifter plugs into the bar's open end. A down tube shifter is in a frame of
// its own: x out from the tube's side, y along the tube, the way the lever points.
// A friction shifter: a barrel with a big thumbscrew on it, which is the whole works, and the maker's own lever (houses.js handle, the one on its quick releases)
// or a plain one with a paddle this wide (part.paddle, m).
// What a bar-end shifter is bolted to: a plug that swells up inside the open end of the bar, so all that shows is a collar against the end of the tape, a flat
// tongue standing back out of it; the housing goes in underneath (bikeMesh.js, podRun). The lever turns on a bolt across the tongue: level with the bar it is slack, and it is
// pushed down to pull wire (Microshift's sheet for theirs). Drawn part of the way down, as in a middle gear. Sizes are guesses.
function barPod(g, M, c) {
  turned(g, c, [[-0.002, 0], [-0.002, 0.0141], [0.0035, 0.0143], [0.0078, 0.0128], [0.012, 0.0088], [0.0125, 0]], [0, 0, 0], 20);
  const sh = new THREE.Shape(); sh.moveTo(0.006, -0.0105); sh.lineTo(0.0225, -0.0115); sh.absarc(0.0225, -0.001, 0.0105, -Math.PI / 2, Math.PI / 2, false); sh.lineTo(0.006, 0.009); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.005, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 1, curveSegments: 10 });
  put(g, geo, c, [0, 0, -0.0065]);
  put(g, new THREE.CylinderGeometry(0.0042, 0.0042, 0.003, 10), M(STEEL), [0.0225, -0.001, -0.008], [Math.PI / 2, 0, 0]);      // the bolt's nut, on the far side of the tongue
}
function feelLever(g, M, part, c, type, own) {
  const steel = M(STEEL), [at, axis, dir] = type === 'downtube' ? [v(0.006, 0, 0), v(1, 0, 0), v(0.1, 1, 0)] : type === 'barend' ? [v(0.0225, -0.001, 0.007), v(0, 0, 1), v(1, -0.46, 0)] : [v(0, 0.021, 0.004), v(0, 1, 0), v(-1, 0.1, -0.82)];
  const y = dir.addScaledVector(axis, type === 'thumb' ? 0 : -dir.dot(axis) * 0.4).normalize(), z = axis.clone().cross(y).normalize(), x = y.clone().cross(z), o = new THREE.Group();
  o.position.copy(at); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); g.add(o);
  if (type === 'downtube') { if (part.band) put(g, new THREE.TorusGeometry(0.0165, 0.0018, 6, 20), steel, [-0.016, 0, 0], [Math.PI / 2, 0, 0]); discX(g, steel, 0.0085, 0.006, 0.001, 0, 0, 16); }
  else if (type === 'barend') barPod(g, M, c);
  else hoopX(g, c, 0.0125, 0.0035);
  turned(o, c, [[-0.008, 0], [-0.008, 0.0108], [-0.0068, 0.0118], [0.0052, 0.0118], [0.0062, 0.0108], [0.0062, 0]], [0, 0, 0], 24);
  turned(o, M(part.accent ?? STEEL), [[0.0062, 0.0082], [0.0098, 0.0082], [0.0104, 0.0074], [0.0104, 0]], [0, 0, 0], 12);            // the thumbscrew: tighter if the lever slips, looser if it is stiff
  box(o, M(BLACK), [0.0006, 0.011, 0.0014], [0.0106, 0, 0]);
  const arm = new THREE.Group(); arm.position.set(-0.001, 0.004, 0); arm.scale.set(0.9, 0.82, 0.9); o.add(arm);
  if (own?.handle) { arm.position.x -= 0.0105; own.handle(arm, { M, part, m: c }); return; }
  const w = part.paddle;
  loft(arm, c, [[v(0, 0.004, 0), 0.0045, 0.013], [v(0, 0.022, 0), 0.0042, 0.0088], [v(0.0015, 0.04, 0), 0.004, 0.0092], [v(0.003, 0.05, 0), 0.0044, w * 0.86], [v(0.004, 0.059, 0), 0.0046, w], [v(0.0045, 0.067, 0), 0.0042, w * 0.8], [v(0.0045, 0.0705, 0), 0.003, w * 0.4]]);
  if (part.accent) for (let i = 0; i < 3; i++) box(arm, M(part.accent), [0.0012, 0.0016, w * 0.62], [0.0062, 0.054 + i * 0.0045, 0]);   // three ribs for the thumb
}
export function shifter(part, M) {
  const g = new THREE.Group(), c = M(part.color ?? BLACK), steel = M(STEEL), dark = M(BLACK), st = look(part);
  const type = part.type ?? 'thumb', own = houseOf(part);
  if (type === 'dual') own.paddle(g, { M, part, c });                       // behind a road lever's blade, in that lever's frame
  else if (part.friction && !part.speeds && (type !== 'thumb' || !own?.thumb) && (own?.handle || part.paddle)) feelLever(g, M, part, c, type, own);
  else if (type === 'downtube') {
    const cap = M(SILVER);
    if (part.band) put(g, new THREE.TorusGeometry(0.0165, 0.0018, 5, 16), steel, [-0.016, 0, 0], [Math.PI / 2, 0, 0]);   // clamped round the tube
    discX(g, steel, 0.0085, 0.006, 0.001, 0, 0, 14);                      // the boss, or the clamp's
    turned(g, c, [[0.004, 0], [0.004, 0.0125], [0.0052, 0.0135], [0.0095, 0.0135], [0.0108, 0.012], [0.0108, 0]], [0, 0, 0], 18);   // the lever's drum, the wire round it
    const pts = [v(0.0085, 0.009, 0), v(0.0105, 0.026, 0), v(0.0145, 0.044, 0), v(0.0165, 0.058, 0)];
    for (let i = 0; i < 3; i++) bar(g, c, 0.0105 - i * 0.0008, 0.0042, pts[i], pts[i + 1], v(0, 0, 1));
    ball(g, c, 0.0062, [0.0165, 0.059, 0], 10).scale.set(0.55, 1.1, 1);
    discX(g, cap, 0.0088, 0.0035, 0.0122, 0, 0, 14);                      // the friction screw's cap, and the wire loop you turn it by
    put(g, new THREE.TorusGeometry(0.0058, 0.0009, 5, 14, Math.PI), steel, [0.014, 0, 0], [0, Math.PI / 2, 0]);
  } else if (type === 'barend') {
    barPod(g, M, c);
    const o = new THREE.Group(); o.position.set(0.0225, -0.001, 0.002); o.rotation.z = -0.43; g.add(o);      // lever along +x
    turned(o, c, [[-0.0005, 0], [-0.0005, 0.0112], [0.0008, 0.0122], [0.0072, 0.0122], [0.0084, 0.011], [0.0084, 0]], [0, 0, 0], 22, [0, -Math.PI / 2, 0]);      // the drum the wire winds round
    turned(o, M(SILVER), [[0.0084, 0.0078], [0.0104, 0.0074], [0.011, 0.006], [0.011, 0]], [0, 0, 0], 14, [0, -Math.PI / 2, 0]);                                   // the bolt's cap
    loft(o, c, [[v(0.004, 0, 0.004), 0.0062, 0.017], [v(0.02, 0, 0.004), 0.0054, 0.011], [v(0.036, -0.0005, 0.0045), 0.005, 0.0092], [v(0.05, -0.0025, 0.005), 0.0054, 0.0108], [v(0.06, -0.005, 0.005), 0.0056, 0.0112], [v(0.0665, -0.0072, 0.005), 0.0036, 0.007]], v(0, 0, 1));
  } else if (type === 'grip') {
    discX(g, c, 0.021, 0.012, 0.006, 0, 0, 12);                       // the housing
    discX(g, M(0x3a3a3e), 0.019, 0.05, 0.037, 0, 0, 12);             // the twisting part, its ribs in the accent color if it has one
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2;
      box(g, M(own?.ribs?.[k % own.ribs.length] ?? part.accent ?? 0x3a3a3e), [0.045, 0.004, 0.004], [0.037, Math.cos(a) * 0.02, Math.sin(a) * 0.02], [a, 0, 0]);
    }
  } else if (triggerSpec(part)) drawTrigger(g, triggerSpec(part), { M, part, c: own?.shell != null ? M(own.shell) : c, seal: own?.seal });
  else {
    hoopX(g, c, 0.0125, 0.0035);
    if (type === 'thumb' && own?.thumb) own.thumb(g, { M, part, c });
    else if (type === 'thumb' && st.thumb === 'suntour') {     // SunTour: a round ratchet dome, a lever with a black tip
      discX(g, c, 0.013, 0.022, 0, 0.02, 0.004, 12);
      put(g, new THREE.CylinderGeometry(0.012, 0.014, 0.008, 12), c, [0, 0.033, 0.004]);
      discX(g, steel, 0.004, 0.003, 0, 0.038, 0.004, 8);
      bar(g, c, 0.008, 0.004, v(0, 0.03, 0.004), v(-0.034, 0.032, -0.03), v(0, 1, 0));
      box(g, dark, [0.016, 0.006, 0.014], [-0.036, 0.032, -0.032]);
    } else if (type === 'thumb' && st.thumb === 'silver') {   // Rivendell Silver: a round barrel and a plain lever
      put(g, new THREE.CylinderGeometry(0.011, 0.011, 0.016, 12), c, [0, 0.022, 0.004]);
      discX(g, steel, 0.008, 0.004, 0, 0.032, 0.004, 10);
      bar(g, c, 0.007, 0.004, v(0, 0.026, 0.004), v(-0.036, 0.03, -0.028), v(0, 1, 0));
      ball(g, c, 0.005, [-0.037, 0.03, -0.029]);
    } else if (type === 'thumb') {          // Shimano (SL-M730 and kin): a round pod on a clamp, a dial cap, a long swept lever
      const pod = M(0x2a2b2f);                // black resin pod and lever; the part's colour is the dial cap's badge
      put(g, new THREE.CylinderGeometry(0.0125, 0.014, 0.013, 14), pod, [0, 0.019, 0.004]);
      box(g, pod, [0.02, 0.008, 0.026], [0, 0.013, 0.004]);
      put(g, new THREE.CylinderGeometry(0.0112, 0.0112, 0.003, 14), c, [0, 0.027, 0.004]);   // the dial cap
      hoopX(g, M(0xd8dbe0), 0.0106, 0.0009, [0, 0.0285, 0.004], 14).rotation.set(Math.PI / 2, 0, 0);    // its bright rim
      put(g, new THREE.CylinderGeometry(0.0035, 0.0035, 0.004, 8), steel, [0, 0.03, 0.004]);             // the pivot bolt
      box(g, dark, [0.005, 0.004, 0.008], [0.012, 0.022, 0.012], [0, 0.4, 0]);                           // SIS index switch
      const pts = [v(-0.004, 0.022, 0.0), v(-0.016, 0.024, -0.012), v(-0.026, 0.028, -0.024), v(-0.032, 0.033, -0.034)];
      for (let i = 0; i < 3; i++) bar(g, pod, 0.009 - i * 0.0012, 0.004, pts[i], pts[i + 1], v(0, 1, 0));
      ball(g, pod, 0.0075, [-0.033, 0.034, -0.036], 8).scale.set(1.15, 0.45, 1);                          // the thumb paddle
    } else if (own?.pod) own.pod(g, { M, part, c });
    else {                  // rapidfire, trigger: a rounded pod under the bar, a thumb paddle and a finger trigger
      const trig = type === 'trigger', pod = trig ? [0.026, 0.022, 0.032] : [0.032, 0.028, 0.04];
      ball(g, c, 0.5, [0, -0.024, 0.008], 10).scale.set(pod[0] * 1.04, pod[1] * 1.04, pod[2] * 1.04);
      box(g, c, [0.008, 0.016, 0.02], [0.004, -0.01, 0.004]);                                              // the neck up to the clamp
      const paddle = (pts, w0, w1) => {
        for (let i = 0; i < pts.length - 1; i++) bar(g, c, w0 + (w1 - w0) * i / (pts.length - 2), 0.004, pts[i], pts[i + 1], v(0, 1, 0));
        ball(g, c, w1 * 0.6, pts[pts.length - 1].toArray(), 8).scale.set(1, 0.45, 1);
      };
      paddle([v(-0.004, -0.03, -0.008), v(-0.004, -0.034, -0.026), v(0.002, -0.034, -0.044)], 0.012, 0.016);   // thumb paddle
      paddle([v(0.006, -0.03, 0.02), v(0.008, -0.036, 0.034), v(0.012, -0.044, 0.046)], 0.01, 0.012);          // finger trigger
      if (type === 'rapidfire' && st.indicator) {    // Rapidfire Plus has a gear indicator on top of the pod
        ball(g, M(0xd8dbe0), 0.009, [0, -0.008, 0.014], 10).scale.set(1, 0.6, 1.1);
        box(g, M(0xe8742c), [0.002, 0.002, 0.012], [0, -0.0025, 0.014]);
      }
    }
  }
  return bake(g);
}

// A flat-bar grip from x = 0 to x = len, radius r.
export function grip(part, M, len = 0.13, r = 0.016) {
  const g = new THREE.Group(), c = M(part.color ?? RUBBER), style = GRIP[pid(part)] ?? 'plain', own = gripLook(part);
  if (own) { touchGrip(g, own, part, M, len, r); return bake(g); }
  const N = 14, plug = [[len, r * 0.72], [len - 0.0012, r * 0.66], [len - 0.0012, 0]];          // the end: a rolled lip round a sunk plug
  const solid = (prof, end = len) => turned(g, c, [[0, 0.0112], ...prof, [end - 0.0016, r], [end - 0.0004, r * 0.92], ...plug], [0, 0, 0], N);
  const body = (rr, from = 0, to = len) => discX(g, c, rr, to - from, (from + to) / 2, 0, 0, N);
  // Ribs from x0 to x1, each `step` apart: lo between them, hi on them, `flat` of each step across the top.
  const ribs = (x0, x1, step, lo, hi, flat = 0.4) => {
    const out = [], n = Math.max(1, Math.round((x1 - x0) / step)), d = (x1 - x0) / n, s = (1 - flat) * 0.22;
    for (let i = 0; i < n; i++) for (const [t, q] of [[0.02, lo], [0.5 - flat / 2 - s, lo], [0.5 - flat / 2, hi], [0.5 + flat / 2, hi], [0.5 + flat / 2 + s, lo]]) out.push([x0 + (i + t) * d, q]);
    return out;
  };
  const flange = (R, w = 0.0055) => [[0, R * 0.95], [0.0009, R], [w - 0.0009, R], [w, R * 0.95]];
  if (style === 'mushroom') solid([...flange(r * 1.5), [0.0056, r * 0.92], ...ribs(0.007, len - 0.004, FINE ? 0.0058 : 0.009, r * 0.9, r * 1.13, 0.36)]);
  else if (style === 'ribbed') solid([...flange(r * 1.25), [0.0056, r * 0.95], ...ribs(0.007, len - 0.005, FINE ? 0.0062 : 0.0095, r * 0.93, r * 1.08, 0.44)]);
  else if (style === 'leather') {
    solid([[0.0004, r * 0.95], [len - 0.007, r * 0.95]]);
    box(g, M(0xe8dcc0), [len * 0.95, 0.0015, 0.0015], [len / 2, -r * 0.95, 0]);   // the stitched seam underneath
    discX(g, M(SILVER), r * 1.02, 0.005, len - 0.002, 0, 0, 12);       // end cap
  } else if (style === 'wing') {
    solid([[0.0005, r * 0.96], [0.002, r]]);
    ball(g, c, 0.028, [len * 0.62, -0.002, -0.006], 14).scale.set(1.3, 0.38, 0.95);   // the palm wing
    if (FINE) for (const x of [0.004]) turned(g, M(SILVER), [[x - 0.004, r * 1.02], [x - 0.0032, r * 1.09], [x + 0.0032, r * 1.09], [x + 0.004, r * 1.02]], [0, 0, 0], N);   // its clamp
  } else if (style === 'lockon') {
    solid([[0.006, r * 0.98], ...ribs(0.0075, len - 0.0085, FINE ? 0.0072 : 0.0115, r * 0.99, r * 1.1, 0.55), [len - 0.007, r]]);
    for (const x of [0.0033, len - 0.0033]) {
      turned(g, M(BLACK), [[x - 0.0033, r * 0.98], [x - 0.0025, r * 1.1], [x + 0.0025, r * 1.1], [x + 0.0033, r * 0.98]], [0, 0, 0], N);
      box(g, M(BLACK), [0.0062, 0.006, 0.009], [x, -r * 1.05, 0]);                 // the clamp's ear and its little bolt
      put(g, new THREE.CylinderGeometry(0.0016, 0.0016, 0.0012, 6), M(STEEL), [x, -r * 1.05, 0.005], [Math.PI / 2, 0, 0]);
    }
  } else if (style === 'foam') solid([[0.0005, r * 1.2], [0.004, r * 1.3], [len - 0.005, r * 1.3], [len - 0.002, r * 1.15]]);
  else if (style === 'chunky') {              // Oury's square blocks, in rows round the grip
    solid([[0.0006, r * 1.02], [0.003, r * 1.05], [len - 0.004, r * 1.05]]);
    const n = FINE ? 9 : 0, rows = 7;
    for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, x = 0.012 + (len - 0.024) * k / (rows - 1);
      box(g, c, [0.0132, 0.0034, r * 0.62], [x, Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1], [a, 0, 0]);
    }
    if (!n) body(r * 1.2, 0.004, len - 0.004);
  } else if (style === 'cork') { solid([[0.0005, r], [0.002, r * 1.05], [len - 0.003, r * 1.05]]); discX(g, M(BLACK), r * 0.8, 0.004, len + 0.001, 0, 0, 10); }
  else solid([[0.0005, r * 0.96], [0.002, r]]);
  return bake(g);
}

// ---- brakes ----
// Rim-brake looks from product photos: XT M732 cantis are triangular plates with a window and a big round
// spring housing at the boss; XTR M950 and XT M739 V-brakes push the pad on a parallel link; every V-brake
// arm is broad round its spring cup and tapers up to a cable clamp on one side and the noodle's hook on
// the other; pads are long cartridges in a metal holder on a stack of concave washers.
const PARALLEL = { 'shimano-xtr-m950-v': true, 'shimano-xt-m739-v': true };
const NOWINDOW = { 'mafac-cantilever': true, 'tektro-cr720': true, 'dia-compe-986': true };

// Paul's rim brakes, from the maker's own photos: flat arms cut from a plate, a big polished nut round each post that sets the
// spring, salmon pads. arm: the outlines of the right-hand arm in millimetres ([out from the middle, up, half width], for posts
// 45 mm out); tip: where the straddle wire or the cable is held; eye: how far out the pad's post is clamped.
// mark: where RAE is stamped (raemark.js): from, to, and how high its capitals are.
const PAUL = {
  'paul-touring-canti': { arm: [[[45, 0, 9], [47, 14, 9], [50, 30, 11.5], [57, 48, 8], [66, 68, 5.6], [72, 82, 5.6]]], tip: [72, 82], eye: 50, mark: [[53.5, 41], [66.5, 69], 4.4] },
  'paul-neo-retro': { arm: [[[45, 0, 9.5], [47, 14, 8.8], [49, 30, 10.5]], [[45, 1, 9.5], [60, 8, 8.4], [80, 19, 6], [98, 29, 5.6]]], tip: [98, 29], eye: 49, mark: [[62, 9], [92, 25.5], 4.8] },
  'paul-mini-moto': { arm: [[[45, 0, 9], [51, 14, 8.6], [56, 32, 8.4], [56, 52, 7.4], [52, 68, 6.8], [46, 80, 6.6]]], tip: [46, 80], eye: 55, mark: [[56.6, 44], [52, 70], 5.6] },
  'paul-motolite': { arm: [[[45, -2, 8.4], [47.5, 30, 7.4], [48.5, 70, 6.8], [48.5, 106, 6.8]]], tip: [48.5, 105], eye: 47.5, collar: true, slot: [84, 95], mark: [[48.5, 44], [48.5, 82], 5.8] },
};

// A flat plate in the x-y plane (points [x, y]), t thick along z, centred on z, with optional holes.
function plateXY(g, m, pts, z, t, holes = []) {
  const V2 = ([x, y]) => new THREE.Vector2(x, y), b = FINE ? 0.002 : 0.0012;
  const sh = new THREE.Shape(softened(pts.map(V2), 0.0045, FINE ? 5 : 2));
  for (const h of holes) sh.holes.push(new THREE.Path(h.length > 8 ? h.map(V2) : softened(h.map(V2), 0.003, FINE ? 4 : 2)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: t - 2 * (b - 0.0012), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: 0.0012 - b, bevelSegments: FINE ? 3 : 1 });
  geo.translate(0, 0, z - t / 2 + b - 0.0012);
  return put(g, geo, m);
}
const ring = (x, y, r) => Array.from({ length: 12 }, (_, i) => [x + Math.cos(-i / 6 * Math.PI) * r, y + Math.sin(-i / 6 * Math.PI) * r]);   // a drilled hole
const shrink = (pts, k) => {               // a polygon pulled in toward its centre, for a window
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]).reverse();
};

// One brake: both arms, pads and cable. Origin midway between the bosses; the rim's braking surface
// is at y = 0.03, its middle at x = 0. A disc brake (only in the gallery and at stashes; the bike draws
// its own caliper) comes as a caliper on a rotor.
// boss: how far each brake post stands from the middle (they sit on the fork blades or the seat stays, so frames differ);
// face: how far each pad's face is from the middle (the rim's braking wall, and a millimetre to spare). cable: the straddle
// or noodle's wire on up (the bike draws its own, to the hanger or the lever). PAD_UP: the pads sit this far up from the posts.
export const PAD_UP = 0.03, CANTI_WIDE = part => CANTI[pid(part)] === 'wide';
// How far up from its posts a V-brake's noodle crosses: as drawn, or on a big tyre higher, on longer arms, so it goes over and not through it
// (Finn, 2026-12-30: "my dottie rae short story polished breaks are kind of like going through my tire in that top bit").
export const VEE_UP = (part, top) => Math.max(part.type === 'mini-v' ? 0.08 : 0.105, top + 0.013);
// cap: the colour of the end cap on the main wire's tail (the bike's ferrules and ends), or none drawn.
// top: how high the tyre's top stands above the origin, which every brake has to reach over. track: the braking track's radius, which the pads follow.
export function brakeSet(part, M, { boss: bossX = 0.045, face = 0.0265, cable = true, yoke: yokeAt = null, stand = 0, cap = null, top = 0.058, track = 0.278, mirrored = false } = {}) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), dark = M(BLACK), steel = M(STEEL), wire = M(0x55585e), bright = M(0xd8dbe0);
  if (part.center) return bake(centerpull(g, part, { c, dark, steel, wire, bright, M }, { face, cable, yoke: yokeAt ?? v(0, CENTER_YOKE, 0), stand, cap, top }));
  if (part.type === 'disc') {
    g.add(rotor({ size: 160, mount: '6-bolt', style: 'round' }, M));
    g.add(discCaliper(part, M, { R: 0.08 }));
    return g;
  }
  const own = houseOf(part), paul = PAUL[pid(part)], salmon = M(0xc0604a), canti = part.type === 'canti', wide = CANTI[pid(part)] === 'wide';
  const h = VEE_UP(part, top), taller = h - (part.type === 'mini-v' ? 0.08 : 0.105), tall = y => y + taller * Math.max(0, Math.min(1, (y - 0.036) / (h - taller - 0.036)));      // Paul-shaped arms are given in full, so they are stretched above the pad
  for (const s of [-1, 1]) {
    // Each arm is drawn for posts 45 mm out and moved sideways onto its post (o); the pad is placed on the rim by itself,
    // and its post reaches out through the arm's eye.
    const o = s * (bossX - 0.045), X = x => x + o;
    const boss = v(X(s * 0.045), 0, 0), padAt = v(s * (face + 0.0035), PAD_UP, 0);
    put(g, new THREE.CylinderGeometry(0.0045, 0.0045, 0.02 + stand, 8), steel, [boss.x, boss.y, boss.z - 0.004 - stand / 2], [Math.PI / 2, 0, 0]);   // the boss, back to the blade or stay
    // The pad: a long black block in a holder, on a post through a stack of washers to the arm's eye.
    const longPad = !canti;
    // It follows the rim's curve, its ends rounded off.
    const hl = longPad ? 0.029 : 0.021, follow = (x, w, h, l, ends = 0.72) => [-1, -0.93, -0.45, 0, 0.45, 0.93, 1].map((t, i) => [v(x, padAt.y - (t * l) ** 2 / 2 / track, 0.004 + t * l), w * (i % 6 ? 1 : ends), h * (i % 6 ? 1 : ends)]);
    loft(g, paul ? salmon : dark, follow(padAt.x, 0.0074, 0.0112, hl), v(1, 0, 0), 4.5, 12);
    if (longPad) loft(g, bright, follow(padAt.x + s * 0.0046, 0.0046, 0.0128, hl + 0.0015, 0.8), v(1, 0, 0), 4, 12);              // cartridge holder
    else if (own) loft(g, bright, follow(padAt.x + s * 0.0044, 0.0046, 0.0124, hl + 0.001, 0.8), v(1, 0, 0), 4, 12);              // and the open shoe a cantilever's pad sits in
    const eyeX = paul ? X(s * paul.eye / 1000) : canti ? X(s * (wide ? 0.05 : 0.046)) : X(s * 0.041), post = Math.max(0.012, Math.abs(eyeX - padAt.x) + 0.004);
    rod(g, steel, 0.0025, padAt, padAt.clone().add(v(s * post, 0, 0)), 6);
    for (const k of [0.009, 0.012]) if (k + 0.002 < post) rod(g, bright, 0.0055, padAt.clone().add(v(s * k, 0, 0)), padAt.clone().add(v(s * (k + 0.002), 0, 0)), 10);   // concave washers
    if (paul) {
      const flat = (pts, t, z, holes = []) => {                            // an arm cut from plate, mirrored for the left side
        const geo = new THREE.ExtrudeGeometry(Object.assign(new THREE.Shape(pts.map(p => new THREE.Vector2(X(s * p[0]), p[1]))), { holes: holes.map(h => new THREE.Path(h.map(p => new THREE.Vector2(X(s * p[0]), p[1])))) }), { depth: t - 0.003, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelOffset: -0.0015, bevelSegments: FINE ? 3 : 1 });
        geo.translate(0, 0, z + 0.0015);
        return put(g, geo, c);
      };
      const m = a => a.slice(0, a === paul.mark ? 2 : undefined).map(([x, y, w]) => [x / 1000, canti ? y / 1000 : tall(y / 1000), w / 1000]), tx = paul.tip[0] / 1000, ty = canti ? paul.tip[1] / 1000 : tall(paul.tip[1] / 1000), hook = canti && s > 0;
      const slot = paul.slot ? [strap(m(paul.slot.map(y => [paul.tip[0], y, 3])), 5)] : [];
      for (const a of paul.arm) flat(strap(m(a)), 0.0095, 0, slot);
      if (FINE) {
        const [[a, b], [c2, d]] = m(paul.mark), way = v(s * (c2 - a), d - b, 0); if (Math.abs(way.x) > Math.abs(way.y) && way.x < 0 !== mirrored) way.negate();   // up an upright arm, left to right along a flat one
        rae(g, M(inkOn(part.color ?? SILVER)), paul.mark[2] / 1000, v(X(s * (a + c2) / 2), (b + d) / 2, 0.0095), way, v(0, 0, 1), mirrored);
      }
      // The nut that sets the spring: round, polished, with flats for a spanner, and the bolt into the post through its middle.
      const turnZ = [0, -Math.PI / 2, 0], at = [boss.x, boss.y, 0];
      turned(g, dark, [[-0.004, 0], [-0.004, 0.0098], [0.0002, 0.0098], [0.0002, 0]], at, 18, turnZ);
      turned(g, bright, [[0.0094, 0], [0.0094, 0.0104], [0.0104, 0.0112], [0.0134, 0.0112], [0.0144, 0.0102], [0.0146, 0]], at, 24, turnZ);
      put(g, new THREE.CylinderGeometry(0.0086, 0.0086, 0.003, 6), bright, [boss.x, boss.y, 0.0158], [Math.PI / 2, 0, 0]);
      put(g, new THREE.CylinderGeometry(0.0052, 0.0052, 0.004, 14), steel, [boss.x, boss.y, 0.0188], [Math.PI / 2, 0, 0]);
      put(g, new THREE.CylinderGeometry(0.0026, 0.0026, 0.0008, 6), dark, [boss.x, boss.y, 0.021], [Math.PI / 2, 0, 0]);
      // The pad's post, clamped through the arm, with its cone washers and the nut outside.
      if (paul.collar) turned(g, bright, [[-0.007, 0.0058], [-0.007, 0.0092], [-0.006, 0.0102], [0.006, 0.0102], [0.007, 0.0092], [0.007, 0.0058]], [eyeX, PAD_UP, 0.0048], 20, [0, 0, Math.PI / 2]);
      const px = eyeX + s * 0.009;
      rod(g, steel, 0.0028, v(padAt.x, PAD_UP, 0.0045), v(px + s * 0.008, PAD_UP, 0.0045), 10);
      rod(g, bright, 0.0072, v(eyeX - s * 0.0085, PAD_UP, 0.0045), v(eyeX - s * 0.0125, PAD_UP, 0.0045), 16, 0.0045);
      rod(g, bright, 0.0072, v(px, PAD_UP, 0.0045), v(px + s * 0.0035, PAD_UP, 0.0045), 16, 0.0055);
      rod(g, steel, 0.0046, v(px + s * 0.0035, PAD_UP, 0.0045), v(px + s * 0.0078, PAD_UP, 0.0045), 6);
      // The end of the arm: a hook on one side for the wire's ball end, the wire's clamp bolt on the other.
      const tip = v(X(s * tx), ty, 0.0048);
      if (canti || s < 0) {
        put(g, new THREE.CylinderGeometry(0.0052, 0.0052, 0.003, 16), bright, [tip.x, tip.y, 0.0108], [Math.PI / 2, 0, 0]);
        put(g, new THREE.CylinderGeometry(hook ? 0.0024 : 0.0038, hook ? 0.0024 : 0.0038, 0.0035, hook ? 10 : 6), hook ? dark : steel, [tip.x, tip.y, 0.0136], [Math.PI / 2, 0, 0]);
      }
      if (canti) rod(g, wire, 0.0013, tip.clone().setZ(0.0048), yokeAt ?? v(0, wide ? 0.11 : 0.12, 0), 5);
      else if (s > 0 && paul.collar) box(g, bright, [0.026, 0.0105, 0.0125], [X(0.043), h, 0.0048]);        // Motolite's link, polished, on the arm's face
      else if (s > 0) put(g, new THREE.CylinderGeometry(0.0062, 0.0062, 0.013, 16), bright, [tip.x, tip.y, 0.006], [Math.PI / 2, 0, 0]);   // the round pin the noodle hooks into
    } else if (canti) {
      const tip = wide ? v(X(s * 0.1), 0.05, 0) : v(X(s * 0.074), 0.082, 0), eye = v(eyeX, 0.03, 0);
      // Spring housing: a big round cup on the boss, its fixing bolt in front.
      put(g, new THREE.CylinderGeometry(0.0105, 0.0105, 0.014, 14), c, [boss.x, boss.y, 0.003], [Math.PI / 2, 0, 0]);
      put(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.004, 6), steel, [boss.x, boss.y, 0.012], [Math.PI / 2, 0, 0]);
      const out = [[boss.x - s * 0.006, -0.008], [boss.x + s * 0.016, -0.002], [tip.x + s * 0.007, tip.y - 0.004], [tip.x - s * 0.002, tip.y + 0.006], [eye.x - s * 0.006, eye.y + 0.008], [eye.x - s * 0.007, eye.y - 0.006]];
      const tri = [[boss.x + s * 0.008, 0.008], [tip.x - s * 0.003, tip.y - 0.01], [eye.x + s * 0.002, eye.y + 0.006]];
      if (own?.canti) own.canti({ g, M, part, c, s, boss, tip, eye });
      else plateXY(g, c, out, 0.004, 0.006, part.drilled ? [0.3, 0.5, 0.7].map(t => ring(boss.x + (tip.x - boss.x) * t + s * 0.002, tip.y * t + 0.001, 0.0042)) : NOWINDOW[pid(part)] || wide ? [] : [shrink(tri, 0.72)]);
      put(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.012, 10), steel, [eye.x, eye.y, 0.004], [0, 0, Math.PI / 2]);   // the pad eye bolt
      put(g, new THREE.CylinderGeometry(0.0052, 0.0052, 0.0125, 10), steel, [tip.x - s * 0.001, tip.y - 0.0015, 0.004], [Math.PI / 2, 0, 0]);   // the anchor through the arm's end
      ball(g, steel, 0.0036, [tip.x, tip.y, tip.z]);                                                                     // straddle wire's end
      rod(g, wire, 0.0015, tip, yokeAt ?? v(0, wide ? 0.11 : 0.12, 0), 4);   // straddle wire across to the yoke
    } else {
      // Spring cup (a black cover over the spring) and the fixing bolt.
      put(g, new THREE.CylinderGeometry(0.0105, 0.0105, 0.012, 14), dark, [boss.x, boss.y, 0.004], [Math.PI / 2, 0, 0]);
      put(g, new THREE.CylinderGeometry(0.005, 0.005, 0.004, 6), steel, [boss.x, boss.y, 0.012], [Math.PI / 2, 0, 0]);
      const top = h + 0.006;
      const arm = [[boss.x - s * 0.007, -0.01], [boss.x + s * 0.013, -0.006], [X(s * 0.059), 0.04], [X(s * 0.054), top], [X(s * 0.041), top], [X(s * 0.041), 0.05], [X(s * 0.037), 0.014]];
      if (own?.vee) own.vee({ g, M, part, c, s, X, top }); else plateXY(g, c, arm, 0.004, 0.008);
      if (PARALLEL[pid(part)]) for (const z of [-0.012, 0.012])                                                         // the parallel link
        bar(g, bright, 0.006, 0.003, v(X(s * 0.05), 0.016, z + 0.004), v(X(s * 0.044), 0.036, z + 0.004), v(0, 0, 1));
      put(g, new THREE.CylinderGeometry(0.0062, 0.0062, 0.0095, 12), c, [eyeX + s * 0.004, PAD_UP, 0.004], [0, 0, Math.PI / 2]);        // the pad's eye through the arm, its nut outside
      put(g, new THREE.CylinderGeometry(0.0046, 0.0046, 0.005, 6), steel, [eyeX + s * 0.0105, PAD_UP, 0.004], [0, 0, Math.PI / 2]);
      if (s < 0) {                                                                                                    // cable clamp
        put(g, new THREE.CylinderGeometry(0.0045, 0.0045, 0.012, 6), steel, [X(s * 0.048), h, 0.006], [Math.PI / 2, 0, 0]);
        put(g, new THREE.CylinderGeometry(0.006, 0.006, 0.002, 10), bright, [X(s * 0.048), h, 0.0105], [Math.PI / 2, 0, 0]);
      } else box(g, bright, [0.012, 0.008, 0.012], [X(0.046), h + 0.002, 0.004]);                                   // the noodle's hook
    }
  }
  const o = bossX - 0.045, L = x => x + o, R = x => x - o;   // the left arm's and the right arm's sideways moves
  if (canti) {
    const y = yokeAt ?? v(0, wide ? 0.11 : 0.12, 0);
    // The straddle yoke: a pressed plate with the wire over its lip and the cable pinched under a round-headed bolt.
    plateXY(g, steel, [[-0.0105, -0.004], [-0.0085, -0.0066], [0.0085, -0.0066], [0.0105, -0.004], [0.005, 0.0078], [-0.005, 0.0078]].map(([a, b]) => [y.x + a, y.y + b]), y.z - 0.002, 0.0032);
    put(g, new THREE.CylinderGeometry(0.0044, 0.0048, 0.0034, FINE ? 16 : 6), own?.gold ? M(own.gold) : bright, [y.x, y.y + 0.0012, y.z + 0.003], [Math.PI / 2, 0, 0]);
    put(g, new THREE.CylinderGeometry(0.002, 0.002, 0.0006, 6), dark, [y.x, y.y + 0.0012, y.z + 0.0048], [Math.PI / 2, 0, 0]);
    if (cable) rod(g, wire, 0.0018, y, y.clone().add(v(0, 0.07, 0)), 4);
    if (cap != null) wireTail(g, wire, M(cap), [y.clone().add(v(0.002, -0.004, 0.001)), y.clone().add(v(0.002, -0.008, 0.006)), y.clone().add(v(0.002, -0.009, 0.012))]);   // the tail out of the yoke, cut short and turned clear of the tyre
  } else {
    const noodle = new THREE.CatmullRomCurve3([[0.05, cable ? 0.05 : 0.035], [0.05, 0.026], [0.0488, 0.014], [0.0445, 0.005], [0.036, 0.0005], [0.032, 0]].map(([x, y]) => v(L(x), h + y, 0)));
    put(g, new THREE.TubeGeometry(noodle, FINE ? 18 : 7, 0.0033, FINE ? 9 : 5), steel);      // the noodle, down and bending in
    const boot = Math.min(0.018, L(0.034) - R(-0.045) - 0.02);
    rod(g, dark, 0.005, v(L(0.034), h, 0), v(L(0.034) - boot, h, 0), 6);                     // its rubber boot
    for (let k = 0; k < 4; k++) rod(g, dark, 0.0058, v(L(0.032) - k * boot / 4, h, 0), v(L(0.030) - k * boot / 4, h, 0), 8);   // the boot's ribs
    rod(g, wire, 0.0015, v(L(0.034) - boot, h, 0), v(R(-0.045), h, 0), 4);
    // Through the clamp under its bolt and out the far side, the tail curling down beside the arm.
    if (cap != null) wireTail(g, wire, M(cap), [v(R(-0.045), h, 0), v(R(-0.054), h - 0.001, 0.001), v(R(-0.061), h - 0.008, 0.003), v(R(-0.063), h - 0.018, 0.004)]);
  }
  return bake(g);
}

// A centerpull (Weinmann's 999): a bridge bolted through the crown carries both arms on pivots over the tyre's shoulders. Each arm runs down
// outside the tyre to its pad and up and out to the straddle wire, which pulls both up together. Shapes from memory of the real one.
export const CENTER_YOKE = 0.142, CENTER_TIP = 0.112;
function centerpull(g, part, { c, dark, steel, wire, bright, M }, { face, cable, yoke, stand, cap, top }) {
  const hub = top + 0.016, px = 0.029;                                   // the bridge's height, and its pivots
  rod(g, steel, 0.0035, v(0, hub, -0.02 - stand), v(0, hub, 0.012), 8);
  plateXY(g, c, [[-px - 0.008, hub - 0.005], [-px - 0.004, hub + 0.008], [-0.008, hub + 0.012], [0.008, hub + 0.012], [px + 0.004, hub + 0.008], [px + 0.008, hub - 0.005], [px - 0.004, hub - 0.007], [0, hub - 0.003], [-px + 0.004, hub - 0.007]], -0.004, 0.006);
  put(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.005, 6), bright, [0, hub, 0.004], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    const pad = v(s * (face + 0.0035), PAD_UP, 0), eye = s * (face + 0.0135), tip = v(s * 0.05, CENTER_TIP, 0.004), P = s * px;
    const line = [[eye, PAD_UP - 0.007, 0.0062], [eye + s * 0.002, PAD_UP + 0.01, 0.0058], [s * Math.max(Math.abs(eye) - 0.001, px + 0.006), (PAD_UP + hub) / 2 + 0.004, 0.0062], [P, hub, 0.0078], [s * 0.04, hub + 0.02, 0.0062], [tip.x, tip.y, 0.0046]];
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(strap(line, FINE ? 10 : 5).map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.0055, bevelEnabled: false });
    geo.translate(0, 0, s > 0 ? 0.0002 : 0.0006); put(g, geo, c);
    put(g, new THREE.CylinderGeometry(0.005, 0.005, 0.004, 12), bright, [P, hub, 0.0078], [Math.PI / 2, 0, 0]);       // the pivot
    const rub = [-1, -0.93, -0.45, 0, 0.45, 0.93, 1].map((t, i) => [v(pad.x, PAD_UP - 1.8 * (t * 0.02) ** 2, 0.003 + t * 0.02), 0.0074 * (i % 6 ? 1 : 0.72), 0.0112 * (i % 6 ? 1 : 0.72)]);
    loft(g, M(0x8a3226), rub, v(1, 0, 0), 4.5, 12);                                                                 // red rubber in an open holder
    loft(g, c, rub.map(([p, w, h]) => [p.clone().add(v(s * 0.0042, 0, 0)), w * 0.5, h * 1.08]), v(1, 0, 0), 4, 12);
    rod(g, steel, 0.0026, pad, v(eye + s * 0.007, PAD_UP, 0.003), 6);
    put(g, new THREE.CylinderGeometry(0.005, 0.005, 0.004, 6), steel, [eye + s * 0.0045, PAD_UP, 0.003], [0, 0, Math.PI / 2]);
    ball(g, steel, 0.0034, [tip.x, tip.y, tip.z + 0.002]);
    rod(g, wire, 0.0013, tip, yoke, 4);
  }
  box(g, bright, [0.016, 0.011, 0.006], [yoke.x, yoke.y, yoke.z]);
  if (cable) rod(g, wire, 0.0018, yoke, yoke.clone().add(v(0, 0.06, 0)), 4);
  if (cap != null) wireTail(g, wire, M(cap), [yoke.clone().add(v(0.002, -0.004, 0.001)), yoke.clone().add(v(0.002, -0.008, 0.006)), yoke.clone().add(v(0.002, -0.009, 0.012))]);
  return g;
}

// ---- saddle ----
// The saddle's top view, nose at +z.
function outline(w, n = 1) {                      // n: how broad the nose is, beside the usual
  const s = new THREE.Shape(), right = [[0.022 * n, 0.13], [0.026 * n, 0.08], [0.034 * n, 0.02], [w * 0.36, -0.03], [w * 0.48, -0.075], [w * 0.46, -0.105], [w * 0.25, -0.123]];
  s.moveTo(0, 0.148);
  s.splineThru([...right.map(([x, y]) => new THREE.Vector2(x, y)), new THREE.Vector2(0, -0.127)]);
  s.splineThru([...right.reverse().map(([x, y]) => new THREE.Vector2(-x, y)), new THREE.Vector2(0, 0.148)]);
  return s;
}

// Origin at the top of the saddle, where the rider sits; nose towards +z.
export function saddle(part, M) {
  const g = new THREE.Group(), w = part.w ?? 0.15, touch = saddleLook(part), look = touch ?? part.look ?? SADDLE[pid(part)] ?? { shape: 'padded', kick: 0.2 };
  const top = M(part.color ?? BLACK), steel = M(STEEL), frame = M(look.shape === 'cambium' ? SILVER : 0x2a2a2e);
  const sh = outline(w, look.nose);
  if (look.slot) {
    const slot = new THREE.Path();
    slot.absarc(0, 0.07, 0.007, 0, Math.PI, false);
    slot.absarc(0, -0.075, 0.007, Math.PI, Math.PI * 2, false);
    slot.closePath();
    sh.holes.push(slot);
  }
  const leather = look.shape !== 'padded', kick = look.kick ?? 0, deep = look.deep ?? 1, scoop = look.scoop ?? 0;
  // A channel pressed down the middle of a padded one: `relief` metres deep, from the tail to where the nose starts.
  const dent = (x, z) => look.relief ? look.relief * Math.exp(-((x / 0.0085) ** 2)) * Math.min(1, Math.max(0, (z + 0.127) / 0.03)) * Math.min(1, Math.max(0, (0.095 - z) / 0.05)) : 0;
  // A leather top is one hide stretched from the cantle plate to the nose: a shallow sag along the middle, the back a little proud, and
  // sides that turn down in one curve into a skirt, deepest beside the thighs (Brooks' B17 side on). Lofted from the outline: at each
  // place along it, a section from one skirt's hem over the top to the other's, with the hide's own thickness.
  const hide = sh.getSpacedPoints(120), wide = z => {   // half the hide's width at z
    let m = 0.004;
    for (let i = 1; i < hide.length; i++) { const p = hide[i - 1], q = hide[i]; if ((p.y - z) * (q.y - z) <= 0 && p.y !== q.y) m = Math.max(m, p.x + (q.x - p.x) * (z - p.y) / (q.y - p.y)); }
    return m;
  };
  const sag = z => leather ? stretch(z) : (z < -0.03 ? (0.03 + z) ** 2 * kick * 9.5 : 0) - (z > 0.05 ? (z - 0.05) ** 2 * 0.95 : 0) - scoop * Math.max(0, 1 - ((z - 0.01) / 0.095) ** 2) ** 2;      // a padded one's tail kicks up and its nose dips
  const stretch = z => { const t = (z + 0.127) / 0.275; return -0.009 * Math.sin(Math.PI * Math.min(1, t * 1.05)) - 0.012 * Math.max(0, t - 0.86) / 0.14; };
  const hem = z => { if (!leather) return (look.thin ? 0.019 : 0.0235) * deep - 0.004 * Math.max(0, z) / 0.14; const t = (z + 0.127) / 0.275; const full = 0.018 + 0.018 * deep * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.12) / 0.86))) ** 0.8;
    return look.cut ? full - look.cut * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.3) / 0.56)))) ** 1.4 : full; };     // cut: how much of the skirt is trimmed away by the thighs (m)
  // How high the hide is at a point, for the rivets that sit on it.
  const onHide = (x, z) => sag(z) - (1 - Math.cos(Math.asin(Math.min(0.98, Math.abs(x) / wide(z))))) * Math.min(0.011, wide(z) * 0.45);
  {
    const NZ = FINE || leather ? 22 : 12, NU = FINE && look.relief ? 26 : FINE || leather ? 16 : 10, tuck = leather ? 0.1 : 0.17, puff = leather ? 0.45 : 0.6, crown = leather ? 0.011 : 0.0135, ring = 2 * (NU + 1), pos = [], idx = [];
    for (let i = 0; i <= NZ; i++) {
      const e = 0.5 - 0.5 * Math.cos(Math.PI * i / NZ), z = -0.1265 + 0.274 * e, w2 = i === 0 ? w * 0.2 : i === NZ ? 0.006 : wide(z), h0 = hem(z);
      const near = Math.min(1, Math.max(0, 1 - Math.min(z + 0.1265, 0.1475 - z) / 0.016)), roll = leather ? 0 : 1 - Math.sqrt(1 - near * near);     // a padded one's foam rolls over at the tail and nose, down to the shell
      const y0 = sag(z) - roll * h0 * 0.5, h = leather ? h0 * (i === 0 || i === NZ ? 0.75 : 1) : h0 * (1 - roll * 0.8);
      for (const inner of [0, 1]) for (let j = 0; j <= NU; j++) {
        const u = (j / NU * 2 - 1) * (inner ? -1 : 1), a = Math.abs(u), over = Math.min(1, a / 0.62), down = Math.max(0, (a - 0.62) / 0.38);   // over the top, then down the skirt
        const bend = Math.sin(over * Math.PI / 2), x = w2 * (bend - tuck * down * down), y = y0 - (1 - Math.cos(over * Math.PI / 2)) * Math.min(crown, w2 * puff) - down * h * (leather ? 1 : 0.62) - dent(x, z);
        pos.push(Math.sign(u) * Math.max(0, x - inner * 0.0035), y - inner * 0.0035 * (1 - down), z);
      }
    }
    for (let i = 0; i < NZ; i++) for (let j = 0; j < ring; j++) { const a = i * ring + j, b = i * ring + (j + 1) % ring; idx.push(a, a + ring, b, b, a + ring, b + ring); }
    for (const [i, turn] of [[0, 0], [NZ, 1]]) for (let j = 0; j < NU; j++) {          // the ends, between the hide's two faces
      const a = i * ring + j, b = a + 1, c = i * ring + ring - 1 - j, d = c - 1;
      idx.push(...(turn ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
    }
    const top3 = new THREE.BufferGeometry();
    top3.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top3.setIndex(idx); top3.computeVertexNormals();
    put(g, top3, top);
    // The cover's two seams, where the top panel meets the sides.
    if (!leather && FINE) for (const e of [-1, 1]) {
      const q = Array.from({ length: 17 }, (_, i) => { const z = -0.112 + i / 16 * 0.236, w2 = wide(z); return v(e * w2 * 0.93, sag(z) - (1 - Math.cos(Math.asin(0.93))) * Math.min(crown, w2 * puff) + 0.0003, z); });
      put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 32, 0.0007, 4), M(0x3d3d41));
    }
  }
  const lift = z => sag(z);
  houseOf(part)?.saddle?.(g, { M, part, onHide, wide });
  if (look.laced && FINE) for (let i = 0; i < 5; i++) {          // the skirts drawn in under the frame with a cord
    const z = -0.03 + i * 0.022, side = (e, q) => v(e * wide(q) * 0.9, sag(q) - Math.min(0.011, wide(q) * 0.45) - hem(q) + 0.004, q);
    put(g, new THREE.TubeGeometry(new THREE.LineCurve3(side(-1, z), side(1, z + 0.011)), 1, 0.0011, 5), M(look.laced)); for (const [e, q] of [[-1, z], [1, z + 0.011]]) ball(g, M(COPPER), 0.0022, side(e * 1.105, q).toArray(), 6);
  }
  if (touch) touchSaddle(g, touch, { M, part, wide, skin: (x, z) => {                // the cover as lofted above, rolled ends and all
    const near = leather ? 0 : Math.min(1, Math.max(0, 1 - Math.min(z + 0.1265, 0.1475 - z) / 0.016)), w2 = wide(z);
    return sag(z) - (1 - Math.sqrt(1 - near * near)) * hem(z) * 0.5 - (1 - Math.sqrt(1 - Math.min(0.98, Math.abs(x) / w2) ** 2)) * Math.min(leather ? 0.011 : 0.0135, w2 * (leather ? 0.45 : 0.6)) - dent(x, z);
  } });
  if (!leather) {                          // the nylon shell under the cover, showing as a dark lip round the edge
    const shell = new THREE.ExtrudeGeometry(outline(w * 0.96, look.nose), { depth: 0.003, bevelEnabled: false, curveSegments: 6 });
    shell.rotateX(Math.PI / 2);
    shell.scale(1, 1, 0.97);
    const q = shell.attributes.position;
    for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) - (look.thin ? 0.0225 : 0.0265) - (deep - 1) * 0.013 + lift(q.getZ(i)));
    put(g, shell, M(0x2a2a2e));
    if (!touch && (look.kick ?? 0) >= 0.3) for (const x of [-1, 1]) {   // WTB's scuff patches on the rear corners
      const z = -0.095, o = box(g, M(0x4a4c50), [0.004, 0.011, 0.026], [x * (wide(z) - 0.0015), -0.016 + lift(z), z]);
      o.rotation.set(0.25, -x * 0.45, x * 0.12);
    }
  }
  // rails, from under the nose back to the cantle
  for (const x of [-1, 1]) {
    const tail = leather ? -0.022 : lift(-0.1) - 0.024, nose = leather ? -0.028 : lift(0.115) - 0.024;
    const line = new THREE.CatmullRomCurve3([v(x * 0.009, nose, 0.118), v(x * 0.012, nose - 0.004, 0.1), v(x * 0.02, -0.037, 0.055), v(x * 0.0235, -0.038, 0.025), v(x * 0.0245, -0.038, -0.045), v(x * 0.03, -0.036, -0.068), v(x * w * 0.28, tail - 0.002, -0.096), v(x * w * 0.29, tail + 0.004, -0.108)], false, 'centripetal');
    put(g, new THREE.TubeGeometry(line, FINE ? 36 : 10, 0.0035, many(8) > 8 ? 12 : 6), steel);
    if (!leather) box(g, M(0x2a2a2e), [0.014, 0.01, 0.018], [x * w * 0.285, tail + 0.001, -0.103], [0.25, 0, 0]);     // the socket moulded in the shell
  }
  if (!leather) box(g, M(0x2a2a2e), [0.03, 0.009, 0.02], [0, lift(0.115) - 0.024, 0.114]);                         // and the nose's
  if (leather) {
    const plate = M(look.rivets === 'copper' ? COPPER : look.rivets ? 0xd8dbe0 : 0x2a2a2e);
    box(g, plate, [w * 0.44, 0.01, 0.003], [0, sag(-0.124) - 0.013, -0.128]);              // cantle plate, where the maker's name is stamped
    box(g, frame, [w * 0.5, 0.004, 0.012], [0, -0.022, -0.115]);               // the frame's back bridge under it
    put(g, new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6), steel, [0, -0.026, 0.12], [Math.PI / 2, 0, 0]);   // nose tension bolt
    if (look.rivets) {
      const flat = look.rivets === 'flat', rm = M(flat || look.rivets === 'steel' ? 0xd8dbe0 : COPPER), r = flat ? 0.0062 : look.rivets === 'big' ? 0.0055 : 0.0032;
      for (let k = -2; k <= 2; k++) { const x = k * w * 0.14, z = -0.117 + k * k * 0.0022; const o = ball(g, rm, r, [x, onHide(x, z) + 0.0005, z], FINE ? 12 : 6); if (flat) o.scale.y *= 0.3; };
      for (const x of [-1, 1]) ball(g, rm, flat ? 0.0036 : r, [x * 0.009, onHide(0.009, 0.138), 0.138], 6);
      if (look.rivets === 'big') for (const x of [-1, 1]) ball(g, rm, r, [x * w * 0.4, onHide(w * 0.4, -0.07), -0.07], 6);
    }
    if (look.springs) for (const x of [-1, 1]) {                                 // coil springs at the back
      for (let k = 0; k < 5; k++) put(g, new THREE.TorusGeometry(0.011, 0.0022, 4, 10), steel, [x * w * 0.3, -0.03 - k * 0.0065, -0.095], [Math.PI / 2, 0, 0]);
      rod(g, steel, 0.003, v(x * w * 0.3, -0.06, -0.095), v(x * 0.02, -0.045, 0.02), 6);
    }
  } else box(g, M(0x2a2a2e), [w * 0.5, 0.008, 0.012], [0, -0.022 + lift(-0.11), -0.11]);         // the shell's tail
  return bake(g);
}

// ---- wheels ----
// One hub: shell and flanges, axis along x. The rear hub carries a freehub body on its drive side.
// Both have a quick-release lever on the left.
// The seatpost's head, in the saddle's frame (rails at y -0.038): after the Deore XT SP-M730 and its kin,
// the post flares into a laid-back forged head, a cradle under the rails, a plate over them, and one
// bolt up through the cradle from underneath. `dir` is the post's axis, pointing up; `tilt` (radians,
// positive nose up) turns the cradle, plate and bolt with the saddle about the rails' clamp.
export function seatpostHead(M, dir = UP, tilt = 0) {
  const root = new THREE.Group(), alloy = M(SILVER), steel = M(STEEL);
  const pivot = new THREE.Group(), clampAt = v(0, -0.038, -0.006);
  pivot.position.copy(clampAt); pivot.rotation.x = -tilt; root.add(pivot);
  const g = new THREE.Group(); g.position.copy(clampAt).negate(); pivot.add(g);
  const neck = root;
  const base = dir.clone().multiplyScalar(-0.062 / dir.y), neckTop = v(0, -0.041, -0.004);   // where the post ends, down its own line, not straight under the saddle: the head sat 2 cm behind it
  rod(neck, alloy, 0.0136, base.clone().addScaledVector(dir, -0.004), base, 16);
  rod(neck, alloy, 0.0136, base, neckTop, 16, 0.0175);                                // the head flares out of the post
  const cr = new THREE.Shape();                                                         // the cradle, seen from the side
  cr.moveTo(-0.034, -0.0045); cr.quadraticCurveTo(-0.03, -0.01, -0.016, -0.011); cr.lineTo(0.014, -0.011);
  cr.quadraticCurveTo(0.024, -0.009, 0.026, -0.0045); cr.closePath();
  const cg = new THREE.ExtrudeGeometry(cr, { depth: 0.036, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 2 });
  cg.translate(0, 0, -0.018); cg.rotateY(-Math.PI / 2); cg.translate(0, -0.0375, -0.004);
  put(g, cg, alloy);
  const pg = new THREE.BoxGeometry(0.056, 0.003, 0.04);                                // the top plate over the rails
  put(g, pg, alloy, [0, -0.0325, -0.006]);
  for (const x of [-1, 1]) box(g, alloy, [0.008, 0.007, 0.034], [x * 0.0255, -0.037, -0.006]);   // the plate's lips round the rails
  rod(g, steel, 0.0026, v(0, -0.0525, -0.027), v(0, -0.04, -0.027), 8);              // the clamp bolt, up from under the cradle's tail
  rod(g, steel, 0.0048, v(0, -0.0545, -0.027), v(0, -0.0505, -0.027), 6);               // its hex head
  return bake(root);
}

const drumOf = part => 0.021 + 0.0016 * Math.min(14, part.gears?.length ?? 1);   // m: how fat the drum of a hub gear is (a guess: 2 in across for three speeds, 3½ for fourteen)
export const flangeOf = (part, rear) => part.flange ?? (rear && (part.gears || part.coaster) ? drumOf(part) + 0.007 : FLANGE[pid(part)] ?? 0.0275);
export function hub(part, M, { rear = false, flangeX = 0.026, half = null, rotorX = ROTOR_X, holes = part.holes?.[part.holes.length - 1] ?? 28 } = {}) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), steel = M(STEEL), fr = part.flange ?? (rear && (part.gears || part.coaster) ? flangeOf(part, true) : FLANGE[pid(part)] ?? 0.027), own = houseOf(part);
  // The shell turned between the flanges, each flange a flat plate with its edge taken off, the bearing seat outside it.
  const prof = SHELL[part.shell ?? HUBLOOK[pid(part)] ?? 'cup'].map(([t, r]) => [t * flangeX, Math.min(r / 1000, fr * 0.66)]);
  if (own?.hub) own.hub(g, { M, part, c, flangeX, fr });
  else if (part.gears || part.coaster) {        // a hub with a gearbox or a brake in it: a drum as fat as what it holds, stepped down at the flanges, an oil cap on it
    const R = rear ? drumOf(part) : 0.0135, X = flangeX;
    turned(g, c, [[-X, R * 0.8], [-X * 0.86, R * 0.97], [-X * 0.8, R], [-X * 0.1, R], [-X * 0.06, R * 1.035], [X * 0.06, R * 1.035], [X * 0.1, R], [X * 0.8, R], [X * 0.86, R * 0.97], [X, R * 0.8]], [0, 0, 0], 28);
    if (rear) rod(g, steel, 0.0035, v(X * 0.45, R - 0.001, 0), v(X * 0.45, R + 0.0026, 0), 8);
  }
  else put(g, new THREE.LatheGeometry([...prof.slice(1).reverse().map(([x, r]) => new THREE.Vector2(r, -x)), ...prof.map(([x, r]) => new THREE.Vector2(r, x))], many(18)), c, [0, 0, 0], [0, 0, -Math.PI / 2]);
  for (const x of [-flangeX, flangeX]) { if (!own?.hub) { discX(g, c, fr, 0.0026, x, 0, 0, 24); discX(g, c, fr - 0.0009, 0.004, x, 0, 0, 24); } discX(g, c, 0.0135, 0.0075, x, 0, 0, 14); }
  for (const x of [-flangeX, flangeX]) for (let k = 0; k < holes / 2; k++) {   // spoke holes show as dark dots round the flange
    const a = k / (holes / 2) * Math.PI * 2;
    discX(g, M(0x3a3a3e), 0.0016, 0.0045, x, Math.cos(a) * fr * 0.8, Math.sin(a) * fr * 0.8, 6);
  }
  if (half) {                                    // on a bike: the axle runs out to the dropouts, a locknut and cone inside each
    discX(g, steel, 0.0055, half * 2, 0, 0, 0, 10);
    for (const s of [-1, 1]) if (s > 0 || !rear) { discX(g, steel, 0.0085, 0.005, s * (half - 0.0055), 0, 0, 6); rod(g, c, 0.0125, v(s * flangeX, 0, 0), v(s * Math.min(half - 0.008, flangeX + 0.014), 0, 0), 12, 0.0095); }
    if (rear) discX(g, steel, 0.0085, 0.004, -half + 0.005, 0, 0, 6);
  } else {
    discX(g, steel, 0.007, 0.02, flangeX + 0.017, 0, 0, 8);                // locknut and axle end, left
    discX(g, steel, 0.007, 0.012, -flangeX - 0.012, 0, 0, 8);
  }
  if (rear && part.body?.includes('hubgear')) {  // no freehub: a short driver the one sprocket sits on
    discX(g, steel, 0.0175, 0.016, -flangeX - 0.008, 0, 0, 16);
  } else if (rear) {                             // freehub body (the cassette sits on it), splined, with a seal at its foot
    const fh = M(0x3a3a3e);
    discX(g, fh, 0.0165, 0.036, -flangeX - 0.018, 0, 0, 12);
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + 0.2; box(g, fh, [0.034, 0.0022, 0.003], [-flangeX - 0.019, Math.cos(a) * 0.0172, Math.sin(a) * 0.0172], [a, 0, 0]); }
    discX(g, M(RUBBER), 0.0185, 0.003, -flangeX - 0.0015, 0, 0, 14);
  }
  if (part.disc === '6-bolt') {                 // the rotor mount: a six-lobed boss on the left
    discX(g, c, 0.017, 0.005, rotorX - 0.003, 0, 0, 12);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; discX(g, c, 0.006, 0.005, rotorX - 0.003, Math.cos(a) * 0.022, Math.sin(a) * 0.022, 8); }
  } else if (part.disc === 'centerlock') discX(g, M(0x3a3a3e), 0.0175, 0.009, rotorX - 0.004, 0, 0, 20);   // splined centre lock
  if (part.disc && rotorX > flangeX + 0.01) rod(g, c, 0.0155, v(flangeX, 0, 0), v(rotorX - 0.004, 0, 0), 12);   // the shell out to the rotor
  if (half) return bake(g);
  // quick release: a cam lever on the left, a nut on the right (on a bike the skewer is its own slot)
  const qx = flangeX + 0.03;
  discX(g, steel, 0.009, 0.008, qx, 0, 0, 10);
  bar(g, steel, 0.012, 0.005, v(qx + 0.003, 0, 0), v(qx + 0.008, 0.012, -0.06), v(1, 0, 0));
  discX(g, steel, 0.008, 0.008, -flangeX - (rear && !part.body?.includes('hubgear') ? 0.045 : 0.022), 0, 0, 8);
  return bake(g);
}

// ---- frames ----
// How a frame is joined and painted, where its catalogue entry doesn't say. joins: 'lugs' (sleeves with
// pointed tips round each joint; Bridgestone, Rivendell, Miyata and other Japanese lugged frames, and Trek's
// bonded aluminium 8000 with bare alloy lugs), 'fillet' (smooth brass fillets: Ritchey, Breezer), 'smooth'
// (welds sanded smooth: Klein), else 'tig' (a weld bead round each joint). scheme: 'fade' (into second, by
// height), 'panels' (head tube and a seat-tube band in second: Rivendell's cream), 'splatter' (flecks of second), 'crackle' (fine jagged
// cracks of second all over).
// dropout: 'forged' (vertical, with a hanger; most frames before 2000) or 'plate' (flat plates, later frames).
// Joins and schemes for the 1980s-90s frames are from photos looked at on 2026-12-17 (Bridgestone MB-1/MB-3/MB-4
// lugs and white head-tube panels) and from memory; treat them as looks, not history.
const ATLANTIS = { joins: 'lugs', scheme: 'panels', second: 0xeee4c8, windows: true, band: [0.51, 0.74], words: ['Atlantis'], serif: 0x3a2f24 };
const FRAMELOOK = {
  'iced-out-bust-down': { joins: 'lugs' },   // gold lugs (bikeMesh.js)
  'bridgestone-mb1-93': { joins: 'lugs' }, 'bridgestone-mb0-91': { joins: 'lugs' }, 'bridgestone-mb2-91': { joins: 'lugs' },
  'bridgestone-mb3-92': { joins: 'lugs' }, 'bridgestone-xo1-92': { joins: 'lugs' },
  'miyata-ridge-runner-87': { joins: 'lugs' }, 'ross-mt-hood-85': { joins: 'lugs' }, 'diamondback-ascent-87': { joins: 'lugs' },
  'trek-8000-93': { joins: 'lugs', lug: 0xc4c8cf },
  // The Atlantis, from Rivendell's own photos of a 53: cream head tube and seat-tube band, lugs with cream windows, a crown with a cream top and
  // three cream dots each side, and its name in big outlined serif letters. The older 26" one wears the same.
  'rivendell-atlantis': ATLANTIS, 'rivendell-atlantis-650b': ATLANTIS, 'rivendell-sam-hillborne': { joins: 'lugs', scheme: 'panels', second: 0xeee4c8 },
  'rivendell-appaloosa': { scheme: 'panels', second: 0xeee4c8 }, 'rivendell-clem-smith-jr': { scheme: 'panels', second: 0xeee4c8 },
  // The two hillibikes, from photos of each side on (Finn's of a dark orange Gus, 2026-12-21; Bikepacking.com's of a dark gold Susie W.
  // Longbolts): swoop is how far up the seat tube the swooped top tube meets it. The Gus is mostly fillet-brazed, with a seat lug and cream lines
  // painted round the lugs, crown and head tube (Bikerumor's review). Each wears only its own name, small and cream, on the down tube.
  'rivendell-gus-boots-willsen': { joins: 'fillet', seatLug: true, swoop: 0.71, line: 0xeee4c8, words: ['GUS BOOTS-WILLSEN'] },
  'rivendell-wolbis-slugstone': { joins: 'lugs', swoop: 0.79, words: ['SUSIE W. LONGBOLTS', 'WOLBIS SLUGSTONE'], scheme: 'panels', second: 0xeee4c8 },   // bubble lugs, cream head tube
  'ritchey-p23-91': { joins: 'fillet', scheme: 'fade', second: 0xf0c020 }, 'ritchey-outback-89': { joins: 'fillet' },
  'breezer-series-1-77': { joins: 'fillet' }, 'breezer-lightning-91': { joins: 'fillet' },
  'klein-attitude-91': { joins: 'smooth', scheme: 'fade', second: 0x3a2a8a }, 'klein-adroit-95': { joins: 'smooth', scheme: 'fade', second: 0x1f6f9a },
  'fat-chance-yo-eddy-91': { scheme: 'fade', second: 0x2f9a4a }, 'ibis-mojo-93': { scheme: 'fade', second: 0x2a2a6a },
  'rocky-mountain-blizzard-92': { scheme: 'splatter', second: 0xf2f2f2 }, 'kona-explosif-93': { scheme: 'splatter', second: 0xe8e0c0 },
  'gary-fisher-hoo-koo-e-koo-92': { scheme: 'fade', second: 0x1a1a1e },
  // The Crumbworks Chunk, from the photos in Bikepacking.com's review (2024-11): raw fillet-brazed steel, the brass showing as
  // a bright edge round each fillet; a step-through top tube that swoops down from the head tube and levels off to meet the seat tube
  // 60% of the way up, running on past it in the same line as a pair of thin stays that turn down into the seat stays a third of the
  // way up from the dropouts (measured off side-on photos of three, 2026-12-22); slim tubes; CHUNK small in gold up by the head tube; an
  // arched seat-stay bridge; a fork whose blades, their tops capped off beside a plain crown, sweep forward in one curve; a brass head badge; flat-mount calipers, the rear
  // on the chain stay; bosses: two sets on the down tube, one under the top tube, three on each fork blade.
  'omnium-cargo': { drop: 0.09 }, 'omnium-mini-max': { drop: 0.09 },   // drop: how far down its tall head tube the top tube meets it (m)
  'crumbworks-chunk': { joins: 'fillet', edge: 0xc9a24a, step: 0.6, lowStays: 0.33, slim: 0.88, words: ['CHUNK'], wordsAt: 0.77, ink: 0xd9ab3e, arch: true, sweptFork: true, badge: 0xc9a24a,
    caliper: 'chainstay', bosses: { down: 2, top: 1, fork: 3 } },
  // The Stridsland Beachcomber, from C&L Cycle's photos of a black one with its yellow fork: straight blades set forward at the crown, bare steel dropouts,
  // the top tube joining well below the top of the head tube, STRIDSLAND low on the down tube and no other name, and bosses nearly everywhere.
  'stridsland-beachcomber': { straightFork: true, drop: 0.036, ends: 0xb9bcc0, words: ['STRIDSLAND'], wordsAt: 0.3, ink: 0xf2ae1c, bosses: { down: 2, seat: 1, fork: 3 } },
  // The Crust Feral, from Crust's photos: black under a fine silver crackle, a nearly level top tube, an arched bridge over the rear tyre, a flat crown (crown: true, on a
  // welded frame) with blades that sweep forward in one long curve, and its name on the top tube by the seat tube.
  'crust-feral': { crown: true, sweptFork: true, arch: true, scheme: 'crackle', second: 0xb4b8bd, ink: 0xe2e4e6, nameAt: 0.24 },
  // The Rivendell Hunqapillar, from Rivendell's photos of the bigger sizes: lugs, a grey frame with a dark red head tube and band, cream letters, and the
  // second tube: from just over the down tube's lug, sloping back to the seat tube (twin: how far down the head tube it starts, how far up the seat tube it ends).
  'rivendell-hunqapillar': { joins: 'lugs', scheme: 'panels', second: 0x93301f, band: [0.6, 0.82], words: ['HUNQAPILLAR'], ink: 0xeee4c8, wordsAt: 0.6, twin: [0.66, 0.47] },
  // The Rivendell Platypus, from Rivendell's photos of a 2026 one: lugs, a cream head tube, a top tube that runs straight down to the middle of the seat tube (level: and
  // on from there, nearly level, as two thin stays to low on the seat stays, with a small bridge between them), its name in outlined serif letters.
  // The 1974 Raleigh Super Course: lugs, bronze green, white letters with the seat tube's white panel (colors and lettering from memory of period photographs, a guess).
  'raleigh-super-course-74': { joins: 'lugs', scheme: 'panels', second: 0xe9e4d2, band: null, words: ['RALEIGH'], wordsAt: 0.58, ink: 0xe9e4d2 },
  'rivendell-platypus': { joins: 'lugs', scheme: 'panels', second: 0xeee4c8, band: null, windows: true, step: 0.49, level: true, lowStays: 0.18, words: ['PLATYPUS'], wordsAt: 0.58, ink: 0xeee4c8, serif: 0x2c3560 },
};
export function frameLook(f) {
  const own = f.look?.fresh ? f.look : { ...FRAMELOOK[f.id], ...f.look };   // a frame built at the framebuilder carries its own look; a fresh one (ownframes.js) has nothing left of the real bike's
  return { ...own, joins: own.joins ?? 'tig', scheme: own.scheme ?? 'solid', second: own.second ?? 0xffffff, lug: own.lug,
    dropout: own.dropout ?? ((f.year ?? 2000) < 2000 ? 'forged' : 'plate'), bosses: { down: 1, top: 0, fork: 0, ...own.bosses } };
}
// A joint where tubes meet at `at`, each leaving along a unit vector in dirs with radius r. Lugs are sleeves
// ending in points; fillets a smooth swelling; TIG welds a bead round each tube; smooth welds a slight swell.
// edge: a material for a thin line round where each fillet ends (bare brass on a raw frame).
const FILLET = [[1.33, 0], [1.21, 0.005], [1.12, 0.011], [1.05, 0.019], [1.0, 0.029]];   // a fillet's profile: tube radii out, metres along
// The edge of a lug: how far along the tube it runs, `s` 0 to 1 toward the tube's top and underside, `c` toward its sides (a the angle
// round). points is what every lugged frame in the catalogue wears; the framebuilder cuts the rest (framebuild.js). window: a hole
// filed through each side, from and to so far along, showing the tube's own paint.
const LUGS = {
  points: { edge: (s, c, long) => 0.02 + long * s ** 5 + long * 0.35 * c ** 9 },
  spear: { edge: (s, c, long) => 0.021 + long * 1.9 * s ** 11 + long * 0.75 * c ** 17 },
  plain: { edge: (s, c, long) => 0.027 + long * 0.12 * s * s },
  fancy: { edge: (s, c, long, a) => 0.028 + long * 0.35 * (s ** 12 + c ** 12) + 0.008 * Math.sqrt(Math.abs(Math.cos(a * 4))) },
  windows: { edge: (s, c, long) => 0.027 + long * 0.75 * s ** 5 + long * 0.75 * c ** 6, window: [0.0245, 0.0345] },
};
export function joint(g, m, kind, at, dirs, r, edge, { style = 'points', cut = null } = {}) {
  if (kind === 'lugs') for (const d of dirs) {
    // A sleeve whose end runs out into a long point along the tube's top and its underside, with a short one between on each side.
    const x = v(1, 0, 0).addScaledVector(d, -d.x).normalize();          // across the bike, square to the tube
    if (Math.abs(d.x) > 0.9) x.set(0, 1, 0).addScaledVector(d, -d.y).normalize();
    const y = d.clone().cross(x), R = r * 1.12, long = Math.min(0.022, r * 1.3), L = LUGS[style] ?? LUGS.points, N = L === LUGS.points ? 24 : 48;
    const end = a => L.edge(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)), long, a);
    const band = (from, to, mat) => {                                       // from and to: [radius, how far along] at an angle
      const pos = [], idx = [];
      for (let i = 0; i <= N; i++) for (const f of [from, to]) {
        const a = i / N * Math.PI * 2, [q, h] = f(a), p = at.clone().addScaledVector(d, h).addScaledVector(x, Math.cos(a) * q).addScaledVector(y, Math.sin(a) * q);
        pos.push(p.x, p.y, p.z);
        if (f === to && i < N) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      put(g, geo, mat);
    };
    band(() => [R, 0], a => [R, end(a)], m);
    band(a => [R, end(a)], a => [r, end(a) + 0.0016], edge ?? m);       // the lug's thin edge, picked out in paint on some
    if (L.window && cut) for (const side of [0, Math.PI]) {              // a teardrop on each side, pointing along the tube
      const [h0, h1] = L.window, pos = [], idx = [], M = 10, on = (a, h) => { const p = at.clone().addScaledVector(d, h).addScaledVector(x, Math.cos(a) * R * 1.02).addScaledVector(y, Math.sin(a) * R * 1.02); pos.push(p.x, p.y, p.z); };
      for (let i = 0; i <= M; i++) { const t = i / M, w = 0.42 * Math.sqrt(t) * (1 - t) * 2.6; for (const q of [-1, -0.5, 0, 0.5, 1]) on(side + q * w, h0 + (h1 - h0) * t); }
      for (let i = 0; i < M; i++) for (let q = 0; q < 4; q++) { const a = i * 5 + q; idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      put(g, geo, cut);
    }
  } else if (kind === 'fillet' || kind === 'smooth') {
    const b = put(g, new THREE.SphereGeometry(r * (kind === 'fillet' ? 1.35 : 1.2), 12, 8), m);
    b.position.copy(at);
    for (const d of dirs) {
      const q = new THREE.Quaternion().setFromUnitVectors(UP, d), c = put(g, new THREE.LatheGeometry(FILLET.map(([x, y]) => new THREE.Vector2(r * x, y)), 14), m);
      c.position.copy(at); c.quaternion.copy(q);                                          // filed to a hollow curve, running out onto the tube
      if (edge) {
        const t = put(g, new THREE.TorusGeometry(r * 1.03, 0.0011, 4, 16), edge);
        t.position.copy(at).addScaledVector(d, 0.027); t.quaternion.setFromUnitVectors(v(0, 0, 1), d);
      }
    }
  } else for (const d of dirs) {
    const t = put(g, new THREE.TorusGeometry(r * 1.02, 0.0016, 4, 14), m);
    t.position.copy(at).addScaledVector(d, r * 1.1); t.quaternion.setFromUnitVectors(v(0, 0, 1), d);
  }
}
// A rear dropout at the axle, x = side: a flat plate between the stays' ends, slotted for the axle. forged ones
// carry a derailleur hanger below on the drive side.
export function dropout(g, m, at, chain, seat, style, hanger) {
  const u = [chain.z, chain.y], w = [seat.z, seat.y], turn = Math.sign(u[0] * w[1] - u[1] * w[0]) || 1;      // w is to the left of u, or its mirror
  const on = (d, t, q) => [d[0] * t - d[1] * q * turn, d[1] * t + d[0] * q * turn], plate = style === 'plate';
  const R = plate ? 0.0145 : 0.0128, tab = plate ? 0.0066 : 0.0052, end = 0.034, half = [u[0] + w[0], u[1] + w[1]], hl = Math.hypot(...half);
  // Two tongues, one into each stay, with a hollow between them, and a round eye behind for the axle.
  const pts = [on(u, 0.012, -R * 0.94), on(u, end, -tab), on(u, end, tab), on(u, 0.024, tab), [half[0] / hl * 0.0185, half[1] / hl * 0.0185], on(w, 0.024, -tab), on(w, end, -tab), on(w, end, tab), on(w, 0.012, R * 0.94)];
  const a0 = Math.atan2(w[1], w[0]) + turn * Math.PI / 2, a1 = Math.atan2(u[1], u[0]) - turn * Math.PI / 2 + (turn > 0 ? Math.PI * 2 : -Math.PI * 2), n = 10;
  let hung = !hanger;
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, p = [Math.cos(a) * R, Math.sin(a) * R];
    if (Math.sin(a) < -0.62) {                 // the derailleur hanger, reaching down to its threaded eye
      if (!hung) { hung = true; for (let k = 0; k <= 6; k++) { const e = -Math.PI - 0.25 + k / 6 * (Math.PI + 0.5); pts.push([Math.cos(turn > 0 ? e : -Math.PI - e) * 0.0092, -0.026 + Math.sin(turn > 0 ? e : -Math.PI - e) * 0.0092]); } }
      if (hanger) continue;
    }
    pts.push(p);
  }
  const depth = plate ? 0.0062 : 0.0052, b = 0.0009, geo = new THREE.ExtrudeGeometry(new THREE.Shape(softened(pts.map(p => new THREE.Vector2(...p)), 0.003, FINE ? 3 : 1)), { depth: depth - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: FINE ? 2 : 1 });
  geo.translate(0, 0, -depth / 2 + b);
  geo.rotateY(-Math.PI / 2);
  put(g, geo, m, [at.x, at.y, at.z]);
  if (!plate) {                                // the eyelet for a rack or mudguard, behind the seat stay
    const e = on(w, 0.0075, 0.0165), x = at.x;
    discX(g, m, 0.0046, depth, x, at.y + e[1], at.z + e[0], 12);
  }
}

// ---- disc brakes ----
export const ROTOR_X = 0.034;     // the rotor's plane, left of the hub's centre (+x), front and rear

// A rotor: origin on the hub axle, in the plane x = 0. part.size is its diameter in mm; mount '6-bolt' or 'centerlock'. A look of its own comes from rotorlooks.js, whose words these are;
// without one, style 'wave' has a scalloped edge, 'round' curved arms, 'spoked' straight ones. part.color is the steel, or on a two piece one its alloy middle.
export function rotor(part, M) {
  const g = new THREE.Group(), dark = M(BLACK), steel = M(STEEL), style = part.style ?? 'round';
  const d = houseOf(part)?.disc ?? { edge: style === 'wave' ? { n: 18, d: 3.6 } : null, arms: { n: 6, w: style === 'spoked' ? [7, 14] : [9, 20], sweep: style === 'spoked' ? 0 : 0.2 }, track: [{ n: 24, r: 1.7 }] };
  const R = (part.size ?? 160) / 2000, band = (d.band ?? 16) / 1000, r1 = 0.027, r2 = R - band, k0 = d.carrier, thick = (d.thick ?? 1.8) / 1000, lone = k0 && !d.arms;
  const c = M(k0 ? 0xcfd2d7 : part.color ?? 0xcfd2d7), vec = pts => pts.map(p => new THREE.Vector2(...p));
  const plate = (pts, holes, t, m, x = 0) => {
    const sh = new THREE.Shape(vec(pts)); for (const h of holes) sh.holes.push(new THREE.Path(vec(h)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }); geo.translate(0, 0, x - t / 2); geo.rotateY(Math.PI / 2); put(g, geo, m);
  };
  const ringOf = (r, n = 24) => edgeOf(null, r, n), bore = part.mount === 'centerlock' ? 0.0155 : 0.0172;
  const track = FINE ? cutsOf(d.track, R, band) : [];
  if (d.drilled && FINE) for (let k = 0; k < 6; k++) for (const [t, r] of [[0.16, 2.6], [0.5, 2.1], [0.8, 1.6]]) track.push(edgeOf(null, r / 1000, 8).map(([x, y]) => { const a = k / 6 * Math.PI * 2, q = r1 + (r2 - r1) * t; return [Math.cos(a) * q + x, Math.sin(a) * q + y]; }));
  // The steel: its outline, then either the whole wheel with windows between its arms, or a ring with ears for the rivets.
  const rn = k0?.n, rr = (k0?.reach ?? R * 1000 - band * 1000 - 1.6) / 1000, ear = 0.0042, N = FINE ? 144 : 48, outer = edgeOf(d.edge, R, N);
  if (lone) {
    const inside = edgeOf(d.inner, r2, N, -1).map(([x, y]) => { const a = Math.atan2(y, x), r = Math.hypot(x, y), s = Math.PI * 2 / rn, off = Math.abs(((a % s) + s * 1.5) % s - s / 2) * rr, dip = off < 0.009 ? ear * (0.5 + 0.5 * Math.cos(off / 0.009 * Math.PI)) : 0, q = Math.min(r, r2 - dip); return [x / r * q, y / r * q]; });
    plate(outer, [inside, ...track], thick, c);
  } else plate(outer, [ringOf(k0 ? 0.0225 : bore), ...(d.flake ? flakeOf({ r1, r2 }) : windows(d.arms, k0 ? r1 + 0.006 : r1, r2)), ...track], thick, c);
  if (d.paint && FINE) {                         // a stripe along each arm
    const a = d.arms, mm = [a.w[0] * 0.5, a.w[1] * 0.5], line = (k, s, t) => { const r = r1 + (r2 - r1) * t, q = k / a.n * Math.PI * 2 + a.sweep * t ** (a.pow ?? 1) + s * (mm[0] + (mm[1] - mm[0]) * t) / 2000 / r; return [Math.cos(q) * r, Math.sin(q) * r]; };
    for (let k = 0; k < a.n; k++) plate([...[0.14, 0.4, 0.65, 0.9].map(t => line(k, 1, t)), ...[0.98, 0.74, 0.48, 0.22].map(t => line(k, -1, t))], [], thick + 0.0004, M(part.accent ?? d.paint));
  }
  if (k0) {                                      // the alloy middle: arms out to the ears, or a round plate, a rivet at each
    const m = M(part.accent ?? k0.color ?? part.color), hub = (k0.hub ?? 27) / 1000, tip = 0.0046, at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], holes = [ringOf(bore)], line = [];
    const arm = (k, s, t, wide) => { const r = hub + (rr - hub) * t; return at(k / rn * Math.PI * 2 - (k0.sweep ?? 0) * (1 - t) ** (k0.pow ?? 1) + s * wide / 2000 / r, r); };
    if (k0.plate) {
      const e = rr - 0.0052, n = k0.teeth;
      if (n) for (let i = 0; i < n * 4; i++) line.push(at((i + (k0.square ? 0 : i % 4 === 1 ? 0.8 : 0)) / (n * 4) * Math.PI * 2, i % 4 < 2 ? e : e - 0.0032)); else line.push(...ringOf(e, FINE ? 60 : 24));
      if (k0.comb && FINE) holes.push(...combOf(r1, e)); else if (k0.spokes) holes.push(...windows(k0.spokes, r1 + 0.001, e - (n ? 0.008 : 0.005)));
      for (let k = 0; k < rn; k++) { const a = k / rn * Math.PI * 2, [x, y] = at(a, rr - 0.003); plate(Array.from({ length: 12 }, (_, i) => { const q = i / 12 * Math.PI * 2, u = Math.cos(q) * 0.007, w = Math.sin(q) * k0.w[1] / 2000; return [x + Math.cos(a) * u - Math.sin(a) * w, y + Math.sin(a) * u + Math.cos(a) * w]; }), [], 0.0026, m); }
    } else {
      const T = FINE ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [0, 0.5, 1], w = t => k0.w[0] + (k0.w[1] - k0.w[0]) * t;
      for (let k = 0; k < rn; k++) {
        line.push(...T.map(t => arm(k, -1, t, w(t))));
        const a = k / rn * Math.PI * 2, [x, y] = at(a, rr), h = w(1) / 2000;
        for (const q of FINE ? [-0.9, -0.3, 0.3, 0.9] : [0]) line.push([x + Math.cos(a) * Math.cos(q) * tip - Math.sin(a) * Math.sin(q) * h, y + Math.sin(a) * Math.cos(q) * tip + Math.cos(a) * Math.sin(q) * h]);
        line.push(...[...T].reverse().map(t => arm(k, 1, t, w(t))));
        const p = arm(k, 1, 0, w(0)), q = arm(k + 1, -1, 0, w(0)), a0 = Math.atan2(p[1], p[0]); let a1 = Math.atan2(q[1], q[0]); while (a1 < a0 - 0.5) a1 += Math.PI * 2;
        if (k0.round !== 0 && a1 - a0 > 0.08) line.push(at((a0 + a1) / 2, hub - Math.min(0.0012, (a1 - a0) * 0.003)));
        if (k0.slot && FINE) { const S = [0.12, 0.35, 0.58, 0.74], z = t => 2 * k0.slot * (0.7 + 0.3 * (1 - t)); holes.push([...S.map(t => arm(k, 1, t, z(t))), arm(k, 0, 0.79, 0), ...[...S].reverse().map(t => arm(k, -1, t, z(t))), arm(k, 0, 0.07, 0)]); }
      }
    }
    plate(line, holes, 0.003, m);
    if (d.fins) for (let k = 0; k < rn; k++) {   // cooling wings: deep in the middle, nothing at the rivets
      const s = Math.PI * 2 / rn, a = (k + 0.09) * s, b = s * 0.82, top = r2 - (d.inner?.d ?? 0) / 1000 + 0.0006, n = FINE ? 8 : 4;
      plate([...Array.from({ length: n + 1 }, (_, i) => at(a + b * i / n, top)), ...Array.from({ length: n - 1 }, (_, i) => { const t = 1 - (i + 1) / n; return at(a + b * t, top - d.fins.d / 1000 * Math.sin(t * Math.PI) ** 0.6 * (0.7 + 0.5 * t)); })], [], 0.0011, M(d.fins.color));
    }
    for (let k = 0; k < rn; k++) { const [y, z] = at(-k / rn * Math.PI * 2 + (k0.reach ? 0 : 0), rr); discX(g, steel, 0.0028, 0.0044, 0, z, -y, 10); if (FINE) discX(g, dark, 0.0012, 0.0048, 0, z, -y, 6); }
  }
  if (part.mount === 'centerlock') {            // a lockring with notches round it
    hoopX(g, dark, 0.0175, 0.0035, [0.003, 0, 0], 16);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; box(g, dark, [0.005, 0.003, 0.003], [0.003, Math.cos(a) * 0.021, Math.sin(a) * 0.021], [a, 0, 0]); }
  } else for (let k = 0; k < 6; k++) {           // six T25 rotor bolts on a 44 mm circle
    const a = k / 6 * Math.PI * 2;
    discX(g, steel, 0.0036, 0.0022, 0.002, Math.cos(a) * 0.022, Math.sin(a) * 0.022, 10);
    discX(g, dark, 0.0014, 0.001, 0.0032, Math.cos(a) * 0.022, Math.sin(a) * 0.022, 6);
  }
  return bake(g);
}

// A disc caliper astride a rotor of radius R, on the side dir points (a unit Vector3 in the y-z plane, from
// the axle out to where the caliper sits). Origin on the axle in the rotor's plane; the frame side is -x.
// Hydraulic calipers have round piston caps and a hose fitting; cable ones an arm and barrel adjuster. below: the line comes to it
// along the chain stay, from in front. out, if given, gets where the line goes in (out.stop) and the way it goes in (out.into).
export function discCaliper(part, M, { R = 0.08, dir = v(0, 0.5, -0.87), cap = null, out = null, below = false } = {}) {
  const g = new THREE.Group(), c = M(part.color ?? 0x2a2a2e), dark = M(BLACK), steel = M(STEEL);
  const k = new THREE.Group();
  k.rotation.x = Math.atan2(dir.z, dir.y);       // local y runs out along dir, z along the rotor's edge
  g.add(k);
  const y = R - 0.007, low = part.caliper === 'flat';
  const ends = (stop, into) => { if (out) { out.stop = stop.applyEuler(k.rotation); out.into = into.applyEuler(k.rotation).normalize(); } };
  // Two forged halves bolted together over the rotor: long, waisted, swelling round the pistons.
  const ownK = houseOf(part), half = ownK?.calHalf?.map(q => q.map(e => e / 1000)) ?? [[-0.027, -0.005], [-0.021, -0.0125], [-0.008, -0.0135], [0.008, -0.0135], [0.021, -0.0125], [0.027, -0.005], [0.0265, 0.008], [0.019, 0.0135], [0.007, 0.0125], [-0.007, 0.0125], [-0.019, 0.0135], [-0.0265, 0.008]];
  for (const e of [-1, 1]) {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(softened(half.map(p => new THREE.Vector2(...p)), 0.004)), { depth: 0.0085, bevelEnabled: true, bevelThickness: 0.0017, bevelSize: 0.0017, bevelOffset: -0.0012, bevelSegments: FINE ? 3 : 1 });
    geo.translate(0, 0, -0.00425); geo.rotateY(-Math.PI / 2);
    put(k, geo, c, [e * 0.0085, y, 0]);
  }
  loft(k, c, [-0.021, -0.017, 0, 0.017, 0.021].map((z, i) => [v(0, y + 0.0125, z), 0.026, i % 4 ? 0.0085 : 0.006]), v(1, 0, 0), 4);      // the bridge over the rotor's edge
  for (const e of [-1, 1]) {                                                                     // the pads, their finned backs standing out through the bridge
    box(k, M(0x8a5a3c), [0.0016, 0.017, 0.028], [e * 0.0018, y - 0.001, 0]);
    if (FINE) for (let i = -3; i <= 3; i++) box(k, steel, [0.0024, 0.007, 0.0024], [e * 0.0032, y + 0.0192, i * 0.0042]);
    box(k, steel, [0.0016, 0.006, 0.03], [e * 0.0032, y + 0.0185, 0]);
  }
  rod(k, steel, 0.0014, v(-0.013, y + 0.0165, 0), v(0.014, y + 0.0165, 0), 6);                   // the pin that holds them
  for (const z of [-0.013, 0.013]) discX(k, steel, 0.0025, 0.03, 0, y + 0.007, z, 6);   // the bolts that hold the halves
  ownK?.caliper?.(k, { M, part, y });
  if (part.hydraulic) {
    if (!ownK?.calHalf) for (const z of [-0.012, 0.012]) { discX(k, c, 0.0085, 0.004, 0.015, y - 0.002, z, 14); discX(k, dark, 0.0038, 0.0008, 0.0172, y - 0.002, z, 6); }   // piston caps
    else for (const z of part.pistons === 4 ? [-0.02, -0.0125, 0.0125, 0.02] : [-0.0155, 0.0155]) { discX(k, c, part.pistons === 4 ? 0.0048 : 0.0058, 0.0032, 0.0148, y - 0.0045, z, 12); discX(k, dark, 0.0022, 0.0008, 0.0166, y - 0.0045, z, 6); }   // smaller ones, out at the ends, on a caliper with a face of its own
    discX(k, steel, 0.0035, 0.008, 0.006, y + 0.02, 0.016, 6);                              // hose fitting and bleed nipple
    discX(k, steel, 0.0022, 0.006, 0.006, y + 0.02, -0.016, 6);
    if (below) { rod(k, steel, 0.0032, v(0.006, y + 0.02, 0.016), v(0.006, y + 0.029, 0.027), 8); ends(v(0.006, y + 0.029, 0.027), v(0, -0.63, -0.77)); }
  } else if (pid(part) === 'paul-klamper') {
    // Paul's own photos: a round housing with a big scalloped dial on its face (it sets the pads), the lever arm turning on a domed
    // bolt in its middle, and a second arm that holds the cable's barrel. e: which way round, so the barrel looks up at the cable, or down
    // the chain stay where it comes from below.
    const e = dir.z < 0 || below ? -1 : 1, o = [y - 0.001, e * 0.001], at = (x, up, z) => v(x, y + up, e * z), arm = pts => strap(pts.map(([z, up, r]) => [e * z, y + up, r]));
    turned(k, c, [[0.011, 0.0165], [0.0165, 0.0165], [0.0178, 0.0152], [0.0178, 0]], [0, ...o], 26);
    const n = FINE ? 72 : 24, dial = Array.from({ length: n }, (_, i) => { const q = i / n * Math.PI * 2, r = 0.0148 - 0.0011 * Math.max(0, Math.cos(q * 12)); return [o[1] + Math.cos(q) * r, o[0] + Math.sin(q) * r]; });
    cast(k, M(0xd8652a), dial, 0.0178, 0.0226, 0.0008);
    cast(k, c, arm([[0.001, -0.001, 0.0088], [0.014, 0.0095, 0.0062], [0.028, 0.022, 0.0052]]), 0.0226, 0.0272, 0.001);
    if (FINE) rae(k, M(inkOn(part.color ?? SILVER)), 0.0046, at(0.0272, 0.0145, 0.0192), v(0, -0.0125 * e, -0.014), v(1, 0, 0));      // on the arm, read from beside the bike
    cast(k, c, arm([[-0.003, 0.012, 0.007], [-0.015, 0.02, 0.0056], [-0.025, 0.026, 0.0052]]), 0.009, 0.014, 0.001);
    rod(k, dark, 0.0036, at(0.0175, 0.0245, -0.02), at(0.0175, 0.0275, -0.034), 12);
    rod(k, steel, 0.0022, at(0.0175, 0.024, -0.016), at(0.0175, 0.0245, -0.022), 8);
    rod(k, M(0x55585e), 0.0008, at(0.0178, 0.024, -0.018), at(0.0205, 0.022, 0.028), 4);                     // the wire across to the lever
    turned(k, steel, [[0.0272, 0.0062], [0.0288, 0.0058], [0.0302, 0.0042], [0.0308, 0]], [0, ...o], 16);
    discX(k, steel, 0.0036, 0.011, 0.024, y + 0.022, e * 0.028, 6);
    if (cap != null) wireTail(k, M(0x55585e), M(cap), [at(0.0205, 0.022, 0.028), at(0.021, 0.023, 0.035), at(0.021, 0.021, 0.041)]);
    ends(at(0.0175, 0.0277, -0.035), v(0, -0.21, e * 0.98));
  } else {
    discX(k, dark, 0.009, 0.006, 0.017, y, -0.006, 12);                                      // the pad adjust dial
    bar(k, c, 0.008, 0.004, v(0.016, y + 0.004, 0.008), v(0.017, y + 0.022, 0.028));          // cable arm
    if (below) { rod(k, steel, 0.003, v(0.012, y + 0.012, 0.024), v(0.012, y + 0.021, 0.035), 6); ends(v(0.012, y + 0.021, 0.035), v(0, -0.63, -0.77)); }
    else rod(k, steel, 0.003, v(0.012, y + 0.012, 0.026), v(0.012, y + 0.014, 0.04), 6);      // barrel adjuster
    if (cap != null) wireTail(k, M(0x55585e), M(cap), [v(0.018, y + 0.022, 0.028), v(0.02, y + 0.03, 0.02), v(0.021, y + 0.036, 0.008)]);   // the wire's tail out of the arm's clamp
  }
  // The mount on the frame side: a post-mount adapter, or IS tabs, or bolts up through a flat mount.
  if (low) for (const z of [-0.017, 0.017]) rod(k, steel, 0.0028, v(-0.0085, y - 0.012, z), v(-0.0085, y - 0.03, z), 6);
  else {
    loft(k, dark, [-0.031, -0.024, 0, 0.024, 0.031].map((z, i) => [v(-0.017, y - 0.011, z), 0.0065, [0.018, 0.026, 0.017, 0.026, 0.018][i]]), v(1, 0, 0), 4);
    for (const z of [-0.022, 0.022]) discX(k, steel, 0.004, 0.012, -0.018, y - 0.004, z, 6);
  }
  return bake(g);
}

// Tread for a tyre: an InstancedMesh of knobs round the tyre. R is the outer radius, w the width.
// knob 1 is a full knobby, 0 a slick: big square blocks, then small close knobs, then a file tread
// with a centre ridge; slicks get only a faint centre line.
// Tyres whose blocks have a shape people know: turn is how far each side's blocks are turned, making arrows or chevrons (radians);
// small: many little blocks close together. From memory of the tyres.
const TREAD = {
  'panaracer-dart': { turn: 0.6 }, 'wtb-velociraptor': { turn: 0.55 }, 'irc-mythos-xc': { turn: 0.5 }, 'panaracer-fire-xc': { turn: 0.35 }, 'tioga-psycho': { turn: 0.7 },
  'ritchey-z-max': { turn: 0.3 }, 'specialized-ground-control': { turn: 0.3 }, 'vittoria-barzo': { turn: 0.25 }, 'wtb-nano': { turn: 0.4 },
  'kenda-small-block-eight': { small: true }, 'panaracer-gravelking-sk': { small: true }, 'continental-race-king': { small: true }, 'schwalbe-billy-bonkers': { small: true },
  'schwalbe-jumbo-jim': { small: true }, 'vittoria-terreno-mix': { small: true },
  'teravail-ehline': { small: true }, 'schwalbe-nobby-nic': { turn: 0.25 },
};
// One block: a box drawn in at the top, as a moulded block is.
const block = (x, y, z, top = 0.76) => {
  const geo = new THREE.BoxGeometry(x, y, z), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * top, p.getY(i), p.getZ(i) * top);
  geo.computeVertexNormals();
  return geo;
};
const paler = (c, k = c === RUBBER ? 1.22 : 1.06, up = c === RUBBER ? 15 : 5) => [16, 8, 0].reduce((o, b) => o | Math.min(255, Math.round((c >> b & 255) * k + up)) << b, 0);
// A made-up maker's own pattern (treads.js), as one InstancedMesh: unit knobs stretched to each one's size. Slicks have theirs only where a bike is looked at closely.
// They are a shade lighter than the casing between them, as knobs worn a little are, or black on black shows nothing.
function molded(p, k, R, w, m) {
  const fat = w > 0.07, tall = k >= 0.45, c = w / 2, h = (k < 0.2 ? 0.0022 : 0.0034 + 0.006 * k) * (tall ? p.tall ?? 1 : 1), out = k < 0.2 ? 0.0006 : 0.0018 + 0.0028 * k, gap = 1.16;
  const cells = Math.round(p.cells * (tall ? 1.12 - 0.12 * k : 1.12) * (R / 0.335)), pitch = Math.PI * 2 * R / cells;
  const knobs = p.knobs.filter(q => !q[5] || q[5] === (tall ? 'tall' : 'low')), list = knobs.flatMap(q => [[1, q], [-1, q]]);
  const n = p.shape === 'hex' ? 6 : FINE ? 10 : 5, geo = p.shape ? new THREE.CylinderGeometry(0.4, 0.5, 1, n) : block(1, 1, 1, 0.8), o = new THREE.Object3D(), Y = new THREE.Vector3(0, 1, 0), yaw = new THREE.Quaternion();
  const under = p.shape ? [n * 9, n * 12] : [18, 24], all = [...geo.index.array];                      // the face against the casing is never seen: a few thousand triangles a bike
  geo.clearGroups(); geo.setIndex(all.filter((_, i) => i < under[0] || i >= under[1]));
  const mesh = new THREE.InstancedMesh(geo, m, cells * list.length);
  let i = 0;
  for (const [sd, [x, t, kw, l, turn = 0]] of list) for (let j = 0; j < cells; j++) {
    const a = (j + t + (sd < 0 ? p.step : 0)) / cells * Math.PI * 2, d = c + out - h / 2, r = R - c + Math.cos(x) * d;
    o.position.set(sd * Math.sin(x) * d, Math.cos(a) * r, Math.sin(a) * r);
    o.rotation.set(a, 0, -sd * x);
    if (turn) o.quaternion.multiply(yaw.setFromAxisAngle(Y, sd * turn));
    o.scale.set(w * kw * gap * (fat ? 0.88 : 1), h, pitch * l * gap);
    o.updateMatrix();
    mesh.setMatrixAt(i++, o.matrix);
  }
  return mesh;                                   // no shadow of their own: a knob is a tenth of one dot of it
}
export function tread(tyre, R, w, m, M = null) {
  if (PATTERNS[tyre.by]) return (tyre.knob ?? 0) < 0.2 && !FINE || !tyre.knob && !PATTERNS[tyre.by].file ? null : molded(PATTERNS[tyre.by], tyre.knob ?? 0, R, w, M ? M(paler(tyre.tread ?? RUBBER)) : m);
  const k = tyre.knob ?? 0, o = new THREE.Object3D(), rows = [], fat = w > 0.07, { turn = 0, small = false } = TREAD[tyre.base ?? tyre.id] ?? {}, Y = new THREE.Vector3(0, 1, 0), yaw = new THREE.Quaternion();
  let geo, N, out = 0.003;
  // Each row: how far round the casing from the middle of the tread (radians), how far round the wheel it is staggered. Every
  // knob stands square on the casing, so the shoulder ones lean out over the wall and none floats beside a fat tyre.
  if (small) {
    geo = block(w * 0.105, 0.007, 0.0095); N = fat ? 84 : 92; out = 0.0026;
    for (const [x, off] of [[0.17, 0], [0.5, 0.5], [0.83, 0]]) rows.push([-x, off], [x, off]);
  } else if (k >= 0.85) {
    // A full knobby (the Smoke and its kin, from photos): tall blocks with bare casing between, a staggered pair down the middle,
    // a row either side between, and shoulder knobs leaning out over the tan wall. Fat tyres have another row to fill.
    geo = block(w * (fat ? 0.14 : 0.19), 0.0095, fat ? 0.018 : 0.0135); N = fat ? 60 : 62; out = 0.0036;
    for (const [x, off] of fat ? [[0.17, 0], [0.5, 0.5], [0.82, 0], [1.13, 0.5]] : [[0.25, 0], [0.72, 0.25], [1.12, 0]]) rows.push([-x, off], [x, off + 0.5]);
  } else if (k >= 0.45) {
    geo = block(w * 0.2, 0.008, 0.0125); N = 64;
    rows.push([-0.36, 0], [0.36, 0.5], [-0.98, 0.5], [0.98, 0]);
    if (fat) rows.push([-0.67, 0.25], [0.67, 0.75]);
  } else if (k >= 0.2) {
    geo = block(w * 0.14, 0.005, 0.01); N = 56;
    rows.push([-0.9, 0], [0.9, 0.5]);
  } else return null;
  if (turn) for (const row of rows) row[1] = row[0] > 0 ? row[1] - 0.5 : row[1];   // arrows are the same both sides, not staggered
  const mesh = new THREE.InstancedMesh(geo, m, N * rows.length), c = w / 2, tall = geo.parameters.height;
  let i = 0;
  for (const [x, off] of rows) for (let j = 0; j < N; j++) {
    const a = (j + off) / N * Math.PI * 2, d = c + out - tall / 2, r = R - c + Math.cos(x) * d;   // standing `out` clear of the casing
    o.position.set(Math.sin(x) * d, Math.cos(a) * r, Math.sin(a) * r);
    o.rotation.set(a, 0, -x);
    if (turn) o.quaternion.multiply(yaw.setFromAxisAngle(Y, Math.sign(x) * turn));
    o.updateMatrix();
    mesh.setMatrixAt(i++, o.matrix);
  }
  return mesh;
}

// ---- tyre ----
// A tyre on its own (axle along x, tread at radius R, w its half width): the casing, a tan wall if it has one,
// the tread and the sidewall labels. Used for the parts screen's pictures, the stashes and the gallery.
export function tyre(part, M, { R = 0.335, w = (Object.values(part.fit ?? {})[0]?.[1] ?? 50) / 2000 } = {}) {
  const g = new THREE.Group(), rubber = M(part.tread ?? RUBBER);
  const ring = (major, color, sx = 1) => { const m = put(g, new THREE.TorusGeometry(major, w, 14, 72), M(color), [0, 0, 0], [0, Math.PI / 2, 0]); m.scale.z = sx; return m; };
  ring(R - w, part.tread ?? RUBBER);
  const wall = wallOf(part);
  if (wall != null) ring(R - w - 0.007, wall, 1.07);
  if (part.stripe != null) put(g, new THREE.LatheGeometry(stripeLine(R - w, w), 72), M(part.stripe), [0, 0, 0], [0, 0, Math.PI / 2]);
  const knobs = tread(part, R, w * 2, rubber, M);
  if (knobs) g.add(knobs);
  for (const m of tyreLabels(part, R, w)) g.add(m);
  return g;
}

// The words on a tyre's sidewalls: the maker's name on one half and the model's on the other (a quarter turn from
// the valve, so both show on a bike standing still), on both sides, as plain text (names, not logos). Real tyres print
// them on the sidewall between the tread's shoulder and the bead, dark on a tan wall and light on a black one.
const LABELS = new Map();
// Coloured sidewalls: tan (gumwall) and grey (Vittoria's anthracite). Black walls are the tread's rubber.
export const WALLS = { tan: 0xb98a55, grey: 0x5c5f63, cream: 0xe6dcc2 };
// The colour of a tyre's walls where they are not its tread's rubber: a black wall under a coloured tread is drawn too.
export const wallOf = tyre => WALLS[tyre.wall] ?? (tyre.tread != null ? RUBBER : null);
// A tread's middle in another colour (`stripe`): a band just over the casing (radius w round a circle of radius c), as a lathe's points.
export const stripeLine = (c, w) => Array.from({ length: 9 }, (_, i) => { const a = (i / 4 - 1) * 0.6, r = w + 0.0006; return new THREE.Vector2(c + Math.cos(a) * r, Math.sin(a) * r); });
// Words as a texture, kept for the next time: plain slanted capitals, never a maker's logo.
function wordsTexture(text, ink) {
  const key = text + ink;
  let tex = LABELS.get(key);
  if (!tex) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), font = 'italic 900 80px "Helvetica Neue", Arial, sans-serif';
    x.font = font;
    c.width = Math.ceil(x.measureText(text).width) + 30; c.height = 100;
    x.font = font; x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, c.width / 2, 54);
    tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    tex.userData = { aspect: c.width / c.height };
    LABELS.set(key, tex);
  }
  return { tex, aspect: tex.userData.aspect };
}
export function tyreLabels(part, R, w) {
  const walled = !!WALLS[part.wall], c0 = R - w - (walled ? 0.007 : 0), sx = walled ? 1.07 : 1, plain = part.wall === 'tan' || part.wall === 'cream' ? '#2a2420' : '#d9d9d4';
  const out = [];
  const label = (text, at, ink = plain) => {
    const { tex, aspect } = wordsTexture(text, ink);
    const r0 = c0 - w * 0.45, r1 = c0 + w * 0.3, h = r1 - r0, span = h * aspect / ((r0 + r1) / 2);   // arc, in radians, for the text's width
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const sd of [-1, 1]) {
      const pos = [], uv = [], idx = [], N = 24;
      for (let i = 0; i <= N; i++) for (let j = 0; j <= 4; j++) {     // four steps up the wall, to lie on its curve
        // read left to right from side sd: going round the wheel one way on one side and the other way on the other
        const u = i / N, a = at + (u - 0.5) * span * -sd, r = r0 + (r1 - r0) * j / 4, d = r - c0;
        const xx = sd * (sx * Math.sqrt(Math.max(0, w * w - d * d)) + 0.0008);
        pos.push(xx, Math.cos(a) * r, Math.sin(a) * r); uv.push(u, j / 4);
      }
      for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const k = i * 5 + j; idx.push(k, k + 5, k + 1, k + 1, k + 5, k + 6); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat); m.material.side = THREE.DoubleSide; m.userData.keep = true;   // bake() would drop the uvs
      out.push(m);
    }
  };
  if (typeof document === 'undefined') return out;
  label((part.brand ?? '').toUpperCase(), Math.PI / 2, madeBy(part) === 'Maxxis' && !walled ? '#e8c21c' : plain);                       // ahead of the axle when the valve is at the top
  label((part.name ?? '').replace(/,.*$/, '').toUpperCase(), -Math.PI / 2);
  return out;
}

// ---- rims ----
// How deep a rim is from its bead seat to where the spokes go in, in metres: `deep` (mm) in the catalogue, 20.5 for the ordinary ones that don't say.
export const rimDeep = part => (part?.deep ?? 20.5) / 1000;
// Half a rim's outside, from its lip round to the middle of the spoke bed, as [across, out from the axle]. A plain one is a box; a deep one's walls run on down to a narrow nose.
export function rimHalf(part, R, hw) {
  const top = [[-hw + 0.0006, R + 0.0045], [-hw, R + 0.0036], [-hw, R - 0.0066]];
  if (!part?.deep) return [...top, [-hw * 0.96, R - 0.0082], [-hw * 0.78, R - 0.0155], [-hw * 0.4, R - 0.0196], [0, R - 0.0205]];
  const d = rimDeep(part), nose = rimNose(part, hw);
  return [...top, [-hw * 0.985, R - 0.0088], [-(hw + nose) / 2 - hw * 0.05, R - (0.0088 + d - 0.004) / 2], [-nose, R - d + 0.004], [-nose * 0.72, R - d + 0.0012], [0, R - d]];
}
const rimNose = (part, hw) => Math.min(hw * 0.72, part.nose != null ? part.nose / 2000 : 0.0048);
// What is on a deep rim's walls: its maker's name in plain capitals three times round each side (`ink`), and the holes in one that is drilled through.
export function rimWalls(part, R, hw, M, { n = 32, words = true } = {}) {
  const g = new THREE.Group(); if (!part.deep) return g;
  const d = rimDeep(part), nose = rimNose(part, hw), r0 = R - d + 0.005, r1 = R - 0.0095, wall = r => { const t = (r - (R - d + 0.004)) / (d - 0.0128); return nose + (hw * 0.985 - nose) * t + hw * 0.05 * 4 * t * (1 - t); };
  if (part.band != null) for (const sd of [-1, 1]) {                       // a stripe round the wall, by the nose
    const a = [sd * (wall(r0 + 0.0014) + 0.0003), r0 + 0.0014], b = [sd * (wall(r0 + 0.0052) + 0.0003), r0 + 0.0052], geo = new THREE.LatheGeometry((sd < 0 ? [a, b] : [b, a]).map(([x, r]) => new THREE.Vector2(r, x)), 64);
    geo.rotateZ(-Math.PI / 2); const m = M(part.band); put(g, geo, m);
  }
  if (part.holed) for (const sd of [-1, 1]) for (let k = 0; k < n; k++) {  // between the spokes, one in every gap: a dark hole with a bright edge
    const a = (k + 0.5) / n * Math.PI * 2, r = (r0 + r1) / 2 + 0.0012, h = (r1 - r0) * 0.31, tilt = Math.atan2(wall(r + 0.002) - wall(r - 0.002), 0.004);
    const o = new THREE.Group(); o.position.set(sd * (wall(r) + 0.0002), Math.cos(a) * r, Math.sin(a) * r); o.rotation.x = a; g.add(o);
    const q = new THREE.Group(); q.rotation.z = -sd * tilt; o.add(q);
    discX(q, M(0x9a9ea6), h * 1.16, 0.0003, 0, 0, 0, 14); discX(q, M(BLACK), h, 0.0005, sd * 0.0001, 0, 0, 14);
  }
  if (words && typeof document !== 'undefined' && !part.holed) {
    const { tex, aspect } = wordsTexture((part.brand ?? '').toUpperCase(), part.ink ?? (((part.color >> 16 & 255) + (part.color >> 8 & 255) + (part.color & 255)) > 420 ? '#24262a' : '#e9e9e4'));
    const lo = r0 + (part.band != null ? 0.0062 : 0.0012), h = r1 - lo, span = Math.min(1.7, h * aspect / ((lo + r1) / 2)), pos = [], uv = [], idx = [], N = 20;
    for (const sd of [-1, 1]) for (let c = 0; c < 3; c++) {
      const from = pos.length / 3;
      for (let i = 0; i <= N; i++) for (let j = 0; j <= 2; j++) {
        const u = i / N, a = (c + 0.5) / 3 * Math.PI * 2 + (u - 0.5) * span * -sd, r = lo + h * j / 2;
        pos.push(sd * (wall(r) + 0.0004), Math.cos(a) * r, Math.sin(a) * r); uv.push(u, j / 2);
      }
      for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const k = from + i * 3 + j; idx.push(k, k + 3, k + 1, k + 1, k + 3, k + 4); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide, forceSinglePass: true })); m.userData.keep = true; g.add(m);
  }
  return g;
}

// ---- headset ----
// The headset's cups on a head tube from `top` to `bottom` (up: up the steerer), r the head tube's radius. Top: the cup
// pressed into the head tube, standing proud of it, then on a threaded steerer the adjustable cup with its spanner flats, a
// keyed washer and the locknut; on a threadless one a sealed cover (Chris King's with its GripNut ring, a stack headset's
// low cone). Bottom: the cup under the head tube and the crown race on the fork, down to the crown. In the part's colour.
export function headset(part, M, { top, bottom, up, r = 0.021, threaded = true, crown = 0.013 }) {
  const g = new THREE.Group(), c = M(part?.color ?? SILVER), dark = M(BLACK), steel = M(STEEL), king = part?.style === 'king', stack = part?.style === 'stack';
  const at = (p, d) => p.clone().addScaledVector(up, d);
  const own = houseOf(part);
  if (own?.cups) {                                       // the maker's own ornament, round both cups
    const [t, b] = [top, bottom].map(p => { const o = new THREE.Group(); o.position.copy(p); o.quaternion.setFromUnitVectors(UP, up); g.add(o); return o; });
    own.cups({ M, part, m: c, top: t, bottom: b, r });
  }
  const ring = (p, a, b, rad, m, sides = 18) => rod(g, m, rad, at(p, a), at(p, b), sides);
  const spin = (p, prof, m) => turned(g, m, prof, [p.x, p.y, p.z], 20).quaternion.setFromUnitVectors(v(1, 0, 0), up);
  const cup = king ? 0.008 : 0.006;                                                    // the top cup: a lip over the head tube, a waist, a rounded shoulder
  spin(top, [[-0.0045, r - 0.002], [-0.0045, r + 0.0012], [-0.0035, r + 0.002], [-0.0012, r + 0.002], [0, r + 0.001], [cup * 0.45, r + 0.0008], [cup * 0.75, r + 0.0018], [cup - 0.0008, r + 0.0016], [cup, r + 0.0006], [cup, 0]], c);
  ring(top, king ? 0.0079 : 0.0059, king ? 0.0083 : 0.0063, r + 0.0006, dark);         // the seal's shadow line
  if (threaded) {
    ring(top, 0.0065, 0.0145, r - 0.0008, c, 8);                                       // the adjustable cup, its flats
    ring(top, 0.0145, 0.0165, r - 0.0035, steel);                                       // the keyed washer
    ring(top, 0.0165, 0.028, r - 0.0012, king ? c : steel, king ? 18 : 6);              // the locknut (King's GripNut is round)
    if (king) ring(top, 0.021, 0.0225, r - 0.0006, dark);
  } else {
    ring(top, king ? 0.0083 : 0.0063, TOP_STACK, stack ? r - 0.003 : r - 0.0012, c, stack ? 14 : 18);   // the cover
    if (king) ring(top, 0.0104, 0.0114, r - 0.0004, dark);                             // the GripNut's split ring
    if (stack) ring(top, 0.0063, 0.0085, r + 0.0002, c, 18);
  }
  spin(bottom, [[-0.006, 0], [-0.006, r + 0.0006], [-0.0052, r + 0.0016], [-0.003, r + 0.0018], [-0.001, r + 0.0008], [0.0015, r + 0.001], [0.0028, r + 0.002], [0.0042, r + 0.0018], [0.0048, r + 0.001], [0.0048, r - 0.002]], c);                                          // the bottom cup (bottom is further down: up is negative there)
  ring(bottom, -0.0066, -0.006, r + 0.0006, dark);
  ring(bottom, -crown, -0.0066, r - 0.002, steel);                                     // the crown race, down to the crown
  return bake(g);
}

// ---- quill adapter ----
// For a threadless stem on a threaded steerer: a quill down into it, a shoulder the stem sits on, and above that a stub as fat as a
// threadless steerer, which the stem clamps round. top: the shoulder's middle, axis up the steerer, head: where the quill goes
// in out of sight. h: how much stub stands above the shoulder. whole: lying about by itself, with its wedge showing.
export function quillAdapter(part, M, { top = v(0, 0, 0), axis = UP, head = v(0, -0.12, 0), h = 0.041, whole = false } = {}) {
  const g = new THREE.Group(), c = M(part.color), q = part.quill === 1 ? 0.0111 : 0.0127, r = part.top * 0.0127, foot = -top.distanceTo(head);
  const along = prof => turned(g, c, prof, [top.x, top.y, top.z], 20).quaternion.setFromUnitVectors(v(1, 0, 0), axis), at = d => top.clone().addScaledVector(axis, d);
  along([[foot, whole ? 0 : q - 0.0004], [foot, q], [-0.014, q], [-0.0045, r + 0.0012], [-0.0005, r + 0.0012], [0, r + 0.0004], [0.0004, r], [h - 0.001, r], [h, r - 0.001], [h, 0]]);
  rod(g, M(BLACK), 0.0062, at(h - 0.0005), at(h + 0.0005), 12); rod(g, M(STEEL), 0.0036, at(h - 0.0005), at(h + 0.0009), 6);   // the expander bolt
  if (whole) { const w = rod(g, M(STEEL), q, at(foot - 0.026), at(foot - 0.002), 16); w.position.x += 0.0025; }                // the wedge, a little to one side as it grips
  return g;
}

// ---- stem ----
// A stem from `top` (where it meets the steerer, the axis running up the steerer along `axis`) out to
// the bar clamp at `clamp`. A quill dives down into the steerer to the headset at `head` and has a
// small round clamp; a threadless stem wraps the steerer, which stands up through it with spacers
// and a top cap, and holds the bar with a bolted faceplate, bigger for a 31.8 mm bar.
// A quill's make: forged (Nitto, Cinelli, Kalloy: one polished piece), tube (Velo Orange) or, the rest, welded, as 90s
// mountain bike stems were. bolts: at a quill's bar clamp; window: a threadless stem's
// faceplate is open in the middle. By eye from photos, the threadless ones' plates from memory.
const STEM = {
  'kalloy-quill': { make: 'forged' }, 'kalloy-quill-1': { make: 'forged' }, 'nitto-technomic': { make: 'forged' }, 'nitto-technomic-26': { make: 'forged' },
  'nitto-dirt-drop': { make: 'forged' }, 'velo-orange-quill-31': { make: 'tube' }, 'syncros-cattle-prod': { bolts: 2 }, 'answer-atac': { hanger: true },
  'salsa-moto': { cap: 0xd4a73a }, 'ritchey-4-axis': { window: true }, 'salsa-guide': { window: true },
};
// adapter: a threadless stem on a quill adapter, which is drawn by itself.
// A sprung stem's extension: two pairs of flat arms, one over the other, from a block on the steerer to one behind the bar, with a rubber between them that they squeeze.
// The bar stays level as it goes down. e(t): a point along the extension.
function hinged(g, M, part, c, e, at, side, down, out) {
  const steel = M(STEEL), block = (t0, t1, w, h) => loft(g, c, [[e(t0), w, h], [e((t0 + t1) / 2), w, h * 0.96], [e(t1), w, h * 0.9]], side, 3.2, 16);
  block(0.06, 0.3, 0.021, 0.036); block(0.82, 1.04, 0.021, 0.032);
  for (const k of [-1, 1]) {
    const a = at(e(0.26), down, k * 0.0105), b = at(e(0.87), down, k * 0.0098);
    for (const s of [-1, 1]) { const w = at(a, side, s * 0.0132), z = at(b, side, s * 0.0132); bar(g, c, 0.0098, 0.0036, w, z, side); for (const p of [w, z]) { rod(g, c, 0.0056, at(p, side, -0.0018), at(p, side, 0.0018), 14); rod(g, steel, 0.0033, at(p, side, s * 0.0016), at(p, side, s * 0.003), 6); } }
  }
  rod(g, M(part.accent ?? 0xb9442e), 0.0078, at(e(0.4), down, 0.0045), at(e(0.72), down, -0.0045), 16);
}
export function stem(part, M, { top = v(0, 0, 0), clamp = v(0, 0.02, 0.1), axis = UP, head = v(0, -0.06, 0), headset = false, adapter = false } = {}) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), steel = M(STEEL), dark = M(BLACK);
  const barR = part.clamp / 2000 + 0.004;
  const out = clamp.clone().sub(top).normalize();
  // Looks from photos: a quill by its make (STEM, above) with a clamp pinched by a bolt underneath; a threadless stem has a split steerer clamp with two pinch bolts at the back and a
  // faceplate with two or four bolts.
  const own = houseOf(part);
  const at = (p, ...ds) => { const q = p.clone(); for (let i = 0; i < ds.length; i += 2) q.addScaledVector(ds[i], ds[i + 1]); return q; };
  const side = v(1, 0, 0), down = side.clone().cross(out).normalize();       // down: under the extension
  const bolt = (p, d, r = 0.0032) => { rod(g, steel, r, p, at(p, d, 0.003), 6); rod(g, dark, r * 0.5, at(p, d, 0.0028), at(p, d, 0.0032), 6); };
  if (part.kind === 'quill') {
    const { make = 'welded', bolts = 1, cap, hanger } = STEM[pid(part)] ?? {}, forged = make === 'forged', q = part.steerer === 1 ? 0.0111 : 0.0127;   // the quill's radius: 22.2 or 25.4 mm
    const neck = at(clamp, out, -barR * 0.8), e = t => top.clone().lerp(neck, t), m = forged || make === 'tube' || own?.neck ? c : M(SILVER);
    rod(g, m, q, at(head, axis, -0.01), at(top, axis, -0.012), 14);                                  // the quill, down into the steerer
    if (!headset) rod(g, steel, 0.017, head, at(head, axis, 0.012), 12);                            // headset locknut (the bike draws its own headset)
    const lid = d => { rod(g, dark, 0.0062, at(top, axis, d - 0.001), at(top, axis, d + 0.0004), 12); rod(g, steel, 0.0036, at(top, axis, d - 0.001), at(top, axis, d + 0.0008), 6); };   // the expander bolt in its recess
    const boss = (prof, col = c) => turned(g, col, prof, [top.x, top.y, top.z], 18).quaternion.setFromUnitVectors(v(1, 0, 0), axis);
    if (part.drilled) {                     // drillium: the extension with a row of holes right through it, side to side
      boss([[-0.05, q - 0.0004], [-0.022, q + 0.0011], [0.0055, q + 0.0014], [0.0105, q + 0.0002], [0.012, q - 0.0028], [0.012, 0]]); lid(0.012);
      const d = neck.clone().sub(top), u = d.clone().normalize(), w = down.clone(), n = 5, P = (t, k) => { const q = at(top, d, t, w, k); return [q.z, q.y]; };
      plateYZ(g, c, [P(0, -0.0118), P(1, -0.0098), P(1, 0.0098), P(0, 0.0118)], 0, 0.017, Array.from({ length: n }, (_, i) => { const t = 0.27 + i * 0.6 / (n - 1); return [...P(t, 0), 0.0058 - 0.001 * t, 0.0058 - 0.001 * t, 0]; }));
    } else if (own?.neck) {
      boss([[-0.05, q - 0.0004], [-0.022, q + 0.0011], [-0.008, q + 0.0014], [-0.008, 0]]);
      own.neck({ g, M, part, c, at, top, neck, out, axis, side });
    } else if (part.cush) {                 // sprung: the upright tube, and an extension that hinges on it (hinged, below)
      boss([[-0.0235, q], [-0.0235, 0.0148], [-0.0225, 0.0156], [0.0185, 0.0156], [0.0195, 0.0148], [0.0195, 0]]); lid(0.0195); hinged(g, M, part, c, e, at, side, down, out);
    } else if (forged) {                    // forged and polished in one piece: the quill runs up into a rounded corner, the extension slims toward the clamp
      boss([[-0.05, q - 0.0004], [-0.022, q + 0.0011], [0.0055, q + 0.0014], [0.0105, q + 0.0002], [0.012, q - 0.0028], [0.012, 0]]); lid(0.012);
      const dip = part.rise > 20 ? 0.011 : 0;   // a steep one leaves the quill lower down, clear of the bolt
      loft(g, c, [[at(top, axis, -0.0035 - dip), 0.0225, 0.03 - dip], [at(top, out, 0.017, axis, -0.0022 - dip * 0.6), 0.0205, 0.0255 - dip * 0.3], [at(top, out, 0.03, axis, -0.0008 - dip * 0.2), 0.0185, 0.0212], [e(0.55), 0.0168, 0.0178], [e(0.82), 0.0172, 0.0172], [e(1.1), 0.022, 0.019]], side, 2.2, 18);
    } else if (make === 'tube') {           // one straight tube laid across the top of the quill and cut off square behind it, the bolt standing on top
      rod(g, c, 0.0145, at(top, out, -0.024), at(neck, out, 0.004), 20);
      rod(g, dark, 0.0118, at(top, out, -0.0246), at(top, out, -0.0238), 16);
      rod(g, c, 0.0062, at(top, axis, 0.012), at(top, axis, 0.0205), 14); rod(g, dark, 0.0032, at(top, axis, 0.0202), at(top, axis, 0.0208), 6);
      rod(g, c, q + 0.0012, at(top, axis, -0.021), at(top, axis, -0.01), 16);
    } else {                                // welded: an upright tube, the extension's bigger tube butted to it with a bead of weld, and a cap on top
      const rb = 0.0156, H = 0.0182;
      boss([[-0.0235, q], [-0.0235, rb - 0.0008], [-0.0225, rb], [0.0185, rb], [0.0195, rb - 0.0008], [0.0195, 0]]);
      if (cap) boss([[0.0195, rb + 0.0004], [0.0215, rb + 0.0004], [0.0232, rb - 0.002], [0.0236, 0]], M(cap));
      lid(cap ? 0.0236 : 0.0195);
      loft(g, c, [[e(0.04), 0.0285, 2 * H], [e(0.3), 0.029, 2 * H - 0.0015], [e(0.7), 0.0295, 0.0325], [e(1.06), 0.03, 0.031]], side, 2.1, 18);
      if (FINE) {                           // the weld, where the one tube meets the other
        const ring = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, x = 0.0143 * Math.cos(a); return at(top, side, x, down, H * Math.sin(a), out, Math.sqrt(rb * rb - x * x) + 0.0004); });
        put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 56, 0.0015, 6, true), c);
      }
      if (hanger) {                         // the front brake cable's guide under the extension
        const p = at(e(0.33), down, H - 0.002);
        put(g, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p, at(p, out, -0.004, down, 0.013), at(p, out, 0.009, down, 0.021)), 10, 0.0031, 8), c);
      }
    }
    const W = bolts > 1 ? 0.019 : 0.0175;                                                             // bar clamp
    turned(g, c, [[-W, barR - 0.004], [-W, barR + 0.0008], [-W + 0.0017, barR + 0.002], [W - 0.0017, barR + 0.002], [W, barR + 0.0008], [W, barR - 0.004]], [clamp.x, clamp.y, clamp.z], 18);
    for (const x of bolts > 1 ? [-0.0105, 0.0105] : [0]) {                                             // the pinch ears under it, split between, and their bolt
      const ear = at(clamp, down, barR + 0.0045, side, x), r = bolts > 1 ? 0.0056 : 0.0062;
      rod(g, c, r, at(ear, out, -0.0085), at(ear, out, -0.0007), 14); rod(g, c, r, at(ear, out, 0.0007), at(ear, out, 0.0075), 14);
      const root = box(g, c, [r * 1.9, 0.007, 0.0145], [0, 0, 0]); root.position.copy(at(ear, down, -0.0045, out, -0.0008)); root.quaternion.setFromUnitVectors(v(0, 0, 1), out);
      const slit = at(ear, down, -0.0042); box(g, dark, [r * 1.92, 0.0072, 0.0013], [slit.x, slit.y, slit.z]).quaternion.copy(root.quaternion);
      bolt(at(ear, out, 0.0068), out, 0.0036);
    }
  } else {
    const h = 0.04, big = part.clamp > 30;
    if (!adapter) rod(g, steel, 0.0145, head, top.clone().addScaledVector(axis, h / 2 + 0.005), 12);              // the steerer, up through the stem
    if (!headset) for (let k = 0; k < 2; k++) rod(g, dark, 0.017, head.clone().lerp(top, 0.3 + k * 0.3), head.clone().lerp(top, 0.3 + k * 0.3).addScaledVector(axis, 0.008), 12);   // spacers (the bike draws its own)
    rod(g, c, 0.019, top.clone().addScaledVector(axis, -h / 2), top.clone().addScaledVector(axis, h / 2), 14);   // the clamp round the steerer
    rod(g, dark, 0.016, top.clone().addScaledVector(axis, h / 2), top.clone().addScaledVector(axis, h / 2 + 0.006), 12);   // top cap
    rod(g, steel, 0.004, at(top, axis, h / 2 + 0.005), at(top, axis, h / 2 + 0.0075), 6);           // its bolt
    const aft = side.clone().cross(axis).normalize(); if (aft.dot(out) > 0) aft.negate();            // straight back, square to the steerer
    const back = at(top, aft, 0.019), lean = new THREE.Quaternion().setFromUnitVectors(UP, axis);
    for (const e of [-1, 1]) box(g, c, [0.0085, h * 0.94, 0.009], [e * 0.0052, back.y, back.z]).quaternion.copy(lean);   // the two lips, split between
    box(g, dark, [0.0019, h * 0.9, 0.0088], [0, back.y, back.z]).quaternion.copy(lean);
    for (const k of [-1, 1]) for (const e of [-1, 1]) bolt(at(back, axis, k * h * 0.25, side, e * 0.0088, aft, 0.0005), side.clone().multiplyScalar(e), 0.003);   // pinch bolts
    const neck = clamp.clone().addScaledVector(out, -barR);
    const e = t => top.clone().lerp(neck, t), H = big ? 0.033 : 0.028;                               // the extension
    if (own?.neck) own.neck({ g, M, part, c, at, top, neck, clamp, out, axis, side, down });
    else if (part.cush) hinged(g, M, part, c, e, at, side, down, out);
    else loft(g, c, [[e(0.1), 0.029, 0.036], [e(0.35), 0.0265, H], [e(0.7), 0.0265, H], [e(1.02), 0.033, H + 0.002]], side, 3.4, 18);
    if (FINE && pid(part) === 'paul-boxcar') for (const s of [-1, 1]) rae(g, M(inkOn(part.color ?? SILVER)), 0.0054, at(e(0.545), side, s * 0.01325), out.clone().multiplyScalar(-s), side.clone().multiplyScalar(s));      // along both sides
    // The bar clamp: the stem's own half behind the bar, a separate faceplate in front with a gap above and below.
    const W = big ? 0.046 : 0.038, R = barR + 0.0025, seat = new THREE.Quaternion().setFromUnitVectors(v(0, 0, 1), out), hug = (a0, a1, r0, r1, w, x = 0) => {
      const q = [], n = FINE ? 14 : 6;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; q.push(new THREE.Vector2(Math.cos(a) * r1, Math.sin(a) * r1)); }
      for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; q.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)); }
      const geo = new THREE.ExtrudeGeometry(new THREE.Shape(q), { depth: w - 0.002, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelOffset: -0.001, bevelSegments: FINE ? 2 : 1 });
      geo.translate(0, 0, -w / 2 + 0.001); geo.rotateY(-Math.PI / 2);                               // shape x runs forward, y up
      put(g, geo, c, [clamp.x + x, clamp.y, clamp.z]).quaternion.copy(seat);
    };
    hug(Math.PI / 2 + 0.06, Math.PI * 1.5 - 0.06, barR - 0.004, R, W);
    if (STEM[pid(part)]?.window && FINE) { for (const [a, b] of [[-1.42, -0.62], [0.62, 1.42]]) hug(a, b, barR - 0.004, R + 0.001, W); for (const e2 of [-1, 1]) hug(-0.7, 0.7, barR - 0.004, R + 0.001, 0.0085, e2 * (W / 2 - 0.00425)); }   // a plate with a window cut in the middle
    else hug(-Math.PI / 2 + 0.12, Math.PI / 2 - 0.12, barR - 0.004, R + 0.001, W);
    for (const e2 of big ? [-1, 1] : [0]) for (const k of [-1, 1]) {                                // the bolts, each in its own lug: four, or two on a stem for a thinner bar
      const p = at(clamp, side, e2 * (W / 2 - 0.0065), down, k * (R + 0.0012), out, 0.001);
      rod(g, c, 0.0056, at(p, out, -0.009), at(p, out, -0.0008), 14); rod(g, c, 0.0056, p, at(p, out, 0.0075), 14);
      bolt(at(p, out, 0.0066), out, 0.0036);
    }
  }
  return bake(g);
}

// A bike light, pointing along +z. The origin is where it mounts: the middle of the bar for a bar light
// (the lamp sits on top of it), the front of the crown for a dynamo lamp, the front of the helmet for a
// headlamp. The lens is its own mesh with a plain bright material (userData.lens), so it can glow after
// dark; an empty object at the front of the lens (userData.beam) is where the beam comes from.
// Each is after photos of the real one, by eye: see the styles below.
export function lamp(part, M) {
  const g = new THREE.Group(), glass = new THREE.Group(), c = M(part.color ?? BLACK), steel = M(STEEL), dark = M(0x121315), lens = new THREE.MeshBasicMaterial({ color: 0xdfe3e8 });
  // Round things pointing ahead: a profile of [z, radius] round the point (x, y).
  const round = (o, m, prof, x, y, seg = 28) => turned(o, m, prof, [x, y, 0], seg, [0, -Math.PI / 2, 0]);
  // The clamp round the bar, with its screw and a neck up to the lamp.
  const mount = (y, z = 0, m = c, w = 0.015) => {
    turned(g, m, [[-w / 2, 0.015], [-w / 2, 0.0185], [-w / 2 + 0.001, 0.0195], [w / 2 - 0.001, 0.0195], [w / 2, 0.0185], [w / 2, 0.015]], [0, 0, 0], 24);
    box(g, m, [w * 0.8, 0.012, 0.01], [0, -0.004, -0.021]); rod(g, steel, 0.003, v(0, -0.014, -0.021), v(0, 0.007, -0.021), 8);
    if (y > 0.018) loft(g, m, [[v(0, 0.014, z * 0.4), w, 0.022], [v(0, y, z), w * 0.85, 0.018]], v(1, 0, 0), 4, 12);
  };
  const leds = (list, r, z) => { for (const [x, y] of list) round(glass, lens, [[z - 0.002, 0], [z - 0.002, r], [z, r * 0.8], [z + r * 0.35, 0]], x, y, 12); };
  const bend = (o, m, pts, w, t) => loft(o, m, pts.map(p => [p, w, t]), v(1, 0, 0), 7, 8);              // a flat strap along pts
  let front;
  if (LAMPS[part.style]) front = LAMPS[part.style]({ g, glass, lens, c, steel, dark, round, mount, bend, M, part });
  else if (part.style === 'halogen') {            // Cateye's HL-500: a long moulded body, small at the back, opening to an oval lens
    const y = 0.043;
    loft(g, c, [[v(0, y - 0.002, -0.052), 0.03, 0.03], [v(0, y - 0.002, -0.046), 0.038, 0.036], [v(0, y - 0.001, 0.0), 0.043, 0.039], [v(0, y, 0.034), 0.058, 0.046], [v(0, y, 0.052), 0.063, 0.05]], v(1, 0, 0), 3, 24, 0.03);
    loft(g, dark, [[v(0, y, 0.049), 0.066, 0.053], [v(0, y, 0.057), 0.066, 0.053]], v(1, 0, 0), 3, 24, 0.02);
    loft(glass, lens, [[v(0, y, 0.056), 0.058, 0.045], [v(0, y, 0.0595), 0.057, 0.044], [v(0, y, 0.062), 0.044, 0.033]], v(1, 0, 0), 3, 24, 0.05);
    box(g, M(0xb8352c), [0.01, 0.003, 0.014], [0, y + 0.0205, 0.006]);                                 // the switch
    for (const x of [-1, 1]) for (let i = 0; i < 4; i++) box(g, dark, [0.0015, 0.018, 0.0025], [x * 0.0205, y - 0.002, -0.036 + i * 0.006]);   // the grip on the battery door
    mount(0.024, 0.004); front = [0, y, 0.062];
  } else if (part.style === 'pair') {        // NiteRider's Digital Pro 12: two lamps, a wide and a narrow, in one housing
    const y = 0.041;
    loft(g, c, [[v(0, y, -0.03), 0.05, 0.026], [v(0, y, -0.024), 0.07, 0.036], [v(0, y, 0.026), 0.088, 0.045], [v(0, y, 0.032), 0.088, 0.045]], v(1, 0, 0), 4, 28, 0.03);
    for (const x of [-0.0215, 0.0215]) {
      round(g, c, [[0.03, 0.0185], [0.036, 0.0205], [0.039, 0.0205], [0.039, 0.0182], [0.034, 0.0165]], x, y);
      round(glass, lens, [[0.033, 0], [0.033, 0.0175], [0.0355, 0.0172], [0.0375, 0.01], [0.038, 0]], x, y);
    }
    for (let i = -2; i <= 2; i++) box(g, c, [0.056, 0.005, 0.0022], [0, y + 0.0205, 0.004 + i * 0.006]);
    rod(g, dark, 0.003, v(0, y - 0.006, -0.03), v(0, y - 0.006, -0.042), 8);                       // the cable's plug, no battery (Finn)
    mount(0.022, 0.002); front = [0, y, 0.04];
  } else if (part.style === 'hid') {         // Light & Motion's ARC: a bell of a head on a slim neck
    const y = 0.043;
    round(g, c, [[-0.036, 0], [-0.036, 0.0125], [-0.034, 0.0145], [-0.012, 0.0155], [0.002, 0.0195], [0.018, 0.0265], [0.026, 0.0275], [0.028, 0.0265], [0.028, 0.0245], [0.022, 0.023]], 0, y);
    for (const z of [-0.028, -0.022, -0.016]) round(g, c, [[z - 0.0012, 0.013], [z - 0.0012, 0.0178], [z + 0.0012, 0.0178], [z + 0.0012, 0.013]], 0, y);
    round(glass, lens, [[0.021, 0], [0.021, 0.0238], [0.024, 0.0232], [0.0262, 0.013], [0.0268, 0]], 0, y);
    rod(g, dark, 0.0028, v(0, y - 0.004, -0.035), v(0, y - 0.006, -0.046), 8);
    mount(0.03, -0.006); front = [0, y, 0.029];
  } else if (part.style === 'block') {       // Lezyne's Macro Drive: a machined alloy bar, two lenses, a rubber strap
    const y = 0.041;
    loft(g, c, [[v(0, y, -0.056), 0.032, 0.022], [v(0, y, -0.052), 0.04, 0.029], [v(0, y, 0.044), 0.044, 0.031], [v(0, y, 0.05), 0.043, 0.03]], v(1, 0, 0), 5.5, 28, 0.03);
    for (let i = 0; i < 6; i++) for (const x of [-1, 1]) box(g, dark, [0.0025, 0.017, 0.0022], [x * 0.0205, y, 0.036 - i * 0.0055]);   // cooling slots
    loft(g, dark, [[v(0, y, 0.0485), 0.039, 0.025], [v(0, y, 0.0512), 0.038, 0.024]], v(1, 0, 0), 4.5, 24, 0.02);
    for (const x of [-0.0095, 0.0095]) round(glass, lens, [[0.05, 0], [0.05, 0.0092], [0.0535, 0.0088], [0.0555, 0.005], [0.056, 0]], x, y, 20);
    round(g, steel, [[0.0, 0], [0.0, 0.0065], [0.0012, 0.006], [0.0012, 0]], 0, 0).position.set(0, y + 0.0158, 0.024);   // (turned up, below)
    g.children.at(-1).rotation.set(0, 0, Math.PI / 2);
    box(g, M(0x3a8be0), [0.005, 0.0012, 0.005], [0, y + 0.0172, 0.024]);
    loft(g, dark, [[v(0, 0.029, 0.018), 0.026, 0.005], [v(0, 0.026, -0.03), 0.026, 0.005]], v(1, 0, 0), 5, 12);   // the cradle and its strap
    turned(g, dark, [[-0.009, 0.0148], [-0.009, 0.0185], [0.009, 0.0185], [0.009, 0.0148]], [0, 0, 0], 24);
    loft(g, dark, [[v(0, 0.014, 0), 0.018, 0.026], [v(0, 0.028, 0), 0.022, 0.032]], v(1, 0, 0), 4, 12);
    bend(g, dark, [v(0, 0.01, -0.0185), v(0, -0.012, -0.021), v(0, -0.03, -0.018)], 0.012, 0.003);
    front = [0, y, 0.056];
  } else if (part.style === 'drum') {        // Lupine's Betty R: one fat finned head with seven lamps in it
    const y = 0.052;
    round(g, c, [[-0.012, 0], [-0.012, 0.026], [-0.01, 0.0275], [0.006, 0.0285], [0.01, 0.0315], [0.021, 0.0325], [0.0235, 0.0315], [0.0235, 0.029], [0.0185, 0.0285], [0.0185, 0]], 0, y, 36);
    for (let i = -4; i <= 4; i++) box(g, c, [0.0022, 2 * Math.sqrt(0.0265 ** 2 - (i * 0.0055) ** 2), 0.012], [i * 0.0055, y, -0.017]);   // fins
    round(g, steel, [[0.0182, 0], [0.0182, 0.0282], [0.019, 0.0282], [0.019, 0]], 0, y);
    leds([[0, y], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * 0.0176, y + Math.sin(i * Math.PI / 3) * 0.0176])], 0.0082, 0.021);
    for (const x of [-1, 1]) loft(g, c, [[v(x * 0.012, 0.018, 0), 0.004, 0.016], [v(x * 0.0135, 0.03, 0.002), 0.004, 0.014]], v(1, 0, 0), 4, 10);
    mount(0.024, 0.0); front = [0, y, 0.025];
  } else if (part.style === 'can') {         // Sinewave's Beacon: a plain machined can with a flange at each end, on a silver bracket
    const y = 0.045;
    round(g, c, [[-0.03, 0], [-0.03, 0.021], [-0.0285, 0.0225], [-0.025, 0.0225], [-0.024, 0.0195], [0.016, 0.0195], [0.017, 0.0225], [0.025, 0.0225], [0.0265, 0.0215], [0.0265, 0.0195], [0.021, 0.019]], 0, y, 32);
    round(g, steel, [[0.0205, 0], [0.0205, 0.0192], [0.0213, 0.0192], [0.0213, 0]], 0, y);
    leds([[-0.0065, y + 0.005], [0.0065, y + 0.005], [0, y - 0.0075]], 0.0062, 0.0235);
    round(g, dark, [[-0.0325, 0], [-0.0325, 0.006], [-0.03, 0.007]], 0, y - 0.006, 14);                 // the port in its back
    mount(0.027, -0.003, steel, 0.013); front = [0, y, 0.027];
  } else if (part.style === 'band' || part.style === 'stick' || part.style === 'spot' || part.style === 'porch' || part.style === 'moon') {   // worn on the head
    const elastic = M(0x2a2a2e);
    // the strap, level round the rider's cap (its middle 11.5 cm back from the lamp)
    turned(g, elastic, [[-0.01, 0.114], [-0.01, 0.1168], [0.01, 0.1168], [0.01, 0.114], [-0.01, 0.114]], [0, 0, -0.115], 36, [0, 0, Math.PI / 2]);
    turned(g, part.style === 'band' ? c : M(0x7d8288), [[-0.0022, 0.1165], [-0.0022, 0.1174], [0.0022, 0.1174], [0.0022, 0.1165]], [0, 0, -0.115], 36, [0, 0, Math.PI / 2]);   // the stripe woven in it
    if (part.style === 'stick') {            // Exposure's Joystick: a slim machined torch in a clip
      const y = 0.022;
      round(g, c, [[-0.062, 0], [-0.062, 0.009], [-0.06, 0.0105], [-0.02, 0.0112], [0.012, 0.0115], [0.02, 0.0135], [0.032, 0.0138], [0.033, 0.0128], [0.033, 0.0115], [0.03, 0.011]], 0, y);
      for (const z of [0.016, 0.0205, 0.025]) round(g, c, [[z - 0.001, 0.012], [z - 0.001, 0.0148], [z + 0.001, 0.0148], [z + 0.001, 0.012]], 0, y);
      round(glass, lens, [[0.029, 0], [0.029, 0.0112], [0.0305, 0.011], [0.032, 0]], 0, y, 20);
      round(g, M(0xd23a2e), [[-0.0635, 0], [-0.0635, 0.006], [-0.061, 0.007]], 0, y, 14);              // the red button on its tail
      loft(g, elastic, [[v(0, 0.0, -0.006), 0.02, 0.03], [v(0, 0.012, -0.012), 0.014, 0.03]], v(1, 0, 0), 4, 12);
      front = [0, y, 0.034];
    } else if (part.style === 'porch') {     // a round frosted glass in a brass rim, like the light by a door
      loft(g, elastic, [[v(0, 0, -0.003), 0.052, 0.03], [v(0, 0, 0.004), 0.048, 0.03]], v(1, 0, 0), 3.2, 20);
      round(g, c, [[0.003, 0], [0.003, 0.0195], [0.0055, 0.0222], [0.0165, 0.0228], [0.018, 0.022]], 0, 0, 32);
      round(g, M(0xb98d3e), [[0.0165, 0.0218], [0.0168, 0.0238], [0.0196, 0.0242], [0.0212, 0.023], [0.0212, 0.0206]], 0, 0, 32);
      round(glass, lens, [[0.0195, 0.0208], [0.0222, 0.0192], [0.0246, 0.0138], [0.0258, 0.0068], [0.0262, 0]], 0, 0, 30);
      rod(g, dark, 0.0034, v(0, 0.021, 0.0105), v(0, 0.0246, 0.0105), 12); front = [0, 0, 0.029];
    } else if (part.style === 'moon') {      // one big polished dish with the lamp deep in it, finned behind
      loft(g, elastic, [[v(0, 0, -0.003), 0.056, 0.032], [v(0, 0, 0.004), 0.05, 0.032]], v(1, 0, 0), 3.2, 20);
      round(g, dark, [[0.003, 0], [0.003, 0.0205], [0.0205, 0.0215]], 0, 0, 32);
      for (const z of [0.0055, 0.0095, 0.0135]) round(g, c, [[z - 0.0011, 0.019], [z - 0.0011, 0.0246], [z + 0.0011, 0.0246], [z + 0.0011, 0.019]], 0, 0, 32);
      round(g, c, [[0.0165, 0.019], [0.0165, 0.0252], [0.0178, 0.0262], [0.0252, 0.0262], [0.0264, 0.0252], [0.0264, 0.0236]], 0, 0, 36);
      round(g, M(0xd9dde2), [[0.0262, 0.0238], [0.0238, 0.0196], [0.0214, 0.0138], [0.02, 0.0074]], 0, 0, 32);
      round(glass, lens, [[0.0198, 0.0078], [0.0216, 0.0068], [0.0228, 0.004], [0.0232, 0]], 0, 0, 20);
      rod(g, dark, 0.0038, v(0.0, 0.0205, 0.0095), v(0, 0.0262, 0.0095), 12); front = [0, 0, 0.029];
    } else {
      const spot = part.style === 'spot', w = spot ? 0.058 : 0.056, h = spot ? 0.036 : 0.034;
      loft(g, elastic, [[v(0, 0, -0.003), w * 0.92, h * 0.86], [v(0, 0, 0.004), w * 0.9, h * 0.84]], v(1, 0, 0), 3.2, 20);                              // the plate against the forehead
      loft(g, c, [[v(0, 0, 0.004), w * 0.94, h * 0.92], [v(0, 0, 0.009), w, h], [v(0, 0, 0.02), w * 0.95, h * 0.95], [v(0, 0, 0.0255), w * 0.78, h * 0.76]], v(1, 0, 0), spot ? 3.4 : 2.3, 24, 0.03);
      round(g, dark, [[0.024, 0], [0.0262, 0.0095], [0.028, 0.0105], [0.028, 0.009], [0.0265, 0.0085]], spot ? 0.01 : 0, 0, 20);
      if (spot) { round(glass, lens, [[0.0262, 0], [0.0262, 0.0086], [0.0282, 0.006], [0.0287, 0]], 0.01, 0, 18); leds([[-0.0125, 0.004], [-0.0125, -0.006]], 0.0036, 0.0275); }
      else leds([[-0.0045, 0.0035], [0.0045, 0.0035], [0, -0.0045]], 0.0032, 0.0275);                                                                                          // three little LEDs
      box(g, dark, [0.013, 0.003, 0.008], [spot ? -0.008 : 0, h / 2, 0.013]);                       // the button on top
      front = [0, 0, 0.029];
    }
  } else {                                   // dynamo: Soubitez's chromed bowl on a bracket off the crown, its glass ribbed
    const y = 0.026, z = 0.03;
    bend(g, steel, [v(0, -0.004, -0.002), v(0, -0.002, 0.008), v(0, 0.004, 0.02), v(0, 0.012, 0.028)], 0.014, 0.0028);
    rod(g, steel, 0.0045, v(0, -0.004, 0.0), v(0, -0.004, 0.006), 6);
    round(g, c, [[z - 0.032, 0], [z - 0.031, 0.006], [z - 0.024, 0.015], [z - 0.01, 0.0235], [z + 0.006, 0.0275], [z + 0.014, 0.0285], [z + 0.0155, 0.0295], [z + 0.019, 0.0295], [z + 0.0205, 0.0285], [z + 0.0205, 0.0262], [z + 0.016, 0.026]], 0, y, 32);
    round(glass, lens, [[z + 0.014, 0], [z + 0.014, 0.0262], [z + 0.018, 0.0258], [z + 0.0215, 0.014], [z + 0.0225, 0]], 0, y);
    for (let i = -3; i <= 3; i++) { const x = i * 0.0064, h = Math.sqrt(0.0245 ** 2 - x * x); box(g, M(0xb7bec6), [0.0011, 2 * h, 0.0022], [x, y, z + 0.0212 - x * x * 8]); }   // the ribs in the glass
    rod(g, dark, 0.0035, v(0, y + 0.02, z - 0.014), v(0, y + 0.026, z - 0.016), 8);
    front = [0, y, z + 0.024];
  }
  const out = bake(g), lit = bake(glass);
  lit.traverse(o => { if (o.isMesh) o.userData.lens = true; });
  out.add(...lit.children);
  const beam = new THREE.Object3D();
  beam.position.set(...front);
  beam.userData.beam = true;
  out.add(beam);
  return out;
}

// A bottle dynamo: a chromed bottle standing beside the fork blade, its knurled roller up at the tyre's sidewall, on a sprung arm.
export function bottleDynamo(part, M) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), dark = M(BLACK), steel = M(STEEL), up = [0, 0, Math.PI / 2];
  turned(g, c, [[-0.046, 0], [-0.046, 0.009], [-0.044, 0.0115], [-0.036, 0.016], [-0.032, 0.0175], [0.004, 0.0175], [0.01, 0.0165], [0.017, 0.0105], [0.026, 0.0085], [0.032, 0.008]], [0, 0, 0], 24, up);
  turned(g, dark, [[-0.0285, 0.0172], [-0.0285, 0.0181], [-0.02, 0.0181], [-0.02, 0.0172]], [0, 0, 0], 24, up);
  turned(g, steel, [[0.032, 0], [0.032, 0.0095], [0.033, 0.0105], [0.043, 0.0105], [0.044, 0.0095], [0.044, 0]], [0, 0, 0], 20, up);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(g, steel, [0.0016, 0.0095, 0.0016], [Math.cos(a) * 0.0106, 0.038, Math.sin(a) * 0.0106], [0, -a, 0]); }   // the roller's knurl
  loft(g, steel, [[v(0.002, 0, 0.013), 0.014, 0.004], [v(0.007, 0.002, 0.022), 0.016, 0.005], [v(0.012, 0.002, 0.027), 0.012, 0.005]], v(0, 1, 0), 4, 10);   // the sprung bracket to the blade
  rod(g, steel, 0.0035, v(0.006, 0.013, 0.02), v(0.006, -0.01, 0.02), 8);
  rod(g, dark, 0.0018, v(0, -0.046, 0), v(0.006, -0.056, -0.004), 6);                               // the wire's tail
  return bake(g);
}

// ---- small hardware (2026-12-20) ----
// A seatpost clamp round the top of the seat tube: origin on the tube's axis at its top, the tube along -y, the bike's
// back towards -z. r is the seat tube's radius. 'binder': the frame's own ears and a bolt; 'bolt': a collar with its bolt
// at the back; 'qr': a collar with a cam lever lying round its left side (in the accent colour, Paul's two-tones).
export function seatCollar(part, M, { r = 0.016 } = {}) {
  const g = new THREE.Group(), m = M(part.color ?? SILVER), dark = M(BLACK), R = r + 0.0025, h = part.style === 'binder' ? 0.012 : 0.016;
  put(g, new THREE.CylinderGeometry(R, R, h, 20, 1, true), m, [0, -h / 2, 0]);
  houseOf(part)?.collar?.(g, { M, part, m, R, h });
  put(g, new THREE.TorusGeometry(R, 0.0012, 4, 20), m, [0, 0, 0], [Math.PI / 2, 0, 0]);          // the rounded top edge
  put(g, new THREE.TorusGeometry(R, 0.0012, 4, 20), m, [0, -h, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) box(g, m, [0.003, h * 0.9, 0.011], [s * 0.0035, -h / 2, -R - 0.004]);   // the ears, split between
  if (part.style === 'qr') {
    const lever = M(part.accent ?? part.color ?? SILVER);
    rod(g, m, 0.0045, v(-0.008, -h / 2, -R - 0.007), v(0.009, -h / 2, -R - 0.007), 10);            // the cam
    const sh = new THREE.Shape();                                                                  // the lever, curved round the left side
    sh.moveTo(0, -0.004); sh.lineTo(0.034, -0.0025); sh.quadraticCurveTo(0.04, 0, 0.034, 0.0025); sh.lineTo(0, 0.004); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 1 });
    geo.rotateX(Math.PI / 2); geo.rotateY(-Math.PI / 2 + 0.35);
    put(g, geo, lever, [0.011, -h / 2 + 0.0015, -R - 0.008]);
  } else {
    rod(g, M(STEEL), 0.0022, v(-0.009, -h / 2, -R - 0.004), v(0.009, -h / 2, -R - 0.004), 6);      // the bolt across the ears
    discX(g, part.style === 'binder' ? M(STEEL) : m, 0.0042, 0.004, 0.011, -h / 2, -R - 0.004, 6);   // its head, a socket in it
    discX(g, dark, 0.0018, 0.0012, 0.0132, -h / 2, -R - 0.004, 6);
    discX(g, M(STEEL), 0.0038, 0.003, -0.0105, -h / 2, -R - 0.004, 6);                             // the nut
  }
  return bake(g);
}

// A wheel's skewer: origin at the hub's centre, the axle along x, half the hub's width either side. On the left (+x), a
// quick release's cam and its lever, lying along `dir` (a direction in the y-z plane: up the fork blade or the stay);
// on the right, the nut. A bolt-on skewer has a hex each side.
export function skewer(part, M, { half = 0.05, dir = v(0, 1, -0.4) } = {}) {
  const g = new THREE.Group(), m = M(part.color ?? SILVER), lever = M(part.accent ?? part.color ?? SILVER), d = dir.clone().setX(0).normalize();
  if (part.style === 'qr') {
    discX(g, m, 0.0072, 0.009, half + 0.0045, 0, 0, 14);                     // the cam body
    discX(g, m, 0.0062, 0.003, half + 0.0095, 0, 0, 12);
    // the lever: forged, narrow at the cam, curving out and back to a broad flat paddle
    const st = (t, x, w, h) => [v(half + x, 0, 0).addScaledVector(d, t), w, h];
    const own = houseOf(part);
    if (own?.handle) { const o = new THREE.Group(); o.position.x = half; o.quaternion.setFromUnitVectors(UP, d); g.add(o); own.handle(o, { M, part, m }); }
    else loft(g, lever, [st(-0.006, 0.0105, 0.0125, 0.005), st(0.006, 0.0112, 0.0115, 0.005), st(0.018, 0.0135, 0.0088, 0.0046), st(0.032, 0.0158, 0.0094, 0.0042), st(0.045, 0.0158, 0.0128, 0.0036), st(0.055, 0.0146, 0.0134, 0.003), st(0.0595, 0.014, 0.0112, 0.0027), st(0.0615, 0.0137, 0.007, 0.0022)], v(1, 0, 0).cross(d), 3.2);
    turned(g, lever, [[0, 0.0066], [0.0016, 0.0062], [0.003, 0.0044], [0.0034, 0]], [half + 0.0125, 0, 0], 12);
    discX(g, m, 0.0068, 0.008, -half - 0.004, 0, 0, 10);                      // the adjusting nut, knurled
    for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; box(g, m, [0.007, 0.0012, 0.0012], [-half - 0.004, Math.cos(t) * 0.0068, Math.sin(t) * 0.0068], [t, 0, 0]); }
  } else for (const s of [-1, 1]) {
    discX(g, m, 0.0068, 0.007, s * (half + 0.0035), 0, 0, 6);
    discX(g, M(BLACK), 0.003, 0.0012, s * (half + 0.0072), 0, 0, 6);
  }
  return bake(g);
}

// A bell on the bar: origin on the bar's axis, the bar along x, up +y, forward +z. Crane's domes sit on a stalk above the
// bar with a little striker; a Spurcycle is a short knurled cylinder; a Knog Oi is a ring round the bar.
export function bell(part, M) {
  const g = new THREE.Group(), m = M(part.color ?? SILVER), dark = M(BLACK), steel = M(STEEL), lathe = (pts, mat, y, n = 30) => put(g, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), FINE ? n : 14), mat, [0, y, 0]);
  if (part.style === 'ring') {
    hoopX(g, m, 0.0175, 0.0042, [0, 0, 0], 28);
    box(g, dark, [0.006, 0.004, 0.012], [0, 0.013, 0.006]);
    box(g, steel, [0.003, 0.012, 0.003], [0.004, 0.02, 0.012], [0.4, 0, 0]);
    return bake(g);
  }
  // The clamp: a band round the bar, its two ears and their screw underneath, a post up to the bell.
  turned(g, dark, [[-0.0042, 0.0118], [-0.0042, 0.0142], [0.0042, 0.0142], [0.0042, 0.0118]], [0, 0, 0], many(18));
  for (const z of [-1, 1]) box(g, dark, [0.0078, 0.0085, 0.0024], [0, -0.0172, z * 0.0028]);
  rod(g, steel, 0.0018, v(0, -0.0178, -0.0062), v(0, -0.0178, 0.0062), 8);
  put(g, new THREE.CylinderGeometry(0.0034, 0.0046, 0.012, 12), dark, [0, 0.018, 0]);
  // The striker: a sprung wire from under the bell, out past its rim (reach) and up to a small hammer that stands just off it. high: where on the bell it hits.
  const striker = (reach, high, hammer = steel) => {
    const a = 0.62, c = Math.cos(a), q = Math.sin(a), P = (r, y) => v(q * r, y, c * r);
    put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P(0.004, 0.0178), P(reach * 0.6, 0.0172), P(reach + 0.0015, 0.0174), P(reach + 0.0046, high - 0.004), P(reach + 0.0046, high)]), FINE ? 14 : 6, 0.0011, FINE ? 7 : 4), steel);
    ball(g, hammer, 0.0031, [q * (reach + 0.004), high, c * (reach + 0.004)], 10);
  };
  const own = houseOf(part);
  if (own?.bell) { striker(0.0265, 0.0232); own.bell(g, { M, part, m }); return bake(g); }
  if (part.style === 'spur') {                // a small turned pot, open below, on a flat foot
    lathe([[0.0124, 0], [0.0132, 0.0006], [0.0134, 0.0022], [0.0128, 0.0032], [0.0128, 0.0142], [0.0122, 0.0166], [0.0106, 0.0182], [0.0038, 0.0188], [0.0036, 0.0196], [0, 0.0198]], m, 0.0235);
    lathe([[0, 0], [0.0098, 0], [0.0104, 0.0008], [0.0104, 0.0022], [0, 0.0026]], steel, 0.0198);
    put(g, new THREE.CylinderGeometry(0.0026, 0.0026, 0.0014, 6), dark, [0, 0.0438, 0]);
    striker(0.0128, 0.028);
    return bake(g);
  }
  if (part.style === 'deep') {                // tall and narrow-shouldered, flaring to a thick lip, as a temple's is: it rings low and long
    lathe([[0.0246, 0], [0.0262, 0.0006], [0.0268, 0.0022], [0.0254, 0.0042], [0.0234, 0.0066], [0.0222, 0.0074], [0.0222, 0.0084], [0.0213, 0.0092], [0.0205, 0.0146], [0.0196, 0.0202], [0.0184, 0.0212], [0.0182, 0.0222], [0.016, 0.026], [0.0116, 0.029], [0.0056, 0.0304], [0.0036, 0.0312], [0, 0.0314]], m, 0.0215, 34);
    put(g, new THREE.CylinderGeometry(0.0032, 0.0036, 0.0034, 6), steel, [0, 0.0544, 0]);
    striker(0.0268, 0.0246, M(0x7a4a2a));
    return bake(g);
  }
  if (part.style === 'big') {                 // the ding-dong: twice across, two pressed rings on the lid, a knurled base with a thumb lever out of its side
    lathe([[0.0288, 0], [0.0304, 0.0006], [0.0306, 0.0022], [0.0296, 0.0034], [0.0294, 0.0066], [0.0278, 0.0122], [0.024, 0.0172], [0.0196, 0.0202], [0.0186, 0.0201], [0.0176, 0.0212], [0.0118, 0.0232], [0.0108, 0.0229], [0.0098, 0.0238], [0, 0.0246]], m, 0.0295, 40);
    lathe([[0, 0], [0.0232, 0], [0.025, 0.0012], [0.0254, 0.0066], [0.0246, 0.008], [0, 0.008]], steel, 0.0205, 34);
    put(g, new THREE.CylinderGeometry(0.0046, 0.0052, 0.0022, 16), m, [0, 0.0548, 0]); ball(g, m, 0.0034, [0, 0.0558, 0], 12);
    loft(g, steel, [[v(0.012, 0.0246, 0.02), 0.0074, 0.0024], [v(0.0165, 0.0246, 0.031), 0.0062, 0.0022], [v(0.0205, 0.0238, 0.041), 0.0104, 0.0024], [v(0.0222, 0.023, 0.046), 0.0088, 0.0022]], v(1, 0, 0), 2.4, 12);
    return bake(g);
  }
  lathe([[0.0252, 0], [0.0268, 0.0004], [0.0272, 0.0016], [0.0262, 0.0026], [0.0256, 0.0042], [0.0238, 0.0086], [0.0204, 0.0124], [0.0156, 0.0151], [0.0098, 0.0166], [0.0044, 0.0172], [0, 0.0173]], m, 0.0205, 34);     // spun, with a rolled lip
  put(g, new THREE.CylinderGeometry(0.0046, 0.005, 0.0012, 16), steel, [0, 0.0382, 0]); ball(g, m, 0.0034, [0, 0.0392, 0], 12);        // the washer and the nut
  striker(0.027, 0.0232);
  return bake(g);
}

// A rear light: origin at its mount, facing back along -z. The lens has a material of its own, marked
// userData.tailLens, so the game can light it after dark (main.js); it is not baked in.
// on: 'post' (its strap goes round the seatpost, 24 mm ahead), 'stay' (round the seat stay, whose line runs along `dir`) or 'bag' (clipped to one).
export function tailLight(part, M, { on = 'post', dir = v(0, 1, 0) } = {}) {
  const g = new THREE.Group(), glass = new THREE.Group(), body = M(part.color ?? BLACK), rubber = M(0x1d1e20), lens = new THREE.MeshStandardMaterial({ color: 0x8c1414, emissive: 0xff2a1a, emissiveIntensity: 0, roughness: 0.35 });
  lens.userData.tailLens = part;
  // Its shape from the front plate to the lens: a rounded box w by h, from z a to z b (the lens faces -z), tapering to k of its size.
  const slab = (o, m, w, h, a, b, k = 1, sq = 4, at = [0, 0]) => loft(o, m, [[v(...at, a), w, h], [v(...at, a + (b - a) * 0.75), w * (1 + k) / 2, h * (1 + k) / 2], [v(...at, b), w * k * 0.92, h * k * 0.94]], v(1, 0, 0), sq, 20, 0.02);
  const back = (o, m, prof, x, y, seg = 18) => turned(o, m, prof.map(([z, r]) => [-z, r]), [x, y, 0], seg, [0, Math.PI / 2, 0]);     // round, facing back: [z, r]
  if (part.style === 'egg') {                // Planet Bike's Superflash: a black shell, a red window, one bright eye at the bottom
    loft(g, body, [[v(0, -0.034, -0.006), 0.026, 0.016], [v(0, -0.028, -0.007), 0.036, 0.022], [v(0, 0.004, -0.007), 0.039, 0.024], [v(0, 0.024, -0.006), 0.031, 0.021], [v(0, 0.034, -0.004), 0.014, 0.013]], v(1, 0, 0), 2.8, 22);
    loft(glass, lens, [[v(0, -0.008, -0.0165), 0.027, 0.008], [v(0, 0.006, -0.0172), 0.0275, 0.0085], [v(0, 0.021, -0.0145), 0.018, 0.007]], v(1, 0, 0), 3, 16);
    back(glass, lens, [[-0.017, 0.0108], [-0.02, 0.0095], [-0.0218, 0.005], [-0.0222, 0]], 0, -0.02);
    back(g, M(0xc9ced4), [[-0.0165, 0.0112], [-0.0185, 0.0118], [-0.019, 0.0112], [-0.0188, 0.0104]], 0, -0.02);
  } else if (part.style === 'strap') {       // Knog's Blinder: a square of LEDs on a rubber loop
    slab(g, body, 0.034, 0.034, 0.002, -0.012, 0.97, 6);
    slab(g, M(0xb9bec4), 0.029, 0.029, -0.0112, -0.0128, 1, 6);
    slab(glass, lens, 0.0265, 0.0265, -0.012, -0.0138, 1, 6);
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) back(glass, lens, [[-0.013, 0.005], [-0.0155, 0.0035], [-0.0162, 0]], x * 0.0062, y * 0.0062, 12);
  } else if (part.style === 'bar') {         // Busch & Müller's Toplight Line: wide and low, a line of light across a big reflector
    slab(g, body, 0.092, 0.04, 0.004, -0.013, 0.96, 3.4);
    slab(glass, lens, 0.083, 0.031, -0.011, -0.0162, 0.97, 3.4);
    box(glass, lens, [0.074, 0.0045, 0.004], [0, 0.0045, -0.0168]);
    for (const x of [-1, 1]) box(g, M(0x5f0f10), [0.03, 0.0008, 0.0008], [x * 0.018, -0.006, -0.0163]);
  } else if (part.style === 'jewel') {       // a round glass cherry in a chrome cup
    back(g, body, [[0.013, 0], [0.0122, 0.0058], [0.0078, 0.0118], [0.0008, 0.0158], [-0.0052, 0.0174], [-0.0058, 0.0188], [-0.0082, 0.0194], [-0.0094, 0.0188], [-0.0096, 0.0166]], 0, 0, 32);
    back(glass, lens, [[-0.0086, 0.0168], [-0.0112, 0.0164], [-0.0138, 0.0148], [-0.0136, 0.0132], [-0.016, 0.0118], [-0.0158, 0.0096], [-0.0178, 0.0078], [-0.0176, 0.0058], [-0.0192, 0.0036], [-0.0196, 0]], 0, 0, 32);     // ribbed in rings, as old glass is
  } else if (part.style === 'kite') {        // a slim bar cut to a point at both ends, a ridge down its glass
    const kite = (x, y, a, b, m, to, bev) => { const q = new THREE.Shape([[0, y], [x, y - x * 1.7], [x, x * 1.7 - y], [0, -y], [-x, x * 1.7 - y], [-x, y - x * 1.7]].map(p => new THREE.Vector2(...p))), o = new THREE.ExtrudeGeometry(q, { depth: b - a - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1 }); o.translate(0, 0, a + bev); return put(to, o, m); };
    kite(0.0112, 0.0385, -0.0085, 0.002, body, g, 0.0028); kite(0.0088, 0.0345, -0.0092, -0.004, M(part.accent ?? 0xe8562a), g, 0.0006); kite(0.0076, 0.0325, -0.0132, -0.006, lens, glass, 0.0034);
  } else if (part.style === 'dusk') {        // low and long, all lens, in a thin metal rim
    slab(g, body, 0.088, 0.0265, 0.003, -0.0085, 0.99, 2.6);
    slab(glass, lens, 0.0835, 0.0222, -0.0075, -0.0152, 0.9, 2.6);
    for (const y of [-0.0046, 0, 0.0046]) box(glass, lens, [0.07 - Math.abs(y) * 2.2, 0.0014, 0.0016], [0, y, -0.0152]);
  } else if (part.style === 'bullet') {      // Soubitez's: a chromed bullet with a red glass
    back(g, body, [[0.018, 0], [0.0165, 0.006], [0.008, 0.0125], [-0.004, 0.0155], [-0.01, 0.0162], [-0.0115, 0.0172], [-0.014, 0.0172], [-0.0145, 0.016]], 0, 0, 24);
    back(glass, lens, [[-0.012, 0.0158], [-0.018, 0.015], [-0.0235, 0.0105], [-0.026, 0.0045], [-0.0265, 0]], 0, 0, 24);
  } else {                                   // Cateye's TL-LD100: a small ribbed block, three lights in it
    slab(g, body, 0.036, 0.054, 0.002, -0.009, 0.98, 5);
    slab(glass, lens, 0.032, 0.05, -0.008, -0.02, 0.9, 5);
    for (let i = -3; i <= 3; i++) box(glass, lens, [0.0265, 0.0028, 0.002], [0, i * 0.0062, -0.0202]);
    for (const x of [-1, 1]) for (const y of [-0.016, 0, 0.016]) box(g, body, [0.0012, 0.005, 0.009], [x * 0.0165, y, -0.012]);
  }
  if (on === 'post') {                       // a strap round the post, its screw at the side
    const w = part.style === 'strap' ? 0.009 : 0.007;
    turned(g, rubber, [[-w, 0.0132], [-w, 0.0155], [w, 0.0155], [w, 0.0132]], [0, 0, 0.024], 22, [0, 0, Math.PI / 2]);
    box(g, rubber, [0.015, w * 1.8, 0.012], [0, 0, 0.005]); box(g, rubber, [0.01, w * 1.6, 0.007], [0.0185, 0, 0.024]); rod(g, M(STEEL), 0.0024, v(0.019, 0, 0.018), v(0.019, 0, 0.03), 8);
  } else if (on === 'stay') {                // the band round the stay, which passes inboard and ahead of it
    const band = put(g, new THREE.CylinderGeometry(0.0102, 0.0102, 0.013, 18), part.style === 'bullet' ? body : rubber, [-0.012, 0, 0.01]);
    band.quaternion.setFromUnitVectors(v(0, 1, 0), dir.clone().normalize());
    box(g, part.style === 'bullet' ? body : rubber, [0.012, 0.012, 0.009], [-0.006, 0, 0.005]);
  }
  const out = bake(g), lit = bake(glass);
  lit.traverse(o => { if (o.isMesh) o.userData.tailLens = part; });
  out.add(...lit.children);
  return out;
}

// The plain pieces, for cargoMesh.js.
export { box, bar, rod, put, loft, turned, ball, discX, plateXY };
