// What chapter eight of Second Best Day Ever (ch8.js) is made of: the bolt that sticks out of the world and the wrench that turns it, flashlights,
// the ones who come along behind you on their bikes, the sky that has come loose, a blanket, and somebody who can't be seen.
// Others are welcome to them: turnIt, torch, pool, crew and hide need nothing but D (outdoors.js).
import * as THREE from 'three';
import { solid, B, C, dice, createArm } from './props.js';
import { nameTag, PLAYERS } from './cast.js';
import { says } from './statues.js';
import { note, noted } from './save.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const BRASS = 0xd6a53a, STEEL = 0xb9c0c8;

// ---- Things ----
// A bolt sticking out of the world, chest high on an iron post. Its head faces +z; nut.rotation.z turns it.
export function boltPost(h = 1.34) {
  const root = new THREE.Group(), iron = 0x33393f, nut = new THREE.Group();
  root.add(solid([[C(0.21, 0.27, 0.1, 10), iron, 0, 0.05, 0], [C(0.085, 0.11, h - 0.1, 10), iron, 0, (h - 0.1) / 2, 0], [C(0.13, 0.13, 0.05, 10), 0x434b53, 0, 0.32, 0], [C(0.155, 0.1, 0.16, 10), iron, 0, h - 0.14, 0], [C(0.165, 0.165, 0.24, 14).rotateX(Math.PI / 2), iron, 0, h, -0.02], [new THREE.SphereGeometry(0.165, 14, 8).scale(1, 1, 0.45), 0x434b53, 0, h, -0.14],
    ...[0, 1, 2, 3].map(i => [C(0.028, 0.028, 0.03, 6), 0x59626b, 0.2 * Math.sin(i * 1.571 + 0.78), 0.11, 0.2 * Math.cos(i * 1.571 + 0.78)])]));
  nut.add(solid([[C(0.128, 0.128, 0.022, 24).rotateX(Math.PI / 2), 0xb98a2c, 0, 0, 0.011], [C(0.092, 0.092, 0.075, 6).rotateX(Math.PI / 2), BRASS, 0, 0, 0.058], [C(0.07, 0.088, 0.012, 24).rotateX(Math.PI / 2), 0xe8c063, 0, 0, 0.1], [B(0.09, 0.008, 0.004), 0x9a7426, 0, 0, 0.107]]));
  nut.position.set(0, h, 0.1); root.add(nut);
  return { root, nut, h };
}
// The wrench: long, open at one end, a ring at the other. Lies along +x from the middle of the jaw.
export function wrench(len = 0.44) {
  const s = 1.62, out = [[B(len - 0.1, 0.03 * s * 0.8, 0.015), STEEL, len / 2 + 0.03, 0, 0], [B(len - 0.16, 0.012, 0.019), 0x949ba4, len / 2 + 0.03, 0, 0], [new THREE.TorusGeometry(0.036, 0.016, 8, 16), STEEL, len + 0.02, 0, 0]];
  const jaw = new THREE.Shape(); jaw.absarc(0, 0, 0.128, 0.7, Math.PI * 2 - 0.7, false); jaw.lineTo(0.082, -0.081); jaw.lineTo(-0.045, -0.081); jaw.lineTo(-0.093, 0); jaw.lineTo(-0.045, 0.081); jaw.lineTo(0.082, 0.081);
  out.push([new THREE.ExtrudeGeometry(jaw, { depth: 0.024, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -0.012).rotateZ(Math.PI), STEEL]);
  return solid(out);
}
// A flashlight, its lens toward +z. glass is what shines.
export function torch(color = 0xd23b2c) {
  const g = solid([[C(0.019, 0.019, 0.13, 10).rotateX(Math.PI / 2), color, 0, 0, 0], [C(0.031, 0.02, 0.045, 12).rotateX(Math.PI / 2), 0x2a2c30, 0, 0, 0.082], [B(0.012, 0.008, 0.03), 0x16171a, 0, 0.021, 0.02]]), glass = new THREE.Mesh(new THREE.CircleGeometry(0.029, 14), GLASS);
  glass.position.z = 0.106; g.add(glass, glow(0.34, 0.8)); g.children.at(-1).position.z = 0.14; return g;
}
const GLASS = new THREE.MeshBasicMaterial({ color: 0xfff3cf, fog: false });
let soft = null;
const softMap = () => { if (soft) return soft; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#ffffffb0'); g.addColorStop(0.75, '#ffffff30'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); soft = new THREE.CanvasTexture(c); return soft; };
const add = (o, color = 0xffe2a6) => new THREE.MeshBasicMaterial({ map: softMap(), color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
export function glow(size = 0.4, o = 0.7) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softMap(), color: 0xffe9bd, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s; }
// The round of light a flashlight makes on the ground, laid to the slope. put(x, z, size, bright).
export function pool(D, r = 1.5) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), add(0.5)), n = V(0, 1, 0); m.renderOrder = 3;
  m.put = (x, z, size = 1, bright = 0.5, y = null) => { const h = D.height, e = 0.6; n.set(h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)); if (Math.abs(n.x) + Math.abs(n.z) > 3) n.set(0, 1, 0); m.position.set(x, (y ?? h(x, z)) + 0.05, z); m.quaternion.setFromUnitVectors(UP, n.normalize()); m.scale.setScalar(r * size); m.material.opacity = bright; m.visible = bright > 0.01; };
  return m;
}
// A wool blanket round somebody's shoulders, sat or standing. on(k): laid on, 0 to 1.
export function blanket(color = 0x9c4a3a, band = 0xf0e6cc, sat = true) {
  const n = 22, rows = 9, pos = [], col = [], idx = [], c = new THREE.Color(), len = sat ? 0.62 : 0.86, r = dice(color & 255);
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) {
    const v = j / rows, a = lerp(-2.45, 2.45, i / n), fold = 0.018 * v * Math.sin(a * 7 + 1) + 0.012 * v * Math.sin(a * 13), w = (v < 0.22 ? lerp(0.085, 0.235, smooth(v / 0.22)) : lerp(0.235, 0.33, (v - 0.22) / 0.78)) + fold, front = Math.max(0, Math.cos(a) * -1);
    pos.push(Math.sin(a) * w * 1.06, -Math.max(0, v - 0.1) * len - 0.02 * Math.sin(a * 5) * v + 0.05 * (1 - v) * (Math.cos(a) > 0 ? 1 : 0.2), -Math.cos(a) * w * (v < 0.22 ? 0.8 : 0.82) - 0.01 - 0.05 * front * v);
    c.set(j === rows - 1 || j === rows - 3 ? band : color).multiplyScalar(0.92 + 0.1 * r()); col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true })); m.castShadow = true;
  m.on = k => { const e = smooth(k); m.visible = k > 0; m.scale.set(lerp(0.55, 1, e), lerp(0.25, 1, e), lerp(0.7, 1, e)); };
  return m;
}

