// Outcrop, Fells Island (Finn, 2026-12-29, of six main streets drawn: "and these cities are good - honestly there could be more like this"): a street of granite houses that runs down across the meadow north of Fells Harbour to a wharf with a light at the end of it.
// Up its middle lies a back of bare rock nobody could shift: you ride up onto it at the top, it stays level while the street goes down on both sides, and it ends in four steps you can roll or jump.
// The shape of the ground is GROUND, asked by world.js for every spot in its box (world.setGround); the rest is data, as for the other centers (centers.js). graniteMesh.js draws the ground. docs/centers.md.
// The names, the people and their words are Claude's, not judged by Finn.
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, PI = Math.PI;
export const Z = 31, X0 = -558, X1 = -470, SEA = 8.31, FLAT = 16.2, LIP = 18.6;      // the middle of the street, the quay's edge, its top end, the water, and how far from the middle it is level and where its walls have come up to the land
export const lie = x => 10.05 + 4.55 * cl((x + 555) / 85);                     // how high the street is: one in nineteen down to the quay
const TREADS = [[20, 0.62], [25.5, 0.62], [31, 0.6], [36.5, 9]];               // the rock's steps, from its top end: how far along, and how far down
export function rock(x, z) {                                                    // how far the rock stands out of the street there
  const p = -489 - x, q = Math.abs(z - Z + 0.5 * Math.sin(p * 0.31)); if (p <= 0 || p > 37.2 || q > 3.9) return 0;
  let top = lie(-489) + 1.05 * ss(0, 9, p) - 0.02 * p; for (const [at, d] of TREADS) top -= d * ss(at, at + 0.7, p);
  const up = Math.max(0, top - lie(x)), w = 3.5 - 0.9 * ss(24, 37, p) - 0.8 * (1 - ss(0, 8, p)) + 0.25 * Math.sin(p * 1.7), side = 0.55 * (1 - ss(w - 0.9, w - 0.5, q)) + 0.45 * (1 - ss(w - 0.15, w + 0.25, q)); return up * side;      // a shelf half way down each side
}
const part = (x, q) => (1 - cl((q - FLAT) / (LIP - FLAT))) * ss(X0 - 2.6, X0 - 0.4, x) * (1 - ss(X1, X1 + 9, x));
export const GROUND = {
  box: [X0 - 4, Z - 20, X1 + 10, Z + 20],
  at(x, z, h) { const k = part(x, Math.abs(z - Z)); return k > 0 ? h + (lie(x) + rock(x, z) - h) * k : h; },
  deck() { return null; },
  surface(x, z) { const q = Math.abs(z - Z); return x < X0 - 1 || x > X1 + 1 || q > LIP ? null : rock(x, z) > 0.05 || q > FLAT ? 'rock' : 'road'; },
  sunk(x, z, cell) { const m = cell > 1 ? cell * 1.1 : 0.6; return x > X0 - 3 + m && x < X1 + 1 - m && Math.abs(z - Z) < 19.4 - m ? 12 : 0; },
};

const kit = o => ({ head: 'none', socks: 'none', shoes: 'docs', ...o }), look = o => ({ skin: 4, hair: 'short', hairColor: 'black', beard: 'none', height: 172, ...o });
const STONE = [0xb9b3aa, 0xa9a39b, 0xc6bfb4, 0x9f9a94], SLATE = [0x3f5a66, 0x5a4a44, 0x46605a], DOOR = [0x8e2f2a, 0x23404d, 0x2f4a3a];
let k = 0; const put = (side, x, more) => { const i = k++, h = i % 2 ? 3.7 : 5.5; return { x, z: Z + side * 11.7, a: side > 0 ? PI : 0, w: i % 3 === 1 ? 10.4 : 9.4, d: 8, h, y: lie(x) + 0.26, floors: i % 2 ? 1 : 2, wall: STONE[i % 4], trim: 0xf2ede1, roof: SLATE[i % 3], rise: 3.3, shop: true, board: DOOR[i % 3], ...more }; };
export const WHARF = { x0: X0 - 42, y: lie(X0), half: 2.9 }, LIGHT = [X0 - 47, Z + 15];
const line = (x0, z0, x1, z1) => [x0, z0, x1, z1], W = WHARF.half - 0.12;

