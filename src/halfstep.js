// Half Step Square, in Hartwell on Old Chainstay (Finn, 2026-12-28: "old chainstay should have a harvard square type bit"): brick between the train station and Main Street, with the church at its head,
// a paper stand, a bookshop sawn in half, chess for a cap, and four buskers who only sound like anything together. Square Taper is the real Harvard Square; this is this island's own.
// Here: where everything is, what is solid, and what is read, said, played and moved. No rendering, no dice. halfstepMesh.js draws it, halfstepfolk.js runs it. docs/half-step.md.
// Laid after the hobby towns by main.js and check.mjs, on ground with nothing on it, so nothing placed before it moves. Metres; a way `a` looks along (sin a, cos a), as everywhere.
import { MAP_ID } from './maps.js';

const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2;
export const BRICK = { x0: -6.2, x1: 26.4, z0: -29, z1: 2.2 };                    // the brick itself; its west edge is Bridge Street's
// The shops, each the mouth of a covered bridge nobody finished. w along the front, d deep. cut: which side it was sawn on, as you face out of it (1 left, -1 right).
export const SHOPS = [
  { id: 'first', sign: 'FIRST HALF', under: 'books, as far as the middle', x: 10.8, z: 5.3, a: N, w: 9, d: 6.4, cut: 1, wall: 0x9e4a38, board: 0x2f5d50 },
  { id: 'second', sign: 'SECOND HALF', under: 'books, from there on', x: 0.2, z: 5.3, a: N, w: 9, d: 6.4, cut: -1, wall: 0x9e4a38, board: 0x2f5d50 },
  { id: 'cafe', sign: 'THE LONG MOVE', under: 'coffee, chess, no hurry', x: 29.5, z: -21, a: W, w: 9.4, d: 6, wall: 0x8a5a44, board: 0xd2a13c },
  { id: 'sandwich', sign: 'HALF A SANDWICH', under: 'the other half is tomorrow', x: 1, z: -31.8, a: S, w: 8.4, d: 5.4, wall: 0xa86448, board: 0x3c5a78 },
];
export const KIOSK = { x: 9, z: -13.5, r: 2.1 };
export const TOWER = { x: 24.6, z: -5, half: 1.7, h: 14.5 };                      // four clocks: the one toward the square is right
export const TABLES = [{ x: 21.5, z: -24.6 }, { x: 21.5, z: -21.1 }, { x: 21.5, z: -17.4 }];      // stools a metre each side of them, east and west
export const BENCHES = [[5.4, -7.2, N], [12.6, -7.2, N], [5.4, -20, S], [12.6, -20, S]];
export const LAMPS = [[1, -9.4], [1, -18.6], [17.4, -9.4], [17.4, -19.2]];
export const HOOPS = [[-4.4, -21.6], [-4.4, -20.2], [-4.4, -7.2], [-4.4, -5.8]];
// Who is about: [x, z, the way they face]. Buskers have a case open a metre and a bit in front of them.
export const FOLK = {
  nell: [5.9, -13.5, W], fern: [8.1, 0.9, N], vern: [2.9, 0.9, N], ottoline: [22.55, -17.4, W], black: [22.55, -24.6, W], white: [20.45, -24.6, E], perrin: [25.4, -21.9, W], olive: [2.4, -28.1, S],
  banjo: [-2.4, -25.4, 0.75], saw: [19.6, -27, -0.7], squeeze: [18.6, -2.4, -2.45], tub: [-2.6, -1.6, 2.4],
};
export const BUSKERS = ['tub', 'banjo', 'squeeze', 'saw'];
export const caseOf = id => { const [x, z, a] = FOLK[id]; return [x + Math.sin(a) * 1.35, z + Math.cos(a) * 1.35]; };
// The ways people stroll, there and back.
export const STROLLS = [
  [[-5, -11.6], [3, -10.2], [9, -9.9], [15, -11.4], [19, -13.6], [24.6, -13.4]], [[5.5, 9], [5.5, 0.5], [9, -2.5], [9, -9.6]], [[-5, -27.4], [4, -26.6], [9, -26], [15, -26.2], [17, -23], [19, -14]], [[12, -31.6], [9, -23], [8, -18.2], [3.4, -16.4], [-5.4, -15.4]],
];

