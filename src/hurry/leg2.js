// No Hurry's second leg (docs/no-hurry.md, ?hurry only): a stay at Spindle Creek, a night in the old railway tunnel, and the ride over to Monte Cassetta. Who, where, what is said and the rules, as leg.js has them for the first;
// creek.js draws and runs the jobs, play.js the nights and the rides. Every name, line, place and number is Claude's; Finn has asked for "silly and simple" jobs and "side quests all over, some more developed than others" (2026-12-31).
import { quest } from '../pay.js';
import { PARTS, withPart, why, title } from '../catalogue.js';
import { rig, kit, look } from './kit.js';

export const FOLK2 = {
  Gunhild: { kit: kit({ top: 'flannel-red', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 1, hair: 'bun', hairColor: 'grey', height: 158 }) },
  Ragna: { kit: kit({ top: 'tee-cream', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 3, hair: 'ponytail', hairColor: 'blond', height: 178 }) },
  Halvor: { kit: kit({ top: 'thermal', bottoms: 'cords', head: 'mill-cap' }), look: look({ skin: 2, hairColor: 'brown', beard: 'full', height: 190 }) },
  Einar: { kit: kit({ top: 'pocket-tee-navy', bottoms: 'overalls', head: 'straw-hat', shoes: 'work-boots' }), look: look({ skin: 1, hairColor: 'grey', height: 170 }) },
  Arvid: { kit: kit({ top: 'depot-shirt', bottoms: 'work-pants', head: 'mill-cap', shoes: 'work-boots' }), look: look({ skin: 2, hairColor: 'grey', beard: 'moustache', height: 183 }) },
  Fiamma: { kit: kit({ top: 'tee-mustard', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 3, hair: 'bun', hairColor: 'black', height: 166 }) },
  Lucio: { kit: kit({ top: 'tee-faded-black', bottoms: 'work-pants', shoes: 'samba' }), look: look({ skin: 2, hair: 'buzz', hairColor: 'black', height: 181 }) },      // as trade.js has him
  Nino: { kit: kit({ top: 'ringer-red', bottoms: 'jorts-knee', shoes: 'samba' }), look: look({ skin: 3, hairColor: 'black', height: 152 }) },
};

// ---- Jobs: none can be failed ----
export const JOBS2 = [
  { id: 'ducks', map: 'driftless', who: 'Gunhild', at: { x: 236, z: 191, a: 2.6 }, from: { x: 253, z: 169 }, home: { x: 253, z: 211 }, many: 12, title: 'Get twelve ducks back to the creek', near: 'Gunhild has twelve ducks, and they’ve all gone out',
    ask: 'They walked over to see the bus. There’s no bus. Get behind them and they’ll go. Don’t ring your bell. They like it.', half: 'That’s six! Keep going! The slow one’s called Turbo!', done: 'Twelve! They’ll be back over there by Thursday. They’re ducks.', pay: quest(6) },
  { id: 'cheese', map: 'driftless', who: 'Ragna', at: { x: -157, z: -314, a: 2.6 }, way: [[-161, -319], [-259, -394], [-396, -470], [-441, -448]], to: { x: -438, z: -446, a: 0.8 }, meet: 'Halvor', title: 'Catch two wheels of cheese', near: 'Ragna has lost two wheels. Of cheese',
    ask: 'There were four on the cart. Now there’s two. They went that way. Cheese is fast!', first: 'Got one! The big one’s still going!', got: 'That’s both!', end: 'Everything stops here in the end.', done: 'I’ve been standing here since Tuesday with a cracker.', pay: quest(8) },
  { id: 'crow', map: 'driftless', who: 'Einar', at: { x: -110.5, z: -560.5, a: -1.9 }, post: { x: -107, z: -567 }, hold: 18, title: 'Be the scarecrow for a bit', near: 'Einar is washing his scarecrow',
    ask: 'He’s in the tub. Somebody has to stand there or they eat the lot. Up by the post, and don’t move.', moved: 'You moved! They saw!', done: 'He’s dry. They liked you! That’s not the job, but they liked you.', pay: quest(5) },
  { id: 'arvid', map: 'driftless', who: 'Arvid', at: { x: -115, z: -636, a: -1.2 }, stand: { x: -118, z: -634, a: 0.6 }, title: 'Build Arvid a bike', near: 'Arvid has sold tractors for forty years, and hasn’t been on a bike since school',
    ask: 'Nope. No. Not since school. Fourth grade. It was red. What would you put me on, though?', done: 'Look at that! I’m off! Tell Verlyn to mind the shop!', pay: quest(8) },
  { id: 'notes', map: 'strade', who: 'Nino', at: { x: -84, z: -184, a: 0 }, table: { x: -78.5, z: -188 }, doors: { Lucio: { x: -56.6, z: -202, a: 0 }, Fiamma: { x: -106, z: -181.5, a: 0.4 } }, title: 'Carry a word between two shops', near: 'Nino is on his break',
    ask: 'Lucio and Fiamma don’t speak. I go back and forth. I’m eleven. I want a gelato. Can you do it?',
    words: [['Fiamma', 'Lucio says his bikes weigh eleven pounds.', 'Tell him so does my cat.'], ['Lucio', 'So does her cat.', 'Tell her the window’s dirty.'], ['Fiamma', 'Your window’s dirty.', 'That’s flour. I made a cake. Tell him there’s a slice.'], ['Lucio', 'There’s a slice.', 'Of the lemon one? Tell her... tell her eight o’clock.'], ['Fiamma', 'Eight o’clock.', 'Tell him it’s a small cake. He’d better not be late.']],
    done: 'Six years I’ve done that job. You broke it in one go.', pay: quest(7) },
];

