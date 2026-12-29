// Forks you can swap (Finn, 2026-12-28: "sure, sounds good! for swappable forks. and then you can repaint your bike"; docs/world-frames.md): the parts, whether one goes on a frame, and what it does to it.
// Lengths and rakes are of the usual size for each kind of wheel, worked out for the tire each is sold for; nobody has ridden one. All looks are forkcrown.js and bikeMesh.js.
import { clearances, CROWN, TYRE_GAP, RIM } from './geometry.js';

const rad = d => d * Math.PI / 180, SILVER = 0xc9cdd2, BLACK = 0x1f2022;
export const LONGER = 0.026, SHORTER = 0.022;   // how far from the frame's own length a fork may be (m): past that the bike sits wrong and the maker says no

// How good each is (makers.js GRADES: price and wear); 2 where it isn't named. Guesses.
const GRADE = { unicorn: 1, 'cut-corner': 1, 'milk-round': 1, errand: 1, 'trail-twin': 3, 'long-way': 3, 'four-bolts': 3, burr: 3, 'both-hands': 3, 'second-breakfast': 3, 'gravel-hymn': 3, porteur: 3, campanile: 4, 'old-hundred': 4 };
// length: axle to crown race, mm; rake, mm; kg: against a plain steel one; give: how springy its blades are (1 plain).
const F = (id, by, name, year, wheel, steerer, threaded, mounts, length, rake, color, look, says, more = {}) => ({ id: 'fk-' + id, by, name, year, wheel, steerer, threaded, mounts, length, rake, color, kg: 0, give: 1, grade: GRADE[id] ?? 2, look, says, late: true, world: true, ...more });
export const FORKS = [
  { id: 'none', name: 'The frame’s own fork' },
  F('trail-twin', 'marblehill', 'Two Plates', 1979, '26', 1.125, true, 'rim', 402, 50, 0x7a2f34, { fork: 'twin', sweptFork: true }, 'Two plates, two blades and some daylight.'),
  F('unicorn', 'fogline', 'Unicorn', 1990, '26', 1.125, true, 'rim', 398, 46, BLACK, { uni: true }, 'No crown at all. It has never looked back.'),
  F('box-lunch', 'cryptid', 'Box Lunch', 1991, '26', 1.125, true, 'rim', 394, 40, 0xe85a3a, { fork: 'box', straightFork: true }, 'Square on top, straight down, home by dark.', { kg: 0.05, give: 0.85 }),
  F('long-way', 'thistledown', 'The Long Way', 2016, '26', 1.125, true, 'rim', 402, 62, 0xeee4c8, { sweptFork: true, oval: true }, 'A long slow bend that the road disappears into.', { give: 1.2 }),
  F('shoulders', 'hibari', 'Shoulders', 1986, '26', 1, true, 'rim', 402, 52, 0x3a6a7a, { fork: 'sloping', sweptFork: true, oval: true, lug: SILVER }, 'The crown slopes, so the rain knows where to go.', { give: 1.1 }),
  F('wingwalker', 'ferris', 'Wingwalker', 1984, '26', 1, true, 'rim', 404, 55, 0x2f5a9a, { fork: 'biplane', sweptFork: true }, 'Two thin wings. It stays on the ground, mostly.', { give: 1.1 }),
  F('cut-corner', 'larry', 'Cut Corner', 1988, '26', 1, true, 'rim', 398, 44, 0xd9b23c, { fork: 'segmented', straightFork: true }, 'Cut, turned, welded, done by lunch.', { give: 0.9 }),
  F('four-bolts', 'cryptid', 'Four Bolts', 1991, '26', 1.125, true, 'rim', 396, 42, 0x1b1c1f, { fork: 'clamp', straightFork: true }, 'Two straight legs and four bolts. Check the bolts.', { kg: 0.05, give: 0.88 }),
  F('loosen-up', 'morgana', 'Loosen Up', 1990, '26', 1, true, 'rim', 394, 41, 0xc4c8cc, { fork: 'clamp', straightFork: true, lug: 0x6a4a9c }, 'The legs come off for packing. Nobody has ever packed it.', { give: 0.9 }),
  F('second-opinion', 'larry', 'Second Opinion', 1994, '26', 1.125, false, 'rim', 398, 44, 0xc23a2e, { fork: 'clamp', straightFork: true, lug: 0x26282b }, 'One leg said left. The bolts said no.', { give: 0.9 }),
  F('burr', 'rugbrod', 'Burr', 2022, '26', 1.125, false, 'both', 400, 43, 0x9b9388, { fork: 'yoke', plateFork: true, bosses: { fork: 8, color: 0xc49a4a } }, 'Things stick to it. Bags, mostly.', { kg: 0.15, plus: true }),
  F('teasel', 'rugbrod', 'Teasel', 2023, '26', 1, false, 'both', 400, 43, 0x4c5a45, { fork: 'yoke', plateFork: true, bosses: { fork: 3 } }, 'The same, for skinny old head tubes. It forgives them.', { plus: true }),
  F('snowdrift', 'grumble', 'Snowdrift', 2015, '26', 1.125, false, 'disc', 474, 47, 0x3f4a50, { uni: true, straightFork: true }, 'Wide enough to lose a sandwich in.', { fat: true, kg: 0.15 }),
  F('both-hands', 'egret', 'Both Hands', 2017, '26', 1.125, false, 'both', 402, 50, 0x5f8f7f, { fork: 'twin', sweptFork: true }, 'Posts and a disc mount, for people who can’t decide.', { kg: 0.05 }),
  F('elbow-room', 'burnttoast', 'Elbow Room', 2021, '650b', 1.125, false, 'disc', 412, 56, 0xe3bf4a, { fork: 'biplane', sweptFork: true }, 'Room for a big tire, and the mud that came with it.'),
  F('plus-one', 'lavalamp', 'Plus One', 2022, '650b', 1.125, false, 'disc', 432, 50, 0xb8432c, { uni: true, straightFork: true }, 'Bring the big tires. It said you could.', { plus: true, kg: 0.05 }),
  F('second-breakfast', 'rugbrod', 'Second Breakfast', 2019, '650b', 1.125, false, 'rim', 405, 60, 0x9a4a30, { fork: 'round', sweptFork: true }, 'Soft, brown and brazed. Goes well with butter.', { give: 1.15 }),
  F('porteur', 'pample', 'Porteur', 1976, '650b', 1, true, 'rim', 410, 64, 0x86a9b8, { fork: 'flat', oval: true, hook: true, lug: SILVER }, 'It bends at the very end, like a good story.', { give: 1.2 }),
  F('far-road', 'drywash', 'Far Road', 2021, '700c', 1.125, false, 'disc', 432, 54, 0xb8703a, { uni: true, bosses: { fork: 3 } }, 'Three bolts a side, for whatever you forgot to leave behind.'),
  F('gravel-hymn', 'nightbus', 'Gravel Hymn', 2020, '700c', 1.125, false, 'disc', 416, 50, 0x2a3a4a, { fork: 'flat' }, 'Flat crown, thin blades, fourteen verses.', { kg: -0.05, give: 1.1 }),
  F('stilts', 'oddduck', 'Stilts', 2022, '700c', 1.125, false, 'disc', 470, 62, 0xe0a83a, { uni: true }, 'Tall, for tall wheels in tall weeds.', { plus: true, kg: 0.1, give: 1.1 }),
  F('milk-round', 'archway', 'Milk Round', 1993, '700c', 1.125, true, 'rim', 416, 58, 0xe9e2cf, { fork: 'flat', sweptFork: true, oval: true }, 'Quiet enough for five in the morning.', { give: 1.1 }),
  F('errand', 'grumble', 'Errand', 2008, '700c', 1.125, false, 'rim', 408, 46, 0x4f6f86, { fork: 'sloping' }, 'There and back, with milk.'),
  F('campanile', 'celestino', 'Campanile', 1974, '700c', 1, true, 'rim', 410, 55, 0x8fd0c0, { fork: 'sloping', oval: true, hook: true, lug: SILVER }, 'Stands up straight, then bows at the bottom.', { kg: -0.1, give: 1.15 }),
  F('old-hundred', 'pemberton', 'Old Hundred', 1938, '700c', 1, true, 'rim', 414, 66, 0x2f4f3a, { fork: 'flat', sweptFork: true, oval: true, lug: 0xc8b26a }, 'Bent slowly, by someone humming.', { give: 1.25 }),
];

