// The mushroom stranger (Finn, 2026-12-24, yes to "Offer a neighbor something you picked. They name it, correctly, in one word, and that's their
// whole conversation."). One on every map, stood in the woods by something worth picking, a way off from where you start. Hold out what is in your bag
// and they say what it is, a kind they have not told you yet if there is one. They never say anything else. No rendering here (main.js draws them).
import * as world from './world.js';
import { PATCHES, EDIBLE, have } from './forage.js';

// In one word, as somebody who has known it all their life would say it.
export const WORD = {
  blueberry: 'Blueberry', highbush: 'Highbush', huckleberry: 'Huckleberry', everhuckleberry: 'Huckleberry', bilberry: 'Bilberry', raspberry: 'Raspberry', blackberry: 'Blackberry', thimbleberry: 'Thimbleberry', salmonberry: 'Salmonberry', akala: 'ʻĀkala', ohelo: 'ʻŌhelo',
  wildstrawberry: 'Strawberry', cloudberry: 'Cloudberry', serviceberry: 'Juneberry', currant: 'Currant', salal: 'Salal', beachplum: 'Beachplum', strawberrytree: 'Corbezzolo', crowberry: 'Crowberry', lingonberry: 'Lingonberry', cranberry: 'Cranberry', elderberry: 'Elderberry',
  myrtle: 'Myrtle', juniperbush: 'Juniper', beachrose: 'Rugosa', hawthornbush: 'Rosehip', sumac: 'Sumac', wintergreen: 'Wintergreen', minto: 'Mint', teabush: 'Tea', thyme: 'Thyme', rosemary: 'Rosemary', fennelwild: 'Fennel', ramps: 'Ramps', wildgarlic: 'Ramsons',
  nettle: 'Nettle', watercress: 'Watercress', fiddlehead: 'Fiddlehead', zenmai: 'Zenmai', chanterelle: 'Chanterelle', morel: 'Morel', bolete: 'Porcini', trumpet: 'Trumpet', hen: 'Maitake', chicken: 'Laetiporus', oyster: 'Oyster', lionsmane: 'Hericium', puffball: 'Puffball',
  matsutake: 'Matsutake', velvetfoot: 'Enoki', hedgehogm: 'Hedgehog', hericot: 'Inkcap', woodear: 'Pepeiao', truffle: 'Truffle', hazelnut: 'Hazel', chestnuts: 'Chestnut', walnuts: 'Walnut', hickorynuts: 'Hickory', pinenuts: 'Pinyon', apple: 'Apple', pear: 'Pear',
  wildplum: 'Plum', fig: 'Fig', pricklypear: 'Tuna', guava: 'Guava', mangoes: 'Mango', coconuts: 'Coconut', banana: 'Banana',
};
const WAY = 230;                                       // metres from the start, about
// Where they stand: two metres from the patch nearest that far off, facing it. After the patches are laid.
let spot;
export function stranger() {
  if (spot !== undefined) return spot;
  const S = world.SPAWN, sx = S.x ?? S[0], sz = S.z ?? S[1], far = p => Math.abs(Math.hypot(p.x - sx, p.z - sz) - WAY) + (world.woodsAt(p.x, p.z) ? 0 : 150);   // in the woods if there are any near
  const free = (x, z) => world.surfaceAt(x, z) === 'grass' && !world.blocked(x, z) && !world.TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < 1.3);
  for (const p of [...PATCHES].sort((a, b) => far(a) - far(b)).slice(0, 40)) for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, x = p.x + 2.2 * Math.sin(a), z = p.z + 2.2 * Math.cos(a);
    if (free(x, z)) return spot = { x, z, facing: a + Math.PI, name: 'Somebody', look: [0x5a6350, 0x4a4238, 0xc99a78, 0x9a958c, 0x6b5a42], still: true };
  }
  return spot = null;
}
// What you hold out: { id, word }, a kind they have not named for you yet first; null with nothing picked in the bag. `named` is the save's.
export function shown(state) {
  const got = Object.keys(WORD).filter(id => EDIBLE[id] && have(state, id) > 0), named = state.named ??= {};
  const id = got.find(k => !named[k]) ?? got[(named.n = (named.n ?? 0) + 1) % (got.length || 1)];
  if (!id) return null;
  named[id] = 1;
  return { id, word: WORD[id] };
}
