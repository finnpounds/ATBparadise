// The legends drawn and moved (legends.js says who they are and where): a horse, a stag, a moose, a bison, cats far too big and far
// too small, birds. Smoother than the herds: each part is a skin drawn round a line of rings, with real normals, coloured by corner.
// The aura is in the one material they share the shape of: a glow round their edges in their own colour, manes, tails and plumes that
// stream with no wind, a soft halo behind and a few motes of light going up, day or night. Hoofed ones graze about their patch, look
// up, now and then show off, and keep out of the way of a bike ridden at them; cats and birds stay put and watch you.
// Built when you come within 220 m, let go past 260. About fifteen draw calls, for one animal at a time. Looks only: nothing blocks the bike.
import * as THREE from 'three';
import { LIGHT } from './sky.js';
import { roams, LEGENDS } from './legends.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
const beam = (S, s, pts, r, colour) => S.rod(pts.map(([x, y, z]) => [s * x, y, z]), r, r * 0.35, colour, 6);
const RACK = {
  whitestag(S, s, c) { beam(S, s, [[.05, .1, 0], [.14, .28, -.1], [.27, .46, -.12], [.36, .64, -.02], [.36, .8, .12]], .024, c); for (const t of [[[.09, .2, -.05], [.12, .28, .12], [.12, .38, .22]], [[.2, .37, -.11], [.22, .48, .04], [.22, .6, .1]], [[.31, .54, -.08], [.42, .66, -.14], [.45, .78, -.14]], [[.36, .68, .02], [.27, .82, .02], [.24, .92, .04]]]) beam(S, s, t, .016, c); },
  elk(S, s, c) { beam(S, s, [[.06, .1, 0], [.18, .32, -.14], [.32, .6, -.32], [.4, .9, -.5], [.38, 1.18, -.62]], .032, c); for (const t of [[[.08, .16, 0], [.12, .2, .2], [.12, .34, .36]], [[.12, .24, -.06], [.18, .3, .14], [.2, .44, .26]], [[.22, .42, -.2], [.28, .5, 0], [.3, .66, .1]], [[.32, .62, -.33], [.44, .74, -.18], [.48, .92, -.14]], [[.38, .84, -.46], [.52, .98, -.42], [.56, 1.12, -.42]], [[.4, 1.0, -.55], [.3, 1.14, -.42], [.28, 1.28, -.36]]]) beam(S, s, t, .02, c); },
  reindeer(S, s, c) { beam(S, s, [[.05, .1, 0], [.16, .3, -.2], [.28, .58, -.3], [.34, .86, -.18], [.3, 1.08, .04], [.26, 1.14, .16]], .022, c); for (const t of [[[.06, .15, 0], [.05, .2, .2], [.02, .3, .32]], [[.05, .2, .2], [.09, .28, .28]], [[.13, .24, -.13], [.2, .34, .08], [.22, .48, .16]], [[.32, .74, -.26], [.4, .84, -.38]], [[.34, .9, -.13], [.42, 1.06, -.12]], [[.31, 1.04, 0], [.38, 1.2, .04]], [[.27, 1.12, .12], [.27, 1.28, .16]]]) beam(S, s, t, .015, c); },
  moose(S, s, c) { beam(S, s, [[.07, .06, 0], [.26, .1, -.02], [.42, .2, 0]], .04, c); S.tube([[s * .38, .16, .02, .05, .03], [s * .56, .3, -.02, .24, .028], [s * .74, .5, -.06, .32, .026], [s * .88, .68, -.1, .22, .018]], c, 8); for (let i = 0; i < 6; i++) { const u = i / 5; beam(S, s, [[.62 + .24 * Math.sin(u * 2.6), .38 + .3 * u, .28 - u * .62], [.8 + .22 * Math.sin(u * 2.6), .6 + .36 * u, .36 - u * .84]], .024, c); } },
  ibex(S, s, c) { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * 2.5; pts.push([s * (.05 + .1 * i / 12), .1 + .5 * Math.sin(t) * 0.95, .0 - .5 * (1 - Math.cos(t))]); } S.tube(pts.map((p, i) => { const r = .055 * (1 - i / 12 * .75) * (i % 2 ? 0.82 : 1.1); return [...p, r * .75, r]; }), c, 8); },
};
RACK.whitereindeer = RACK.reindeer;
// Deer, elk, moose, reindeer, ibex. b: how deep the body is; n: how the neck stands.
const DEER = {
  whitestag: { coat: () => 0xf7f5f0, low: () => 0xf2efe8, belly: 0xffffff, rack: 0xe6d8bd, k: 1.18, b: 1, leg: 1, nose: 0xd9a9a0, ruff: 0xffffff, eye: 0x4a6a9a },
  elk: { coat: (x, y, z) => (z > 0.32 ? 0x5a3a22 : 0xb58a58), low: () => 0x4a3020, belly: 0x8a6844, rack: 0xd9c39a, k: 1.5, b: 1.12, leg: 1.08, nose: 0x1a1412, ruff: 0x4a2e1a, neckC: 0x57371f, rump: 0xe9d6b0 },
  reindeer: { coat: (x, y, z) => (z > 0.36 ? 0xeee8dc : 0x8f8478), low: (x, y) => (y < -0.28 ? 0xf2eee6 : 0x6f655c), belly: 0xe6dfd2, rack: 0xc9ac86, k: 1.12, b: 1.12, leg: 1.2, nose: 0xe2453a, ruff: 0xffffff, neckC: 0xefe9dd, rump: 0xffffff },
  whitereindeer: { coat: () => 0xf8f9fb, low: () => 0xe9edf1, belly: 0xffffff, rack: 0xe2dccb, k: 1.12, b: 1.12, leg: 1.2, nose: 0x3a3436, ruff: 0xffffff, eye: 0x4a6a9a },
  moose: { coat: () => 0x3f2b20, low: () => 0x8d8074, belly: 0x33241b, rack: 0xd6b98a, k: 1.72, b: 1.25, leg: 1.25, nose: 0x2a1d16, ruff: 0x4a3325, hump: 0.14, snout: 1.6 },
  ibex: { coat: () => 0x8d7152, low: () => 0x4b382a, belly: 0xcbb596, rack: 0x6c5a48, k: 1.12, b: 1.2, leg: 1.25, short: 0.82, nose: 0x2a211b, ruff: 0x5a4332, beard: true },
};
function deer(M, kind) {
  const c = DEER[kind], a = frameOf(M, -0.44), S = shaper(), q = c.short ?? 1, hip = 0.76 * q, b = c.b, coat = (x, y, z) => (c.rump && z < -0.5 && y > hip ? c.rump : y < hip - 0.02 ? c.belly : c.coat(x, y, z));
  S.tube([[0, hip + .15, -.62, .04, .06], [0, hip + .14, -.58, .12 * b, .15 * b], [0, hip + .12, -.44, .165 * b, .2 * b], [0, hip + .08, -.18, .17 * b, .195 * b], [0, hip + .07, .08, .175 * b, .215 * b], [0, hip + .1 + (c.hump ?? 0), .32, .165 * b, .24 * b], [0, hip + .14 + (c.hump ?? 0) * .7, .48, .125 * b, .2 * b], [0, hip + .16, .58, .04, .07]], coat, 14);
  a.add(a.body, S);
  a.neck = group(a.inner, 0, hip + 0.22, 0.42); a.head = group(a.neck, 0, 0.44, 0.24);
  const N = shaper(), H = shaper(), T = shaper(), nc = c.neckC ? () => c.neckC : c.coat;
  N.tube([[0, -.14, -.04, .12 * b, .2 * b], [0, .06, .06, .095 * b, .155 * b], [0, .26, .15, .07 * b, .11 * b], [0, .43, .23, .055, .08], [0, .48, .25, .03, .04]], nc, 12);
  for (let i = 0; i < 18; i++) { const t = (i % 9) / 8, s = i < 9 ? -1 : 1; N.lock(s * .045, .02 + t * .3, .1 + t * .1, s * .3, -1, .35, .16 + .05 * (i % 3), .035, c.ruff, 1); }   // the ruff down the throat
  a.add(a.neck, N);
  const sn = c.snout ?? 1;
  H.tube([[0, .01, -.07, .04, .05], [0, 0, 0, .07, .085], [0, -.03, .08, .068, .085], [0, -.08, .17, .046 * sn, .056 * sn], [0, -.12, .25, .036 * sn, .042 * sn], [0, -.14, .29 + .04 * (sn - 1), .03 * sn, .032 * sn], [0, -.145, .31 + .05 * (sn - 1), .012, .012]], (x, y, z) => (z > .27 ? c.nose : c.coat(x, 1, 0)), 12);
  if (kind === 'reindeer') H.ball(0, -.135, .315, .03, .028, .024, 0xff3b30);
  H.eye(.06, .0, .1, .015, c.eye);
  for (const s of [-1, 1]) { H.tube([[s * .05, .05, -.03, .02, .012], [s * .13, .09, -.05, .034, .014], [s * .2, .12, -.06, .006, .005]], c.coat(0, 1, 0), 7); RACK[kind](H, s, c.rack); }
  if (c.beard) for (let i = 0; i < 6; i++) H.lock((i - 2.5) * .01, -.14, .1 + i * .015, 0, -1, .1, .22, .02, 0x3a2b20, .1);
  a.add(a.head, H);
  a.tail = group(a.inner, 0, hip + .24, -.6);
  for (let i = 0; i < 7; i++) T.lock((i - 3) * .012, 0, 0, (i - 3) * .06, -.5, -1, .2, .03, c.rump ?? c.belly, .6);
  a.add(a.tail, T);
  const low = c.low, up1 = (x, y, z) => c.coat(x, 1, z), r = [.075 * c.leg, .036 * c.leg, .025 * c.leg, .03 * c.leg];
  for (const s of [-1, 1]) a.leg(s * .095 * b, .36, hip + .08, .38 * q, r, .05, up1, low);
  for (const s of [-1, 1]) a.leg(s * .095 * b, -.42, hip + .12, .42 * q, [r[0] * 1.25, r[1], r[2], r[3]], .05, up1, low, { back: .07 });
  a.scale = c.k; a.graze = [1.35, .5]; a.up = [-.05, .05]; a.gait = 7; a.show = kind === 'ibex' ? 'rear' : 'bugle';
  return a;
}