// ---- Somebody who can't be seen: g is a person (peopleMesh.js). show(k): 0 only the shoes, 1 all of them, from the ground up. ----
export function hide(g) {
  const I = g.geometry.index, S = g.geometry.attributes.skinIndex, P = g.geometry.attributes.position, of = [];
  // How high each bone's piece is on somebody standing, near enough to put the triangles in order: hips, chest, head, then thigh, shin, foot, arm, forearm, hand and fingers.
  const base = b => b === 0 ? 0.95 : b === 1 ? 0.95 : b === 2 ? 1.45 : [0.95, 0.5, -1, 1.4, 1.1, 0.8, 0.75, 0.7, 0.8][(b - 3) % 9], way = b => b < 3 ? 1 : [-1, -1, 0, -1, -1, 0, 0, 0, 0][(b - 3) % 9];
  for (let i = 0; i < I.count; i += 3) { const v = I.getX(i), b = S.getX(v); of.push([base(b) + way(b) * P.getY(v), I.getX(i), I.getX(i + 1), I.getX(i + 2)]); }
  of.sort((a, b) => a[0] - b[0]); const shoes = of.findIndex(t => t[0] >= 0) * 3;
  g.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(of.flatMap(t => t.slice(1))), 1));
  const show = k => { g.geometry.setDrawRange(0, k >= 1 ? Infinity : shoes + Math.floor((I.count - shoes) / 3 * k) * 3); g.castShadow = k > 0.5; };
  show(0); return show;
}

