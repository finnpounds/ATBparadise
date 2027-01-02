// Horses, cows and (on Highland Isle) sheep, drawn (herds.js says where they graze and which breeds). A cow or a sheep is two meshes, its body and its
// head and neck, so the head can go down to the grass and come up to look at you; a horse is the one you ride (horseMesh.js), in one skin. They graze, amble about their meadow and
// lift their heads at a bike coming by; horses canter off from one ridden at them and wander back, cows step out of the way.
// Nothing blocks the bike, and what they say is earshot.js's. A herd is made when the bike first comes within 190 m of it. A grown horse can be ridden (horseback.js): it stands
// for somebody who comes up slowly, is out of the herd while it is ridden, waits where you leave it, and is back in its field once you have gone.
import * as THREE from '../vendor/three.module.js';
import { bakeFlat } from './partMesh.js';
import { some, wholly } from './bits.js';
import { BREEDS, dice } from './herds.js';
import { buildHorse, poseHorse, placeHorse, heat } from './horseMesh.js';
import { STRIDE, gaitOf, newHorse, stepHorse } from './horse.js';
import { PAL } from './snacks.js';
import { createSteedFire } from './steedfire.js';
import { STEED } from './horsetree.js';

const NAMES = ['Biscuit', 'Clementine', 'Dusty', 'Maple', 'Pickle', 'Juniper', 'Button', 'Rosie', 'Waffles', 'Moss', 'Peaches', 'Banjo', 'Olive', 'Pepper', 'Sunday', 'Hazel', 'Tater', 'Willow', 'Figaro', 'Nutmeg', 'Rocket', 'Daisy', 'Bramble', 'Toast'];   // made up

const mats = {};
const mat = c => mats[c] ??= new THREE.MeshLambertMaterial({ color: c });
const box = (g, c, w, h, d, x, y, z, rx = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); };
const done = g => { bakeFlat(g); g.traverse(o => { o.castShadow = true; }); return g; };

