// Bridges that raise and lower (Finn, 2026-12-22: "automatic bridges, like bridges that raise and lower"). A moving span in the middle of a long
// bridge the map already has, so nothing placed moves. A boat too tall for it comes down its lane; a bell rings and the lights flash; once nobody is
// between the barriers they come down, the span opens, the boat goes through, and it closes again. A stuck one does neither until it is repaired
// (trailwork.js, job `draw`): stuck shut, the boats lie waiting; stuck open, the riders are cut off. No rendering: drawbridgeMesh.js draws it.
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { afloat } from './boats.js';
import { pieceAt } from './fishing.js';

// By map: { bridge: its name in places.bridges, kind, span: metres that move, at: how far along the bridge its
// middle is (left out: halfway), stuck: 'open' | 'shut' (left out: it works), boat, boats: how many, crew: what they're called, after: what the skipper calls when it is repaired }. A map can bring its own as places.drawbridges. kind: 'lift' goes straight up
// between two towers; 'swing' turns on a pier in the middle; 'bascule' is two leaves tipping up; 'dutch' one leaf under balance beams.
// up: how far open one stuck open has stuck, 1 all the way (left out) or part of it, which stops the boats as well. A map's own may be a new bridge: its
// ends a and b, w, and to: where its ends join the trails, with those bits' k and half (world.js, layCrossings). crank: where it is worked by hand.
// home: which end of the lane its boats start from, -1 or 1 (left out: the longer one).
// id, story: a bridge that works in Explore, and in a story is stuck that way until the story says it is mended (`ask`).
// Saves count the stuck ones by their place in this list: add new ones at its end.
export const DRAWBRIDGES = {
  wheelhouse: [
    { bridge: 'Long Bridge', kind: 'lift', span: 16, id: 'canal', story: 'open', boat: 'ketch', crew: 'the Marigold' },
    { bridge: 'South Bridge', kind: 'swing', span: 24, id: 'swing', story: 'shut', boat: 'tug', crew: 'the tug Pudding' },
  ],
  fourwinds: [
    { bridge: 'Headlands Bridge', kind: 'bascule', span: 24, stuck: 'shut', boat: 'schooner', boats: 2, crew: 'the schooner Annie Lark', after: 'The Annie Lark has been lying off for weeks. Listen: she is coming through.' },
  ],
  fattire: [
    { bridge: 'Flotsam Bridge', at: 134, kind: 'dutch', span: 13, boat: 'ketch', crew: 'the Second Wind' },
  ],
};
// How high each kind of boat stands over the water (metres), how long it is, and how fast it goes (m/s).
export const VESSELS = {
  ketch: { tall: 9.5, len: 9, speed: 2.8 },
  tug: { tall: 5.5, len: 8, speed: 3 },
  schooner: { tall: 16, len: 17, speed: 3.4 },
};
// How long each thing takes, in seconds, and how far off (metres from the bridge) a boat rings for it, and lies waiting.
export const TIMES = { bell: 5, gates: 1.6, move: 7, rest: [150, 260] }, RING = 55, HOLD = 27;
const GATE = 3.5;                    // how far each barrier stands back from the moving span
const APART = 1.6;                   // boats in company keep this many lengths between them

const at = (D, u, v = 0) => { const s = Math.sin(D.br.heading), c = Math.cos(D.br.heading); return [D.br.a[0] + s * u + c * v, D.br.a[1] + c * u - s * v]; };
export const along = at;

export const DRAWS = [...world.DRAWBRIDGE_SPOTS, ...(DRAWBRIDGES[MAP_ID] ?? [])].flatMap(o => {
  const br = o.br ?? world.BRIDGES.find(b => b.name === o.bridge);
  if (!br) return [];
  const mid = o.at ?? br.len / 2, D = { ...o, name: br.name, br, u0: mid - o.span / 2, u1: mid + o.span / 2, broken: !!o.stuck, stuck: o.stuck ?? null, up: o.up ?? 1 };
  D.gates = [D.u0 - GATE, D.u1 + GATE];
  // Where the boats go through: the middle, but beside the pier a swing bridge turns on.
  D.lane = o.kind === 'swing' ? mid + o.span * 0.29 : mid;
  [D.x, D.z] = at(D, mid);
  br.draw = D;
  br.cut = D.stuck === 'open';       // no way over it: other riders plan round it (riders.js)
  return [D];
});

