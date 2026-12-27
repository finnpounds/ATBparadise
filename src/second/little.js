// The little world grown: what chapters three and four of Second Best Day Ever (ch3.js, ch4.js) share. Riding any build round a flat-coloured
// world, walking about it as yourself seen from behind, getting on and off, the yellow arrow, picking a thing up; and playing sets one after
// another (his room, the game, his room again) as one part. The riding is toy.js's, with the bike and the land handed in. Loads no world.
import * as THREE from 'three';
import { tuneFor } from '../tune.js';
import { buildBike, poseBike, fuse } from '../bikeMesh.js';
import { fine } from '../partMesh.js';
import { createBike } from '../physics.js';
import { createRiding } from '../riding.js';
import { createGearDial } from '../geardial.js';
import { feelOf } from '../feel.js';
import { person, live } from '../peopleMesh.js';
import { HIS } from './home.js';
import { B, solid, openSet, theCat, meow } from './props.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

// What he is up to, as it stands along the top of the screen.
export const goalHtml = (words, done, of) => words ? `<span style="display:inline-block;font-size:1.3em;font-weight:700;background:#14161acc;border-radius:10px;padding:.3em .9em">${words}${of ? ` &nbsp;<span style="color:#ffe27a">${done} of ${of}</span>` : ''}</span>` : '';

// Sets, one after another: [{ ids, play(from) }]. Starts at the one that has the step `from`; black behind them while the next is built.
export async function inTurn(how, list) {
  const black = document.createElement('div'); black.style.cssText = 'position:fixed;inset:0;z-index:54;background:#000'; document.body.append(black);
  try {
    let from = how.from;
    for (let i = Math.max(0, list.findIndex(s => s.ids.includes(from))); i < list.length; i++) { await new Promise(r => setTimeout(r, 30)); await list[i].play({ ...how, from: list[i].ids.includes(from) ? from : undefined }); from = null; }
  } finally { black.remove(); }
}

// The set the game is drawn on: no tone curve, a flat sky, fog a few feet off, light enough on people and bikes to tell a finger from a finger.
export function openLittle({ settings = {}, leave, sky = 0x8ec5ff, fov = 58, near = 9, far = 38, shadows = false }) {
  const set = openSet({ settings, leave, sky, fov, shadows, exposure: 1 }), { S, scene, input, ticks } = set;
  set.renderer.toneMapping = THREE.NoToneMapping;
  const amb = new THREE.AmbientLight(0xffffff, 2.1), sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(0.5, 1, 0.8);
  scene.add(amb, sun, sun.target); scene.fog = new THREE.Fog(sky, near, far);
  // △ (F) gets off, ◯ (B) back on, as in chapter two; fingers have a button for it.
  const hits = { off: 0, on: 0 }, was = {}, key = e => { if (e.repeat) return; if (e.code === 'KeyF') hits.off = 1; if (e.code === 'KeyB') hits.on = 1; };
  addEventListener('keydown', key);
  const L = { ...set, settings, amb, sun, hits, t: 0,
    pads() { const p = [...(navigator.getGamepads?.() ?? [])].find(q => q?.connected && q.buttons.length > 9); for (const [i, n] of [[3, 'off'], [1, 'on']]) { const v = (p?.buttons[i]?.value ?? 0) > 0.5; if (v && !was[i]) hits[n] = 1; was[i] = v; } },
    // Words for a hint while the player has the stick: the button's own name on fingers, whose taps aren't presses then.
    say: (what, words) => `<b>${input.using === 'touch' ? { go: 'Work', off: 'Walk', on: 'Bike' }[what] ?? input.word(what) : { off: input.word('alt'), on: input.using === 'pad' ? '◯' : 'B' }[what] ?? input.word(what)}</b>${words}`,
    // Which controls are up: 'ride', 'walk' or null.
    controls(kind) { set.buttons(kind === 'walk' ? 'little' : kind); hits.on = hits.off = 0; },
    run: async (steps, from, each) => { try { await set.run(steps, from, each); } finally { removeEventListener('keydown', key); } } };
  ticks.push(dt => { L.t += dt; });
  // A hint, set only when it changes.
  let last = null;
  L.tell = html => { if (html !== last) { last = html; S.hint(html); } };
  L.fresh = () => { last = null; };
  // What he is up to, in a few words along the top for as long as it takes (Finn, 2026-12-26: "the mission objectives are not railroaded enough"). done, of: how many of how many.
  let aim = null;
  L.goal = (words, done, of) => { const t = goalHtml(words, done, of); if (t !== aim) { aim = t; S.top(t); } };
  return L;
}

