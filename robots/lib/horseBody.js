// Copied from ATB Paradise's legendMesh.js: how a horse's body is put together (the other animals are left out).
import * as THREE from 'three';
import { LIGHT } from './sky.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tint = new THREE.Color(), up = V(0, 1, 0);

// ---- Shapes: one builder a part, gathered into one geometry with colours, and `flow` (0 at the root to 1 at the tip of what streams) ----
export function shaper() {
  const P = [], C = [], F = [], I = [];
  const put = (p, colour, flow = 0) => { P.push(p.x, p.y, p.z); tint.set(typeof colour === 'function' ? colour(p.x, p.y, p.z) : colour); C.push(tint.r, tint.g, tint.b); F.push(flow); return P.length / 3 - 1; };
  const S = {
    // A skin round a line: rings of [x, y, z, half width, half height]. The width runs across the animal (x) wherever it can.
    tube(rings, colour, n = 12, flow = () => 0) {
      const pts = rings.map(r => V(r[0], r[1], r[2])), at = [];
      rings.forEach((r, i) => {
        const T = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize();
        const side = Math.abs(T.x) > 0.8 ? V(0, 0, 1) : V(1, 0, 0);
        side.addScaledVector(T, -side.dot(T)).normalize();
        const over = T.clone().cross(side), row = [];
        for (let k = 0; k < n; k++) { const a = k / n * 6.28318; row.push(put(pts[i].clone().addScaledVector(side, Math.cos(a) * r[3]).addScaledVector(over, Math.sin(a) * r[4]), colour, flow(i / (rings.length - 1)))); }
        at.push(row);
      });
      for (let i = 0; i + 1 < at.length; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n; I.push(at[i][k], at[i][j], at[i + 1][k], at[i][j], at[i + 1][j], at[i + 1][k]); }
      const a = put(pts[0], colour, flow(0)), b = put(pts.at(-1), colour, flow(1));
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; I.push(a, at[0][j], at[0][k], b, at.at(-1)[k], at.at(-1)[j]); }
      return S;
    },
    rod(pts, r0, r1, colour, n = 6) { return S.tube(pts.map((p, i) => { const r = r0 + (r1 - r0) * i / (pts.length - 1); return [...p, r, r]; }), colour, n); },
    ball(x, y, z, a, b, c, colour, n = 10) {
      const rings = [];
      for (let i = 0; i <= 7; i++) { const t = -Math.cos((0.06 + 0.88 * i / 7) * Math.PI), w = Math.sqrt(1 - t * t); rings.push([x, y, z + t * c, a * w, b * w]); }
      return S.tube(rings, colour, n);
    },
    // A lock of hair or a long feather: a flat ribbon from a point along a bending line, tapering, both faces.
    lock(x, y, z, dx, dy, dz, len, wide, colour, droop = 0.5, stiff = 0, across = null) {   // across: which way it is wide
      const d = V(dx, dy, dz).normalize(), side = across ? V(...across) : d.clone().cross(up); if (side.lengthSq() < 0.01) side.set(0, 0, 1); side.normalize();
      const p = V(x, y, z), N = 5, rows = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, w = wide * (stiff ? Math.sin(0.35 + 2.5 * u) : 1 - u * u * 0.85), f = stiff ? u * stiff : u;
        rows.push([put(p.clone().addScaledVector(side, -w), colour, f), put(p.clone().addScaledVector(side, w), colour, f)]);
        p.addScaledVector(d, len / N); d.y -= droop / N; d.normalize();
      }
      for (let i = 0; i < N; i++) { const [a, b] = rows[i], [c, e] = rows[i + 1]; I.push(a, b, c, b, e, c); }
      return S;
    },
    eye(x, y, z, r = 0.02, iris = 0x140f0c) { for (const s of [-1, 1]) { S.ball(s * x, y, z, r, r * 1.1, r * 1.1, iris, 7); S.ball(s * (x + r * 0.7), y + r * 0.45, z + r * 0.4, r * 0.35, r * 0.35, r * 0.35, 0xffffff, 5); } return S; },
    mesh(material) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(F, 1));
      g.setIndex(I); g.computeVertexNormals();
      const m = new THREE.Mesh(g, material); m.castShadow = true;
      return m;
    },
  };
  return S;
}

