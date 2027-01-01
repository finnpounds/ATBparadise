// No Hurry's bike shops: what each keeps, over the game's own catalogue, and how whoever is behind the counter talks (Finn, 2026-12-31: "really think about what shops stock what"; "some that only sell newer models and
// standard components. and some that are like that but sell fancier parts. full variety. some little boutiques, that sell collections of the small factory shops. like real life"). Only when HURRY (?hurry, maps.js): Explore's
// shops are as they were. Data only, in the shape of shopkinds.js, which takes these in. Every split, price, person and line is Claude's. docs/no-hurry.md.
import { PARTS } from '../catalogue.js';
import { gradeOf } from '../brands.js';

// What a part is asked: makers, slots, years, how good (0 to 3 or so, brands.js), how wide a tire.
const by = (...m) => p => m.includes(p.by), is = (...s) => (p, slot) => s.includes(slot), old = n => p => p.year < n, g = p => gradeOf(p.id), wide = (p, mm) => Object.values(p.fit ?? {}).some(([, w]) => w >= mm);
const says = (p, words) => words.test(`${p.name} ${p.look ?? ''} ${p.type ?? ''}`), holes = p => (p.holes ?? []).includes(36);
const SMALL = ['ringBolts', 'crankCaps', 'adapter', 'ferrules', 'nipples', 'skewers', 'collar'], GEARS = ['cranks', 'rings', 'cassette', 'chain', 'rearMech', 'frontMech', 'shifters'];
// The groups of small makers the four boutiques collect.
const VALLEY = by('knurl', 'whetstone', 'tizzy', 'plumbline', 'laurel', 'roundabout', 'kitewright', 'marrow', 'gross'), HILLS = by('rondella', 'mirabelle', 'rivoire', 'noodle', 'nonna', 'manubrio', 'celestino', 'tasso', 'hobday'),
  COAST = by('violet', 'bigtimber', 'wagtail', 'trailmix', 'egret', 'belleroute'), SILVER = by('nobbut', 'muckle', 'swann', 'thrupp', 'koronka', 'kilnstreet', 'tarbell', 'hobday');

const worn = (from, more) => roll => from + roll() * more, fresh = () => 1;
const shop = (blurb, mark, condition, fits, hello, o = {}) => ({ blurb, mark, condition, hello, looks: [], spools: () => [['jagwire', 3]], ...o,
  fits: (p, slot) => fits(p, slot === 'frontShifter' ? 'shifters' : slot),   // the front half of a pair goes where the rear half goes
  get floor() { return this.laid ??= laid(this); } });
// A shop with little keeps all of it; a big one about FULL things at once, each kind by how much of it there is, and never none of a kind it has.
const FULL = 60, APART = ['drivetrain', 'paint', 'fork', 'brakeHousing', 'shiftHousing', 'rack', 'seatbag', 'framebag', 'stembag'];
function laid(K) {
  const n = Object.keys(PARTS).filter(s => !APART.includes(s)).map(s => [s, PARTS[s].filter(p => p.id !== 'none' && !p.base && !p.bling && !p.custom && K.fits(p, s)).length]).filter(q => q[1]), all = n.reduce((t, q) => t + q[1], 0);
  return n.map(([s, k]) => [s, all <= FULL ? k : Math.min(k, 1 + Math.round(k * FULL / all))]);
}

