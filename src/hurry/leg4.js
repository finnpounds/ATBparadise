// No Hurry's fourth leg (docs/no-hurry.md, ?hurry only): a night by the lagoon on Tallstem, a borrowed seaplane, and Loch Ring. Who, where, what is said and the rules, as leg2.js has them for the second;
// glen.js draws and runs the jobs, play.js the night and the ride. Every name, line, place and number is Claude's.
import { quest } from '../pay.js';
import { PARTS, why, title } from '../catalogue.js';
import { rig, kit, look } from './kit.js';

export const FOLK4 = {
  Murdo: { kit: kit({ top: 'wool-sweater', bottoms: 'work-pants', head: 'mill-cap', shoes: 'work-boots' }), look: look({ skin: 1, hairColor: 'grey', beard: 'full', height: 174 }) },
  Ailsa: { kit: kit({ top: 'tee-cream', bottoms: 'overalls', shoes: 'boston-clogs' }), look: look({ skin: 2, hair: 'bun', hairColor: 'brown', height: 165 }) },
  Senga: { kit: kit({ top: 'fair-isle', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 1, hair: 'short', hairColor: 'ginger', height: 160 }) },
  Struan: { kit: kit({ top: 'flannel-red', bottoms: 'jorts-knee', shoes: 'work-boots' }), look: look({ skin: 1, hairColor: 'blond', beard: 'full', height: 193 }) },
  Una: { kit: kit({ top: 'tee-sky', bottoms: 'jorts-knee', head: 'bandana' }), look: look({ skin: 5, hair: 'ponytail', hairColor: 'black', height: 169 }) },
  'Visitor 1': { kit: kit({ top: 'ringer-red', bottoms: 'dickies-khaki', head: 'straw-hat' }), look: look({ skin: 1, hairColor: 'grey', height: 172 }) },
  'Visitor 2': { kit: kit({ top: 'tee-cream', bottoms: 'cords' }), look: look({ skin: 4, hair: 'bun', hairColor: 'black', height: 161 }) },
  'Visitor 3': { kit: kit({ top: 'tee-sky', bottoms: 'jorts-black' }), look: look({ skin: 3, hairColor: 'brown', height: 180 }) },
};

