// Dana's bench: how bikes work, for anyone who wants to know (Finn, 2026-12-23: "a few missions in the game that sort of teach you
// about a few aspects of bike maintenance and compatibility ... they don't have to be critical to the story, You could just buy a
// bike at the store and not think about it too much ... it should always be a part of the early game on the starting island that you
// can learn about bikes"). No rendering, and nothing in the story waits on any of it. story.js keeps what is open and done,
// main.js shows the bench.
//
// Two kinds. A job (`begin`, `done`) is something to do to your own bike, and opens as a side quest; `can(s, open)` says why not yet, open
// being whether you can get in at home. A question (`q`) is asked at
// the bench, over the bike in Dana's stand, which is the stock one: which of three parts goes on it. The answers are never written
// down here: `judge` asks the game's own rules (catalogue.js why and gearing), so a lesson can't teach what the game doesn't do.
// check.mjs fails if a question has other than one right answer. `learn` is what it comes to, and stays in the mission book.
import { STOCK, PARTS, normalise, resolve, why, gearing, title, fitOf } from './catalogue.js';
import { kitOf, on as breaks, troubleName } from './breakdowns.js';
import { offOf, toFit } from './stand.js';
import { REAL } from './garage.js';
import * as US from './units.js';

const B = (pad, touch, a, b, c) => touch ? b : pad ? a : c;
export const BENCH = normalise(STOCK), BIKE = '’92 Cordillera';
export const AIR = 3, AIR_RIDE = 60;        // clicks of the tyre pressure that count as a change, and the metres to ride on it
// What to do next about it, for the list and the goal line. clicks: how far it is from where it was. ridden: metres on it since.
export const airGoal = (clicks, ridden) => clicks < AIR ? `Tire pressure: three clicks softer or firmer${clicks ? ` (${clicks} of ${AIR})` : ''}` : `Ride on your new pressure: ${US.feet(Math.max(0, AIR_RIDE - ridden))} to go`;
export const APART = 3;      // different parts to have had off the bike
// The parts that have been off your bike in a lesson: taken off, or another put in their place (Finn, 2026-12-30: "I went to the stand and
// replaced a few parts and nothing really happened"). b is the lesson's own: { off: [places], frame, was }. Called while the parts screen is open
// (the world waits then) as well as from the world, since a bike has to be whole before you can leave it.
export function apart(b, s) {
  const off = offOf(s), real = REAL.filter(k => k !== 'frame');
  if (!Array.isArray(b.off) || b.frame !== s.build.frame) { b.off = off.filter(k => real.includes(k)); b.frame = s.build.frame; b.was = Object.fromEntries(real.filter(k => !off.includes(k)).map(k => [k, s.build[k]])); }
  if (!s.free) for (const k of real) if (!b.off.includes(k) && (off.includes(k) || (b.was[k] ?? 'none') !== 'none' && s.build[k] !== b.was[k])) b.off.push(k);
  const out = toFit(s).length;
  return { n: b.off.length, out, done: b.off.length >= APART && !out };
}
export const apartGoal = ({ n, out }) => n < APART ? `Take three parts off your bike${n ? ` (${n} of ${APART})` : ''}` : out ? `Put the parts back on: ${out} to go` : 'Ride it out of the shed, whole';

const partOf = (slot, id) => PARTS[slot].find(p => p.id === id);
const stock = gearing(resolve(BENCH));
// What is wrong with a part on the bench bike, by the game's rules, or '' if it goes on and works.
export function judge(slot, id) {
  const no = why(slot, partOf(slot, id), BENCH);
  if (no) return no;
  const g = gearing(resolve({ ...BENCH, [slot]: id }));
  return g.shift < stock.shift * 0.9 || g.brake < stock.brake * 0.9 ? g.notes.find(n => !stock.notes.includes(n)) ?? 'it doesn’t work with the rest' : '';
}
// Turns of the back wheel for one of the pedals.
export const turns = ([ring, cog]) => ring / cog;
const GEARS = [[46, 12], [24, 28], [24, 12]];

