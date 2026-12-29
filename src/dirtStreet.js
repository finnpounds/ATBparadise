// Tumbledown, Paradise Valley (Finn, 2026-12-29, of six main streets drawn: "and these cities are good - honestly there could be more like this"): a street that was never paved, because the first people to live on it had bicycles. Five rollers go down the middle
// between two rows of shops with false fronts and a boardwalk under a porch, and at the bottom it goes round an old cottonwood inside one long bank, and out toward the Pump Track.
// The shape of the ground is GROUND, asked by world.js for every spot in its box (world.setGround); the rest is data, as for the other centers (centers.js). dirtMesh.js draws the ground. docs/centers.md.
// The names, the people and their words are Claude's, not judged by Finn.
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, PI = Math.PI;
export const X = -112, Z0 = 163.5, Z1 = 264, Y = 21.3, TREE = [X, 236], ROLL = [174, 214], WAVE = 8, HIGH = 0.72;      // the middle of the street, its two ends (Main Street, and the way out to the Pump Track), how high it is, the cottonwood, and the rollers: from where to where, how long and how high
export const wide = z => z < 211 ? 18 : z < 236 ? 18 + 7 * ss(211, 226, z) : 25 - 20 * ss(243, 263, z);              // how far out its ground goes
const bank = (x, z) => { const dx = x - TREE[0], dz = z - TREE[1], r = Math.hypot(dx, dz); return r < 9 || r > 16.5 ? 0 : 2 * ss(9.6, 13.2, r) * (1 - ss(13.9, 16.4, r)) * ss(3.6, 8.5, Math.abs(dx)); };      // open at the top, where the street comes in, and at the bottom, where it goes out
const roll = (x, z) => z < ROLL[0] || z > ROLL[1] ? 0 : HIGH / 2 * (1 - Math.cos((z - ROLL[0]) / WAVE * PI * 2)) * (1 - ss(3.3, 5.2, Math.abs(x - X)));
export const shape = (x, z) => bank(x, z) + roll(x, z);
export const ridden = (x, z) => { const r = Math.hypot(x - TREE[0], z - TREE[1]); return r > 6.4 && r < 14 || r >= 14 && Math.abs(x - X) < 3.8; };      // where the wheels go, and it is worn red
const part = (x, z) => (1 - cl((Math.abs(x - X) - wide(z)) / 2.6)) * ss(Z0, Z0 + 4, z) * (1 - ss(Z1 - 5, Z1, z));
export const GROUND = {
  box: [X - 29, Z0 - 1, X + 29, Z1 + 1],
  at(x, z, h) { const k = part(x, z); return k > 0 ? h + (Y + shape(x, z) - h) * k : h; },
  deck() { return null; },
  surface(x, z) { return z < Z0 + 1 || z > Z1 || Math.abs(x - X) > wide(z) + 1 ? null : 'dirt'; },
  sunk(x, z, cell) { const m = cell > 1 ? cell * 1.1 : 0.6; return z > Z0 + m && z < Z1 - m && Math.abs(x - X) < wide(z) + 2.6 - m && Math.abs(x - X) < wide(z + 2) + 2.6 - m ? 12 : 0; },
};

const kit = o => ({ head: 'none', socks: 'none', shoes: 'docs', ...o }), look = o => ({ skin: 4, hair: 'short', hairColor: 'black', beard: 'none', height: 172, ...o });
const PAINT = [0xc9573a, 0xe3b04b, 0x4f8f95, 0xe9ddc3, 0xd98a72, 0x8fa35a, 0xb8663f];
export const WALK = { x0: 6.1, x1: 9.5, z0: 172, z1: 206.4, up: 0.3 };        // the boardwalks: how far out from the middle, from where to where, and how high
let k = 0; const put = (x, z, a, more) => ({ x, z, a, w: 9.6, d: 7.6, h: 3.9, y: Y + WALK.up - 0.05, floors: 1, wall: PAINT[k++ % 7], trim: 0xf6ecd6, roof: 0x8a5a3c, rise: 1.5, style: 'false', skirt: 1.2, shop: true, board: 0x4a2b1c, ink: 0xfff0d0, ...more }), row = (s, z, more) => put(X + s * 13.3, z, -s * PI / 2, more);
const round = (deg, more) => { const a = deg * PI / 180, x = TREE[0] + Math.sin(a) * 21.4, z = TREE[1] + Math.cos(a) * 21.4; return put(x, z, a + PI, { y: Y + 0.1, w: 8.6, d: 6.6, ...more }); };

