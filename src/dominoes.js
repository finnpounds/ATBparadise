// Dominoes, the rules and the other player. No drawing, so check.mjs can play whole games.
//
// Ported from Finn's BoneSim (github.com/finnpounds/BoneSim, lib/dominoes.js and lib/ai.js), with its
// rules kept: a double-six set; 7 tiles each and 14 in the boneyard; the highest double in either hand
// starts the line; whoever cannot play draws until they can (or the boneyard runs out, then passes);
// first to empty their hand wins; whoever closes the line (both ends the same number, all 8 of that
// number in it) wins; a blocked game goes to the lower pip count. The other player picks each move by
// playing many random games out from it, as BoneSim's does.
//
// Two changes from BoneSim: a deal with no doubles in either hand is dealt again (BoneSim threw an
// error there), and the other player does not look at your hand or the boneyard. Its playouts deal the
// tiles it cannot see at random each time, so it plays on what it could know.

export function set() {
  const tiles = [];
  for (let i = 0; i <= 6; i++) for (let j = i; j <= 6; j++) tiles.push([i, j]);
  return tiles;
}

export function shuffle(tiles, rand = Math.random) {
  const a = tiles.map(t => [...t]);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const same = (a, b) => a[0] === b[0] && a[1] === b[1];
export const pips = hand => hand.reduce((s, t) => s + t[0] + t[1], 0);

// A new game: { line, you, them, yard, turn (0 you, 1 them), over, winner, why }.
export function deal(rand = Math.random) {
  for (;;) {
    const tiles = shuffle(set(), rand);
    const yard = tiles.slice(0, 14), them = tiles.slice(14, 21), you = tiles.slice(21);
    const doubles = [...them, ...you].filter(([a, b]) => a === b);
    if (!doubles.length) continue;
    const first = doubles.reduce((m, t) => (t[0] > m[0] ? t : m));
    const yours = you.some(t => same(t, first));
    return {
      line: [first],
      you: you.filter(t => !same(t, first)),
      them: them.filter(t => !same(t, first)),
      yard,
      turn: yours ? 1 : 0,       // whoever laid the first double has had their go
      opened: yours ? 'you' : 'them',
      over: false, winner: null, why: null,
    };
  }
}

export const ends = line => [line[0][0], line[line.length - 1][1]];

// Every way a tile in the hand goes on: { index, side: 'left' | 'right', tile }.
export function moves(hand, line) {
  const [left, right] = ends(line), out = [];
  hand.forEach((t, index) => {
    if (t[0] === right || t[1] === right) out.push({ index, side: 'right', tile: t });
    if ((t[0] === left || t[1] === left) && left !== right) out.push({ index, side: 'left', tile: t });
  });
  return out;
}

// Lays a move: returns the new line and hand.
export function lay(line, hand, move) {
  const t = hand[move.index], rest = hand.filter((_, i) => i !== move.index);
  const [left, right] = ends(line);
  if (move.side === 'right') return { line: [...line, t[0] === right ? [...t] : [t[1], t[0]]], hand: rest };
  return { line: [t[1] === left ? [...t] : [t[1], t[0]], ...line], hand: rest };
}

// Both ends the same number and all eight of it in the line: nobody can play on it.
export function closed(line) {
  const [left, right] = ends(line);
  return left === right && line.reduce((n, t) => n + (t[0] === left) + (t[1] === left), 0) === 8;
}

// Is it over? who: the one who just played. Sets over, winner ('you' | 'them' | 'draw'), why.
export function settle(g, who) {
  const end = (winner, why) => Object.assign(g, { over: true, winner, why });
  if (!g.you.length) return end('you', 'out');
  if (!g.them.length) return end('them', 'out');
  if (closed(g.line)) return end(who, 'closed');
  if (!g.yard.length && !moves(g.you, g.line).length && !moves(g.them, g.line).length) {
    const a = pips(g.you), b = pips(g.them);
    return end(a < b ? 'you' : b < a ? 'them' : 'draw', 'blocked');
  }
  return g;
}

// ---- The other player ----
// One random game from here; true if `me` wins. hands[0] moves next.
function playout(line, hands, yard, rand, maxTurns = 150) {
  hands = hands.map(h => h.map(t => [...t]));
  yard = yard.map(t => [...t]);
  let turn = 0, passes = 0;
  for (let i = 0; i < maxTurns; i++) {
    const p = turn % 2, h = hands[p], ms = moves(h, line);
    if (!ms.length) {
      if (yard.length) { h.push(yard.pop()); continue; }       // draw until you can play
      if (++passes >= 2) return pips(hands[1]) <= pips(hands[0]);   // blocked: the lower pip count wins
      turn++; continue;
    }
    passes = 0;
    const m = ms[Math.floor(rand() * ms.length)], r = lay(line, h, m);
    line = r.line; hands[p] = r.hand;
    if (!r.hand.length || closed(line)) return p === 1;        // hands[1] is the one choosing (it moved first)
    turn++;
  }
  return false;
}

// The other player's move: tries each, plays `sims` random games out from it, keeps the one that won most.
// It sees only its own hand and the line: the rest (your hand and the boneyard) is dealt again at random
// for each playout, in the right numbers.
export function choose(g, sims = 50, rand = Math.random) {
  const ms = moves(g.them, g.line);
  if (ms.length <= 1) return ms[0] ?? null;
  const unseen = set().filter(t => !g.line.some(l => same(l, t) || same(l, [t[1], t[0]])) && !g.them.some(h => same(h, t)));
  let best = null, most = -1;
  for (const m of ms) {
    const r = lay(g.line, g.them, m);
    if (!r.hand.length || closed(r.line)) return m;            // a winning move needs no thought
    let wins = 0;
    for (let s = 0; s < sims; s++) {
      const pool = shuffle(unseen, rand);
      const you = pool.slice(0, g.you.length), yard = pool.slice(g.you.length);
      // [you, them]: you move next; them is the chooser, second in the list.
      if (playout(r.line, [you, r.hand], yard, rand)) wins++;
    }
    if (wins > most) { most = wins; best = m; }
  }
  return best;
}

// The other player's whole turn: draws until it can play, then plays. Returns what happened, as
// { drew: n, move } (move null when it had to pass).
export function theirTurn(g, sims = 50, rand = Math.random) {
  let drew = 0;
  while (!moves(g.them, g.line).length && g.yard.length) { g.them.push(g.yard.pop()); drew++; }
  const m = choose(g, sims, rand);
  if (m) { const r = lay(g.line, g.them, m); g.line = r.line; g.them = r.hand; }
  g.turn = 0;
  settle(g, 'them');
  return { drew, move: m };
}

// Your move: lays it, hands the turn over.
export function yourMove(g, m) {
  const r = lay(g.line, g.you, m);
  g.line = r.line; g.you = r.hand; g.turn = 1;
  settle(g, 'you');
}

// You cannot play: draws one tile (BoneSim draws one per press). If the boneyard is empty you pass.
export function yourDraw(g) {
  if (g.yard.length) { const t = g.yard.pop(); g.you.push(t); return t; }
  g.turn = 1;
  settle(g, 'you');
  return null;
}
