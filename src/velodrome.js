// Infield, High Flange (Finn, 2026-12-29, of the drawing: "These are all awesome to do them."; "make some of the shops like start at sort of the top of the ramp, like play with the verticality well, like consider
// everything"): a village round a banked track let down into the plain, on four levels. From the bottom: the green, with a café tower on it; the track, whose banking comes up to the street on both turns; the street,
// level with the plain, which on the straights runs over the roofs of shops that open beside the track; and a terrace over the north end, with a gate and a ramp from it down through the street and into the track.
// The shape of the ground is GROUND, asked by world.js for every spot in its box (world.setGround); all that stands on it is data, as for the other centers (centers.js). velodromeMesh.js draws the ground, centersExtra.js the tower.
// Metres; u is east of the middle, b south of it. docs/centers.md. The names, the people and their words are Claude's, not judged by Finn.
export const C = [-64.5, 262], L = 12, R = 14, W = 7, TOP = 4.6, LOW = 1.2, GREEN = -3.2, UPPER = 24.3, BACK = 33, HI = 4.8;      // half a straight; the track's inner edge and how wide it is; heights over that edge: the street, the shops by the track, the green, and the terrace over the street
export const STREET = 29.35, BASE = STREET - TOP, LANE = 2.3, OUT = 61;                        // where the street is on the island; half the lane down to the green, and where it comes up
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ringAt = (u, b) => Math.abs(b) > L ? Math.hypot(u, Math.abs(b) - L) : Math.abs(u);      // how far out from the middle line, the track being the same distance all the way round
export const lip = b => LOW + (TOP - LOW) * ss(11, 27, Math.abs(b));
export const laneY = b => GREEN + (TOP - GREEN) * cl((b - L - R - 0.5) / (OUT - L - R - 0.5));
export const inLane = (u, b) => Math.abs(u) < LANE && b > 16 && b < OUT;
const UNDER = [L + R - 1.2, L + UPPER + 1];                                                        // the part of the lane that is a tunnel: under the track and the street
// The ground without the lane: over BASE. low: the shops by the track stand let into the bank there.
export function lie(u, b) {
  const q = ringAt(u, b);
  if (q < R - 5.4) return GREEN;
  if (q < R - 0.7) return GREEN * (1 - ss(R - 5.4, R - 0.7, q));
  if (q < R) return 0;
  if (q < R + W) return lip(b) * ((q - R) / W) ** 1.5;
  if (q < UPPER) return lip(b);
  return Math.abs(b) < 11.7 && q < 31.5 ? LOW : TOP;
}
const at = (u, b) => [C[0] + u, C[1] + b];
export const GROUND = {
  box: [C[0] - 40, C[1] - 52, C[0] + 40, C[1] + OUT + 3],
  // the ground at (x, z), what it was being h
  at(x, z, h) {
    const u = x - C[0], b = z - C[1], q = ringAt(u, b);
    if (inLane(u, b)) { const y = BASE + laneY(b); return b > 50 ? y + (h - y) * ss(OUT - 4, OUT, b) : y; }
    return q < BACK ? BASE + lie(u, b) : q < BACK + 6 ? STREET + (h - STREET) * ss(BACK, BACK + 6, q) : h;
  },
  // over the tunnel, unless you are in it
  deck(x, z, feet) { const u = x - C[0], b = z - C[1]; if (Math.abs(u) > LANE + 0.3 || b < UNDER[0] || b > UNDER[1]) return null; const y = BASE + lie(u, b); return feet !== null && feet < y - 1.8 ? null : y; },
  surface(x, z) { const u = x - C[0], b = z - C[1], q = ringAt(u, b); return q < R - 0.7 ? (inLane(u, b) || Math.abs(u) < 1.4 || Math.hypot(u, b) < 6 ? 'road' : 'grass') : q < BACK || inLane(u, b) ? 'road' : null; },
  // how far the land's own mesh is drawn under it
  sunk(x, z, cell) { const u = x - C[0], b = z - C[1], q = ringAt(u, b), e = cell > 1 ? cell * 1.1 : 0.6; return q < BACK - e + 0.4 ? 13 : cell <= 2 && Math.abs(u) < LANE + 0.6 && b > 0 && b < OUT - 3 ? 9 : 0; },
};

