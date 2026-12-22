// The sights that fill the story islands' empty stretches (islandfills.js), a few kinds for each island's own country. Looks only.
// sightMesh.js hands over its tools (`add` a piece, `box`, `cyl`, `lump`, `drop` the ground, `dice`) and adds these to its kinds.
import * as THREE from 'three';

const WOOD = 0x6b4a2f, OLD = 0x4a3b2c, INK = 0x26221f, STONE = 0x8d8d86, WHITE = 0xf1eee6, RUST = 0x6e3b26, IRON = 0x2f3136, RED = 0xb8392e, MOSS = 0x6f7f5c,
  BARK = 0x7a4a34, CUT = 0xc98a5a, HONEY = 0xb07a45;

// What a stall has out, by its number: [walls, roof, sign, the wares' colours].
const STALLS = [
  [0x5f6f4a, 0x4a3b2c, 0x4b3a86, [0x4b3a86, 0x5a2f6b, 0xd9a860]],           // 0 huckleberry pies
  [0x3d6f8a, 0x8a9096, 0xe07a4a, [0xe07a4a, 0xc9603a, 0xd98a5a]],           // 1 smoked salmon
  [0xa8372c, 0x55504a, 0x8a4a22, [0xb87333, 0xa8642c, 0xc98a4a]],           // 2 cider doughnuts
  [0xe9e2d0, 0x4a5a48, 0xb8722c, [0xb8722c, 0x8a4a1c, 0xd99a3c]],           // 3 maple candy
  [0xd9b98a, 0xb0583a, 0x2f7a4a, [0xd9a860, 0xb8864a, 0x9a3a2a]],           // 4 schiacciata
  [0x7a2f2a, 0xb0583a, 0x7a2f2a, [0x4a2c1a, 0xf1eee6, 0x3a2418]],           // 5 espresso
  [0x2f4a78, 0x4a4a4c, 0x2f4a78, [0xd9c08a, 0xc9a868, 0xe4d2a4]],           // 6 shortbread
  [0xe8a35c, 0x5d7a4a, 0xd9643a, [0xf0a35a, 0xe0703a, 0xf4b878]],           // 7 peaches
];

