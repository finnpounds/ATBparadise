// Plays the story's cutscenes (scenes.js): the camera, the black bars and words, the people and things put out for one, and skipping. The world
// behind stands still but for the wind, the water and the lifts. main.js asks play(id, then) and, while on(), calls frame(dt) instead of riding.
import * as THREE from 'three';
import * as world from './world.js';
import { SCENES, playable } from './scenes.js';
import { person, live, act } from './peopleMesh.js';
import { catProp } from './creature.js';
import { bakeFlat } from './partMesh.js';

const FADE = 0.35, GRACE = 0.7, PATIENCE = 8, BLACK = 2.5, LAND = 4;      // seconds: to black and back; before a press skips (the last stroke of a repair is not one); waiting for a good moment to start; the longest black between two scenes
const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const box = (g, w, h, d, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
const ease = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

// The work order: old paper, a coffee ring, and Wren's hand.
function paper(lines) {
  const c = document.createElement('canvas'), q = c.getContext('2d');
  c.width = 512; c.height = 700;
  q.fillStyle = '#efe4c6'; q.fillRect(0, 0, 512, 700);
  q.strokeStyle = 'rgba(70,90,120,.25)'; q.lineWidth = 2;
  for (let y = 170; y < 680; y += 62) { q.beginPath(); q.moveTo(30, y); q.lineTo(482, y); q.stroke(); }
  q.fillStyle = '#2f5d46'; q.font = 'bold 34px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; q.fillText('WORK ORDER', 34, 66); q.fillRect(34, 84, 444, 4);
  for (const [r, w, a, o] of [[92, 13, 0.3, 0.4], [88, 5, 2.2, 3.6], [97, 3, 4.4, 1.5]]) { q.strokeStyle = 'rgba(112,66,28,.34)'; q.lineWidth = w; q.beginPath(); q.arc(362, 520, r, a, a + 6.28 - o); q.stroke(); }
  q.fillStyle = '#26324a'; q.font = '46px "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
  lines.forEach((l, i) => { q.save(); q.translate(44, 162 + i * 62); q.rotate(-0.018 + (i % 2) * 0.012); q.fillText(l, 0, 0, 430); q.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.273), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }));
}
// Things put out for a scene: each a group with the few moves scenes.js asks of it.
const PROPS = {
  // Smoke from a chimney, thick enough to be seen against a bright sky: grey lumps going up, swelling and thinning. at(x, y, z) where from, rise(t) seconds since it was lit.
  smoke() {
    const g = new THREE.Group(), lumps = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0x9b9995, flatShading: true, transparent: true, depthWrite: false })); g.add(m); return m; });
    return { g, at(x, y, z) { g.position.set(x, y, z); }, rise(t) {
      lumps.forEach((m, i) => { const born = i * 0.42, k = ((t - born) % 3.8) / 3.8; m.visible = t > born; if (!m.visible) return;
        m.position.set(k * k * 2.2 + Math.sin(i * 2.4 + k * 3) * 0.18, k * 4.6, Math.cos(i * 1.7) * 0.2 * k); m.scale.setScalar(0.26 + k * 0.95); m.rotation.set(i, i * 2 + k, 0); m.material.opacity = 0.8 * (1 - k) ** 0.8; });
    } };
  },
  // The little ferry, bow toward +z: a white hull with a teal band, a striped awning aft, open forward, and a ramp at the bow.
  ferry() {
    const g = new THREE.Group(), b = new THREE.Group(), ramp = new THREE.Group();
    box(b, 4, 1.3, 12, 0xf4f1e6, 0, 0.25, 0); box(b, 4.1, 0.28, 12.2, 0x1f7f7a, 0, 0.72, 0); box(b, 3.7, 0.1, 11.8, 0x9c7a52, 0, 0.93, 0);
    for (const s of [-1, 1]) { box(b, 0.12, 0.7, 11.6, 0xf4f1e6, s * 1.96, 1.3, 0); box(b, 0.18, 0.08, 11.7, 0x9c7a52, s * 1.96, 1.68, 0); for (const z of [-5.4, -2.6]) box(b, 0.1, 2, 0.1, 0xd1d5db, s * 1.75, 2.3, z); box(b, 0.5, 0.4, 2.2, 0x7a4b2a, s * 1.45, 1.2, -4); }
    for (let k = 0; k < 6; k++) box(b, 0.64, 0.1, 3.8, k % 2 ? 0xf4f1e6 : 0xc0392b, -1.6 + k * 0.64, 3.34, -4);
    box(b, 1, 1, 0.7, 0xe8e2d4, 0, 1.45, -4.9); box(b, 0.07, 2.4, 0.07, 0xd1d5db, 0, 2.6, -5.9); box(b, 0.04, 0.55, 0.9, 0xf0c040, 0, 3.5, -6.3);
    for (const z of [-1, 2.5]) for (const s of [-1, 1]) box(b, 0.2, 0.5, 0.5, 0x23262a, s * 2.1, 0.5, z);
    bakeFlat(b);
    box(ramp, 3.2, 0.1, 3.8, 0x9c7a52, 0, 0, 1.9); for (let k = 0; k < 5; k++) box(ramp, 3.1, 0.03, 0.07, 0x6b4f33, 0, 0.06, 0.5 + k * 0.75);
    ramp.position.set(0, 0.95, 5.95);
    g.add(b, bakeFlat(ramp));
    g.rotation.order = 'YXZ';
    return { g, at(x, y, z, yaw) { g.position.set(x, y, z); g.rotation.y = yaw; }, rock(a) { g.rotation.z = a; }, ramp(k) { ramp.rotation.x = -1.25 + 1.3 * k; } };
  },
  cat(coat) {
    const { root, pose } = catProp(coat);
    // d metres along a way, then sat at its end facing q.
    return { g: root, walk(path, d, q) {
      const [x, z, yaw] = path.at(d), there = d >= path.len, k = ease((d - path.len) / 0.6);
      root.position.set(x, world.height(x, z), z);
      root.rotation.y = there ? Math.atan2(q.x - x, q.z - z) : yaw;
      pose({ sit: k, swing: there ? 0 : 0.5, phase: d * 16, headDown: there ? -0.35 * k : 0, tail: there ? 0.1 : 0.6 });
    } };
  },
  broom(who) {
    const g = new THREE.Group();
    box(g, 0.028, 1.35, 0.028, 0xb08a57, 0, 0.72, 0); box(g, 0.34, 0.12, 0.07, 0xc9a24a, 0, 0.06, 0);
    who.me.add(bakeFlat(g));
    return { g: null, sweep(s) { g.position.set(0.02 + s * 0.24, 0, 0.42); g.rotation.set(-0.16, 0, s * 0.2); } };
  },
  // The drawer under your workbench (main.js buildShed, whose top is 0.87 to 0.93 m up): it opens, and what is in it can be held up to read.
  drawer(lines) {
    const g = new THREE.Group(), b = new THREE.Group(), d = new THREE.Group(), WOOD = 0x9b7448, DARK = 0x6b4f33;
    for (const x of [-0.22, 0.36]) box(b, 0.04, 0.24, 0.5, DARK, x, 0.75, -0.21);
    box(b, 0.62, 0.02, 0.5, DARK, 0.07, 0.64, -0.21); box(b, 0.62, 0.24, 0.02, DARK, 0.07, 0.75, -0.45);
    box(d, 0.48, 0.02, 0.44, DARK, 0, -0.09, -0.2); for (const s of [-1, 1]) box(d, 0.02, 0.16, 0.44, WOOD, s * 0.24, -0.02, -0.2); box(d, 0.5, 0.21, 0.03, 0xa67d4e, 0, 0, 0.03); box(d, 0.12, 0.025, 0.04, 0xc9a24a, 0, 0.02, 0.06);
    box(d, 0.05, 0.02, 0.2, 0x9ca3af, -0.16, -0.07, -0.18, 0, 0.4); box(d, 0.09, 0.03, 0.09, 0x2f8a4f, 0.17, -0.065, -0.3);
    const p = paper(lines);
    bakeFlat(b); bakeFlat(d);
    d.add(p); g.add(b, d);
    const lie = () => { p.position.set(0.02, -0.066, -0.17); p.rotation.set(-Math.PI / 2, 0, 0.12); };
    lie();
    const put = k => { d.position.set(0.07, 0.758, 0.03 + 0.34 * k); };
    put(0);
    return { g, at(x, y, z, yaw) { g.position.set(x, y, z); g.rotation.y = yaw; }, pull: put, lift(k) { lie(); p.position.lerp(new THREE.Vector3(-0.07, 0.33, 0.02), k); p.rotation.x = -Math.PI / 2 * (1 - k) - 0.28 * k; p.rotation.z = 0.12 - 0.09 * k; } };
  },
};

