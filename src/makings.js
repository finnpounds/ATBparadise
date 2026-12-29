// Food you do something with (Finn, 2026-12-28, of the drawn page: "keep going, your ideas here are all the right ones"): corn turned over the coals, a sandwich you build and
// name, a whole pie that feeds whoever is there. Rules only, no drawing: firesideMesh.js draws them, activities.js has the seat they are made from. The soup is a line in
// SNACKS (snacks.js). Prices, times and what each gives are guesses.
const P = s => { const p = s.pantry ??= {}; p.snack ??= {}; p.meal ??= {}; s.now ??= {}; return p; };

// ---- Corn: four sides, the one underneath cooking. s on the coals: gold from the first, black from the second. ----
export const CORN = { price: 2, gold: 3.5, black: 8 };
export const freshCorn = () => ({ sides: [0, 0, 0, 0], down: 0, turns: 0 });
export const cornCook = (c, dt) => { const was = c.sides[c.down]; c.sides[c.down] += dt; return was < CORN.gold && c.sides[c.down] >= CORN.gold; };   // true as a side comes good
export const cornReady = c => c.sides.every(t => t >= CORN.gold);
export const cornTurn = c => { c.down = (c.down + 1) % 4; c.turns++; };
export const cornAs = c => { const black = c.sides.filter(t => t >= CORN.black).length, pale = c.sides.filter(t => t < CORN.gold).length; return black >= 2 ? 'cornblack' : pale >= 2 ? 'cornpale' : 'corn'; };

// ---- A sandwich: a bread, something in it, and up to three things on top. color: how it is drawn. ----
export const KIT = { n: 2, price: 4 };
export const BREADS = { white: ['White', 0xf3e6c8, 0xc9914f], rye: ['Rye', 0xc9a67a, 0x5e3a20], sour: ['Sourdough', 0xeadfc6, 0x9c6430], roll: ['Hard roll', 0xf0dcb0, 0xd09a4e], bagel: ['Bagel', 0xead2a0, 0xb8793a] };
export const FILLS = { ham: ['Ham', 0xe79a97], turkey: ['Turkey', 0xe8cfb0], cheddar: ['Cheddar', 0xf0a83a], egg: ['Fried egg', 0xf6cf45], pb: ['Peanut butter', 0xb87a3c], tuna: ['Tuna', 0xd9b8a0], hummus: ['Hummus', 0xdcc48c] };
export const TOPS = { mustard: ['Mustard', 0xd9a520], lettuce: ['Lettuce', 0x7fb84e], tomato: ['Tomato', 0xd8402f], pickles: ['Pickles', 0x6f8f35], onion: ['Red onion', 0xa9508a], apple: ['Apple', 0xf0ead0], chips: ['Potato chips', 0xe8c46a] };
export const MOST = 3;
export const freshBuild = () => ({ bread: null, fill: null, tops: [] });
// What there is to pick now: [[id, name, color], ...]. The last step has 'done' first, so the button you are on finishes it.
export const choices = b => !b.bread ? Object.entries(BREADS).map(([id, [n, c]]) => [id, n, c]) : !b.fill ? Object.entries(FILLS).map(([id, [n, c]]) => [id, n, c])
  : [['done', 'That’s it', 0x3f3f46], ...Object.entries(TOPS).filter(([id]) => !b.tops.includes(id)).map(([id, [n, c]]) => [id, n, c])];
// One picked; true once it is made.
export function put(b, id) {
  if (id === 'done') return !!b.fill;
  if (!b.bread) { if (BREADS[id]) b.bread = id; } else if (!b.fill) { if (FILLS[id]) b.fill = id; } else if (TOPS[id] && !b.tops.includes(id)) b.tops.push(id);
  return b.tops.length >= MOST;
}
const low = s => s.toLowerCase(), list = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
export const called = b => { const [bread, fill, tops] = [low(BREADS[b.bread][0]), FILLS[b.fill][0], b.tops.map(t => low(TOPS[t][0]))]; return `${fill}${tops.length ? ` with ${list(tops)}` : ''} on ${b.bread === 'roll' || b.bread === 'bagel' ? `a ${bread}` : bread}`; };
export const sameAs = (a, b) => !!a && !!b && a.bread === b.bread && a.fill === b.fill && [...a.tops].sort().join() === [...b.tops].sort().join();
const NAME = 28;
export const nameIt = (s, name) => { const u = P(s).usual; if (!u) return ''; u.name = String(name ?? '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME); return u.name; };
export const usualName = s => { const u = s.pantry?.usual; return u ? u.name || called(u) : ''; };
// How it looks and what it is called in the hand: set on the one kind there is for it (snacks.js SNACKS.mine), as it is made and as a save is opened.
export function dressMine(s, K) { const u = s.pantry?.usual; if (!u || !BREADS[u.bread] || !FILLS[u.fill]) return K; K.name = usualName(s); K.color = BREADS[u.bread][1]; K.wrap = BREADS[u.bread][2]; K.inside = [FILLS[u.fill][1], ...u.tops.filter(t => TOPS[t]).map(t => TOPS[t][1])]; while (K.inside.length < 3) K.inside.push(K.inside[0]); return K; }
// Made: one of the makings gone, the sandwich in your hand, and it is your usual from now on (its name stays if it is the same one again).
export function makeIt(s, b) { const p = P(s); if (!(p.makings > 0) || s.bite > 0 || !b.bread || !b.fill) return false; p.makings--; p.usual = { bread: b.bread, fill: b.fill, tops: [...b.tops], name: sameAs(p.usual, b) ? p.usual.name ?? '' : '' }; s.now.snack = 'mine'; s.bite = 1; return true; }

// ---- A whole pie: eight slices. One to you, one each to whoever is there, the rest in the bag. A crash squashes it, and it tastes the same. ----
export const PIE = { slices: 8, price: 9 };
export const squash = s => { const p = s.pantry?.pie; if (!p || p.squashed) return false; p.squashed = true; return true; };
export function cutPie(s, folk = 0) { const p = P(s); if (!p.pie || s.bite > 0) return -1; const given = Math.min(PIE.slices - 1, folk); p.pie = null; s.now.snack = 'pie'; s.bite = 1; const left = PIE.slices - 1 - given; if (left) p.snack.pie = (p.snack.pie ?? 0) + left; return given; }

export const MAKINGS_STORE = [
  { key: 'corn', group: 'To make yourself', name: 'Ear of corn', note: 'Laid on the coals of any fire, and turned now and then', price: CORN.price, icon: '🌽', give: s => { P(s).corn = (s.pantry.corn ?? 0) + 1; } },
  { key: 'makings', group: 'To make yourself', name: 'Sandwich makings', note: 'Bread and what goes in it, for two. You build it, sat down anywhere, and you can name it', price: KIT.price, icon: '🥪', give: s => { P(s).makings = (s.pantry.makings ?? 0) + KIT.n; } },
  { key: 'pie', group: 'To make yourself', name: 'A whole huckleberry pie', note: `${PIE.slices} slices, for whoever is there. Try not to crash on the way`, price: PIE.price, icon: '🥧', once: s => !!s.pantry?.pie, give: s => { P(s).pie = { squashed: false }; } },
];