// The coat's material: lit as anything is, with the aura round its edges and hair that streams.
export const clock = { value: 0 };
export function coatOf(aura) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), glow = { value: new THREE.Color(aura) }, strong = { value: 1 };
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, LIGHT, { auraColour: glow, auraStrong: strong, auraClock: clock });
    shader.vertexShader = 'attribute float flow;\nuniform float auraClock;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
	{ float k = flow * flow; vec3 q = position * 3.1;
	transformed += k * vec3( 0.10 * sin( auraClock * 2.3 + q.z + q.y ), 0.06 * sin( auraClock * 1.9 + q.z * 1.4 ) + 0.03, 0.09 * sin( auraClock * 1.6 + q.y * 1.2 ) - 0.05 ); }`);
    shader.fragmentShader = 'uniform vec3 auraColour;\nuniform float auraStrong, auraClock;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
	{ float edge = pow( 1.0 - min( 1.0, abs( dot( normalize( vViewPosition ), normal ) ) ), 2.8 );
	totalEmissiveRadiance += auraColour * auraStrong * ( 0.75 + 0.25 * sin( auraClock * 1.7 ) ) * 0.62 * edge; }`);
  };
  m.customProgramCacheKey = () => 'legend';
  m.userData = { strong };
  return m;
}

// ---- Bodies ---- each returns { root, inner, neck, head, tail, legs: [{ hip, knee }], wings, ... }: groups to pose, all facing +z.
const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
// A beast on four legs. rear: where its hind feet stand (it rears about them).
function frameOf(M, rear) {
  const root = new THREE.Group(); root.rotation.order = 'YXZ';
  const tip = group(root, 0, 0, rear), inner = group(tip, 0, 0, -rear), body = group(inner);
  const a = { root, tip, inner, body, legs: [], add: (g, S) => { const m = S.mesh(M); g.add(m); return m; } };
  // A leg: x, z, its hip's height, the knee's, [thigh, knee, shin, fetlock] radii, the hoof's, its colours; feather: hair over the hoof.
  a.leg = (x, z, top, knee, [r0, r1, r2, r3], hoof, coat, low, { back = 0, feather = 0, hoofC = 0x2a2420, hair = 0xf4efe4 } = {}) => {
    const hip = group(inner, x, top, z), kn = group(hip, 0, knee - top, -back), S = shaper(), L = shaper(), l = -(knee - hoof * 0.9);
    S.tube([[0, 0.16, 0.02, r0 * 0.25, r0 * 0.6], [0, 0.1, 0.015, r0 * 0.6, r0 * 1.15], [0, 0, 0, r0 * 0.92, r0 * 1.45], [0, (knee - top) * 0.5, -back * 0.45, (r0 + r1) * 0.45, (r0 + r1) * 0.6], [0, knee - top + 0.03, -back, r1, r1 * 1.15], [0, knee - top - r1 * 0.6, -back, r1 * 0.75, r1 * 0.85]], coat, 10);
    L.tube([[0, r1 * 0.7, 0, r1 * 0.6, r1 * 0.7], [0, 0, 0, r1 * 0.95, r1 * 1.05], [0, l * 0.35, back * 0.25, r2, r2 * 1.15], [0, l * 0.78, back * 0.45, r2, r2 * 1.1], [0, l * 0.9, back * 0.5 + 0.01, r3, r3 * 1.15], [0, l, back * 0.5 + 0.03, r3 * 0.85, r3]], low, 10);
    L.tube([[0, l + hoof * 0.25, back * 0.5 + 0.03, r3 * 0.95, r3 * 1.05], [0, l - hoof * 0.9, back * 0.5 + 0.055, r3 * 1.35, r3 * 1.6]], hoofC, 10);
    if (feather) for (let k = 0; k < 14; k++) { const t = k / 14 * 6.283; L.lock(Math.cos(t) * r3 * 0.9, l * (0.74 - 0.1 * (k % 2)), back * 0.45 + Math.sin(t) * r3, Math.cos(t) * 0.45, -1, Math.sin(t) * 0.45 - 0.12, feather, 0.045, hair, 0.2); }
    a.add(hip, S); a.add(kn, L);
    a.legs.push({ hip, knee: kn, front: z > rear + 0.4 });
  };
  return a;
}