export const HALF = { on: false, y: 0 };
export function layHalfStep(world) {
  if (MAP_ID !== 'bridges' || HALF.on) return HALF;
  const box = (x, z, a, w, d, h) => world.addSolid(x, z, Math.sin(a), Math.cos(a), w / 2, d / 2, h, h === undefined ? undefined : HALF.y + h);
  Object.assign(HALF, { on: true, y: world.height(KIOSK.x, KIOSK.z, false) });
  for (const h of SHOPS) box(h.x, h.z, h.a, h.w, h.d);
  for (const t of [0, 45]) box(KIOSK.x, KIOSK.z, t * Math.PI / 180, KIOSK.r * 1.7, KIOSK.r * 1.7);
  box(TOWER.x, TOWER.z, 0, TOWER.half * 2, TOWER.half * 2);
  for (const t of TABLES) { box(t.x, t.z, 0, 0.8, 0.8, 0.76); for (const s of [-1, 1]) box(t.x + s * 1.05, t.z, 0, 0.36, 0.36, 0.46); }
  for (const [x, z, a] of BENCHES) box(x, z, a, 1.8, 0.45, 0.5);
  for (const [x, z] of LAMPS) box(x, z, 0, 0.18, 0.18);
  for (const [x, z] of HOOPS) box(x, z, 0, 1.7, 0.3, 1);
  { const { x0, x1, z0, z1 } = BRICK; world.setFloors([{ k: 'hobby', x: (x0 + x1) / 2, z: (z0 + z1) / 2, s: 0, c: 1, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, y: HALF.y + 0.02, fall: 0 }]); }      // level on its stone base, where the ground falls away under its south-east corner
  world.clearLanes([[-4, -13.5, 27, -13.5, 15.5]]); world.treadWays(halfStepWays());
  return HALF;
}
// The brick, as the ground is told of it: ridden as road, and no grass comes up through it.
export const halfStepWays = () => { const { x0, x1, z0, z1 } = BRICK, half = (z1 - z0) / 24; return HALF.on ? Array.from({ length: 12 }, (_, k) => ({ surface: 'road', half, pts: [x0 - 0.8, z0 + half * (2 * k + 1), x1 - half, z0 + half * (2 * k + 1)] })) : []; };

// ---- The two halves of the bookshop: any first goes with any second. ----
export const FIRSTS = ['The ferry was late, so Agnes', 'On his ninetieth birthday, the postman', 'Nobody in Hartwell knew that the baker', 'When the lights came back on, the Duchess', 'Every night at nine, the lighthouse keeper', 'It was a perfectly good bridge until the twins'];
export const SECONDS = ['ate the evidence.', 'married the goat. It was a lovely service.', 'turned out to be two smaller bears.', 'sold the whole thing for a better hat.', 'fell in the pond, and liked it.', 'rode a cow to the station and never looked back.'];

// ---- Mate in one, White to move. [from, to, how it is said]; the first of the three mates, and they are shown in another order. tools/matecheck.mjs proves it. ----
export const MATES = [
  { board: '6k1/5ppp/8/8/8/8/5PPP/3R2K1', moves: [['d1', 'd8', 'Rook to the top'], ['d1', 'd7', 'Rook to d7'], ['h2', 'h3', 'Pawn up one']] },
  { board: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR', moves: [['h5', 'f7', 'Queen takes f7'], ['c4', 'f7', 'Bishop takes f7'], ['h5', 'e5', 'Queen takes e5']] },
  { board: '6k1/1R6/8/8/8/8/6PP/R5K1', moves: [['a1', 'a8', 'The far rook, to a8'], ['b7', 'b8', 'The near rook, to b8'], ['b7', 'g7', 'The near rook, to g7']] },
  { board: '6rk/6pp/8/6N1/8/8/5PPP/6K1', moves: [['g5', 'f7', 'Knight to f7'], ['g5', 'h7', 'Knight takes h7'], ['g5', 'e6', 'Knight to e6']] },
  { board: '7k/1R6/5N2/8/8/8/6PP/6K1', moves: [['b7', 'h7', 'Rook to h7'], ['b7', 'b8', 'Rook to b8'], ['f6', 'g4', 'Knight to g4']] },
  { board: '2kr4/3p4/8/8/5B2/8/4B1PP/6K1', moves: [['e2', 'a6', 'Bishop to a6'], ['e2', 'g4', 'Bishop to g4'], ['f4', 'g5', 'The other bishop, to g5']] },
  { board: '5r2/4Nppk/8/8/8/R7/5PPP/6K1', moves: [['a3', 'h3', 'Rook to h3'], ['a3', 'a8', 'Rook to a8'], ['e7', 'g6', 'Knight to g6']] },
  { board: '3rkr2/8/8/8/2Q5/8/6PP/6K1', moves: [['c4', 'e6', 'Queen to e6'], ['c4', 'f7', 'Queen to f7'], ['c4', 'e4', 'Queen to e4']] },
];

// ---- One tune in four parts: [the beat it starts on, the note, how many beats], eight bars of four. Alone, each is a little odd. ----
export const BPM = 104, BEATS = 32;
const CHORDS = [[43, 59, 62, 67], [48, 60, 64, 67], [43, 59, 62, 67], [50, 57, 62, 66], [52, 59, 64, 67], [48, 60, 64, 67], [50, 57, 62, 66], [43, 59, 62, 67]];
export const PARTS = {
  tub: CHORDS.flatMap(([r], b) => [[b * 4, r - 12, 1.6], [b * 4 + 2, r - 5, 1.4]]),
  banjo: CHORDS.flatMap(([, ...c], b) => [0, 1, 2, 0, 2, 1, 2, 1].map((k, i) => [b * 4 + i / 2, c[k] + (i % 4 === 2 ? 12 : 0), 0.5])),
  squeeze: CHORDS.flatMap(([, ...c], b) => [1, 3].flatMap(q => c.map(n => [b * 4 + q, n, 0.65]))),
  saw: [[0, 71, 2], [2, 74, 2], [4, 76, 3], [7, 74, 1], [8, 71, 2], [10, 67, 2], [12, 69, 4], [16, 67, 2], [18, 71, 2], [20, 72, 2], [22, 76, 1], [23, 74, 1], [24, 69, 2], [26, 66, 2], [28, 67, 4]],
};
