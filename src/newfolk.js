// The people behind the newest things (Finn, 2026-12-29: "definitely add people for the new things"): Linnet, who flies the mail; Mudge of the swamp; Cornelia, captain of the Kettle; Fitch, who built the
// drone lift; and three from the village under Steeple Water. Who they are, their day, their words and the one quick job each has. No drawing: newfolkPlay.js runs it, routines.js walks them round.
// Where they stand comes from the things themselves (moorings, airboats, carriers, runs), so an island drawn again takes them along. No dice, nothing laid on the land. All words and numbers are Claude's.
import * as world from './world.js';
import { MAP_ID, SECOND, BARE } from './maps.js';
import { load } from './second/save.js';
import { works } from './year/fleet.js';
import { MOORINGS, RUNS } from './planeland.js';
import { WET } from './wetlands.js';
import { fits } from './motors.js';
import { quest } from './pay.js';

export const PAY = quest(5), AGAIN = quest(1);        // the first time, and any after it
const hyp = Math.hypot, once = f => { let v, had = false; return () => had ? v : (had = true, v = f()); };
const kettle = world.PLACES_CARRIERS.find(c => c.kind === 'steamer'), plane = MOORINGS.find(m => m.kind === 'sea') ?? MOORINGS[0], swamp = world.AIRBOATS[0];
const spot = (x, z, name) => ({ x, z, name });
// Dry land round the drowned village, the same way every time: out from the church each way till the lake has ended.
const shores = once(() => { const out = [], [cx, cz] = WET.church, y = world.WATERS[world.waterAt(cx, cz)].y; for (let k = 0; k < 16; k++) for (let r = 22; r < 130; r += 3) { const x = cx + Math.sin(k * 0.3927) * r, z = cz + Math.cos(k * 0.3927) * r; if (world.waterAt(x, z) < 0 && world.height(x, z) > y + 0.3 && world.surfaceAt(x, z) !== 'water') { out.push(spot(x, z, 'Steeple Water')); break; } } return out; });

// Dry spots about r m off from (x, z), all round: near by, where the island's own lookouts are half a day's walk away.
const round = (x, z, r, name) => Array.from({ length: 12 }, (_, k) => spot(x + Math.sin(k * 0.5236) * r, z + Math.cos(k * 0.5236) * r, name)).filter(q => world.waterAt(q.x, q.z) < 0 && !['water', 'ice'].includes(world.surfaceAt(q.x, q.z)) && !world.walkBlocked(q.x, q.z, world.height(q.x, q.z)));

