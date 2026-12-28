// The horse's own small tree (Finn, 2026-12-28: "with enough horse progression you should unlock like a flaming steed", "skill trees for individual items"): seven skills, three short branches that meet at the flaming
// steed. Lit by doing them, with nothing to buy, and what a save already holds counts at once: every number here is one riding has kept all along (horseback.js, state.horse), and only grows. Which seven and how much of each
// are Claude's guesses: about an hour of horses. The shape is the one all the things' trees have (thingtrees.js has the rules and the screen, once it is there). No rendering.
const n = (s, k) => s.horse?.[k] || 0, FT = 3.28084, MILE = 1609.34;
export const TREE = { id: 'horse', name: 'Horse', magic: 'flame', skills: [
  { id: 'friend', name: 'In the saddle', say: 'Give a horse a sugar cube and ride it a quarter of a mile.', needs: [], got: s => [Math.min(0.25, Math.floor(n(s, 'far') / MILE * 100) / 100), 0.25] },
  { id: 'trick', name: 'Trick rider', say: 'Ten flips and 360s, in any mix.', needs: ['friend'], got: s => [Math.min(10, n(s, 'flips') + n(s, 'spins')), 10] },
  { id: 'drift', name: 'Sideways', say: 'Drift 1,500 ft in all. A drift counts once it ends with a push.', needs: ['trick'], got: s => [Math.min(1500, Math.floor(n(s, 'drift') * FT)), 1500] },
  { id: 'wall', name: 'Wall runner', say: 'Run 300 ft along walls in all.', needs: ['friend'], got: s => [Math.min(300, Math.floor(n(s, 'wall') * FT)), 300] },
  { id: 'shoes', name: 'Three horseshoes', say: 'Find three golden horseshoes, up where only a horse gets.', needs: ['wall'], got: s => [Math.min(3, Object.keys(s.horse?.shoes ?? {}).length), 3] },
  { id: 'far', name: 'Long rider', say: 'Ride five miles on horses.', needs: ['friend'], got: s => [Math.min(5, Math.floor(n(s, 'far') / MILE * 10) / 10), 5] },
  { id: 'flame', own: 1, name: 'Flaming steed', say: 'Light the other six.', needs: ['drift', 'shoes', 'far'], got: s => [TREE.skills.filter(k => k.id !== 'flame' && steedLit(s, k.id)).length, 6], gives: 'A flaming steed that comes when you whistle' },
] };
export const STEED = { name: 'Cinder', breed: 'flame', top: 1.15 };       // top: how much faster than an ordinary horse flat out; a guess
export function steedLit(s, id = 'flame') { const k = TREE.skills.find(k => k.id === id), [have, need] = k.got(s); return have >= need && k.needs.every(o => steedLit(s, o)); }
