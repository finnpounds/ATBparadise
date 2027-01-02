// What is built of snow on the ski runs (Finn, 2026-12-26: "maybe a jump line and some rails and some trees and side hits"): on the best runs of an island a park, jumps
// growing down one side and rails and boxes down the other with room to ski past between them; and on every run side hits, banks at its edges to go up and off. Found on
// the finished runs by looking, with no dice. The trees are glades.js's. No rendering: skiMesh.js draws the snow, grindMesh.js the rails.
//
// And moguls (Finn, 2027-01-02: "maybe ... you could incorporate some moguls with the like pump feature or something"): one field of them on the steepest run with room, down one side, so that the other stays smooth.
//
// Like the powder (powder.js) it is laid over the finished land, and stands there for everybody while snow lies (skiing.js): `world` is the land with the shapes on its height and
// the rails among its GRINDS. All sizes are guesses, tried by riding them in numbers: a 25 mph skier clears the middle one without a hop.
import { spotOn } from './pistes.js';
import { ready } from './grind.js';

// up: m of run-up, h: how high its lip stands over the hill, deck: from the lip to where the landing starts, down: the landing, w: half its width
const JUMPS = [{ up: 6, h: 0.9, deck: 3.5, down: 8, w: 2.1 }, { up: 7.5, h: 1.5, deck: 6.5, down: 11, w: 2.3 }, { up: 9, h: 2.2, deck: 10, down: 14, w: 2.5 }], GROWS = [0, 1, 1, 2, 1, 2];
const SIDE = { up: 5.5, h: 1.15, deck: 1.4, down: 6, w: 1.5 }, RAMP = { up: 5.5, deck: 0.4, down: 0.5, w: 0.9, level: true };
const RAILS = [{ kind: 'ledge', len: 6, h: 0.35, w: 0.3 }, { kind: 'rail', len: 8, h: 0.5, w: 0.05 }, { kind: 'log', len: 8, h: 0.45, w: 0.1 }, { kind: 'rail', len: 13, h: 0.55, w: 0.05 }, { kind: 'ledge', len: 10, h: 0.45, w: 0.3 }, { kind: 'rail', len: 10, h: 0.6, w: 0.05, kink: true }];
// Each row of bumps stands in the gaps of the one above: `row` m from one to the next straight down, `wide` across. h: crest over hollow.
const MOGULS = { up: 3, h: 0.42, down: 3, row: 7, wide: 4.4, w: 3.9, level: true, kind: 'moguls' };
const CELL = 8, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, key = (x, z) => Math.floor(x / CELL) * 100003 + Math.floor(z / CELL);

const TREAD = new Set(['road', 'water', 'ice', 'gravel', 'dirt']);      // nothing is built here: a trail laid late (hikes.js, lifts.js) or with no name isn't found by asking for a trail
// How high one stands over the hill, u metres past its lip and v to its side.
export function rises(f, u, v) {
  if (u < -f.up || u > f.deck + f.down) return 0;
  if (f.row) return f.h * (0.5 - 0.5 * Math.cos(u / f.row * 2 * Math.PI) * Math.cos(v / f.wide * 2 * Math.PI)) * smooth(-f.up, 1, u) * smooth(f.deck + f.down, f.deck - 1, u) * smooth(f.w + 0.6, f.w - 0.8, Math.abs(v));
  const k = u <= 0 && f.level ? smooth(-f.up, -0.2, u) : u <= 0 ? ((u + f.up) / f.up) ** 2.2 : u <= f.deck ? 1 : 1 - smooth(f.deck, f.deck + f.down, u);
  const bank = f.bank ? 0.45 + 0.55 * smooth(-f.w, f.w * 0.9, v * f.bank) : 1;   // a side hit is a bank: it climbs toward the trees
  return f.h * k * bank * smooth(f.w + 0.35 + 0.8 * f.h, f.w, Math.abs(v));
}

