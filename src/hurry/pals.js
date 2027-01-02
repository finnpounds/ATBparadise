// Draws show.js: Hank or Pinion on the trail with a trick, on the rides down and when they come by, and beside you the first time you pick up a hobby (No Hurry, ?hurry only).
import * as world from '../world.js';
import * as rides from '../rides.js';
import { fuse, buildBike, disposeBike } from '../bikeMesh.js';
import * as show from './show.js';
import * as L from './leg.js';

const { hypot: hyp, sin, cos, abs, min, max, PI } = Math;
export function createPals(k) {
  const { d, H, scene, say, stand, folk, junk, keep, ridden, poseOf } = k, { state, bike } = d;
  let on = null, guest = null, came = null, rode = show.EVERY - show.FIRST, tell = null, game = null, T = 0, down = null, next = 0;
  const dist = (p, q) => hyp(p.x - q.x, p.z - q.z), m = () => ({ skid: bike.skid, grounded: bike.grounded, manual: bike.manual, wheelie: bike.wheelie, fakie: bike.fakie, twirl: bike.twirl, nose: bike.nose, hopTip: bike.hopTip, v: hyp(bike.vx, bike.vz) });
  const leg = () => show.legOf(L.STEPS, H.step);
  const start = (q, f) => { on = { s: show.begin(H, q), f }; say(q.who, q.watch, 5); keep(); };
  // One moment of whoever is showing you. f: { who, e }, e: s into the trick, kept by whoever draws them.
  function teach(dt) {
    if (!on) return; const got = show.step(on.s, H, m(), dt);
    if (got === 'show') on.f.e = 0; if (got === 'done') { say(on.s.q.who, on.s.q.good, 4); keep(); } if (got === 'over') { on = null; if (!H.toldTricks) { H.toldTricks = 1; keep(); say(...show.WHERE, 6); } }
  }
  // What a friend's trick does to them, over riding along (ridden in play.js calls it).
  function trick(f, dt) { if (f.e == null) return null; f.e += dt; const p = show.pose(f.id, f.e); if (!p) { f.e = null; return null; } return p; }

  // ---- On a ride down: two of them, where they ride ahead of you ----
  function ride(dt, all, far, at, quiet) {
    if (down !== all) { down = all; next = 0; on = null; } for (const f of all) { const R = f.l.R, mine = on?.f === f || f.due; R.was ??= R.gap; R.gap = mine ? 6 : R.was; if (mine && dist(f.l, at) > 8) f.l.v = min(f.l.v, max(3, hyp(bike.vx, bike.vz) - 1.2)); f.side = (f.side ?? 0) + ((mine ? 1.1 : 0) - (f.side ?? 0)) * min(1, dt); } teach(dt); if (on || next >= show.AT.length || far < show.AT[next] || !quiet || bike.walking) return !!on;
    const q = show.next(H, state, all.map(f => f.who), leg()), f = q && all.find(f => f.who === q.who); if (!q) { next++; return false; }
    f.due = true; if (dist(f.l, at) > 10 || f.l.v < 3) return false; f.due = false; f.id = q.id; next++; start(q, f); return true;      // they drop back to you first, a little to one side
  }

  // ---- Coming by, while you ride about: from behind you, past, a trick, and on ahead ----
  const clear = u => [L.HOME.pile, L.DAWNS[k.map]?.ends, L.NIGHTS[k.map]?.camp].every(p => !p || dist(p, u) > 170);
  function comeBy(u) {
    const q = show.next(H, state, null, leg()); if (!q) { if (leg() > 1 && !H.toldBig && show.chapter(state, 5)) { H.toldBig = 1; keep(); say(...show.BIG, 6); } return; } const v = hyp(bike.vx, bike.vz), s = bike.vx / v, c = bike.vz / v;
    const way = rides.track({ x: u.x - s * 16, z: u.z - c * 16 }, { x: u.x + s * 260, z: u.z + c * 260 }, 330); if (way.long < 200) return;
    for (const a of [8, 16, 40]) { const p = way.at(a), f = (p.x - u.x) * s + (p.z - u.z) * c, r = (p.x - u.x) * c - (p.z - u.z) * s; if (abs(r) > 6 + max(0, f) * 0.5 || world.surfaceAt(p.x, p.z) === 'water') return; }      // a trail you are on, and going your way
    came = { who: q.who, id: q.id, q, way, u: 0, v: v + 2, t: 0, side: 1.5, b: poseOf(), g: null, e: null, gone: 0 }; rode = 0; say(...show.HI.find(h => h[0] === q.who), 3);
  }
  function cameNow(dt, u) {
    const f = came, v = hyp(bike.vx, bike.vz); f.t += dt;
    f.g ??= (g => (scene.add(g), g))(fuse(buildBike(L.bikeOf(H, f.who).build, { rider: true, who: L.FOLK[f.who], lite: true }), true));
    const w = f.way.at(f.u), ahead = (w.x - u.x) * sin(w.a) + (w.z - u.z) * cos(w.a), far = dist(w, u);
    if (!f.begun && ahead > 6) { f.begun = true; start(f.q, f); }
    if (!f.gone && (f.begun && !on || f.t > 50 || far > 70)) { f.gone = f.t; if (far < 40) say(f.who, show.BYE[1], 3); }
    const want = f.gone ? max(9, v + 3) : ahead < 7 ? v + 2.6 : ahead > 20 ? 1.5 : ahead > 13 ? v * 0.7 : v; f.v += max(-5 * dt, min(4 * dt, min(13, want) - f.v)); f.u += f.v * dt;
    if (f.gone && (far > 75 || f.t - f.gone > 25) || f.u >= f.way.long - 1 || !f.gone && far > 110) return leave();
    f.side += ((ahead > 5 && !f.gone ? 0.7 : 1.5) - f.side) * min(1, dt); const a = f.way.at(f.u), x = a.x - cos(a.a) * f.side, z = a.z + sin(a.a) * f.side;
    ridden(f.b, { x, z, a: a.a }, f.v, dt, f.g, trick(f, dt));
  }
  function leave() { if (!came) return; if (on?.f === came) on = null; if (came.g) { scene.remove(came.g); disposeBike(came.g); } came = null; }

  // ---- A hobby, the first time you pick it up: one of them walks over ----
  function hobby(dt, u, name) {
    if (name !== game) { game = name; const q = show.HOBBIES[name]; tell = null; if (q && !(H.taught ??= {})[name] && L.STEPS.indexOf(H.step) >= 3) { H.taught[name] = 1; keep(); if (!q.had(state)) { tell = { q, t: 0, n: 0, from: q.count?.(state) ?? 0, done: 0 }; walkOver(q.who, u); } } }
    if (tell) {
      const q = tell.q; tell.t += dt; if (tell.n < q.say.length && tell.t > show.SPEAK + tell.n * 4.2) say(q.who, q.say[tell.n++], 4);
      if (!tell.done && q.count && q.count(state) > tell.from) { tell.done = tell.t; if (q.good) say(q.who, q.good, 4); } if (tell.t > show.LASTS || tell.done && tell.t > tell.done + 1.4) tell = null;
    }
    if (guest) { const g = guest, far = dist(g, u); if (far > 45) { const o = folk.get(g.who); if (o) { junk(o); folk.delete(g.who); } guest = null; return; } const e = hyp(g.to.x - g.x, g.to.z - g.z); if (e > 0.05) { const s = min(1, 1.5 * dt / e); g.x += (g.to.x - g.x) * s; g.z += (g.to.z - g.z) * s; } stand(g.who, g, dt); }
  }
  // Beside you and a little ahead, in off one side. Somebody already standing near you just says it.
  function walkOver(who, u) {
    const there = folk.get(who); if (there && hyp(there.position.x - u.x, there.position.z - u.z) < 14) return; const a = u.heading ?? bike.heading, at = (f, r) => ({ x: u.x + sin(a) * f + cos(a) * r, z: u.z + cos(a) * f - sin(a) * r }), ok = p => !world.blocked(p.x, p.z) && world.surfaceAt(p.x, p.z) !== 'water' && abs(world.height(p.x, p.z) - world.height(u.x, u.z)) < 1.2;
    for (const r of [1, -1]) { const to = at(2.3, r * 1.9), from = at(0.5, r * 7); if (ok(to) && ok(from) && ok(at(1.5, r * 4))) { guest = { who, to, ...from, guest: true }; return; } }
  }

  // free: nothing else going on with either of them. u: where you are.
  function frame(dt, u, free, name) {
    T += dt; hobby(dt, u, name); if (came) { teach(dt); cameNow(dt, u); if (came && !free) leave(); return; } const v = hyp(bike.vx, bike.vz);
    if (!free || name || bike.walking) return; if (v > 3) rode += dt; if (rode > show.EVERY && v > 4 && v < 9.5 && bike.grounded && clear(u) && T > next) { next = T + 6; comeBy(u); }
  }
  return { frame, ride, trick, soon() { rode = show.EVERY + 1; },      // soon: for trying it out from the console
     over() { on = null; down = null; }, guest: () => guest, teaching: () => !!on || !!came, how: using => on ? show.how(on.s, using) : null };
}
