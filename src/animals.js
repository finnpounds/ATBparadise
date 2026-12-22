// Four-legged animals: deer herds roaming the edges of meadows, a cat by every building in town and at
// every workshop, and rabbits on open grass. Looks only (nothing blocks the bike), but they notice it:
// deer lift their heads at a bike and bound off with their white tails up if it comes at them fast (ride up
// slowly to get close), rabbits bolt, cats scoot out of the way of a fast bike and come over to a stopped one.
// A cat saying hello pays a cap, once a cat each time the shops restock (`state.catsMet`). Given a cat treat, one sat by the
// bike jumps in the basket (`seat()` is the basket's spot on the bike mesh) or, with none, up on your shoulders, and rides
// about; let out, it goes home.
// Where the herds and cats live is worked out in venues.js (DEER, CATS); check.mjs checks those spots.
import * as THREE from 'three';
import { DEER, CATS } from './venues.js';
import { restock } from './economy.js';
import { bake } from './partMesh.js';

const TAU = Math.PI * 2;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const lerp = (a, b, k) => a + (b - a) * k;

// ---- Looks. Each animal is a root on the ground (facing +z), a torso pivoting at the hind hips, a head,
// a tail and four legs hanging from their hips. Each of those is baked to one mesh per colour. ----
const mats = new Map();
export const mat = c => mats.get(c) || mats.set(c, new THREE.MeshLambertMaterial({ color: c, flatShading: true })).get(c);
const keep = g => { g.userData.keep = true; return g; };
export const blob = (r, sx, sy, sz, c, x = 0, y = 0, z = 0, detail = 0) => {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail).scale(sx, sy, sz), mat(c));
  m.position.set(x, y, z);
  return m;
};
export const box = (w, h, d, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); return m; };
export const stick = (r0, r1, len, c, x, y, z, rx = 0, rz = 0) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, 5).translate(0, len / 2, 0), mat(c));
  m.position.set(x, y, z); m.rotation.set(rx, 0, rz);
  return m;
};

// The frame every animal shares. hip: hip height; len: hind hip to shoulder; w: half the gap between legs.
export function skeleton({ hip, len, w, legR, leg, foot, frontHip = hip }) {
  const root = new THREE.Group(), torso = keep(new THREE.Group()), head = keep(new THREE.Group()), tail = keep(new THREE.Group());
  torso.position.set(0, hip, -len / 2);
  root.add(torso);
  torso.add(head, tail);
  head.position.set(0, frontHip - hip, len);
  const legs = [[w, len, torso, frontHip], [-w, len, torso, frontHip], [w, -len / 2, root, hip], [-w, -len / 2, root, hip]].map(([x, z, parent, h], i) => {
    const p = keep(new THREE.Group());
    p.position.set(x, i < 2 ? frontHip - hip : hip, i < 2 ? z : z);
    p.add(stick(legR * 0.7, legR, h, leg, 0, -h, 0));
    if (foot) p.add(box(legR * 1.6, Math.min(0.06, h * 0.12), legR * 2.2, foot, 0, -h + Math.min(0.03, h * 0.06), legR * 0.4));
    parent.add(p);
    return p;
  });
  return { root, torso, head, tail, legs, hip, len, frontHip };
}
export function finish(a, blend = false) {   // blend: colours onto one mesh a limb (partMesh.js bake)
  for (const g of [a.torso, a.head, a.tail, ...a.legs]) {
    g.userData.keep = false; bake(g, blend); g.userData.keep = true;
    g.traverse(o => { if (o.isMesh) o.castShadow = g === a.torso; });
  }
  return a;
}