export const LESSONS = [
  { id: 'school-air', name: 'Tire pressure', note: 'Free, and you feel it most', goal: 'Change your tire pressure and ride on it', pay: 3,
    begin: s => ({ psi: fitOf(s.build).psi, from: s.odo ?? 0 }),
    done(s, base) { if (Math.abs(fitOf(s.build).psi - base.psi) < AIR) base.from = s.odo ?? 0; return (s.odo ?? 0) - base.from > AIR_RIDE; },
    now: (s, base) => airGoal(Math.abs(fitOf(s.build).psi - base.psi), (s.odo ?? 0) - base.from),
    say: (pad, touch) => `Start with air. It costs nothing and you’ll feel it more than any part I sell. Open ${B(pad, touch, 'Parts (Create)', 'Parts', 'the parts (I)')}: Bike, Bike fit, Tire pressure. Three clicks softer for the dirt, or three firmer for the road. Then ride up the street on it.`,
    learn: 'Soft tires wrap round stones, so they grip and stop shaking you. Too soft and the rim hits the rock. Firm ones roll quicker on pavement and skip about on dirt. A fat tire wants less air than a thin one. Nobody agrees on the number, so let some out and see.' },
  { id: 'school-oil', name: 'Oil a chain', note: 'Two minutes, and everything lasts longer', goal: 'Oil your chain', pay: 3,
    begin(s) { s.lubed = 0; s.lube = (s.lube ?? 0) + 1; },
    done: s => s.lubed > 0,
    say: (pad, touch) => `I’ve wiped your chain down to bare metal, so it’ll squeak at you. Here’s a bottle. Open ${B(pad, touch, 'Parts (Create)', 'Parts', 'the parts (I)')}, go to Carried, and it’s there: Lube the chain.`,
    learn: 'A drop on every roller, turn the pedals back a few times, then wipe the outside dry. The oil that works is inside. What’s left outside only picks up grit. A dry chain wears about three times as fast, and a worn chain files the cogs down with it, and those cost more than a chain.' },
  { id: 'school-flat', name: 'Fix a flat', note: 'So you never have to walk home', goal: 'Fix your flat tyre', pay: 3,
    can: s => !breaks(s) ? 'Breakdowns are off in this game, so nothing goes flat' : s.trouble && s.trouble.kind !== 'flat' ? `Your bike has a ${troubleName(s.trouble)}: that first` : '',
    begin(s) { const k = kitOf(s); k.roll = true; k.tubes = (k.tubes ?? 0) + 1; s.trouble ??= { kind: 'flat', where: 'rear' }; },
    done: s => !s.trouble,
    say: (pad, touch) => `Right, I’ve put a thorn in your back tyre. You did ask. Here’s a tool roll and a spare tube. Wheel it a few yards off from my counter, stop, and ${B(pad, touch, 'tap Triangle', 'press Act', 'press Enter')} to fix it. Better to do the first one here than in the rain.`,
    learn: 'One side of the tyre off, the old tube out, then run your fingers round the inside of the tyre and find the thorn. Skip that and you’ll do it twice. A patch saves the tube. Two little holes side by side is a pinch: the rim hit something, and you want more air.' },
  { id: 'school-apart', name: 'Take a bike apart', note: 'At your own stand, at home', goal: `Take ${APART} parts off a bike at home, and put it back together`, now: (s, base) => apartGoal(Array.isArray(base.off) ? { n: base.off.length, out: toFit(s).length } : { n: 0, out: 0 }), pay: 5, home: true,
    can: (s, open) => s.free ? 'Not in free build: nothing there comes off' : open ? '' : 'Once your own door opens: the shed at home is stuck shut',
    begin(s) { const b = {}; apart(b, s); return b; },
    done: (s, base) => apart(base, s).done,
    say: (pad, touch) => `You can’t break it by taking it apart. Go home, put it in your stand, open Bike, This bike, and take three things off. Pedals, saddle, whatever you like. Then put them back on. ${B(pad, touch, 'Undo is on the touchpad', 'There’s an Undo', 'U is undo')} if you get lost.`,
    learn: 'Most of a bike is a few Allen keys. Right tightens and left loosens, except the left pedal, which is the other way round. Grease anything with a thread. And parts hang on each other: bars on the stem, tyres on the rims. Take one off and whatever hangs on it comes too.' },

  { id: 'school-tyre', name: 'Which tyre goes on?', note: 'Wheel sizes', slot: 'tyres', picks: ['rene-herse-barlow-pass', 'surly-nate', 'specialized-ground-control'], pay: 2,
    q: `The ${BIKE} in my stand has 26-inch wheels. Which of these goes on it?`,
    learn: 'A tyre has two numbers: the wheel it’s for, and how wide it is. The first has to match, no arguing. The second has to fit the rim, and has to fit through the frame. Both are on the side of the tyre. Read yours before you buy one.' },
  { id: 'school-stem', name: 'Which stem fits?', note: 'Forks, and what holds the bars', slot: 'stem', picks: ['syncros-cattle-prod', 'kalloy-quill-1', 'velo-orange-threadless-1'], pay: 2,
    q: `Its fork is an old threaded one, 1⅛ inches across. Which stem will hold the bars up?`,
    learn: 'Old forks are threaded, and a quill stem slides down inside. New ones stick up out of the frame, and the stem clamps round the outside. That’s threadless. Either way the size has to match: 1 inch or 1⅛. The other end has to match your bars, too.' },
  { id: 'school-levers', name: 'Which levers stop it?', note: 'Brakes and how far they pull', slot: 'levers', picks: ['shimano-xtr-m950-levers', 'shimano-mt200-levers', 'dia-compe-ss5'], pay: 2,
    q: 'It has cantilever brakes, the kind with a wire across the top of the tyre. Which levers go with them?',
    learn: 'A lever pulls a certain length of cable. Cantilevers want a short pull, and V-brakes want a long one. Mix them and you get a weak brake, or a lever that hits the bar before you stop. Disc brakes with a hose use fluid, so they need their own levers.' },
  { id: 'school-clicks', name: 'Which shifters click?', note: 'Speeds, and why brands matter', slot: 'shifters', picks: ['shimano-xt-m737-shifters', 'shimano-xt-m735-shifters', 'sram-esp-9-shifters'], pay: 2,
    q: 'Seven cogs on the back and a Kitamori derailleur. Which shifters land on a gear every click?',
    learn: 'Each click pulls the cable just far enough for one cog. So the shifters want the same number of speeds as the cogs, and they have to pull the way that derailleur expects, which mostly means the same make. Or use friction levers. No clicks, so they work with anything, and you find the gear by feel.' },
  { id: 'school-hill', name: 'Which gear for a hill?', note: 'What the cogs are for', gears: GEARS, pay: 2,
    q: 'Steep hill, and you’re sitting down. Which gear do you want?',
    learn: 'Small in front and big behind is the easy one: 24 and 28 is a bit less than one turn of the wheel for each turn of the pedals. 46 and 12 is nearly four, and that’s for the other side of the hill. Change before you’re on the steep part, while your legs are still turning.' },
];

// A question's answers: [{ label, slot, id, right, no }]. `no` is why not, in the game's own words.
export function answers(l) {
  if (l.gears) {
    const easy = Math.min(...l.gears.map(turns));
    return l.gears.map(g => ({ label: `${g[0]} teeth in front, ${g[1]} behind`, right: turns(g) === easy, no: turns(g) === easy ? '' : `one turn of the pedals is ${turns(g).toFixed(1)} turns of the wheel, and there’s an easier one` }));
  }
  return l.picks.map(id => { const no = judge(l.slot, id), p = partOf(l.slot, id); return { label: `${title(p)}${l.slot === 'tyres' ? `, ${sizeOf(p)}` : ''}`, slot: l.slot, id, right: !no, no }; });
}
const sizeOf = p => (p.fit['26'] ?? Object.values(p.fit)[0])[0];

export const ALL_PAY = 10, ALL_KITS = 2;
export const ALL_SAID = 'That’s everything I’ve got. You know more than most of the people who come in here, and some of the people who work here. Two tune-up kits, on me. And if you still just want to buy one whole and ride it, I won’t think less of you.';
