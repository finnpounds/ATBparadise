// Things that bolt on (Finn, 2026-12-28, of hub gears, droppers, sprung posts, fenders, bottle cages and frame pumps: "Yes, please add all those"): how they are
// drawn. bikeMesh.js says where on the bike each goes, itemMesh.js lays one on the stump. Their data is in makerparts.js. Every shape is made up; the proportions
// are a real one's, in metres.
import * as THREE from 'three';
import { turned, ball, box, rod, loft, put, discX, bake, isFine, seatpostHead } from './partMesh.js';
import { HOUSES, fluted } from './houses.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), UP = v(0, 1, 0), SILVER = 0xc4c8cf, DARK = 0x1c1c1e, STEEL = 0x8d9096;
const smooth = t => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;
const wire = (g, m, r, pts, n = 24) => put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), isFine() ? n * 2 : n, r, isFine() ? 8 : 5), m);

// ---- The seatpost ----
// From a (where it goes into the frame) to b (under the saddle's clamp). r: 27.2 mm across. A dropper comes back with `drop`, the group to slide down into the
// lower tube along the seat tube's line, and so does what sits on it (bikeMesh.js poseBike).
export const POST_R = 0.0136;
export function seatpost(part, M, a, b) {
  const g = new THREE.Group(), m = M(part?.color ?? SILVER), r = POST_R, L = a.distanceTo(b), d = b.clone().sub(a).normalize(), at = t => a.clone().addScaledVector(d, t);
  const slide = new THREE.Group(); g.add(slide); g.userData.slide = slide;
  const own = part?.house && HOUSES[part.house];
  if (own?.post) own.post(g, { M, part, m, r, a, b });
  else if (part?.kind === 'dropper') {              // a fat lower tube, a wiper seal in a collar, and a thin shiny one that goes down in it
    const top = Math.max(0.014, L - part.drop - 0.012);
    rod(g, m, r, a, at(top), 18);
    rod(g, m, r * 1.2, at(top - 0.012), at(top - 0.004), 18); rod(g, M(part.accent ?? DARK), r * 1.2, at(top - 0.004), at(top - 0.001), 18); rod(g, m, r * 1.12, at(top - 0.001), at(top + 0.004), 18, r * 0.98);
    rod(slide, M(0x2b2c30), r * 0.88, at(top - part.drop), b, 18);
  } else if (part?.kind === 'sprung') {             // a post in a post on a spring, a rubber boot over where they meet
    const top = Math.max(0.02, L - 0.052);
    rod(g, m, r, a, at(top), 18); rod(g, m, r * 1.16, at(top - 0.014), at(top), 18);
    const rubber = M(DARK), n = 6;
    for (let i = 0; i < n; i++) { const t = top + 0.0025 + i * 0.0062; rod(g, rubber, r * 0.98, at(t), at(t + 0.0031), 16, r * 1.24); rod(g, rubber, r * 1.24, at(t + 0.0031), at(t + 0.0062), 16, r * 0.98); }
    rod(g, m, r * 0.9, at(top + 0.036), b, 16);
  } else if (part?.kind === 'linkage') {            // the head stands on two short arms and swings back and down on them, a rubber block taking it up
    const top = Math.max(0.012, L - 0.054), f = v(0, -d.z, d.y).normalize(), dark = M(DARK), P = (u, w) => at(top + u).addScaledVector(f, w), low = [P(0.004, -0.009), P(0.009, 0.0185)], high = low.map(p => p.clone().addScaledVector(d, 0.03).addScaledVector(f, -0.017));
    rod(g, m, r, a, at(top - 0.006), 18); rod(g, m, r, at(top - 0.006), at(top + 0.004), 18, r * 0.7);
    const yoke = (p, q, w) => { const c = p.clone().add(q).multiplyScalar(0.5), o = new THREE.Group(); o.position.copy(c); o.quaternion.setFromUnitVectors(UP, q.clone().sub(p).normalize()); g.add(o); box(o, m, [w, p.distanceTo(q) + 0.011, 0.0095], [0, 0, 0]); };
    yoke(low[0], low[1], 0.017); yoke(high[0], high[1], 0.017);
    low.forEach((p, i) => { for (const s of [-1, 1]) loftBar(g, dark, p.clone().setX(s * 0.0112), high[i].clone().setX(s * 0.0112), 0.0052, 0.0034); for (const q of [p, high[i]]) rod(g, M(STEEL), 0.0026, q.clone().setX(-0.0142), q.clone().setX(0.0142), 10); });
    rod(g, M(part.accent ?? 0xb9442e), 0.0072, low[1].clone().lerp(high[0], 0.2), low[1].clone().lerp(high[0], 0.8), 14);
    rod(g, m, 0.0095, high[0].clone().lerp(high[1], 0.4), b, 14, r * 0.96);
  } else rod(g, m, r, a, b, 18);
  if (part?.kind !== 'dropper' && isFine() && !own) for (let i = 0; i < 5 && L > 0.05; i++) box(g, M(0x7a7d83), [0.0006, 0.0005, 0.006], [0, 0, 0]).position.copy(at(0.012 + i * 0.006)).add(v(r + 0.0001, 0, 0));   // the marks up its side
  return g;
}
// The clamp that holds the saddle, in the post's own metal.
export const postHead = (part, M, dir, tilt) => seatpostHead(part && part.id !== 'none' && part.color != null ? c => M(c === SILVER ? part.color : c) : M, dir, tilt);
function loftBar(g, m, a, b, w, t) {               // a flat link with round ends, its flat side to the side
  const mid = a.clone().add(b).multiplyScalar(0.5), d = b.clone().sub(a), l = d.length(), o = new THREE.Group(); o.position.copy(mid); o.quaternion.setFromUnitVectors(UP, d.normalize()); g.add(o);
  const sh = new THREE.Shape(); sh.absarc(0, l / 2, w, 0, Math.PI, false); sh.absarc(0, -l / 2, w, Math.PI, 0, false); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 1, curveSegments: 10 }); geo.translate(0, 0, -t / 2); geo.rotateY(Math.PI / 2);
  return put(o, geo, m);
}
// A dropper's lever, under the left of the bar: origin on the bar's axis, the bar along x.
export function dropLever(part, M) {
  const g = new THREE.Group(), m = M(DARK);
  rod(g, m, 0.0145, v(-0.005, 0, 0), v(0.005, 0, 0), 14);
  box(g, m, [0.009, 0.012, 0.014], [0, -0.016, -0.002]);
  loft(g, M(part.accent ?? part.color ?? DARK), [[v(0, -0.021, 0.002), 0.012, 0.004], [v(0.006, -0.0235, -0.012), 0.012, 0.0034], [v(0.013, -0.024, -0.03), 0.015, 0.0032], [v(0.016, -0.0225, -0.04), 0.012, 0.003]]);
  rod(g, m, 0.0032, v(0, -0.018, 0.004), v(0, -0.018, 0.016), 8);
  return bake(g);
}

