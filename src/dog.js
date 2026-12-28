// The shop dog (Finn, 2026-12-21: "I guess the shop dog would be nice"): one a map, at the town's bike shop. It lies about by the
// door, gets up to say hello when you stop, and when you ride off it comes along for a while, nose to your back wheel down the
// line you rode, then turns for home. It sits with you when you stop and follows you on foot. Looks and sound only: nothing is
// blocked by it, and it can't be hurt or lost: out of sight and it is home again.
import { blob, box, stick, skeleton, finish, pose } from './creature.js';
import { MAP_ID } from './maps.js';
import { restock } from './economy.js';
import { pieceAt } from './fishing.js';

// Each map's own: name, coat, belly and paws, and a bandana.
const DOGS = {
  fells: ['Moxie', 0x2a2422, 0xc98a4a, 0xb91c1c], paradise: ['Waffles', 0xc99a5b, 0xefe0c4, 0x1d4ed8], ridgegap: ['Shim', 0x6e4b32, 0xe9dcc6, 0xd97706], bridges: ['Clover', 0xf1ece2, 0x8a5a36, 0x15803d],
  fourwinds: ['Ziggy', 0x4a4d55, 0xf1ece2, 0xf2c531], tutorial: ['Biscuit', 0xd8a860, 0xf6ead2, 0x0f766e], driftless: ['Lefse', 0xe6d3a8, 0xfaf4e4, 0xb91c1c], fellsisland: ['Bosun', 0x1f1d1f, 0xf1ece2, 0x1d4ed8],
  highland: ['Morag', 0x1f1d1f, 0xf6f3ec, 0x7e22ce], redwood: ['Burl', 0x7a3f24, 0xd9b48a, 0x15803d], volcano: ['Cinder', 0x3a3532, 0x8f8780, 0xea580c], strade: ['Birillo', 0xb06a34, 0xf6ead2, 0x65a30d], fattire: ['Tubby', 0xf1ece2, 0xd9b48a, 0x2aa198],
  wheelhouse: ['Gasket', 0x5a5f66, 0xf1ece2, 0xf2b134], homespoke: ['Toast', 0xa8693a, 0xf3e2c2, 0x2f5d7a], harvard: ['Ibid', 0x6b4a34, 0xf1ece2, 0x8c1c2c], dropout: ['Bushing', 0x8a5a36, 0xf6ead2, 0xe8543f], highflange: ['Pawl', 0x3a3532, 0xf1ece2, 0xf2b134],
};
export const DOG = { name: (DOGS[MAP_ID] ?? DOGS.fells)[0], comes: 1800, time: 420, top: 8.2 };   // how far (m) and how long (s) it comes along; its best run, m/s
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), lerp = (a, b, k) => a + (b - a) * k;

export function buildDog(look = DOGS[MAP_ID] ?? DOGS.fells) {      // look: [name, coat, pale, bandana]
  const [, coat, pale, cloth] = look, dark = 0x1b1817;
  const a = skeleton({ hip: 0.4, len: 0.46, w: 0.085, legR: 0.036, leg: coat, foot: pale });
  a.torso.add(blob(0.5, 0.27, 0.29, 0.72, coat, 0, 0.03, 0.22), blob(0.5, 0.29, 0.34, 0.4, coat, 0, 0.0, 0.4), blob(0.13, 0.8, 1, 0.7, pale, 0, -0.02, 0.52));
  a.head.position.y += 0.06;
  a.head.add(stick(0.07, 0.095, 0.2, coat, 0, 0.02, 0.02, 0.55), blob(0.11, 0.95, 0.9, 1.05, coat, 0, 0.23, 0.15, 1), blob(0.062, 0.85, 0.75, 1.45, pale, 0, 0.19, 0.27), blob(0.02, 1.2, 0.9, 0.9, dark, 0, 0.215, 0.36), box(0.045, 0.008, 0.07, 0xe0808a, 0, 0.145, 0.31));
  a.head.add(stick(0.085, 0.098, 0.05, cloth, 0, 0.06, 0.035, 0.55), blob(0.07, 0.9, 1.1, 0.35, cloth, 0, 0.0, 0.13));   // the bandana
  for (const s of [-1, 1]) { const ear = blob(0.06, 0.45, 1.25, 0.8, coat === 0xf1ece2 ? pale : coat, s * 0.1, 0.24, 0.12); ear.rotation.z = s * 0.35; a.head.add(ear, blob(0.014, 1, 1, 0.6, dark, s * 0.043, 0.26, 0.245)); }
  a.tail.position.set(0, 0.1, -0.12);
  a.tail.add(stick(0.018, 0.032, 0.3, coat, 0, 0, 0, -0.9), blob(0.03, 1, 1.3, 1, pale, 0, 0.18, -0.235));
  return finish(a, true);
}