// here: where their thing is on this island, or nothing. own: places of theirs, beside the kinds in routines.js. day: as REGULARS in routinebook.js. job: ask (said once, and it is on), remind, thanks (the next
// time you talk), again (asked once more, for a little pay).
const all = [
  { id: 'linnet', name: 'Linnet', gait: 1.35, does: 'Flies the mail', here: () => plane && world.MAILBOXES.length > 2 && spot(plane.x, plane.z, 'the seaplane'), own: { thing: () => [spot(plane.x, plane.z, 'the seaplane')] }, near: Object.fromEntries(['water', 'view'].map(k => [k, () => round(plane.x, plane.z, 60, 'the seaplane')])),      // (near: where the plane is a long way from anywhere, these instead of the island's own)
    look: { skin: 4, hair: 'short', hairColor: 'auburn', beard: 'none', height: 177 }, kit: { head: 'none', top: 'thermal', over: 'detroit-jacket', bottoms: 'work-pants', shoes: 'work-boots', carry: 'scarf' },
    day: [[6, 'thing', 'coffee', 'Fog’s in. It was meant to come Tuesday.'], [9.5, 'water', 'write', 'Postcards. This one says “wish you were here.” It’s going one island over.'], [12.5, 'thing', 'nap', 'Lunch is when the wind says. The wind says now.'],
      [15.5, 'view', 'look', 'Rain, second class. Thursday, if they’ve put enough stamps on it.'], [18.5, 'thing', 'sit', 'Second post’s gone. I am the second post. I’ll go in a bit.']],
    job: { id: 'mail', title: 'Drop the mail', ask: 'Three bags, three mailboxes. Take any plane. Go low, let go early. The post forgives.', remind: 'Still three boxes. They haven’t moved. I like that about them.', thanks: 'Nobody’s complained. In the post that’s a parade.', again: 'More came in. It’s a flood of birthday cards. Three boxes, same as before.' } },
  { id: 'mudge', name: 'Mudge', gait: 1.1, does: 'Knows the swamp', here: () => swamp && WET && spot(swamp.x, swamp.z, 'the airboats'), own: { thing: () => world.AIRBOATS.slice(0, 1).map(b => spot(b.x, b.z, 'the airboats')), cabin: () => [spot(WET.cabin[0], WET.cabin[1], 'the cabin')] },
    look: { skin: 1, hair: 'shaggy', hairColor: 'grey', beard: 'big', height: 170 }, kit: { head: 'straw-hat', top: 'tee-forest', over: 'fishing-vest', bottoms: 'work-pants', shoes: 'wellies' },
    day: [[6, 'thing', 'coffee', 'Hear that? Peepers. They’re the size of a grape and they never shut up. Love them.'], [10, 'water', 'listen', 'It isn’t mud. It’s a path that hasn’t decided.'], [13.5, 'thing', 'nap', 'I’m guiding. This is what it looks like.'], [17, 'water', 'birds', 'That heron’s been cross with me since April. I said good morning wrong.'], [20.5, 'thing', 'sit', 'Night shift’s on. Listen to them clock in.']],
    job: { id: 'pumpkins', title: 'Round up the pumpkins', ask: 'My pumpkins floated off. All five. Who knew? Take an airboat, bump into them, they’ll come quietly.', remind: 'Five pumpkins. Orange. In a swamp. You’ll manage.', thanks: 'I’ve tied them up now. Not tight. They’ve seen the world.', again: 'They’re out again. I heard them go. It’s sort of a plop.' } },
  { id: 'cornelia', name: 'Cornelia', gait: 1.2, does: 'Captain of the Kettle', here: () => kettle && spot(...kettle.a, 'the Kettle'), own: { thing: () => [spot(...kettle.a, 'the Kettle')] },
    look: { skin: 5, hair: 'long', hairColor: 'white', beard: 'none', height: 168 }, kit: { head: 'porter-cap', top: 'breton', bottoms: 'work-pants', shoes: 'boots' },
    day: [[6.5, 'thing', 'coffee', 'She’s a steam launch. She’s also how I make tea. It’s one pipe, don’t ask.'], [11, 'water', 'skim', 'Captain’s lunch. The crew’s having the same. I’m the crew.'], [14, 'thing', 'sweep', 'I swept the whole lake once. Well, my half.'], [17.5, 'view', 'look', 'From up here she looks as if she’s in charge.'], [20.5, 'thing', 'sit', 'Last boat’s whenever you like.']],
    job: { id: 'toast', title: 'Make toast on the Kettle', ask: 'Take her over, will you? Hold ✕ or Space to stoke, keep the needle in the green, and we’ll have toast by the far side.', remind: 'The bread’s on the boiler. All she needs is a crossing.', thanks: 'I think about that toast. Golden. Right to the corners.', again: 'I’ve cut two more slices. Shall we?' } },
  { id: 'fitch', name: 'Fitch', gait: 1.5, does: 'Built the drone lift', here: () => RUNS.length > 0 && spot(...RUNS[0].foot, `the foot of ${RUNS[0].n}`), own: { thing: () => [spot(...RUNS[0].foot, `the foot of ${RUNS[0].n}`)], runout: () => round(...RUNS[0].foot, 60, 'the run-out') },
    look: { skin: 2, hair: 'curly', hairColor: 'black', beard: 'none', height: 181 }, kit: { head: 'none', eyes: 'wire-specs', top: 'tee-mustard', bottoms: 'overalls', shoes: 'chucks-red', hands: 'fingerless' },
    day: [[7, 'thing', 'write', 'Day ninety. It waited for somebody who’d dropped a glove. I never taught it that.'], [10.5, 'runout', 'birds', 'Watching how the hawks do it. They cheat. They use the hill.'], [13, 'thing', 'coffee', 'It’s four fans and a floor. The clever bit is that it’s polite.'], [16.5, 'water', 'skim', 'The first one had a chair. People wouldn’t get out of it.'], [20, 'thing', 'look', 'It says goodnight. Two blinks. All right, I made it do that.']],
    job: { id: 'flips', title: 'Teach the drone to show off', ask: 'It’s shy. It only ever goes up and down. Would you show it a flip? Two would be better. Get it high first.', remind: 'Up high, take the stick, hold ✕ or F, and lean. It’s braver than it looks.', thanks: 'It did one by itself last night. It thought nobody saw.', again: 'It wants to go again. It’s been humming.' } },
  { id: 'euphemia', name: 'Euphemia', gait: 1, does: 'Ran the pub that’s now under the lake', here: () => WET && shores()[0], own: { shore: () => shores() },
    look: { skin: 0, hair: 'bun', hairColor: 'white', beard: 'none', height: 158 }, kit: { head: 'none', top: 'thermal', over: 'cardigan', bottoms: 'jeans-rolled', shoes: 'wellies' },
    day: [[7, 'shore', 'look', 'That’s my roof. It’s never once needed sweeping since.'], [11, 'shore', 'coffee', 'The beavers built the dam. It was a very good dam. It would’ve been rude to say anything.'], [15, 'shore', 'sit', 'We moved uphill and took the good doors. You never regret a good door.'], [19.5, 'shore', 'look', 'The lamps still come on down there. Nobody’s ever paid for it.']],
    job: { id: 'sign', title: 'Bring up the pub sign', ask: 'My pub’s the biggest roof out there. Is the sign still on the chimney? I’ve a new pub. It hasn’t got a name yet.', remind: 'The biggest roof, just past the steeple. Row, swim, I shan’t look.', thanks: 'It’s up over the bar. People ask what it means. I point at the lake.' } },
  { id: 'abner', name: 'Abner', gait: 1.1, does: 'Lived at number four, under the lake', here: () => WET && shores()[1], own: { shore: () => shores().reverse() },
    look: { skin: 6, hair: 'bald', hairColor: 'white', beard: 'full', height: 179 }, kit: { head: 'none', eyes: 'wire-specs', top: 'flannel-red', bottoms: 'jeans-rolled', shoes: 'bean-boots', carry: 'neck-bandana' },
    day: [[6.5, 'shore', 'fish', 'I caught a trout in my own kitchen. From up here, but still.'], [11.5, 'shore', 'nap', 'Forty years I wanted a house by the lake. I was off by about ten feet.'], [15.5, 'shore', 'skim', 'That one landed on the stairs, I think.'], [19, 'shore', 'sit', 'Best neighbors I ever had, trout. Quiet. Punctual.']],
    job: { id: 'door', title: 'Knock at number four', ask: 'We took the good doors. We left mine, it sticks. It’s floated up by the roofs. Would you knock? I’ve always wondered.', remind: 'The red one, stood up in the water. Just a knock. Be polite.', thanks: 'Somebody knocked back! I’m not asking who. It’s nice that it’s lived in.' } },
  { id: 'gwendolyn', name: 'Gwendolyn', gait: 1.2, does: 'Rings a bell that’s in a lake', here: () => WET && shores()[2], own: { shore: () => { const s = shores(); return [...s.slice(4), ...s.slice(0, 4)]; } },
    look: { skin: 3, hair: 'ponytail', hairColor: 'grey', beard: 'none', height: 186 }, kit: { head: 'none', top: 'fair-isle', over: 'slicker', bottoms: 'jeans-rolled', shoes: 'wellies' },
    day: [[7.5, 'shore', 'stretch', 'Ringer’s shoulders. I haven’t rung since the lake came up. I like to be ready.'], [12, 'shore', 'listen', 'It’s ten to twelve. It’s been ten to twelve for years. You get such a lot done.'], [16, 'shore', 'look', 'Three hundred and one steps, that steeple. You can do it in four now, from a boat.'], [20, 'shore', 'listen', 'On a still night it hums. That’s the trout, on the rope.']],
    job: { id: 'bell', title: 'Ring the drowned bell', ask: 'The bell’s still in that steeple. Get over there and give the rope a pull, would you? I’ll be listening.', remind: 'The steeple. In the lake. You can’t miss it, it’s the steeple in the lake.', thanks: 'I heard it from here. I went all quiet. Then I had a sandwich.' } },
];
export const EVERYONE = all;
// Whoever is on this island: in Explore, and in Story mode each from when the plot has room for them (year/fleet.js). The told stories have people of their own.
export const folkHere = once(() => SECOND && !BARE ? [] : all.filter(p => (!BARE || works(p.id, { map: MAP_ID, ...load() })) && p.here()));

