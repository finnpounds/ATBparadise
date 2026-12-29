// Your headlamp after dark (Finn, 2026-12-29: "it needs to be kind of like easier to find the headlamp. Needs to be way easier to find headlamps."): that you have one, and the one button that
// switches it. Only the rules, no drawing, so check.mjs can run them; main.js shines it, and howto.js has the line that says which button.
import { PARTS } from './catalogue.js';
import { gain } from './spares.js';

export const SIMPLE = 'petzl-tikka', DARK = 0.35;      // the first one anybody has; how much of the night it takes for lamps to come on (main.js nightNow, 0 to 1)
const lumens = id => PARTS.headlamp.find(p => p.id === id)?.lumens ?? 0;
const mine = state => Object.keys(state.owned.headlamp ?? {}).filter(id => lumens(id) > 0);

// At the first dark there is one in your bag, if you have none. True if it was put there now.
export const lampInBag = state => !mine(state).length && (gain(state, 'headlamp', SIMPLE, 1), true);
// Whether you have it on: worn, and not switched off.
export const lampOn = state => lumens(state.build.headlamp) > 0 && !state.lampOff;
// The button: on goes off and off goes on, and with none on your head the brightest you own goes there. Returns whether what you wear has changed, so that you want drawing again.
export function switchLamp(state, on = !lampOn(state)) {
  state.lampOff = !on;
  if (!on || lumens(state.build.headlamp) > 0) return false;
  lampInBag(state);
  state.build = { ...state.build, headlamp: mine(state).sort((a, b) => lumens(b) - lumens(a))[0] };
  return true;
}
