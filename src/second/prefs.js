// Your settings (controller, picture, sound), as every story uses them. They are the ones in your own save, the one played last, so a change made in a story
// (its settings card, options.js, or the game's settings screen in a stretch where the game is yours) is written back there: it holds in the next
// chapter, in the other stories and in Explore. Each chapter out in the world starts with a copy of them (boot.js outside).
import { TEST, SLOT, slotTag, mapKey } from '../maps.js';
import { riderKey, LEGS } from '../saves.js';

const tag = TEST ? '' : slotTag(SLOT), tried = {};   // tried: a test tab reads your real save and never writes to it, so what it changes lasts till the page is loaded again
const mine = () => { try { return JSON.parse(localStorage.getItem(riderKey(tag)) || 'null'); } catch { return null; } };
// What is yours to choose. Not here: what the stories set for themselves (day and night, the season, the objective line, reflections), and what changes the game rather than how it is played.
export const YOURS = ['rumble', 'leverFeel', 'easyPedal', 'legStick', 'stickDead', 'stickCurve', 'swapBrakes', 'bikeCall', 'viewRide', 'viewFoot', 'viewSeat', 'follow', 'speedCam', 'view', 'farViews', 'sharp', 'bikeDetail',
  'bending', 'discLine', 'volume', 'music', 'cardSize', 'saySize', 'ragdoll', 'strength', 'feel'];

export const settingsOf = () => ({ ...mine()?.settings, ...tried });

// Keeps these in your own save: some, from a settings object. One that is gone from it (put back to how it came) goes from the save too.
export function remember(settings, names = YOURS) {
  if (TEST) { for (const k of names) tried[k] = settings[k]; return; }
  const save = mine(), to = { ...save?.settings };
  for (const k of names) if (settings[k] === undefined) delete to[k]; else to[k] = settings[k];
  // Numbers as they are counted now: without these two, game.js takes them for an old save's and turns them (saves.js settleLegs).
  if (names.includes('volume')) to.volSquared = true;
  if (names.includes('strength')) to.legs = LEGS;
  if (!save && !localStorage.getItem('altbike.save' + tag) && !localStorage.getItem(mapKey(tag))) localStorage.setItem(mapKey(tag), 'tutorial');   // settings alone are not a game begun: Explore still starts on the first island (maps.js mapOf)
  localStorage.setItem(riderKey(tag), JSON.stringify({ ...save, settings: to }));
}