export const TUMBLE = {
  id: 'tumble', map: 'paradise', name: 'Tumbledown', mid: [X, 214], r: 60, icon: '🌳', color: '#c8683a', mark: [X, 200], ground: GROUND,
  floors: [-1, 1].flatMap(s => { const x = X + s * (WALK.x0 + WALK.x1) / 2, hw = (WALK.x1 - WALK.x0) / 2, f = (z, hd, y, fall) => ({ x, z, s: 0, c: 1, hw, hd, y, fall, deep: 0.3, color: 0x9a6b43 }); return [f((WALK.z0 + WALK.z1) / 2, (WALK.z1 - WALK.z0) / 2, Y + WALK.up, 0), f(WALK.z0 - 1, 1, Y + WALK.up / 2, -WALK.up / 2), f(WALK.z1 + 1, 1, Y + WALK.up / 2, WALK.up / 2)]; }),
  treads: [{ surface: 'dirt', half: 8, pts: [X, 168, X, 254] }, { surface: 'dirt', half: 2, pts: [X, 257, X - 1, 266, -108, 276, -101, 286, -93, 296] }],
  clear: [[X, 165, X, 206, 20], [X, 214, X, 244, 27], [X, 244, X, 262, 12], [X, 262, -101, 286, 3]],
  solids: [{ x: TREE[0], z: TREE[1], a: PI / 4, w: 1.7, d: 1.7 }, ...[-1, 1].flatMap(s => [173, 178.6, 184.2, 189.8, 195.4, 201, 205.6].map(z => ({ x: X + s * (WALK.x0 + 0.15), z, a: 0, w: 0.2, d: 0.2 })))],
  houses: [row(-1, 178), row(-1, 189.2, { name: 'TUBES & TACOS', under: 'patches while you eat' }), row(-1, 200.4), row(1, 178, { h: 6.4, floors: 2 }), row(1, 189.2, { name: 'HAT TRICK', under: 'hats, mostly brims' }), row(1, 200.4), round(97), round(48, { name: 'THE LONG ROOTS', under: 'cold things in the shade' }), round(-48)],
  lamps: [[X - 5.4, 170.4], [X + 5.4, 170.4], [X - 5.6, 209.4], [X + 5.6, 209.4], [X - 6, 254], [X + 6, 254]],
  seats: [0, 1, 2, 3].map(i => { const a = PI / 4 + i * PI / 2; return [TREE[0] + Math.sin(a) * 3.2, TREE[1] + Math.cos(a) * 3.2, a]; }),                          // round the tree, looking out at whoever goes by
  harbour: null,
  laps: [
    { name: 'down the rollers, round the cottonwood and back up', pts: [[X, 162], [X, 172], [X, 214], [X + 2, 220], [X + 7.4, 226.5], [X + 10.6, 236], [X + 7.6, 244], [X, 247], [X - 7.6, 244], [X - 10.6, 236], [X - 7.4, 226.5], [X - 2, 220], [X, 214], [X, 172]] },
    { name: 'along the boardwalk', pts: [[X - 7.3, 166], [X - 7.6, 172], [X - 7.6, 206], [X - 7, 212], [X - 3, 220]] },
    { name: 'out to the Pump Track', pts: [[X + 10.4, 236], [X + 7.6, 244], [X + 2, 250], [X, 257], [X - 1, 266], [-108, 276], [-101, 286], [-94, 295]] },
  ],
  folk: [
    { id: 'odalys', n: 'Odalys', x: X - 8.6, z: 192.4, a: PI / 2, sign: 'Tubes & Tacos', kit: kit({ head: 'bandana', top: 'tee-mustard', bottoms: 'overalls' }), look: look({ hair: 'bun', height: 163 }), say: ['Flat? Sit. Taco first, then the patch. That order.', 'We don’t mix up the glue and the crema anymore.'] },
    { id: 'harlan', n: 'Harlan', x: X + 8.6, z: 192.4, a: -PI / 2, sign: 'Hat Trick', kit: kit({ head: 'straw-hat', top: 'tee-rust', bottoms: 'work-pants' }), look: look({ skin: 2, hairColor: 'grey', beard: 'full', height: 185 }), say: ['The county offered to pave it. We said, over which bump?', 'Pump, don’t pedal. That goes for most things.'] },
    { id: 'marlow', n: 'Marlow', x: TREE[0] + Math.sin(48 * PI / 180) * 16.9 + 1.6, z: TREE[1] + Math.cos(48 * PI / 180) * 16.9 - 1.6, a: 48 * PI / 180 + PI, sign: 'The Long Roots', kit: kit({ top: 'tee-cream', bottoms: 'jorts-knee' }), look: look({ skin: 5, hair: 'curly', height: 174 }), say: ['That tree’s a hundred and thirty. The street goes round it, not the other way about.', 'High on the bank, low on the way out.'] },
  ],
  strolls: [[[X - 7.9, 176], [X - 7.9, 187]], [[X + 7.9, 196], [X + 7.9, 204.6]], [[TREE[0] - 4.6, 234], [TREE[0] - 4.6, 238]]],
};
