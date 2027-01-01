// Riding, one frame of it, for every bike a player rides: Explore's (main.js), and the ones in all the stories (second/outdoors.js, and the flat little
// worlds of second/toy.js and second/little.js). Finn, 2026-12-26: "bike changes in main game should be consistent throughout the other stories". So whatever
// is changed about how riding feels is changed here, in physics.js or in ridehands.js, and is then the same everywhere; check.mjs fails if a story
// steps a bike by itself. What only Explore does with a ride (caps, wear, breakdowns, the thrown rider) stays in main.js.
//   step(i, dt)    the hands' and legs' input i (ridehands.js) through the physics, the tyres, and what is knocked into: heard, felt, seen
//   heard(i, dt)   after the bike is drawn: its sounds, the shifts (seen on the dial too, geardial.js), a landing. Returns the landing, if there was one: { hard, air }
//   chase(dt)      the camera behind it, or from the rider's eyes, and the rumble of the ground
// No rendering and no page: what it needs is handed in. settings(), feel() and rumble(pad, strong, weak, ms) are asked each time.
import { stepBike, createBike } from './physics.js';
import { fault } from './faults.js';
import { tow } from './towing.js';
import { stepTyres } from './tyrespring.js';
import { strengthOf, withLegs } from './strength.js';
import { windAt, exposure } from './wind.js';
import { story } from './switches.js';
import { createRoom, keepOver, isLand } from './viewroom.js';

// How hard the chase camera swings back behind the bike (the Camera follow setting; Finn, 2026-12-20: "right now it's like a
// little strong. Maybe it should modulate with how fast you're going"): a rate per second at speed, and how much of it is left
// at a standstill (it grows to the whole rate by 8 m/s, about 29 km/h). Firm is the old pull, the same at every speed.
const FOLLOW = { loose: [1.6, 0.35], soft: [2.4, 0.4], firm: [3.5, 1] };
export const FP = { pitch: -0.5, fov: 90 };   // the first-person gaze below level (rad) and the view's height (degrees)
const KEEP = 0.12;                            // s a hop asked for in the air is kept
const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

// A gear you shifted yourself, felt in the controller (Finn, 2026-12-28: "a little controller haptic feedback when you shift could be nice. just a little"):
// strong, weak, ms. A click for a shifter with clicks, softer for a friction lever as each cog goes by, a little deeper for the front. The automatic is silent.
// Guesses, not felt by Finn. Under 0.3 an iPad or iPhone leaves it out (ridehands.js).
const SHIFT_FELT = { click: [0, 0.38, 35], friction: [0, 0.3, 28], front: [0.14, 0.38, 45] };

// A bike whose numbers stopped being numbers stays so: every ride after it stands still or breaks, and so does the sound, until the page is loaded again. So it is mended where it was last all right,
// standing, and what happened is kept (faults.js). `from`: where that was.
const CORE = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'heading', 'lean', 'pitch', 'steer', 'ratio', 'reserve'];
export const broken = b => !CORE.every(k => Number.isFinite(b[k]));
export function mend(b, from, world) {
  const was = CORE.filter(k => !Number.isFinite(b[k])), fresh = createBike(from.x, from.z, from.heading, world, b.tune);
  const fix = (o, as) => { for (const k in o) { const v = o[k]; if (Number.isNaN(v)) o[k] = as?.[k] ?? 0; else if (v && typeof v === 'object' && k !== 'tune' && !v.isObject3D) fix(v, as?.[k]); } };
  fix(b, fresh); for (const k of was) b[k] = fresh[k];
  Object.assign(b, { x: from.x, z: from.z, heading: from.heading, y: world.height(from.x, from.z), vx: 0, vy: 0, vz: 0, grounded: true, grind: null });
  return was;
}