// ---------- what stands there ----------
const kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'docs', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
const CREAM = 0xf1e6cf, WALLS = [0xb0563c, 0xe6c069, 0x4f8f95, 0xf1ebdc, 0xc2654a, 0x6f86a8, 0x9db36b, 0xd98a62], ROOFS = [0x4a4f58, 0x6a4238, 0x3f6b5a], PAVE = 0xa86a50, PI = Math.PI;
// A spot by how far round a turn it is: th from the straight, at q from the middle. end: -1 the north turn, 1 the south.
const round = (end, side, th, q) => at(side * Math.cos(th) * q, end * (L + Math.sin(th) * q)), faces = (end, side, th) => Math.atan2(-side * Math.cos(th), -end * Math.sin(th));
const houses = []; let k = 0;
const tall = (x, z, a, w, d, y, more) => houses.push({ x, z, a, w, d, y, h: 4.2, floors: 1, wall: WALLS[k % 8], trim: CREAM, roof: ROOFS[k % 3], rise: 2.8, style: 'step', shop: true, board: 0x2f3a44, ...more }) && k++;
for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const th = 0.6 + i * 0.295, [x, z] = round(-1, side, th, 28.9); tall(x, z, faces(-1, side, th), 7.3, 7, STREET, { h: i % 2 ? 7.4 : 4.4, floors: i % 2 ? 2 : 1, style: i === 1 ? 'chalet' : 'step', rise: 3, ...(side < 0 && i === 2 && { name: 'SKID PATCH', under: 'coffee, at speed' }), ...(i === 0 && { awn: 0xc2452f }) }); }
for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const th = 0.6 + i * 0.295, [x, z] = round(1, side, th, 28.9); tall(x, z, faces(1, side, th), 7.3, 7, STREET, { h: i % 2 ? 4.4 : 7, floors: i % 2 ? 1 : 2, style: i === 1 ? 'step' : 'chalet', rise: 3, ...(side > 0 && i === 1 && { name: 'BELL LAP', under: 'bread, and so on' }), ...(i === 1 && side < 0 && { awn: 0x3f6b5a }) }); }
for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
  const b = (i - 1) * 7.7, a = -side * PI / 2, [x, z] = at(side * 28.1, b), [x2, z2] = at(side * 30.4, b);
  tall(x, z, a, 7.5, 7, BASE + LOW, { h: TOP - LOW - 0.3, rise: 0, style: 'roof', top: STREET - 0.1, ...(side < 0 && i === 1 && { name: 'TUBULARS', under: 'jerseys and caps' }) });
  tall(x2, z2, a, 6.6, 4.6, STREET, { h: 3.6 + (i % 2) * 0.7, rise: 2.2, ...(i === 1 && { awn: 0xe6c069 }) });
}
for (const side of [-1, 1]) { const [x, z] = at(side * 11.4, -62.8); tall(x, z, 0, 9.4, 7, STREET + HI, { h: 6.6, floors: 2, style: 'chalet', rise: 3.2 }); }
const TER = -L - UPPER - 14.7, NORTH = TER - 15.6, SIDE = 18;                       // the terrace's two edges, and half its length
const flat = (u, b, hw, hd, y, deep, color, fall = 0, dir = 0) => ({ x: at(u, b)[0], z: at(u, b)[1], s: Math.sin(dir), c: Math.cos(dir), hw, hd, y, fall, deep, color });
const floors = [
  ...[-1, 1].map(s => flat(s * (UPPER + BACK) / 2, 0, (BACK - UPPER) / 2, 11.9, STREET, 0.3, PAVE)),                        // the street over the lower shops
  flat(0, (TER + NORTH) / 2, SIDE, (TER - NORTH) / 2, STREET + HI, HI + 1, 0xb9ad93),                                        // the terrace
  flat(0, (TER - L - UPPER - 0.2) / 2, 2.6, (-L - UPPER - 0.2 - TER) / 2, STREET + HI / 2, 1.2, 0xcf9b62, HI / (-L - UPPER - 0.2 - TER), 0),  // the ramp down from the gate
  ...[-1, 1].map(s => flat(s * (SIDE + 13), TER - 3.4, 2.4, 13, STREET + HI / 2, 1.2, 0xb9ad93, HI / 26, s * PI / 2)),           // and the two ways up to it
  flat((4.4 + UPPER) / 2 + 0.1, 0, 1.4, (UPPER - 4.4) / 2 + 0.2, STREET, 0.3, 0x7a5638, 0, PI / 2),                            // the bridge over the track
  { x: C[0], z: C[1], s: 0, c: 1, r: 5, hw: 5, hd: 5, y: STREET, fall: 0 },                                                 // and the gallery round the tower it goes to
];
const line = (u0, b0, u1, b1, over) => [...at(u0, b0), ...at(u1, b1), over];
const bend = (q, end, side, t0, t1, n, f) => Array.from({ length: n }, (_, i) => { const p = t => [side * Math.cos(t) * q, end * (L + Math.sin(t) * q)], a = p(t0 + (t1 - t0) * i / n), b = p(t0 + (t1 - t0) * (i + 1) / n); return f(...a, ...b); });
const EDGE = UPPER + 0.15, JOIN = 0.58, TURN = Math.asin(LANE / UPPER);
const rails = [
  ...[-1, 1].flatMap(s => s > 0 ? [line(EDGE, -11.9, EDGE, -1.5, 1), line(EDGE, 1.5, EDGE, 11.9, 1)] : [line(-EDGE, -11.9, -EDGE, 11.9, 1)]),
  ...[-1, 1].flatMap(end => [-1, 1].flatMap(s => bend(UPPER + 0.12, end, s, 0.01, JOIN - 0.1, 5, line))),                // beside the slopes from the street to the shops by the track
  ...[-1, 1].map(s => line(4.7, s * 1.3, UPPER, s * 1.3, 1)), ...Array.from({ length: 11 }, (_, i) => { const p = i => { const t = 0.3 + i * (2 * PI - 0.6) / 11; return [Math.cos(t) * 4.9, Math.sin(t) * 4.9]; }; return line(...p(i), ...p(i + 1), 1); }),
  ...[-1, 1].flatMap(s => { const n = TER - 0.1, w = s * (SIDE - 0.1), a = TER - 1.1, b = TER - 5.7, out = s * (SIDE + 25.9); return [line(s * 2.5, n, w, n), line(s * 2.5, TER + 0.05, s * 2.5, -L - UPPER - 0.3), line(w, n, w, a), line(s * (SIDE + 0.1), a, out, a), line(s * (SIDE + 0.1), b, out, b), line(w, b, w, NORTH + 0.1)]; }), line(-SIDE + 0.1, NORTH + 0.1, SIDE - 0.1, NORTH + 0.1),
  ...[-1, 1].map(s => line(s * (LANE + 0.25), L + UPPER + 1, s * (LANE + 0.25), OUT)), line(-LANE - 0.25, L + UPPER + 0.9, LANE + 0.25, L + UPPER + 0.9, 1),        // round the way down
];
// Walls with nothing drawn of their own (the ground's mesh draws them): the lane's two sides, up to the ground beside it, and the ends of the shops let into the bank.
const walls = [];
for (const s of [-1, 1]) for (let b = 21; b < OUT; b++) { const e = Math.min(OUT, b + 1), y = BASE + Math.min(lie(s * 3, b), lie(s * 3, e)); if (y > BASE + laneY(e) + 0.5) walls.push({ x: at(s * (LANE + 0.2), 0)[0], z: at(0, (b + e) / 2)[1], a: 0, w: 0.3, d: e - b, top: y - (b < L + UPPER ? 0.7 : 0.1) }); }
for (const s of [-1, 1]) for (const e of [-1, 1]) walls.push({ x: at(s * 27.9, 0)[0], z: at(0, e * 11.75)[1], a: 0, w: 7.2, d: 0.3, top: STREET - 0.1 });
for (const s of [-1, 1]) for (const end of [-1, 1]) walls.push(...bend(UPPER + 0.12, end, s, 0.005, JOIN - 0.1, 5, (a, b, c, d) => ({ x: at((a + c) / 2, 0)[0], z: at(0, (b + d) / 2)[1], a: Math.atan2(c - a, d - b), w: 0.24, d: Math.hypot(c - a, d - b), top: STREET - 0.1 })));
walls.push({ x: C[0], z: C[1], a: 0, w: 6, d: 6 });
{ const [x, z] = at(0, (TER + NORTH) / 2); walls.push({ x, z, a: 0, w: SIDE * 2 - 0.3, d: TER - NORTH - 0.3, top: STREET + HI - 0.4 }); }
{ const n = 5, l = 14.4 / n; for (let i = 0; i < n - 1; i++) { const [x, z] = at(0, TER + (i + 0.5) * l); walls.push({ x, z, a: 0, w: 5, d: l, top: STREET + HI * (1 - (i + 1) / n) - 0.4 }); } for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const [x, z] = at(s * (SIDE + (i + 0.5) * 26 / 9), TER - 3.4); walls.push({ x, z, a: 0, w: 26 / 9, d: 4.6, top: STREET + HI * (1 - (i + 1) / 9) - 0.4 }); } }

