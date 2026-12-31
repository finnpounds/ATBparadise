// Complete bikes for sale (Finn, 2026-12-21: "there should probably also be stores that sell like complete bikes too. Some
// like full builds"). Each is a whole build of real parts, put together by the shop, priced under what its parts cost
// loose. Nothing here draws; the Shop tab (workshop.js) shows them and check.mjs puts every one together and buys some.
// A new bike is a line in COMPLETES: its parts go on the stock bike, every one of them must go on, and gearing() must
// have nothing to say about it (check.mjs). full: a full build, the good stuff all over; the framebuilder sells only those.
// Which shop can have it follows from its parts: the co-op and the bike shop by their own rule (economy.js KINDS), the
// sheds that sell frames by the frame's year and their bent.
import { PARTS, STOCK, WIDE, normalise, unpack } from './catalogue.js';
import { WORKSHOPS } from './world.js';
import { MORE, keeps } from './shopkinds.js';
import { WIDE_SHOPS, KINDS, BENTS, bentOf, dice, restock, price } from './economy.js';
import { REAL, SHARED, strip, lightsOff, bikeName } from './garage.js';
import { gain } from './spares.js';
import { note } from './provenance.js';
import { cutBikes } from './loot.js';
import { rebadge } from './brands.js';
import { WORLD_FRAMES } from './worldframes.js';

