// The Underhang, Redrock on The Big Ring (Finn, 2026-12-29, of the drawing: "These are all awesome to do them."): houses on the canyon's floor, 184 ft below the rim and the town up there. The way down is a road cut into the wall
// round a bend of the canyon in three long legs, each under the last; the lowest runs out over the houses on a brow of stone, so you ride down over their roofs, land by the river and turn round to find them under it.
// The shape of the ground is GROUND, asked by world.js for every spot in its box (world.setGround); the rest is data, as for the other centers (centers.js). cliffMesh.js draws the rock. docs/centers.md.
// Round the middle C by the angle f from the south (+ to the east), in degrees, and r metres out. The names, the people and their words are Claude's, not judged by Finn.
const PI = Math.PI, RAD = PI / 180, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * cl(t);
export const C = [232, 826], FLOOR = 56.8, RIM = 112.7, LEGS = { a: [28, 35], b: [38, 44], c: [47, 53], out: 56.5 }, WEST = -72, EAST = 76, FOOT = 64, TOP0 = -62, ENDS = [-86, 90];      // each leg's two edges; where the turns begin, where the lowest is down, where the highest leaves the rim, and where the turns end
const arc = (r, d) => r * d * RAD, LONG = arc(50, EAST - TOP0) + arc(41, EAST - WEST) + arc(31.5, FOOT - WEST), FALL = (RIM - FLOOR) / LONG;
export const legC = f => RIM - FALL * arc(50, cl(f, TOP0, EAST) - TOP0), legB = f => legC(EAST) - FALL * arc(41, EAST - cl(f, WEST, EAST)), legA = f => legB(WEST) - FALL * arc(31.5, cl(f, WEST, FOOT) - WEST);
export const OPEN = WEST + (legB(WEST) - FLOOR - 7.7) / FALL / arc(31.5, 1);      // how far round the brow goes: past here the lowest leg is a bank of solid rock
export const polar = (x, z) => [Math.atan2(x - C[0], z - C[1]) / RAD, Math.hypot(x - C[0], z - C[1])], at = (f, r) => [C[0] + Math.sin(f * RAD) * r, C[1] + Math.cos(f * RAD) * r];
const { a: A, b: B, c: K, out: OUT } = LEGS;
// How high the brow is there, or null where there is none; and the rock without it, h being the land as it was.
export const brow = (f, r) => f > ENDS[0] && f < OPEN && r > A[0] && r < A[1] ? legA(f) : null;
export function rock(f, r, h) {
  if (r > OUT || f < -96 || f > 98) return h;
  const under = Math.min(h, FLOOR); if (r < A[0] - 0.7) return under;
  if (f < ENDS[0] || f > ENDS[1]) return r < A[1] ? under : h;
  const turnW = f < WEST, turnE = f > EAST;
  if (r < A[1]) return f < OPEN ? under : r < A[0] ? mix(under, legA(f), (r - A[0] + 0.7) / 0.7) : legA(f);
  const b = legB(f), a = f < OPEN ? under : legA(f), c = f < TOP0 ? h : f < TOP0 + 5 ? mix(h, legC(f), (f - TOP0) / 5) : legC(f);
  if (turnW && r < B[1]) return b;
  if (turnE && r > B[0] && r < K[1]) return legC(EAST);
  if (r < B[0]) return mix(a, b, (r - A[1]) / (B[0] - A[1]));
  if (r < B[1]) return b;
  if (r < K[0]) return mix(b, c, (r - B[1]) / (K[0] - B[1]));
  if (r < K[1]) return c;
  return mix(c, h, (r - K[1]) / (OUT - K[1]));
}
export const GROUND = {
  box: [C[0] - OUT, C[1] - 6, C[0] + OUT, C[1] + OUT],
  at(x, z, h) { const [f, r] = polar(x, z); return rock(f, r, h); },
  deck(x, z, feet) { const [f, r] = polar(x, z), y = brow(f, r); return y === null || feet !== null && feet < y - 2.6 ? null : y; },
  surface(x, z) { const [f, r] = polar(x, z); if (f < ENDS[0] || f > ENDS[1] || r > OUT) return null; return r > A[0] && r < A[1] && f < FOOT || r > B[0] && r < B[1] || r > K[0] && r < K[1] && f > TOP0 ? 'dirt' : 'rock'; },
  sunk(x, z, cell) { const [f, r] = polar(x, z), e = cell > 1 ? cell * 1.1 : 0.7, d = e / Math.max(r, 8) / RAD; return r > A[0] - 9 + e && r < OUT + 0.6 - e && f > -94 + d && f < 96 - d ? 60 : 0; },
};

