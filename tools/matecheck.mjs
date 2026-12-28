// Proves a mate in one (src/halfstep.js, MATES): matesIn('6k1/5ppp/...', 'd1', 'd8') moves White's piece and says whether Black is in check with no way out. legal() whether the move may be made at all.
// Only what those boards need: no castling, no taking in passing, no pawns becoming anything.
const at = s => ['abcdefgh'.indexOf(s[0]), +s[1] - 1], white = p => p && p === p.toUpperCase();
export const parse = fen => { const B = {}; fen.split('/').forEach((row, i) => { let x = 0; for (const c of row) if (+c) x += +c; else B[`${x++},${7 - i}`] = c; }); return B; };
const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]], BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ALL = [...ROOK, ...BISHOP], KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
function reach(B, k, attack) {
  const [x, y] = k.split(',').map(Number), p = B[k], w = white(p), out = [], put = (a, b) => { if (a < 0 || b < 0 || a > 7 || b > 7) return false; const q = B[`${a},${b}`]; if (!q || white(q) !== w || attack) out.push(`${a},${b}`); return !q; };
  const K = p.toLowerCase(); if (K === 'n') for (const [a, b] of KNIGHT) put(x + a, y + b); if (K === 'k') for (const [a, b] of ALL) put(x + a, y + b);
  for (const [a, b] of { r: ROOK, b: BISHOP, q: ALL }[K] ?? []) for (let i = 1; put(x + a * i, y + b * i); i++);
  if (K === 'p') { const d = w ? 1 : -1; for (const a of [-1, 1]) { const q = B[`${x + a},${y + d}`]; if (attack || q && white(q) !== w) put(x + a, y + d); } if (!attack && !B[`${x},${y + d}`]) { put(x, y + d); if (y === (w ? 1 : 6) && !B[`${x},${y + 2 * d}`]) put(x, y + 2 * d); } }
  return out;
}
const checked = (B, w) => { const k = Object.keys(B).find(q => B[q] === (w ? 'K' : 'k')); return Object.keys(B).some(q => white(B[q]) !== w && reach(B, q, true).includes(k)); };
const play = (B, a, b) => { const C = { ...B, [b]: B[a] }; delete C[a]; return C; };
export const legal = (fen, a, b) => { const B = parse(fen), f = at(a).join(), t = at(b).join(); return !!white(B[f]) && reach(B, f).includes(t) && !checked(play(B, f, t), true); };
export function matesIn(fen, a, b) { const B = play(parse(fen), at(a).join(), at(b).join()); return checked(B, false) && !Object.keys(B).some(q => !white(B[q]) && reach(B, q).some(t => !checked(play(B, q, t), false))); }
