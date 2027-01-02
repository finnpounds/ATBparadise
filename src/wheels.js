// Wheels, the silly little videos on your phone (Finn, 2026-12-24: "when you pull out the phone in the game, you can scroll reels ... maybe not
// exactly Instagram Reels for the name ... a bunch of silly little videos ... so that you can like post up and sit at a sunset and scroll"):
// what each one is called, who posted it, the words that come up in it, its tune and its comments, and which comes next. No rendering:
// wheelsMesh.js plays each one as a little scene under the same id, cell.js is the phone. check.mjs reads them all through.
//
// A new video: a line here and a scene of the same name in wheelsMesh.js. T is how long it runs before it starts over (seconds); words are
// [from second, what it says] and each stays until the next; tags are what liking it brings more of. Everyone in them is made up.
import { resolve, title } from './catalogue.js';
import { madeBy } from './makers.js';

export const REELS = [
  { id: 'dogstand', by: 'coop.after.hours', say: 'he’s been truing this wheel since 9', T: 12, song: 'snooze', likes: '41.2K', tags: ['animals', 'shop'],
    words: [[0, 'our new mechanic'], [3, 'very focused'], [6, '...'], [8, 'he’s billing us for this']],
    comments: [['spokes_mcgee', 'still faster than my shop'], ['lefty_loosey', 'he has a system'], ['wet.lube.only', 'union break. respect it']] },
  { id: 'bottle', by: 'serious.gear.review', say: 'Long-term review: a water bottle (14 months)', T: 14, song: 'serious', likes: '9,004', tags: ['gear'],
    words: [[0, 'This is a water bottle.'], [2.6, 'It holds water.'], [5.2, 'The water comes out of the top.'], [7.8, 'I was not expecting that.'], [10.6, '6.8 out of 10.']],
    comments: [['bidon_james', 'does it come in a left hand version'], ['ounce.counter', 'you didn’t test it with juice??'], ['serious.gear.review', 'juice is part two']] },
  { id: 'cat41', by: 'one.bike.one.cat', say: 'day 41 of asking the cat to move', T: 12, song: 'plink', likes: '212K', tags: ['animals'],
    words: [[0, 'day 41'], [2, 'me: “excuse me”'], [5, 'the cat:'], [8.5, 'ok. see you tomorrow']],
    comments: [['saddle.sore', 'it’s the cat’s bike. you live there too'], ['maple.syrup.watts', 'day 42 is going to be the one'], ['one.bike.one.cat', 'it was not the one']] },
  { id: 'spoke', by: 'the.patient.restorer', say: 'Restoring ONE spoke. Part 6 of 9.', T: 13, song: 'serious', likes: '88.1K', tags: ['craft', 'shop'],
    words: [[0, 'Part 6: the middle'], [4, 'we go slowly here'], [8, 'oh yes'], [10, 'only 35 more to go']],
    comments: [['truing.point', 'I cried at part 4'], ['zip.tie.dave', 'a new one is 40 cents'], ['the.patient.restorer', 'please leave']] },
  { id: 'unbox', by: 'parcel.goblin', say: 'IT FINALLY CAME', T: 13, song: 'hype', likes: '5,310', tags: ['gear'],
    words: [[0, 'HUGE delivery'], [2.5, 'nice, a box'], [4.5, 'another box'], [6.5, 'haha ok'], [8.5, 'IT’S HERE'], [10.5, 'one (1) ferrule']],
    comments: [['spokes_mcgee', 'is that the 4 mm??'], ['parcel.goblin', '5 mm. I needed the 4 mm'], ['long.tail.larry', 'we also sent a sticker']] },
  { id: 'curb', by: 'send.it.gently', say: 'biggest gap of my life. full send. mom I love you', T: 13, song: 'hype', likes: '1.1M', tags: ['send'],
    words: [[0, 'they said it couldn’t be done'], [3, '4 inches'], [6, 'NO WAY'], [9, 'NO WAAAAY']],
    comments: [['dropper.post.malone', 'the commitment'], ['flat.pedal.phil', 'helmet. good.'], ['kerb.appeal', 'my knees hurt watching this']] },
  { id: 'trackstand', by: 'still.life.cycling', say: 'going for the island trackstand record', T: 15, song: 'plink', likes: '18.7K', tags: ['send', 'animals'],
    words: [[0, 'hour 1'], [3, 'hour 9'], [6, 'day 2'], [9, 'the cow believes in me'], [12, 'the cow was wrong']],
    comments: [['fixed.opinions', 'started the clock late, doesn’t count'], ['moo.point', 'that cow has seen things'], ['still.life.cycling', 'going again thursday']] },
  { id: 'cowtv', by: 'moo.point', say: 'she does this every sunday', T: 12, song: 'accordion', likes: '640K', tags: ['animals'],
    words: [[0, 'cow watches the group ride'], [4.5, 'cow has notes'], [8.5, '“too much gear”']],
    comments: [['cadence.karen', 'she is right about the rims'], ['n_plus_none', 'better analysis than the TV'], ['cud.club', 'put her on the podium']] },
  { id: 'peloton', by: 'henhouse.sports', say: 'Final 200 feet. You could cut the tension with a beak.', T: 13, song: 'race', likes: '97.3K', tags: ['animals', 'send'],
    words: [[0, 'LIVE: the Coop Classic'], [3, 'and here comes Number 5!'], [6, 'she’s found a gap!'], [9, 'she’s found a worm.'], [11, 'she’s stopped. it’s over.']],
    comments: [['gravel.gary', 'tactical worm'], ['egg.timer', 'started her sprint too early'], ['henhouse.sports', 'appeal has been lodged']] },
  { id: 'asmr', by: 'quiet.chainlube', say: 'one drop per link (headphones on)', T: 12, song: 'drip', likes: '33.9K', tags: ['craft', 'shop'],
    words: [[0, 'shhh'], [3, 'link 61'], [6, 'link 62'], [9, 'link 63']],
    comments: [['sleepy.cassette', 'out cold by link 12'], ['wet.lube.only', 'finally some representation'], ['dry.lube.dan', 'blocked']] },
  { id: 'golden', by: 'locals.in.the.wild', say: 'caught one scrolling at golden hour', T: 12, song: 'dreamy', likes: '7,777', tags: ['chill'], you: true,
    words: [[0, 'the sky:'], [2.5, 'best sunset of the year'], [5, 'this one:'], [8, 'scrolling']],
    comments: [['summit.snacks', 'wait. I know those shorts'], ['look.up.lou', 'LOOK UP'], ['locals.in.the.wild', 'they’re watching this right now aren’t they']] },
  { id: 'rig', by: 'rate.my.rig.island', say: 'found this one leaning outside. reviewing it before anybody comes back', T: 14, song: 'hype', likes: '26.4K', tags: ['gear', 'shop'], you: true,
    comments: [['n_plus_none', 'whose is this. I need to talk to them'], ['patina.pat', 'don’t you dare clean it'], ['rate.my.rig.island', 'owner came back. got told to “be cool”']] },
  { id: 'hanger', by: 'vibes.mechanic', say: 'you don’t need the tool. bend it back by feel', T: 12, song: 'serious', likes: '2,019', tags: ['shop'],
    words: [[0, 'bit more'], [2.5, 'bit more'], [5, 'biiit more'], [7, 'ok'], [9, 'so now it’s a singlespeed']],
    comments: [['torque.wrench.tina', 'I felt that in my teeth'], ['chain.checker', 'fewer parts = fewer problems'], ['vibes.mechanic', 'this is what I’m saying']] },
  { id: 'bells', by: 'ding.a.day', say: 'how many bells is too many', T: 13, song: 'none', likes: '152K', tags: ['gear', 'animals'],
    words: [[0, '1 bell'], [1.5, '2'], [3, '4'], [4.5, '7'], [6, '12'], [8, 'the cat gets one'], [10.5, 'the cat has declined']],
    comments: [['on.your.left', 'I still wouldn’t hear you'], ['quiet.chainlube', 'please. please.'], ['ding.a.day', 'ding']] },
  { id: 'lean', by: 'soft.focus.cycles', say: 'they met at the coffee stop', T: 13, song: 'romance', likes: '310K', tags: ['chill'],
    words: [[0, 'find someone'], [2.5, 'who leans on you'], [5, 'the way these two'], [7, 'oh'], [9, 'oh no']],
    comments: [['patina.pat', 'still a better love story'], ['kickstand.ken', 'I could have prevented this'], ['soft.focus.cycles', 'they’re together. that’s what matters']] },
  { id: 'baskets', by: 'basket.escalation', say: 'she said I couldn’t fit one more', T: 13, song: 'accordion', likes: '60.6K', tags: ['gear', 'animals'],
    words: [[0, 'one basket'], [2, 'two basket'], [4, 'five basket'], [6.5, 'nine basket'], [9.5, 'occupied']],
    comments: [['wald.at.heart', 'this is what the rack is FOR'], ['aero.arnie', 'at what speed does it lift off'], ['basket.escalation', 'we’ll know friday']] },
  { id: 'dance', by: 'shop.floor.fridays', say: 'the freehub (dance challenge)', T: 12, song: 'dance', likes: '4.4M', tags: ['shop', 'chill'],
    words: [[0, 'pawls in'], [3, 'pawls out'], [6, 'now coast'], [9, 'coooast']],
    comments: [['ratchet.rita', 'Hal has moves??'], ['spokes_mcgee', 'the one on the left owes me a wheel'], ['cassette.tapes', 'learned this at 2 am. no regrets']] },
  { id: 'onleft', by: 'multi.use.path', say: 'POV: you said “on your left”', T: 12, song: 'plink', likes: '903K', tags: ['send'],
    words: [[0, '“on your left!”'], [2.2, 'goes left'], [4.5, '“no, MY left”'], [6.3, 'goes right'], [8.2, 'goes left again'], [10, 'we live here now']],
    comments: [['bell.end.brian', 'I just get off and introduce myself'], ['on.your.left', 'my whole life in one video'], ['dog.on.a.very.long.lead', 'wait til you meet me']] },
  { id: 'rabbit', by: 'kom.hunter.88', say: 'FASTEST climb on the island?? (new personal best)', T: 13, song: 'race', likes: '14.8K', tags: ['animals', 'send'],
    words: [[0, '400 watts'], [3, 'nobody can hold this'], [5.5, 'nobody'], [8, 'who is that'], [10.5, 'it’s waiting for me']],
    comments: [['bun.voyage', 'zone 2 for him'], ['kom.hunter.88', 'he has a tailwind'], ['ounce.counter', 'power to weight is unreal']] },
  { id: 'tubeless', by: 'easy.one.step', say: 'tubeless in ONE easy step', T: 12, song: 'serious', likes: '77.7K', tags: ['shop'],
    words: [[0, 'step 1: pump'], [3, 'keep pumping'], [5.5, 'that’s the sound you want'], [7, 'done!'], [9.5, 'fully sealed']],
    comments: [['inner.tube.irene', 'no comment'], ['wet.wipes.wes', 'what tire pressure is your shirt'], ['easy.one.step', 'step 2 is a shower']] },
  { id: 'weather', by: 'pete.does.the.weather', say: 'your local forecast', T: 12, song: 'plink', likes: '22.0K', tags: ['chill'],
    words: [[0, 'Good evening.'], [2, 'It’s dry everywhere.'], [4.5, 'Lovely, in fact.'], [7, 'Except for me.'], [9.5, 'Back to you.']],
    comments: [['mudguard.maud', 'told him about mudguards'], ['pete.does.the.weather', 'it’s been four days'], ['cloud.nine', 'sorry']] },
  { id: 'tiny', by: 'big.fella.wee.bike', say: 'it said “one size”', T: 12, song: 'accordion', likes: '1.9M', tags: ['send'],
    words: [[0, 'new bike day'], [3, 'fits great'], [6, 'very responsive'], [9, 'knees are optional']],
    comments: [['saddle.height.sue', 'maybe up 5 mm'], ['n_plus_none', 'where do I buy two'], ['big.fella.wee.bike', 'I’m so happy']] },
  { id: 'framebag', by: 'pack.light.pat', say: 'what’s in my frame bag (minimalist setup)', T: 14, song: 'plink', likes: '45.5K', tags: ['gear', 'chill'],
    words: [[0, 'just the essentials'], [2, 'a banana'], [4, 'a lamp'], [6, 'a cooler'], [8, 'the good chair'], [10, 'spare bike'], [12, 'ultralight']],
    comments: [['ounce.counter', 'the banana has a handle. drill it'], ['chair.lift.cheryl', 'IS that the good chair??'], ['pack.light.pat', 'it’s the good chair']] },
  { id: 'horse', by: 'gear.inches.greg', say: 'explaining gear ratios to a horse', T: 14, song: 'romance', likes: '390K', tags: ['animals'],
    words: [[0, '“so it’s teeth over teeth”'], [3, '“a 32 by 18...”'], [6, '“wait, there’s a formula”'], [8.5, '“where are you going”'], [11.5, 'she has one gear. it’s enough']],
    comments: [['hay.girl', 'she knew all this'], ['fixed.opinions', 'finally someone who gets it (the horse)'], ['gear.inches.greg', 'I had slides']] },
  { id: 'wheelie', by: 'highlights.of.me', say: 'watch til the end', T: 14, song: 'hype', likes: '611', tags: ['send'],
    words: [[0, 'my wheelie'], [2.4, 'again'], [4.6, 'other side'], [6.8, 'from above'], [9, 'ENHANCE'], [11.4, '0.4 seconds of air (not air)']],
    comments: [['mom.of.highlights', 'So proud! Was that it?'], ['manual.manuel', 'front wheel definitely thought about it'], ['highlights.of.me', 'full film out friday']] },
  { id: 'burrito', by: 'ounce.counter', say: 'drilled out my seat collar. every gram counts', T: 13, song: 'serious', likes: '120K', tags: ['gear', 'chill'],
    words: [[0, 'saved 0.1 oz'], [2.5, 'three hours of drilling'], [5, 'worth it'], [7, 'lunch'], [10, 'gained 31 oz']],
    comments: [['burrito.engineer', 'rotating mass, doesn’t count'], ['spokes_mcgee', 'extra guac is structural'], ['ounce.counter', 'I drilled the burrito']] },
];

