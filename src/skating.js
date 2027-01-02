// Skateboards in the game (Finn, 2026-12-26: "having a comet cruiser and being able to ollie and stuff would be super chill ... maybe another map with
// skateparks and hills"; "a little park board and skate 3 esque controls"): the boards of the ?board page (board.js, boardlook.js, boardsound.js) put to
// work on an island's own ground through boardground.js. main.js gives it a frame of its own (skateFrame) while you are on one, as it does skis.
//
// `bike` is where you are to the rest of the game, so each frame the skater is written onto it; the bike itself is not stepped and waits where you left it.
import { FALLS, runOut } from './tumble.js';
import { armsRound } from './mountarms.js';
import * as THREE from 'three';
import { step, speed, bump, shoulders, trigger, BOARDS, FEEL, OFF } from './board.js';
import { makeGround, boardAt } from './boardground.js';
import { buildBoard, buildRider, poseAll, buildLines, thaneOf } from './boardlook.js';
import { setupOf } from './boardparts.js';
import { createBoardSound } from './boardsound.js';
import { createSideHand } from './sidehand.js';
import * as US from './units.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const SAID = { grass: 'Too soft for the wheels', wobble: 'Speed wobbles', hook: 'Hooked up', slip: 'Slipped out', kerb: 'Caught an edge', flip: 'Not round yet', slam: 'Too far down' };
export const SKATE_BOARDS = Object.keys(BOARDS);

