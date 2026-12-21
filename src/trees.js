// Trees close up (Finn, 2026-12-21: "I also am interested in better trees"). Within NEAR metres of the camera a tree is drawn in a
// fuller shape: layered spruce boughs, broadleaf crowns made of several lumps with limbs going up into them, white birches, and
// redwoods. Farther off it is main.js's plain cone or ball, which all the trees' shadows are cast from too. As a full tree
// gets far its points slide onto the plain shape (`plain`) and its shading fades, so the change over isn't seen (sky.js WL_LOD).
// Looks only: a tree stands, turns and is coloured as main.js has it.
import * as THREE from 'three';
import { MIRROR } from './looks.js';

export const NEAR = 75;
const CELL = 25, SLACK = 10, TURN = 0.35, ROOM = 420;     // trees are looked up by CELL squares, gathered again every SLACK metres; at most ROOM of one form
const speckle = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const BARK = [0x5f4630, 0x5f4630, 0x74452f], WHITE = new THREE.Color(0xe2ddd0);
// main.js colours its plain trunks by instance: a birch's, over the bark's own brown.
export const BIRCH_TRUNK = (() => { const b = new THREE.Color(BARK[0]); return new THREE.Color(WHITE.r / b.r, WHITE.g / b.g, WHITE.b / b.b); })();

// Which form a tree takes: spruce or redwood; round, or birch (the share of the broadleaves that are, by country).
const BIRCHES = { fells: 0.1, fellsisland: 0.1, bridges: 0.14, ridgegap: 0.12, paradise: 0.4, driftless: 0.08, tutorial: 0.08 };   // Paradise Valley's are aspens
export function formOf(kind, [x, z], bio, map) {
  const r = speckle(x * 0.73, z * 1.21), n = bio?.n ?? '';
  if (kind === 'pines') return /redwood|Fog forest|Sugi/i.test(n) ? 'redwood' : r < 0.5 ? 'spruce0' : 'spruce1';
  const birch = bio?.evergreen ? 0 : /birch/i.test(n) ? 0.75 : BIRCHES[map] ?? 0;
  return speckle(z * 0.57, x * 0.91) < birch ? 'birch' : `round${Math.floor(r * 3)}`;
}

// A pile of flat triangles: place, colour, and where on the plain shape each corner goes.
function pile() {
  const position = [], color = [], plain = [];
  return {
    tri(ps, cs, qs = ps) { for (let i = 0; i < 3; i++) { position.push(...ps[i]); color.push(...(cs[i].length ? cs[i] : [cs[i], cs[i], cs[i]])); plain.push(...qs[i]); } },
    done() {
      const g = new THREE.BufferGeometry();
      for (const [name, list] of Object.entries({ position, color, plain })) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
      g.computeVertexNormals();
      return g;
    },
  };
}
// A tapering stem from a to b, its colour by `paint(side, k)` (k: 0 at the foot, 1 at the top).
function stem(out, rings, sides, paint) {
  const at = ([x, y, z, r], s) => { const a = s / sides * Math.PI * 2; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; };
  for (let k = 0; k + 1 < rings.length; k++) for (let s = 0; s < sides; s++) {
    const a = at(rings[k], s), b = at(rings[k], s + 1), c = at(rings[k + 1], s), d = at(rings[k + 1], s + 1), p = paint(s, k), q = paint(s, k + 0.99);
    out.tri([a, b, d], [p, p, q]); out.tri([a, d, c], [p, q, q]);
  }
}
const rgb = hex => new THREE.Color(hex).toArray(), dim = (c, k) => c.map(v => v * k);

