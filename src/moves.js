// Moves to learn (Finn, 2026-12-23: "things in the tutorial to teach people about like double X to ride indefinitely and stuff like that.
// Maybe some of the tricks"): a few handy controls and the first tricks, each with how it is done on what you are holding. All of it is
// optional: they are missions on the mission book's Challenges tab (and Learn tricks on the pause menu), none opens by itself, and one is
// off the list the moment you have done it, asked or not. A trick is known by the trick list (tricklist.js), which pays for its first time;
// a control by state.knows, written where it is used. No rendering; main.js shows the words and goes on to the next.
export const GROUP = 'Tricks to learn';
const by = (pad, touch, p, t, k) => touch ? t : pad ? p : k;
const back = (pad, touch) => by(pad, touch, 'pull the stick back', 'hold Lean', 'hold Z'), hop = (pad, touch) => by(pad, touch, 'Circle', 'Pump, slid upward', 'Space');
const JUMP = 'Come at a big tabletop at 16 mph or more: the star is on one.';

// when: what it takes for there to be anything to learn.   tricks: any of these on the trick list will do.   jump: wants a tabletop.   rail: wants something to grind (grindspots.js).
export const MOVES = [
  { id: 'keep', name: 'Keep pedalling, hands free', when: (pad, touch, s) => pad && s.settings?.easyPedal !== false,
    say: () => 'Tap Cross twice, quickly, and let go. The pedals keep turning by themselves. Cross again stops them, and so does a brake.' },
  { id: 'stepoff', name: 'Step off while the bike is rolling', when: () => true,
    say: (pad, touch) => `Rolling along, under 15 mph, ${by(pad, touch, 'tap Triangle twice, quickly', 'press Off bike', 'press H')}. You run it out and the bike lies down by itself.` },
  { id: 'call', name: 'Call the bike to you', when: (pad, touch, s) => !touch && s.settings?.bikeCall !== 'walk',
    say: (pad, touch, s) => { const held = s.settings?.bikeCall === 'hold'; return `On foot, well away from the bike, ${pad ? held ? 'hold L2 with your hands free' : 'press Circle' : held ? 'hold B' : 'press B'}. It comes to you, and you're on it.`; } },
  { id: 'wheelie', name: 'Pull a wheelie', tricks: ['wheelie'],
    say: (pad, touch) => `Keep pedalling and ${back(pad, touch)}. Hold the front wheel up for 80 ft. A touch of the back brake sets it down if you go too far.` },
  { id: 'manual', name: 'Hold a manual', tricks: ['manual'],
    say: (pad, touch) => `A wheelie with no pedalling. Get rolling, stop pedalling, then ${back(pad, touch)} for 50 ft. Down a gentle hill is easiest.` },
  { id: '180', name: 'Hop a 180', tricks: ['180', '540'],
    say: (pad, touch) => `Rolling, hop with ${hop(pad, touch)}, keep it held, and ${pad || touch ? 'push the stick all the way to one side' : 'hold A or D'}. You land rolling backwards. To come round again, ${back(pad, touch)} and steer to one side.` },
  { id: 'stall', name: 'Stall on a log or a rock', tricks: ['stall', 'frontstall', 'rearstall', 'nosepick', 'backstall'],
    say: (pad, touch) => `Roll up to it at an easy pace, about 9 mph. Hop onto it with ${hop(pad, touch)} and land with both brakes held (${by(pad, touch, 'L2 and R2', 'Front and Rear', 'S')}). Balance with ${pad || touch ? 'the stick' : 'A and D'}, then hop off.` },
  { id: 'whip', name: 'Throw a whip', tricks: ['whip'], jump: true,
    say: (pad, touch) => `${JUMP} Tap ${hop(pad, touch)} at the lip and let it go. In the air, steer hard to one side, then let the bike come back in line before you land.` },
  { id: 'backflip', name: 'Land a backflip', tricks: ['backflip', 'doubleback'], jump: true,
    say: (pad, touch) => `${JUMP} Hop at the lip with ${hop(pad, touch)} and keep it held, and ${back(pad, touch)} as far as it goes. Hold both until you're right way up.` },
  { id: 'frontflip', name: 'Land a front flip', tricks: ['frontflip', 'doublefront'], jump: true,
    say: (pad, touch) => `${JUMP} Hop at the lip with ${hop(pad, touch)} and keep it held, and ${by(pad, touch, 'push the stick right forward as you take off', 'push the stick right up as you take off', 'press W as you take off')}. Ease off the pedals on the way in, or it is just pedalling.` },
  { id: 'barspin', name: 'Spin the bars', tricks: ['barspin', 'doublebar'],
    say: (pad, touch) => `Hop with ${hop(pad, touch)}, keep it held, and ${by(pad, touch, 'press R1', 'press the harder gear', 'press E')} straight away. The bars go round and your hands catch them. Off a jump there is time for two. Or hold a wheelie or a manual and tap ${by(pad, touch, 'Triangle', 'Walk', 'F')}.` },
  { id: 'tailwhip', name: 'Whip the tail round', tricks: ['tailwhip', 'doubletail'],
    say: (pad, touch) => `The same with ${by(pad, touch, 'L1', 'the easier gear', 'Q')}: the bike goes round under you. A flat hop only just has the time, so go early or off a jump.` },
  { id: 'nohander', name: 'Let go of the bars', tricks: ['nohander'], jump: true,
    say: (pad, touch) => `${JUMP} In the air hold ${by(pad, touch, 'Triangle', 'Foot', 'F')} and ${back(pad, touch)}. Let go before you land. The stick forward is a superman, to one side a can-can.` },
  { id: 'bonk', name: 'Bonk off a tree', tricks: ['bonk'],
    say: (pad, touch) => `Ride at a tree, hop just before it with ${hop(pad, touch)} and keep it held. The wheels push off the trunk.` },
  { id: 'grind', name: 'Grind a rail', tricks: ['grind', 'slide', 'longgrind', 'fakiegrind'], rail: true,
    say: (pad, touch) => `The star is on a rail, a log or a ledge beside the trail. Ride along next to it, hop with ${hop(pad, touch)} and steer a little toward it: it takes hold by itself. Hop again to pop off, or just slide to the end.` },
];

