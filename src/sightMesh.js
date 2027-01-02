// Sights (world.SIGHTS; a made-up map's places.sights): landmarks to come across, each drawn as one mesh of flat-shaded
// boxes, cylinders and lumps with its colours in the vertices, so a sight is one draw call and every sight shares one
// material. Looks only: nothing here is solid to a bike. `ground(x, z)` is the land's height; a sight sits on the ground at its
// middle, and a gate's posts each stand on the ground where they are. A lookout tower is climbed on foot: its stairs, rails and top
// are drawn from the same floors and rails you walk on (towers.js; `towers` is world.TOWERS).
import * as THREE from 'three';
import { islandKinds } from './islandSights.js';
import { RAIL_TALL } from './towers.js';
import { BUILDINGS } from './world.js';

const RED = 0xc8372d, INK = 0x26221f, STONE = 0x8d8d86, MOSS = 0x6f7f5c, SAND = 0xc46a3c, SAND2 = 0xa9532e, WOOD = 0x6b4a2f, OLD = 0x4a3b2c,
  WHITE = 0xf1eee6, BRONZE = 0x5c7a66, GRANITE = 0x9a958c, COPPER = 0x4f8f7a, WATER = 0x5aa6c8, GLASS = 0xffe9a0, RUST = 0x2b2b2e;

// Big enough to spot from a hilltop and ride to: drawn as far as the land is (farland.js), not only near by.
const FAR = new Set(['mill', 'balloon', 'bigwheel', 'dome', 'sungate', 'lighthouse', 'windpump', 'firetower', 'stonetower', 'walltower', 'skijump', 'wreck', 'seastack', 'broch', 'balanced', 'dino', 'saucer', 'redscreen', 'watertower']);