// from: what the game lends (main.js): keeper() a figure of Hal, you(pose | null), train(metres | null), ghost(t | null), draw(id, up, s, closing) (stageDraw, drawbridges.js), rail({ name, s, dir } | null) a Loop Line train (trains.js), show (repairMesh.js),
// here(), kits() what lies opened up at the repairs, night() is it dark, tide(0 to 1 | null) how far out the sea is, hide(names) people of the game drawn twice otherwise, sound, sun(hour | null), set(on) the screen, view(x, y, z, dt) sky, land and light, busy().
export function createCutscene({ scene, camera, from }) {
  const el = document.getElementById('scene'), dark = el.querySelector('.dark'), titleEl = el.querySelector('.title'), sayEl = el.querySelector('.say');
  let now = null, waiting = null, actors = [], groups = [];
  const at = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();

  function stage() {
    return {
      show: from.show, here: from.here(), done: from.done(), kits: from.kits(), night: from.night(), tide: from.tide,
      sound: (name, ...args) => from.sound[name]?.(...args),
      you: from.you, train: from.train, ghost: from.ghost, draw: from.draw, rail: from.rail, sun: from.sun,
      // Someone: 'Hal', or a name and their colours; size under 1 for a child. along() walks or runs them, stand() has them stay, watching q.
      person(name, colours, size = 1) {
        const me = name === 'Hal' ? from.keeper() : person(colours), g = new THREE.Group(), p = { me, name, hands: null, look: true };
        let x = 0, z = 0, yaw = 0, eye = null;
        g.scale.setScalar(size); g.add(me); scene.add(g); groups.push(g);
        const put = (u, v, w, q) => { if (!g.visible) me.userData.life.placed = false; x = u; z = v; yaw = w; eye = q; g.visible = true; };
        Object.assign(p, {
          along(path, d, q = null) { const [u, v, w] = path.at(d), there = d >= path.len; put(u, v, there && q ? Math.atan2(q.x - u, q.z - v) : w, there ? q : null); },
          stand(u, v, q) { put(u, v, Math.atan2(q.x - u, q.z - v), q); },
          hide() { g.visible = false; },
          act: what => act(me, what),
          frame(dt) { if (g.visible) live(me, dt * (size < 1 ? 1.25 : 1), { x: x / size, y: world.height(x, z) / size, z: z / size, face: yaw, look: p.look && eye ? [eye.x / size, (world.height(eye.x, eye.z) + 1.5) / size, eye.z / size] : null, hands: p.hands, rest: p.look ? null : 0 }); },
        });
        g.visible = false;
        actors.push(p);
        return p;
      },
      prop(kind, ...args) { const p = PROPS[kind](...args); if (p.g) { scene.add(p.g); groups.push(p.g); } return p; },
    };
  }
  function begin({ id, then, into }) {
    now = { id, then, into, t: 0, n: -1, shot: null, st: 0, def: null, fov: camera.fov, near: camera.near, opening: SCENES[id].black ? 0 : FADE, end: 0 };
    dark.style.transition = 'none'; dark.style.opacity = SCENES[id].black ? 1 : 0;
    el.hidden = false; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    from.set(true);
  }
  function build() {
    let def = null;
    try { def = SCENES[now.id](stage()); } catch (e) { console.error('scene', now.id, e); }
    if (!def) return finish();
    now.def = def;
    from.hide(actors.map(p => p.name).filter(Boolean));
    from.sun(def.sun ?? null);
    next();
    if (!now.hold) fadeUp();
  }
  const fadeUp = () => { dark.style.transition = `opacity ${FADE}s`; dark.style.opacity = 0; };
  function next() {
    const s = now.shot = now.def.shots[++now.n];
    now.st = 0;
    if (!s) return finish();
    now.hold = s.far && from.land ? LAND : 0;            // far: a shot somewhere else on the map stays black until the land there is made (LAND s at most)
    if (now.hold) { dark.style.transition = 'none'; dark.style.opacity = 1; }
    s.start?.();
    camera.fov = s.fov ?? 50; camera.near = 0.08; camera.updateProjectionMatrix();
    titleEl.innerHTML = '<b></b><span></span>'; titleEl.children[0].textContent = s.title ?? ''; titleEl.children[1].textContent = s.sub ?? ''; titleEl.classList.toggle('show', !!s.title);
    sayEl.innerHTML = '<small></small><span></span>'; sayEl.children[0].textContent = s.say?.[0] ?? ''; sayEl.children[1].textContent = s.say?.[1] ?? ''; sayEl.classList.toggle('show', !!s.say);
  }
  function finish() {
    const was = now;
    now = null;
    was.def?.end?.();
    for (const g of groups) { scene.remove(g); g.traverse(o => { o.geometry?.dispose(); o.skeleton?.dispose?.(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); }
    actors = []; groups = [];
    for (const k in from.show) from.show[k] = null;
    from.you(null); from.train(0); from.ghost(null); from.rail(null); from.hide(null); from.sun(null); from.tide(null);
    camera.fov = was.fov; camera.near = was.near; camera.updateProjectionMatrix();
    titleEl.classList.remove('show'); sayEl.classList.remove('show');
    // Cut on black, and the game comes up out of it. It is ridden from the first frame: the fade is only drawn over it.
    dark.style.transition = 'none'; dark.style.opacity = 1; void dark.offsetWidth;
    el.classList.remove('on');
    from.set(false);
    was.then?.();
    // With another scene to come (`into`), it stays black until that one is, or for BLACK seconds at most: no blink of the game between them.
    const until = performance.now() + (was.into ? BLACK * 1000 : 0), up = () => {
      if (now) return;
      if (was.into && !was.into() && performance.now() < until) return setTimeout(up, 30);
      dark.style.transition = `opacity ${FADE + 0.1}s`; dark.style.opacity = 0;
      setTimeout(() => { if (!now) el.hidden = true; }, 700);
    };
    up();
  }
  return {
    on: () => !!now,
    due: () => !!waiting,
    has: playable,
    pose: q => from.you(q),
    add: more => Object.assign(SCENES, more),      // scenes kept in a file of their own (hurry/films.js)
    id: () => now?.id ?? null,
    // Play it as soon as there is a good moment (tick), then `then()`: that is called whether it is seen, skipped or dropped. at_once: now. into: says when a scene that follows has gone black itself.
    play(id, then, at_once = false, into = null) {
      if (!(id in SCENES)) return then?.();
      if (now || waiting) { const old = (waiting ?? now).then; (waiting ?? now).then = () => { old?.(); then?.(); }; return; }   // one at a time: its words come after this one's
      if (at_once) begin({ id, then, into }); else waiting = { id, then, into, left: PATIENCE };
    },
    // Each frame of the game with no screen open: free, when nothing else is going on.
    tick(dt, free) {
      if (!waiting) return;
      const w = waiting;
      if (free) { waiting = null; begin(w); }
      else if ((w.left -= dt) <= 0) { waiting = null; w.then?.(); }
    },
    skip() { if (now && now.t > GRACE) finish(); },
    frame(dt) {
      now.t += dt;
      if (!now.def) {                                 // going to black over the view as it was
        dark.style.opacity = Math.min(1, now.opening ? now.t / now.opening : 1);
        if (now.t >= now.opening) build();
        if (!now) return;
        if (!now.def) return from.view(camera.position.x, camera.position.y, camera.position.z, dt);
      }
      const s = now.shot, k = ease(now.st / s.s);
      s.frame?.(now.st, dt);
      for (const p of actors) p.frame(dt);
      at.copy(a.set(...s.from)); if (s.to) at.lerp(b.set(...s.to), k);
      look.copy(a.set(...s.look)); if (s.lookTo) look.lerp(b.set(...s.lookTo), k);
      camera.position.copy(at); camera.lookAt(look); camera.updateMatrixWorld();
      from.view(look.x, look.y, look.z, dt);
      if (now.hold) { if ((now.hold = Math.max(0, now.hold - dt)) && from.land()) return; now.hold = 0; fadeUp(); }
      if ((now.st += dt) >= s.s) next();
    },
  };
}