// Put to work once everything is placed (main.js and check.mjs, after layCrossings): each one's lane is measured, its boats lie at one end, a bench is
// found for whoever waits at either side, and one stuck open is open. No dice: nothing placed moves.
let laid = false;
export function layDraws() {
  if (laid) return DRAWS;
  laid = true;
  for (const D of DRAWS) {
    const V = VESSELS[D.boat], [cx, cz] = at(D, D.lane), nx = Math.cos(D.br.heading), nz = -Math.sin(D.br.heading);
    // The lane runs square to the bridge as far as there is deep, open water 8 m round it, 170 m at most.
    const deep = (x, z) => afloat(x, z) && !(world.TIDE && pieceAt(x, z) && world.bedAt(x, z) > pieceAt(x, z).y - world.TIDE - 0.9);
    const open = r => { for (let a = 0; a < 8; a++) if (!deep(cx + nx * r + 8 * Math.cos(a * 0.785), cz + nz * r + 8 * Math.sin(a * 0.785))) return false; return true; };
    const run = side => { let r = D.br.w / 2 + 9; while (r < 170 && open(side * r)) r += 2; return r - 2; };
    D.reach = [-run(-1), run(1)];
    D.piece = pieceAt(cx + nx * 12, cz + nz * 12) ?? pieceAt(cx - nx * 12, cz - nz * 12);
    D.br.water = D.piece?.i ?? -1;
    D.at = s => [cx + nx * s, cz + nz * s];
    // Its boats, astern of each other at whichever end is longer; dir: which way they go through next.
    const end = D.home ?? (D.reach[1] >= -D.reach[0] ? 1 : -1), gap = V.len * (1 + APART);
    D.dir = -end;
    D.fleet = Array.from({ length: D.boats ?? 1 }, (_, i) => ({ s: (end > 0 ? D.reach[1] : D.reach[0]) - end * i * gap, heading: Math.atan2(nx * -end, nz * -end), v: 0 }));
    D.gap = gap;
    if (D.stuck === 'shut' || (D.stuck && D.up < 1)) lieBy(D);
    D.benches = [benchBy(D, 0, -1), benchBy(D, D.br.len, 1)].filter(Boolean);
    Object.assign(D, { phase: 'rest', t: 40, rise: 0, gate: 0, trips: 0, shows: 0, quiet: 0 });
    if (D.stuck === 'open') { D.rise = D.up; D.gate = 1; }
    tell(D);
  }
  return DRAWS;
}
// The boats a stuck one keeps out, lying close by it on their own side.
const lieBy = D => D.fleet.forEach((b, i) => { b.s = -D.dir * (HOLD + i * D.gap); });
// A level, dry spot by an end of the bridge with room for a bench, off the trail: { x, z, a: facing the span }, or null.
function benchBy(D, u, out) {
  for (let far = 3; far < 22; far += 1.5) for (let off = 3.5; off < 12; off += 1.5) for (const side of [1, -1]) {
    const [x, z] = at(D, u + out * far, side * (D.br.w / 2 + off)), y = world.height(x, z), [gap, p] = world.nearestPath(x, z);
    if (gap < p.half + 1.6) continue;
    if ([0, 1, 2, 3, 4, 5, 6, 7].some(k => { const px = x + 1.3 * Math.cos(k * 0.785), pz = z + 1.3 * Math.sin(k * 0.785); return afloat(px, pz) || world.blocked(px, pz) || Math.abs(world.height(px, pz) - y) > 0.3; })) continue;
    return { k: 'bench', n: `the bench by the ${D.name}`, x, z, a: Math.atan2(D.x - x, D.z - z) };
  }
  return null;
}
// What world.js goes by: the hole in the deck, and whether the barriers are down.
function tell(D) {
  if (!!D.br.hole !== D.rise > 0) { D.br.hole = D.rise > 0 ? [D.u0, D.u1] : null; world.setGaps(DRAWS.filter(d => d.br.hole).map(d => d.br)); }
  D.br.shut = D.gate > 0 ? D.gates : null;
  D.br.ringing = D.phase === 'bell' || D.phase === 'gates' ? D.gates : null;
}

