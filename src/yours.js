// What is really yours. Every new save holds a starter of each thing (gear.js, filming.js, fishing.js): a disc, a slingshot, a rod, a camera, a camcorder, binoculars and a kendama. That is Explore's.
// In Story mode you have what you were given, bought or found there, and nothing else (Finn, 2026-12-28: "Why is that in there if it gets given to you by the NPCs who start the missions over time?"; docs/finds-bags.md).
// The save itself is left alone, so whatever anybody handed you counts from the moment they did, in games begun before this too. Ask here, not the save, before showing or using one. No rendering.
import { BARE } from './maps.js';
import { withYou } from './athome.js';
export const rule = { given: BARE };          // (check.mjs turns it)
const STARTER = { discs: 'aviar', slings: 'fork', rods: 'zebco33', cams: 'funsaver', glass: 'tasco', vids: 'hi8' }, NONE = [];
const LEARNED = { discs: 'disc', slings: 'sling', rods: 'rod' };      // a thing somebody taught you the tree of (thingtrees.js) is in your hands, starter or not
const taught = (state, tree) => !!state.things?.open?.includes(tree);
const held = (state, what) => what === 'rods' ? state.fishing?.rods ?? NONE : state.gear?.[what] ?? (['cams', 'glass', 'vids'].includes(what) ? [STARTER[what]] : NONE);
// The ids of yours of one sort: 'discs', 'slings', 'rods', 'cams', 'glass' or 'vids'. A rod left at your house is not with you; owned: count it all the same.
export function yours(state, what, owned = false) {
  if (what === 'rods' && !owned && !withYou('rod')) return NONE;
  const all = held(state, what);
  if (!rule.given) return all;
  const got = all.filter(id => id !== STARTER[what]);
  return got.length || !taught(state, LEARNED[what]) ? got : all;
}
export const hasKendama = state => !rule.given || !!state.gear?.kens?.length || taught(state, 'ken');
// A paraglider is one of yours in Story mode once you have bought a wing, or flown: off a jump on the bike one opens there as it does in Explore (farcups.js hasWing).
export const carriesWing = state => !rule.given || !!state.pantry?.wings?.length || (state.glides?.para ?? 0) > 0;
// Whether you have what a game with somebody takes (riders.js VENUES): mini golf and coffee take nothing of yours.
export const canPlay = (state, game) => game === 'disc' ? !!yours(state, 'discs').length : game === 'range' ? !!yours(state, 'slings').length : game === 'kendama' ? hasKendama(state) : true;
