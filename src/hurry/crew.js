// No Hurry's crew (docs/no-hurry.md, ?hurry only): in each town Hank or Pinion has something going, and you can be in on it. A lift that squeaks, mushrooms to sell, a shop to mind, coffee in the woods, a round of parcels with no labels left.
// Finn, 2027-01-01: "you all like do jobs and stuff. Like sometimes you do jobs together. You got a little crew ... go do deliveries with someone or go like forage and sell things with someone ... Make a little coffee pop up in the woods ... you could work in a shop for a
// second ... super wholesome Sly Cooper style plot, but just with bike packing"; and "maybe one of your friends is a lift technician". Who, where, the words and the rules, no page; crewplay.js draws it. None can be failed, and none has to be done.
// Kept in the save: hurry.jobs[id] ('later' when you said not now, 'on', 'done'), hurry.crew[id] how many beats are behind you, hurry.lost ('gone', 'found') your first bike. Every name, line, place and number is Claude's.
import { quest } from '../pay.js';
import { LIFTS } from '../world.js';
import { kit, look, rig } from './kit.js';

export const FOLK6 = {
  Ludo: { kit: kit({ top: 'flannel-red', bottoms: 'overalls', head: 'straw-hat' }), look: look({ skin: 2, hairColor: 'grey', beard: 'full', height: 171 }) },
  Oriana: { kit: kit({ top: 'tee-sky', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 4, hair: 'bun', hairColor: 'black', height: 164 }) },
  Zita: { kit: kit({ top: 'tee-cream', bottoms: 'jorts-knee' }), look: look({ skin: 3, hair: 'ponytail', hairColor: 'grey', height: 159 }) },
  Renzo: { kit: kit({ top: 'ringer-red', bottoms: 'jorts-black', shoes: 'samba' }), look: look({ skin: 2, hairColor: 'black', height: 183 }) },
  Tullio: { kit: kit({ top: 'pocket-tee-navy', bottoms: 'work-pants', head: 'mill-cap' }), look: look({ skin: 3, hairColor: 'grey', beard: 'moustache', height: 168 }) },
  Nella: { kit: kit({ top: 'thermal', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 5, hair: 'bun', hairColor: 'black', height: 170 }) },
  Corwin: { kit: kit({ top: 'tee-mustard', bottoms: 'jorts-knee' }), look: look({ skin: 1, hairColor: 'ginger', beard: 'full', height: 190 }) },
  Dagny: { kit: kit({ top: 'wool-sweater', bottoms: 'cords', head: 'bandana' }), look: look({ skin: 1, hair: 'ponytail', hairColor: 'blond', height: 162 }) },
  Dougal: { kit: kit({ top: 'fair-isle', bottoms: 'cords', shoes: 'work-boots' }), look: look({ skin: 1, hairColor: 'grey', height: 173 }) },
  Elspeth: { kit: kit({ top: 'flannel-green', bottoms: 'overalls', shoes: 'boston-clogs' }), look: look({ skin: 2, hair: 'bun', hairColor: 'grey', height: 157 }) },
  Morven: { kit: kit({ top: 'tee-faded-black', bottoms: 'cords' }), look: look({ skin: 1, hair: 'short', hairColor: 'black', height: 167 }) },
};

// ---- Beside a tower of the Hogback Double: how far up it (0 to 1), a little off to one side ----
const tower = (k, side) => { const l = LIFTS[0], T = (l?.towers ?? []).filter(t => !t.station), t = T.length ? T[Math.round(k * (T.length - 1))] : { x: l.from[0] + (l.to[0] - l.from[0]) * k, z: l.from[1] + (l.to[1] - l.from[1]) * k }; return { x: t.x + side, z: t.z, a: side > 0 ? -1.57 : 1.57, tx: t.x, tz: t.z }; };