// ---- The mail: three mailboxes near enough to each other to be one flight, not on the plane's doorstep ----
export const MAIL = { near: 24, hand: 6, high: 3 };
export const boxes = once(() => { const got = []; for (const m of [...world.MAILBOXES].sort((a, b) => hyp(a.x - plane.x, a.z - plane.z) - hyp(b.x - plane.x, b.z - plane.z))) if (got.length < 3 && hyp(m.x - plane.x, m.z - plane.z) > 110 && got.every(q => hyp(q.x - m.x, q.z - m.z) > 90)) got.push(m); return got; });
// A bag let go of: keeps most of the plane's speed, falls under a little parachute. Gives back where it came down, or null.
export function fall(b, dt) {
  b.vx *= Math.exp(-0.55 * dt); b.vz *= Math.exp(-0.55 * dt); b.vy += (-15 - b.vy) * Math.min(1, dt * 1.4); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
  const w = world.waterAt(b.x, b.z), g = world.height(b.x, b.z), y = w >= 0 ? Math.max(g, world.WATERS[w].y) : g;
  if (b.y > y) return null;
  b.y = y; b.wet = w >= 0; return b;
}
// The bag at (x, z): which box it is for (one still wanting its mail), and how far off it fell; hand: brought by somebody on the ground.
export const nearestBox = (x, z, got = 0) => boxes().map((m, i) => ({ i, d: hyp(m.x - x, m.z - z), m })).filter(q => !(got & 1 << q.i)).sort((a, b) => a.d - b.d)[0] ?? null;