// ---- Jobs: none can be failed ----
export const JOBS4 = [
  { id: 'monster', map: 'highland', who: 'Murdo', at: { x: -430, z: 145, a: -2.2 }, sand: { x0: -516, x1: -438, z0: 142, z1: 160 }, mid: { x: -476, z: 151 }, metres: 45, slow: 9 / 2.23694, visitors: [[-496, 78.4], [-493.6, 78.8], [-498.6, 78.8]], title: 'Be the monster', near: 'Murdo has a bus of visitors and no monster',
    ask: 'That’s a whole bus come to see the monster, and he hasn’t been in since 1934. Put this on. Along the sand, and go slow. Monsters don’t hurry.', fast: 'Slower! He’s three hundred years old!', seen: ['They’ve seen you! Nobody wave!', 'Look left. Lovely.', 'One of them’s crying! Keep going!'],
    done: 'They got it! It’s all blurry! It’s perfect!', after: 'Keep the neck. ... No. Give me the neck.', pay: quest(7) },
  { id: 'dog', map: 'highland', who: 'Senga', at: { x: -212.5, z: 406, a: 1.5 }, metres: 450, fast: 14 / 2.23694, title: 'Ride Bran dry', near: 'Senga has a wet dog, and he won’t go near a towel',
    ask: 'Bran’s been in the bog. He hates a towel, but he loves the wind. Put him on the back. He likes about 14.', wet: 'Bran shakes. Now you’re wet, too.', mid: 'Bran is starting to puff up.', most: 'There’s a lot more of Bran than there was.', dry: 'That’s a dry dog. Take him home, if you can see round him.',
    done: 'That’s not my dog. ... Bran? Is that you in there?', pay: quest(7) },
  { id: 'fork', map: 'highland', who: 'Ailsa', at: { x: -556.5, z: 34, a: 0 }, smith: { x: 53.5, z: 609 }, title: 'Take the fork back to the smith', near: 'Ailsa asked the blacksmith for a fork',
    ask: 'I asked Rory for a fork. For this pie. He’s made me that. Would you take it back to the smiddy?', back: 'To eat with? She might have said! Well, somebody’d better have it. I’ll bend you one while you wait.', give: 'And give her this. Tell her I’m sorry about the size.', done: 'Closer.', after: 'It’s a big pie. Sit down.', pay: quest(9) },
  { id: 'flora', map: 'highland', who: 'Struan', at: { x: -583, z: -62.5, a: 0.6 }, cow: { x: -590, z: -58.5 }, to: { x: -748, z: 30 }, there: { x: -752.5, z: 33.5, a: 1.8 }, title: 'Bring Flora down the road', near: 'Struan has a cow who won’t come when she’s called',
    ask: 'Flora doesn’t come to her name. She comes to a wheel clicking. So roll, and don’t pedal, and she’ll be right behind you. She’s only wee.', card: 'Yours doesn’t click? Here. Put this card in the spokes.', off: 'You pedaled. Flora is having some grass.',
    done: 'There’s my wee girl. ... No, she doesn’t live here. She likes the walk.', pay: quest(7) },
  { id: 'una', map: 'highland', who: 'Una', at: { x: -419, z: 62, a: -2.7 }, stand: { x: -416.4, z: 60.6, a: -1.4 }, to: { x: -152, z: -23 }, there: { x: -149.5, z: -28, a: -2 }, title: 'Get Una off round the world', near: 'Una is riding round the world. She’s been leaving for two years',
    ask: 'I’m riding round the world! I’ve been leaving for two years. First I need a hub, and I have to like the sound of it. It’s nineteen thousand miles.', packing: 'That one! That’s a hub I could be lost with! Now, what am I taking? There’s room for five.', off: 'That’s everything! I’m going! ... Would you ride me to the corner?', go: 'I’m doing it! I’m going round the world!',
    lines: ['Does it sound all right? I think it sounds all right.', 'What did I forget? Don’t tell me.', 'Goodbye, wall! Goodbye, other wall!', 'I wrote to everybody. I said don’t wait up.', 'Is it far, the world?'],
    done: 'I can take it from here. It’s round. I can’t really get it wrong.', pay: quest(14) },
];
// ---- A hub picked by its sound, and five things to take ----
export const HUBS = [
  { id: 'shimano-fh-m730', say: 'Like a clock in a nice kitchen.' }, { id: 'chris-king-classic', say: 'A bee! A bee with a job!' }, { id: 'hope-pro-4', say: 'That’s a zipper. That’s the world’s longest tent.' }, { id: 'onyx-vesper', say: 'Nothing. I’d think I was being followed.' },
];
export const ROOM = 5;
export const PACK = [
  { id: 'kettle', label: 'A kettle', say: 'Obviously' }, { id: 'kettle2', label: 'The spare kettle', say: 'In case somebody comes round' }, { id: 'lamp', label: 'A reading lamp', say: 'She hasn’t thought about the plug' }, { id: 'cheese', label: 'A wheel of cheese', say: 'A wheel is a spare wheel' },
  { id: 'accordion', label: 'An accordion', say: 'She can’t play it. She’ll have time' }, { id: 'chair', label: 'A kitchen chair', say: 'You’d miss a chair' }, { id: 'gnome', label: 'A garden gnome', say: 'He’s never been anywhere' }, { id: 'umbrella', label: 'An umbrella', say: 'It’s already up' },
];
export const unas = hub => rig({ frame: 'w-night-mail', tyres: 'schwalbe-fat-frank', bars: 'raleigh-north-road', saddle: 'brooks-b17-brown', cargo: 'packhorse-hay-loft', bell: 'crane-suzu-riten-gold', ...(hub && { hubs: hub }) });
export const hubsFor = () => HUBS.filter(o => !why('hubs', PARTS.hubs.find(p => p.id === o.id), unas()));
export const hubOf = o => PARTS.hubs.find(p => p.id === o.id), nameOf = o => title(hubOf(o));
// What Rory could bend for the bike you came on: up to four, spread over what fits.
export const forksFor = build => { const all = PARTS.fork.filter(p => p.id !== 'none' && p.id !== build.fork && !why('fork', p, build)), n = Math.min(4, all.length); return Array.from({ length: n }, (_, i) => all[Math.floor(i * all.length / n)]); };

// ---- What your friends brought out for the fourth leg ----
export const BIKES4 = {
  Bix: { build: rig({ frame: 'klein-attitude-91', tyres: 'panaracer-fire-xc', bars: 'answer-hyperlite', saddle: 'selle-san-marco-rolls', cargo: 'none' }),
    say: 'It’s all the colors at once. I can’t look at it before breakfast.', lend: 'Look where you’re going. Don’t look at the paint.', note: 'Very fast, and very bright' },
  Hetty: { build: rig({ frame: 'rivendell-wolbis-slugstone', tyres: 'schwalbe-fat-frank', bars: 'tsuru-moon-viewing-bar', saddle: 'brooks-b67', cargo: 'wald-137', bell: 'swann-lid-bell' }),
    say: 'It’s so long it arrives twice.', lend: 'Start turning now, for later.', note: 'The longest bike either of you has seen' },
};

