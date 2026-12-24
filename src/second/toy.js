// The little world his computer made, for the story Second Best Day Ever: a green square with a hill on it, flat colours, boxes for
// trees, fog a few feet off. And in it his own bike, riding just as bikes ride in this game (physics.js), and a kendama that is all there
// (kendama.js). His hand works. Up on the hill there is a cat. Three tricks, in any order, and that is the end of the first two chapters.
// The world is 212 m across and goes round: ride off one side and you come in at the other. Loads no other world (props.js openSet).
import * as THREE from 'three';
import { normalise } from '../catalogue.js';
import { tuneFor } from '../tune.js';
import { buildBike, poseBike, fuse } from '../bikeMesh.js';
import { fine } from '../partMesh.js';
import { createBike, stepBike } from '../physics.js';
import { stepTyres } from '../tyrespring.js';
import { SURFACES } from '../surfaces.js';
import { HIS_BIKE, HIS } from './home.js';
import { ease } from './stage.js';
import { B, solid, dice, openSet, createArm, createDama, theCat, meow, bloop } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CELL = 4, N = 53, EDGE = N * CELL / 2, TOP = 7, FLAT = 7, FOOT = 50;   // cells across; the hill: how high, its flat top's and its foot's radius
const SKY = 0x8ec5ff, GREENS = [0x4caf50, 0x46a64b, 0x53b556, 0x4aac4f], STEEP = [0x5cc45f, 0x3f9e46, 0x378c3e, 0x4fb354], BROWN = [0xb07a45, 0xa87340];

// ---- The land: a grid of corners, flat between them, ridden just as it is drawn ----
const hill = (x, z) => TOP * clamp((FOOT - Math.hypot(x, z)) / (FOOT - FLAT), 0, 1);
const corner = [];
for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) corner.push(hill(i * CELL - EDGE, j * CELL - EDGE));
const at = (i, j) => corner[((i % N) + N) % N * (N + 1) + ((j % N) + N) % N];
const RAMP = { x: 0, z: 61, w: 2.4, up: 4.4, down: 4.4, h: 1.75 };          // somebody has to have asked for a jump: right on the way, and air enough off it to get all the way round
function ground(x, z) {
  const u = (x + EDGE) / CELL, v = (z + EDGE) / CELL, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
  return p + q <= 1 ? a + (b - a) * p + (c - a) * q : d + (c - d) * (1 - p) + (b - d) * (1 - q);
}
const height = (x, z) => {
  const y = ground(x, z), k = Math.abs(x - RAMP.x) < RAMP.w ? RAMP.h * (1 - Math.abs(z - RAMP.z) / RAMP.up) : 0;
  return y + Math.max(0, k);
};
const TREES = [];
{ const r = dice(5); for (let n = 0; TREES.length < 42 && n < 900; n++) { const x = (r() - 0.5) * 140, z = (r() - 0.5) * 140, q = Math.hypot(x, z); if (q < 15 || Math.abs(x) < 5 && z > 0 || Math.hypot(x - RAMP.x, z - RAMP.z) < 13 || TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < 8)) continue; TREES.push([x, z, 0.85 + r() * 0.5, Math.floor(r() * 3)]); } }
const cat0 = V(0, height(0, 0), 0);                                       // where the cat is; it comes over to watch
const world = {
  HALF: 400, ROLLABLE: 0.28, SURFACES, height,
  surfaceAt: (x, z) => Math.abs(x) < 2 && z > 0 && z < 94 ? 'dirt' : 'grass',
  blocked(x, z, up = 0) {
    for (const [tx, tz, s] of [...TREES, [cat0.x, cat0.z, 0.1]]) { const dx = x - tx, dz = z - tz, d = Math.hypot(dx, dz), R = 0.3 * s + 0.35; if (d < R && up < 2) return d > 1e-3 ? [dx / d, dz / d, R - d] : [1, 0, R]; }
    return null;
  },
};

