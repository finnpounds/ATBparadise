// The trick chapters: every move there is to learn on a bike, in seven chapters, one new idea for the hands in each (Finn, 2027-01-01: "a longer arc to learning different tricks and moves, so learning all the
// button combos becomes more natural"). None is locked, none waits for another: "something that you can just sort of speed run at any point if you want ... if you want to learn how to flip, it should be obvious that
// you can just go there and do it ... you should be able to do it all on the first island" (the same night). The order is only what Bix and Hetty show you first (hurry/show.js).
// Words, rules and places, no page: check.mjs does every one of them on every island. trickbook.js draws it. Which moves, their order and every word are Claude's.
import { createBike, stepBike } from './physics.js';

const by = (pad, keys, touch) => ({ pad, keys, touch }), on = id => m => m.landed.has(id);
// at: what it takes. 'open': a bit of level ground, where you are if that will do. 'jump': a big tabletop. 'rail', 'log': one of those. v: m/s you roll in at.
// did(m): you are doing it, for `secs` in all. m: the bike as physics.js keeps it, with v, cruise (easy pedaling) and landed, the trick list's names for what was landed this moment. tricks: any of these on the trick list, and you know it.
// front: wants a front brake. tail: not with a trailer on. pic: its picture in src/trickpics.
export const CHAPTERS = [
  { id: 'legs', name: 'Legs', idea: 'Your legs are a spring.', moves: [
    { id: 'keep', name: 'Keep pedaling', at: 'open', v: 4, pad: true, how: by('[✕] twice, quickly, and let go', '', ''), why: 'It frees your thumb. Nearly everything later wants it.', did: m => m.cruise && m.v > 2, secs: 1.5, pic: 'pump' },
    { id: 'hop', name: 'Hop', at: 'open', v: 5, how: by('[◯]. Hold it to go higher', '[Space]. Hold it to go higher', 'Slide [Pump] up'), why: 'Over roots, rocks and hoses.', did: m => !m.grounded && m.hopped, secs: 0.2 },
    { id: 'squash', name: 'Squash and hop', at: 'open', v: 5, how: by('Press [□], then [◯] right after', 'Press [Shift], then [Space] right after', 'Press [Pump], then slide it up'), why: 'Bent legs push harder: a higher hop.', did: m => !m.grounded && m.hopped && m.pump > 0, secs: 0.03, pic: 'pump' },
    { id: 'skid', name: 'Skid', at: 'open', v: 8, how: by('Go fast, then all of [R2]', 'Go fast, then hold [X]', 'Go fast, then hold [Rear]'), why: 'Fun, and a line in the dirt.', did: m => m.skid && m.grounded && m.v > 2, secs: 0.4, tricks: ['skid'] },
  ] },
  { id: 'back', name: 'Sit back', idea: 'The stick is your weight.', moves: [
    { id: 'wheelie', name: 'Wheelie', at: 'open', v: 4, how: by('Keep pedaling, [L stick] back', 'Keep pedaling, hold [Z]', 'Keep pedaling, hold [Lean]'), why: 'Up steps and over puddles.', did: m => m.grounded && !m.manual && m.wheelie > 0.3, secs: 0.8, tricks: ['wheelie'] },
    { id: 'manual', name: 'Manual', at: 'open', v: 7, how: by('Don’t pedal. [L stick] back', 'Don’t pedal. Hold [Z]', 'Don’t pedal. Hold [Lean]'), why: 'Keeps your speed through rollers.', did: m => m.manual && m.wheelie > 0.15, secs: 0.8, tricks: ['manual'] },
    { id: 'bunny', name: 'Bunny hop', at: 'open', v: 6, how: by('[L stick] back, then [◯]', 'Hold [Z], then [Space]', 'Hold [Lean], then slide [Pump] up'), why: 'A quarter higher than a hop. Logs.', did: m => !m.grounded && m.hopped && m.hopTip > 0.23, secs: 0.02 },
  ] },
  { id: 'round', name: 'Turn around', idea: 'Hold the hop, and you go the way the stick points.', moves: [
    { id: '180', name: '180', at: 'open', v: 6.5, how: by('Hold [◯], [L stick] all the way to one side', 'Hold [Space], and [A] or [D]', 'Slide [Pump] up and hold, stick to one side'), why: 'You land rolling backward.', did: on('180'), tricks: ['180', '540'] },
    { id: 'skid180', name: 'Skid 180', at: 'open', v: 8, how: by('Skid with [R2] and whip [L stick] half way round its rim', 'Skid with [X] and tap [A], then [D] right after', 'Skid with [Rear] and flick the stick left, then right'), why: 'Turns you round at a dead end.', did: on('skid180'), tricks: ['skid180'] },
    { id: 'halfcab', name: 'Half cab', at: 'open', v: 6.5, how: by('A 180. Then [R2] and [L stick] to a side', 'A 180. Then [X] and [A] or [D]', 'A 180. Then [Rear], stick to a side'), why: 'Backward to forward, round the back wheel.', did: on('halfcab'), tricks: ['halfcab'] },
    { id: 'jturn', name: 'J-turn', at: 'open', v: 6.5, front: true, how: by('A 180. Then [L2] and [L stick] to a side', 'A 180. Then [C] and [A] or [D]', 'A 180. Then [Front], stick to a side'), why: 'Backward to forward, round the front.', did: on('jturn'), tricks: ['jturn'] },
  ] },
  { id: 'front', name: 'Front wheel', idea: 'The front brake picks the back wheel up.', moves: [
    { id: 'stoppie', name: 'Stoppie', at: 'open', v: 5, front: true, how: by('[L2], then ease off to a light pull', 'Tap and hold [C]', 'Hold [Front]'), why: 'Stop short, and hang there.', did: m => m.grounded && m.nose > 0.1, secs: 0.35 },
    { id: 'nosepivot', name: 'Nose pivot', at: 'open', v: 5, front: true, how: by('[L2] to a stop, then [L stick] to a side', '[C] to a stop, then [A] or [D]', '[Front] to a stop, then stick to a side'), why: 'For tight switchbacks.', did: on('nosepivot'), tricks: ['nosepivot'] },
    { id: 'stoppieturn', name: 'Stoppie turn', at: 'open', v: 6.3, front: true, pad: true, how: by('[L2], ease to a light pull, then [L stick] to a side', '', ''), why: 'Round a hairpin on one wheel.', did: on('stoppieturn'), tricks: ['stoppieturn'] },
  ] },
  { id: 'hold', name: 'Hold on', idea: 'Put the bike on things, and stay there.', moves: [
    { id: 'grind', name: 'Grind', at: 'rail', v: 6.5, how: by('Ride beside it, [◯], and steer a little toward it', 'Ride beside it, [Space], and steer a little toward it', 'Ride beside it, [Pump] up, and steer toward it'), why: 'It takes hold by itself.', did: m => m.grind, secs: 0.2, tricks: ['grind', 'slide', 'longgrind', 'fakiegrind'] },
    { id: 'stall', name: 'Stall', at: 'log', v: 4, front: true, how: by('[◯] onto the log, and land with [L2] and [R2]', '[Space] onto the log, and land holding [S]', '[Pump] up onto the log, land on [Front] and [Rear]'), why: 'Balance with the stick. Hop off.', did: m => m.stall, secs: 0.3, tricks: ['stall', 'frontstall', 'rearstall', 'nosepick', 'backstall'] },
  ] },
  { id: 'hands', name: 'Hands off', idea: 'The bumpers and △ let go of things.', moves: [
    { id: 'barwheelie', name: 'Wheelie barspin', at: 'open', v: 4.5, how: by('Hold a wheelie, tap [△]', 'Hold a wheelie, tap [F]', 'Hold a wheelie, tap [Walk]'), why: 'As slow as you like.', did: m => m.twirl === 'bar' && m.grounded, secs: 0.1 },
    { id: 'barspin', name: 'Barspin', at: 'open', v: 6.5, how: by('Hold [◯], then [R1] right away', 'Hold [Space], then [E] right away', 'Hop and hold, then the harder gear'), why: 'Any flat hop has time for one.', did: m => m.twirl === 'bar' && !m.grounded, secs: 0.1, tricks: ['doublebar'] },
    { id: 'tailwhip', name: 'Tailwhip', at: 'jump', v: 8.5, tail: true, how: by('[◯] at the top, then [L1]', '[Space] at the top, then [Q]', 'Hop at the top, then the easier gear'), why: 'The bike goes round under you.', did: on('tailwhip'), tricks: ['tailwhip', 'doubletail'] },
    { id: 'nohander', name: 'No-hander', at: 'jump', v: 8.5, how: by('[◯] at the top. Then [△] and [L stick] back. Let go to land', '[Space] at the top. Then [F] and [Z]. Let go to land', 'Hop at the top. Then [Foot] and [Lean]. Let go to land'), why: 'Stick forward: a superman.', did: on('nohander'), tricks: ['nohander'] },
    { id: 'table', name: 'Tabletop', at: 'jump', v: 8.5, how: by('[◯] at the top. Then [□] and [L stick] to a side', '[Space] at the top. Then [Shift] and [A] or [D]', 'Hop at the top. Then [Pump], stick to a side'), why: 'Lay it flat, bring it back.', did: on('table'), tricks: ['table'] },
  ] },
  { id: 'over', name: 'Upside down', idea: 'The same hold as the 180, off a big jump.', moves: [
    { id: 'backflip', name: 'Backflip', at: 'jump', v: 9, how: by('Hold [◯] at the top, [L stick] all the way back', 'Hold [Space] at the top, and [Z]', 'Slide [Pump] up and hold at the top, and [Lean]'), why: 'Let go of both once you’re round.', did: on('backflip'), tricks: ['backflip', 'doubleback'] },
    { id: 'frontflip', name: 'Front flip', at: 'jump', v: 9, how: by('Hold [◯] at the top, [L stick] forward as you leave', 'Hold [Space] at the top, and [W] as you leave', 'Slide [Pump] up and hold, stick up as you leave'), why: 'Don’t pedal on the way in.', did: on('frontflip'), tricks: ['frontflip', 'doublefront'] },
    { id: '360', name: '360', at: 'jump', v: 11, how: by('Hold [◯] at the top, [L stick] all the way to one side', 'Hold [Space] at the top, and [A] or [D]', 'Slide [Pump] up and hold, stick to one side'), why: 'The 180, held longer.', did: on('360'), tricks: ['360'] },
  ] },
];
CHAPTERS.forEach((c, n) => { c.n = n + 1; for (const m of c.moves) { m.ch = c; m.pic ??= m.id; } });
export const MOVE = Object.fromEntries(CHAPTERS.flatMap(c => c.moves.map(m => [m.id, m])));

