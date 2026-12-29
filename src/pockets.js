// Things for a pocket that are only for fun (Finn, 2026-12-28: "continue with item analysis as well", then of the drawn page "keep going, your ideas here are all the right ones"): a footbag people come and
// make a circle for, a boomerang, a kite of your own, a deck of cards. Rules only, all in metres and seconds; pocketPlay.js is you playing them. Every number here is a guess.
//
// Kept in the rider's bag: state.pantry.fun = [ids], state.pantry.funBest = { sack, boom, cards }.
export const FUN = {
  sack:  { icon: '🟤', name: 'Footbag', price: 3, note: 'Keep it up. Whoever is about walks over and makes a circle' },
  boom:  { icon: '🪃', name: 'Boomerang', price: 7, note: 'Out to the right of the wind, and round. It comes back if you got it right' },
  kite:  { icon: '🪁', name: 'Kite', price: 12, note: 'Your own, off any hill with a bit of wind on it' },
  cards: { icon: '🃏', name: 'Deck of cards', price: 4, note: 'One quick game by yourself, for a rainy hour' },
};
const P = s => s.pantry ??= {};
export const funOf = s => Object.keys(FUN).filter(id => s.pantry?.fun?.includes(id));
export function giveFun(s, id) { const l = P(s).fun ??= []; if (FUN[id] && !l.includes(id)) l.push(id); }
export const funBest = (s, id) => s.pantry?.funBest?.[id] ?? 0;
// A score: true if it is the best so far.
export function funScore(s, id, n) { if (!(n > funBest(s, id))) return false; (P(s).funBest ??= {})[id] = n; return true; }
export const FUN_STORE = Object.entries(FUN).map(([id, f]) => ({ key: `fun.${id}`, group: 'For the evening', name: f.name, note: f.note, price: f.price, icon: f.icon, give: s => giveFun(s, id), once: s => funOf(s).includes(id) }));

// ---- The footbag. It drops slower than a real one would, so there is time to get under it. ----
export const SACK = { g: 6.4, low: 0.1, high: 1.08, near: 0.72, best: 0.42, each: 1.0, pass: 1.25, roam: 1.7, stall: 2.5, hack: 3 };
export const newSack = () => ({ x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, phase: 'hand', t: 0, n: 0, who: 'you', touched: new Set(), hold: 0 });
// Off a foot at (x, y, z) to come down to foot height at (tx, tz) in T seconds.
export function send(b, tx, tz, T) { b.vx = (tx - b.x) / T; b.vz = (tz - b.z) / T; b.vy = (SACK.best - b.y) / T + SACK.g * T / 2; b.phase = 'air'; b.t = 0; }
export function sackFall(b, dt) {
  if (b.phase !== 'air') return false;
  b.t += dt; b.vy -= SACK.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
  if (b.y > 0.04) return false;
  Object.assign(b, { y: 0.04, vx: 0, vy: 0, vz: 0, phase: 'down', t: 0 }); return true;
}
// Your foot goes at it, you at (x, z): null if there is nothing to kick, else how clean (0 to 1) and with what.
export function touch(b, x, z) {
  if (b.phase !== 'air' || b.vy > 1.2 || b.y < SACK.low || b.y > SACK.high || Math.hypot(b.x - x, b.z - z) > SACK.near) return null;
  return { clean: Math.max(0, 1 - Math.abs(b.y - SACK.best) / 0.5), with: b.y > 0.74 ? 'knee' : b.y < 0.2 ? 'toe' : 'inside' };
}
export const stray = (clean, dice) => { const r = 0.08 + (1 - clean) * 1.05, a = dice() * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r]; };
// Seconds till it is down at foot height: for the ring on the ground that closes on it.
export const due = b => b.phase !== 'air' ? 0 : Math.max(0, (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * SACK.g * (b.y - SACK.best)))) / SACK.g);

