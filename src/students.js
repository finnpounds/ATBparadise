// Students on foot about a real city (Harvard Square on Square Taper; Finn, 2026-12-25: "more student characters than bikes"): where each of them is and what they
// are doing, with no drawing (main.js `buildStudents` has that: they are the game's own people, peopleMesh.js, so they look as everybody else does).
//
// There are MANY of them and no more: whoever is left far behind you turns up again somewhere ahead, so the Square is as busy wherever in it you are and costs the
// same. At the city's edge there are only as many as its share of the ground round you holds (`room`), or all of them would stand in the last strip of pavement. WALK of them go along the pavements and paths, each picking the next few metres that bend least; the rest stand about in twos and threes, or sit on the grass.
import { LAWN, ROAD, BRICK, CONCRETE, PATH, HOUSE } from './city.js';

export const MANY = 34, WALK = 22, NEAR = 58, GONE = 78;       // how many, how many of them walk, and how far off one is put and forgotten, m (guesses)
const FULL = 0.55, APART = 4;                                  // the share of the ground within NEAR that is open city where all of them are out (the Pit has 0.64), and how near nobody is put to somebody else, m
const TOPS = ['tee-heather', 'tee-cream', 'breton', 'pocket-tee-brown', 'thermal', 'pocket-tee-navy', 'flannel-red', 'flannel-green', 'wool-sweater', 'smartwool-tee', 'tee-faded-black', 'band-chainsuck'], OVER = ['hoodie-grey', 'hoodie-navy', 'trucker-jacket', 'cardigan', 'chore-coat', 'detroit-jacket', 'hoodie-grey', null, null, 'sherpa-trucker'],
  LEGS = ['jeans-rolled', 'dickies-khaki', 'cords', 'sweatpants', 'work-pants', 'jeans-rolled', 'overalls'], SHOES = ['chucks-black', 'chucks-red', 'samba', 'vans-old-skool', 'docs', 'boston-clogs', 'bean-boots'], HEADS = ['none', 'none', 'none', 'none', 'beanie', 'cap-red', 'mill-cap', 'beret'], CARRY = ['daypack', 'daypack', 'daypack', null, 'scarf', 'musette'],
  HAIR = ['short', 'shaggy', 'long', 'curly', 'ponytail', 'bun'];

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function createStudents({ CITY, blocked, rand = Math.random }) {
  const pick = l => l[Math.floor(rand() * l.length)], paved = (x, z) => { const k = CITY.kindAt(x, z); return k === BRICK || k === CONCRETE || k === PATH; }, clear = (x, z, r) => !CITY.blocked(x, z, r) && !blocked(x, z, r);
  const all = Array.from({ length: MANY }, (_, i) => ({ i, placed: false, x: 0, z: 0, face: 0, to: null, pace: 1.1 + rand() * 0.55, mates: null, wait: 0, sit: null, talk: false,
    wears: { kit: { head: pick(HEADS), top: pick(TOPS), over: pick(OVER), bottoms: pick(LEGS), socks: pick(['crew-white', 'crew-black', 'ragg-wool']), shoes: pick(SHOES), carry: pick(CARRY), eyes: rand() < 0.3 ? 'wire-specs' : 'none' }, look: { skin: Math.floor(rand() * 6), hair: pick(HAIR), hairColor: pick(['brown', 'black', 'black', 'blond', 'red', 'brown']), beard: rand() < 0.12 ? 'stubble' : 'none', height: 157 + Math.floor(rand() * 32) } } }));
  // Those who stand about, by who they are with.
  const knots = []; for (let i = WALK; i < MANY;) { const n = Math.min(MANY - i, 2 + (i % 2)); knots.push(all.slice(i, i + n)); i += n; }
  for (const k of knots) for (const s of k) s.mates = k;

  // The next few metres of a walk from (x, z), going `face`: straight on if it can be, over a street now and then.
  function onward(s) {
    let best = null;
    for (const far of [9, 4]) {
      for (const a of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.4, -1.4, 2, -2, 2.7, -2.7]) {
        const f = s.face + a, dx = Math.sin(f), dz = Math.cos(f), cross = far === 9 && rand() < 0.12, L = cross ? 15 : far; let ok = true, road = 0;
        for (let d = 1; d <= L && ok; d++) { const x = s.x + dx * d, z = s.z + dz * d; if (CITY.kindAt(x, z) === ROAD) { road++; ok = cross && clear(x, z, 0.4); } else ok = (paved(x, z) || road > 0 && CITY.kindAt(x, z) === LAWN) && clear(x, z, d === L ? 0.8 : 0.45); }
        if (!ok || road && !paved(s.x + dx * L, s.z + dz * L)) continue;
        const cost = Math.abs(a) + rand() * 0.7 + (road ? 0.2 : 0);
        if (!best || cost < best.cost) best = { cost, x: s.x + dx * L, z: s.z + dz * L };
      }
      if (best) return best;
    }
    return null;
  }
  // Somewhere round (px, pz) for one who walks or a knot who stand: `first` anywhere, later only out where they are not seen to appear.
  function place(list, px, pz, first, fair) {
    for (let tries = 0; tries < 12; tries++) {
      const a = rand() * 6.2832, r = first ? 8 + rand() * (NEAR - 8) : NEAR * (0.72 + 0.28 * rand()), x = px + Math.sin(a) * r, z = pz + Math.cos(a) * r, k = CITY.kindAt(x, z), knot = list.length > 1;
      if (!(paved(x, z) || knot && fair && k === LAWN) || !clear(x, z, knot ? 1.8 : 0.8) || all.some(s => s.placed && !list.includes(s) && Math.hypot(s.x - x, s.z - z) < APART)) continue;
      const sit = knot && k === LAWN, turn = rand() * 6.2832;
      list.forEach((s, i) => { const b = turn + i / list.length * 6.2832, R = knot ? (sit ? 0.95 : 0.62) : 0; s.x = x + Math.sin(b) * R; s.z = z + Math.cos(b) * R; s.face = knot ? wrap(b + Math.PI) : rand() * 6.2832; s.to = null; s.wait = 0; s.sit = sit ? ['cross', 'out', 'side'][(s.i + i) % 3] : null; s.placed = true; s.hop = 0; });
      return true;
    }
    for (const s of list) s.placed = false;
    return false;
  }
  // How much of the crowd there is room for round (x, z), 0 to 1: looked at again every few metres.
  let share = 0, from = null;
  function room(x, z) {
    if (from && Math.hypot(x - from[0], z - from[1]) < 4) return share;
    let n = 0, open = 0; for (let b = -NEAR; b <= NEAR; b += 4) for (let a = -NEAR; a <= NEAR; a += 4) if (a * a + b * b < NEAR * NEAR) { const k = CITY.kindAt(x + a, z + b); n++; if (k && k !== HOUSE) open++; }
    from = [x, z]; return share = Math.min(1, open / n / FULL);
  }
  let first = true, turn = 0, was = [0, 0];
  return {
    all,
    // One frame. you: { x, z, vx, vz }; hour, 0 to 24; fair: dry, and warm enough to sit on the grass. Fewer are out late at night.
    step(dt, you, hour = 12, fair = true) {
      const out = hour > 7.5 && hour < 23 ? 1 : hour > 6 || hour < 2 ? 0.5 : 0.2, near = CITY.at(you.x, you.z) || CITY.edge(you.x, you.z) < NEAR;
      if (!near) { if (!first) { for (const s of all) s.placed = false; first = true; } return all; }
      // One walker, or one knot, more? Counted, so that whoever is about already stays as you ride out to the edge, and nobody new comes.
      const share = out * room(you.x, you.z), lost = s => !s.placed || Math.hypot(s.x - you.x, s.z - you.z) > GONE, more = list => list[0].mates ? knots.filter(k => k[0].placed).length < Math.round(knots.length * share) : all.filter(s => s.placed && !s.mates).length < Math.round(WALK * share);
      if (Math.hypot(you.x - was[0], you.z - was[1]) > GONE) first = true;        // a jump across the map
      was = [you.x, you.z];
      if (first) { for (const s of all) s.placed = false; for (const k of [...all.slice(0, WALK).map(s => [s]), ...knots]) if (more(k)) place(k, you.x, you.z, true, fair); first = false; }
      else {                                                                     // one, or one knot, looked at a frame
        turn = (turn + 1) % (WALK + knots.length); const list = turn < WALK ? [all[turn]] : knots[turn - WALK];
        if (list.every(lost)) { for (const s of list) s.placed = false; if (more(list)) place(list, you.x, you.z, false, fair); }
      }
      const v = Math.hypot(you.vx, you.vz);
      for (const s of all) {
        if (!s.placed) continue;
        const dx = s.x - you.x, dz = s.z - you.z, d = Math.hypot(dx, dz);
        s.off = d;
        s.near = d < 7;
        // Out of the way of a bike that comes at them: a quick step to whichever side is nearer clear.
        if (v > 1 && d < 5 && dx * you.vx + dz * you.vz > 0) {
          const side = (dx * you.vz - dz * you.vx) / v, go = Math.abs(side) < 1.1 ? (side < 0 ? -1 : 1) * 3.2 * dt : 0, x = s.x + you.vz / v * go, z = s.z - you.vx / v * go;
          if (go && clear(x, z, 0.35)) { s.x = x; s.z = z; s.to = null; s.sit = null; s.wait = 0.5; }
        }
        if (s.mates) { const n = s.mates.length, t = Math.floor((s.clock = (s.clock ?? rand() * 20) + dt) / 4); s.talk = (t + s.mates[0].i) % n === s.mates.indexOf(s) && !s.near; continue; }
        if (s.wait > 0) { s.wait -= dt; continue; }
        if (!s.to) { s.to = onward(s); if (!s.to) { s.placed = false; continue; } }
        const ax = s.to.x - s.x, az = s.to.z - s.z, L = Math.hypot(ax, az);
        if (L < 0.5) { s.to = onward(s); if (!s.to) s.wait = 2 + rand() * 4; continue; }
        const want = Math.atan2(ax, az), off = wrap(want - s.face); s.face += Math.max(-2.6 * dt, Math.min(2.6 * dt, off));
        const go = s.pace * dt * Math.max(0.15, Math.cos(off)); s.x += ax / L * go; s.z += az / L * go;
      }
      return all;
    },
  };
}