// ---- The pumpkins: five places an airboat can get to from where it is drawn up, each well away from the last ----
export const PUMPKIN = { n: 5, near: 4.5 };
export const pumpkins = once(() => {
  if (!swamp) return [];
  const G = 5, key = (a, b) => `${a},${b}`, wl = (() => { for (let v = 0; v < 26; v += 0.5) { const w = world.waterAt(swamp.x + Math.sin(swamp.heading) * v, swamp.z + Math.cos(swamp.heading) * v); if (w >= 0) return { y: world.WATERS[w].y, x: swamp.x + Math.sin(swamp.heading) * (v + 3), z: swamp.z + Math.cos(swamp.heading) * (v + 3) }; } return null; })();
  if (!wl) return [];
  const open = (x, z) => { const w = world.waterAt(x, z); return w >= 0 && Math.abs(world.WATERS[w].y - wl.y) < 0.3 && fits('airboat', x, z, 0, wl.y, [], wl.y) && fits('airboat', x, z, Math.PI / 2, wl.y, [], wl.y); };
  const seen = new Map([[key(0, 0), 0]]), queue = [[0, 0]], got = [];
  while (queue.length && seen.size < 1500) { const [a, b] = queue.shift(), d = seen.get(key(a, b)); for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const k = key(a + i, b + j); if (seen.has(k) || !open(wl.x + (a + i) * G, wl.z + (b + j) * G)) continue; seen.set(k, d + 1); queue.push([a + i, b + j]); } }
  const at = [...seen].map(([k, d]) => { const [a, b] = k.split(',').map(Number); return { x: wl.x + a * G, z: wl.z + b * G, y: wl.y, d: d * G }; });
  // In open water, and each in plain sight of the boat or of another: nobody has to hunt through the trees.
  const roomy = q => [[1, 0], [0, 1], [-1, 0], [0, -1]].every(([i, j]) => open(q.x + i * G, q.z + j * G)), sees = (p, q) => { const n = Math.ceil(hyp(p.x - q.x, p.z - q.z) / 2.5); for (let i = 1; i < n; i++) if (!open(p.x + (q.x - p.x) * i / n, p.z + (q.z - p.z) * i / n)) return false; return true; };
  const fine = at.filter(roomy);
  for (const [apart, seenBy] of [[30, true], [20, true], [13, true], [20, false], [9, false]]) for (const q of fine) if (got.length < PUMPKIN.n && q.d > 18 && (!seenBy || [wl, ...got].some(o => sees(o, q))) && got.every(o => hyp(o.x - q.x, o.z - q.z) >= apart)) got.push(q);
  return got;
});

