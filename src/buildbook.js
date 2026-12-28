// The build book: kinds of bike worth building, each a rule about the parts on it. The first time
// the bike on the stand fits one, it goes in the book (main.js pays for it). p is what resolve() gives.
// example says one build that fits, as parts to put on the stock bike; check.mjs builds it to make sure.
import { unpack, BAGS, placeOf } from './catalogue.js';
import { madeBy } from './makers.js';

const yearOf = part => part?.year;
const flat = p => ['cranks', 'frontMech', 'rearMech', 'shifters', 'brakes'].map(s => p[s]).filter(q => q && q.id !== 'none');

export const BOOK = [
  { id: 'period', name: "Early '90s period piece", blurb: "A 1989–94 frame, and every dated part on it from 1988 to 1995 (at least six of them).",
    test: p => { const years = Object.values(p).map(yearOf).filter(Boolean); return p.frame.year >= 1989 && p.frame.year <= 1994 && years.length >= 6 && years.every(y => y >= 1988 && y <= 1995); },
    example: { frame: 'bridgestone-mb1-93', saddle: 'wtb-sst', pedals: 'shimano-pd-m737', bars: 'answer-hyperlite', grips: 'oury-black' } },
  { id: 'country', name: 'Country bike', blurb: 'Swept-back bars, a leather saddle, flat pedals and something to carry things on.',
    test: p => p.bars.type === 'sweep' && p.bars.sweep >= 45 && ['Brooks', 'Selle Anatomica', 'Gilles Berthoud'].includes(madeBy(p.saddle)) && !/SPD|clip-in/.test(p.pedals.name) && p.cargo.id !== 'none',
    example: { bars: 'nitto-b353-bosco', saddle: 'brooks-b17', pedals: 'mks-sylvan-touring', cargo: 'wald-137' } },
  { id: 'porteur', name: 'Porteur', blurb: 'A flat front rack for the newspapers, and swept bars to steer it.',
    test: p => p.cargo.type === 'porteur' && p.bars.type === 'sweep' && p.bars.sweep >= 30,
    example: { bars: 'nitto-b352-albatross', cargo: 'velo-orange-porteur' } },
  { id: 'dropbar', name: 'Drop-bar mountain bike', blurb: 'Drops on a mountain bike, the way some did it in 1983.',
    test: p => p.bars.type === 'drop' && p.frame.wheel === '26',
    example: { bars: 'nitto-randonneur' } },
  { id: 'barend', name: 'Bar-end shifters', blurb: 'Shift from the ends of the bars.',
    test: p => p.shifters.type === 'barend',
    example: { bars: 'nitto-randonneur', shifters: 'rivendell-silver2-barend' } },
  { id: 'bullmoose', name: 'Bullmoose', blurb: 'A one-piece bar and stem.',
    test: p => p.bars.type === 'bullmoose',
    example: { bars: 'fairweather-b923-bullmoose' } },
  { id: 'twist', name: 'Twist to shift', blurb: 'Grip shifters.',
    test: p => p.shifters.type === 'grip',
    example: { shifters: 'sram-esp-9-shifters' } },
  { id: 'partsbin', name: 'Parts-bin special', blurb: 'Cranks, derailleurs, shifters and brakes from at least four different makers.',
    test: p => new Set(flat(p).map(q => q.brand)).size >= 4,
    example: { cranks: 'sugino-xd2', rearMech: 'suntour-xc-pro-rd', shifters: 'rivendell-silver2-barend', bars: 'nitto-randonneur', brakes: 'paul-neo-retro' } },
  { id: 'mule', name: 'Pack mule', blurb: 'A rack or bags that carry five or more.',
    test: p => BAGS.some(s => p[s] && placeOf(p[s]) === s && p[s].carry >= 5),
    example: { rack: 'jandd-expedition' } },
  { id: 'armchair', name: 'Armchair', blurb: 'The comfiest saddles (9/10) and bars with 50 mm of rise or more.',
    test: p => p.saddle.comfort >= 9 && (p.bars.rise ?? 0) >= 50,
    example: { saddle: 'brooks-b67', bars: 'nitto-b353-bosco' } },
  { id: 'fixie', name: 'Fixed gear', blurb: 'A fixed cog: no coasting, no derailleur, the legs do the braking.',
    test: p => p.cassette.kind === 'fixed',
    example: { frame: 'surly-steamroller', hubs: 'formula-flip-flop', ...unpack('track-fixed') } },
  { id: 'singlespeed', name: 'Single speed', blurb: 'One ring, one cog that freewheels, and nothing to shift.',
    test: p => p.cranks.rings.length === 1 && p.cassette.cogs.length === 1 && p.cassette.kind !== 'fixed' && p.shifters.id === 'none' && p.frontShifter.id === 'none' && p.frontMech.id === 'none' && (p.rearMech.id === 'none' || p.rearMech.kind === 'tensioner'),
    example: unpack('single-speed') },
];
