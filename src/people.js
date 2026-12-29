// People about the map (Finn, 2026-12-18: "maybe more NPC's too? even ones who want bikes?"): riders standing by
// their bikes a little way back from where the sprints start. Some want a bike built (a kind from the build book): build it,
// keep it in your garage, then sell it to them. Mo races, and is in the story (story.js); Pete has lost his saddlebag
// out on the trail. Nothing here draws: main.js draws them and story.js gives them their parts in the story.
import { SEGMENTS, WORKSHOPS, blocked, surfaceAt, height } from './world.js';
import { BOOK } from './buildbook.js';
import { quest } from './pay.js';

// looks: shirt, trousers, skin, hair, hat (or null). want: a build book entry's id. pay is on top of the bike's worth.
const ROSTER = [
  { id: 'mo', name: 'Mo', role: 'racer', look: [0x1f8a70, 0x222222, 0x8d5a3b, 0x1a1a1a, 0xf2c531],
    line: 'Fastest on these trails, ask anyone. Well, ask me.' },
  { id: 'rosa', name: 'Rosa', role: 'buyer', want: 'country', pay: 10, look: [0xc2410c, 0x3f3f46, 0xe0b090, 0x5b3a1e, null],
    line: 'I want something to ride to the farm stand: comfy, swept-back bars, and somewhere to put the eggs.' },
  { id: 'pete', name: 'Pete', role: 'lost', look: [0x4b5563, 0x6b4f2e, 0xd9a47a, 0x9ca3af, 0x2f5d8a],
    line: 'My saddlebag came off somewhere back down the trail. Everything was in it.' },
  { id: 'theo', name: 'Theo', role: 'buyer', want: 'dropbar', pay: 12, look: [0x2563eb, 0x1f2937, 0xf1c9a5, 0xc08a3e, null],
    line: "I keep reading about drop bars on dirt in 1983. Build me one? A 26-inch mountain bike with drops." },
  { id: 'ines', name: 'Ines', role: 'buyer', want: 'period', pay: 18, look: [0x7c3aed, 0x111827, 0xc68e62, 0x111111, 0xdc2626],
    line: "A proper early-'90s bike, every dated part from the time. Nothing new on it, I'll check." },
  { id: 'gus', name: 'Gus', role: 'buyer', want: 'mule', pay: 10, look: [0x65a30d, 0x57534e, 0xe8bf9a, 0x7c2d12, 0x166534],
    line: "I'm off camping for a week. I need a bike with a rack that carries the lot." },
  { id: 'priya', name: 'Priya', role: 'buyer', want: 'armchair', pay: 12, look: [0xdb2777, 0x334155, 0xa86b45, 0x111111, null],
    line: 'My back has had it. The comfiest bike you can build me, please, sitting up tall.' },
  { id: 'arlo', name: 'Arlo', role: 'buyer', want: 'bullmoose', pay: 10, look: [0xeab308, 0x1e3a8a, 0xf0c8a0, 0xe5e7eb, 0x0f172a],
    line: 'I had a bike with a Bullmoose bar when I was a kid. One piece, bar and stem. Find me one.' },
];

// Where each stands: beside the trail, ten metres back from a sprint's start, on a side that is clear and dry.
// Sprints nearest town get the first people. The pump track (a lap) is left out.
const town = WORKSHOPS[0];
const gates = SEGMENTS.filter(s => !s.lap).map(s => ({ s, d: Math.hypot(s.pts[0] - town.x, s.pts[1] - town.z) })).sort((a, b) => a.d - b.d).map(g => g.s);
const clear = (x, z) => !blocked(x, z) && !blocked(x + 1.2, z) && !blocked(x - 1.2, z) && !blocked(x, z + 1.2) && !blocked(x, z - 1.2)
  && surfaceAt(x, z) !== 'water' && gates.every(g => Math.hypot(g.pts[0] - x, g.pts[1] - z) > 6);
export const PEOPLE = [];
const used = new Set();
ROSTER.forEach((p, k) => {
  for (let g = 0; g < gates.length * 2; g++) {
    const s = gates[(k + g) % gates.length];
    if (g < gates.length && used.has(s.name)) continue;        // one person to a sprint, while there are sprints to go round
    const [x0, z0, x1, z1] = s.pts, len = Math.hypot(x1 - x0, z1 - z0) || 1, fx = (x1 - x0) / len, fz = (z1 - z0) / len;
    for (const back of [10, 16, 22, 30]) for (const side of [4.5, -4.5, 6.5, -6.5, 3.5, -3.5, 9, -9]) {
      const x = x0 - fx * back - fz * side, z = z0 - fz * back + fx * side;
      if (!clear(x, z) || PEOPLE.some(q => Math.hypot(q.x - x, q.z - z) < 12)) continue;
      // They face the trail, with the bike parked beside them along it.
      used.add(s.name);
      PEOPLE.push({ ...p, x, z, y: height(x, z), facing: Math.atan2(fz * side, -fx * side), bikeAt: [x + fx * 1.4, z + fz * 1.4], along: Math.atan2(fx, fz), segment: s.name,
        ...(p.want && { kind: BOOK.find(e => e.id === p.want) }) });
      return;
    }
  }
});
export const person = id => PEOPLE.find(p => p.id === id);
export const TALK = 4;               // metres from someone at which the action button talks to them

// Pete's saddlebag: lying beside the trail about 150 m on along his sprint, or as far as it goes. pts: that stretch of trail.
export const BAG = (() => {
  const pete = person('pete');
  if (!pete) return null;
  const s = SEGMENTS.find(q => q.name === pete.segment), p = s.pts;
  let k = 0, run = 0;
  while (k < p.length - 4 && run < 150) { run += Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]); k += 2; }
  for (const side of [2.2, -2.2, 3, -3]) {
    const dx = p[k + 2] - p[k], dz = p[k + 3] - p[k + 1], l = Math.hypot(dx, dz) || 1, x = p[k] - dz / l * side, z = p[k + 1] + dx / l * side;
    if (!blocked(x, z) && surfaceAt(x, z) !== 'water') return { x, z, pts: p.slice(0, k + 2) };
  }
  return { x: p[k], z: p[k + 1], pts: p.slice(0, k + 2) };
})();
export const BAG_PAY = quest(8);

// What a buyer pays for a bike: seven tenths of its parts' new worth (garage.js worth; trade-in gives four tenths a part)
// and a bit for the building.
export const offer = (p, worth) => Math.round(worth * 0.7) + quest(p.pay);