// Conifers: boughs in tiers, each a skirt with a ragged, drooping edge, dark where it goes under the one above and beneath.
// cone(y): the plain cone's radius there (main.js: 1.5 wide at 2.7 m, its tip at 9.1).
const cone = y => 1.5 * Math.max(0, 9.1 - y) / 6.4;
function conifer(seed, { tiers, points, from, tall, ragged, droop }) {
  const rnd = dice(seed), out = pile();
  for (let t = 0; t < tiers; t++) {
    const u = t / tiers, y = from + (9.1 - from) * (1 - (1 - u) ** 1.12) * 0.93, top = t === tiers - 1 ? 9.1 : Math.min(9.0, y + tall * (1 - 0.45 * u));
    const turn = rnd() * 6.28, R = cone(y) * (1.02 + 0.12 * rnd()), rim = [];
    for (let i = 0; i < points; i++) {
      const long = i % 2 ? 1 : 1 - ragged, r = R * long * (0.92 + 0.18 * rnd()), a = turn + (i + 0.3 * (rnd() - 0.5)) / points * Math.PI * 2;
      const h = y - (i % 2 ? droop : 0) * R - 0.12 * rnd();
      rim.push([Math.sin(a) * r, h, Math.cos(a) * r, i % 2 ? 1.22 : 0.92, a]);
    }
    const slide = ([x, h, z, , a]) => { const v = Math.max(2.7, h), r = cone(v); return [Math.sin(a) * r, v, Math.cos(a) * r]; };
    for (let i = 0; i < points; i++) {
      const a = rim[i], b = rim[(i + 1) % points], mid = [0, y + 0.3 * (top - y), 0];
      out.tri([a.slice(0, 3), b.slice(0, 3), [0, top, 0]], [a[3], b[3], t === tiers - 1 ? 1.15 : 0.6], [slide(a), slide(b), [0, top, 0]]);
      out.tri([b.slice(0, 3), a.slice(0, 3), mid], [0.62, 0.62, 0.38], [slide(b), slide(a), mid]);
    }
  }
  return out.done();
}

// Broadleaf crowns: lumps round a middle one, lighter on top, darker beneath and in between; the faces inside another lump left out.
const ICO = new THREE.IcosahedronGeometry(1, 0).attributes.position;
const FACES = Array.from({ length: 20 }, (_, f) => { const v = [0, 1, 2].map(i => new THREE.Vector3().fromBufferAttribute(ICO, f * 3 + i)), n = v[0].clone().add(v[1]).add(v[2]).normalize(); return [n, n.dot(v[0])]; });
function crown(seed, lumps, [sx, sy], light = [0.6, 1.24]) {
  const rnd = dice(seed), out = pile(), Y = 7.7;
  const balls = lumps.map(([a, up, off, r, flat = 0.85]) => ({ c: new THREE.Vector3(Math.sin(a) * off * sx, up * sy, Math.cos(a) * off * sx), r: new THREE.Vector3(r * sx, r * flat * sx, r * sx) }));
  const inside = (p, but) => balls.some(b => b !== but && ((p.x - b.c.x) / b.r.x) ** 2 + ((p.y - b.c.y) / b.r.y) ** 2 + ((p.z - b.c.z) / b.r.z) ** 2 < 1.05);
  // The plain crown: a 20-sided ball 2.5 wide and 2.1 tall, seen from its middle.
  const slide = p => { const d = new THREE.Vector3(p.x / 2.5, p.y / 2.1, p.z / 2.5).normalize(); let k = 9; for (const [n, h] of FACES) { const c = n.dot(d); if (c > 0.01) k = Math.min(k, h / c); } return [d.x * k * 2.5, d.y * k * 2.1 + Y, d.z * k * 2.5]; };
  for (const b of balls) {
    const g = new THREE.IcosahedronGeometry(1, 1).attributes.position, bumps = new Map(), pts = [];
    for (let i = 0; i < g.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(g, i), key = [v.x, v.y, v.z].map(n => n.toFixed(2)).join();
      if (!bumps.has(key)) bumps.set(key, 0.86 + 0.26 * rnd());
      pts.push(v.multiplyScalar(bumps.get(key)).multiply(b.r).add(b.c));
    }
    for (let i = 0; i < pts.length; i += 3) {
      const t = pts.slice(i, i + 3);
      if (t.every(p => inside(p, b))) continue;
      const shade = p => { const h = Math.max(0, Math.min(1, p.y / (2 * sy) + 0.5)), deep = balls.reduce((m, q) => q === b ? m : Math.max(m, 1 - Math.hypot((p.x - q.c.x) / q.r.x, (p.y - q.c.y) / q.r.y, (p.z - q.c.z) / q.r.z)), -1); return (light[0] + (light[1] - light[0]) * h) * (1 - 0.3 * Math.max(0, Math.min(1, deep * 2 + 0.6))); };
      out.tri(t.map(p => [p.x, p.y + Y, p.z]), t.map(shade), t.map(slide));
    }
  }
  return out.done();
}

