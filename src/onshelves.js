// Everything a shop has out today, in one list: what its counter sells from (workshop.js) and what you can look over from anywhere (shopguide.js). No drawing, and it changes nothing (but for the note of what you own that the first shop asked after a delivery makes, economy.js had).
import { shelf, bins, groupsets, lightRack, brakeRack, forkRack, dealt, backRoom } from './economy.js';
import { madeHere, seconds, tagged } from './making.js';
import { broughtIn } from './freight.js';
import { clipIns } from './shopkeep.js';
import { staples, gotIn } from './partsrun.js';

export const onShelves = (shop, state) => [...broughtIn(shop, state), ...madeHere(shop, state), ...seconds(shop, state), tagged(shop, state), ...shelf(shop, state), ...bins(shop, state), ...groupsets(shop, state), ...lightRack(shop, state),
  ...brakeRack(shop, state), ...forkRack(shop, state), ...dealt(shop, state), ...backRoom(shop, state), ...clipIns(shop, state).pedals, ...staples(shop, state), ...gotIn(state, shop)].filter(Boolean);
