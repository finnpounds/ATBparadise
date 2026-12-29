// What turns up when, in a story game (Finn, 2026-12-22: "think about different shops selling different stuff too, loot progression
// through the game is key"; "bike progression sounds good too"). Every part has a tier: gray (a sound part, worn), white (sound and
// everyday), blue (the good stuff), violet (handmade, or long gone) and made (yours). A tier is about how hard a thing is to find:
// it never changes how it rides. Outside a story game nothing here does anything: `cut` hands back the list it was given,
// `dress` leaves the stashes alone, and every shop has everything (Finn: "everything is everywhere").
//
// What a story game sees grows by where you are and how far the story is (`cap`). The common items the two town shops always keep,
// and whatever they get in for the bike in your stand (partsrun.js), are never cut, so any bike you have started can be finished.
//
// PRIZES is what a repair or a side quest gives besides its caps, by its id in the chapter's file. No rendering.
import { PARTS, title, frontOf } from './catalogue.js';
import { kept } from './resting.js';
import { STASHES, WORKSHOPS, GRAILS } from './world.js';
import { MAP_ID } from './maps.js';
import { gain } from './spares.js';
import { madeBy } from './makers.js';
import { handOver, hasTrade } from './workorder.js';

export const story = s => !!(s.work?.on || s.chapter >= 2) && !s.free && !s.roam;   // roam: Explore as it opens now, nothing locked and nothing broken (repairs.js openUp)

export const TIERS = ['Gray', 'White', 'Blue', 'Violet', 'Made'];
const [GRAY, WHITE, BLUE, VIOLET, MADE] = [0, 1, 2, 3, 4];
export const TIER_COLOUR = ['#a9adb3', '#f1f1ec', '#5fb4ff', '#cf86ff', '#ffc24a'];
const SOUND = 0.6;                                         // a white part under this much life left is gray

// Makers whose things are blue, or violet, whatever they are; then parts of other makers', by id. The rest is white.
const FINE = ['Chris King', 'Phil Wood', 'White Industries', 'Paul Component', 'Paul Component Engineering', 'Hope', 'Onyx', 'Industry Nine', 'DT Swiss', 'Ringlé',
  'SimWorks', 'Rene Herse', 'Thomson', 'Middleburn', 'Magura', 'Hayes', 'Growtac', 'Gilles Berthoud', 'Selle Anatomica', 'Ultradynamico', 'Crust', 'Rivendell',
  'Rivendell × Nitto', 'Jones', 'Sklar', 'Fairweather', 'Passchier', 'Tumbleweed', 'Black Mountain Cycles', 'Stridsland', 'Rune', 'Hudski', 'Omnium', 'Crumbworks',
  'Klein', 'Garbaruk', 'Stooge', 'Spurcycle', 'Pass & Stow', 'Swift Industries', 'Carradice', 'Sinewave', 'Nokon', 'Yoshimura', 'Syncros', 'H Plus Son'];
const RARE = ['Cook Bros. Racing', 'Kooka', 'Grafton', 'Appleman', 'Ingrid', 'T.A.', 'Campagnolo', 'Huret', 'Madrone', 'Mafac', 'Lupine', 'Cinelli', 'Rino'];
const BLUES = /^(shimano-(xtr-|xt-m8100|xt-m8000|xt-m8120|xt-m8025|deore-m6100-10-51|grx-rx810|dura-ace)|sram-(gx|code|level|maven)|trp-(trail|hy-rd)|race-face-turbine|suntour-xc-pro|bridgestone-mb1|gt-zaskar|kona-explosif|ritchey-(outback|commando)|rocky-mountain|breezer-|nitto-(m18|campee)|all-city-log-lady|velo-orange-(piolet|neutrino)|surly-ogre|cane-creek-110)/;
const VIOLETS = /^(cane-creek-eewings|rene-herse-cranks|phil-wood-(touring|disc)|paul-powerglide|merlin-|klein-adroit)/;
export function baseTier(slot, p) {
  if (p.custom) return MADE;
  const id = p.base ?? p.id;
  if (p.bling || slot === 'frame' && GRAILS.includes(id) || RARE.includes(madeBy(p)) || VIOLETS.test(id)) return VIOLET;
  return FINE.includes(madeBy(p)) || BLUES.test(id) ? BLUE : WHITE;
}
// The tier of a part as it is: { slot, id } and how much life it has left.
export function tierOf(slot, id, condition = 1) {
  const p = PARTS[slot]?.find(q => q.id === id), t = p ? baseTier(slot, p) : WHITE;
  return t === WHITE && condition < SOUND ? GRAY : t;
}