const loop = (q, n = 16) => { const p = []; for (let i = 0; i <= 4; i++) p.push(at(q, L - i * L / 2)); for (let i = 1; i < n; i++) p.push(at(Math.cos(i * PI / n) * q, -L - Math.sin(i * PI / n) * q)); for (let i = 0; i <= 4; i++) p.push(at(-q, -L + i * L / 2)); for (let i = 1; i <= n; i++) p.push(at(-Math.cos(i * PI / n) * q, L + Math.sin(i * PI / n) * q)); return p; };
const stand = (end, side, th, q) => { const [x, z] = round(end, side, th, q); return { x, z, a: faces(end, side, th) }; };
// Not the village's: trails of this island that stopped in the grass a few metres short of the next one, and the harbor's two roads short of the quay and the kendama town's lane short of Station Road, are trodden or paved the rest of the way (2026-12-29). Laid here because a center's ways are laid last, where nothing else moves.
const ENDS = [[-627.2, 88.6, -635.9, 87.1], [354.4, -450.5, 350.8, -438.5], [186, -222, 195.7, -211.8], [-170.7, 364.3, -173.5, 374.6], [-313.5, -62, -327, -66.4], [-620.4, 5.2, -608, 9.2], [-390.9, -98.5, -383.4, -99.3], [-666.6, 166.4, -659, 172.1]].map(pts => ({ surface: 'dirt', half: 1, pts }))
  .concat([[2, 479, 2, 488, 3.8], [-20, 477, -20, 488, 2.8], [-34.5, 26, -32.7, 31.5, 1.5]].map(([a, b, c, d, half]) => ({ surface: half < 2 ? 'gravel' : 'road', half, pts: [a, b, c, d] })));