// How long a frame's own fork is, axle to crown race, and the part of that along the steerer (m).
const along = f => { const s = rad(f.headAngle); return (f.stack - f.bbDrop - f.headTube * Math.sin(s) + f.rake * Math.cos(s)) / Math.sin(s); };
export const forkLength = f => Math.hypot(along(f), f.rake);
// The widest tire a fork has room for under its crown, mm, whatever frame it is on.
export const forkRoom = k => { const r = k.rake / 1000, a = Math.sqrt((k.length / 1000) ** 2 - r * r); return Math.floor((Math.hypot(a - CROWN, r) - TYRE_GAP - RIM[k.wheel]) * 1000 + 1e-6); };

// The frame with another fork in it: the whole frame tips about its back axle until both wheels are on the ground, so a longer one slackens the angles, lifts the bottom bracket and brings the bars up and back.
export function forked(f, k) {
  if (!k || k.id === 'none' || f.bed || f.own) return f;
  const rake = k.rake / 1000, want = Math.sqrt((k.length / 1000) ** 2 - rake * rake), back = Math.sqrt(f.chainstay ** 2 - f.bbDrop ** 2);
  const tip = d => { const s = Math.sin(d), c = Math.cos(d), deg = d * 180 / Math.PI; return { ...f, rake, headAngle: f.headAngle - deg, seatAngle: f.seatAngle - deg, bbDrop: f.bbDrop * c - back * s, stack: f.stack * c + f.reach * s, reach: f.reach * c - f.stack * s }; };
  let lo = -0.12, hi = 0.12;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (along(tip(mid)) < want) lo = mid; else hi = mid; }
  const out = tip((lo + hi) / 2), { lug, bosses, ...look } = k.look;
  return { ...out, threaded: k.threaded, own: f, forkPart: k, forkColor: k.color, look: { ...f.look, fork: null, uni: null, sweptFork: false, straightFork: false, plateFork: false, oval: false, hook: false, forkLug: lug, ...look, ...(bosses && { bosses: { ...f.look?.bosses, ...bosses } }) } };
}