// ---- Fenders ----
// One round a wheel: origin at the wheel's middle, the bike's forward +z, up +y. R: the tire's outer radius; tire: how wide it is; from and to: degrees round from
// straight up, forward negative, back positive. ends: where its stays go to, near the axle. style: how the metal is worked.
const SECTION = 14;
export function fender(part, M, { R, tire, from, to, stays = [], half = 0.06, flap = true }) {
  const g = new THREE.Group(), m = M(part.color ?? SILVER), wide = tire / 2 + 0.0045, n = isFine() ? 84 : 26, across = isFine() ? SECTION : 6, pos = [], idx = [], rad = Math.PI / 180, wood = part.style === 'wood', flat = part.style === 'crease';
  // Across it: a shallow arch, or with a flute down each side, or three flats, or (plywood) hardly any curve at all.
  const lift = u => { const a = Math.abs(u), arch = wood ? 0.0055 * (1 - u * u) : flat ? 0.011 * (1 - Math.max(0, a - 0.42) / 0.58) : wide * 0.52 * (Math.sqrt(1 - 0.94 * u * u) - 0.245) / 0.755; return arch + (part.style === 'fluted' ? 0.0022 * Math.exp(-(((a - 0.5) / 0.13) ** 2)) + 0.0026 * Math.exp(-((u / 0.12) ** 2)) : 0); };
  const gap = R + 0.0125 - lift(0);            // the air is over the middle of the tire, whatever the shape: a deep one comes down round its shoulders
  const along = i => (from + (to - from) * i / n) * rad;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= across; j++) {
    const t = i / n, a = along(i), u = -1 + 2 * j / across, end = Math.min(t, 1 - t) * (to - from) * rad * gap / (wide * 1.1), w = wide * (end < 1 ? Math.sqrt(Math.max(0.02, 1 - (1 - end) ** 2)) : 1);   // rounded off at both ends
    const dent = part.style === 'hammered' && isFine() ? 0.00035 * Math.sin(i * 1.9 + j * 2.7) * Math.sin(j * 1.7 - i * 0.6) : 0, r = gap + lift(u) + dent;
    pos.push(u * w, Math.cos(a) * r, -Math.sin(a) * r);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < across; j++) { const a = i * (across + 1) + j, b = a + across + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const sheet = (off, turn) => { const p = pos.slice(); for (let i = 0; i < p.length; i += 3) { const q = Math.hypot(p[i + 1], p[i + 2]); p[i + 1] *= (q + off) / q; p[i + 2] *= (q + off) / q; } let geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(turn ? idx.slice().reverse() : idx); if (flat) geo = geo.toNonIndexed(); geo.computeVertexNormals(); return geo; };
  put(g, sheet(0, true), m); put(g, sheet(-0.0012, false), wood ? m : M(part.under ?? part.color ?? SILVER));
  if (part.style === 'crease') {                    // a bright line down the crown of it
    const p = [], q = []; for (let i = 3; i <= n - 3; i++) { const a = along(i), r = gap + lift(0) + 0.0004; for (const s of [-1, 1]) p.push(s * 0.0028, Math.cos(a) * r, -Math.sin(a) * r); if (i < n - 3) { const k = (i - 3) * 2; q.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(q); geo.computeVertexNormals(); put(g, geo, M(part.accent));
  }
  // The stays: a wire each side from the edge to the dropout, joined over the top by a bracket; two of them on a long one.
  const steel = M(part.stay ?? STEEL);
  for (const { a, to: end } of stays) for (const s of [-1, 1]) {
    const p = v(s * wide * 0.96, Math.cos(a * rad) * (gap - 0.001), -Math.sin(a * rad) * (gap - 0.001)), q = v(s * half, end[0], end[1]);
    rod(g, steel, 0.0019, p, q, 7); rod(g, steel, 0.0042, q.clone().add(v(-s * 0.002, 0, 0)), q.clone().add(v(s * 0.003, 0, 0)), 10);
    rod(g, steel, 0.0034, p.clone().add(v(-s * 0.003, 0, 0)), p.clone().add(v(s * 0.002, 0, 0)), 8);
  }
  if (flap && part.flap != null) {                  // a leather flap, let down behind
    const a = (to - 7) * rad, c = v(0, Math.cos(a) * (gap + 0.004), -Math.sin(a) * (gap + 0.004)), d = v(0, -Math.sin(a), -Math.cos(a)), low = d.clone().multiplyScalar(0.085).add(v(0, -0.012, 0));
    const leather = new THREE.Group(); leather.position.copy(c); leather.quaternion.setFromUnitVectors(v(0, -1, 0), low.clone().normalize()); g.add(leather);
    const w = wide * 0.72, sh = new THREE.Shape(); sh.moveTo(-w * 0.8, 0.012); sh.lineTo(w * 0.8, 0.012); sh.lineTo(w * 1.12, -0.075); sh.quadraticCurveTo(0, -0.1, -w * 1.12, -0.075); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.0018, bevelEnabled: false, curveSegments: 8 }); put(leather, geo, M(part.flap)); for (const s of [-1, 1]) rod(leather, M(0xb8924a), 0.003, v(s * w * 0.4, 0.001, -0.002), v(s * w * 0.4, 0.001, 0.0035), 8);
  }
  return bake(g);
}
// The clip-on kind: a scoop of thin plastic on an arm. Origin where it clamps on; it runs back along -z and a little down at the end (front: the other way round).
export function scoop(part, M, { long = 0.42, wide = 0.05, front = false }) {
  const g = new THREE.Group(), m = M(part.color ?? DARK), n = isFine() ? 26 : 10, k = isFine() ? 12 : 6, pos = [], idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) {
    const t = i / n, u = -1 + 2 * j / k, w = wide * (0.42 + 0.58 * smooth(t * 1.7)) * (t > 0.86 ? Math.sqrt(1 - ((t - 0.86) / 0.14) ** 2 * 0.75) : 1);
    pos.push(u * w, 0.05 * Math.sin(t * 2.2) * (front ? 0.2 : 1) - 0.035 * t * t + (1 - u * u) * 0.013 * (0.5 + t), (front ? 1 : -1) * t * long);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const turn of [false, true]) { const p = pos.slice(); if (turn) for (let i = 1; i < p.length; i += 3) p[i] -= 0.0018; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(turn === front ? idx.slice().reverse() : idx); geo.computeVertexNormals(); put(g, geo, m); }
  return bake(g);
}

