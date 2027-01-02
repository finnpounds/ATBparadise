// The boats with engines in the game: the rules (motors.js), where they are tied up (marinas.js) and the looks (motorMesh.js) put to work. You at the tiller, the bars or the wheel, the wake
// behind you, the camera; the lobster boats' decks, and the two aboard each; traps; and all the ways on and off: from a dock, off the bike, out of the water, over the side. main.js gives
// driving a frame of its own (motorFrame) and goes on with the world round you.
//
// As on a horse (horseback.js), `bike` is where you are to the rest of the game, so each frame the boat is written onto it. The real bike stays where you got off it, or comes along lying in the
// boat (`bikeOn`), and steps ashore with you.
import * as THREE from 'three';
import * as world from './world.js';
import { MOTORS, newMotor, stepMotor, canLeave, nearEdge, ashore, overboard, upOnto, LOBSTER, SOLE, RAIL, into, outOf, deckTop, deckHit, SOAK, haul } from './motors.js';
import { MARINAS, MOORED, TRAPS } from './marinas.js';
import { motorMesh, dockMesh, buoys, looseTrap, lobsterMesh, createWake } from './motorMesh.js';
import { pieceAt } from './fishing.js';
import { afloat, BOATS } from './boats.js';
import { deep } from './swim.js';
import { person, live, act, noHead, noArms, smokeAt as lips } from './peopleMesh.js';
import { shown, shownBody } from './showing.js';
import { addTo, addBeer } from './snacks.js';
import * as US from './units.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const SEEN = 420, FOLK = 90, HOME = 300, REACH = 2.4, KEEPER = 3;      // m a boat is drawn to, the people on it, and past which one you left goes back to its dock; how far you reach one from; caps for a keeper

// Who is aboard: two to a lobster boat, by its name. Their names, clothes and words are made up.
const kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'boots', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 174, ...o });
const CREW = {
  'Second Wind': [
    { n: 'Pearl', kit: kit({ head: 'beanie', top: 'thermal', bottoms: 'overalls' }), look: look({ skin: 2, hair: 'long', hairColor: 'grey', height: 166 }), say: ['Come aboard. Shoes are fine.', 'We hauled at five. Now we sit.', 'Wheel’s yours if you want it. She turns like a couch.'] },
    { n: 'Dougie', kit: kit({ head: 'cap-red', top: 'tee-cream', bottoms: 'jorts-knee', shoes: 'arizona' }), look: look({ skin: 1, hair: 'shaggy', hairColor: 'auburn', beard: 'full', height: 184 }), say: ['Best seat in the harbor, that cooler.', 'Orange buoys are ours. Ease up to one and haul it.', 'Jump in. It’s only cold once.'] }],
  'Miss Patricia': [
    { n: 'Lou', kit: kit({ head: 'mill-cap', top: 'wool-sweater', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 5, hair: 'short', hairColor: 'grey', beard: 'goatee', height: 178 }), say: ['Patricia’s my sister. She gets seasick.', 'Tide’ll do what it does.', 'Sit down, you’re making the boat nervous.'] },
    { n: 'Bee', kit: kit({ top: 'tee-mustard', bottoms: 'baggies-navy', shoes: 'arizona' }), look: look({ skin: 5, hair: 'curly', hairColor: 'black', height: 165 }), say: ['I’m on break. I’ve been on break since noon.', 'You bring that bike on a boat? Love that.', 'Traps by the orange floats. Haul all you like.'] }],
  'Slow Leak': [
    { n: 'Hoyt', kit: kit({ head: 'bucket', top: 'flannel-green', bottoms: 'jorts-knee', shoes: 'chucks-black' }), look: look({ skin: 3, hair: 'shaggy', hairColor: 'dark', beard: 'stubble', height: 182 }), say: ['It’s just a name. Mostly.', 'She pumps herself out. Usually.', 'Anywhere you like. We’re in no hurry.'] },
    { n: 'Moss', kit: kit({ head: 'beanie', top: 'fair-isle', bottoms: 'jeans-rolled' }), look: look({ skin: 1, hair: 'bun', hairColor: 'auburn', height: 170 }), say: ['Fog’s nice. You should see it with a coffee.', 'Two shorts for every keeper, that’s the sea for you.', 'Ladder? No ladder. Just grab the rail.'] }],
  'Long Story': [
    { n: 'Posy', kit: kit({ head: 'souwester', top: 'wool-sweater', bottoms: 'overalls' }), look: look({ skin: 2, hair: 'curly', hairColor: 'grey', height: 164 }), say: ['Lobsters. In a lake. I know.', 'So who’s eating the bait?', 'Sit, sit. Not on the crackers.'] },
    { n: 'Barney', kit: kit({ head: 'wax-beanie', top: 'flannel-red', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 4, hair: 'long', hairColor: 'dark', beard: 'full', height: 185 }), say: ['Six traps. Zero lobsters. Great crackers.', 'Orange floats. Haul one. Surprise us.', 'Off the back is the good jump.'] }],
  'Fresh Fran': [
    { n: 'Fran', kit: kit({ head: 'cap-green', top: 'breton', bottoms: 'jeans-rolled', shoes: 'arizona' }), look: look({ skin: 5, hair: 'bun', hairColor: 'black', height: 170 }), say: ['Take her out. I’m napping.', 'She pulls left. So do I.', 'Bring her back. Or don’t. It’s a lake.'] },
    { n: 'Rudi', kit: kit({ head: 'bucket', top: 'tee-sky', bottoms: 'jorts-knee', shoes: 'chucks-black' }), look: look({ skin: 1, hair: 'shaggy', hairColor: 'ginger', beard: 'stubble', height: 180 }), say: ['I only came to look at it.', 'That was August.', 'Beer’s in the cooler. So’s my hat.'] }],
  'Low Tide Clyde': [
    { n: 'Clyde', kit: kit({ head: 'cap-red', top: 'rugby', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 4, hair: 'short', hairColor: 'grey', beard: 'full', height: 175 }), say: ['I ran aground one time. One time.', 'Take her out. Mind the bottom.', 'Quiet, isn’t it? That’s the good part.'] },
    { n: 'June', kit: kit({ top: 'breton', bottoms: 'overalls', shoes: 'boston-clogs' }), look: look({ skin: 2, hair: 'ponytail', hairColor: 'dark', height: 168 }), say: ['Clyde’s telling the truth. It was one time a week.', 'Water’s lovely. Go on, off the rail.', 'There’s always one more in the cooler.'] }],
};
// Something in the hand, up to the lips now and then (as cozyFolk.js habit).
const habit = (hold, every) => { let t = Math.random() * every, n = 0; return dt => { t += dt; if (t > every) { t = -Math.random() * every * 0.5; n++; } const u = t < 0 ? 0 : Math.min(1, t / 0.5) * clamp((1.5 - t) / 0.5, 0, 1); return { sesh: { hold, left: 1 - 0.8 * ((n % 9) / 9) }, lift: u * u * (3 - 2 * u) }; }; };
// Hands and seat of whoever drives (figures looked at in every one of them; the right hand is the free one).
const POSE = { skiff: [null, [0.12, 0.62, -0.18]], airboat: [null, [0.36, 1.42, 0.34]], jetski: [[-0.32, 0.72, 0.48], [0.32, 0.72, 0.48]], lobster: [null, [0.1, 1.0, 0.42]] };
const VIEW = { skiff: [6.8, 2.7], airboat: [8.6, 3.6], jetski: [6, 2.4], lobster: [13.5, 5.2] };     // the camera: back and up, m