export function createDog({ scene, world, bike, state, sound, camera, earn, toast, walker }) {
  const shop = world.WORKSHOPS.find(w => w.kind === 'shop') ?? world.WORKSHOPS[0];
  const [fx, fz] = shop.face, home = { x: shop.keeper[0] + fx * 1.1 - fz * 0.9, z: shop.keeper[1] + fz * 1.1 + fx * 0.9, yaw: Math.atan2(fx, fz) };
  const a = buildDog(), d = { a, x: home.x, z: home.z, yaw: home.yaw, state: 'home', v: 0, phase: 0, sit: 0, lie: 1, wag: 0, t: 0, ran: 0, far: 0, hello: false, pant: 4 };
  scene.add(a.root);
  let trail = [];                                     // the line you took, a crumb every 1.5 m, oldest first
  const heard = () => { const e = camera.matrixWorld.elements, dx = d.x - camera.position.x, dz = d.z - camera.position.z, r = Math.hypot(dx, dz) || 1; return [Math.max(-0.9, Math.min(0.9, (dx * e[0] + dz * e[2]) / r)), r]; };
  const goHome = () => { Object.assign(d, { x: home.x, z: home.z, yaw: home.yaw, state: 'home', v: 0, ran: 0, t: 0, hello: false }); trail = []; };
  // Toward (x, z) at up to v m/s, easing off to stop `gap` short. Returns the metres left.
  function go(x, z, v, gap, dt) {
    const dx = x - d.x, dz = z - d.z, r = Math.hypot(dx, dz), want = r > gap ? Math.min(v, (r - gap) * 2.5 + 0.4) : 0;
    d.v += (want - d.v) * Math.min(1, dt * 5);
    const s = Math.min(r, d.v * dt);
    if (r > 0.05 && s > 0) {
      const nx = d.x + dx / r * s, nz = d.z + dz / r * s, hit = world.blocked(nx, nz, 0.4);
      if (hit && !world.blocked(d.x, d.z, 0.4)) { const t = Math.atan2(dx, dz) + 1.2; d.x += Math.sin(t) * s; d.z += Math.cos(t) * s; }   // round it
      else { d.x = nx; d.z = nz; }
      if (r > 0.3) d.yaw += wrap(Math.atan2(dx, dz) - d.yaw) * Math.min(1, dt * 8);
    }
    return r;
  }
  const say = (text, s = 4) => toast(text, s);
  return {
    dog: d, home,                                     // for poking at from the browser console
    // Sat by you: a pat (main.js's action button on foot).
    here: (x, z) => a.root.visible && d.v < 0.6 && Math.hypot(d.x - x, d.z - z) < 2 ? d : null,
    pat() { d.wag = 1; sound.tags?.(...heard()); if (Math.random() < 0.4) sound.woof?.(...heard()); say(`${DOG.name} ${['leans on your leg.', 'rolls over. Belly, please.', 'gives you a paw.', 'closes both eyes. Behind the ears, yes, there.'][Math.floor(Math.random() * 4)]}`, 3); },
    subjects: () => a.root.visible ? [{ kind: 'dog', name: `${DOG.name} the shop dog`, at: [d.x, a.root.position.y + 0.35, d.z], h: 0.65 }] : [],
    frame(dt, now) {
      const w = walker?.(), y = w ? w.position : bike, away = Math.hypot(d.x - y.x, d.z - y.z), pace = w ? 0 : Math.hypot(bike.vx, bike.vz);
      a.root.visible = away < 130;
      if (!a.root.visible) { if (d.state !== 'home') goHome(); return; }
      d.t += dt; d.wag = Math.max(0, d.wag - dt * 0.15);
      let sit = 0, lie = 0, left = 0;
      if (d.state === 'home') {
        left = go(home.x, home.z, 2, 0.15, dt);
        if (left < 0.4) { lie = 1; d.yaw += wrap(home.yaw + 0.5 - d.yaw) * Math.min(1, dt * 2); }
        if (away < 7 && pace < 0.6) { d.state = 'greet'; d.t = 0; }
      } else if (d.state === 'greet') {
        left = go(y.x, y.z, 3.5, 1.15, dt);
        if (left < 1.5) {
          sit = 1; d.yaw += wrap(Math.atan2(y.x - d.x, y.z - d.z) - d.yaw) * Math.min(1, dt * 5);
          if (!d.hello) {
            d.hello = true; d.wag = 1; sound.woof?.(...heard());
            const key = restock(state);
            if (state.dogMet !== key) { state.dogMet = key; earn(1, `${DOG.name}, the shop dog, says hello.`); }
          }
        }
        if (Math.hypot(home.x - y.x, home.z - y.z) > 11) {   // off you go, and if it said hello it's coming
          d.state = d.hello ? 'follow' : 'home';
          if (d.hello) { Object.assign(d, { t: 0, ran: 0 }); trail = [[y.x, y.z]]; say(`${DOG.name} is coming along for a bit.`); sound.woof?.(...heard()); }
        }
      } else if (d.state === 'follow') {
        const last = trail.at(-1);
        if (!last || Math.hypot(last[0] - y.x, last[1] - y.z) > 1.5) trail.push([y.x, y.z]);
        if (trail.length > 100) trail.shift();
        while (trail.length > 1 && Math.hypot(trail[0][0] - d.x, trail[0][1] - d.z) < 1.2) trail.shift();
        const still = pace < 0.5 && (!w || trail.length < 3), [tx, tz] = still && away < 6 ? [y.x, y.z] : trail[0], x0 = d.x, z0 = d.z;
        // Along your line, not across it: it runs as fast as you ride up to a dog's flat out, a little quicker to catch up.
        const v = Math.min(DOG.top + (away > 22 ? 2.5 : 0), away > 5 ? Math.max(2.2, pace * 1.12 + (away - 5) * 0.35) : Math.max(w ? 1.4 : 0, pace));
        if (still && away < 6) left = go(tx, tz, 2.5, 1.2, dt);
        else if (away > 3) { left = go(tx, tz, v, 0, dt); d.v = Math.max(d.v, Math.min(v, d.v + dt * 6)); }
        else d.v *= 1 - Math.min(1, dt * 4);
        d.ran += Math.hypot(d.x - x0, d.z - z0);
        if (d.v < 0.4 && still) { sit = d.far > 25 ? 0 : 1; lie = d.far > 25 ? 1 : 0; d.far += dt; } else d.far = 0;   // sat with you; stop long enough and it lies down
        if (away > 100 || d.ran > DOG.comes || d.t > DOG.time) {
          d.state = 'leave'; d.t = 0; sound.woof?.(...heard());
          say(away > 100 ? `${DOG.name} lets you go and trots home.` : `${DOG.name} has come far enough and heads back to the shop.`);
        }
      } else if (d.state === 'leave') {               // away back the way you came, home once it is out of sight
        go(d.x + Math.sin(d.out ??= Math.atan2(home.x - d.x, home.z - d.z)) * 20, d.z + Math.cos(d.out) * 20, 5, 0, dt);
        if (away > 45 || d.t > 14) { d.out = null; goHome(); }
      }
      const moving = d.v > 0.3;
      if (moving) d.phase += dt * d.v / (d.v > 4 ? 1.5 : 0.75) * Math.PI * 2;
      if (d.v > 2 && (d.pant -= dt * d.v / 4) <= 0) { d.pant = 0.55; sound.tags?.(...heard()); }
      d.sit = lerp(d.sit, sit && !moving ? 1 : 0, Math.min(1, dt * 4)); d.lie = lerp(d.lie, lie && !moving ? 1 : 0, Math.min(1, dt * 3));
      const run = d.v > 4, glad = d.wag + (d.state === 'greet' ? 0.6 : 0.15);
      pose(a, { sit: d.sit * (1 - d.lie), lie: d.lie, swing: moving ? (run ? 0.8 : 0.5) : 0, phase: d.phase, bound: run ? 1 : 0, pitch: run ? Math.sin(d.phase) * 0.1 : 0,
        headYaw: away < 12 && !moving ? Math.max(-1, Math.min(1, wrap(Math.atan2(y.x - d.x, y.z - d.z) - d.yaw))) : 0, headDown: d.lie * (away > 12 ? 0.35 : 0) - (sit ? 0.25 : 0), tail: moving ? 0.5 : 0.2 - d.lie * 0.7 });
      a.tail.rotation.z = Math.sin(now / 55) * 0.6 * Math.min(1, glad);
      const ground = world.height(d.x, d.z), water = world.surfaceAt(d.x, d.z) === 'water' ? (pieceAt(d.x, d.z)?.y ?? ground) - 0.36 : -Infinity;   // it swims
      a.root.position.set(d.x, Math.max(ground, water) + (run ? Math.abs(Math.sin(d.phase / 2)) * 0.05 : 0), d.z); a.root.rotation.y = d.yaw;
    },
  };
}