// The chapters with what there is to do on what you are holding. can: trick ids the riding has (tricklist.js): one it has not is not on the page.
export const chapters = (using, can) => CHAPTERS.map(c => ({ ...c, moves: c.moves.filter(m => (using === 'pad' || !m.pad) && (!can || !m.tricks || m.tricks.some(t => can.has(t)))) }));
// state.arc: { id: 1 }, what you have done. What the trick list, the older lessons or a friend have seen you do counts.
export const known = (s, m) => !!(s.arc?.[m.id] || s.hurry?.did?.[m.id] || s.knows?.[m.id] || m.tricks?.some(t => s.trickList?.[t]));
export const learnt = (s, m) => { (s.arc ??= {})[m.id] = 1; };
// What comes after: the next one not done, round to the first; with all of them done, simply the next.
export function after(list, s, id) {
  const all = list.flatMap(c => c.moves), i = all.findIndex(m => m.id === id), round = [...all.slice(i + 1), ...all.slice(0, Math.max(0, i))];
  return round.find(m => !known(s, m)) ?? round[0] ?? null;
}

// ---- One go at it ----
export const begin = m => ({ m, got: 0, done: false });
export function step(p, bike, dt) { if (p.done || !p.m.did(bike)) return false; p.got += dt; return p.done = p.got >= (p.m.secs ?? 0); }