// Trunks: a flare at the foot, and for broadleaves the five limbs main.js bares in winter (birds.js perches on them).
function trunk(seed, bark, r0, r1, h, { sides = 7, flare = 1.7, limbs = false, white = false } = {}) {
  const out = pile(), rnd = dice(seed), base = rgb(bark), pale = WHITE.toArray(), dark = [0.03, 0.028, 0.026];
  if (white) {                                   // birch: white, with short dark dashes round it and a dark foot
    const rings = [[0, 0, 0, r0 * flare], [0, 0.35, 0, r0]], dash = [0, 0];
    for (let y = 0.8; y < h - 0.4; y += 0.7 + 0.45 * rnd()) { rings.push([0, y, 0, r0 + (r1 - r0) * y / h], [0, y + 0.07, 0, r0 + (r1 - r0) * y / h]); dash.push(Math.floor(rnd() * sides) + 1, 0); }
    rings.push([0, h, 0, r1]);
    // rings[k] to rings[k + 1] is dash k - 1 when it is a dash
    stem(out, rings, sides, (s, k) => { const i = Math.floor(k), d = dash[i]; if (i === 0) return k < 0.5 ? dim(pale, 0.35) : pale; return d && ((s % sides) - (d - 1) + sides) % sides < 3 ? dark : pale; });
  } else stem(out, [[0, 0, 0, r0 * flare], [0, 0.45, 0, r0 * 1.08], [0, h * 0.5, 0, (r0 + r1) / 2], [0, h, 0, r1]], sides, (s, k) => dim(base, (k > 2 ? 0.75 : 1.02) * (s % 2 ? 1.12 : 0.92)));
  if (limbs) for (let k = 0; k < 6; k++) {
    const a = k * 1.257 + 0.3, tilt = k < 5 ? 0.75 + 0.12 * (k % 3) : 0, len = k < 5 ? 2.1 + 0.25 * (k % 2) : 2.2, y0 = k < 5 ? 4.6 + 0.35 * k : 6.5;
    const tip = [-Math.sin(tilt) * len * Math.cos(a), y0 + Math.cos(tilt) * len, Math.sin(tilt) * len * Math.sin(a)], c = white ? dim(pale, 0.7) : dim(base, 0.85);
    stem(out, [[0, y0, 0, 0.075], [...tip, 0.03]], 4, () => c);
  }
  return out.done();
}

const TAU = Math.PI * 2;
const FORMS = {
  spruce0: () => [trunk(3, BARK[0], 0.27, 0.12, 4.6), conifer(11, { tiers: 6, points: 12, from: 2.75, tall: 2.3, ragged: 0.34, droop: 0.2 })],
  spruce1: () => [trunk(4, BARK[0], 0.27, 0.12, 4.6), conifer(29, { tiers: 5, points: 10, from: 3.0, tall: 2.7, ragged: 0.4, droop: 0.28 })],
  redwood: () => [trunk(5, BARK[2], 0.34, 0.1, 7.6, { sides: 9, flare: 1.75 }), conifer(53, { tiers: 7, points: 10, from: 3.3, tall: 1.5, ragged: 0.45, droop: 0.12 })],
  round0: () => [trunk(6, BARK[0], 0.2, 0.1, 6.6, { limbs: true }), crown(7, [[0, 0.05, 0, 0.74, 0.8], [0.3, -0.1, 0.62, 0.5], [1.7, -0.22, 0.66, 0.46], [2.9, 0.02, 0.6, 0.5], [4.2, -0.18, 0.66, 0.48], [5.3, 0.12, 0.55, 0.48], [2, 0.55, 0.2, 0.52]], [2.5, 2.1])],
  round1: () => [trunk(7, BARK[0], 0.2, 0.1, 6.6, { limbs: true }), crown(23, [[0, 0, 0.1, 0.7, 0.85], [0.9, -0.28, 0.6, 0.5], [2.5, -0.05, 0.64, 0.52], [3.9, -0.3, 0.62, 0.44], [5.2, 0, 0.62, 0.5], [0.4, 0.5, 0.3, 0.5], [3.4, 0.62, 0.25, 0.42]], [2.5, 2.1])],
  round2: () => [trunk(8, BARK[0], 0.2, 0.1, 6.6, { limbs: true }), crown(41, [[1, -0.05, 0.08, 0.78, 0.7], [0, -0.1, 0.7, 0.42], [TAU / 5, 0.08, 0.66, 0.46], [TAU * 2 / 5, -0.15, 0.72, 0.42], [TAU * 3 / 5, 0.1, 0.62, 0.48], [TAU * 4 / 5, -0.12, 0.7, 0.44], [4, 0.45, 0.28, 0.5]], [2.5, 2.1])],
  birch: () => [trunk(9, BARK[0], 0.17, 0.07, 6.9, { sides: 6, flare: 1.35, limbs: true, white: true }), crown(67, [[0, -0.1, 0, 0.6, 1.1], [0.6, -0.5, 0.46, 0.4], [2.7, -0.42, 0.5, 0.4], [4.7, -0.55, 0.46, 0.38], [1.6, 0.2, 0.42, 0.42], [3.9, 0.3, 0.36, 0.42], [5.6, 0.12, 0.42, 0.4], [1, 0.85, 0.1, 0.36, 1.2]], [2.5, 2.1], [0.68, 1.26])],
};