// A cow: about 1.35 m at the shoulder. Body and legs in one mesh; the head and neck swing from the shoulder.
export function cow([, coat, second, look], k, seed) {
  const body = new THREE.Group(), head = new THREE.Group(), dark = 0x2a2522, face = look === 'face' ? second : coat;
  box(body, coat, 0.62, 0.68, 1.5, 0, 1.0, 0);
  box(body, coat, 0.5, 0.2, 1.2, 0, 1.36, -0.05);                                       // the back's ridge
  box(body, look === 'face' ? second : coat, 0.5, 0.12, 1.3, 0, 0.64, 0);               // the belly
  for (const [sx, sz] of [[-1, 0.55], [1, 0.55], [-1, -0.58], [1, -0.58]]) {
    box(body, coat, 0.15, 0.5, 0.17, sx * 0.21, 0.46, sz);
    box(body, look === 'face' ? second : coat, 0.12, 0.22, 0.13, sx * 0.21, 0.13, sz);
    box(body, dark, 0.13, 0.05, 0.15, sx * 0.21, 0.025, sz);                            // hooves
  }
  box(body, 0xe7b3a4, 0.26, 0.14, 0.3, 0, 0.6, -0.4);                                   // the udder
  box(body, coat, 0.05, 0.7, 0.05, 0, 0.98, -0.78, 0.12);                               // the tail
  box(body, look === 'patch' ? second : dark, 0.07, 0.16, 0.07, 0, 0.6, -0.84);
  if (look === 'patch') for (let i = 0; i < 5; i++) {                                    // blotches, standing a hair proud of the hide
    const z = -0.6 + dice(seed, i) * 1.1, y = 0.85 + dice(seed, i + 9) * 0.4, s = dice(seed, i + 20) < 0.5 ? -1 : 1, w = 0.3 + dice(seed, i + 30) * 0.4;
    box(body, second, 0.03, 0.22 + dice(seed, i + 40) * 0.3, w, s * 0.31, y, z);
    if (i < 2) box(body, second, 0.5, 0.03, w, 0, 1.47, z);
  }
  box(head, coat, 0.3, 0.34, 0.62, 0, 0.02, 0.28);                                      // neck
  box(head, face, 0.27, 0.3, 0.44, 0, 0.0, 0.72);                                       // head
  box(head, 0xd9a79a, 0.22, 0.2, 0.12, 0, -0.05, 0.98);                                 // muzzle
  for (const s of [-1, 1]) {
    box(head, coat, 0.16, 0.08, 0.05, s * 0.2, 0.1, 0.56);                              // ears
    box(head, dark, 0.03, 0.04, 0.03, s * 0.14, 0.07, 0.86);                            // eyes
    if (look === 'bell') box(head, 0xe8e0c8, 0.05, 0.05, 0.05, s * 0.19, 0.2, 0.6), box(head, 0xe8e0c8, 0.04, 0.12, 0.04, s * 0.23, 0.27, 0.6);   // horns
  }
  if (look === 'bell') { box(head, 0x5a3a22, 0.33, 0.05, 0.07, 0, -0.14, 0.38); box(head, 0xc9a23a, 0.12, 0.14, 0.1, 0, -0.26, 0.38); }   // a collar and a bell
  head.position.set(0, 1.18, 0.62);
  const g = new THREE.Group();
  g.add(done(body), done(head)); g.scale.setScalar(k);
  return { g, head, up: -0.35, down: 0.95 };
}
// A plain horse, about 1.55 m at the withers, for the stories' small scenes (oldchainstayMoments.js, wheelsMesh.js); the herds have horseMesh.js's.
export function horse([, coat, second, look], k, seed) {
  const body = new THREE.Group(), head = new THREE.Group(), dark = 0x1d1917, white = 0xf1efe8;
  box(body, coat, 0.5, 0.58, 1.45, 0, 1.28, 0);
  box(body, coat, 0.44, 0.14, 0.5, 0, 1.6, -0.4);                                       // the croup
  for (const [sx, sz, i] of [[-1, 0.56, 0], [1, 0.56, 1], [-1, -0.6, 2], [1, -0.6, 3]]) {
    box(body, coat, 0.14, 0.5, 0.17, sx * 0.17, 0.8, sz);
    box(body, look !== 'plain' && dice(seed, i) < 0.6 ? white : coat, 0.1, 0.5, 0.11, sx * 0.17, 0.32, sz);
    box(body, dark, 0.12, 0.07, 0.14, sx * 0.17, 0.035, sz);
  }
  box(body, second, 0.1, 0.85, 0.1, 0, 1.12, -0.8, 0.16);                               // the tail
  if (look === 'paint') for (let i = 0; i < 4; i++) {
    const z = -0.6 + dice(seed, i) * 1.1, s = dice(seed, i + 20) < 0.5 ? -1 : 1, w = 0.35 + dice(seed, i + 30) * 0.4;
    box(body, second, 0.03, 0.3 + dice(seed, i + 40) * 0.25, w, s * 0.25, 1.2 + dice(seed, i + 9) * 0.2, z);
    if (i < 2) box(body, second, 0.42, 0.03, w, 0, 1.58, z);
  }
  const mane = look === 'paint' ? dark : second;
  box(head, coat, 0.22, 0.34, 0.8, 0, 0, 0.36);                                         // neck
  box(head, mane, 0.06, 0.12, 0.74, 0, 0.21, 0.34);                                     // mane
  box(head, coat, 0.2, 0.26, 0.5, 0, -0.06, 0.92, 0.5);                                 // head, nose down a little
  box(head, dark, 0.17, 0.16, 0.12, 0, -0.2, 1.15, 0.5);                                // muzzle
  if (look === 'blaze') box(head, white, 0.08, 0.03, 0.36, 0, 0.06, 0.98, 0.5);
  for (const s of [-1, 1]) { box(head, coat, 0.05, 0.13, 0.05, s * 0.07, 0.2, 0.76); box(head, dark, 0.03, 0.04, 0.03, s * 0.105, 0.03, 0.9); }
  head.position.set(0, 1.42, 0.6);
  const g = new THREE.Group();
  g.add(done(body), done(head)); g.scale.setScalar(k);
  return { g, head, up: -0.75, down: 0.85 };
}