// White-tailed deer: a doe, a buck (antlers), or a fawn (small, spotted).
function buildDeer(kind) {
  const coat = 0x9c6b43, light = 0xeee6d8, dark = 0x2a211b;
  const a = skeleton({ hip: 0.74, len: 0.8, w: 0.12, legR: 0.05, leg: 0x6e4a2e, frontHip: 0.78 });
  a.torso.add(blob(0.5, 0.44, 0.52, 1.25, coat, 0, 0.08, 0.4), blob(0.4, 0.42, 0.3, 1.0, light, 0, -0.1, 0.42));
  if (kind === 'fawn') for (let i = 0; i < 8; i++) a.torso.add(blob(0.03, 1, 0.5, 1, 0xf6f1e6, (i % 2 ? 1 : -1) * 0.09, 0.2 + (i % 3) * 0.01, 0.1 + i * 0.09));
  // Head and neck, pivoting at the shoulders so grazing swings the whole neck down.
  a.head.add(stick(0.09, 0.14, 0.56, coat, 0, 0.05, 0.02, 0.62), blob(0.15, 0.78, 0.85, 1.45, coat, 0, 0.53, 0.42),
    blob(0.06, 1, 0.8, 1.2, light, 0, 0.32, 0.2), box(0.07, 0.06, 0.05, dark, 0, 0.5, 0.63), blob(0.032, 1, 1, 1, dark, 0.085, 0.58, 0.45), blob(0.032, 1, 1, 1, dark, -0.085, 0.58, 0.45));
  for (const s of [-1, 1]) {
    const ear = blob(0.11, 0.5, 1, 0.2, coat, s * 0.13, 0.7, 0.33);
    ear.rotation.z = -s * 0.7;
    a.head.add(ear);
    if (kind === 'buck') {   // a main beam curving forward with two tines
      a.head.add(stick(0.016, 0.022, 0.26, 0xd8c8a8, s * 0.06, 0.62, 0.36, 0.3, -s * 0.45), stick(0.012, 0.018, 0.22, 0xd8c8a8, s * 0.16, 0.85, 0.43, 1.25, -s * 0.15),
        stick(0.008, 0.012, 0.12, 0xd8c8a8, s * 0.16, 0.86, 0.5, 0, -s * 0.1), stick(0.008, 0.012, 0.1, 0xd8c8a8, s * 0.17, 0.9, 0.58, 0.2, 0));
    }
  }
  // The tail: brown on top, white beneath, flagged up when running.
  a.tail.position.set(0, 0.14, -0.15);
  a.tail.add(box(0.1, 0.03, 0.2, coat, 0, 0.012, -0.1), box(0.13, 0.025, 0.22, 0xffffff, 0, -0.014, -0.1));
  a.scale = kind === 'fawn' ? 0.58 : kind === 'buck' ? 1.08 : 1;
  a.root.scale.setScalar(a.scale);
  return finish(a);
}

// Cats, in seven coats.
const COATS = {
  ginger: { base: 0xe08a34, stripe: 0xc06a22, bib: 0xf6e3c8 }, black: { base: 0x1f1d1f }, grey: { base: 0x8a8d91, stripe: 0x6c6f73 },
  calico: { base: 0xf0ebe3, patches: [0xd9822b, 0x262222], paw: 0xf0ebe3 }, tuxedo: { base: 0x1f1d1f, bib: 0xf3f0ea, paw: 0xf3f0ea },
  cream: { base: 0xe8d3a9 }, tabby: { base: 0x8a6a4a, stripe: 0x4e3b2a },
};
function buildCat(coatName) {
  const c = COATS[coatName] || COATS.grey, paw = c.paw || c.base;
  const a = skeleton({ hip: 0.15, len: 0.26, w: 0.05, legR: 0.024, leg: c.base, foot: paw });
  a.torso.add(blob(0.5, 0.21, 0.2, 0.46, c.base, 0, 0.03, 0.13));
  if (c.stripe) a.torso.add(blob(0.5, 0.17, 0.12, 0.36, c.stripe, 0, 0.075, 0.12));   // a darker back
  if (c.patches) a.torso.add(blob(0.08, 1, 0.6, 1.4, c.patches[0], 0.035, 0.1, 0.05), blob(0.07, 1, 0.6, 1.2, c.patches[1], -0.035, 0.11, 0.21));
  if (c.bib) a.torso.add(blob(0.07, 1, 1.2, 0.8, c.bib, 0, -0.01, 0.32));
  a.head.position.y += 0.06;
  a.head.add(blob(0.085, 1.05, 0.92, 0.95, c.base, 0, 0.04, 0.06, 1), blob(0.035, 1.3, 0.8, 0.8, c.bib || c.base, 0, 0.0, 0.13),
    box(0.02, 0.014, 0.012, 0xe89aa0, 0, 0.025, 0.152));
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 4), mat(c.patches ? c.patches[(s + 1) / 2] : c.base));
    ear.position.set(s * 0.048, 0.125, 0.05); ear.rotation.z = -s * 0.25;
    a.head.add(ear, blob(0.013, 1, 1.2, 0.6, 0xa8c84a, s * 0.032, 0.055, 0.138), blob(0.007, 1, 1.6, 0.6, 0x111111, s * 0.032, 0.055, 0.147));
  }
  // A long tail curving up at the end.
  a.head.scale.setScalar(1.2);
  a.tail.position.set(0, 0.05, -0.08);
  a.tail.add(stick(0.018, 0.026, 0.22, c.base, 0, 0, 0, -1.25), stick(0.014, 0.018, 0.13, c.patches ? c.patches[1] : c.stripe || c.base, 0, 0.07, -0.21, -0.35));
  a.scale = 1;
  return finish(a);
}