// The arrow from chapter two: yellow, over the top, and the fog leaves it alone.
export function arrowOver(L) {
  const s = new THREE.Shape([[-0.5, 2.2], [0.5, 2.2], [0.5, 0.9], [1.15, 0.9], [0, -0.5], [-1.15, 0.9], [-0.5, 0.9]].map(p => new THREE.Vector2(...p)));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }).translate(0, 0, -0.25), [new THREE.MeshBasicMaterial({ color: 0xffd91a, fog: false }), new THREE.MeshBasicMaterial({ color: 0xd9a900, fog: false })]);
  const A = { m, at: V(0, 0, 0), over(p, up = 3, size = 1) { m.visible = !!p; if (p) A.at.copy(p).y += up; m.scale.setScalar(size); } };
  L.scene.add(m); m.visible = false;
  // And a line of flat ones along the ground, from his feet to where it points. lead(from, height): each frame; lead(null): away.
  const c = new THREE.Shape([[0, 0.55], [0.5, 0], [0.5, -0.34], [0, 0.2], [-0.5, -0.34], [-0.5, 0]].map(p => new THREE.Vector2(...p))), MOST = 14, GAP = 2.4, o = new THREE.Object3D(), up = V(0, 0, 0);
  const way = new THREE.InstancedMesh(new THREE.ShapeGeometry(c).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffd91a, fog: false, side: THREE.DoubleSide }), MOST); way.frustumCulled = false; way.visible = false; L.scene.add(way);
  A.lead = (from, height) => {
    const dx = from ? A.at.x - from.x : 0, dz = from ? A.at.z - from.z : 0, d = Math.hypot(dx, dz); way.visible = !!from && m.visible && d > 3.4; if (!way.visible) return;
    const ux = dx / d, uz = dz / d, slip = L.t * 1.6 % GAP; let n = 0;
    for (let q = 1.6 + slip; q < d - 0.9 && n < MOST; q += GAP) { const x = from.x + ux * q, z = from.z + uz * q, e = 0.4; o.position.set(x, height(x, z) + 0.07, z); up.set(x + ux, height(x + ux * e, z + uz * e) + 0.07 + (height(x + ux * e, z + uz * e) - height(x, z)) * (1 / e - 1), z + uz); o.lookAt(up); o.scale.setScalar(Math.min(1, (q - 1.6) / 1.2 + 0.05, (d - 0.9 - q) / 0.8 + 0.05)); o.updateMatrix(); way.setMatrixAt(n++, o.matrix); }
    way.count = n; way.instanceMatrix.needsUpdate = true;
  };
  L.ticks.push(() => { m.position.copy(A.at); m.position.y += 0.35 * Math.sin(L.t * 2.4) * m.scale.x; m.rotation.y = L.t * 1.3; });
  return A;
}

// Riding in a flat little world of a story's own (here and in toy.js): the game's own riding (riding.js), with your settings, on a bike and a land handed in, and its
// camera. cut(): the next picture starts right behind the bike. moved(p, by): the world went round, the camera with it.
export function littleRiding({ b, world, camera, sound, input, settings }) {
  const R = createRiding({ bike: b, camera, world, sound, settings: () => settings, feel: () => feelOf(settings), rumble: (pad, ...a) => input.rumble(...a), dial: createGearDial() }), cam = V(0, 0, 0); let set = false;
  return { cut() { set = false; R.placed(); }, moved(p, by) { cam[p] += by; },
    step(dt, still) {
      const i = input.ride(b, dt); i.walk = 0;
      if (still) Object.assign(i, { pedal: 0, front: 0.4, rear: 0.4, steer: 0, hop: 0, hopHeld: 0, stand: 0, lean: 0, back: 0 });
      R.step(i, dt, { pad: input.pad }); return i;
    },
    turning: R.turning, heard: (i, dt) => R.heard(i, dt, { pad: input.pad }),
    chase(dt) { if (set) camera.position.copy(cam); camera.up.set(0, 1, 0); R.chase(dt, { pad: input.pad, lookX: input.look.x, lookY: input.look.y, fresh: !set }); set = true; cam.copy(camera.position); } };
}