const HORSE = {
  silver: { coat: (x, y, z) => (Math.sin(x * 21 + z * 13) * Math.sin(y * 19 - z * 11) > 0.35 ? 0xe9edf2 : 0xcfd5dc), low: (x, y) => (y < -0.2 ? 0x6b7078 : 0xb4bac2), mane: [0xffffff, 0xdfe8f5], nose: 0x5b5f66 },
  palomino: { coat: (x, y, z) => (y < 1.0 ? 0xe2b058 : 0xd79a3a), low: (x, y) => (y < -0.12 ? 0xfbf6ea : 0xd79a3a), mane: [0xfffaf0, 0xf6e6c2], nose: 0x8a6a4c, blaze: true },
  black: { coat: () => 0x17151a, low: () => 0x131116, mane: [0x201a22, 0x3a2222], nose: 0x0c0b0d },
  bay: { coat: (x, y, z) => (y < 1.02 ? 0x8a4a24 : 0x743a1b), low: (x, y) => (y < 0.0 ? 0xf6f1e6 : 0x4a2512), mane: [0x1b1310, 0x2a1b14], nose: 0xe6b9ab, blaze: true, feather: 0xf8f4ea },
  belgian: { coat: (x, y, z) => (y < 1.02 ? 0xd99a58 : 0xc98443), low: (x, y) => (y < 0.0 ? 0xf6eeda : 0xd99a58), mane: [0xfff3d6, 0xf0d9a6], nose: 0xd9a892, blaze: true, feather: 0xf6ead0 },
};
export function horse(M, look, heavy) {              // look: one of those, or colours of its own (horseMesh.js: the herds' horses)
  const c = HORSE[look] ?? look, w = heavy ? 1.24 : 1, a = frameOf(M, -0.62), S = shaper();
  S.tube([[0, 1.30, -0.93, .05, .08], [0, 1.31, -0.9, .14, .19], [0, 1.30, -0.8, .22, .28], [0, 1.27, -0.62, .28, .33], [0, 1.24, -0.38, .275, .315], [0, 1.2, -0.1, .28, .32], [0, 1.2, 0.2, .27, .345], [0, 1.23, 0.42, .245, .355], [0, 1.25, 0.62, .2, .30], [0, 1.24, 0.76, .14, .2], [0, 1.23, 0.82, .05, .08]].map(([x, y, z, p, q]) => [x, y, z, p * w, q * (heavy ? 1.08 : 1)]), c.coat, 16);
  a.add(a.body, S);
  a.neck = group(a.inner, 0, 1.36, 0.52); a.head = group(a.neck, 0, 0.55, 0.55);
  const N = shaper(), H = shaper(), T = shaper(), k = heavy ? 1.2 : 1;
  N.tube([[0, -0.2, -0.1, .15 * k, .27], [0, -0.1, 0.05, .165 * k, .32], [0, 0.06, 0.2, .13 * k, .265 * k], [0, 0.25, 0.34, .1 * k, .2 * k], [0, 0.42, 0.45, .082 * k, .15 * k], [0, 0.55, 0.53, .074, .122], [0, 0.6, 0.57, .04, .06]], (x, y, z) => c.coat(x, y + 1.3, z), 14);
  // The mane: locks off the crest, falling to one side and streaming; the forelock.
  if (c.fire) for (let i = 0; i < 46; i++) {               // or flames off it (horseMesh.js fireCoat), up and back, turned every way so there is fire from any side
    const t = (i % 23) / 22, crest = .3 - .16 * t, y = -.08 + t * .68 + crest * .62, z = -.02 + t * .56 - crest * .78, out = i % 2 ? 1 : -1;
    N.lock(out * .025, y - .07, z + .1, out * (.12 + .2 * (i % 3) / 2), .8, -.75, .42 + .12 * (i % 4) - .1 * t, .075, c.mane[i % 2], -.5, 0, i % 3 ? [0, .7, .7] : [1, 0, 0]);
  } else for (let i = 0; i < 34; i++) {
    const t = i / 33, crest = .3 - .16 * t, y = -.08 + t * .68 + crest * .62, z = -.02 + t * .56 - crest * .78, out = i % 4 ? 1 : -1;
    N.lock(out * .02, y - .06, z + .1, out * (.55 + .1 * (i % 2)), .12, -.4, .4 + .07 * (i % 3) - .1 * t, .05, c.mane[i % 2], 2.8, 0, [0, .75, .65]);
  }
  a.add(a.neck, N);
  H.tube([[0, 0.02, -0.07, .06, .08], [0, 0.0, 0.0, .1, .135], [0, -0.05, 0.1, .105, .15], [0, -0.13, 0.22, .085, .115], [0, -0.22, 0.35, .062, .08], [0, -0.28, 0.43, .062, .072], [0, -0.32, 0.485, .05, .055], [0, -0.335, 0.505, .02, .02]], (x, y, z) => (z > 0.38 ? c.nose : c.blaze && Math.abs(x) < 0.035 && y > -0.1 - z * 0.42 + 0.03 ? 0xfaf6ee : c.coat(x, y + 1.6, z)), 14);
  for (const s of [-1, 1]) { H.tube([[s * .055, .1, -0.02, .03, .022], [s * .065, .17, 0.0, .032, .02], [s * .06, .25, 0.02, .006, .006]], c.coat(0, 1.6, 0), 7); H.ball(s * .042, -0.285, 0.47, .012, .016, .012, 0x15100e, 6); }
  H.eye(0.093, -0.02, 0.13, 0.022);
  for (let i = 0; i < 5; i++) H.lock((i - 2) * 0.018, 0.115, -0.02, (i - 2) * 0.14, 0.12, 1, 0.27, 0.03, c.mane[i % 2], 2.6);
  a.add(a.head, H);
  a.tail = group(a.inner, 0, 1.42, -0.9);
  if (c.fire) for (let i = 0; i < 30; i++) { const t = (i % 6) / 5 - 0.5; T.lock(t * 0.09, 0, 0, t * 0.5, 0.25 - 0.2 * (i % 5), -1, 0.75 + 0.12 * (i % 5), 0.095, c.mane[i % 2], -1.1, 0, i % 2 ? [0, 1, 0] : [1, 0, 0]); }
  else for (let i = 0; i < 24; i++) { const t = (i % 6) / 5 - 0.5; T.lock(t * 0.08, 0, 0, t * 0.35, 0.32 - 0.12 * (i % 4), -1, 0.85 + 0.09 * (i % 5), 0.075, c.mane[i % 2], 2.7); }
  a.add(a.tail, T);
  const coat = (x, y, z) => c.coat(x, y + 1.1, z), R = heavy ? [.15, .085, .066, .085] : [.115, .062, .043, .055];
  for (const s of [-1, 1]) a.leg(s * .14 * w, 0.5, 1.1, 0.53, R, 0.085, coat, c.low, { feather: c.feather && 0.24, hair: c.feather });
  for (const s of [-1, 1]) a.leg(s * .14 * w, -0.6, 1.18, 0.55, [R[0] * 1.2, R[1], R[2], R[3]], 0.085, coat, c.low, { back: 0.09, feather: c.feather && 0.24, hair: c.feather });
  if (c.fire) for (const l of a.legs) {                    // and round each hoof
    const S = shaper(), y = 0.12 - (l.front ? 0.53 : 0.55), z = l.front ? 0.03 : 0.075;
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; S.lock(Math.cos(t) * .045, y, z + Math.sin(t) * .05, Math.cos(t) * .5, 1, Math.sin(t) * .4 - .55, .2 + .07 * (i % 3), .05, c.mane[i % 2], -.6, 0, i % 2 ? [0, 0, 1] : [1, 0, 0]); }
    a.add(l.knee, S);
  }
  a.scale = heavy ? 1.16 : 1.04; a.graze = [1.05, 0.75]; a.up = [-0.12, 0.05]; a.gait = heavy ? 5.2 : 7.5; a.show = 'rear';
  return a;
}

// Antlers, one side, as lines of points from the skull: a main beam and its tines. s: the side.