// A cat for a cutscene (cutscene.js), and how to pose it.
export const catProp = coat => { const a = make('cat-' + coat, () => buildCat(coat)); return { root: a.root, pose: q => pose(a, q) }; };

// A cottontail rabbit.
function buildRabbit() {
  const fur = 0x8f7a62, light = 0xd9cdb8;
  const a = skeleton({ hip: 0.1, len: 0.12, w: 0.04, legR: 0.015, leg: fur, frontHip: 0.08 });
  a.torso.add(blob(0.5, 0.15, 0.15, 0.27, fur, 0, 0.03, 0.04), blob(0.5, 0.11, 0.08, 0.16, light, 0, -0.02, 0.07));
  a.head.add(blob(0.055, 0.95, 0.9, 1.15, fur, 0, 0.09, 0.04), blob(0.008, 1, 1, 1, 0x111111, 0.04, 0.1, 0.07), blob(0.008, 1, 1, 1, 0x111111, -0.04, 0.1, 0.07));
  for (const s of [-1, 1]) a.head.add(stick(0.012, 0.018, 0.12, fur, s * 0.02, 0.13, 0.01, -0.25, -s * 0.15));
  a.tail.position.set(0, 0.03, -0.11);
  a.tail.add(blob(0.033, 1, 1, 1, 0xf7f4ee));
  a.scale = 1;
  return finish(a);
}

const clones = new Map();
// A copy of an animal sharing its meshes, with its parts found again by name.
function make(key, build) {
  if (!clones.has(key)) {
    const a = build();
    a.torso.name = 'torso'; a.head.name = 'head'; a.tail.name = 'tail'; a.legs.forEach((l, i) => { l.name = 'leg' + i; });
    clones.set(key, a);
  }
  const t = clones.get(key), root = t.root.clone();
  const get = n => root.getObjectByName(n);
  return { ...t, root, torso: get('torso'), head: get('head'), tail: get('tail'), legs: [0, 1, 2, 3].map(i => get('leg' + i)) };
}

