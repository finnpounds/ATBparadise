// The shops along Wrenchberg's streets, and Hollis's on The Big Ring, that are not workshops: what each sells over its counter (Finn, 2026-12-22: "an absolute bike
// utopia. Like a little downtown city"). Each sells one kind of thing, a whole aisle of it. No rendering: townMesh.js paints the
// names, activities.js opens the counters.
//
// SHOPS: by the name over the door, { say, stock(state) }; stock is a list of { name, note, price, give(state), key? } or
// { part: [slot, id], price, key } for something that goes on a bike. What has a `key` is one of a kind until the next restock
// (`state.bought`). A brewery or a farm whose machine stands still (machines.js) is shut.
import { untold, reveal, best } from './boxes.js';
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { front, works } from './machines.js';
import { PARTS, SLOTS, colourway, title, resolve, bagRoom, placeOf } from './catalogue.js';
import { kept } from './resting.js';
import { price, dice, restock, had, gone, TRUE_PRICE, MAP_PRICE, BEANS_PRICE, BEANS_POTS, BEERS_IN } from './economy.js';
import { TOOLS } from './trailwork.js';
import { BEERS, inSeason, SNACKS, COFFEES, STORE, TOBACCO_ROLLS, STRAINS, EIGHTH, addBeer, addTo, addWeed, pantry } from './snacks.js';
import { KIT as FIELD_KIT, hasKit, giveKit } from './fieldkit.js';
import { CAMERAS, camerasOf, BINOCULARS, glassesOf } from './gear.js';
import { cut } from './loot.js';
import { MILLS, MUGS, giveMug } from './roasts.js';
import { SHELTERS, SLEEPING, CHAIRS, camp, kitSize, bagId, ownsBag, takeBag } from './camp.js';
import { roomOf } from './unlimited.js';
import { kitOf, ROLL_PRICE, TUBE_PRICE, PATCH_PRICE, PATCHES_IN, LINK_PRICE, LINKS_IN, SPOKE_PRICE, SPOKES_IN, PLUG_PRICE, PLUGS_IN, SEALANT_PRICE, VALVES_PRICE } from './breakdowns.js';
import { CLOTHES, KIT, HAIR, HAIR_COLOR, BEARD } from './apparel.js';
import { MATT, counter, says } from './bespoke.js';
import { miles } from './units.js';
import { LURES, RODS, freshFishing } from './fishing.js';
import { madeBy } from './makers.js';
import { SIZED, sizesAt, sizeWord, sizeName, wheelFor } from './sizes.js';

const CUT = 2;                                             // caps: a haircut, a shave or a colour
const seed = name => [...name].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0) | 0, 7);
// n new parts of a restock out of these slots, taking turns, of the kinds `fits` lets by and you don't have.
function parts(sign, state, slots, n, fits = () => true) {
  const roll = dice(seed(sign) + restock(state) * 104729), out = [];
  const pools = slots.map(slot => cut(state, null, slot, PARTS[slot]).filter(p => p.id !== 'none' && !p.base && !p.custom && !p.bling && kept(p) && p.brand !== undefined && fits(p, slot) && !had(state, slot, p.id)));
  for (let k = 0, tries = 0; out.length < n && tries < n * 12; tries++, k++) {
    const slot = slots[k % slots.length], pool = pools[k % slots.length], pick = roll(), tint = roll() * 97;
    if (!pool.length) continue;
    const id = colourway(slot, pool[Math.floor(pick * pool.length)].id, tint), key = `${restock(state)}-${sign}-${slot}-${id}`;
    if (had(state, slot, id) || out.some(o => o.key === key)) continue;
    const p = PARTS[slot].find(q => q.id === id);
    const o = { part: [slot, id], key, name: title(p), note: `${SLOTS[placeOf(p) ?? slot]}${p.year ? ` · ${p.year}` : ''} · new`, price: price(slot, 1, id) };
    if (SIZED.includes(slot)) {                           // the sizes this shop has it in: one is named, more are looked through (`more`)
      const mine = wheelFor(state.build), sizes = sizesAt({ key, slot, id }, sign).sort((a, b) => (b === mine) - (a === mine)), one = w => ({ ...o, size: w, note: w === mine ? 'Your wheel size' : `For ${sizeName(w)} wheels: yours are ${sizeName(mine)}` });
      if (sizes.length > 1) Object.assign(o, { title: o.name, note: `${o.note} · ${sizes.map(w => sizeWord(slot, p, w)).join(', ')}`, more: () => sizes.map(w => ({ ...one(w), name: sizeWord(slot, p, w) })) });
      else { o.size = sizes[0]; o.note += ` · ${sizeWord(slot, p, sizes[0])}${sizes[0] === mine ? '' : ` only: yours are ${sizeName(mine)}`}`; }
    }
    out.push(o);
  }
  return out.filter(o => !gone(state, { key: o.key, slot: o.part[0], id: o.part[1] }));   // what you have got since it was dealt leaves a gap (economy.js had)
}
const kit = (state, name, note, cost, key, n) => ({ name, note: `${note} · you have ${kitOf(state)[key]}`, price: cost, give: s => { kitOf(s)[key] += n; } });
const eat = (id, note) => ({ name: SNACKS[id].name, note: note ?? `${SNACKS[id].bites} bites · back ${Math.round(SNACKS[id].legs * 100)}% of the sprint legs`, price: SNACKS[id].price || 2, give: s => addTo(s, 'snack', id, 1) });
const cup = id => ({ name: COFFEES[id].name, note: COFFEES[id].say ?? `${COFFEES[id].sips} sips · a little more power for a few minutes`, price: COFFEES[id].price, give: s => addTo(s, 'coffee', id, 1) });
const off = key => STORE.find(o => o.key === key);         // the same thing the corner store has
const cloth = (state, sign, n, fits) => {
  const roll = dice(seed(sign) + restock(state) * 3253), pool = CLOTHES.filter(c => !c.bling && !c.tackle && !c.stock && fits(c) && !had(state, 'closet', c.id)), out = [];
  for (let tries = 0; out.length < n && tries < 60 && pool.length; tries++) {
    const c = pool[Math.floor(roll() * pool.length)];
    if (!out.some(o => o.id === c.id)) out.push({ id: c.id, name: `${c.brand ? `${c.brand} ` : ''}${c.name}`, note: `${KIT[c.slot]} · put on as you leave`, price: Math.max(1, c.price), give: s => { (s.closet ??= []).push(c.id); s.kit = { ...s.kit, [c.slot]: c.id }; } });
  }
  return out.filter(o => !state.closet?.includes(o.id));
};
// Camp kit rides on the bike if there is room for it, and waits at the workshops if not (as when a workshop sells it).
const pack = s => { const c = camp(s), carry = roomOf(s, bagRoom(resolve(s.build))); c.left = kitSize(s) + s.parcels.reduce((n, q) => n + q.size, 0) > carry; };
// Each sleeping bag but the one you have packed: to buy, or one of yours swapped in for nothing.
const bags = s => Object.entries(SLEEPING).filter(([id]) => bagId(s) !== id).map(([id, b]) => ({ name: ownsBag(s, id) ? `${b.name}, yours` : b.name, note: ownsBag(s, id) ? 'Pack it in place of the one you have with you' : `${b.note} · takes ${b.room || 'no'} room`,
  price: ownsBag(s, id) ? 0 : b.price, done: ownsBag(s, id) ? 'Packed: ' + b.name + '.' : '', give: t => { takeBag(t, id); pack(t); } }));
