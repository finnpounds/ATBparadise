// Riding a horse in the game: the rules (horse.js), the looks (horseMesh.js) and the sound (horsesound.js) put to work, the camera behind it, and what the places only a horse gets up do
// (horsecourse.js): the lever, the hoist, the bell and the golden horseshoes. main.js gives it a frame of its own (horseFrame) and goes on with the world round you.
//
// As on skis, `bike` is where you are to the rest of the game, so each frame the horse is written onto it. The real bike lies where you got on, drawn there (activities.js toHorse),
// and has its own place back when you get down.
import { newHorse, stepHorse, besideHorse, PACE, driftAiming, reins, mindful } from './horse.js';
import { createRiderOn, poseHorse, placeHorse, beats } from './horseMesh.js';
import { createHorsePlaces } from './horsecourseMesh.js';
import { createHorseSound } from './horsesound.js';
import { COURSES, courseAt, stepLift, onLift } from './horsecourse.js';
import { PLACES } from './horseplaces.js';
import { behind, drift } from './footwork.js';
import { quest } from './pay.js';
import * as THREE from 'three';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), MOUNT = 0.45, SHOE_PAY = quest(4);
export const ALL_SHOES = Object.values(PLACES).reduce((n, l) => n + l.length, 0);

export function createHorseback({ scene, world, camera, bike, state, sound, livestock, activities, who, rumble, toast, earn, save, found = () => {}, able = () => null, stomp = null, setFov }) {
  const rider = createRiderOn({ scene, who }), noise = createHorseSound(sound), tally = () => state.horse ??= { rides: 0, far: 0, flips: 0, wall: 0, shoes: {}, hoists: {} };
  const places = createHorsePlaces({ scene, world, has: (k, c) => !!state.horse?.[k]?.[c.id] }), dust = createDust(scene);
  const held = { m: 0 }; let h = null, beast = null, left = null, mount = 1, yaw = 0, pitch = -0.12, idle = 9, at = { x: 0, y: 0, z: 0, far: 6 }, fresh = true, locked = false, told = 0, rose = 0, feet = [0, 0, 0, 0], quiet = 0, mx = 0, my = 0, noLift = null, balk = 0, swept = false, last = null, hand = null, up = null;
  addEventListener('mousemove', e => { if (h && document.pointerLockElement && Math.abs(e.movementX) + Math.abs(e.movementY) < 200) { mx += e.movementX; my += e.movementY; } });
  addEventListener('mousedown', e => { if (h && !document.pointerLockElement && !document.body.classList.contains('touching') && !e.target.closest?.('button, input, select, #settings, #workshop, #bigmap, #startcard')) document.body.requestPointerLock?.(); });
  const finger = { id: null, x: 0, y: 0 };                // on a phone a finger dragged over the view looks round, as on foot
  addEventListener('pointerdown', e => { if (h && e.pointerType === 'touch' && finger.id === null && !e.target.closest?.('button, input, select, .stick, #touch .pad, #settings, #workshop, #bigmap')) Object.assign(finger, { id: e.pointerId, x: e.clientX, y: e.clientY }); });
  addEventListener('pointermove', e => { if (h && e.pointerId === finger.id) { mx += (e.clientX - finger.x) * 2; my += (e.clientY - finger.y) * 2; finger.x = e.clientX; finger.y = e.clientY; } });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerId === finger.id) finger.id = null; });

  const burns = () => beast?.breed === 'flaming steed';
  const under = () => { const s = world.surfaceAt(h.x, h.z); if (h.water) return 'water'; world.feetAt(h.y); const f = world.onFloor(h.x, h.z); return f && Math.abs(h.y - world.height(h.x, h.z, false)) > 0.1 ? (f.stone ? 'grass' : 'board') : s; };
  function write() {
    Object.assign(bike, { x: h.x, y: h.y, z: h.z, vx: h.vx, vy: h.vy, vz: h.vz, heading: h.heading, grounded: h.grounded, lean: 0, pitch: h.pitch, steer: 0, impact: 0, hit: 0, chatter: 0, wheelie: 0, wheelieRate: 0, nose: 0, noseRate: 0, looped: 0, skid: false, slide: 0, drift: 0, fakie: false,
      flip: 0, flipOver: 0, flipDir: 0, stall: '', grind: null, walking: false, carry: false, backing: false, stand: 0, foot: 0, leanRate: 0, steerIn: 0, hopping: false, hopped: false, trick: '', perch: 0, pump: 0, table: 0, surface: world.surfaceAt(h.x, h.z), pedalling: false, crash: '', past: null });
    if (Array.isArray(bike.combo)) bike.combo = [];
  }
  // The horse on a lift, drawn once a frame; you on its back or not.
  function lifted(mounted) {
    const now = performance.now(), dt = clamp((now - up.seen) / 1000, 0, 0.1); up.seen = now; if (mounted && up.slides) h.stride += 0; else h.stride += h.speed / 1.7 * dt;
    const s = last = { gait: h.gait, stride: h.stride, speed: h.speed, air: false, rail: mounted && up.slides, rise: 0, sit: h.sit, look: h.sit ? 0.55 * Math.sin(now / 1900) + 0.35 * Math.sin(now / 770) : 0, mount: 1, nod: 0, hand: mounted ? hand : null };
    poseHorse(beast.a, s, dt); placeHorse(beast.a, h, dt); beast.a.root.visible = true; if (mounted) rider.pose(s, dt); rider.group.visible = mounted;
  }
  const B = {
    on: () => !!h, horse: () => h, name: () => beast?.name ?? '', places, sound: noise, eyes: rider.eyes, ready: () => mount >= 1 && !up, hold: H => rider.hold(H), look: to => { yaw = to; idle = 0; }, smokeAt: () => { const s = h && rider.smokeAt(); return s ? { ...s, vel: [h.vx, h.vy, h.vz] } : null; }, yaw: () => yaw,
    // The horse within reach of (x, z) that can be ridden, or null.
    near: (x, z, y) => h ? null : livestock.horseNear(x, z, y),
    doing: () => !h ? '' : h.glide ? 'gliding' : h.skim && h.grounded ? 'over the water' : h.stomp ? 'stomp' : h.spinT > 0 && !h.grounded ? 'round it goes' : h.drift ? 'drifting' : h.rear > 0.5 ? (h.speed > 1 ? 'on its hind legs' : 'rearing up') : h.boost > 0 && h.grounded ? 'flat out' : h.flipT > 0 ? 'over it goes' : h.wall ? 'along the wall' : h.rail ? `sliding a ${h.rail.g.kind === 'handrail' ? 'hand rail' : h.rail.g.kind}` : !h.grounded ? 'air' : h.gait === 'stand' ? 'standing' : h.gait,
    words: c => `ride ${c.name}, the ${c.breed}`,
    // under: { v }, at a gallop already, as it came up under you (main.js horseUnder): it keeps that way and that speed while you find your seat.
    start(c, under = null) {
      const back = activities.toHorse(); if (!back) return false;
      left = back; beast = c; livestock.take(c); h = c.now = newHorse(c.x, c.z, c.yaw, world, c.y); h.top = c.top; mount = 0; locked = true; quiet = 0; feet = [0, 0, 0, 0]; idle = 9; mx = my = 0;
      yaw = Math.atan2(h.x - camera.position.x, h.z - camera.position.z); if (Math.hypot(h.x - camera.position.x, h.z - camera.position.z) < 1) yaw = h.heading; if (under) { Object.assign(h, { vx: Math.sin(h.heading) * under.v, vz: Math.cos(h.heading) * under.v, speed: under.v, held: true }); mount = 0.4; locked = false; } swept = !!under; pitch = -0.14; fresh = false; Object.assign(at, { x: h.x, y: h.y, z: h.z, far: Math.min(6, camera.position.distanceTo(new THREE.Vector3(h.x, h.y + 1.8, h.z))) });
      rider.up(c.a); noise.snort(); write(); tally().rides++; save();
      return true;
    },
    // Down beside it, on foot; or (away) taken somewhere else: back on the bike, and the horse goes home.
    stop(away = false) {
      if (!h) return; up = null; beast.now = null; const [x, z] = besideHorse(h, world), was = h; noise.slide(null, 0); rider.off(); world.feetAt(was.y); setFov(58); h = null;
      last = null; livestock.leave(beast, was, away); activities.fromHorse(left, away ? null : { x, z, y: was.y, yaw: Math.atan2(was.x - x, was.z - z), cam: yaw }); beast = null; if (!away) save();
    },
    pal: c => livestock.isPal(c), feed(c) { livestock.befriend(c); noise.crunch(); rumble(0.1, 0.3, 90); setTimeout(() => noise.snort(), 900); },
    // ---- On a lift (lifts.js, as on skis) ---- Finn, 2026-12-26: "the horse sits on the chairlift with you. I think that would be hilarious." You are activities.js's figure there; on a T-bar or a bike lift you
    // stay in the saddle and the horse is pulled along, sliding.
    lift: {
      boards(kind) { up = { drawn: false, slides: kind === 'tbar' || kind === 'cable', seen: performance.now() }; },
      stand(b) { if (!h || !up) return; const v = Math.hypot(b.vx, b.vz); Object.assign(h, { x: b.x, y: b.y, z: b.z, heading: b.heading, vx: b.vx, vy: 0, vz: b.vz, speed: v, sit: 0, lean: 0, pitch: Math.atan((world.height(b.x + Math.sin(b.heading), b.z + Math.cos(b.heading)) - world.height(b.x - Math.sin(b.heading), b.z - Math.cos(b.heading))) / 2), gait: up.slides ? 'stand' : v > 0.3 ? 'walk' : 'stand' }); lifted(true); },
      seated() {},
      // Its rump at (x, y, z), sat (sit 0 stood there to 1 sat).
      sits(x, y, z, heading, sit) { if (!h || !up) return; Object.assign(h, { x, y, z, heading, vx: 0, vy: 0, vz: 0, speed: 0, sit, lean: 0, pitch: 0, gait: 'stand' }); lifted(false); },
      leaves() { if (!h || !up) return; up = null; const top = h.top; world.feetAt(null); Object.assign(h, newHorse(bike.x, bike.z, bike.heading, world), { top }); hand = null; fresh = true; locked = true; yaw = h.heading; write(); },
      holds(o) { if (up) hand = o; }, name: () => beast?.name,
    },
    canStop: () => h && h.grounded && !h.water && h.speed < 3.2 && !(h.rear > 0.1),
    put(x, z, heading) { if (!h) return; world.feetAt(null); Object.assign(h, newHorse(x, z, heading, world), { top: h.top }); fresh = true; yaw = heading; write(); },

    // One frame. input: { x (right), z (on), along (true: of the horse's own way, not the camera's: your eyes are on something you aim at), run, jump, drift, move, stomp (held), hand (activities.js rideSmoke), lookX, lookY (a stick or keys, -1 to 1) }. Returns { tricks }.
    frame(dt, input) {
      const tricks = [], t = tally(), free = !locked && mount >= 1; hand = input.hand ?? null;
      if (locked && !input.jump && !input.run && !input.drift && !input.move && !input.stomp) locked = false;
      if (mount < 1) mount = Math.min(1, mount + dt / MOUNT);
      const lx = input.lookX * 2.7, ly = input.lookY * 1.7; yaw = wrap(yaw - lx * dt - mx * 0.0024); pitch = clamp(pitch + ly * dt - my * 0.0018, -1.05, 0.7); idle = lx || ly || mx || my ? 0 : idle + dt; mx = my = 0;
      const way = input.along ? h.heading : yaw, s = Math.sin(way), c = Math.cos(way); let m = Math.min(1, Math.hypot(input.x, input.z)), wx = s * input.z - c * input.x, wz = c * input.z + s * input.x; const l0 = Math.hypot(wx, wz) || 1, still = mount < 1, drifts = free && (input.along ? driftAiming(h, input.drift, input.x) : !!input.drift); let no = false;
      const rein = input.along && !drifts && !h.drift ? reins(h, held, input.x, input.z, dt) : (held.m = input.along ? held.m : 0, null); if (rein) { m = rein.m; world.feetAt(h.y); rein.a = mindful(h, rein.a, world, held, dt); wx = Math.sin(rein.a); wz = Math.cos(rein.a); } const l = rein ? 1 : l0;
      if (B.shy && h.grounded && !h.rail) {                  // one that won't step in a puddle (year/finn.js): over it at a run, and not a step nearer at a walk
        const v = Math.hypot(h.vx, h.vz), ahead = r => { const u = v > 0.6 ? [h.vx / v, h.vz / v] : [wx / l, wz / l]; return B.shy(h.x + u[0] * r, h.z + u[1] * r); };
        if (v > 4.5) { if (ahead(0.9 + v * 0.16) && !B.shy(h.x, h.z)) input = { ...input, jump: !h.held }; } else if (m > 0.1 && !B.shy(h.x, h.z) && B.shy(h.x + wx / l * 1.5, h.z + wz / l * 1.5)) { input = { ...input, x: 0, z: 0 }; no = true; if ((balk -= dt) < 0) { balk = 2.4; noise.snort(); } }
      }
      h.able = able();
      const before = h.stride, x0 = h.x, z0 = h.z, ev = stepHorse(h, { dx: still && swept ? Math.sin(h.heading) : wx / l, dz: still && swept ? Math.cos(h.heading) : wz / l, m: still && swept ? 1 : still || no ? 0 : m, run: still && swept || !!input.run && !locked, jump: !!input.jump && !locked && !still, drift: drifts, move: free && !!input.move, stomp: free && !!input.stomp }, dt, world), on = under();
      if (h.speed > 1 && idle > 1 && !document.pointerLockElement && !h.wall) yaw = wrap(yaw + drift(yaw, Math.atan2(h.vx, h.vz), h.speed) * Math.min(1, idle - 1) * dt * 1.5);
      const gone = Math.hypot(h.x - x0, h.z - z0); t.far += gone; if (h.water) t.swum = (t.swum || 0) + gone; if (h.skim && h.grounded) t.skim = (t.skim || 0) + gone;
      for (const e of ev) {
        if (e.kind === 'jump') { noise.jump(); rumble(0.25, 0.4, 70); dust.puff(h, 4, 0.7); }
        if (e.kind === 'hop') noise.jump();
        if (e.kind === 'flip') { noise.flip(); if (e.cloud) { noise.jump(); dust.ring(h); if (burns()) livestock.flare(h, 16, 4); } rumble(0.1, 0.6, 90); t.flips++; }
        if (e.kind === 'glide') { noise.flip(); rumble(0.1, 0.3, 160); }
        if (e.kind === 'spin') { noise.flip(); rumble(0.1, 0.5, 80); t.spins = (t.spins || 0) + 1; }
        if (e.kind === 'dive') { noise.flip(); rumble(0.1, 0.8, 120); }
        if (e.kind === 'stomp') { noise.stomp(); rumble(1, 0.8, 260); dust.ring(h); if (burns()) { noise.flare(); livestock.flare(h, 30, 7); } rose = 0.75; t.stomps = (t.stomps || 0) + 1; }
        if (e.kind === 'rear') { if (e.going < 1.5) noise.neigh(); else noise.snort(); rumble(0.2, 0.3, 90); }
        if (e.kind === 'reared') { noise.hoof(on, 1.2); rumble(0.5, 0.3, 90); if (e.far > 12) tricks.push([1, 'Horse manual!']); }
        if (e.kind === 'drift') rumble(0.3, 0.4, 90);
        if (e.kind === 'tier') { noise.ready(e.n); rumble(0.2 + 0.2 * e.n, 0.5, 80); dust.puff(h, 6, 1.2); }
        if (e.kind === 'boost') { noise.snort(); noise.jump(); if (burns()) { noise.flare(); livestock.flare(h, 14, 3); } rumble(0.5, 0.7, 160); dust.puff(h, 8 + 4 * e.n, 1.1); }
        if (e.kind === 'drifted' && e.n) { t.drift = (t.drift || 0) + e.far; tricks.push([1, 'Horse drift!']); }
        if (e.kind === 'wall') { noise.hoof('board', 1.2); rumble(0.4, 0.5, 90); }
        if (e.kind === 'kick') { noise.hoof('board', 1.4); noise.jump(); rumble(0.5, 0.5, 90); }
        if (e.kind === 'rail') { noise.hoof(e.of === 'log' ? 'board' : 'rock', 1.3); rumble(0.5, 0.6, 110); }
        if (e.kind === 'splash') { noise.hoof('water', 1 + e.hard); rumble(0.3, 0.3, 90); }
        if (e.kind === 'bump') { noise.hoof('board', 0.7 * e.hard); rumble(0.5 * e.hard, 0.3, 90); }
        if (e.kind === 'land' && h.able?.run && e.hard > 0.3) stomp?.land(() => { if (h) h.boost = Math.max(h.boost || 0, 0.8 + e.hard); });      // hit the ground running (tumble.js)
        if (e.kind === 'land') { noise.land(on, e.hard); rumble(0.25 + 0.75 * e.hard, 0.3 + 0.4 * e.hard, 120); dust.puff(h, 4 + 10 * e.hard, 0.8 + e.hard); rose = Math.max(rose, 0.3 * e.hard);
          if (e.flips && e.spins) t.both = (t.both || 0) + 1; if (e.floated > 6) { t.glide = Math.max(t.glide || 0, e.floated); tricks.push([1, 'Horse glide!']); }
          if (e.flips) tricks.push([1, h.flipWay[1] ? 'Horse barrel roll!' : h.flipWay[0] < 0 ? 'Horse backflip!' : 'Horse front flip!']); if (e.spins) tricks.push([1, e.spins > 1 ? `Horse ${e.spins * 360}!` : 'Horse 360!']); if (e.slid > 3) { t.rails = (t.rails || 0) + e.slid; tricks.push([1, 'Horse grind!']); } if (e.ran > 6) { t.wall += e.ran; tricks.push([1, 'Wall run!']); } }
      }
      // A hoofbeat for each foot that came down in this frame, and dust at a gallop.
      if (h.grounded || h.wall) for (const [foot, k] of beats(h.gait, before, h.stride)) { noise.hoof(h.wall ? 'board' : on, k); if (h.speed > 6 && foot < 2) dust.puff(h, h.skim ? 4 : 1, h.skim ? 1.3 : 0.55); if (h.speed > 8) rumble(0.1, 0.16, 40); }
      const skids = h.drift && Math.abs(h.slip) > 0.15; if (skids) { dust.puff(h, Math.random() < 0.55 * h.speed / 12 * dt * 60 ? 1 : 0, 0.8 + 0.3 * h.tier); rumble(0.1 + 0.1 * h.tier, 0.22, 40); }
      noise.slide(h.rail ? h.rail.g.kind : skids ? 'dirt' : null, h.speed); if (h.rail) rumble(0.12, 0.3, 40);
      if (burns()) noise.fire(clamp(h.speed / 18, 0, 1));
      quiet = h.speed < 0.4 ? quiet + dt : 0; if (quiet > 9 + 7 * Math.sin(h.x)) { quiet = 0; noise.snort(); }
      if (bike.x !== h.x || bike.z !== h.z || bike.y !== h.y) write();
      return { tricks };
    },
    // For the friends you ride with, as numbers (livestock.js), or null.
    sent: () => h && last && livestock.pack(beast, h, last),
    draw(dt, firstPerson) {
      rider.group.visible = true; const w = h.wall, s = last = { gait: w ? 'gallop' : h.rail ? 'stand' : h.gait, stride: h.stride, speed: h.speed, air: !h.grounded && !w && !h.rail, rail: !!h.rail, rise: h.vy, tuck: h.flipT > 0.05, stomp: h.stomp, skid: h.slip, rear: h.rear, hand, mount, nod: 0 };
      poseHorse(beast.a, s, dt); placeHorse(beast.a, h, dt); beast.a.root.visible = true; rider.pose(s, dt, { firstPerson }); rider.group.visible = true;
      dust.frame(dt, h.skim || !h.grounded);
    },
    // From behind and over it, wherever you look; or from your own eyes.
    view(dt, firstPerson) {
      rose *= Math.exp(-7 * dt); const v = h.speed, run = clamp((v - PACE.trot) / 8, 0, 1), quick = clamp((v - 12) / 10, 0, 1), fx = Math.sin(yaw), fz = Math.cos(yaw);
      if (firstPerson) {
        rider.eyes.userData.eye.getWorldPosition(camera.position); camera.position.y -= 0.5 * rose; const p = clamp(pitch + 0.04, -1, 0.8);
        camera.lookAt(camera.position.x + fx * Math.cos(p), camera.position.y + Math.sin(p), camera.position.z + fz * Math.cos(p)); setFov(72 + 8 * run + 6 * quick, dt * 4); return;
      }
      if (fresh || Math.hypot(at.x - h.x, at.z - h.z) > 6) { Object.assign(at, { x: h.x, y: h.y, z: h.z, far: 6 }); fresh = false; }
      const k = 1 - Math.exp(-14 * dt), up = h.grounded || h.wall || h.rail || Math.abs(h.y - at.y) > 1.6 ? 9 : 3.5; at.x += (h.x - at.x) * k; at.z += (h.z - at.z) * k; at.y += (h.y - at.y) * (1 - Math.exp(-up * dt));
      const from = { x: at.x, y: at.y + 2.1, z: at.z }, spot = behind(from, yaw, pitch - 0.1, 5.6 + 1.6 * run + 0.9 * quick, free); at.far += (spot.far - at.far) * (1 - Math.exp(-(spot.far < at.far ? 26 : 3) * dt)); const far = Math.min(at.far, spot.far + 0.25), r = spot.far > 0.01 ? far / spot.far : 1, g = pitch - 0.1;
      camera.position.set(from.x + (spot.x - from.x) * r, from.y + (spot.y - from.y) * r - rose, from.z + (spot.z - from.z) * r); camera.lookAt(camera.position.x + fx * Math.cos(g), camera.position.y + Math.sin(g), camera.position.z + fz * Math.cos(g)); setFov(58 + 9 * run + 8 * quick, dt * 3);
    },

    // ---- The places (every frame, however you go about) ---- p: { x, y, z }, where you are.
    world(dt, now, p, quietly) {
      places.frame(dt, now, p);
      for (const c of COURSES) {
        const d = Math.hypot(c.x - p.x, c.z - p.z); if (d > 200) continue;
        if (c.lift && state.horse?.hoists[c.id]) {
          const on = onLift(c, p.x, p.z, p.y), v = stepLift(c, on, dt, !on); if (on && h) { if (h.grounded) h.y = c.lift.y; } else if (on && v && Math.abs(p.y - c.lift.y) < 0.5) activities.lifted?.(c.lift.y);
          if (Math.abs(v) > 0.4 && d < 60 && (told -= dt) <= 0) { told = 0.45; noise.creak(0.6); }
        } else if (c.lift && !quietly && onLift(c, p.x, p.z, p.y)) { if (noLift !== c) { noLift = c; toast('The hoist won’t move. Its lever is up on top, and nobody but a horse could get there.', 5); } } else if (noLift === c && d > 40) noLift = null;
        if (!state.horse?.shoes[c.id] && Math.hypot(c.top[0] - p.x, c.top[2] - p.z) < 2.3 && Math.abs(c.top[1] - p.y) < 2) {
          tally().shoes[c.id] = 1; const n = Object.keys(state.horse.shoes).length; if (c.K.bell) B.ring(c); earn(SHOE_PAY, `The golden horseshoe on top of ${c.name.replace(/^The /, 'the ')}, ${n} of ${ALL_SHOES}!`); found(c); save();
        }
      }
    },
    ring(c) { places.ring(c); noise.bell(); },
    // What is within reach up there: { label, go } or null.
    reach(x, y, z) {
      const c = COURSES.find(c => Math.abs(c.x - x) < 60 && Math.abs(c.z - z) < 60 && (c.lever && Math.hypot(c.lever[0] - x, c.lever[1] - z) < 4 && Math.abs(c.top[1] - y) < 1 && !state.horse?.hoists[c.id] || c.K.bell && courseAt(x, y, z, 3.4) === c)); if (!c) return null;
      if (c.lever) return { name: c.name, label: 'throw the lever', say: 'throws the lever', go: () => { tally().hoists[c.id] = 1; noise.lever(); rumble(0.7, 0.5, 200); toast('The hoist is running! From now on it takes you and your bike up. The ramp is the way down.', 6); save(); } };
      return { name: c.name, label: 'ring the bell', say: 'rings the bell', go: () => B.ring(c) };
    },
  };
  const free = (x, y, z) => { world.feetAt(y); return y > world.height(x, z) + 0.3 && !world.blocked(x, z, Infinity, y, 0.25) && !world.inTowerSolid(x, y, z); };
  return B;
}

