// No Hurry's first leg (docs/no-hurry.md, ?hurry only): Clearanceville, the night by the fire tower, and the ride down into Spindle Creek. Who, where, what is said and the rules; play.js draws and runs it.
// Finn, 2026-12-31: "make the jobs to get money plentiful and silly and simple"; "like you go over a mountain pass that's on the far top of one map, sleep, and then the next map is over the pass and you ride downhill";
// then, 2027-01-01: "this one should just be chill and kind of about going around and upgrading your bike and being immersed in this fun world". Everything is open from the first minute: `step` only says what the line at the top is about. Every name, line, place and price is Claude's.
import { quest } from '../pay.js';
import { STOCK, PARTS, normalise, withPart, why, reframed, title } from '../catalogue.js';
import { gain } from '../spares.js';
import { kit, look, rig, pinions, hanks } from './kit.js';
import * as two from './leg2.js';
import * as three from './leg3.js';
import * as four from './leg4.js';
import * as five from './leg5.js';
import * as six from './leg6.js';
import * as ready from './ready.js';
import * as crew from './crew.js';
import * as arrive from './arrive.js';
import { now as fork } from './forks.js';
import { WORKSHOPS, GARAGE } from '../world.js';

// Your two friends. Finn, 2027-01-02: "Hank, who always second guesses everything and can never decide what to do, but has some good suggestions, and Pinion, who is always very simple but never lets a decision take too long". Until then they were Bix and Hetty.
export const FOLK = {
  Hank: { kit: kit({ top: 'flannel-green', bottoms: 'jorts-knee', head: 'bandana' }), look: look({ skin: 4, hair: 'long', hairColor: 'black', beard: 'big', height: 186 }) },
  Pinion: { kit: kit({ top: 'tee-mustard', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 1, hair: 'bun', hairColor: 'ginger', height: 160 }) },
  'Mr. Purcell': { kit: kit({ top: 'wool-sweater', bottoms: 'cords', head: 'mill-cap' }), look: look({ skin: 1, hairColor: 'grey', beard: 'full', height: 165 }) },
  Odie: { kit: kit({ top: 'tee-sky', bottoms: 'jorts-black' }), look: look({ skin: 5, hairColor: 'black', height: 174 }) },
  Lorna: { kit: kit({ top: 'tee-cream', bottoms: 'cords' }), look: look({ skin: 3, hair: 'bun', hairColor: 'brown', height: 168 }) },
  Wes: { kit: kit({ top: 'wool-sweater', bottoms: 'cords' }), look: look({ skin: 2, hairColor: 'brown', beard: 'full', height: 180 }) },
  ...two.FOLK2, ...three.FOLK3, ...four.FOLK4, ...five.FOLK5, ...crew.FOLK6,
  Tobin: { kit: kit({ top: 'wool-sweater', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 4, hairColor: 'black', height: 177 }) },
};

