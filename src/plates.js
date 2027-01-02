// Islands over islands (docs/stacked-land.md, "Plates"): land in two layers, for a map whose file has `plates`, `decks` or `hung` (the Echelon). Rules only, as data; no dice, no drawing.
//   plates: [{ n, p, deep, x, z, cell, cols, rows, y, s, low }]: an island hung over other land, inside the line `p`. Its top is a grid of heights (base64 Int16, decimetres; NONE where it isn't) with a surface for each spot (base64 Uint8, into KINDS).
//           low: whoever is under this height there is beneath it, on the map's own land.
//   decks:  [{ n, half, rail, p: [x, z, y, ...] }]: a way through the air as it bends and climbs, half as wide as `half`. Any number may cross: you are on the highest one that isn't over your head.
//   hung:   [{ n, low, deep, p: [x, z, ...] }]: an island that is the map's own land but hangs over the sea. Under `low`, or off its edge, there is the sea. deep: how far its rock goes down, for the drawing.
// world.js asks (setStack) only while somebody's height is told (feetAt): everything laid on the land as the map loads finds only the map's own.
export const NONE = -32768, KINDS = ['grass', 'dirt', 'gravel', 'road', 'rock', 'sand'], STEP = 3, LIP = 3;      // STEP: m over your feet that a deck is still one you are on. LIP: m out from a hung island's edge where the land's own grid still slopes up to it
const ROOM = 16, key = (x, z) => Math.floor(x / ROOM) * 4096 + Math.floor(z / ROOM), bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const readPlate = p => ({ ...p, y: new Int16Array(bytes(p.y).buffer), s: bytes(p.s), x1: p.x + (p.cols - 1) * p.cell, z1: p.z + (p.rows - 1) * p.cell });
// The height of a plate's top, or null off it.
export function topOf(p, x, z) {
  const fx = (x - p.x) / p.cell, fz = (z - p.z) / p.cell, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= p.cols - 1 || j >= p.rows - 1) return null;
  const k = j * p.cols + i, a = p.y[k], b = p.y[k + 1], c = p.y[k + p.cols], d = p.y[k + p.cols + 1]; if (a === NONE || b === NONE || c === NONE || d === NONE) return null;
  const u = fx - i, v = fz - j; return ((a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v) / 10;
}
export const within = (p, x, z) => { let on = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) on = !on; return on; };
export const offEdge = (p, x, z) => { let least = 1e9; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const ex = p[i] - p[j], ez = p[i + 1] - p[j + 1], t = Math.max(0, Math.min(1, ((x - p[j]) * ex + (z - p[j + 1]) * ez) / (ex * ex + ez * ez || 1))); least = Math.min(least, Math.hypot(x - p[j] - ex * t, z - p[j + 1] - ez * t)); } return least; };