// A sheep (Highland Isle): about 0.7 m at the shoulder, a fat fleece on thin dark legs, a dark face, curled horns on some.
export function sheep([, fleece, face, look], k, seed) {
  const body = new THREE.Group(), head = new THREE.Group(), w = 0.52 + dice(seed, 1) * 0.08;
  box(body, fleece, w, 0.5, 0.92, 0, 0.62, 0);
  box(body, fleece, w - 0.08, 0.12, 0.8, 0, 0.9, -0.02);                               // the fleece's top, rounder
  box(body, fleece, w - 0.06, 0.4, 0.12, 0, 0.6, -0.5);                                // the rump
  for (const [sx, sz] of [[-1, 0.3], [1, 0.3], [-1, -0.32], [1, -0.32]]) {
    box(body, face, 0.07, 0.4, 0.07, sx * 0.15, 0.2, sz);
    box(body, 0x141210, 0.08, 0.04, 0.09, sx * 0.15, 0.02, sz);
  }
  box(body, fleece, 0.1, 0.22, 0.06, 0, 0.62, -0.58, 0.3);                              // a stub of a tail
  if (dice(seed, 2) < 0.5) box(body, dice(seed, 3) < 0.5 ? 0x2d5fa8 : 0xb8322c, 0.03, 0.16, 0.18, -w / 2 - 0.005, 0.74, -0.2);   // the crofter's paint mark
  box(head, fleece, 0.22, 0.24, 0.2, 0, 0.02, 0.06);                                    // the neck's wool
  box(head, face, 0.17, 0.2, 0.3, 0, -0.02, 0.26);                                      // the face
  box(head, 0x2a2522, 0.12, 0.1, 0.06, 0, -0.07, 0.42);                                 // the nose
  for (const s of [-1, 1]) {
    box(head, face, 0.13, 0.05, 0.05, s * 0.14, 0.05, 0.16);                            // ears out to the side
    box(head, 0xd8c37a, 0.03, 0.03, 0.03, s * 0.085, 0.04, 0.32);                       // pale eyes
    if (look === 'horns') { box(head, 0x9a8a6c, 0.06, 0.06, 0.16, s * 0.12, 0.12, 0.12, -0.6); box(head, 0x9a8a6c, 0.05, 0.14, 0.05, s * 0.17, 0.04, 0.03, 0.4); }
  }
  head.position.set(0, 0.8, 0.44);
  const g = new THREE.Group();
  g.add(done(body), done(head)); g.scale.setScalar(k);
  return { g, head, up: -0.3, down: 1.0 };
}

