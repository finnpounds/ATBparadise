// How the small trees open up in Story mode (docs/skill-tree.md, "Four steps"): four broad steps, and inside a step you go for whichever you want. Finn, 2026-12-29: "it shouldn't be as tied to the story as that. It should just like open
// up at some point. I mean, you can get kind of whichever ones you want ... by the time you're at, I don't know, the big ring or something, you should be able to do everything ... Or maybe even by the longboard ski island, getting
// some better traversal options would be really cool", and then "make it all open up in a clean, structured way, and then you can go for whatever you want. Yeah, perfect. High flange, big ring, good." Before that: "You also learn
// double jump like way too early", "I don't want there to be cheat codes for the game", "Flower's ability should be way later". Doing the thing counts from the start; the ability waits for its step. Explore has none of this.
// To move one, move it here (and, if somebody teaches it, see that the `open` of its line in KEEPERS, sidelist.js, is no earlier). Rules only.
import { YEAR } from './story.js';
import { story } from '../switches.js';
import { openTrees, openTree, isOpen, treeOf, lit } from '../thingtrees.js';
import { yours } from '../yours.js';
import { firstSkis } from '../skishop.js';
import { firstBoards } from '../gearout.js';
import { load } from '../second/save.js';

// Each step: the part of the story it begins with, the trees that come up with it, and the abilities that can open from there on.
export const STEPS = [
  // October. What a good rider can do. (The disc's tree and the rod's come up once you have one: Mo's, Walt's.)
  { part: 'dusk', trees: ['bike'], opens: ['bike.start', 'bike.climber', 'you.up', 'disc.arm1', 'disc.arm2', 'rod.lamp', 'horse.trick', 'ken.spike'] },
  // New Year. A little more than anybody can.
  { part: 'asked', trees: ['you', 'disc', 'rod', 'horse', 'ski', 'ken', 'sling'], opens: ['bike.sprint', 'bike.manual', 'bike.engine', 'you.bones', 'you.bounce', 'ski.snow', 'sling.row', 'sling.farther', 'ken.comet', 'ken.line'] },
  // May, High Flange. Better ways to get around, and every tree is up.
  { part: 'may', trees: ['board', 'wing'], opens: ['bike.hop2', 'bike.skim', 'bike.tireless', 'board.hover', 'board.grind', 'disc.warp', 'disc.fore', 'horse.float', 'horse.cloud', 'sling.warp', 'sling.eight', 'wing.wind', 'you.run', 'rod.star', 'ken.bird', 'ken.moons'] },
  // September, The Big Ring. Everything.
  { part: 'sept', trees: [], opens: ['bike.bloom', 'bike.line', 'bike.light', 'board.boost', 'disc.arm3', 'disc.steer', 'horse.water', 'horse.flame', 'ski.float', 'sling.seek', 'wing.hold', 'you.back', 'ken.fast3', 'ken.moon'] },
];

const ORDER = YEAR.map(p => p.id), FROM = STEPS.map(p => ORDER.indexOf(p.part)), AT = Object.fromEntries(STEPS.flatMap((p, i) => p.opens.map(key => [key, i])));
export const stepOf = part => part === 'end' ? STEPS.length - 1 : Math.max(0, FROM.filter(n => n <= ORDER.indexOf(part)).length - 1);      // which step a part of the story is at
export const opensAt = key => AT[key] ?? 0;

// The furthest you have been, kept with the rider (state.things.step), so a scene watched again takes nothing away.
export function reach(state, part = load().part) {
  const T = state.things ??= { said: [] };
  if (!T.paced) {                                          // a game from before 2026-12-29 keeps every ability it had by then
    for (const t of openTrees(state)) for (const q of t.skills) if (q.gives && lit(state, t, q.id) && !T.given?.includes(`${t.id}.${q.id}`)) (T.given ??= []).push(`${t.id}.${q.id}`);
    T.paced = 1; T.told = stepOf(part);
  }
  T.step = Math.max(T.step ?? 0, stepOf(part)); story.ahead = (s, key) => Math.max(0, opensAt(key) - (s.things?.step ?? 0));
}
// The trees that have come up since last asked: this step's and those before it, and the disc's and the rod's as soon as you have one of your own; but the bike's first, which has a scene of its own (sprout.js). With a tree up you have
// what it is about: a disc, a rod, a slingshot and a kendama are yours by it (yours.js), and skis and boards are put in your bag here, so whichever you want to go for, you can.
export function up(state) {
  if (!isOpen(state, 'bike')) return [];
  const all = [...STEPS.slice(0, (state.things.step ?? 0) + 1).flatMap(p => p.trees), ...(yours(state, 'discs').length ? ['disc'] : []), ...(yours(state, 'rods').length ? ['rod'] : [])].filter(id => openTree(state, id));
  if (all.includes('ski')) firstSkis(state); if (all.includes('board') && firstBoards(state)) delete state.skate.fresh;
  return all.map(treeOf);
}