// sets: main.js's trees, with `forms` (a form a tree). frame(eye) gathers the ones near; refresh() after their colours or places change.
export function createNearTrees(scene, sets) {
  const shapes = Object.fromEntries(Object.entries(FORMS).map(([k, make]) => [k, make()]));
  const defines = { WL_SWAY: '', WL_TREE: '', WL_LOD: NEAR.toFixed(1), WL_NEAR: '' };
  const make = more => Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), { defines: { ...defines, ...more } });
  const around = new THREE.Sphere(new THREE.Vector3(), NEAR * 2), wood = make(), leaves = make({ LEAFY: '' }), cells = new Map(), pools = {};
  for (const set of sets) if (set.forms) set.list.forEach(([x, z], i) => {
    const key = Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push([set, i]);
  });
  for (const [name, [w, c]] of Object.entries(shapes)) {
    if (!sets.some(s => s.forms?.includes(name))) continue;
    pools[name] = [new THREE.InstancedMesh(w, wood, ROOM), new THREE.InstancedMesh(c, leaves, ROOM)];
    pools[name][1].instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ROOM * 3), 3);
    for (const m of pools[name]) { m.count = 0; m.visible = false; m.frustumCulled = false; m.boundingSphere = around; m.matrixAutoUpdate = false; m.layers.enable(MIRROR); scene.add(m); }
  }
  let ax = Infinity, az = Infinity, ayaw = 0, awide = 0;
  const mat = new THREE.Matrix4(), col = new THREE.Color(), look = new THREE.Vector3();
  return {
    shapes, pools,
    refresh() { ax = Infinity; },
    // Only the trees in view, and TURN more either side: gathered again once the camera has turned that far. Looking well up or down, all round.
    frame(camera) {
      const { x, y, z } = camera.position, { x: lx, y: ly, z: lz } = camera.getWorldDirection(look), yaw = Math.atan2(lx, lz);
      const wide = Math.abs(ly) > 0.6 ? 4 : Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect / Math.sqrt(1 - ly * ly)) + TURN;
      if (Math.hypot(x - ax, z - az) < SLACK && Math.abs(Math.atan2(Math.sin(yaw - ayaw), Math.cos(yaw - ayaw))) < TURN - 0.05 && wide < awide + 0.05) return;
      ax = x; az = z; ayaw = yaw; awide = wide; around.center.set(x, y, z);
      const R = NEAR + SLACK, count = {};
      for (const name in pools) count[name] = 0;
      for (let i = Math.floor((x - R) / CELL); i <= Math.floor((x + R) / CELL); i++) for (let j = Math.floor((z - R) / CELL); j <= Math.floor((z + R) / CELL); j++)
        for (const [set, n] of cells.get(i * 4096 + j) ?? []) {
          const t = set.list[n], name = set.forms[n];
          const d = Math.hypot(t[0] - x, t[1] - z);
          if (d > R || count[name] >= ROOM) continue;
          if (d > 2 * SLACK) { const a = Math.atan2(t[0] - x, t[1] - z) - yaw; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > wide + (SLACK + 4) / d) continue; }
          const k = count[name]++, [w, c] = pools[name];
          w.setMatrixAt(k, set.base[n]);
          set.crowns.getMatrixAt(n, mat); c.setMatrixAt(k, mat);
          set.crowns.getColorAt(n, col); c.setColorAt(k, col);
        }
      for (const name in pools) for (const m of pools[name]) {
        m.count = count[name]; m.visible = m.count > 0;
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    },
  };
}