// ---- The bike you start on: one gear, and to stop you pedal backwards ----
const PLAIN = { rearMech: 'none', frontMech: 'none', cranks: 'kite-delta-cranks', tyres: 'kenda-small-block-eight', hubs: 'nabenwerk-feierabend', shifters: 'none', frontShifter: 'none', brakes: 'none', levers: 'none' };
export const FRAMES = [
  { id: 'schwinn-high-sierra-86', say: 'Long, low, goes straight. Goes straight even when you don’t want it to.' },
  { id: 'w-porch-light', say: 'Easy to get on. My aunt had one. It might be that one.' },
  { id: 'univega-alpina-pro-90', say: 'The quick one. It’s been in the pile since before the pile.' },
  { id: 'miyata-ridge-runner-87', say: 'It came in a crate of melons. Nobody asked for the melons, either.' },
  { id: 'kona-lava-dome-92', say: 'Painted to look hot. It isn’t. I checked.' },
  { id: 'gary-fisher-tassajara-95', say: 'You’ll lose it in long grass. We did, twice.' },
  { id: 'specialized-rockhopper-91', say: 'The dog won’t let anybody take that one. The dog’s out.' },
  { id: 'diamondback-apex-89', say: 'It was in a play. It was the horse.' },
];
export const firstBike = frame => normalise({ ...reframed({ ...STOCK, ...PLAIN }, frame), frame });
// The pile outside the shed: any three. Each is on the bike the moment you pick it.
export const PICKS = 3;
export const PILE = [
  { s: 'brakes', id: 'mafac-cantilever', label: 'Hand brakes', say: 'So you can stop on purpose' },
  { s: 'tyres', id: 'tioga-psycho', label: 'Big knobby tires', say: 'For mud, and for the noise' },
  { s: 'bars', id: 'raleigh-north-road', label: 'Sit-up bars', say: 'You can see over hedges' },
  { s: 'saddle', id: 'brooks-b67', label: 'A saddle with springs', say: 'It squeaks when you’re happy' },
  { s: 'cargo', id: 'thistledown-peach-basket', label: 'A basket', say: 'It still smells of peaches' },
  { s: 'bottle', id: 'goodenough-cage', label: 'A bottle and its cage', say: 'Fill it anywhere' },
  { s: 'bell', id: 'swann-lid-bell', label: 'A bell', say: 'Somebody’s teapot is missing this' },
];
export const partOf = o => PARTS[o.s].find(p => p.id === o.id);
// Puts a part on, and keeps what came off. Returns the new build.
export function fit(state, s, id, c = 0.8) {
  const next = withPart(state.build, s, id);
  if (!(id in state.owned[s])) gain(state, s, id, c);
  for (const [k, v] of Object.entries(next)) if (typeof v === 'string' && v !== 'none' && PARTS[k]?.some(p => p.id === v)) state.owned[k][v] ??= c;      // the levers that brakes come with, and the like
  return state.build = next;
}
export const fits = (state, s, id) => !why(s, PARTS[s].find(p => p.id === id), state.build);

// ---- Your two friends, and what they ride ----
export const BIKES = {
  Hank: { build: hanks('cruiser'),
    say: 'New bars! I’m not wrapping them till I’m sure.', lend: 'The levers don’t click. You just decide. It’s the only thing I’m quick at.', note: 'Swept-back bars with no tape, three rings, and no clicks' },
  Pinion: { build: pinions('one'),
    say: 'One gear. It’s the right one.', lend: 'Pedal. That’s all of it. There’s a biscuit in the basket.', note: 'One gear, fat tires, a basket, and a very soft saddle' },
};

// Packed for the trip, as they stand about in Clearanceville: nothing on them you could borrow.
const PACKED = { Hank: { seatbag: 'revelate-viscacha', framebag: 'revelate-tangle', cargo: 'revelate-sweetroll' }, Pinion: { seatbag: 'carradice-camper', framebag: 'revelate-tangle' } };
export const loaded = who => Object.entries(PACKED[who]).reduce((b, [s, id]) => withPart(b, s, id), BIKES[who].build);

// For the way home.
export const BIKES5 = {
  Hank: { build: hanks('cruiser'), say: 'My first bars! I tipped them up a tiny bit. That was it. That was all it was.', lend: 'Go on. I’m not changing a thing.', note: 'Same bike, and the same bars as the first day' },
  Pinion: { build: pinions('twelve'), say: 'I stopped counting. I just click.', lend: 'There’s still a biscuit. It’s a different biscuit.', note: 'Same bike. One ring, twelve gears, one lever' },
};

// ---- Places. Clearanceville, then Spindle Creek ----
export const HOME = { pile: { x: -53, z: -115.6 }, Hank: { x: -55.4, z: -114.6, a: 2.6 }, Pinion: { x: -50.4, z: -115.2, a: -2.7 }, bikes: [[-57.8, -114.8, 0.5], [-48.6, -116.4, -0.6]] };
export const CAMP = { x: 590, z: 628, tents: [[-4.6, -1.4, 1.2], [-2.6, -5, 0.45]], seats: { Hank: [-1.7, 0.7], Pinion: [0.6, -1.8] }, bikes: [[4.6, -1.6, 2.2], [3.4, -4, 2.5]] };
export const MORNING = { x: 972, z: -924.5, start: { x: 974, z: -929.4, heading: -1.54 }, tents: [[4.4, 2.4, -1.2], [1.4, 4.8, -0.4]], stand: { Hank: [-3.2, -1.6], Pinion: [-1.4, 1.2] } };
export const DOWN = [[968, -929.3], [400, -941], [192, -330], [138, 96], [180, 185]], ENDS = { x: 180, z: 185 }, ARRIVED = [[187, 191.5], [189.6, 191]];
export const DOWN_SAID = [
  ['Pinion', 'That’s all Spindle Creek. All of it.'], ['Hank', 'Don’t pedal. See how far it goes. Or pedal.'], ['Pinion', 'There’s a woman down there who only does wheels.'], ['Hank', 'I could true wheels all day. Quarter turn. Was that too much? Quarter turn back.'], ['Hank', 'Is that a cow or a shed?'],
  ['Pinion', 'Cow.'], ['Hank', 'How’s my bike? Should it have been silver?', 'Hank'], ['Pinion', 'You’re smiling. Good.', 'Pinion'], ['Hank', 'I can smell the feed mill. Or it’s me.'],
];

