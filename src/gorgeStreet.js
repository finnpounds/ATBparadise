// Bothsides, Obergrat on The Big Ring (Finn, 2026-12-29, of the drawing: "These are all awesome to do them."): the gorge at the end of the village street was a ditch nobody crossed. Now its walls are stone and stand up straight, 70 ft down
// to the stream, chalets face each other over it, and three bridges tie the two sides together: stone at the end of the street, rope to the north, stone to the south. The village's hay cart (towns.js) stood at the bottom before and stands there still; the south bridge keeps clear of it. The stream goes over the edge into the valley.
// The shape of the ground is GORGE, asked by world.js for every spot in its box (world.setGround); the rest is data, as for the other centers (centers.js). gorgeMesh.js draws the rock. docs/centers.md.
// The names, the people and their words are Claude's, not judged by Finn.
const PI = Math.PI, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * cl(t), soft = t => { t = cl(t); return t * t * (3 - 2 * t); };
export const TOP = 203.2, HALF = 8.5, FOOT = 7.6, HEAD = -834, MOUTH = -762, WEST = -479.5, EAST = -449.5, PATH = [15.5, 14.5];      // the rims, how far apart their edges are and the walls' feet; the gorge's two ends; the fronts of the houses; and how far the paving goes each side
export const mid = z => -464 + 0.7 * Math.sin((z + 800) * 0.09), bed = z => 188 - 9 * cl((z - HEAD) / (MOUTH - HEAD));      // the middle of it, and the stream's bed
const span = (v, a, b, e, f = e) => Math.min(soft((v - a + e) / e), soft((b + f - v) / f));      // 1 from a to b, and off to nothing over e and f
export function lay(x, z, h) {
  const q = x - mid(z), d = Math.abs(q), level = q < 0 ? Math.min(span(z, -823, -772, 8, 9), soft((x + 498.5) / 9)) : Math.min(span(z, -834, -758, 6, 6), soft((-436 - x) / 5));
  const rim = h + (TOP - h) * level, cut = span(z, HEAD, MOUTH, 8, 5); if (d >= HALF || !cut) return rim;
  const y = bed(z) + 1.1 * (d / FOOT) ** 2; return mix(rim, d < FOOT ? y : mix(y, rim, (d - FOOT) / (HALF - FOOT)), cut);
}
export const GORGE = {
  box: [-499, -843, -436, -751],
  at: (x, z, h) => lay(x, z, h), deck: () => null,
  surface(x, z) { const q = x - mid(z); return z < HEAD || z > MOUTH + 4 || q < -PATH[0] || q > PATH[1] || q < 0 && (z < -824 || z > -771) && q < -HALF ? null : Math.abs(q) < HALF ? 'rock' : 'gravel'; },
  sunk(x, z, cell) { const q = x - mid(z), e = cell > 1 ? cell * 1.1 : 0.7; return q > e - PATH[0] && q < PATH[1] - e && z > HEAD - 6 + e && z < MOUTH + 4 - e ? 32 : 0; },
};