const looks = (state, key, list, word) => list.filter(([id]) => state.look[key] !== id).map(([id, name]) => ({ name: `${word}${name}`, note: 'Hop up, two minutes', price: CUT, give: s => { s.look = { ...s.look, [key]: id }; } }));

export const SHOPS = {
  'Loose Screw Depot': { say: 'Tools, and every small bolt there is', stock: s => [
    ...Object.entries(TOOLS).filter(([id]) => !s.tools?.[id]).map(([id, t]) => ({ name: t.name, note: t.note, price: t.price, give: q => { (q.tools ??= {})[id] = true; } })),
    ...parts('Loose Screw Depot', s, ['ringBolts', 'skewers', 'collar', 'ferrules', 'crankCaps', 'adapter'], 8)] },
  'Tire Depot': { say: 'Tyres to the ceiling, and a truing stand', stock: s => [
    ...((s.true ?? 1) < 0.995 ? [{ name: 'True my wheels', note: `They are ${Math.round(s.true * 100)}% true`, price: TRUE_PRICE, give: q => { q.true = 1; } }] : []),
    ...parts('Tire Depot', s, ['tyres'], 9), ...parts('Tire Depot', s, ['rims', 'spokes', 'nipples'], 5)] },
  'Bread Depot': { pours: true, say: 'Out of the oven at six, gone by ten, out again at eleven', stock: () => ['bun', 'croissant', 'baguette', 'donut', 'whoopie', 'slice'].map(id => eat(id)) },
  'Noodle Depot': { pours: true, say: 'Four bowls, one pot, no menu to speak of', stock: () => ['shoyu', 'udon', 'dandan', 'gyoza'].map(id => eat(id)) },
  'Tandem Tea Room': { pours: true, say: 'Tea for two, or for one with time', stock: () => [...['assam', 'sencha', 'chai', 'mint'].map(cup), eat('scone')] },
  'Velvet Saddle Co.': { say: 'Sit down. No, properly', stock: s => parts('Velvet Saddle Co.', s, ['saddle'], 8) },
  'Camera Depot': { say: 'Cameras, film, and glass for the birds', stock: s => [
    ...STORE.filter(o => o.group === 'Film'),
    ...Object.entries(CAMERAS).filter(([id, c]) => c.price && !camerasOf(s).includes(id)).map(([id, c]) => ({ name: c.name, note: c.kind, price: c.price, give: q => { camerasOf(q).push(id); q.gear.cam = id; } })),
    ...Object.entries(BINOCULARS).filter(([id, c]) => c.price && !glassesOf(s).includes(id)).map(([id, c]) => ({ name: c.name, note: c.kind, price: c.price, give: q => { glassesOf(q).push(id); q.gear.bino = id; } })),
    ...Object.entries(FIELD_KIT).filter(([id]) => !hasKit(s, id)).map(([id, k]) => ({ name: k.name, note: k.note, price: k.price, give: q => giveKit(q, id) }))] },
  'Spoke & Word Books': { say: 'Maps in the front, everything else in piles', stock: s => {
    const D = DOORS.find(d => d.sign === 'Spoke & Word Books'), hid = untold(s, D.x, D.z);
    return [
      ...(hid.length ? [{ name: 'Box map', note: 'Marks the five nearest boxes nobody has opened', price: MAP_PRICE, give: q => { for (const o of hid.slice(0, 5)) reveal(q, o.i); } }] : []),
      ...(!s.walked ? [{ name: "The Walker's Map of Wrenchberg", note: 'Every street and trail on the island drawn in: no more grey on your map', price: 8, chart: true, give: q => { q.walked = true; } }] : [])];
  } },
  'The Patch Kit': { say: 'For the flat you will have on Thursday', stock: s => [
    ...(kitOf(s).roll ? [] : [{ name: 'Tool roll', note: 'What every trailside fix is done with', price: ROLL_PRICE, give: q => { kitOf(q).roll = true; } }]),
    kit(s, 'Tube', 'Ends any flat', TUBE_PRICE, 'tubes', 1), kit(s, `Patches, ${PATCHES_IN}`, 'A flat mended for next to nothing', PATCH_PRICE, 'patches', PATCHES_IN), kit(s, `Quick links, ${LINKS_IN}`, 'A snapped chain joined', LINK_PRICE, 'links', LINKS_IN),
    kit(s, `Spare spokes, ${SPOKES_IN}`, 'For a broken one', SPOKE_PRICE, 'spokes', SPOKES_IN), kit(s, `Tubeless plugs, ${PLUGS_IN}`, 'Keeps a tubeless tyre tubeless', PLUG_PRICE, 'plugs', PLUGS_IN),
    kit(s, 'Bottle of sealant', 'One tubeless setup, or a top-up', SEALANT_PRICE, 'sealant', 1), kit(s, 'Tubeless valves, a pair', 'With tubeless rims and tyres', VALVES_PRICE, 'valves', 1)] },
  'Chainline Barber': { say: 'Two chairs, one clipper, many opinions', stock: s => [
    ...looks(s, 'hair', Object.entries(HAIR), ''), ...looks(s, 'beard', Object.entries(BEARD), ''), ...looks(s, 'hairColor', Object.keys(HAIR_COLOR).map(k => [k, k]), 'Hair dyed ')] },
  'Fern & Fender': { say: 'Racks, baskets, bags, and one large fern', stock: s => [...parts('Fern & Fender', s, ['cargo'], 7), ...parts('Fern & Fender', s, ['kickstand'], 2)] },
  'Bell Depot': { say: 'Go on, ring them all. Everybody does', stock: s => parts('Bell Depot', s, ['bell'], 8) },
  'Quill Stem Paper Co.': { say: 'Paper on the left, stems on the right', stock: s => [...['papers', 'papers.mid', 'papers.king', 'tips'].map(off), ...parts('Quill Stem Paper Co.', s, ['stem'], 6, p => p.kind === 'quill'), ...parts('Quill Stem Paper Co.', s, ['headset'], 2)] },
  'Second Wind Outfitters': { say: 'Clothes that have been somewhere', stock: s => cloth(s, 'Second Wind Outfitters', 8, () => true) },
  'Dynamo Electric': { say: 'Every lamp in the window is on', stock: s => [...parts('Dynamo Electric', s, ['light', 'headlamp', 'tail'], 9)] },
  'The Lantern Works': { say: 'All you need for a night out, and a chair to have it in', stock: s => {
    const c = camp(s);
    return [...Object.entries(SHELTERS).filter(([id]) => c.shelter !== id).map(([id, q]) => ({ name: q.name, note: q.note, price: q.price, give: t => { camp(t).shelter = id; pack(t); } })),
      ...bags(s),
      ...Object.entries(CHAIRS).filter(([id]) => c.chair !== id).map(([id, q]) => ({ name: q.name, note: q.note, price: q.price, give: t => { camp(t).chair = id; } })),
      ...(s.stove ? [] : [off('stove')]), { name: 'Bag of coffee beans', note: `${BEANS_POTS} pots on the camp stove`, price: BEANS_PRICE, give: t => { t.beans = (t.beans || 0) + BEANS_POTS; } },
      ...Object.entries(MILLS).filter(([id]) => s.pantry?.mill !== id && s.pantry?.mill !== 'brass').map(([id, m]) => ({ name: m.name, note: m.note, price: m.price, give: t => { pantry(t).mill = id; } })),
      ...['enamel', 'ti', 'diner'].filter(id => !s.pantry?.mugs?.includes(id)).map(id => ({ name: MUGS[id].name, note: MUGS[id].note, price: MUGS[id].price, give: t => { pantry(t); giveMug(t, id); } }))];
  } },
  'Drop Bar Brewing': { pours: true, machine: 'brewery', say: 'The tanks hum, the taps are cold', stock: st => Object.entries(BEERS).filter(([id, b]) => b.brewed && inSeason(st, id)).map(([id, b]) => ({
    name: `${b.name}, a six-pack`, note: `${b.abv}% · ${b.say}`, price: b.price, give: s => addBeer(s, id, BEERS_IN) })) },
  'High Gear Farm': { machine: 'weed-farm', say: 'Four rows, named and labelled', stock: s => [0, 1, 2, 3].map(k => {
    const at = (restock(s) * 4 + k * 9) % STRAINS.length, t = STRAINS[at];
    return { name: `An eighth of ${t.name}`, note: `${EIGHTH.g} g · ${t.kick >= 1.4 ? 'strong: sit down first' : t.kick < 0.9 ? 'mild' : 'a good middle'}`, price: EIGHTH.price - 2, give: q => { pantry(q); addWeed(q, EIGHTH.g, at); } };
  }).concat(['papers', 'papers.mid', 'papers.king', 'tips', 'grinder'].map(off).filter(o => !o.once?.(s))) },
};
// Hollis's, on The Big Ring (towns.js). Between them they have what Wrenchberg's don't.
export const HOLLIS = {
  // Matt, over the road from the Rack (bespoke.js). who: he is there to talk to, and hello is what he opens with.
  [MATT.brand]: { say: 'One machine, one man, no two the same', who: { name: MATT.name, at: { walk: [MATT.x, MATT.z] } }, hello: s => says(s, s.kit),
    stock: s => counter(s, { turn: restock(s), roll: dice(seed('maker') + restock(s) * 3253), miles }) },
  'The Garment Rack': { say: 'Two floors, one mirror, no hurry', stock: s => cloth(s, 'The Garment Rack', 9, () => true) },
  'Bar Tape Records': { say: 'Side A is grips. Side B is also grips', stock: s => parts('Bar Tape Records', s, ['grips'], 9) },
  'The Other Big Ring': { pours: true, say: 'Boiled, then baked. The hole is free', stock: () => [...['everything', 'sesame', 'lox'].map(id => eat(id)), cup('coldbrew')] },
  'Burnt Caramel': { pours: true, say: 'It is meant to taste like that', stock: () => ['caramel', 'grapenut', 'blackberry'].map(id => eat(id)) },
  'Big Ring Books': { say: 'New in front, used upstairs, maps in the drawer', stock: s => {
    const D = DOORS.find(d => d.sign === 'Big Ring Books'), hid = untold(s, D.x, D.z), good = hid.filter(o => best(s, o.b) === 'rare');
    return [
      ...(hid.length ? [{ name: 'Box map', note: 'Marks the five nearest boxes nobody has opened', price: MAP_PRICE, give: q => { for (const o of hid.slice(0, 5)) reveal(q, o.i); } }] : []),
      ...(good.length ? [{ name: 'A survey map with a pencil cross', note: 'Somebody marked one good thing on it, and not the nearest', price: 6, give: q => { reveal(q, good[Math.floor(good.length / 3)].i); } }] : [])];
  } },
  'Hollis News': { say: 'Every paper, and coffee as black as the ink', stock: s => [cup('dunkin'), eat('donut'), eat('clif'), ...['papers', 'papers.mid', 'papers.king', 'tips'].map(off)] },
  'The Jockey Wheel': { say: 'Derailleurs in glass cases, like watches', stock: s => parts('The Jockey Wheel', s, ['rearMech', 'frontMech'], 9) },
  'Granny Gear': { say: 'Low gears, high standards', stock: s => [...parts('Granny Gear', s, ['cranks', 'cassette'], 8), ...parts('Granny Gear', s, ['rings', 'chain'], 4)] },
  'Flat & Clipped': { say: 'One wall flat, one wall clipped, no fighting', stock: s => parts('Flat & Clipped', s, ['pedals'], 9) },
  'Cable Pull': { pours: true, say: 'Standing room, which is the point', stock: () => [...['doppio', 'cortado', 'tonic'].map(cup), eat('croissant')] },
  'Hoods & Drops': { say: 'Hold one. Hold another. Take all day', stock: s => parts('Hoods & Drops', s, ['bars'], 9) },
  'Round & True': { say: 'Hubs you can hear from the street', stock: s => [...parts('Round & True', s, ['hubs'], 7), ...parts('Round & True', s, ['rims'], 3)] },
  'Bottom Bracket Pizza': { pours: true, say: 'By the slice. The pie on the wall is from 1994', stock: () => [...['slice', 'roni', 'whitepie'].map(id => eat(id)), cup('lime')] },
  'The Stopping Place': { say: 'Levers, pads and discs. Take your time, it is all about that', stock: s => parts('The Stopping Place', s, ['brakes', 'levers', 'rotors'], 10) },
  'Thumbshifter & Sons': { say: 'Click one. Go on', stock: s => parts('Thumbshifter & Sons', s, ['shifters', 'frontShifter'], 10) },
  'The Repack': { say: 'Doors open, lights down, popcorn first', stock: () => [eat('popcorn'), cup('lime'), cup('creamsoda')].map(o => ({ ...o, price: o.price || 2 })) },
};
// Fishing tackle: lures you may have as many of as you like, and rods you have not got.
const lures = (state, sign, n, fits) => {
  const all = Object.entries(LURES).filter(([id, l]) => l.price && fits(id, l)), from = Math.floor(dice(seed(sign) + restock(state) * 3253)() * all.length);
  return all.slice(from).concat(all.slice(0, from)).slice(0, n).map(([id, l]) => ({ name: `${l.name}${l.pack > 1 ? ` ×${l.pack}` : ''}`, note: l.note, price: l.price, give: s => { const f = s.fishing ??= freshFishing(); f.lures[id] = (f.lures[id] ?? 0) + l.pack; } }));
};
const rods = state => Object.entries(RODS).filter(([id, r]) => r.price && !state.fishing?.rods.includes(id)).map(([id, r]) => ({ name: r.name, note: r.note, price: r.price, give: s => { (s.fishing ??= freshFishing()).rods.push(id); } }));
const inPlace = (p, slot) => placeOf(p) === slot;         // racks and bags share one list: only the ones that go in that place
const makers = names => p => names.includes(madeBy(p));