// The best that turns up here now. Little Ringham never has better than white. Wrenchberg has blue once two of its lifts run, and so has
// anywhere else you go before its story is over; after that the whole archipelago is open.
const LIFTS = ['gondola', 'meadow', 'north', 'lantern', 'maple', 'sides', 'summit'], ENOUGH = 2;   // orders of thetech.js that set a lift going
export const cap = s => !story(s) ? MADE : MAP_ID === 'tutorial' || !(s.chapter >= 2) ? WHITE
  : MAP_ID === 'wheelhouse' ? (s.chapter >= 3 || s.loot?.blue ? BLUE : WHITE) : s.chapter >= 3 ? MADE : s.loot?.blue ? BLUE : WHITE;

// Frames with one dealer: loose or as a whole bike, that maker's are sold nowhere else in a story game.
const DEALERS = { 'Wrenchberg Cycles': { brand: 'Rivendell', open: s => s.chapter >= 3 || !!s.work?.done.includes('gondola'), shut: 'The Thistledown frames are in a crate at the far side of the lake. They come over when the Lake Gondola does.' },
  'Redrock Trading Post': { brand: 'Crust', open: s => cap(s) >= BLUE, shut: 'Burnt Toast frames, when the truck next gets through.' } };
const ONE_DEALER = Object.values(DEALERS).map(d => d.brand);
export const dealer = (s, shop) => story(s) ? DEALERS[WORKSHOPS[shop]?.name] ?? null : null;
const sold = (s, shop, p) => !ONE_DEALER.includes(madeBy(p)) || dealer(s, shop)?.brand === madeBy(p) && dealer(s, shop).open(s);

// Some of the Big Ring's sheds keep to one country's things in a story game: what they lay out, what of it is theirs, and what they say.
const JAPAN = ['Nitto', 'MKS', 'Panaracer', 'SimWorks', 'Sugino', 'SunTour', 'Tange', 'Crane', 'Dia-Compe', 'IRC', 'Fairweather', 'Tioga', 'Araya', 'Miyata', 'Bridgestone', 'Izumi', 'Yokozuna'];
const LEAN = {
  'Momiji Corners Store': { tabs: [['bars', 'stem'], ['tyres', 'rims'], ['pedals'], ['cargo'], ['cranks', 'headset', 'bell']], fits: p => JAPAN.includes(madeBy(p)), blurb: 'Japanese parts: Tsuru, Fumi, Kuma, Red Ferrule' },
  'Kasumi Tea House': { tabs: [['bars', 'stem'], ['pedals'], ['tyres']], fits: p => JAPAN.includes(madeBy(p)), blurb: 'Japanese parts, put by for years' },
  'Alm Bike Station': { tabs: [['tyres'], ['brakes', 'rotors', 'levers'], ['cassette', 'rearMech', 'cranks'], ['pedals']], fits: p => (p.year ?? 0) >= 2005 && p.type !== 'drop', blurb: 'what you need to get up a mountain, and to stop coming down' },
  'Redrock Trading Post': { tabs: [['tyres'], ['rims'], ['pedals', 'brakes']], fits: (p, slot) => slot === 'tyres' ? Object.values(p.fit).some(f => f[1] >= 54) : slot !== 'rims' || p.inner >= 25, blurb: 'Burnt Toast frames, big tyres and wide rims' },
};
export const lean = (s, shop) => story(s) ? LEAN[WORKSHOPS[shop].name] ?? null : null;