export function createLivestock({ scene, world, bike, herds: found, bye = () => {} }) {   // found: findHerds' (herds.js)
  const herds = found.map((h, hi) => ({ ...h, hi, beasts: null }));
  const dry = (x, z, kind) => { const s = world.surfaceAt(x, z); return (s === 'grass' || kind === 'sheep' && (s === 'road' || s === 'gravel')) && !world.blocked(x, z, 0); };
  const nameOf = (hi, i) => NAMES[(hi * 5 + i) % NAMES.length], base = c => c.lost ?? c.home;      // where a horse goes back to: its field, or, lost (horsejobs.js), where it was seen
  const fire = createSteedFire(scene), steeds = new Map();      // the flaming steeds there are: yours ('me') and each friend's, by who has it
  const MAKE = { cow, sheep }, strays = new Set(), pals = new Set();
  // The herd, one beast at a time (bits.js): a horse is 15 ms and more to make. Nobody is there till they all are.
  function wake(h) { wholly(h.coming ?? comes(h)); h.coming = null; }
  function* comes(h) {
    const breed = BREEDS[h.kind][h.breed], all = [], made = ([x, z], i) => {
      const small = i > 1 && dice(h.hi * 50 + i, 5) < 0.25;                              // a calf or a foal now and then
      if (h.kind === 'horse') {
        const seed = h.hi * 50 + i, a = buildHorse(h.breed, seed, small ? 0.6 : 0.96 + dice(seed, 6) * 0.08);
        return { a, g: a.root, h, small, name: nameOf(h.hi, i), breed: h.name, top: 0.96 + 0.1 * dice(seed, 14), home: [x, z], x, z, y: world.height(x, z), yaw: dice(seed, 7) * 6.283, nod: 1, stride: dice(seed, 9), state: 'graze', t: dice(seed, 8) * 8, to: null, ph: i * 2.1 + h.hi };
      }
      const m = MAKE[h.kind](breed, (small ? 0.6 : 0.92 + dice(h.hi * 50 + i, 6) * 0.16), h.hi * 50 + i);
      m.g.rotation.order = 'YXZ';
      return { ...m, home: [x, z], x, z, yaw: dice(h.hi * 50 + i, 7) * 6.283, nod: 1, state: 'graze', t: dice(h.hi * 50 + i, 8) * 8, to: null, ph: i * 2.1 + h.hi };
    };
    for (const [i, at] of h.animals.entries()) { all.push(made(at, i)); yield; }
    for (const c of all) scene.add(c.g);
    h.beasts = all;
  }
  function frame(dt, now, who = bike) {
    const speed = Math.hypot(bike.vx || 0, bike.vz || 0);
    for (const h of herds) {
      const far = Math.hypot(h.x - who.x, h.z - who.z);
      if (far > 190) { if (h.beasts && h.shown) { for (const c of h.beasts) if (!c.ridden && !c.stray) c.g.visible = false; h.shown = false; } continue; }
      if (!h.beasts) { if (far < 60) wake(h); else if (some(h.coming ??= comes(h))) h.coming = null; else continue; }
      h.shown = true;
      for (const c of h.beasts) {
        if (c.ridden || c.stray) continue;
        c.g.visible = true;
        const dx = c.x - who.x, dz = c.z - who.z, db = Math.hypot(dx, dz);
        if (h.kind === 'horse' && c.state !== 'run' && db < 9 && speed > 3) { c.state = 'run'; c.t = 4 + Math.random() * 2; }
        else if (h.kind === 'sheep' && c.state !== 'run' && db < 7 && speed > 2.5) { c.state = 'run'; c.t = 1.5 + Math.random(); }   // a trot off the road, then stares
        else if (h.kind === 'horse' && c.state !== 'run' && !c.small && db < 6 && speed < 3) { if (c.state !== 'look') c.state = 'look'; c.t = Math.max(c.t, 2); }   // somebody coming up to it: it stands
        else if (c.state !== 'run' && c.state !== 'shift' && db < 3.2) { c.state = 'shift'; c.t = 2.5; }
        else if (c.state === 'graze' && db < 26 && speed > 2 && c.t > 0.6) { c.state = 'look'; c.t = 3 + Math.random() * 3; }
        c.t -= dt;
        let v = 0, want = c.yaw, nod = 1, pitch = 0, hop = 0;
        if (c.state === 'run') {                                                         // a canter, away
          const sh = h.kind === 'sheep';
          want = Math.atan2(dx, dz); v = sh ? 3.4 : 6.2; nod = 0.15; pitch = Math.sin(now / (sh ? 70 : 95) + c.ph) * 0.09; hop = Math.abs(Math.sin(now / (sh ? 70 : 95) + c.ph)) * (sh ? 0.08 : 0.12);
          if (c.t <= 0 || db > (sh ? 14 : 45)) { c.state = 'look'; c.t = 4; }
        } else if (c.state === 'shift') {                                                // out of the way, at a walk
          want = Math.atan2(dx, dz); v = 1.3; nod = 0.2;
          if (c.t <= 0 || db > 7) { c.state = 'look'; c.t = 2; }
        } else if (c.state === 'walk') {
          const tx = c.to[0] - c.x, tz = c.to[1] - c.z;
          want = Math.atan2(tx, tz); v = h.kind === 'horse' ? 0.8 : h.kind === 'sheep' ? 0.4 : 0.55; nod = 0.45 + 0.08 * Math.sin(now / 260 + c.ph);
          if (Math.hypot(tx, tz) < 0.5 || c.t <= 0) { c.state = 'graze'; c.t = 8 + Math.random() * 20; }
        } else if (c.state === 'look') {
          nod = 0; if (c.t <= 0) { c.state = 'graze'; c.t = 6 + Math.random() * 16; }
        } else {                                                                         // grazing: the head down, tugging
          nod = 1 + 0.06 * Math.sin(now / 210 + c.ph);
          if (c.t <= 0) {
            const far = Math.hypot(c.x - c.home[0], c.z - c.home[1]) > (h.road ? 8 : 14), a = Math.random() * 6.283, r = 2 + Math.random() * 5;
            const x = far ? c.home[0] : c.x + Math.sin(a) * r, z = far ? c.home[1] : c.z + Math.cos(a) * r;
            if (Math.random() < 0.25) { c.state = 'look'; c.t = 2 + Math.random() * 4; }
            else if (dry(x, z, h.kind) && Math.hypot(x - h.x, z - h.z) < 22) { c.state = 'walk'; c.to = [x, z]; c.t = 25; } else c.t = 1;
          }
        }
        let turn = want - c.yaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        c.yaw += turn * Math.min(1, dt * (c.state === 'run' ? 3 : 1.4));
        if (v) {
          const x = c.x + Math.sin(c.yaw) * v * dt, z = c.z + Math.cos(c.yaw) * v * dt;
          if (dry(x, z, h.kind)) { c.x = x; c.z = z; } else if (c.state !== 'walk') c.yaw += 1.2 * dt * 3; else c.t = 0;
        }
        c.nod += (nod - c.nod) * Math.min(1, dt * 2.5);
        if (c.a) { c.y = world.height(c.x, c.z); standing(c, v, dt, dx, dz, db); continue; }
        c.head.rotation.x = c.up + (c.down - c.up) * c.nod;
        c.g.position.set(c.x, world.height(c.x, c.z) - 0.03 + hop, c.z);
        c.g.rotation.set(pitch, c.yaw, 0);
      }
    }
  }
  // A friend's horse (party.js): the same one is in the field on both screens, so only which it is and how it goes are sent, `RIDE` whole numbers, and it is posed here as it is there.
  const friends = new Map(), GAITS = Object.keys(STRIDE), n = (v, k = 1000) => Math.round((v || 0) * k) || 0;
  const pack = (c, h, s) => [c.h.breed === 'flame' ? -1 : c.h.hi, c.h.beasts.indexOf(c), n(h.x), n(h.y), n(h.z), n(h.heading), n(h.pitch), n(h.lean), n(h.flip), h.flipWay[0], h.flipWay[1], h.wall ? 1 : 0, n(h.wall?.nx), n(h.wall?.nz), n(h.vy), n(h.land), n(s.stride), n(s.speed),
    GAITS.indexOf(s.gait), (s.air ? 1 : 0) | (s.tuck ? 2 : 0) | (s.rail ? 4 : 0) | (h.grounded ? 8 : 0) | (s.stomp ? 16 : 0), n(h.slip), n(h.rear), n(h.spin), n(h.sit)];
  function friend(id, o, dt) {
    const had = friends.get(id), H = o && (o[0] === -1 ? steedOf(id, o[2] / 1000, o[4] / 1000, 0).h : herds[o[0]]); if (H?.kind === 'horse' && !H.beasts) { wake(H); if (!H.shown) for (const c of H.beasts) c.g.visible = false; }
    let c = H?.kind === 'horse' && H.beasts[o[1]] || null; if (c && (c.small || c.ridden && c !== had?.c)) c = null;
    if (had && had.c !== c) { friends.delete(id); had.c.ridden = false; Object.assign(had.c, had.at, { state: 'look', t: 6, nod: 0, stray: true }); if (had.c.h.breed === 'flame') away(had.c); else strays.add(had.c); }       // got down from: it waits there, as for them
    if (!c) return;
    if (!had || had.c !== c) { c.ridden = true; c.stray = false; strays.delete(c); }
    const [x, y, z, heading, pitch, lean, flip] = o.slice(2, 9).map(v => v / 1000), bit = b => !!(o[19] & b), wall = o[11] ? { nx: o[12] / 1000, nz: o[13] / 1000 } : null;
    friends.set(id, { c, at: { x, y, z, yaw: heading, stride: o[16] / 1000 } }); Object.assign(c, { x, y, z, yaw: heading });
    poseHorse(c.a, { gait: GAITS[o[18]] ?? 'stand', stride: o[16] / 1000, speed: o[17] / 1000, air: bit(1), tuck: bit(2), rail: bit(4), rise: o[14] / 1000, nod: 0, stomp: bit(16), skid: o[20] / 1000, rear: o[21] / 1000, sit: o[23] / 1000 }, dt);
    placeHorse(c.a, { x, y, z, heading, pitch, lean, flip, flipWay: [o[9], o[10]], wall, vy: o[14] / 1000, land: o[15] / 1000, grounded: bit(8), rail: bit(4), rear: o[21] / 1000, spin: o[22] / 1000, sit: o[23] / 1000 }, dt); c.g.visible = true; if (o[0] === -1) c.now = { grounded: bit(8), wall, drift: o[20] !== 0, slip: o[20] / 1000 };
  }
  // A horse drawn as it goes, or stands: its head round to whoever is near.
  function standing(c, v, dt, dx, dz, db) {
    const gait = gaitOf(v), face = db < 30 && !v ? Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(Math.atan2(-dx, -dz) - c.yaw), Math.cos(Math.atan2(-dx, -dz) - c.yaw)))) * (1 - 0.8 * Math.min(1, c.nod)) : 0;
    c.stride += v / STRIDE[gait] * dt / c.a.k; c.look = (c.look ?? 0) + (face - (c.look ?? 0)) * Math.min(1, dt * 3);
    poseHorse(c.a, { gait, stride: c.stride, speed: v, nod: Math.max(0, Math.min(1, c.nod)), look: c.look }, dt);
    const s = Math.sin(c.yaw), k = Math.cos(c.yaw), slope = Math.atan2(world.height(c.x + s * 0.7, c.z + k * 0.7) - world.height(c.x - s * 0.7, c.z - k * 0.7), 1.4);
    placeHorse(c.a, { x: c.x, y: c.y, z: c.z, heading: c.yaw, pitch: slope, grounded: true, lean: 0, land: 0, flip: 0, wall: null }, dt);
  }
  // The ones left somewhere: they stand and graze there till you are well away, then they are home.
  function straying(dt, who) {
    for (const c of strays) {
      if (c.own) { const near = Math.hypot(c.x - who.x, c.z - who.z) < 190; c.g.visible = near; if (!near) continue; }        // (a story's own horse stays where it was left)
      const dx = c.x - who.x, dz = c.z - who.z, d = Math.hypot(dx, dz);
      if (d > 130 && c.lost) { [c.x, c.z] = c.lost; c.y = world.height(c.x, c.z); c.g.visible = false; continue; }
      if (d > 130 && !c.own) { strays.delete(c); Object.assign(c, { stray: false, x: c.home[0], z: c.home[1], state: 'graze', t: 8 }); c.g.visible = false; const h = c.h; h.shown = true; continue; }
      c.t -= dt; const down = d > 5 && c.t < 0 ? 1 : 0; if (c.t < -14) c.t = 5; c.nod += (down - c.nod) * Math.min(1, dt * 2); c.g.visible = true;
      const was = world.feetAt?.(c.y); standing(c, c.dash || 0, dt, dx, dz, d); world.feetAt?.(was);
    }
  }
  // Given a sugar cube a horse is your friend (Finn, 2026-12-26): it comes along wherever you go, on foot or on the bike, by the same rules as when it is ridden (horse.js), keeps level with you a few steps to the side (nearer, and the action button would offer it everywhere),
  // and lets you on. `pal` is the seconds of it left; they don't run while you are on its back. After that, or left 130 m behind, it is a horse left somewhere, as above.
  const went = { x: 0, z: 0, vx: 0, vz: 0, way: 0 };           // how you are moving, on foot or on the bike
  function following(dt, who) {
    if (!pals.size || !(dt > 0)) return;
    const mx = who.x - went.x, mz = who.z - went.z, k = Math.min(1, dt * 6), jumped = Math.hypot(mx, mz) > 3; went.x = who.x; went.z = who.z;
    went.vx += ((jumped ? 0 : mx / dt) - went.vx) * k; went.vz += ((jumped ? 0 : mz / dt) - went.vz) * k;
    const quick = Math.hypot(went.vx, went.vz), way = went.way = quick > 0.5 ? Math.atan2(went.vx, went.vz) : went.way;
    let i = 0, lost = null; for (const c of pals) {
      if (c.ridden) continue;
      const h = c.f ??= Object.assign(newHorse(c.x, c.z, c.yaw, world, c.y), { top: c.top }), ux = who.x - h.x, uz = who.z - h.z, off = Math.hypot(ux, uz);
      // It makes for a place at your side, going as fast as you are and a bit more for every metre it is off it, so it comes up level and out of the camera's way; then it stands until you are off again.
      if (!c.going) c.side = (ux * Math.cos(way) - uz * Math.sin(way) > 0 ? -1 : 1); const out = (3.4 + 1.7 * i++) * c.side;
      const px = ux + Math.cos(way) * out, pz = uz - Math.sin(way) * out, d = Math.hypot(px, pz), dx = px * 0.9 + went.vx, dz = pz * 0.9 + went.vz, v = Math.hypot(dx, dz) || 1;
      if ((c.pal -= dt) <= 0 || off > 130) { unfriend(c); if (off <= 130) bye(c); continue; }
      c.munch = Math.max(0, (c.munch || 0) - dt); c.going = !c.munch && (c.going ? d > 1 || quick > 1 : off > 6);
      // Your steed, or a story's own horse, comes when it is whistled for: held up by a house or a fence five seconds, no nearer, it comes again by a way that is clear.
      if (c.called) { if (off < 15 || !(off > c.best - 1)) { c.best = off < 15 ? Infinity : off; c.lag = 0; } else if ((c.lag += dt) > 5 && Math.abs(who.y - h.y) < 8) lost = c; }
      c.stuck = c.going && h.grounded && h.speed < 0.6 ? (c.stuck || 0) + dt : 0;
      const was = world.feetAt?.(h.y); stepHorse(h, { dx: dx / v, dz: dz / v, m: !c.going ? 0 : v < 2.9 ? 0.4 : v < 5.5 ? 0.7 : 1, run: c.going && v > 9.5, jump: c.stuck > 0.5 }, dt, world); world.feetAt?.(was);
      Object.assign(c, { x: h.x, y: h.y, z: h.z, yaw: h.heading, stride: h.stride }); c.still = h.speed > 0.3 ? 0 : (c.still || 0) + dt;
      const face = Math.atan2(Math.sin(Math.atan2(ux, uz) - h.heading), Math.cos(Math.atan2(ux, uz) - h.heading)), nod = c.munch ? 0.3 + 0.07 * Math.sin(c.munch * 11) : c.still > 9 ? 1 : 0;
      c.nod += (nod - c.nod) * Math.min(1, dt * 2.5); c.look = (c.look ?? 0) + (Math.max(-1.1, Math.min(1.1, face)) * (1 - 0.8 * Math.min(1, c.nod)) - (c.look ?? 0)) * Math.min(1, dt * 3);
      poseHorse(c.a, { gait: h.gait, stride: h.stride, speed: h.speed, air: !h.grounded, rise: h.vy, nod: Math.max(0, Math.min(1, c.nod)), look: c.look }, dt); placeHorse(c.a, h, dt); c.g.visible = true;
    }
    if (lost) api.comes(lost, { x: who.x, z: who.z, heading: way }, true);
  }
  function unfriend(c) { pals.delete(c); c.pal = 0; c.f = null; Object.assign(c, { stray: true, state: 'look', t: 6 }); strays.add(c); }
  function put(c, x, z, yaw) { pals.delete(c); c.pal = 0; c.f = null; Object.assign(c, { x, z, y: world.height(x, z), yaw, stray: true, state: 'look', t: 6 }); strays.add(c); }
  function away(c) { strays.delete(c); pals.delete(c); c.pal = 0; c.gone = c.stray = true; c.g.visible = false; }
  // The flaming steed `id` has ('me', or a friend): made the first time it is asked for, as a story's own horse is, with nobody's herd. `now` on it is how it goes just now, when somebody is on its back.
  function steedOf(id, x, z, yaw) { let c = steeds.get(id); if (!c) { steeds.set(id, c = api.keep(id === 'me' ? STEED.name : `${STEED.name} ${id}`, STEED.breed, x, z, yaw)); c.top = STEED.top; } c.gone = false; return c; }
  function burning(dt, who) {
    if (!steeds.size) return; let wet = false;
    for (const [id, c] of steeds) { if (c.gone || !c.g.visible) continue; const h = c.now ?? c.f; if (id === 'me') wet = !!h?.water; fire.burn(c.g, dt, who, { skid: h?.drift ? h.slip : 0, grounded: !h || h.grounded || !!h.wall, wet: !!h?.water }); }
    heat.value += ((wet ? 0.35 : 1) - heat.value) * Math.min(1, dt * 4); fire.frame(dt);
  }
  const api = { frame(dt, now, who = bike) { frame(dt, now, who); straying(dt, who); following(dt, who); burning(dt, who); },
    // Whistled for: it comes at a gallop from ahead of you, off to a side, where you see it burn (from is where you are and which way you look), and stays with you till it is sent away. Already near, it just comes.
    whistle(from) { return api.comes(steedOf('me', from.x, from.z, from.heading), from); },
    // The same for a story's own horse (year/finn.js).
    comes(c, from, again) {
      c.called = true; if (c.ridden) return c;
      const clear = (t, r) => { for (let k = 2; k <= r; k += 1.5) { const x = from.x + Math.sin(t) * k, z = from.z + Math.cos(t) * k; if (world.surfaceAt(x, z) === 'water' || world.blocked(x, z, 0) || Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 10) return false; } return true; };
      if (again || !pals.has(c) || Math.hypot(c.x - from.x, c.z - from.z) > 60) {
        let r = 42, t = 0, i = 0; for (; i < 96; i++) { r = 42 - 10 * Math.floor(i / 24); t = from.heading + (i % 2 ? 1 : -1) * (0.13 + 0.26 * Math.floor((i % 24) / 2)); if (clear(t, r)) break; }
        if (i === 96) r = 5;   // shut in all round: right beside you
        put(c, from.x + Math.sin(t) * r, from.z + Math.cos(t) * r, t + Math.PI); c.best = Infinity; c.lag = 0;
      }
      c.gone = false; api.join(c); return c;
    },
    steed: () => { const c = steeds.get('me'); return c && !c.gone ? c : null; }, flare: (at, n, v) => fire.ring(at, n, v), glow: (dark, now) => fire.glow(dark, now),
    befriend(c) { strays.delete(c); Object.assign(c, { pal: PAL, stray: true, f: null, munch: 2.4, state: 'look', still: 0 }); pals.add(c); }, isPal: c => pals.has(c), herds, pack, friend,
    // The catch (main.js horseUnder): the horse that comes. One that is your friend, else your steed (if it is yours to call), else the nearest there is on the island; null with none.
    catcher(x, z, steed, own = false, idle = null) {      // idle(c): only one that has nothing else to do (main.js spare), from the next field if the nearest has none
      const near = l => l.filter(c => !c.small && !c.ridden && !c.lost && !c.gone && !(idle && !idle(c))).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0], pal = near([...pals].filter(c => !own || c.own)); if (pal) return pal;
      if (own) return near(herds.filter(h => h.of && h.beasts).flatMap(h => h.beasts)) ?? null;
      if (steed) { const c = steedOf('me', x, z, 0); return c.ridden ? null : c; }
      const at = h => h.kind === 'horse' && !h.of ? Math.hypot(h.x - x, h.z - z) : Infinity, up = h => { if (!h.beasts) { wake(h); if (!h.shown) for (const c of h.beasts) c.g.visible = false; } return near(h.beasts) ?? null; };
      if (idle) { for (const h of herds.filter(h => at(h) < Infinity).sort((a, b) => at(a) - at(b))) { const c = up(h); if (c) return c; } return null; }
      const h = herds.reduce((a, b) => at(b) < at(a) ? b : a, herds[0]); if (!h || at(h) === Infinity) return null;
      return up(h);
    },
    // Is the one stood somewhere for you still there, or under somebody? Left 130 m behind it goes home (straying), and a horse mission may have it (lose).
    waits: (c, who) => c.spare === who && (c.ridden || c.stray && !c.lost),
    // For horseback.js. The grown horse nearest (x, z) within reach of somebody standing there; one taken out to be ridden; and put down again where it was got off (home: or sent home).
    horseNear(x, z, y, reach = 3) {
      let best = null, far = reach; for (const h of herds) if (h.kind === 'horse' && h.beasts) for (const c of h.beasts) { if (c.small || c.ridden || c.gone || c.state === 'run') continue; const d = Math.hypot(c.x - x, c.z - z); if (d < far && (y === undefined || Math.abs(c.y - y) < 1.2)) { best = c; far = d; } }
      return best;
    },
    // A story's own horse (year/finn.js): one there is no herd of, by name, standing at (x, z) till it is ridden, called or put away; the same one each time it is asked for.
    keep(name, breed, x, z, yaw) {
      let h = herds.find(h => h.of === name); if (!h) { h = { of: name, x, z, kind: 'horse', breed, name: BREEDS.horse[breed][0], animals: [[x, z]], hi: herds.length, beasts: null }; herds.push(h); wake(h); Object.assign(h.beasts[0], { name, own: true }); }
      const c = h.beasts[0]; c.gone = false; put(c, x, z, yaw); return c;
    },
    put, away,
    join(c) { strays.delete(c); Object.assign(c, { pal: Infinity, stray: true, f: null, munch: 0, still: 0 }); pals.add(c); },
    // The horse missions (horsejobs.js): grown horse `i` of herd `hi` stood lost at p till it is found; its name; and every horse there is, where it is now, for the horse finder.
    nameOf, lose(hi, i, p) {
      const h = herds[hi]; if (!h.beasts) { wake(h); if (!h.shown) for (const c of h.beasts) c.g.visible = false; }
      const c = h.beasts[i]; if (c.ridden || pals.has(c)) return null;
      c.lost = [p.x, p.z]; c.spare = false; Object.assign(c, { x: p.x, z: p.z, y: world.height(p.x, p.z), yaw: p.yaw, state: 'look', t: 6, stray: true }); strays.add(c); return c;
    },
    found(c) { c.lost = null; },
    horses: () => herds.flatMap(h => h.kind !== 'horse' || h.beasts?.[0].gone ? [] : h.beasts ? h.beasts.map(c => ({ x: c.x, z: c.z, name: c.name, away: Math.hypot(c.x - h.x, c.z - h.z) > 30, ridden: c.ridden, own: !!c.own })) : h.animals.map(([x, z], i) => ({ x, z, name: nameOf(h.hi, i) }))),
    take(c) { c.ridden = true; c.f = null; c.stray = false; strays.delete(c); c.nod = 0; },
    leave(c, at, home) { c.ridden = false; Object.assign(c, { x: at.x, y: at.y, z: at.z, yaw: at.heading, stride: at.stride, state: 'look', t: 6, nod: 0 }); if (home) { [c.x, c.z] = base(c); c.y = world.height(c.x, c.z); c.g.visible = false; pals.delete(c); c.pal = 0; if (c.lost) { c.stray = true; strays.add(c); } return; } c.stray = true; if (pals.has(c)) c.still = 0; else strays.add(c); },
  };
  return api;
}