// Bits of dust from under the hooves.
function createDust(scene) {
  const N = 60, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 0), new THREE.MeshLambertMaterial({ color: 0xcdbb98, transparent: true, opacity: 0.4, depthWrite: false }), N), list = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  m.frustumCulled = false; m.count = 0; m.visible = false; scene.add(m);
  return {
    puff(h, n, big) { if (h.water) return; for (let i = 0; i < n && list.length < N; i++) { const a = Math.random() * 6.28, r = 0.6 * Math.random(); list.push({ x: h.x + Math.cos(a) * r - Math.sin(h.heading) * 0.5, y: h.y + 0.1, z: h.z + Math.sin(a) * r - Math.cos(h.heading) * 0.5, vx: Math.cos(a) * big, vy: 0.5 + 0.7 * Math.random() * big, vz: Math.sin(a) * big, t: 0, T: 0.45 + 0.4 * Math.random(), big }); } },
    ring(h) { if (!h.water) for (let i = 0; i < 26 && list.length < N; i++) { const a = i / 26 * 6.283; list.push({ x: h.x + Math.cos(a) * 0.9, y: h.y + 0.12, z: h.z + Math.sin(a) * 0.9, vx: Math.cos(a) * 6.5, vy: 0.9, vz: Math.sin(a) * 6.5, t: 0, T: 0.55, big: 1.5 }); } },
    frame(dt, wet) {
      m.material.color.setHex(wet ? 0xeaf6fb : 0xcdbb98); let n = 0; for (let i = list.length - 1; i >= 0; i--) { const o = list[i]; o.t += dt; if (o.t > o.T) { list.splice(i, 1); continue; } o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.vy -= 1.2 * dt; const u = o.t / o.T; M.compose(p.set(o.x, o.y, o.z), q, s.setScalar(o.big * (0.5 + 1.6 * u) * (1 - u * u))); m.setMatrixAt(n++, M); }
      m.count = n; m.visible = n > 0; if (n) m.instanceMatrix.needsUpdate = true;
    },
  };
}