// ---- A bottle in its cage ----
// Origin on the tube's skin between its two bolts, the tube along y, out from it +z. Bottles are 73 mm across, all of them, everywhere, which is a small miracle.
const BOTTLE = 0.0365;
export function bottleCage(part, M) {
  const g = new THREE.Group(), m = M(part.color ?? SILVER), z = BOTTLE + 0.006, w = part.cage, own = part.accent ?? 0xe8562a;
  for (const y of [-0.032, 0.032]) discX(new THREE.Group(), m, 0.004, 0.002, 0, 0, 0, 8);
  if (w === 'plate' || w === 'drilled' || w === 'facet') {   // folded from one sheet: a spine and two arms reaching round
    const dark = M(DARK), T = 0.0022, arm = (y0, y1, turn) => { for (const s of [-1, 1]) { const pts = [], idx = [], n = isFine() ? 22 : 9, seg = w === 'facet' ? 4 : n; for (let i = 0; i <= seg; i++) { const a = s * (0.1 + (turn - 0.1) * i / seg), r = BOTTLE + 0.0018, t = i / seg, y = y0 + (y1 - y0) * t, h = 0.0125 - 0.004 * t; for (const [e, o] of [[-1, 0], [1, 0], [1, T], [-1, T]]) pts.push(Math.sin(a) * (r + o), y + e * h, z - Math.cos(a) * (r + o)); } for (let i = 0; i < seg; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = a + 4, d = b + 4; idx.push(a, b, c, c, b, d); } for (const e of [0, seg * 4]) idx.push(e, e + 1, e + 2, e, e + 2, e + 3); let geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.setIndex(idx); geo = geo.toNonIndexed(); geo.computeVertexNormals(); put(g, geo, m).material.side = THREE.DoubleSide;
      if (w === 'drilled') for (let i = 1; i < 6; i++) { const a = s * (0.25 + (turn - 0.3) * i / 6), r = BOTTLE + 0.0018 + T + 0.0002, y = y0 + (y1 - y0) * (a / s - 0.1) / (turn - 0.1); put(g, new THREE.CircleGeometry(0.0048 - i * 0.0004, 12), dark, [Math.sin(a) * r, y, z - Math.cos(a) * r]).rotation.y = Math.PI - a; } } };
    box(g, m, [0.017, 0.118, T], [0, -0.004, 0.0035]);
    arm(0.036, 0.052, 2.45); arm(-0.03, -0.034, 2.2);
    box(g, m, [0.02, T, 0.05], [0, -0.062, 0.027]); box(g, m, [0.02, 0.012, T], [0, -0.057, 0.052]);
    if (w === 'facet') box(g, M(own), [0.006, 0.1, 0.0012], [0, -0.004, 0.0052]);
  } else {                                          // bent from rod in one go: up the back, round the shoulders, down and under
    const r = w === 'tube' ? 0.0032 : 0.0024, a = s => [v(s * 0.0075, -0.052, 0.004), v(s * 0.0075, 0.03, 0.004), v(s * 0.014, 0.052, 0.006), v(s * 0.0375, 0.056, z - 0.012), v(s * 0.0405, 0.05, z + 0.006), v(s * 0.034, 0.036, z + 0.0235), v(s * 0.029, -0.02, z + 0.0285), v(s * 0.02, -0.056, z + 0.0345), v(s * 0.0105, -0.064, z + 0.03), v(s * 0.009, -0.066, z), v(s * 0.0075, -0.063, 0.012), v(s * 0.0075, -0.052, 0.004)];
    for (const s of [-1, 1]) wire(g, m, r, a(s), 46);
    wire(g, m, r, [v(-0.034, 0.036, z + 0.0235), v(-0.014, 0.034, z + 0.0375), v(0.014, 0.034, z + 0.0375), v(0.034, 0.036, z + 0.0235)], 12);
    for (const y of [-0.032, 0.032]) box(g, m, [0.021, 0.013, 0.0024], [0, y, 0.0028]);
  }
  for (const y of [-0.032, 0.032]) rod(g, M(STEEL), 0.0042, v(0, y, 0.004), v(0, y, 0.0068), 10);
  bottle(g, part, M, z);
  return bake(g);
}
function bottle(g, part, M, z) {
  const c = M(part.bottle ?? 0xf1efe8), cap = M(part.cap ?? DARK), R = BOTTLE, o = new THREE.Group(); o.position.set(0, -0.06, z); g.add(o);
  const spin = (mat, prof) => { const geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), isFine() ? 28 : 12); return put(o, geo, mat); };
  if (part.flask) {                                 // steel, with a cork or a cup on top
    spin(c, [[0, 0], [R * 0.93, 0], [R, 0.004], [R, 0.142], [R * 0.93, 0.156], [R * 0.52, 0.168], [R * 0.5, 0.176]]); spin(cap, [[R * 0.56, 0.172], [R * 0.6, 0.176], [R * 0.58, 0.2], [0, 0.202]]);
  } else {
    spin(c, [[0, 0], [R * 0.92, 0], [R, 0.005], [R, 0.088], [R * 0.9, 0.096], [R * 0.9, 0.108], [R, 0.116], [R, 0.14], [R * 0.84, 0.152]]);
    spin(cap, [[R * 0.86, 0.15], [R * 0.88, 0.153], [R * 0.86, 0.165], [R * 0.6, 0.174], [R * 0.3, 0.178], [R * 0.3, 0.188], [R * 0.2, 0.19]]); spin(M(part.spout ?? 0xf1efe8), [[R * 0.2, 0.186], [R * 0.25, 0.192], [R * 0.21, 0.203], [0, 0.204]]);
    if (part.band != null) spin(M(part.band), [[R + 0.0003, 0.03], [R + 0.0003, 0.05]]);
  }
}

