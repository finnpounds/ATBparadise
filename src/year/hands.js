// The makers' groupset in Story mode (Many Hands, src/handparts.js): who gives which piece, and putting on as much of it as goes on your bike. Rules only, for check.mjs; makerjobs.js plays it.
import { PARTS, why, needs, withPart, frontOf } from '../catalogue.js';
import { gain } from '../spares.js';

export const MAKERS5 = ['hobday', 'rae', 'al', 'bertil', 'osamu'];
// Whose pieces are whose. Of two, the first that goes on your bike: the second is for drop bars, or for discs.
export const GIVES = {
  hobday: [['shifters', 'manyhands-shifters', 'manyhands-barends']], rae: [['levers', 'manyhands-levers', 'manyhands-hoods'], ['brakes', 'manyhands-cantis', 'manyhands-disc']], al: [['cranks', 'manyhands-cranks'], ['pedals', 'manyhands-pedals']],
  bertil: [['hubs', 'manyhands-hub', 'manyhands-hub-disc']], osamu: [['cassette', 'manyhands-11-36'], ['chain', 'manyhands-chain'], ['rearMech', 'manyhands-rd'], ['frontMech', 'manyhands-fd']], last: [['saddle', 'manyhands-saddle']],
};
const of = (slot, id) => PARTS[slot].find(p => p.id === id);
const owns = state => (slot, id) => id === 'none' || slot === 'crankCaps' || slot === 'frontShifter' || state.owned[slot]?.[id] !== undefined;
const goes = (state, slot, id) => !why(slot, of(slot, id), state.build) && !needs(state.build, slot, id, owns(state)).length;      // it goes on, and nothing else has to come off that you have no other of
const DISCS = ['brakes', 'hubs'];
const choose = (state, [slot, ...ids]) => { const l = ids.filter(id => of(slot, id)); if (DISCS.includes(slot) && state.build.rotors && state.build.rotors !== 'none') l.reverse(); return l.find(id => goes(state, slot, id)) ?? l[0]; };      // on discs, the one for discs
export function give(state, who) {
  for (const g of GIVES[who]) { const id = choose(state, g); if (state.owned[g[0]]?.[id] !== undefined) continue; gain(state, g[0], id, 1); if (g[0] === 'shifters') gain(state, 'frontShifter', frontOf(id), 1); }
}
// On your bike, as much of it as goes on; what was there stays with your parts. Two goes, since one may have to be on before another can be. Given first, since you may have changed to drop bars or to discs since, and that takes the other one.
export function fit(state, who) {
  give(state, who);
  for (let i = 0; i < 2; i++) for (const g of GIVES[who]) {
    const id = choose(state, g); if (state.build[g[0]] === id || !goes(state, g[0], id)) continue;
    Object.assign(state.build, withPart(state.build, g[0], id, owns(state))); if (g[0] === 'shifters') state.build.frontShifter = frontOf(id); if (state.owned.crankCaps?.[state.build.crankCaps] === undefined) gain(state, 'crankCaps', state.build.crankCaps, 1);
  }
}
export const canFit = (state, who) => GIVES[who].some(g => { const id = choose(state, g); return state.build[g[0]] !== id && goes(state, g[0], id); });
export const handsDone = state => MAKERS5.filter(id => state.sides?.[id]?.done).length;
// Which way is clear to pull Al along (makerjobs.js) from (x, z): the flattest, and not over Al's table, which is that way (face).
export function clearWay({ height, blocked, waterAt }, x, z, face) {
  let best = face + Math.PI, k = 1e9; for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12; if (Math.cos(a - face) > 0.5) continue; let cost = 0, was = height(x, z); for (let d = 2; d < 20; d += 1.5) { const u = x + Math.sin(a) * d, v = z + Math.cos(a) * d, y = height(u, v); cost += Math.abs(y - was) + (blocked(u, v, 0, undefined, 0.7) || waterAt(u, v) >= 0 ? 12 / d + 4 : 0); was = y; } if (cost < k) { k = cost; best = a; }
  }
  return best;
}
