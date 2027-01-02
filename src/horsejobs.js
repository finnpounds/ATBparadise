// Horse missions, and the horse finder three of them earn (Finn, 2026-12-27: "you should be able to get a horse locator if you do a few horse missions", "where they show on map and minimap").
// Five missions, each once for a rider, on any island with horses, in any order; which five, their pay and that it takes three are Claude's. `state.horse.jobs` = { done: { id: 1 }, show: { flip, spin, drift }, finder }.
// Where the lost horse stands and the letterboxes are is worked out from the paths and the field nearest you, with no dice of the world's: nothing is laid, so nothing placed moves. No rendering:
// main.js lists them, says what is done and marks the horses; horsepost.js draws the letterbox.
import { quest } from './pay.js';
import { dice } from './herds.js';
export const GROUP = 'Horses', PAY = quest(4), FINDER = 3, RIDE = 402, LETTERS = 3, HOME = 24, REACH = 6;
export const JOBS = [
  { id: 'friend', name: 'Ride a horse a quarter of a mile', say: 'Walk up to one, give it a sugar cube, and get on.' },
  { id: 'lost', name: 'Bring a lost horse home', say: 'One has wandered off from its field. Give it a sugar cube, then ride it home, or just set off: a friend comes along beside you.' },
  { id: 'post', name: 'Take the post round on a horse', say: 'Three letters for three letterboxes. Ride past close by, at any speed: no need to stop.' },
  { id: 'show', name: 'Show off on a horse', say: 'A flip, a 360 and a drift with a push at the end of it. Any horse, any order.' },
  { id: 'shoe', name: 'Get up where only a horse goes', say: 'There is a golden horseshoe on top.' },
];
const off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Beside a path, `from` to `to` metres from p and over 150 from each of `clear`: open, level with the path, `out` metres past its edge. By number `n`, the same every time; or null.
export function spotBy(world, p, from, to, out, n, clear = []) {
  const found = [];
  for (const q of world.PATHS) if (!q.gap && !q.newer) for (let i = 4; i < q.pts.length - 4; i += 6) {
    const x = q.pts[i], z = q.pts[i + 1], d = Math.hypot(x - p.x, z - p.z); if (d < from || d > to) continue;
    if (clear.some(c => Math.hypot(c.x - x, c.z - z) < 150)) continue;
    const a = Math.atan2(q.pts[i + 2] - q.pts[i - 2], q.pts[i + 3] - q.pts[i - 1]), y = world.height(x, z), far = world.halfAt(q, i) + out;
    for (const s of [1, -1]) { const sx = x + Math.cos(a) * far * s, sz = z - Math.sin(a) * far * s; if (Math.max(Math.abs(sx), Math.abs(sz)) < world.HALF - 30 && world.surfaceAt(sx, sz) === 'grass' && Math.abs(world.height(sx, sz) - y) < 1 && !world.blocked(sx, sz, 0) && !world.woodsAt(sx, sz)) { found.push({ x: sx, z: sz, yaw: a + (s > 0 ? -1 : 1) * Math.PI / 2 }); break; } }
  }
  return found.length ? found[Math.floor(dice(n, 91) * found.length)] : null;
}
export const lostSpot = (world, h, n, fields) => spotBy(world, h, 170, 420, 5, n, fields);
export function letterRound(world, h, n) { const out = []; for (let i = 0; i < LETTERS; i++) { const p = spotBy(world, out[i - 1] ?? h, 150, 420, 1.2, n * 7 + i, out); if (!p) return null; out.push(p); } return out; }

