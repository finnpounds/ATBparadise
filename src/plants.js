// The plants under and between the trees (world.PLANTS): ferns, blueberry and huckleberry, mountain laurel,
// witch hazel, shrub swamp, cattails, sedge, goldenrod and little bluestem, scrub oak. Looks only.
// Each near (1 m) ground tile gets one mesh of its plants, every plant baked in with its own colour, so a
// tile of a thousand plants is one draw call. It hangs off the tile and goes when the tile goes.
// Colours are late October, to go with the gold and rust broadleaf crowns.
import * as THREE from 'three';
import * as world from './world.js';

const TAU = Math.PI * 2;

// A flat blade from the ground out and up, bending over: a strip of quads, wide at the base, to a point.
// lean: how far out the tip ends; tall: how high it rises; width at the base.
function blade(lean, tall, width, bend = 0.5, segs = 3) {
  const p = [];
  const at = t => [lean * t, tall * (t + bend * t * (1 - t) * 2) - bend * tall * t * t * 0.6, width * (1 - t)];
  for (let i = 0; i < segs; i++) {
    const [x0, y0, w0] = at(i / segs), [x1, y1, w1] = at((i + 1) / segs);
    p.push(x0, y0, -w0 / 2, x1, y1, -w1 / 2, x0, y0, w0 / 2);
    if (w1 > 0.001) p.push(x0, y0, w0 / 2, x1, y1, -w1 / 2, x1, y1, w1 / 2);
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
}
const lump = (r, sx, sy, sz, x, y, z, detail = 0) => new THREE.IcosahedronGeometry(r, detail).toNonIndexed().scale(sx, sy, sz).translate(x, y, z);
const stick = (r, h, x, z, tiltX = 0, tiltZ = 0) => new THREE.CylinderGeometry(r * 0.6, r, h, 4, 1, true).toNonIndexed().translate(0, h / 2, 0).rotateX(tiltX).rotateZ(tiltZ).translate(x, 0, z);
const around = (n, make) => Array.from({ length: n }, (_, i) => make(i).rotateY(i / n * TAU + (i % 2) * 0.3));

// Each kind: parts as [geometry, role]. Role 0 takes the plant's own colour from `main`, role 1 the kind's `second`.
const KINDS = {
  // Hay-scented and cinnamon ferns: a ring of arching fronds, gone tan and gold, a few still green.
  fern: { main: [0xc8ad62, 0xd6b257, 0xb8873f, 0x9a9a48, 0xcfa95a], parts: around(9, i => blade(0.5 + (i % 3) * 0.1, 0.45 + (i % 2) * 0.1, 0.24, 0.6, 3)).map(g => [g, 0]) },
  // Lowbush blueberry and huckleberry: a knee-high mat, crimson in the fall.
  blueberry: { main: [0xa3302a, 0x8a2a2c, 0xb4472e, 0x7c2f2a, 0x9c3b30], parts: [[0, 0, 0.32], [0.38, 0.15, 0.26], [-0.3, -0.3, 0.24], [-0.25, 0.32, 0.2], [0.2, -0.38, 0.22]].map(([x, z, r]) => [lump(r, 1, 1.15, 1, x, r * 0.8, z), 0]) },
  // Mountain laurel: evergreen, glossy dark green, in thickets as tall as the rider.
  laurel: { main: [0x2e5530, 0x355e35, 0x284a2c, 0x3a5f37], second: 0x4a3a2a,
    parts: [[lump(0.75, 1, 0.8, 1, 0, 1.0, 0), 0], [lump(0.6, 1, 0.75, 1, 0.65, 0.75, 0.25), 0], [lump(0.55, 1, 0.8, 1, -0.5, 0.7, -0.4), 0], [lump(0.5, 1, 0.7, 1, 0.1, 0.6, 0.6), 0], [stick(0.05, 0.6, 0, 0), 1]] },
  // Witch hazel: a few thin stems in a vase, a loose crown of yellow leaves (it flowers yellow in October too).
  witchhazel: { main: [0xd9b43a, 0xe2c24c, 0xc9a032], second: 0x6a5642,
    parts: [...around(4, () => stick(0.05, 2.4, 0, 0, 0.22)).map(g => [g, 1]), [lump(0.8, 1.3, 0.55, 1.3, 0, 2.5, 0), 0], [lump(0.6, 1.1, 0.6, 1.1, 0.7, 2.1, 0.3), 0], [lump(0.55, 1.1, 0.6, 1.1, -0.6, 2.2, -0.4), 0]] },
  // Shrub swamp round the ponds: highbush blueberry (scarlet), sweet pepperbush (yellow), buttonbush.
  swampshrub: { main: [0xc0452a, 0xd0742e, 0xb5392c, 0xd8a23c, 0xa9502c], second: 0x4e3a2a,
    parts: [[lump(0.8, 1.1, 0.85, 1.1, 0, 1.35, 0), 0], [lump(0.6, 1, 0.9, 1, 0.6, 1.0, -0.3), 0], [stick(0.06, 0.9, 0, 0), 1], [stick(0.05, 0.9, 0.4, -0.2, 0, -0.3), 1]] },
  // Cattails and reed at the water's edge: tall blades, brown heads on stalks.
  cattail: { main: [0xa89a5c, 0x9c9a58, 0xb9a86a, 0x8f8f4e], second: 0x5a3a22,
    parts: [...around(7, i => blade(0.25 + (i % 3) * 0.1, 1.5 + (i % 2) * 0.3, 0.07, 0.15, 3)).map(g => [g, 0]),
      [stick(0.012, 1.7, 0.05, 0.04), 0], [new THREE.CylinderGeometry(0.045, 0.045, 0.24, 5).toNonIndexed().translate(0.05, 1.55, 0.04), 1],
      [stick(0.012, 1.5, -0.12, -0.06), 0], [new THREE.CylinderGeometry(0.04, 0.04, 0.2, 5).toNonIndexed().translate(-0.12, 1.36, -0.06), 1]] },
  // Pennsylvania sedge: a low fountain of fine blades on the woods floor, going straw-coloured.
  sedge: { main: [0x9aa060, 0xb3a868, 0x8c9a52, 0xa9a35e], parts: around(9, i => blade(0.22 + (i % 2) * 0.08, 0.28, 0.05, 0.7, 3)).map(g => [g, 0]) },
  // Goldenrod gone to seed among little bluestem: russet grass with pale plumes on stiff stalks.
  goldenrod: { main: [0xb8703c, 0xc48a4a, 0xa8643a, 0xb99a5a], second: 0xd8cfa8,
    parts: [...around(8, i => blade(0.16 + (i % 2) * 0.06, 0.6 + (i % 3) * 0.12, 0.05, 0.25, 3)).map(g => [g, 0]),
      ...[[0.05, 0.02], [-0.06, 0.05], [0.02, -0.07]].flatMap(([x, z], k) => [[stick(0.012, 0.85 + k * 0.08, x, z), 0], [lump(0.07, 1, 1.8, 1, x, 0.92 + k * 0.08, z), 1]])] },
  // Scrub oak on the rocky tops: a low dense thicket, leaves held brown and russet.
  scruboak: { main: [0x8a5a2e, 0x7a4a2a, 0x9a6a3a, 0x86522c], second: 0x4e3e30,
    parts: [[lump(0.6, 1.2, 0.6, 1.2, 0, 0.6, 0), 0], [lump(0.5, 1, 0.6, 1, 0.55, 0.45, 0.3), 0], [lump(0.45, 1, 0.65, 1, -0.45, 0.45, -0.3), 0]] },
};

// Each kind's parts merged into one array of positions and one of roles.
const SHAPES = world.PLANT_KINDS.map(name => {
  const k = KINDS[name], pos = [], role = [];
  for (const [g, r] of k.parts) {
    const a = g.attributes.position.array;
    for (let i = 0; i < a.length; i++) pos.push(a[i]);
    for (let i = 0; i < a.length / 3; i++) role.push(r);
  }
  return { pos: new Float32Array(pos), role, main: k.main.map(h => new THREE.Color(h)), second: new THREE.Color(k.second ?? 0x000000) };
});

const material = Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), { defines: { LEAFY: '', WL_SWAY: '' } });   // LEAFY: lit through from behind (sky.js)