// ---- Toast: stoked, she goes faster and the needle climbs; let be, it sinks. The green is where toast comes from ----
export const STEAM = { low: 0.45, high: 0.75, up: 0.3, down: 0.16, burnt: 2.4, share: 0.4 };
export function createSteam() {
  const S = { p: 0.35, t: 0, good: 0, hot: 0, whistles: 0 };
  S.step = (dt, stoke) => { S.t += dt; const was = S.p; S.p = Math.max(0.05, Math.min(1, S.p + (stoke ? STEAM.up : -STEAM.down) * dt)); if (S.p > STEAM.high) S.hot += dt; else if (S.p >= STEAM.low) S.good += dt; if (was < 0.95 && S.p >= 0.95) S.whistles++; };
  S.toast = () => S.hot > STEAM.burnt ? 'burnt' : S.good > S.t * STEAM.share ? 'golden' : 'pale';
  return S;
}

// ---- What is left of the village to find: at its roofs, where a boat or a swimmer comes ----
export const REACH = 5.5, FLIPS = 2;
export const village = once(() => { if (!WET) return null; const big = WET.houses.reduce((a, b) => b[3] > a[3] ? b : a), first = WET.houses[0], [cx, cz] = WET.church, y = world.WATERS[world.waterAt(cx, cz)].y, off = (h, u, v) => ({ x: h[0] + Math.cos(h[2]) * u + Math.sin(h[2]) * v, z: h[1] - Math.sin(h[2]) * u + Math.cos(h[2]) * v, turn: h[2], y });
  return { sign: { ...off(big, 0.85, 1.75), up: big[3] }, door: off(first, -4.6, 0), bell: { x: cx, z: cz, turn: WET.church[2], y } }; });

// ---- What is kept: state.newfolk[id] = { on, got, map, done, n, told } ----
export const kept = (s, id) => (s.newfolk ??= {})[id] ??= {};
export const on = (s, p) => { const k = s.newfolk?.[p.id]; return !!k?.on && k.map === MAP_ID; };
// Talking to one of them: { say, start } if it is about the job, or null: then it is about their day, turn about.
export function talk(s, p) {
  const k = kept(s, p.id), J = p.job;
  k.n = (k.n ?? 0) + 1;
  if (on(s, p)) return k.n % 2 ? null : { say: J.remind };
  if (!k.done) { Object.assign(k, { on: 1, got: 0, map: MAP_ID, n: 1 }); return { say: J.ask, start: true }; }
  if (!k.told) { k.told = 1; k.n = 0; return { say: J.thanks }; }
  if (J.again && k.n % 3 === 2) { Object.assign(k, { on: 1, got: 0, map: MAP_ID, n: 1 }); return { say: J.again, start: true }; }
  return null;
}
// It is done: what it pays.
export function finish(s, p) { const k = kept(s, p.id), first = !k.done; Object.assign(k, { on: 0, got: 0, done: (k.done ?? 0) + 1, n: 0 }); return first ? PAY : AGAIN; }