// Made as they come up: an advert for something in the shop today, and the one that has had enough of you.
export const LOOKUP = { id: 'lookup', by: 'wheels', say: 'You’ve been scrolling for a while.', T: 14, song: 'dreamy', likes: '1', tags: [],
  words: [[0, 'hey.'], [2.5, 'there’s a sunset'], [5, 'like, right there'], [8, 'look up'], [11, 'we’ll still be here']],
  comments: [['wheels', 'go on']] };
const PATTER = ['It’s a {slot}.', 'It changed how I {slot}.', 'Do you own a {slot}? Own another.', 'My doctor said no. Then she saw the {slot}.'];
const THING = { frame: 'frame', tyres: 'set of tires', bars: 'handlebar', saddle: 'saddle', pedals: 'pair of pedals', cranks: 'crankset', grips: 'pair of grips', stem: 'stem', rearMech: 'derailleur', brakes: 'pair of brakes', cargo: 'carrier', bell: 'bell', levers: 'pair of levers', rims: 'pair of rims', headset: 'headset' };
export const thing = slot => THING[slot] ?? 'bike part';
export const advert = (item, n = 0) => ({ id: 'ad', by: 'long.tail.parts', say: 'Paid for by Long Tail Parts. Sorry.', T: 11, song: 'hype', likes: '12', tags: [], item,
  words: [[0, 'TIRED of your old one?'], [2.6, PATTER[n % PATTER.length].replace('{slot}', thing(item.slot).replace(/^(set|pair) of /, ''))], [5.4, item.name], [8, `only ${item.price} caps`]],
  comments: [['long.tail.larry', 'I’m the owner. It’s good'], ['spokes_mcgee', 'you’re my uncle'], ['long.tail.larry', 'I’m also his uncle']] });

