// Skiing in the game: the rules (ski.js), the looks (skiMesh.js), the runs (pistes.js) and the sound (skisound.js) put to work. main.js gives it a frame of its own
// (skiFrame) while you are on skis, and goes on with the world round you; the bike stays with the lift crew and comes back when the skis are off.
//
// `bike` is where you are to the rest of the game (the map, the riders, what is picked up), so each frame the skier is written onto it: the bike itself is not
// stepped and none of its own wear, breakdowns, sprints or records run.
import { FALLS } from './tumble.js';
import { waxed, wearWax } from './lastchair.js';
import { onNow } from './skishop.js';
import { newSkier, newFeet, feetOf, triggerOf, newShoulders, shouldersOf, stepSki, evened, snowUnder, startRun } from './ski.js';
import { createSkiMesh, createSkiSnow, createSkiRuns } from './skiMesh.js';
import { createSkiSound } from './skisound.js';
import { pistes, pisteAt } from './pistes.js';
import { powder } from './powder.js';
import { createPark } from './snowpark.js';
import { createGroom } from './groom.js';
import * as WORLD from './world.js';
import { createSkiMagic } from './skiMagic.js';
import { glades, gladeAt } from './glades.js';
import * as US from './units.js';

const LEAST = 0.25;                                     // of a season's snow, for the skis to be out
const SOON = 0.02, CLEAR = 45, TIME = 2.5;              // of a season's snow, when the runs begin to be worked out; m from you, for a run's snow to come or go; ms a frame
const MARK = { green: 'a green', blue: 'a blue', black: 'a black diamond' };

