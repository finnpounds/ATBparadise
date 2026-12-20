// Sights (world.SIGHTS; a made-up map's places.sights): landmarks to come across, each drawn as one mesh of flat-shaded
// boxes, cylinders and lumps with its colours in the vertices, so a sight is one draw call and every sight shares one
// material. Looks only: nothing here is solid. `ground(x, z)` is the land's height; a sight sits on the ground at its
// middle, and a gate's posts each stand on the ground where they are.
import * as THREE from 'three';

const RED = 0xc8372d, INK = 0x26221f, STONE = 0x8d8d86, MOSS = 0x6f7f5c, SAND = 0xc46a3c, SAND2 = 0xa9532e, WOOD = 0x6b4a2f, OLD = 0x4a3b2c,
  WHITE = 0xf1eee6, BRONZE = 0x5c7a66, GRANITE = 0x9a958c, COPPER = 0x4f8f7a, WATER = 0x5aa6c8, GLASS = 0xffe9a0, RUST = 0x2b2b2e;

export function buildSights(SIGHTS, ground) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  return SIGHTS.map(s => {
    const pos = [], nor = [], col = [], y0 = ground(s.x, s.z), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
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
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r0, r1, h, n = 8) => new THREE.CylinderGeometry(r0, r1, h, n), lump = r => new THREE.DodecahedronGeometry(r, 0);
    // The ground at a spot given in the sight's own x (across) and z (along), relative to its middle.
    const drop = (x, z) => ground(s.x + x * ca + z * sa, s.z - x * sa + z * ca) - y0;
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
      anchor() {
        const lean = [0.5, 0, 0.25];
        add(cyl(0.07, 0.09, 2.4, 6), RUST, 0, 1.0, 0, lean); add(box(1.5, 0.12, 0.12), RUST, 0.2, 1.85, 0.45, [0, 0.5, 0.2]);
        add(new THREE.TorusGeometry(0.75, 0.08, 5, 10, Math.PI), RUST, -0.22, 0.42, -0.42, [0.5 + Math.PI, Math.PI / 2 + 0.1, 0]);
        add(new THREE.TorusGeometry(0.17, 0.04, 5, 10), RUST, 0.3, 2.12, 0.6, [0.5, 0.4, 0]);
        add(lump(0.5), STONE, -0.3, 0.1, -0.5, [1, 2, 0], [1.2, 0.5, 1]);
      },
    };
    (kinds[s.k] || kinds.cairn)();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(s.x, y0, s.z); mesh.rotation.y = s.a; mesh.castShadow = true;
    return mesh;
  });
}