// A build to ride in `world`. edge: the world goes round, that far from its middle. mesh.on and mesh.off: with him on it, and by itself.
export function rideKit(L, { build, world, edge = 0, who = HIS, onWrap = null }) {
  const { S, scene, sound, input, camera, settings } = L, tune = tuneFor(build), b = createBike(0, 0, 0, world, tune);
  const [m, bare] = [true, false].map(on => { const g = fine(true, () => buildBike(build, { rider: on, who })); fuse(g); scene.add(g); g.visible = false; return g; });
  b.tune = tune; b.auto = settings.auto !== false; const go = littleRiding({ b, world, camera, sound, input, settings });
  const R = { b, m, bare, tune, crank: () => b.crank,
    show(how) { m.visible = how === 'on'; bare.visible = how === 'off'; b.onStand = how === 'off'; if (how === 'off') { b.vx = b.vz = 0; poseBike(bare, b, false, 0.016); } sound.quiet(); },
    put(x, z, heading) { b.x = x; b.z = z; b.y = world.height(x, z); b.heading = heading; b.vx = b.vz = 0; b.vy = 0; go.cut(); poseBike(bare, b, false, 0.016); poseBike(m, b, false, 0.016); },
    speed: () => Math.hypot(b.vx, b.vz), at: () => V(b.x, b.y, b.z),
    cut: go.cut,
    frame(dt, still = false) {
      const i = go.step(dt, still);
      if (edge) for (const p of ['x', 'z']) if (Math.abs(b[p]) > edge) { const by = -Math.sign(b[p]) * edge * 2; b[p] += by; go.moved(p, by); onWrap?.(); }
      poseBike(m, b, go.turning(i), dt); go.heard(i, dt);
      return i;
    },
    chase: go.chase,
    drop() { m.removeFromParent(); bare.removeFromParent(); sound.quiet(); } };
  return R;
}

// Him on foot, seen from behind: the stick walks and runs him the way the camera looks. hands: what peopleMesh.js calls want.hands.
export function walkKit(L, { world, edge = 0, who = HIS }) {
  const { S, scene, sound, input } = L, me = person(who), cam = V(0, 0, 0), aim = V(0, 0, 0); scene.add(me); me.visible = false;
  let camSet = false, stepped = 0, pitch = 0;
  const W = { me, x: 0, y: 0, z: 0, face: 0, v: 0, yaw: 0, hands: null, look: null, far: 3.7, more: {}, soft: null, clear: null,   // soft(x, z): how his step sounds there; clear(x, z): how far over the ground the camera keeps
    put(x, z, face) { Object.assign(W, { x, z, face, v: 0, yaw: face, y: world.height(x, z) }); me.userData.life.placed = false; camSet = false; W.pose(0.016); },
    show(on) { me.visible = on; }, at: () => V(W.x, W.y, W.z), cut() { camSet = false; },
    near: (p, d) => Math.hypot(p.x - W.x, p.z - W.z) < d,
    pose(dt) { live(me, dt, { x: W.x, y: W.y, z: W.z, face: W.face, look: W.look, hands: W.hands, rest: 0, ...W.more }); },
    frame(dt, { free = true, top = 4.2 } = {}) {
      const { x: sx, y: sy } = input.stick, big = free ? Math.min(1, Math.hypot(sx, sy)) : 0, s = Math.sin(W.yaw), c = Math.cos(W.yaw);
      W.v += ((big > 0.05 ? big * top : 0) - W.v) * Math.min(1, dt * (big > 0.05 ? 6 : 10));
      if (big > 0.05) { const to = Math.atan2(s * sy - c * sx, c * sy + s * sx); W.face = wrapA(W.face + wrapA(to - W.face) * Math.min(1, dt * 9)); if (!input.look.x && sy > -0.4) W.yaw = wrapA(W.yaw + wrapA(W.face - W.yaw) * Math.min(1, dt * 1.5 * Math.abs(sx))); }
      W.yaw = wrapA(W.yaw - input.look.x * 2.6 * dt); pitch = clamp(pitch + input.look.y * 1.4 * dt, -0.5, 0.7);
      if (W.v > 0.02) {
        W.x += Math.sin(W.face) * W.v * dt; W.z += Math.cos(W.face) * W.v * dt;
        const hit = world.blocked(W.x, W.z, 0); if (hit) { W.x += hit[0] * hit[2]; W.z += hit[1] * hit[2]; }
        if (edge) for (const p of ['x', 'z']) if (Math.abs(W[p]) > edge) { const by = -Math.sign(W[p]) * edge * 2; W[p] += by; cam[p] += by; aim[p] += by; me.userData.life[p] += by; }
        if ((stepped += W.v * dt) > 0.62 + W.v * 0.12) { stepped = 0; (W.soft?.(W.x, W.z) ?? (() => sound.tone({ noise: true, freq: 420 + 160 * Math.random(), len: 0.05, vol: 0.028 })))(); }
      }
      const y = world.height(W.x, W.z); W.y += (y - W.y) * Math.min(1, dt * 14);
      W.pose(dt);
      return big > 0.05;
    },
    chase(dt) {
      const s = Math.sin(W.yaw), c = Math.cos(W.yaw), d = W.far * (1 - 0.25 * pitch), x = W.x - s * d + c * -0.35, z = W.z - c * d - s * -0.35, y = Math.max(W.y + 1.95 + pitch * -1.4, world.height(x, z) + (W.clear?.(x, z) ?? 0.35)), q = camSet ? 1 - Math.exp(-dt * 8) : 1;
      cam.set(lerp(cam.x, x, q), lerp(cam.y, y, q), lerp(cam.z, z, q)); aim.set(lerp(aim.x, W.x + s * 1.5, q), lerp(aim.y, W.y + 1.3 + pitch * 2.6, q), lerp(aim.z, W.z + c * 1.5, q));
      camSet = true; S.look(cam, aim, 58);
    } };
  return W;
}