export function createSkating({ scene, world, bike, bikeMesh, state, who, rumble, toast, save, volume = () => 0.7, did = () => {}, can = () => ({}), took = () => {}, stomp = null }) {
  const ground = makeGround(world), lines = buildLines(1500), sound = createBoardSound(), tint = new THREE.Color();
  const sip = createSideHand(scene, { friends: false });      // a drink, a smoke or a bite, in the left hand (friends don't see you on a board yet)
  let b = null, rider = null, board = null, acc = 0, kick = 0, safe = null, sinceSafe = 0, said = '', saidFor = 0, upWas = false, parked = null, out = null, hand = null;
  const eye = new THREE.Vector3(), eyes = { updateMatrixWorld() {}, userData: { eye: { getWorldPosition: v => v.copy(eye) } } };
  // The hoverboard and its push (can: { hover, boost }, what the board's small tree has unlocked and nothing holds): numbers are guesses.
  const LIFT = 0.13, SHOVE = 5, FLAT_OUT = 20;                 // m over the ground; m/s² and up to m/s with ✕ held
  const floating = () => !!can().hover;
  const flick = { back: 0, since: 9, scoop: 0, key: false };

  // The skater, as the rest of the game sees the bike.
  function write() {
    const v = speed(b), heading = v > 1 ? b.chi : Math.cos(b.beta || 0) < 0 ? b.h + Math.PI : b.h;
    Object.assign(bike, { x: b.x, y: b.alt, z: b.z, vx: b.vx, vy: b.air ? b.vy : 0, vz: b.vz, heading, grounded: !b.air && !b.rail, lean: 0, pitch: 0, steer: 0, impact: 0, hit: 0, chatter: 0,
      wheelie: 0, wheelieRate: 0, nose: 0, noseRate: 0, looped: 0, skid: false, slide: 0, drift: 0, fakie: false, flip: 0, flipOver: 0, flipDir: 0, stall: '', grind: null, walking: false, carry: false, backing: false, stand: 0, foot: 0, leanRate: 0, steerIn: 0,
      hopping: false, hopped: false, trick: '', perch: 0, pump: 0, table: 0, surface: 'road', pedalling: false, crash: '', past: null });
    if (Array.isArray(bike.combo)) bike.combo = [];
  }
  const say = (text, secs = 2.4) => { said = text; saidFor = secs; };

  const S = {
    on: () => !!b, board: () => b, ground, kinds: SKATE_BOARDS, name: k => BOARDS[k].name,
    // Is this somewhere a board rolls? Paved. Whether one is to be had here at all is mayBoard in crews.js.
    // A kind named: whether that one can be got on there. Fat tyres want only dry land, the others anything firm enough to push along (board.js OFF).
    rolls: (x, z, kind) => (kind ? BOARDS[kind].fat ? world.surfaceAt(x, z) !== 'water' : world.surfaceAt(x, z) === 'road' || OFF[world.surfaceAt(x, z)]?.[3] >= 5 : world.surfaceAt(x, z) === 'road') || floating() && world.surfaceAt(x, z) !== 'water', hovering: () => ground.lift > 0.01,
    start(kind = state.skate?.board, x = bike.x, z = bike.z, heading = bike.heading) {
      kind = BOARDS[kind] ? kind : 'park';
      (state.skate ??= { board: kind, tricks: 0, slides: 0, grinds: 0, top: 0 }).board = kind;
      parked = { x: bike.x, z: bike.z, heading: bike.heading };
      ground.lift = floating() ? LIFT : 0; ground.fat = !!BOARDS[kind].fat;
      b = boardAt(ground, x, z, heading, 0, { board: kind, setup: setupOf(state, kind), goofy: !!state.skate.goofy });
      if (board) scene.remove(board); board = buildBoard(kind, b.setup); scene.add(board);
      if (!rider) rider = buildRider({ kit: { ...who().kit, head: 'pro-tec' }, look: who().look });
      scene.add(rider); scene.add(lines.mesh); lines.clear();
      bikeMesh().visible = false; safe = { x, z, h: heading }; acc = 0; kick = 0;
      sound.start?.(); sound.volume(volume());
      write(); S.draw(0.02);
    },
    // Falling, and the board is under your feet (the board's small tree, `land`): at the height you are, with the way you were going, and what you land with goes on along the ground.
    catch(kind, x, y, z, vx, vy, vz, heading) {
      S.start(kind, x, z, heading); const v = Math.max(2.5, Math.hypot(vx, vz));
      Object.assign(b, { vx: Math.sin(heading) * v, vz: Math.cos(heading) * v, alt: Math.max(b.alt + 0.05, y), vy: Math.min(0, vy), air: true, airT: 0, turned: 0, soft: true, trick: { from: b.gnd } }); b.peak = b.alt;
      sound.kick(); write(); S.draw(0.02);
    },
    // Just got on, going as you were (hotswap.js): g is the bike as it was. In the air, up there still, and the landing is a soft one.
    going(g) {
      const v = Math.hypot(g.vx, g.vz); if (v > 0.5) { b.h = b.chi = Math.atan2(g.vx, g.vz); b.vx = g.vx; b.vz = g.vz; }
      if (!g.grounded && g.y > b.gnd + 0.15) { Object.assign(b, { alt: g.y, vy: g.vy, air: true, airT: 0, turned: 0, soft: 'plain', trick: { from: b.gnd } }); b.peak = b.alt; }
      write(); S.draw(0.02);
    },
    // Off it in the air, onto what comes next (the paraglider): the bike under you, going as the board was.
    leap() { const g = { x: b.x, y: b.alt, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz }, h = bike.heading; b.air = false; S.stop(); Object.assign(bike, g, { heading: h, grounded: false }); },
    // Catching yourself (tumble.js): on it again, where you are, going as you were, a little off the ground.
    again(p) { S.put(p.x, p.z, p.heading, p.v); b.fall = null; Object.assign(b, { alt: b.alt + 0.2, vy: p.up, air: true, airT: 0, turned: 0, soft: true }); b.peak = b.alt; }, fell: () => !!b?.fall,
    push(dv) { const v = b && !b.air && !b.fall && !b.rail ? speed(b) : 0; if (v > 1) { b.vx *= 1 + dv / v; b.vz *= 1 + dv / v; } },
    // Off it: the bike again, where you are (the board goes under your arm and the bike is wherever you are; nobody has to walk back for it).
    stop() {
      if (!b) return;
      if (world.surfaceAt(b.x, b.z) === 'water') S.put(safe.x, safe.z, safe.h);        // hovering over it: you get off at the last dry ground
      ground.lift = 0;
      write(); Object.assign(bike, { vx: 0, vy: 0, vz: 0, lean: 0, pitch: 0, steer: 0, grounded: true, y: world.height(b.x, b.z), heading: b.h });
      sound.update({ v: 0, tuck: 0, slide: 0, slip: 0, race: false, glove: 0, foot: 0, wobble: 0, down: false });
      scene.remove(rider); scene.remove(board); scene.remove(lines.mesh); rider = null;
      b = null; hand = null; sip.clear(); bikeMesh().visible = true; save();
    },
    put(x, z, heading, v = 0) { if (!b) return; const kind = b.kind; b = boardAt(ground, x, z, heading, v, { board: kind, setup: b.setup, goofy: b.goofy }); safe = { x, z, h: heading }; lines.clear(); write(); },
    // Other parts on the board you are stood on (the bench, boardbench.js): the same place, the same way, the new board.
    refit() { if (!b) return; const { x, z, h, kind } = b; b.setup = setupOf(state, kind); S.put(x, z, h); scene.remove(board); board = buildBoard(kind, b.setup); scene.add(board); },
    eyes,
    // What is in the left hand (activities.js rideSmoke), or null; whether it is free for one (not with a glove on the road, or down); and where a smoke is.
    holds(h) { hand = h; }, handFree: () => !!b && !b.fall && !(out?.gloveDown > 0.35), smokeAt() { const a = b && sip.smokeAt(); return a ? { ...a, vel: [b.vx, b.air ? b.vy : 0, b.vz] } : null; },

    // What the hands ask for, from the controller as it is (the right stick is the board's: across slides, back and flicked forward pops) or the keys.
    // pad: a Gamepad or null. held: main.js's. Returns board.js's input.
    read(dt, pad, held, more = {}) {
      const ax = i => pad?.axes[i] ?? 0, B = i => pad?.buttons[i]?.value ?? 0, dead = (x, d = 0.12) => Math.abs(x) < d ? 0 : Math.sign(x) * (Math.abs(x) - d) / (1 - d);
      const ry = ax(3), rx = -ax(2), F = flick, keyK = !!held('KeyK');
      let pop = false, fl = 0, scoop = 0;
      if (ry > 0.45) { F.back = Math.max(F.back, ry); F.since = 0; if (Math.abs(rx) > 0.35) F.scoop = Math.sign(rx); }
      else { F.since += dt; if (F.back && ry < -0.3 && F.since < 0.3) { pop = true; fl = Math.abs(rx) > 0.4 ? Math.sign(rx) : 0; scoop = F.scoop; } if (pop || F.since > 0.3) F.back = F.scoop = 0; }
      const shift = held('ShiftLeft', 'ShiftRight');
      if (F.key && !keyK) { pop = true; fl = held('KeyJ') - held('KeyL'); scoop = shift ? (fl || 1) : 0; if (scoop && fl) fl = 0; }
      F.key = keyK;
      const circ = B(1) > 0.5; if (circ && !F.circ && !pop) { pop = true; F.full = true; } else if (!pop) F.full = false; F.circ = circ;   // ○ is a full pop, no stick needed
      const popping = ry > 0.3 || F.back > 0 || keyK || pop || b?.air || b?.rail;
      const keySlide = (held('KeyJ') - held('KeyL')) * (shift ? 1 : 0.74), keyLean = held('KeyA', 'ArrowLeft') - held('KeyD', 'ArrowRight');
      F.ks = (F.ks || 0) + clamp(keySlide - (F.ks || 0), -2.6 * dt, 7 * dt); F.kl = (F.kl || 0) + clamp(keyLean - (F.kl || 0), -6 * dt, 5 * dt);
      return {
        crouch: Math.max(clamp((ry - 0.2) / 0.7, 0, 1), keyK || (pop && F.full) ? 1 : 0), pop, flick: fl, scoop,
        press: (B(5) > 0.5 || held('KeyX') ? 1 : 0) - (B(4) > 0.5 || held('KeyZ') ? 1 : 0),     // R1 the nose, L1 the tail
        lean: clamp(-dead(ax(0)) + F.kl - (more.lean || 0), -1, 1),
        ...(popping ? { slide: 0 } : (({ slide, round, shoulder }) => ({ slide: clamp(slide + F.ks, -1, 1), round, shoulder }))(shoulders(F, -dead(ax(2), 0.14), trigger(F, B(7), -dead(ax(0)) + F.kl, b)))),     // R2 slides (or the keys); the right stick is the shoulders (board.js shoulders)
        tuck: Math.max(B(6), held('KeyW', 'ArrowUp'), more.tuck || 0),        // L2 (it was R2 until R2 became the slide)
        brake: Math.max(b?.air ? 0 : B(2), held('KeyS', 'ArrowDown'), more.brake || 0),    // □ on the ground is a foot down
        push: B(0) > 0.5 || !!held('Space') || !!more.push,
      };
    },

    // One frame of it. Returns { tricks: [[caps, name], ...], kick, down }.
    frame(dt, input, pad) {
      bikeMesh().visible = false;
      const tricks = [], K = state.skate;
      const C = can(), was = ground.lift, up = !!(input.push || input.pop); b.sure = C.sure; b.strong = C.legs; b.bounces = C.bounce; b.upNow = !!C.up && !!b.fall && up && !upWas; upWas = up;
      ground.lift = clamp(was + (C.hover ? 1 : -1) * dt * 0.4, 0, LIFT);      // up off its wheels, or down onto them, in a third of a second
      if (!b.air && !b.fall) b.alt += ground.lift - was;
      if (C.boost && C.hover && input.push && !b.air && !b.fall && !b.rail && !b.out) { const v = speed(b), a = v > 0.5 ? b.chi : b.h; if (v < FLAT_OUT) { b.vx += Math.sin(a) * SHOVE * dt; b.vz += Math.cos(a) * SHOVE * dt; } S.shoving = true; } else S.shoving = false;
      acc = Math.min(acc + dt, 0.1);
      while (acc >= 1 / 120) {
        acc -= 1 / 120;
        step(b, input, 1 / 120, ground, FEEL);
        // (no height is given, so a rail's or a coping's own side does not stop a board that is rolling over it)
        if (!b.fall && !b.rail) { const up = b.alt - ground.height(b.x, b.z), hit = ground.fat && ground.lift <= 0 && world.bikeBlocked ? world.bikeBlocked(b.x, b.z, up) : world.blocked?.(b.x, b.z, up, undefined, 0.22); if (hit) bump(b, hit); }      // (fat tyres roll over what a bike's do)
        for (const e of b.events) {
          if (e.kick) sound.kick();
          if (e.pop) { sound.kick(); kick = Math.max(kick, 0.35); }
          if (e.push) { sound.push(); K.pushes = (K.pushes || 0) + 1; }
          if (e.bump) { sound.hay(); kick = Math.max(kick, 0.4); }
          if (e.rail) { sound.hook(0.5); kick = Math.max(kick, 0.5); }
          if (e.railEnd && e.railEnd.run > 1) { const r = e.railEnd; K.grinds++; tricks.push([1, `${r.across ? 'Boardslide' : '50-50'}, ${US.feet(r.run)}`]); did('grind', r.run); }
          if (e.land) {
            const l = e.land; if (l.secs < 0.12 && !l.popped) continue;
            sound.hook(clamp(l.down / 5, 0.15, 1)); kick = Math.max(kick, clamp(l.down / 4, 0.2, 0.9));
            if (l.popped && l.secs > 0.25) { K.tricks++; tricks.push([1, `${l.name[0].toUpperCase()}${l.name.slice(1)}${l.high > 14 ? `, ${Math.round(l.high)} in` : ''}`]); did('skate', 1, l.name); }
            else if (l.secs > 0.7) tricks.push([1, `Air, ${l.secs.toFixed(1)} s`]);
          }
          if (e.press && e.press.feet > 12) tricks.push([1, `${e.press.nose ? 'Nose manual' : 'Manual'}, ${Math.round(e.press.feet)} ft`]);
          if (e.bite) sound.hook(0.3);
          if (e.hooked) {
            const h = e.hooked; K.slides++; sound.hook(clamp(b.off / 0.4, 0, 1)); kick = Math.max(kick, clamp(b.off / 0.35, 0.2, 1));
            if (h.feet > 8 && h.meant) tricks.push([1, `${h.kind === '180' ? '180 slide' : h.kind === 'pendy' ? `${h.heel ? 'Heelside' : 'Toeside'} pendy` : h.kind === 'check' ? 'Check' : `${h.heel ? 'Heelside' : 'Toeside'} ${h.glove ? 'glove down' : 'stand-up'}`}${h.blunt ? h.blunt === 'nose' ? ', noseblunt' : ', bluntslide' : ''}, ${Math.round(h.feet)} ft`]);
          }
          if (e.land) { if (e.land.drop > FALLS.drop) took('drops'); if (C.run) stomp?.land(() => { if (b) S.push(runOut(e.land.down)); }); }
          if (e.bump > FALLS.hard || e.fall === 'kerb') took('hits');
          if (e.fall) took('falls');
          if (e.fall) { sound.fall(); kick = 1; say(SAID[e.fall] ?? 'Down', 2.2); }
        }
      }
      // Into the water, or off the island: back to the last good pavement.
      const on = world.surfaceAt(b.x, b.z);
      if (on === 'water' && !ground.lift || Math.abs(b.x) > world.HALF - 4 || Math.abs(b.z) > world.HALF - 4) { S.put(safe.x, safe.z, safe.h); say(ground.fat ? 'Back on dry land' : 'Back on the pavement', 2); }
      else if ((sinceSafe += dt) > 0.5 && !b.air && !b.fall && !b.rail && on !== 'water' && ground.hard(b.x, b.z)) { sinceSafe = 0; safe = { x: b.x, z: b.z, h: b.h }; }
      const v = speed(b); if (!b.fall && v > (K.top || 0)) K.top = Math.round(v * 10) / 10;
      if (saidFor > 0) saidFor -= dt;
      kick = Math.max(0, kick - 5 * dt);
      write();
      return { tricks: b.fall ? [] : tricks, kick: kick * 0.2, down: !!b.fall };
    },
    hold(H) { if (out) armsRound(rider, out.joints, H); },   // something to shoot with in both hands (mounted.js)
    posed: () => out,                       // the last pose drawn (hands, feet, head), for tests
    draw(dt, firstPerson = false) {
      out = poseAll(rider, board, b, ground, dt);
      const F = out.frame, W = b.W, v = speed(b);
      eye.copy(out.head).addScaledVector(F.up, 0.08); rider.visible = !firstPerson;
      sip.step(rider, S.handFree() ? hand : null, dt, { ...out.arm, from: firstPerson && { eye, turn: firstPerson.quaternion } });
      let drag = 0, slip = 0; const marks = [];
      b.axle.forEach((A, k) => {
        const hard = b.fall || b.rail ? 0 : clamp((A.a - W.peak * 1.15) / 0.25, 0, 1) * clamp(Math.abs(A.slip) / 3, 0, 1);
        drag = Math.max(drag, hard); slip = Math.max(slip, Math.abs(A.slip));
        const z = (k ? -0.5 : 0.5) * b.kit.wheelbase, L = board.userData.look;
        for (const side of [1, -1]) { const p = F.o.clone().addScaledVector(F.f, z).addScaledVector(F.l, side * L.track).addScaledVector(F.up, -L.deck + 0.006); marks.push([p.x, p.y, p.z, b.air || ground.lift ? 0 : hard]); }
      });
      lines.lay(marks, tint.setHex(thaneOf(b)).lerp(new THREE.Color(0xffffff), 0.35));
      sound.volume(volume());
      board.userData.hover(ground.lift / LIFT);
      sound.update({ v: b.air || ground.lift ? 0 : b.rail ? v * 0.5 : v, tuck: b.tuck, slide: b.rail ? 0.6 : drag, slip: b.rail ? v : slip, race: false, glove: out.gloveDown, foot: b.foot, wobble: b.shake, down: !!b.fall });
      return { drag, slip };
    },
    // What the trucks and wheels say to the hands.
    hands(pad, feel) { const v = speed(b); rumble(pad, Math.max(kick, b.shake > 0.25 ? 0.25 + 0.6 * b.shake : 0, b.fall ? 0.35 * Math.min(1, v / 6) : 0), Math.max(feel.drag * (0.3 + 0.5 * Math.min(1, feel.slip / 10)), b.rail ? 0.35 : 0, 0.12 * b.foot * Math.min(1, v / 4), 0.5 * kick), 60); },
    words() {
      const doing = saidFor > 0 ? said : b.fall ? 'down!' : b.rail ? `${b.across ? 'boardslide' : '50-50'} ${US.feet(b.rail.run)}` : b.air ? 'air' : b.out ? 'slide' : b.tuck > 0.5 ? 'tuck' : b.foot > 0.3 ? 'foot down' : S.shoving ? 'flying' : ground.lift ? 'hovering' : b.shake > 0.3 ? 'wobbles!' : '';
      return [BOARDS[b.kind].name.toLowerCase(), doing].filter(Boolean).join(' · ');
    },
    shoving: false, still: () => !b.air && !b.rail && !b.fall && speed(b) < 2.5,
  };
  return S;
}