// ---- Jobs: short, silly, and they can't be failed ----
export const JOBS = [
  { id: 'cake', who: 'Lorna', at: { x: -88, z: -132, a: 0.6 }, to: { x: 243.5, z: 33.5, a: -2.4 }, meet: 'Tobin', title: 'Take the wedding cake to the river', near: 'Lorna has a cake and no car',
    ask: 'It’s four layers. They’re getting married at the river. They’ll take whatever arrives.', on: 'It’s on the back. Don’t look at it. It knows.',
    done: ['All four! Nobody’s ever seen the bottom one!', 'Three layers. We only invited three layers of people.', 'Two. One each. That’s marriage.', 'It’s a pancake. She loves pancakes.'], pay: [8, 7, 6, 6].map(quest) },
  { id: 'kite', who: 'Odie', at: { x: 125.5, z: -59.2, a: -2 }, title: 'Ride past Odie, fast, so the kite goes up', near: 'Odie sells kites. There’s no wind',
    ask: 'I need a photo of it flying, and there’s no wind. Ride past me at 18. Be the wind.', slow: 'It twitched! A bit more wind!', done: 'Got it! You’re in it. You’re a smear.', pay: quest(5), fast: 18 / 2.23694, r: 9 },
  { id: 'cat', who: 'Wes', at: { x: -66, z: -96, a: 0.4 }, title: 'Ask the cat which saddle is best', near: 'Wes has three saddles and a cat',
    ask: 'I make saddles. Waldo tests them. He won’t do it if I’m the one asking.', done: 'The box. It’s always the box. Take a saddle, I can’t sell these now.', pay: quest(4),
    seats: [{ id: 'birchall-wren-saddle-green', say: 'Waldo looks at it. He looks at you.' }, { id: 'porch-homestead-saddle', say: 'Waldo kneads it, twice, and gets off.' }, { id: 'thistledown-meadow-saddle-rust', say: 'Waldo sits. Everybody holds their breath. He leaves.' }], box: 'Waldo gets in the box they came in.' },
  { id: 'race', who: 'Mr. Purcell', at: { x: 5.5, z: -115.6, a: 2.6 }, from: { x: 4, z: -120 }, to: { x: 152, z: -38.5 }, title: 'Race Mr. Purcell to the river', near: 'Mr. Purcell, 84, wants a race',
    ask: 'I’m 84. To the river. Loser’s old.', off: 'Go! I said go already!', done: ['What kept you? I’ve had an ice cream.', 'There’s a bus. Nobody ever asks about the bus.'], pay: quest(6), pace: 5.2 },
];
export const jobFor = id => JOBS.find(j => j.id === id);