function build(scene) {
  const P = [], C = [], A = [], AC = [], c = new THREE.Color(), r = dice(9), pick = [];
  for (let k = 0; k < N * N; k++) pick.push(Math.floor(r() * 4));
  const tri = (p, col, a, b, d, tint) => { for (const q of [a, b, d]) p.push(...q); c.setHex(tint); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); };
  // One extra border of the same land past the edge, so that going round shows nothing; it is hidden when the camera draws back.
  const M = 12;
  for (let i = -M; i < N + M; i++) for (let j = -M; j < N + M; j++) {
    const inside = i >= 0 && j >= 0 && i < N && j < N, p = inside ? P : A, col = inside ? C : AC, x = i * CELL - EDGE, z = j * CELL - EDGE, id = pick[((i % N) + N) % N * N + ((j % N) + N) % N];
    const a = [x, at(i, j), z], b = [x + CELL, at(i + 1, j), z], e = [x, at(i, j + 1), z + CELL], d = [x + CELL, at(i + 1, j + 1), z + CELL];
    const path = i === (N - 1) / 2 && z > 0 && z < 92 && inside;
    const tint = (s, t) => { if (path) return BROWN[j % 2]; if (Math.abs(s) + Math.abs(t) < 0.02) return GREENS[id]; return Math.abs(s) > Math.abs(t) ? STEEP[s > 0 ? 0 : 2] : STEEP[t > 0 ? 1 : 3]; };
    tri(p, col, a, e, b, tint(b[1] - a[1], e[1] - a[1])); tri(p, col, b, e, d, tint(d[1] - e[1], d[1] - b[1]));
  }
  const flat = new THREE.MeshBasicMaterial({ vertexColors: true }), mesh = (p, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(g, flat); scene.add(m); return m; };
  mesh(P, C);
  const more = mesh(A, AC), out = [];
  // Box trees: a post and a box, as asked for by nobody. The ramp. Baked with their colours, drawn with no light on them.
  for (const [x, z, s, k] of TREES) { const y = height(x, z); out.push([B(0.5 * s, 2.2 * s, 0.5 * s), 0x8a4b2a, x, y + 1.0 * s, z], [B(2.6 * s, 2.6 * s, 2.6 * s), [0x1f7a3a, 0x23863f, 0x1b6e34][k], x, y + 3.2 * s, z], [B(2.62 * s, 0.5 * s, 2.62 * s), 0x175c2b, x, y + 2.15 * s, z]); }
  const shape = new THREE.Shape([new THREE.Vector2(-RAMP.up, 0), new THREE.Vector2(0, RAMP.h), new THREE.Vector2(RAMP.down, 0)]), wedge = new THREE.ExtrudeGeometry(shape, { depth: RAMP.w * 2, bevelEnabled: false }).rotateY(Math.PI / 2);
  out.push([wedge, 0xff8f1f, RAMP.x - RAMP.w, ground(RAMP.x, RAMP.z) + 0.01, RAMP.z]);
  const things = solid(out, false); things.traverse(o => { if (o.isMesh) o.material = flat; }); scene.add(things);
  // The square's sides, earth, seen only from far off.
  const side = solid([[B(EDGE * 2, 9, EDGE * 2), 0x8a5a36, 0, -5.2, 0], [B(EDGE * 2 + 0.2, 1.6, EDGE * 2 + 0.2), 0x2f8a3a, 0, -1.2, 0]], false); side.traverse(o => { if (o.isMesh) o.material = flat; }); side.visible = false; scene.add(side);
  // The arrow: yellow, over the top, and the one thing the fog leaves alone.
  const ar = new THREE.Shape([[-0.5, 2.2], [0.5, 2.2], [0.5, 0.9], [1.15, 0.9], [0, -0.5], [-1.15, 0.9], [-0.5, 0.9]].map(p => new THREE.Vector2(...p)));
  const arrow = new THREE.Mesh(new THREE.ExtrudeGeometry(ar, { depth: 0.5, bevelEnabled: false }).translate(0, 0, -0.25), [new THREE.MeshBasicMaterial({ color: 0xffd91a, fog: false }), new THREE.MeshBasicMaterial({ color: 0xd9a900, fog: false })]);
  scene.add(arrow);
  // Light enough to tell a finger from a finger; the land takes none.
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(0.5, 1, 0.8); scene.add(new THREE.AmbientLight(0xffffff, 2.1), sun, sun.target);
  scene.fog = new THREE.Fog(SKY, 9, 38);
  return { more, side, arrow };
}

const THREE_TRICKS = [['world', 'Around the World'], ['whirl', 'One Whirlwind'], ['juggle', 'Spike, juggle, spike']];

