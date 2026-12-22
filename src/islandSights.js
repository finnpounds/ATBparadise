// The sights that fill the story islands' empty stretches (islandfills.js), a few kinds for each island's own country. Looks only.
// sightMesh.js hands over its tools (`add` a piece, `box`, `cyl`, `lump`, `drop` the ground, `dice`) and adds these to its kinds.
import * as THREE from 'three';

const WOOD = 0x6b4a2f, OLD = 0x4a3b2c, INK = 0x26221f, STONE = 0x8d8d86, WHITE = 0xf1eee6, RUST = 0x6e3b26, IRON = 0x2f3136, RED = 0xb8392e, MOSS = 0x6f7f5c,
  BARK = 0x7a4a34, CUT = 0xc98a5a, HONEY = 0xb07a45;

// What a stall has out, by its number: [walls, roof, sign, the wares' colours].
const STALLS = [
  [0x5f6f4a, 0x4a3b2c, 0x4b3a86, [0x4b3a86, 0x5a2f6b, 0xd9a860]],           // 0 huckleberry pies
  [0x3d6f8a, 0x8a9096, 0xe07a4a, [0xe07a4a, 0xc9603a, 0xd98a5a]],           // 1 smoked salmon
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
  };
};
