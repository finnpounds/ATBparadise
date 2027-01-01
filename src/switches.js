// Which of the small trees' abilities are switched on (thingtrees.js, horsetree.js; kept in state.things). In Explore none is till you choose it (Finn, 2026-12-28: "have the trees in explore with it all turned off
// by default, but you can buy the upgrades with caps"): what is on is in `on`. In Story mode what you unlock is on until you switch it off: that is in `off`.
import { SECOND, BARE, HURRY } from './maps.js';
export const story = { told: SECOND && !BARE, shut: BARE, pick: !SECOND, ahead: null, shutMoves: null, small: HURRY };      // told: no trees at all. shut: each waits to be opened. pick: Explore, off till chosen, and for sale. ahead(state, 'tree.ability'): how many steps further along the story it opens, 0 once it can (year/pace.js; check.mjs turns these). small: No Hurry, the bike's tree and whichever others you have found (thingtrees.js, findTrees)
export const notOff = (s, key) => !s.things?.off?.includes(key);
export const isOnKey = (s, key) => notOff(s, key) && (!story.pick || !!s.things?.on?.includes(key));
export function setOn(s, key, on) {
  const T = s.things ??= { said: [] }, out = (l, k) => { const i = l.indexOf(k); if (i >= 0) l.splice(i, 1); };
  out(T.off ??= [], key); out(T.on ??= [], key); (on ? T.on : T.off).push(key);
}
