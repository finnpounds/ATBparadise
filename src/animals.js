// Four-legged animals: deer herds roaming the edges of meadows, a cat by every building in town and at
// every workshop, and rabbits on open grass. Looks only (nothing blocks the bike), but they notice it:
// deer lift their heads at a bike and bound off with their white tails up if it comes at them fast (ride up
// slowly to get close), rabbits bolt, cats scoot out of the way of a fast bike and come over to a stopped one.
// A cat saying hello counts every time and pays a cap once a cat each time the shops restock (`hello` in awards.js). Given a cat treat, one sat by the
// bike jumps in the basket (`seat()` is the basket's spot on the bike mesh) or, with none, up on your shoulders, and rides
// about; let out, it goes home.
// Where the herds and cats live is worked out in venues.js (DEER, CATS); check.mjs checks those spots.
import * as THREE from 'three';
import { DEER, CATS } from './venues.js';
import { restock } from './economy.js';
import { hello } from './awards.js';
import { PET, cat as petted, enough } from './petting.js';
import { mat, blob, box, stick, skeleton, finish, make, pose, buildCat } from './creature.js';

const TAU = Math.PI * 2;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const lerp = (a, b, k) => a + (b - a) * k;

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
  return finish(a, true);
}

// A cottontail rabbit.
export function buildRabbit() {
  const fur = 0x8f7a62, light = 0xd9cdb8;
  const a = skeleton({ hip: 0.1, len: 0.12, w: 0.04, legR: 0.015, leg: fur, frontHip: 0.08 });
  a.torso.add(blob(0.5, 0.15, 0.15, 0.27, fur, 0, 0.03, 0.04), blob(0.5, 0.11, 0.08, 0.16, light, 0, -0.02, 0.07));
  a.head.add(blob(0.055, 0.95, 0.9, 1.15, fur, 0, 0.09, 0.04), blob(0.008, 1, 1, 1, 0x111111, 0.04, 0.1, 0.07), blob(0.008, 1, 1, 1, 0x111111, -0.04, 0.1, 0.07));
  for (const s of [-1, 1]) a.head.add(stick(0.012, 0.018, 0.12, fur, s * 0.02, 0.13, 0.01, -0.25, -s * 0.15));
  a.tail.position.set(0, 0.03, -0.11);
  a.tail.add(blob(0.033, 1, 1, 1, 0xf7f4ee));
  a.scale = 1;
  return finish(a, true);
}