// Pose an animal. sit and lie run 0-1; swing is how far the legs reach (rad) at phase; bound moves the legs
// in pairs (a leap or a hop) rather than diagonally (a walk); headYaw, headDown (rad); tail (rad, up is +).
export function pose(a, { sit = 0, lie = 0, swing = 0, phase = 0, bound = 0, pitch = 0, headYaw = 0, headDown = 0, tail = 0 }) {
  const pivot = lerp(lerp(a.hip, a.hip * 0.42, sit), a.hip * 0.38, lie), tilt = -0.7 * sit + pitch;
  a.torso.position.y = pivot;
  a.torso.rotation.x = tilt;
  const frontY = pivot + (a.frontHip - a.hip) + Math.sin(-tilt) * a.len, gaitA = Math.sin(phase) * swing, gaitB = Math.sin(phase + Math.PI) * swing;
  const [fl, fr, hl, hr] = a.legs;
  const front = bound ? [-gaitA, -gaitA] : [gaitA, gaitB], hind = bound ? [-gaitB, -gaitB] : [gaitB, gaitA];
  for (const [i, l] of [fl, fr].entries()) {
    l.rotation.x = -tilt * (1 - lie) + front[i] - 1.45 * lie;
    l.scale.y = lerp(Math.max(0.3, frontY / a.frontHip), 0.6, lie);
  }
  for (const [i, l] of [hl, hr].entries()) {
    l.position.y = pivot;
    l.rotation.x = hind[i] - 1.35 * Math.max(sit, lie);
    l.scale.y = lerp(1, 0.55, Math.max(sit, lie));
  }
  a.head.rotation.set(headDown + sit * 0.6, headYaw, 0);
  a.tail.rotation.x = tail;
}

