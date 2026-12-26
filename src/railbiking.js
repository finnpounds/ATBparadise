// The rail bike and the echo, in the game: the rules (railbike.js) and the looks (railbikeMesh.js) put to work, their sounds, and what the action button offers. Loaded by
// main.js only on a map with a railway of the kind (world.RAILBIKE). Aboard, the riding frame goes on as it does anywhere, with `ride` in place of stepBike.
import { shown } from './showing.js';
import { createRail, createEcho } from './railbike.js';
import { buildCart, buildTrack, buildQuarry, AXLES } from './railbikeMesh.js';
import { PARTS } from './catalogue.js';

const CART_BELL = 1870, QUARRY_BELL = 830;       // Hz: the brass bell on the cart, for a bike with none, and the big one on the quarry's post

export function createRailbiking({ scene, camera, world, bike, state, sound, toast, bikeMesh, you }) {
  const data = world.RAILBIKE, rail = createRail(data), echo = createEcho(data.canyon), { cart } = rail;
  const look = buildCart(), track = buildTrack(rail, world), quarry = buildQuarry(data.canyon, data.floor, world);
  scene.add(shown(look.group, { riding: true, when: () => rail.on() }), track.group, quarry.group);
  let day = Math.floor(Math.random() * 1000), clock = state.clock, hold = 0, night = 0, struck = -9, now = 0;
  const pitchOf = () => { const b = PARTS.bell.find(p => p.id === state.build.bell); return b && b.id !== 'none' ? b.pitch : 0; };

  // A bell a long way off: the same note with its brightness gone, coming up rather than struck, and most of it the quarry's own ringing.
  const answer = (pitch, { at, vol, dull }) => { for (const t of [0, 0.22]) {
    sound.tone({ type: 'sine', at: at + t, freq: pitch * 0.997, to: pitch * 0.99, len: 1.5, vol: 0.1 * vol, wet: 1.1, soft: 0.02 + 0.04 * dull });
    sound.tone({ type: 'sine', at: at + t, freq: pitch * 2.75, to: pitch * 2.73, len: 0.4, vol: 0.035 * vol * (1 - dull), wet: 0.8, soft: 0.015 });
  } };
  const rang = (pitch, x, z) => { for (const e of echo.ring(x, z)) answer(pitch, e); };
  const at = () => you()?.position ?? bike;
  const ring = () => { if (now - struck < 0.35) return; struck = now; const p = pitchOf() || CART_BELL; sound.bell(p); rang(p, bike.x, bike.z); };
  const strike = () => { if (now - struck < 0.6) return; struck = now; quarry.strike(); for (const [m, vol, len] of [[1, 0.12, 2.6], [2.41, 0.05, 1.5], [3.9, 0.025, 0.7]]) sound.tone({ type: 'sine', freq: QUARRY_BELL * m, to: QUARRY_BELL * m * 0.997, len, vol, wet: 0.4 }); rang(QUARRY_BELL, ...quarry.bellAt); };
  // Standing there, the cart is something you walk or ride round.
  let block = null;
  const solid = () => { const p = rail.pose(); if (block && !rail.on() && block[0] === p.x && block[1] === p.z) return; if (block) world.dropSolid(...block); block = null; if (!rail.on()) { block = [p.x, p.z]; world.addSolid(p.x, p.z, Math.sin(p.heading), Math.cos(p.heading), 0.8, 1.4); } };
  const near = (x, z) => { const p = rail.pose(); return !cart.mode && Math.hypot(p.x - x, p.z - z) < 5; };
  const byBell = (x, z) => Math.hypot(quarry.bellAt[0] - x, quarry.bellAt[1] - z) < 3.2;

  // What the cart says, quietly: the wheels over a joint, one axle and then the other; the ratchet; iron against the buffers.
  function clunks() {
    const v = Math.max(0.8, cart.v), k = Math.min(1, 0.35 + v / 9);
    if (cart.clunk === 1) for (const t of [0, (AXLES[1] - AXLES[0]) / v]) { sound.tone({ type: 'triangle', at: t, freq: 215, to: 120, len: 0.07, vol: 0.05 * k }); sound.tone({ type: 'sine', at: t + 0.004, freq: 1150, to: 1090, len: 0.05, vol: 0.006 * k, wet: 0.2 }); }
    if (cart.clunk === 2) { sound.tone({ type: 'triangle', freq: 1700, to: 1300, len: 0.025, vol: 0.05 }); sound.tone({ type: 'sine', freq: 420, to: 300, len: 0.04, vol: 0.05 }); }
    if (cart.clunk === 3) { sound.tone({ type: 'triangle', freq: 130, to: 62, len: 0.2, vol: 0.2 }); sound.tone({ type: 'sine', at: 0.01, freq: 640, to: 620, len: 0.35, vol: 0.02, wet: 0.4 }); }
  }
  function show(dt) { look.pose(cart, rail.pose(), dt, night, Math.min(1, Math.hypot(...(bike.wind || [0, 0])) / 6)); }

  const board = () => { const L = bikeMesh().userData.L; look.fit(L); hold = bikeMesh().userData.spinF; rail.board(bike, L.rear[2]); };
  const clear = (x, z) => !world.blocked(x, z) && world.waterAt(x, z) < 0;
  const off = () => { if (!rail.leave(bike, world.height, clear)) toast(rail.onTrestle() ? 'Not up here: roll on to the end of the trestle.' : 'No room to get off here: roll on a little.', 3); };
  window.railbiking = { rail, echo, board, off, ring, strike, groups: [look.group, track.group, quarry.group] };   // for tests

  return {
    rail, echo, on: rail.on, riding: rail.riding, abandon: rail.abandon,
    // In place of stepBike, aboard.
    ride(input, dt) {
      if (input.hop && rail.riding()) ring();
      rail.step(bike, input, dt, world.SURFACES);
      clunks(); show(dt);
    },
    posed() { const u = bikeMesh().userData; u.spinF = hold; u.frontWheel.rotation.x = hold; },   // the front wheel is strapped down: only the back one turns
    // You rang the bike's own bell (T), aboard or not.
    rang(pitch) { struck = now; rang(pitch, at().x, at().z); },
    ring,
    offers(add, slow) {
      if (slow && near(bike.x, bike.z)) add('bolt your bike to the rail cart', board, { note: 'Your own gears drive it', direct: true });
      if (slow && byBell(bike.x, bike.z)) add('ring the quarry bell', strike, { small: true });
      else if (slow && pitchOf() && echo.inside(bike.x, bike.z)) add('ring your bell', ring, { small: true });
    },
    // Aboard: { label, note, go } for each thing the action button could do.
    choices() {
      if (!rail.riding() || Math.abs(cart.v) > 1.2) return [];
      const leave = { label: 'take your bike off the cart', go: off }, turn = { label: 'turn the cart round', go: rail.turn };
      return rail.onTrestle() ? [] : rail.canTurn() ? rail.room() < 5 ? [turn, leave] : [leave, turn] : [leave];
    },
    byBell, strike,                                     // on foot: the quarry bell is there to ring too
    // Every frame, whatever you are doing.
    world(dt, daylight) {
      now += dt; night = Math.max(0, Math.min(1, 1.15 - daylight * 1.6));
      if (state.clock < clock - 12) day++;
      clock = state.clock;
      const p = at(), v = you() ? 0 : Math.hypot(bike.vx, bike.vz);
      solid();
      if (!rail.on()) { rail.wait(p.x, p.z); rail.rock(dt); if (Math.hypot(look.group.position.x - camera.position.x, look.group.position.z - camera.position.z) < 160 || look.group.position.y === 0) show(dt); look.group.visible = Math.hypot(rail.pose().x - camera.position.x, rail.pose().z - camera.position.z) < 260; } else look.group.visible = true;
      if (echo.step(p.x, p.z, v, day, state.clock, dt)) answer(pitchOf() || CART_BELL, { at: 0, vol: 0.42, dull: 0.5 });
      track.frame(rail.pose(), camera.position, now);
      const [qx, qz] = data.canyon[data.canyon.length >> 1]; quarry.group.visible = Math.hypot(qx - camera.position.x, qz - camera.position.z) < 330;
      quarry.frame(dt);
    },
  };
}