export const STOCK = {
  // ---- Clearanceville: home. Cheap, plain, and made down the street.
  gapmills: shop('Used parts from before 2000, by the bin', 0.7, worn(0.35, 0.45), (p, s) => old(2000)(p) && g(p) <= 2,
    ['It worked when it came off. That’s all I know about it.', 'I weigh the small stuff. Hold out your hands.', 'Nothing after 2000. After that they started thinking.', 'If it doesn’t shift, take it to Minna. Tell her I said sorry.'], { forks: [3, old(2000)] }),
  mainstreet: shop('New and standard. All of it in boxes', 1.2, fresh, (p, s) => (p.year >= 2005 || p.year == null) && g(p) <= 1,
    ['Black or black?', 'It’s the one that fits. People like the one that fits.', 'You want pretty, go to Alma. You want Tuesday, stay here.', 'Never had one come back. Never had one get a compliment, either.'], { forks: [4, p => p.year >= 2005], clip: true }),
  baselodge: shop('What was on the rental bikes until March', 0.6, worn(0.5, 0.2), (p, s) => (p.year == null || p.year >= 1998) && g(p) <= 1 && is('bars', 'grips', 'pedals', 'brakes', 'levers', 'tyres', 'saddle', 'stem', 'kickstand', 'shifters', 'rearMech', 'cassette', 'chain')(p, s),
    ['Four hundred beginners couldn’t kill it.', 'That one’s been down the bunny hill nine hundred times.', 'It says RENTAL on it. You stop noticing.', 'Want a new one? Main Street. Want a cheap one? Hi.']),
  bobbin: shop('Nine small makers from this valley, one of each thing', 1.35, fresh, (p, s) => VALLEY(p) && (s !== 'frame' || by('gross', 'marrow')(p)),
    ['Pick it up. Everybody’s scared to pick it up.', 'The card says who made it. They live over there. That window.', 'She only makes eleven a month. She could make twelve. She doesn’t want to.', 'If you like how that feels, go and see Al. He’ll pretend he’s busy.']),
  goodclicks: shop('Only what shifts', 1.3, fresh, is(...GEARS),
    ['Shh. Click it again.', 'It isn’t broken. It’s a quarter turn from perfect.', 'Yes, I have two shops. The other one’s quieter. This one has the river.', 'Your wheel’s the problem. Ottoline, at Spindle Creek. She’ll be rude about it.'], { boxes: 6, since: 0 }),
  // ---- Spindle Creek: whole frames, wheels, and something to sit on.
  esofea: shop('Chain by the foot, bolts by the scoop, next to the chicken feed', 0.9, fresh, (p, s) => is('chain', 'spokes', 'bell', 'bottle', 'pump', 'kickstand', 'grips', 'pedals', 'trailer', 'cassette', ...SMALL)(p, s) && g(p) <= 1 && !(s === 'cassette' && p.cogs.length > 8),   // cogs for farm bikes: nobody in the valley has a derailleur for the wide ones
   
    ['Aisle two. Past the chicks. Don’t touch the chicks.', 'It’s a bolt. A bolt’s a bolt. That’ll be a cap.', 'Bike chain, chainsaw chain, dog chain. You’d be surprised.', 'Whole bikes? Verlyn’s got a barn of them.']),
  norskedal: shop('Racks, baskets, fenders, and bars you can see over', 1.1, fresh, (p, s) => is('fenders', 'kickstand', 'cargo', 'bell', 'light', 'tail', 'trailer', 'bottle')(p, s) || s === 'bars' && p.sweep >= 35 || s === 'saddle' && p.comfort >= 7 || s === 'frame' && by('amble', 'hotdish', 'prairie', 'nightbus')(p) || s === 'tyres' && wide(p, 38) && !(p.knob > 0.4) && g(p) <= 2,
    ['Sit up. There. Now you can see the cows.', 'My grandmother sold your grandmother a basket. Probably.', 'You’re all folded over. Who did that to you?', 'For the saddle, go up to the harness shop. Take a cookie.'], { coffee: true, forks: [2] }),
  ridgeville: shop('Barn finds, behind the tractors', 0.75, worn(0.3, 0.45), (p, s) => is('frame', 'fork', 'cranks', 'rims', 'hubs', 'bars', 'stem', 'rearMech', 'brakes', 'levers', 'saddle', 'pedals')(p, s) && old(1995)(p),
    ['Lift the tarp. Slowly. There’s a cat.', 'Somebody’s dad’s. They’re all somebody’s dad’s.', 'It was red. Under that it’s blue. I quit there.', 'If it’s cracked, Magda can fix it. If it’s rusted, I’d call that a color.'], { forks: [4, old(1995)] }),
  heggridge: shop('Leather: saddles, straps, bags', 1.1, fresh, (p, s) => s === 'saddle' && by('porch', 'birchall')(p) || s === 'grips' && says(p, /leather|cloth|cork|tape/i) || s === 'pedals' && !!p.strap || s === 'cargo' && by('thrupp', 'packhorse', 'bushel', 'wagtail')(p),
    ['A horse complains sooner than you do. I listen to the horse.', 'It’ll hurt for a week and then it’s yours.', 'Same stitch as a bridle. Nobody ever fell out of a bridle.', 'Orla taught me that edge. Loch Ring. Tell her it’s still holding.']),
  deadtrue: shop('Wheels, and only wheels', 1.3, fresh, is('rims', 'hubs', 'spokes', 'nipples', 'skewers', 'rotors'),
    ['Spin it. Now look at the gap, not the wheel.', 'It’s off by the width of a hair. No, you can’t have it.', 'I opened here because it’s flat. You can hear better.', 'I do round. For soft, there’s a fellow in a tree on Tallstem.']),
  // ---- Monte Cassetta: race things, new and old, two rivals on one street, and a bar.
  gains: shop('The newest of everything. All of it weighed', 1.6, fresh, (p, s) => p.year >= 2016 && g(p) >= 1 && !is('cargo', 'kickstand', 'bell', 'trailer', 'fenders')(p, s),
    ['Eleven pounds. Don’t breathe on it.', 'No kickstands. It leans on you, or it leans on nothing.', 'You took the bell off? Good. You’re faster already.', 'You like antiques? Gino. Out by the olives. He’ll cry, and then he’ll sell you one.'], { forks: [3, p => p.year >= 2016] }),
  corso: shop('Nine small makers of these hills', 1.35, fresh, (p, s) => HILLS(p),
    ['First, who made it. Then, how much.', 'He makes them in his kitchen. That’s flour, that’s not dust.', 'You don’t need it. Nobody needed the ceiling in the church.', 'Go and think about it at the bar. Everybody does. Then they come back.'], { forks: [2, HILLS] }),
  gino: shop('Silver, 1950 to 1991', 1.7, worn(0.8, 0.1), (p, s) => old(1992)(p) && g(p) >= 2 && is('cranks', 'rearMech', 'frontMech', 'brakes', 'levers', 'hubs', 'rims', 'shifters', 'stem', 'bars', 'saddle', 'pedals', 'headset', 'post', 'frame')(p, s),
    ['I raced on that one. I lost on that one, too.', 'It’s not old. It’s finished.', 'Polish it on Sundays. On Mondays, ride it in the rain.', 'Too much? There’s a co-op in Kilbrae. Same thing, more rust, half the crying.'], { forks: [3, old(1992)] }),
  lapiana: shop('Tires, tape, bottles, and a pump by the coffee', 1.1, fresh, (p, s) => is('bottle', 'pump')(p, s) || s === 'grips' && says(p, /tape|cloth|cork|leather/i) || s === 'tyres' && by('tasso', 'oxcart', 'belleroute')(p),
    ['Coffee first. Then we look at the tire.', 'The pump’s free. The advice, you’ll hear it anyway.', 'White tape? On this road? You’re brave.', 'Those two on the Corso? Six years. Over a bell.'], { coffee: true }),
  // ---- Tallstem: things for going downhill, soft tires in a hollow tree, klunkers, and color by the beach.
  tanbark: shop('Hydraulic brakes, dropper posts, one ring up front', 1.4, fresh, (p, s) => p.year >= 2012 && g(p) >= 1 && g(p) <= 3 && (s === 'brakes' && !!p.hydraulic || s === 'levers' && !!p.hose || s === 'post' && !!p.drop || s === 'frame' && by('fogline', 'larry', 'ferris')(p) || is('rotors', 'hubs', 'rims', 'cassette', 'rearMech', 'shifters', 'cranks', 'rings', 'stem', 'bars', 'grips', 'pedals', 'saddle', 'chain', 'bottle')(p, s)),
    ['One finger. You only need the one finger.', 'Push the button and the seat goes away. You’ll giggle. Everybody giggles.', 'Three rings up front? What do you do with the other two?', 'Bigger tires than mine? There’s a man in a tree.'], { forks: [4, p => p.year >= 2012], clip: true }),
  goosepen: shop('Fat tires, inside a hollow tree', 1.15, fresh, (p, s) => s === 'tyres' && wide(p, 50) || s === 'rims' && p.inner >= 27 || s === 'pump',
    ['Seventy-odd tires. Smell them all.', 'Squeeze it. No, lower. Like a peach.', 'The roof’s nine hundred years old. It leaks a bit in the middle.', 'The wheel isn’t round? Spindle Creek. Dead True. I just do soft.']),
  bigtree: shop('Klunkers. Coaster brakes and cruiser bars', 0.7, worn(0.45, 0.3), (p, s) => old(1990)(p) && (s === 'hubs' && !!p.coaster || s === 'frame' && p.wheel === '26' || is('cranks', 'bars', 'stem', 'tyres', 'saddle', 'brakes', 'pedals')(p, s)) || by('marblehill', 'oddduck')(p),
    ['It’s built to be dropped. Go on, drop it.', 'If the brake’s smoking, that’s how you know it’s working.', 'We rode these down that hill before anybody said you couldn’t.', 'You want it purple, go to the beach.'], { forks: [2, old(1990)] }),
  blacksands: shop('Six small makers of this coast, and wax', 1.35, fresh, (p, s) => COAST(p),
    ['Purple first. Then ask what it fits.', 'That’s not a scratch. That’s sand. It’s a feature.', 'It looks faster wet.', 'You hate purple? Camus, on Loch Ring. All silver. Very sad.']),
  // ---- Loch Ring: things for a long way in bad weather, three-speeds, silver, and a blacksmith.
  slowboat: shop('Racks, lights and big quiet tires, on a car deck', 1.25, fresh, (p, s) => is('cargo', 'fenders', 'light', 'headlamp', 'tail', 'bottle', 'pump', 'trailer')(p, s) && g(p) >= 1 || s === 'tyres' && wide(p, 40) && g(p) >= 1 && !(p.knob > 0.5) || s === 'tyres' && !!p.studs || is('hubs', 'rims')(p, s) && holes(p) && (s === 'rims' || g(p) >= 2) || s === 'shifters' && !!p.friction,
    ['Where are you going first? Then we’ll do the second bit.', 'It’ll rain. Then it’ll stop. Then that was summer.', 'Going over the pass? Those have teeth. It’s snowing up there.', 'I had a ferry, and then I had a shop. Same boat.', 'Rack doesn’t fit? Rory, at the smiddy. He’ll hit it till it does.'], { coffee: true, forks: [2] }),
  kilbrae: shop('Three-speeds, and what a teacher rode in 1962', 0.7, worn(0.45, 0.3), (p, s) => by('pemberton')(p) || s === 'hubs' && !!p.gears || old(1986)(p) && !SMALL.includes(s) && g(p) <= 2,
    ['Three gears. Up, along, and home.', 'She rode that to school for forty-one years. She was the teacher.', 'It clicks when you coast and it clicks when you don’t. That’s two clicks for the price of one.', 'You want a saddle that’ll outlive you? Orla. Past the end of the street.'], { forks: [3, old(1986)] }),
  camus: shop('Eight small makers, nearly all silver', 1.35, fresh, (p, s) => SILVER(p),
    ['Look at your face in it. That’s how you know it’s done.', 'I don’t know what that one’s for, either. Isn’t it lovely?', 'Silver goes with everything. It goes with rain.', 'Hear that hum? That’s Bertil, up the road. He says he can’t hear it.'], { forks: [2, SILVER] }),
  smiddy: shop('Forks, racks and anything else you can hit', 1, fresh, (p, s) => is('kickstand', 'fenders', 'trailer', 'bell')(p, s) || s === 'cargo' && says(p, /rack|rail|porteur|rear/i),
    ['A fork’s a fork. Unless it’s for a pie. I know that now.', 'Hold that end. The other end.', 'I can bend it. I can’t bend it back.', 'Your brakes want moving? Give me ten minutes and stand over there.'], { forks: [12] }),
};
// Which shop keeps which, by the name on its door, for those that were there before.
export const KEEPS = {
  'Gap Mills Cycle Works': 'gapmills', 'Main Street Cycles': 'mainstreet', 'Base Lodge Rentals': 'baselodge',
  'Esofea Feed Mill': 'esofea', 'Norskedal Bicycle Works': 'norskedal', 'Ridgeville Implement': 'ridgeville', 'Hegg Ridge Harness Shop': 'heggridge',
  'Marginal Gains': 'gains', 'Cicli del Corso': 'corso', 'Officina Gino': 'gino', 'Bar La Piana': 'lapiana',
  'Tanbark Cyclery': 'tanbark', 'Goosepen Stump': 'goosepen', 'Big Tree Bike Co-op': 'bigtree', 'Black Sands Surf & Cycle': 'blacksands',
  'Kilbrae Bike Co-op': 'kilbrae', 'Camus Boat Shed': 'camus', 'Balnain Smiddy': 'smiddy',
};
const kit = o => ({ head: 'none', socks: 'darn-tough', shoes: 'boots', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
// And those that are new here, as trade.js SPOTS. Found with tools/tradespots.mjs.
export const PLACES = {
  ridgegap: [
    { id: 'bobbin', look: 'ferrule', sign: 'THE BOBBIN ROOM', kind: 'bobbin', name: 'The Bobbin Room', x: -82, z: -164, a: -3.08,
      keep: { name: 'Alma', kit: kit({ top: 'wool-sweater', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 3, hair: 'bun', hairColor: 'grey', height: 162 }) } },
    { id: 'goodclicks2', look: 'clicks', kind: 'goodclicks', name: 'Good Clicks', x: -14, z: -81, a: 1.05,
      keep: { name: 'Minna', kit: kit({ top: 'thermal', bottoms: 'dickies-khaki', shoes: 'samba' }), look: look({ skin: 2, hair: 'short', hairColor: 'grey', height: 160 }) } },
  ],
  driftless: [
    { id: 'deadtrue2', look: 'wheels', kind: 'deadtrue', name: 'Dead True', x: 156, z: 110, a: -1.43,
      keep: { name: 'Ottoline', kit: kit({ top: 'tee-mustard', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 4, hair: 'bun', hairColor: 'black', height: 171 }) } },
  ],
  highland: [
    { id: 'slowboat2', look: 'boat', kind: 'slowboat', name: 'Slow Boat Cycles', x: -432, z: 67, a: Math.PI,
      keep: { name: 'Merrin', kit: kit({ top: 'fair-isle', bottoms: 'work-pants', shoes: 'work-boots', head: 'beanie' }), look: look({ skin: 1, hair: 'bun', hairColor: 'grey', height: 167 }) } },
    { id: 'apiary2', look: 'apiary', kind: 'maker', by: 'apiary', name: 'Apiary', x: 793, z: -187, a: -0.74,
      keep: { name: 'Bertil', kit: kit({ top: 'tee-mustard', bottoms: 'work-pants', head: 'straw-hat' }), look: look({ skin: 1, hairColor: 'blond', beard: 'full', height: 185 }) } },
  ],
};
// Where the long grass is kept short for it (main.js, as a map's `mown`): under Arvid's new bike, round the fire by the tunnel, and in the tunnel's far mouth, under the grapes, and round Wynn's tree. [x, z, how far]
export const MOWN = { driftless: [[-117.5, -634, 4], [-218, 190.5, 5]], strade: [[543, -672, 4], [549, -672, 4], [555, -672, 4], [-188.5, 661.5, 6], [-250, 548, 4.5], [-246, 548, 4.5], [-242, 548, 4.5]], redwood: [[231.3, 475, 6]], highland: [[793, -187, 11], [460, -80, 6.5], [466, -79, 3], [-416.4, 60.6, 2.5], [-556.5, 34, 3]] };