// Cattle: Morag with her fringe, and a bison.
function bovine(M, bison) {
  const a = frameOf(M, -0.6), S = shaper(), c = bison ? 0x4a2f1d : 0xcf8a35, lit = bison ? 0x7a5433 : 0xf0b557, dark = bison ? 0x24170f : 0xb87326, hump = bison ? .19 : 0;
  const coat = bison ? (x, y, z) => (z > 0.1 ? 0x33211a : 0x75502f) : (x, y) => (y > 1.3 ? lit : c);
  S.tube([[0, 1.05, -.9, .08, .1], [0, 1.05, -.84, .24, .27], [0, 1.03, -.62, .32, .34], [0, 1.0, -.25, .36, .38], [0, 1.02 + hump * .5, .1, .36, .4 + hump * .4], [0, 1.06 + hump, .38, .33, .42 + hump * .4], [0, 1.08 + hump * .8, .6, .26, .36 + hump * .3], [0, 1.08, .76, .1, .14]], coat, 16);
  // The coat: long hair hung over both sides; on a bison, over the shoulders and front only.
  for (let r = 0; r < 4; r++) for (let i = 0; i < 27; i++) for (const s of [-1, 1]) {
    const z = -.84 + i / 26 * 1.54, y = 1.36 - r * .16; if (bison && z < .12) continue;
    S.lock(s * (.2 + r * .05), y + hump * Math.max(0, z), z, s * .45, -1, ((i * 7 + r) % 5 - 2) * .07, .36 + .07 * ((i + r) % 3), .045, (i + r) % 3 ? bison ? 0x3a2519 : c : bison ? 0x54382a : lit, 1.3);
  }
  a.add(a.body, S);
  a.neck = group(a.inner, 0, bison ? 1.08 : 1.18, .62); a.head = group(a.neck, 0, bison ? -.02 : .16, .34);
  const N = shaper(), H = shaper(), T = shaper(), fur = bison ? 0x2b1b13 : c;
  N.tube([[0, 0, -.12, .24, .32], [0, bison ? 0 : .08, .14, .2, .25], [0, bison ? -.02 : .15, .32, .16, .19], [0, bison ? -.02 : .16, .38, .06, .08]], fur, 12);
  if (bison) for (let i = 0; i < 22; i++) N.lock(((i % 6) - 2.5) * .06, -.1 - .05 * (i % 4), .02 + i * .012, 0, -1, .15, .34, .06, i % 2 ? 0x1d120d : 0x3a2519, .1);
  a.add(a.neck, N);
  H.tube([[0, .04, -.1, .08, .1], [0, .03, 0, .16, .17], [0, -.03, .14, .15, .17], [0, -.13, .28, .11, .125], [0, -.21, .39, .105, .1], [0, -.24, .44, .06, .06]], (x, y, z) => (z > .37 ? (bison ? 0x17100c : 0xe0ab98) : fur), 14);
  for (const s of [-1, 1]) {
    H.tube([[s * .13, .06, 0, .03, .02], [s * .24, .04, -.02, .06, .02], [s * .32, -.02, -.03, .01, .01]], fur, 7);
    if (bison) H.rod([[s * .13, .12, .02], [s * .24, .16, .02], [s * .28, .28, .03], [s * .25, .36, .05]], .04, .008, 0x1a1512, 8);
    else H.rod([[s * .1, .14, 0], [s * .3, .16, .04], [s * .52, .14, .1], [s * .7, .26, .13], [s * .78, .46, .1]], .045, .008, (x) => (Math.abs(x) > .7 ? 0x3a2c22 : 0xf0e4c6), 9);
    H.ball(s * .045, -.21, .435, .016, .018, .014, 0x2a1712, 6);
  }
  H.eye(.135, -.01, .16, .02);
  for (let i = 0; i < (bison ? 16 : 22); i++) { const u = (i % 8) / 7 - .5; H.lock(u * .22, .19, .0 + .02 * (i % 3), u * .5, -.1, 1, bison ? .22 : .38 + .05 * (i % 3), .038, bison ? 0x1d120d : i % 3 ? lit : c, 2.6); }   // the fringe
  a.add(a.head, H);
  a.tail = group(a.inner, 0, 1.25, -.88);
  T.rod([[0, 0, 0], [0, -.25, -.08], [0, -.55, -.08]], .03, .018, fur); for (let i = 0; i < 8; i++) T.lock(0, -.5, -.08, (i % 3 - 1) * .2, -1, (i % 2 - .5) * .3, .32, .035, bison ? 0x1d120d : lit, .1);
  a.add(a.tail, T);
  const low = bison ? () => 0x24170f : () => dark, r = [.13, .075, .055, .065];
  for (const s of [-1, 1]) a.leg(s * .19, .46, .86, .42, r, .07, () => fur, low, { feather: .16, hair: bison ? 0x2b1b13 : lit });
  for (const s of [-1, 1]) a.leg(s * .19, -.58, .9, .44, [.15, .08, .055, .065], .07, () => (bison ? 0x75502f : c), low, { back: .06, feather: bison ? 0 : .16, hair: lit });
  a.scale = bison ? 1.18 : 1.02; a.graze = [.75, .55]; a.up = [bison ? .1 : -.05, 0]; a.gait = 6; a.show = 'bugle';
  return a;
}