export function createRiding({ bike, camera, world, sound, settings, feel, rumble, dial = null }) {
  let clock = 0, hopKept = -1, shifts = 0, missed = 0, landed = 0, wasDown = true, waits = [0, 0], off = false, boards = 0;
  let shelterAt = [Infinity, 0], shelterGoal = 1;
  let swing = 0, tilt = 0, slope = 0, rush = 0, slideBuzz = 0, edgeBuzz = 0;
  const room = isLand(world) ? createRoom(camera) : null;    // it keeps out of walls and from under decks (viewroom.js); a small set of a story's own has land of its own, and the plain camera
  const good = { x: bike.x, z: bike.z, heading: bike.heading };   // where it was last all right
  const R = {
    yaw: 0,                                   // the way the chase camera looks
    kick: 0,                                  // a knock to the view, dying away
    air: 0,                                   // s off the ground
    shelter: 1,                               // how much of the open-ground wind reaches the bike (wind.js exposure)
    frontEdge: 0,                             // the front tyre at its limit, 0 to 1
    // Every held thing let go of: a controller gone, or the bike put somewhere else.
    letGo() { hopKept = -1; },
    placed() { hopKept = -1; R.air = 0; wasDown = true; swing = tilt = R.kick = 0; },

    // The wind on the bike. How exposed it is changes only as it moves, so that is looked up every 2 m or so.
    blow(dt, wind) {
      if (!(Math.hypot(bike.x - shelterAt[0], bike.z - shelterAt[1]) < 2)) { shelterAt = [bike.x, bike.z]; shelterGoal = exposure(world, bike.x, bike.z); }
      R.shelter += (shelterGoal - R.shelter) * Math.min(1, dt * 1.5);
      bike.wind = windAt(wind, bike.x, bike.z, R.shelter);
    },

    // drive: something else that moves the bike this frame, in place of the physics (the rail bike). Returns how it was before.
    step(i, dt, { pad = null, drive = null } = {}) {
      clock += dt;
      if (broken(bike)) fault('bike', `mended before a ride: ${mend(bike, Number.isFinite(bike.x + bike.z + bike.heading) ? { x: bike.x, z: bike.z, heading: bike.heading } : good, world)}`);      // (set down somewhere: there)
      bike.feel = feel();                                 // how it corners, tuned on the feel card
      bike.strength = strengthOf(settings());             // the Rider strength settings: your own legs, nobody else's
      if (bike.legs) bike.strength = withLegs(bike.strength, bike.legs);   // and what the bike's small tree has earned them (bikemagic.js)
      bike.shut = story.shutMoves?.() ?? null;            // the manual, the barspin, the tailwhip, spins and flips, till Story mode has given you them (year/pace.js)
      // A hop asked for in the last 0.12 s of a flight is kept and goes as the wheels touch down (it used to be lost, so
      // hopping again off a landing took a press timed to the frame).
      if (i.hop && !bike.grounded) hopKept = clock;
      else if (hopKept >= 0) {
        if (clock - hopKept > KEEP) hopKept = -1;
        else if (bike.grounded) { i.hop = 1; hopKept = -1; }
      }
      const was = { grounded: bike.grounded, grind: !!bike.grind, speed: Math.hypot(bike.vx, bike.vz), v: [bike.vx, bike.vy, bike.vz], looped: bike.looped };
      wasDown = bike.grounded;
      if (drive) drive(); else stepBike(bike, i, dt, world);
      tow(bike, world, dt);                                // a trailer, dragged along behind
      stepTyres(bike, dt, world);                         // the bike as drawn, bouncing on its tyres (tyrespring.js)
      if (broken(bike)) fault('bike', `mended as it rode: ${mend(bike, good, world)}`); else { good.x = bike.x; good.z = bike.z; good.heading = bike.heading; }
      if (bike.bonk) { sound.bonk(); rumble(pad, 0.6, 0.5, 110); hopKept = -1; bike.bonk = 0; }   // pushed off a trunk
      if (bike.hopping) hopKept = -1;                     // a hop just off a lip went: it isn't kept for the landing too
      if (!bike.pedalling) i.pedal = 0;                   // a locked rear wheel stops the legs: the animation and sound follow
      // What is knocked into on the way: heard, felt in the hands, and in the view.
      if (was.speed - Math.hypot(bike.vx, bike.vz) > 2.5 && !bike.impact) { sound.bonk(); rumble(pad, 0.8, 0.4, 140); }   // rode into something
      else if (bike.clip > 0.5) { sound.rock(Math.min(0.3, bike.clip * 0.05), 0.5); rumble(pad, Math.min(0.6, bike.clip * 0.12), 0.3, 90); }   // a shoulder off a tree: a thump, and on
      bike.clip = 0;
      if (bike.grind && !was.grind) {                     // down onto a rail, a log, a ledge or a wall (grind.js)
        sound.grindOn(bike.grind.g.kind); rumble(pad, 0.5, 0.6, 90); R.kick = Math.max(R.kick, 0.05);
      }
      if (bike.rockHit) {                                 // a rock or root under the wheels: a knock through the bars
        const give = bike.tune.give;                      // a fat soft tyre takes the edge off: a dull thump, not a crack
        R.kick = Math.max(R.kick, bike.rockHit * (0.18 - 0.11 * give));
        sound.rock(bike.rockHit, give);
        rumble(pad, Math.min(1, bike.rockHit * 3), Math.min(1, bike.rockHit * (5 - 3.5 * give)), 70 + 60 * give);
        bike.rockHit = 0;
      }
      if (bike.pedalStrike > 0.38) { sound.pedalStrike(); rumble(pad, 0.5, 0.3, 80); }   // a pedal clipped the ground in a corner
      bike.pull = [Math.max(i.rear || 0, i.brake || 0), Math.max(i.front || 0, i.brake || 0)];   // the hands on the levers (looks only)
      return was;
    },
    turning: i => i.pedal > 0.1 || bike.cranksTurning,    // the cranks go round: a fixed gear's do coasting too

    // rails: on the rail bike's cart the tyres are off the ground.
    heard(i, dt, { pad = null, rails = false } = {}) {
      sound.update(rails ? Object.create(bike, { grounded: { value: false } }) : bike, i, bike.tune, dt);
      // waits: a lever moved while stopped is felt and heard then (the derailleur leans on a chain that stands still), and the chain goes over at the first turn of the pedals.
      const waited = waits[0] || waits[1], tick = front => bike.auto || rumble(pad, ...(front ? SHIFT_FELT.front : bike.tune.byFeel ? SHIFT_FELT.friction : SHIFT_FELT.click), true);
      if (bike.shifts !== shifts) {
        shifts = bike.shifts;
        if (waited) sound.shiftAfter(...waits);
        else { tick(bike.shiftedFront); sound.shift(bike.shiftedFront, 1 - (bike.tune.shiftTime - 0.06) / 0.5, !bike.auto, bike.shiftedUp); }
      }
      if (bike.missed !== missed) {
        missed = bike.missed;
        const { rear, front } = bike.queued;
        if (front !== waits[1]) { tick(true); sound.shiftWait(true, front > waits[1]); }
        else if (rear !== waits[0]) { tick(false); sound.shiftWait(false, rear > waits[0]); }
        else sound.deadClick();
      }
      if (bike.shiftsDone !== landed) { landed = bike.shiftsDone; sound.shiftLand(bike.shiftedFront, bike.shiftedUp); }   // the chain lands when the cranks have brought it round
      waits = [bike.queued.rear, bike.queued.front];
      if (!!bike.dropped !== off) { off = !!bike.dropped; sound.chainOff(!off); }
      if (bike.skid || bike.scuff || !wasDown || clock > boards) { boards = clock + 0.1; sound.onWood(!!(world.bridgeBy?.(bike.x, bike.z) || world.onSkinny?.(bike.x, bike.z))); }   // boards sound like boards, ridden, slid on or landed on
      dial?.(bike, dt);
      let down = null;
      if (bike.grounded && !wasDown && R.air > 0.15) {    // a real landing, not a wheel skipping over a lump
        const hard = Math.min(1, bike.impact / 7), give = bike.tune.give;
        down = { hard, air: R.air };
        sound.land(hard);
        rumble(pad, hard, hard * (0.7 - 0.4 * give), 120 + 60 * give);
        R.kick = hard * (0.22 - 0.08 * give);
        if (bike.rimStrike) sound.rimStrike();            // the tyre bottomed out
      }
      R.air = bike.grounded || bike.grind ? 0 : R.air + dt;   // sliding along a rail is not air
      return down;
    },

    // pad: for the rumble; lookX, lookY: the stick that looks round. eyes: the bike as drawn, to see it from its rider's eyes instead. fresh: straight behind it, from
    // wherever the camera was; from: starting from this yaw.
    chase(dt, { pad = null, lookX = 0, lookY = 0, eyes = null, fresh = false, from = null, clear = 1 } = {}) {   // clear: how far the camera keeps over its own ground (more on a skateboard, to see down into a bowl)
      const fp = !!eyes;
      // Chase camera. It follows where the bike is going rather than where it points, looks a little
      // into each corner, climbs and looks down the hill on descents, and never goes underground.
      // The right stick swings and tilts it; it settles back behind the bike when let go.
      const going = Math.hypot(bike.vx, bike.vz);
      const travel = going > 2 ? Math.atan2(bike.vx, bike.vz) : bike.heading;
      swing += (lookX * 2.6 - swing) * Math.min(1, dt * 6);
      tilt += (lookY - tilt) * Math.min(1, dt * 6);
      if (from != null) { R.yaw = from; fresh = false; }          // just back on: the chase camera starts where the one on foot was, and swings round behind
      let turn = travel + bike.steer * (bike.endo && going > 2 ? 0.7 : -0.5) - swing - R.yaw;   // (round a corner on the front wheel the bars point back out of it: look where the bike does)
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));          // the short way round
      const [pull, still] = FOLLOW[settings().follow] ?? FOLLOW.soft, rate = Math.max(bike.endo ? 2 : 0, fp ? 7 * (1 - smooth(1, 3, going)) : 0, pull * (still + (1 - still) * Math.min(1, going / 8)));   // (a pivot is quicker than it would follow at a stop: more than half a turn behind, it would go back the other way. From the rider's eyes, at a stop, the head turns with the bike: it used to lag up to 70 degrees behind, looking at your own shoulder)
      R.yaw = fresh ? bike.heading : R.yaw + turn * (1 - Math.exp(-rate * dt));
      // The view goes by the slope of the hill, not each lump in it: the bike tips over every one, and a gaze that copied it nodded all the
      // way down a rough descent (Finn, 2026-12-22: "a little too much camera shake going down bumpy terrain"). Eased over about a sixth of a second.
      slope = fresh ? bike.pitch : slope + (bike.pitch - slope) * (1 - Math.exp(-6 * dt));
      // Speed, as seen (Finn, 2026-12-25: "still feels a little slow"): from about 9 mph up to 29 the camera comes down and in behind the bike while the
      // view opens out, so the ground goes by faster. No shake in it. The Speed camera setting turns it off.
      const F = feel(), fast = settings().speedCam === false ? 0 : smooth(4 / F.soon, 13 / F.soon, going);
      rush = fresh ? fast : rush + (fast - rush) * (1 - Math.exp(-2.5 * dt));
      const down = Math.max(0, -slope), back = 5.6 + going * 0.03 - 1.5 * F.near * rush, cx = Math.sin(R.yaw), cz = Math.cos(R.yaw);
      const ground = bike.y - (bike.perch || 0);   // the camera keeps level over rocks and logs, so the bike is seen to bounce
      if (fp) {
        // First person (a setting): from the rider's eyes, which ride on the body as it moves on the bike. The
        // gaze is the chase camera's (where the bike is going, a little into the corner, the right stick looks
        // round), tipped with the slope, a little down the trail, and rolled with part of the lean.
        eyes.userData.looks = Math.atan2(Math.sin(R.yaw - bike.heading), Math.cos(R.yaw - bike.heading));   // where your arms come from goes by it (bikeMesh.js underEyes)
        eyes.updateMatrixWorld(true);
        eyes.userData.eye.getWorldPosition(camera.position);
        // The right stick back looks well up into the sky (to about 45 degrees; it used to stop near level), forward looks down.
        const pitch = Math.max(-0.5, Math.min(0.9, slope * 0.8 + FP.pitch + tilt * (tilt > 0 ? 1.3 : 0.6))), d = Math.cos(pitch);
        camera.lookAt(camera.position.x + cx * d, camera.position.y + Math.sin(pitch), camera.position.z + cz * d);
        camera.rotateZ(-bike.lean * 0.35 * Math.min(1, going / 4));
        if (bike.flipOver) camera.rotateX(bike.flipOver);        // over with the bike in a flip
      } else {
        const to = { x: bike.x - cx * back, y: ground + 2.8 - 0.75 * F.near * rush + down * 5 - tilt * 2, z: bike.z - cz * back };
        const head = { x: bike.x, y: ground + 1.5, z: bike.z };
        room?.begin(head);
        camera.position.lerp(to, fresh ? 1 : 1 - Math.exp(-5 * dt));
        if (room) keepOver(camera.position, head, clear, fresh ? 1 : dt, world.height); else camera.position.y = Math.max(camera.position.y, world.height(camera.position.x, camera.position.z) + clear);
        room?.end(dt, head, 0.5, fresh);
      }
      camera.position.y -= fp ? R.kick : R.kick * 60 * dt;   // a landing knocks the camera down for a moment (the chase camera's adds up frame by frame: the same drop at any frame rate)
      const lean = fp ? 0 : rush * bike.lean * 0.12;      // and tips a few degrees into a fast turn (below, once it is aimed)
      // Chatter: rough ground shakes the view a little (less standing, or on soft fat tyres), and the pad buzzes.
      const shake = Math.min(1, bike.chatter / 8) * Math.min(1, going / 6);
      if (shake > 0.05) {
        camera.position.y += (Math.random() - 0.5) * 0.03 * shake;
        camera.position.x += (Math.random() - 0.5) * 0.015 * shake;
        if (Math.random() < dt * 6) rumble(pad, 0, 0.25 * shake, 60);
      }
      // A tyre letting go is felt: a light buzz while the back wheel is locked and sliding, and a rumble that builds as the
      // bike slides sideways toward a washout (b.slide runs up to 0.45 s), so the hands know before the eyes do.
      const sliding = bike.grounded && !bike.walking ? Math.min(1, (bike.slide || 0) / 0.45) : 0, loose = Math.max(sliding, bike.grounded && (bike.skid || bike.scuff) ? 0.3 : 0, bike.grind ? 0.25 : 0);
      // The front tyre at its limit (Finn picked it, 2026-12-21): the front brake asking for all the grip there is, or the back
      // wheel coming up. The front lever pulses: through the adaptive trigger with Brake lever feel on (main.js
      // levers), and on pads whose triggers have motors of their own (Xbox, in Chrome and Edge) as a trigger rumble.
      R.frontEdge = bike.grounded && !bike.walking && Math.hypot(bike.vx, bike.vz) > 1.5 ? Math.max(bike.frontEdge || 0, bike.nose > 0.05 ? 1 : 0) : 0;
      if (R.frontEdge > 0.6 && (edgeBuzz -= dt) <= 0 && settings().rumble !== false) {
        edgeBuzz = 0.09;
        const act = pad?.vibrationActuator, m = 0.3 + 0.5 * R.frontEdge;
        if (act?.effects?.includes('trigger-rumble')) try {
          act.playEffect('trigger-rumble', { duration: 60, strongMagnitude: 0, weakMagnitude: 0, leftTrigger: settings().swapBrakes ? 0 : m, rightTrigger: settings().swapBrakes ? m : 0 })?.catch?.(() => {});
        } catch {}
      }
      if (loose > 0.05 && (slideBuzz -= dt) <= 0) { slideBuzz = 0.07; rumble(pad, sliding * 0.7, 0.15 + loose * 0.35, 90); }
      R.kick *= Math.exp(-9 * dt);
      // The right stick back drops the camera and tips the gaze up into the sky, to about 27 degrees (it used to stay level, so the
      // moon, 24 degrees up, sat at the view's top edge behind roofs and clouds; Finn, 2026-12-20).
      if (!fp) camera.lookAt(bike.x + cx * (2 + down * 6), ground + 1.1 - down * 2.5 + Math.max(0, tilt) * 4, bike.z + cz * (2 + down * 6));
      if (lean) camera.rotateZ(-lean);
      camera.fov += ((fp ? FP.fov : 58) + 6 * Math.min(1, going / 13) + (fp ? 6 : 12) * F.wide * rush + (settings().speedCam === false ? 0 : 8 * F.wide * smooth(13, 24, going)) - camera.fov) * Math.min(1, dt * 3);   // the view widens a little with speed (wider from the eyes), and goes on doing so up to 54 mph, or 45 looks like 30
      camera.updateProjectionMatrix();
    },
  };
  return R;
}