// herds: all of them (herds.js); courses: the places only a horse gets up; stock: livestock.js; done(job, n, finder): one is finished, `n` of them now, and with it (finder) the horse finder.
export function createHorseJobs({ world, herds, courses, state, stock, done, tell = () => {} }) {
  const fields = herds.map((h, hi) => ({ x: h.x, z: h.z, hi, h })).filter(f => f.h.kind === 'horse');
  const book = () => { const s = state.horse ??= { rides: 0, far: 0, flips: 0, wall: 0, shoes: {}, hoists: {} }; return s.jobs ??= { done: {}, show: {} }; };
  const had = id => !!state.horse?.jobs?.done[id];
  let near = null, lost, round, sent = 0, was = null, rest = 0;
  // The field nearest you; the one it was stays till another is a good deal nearer.
  const field = H => { const f = fields.reduce((a, b) => off(b, H) < off(a, H) ? b : a); return near = !near || off(near, H) > off(f, H) + 200 ? f : near; };
  const set = H => {                                       // where this session's lost horse and letterboxes are
    if (lost === undefined) { lost = null; for (const f of [...fields].sort((a, b) => off(a, H) - off(b, H))) { const p = lostSpot(world, f, f.hi, fields); if (p) { lost = { f, ...p, who: stock.nameOf(f.hi, 1), c: null }; break; } } }
    if (round === undefined) { round = null; for (const f of [...fields].sort((a, b) => off(a, H) - off(b, H))) if (round = letterRound(world, f, f.hi)) break; }
  };
  function finish(id, now) { const b = book(); if (b.done[id]) return; b.done[id] = 1; rest = now + 9000; const n = Object.keys(b.done).length, finder = n >= FINDER && !b.finder; if (finder) b.finder = 1; done(JOBS.find(j => j.id === id), n, finder); }
  return {
    // Is this horse the one that is to be found lost? It is no spare (main.js): on High Flange it was taken off again from where it stood for the paintball.
    wants: c => !had('lost') && !!lost && c.h.hi === lost.f.hi && c.h.beasts.indexOf(c) === 1,
    fields, finder: () => !!state.horse?.jobs?.finder,
    // The open ones: [{ id, group, title, note, at }]. on: you are riding a horse.
    missions(H, on) {
      if (!fields.length) return [];
      set(H); const f = field(H), left = FINDER - Object.keys(state.horse?.jobs?.done ?? {}).length, note = words => `${words}${left > 0 ? ` · ${left} more horse mission${left > 1 ? 's' : ''} for the horse finder` : ''} · ${PAY} caps`, out = [], field2 = { x: f.x, z: f.z };
      const add = (id, words, at) => out.push({ id: `horse:${id}`, group: GROUP, title: JOBS.find(j => j.id === id).name, note: note(words), at });
      if (!had('friend')) add('friend', on ? `${Math.floor(Math.min(1, state.horse.far / RIDE) * 100)}% of the way` : 'The nearest horses are at the star', on ? null : field2);
      if (!had('lost') && lost) {
        const c = lost.c, along = c && (c.ridden || stock.isPal(c)), at = c ?? lost, seen = off(at, H) < 70, a = dice(lost.f.hi, 5) * 6.28;
        add('lost', along ? `${lost.who} is with you: home is at the star` : `${lost.who} was last seen by ${world.trailAt(lost.x, lost.z, 40) || 'the path'}`, along ? { x: lost.f.x, z: lost.f.z } : seen ? { x: at.x, z: at.z } : { x: lost.x + Math.sin(a) * 35, z: lost.z + Math.cos(a) * 35 });
      }
      if (!had('post') && round) add('post', on ? `Letter ${sent + 1} of ${LETTERS}` : 'Get on a horse first: the nearest are at the star', on ? { x: round[sent].x, z: round[sent].z } : field2);
      if (!had('show')) { const s = state.horse?.jobs?.show ?? {}, to = [!s.flip && 'a flip', !s.spin && 'a 360', !s.drift && 'a drift with a push'].filter(Boolean); add('show', `Still to do: ${to.join(', ')}`, on ? null : field2); }
      if (!had('shoe')) { const c = courses.filter(c => !state.horse?.shoes?.[c.id]).sort((a, b) => off(a, H) - off(b, H))[0]; if (c) add('shoe', c.name, { x: c.x, z: c.z }); }
      return out;
    },
    // Called often. H: where you are; ridden: the horse you are on, or null.
    tick(H, ridden, now) {
      if (!fields.length || now < rest) return;
      set(H); const b = state.horse?.jobs, s = state.horse;
      if (!had('lost') && lost) {
        if (!lost.c && off(lost, H) < 185) lost.c = stock.lose(lost.f.hi, 1, lost);
        const c = lost.c; if (c && (c.ridden || stock.isPal(c)) && off(c.ridden ? H : c, lost.f) < HOME) { stock.found(c); return finish('lost', now); }
      }
      if (!ridden || !s) { was = null; return; }
      if (!had('friend') && s.far >= RIDE) return finish('friend', now);
      if (!had('shoe') && Object.keys(s.shoes ?? {}).length) return finish('shoe', now);
      if (!had('post') && round && state.tracked === 'horse:post' && off(round[sent], H) < REACH) { if (++sent >= LETTERS) return finish('post', now); tell('post', sent); }
      if (!had('show')) {
        const is = { flip: s.flips || 0, spin: s.spins || 0, drift: s.drift || 0 }, show = book().show; was ??= is;
        for (const k in is) if (is[k] > was[k] && !show[k]) { show[k] = 1; const n = Object.keys(show).length; was = is; if (n >= 3) return finish('show', now); return tell('show', n); }
        was = is;
      }
    },
    // The letterbox to ride to, while you are at it.
    box: () => !had('post') && round && state.tracked === 'horse:post' ? round[sent] : null,
    lost: () => lost,
  };
}