// A cat sat up, tail round its feet. Very big or very small.
const CAT = {
  ginger: { base: 0xe58f38, stripe: 0xc0651f, bib: 0xfdf3e2, eye: 0x9fd05a }, tabby: { base: 0x9a7a55, stripe: 0x4e3a28, bib: 0xe9dcc6, eye: 0xf0c040 }, grey: { base: 0x7e858d, stripe: 0x666c74, bib: 0xf2f2f0, eye: 0xf2a93a },
  tuxedo: { base: 0x1d1c20, bib: 0xfaf8f4, eye: 0xd9d84a }, calico: { base: 0xf6f1e8, patch: [0xe08a34, 0x2a2624], bib: 0xffffff, eye: 0x8ec46a }, cream: { base: 0xf0dcb4, stripe: 0xdcbf8c, bib: 0xfffaf0, eye: 0x7fb8d8 },
};
function cat(M, look, big) {
  const c = CAT[look] ?? CAT.cream, root = new THREE.Group(); root.rotation.order = 'YXZ';
  const body = group(root), S = shaper(), fur = (x, y, z) => {
    if (z > .03 && Math.abs(x) < .035 && y > .06 && y < .22) return c.bib;
    if (c.patch) { const n = Math.sin(x * 31 + 1) + Math.sin(y * 27 + z * 19); return n > .9 ? c.patch[0] : n < -1 ? c.patch[1] : c.base; }
    return c.stripe && Math.sin(y * 95 + Math.abs(x) * 30) > .45 && z < .06 ? c.stripe : c.base;
  };
  const f = big ? 1.22 : 1;                                     // the big ones are stout too
  S.tube([[0, .012, -.05, .07 * f, .085], [0, .03, -.045, .098 * f, .105], [0, .075, -.04, .1 * f, .1], [0, .13, -.015, .082 * f, .083], [0, .18, .012, .064 * f, .064], [0, .225, .03, .05 * f, .05], [0, .25, .036, .03, .03]], fur, 16);
  for (const s of [-1, 1]) {
    S.tube([[s * .034, .17, .045, .022, .024], [s * .034, .1, .07, .019, .021], [s * .034, .03, .078, .017, .018], [s * .034, .012, .09, .021, .024], [s * .034, .006, .1, .01, .012]], (x, y) => (y < .05 && (c.bib !== c.base) ? c.bib : c.base), 9);   // front legs and paws
    S.ball(s * .085 * f, .045, .0, .035, .045, .07, fur); S.ball(s * .08 * f, .015, .06, .022, .015, .035, c.bib);                         // haunch and hind paw
  }
  const m = S.mesh(M); body.add(m);
  const head = group(root, 0, .262, .04), H = shaper(), k = big ? 1.12 : 1.18;   // a small cat is mostly head
  H.ball(0, .03, 0, .066 * k, .057 * k, .058 * k, (x, y, z) => (z > .025 && y < .025 ? c.bib : c.patch ? (x > .01 ? c.patch[0] : x < -.03 ? c.patch[1] : c.base) : c.stripe && y > .05 && Math.sin(x * 190) > .3 ? c.stripe : c.base), 14);
  H.ball(0, .008, .052 * k, .03, .021, .019, c.bib); H.ball(0, .02, .07 * k, .0075, .0055, .005, 0xe58a92, 7);
  for (const s of [-1, 1]) {
    H.tube([[s * .042, .068, -.004, .026, .014], [s * .05, .1, -.002, .016, .009], [s * .054, .128, 0, .003, .003]], c.patch ? c.patch[(s + 1) / 2] : c.base, 8);
    H.tube([[s * .043, .074, .008, .015, .006], [s * .051, .112, .006, .003, .003]], 0xeba9a4, 6);
    H.ball(s * .028, .035, .055 * k, .0135, .015, .008, c.eye, 9); H.ball(s * .028, .035, .062 * k, .0052, .012, .004, 0x0c0a0a, 7); H.ball(s * .025, .041, .0655 * k, .003, .003, .002, 0xffffff, 5);
    for (let i = 0; i < 3; i++) H.rod([[s * .02, .008 + i * .004, .062], [s * (.085 + .005 * i), .0 + i * .013, .05]], .0009, .0004, 0xffffff, 3);
  }
  head.add(H.mesh(M));
  const tail = group(root, 0, .03, -.14), T = shaper(), pts = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10 * 2.6; pts.push([.155 * f * Math.sin(t), -.004 + .004 * Math.sin(t * 2), .15 - .16 * Math.cos(t) - .02, .021 - .004 * i / 10, .021 - .004 * i / 10]); }
  T.tube(pts, (x, y, z) => (z > .15 ? c.bib : c.stripe && Math.sin((x + z) * 90) > .2 ? c.stripe : c.base), 9); tail.add(T.mesh(M));
  if (!big) {                                                   // a small one sits on a stump, or you would never find it
    const st = shaper(); st.tube([[0, -.1, 0, .2, .2], [0, .06, 0, .155, .155], [0, .3, 0, .14, .14], [0, .34, 0, .135, .135]], (x, y) => (y > .33 ? 0xd9bd8c : 0x5f4732), 10);
    const w = st.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); root.add(w);
    for (const g of [body, head, tail]) { g.position.multiplyScalar(.62); g.position.y += .34; g.scale.setScalar(.62); }
  }
  return { root, body, head, tail, cat: true, legs: [], scale: big ? 3.3 : 1, eyeY: big ? .95 : .52, headTurn: 1.0 };
}