// ---------- what stands there ----------
const kit = o => ({ head: 'none', socks: 'none', shoes: 'docs', ...o }), look = o => ({ skin: 4, hair: 'short', hairColor: 'black', beard: 'none', height: 170, ...o });
const MUD = [0xe3b98a, 0xd9a06a, 0xecd0a6, 0xcf8f62, 0xe6c39a], TEAL = 0x2f7f86; let k = 0;
// h: the lower room; up: the one on top of it.
const room = (f, r, more) => { const [x, z] = at(f, r), i = k++; return { x, z, a: (f + 180) * RAD, w: 8, d: 6.5, h: 4.1, up: 3.2, y: FLOOR + 0.05, floors: 1, wall: MUD[i % 5], over: MUD[(i + 2) % 5], trim: 0xb98a5c, roof: 0xb98a5c, rise: 0, style: 'adobe', shop: true, board: TEAL, skirt: 1.2, ...more }; };
const houses = [
  room(-59, 31.6, { h: 4.3, up: 3.6 }), room(-43, 31.6, { name: 'ROCK BOTTOM', under: 'coffee', up: 3 }), room(-27, 31.6, { h: 3.9, up: 2.7 }), room(-11.5, 31.6, { name: 'SEDIMENTAL VALUE', under: 'old clothes', h: 4.4, up: 0 }),
  room(12, 22.6, { w: 7.2, h: 4.3, up: 3 }), room(36, 22.6, { w: 7.2, name: 'CHILE RECEPTION', under: 'red or green', h: 3.9, up: 3.4 }), room(60, 22.6, { w: 7.2, h: 4.2, up: 0 }),
].map(h => ({ ...h, top: h.y + h.h + (h.up ? h.up + 0.4 : 0.4) }));
const rails = [], ring = (r, f0, f1, over) => { const n = Math.max(1, Math.ceil(Math.abs(arc(r, f1 - f0)) / 3)); for (let i = 0; i < n; i++) rails.push([...at(f0 + (f1 - f0) * i / n, r), ...at(f0 + (f1 - f0) * (i + 1) / n, r), over]); };
ring(A[0] + 0.25, ENDS[0] + 0.5, OPEN, 1); ring(A[0] + 0.25, OPEN, 52); ring(B[0] + 0.25, WEST + 3, ENDS[1] - 0.4); ring(K[0] + 0.25, TOP0 + 2, EAST - 3);
{ const w = ENDS[0] + 0.5, e = ENDS[1] - 0.4; for (let r = A[0] + 0.25; r < B[1] - 0.5; r += 3.9) rails.push([...at(w, r), ...at(w, Math.min(B[1], r + 3.9)), r < A[1] ? 1 : 0]); for (let r = B[0] + 0.25; r < K[1] - 0.5; r += 3.7) rails.push([...at(e, r), ...at(e, Math.min(K[1], r + 3.7))]); }
// The rock's own faces, that nobody rides through: behind the houses, the end of the space under the brow, and the bank of the lowest leg.
const solids = [], face = (f0, f1, r, top) => { const n = Math.max(1, Math.ceil(arc(r, f1 - f0) / 3)); for (let i = 0; i < n; i++) { const f = f0 + (f1 - f0) * (i + 0.5) / n, [x, z] = at(f, r); solids.push({ x, z, a: f * RAD, w: arc(r, f1 - f0) / n + 0.3, d: 0.5, top: top(f0 + (f1 - f0) * (i + 1) / n) }); } };
face(ENDS[0], OPEN, A[1] + 0.35, f => legA(f) - 1.2); face(OPEN, 54, A[0] - 0.4, f => legA(f) - 0.35); { const [x, z] = at(OPEN + 0.6, 31.4); solids.push({ x, z, a: (OPEN + 90) * RAD, w: 6.6, d: 0.5, top: legA(OPEN) - 0.4 }); }
export const POOL = [231, 829, 3.4], TREE = [241.5, 832.5];
solids.push({ x: TREE[0], z: TREE[1], a: 0, w: 1.3, d: 1.3 }, { x: POOL[0], z: POOL[1], a: 0, w: 5.6, d: 5.6, h: 0.7 });
const down = (leg, r, f0, f1, n) => Array.from({ length: n + 1 }, (_, i) => at(f0 + (f1 - f0) * i / n, r)), front = (f, r, d) => { const [x, z] = at(f, r); return { x, z, a: (f + 180 + (d ?? 0)) * RAD }; };
const wall = [[168, 843], [176, 842], [183, 844], ...down(0, 50, -56, 78, 26), ...[[83, 49], [85.5, 45], [82.5, 41]].map(p => at(...p)), ...down(0, 41, 77, -73, 26), ...[[-79, 40.2], [-82.5, 36.3], [-79, 32.4]].map(p => at(...p)), ...down(0, 31.5, -71, 60, 22), at(66, 29.4), at(72, 28.1), at(79, 27.4), at(87, 26), at(88, 22.5), at(80, 18), [244, 826], [238, 822.5]];
export const UNDERHANG = {
  id: 'underhang', map: 'fourwinds', name: 'The Underhang', mid: [232, 842], r: 68, icon: '🏜️', color: '#c4683f', mark: at(0, 16), ground: GROUND, railColor: 0x7a4a30,
  floors: [], rails, solids, houses,
  treads: [{ surface: 'gravel', half: 1.7, pts: [137, 842, 145, 843, 156, 843.4, 168, 843, 176, 842, 183, 844, 187.6, 849] }],
  clear: [[140, 843, 183, 844, 3], ...[-70, -45, -20, 5, 30, 55, 80].map((f, i, L) => i ? [...at(L[i - 1], 40), ...at(f, 40), 19] : [...at(-84, 40), ...at(f, 40), 19]), [212, 834, 254, 834, 20]],
  lamps: [...[-51, -35, -19].map(f => at(f, 26.4)), at(26, 18), at(47, 18), at(-66, 26), at(-58, 53.6), at(83, 52), at(-81, 42.6)],
  seats: [[...at(-35, 27.4), (-35 + 180) * RAD], [...at(3.5, 25.4), 183.5 * RAD], [...at(86, 51.6), (86 + 180) * RAD], [POOL[0] - 4.6, POOL[1], PI / 2 * 3]],
  harbour: null,
  laps: [
    { name: 'the road down the wall', pts: wall },
    { name: 'round the floor, by the houses', pts: [[246, 823], [252, 828], at(66, 16), at(45, 15), at(25, 14.6), at(6, 14.8), at(-7, 19), at(-22, 23.6), at(-40, 24.4), at(-58, 23.6), at(-72, 21.6), at(-86, 18), [216, 822], [224, 821.5]] },
  ],
  folk: [
    { id: 'rosalba', n: 'Rosalba', ...front(-39, 27), sign: 'Rock Bottom', kit: kit({ head: 'straw-hat', top: 'tee-rust', bottoms: 'overalls' }), look: look({ hair: 'long', height: 164 }), say: ['You can only go up from here. Coffee first.', 'It’s in the shade till four. That’s why we’re here.'] },
    { id: 'ezequiel', n: 'Ezequiel', ...front(33, 18), sign: 'Chile Reception', kit: kit({ head: 'bandana', top: 'tee-cream', bottoms: 'jeans-rolled' }), look: look({ skin: 5, beard: 'moustache', height: 175 }), say: ['Red or green? Say both and I’ll like you.', 'No bars down here. One stove.'] },
    { id: 'opaline', n: 'Opaline', ...front(-8, 27), sign: 'Sedimental Value', kit: kit({ top: 'flannel-green', bottoms: 'work-pants', eyes: 'wire-specs' }), look: look({ skin: 2, hair: 'bun', hairColor: 'grey', height: 168 }), say: ['The oldest things are at the bottom. Same as the wall.', 'That brow has been about to fall for nine thousand years.'] },
  ],
  strolls: [[at(-55, 23.6), at(-38, 23.6), at(-20, 23.6)], [at(12, 14), at(-6, 16), at(-22, 20)], [at(52, 14.6), at(36, 14.4), at(20, 14.4)]],
};