// ---- A frame pump ----
// Origin at its middle, along y, `long` from end to end.
export function framePump(part, M, long = 0.42) {
  const g = new THREE.Group(), m = M(part.color ?? SILVER), end = M(part.accent ?? DARK), h = long / 2, r = 0.0125;
  const tubeAt = (mat, a, b, q, q2) => rod(g, mat, q, v(0, a, 0), v(0, b, 0), 18, q2);
  if (part.house && HOUSES[part.house]?.post) { if (part.house === 'swann') fluted(g, m, r, v(0, -h + 0.05, 0), v(0, h - 0.13, 0), 12); else HOUSES[part.house].post(g, { M, part, m, r, a: v(0, -h + 0.05, 0), b: v(0, h - 0.13, 0) }); }
  else tubeAt(m, -h + 0.05, h - 0.13, r);
  tubeAt(end, h - 0.13, h - 0.125, r * 1.14); tubeAt(m, h - 0.125, h - 0.03, r * 1.14); tubeAt(end, h - 0.03, h - 0.008, r * 1.14, r * 0.8); tubeAt(end, h - 0.008, h, r * 0.55);   // the handle, sprung
  tubeAt(end, -h + 0.012, -h + 0.05, r * 0.86, r * 1.05); tubeAt(end, -h, -h + 0.012, r * 0.5);                                               // the head
  rod(g, end, 0.0062, v(0, -h + 0.022, 0), v(0, -h + 0.022, 0.021), 12);
  return bake(g);
}