const WIDE_BLURB = {
  'Beach 29+': 'Three-inch Knards on big wheels. Rolls the flats all day.',
  'Dune 27.5+': 'Plus tyres and loop bars, with a bag in the frame.',
  'Winter Snowplow': 'Nates and a big front rack. The old hand on the glacier.',
  'Loop bar 29+': 'Long, steady and comfortable, whatever is underneath.',
  'Glacier Long Johns': 'Light and quick for a fat bike, on Dillingers.',
  'Popsicle Van': 'The fattest tyres that fit. Floats on anything.',
};
// What three of them were called when their ids were made: an id stays, so what a shop sold you stays sold.
const WIDE_WAS = { 'Winter Snowplow': 'snow-pugsley', 'Glacier Long Johns': 'glacier-mukluk', 'Popsicle Van': 'ice-cream-truck' };
export const COMPLETES = [
  // Used, before 2000.
  { id: 'rockhopper', name: 'Weekday Rockhopper', blurb: 'The one everybody had, with the parts it came with.',
    parts: { frame: 'specialized-rockhopper-91', tyres: 'specialized-ground-control', drivetrain: 'shimano-deore-lx-m550', saddle: 'wtb-sst' } },
  { id: 'stumpy', name: 'Suntour Stumpjumper', cold: 130, blurb: 'XC Pro all over: MicroDrive, grease ports, and the frame cold-set to suit the hub.',
    parts: { frame: 'specialized-stumpjumper-92', tyres: 'ritchey-megabite', drivetrain: 'suntour-xc-pro', hubs: 'suntour-xc-pro-hub', cassette: 'suntour-microdrive-7-11-28', brakes: 'suntour-xc-pro-canti', levers: 'suntour-xc-pro-levers', stem: 'answer-atac' } },
  { id: 'klunker', name: 'Mt. Hood klunker', blurb: 'Fat Franks, a six-speed freewheel and a sprung saddle.',
    parts: { frame: 'ross-mt-hood-85', tyres: 'schwalbe-fat-frank', bars: 'velo-orange-klunker', grips: 'odi-mushroom-red', hubs: 'shimano-deore-freewheel-hub', drivetrain: 'suntour-xc-comp', cassette: 'suntour-winner-pro-6', shifters: 'suntour-power-ratchet', brakes: 'mafac-cantilever', levers: 'dia-compe-ss5', saddle: 'brooks-b67', pedals: 'mks-gr9', rims: 'sun-rhyno-lite', spokes: 'zinc-plated', stem: 'tioga-t-bone', headset: 'tange-levin' } },
  { id: 'antelope', name: 'Antelope errand bike', blurb: 'Swept bars, a Wald basket and Big Apples. Fetches groceries.',
    parts: { frame: 'trek-830-antelope-93', tyres: 'schwalbe-big-apple', bars: 'nitto-b352-albatross', drivetrain: 'shimano-stx-rc-m370', cargo: 'wald-137', saddle: 'brooks-b17-black', pedals: 'mks-sylvan-touring', fenders: 'goodenough-fenders', kickstand: 'greenfield-sk2', stem: 'kalloy-quill', grips: 'cork' } },
  { id: 'xo1', name: 'XO-1 all-rounder', blurb: 'Skinny 26s and Losco bars: quick about town, happy on gravel.',
    parts: { frame: 'bridgestone-xo1-92', tyres: 'panaracer-pasela', bars: 'nitto-losco', drivetrain: 'shimano-xt-m735', stem: 'nitto-technomic', headset: 'stronglight-a9', saddle: 'brooks-swift', pedals: 'mks-lambda', grips: 'cork' } },
  { id: 'pinemtn', name: 'Pine Mountain DX', blurb: 'Deore DX, Smoke and Dart. A trail bike from when that was all there was.',
    parts: { frame: 'marin-pine-mountain-90', tyres: 'panaracer-dart', drivetrain: 'shimano-deore-dx-m650', stem: 'salsa-moto', headset: 'shimano-xt-hp-m730', saddle: 'selle-italia-turbo' } },
  { id: 'zaskar', name: 'Zaskar with V-brakes', blurb: 'A ball-burnished race hardtail on XT, stopped by V-brakes.',
    parts: { frame: 'gt-zaskar-93', tyres: 'panaracer-fire-xc', drivetrain: 'shimano-xt-m739', hubs: 'shimano-fh-m950', rims: 'mavic-m231', brakes: 'shimano-xt-m739-v', levers: 'shimano-xtr-m950-levers', pedals: 'shimano-pd-m737', stem: 'syncros-cattle-prod' } },
  { id: 'ridgerunner', name: 'Ridge Runner commuter', blurb: 'A rack on the back, a bell on the bars, friction shifting.',
    parts: { frame: 'miyata-ridge-runner-87', tyres: 'schwalbe-smart-sam', bars: 'velo-orange-tourist', drivetrain: 'shimano-xt-m730', hubs: 'shimano-fh-m730', shifters: 'rivendell-silver2-thumb', stem: 'nitto-technomic', headset: 'tange-levin', rack: 'blackburn-mountain', bell: 'mirrycle-incredibell', saddle: 'brooks-flyer', pedals: 'mks-gr9', grips: 'ritchey-true-grip' } },
  { id: 'crisscross', name: 'Crisscross town bike', blurb: 'Big wheels, bolt-upright bars, a rack for the panniers.',
    parts: { frame: 'schwinn-crisscross-94', tyres: 'schwalbe-smart-sam', rims: 'sun-cr18', bars: 'nitto-b353-bosco', drivetrain: 'shimano-stx-rc-m370', rack: 'blackburn-mountain', saddle: 'brooks-b67', pedals: 'mks-allways', grips: 'cork', kickstand: 'pletscher-comp' } },
  { id: 'beast', name: 'Beast of the East', blurb: 'The Cannondale, on Porcupines and grip shifters.',
    parts: { frame: 'cannondale-beast-of-the-east-91', tyres: 'onza-porcupine', drivetrain: 'sram-esp-9', hubs: 'shimano-fh-m950', rims: 'mavic-m231', brakes: 'dia-compe-986', levers: 'dia-compe-ss5', stem: 'answer-atac', pedals: 'onza-ho' } },
  { id: 'sundance', name: 'Drop-bar Sundance', blurb: 'A mountain bike with drops and bar-ends, the 1987 way.',
    parts: { frame: 'fuji-sundance', tyres: 'schwalbe-smart-sam', bars: 'nitto-randonneur', stem: 'kalloy-quill', drivetrain: 'shimano-xt-m735', shifters: 'rivendell-silver2-barend', brakes: 'dia-compe-986', levers: 'cane-creek-scr5', saddle: 'selle-san-marco-rolls', pedals: 'shimano-pd-m324', grips: 'cork' } },
  { id: 'yoeddy', name: 'Yo Eddy! race build', full: true, blurb: 'XTR, radial front wheel, Cattle Prod. Somebody\'s whole 1996 pay packet.',
    parts: { frame: 'fat-chance-yo-eddy-91', tyres: 'wtb-velociraptor', drivetrain: 'shimano-xtr-m950', hubs: 'shimano-fh-m950', rims: 'mavic-m231', spokes: 'dt-swiss-competition', brakes: 'shimano-xtr-m950-v', levers: 'shimano-xtr-m950-levers', stem: 'syncros-cattle-prod', headset: 'chris-king-gripnut', pedals: 'shimano-pd-m737', skewers: 'ringle-twister', brakeHousing: 'gore-ride-on-brake', shiftHousing: 'gore-ride-on-shift' } },
  { id: 'merlin', name: 'Merlin titanium', full: true, blurb: 'Bare titanium, White Industries hubs and the first XTR.',
    parts: { frame: 'merlin-mountain-90', tyres: 'ritchey-z-max', drivetrain: 'shimano-xtr-m900', hubs: 'white-industries-mi5', rims: 'mavic-m231', spokes: 'dt-swiss-revolution', brakes: 'paul-neo-retro', levers: 'paul-canti-lever', stem: 'salsa-moto', headset: 'chris-king-gripnut-1', pedals: 'time-atac', saddle: 'selle-italia-flite', skewers: 'ringle-twister', cassette: 'shimano-hg-8-11-28', rearMech: 'shimano-xt-m737-rd' } },
  { id: 'p23', name: 'Ritchey P-23, Paul\'s and King', full: true, blurb: 'Cook Bros cranks, Paul brakes, purple King hubs.',
    parts: { frame: 'ritchey-p23-91', tyres: 'ritchey-z-max', drivetrain: 'shimano-xt-m737', cranks: 'cook-bros-e-cranks', hubs: 'chris-king-classic', rims: 'ritchey-vantage-comp', spokes: 'wheelsmith-db14', brakes: 'paul-neo-retro', levers: 'paul-canti-lever', stem: 'ritchey-force', headset: 'chris-king-gripnut', grips: 'ritchey-true-grip', pedals: 'onza-ho', frontMech: 'shimano-xt-m735-fd', rearMech: 'shimano-xt-m735-rd' } },
  // New, 2005 on.
  { id: 'bridgeclub', name: 'Bridge Club, ready to go', blurb: 'Discs, one ring, wide tyres. Ride it out of the door.',
    parts: { frame: 'surly-bridge-club', tyres: 'teravail-sparwood', bars: 'surly-truck-stop', drivetrain: 'microshift-advent-x', hubs: 'hope-pro-2-evo-silver', rims: 'velocity-cliffhanger', brakes: 'trp-spyre', rotors: 'shimano-sm-rt56-160', levers: 'paul-canti-lever', stem: 'salsa-guide', headset: 'cane-creek-40', saddle: 'wtb-speed-v', pedals: 'crank-brothers-stamp', grips: 'ergon-gp1' } },
  { id: 'steamroller', name: 'Steamroller fixed gear', blurb: 'One cog, no coasting, a front and rear brake for the sensible.',
    parts: { frame: 'surly-steamroller', tyres: 'continental-gatorskin', rims: 'velocity-deep-v', hubs: 'formula-flip-flop', cranks: 'surly-od-crankset', cassette: 'surly-track-cog-17', chain: 'izumi-standard-track', frontMech: 'none', rearMech: 'none', shifters: 'none', bars: 'salsa-cowchipper', stem: 'ritchey-4-axis', brakes: 'paul-mini-moto', levers: 'cane-creek-scr5', headset: 'cane-creek-40', saddle: 'brooks-c17', pedals: 'mks-sylvan-touring', grips: 'cork' } },
  { id: 'onebyone', name: '1x1 single speed', blurb: 'One ring, one freewheel, nothing to adjust, ever.',
    parts: { frame: 'surly-1x1', tyres: 'maxxis-ardent', rims: 'velocity-cliffhanger', hubs: 'surly-ultra-new-135', cranks: 'surly-od-crankset', cassette: 'white-industries-eno-freewheel-18', chain: 'kmc-z510', frontMech: 'none', rearMech: 'none', shifters: 'none', bars: 'surly-truck-stop', stem: 'ritchey-4-axis', brakes: 'paul-motolite', levers: 'paul-love-lever', headset: 'cane-creek-40', saddle: 'wtb-speed-v', pedals: 'crank-brothers-stamp', grips: 'ergon-gp1' } },
  { id: 'spacehorse', name: 'Space Horse gravel bike', blurb: 'GRX, drops and hydraulic-over-cable discs. The quick one.',
    parts: { frame: 'all-city-space-horse', tyres: 'panaracer-gravelking-sk', rims: 'velocity-dyad', hubs: 'hope-pro-2-evo-black', drivetrain: 'shimano-grx-rx810-2x', bars: 'salsa-cowchipper', stem: 'thomson-elite-x4', brakes: 'trp-hy-rd', rotors: 'shimano-sm-rt56-160', levers: 'cane-creek-scr5', headset: 'cane-creek-40', saddle: 'brooks-c17', pedals: 'mks-sylvan-touring', grips: 'cork' } },
  { id: 'clem', name: 'Clem Smith Jr. with a basket', blurb: 'Bosco bars, a big basket, a sprung saddle. There is no hurry.',
    parts: { frame: 'rivendell-clem-smith-jr', tyres: 'teravail-rutland', rims: 'velocity-cliffhanger-silver', hubs: 'dt-swiss-350', drivetrain: 'microshift-advent-x', bars: 'nitto-b353-bosco', stem: 'velo-orange-quill-31', brakes: 'paul-motolite', levers: 'paul-love-lever', headset: 'velo-orange-grand-cru-threaded', saddle: 'brooks-b67', pedals: 'mks-lambda', cargo: 'wald-139', kickstand: 'ursus-jumbo', bell: 'crane-suzu-riten', grips: 'brooks-slender' } },
  { id: 'crosscheck', name: 'Cross-Check commuter', blurb: 'Rack, lights and swept bars, for every day of the year.',
    parts: { frame: 'surly-cross-check', tyres: 'schwalbe-smart-sam', rims: 'velocity-dyad', hubs: 'shimano-fh-m770', drivetrain: 'shimano-xt-m8000-2x', bars: 'nitto-b352-albatross', stem: 'velo-orange-threadless', brakes: 'tektro-cr720', levers: 'paul-canti-lever', headset: 'cane-creek-40', saddle: 'brooks-b17', pedals: 'mks-sylvan-touring', rack: 'tubus-cargo', light: 'lezyne-macro-drive-1100xl', tail: 'busch-muller-toplight', bell: 'spurcycle-bell', grips: 'ergon-gc1' } },
  { id: 'stargazer', name: 'Stargazer, bags and all', blurb: 'Set up for a week away: bags on, wide bars, wide tyres.',
    parts: { frame: 'tumbleweed-stargazer', tyres: 'teravail-sparwood', rims: 'velocity-cliffhanger', hubs: 'hope-pro-2-evo-silver', drivetrain: 'shimano-cues-u6000', bars: 'tumbleweed-persuader', stem: 'salsa-guide', brakes: 'paul-klamper', rotors: 'shimano-sm-rt56-160', levers: 'paul-love-lever', headset: 'cane-creek-40', saddle: 'brooks-c17', pedals: 'crank-brothers-stamp', seatbag: 'revelate-viscacha', cargo: 'revelate-sweetroll', framebag: 'revelate-tangle', stembag: 'revelate-feedbag', grips: 'ergon-gc1' } },
  { id: 'piolet', name: 'Piolet porteur', blurb: 'A flat rack up front for whatever you find, and room to steer it.',
    parts: { frame: 'velo-orange-piolet', tyres: 'surly-extraterrestrial', rims: 'velocity-cliffhanger-silver', hubs: 'hope-pro-2-evo-silver', drivetrain: 'microshift-advent-x', bars: 'velo-orange-crazy', stem: 'salsa-guide', brakes: 'avid-bb7-road', rotors: 'shimano-sm-rt56-160', levers: 'paul-canti-lever', headset: 'cane-creek-40', saddle: 'brooks-b17', pedals: 'mks-lambda', cargo: 'velo-orange-porteur', grips: 'velo-orange-cloth-green' } },
  { id: 'krampus', name: 'Krampus trail bike', blurb: 'Big wheels, one ring, Hope brakes. Point it down something.',
    parts: { frame: 'surly-krampus', tyres: 'maxxis-ardent', rims: 'stans-flow-mk3', hubs: 'hope-pro-2-evo-orange', drivetrain: 'shimano-xt-m8000-2x', bars: 'surly-moloko', stem: 'salsa-guide', brakes: 'hope-tech-3-e4', levers: 'hope-tech-3-levers', rotors: 'hope-floating-183', headset: 'cane-creek-110', saddle: 'wtb-speed-v', pedals: 'crank-brothers-stamp', grips: 'esi-chunky-orange' } },
  { id: 'pugsley', name: 'Pugsley for the snow', blurb: 'Four-inch Nates on Marge Lites. January\'s answer.',
    parts: { frame: 'surly-pugsley', tyres: 'surly-nate', rims: 'surly-marge-lite', hubs: 'hope-pro-2-evo-silver', drivetrain: 'microshift-advent-x', bars: 'surly-truck-stop', stem: 'salsa-guide', brakes: 'avid-bb7-road', rotors: 'shimano-sm-rt56-160', levers: 'paul-canti-lever', headset: 'cane-creek-40', saddle: 'wtb-speed-v', pedals: 'crank-brothers-stamp', grips: 'ergon-gp1' } },
  // Cargo bikes and mini velos on their 20" wheels. always: the bike shop has one on the floor every restock, till you have it.
  { id: 'omnium-cargo', always: true, name: 'Omnium Cargo', blurb: 'A load bed the size of a coffee table, low over a little front wheel. Rides like a bike.',
    parts: { frame: 'omnium-cargo', tyres: 'schwalbe-big-ben-plus', rims: 'velocity-cliffhanger', hubs: 'hope-pro-2-evo', drivetrain: 'shimano-cues-u6000', bars: 'surly-truck-stop', stem: 'salsa-guide', brakes: 'shimano-xt-m8120', levers: 'shimano-xt-m8100-levers', rotors: 'shimano-sm-rt86-180', headset: 'cane-creek-40', saddle: 'brooks-c17', pedals: 'mks-lambda', grips: 'ergon-gp1', kickstand: 'ursus-jumbo', bell: 'crane-karen' } },
  { id: 'omnium-mini-max', name: 'Omnium Mini-Max', blurb: 'The short one: most of the load, and it still goes up in a lift.',
    parts: { frame: 'omnium-mini-max', tyres: 'schwalbe-big-ben-plus', rims: 'velocity-cliffhanger', hubs: 'hope-pro-2-evo-silver', drivetrain: 'microshift-advent-x', bars: 'velo-orange-crazy', stem: 'salsa-guide', brakes: 'trp-spyre', levers: 'paul-canti-lever', rotors: 'shimano-sm-rt56-160', headset: 'cane-creek-40', saddle: 'brooks-b17', pedals: 'mks-sylvan-touring', grips: 'cork', kickstand: 'ursus-jumbo' } },
  { id: 'boom-boat', name: 'Boom Boat mini velo', blurb: 'Twenty-inch wheels, tyres like a scooter\'s. Turns round in a hallway.',
    parts: { frame: 'stridsland-boom-boat', tyres: 'vee-crown-gem', rims: 'velocity-cliffhanger', hubs: 'dt-swiss-350-boost', drivetrain: 'microshift-advent-x', bars: 'surly-truck-stop', stem: 'salsa-guide', brakes: 'avid-bb7-road', levers: 'paul-canti-lever', rotors: 'shimano-sm-rt56-160', headset: 'cane-creek-40', saddle: 'brooks-c17', pedals: 'crank-brothers-stamp', grips: 'ergon-gp1' } },
  { id: 'neutrino', name: 'Neutrino mini velo', blurb: 'Big Apples, a basket and swept bars on 20-inch wheels. The best thing to park in a kitchen.',
    parts: { frame: 'velo-orange-neutrino', tyres: 'schwalbe-big-apple', rims: 'velocity-cliffhanger-silver', hubs: 'hope-pro-2-evo-silver', drivetrain: 'microshift-advent-x', bars: 'nitto-b352-albatross', stem: 'velo-orange-threadless', brakes: 'trp-spyre', levers: 'paul-canti-lever', rotors: 'shimano-sm-rt56-160', headset: 'cane-creek-40', saddle: 'brooks-b17', pedals: 'mks-lambda', grips: 'cork', cargo: 'wald-137' } },
  { id: 'romanceur', name: 'Romanceür randonneur', full: true, blurb: 'Babyshoe Pass tyres, Paul brakes, White Industries cranks and hubs, a Berthoud saddle.',
    parts: { frame: 'crust-romanceur', tyres: 'rene-herse-babyshoe-pass', rims: 'velocity-dyad', hubs: 'white-industries-mi5', drivetrain: 'shimano-grx-rx810-2x', cranks: 'white-industries-vbc-46-30', shifters: 'microshift-bs-r11-barend', spokes: 'sapim-race-black', bars: 'crust-towel-rack', stem: 'velo-orange-threadless-26', brakes: 'paul-neo-retro', levers: 'cane-creek-scr5', headset: 'chris-king-nothreadset', saddle: 'gilles-berthoud-aspin', pedals: 'mks-sylvan-touring', seatbag: 'carradice-camper', bell: 'spurcycle-bell', grips: 'newbaums-yellow' } },
  { id: 'appaloosa', name: 'Appaloosa, the works', full: true, blurb: 'Silver shifters, Albatross bars, Paul brakes, a leather saddle and racks at both ends. A bike to keep.',
    parts: { frame: 'rivendell-appaloosa', tyres: 'rene-herse-snoqualmie-pass', rims: 'velocity-dyad', hubs: 'white-industries-mi5', drivetrain: 'shimano-grx-rx810-2x', cranks: 'white-industries-vbc-46-30', shifters: 'rivendell-silver2-thumb', bars: 'nitto-b352-albatross', stem: 'velo-orange-quill-31', brakes: 'paul-neo-retro', levers: 'paul-canti-lever', headset: 'velo-orange-grand-cru-threaded', saddle: 'brooks-b17', pedals: 'mks-lambda', cargo: 'nitto-m18', rack: 'tubus-cargo', bell: 'crane-suzu-riten', collar: 'velo-orange-binder', ferrules: 'brass-ferrules', grips: 'cork' } },
  { id: 'chunk', name: 'Crumbworks Chunk, dream build', full: true, blurb: 'King hubs, eeWings, Klampers, a Boxcar stem. The one in the window.',
    parts: { frame: 'crumbworks-chunk', tyres: 'ultradynamico-mars', rims: 'velocity-cliffhanger', hubs: 'chris-king-iso-disc-matte-mango', spokes: 'sapim-race-black', drivetrain: 'shimano-xt-m8000-2x', bars: 'crust-rons-ortho', stem: 'velo-orange-threadless-26', brakes: 'paul-klamper', rotors: 'hope-floating-183', levers: 'paul-love-lever', headset: 'chris-king-nothreadset', saddle: 'brooks-c17', pedals: 'mks-lambda', collar: 'paul-qr-seat-collar', grips: 'newbaums-yellow' } },
  { id: 'loglady', name: 'Log Lady, turquoise and King', full: true, blurb: 'King hubs, eeWings, Hope brakes. Climbs quietly, comes down fast.',
    parts: { frame: 'all-city-log-lady', tyres: 'maxxis-ardent', rims: 'stans-flow-mk3', hubs: 'chris-king-iso-disc-matte-turquoise', drivetrain: 'shimano-deore-m6100', cranks: 'cane-creek-eewings', bars: 'ritchey-kyote', stem: 'paul-boxcar-black', brakes: 'hope-tech-4-v4', levers: 'hope-tech-4-levers', rotors: 'hope-floating-183', headset: 'cane-creek-110', saddle: 'wtb-speed-v', pedals: 'crank-brothers-stamp', grips: 'esi-chunky-orange' } },
  // Plus and fat bikes (catalogue.js WIDE): what every shop on Fat Tire Island sells, and nobody else.
  ...Object.entries(WIDE).map(([name, parts]) => ({ id: `wide-${WIDE_WAS[name] ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name, wide: true, blurb: WIDE_BLURB[name], parts })),
];

rebadge(COMPLETES);
// The world's own frames (only with the made-up makers on), each as somebody who loved it would build it.
for (const f of WORLD_FRAMES) if (PARTS.frame.includes(f)) COMPLETES.push({ id: f.id, name: `${f.brand} ${f.name}`, full: true, blurb: f.says, parts: { frame: f.id, ...f.kit } });
const partOf = (s, id) => PARTS[s].find(p => p.id === id);
// The whole build, on the stock bike's odds and ends. drivetrain names a groupset, as in a rig; parts named beside it win.
// The front shifter is the rear one's other half unless one is named (normalise).
// cold: the rear spacing the shop has set the frame to.
const buildOf = ({ parts: { drivetrain, ...rest }, cold }) => normalise({ ...STOCK, ...unpack(drivetrain), frontShifter: undefined, ...rest, ...(cold ? { cold: { [rest.frame]: cold } } : {}) });
const BUILDS = new Map(COMPLETES.map(c => [c.id, buildOf(c)]));
export const buildFor = id => BUILDS.get(id);
// The shop's new bikes may also have the three parts here that the catalogue dates before 2005 and that are still made.
const STILL_MADE = ['velocity-cliffhanger', 'velocity-deep-v', 'wtb-speed-v'];
const partsIn = build => REAL.filter(s => build[s] && build[s] !== 'none');

// How many a shop has at a time, and what it asks: a share of the parts' price at their shape. Loose, the same shop asks
// 0.7 (co-op), 1.5 (bike shop) or 1.2 (framebuilder) of it. A full build costs a bit more than the rest.
const FULL = 1.1;
export const FLOOR_BIKES = { coop: { n: 3, mark: 0.6 }, shop: { n: 4, mark: 1 }, frames: { n: 2, mark: 0.95 }, shed: { n: 1, mark: 0.75 }, ...Object.fromEntries(Object.entries(MORE).map(([kind, K]) => [kind, K.bikes])) };
const floorOf = shop => { const W = WORKSHOPS[shop]; return FLOOR_BIKES[keeps(W) ?? (W.sells.includes('frame') ? 'shed' : '')] ?? null; };
const SOLD = COMPLETES.filter(c => !c.wide);
export function stockOf(shop) {
  const W = WORKSHOPS[shop];
  if (!floorOf(shop)) return [];
  if (WIDE_SHOPS) return COMPLETES.filter(c => c.wide);
  if (MORE[keeps(W)]) return SOLD.filter(c => MORE[keeps(W)].bikes.fits(partOf('frame', c.parts.frame)));
  if (W.kind === 'frames') return SOLD.filter(c => c.full && KINDS.frames.fits(partOf('frame', c.parts.frame)));
  if (W.kind) return SOLD.filter(c => partsIn(BUILDS.get(c.id)).every(s => { const p = partOf(s, BUILDS.get(c.id)[s]); return KINDS[W.kind].fits(p) || (W.kind === 'shop' && STILL_MADE.includes(p.base ?? p.id)); }));
  const bent = SOLD.filter(c => BENTS[bentOf(shop)].fits(partOf('frame', c.parts.frame)));
  return bent.length ? bent : SOLD;
}

// The bikes on a shop's floor, new each restock, none on a frame you already have (at home or on a bike): [{ key, id, name,
// blurb, full, build, parts: [[slot, id, condition]], condition, price }]. One bought leaves its place empty.
export function bikes(shop, state) {
  const F = floorOf(shop);
  if (!F) return [];
  const W = WORKSHOPS[shop], roll = dice(shop * 947 + restock(state) * 5381 + 29), shape = (KINDS[keeps(W)] ?? BENTS[bentOf(shop)]).condition;
  const deck = cutBikes(state, shop, stockOf(shop), c => PARTS.frame.find(p => p.id === BUILDS.get(c.id).frame)).map(c => ({ c, k: roll() - (c.always && W.kind === 'shop' ? 1 : 0), seed: Math.floor(roll() * 2 ** 31) })).sort((a, b) => a.k - b.k);
  const mine = id => id in state.owned.frame || id in (state.bin?.frame ?? {}) || (state.garage ?? []).some(b => b.build.frame === id);
  const out = [];
  let left = F.n;
  for (const { c, seed } of deck) {
    if (!left) break;
    const key = `${restock(state)}-${shop}-bike-${c.id}`, build = BUILDS.get(c.id), r = dice(seed), base = shape(r);
    if (state.bought.includes(key)) { left--; continue; }
    if (mine(build.frame)) continue;
    const parts = partsIn(build).map(s => [s, build[s], base === 1 ? 1 : Math.round(Math.max(0.3, Math.min(1, base + (r() - 0.5) * 0.16)) * 100) / 100]);
    const worth = parts.reduce((n, [s, id, q]) => n + price(s, q, id), 0);
    out.push({ key, id: c.id, name: c.name, blurb: c.blurb, full: !!c.full, build, parts, condition: parts.reduce((n, [, , q]) => n + q, 0) / parts.length, price: Math.round(worth * F.mark * (c.full ? FULL : 1)) });
    left--;
  }
  return out;
}

// Buy one. ride: you leave on it, and the bike you came on goes home to the garage whole, as when bikes are swapped there
// (its lights come along if the new one has none); otherwise the shop sends the new one to your garage. how: for the frame's
// papers. fit: how the shop sets it up for you. Its cable housing and small hardware come with it. Returns '' or why not.
export function buyBike(state, o, ride, how, fit) {
  if (state.free) return 'Not in free build: every part is yours there.';
  if (state.bought.includes(o.key)) return 'That one is sold.';
  if (state.caps < o.price) return `It costs ${o.price} caps; you have ${state.caps}.`;
  if (ride && state.off?.length) return 'Finish the bike in the stand first.';
  state.caps -= o.price;
  state.bought.push(o.key);
  note(state, o.build.frame, how);
  const build = JSON.parse(JSON.stringify({ ...o.build, fit }));
  for (const s of SHARED) if (build[s] !== 'none' && !(build[s] in state.owned[s])) gain(state, s, build[s], 1);
  if (!ride) { (state.garage ??= []).push({ name: o.name, build, parts: o.parts.map(q => [...q]) }); return ''; }
  const old = { name: bikeName(state.build), build: state.build, parts: strip(state, state.build) };
  for (const [s, id, c] of o.parts) gain(state, s, id, c);
  state.build = lightsOff(state, old, build);
  (state.garage ??= []).push(old);
  state.true = 1;                                  // fresh off the shop's truing stand, and nothing broken on it
  state.trouble = null;
  return '';
}