// A shop's candidates for a slot, less what is not about yet. In a story game the first island sells no loose frames: whole bikes only.
export function cut(s, shop, slot, list) {
  if (!story(s)) return list;
  if (slot === 'frame' && MAP_ID === 'tutorial') return [];
  const most = cap(s);
  return list.filter(p => p.id === 'none' || baseTier(slot, p) <= most && (slot !== 'frame' || !ONE_DEALER.includes(madeBy(p))));
}
export const cutBoxes = (s, list) => { const most = cap(s); return story(s) ? list.filter(g => Object.entries(g.parts).every(([slot, id]) => tierOf(slot, id) <= most)) : list; };
export const cutBikes = (s, shop, list, frameOf) => { const most = cap(s); return story(s) ? list.filter(c => { const p = frameOf(c); return baseTier('frame', p) <= most && sold(s, shop, p); }) : list; };

// ---- What lies about: the same places, other things in them ----
// Like for like: another part of the slot that isn't over `most` (nor under `least`), always the same for the same number.
const LEAVE = ['light', 'headlamp'];
const spareFor = (slot, most, least, n) => { const l = PARTS[slot].filter(p => p.id !== 'none' && !p.base && !p.custom && !p.winter && !p.late && kept(p) && baseTier(slot, p) <= most && baseTier(slot, p) >= least && !(slot === 'frame' && ONE_DEALER.includes(madeBy(p)))); return l.length ? l[(n * 7 + 3) % l.length].id : null; };
const isPart = q => q.slot && q.id && !q.bling && !q.gear && !q.cloth && !q.kits && !q.supply && !LEAVE.includes(q.slot);
const wear = (c, least, most) => Math.round((least + ((c ?? 0.6) - 0.3) / 0.7 * (most - least)) * 100) / 100;
const worn = c => Math.max(0.25, Math.min(0.55, wear(c, 0.3, 0.55)));
const NEAR = 600;                                          // metres from Wrenchberg's co-op that count as town

// The first island's stashes are gray, one in three white. Wrenchberg's are white by the town and blue farther out, with one violet, a frame
// from its own woods, in the last of them by the lighthouse. Called once, after the story has begun and before any stash is drawn.
export function dress(s, stashes = STASHES) {
  if (!story(s) || !['tutorial', 'wheelhouse'].includes(MAP_ID)) return;
  const first = MAP_ID === 'tutorial', town = WORKSHOPS[0], light = WORKSHOPS.find(w => w.name === 'Lighthouse Shack');
  const parts = stashes.map((q, i) => [q, i]).filter(([q]) => isPart(q)), grail = parts.find(([q]) => q.slot === 'frame' && GRAILS.includes(q.id))?.[0].id ?? GRAILS[0];
  for (const [q, i] of parts) {
    const far = !first && Math.hypot(q.x - town.x, q.z - town.z) > NEAR, most = far ? BLUE : WHITE, t = tierOf(q.slot, q.id);
    if (t > most || far && t < BLUE && i % 2) q.id = spareFor(q.slot, most, far ? BLUE : WHITE, i) ?? (t > most ? spareFor(q.slot, most, WHITE, i) : null) ?? q.id;
    q.condition = first && i % 3 ? worn(q.condition) : Math.max(q.condition ?? 1, first ? 0.65 : 0.7);
    delete q.grail;
  }
  if (light) { const [q] = parts.reduce((a, b) => Math.hypot(a[0].x - light.x, a[0].z - light.z) <= Math.hypot(b[0].x - light.x, b[0].z - light.z) ? a : b); Object.assign(q, { slot: 'frame', id: grail, condition: 0.9, grail: true }); }
}
// A fresh drop (drops.js), by the same rule. It goes by the island alone, not by how far you are, so a thing lying there doesn't change.
export function dressDrop(s, d) {
  if (!story(s) || !isPart(d) || !['tutorial', 'wheelhouse'].includes(MAP_ID)) return d;
  const most = MAP_ID === 'tutorial' ? WHITE : BLUE, n = d.k * 31 + d.g;
  const { grail, ...q } = d;
  if (tierOf(q.slot, q.id) > most) q.id = spareFor(q.slot, most, WHITE, n) ?? q.id;
  if (MAP_ID === 'tutorial') q.condition = worn(q.condition);
  return q;
}