// What they say about your own bike: read off the build, so it changes as you change it.
export function rigWords(build) {
  const p = resolve(build), said = [], has = s => p[s] && p[s].id !== 'none', add = (on, line) => on && said.push(line);
  add(!has('brakes'), 'no brakes. we don’t talk about it');
  add(has('cargo') && /basket|wald/i.test(`${p.cargo.name} ${p.cargo.brand} ${p.cargo.type}`), 'basket. correct.');
  add(has('kickstand'), 'a KICKSTAND. be still my heart');
  add(p.frame.year && p.frame.year < 1990, `${p.frame.year}. older than the trail`);
  add(!has('rearMech'), 'one gear. one thought.');
  add(madeBy(p.saddle) === 'Brooks', `a ${p.saddle.brand}. this person owns a tent`);
  add(p.bars.type === 'drop', 'drop bars out here. brave, or lost');
  add(has('bell'), 'it has a bell. it’s polite');
  add(has('rack'), 'a rack. for the other snacks');
  said.push('I’ve walked round it four times', 'the tires have seen things', 'I have no notes');
  return [[0, 'ok whose is THIS'], [2.6, `a ${title(p.frame)}`], [5.4, said[0]], [8, said[1]], [10.8, '11/10. would steal. (won’t.)']];
}

// ---- Which comes next ----
// Every video once before any comes round again, in an order of its own each time; one that shares a tag with something you've liked is let to
// the front now and then. An advert every seventh, if the shop has something. `dusk()` says the sun is going down: twelve in, it tells you.
export const AD_EVERY = 7, ENOUGH = 12;
export const watched = state => state.wheels ??= { n: 0, liked: {}, mute: false };
export function createFeed(state, { rand = Math.random, ad = () => null, dusk = () => false, build = () => state.build } = {}) {
  const W = watched(state), list = [];
  let deck = [], at = -1, last = null, told = false;
  const fill = () => { deck = REELS.map(r => [rand(), r]).sort((a, b) => a[0] - b[0]).map(q => q[1]); if (deck[0] === last) deck.push(deck.shift()); };
  function pick() {
    const n = list.length;
    if (!told && n >= ENOUGH && dusk()) { told = true; return LOOKUP; }
    if (n % AD_EVERY === AD_EVERY - 1) { const item = ad(); if (item) return advert(item, Math.floor(n / AD_EVERY)); }
    if (!deck.length) fill();
    const tags = REELS.filter(r => W.liked[r.id]).flatMap(r => r.tags), k = tags.length && rand() < 0.5 ? deck.slice(0, 6).findIndex(r => r !== last && r.tags.some(t => tags.includes(t))) : 0;
    const r = last = deck.splice(Math.max(0, k), 1)[0];
    return r.id === 'rig' ? { ...r, words: rigWords(build()) } : r;
  }
  const get = i => { while (list.length <= i) list.push(pick()); return list[i]; };
  return {
    now: () => get(Math.max(0, at)), at: () => at, get,
    next() { at++; W.n++; return get(at); },
    back() { if (at > 0) at--; return get(at); },
    like(r = get(at)) { if (W.liked[r.id]) delete W.liked[r.id]; else W.liked[r.id] = 1; return !!W.liked[r.id]; },
    liked: r => !!W.liked[r.id],
  };
}
// What the words say t seconds in.
export const wordAt = (r, t) => { let w = ''; for (const [from, say] of r.words) if (t >= from) w = say; return w; };