// A bird that sits: an owl, an eagle, a condor. Folded wings, and wings to open.
const SITTER = {
  owl: { coat: (x, y, z) => (Math.sin(y * 70) * Math.sin(x * 60 + z * 40) > .55 ? 0x9a948c : 0xfbfaf6), head: 0xffffff, beak: 0x2a2725, eye: 0xffd21f, wing: [0xffffff, 0xd9d5cc], leg: 0xffffff, k: 1.25, round: 1.45, span: .62 },
  eagle: { coat: (x, y) => (y > .5 ? 0xc9b28c : 0x6a4d33), head: 0xe9dcc0, beak: 0xf2c230, eye: 0xf6dc6a, wing: [0x5b4029, 0x3f2c1d], leg: 0xf0c02c, k: 1.4, round: 1, span: 1.05, tail: 0xffffff },
  condor: { coat: () => 0x1c1a1c, head: 0xf0703c, beak: 0xe9dcc6, eye: 0xc03028, wing: [0x1c1a1c, 0xf4f1ea], leg: 0xb9b2aa, k: 1.45, round: .95, span: 1.3, ruff: 0x2a262a },
};
function sitter(M, kind) {
  const c = SITTER[kind], root = new THREE.Group(); root.rotation.order = 'YXZ';
  const snag = shaper(), wood = (x, y) => (Math.sin(y * 9 + x * 20) > 0 ? 0x8f8273 : 0x7a6e61), H0 = .62;
  snag.tube([[0, -.3, 0, .2, .2], [.02, .1, 0, .13, .12], [-.02, .4, .02, .1, .1], [0, H0, 0, .085, .09]], wood, 8); snag.rod([[0, .3, 0], [.25, .5, -.08], [.34, .72, -.1]], .05, .015, wood);
  root.add(snag.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
  const bird = group(root, 0, H0, 0); bird.scale.setScalar(c.k);
  const S = shaper(), r = c.round > 1.2 ? 1.18 : 1;
  S.tube([[0, .02, -.1, .03, .03], [0, .07, -.06, .08 * r, .09], [0, .16, -.02, .115 * r, .12], [0, .27, .02, .12 * r, .115], [0, .36, .035, .09 * r, .085], [0, .43, .03, .05 * r, .05]], (x, y, z) => c.coat(x, y + .1, z), 14);
  for (let i = -3; i <= 3; i++) S.lock(i * .018, .08, -.1, i * .07, -.75, -.7, .27, .028, c.tail ?? c.wing[0], 0, .1);
  for (const s of [-1, 1]) { S.tube([[s * .045, .09, .03, .034, .036], [s * .045, .02, .04, .022, .022], [s * .045, 0, .04, .016, .016]], c.leg === 0xffffff ? c.leg : c.coat(0, .3, 0), 8); for (const d of [-1, 0, 1]) S.rod([[s * .045, .008, .04], [s * .045 + d * .025, .006, .1]], .011, .005, c.leg, 5); }
  if (c.ruff) for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; S.lock(Math.cos(t) * .05, .4, .03 + Math.sin(t) * .05, Math.cos(t), -.2, Math.sin(t), .09, .025, c.ruff, 1); }
  bird.add(S.mesh(M));
  const head = group(bird, 0, .44, .04), H = shaper(), o = c.round;
  H.ball(0, .04, 0, .058 * o, .055 * o, .06 * (o > 1.2 ? 1.2 : 1), c.head, 12);
  if (kind === 'owl') { for (const s of [-1, 1]) { H.ball(s * .034, .05, .058, .036, .04, .012, 0xf1efe9, 12); H.ball(s * .034, .053, .068, .02, .021, .008, c.eye, 10); H.ball(s * .034, .053, .075, .01, .011, .004, 0x0a0a0a, 8); } H.tube([[0, .04, .068, .012, .012], [0, .02, .088, .008, .01], [0, .006, .084, .002, .002]], c.beak, 7); }
  else { H.eye(.045, .055, .03, .011, c.eye); H.tube([[0, .035, .045, .024, .028], [0, .035, .085, .02, .024], [0, .02, .118, .012, .014], [0, -.008, .124, .003, .003]], c.beak, 9); if (kind === 'eagle') for (const s of [-1, 1]) H.tube([[s * .03, .075, .035, .02, .006], [s * .044, .068, .055, .01, .004]], 0xb89a6c, 6); }
  head.add(H.mesh(M));
  const wings = [-1, 1].map(s => { const w = group(bird, s * .1 * r, .35, 0), W = shaper(); wingOf(W, s, c.span, c.wing); w.add(W.mesh(M)); return w; });
  const folded = shaper(); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) folded.lock(s * (.105 * r + .004 * i), .36 - i * .02, .03 - i * .025, s * .1, -1, -.42, .34 + .02 * i, .042, c.wing[i > 3 && kind !== 'condor' ? 1 : 0], .1, .05);
  const fold = folded.mesh(M); bird.add(fold);
  return { root, body: bird, head, wings, fold, legs: [], scale: 1, headTurn: kind === 'owl' ? 2.6 : 1.4, show: 'spread', eyeY: 1.15 };
}
// A wing held out to side s: its arm, and feathers fanned off it.
function wingOf(W, s, span, [a, b]) {
  W.tube([[0, 0, 0, .03, .05], [s * span * .3, .06, .03, .024, .05], [s * span * .55, .05, .02, .018, .04], [s * span * .62, .04, 0, .006, .01]], a, 8);
  for (let i = 0; i < 17; i++) {
    const u = i / 16, x = s * span * (.02 + .58 * u), out = Math.max(0, (u - .45) / .55);
    W.lock(x, .05 * Math.sin(u * 2.4), 0, s * out * 1.5, .06 * out, -1 + out * .75, span * (.3 + .16 * out), span * .042, u > .5 ? b : a, .05, .12);
    if (i % 2 === 0 && u < .8) W.lock(x, .012 + .05 * Math.sin(u * 2.4), .02, s * out, 0, -1, span * .16, span * .05, a, .05, .05);
  }
}

