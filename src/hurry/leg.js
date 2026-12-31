// No Hurry's first leg (docs/no-hurry.md, ?hurry only): Clearanceville, the night by the fire tower, and the ride down into Spindle Creek. Who, where, what is said and the rules; play.js draws and runs it.
// Finn, 2026-12-31: "make the jobs to get money plentiful and silly and simple"; "like you go over a mountain pass that's on the far top of one map, sleep, and then the next map is over the pass and you ride downhill";
// "a cool part on a stump ... this is for you". Everything is open from the first minute: `step` only says what the line at the top is about. Every name, line, place and price is Claude's.
import { quest } from '../pay.js';
import { STOCK, PARTS, normalise, withPart, why, reframed, title } from '../catalogue.js';
import { gain, lose } from '../spares.js';
import { binnable } from '../garage.js';

const kit = o => ({ head: 'none', socks: 'darn-tough', shoes: 'boots', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
export const FOLK = {
  Bix: { kit: kit({ top: 'flannel-green', bottoms: 'jorts-knee', head: 'mill-cap' }), look: look({ skin: 4, hairColor: 'black', height: 186 }) },
  Hetty: { kit: kit({ top: 'tee-mustard', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 1, hair: 'bun', hairColor: 'ginger', height: 160 }) },
  'Mr. Purcell': { kit: kit({ top: 'wool-sweater', bottoms: 'cords', head: 'mill-cap' }), look: look({ skin: 1, hairColor: 'grey', beard: 'full', height: 165 }) },
  Odie: { kit: kit({ top: 'tee-sky', bottoms: 'jorts-black' }), look: look({ skin: 5, hairColor: 'black', height: 174 }) },
  Lorna: { kit: kit({ top: 'tee-cream', bottoms: 'cords' }), look: look({ skin: 3, hair: 'bun', hairColor: 'brown', height: 168 }) },
  Wes: { kit: kit({ top: 'wool-sweater', bottoms: 'cords' }), look: look({ skin: 2, hairColor: 'brown', beard: 'full', height: 180 }) },
  Tobin: { kit: kit({ top: 'wool-sweater', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 4, hairColor: 'black', height: 177 }) },
};

// ---- The bike you start on: one gear, and to stop you pedal backwards ----
const PLAIN = { rearMech: 'none', frontMech: 'none', cranks: 'kite-delta-cranks', tyres: 'kenda-small-block-eight', hubs: 'nabenwerk-feierabend', shifters: 'none', frontShifter: 'none', brakes: 'none', levers: 'none' };
export const FRAMES = [
  { id: 'schwinn-high-sierra-86', say: 'Long, low, goes straight. Goes straight even when you don’t want it to.' },
  { id: 'w-porch-light', say: 'Easy to get on. My aunt had one. It might be that one.' },
  { id: 'univega-alpina-pro-90', say: 'The quick one. It’s been in the pile since before the pile.' },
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
const rig = o => normalise({ ...reframed({ ...STOCK, ...o }, o.frame), ...o });
export const BIKES = {
  Bix: { build: rig({ frame: 'kona-explosif-93', tyres: 'wtb-velociraptor', brakes: 'paul-motolite-purple', levers: 'paul-canti-lever-purple', bars: 'answer-hyperlite', grips: 'kuma-paw-grips-red', saddle: 'wtb-sst' }),
    say: 'Purple brakes. I ate rice for a month.', lend: 'Brake late. Later than that.', note: 'Purple brakes, big tires, all the gears' },
  Hetty: { build: rig({ frame: 'w-long-acre', tyres: 'schwalbe-fat-frank', bars: 'tsuru-moon-viewing-bar', saddle: 'porch-glider-saddle', cargo: 'wald-137', bell: 'crane-suzu-riten-gold', grips: 'cork' }),
    say: 'It isn’t slow. It’s looking at things.', lend: 'Sit back. It knows the way. There’s a biscuit in the basket.', note: 'Fat tires, a basket, and a very soft saddle' },
};

// ---- Places. Clearanceville, then Spindle Creek ----
export const HOME = { pile: { x: -53, z: -115.6 }, Bix: { x: -55.4, z: -114.6, a: 2.6 }, Hetty: { x: -50.4, z: -115.2, a: -2.7 }, bikes: [[-57.8, -114.8, 0.5], [-48.6, -116.4, -0.6]] };
export const CAMP = { x: 590, z: 628, tents: [[-4.6, -1.4, 1.2], [-2.6, -5, 0.45]], seats: { Bix: [-1.7, 0.7], Hetty: [0.6, -1.8] }, stump: [3.4, 3.2], bikes: [[4.6, -1.6, 2.2], [3.4, -4, 2.5]] };
export const MORNING = { x: 972, z: -924.5, start: { x: 974, z: -929.4, heading: -1.54 }, tents: [[4.4, 2.4, -1.2], [1.4, 4.8, -0.4]], stand: { Bix: [-3.2, -1.6], Hetty: [-1.4, 1.2] } };
export const DOWN = [[968, -929.3], [400, -941], [192, -330], [138, 96], [180, 185]], ENDS = { x: 180, z: 185 }, ARRIVED = [[187, 191.5], [189.6, 191]];
export const DOWN_SAID = [
  ['Hetty', 'That’s all Spindle Creek. All of it.'], ['Bix', 'Don’t pedal. See how far it goes.'], ['Hetty', 'There’s a woman down there who only does wheels.'], ['Bix', 'Is that a cow or a shed?'],
  ['Hetty', 'Cow.'], ['Bix', 'How’s my bike?', 'Bix'], ['Hetty', 'You’re smiling. It does that.', 'Hetty'], ['Bix', 'Town. I can smell the feed mill.'],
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
];
// ---- The stump ----
export const STUMP = { s: 'bars', id: 'violet-dusk-bar', note: 'this is for you.' };

// ---- The save, and the rules ----
export const STEPS = ['frame', 'pile', 'plan', 'town', 'camp', 'fire', 'wake', 'down', 'done'];
export const fresh = () => ({ step: 'frame', picks: [], jobs: {}, dead: {}, left: [], lent: null, mine: null });
export function begin(state) {
  if (state.hurry) return false;
  state.hurry = fresh(); state.build = firstBike(FRAMES[0].id);
  for (const o of Object.values(state.owned)) for (const id in o) delete o[id];      // emptied where they are: the housings share one pile, and the bags
  for (const s in state.owned) if (PARTS[s]?.some(p => p.id === state.build[s]) && state.build[s] !== 'none') state.owned[s][state.build[s]] = 0.6;
  state.caps = 15; state.clock = 10; state.year = 6.6;           // a dry morning in September
  return true;
}
export function pickFrame(state, id) {
  const H = state.hurry, old = state.build.frame; state.build = firstBike(id); delete state.owned.frame[old];
  for (const [k, v] of Object.entries(state.build)) if (typeof v === 'string' && v !== 'none' && state.owned[k]) state.owned[k][v] ??= 0.6;
  H.pile = FRAMES.map(f => f.id).filter(f => f !== id); H.step = 'pile';
}
export function pickPart(state, i) { const H = state.hurry, o = PILE[i]; if (H.picks.includes(i) || H.picks.length >= PICKS) return false; H.picks.push(i); fit(state, o.s, o.id); if (H.picks.length === PICKS) H.step = 'plan'; return true; }
// What you could leave on the stump: anything spare that comes off a bike.
export const leavable = state => Object.keys(state.owned).filter(s => !['shiftHousing', 'rack', 'seatbag', 'framebag', 'stembag', 'paint'].includes(s)).flatMap(s => Object.keys(state.owned[s]).filter(id => PARTS[s]?.some(p => p.id === id) && binnable(state, s, id)).map(id => [s, id]));
export function leave(state, s, id) { const c = lose(state, s, id); state.hurry.left.push([s, id, c]); }
export function borrow(state, who) { const H = state.hurry; H.mine = structuredClone(state.build); H.lent = who; state.build = structuredClone(BIKES[who].build); }
export function giveBack(state) { const H = state.hurry; if (!H.lent) return null; const who = H.lent; state.build = H.mine; H.mine = H.lent = null; return who; }
export const nameOf = (s, id) => title(PARTS[s].find(p => p.id === id));
// The line at the top: { goal, progress, target }.
export function goal(state, map) {
  const H = state.hurry, at = p => ({ x: p.x, z: p.z }), g = (goal, target, progress = '') => ({ goal, progress, target });
  const on = JOBS.find(j => H.jobs[j.id] === 'on');
  if (map === 'ridgegap') {
    if (H.step === 'frame') return g('Pick a frame out of the pile', at(HOME.pile));
    if (H.step === 'pile') return g('Pick three things off the pile', at(HOME.pile), ` (${H.picks.length}/${PICKS})`);
    if (H.step === 'plan') return g('Ask Hetty what the plan is', at(HOME.Hetty));
    if (on) return g(on.title, at(on.to ?? on.at));
    if (H.step === 'town') return g('When you feel like it: camp at the fire tower', at(CAMP));
    if (H.step === 'camp') return g('Sit down at the fire', at(CAMP));
    if (H.step === 'fire') return H.stump ? g('Go to sleep when you like', at(CAMP)) : g('See what’s on the stump', { x: CAMP.x + CAMP.stump[0], z: CAMP.z + CAMP.stump[1] });
    return null;
  }
  if (H.step === 'wake' || H.step === 'down') return g('Ride down into Spindle Creek', ENDS);
  return null;
}
export function missions(state, map) {
  const H = state.hurry, out = [], g = goal(state, map);
  if (g) out.push({ id: 'hurry', group: 'No Hurry', title: `${g.goal}${g.progress}`, note: '', at: g.target });
  if (map === 'ridgegap' && STEPS.indexOf(H.step) >= 3) for (const j of JOBS) if (H.jobs[j.id] !== 'done') { const on = H.jobs[j.id] === 'on'; if (!on || g?.goal !== j.title) out.push({ id: `hurry:${j.id}`, group: 'Jobs', title: on ? j.title : j.near, note: `${[j.pay].flat()[0]} caps`, at: on ? j.to ?? j.at : j.at }); }
  return out;
}