// ---- Bikes left in the woods between town and the tower: one thing off each, or the frame ----
export const DEAD = [
  { id: 'oak', x: 262, z: 151, a: 0.3, tree: [260, 151], build: rig({ frame: 'ross-mt-hood-85', tyres: 'panaracer-dart', bars: 'swann-promenade-bar', saddle: 'brooks-b17-brown', cargo: 'none' }), take: [['bars'], ['saddle'], ['cranks'], ['frame']], say: 'It’s been here so long the tree has an opinion about it.' },
  { id: 'river', x: 194.6, z: -29.9, a: 1.2, tree: [194.2, -31.3], build: rig({ frame: 'marin-pine-mountain-90', tyres: 'panaracer-fire-xc', brakes: 'suntour-xc-pro-canti', levers: 'suntour-xc-pro-levers' }), take: [['tyres'], ['brakes', 'levers'], ['rims'], ['frame']], say: 'There’s a note on it. It says BACK IN FIVE MINUTES, and then a year.' },
  { id: 'ridge', x: 604.6, z: 551.3, a: 2, tree: [604.9, 549.8], build: rig({ frame: 'salsa-ala-carte-91', saddle: 'selle-san-marco-rolls', pedals: 'suntour-xc-ii', stem: 'kalloy-quill' }), take: [['saddle'], ['hubs'], ['bars'], ['frame']], say: 'Somebody rode it all the way up here, and then walked home happy.' },
].map(q => ({ map: 'ridgegap', ...q })).concat(three.DEAD3, four.DEAD4);
// ---- The two nights and the two mornings, by map ----
const line = { leg: 1, camp: CAMP, steps: ['town', 'camp', 'fire', 'wake'], next: 'driftless', hello: ['Hank', 'There you are!'], sit: 'Hank: “You made it! Is that the same bike?” Pinion: “It’s a better bike.” Hank: “If you saw the Echelon, man, would you believe it?” You: “I’d want to ride it first.”', sleep: 'The fire goes out by itself.', goal: 'When you feel like it: camp at the fire tower' };
export const NIGHTS = { ridgegap: line, driftless: { leg: 2, camp: two.CAMP2, steps: ['done', 'camp2', 'fire2', 'wake2'], next: 'strade', hello: ['Pinion', 'In here. It’s dry. Most of it.'], sit: 'Pinion: “They took the trains away and left the hole.” Hank: “HELLO.” Pinion: “Don’t.” Hank: “It said hello back.”', sleep: 'It drips. You get as far as forty.', goal: 'When you feel like it: camp in the old tunnel', dark: true },
  strade: { leg: 3, camp: three.CAMP3, steps: ['done2', 'camp3', 'fire3', 'wake3'], next: 'redwood', host: 'Ilde', hello: ['Hank', 'Over here! There’s a boat! And a person!'], sit: 'Ilde: “I go out at four. You can sleep aboard. I’ll put you off wherever I turn round.” Hank: “Where’s that?” Ilde: “Depends on the fish.” Pinion: “Good.”', sleep: 'It rocks. Somewhere around four, it hums.', goal: 'When you feel like it: camp by the boat', wake: 8, ahead: 'You might wake up somewhere else' },
  highland: { leg: 5, camp: five.CAMP5, steps: ['done4', 'camp5', 'fire5', 'wake5'], next: 'ridgegap', host: 'Una', only: H => H.jobs.una === 'done', hello: ['Hank', 'Up here! There’s no more up! I looked!'], sit: 'Pinion: “That’s everywhere we’ve been.” Hank: “Which one’s home?” Pinion: “The one with a hill on it.”', met: 'Una: “I’m doing it! I’m a mile and a half round the world!” Hank: “How is it?” Una: “Big! I stopped for lunch.”', sleep: 'There’s a town a long way down, with its lights on. One of them might be ours.', goal: 'When you feel like it: camp up on the pass', wake: 10.8, ahead: 'Tomorrow’s all downhill, and then it’s home' },
  redwood: { leg: 4, camp: four.CAMP4, steps: ['done3', 'camp4', 'fire4', 'wake4'], next: 'highland', stay: true, hello: ['Pinion', 'Over here. Lagoon. Plane.'], sit: 'Hank: “Whose plane is that?” Pinion: “The note says back Thursday.” Hank: “What’s today?” Pinion: “Monday.”', sleep: 'It knocks on the bank all night, very quietly.', goal: 'When you feel like it: camp by the lagoon', wake: 10.8, ahead: 'Nobody’s using the plane till Thursday' } };