// ---- Tunes ----
// Sixteen steps of a bar, played small through the phone's speaker (sound.js phoneNote): lead and bass are semitones from A3, . is a rest;
// drum: x a thump, o a tick. cell.js counts them out.
const steps = s => s.trim().split(/\s+/).map(c => c === '.' ? null : c === 'x' || c === 'o' ? c : +c);
export const SONGS = {
  none: null,
  snooze: { bpm: 66, wave: 'sine', lead: steps('12 . . . 7 . . . 9 . . . 4 . . .'), bass: steps('0 . . . . . . . -3 . . . . . . .'), drum: steps('. . . . . . . . . . . . . . . .') },
  serious: { bpm: 84, wave: 'triangle', lead: steps('0 . . 3 . . 7 . . . 3 . . . . .'), bass: steps('0 . . . . . . . -4 . . . . . . .'), drum: steps('x . . . . . o . x . . . . . o .') },
  plink: { bpm: 112, wave: 'triangle', lead: steps('12 . 16 . 19 . 16 . 14 . 17 . 21 . 17 .'), bass: steps('0 . . . 7 . . . 2 . . . 7 . . .'), drum: steps('. . o . . . o . . . o . . . o .') },
  hype: { bpm: 138, wave: 'square', lead: steps('0 . 0 12 . 10 . 7 0 . 0 12 . 15 . 10'), bass: steps('0 . . 0 . . 0 . -2 . . -2 . . 3 .'), drum: steps('x . o . x . o o x . o . x . o o') },
  accordion: { bpm: 126, wave: 'sawtooth', lead: steps('7 . 12 . 16 . 12 . 5 . 9 . 14 . 9 .'), bass: steps('0 . . . 7 . . . -7 . . . -2 . . .'), drum: steps('x . o . . . o . x . o . . . o .') },
  race: { bpm: 160, wave: 'square', lead: steps('12 12 . 12 . 12 . 15 17 17 . 17 . 15 . 12'), bass: steps('0 . 0 . 0 . 0 . 5 . 5 . 3 . 3 .'), drum: steps('x o o o x o o o x o o o x o o o') },
  drip: { bpm: 60, wave: 'sine', lead: steps('. . . . . . . . . . . . . . . .'), bass: steps('0 . . . . . . . . . . . . . . .'), drum: steps('. . . . . . . . . . . . . . . .') },
  dreamy: { bpm: 80, wave: 'sine', lead: steps('12 . 16 . 19 . 23 . 21 . 19 . 16 . 14 .'), bass: steps('0 . . . . . . . 5 . . . . . . .'), drum: steps('. . . . . . o . . . . . . . o .') },
  romance: { bpm: 72, wave: 'triangle', lead: steps('16 . . 15 16 . 12 . 9 . . 11 12 . . .'), bass: steps('-3 . 4 . 0 . 4 . -7 . 0 . -5 . 2 .'), drum: steps('. . . . . . . . . . . . . . . .') },
  dance: { bpm: 122, wave: 'square', lead: steps('. . 12 . . 12 . 15 . . 12 . . 10 . 7'), bass: steps('0 . 0 12 0 . 0 12 -4 . -4 8 -2 . -2 10'), drum: steps('x . o . x . o . x . o . x . o o') },
};
