// What people left (Finn, 2026-12-28, "I like history and trains", of: "Initials in a bench, a height chart on a doorframe, a boot full of flowers on a fence post. They're never explained."). An old bench on every island, a boot
// on a few, two doorways with no house round them, and one game of chess. RULES: no prompt, no toast, no count, no mark on a map, nobody says a word of it, and nothing that answers it is ever added. A bench can be sat on, like any bench.
// They do agree with each other: read docs/old-line.md ("What was left") before you add one or change a letter.
// Where each is was found with tools/leftspots.mjs and copied here, so nothing is looked for as the game loads. No drawing here: leftMesh.js draws them. The two that belong to the signal box and to Tansy are drawn with those (oldlineMesh.js).
import { MAP_ID } from './maps.js';

// bench: [x, z, which way you look, the year]; boot: [x, z, which way the fence looks, which boot, whose]; door: [x, z, which way it looks, whose]; board: [x, z, turn].
export const AT = {
  tutorial: { bench: [-338.8, 1.9, 4.32, 62, 'W'], boot: [75.5, 71.4, 1.54, 1, 'oxblood'] },      // (the W is Story mode's: docs/old-line.md)
  bridges: { bench: [226.8, -605.4, 1.96, 63], boot: [-463.6, 353.4, -0.45, 1, 'olive'] },
  wheelhouse: { bench: [-271.6, -569, 0, 64] },
  highflange: { bench: [-683.6, 33, 5.11, 65] },
  paradise: { bench: [-229.4, -429, 0.79, 66] },
  fellsisland: { bench: [47.9, 442.1, 3.14, 67] },
  highland: { bench: [-463.1, -738.7, 3.14, 68], boot: [-732.7, -182.3, 1.81, -1, 'blue'], board: [-6.7, -659.8, -1.47] },
  redwood: { bench: [737.5, -223.9, 1.18, 69], boot: [879.9, 95.2, -1.74, 1, 'blue'] },
  driftless: { bench: [89.2, -742.7, 3.53, 70], door: [241, 704.5, 3.11, 'H'] },
  volcano: { bench: [218.4, -573.8, 3.14, 71] },
  strade: { bench: [-618.3, -628.5, 3.14, 72], boot: [747.4, -914.5, 0.2, -1, 'olive'] },
  fattire: { bench: [21.8, -635.6, 2.75, 73] },
  harvard: { bench: [370.4, -755.1, 3.14, 74] },
  dropout: { bench: [-221.8, 601.3, 0.39, 75] },
  homespoke: { bench: [125.3, 605.1, 0.39, 76], board: [568.5, 177.5, 2.18] },
  fourwinds: { bench: [-460.8, -197.8, 0.79, 77], door: [331.1, 77.6, 2.53, 'O'] },
  ridgegap: { boot: [354.9, 139.5, 1.57, -1, 'oxblood'] },      // where the signal box's garden ends; its bench is on the platform at Tansy
};
// How tall they were, and when: [year, metres].
export const GREW = {
  O: [[46, 1.02], [47, 1.08], [48, 1.15], [49, 1.2], [50, 1.26], [52, 1.37], [53, 1.41], [55, 1.55], [56, 1.64], [57, 1.7], [58, 1.725]],
  H: [[47, 0.98], [48, 1.05], [49, 1.12], [51, 1.23], [52, 1.29], [53, 1.36], [54, 1.43], [56, 1.55], [57, 1.585]],
  D: [[71, 0.95], [72, 1.02], [73, 1.09], [74, 1.15], [75, 1.21], [76, 1.27], [77, 1.33], [78, 1.4], [79, 1.47], [80, 1.53], [81, 1.57], [83, 1.6]],
  S: [[74, 0.93], [75, 1.01], [76, 1.07], [77, 1.14], [78, 1.19], [79, 1.25], [80, 1.31], [81, 1.37], [82, 1.45], [83, 1.54], [85, 1.69], [86, 1.74]],
};
export const cut = year => `O + H${year >= 68 ? ' + D' : ''}${year >= 71 ? ' + S' : ''}  ’${year}`;       // what is cut in the bench of that year

