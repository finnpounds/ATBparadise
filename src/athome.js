// Trip gear that isn't with you (Finn, 2027-01-01: "you should be able to equip them if they fit inside the certain like bags or racks or whatever that you have"). In No Hurry a tent, a bed,
// a stove and the like come along only if they are packed on the bike; the rest waits at your house and can't be used. Everywhere else what the bags don't hold is in the backpack, so nothing is ever away.
// packing.js keeps the list (stow); ask here before showing or using one. No rendering.
import { HURRY } from './maps.js';
export const house = { on: HURRY, away: new Set() };      // away: keys of packing.js things()   (check.mjs turns `on`)
export const withYou = key => !house.away.has(key);