// ---- Behaviour ----
export function createAnimals({ scene, world, bike, state, earn, sound, seat, shoulder, unseen, toast }) {
  const walkable = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 20 && world.surfaceAt(x, z) !== 'water';
  const place = (o, lift = 0) => { o.a.root.position.set(o.x, world.height(o.x, o.z) + lift, o.z); o.a.root.rotation.y = o.yaw; };
  const turn = (o, want, rate, dt) => { o.yaw += wrap(want - o.yaw) * Math.min(1, rate * dt); };
  const lookAt = o => Math.max(-1.1, Math.min(1.1, wrap(Math.atan2(bike.x - o.x, bike.z - o.z) - o.yaw)));
  // Step toward (tx, tz) at v m/s, round water; false once there.
  const step = (o, tx, tz, v, dt, rate = 6) => {
    const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    let dir = Math.atan2(dx, dz);
    for (const off of [0, 0.7, -0.7, 1.5, -1.5]) {
      const a = dir + off, s = Math.min(d, v * dt);
      if (walkable(o.x + Math.sin(a) * (s + 0.5), o.z + Math.cos(a) * (s + 0.5))) { dir = a; break; }
      if (off === -1.5) return false;
    }
    const s = Math.min(d, v * dt);
    o.x += Math.sin(dir) * s; o.z += Math.cos(dir) * s;
    turn(o, dir, rate, dt);
    return true;
  };
  // A dry spot about r metres from (x, z), heading a (or anywhere), or null.
  const spotNear = (x, z, r, a = Math.random() * TAU) => {
    for (let k = 0; k < 9; k++) {
      const ang = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.35, px = x + Math.sin(ang) * r, pz = z + Math.cos(ang) * r;
      if (walkable(px, pz)) return [px, pz];
    }
    return null;
  };

  // Deer: each herd heads for a point that moves round its home every half minute or so; each deer keeps
  // its own place in the group and grazes there.
  const herds = DEER.map((h, n) => {
    const kinds = [h.buck ? 'buck' : 'doe', 'doe', 'fawn', 'fawn'].slice(0, h.size);
    const deer = kinds.map((kind, i) => {
      const a = make(kind, () => buildDeer(kind)), off = [Math.sin(i * 2.2 + n) * (1.5 + i), Math.cos(i * 2.2 + n) * (1.5 + i)];
      const o = { a, kind, off, x: h.x + off[0], z: h.z + off[1], yaw: i + n, phase: 0, graze: i * 3, head: 0 };
      place(o);
      scene.add(a.root);
      return o;
    });
    return { home: [h.x, h.z], at: [h.x, h.z], deer, next: 10 + n * 3, flee: 0 };
  });

  // Cats: each lives by its spot and wanders a few metres from it.
  const cats = CATS.map((c, i) => {
    const a = make('cat-' + c.coat, () => buildCat(c.coat));
    const o = { a, c, i, x: c.x, z: c.z, yaw: i * 1.7, state: 'loaf', t: 3 + i % 5, target: null, phase: 0, sit: 1, lie: 0, tail: 0.3, meowed: false };
    place(o);
    scene.add(a.root);
    return o;
  });

  // Rabbits: a few at a time, put on open grass round the bike and taken away once it is well past.
  const rabbits = [...Array(5)].map(() => {
    const a = make('rabbit', buildRabbit);
    a.root.visible = false;
    scene.add(a.root);
    return { a, on: false, x: 0, z: 0, yaw: 0, state: 'sit', t: 0, phase: 0, hop: null };
  });
  let nextRabbit = 2;

  // The cat that rides along (Finn, 2026-12-20: "you have to buy cat treats, and you can use one cat treat to get the cat to jump
  // in your basket or ride on your shoulders"): a treat (`state.treats`) and it jumps up, into the basket if the bike has one
  // (`seat()`), else onto your shoulders (`shoulder()`, the rider's perch on the bike or on foot), and stays there wherever you go.
  // The basket gone, the bike laid down or leaned hard over, or off the bike for a game, and it jumps down.
  let riding = null;
  const P = new THREE.Vector3(), Q = new THREE.Quaternion(), UP = new THREE.Vector3();
  function hopOut(k, why) {
    const fx = Math.sin(bike.heading), fz = Math.cos(bike.heading);
    if (k.on === 'shoulders' && riding === k) { k.x = P.x + fz * 0.6; k.z = P.z - fx * 0.6; }   // down beside you, wherever you are
    else { k.x = bike.x - fz * 0.7; k.z = bike.z + fx * 0.7; }
    k.yaw = bike.heading;
    k.a.root.quaternion.identity(); place(k);
    k.state = 'loaf'; k.t = 3; k.away = true; k.target = null;
    if (riding === k) riding = null;
    return why ? `${k.c.name} ${why}` : '';
  }
  function ride(now) {
    if (!riding) return '';
    const k = riding, a = k.a, up = k.on === 'shoulders';
    const s = up ? shoulder?.() : seat?.();
    if (!s && up && now - (k.lost ??= now) < 700) { a.root.visible = false; return ''; }   // getting off or on the bike: a moment with no shoulders
    if (!s) return hopOut(k, up ? 'jumps down off your shoulders.' : 'jumps out: there is no basket to sit in.');
    k.lost = null;
    s.getWorldPosition(P); s.getWorldQuaternion(Q);
    if (UP.set(0, 1, 0).applyQuaternion(Q).y < 0.75) return hopOut(k, `jumps ${up ? 'down' : 'out'} as the bike goes over.`);
    a.root.visible = !(up && unseen?.());
    a.root.position.copy(P); a.root.quaternion.copy(Q);
    k.x = P.x; k.z = P.z;
    const fast = Math.hypot(bike.vx, bike.vz), look = Math.sin(now / 1700 + k.i) * (fast > 4 ? 0.2 : 0.7);
    if (up) pose(a, { lie: 1, headYaw: look * 0.6 - 0.5, headDown: -0.2, tail: -1.4 + Math.sin(now / 600) * 0.2 });   // draped, tail hanging down your back
    else pose(a, { sit: 1, headYaw: look, headDown: fast > 6 ? -0.25 : 0, tail: 0.2 + Math.sin(now / 500) * 0.15 });
    return '';
  }
  // A cat sat by the stopped bike that could ride along (the basket, or your shoulders).
  const catNear = (x = bike.x, z = bike.z) => Math.hypot(bike.vx, bike.vz) < 0.5 && (seat?.() || shoulder?.()) ? cats.find(k => k !== riding && k.state === 'greet' && !k.target && Math.hypot(k.x - x, k.z - z) < 2.5) : null;   // (x, z): you on foot

  return {
    cats, herds, rabbits,   // for poking at from the browser console
    catHere: catNear,
    inBasket: () => riding,          // the cat riding along, wherever (its .on is 'basket' or 'shoulders')
    where: () => seat?.() ? 'basket' : 'shoulders',
    toBasket(k) {
      if (!(state.treats > 0)) { sound.meow(); return `${k.c.name} sniffs your hand. No treats: the corner store and every workshop sell them.`; }
      state.treats--;
      if (riding) hopOut(riding);
      riding = k; k.on = seat?.() ? 'basket' : 'shoulders'; k.state = 'basket'; k.away = true;
      sound.meow(); sound.purr(); ride(performance.now());
      const left = state.treats ? `${state.treats} treat${state.treats === 1 ? '' : 's'} left` : 'that was your last treat';
      return k.on === 'basket' ? `${k.c.name} takes the treat and jumps ${seat()?.userData.bed ? 'onto the load bed' : 'in the basket'} (${left}).` : `${k.c.name} takes the treat and climbs up onto your shoulders (${left}).`;
    },
    letOut() { if (!riding) return ''; const k = riding; hopOut(k); sound.meow(); return `${k.c.name} hops ${k.on === 'basket' ? 'out' : 'down'} and heads home.`; },
    ride: () => { const out = ride(performance.now()); if (out) toast?.(out); },
    frame(dt, now) {
      const speed = Math.hypot(bike.vx, bike.vz);
      dt = Math.min(dt, 0.1);

      for (const h of herds) {
        const far = Math.hypot(h.at[0] - bike.x, h.at[1] - bike.z);
        const show = far < 220;
        for (const d of h.deer) d.a.root.visible = show;
        if (!show) continue;
        let near = Infinity;
        for (const d of h.deer) near = Math.min(near, Math.hypot(d.x - bike.x, d.z - bike.z));
        if (h.flee <= 0 && ((near < 18 && speed > 2.2) || near < 6)) {
          // Off they go: 60 m or so straight away from the bike, then back to wandering.
          const away = Math.atan2(h.at[0] - bike.x, h.at[1] - bike.z), to = spotNear(h.at[0], h.at[1], 60, away);
          if (to) { h.at = to; h.flee = 9; h.next = 30; if (near < 40) sound.snort(); }
        }
        if (h.flee > 0) h.flee -= dt;
        else if ((h.next -= dt) <= 0) {
          h.next = 25 + Math.random() * 35;
          h.at = spotNear(h.home[0], h.home[1], 8 + Math.random() * 40) || h.at;
        }
        const alert = h.flee <= 0 && near < 40;
        for (const d of h.deer) {
          const tx = h.at[0] + d.off[0], tz = h.at[1] + d.off[1], gap = Math.hypot(tx - d.x, tz - d.z), a = d.a;
          if (h.flee > 0 && gap > 1) {
            const v = 9;
            step(d, tx, tz, v, dt, 4);
            d.phase += dt * v / (2.8 * a.scale) * Math.PI;
            const air = Math.abs(Math.sin(d.phase));
            pose(a, { swing: 0.75 * air, phase: Math.PI / 2, bound: 1, pitch: Math.cos(d.phase) * 0.18, headDown: -0.2, tail: 0.9 });
            place(d, air * 0.5 * a.scale);
            continue;
          }
          const walking = gap > 1.2 && step(d, tx, tz, gap > 15 ? 2.6 : 0.9, dt, 2);
          if (walking) d.phase += dt * (gap > 15 ? 2.6 : 0.9) / (1.3 * a.scale) * TAU;
          // Grazing: head down most of the time, up now and then to look about; straight up when a bike is near.
          d.graze += dt;
          const down = !alert && !walking && (d.graze % 9) < 6.5;
          d.head = lerp(d.head, down ? 1.35 : alert ? -0.15 : 0, Math.min(1, dt * 3));
          if (alert && !walking) turn(d, Math.atan2(bike.x - d.x, bike.z - d.z), 0.6, dt);
          pose(a, { swing: walking ? 0.4 : 0, phase: d.phase, headDown: d.head, headYaw: alert ? lookAt(d) : Math.sin(d.graze * 0.4) * 0.3, tail: alert ? 0 : -1 + Math.sin(now / 300 + d.off[0]) * 0.15 * (down ? 1 : 0) });
          place(d);
        }
      }

      const met = (state.catsMet ??= []);
      const out = ride(now);
      if (out) toast?.(out);
      for (const k of cats) {
        if (k === riding) continue;
        const db = Math.hypot(k.x - bike.x, k.z - bike.z), a = k.a;
        a.root.visible = db < 70;
        if (!a.root.visible) { if (k.away) { k.x = k.c.x; k.z = k.c.z; k.away = false; k.state = 'loaf'; place(k); } continue; }   // let out far from home: it finds its own way back
        k.t -= dt;
        // A fast bike close by: out of the way. A stopped one: come over and say hello.
        if (db < 4 && speed > 3 && k.state !== 'scoot') {
          const away = Math.atan2(k.x - bike.x, k.z - bike.z) + (Math.random() < 0.5 ? 0.8 : -0.8);
          const to = [k.x + Math.sin(away) * 3.5, k.z + Math.cos(away) * 3.5];
          if (!world.blocked(...to, 0)) { k.state = 'scoot'; k.target = to; k.t = 3; }
        } else if (db < 5.5 && speed < 0.4 && !['greet', 'scoot'].includes(k.state)) {
          const side = Math.random() < 0.5 ? 1 : -1, fx = Math.sin(bike.heading), fz = Math.cos(bike.heading);
          k.state = 'greet'; k.target = [bike.x + fz * 0.6 * side + fx * 0.4, bike.z - fx * 0.6 * side + fz * 0.4]; k.t = 30; k.meowed = false;
        }
        let swing = 0, v = 0, sit = 0, lie = 0, headDown = 0, tail = 0.35, headYaw = db < 14 ? lookAt(k) : 0;
        if (k.state === 'greet') {
          if (speed > 1 || db > 7) { k.state = 'loaf'; k.t = 2; }
          else if (k.target && step(k, ...k.target, 0.9, dt, 5)) { v = 0.9; tail = 1.4; }
          else {
            k.target = null;
            turn(k, Math.atan2(bike.x - k.x, bike.z - k.z) + Math.sin(now / 700) * 0.5, 2, dt);   // rubbing round the wheel
            sit = 0.4 + Math.sin(now / 700) * 0.3; tail = 1.4 + Math.sin(now / 250) * 0.1;
            if (!k.meowed) {
              k.meowed = true; sound.meow(); sound.purr();
              const key = `${k.i}:${restock(state)}`;
              if (!met.includes(key)) { met.push(key); if (met.length > 200) met.shift(); earn(1, `${k.c.name} the cat came over to say hello.`); }
            }
          }
        } else if (k.state === 'scoot') {
          if (k.target && step(k, ...k.target, 3.8, dt, 10)) { v = 3.8; tail = 0.9; }
          else { k.state = 'loaf'; k.t = 4 + Math.random() * 6; }
        } else if (k.state === 'walk') {
          if (k.target && step(k, ...k.target, 0.7, dt, 4)) { v = 0.7; tail = 1.1; }
          else { k.state = 'loaf'; k.t = 5 + Math.random() * 10; }
        } else if (k.t <= 0) {
          // Something new to do: sit, lie down, nap, wash, or wander a little way from home.
          const r = Math.random();
          k.state = r < 0.3 ? 'loaf' : r < 0.5 ? 'lie' : r < 0.65 ? 'sleep' : r < 0.75 ? 'groom' : 'walk';
          k.t = 6 + Math.random() * 14;
          if (k.state === 'walk') {
            const to = spotNear(k.c.x, k.c.z, Math.random() * 4);
            if (to && !world.blocked(...to, 0)) k.target = to; else k.state = 'loaf';
          }
        }
        if (k.state === 'loaf') sit = 1;
        if (k.state === 'lie') { lie = 1; tail = -0.2; }
        if (k.state === 'sleep') { lie = 1; headDown = 0.5; headYaw = 0.7; tail = -0.3; }
        if (k.state === 'groom') { sit = 1; headDown = 0.9 + Math.sin(now / 160) * 0.15; headYaw = 0.5; }
        k.sit = lerp(k.sit, sit, Math.min(1, dt * 4)); k.lie = lerp(k.lie, lie, Math.min(1, dt * 3)); k.tail = lerp(k.tail, tail, Math.min(1, dt * 4));
        if (v) k.phase += dt * v / (v > 2 ? 0.6 : 0.35) * TAU;
        pose(a, { sit: k.sit, lie: k.lie, swing: v ? (v > 2 ? 0.7 : 0.45) : 0, phase: k.phase, bound: v > 2 ? 1 : 0, headDown, headYaw,
          tail: k.tail + Math.sin(now / 400 + k.i) * 0.12 });
        place(k, v > 2 ? Math.abs(Math.sin(k.phase / 2)) * 0.05 : 0);
      }

      // Rabbits: up to three about, on open grass 25-45 m off, ahead more often than not.
      if ((nextRabbit -= dt) <= 0) {
        nextRabbit = 2 + Math.random() * 3;
        const free = rabbits.find(r => !r.on);
        if (free && rabbits.filter(r => r.on).length < 3) {
          const ahead = Math.atan2(bike.vx, bike.vz) || bike.heading, ang = ahead + (Math.random() - 0.5) * (speed > 1 ? 2 : TAU), r = 25 + Math.random() * 20;
          const x = bike.x + Math.sin(ang) * r, z = bike.z + Math.cos(ang) * r;
          if (world.openAt(x, z) && world.surfaceAt(x, z) === 'grass' && !world.blocked(x, z, 0) && Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 20) {
            Object.assign(free, { on: true, x, z, yaw: Math.random() * TAU, state: 'sit', t: 1 + Math.random() * 3, hop: null });
            free.a.root.visible = true;
          }
        }
      }
      for (const r of rabbits) {
        if (!r.on) continue;
        const db = Math.hypot(r.x - bike.x, r.z - bike.z);
        if (db > 85) { r.on = false; r.a.root.visible = false; continue; }
        r.t -= dt;
        if (r.state !== 'bolt' && ((db < 11 && speed > 1.5) || db < 4)) { r.state = 'bolt'; r.t = 2 + Math.random(); r.zig = 0; }
        let lift = 0, sit = 0, lie = 0.6, swing = 0, headDown = 0, tail = 0.4;
        if (r.state === 'bolt') {
          // Zig-zagging away, white tail bobbing.
          r.zig += dt;
          const away = Math.atan2(r.x - bike.x, r.z - bike.z) + Math.sin(r.zig * 5) * 0.6;
          step(r, r.x + Math.sin(away) * 3, r.z + Math.cos(away) * 3, 7, dt, 12);
          r.phase += dt * 7 / 0.9 * Math.PI;
          lift = Math.abs(Math.sin(r.phase)) * 0.16; swing = 0.8 * Math.abs(Math.sin(r.phase)); lie = 0; tail = 0.9;
          if (r.t <= 0) { r.state = 'alert'; r.t = 3 + Math.random() * 4; }
        } else if (r.hop) {
          r.hop.k += dt / 0.32;
          const k = Math.min(1, r.hop.k);
          r.x = lerp(r.hop.from[0], r.hop.to[0], k); r.z = lerp(r.hop.from[1], r.hop.to[1], k);
          lift = Math.sin(k * Math.PI) * 0.12; swing = 0.7 * Math.sin(k * Math.PI); lie = 0;
          if (k >= 1) r.hop = null;
        } else {
          if (r.state === 'alert') { sit = 1; lie = 0; if (r.t <= 0) { r.state = 'sit'; r.t = 2; } }
          else {
            headDown = Math.sin(now / 900 + r.x) > 0.2 ? 0.5 : 0;   // nibbling
            if (r.t <= 0) {
              r.t = 1 + Math.random() * 3;
              const ang = r.yaw + (Math.random() - 0.5) * 2, to = [r.x + Math.sin(ang) * 0.6, r.z + Math.cos(ang) * 0.6];
              if (walkable(...to)) { r.hop = { from: [r.x, r.z], to, k: 0 }; r.yaw = ang; }
            }
          }
        }
        pose(r.a, { sit, lie, swing, phase: Math.PI / 2, bound: 1, headDown, headYaw: r.state === 'alert' ? lookAt(r) : 0, tail });
        place(r, lift);
      }
    },
  };
}
