// How the small trees open up in Story mode (docs/skill-tree.md, "Four steps"): four broad steps, and inside a step you go for whichever you want. Finn, 2026-12-29: "it shouldn't be as tied to the story as that. It should just like open
// up at some point. I mean, you can get kind of whichever ones you want ... by the time you're at, I don't know, the big ring or something, you should be able to do everything ... Or maybe even by the longboard ski island, getting
// some better traversal options would be really cool", and then "make it all open up in a clean, structured way, and then you can go for whatever you want. Yeah, perfect. High flange, big ring, good." Before that: "You also learn
// double jump like way too early", "I don't want there to be cheat codes for the game", "Flower's ability should be way later". Doing the thing counts from the start; the ability waits for its step. Explore has none of this.
// Stronger legs and the sprint come one a step (Finn, 2026-12-30: "the [riding] strength upgrades and stuff, and the little boost, they come pretty early"); before that night most were October's (EARLIER, below).
// To move one, move it here (and, if somebody teaches it, see that the `open` of its line in KEEPERS, sidelist.js, is no earlier). Rules only.
import { YEAR, YEAR_STEPS } from './story.js';
import { story, notOff } from '../switches.js';
import { FT } from '../units.js';
import { openTrees, openTree, isOpen, treeOf, lit, unlocked } from '../thingtrees.js';
import { yours } from '../yours.js';
import { firstSkis } from '../skishop.js';
import { firstBoards } from '../gearout.js';

// Each step: the part of the story it begins with, the trees that come up with it, and the abilities that can open from there on.
export const STEPS = [
  // October. What a good rider can do. (The disc's tree and the rod's come up once you have one: Mo's, Walt's.)
  { part: 'dusk', trees: ['bike'], opens: ['bike.start', 'bike.man', 'bike.bar', 'bike.tail', 'bike.spin', 'bike.over', 'you.up', 'disc.arm1', 'rod.lamp', 'horse.trick'] },
  // New Year's morning, at home. A little more than anybody can.
  { part: 'bridge', from: 'after', trees: ['you', 'disc', 'rod', 'horse', 'sling'], opens: ['bike.climber', 'you.bones', 'you.bounce', 'sling.row', 'sling.farther'] },
  // January, Wrenchberg. What there is to do in the snow, and indoors; and the sprint, Ferris's.
  { part: 'slope', trees: ['ski', 'ken'], opens: ['bike.sprint', 'ski.snow', 'ski.push1', 'ken.spike', 'ken.comet', 'ken.line'] },
  // May, High Flange. Better ways to get around, and every tree is up.
  { part: 'fair', trees: ['board', 'wing'], opens: ['bike.engine', 'bike.manual', 'bike.hop2', 'bike.skim', 'board.hover', 'board.grind', 'board.push1', 'board.push2', 'ski.push2', 'disc.arm2', 'disc.warp', 'disc.fore', 'horse.float', 'horse.cloud', 'sling.warp', 'sling.eight', 'wing.wind', 'you.run', 'rod.star', 'ken.bird', 'ken.moons'] },
  // September, The Big Ring. Everything.
  { part: 'sept', trees: [], opens: ['bike.tireless', 'bike.line', 'bike.light', 'board.boost', 'board.push3', 'disc.arm3', 'disc.steer', 'horse.water', 'horse.flame', 'ski.float', 'sling.seek', 'wing.hold', 'you.back', 'ken.fast3', 'ken.moon'] },
  // And the day it rains there: flowers.
  { part: 'wet', from: 'after', trees: [], opens: ['bike.bloom'] },
];

const ORDER = YEAR.map(p => p.id), place = (part, step) => ORDER.indexOf(part) + Math.max(0, (YEAR_STEPS[part] ?? []).findIndex(q => q[0] === step)) / 100, FROM = STEPS.map(p => place(p.part, p.from)), AT = Object.fromEntries(STEPS.flatMap((p, i) => p.opens.map(key => [key, i])));
export const stepOf = (part, step) => part === 'end' ? STEPS.length - 1 : Math.max(0, FROM.filter(n => n <= place(part, step)).length - 1);      // which step a scene of the story is at
export const opensAt = key => AT[key] ?? 0;