// Where you work on one: by the post at either end, facing it (`stand`, close inside the rail), and the place on the deck beside it to ride to.
export const posts = D => D.gates.map((u, i) => {
  const h = D.br.heading, s = Math.sin(h), c = Math.cos(h), v = u + (i ? 1.6 : -1.6), at = k => [D.br.a[0] - c * k + s * v, D.br.a[1] + s * k + c * v], [x, z] = at(D.br.w / 2 - 1.3);
  return { x, z, stand: [...at(D.br.w / 2 - 0.55), h - Math.PI / 2] };
});
// For a story: its bridges on this map, with where a rider stands to work each one (a barrier; `at` the first end's, `ends` both). And what it says of
// them: mended(id) gives false for one still stuck, anything else and it works. Asked every frame, so one mended is seen to move there and then.
export const STORY_DRAWS = DRAWS.filter(D => D.id).map(D => { const ends = [along(D, D.gates[0] - 1.5), along(D, D.gates[1] + 1.5)]; return { id: D.id, name: D.name, kind: D.kind, stuck: D.story, at: ends[0], ends }; });
let mended = null;
// then: it is as it was in another month, or is again, so nothing is seen to move (year/april.js).
export function ask(f, then = false) { mended = f; if (then) for (const D of DRAWS) D.told = false; if (laid) heed(); }
function heed(out) {
  DRAWS.forEach((D, i) => {
    if (!D.id) return;
    const works = !mended || mended(D.id) !== false;
    if (works === !D.stuck) return;
    if (works) freeDraw(i, D.told);
    else { D.stuck = D.story; D.br.cut = D.stuck === 'open'; D.phase = 'rest'; D.gate = D.br.cut ? 1 : 0; D.rise = D.br.cut ? D.up : 0; if (!D.br.cut || D.up < 1) lieBy(D); tell(D); }
    out?.push({ kind: works ? 'freed' : 'stuck', D });
  });
  for (const D of DRAWS) D.told = true;      // from here on, a change is one you are there for
}

// Repaired (trailwork.js): one stuck shut lets its boats through there and then; one stuck open closes. now: you have just done it, so it is to be seen;
// otherwise it was done before this load, and is simply shut.
export function freeDraw(i, now = false) {
  const D = DRAWS[i];
  if (!D?.stuck) return;
  const was = D.stuck;
  D.stuck = null; D.br.cut = false;
  if (!laid) return;
  if (now && was === 'open' && D.up < 1) { D.phase = 'opening'; D.t = 0; for (const b of D.fleet) b.going = true; }   // the rest of the way up, for the boat it kept in
  else if (now && was === 'open') { D.phase = 'closing'; D.t = 0; }
  else { D.phase = 'rest'; D.t = now ? 0 : 40; D.rise = D.gate = 0; }
  tell(D);
}

// For a cutscene: one that works, `up` open (0 to 1) and opening, its first boat s metres past it (short of it under 0) and under way. It goes on from there.
// id: its id, or its name where it has none. closing: it is on its way down instead.
export function stageDraw(id, up, s, closing = false) {
  const D = DRAWS.find(d => (d.id ?? d.name) === id);
  if (!D || D.stuck) return;
  Object.assign(D, { phase: closing ? 'closing' : up < 1 ? 'opening' : 'open', t: 0, rise: up, gate: 1 });
  Object.assign(D.fleet[0], { s: s * D.dir, going: true, v: s < -HOLD + 1 ? 0 : VESSELS[D.boat].speed, heading: Math.atan2(Math.cos(D.br.heading) * D.dir, -Math.sin(D.br.heading) * D.dir) });
  tell(D);
}

