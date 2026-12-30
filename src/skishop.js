// Skis to buy (Finn, 2026-12-28: "maybe a ski shop as well, you go to those and get starter things"): what there is at Berit's hut in Last Chair, what it costs, which pair
// you are on, and what that changes. No rendering and nothing of the rest of the game: ski.js puts the changes under you, skiMesh.js draws them, boardbench.js is the
// screen. docs/skiing.md has the sources and says which numbers are guesses.
//
// What a pair changes is a share of the skis you start with (1 is no change), never a number of its own, so when ski.js is tuned every pair follows. None of them touches how
// the hands reach the skis: how soon you lean, the slides, the stick.
//   cut: the sidecut's radius (under 1 carves tighter) · hold: what an edge holds, on snow and on ice · float: how soon it comes up on deep snow, and how little that costs
//   pop: how high it hops · spin: how quickly it comes round on a butter

// long, m; wide: tip, waist and tail in mm; price: caps, a quarter of the price in dollars on the page read on 2026-12-28 (`~`: a pair nobody sells new, a guess).
export const SKIS = [
  { id: 'elan-scx', brand: 'Sidecut', name: 'Wasp Waist', price: 80, long: 1.63, radius: 12, wide: [110, 63, 105], cut: 0.8, hold: 1.08, float: 0.8, pop: 0.92, spin: 1, top: 0xf2c744, tip: 0x2a4fa0,      // ~ (the radius is worked out from the ski's shape)
    says: 'Winter of 1993. Everybody laughed at the shape. By 1998 everybody sold it.' },
  { id: 'atomic-s9', brand: 'Bergpost', name: 'Slalom S', price: 346, long: 1.65, radius: 12.5, wide: [118, 68, 104], cut: 0.83, hold: 1.25, float: 0.75, pop: 0.95, spin: 0.92, top: 0xc8202a, tip: 0x1d1f22,
    says: 'A slalom ski. Holds like a rail on groomed snow, even on ice, and hates everything else.' },
  { id: 'nordica-94', brand: 'Bergpost', name: 'Constable 94', price: 200, long: 1.79, radius: 17.1, wide: [127, 94, 115.5], cut: 1.12, hold: 1.1, float: 1.15, pop: 1, spin: 0.94, top: 0x2b3238, tip: 0xd9622b,
    says: 'Wood and metal, and steady. A bit of everything, for a day that has a bit of everything.' },
  { id: 'line-blend', brand: 'Butter Dish', name: 'Medium Butter', price: 169, long: 1.75, radius: 18.5, wide: [129, 98, 120], cut: 1.2, hold: 0.9, float: 1.2, pop: 1.1, spin: 1.2, top: 0x7fc4b4, tip: 0xe86a8a,
    says: 'Soft at both ends. For butters, the park, and landing the wrong way round.' },
  { id: 'moment-wildcat', brand: 'Late Lunch', name: 'Bobcat', price: 220, long: 1.84, radius: 26, wide: [143, 118, 133], cut: 1.5, hold: 0.88, float: 1.6, pop: 1.08, spin: 1.08, top: 0x4b3a78, tip: 0xf0a33c,
    says: 'Fat, and bent up at both ends. Floats early, and wants big turns when it’s firm.' },
  { id: 'volant-spatula', brand: 'Tinsmith', name: 'Pie Server', price: 240, long: 1.86, radius: 0, wide: [115, 125, 117], cut: 2.4, hold: 0.72, float: 1.9, pop: 0.95, spin: 1.15, top: 0xc3c9ce, tip: 0xc3c9ce,      // ~ (tip and tail widths are guesses: widest under the boot, 125 mm)
    says: 'Everybody laughed at this shape too, in 2002. Fattest in the middle, all steel on top. For powder. Only powder.' },
];
export const FIRST = { id: null, name: 'Berit’s old pair', says: 'Twin tips, a little of everything, and somebody else’s name on them. Yours now.', long: 1.76, radius: 15, wide: [120, 88, 114] };
const BY = Object.fromEntries(SKIS.map(p => [p.id, p])), had = state => state.ski ??= { runs: 0, fell: 0, top: 0, best: {} };

export const pair = id => BY[id] ?? null;
// Yours once you have been on some, or been given your first at the shop. Then they are in your bag on every island (gearout.js).
export const hasSkis = state => !!(state.ski?.told || state.ski?.runs || state.ski?.mine);
// Lent for the visit, not yours (Finn's own computer: main.js myGear): what is in here ('ski', 'skate') is left out of the save (keptOf), and really being given one ends it.
export const lent = new Set();
export function keptOf(state) {
  if (!lent.size) return state; const s = { ...state };
  if (lent.has('skate')) delete s.skate;
  if (lent.has('ski') && s.ski) { const { tins, wax } = s.ski; if (tins || wax) s.ski = { runs: 0, fell: 0, top: 0, best: {}, ...(tins && { tins }), ...(wax && { wax }) }; else delete s.ski; }
  return s;
}
export function firstSkis(state) { if (lent.has('ski')) { state.ski = keptOf(state).ski; lent.delete('ski'); } if (hasSkis(state)) return false; had(state).mine = 1; return true; }
export const ownsPair = (state, id) => !!state.ski?.own?.includes(id);
export const onNow = state => ownsPair(state, state.ski?.on) ? BY[state.ski.on] ?? null : null;            // null: the first pair
export const skisName = state => { const p = onNow(state); return p ? `${p.brand} ${p.name}` : 'Skis'; };
export function wearPair(state, id) { if (id && !(BY[id] && ownsPair(state, id))) return false; const k = had(state); if (id) k.on = id; else delete k.on; return true; }
// Buys a pair: 'got', 'have' or 'caps' (not enough of them).
export function buyPair(state, id) {
  const p = BY[id]; if (!p) return 'none';
  if (ownsPair(state, id)) return 'have';
  if (!((state.caps ?? 0) >= p.price)) return 'caps';
  state.caps -= p.price; (had(state).own ??= []).push(id); state.ski.mine = 1;
  return 'got';
}
