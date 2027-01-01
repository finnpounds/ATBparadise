// What makes one kind of bike shop another (Finn, 2026-12-28: "some were more specialty than others, some had more of this, more of that"): what each keeps, how many of it, what it would rather have, at what mark-up,
// and how it talks. Data only: economy.js fills the shelves from it, shopkeep.js the spools and the talk, completes.js the bikes on the floor. The co-op, the town bike shop, the framebuilder and the sheds in the
// woods are as they were, in economy.js. docs/trade.md.
//
// fits(p, slot): what it would ever sell. floor: [slot, how many, what it would rather have]; short of enough of those, the shelf is made up from the rest of what fits. A part added to the catalogue tomorrow is on
// these shelves the day it fits a line here. mark: over what a part costs. bikes: { n, mark, fits(frame) }. boxes: how many whole groupsets; since: none older than that year. spools: as shopkeep.js SPOOLS. clip: clip-in pedals and shoes.
const wide = (p, mm) => Object.values(p.fit ?? {}).some(([, w]) => w >= mm);
const has = (p, ...words) => { const s = `${p.brand} ${p.name} ${p.type ?? ''} ${p.power ?? ''} ${p.style ?? ''} ${p.kind ?? ''}`.toLowerCase(); return words.some(w => s.includes(w)); };
const YOUNG = 2012, OLD = 1997;

import { HURRY } from './maps.js';
import { STOCK } from './hurry/shops.js';
// What a workshop keeps its shelves by: a kind of its own that a story gave it (hurry/shops.js), else the kind it is.
export const keeps = W => W?.stock ?? W?.kind;