// ---- Where ----
const DT = 1 / 60, AHEAD = { jump: 24, rail: 11, log: 8 }, FAR = { jump: 30, rail: 22, log: 14, open: 1e9 };      // m before it you are put down, which is two seconds or more; m past it and it is a miss
export const missed = (spot, x, z) => (x - spot.to[0]) * Math.sin(spot.heading) + (z - spot.to[1]) * Math.cos(spot.heading) > FAR[spot.at] || Math.hypot(x - spot.to[0], z - spot.to[1]) > FAR[spot.at] + 25;
const dry = (w, x, z, room = 0.5) => !w.blocked(x, z, 0, undefined, room) && !['water', 'ice'].includes(w.surfaceAt(x, z));
// Clear, dry ground along a line, no steeper than `steep`.
export function lane(w, x, z, h, long, steep = 0.07, side = 0) {
  let was = w.height(x, z);
  for (let d = 0; d <= long; d += 1) for (const o of side ? [-side, 0, side] : [0]) {
    const px = x + Math.sin(h) * d + Math.cos(h) * o, pz = z + Math.cos(h) * d - Math.sin(h) * o; if (Math.abs(px) > w.HALF - 8 || Math.abs(pz) > w.HALF - 8 || !dry(w, px, pz)) return false;
    if (!o) { const y = w.height(px, pz); if (Math.abs(y - was) > steep * 1.6) return false; was = y; }
  }
  return Math.abs(was - w.height(x, z)) <= steep * long;
}
// A rider with perfect hands goes at it from there, by the riding code itself: whether it can be done at all from that place. Gives the seconds it took, or 0.
const HANDS = {
  jump: (u, b) => ({ hopHeld: b.flipped || b.flipOver > 5.2 ? 0 : 1, lean: b.flipped || b.flipOver > 5.2 ? 0 : 1 }),
  rail: (u, b, s) => ({ hopHeld: u < 0.4 ? 1 : 0, steer: u > 0.1 && u < 0.9 && !b.grind ? s.toward * 0.45 : 0 }),
  log: (u, b) => ({ hopHeld: 1, front: 1, rear: 1, steer: b.stall ? Math.max(-1, Math.min(1, -b.stallLean * 4 - b.stallRate)) : 0 }),
};
export function tryIt(w, spot, v) {
  const b = createBike(spot.x, spot.z, spot.heading, w), fx = Math.sin(spot.heading), fz = Math.cos(spot.heading); b.vx = fx * v; b.vz = fz * v; let up = -1;
  for (let t = 0; t < 6; t += DT) {
    const s = (b.x - spot.to[0]) * fx + (b.z - spot.to[1]) * fz, go = up < 0 && s >= spot.lip; if (go) up = 0; else if (up >= 0) up += DT;
    stepBike(b, { pedal: up < 0 && Math.hypot(b.vx, b.vz) < v ? 0.6 : 0, brake: 0, steer: 0, lean: 0, hop: go ? 1 : 0, ...(up >= 0 ? HANDS[spot.at](up, b, spot) : {}) }, DT, w);
    if (b.looped) return 0; if (spot.at === 'jump' ? /flip/i.test(b.trick) : spot.at === 'rail' ? b.grind?.t > 0.3 : b.stall && up > 0.6) return t; if (up > 3) return 0;
  }
  return 0;
}
const near = (list, x, z) => list.map(q => [Math.hypot(q.to[0] - x, q.to[1] - z) + (q.short ? 5000 : 0), q])      // (a rail over before you are settled on it only if there is no longer one)
 .sort((a, b) => a[0] - b[0]).map(q => q[1]);