// Off the bike and on foot beside it, or back on. One at a time: G.on says whether he's riding.
export function getAbout(L, R, W, { foot = true } = {}) {
  const G = { on: true, R, W, may: true,
    ride(at = null) { G.on = true; if (at) G.R.put(...at); G.R.show('on'); G.R.b.onStand = false; W.show(false); L.controls('ride'); G.R.cut(); },
    walk(at = null) {
      G.on = false; const b = G.R?.b; if (b) { b.vx = b.vz = 0; G.R.show('off'); }
      if (at) W.put(...at); else { const s = 0.75; W.put(b.x + Math.cos(b.heading) * s, b.z - Math.sin(b.heading) * s, b.heading); }
      W.show(true); L.controls('walk');
    },
    // A frame of whichever it is, the camera too. Returns nothing: look at G.on, G.at().
    frame(dt) {
      L.pads();
      if (G.on) {
        G.R.frame(dt); G.R.chase(dt);
        if (foot && G.may && L.hits.off && G.R.speed() < 3 && G.R.b.grounded) G.walk();
      } else {
        W.frame(dt); W.chase(dt);
        if (L.hits.on && G.may && G.byBike()) G.ride();
      }
      L.hits.off = L.hits.on = 0;
    },
    byBike: () => !G.on && !!G.R && G.R.bare.visible && Math.hypot(G.R.b.x - W.x, G.R.b.z - W.z) < 2.2,
    at: () => G.on ? G.R.at() : W.at(), stop: () => { G.R?.show('none'); W.show(false); L.controls(null); L.sound.quiet(); } };
  return G;
}

// The cat, in the game: sits, looks at whoever is there, trots to where it is sent.
export function catIn(L, world) {
  const cat = theCat(), p = V(0, 0, 0), C = { cat, at: p, root: cat.root, to: null, look: null, quiet: 8,
    put(x, z, face = 0) { p.set(x, world.height(x, z), z); cat.root.position.copy(p); cat.root.rotation.y = face; C.to = null; },
    step(dt, watch = null) {
      let v = 0, face = cat.root.rotation.y;
      if (C.to) { const dx = C.to.x - p.x, dz = C.to.z - p.z, d = Math.hypot(dx, dz); if (d < 0.1) C.to = null; else { v = Math.min(3.2, 0.9 + d * 0.5); const s = Math.min(d, v * dt); p.x += dx / d * s; p.z += dz / d * s; p.y = C.to.y ?? world.height(p.x, p.z); face = Math.atan2(dx, dz); cat.root.position.copy(p); } }
      else if (watch) face = Math.atan2(watch.x - p.x, watch.z - p.z);
      cat.root.rotation.y += wrapA(face - cat.root.rotation.y) * Math.min(1, dt * (v ? 7 : 1.6));
      cat.step(dt, v, L.t);
      if ((C.quiet -= dt) < 0) { C.quiet = 16 + 10 * Math.random(); if (watch && Math.hypot(watch.x - p.x, watch.z - p.z) < 8) meow(L.sound, 0.025, 1.05); }
    } };
  L.scene.add(cat.root);
  return C;
}
// Everything flat: a list as solid() takes, in colours no light touches. tint: one material for them all, so that a whole town can go to evening at once.
export function flatly(list, mat = new THREE.MeshBasicMaterial({ vertexColors: true })) { const g = solid(list, false); g.traverse(o => { if (!o.isMesh) return; const G = o.geometry; if (mat.vertexColors && !G.attributes.color) { const c = o.material.color, a = new Float32Array(G.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) c.toArray(a, i); G.setAttribute('color', new THREE.BufferAttribute(a, 3)); } o.material = mat; }); return g; }
export { B };
