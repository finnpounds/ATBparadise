// The planes in the game (docs/planes.md): plane.js has how they fly, planeland.js what is under them and where they wait, planeMesh.js how they look. They fly in flying.js's frame, handed to it
// by `flying.craft`, so everything that knows you are in the air under a glider or in the helicopter knows it of these. As in the helicopter, `bike` is kept where it is lashed to the hull.
import * as THREE from 'three';
import * as world from './world.js';
import { PLANE, createPlane, aloft, stepPlane, flyAway } from './plane.js';
import { over, MOORINGS, ashore } from './planeland.js';
import { sky } from './planesky.js';
import { planeMesh, LIVERIES } from './planeMesh.js';
import { createWake } from './motorMesh.js';
import { person, live } from './peopleMesh.js';
import { shown, shownBody } from './showing.js';
import * as US from './units.js';

export const NAMES = { sea: 'the Mudguard', land: 'the Tailwind' };       // the seaplane, and the one on fat tires: Claude's names
const SEEN = 480, REACH = 8, DRAFT = 0.36, HIGH = 45;                    // m drawn to, boarded from, how deep the hull sits, and the least height to jump from
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createPlanes({ scene, camera, bike, state, sound, toast, setRider, bikeMesh, poseBike, who, save, putBike, afoot, landed = () => {}, leap = () => false, open = () => true, moored = () => true, day = () => 1 }) {
  const log = () => (state.glides ??= { n: 0, far: 0, long: 0, spot: 0 }).plane ??= { n: 0, far: 0, loops: 0, rolls: 0, jumps: 0 };
  // Every plane there is: { home, p, kind, livery, m (its mesh, once seen), spin, away }. away: flying itself home, nobody aboard.
  const fleet = [], wake = createWake(scene);
  const park = (kind, at, livery) => { const p = createPlane(at.x, at.z, over(at.x, at.z).y, at.heading, over(at.x, at.z).kind === 'water' ? 'water' : 'land'), c = { kind, livery, home: { ...at }, p, m: null, spin: 0, a: 0, wet: 0, away: false }; fleet.push(c); return c; };
  if (moored()) MOORINGS.forEach((q, i) => park(q.kind, q, LIVERIES[(i + world.WORKSHOPS.length) % LIVERIES.length]));
  let cur = null, pilot = null, pilotKey = '', camYaw = 0, swing = 0, tilt = 0, tip = 0, lift = 0, shake = 0, from = null, spray = 0, fresh = true;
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
    return N.makeTranslation(at[0] + bikeAt[0], at[1] + bikeAt[1], at[2] + bikeAt[2]);
  }
  function dress() {
    const w = who(), k = JSON.stringify(w ?? null);
    if (!pilot || k !== pilotKey) { pilot?.removeFromParent(); pilotKey = k; pilot = person(w); }
    cur.m.body.add(pilot);
  }
  function start(c) {
    if (cur || c.away) return false;
    cur = c; mesh(c); c.m.body.visible = true; dress(); setRider(false);
    from = [c.p.x, c.p.z]; Object.assign(c.p, { t: 0, dist: 0, top: c.p.y, v: 0, events: [] });
    camYaw = c.p.heading; swing = tilt = tip = shake = 0; fresh = true;
    cue.style.display = 'block'; sound.engineOn?.('plane');
    const n = log().n;
    toast(n < 2 ? c.kind === 'sea' ? 'Give it the power and let it run out over the water. It lifts off by itself.' : 'Give it the power and hold it straight. It lifts off by itself.' : `Aboard ${NAMES[c.kind]}, the bike along the side.`, 6);
    return true;
  }
  // As it lies: where it is and how it is turned, the hull down in the water, the wheels out for land.
  function lay(c, dt, now) {
    const { p, m } = c, wet = p.on === 'water', still = wet ? Math.max(0, 1 - Math.abs(p.v) / 8) : 0, bob = still * Math.sin(now / 900 + c.home.x);
    c.wet = ease(c.wet, wet ? 1 : 0, 6, dt); c.gear = ease(c.gear ?? 1, p.on === 'land' || !p.on && c.kind === 'sea' && over(p.x, p.z, p.y).kind === 'land' && p.y - over(p.x, p.z, p.y).y < 25 ? 1 : 0, 2.5, dt);
    m.wheels(c.gear);
    m.body.position.set(p.x, p.y - DRAFT * c.wet * (1 - 0.5 * clamp((p.v - 6) / 10, 0, 1)) + 0.05 * bob, p.z);
    const tail = c.kind === 'land' && p.on ? 0.1 * (1 - clamp(p.v / 14, 0, 1)) : 0;                  // the Tailwind sits on its tail until it is rolling
    m.body.rotation.set(-(p.nose + tail) + 0.012 * bob, p.heading, p.bank + p.over + 0.02 * still * Math.sin(now / 1300), 'YXZ');
    c.spin = ease(c.spin, c === cur || c.away ? 0.45 + 0.55 * p.power : 0, c === cur ? 1.6 : 0.7, dt);
    c.a += dt * (2 + 60 * c.spin) * (c.spin > 0.01 ? 1 : 0); m.turn(c.a, c.spin);
  }
  function frame(dt, input, now) {
    dt = Math.min(dt, 0.05);
    const c = cur, p = c.p, was = p.on;
    // Two steps at a slow frame, so a dropped frame doesn't change how it flies.
    const n = dt > 0.025 ? 2 : 1, ev = [];
    for (let i = 0; i < n; i++) { stepPlane(p, dt / n, { pitch: input.pitch, roll: input.roll, power: input.up, stunt: input.stunt && !i }, over, { half: world.HALF, wind: sky?.wind }); ev.push(...p.events); }
    for (const e of ev) happened(e, input);
    lay(c, dt, now);
    const m = c.m; m.body.updateMatrix(); M.multiplyMatrices(m.body.matrix, lash());
    const b = bikeMesh(); Object.assign(bike, { x: M.elements[12], y: M.elements[13], z: M.elements[14], heading: p.heading, lean: 0, pitch: 0, wheelie: 0, nose: 0, vx: 0, vy: 0, vz: 0, onStand: false, foot: 0 });
    poseBike(b, bike); M.decompose(b.position, b.quaternion, S);
    // You at the stick: leaning with it, looking into the turn and over the side when you look round.
    const [x, y, z] = m.seat, look = swing * 0.8 + p.bank * 0.5, item = input.hand;
    pilot.visible = true;
    live(pilot, dt, { x, y, z, face: 0, glide: true, sit: 1, seat: 0.4, feet: [0.55, 0.3], look: [x - 10 * Math.sin(look), y + 1.2 + (tilt - p.path * 0.5) * 3, z + 10 * Math.cos(look)], hands: [item?.what ? null : [-0.03 - 0.1 * p.bank, 0.66, 0.36], [0.24, 0.6, 0.3 + 0.12 * p.power]], ...(item?.what ? { sesh: { hold: item.what, id: item.id, left: item.left }, lift: item.lift ?? 0 } : null) });
    // Heard: the engine by the power, the air by the speed; felt: the water under it.
    sound.engine?.('plane', clamp(0.25 + 0.6 * p.power + 0.15 * (p.v - PLANE.cruise) / 20, 0, 1), 0.35 + 0.65 * p.power);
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
    if (e === 'brush') { sound.gust?.(0.8); sound.whoosh?.(); shake = 0.5; input.jolt?.(0.7, 0.5, 220); }
    if (e === 'bump') { sound.land?.(0.9); shake = 0.3; input.jolt?.(0.8, 0.4, 160); }
    if (e === 'loop') { L.loops++; toast(L.loops === 1 ? 'Right over the top. Your first loop.' : 'Loop', 2.5); }
    if (e === 'barrel') { L.rolls++; if (L.rolls === 1) toast('Once round. The bike held on.', 3); }
    if (e === 'slow') toast('Too slow to loop: get some speed up first.', 2.5);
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
  const eye = new THREE.Vector3(), aim = new THREE.Vector3();
  function view(dt, p, input) {
    swing = ease(swing, (input.lookX || 0) * 2.7, 6, dt); tilt = ease(tilt, input.lookY || 0, 6, dt);
    camYaw += wrap(p.heading - swing - camYaw) * (1 - Math.exp(-(p.on ? 2.6 : 3.4) * dt));
    const loop = p.stunt?.kind === 'loop', path = loop ? 0 : clamp(p.path, -0.8, 0.7);
    tip = ease(tip, path, 2.6, dt); lift = ease(lift, loop ? 1 : 0, 2, dt); shake = Math.max(0, shake - dt);
    const back = 11.5 + p.v * 0.07 + lift * 9, cx = Math.sin(camYaw), cz = Math.cos(camYaw), up = 3.7 - tilt * 6 - Math.sin(tip) * back * 0.72 + lift * 3, along = Math.cos(tip * 0.8);
    Q.set(p.x - cx * back * along, p.y + up, p.z - cz * back * along);
    // It goes along with the plane and only its place behind it eases, so speed never leaves you behind.
    if (fresh) { eye.copy(camera.position).sub(p); fresh = false; if (eye.length() > 40) eye.copy(Q).sub(p); }
    eye.lerp(Q.sub(p), 1 - Math.exp(-5 * dt)); camera.position.copy(eye).add(p);
    const floor = over(camera.position.x, camera.position.z, camera.position.y), least = floor.y + 1.1;
    if (camera.position.y < least) { camera.position.y = least; eye.y = least - p.y; }
    if (shake > 0) camera.position.y += Math.sin(performance.now() / 23) * shake * 0.12;
    aim.set(p.x + cx * 9, p.y + 1.9 + Math.sin(tip) * 7, p.z + cz * 9);
    camera.lookAt(aim); camera.rotateZ(-0.22 * p.bank * (p.stunt ? 0 : 1));
  }
  function words(p, input) {
    const g = over(p.x, p.z, p.y), up = Math.max(0, p.y - g.y), T = document.body.classList.contains('touching'), P = input.pad;
    const [stick, on, off, act, stunt] = T ? ['Stick', 'Power', 'Slow', 'Act', 'Stunt'] : P ? ['Left stick', 'R2', 'L2', 'Triangle', 'Circle'] : ['W A S D', 'Space', 'Shift', 'Enter', 'F'];
    const told = log().n < 4;
    let line = '';
    if (p.on) line = p.v > 6 ? `${stick}: steer · ${off} slows` : `${on}: power${canLeave() ? ` · ${act}: ${wayOff().say}` : p.on === 'water' ? ' · taxi to the bank to step ashore' : ''}`;
    else if (up > HIGH) line = `${act}: jump, with a parachute · ${stunt}: loop, or roll with the stick over`;
    else line = g.kind === 'water' || g.kind === 'land' ? `${off}: ease off and it settles by itself` : `${on} climbs away`;
    cue.textContent = `${NAMES[cur.kind].replace(/^t/, 'T')} · ${US.mph(Math.abs(p.v))} mph${p.on ? '' : ` · ${US.feet(up)} up`}${told || p.on || up <= HIGH ? `\n${line}` : ''}${told && !p.on ? `\n${stick}: ${P || T ? 'side to side turns, back climbs' : 'A D turn, S climbs, W dives'} · ${on} faster · ${off} slower, and down` : ''}`;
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
      if (p.stunt) return;
      if (p.y - g < HIGH) return toast('Too low to jump. Get up a bit first.', 2.5);
      const c = cur, s = Math.sin(p.heading), k = Math.cos(p.heading), sc = Math.cos(p.path);
      cur.m.body.updateMatrix(); Q.set(-1.1, 1.3, 0.8).applyMatrix4(cur.m.body.matrix);
      const at = { x: Q.x, y: Q.y, z: Q.z, heading: p.heading, vx: s * p.v * sc, vy: Math.sin(p.path) * p.v, vz: k * p.v * sc, name: 'plane', chute: true };
      off(); c.away = true; c.spin = 1;
      if (!leap(at)) { c.away = false; home(c); setRider(true); putBike(at.x, at.z, at.heading); return; }
      log().jumps++; save(); return;
    }
    if (Math.abs(p.v) > 1.5) return toast('Let it stop first.', 2);
    const at = wayOff();
    if (!at) return toast(`No dry ground near enough. Taxi in to the bank.`, 3);
    off(); setRider(true); putBike(at.x, at.z, p.heading); landed(); save();
  }
  const home = c => { Object.assign(c, { away: false, spin: 0 }); c.p = createPlane(c.home.x, c.home.z, over(c.home.x, c.home.z).y, c.home.heading, over(c.home.x, c.home.z).kind === 'water' ? 'water' : 'land'); };
  // ---- The rest of the time ----
  function step(dt, now) {
    dt = Math.min(dt, 0.05);
    wake.frame(dt, 0.35 + 0.65 * day());
    const at = afoot() ?? bike, ok = open();
    for (const c of fleet) {
      if (c === cur) continue;
      const d = Math.hypot(c.p.x - at.x, c.p.z - at.z), seen = ok && d < (c.away ? SEEN * 1.6 : SEEN);
      if (c.away) { if (flyAway(c.p, dt, c.home, over, { half: world.HALF, far: 760, from: at })) home(c); }
      else if (d > 900 && Math.hypot(c.p.x - c.home.x, c.p.z - c.home.z) > 5) home(c);              // left behind: somebody has brought it back
      if (seen) { mesh(c).body.visible = true; lay(c, dt, now); if (c.away) sound.engine?.('plane', 0.8 * clamp(1 - d / 500, 0, 1), 0.7 * clamp(1 - d / 400, 0, 1)); }
      else if (c.m) c.m.body.visible = false;
    }
  }
  const near = (x, z, reach = REACH) => open() && fleet.find(c => c !== cur && !c.away && Math.hypot(c.p.x - x, c.p.z - z) < reach) || null;
  const label = c => `fly ${NAMES[c.kind]}`;
  return {
    on: () => !!cur, frame, action, world: step, start, near, label, fleet, park, home,
    here() { const c = !cur && near(bike.x, bike.z); return c ? { label: label(c), go: () => start(c) } : null; },
    abandon() { if (!cur) return; const c = off(); home(c); setRider(true); },
    hide() { cue.style.display = 'none'; }, show() { if (cur) cue.style.display = 'block'; },
    marks: (full, x, z) => open() ? fleet.filter(c => c !== cur && (full || Math.hypot(c.p.x - x, c.p.z - z) < 260)).map(c => ({ x: c.p.x, z: c.p.z, color: '#e8743b', icon: '🛩️', kind: 'places', label: full && `${NAMES[c.kind].replace(/^t/, 'T')}: ${c.away ? 'flying itself home' : c.kind === 'sea' ? 'a seaplane to fly' : 'a plane to fly'}` })) : [],
    plane: () => cur?.p ?? null,
  };
}