// ---- The bolt turned: in his own eyes, the post in front of him and the thing it belongs to beyond it. Held down, he pulls; let go and
// everything stops where it is. A stroke is a pull and the wrench clicked back. each(k, dt, pull) moves the world: k is how far through. ----
export function* turnIt(D, p, { strokes = 5, each = () => {}, words = 'Hold to turn it', pitch = 0.02, fov = 62, post = null, look = [0.5, 0.3], pull = 0.75, back = 0.3, heavy = 1, done = true, upto = 1 } = {}) {
  const { S, sound, input, scene } = D, bolt = post ?? S.add2post(p), E = D.eyes({ x: p.x, z: p.z, face: p.face, pitch, fov, turn: look, speed: 0.7 }), w = S.add(wrench()), arm = S.add2arm(-1), other = S.add2arm(1), hold = V(0, 0, 0), dir = V(0, 0, 0), dz = V(0, 0, 0), M = new THREE.Matrix4();
  const HI = 0.78, LO = -0.62; let th = HI, turned = 0, k = 0, n = 0, phase = 'pull', click = 0, kick = 0, t = 0, was = 0, strain = 0, came = 0;
  bolt.root.updateMatrixWorld(true); const nut = bolt.nut.getWorldPosition(V(0, 0, 0));
  const pose = dt => {
    t += dt; came = Math.min(1, came + dt * 1.6); const c = 1 - smooth(came), r = E.r.clone().setY(0).normalize(), a = th + 0.006 * Math.sin(t * 31) * strain;
    // out of the bolt's face, toward him
    dz.copy(bolt.root.getWorldDirection(V(0, 0, 0))); const x = V(0, 0, 0).crossVectors(UP, dz); if (x.dot(r) < 0) x.negate();
    dir.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(UP, Math.sin(a));
    const at = nut.clone().addScaledVector(dz, 0.062 + 0.2 * c).addScaledVector(UP, -0.35 * c).addScaledVector(x, 0.12 * c);
    M.makeBasis(dir, V(0, 0, 0).crossVectors(dz, dir), dz); w.position.copy(at); w.quaternion.setFromRotationMatrix(M);
    hold.copy(at).addScaledVector(dir, 0.375); const sh = E.at.clone().addScaledVector(E.r, 0.24).addScaledVector(UP, -0.34).addScaledVector(E.f, 0.02);
    const el = hold.clone().lerp(sh, 0.56).addScaledVector(UP, -0.09).addScaledVector(E.r, 0.1);
    arm.grip(hold, el, dir, 0.012, 0.86);
    const top = nut.clone().addScaledVector(UP, 0.215 - 0.3 * c).addScaledVector(dz, -0.1).addScaledVector(x, -0.05), sl = E.at.clone().addScaledVector(E.r, -0.26).addScaledVector(UP, -0.36);
    other.set(top, top.clone().lerp(sl, 0.55).addScaledVector(UP, -0.1).addScaledVector(E.r, -0.1), 0.28, 1);
  };
  E.kick = 0; pose(0);
  let go = false; S.par((function* () { for (;;) { const dt = yield; if (!go) { E.aim(dt, 0.7); kick *= Math.exp(-dt * 7); E.kick = kick - 0.012 * strain; E.see(); pose(dt); } } })());
  yield* S.fade(0, 0.6);
  S.hint(S.btn('go', words)); let using = input.using; const held = S.tapped();
  while (k < upto) {
    const dt = yield; if (using !== input.using) { using = input.using; S.hint(S.btn('go', words)); }
    const on = held(dt); let d = 0;
    if (phase === 'pull') {
      strain += ((on ? 1 : 0) - strain) * Math.min(1, dt * 10);
      if (on) { const v = (HI - LO) / pull * (0.35 + 0.65 * smooth(Math.min(1, (HI - th) * 3 + 0.25))); d = Math.min(v * dt, th - LO); th -= d; turned += d; bolt.nut.rotation.z = -turned; k = Math.min(1, (n + (HI - th) / (HI - LO)) / strokes);
        if ((was += dt) > 0.085) { was = 0; sound.tone({ type: 'sawtooth', freq: 62 + 26 * Math.random() + 20 * k, len: 0.1, vol: 0.022 * heavy, noise: 0.35 }); input.rumble(0.18 * heavy, 0.1, 90); } }
      if (th <= LO + 1e-4 && k < 1) { phase = 'back'; n++; kick = -0.006; sound.tone({ type: 'triangle', freq: 210, to: 90, len: 0.12, vol: 0.12 * heavy }); input.rumble(0.45 * heavy, 0.2, 70); }
    } else { strain *= Math.exp(-dt * 12); const v = (HI - LO) / back * dt; th += v; if ((click += v) > 0.17) { click = 0; sound.tone({ type: 'square', freq: 2500 + 300 * Math.random(), len: 0.012, vol: 0.02, noise: 0.4 }); input.rumble(0, 0.12, 18); } if (th >= HI) { th = HI; phase = 'pull'; } }
    S.fill(k); each(k, dt, d > 0 ? 1 : 0);
  }
  S.hint(); strain = 0;
  if (done) { kick = -0.02; sound.clank(); sound.tone({ type: 'sine', freq: 120, to: 60, len: 0.3, vol: 0.22 }); input.rumble(0.9, 0.5, 160); }
  return { E, stop() { go = true; w.visible = false; arm.hide(); other.hide(); D.host.near(false); }, w, arm, other, bolt };
}