// The plants by 100 m tile, filled the first time they are asked for.
let byTile = null;
const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

// The plants' colours above are late October's. Through the year (season: seasons.js's look) the leaves are green
// until they turn, brown and bare after they drop (mountain laurel stays green), pale in May, and dusted with snow.
const GREEN = new THREE.Color(0x4f7d35), BARE = new THREE.Color(0x7a6650), PALE = new THREE.Color(0x8fbf5a), SNOWED = new THREE.Color(0xe2e8ef);
const EVERGREEN = new Set([world.PLANT_KINDS.indexOf('laurel')]);

// One mesh of every plant in the tile whose corner is (tx, tz), or null if it has none.
export function plantsFor(tx, tz, size, season = null) {
  if (!byTile) {
    byTile = new Map();
    for (const p of world.PLANTS) {
      if (world.underFloor(p[0], p[1])) continue;                                // not up through a lift station's floor
      const key = `${Math.floor(p[0] / size) * size},${Math.floor(p[1] / size) * size}`;
      if (!byTile.has(key)) byTile.set(key, []);
      byTile.get(key).push(p);
    }
  }
  const list = byTile.get(`${tx},${tz}`);
  if (!list) return null;
  let count = 0;
  for (const p of list) count += SHAPES[p[3]].pos.length;
  const pos = new Float32Array(count), col = new Float32Array(count), up = new Float32Array(count / 3), c = new THREE.Color();
  let o = 0;
  for (const [x, z, size, kind] of list) {
    const s = SHAPES[kind], h = hash(x, z), turn = h * TAU, cos = Math.cos(turn), sin = Math.sin(turn);
    const sx = size * (0.85 + 0.3 * hash(z, x)), sy = size * (0.8 + 0.4 * hash(x + 1, z)), y = world.height(x, z) - 0.04;
    const main = s.main[Math.floor(h * 7.3 % 1 * s.main.length)].clone();
    const now = season?.at(x, z);                             // the season as it is just here (zones.js)
    if (now) {
      if (!EVERGREEN.has(kind)) main.lerp(GREEN, (1 - now.turn) * now.leaves).lerp(BARE, 1 - now.leaves).lerp(PALE, now.fresh * now.leaves);
      main.lerp(SNOWED, 0.65 * now.snow);
    }
    for (let i = 0, v = 0; i < s.pos.length; i += 3, v++) {
      const px = s.pos[i] * sx, py = s.pos[i + 1] * sy, pz = s.pos[i + 2] * sx;
      pos[o] = x + px * cos + pz * sin;
      pos[o + 1] = y + py;
      up[o / 3] = Math.min(1.6, py * py);         // how far it sways in the wind (sky.js)
      pos[o + 2] = z - px * sin + pz * cos;
      c.copy(s.role[v] ? s.second : main);
      if (!s.role[v]) c.multiplyScalar(0.85 + 0.3 * (py / (sy * 1.6 + 0.01)));   // darker low down, lit on top
      c.toArray(col, o);
      o += 3;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('swayUp', new THREE.BufferAttribute(up, 1));
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}