export function createSkiing({ scene, world: laid, bike, bikeMesh, state, sound, who, rumble, toast, year, snowAt, stands = () => true, moved = () => {}, save, did = () => {}, can = () => ({}), took = () => {} }) {
  let upWas = false;
  // The land with the powder lines' snow on it, the runs' own that makes them roll, and the jumps and rails built on the runs. All of it stands for everybody while snow lies
  // (Finn, 2026-12-30: "when you ski or like equip the skis, all the ski jump stuff spawns in. Is that the best way to do it?"): it is in world.height, and the rails in world.GRINDS.
  const land = Object.create(laid, { height: { value: laid.unsnowed } }), pow = powder(land), groom = createGroom(pow.world, () => all()), park = createPark(groom.world, () => all());
  const cover = (x, z, y) => { const a = pow.over(x, z, y), b = groom.over(x, z, y + a); return a + b + park.over(x, z); }, world = Object.create(land, { height: { value: (x, z, ...more) => { const y = land.height(x, z, ...more); return y + cover(x, z, y); } } });
  const mesh = createSkiMesh({ scene, who, world }), snow = createSkiSnow({ scene, world }), runs = createSkiRuns({ scene, world: groom.world, land, pow, park, glades }), noise = createSkiSound(sound);
  let s = null, list = null, run = null, still = 0, lean = 0, onRun = '', aboard = false, hand = null;
  const all = () => list ??= pistes(pow.world);

  // ---- The runs' snow, coming and going with the season ----
  // It is worked out once, when the first snow is on the way, a little a frame (`laying`); each run, powder line and tree run is then there or `off` by the snow at its own middle. One comes or goes only with
  // you well clear of it, so that the ground is never moved under you, unless you have just been put here (now) or are getting skis on.
  let places = null, job = null, ready = false, wait = 0;
  const middle = p => p.pts[p.pts.length >> 1], clear = (p, x, z) => p.pts.every(q => Math.hypot(q[0] - x, q[1] - z) > CLEAR + p.half);
  function* laying() { yield* groom.laying(); yield* park.laying(); yield* runs.laying(all()); }
  function standing(x, z, dt, now = false) {
    if (!stands()) return;
    if (!places) { places = [...all(), ...pow.list, ...glades()]; for (const p of places) p.off = true; }
    if (!places.length || !now && (wait -= dt) > 0 && !job) return; wait = 1;
    const own = (s || now === 'skis') && can().snow, deep = places.map(p => own ? 1 : snowAt(...middle(p)));      // (on snow of your own all of it is there)
    if (!ready) {
      if (!deep.some(d => d >= SOON)) return;
      job ??= laying(); const t = performance.now(), all1 = now && deep.some(d => d >= LEAST);
      while (!ready && (all1 || performance.now() - t < TIME)) if (job.next().done) { ready = true; job = null; }
      if (!ready) return;
    }
    let changed = false;
    places.forEach((p, i) => { const off = deep[i] < LEAST; if (off !== p.off && (now || clear(p, x, z))) { p.off = off; changed = true; } });
    if (!changed) return;
    for (let i = laid.GRINDS.length; i--;) if (park.rails.includes(laid.GRINDS[i])) laid.GRINDS.splice(i, 1);
    laid.GRINDS.push(...park.list.filter(f => f.rail && !f.p.off).map(f => f.rail));
    WORLD.setSnowed(places.some(p => !p.off) ? cover : null); moved();
  }

  // The skier, as the rest of the game sees the bike.
  function write() {
    Object.assign(bike, { x: s.x, y: s.y, z: s.z, vx: s.vx, vy: s.vy, vz: s.vz, heading: s.heading, grounded: s.grounded, lean: s.lean, pitch: s.pitch, steer: s.lean * 0.35, impact: 0, hit: 0, chatter: s.grounded ? 2 * s.skid * (1 - s.deep) + (s.snow < 0.3 ? 2 : 0) : 0,
      wheelie: 0, wheelieRate: 0, nose: 0, noseRate: 0, looped: 0, skid: false, slide: 0, drift: 0, fakie: false, flip: 0, flipOver: 0, flipDir: 0, stall: '', grind: null, walking: false, carry: false, backing: false, stand: 0, foot: 0, leanRate: 0, steerIn: 0,
      hopping: false, hopped: false, trick: '', perch: 0, pump: 0, table: 0, surface: s.surface, pedalling: false, crash: '', past: null });
    if (Array.isArray(bike.combo)) bike.combo = [];
  }
  // What the skis' small tree has unlocked (can: { snow, float }): snow of your own where there is none, and in the air a held hop to come down like a flake.
  const mine = createSkiMagic({ scene, world }), own = (x, z) => can().snow && Math.max(year().snow ?? 0, world.capAt?.(x, z) ?? 0) < LEAST, FLAKE = 2.4;      // m/s down (a guess)
  const hands = newShoulders();
  const level = { legs: 0, view: 0 };                       // m the body and the camera ride above (+) or below the ground just here, so that lumps go into the knees
  function evenOut(dt) {
    const on = s.grounded && !s.rail && !(s.down > 0), to = (k, secs, most, r) => { const w = on ? Math.max(-most, Math.min(most, evened(s, world, secs))) : 0; level[k] += (w - level[k]) * (1 - Math.exp(-r * dt)); };
    to('legs', 0.22, 0.32, 14); to('view', 0.4, 0.8, 10); s.legs = level.legs; bike.perch = -level.view;
  }
  const foot = newFeet(), squeeze = { side: 0 };
  const v0 = () => Math.hypot(s.vx, s.vz);
  const settle = () => { s.still = true; s.vx = s.vz = s.vy = 0; };

  // A run is over: stopped, or on the lift. What it was, if it was one.
  function finish() {
    const r = run; run = null; if (s) s.run = null; if (!r) return;
    const K = state.ski ??= { runs: 0, fell: 0, top: 0, best: {} };
    K.fell += r.fell;
    if (r.fell < 15) return;
    K.runs++; const top = r.top > K.top; K.top = Math.max(K.top, r.top);
    const named = [...r.on].filter(([, [from, to, p]]) => from < p.len * 0.2 && to > p.len * 0.82).map(([n]) => n)[0];
    const was = named && K.best[named]; if (named) K.best[named] = Math.round(Math.min(was ?? Infinity, r.t) * 10) / 10;
    toast(`${named ?? 'A run'}: ${US.feet(r.fell)} down${r.turns ? `, ${r.turns} turn${r.turns > 1 ? 's' : ''}` : ''}, ${US.mph(r.top)} mph at the fastest${top && K.runs > 1 ? ', your best yet' : ''}${named ? `, in ${Math.floor(r.t / 60)}:${String(Math.floor(r.t % 60)).padStart(2, '0')}${was && r.t < was ? ', your quickest down it' : ''}` : ''}.`, 6);
    did('ski', r.fell, named); save();
  }

  const S = {
    on: () => !!s, skier: () => s, runs: all,
    // Is there snow enough about here, and is there anything for skis to do on this island?
    // Whether the right stick is the feet just now (moving on the snow, or a rail), not the camera and the grabs; and what it asks of them.
    feet: () => !!s && (s.grounded || !!s.rail) && v0() > 1.2, air: () => !!s && !s.grounded && !s.rail,
    asks(x, y, dt) { const on = S.feet(), a = feetOf(foot, x, y, on || !!s && foot.back > 0 && s.air < 0.2, dt); a.tips = Math.hypot(x, y) > 0.55 && y < 0.45 && !foot.back && foot.left > 0.25 && !(on && s.grounded) ? Math.atan2(x, -y) : null; return a; },
    // R2, pulled this far: { slide } while the skis move on snow, else { brake } (a rail, or all but stopped).
    squeezed(pull, steer) { if (s && s.grounded && v0() > 1.2) return { slide: triggerOf(squeeze, pull, steer, s), brake: 0 }; squeeze.side = 0; return { slide: 0, brake: pull }; },
    season: (x, z) => S.lies(x, z) && all().length > 0,
    lies: (x, z) => Math.max(year().snow ?? 0, world.capAt?.(x, z) ?? 0) >= LEAST || !!can().snow && world.surfaceAt(x, z) !== 'water',   // snow enough, runs or not: for your own skis, out of the bag
    powder: () => pow.list, park, groom, glades,
    // Every frame, whatever you are on: the runs' snow, as the season has it, and what is near enough of it drawn. eye: the camera. now: you have just been put here.
    standing(at, eye, dt, now) { standing(at.x, at.z, dt, now); if (ready) runs.frame(eye.x, eye.z); }, combed: (x, z) => ready && !!pisteAt(x, z, all().filter(p => !p.off)),
    start(x = bike.x, z = bike.z, heading = bike.heading) {
      standing(x, z, 0, 'skis');
      s = newSkier(x, z, heading, world); s.pair = onNow(state); settle(); run = null; still = 0; onRun = ''; aboard = false;
      bikeMesh().visible = false; mesh.whole(); snow.lift(); write();
      S.pose(0.02);
    },
    // Just got on, going as you were (hotswap.js): g is the bike as it was, in the air or not.
    going(g) {
      if (Math.hypot(g.vx, g.vz) > 0.5) Object.assign(s, { vx: g.vx, vz: g.vz, still: false, heading: Math.atan2(g.vx, g.vz) });
      if (!g.grounded && g.y > s.y + 0.15) Object.assign(s, { y: g.y, vy: g.vy, grounded: false, air: 0.2, from: g.y, still: false });
      write(); S.pose(0.02);
    },
    // Skis off: the bike again, where you are.
    stop() {
      if (!s) return; finish();
      write(); Object.assign(bike, { vx: 0, vy: 0, vz: 0, lean: 0, pitch: 0, steer: 0, grounded: true, y: world.height(s.x, s.z), chatter: 0, perch: 0 });
      s = null; hand = null; mesh.hide(); snow.clear(); mine.clear(); bikeMesh().visible = true;
    },
    // Taken somewhere: set down there, still on skis.
    put(x, z, heading) { if (!s) return; run = null; const at = newSkier(x, z, heading, world); Object.assign(s, at); settle(); snow.lift(); write(); },
    pose: (dt, more) => mesh.pose(s, dt, { hand, ...more }), eyes: mesh.eyes, hold: H => mesh.hold(H), sound: noise,
    // What is in the left hand (activities.js rideSmoke), or null; whether it is free for one; and where a smoke is.
    holds(h) { hand = h; }, handFree: () => !!s && !(s.down > 0), smokeAt() { const a = s && mesh.smokeAt(); return a ? { ...a, vel: [s.vx, s.vy, s.vz] } : null; },

    // One frame of it. input: ski.js's. Returns { tricks: [[caps, name], ...], turned }.
    frame(dt, input, pad) {
      const b = shouldersOf(hands, { tail: input.tail, nose: input.nose, push: input.tuck > 0.5 }, s, dt);
      input = { ...input, press: b.press, hop: Math.max(input.hop, b.hop), legs: Math.max(input.legs || 0, b.legs), tuck: b.stay ? 0 : input.tuck };
      bikeMesh().visible = false;
      const surface = world.surfaceAt(s.x, s.z), here = pisteAt(s.x, s.z, all()), y = year(), depth = Math.max(y.snow ?? 0, world.capAt?.(s.x, s.z) ?? 0);
      const made = own(s.x, s.z); s.own = made;
      if (made) snowUnder(s, { depth: 0.7, kept: null, lies: 0.65, powder: 0 }, surface); else snowUnder(s, { depth, kept: here && surface !== 'road' ? 'trail' : bike.kept, lies: bike.snow, powder: state.weather.powder || 0 }, surface);
      const line = !here && pow.on(s.x, s.z); if (line) { s.deep = Math.max(s.deep, line.k * Math.min(1, depth * 1.6)); s.snow = 1; s.groomed = false; }
      if (line && line.p.name !== onRun && v0() > 1.5) { onRun = line.p.name; if (line.s < line.p.len * 0.4) toast(`${onRun}: deep snow and pillows, ${US.feet(line.p.drop)} down. Weight back to float, over the tips to turn quicker.`, 5); }
      const wood = !here && !line && v0() > 1.5 && gladeAt(s.x, s.z); if (wood && wood.p.name !== onRun) { onRun = wood.p.name; if (wood.s < wood.p.len * 0.4) toast(`${onRun}: down through the woods, ${US.feet(wood.p.drop)}. Look at the gaps, not the trees.`, 5); }
      if (surface === 'water') s.snow = 0;
      if (can().float && !s.grounded && !s.rail && input.hop >= 0.9 && Math.abs(input.pitch || 0) < 0.4 && Math.abs(s.flipped) < 0.3 && s.vy < -FLAKE) { s.vy = -FLAKE; s.floats = true; } else s.floats = false;
      s.wax = waxed(state); s.pair = onNow(state); const C = can(), up = input.hop > 0.5; s.sure = C.sure; s.strong = C.legs; s.bounces = C.bounce; s.upNow = !!C.up && s.down > 0 && up && !upWas; upWas = up; const events = stepSki(s, { ...input, lumps: park.moguls(s.x, s.z) }, dt, world), tricks = [], v = Math.hypot(s.vx, s.vz); if (s.grounded) wearWax(state, v * dt);
      if (!run && v > 2 && !(s.down > 0)) { run = startRun(s); run.on = new Map(); still = 0; }
      if (run && here) {                                  // which run, and how much of it
        const n = here.p.name, o = run.on.get(n); if (o) { o[0] = Math.min(o[0], here.s); o[1] = Math.max(o[1], here.s); } else run.on.set(n, [here.s, here.s, here.p]);
        if (n !== onRun && v > 2) { onRun = n; if (here.s < here.p.len * 0.35) toast(`${n}: ${MARK[here.p.mark]}, ${US.feet(here.p.drop)} down${park.on(here.p) ? ', with jumps down one side and rails down the other' : ''}.`, 4); }
      }
      still = v < 0.6 && s.grounded ? still + dt : 0; if (still > 1.3 && run) finish();
      let kick = 0; const K = state.ski ??= { runs: 0, fell: 0, top: 0, best: {} };
      if (s.floats) s.floated = true;
      for (const e of events) {
        if (e.kind === 'turn') { mesh.turned(Math.sign(s.lean) * (s.back ? -1 : 1) || 1); noise.turn(e.kick); noise.pole(); if (e.kick > 0.25) rumble(pad, 0.15 + 0.35 * e.kick, 0.2, 60); }
        if (e.kind === 'stride') { K.strides = (K.strides || 0) + 1; noise.stride(e.hard); rumble(pad, 0.12 * e.hard, 0.3 * e.hard, 60); }
        if (e.kind === 'bite') { noise.bite(e.hard); rumble(pad, 0.1, 0.25 + 0.35 * e.hard, 50); }
        if (e.kind === 'bottom') { noise.bottom(e.hard); rumble(pad, 0.2 + 0.3 * e.hard, 0, 120); snow.burst(s, 0.05 * e.hard); }
        if (e.kind === 'press') { noise.pole(); rumble(pad, 0.1, 0.35, 60); }
        if (e.kind === 'pop') { noise.pop(e.hard); rumble(pad, 0.2, 0.4 * e.hard, 60); snow.burst(s, 0.05); }
        if (e.kind === 'land') { noise.land(e.hard, s.deep > 0.3); rumble(pad, Math.min(1, e.hard * 1.2), 0.3 + 0.4 * e.hard, 120); kick = Math.max(kick, 0.15 * e.hard); snow.burst(s, 0.15 + e.hard + 0.5 * s.deep); snow.lift();
          if (e.air >= 0.9 && !(s.down > 0)) tricks.push([1, `Big air, ${e.air.toFixed(1)} s!`]); }
        if (e.kind === 'trick') { tricks.push([e.caps, e.name]); K.tricks = (K.tricks ?? 0) + 1; }
        if (e.kind === 'land' && !(s.down > 0) && !s.floated) K.air = Math.max(K.air ?? 0, Math.round(e.air * 10) / 10);
        if (e.kind === 'land') s.floated = false;
        if (e.kind === 'rail') { sound.grindOn(e.kind2); rumble(pad, 0.5, 0.6, 90); kick = 0.05; snow.lift(); }
        if (e.kind === 'swap') { noise.pole(); rumble(pad, 0.2, 0.4, 50); }
        if (e.kind === 'bump') { sound.bonk(); rumble(pad, 0.4 + 0.4 * e.hard, 0.3, 90); snow.burst(s, 0.1); }
        if (e.kind === 'land' && (s.from ?? s.y) + (e.high || 0) - s.y > FALLS.drop) took('drops');
        if (e.kind === 'fall') took('falls'); if (e.kind === 'fall' && e.why === 'hit' || e.off) took('hits');
        if (e.kind === 'fall') { noise.fall(); if (e.why === 'hit') sound.bonk(); rumble(pad, 1, 0.8, 260); snow.burst(s, 1); kick = 0.2; }
      }
      // What the edges say to the hands: a fine buzz while they are dragged, a low hum while they cut.
      if (s.grounded && v > 3 && (lean -= dt) <= 0) { lean = 0.13; const m = s.skid > 0.35 ? [0.25 * s.skid, 0.2 + 0.3 * s.skid] : s.carve * Math.abs(s.lean) > 0.35 ? [0.12, 0.05] : null; if (m) rumble(pad, m[0], m[1], 90); }
      if (s.rail && (lean -= dt) <= 0) { lean = 0.12; rumble(pad, 0.1, 0.35, 80); }
      noise.update(s); write(); evenOut(dt);
      return { tricks: s.down > 0 ? [] : tricks, kick, down: s.down > 0 };
    },
    draw(dt, firstPerson) { const feet = mesh.pose(s, dt, { firstPerson, hand }); snow.frame(dt, s, feet); mine.frame(dt, s, !!s.own); },
    clear: () => mine.clear(),
    snowOnly(dt) { snow.frame(dt, null, null); },
    words() {                                             // for the line of numbers: what you are on, and what you are doing
      const on = s.rail ? s.rail.g.kind : s.own && s.grounded ? 'your own snow' : s.floats ? 'floating' : s.surface === 'ice' ? 'ice' : s.snow < 0.3 ? 'bare ground' : s.groomed ? (s.deep > 0.12 ? 'groomed, fresh snow' : 'groomed') : s.deep > 0.8 ? 'deep powder' : 'powder';
      const doing = s.down > 0 ? ({ hit: 'down!', 'under-rotated': 'not quite round!' })[s.why] ?? 'down!' : s.rail ? `${s.rail.bits.at(-1) ?? (s.rail.straight ? '50-50' : 'slide')} ${US.feet(s.rail.run)}`
        : !s.grounded ? (Math.abs(s.flipped) > 1 ? 'upside down' : s.grab ? s.grab.toLowerCase() : Math.abs(s.spun) > 1 ? `${Math.round(Math.abs(s.spun) * 57.3 / 90) * 90}` : 'air') : s.press && !s.press.end ? 'round to switch' : s.press ? `${s.press.end > 0 ? 'nose' : 'tail'} butter${Math.abs(s.spun) > 1 ? ` ${Math.round(Math.abs(s.spun) * 57.3 / 90) * 90}` : ''}` : Math.abs(s.swing) > 1.1 ? 'hockey stop' : Math.abs(s.swing) > 0.5 ? 'sliding' : s.tuck > 0.5 ? 'tuck' : s.skate > 0.5 ? 'skating' : s.wedge > 0.4 ? 'snowplow' : s.back ? 'switch' : s.carve > 0.6 && Math.abs(s.lean) > 0.35 ? 'carving' : '';
      return [on, onRun && (pisteAt(s.x, s.z, all()) || pow.on(s.x, s.z)?.p.name === onRun || gladeAt(s.x, s.z)?.p.name === onRun) ? onRun : '', doing].filter(Boolean).join(' · ');
    },
    // ---- On a lift (lifts.js) ----
    boards() { finish(); aboard = true; },
    // Stood on skis at (bike.x, bike.z), rolling at the bike's speed: on the load line, behind a T-bar, off at the top.
    stand(b) { if (!s) return; Object.assign(s, { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: 0, vz: b.vz, heading: b.heading, grounded: true, lean: 0, swing: 0, spun: 0, flipped: 0, back: false, rail: null, combo: null, shift: 0, down: 0, crouch: 0.3, tuck: 0, skate: 0, wedge: 0, hard: 0, pitch: Math.atan(world.height(b.x + Math.sin(b.heading), b.z + Math.cos(b.heading)) - world.height(b.x, b.z)), roll: 0 }); mesh.whole(); mesh.pose(s, 0.016, { hand }); },
    // Sat on a chair, or stood in a cabin: the person is activities.js's, at `at` (their feet); the skis go on their feet, or in the rack outside.
    seated(p, at, rack = null) {
      if (!s) return;
      const f = [Math.sin(p.yaw), Math.cos(p.yaw)], r = [-f[1], f[0]], bob = 0.05 * Math.sin(performance.now() / 700);
      mesh.only([1, -1].map(q => rack ? { p: [rack[0] + r[0] * q * 0.07, rack[1], rack[2] + r[1] * q * 0.07], yaw: p.yaw, pitch: -Math.PI / 2 + 0.03 } : p.sit ? { p: [at.x + f[0] * 0.44 + r[0] * q * 0.11, at.y - 0.03, at.z + f[1] * 0.44 + r[1] * q * 0.11], yaw: p.yaw - q * 0.05, pitch: -0.1 + bob * (q > 0 ? 1 : -0.7) } : { p: [at.x + r[0] * q * 0.12, at.y, at.z + r[1] * q * 0.12], yaw: p.yaw, pitch: 0 }), !!rack);
    },
    leaves() { if (!s) return; aboard = false; mesh.whole(); const v = Math.max(2.4, Math.hypot(bike.vx, bike.vz)); S.put(bike.x, bike.z, bike.heading); s.still = false; s.vx = Math.sin(s.heading) * v; s.vz = Math.cos(s.heading) * v; write(); },
    aboard: () => aboard,
  };
  return S;
}