// A bird that wades: a crane, a heron, a flamingo.
const WADER = {
  crane: { body: 0xffffff, neck: (x, y) => (y > .1 && y < .52 ? 0x16161a : 0xffffff), leg: 0x26262b, wing: [0xffffff, 0x16161a], beak: 0xb9b48c, cap: 0xe0262e, bill: .17, k: 1.12, tail: 0x16161a },
  heron: { body: 0x7e95ae, neck: () => 0xb9c2cc, leg: 0x8a7a55, wing: [0x7e95ae, 0x3c4a5e], beak: 0xe0a83a, cap: 0x1d2430, bill: .19, k: 1.05, plume: true, face: 0xf4f4f2, tail: 0x5d728a },
  flamingo: { body: 0xff8fab, neck: () => 0xffa1b8, leg: 0xf07a96, wing: [0xff7f9f, 0x1c1518], beak: 0xf7dcd2, bent: true, bill: .1, k: 1.1, tail: 0xffa1b8, one: true },
};
function wader(M, kind) {
  const c = WADER[kind], root = new THREE.Group(); root.rotation.order = 'YXZ';
  const body = group(root, 0, .72, 0), S = shaper();
  S.tube([[0, .04, -.27, .02, .02], [0, .05, -.2, .07, .07], [0, .06, -.06, .11, .125], [0, .07, .08, .1, .12], [0, .1, .18, .06, .075], [0, .13, .23, .025, .03]], c.body, 14);
  for (let i = 0; i < 14; i++) S.lock((i % 5 - 2) * .025, .1 + .01 * (i % 3), -.14, (i % 5 - 2) * .1, .25, -1, .26, .035, i % 2 ? c.tail : c.body, 1.5);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) S.lock(s * (.1 + .003 * i), .15 - i * .014, .1 - i * .035, s * .12, -.2, -1, .24, .036, i > 5 ? c.wing[1] : c.wing[0], .25, .05);
  body.add(S.mesh(M));
  const neck = group(body, 0, .12, .18), N = shaper();          // an S of a neck, and the head on the end of it
  const bend = kind === 'heron' ? [[0, -.03, -.03], [0, .08, .09], [0, .2, .07], [0, .33, -.02], [0, .45, .0], [0, .54, .06]] : [[0, -.03, -.03], [0, .07, .08], [0, .19, .1], [0, .34, .05], [0, .48, .03], [0, .57, .07]];
  N.tube(bend.map((p, i) => [...p, .034 - .0035 * i, .036 - .0035 * i]), c.neck, 10);
  neck.add(N.mesh(M));
  const head = group(neck, 0, .57, .08), H = shaper(), bl = c.bill;
  H.ball(0, .01, .01, .03, .033, .048, c.cap && kind === 'crane' ? (x, y, z) => (y > .028 ? c.cap : z > .02 ? 0x16161a : 0xffffff) : c.face ? (x, y) => (y > .022 ? c.cap : c.face) : 0xffa1b8, 12);
  H.eye(.026, .014, .025, .007, 0xf0d060);
  if (c.bent) H.tube([[0, .005, .045, .018, .02], [0, -.005, .085, .017, .019], [0, -.045, .108, .012, .015], [0, -.08, .102, .003, .003]], (x, y) => (y < -.035 ? 0x1a1416 : c.beak), 9);
  else H.tube([[0, .003, .045, .012, .015], [0, -.005, .045 + bl * .5, .008, .01], [0, -.012, .045 + bl, .002, .002]], c.beak, 8);
  if (c.plume) for (const s of [-1, 1]) H.lock(s * .008, .035, -.02, s * .1, .1, -1, .24, .01, c.cap, .5);
  head.add(H.mesh(M));
  const legs = [-1, 1].map(s => {
    const hip = group(root, s * .05, .72, .0), kn = group(hip, 0, -.36, 0), A = shaper(), B = shaper();
    A.tube([[0, .06, 0, .035, .04], [0, -.06, 0, .018, .02], [0, -.34, 0, .009, .009], [0, -.37, 0, .014, .014]], (x, y) => (y > -.05 ? c.body : c.leg), 8);
    B.tube([[0, .01, 0, .013, .013], [0, -.04, 0, .008, .008], [0, -.35, 0, .008, .008]], c.leg, 7); for (const d of [-1, 0, 1]) B.rod([[0, -.35, 0], [d * .045, -.358, .08]], .007, .004, c.leg, 5); B.rod([[0, -.35, 0], [0, -.358, -.04]], .006, .003, c.leg, 5);
    hip.add(A.mesh(M)); kn.add(B.mesh(M));
    return { hip, knee: kn };
  });
  const wings = [-1, 1].map(s => { const w = group(body, s * .08, .16, .08), W = shaper(); wingOf(W, s, .95, c.wing); w.add(W.mesh(M)); return w; });
  return { root, body, neck, head, wings, legs, wade: true, one: c.one, scale: c.k, headTurn: 1.2, show: 'dance', eyeY: 1.3 };
}
// The white peacock: a fan of plumes, opened when somebody is there to see it.
function peacock(M) {
  const root = new THREE.Group(); root.rotation.order = 'YXZ';
  const body = group(root, 0, .36, 0), S = shaper(), W = 0xfbfaf8;
  S.tube([[0, .03, -.24, .03, .03], [0, .05, -.16, .09, .085], [0, .06, 0, .12, .125], [0, .1, .12, .1, .115], [0, .2, .17, .055, .06], [0, .34, .16, .032, .034], [0, .45, .17, .026, .028], [0, .48, .18, .012, .012]], W, 14);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) S.lock(s * .11, .12 - i * .014, .08 - i * .035, s * .1, -.15, -1, .22, .036, i % 2 ? 0xefeae2 : W, .3, .05);
  body.add(S.mesh(M));
  const head = group(body, 0, .47, .18), H = shaper();
  H.ball(0, .015, .015, .03, .03, .042, W, 11); H.eye(.026, .02, .03, .007); H.tube([[0, .01, .05, .012, .012], [0, .002, .085, .003, .003]], 0xe6cfae, 7);
  for (let i = -2; i <= 2; i++) { H.rod([[0, .04, 0], [i * .016, .11, -.015]], .0016, .0012, 0xe8e2d6, 3); H.ball(i * .017, .116, -.016, .008, .008, .004, W, 6); }
  head.add(H.mesh(M));
  const legs = [-1, 1].map(s => { const hip = group(root, s * .05, .36, 0), A = shaper(); A.tube([[0, .04, 0, .04, .045], [0, -.08, 0, .016, .018], [0, -.35, 0, .01, .01]], (x, y) => (y > -.06 ? W : 0xd9b9a0), 8); for (const d of [-1, 0, 1]) A.rod([[0, -.35, 0], [d * .04, -.355, .07]], .008, .004, 0xd9b9a0, 5); hip.add(A.mesh(M)); return { hip, knee: group(hip) }; });
  // Each plume its own little group would be many draws: two fans of plumes, one set behind the other, turned as one from trailing to upright and opened by scale.
  const fan = group(body, 0, .08, -.16), F = shaper(), N = 31;
  for (let row = 0; row < 3; row++) for (let i = 0; i < N; i++) {
    const t = (i / (N - 1) - .5) * 2.9 + (row % 2) * .045, len = 1.16 - row * .26 - .1 * Math.abs(t), x = Math.sin(t), y = Math.cos(t);
    F.lock(0, 0, row * .012, x, y, 0, len, .05 - row * .008, row % 2 ? 0xffffff : 0xece8f2, 0, .28, [y, -x, 0]);
    F.ball(x * len * .96, y * len * .96, row * .014 + .004, .034, .034, .006, 0xffffff, 8); F.ball(x * len * .96, y * len * .96, row * .014 + .011, .016, .016, .004, 0xe9e2ff, 7);
  }
  fan.add(F.mesh(M));
  return { root, body, head, fan, legs, scale: 1.25, headTurn: 1.2, show: 'fan', eyeY: .95 };
}

