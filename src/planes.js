// The planes in the game (docs/planes.md): plane.js has how they fly, planeland.js what is under them and where they wait, planeMesh.js how they look. They fly in flying.js's frame, handed to it
// by `flying.craft`, so everything that knows you are in the air under a glider or in the helicopter knows it of these. As in the helicopter, `bike` is kept where it is lashed to the hull.
import * as THREE from 'three';
import * as world from './world.js';
import { CRAFT, createPlane, stepPlane, flyAway, carry } from './plane.js';
import { over, MOORINGS, ashore, RUNS, clearing } from './planeland.js';
import { sky } from './planesky.js';
import { planeMesh, LIVERIES, PAINT } from './planeMesh.js';
import { createWake } from './motorMesh.js';
import { createWash } from './heliMesh.js';
import { person, live } from './peopleMesh.js';
import { shown, shownBody } from './showing.js';
import * as US from './units.js';
import { fit, toward } from './viewroom.js';

export const NAMES = Object.fromEntries(Object.entries(CRAFT).map(([k, c]) => [k, c.name.replace(/^T/, 't')]));       // Claude's names
const WHAT = { sea: 'a seaplane', land: 'a plane on fat tires', quill: 'a little glider that goes straight up', brevet: 'a fast two-seater that goes straight up', dropper: 'a seaplane that goes straight up', whip: 'a swallow of a stunt plane that points its engines', adjuster: 'a gull-winged two-ended thing that points its engines', flatpedal: 'a flying platform' };
// What you flew with the stick free (plane.js): where it is counted, its name, and what is said the first time.
const TRICKS = { loop: ['loops', 'Loop', 'Right over the top. Your first loop.'], under: ['unders', 'Outside loop', 'Over the front and round. An outside loop.'], barrel: ['rolls', 'Barrel roll', 'Once round. The bike held on.'], cobra: ['cobras', 'Cobra', 'A cobra: nose up, still going the way you were.'], spin: ['spins', 'Flat spin', 'Spun it flat, and flew out of it.'], flip: ['flips', 'Flip', 'Over and back on your feet.'] };
const SEEN = 480, REACH = 8, DRAFT = 0.36, HIGH = 45;                    // m drawn to, boarded from, how deep the hull sits, and the least height to jump from
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createPlanes({ scene, camera, bike, state, sound, toast, setRider, bikeMesh, poseBike, who, save, putBike, afoot, landed = () => {}, leap = () => false, open = () => true, moored = () => true, has = () => true, day = () => 1, light, snow = () => 0 }) {
  const log = () => (state.glides ??= { n: 0, far: 0, long: 0, spot: 0 }).plane ??= { n: 0, far: 0, loops: 0, rolls: 0, jumps: 0 };
  const fresh0 = (kind, at) => { const g = over(at.x, at.z); return createPlane(at.x, at.z, g.low ?? g.y, at.heading, g.kind === 'water' ? 'water' : 'land', kind); };
  const wash = createWash(scene, world, light);
  // Every plane there is: { home, p, kind, livery, m (its mesh, once seen), spin, away }. away: flying itself home, nobody aboard.
  const fleet = [], wake = createWake(scene);
  const park = (kind, at, livery) => { const p = fresh0(kind, at), c = { kind, livery, home: { ...at }, p, m: null, spin: 0, a: 0, wet: 0, away: false }; fleet.push(c); return c; };
  if (moored()) MOORINGS.forEach((q, i) => park(q.kind, q, PAINT[q.kind] ?? LIVERIES[(i + world.WORKSHOPS.length) % LIVERIES.length]).moor = q);
  // has(mooring), and has(null) for the drone lift: whether it is there at all just now (Story mode: year/fleet.js), looked at once a second. One somebody else parked always is.
  let looked = 0, drone = has(null); const look = () => { looked = 1; drone = has(null); for (const c of fleet) if (c.moor) c.out = c !== cur && !has(c.moor); };
  // The drone lift: one drone, which flies in when you come to rest at the foot of a run, takes you up it by itself or is flown, and goes when you ride off. taking: where it is taking you, while it has the stick.
  let lifter = null, wait = 0, taking = null;
  const comes = (run, spot) => { const heading = Math.atan2(run.top[0] - spot.x, run.top[1] - spot.z), at = { ...spot, heading }; lifter ??= { kind: 'flatpedal', livery: PAINT.flatpedal, home: at, m: null, spin: 0, a: 0, wet: 0, away: false, lift: true };
    Object.assign(lifter, { home: at, run, p: fresh0('flatpedal', at), t: 0, going: false, spin: 1 }); lifter.at = [lifter.p.x, lifter.p.y, lifter.p.z]; fleet.push(lifter); };
  const goes = () => { if (!lifter.going) Object.assign(lifter, { going: true, t: 0, at: [lifter.p.x, lifter.p.y, lifter.p.z] }); }, coming = c => c.lift && (c.going || c.t < 3.5);
  function lifts(dt) {
    const c = lifter, here = c && fleet.includes(c), v = Math.hypot(bike.vx, bike.vz);
    if (cur) return;
    if (!here) {
      const run = open() && moored() && drone && !afoot() && v < 4 && RUNS.find(r => Math.hypot(r.foot[0] - bike.x, r.foot[1] - bike.z) < 28);
      wait = run ? wait + dt : 0; if (wait < 0.8) return;
      wait = -4; const spot = clearing(bike.x, bike.z, 5, 14) ?? clearing(...run.foot); if (spot) comes(run, spot);
      return;
    }
    c.t += dt; const h = c.p.heading, k = c.going ? Math.min(1, c.t / 5) : 1 - Math.min(1, c.t / 3.5), far = 55 * k * k, y = 42 * k * k;       // down out of the sky from up the hill, and off back there
    if (c.going || c.t < 3.6) { c.p.on = null; c.p.x = c.at[0] + Math.sin(h) * far; c.p.z = c.at[2] + Math.cos(h) * far; c.p.y = c.at[1] + y; if (!c.going && k <= 0) { Object.assign(c.p, { on: 'land', y: c.at[1] }); sound.land?.(0.2); } }
    if (c.going && k >= 1) { fleet.splice(fleet.indexOf(c), 1); if (c.m) c.m.body.visible = false; }
    else if (!c.going && c.t > 3.6 && Math.hypot(c.p.x - (afoot() ?? bike).x, c.p.z - (afoot() ?? bike).z) > 40) goes();
  }
  let cur = null, told = {}, pilot = null, pilotKey = '', camYaw = 0, swing = 0, tilt = 0, tip = 0, lift = 0, roll = 0, wild = 0, shake = 0, from = null, spray = 0, fresh = true;
  shownBody(() => cur && pilot);
  const cue = document.createElement('div');
  cue.className = 'lowcue'; cue.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);color:#fff;font:600 14px system-ui;text-shadow:0 1px 3px #000;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5';
  document.body.appendChild(cue);
  const Q = new THREE.Vector3(), M = new THREE.Matrix4(), S = new THREE.Vector3(), N = new THREE.Matrix4();
  const mesh = c => { if (!c.m) { c.m = planeMesh(c.kind, c.livery); scene.add(shown(c.m.body)); } return c.m; };
  // The bike lashed along the hull, stood up.
  let bikeAt = null, bikeOf = null;
  function lash() {
    const m = bikeMesh();
    if (bikeOf !== m) {
      bikeOf = m; const keep = [m.position.clone(), m.quaternion.clone()], b = new THREE.Box3(), part = new THREE.Box3();
      m.position.set(0, 0, 0); m.quaternion.identity(); m.updateMatrixWorld(true);
      m.traverseVisible(o => { if (o.geometry) { o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); b.union(part.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
      m.position.copy(keep[0]); m.quaternion.copy(keep[1]);
      bikeAt = [-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2];
    }
    const at = cur.m.bike;
    if (cur.m.across) return N.makeRotationY(Math.PI / 2).setPosition(at[0] + bikeAt[2], at[1] + bikeAt[1], at[2] - bikeAt[0]);      // stood across the back
    return N.makeTranslation(at[0] + bikeAt[0], at[1] + bikeAt[1], at[2] + bikeAt[2]);
  }
  function dress() {
    const w = who(), k = JSON.stringify(w ?? null);
    if (!pilot || k !== pilotKey) { pilot?.removeFromParent(); pilotKey = k; pilot = person(w); }
    cur.m.body.add(pilot);
  }
  function start(c) {
    if (cur || c.away || coming(c)) return false;
    const top = c.lift && Math.hypot(c.run.top[0] - c.p.x, c.run.top[1] - c.p.z) > 60 && (clearing(...c.run.top, 0) ?? null); taking = top || null;
    cur = c; mesh(c); c.m.body.visible = true; dress(); setRider(false);
    shade(c, true); hold(c, false);
    from = [c.p.x, c.p.z]; Object.assign(c.p, { t: 0, dist: 0, top: c.p.y, v: 0, events: [] }); told = {};
    camYaw = c.p.heading; swing = tilt = tip = shake = roll = wild = 0; fresh = true;
    cue.style.display = 'block'; sound.engineOn?.('plane');
    const n = log().n, C = CRAFT[c.kind];
    if (c.p.on) toast(taking ? `It takes you up ${c.run.n} by itself. Take the stick to fly it.` : C.drone ? 'Hold on to the bars. Climb to lift off.' : C.hover ? `Aboard ${NAMES[c.kind]}. Climb, straight up, then switch to the wings and go.` : n < 2 ? c.kind === 'sea' && c.p.on === 'water' ? 'Give it the power and let it run out over the water. It lifts off by itself.' : 'Give it the power and hold it straight. It lifts off by itself.' : `Aboard ${NAMES[c.kind]}, the bike along the side.`, 6);
    return true;
  }
  // Parked on land with its rotor stopped, it lies as it did: laid again only once it has been moved.
  const settled = c => { const p = c.p, was = c.laid, rest = p.on === 'land' && !c.away && !c.lift && !coming(c) && c.spin < 0.005 && c.wet < 0.005 && c.gear > 0.995 && !p.v;
    if (rest && was && was[0] === p.x && was[1] === p.z && was[2] === p.heading && was[3] === c.m) return true;
    c.laid = rest ? [p.x, p.z, p.heading, c.m] : null; return false; };
  // And while it rests none of its dozen or two parts is placed again.
  const hold = (c, yes) => { if (!!c.held === yes) return; c.held = yes; const { body } = c.m; if (yes) { body.updateMatrixWorld(true); body.updateMatrixWorld = () => {}; } else delete body.updateMatrixWorld; };
  // Parked farther off than 30 m, only its body and wings throw a shadow, not each hoop, fan and wheel (five parked by the start were 36 shadow draws a frame).
  const shade = (c, all) => { if (c.shade === all) return; c.shade = all; const { body } = c.m; body.traverse(o => { if (o.isMesh && !o.material.transparent) { o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); o.castShadow = all || o.geometry.boundingSphere.radius > 2; } }); };
  // As it lies: where it is and how it is turned, the hull down in the water, the wheels out for land.
  function lay(c, dt, now) {
    const { p, m } = c, wet = p.on === 'water', still = wet ? Math.max(0, 1 - Math.abs(p.v) / 8) : 0, bob = still * Math.sin(now / 900 + c.home.x);
    c.wet = ease(c.wet, wet ? 1 : 0, 6, dt); c.gear = ease(c.gear ?? 1, p.on === 'land' || !p.on && c.kind === 'sea' && over(p.x, p.z, p.y).kind === 'land' && p.y - over(p.x, p.z, p.y).y < 25 ? 1 : 0, 2.5, dt);
    m.wheels(c.gear);
    m.body.position.set(p.x, p.y - (CRAFT[c.kind].water ? DRAFT : 0) * c.wet * (1 - 0.5 * clamp((p.v - 6) / 10, 0, 1)) + 0.05 * bob, p.z);
    const tail = c.kind === 'land' && p.on ? 0.1 * (1 - clamp(p.v / 14, 0, 1)) : 0;                  // the Tailwind sits on its tail until it is rolling
    m.body.quaternion.set(...p.q); m.body.rotateX(0.012 * bob - tail); m.body.rotateZ(0.02 * still * Math.sin(now / 1300));
    if (p.on && CRAFT[c.kind].hover && !wet) { const q = lie(p); m.body.rotation.set(-q[0], p.heading, q[1], 'YXZ'); }
    m.tilt?.(p.tilt); m.stick?.(-p.spin[0], p.spin[1], p.spin[2]);
    c.spin = ease(c.spin, c === cur || c.away || c.lift ? 0.45 + 0.55 * p.power : 0, c === cur ? 1.6 : 0.7, dt);
    c.a += dt * (2 + 60 * c.spin) * (c.spin > 0.01 ? 1 : 0); m.turn(c.a, c.spin);
  }
  // Stood on its skids or wheels it lies as the ground does.
  const lie = p => { const s = Math.sin(p.heading), c = Math.cos(p.heading), h = (f, r) => world.height(p.x + s * f - c * r, p.z + c * f + s * r), cap = v => clamp(v, -0.3, 0.3); return [cap(Math.atan2(h(1.1, 0) - h(-1.1, 0), 2.2)), cap(Math.atan2(h(0, -0.8) - h(0, 0.8), 1.6))]; };
  function frame(dt, input, now) {
    dt = Math.min(dt, 0.05);
    const c = cur, p = c.p, was = p.on, C = CRAFT[c.kind];
    // Two steps at a slow frame, so a dropped frame doesn't change how it flies.
    const n = dt > 0.025 ? 2 : 1, ev = [];
    if (taking && (Math.abs(input.pitch) + Math.abs(input.roll) + Math.abs(input.up) > 0.4 || input.free || input.swap)) { taking = null; input = { ...input, free: false }; toast('You have it.', 2); }
    else if (!taking && c.lift && input.swap && !p.on) { const t = clearing(...c.run.top, 0); if (t) { taking = t; toast('It has it. Sit back.', 2); } }
    let there = false;
    for (let i = 0; i < n; i++) { if (taking) there = carry(p, dt / n, taking, over, { half: world.HALF }) || there; else stepPlane(p, dt / n, { pitch: input.pitch, roll: input.roll, power: input.up, side: input.side, free: input.free, swap: input.swap && !i, turn: C.drone ? clamp((input.lookX || 0) + (input.side || 0), -1, 1) : 0 }, over, { half: world.HALF, wind: sky?.wind }); ev.push(...p.events); }
    for (const e of ev) happened(e, input);
    if (taking && there) { const n = c.run.n; taking = null; action(); toast(`Top of ${n}. Down you go.`, 4); return; }      // it sets you down there, on the bike
    lay(c, dt, now);
    const m = c.m; m.body.updateMatrix(); M.multiplyMatrices(m.body.matrix, lash());
    const b = bikeMesh(); Object.assign(bike, { x: M.elements[12], y: M.elements[13], z: M.elements[14], heading: p.heading, lean: 0, pitch: 0, wheelie: 0, nose: 0, vx: 0, vy: 0, vz: 0, onStand: false, foot: 0 });
    poseBike(b, bike); M.decompose(b.position, b.quaternion, S);
    if (C.drone) bike.heading = p.heading;
    // You at the stick: leaning with it, looking into the turn and over the side when you look round.
    const [x, y, z] = m.seat, look = swing * 0.8 + p.bank * 0.5, item = input.hand;
    pilot.visible = true;
    if (m.stands) live(pilot, dt, { x, y, z, face: 0, glide: true, bend: 0.12, look: [x - 6 * Math.sin(look), y + 1.4, z + 6 * Math.cos(look)], hands: [item?.what ? null : [-0.41, 1.06, 0.36], [0.41, 1.06, 0.36]], ...(item?.what ? { sesh: { hold: item.what, id: item.id, left: item.left }, lift: item.lift ?? 0 } : null) });
    else live(pilot, dt, { x, y, z, face: 0, glide: true, sit: 1, seat: 0.4, feet: [0.55, 0.3], look: [x - 10 * Math.sin(look), y + 1.2 + (tilt - p.path * 0.5) * 3, z + 10 * Math.cos(look)], hands: [item?.what ? null : [-0.03 - 0.1 * p.bank, 0.66, 0.36], [0.24, 0.6, 0.3 + 0.12 * p.power]], ...(item?.what ? { sesh: { hold: item.what, id: item.id, left: item.left }, lift: item.lift ?? 0 } : null) });
    // Heard: the engine by the power, the air by the speed; felt: the water under it.
    const top = C.fast ?? 40; sound.engine?.('plane', clamp(0.2 + 0.55 * p.power + 0.25 * p.v / top + (C.drone ? 0.2 : 0), 0, 1), (0.35 + 0.65 * p.power) * (C.hover ? 0.7 : 1));
    if (C.hover) { sound.rotor?.(0.75 * c.spin * (1 - 0.8 * p.tilt), 10, 0); wash.step(dt, p, Math.min(1, c.spin + 0.3) * (1 - p.tilt), snow()); }
    if (!p.on) sound.air?.(p.v * 0.62, { path: p.path, bank: p.bank });
    water(dt, p, input);
    view(dt, p, input);
    words(p, input);
    if (was && !p.on) from = [p.x, p.z];
  }
  function happened(e, input) {
    const L = log();
    if (e === 'splash') { sound.splash?.(); shake = 0.25; input.jolt?.(0.35, 0.4, 180); burst(cur.p, 26); }
    if (e === 'down') { sound.land?.(0.4); shake = 0.2; input.jolt?.(0.4, 0.2, 140); }
    if (e === 'splash' || e === 'down') { L.n++; L.far = Math.max(L.far, Math.round(Math.hypot(cur.p.x - from[0], cur.p.z - from[1]))); if (L.n === 1) { state.caps += 3; sound.coin?.(); toast('Down in one piece · +3 caps for a first landing', 5); } save(); }
    if (e === 'skip') { sound.splash?.(); shake = 0.25; input.jolt?.(0.4, 0.3, 140); if (over(cur.p.x, cur.p.z).kind === 'water') burst(cur.p, 18); }
    if (e === 'hover' || e === 'wing') { sound.unfurl?.(); input.jolt?.(0.15, 0.3, 200); told[e] = (told[e] ?? 0) + 1; }
    if (e === 'brush') { sound.gust?.(0.8); sound.whoosh?.(); shake = 0.5; input.jolt?.(0.7, 0.5, 220); }
    if (e === 'bump') { sound.land?.(0.9); shake = 0.3; input.jolt?.(0.8, 0.4, 160); }
    const T = TRICKS[e];
    if (T) { L[T[0]] = (L[T[0]] ?? 0) + 1; toast(L[T[0]] === 1 ? T[2] : T[1], L[T[0]] === 1 ? 3 : 1.6); input.jolt?.(0.2, 0.35, 120); }
  }
  // ---- The water: a wake while it runs, spray off the chines, and a feathering of it flying right down on the surface ----
  function burst(p, n) { for (let i = 0; i < n; i++) { const a = p.heading + (i % 2 ? 1 : -1) * (0.7 + Math.random() * 0.8), v = 2 + Math.random() * 4 + p.v * 0.12; wake.drop(p.x + Math.sin(a), p.y + 0.15, p.z + Math.cos(a), Math.sin(a) * v + Math.sin(p.heading) * p.v * 0.5, 1.5 + Math.random() * 3.5, Math.cos(a) * v + Math.cos(p.heading) * p.v * 0.5); } }
  function water(dt, p, input) {
    const g = p.on ? null : over(p.x, p.z, p.y), low = g?.kind === 'water' ? clamp(1 - (p.y - g.y) / 3.5, 0, 1) : 0, on = p.on === 'water';
    const k = on ? clamp(Math.abs(p.v) / 12, 0, 1) : low * 0.5;
    const back = on ? 1.2 : 3.5;
    wake.lay(p.x - Math.sin(p.heading) * back, p.z - Math.cos(p.heading) * back, on ? p.y : g?.y ?? 0, p.heading, on ? 0.65 - 0.25 * clamp((p.v - 8) / 10, 0, 1) : 0.35, k);
    spray += dt * (on ? clamp((p.v - 4) / 8, 0, 1) * 70 : low * 25);
    for (; spray > 1; spray--) {
      const s = Math.random() < 0.5 ? -1 : 1, h = p.heading, u = s * (on ? 0.7 : 0.3), v = on ? 0.6 - Math.random() * 1.6 : -3.5, out = s * (2.2 + Math.random() * 2.5);
      wake.drop(p.x + Math.cos(h) * u + Math.sin(h) * v, (on ? p.y : g.y) + 0.12, p.z - Math.sin(h) * u + Math.cos(h) * v, Math.cos(h) * out + Math.sin(h) * p.v * 0.55, (on ? 1.6 : 0.8) + Math.random() * 1.8, -Math.sin(h) * out + Math.cos(h) * p.v * 0.55);
    }
    if (on && p.v > 5 && Math.random() < dt * 9) input.jolt?.(0.05 + 0.1 * Math.random(), 0.12, 50);
  }
  // ---- The camera: behind and over the tail, farther back the faster, leaning a little into the turn; it holds still while you go round a loop in front of it ----
  const eye = new THREE.Vector3(), aim = new THREE.Vector3(), head = {}; let clear = 1;
  function view(dt, p, input) {
    swing = ease(swing, (input.lookX || 0) * 2.7, 6, dt); tilt = ease(tilt, input.lookY || 0, 6, dt);
    const C = CRAFT[cur.kind], hover = p.mode === 'hover'; if (C.drone) swing = 0;
    // It looks the way you are going, not the way you point: so with the stick free you watch the plane turn over in front of you, and it holds still while you go over the top.
    const flat = Math.hypot(p.vx, p.vz), way = !p.on && !hover && flat > 5 ? Math.atan2(p.vx, p.vz) : p.heading, level = 1 - 2 * (p.q[0] ** 2 + p.q[2] ** 2) > 0.2 && Math.abs(p.path) < 0.9;
    wild = ease(wild, p.free ? 1 : 0, p.free ? 6 : 1.6, dt);
    camYaw += wrap(way - swing - camYaw) * (1 - Math.exp(-(p.on ? 2.6 : hover ? 3 : 3.6 - 2.6 * wild) * (level || !p.free ? 1 : 0) * dt));
    const path = clamp(hover ? 0 : p.path, -0.8, 0.7) * (1 - 0.7 * wild);
    tip = ease(tip, path, 2.6, dt); lift = ease(lift, wild, 2, dt); shake = Math.max(0, shake - dt);
    const back = (C.drone ? 7.5 : C.hover ? 10 : 11.5) + p.v * 0.07 + lift * 5, cx = Math.sin(camYaw), cz = Math.cos(camYaw), up = (C.drone ? 2.9 : 3.7) - tilt * 6 - Math.sin(tip) * back * 0.72 + lift * 1.5, along = Math.cos(tip * 0.8);
    Q.set(p.x - cx * back * along, p.y + up, p.z - cz * back * along);
    // It goes along with the plane and only its place behind it eases, so speed never leaves you behind.
    if (fresh) { eye.copy(camera.position).sub(p); fresh = false; if (eye.length() > 40) eye.copy(Q).sub(p); }
    eye.lerp(Q.sub(p), 1 - Math.exp(-5 * dt)); camera.position.copy(eye).add(p);
    const floor = over(camera.position.x, camera.position.z, camera.position.y), least = floor.y + 1.1;
    if (camera.position.y < least) { camera.position.y = least; eye.y = least - p.y; }
    head.x = p.x; head.y = p.y + 1.2; head.z = p.z; const want = fit(head, camera.position); clear = toward(clear, want, back, dt); if (clear < 1) camera.position.sub(p).multiplyScalar(Math.max(clear, 0.35)).add(p);     // something behind it: in close (viewroom.js)
    if (shake > 0) camera.position.y += Math.sin(performance.now() / 23) * shake * 0.12;
    aim.set(p.x + cx * 9, p.y + 1.9 + Math.sin(tip) * 7, p.z + cz * 9);
    camera.lookAt(aim); roll = ease(roll, p.free || hover ? 0 : clamp(p.bank, -1.2, 1.2), 3, dt); camera.rotateZ(-0.22 * roll);
  }
  function words(p, input) {
    const g = over(p.x, p.z, p.y), C = CRAFT[cur.kind], hover = p.mode === 'hover', up = Math.max(0, p.y - (hover ? g.low ?? g.y : g.y)), T = document.body.classList.contains('touching'), P = input.pad;
    const [stick, on, off, act, free, swap, side] = T ? ['Stick', 'Power', 'Slow', 'Act', 'Free', 'Switch', ''] : P ? ['Left stick', 'R2', 'L2', 'Triangle', '✕', 'Circle', 'L1 R1'] : ['W A S D', 'Space', 'Shift', 'Enter', 'F', 'X', 'Q E'];
    const lines = [];
    if (taking) lines.push(`Up ${cur.run.n} by itself · ${stick}: fly it yourself`);
    else if (C.drone) lines.push(p.on ? `${on}: climb${canLeave() ? ` · ${act}: ${wayOff().say}` : ''}` : `${stick}: go · ${P ? 'Right stick' : side || 'Drag'}: turn · ${on} up · ${off} down · hold ${free}: flip${cur.lift ? ` · ${swap}: let it take you up` : ''}`);
    else if (hover) lines.push(p.on ? `${on}: straight up${canLeave() ? ` · ${act}: ${wayOff().say}` : ''}` : `${swap}: on to the wings · ${stick}: go and turn · ${on} up · ${off} down${side ? ` · ${side}: sideways` : ''}`);
    else if (p.on) lines.push(p.v > 6 ? `${stick}: steer · ${off} slows` : `${on}: power${canLeave() ? ` · ${act}: ${wayOff().say}` : p.on === 'water' ? ' · taxi to the bank to step ashore' : ''}`);
    else {
      lines.push(`${stick}: ${P || T ? 'side to side turns, back climbs' : 'A D turn, S climbs, W dives'} · ${on} faster · ${off} ${C.hover ? 'slower' : 'slower, and down to land'}`);
      lines.push(`Hold ${free}: the stick rolls and loops it${C.vector > 0.5 && side ? `, ${side} spins it` : ''}${C.hover ? ` · ${swap}: hover` : ''}${up > HIGH ? ` · ${act}: jump` : ''}`);
    }
    const state = p.on ? '' : ` · ${US.feet(up)} up${C.drone ? '' : hover ? ' · hovering' : p.slip > 0.7 && p.free ? ' · sideways' : ''}`;
    cue.textContent = `${C.name} · ${US.mph(Math.abs(p.v))} mph${state}${p.free ? '' : `\n${lines.join('\n')}`}`;
  }
  // ---- Getting out ----
  const canLeave = () => cur.p.on && Math.abs(cur.p.v) < 1.5 && !!wayOff();
  function wayOff() {
    const p = cur.p;
    if (p.on === 'land') { for (const s of [-1, 1]) for (const v of [0, 2.2, -2.2]) { const u = s * 2.1, x = p.x + Math.cos(p.heading) * u + Math.sin(p.heading) * v, z = p.z - Math.sin(p.heading) * u + Math.cos(p.heading) * v; if (!world.blocked(x, z) && over(x, z).kind === 'land') return { x, z, say: 'get out with the bike' }; } }
    const at = ashore(p.x, p.z);
    return at && { ...at, say: 'step ashore with the bike' };
  }
  function off() { const c = cur; cur = null; pilot.removeFromParent(); cue.style.display = 'none'; sound.engineOff?.(); Object.assign(bike, { lean: 0, pitch: 0 }); return c; }
  function action() {
    const p = cur.p;
    if (!p.on) {
      const g = over(p.x, p.z, p.y).y;
            if (p.y - g < HIGH) return toast('Too low to jump. Get up a bit first.', 2.5);
      const c = cur;
      cur.m.body.updateMatrix(); Q.set(-1.1, 1.3, 0.8).applyMatrix4(cur.m.body.matrix);
      const at = { x: Q.x, y: Q.y, z: Q.z, heading: p.heading, vx: p.vx, vy: p.vy, vz: p.vz, name: 'plane', chute: true };
      off(); c.away = !c.lift; c.spin = 1; if (c.lift) goes();
      if (!leap(at)) { c.away = false; home(c); setRider(true); putBike(at.x, at.z, at.heading); return; }
      log().jumps++; save(); return;
    }
    if (Math.abs(p.v) > 1.5) return toast('Let it stop first.', 2);
    const at = wayOff();
    if (!at) return toast(`No dry ground near enough. Taxi in to the bank.`, 3);
    off(); setRider(true); putBike(at.x, at.z, p.heading); landed(); save();
  }
  const home = c => { if (c.lift) { if (fleet.includes(c)) { fleet.splice(fleet.indexOf(c), 1); if (c.m) c.m.body.visible = false; } return; } Object.assign(c, { away: false, spin: 0 }); c.p = fresh0(c.kind, c.home); };
  // ---- The rest of the time ----
  function step(dt, now) {
    dt = Math.min(dt, 0.05);
    if ((looked -= dt) <= 0) look();
    lifts(dt);
    wake.frame(dt, 0.35 + 0.65 * day()); if (!cur) wash.step(dt, null);
    const at = afoot() ?? bike, ok = open();
    for (const c of fleet) {
      if (c === cur) continue;
      if (coming(c)) c.p.power = 0.7;
      const d = Math.hypot(c.p.x - at.x, c.p.z - at.z), seen = ok && !c.out && d < (c.away ? SEEN * 1.6 : SEEN);
      if (c.away) { if (flyAway(c.p, dt, c.home, over, { half: world.HALF, far: 760, from: at })) home(c); }
      else if (!c.lift && d > 900 && Math.hypot(c.p.x - c.home.x, c.p.z - c.home.z) > 5) home(c);              // left behind: somebody has brought it back
      if (seen) { mesh(c).body.visible = true; const rest = settled(c); if (!rest) lay(c, dt, now); hold(c, rest); shade(c, d < 30 || !c.p.on); if (c.away) sound.engine?.('plane', 0.8 * clamp(1 - d / 500, 0, 1), 0.7 * clamp(1 - d / 400, 0, 1)); }
      else if (c.m) c.m.body.visible = false;
    }
  }
  const near = (x, z, reach = REACH, floats = false) => open() && fleet.find(c => c !== cur && !c.out && !c.away && !coming(c) && (!floats || CRAFT[c.kind].water) && Math.hypot(c.p.x - x, c.p.z - z) < (c.lift ? reach + 7 : reach)) || null;
  const label = c => c.lift && Math.hypot(c.run.top[0] - c.p.x, c.run.top[1] - c.p.z) > 60 ? `ride the drone back up ${c.run.n}` : `fly ${NAMES[c.kind]}`;
  return {
    on: () => !!cur, frame, action, world: step, start, near, label, fleet, park, home,
    here() { const c = !cur && near(bike.x, bike.z); return c ? { label: label(c), go: () => start(c) } : null; },
    abandon() { if (!cur) return; const c = off(); home(c); setRider(true); },
    hide() { cue.style.display = 'none'; }, show() { if (cur) cue.style.display = 'block'; },
    marks: (full, x, z) => open() ? fleet.filter(c => c !== cur && !c.out && (full || Math.hypot(c.p.x - x, c.p.z - z) < 260)).map(c => ({ x: c.p.x, z: c.p.z, color: '#e8743b', icon: '🛩️', kind: 'places', label: full && `${NAMES[c.kind].replace(/^t/, 'T')}: ${c.away ? 'flying itself home' : `${WHAT[c.kind]}, to fly`}` })) : [],
    plane: () => cur?.p ?? null, from: () => cur?.home ?? null,
    // A scene has the world: none of them is in its picture. The next step() has them back, once it has looked again which there are.
    rest() { looked = 0; if (lifter && fleet.includes(lifter)) home(lifter); for (const c of fleet) { if (c.away) home(c); if (c.m) c.m.body.visible = false; } wash.step(9, null); },
  };
}