export const islandKinds = ({ add, box, cyl, lump, drop, dice, s }) => {
  const ball = (r, n = 8) => new THREE.SphereGeometry(r, n, Math.max(5, n - 2)), ring = (r, t, n = 16) => new THREE.TorusGeometry(r, t, 5, n);
  // A rod from one point to another.
  const rod = (a, b, r, color, n = 6) => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = cyl(r, r, d.length(), n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    add(g, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  };
  const pick = list => list[Math.floor(dice() * list.length)];
  return {
    // ---- Any island: a little gabled hut with a counter, its shutter propped up, and an honesty box ----
    stall() {
      const [wall, roof, sign, wares] = STALLS[s.c || 0];
      for (const x of [-1.05, 1.05]) { add(box(0.1, 2.1, 1.5), wall, x, 1.0, -0.2); add(box(0.12, 2.15, 0.12), WHITE, x, 1.02, 0.55); }
      add(box(2.2, 2.1, 0.1), wall, 0, 1.0, -0.95); add(box(2.2, 0.95, 0.1), wall, 0, 0.42, 0.5); add(box(2.4, 0.07, 0.62), HONEY, 0, 0.93, 0.62);
      for (const k of [-1, 1]) add(box(1.5, 0.08, 2.1), roof, k * 0.62, 2.42, -0.15, [0, 0, -k * 0.5]);
      add(box(2.0, 0.55, 0.06), wall, 0, 2.12, -0.2 + 0.72); add(box(1.3, 0.36, 0.05), WHITE, 0, 2.2, 0.62); add(box(1.0, 0.08, 0.06), sign, 0, 2.27, 0.63); add(box(0.7, 0.06, 0.06), INK, 0, 2.14, 0.63);
      add(box(2.0, 0.05, 0.35), HONEY, 0, 1.45, -0.72);
      for (let i = 0; i < 6; i++) add(cyl(0.12, 0.1, 0.12, 9), pick(wares), -0.8 + i * 0.32, 1.53, -0.72);
      for (let i = 0; i < 4; i++) { add(cyl(0.17, 0.14, 0.05, 10), 0xc9ccd0, -0.75 + i * 0.42, 0.99, 0.68); add(cyl(0.15, 0.15, 0.06, 10), wares[i % wares.length], -0.75 + i * 0.42, 1.03, 0.68); }
      add(box(0.18, 0.2, 0.15), INK, 0.92, 1.06, 0.68); add(box(0.08, 0.015, 0.02), 0xc9ccd0, 0.92, 1.165, 0.68);
    },
    // ---- Redwood Coast ----
    carving() {                                                   // carved with a chain saw out of a standing stump: c 0 a bear, 1 a tall hairy fellow, 2 a leaping salmon
      const c = s.c || 0;
      add(cyl(0.62, 0.78, 0.55, 9), BARK, 0, 0.2, 0); add(cyl(0.6, 0.6, 0.03, 9), CUT, 0, 0.49, 0);
      if (c === 2) {
        // One body from tail to nose: a lathe flattened side to side, leaning up out of the stump.
        const lean = 0.55, up = (y, z) => [0, 1.0 + y * Math.cos(lean) - z * Math.sin(lean), -0.35 + y * Math.sin(lean) + z * Math.cos(lean)];
        const body = new THREE.LatheGeometry([[0.05, 0], [0.12, 0.2], [0.27, 0.6], [0.34, 1.05], [0.31, 1.45], [0.2, 1.8], [0.07, 2.02], [0, 2.06]].map(([r, y]) => new THREE.Vector2(r, y)), 10);
        rod([0, 0.45, -0.2], up(0.5, 0), 0.12, CUT); add(body, 0xc0563a, ...up(0, 0), [lean, 0, 0], [0.55, 1, 1]);
        const fin = (pts, color, y, z) => add(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q))), { depth: 0.05, bevelEnabled: false }).rotateY(-1.571), color, ...up(y, z), [lean, 0, 0]);
        fin([[0, 0.1], [0.42, -0.3], [0.1, -0.16], [-0.1, -0.16], [-0.42, -0.3]], 0x5f6f4a, 0, 0);
        fin([[-0.15, 0], [0.18, -0.12], [0.1, 0.4], [-0.15, 0.45]], 0x5f6f4a, 0.95, -0.42); fin([[0, 0], [0.22, -0.25], [0.05, 0.25]], 0x5f6f4a, 0.55, 0.22);
        add(ball(0.2, 8), 0x5f6f4a, ...up(1.72, 0), [lean, 0, 0], [0.62, 1.5, 0.98]);
        for (const k of [-1, 1]) add(ball(0.04, 6), INK, k * 0.115, ...up(1.8, -0.02).slice(1));
        return;
      }
      const fur = c ? 0x6b4128 : 0x8a5a38, pale = c ? 0x8f6040 : CUT, k = c ? 1.35 : 1;
      for (const x of [-0.24, 0.24]) { add(cyl(0.17, 0.22, 0.8 * k, 7), fur, x, 0.5 + 0.4 * k, 0); add(box(0.24, 0.12, 0.38), fur, x, 0.55, 0.12); }
      add(ball(0.46, 9), fur, 0, 0.5 + 1.1 * k, 0, [0, 0, 0], [1, 1.35 * k, 0.8]); add(ball(0.3, 8), pale, 0, 0.5 + 1.05 * k, 0.2, [0, 0, 0], [0.95, 1.4 * k, 0.65]);
      const top = 0.5 + 1.85 * k;
      add(ball(0.29, 9), fur, 0, top, 0.04, [0, 0, 0], [1, c ? 1.15 : 1, 1]); add(ball(0.14, 7), pale, 0, top - 0.06, 0.28);
      for (const x of [-0.1, 0.1]) add(ball(0.03, 6), INK, x, top + 0.07, 0.29); add(ball(0.045, 6), INK, 0, top - 0.01, 0.41);
      if (!c) for (const x of [-0.2, 0.2]) add(ball(0.09, 6), fur, x, top + 0.24, 0);
      rod([-0.4, 0.5 + 1.5 * k, 0], [-0.62, 0.5 + 0.75 * k, 0.12], 0.11, fur, 7);
      rod([0.4, 0.5 + 1.5 * k, 0], [0.72, 0.5 + 1.75 * k, 0.15], 0.11, fur, 7); rod([0.72, 0.5 + 1.75 * k, 0.15], [0.74, 0.5 + 2.2 * k, 0.2], 0.1, fur, 7); add(ball(0.15, 7), fur, 0.74, 0.55 + 2.2 * k, 0.2);   // one arm up, saying hello
      if (!c) { add(box(0.85, 0.3, 0.05), HONEY, 0, 0.95, 0.42, [-0.15, 0, 0]); add(box(0.6, 0.06, 0.06), INK, 0, 0.97, 0.44, [-0.15, 0, 0]); }
    },
    donkey() {                                                    // a steam donkey: an upright boiler and a winch on a log sled, left where the logging stopped
      for (const x of [-0.75, 0.75]) add(cyl(0.26, 0.26, 4.4, 8), BARK, x, 0.24, 0, [1.571, 0, 0]);
      for (const z of [-1.6, 0, 1.6]) add(box(1.9, 0.18, 0.26), OLD, 0, 0.52, z);
      add(cyl(0.62, 0.62, 2.0, 12), RUST, 0, 1.6, -1.05); for (const y of [0.95, 1.6, 2.25]) add(cyl(0.65, 0.65, 0.07, 12), IRON, 0, y, -1.05);
      add(cyl(0.2, 0.62, 0.35, 12), IRON, 0, 2.77, -1.05); add(cyl(0.17, 0.17, 1.5, 9), RUST, 0, 3.6, -1.05); add(cyl(0.27, 0.18, 0.25, 9), IRON, 0, 4.4, -1.05);
      add(box(0.45, 0.4, 0.06), IRON, 0, 1.0, -0.42); add(cyl(0.12, 0.12, 0.05, 9), WHITE, 0.25, 2.0, -0.46, [1.571, 0, 0]);
      for (const x of [-0.62, 0.62]) add(box(0.14, 0.9, 1.5), IRON, x, 0.95, 0.85);
      add(cyl(0.3, 0.3, 1.2, 10), 0x8a7a66, 0, 1.15, 0.85, [0, 0, 1.571]); for (const x of [-0.52, 0.52]) add(cyl(0.48, 0.48, 0.06, 14), RUST, x, 1.15, 0.85, [0, 0, 1.571]);
      add(ring(0.55, 0.05), RUST, 0.85, 1.15, 0.85, [0, 1.571, 0]); for (let i = 0; i < 3; i++) add(box(0.05, 1.08, 0.05), RUST, 0.85, 1.15, 0.85, [i * 1.047, 0, 0]);
      for (let i = 0; i < 7; i++) add(new THREE.ConeGeometry(0.22, 0.6, 5), i % 2 ? 0x4f6f3a : 0x5f7f42, (i % 2 ? -1 : 1) * (1.15 + dice() * 0.3), 0.2 + drop(1.2 * (i % 2 ? -1 : 1), -1.8 + i * 0.6), -1.8 + i * 0.6, [0, dice(), (dice() - 0.5) * 0.8]);
    },
    slab() {                                                      // a slice of a giant stood on edge, its rings marked with little flags
      const R = 1.55; add(cyl(R, R, 0.35, 26), BARK, 0, R + 0.1, 0, [1.571, 0, 0]);
      for (let i = 0; i < 7; i++) add(cyl(R * (0.95 - i * 0.135), R * (0.95 - i * 0.135), 0.36 + i * 0.008, 26), i % 2 ? 0xa9643e : CUT, 0, R + 0.1, 0, [1.571, 0, 0]);
      for (let i = 0; i < 8; i++) { const r = R * (0.12 + i * 0.105), a = 0.5 + i * 0.1; add(box(0.15, 0.09, 0.03), i % 3 ? WHITE : RED, Math.cos(a) * r, R + 0.1 + Math.sin(a) * r, 0.22); }
      for (const x of [-0.95, 0.95]) add(box(0.45, 0.5, 0.9), OLD, x, 0.2, 0, [0, 0, x > 0 ? 0.5 : -0.5]);
      for (const x of [-2.1, -1.75]) add(box(0.06, 1.1, 0.06), WOOD, x, 0.5 + drop(x, 0.5), 0.5); add(box(0.65, 0.42, 0.05), 0x3f5f3a, -1.92, 1.05 + drop(-1.9, 0.5), 0.53, [-0.3, 0, 0]);
    },
    crabpots() {                                                  // round wire pots stacked by the road, buoys hung on a post
      const PAINT = [0xe8582c, 0xf2c531, WHITE, 0x2f6fb0, 0x3f8f4f];
      for (const [x, y, z] of [[-1, 0, 0], [0, 0, 0.1], [1, 0, -0.1], [-0.5, 1, 0], [0.5, 1, 0.05], [0, 2, 0]]) {
        const h = 0.2 + y * 0.36 + (y ? 0 : drop(x, z));
        for (const k of [-0.13, 0.13]) add(ring(0.46, 0.028, 14), INK, x, h + k, z, [1.571, 0, 0]);
        add(ring(0.16, 0.02, 9), RUST, x, h + 0.13, z, [1.571, 0, 0]);
        for (let i = 0; i < 6; i++) { const a = i * 1.047; add(box(0.02, 0.28, 0.02), INK, x + Math.cos(a) * 0.46, h, z + Math.sin(a) * 0.46); add(box(0.02, 0.02, 0.9), 0x5a6a5a, x, h - 0.12, z, [0, a / 2, 0]); }
      }
      const px = 1.9, g = drop(px, 0); add(cyl(0.09, 0.11, 2.5, 7), OLD, px, 1.15 + g, 0); add(box(1.1, 0.08, 0.08), OLD, px, 2.15 + g, 0);
      for (let i = 0; i < 7; i++) { const x = px - 0.5 + (i % 4) * 0.33, y = g + (i < 4 ? 1.85 : 1.4), c = pick(PAINT); add(cyl(0.1, 0.07, 0.34, 7), c, x, y, 0.13); add(cyl(0.102, 0.095, 0.09, 7), pick(PAINT), x, y + 0.04, 0.13); }
    },
    mystery() {                                                   // the crooked shack of a roadside gravity trick, with its sign
      const t = 0.3, w = 0x7a6652;
      for (let i = 0; i < 9; i++) add(box(0.29, 2.3, 0.1), i % 2 ? w : 0x8a765f, -1.2 + i * 0.3 - 0.35, 1.15, 1.2, [0, 0, t]);
      for (const x of [-1.25, 1.25]) add(box(0.1, 2.3, 2.4), w, x - 0.35, 1.15, 0, [0, 0, t]);
      add(box(2.6, 2.3, 0.1), w, -0.35, 1.15, -1.2, [0, 0, t]); add(box(3.2, 0.1, 2.9), 0x4f463e, -0.72, 2.45, 0, [0, 0, t]);
      add(box(0.75, 1.6, 0.06), INK, -0.1, 0.9, 1.26, [0, 0, t]); add(box(0.5, 0.5, 0.06), 0xffe9a0, -1.05, 1.15, 1.26, [0, 0, t]); add(cyl(0.12, 0.12, 0.9, 7), STONE, -1.5, 2.6, -0.6, [0, 0, t]);
      const g = drop(2.1, 1.3); for (const x of [1.6, 2.6]) add(box(0.09, 1.9, 0.09), OLD, x, 0.9 + g, 1.3); add(box(1.5, 0.75, 0.07), 0xf2c531, 2.1, 1.5 + g, 1.33);
      for (let i = 0; i < 3; i++) add(box(0.14, 0.3 - i * 0.05, 0.03), RED, 1.7 + i * 0.12, 1.5 + g, 1.38, [0, 0, 0]); add(box(0.55, 0.1, 0.03), INK, 2.4, 1.6 + g, 1.38, [0, 0, 0.3]); add(box(0.55, 0.1, 0.03), INK, 2.4, 1.38 + g, 1.38, [0, 0, 0.3]);
      add(ball(0.13), 0x7a2f6b, 0.95, 0.12 + drop(0.95, 1.9), 1.9);                                                                       // the ball that rolls uphill
    },
    treehouse() {                                                 // a cabin up on a cut-off giant, a ladder to its door, a lit window
      const g = Math.min(drop(-1.2, 0), drop(1.2, 0), drop(0, -1.2), drop(0, 1.2)), h = 3.4;
      add(cyl(1.15, 1.75, h - g, 11), BARK, 0, (h + g) / 2, 0); for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2; add(box(0.14, h - g - 0.2, 0.18), i % 2 ? 0x663b28 : 0x8a5a40, Math.cos(a) * 1.4, (h + g) / 2, Math.sin(a) * 1.4, [-Math.sin(a) * 0.17, 0, Math.cos(a) * 0.17]); }
      add(box(3.4, 0.14, 3.4), HONEY, 0, h + 0.05, 0); for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) { add(box(0.08, 0.9, 0.08), WOOD, x, h + 0.5, z); rod([x, h, z], [x * 0.7, h - 1.2, z * 0.7], 0.06, WOOD); }
      for (const z of [-1.6, 1.6]) add(box(z > 0 ? 2.2 : 3.2, 0.06, 0.06), WOOD, z > 0 ? -0.5 : 0, h + 0.9, z); for (const x of [-1.6, 1.6]) add(box(0.06, 0.06, 3.2), WOOD, x, h + 0.9, 0);
      add(box(2.2, 1.7, 2), 0x8a4a34, 0, h + 0.95, -0.35); for (const k of [-1, 1]) add(box(1.6, 0.1, 2.6), 0x4f5a42, k * 0.62, h + 2.2, -0.35, [0, 0, -k * 0.72]);
      add(box(2.0, 0.75, 1.9), 0x8a4a34, 0, h + 2.0, -0.35, [0, 0, 0], [0.55, 1, 1]); add(box(0.65, 1.3, 0.06), 0x3f5f3a, 0.5, h + 0.8, 0.67); add(box(0.6, 0.55, 0.06), 0xffe9a0, -0.5, h + 1.1, 0.67);
      for (const x of [0.75, 1.25]) rod([x, h + 0.7, 1.65], [x, drop(x, 2.4), 2.4], 0.045, WOOD); for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 9; add(box(0.5, 0.05, 0.07), WOOD, 1, drop(1, 2.4) * (1 - u) + (h + 0.1) * u, 2.4 - 0.65 * u); }
    },
    axe() {                                                       // a logger's axe twice your height, sunk in a log
      add(cyl(0.55, 0.6, 2.6, 11), BARK, 0, 0.5, 0, [0, 0, 1.571]); for (const x of [-1.31, 1.31]) add(cyl(0.53, 0.53, 0.02, 11), CUT, x, 0.5, 0, [0, 0, 1.571]);
      rod([0, 1.15, 0.1], [0, 4.1, -1.2], 0.09, HONEY, 8); add(ball(0.15), HONEY, 0, 4.12, -1.22);
      add(box(0.24, 0.62, 0.7), IRON, 0, 1.32, 0.02, [0.42, 0, 0]); add(box(0.2, 0.9, 0.5), RED, 0, 1.1, 0.42, [0.42, 0, 0]); add(box(0.08, 1.05, 0.26), 0xc9ccd0, 0, 0.97, 0.72, [0.42, 0, 0]);
    },
    // ---- Covered Bridge Country ----
    sap() {                                                       // a sugarhouse: a shed with a steam vent along its ridge, buckets on the wall, a woodpile, and the gathering tub on its sled
      const g = Math.min(0, drop(-1.3, 1), drop(1.3, 1), drop(-1.3, -1), drop(1.3, -1)), w = s.c ? 0x7a6a58 : 0x9a4030; add(box(2.6, 2.0 - g, 2.2), w, 0, (2.0 + g) / 2, -0.4); add(box(2.6, 0.9, 2.18), w, 0, 2.2, -0.4, [0, 0, 0], [0.5, 1, 1]);
      for (const k of [-1, 1]) { add(box(1.75, 0.09, 2.7), 0x8a9096, k * 0.74, 2.38, -0.4, [0, 0, -k * 0.6]); add(box(0.5, 0.07, 1.4), 0x8a9096, k * 0.2, 3.3, -0.4, [0, 0, -k * 0.6]); }
      add(box(0.55, 0.45, 1.2), 0x4a3b2c, 0, 3.0, -0.4); for (const y of [2.92, 3.08]) add(box(0.6, 0.04, 1.22), HONEY, 0, y, -0.4);
      add(box(0.85, 1.6, 0.06), WHITE, -0.55, 0.85, 0.72); add(box(0.7, 1.45, 0.07), 0x4a3b2c, -0.55, 0.82, 0.73); add(box(0.6, 0.55, 0.06), WHITE, 0.6, 1.3, 0.72); add(box(0.48, 0.43, 0.07), 0xffe9a0, 0.6, 1.3, 0.73); add(cyl(0.1, 0.1, 1.3, 7), IRON, 0.75, 3.0, -1.1);
      for (let i = 0; i < 3; i++) add(cyl(0.15, 0.11, 0.28, 9), 0xc3c8cc, 0.25 + i * 0.36, 0.72, 0.84);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) add(cyl(0.11, 0.11, 0.5, 6), i + r & 1 ? HONEY : 0x8a6a4a, -1.58, drop(-1.58, -0.4) + 0.14 + r * 0.21, -1.0 + i * 0.27 + (r & 1) * 0.1, [0, 0, 1.571]);
      const q = drop(1.9, 1.2); add(cyl(0.5, 0.45, 0.75, 12), HONEY, 1.9, q + 0.68, 1.2); for (const y of [0.46, 0.9]) add(cyl(0.505, 0.495, 0.05, 12), IRON, 1.9, q + y, 1.2); add(cyl(0.43, 0.43, 0.02, 12), 0xdfe6e4, 1.9, q + 1.06, 1.2);
      for (const x of [-0.33, 0.33]) { add(box(0.1, 0.12, 1.5), OLD, 1.9 + x, q + 0.12, 1.2); add(box(0.1, 0.1, 0.42), OLD, 1.9 + x, q + 0.25, 2.03, [-0.7, 0, 0]); } add(box(0.9, 0.08, 1.0), OLD, 1.9, q + 0.24, 1.2);
    },
    cannon() {                                                    // the green's cannon on its two wheels, and a pyramid of shot
      add(cyl(0.11, 0.19, 1.9, 10), IRON, 0, 0.98, 0.3, [1.45, 0, 0]); add(cyl(0.15, 0.13, 0.12, 10), IRON, 0, 1.09, 1.24, [1.45, 0, 0]); add(ball(0.12), IRON, 0, 0.84, -0.7);
      for (const x of [-0.58, 0.58]) { add(ring(0.58, 0.055, 18), 0x5a6b4a, x, 0.62, 0.1, [0, 1.571, 0]); for (let i = 0; i < 5; i++) add(box(0.05, 1.14, 0.06), 0x5a6b4a, x, 0.62, 0.1, [i * 0.628, 0, 0]); add(cyl(0.1, 0.1, 0.18, 8), IRON, x, 0.62, 0.1, [0, 0, 1.571]); }
      add(cyl(0.06, 0.06, 1.2, 7), IRON, 0, 0.62, 0.1, [0, 0, 1.571]); add(box(0.26, 0.2, 2.2), 0x5a6b4a, 0, 0.45, -0.85, [-0.24, 0, 0]);
      const g = drop(1.5, 0.3); for (const [x, y, z] of [[-0.2, 0, -0.12], [0.2, 0, -0.12], [0, 0, 0.23], [0, 0.32, 0]]) add(ball(0.2), IRON, 1.5 + x, g + 0.18 + y, 0.3 + z);
    },
    bandstand() {                                                 // eight posts and a pointed roof, bunting round the rail
      const g = Math.min(...[0, 1, 2, 3].map(i => drop(Math.sin(i * 1.571) * 2, Math.cos(i * 1.571) * 2))), at = (i, r) => [Math.sin(i * 0.7854 + 0.3927) * r, Math.cos(i * 0.7854 + 0.3927) * r];
      add(cyl(2.3, 2.3, 0.7 - g, 8), WHITE, 0, (0.7 + g) / 2 - 0.1, 0, [0, 0.3927, 0]); add(cyl(2.4, 2.4, 0.08, 8), 0x9a8a76, 0, 0.62, 0, [0, 0.3927, 0]);
      for (let i = 0; i < 8; i++) {
        const [x, z] = at(i, 2.15), [u, v] = at(i + 1, 2.15); add(box(0.13, 2.4, 0.13), WHITE, x, 1.85, z);
        if (i !== 7) { rod([x, 1.45, z], [u, 1.45, v], 0.04, WHITE, 5); rod([x, 0.95, z], [u, 0.95, v], 0.03, WHITE, 5); add(cyl(0.45, 0.45, 0.05, 12), [RED, WHITE, 0x2f4f8f][i % 3], (x + u) / 2 * 1.02, 1.4, (z + v) / 2 * 1.02, [1.571, 0, -(i + 1) * 0.7854], [1, 1, 0.55]); }
      }
      add(cyl(2.5, 2.5, 0.16, 8), WHITE, 0, 3.08, 0, [0, 0.3927, 0]); add(cyl(0.12, 2.65, 1.3, 8), 0x4a6a58, 0, 3.8, 0, [0, 0.3927, 0]); add(ball(0.17), 0xd9b64a, 0, 4.55, 0);
      for (let i = 0; i < 2; i++) add(box(1.1, 0.25, 0.4), 0x9a8a76, 0, 0.12 + i * 0.24, 2.75 - i * 0.35);
    },
    soldier() {                                                   // the granite soldier every New England green has, leaning on his rifle
      add(box(2.0, 0.3, 2.0), 0x9a958c, 0, 0.1, 0); add(box(1.5, 0.35, 1.5), 0xa9a49a, 0, 0.42, 0); add(box(1.05, 1.5, 1.05), 0x9a958c, 0, 1.3, 0); add(box(1.3, 0.16, 1.3), 0xa9a49a, 0, 2.1, 0); add(box(0.7, 0.55, 0.03), 0x5c7a66, 0, 1.4, 0.54);
      const c = 0x5c7a66; for (const x of [-0.12, 0.12]) add(cyl(0.09, 0.11, 0.85, 7), c, x, 2.6, 0);
      add(cyl(0.2, 0.34, 0.75, 9), c, 0, 3.1, 0); add(cyl(0.24, 0.21, 0.5, 9), c, 0, 3.6, 0); add(ball(0.15), c, 0, 4.0, 0); add(cyl(0.12, 0.15, 0.15, 9), c, 0, 4.14, 0.03, [0.2, 0, 0]); add(box(0.2, 0.02, 0.14), c, 0, 4.08, 0.17);
      for (const k of [-1, 1]) { rod([k * 0.26, 3.75, 0], [k * 0.3, 3.35, 0.12], 0.07, c); rod([k * 0.3, 3.35, 0.12], [0, 3.25, 0.36], 0.06, c); } rod([0, 2.2, 0.4], [0, 3.7, 0.33], 0.035, c); rod([0, 3.7, 0.33], [0, 4.0, 0.32], 0.015, c);
    },
    moose() {                                                     // Vermont's idea of a statue: a moose, life size, in a scarf
      const f = 0x4f3626, d = 0x3a281c, a = 0xc9a777;
      for (const [x, z] of [[-0.28, 0.75], [0.28, 0.75], [-0.26, -0.75], [0.26, -0.75]]) { add(cyl(0.12, 0.08, 1.25, 7), f, x, 0.62 + drop(x, z) / 2, z); add(cyl(0.09, 0.1, 0.14, 7), INK, x, 0.06 + drop(x, z), z); }
      add(ball(0.56, 10), f, 0, 1.62, 0, [0, 0, 0], [0.85, 0.95, 1.95]); add(ball(0.5, 9), d, 0, 1.95, 0.62, [0, 0, 0], [0.75, 0.9, 1]);
      add(cyl(0.24, 0.36, 0.85, 8), f, 0, 2.05, 1.15, [0.95, 0, 0]); add(ball(0.24, 8), f, 0, 2.28, 1.52, [0, 0, 0], [0.85, 1, 1.1]); add(cyl(0.18, 0.2, 0.6, 8), f, 0, 2.08, 1.86, [1.85, 0, 0]); add(ball(0.21, 8), d, 0, 1.98, 2.14, [0, 0, 0], [0.95, 0.9, 1]);
      rod([0, 1.85, 1.35], [0, 1.45, 1.42], 0.05, d); for (const k of [-1, 1]) { add(ball(0.035, 6), INK, k * 0.19, 2.34, 1.66); add(ball(0.12, 6), f, k * 0.27, 2.48, 1.38, [0, 0, k * 0.6], [1, 0.45, 0.6]); }
      for (const k of [-1, 1]) { rod([k * 0.12, 2.48, 1.45], [k * 0.55, 2.62, 1.4], 0.05, a); add(ball(0.42, 8), a, k * 0.92, 2.8, 1.32, [0.5, 0, k * 0.45], [1.15, 0.16, 0.8]); for (let i = 0; i < 5; i++) rod([k * (0.75 + i * 0.13), 2.8 + i * 0.06, 1.45 - i * 0.12], [k * (0.8 + i * 0.2), 3.18 + i * 0.04, 1.62 - i * 0.2], 0.03, a, 5); }
      add(cyl(0.36, 0.39, 0.2, 10), RED, 0, 1.96, 1.05, [0.95, 0, 0]); add(box(0.2, 0.75, 0.06), RED, 0.3, 1.6, 1.2, [0, 0.4, 0]);
    },
    pumpkins() {                                                  // a hay wagon heaped with them
      const wheel = (x, z, r) => { add(ring(r, 0.05, 16), OLD, x, r, z, [0, 1.571, 0]); for (let i = 0; i < 4; i++) add(box(0.04, r * 1.95, 0.05), OLD, x, r, z, [i * 0.785, 0, 0]); };
      for (const x of [-0.82, 0.82]) { wheel(x, -0.95, 0.52); wheel(x, 0.95, 0.42); } add(box(1.45, 0.12, 3.0), WOOD, 0, 0.82, 0); for (const x of [-0.75, 0.75]) add(box(0.07, 0.42, 3.0), 0xa8372c, x, 1.05, 0, [0, 0, -x * 0.35]); add(box(1.45, 0.42, 0.07), 0xa8372c, 0, 1.05, -1.5);
      for (const x of [-0.82, 0.82]) for (const z of [-0.95, 0.95]) add(box(0.3, 0.09, 0.09), IRON, x * 0.85, z < 0 ? 0.52 : 0.42, z); add(box(0.09, 0.09, 1.4), WOOD, 0, 0.42, 2.1, [0.12, 0, 0]);
      const one = (x, y, z, r, c) => { add(ball(r, 9), c, x, y + r * 0.7, z, [0, dice() * 3, (dice() - 0.5) * 0.4], [1, 0.76, 1]); add(cyl(0.02, 0.035, r * 0.45, 5), 0x5f6f3a, x, y + r * 1.55, z, [0.2, 0, 0.2]); }, or = () => pick([0xe07a24, 0xd9681c, 0xe88f34, 0xc95a18]);
      for (let i = 0; i < 11; i++) one(-0.48 + (i % 3) * 0.48, 0.86, -1.2 + (i / 3 | 0) * 0.62 + (i % 3) * 0.05, 0.27, or()); for (let i = 0; i < 5; i++) one(i % 2 ? 0.26 : -0.24, 1.22, -0.95 + i * 0.42, 0.25, or());
      for (const [x, z, r] of [[1.6, 0.5, 0.42], [2.1, -0.15, 0.27], [1.55, -0.6, 0.24], [-1.6, 0.9, 0.3]]) one(x, drop(x, z), z, r, r > 0.4 ? 0xe88f34 : or());
    },
    derrick() {                                                   // a quarry's boom derrick with a block still on the hook
      add(cyl(0.16, 0.2, 7.5, 8), WOOD, 0, 3.7, 0); rod([0, 0.7, 0.2], [0, 5.6, 4.6], 0.12, WOOD, 7); rod([0, 7.3, 0], [0, 5.6, 4.6], 0.025, IRON, 4); rod([0, 5.6, 4.6], [0, 1.5, 4.6], 0.025, IRON, 4);
      for (const [x, z] of [[4, -2.5], [-4, -2.5], [3.8, 2.6], [-3.8, 2.6]]) { rod([0, 7.35, 0], [x, drop(x, z), z], 0.018, IRON, 4); add(box(0.4, 0.3, 0.4), 0x9a958c, x, drop(x, z) + 0.05, z); }
      add(box(1.4, 0.8, 0.95), 0xa9a49a, 0, 0.98, 4.6, [0, 0.3, 0]); for (const x of [-0.45, 0.45]) add(box(0.05, 0.86, 1.0), IRON, x, 0.98, 4.6, [0, 0.3, 0]); rod([-0.4, 1.4, 4.6], [0, 1.85, 4.6], 0.02, IRON, 4); rod([0.4, 1.4, 4.6], [0, 1.85, 4.6], 0.02, IRON, 4);
      add(cyl(0.6, 0.7, 0.5, 8), 0x9a958c, 0, 0.15, 0); add(cyl(0.45, 0.45, 0.12, 10), IRON, 0, 0.5, 0); add(ring(0.5, 0.05, 14), RUST, 0.45, 1.3, -0.2, [0, 1.571, 0]);
      for (const [x, z, r] of [[1.7, 1.2, 0.3], [2.0, 0.3, 1.1]]) add(box(1.2, 0.7, 0.8), 0xb3aea4, x, drop(x, z) + 0.3, z, [0, r, 0]);
    },
    tractor() {                                                   // a red tractor that stopped one autumn and was let be; a spruce coming up through the hitch
      const c = s.c ? 0x4f7a4a : 0xa8372c;
      for (const x of [-0.78, 0.78]) { add(cyl(0.72, 0.72, 0.32, 16), INK, x, 0.68, -0.7, [0, 0, 1.571]); add(cyl(0.4, 0.4, 0.34, 12), 0xd9b64a, x, 0.68, -0.7, [0, 0, 1.571]); }
      for (const x of [-0.45, 0.45]) { add(cyl(0.38, 0.38, 0.18, 14), INK, x, 0.35, 1.25, [0, 0, 1.571]); add(cyl(0.2, 0.2, 0.2, 10), 0xd9b64a, x, 0.35, 1.25, [0, 0, 1.571]); }
      add(box(0.5, 0.35, 2.2), IRON, 0, 0.75, 0.3); add(box(0.56, 0.55, 1.35), c, 0, 1.12, 0.75); add(box(0.46, 0.45, 0.04), IRON, 0, 1.1, 1.45); for (let i = 0; i < 4; i++) add(box(0.4, 0.03, 0.05), 0xb9bcc0, 0, 0.95 + i * 0.1, 1.46);
      for (const x of [-0.72, 0.72]) add(box(0.36, 0.06, 1.0), c, x, 1.48, -0.72); for (const x of [-0.52, 0.52]) add(box(0.05, 0.7, 0.8), c, x, 1.15, -0.72);
      add(cyl(0.04, 0.04, 0.85, 7), IRON, 0.16, 1.8, 0.95); add(cyl(0.06, 0.05, 0.05, 7), IRON, 0.16, 2.2, 0.95); add(ring(0.24, 0.025, 14), INK, 0, 1.75, -0.12, [1.0, 0, 0]); rod([0, 1.4, 0.1], [0, 1.75, -0.12], 0.025, IRON, 5);
      add(cyl(0.26, 0.2, 0.09, 10), IRON, 0, 1.4, -0.75); add(box(0.4, 0.28, 0.05), IRON, 0, 1.56, -0.95, [-0.2, 0, 0]);
      const g = drop(0, -1.6); for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.75 - i * 0.16, 0.85, 7), i % 2 ? 0x3f5f3a : 0x4a6b42, 0, g + 0.6 + i * 0.5, -1.65, [0, i, 0]);
    },
    chimney() {                                                   // what is left of a farmhouse: the cellar hole's walls, the hearth and its chimney
      const g = drop(0, -1); for (let y = 0; y < 7; y++) add(box(1.5 - y * 0.11, 0.62, 1.05 - y * 0.05), y % 2 ? 0x8a5a48 : 0x95624e, 0, g + 0.3 + y * 0.6, -1.0);
      add(box(0.85, 0.85, 0.08), INK, 0, g + 0.52, -0.46); add(box(1.3, 0.12, 0.35), 0x9a958c, 0, g + 1.02, -0.4); add(box(1.05, 0.12, 0.9), 0x9a958c, 0, g + 4.4, -1);
      for (let i = 0; i < 15; i++) { const u = i / 15 * 10.4, [x, z] = u < 3 ? [-2, 2 - u] : u < 7 ? [-2 + (u - 3), 2] : [2, 2 - (u - 7)]; if (Math.abs(x) < 0.7 && z > 1.9) continue; add(lump(0.34), i % 3 ? STONE : MOSS, x, drop(x, z) + 0.12, z, [dice() * 3, dice() * 3, 0], [1.1, 0.7, 1]); }
      add(cyl(0.05, 0.08, 1.4, 6), 0x6f665c, 1.1, drop(1.1, 0.5) + 0.7, 0.5); for (const [x, y] of [[1.1, 1.6], [1.4, 1.25], [0.85, 1.3]]) add(lump(0.42), 0x6f7f5c, x, drop(1.1, 0.5) + y, 0.5);   // the lilac by the door outlives the house
    },
    drivein() {                                                   // a drive-in's screen in a field, three speakers on their posts
      for (const x of [-3, -1, 1, 3]) { add(box(0.18, 5.6, 0.18), OLD, x, 2.6 + drop(x, -1.6) / 2, -1.6); rod([x, 4, -1.7], [x, drop(x, -3.1), -3.1], 0.07, OLD); }
      add(box(7, 3.6, 0.12), WHITE, 0, 3.9, -1.45); for (const y of [2.05, 5.75]) add(box(7.2, 0.14, 0.18), INK, 0, y, -1.45); for (const x of [-3.55, 3.55]) add(box(0.14, 3.8, 0.18), INK, x, 3.9, -1.45);
      for (const x of [-2.2, 0, 2.2]) { const g = drop(x, 1.8); add(cyl(0.04, 0.05, 1.2, 6), IRON, x, g + 0.6, 1.8); for (const k of [-0.13, 0.13]) add(box(0.18, 0.26, 0.12), 0x9aa0a6, x + k, g + 1.1, 1.8); }
    },
    sleigh() {                                                    // a one-horse sleigh parked for the season
      const c = 0x7a1f28; for (const x of [-0.5, 0.5]) { add(box(0.05, 0.07, 2.1), IRON, x, 0.06, -0.1); rod([x, 0.08, 0.95], [x, 0.4, 1.35], 0.03, IRON, 5); rod([x, 0.4, 1.35], [x, 0.85, 1.35], 0.03, IRON, 5); rod([x, 0.85, 1.35], [x, 0.95, 1.15], 0.03, IRON, 5); for (const z of [-0.8, 0, 0.6]) add(box(0.04, 0.42, 0.05), IRON, x, 0.28, z); }
      add(box(1.05, 0.08, 1.7), c, 0, 0.5, -0.1); add(box(1.05, 0.55, 0.07), c, 0, 0.8, 0.85, [0.45, 0, 0]); for (const x of [-0.52, 0.52]) { add(box(0.06, 0.4, 1.2), c, x, 0.7, -0.35); add(box(0.07, 0.04, 1.2), 0xd9b64a, x, 0.91, -0.35); }
      add(box(1.0, 0.18, 0.55), 0xd9c9a0, 0, 0.78, -0.45); add(box(1.05, 0.75, 0.1), c, 0, 1.05, -0.85, [-0.2, 0, 0]); add(box(0.92, 0.5, 0.08), 0xd9c9a0, 0, 1.05, -0.78, [-0.2, 0, 0]); add(box(0.7, 0.05, 0.5), 0x3f5f3a, 0.05, 0.9, -0.35, [0.1, 0.2, 0]);
      for (const x of [-0.3, 0.3]) rod([x, 0.45, 0.95], [x * 1.2, 0.12, 2.9], 0.03, WOOD, 5);
    },
    rooster() {                                                   // a barn's copper weathercock, taller than you, landed on a post by the road
      const c = 0x4f8f7a, y = 2.2; add(cyl(0.09, 0.13, 2.1, 8), OLD, 0, 1, 0); add(cyl(0.02, 0.02, 1.2, 5), IRON, 0, y + 0.3, 0);
      add(box(2.4, 0.05, 0.05), IRON, 0, y, 0); add(new THREE.ConeGeometry(0.14, 0.35, 4), IRON, 1.3, y, 0, [0, 0, -1.571]); add(box(0.3, 0.3, 0.03), IRON, -1.2, y, 0);
      const flat = (pts, color, d) => add(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q))), { depth: d, bevelEnabled: false }), color, 0, y + 0.45, -d / 2);
      flat([[0.15, 0], [0.55, 0.25], [0.62, 0.75], [0.85, 1.05], [0.72, 1.35], [0.45, 1.32], [0.3, 0.95], [0.05, 0.7], [-0.25, 0.75], [-0.5, 1.25], [-0.85, 1.4], [-1.05, 1.1], [-0.95, 0.65], [-0.6, 0.25], [-0.2, 0]], c, 0.12);
      flat([[0.5, 1.33], [0.52, 1.6], [0.6, 1.42], [0.68, 1.6], [0.74, 1.4], [0.84, 1.45], [0.72, 1.3]], RED, 0.08); flat([[0.84, 1.15], [1.05, 1.08], [0.86, 1.05]], 0xd9b64a, 0.08); flat([[0.72, 1.02], [0.8, 0.82], [0.68, 0.85]], RED, 0.08); for (const x of [-0.05, 0.2]) add(box(0.05, 0.35, 0.05), 0xd9b64a, x, y + 0.32, 0);
    },
    // ---- Strade Bianche ----
    sector() {                                                    // the stone at the start of a white-road sector: its number, and a star for each time you'll regret it
      add(box(1.1, 0.3, 0.8), 0xc9bda6, 0, 0.05, 0); add(box(0.8, 1.9, 0.42), 0xe4dac6, 0, 1.05, 0); add(cyl(0.4, 0.4, 0.42, 14), 0xe4dac6, 0, 2.0, 0, [1.571, 0, 0]);
      add(cyl(0.25, 0.25, 0.03, 14), 0x2f5f8f, 0, 1.95, 0.215, [1.571, 0, 0]); add(box(0.07, 0.28, 0.04), WHITE, 0, 1.95, 0.225); add(box(0.6, 0.13, 0.03), 0xb0583a, 0, 1.45, 0.215); for (const y of [1.2, 1.07]) add(box(0.5, 0.05, 0.03), INK, 0, y, 0.215);
      for (let k = 0; k < 5; k++) for (const r of [0, 0.785]) add(box(0.075, 0.075, 0.03), k <= (s.c ?? 2) ? 0xd9a02c : 0xb8ad98, -0.26 + k * 0.13, 0.8, 0.215, [0, 0, r]);
      rod([0.75, drop(0.75, 0.1), 0.1], [0.75, 2.9, 0.1], 0.025, WHITE, 5); add(box(0.6, 0.38, 0.02), 0xd9b98a, 1.06, 2.68, 0.1, [0, 0.15, 0]);
    },
    racers() {                                                    // three racers cut from sheet steel, gone to rust, off up the hill for ever
      const flat = (pts, x, y, z, k = 1) => add(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(q[0] * k, q[1] * k))), { depth: 0.05, bevelEnabled: false }), RUST, x, y, z);
      for (const [x, z] of [[-1.9, 0.25], [0, 0], [1.9, 0.35]]) {
        const g = drop(x, z), up = x === 0 ? 0.12 : 0, y = g + 0.2; add(box(0.05, 0.4, 0.05), IRON, x - 0.5, g + 0.05, z); add(box(0.05, 0.4, 0.05), IRON, x + 0.5, g + 0.05, z);
        for (const k of [-0.5, 0.5]) { add(ring(0.33, 0.03, 18), RUST, x + k, y + 0.35, z); add(cyl(0.05, 0.05, 0.06, 8), RUST, x + k, y + 0.35, z, [1.571, 0, 0]); }
        const r = (a, b, w = 0.028) => rod([x + a[0], y + a[1], z], [x + b[0], y + b[1], z], w, RUST, 5), hub = [0, 0.33], seat = [-0.18, 0.92], head = [0.38, 0.9];
        r([-0.5, 0.35], hub); r(hub, seat); r(seat, head); r(hub, head); r([-0.5, 0.35], seat); r(head, [0.5, 0.35]); r(head, [0.5, 1.02]);
        flat([[-0.32, 1.0], [-0.1, 0.96], [0.32, 1.42], [0.24, 1.6], [0.02, 1.52]], x, y + up, z - 0.025); add(ball(0.12, 8), RUST, x + 0.4, y + 1.7 + up, z, [0, 0, 0], [1.15, 1, 0.5]); r([0.24, 1.45 + up], [0.38, 1.16], 0.04); r([0.38, 1.16], [0.52, 1.04], 0.035);
        r([-0.18, 1.02 + up], [0.16, 0.8], 0.065); r([0.16, 0.8], [0.04, 0.42], 0.045); r([-0.2, 1.0 + up], [0.05, 0.62], 0.06); r([0.05, 0.62], [-0.1, 0.22], 0.045);
      }
    },
    bales() {                                                     // round straw bales, and one that somebody has given a face
      const S = 0xd9b565, bale = (x, z, a, y = 0) => { const g = y || drop(x, z); add(cyl(0.72, 0.72, 1.25, 18), S, x, g + 0.68, z, [1.571, 0, a]); for (const k of [-0.635, 0.635]) for (const [r, c] of [[0.7, 0xc9a04e], [0.48, S], [0.26, 0xc9a04e]]) add(cyl(r, r, 0.02 + (0.75 - r) * 0.03, 18), c, x - Math.sin(a) * k, g + 0.68, z + Math.cos(a) * k, [1.571, 0, a]); };
      bale(-0.78, 0, 0); bale(0.78, 0, 0); bale(0, 0, 0, 1.16 + (drop(-0.78, 0) + drop(0.78, 0)) / 2); bale(2.4, 0.6, 0.7);
      const y = 1.84 + (drop(-0.78, 0) + drop(0.78, 0)) / 2; for (const x of [-0.24, 0.24]) add(cyl(0.1, 0.1, 0.04, 10), INK, x, y + 0.16, 0.67, [1.571, 0, 0]); add(new THREE.TorusGeometry(0.32, 0.04, 5, 10, 3.14), INK, 0, y - 0.05, 0.67, [0, 0, 3.1416]); add(cyl(0.5, 0.55, 0.06, 12), 0xe8d6b0, 0, y + 0.72, 0); add(cyl(0.27, 0.32, 0.3, 12), 0xe8d6b0, 0, y + 0.88, 0); add(cyl(0.325, 0.33, 0.08, 12), RED, 0, y + 0.78, 0);
    },
    well() {                                                      // a farm's stone well with an iron arch, a wheel and a bucket
      for (let y = 0; y < 3; y++) for (let i = 0; i < 9; i++) { const a = (i + (y & 1) / 2) * 0.698; add(box(0.6, 0.29, 0.3), pick([0xc9bda6, 0xb8aa90, 0xd6cbb4]), Math.sin(a) * 0.78, 0.1 + y * 0.3, Math.cos(a) * 0.78, [0, a, 0]); }
      add(cyl(0.62, 0.62, 0.04, 14), 0x24404a, 0, 0.55, 0); add(ring(0.8, 0.13, 18), 0xd6cbb4, 0, 0.95, 0, [1.571, 0, 0], [1, 1, 0.7]);
      add(new THREE.TorusGeometry(0.82, 0.04, 6, 14, 3.1416), IRON, 0, 1.75, 0); for (const x of [-0.82, 0.82]) add(cyl(0.04, 0.04, 0.85, 6), IRON, x, 1.35, 0);
      add(ring(0.2, 0.04, 14), IRON, 0, 2.28, 0); rod([0.2, 2.28, 0], [0.2, 1.35, 0], 0.012, 0xb8aa90, 4); add(cyl(0.15, 0.11, 0.24, 9), 0x9aa0a6, 0.2, 1.22, 0); add(cyl(0.22, 0.17, 0.32, 9), 0xb0583a, 1.25, drop(1.25, 0.5) + 0.14, 0.5); for (let i = 0; i < 5; i++) add(ball(0.09, 6), i % 2 ? 0xd93a3a : 0x5f7f42, 1.25 + Math.sin(i * 1.26) * 0.13, drop(1.25, 0.5) + 0.38, 0.5 + Math.cos(i * 1.26) * 0.13);
    },
    fiasco() {                                                    // a flask of the local red four metres tall, straw jacket and all
      const lathe = (pts, c) => add(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), 16), c, 0, 0, 0); const g = -0.15;
      lathe([[0, g], [0.75, g], [1.05, 0.4], [1.12, 0.9], [1.0, 1.4], [0.86, 1.7]], 0xc9a462); lathe([[0.85, 1.68], [0.62, 2.0], [0.34, 2.35], [0.24, 2.8], [0.22, 3.6], [0, 3.6]], 0x2f4a2f); lathe([[0.26, 3.42], [0.27, 3.72], [0, 3.74]], 0x7a1f28);
      for (const y of [0.25, 0.65, 1.05, 1.42]) add(ring([0, 0.96, 1.11, 1.1, 1.0][Math.round(y * 2.6) || 1] ?? 1, 0.05, 18), 0xb08a4a, 0, y, 0, [1.571, 0, 0]);
      add(box(0.95, 0.62, 0.05), WHITE, 0, 0.95, 1.12); add(box(0.7, 0.1, 0.06), 0x7a1f28, 0, 1.08, 1.125); add(box(0.5, 0.05, 0.06), INK, 0, 0.92, 1.125); add(box(0.16, 0.16, 0.06), INK, 0, 0.77, 1.125, [0, 0, 0.785]);
      const q = drop(1.8, 0.5); add(cyl(0.28, 0.2, 0.55, 12), 0x7a1f28, 1.8, q + 0.95, 0.5); add(cyl(0.3, 0.27, 0.2, 12), 0xcfe0e0, 1.8, q + 1.3, 0.5); add(cyl(0.03, 0.03, 0.65, 6), 0xcfe0e0, 1.8, q + 0.36, 0.5); add(cyl(0.24, 0.24, 0.04, 12), 0xcfe0e0, 1.8, q + 0.05, 0.5);
    },
    scooter() {                                                   // a scooter up on its stand, a crate of lemons on the back
      const c = [0x8fc0b0, 0xe4d2a4][s.c || 0]; for (const z of [-0.6, 0.65]) { add(cyl(0.22, 0.22, 0.12, 14), INK, 0, 0.22, z, [0, 0, 1.571]); add(cyl(0.11, 0.11, 0.13, 10), 0xc9ccd0, 0, 0.22, z, [0, 0, 1.571]); }
      add(ball(0.34, 9), c, 0, 0.5, -0.55, [0, 0, 0], [0.85, 0.8, 1.35]); add(box(0.36, 0.06, 0.6), c, 0, 0.26, 0.12); add(box(0.46, 0.75, 0.06), c, 0, 0.62, 0.45, [-0.18, 0, 0]); add(ball(0.2, 8), c, 0, 0.36, 0.68, [0, 0, 0], [0.55, 0.75, 1.2]);
      rod([0, 0.3, 0.66], [0, 1.05, 0.38], 0.045, c); add(box(0.62, 0.05, 0.05), IRON, 0, 1.07, 0.36); add(ball(0.11, 8), c, 0, 1.06, 0.45); add(cyl(0.075, 0.075, 0.04, 10), 0xffe9a0, 0, 1.06, 0.56, [1.571, 0, 0]); for (const x of [-0.3, 0.3]) { rod([x, 1.07, 0.36], [x * 1.1, 1.3, 0.34], 0.01, IRON, 4); add(cyl(0.055, 0.055, 0.02, 8), 0xc9ccd0, x * 1.1, 1.32, 0.34, [1.571, 0, 0]); }
      add(box(0.27, 0.12, 0.62), 0x5a3420, 0, 0.83, -0.35); add(box(0.5, 0.25, 0.36), HONEY, 0, 0.98, -0.88); for (let i = 0; i < 7; i++) add(ball(0.075, 6), 0xf2d23c, -0.17 + (i % 3) * 0.17, 1.13 + (i > 5 ? 0.08 : 0), -0.98 + (i / 3 | 0) * 0.13);
      rod([-0.12, 0.25, -0.05], [-0.2, 0, -0.1], 0.02, IRON, 5); rod([0.12, 0.25, -0.05], [0.2, 0, -0.1], 0.02, IRON, 5);
    },
    boar() {                                                      // a bronze boar with a golden nose, rubbed by everybody who goes by
      const b = 0x4a5a44, n = 0xd9b64a; add(box(1.0, 0.75, 1.9), 0xc9bda6, 0, 0.3, 0); add(box(1.12, 0.1, 2.0), 0xd6cbb4, 0, 0.7, 0); add(box(0.6, 0.25, 0.03), n, 0, 0.4, 0.96);
      for (const [x, z] of [[-0.2, 0.5], [0.2, 0.5], [-0.2, -0.5], [0.2, -0.5]]) add(cyl(0.1, 0.06, 0.55, 7), b, x, 1.02, z); add(ball(0.42, 9), b, 0, 1.42, -0.1, [0, 0, 0], [0.8, 0.95, 1.6]); add(ball(0.34, 8), b, 0, 1.55, 0.5, [0, 0, 0], [0.85, 1, 1]);
      add(cyl(0.11, 0.24, 0.5, 8), b, 0, 1.42, 0.88, [1.75, 0, 0]); add(cyl(0.115, 0.115, 0.08, 9), n, 0, 1.37, 1.14, [1.75, 0, 0]); for (const k of [-1, 1]) { add(new THREE.ConeGeometry(0.09, 0.24, 5), b, k * 0.2, 1.9, 0.5, [0.2, 0, -k * 0.35]); rod([k * 0.13, 1.36, 0.98], [k * 0.19, 1.53, 1.02], 0.02, WHITE, 5); add(ball(0.03, 6), INK, k * 0.19, 1.64, 0.76); }
      for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.06, 0.18, 4), b, 0, 1.9 - i * 0.025, 0.25 - i * 0.18, [-0.4, 0, 0]);
    },
    // ---- Highland Isle ----
    postbox() {                                                   // a red pillar box miles from any house
      add(cyl(0.33, 0.33, 0.25, 14), INK, 0, 0.05, 0); add(cyl(0.28, 0.28, 1.35, 14), 0xc22f2a, 0, 0.8, 0); add(cyl(0.34, 0.34, 0.1, 14), 0xc22f2a, 0, 1.5, 0); add(cyl(0.2, 0.34, 0.12, 14), 0xc22f2a, 0, 1.61, 0); add(box(0.3, 0.05, 0.1), INK, 0, 1.33, 0.25); add(box(0.19, 0.24, 0.04), WHITE, 0, 1.08, 0.27); add(box(0.24, 0.5, 0.03), 0xa8261f, 0, 0.68, 0.275);
      for (let i = 0; i < 6; i++) add(lump(0.13), i % 2 ? STONE : MOSS, Math.sin(i) * 0.5, drop(Math.sin(i) * 0.5, Math.cos(i) * 0.5) + 0.04, Math.cos(i) * 0.5);
      add(ball(0.15, 8), WHITE, 0.02, 1.8, 0, [0, 0, 0], [0.8, 0.8, 1.4]); add(ball(0.08, 7), WHITE, 0.02, 1.95, 0.17); add(new THREE.ConeGeometry(0.03, 0.12, 5), 0xe0a02e, 0.02, 1.94, 0.29, [1.571, 0, 0]); add(box(0.24, 0.05, 0.28), 0x8d9499, 0.02, 1.85, -0.08);   // and a gull who thinks it is his
    },
    passing() {                                                   // PASSING PLACE: the white diamond on its striped pole, and a sheep who has parked there
      for (let i = 0; i < 6; i++) add(cyl(0.045, 0.045, 0.42, 7), i % 2 ? INK : WHITE, 0, 0.15 + i * 0.42, 0); add(box(0.72, 0.72, 0.04), INK, 0, 2.75, 0, [0, 0, 0.785]); add(box(0.65, 0.65, 0.05), WHITE, 0, 2.75, 0, [0, 0, 0.785]); add(box(0.5, 0.07, 0.06), INK, 0, 2.83, 0.005); add(box(0.4, 0.07, 0.06), INK, 0, 2.68, 0.005);
      const x = 1.2, z = 0.2, g = drop(x, z); add(lump(0.42), 0xe9e4d6, x, g + 0.62, z, [0.3, 0.4, 0], [0.9, 0.85, 1.35]); add(lump(0.36), 0xe9e4d6, x, g + 0.66, z - 0.32, [1, 0.2, 0]); for (const [u, v] of [[-0.18, 0.3], [0.18, 0.3], [-0.18, -0.35], [0.18, -0.35]]) add(cyl(0.045, 0.04, 0.42, 5), INK, x + u, g + 0.18, z + v);
      add(ball(0.16, 7), INK, x, g + 0.86, z + 0.62, [0.5, 0, 0], [0.8, 0.85, 1.3]); for (const k of [-1, 1]) { add(ball(0.07, 5), INK, x + k * 0.17, g + 0.93, z + 0.5, [0, 0, k], [1.3, 0.5, 0.7]); add(ball(0.022, 5), WHITE, x + k * 0.1, g + 0.92, z + 0.72); } add(box(0.16, 0.2, 0.28), 0x2f6fb0, x + 0.28, g + 0.75, z - 0.3, [0.2, 0, 0.3]);
    },
    casks() {                                                     // whisky casks stacked by the road, one with a tap
      const cask = (x, y, z, c) => { for (const k of [-1, 1]) add(cyl(k > 0 ? 0.36 : 0.44, k > 0 ? 0.44 : 0.36, 0.5, 14), c, x, y, z + k * 0.25, [1.571, 0, 0]); for (const k of [-0.42, -0.14, 0.14, 0.42]) { const r = 0.452 - Math.abs(k) * 0.16; add(cyl(r, r, 0.05, 14), IRON, x, y, z + k, [1.571, 0, 0]); } add(cyl(0.33, 0.33, 0.02, 14), pick([0xc22f2a, 0x2f4a78, 0xd9c08a]), x, y, z + 0.505, [1.571, 0, 0]); add(box(0.32, 0.06, 0.02), WHITE, x, y + 0.08, z + 0.52); add(box(0.22, 0.05, 0.02), WHITE, x, y - 0.06, z + 0.52); };
      for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) cask((i - (2 - r) / 2) * 0.92, 0.5 + r * 0.8, 0, i + r & 1 ? 0x7a5230 : 0x8a5f38); for (const z of [-0.4, 0.4]) add(box(3.0, 0.14, 0.14), OLD, 0, 0.02, z); for (const x of [-1.42, 1.42]) add(box(0.2, 0.3, 1.0), OLD, x, 0.2, 0);
      const g = drop(2.1, 0.4); add(cyl(0.36, 0.44, 0.45, 14), 0x8a5f38, 2.1, g + 0.66, 0.4); add(cyl(0.44, 0.36, 0.45, 14), 0x7a5230, 2.1, g + 0.22, 0.4); for (const y of [0.16, 0.7]) add(cyl(0.43, 0.43, 0.05, 14), IRON, 2.1, g + y, 0.4); for (const x of [-0.1, 0.12]) add(cyl(0.05, 0.04, 0.1, 8), 0xe0b050, 2.1 + x, g + 0.94, 0.4);
    },
    stag() {                                                      // a stag built of driftwood
      const pale = [0xb8aa96, 0xa39683, 0xcabfae, 0x8f8372], stick = (a, b, r) => rod(a, b, r, pick(pale), 5);
      for (const [x, z] of [[-0.24, 0.6], [0.24, 0.6], [-0.24, -0.6], [0.24, -0.6]]) { stick([x, drop(x, z), z], [x * 1.05, 0.75, z - 0.08], 0.05); stick([x * 1.05, 0.72, z - 0.08], [x * 0.8, 1.35, z], 0.075); }
      for (let i = 0; i < 16; i++) { const a = i * 0.393, r = 0.33; stick([Math.cos(a) * r * 0.75, 1.5 + Math.sin(a) * r * 0.85, -0.75 + dice() * 0.12], [Math.cos(a + 0.3) * r * 0.8, 1.55 + Math.sin(a + 0.3) * r, 0.7 + dice() * 0.12], 0.075); }
      for (let i = 0; i < 7; i++) { const a = i * 0.9; stick([Math.cos(a) * 0.17, 1.62 + Math.sin(a) * 0.17, 0.62], [Math.cos(a) * 0.09, 2.35 + Math.sin(a) * 0.08, 1.02], 0.065); } for (let i = 0; i < 5; i++) { const a = i * 1.26; stick([Math.cos(a) * 0.09, 2.42 + Math.sin(a) * 0.09, 0.95], [Math.cos(a) * 0.04, 2.24 + Math.sin(a) * 0.04, 1.42], 0.05); }
      for (const k of [-1, 1]) { const p = [[0.07, 2.5, 0.95], [0.3, 2.85, 0.72], [0.55, 3.25, 0.7], [0.62, 3.7, 0.88]].map(([x, y, z]) => [x * k, y, z]); for (let i = 0; i < 3; i++) stick(p[i], p[i + 1], 0.04 - i * 0.007); stick(p[0], [k * 0.2, 2.75, 1.25], 0.025); stick(p[1], [k * 0.4, 3.0, 1.12], 0.025); stick(p[2], [k * 0.85, 3.5, 0.72], 0.022); stick(p[2], [k * 0.45, 3.6, 0.5], 0.022); stick([k * 0.07, 2.45, 0.95], [k * 0.28, 2.5, 0.85], 0.04); }
      stick([0, 1.65, -0.72], [0, 1.4, -0.95], 0.06);
    },
    nessie() {                                                    // three humps, a neck and a tartan bonnet, coming up out of the heather
      const g = 0x4a6b5a, d = 0x3a5547; for (const [z, r] of [[-0.15, 0.85], [-1.75, 0.68], [-3.0, 0.45]]) { add(new THREE.TorusGeometry(r, r * 0.36, 8, 14, 3.1416), g, 0, drop(0, z) - 0.05, z, [0, 1.571, 0]); for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.53; add(new THREE.ConeGeometry(0.11, 0.26, 4), d, 0, drop(0, z) - 0.05 + Math.sin(a) * r * 1.42, z + Math.cos(a) * r * 1.42, [1.571 - a, 0, 0]); } }
      const y = drop(0, 1.6); let p = [0, y - 0.1, 1.45]; for (const q of [[0, y + 0.7, 1.75], [0, y + 1.5, 1.8], [0, y + 2.2, 1.65], [0, y + 2.75, 1.75]]) { rod(p, q, 0.31 - (q[1] - y) * 0.035, g, 9); add(ball(0.31 - (q[1] - y) * 0.035, 8), g, ...q); p = q; }
      add(ball(0.3, 9), g, 0, y + 2.85, 2.0, [0.15, 0, 0], [0.85, 0.75, 1.5]); for (const k of [-1, 1]) { add(ball(0.08, 7), WHITE, k * 0.17, y + 3.03, 2.08); add(ball(0.04, 6), INK, k * 0.2, y + 3.04, 2.14); add(ball(0.025, 5), INK, k * 0.07, y + 2.9, 2.43); }
      add(cyl(0.36, 0.3, 0.12, 12), 0x9a2f2a, 0, y + 3.12, 1.82, [-0.15, 0, 0.1]); add(cyl(0.31, 0.31, 0.06, 12), 0x2f4a3a, 0, y + 3.05, 1.83, [-0.15, 0, 0.1]); add(ball(0.09, 7), 0xe0a02e, 0.02, y + 3.23, 1.8);
    },
    caber() {                                                     // the games field's corner: a caber propped on its rest, two stones, and a hammer
      rod([-2.6, drop(-2.6, 0) + 0.16, 0], [2.4, 1.25, 0], 0.15, HONEY, 9); for (const k of [-1, 1]) rod([1.7, drop(1.7, k * 0.5), k * 0.5], [1.9, 1.35, -k * 0.16], 0.06, OLD); for (const [x, z, r] of [[-0.8, 0.95, 0.24], [-0.2, 1.05, 0.32], [0.6, 1.0, 0.42]]) add(lump(r), STONE, x, drop(x, z) + r * 0.7, z, [r, r * 7, 0]);
      const g = drop(2.7, 0.8); add(cyl(0.05, 0.05, 3.6, 7), WHITE, 2.7, g + 1.7, 0.8); add(box(0.95, 0.6, 0.03), 0x2f5f9f, 3.2, g + 3.1, 0.8); for (const r of [0.56, -0.56]) add(box(1.08, 0.1, 0.04), WHITE, 3.2, g + 3.1, 0.8, [0, 0, r]);
      rod([-1.7, drop(-1.7, 1) + 0.12, 1.0], [-2.6, drop(-2.6, 1.2) + 0.06, 1.2], 0.025, HONEY, 5); add(ball(0.14, 8), IRON, -1.65, drop(-1.7, 1) + 0.13, 1.0);
    },
    // ---- Wrenchberg: its depots ----
    kegs() {                                                      // kegs stacked on a loading dock, a tap in the end one, and a hand truck
      add(box(4.2, 0.35, 2.0), WOOD, 0, 0.15, -0.2); for (const x of [-2.0, 0, 2.0]) add(box(0.14, 0.7, 2.0), OLD, x, 0.0, -0.2);
      const keg = (x, y, z) => { add(cyl(0.27, 0.27, 0.62, 10), 0xa9b0b2, x, y + 0.31, z); for (const h of [0.06, 0.56]) add(cyl(0.3, 0.3, 0.07, 10), 0x6d7679, x, y + h, z); add(cyl(0.05, 0.05, 0.05, 6), 0xc79a4a, x, y + 0.64, z); };
      for (let i = 0; i < 5; i++) keg(-1.7 + i * 0.62, 0.33, -0.75); for (let i = 0; i < 4; i++) keg(-1.39 + i * 0.62, 0.95, -0.75); for (let i = 0; i < 3; i++) keg(-1.08 + i * 0.62, 1.57, -0.75);
      keg(1.55, 0.33, 0.1); add(cyl(0.05, 0.05, 0.4, 6), IRON, 1.55, 1.12, 0.1); add(box(0.06, 0.26, 0.06), 0xb8452e, 1.55, 1.42, 0.14, [0.3, 0, 0]); add(cyl(0.03, 0.03, 0.2, 5), 0xc79a4a, 1.55, 1.2, 0.24, [1.57, 0, 0]);
      for (const k of [-0.18, 0.18]) rod([-1.9 + k, 0.4, 0.75], [-1.9 + k, 1.6, 0.45], 0.03, 0xb8452e); add(box(0.5, 0.04, 0.3), 0xb8452e, -1.9, 0.38, 0.9); for (const k of [-0.27, 0.27]) add(cyl(0.13, 0.13, 0.06, 9), INK, -1.9 + k, 0.46, 0.68, [0, 0, 1.57]);
      for (const x of [-2.0, 2.0]) add(box(0.1, 2.9, 0.1), WOOD, x, 1.6, -1.15); add(box(4.3, 0.5, 0.08), 0x2f5d62, 0, 2.85, -1.13); add(box(3.2, 0.12, 0.1), WHITE, 0, 2.85, -1.1);
    },
    canoes() {                                                    // a rack of canoes, bottoms up, and the paddles
      const hull = (y, z, c) => { const g = new THREE.CylinderGeometry(0.4, 0.4, 4.4, 9, 6, false, -Math.PI / 2, Math.PI), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.sqrt(Math.max(0, 1 - (p.getY(i) / 2.25) ** 2)); p.setX(i, p.getX(i) * (0.12 + 0.88 * k)); p.setZ(i, p.getZ(i) * (0.35 + 0.65 * k)); } g.rotateZ(Math.PI / 2); g.computeVertexNormals(); add(g, c, 0, y, z); };
      for (const x of [-1.5, 1.5]) { for (const z of [-0.75, 0.55]) add(box(0.12, 2.5, 0.12), WOOD, x, 1.2, z); for (const y of [0.55, 1.35, 2.15]) add(box(0.1, 0.1, 1.5), OLD, x, y, -0.1); }
      hull(0.62, -0.1, 0xb8452e); hull(1.42, -0.1, 0x2f6b4a); hull(2.22, -0.1, 0xe0a93a);
      for (let i = 0; i < 4; i++) { const x = 2.05 + i * 0.22; rod([x, 0.35, 0.5], [x, 1.5, 0.2], 0.022, HONEY); add(box(0.15, 0.5, 0.03), HONEY, x, 0.3, 0.52, [-0.25, 0, 0]); } add(box(1.0, 0.08, 0.1), WOOD, 2.35, 1.3, 0.2); for (const x of [1.9, 2.8]) add(box(0.09, 1.35, 0.09), WOOD, x, 0.65, 0.14);
    },
    liftchairs() {                                                // spare chairs for the lifts: one stood in a frame to sit on, the rest in a heap
      const chair = (x, y, z, turn, c) => { const at = (px, py, pz) => [x + px * Math.cos(turn) + pz * Math.sin(turn), y + py, z - px * Math.sin(turn) + pz * Math.cos(turn)];
        for (const h of [0.46, 0.46]) add(box(1.5, 0.05, 0.42), HONEY, ...at(0, h, 0), [0, turn, 0]); for (const h of [0.7, 0.95]) add(box(1.5, 0.16, 0.05), HONEY, ...at(0, h, -0.24), [0, turn, 0]);
        for (const k of [-0.76, 0.76]) { rod(at(k, 0.44, 0.22), at(k, 0.44, -0.24), 0.03, c); rod(at(k, 0.44, -0.24), at(k, 1.15, -0.3), 0.03, c); rod(at(k, 0.72, -0.26), at(k, 0.72, 0.2), 0.025, c); } rod(at(-0.76, 1.15, -0.3), at(0.76, 1.15, -0.3), 0.03, c); };
      chair(0, 0, 0, 0, 0xb8452e); rod([0, 1.15, -0.3], [0, 2.6, -0.34], 0.04, 0xb8452e); for (const x of [-1.15, 1.15]) { rod([x, 0, -0.75], [x, 2.65, -0.34], 0.05, IRON); rod([x, 0, 0.1], [x, 2.65, -0.34], 0.05, IRON); } rod([-1.25, 2.65, -0.34], [1.25, 2.65, -0.34], 0.05, IRON);
      chair(2.35, 0, -0.35, -0.5, 0x2f5d62); chair(2.3, 0.62, -0.45, -0.35, 0x5d6f72); chair(2.45, 1.24, -0.4, -0.6, 0xc79a4a); chair(-2.3, 0, -0.3, 0.4, 0x2f5d62); chair(-2.25, 0.62, -0.4, 0.55, 0xb8452e);
    },
    tramshed() {                                                  // an old tram stop's shed with half a tram still in it, and a shelf of little depots
      const y = 0.05; add(box(5.2, 0.12, 3.4), 0xa7a39a, 0, y, -0.4);
      for (const x of [-2.5, 2.5]) { add(box(0.12, 2.9, 3.2), 0x8a4f33, x, 1.5, -0.4); } add(box(5.0, 2.9, 0.12), 0x8a4f33, 0, 1.5, -1.95);
      for (const k of [-1, 1]) add(box(2.85, 0.1, 3.7), 0x4a5054, k * 1.33, 3.3, -0.4, [0, 0, -k * 0.32]); add(box(3.4, 0.42, 0.1), WHITE, 0, 2.85, 1.25); add(box(2.6, 0.1, 0.12), INK, 0, 2.85, 1.27);
      add(box(1.9, 1.75, 2.4), 0xb8452e, -1.2, 1.25, -0.65); add(box(1.94, 0.62, 2.42), 0xf3ead6, -1.2, 1.62, -0.64); for (const x of [-1.72, -1.2, -0.68]) add(box(0.4, 0.5, 0.05), 0x2c3a40, x, 1.62, 0.58); add(cyl(0.13, 0.13, 0.08, 10), 0xffe9a8, -1.2, 0.95, 0.58, [1.57, 0, 0]); add(box(1.0, 0.24, 0.06), INK, -1.2, 2.03, 0.58); add(box(2.0, 0.12, 2.5), 0x4a5054, -1.2, 2.18, -0.65);
      for (const h of [0.8, 1.35, 1.9]) { add(box(2.0, 0.06, 0.45), HONEY, 1.35, h, -1.6); for (let i = 0; i < 4; i++) { const c = pick([0x2f5d62, 0xb8452e, 0xe0a93a, 0x6b8a5a]), x = 0.62 + i * 0.48; add(box(0.32, 0.2, 0.24), c, x, h + 0.13, -1.58); add(cyl(0.02, 0.24, 0.13, 4), 0x4a5054, x, h + 0.29, -1.58, [0, 0.785, 0]); } }
      add(cyl(0.06, 0.07, 1.4, 8), 0xe07a2e, 1.6, 0.75, 0.6); add(box(0.5, 0.1, 0.12), IRON, 1.6, 1.42, 0.6); for (let i = 0; i < 3; i++) add(box(0.05, 0.3, 0.05), IRON, 1.42 + i * 0.18, 1.2, 0.68);
    },
  };
};
