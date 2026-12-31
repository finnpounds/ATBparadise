// No Hurry's third leg (docs/no-hurry.md, ?hurry only): more to do on Monte Cassetta, a night on a fishing boat, and Tallstem under the big trees. Who, where, what is said and the rules, as leg2.js has them for the second;
// woods.js draws and runs the jobs, play.js the nights and the rides. Every name, line, place and number is Claude's.
import { quest } from '../pay.js';
import { PARTS, withPart, why, title } from '../catalogue.js';
import { rig, kit, look } from './kit.js';

export const FOLK3 = {
  Guido: { kit: kit({ top: 'pocket-tee-navy', bottoms: 'work-pants', head: 'mill-cap', shoes: 'work-boots' }), look: look({ skin: 3, hairColor: 'grey', beard: 'moustache', height: 168 }) },
  Teodora: { kit: kit({ top: 'tee-sky', bottoms: 'cords', shoes: 'boston-clogs' }), look: look({ skin: 2, hair: 'bun', hairColor: 'grey', height: 156 }) },
  Amalia: { kit: kit({ top: 'tee-cream', bottoms: 'overalls', shoes: 'boston-clogs' }), look: look({ skin: 3, hair: 'bun', hairColor: 'black', height: 163 }) },
  Ilde: { kit: kit({ top: 'wool-sweater', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 3, hair: 'ponytail', hairColor: 'grey', height: 170 }) },
  Wynn: { kit: kit({ top: 'wool-sweater', bottoms: 'cords', head: 'straw-hat' }), look: look({ skin: 5, hairColor: 'grey', beard: 'full', height: 176 }) },
  Roscoe: { kit: kit({ top: 'thermal', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 4, hairColor: 'black', beard: 'full', height: 188 }) },
  Lettie: { kit: kit({ top: 'flannel-green', bottoms: 'jorts-knee', shoes: 'work-boots' }), look: look({ skin: 2, hair: 'ponytail', hairColor: 'ginger', height: 167 }) },
};

// ---- Jobs: none can be failed ----
export const JOBS3 = [
  { id: 'ladder', map: 'strade', who: 'Guido', at: { x: -146, z: -177.5, a: -2.6 }, to: { x: -31, z: -178.4, a: -1.6 }, cat: { x: -40, z: -177 }, title: 'Take the ladder up the street to Teodora', near: 'Guido has a ladder, and Teodora has a cat on a roof',
    ask: 'Teodora’s cat is on a roof. She needs my ladder. It’s a long ladder. Mind the washing!',
    lines: [{ x: -127, hang: 'shirts', say: 'That’s somebody’s shirts.' }, { x: -98, hang: 'sausages', say: 'Those are sausages.' }, { x: -58, hang: 'pants', say: 'Those are very large pants.' }], hop: 'You have a cat now.',
    done: 'Pio! You got down! Clever boy! ... Ladder? No, why would I need a ladder?', after: 'Those are my pants, though.', pay: quest(7) },
  { id: 'grapes', map: 'strade', who: 'Amalia', at: { x: -243, z: 543.6, a: 0 }, tarp: { x: -246, z: 548, long: 14, wide: 5 }, metres: 16, title: 'Skid on the grapes', near: 'Amalia has a ton of grapes and tired feet',
    ask: 'I’ve stamped on grapes since I was six. Look at my feet. Get up some speed, and skid on them.', first: 'Oh, that’s good! That’s a year of feet!', half: 'More! Lock it up! They don’t mind!', done: 'That’s the red done. Taste of rubber? No. We’ll call it smoky.', pay: quest(7) },
  { id: 'sweater', map: 'redwood', who: 'Wynn', at: { x: 226.4, z: 471.2, a: 0.8 }, tree: { x: 231.3, z: 475 }, laps: 6, title: 'Knit a tree a sweater', near: 'Wynn has knitted for everybody he knows, and there’s a tree',
    ask: 'She’s two thousand years old, and nobody’s asked if she’s cold. Tie the wool to your bike and go round her.', half: 'That’s the waist! She’s got a lovely waist!', done: 'It’s a cardigan. She can undo it when it’s warm.', pay: quest(7) },
  { id: 'horn', map: 'redwood', who: 'Roscoe', at: { x: 414.4, z: 834, a: -2.4 }, post: { x: 411.5, z: 832 }, far: [[560, 828], [441, 837]], title: 'Ring your bell for the lost boat', near: 'Roscoe’s foghorn is broken, and there’s a boat out',
    ask: 'Horn’s broken, fog’s in, and Ilde’s out there somewhere. Ring your bell! She’ll steer for it!', lend: 'No bell? Have this one. It’s off a teapot.', heard: ['She heard that!', 'Again! She’s turning!', 'That’s her! Or it’s a whale! Keep ringing!', 'I can see a light!'],
    done: 'I thought you were an ice cream truck. I came as fast as I could.', after: 'You’re the best foghorn I’ve had. You’re smaller.', pay: quest(8) },
  { id: 'lookout', map: 'redwood', who: 'Lettie', at: { x: -359.5, z: -120, a: 1.2 }, stand: { x: -357, z: -122.6, a: 2.2 }, to: { x: 292, z: 14 }, there: { x: 306.5, z: 14.8, a: -2.8 }, title: 'Get Lettie down from the lookout', near: 'The lookout on King Ridge hasn’t come down in four years',
    ask: 'Four years! I came up to look for smoke, and I can’t get down. It’s steep, and that’s got no brakes. What would you put on it?',
    on: 'And I pull this, and it stops? That’s all it was? ... You go first. No. Me. No. Together.', go: 'Oh no. Oh yes. Oh no!',
    lines: ['It stops! Look, it stops! I’m doing it again!', 'That tree was small when I went up.', 'I had a radio. It only got the one song.', 'Who’s watching for smoke? A squirrel. He’s got the binoculars.', 'Is this fast? It feels fast!', 'I know every one of these trees from the top. They look different from the side.', 'What’s that smell? Is that toast?', 'There’s more houses! Who said they could do that?'],
    done: 'Four years. I’m going to have a pie. The key’s under the mat up there, if you ever want to sleep in the sky.', pay: quest(14) },
];