export async function playToy({ settings = {}, from, each, leave }) {
  const set = openSet({ settings, leave, sky: SKY, fov: 58, shadows: false, exposure: 1 }), { S, scene, camera, sound, input, ticks } = set, R = build(scene);
  set.renderer.toneMapping = THREE.NoToneMapping;
  const build1 = normalise({ ...HIS_BIKE, kickstand: 'greenfield-sk2' }), tune = tuneFor(build1), b = createBike(0, 90, Math.PI, world, tune), [m, bare] = [true, false].map(on => { const g = fine(true, () => buildBike(build1, { rider: on, who: HIS })); fuse(g); scene.add(g); return g; });
  S.bike = b; b.tune = tune; b.wind = [0, 0]; b.auto = settings.auto !== false;
  const cat = theCat(); scene.add(cat.root); cat0.set(0, height(0, 0), 0); cat.at(cat0.x, cat0.y, cat0.z, 0);
  const rider = on => { m.visible = on; bare.visible = !on; };             // the bike with him on it, or stood by itself
  let t = 0, purr = 5;
  ticks.push(dt => { t += dt; R.arrow.position.set(cat0.x, cat0.y + 3 + 0.35 * Math.sin(t * 2.4), cat0.z); R.arrow.rotation.y = t * 1.3; });
  // The cat looks at whoever is there.
  const catStep = (dt, x, z, seat = null) => {
    const far = seat ? Math.hypot(seat.x - cat0.x, seat.z - cat0.z) : 0, walk = far > 0.12 && far < 18 ? 1.15 : 0;
    if (walk) { const k = Math.min(1, walk * dt / far); cat0.x += (seat.x - cat0.x) * k; cat0.z += (seat.z - cat0.z) * k; cat0.y = height(cat0.x, cat0.z); cat.root.position.copy(cat0); }
    cat.step(dt, walk, t);
    const to = walk ? Math.atan2(seat.x - cat0.x, seat.z - cat0.z) : Math.atan2(x - cat0.x, z - cat0.z), d = Math.atan2(Math.sin(to - cat.root.rotation.y), Math.cos(to - cat.root.rotation.y)); cat.root.rotation.y += d * Math.min(1, dt * (walk ? 5 : 1.5));
  };
  // The buttons a scene asks for beyond the stage's own: △ to get off, ◯ to get back on. Fingers get a button of their own to get on with.
  const hits = { off: 0, on: 0 }, was = {};
  const key = e => { if (e.repeat) return; if (e.code === 'KeyF') hits.off = 1; if (e.code === 'KeyB') hits.on = 1; };
  addEventListener('keydown', key);
  const pads = () => { const p = [...(navigator.getGamepads?.() ?? [])].find(q => q?.connected && q.buttons.length > 9); for (const [i, n] of [[3, 'off'], [1, 'on']]) { const v = (p?.buttons[i]?.value ?? 0) > 0.5; if (v && !was[i]) hits[n] = 1; was[i] = v; } };
  const back = document.createElement('button');
  back.textContent = 'Bike'; back.style.cssText = 'position:fixed;z-index:63;left:14px;top:max(12px,env(safe-area-inset-top));padding:.7em 1.4em;border:0;border-radius:12px;background:#14161acc;color:#f7f1e3;font:inherit;font-size:16px;display:none';
  back.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hits.on = 1; }); document.body.append(back);

  // ---- riding ----
  let yaw = 0, wasGrounded = true, air = 0, shifts = 0, done = 0, missed = 0, wrapped = false;
  const cam = V(0, 0, 0), aim = V(0, 0, 0);
  let camSet = false;
  const chase = (dt, k = 1) => {
    const v = Math.hypot(b.vx, b.vz), h = v > 0.8 ? Math.atan2(b.vx, b.vz) : b.heading;
    yaw += input.look.x * -2.4 * dt; if (!input.look.x && v > 1) yaw *= Math.exp(-dt * 1.6);
    const a = h + yaw, x = b.x - Math.sin(a) * 5.4, z = b.z - Math.cos(a) * 5.4, y = Math.max(b.y + 2.35, height(x, z) + 1.1), q = camSet ? 1 - Math.exp(-dt * 5) : 1;
    cam.set(lerp(cam.x, x, q), lerp(cam.y, y, q), lerp(cam.z, z, q));
    aim.set(lerp(aim.x, b.x + Math.sin(h) * 1.6, camSet ? 1 - Math.exp(-dt * 9) : 1), lerp(aim.y, b.y + 1.05, camSet ? 1 - Math.exp(-dt * 9) : 1), lerp(aim.z, b.z + Math.cos(h) * 1.6, camSet ? 1 - Math.exp(-dt * 9) : 1));
    camSet = true; S.look(cam, aim, 56 + Math.min(8, v * 0.7));
  };
  const rideFrame = (dt, still = false) => {
    const i = input.ride(b, dt);
    i.walk = 0;
    if (still) Object.assign(i, { pedal: 0, front: 0.4, rear: 0.4, steer: 0, hop: 0, hopHeld: 0, stand: 0, lean: 0, back: 0 });
    for (let left = dt; left > 1e-5;) { const h = Math.min(left, 1 / 60); stepBike(b, i, h, world); i.hop = 0; i.shift = i.shiftFront = 0; left -= h; }
    // Off one side and in at the other.
    for (const [p, q] of [['x', 'x'], ['z', 'z']]) if (Math.abs(b[p]) > EDGE) { const by = -Math.sign(b[p]) * EDGE * 2; b[p] += by; cam[q] += by; aim[q] += by; if (!wrapped) { wrapped = true; S.say('Huh.', 2); } }
    stepTyres(b, dt, world);
    poseBike(m, b, i.pedal > 0, dt);
    sound.update(b, i, tune, dt);
    if (b.shifts !== shifts) { shifts = b.shifts; sound.shift(b.shiftedFront, 1 - (tune.shiftTime - 0.06) / 0.5, !b.auto, b.shiftedUp); }
    if (b.missed !== missed) { missed = b.missed; sound.deadClick(); }
    if (b.shiftsDone !== done) { done = b.shiftsDone; sound.shiftLand(b.shiftedFront, b.shiftedUp); }
    if (b.grounded && !wasGrounded && air > 0.15) { const hard = Math.min(1, b.impact / 7); sound.land(hard); input.rumble(hard, hard * 0.6, 130); }
    air = b.grounded ? 0 : air + dt; wasGrounded = b.grounded;
    return i;
  };
  const far = () => Math.hypot(b.x - cat0.x, b.z - cat0.z), speed = () => Math.hypot(b.vx, b.vz);

  // ---- the three tricks ----
  const got = { world: false, whirl: false, juggle: false };
  const list = () => S.count(THREE_TRICKS.map(([id, name]) => got[id] ? `<div style="color:#ffe27a">✓ ${name}</div>` : `<div>☐ ${name}</div>`).join(''));
  const all = () => got.world && got.whirl && got.juggle;
  const word = w => ({ left: ['Stick left', 'A', 'Stick left'], fwd: ['Stick forward', 'W', 'Stick up'], back: ['Stick back', 'S', 'Stick down'] })[w][input.using === 'pad' ? 0 : input.using === 'touch' ? 2 : 1];
  const b1 = what => `<b>${what}</b>`, and = ' and ', toss = () => b1(input.using === 'touch' ? 'Toss' : input.word('go'));

  // Stood beside the bike with the kendama out, till all three are done (true) or he gets back on (false).
  function* kendama() {
    // Rolled to a stop, both wheels down, before he steps off: on the side the cat is.
    for (let s = 0; s < 1.2 && (s < 0.25 || speed() > 0.15 || Math.abs(b.nose ?? 0) > 0.03);) { const dt = yield; s += dt; rideFrame(dt, true); chase(dt); catStep(dt, b.x, b.z); }
    const h = b.heading, s0 = -Math.cos(h) * (cat0.x - b.x) + Math.sin(h) * (cat0.z - b.z) < 0 ? -0.95 : 0.95, spot = V(b.x - Math.cos(h) * s0, 0, b.z + Math.sin(h) * s0); spot.y = height(spot.x, spot.z);
    let f = Math.atan2(cat0.x - spot.x, cat0.z - spot.z); if (far() > 14) f = h;
    b.onStand = true; b.vx = b.vz = 0; rider(false); sound.quiet(); poseBike(bare, b, false, 0.016);
    const arm = createArm(scene, { s: -1, bare: true }), D = createDama(scene, { sound, arm });
    const over = () => { D.drop(); arm.root.removeFromParent(); set.buttons(null); back.style.display = 'none'; S.hint(); S.top(); hits.on = hits.off = 0; };
    S.later(over);
    set.buttons('kendama'); list(); hits.on = hits.off = 0;
    // From where the camera was to his own eyes.
    D.step(0.016, { x: 0, y: 0 }, spot, f);
    const [e, a] = D.eyes(spot), from = [camera.position.clone(), aim.clone(), camera.fov];
    yield* S.shot(from, [e, a, 55], 0.7);
    const seat = V(spot.x + Math.sin(f) * 2.5 - Math.cos(f) * -0.55, 0, spot.z + Math.cos(f) * 2.5 + Math.sin(f) * -0.55);
    let n = 0, fails = 0, before = 'big', lastHint = '', juggled = false;
    const WORLD = ['big', 'small', 'base', 'spike'];
    const tell = () => {
      const k = D.k, on = k.phase === 'fly' ? before : k.state, W = THREE_TRICKS.find(([id]) => !got[id])?.[0];
      let s = '';
      if (!['ken', undefined].includes(k.grip) || /_st$/.test(on)) s = `${b1(input.word('alt'))}Ken grip`;
      else if (W === 'world') s = ['Big cup: ' + toss() + 'and let the stick be', 'Small cup: ' + b1(word('left')) + toss(), 'Base cup: ' + b1(word('fwd')) + toss(), 'Spike: ' + b1(word('back')) + toss()][n];
      else if (W && on !== 'spiked') s = 'First, on the spike: ' + b1(word('back')) + toss();
      else if (W === 'whirl') s = 'Whirlwind: ' + b1(word('back')) + b1(input.word('flip')) + 'flip it, back on the spike';
      else if (W === 'juggle') s = k.phase === 'fly' ? b1(input.word('alt')) + b1(input.word('alt')) + 'then ' + b1(word('back')) + 'to land' : 'Juggle: ' + b1(word('back')) + toss() + 'then ' + b1(input.word('alt')) + b1(input.word('alt')) + 'in the air';
      if (s !== lastHint) { lastHint = s; S.hint(s); }
    };
    for (let rest = 0; ;) {
      const dt = yield;
      pads(); catStep(dt, spot.x, spot.z, seat);
      if ((purr -= dt) < 0) { purr = 14; meow(sound, 0.025, 1.05); }
      if (D.k.phase !== 'fly') before = D.k.state;
      const slow = fails > 5 ? 0.72 : fails > 2 ? 0.85 : 1;                    // a little more time, for whoever keeps missing; nobody says so
      for (const ev of D.step(dt * slow, input.dama(), spot, f)) {
        const win = id => { if (!got[id]) { got[id] = true; fails = 0; list(); sound.tone({ type: 'triangle', freq: 660, to: 990, len: 0.16, vol: 0.05 }); input.rumble(0.3, 0.4, 120); } };
        if (ev.type === 'miss') { n = 0; fails++; }
        if (ev.type === 'line' && ev.id === 'world') win('world');
        if (ev.type === 'land') {
          const on = { on_big: 'big', on_small: 'small', on_base: 'base', spiked: 'spike' }[D.k.state];
          n = on === WORLD[n] ? n + 1 : on === 'big' ? 1 : 0; if (n > 3) n = 0;
          if (ev.name === 'Whirlwind') win('whirl');
          if (ev.juggles === 1 && before === 'spiked' && D.k.state === 'spiked') win('juggle');
        }
      }
      if (fails && got.world && got.whirl && got.juggle) fails = 0;
      D.view(S, spot, 55);
      tell();
      S.top(all() || input.using === 'touch' ? '' : `<b>${input.using === 'pad' ? '◯' : 'B'}</b> Back on the bike`);
      back.style.display = input.using === 'touch' ? 'block' : 'none';
      if (all()) { S.hint(); if ((rest += dt) > 1.1) { over(); return { spot, f }; } }
      else if (hits.on && D.k.phase !== 'fly') { over(); rider(true); b.onStand = false; camSet = false; return null; }
      hits.on = 0;
    }
  }

  const steps = [
    { id: 'hand', *run() {
      b.x = 0; b.z = 90; b.y = height(0, 90); b.heading = Math.PI; b.vx = b.vz = 0; b.onStand = true; rider(false); poseBike(bare, b, false, 0.016);
      const arm = createArm(scene, { s: -1, bare: true }), eye = V(1.15, height(1, 90) + 1.62, 91.1), look = V(0.7, height(1, 90) + 0.75, 88.6);
      S.add(arm.root);
      const o = V(1.17, 0, 90.62); o.y = eye.y - 0.3;
      let curl = 0.35, up = 0, turn = 0;
      S.par((function* () { for (; ;) { const dt = yield; up = Math.min(1, up + dt * 0.9); turn = Math.min(1, turn + dt * 0.5); const k = ease(up), p = V(o.x, lerp(o.y - 0.45, o.y, k) + 0.004 * Math.sin(t * 1.7), o.z); arm.set(p, V(o.x + 0.17, p.y - 0.23, o.z + 0.24), curl, 1); S.look(V(eye.x, eye.y + 0.006 * Math.sin(t * 1.3), eye.z), look.clone().setY(lerp(look.y + 0.5, look.y, k)), 58); } })());
      S.dark = 1; bloop(sound, 0.05);
      yield* S.fade(0, 0.25);
      yield* S.wait(1.3);
      const move = function* (to, secs) { const c = curl; for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) / secs); curl = lerp(c, to, ease(q)); } };
      yield* S.press('Close your hand'); yield* move(1, 0.5); yield* S.wait(0.15);
      yield* S.press('Open it'); yield* move(0, 0.55); yield* S.wait(0.35);
      yield* move(1, 0.22); yield* move(0, 0.22); yield* move(1, 0.2); yield* move(0.1, 0.25);
      yield* S.wait(0.5);
      yield* S.line('Wow.', 1.3); yield* S.wait(0.4); yield* S.line('I thought AI was better than this.', 2.4);
      yield* S.fade(1, 0.35);
    } },
    { id: 'ride', *run() {
      Object.assign(got, { world: false, whirl: false, juggle: false });
      b.x = 0; b.z = 90; b.y = height(0, 90); b.heading = Math.PI; b.vx = b.vz = b.lean = 0; b.onStand = false; rider(true); camSet = false; hits.off = hits.on = 0; R.arrow.visible = true;
      let rode = 0, idle = 0, seen = false, up = false, hint = '', playing = false, tricks = 0;
      // What turns it round (Finn, 2026-12-24: let down by the AI, then "honestly, it's pretty fun, though", "wait, this is chill", from a 180 or a backflip): the first trick that comes off, then the next.
      const landed = () => { if (!b.trick) return; const what = b.trick; b.trick = null; if (b.looped) return; S.say(/!$/.test(what) ? what : what[0].toUpperCase() + what.slice(1) + '!', 1.1); sound.tone({ type: 'triangle', freq: 520, to: 1040, len: 0.18, vol: 0.05 }); if (++tricks === 1) S.par(chill('Honestly, it’s pretty fun, though.', 2.4)); else if (tricks === 2) S.par(chill('Wait. This is chill.', 2)); };
      const chill = function* (words, secs) { yield* S.wait(1.25); yield* S.line(words, secs); };
      const flipHint = () => input.using === 'touch' ? S.btn('hop', 'and steer, off the ramp') : b1(input.word('hop')) + 'and ' + b1(input.using === 'pad' ? 'Stick back' : 'Z') + 'held, off the ramp';
      const tell = s => { if (s !== hint) { hint = s; S.hint(s); } };
      set.buttons('ride'); S.later(() => { set.buttons(null); sound.quiet(); rider(true); b.onStand = false; back.style.display = 'none'; });
      rideFrame(0.016); chase(0.016);
      S.dark = 1; S.par(S.fade(0, 0.5));
      for (; ;) {
        const dt = yield;
        pads(); rideFrame(dt); chase(dt); catStep(dt, b.x, b.z);
        landed(); const v = speed(), d = far(); rode += v * dt; idle = v < 0.6 ? idle + dt : 0;
        if (d < 13 && !seen) { seen = true; S.say('A cat.', 1.8); meow(sound, 0.05); }
        if (d < 10) up = true;
        R.arrow.visible = !up || d > 25;
        const u = input.using;
        tell(up && d < 14 ? (v < 2.6 ? b1(u === 'touch' ? 'Walk' : input.word('alt')) + 'Hop off' : '') : rode < 14 || idle > 3 ? S.btn('pedal', 'Ride to the arrow') : !playing && !tricks && rode < 60 && b.z > RAMP.z - 3 ? flipHint() : playing && rode < 40 ? S.btn('hop', 'Hop') : '');
        if (hits.off && v < 2.6 && b.grounded) {
          hits.off = 0; hint = ''; S.hint(); playing = true;
          sound.quiet();
          const end = yield* kendama();
          if (end) { if (!tricks) yield* S.line('Honestly, it’s pretty fun, though.', 2.4); S.stood = end; return; }
          set.buttons('ride'); list(); rode = 20;
        }
        hits.off = hits.on = 0;
      }
    } },
    { id: 'end', *run() {
      // Quiet. He looks at the cat, and the cat looks at him.
      b.onStand = true; if (!S.stood) { b.x = 1.6; b.z = 4.6; b.heading = Math.PI * 0.85; }
      b.vx = b.vz = 0; b.y = height(b.x, b.z); rider(false); poseBike(bare, b, false, 0.016); R.arrow.visible = false; sound.quiet();
      const near = S.stood ? S.stood.spot : V(0.6, height(0.6, 4.2), 4.2), way = V(near.x - cat0.x, 0, near.z - cat0.z).normalize(), eye = [near.x, near.y + 1.62, near.z], look = [cat0.x, cat0.y + 0.22, cat0.z];
      let still = true;
      S.par((function* () { for (; ;) { const dt = yield; if (still) catStep(dt, near.x, near.z); } })());
      const was = camera.position.clone(), to = [cat0.x + way.x * 1.7, cat0.y + 0.62, cat0.z + way.z * 1.7];
      if (S.dark > 0.5) { S.look(eye, look, 50); yield* S.fade(0, 0.5); }
      yield* S.shot([eye, [cat0.x, cat0.y + 0.7, cat0.z], 55], [to, look, 36], 2.6);
      yield* S.wait(1.1);
      yield* S.line('I don’t remember typing a cat.', 2.6);
      yield* S.wait(0.7);
      meow(sound, 0.05);
      yield* S.wait(1.2);
      bloop(sound);
      // And back, and up, till all of it is there: a green square with a hill on it.
      const f0 = scene.fog.near, f1 = scene.fog.far, a = Math.atan2(way.x, way.z), p = V(...to), q = V(0, 0, 0), l = V(0, 0, 0);
      const camera0 = { near: camera.near, far: camera.far };
      R.more.visible = false; R.side.visible = true;
      S.wide(true);
      for (let w = 0, s = 0; s < 9;) {
        const dt = yield; s += dt; const k = ease(s / 9), e = k ** 2.1; w = a + 0.75 * k;
        scene.fog.near = lerp(f0, 500, e); scene.fog.far = lerp(f1, 900, e ** 0.7);
        const d = lerp(1.7, 350, e), h = lerp(p.y, 200, e); q.set(cat0.x * (1 - e) + Math.sin(w) * d, h, cat0.z * (1 - e) + Math.cos(w) * d); l.set(cat0.x * (1 - e), lerp(look[1], 22, e), cat0.z * (1 - e));
        camera.near = lerp(camera0.near, 6, e ** 0.7); camera.far = lerp(camera0.far, 900, e ** 0.5); S.look(q, l, lerp(36, 50, k)); camera.updateProjectionMatrix();
        if (s > 6 && s - dt <= 6) S.title('Second Best Day Ever');
      }
      const c = camera.position.clone();
      S.par((function* () { for (let s = 0; ;) { s += yield; const w = Math.atan2(c.x, c.z) + s * 0.02, d = Math.hypot(c.x, c.z); S.look([Math.sin(w) * d, c.y, Math.cos(w) * d], [0, 22, 0], 50); } })());
      yield* S.wait(2.2);
      yield* S.fade(1, 1.6);
      yield* S.wait(0.5);
    } },
  ];
  try { await set.run(steps.map(s => ({ id: s.id, run: () => s.run() })), from, each); }
  finally { removeEventListener('keydown', key); back.remove(); }
}

// The land, for chapter three (ch3.js), which goes on in it.
export { EDGE, SKY, height, world, build, cat0 };