export const MORE = {
  // Racks, bags, dynamos, wide tires, sit-up bars. Nothing is old or new here, only sound or not.
  touring: {
    fits: (p, slot) => slot === 'frame' ? p.metal === 'steel' : slot === 'tyres' ? !p.studs : true, condition: roll => 0.9 + roll() * 0.1, mark: 1.25, blurb: 'Racks, bags, dynamo lights, wide tires, and bars you can sit up behind',
    floor: [['cargo', 12], ['frame', 4, p => p.chainstay >= 0.445], ['tyres', 7, p => wide(p, 42) && !(p.knob > 0.5)], ['light', 4, p => p.power === 'dynamo' || has(p, 'dynamo')], ['tail', 2, p => has(p, 'dynamo', 'toplight')], ['bell', 4],
      ['bars', 6, p => p.sweep >= 35 || p.type === 'drop'], ['saddle', 5, p => p.comfort >= 7], ['grips', 4, p => has(p, 'cork', 'ergon', 'tape', 'cloth', 'leather', 'slender')], ['pedals', 3, p => !has(p, 'spd', 'atac')],
      ['hubs', 3, p => !p.boost && (p.holes ?? []).includes(36)], ['rims', 2, p => (p.holes ?? []).includes(36)], ['spokes', 1], ['cranks', 3, p => (p.rings ?? p.teeth ?? []).length > 1], ['shifters', 3, p => has(p, 'thumb', 'bar end', 'barend', 'downtube', 'silver')],
      ['cassette', 2], ['chain', 1], ['rearMech', 2], ['brakes', 7, p => !p.hydraulic], ['levers', 7], ['stem', 3], ['kickstand', 2], ['adapter', 1],
      ['post', 4, p => ['sprung', 'linkage'].includes(p.kind)], ['fenders', 5], ['bottle', 4], ['pump', 3], ['trailer', 3]],
    bikes: { n: 3, mark: 0.95, fits: f => /clem|bridge-club|stargazer|piolet|appaloosa|romanceur|space-horse|omnium|boom-boat|xo1/.test(f.id) }, spools: () => [['jagwire', 4], ['braided', 1], ['yokozuna', 1]], coffee: true,
    hello: ['Where are you going? Good. How slowly?', 'Everything here leaks a little, except the bags.', 'You can carry less. Nobody ever has.', 'Kettle’s on. It’s always on, that’s the business.', 'A dynamo makes light out of going. I still think that’s a trick.'],
    looks: [[b => b.rack === 'none' && b.cargo === 'none', 'No rack? Where do you put the sandwiches?'], [b => b.kickstand === 'none', 'It’ll fall over the first time you stop to look at something. Kickstands are behind me.'], [b => b.light === 'none', 'It gets dark, you know. Every day.']],
  },
  // The newest there is, in boxes.
  race: {
    fits: (p, slot) => slot === 'cargo' || slot === 'kickstand' ? false : p.year >= YOUNG || (p.year == null && ['spokes', 'nipples', 'stem', 'tyres', 'rims', 'grips', 'chain'].includes(slot)), condition: () => 1, mark: 1.6, blurb: 'The newest groupsets there are, and nothing to put a lunch in',
    floor: [['frame', 4], ['tyres', 6, p => p.year >= 2016 || has(p, 'gravel', 'race', 'speed')], ['rims', 3], ['hubs', 4], ['spokes', 2], ['cranks', 5], ['cassette', 5], ['chain', 3], ['rearMech', 5], ['frontMech', 1], ['shifters', 5], ['frontShifter', 1], ['brakes', 9, p => p.hydraulic], ['levers', 8, p => p.hose], ['rotors', 3],
      ['bars', 3], ['stem', 3], ['headset', 2], ['grips', 2], ['saddle', 2], ['pedals', 3], ['collar', 1], ['post', 3, p => p.kind === 'dropper'], ['bottle', 1]],
    bikes: { n: 3, mark: 1.1, fits: f => /space-horse|steamroller|krampus|log-lady|chunk/.test(f.id) }, boxes: 5, spools: () => [['gore', 2], ['nokon', 2], ['jagwire', 3]], clip: true,
    hello: ['This came out on Tuesday. The old one is dead to me.', 'I can save you nine grams. It will cost you.', 'Don’t touch that. All right, touch it.', 'Yes, it clicks. It’s meant to click like that.'],
    looks: [[b => ['cargo', 'rack'].some(s => /basket|137|139|obento/.test(b[s])), 'Is that a basket. On purpose?'], [b => b.kickstand !== 'none', 'I’m going to look at the ceiling while you take that kickstand off.'], [b => b.bell !== 'none', 'A bell. For whom?']],
  },
  // One small room, everything in it older than the door. Some of it is not for sale until he has seen you a few times.
  collector: {
    fits: p => p.year < OLD || has(p, 'drillium', 'drilled'), condition: roll => 0.72 + roll() * 0.26, mark: 1.9, blurb: 'Old things in the boxes they came in. Some of them are not for sale to just anybody',
    floor: [['frame', 5], ['rearMech', 5], ['frontMech', 3], ['cranks', 5], ['brakes', 8], ['levers', 8], ['shifters', 4], ['hubs', 4], ['pedals', 3], ['stem', 2], ['bars', 3], ['saddle', 3], ['tyres', 5], ['light', 1], ['tail', 1], ['bell', 1], ['headset', 1], ['post', 2], ['fenders', 1], ['bottle', 2], ['pump', 2]],
    bikes: { n: 2, mark: 1.2, fits: f => f.year < OLD }, spools: () => [['ends', 1], ['braided', 1]], shy: 0.4,
    hello: ['Mind the box. And that box.', 'New old stock. It’s been waiting for someone since 1988. Not necessarily you.', 'I don’t sell things. I agree to stop having them.', 'They only made them that year. Then somebody sued.'],
    looks: [[b => /drilled/.test(Object.values(b).join()), 'Somebody drilled those by hand. Lovely. Terrible idea.']],
  },
  // Small bright things and the names that made something together.
  colours: {
    fits: (p, slot) => p.by === 'redferrule' || p.color != null && !['frame', 'drivetrain'].includes(slot) || ['grips', 'bell', 'cargo', 'tyres'].includes(slot), condition: () => 1, mark: 1.45, blurb: 'Colors and team-ups nobody else has, a wall of forks, four hundred kinds of small thing, and a coffee machine',
    floor: [['cargo', 8, p => p.by === 'redferrule'], ['bars', 9, p => p.by === 'redferrule'], ['grips', 7], ['bell', 6], ['pedals', 5, p => p.by === 'redferrule'], ['saddle', 4, p => p.by === 'redferrule'], ['brakes', 3, p => p.by === 'redferrule'], ['levers', 3, p => p.by === 'redferrule'], ['hubs', 3, p => p.by === 'redferrule'],
      ['headset', 4], ['stem', 4], ['collar', 4], ['skewers', 3], ['ferrules', 3], ['nipples', 3], ['ringBolts', 3], ['crankCaps', 2], ['tyres', 5, p => p.wall && p.wall !== 'black'], ['kickstand', 2], ['post', 5], ['fenders', 3], ['bottle', 4], ['pump', 2]],
    bikes: { n: 2, mark: 1.15, fits: f => f.metal === 'steel' && f.year >= 2015 }, spools: () => [['jagwire', 8], ['simworks', 4], ['nokon', 2], ['braided', 1]], coffee: true,
    hello: ['The matcha ones are back. They’ll be gone by lunch.', 'You came for one thing. Everybody comes for one thing.', 'We asked them for a different red. It took two years. Look at it.', 'Change the fork and it’s a different bike. Cheaper than a different bike.'], looks: [],
  },
  // The town shops that go deep on one thing (Finn, 2026-12-28: "places like wheel shops with lots of different rims, tires, etc.."). No whole bikes: you came for one thing.
  wheels: {
    fits: (p, slot) => ['rims', 'tyres', 'hubs', 'spokes', 'nipples', 'skewers', 'rotors'].includes(slot), condition: () => 1, mark: 1.3, blurb: 'Rims, tires and hubs, more than you knew there were, and spokes in every length',
    floor: [['rims', 30, p => p.deep || p.finish], ['tyres', 16], ['hubs', 24], ['spokes', 4], ['nipples', 4], ['skewers', 4], ['rotors', 3]],
    hello: ['Listen. Now this one. Hear it? Same note. That’s round.', 'Thirty-two holes. Everybody has an opinion about the other four.', 'Bring me a potato chip, I’ll give you back a wheel. Mostly.', 'The big one on the roof is true to a millimeter. I went up and checked.'],
    looks: [],
  },
  points: {
    fits: (p, slot) => ['bars', 'stem', 'adapter', 'grips', 'saddle', 'pedals', 'post', 'headset'].includes(slot), condition: () => 1, mark: 1.3, blurb: 'Everything your hands, feet and seat touch: bars, grips, saddles, pedals',
    floor: [['bars', 18], ['saddle', 28], ['grips', 13], ['pedals', 26], ['stem', 8], ['post', 7], ['adapter', 1], ['headset', 2]], clip: true,
    hello: ['You touch a bike in five places. The rest is scenery.', 'Sit. No, really sit. Now lean. There, see?', 'If your hands hurt it’s your saddle. If your saddle hurts it’s your hands.', 'Take it round the block. Take it round two.'],
    looks: [[b => b.bars && /drop|noodle/.test(b.bars), 'Drops! Do you use the drops? Nobody uses the drops.']],
  },
  clicks: {
    fits: (p, slot) => ['cranks', 'rings', 'cassette', 'chain', 'rearMech', 'frontMech', 'shifters', 'frontShifter', 'ringBolts', 'crankCaps', 'drivetrain'].includes(slot), condition: () => 1, mark: 1.3, blurb: 'Derailleurs, shifters, cogs and cranks, and whole groupsets in their boxes',
    floor: [['rearMech', 28], ['cranks', 11], ['cassette', 11], ['shifters', 26], ['rings', 9], ['frontMech', 10], ['frontShifter', 4], ['chain', 8], ['ringBolts', 3], ['crankCaps', 2]], boxes: 10, since: 0,
    hello: ['Shh. Click it again. Oh, that’s a good one.', 'It isn’t broken. It’s a quarter turn from perfect.', 'Friction people, that wall. Clicking people, this wall. Please don’t start.', 'My record is eleven in one breath.'],
    looks: [],
  },
  tires: {
    fits: (p, slot) => ['tyres', 'pump'].includes(slot), condition: () => 1, mark: 1.25, blurb: 'Every tire that fits anything, from as thin as your thumb to as fat as your leg',
    floor: [['tyres', 54], ['pump', 5]],
    hello: ['Fat on the left, skinny on the right, arguments in the middle.', 'Less air. Whatever you’ve got in there, less.', 'It’s a tire. It’s also a mood.', 'Press it with your thumb. That’s the whole science.'], looks: [],
  },
  // A maker's own shed: only what is made in it (making.js has the rest).
  maker: { fits: () => false, condition: () => 1, mark: 0.95, blurb: 'Made here, sold here', floor: [], hello: ['Mind the belts.'], looks: [] },
  ...(HURRY ? STOCK : {}),
};
// The first thing about the bike you came on that this kind of shop can't leave alone, every other delivery; else null.
export const remark = (kind, build, n) => n % 2 ? null : MORE[kind]?.looks.find(([is]) => is(build))?.[1] ?? null;