export const OUTCROP = {
  id: 'outcrop', map: 'fellsisland', name: 'Outcrop', mid: [-520, Z], r: 74, icon: '🪨', color: '#8f8982', mark: [-500, Z], ground: GROUND,
  floors: [{ x: (X0 + WHARF.x0) / 2 + 0.3, z: Z, s: 1, c: 0, hw: WHARF.half, hd: (X0 - WHARF.x0) / 2 + 0.3, y: WHARF.y, fall: 0, deep: 0.3, color: 0x8a6a48 }, { x: WHARF.x0 - 2, z: Z, s: 1, c: 0, hw: 8, hd: 2.6, y: WHARF.y, fall: 0, deep: 0.3, color: 0x8a6a48 }],
  treads: [{ surface: 'road', half: 7.4, pts: [X1 - 7, Z, X0 + 7, Z] }, { surface: 'gravel', half: 2.2, pts: [-452, 50, -459, 43, -466, 34.5, X1 - 1, Z] }],
  clear: [[X0, Z, X1 - 2, Z, 19.5], [X1, Z, -459, 41, 5], [-459, 41, -452, 50, 3.5]],
  rails: [line(X0 + 0.2, Z - 15, X0 + 0.2, Z - W), line(X0 + 0.2, Z + W, X0 + 0.2, Z + 15), ...[-1, 1].flatMap(s => [line(X0 + 0.2, Z + s * W, WHARF.x0 + 0.6, Z + s * W), line(WHARF.x0 + 0.6, Z + s * W, WHARF.x0 + 0.6, Z + s * 7.9)]), line(WHARF.x0 - 4.5, Z - 7.9, WHARF.x0 - 4.5, Z + 7.9)],
  solids: [{ x: LIGHT[0], z: LIGHT[1], a: 0, w: 4.4, d: 4.4 }],
  houses: [put(-1, -483), put(-1, -496, { name: 'TAKEN FOR GRANITE', under: 'work clothes' }), put(-1, -509), put(-1, -522, { name: 'BOWL OVER', under: 'chowder' }), put(-1, -535), put(1, -483), put(1, -496, { name: 'WHAT A FOGHORN', under: 'coffee, loud' }), put(1, -522), put(1, -535)],
  lamps: [[-477, Z - 6.9], [-477, Z + 6.9], [-502.5, Z - 6.9], [-502.5, Z + 6.9], [-528.5, Z - 6.9], [-528.5, Z + 6.9], [X0 + 1.4, Z - 4.2], [X0 + 1.4, Z + 4.2], [WHARF.x0 - 4, Z - 7.3], [WHARF.x0 - 4, Z + 7.3]],
  seats: [[-506.8, Z + 9, PI], [-511.2, Z + 9, PI], [-550, Z - 13, PI / 2 * 3], [-550, Z + 13, PI / 2 * 3], [WHARF.x0 - 1, Z - 6.8, PI / 2 * 3]],
  harbour: null,
  laps: [
    { name: 'down one side of the rock to the wharf and up the other', pts: [[-452, 49], [-459, 43], [-466, 34.6], [-474, 31], [-483, 28], [-491, 25.6], [-510, 25.4], [-530, 25.8], [-545, 29], [-560, 31], [-585, 31], [-597, 31]] },
    { name: 'over the rock and off the end of it', down: true, pts: [[-466, 34.6], [-474, 31.4], [-486, 31], [-500, 31], [-514, 31], [-526, 31], [-536, 31], [-548, 31]] },
    { name: 'the other side', pts: [[-472, 32], [-483, 34.5], [-491, 36.6], [-510, 36.8], [-530, 36.2], [-545, 33]] },
  ],
  folk: [
    { id: 'alden', n: 'Alden', x: -498.6, z: Z - 6.4, a: 0, sign: 'Taken for Granite', kit: kit({ top: 'tee-rust', bottoms: 'work-pants', eyes: 'wire-specs' }), look: look({ skin: 1, hairColor: 'grey', beard: 'full', height: 183 }), say: ['My great-grandfather was going to move that rock. Any day now.', 'Trousers wear out. That doesn’t.'] },
    { id: 'winslow', n: 'Winslow', x: -524.6, z: Z - 6.4, a: 0, sign: 'Bowl Over', kit: kit({ head: 'bandana', top: 'breton', bottoms: 'overalls' }), look: look({ skin: 3, hair: 'bun', height: 167 }), say: ['White or red? There’s no wrong answer. It’s white.', 'Take it out on the wharf. Mind the gulls.'] },
    { id: 'peregrine', n: 'Peregrine', x: -498.6, z: Z + 6.4, a: PI, sign: 'What a Foghorn', kit: kit({ top: 'tee-mustard', bottoms: 'jorts-knee' }), look: look({ skin: 5, hair: 'curly', height: 176 }), say: ['Sorry? You’ll have to speak up. It goes off at noon.', 'Four steps off the end of the rock. Most people count three.'] },
  ],
  strolls: [[[-478, Z - 6], [-494, Z - 6.2]], [[-504.5, Z + 6.4], [-527, Z + 6.2]], [[-548, Z - 9], [-548, Z + 9]], [[-566, Z - 1.6], [-594, Z - 1.4]]],
};