export function buildLegend(l) {
  const M = coatOf(l.aura), k = l.kind;
  const a = k === 'mustang' ? horse(M, l.coat, false) : k === 'clydesdale' ? horse(M, l.coat, true) : DEER[k] ? deer(M, k) : k === 'highlandcow' ? bovine(M, false) : k === 'bison' ? bovine(M, true)
    : k === 'bigcat' ? cat(M, l.coat, true) : k === 'tinycat' ? cat(M, l.coat, false) : SITTER[k] ? sitter(M, k) : WADER[k] ? wader(M, k) : peacock(M);
  a.root.scale.setScalar(a.scale);
  a.material = M;
  return a;
}
// Pose one: nod 0 (head up) to 1 (grazing), look: the head's turn, step: the legs' phase, stride: how far they reach, show: its party piece, 0 to 1.
export function poseLegend(a, { nod = 0, look = 0, step = 0, stride = 0, canter = 0, show = 0, t = 0, near = 0 } = {}) {
  const breathe = 1 + 0.012 * Math.sin(t * 1.6);
  if (a.tip) {
    const rear = a.show === 'rear' ? show : 0, call = a.show === 'bugle' ? show : 0;
    a.tip.rotation.x = -0.72 * rear + canter * 0.09 * Math.sin(step);
    a.body.scale.set(breathe, breathe, 1);
    a.neck.rotation.set(a.up[0] + (a.graze[0] - a.up[0]) * nod + 0.2 * rear - 0.25 * call, look * 0.55, 0); a.head.rotation.set(a.up[1] + a.graze[1] * nod + 0.35 * rear - 0.55 * call, look * 0.45, 0);
    a.tail.rotation.set(-0.25 * canter - 0.2 * rear, 0.22 * Math.sin(t * 1.3), 0);
    a.legs.forEach((l, i) => {
      const ph = step + (canter ? (l.front ? 0 : 2.4) + (i % 2) * 0.55 : (i === 0 || i === 3 ? 0 : Math.PI)), swing = Math.sin(ph) * stride, lift = Math.max(0, Math.cos(ph)) * stride;
      l.hip.rotation.x = -swing - (l.front ? rear * (0.75 + 0.35 * Math.sin(t * 5 + i * 2)) : -0.72 * rear);
      l.knee.rotation.x = lift * 1.3 + (l.front ? rear * (1.5 + 0.3 * Math.sin(t * 5 + i * 2)) : 0);
    });
    return;
  }
  a.head.rotation.set(a.cat ? 0.04 * Math.sin(t * 0.7) : 0.05 * Math.sin(t * 0.9), clamp(look, -a.headTurn, a.headTurn), a.cat ? 0.12 * Math.sin(t * 0.33) : 0);
  if (a.cat) { a.body.scale.set(breathe * 1.004, breathe, breathe); if (a.scale === 1) a.body.scale.multiplyScalar(0.62); a.tail.rotation.y = 0.12 * Math.sin(t * 1.1); return; }
  if (a.wings) {
    const beat = Math.sin(t * (a.wade ? 5 : 3)) * (a.wade ? 0.55 : 0.18);
    a.wings.forEach((w, i) => { const s = i ? 1 : -1; w.visible = show > 0.03; w.scale.setScalar(Math.max(0.05, show)); w.rotation.z = s * (0.25 + beat) * show; w.rotation.y = s * 0.15; w.rotation.x = a.wade ? -0.45 : -1.05; });
    if (a.fold) a.fold.visible = show < 0.5;
  }
  if (a.wade) {
    const hop = a.show === 'dance' ? show * Math.abs(Math.sin(t * 2.5)) : 0;
    a.body.position.y = 0.72 + hop * 0.22; a.neck.rotation.x = 0.06 * Math.sin(t * 0.8) - 0.4 * show * Math.sin(t * 2.5);
    a.legs.forEach((l, i) => { l.hip.position.y = a.body.position.y; const tuck = a.one && i ? 1 - show : hop * (i ? 0.8 : 0.4); l.hip.rotation.x = -0.5 * tuck; l.knee.rotation.x = 2.1 * tuck; });
  }
  if (a.fan) { const f = show; a.fan.rotation.x = -1.42 + 1.3 * f + 0.012 * f * Math.sin(t * 26) * (Math.sin(t * 0.9) > 0.4 ? 1 : 0); a.fan.scale.x = 0.12 + 0.88 * f; }
}

