// A long splice in a lift's rope (docs/story-mode.md): two ends, an old one and a new one, six strands each, laid into each other. One person twists it open and the other tucks. Nothing of the story in here.
import * as THREE from 'three';

const N = 150, SIDES = 5, LEN = 3.4, R = 0.03, THICK = 0.0165, OLD = new THREE.Color(0x7a5136), NEW = new THREE.Color(0xc4ced4), WHOLE = new THREE.Color(0x8d959a), clamp = v => Math.max(0, Math.min(1, v));
export const TUCKS = [-0.66, -0.22, 0.22, 0.66];
// The rope lies along x with its middle at 0. set({ at, open, done, shine, dt }): open there by so much (0 to 1), the first so many tucks in, and how far it has become one rope. tip(i): the end that is still out.
export function splice() {
  const root = new THREE.Group(), geo = new THREE.BufferGeometry(), n = 6 * (N + 1) * SIDES, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [];
  for (let k = 0; k < 6; k++) for (let i = 0; i < N; i++) for (let j = 0; j < SIDES; j++) { const o = k * (N + 1) * SIDES, a = o + i * SIDES + j, b = o + i * SIDES + (j + 1) % SIDES; idx.push(a, a + SIDES, b, b, a + SIDES, b + SIDES); }
  for (const [name, a] of [['position', pos], ['normal', nor], ['color', col]]) geo.setAttribute(name, new THREE.BufferAttribute(a, 3)); geo.setIndex(idx);
  const rope = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); rope.frustumCulled = false; rope.castShadow = true; root.add(rope);
  const bow = i => new THREE.CatmullRomCurve3([[0, 0.02, 0.01], [0.05, 0.09, -0.05], [0.09, 0.17, -0.13], [0.08, 0.25, -0.2]].map(([x, y, z]) => new THREE.Vector3(i % 2 ? -x : x, y, z)));
  const tails = TUCKS.map((x, i) => { const m = new THREE.Mesh(new THREE.TubeGeometry(bow(i), 14, THICK * 0.95, 6), new THREE.MeshLambertMaterial({ color: i % 2 ? NEW : OLD })), g = new THREE.Group(); g.position.x = x; m.castShadow = true; g.add(m); root.add(g); return Object.assign(g, { gone: 0, end: bow(i).getPoint(1) }); }), c = new THREE.Color();
  function set({ at = 0, open = 0, done = 0, shine = 0, dt = 0 }) {
    let p = 0;
    for (let k = 0; k < 6; k++) for (let i = 0; i <= N; i++) {
      const x = (i / N - 0.5) * LEN, bulge = open * Math.exp(-(((x - at) / 0.13) ** 2)), loose = 0.35 * (1 - clamp(shine)) * TUCKS.reduce((q, t, j) => q + (j < done ? 0 : Math.exp(-(((x - t) / 0.1) ** 2))), 0), r = R * (1 + 1.5 * bulge + 0.5 * loose), a = x * 13 + k * Math.PI / 3 - open * 0.5 * Math.tanh((x - at) * 6), cy = Math.cos(a), cz = Math.sin(a);
      c.copy(x < (k % 2 ? -0.75 : 0.75) ? OLD : NEW).lerp(WHOLE, shine);
      for (let j = 0; j < SIDES; j++) { const b = j / SIDES * Math.PI * 2, u = Math.cos(b), w = Math.sin(b), ny = u * cy - w * cz, nz = u * cz + w * cy; pos[p] = x; pos[p + 1] = r * cy + THICK * ny; pos[p + 2] = r * cz + THICK * nz; nor[p] = 0; nor[p + 1] = ny; nor[p + 2] = nz; col[p] = c.r; col[p + 1] = c.g; col[p + 2] = c.b; p += 3; }
    }
    for (const a of ['position', 'normal', 'color']) geo.attributes[a].needsUpdate = true;
    tails.forEach((t, i) => { if (i < done) t.gone = Math.min(1, t.gone + dt / 0.45); t.scale.setScalar(Math.max(0.001, 1 - t.gone)); t.visible = t.gone < 1; });
  }
  set({}); return { root, set, tip: i => root.localToWorld(new THREE.Vector3(TUCKS[i], 0, 0).add(tails[i].end)) };
}