export const INFIELD = {
  id: 'infield', map: 'highflange', name: 'Infield', mid: C, r: 74, icon: '🏁', color: '#c2653a', mark: round(-1, 1, 1.45, 23),
  ground: GROUND, start: { b: TER - 0.6 }, floors, rails, solids: walls, houses, treads: [{ surface: 'road', half: 2.2, pts: [...at(0, OUT - 1), ...at(0, OUT + 5)] }, ...ENDS],
  clear: [[...at(-8, 0), ...at(8, 0), 36], [...at(0, -L), ...at(0, L), 38], [...at(-46, TER - 5), ...at(46, TER - 5), 8], [...at(0, -46), ...at(0, NORTH - 6), 20], [...at(0, 40), ...at(0, OUT + 8), 9]],
  lamps: [...[-1, 1].flatMap(e => [-1, 1].flatMap(s => [0.45, 1.05].map(t => round(e, s, t, 24.9)))), ...[-1, 1].map(s => at(s * 4.2, TER - 1.2))],
  seats: [-1, 1].map(s => { const p = stand(-1, s, 0.3, 27); return [p.x, p.z, p.a]; }),
  harbour: null,
  laps: [{ name: 'the track', pts: loop(16.8) }, { name: 'the street, up and down its four slopes', pts: loop(22.8, 24) }, { name: 'the way in under the track', pts: [at(0, OUT + 6), at(0, 50), at(0, 40), at(0, 30), at(0, 22), at(-3, 16), at(-6.5, 11), at(-9, 4), at(-13, -4), at(-16, -12)] }],
  folk: [
    { id: 'anton', n: 'Anton', ...stand(-1, -1, 1.19, 24.7), sign: 'Skid Patch', kit: kit({ head: 'bandana', top: 'tee-rust', bottoms: 'jeans-rolled' }), look: look({ skin: 2, hairColor: 'black', beard: 'moustache', height: 180 }), say: ['Doors open onto the banking. We lose a few cups.', 'Walk your coffee round once. Then drop in.'] },
    { id: 'keiko', n: 'Keiko', x: at(-24, 0)[0], z: at(0, 0)[1], a: PI / 2, sign: 'Tubulars', kit: kit({ top: 'tee-cream', bottoms: 'work-pants', eyes: 'wire-specs' }), look: look({ skin: 1, hair: 'bun', hairColor: 'black', height: 160 }), say: ['Best seat in town. It’s a shop, so stand.', 'You hear them before you see them. Then you don’t.'] },
    { id: 'lazlo', n: 'Lazlo', ...stand(1, 1, 0.895, 24.7), sign: 'Bell Lap', kit: kit({ head: 'straw-hat', top: 'tee-mustard', bottoms: 'overalls' }), look: look({ skin: 4, hair: 'bald', beard: 'big', hairColor: 'grey', height: 176 }), say: ['I ring it when the bread’s out. They all sprint.', 'One lap to go. There’s always one lap to go.'] },
  ],
  strolls: [[round(-1, -1, 0.7, 24.2), round(-1, -1, 1.1, 24.2), round(-1, -1, 1.4, 24.2)], [round(1, 1, 1.3, 24.2), round(1, 1, 0.95, 24.2), round(1, 1, 0.65, 24.2)], [at(4, 6), at(-1, 8), at(-6, 3), at(-5, -6)]],
};