// ---- Lettie's brakes: you choose, and then you both find out ----
export const BRAKES = [
  { id: 'mafac-cantilever', say: 'Those are older than me. They squeal? Good. I’ll be the siren.' },
  { id: 'violet-dusk-cantis', say: 'Purple! If I’m going to stop, I’m going to stop purple.' },
  { id: 'knurl-scree-v', say: 'Those look serious. I’d like one serious thing.' },
];
export const letties = id => { const b = rig({ frame: 'w-king-ridge', tyres: 'tioga-psycho', bars: 'raleigh-north-road', saddle: 'brooks-b17-brown', brakes: 'none', levers: 'none', cargo: 'wald-137' }); return id ? withPart(b, 'brakes', id) : b; };
export const brakesFor = () => BRAKES.filter(o => !why('brakes', PARTS.brakes.find(p => p.id === o.id), letties()));
export const nameOf = o => title(PARTS.brakes.find(p => p.id === o.id));

// ---- What your friends brought out for the third leg ----
export const BIKES3 = {
  Bix: { build: rig({ frame: 'salsa-mukluk', bars: 'answer-hyperlite', saddle: 'wtb-sst', cargo: 'none' }),
    say: 'It rolls over anything. I rolled over a picnic. They waved.', lend: 'Let some air out. No, more. More.', note: 'Tires like a pair of sofas' },
  Hetty: { build: rig({ frame: 'omnium-mini-max', saddle: 'brooks-b67', bell: 'crane-suzu-riten-gold' }),
    say: 'Small wheel, big rack. I’ve had a dog on there. I’ve had Bix on there.', lend: 'It steers before you do. Be nice.', note: 'A small front wheel, and room for a dog' },
};