const all = {
  jump: w => w.JUMPS.filter(j => j[5] === 'table' && j[4] >= 0.9).map(([x, z, h, len]) => { const back = len / 2 + AHEAD.jump; return { at: 'jump', to: [x, z], heading: h, x: x - Math.sin(h) * back, z: z - Math.cos(h) * back, lip: -0.21 * len, top: -len / 2 }; }),
  rail: w => w.GRINDS.filter(g => g.laid && !g.deck).flatMap(g => [[g.pts[0], g.pts.at(-1)], [g.pts.at(-1), g.pts[0]]].flatMap(([a, b]) => { const h = Math.atan2(b[0] - a[0], b[2] - a[2]); return [1, -1].map(s => ({ at: 'rail', to: [a[0], a[2]], heading: h, toward: s, x: a[0] - Math.sin(h) * AHEAD.rail + Math.cos(h) * 0.75 * s, z: a[2] - Math.cos(h) * AHEAD.rail - Math.sin(h) * 0.75 * s, lip: -1.5, short: g.len < 6 })); })),
  log: w => w.LOGS.flatMap(([x, z, a]) => [a + Math.PI / 2, a - Math.PI / 2].map(h => ({ at: 'log', to: [x, z], heading: h, x: x - Math.sin(h) * AHEAD.log, z: z - Math.cos(h) * AHEAD.log, lip: -3.4 }))),
};
const tried = new WeakMap();
// The place for it: the nearest there is that a go at it lands from. Where you are, if it only wants level ground and you are on some. Null: this island has none.
// here: { x, z, heading }. Found once, a place is kept.
export function spotFor(w, at, here) {
  if (at === 'open') {
    const put = (x, z, h) => ({ at, x, z, heading: h, to: [x, z], lip: 0 });
    if (lane(w, here.x, here.z, here.heading, 32, 0.07, 1)) return { ...put(here.x, here.z, here.heading), here: true };
    const found = [];
    for (const p of w.PATHS) if (p.pts.length > 30 && p.surface !== 'water' && p.half >= 0.8) for (let i = 0; i < p.pts.length - 2; i += 4) { const d = Math.hypot(p.pts[i] - here.x, p.pts[i + 1] - here.z); if (d < 1500) found.push([d, p.pts, i]); }
    for (const [, P, i] of found.sort((a, b) => a[0] - b[0])) { let j = i; while (j < P.length - 2 && Math.hypot(P[j] - P[i], P[j + 1] - P[i + 1]) < 30) j += 2; const h = Math.atan2(P[j] - P[i], P[j + 1] - P[i + 1]); if (Math.hypot(P[j] - P[i], P[j + 1] - P[i + 1]) > 26 && lane(w, P[i], P[i + 1], h, 45, 0.05, 1)) return put(P[i], P[i + 1], h); }
    return null;
  }
  const seen = tried.get(w) ?? tried.set(w, new Map()).get(w), v = { jump: 9, rail: 6.5, log: 4 }[at];
  for (const q of near(all[at](w), here.x, here.z)) { const k = `${at}${q.x.toFixed(1)},${q.z.toFixed(1)}`; if (!seen.has(k)) seen.set(k, lane(w, q.x, q.z, q.heading, AHEAD[at] - 3, at === 'jump' ? 0.3 : 0.15) && tryIt(w, q, v) > 0); if (seen.get(k)) return q; }
  return null;
}