// The game: Morphy's in the box at the opera, Paris, 1858. A move each day, on both islands, and one more day to look at how it ended before the pieces are set up again.
const GAME = 'e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8'.split(' ');
export const MOVES = GAME.length;
export function boardOn(day) {                          // what stands where: { e4: 'P', e5: 'p', ... }, white in capitals
  const B = {}, back = 'rnbqkbnr'; [...'abcdefgh'].forEach((f, i) => { B[f + 1] = back[i].toUpperCase(); B[f + 2] = 'P'; B[f + 7] = 'p'; B[f + 8] = back[i]; });
  const n = ((Math.floor(day) % (MOVES + 1)) + MOVES + 1) % (MOVES + 1);
  for (const m of GAME.slice(0, n)) { const a = m.slice(0, 2), b = m.slice(2); B[b] = B[a]; delete B[a]; if (m === 'e1c1' && B[b] === 'K') { B.d1 = B.a1; delete B.a1; } }
  return B;
}

export const LEFT = { list: [], seats: [] };
// Called once, after everything that is laid (main.js, check.mjs); no dice, and nothing is moved for them.
export function layLeft(world) {
  if (LEFT.list.length) return LEFT;
  const bare = (x, z) => world.height(x, z, false);
  for (const [k, q] of Object.entries(AT[MAP_ID] ?? {})) {
    const [x, z, a, ...what] = q, s = Math.sin(a), c = Math.cos(a), at = (u, w) => [x + c * u + s * w, z - s * u + c * w], solid = (u, w, hw, hd, low) => world.addSolid(...at(u, w), s, c, hw, hd, low);
    const under = (...pts) => { const h = pts.map(p => bare(...at(...p))); return [Math.max(...h), Math.min(...h)]; };
    let y, foot;
    if (k === 'bench') { [y, foot] = under([-0.7, 0], [0.7, 0], [0, 0.4], [0, -0.2]); solid(0, -0.05, 0.85, 0.24, 0.5); for (const u of [-0.42, 0.42]) { const [X, Z] = at(u, 0.02); LEFT.seats.push({ x: X, z: Z, a, y: y + 0.47, n: 'the old bench' }); } }
    if (k === 'boot') { [y, foot] = under([0, 0]); for (const u of [-1.9, 0, 1.9]) solid(u, 0, 0.09, 0.09, 1.1); for (const u of [-0.95, 0.95]) solid(u, 0, 0.86, 0.05, 1); }
    if (k === 'door') { [y, foot] = under([-0.6, 0], [0.6, 0], [0, 0.6]); for (const u of [-0.6, 0.6]) solid(u, 0, 0.09, 0.1); solid(-0.4, -4.1, 0.95, 0.5); }
    if (k === 'board') { [y, foot] = under([0, 0]); solid(0, 0, 0.4, 0.4, 0.75); for (const u of [-0.95, 0.95]) { solid(u, 0, 0.22, 0.22, 0.45); const [X, Z] = at(u, 0); LEFT.seats.push({ x: X, z: Z, a: a - Math.sign(u) * Math.PI / 2, y: bare(X, Z) + 0.46, n: 'a stump' }); } }
    world.clearLanes(k === 'bench' ? [[...at(-0.8, 0.2), ...at(0.8, 0.2), 1]] : k === 'boot' ? [[...at(-1.6, 0.4), ...at(1.6, 0.4), 0.9]] : k === 'door' ? [[...at(-1.2, 1), ...at(1.2, 1), 1.3], [...at(-0.4, -4), ...at(-0.4, -1), 1.2]] : [[...at(-1, 0), ...at(1, 0), 0.8]]);      // what is growing in it: only plants, for each was found clear of trees
    LEFT.list.push({ k, x, z, a, y, foot, what, at });
  }
  return LEFT;
}