export function buildSights(SIGHTS, ground, towers = []) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  return SIGHTS.map(s => {
    let pos = [], nor = [], col = [], still = null, hub = null; const y0 = ground(s.x, s.z), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    const ca = Math.cos(s.a), sa = Math.sin(s.a);
    // A piece: its geometry, colour, place (x across, y up, z along the sight's facing), turn and stretch.
    const add = (geo, color, x, y, z, rot = [0, 0, 0], scale = [1, 1, 1]) => {
      const g = geo.index ? geo.toNonIndexed() : geo;
      g.applyMatrix4(m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)));
      g.computeVertexNormals();
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
      c.setHex(color);
      for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
    };
    // From here on the pieces turn about (x, y, z), the wind behind them: activities.js turns `userData.sails`.
    const turning = (x, y, z) => { still = [pos, nor, col]; hub = [x, y, z]; pos = []; nor = []; col = []; };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r0, r1, h, n = 8) => new THREE.CylinderGeometry(r0, r1, h, n), lump = r => new THREE.DodecahedronGeometry(r, 0);
    // The ground at a spot given in the sight's own x (across) and z (along), relative to its middle.
    const big = s.size || 1, drop = (x, z) => (ground(s.x + (x * ca + z * sa) * big, s.z + (z * ca - x * sa) * big) - y0) / big;   // `size`: how many times over it is drawn
    const dice = (() => { let t = Math.round(s.x * 7 + s.z * 13) | 0; return () => { t = Math.imul(t ^ t >>> 15, t | 1) + 0x6D2B79F5 | 0; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();

    const torii = (gx, gz, turn, w) => {   // at a spot and turn in the sight's frame
      const at = (x, y, z) => [gx + x * Math.cos(turn) + z * Math.sin(turn), y, gz - x * Math.sin(turn) + z * Math.cos(turn)];
      const feet = [-1, 1].map(sx => { const [x, , z] = at(sx * w / 2, 0, 0); return [x, z, drop(x, z)]; });
      const top = Math.max(feet[0][2], feet[1][2], drop(gx, gz)) + 3.4;                                  // level across, whatever the slope
      for (const [x, z, g] of feet) {
        add(cyl(0.11, 0.14, top - g + 0.3), RED, x, (top + g - 0.3) / 2, z);
        add(cyl(0.2, 0.22, 0.3), INK, x, g + 0.15, z);
      }
      add(box(w + 0.7, 0.16, 0.14), RED, ...at(0, top - 0.75, 0), [0, turn, 0]);
      add(box(w + 1.3, 0.2, 0.26), RED, ...at(0, top, 0), [0, turn, 0]);
      add(box(w + 1.6, 0.1, 0.36), INK, ...at(0, top + 0.15, 0), [0, turn, 0]);
    };
    // A tower's stairs: a tread every 20 cm or so on stringers, posts and two bars wherever there is a rail. `P` puts a piece down in the
    // tower's own frame (which way round it stands was settled on the ground), turned `t` more and tipped by `tip`.
    const tower = towers.find(t => t.sight === s), T = tower?.T, turn = tower ? tower.a - s.a : 0;
    const P = (geo, color, x, y, z, t = 0, tip = 0) => add(geo, color, x * Math.cos(turn) + z * Math.sin(turn), y, z * Math.cos(turn) - x * Math.sin(turn), [tip, turn + t, 0, 'YXZ']);
    const under = (x, z) => drop(x * Math.cos(turn) + z * Math.sin(turn), z * Math.cos(turn) - x * Math.sin(turn));   // the ground there
    const bar = ([ax, az, ay], [bx, bz, by], up, thick, color) => { const run = Math.hypot(bx - ax, bz - az); P(box(thick, thick, Math.hypot(run, by - ay) + thick), color, (ax + bx) / 2, (ay + by) / 2 + up, (az + bz) / 2, Math.atan2(bx - ax, bz - az), -Math.atan2(by - ay, run)); };
    const rail = (a, b, color) => {
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.3)), at = t => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
      for (let i = 0; i <= n; i++) { const [x, z, y] = at(i / n); P(box(0.05, RAIL_TALL, 0.05), color, x, y + RAIL_TALL / 2, z); }
      bar(a, b, RAIL_TALL, 0.06, color);
      bar(a, b, RAIL_TALL * 0.52, 0.035, color);
    };
    const flights = (steel, wood) => {
      for (const f of T.floors) {
        const [x, z] = [(f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2], t = f.k * Math.PI / 2, wide = f.x1 - f.x0, run = f.z1 - f.z0, spin = (px, pz) => [px * Math.cos(t) + pz * Math.sin(t), pz * Math.cos(t) - px * Math.sin(t)];
        if (f.y0 === f.y1) { const [px, pz] = spin(x, z); P(box(wide, 0.1, run), wood, px, f.y0 - 0.05, pz, t); continue; }
        const n = Math.round((f.y1 - f.y0) / 0.21);
        for (let i = 0; i < n; i++) { const [px, pz] = spin(x, f.z1 - run * (i + 0.5) / n); P(box(wide - 0.06, 0.05, run / n + 0.05), wood, px, f.y0 + (f.y1 - f.y0) * (i + 0.5) / n, pz, t); }
        for (const e of [f.x0 + 0.03, f.x1 - 0.03]) { const a = spin(e, f.z1), b = spin(e, f.z0); bar([...a, f.y0], [...b, f.y1], -0.12, 0.09, steel); }
      }
      for (const r of T.rails) if (!r.unseen) rail(r.a, r.b, steel);
    };
    const kinds = {
      torii() {
        torii(0, 0, 0, s.w);
        for (const [x, z, a] of s.more || []) { const dx = x - s.x, dz = z - s.z; torii(dx * ca - dz * sa, dx * sa + dz * ca, a - s.a, s.w); }
      },
      arch() {
        const w = s.w + 1.4, b = s.big || 1;                      // big: a taller, heavier arch (the ones over the half pipes)
        for (const sx of [-1, 1]) { const x = sx * (w / 2 + 0.9 * b), g = drop(x, 0); add(lump(1.25 * b), sx > 0 ? SAND : SAND2, x, g + 1.9 * b, 0, [0.2 * sx, 0.6, 0], [1, 2.3, 1.15]); }
        add(lump(1.3 * b), SAND, 0, Math.max(drop(-w / 2, 0), drop(w / 2, 0)) + 4.9 * b, 0, [0.1, 0.3, 0.05], [(w + 4.6 * b) / (2.6 * b), 0.62, 0.9]);
        add(lump(0.7), SAND2, -w / 2 - 1.7, drop(-w / 2 - 1.7, 0.8) + 0.3, 0.8, [0.4, 0.2, 0]);
      },
      hoodoo() {
        const n = s.n.includes('Teetering') ? 1 : 3 + Math.floor(dice() * 3);
        for (let i = 0; i < n; i++) {
          const a = i / n * 6.283 + dice(), r = n === 1 ? 0 : 1.3 + dice() * 1.4, x = Math.cos(a) * r, z = Math.sin(a) * r, g = drop(x, z), h = n === 1 ? 2.2 : 2.6 + dice() * 3.2, fat = n === 1 ? 0.32 : 0.42 + dice() * 0.3;
          add(cyl(fat * 0.75, fat * 1.25, h + 0.5, 7), i % 2 ? SAND : SAND2, x, g + h / 2 - 0.25, z, [0, dice() * 3, (dice() - 0.5) * 0.08]);
          add(lump(n === 1 ? 1.5 : fat * 1.7), 0x8f4a2c, x, g + h + (n === 1 ? 1.05 : fat * 0.9), z, [dice(), dice(), 0], [1, n === 1 ? 0.8 : 0.6, 1]);
        }
      },
      cairn() {
        let y = 0;
        for (const [r, i] of [[0.55, 0], [0.46, 1], [0.38, 2], [0.3, 3], [0.22, 4], [0.14, 5]]) { add(lump(r), i % 2 ? STONE : 0x7b7b75, (dice() - 0.5) * 0.08, y + r * 0.45, (dice() - 0.5) * 0.08, [dice() * 3, dice() * 3, 0], [1, 0.55, 1]); y += r * 0.8; }
        if (s.n.includes('Bald Knob')) add(new THREE.SphereGeometry(0.07, 6, 4), 0xc9a43a, 0.25, 0.5, 0.2);   // the bell
      },
      cross() {
        add(box(0.2, 3.8, 0.2), WOOD, 0, 1.9, 0);
        add(box(1.7, 0.2, 0.2), WOOD, 0, 3.0, 0);
        add(box(0.24, 0.3, 0.14), 0x9aa0a6, 0, 1.3, 0.17);                                                 // the summit book's tin box
        for (let i = 0; i < 5; i++) { const a = i * 1.3; add(lump(0.32 + dice() * 0.15), STONE, Math.cos(a) * 0.45, 0.15, Math.sin(a) * 0.45, [dice() * 3, dice() * 3, 0], [1, 0.7, 1]); }
      },
      bench() {
        add(box(1.7, 0.07, 0.42), WOOD, 0, 0.46, 0); add(box(1.7, 0.36, 0.06), WOOD, 0, 0.8, -0.22, [-0.15, 0, 0]);
        for (const x of [-0.7, 0.7]) { add(box(0.08, 0.46, 0.4), INK, x, 0.23, 0); add(box(0.08, 0.5, 0.06), INK, x, 0.7, -0.21, [-0.15, 0, 0]); }
      },
      lantern() {
        const ship = s.n.includes('Rum');
        if (ship) { add(cyl(0.05, 0.06, 1.9), OLD, 0, 0.95, 0); add(box(0.4, 0.05, 0.05), OLD, 0.18, 1.85, 0); add(cyl(0.1, 0.12, 0.26, 6), 0xc9a43a, 0.34, 1.62, 0); add(cyl(0.07, 0.07, 0.16, 6), GLASS, 0.34, 1.62, 0, [0, 0, 0], [1.25, 1, 1.25]); return; }
        add(cyl(0.3, 0.36, 0.16, 6), STONE, 0, 0.08, 0); add(cyl(0.1, 0.13, 0.9, 6), STONE, 0, 0.6, 0); add(cyl(0.3, 0.14, 0.14, 6), STONE, 0, 1.1, 0);
        add(box(0.34, 0.3, 0.34), s.n.includes('Lily') ? MOSS : STONE, 0, 1.32, 0); add(box(0.18, 0.18, 0.36), GLASS, 0, 1.32, 0);
        add(cyl(0.02, 0.46, 0.26, 6), s.n.includes('Lily') ? MOSS : 0x77776f, 0, 1.6, 0); add(lump(0.07), STONE, 0, 1.76, 0);
        if (s.n.includes('Alm')) add(box(0.5, 0.05, 0.5), WOOD, 0, 1.78, 0, [0, 0.78, 0]);
      },
      shrine() {
        add(box(1.9, 0.4, 1.4), STONE, 0, 0.2, 0); add(box(1.1, 0.9, 0.8), RED, 0, 0.85, 0); add(box(0.4, 0.6, 0.05), INK, 0, 0.75, 0.4);
        add(cyl(0.02, 1.05, 0.55, 4), INK, 0, 1.57, 0, [0, Math.PI / 4, 0], [1, 1, 0.8]);
        for (const x of [-0.72, 0.72]) { add(box(0.2, 0.3, 0.3), WHITE, x, 0.55, 0.45); add(box(0.16, 0.16, 0.18), WHITE, x, 0.76, 0.52); add(cyl(0, 0.04, 0.1, 4), WHITE, x - 0.05, 0.88, 0.5); add(cyl(0, 0.04, 0.1, 4), WHITE, x + 0.05, 0.88, 0.5); add(box(0.3, 0.1, 0.4), STONE, x, 0.45, 0.45); }
      },
      statue() {
        add(box(1.5, 1.3, 1.5), GRANITE, 0, 0.65, 0); add(box(1.8, 0.14, 1.8), GRANITE, 0, 0.07, 0);
        add(new THREE.TorusGeometry(0.72, 0.035, 5, 20), BRONZE, 0, 2.05, 0.1, [0, Math.PI / 2, 0]);
        for (let i = 0; i < 8; i++) add(box(0.015, 1.42, 0.015), BRONZE, 0, 2.05, 0.1, [i * Math.PI / 8, 0, 0]);
        add(new THREE.TorusGeometry(0.2, 0.03, 5, 12), BRONZE, 0, 1.52, -0.75, [0, Math.PI / 2, 0]);
        add(box(0.04, 0.04, 1.1), BRONZE, 0, 2.3, -0.38, [-0.85, 0, 0]); add(box(0.5, 0.03, 0.03), BRONZE, 0, 2.95, 0.25);
        add(box(0.3, 0.55, 0.2), BRONZE, 0, 3.15, -0.12, [0.25, 0, 0]); add(new THREE.SphereGeometry(0.13, 6, 5), BRONZE, 0, 3.55, -0.02); add(cyl(0.1, 0.14, 0.16, 8), BRONZE, 0, 3.7, -0.02);
        for (const x of [-0.1, 0.1]) add(box(0.08, 0.6, 0.08), BRONZE, x, 2.7, 0.05, [0.3, 0, 0]);
        add(cyl(0.03, 0.03, 0.01, 6), 0xc9a43a, 0.5, 1.31, 0.5);                                              // the bottle cap
      },
      fountain() {
        add(cyl(2.3, 2.4, 0.55, 12), GRANITE, 0, 0.27, 0); add(cyl(2.05, 2.05, 0.06, 12), WATER, 0, 0.53, 0);
        add(cyl(0.16, 0.22, 2.6, 8), COPPER, 0, 1.3, 0);
        for (const [r, y] of [[1.15, 1.1], [0.75, 1.8], [0.42, 2.45]]) { add(cyl(r, r * 0.35, 0.22, 10), COPPER, 0, y, 0); add(cyl(r * 0.9, r * 0.9, 0.03, 10), WATER, 0, y + 0.11, 0); }
        add(lump(0.14), COPPER, 0, 2.7, 0);
      },
      lighthouse() {
        add(cyl(1.5, 2.3, 11, 12), WHITE, 0, 5.5, 0); add(cyl(1.82, 1.98, 2.2, 12), RED, 0, 6.2, 0);
        add(cyl(2.0, 2.0, 0.16, 12), INK, 0, 11.05, 0); add(cyl(1.05, 1.05, 1.7, 8), GLASS, 0, 11.95, 0); add(cyl(0.02, 1.35, 1.1, 8), RED, 0, 13.3, 0);
        for (let i = 0; i < 8; i++) add(box(0.05, 0.7, 0.05), INK, Math.cos(i * 0.785) * 1.9, 11.45, Math.sin(i * 0.785) * 1.9);
        add(box(0.8, 1.7, 0.2), 0x3b5d7a, 0, 0.85, 2.22); add(box(0.5, 0.6, 0.12), INK, 0, 4.2, 2.0); add(box(0.5, 0.6, 0.12), INK, 0, 8.6, 1.72);
        add(cyl(2.7, 2.9, 0.5, 12), GRANITE, 0, 0.1, 0);
      },
      wreck() {
        add(box(0.3, 0.3, 10), OLD, 0, 0.25, 0, [0.03, 0, 0.1]);
        for (let i = -4; i <= 4; i++) { const wide = 1.9 * (1 - (i / 5.5) ** 2), h = 1.5 + 0.5 * (i > 2 ? i - 2 : 0); if (i === -2) continue;
          for (const sx of [-1, 1]) { add(box(0.14, h, 0.16), i % 3 ? OLD : WOOD, sx * wide * 0.55, h * 0.42, i * 1.1, [0, 0, -sx * 0.55]); add(box(0.14, h * 0.7, 0.16), OLD, sx * wide * 1.02, h * 1.0, i * 1.1, [0, 0, -sx * 0.12]); } }
        add(box(0.24, 3, 0.3), OLD, 0, 1.4, 5.3, [-0.5, 0, 0.1]);
        for (const sx of [-1, 1]) add(box(0.06, 0.4, 5.5), WOOD, sx * 1.85, 1.75, 0.6, [0, sx * 0.06, sx * 0.08]);
      },
      beachbar() {
        const STRAW = 0xc9a35a, BAR = 0x8a5a34;
        for (const [x, z] of [[-1.5, -1.1], [1.5, -1.1], [-1.5, 1.1], [1.5, 1.1]]) add(cyl(0.07, 0.08, 2.5, 6), OLD, x, 1.25, z);
        add(cyl(0.3, 2.9, 1.3, 4), STRAW, 0, 3.05, 0, [0, Math.PI / 4, 0], [1, 1, 0.8]); add(cyl(2.9, 3.0, 0.12, 4), 0xb08a45, 0, 2.42, 0, [0, Math.PI / 4, 0], [1, 1, 0.8]);
        add(box(3.0, 1.05, 0.35), BAR, 0, 0.52, 1.1); add(box(3.3, 0.07, 0.6), WOOD, 0, 1.08, 1.15);
        for (const sx of [-1, 1]) { add(box(0.35, 1.05, 2.2), BAR, sx * 1.5, 0.52, 0); add(box(0.55, 0.07, 2.4), WOOD, sx * 1.55, 1.08, 0); }
        add(box(2.6, 0.06, 0.3), WOOD, 0, 1.5, -1.05); add(box(2.6, 1.9, 0.06), BAR, 0, 0.95, -1.22);
        [0xd8452f, 0x2f7d4f, 0xe2b93b, 0x3f6fb5, 0xf2efe6, 0x8a3b2c, 0x2f7d4f].forEach((c, i) => add(cyl(0.045, 0.05, 0.28, 6), c, -1.05 + i * 0.35, 1.67, -1.05));
        for (const x of [-1.0, -0.33, 0.33, 1.0]) { add(cyl(0.2, 0.2, 0.06, 8), WOOD, x, 0.78, 1.95); add(cyl(0.035, 0.05, 0.78, 5), INK, x, 0.39, 1.95); }
        for (const [x, c, t] of [[2.6, 0xf2a65a, 0.1], [3.15, 0x5fb3a6, -0.12]]) add(cyl(0.3, 0.3, 2.3, 10), c, x, 1.12 + drop(x, -0.4), -0.4, [0.12, 0, t], [1, 1, 0.14]);
        add(new THREE.TorusGeometry(0.33, 0.025, 5, 14), INK, -1.55, 2.0, 1.2, [0, Math.PI / 2, 0]);        // a wheel hung on the corner post
        for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.05, 5, 4), [GLASS, 0xf2a65a, 0xe98a8a][i % 3], -1.5 + i * 0.5, 2.3 - 0.12 * Math.sin(i / 6 * Math.PI), 1.14);   // a string of lights
      },
      // Map pass two (Finn, 2026-12-21: "variety should be kind of key"): eleven more kinds for the emptier stretches.
      hives() {                                                    // painted bee hives on a plank stand
        const n = 3 + Math.floor(dice() * 4), PAINT = [0xf1eee6, 0x8fb7d9, 0xe8c85a, 0x9fc59a, 0xd98a7a];
        add(box(n * 0.62 + 0.2, 0.08, 0.6), WOOD, 0, 0.36, 0);
        for (const x of [-n * 0.31, n * 0.31]) add(box(0.1, 0.36, 0.55), OLD, x, 0.18 + drop(x, 0) / 2, 0);
        for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.62, c = PAINT[Math.floor(dice() * PAINT.length)], h = dice() < 0.4 ? 0.75 : 0.5;
          add(box(0.48, h, 0.5), c, x, 0.4 + h / 2, 0); add(box(0.56, 0.06, 0.58), 0x9aa0a6, x, 0.43 + h, 0); add(box(0.2, 0.03, 0.03), INK, x, 0.44, 0.26); }
      },
      skull() {                                                    // a horned skull on a post, or on a rock
        const ram = s.n.includes('Ram'), y = ram ? 0.75 : 1.55, BONE = 0xe6dfcc;
        if (ram) add(lump(0.6), SAND2, 0, 0.3, 0, [1, 2, 0], [1.2, 0.9, 1]); else add(cyl(0.07, 0.09, 1.7, 6), OLD, 0, 0.85, 0, [0, 0, 0.05]);
        add(box(0.24, 0.2, 0.3), BONE, 0, y, 0.1); add(box(0.14, 0.14, 0.3), BONE, 0, y - 0.1, 0.36, [0.3, 0, 0]);
        for (const sx of [-1, 1]) { add(box(0.05, 0.06, 0.05), INK, sx * 0.07, y + 0.02, 0.26);
          if (ram) add(new THREE.TorusGeometry(0.2, 0.06, 5, 10, 4.4), 0xb9a98a, sx * 0.22, y, 0, [0, sx * Math.PI / 2, 1.2]);
          else { add(cyl(0.035, 0.05, 0.6, 5), BONE, sx * 0.4, y + 0.1, 0.05, [0, 0, sx * 1.35]); add(cyl(0.01, 0.035, 0.3, 5), BONE, sx * 0.76, y + 0.27, 0.05, [0, 0, sx * 0.6]); } }
        if (!ram) add(box(0.05, 0.14, 0.1), 0x9aa0a6, 0.62, y + 0.08, 0.05);   // the derailleur hung from a horn
      },
      signpost() {                                                 // a post with pointing boards
        const arms = s.n.includes('Five') ? 5 : s.n.includes("Land's") ? 4 : 1, YELLOW = 0xe9c53a;
        add(cyl(0.06, 0.08, 2.5, 6), WOOD, 0, 1.25, 0); add(cyl(0.0, 0.09, 0.14, 6), OLD, 0, 2.57, 0);
        for (let i = 0; i < arms; i++) { const t = arms === 4 ? (i - 1.5) * 0.35 : i * 1.27 + 0.3, y = 2.3 - i * 0.2;
          add(box(0.95, 0.16, 0.04), arms === 1 ? WHITE : i % 2 ? YELLOW : WHITE, 0.45 * Math.cos(t), y, -0.45 * Math.sin(t), [0, t, 0]);
          add(box(0.1, 0.1, 0.045), INK, 0.9 * Math.cos(t), y, -0.9 * Math.sin(t), [0, t, 0.785]); }
        if (s.n.includes('Kehre')) add(box(0.5, 0.5, 0.05), 0x2f5fa8, 0, 1.55, 0.07);   // the hairpin's number plate
      },
      // Fells Island (2026-12-21): a steel fire tower, a round stone tower, a dam's gatehouse and the Fells' numbered trail posts.
      firetower() {                                                // four steel legs, the stairs going up round the inside of them, and at the top a railed deck under a red roof
        const STEEL = 0x8a9096, top = T.top, w = T.w, BOARD = 0x7a5538;
        const leg = y => w + 0.1 + 0.32 * (1 - y / top);           // how far out the legs are at y: a little splayed
        for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const g = under(sx * leg(0), sz * leg(0)) - 0.2, at = y => [sx * leg(y), sz * leg(y), y];
          bar(at(g), at(top), 0, 0.15, STEEL);
          P(box(0.5, 0.3, 0.5), GRANITE, sx * leg(g), g + 0.2, sz * leg(g));
          P(box(0.12, T.roof, 0.12), BOARD, sx * (w - 0.06), top + T.roof / 2, sz * (w - 0.06));
        }
        const ring = top / 6;
        for (let f = 1; f <= 6; f++) for (let k = 0; k < 4; k++) {   // each storey's girts, and a cross brace on two faces
          const y = f * ring - 0.12, q = leg(y), c = Math.cos(k * Math.PI / 2), n = Math.sin(k * Math.PI / 2), at = (x, z, h) => [x * c + z * n, z * c - x * n, h];
          bar(at(q, q, y), at(q, -q, y), 0, 0.08, STEEL);
          if (f > 1 || k > 1) { const p = leg(y - ring); bar(at(p, p, y - ring), at(q, -q, y), 0, 0.045, STEEL); bar(at(p, -p, y - ring), at(q, q, y), 0, 0.045, STEEL); }   // open where you walk in
        }
        flights(STEEL, WOOD);
        P(cyl(0.05, 0.07, 0.95, 6), STEEL, 0, top + 0.47, 0); P(cyl(0.3, 0.3, 0.05, 14), 0xc9a43a, 0, top + 0.97, 0); P(box(0.5, 0.07, 0.03), INK, 0, top + 1.03, 0, 0.6);   // the fire finder: a brass plate and its sight
        P(box(2 * w + 0.5, 0.12, 2 * w + 0.5), BOARD, 0, top + T.roof + 0.02, 0);
        P(cyl(0.02, (w + 0.4) * 1.414, 1.25, 4), RED, 0, top + T.roof + 0.7, 0, 0.7854);
      },
      stonetower() {                                               // a round fieldstone tower, stone steps winding up the outside of it to a parapet
        const g = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map(i => under(2.4 * Math.cos(i * 0.785), 2.4 * Math.sin(i * 0.785)))) - 0.2, top = T.top, IRON = 0x3a3d40;
        P(cyl(T.r, T.r, top - 0.3 - g, 18), GRANITE, 0, g + (top - 0.3 - g) / 2, 0);
        const door = (T.end + Math.PI * 2) / 2;
        const wound = (a, y) => a < T.end + 0.1 ? y > a / T.wound * top - 0.5 && y < a / T.wound * top + 2.1 : Math.abs(a - door) < 0.35 && y < 2.6;   // no stone sticks out where you walk, or over the door
        for (let i = 0; i < 70; i++) { const a = dice() * 6.283, y = g + 0.6 + dice() * (top - g - 1.4), c = dice() > 0.5 ? STONE : 0x7f7a70; if (!wound(a, y)) P(lump(0.34), c, Math.sin(a) * (T.r - 0.12), y, Math.cos(a) * (T.r - 0.12), a); }
        P(cyl(T.r + 0.1, T.r + 0.1, 0.3, 18), STONE, 0, top - 0.15, 0);
        const n = Math.round(top / 0.2), wide = T.w - T.r + 0.1, at = (r, a) => [r * Math.sin(a), r * Math.cos(a)];
        for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * T.wound, y = (i + 0.5) / n * top, [x, z] = at(T.r + wide / 2 - 0.1, a); P(box(T.w * T.wound / n + 0.06, 0.26, wide), i % 3 ? STONE : 0x9d978d, x, y - 0.13 + 0.02, z, a); }
        for (const t of [0.25, 0.75]) { const a = T.wound + t * (T.end - T.wound), [x, z] = at(T.r + wide / 2 - 0.1, a); P(box(T.w * (T.end - T.wound) / 2 + 0.05, 0.26, wide), STONE, x, top - 0.13, z, a); }
        const edge = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * T.wound; return [...at(T.w - 0.04, a), i / 12 * top]; });
        edge.push([...at(T.w - 0.04, T.end), top]);
        for (let i = 1; i < edge.length; i++) rail(edge[i - 1], edge[i], IRON);
        rail([...at(T.r, T.end), top], [...at(T.w - 0.04, T.end), top], IRON);
        const span = Math.PI * 2 - T.end + T.wound, m = 22;        // the parapet, notched, open where the steps come in
        for (let i = 0; i < m; i++) { const a = T.end + (i + 0.5) / m * span, tall = i % 2 ? 0.62 : 1.02, [x, z] = at(T.wall - 0.08, a); P(box(T.wall * span / m + 0.05, tall, 0.3), i % 2 ? STONE : GRANITE, x, top + tall / 2, z, a); }
        const [dx, dz] = at(T.r - 0.08, door); P(box(0.9, 1.9, 0.3), INK, dx, under(dx, dz) + 0.95, dz, door);
        for (const [a, y] of [[door, 5.4], [2.2, 7.2], [3.6, 2.6]]) { const [x, z] = at(T.r - 0.02, a); P(box(0.4, 0.7, 0.14), INK, x, y, z, a); }
      },
      walltower() {                                                // stairs and a gallery on brackets round a tower that is a building (main.js draws its walls and roof)
        const STEEL = 0x54595e;
        flights(STEEL, WOOD);
        for (let k = 0; k < 4; k++) {
          const t = k * Math.PI / 2, spin = (x, z, y) => [x * Math.cos(t) + z * Math.sin(t), z * Math.cos(t) - x * Math.sin(t), y];
          for (let n = k || 4; n <= T.n; n += 4) bar(spin(T.i - 0.1, T.i - 0.1, n * T.rise - 1.3), spin(T.w - 0.1, T.w - 0.1, n * T.rise - 0.1), 0, 0.1, STEEL);   // a strut under each landing
          for (const z of [-0.9, 0.9]) bar(spin(T.i - 0.1, z, T.top - 1.2), spin(T.w - 0.1, z, T.top - 0.1), 0, 0.08, STEEL);
          P(box(0.06, 0.9, 1.5), GLASS, ...(([x, z]) => [x, T.top + 1.75, z])(spin(T.i, 0)), t);   // the watch room's windows
        }
      },
      gatehouse() {                                                // granite blocks, a hipped copper roof gone green
        const g = Math.min(drop(-2.4, -2), drop(2.4, -2), drop(-2.4, 2), drop(2.4, 2));
        add(box(4.6, 3.6 - g, 4), GRANITE, 0, g + (3.6 - g) / 2, 0);
        for (let y = 0.6; y < 3.4; y += 0.6) add(box(4.66, 0.05, 4.06), 0x7f7a70, 0, y, 0);
        add(cyl(0.01, 3.6, 2.0, 4), COPPER, 0, 4.6, 0, [0, 0.785, 0], [1, 1, 0.9]);
        add(box(4.9, 0.25, 4.3), STONE, 0, 3.65, 0);
        add(box(1.0, 2.0, 0.12), 0x3a3f46, 0, 1.0, 2.02); add(box(0.7, 0.7, 0.1), GLASS, -1.4, 2.2, 2.02); add(box(0.7, 0.7, 0.1), GLASS, 1.4, 2.2, 2.02);
        add(cyl(0.45, 0.45, 0.06, 10), RUST, 2.45, 1.6, 0, [0, 0, 1.571]); add(box(0.06, 0.9, 0.06), RUST, 2.48, 1.6, 0); add(box(0.06, 0.06, 0.9), RUST, 2.48, 1.6, 0);
      },
      trailpost() {                                                // a cedar post, a number plate, painted blazes
        const n = +(s.n.match(/\d+/) || [0])[0], BLAZE = [WHITE, 0xe07a2a, 0x2f6fb8][n % 3];
        add(box(0.16, 1.25, 0.16), 0x8a6a4a, 0, 0.62, 0); add(cyl(0.0, 0.13, 0.12, 4), 0x6b4a2f, 0, 1.3, 0, [0, 0.785, 0]);
        add(box(0.13, 0.22, 0.012), 0x2a4a35, 0, 1.0, 0.085); add(box(0.08, 0.04, 0.014), WHITE, 0, 1.03, 0.09);
        add(box(0.08, 0.16, 0.012), BLAZE, 0, 0.7, 0.085); add(box(0.012, 0.16, 0.08), BLAZE, 0.085, 0.7, 0);
      },
      tub() {                                                      // a soaking tub with a pipe running into it
        const cedar = s.n.includes('Cedar');
        if (s.spring) {                             // a hot spring: a pool in the lava, ringed with black rocks
          add(cyl(1.25, 1.4, 0.62, 14), 0x2a2a2c, 0, 0.31, 0); add(cyl(1.08, 1.08, 0.05, 14), WATER, 0, 0.58, 0);
          for (let k = 0; k < 9; k++) { const t = k / 9 * Math.PI * 2; add(lump(0.32 + dice() * 0.18), k % 3 ? 0x2f2d30 : 0x3f3a38, Math.cos(t) * 1.45, 0.4, Math.sin(t) * 1.45); }
        } else if (cedar) { add(box(1.7, 0.75, 1.1), 0xa9713f, 0, 0.42, 0); add(box(1.5, 0.05, 0.9), WATER, 0, 0.74, 0); add(cyl(0.035, 0.035, 1.3, 6), 0x8aa05a, -0.9, 1.05, 0, [0, 0, 1.2]); add(cyl(0.05, 0.05, 1.0, 6), 0x8aa05a, -1.45, 0.5, 0); add(box(0.6, 0.06, 0.3), WOOD, 1.3, 0.3, 0); }
        else { add(cyl(1.05, 1.05, 0.62, 14), 0x9aa0a6, 0, 0.31, 0); add(cyl(0.98, 0.98, 0.05, 14), 0x7a6a4a, 0, 0.58, 0); add(cyl(0.03, 0.03, 1.6, 5), RUST, -1.3, 0.55, 0, [0, 0, 1.35]); add(lump(0.45), SAND2, -2.0, 0.2, 0.2, [1, 0, 2]); }
      },
      jizo() {                                                     // six small stone figures in red bibs
        for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.42, g = drop(x, 0), h = 0.5 + dice() * 0.12;
          add(cyl(0.11, 0.15, h, 7), i % 2 ? STONE : 0x9c9c94, x, g + h / 2, 0); add(lump(0.13), STONE, x, g + h + 0.1, 0); add(box(0.2, 0.14, 0.05), RED, x, g + h - 0.08, 0.13);
          if (i === 3) add(cyl(0.14, 0.14, 0.05, 8), 0x2f5fa8, x, g + h + 0.2, 0.03); }
        add(box(2.9, 0.1, 0.5), MOSS, 0, 0.02, 0);
      },
      wagon() {                                                    // a freight wagon on tall wheels, or a mine cart on a stub of rail
        if (s.n.includes('Cart')) {
          for (const sx of [-1, 1]) add(box(0.07, 0.07, 2.2), RUST, sx * 0.4, 0.06, 0);
          for (const z of [-0.8, -0.3, 0.3, 0.8]) add(box(1.1, 0.06, 0.16), OLD, 0, 0.02, z);
          add(box(0.95, 0.6, 1.25), RUST, 0, 0.72, 0.1, [0, 0, 0], [1, 1, 1]); add(box(0.8, 0.12, 1.1), 0x6a5a4a, 0, 0.98, 0.1);
          for (const sx of [-1, 1]) for (const z of [-0.3, 0.5]) add(cyl(0.2, 0.2, 0.07, 10), INK, sx * 0.4, 0.26, z, [0, 0, Math.PI / 2]);
        } else {
          add(box(1.5, 0.9, 3.4), 0x8a6a45, 0, 1.75, 0); add(box(1.6, 0.1, 3.5), OLD, 0, 1.25, 0); add(box(0.1, 0.1, 2.2), OLD, 0, 1.0, 2.7, [0.25, 0, 0]);
          for (const sx of [-1, 1]) for (const [z, r] of [[-1.05, 0.95], [1.2, 0.72]]) { add(new THREE.TorusGeometry(r, 0.06, 5, 16), OLD, sx * 0.95, r, z, [0, Math.PI / 2, 0]);
            for (let k = 0; k < 4; k++) add(box(0.05, 2 * r, 0.05), WOOD, sx * 0.95, r, z, [k * 0.785, 0, 0]); }
        }
      },
      trough() {                                                   // a hollowed log trough under a spout
        add(cyl(0.3, 0.3, 2.2, 8), s.n.includes('Seeblick') ? STONE : WOOD, 0, 0.42, 0, [Math.PI / 2, 0, 0]); add(box(0.4, 0.05, 1.9), WATER, 0, 0.66, 0);
        for (const z of [-0.8, 0.8]) add(box(0.7, 0.24, 0.24), OLD, 0, 0.12 + drop(0, z), z);
        add(cyl(0.06, 0.07, 1.25, 6), WOOD, 0, 0.62, -1.25); add(cyl(0.025, 0.025, 0.45, 5), RUST, 0, 1.1, -1.05, [1.25, 0, 0]);
      },
      table() {                                                    // a picnic table with its two benches
        add(box(1.9, 0.07, 0.8), WOOD, 0, 0.76, 0);
        for (const sz of [-1, 1]) { add(box(1.9, 0.06, 0.28), WOOD, 0, 0.45, sz * 0.72); for (const x of [-0.75, 0.75]) add(box(0.08, 0.95, 0.08), OLD, x, 0.4, sz * 0.38, [sz * 0.5, 0, 0]); }
        for (const x of [-0.75, 0.75]) add(box(0.08, 0.07, 1.6), OLD, x, 0.42, 0);
      },
      windpump() {                                                 // a lattice tower, a fan of blades and a tail, by a stock tank
        const h = 7.5;
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(cyl(0.035, 0.045, h + 0.2, 4), RUST, sx * 0.45, h / 2 + drop(sx * 0.9, sz * 0.9) / 2, sz * 0.45, [-sz * 0.12, 0, sx * 0.12]);
        for (const y of [1.8, 3.6, 5.4]) { const w = 1.8 * (1 - y / h) + 0.12; add(box(w, 0.04, 0.04), RUST, 0, y, w / 2); add(box(w, 0.04, 0.04), RUST, 0, y, -w / 2); add(box(0.04, 0.04, w), RUST, w / 2, y, 0); add(box(0.04, 0.04, w), RUST, -w / 2, y, 0); }
        for (let k = 0; k < 12; k++) add(box(0.22, 1.0, 0.02), 0xb9bcc0, Math.sin(k * 0.5236) * 0.75, h + 0.2 + Math.cos(k * 0.5236) * 0.75, 0.35, [0, 0.35, -k * 0.5236]);
        add(box(0.05, 0.05, 1.5), RUST, 0, h + 0.2, -0.5); add(box(0.03, 0.6, 0.8), 0xb9bcc0, 0, h + 0.2, -1.45);
        add(cyl(1.3, 1.3, 0.7, 14), 0x9aa0a6, 2.4, 0.35 + drop(2.4, 0), 0);
      },
      watertower() {                                               // a railway tank on four legs, striped, with a target painted on it and a spout
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = drop(sx * 2, sz * 2); add(cyl(0.13, 0.17, 7.3 - g, 6), WOOD, sx * 1.75, (7 + g) / 2, sz * 1.75, [-sz * 0.05, 0, sx * 0.05]); }
        for (const y of [2.3, 4.7]) for (const k of [-1, 1]) { add(box(3.7, 0.14, 0.12), WOOD, 0, y, k * 1.78); add(box(0.12, 0.14, 3.7), WOOD, k * 1.78, y, 0); add(box(4.2, 0.09, 0.08), OLD, 0, y + 1.15, k * 1.8, [0, 0, k * 0.52]); }
        add(box(4.6, 0.2, 4.6), OLD, 0, 7.05, 0);
        for (let i = 0; i < 4; i++) add(cyl(2.15, 2.15, 0.85, 16), i % 2 ? WHITE : 0x3f8f8a, 0, 7.58 + i * 0.85, 0);
        add(cyl(0.05, 2.45, 1.3, 16), 0xa8322a, 0, 11.2, 0); add(new THREE.SphereGeometry(0.16, 6, 5), BRONZE, 0, 11.95, 0);
        for (const [r, color, o] of [[1.15, RED, 0], [0.78, WHITE, 0.03], [0.4, RED, 0.06]]) add(cyl(r, r, 0.12, 18), color, 0, 8.85, 2.13 + o, [Math.PI / 2, 0, 0]);
        add(cyl(0.12, 0.12, 2.6, 7), RUST, 1.5, 6.3, 2.5, [0.75, 0, 0]);
        for (let i = 0; i < 15; i++) add(box(0.5, 0.05, 0.05), RUST, -2.0, 0.4 + i * 0.46, 0, [0, Math.PI / 2, 0]);
        for (const z of [-0.25, 0.25]) add(box(0.05, 7, 0.05), RUST, -2.0, 3.5, z);
      },
      handcar() {                                                  // a pump trolley on a few yards of track that go nowhere
        for (let i = 0; i < 9; i++) add(box(1.9, 0.12, 0.22), OLD, 0, 0.04, -2.6 + i * 0.65);
        for (const x of [-0.62, 0.62]) add(box(0.07, 0.12, 5.7), RUST, x, 0.16, 0);
        for (const x of [-0.62, 0.62]) for (const z of [-0.7, 0.7]) add(cyl(0.26, 0.26, 0.09, 12), INK, x, 0.47, z, [0, 0, Math.PI / 2]);
        add(box(1.5, 0.12, 2.3), RED, 0, 0.76, 0);
        for (const x of [-0.16, 0.16]) add(box(0.08, 0.85, 0.12), WOOD, x, 1.2, 0);
        add(box(0.1, 0.09, 2.3), WOOD, 0, 1.6, 0, [0.22, 0, 0]);
        for (const k of [-1, 1]) add(cyl(0.035, 0.035, 1.1, 6), WHITE, 0, 1.6 - k * 0.25, k * 1.12, [0, 0, Math.PI / 2]);
      },
      hayhut() {                                                   // a log hay hut on stone feet under a shingle roof
        for (const [x, z] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) add(lump(0.35), STONE, x, drop(x, z) + 0.12, z);
        const base = Math.max(drop(-1.3, -1.1), drop(1.3, -1.1), drop(-1.3, 1.1), drop(1.3, 1.1)) + 0.4;
        for (let i = 0; i < 7; i++) add(box(3.0 - (i % 2) * 0.16, 0.26, 2.6 - ((i + 1) % 2) * 0.16), i % 2 ? 0x7d6a55 : 0x6e5c4a, 0, base + 0.13 + i * 0.27, 0);
        for (const sx of [-1, 1]) add(box(1.95, 0.08, 3.1), 0x4f463e, sx * 0.8, base + 2.38, 0, [0, 0, -sx * 0.55]);
        add(box(0.7, 1.0, 0.06), INK, 0, base + 0.75, 1.31);
      },
      scarecrow() {                                                // a cross of poles in a shirt and a hat
        const shirt = s.n.includes('Rice') ? 0xc8372d : 0x3f6fb5;
        add(cyl(0.04, 0.05, 2.0, 5), WOOD, 0, 1.0, 0); add(cyl(0.035, 0.035, 1.7, 5), WOOD, 0, 1.5, 0, [0, 0, Math.PI / 2]);
        add(box(0.55, 0.7, 0.22), shirt, 0, 1.3, 0); for (const sx of [-1, 1]) add(box(0.5, 0.2, 0.2), shirt, sx * 0.5, 1.5, 0);
        add(lump(0.19), 0xd9c08a, 0, 1.92, 0);
        if (s.n.includes('Rice')) add(cyl(0.02, 0.42, 0.2, 10), 0xc9a35a, 0, 2.1, 0); else { add(new THREE.SphereGeometry(0.22, 8, 5, 0, 6.283, 0, 1.6), 0xe9c53a, 0, 1.95, 0); add(box(0.3, 0.03, 0.16), 0xe9c53a, 0, 1.97, 0.24); }
        for (const sx of [-1, 1]) add(box(0.16, 0.16, 0.03), 0xc9a35a, sx * 0.84, 1.5, 0);
      },
      // Driftless's own. A railway tunnel's two stone portals and its vault, lying in the bottom of the cut (an `on` sight: z along
      // the trail, len long, w the bore): the land can't arch over it, so the cut stays open above and the portals fill its ends.
      tunnel() {
        const lava = !!s.lava, L = s.len || 40, R = (s.w || 6) / 2 + 0.4, LIME = lava ? 0x2e2c2e : 0xb9b09a, SOOT = lava ? 0x1f1d1f : 0x4a4640, N = 9;   // a lava tube is black basalt
        if (s.ice) {                                                // a glacier's cave (Fat Tire Island): blue inside, snow over it, lying down the slope a piece at a time
          const D = 2, BLUE = [0x6fc3e6, 0x8fd3ee, 0x5fb4dc, 0xa9dcf0], SNOWY = [0xf1f6fa, 0xe9f3f8, 0xf6fafc];
          for (let u = -L / 2 + D / 2, i = 0; u < L / 2; u += D, i++) {
            const g = Math.min(drop(0, u - D / 2), drop(0, u + D / 2)) - 0.3, r = R + 0.25 * Math.sin(i * 1.7), end = u < -L / 2 + D || u > L / 2 - D, out = r + 1.5 + 0.3 * Math.sin(i * 2.3);
            for (let k = 0; k < N; k++) {
              const t = (k + 0.5) / N * Math.PI, c = Math.cos(t), h = Math.sin(t);
              add(box(0.5, r * Math.PI / N + 0.15, D + 0.5), BLUE[(k * 3 + i) % 4], c * r, g + h * r, u, [0, 0, t]);
              add(box(1.4, out * Math.PI / N + 0.4, D + 0.6), end ? BLUE[(k + i) % 2 * 2 + 1] : SNOWY[(k + i) % 3], c * out, g + h * out, u, [0, 0, t]);
            }
            for (const sx of [-1, 1]) add(lump(1.3 + dice() * 0.6), SNOWY[i % 3], sx * (out + 0.7), drop(sx * (out + 0.7), u) + 0.2, u);
          }
          return;
        }
        for (let k = 0; k < N; k++) {                              // the vault: staves round a half circle, the whole length
          const t = (k + 0.5) / N * Math.PI, cx = Math.cos(t) * R, cy = Math.sin(t) * R;
          add(box(0.5, R * Math.PI / N + 0.08, L), k % 3 ? SOOT : 0x55504a, cx, cy, 0, [0, 0, t]);
        }
        if (lava) {                                                 // a lava tube: no built portals, just the flow's crust heaped over it in black lumps
          for (let u = -L / 2; u <= L / 2; u += 2.6) for (const sx of [-1, 1]) for (const up of [0.15, 0.55]) {
            const t = up * Math.PI + (sx < 0 ? Math.PI * (1 - 2 * up) : 0), r = 1.1 + dice() * 0.7;
            add(lump(r), dice() < 0.3 ? 0x3a3638 : 0x262427, Math.cos(t) * (R + r * 0.6), drop(0, u) + Math.sin(t) * (R + r * 0.6), u);
          }
          for (let u = -L / 2; u <= L / 2; u += 2.2) add(lump(1.2 + dice() * 0.6), 0x2a282a, (dice() - 0.5) * 1.5, R + 0.9, u);
          return;
        }
        for (const sd of [-1, 1]) {                                // the portals: a stone face round the arch, a keystone and a date stone
          const z = sd * L / 2, g = drop(0, z);
          for (const sx of [-1, 1]) add(box(5.5, 9, 1.4), LIME, sx * (R + 2.75), g + 4.5, z);
          for (let k = 0; k < N; k++) { const t = (k + 0.5) / N * Math.PI; add(box(1.0, R * Math.PI / N + 0.1, 1.5), k === 4 ? (lava ? 0x3a3638 : 0xd8d0b8) : lava ? 0x2a282a : 0xa8a088, Math.cos(t) * (R + 0.5), g + Math.sin(t) * (R + 0.5), z, [0, 0, t]); }
          add(box(2 * R + 1.2, 9 - R - 0.6, 1.4), LIME, 0, g + R + 0.6 + (9 - R - 0.6) / 2, z);
          add(box(1.6, 0.6, 0.1), 0xe0d8c0, 0, g + 7.6, z + sd * 0.75);
        }
      },
      skijump() {                                                  // a ski jump's timber scaffold: the in-run down the face on trestles, a tower at the top
        const LEN = 34, pitch = 0.6, top = 16, WOOD2 = 0x7a5c3c;
        for (let u = 0; u <= LEN; u += 3.4) {
          const z = -LEN / 2 + u, y = top - u * Math.sin(pitch), g = drop(0, z), h = Math.max(0.5, y - g);
          for (const sx of [-1, 1]) add(box(0.25, h, 0.25), WOOD2, sx * 1.3, g + h / 2, z);
          if (h > 3) add(box(2.9, 0.18, 0.18), WOOD2, 0, g + h * 0.5, z);
        }
        add(box(3.0, 0.25, LEN / Math.cos(pitch) * 0.98), 0xe8e4dc, 0, top - LEN * Math.sin(pitch) / 2 + 0.2, 0, [-pitch, 0, 0]);   // the in-run, white
        for (const sx of [-1, 1]) add(box(0.12, 0.8, LEN / Math.cos(pitch) * 0.98), 0xc8372d, sx * 1.5, top - LEN * Math.sin(pitch) / 2 + 0.6, 0, [-pitch, 0, 0]);
        const g0 = drop(0, -LEN / 2);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(box(0.3, top - g0 + 3, 0.3), WOOD2, sx * 1.4, (top + g0 + 3) / 2, -LEN / 2 + sz * 1.4);
        add(box(3.6, 0.2, 3.6), WOOD2, 0, top + 0.1, -LEN / 2); add(box(4, 0.15, 4), 0xc8372d, 0, top + 3.1, -LEN / 2);
      },
      bigcow() {                                                   // a fibreglass Holstein the size of a pickup, on a plinth, her udder gold
        const B = 0x1c1c1c, W = 0xf2f0ea, g = Math.max(drop(-2, -1), drop(2, 1), drop(-2, 1), drop(2, -1));
        add(box(2.6, 0.6, 5.4), 0x9a958c, 0, g + 0.3, 0);
        const y = g + 0.6;
        add(box(2.0, 1.7, 4.2), W, 0, y + 2.6, 0); add(lump(0.9), W, 0, y + 2.6, 1.6, [0, 0, 0], [1.1, 0.9, 1.1]); add(lump(0.9), W, 0, y + 2.7, -1.6, [0, 0, 0], [1.1, 0.95, 1.1]);
        for (const [x, yy, z, r] of [[1.02, 2.8, 0.6, 0.6], [-1.02, 2.4, -0.9, 0.7], [0.4, 3.45, -0.2, 0.55], [-0.9, 2.9, 1.3, 0.45], [1.0, 2.2, -1.5, 0.4]]) add(box(0.06, r * 1.4, r * 1.8), B, x, y + yy, z);
        add(box(0.06, 0.7, 0.9), B, 0, y + 3.48, -0.6, [0, 0, Math.PI / 2]);
        for (const [x, z] of [[-0.7, -1.5], [0.7, -1.5], [-0.7, 1.5], [0.7, 1.5]]) { add(cyl(0.22, 0.2, 1.8, 6), W, x, y + 0.9, z); add(cyl(0.24, 0.24, 0.25, 6), B, x, y + 0.12, z); }
        add(box(0.9, 1.0, 1.4), W, 0, y + 3.3, 2.7, [-0.35, 0, 0]); add(box(0.95, 0.5, 0.6), 0xd89a9a, 0, y + 2.85, 3.3, [-0.35, 0, 0]);
        add(box(0.7, 0.5, 0.6), B, 0, y + 3.7, 2.5);
        for (const sx of [-1, 1]) { add(box(0.5, 0.18, 0.25), B, sx * 0.65, y + 3.7, 2.6); add(cyl(0.05, 0.08, 0.35, 5), 0xe8dcc0, sx * 0.35, y + 4.0, 2.5, [0, 0, sx * 0.5]); }
        add(lump(0.45), 0xe0b030, 0, y + 1.65, -0.9, [0, 0, 0], [1, 0.7, 1.1]);
        add(cyl(0.05, 0.03, 1.6, 4), W, 0, y + 2.4, -2.2, [0.25, 0, 0]); add(lump(0.15), B, 0, y + 1.6, -2.4);
      },
      effigy() {                                                   // an effigy mound: a bear (or a bird with its wings out) raised a knee high in the grass
        const GR = 0x6f9a45, mound = (x, z, w, l, h, turn = 0) => add(lump(1), GR, x, drop(x, z) - 0.15, z, [0, turn, 0], [w / 2, h, l / 2]);
        if (s.bird) {
          mound(0, 0, 3, 7, 0.55); mound(0, 4.5, 2, 2.4, 0.45);
          for (const sx of [-1, 1]) { mound(sx * 4, -0.6, 8, 2.6, 0.45, sx * 0.25); mound(sx * 9, -1.8, 6, 1.8, 0.35, sx * 0.4); }
          mound(0, -5, 2.2, 3.2, 0.35);
        } else {
          mound(0, 0, 4, 10, 0.65); mound(0, 6, 2.6, 3, 0.5);
          for (const [x, z] of [[-2.4, -3.2], [2.4, -3.2], [-2.4, 2.6], [2.4, 2.6]]) mound(x, z, 1.6, 2.2, 0.4);
        }
        add(box(0.05, 0.7, 0.05), WOOD, 0, drop(0, 9) + 0.35, 9); add(box(0.5, 0.35, 0.04), 0x5a4a32, 0, drop(0, 9) + 0.8, 9);
      },
      stones() {                                                   // a ring of standing stones, tall and thin, leaning a little
        const n = 11, R = 6.5;
        for (let i = 0; i < n; i++) {
          const a = i / n * 6.283 + (dice() - 0.5) * 0.2, x = Math.cos(a) * R, z = Math.sin(a) * R, g = drop(x, z), h = i === 0 ? 3.6 : 1.4 + dice() * 1.6;
          const stone = [box(0.55 + dice() * 0.3, h + 0.4, 0.28 + dice() * 0.12), dice() > 0.5 ? 0x8f8c84 : 0x7c7a73, x, g + h / 2 - 0.2, z, [(dice() - 0.5) * 0.12, -a + Math.PI / 2, (dice() - 0.5) * 0.14]];
          if (i !== s.less && !BUILDINGS.some(b => Math.abs(s.x + x * ca + z * sa - b.x) < b.w / 2 + 0.6 && Math.abs(s.z + z * ca - x * sa - b.z) < b.d / 2 + 0.6)) add(...stone);   // nor one where a shed stands in the ring; one the story has leaning is longwayMesh.js's to draw
        }
        add(box(1.8, 0.5, 0.7), 0x7c7a73, 0, drop(0, 0) + 0.15, 0, [0, 0.4, 0]);                      // the fallen one in the middle
      },
      broch() {                                                    // a round dry-stone tower, its top half fallen
        const g = Math.min(drop(-4, 0), drop(4, 0), drop(0, -4), drop(0, 4)), segs = 16;
        for (let i = 0; i < segs; i++) {                           // the wall in slices, tall on one side, broken down on the other
          const a = i / segs * 6.283, h = 3 + 6 * (0.5 + 0.5 * Math.cos(a)) + dice() * 0.8;
          add(box(2.1, h - g, 1.3), i % 2 ? STONE : 0x7f7a70, Math.cos(a) * 4.2, g + (h - g) / 2, Math.sin(a) * 4.2, [0, -a + Math.PI / 2, 0]);
        }
        for (let i = 0; i < 26; i++) { const a = Math.PI + (dice() - 0.5) * 2.4, r = 4 + dice() * 3; add(lump(0.35 + dice() * 0.3), STONE, Math.cos(a) * r, drop(Math.cos(a) * r, Math.sin(a) * r) + 0.15, Math.sin(a) * r, [dice() * 3, dice() * 3, 0], [1, 0.6, 1]); }
        add(box(0.9, 1.7, 0.6), INK, 4.6, g + 0.85, 0, [0, Math.PI / 2, 0]);   // the low door
      },
      phonebox() {                                                 // a red phone box: crown on top, glazed sides
        add(box(1.05, 0.12, 1.05), 0x6a6a66, 0, 0.06, 0);
        add(box(0.92, 2.3, 0.92), RED, 0, 1.27, 0);
        for (const [x, z, r] of [[0, 0.47, 0], [0, -0.47, 0], [0.47, 0, Math.PI / 2], [-0.47, 0, Math.PI / 2]]) add(box(0.62, 1.45, 0.03), 0xd9e4e6, x, 1.25, z, [0, r, 0]);
        add(box(1.0, 0.22, 1.0), RED, 0, 2.5, 0);
        add(box(0.7, 0.14, 0.04), INK, 0, 2.27, 0.48);           // TELEPHONE
        add(cyl(0.02, 0.5, 0.22, 4), RED, 0, 2.72, 0, [0, Math.PI / 4, 0]);
      },
      chapel() {                                                   // a wayside chapel: plastered walls, a tiled gable, a bell in its little arch, a cypress either side
        const TUF = 0xe2d6bc, TILE = 0xb5553a, g = Math.min(drop(-2.2, -3), drop(2.2, -3), drop(-2.2, 3), drop(2.2, 3), 0) - 0.2;
        add(box(4.4, 4.2 - g, 6.2), TUF, 0, (4.2 + g) / 2, 0);
        for (const sx of [-1, 1]) add(box(2.75, 0.18, 6.6), TILE, sx * 1.15, 4.85, 0, [0, 0, sx * -0.55]);
        add(box(1.2, 1.6, 0.5), TUF, 0, 5.9, -3.0); add(box(0.6, 0.7, 0.52), INK, 0, 6.0, -3.0); add(cyl(0.14, 0.2, 0.3, 7), BRONZE, 0, 5.95, -3.0);
        add(box(1.2, 2.2, 0.08), WOOD, 0, 1.1, -3.12); add(box(0.5, 0.5, 0.08), INK, 0, 3.1, -3.12);
        for (const sx of [-1, 1]) { const x = sx * 3.4, h = drop(x, -2.6); add(cyl(0.45, 0.75, 6.5, 7), 0x2a4528, x, h + 4, -2.6); add(cyl(0.06, 0.1, 0.9, 5), OLD, x, h + 0.45, -2.6); }
      },
      tomb() {                                                     // an Etruscan tomb: a grassy mound ringed with a stone drum, a door cut into its face
        add(cyl(4.6, 4.9, 1.4, 14), 0xc9b994, 0, 0.5, 0); add(cyl(4.7, 4.7, 0.18, 14), 0xb0a07c, 0, 1.25, 0);
        add(lump(4.4), MOSS, 0, 1.2, 0, [0, 0.4, 0], [1, 0.42, 1]);
        add(box(1.6, 1.4, 1.2), 0xb0a07c, 0, 0.7, -4.6); add(box(0.8, 1.1, 0.2), INK, 0, 0.6, -5.22);
        for (const sx of [-1, 1]) add(box(0.5, 1.6, 0.5), 0xc9b994, sx * 1.0, 0.8, -5.0);
      },
      ape() {                                                      // a three-wheeled Ape van, parked, a crate of grapes in its bed
        const g = Math.max(drop(0, -1.1), drop(0, 1.1));
        for (const [x, z] of [[0, -1.0], [-0.55, 0.85], [0.55, 0.85]]) add(cyl(0.24, 0.24, 0.14, 10), INK, x, g + 0.24, z, [0, 0, Math.PI / 2]);
        add(box(1.25, 0.95, 0.95), 0x8fb7c9, 0, g + 0.95, -0.85); add(box(1.1, 0.4, 0.04), GLASS, 0, g + 1.18, -1.33);
        add(box(1.3, 0.16, 1.5), 0x8fb7c9, 0, g + 0.62, 0.55);
        for (const sx of [-1, 1]) add(box(0.05, 0.3, 1.5), 0x8fb7c9, sx * 0.63, g + 0.84, 0.55);
        add(box(0.6, 0.35, 0.45), WOOD, -0.25, g + 0.88, 0.5); add(lump(0.2), 0x4a2d4f, -0.25, g + 1.1, 0.5, [0, 0, 0], [1.3, 0.6, 1]);
        add(box(0.5, 0.35, 0.45), WOOD, 0.3, g + 0.88, 0.9); add(lump(0.18), 0x6f8f3a, 0.3, g + 1.1, 0.9, [0, 0, 0], [1.3, 0.6, 1]);
      },
      anchor() {
        const lean = [0.5, 0, 0.25];
        add(cyl(0.07, 0.09, 2.4, 6), RUST, 0, 1.0, 0, lean); add(box(1.5, 0.12, 0.12), RUST, 0.2, 1.85, 0.45, [0, 0.5, 0.2]);
        add(new THREE.TorusGeometry(0.75, 0.08, 5, 10, Math.PI), RUST, -0.22, 0.42, -0.42, [0.5 + Math.PI, Math.PI / 2 + 0.1, 0]);
        add(new THREE.TorusGeometry(0.17, 0.04, 5, 10), RUST, 0.3, 2.12, 0.6, [0.5, 0.4, 0]);
        add(lump(0.5), STONE, -0.3, 0.1, -0.5, [1, 2, 0], [1.2, 0.5, 1]);
      },
      // Redwood Coast (2026-12-21): a redwood ridden through, a sea stack, a banana slug, a house in a stump.
      drivethru() {                                                // a giant's trunk in staves, a doorway cut through its foot along the trail
        const R = 4.2, N = 22, BARK = 0x7a3a22, BARK2 = 0x6a3220, gap = (s.w || 3) / 2 + 0.5, door = 3.4, TOP = 34;
        for (let k = 0; k < N; k++) {
          const t = (k + 0.5) / N * Math.PI * 2, x = Math.cos(t) * R, z = Math.sin(t) * R, from = Math.abs(x) < gap ? door : Math.min(0, drop(x, z)) - 0.5;
          add(box(R * 2 * Math.PI / N + 0.12, TOP - from, 0.9), k % 3 ? BARK : BARK2, x, from + (TOP - from) / 2, z, [0, Math.PI / 2 - t, 0]);
        }
        for (const sz of [-1, 1]) add(box(gap * 2 + 0.6, 0.5, 1.4), 0x9a5a38, 0, door + 0.2, sz * R);   // the cut's lintel, pale where the saw went
        for (let k = 0; k < 6; k++) { const a = k * 1.05 + dice() * 0.5, y = 20 + k * 2.2; add(box(0.35, 0.35, 5), BARK2, Math.cos(a) * 4, y, Math.sin(a) * 4, [0.35, -a + Math.PI / 2, 0]); }
        for (let k = 0; k < 5; k++) add(cyl(0.2, 5.5 - k * 0.7, 6, 7), k % 2 ? 0x22432a : 0x1e3d26, 0, TOP - 2 + k * 3.4, 0, [0, dice() * 3, 0]);
        add(box(1.4, 0.5, 0.08), 0xe8dcc0, gap + 1.2, 2.4, -R - 0.5);   // the sign: CHANDELIER TREE, DRIVE THRU
      },
      seastack() {                                                 // a column of dark rock standing in the sea, grass and a cypress on top
        const TALL = 24 + dice() * 8;
        for (let y = -2; y < TALL; y += 3) { const r = 7 - y * 0.13 + dice() * 1.2; add(lump(r), dice() > 0.5 ? 0x4a4642 : 0x55504a, (dice() - 0.5) * 1.5, y, (dice() - 0.5) * 1.5, [dice() * 3, dice() * 3, 0], [1, 0.7, 1]); }
        add(lump(7 - TALL * 0.13), 0x5f7a3f, 0, TALL + 1.2, 0, [0.3, 0.5, 0], [1, 0.25, 1]);
        add(cyl(0.25, 0.35, 4), 0x4a3424, 1.2, TALL + 3, 0.5, [0.25, 0, 0.15]);
        add(lump(2.4), 0x2f4a32, 1.9, TALL + 5.6, 0.9, [0, 0, 0], [1.6, 0.6, 1.2]);
        for (let k = 0; k < 4; k++) add(lump(2.4 + dice() * 1.5), 0x3f3b38, (dice() - 0.5) * 18, -0.8, (dice() - 0.5) * 18);   // rocks awash round its foot
      },
      bigslug() {                                                  // a banana slug three metres long on a redwood plinth
        const YELLOW = 0xe8c832, SPOT = 0x2a261f;
        add(box(1.6, 0.6, 3.8), 0x7a3a22, 0, 0.3, 0);
        add(new THREE.SphereGeometry(1, 12, 7), YELLOW, 0, 1.0, -0.2, [0, 0, 0], [0.6, 0.45, 1.6]);
        add(new THREE.SphereGeometry(1, 10, 6), YELLOW, 0, 1.25, 1.35, [-0.4, 0, 0], [0.45, 0.42, 0.55]);
        for (const sx of [-1, 1]) { add(cyl(0.04, 0.06, 0.6, 5), YELLOW, sx * 0.17, 1.8, 1.65, [0.5, 0, sx * 0.25]); add(lump(0.08), SPOT, sx * 0.24, 2.08, 1.82); }
        for (let k = 0; k < 9; k++) add(lump(0.09 + dice() * 0.06), SPOT, (dice() - 0.5) * 0.8, 1.3 + dice() * 0.12, -1.4 + k * 0.32, [dice(), dice(), 0], [1, 0.4, 1]);
      },
      stumphouse() {                                               // a redwood stump with a door, a window, a stovepipe and a shake roof
        const g = Math.min(drop(-2.8, 0), drop(2.8, 0), drop(0, -2.8), drop(0, 2.8)), BARK = 0x7a3a22;
        add(cyl(2.7, 3.2, 3.6 - g, 14), BARK, 0, g + (3.6 - g) / 2, 0);
        add(cyl(2.75, 2.75, 0.12, 14), 0xb07a52, 0, 3.62, 0);
        add(cyl(0.1, 3.0, 1.4, 14), 0x6e5440, 0, 4.4, 0);
        add(box(1.0, 2.0, 0.2), 0x4a3424, 0, g + 1.0, 3.0); add(box(0.7, 0.6, 0.15), GLASS, 1.8, 2.0, 2.35, [0, 0.65, 0]);
        add(cyl(0.12, 0.12, 2.2, 6), RUST, -1.2, 4.6, -0.8);
        for (const [x, z] of [[3.4, 1.2], [-3.1, 2.0], [0.8, -3.4]]) add(box(0.5, 0.3, 0.9), 0x8a5a3a, x, drop(x, z) + 0.15, z, [0, 0.8, 0]);   // split rounds for the stove
      },
      // What fills Four Winds' empty stretches (fills.js), a kind or two for each country.
      library() {                                                  // a book box on a post, painted like a little house
        const paint = [0x3f7fae, 0x8a3b32][s.c || 0];
        add(box(0.1, 1.1, 0.1), WOOD, 0, 0.5, 0); add(box(0.62, 0.6, 0.42), paint, 0, 1.33, 0); add(box(0.5, 0.46, 0.03), INK, 0, 1.33, 0.21);
        for (let i = 0; i < 9; i++) { const h = 0.13 + dice() * 0.06; add(box(0.045, h, 0.03), [0xb3452e, 0xe9d8a6, 0x3f6f4f, 0xd9a036, 0x5b6f9a][i * 7 % 5], -0.2 + i * 0.05, 1.1 + h / 2, 0.23); }
        for (let i = 0; i < 7; i++) add(box(0.05, 0.16, 0.03), [0x7a4b8a, 0xe9d8a6, 0xb3452e][i % 3], -0.17 + i * 0.056, 1.46, 0.23);
        add(box(0.54, 0.025, 0.04), WHITE, 0, 1.36, 0.225);
        for (const sx of [-1, 1]) add(box(0.46, 0.04, 0.56), 0x4a4a4e, sx * 0.18, 1.73, 0, [0, 0, -sx * 0.6]);
      },
      koi() {                                                      // carp streamers on a bamboo pole; c 1: strings of race flags
        add(cyl(0.05, 0.07, 7, 6), s.c ? 0xb8b2a4 : 0xb9a45a, 0, 3.4, 0); add(new THREE.SphereGeometry(0.16, 6, 5), 0xd9b23a, 0, 7, 0);
        if (s.c) {
          for (const a of [0.4, 2.5, 4.6]) {
            const at = t => { const x = Math.sin(a) * 3 * t, z = Math.cos(a) * 3 * t; return [x, 6.6 * (1 - t) + drop(x, z) * t - Math.sin(t * Math.PI) * 0.5, z]; };
            for (let i = 0; i < 9; i++) {
              const p = at(i / 9), n = at((i + 1) / 9), flat = Math.hypot(n[0] - p[0], n[2] - p[2]), dy = n[1] - p[1], mid = p.map((v, k) => (v + n[k]) / 2);
              const cord = box(0.02, 0.02, Math.hypot(flat, dy)); cord.rotateX(-Math.atan2(dy, flat)); add(cord, WHITE, ...mid, [0, a, 0]);
              if (i && i < 8) add(box(0.02, 0.42, 0.36), [WHITE, 0xd7263d, 0xf2c531, 0x2f6fb0, 0x3f8f4f][(i + Math.round(a)) % 5], mid[0], mid[1] - 0.22, mid[2], [0, a, 0]);
            }
          }
        } else for (const [y, r, c1] of [[6.3, 0.34, 0x2a2a30], [5.3, 0.3, 0xd23a2e], [4.45, 0.24, 0x3b78b8]]) {
          add(cyl(r * 0.55, r, 1.9, 7), c1, 1.1, y - 0.12, 0, [0, 0, 1.45]); add(new THREE.SphereGeometry(r * 0.32, 5, 4), WHITE, 0.4, y + r * 0.35, r * 0.75); add(new THREE.SphereGeometry(r * 0.32, 5, 4), WHITE, 0.4, y + r * 0.35, -r * 0.75);
          for (const k of [-1, 1]) add(box(0.6, 0.06, r * 1.1), c1, 2.25, y - 0.27 + k * 0.1, 0, [0, 0, k * 0.5]);
          add(cyl(r * 0.85, r * 0.9, 0.22, 7), WHITE, 0.95, y - 0.1, 0, [0, 0, 1.45], [1.12, 1, 1.12]);
        }
      },
      bigchair() {                                                 // a slatted chair three metres tall
        const wood = s.c ? 0xb8392e : 0x9a7a52, dark = s.c ? 0x9c2e25 : 0x86683f;
        for (const x of [-1.1, 1.1]) { add(box(0.2, 1.7, 0.2), dark, x, 0.75, 1); add(box(0.2, 1.3, 0.2), dark, x, 0.55, -0.8); add(box(0.5, 0.1, 2.4), wood, x * 1.05, 1.65, 0.1); }
        for (let i = 0; i < 6; i++) add(box(2.1, 0.09, 0.3), i % 2 ? wood : dark, 0, 1.12 - i * 0.05, 1 - i * 0.34, [0.15, 0, 0]);
        for (let i = 0; i < 5; i++) add(box(0.38, 2.5 - Math.abs(i - 2) * 0.22, 0.09), i % 2 ? dark : wood, -0.86 + i * 0.43, 1.95 - Math.abs(i - 2) * 0.1, -1.15, [-0.28, 0, 0]);
        add(box(2.1, 0.16, 0.1), dark, 0, 1.6, -1.12, [-0.28, 0, 0]);
      },
      fixit() {                                                    // a trailside repair stand: a post with arms, tools on cables, a pump
        const paint = [0xe07b28, 0xc8372d][s.c || 0];
        add(box(0.9, 0.08, 0.6), 0xa7a59c, 0, 0.02, 0); add(box(0.22, 1.5, 0.12), paint, 0, 0.8, 0); add(box(0.3, 0.1, 0.18), paint, 0, 1.55, 0);
        for (const x of [-0.17, 0.17]) add(cyl(0.025, 0.025, 0.5, 6), INK, x, 1.4, 0.24, [1.5, 0, 0]);                 // the arms a saddle hangs on
        for (let i = 0; i < 5; i++) { add(cyl(0.006, 0.006, 0.4, 4), STONE, -0.08 + i * 0.04, 1.0, 0.075); add(box(0.022, 0.14, 0.02), i % 2 ? INK : 0xc9ccd0, -0.08 + i * 0.04, 0.76, 0.075); }
        add(cyl(0.035, 0.045, 0.85, 8), INK, 0.36, 0.48, 0.05); add(cyl(0.012, 0.012, 0.3, 5), 0xc9ccd0, 0.36, 1.02, 0.05); add(box(0.28, 0.035, 0.035), INK, 0.36, 1.18, 0.05); add(box(0.24, 0.04, 0.16), 0xc9ccd0, 0.36, 0.08, 0.05);
        if (s.c) { for (const x of [-0.6, 0.6]) add(cyl(0.05, 0.06, 2.3, 6), RED, x, 1.1, -0.15); for (const k of [-1, 1]) add(box(1.7, 0.07, 0.62), 0x33363a, 0, 2.33, -0.15 + k * 0.26, [k * 0.45, 0, 0]); }
      },
      shelter() {                                                  // a shingled bus shelter with a bench, a stop sign on a pole and a box of geraniums
        for (const x of [-1.4, 1.4]) add(box(0.1, 2.2, 1.5), 0x8a6a45, x, 1.05, -0.2);
        add(box(2.9, 2.2, 0.1), 0x9a7850, 0, 1.05, -0.95); add(box(2.6, 0.07, 0.45), WOOD, 0, 0.48, -0.65); add(box(2.6, 0.44, 0.06), OLD, 0, 0.22, -0.5);
        for (const k of [-1, 1]) add(box(3.4, 0.08, 1.25), 0x5a5148, 0, 2.42, -0.2 + k * 0.52, [k * 0.5, 0, 0]);
        add(box(0.6, 0.8, 0.03), WHITE, 0.8, 1.4, -0.88); add(box(0.5, 0.1, 0.035), 0xf2c531, 0.8, 1.7, -0.88);
        const g = drop(2, 0.7); add(cyl(0.04, 0.04, 2.5, 6), STONE, 2, 1.2 + g, 0.7); add(cyl(0.3, 0.3, 0.04, 14), 0xf2c531, 2, 2.4 + g, 0.7, [1.57, 0, 0]); add(box(0.34, 0.1, 0.06), INK, 2, 2.4 + g, 0.7);
        add(box(1.1, 0.2, 0.25), WOOD, -0.7, 0.95, -0.93); for (let i = 0; i < 6; i++) add(lump(0.09), i % 2 ? 0xd7263d : 0x4f7a3f, -1.15 + i * 0.18, 1.12, -0.93);
      },
      skifence() {                                                 // skis stood in a row on two rails
        for (const x of [-2.2, 0, 2.2]) add(box(0.12, 1.3, 0.12), OLD, x, drop(x, -0.1) + 0.55, -0.1);
        for (let i = 0; i < 17; i++) {
          const x = -2.1 + i * 0.263, h = 1.5 + dice() * 0.5, g = drop(x, 0), color = [0xd7263d, 0x2f6fb0, 0xf2c531, WHITE, 0x3f8f4f, 0xe07b28, 0x26221f][Math.floor(dice() * 7)], lean = (dice() - 0.5) * 0.1;
          add(box(0.09, h, 0.025), color, x, g + h / 2, 0, [0, 0, lean]); add(box(0.09, 0.2, 0.025), color, x - Math.sin(lean) * h / 2, g + h + 0.07, 0.05, [0.5, 0, lean]); add(box(0.1, 0.16, 0.06), INK, x, g + h * 0.45, 0.03);
        }
        for (const y of [0.45, 1.0]) add(box(4.6, 0.08, 0.06), WOOD, 0, y, -0.06);
      },
      stand() {                                                    // help yourself: a counter under an awning; c: 0 peaches, 1 oysters, 2 the Alm's fridge, 3 a solar freezer, 4 watermelon
        const c = s.c || 0, wall = [0xe9dcc0, 0x3f7fae, 0x7a5a3a, 0xf1eee6, 0x7fae6a][c], roof = [0xd9603a, 0xf1eee6, 0x5a5148, 0x1f2f55, 0x3f7f3a][c], alt = [WHITE, 0x3f7fae, 0x5a5148, 0x2a3f70, WHITE][c];
        if (c === 3) {
          add(box(1.5, 0.85, 0.75), wall, 0, 0.45, 0); add(box(1.56, 0.08, 0.8), 0xd9dcdf, 0, 0.92, 0); add(box(0.9, 0.3, 0.02), 0xd7263d, 0, 0.5, 0.385);
          for (const x of [-0.95, 0.95]) add(cyl(0.05, 0.05, 2.2, 6), STONE, x, 1.1, -0.2);
          add(box(2.3, 0.06, 1.3), roof, 0, 2.2, -0.05, [0.35, 0, 0]); for (let i = -2; i <= 2; i++) add(box(0.03, 0.07, 1.3), 0xc9ccd0, i * 0.45, 2.21, -0.05, [0.35, 0, 0]);
          return;
        }
        add(box(2.2, 0.9, 0.7), wall, 0, 0.42, 0.1); add(box(2.36, 0.07, 0.86), WOOD, 0, 0.9, 0.1);
        for (const x of [-1.1, 1.1]) for (const z of [-0.75, 0.5]) add(box(0.09, z > 0 ? 2 : 2.2, 0.09), WOOD, x, z > 0 ? 0.95 : 1.05, z);
        add(box(2.2, 1.9, 0.07), c ? wall : 0xcdb98f, 0, 0.95, -0.75);
        for (let i = 0; i < 8; i++) add(box(0.32, 0.05, 1.75), i % 2 ? alt : roof, -1.12 + i * 0.32, 2.2, -0.05, [0.22, 0, 0]);
        if (c === 2) { add(box(0.7, 1.3, 0.55), 0xe9ecee, -0.65, 1.45, -0.42); add(box(0.62, 1.1, 0.02), 0x9fc4d4, -0.65, 1.5, -0.14); }
        const fruit = [0xf0a35a, 0x9aa39c, 0xe8c860, 0, 0x3f7f3a][c];
        for (let b = 0; b < (c === 2 ? 1 : 3); b++) { const x = c === 2 ? 0.45 : -0.7 + b * 0.62; add(box(0.52, 0.16, 0.5), c === 1 ? 0xdfeaf0 : 0xa9824f, x, 1.0, 0.12); for (let i = 0; i < 9; i++) add(lump(0.075), i % 4 ? fruit : [0xe07b5a, 0xbfc6bf, 0xd9b548][c], x - 0.16 + (i % 3) * 0.16, 1.1, -0.03 + Math.floor(i / 3) * 0.15, [dice() * 3, 0, 0], c === 1 ? [1.2, 0.45, 0.9] : [1, 1, 1]); }
        add(box(0.16, 0.18, 0.14), INK, 0.98, 1.03, 0.35);                                                        // the honesty box
        add(box(1.3, 0.34, 0.04), WHITE, 0, 0.5, 0.47); add(box(1.0, 0.07, 0.05), roof === WHITE ? 0x3f7fae : roof, 0, 0.55, 0.475); add(box(0.7, 0.05, 0.05), INK, 0, 0.43, 0.475);
      },
      bell() {                                                     // a great bell hung in a timber frame; c 1: a ship's bell, smaller, in white posts
        const post = s.c ? WHITE : WOOD, k = s.c ? 0.55 : 1;
        for (const x of [-0.95, 0.95]) { add(box(0.18, 2.6, 0.18), post, x, 1.25, 0); add(box(0.12, 1.1, 0.12), post, x, 0.5, 0.4, [-0.7, 0, 0]); add(box(0.12, 1.1, 0.12), post, x, 0.5, -0.4, [0.7, 0, 0]); }
        add(box(2.4, 0.2, 0.22), post, 0, 2.6, 0); if (!s.c) for (const d of [-1, 1]) add(box(2.7, 0.06, 0.6), 0x5a5148, 0, 2.86, d * 0.24, [d * 0.55, 0, 0]);
        add(cyl(0.32 * k, 0.62 * k, 1.05 * k, 10), 0xb08a3a, 0, 2.45 - 0.62 * k, 0); add(cyl(0.63 * k, 0.66 * k, 0.12 * k, 10), 0x8f6d2a, 0, 2.45 - 1.17 * k, 0); add(new THREE.SphereGeometry(0.1 * k, 6, 5), INK, 0, 2.4 - 1.28 * k, 0);
        if (!s.c) add(box(0.9, 0.14, 0.72), 0x8a3b32, 0, 2.38, 0); add(cyl(0.015, 0.015, 0.9, 5), 0xd9c9a0, 0, 1.95 - 1.2 * k, 0);
      },
      vending() {                                                  // a drinks machine, its rows of cans lit, a recycling bin beside it
        add(box(1.05, 0.08, 0.8), 0xa7a59c, 0, 0.0, 0); add(box(1, 1.85, 0.7), 0xd7263d, 0, 0.96, 0); add(box(0.86, 0.95, 0.03), 0xf6fbff, 0, 1.33, 0.35); add(box(1.02, 0.12, 0.72), WHITE, 0, 1.92, 0);
        for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) add(cyl(0.05, 0.05, 0.2, 7), [0x4a2a18, 0xe9d8a6, 0x2f6f4f, 0x2f5fa0, 0xc98a2a][(r * 2 + i) % 5], -0.33 + i * 0.13, 1.06 + r * 0.29, 0.39);
        add(box(0.7, 0.2, 0.03), INK, 0, 0.35, 0.355); add(box(0.14, 0.26, 0.03), 0xc9ccd0, 0.36, 0.68, 0.355); add(cyl(0.2, 0.18, 0.85, 9), 0x3b78b8, 0.85, 0.42, 0.05); add(cyl(0.07, 0.07, 0.03, 8), INK, 0.85, 0.86, 0.05);
      },
      boules() {                                                   // a gravel pitch edged in timber, eight balls and a jack, a scoreboard, a chair
        add(box(3, 0.1, 5), 0xd8c9a2, 0, 0.0, 0); for (const x of [-1.55, 1.55]) add(box(0.12, 0.2, 5.2), WOOD, x, 0.05, 0); for (const z of [-2.55, 2.55]) add(box(3.2, 0.2, 0.12), WOOD, 0, 0.05, z);
        add(new THREE.SphereGeometry(0.05, 6, 5), 0xe07b28, 0.2, 0.1, -1.3);
        for (let i = 0; i < 8; i++) add(new THREE.SphereGeometry(0.075, 7, 5), i % 2 ? 0xc9ccd0 : 0x8f949a, 0.2 + (dice() - 0.5) * 1.5, 0.12, -1.3 + (dice() - 0.4) * 1.7);
        for (const x of [-2.3, -1.85]) add(box(0.06, 1.5, 0.06), WOOD, x, drop(x, -1) + 0.7, -1); add(box(0.7, 0.8, 0.05), 0x2b3a33, -2.07, drop(-2.07, -1) + 1.25, -0.96); for (let i = 0; i < 5; i++) add(box(0.4 - (i % 2) * 0.12, 0.035, 0.02), WHITE, -2.1, drop(-2.07, -1) + 1.5 - i * 0.12, -0.925);
      },
      petro() {                                                    // a dark slab leant on a boulder, pale figures pecked in it; the Hand Slab has red hands
        const hands = s.n.includes('Hand'), g = -0.15;
        add(box(3, 2.1, 0.45), hands ? 0xc98a5a : 0x5a352a, 0, 0.9 + g, 0, [-0.22, 0, 0.04]); add(lump(1.1), SAND2, 0.7, 0.4 + g, -0.95, [0.4, 0.3, 0], [1.4, 0.9, 1]); add(lump(0.5), SAND, -1.7, 0.15 + g, 0.25, [0.4, 1, 0]);
        const peck = (x, y, w, h, turn = 0) => add(box(w, h, 0.03), hands ? 0x8f2a1f : 0xe0b48a, x, y + g, 0.24 - (y - 0.9) * 0.224, [-0.22, 0, turn]);
        if (hands) for (let i = 0; i < 14; i++) { const x = -1.2 + (i % 5) * 0.58 + dice() * 0.15, y = 0.45 + Math.floor(i / 5) * 0.52 + dice() * 0.12, k = 0.7 + dice() * 0.5; peck(x, y, 0.13 * k, 0.14 * k); for (let f = 0; f < 4; f++) peck(x + (f - 1.5) * 0.04 * k, y + 0.13 * k, 0.022 * k, 0.14 * k, (1.5 - f) * 0.15); peck(x + 0.1 * k, y + 0.01, 0.08 * k, 0.025 * k, 0.6); }
        else {
          for (const [x, y] of [[-1, 1.45], [-0.3, 1.5], [-1.05, 0.55]]) { peck(x, y, 0.34, 0.16); for (const d of [-0.13, -0.06, 0.06, 0.13]) peck(x + d, y - 0.14, 0.025, 0.16); peck(x + 0.2, y + 0.12, 0.1, 0.08); peck(x + 0.16, y + 0.22, 0.16, 0.03, 0.6); }
          for (let i = 0; i < 16; i++) { const a = i * 0.62, r = 0.03 + i * 0.016; peck(1.05 + Math.cos(a) * r, 1.45 + Math.sin(a) * r, 0.06, 0.06); }
          for (const wx of [0.22, 0.78]) for (let i = 0; i < 10; i++) peck(wx + Math.cos(i * 0.628) * 0.2, 0.55 + Math.sin(i * 0.628) * 0.2, 0.06, 0.05);   // two wheels
          peck(0.42, 0.72, 0.42, 0.035, 0.1); peck(0.6, 0.63, 0.35, 0.035, -0.7); peck(0.4, 0.63, 0.3, 0.035, 0.6); peck(0.42, 0.98, 0.07, 0.42, -0.25); peck(0.5, 1.23, 0.12, 0.12); peck(0.62, 0.95, 0.32, 0.04, -0.4);
        }
      },
      spyglass() {                                                 // a coin viewer on a stalk, or a brass telescope on a post
        const coin = s.n.includes('Coin'), m = coin ? 0x9fb4b8 : 0xc09a3e;
        add(cyl(0.2, 0.26, 0.1, 9), STONE, 0, 0.03, 0); add(cyl(0.06, 0.08, 1.25, 7), coin ? 0x7f9498 : WOOD, 0, 0.65, 0);
        if (coin) { add(new THREE.SphereGeometry(0.26, 9, 7), m, 0, 1.45, 0, [0, 0, 0], [1, 0.9, 1.1]); for (const x of [-0.11, 0.11]) { add(cyl(0.07, 0.07, 0.2, 8), INK, x, 1.5, -0.3, [1.57, 0, 0]); add(cyl(0.045, 0.045, 0.12, 8), INK, x, 1.5, 0.3, [1.57, 0, 0]); } add(box(0.1, 0.14, 0.05), 0xc9a43a, 0, 1.28, 0.25); }
        else { add(cyl(0.075, 0.06, 0.7, 8), m, 0, 1.4, -0.25, [1.5, 0, 0]); add(cyl(0.055, 0.045, 0.45, 8), 0x9c7a2c, 0, 1.36, 0.28, [1.5, 0, 0]); }
      },
      van() {                                                      // an old split-window camper: two-tone, a surfboard on the roof, grass up its wheels
        const low = 0xe2703a, top = 0xf3e6c8;
        add(box(1.75, 0.75, 4), low, 0, 0.75, 0); add(box(1.68, 0.75, 3.8), top, 0, 1.48, 0); add(box(1.5, 0.14, 3.5), top, 0, 1.9, 0);
        for (const x of [-0.85, 0.85]) { for (let i = 0; i < 4; i++) add(box(0.04, 0.42, 0.7), 0x33424a, x, 1.5, 1.35 - i * 0.88); for (const z of [-1.25, 1.25]) { add(cyl(0.33, 0.33, 0.2, 11), INK, x * 0.98, 0.32, z, [0, 0, 1.57]); add(cyl(0.16, 0.16, 0.22, 8), 0xd9dcdf, x * 0.99, 0.32, z, [0, 0, 1.57]); } }
        for (const x of [-0.38, 0.38]) add(box(0.68, 0.42, 0.04), 0x33424a, x, 1.5, 1.92); for (const x of [-0.58, 0.58]) add(cyl(0.13, 0.13, 0.06, 10), WHITE, x, 0.85, 2.02, [1.57, 0, 0]);
        add(cyl(0.3, 0.3, 0.04, 12), top, 0, 0.92, 2.01, [1.57, 0, 0]); add(box(1.8, 0.12, 0.12), 0xc9ccd0, 0, 0.45, 2.05); add(box(1.8, 0.12, 0.12), 0xc9ccd0, 0, 0.45, -2.05);
        add(new THREE.SphereGeometry(0.3, 8, 5), 0x7fa86a, 0.15, 2.06, -0.1, [0, 0, 0], [0.85, 0.16, 4.6]); for (const z of [-0.9, 0.8]) add(box(1.4, 0.05, 0.06), INK, 0, 2.0, z);
        for (const [x, z] of [[1, 1.3], [-1, -1.2], [1, -1.4], [-1, 1.1], [0.95, 0.1]]) add(new THREE.ConeGeometry(0.16, 0.5, 5), 0x7f8f4a, x, drop(x, z) + 0.2, z, [0, dice(), dice() * 0.3]);
      },
      mill() {                                                     // a white tower mill: a dark cap, four lattice sails half in canvas, a gallery round it
        const h = 13, hub = h + 1;
        add(cyl(2.1, 3.1, h, 12), WHITE, 0, h / 2, 0); add(cyl(3.3, 3.5, 0.6, 12), GRANITE, 0, 0.05, 0); add(cyl(3.9, 3.9, 0.14, 12), WOOD, 0, 4.4, 0);
        for (let i = 0; i < 12; i++) { const a = i * 0.5236; add(box(0.08, 0.9, 0.08), WOOD, Math.cos(a) * 3.75, 4.9, Math.sin(a) * 3.75); add(box(0.1, 1.3, 0.1), WOOD, Math.cos(a) * 3.3, 3.8, Math.sin(a) * 3.3, [0.6 * Math.sin(a), 0, -0.6 * Math.cos(a)]); }
        add(new THREE.SphereGeometry(2.35, 10, 6, 0, 6.283, 0, 1.57), 0x3c4a52, 0, h, 0, [0, 0, 0], [1, 1.05, 1.15]);
        add(box(1.2, 2.2, 0.3), 0x3b6f5c, 0, 1.3, 2.95); for (const y of [6.4, 9.8]) add(box(0.7, 1, 0.3), 0x33424a, 0, y, 2.85 - y * 0.075);
        add(cyl(0.3, 0.3, 1.5, 8), INK, 0, hub, 3.1, [1.57, 0, 0]);
        turning(0, hub, 3.7);                                       // the sails: a mesh of their own, so the wind can turn them
        for (let k = 0; k < 4; k++) {
          const a = 0.5 + k * 1.5708, ux = Math.cos(a), uy = Math.sin(a), at = (u, v, z) => [ux * u - uy * v, uy * u + ux * v, z];
          add(box(8.4, 0.2, 0.16), WOOD, ...at(4.2, 0, 0), [0, 0, a]); add(box(6.2, 0.08, 0.08), WOOD, ...at(5.2, 1.5, 0), [0, 0, a]);
          for (let i = 0; i < 8; i++) add(box(0.07, 1.5, 0.07), WOOD, ...at(2.2 + i * 0.86, 0.75, 0), [0, 0, a]);
          add(box(5.9, 1.3, 0.03), 0xf3ead2, ...at(5.2, 0.8, -0.06), [0, 0, a]);
        }
      },
      balloon() {                                                  // a hot air balloon tethered over its trailer, striped, `s.up` metres to the basket
        const up = s.up || 20, cols = [0xd9412e, 0xf6efe0, 0xf0b13a, 0xf6efe0, 0x2f7f92, 0xf6efe0], n = 12, R = 6.4, cy = up + 13;
        const prof = [[0.9, -9.2], [2.6, -6.6], [4.7, -3.4], [6, -0.4], [6.4, 1.8], [5.9, 4.1], [4.4, 6], [2.3, 7.1], [0.05, 7.4]];
        for (let i = 0; i < n; i++) add(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 1, i / n * 6.2832, 6.2832 / n), cols[i % 6], 0, cy, 0);
        add(new THREE.CylinderGeometry(R + 0.05, R + 0.02, 0.7, 12, 1, true), 0x2b3a55, 0, cy + 1.6, 0);
        add(box(1.7, 1.1, 1.3), 0xa9743c, 0, up, 0); add(box(1.84, 0.14, 1.44), WOOD, 0, up + 0.58, 0); add(cyl(0.18, 0.22, 0.4, 7), 0xb9bcc0, 0, up + 2.4, 0);
        for (const x of [-0.8, 0.8]) for (const z of [-0.6, 0.6]) add(cyl(0.025, 0.025, 3.4, 4), INK, x, up + 2.2, z);
        for (let k = 0; k < 3; k++) {                                // three lines down to stakes
          const a = k * 2.094 + 0.4, x = Math.cos(a) * 4, z = Math.sin(a) * 4, g = drop(x, z), h = up - 0.5 - g, l = Math.hypot(4, h), d = new THREE.Vector3(x, -h, z).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
          add(cyl(0.03, 0.03, l, 4), 0xd8c9a0, x / 2, g + h / 2, z / 2, [e.x, e.y, e.z]); add(box(0.2, 0.7, 0.2), WOOD, x, g + 0.2, z);
        }
        add(box(1.6, 0.5, 2.4), 0x4f6f7a, 0, 0.65, 0); for (const x of [-0.85, 0.85]) add(cyl(0.32, 0.32, 0.16, 10), INK, x, 0.32, 0, [0, 0, 1.57]); add(cyl(0.2, 0.2, 1, 8), 0xb9bcc0, 0.3, 1.35, 0.3); add(cyl(0.2, 0.2, 1, 8), 0xb9bcc0, -0.3, 1.35, 0.3);
      },
      bigwheel() {                                                 // a bicycle wheel ten metres across stood on end in a concrete foot, big enough to ride through
        const R = 5, cy = R + 0.5;
        add(new THREE.TorusGeometry(R, 0.28, 8, 40), INK, 0, cy, 0); add(new THREE.TorusGeometry(R - 0.36, 0.13, 6, 40), 0xd9dcdf, 0, cy, 0);
        for (let i = 0; i < 24; i++) { const a = i * 0.2618, side = i % 2 ? 1 : -1, off = (i % 4 < 2 ? 0.34 : -0.34), hx = Math.cos(a + off) * 0.42, hy = Math.sin(a + off) * 0.42, rx = Math.cos(a) * (R - 0.42), ry = Math.sin(a) * (R - 0.42); add(cyl(0.028, 0.028, Math.hypot(rx - hx, ry - hy), 4), 0xe4e7ea, (hx + rx) / 2, cy + (hy + ry) / 2, side * 0.2, [0, 0, Math.atan2(ry - hy, rx - hx) - 1.5708]); }
        add(cyl(0.3, 0.3, 0.8, 12), 0xd0402f, 0, cy, 0, [1.57, 0, 0]); for (const z of [-0.38, 0.38]) add(cyl(0.52, 0.52, 0.08, 14), 0xd0402f, 0, cy, z, [1.57, 0, 0]);
        add(box(3.4, 1.1, 1.5), STONE, 0, 0.25, 0); add(box(0.9, 0.35, 0.04), BRONZE, 0, 0.45, 0.77); add(cyl(0.07, 0.07, 0.5, 6), 0xc09a3e, 0, cy - R + 0.75, 0);
      },
      dome() {                                                     // a small observatory: a white drum, a silver dome with its slit open on a telescope
        add(cyl(2.9, 3, 3, 14), WHITE, 0, 1.4, 0); add(cyl(3.12, 3.12, 0.22, 14), 0x8f9aa2, 0, 2.95, 0); add(cyl(3.3, 3.4, 0.4, 14), GRANITE, 0, 0, 0);
        add(new THREE.SphereGeometry(2.95, 16, 8, 2.05, 5.75, 0, 1.57), 0xd5dde2, 0, 3.05, 0); add(new THREE.SphereGeometry(2.6, 10, 6, 0, 6.283, 0, 1.57), INK, 0, 3, 0);
        add(cyl(0.42, 0.36, 3.4, 10), 0xe8e4d8, 0, 5.1, 1.1, [0.75, 0, 0]); add(cyl(0.47, 0.47, 0.3, 10), 0x2f5f8a, 0, 6.3, 2.2, [0.75, 0, 0]);
        add(box(0.95, 1.9, 0.2), 0x2f5f8a, 0, 1.1, 2.9); for (const x of [-1.7, 1.7]) add(box(0.6, 0.7, 0.2), 0x33424a, x, 1.7, 2.42, [0, x * 0.36, 0]); add(box(1.4, 0.25, 0.9), GRANITE, 0, 0.05, 3.4);
      },
      sungate() {                                                  // a ring of cut stone five metres across, stood on end to look through
        for (let i = 0; i < 18; i++) { const a = i * 0.34907; add(box(1.0, 1.0, 1.1), i % 3 ? 0xb3a890 : 0x9d9279, Math.cos(a) * 2.75, 2.95 + Math.sin(a) * 2.75, 0, [0, 0, a]); }
        add(box(3.4, 0.7, 1.7), GRANITE, 0, 0.1, 0); for (const x of [-3.9, 3.9]) add(lump(0.6), MOSS, x, drop(x, 0.4) + 0.2, 0.4, [dice(), dice(), 0]);
      },
      piano() {                                                    // an upright piano left in the woods, ferns on its lid
        add(box(1.5, 1.2, 0.5), 0x5a3320, 0, 0.62, -0.05, [0, 0, 0.03]); add(box(1.56, 0.06, 0.6), 0x4a2918, 0, 1.24, -0.05, [0, 0, 0.03]); add(box(1.44, 0.1, 0.34), 0x4a2918, 0, 0.7, 0.32);
        for (let i = 0; i < 14; i++) { if (i === 9) continue; add(box(0.088, 0.04, 0.26), WHITE, -0.63 + i * 0.097, 0.77, 0.33); if (![2, 6, 13].includes(i)) add(box(0.045, 0.04, 0.16), INK, -0.58 + i * 0.097, 0.8, 0.27); }
        for (const x of [-0.66, 0.66]) add(box(0.1, 0.7, 0.1), 0x4a2918, x, 0.33, 0.42); add(cyl(0.2, 0.2, 0.08, 10), 0x7a2f2a, 0.1, 0.52, 1.0); add(cyl(0.05, 0.12, 0.5, 6), INK, 0.1, 0.25, 1.0);
        for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.1, 0.5, 4), 0x5f7f3a, -0.6 + i * 0.2, 1.42, -0.1, [(dice() - 0.5), 0, (dice() - 0.5)]); add(lump(0.3), MOSS, -0.6, 1.25, -0.1, [0, 0, 0], [1.2, 0.35, 0.8]);
      },
      bottletree() {                                               // a dead tree with a coloured bottle on every branch
        add(cyl(0.09, 0.16, 2.6, 6), OLD, 0, 1.25, 0); const cols = [0x2f5fc0, 0x3f8f5a, 0xb5651d, 0x7fc4d8, 0x8a3fa0];
        for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 1.0 + i * 0.105, l = 1.05 - i * 0.035, ux = Math.cos(a), uz = Math.sin(a); add(cyl(0.025, 0.045, l, 4), OLD, ux * l * 0.42, y + l * 0.27, uz * l * 0.42, [uz * 0.95, 0, -ux * 0.95]); add(cyl(0.05, 0.065, 0.3, 7), cols[i % 5], ux * l * 0.9, y + l * 0.62, uz * l * 0.9, [uz * 0.95, 0, -ux * 0.95]); }
      },
      plantbike() {                                                // an old roadster painted white, geraniums in its baskets
        const t = (x0, y0, x1, y1, c = WHITE) => add(cyl(0.022, 0.022, Math.hypot(x1 - x0, y1 - y0), 5), c, (x0 + x1) / 2, (y0 + y1) / 2, 0, [0, 0, Math.atan2(y1 - y0, x1 - x0) - 1.5708]);
        for (const x of [-0.53, 0.53]) { add(new THREE.TorusGeometry(0.33, 0.025, 5, 18), WHITE, x, 0.36, 0); for (let i = 0; i < 4; i++) add(box(0.64, 0.01, 0.01), WHITE, x, 0.36, 0, [0, 0, i * 0.785]); }
        t(-0.53, 0.36, -0.1, 0.32); t(-0.1, 0.32, -0.22, 0.9); t(-0.53, 0.36, -0.2, 0.8); t(-0.1, 0.32, 0.36, 0.78); t(-0.2, 0.78, 0.35, 0.86); t(0.53, 0.36, 0.34, 1.0);
        add(box(0.26, 0.07, 0.15), WOOD, -0.24, 0.95, 0); add(box(0.05, 0.04, 0.6), WHITE, 0.3, 1.03, 0);
        for (const [x, y] of [[0.62, 0.86], [-0.6, 0.78]]) { add(box(0.36, 0.24, 0.42), 0xa9824f, x, y, 0); for (let i = 0; i < 9; i++) add(lump(0.075), [0xd7263d, 0xf07fa0, 0x4f7f3a][i % 3], x - 0.13 + (i % 3) * 0.13, y + 0.18 + dice() * 0.08, -0.14 + Math.floor(i / 3) * 0.14); }
      },
      whalebone() {                                                // a whale's two jawbones set up as an arch, a vertebra to sit on
        for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { const a = i * 0.2, x = sx * Math.cos(a * 1.1) * 1.5, y = i * 0.62 + 0.25; add(cyl(0.17 - i * 0.012, 0.2 - i * 0.012, 0.72, 7), i % 2 ? 0xe6dfcc : 0xded6c0, x, y + (i ? 0 : drop(sx * 1.5, 0)), 0, [0, 0, sx * (0.05 + i * 0.09)]); }
        for (const [x, z] of [[2.3, 0.9], [-2.2, 1.1]]) { const g = drop(x, z); add(cyl(0.3, 0.32, 0.42, 9), 0xe6dfcc, x, g + 0.2, z); for (let k = 0; k < 3; k++) add(box(0.5, 0.07, 0.2), 0xded6c0, x + Math.cos(k * 2.1) * 0.4, g + 0.25, z + Math.sin(k * 2.1) * 0.4, [0, -k * 2.1, 0]); }
      },
      balanced() {                                                 // a boulder the size of a house on a waisted stone foot, banded like the cliffs
        const tiers = [[3.1, 2.5, 1.5, SAND2], [2.4, 1.9, 1.5, SAND], [1.8, 1.35, 1.6, 0x8f4a2c], [1.35, 1.0, 1.5, SAND], [0.95, 1.15, 1.2, SAND2]]; let y = -0.5;
        for (const [r0, r1, h, col] of tiers) { add(cyl(r1, r0, h, 9), col, (dice() - 0.5) * 0.15, y + h / 2, 0, [0, dice() * 3, 0], [1.15, 1, 0.95]); y += h; }
        add(lump(3), SAND, 0.5, y + 1.9, 0, [0.2, 0.5, 0.12], [1.25, 0.78, 1]); add(lump(2.4), SAND2, -0.7, y + 3.1, 0.2, [0.9, 1.2, 0.1], [1.2, 0.62, 1]);
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + dice(), r = 3.4 + dice() * 1.2, x = Math.cos(a) * r, z = Math.sin(a) * r; add(lump(0.3 + dice() * 0.45), i % 2 ? SAND : SAND2, x, drop(x, z) + 0.15, z, [dice() * 3, dice() * 3, 0]); }
      },
      dino() {                                                     // a roadside concrete long-neck, its pink paint fading, nose toward the trail
        const P = 0xe58a9a, P2 = 0xc96f84, spine = (pts, col) => { for (let i = 1; i < pts.length; i++) { const [y0, z0, r0] = pts[i - 1], [y1, z1, r1] = pts[i], l = Math.hypot(y1 - y0, z1 - z0); add(cyl(r1, r0, l + 0.12, 9), col, 0, (y0 + y1) / 2, (z0 + z1) / 2, [Math.atan2(z1 - z0, y1 - y0), 0, 0]); } };
        add(new THREE.SphereGeometry(1.35, 10, 7), P, 0, 2.7, -0.4, [0, 0, 0], [0.95, 0.95, 1.55]); add(new THREE.SphereGeometry(1.2, 10, 6), 0xf0b9bf, 0, 2.45, -0.4, [0, 0, 0], [0.85, 0.9, 1.5]);
        spine([[3.0, 1.0, 0.75], [4.2, 1.8, 0.55], [5.7, 2.4, 0.42], [7.0, 2.7, 0.36], [7.7, 3.1, 0.34]], P); spine([[2.8, -2.0, 0.75], [2.0, -3.3, 0.45], [1.2, -4.6, 0.25], [0.9, -5.9, 0.08]], P);
        add(new THREE.SphereGeometry(0.45, 9, 6), P, 0, 7.75, 3.45, [0.15, 0, 0], [0.85, 0.75, 1.45]); add(box(0.5, 0.05, 0.4), 0x7a3f4c, 0, 7.6, 3.95);
        for (const x of [-1, 1]) { add(new THREE.SphereGeometry(0.11, 7, 5), WHITE, x * 0.33, 7.98, 3.55); add(new THREE.SphereGeometry(0.06, 6, 4), INK, x * 0.41, 7.99, 3.6); for (const z of [0.9, -1.6]) { const g = drop(x * 0.85, z); add(cyl(0.42, 0.36, 2.4 - g, 8), P, x * 0.85, 1.2 + g / 2, z); add(cyl(0.42, 0.46, 0.25, 8), P2, x * 0.85, g + 0.12, z); } }
        for (let i = 0; i < 9; i++) add(lump(0.24), P2, (i % 3 - 1) * 0.5, 3.8 - (i % 3 !== 1 ? 0.2 : 0), 0.7 - i * 0.28, [0, 0, 0], [1, 0.4, 1]);
        add(box(1.6, 0.7, 0.08), WHITE, 1.9, 1.3, 1.9, [0, 0.3, 0]); add(box(1.2, 0.09, 0.1), 0xd7263d, 1.9, 1.42, 1.9, [0, 0.3, 0]); add(box(0.8, 0.07, 0.1), INK, 1.9, 1.2, 1.9, [0, 0.3, 0]); add(cyl(0.05, 0.05, 1.2, 5), WOOD, 1.9, 0.5, 1.88);
      },
      saucer() {                                                   // a flying saucer on its edge in the slab, a hatch open and a ladder down
        const t = [0.32, 0, 0.2], up = new THREE.Euler(...t), at = (x, y, z) => { const v = new THREE.Vector3(x, y, z).applyEuler(up); return [v.x, v.y + 1.35, v.z]; };
        add(cyl(1.6, 4.2, 0.95, 20), 0xc3cbd0, ...at(0, 0.45, 0), t); add(cyl(4.2, 1.9, 0.8, 20), 0x949fa6, ...at(0, -0.42, 0), t); add(cyl(4.26, 4.26, 0.16, 20), 0x5c6870, ...at(0, 0, 0), t);
        add(new THREE.SphereGeometry(1.45, 12, 6, 0, 6.283, 0, 1.57), 0x8fd4c0, ...at(0, 0.9, 0), t);
        for (let i = 0; i < 12; i++) { const a = i * 0.5236; add(new THREE.SphereGeometry(0.16, 6, 4), i % 3 ? 0xffd76a : 0xe0533a, ...at(Math.cos(a) * 3.35, 0.42, Math.sin(a) * 3.35)); }
        for (let i = 0; i < 9; i++) { const a = -2.4 + i * 0.32 + dice() * 0.1, r = 3.6 + dice() * 0.8, x = Math.cos(a) * r, z = Math.sin(a) * r; add(lump(0.35 + dice() * 0.45), i % 2 ? SAND : SAND2, x, drop(x, z) + 0.15, z, [dice() * 3, dice() * 3, 0]); }
        for (const x of [-0.25, 0.25]) add(cyl(0.03, 0.03, 2.2, 5), 0xd9dcdf, 1.2 + x, 0.75, 4.05, [-0.5, 0, 0]); for (let i = 0; i < 5; i++) add(box(0.5, 0.04, 0.05), 0xd9dcdf, 1.2, 0.1 + i * 0.36, 4.35 - i * 0.2);
      },
      redscreen() {                                                  // a drive-in's screen on its timber frame, three speaker posts and a row of folding chairs before it
        add(box(9, 4.8, 0.2), 0xf6f3ea, 0, 4.9, -1.2); add(box(9.4, 0.22, 0.3), 0x3f6f7a, 0, 7.4, -1.2); add(box(9.4, 0.22, 0.3), 0x3f6f7a, 0, 2.42, -1.2);
        for (const x of [-4, -1.4, 1.4, 4]) { const g = drop(x, -1.4), h = 7.2 - g; add(box(0.24, h, 0.24), WOOD, x, g + h / 2, -1.45); const k = drop(x, -3.6); add(box(0.16, 6.4, 0.16), OLD, x, 2.7 + k / 2, -2.6, [0.4, 0, 0]); }
        for (const [w, x, c] of [[1.4, -3.4, 0xe0533a], [1.4, -1.7, 0xf0b13a], [1.4, 0, 0xe0533a], [1.4, 1.7, 0xf0b13a], [1.4, 3.4, 0xe0533a]]) add(box(w, 0.75, 0.14), c, x, 7.95, -1.2);
        for (const x of [-2.4, 0, 2.4]) { const g = drop(x, 3); add(cyl(0.05, 0.07, 1.2, 6), STONE, x, g + 0.6, 3); add(box(0.24, 0.3, 0.16), 0x9aa39c, x - 0.16, g + 1.05, 3); add(box(0.24, 0.3, 0.16), 0x9aa39c, x + 0.16, g + 1.05, 3); }
        for (const [x, c] of [[-1.5, 0x2f7f92], [-0.85, 0xd9603a], [0.9, 0xe0b13a]]) { const g = drop(x, 2); add(box(0.5, 0.05, 0.45), c, x, g + 0.42, 2); add(box(0.5, 0.45, 0.05), c, x, g + 0.7, 2.24, [0.15, 0, 0]); for (const d of [-0.2, 0.2]) add(cyl(0.015, 0.015, 0.44, 4), 0xd9dcdf, x + d, g + 0.2, 2); }
      },
      ribs() {                                                     // a long-dead giant's ribs standing out of the rock, ridden through; `w` metres between them
        const w = (s.w ?? 3) / 2 + 0.7, bone = s.tin ? [0x9aa3a9, 0x868f96, 0x7c858c] : [0xe9dfc6, 0xdccfae, 0xd6c8a4];   // tin: an airship's
        for (let i = 0; i < 6; i++) { const z = (i - 2.5) * 1.5, k = 1 - Math.abs(i - 2.3) * 0.09, top = 3.9 * k + 0.3; for (const sx of [-1, 1]) { const g = drop(sx * w * k, z); let px = sx * w * k * 0.92, py = g - 0.2;
          for (const [fx, fy] of [[1.12, 0.3], [1.1, 0.62], [0.8, 0.88], [0.3, 1]]) { const x = sx * w * k * fx, y = g + (top - g) * fy, l = Math.hypot(x - px, y - py); add(cyl(0.11, 0.15, l + 0.08, 6), bone[i % 2 ? 0 : 1], (x + px) / 2, (y + py) / 2, z, [0, 0, Math.atan2(y - py, x - px) - 1.5708]); px = x; py = y; } }
          add(lump(0.36 * k + 0.08), bone[2], 0, top + 0.1, z, [0, dice(), 0], [1, 0.9, 1.35]); }
      },
      tracks() {                                                   // three-toed prints as long as a wheel, pressed in the slab, walking off
        for (let i = 0; i < 6; i++) { const x = (i % 2 ? 0.42 : -0.42), z = -3 + i * 1.2, y = drop(x, z) + 0.03; add(cyl(0.2, 0.2, 0.04, 8), 0x7d3f28, x, y, z - 0.12); for (const d of [-0.45, 0, 0.45]) add(new THREE.ConeGeometry(0.09, 0.42, 5), 0x7d3f28, x + Math.sin(d) * 0.3, y, z + 0.02 + Math.cos(d) * 0.26, [1.5708, d, 0].map((v, j) => j === 0 ? 1.5708 : j === 2 ? -d : 0), [1, 1, 0.3]); }
        add(box(0.7, 0.45, 0.05), WHITE, 1.5, drop(1.5, 0) + 0.8, 0, [-0.5, 0, 0]); add(box(0.5, 0.05, 0.06), INK, 1.5, drop(1.5, 0) + 0.86, 0, [-0.5, 0, 0]); add(cyl(0.04, 0.04, 0.8, 5), WOOD, 1.5, drop(1.5, 0) + 0.4, -0.02);
      },
      tinaja() {                                                   // a pothole worn in the slab, still full of last week's rain, with reeds and a frog's worth of shade
        add(cyl(1.5, 1.4, 0.1, 14), SAND2, 0, 0.04, 0, [0, 0, 0], [1.25, 1, 0.9]); add(cyl(1.2, 1.2, 0.02, 14), WATER, 0, 0.1, 0, [0, 0, 0], [1.25, 1, 0.9]);
        for (let i = 0; i < 9; i++) { const a = i * 0.7 + dice() * 0.3, x = Math.cos(a) * 1.75, z = Math.sin(a) * 1.35; add(lump(0.2 + dice() * 0.22), i % 2 ? SAND : SAND2, x, drop(x, z) + 0.1, z, [dice() * 3, dice() * 3, 0], [1, 0.6, 1]); }
        for (let i = 0; i < 8; i++) add(new THREE.ConeGeometry(0.03, 0.8 + dice() * 0.4, 4), 0x6f9a4a, -1.1 + dice() * 0.35, 0.45, -0.5 + dice() * 0.4, [(dice() - 0.5) * 0.4, 0, (dice() - 0.5) * 0.4]);
      },
      tyrefence() {                                                // a ranch fence hung with dead tyres; c 1: with hubcaps and chainrings
        for (const x of [-2.4, -0.8, 0.8, 2.4]) add(box(0.13, 1.5, 0.13), 0x8a7a66, x, drop(x, 0) + 0.6, 0, [0, 0, (dice() - 0.5) * 0.1]);
        for (const y of [0.55, 1.1]) for (const x of [-1.6, 0, 1.6]) add(box(1.65, 0.12, 0.05), 0x9a8a74, x, (drop(x - 0.8, 0) + drop(x + 0.8, 0)) / 2 + y, 0.06, [0, 0, Math.atan2(drop(x + 0.8, 0) - drop(x - 0.8, 0), 1.6)]);
        for (let i = 0; i < 8; i++) {
          const x = -2.25 + i * 0.64, y = drop(x, 0) + 0.78 + dice() * 0.12;
          if (s.c) { const r = 0.16 + dice() * 0.1; add(cyl(r, r, 0.05, 12), i % 3 ? 0xc9ccd0 : 0xb08a3a, x, y + 0.15, 0.13, [1.57, 0, 0]); add(cyl(r * 0.4, r * 0.4, 0.06, 8), i % 2 ? 0x8f949a : INK, x, y + 0.15, 0.14, [1.57, 0, 0]); }
          else add(new THREE.TorusGeometry(0.31, 0.032, 5, 14), i % 4 === 1 ? 0xb99a63 : INK, x, y, 0.14 + (i % 2) * 0.05, [0, 0, 0], [1, 1 + dice() * 0.08, 1]);
        }
      },
    };
    (kinds[s.k] || islandKinds({ add, box, cyl, lump, drop, dice, s })[s.k] || kinds.cairn)();
    const build = (...parts) => { const g = new THREE.BufferGeometry(); ['position', 'normal', 'color'].forEach((n, i) => g.setAttribute(n, new THREE.Float32BufferAttribute(parts[i], 3))); return new THREE.Mesh(g, material); };
    const mesh = build(...(still ?? [pos, nor, col]));
    mesh.position.set(s.x, y0, s.z); mesh.rotation.y = s.a; mesh.scale.setScalar(big); mesh.castShadow = true; mesh.userData.far = FAR.has(s.k);
    if (still) { mesh.userData.sight = s; const sails = mesh.userData.sails = build(pos, nor, col); sails.position.set(...hub); sails.castShadow = true; sails.userData.far = mesh.userData.far; mesh.add(sails); }
    return mesh;
  });
}