// ---- The aura that isn't on the coat: a soft halo behind, and motes going up ----
let puff = null;
function soft() {
  if (puff) return puff;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.42)'); r.addColorStop(0.65, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return puff = new THREE.CanvasTexture(c);
}
const MOTES = 34;
function auraOf(l, scene) {
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: l.aura, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0.3 }));
  const geo = new THREE.BufferGeometry(), at = new Float32Array(MOTES * 3), col = new Float32Array(MOTES * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(at, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const motes = new THREE.Points(geo, new THREE.PointsMaterial({ map: soft(), size: Math.max(0.07, 0.05 + l.h * 0.035), vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  motes.frustumCulled = false;
  scene.add(halo, motes);
  const c = new THREE.Color(l.aura).lerp(new THREE.Color(0xffffff), 0.25), wide = Math.max(0.35, l.h * 0.62), tall = Math.max(0.9, l.h * 1.35);
  return { halo, motes, frame(x, y, z, t, k) {
    for (let i = 0; i < MOTES; i++) {
      const life = (t * (0.1 + 0.05 * ((i * 7) % 5) / 5) + i * 0.618) % 1, a = i * 2.4 + t * 0.25, r = wide * (0.45 + 0.75 * ((i * 13) % 10) / 10), b = Math.sin(life * Math.PI) * (0.6 + 0.4 * Math.sin(t * 5 + i)) * k;
      at[i * 3] = x + Math.cos(a) * r; at[i * 3 + 1] = y + 0.05 + life * tall; at[i * 3 + 2] = z + Math.sin(a) * r;
      col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b;
    }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
    halo.position.set(x, y + l.h * 0.5, z); halo.scale.setScalar(Math.max(1.1, l.h * 2.5) * (1 + 0.04 * Math.sin(t * 1.7))); halo.material.opacity = 0.3 * k * (0.85 + 0.15 * Math.sin(t * 1.7));
  }, free() { scene.remove(halo, motes); halo.material.dispose(); geo.dispose(); motes.material.dispose(); } };
}

// ---- Living out there ---- places: layLegends' (legends.js). bike: for how fast it is coming. light(): 0 by night to 1 by day.
export function createLegends({ scene, world, bike, places, light = () => 1 }) {
  const list = places.map(l => ({ l, a: null, aura: null, x: l.x, z: l.z, yaw: l.yaw, nod: 0, look: 0, show: 0, state: 'look', t: 4, step: 0, stride: 0, showT: 6 + l.id.length }));
  const dry = (x, z) => !/water|ice/.test(world.surfaceAt(x, z)) && !world.blocked(x, z, 0);
  function drop(o) { if (!o.a) return; scene.remove(o.a.root); o.a.root.traverse(q => q.geometry?.dispose()); o.a.material.dispose(); o.aura.free(); o.a = o.aura = null; }
  function frame(dt, now, who = bike) {
    const t = now / 1000, speed = who === bike ? Math.hypot(bike.vx || 0, bike.vz || 0) : 0;
    clock.value = t % 3600;
    for (const o of list) {
      const { l } = o, dx = o.x - who.x, dz = o.z - who.z, d = Math.hypot(dx, dz);
      if (d > 260) { drop(o); continue; }
      if (!o.a) { if (d > 220) continue; o.a = buildLegend(l); o.aura = auraOf(l, scene); scene.add(o.a.root); }
      const near = d < 40, toYou = wrap(Math.atan2(-dx, -dz) - o.yaw);
      let v = 0, want = o.yaw, nod = 0, canter = 0;
      o.t -= dt; o.showT -= dt;
      if (roams(l)) {
        if (o.state !== 'run' && ((speed > 4.5 && d < 15) || (speed > 2 && d < 6))) { o.state = 'run'; o.t = 3.2; o.showT = Math.max(o.showT, 5); }
        else if (o.state !== 'run' && o.state !== 'shift' && d < 2.6) { o.state = 'shift'; o.t = 2; }
        if (o.state === 'run') { want = Math.atan2(dx, dz); v = 7; canter = 1; if (o.t <= 0 || d > 32) { o.state = 'look'; o.t = 6; } }
        else if (o.state === 'shift') { want = Math.atan2(dx, dz); v = 1.2; if (o.t <= 0 || d > 5) { o.state = 'look'; o.t = 4; } }
        else if (o.state === 'walk') { const tx = o.to[0] - o.x, tz = o.to[1] - o.z; want = Math.atan2(tx, tz); v = 0.9; nod = 0.25; if (Math.hypot(tx, tz) < 0.6 || o.t <= 0) { o.state = 'graze'; o.t = 9; } }
        else if (o.state === 'graze') { nod = 1 + 0.04 * Math.sin(t * 5); if (near && Math.abs(toYou) < 2.4 && Math.random() < dt * 0.25 || o.t <= 0) { o.state = 'look'; o.t = 5 + Math.random() * 5; } }
        else if (o.t <= 0) {                                    // looked about long enough: wander, or put the head down
          const off = Math.hypot(o.x - l.x, o.z - l.z), a = Math.random() * 6.283, r = off > 10 ? 0 : 3 + Math.random() * 6, x = off > 10 ? l.x : o.x + Math.sin(a) * r, z = off > 10 ? l.z : o.z + Math.cos(a) * r;
          if ((off > 10 || Math.random() < 0.55) && dry(x, z)) { o.state = 'walk'; o.to = [x, z]; o.t = 40; } else { o.state = 'graze'; o.t = 8 + Math.random() * 8; }
        }
      }
      // Its party piece, now and then, and more often with somebody there: a horse rears, a stag throws its head back, a bird opens its wings.
      const piece = o.a.show;
      if (piece === 'fan') o.want = d < 26 ? 1 : 0;
      else if (piece) { if (o.showT <= 0 && d < 90 && (!roams(l) || o.state === 'look')) { o.want = 1; o.off = 2.4 + (roams(l) ? 0 : 2); o.showT = 14 + Math.random() * 14; } if (o.want && (o.off -= dt) <= 0) o.want = 0; }
      o.show += ((o.want ?? 0) - o.show) * Math.min(1, dt * (piece === 'fan' ? 1.6 : 3));
      const turn = wrap(want - o.yaw); o.yaw += turn * Math.min(1, dt * (o.state === 'run' ? 3.4 : 1.6));
      if (v) {
        const x = o.x + Math.sin(o.yaw) * v * dt, z = o.z + Math.cos(o.yaw) * v * dt;
        if (dry(x, z)) { o.x = x; o.z = z; } else if (o.state === 'walk') o.t = 0; else o.yaw += 3.5 * dt;
        o.step += dt * (canter ? 9 : v * 3.2);
      }
      o.stride += ((v ? (canter ? 0.75 : 0.36) : 0) - o.stride) * Math.min(1, dt * 6);
      o.nod += (nod - o.nod) * Math.min(1, dt * 2.2);
      const face = d < 60 && !v ? clamp(toYou, -(o.a.headTurn ?? 1.2), o.a.headTurn ?? 1.2) * (1 - 0.8 * Math.min(1, o.nod)) : 0;
      o.look += (face - o.look) * Math.min(1, dt * 3);
      const y = world.height(o.x, o.z), hop = canter ? 0.13 * Math.abs(Math.sin(o.step)) : 0;
      o.a.root.position.set(o.x, y - 0.02 + hop, o.z);
      let pitch = 0; if (o.a.tip) { const s = Math.sin(o.yaw), c = Math.cos(o.yaw); pitch = -Math.atan2(world.height(o.x + s * 0.7, o.z + c * 0.7) - world.height(o.x - s * 0.7, o.z - c * 0.7), 1.4) * 0.8; }
      o.a.root.rotation.set(pitch, o.yaw, 0);
      poseLegend(o.a, { nod: o.nod, look: o.look, step: o.step, stride: o.stride, canter, show: o.show, t });
      // The glow holds its own by day and is softer at night, or it would be a lamp.
      const day = light(); o.a.material.userData.strong.value = 0.38 + 0.62 * day; o.aura.frame(o.x, y, o.z, t, 0.55 + 0.45 * day);
    }
  }
  return { frame, list,
    // What a camera can see of them, and the nearest to (x, z).
    subjects: () => list.filter(o => o.a).map(o => ({ kind: 'legend', id: o.l.id, name: o.l.name, at: [o.x, world.height(o.x, o.z) + (o.l.kind === 'tinycat' ? 0.5 : o.l.h * 0.5), o.z], h: o.l.kind === 'tinycat' ? 0.45 : o.l.h })),
    nearest: (x, z) => list.map(o => ({ o, d: Math.hypot(o.x - x, o.z - z) })).sort((p, q) => p.d - q.d)[0] };
}

// ---- At home: their pictures in gold frames ----
const GOLD = new THREE.MeshLambertMaterial({ color: 0xd9a62e, emissive: 0x3a2804 }), loader = new THREE.TextureLoader();
// One picture, w metres wide, facing +z.
export function framedLegend(thumb, w) {
  const g = new THREE.Group(), h = w * 0.67, map = loader.load(thumb);
  map.colorSpace = THREE.SRGBColorSpace;
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map })), back = new THREE.Mesh(new THREE.BoxGeometry(w * 1.16, h + w * 0.16, 0.04), GOLD);
  pic.position.z = 0.022;
  g.add(back, pic);
  g.userData.free = () => { map.dispose(); pic.material.dispose(); pic.geometry.dispose(); back.geometry.dispose(); g.removeFromParent(); };
  return g;
}
const hungPics = state => LEGENDS.map(l => state.legends?.[l.id]).filter(e => e?.hung && e.thumb).sort((a, b) => a.hung - b.hung);
const hungKey = state => hungPics(state).map(e => e.photo).join();
// Along the garage's front wall over the string lights: one row of big ones, or two rows of smaller once there are more than eight.
// Returns the function that brings it up to date (cheap when nothing has changed).
export function legendWall(scene, world, state) {
  let key = '', up = [];
  return () => {
    const now = hungKey(state);
    if (now === key) return;
    key = now;
    for (const p of up) p.userData.free();
    const list = hungPics(state), G = world.GARAGE, [fx, fz] = G.face, y = world.height(G.door[0], G.door[1]), big = list.length <= 8, row = big ? 8 : Math.max(13, Math.ceil(list.length / 2)), w = big ? 0.92 : 7.5 / row, gap = big ? 1.14 : 9.2 / row;
    up = list.map((e, i) => {
      const p = framedLegend(e.thumb, w), r = Math.floor(i / row), n = Math.min(row, list.length - r * row), a = (i % row - (n - 1) / 2) * gap;
      p.position.set(G.door[0] - fz * a + fx * 0.05, y + (big ? 3.55 : 3.75 - r * 0.6), G.door[1] + fx * a + fz * 0.05);
      p.rotation.y = Math.atan2(fx, fz);
      scene.add(p);
      return p;
    });
  };
}
// And inside, on the parts screen's walls at home (workshop.js): the one behind the bike first, under the wheels hung there, then over the bench and the shelves.
export function legendRoom(room, state) {
  let key = '', up = [];
  return () => {
    const now = hungKey(state);
    if (now === key) return;
    key = now;
    for (const p of up) p.userData.free();
    up = hungPics(state).map((e, i) => {
      const p = framedLegend(e.thumb, 0.92), k = (i - 10) % 9, a = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.14;   // from the middle out
      if (i < 10) { p.position.set(5.42, i < 5 ? 1.48 : 0.7, -3.5 + i % 5 * 1.12); p.rotation.y = -Math.PI / 2; }
      else if (i < 19) p.position.set(a, 2.8, -5.42);
      else { p.position.set(-5.42, 2.85, a); p.rotation.y = Math.PI / 2; }
      room.add(p);
      return p;
    });
  };
}