// Whether going from (x, z) to (tx, tz) means crossing a bridge that is stuck open (riders.js plans round those).
export const severed = (x, z, tx, tz) => DRAWS.some(D => {
  if (!D.br.cut || Math.abs(x - D.x) > D.br.len || Math.abs(z - D.z) > D.br.len) return false;
  const s = Math.sin(D.br.heading), c = Math.cos(D.br.heading), side = (px, pz) => (px - D.x) * s + (pz - D.z) * c, off = (px, pz) => Math.abs((px - D.x) * c - (pz - D.z) * s);
  return side(x, z) * side(tx, tz) <= 0 && Math.min(off(x, z), off(tx, tz)) < D.br.w / 2 + 1;
});
// Whether a barrier that is down, or about to come down, is within `reach` metres ahead of someone at (x, z) heading that way (riders.js, the crews): 'cut'
// at one there is no way over, 'wait' at one that will open again, or null.
export function barred(x, z, heading, reach = 5) {
  for (const D of DRAWS) {
    const g = D.br.shut ?? D.br.ringing;
    if (!g || Math.abs(x - D.x) > D.br.len || Math.abs(z - D.z) > D.br.len) continue;
    const s = Math.sin(D.br.heading), c = Math.cos(D.br.heading), dx = x - D.br.a[0], dz = z - D.br.a[1], u = dx * s + dz * c, v = dx * c - dz * s;
    if (Math.abs(v) > D.br.w / 2 + 1) continue;
    const ahead = Math.cos(heading - D.br.heading), d = ahead > 0 ? g[0] - u : u - g[1];
    if (d > -0.5 && d < reach) return D.stuck === 'open' ? 'cut' : 'wait';
  }
  return null;
}
// Whether anyone at one of `bodies` ([[x, z, y], ...]; y left out: on it if over it) is on the span or between the barriers.
export const clearOf = (D, bodies) => !bodies.some(([x, z, y]) => { const s = Math.sin(D.br.heading), c = Math.cos(D.br.heading), dx = x - D.br.a[0], dz = z - D.br.a[1], u = dx * s + dz * c; return u > D.gates[0] - 0.8 && u < D.gates[1] + 0.8 && Math.abs(dx * c - dz * s) < D.br.w / 2 + 1 && !(y < D.br.ya - 1.5); });   // in a canoe underneath, you are not