// Why a fork won't go on a frame, or null. brake: 'rim', 'disc' or null for a bike with none; wheel: the wheels it has.
export function whyFork(k, f, { brake = null, wheel = f.wheel } = {}) {
  if (!k || k.id === 'none') return null;
  const inch = x => x === 1 ? '1"' : '1⅛"', own = forkLength(f), off = k.length / 1000 - own;
  if (f.bed) return 'a cargo bike’s fork is out in front on a rod: only its own fits';
  if ((f.wheelF ?? wheel) !== k.wheel) return `made for ${k.wheel === '26' ? '26"' : k.wheel} wheels`;
  if (k.steerer !== f.steerer) return `a ${inch(k.steerer)} steerer, and the frame’s head tube takes ${inch(f.steerer)}`;
  if (f.mounts === 'bolt') return 'the frame’s brakes bolt through the crown, and this one isn’t drilled for it';
  if (brake && k.mounts !== 'both' && k.mounts !== brake) return brake === 'disc' ? 'no mount for a disc brake' : 'no posts for a rim brake';
  if (off > LONGER) return `${Math.round(off * 1000)} mm too long: the front would sit up like a chopper`;
  if (off < -SHORTER) return `${Math.round(-off * 1000)} mm too short: the front would dive and the pedals would hit the ground`;
  return null;
}