// ---------- what stands there ----------
const kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'boots', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
const LARCH = [0x8a5a36, 0x9c6a40, 0x7a4c30, 0xa87848], GREEN = 0x3f5a3a; let k = 0;
const chalet = (side, z, more) => { const n = k++; return { x: side < 0 ? WEST - 4 : EAST + 4, z, a: -side * PI / 2, w: 9.2, d: 8, h: n % 2 ? 6.4 : 5.8, y: TOP + 0.05, floors: 2, wall: LARCH[n % 4], trim: 0xf4ead2, roof: 0x4a3a32, rise: n % 3 ? 3.2 : 3.7, style: 'chalet', shop: true, board: GREEN, skirt: 3, ...more }; };
const houses = [
  chalet(-1, -816.4, { name: 'HIGH STRUNG', under: 'rope, wool, mittens on a string' }), chalet(-1, -805.6), chalet(-1, -793.6, { name: 'GORGE YOURSELF', under: 'dumplings, mostly', board: 0x8a3a2c }), chalet(-1, -782.8),
  chalet(1, -829), chalet(1, -788, { name: 'GAP YEAR', under: 'coffee, and where have you been', board: 0x3f5a78 }), chalet(1, -763),
];
export const BRIDGES3 = [{ z: -798.5, hw: 1.9, stone: 1 }, { z: -819.4, hw: 1.5, stone: 0 }, { z: -779, hw: 1.7, stone: 1 }];      // the three, north to south by their middles; the rope one is planks
const rails = [], ends = z => [mid(z) - HALF - 1.4, mid(z) + HALF + 1.4], EDGE = HALF + 0.35;
export const LAND = 3, NECK = 4.6;      // each bridge widens by this much each side where it lands, over this last bit of the gorge
for (const { z, hw } of BRIDGES3) for (const s of [-1, 1]) { const m = mid(z), v = s * (hw - 0.12), w = s * (hw + LAND - 0.12); rails.push([m - NECK, z + v, m + NECK, z + v]); for (const e of [-1, 1]) rails.push([m + e * NECK, z + v, m + e * (EDGE + 0.05), z + w]); }
for (const s of [-1, 1]) {      // along the rims, but for where the bridges come to them
  let z = s < 0 ? -824 : HEAD - 1; const run = to => { const n = Math.max(1, Math.round((to - z) / 3.2)); for (let i = 0; i < n; i++) { const a = z + (to - z) * i / n, b = z + (to - z) * (i + 1) / n; rails.push([mid(a) + s * EDGE, a, mid(b) + s * EDGE, b]); } };
  for (const c of [...BRIDGES3].sort((a, b) => a.z - b.z)) { if (c.z - c.hw - LAND - z > 1) run(c.z - c.hw - LAND + 0.1); z = c.z + c.hw + LAND - 0.1; } run(s < 0 ? -770 : MOUTH + 3);
}
export const BOTHSIDES = {
  id: 'bothsides', map: 'fourwinds', name: 'Bothsides', mid: [-464, -798], r: 62, icon: '🌉', color: '#3f6a4a', mark: [-464, -798.5], ground: GORGE, railColor: 0x5a4030,
  floors: BRIDGES3.flatMap(({ z, hw, stone }) => { const [a, b] = ends(z), f = (a, b, hw, up) => ({ x: (a + b) / 2, z, s: 1, c: 0, hw, hd: (b - a) / 2, y: TOP + up, fall: 0, deep: stone ? 0.8 : 0.12, color: stone ? 0xa9a598 : 0x9a7450 }); return [f(a, b, hw, 0.04), f(a, a + 5.2, hw + LAND, 0.03), f(b - 5.2, b, hw + LAND, 0.03)]; }),
  rails, solids: [], houses,
  treads: [{ surface: 'gravel', half: 1.9, pts: [-438, -799, -445, -798.8, -452, -798.5] }],
  clear: [[-464, -838, -464, -756, 11], [-480, -818, -480, -781, 10.5], [-448.4, -829, -448.4, -761, 7.4]],
  lamps: [[-473.6, -811], [-473.6, -788], [-453.9, -806], [-453.9, -785.8], [-453.9, -768]],
  seats: [[-474.2, -806.4, PI / 2], [-474.2, -791.4, PI / 2], [-453.6, -811.4, -PI / 2], [-453.6, -791.6, -PI / 2]],
  harbour: null,
  laps: [
    { name: 'over the bridges, both sides', pts: [[-430, -799], [-440, -798.8], [-452, -798.5], [-464, -798.5], [-471.4, -798.9], [-475.2, -801], [-477, -804.6], [-477.2, -815], [-475.6, -818.6], [-471.8, -820], [-464, -819.4], [-456.4, -820], [-452.6, -818.6], [-451.2, -815], [-451.4, -804], [-451.4, -794], [-451.2, -783.4], [-452.6, -779.8], [-456.4, -778.4], [-464, -779], [-471.8, -778.4], [-475.6, -779.8], [-477.2, -783.4], [-477.2, -793]] },
  ],
  folk: [
    { id: 'vreni', n: 'Vreni', x: WEST + 1.1, z: -795.6, a: PI / 2, sign: 'Gorge Yourself', kit: kit({ head: 'bandana', top: 'tee-cream', bottoms: 'overalls' }), look: look({ hair: 'bun', hairColor: 'blond', height: 166 }), say: ['The other side says ours are heavy. The other side can walk over and say it.', 'The hay cart down there is theirs. They say it’s ours.'] },
    { id: 'annagret', n: 'Annagret', x: WEST + 1.1, z: -814.4, a: PI / 2, sign: 'High Strung', kit: kit({ head: 'pom-beanie', top: 'wool-sweater', bottoms: 'work-pants', eyes: 'wire-specs' }), look: look({ hair: 'long', hairColor: 'grey', height: 170 }), say: ['I tied that bridge. Go over it, I’ll watch your face.', 'It holds a cow. We checked. The cow was fine about it.'] },
    { id: 'luzi', n: 'Luzi', x: EAST - 1.1, z: -790, a: -PI / 2, sign: 'Gap Year', kit: kit({ head: 'cap', top: 'fair-isle', bottoms: 'jeans-rolled' }), look: look({ skin: 4, hair: 'curly', hairColor: 'black', height: 181 }), say: ['I went right round the world. Then I came back over the bridge.', 'Coffee’s better on this side. Don’t tell Vreni.'] },
  ],
  strolls: [[[-476.6, -803], [-476.8, -811], [-475, -815]], [[-451.4, -806], [-451.2, -814], [-452.6, -824]], [[-452, -785], [-451.6, -772], [-452.6, -764]]],
};