// land(x, z): the map's own ground there. sea: { i, y } which of its waters is the sea, and how high.
export function createStack({ plates = [], decks = [], hung = [] }, { land, sea }) {
  const P = plates.map(readPlate), WAYS = new Map(), HANG = new Map(), none = [];
  const put = (map, x0, z0, x1, z1, it) => { for (let i = Math.floor(x0 / ROOM); i <= Math.floor(x1 / ROOM); i++) for (let j = Math.floor(z0 / ROOM); j <= Math.floor(z1 / ROOM); j++) { const k = i * 4096 + j, l = map.get(k); l ? l.push(it) : map.set(k, [it]); } };
  for (const d of decks) for (let i = 3; i < d.p.length; i += 3) { const [ax, az, ay, bx, bz, by] = d.p.slice(i - 3, i + 3), L = Math.hypot(bx - ax, bz - az); if (L > 0.01) put(WAYS, Math.min(ax, bx) - d.half, Math.min(az, bz) - d.half, Math.max(ax, bx) + d.half, Math.max(az, bz) + d.half, { d, ax, ay, az, by, L, s: (bx - ax) / L, c: (bz - az) / L, first: i === 3, last: i + 3 >= d.p.length }); }
  for (const h of hung) { const xs = h.p.filter((_, i) => !(i % 2)), zs = h.p.filter((_, i) => i % 2); put(HANG, Math.min(...xs) - LIP, Math.min(...zs) - LIP, Math.max(...xs) + LIP, Math.max(...zs) + LIP, h); }
  // The deck at (x, z) that somebody at height y is on: the highest that isn't more than STEP over them. `room`: as far again out from its sides.
  const deckAt = (x, z, y, room = 0) => { let best = null; for (const q of WAYS.get(key(x, z)) ?? none) { const dx = x - q.ax, dz = z - q.az, u = dx * q.s + dz * q.c, v = dx * q.c - dz * q.s, past = 0.4; if (u < (q.first ? 0 : -past) || u > q.L + (q.last ? 0 : past) || Math.abs(v) > q.d.half + room) continue; const h = q.ay + (q.by - q.ay) * Math.max(0, Math.min(1, u / q.L)); if (h - STEP <= y && (!best || h > best.y + 0.02 || h > best.y - 0.02 && Math.abs(v) < Math.abs(best.v))) best = { q, u, v, y: h }; } return best; };
  // Whether another deck crosses `d` here at about its height: no rail stands across a crossing.
  const crossed = (x, z, y, d) => (WAYS.get(key(x, z)) ?? none).some(q => { if (q.d === d) return false; const dx = x - q.ax, dz = z - q.az, u = dx * q.s + dz * q.c; return u >= -0.4 && u <= q.L + 0.4 && Math.abs(dx * q.c - dz * q.s) <= q.d.half && Math.abs(q.ay + (q.by - q.ay) * u / q.L - y) < 1; });
  // What is under somebody at (x, z) and height y, if not the map's own land: { y, s: its surface, n, wet } or null. The last answer is kept: world.js asks twice or more for each spot.
  const now = { x: NaN, z: 0, y: 0, at: null };
  const find = (x, z, y) => {
    let at = null;
    for (const h of HANG.get(key(x, z)) ?? none) { const on = within(h.p, x, z); if (on ? y < h.low : offEdge(h.p, x, z) < LIP) at = { y: sea.y - 0.6, s: 'water', n: '', wet: true }; else if (on) { at = null; break; } }
    for (const p of P) if (x >= p.x && x <= p.x1 && z >= p.z && z <= p.z1 && y > p.low) { const t = topOf(p, x, z); if (t !== null && !(at && !at.wet && at.y > t)) at = { y: t, s: KINDS[p.s[Math.round((z - p.z) / p.cell) * p.cols + Math.round((x - p.x) / p.cell)]], n: p.n, p }; }
    const d = WAYS.size ? deckAt(x, z, y) : null;
    if (d) { const under = at ? at.y : land(x, z); if (d.y > under - 0.02 || under > y + STEP) at = { y: d.y, s: d.q.d.s ?? 'dirt', n: d.q.d.n, d }; }
    return at;
  };
  const at = (x, z, y) => { if (now.x !== x || now.z !== z || now.y !== y) { now.at = find(x, z, y); now.x = x; now.z = z; now.y = y; } return now.at; };
  const SOLID = new Map();
  return {
    plates: P, decks, hung, at, get name() { return now.at?.n ?? ''; },
    over: (x, z, y) => at(x, z, y) !== null,
    height: (x, z) => now.at.y, surface: () => now.at.s, water: () => now.at.wet ? sea.i : -1,
    // Somebody solid on a plate: a trunk, a wall. put(plate's name, x, z, r).
    solid(n, x, z, r) { const k = key(x, z), l = SOLID.get(k); l ? l.push({ n, x, z, r }) : SOLID.set(k, [{ n, x, z, r }]); },
    blocked(x, z, body) {
      const on = now.at; if (!on || on.wet) return null;
      if (on.p) { const i = Math.floor(x / ROOM), j = Math.floor(z / ROOM); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const s of SOLID.get(a * 4096 + b) ?? none) { if (s.n !== on.n) continue; const dx = x - s.x, dz = z - s.z, r = s.r + body, d = Math.hypot(dx, dz); if (d < r && d > 0) return [dx / d, dz / d, r - d, true]; } return null; }
      const { q, v, u } = on.d, deep = q.d.rail ? Math.abs(v) + Math.min(body, 0.45) - q.d.half : 0;                        // its ropes or rails, but not at the ends
      return deep > 0 && !(q.first && u < 1.5) && !(q.last && u > q.L - 1.5) && !crossed(x, z, on.y, q.d) ? [-q.c * Math.sign(v), q.s * Math.sign(v), deep] : null;
    },
  };
}
// Ground is drawn as one sheet that runs down a cliff: takes out of an indexed mesh (positions `pos`, 3 to a point) each triangle that hangs off a `hung` island's edge, so that it stands free. The land's own grid goes a little past the edge at the
// edge's height (tools/build_echelon.mjs), so a corner there is brought in to the edge itself.
export const nearHung = (hung, x0, z0, x1, z1) => hung.filter(h => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < h.p.length; i += 2) { a = Math.min(a, h.p[i]); b = Math.max(b, h.p[i]); c = Math.min(c, h.p[i + 1]); d = Math.max(d, h.p[i + 1]); } return x1 > a - 8 && x0 < b + 8 && z1 > c - 8 && z0 < d + 8; });
export function cutLoose(index, pos, hung) {
  const side = new Int32Array(pos.length / 3).fill(-2), kept = [];
  const up = i => {
    if (side[i] !== -2) return side[i]; const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let v = -1;
    hung.forEach((h, n) => { if (v >= 0 || y < h.low - 1) return; if (within(h.p, x, z)) { v = n; return; } let best = 64, at = null; for (let a = 0, b = h.p.length - 2; a < h.p.length; b = a, a += 2) { const ex = h.p[a] - h.p[b], ez = h.p[a + 1] - h.p[b + 1], t = Math.max(0, Math.min(1, ((x - h.p[b]) * ex + (z - h.p[b + 1]) * ez) / (ex * ex + ez * ez || 1))), u = h.p[b] + ex * t, w = h.p[b + 1] + ez * t, d = (x - u) ** 2 + (z - w) ** 2; if (d < best) { best = d; at = [u, w]; } } if (at) { v = n; [pos[i * 3], pos[i * 3 + 2]] = at; } });
    return side[i] = v;
  };
  // (a corner can also be partway down the cliff: whatever is that steep under an island's edge is the cliff)
  const cliff = (a, b, c) => { const y = [a, b, c].map(i => pos[i * 3 + 1]); return Math.max(...y) - Math.min(...y) > 12 && hung.some(h => [a, b, c].some(i => pos[i * 3 + 1] < h.low && (within(h.p, pos[i * 3], pos[i * 3 + 2]) || offEdge(h.p, pos[i * 3], pos[i * 3 + 2]) < 10))); };
  for (let i = 0; i < index.length; i += 3) { const a = up(index[i]); if (a === up(index[i + 1]) && a === up(index[i + 2]) && !(a < 0 && cliff(index[i], index[i + 1], index[i + 2]))) kept.push(index[i], index[i + 1], index[i + 2]); }
  return kept;
}