export const DAWNS = {
  driftless: { steps: ['wake', 'down', 'done'], camp: MORNING, way: DOWN, ends: ENDS, there: ARRIVED, said: DOWN_SAID, goal: 'Ride down into Spindle Creek', hi: 'Pinion: “I was on the Echelon last night. You go left at a rock.” Hank: “I knew it! Is this it?” Pinion: “No.” You: “You were asleep. I heard you.”', talk: 'Hank: “Six shops here, too. Which one’s first?” Pinion: “The close one.”', card: ['Spindle Creek', 'Six bike shops, and four people who need something. When you feel like it, the way on is the old railway tunnel, west of town.'] },
  strade: { steps: ['wake2', 'down2', 'done2'], camp: two.MORNING2, way: two.DOWN2, ends: two.ENDS2, there: two.ARRIVED2, said: two.DOWN2_SAID, goal: 'Ride to the hill town', mound: true, hi: 'Hank: “I had it too, man! A little bridge! Or was that just a dream?” Pinion: “Bridge. Good.” You: “You two talk about it all day. Of course you did.” Hank: “So is this it?” Pinion: “No.”', talk: 'Hank: “Two bike shops on one street. Which one?” Pinion: “Both. They don’t talk to each other.” Hank: “The shops?” Pinion: “No hurry.”', card: ['Monte Cassetta', 'Four bike shops, counting the bar, and three people who need something. When you feel like it, there’s a fishing boat down on the south shore.'] },
  redwood: { steps: ['wake3', 'down3', 'done3'], camp: three.MORNING3, way: three.DOWN3, ends: three.ENDS3, there: three.ARRIVED3, said: three.DOWN3_SAID, goal: 'Ride in under the big trees', go: 'ride in', hi: 'Ilde: “This is you. I’ve got fish to see.” Pinion: “I had the rock again. Same rock.” You: “Huh.” Hank: “Is this it?” Pinion: “It’s trees.”', talk: 'Hank: “It’s so quiet.” Pinion: “It was.” Hank: “Four bike shops! One’s in a tree!” Pinion: “No hurry.”', card: ['Tallstem', 'Four bike shops, one of them inside a tree, a tree that’s cold, a boat that’s lost, and a lookout who can’t get down. When you feel like it, there’s a lagoon up north, under the lighthouse.'] },
  highland: { steps: ['wake4', 'down4', 'done4'], camp: { ...four.ENDS4, start: { ...four.ENDS4, heading: 0 }, tents: [], stand: {} }, way: four.DOWN4, ends: four.ENDS4, there: four.ARRIVED4, fly: true, said: [], goal: 'Ride to Kilbrae', hi: '', talk: 'Hank: “Six bike shops, and one’s a boat! Is this it?” Pinion: “No. It’s going to rain.” Hank: “When?” Pinion: “No hurry.”', card: ['Loch Ring', 'Six bike shops, a wet dog, a monster who’s late, a cow with good hearing, a fork, and Una, who is nearly leaving. When you feel like it, camp up on the high pass.'] },
  ridgegap: { steps: ['wake5', 'down5', 'done5'], camp: five.MORNING5, way: five.DOWN5, ends: five.ENDS5, there: five.ARRIVED5, said: five.DOWN5_SAID, goal: 'Ride down off the ridge', over: { x: -53, y: 34, z: -118, ex: -204, ez: -481 }, hi: 'You: “There’s a bend. You don’t brake.” Hank: “You had it too?” You: “Oh my god. It’s real.” Hank: “It snowed! Is this it?” Pinion: “That’s our street.”', talk: 'Hank: “Who’s that? What’s she got?” Pinion: “That frame was in our pile.”' },
  bridges: { steps: ['wake6', 'down6', 'road'], camp: six.MORNING6, way: six.DOWN6, ends: six.ENDS6, over: null, town: six.TOWN6, there: six.ARRIVED6, said: six.DOWN6_SAID, goal: 'Go for a ride', go: 'go for a ride', road: true, hi: 'Hank: “Is this it?” Pinion: “It’s Old Chainstay.” Hank: “I know. I just like asking.” You: “Where are we going?” Pinion: “For a ride.”', talk: '', card: [] },
};
// ---- In each town, while you are busy: Hank and Pinion ask somebody how to get to the island ----
// Finn, 2027-01-02: "what if you get clues from every town on how to get there". One clue a town. It is the way you go next, and it is always wrong.
// With it a tip about the bike for that way, and never more than that: nothing is locked. Who answers is at the door of a shop, or at `at`.
export const ASKED = {
  ridgegap: { who: 'Minna', said: 'Hank: “Have you heard about the Echelon?” Minna: “You can see it from the fire tower. On a clear morning.” Hank: “Have you seen it?” Minna: “I’m not up in the mornings.” Pinion: “Tower.”' },
  driftless: { who: 'Ottoline', said: 'Hank: “Do you know a way to the Echelon? Everybody says it isn’t there.” Ottoline: “The old tunnel. It comes out somewhere different every time.” Pinion: “Tunnel.” Ottoline: “Ride something wide. And wear a shirt you don’t love.”' },
  strade: { who: 'Lucio', said: 'Hank: “Do you know a way to the Echelon? Or is it silly to ask?” Lucio: “Go with Ilde. Nobody takes a boat further out.” Pinion: “Boat.” Lucio: “Bring fat tires. Wherever it is, it has roots.”' },
  redwood: { who: 'Wynn', at: three.JOBS3.find(j => j.who === 'Wynn').at, said: 'Hank: “We’ve tried a tunnel and a boat.” Wynn: “You’d have to fly.” Hank: “We tried that first.” Pinion: “Again, then.” Wynn: “Take a low gear. And socks. I have socks.”' },
  highland: { who: 'Merrin', said: 'Hank: “Is there any way we haven’t tried?” Merrin: “Over the high pass. Nobody’s ever come back and said it isn’t.” Pinion: “Pass.” Hank: “There’s snow on it. Can you ride on snow?” Merrin: “With studs. Or with a lot of falling off.”' },
};
// ---- The co-op house: the first place to look in on a new island, and what one of them says there ----
export const HOUSE = { driftless: ['Pinion', 'Your bikes all came over. Pick one.'], strade: ['Hank', 'I gave Pinion a second ring. Two by one! Or should it be three by one?'], redwood: ['Pinion', 'One ring again. Seven in the back. The big one’s for that hill.'], highland: ['Hank', 'Pinion’s got twelve gears and one lever. He just clicks! One way, easier. The other way, harder!'] };
// ---- The save, and the rules ----
export const STEPS = ['frame', 'pile', 'plan', 'town', 'camp', 'fire', 'wake', 'down', 'done', 'camp2', 'fire2', 'wake2', 'down2', 'done2', 'camp3', 'fire3', 'wake3', 'down3', 'done3', 'camp4', 'fire4', 'wake4', 'down4', 'done4', 'camp5', 'fire5', 'wake5', 'down5', 'done5', 'end', 'wake6', 'down6', 'road', 'echelon'];      // 'done' is the stay at Spindle Creek: the first leg's saves stop there, and go on from it
const at = (H, s) => STEPS.indexOf(H.step) >= STEPS.indexOf(s);
export const fresh = () => ({ step: 'frame', picks: [], jobs: {}, dead: {}, lent: null, mine: null });
export function begin(state) {
  if (state.hurry) return false;
  state.hurry = { ...fresh(), lost: 'gone' }; state.build = firstBike(FRAMES[0].id);
  for (const o of Object.values(state.owned)) for (const id in o) delete o[id];      // emptied where they are: the housings share one pile, and the bags
  for (const s in state.owned) if (PARTS[s]?.some(p => p.id === state.build[s]) && state.build[s] !== 'none') state.owned[s][state.build[s]] = 0.6;
  state.caps = 0; state.clock = 10; state.year = 6.6;           // a dry morning in September
  return true;
}
export function pickFrame(state, id) {
  const H = state.hurry, old = state.build.frame; state.build = firstBike(id); delete state.owned.frame[old];
  for (const [k, v] of Object.entries(state.build)) if (typeof v === 'string' && v !== 'none' && state.owned[k]) state.owned[k][v] ??= 0.6;
  H.pile = FRAMES.map(f => f.id).filter(f => f !== id); H.step = 'pile';
}
export function pickPart(state, i) { const H = state.hurry, o = PILE[i]; if (H.picks.includes(i) || H.picks.length >= PICKS) return false; H.picks.push(i); fit(state, o.s, o.id); if (H.picks.length === PICKS) H.step = 'plan'; return true; }
// Who rides what: new bikes come out at each camp. Arvid is there if you built him one. camped: what they have at the camp of a leg.
export const bikeOf = (H, who) => who === arrive.WHOSE ? arrive.LENT : who === 'Arvid' ? { ...two.ARVID, build: two.arvids(H.arvid) } : (at(H, 'camp5') ? BIKES5 : at(H, 'camp4') ? four.BIKES4 : at(H, 'camp3') ? three.BIKES3 : at(H, 'camp2') ? two.BIKES2 : BIKES)[who];
export const camped = (H, who, leg) => who === 'Arvid' ? bikeOf(H, who) : [BIKES, two.BIKES2, three.BIKES3, four.BIKES4, BIKES5][leg - 1][who];
export const friends = H => ['Hank', 'Pinion', ...(at(H, 'done') && H.jobs.arvid === 'done' ? ['Arvid'] : [])];
// A night is over: they ask about bikes again. Which nights are behind you is kept in H.past, by leg. (Until 2027-01-01 a part was left on a stump at each: an older save has those in H.past and H.left, and nothing reads them.)
const NOW = { Bix: 'Hank', Hetty: 'Pinion' };      // whose bike you have, or asked for, in a save from before they had these names
export function turn(H) {
  for (const k of ['lent', 'swap', 'asked']) H[k] = NOW[H[k]] ?? H[k];
  if (H.first) { H.past = { 1: H.first }; delete H.first; }      // a save from when there were two legs
  const leg = ['done', 'done2', 'done3', 'done4', 'done5'].indexOf(H.step) + 1; if (!leg || H.past?.[leg]) return;
  (H.past ??= {})[leg] = {}; delete H.stump; delete H.gave; delete H.asked; delete H.swap;
}
// The later legs' jobs, and where each wants you now.
export const LATER = [...two.JOBS2, ...three.JOBS3, ...four.JOBS4], aim = (j, H) => (four.JOBS4.includes(j) ? four : three.JOBS3.includes(j) ? three : two).aim(j, H);
// A job is done, and true the first time only: what it pays hangs on this (Finn, 2027-01-01, suddenly with 3,000 caps: the kite was asking on every frame of its own scene).
export function finish(H, id) { if (H.jobs[id] === 'done') return false; H.jobs[id] = 'done'; return true; }
export function borrow(state, who) { const H = state.hurry; H.mine = structuredClone(state.build); H.lent = who; state.build = structuredClone(bikeOf(H, who).build); }
export function giveBack(state) { const H = state.hurry; if (!H.lent) return null; const who = H.lent; state.build = H.mine; H.mine = H.lent = null; return who; }
export const nameOf = (s, id) => title(PARTS[s].find(p => p.id === id));
// Where Hank and Pinion stand in a town.
const townOf = map => map === 'ridgegap' ? HOME : Object.fromEntries(['Hank', 'Pinion'].map((w, i) => [w, { x: DAWNS[map]?.there[i][0], z: DAWNS[map]?.there[i][1] }]));
// The line at the top: { goal, progress, target }.
export function goal(state, map) {
  const H = state.hurry, at = p => ({ x: p.x, z: p.z }), g = (goal, target, progress = '') => ({ goal, progress, target });
  const on = JOBS.find(j => H.jobs[j.id] === 'on'), on2 = LATER.find(j => j.map === map && H.jobs[j.id] === 'on'), c = crew.aim(H, map, townOf(map));
  if (map === 'ridgegap' && STEPS.indexOf(H.step) < STEPS.indexOf('wake5')) {
    if (H.step === 'frame' && H.air === 'down') return g(arrive.GOAL.down, at(arrive.STOP)); if (H.step === 'frame' && H.air === 'tow') return g(arrive.GOAL.tow, at(HOME.pile));
    if (H.step === 'frame') return g('Pick a frame out of the pile', at(HOME.pile));
    if (H.step === 'pile') return g('Pick three things off the pile', at(HOME.pile), ` (${H.picks.length}/${PICKS})`);
    if (H.step === 'plan') return g('Ask Pinion what the plan is', at(HOME.Pinion));
    if (on) return g(on.title, at(on.to ?? on.at));
    if (H.step === 'town' && H.lap === 'ask') return g('Round the block with Hank and Pinion', at(HOME.Pinion));
    if (c) return g(c.goal, at(c), c.progress);
    if (H.step === 'town' && ready.goal(state)) { const r = ready.goal(state), W = WORKSHOPS.filter(w => w.kind).sort((a, b) => Math.hypot(a.x - HOME.pile.x, a.z - HOME.pile.z) - Math.hypot(b.x - HOME.pile.x, b.z - HOME.pile.z))[0]; return { ...g(r.goal, W && at(W), r.progress), note: r.note }; }
    if (H.step === 'town') return g('When you feel like it: camp at the fire tower', at(CAMP));
    if (H.step === 'camp') return g('Sit down at the fire', at(CAMP));
    if (H.step === 'fire') return g('Go to sleep when you like', at(CAMP));
    return null;
  }
  if (H.step === 'end' && map === 'ridgegap') return g(six.TRAIN.goal, { x: five.ARRIVED5[0][0], z: five.ARRIVED5[0][1] }); if (map === 'bridges' && H.step === 'road') return g(six.KNOWN, at(six.CORNER));
  const D = DAWNS[map], N = NIGHTS[map]; if (H.step === 'done5' && map === 'ridgegap') { const a = five.aim(H); return g(a.goal, at(a), a.progress); } if (D && D.steps.slice(0, 2).includes(H.step)) return g(fork.goal ?? D.goal, D.ends);
  if (on2) { const a = aim(on2, H); return g(a.goal, at(a), a.progress); }
  if (HOUSE[map] && H.step === D.steps[2] && H.house && !H.house[map]) return { ...g('Look in at the co-op house', at(GARAGE)), note: 'A bed, a stand, and all your bikes. There’s one on every island.' };
  if (c) return g(c.goal, at(c), c.progress);
  if (!N) return null;
  const n = N.steps.indexOf(H.step), C = N.camp;
  return n === 0 ? g(N.goal, at(C)) : n === 1 ? g('Sit down at the fire', at(C)) : n === 2 ? g('Go to sleep when you like', at(C)) : null;
}
export function missions(state, map) {
  const H = state.hurry, out = [], g = goal(state, map);
  if (g) out.push({ id: 'hurry', group: 'No Hurry', title: `${g.goal}${g.progress}`, note: g.note ?? '', at: g.target });
  if (map === 'ridgegap' && STEPS.indexOf(H.step) >= 3) for (const j of JOBS) if (H.jobs[j.id] !== 'done') { const on = H.jobs[j.id] === 'on'; if (!on || g?.goal !== j.title) out.push({ id: `hurry:${j.id}`, group: 'Jobs', title: on ? j.title : j.near, note: `${[j.pay].flat()[0]} caps`, at: on ? j.to ?? j.at : j.at }); }
  if (at(H, { driftless: 'done', redwood: 'done3', highland: 'done4' }[map] ?? 'plan')) for (const j of LATER) if (j.map === map && H.jobs[j.id] !== 'done') { const a = aim(j, H); if (g?.goal !== a.goal) out.push({ id: `hurry:${j.id}`, group: 'Jobs', title: a.goal, note: `${j.pay} caps`, at: { x: a.x, z: a.z } }); }
  // What Hank and Pinion have going, and the way on, whatever the line at the top is about.
  const s = crew.schemeOn(map), N = NIGHTS[map];
  if (s && crew.here(H, map)) {
    if (H.jobs[s.id] !== 'done') { const on = H.jobs[s.id] === 'on', a = on ? crew.aim({ ...H, lost: null }, map, townOf(map)) : { ...townOf(map)[s.who], goal: s.near }; if (g?.goal !== a.goal) out.push({ id: `hurry:${s.id}`, group: 'Jobs', title: a.goal, note: `With ${s.both ? 'both of them' : s.who} · ${s.pay} caps`, at: { x: a.x, z: a.z } }); }
    if (H.lost === 'gone' && map === crew.LOST.map && g?.goal !== crew.LOST.goal) out.push({ id: 'hurry:lost', group: 'No Hurry', title: crew.LOST.goal, note: '', at: { x: crew.LOST.x, z: crew.LOST.z } });
    if (N && g?.goal !== N.goal) out.push({ id: 'hurry:on', group: 'No Hurry', title: N.goal, note: 'The way on, whenever you like', at: { x: N.camp.x, z: N.camp.z } });
  }
  return out;
}
