// The horse's own small tree (Finn, 2026-12-28: "with enough horse progression you should unlock like a flaming steed", "skill trees for individual items", then "more skills even. cool abilities"): three branches,
// each with something new a horse can do on it (`gives`: a second flip, floating down, a gallop over water; what they do is in horse.js, `h.able`), that meet at the flaming steed. Lit by doing them, with nothing to
// buy, and what a save already holds counts at once: every number is one riding keeps (horseback.js, state.horse), and only grows. Which ones and how much of each are Claude's guesses. The shape is the one all the
// things' trees have (thingtrees.js has the rules and the screen, once it is there); `own` is one the game tells you of itself (main.js, steedWork). No rendering.
import { isOnKey, notOff, story } from './switches.js';
const n = (s, k) => s.horse?.[k] || 0, FT = 3.28084, MILE = 1609.34, feet = (s, k, need) => [Math.min(need, Math.floor(n(s, k) * FT)), need], miles = (s, need, by) => [Math.min(need, Math.floor(n(s, 'far') / MILE * by) / by), need];
export const TREE = { id: 'horse', name: 'Horse', magic: 'flame', skills: [
  { id: 'friend', name: 'In the saddle', say: 'Give a horse a sugar cube and ride it a quarter of a mile.', needs: [], got: s => miles(s, 0.25, 100) },
  { id: 'trick', own: 1, flick: 1, name: 'Trick rider', say: 'Ten flips and 360s, in any mix.', needs: ['friend'], got: s => [Math.min(10, n(s, 'flips') + n(s, 'spins')), 10], gives: 'The catch: whistle at a run, and jump on as a horse comes past. Or in the air, and come down on one' },
  { id: 'drift', name: 'Sideways', say: 'Drift 1,500 ft in all. A drift counts once it ends with a push.', needs: ['friend'], got: s => feet(s, 'drift', 1500) },
  { id: 'wall', name: 'Wall runner', say: 'Run 300 ft along walls in all.', needs: ['friend'], got: s => feet(s, 'wall', 300) },
  { id: 'swim', name: 'Good swimmer', say: 'Swim 300 ft on a horse in all.', needs: ['friend'], got: s => feet(s, 'swum', 300) },
  { id: 'cloud', own: 1, flick: 1, name: 'Cloud step', say: 'Five jumps with a flip and a 360 in each.', needs: ['trick', 'drift'], got: s => [Math.min(5, n(s, 'both')), 5], gives: 'A second flip in the air, higher still' },
  { id: 'float', own: 1, flick: 1, name: 'Light as a feather', say: 'Find three golden horseshoes, up where only a horse gets.', needs: ['wall'], got: s => [Math.min(3, Object.keys(s.horse?.shoes ?? {}).length), 3], gives: 'Hold jump after the last flip and float down' },
  { id: 'water', own: 1, flick: 1, name: 'Water walker', say: 'Ride five miles on horses.', needs: ['swim'], got: s => miles(s, 5, 10), gives: 'A gallop goes right over water' },
  { id: 'rail', name: 'Four shoes on a rail', say: 'Slide 300 ft of rails, logs and ledges in all.', needs: ['cloud'], got: s => feet(s, 'rails', 300) },
  { id: 'far', name: 'Long way down', say: 'Float 200 ft in one jump.', needs: ['float'], got: s => feet(s, 'glide', 200) },
  { id: 'skim', name: 'Over the lake', say: 'Gallop 1,500 ft over water in all.', needs: ['water'], got: s => feet(s, 'skim', 1500) },
  { id: 'flame', own: 1, flick: 1, name: 'Flaming steed', say: 'Light all the others.', needs: ['rail', 'far', 'skim'], got: s => [s.horse?.steed ? 11 : TREE.skills.filter(k => k.id !== 'flame' && steedLit(s, k.id)).length, 11], gives: 'A flaming steed that comes when you whistle' },
] };
export const STEED = { name: 'Cinder', breed: 'flame', top: 1.15 };       // top: how much faster than an ordinary horse flat out; a guess
export function steedLit(s, id = 'flame') { if (s.things?.given?.includes(`horse.${id}`)) return true; if (story.ahead?.(s, `horse.${id}`)) return false; const k = TREE.skills.find(k => k.id === id), [have, need] = k.got(s); return have >= need && k.needs.every(o => steedLit(s, o)); }
// What your horse can do more so far, for horse.js; `steed` is whether it is the flaming one you are on, which can do all of it, whatever is lit.
// Any of them can be switched off on the tree's page, for every horse (thingtrees.js flick keeps which).
// (In Explore, where all is off till it is chosen, the flaming one does what nobody has switched off.)
export const steedOn = (s, id = 'flame') => isOnKey(s, `horse.${id}`);
export const ableOf = (s, steed) => { const can = id => steed ? notOff(s, `horse.${id}`) : steedLit(s, id) && steedOn(s, id); return { air: can('cloud'), glide: can('float'), water: can('water') }; };