// The Big Ring's smaller towns (towns.js), two to five counters each, and no two on the island the same kind of thing.
export const COUNTRY = {
  // Obergrat and the Alm
  'Gasthof Obergrat': { pours: true, say: 'Boots off, bikes against the woodpile', stock: () => [...['schmarrn', 'knodel'].map(id => eat(id)), cup('choc')] },
  'Studs & Spikes': { say: 'It is always winter somewhere on this mountain', stock: s => parts('Studs & Spikes', s, ['tyres'], 8, p => p.winter || p.studs || p.fat || /snow|ice|stud/i.test(p.name)) },
  'The Wax Room': { say: 'Chains, hung up like sausages', stock: s => [...parts('The Wax Room', s, ['chain'], 6), kit(s, `Quick links, ${LINKS_IN}`, 'A snapped chain joined', LINK_PRICE, 'links', LINKS_IN)] },
  'The Alm Hut': { pours: true, say: 'The strudel is why the train comes up here', stock: () => [eat('strudel'), eat('cheese', '5 bites · from the cows outside'), cup('choc')].map(o => ({ ...o, price: o.price || 2 })) },
  'Snow Blind': { say: 'For the glare, and for looking like you mean it', stock: s => cloth(s, 'Snow Blind', 7, c => c.slot === 'eyes') },
  // Momiji and Shiosai
  'Momiji Tea House': { pours: true, say: 'Sit anywhere. The maple is the good seat', stock: () => [...['sencha', 'hojicha'].map(cup), ...['dango', 'taiyaki'].map(id => eat(id))] },
  'Kasumi Sento': { say: 'Hot water since before the railway', stock: s => [
    { name: 'A bath and a towel', note: s.dirt > 0.05 ? 'You and your kit come out clean' : 'You are clean already. It is still a good bath', price: 1, done: 'Clean, pink and in no hurry.', give: q => { q.dirt = 0; } }, cup('milk')] },
  'Keirin Corner': { say: 'One gear. It is the right one', stock: s => [...parts('Keirin Corner', s, ['cassette'], 4, p => p.kind === 'fixed'), ...parts('Keirin Corner', s, ['hubs'], 4, p => p.body?.includes('fixed'))] },
  'Showa Cycle Parts': { say: 'Boxes nobody has opened since 1987', stock: s => parts('Showa Cycle Parts', s, ['cranks', 'stem', 'pedals', 'bars', 'brakes', 'rearMech', 'shifters', 'hubs'], 10, makers(['SunTour', 'Nitto', 'MKS', 'Sugino', 'Dia-Compe'])) },
  'Furoshiki Bags': { say: 'Anything can be carried if it is folded right', stock: s => parts('Furoshiki Bags', s, ['seatbag', 'framebag', 'stembag'], 9, inPlace) },
  'Shiosai Shokudo': { pours: true, say: 'Whatever the boat brought, over rice', stock: () => ['squid', 'onigiri', 'udon'].map(id => eat(id)) },
  'Tide & Tackle': { say: 'What the fish here are eating this week', stock: s => lures(s, 'Tide & Tackle', 7, (id, l) => l.on === 'spin') },
  'Shaved Ice Shiosai': { say: 'Open all year. Nobody asks why', stock: () => ['kakigori', 'kakiberry'].map(id => eat(id)) },
  // Redrock
  'Redrock Cantina': { pours: true, say: 'The green one is hotter than the red one', stock: () => [...['tacos', 'burrito'].map(id => eat(id)), cup('horchata')] },
  'The Wide Brim': { say: 'Shade you can take with you', stock: s => cloth(s, 'The Wide Brim', 8, c => c.slot === 'head') },
  'Loaded': { say: 'Bring it all. There is nothing out there', stock: s => parts('Loaded', s, ['rack', 'cargo'], 9, inPlace) },
  // Driftwood and Mango Cay
  'The Chowder House': { pours: true, say: 'One pot, one spoon standing up in it', stock: () => ['chowder', 'lobster', 'taffy'].map(id => eat(id)) },
  'Driftwood Tackle': { say: 'Rods in the rafters, flies in the drawers', stock: s => [...rods(s), ...lures(s, 'Driftwood Tackle', 5, (id, l) => l.on !== 'spin')] },
  'Rust Never Sleeps': { say: 'Salt air: it is why there is a shop', stock: s => [...parts('Rust Never Sleeps', s, ['ferrules', 'skewers', 'collar', 'headset', 'ringBolts'], 10)] },
  'Mango Stand': { pours: true, say: 'They fall off the tree. We just help', stock: () => [...['mango', 'fishtaco'].map(id => eat(id)), cup('coconut')] },
  'The Dry Towel': { say: 'Shorts. It is a shorts kind of island', stock: s => cloth(s, 'The Dry Towel', 7, c => c.slot === 'bottoms') },
};
// Square Taper: in the real houses of the Square (`city` on a building).
export const SQUARE = {
  // Finn, 2026-12-25: "Levitt and Pierce needs to be in the correct spot in the map, and you have to be able to buy tobacco there. call it gold shag." It has sold tobacco
  // and chess sets across from the Yard since the 1880s. The pouch goes in the same pantry as the corner store's.
  'Leavitt & Peirce': { say: 'Tobacco and chess sets, across from the Yard since the 1880s', stock: s => [
    { name: 'Pouch of Gold Shag', note: `The house tobacco · about ${TOBACCO_ROLLS} rolled, or half of a spliff each`, price: 6, give: q => { const p = pantry(q); p.tobacco = (p.tobacco || 0) + TOBACCO_ROLLS; p.shag = true; } },
    ...['cigar', 'cob', 'briar', 'papers', 'papers.mid', 'papers.king', 'tips', 'grinder', 'pipe'].map(off).filter(o => !o.once?.(s))] },
};
// Slack Line's, on Old Chainstay (slackfolk.js puts the doors in: its huts are not among the map's buildings).
export const SLACKS = {
  'Slack & Sons': { say: 'Rods to the left, lures to the ceiling', stock: s => [...rods(s), ...lures(s, 'Slack & Sons', 8, () => true)] },
  'The Full Creel': { pours: true, say: 'One pot, no fish in it', stock: () => [eat('knodel'), eat('chowder'), eat('baguette'), cup('choc')] },
  'Hook, Line & Sweater': { say: 'All knitted here, by lamp', stock: s => cloth(s, 'Hook, Line & Sweater', 9, c => /sweater|beanie|cardigan|knit|mitten|wool|crochet|souwester|slicker/i.test(`${c.name} ${c.id}`)) },
  'The Smokehouse': { say: 'Everything in here is smoked. Stand back', stock: () => [eat('salmon'), eat('cheese'), eat('jerky')] },
};
// Half Step Square's two counters, on the same island (halfstepfolk.js puts the doors in).
export const HALFSTEPS = {
  'The Long Move': { pours: true, say: 'Sit as long as you like. Everybody does', stock: () => [...['doppio', 'cortado', 'choc', 'chai'].map(cup), eat('croissant'), eat('scone')] },
  'Half a Sandwich': { say: 'You get the other half tomorrow', stock: () => [eat('baguette', 'half of one'), eat('cheese'), cup('lime')].map(o => ({ ...o, price: o.price || 2 })) },
};
// Old Chainstay's two new towns: Grommet round its harbor, and Topcap in the sky (towns.js).
export const EYELETS = {
  'Stack & Reach Books': { say: 'Charts of the seven islands, and novels to go with them', stock: s => {
    const D = DOORS.find(d => d.sign === 'Stack & Reach Books'), hid = untold(s, D.x, D.z);
    return hid.length ? [{ name: 'Box map', note: 'Marks the five nearest boxes nobody has opened', price: MAP_PRICE, give: q => { for (const o of hid.slice(0, 5)) reveal(q, o.i); } }] : [];
  } },
  'The Eyelet Shoe Co.': { say: 'Seven holes a side. We counted', stock: s => cloth(s, 'The Eyelet Shoe Co.', 8, c => c.slot === 'shoes' || c.slot === 'socks') },
  'Cork & Bar': { say: 'Grips, tape, and a jar of plugs', stock: s => [...parts('Cork & Bar', s, ['grips'], 7), ...parts('Cork & Bar', s, ['bars'], 3)] },
  'Double Crown Espresso': { pours: true, say: 'Two shots or none', stock: () => [...['doppio', 'cortado', 'tonic'].map(cup), eat('croissant')] },
  'Mizzen & Mast Clothing': { say: 'Warm things, in harbor colors', stock: s => cloth(s, 'Mizzen & Mast Clothing', 9, c => c.slot === 'over' || c.slot === 'top') },
  'Preload Pastries': { pours: true, say: 'Tighten nothing until you have eaten', stock: () => [...['whoopie', 'scone', 'donut'].map(id => eat(id)), cup('dunkin')] },
  'The Salted Hub': { pours: true, say: 'Oysters off the raft this morning', stock: () => [...['oysters', 'chowder', 'lobster'].map(id => eat(id)), cup('lime')] },
  'Barrel Adjuster': { say: 'A quarter turn at a time', stock: s => [...parts('Barrel Adjuster', s, ['brakes', 'levers'], 6), ...parts('Barrel Adjuster', s, ['shifters', 'rearMech'], 5)] },
  'The Taffy Pull': { say: 'The machine in the window never stops', stock: () => ['taffy', 'caramel', 'popcorn'].map(id => eat(id)) },
  'The Slack Tide': { say: 'Two shows a day, whatever the moon says', stock: () => [eat('popcorn'), cup('lime'), cup('creamsoda')].map(o => ({ ...o, price: o.price || 2 })) },
  'Harbor Office': { say: 'Tide tables, coffee, and who is due in', stock: () => [cup('dunkin'), eat('clif'), eat('jerky')] },
  'Net Loft Bags': { say: 'Sewn upstairs from old sails', stock: s => parts('Net Loft Bags', s, ['seatbag', 'framebag', 'stembag'], 9, inPlace) },
  'The Thin Air': { pours: true, say: 'Water boils early up here, so the tea is weak. The cake is not', stock: () => [cup('assam'), cup('choc'), eat('strudel'), eat('schmarrn')] },
  'Pressure Drop': { say: 'Tires, and a pump that goes to one-sixty', stock: s => [...parts('Pressure Drop', s, ['tyres'], 8), kit(s, 'Tube', 'Ends any flat', TUBE_PRICE, 'tubes', 1)] },
  'Cloud Cover': { say: 'Hats. It is windy', stock: s => cloth(s, 'Cloud Cover', 8, c => c.slot === 'head' || c.slot === 'eyes') },
  'The Valve Cap': { say: 'Bells, caps and other small bright things', stock: s => [...parts('The Valve Cap', s, ['bell'], 6), ...parts('The Valve Cap', s, ['crankCaps', 'collar'], 5)] },
};
// The counters of the new town centers (centers.js), wherever they are.
export const CENTER_SHOPS = {
  'The Low Tide Café': { pours: true, say: 'High tide, low tide, same coffee', stock: () => [...['doppio', 'cortado', 'choc', 'chai'].map(cup), eat('scone'), eat('croissant')] },
  'Loose Ends': { say: 'Rope by the yard, wool by the armful', stock: s => cloth(s, 'Loose Ends', 8, c => /sweater|beanie|cardigan|knit|mitten|wool|crochet|breton/i.test(`${c.name} ${c.id}`)) },
  'Buoy Meets Grill': { say: 'Ask what came in this morning', stock: () => [eat('salmon'), eat('chowder'), eat('lobster'), cup('lime')] },
  'Cabin Fever': { pours: true, say: 'Something hot for the way up', stock: () => [...['choc', 'chai', 'doppio', 'cortado'].map(cup), eat('knodel')] },
  'Melting Point': { say: 'It is all cheese. Some of it is warm', stock: () => [eat('cheese'), eat('focaccia'), eat('chowder', 'cheese, really')] },
  'Skid Patch': { pours: true, say: 'Coffee first, then the banking', stock: () => [...['doppio', 'cortado', 'choc'].map(cup), eat('croissant')] },
  'Bell Lap': { say: 'Whatever is still warm', stock: () => [eat('scone'), eat('croissant'), eat('focaccia')] },
  'Tubulars': { say: 'Jerseys, caps, socks with stripes', stock: s => cloth(s, 'Tubulars', 8, c => /jersey|cap\b|sock|bib|stripe|chamois/i.test(`${c.name} ${c.id}`)) },
  'Lattice Eat': { say: 'Pie by the slice, or by the pie', stock: () => [eat('strudel', 'apple pie, long way round'), eat('scone'), eat('cheese', 'goes on the pie'), cup('choc')] },
  'Bait & Switches': { say: 'Worms, lures, a light bulb', stock: s => lures(s, 'Bait & Switches', 7, () => true) },
  'Cover Story': { say: 'Hats. The rest of you is on your own', stock: s => cloth(s, 'Cover Story', 8, c => /\b(hat|cap|beanie|bucket|beret)\b/i.test(`${c.name} ${c.id}`)) },
  'Best Dam Coffee': { pours: true, say: 'The only dam coffee there is', stock: () => [...['doppio', 'cortado', 'choc', 'chai'].map(cup), eat('donut')] },
  'Sluice Juice': { say: 'Whatever went through the wheel today', stock: () => [cup('lime'), eat('popcorn'), eat('clif')] },
  'High Waters': { say: 'Trousers that stop early', stock: s => cloth(s, 'High Waters', 8, c => /\b(jeans|pants|shorts|overalls|shortalls|jorts|baggies|dickies|socks?)\b/i.test(`${c.name} ${c.id}`)) },
  'Hot Buns': { say: 'Mind, they have been in the ground', stock: () => [eat('scone', 'a bun, hot'), eat('croissant'), eat('baguette')] },
  'Ash & Oats': { pours: true, say: 'It sticks to your ribs. That is the point', stock: () => [eat('chowder', 'porridge, really'), ...['doppio', 'cortado', 'choc'].map(cup)] },
  'Cold Flow': { say: 'Red, blue, or both', stock: () => [cup('lime'), eat('popcorn', 'shave ice, with popcorn on')] },
  'Hull of a Lunch': { say: 'It was swimming at nine', stock: () => [eat('salmon'), eat('lobster'), eat('chowder'), eat('focaccia')] },
  'Shore Thing': { say: 'Shorts by the armful', stock: s => cloth(s, 'Shore Thing', 8, c => /\b(tee|shorts|baggies|jorts|bucket|straw|sandals?|aloha|hawaiian)\b/i.test(`${c.name} ${c.id}`)) },
  'Tide Tables': { pours: true, say: 'Open at high water. And at low', stock: () => [...['doppio', 'cortado', 'lime', 'chai'].map(cup), eat('scone')] },
  'Taken for Granite': { say: 'If it rips, bring it back. It won’t', stock: s => cloth(s, 'Taken for Granite', 8, c => /\b(work|overalls|shortalls|denim|canvas|boots?|dickies|flannel|chore)\b/i.test(`${c.name} ${c.id}`)) },
  'Bowl Over': { say: 'It comes in a bowl. The bowl you can eat', stock: () => [eat('chowder'), eat('lobster'), eat('baguette', 'for the bowl')] },
  'What a Foghorn': { pours: true, say: 'COFFEE?', stock: () => [...['doppio', 'cortado', 'choc', 'chai'].map(cup), eat('scone'), eat('donut')] },
  'Tubes & Tacos': { say: 'Flat or hungry?', stock: () => [eat('fishtaco'), eat('burrito'), cup('lime')] },
  'Hat Trick': { say: 'Three for the price of three', stock: s => cloth(s, 'Hat Trick', 9, c => /\b(hat|cap|bucket|straw|visor|bandana)\b/i.test(`${c.name} ${c.id}`)) },
  'The Long Roots': { pours: true, say: 'It is ten degrees cooler in here', stock: () => [cup('lime'), cup('tonic'), cup('chai'), eat('popcorn')] },
  'Rock Bottom': { pours: true, say: 'Nowhere to go but up', stock: () => [...['doppio', 'cortado', 'choc', 'tonic'].map(cup), eat('scone')] },
  'Chile Reception': { say: 'Red or green?', stock: () => [eat('burrito'), eat('fishtaco'), eat('chowder', 'green chile, really'), cup('lime')] },
  'Sedimental Value': { say: 'Oldest at the bottom of the pile', stock: s => cloth(s, 'Sedimental Value', 9, c => /\b(denim|jeans|flannel|chore|bandana|boots?|cardigan|corduroy|overalls)\b/i.test(`${c.name} ${c.id}`)) },
  'Flight of Tea': { pours: true, say: 'One cup down, two cups up', stock: () => [...['chai', 'lime', 'choc'].map(cup), eat('scone', 'a rice cake, soft')] },
  'Rice to Sea You': { say: 'It was swimming when you were at the top', stock: () => [eat('salmon', 'on rice'), eat('chowder', 'noodles, in soup'), eat('fishtaco', 'fish, fried, in a bun')] },
  'Tread Lightly': { say: 'Socks, shoes, and somewhere to sit', stock: s => cloth(s, 'Tread Lightly', 9, c => /\b(shoes?|sandals?|boots?|socks?|slippers?|clogs?|sneakers?|high-tops?)\b/i.test(`${c.name} ${c.id}`)) },
  'Gorge Yourself': { say: 'Dumplings. Then more dumplings', stock: () => [eat('knodel'), eat('strudel'), eat('cheese'), eat('chowder', 'dumplings, in soup')] },
  'Gap Year': { pours: true, say: 'Where have you been?', stock: () => [...['doppio', 'cortado', 'choc', 'chai'].map(cup), eat('strudel')] },
  'High Strung': { say: 'Mittens on a string, so you come home with two', stock: s => cloth(s, 'High Strung', 8, c => /sweater|beanie|cardigan|knit|mitten|glove|wool|fair-isle|scarf/i.test(`${c.name} ${c.id}`)) },
  'Warm Hands': { say: 'Knitted upstairs, one at a time', stock: s => cloth(s, 'Warm Hands', 8, c => /sweater|beanie|cardigan|knit|mitten|glove|wool|fair-isle|scarf/i.test(`${c.name} ${c.id}`)) },
};
export const BIG_RING = { ...HOLLIS, ...COUNTRY };
const TOWN = { wheelhouse: SHOPS, fourwinds: BIG_RING, bridges: EYELETS, harvard: SQUARE }[MAP_ID] ?? null;     // this island's
export const DOORS = [];       // { sign, x, z (where you stand), b (the building), shop }
export function layMainStreet() {
  DOORS.length = 0;
  for (const b of TOWN ? world.BUILDINGS : []) if (TOWN[b.front?.sign]) { const [x, z] = front(b, 1.2); DOORS.push({ sign: b.front.sign, x, z, b, shop: TOWN[b.front.sign] }); }
  for (const b of TOWN ? world.BUILDINGS : []) if (b.city && TOWN[b.sign]) DOORS.push({ sign: b.sign, x: b.door[0] + b.face[0] * 1.2, z: b.door[1] + b.face[1] * 1.2, b, shop: TOWN[b.sign] });
  return DOORS;
}
export const doorAt = (x, z, r = 3) => DOORS.find(d => Math.hypot(d.x - x, d.z - z) < r) ?? null;
export const isOpen = d => !d.shop.machine || works(d.shop.machine);