// A frame of every one of them. bodies: who might be on them. you: { x, z, sail: the sailboat you're sailing or not }. hush: nothing starts while you
// race. Returns what happened, for its sounds and words: [{ kind, D }].
export function stepDraws(dt, { bodies = [], you = null, hush = false } = {}) {
  const out = [];
  heed(out);
  for (const D of DRAWS) {
    const still = world.iced(D.br.water);              // frozen over, and the boats laid up
    if (still && D.phase === 'rest') { tell(D); continue; }
    const V = VESSELS[D.boat], lead = D.fleet.reduce((a, b) => b.s * D.dir > a.s * D.dir ? b : a), near = you ? Math.hypot(you.x - D.x, you.z - D.z) : Infinity;
    // You, sailing at it: it opens for your mast as for any other, and stays up while you are under it.
    const sails = !!you?.sail && near < 50, inWay = near < (you?.sail ? 14 : 0) || D.fleet.some(b => Math.abs(b.s) < V.len / 2 + D.br.w / 2 + 5);
    const wants = D.fleet.some(b => b.going && b.s * D.dir < 12) || sails;      // someone still to come through
    const go = (phase, kind) => { D.phase = phase; D.t = 0; if (kind) out.push({ kind, D }); };
    D.quiet += dt;
    if (D.phase === 'rest') {
      if (!D.fleet.some(b => b.going)) {
        // Come up to it for the first time in a while, there is a boat on its way: it is the thing to see here.
        if (near < 110 && D.quiet > 240 && !D.stuck) D.t = Math.min(D.t, 6);
        if ((D.t -= dt) <= 0 && !hush) { D.fleet.forEach(b => { b.going = true; }); }
      }
      if (!D.stuck && !hush && !still && (sails || D.fleet.some(b => b.going && b.s * D.dir > -RING && b.s * D.dir < 0))) go('bell', 'bell');
    } else if (D.phase === 'bell') { if ((D.t += dt) >= TIMES.bell) go('gates'); }
    else if (D.phase === 'gates') {              // nobody is shut in: it waits for whoever is still between them
      if (!D.gate && !clearOf(D, bodies)) D.t = 0;
      else { D.gate = Math.min(1, D.gate + dt / TIMES.gates); if (D.gate >= 1) go('opening', 'opening'); }
    } else if (D.phase === 'opening') { D.rise = Math.min(1, D.rise + dt / TIMES.move); if (D.rise >= 1) go('open', 'open'); }
    else if (D.phase === 'open') { if (!wants && !inWay && D.stuck !== 'open') { D.quiet = 0; D.trips++; go('closing', 'closing'); } }
    else if (D.phase === 'closing') {
      if (inWay && D.rise >= 1) { /* whoever is going through as it is repaired goes first */ }
      else if (D.rise > 0) D.rise = Math.max(0, D.rise - dt / TIMES.move);
      else { D.gate = Math.max(0, D.gate - dt / TIMES.gates); if (!D.gate) { D.phase = 'rest'; if (!D.fleet.some(b => b.going)) D.t = restFor(D); out.push({ kind: 'shut', D }); } }
    }
    // The boats: up to the waiting place unless the way is open, through, and on to the far end, where they turn round.
    const through = D.rise >= 1, end = D.dir > 0 ? D.reach[1] : -D.reach[0], order = [...D.fleet].sort((a, b) => b.s * D.dir - a.s * D.dir);
    order.forEach((b, i) => {
      const s = b.s * D.dir, stop = Math.min(end - i * D.gap, i ? order[i - 1].s * D.dir - D.gap : Infinity, !through && s <= -HOLD + 0.5 ? -HOLD : Infinity);
      const to = Math.atan2(D.at(1)[0] - D.at(0)[0], D.at(1)[1] - D.at(0)[1]) + (D.dir > 0 ? 0 : Math.PI), off = Math.atan2(Math.sin(to - b.heading), Math.cos(to - b.heading));
      b.heading += Math.max(-0.16 * dt, Math.min(0.16 * dt, off));
      const want = b.going && Math.abs(off) < 0.12 ? Math.max(0, Math.min(V.speed, (stop - s) * 0.35)) : 0;
      b.v += Math.max(-0.8 * dt, Math.min(0.5 * dt, want - b.v));
      b.s += b.v * dt * D.dir;
      b.waits = b.going && !through && s > -HOLD - 1.5 && s < 0;
    });
    if (D.fleet.every(b => b.going && b.s * D.dir > 12) && order.every((b, i) => b.s * D.dir > end - i * D.gap - 1)) {
      D.dir = -D.dir; D.t = restFor(D);
      for (const b of D.fleet) { b.going = false; b.v = 0; }
      if (D.stuck === 'open') D.phase = 'rest';
    }
    if (D.stuck === 'open') { D.rise = D.up; D.gate = 1; }
    tell(D);
  }
  return out;
}
const restFor = D => { D.shows++; const x = Math.sin(D.shows * 12.9898 + D.x) * 43758.5453; return TIMES.rest[0] + (TIMES.rest[1] - TIMES.rest[0]) * (x - Math.floor(x)); };