// ---- Behaviour ----
// Who the animals mind: you, on the bike or walking about off it (walker()). On foot they used to go on minding the bike, wherever it had been left.
// A cat being petted (petting.js) is lent to activities.js as `pet` (petOf below), which moves its clock on (t) and lets it go (on = false).
export function createAnimals({ scene, world, bike, state, earn, sound, seat, shoulder, unseen, toast, walker = () => null }) {
  const you = { x: bike.x, z: bike.z, up: 0, speed: 0, yaw: 0, afoot: false };
  function find(dt) {
    const w = walker(), was = you.afoot, x = w ? w.position.x : bike.x, z = w ? w.position.z : bike.z;
    if (w) {
      const v = was && dt > 0 ? Math.hypot(x - you.x, z - you.z) / dt : 0;
      you.speed += ((v > 25 ? 0 : v) - you.speed) * (was ? Math.min(1, dt * 10) : 1);   // over 25 m/s you were put there, not walking
      you.yaw = w.rotation.y; you.up = Math.max(0, w.position.y - world.height(x, z));
    } else { you.speed = Math.hypot(bike.vx, bike.vz); you.yaw = bike.heading; you.up = 0; }
    you.x = x; you.z = z; you.afoot = !!w;
  }
  const walkable = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 20 && world.surfaceAt(x, z) !== 'water';
  const place = (o, lift = 0) => { o.a.root.position.set(o.x, world.height(o.x, o.z) + lift, o.z); o.a.root.rotation.y = o.yaw; };
  const turn = (o, want, rate, dt) => { o.yaw += wrap(want - o.yaw) * Math.min(1, rate * dt); };
  const lookAt = o => Math.max(-1.1, Math.min(1.1, wrap(Math.atan2(you.x - o.x, you.z - o.z) - o.yaw)));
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
    const o = { a, c, i, x: c.x, z: c.z, yaw: i * 1.7, state: 'loaf', t: 3 + i % 5, target: null, phase: 0, sit: 1, lie: 0, roll: 0, tail: 0.3, meowed: false, pet: null };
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
    if (!you.afoot && UP.set(0, 1, 0).applyQuaternion(Q).y < 0.75) return hopOut(k, `jumps ${up ? 'down' : 'out'} as the bike goes over.`);
    a.root.visible = !(up && unseen?.());
    a.root.position.copy(P); a.root.quaternion.copy(Q);
    k.x = P.x; k.z = P.z;
    const fast = Math.hypot(bike.vx, bike.vz), look = Math.sin(now / 1700 + k.i) * (fast > 4 ? 0.2 : 0.7);
    if (up) pose(a, { lie: 1, headYaw: look * 0.6 - 0.5, headDown: -0.2, tail: -1.4 + Math.sin(now / 600) * 0.2 });   // draped, tail hanging down your back
    else pose(a, { sit: 1, headYaw: look, headDown: fast > 6 ? -0.25 : 0, tail: 0.2 + Math.sin(now / 500) * 0.15 });
    return '';
  }
  // It has said hello: counted every time, and paid once a cat each time the shops restock.
  function greeted(k, came = true) {
    k.meowed = true; sound.chirrup(); sound.purr();
    if (hello(state, `${k.i}:${restock(state)}`)) earn(1, `${k.c.name} the cat ${came ? 'came over to say hello' : 'is glad you stopped'}.`);
  }
  // The nearest cat within reach of somebody at (x, z), whatever it is doing, and lending it to be petted.
  const nearest = (x, z) => {
    let best = null, d = PET.reach;
    for (const k of cats) { const r = Math.hypot(k.x - x, k.z - z); if (r < d && k !== riding && !k.pet && k.state !== 'scoot' && k.a.root.visible) { best = k; d = r; } }
    return best;
  };
  function petOf(k) {
    const asleep = k.state === 'lie' || k.state === 'sleep', side = Math.atan2(you.x - k.x, you.z - k.z);
    if (k.state === 'greet' ? k.meowed : k.shy) { sound.chirrup(); sound.purr(); } else greeted(k, false);   // petted twice over is one hello
    k.state = 'pet'; k.target = null;
    k.face = asleep ? k.yaw : side + (wrap(k.yaw - side) < 0 ? -1 : 1) * 1.35;       // side on to you, whichever way round is nearer
    return k.pet = { name: k.c.name, body: k.a, get x() { return k.x; }, get z() { return k.z; }, t: 0, on: true, had: enough(k.i, asleep), how: { asleep, flops: k.i % 3 ? 0 : wrap(side - k.face) > 0 ? 1 : -1 },
      come: (x, z) => { k.target = [x, z]; },
      treat: () => { k.pet = null; return api.toBasket(k); } };
  }
  // A cat sat by the stopped bike that could ride along (the basket, or your shoulders).
  const catNear = () => Math.hypot(bike.vx, bike.vz) < 0.5 && (seat?.() || shoulder?.()) ? cats.find(k => k !== riding && k.state === 'greet' && !k.target && Math.hypot(k.x - bike.x, k.z - bike.z) < 2.5) : null;

  const api = {
    cats, herds, rabbits,   // for poking at from the browser console
    catHere: catNear,                // from the bike
    petHere: nearest, pet: petOf,    // on foot
    inBasket: () => riding,          // the cat riding along, wherever (its .on is 'basket' or 'shoulders')
    where: () => seat?.() ? 'basket' : 'shoulders',
    toBasket(k) {
      if (!(state.treats > 0)) { sound.meow(); return `${k.c.name} sniffs your hand. No treats: the corner store and every workshop sell them.`; }
      state.treats--;
      if (riding) hopOut(riding);
      riding = k; k.on = !you.afoot && seat?.() ? 'basket' : 'shoulders'; k.state = 'basket'; k.away = true;
      sound.chirrup(); sound.purr(); ride(performance.now());
      const left = state.treats ? `${state.treats} treat${state.treats === 1 ? '' : 's'} left` : 'that was your last treat';
      return k.on === 'basket' ? `${k.c.name} takes the treat and jumps ${seat()?.userData.bed ? 'onto the load bed' : 'in the basket'} (${left}).` : `${k.c.name} takes the treat and climbs up onto your shoulders (${left}).`;
    },
    letOut() { if (!riding) return ''; const k = riding; hopOut(k); sound.chirrup(); return `${k.c.name} hops ${k.on === 'basket' ? 'out' : 'down'} and heads home.`; },
    ride: () => { const out = ride(performance.now()); if (out) toast?.(out); },
    frame(dt, now) {
      dt = Math.min(dt, 0.1);
      find(dt);
      const speed = you.speed, off = (x, z) => Math.hypot(x - you.x, z - you.z, you.up);

      for (const h of herds) {
        const far = off(h.at[0], h.at[1]);
        const show = far < 220;
        for (const d of h.deer) d.a.root.visible = show;
        if (!show) continue;
        let near = Infinity;
        for (const d of h.deer) near = Math.min(near, off(d.x, d.z));
        if (h.flee <= 0 && ((near < 18 && speed > 2.2) || near < 6)) {
          // Off they go: 60 m or so straight away from the bike, then back to wandering.
          const away = Math.atan2(h.at[0] - you.x, h.at[1] - you.z), to = spotNear(h.at[0], h.at[1], 60, away);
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
          if (alert && !walking) turn(d, Math.atan2(you.x - d.x, you.z - d.z), 0.6, dt);
          pose(a, { swing: walking ? 0.4 : 0, phase: d.phase, headDown: d.head, headYaw: alert ? lookAt(d) : Math.sin(d.graze * 0.4) * 0.3, tail: alert ? 0 : -1 + Math.sin(now / 300 + d.off[0]) * 0.15 * (down ? 1 : 0) });
          place(d);
        }
      }

      const out = ride(now);
      if (out) toast?.(out);
      for (const k of cats) {
        if (k === riding) continue;
        const db = off(k.x, k.z), a = k.a;
        a.root.visible = db < 70;
        if (!a.root.visible) { if (k.away) { k.x = k.c.x; k.z = k.c.z; k.away = false; k.state = 'loaf'; place(k); } continue; }   // let out far from home: it finds its own way back
        k.t -= dt;
        if (k.pet && (!k.pet.on || !you.afoot)) {           // let go: off with its tail up if it has had enough, else it stays where it is
          const had = k.pet.t >= k.pet.had, to = had && spotNear(k.x, k.z, 2.5, Math.atan2(k.x - you.x, k.z - you.z));
          k.state = k.pet.how.asleep ? 'lie' : 'loaf'; k.t = 6; k.pet = null; k.shy = had ? 20 : 4;
          if (to && !world.blocked(...to, 0)) { k.state = 'walk'; k.target = to; }
        }
        if (k.pet) {
          const p = petted(k.pet.t, k.pet.how), q = Math.min(1, dt * 7);
          if (k.target && !step(k, ...k.target, 1.2, dt, 0)) k.target = null;
          turn(k, k.face, 5, dt);
          k.sit = lerp(k.sit, 0, q); k.lie = lerp(k.lie, p.lie, q); k.tail = lerp(k.tail, p.tail, q); k.roll = p.roll;
          pose(a, { ...p, sit: k.sit, lie: k.lie, tail: k.tail });
          place(k, 0.07 * Math.abs(Math.sin(k.roll))); a.root.rotation.z = k.roll;
          continue;
        }
        k.shy = Math.max(0, (k.shy ?? 0) - dt);
        // A fast bike close by: out of the way. A stopped one: come over and say hello.
        if (db < 4 && speed > (you.afoot ? 5 : 3) && k.state !== 'scoot') {
          const away = Math.atan2(k.x - you.x, k.z - you.z) + (Math.random() < 0.5 ? 0.8 : -0.8);
          const to = [k.x + Math.sin(away) * 3.5, k.z + Math.cos(away) * 3.5];
          if (!world.blocked(...to, 0)) { k.state = 'scoot'; k.target = to; k.t = 3; }
        } else if (db < 5.5 && speed < 0.4 && !k.shy && !['greet', 'scoot'].includes(k.state)) {
          const side = Math.random() < 0.5 ? 1 : -1, fx = Math.sin(you.yaw), fz = Math.cos(you.yaw);
          k.state = 'greet'; k.target = [you.x + fz * 0.6 * side + fx * 0.4, you.z - fx * 0.6 * side + fz * 0.4]; k.t = 30; k.meowed = false;
        }
        let swing = 0, v = 0, sit = 0, lie = 0, headDown = 0, tail = 0.35, headYaw = db < 14 ? lookAt(k) : 0;
        if (k.state === 'greet') {
          if (speed > 1 || db > 7) { k.state = 'loaf'; k.t = 2; }
          else if (k.target && step(k, ...k.target, 0.9, dt, 5)) { v = 0.9; tail = 1.4; }
          else {
            k.target = null;
            turn(k, Math.atan2(you.x - k.x, you.z - k.z) + Math.sin(now / 700) * 0.5, 2, dt);   // rubbing round the wheel
            sit = 0.4 + Math.sin(now / 700) * 0.3; tail = 1.4 + Math.sin(now / 250) * 0.1;
            if (!k.meowed) greeted(k);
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
        k.roll = lerp(k.roll, 0, Math.min(1, dt * 5));
        place(k, (v > 2 ? Math.abs(Math.sin(k.phase / 2)) * 0.05 : 0) + 0.07 * Math.abs(Math.sin(k.roll))); a.root.rotation.z = k.roll;
      }

      // Rabbits: up to three about, on open grass 25-45 m off, ahead more often than not.
      if ((nextRabbit -= dt) <= 0) {
        nextRabbit = 2 + Math.random() * 3;
        const free = rabbits.find(r => !r.on);
        if (free && rabbits.filter(r => r.on).length < 3) {
          const ahead = you.afoot ? you.yaw : Math.atan2(bike.vx, bike.vz) || bike.heading, ang = ahead + (Math.random() - 0.5) * (speed > 1 ? 2 : TAU), r = 25 + Math.random() * 20;
          const x = you.x + Math.sin(ang) * r, z = you.z + Math.cos(ang) * r;
          if (world.openAt(x, z) && world.surfaceAt(x, z) === 'grass' && !world.blocked(x, z, 0) && Math.max(Math.abs(x), Math.abs(z)) < world.HALF - 20) {
            Object.assign(free, { on: true, x, z, yaw: Math.random() * TAU, state: 'sit', t: 1 + Math.random() * 3, hop: null });
            free.a.root.visible = true;
          }
        }
      }
      for (const r of rabbits) {
        if (!r.on) continue;
        const db = off(r.x, r.z);
        if (db > 85) { r.on = false; r.a.root.visible = false; continue; }
        r.t -= dt;
        if (r.state !== 'bolt' && ((db < 11 && speed > 1.5) || db < 4)) { r.state = 'bolt'; r.t = 2 + Math.random(); r.zig = 0; }
        let lift = 0, sit = 0, lie = 0.6, swing = 0, headDown = 0, tail = 0.4;
        if (r.state === 'bolt') {
          // Zig-zagging away, white tail bobbing.
          r.zig += dt;
          const away = Math.atan2(r.x - you.x, r.z - you.z) + Math.sin(r.zig * 5) * 0.6;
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
  return api;
}