// The first time you ride along a log, once: its side is there too (main.js; docs/tricks.md, "Every log bridge").
export const logHint = (pad, touch) => `Steer to the side of a log and you grind along it. ${by(pad, touch, 'Circle pops', 'Pump, slid upward, pops', 'Space pops')} you off.`;

export const known = (s, m) => m.tricks ? m.tricks.some(t => s.trickList?.[t]) : !!s.knows?.[m.id];
// Those there are for you, with what you are holding; and those still to learn, in order.
export const moves = (s, pad, touch) => MOVES.filter(m => !m.when || m.when(pad, touch, s));
export const toLearn = (s, pad, touch) => moves(s, pad, touch).filter(m => !known(s, m));
export const moveOf = id => /^move:/.test(id ?? '') ? MOVES.find(m => `move:${m.id}` === id) : undefined;

// The tabletop to learn on: the nearest, but the one you were on stays until another is a good deal nearer. Every table at least this high
// gives a held hop the second of air a flip wants at 16 mph; the drops don't (check.mjs flips off the ones the star can pick).
export const tables = jumps => jumps.filter(j => j[5] === 'table' && j[4] >= 0.7);
let on = null;
export function jumpFor(jumps, x, z) {
  const far = j => Math.hypot(j[0] - x, j[1] - z), near = tables(jumps).sort((a, b) => far(a) - far(b))[0];
  if (!near) return null;
  if (!on || !jumps.includes(on) || far(on) > far(near) + 150) on = near;
  return { x: on[0], z: on[1] };
}