// ---- Arvid's bike: you choose, he rides it ----
export const BUILD = [
  { s: 'frame', title: 'A frame for Arvid', ids: ['w-long-acre', 'ross-mt-hood-85', 'w-taffy-pier', 'schwinn-high-sierra-86', 'w-king-ridge'], say: 'That’s got a good lean to it.' },
  { s: 'tyres', title: 'Tires', ids: ['schwalbe-fat-frank', 'tioga-psycho', 'kenda-small-block-eight', 'panaracer-dart'], say: 'Small, for a tractor.' },
  { s: 'bars', title: 'Bars', ids: ['raleigh-north-road', 'tsuru-moon-viewing-bar', 'answer-hyperlite', 'swann-promenade-bar'], say: 'I’d like to see the corn.' },
  { s: 'saddle', title: 'Something to sit on', ids: ['porch-glider-saddle', 'brooks-b67', 'brooks-b17-brown', 'wtb-sst'], say: 'I’ve sat on worse for longer.' },
  { s: 'cargo', title: 'And up front', ids: ['thistledown-peach-basket', 'wald-137', 'none'], say: 'For my sandwich.' },
];
export const arvids = picks => BUILD.reduce((b, q, i) => picks[i] == null ? b : q.s === 'frame' ? rig({ frame: picks[i], brakes: 'none', levers: 'none', cargo: 'none' }) : withPart(b, q.s, picks[i]), null);
export const choices = picks => { const q = BUILD[picks.length]; if (!q) return []; const b = q.s === 'frame' ? null : arvids(picks); return q.ids.filter(id => id === 'none' || !b || !why(q.s, PARTS[q.s].find(p => p.id === id), b)).map(id => ({ id, label: id === 'none' ? 'Nothing. He has pockets' : title(PARTS[q.s].find(p => p.id === id)) })); };

// ---- What your friends brought out for the second leg ----
export const BIKES2 = {
  Bix: { build: rig({ frame: 'w-festa', tyres: 'vittoria-terreno-dry-tan', bars: 'nitto-noodle', saddle: 'nonna-domenica-saddle', cargo: 'none' }),
    say: 'It’s from 1958. It’s older than my dad and it’s faster than my dad.', lend: 'Hold it by the bottom. It likes to be told.', note: 'An old Italian racer with dropped bars' },
  Hetty: { build: rig({ frame: 'w-paper-route', tyres: 'schwalbe-fat-frank', bars: 'swann-promenade-bar', saddle: 'brooks-b67', cargo: 'wald-137', bell: 'swann-lid-bell' }),
    say: 'Somebody threw four hundred thousand newspapers off this.', lend: 'If you see a porch, it’ll want to turn.', note: 'A paper route bike. The basket has opinions' },
};
export const ARVID = { say: 'You built it. You tell me.', lend: 'Nope. Well. Go on, then.', note: 'The one you built' };

// ---- The night in Tunnel No. 3, and the morning over Monte Cassetta ----
export const CAMP2 = { x: -219, z: 190.5, tents: [], beds: [[21, -2.9, 1.57], [24, -3, 1.5], [21.5, -7, 1.6]], seats: { Bix: [-1.9, 0.4], Hetty: [0.5, 1.9], Arvid: [1.9, 0.2] }, stump: [4.6, -0.6], bikes: [[-4.4, -1.4, 1.3], [-7, -1, 1.7], [-9.6, -1.2, 1.2]] };
export const MORNING2 = { x: 540, z: -672, a: -Math.PI / 2, start: { x: 545, z: -672, heading: -Math.PI / 2 }, tents: [], beds: [[9.5, -1.7, 1.57], [10.5, 1.7, 1.5]], stand: { Bix: [-6, -5], Hetty: [-7, 3.6], Arvid: [-3.2, 5.6] } };
export const DOWN2 = [[531, -672], [136, -834], [-170, -238], [-84, -181]], ENDS2 = { x: -84, z: -181 }, ARRIVED2 = [[-78, -176.6], [-75.4, -177], [-72.6, -176.4]];
export const DOWN2_SAID = [
  ['Hetty', 'This isn’t the end we went in.'], ['Bix', 'It’s warm. Why’s it warm?'], ['Bix', 'The road’s white.'], ['Hetty', 'Everybody comes here to get dusty. They frame the shirt.'],
  ['Arvid', 'I haven’t stopped smiling. My face hurts.', 'arvid'], ['Bix', 'Is that the sea?'], ['Hetty', 'That’s the town. On the hill. They’re always on the hill.'], ['Bix', 'So it’s down, and then it’s up.'], ['Hetty', 'That’s where the coffee is.'],
];
export const STUMP2 = { s: 'pedals', id: 'violet-last-batch-pedals', note: 'this is for you.' };

// Where a job wants you now, and how far along it is: { x, z, progress, goal }.
export function aim(j, H) {
  if (H.jobs[j.id] !== 'on') return { ...j.at, goal: j.near };
  if (j.id === 'ducks') return { ...j.home, goal: j.title, progress: ` (${H.ducks ?? 0}/${j.many})` };
  if (j.id === 'cheese') return { ...j.to, goal: (H.cheese ?? 0) < 2 ? j.title : 'Take the cheese down to Halvor', progress: (H.cheese ?? 0) < 2 ? ` (${H.cheese ?? 0}/2)` : '' };
  if (j.id === 'crow') return { ...j.post, goal: 'Stand still by the post' };
  if (j.id === 'notes') { const n = j.words[H.note ?? 0]; return n ? { ...j.doors[n[0]], goal: `Tell ${n[0]}: ${n[1]}` } : { ...j.at, goal: 'Tell Nino it’s done' }; }
  return { ...j.at, goal: j.title };
}