// ---- A trailer ----
// Origin at the bike's back axle, the bike's forward +z, `high` that axle's height over the ground. userData: wheels (to turn: { o, r }), deck { at, w, l, walls } to stack things on (bikeMesh.js packLoad).
export function trailer(part, M, high = 0.335) {
  const g = new THREE.Group(), floor = -high, steel = M(part.color ?? DARK), dark = M(DARK), wood = M(part.wood ?? 0xc79a62), wheels = [], len = part.len, n = isFine() ? 40 : 20;
  const roll = (x, r, w = 0.034) => {              // one of its wheels, spokes and all
    const o = new THREE.Group(); o.position.set(x, floor + r, -len);
    put(o, new THREE.TorusGeometry(r - w / 2, w / 2, 8, n), M(0x26262a), [0, 0, 0], [0, Math.PI / 2, 0]);
    put(o, new THREE.TorusGeometry(r - w - 0.004, 0.0075, 6, n), M(SILVER), [0, 0, 0], [0, Math.PI / 2, 0]);
    discX(o, M(SILVER), 0.017, 0.06, 0, 0, 0, 12);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, s = i % 2 ? 1 : -1; rod(o, M(0xb9bcc2), 0.0011, v(s * 0.024, Math.cos(a + 0.5) * 0.015, Math.sin(a + 0.5) * 0.015), v(0, Math.cos(a) * (r - w - 0.006), Math.sin(a) * (r - w - 0.006)), 4); }
    bake(o); g.add(o); wheels.push({ o, r });
  };
  const still = new THREE.Group(); g.add(still);
  const pipe = (r, pts, m = steel) => put(still, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v(...p)), false, 'catmullrom', 0.18), isFine() ? 48 : 18, r, isFine() ? 10 : 6), m);
  let deck;
  if (part.style === 'single') {                   // one small wheel, a long low cradle between arms that hold the bike's own axle: it leans when the bike does
    const r = 0.2, y = floor + 0.15, a = -0.47, z = -(len - r - 0.07), w = 0.15;
    for (const s of [-1, 1]) {
      pipe(0.011, [[s * 0.078, 0, 0.012], [s * 0.086, -0.03, -0.12], [s * 0.1, y + 0.12, a + 0.06], [s * w, y + 0.09, a - 0.03], [s * w, y + 0.09, z], [s * 0.09, y + 0.12, z - 0.05], [s * 0.045, floor + r, -len]]);
      pipe(0.009, [[s * w, y + 0.09, a - 0.03], [s * 0.1, y, a - 0.06], [s * 0.1, y, z + 0.04], [s * w, y + 0.09, z]]);
      discX(still, M(SILVER), 0.016, 0.012, s * 0.078, 0, 0.004, 14);
      for (const t of [0.25, 0.5, 0.75]) { const q = a + (z - a) * t; rod(still, steel, 0.006, v(s * w, y + 0.09, q), v(s * 0.1, y, q), 8); }
    }
    for (const t of [0.04, 0.25, 0.5, 0.75, 0.97]) { const q = a - 0.05 + (z - a + 0.08) * t; rod(still, steel, 0.0065, v(-0.1, y, q), v(0.1, y, q), 8); }
    put(still, new THREE.BoxGeometry(0.19, 0.004, a - z - 0.08), M(0x3a3d42), [0, y + 0.008, (a + z) / 2]);          // mesh in the floor of it
    const arch = Array.from({ length: 9 }, (_, i) => { const q = -0.9 + i / 8 * 2; return [0, floor + r + Math.cos(q) * (r + 0.022), -len - Math.sin(q) * (r + 0.022)]; });
    for (const x of [-0.022, 0, 0.022]) pipe(0.004, arch.map(([, p, q]) => [x, p, q]));                                                                          // its fender
    rod(still, dark, 0.004, v(0, floor + r, -len - 0.05), v(0, floor + r + 0.75, -len - 0.16), 6); { const f = new THREE.Shape([[0, 0], [0.2, -0.055], [0, -0.115]].map(p => new THREE.Vector2(...p))); put(still, new THREE.ExtrudeGeometry(f, { depth: 0.003, bevelEnabled: false }).rotateY(Math.PI / 2), M(part.accent ?? 0xe8562a), [0, floor + r + 0.75, -len - 0.155]); }   // a flag on a whip
    roll(0, r);
    deck = { at: v(0, y + 0.012, (a + z) / 2), w: 0.2, l: a - z - 0.06, walls: 0.09, narrow: true, clear: 2 * r + 0.045 - 0.162 };   // clear: how high a long thing lies, over the wheel's fender
  } else {                                        // two wheels and a floor, an arm off the left of the bike's axle
    const r = part.wheel ?? 0.25, w = part.wide, l = part.long, y = floor + r + 0.055, a = -len + l * 0.56, z = a - l, t = 0.016;
    pipe(0.0125, [[0.076, 0, 0], [0.13, 0.005, -0.05], [0.165, y * 0.6, -0.26], [0.13, y - 0.022, a + 0.04], [0.06, y - 0.022, a - 0.12], [0.03, y - 0.022, -len]]);
    discX(still, M(SILVER), 0.018, 0.016, 0.074, 0, 0, 14); ball(still, dark, 0.017, [0.09, 0.001, -0.012], 12);
    rod(still, steel, 0.011, v(-w / 2 - 0.05, floor + r, -len), v(w / 2 + 0.05, floor + r, -len), 12);
    for (const s of [-1, 1]) { rod(still, steel, 0.01, v(s * (w / 2 - 0.03), y - 0.02, a), v(s * (w / 2 - 0.03), y - 0.02, z), 8); box(still, steel, [0.012, 0.06, 0.05], [s * (w / 2 - 0.03), floor + r + 0.02, -len]); }
    if (part.style === 'flat') {                  // boards laid across it, and a low rail
      const slats = 9; for (let i = 0; i < slats; i++) box(still, i % 3 === 1 ? M(part.wood2 ?? 0xb98a54) : wood, [w, t, l / slats - 0.005], [0, y, a - (i + 0.5) * l / slats]);
      const up = 0.075, c = 0.03;
      pipe(0.0085, [[-w / 2 + c, y + up, a - 0.012], [w / 2 - c, y + up, a - 0.012], [w / 2 - 0.01, y + up, a - c], [w / 2 - 0.01, y + up, z + c], [w / 2 - c, y + up, z + 0.012], [-w / 2 + c, y + up, z + 0.012], [-w / 2 + 0.01, y + up, z + c], [-w / 2 + 0.01, y + up, a - c], [-w / 2 + c, y + up, a - 0.012]]);
      for (const s of [-1, 1]) for (const q of [0.06, 0.36, 0.64, 0.94]) rod(still, steel, 0.0065, v(s * (w / 2 - 0.01), y, a - l * q), v(s * (w / 2 - 0.01), y + up, a - l * q), 8);
      deck = { at: v(0, y + t / 2, (a + z) / 2), w: w - 0.04, l: l - 0.04, walls: 0.07 };
    } else {                                       // a deep willow basket on it, wider at the top
      const h = 0.27, cane = M(part.cane ?? 0xb88b52), cane2 = M(0x9c7340), rows = isFine() ? 15 : 8, rim = (k, out = 0) => { const f = 0.9 + 0.1 * k, x = (w / 2 + out) * f, d = (l / 2 + out) * f, c = 0.05, m = (a + z) / 2, q = y + 0.012 + h * k; return [[-x + c, q, m + d], [x - c, q, m + d], [x, q, m + d - c], [x, q, m - d + c], [x - c, q, m - d], [-x + c, q, m - d], [-x, q, m - d + c], [-x, q, m + d - c]]; };
      const loop = (k, rr, m, out) => put(still, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim(k, out).map(p => v(...p)), true, 'catmullrom', 0.12), isFine() ? 80 : 32, rr, 6, true), m);
      for (let i = 0; i < rows; i++) loop((i + 0.5) / rows, h / rows * 0.56, i % 2 ? cane : cane2, i % 2 ? 0 : 0.0015);
      loop(1, 0.0125, cane, 0.002); box(still, cane2, [w * 0.88, 0.012, l * 0.88], [0, y + 0.004, (a + z) / 2]);
      for (let i = 0; i < 26; i++) { const f = i / 26 * 8, j = Math.floor(f), q = f - j, at = k => { const p = rim(k, 0.004); return v(...p[j]).lerp(v(...p[(j + 1) % 8]), q); }; rod(still, cane, 0.0042, at(0.02), at(0.97), 6); }
      deck = { at: v(0, y + 0.014, (a + z) / 2), w: w * 0.86, l: l * 0.86, walls: h };
      const seat = new THREE.Object3D(); seat.position.set(0, y + 0.075, (a + z) / 2); seat.userData.basket = seat.userData.trailer = true; put(still, new THREE.SphereGeometry(1, 20, 10).scale(w * 0.4, 0.05, l * 0.4), M(part.accent ?? 0x9c3b34), [0, y + 0.03, (a + z) / 2]); g.add(seat);   // a cushion, for whoever rides in it
    }
    for (const s of [-1, 1]) roll(s * (w / 2 + 0.045), r);
    for (const s of [-1, 1]) box(still, M(0xc8202a), [0.03, 0.022, 0.006], [s * (w / 2 - 0.03), y - 0.02, z - 0.002]);     // reflectors
  }
  bake(still); g.userData = { wheels, deck };
  return g;
}