// ---- What a job gives ----
// By chapter, then by the id of the order or of what somebody asks: [slot, part, how much life it has left]. The first chapter's are sound
// used things; the second's get better as it goes on; the third's are the good stuff, and some of it violet.
export const PRIZES = {
  1: { shed: ['levers', 'dia-compe-ss5', 0.8], stand: ['brakes', 'dia-compe-986', 0.8], lamps: ['tail', 'cateye-tl-ld100', 0.9], signs: ['tyres', 'panaracer-dart', 0.8], bridge: ['bars', 'nitto-b352-albatross', 0.75], lift: ['saddle', 'brooks-b67', 0.8], phone: ['bell', 'crane-suzu-riten', 1], bascule: ['stembag', 'revelate-feedbag', 1],
    squeak: ['chain', 'shimano-hg-chain', 0.95], page: ['grips', 'cork', 0.9], lap: ['tyres', 'specialized-ground-control', 0.7], tin: ['cargo', 'wald-137', 0.7], sitdown: ['kickstand', 'greenfield-sk2', 0.9], call: ['stem', 'nitto-dirt-drop', 0.8], luggage: ['seatbag', 'topeak-aero-wedge', 1],
    badge: ['rearMech', 'shimano-xt-m735-rd', 0.9] },
  2: { gondola: ['shifters', 'shimano-xt-m735-shifters', 0.9], spring: ['tyres', 'panaracer-fire-xc', 1], mill: ['stem', 'nitto-technomic', 1], meadow: ['cassette', 'shimano-hg-7-11-28', 1], canal: ['saddle', 'brooks-b17', 1], farm: ['bars', 'velo-orange-klunker', 1],
    north: ['cranks', 'white-industries-vbc-46-30', 0.9], metro: ['headset', 'chris-king-gripnut', 0.95], swing: ['pedals', 'mks-lambda', 1], lantern: ['levers', 'paul-canti-lever', 1], maple: ['brakes', 'paul-neo-retro', 1], sides: ['saddle', 'gilles-berthoud-aspin', 0.95], summit: ['cargo', 'nitto-m18', 1],
    picnic: ['cargo', 'wald-139', 0.9], kegrun: ['collar', 'salsa-flip-lock', 1], bread: ['grips', 'brooks-slender', 1], peachale: ['bell', 'crane-karen', 1], oldpost: ['stem', 'salsa-moto', 0.9], pedals: ['pedals', 'mks-gr9', 0.9], tubes: ['skewers', 'paul-qr-skewers', 1], harvest: ['tyres', 'ultradynamico-rose', 0.9],
    noodles: ['bars', 'nitto-b353-bosco', 1], secondopinion: ['brakes', 'paul-motolite', 0.9], lanternride: ['tail', 'busch-muller-toplight', 1], hillleague: ['tyres', 'ultradynamico-mars', 1], digday: ['rims', 'velocity-cliffhanger', 1], kettle: ['cargo', 'pass-and-stow', 0.95], nightcrossing: ['bell', 'spurcycle-bell', 1] },
  3: { rack: ['cassette', 'white-industries-eno-freewheel-18', 1], middle: ['collar', 'paul-qr-seat-collar', 1], lake: ['headset', 'cane-creek-110', 1], rope: ['bars', 'simworks-fun-3', 1], tunnel: ['light', 'sinewave-beacon-2', 1], tea: ['cargo', 'simworks-obento', 1],
    mesa: ['rearMech', 'huret-duopar-rd', 0.85], trestle: ['cranks', 'kooka-cranks', 0.9], pump: ['tyres', 'rene-herse-fleecer-ridge', 1], light: ['hubs', 'phil-wood-touring-135', 0.95], bay: ['cargo', 'carradice-camper', 1], ferry: ['pedals', 'simworks-tiny-bubbly', 1],
    board: ['shifters', 'rivendell-silver2-thumb', 1], gnome: ['stem', 'cinelli-1a-drilled', 0.95], clock: ['cranks', 'rene-herse-cranks', 1],
    champ: ['stem', 'syncros-cattle-prod', 0.9], balcony: ['saddle', 'selle-anatomica-x1', 1], coldwater: ['bars', 'crust-towel-rack', 1], foxtrade: ['pedals', 'yoshimura-chilao', 1], lowtide: ['tyres', 'rene-herse-babyshoe-pass', 1], firstflush: ['frontMech', 'campagnolo-record-4-hole-fd', 0.9],
    stunt: ['brakes', 'mafac-cantilever', 0.85], arches: ['rearMech', 'paul-powerglide-rd', 0.85], opener: ['bars', 'jones-loop-h-bar', 1], fogday: ['cargo', 'swift-zeitgeist', 1], pilot: ['skewers', 'ringle-twister', 0.9], limes: ['stem', 'paul-boxcar', 1],
    rush: ['cranks', 'cook-bros-e-cranks', 0.85], righthalf: ['rims', 'h-plus-son-archetype', 1], ontime: ['headset', 'chris-king-nothreadset', 0.95] },
  4: { wheel: ['cranks', 'middleburn-rs7', 1], stove: ['seatbag', 'ortlieb-saddle-bag-two', 1], stone: ['saddle', 'brooks-swift', 1], bus: ['headlamp', 'exposure-joystick', 1],
    draff: ['grips', 'velo-orange-cloth-green', 1], bothynight: ['hubs', 'hope-pro-2-evo', 1], twelve: ['collar', 'hope-seat-clamp', 1], caber: ['bars', 'velo-orange-granola', 1],
    walk: ['bell', 'crane-e-ne', 1], roof: ['cargo', 'velo-orange-porteur', 1], reel: ['light', 'soubitez-dynamo', 1], line: ['saddle', 'brooks-c17', 1],
    slowrace: ['tyres', 'rene-herse-snoqualmie-pass', 1], echo: ['pedals', 'mks-allways', 1], whodunit: ['tail', 'soubitez-tail', 1], doubleblank: ['stem', 'nitto-technomic-26', 1],
    cork: ['stem', 'cinelli-1a-drilled', 1], red: ['levers', 'campagnolo-super-record-levers', 1], eight: ['saddle', 'selle-san-marco-regal', 1], lunch: ['frontMech', 'campagnolo-record-4-hole-fd', 1],
    thirteen: ['bell', 'spurcycle-bell', 1], medal: ['cranks', 'campagnolo-super-record-drilled-cranks', 1], guests: ['tyres', 'vittoria-terreno-dry', 1], coffee: ['rearMech', 'campagnolo-super-record-drilled-rd', 1],
    radio: ['light', 'lupine-betty-r', 1], first: ['bars', 'rivendell-billie', 1], horn: ['bell', 'knog-oi', 1], vote: ['saddle', 'brooks-team-pro', 1],
    fourclock: ['cargo', 'sackville-saddlesack', 1], badge: ['brakes', 'paul-klamper', 1], reply: ['headset', 'velo-orange-grand-cru-threaded', 1], law: ['pedals', 'dmr-v8', 1],
    wren: ['bell', 'crane-suzu-riten', 1] },
  // The outer islands (keys.js), a line an island: its four repairs and what the four people ask.
  5: {
    jukebox: ['light', 'sinewave-beacon-2-gold', 1], grip: ['stem', 'syncros-hammerhead', 1], cinder: ['hubs', 'hope-pro-4-orange', 1], bells: ['headset', 'chris-king-nothreadset-matte-turquoise', 1],
    bside: ['bars', 'fairweather-b923-bullmoose', 1], pocketstone: ['skewers', 'ringle-twister-gold', 1], underground: ['tyres', 'ultradynamico-cava-race', 1], inthewhite: ['pedals', 'yoshimura-chilao-ice', 1],
    moo: ['bars', 'sklar-pbj', 1], gust: ['brakes', 'suntour-xc-pro-canti', 1], curds: ['cranks', 'rivendell-silver1-double', 1], bishop: ['rearMech', 'paul-melvin', 1],
    porridge: ['tyres', 'rene-herse-barlow-pass', 1], hats: ['cargo', 'tumbleweed-t-rack-silver', 1], hummer: ['hubs', 'phil-wood-track-green', 1], sermon: ['levers', 'paul-love-lever-black', 1],
    gauge: ['tyres', 'surly-bud', 1], thaw: ['rims', 'surly-rabbit-hole', 1], tubby: ['bars', 'tumbleweed-persuader', 1], drip: ['hubs', 'salsa-mukluk-177', 1],
    shoes: ['pedals', 'crank-brothers-mallet-e', 1], mango: ['saddle', 'brooks-c15', 1], overdue: ['cargo', 'nitto-campee-32f', 1], cadence: ['bell', 'crane-suzu-riten-gold', 1],
    loom: ['saddle', 'brooks-flyer', 1], sap: ['tyres', 'vee-bulldozer', 1], robot: ['bars', 'jones-h-bar', 1], lodgers: ['rack', 'tumbleweed-t-rack', 1],
    blanket: ['grips', 'newbaums-yellow', 1], oneup: ['pedals', 'race-face-chester', 1], countdown: ['bell', 'mirrycle-incredibell', 1], census: ['headlamp', 'petzl-tikka', 1],
    // Paradise Valley (paradisekey.js)
    freezer: ['hubs', 'white-industries-mi5', 1], neon: ['bars', 'crust-rons-ortho', 1], scope: ['cranks', 'ta-cyclotouriste-cranks', 1], frogs: ['tyres', 'rene-herse-rat-trap-pass', 1],
    cone: ['skewers', 'hope-qr-skewers', 1], cardhome: ['brakes', 'paul-touring-canti', 1], dishes: ['stem', 'thomson-elite-x4', 1], hush: ['cargo', 'swift-sidekick', 1],
    // Fells Island (fellskey.js)
    bees: ['levers', 'paul-love-lever', 1], cairn: ['cranks', 'white-industries-mr30', 1], maps: ['tyres', 'ultradynamico-cava', 1], mooring: ['bars', 'crust-jungle-runner', 1],
    honeyloaf: ['rearMech', 'paul-melvin', 1], sitdown: ['hubs', 'onyx-vesper', 1], teashop: ['cargo', 'tumbleweed-t-rack', 1], whereami: ['headset', 'chris-king-gripnut-1', 1],
  },
};
// A tool of the trade that comes with one, on top (the others are handed over in thetech.js): the bike shop's thanks for the pedals.
const TOOL = { 2: { pedals: 'truing' } };
// What a tool opens at your own bench (Finn, 2026-12-22: "you have to get the tools to unlock the thing"), in a story game: wheels want
// the truing stand, a frame the grinder and the welder, bars the bender. A framebuilder cuts your tubes with your grinder. Otherwise all but
// the frames and bars at home, which only a story has, are as they always were.
export const can = (s, what) => {
  const told = story(s), has = id => hasTrade(s, id);
  return { wheels: !told || has('truing'), draw: !told || has('grinder'), frames: told && has('grinder') && has('welder'), bars: told && has('bender') }[what];
};
const CHAPTER_OF = { tutorial: 1, wheelhouse: 2, fourwinds: 3, highland: 4, bridges: 4, strade: 4, redwood: 4, volcano: 5, driftless: 5, fattire: 5, ridgegap: 5, paradise: 5, fellsisland: 5 };
// A job is done: hands over what it gives, and says so ('find', as story.js's events). Also notes the second lift, when blue begins.
export function prize(s, id, ev) {
  if (!story(s)) return;
  const [slot, part, c] = PRIZES[CHAPTER_OF[MAP_ID]]?.[id] ?? [];
  if (slot) {
    gain(s, slot, part, c);
    if (slot === 'shifters') gain(s, 'frontShifter', frontOf(part), c);   // they come as a pair
    ev.push({ kind: 'find', name: title(PARTS[slot].find(p => p.id === part)), note: `${TIERS[tierOf(slot, part, c)]} · ${Math.round(c * 100)}% · for the trouble you went to` });
  }
  const tool = TOOL[CHAPTER_OF[MAP_ID]]?.[id];
  if (tool && !hasTrade(s, tool)) handOver(s, tool, ev);
  if (MAP_ID === 'wheelhouse' && LIFTS.includes(id) && !s.loot?.blue && LIFTS.filter(q => s.work?.done.includes(q)).length >= ENOUGH) {
    s.loot = { ...s.loot, blue: true };
    ev.push({ kind: 'say', who: 'Wendell', goal: 'Two lifts running', text: 'The freight goes over the hill again. The shops have had good parts sat in a siding all year. Have a look in the window.' });
  }
}