// ---- The chapter's own state: what is mended (notes.ch8, so it outlives a step), the sky, and who is along. ----
export function kit(D) {
  const { S } = D, once = {}, K = { D, once, hour: 13, month: 4.5 };
  S.add2post ??= p => { const b = boltPost(); b.root.position.copy(D.off(p, 1.0)); b.root.rotation.y = p.face + Math.PI; S.add(b.root); return b; };
  S.add2arm ??= s => { const a = createArm(D.scene, { s, bare: true }); S.add(a.root); a.root.traverse(m => { m.frustumCulled = false; }); a.hide(); return a; };
  K.done = () => noted('ch8')?.done ?? [];
  K.is = id => K.done().includes(id);
  K.mend = id => note('ch8', { ...noted('ch8'), done: [...new Set([...K.done(), id])], at: null });
  K.at = id => id === undefined ? noted('ch8')?.at ?? null : note('ch8', { ...noted('ch8'), at: id });
  K.reset = () => note('ch8', { done: [], at: null });
  // Made once and stood on the land again in every step that has it.
  K.keep = (name, make) => S.add(once[name] ??= make());

  // The sky, come loose: hours and months go by themselves, and the sun comes up in the north, rolls along the hills and goes down where it came up.
  // wrong: 1 all of that, 0 as it should be. K.hour and K.month carry over from step to step.
  K.wrong = 1;
  K.up = (h, q) => { const t = (((h - 4.5) % 24 + 24) % 24) / 16, w = smooth(K.wrong), a = 1.25 * Math.sin(t * Math.PI * 2), day = t < 1, up = day ? 0.02 + 0.3 * Math.sin(Math.PI * t) : -0.34 * Math.sin(Math.PI * (t - 1) * 2), c = Math.cos(up); return { up: lerp(q.up, up, w), south: lerp(q.south, -Math.cos(a) * c, w), east: lerp(q.east, Math.sin(a) * c, w) }; };
  K.dark = () => { const h = K.hour; if (K.wrong < 0.5) return h < 4.9 || h > 20; const t = (((h - 4.5) % 24 + 24) % 24) / 16; return t > 0.97 || t < 0.03; };
  K.sky = ({ hours = 0.3, months = 0.09, on = () => 1 } = {}) => {
    if (K.is('sky')) { K.wrong = 0; K.hour = 2.4; K.month = 4.5; D.sky('clear', { wind: 3 }); D.clock(K.hour); D.host.month(4.5); return null; }
    K.wrong = 1; D.sky('fair', { wind: 7 }); D.sun(K.up); D.clock(K.hour); D.host.month(K.month);
    const T = D.rush({ hours, months, hour: K.hour, month: K.month, on }); S.par((function* () { for (;;) { yield; K.hour = T.hour; K.month = T.month; } })()); return T;
  };
  K.settled = (hour = 2.4) => { K.wrong = 0; D.sun(null); D.sky('clear', { wind: 3 }); D.clock(hour); D.host.month(4.5); };

  // Who is about, by name, and what they say: a player's words are typed over the head when they can be seen, anybody else's go along the bottom.
  K.who = {};
  const NAMES = Object.values(PLAYERS).map(p => p.name);
  K.say = text => { const [, n, words] = /^([^:]+): (.*)$/.exec(text) ?? [], F = K.who[n]; if (NAMES.includes(n) && F?.g.parent && F.g.visible) says(F, words); else S.say(text); return 1.75 + (words ?? text).length * 0.06; };
  K.line = function* (text) { yield* S.wait(K.say(text)); };

  // Everybody stood round a thing, flashlights on it. at: [who, x, z]; to: a point (x, y, z) they light and look at. Gives the folk, by order.
  K.round = (list, to) => list.map(([who, x, z, more = {}], i) => {
    const F = D.folk(who, x, z, D.toward(x, z, to.x, to.z), { rest: 1, ...more }), L = torch([0xd23b2c, 0x2f6fa8, 0xe3b23c, 0x3f7d4f, 0xe9e2d2][i % 5]), P = S.add(pool(D, 1.15)), h = V(0, 0, 0); S.add(L); let t = i * 2.1;
    if (who.at) F.tag(who.name); K.who[who.name] = F;
    F.want.hands = [[-0.2, 1.07, 0.34], null]; F.lit = to; F.torch = L;
    F.see([to.x, to.y, to.z]);
    F.tick = dt => { t += dt; if (F.dropped) return; F.hand(0, h); const a = F.lit, x = a.x + 0.5 * Math.sin(t * 0.7 + i) + 0.12 * Math.sin(t * 2.9), z = a.z + 0.5 * Math.cos(t * 0.6 + i * 2); L.position.copy(h).y += 0.02; L.lookAt(x, a.y, z); const n = K.dark() ? (more.shine ?? 0.42) : 0; P.put(x, z, 1, n); L.children.at(-1).material.opacity = n ? 0.85 : 0.25; };
    F.put = () => { F.dropped = true; L.visible = P.visible = false; F.want.hands = null; };
    return F;
  });

  // The ones who come along: on their bikes behind you, wherever you ride, in your own tracks. who: [person, bike, name].
  K.crew = list => {
    const me = D.me(), h0 = D.b.heading, pts = D.spread(Array.from({ length: 2 }, (_, i) => [me.x - Math.sin(h0) * (i ? 0 : 40), me.z - Math.cos(h0) * (i ? 0 : 40)]), 0.8);
    const riders = list.map(([who, parts, tag], i) => { const c = D.cyclist(who, parts), gap = 5.5 + i * 3.4; c.line = pts; c.len = pts.length - 1; c.s = c.len - gap / 0.8; c.gap = gap; c.bob = i; const l = glow(0.5, 0.9), p = S.add(pool(D, 1.7)); l.position.set(0, 1.02, 0.62); c.g.add(l); c.lamp = l; c.pool = p; if (tag) { const n = nameTag(tag); n.position.y = 2.1; c.g.add(n); c.label = n; } return c; });
    S.par((function* () { for (;;) {
      const dt = yield, q = D.me(), last = pts.at(-1), d = Math.hypot(q.x - last[0], q.z - last[1]);
      if (d > 60) { pts.length = 0; pts.push(...D.spread([[q.x - Math.sin(D.b.heading) * 40, q.z - Math.cos(D.b.heading) * 40], [q.x, q.z]], 0.8)); for (const c of riders) c.s = pts.length - 1 - c.gap / 0.8; }
      else if (d > 0.8) { const m = Math.floor(d / 0.8); for (let i = 1; i <= m; i++) pts.push([lerp(last[0], q.x, i / m), lerp(last[1], q.z, i / m)]); }
      const dark = K.dark();
      for (const c of riders) {
        c.len = pts.length - 1; const behind = (c.len - c.s) * 0.8 - c.gap + 0.7 * Math.sin(S.time * 0.3 + c.bob * 2); c.hold = behind < 0.3; c.top = clamp(behind * 1.1, 0.8, 17);
        if (!c.hold && c.v < c.top) c.v = Math.min(c.top, c.v + 3.4 * dt); if (behind > 55) c.s = c.len - (c.gap + 28) / 0.8;
        c.lamp.visible = dark; c.pool.put(c.x + Math.sin(c.heading) * 3.6, c.z + Math.cos(c.heading) * 3.6, 1, dark ? 0.4 : 0);
      }
    } })());
    return riders;
  };
  // Him, seen from outside. HIS as he is in the game; with(prop) in his right hand.
  K.him = (x, z, face, more) => D.folk(D.HIS, x, z, face, { rest: 0, ...more });
  // A shot given in a place's own words: ahead, left and up from p; twice for a move.
  K.see = (p, [a, l, u], [ta, tl, tu], fov = 50) => { const e = D.off(p, a, l); e.y += u; const t = D.off(p, ta, tl); t.y = D.height(p.x, p.z) + tu; e.y = Math.max(e.y, D.height(e.x, e.z) + 0.4); return [e, t, fov]; };
  return K;
}