// The first moves (Finn, 2026-12-29: "unlock barspin, tailwhip, early on but off from the start. maybe same with manual, just basic ride controls for the intro scene", so spins and flips wait too). A new game rides, shifts, stands and hops, and does wheelies; these are
// the first things the bike's tree gives. Only Story mode's tree has them, so they are put on it here. tell: each gets its own card, also when the tree comes up with it lit. How much each asks for is a guess.
const best = (s, k) => s.records?.[k] ?? 0;
export const FIRST_MOVES = [
  { id: 'man', name: 'Manual', say: 'Hold a wheelie for 20 ft', needs: ['ride'], got: s => [s.skills?.n?.manual ? 20 : Math.floor(best(s, 'wheelie') * FT + 0.5), 20], unit: 'ft', flick: 1, tell: 1, gives: 'The front wheel up, with no pedaling', how: (p, t) => `Rolling, ${p ? 'pull the stick back' : t ? 'hold Lean' : 'hold Z'}` },
  { id: 'bar', name: 'Barspin', say: 'Get 0.6 seconds of air', needs: ['start'], got: s => [best(s, 'air') >= 0.6 ? 1 : 0, 1], flick: 1, tell: 1, gives: 'The bars go right round in the air, or in a wheelie', how: (p, t) => `Hop, then ${p ? 'R1' : t ? 'the harder gear' : 'E'}. In a wheelie, ${p ? 'Triangle' : t ? 'Walk' : 'F'}` },
  { id: 'tail', name: 'Tailwhip', say: 'Land a barspin', needs: ['bar'], got: s => [s.trickList?.barspin || s.trickList?.doublebar ? 1 : 0, 1], flick: 1, tell: 1, gives: 'The bike goes right round under you', how: (p, t) => `Hop, then ${p ? 'L1' : t ? 'the easier gear' : 'Q'}. Off a jump there’s more time` },
  { id: 'spin', name: 'Spins', say: 'Get 0.8 seconds of air', needs: ['bar'], got: s => [best(s, 'air') >= 0.8 ? 1 : 0, 1], flick: 1, tell: 1, gives: 'You and the bike go round in the air: a 180, and more off something big', how: (p, t) => `Keep ${p ? '◯' : t ? 'Hop' : 'Space'} held, and ${p || t ? 'push the stick right over to one side' : 'hold A or D'}` },
];
const LESSON = { man: 'manual', spin: 'r180', over: 'backflip' };      // the lessons (skills.js) that are about one of them
export function firstMoves(on = true) {                    // (off again: check.mjs)
  const B = treeOf('bike'), old = B.skills.find(q => q.id === 'manual'), has = B.skills.some(q => q.id === 'man');
  if (on && !has) { B.skills.push(...FIRST_MOVES); old.needs = ['wheelie', 'man']; old.name = 'Long manual'; }
  if (!on && has) { B.skills.splice(-FIRST_MOVES.length); old.needs = ['wheelie']; old.name = 'Manual'; }
}
// Which of them you can't do now. A lesson in one has it (skills.js), and what was given, a game from before keeping its own, needs no tree up.
const SHUT = [...FIRST_MOVES.map(q => q.id), 'over'];      // flips are on everybody's tree
export const shutMoves = state => Object.fromEntries(SHUT.map(id => {
  const key = `bike.${id}`, open = state.things?.given?.includes(key) || unlocked(state, 'bike', id);
  return [id, !(open && notOff(state, key)) && !(LESSON[id] && state.skills?.on?.id === LESSON[id])];
}));

// The step each of these opened at till 2026-12-30.
const EARLIER = { 'bike.sprint': 0, 'bike.climber': 0, 'disc.arm2': 0, 'bike.manual': 1, 'bike.engine': 1, 'bike.tireless': 3 };

// The furthest you have been, kept with the rider (state.things.step), so a scene watched again takes nothing away.
export function reach(state, part, step) {
  const T = state.things ??= { said: [] }; firstMoves(); story.shutMoves = () => shutMoves(state);
  if (!T.moves) { T.moves = 1; if (state.odo > 0) for (const id of SHUT) { (T.given ??= []).push(`bike.${id}`); T.said.push(`bike.${id}`); } }      // a game under way keeps them
  if (T.said.includes('bike.over') && !T.given?.includes('bike.over')) (T.given ??= []).push('bike.over');      // flips came with a 180 for a few hours
  if (!T.paced) {                                          // a game from before 2026-12-29 keeps every ability it had by then
    for (const t of openTrees(state)) for (const q of t.skills) if (q.gives && lit(state, t, q.id) && !T.given?.includes(`${t.id}.${q.id}`)) (T.given ??= []).push(`${t.id}.${q.id}`);
    T.paced = 3; T.told = stepOf(part, step);
  }
  if (T.paced === 1) { T.paced = 2; if (T.step > 0) T.step++; if (T.told > 0) T.told++; if (T.said.includes('bike.bloom') && !T.given?.includes('bike.bloom')) (T.given ??= []).push('bike.bloom'); }      // New Year was one step for a night, and the flowers came with September's
  if (T.paced === 2) {                                     // what was moved later keeps on for whoever had it (and what somebody showed you, before that was kept, is what was given)
    T.paced = 3; T.taught ??= [...T.given ?? []]; story.ahead = (s, key) => Math.max(0, (EARLIER[key] ?? opensAt(key)) - (T.step ?? 0));
    for (const key of Object.keys(EARLIER).filter(key => { const [t, id] = key.split('.'); return isOpen(state, t) && lit(state, t, id); })) if (!T.given?.includes(key)) (T.given ??= []).push(key);
  }
  T.taught ??= [...T.given ?? []];
  T.step = Math.max(T.step ?? 0, stepOf(part, step)); story.ahead = (s, key) => Math.max(0, opensAt(key) - (s.things?.step ?? 0));
}
// The trees that have come up since last asked: this step's and those before it, and the disc's and the rod's as soon as you have one of your own; but the bike's first, which has a scene of its own (sprout.js). With a tree up you have
// what it is about: a disc, a rod, a slingshot and a kendama are yours by it (yours.js), and skis and boards are put in your bag here, so whichever you want to go for, you can.
export function up(state) {
  if (!isOpen(state, 'bike')) return [];
  const all = [...STEPS.slice(0, (state.things.step ?? 0) + 1).flatMap(p => p.trees), ...(yours(state, 'discs').length ? ['disc'] : []), ...(yours(state, 'rods').length ? ['rod'] : [])].filter(id => openTree(state, id));
  if (all.includes('ski')) firstSkis(state); if (all.includes('board') && firstBoards(state)) delete state.skate.fresh;
  return all.map(treeOf);
}
