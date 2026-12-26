// Chapter four, The Long Way Round: what its islands share. The four side islands off The Big Ring each have a small chapter of their own,
// all numbered 4, taken in any order: a few repairs, who each lets go somewhere, and one thing Wren left there with a postcard that was
// never posted. An island is a file like the others (lochring.js), run by repairs.js. An island told is noted in state.late (the rider's
// save), by map id; the chapter itself stays 4, and on the last of them told is Wren (wren.js). No rendering.
import * as world from './world.js';
import { MAPS } from './maps.js';
import { PEOPLE } from './people.js';
import { locals } from './locals.js';
import { steps, clear } from './workorder.js';
import { hasWing } from './farcups.js';

// Places, worked out when first asked for and kept: half an island is still being laid when its file is read.
const kept = new Map();
export const once = (k, f) => () => { if (!kept.has(k)) kept.set(k, f()); return kept.get(k); };
const by = (x, z, r0 = 0, r1 = 14, ok) => clear(x, z, r0, r1, ok) ?? { x, z, stand: [x, z, 0] };
export const near = (k, f, r0, r1, ok) => once(k, () => { const q = f(); return by(q.x, q.z, r0, r1, ok); });
export const spot = (x, z, r0 = 0, r1 = 14) => near(`${x},${z}`, () => ({ x, z }), r0, r1);
export const seen = n => world.SIGHTS.find(q => q.n.replace(/^The |'/g, '') === n.replace(/^The |[’']/g, '')) ?? { x: 0, z: 0 };
export const sight = (n, r0 = 2, r1 = 16) => near(`sight:${n}`, () => seen(n), r0, r1);
// The same place to stand, with the small pin over the thing itself: [x, z, how much higher than a person's head].
export const pin = (f, m) => () => ({ ...f(), mark: m() });
export const beside = (f, k, r0 = 3, r1 = 14) => { const g = near(k, f, r0, r1); return () => g().stand; };
export const who = id => PEOPLE.find(p => p.id === id) ?? locals().find(a => a.id === id) ?? { x: 0, z: 0 };
export const stand = f => () => { const q = f(); return q && { x: q.x, z: q.z, yaw: q.stand?.[2] ?? 0 }; };
// Somewhere to be at an hour of the day (`hours`): by a place, or by wherever an order sent somebody.
let spots = 0;
export const close = (f, r0, r1 = r0 + 9) => { const k = `hours${spots++}`; return s => { const q = f(s); return q ? near(k, () => Array.isArray(q) ? { x: q[0], z: q[1] } : q, r0, r1)().stand : null; }; };
export const visit = (order, r0) => close(s => s.work.came?.[order], r0);
export const day = h => h >= 9 && h < 16.5, evening = h => h >= 16.5 && h < 23, early = h => h >= 5 && h < 9, wet = (h, rain) => rain;

export const lender = (name, id) => steps({ name, where: () => who(id) });
export const back = (id, label, say, more) => ({ where: () => who(id), r: 5, label, say, ...more });
export const has = (s, id) => !!s.work?.done.includes(id);
export const told = s => s.work?.end >= 1;
export const find = (name, note) => (s, p, ev) => ev.push({ kind: 'find', name, note });
export const pick = (list, n) => list[n % list.length];

// The first fork (Finn, 2026-12-25: "after the middle island there's a fork where you can go fix things on one of two islands? and you can go to whichever one first?"): after Wrenchberg,
// these two, either first, and The Big Ring once both are told. The other two come after it. TURNED is what Hal's letter ends on then.
export const FORK = 2.5, FIRST = ['highland', 'bridges'];
export const TURNED = `P.S. This came for you, from the Authority, which may also be me. “Dear Tech. There is a clock on the big island, at Hollis. It has been ten past four there for some time. No rush.”`;
// The two things the first fork gives you, one an island, and each opens places on all of them (farcups.js).
export const giveWing = (s, p, ev) => { if (hasWing(s)) return; s.wing = true; ev.push({ kind: 'find', name: 'A paraglider', note: 'It’s a wing, in a bag. On foot, take it in your hand, face down a slope and open it. Off a jump on the bike it works too.' }); };
export const giveBoat = (s, p, ev) => { if (s.boats?.oru) return; (s.boats ??= { oru: false, paddled: 0, sailed: 0 }).oru = true; ev.push({ kind: 'find', name: 'A folding kayak', note: 'An Oru Inlet, flat as a suitcase. It rides on the bike. Stop by any water and unfold it; the bike comes along on the bow.' }); };

// What she left, and the card with it: the last step of an island.
export const postcard = (map, text) => (s, ev) => {
  s.late = { ...s.late, [map]: true };
  if (s.chapter === FORK && FIRST.every(id => s.late[id])) { s.chapter = 3; s.work.turned = true; }   // both of the first fork told: The Big Ring
  ev.push({ kind: 'paper', head: 'A postcard, stamped, never posted', goal: `The Transit Depot, ${MAPS.tutorial.name}`, text: `“${text}”` });
};