// A beat: goal, at (or a function giving it), press what the button says, say what is said when it is pressed; pick: a choice first, [{ label or part, ok, say }], asked again until one that is ok. prop: what stands there (crewplay.js).
// cast: who else, where, and from which beat to which.
export const SCHEMES = [
  { id: 'lift', map: 'ridgegap', who: 'Hank', title: 'The Hogback Squeak', sub: 'With Hank. You’ll need a grease gun and one good ear', near: 'Hank can’t decide which bit of the chairlift squeaks', pay: quest(8),
    ask: 'You know I fix the chairlift? It squeaks. I can’t decide which tower. Come and be a second opinion?', yes: 'Get the grease gun', note: 'Up the Hogback Double, and down again',
    beats: [
      { goal: 'Meet Hank at the bottom of the Hogback Double', at: { x: -213, z: -276, a: -2.2 }, press: 'take the grease gun', say: [['Hank', 'Hear that? It’s the top tower. Or the middle one. Could be the top.'], ['Hank', 'You take the chair up. I’ll listen from here. Or should I come? I’ll listen from here.']] },
      { goal: 'Ride the chair up, and grease the top tower', at: () => tower(1, 3.4), press: 'grease the top tower', say: [['Hank', 'Not that one. I nearly said the middle.'], ['Hank', 'Try the middle. Under the chairs, all the way down.']] },
      { goal: 'Ride down to the middle tower', at: () => tower(0.5, 3.4), press: 'grease the middle tower', prop: 'nest', say: [['Hank', 'Stop! That’s not a squeak. That’s four squeaks. That’s a nest!'], ['Hank', 'Do we move it? We don’t move it. See you at the bottom.']] },
      { goal: 'Ride down to Hank at the bottom', at: { x: -213, z: -276, a: -2.2 }, press: 'write it in the log', say: [] },
    ], done: ['Hank', 'The squeak stays. I’m sure about that. What a nice feeling.'] },
  { id: 'forage', map: 'driftless', who: 'Pinion', title: 'The Mushroom Business', sub: 'With Pinion. You’ll need a basket and no shame', near: 'Pinion knows where the mushrooms are', pay: quest(8),
    ask: 'There’s food all over the ground. We pick it up. We sell it. That’s a shop.', yes: 'Go foraging', note: 'Three stops in the woods, then a table in town',
    beats: [
      { goal: 'Meet Pinion at the mushrooms', at: { x: 180, z: 65, a: -2.4 }, press: 'pick chanterelles', prop: 'mushrooms', say: [['Pinion', 'Big ones. Leave the little ones.']] },
      { goal: 'Meet Pinion at the blackberries', at: { x: 60, z: 80, a: 2.1 }, press: 'pick blackberries', prop: 'berries', say: [['Pinion', 'One for the basket, one for you.']] },
      { goal: 'Meet Pinion at the hickory nuts', at: { x: 30, z: 170, a: 0 }, press: 'pick up hickory nuts', prop: 'nuts', say: [['Pinion', 'Squirrel. Leave him one.'], ['Pinion', 'That’ll do. To market.']] },
      { goal: 'Sell it all in town', at: { x: 158, z: 197, a: 1.2 }, press: 'open for business', prop: 'table', say: [['Pinion', 'I put THINGS on the sign. People like things.']] },
      { goal: 'See what Ludo wants', at: { x: 158, z: 197, a: 1.2 }, press: 'serve Ludo', prop: 'table', title: 'Ludo: “What do you want for the mushrooms?”', pick: [{ label: 'Three caps', ok: 1, say: ['Ludo', 'Three! I’d have paid four. I’ll pay four.'] }, { label: 'Whatever’s in your pocket', ok: 1, say: ['Ludo', 'Four caps and a button. Keep the button.'] }, { label: 'Nothing. They were on the ground', ok: 1, say: ['Ludo', 'So was this.'] }] },
      { goal: 'See what Oriana wants', at: { x: 158, z: 197, a: 1.2 }, press: 'serve Oriana', prop: 'table', title: 'Oriana: “Are the blackberries sweet?”', pick: [{ label: 'I wouldn’t know', say: ['Oriana', 'Your chin’s purple.'] }, { label: 'Try one', ok: 1, say: ['Oriana', 'Oh. I’ll take all of them. Have you got a bigger bag?'] }] },
    ], cast: { Ludo: { x: 161.6, z: 197.9, a: -1.9, from: 4, to: 4 }, Oriana: { x: 161.6, z: 198.3, a: -1.9, from: 5, to: 5 } }, done: ['Pinion', 'Sold out. We only ate half. Good business.'] },
  { id: 'shift', map: 'strade', who: 'Hank', title: 'Ten Quiet Minutes', sub: 'With Hank. You’ll need to look as if you work here', near: 'Hank said yes to minding a bike shop', pay: quest(8),
    ask: 'Fiamma’s got a cake in the oven. I said we’d mind the shop. Should I have said that? You know about bikes.', yes: 'Mind the shop', note: 'Cicli del Corso. Three customers, if you’re lucky',
    beats: [
      { goal: 'Mind Cicli del Corso with Hank', at: { x: -102, z: -180.5, a: 0 }, press: 'open up', prop: 'counter', say: [['Hank', 'I’ve turned the sign round four times. Are we open? I think we’re open.']] },
      { goal: 'See what Zita needs', at: { x: -102, z: -180.5, a: 0 }, press: 'serve Zita', prop: 'counter', title: 'Zita: “I get off and push. Every hill. And it’s all hills.”', pick: [{ part: ['saddle', 'nonna-domenica-saddle'], say: ['Zita', 'Very nice. I’ll push that, too.'] }, { part: ['cassette', 'shimano-hg-9-11-34'], ok: 1, note: 'The biggest cog you can see', say: ['Zita', 'That’s not a cog, that’s a dinner plate. Goodbye, pushing!'] }, { part: ['bell', 'crane-suzu-riten-gold'], say: ['Zita', 'So they know I’m coming, slowly?'] }] },
      { goal: 'See what Renzo needs', at: { x: -102, z: -180.5, a: 0 }, press: 'serve Renzo', prop: 'counter', title: 'Renzo: “It goes very fast. Then there’s a wall.”', pick: [{ part: ['tyres', 'vittoria-terreno-dry-tan'], say: ['Renzo', 'Faster? It’s the same wall.'] }, { part: ['bell', 'swann-lid-bell'], say: ['Renzo', 'I’ve tried shouting at it.'] }, { part: ['brakes', 'mafac-cantilever'], ok: 1, note: 'They squeal, and then you stop', say: ['Renzo', 'And these are for every wall? I’ll take them!'] }] },
      { goal: 'See what Tullio needs', at: { x: -102, z: -180.5, a: 0 }, press: 'serve Tullio', prop: 'counter', title: 'Tullio: “Forty miles, and I can’t feel my hands.”', pick: [{ part: ['grips', 'cork'], ok: 1, note: 'Soft, and a little bit warm', say: ['Tullio', 'Oh! There they are! Hello, hands!'] }, { part: ['bottle', 'goodenough-cage'], say: ['Tullio', 'And what would I hold it with?'] }, { part: ['pedals', 'mks-sylvan-touring'], say: ['Tullio', 'Those are for feet. I’ve still got feet.'] }] },
    ], cast: { Zita: { x: -102, z: -177.6, a: 3.1, from: 1, to: 1 }, Renzo: { x: -101.6, z: -177.4, a: 3.1, from: 2, to: 2 }, Tullio: { x: -102.3, z: -177.5, a: 3.1, from: 3, to: 3 } }, done: ['Hank', 'Three customers, nobody cried, and we got the tips! I’d do it again. Would I? I would.'] },
  { id: 'coffee', map: 'redwood', who: 'Pinion', title: 'Coffee, in the Woods', sub: 'With both of them. You’ll need a stove and a flat bit of ground', near: 'Pinion is opening a cafe. In the woods. Today', pay: quest(8), both: true,
    ask: 'Lots of trees. No coffee. I’ve got a stove. Come on.', yes: 'Open a cafe', note: 'Under the big trees, a little way out of town',
    beats: [
      { goal: 'Take the kettle out to the big trees', at: { x: 366, z: 160, a: 1.4 }, press: 'put the kettle on', prop: 'cafe', say: [['Hank', 'Do we need a sign? What would it say?'], ['Pinion', 'They’ll smell it.']] },
      { goal: 'Take the orders', at: { x: 366, z: 160, a: 1.4 }, press: 'take the orders', prop: 'cafe', say: [['Nella', 'Black. Blacker than that.'], ['Corwin', 'Mostly milk. Show it the coffee from a distance.'], ['Dagny', 'Just hot water. I brought my own pinecone.']] },
      { goal: 'Hand round the cups', at: { x: 366, z: 160, a: 1.4 }, press: 'hand out the white one', prop: 'cafe', title: 'A cup of nearly all milk. Whose is it?', pick: [{ label: 'Nella', say: ['Nella', 'It’s looking at me. Take it away.'] }, { label: 'Corwin', ok: 1, say: ['Corwin', 'You can hardly taste it. Perfect.'] }, { label: 'Dagny', say: ['Dagny', 'Where would the pinecone go?'] }] },
      { goal: 'Hand round the cups', at: { x: 366, z: 160, a: 1.4 }, press: 'hand out the black one', prop: 'cafe', title: 'A cup you can’t see the bottom of. Whose is it?', pick: [{ label: 'Dagny', say: ['Dagny', 'The pinecone dissolved.'] }, { label: 'Nella', ok: 1, say: ['Nella', 'The spoon stood up. I’ll come back tomorrow.'] }] },
      { goal: 'Hand round the cups', at: { x: 366, z: 160, a: 1.4 }, press: 'hand out the hot water', prop: 'cafe', say: [['Dagny', 'Lovely. Would anybody like the other half of the pinecone?']] },
    ], cast: { Nella: { x: 369.4, z: 158.9, a: -1.6, from: 1, to: 9 }, Corwin: { x: 369.9, z: 160.6, a: -1.7, from: 1, to: 9 }, Dagny: { x: 369.2, z: 162.2, a: -2, from: 1, to: 9 } }, done: ['Pinion', 'Three customers, three cups, one pinecone. I could do this forever. Let’s go.'] },
  { id: 'round', map: 'highland', who: 'Hank', title: 'The Wet Label Round', sub: 'Deliveries, all together. You’ll need your ears', near: 'Hank has three parcels and can’t decide whose', pay: quest(9), both: true,
    ask: 'The mail boat’s in, and the rain got the labels. Three parcels, three doors. I’ve changed my mind nine times. Help?', yes: 'Do the round', note: 'Three stops round Kilbrae',
    beats: [
      { goal: 'Pick up the parcels', at: { x: -449, z: 62, a: 0.5 }, press: 'load up the parcels', prop: 'heap', say: [['Hank', 'One ticks. One’s warm. One smells of the sea. Any of them could be anybody’s.'], ['Pinion', 'So we knock.']] },
      { goal: 'Take Dougal a parcel', at: { x: -423, z: 142, a: 2 }, press: 'give Dougal a parcel', title: 'Dougal: “I’ve been late for a week. I don’t know how late.”', pick: [{ label: 'The warm one', say: ['Dougal', 'It’s very nice. It doesn’t say what time it is.'] }, { label: 'The one that ticks', ok: 1, say: ['Dougal', 'My clock! It’s ... oh, no. I’d better run.'] }, { label: 'The one that smells of the sea', say: ['Dougal', 'That’s low tide. That’s not a time.'] }] },
      { goal: 'Take Morven a parcel', at: { x: -290, z: 105, a: -1 }, press: 'give Morven a parcel', title: 'Morven: “It isn’t for me. It’s for the cat. He’ll know.”', pick: [{ label: 'The one that smells of the sea', ok: 1, say: ['Morven', 'He’s already in the box. He’s in it with the fish.'] }, { label: 'The warm one', say: ['Morven', 'He’s sitting on it. He’d still like the fish.'] }] },
      { goal: 'Take Elspeth the warm one', at: { x: -406, z: 37, a: 1 }, press: 'give Elspeth the warm one', say: [['Elspeth', 'My sister’s scones! She sends them from the far side. She says if they’re cold, it’s the mailman’s fault.']] },
    ], cast: { Dougal: { x: -421, z: 144, a: -2.4, from: 1, to: 1 }, Morven: { x: -288, z: 103.4, a: -0.9, from: 2, to: 2 }, Elspeth: { x: -404.4, z: 38.6, a: -2.3, from: 3, to: 3 } }, done: ['Hank', 'Three for three, and a scone each! I had them all the other way round.'] },
];
export const schemeOn = map => SCHEMES.find(s => s.map === map);
// In which step you are staying in a town, and its scheme can be begun.
export const STAY = { ridgegap: 'town', driftless: 'done', strade: 'done2', redwood: 'done3', highland: 'done4' };
export const here = (H, map) => H.step === STAY[map];
export const beatOf = (s, H) => s.beats[Math.min(s.beats.length - 1, H.crew?.[s.id] ?? 0)];
export const spotOf = b => typeof b.at === 'function' ? b.at() : b.at;
// The next beat; true when that was the last.
export function onward(s, H) { const n = (H.crew ??= {})[s.id] = (H.crew[s.id] ?? 0) + 1; return n >= s.beats.length; }