// base: the skis' world so far (powder.js). runs(): pistes.js's. `laying` looks for it a little at a time, `lay` all at once.
export function createPark(base, runs) {
  const cells = new Map(), list = [], rails = [], parks = [], fields = []; let grinds = null, laid = false;
  function over(x, z, every) { const c = cells.get(key(x, z)); let h = 0; if (c) for (const f of c) { if (f.p.off && !every) continue; const dx = x - f.x, dz = z - f.z; h = Math.max(h, rises(f, dx * f.ux + dz * f.uz, dz * f.ux - dx * f.uz)); } return h; }
  const world = Object.create(base, { height: { value: (x, z, ...more) => base.height(x, z, ...more) + (laid ? over(x, z, true) : 0) }, GRINDS: { get: () => grinds ?? base.GRINDS } });

  // Whether you are on moguls, or all but: 1 or 0.
  const moguls = (x, z) => { for (const f of fields) { const dx = x - f.x, dz = z - f.z, u = dx * f.ux + dz * f.uz; if (!f.p.off && u > -f.up - 4 && u < f.deck && Math.abs(dz * f.ux - dx * f.uz) < f.w) return 1; } return 0; };
  function* laying() {
    if (laid) return; laid = true;
    const all = []; for (const p of runs()) all.push({ p, ...yield* plan(p) }); const count = Math.max(1, Math.round(all.length / 5));
    // The parks: first the run you start from off the menu (the longest blue), then the ones with room for most.
    const first = [...all].sort((a, b) => (b.p.mark === 'blue') - (a.p.mark === 'blue') || b.p.len - a.p.len)[0];
    for (const a of [first, ...all.filter(a => a !== first).sort((a, b) => b.jumps.length * 2 + b.rails.length - a.jumps.length * 2 - a.rails.length)]) if (a && parks.length < count && a.jumps.length * 2 + a.rails.length >= 5) {
      parks.push({ p: a.p, jumps: a.jumps.length, rails: a.rails.length, from: Math.min(...[...a.jumps, ...a.rails].map(f => f.s)) }); a.park = true;
    }
    const field = yield* bumps(all); if (field) fields.push(field);
    for (const a of all) {
      const mine = a.park ? [...a.jumps, ...a.rails] : []; if (field?.p === a.p) mine.push(field);
      for (const f of mine) { put(f); if (f.rail) rails.push(f.rail); }
      yield* sides(a.p, mine);
    }
    grinds = [...base.GRINDS, ...rails];
  }
  function put(f) {
    list.push(f); const m = f.w + 0.4 + 0.8 * f.h, seen = new Set();
    for (let u = -f.up; u <= f.deck + f.down + 1; u += 2) for (let v = -m; v <= m + 1; v += 2) { const k = key(f.x + f.ux * u - f.uz * v, f.z + f.uz * u + f.ux * v); if (seen.has(k)) continue; seen.add(k); const c = cells.get(k); c ? c.push(f) : cells.set(k, [f]); }
  }
  // One of these at s down the run and v to its side, if there is the ground for it: smooth, clear, and going straight on.
  function fits(p, s, v, f, turn = 0) {
    const a = spotOn(p, s), c = Math.cos(turn), n = Math.sin(turn), ux = a.ux * c - a.uz * n, uz = a.uz * c + a.ux * n, x = a.x - a.uz * v, z = a.z + a.ux * v, end = f.deck + f.down, long = f.up + end;
    if (s - f.up < 12 || s + end > p.len - 16) return null;
    const y0 = base.height(x - ux * f.up, z - uz * f.up), y1 = base.height(x + ux * end, z + uz * end), fall = (y0 - y1) / long; if (fall < 0.1 || fall > 0.5) return null;
    const lip = base.height(x, z); if ((lip - y1) / end < (y0 - lip) / f.up - 0.06) return null;                       // it flattens out where you would come down
    if (!f.level) for (let u = -f.up - 6; u < 0; u += 3) if (base.height(x + ux * u, z + uz * u) - base.height(x + ux * (u + 3), z + uz * (u + 3)) < 0.27) return null;   // nor a flat to be crossed on the way up it
    // The cheap questions first, all the way along it, and what stands in the way last: most places fall at the first.
    const along = []; for (let u = -f.up - 1; u <= end + 1; u += 1.5) along.push([u, spotOn(p, s + u)]);
    for (const [u, q] of along) {
      if (q.ux * ux + q.uz * uz < 0.93 || Math.abs(base.height(x + ux * u, z + uz * u) - (y0 + (y1 - y0) * (u + f.up) / long)) > 0.05 * long) return null;
      for (const w of [-f.w, f.w]) { const off = (z + uz * u + ux * w - q.z) * q.ux - (x + ux * u - uz * w - q.x) * q.uz; if (off > q.r - 0.3 || off < -q.l + 0.3) return null; }
    }
    if (!f.level && !flies(f, x, z, ux, uz)) return null;
    const side = f.w + 0.6 * f.h; for (const [u] of along) for (const w of [0, -f.w, f.w, -side, side]) {
      const X = x + ux * u - uz * w, Z = z + uz * u + ux * w;
      if (TREAD.has(base.surfaceAt(X, Z)) || Math.abs(w) <= f.w && (base.trailAt(X, Z, w ? 1.2 + 0.8 * f.h : 2) || base.blocked(X, Z, 0.3, undefined, f.w > 2 ? 1.6 : 0.5))) return null;     // not even its side on a trail that goes by; and more room by a jump: you are in the air and turning
    }
    return { ...f, p, x, z, ux, uz, s };
  }
  // Thrown off it at 27 mph and at 18: is there air under you, and nothing in the way where you come down and for 50 ft after?
  function flies(f, x, z, ux, uz) {
    const at = u => { const X = x + ux * u, Z = z + uz * u; return base.height(X, Z) + rises(f, u, 0); }, up = (at(-0.05) - at(-1.05));
    for (const [v, least] of [[12, 0.62], [8, 0.42]]) { let y = at(0), vy = up * v, t = 0; while (t < 2.5) { t += 0.04; vy -= 0.39; y += vy * 0.04; if (y <= at(v * t)) break; } if (t < least) return false; }
    for (let u = f.deck; u < f.deck + f.down + 15; u += 1.5) if (base.blocked(x + ux * u, z + uz * u, 0.3, undefined, 0.6)) return false;
    return true;
  }
  // The most that would go on a run as a park: jumps down one side of it and rails down the other.
  function* plan(p) {
    let best = { jumps: [], rails: [] };
    for (const side of [1, -1]) {
      const jumps = [], jibs = [];
      for (let s = 30, last = -1e9; s < p.len - 30; s += 3) {
        const J = JUMPS[GROWS[Math.min(jumps.length, GROWS.length - 1)]]; if (s - J.up < last + 16 || jumps.length >= 7) continue; yield;
        const q = spotOn(p, s), room = side > 0 ? q.r : q.l, f = fits(p, s, side * Math.min(4.6, room - J.w - 0.8), J) ?? (J === JUMPS[2] ? fits(p, s, side * Math.min(4.6, room - 3.1), JUMPS[1]) : null);
        if (f) { jumps.push({ ...f, kind: 'jump' }); last = s + f.deck + f.down; }
      }
      for (let s = 24, last = -1e9; s < p.len - 30; s += 3) {
        const R = RAILS[jibs.length % RAILS.length]; if (s - RAMP.up < last + 13 || jibs.length >= 7) continue; yield;
        const q = spotOn(p, s), room = side > 0 ? q.l : q.r, f = fits(p, s, -side * Math.min(5, room - 1.3), { ...RAMP, h: R.h, deck: 0.3 + R.len, down: 2 }); if (!f) continue;
        const on = 0.7, pt = u => { const x = f.x + f.ux * u, z = f.z + f.uz * u; return [x, 0, z]; }, a = pt(on), b = pt(on + R.len), ya = base.height(a[0], a[2]) + R.h, yb = base.height(b[0], b[2]) + R.h, pts = [[a[0], ya, a[2]], [b[0], yb, b[2]]];
        let low = 0; for (let u = 0; u <= R.len; u += 1) low = Math.max(low, base.height(...pt(on + u).filter((_, i) => i !== 1)) + 0.12 - (ya + (yb - ya) * u / R.len)); if (low > 0.1) continue;   // the hill comes up through it
        if (R.kink) { const m = pt(on + R.len / 2); pts.splice(1, 0, [m[0], (ya + yb) / 2 + 0.28, m[2]]); }                                                                                       // level first, then steeper
        jibs.push({ ...RAMP, p, x: f.x, z: f.z, ux: f.ux, uz: f.uz, s, h: R.h + 0.04, kind: 'ramp', rail: ready({ kind: R.kind, laid: true, solid: true, w: R.w, h: R.h, trail: p.name, snow: true, pts }) }); last = s + on + R.len;
      }
      if (jumps.length * 2 + jibs.length > best.jumps.length * 2 + best.rails.length) best = { jumps, rails: jibs };
    }
    return best;
  }
  // The one field of moguls: as long as it will go, where it is steepest, on a run that is not a park.
  function* bumps(all) {
    let best = null, most = 0;
    for (const { p, park } of all) if (!park) for (const deck of [56, 42, 28]) { let found = false; for (let s = 24; s < p.len - deck - 20; s += 6) {
      yield; const q = spotOn(p, s), q2 = spotOn(p, s + deck), fall = (base.height(q.x, q.z) - base.height(q2.x, q2.z)) / deck; if (fall < 0.17) continue;
      for (const k of [1, -1]) { const room = Math.min(k > 0 ? q.r : q.l, k > 0 ? q2.r : q2.l), worth = deck / 56 + 2.5 * fall; if (worth <= most) continue; const f = fits(p, s, k * (room - MOGULS.w - 0.9), { ...MOGULS, deck }); if (f) { best = f; most = worth; found = true; } }
    } if (found) break; }
    return best;
  }
  // The banks at the edges: first one side, then the other, wherever nothing else is near.
  function* sides(p, mine) {
    let side = 1;
    for (let s = 34, last = -1e9; s < p.len - 34; s += 4) {
      if (s < last + 42 || mine.some(f => s > f.s - 24 && s < f.s + 24 + (f.row ? f.deck : 0))) continue; yield;
      for (const k of [side, -side]) { const q = spotOn(p, s), room = k > 0 ? q.r : q.l; if (room < 5) continue; let f = null; for (let v = room - SIDE.w - 0.4; v > 3 && !f; v -= 0.8) f = fits(p, s, k * v, { ...SIDE, bank: k }, -k * 0.1); if (f) { put({ ...f, kind: 'side' }); last = s; side = -k; break; } }
    }
  }
  return { lay() { for (const _ of laying()); }, laying, list, rails, parks, over, moguls, world, on: p => parks.find(a => a.p === p) };
}