// ---- The boomerang: rather more than a whole circle to the left, carried on the wind the while, so thrown into the wind and a bit to the right of it, it comes round to you. Harder in more wind. ----
export const BOOM = { round: 7.3, blow: 0.34, light: 2.5, strong: 5, reach: 1.35, low: 0.25, high: 2.25 };
export const boomThrow = (x, y, z, yaw, power) => ({ x, y, z, y0: y, a: yaw, r: 5.5 + 7.5 * power, v: 12 + 6 * power, turned: 0, t: 0, far: 0, x0: x, z0: z, spin: 0, phase: 'air' });
// The wind it feels: never none, never a gale, or there would be days it could not be done.
export const boomWind = ([x, z]) => { const l = Math.hypot(x, z) || 1, k = Math.max(BOOM.light, Math.min(BOOM.strong, l)) / l; return [x * k || BOOM.light, z * k]; };
// wind: [x, z] m/s, the way it blows (boomWind). ground: its height; hits: is something in the way.
export function boomStep(b, dt, wind, ground = 0, hits = false) {
  if (b.phase !== 'air') return null;
  b.t += dt; b.spin += dt * 22;
  const k = Math.min(1, b.turned / BOOM.round), v = b.v * (1 - 0.45 * k), w = v / b.r;             // slower all the way round
  if (k < 1) { b.a += w * dt; b.turned += w * dt; b.x += Math.sin(b.a) * v * dt; b.z += Math.cos(b.a) * v * dt; b.down = 0; }
  else { b.down += dt; const g = Math.max(0, 1 - b.down / 0.9); b.x += Math.sin(b.a) * v * g * dt * 0.45; b.z += Math.cos(b.a) * v * g * dt * 0.45; }   // round: it hangs, and comes down spinning
  b.x += wind[0] * BOOM.blow * dt; b.z += wind[1] * BOOM.blow * dt;
  b.y = k < 1 ? b.y0 + 3.4 * Math.sin(Math.PI * Math.min(1, k * 0.9)) : b.y - (0.5 + 0.55 * b.down) * dt;
  b.far = Math.max(b.far, Math.hypot(b.x - b.x0, b.z - b.z0));
  if (hits) { b.phase = 'down'; b.y = Math.max(ground, b.y); return 'hit'; }
  if (b.y <= ground + 0.03) { b.phase = 'down'; b.y = ground + 0.03; return 'down'; }
  return null;
}
export const catchable = (b, x, z, ground) => b.phase === 'air' && b.turned > 3 && b.y - ground > BOOM.low && b.y - ground < BOOM.high && Math.hypot(b.x - x, b.z - z) < BOOM.reach;
// Where one thrown so would come down on the flat, from where you stand: for the words that say how to turn, and for the check.
export function boomEnds(yaw, power, wind) { const b = boomThrow(0, 1.5, 0, yaw, power); for (let i = 0; i < 1800 && b.y > 0.9 || b.turned < BOOM.round; i++) boomStep(b, 1 / 60, wind); return [b.x, b.z]; }
// The way to throw it for this wind and this hard: radians, and how far off it still comes down.
export function boomWay(power, wind) { let best = null; for (let i = 0; i < 53; i++) { const a = i < 48 ? i / 48 * Math.PI * 2 : best[0] + (i - 50) * 0.03, [x, z] = boomEnds(a, power, wind), d = Math.hypot(x, z); if (!best || d < best[1]) best = [a, d]; } return best; }
// ... and how hard, of five ways: what suits this wind. { a, d, hard }
export function boomBest(wind) { let best = null; for (const hard of [0, 0.25, 0.5, 0.75, 1]) { const [a, d] = boomWay(hard, wind); if (!best || d < best.d) best = { a, d, hard }; } return best; }

// ---- Cards: seven piles of four, face up, and one card to build on, up or down by one, whatever the suit; a king and an ace are neighbors. Nothing left on the table and you have won. ----
export const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const EACH = 4;
export function deal(dice) {
  const d = Array.from({ length: 52 }, (_, i) => i);
  for (let i = 51; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return { piles: Array.from({ length: 7 }, (_, i) => d.slice(i * EACH, i * EACH + EACH)), top: d[7 * EACH], stock: d.slice(7 * EACH + 1), row: 0, most: 0 };
}
export const goes = (a, b) => { const q = Math.abs(a % 13 - b % 13); return q === 1 || q === 12; };
export function playPile(g, i) { const c = g.piles[i]?.at(-1); if (c == null || !goes(c, g.top)) return false; g.piles[i].pop(); g.top = c; g.most = Math.max(g.most, ++g.row); return true; }
export function turnUp(g) { if (!g.stock.length) return false; g.top = g.stock.pop(); g.row = 0; return true; }
export const cardsLeft = g => g.piles.reduce((n, p) => n + p.length, 0);
export const stuck = g => !g.stock.length && !g.piles.some(p => p.length && goes(p.at(-1), g.top));