// ---- The bike you came with. It was on the wing, with one strap on it ----
export const LOST = { map: 'driftless', name: 'The one that fell off the plane', x: 325, z: 186, a: 0.7, goal: 'Find your bike. It came down in the hay outside town',
  build: rig({ frame: 'w-marmalade', bars: 'swann-promenade-bar', saddle: 'brooks-b17-brown', cargo: 'wald-137', bell: 'crane-suzu-riten-gold' }), found: 'Right way up, in the softest thing for miles. The bell still works.' };
export const CHIP = 20;       // caps your friends find in their pockets

// What the line at the top says for all this, { goal, x, z, progress }, or null: your bike first, then whatever they have going, until you have said not now.
export function aim(H, map, town) {
  if (!here(H, map)) return null;
  if (H.lost === 'gone' && map === LOST.map) return { x: LOST.x, z: LOST.z, goal: LOST.goal, progress: '' };
  const s = schemeOn(map), v = H.jobs[s.id]; if (v === 'done' || v === 'later') return null;
  if (v !== 'on') return { ...town[s.who], goal: s.near, progress: '' };
  const b = beatOf(s, H), p = spotOf(b); return { x: p.x, z: p.z, goal: b.goal, progress: ` (${Math.min(s.beats.length, (H.crew?.[s.id] ?? 0) + 1)}/${s.beats.length})` };
}