// ---- The night by the boat, and the morning at the crab dock ----
export const CAMP3 = { x: -188.5, z: 661.5, tents: [], seats: { Bix: [-1.9, 0.3], Hetty: [0.3, -1.9], Arvid: [-1.3, -1.6], Ilde: [1.8, -0.7] }, stump: [3.8, 2.4], bikes: [[-4.4, -1.2, 1.2], [-4.8, 1, 1.5], [-3.4, -3.4, 0.9]] };
export const MORNING3 = { x: 412, z: 833, start: { x: 412.5, z: 833, heading: -2.9 }, tents: [], stand: { Bix: [-3.6, -3.4], Hetty: [2.2, -5], Arvid: [-5.4, -1] }, boat: [[443, 836], [600, 822]] };
export const DOWN3 = [[411, 830], [414, 560], [345, 330], [290, 12]], ENDS3 = { x: 290, z: 12 }, ARRIVED3 = [[296, 15.6], [299.4, 14.8], [302.4, 15.8]];
export const DOWN3_SAID = [
  ['Bix', 'Is that a tree, or did somebody build it?'], ['Hetty', 'Tree.'], ['Bix', 'What about that one?'], ['Hetty', 'Also a tree.'], ['Arvid', 'You’d need a lot of tractor.', 'arvid'],
  ['Hetty', 'There’s one you can ride through. Somebody cut a door in it.'], ['Bix', 'Why’s nobody talking loud?'], ['Hetty', 'You just did.'], ['Bix', 'There’s a shop inside a tree. I’m going to live in it.'],
];
export const STUMP3 = { s: 'saddle', id: 'violet-dusk-saddle', note: 'this is for you.' };

// ---- Bikes left in the woods on the way to things, one thing off each (as leg.js DEAD) ----
const dead = (id, map, tree, at, build, take, say) => ({ id, map, x: at[0], z: at[1], a: Math.atan2(tree[1] * -1 + at[1], tree[0] - at[0]), tree, build: rig(build), take, say });
export const DEAD3 = [
  dead('tunnel', 'driftless', [-15, 178.4], [-14.4, 179.7], { frame: 'w-taffy-pier', bars: 'tsuru-moon-viewing-bar', saddle: 'porch-glider-saddle' }, [['bars'], ['saddle'], ['frame']], 'Something has been nesting in the saddle. It left a review. It liked it.'),
  dead('dairy', 'driftless', [126.9, -405.6], [126.3, -404.3], { frame: 'ross-mt-hood-85', cranks: 'suntour-xc-pro-cranks', tyres: 'tioga-psycho', pedals: 'suntour-xc-ii' }, [['cranks'], ['pedals'], ['tyres'], ['frame']], 'A cow is watching you do this.'),
  dead('olives', 'strade', [-284.3, -22.4], [-285.7, -22.3], { frame: 'w-festa', bars: 'nitto-noodle', saddle: 'nonna-domenica-saddle' }, [['saddle'], ['bars'], ['frame']], 'Whoever it was got off to eat an olive. That was in 1971.'),
  dead('beach', 'strade', [-336.5, 338.3], [-335.2, 337.7], { frame: 'marin-pine-mountain-90', brakes: 'suntour-xc-pro-canti', levers: 'suntour-xc-pro-levers', cargo: 'wald-137' }, [['brakes', 'levers'], ['cargo'], ['frame']], 'There’s a towel on it. It’s still a bit damp.'),
  dead('fern', 'redwood', [351, 331.1], [349.8, 331.9], { frame: 'w-puddingstone', tyres: 'panaracer-dart', pedals: 'violet-last-batch-pedals' }, [['pedals'], ['tyres'], ['frame']], 'It’s mostly fern now. The purple bits are still purple.'),
  dead('ridge2', 'redwood', [-161.7, -148.4], [-161, -147.2], { frame: 'schwinn-high-sierra-86', cranks: 'suntour-xc-pro-cranks', saddle: 'brooks-b17-brown', bell: 'crane-suzu-riten-gold' }, [['saddle'], ['bell'], ['cranks'], ['frame']], 'It got nearly to the top. You know how it felt.'),
];

// Where a job wants you now, and how far along it is, as leg2.js aim: { x, z, progress, goal }.
export function aim(j, H) {
  if (H.jobs[j.id] !== 'on') return { ...j.at, goal: j.near };
  if (j.id === 'ladder') return { ...j.to, goal: j.title };
  if (j.id === 'grapes') return { ...j.tarp, goal: j.title, progress: ` (${Math.min(99, Math.round(100 * (H.grapes ?? 0) / j.metres))}%)` };
  if (j.id === 'sweater') return { ...j.tree, goal: 'Ride round the tree', progress: ` (${Math.floor(H.laps ?? 0)}/${j.laps})` };
  if (j.id === 'horn') return { ...j.post, goal: j.title };
  if (j.id === 'lookout') return H.brakes ? { ...j.to, goal: 'Ride down into town with Lettie' } : { ...j.at, goal: 'Pick Lettie some brakes' };
  return { ...j.at, goal: j.title };
}