export function createMotoring({ scene, camera, bike, state, sound, activities, water, who, rumble, toast, speak, earn, save, setFov, bikeMesh, poseBike, sails = () => [], air = null, land = () => {} }) {
  const tally = () => { const t = state.boats ??= { oru: false, paddled: 0, sailed: 0 }; t.motored ??= 0; t.keepers ??= 0; return t; };
  const boats = MOORED.map(m => ({ ...newMotor(m.kind, m.x, m.z, m.heading, m.y), ...m, len: MOTORS[m.kind].len, beam: MOTORS[m.kind].beam, home: m, g: null, crew: null, moved: false, i: 0, hide: false,
    step: m.tied && m.kind === 'lobster' ? Math.sign(into(m, ...m.marina.at(0, (m.x - m.marina.x) * Math.sin(m.marina.h) + (m.z - m.marina.z) * Math.cos(m.marina.h)))[0]) : 0 }));
  boats.forEach((b, i) => { b.i = i; });
  const docks = MARINAS.map(M => ({ M, g: null })), traps = TRAPS.map(t => ({ ...t, y: pieceAt(t.x, t.z)?.y ?? 0, at: -1e9 })), wake = createWake(scene), float = buoys(traps);
  if (float) { float.castShadow = false; scene.add(float); }
  const fixed = (world.HARBOUR?.boats ?? []).map(q => Array.isArray(q) ? { x: q[0], z: q[1], heading: q[2] || 0, len: q[4] ?? 5, beam: (q[4] ?? 5) * 0.36 } : null).filter(Boolean);     // the ones that only lie there (harbourMesh.js); how wide is a guess
  // The lobster boats' decks, for feet: world.standOn and walkBlocked ask here.
  const decks = boats.filter(b => b.kind === 'lobster'), deckAt = (x, z, y) => decks.find(b => { if (b.hide || Math.abs(b.x - x) + Math.abs(b.z - z) > 9) return false; const t = deckTop(b, x, z, y, 0.45); return t !== null && y > b.y + 0.3; }) ?? null;
  if (decks.length) world.setDecks({
    top(x, z, y, reach) { let t = null; for (const b of decks) if (!b.hide && Math.abs(b.x - x) < 7 && Math.abs(b.z - z) < 7) { const q = deckTop(b, x, z, y, reach); if (q !== null && (t === null || q > t)) t = q; } return t; },
    hit(x, z, y, body, step) { let best = null; for (const b of decks) if (!b.hide && Math.abs(b.x - x) < 8 && Math.abs(b.z - z) < 8) { const q = deckHit(b, x, z, y, body, step); if (q && (!best || q[2] > best[2])) best = q; } return best; },
  });
  // The cooler and the bait box are benches like any other.
  const place = b => LOBSTER.seats.forEach((s, k) => { const q = (b.seats ??= [])[k] ??= { n: s.n }; [q.x, q.z] = outOf(b, s.u, s.v); q.y = b.y + s.y - 0.1; q.a = b.heading + s.a; });
  for (const b of decks) { place(b); b.seats.forEach(q => activities.seat(q)); }

  let aground = null, held = null, bottom = null, sunk = 0;                                    // strand(): which of them have no water left under them
  let aimed = null, cur = null, left = null, bikeOn = null, ashoreAt = null, pilot = null, pilotKey = '', gone = null, near = [], nearAt = 0, hand = null, smoke = null, yaw = 0, look$ = 0, tip = 0, idle = 9, mx = 0, my = 0, fresh = true, kick = 0, job = null, shake = 0, locked = false, laid = null, t = 0, told = 0;
  shownBody(() => cur && pilot);
  const drive = e => cur && document.pointerLockElement && Math.abs(e.movementX) + Math.abs(e.movementY) < 200;
  addEventListener('mousemove', e => { if (drive(e)) { mx += e.movementX; my += e.movementY; } });
  addEventListener('mousedown', e => { if (cur && !document.pointerLockElement && !document.body.classList.contains('touching') && !e.target.closest?.('button, input, select, #settings, #workshop, #bigmap, #startcard')) document.body.requestPointerLock?.(); });
  const finger = { id: null, x: 0, y: 0 };                // on a phone a finger dragged over the view looks round
  addEventListener('pointerdown', e => { if (cur && e.pointerType === 'touch' && finger.id === null && !e.target.closest?.('button, input, select, .stick, #touch .pad, #settings, #workshop, #bigmap')) Object.assign(finger, { id: e.pointerId, x: e.clientX, y: e.clientY }); });
  addEventListener('pointermove', e => { if (cur && e.pointerId === finger.id) { mx += (e.clientX - finger.x) * 2; my += (e.clientY - finger.y) * 2; finger.x = e.clientX; finger.y = e.clientY; } });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerId === finger.id) finger.id = null; });

  // ---- The bike lying in a boat (as boating.js lays it in a canoe) ----
  let mid = null, midOf = null;
  function layBike(b) {
    const m = bikeMesh(), flat = { ...bike, lean: -1.45, pitch: 0, wheelie: 0, nose: 0, onStand: false, foot: 0, table: 0, steer: 0 };
    if (midOf !== m) { midOf = m; poseBike(m, { ...flat, x: 0, y: 0, z: 0, heading: 0 }); m.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(m), c = box.getCenter(V()); mid = { x: c.x, z: c.z, y: box.min.y }; }
    const [v, floor, u = 0] = b.g?.userData.bike ?? [0, 0.4], a = b.heading, [x, z] = outOf(b, u, v), s = Math.sin(a), c = Math.cos(a);
    laid = { x: x - mid.x * c - mid.z * s, z: z + mid.x * s - mid.z * c, y: b.y + (b.lift ?? 0) + floor - mid.y, heading: a, lean: -1.45, onStand: false };
    poseBike(m, { ...flat, ...laid });
    return laid;
  }
  // A dry spot for it beside (x, z), or right there.
  function bikeSpot(at) {
    world.feetAt(at.y);                                  // from up there: with the tide out a dock is over the head of whoever is getting out
    for (const r of [0.9, 1.4]) for (let k = 0; k < 8; k++) { const a = at.yaw + k * Math.PI / 4, x = at.x + Math.sin(a) * r, z = at.z + Math.cos(a) * r; if ((world.onFloor(x, z) || world.surfaceAt(x, z) !== 'water') && !world.bikeBlocked(x, z, 0, at.y) && Math.abs(world.height(x, z) - at.y) < 0.4) return { x, z, heading: at.yaw, lean: 0, onStand: false }; }
    return { x: at.x, z: at.z, heading: at.yaw, lean: 0, onStand: false };
  }

  const under = at => Math.max(world.height(at.x, at.z), (pieceAt(at.x, at.z)?.y ?? -1e9) - 0.6);      // where feet are in the water (activities.js, bed)
  // ---- On and off ----
  const LOOK = { skiff: 0.16, jetski: 0.42, airboat: 0.2, lobster: 0.3 };      // how far down your own eyes look at rest: enough to see the bars or the wheel
  const spotOf = b => { const u = b.g.userData.seat; b.g.updateMatrixWorld(true); return b.g.localToWorld(V(u.x, u.y, u.z)); };
  function dress() { const w = who(), k = JSON.stringify(w ?? null); if (pilot && k === pilotKey) return; pilot?.removeFromParent(); pilotKey = k; pilot = person(w); }
  function start(b) {
    const at = activities.walker()?.position.clone() ?? V(bike.x, bike.y, bike.z), K = MOTORS[b.kind], had = bikeOn;
    const back = activities.toHorse(); if (!back) return false;
    left = back; draw(b, 0);
    if (had !== b) { if (!had) ashoreAt = { ...back }; if (!had && K.carries && Math.hypot(back.x - b.x, back.z - b.z) < 30) bikeOn = b; }
    cur = b; b.moved = true; b.throttle = 0; b.step = 0; dress(); b.g.add(pilot); shown(b.g, { when: () => cur === b });
    const [u, v] = into(b, at.x, at.z), s = b.g.userData.seat; gone = { t: 0, u: u - s.x, v: v - s.z, y: at.y - b.y - s.y };
    yaw = Math.atan2(b.x - camera.position.x, b.z - camera.position.z); look$ = wrap(yaw - b.heading); tip = 0; idle = 0.4; fresh = Math.hypot(b.x - camera.position.x, b.z - camera.position.z) > 25; locked = true; near = []; nearAt = 0; mx = my = 0; job = null; wake.clear();
    sound.engineOn?.(b.kind); write(); const T = tally(); T.rides = (T.rides || 0) + 1; save();
    return true;
  }
  function write() {
    const b = cur, s = b.surf ?? 'water';
    Object.assign(bike, { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: 0, vz: b.vz, heading: b.heading, grounded: true, lean: 0, pitch: 0, steer: 0, impact: 0, hit: 0, chatter: 0, wheelie: 0, wheelieRate: 0, nose: 0, noseRate: 0, looped: 0, skid: false, slide: 0, drift: 0, fakie: false,
      flip: 0, flipOver: 0, flipDir: 0, stall: '', grind: null, walking: false, carry: false, backing: false, stand: 0, foot: 0, leanRate: 0, steerIn: 0, hopping: false, hopped: false, trick: '', perch: 0, pump: 0, table: 0, surface: s, pedalling: false, crash: '', past: null });
    if (Array.isArray(bike.combo)) bike.combo = [];
  }
  function off() { const b = cur, from = spotOf(b); pilot.removeFromParent(); cur = null; b.vx = b.vz = b.throttle = 0; b.yawRate = 0; if (b.seats) place(b); setFov(58); sound.engineOff?.(); if (job) { job.g.removeFromParent(); job = null; } return { b, from }; }
  // Off it on foot at `at`: on the deck, a dock, the bank or in the water. The bike comes too, if it is to.
  function down(at, withBike) {
    const cam = yaw, { b, from } = off(), carried = bikeOn === b;
    if (carried && withBike) { bikeOn = null; activities.fromHorse(bikeSpot(at), { ...at, cam, moved: 'park' }); }
    else if (carried) activities.fromHorse({ ...layBike(b) }, { ...at, cam, moved: 'lies' });
    else activities.fromHorse(left, { ...at, cam });
    land(cam); save(); return { b, from };
  }
  // Ridden off a dock, or down a bank into a harbor over your head: you go in, and the bike is fished out to where it was last dry.
  let dry = null;
  function dunk() {
    if (cur || activities.standing()) return false;
    if (bike.surface !== 'water') { if (bike.grounded && (!dry || Math.hypot(dry.x - bike.x, dry.z - bike.z) > 1.5)) dry = { x: bike.x, z: bike.z, heading: bike.heading, was: dry && { x: dry.x, z: dry.z, heading: dry.heading } }; return false; }
    const q = pieceAt(bike.x, bike.z); if (!q || !dry || bike.y > q.y - 0.25 || q.y - world.height(bike.x, bike.z) < 1.2 && !(world.onFloor(dry.x, dry.z)?.marina && deep(bike.x, bike.z)) || !afloat(bike.x, bike.z) || Math.hypot(dry.x - bike.x, dry.z - bike.z) > 40) return false;
    const from = V(bike.x, q.y + 0.1, bike.z), at = { x: bike.x, z: bike.z, y: q.y - 0.6, yaw: bike.heading }, v = Math.hypot(bike.vx, bike.vz);
    Object.assign(bike, { vx: 0, vy: 0, vz: 0, grounded: true });      // you can't step off one that is moving
    if (!activities.toHorse()) return false;
    activities.fromHorse(dry.was ?? dry, { ...at, cam: bike.heading, moved: 'park' }); land(bike.heading);
    activities.climb(at, { from, T: 0.12, hop: 0, water: true, hard: clamp(0.35 + v / 12, 0.4, 1) });
    toast('In you both go. The bike is back up on the dry.', 3); rumble(0.8, 0.6, 200); dry = null; save(); return true;
  }
  function toDeck(b0 = cur) { const [x, z] = outOf(b0, LOBSTER.helm.u, LOBSTER.helm.v - 0.1), { b } = down({ x, z, y: b0.y + SOLE, yaw: b0.heading }, false); activities.lifted(b.y + SOLE); }
  function toShore(at) { const { from } = down(at, true); activities.climb(at, { from, T: 0.5, hop: 0.3 }); sound.plop?.(0.3); }
  function toWater(at, hard = 0.4) { const { from } = down({ ...at, y: at.y }, false); activities.climb({ ...at, y: under(at) }, { from, T: 0.42 + 0.2 * hard, hop: 0.5 + 0.5 * hard, water: true, hard }); }
  function thrown(hard) {
    world.feetAt(null); const b = cur, s = Math.sin(b.heading), c = Math.cos(b.heading), v = 2.6 + 2 * hard; let at = null;
    for (const [du, dv] of [[0, v], [1.8, v * 0.6], [-1.8, v * 0.6]]) { const x = b.x + s * dv + c * du, z = b.z + c * dv - s * du; if (afloat(x, z) && !world.onFloor(x, z)) { at = { x, z, yaw: b.heading, y: b.y }; break; } }
    at ??= overboard(b) && { ...overboard(b), y: b.y }; if (!at) return;
    rumble(1, 1, 260); toWater(at, 1); toast(['Over the bars and in you go.', 'Swim back to it. It waits for you.', 'That’s one way to cool off.'][told++ % 3], 3);
  }

  // Everything the button does while you drive, best first: [{ label, go, note }].
  function choices() {
    const b = cur; if (!b || job) return []; const out = [], slow = canLeave(b);
    if (b.kind === 'lobster' && slow) { const q = traps.find(q => Math.hypot(q.x - b.x, q.z - b.z) < 6.5); if (q && performance.now() - q.at > SOAK * 60000) out.push({ label: 'haul the trap', go: () => pull(q) }); }
    if (!slow) return out;
    if (b.kind === 'lobster') out.push({ label: 'leave the wheel', go: () => toDeck() });
    else { const at = ashore(b); if (at) out.push({ label: bikeOn === b ? 'step ashore with the bike' : 'step ashore', go: () => toShore(at) }); const wet = overboard(b, 1); if (wet) out.push({ label: 'jump in for a swim', go: () => toWater({ ...wet, y: b.y }) }); }
    return out;
  }

  // ---- A trap: up to the rail, a look inside, and back over the side ----
  function pull(q) { const got = haul(Math.random()), g = looseTrap(); cur.g.add(g); for (let k = 0; k < got.keep; k++) { const l = lobsterMesh(); l.position.set(0.1 - 0.25 * k, 0.46, 0.1); l.rotation.y = 0.6 + k; l.visible = false; l.scale.setScalar(1.7); g.add(l); } job = { q, got, g, t: 0, said: false, over: false }; sound.reel?.(); cur.vx = cur.vz = 0; }
  function hauling(dt) {
    const j = job, was = j.t; j.t += dt; const up = clamp(j.t / 1.3, 0, 1), e = up * up * (3 - 2 * up), down = clamp((j.t - 3.1) / 0.6, 0, 1);
    j.g.position.set(-2 + 0.4 * e - 0.7 * down, -0.5 + (RAIL + 0.52) * e - 1.6 * down * down, -0.45); j.g.rotation.set(0, 0.1, 0.5 * down);
    if (Math.floor(was * 7) !== Math.floor(j.t * 7) && j.t < 1.3) { sound.reel?.(); rumble(0.05, 0.2, 40); if (cur) wake.drop(...worldOf(cur, -1.9, 0.6, -0.45), 0, -0.5, 0); }
    if (!j.said && j.t > 1.4) {
      j.said = true; j.g.children.forEach((o, i) => { if (i) o.visible = true; }); const n = CREW[cur.name]?.[1]?.n ?? 'The crew'; speak(n, '', j.got.say, 4); rumble(0.3, 0.3, 90); for (const m of cur.crew?.folk ?? []) if (j.got.keep) act(m, 'cheer');
      if (j.got.keep) { const T = tally(); T.keepers += j.got.keep; earn(KEEPER * j.got.keep, j.got.keep > 1 ? 'Two keepers for the co-op.' : 'A keeper for the co-op.'); if (j.got.keep > 1) { addTo(state, 'snack', 'lobster', 1); setTimeout(() => toast('And a lobster roll for you, out of the cooler. It’s in the bag.', 4), 2600); } }
    }
    if (!j.over && j.t > 3.5) { j.over = true; sound.splash(); water?.splash?.(...worldOf(cur, -2.3, 0, -0.45), 0.6); }
    if (j.t > 3.8) { j.g.removeFromParent(); j.q.at = performance.now(); job = null; near = choices(); save(); }
  }
  const worldOf = (b, u, y, v) => { const [x, z] = outOf(b, u, v); return [x, b.y + y, z]; };

  // ---- Drawing one ----
  function draw(b, dt, near$ = true) {
    if (!b.g) { b.g = motorMesh(b); scene.add(b.g); b.roll$ = b.pitch$ = 0; }
    const drives = b === cur, still = drives ? 0 : 1, calm = b.kind === 'lobster' ? 0.35 : 1, r = drives ? b.rough ?? 0 : 0.25;
    // Nobody's feet go through a deck: with you on it, it lies quite still.
    const deck = b.kind === 'lobster' && !drives && standing === b ? 0 : 1; b.ease = (b.ease ?? 1) + (deck - (b.ease ?? 1)) * Math.min(1, dt * 3); const k = calm * b.ease * (b.on === 'water' ? 1 : 0.15);
    b.lift = (drives ? Math.max(0, b.up) : 0) + k * (0.018 * Math.sin(t * 1.4 + b.i * 2) * (0.6 + still) + 0.035 * r * Math.sin(t * (5 + b.u * 0.25) + b.i));
    b.g.position.set(b.x, b.y + b.lift, b.z);
    b.g.rotation.set(-b.pitch * (drives || b.on !== 'water' ? 1 : 0) + k * (0.014 * Math.sin(t * 1.1 + b.i) + 0.03 * r * Math.sin(t * (4.1 + b.u * 0.2))), b.heading, b.roll * (drives ? 1 : 0) + k * 0.02 * Math.sin(t * 0.9 + b.i * 1.7), 'YXZ');
    if (!near$) return;
    const D = b.g.userData, go = drives ? b.throttle : 0, turn = drives ? b.steer$ ?? 0 : 0;
    if (D.turns) D.turns.rotation.y = 0.5 * turn;
    if (D.bars) D.bars.rotation.y = -0.35 * turn;
    if (D.wheel) D.wheel.rotation.z += -turn * dt * 2.4;
    if (D.rudders) for (const q of Array.isArray(D.rudders) ? D.rudders : [D.rudders]) q.rotation.y = 0.5 * turn;
    if (D.fan) { b.spin = (b.spin ?? 0) + ((drives ? 0.35 + 0.65 * Math.abs(go) : 0) - (b.spin ?? 0)) * Math.min(1, dt * 1.5); D.fan.rotation.z += b.spin * 46 * dt; D.fan.visible = b.spin < 0.5; if (D.blur) { D.blur.visible = b.spin >= 0.5; if (D.blur.material) D.blur.material.opacity = 0.12 + 0.14 * b.spin; } }
  }
  // The two aboard: one sat on the bait box, one leaning on the rail, a beer and a smoke between them.
  function crewOf(b) {
    const two = CREW[b.name]; if (!two) return null;
    const folk = two.map(w => person({ kit: w.kit, look: w.look })); folk.forEach(m => b.g.add(m));
    return b.crew = { folk, two, has: [habit('beer', 11), habit(b.i % 2 ? 'beer' : 'smoke', 9)], met: false, n: 0, talk: 0, who: {}, gave: false };
  }
  function crewFrame(b, dt, you) {
    const C = b.crew ?? crewOf(b); if (!C) return; const [u, v] = into(b, you.x, you.z), far = Math.hypot(u, v), eye = [u, (you.y ?? b.y) - b.y + 1.6, v];
    if (far < 16 && !C.met) { C.met = true; act(C.folk[1], 'wave'); } else if (far > 45) { C.met = false; C.gave = false; }
    C.talk = Math.max(0, C.talk - dt);
    LOBSTER.crew.forEach((s, k) => {
      const m = C.folk[k], w = far < 9 ? eye : k ? [LOBSTER.crew[0].u, 1.5, LOBSTER.crew[0].v] : [LOBSTER.crew[1].u, 2, LOBSTER.crew[1].v];
      live(m, dt, { x: s.u, y: SOLE, z: s.v, face: s.a, glide: true, look: w, talk: C.talk > 0 && C.last === k || (far > 9 && Math.sin(t * 0.4 + b.i) > 0.3 && (Math.floor(t / 5) % 2) === k), ...(s.sit ? { sit: 1, seat: s.sit } : null), ...C.has[k](dt) });
      if (air && m.userData.held.k > 0.9 && k && !(b.i % 2)) { m.updateMatrixWorld(true); const q = lips(m), a = b.heading; air.follow(C.who, { ...q, dir: q.dir.applyAxisAngle(UP, a), lift: 0 }, dt); }
    });
  }
  const UP = V(0, 1, 0);
  // What somebody says when you talk to them; and the once, a beer.
  function chat(b, k) {
    const C = b.crew; if (!C) return; const w = C.two[k]; C.last = k; C.talk = 3;
    if (!C.gave && C.n > 0) { C.gave = true; addBeer(state, 'gansett', 1); speak(w.n, '', 'Here. Cold one.', 4); toast('A Salt Marsh, out of the cooler.', 3); act(C.folk[k], 'nod'); sound.pickup?.(); save(); return; }
    speak(w.n, '', w.say[(C.said ??= [0, 0])[k]++ % w.say.length], 5); C.n++;
  }

  // ---- What there is to do about them on foot (main.js placeOnFoot) ----
  const hullOff = (b, x, z) => { const [u, v] = into(b, x, z); return Math.hypot(Math.max(0, Math.abs(u) - b.beam / 2), Math.max(0, Math.abs(v) - b.len / 2)); };
  const free = b => !b.hide && b !== cur;
  const theOne = b => b.kind === 'lobster' ? `The ${b.name}`.replace(/^The (Miss|Low)/, '$1') : `The ${MOTORS[b.kind].name}`;
  function aboard(b, from) {                             // over the rail and onto the deck, from wherever you are
    const [u, v] = into(b, from.x, from.z), side = Math.sign(u) || 1, [x, z] = outOf(b, 0.2 * side, clamp(v, -3.4, -0.9));
    activities.climb({ x, z, y: b.y + SOLE, yaw: b.heading - side * Math.PI / 2 }, { T: 0.75, hop: 0.55 }); sound.footstep?.('wood', true);
    if (b.crew && !b.crew.hello) { b.crew.hello = true; setTimeout(() => chat(b, 0), 900); }
  }
  let seen = { x: NaN, z: NaN, y: NaN, up: null };
  function offer(x, z, y, face = null) {
    const on = deckAt(x, z, y), p = { x, z };
    if (on) {
      const [u, v] = into(on, x, z);
      if (Math.hypot(u - LOBSTER.helm.u, v - LOBSTER.helm.v) < 0.95) return { name: theOne(on), say: 'takes the wheel', go: () => begin(on) };
      if (on.crew) for (const k of [1, 0]) { const s = LOBSTER.crew[k]; if (Math.hypot(u - s.u, v - s.v) < 1.35) return { name: on.crew.two[k].n, say: `talks to ${on.crew.two[k].n}`, go: () => chat(on, k) }; }
      const dock = on.step ? null : ashore(on), side = Math.sign(u) || 1;
      if (dock) return { name: theOne(on), say: bikeOn === on ? 'steps ashore with the bike' : 'steps ashore', go: () => fromDeck(on, dock) };
      if (on.step && side === on.step) return bikeOn === on ? { name: theOne(on), say: 'steps ashore with the bike', go: () => fromDeck(on, ashore(on)) } : { name: theOne(on), say: 'steps onto the dock', go: () => fromDeck(on, ashore(on)) };
      const wet = overboard(on, side); return { name: theOne(on), say: 'jumps in for a swim', go: () => { if (wet) activities.climb({ ...wet, y: under(wet) }, { T: 0.6, hop: 0.8, water: true, hard: 0.7 }); } };
    }
    const swim = y < (pieceAt(x, z)?.y ?? -1e9) - 0.1; const reach = swim ? 1.9 : REACH; let best = null, d = 99;
    for (const b of boats) if (free(b) && Math.abs(b.x - x) < 10 && Math.abs(b.z - z) < 10 && Math.abs(b.y - y) < 2.4) { const q = hullOff(b, x, z), way = face === null || q > reach ? 0 : 0.5 * (1 - Math.cos(Math.atan2(b.x - x, b.z - z) - face)); if (q < reach && q + way < d) { d = q + way; best = b; } }      // between two, the one you look at
    if (best) { const b = best, deck = b.kind === 'lobster'; return { name: theOne(b), wet: true, say: swim ? `climbs aboard ${theOne(b).replace(/^The/, 'the')}` : deck ? `hops aboard ${theOne(b).replace(/^The/, 'the')}` : `takes ${theOne(b).replace(/^The/, 'the')} out`, go: () => { if (swim) { sound.splash(); water?.splash?.(x, b.y, z, 0.3); } deck ? aboard(b, p) : begin(b); } }; }
    if (!swim) return null;
    if (!(Math.hypot(seen.x - x, seen.z - z) < 0.35)) seen = { x, z, up: upOnto(x, z, pieceAt(x, z)?.y ?? y, 2.4) };
    const up = seen.up; return up && { name: 'Out of the water', wet: true, out: true, say: up.dock ? 'climbs up onto the dock' : 'climbs out', go: () => { sound.splash(); water?.splash?.(x, pieceAt(x, z)?.y ?? y, z, 0.35); activities.climb(up, { T: 0.7, hop: 0.35 }); } };
  }
  function fromDeck(b, at) {
    if (!at) return; if (bikeOn === b) { bikeOn = null; activities.parkAt(bikeSpot(at)); }
    activities.climb(at, { T: 0.6, hop: 0.5 });
  }
  let begin = start;                                     // main.js clears a run or a race away first (`begins`)

  let standing = null, lastLit = -1;
  const Mx = new THREE.Matrix4();
  const B = {
    // Those that test(home) says have run out of water are gone, their decks with them, and their traps' floats lie where the bottom is (Story mode's dry July).
    // keep(test): those that test(home) says are not there just now (Story mode: year/fleet.js), looked at once a second as the ice is.
    keep(test) { held = test; for (const b of boats) b.slowly = 0; },
    // A scene has the world: nobody is in one, and the bike is not lying in it.
    rest() { if (cur || bikeOn) B.abandon(); },
    strand(test, bed) { aground = test; for (const b of boats) b.slowly = 0; bottom = bed; },
    on: () => !!cur, dunk, boat: () => cur, boats, traps, docks, wake, offer, start: b => begin(b), begins(f) { begin = b => f(b); }, get bikeOn() { return bikeOn; }, choices, chat, standing: () => standing,
    set(b) { return start(b); }, smokeAt: () => smoke, yaw: () => yaw, name: () => cur ? theOne(cur) : '',
    // Beside them on the bike, stopped: [{ name, label, note, go }], the nearest first.
    here(x, z) {
      return boats.filter(b => free(b) && Math.abs(b.x - x) < 10 && Math.abs(b.z - z) < 10 && Math.abs(b.y - bike.y) < 2.6 && hullOff(b, x, z) < REACH + 0.4).sort((a, b) => hullOff(a, x, z) - hullOff(b, x, z)).map(b => { const n = theOne(b).replace(/^The/, 'the'); return b.kind === 'lobster' ? { name: theOne(b), label: `hop aboard ${n}`, note: 'Take the wheel, and the bike comes along', go: () => { if (activities.hopOff(true)) aboard(b, { x: bike.x, z: bike.z }); } }
        : { name: theOne(b), label: `take ${n} out`, note: MOTORS[b.kind].carries ? 'The bike comes along' : 'The bike waits here', go: () => begin(b) }; });
    },
    action() { const c = choices()[0]; if (c) c.go(); else if (cur && !job) toast('Ease off and let it slow down first.', 2); return !!c; },
    // Taken somewhere else (fast travel, back to a path): everything as it was, the boat back at its dock.
    abandon() { if (cur) { const { b } = off(); bikeOn = null; activities.fromHorse(left, null); home(b); } else if (bikeOn) { bikeOn = null; Object.assign(bike, { lean: 0, onStand: false }); } wake.clear(); },
    doing: () => { const b = cur; if (!b) return ''; if (job) return 'hauling'; if (b.up > 0.05) return 'air'; if (nearEdge(b)) return 'the current sets you back in'; return b.on !== 'water' ? { ice: 'over the ice', wetsand: 'over the flats', mud: 'over the mud', bank: 'over the bank' }[b.on] : b.u < -0.5 ? 'going astern' : Math.abs(b.u) < 0.5 ? 'idling' : (b.plane ?? 0) > 0.6 ? 'up on the plane' : 'under way'; },
    fishSpot: () => cur && canLeave(cur) && cur.on === 'water' && cur.kind !== 'lobster' ? { x: cur.x, z: cur.z, yaw: cur.heading, piece: cur.piece ?? pieceAt(cur.x, cur.z), body: (cur.piece ?? pieceAt(cur.x, cur.z))?.body, boat: true, seat: cur.y + (cur.kind === 'airboat' ? 1.95 : 1.15) } : null,

    // One frame at the tiller. input: { throttle, steer (right positive), hop, lookX, lookY, hand }. Returns { tricks }.
    frame(dt, input) {
      const b = cur, tricks = [], T = tally(), K = MOTORS[b.kind]; hand = input.hand ?? null; t += 0;
      if (locked && !input.hop) locked = false;
      const lx = input.lookX || 0, ly = input.lookY || 0; look$ = wrap(look$ - lx * 2.6 * dt - mx * 0.0024); tip = clamp(tip + ly * 1.5 * dt - my * 0.0018, -0.6, 0.55); idle = lx || ly || mx || my ? 0 : idle + dt; mx = my = 0;
      if (gone && (gone.t += dt / 0.55) >= 1) gone = null;
      const busy = !!gone || !!job; b.steer$ = (b.steer$ ?? 0) + ((busy ? 0 : input.steer) - (b.steer$ ?? 0)) * Math.min(1, dt * 7);
      const others = [...boats.filter(o => o !== b && !o.hide && Math.abs(o.x - b.x) < 30 && Math.abs(o.z - b.z) < 30), ...sails().filter(n => Math.abs(n.x - b.x) < 30 && Math.abs(n.z - b.z) < 30).map(n => ({ x: n.x, z: n.z, heading: n.heading, len: BOATS.sail.len, beam: BOATS.sail.beam })), ...fixed];
      const x0 = b.x, z0 = b.z, ev = stepMotor(b, { throttle: busy ? 0 : input.throttle, steer: busy ? 0 : input.steer, hop: !busy && !locked && input.hop }, dt, { others, chop: clamp(Math.hypot(...(bike.wind ?? [2, 0])) / 9, 0.15, 1), wake: wake.height });
      T.motored += Math.hypot(b.x - x0, b.z - z0); b.surf = b.on;
      if (job) hauling(dt);
      let out = 0;
      for (const e of ev) {
        if (e.kind === 'bump') { sound.bonk?.(); sound.plop?.(0.5 * e.hard); rumble(0.3 + 0.7 * e.hard, 0.4, 130); shake = Math.max(shake, 0.25 * e.hard); }
        if (e.kind === 'scrape' && Math.random() < dt * 5) rumble(0.15, 0.25, 50);
        if (e.kind === 'hop') { sound.whoosh?.(); rumble(0.2, 0.4, 70); spray(b, 10, 1); }
        if (e.kind === 'land') { sound.splash(); rumble(0.3 + 0.7 * e.hard, 0.4, 130); kick = Math.max(kick, 0.35 * e.hard); spray(b, 16, 1.4); if (e.air > 0.9) tricks.push([1, `Big air, ${e.air.toFixed(1)} s!`]); if (e.round > 5.4) tricks.push([1, 'Jet ski 360!']); else if (e.round > 2.6 && e.round < 3.7) tricks.push([1, 'Jet ski 180!']); }
        if (e.kind === 'thrown') out = Math.max(out, e.hard);
      }
      const v = Math.hypot(b.vx, b.vz), go = Math.abs(b.throttle), wet = b.on === 'water' && b.up < 0.05;
      // The wake: laid from the stern, wide and white as it climbs onto the plane and thinner on it. Spray off the bow, and behind the jet.
      const st = b.g.userData.stern ?? -K.len / 2, [sx, sz] = outOf(b, 0, st);
      if (wet && v > 0.8) wake.lay(sx, sz, b.y, Math.atan2(b.vx, b.vz), K.beam * 0.42, clamp((v - 0.6) / 6, 0, 1) * (b.kind === 'lobster' ? 0.9 : 1 - 0.3 * (b.plane ?? 0))); else wake.lay(sx, sz, b.y, b.heading, 0, 0);
      if (wet && v > 4) { const n = v / 9 * (1 + 1.6 * Math.abs(b.slip) / 5) * dt * 34; for (let k = Math.random() < n % 1 ? Math.floor(n) + 1 : Math.floor(n); k > 0; k--) { const side = Math.random() < 0.5 ? -1 : 1, fw = b.kind === 'lobster' ? 0.4 : 0.12, [x, z] = outOf(b, side * K.beam * 0.46, K.len * (fw - 0.25 * Math.random())), o = 0.8 + 0.12 * v * Math.random(), s = Math.sin(b.heading), c = Math.cos(b.heading); wake.drop(x, b.y + 0.06, z, c * side * o + b.vx * 0.55, 0.7 + 0.11 * v * Math.random(), -s * side * o + b.vz * 0.55); } }
      if (wet && go > 0.4 && (b.kind === 'jetski' || b.kind === 'skiff') && Math.random() < dt * 30 * go) { const s = Math.sin(b.heading), c = Math.cos(b.heading), r = b.kind === 'jetski' ? 1 : 0.4; wake.drop(sx, b.y + 0.12, sz, -s * 2 * r + (Math.random() - 0.5), (1 + 1.6 * Math.random()) * r, -c * 2 * r + (Math.random() - 0.5)); }
      const rev = 0.22 + 0.5 * go + 0.28 * clamp(v / K.top, 0, 1) + (b.up > 0.05 ? 0.18 : 0); sound.engine?.(b.kind, rev, 0.35 + 0.65 * go); sound.hull?.(b.on === 'water' ? v * 0.5 : 0);
      write();
      if (out) { thrown(out); return { tricks: [] }; }
      if ((nearAt -= dt) <= 0) { nearAt = 0.2; near = choices(); }
      return { tricks };
    },
    prompt: () => near[0]?.label ?? '',
    draw(dt, firstPerson) {
      const b = cur; if (!b) return; draw(b, dt); if (bikeOn === b) layBike(b);
      const s = b.g.userData.seat, e = gone ? 1 - (1 - gone.t) ** 2 : 1, a = 1 - e, [r, l] = POSE[b.kind], turn = (b.steer$ ?? 0), busy = hand && hand.what;
      // Over the side and into the seat; then leaning into what it does.
      const hands = b.kind === 'jetski' ? [busy ? null : [r[0], r[1], r[2] + 0.1 * turn], [l[0], l[1], l[2] - 0.1 * turn]] : b.kind === 'skiff' ? [null, [l[0] + 0.1 * turn, l[1], l[2]]] : b.kind === 'airboat' ? [null, [l[0], l[1], l[2] - 0.12 * turn]] : [null, l];
      if (aimed) { hands[0] = aimed.hands[0]; hands[1] = aimed.hands[1]; }   // both on what you are shooting with (mounted.js)
      live(pilot, dt, { x: s.x + (gone ? gone.u * a : 0), y: s.y + (gone ? gone.y * a + 0.45 * Math.sin(Math.PI * gone.t) : 0), z: s.z + (gone ? gone.v * a : 0), face: aimed ? aimed.turn : 0, glide: true, look: aimed ? [s.x + 10 * Math.sin(aimed.rel), s.y + 1.2, s.z + 10 * Math.cos(aimed.rel)] : Math.abs(look$) > 0.3 ? [s.x + 10 * Math.sin(look$), s.y + 1.4, s.z + 10 * Math.cos(look$)] : [s.x - 3 * turn, s.y + 1.2, s.z + 10],
        ...(s.stand ? { sit: 0, rest: 1 } : { sit: gone && gone.t < 0.35 ? 0 : 1, seat: s.seat, feet: s.feet, apart: s.apart }), hands: gone ? undefined : hands, ...(busy ? { sesh: { hold: hand.what, id: hand.id, left: hand.left }, lift: hand.lift ?? 0 } : null) });
      pilot.visible = true; smoke = null;
      if (busy && hand.what === 'smoke' && pilot.userData.held.k > 0.9) { b.g.updateMatrixWorld(true); const q = lips(pilot); smoke = { tip: q.tip, mouth: q.mouth, vel: [b.vx, 0, b.vz], dir: q.dir.applyAxisAngle(UP, b.heading) }; }
      if (firstPerson) noHead(pilot);
      if (aimed?.first) noArms(pilot);
    },
    // For shooting from it (mounted.js): not while climbing in or hauling a trap. The hands are kept as the boat has them, since it has moved on by the next time it is drawn.
    mount: () => cur && pilot && !gone && !job ? { kind: 'motor', how: 'motor', facing: cur.heading, speed: Math.hypot(cur.vx, cur.vz), look: to => { look$ = wrap(to - cur.heading); idle = 0; },
      eye: v => pilot.localToWorld(v.copy(pilot.userData.life.mouthAt)).setY(v.y + 0.09),
      hold(H) {
        if (!H || !cur) { aimed = null; return; } const rest = pilot.userData.life.hands, turn = H.twist * H.k * (cur.kind === 'jetski' ? 0.35 : 0.8);      // astride, less of you comes round
        aimed = { hands: H.hands.map((h, i) => { const q = pilot.worldToLocal(V(...h)); return (rest[i] ? q.lerp(rest[i], 1 - H.k) : q).toArray(); }), turn, rel: wrap(H.yaw - cur.heading), first: H.first };
      } } : null,
    // Behind it, swinging round after it; or from your own eyes.
    view(dt, firstPerson) {
      const b = cur; if (!b) return; const K = MOTORS[b.kind], v = Math.hypot(b.vx, b.vz), fast = clamp(v / K.top, 0, 1); kick *= Math.exp(-7 * dt); shake *= Math.exp(-6 * dt);
      if (idle > 1.2 && v > 1) look$ *= Math.exp(-1.5 * dt);           // left alone, the view goes back to straight ahead
      const want = b.heading + look$, k = 1 - Math.exp(-(firstPerson ? 14 : idle < 0.3 ? 14 : 3.4) * dt); yaw = wrap(yaw + wrap(want - yaw) * k);
      const fx = Math.sin(yaw), fz = Math.cos(yaw), run = b.kind === 'jetski' ? 14 : 9;
      if (firstPerson) {
        pilot.updateMatrixWorld(true); const eye = pilot.localToWorld(pilot.userData.life.mouthAt.clone().add(V(0, 0.09, -0.02))), p = clamp(tip - LOOK[b.kind], -1.1, 0.7);
        camera.position.copy(eye); camera.position.y -= 0.4 * kick; camera.lookAt(eye.x + fx * Math.cos(p), camera.position.y + Math.sin(p), eye.z + fz * Math.cos(p)); setFov(70 + run * 0.7 * fast, dt * 3); return;
      }
      const [back, up] = VIEW[b.kind], far = back * (1 + 0.16 * fast), high = up - tip * far * 0.75, at = V(b.x - fx * far, b.y + clamp(high, 0.7, far) + (b.up ?? 0) * 0.45, b.z - fz * far);
      at.y = Math.max(at.y, world.height(at.x, at.z, false) + 0.9, b.y + 0.7);
      if (fresh || camera.position.distanceTo(at) > 40) { camera.position.copy(at); yaw = wrap(want); fresh = false; }
      else { const q = 1 - Math.exp(-9 * dt); camera.position.x += (at.x - camera.position.x) * (1 - Math.exp(-13 * dt)); camera.position.z += (at.z - camera.position.z) * (1 - Math.exp(-13 * dt)); camera.position.y += (at.y - camera.position.y) * q; }
      camera.lookAt(b.x + fx * 2.5, b.y + (b.kind === 'lobster' ? 1.8 : 1.05) + (b.up ?? 0) * 0.6 - kick * 0.4 + shake * 0.3 * Math.sin(t * 40), b.z + fz * 2.5); setFov(58 + run * fast, dt * 3);
    },

    // ---- Every frame, however you go about. p: { x, y, z }, where you are; dark: 0 to 1; frozen(piece): whether that water is ice. ----
    world(dt, p, dark, afoot, frozen = () => false) {
      t += dt; wake.frame(dt, 1 - 0.8 * dark);
      if (cur && cur.kind !== 'airboat' && cur.piece && !activities.angling?.() && frozen(cur.piece)) { B.abandon(); toast('The ice is coming in. You get the boat back to its dock just ahead of it.', 5); }
      if (standing && standing !== cur && !afoot) standing = null; if (afoot && p.y !== undefined) standing = deckAt(p.x, p.z, p.y);
      for (const b of boats) if (b.g) b.g.userData.lights.visible = dark > 0.4;
      for (const d of docks) { const far = Math.hypot(d.M.x - p.x, d.M.z - p.z); if (!d.g && far < SEEN) { d.g = dockMesh(d.M, null, dark); scene.add(d.g); } if (d.g) { d.g.visible = far < SEEN; const G = d.g.userData.glow; if (G) G.visible = dark > 0.4; } }
      for (const b of boats) {
        if (b === cur) continue;
        if ((b.slowly = (b.slowly ?? Math.random()) - dt) <= 0) { b.slowly = 1; const q = pieceAt(b.x, b.z) ?? b.piece; b.piece = q; b.hide = !!held?.(b.home) || !!aground?.(b.home) || !!q && b.kind !== 'airboat' && frozen(q); if (q || b.on !== 'water') { const y = b.on === 'water' ? q.y : Math.max(q?.y ?? -1e9, world.height(b.x, b.z) + 0.08); if (Math.abs(y - b.y) > 0.001 && standing !== b) { b.y += b.hide || Math.abs(y - b.y) > 0.5 ? y - b.y : clamp(y - b.y, -0.05, 0.05); if (b.seats) place(b); } } }
        const far = Math.hypot(b.x - p.x, b.z - p.z);
        if (b.moved && far > HOME) home(b);
        if (b.g) b.g.visible = far < SEEN && !b.hide; if (far > SEEN || b.hide) continue;
        if (!b.g || far < 140) draw(b, dt, far < 60);
        if (b.kind === 'lobster') { const nigh = far < FOLK; if (b.crew) for (const m of b.crew.folk) m.visible = nigh; if (nigh) crewFrame(b, dt, p); }
      }
      if (cur?.kind === 'lobster') crewFrame(cur, dt, { x: outOf(cur, LOBSTER.helm.u, LOBSTER.helm.v)[0], y: cur.y + SOLE, z: outOf(cur, LOBSTER.helm.u, LOBSTER.helm.v)[1] });
      // Its floats, bobbing; one just hauled lies on its side a while.
      if (float && bottom && (sunk -= dt) <= 0) { sunk = 1; for (const q of traps) { q.dry = aground(q); q.y = q.dry ? bottom(q.x, q.z) : pieceAt(q.x, q.z)?.y ?? q.y; } }
      if (float) { let any = false; traps.forEach((q, i) => { if (Math.abs(q.x - p.x) + Math.abs(q.z - p.z) < 500) any = true; Mx.makeRotationFromEuler(E.set(0.12 * Math.sin(t * 1.3 + i), i, 0.12 * Math.sin(t * 1.1 + i * 2))); Mx.setPosition(q.x, q.y + (q.dry ? 0 : 0.03 * Math.sin(t * 1.6 + i * 1.7)), q.z); float.setMatrixAt(i, Mx); }); float.visible = any; if (any) float.instanceMatrix.needsUpdate = true; }
      // The bike lying in a boat you are not driving. Called to you, it is out of it; got on somehow while it lies there, you are both back ashore.
      if (bikeOn && bikeOn !== cur && !cur) {
        if (laid && Math.hypot(bike.x - laid.x, bike.z - laid.z) > 0.6) bikeOn = null;
        else if (!afoot && !activities.busy()) { bikeOn = null; const at = ashoreAt ?? { x: bikeOn$home().x, z: bikeOn$home().z, heading: 0 }; Object.assign(bike, at, { y: world.height(at.x, at.z), lean: 0, onStand: false, vx: 0, vy: 0, vz: 0 }); land(); toast('Back ashore with the bike.', 2.5); }
        else if (bikeOn.g) { const q = layBike(bikeOn); Object.assign(bike, { x: q.x, z: q.z, y: q.y, heading: q.heading, lean: q.lean, onStand: false }); }
      }
    },
  };
  const E = new THREE.Euler(), bikeOn$home = () => { const M = MARINAS[0]; return { x: M.start[0], z: M.start[1] }; };
  function spray(b, n, k) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, [x, z] = outOf(b, Math.cos(a) * b.beam * 0.5, Math.sin(a) * b.len * 0.4); wake.drop(x, b.y + 0.08, z, Math.sin(a + b.heading) * 1.4 * k + b.vx * 0.4, (1 + 1.4 * Math.random()) * k, Math.cos(a + b.heading) * 1.4 * k + b.vz * 0.4); } }
  function home(b) { const h = b.home; Object.assign(b, { x: h.x, z: h.z, heading: h.heading, vx: 0, vz: 0, u: 0, slip: 0, up: 0, vy: 0, pitch: 0, roll: 0, moved: false, piece: null, step: h.tied && b.kind === 'lobster' ? b.step0 : 0, on: h.on ?? 'water' }); b.y = h.on ? h.y : pieceAt(h.x, h.z)?.y ?? h.y; if (b.seats) place(b); }
  for (const b of boats) b.step0 = b.step;
  return B;
}