// ---- The night by the lagoon on Tallstem, under the lighthouse, and the seaplane somebody has tied up there (sea.js) ----
export const CAMP4 = { x: -620, z: -627, tents: [], seats: { Bix: [-1.9, 0.4], Hetty: [0.4, -1.9], Arvid: [-1.3, -1.7] }, bikes: [[-4.2, 1.4, 1.2], [-4.7, 3.6, 1.5], [-3.2, 5.4, 0.9]], beds: [[4.4, 2.6, 0.3], [6, 1.6, 0.5]] };
export const PLANE = { x: -616, z: -649, heading: 3.5 }, BANK = { x: -618.5, z: -640.5 }, OUT = { x: -600, z: -930 };
export const NOTE = 'A note on the propeller: “Back Thursday. Please don’t.”', LEFT = 'borrowed it.|back Thursday.';
export const OVER_TREES = [['Bix', 'We’re stealing a plane!'], ['Hetty', 'Borrowing.'], ['Bix', 'We’re borrowing a plane!'], ['Hetty', 'There’s the big trees. They’re still big.'], ['Bix', 'Go under the clouds! Go over the clouds!'], ['Hetty', 'Out to sea, when you’re ready. No hurry.']];
export const CLOUD = 'It’s a big cloud. It goes on for a while.';
// Loch Ring: in from the sea at its far corner, over the hills and the loch, and down by Kilbrae's beach.
export const SKY = { x: 820, z: -860, y: 165 }, WATER = { x: -480, z: 90, heading: 4.9 };
export const FLY_SAID = [['Bix', 'Land!'], ['Hetty', 'Not yet.'], ['Bix', 'No, I mean there’s land.'], ['Arvid', 'That’s good grass. That’s wet, good grass.', 'arvid'], ['Bix', 'Has that lake got a monster?'], ['Hetty', 'It’s a loch. It’s on the mugs.'], ['Hetty', 'That’s Kilbrae, by the beach. Anywhere wet will do.']];
export const DOWN4 = [[-70, -66], [-474, 56]], ENDS4 = { x: -474, z: 56 }, ARRIVED4 = [[-478, 61.5], [-474.4, 62], [-470.8, 61.5]];

// ---- Two more bikes left in the woods ----
const dead = (id, map, tree, at, build, take, say) => ({ id, map, x: at[0], z: at[1], a: Math.atan2(tree[1] * -1 + at[1], tree[0] - at[0]), tree, build: rig(build), take, say });
export const DEAD4 = [
  dead('loch', 'highland', [60.5, -149.3], [61.8, -149.7], { frame: 'raleigh-super-course-74', saddle: 'brooks-b17-brown', bars: 'nitto-noodle', pedals: 'mks-sylvan-touring' }, [['saddle'], ['bars'], ['pedals'], ['frame']], 'The fishing rod’s still on it. So is the fish.'),
  dead('birch', 'highland', [-225.2, 355.9], [-224, 355.3], { frame: 'w-night-mail', cargo: 'thrupp-postmistress-bag', light: 'hobday-carriage-lamp', tyres: 'schwalbe-fat-frank' }, [['light'], ['cargo'], ['tyres'], ['frame']], 'There’s a letter in the bag. It says “running late.”'),
];

// Where a job wants you now, and how far along it is, as leg2.js aim: { x, z, progress, goal }.
export function aim(j, H) {
  if (H.jobs[j.id] !== 'on') return { ...j.at, goal: j.near };
  const pct = n => ` (${Math.min(99, Math.round(100 * (n ?? 0) / j.metres))}%)`;
  if (j.id === 'monster') return { ...j.mid, goal: j.title, progress: pct(H.seen) };
  if (j.id === 'dog') return (H.dry ?? 0) < j.metres ? { ...j.at, goal: `${j.title}, at 14 mph or more`, progress: pct(H.dry) } : { ...j.at, goal: 'Take Bran home to Senga' };
  if (j.id === 'fork') return H.forked ? { ...j.at, goal: 'Take Ailsa her fork' } : { ...j.smith, goal: j.title };
  if (j.id === 'flora') return { ...j.to, goal: j.title };
  if (j.id === 'una') return !H.hub ? { ...j.at, goal: 'Pick Una a hub, by ear' } : (H.pack?.length ?? 0) < ROOM ? { ...j.at, goal: 'Help Una pack', progress: ` (${H.pack?.length ?? 0}/${ROOM})` } : { ...j.to, goal: 'Ride Una to the corner' };
  return { ...j.at, goal: j.title };
}
