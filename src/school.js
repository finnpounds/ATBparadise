// The skill tree in the world (Finn, 2026-12-24): the tree in your yard, and the lessons its apples are for. You pick one, its teacher heads
// for the place it's done and waits there; ride up and they say what it is, show you once (their own ride, watched from the best spot, or a
// few words where there is nothing to show), and hand it over with the buttons on a card. Then you do it for real, on your own bike in the same
// world, and they tell you the one thing worth keeping. It waits for as long as you like, and nothing about it is ever in the way: no
// clock, no fail, walk off whenever. A branch all red, and its teacher comes by one evening to hang something on it; all eight, and they
// all come. skills.js has the rules, treespot.js the places, schoolrides.js the riding, skilltree.js the tree.
import * as THREE from 'three';
import { thingName } from './treethings.js';
import { buildBike, poseBike, disposeBike, fuse } from './bikeMesh.js';
import { still } from './partMesh.js';
import { person, keeper, live, act, doing } from './peopleMesh.js';
import { PRESETS } from './catalogue.js';
import { someone } from './apparel.js';
import { profile, having, sip } from './sesh.js';
import { TRIES, createPlayer } from './filming.js';
import { HAND, kenModel, kenPose, kenEvent, poseKen, hangString } from './kenMesh.js';
import { COURSES } from './venues.js';
import { launch, step as flies, basket, BASKET } from './throws.js';
import { DISCS } from './gear.js';
import * as US from './units.js';
import { MAP_ID, MAPS } from './maps.js';
import { createRide } from './schoolrides.js';
import { TREE, placeFor, has } from './treespot.js';
import { treeMesh, dressFor, dispose, giftAt } from './skilltree.js';
import * as skills from './skills.js';
import * as world from './world.js';
import { tallView } from './upright.js';

const { BOUGHS, TEACHER, GROUP } = skills;
const ground = (x, z) => world.height(x, z), smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const RIDES = ['ride', 'pump', 'hop', 'stall', 'skid', 'berm', 'track', 'wheelie', 'manual', '180', 'whip', 'nose', 'flip'];
const SEE = 160, TALK = 6.5;                                  // metres: how near you are when a teacher is there at all, and to talk to them
// Lessons that can be done anywhere once told: no star to ride to.
const ANYWHERE = new Set(['air', 'oil', 'flat', 'pack', 'pitch', 'fire', 'cook', 'coffee', 'night', 'name', 'photo', 'plant', 'wild', 'para']);
const MOSH = ['Moshikame', 'sara', 't n|t F|t n|t F|t n|t F', 0], BIRD = ['Bird', 'ken', 't n|s n', 0];

// What each says as they hang their thing on the tree, and what they say round the fire.
const GIFT = {
  kai: ['A chainring', 'It’s off my first race bike. It’s worn out. So was I. I want it to live here.'],
  dana: ['A brake rotor', 'Bent it myself, straightened it myself, bent it again. Now it’s a decoration, and I’m calling it done.'],
  bea: ['A kendama', 'This is my second best one. You don’t get the best one. But I thought about it for a while.'],
  remy: ['A number plate', 'Number 12. I came twelfth. There were twelve of us. Best day of my life.'],
  ola: ['A lantern', 'So you can find your own house. I leave one out at home too, and I am not there, so that’s nice for somebody.'],
  sam: ['A tin can', 'First one I ever hit. I was aiming at the one next to it.'],
  june: ['A cup', 'It’s got a chip in it. All my good ones do.'],
  dez: ['A little boat', 'Whittled it. It floats. I tested it in the sink for a whole evening.'],
};
const ROUND = [['june', 'Look at it. You can’t see the wires at all.'], ['kai', 'Sixty-four. I counted on the ride over. I got sixty-three, so I counted again.'], ['dana', 'You came in asking what a derailleur was. I’m not going to say anything. I’m just going to stand here.'],
  ['remy', 'So what’s next? Kidding. Nothing’s next. That’s the good part.'], ['ola', 'This is kos. This is exactly what I mean when I say it.'], ['sam', 'I brought chips. I ate the chips.'], ['bea', 'Somebody’s going to ask you to teach them now. You know that, right?'],
  ['dez', 'Anyone going to eat those apples? No? Nobody? I’m going to eat one of those apples.']];

export function createSchool({ bench = () => null, state, scene, riders, here, sound, speak, lesson, toast, save, day, night, look, talks, pad, touch, menu, quiz, retune, watching, compass, story = null, things = false }) {
  // What to do next in a lesson done in the parts screen: where the bike can be worked on, the way through the screen once you are there, and for the tires
  // the ride, counted down. Explore has the parts screen wherever you are, so there only what wants a stand has a place.
  const place2 = a => a && !(a.id === 'air' && a.set) && (things || a.at) ? bench(a.at) : null;
  const benchTitle = a => {
    if (!a) return null;
    if (a.id === 'air' && a.set) return a.goal;
    if (a.id === 'bare' && !a.pile && !a.begun && !a.building) return 'Find or buy a spare frame to build up';
    const b = place2(a), way = a.way || (b.home ? 'Garage, Workbench, True the wheels' : 'Shop, True the wheels');
    return b && !b.here ? `${a.what} at ${b.name}` : `${a.id === 'apart' && a.n ? `${a.what}. ` : ''}Open ${pad() ? 'Parts (Create)' : touch() ? 'Parts' : 'the parts (I)'}: ${way}`;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), T = () => skills.tree(state), L = () => skills.learning(state);
  const cam = tallView(new THREE.PerspectiveCamera(50, 1, 0.1, 6000)), gaze = V(0, 0, 0), at = V(0, 0, 0), low = V(0, 0, 0), m4 = new THREE.Matrix4(), UP = V(0, 1, 0), toQ = new THREE.Quaternion(), stand = V(0, 0, 0);
  const cast = new Map();                                     // who is here: id -> { id, r, me, parked, x, z, face, ... }
  let yard = null, yardKey = '', yardAt = 0, blend = 0, eyeOn = false, fovTo = 50, show = null, seen = null, fire = null, round = null, hung = null, lately = 0, built = false, step = 0, wide = false;

  // story: Story mode's people in the teachers' places, and only those you have helped (year/teachers.js): a branch nobody teaches yet is bare.
  // ---- The tree in the yard ----
  const day0 = () => state.day?.k ?? 0;
  const apples = () => skills.BOUGHS.map(b => b.skills.map(q => skills.eaten(state, q.id) || story?.why(q) ? -1 : skills.looks(state, q)));
  const drawn = () => treeMesh({ things: things && skills.BOUGHS.map(b => b.skills.map(q => q.id)), got: apples(), strung: story?.strung?.(state) ?? null, hung: T().gifts ?? [], ...dressFor(look(TREE?.x ?? 0, TREE?.z ?? 0)) });
  const keyNow = () => JSON.stringify([apples(), story?.strung?.(state).map(o => !!o), T().gifts ?? [], Object.values(dressFor(look(TREE.x, TREE.z))).map(v => typeof v === 'number' ? Math.round(v * 12) : v), day0()]);
  function yardTree(dt, far) {
    if (far > 200) { if (yard) { dispose(yard); yard = null; } return; }
    if (far > SEE || (yard && (yardAt += dt) < 0.5)) return;
    yardAt = 0;
    const key = keyNow();
    if (yard && key === yardKey) return;
    if (yard) dispose(yard);
    yard = drawn(); yardKey = key;
    yard.position.set(TREE.x, TREE.y, TREE.z); yard.rotation.y = TREE.face;
    scene.add(yard); yard.updateMatrixWorld(true);
  }

  // ---- The teachers ----
  // One of the seven, borrowed from the trails (main.js leaves drawing them to here while r.school is set), or Dana, who walked over.
  // With their bike: at `bike`, or leant near by; without it (null) when there are eight of them.
  const lean = p => { for (let k = 0; k < 12; k++) { const a = p.face + Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5, x = p.x + Math.sin(a) * 1.9, z = p.z + Math.cos(a) * 1.9; if (!world.blocked(x, z, 0, ground(x, z), 0.7) && Math.abs(ground(x, z) - ground(p.x, p.z)) < 0.7) return { x, z, heading: a + Math.PI / 2 }; } return null; };
  function bring(id, spot, bike = lean(spot)) {
    const have = cast.get(id), as = story?.actor(id);
    if (have) return have;
    if (as && !as.build) bike = null;
    if (built) return null;                                   // one body a frame
    const i = riders.riders.findIndex(r => r.id === id), r = riders.riders[i] ?? null;
    if (r && (r.group || r.race || r.at?.joined || r.goal === 'race')) return null;   // busy with you, or racing: they come when it's done
    built = true;
    const me = as ? person(as.who) : r ? person(someone(i + 1)) : keeper(0x3f6b4f, false), c = { id, i, r: as ? { as } : r, me, x: spot.x, z: spot.z, face: spot.face ?? 0, parked: null, ride: null, off: null, name: TEACHER[id] };
    scene.add(me); cast.set(id, c);
    if (as && bike) { c.bike = { ...bike }; c.parkSoon = true; }
    if (r) {
      const b = bike ?? { x: spot.x, z: spot.z, heading: spot.face ?? 0 };
      r.broken = null; riders.gather(r, b.x, b.z, b.heading, [spot.x, spot.z]);
      r.school = bike ? 'bike' : 'foot';
      if (bike) { c.bike = { ...bike }; c.parkSoon = true; }
    }
    return c;
  }
  const bikeOf = (c, rider) => { const as = c.r.as, g = (rider ? fuse : still)(buildBike(as?.build ?? PRESETS[c.r.rig], { rider, who: as?.who ?? someone(c.i + 1), lite: true }), true); if (as) g.scale.setScalar(as.k); return g; };
  function park(c) {
    const b = c.bike;
    if (!c.parked) { c.parked = bikeOf(c, false); c.parked.matrixAutoUpdate = true; c.parked.rotation.order = 'YXZ'; scene.add(c.parked); }
    const f = 0.53, s = Math.sin(b.heading), k = Math.cos(b.heading);
    c.parked.position.set(b.x, ground(b.x, b.z), b.z);
    c.parked.rotation.set(-Math.atan2(ground(b.x + s * f, b.z + k * f) - ground(b.x - s * f, b.z - k * f), 2 * f), b.heading, 0.09);
    c.r.at && Object.assign(c.r.at, { bike: [b.x, b.z], heading: b.heading });
  }
  const beside = b => ({ x: b.x + Math.cos(b.heading) * 0.85, z: b.z - Math.sin(b.heading) * 0.85 });
  function release(id) {
    const c = cast.get(id);
    if (!c) return;
    cast.delete(id);
    scene.remove(c.me); c.me.traverse(o => o.geometry?.dispose());
    for (const g of [c.parked, c.ride]) if (g) { scene.remove(g); disposeBike(g); }
    if (c.r && !c.r.as) { c.r.school = null; riders.leave(c.r); }
    if (show?.c === c) { show = null; eyeOn = false; }
    if (seen === c) seen = null;
  }

  // ---- The lesson you are on ----
  skills.letGo(state);
  let where = null, whereFor = '';
  // Where it is taught, worked out from where you were when you took it, so it doesn't move about as you ride to it.
  function place() {
    const on = T().on;
    if (!on) return null;
    const q = skills.SKILL[on.id];
    if (on.from?.[0] !== MAP_ID) return null;                  // taken on another island: they wait there, and nobody comes after you
    const key = `${on.id}|${on.from}`;
    if (key !== whereFor) {
      whereFor = key; where = null;
      const p = has(q, state) ? placeFor(q, on.from[1], on.from[2], state) : null;
      if (p) {
        where = { ...p };
        if (RIDES.includes(q.show) && (p.run || p.line)) {      // they wait by the bike, where the line starts; `eye` is where it is best watched from
          const R = createRide(q.show, p, ground), b = { x: R.start[0], z: R.start[1], heading: R.start[2] };
          Object.assign(where, beside(b), { bike: b, eye: p.line ? overlook(p) : [p.x, p.z], face: b.heading + Math.PI / 2 });
        }
      }
    }
    return where;
  }
  // By a bend: the clear spot nearest its middle that the ride itself doesn't go through.
  function overlook(p) {
    const L = p.line, n = (L.length >> 2) * 2, mx = L[n], mz = L[n + 1];
    let best = [p.x, p.z], c = 1e9;
    for (let r = 4; r <= 13; r += 1.5) for (let k = 0; k < 16; k++) {
      const x = mx + Math.sin(k * 0.3927) * r, z = mz + Math.cos(k * 0.3927) * r;
      let d = 1e9; for (let i = 0; i < L.length; i += 2) d = Math.min(d, Math.hypot(L[i] - x, L[i + 1] - z));
      const up = ground(x, z) - ground(mx, mz), cost = r + (d < 4 ? 40 * (4 - d) : 0) + (up < -0.5 ? 12 : 0) + (world.blocked(x, z, 0, ground(x, z), 0.8) ? 100 : 0);
      if (cost < c) { c = cost; best = [x, z]; }
    }
    return best;
  }
  const label = q => `${q.task[1]}${q.task[0] > 1 && T().on?.got ? ` (${T().on.got} of ${q.task[0]})` : ''}`;
  const said = (q, words, head = '') => speak(TEACHER[q.bough.who], head, `“${words}”`, 11);

  // A throw as the lesson has it: a real one, flown by the rules yours fly by (throws.js), down the first fairway or into the chains.
  function demo(q, c, a) {
    const h = COURSES[0]?.holes[0], putt = q.id === 'putt' && h, hand = q.id === 'fore' ? -1 : 1, y = ground(c.x, c.z) + 1.25;
    const go = (yaw, power, pitch, bank = 0) => launch('disc', c.x + Math.sin(yaw) * 0.5, y, c.z + Math.cos(yaw) * 0.5, yaw, pitch, power, DISCS.buzzz, { bank, hand });
    const run = (d, each) => { for (let i = 0; i < 3000 && !d.done; i++) { const was = [d.x, d.y, d.z]; flies(d, 1 / 120, world); if (each?.(d, was)) return true; } return false; };
    if (putt) {
      const far = Math.hypot(h.basket[0] - c.x, h.basket[1] - c.z), by = ground(...h.basket), pitch = Math.atan2(by + 1.05 - y, far) + 0.1, into = (d, was) => basket(d, was, h.basket[0], by, h.basket[1]) === 'chains';
      for (let p = 0.12; p < 0.9; p += 0.02) if (run(go(a, p, pitch), into)) return { d: go(a, p + 0.01, pitch), into, at: [h.basket[0], by + BASKET.tray + 0.05, h.basket[1]] };
    }
    for (const s of [0, 0.12, -0.12, 0.25, -0.25, 0.4, -0.4]) { const d = go(a + s, 1, 0.16); run(d); if (!d.hitTree) return { d: go(a + s, 1, 0.16) }; }
    return { d: go(a, 1, 0.3) };
  }
  function begin(c, q) {                                       // "talk to Kai": what it is, then watch
    const p = place(), y = here();
    said(q, q.ask); skills.watch(state); save();
    show = { c, q, p, k: 'ask', t: 0, from: [y.x, y.z], over: false };
    act(c.me, c.hailed ? 'nod' : 'wave', [y.x, 0, y.z]); c.hailed = true;
  }
  function handOver() {
    if (!show || show.over) return;
    show.over = true; eyeOn = false;
    const q = show.q;
    if (L()?.id !== q.id) return;
    if (L().step !== 'try') { skills.handOver(state); retune(); }
    lesson({ chapter: 'How to', goal: q.task[1], text: skills.howTo(q, pad(), touch(), state) });
    save();
    if (q.quiz) quiz();
  }
  // What they are doing, a frame of it. Leaves in c.want what live() is to be told.
  function perform(dt) {
    const s = show, { c, q, p } = s, W = c.want, me = here();
    s.t += dt;
    if (!s.over && eyeOn && Math.hypot(me.x - s.from[0], me.z - s.from[1]) > 3.5) handOver();         // you've moved on: so has the lesson
    if (s.k === 'ask') {
      if (s.t < 2.6 || (s.t < 9 && talks(c.name) && !(c.bike && RIDES.includes(q.show)))) return;
      s.t = 0;
      s.k = c.bike && RIDES.includes(q.show) ? 'on' : q.show.startsWith('ken:') ? 'ken' : 'do';
      if (s.k === 'on') { if (!c.ride) { c.ride = bikeOf(c, true); c.ride.matrixAutoUpdate = true; c.ride.visible = false; scene.add(c.ride); } s.R = createRide(q.show, p, ground); eyeOn = true; }
      if (s.k === 'ken') {
        const name = q.show.slice(4);
        s.P = createPlayer({ wait: true, seed: 7 }); s.P.trick = name === 'Moshikame' ? MOSH : name === 'Bird' ? BIRD : TRIES.find(t => t[0] === name) ?? TRIES[0];
        s.P.misses = 0; s.P.n = 0; s.P.resting = 0.5; s.S = kenPose(); s.M = kenModel(0x3f7fae); scene.add(s.M.g); s.face = Math.atan2(me.x - c.x, me.z - c.z) + 0.65;                   // to you, near enough, with you out of the picture
        s.eye = [c.x + Math.sin(s.face) * 2.7, c.z + Math.cos(s.face) * 2.7]; eyeOn = true;
      }
      return;
    }
    if (s.k === 'on') {                                          // a leg over
      W.off = { x: c.bike.x, z: c.bike.z, heading: c.bike.heading, t: Math.max(0, 1 - s.t / 0.8) }; W.look = null; W.face = c.bike.heading;
      gaze.set(c.bike.x, ground(c.bike.x, c.bike.z) + 1, c.bike.z);
      if (s.t > 0.85) { s.k = 'ride'; c.me.visible = false; if (c.parked) c.parked.visible = false; c.ride.visible = true; }
    } else if (s.k === 'ride') {
      const o = s.R.step(Math.min(dt, 0.05)), b = o.pose;
      poseBike(c.ride, b, o.pedalling, dt);
      gaze.set(b.x, b.y + 0.95, b.z);
      Object.assign(c.r, { x: b.x, z: b.z, y: b.y, heading: b.heading });
      if (b.skid && b.grounded) watching?.skid?.(b);
      if (!o.out && !s.over) handOver();                          // round at the end: that was it, and it's yours while they roll back
      if (o.done) {
        c.bike = { x: b.x, z: b.z, heading: b.heading }; park(c);
        Object.assign(c, beside(c.bike)); s.k = 'off'; s.t = 0;
        c.ride.visible = false; c.parked.visible = true; c.me.visible = true; c.me.userData.life.placed = false;
      }
    } else if (s.k === 'off') {
      W.off = { x: c.bike.x, z: c.bike.z, heading: c.bike.heading, t: Math.min(1, s.t / 0.8) };
      if (s.t > 0.85) { W.off = null; handOver(); show = null; }
    } else if (s.k === 'ken') {
      const k = c.me.userData.life.k, feet = stand.set(c.x, ground(c.x, c.z), c.z);
      for (const e of s.P.step(dt)) { kenEvent(e, s.P.k, s.S); watching?.ken?.(e, s.P.k); }
      const K = poseKen(s.P.k, s.S, feet, s.face, dt, { hand: HAND.map(v => v * k), x: s.P.x }), M = s.M;
      M.ken.position.copy(K.kenAt); M.ken.quaternion.copy(K.kenQ); M.tama.position.copy(K.tamaAt); M.tama.quaternion.copy(K.tamaQ);
      hangString(M.string, M.rope, K.tie, K.tamaAt, dt, s.S, K);
      const x = K.fist.x - c.x, z = K.fist.z - c.z, C = Math.cos(s.face), N = Math.sin(s.face);
      W.hands = [[(x * C - z * N) / k, (K.fist.y - feet.y) / k, (x * N + z * C) / k], null];
      W.face = s.face; W.look = K.tamaAt.toArray();
      gaze.set(c.x, feet.y + 1.4, c.z);
      if ((s.P.landed && (s.held = (s.held ?? 0) + dt) > 1.5) || s.t > 16) { handOver(); s.M.g.removeFromParent(); s.M.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); show = null; }
    } else {                                                      // nothing to film: a gesture where one says something, and over to you
      const u = s.t, look = p.spot ?? [me.x, me.z], to = Math.atan2(look[0] - c.x, look[1] - c.z);
      let long = 0.6;
      if (q.show === 'point') { long = 2.6; W.face = to; W.look = [look[0], ground(...look) + 1, look[1]]; const e = smooth(Math.min(u / 0.5, (long - u) / 0.5)); if (e > 0.02) W.hands = [null, [0.24 + 0.05 * e, 0.8 + 0.6 * e, 0.12 + 0.42 * e]]; }
      if (q.show === 'squat') { long = 3; W.squat = u < 2.4 ? 0.8 : 0; W.look = [look[0], ground(...look) + 0.2, look[1]]; }
      if (q.show === 'throw') {
        const h = COURSES[0]?.holes[0], a = h ? Math.atan2(h.basket[0] - c.x, h.basket[1] - c.z) : to, back = smooth(u / 0.9), out = smooth((u - 1.1) / 0.28), side = q.id === 'fore' ? -1 : 1;
        s.fly ??= demo(q, c, a); long = s.fly.end != null ? s.fly.end + 0.9 : 9;
        W.face = a; W.look = [c.x + Math.sin(a) * 20, c.me.position.y + 1.5, c.z + Math.cos(a) * 20];
        if (u < 2.2) W.hands = [[side * (0.42 * back - 0.75 * out), 1.12, 0.1 + 0.16 * back + 0.3 * out], null];
        s.disc ??= scene.add(new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.016, 14), new THREE.MeshLambertMaterial({ color: 0xe8742a }))) && scene.children.at(-1);
        const D = s.disc, F = s.fly, d = F.d, hand = V(side * (0.42 * back - 0.75 * out), 1.12, 0.22 + 0.16 * back + 0.3 * out).applyMatrix4(c.me.matrixWorld);
        if (u < 1.3) D.position.copy(hand);
        else if (F.end == null) {
          for (F.owed = (F.owed ?? 0) + dt; F.owed >= 1 / 120 && F.end == null; F.owed -= 1 / 120) {
            const was = [d.x, d.y, d.z]; flies(d, 1 / 120, world);
            if (F.into?.(d, was)) { F.end = u; sound.chains(); } else if (d.done) F.end = u;
          }
          if (F.end != null && F.at && Math.hypot(d.x - F.at[0], d.z - F.at[2]) < 0.6) D.position.set(...F.at); else D.position.set(d.x, d.y + 0.02, d.z);
          D.rotation.set(0, 0, d.slide ? 0 : -d.bank * d.hand); W.look = [d.x, d.y, d.z];
        }
      }
      if (q.show === 'shoot') { long = 4.4; const n = u % 2.2; W.face = p.face; W.look = [c.x + Math.sin(p.face) * 15, ground(c.x, c.z) + 1.2, c.z + Math.cos(p.face) * 15]; W.aim = n < 1.5 ? smooth(n / 1.2) : 0; }
      if (u > long) { handOver(); if (s.disc) { scene.remove(s.disc); s.disc.geometry.dispose(); s.disc.material.dispose(); } show = null; }
    }
  }
  function stepLesson(dt) {
    const l = L(), p = l && place(), y = here();
    for (const c of [...cast.values()]) if (c.for === 'lesson' && (!l || c.id !== l.skill.bough.who || c.q !== l.id) && (c !== seen || c.id === l?.skill.bough.who) && show?.c !== c) {
      if (p && c.id === l.skill.bough.who && Math.hypot(c.x - p.x, c.z - p.z) < 1) { c.q = l.id; c.hailed = false; }   // the next one is taught right where they stand
      else if (c.r || Math.hypot(c.x - y.x, c.z - y.z) > 35) release(c.id);                              // Dana has no bike to ride off on: they stay till you’ve gone
      else if (l && c.id === l.skill.bough.who) c.q = l.id;
    }
    if (!l || !p) return;
    const id = l.skill.bough.who, c = cast.get(id), d = Math.hypot(p.x - y.x, p.z - y.z);
    if (!c && d < SEE) { const n = bring(id, p, p.bike ?? undefined); if (n) { n.for = 'lesson'; n.q = l.id; } }
    else if (c?.for === 'lesson' && c.q === l.id && d > SEE + 30 && show?.c !== c) release(id);
    if (c && c.for === 'lesson' && d < 26 && !c.hailed && !show) { c.hailed = true; act(c.me, 'wave', [y.x, 0, y.z]); }
  }

  // ---- Evenings: something for the tree, and everybody round it ----
  const due = () => TREE && !story ? (T().hung ?? []).map(id => BOUGHS.findIndex(b => b.id === id)).filter(k => k >= 0 && !(T().gifts ?? []).includes(k)) : [];
  const evening = () => { const h = state.clock ?? 12; return !state.settings.daynight || h >= 17 || h < 2; };
  const party = () => TREE && !story && !due().length && T().all && !T().partied;
  function stepEvening(dt, far) {
    const ks = due(), y = here();
    if (hung || round) {
      if (hung) {
        const s = hung, c = s.c;
        s.t += dt;
        const W = c.want, near = Math.hypot(c.x - y.x, c.z - y.z);
        if (s.k === 'wait') { if (near < 9) { s.k = 'say'; s.t = 0; speak(c.name, '', `“${GIFT[c.id][1]}”`, 11); act(c.me, 'wave', [y.x, 0, y.z]); } }
        else if (s.k === 'say' && s.t > 3.2 && (s.t > 13 || !talks(c.name))) { s.k = 'hang'; s.t = 0; }
        else if (s.k === 'hang') {
          const g = giftAt(s.b), e = smooth(Math.min(s.t / 0.8, (2.6 - s.t) / 0.6));
          W.face = TREE.face + Math.PI; W.look = at.set(...g).applyMatrix4(yard?.matrixWorld ?? m4).toArray();
          W.hands = [[-0.12, 0.8 + (g[1] - 0.85) * e, 0.15 + 0.38 * e], [0.12, 0.8 + (g[1] - 0.85) * e, 0.15 + 0.38 * e]];
          if (s.t > 1.5 && !s.done) { s.done = true; (T().gifts ??= []).push(s.b); yardAt = 9; sound.pickup(); toast(`${GIFT[c.id][0]}, for the ${BOUGHS[s.b].name.toLowerCase()} branch.`, 4); save(); }
          if (s.t > 2.6) { s.k = 'stay'; s.t = 0; }
        }
        if (far > SEE + 20 || (s.k === 'stay' && (near > 45 || s.t > 90))) { hung = null; release(c.id); }
      }
      if (round) {
        const R = round;
        R.t += dt;
        burn(dt);
        if (R.n < BOUGHS.length) { const b = BOUGHS[R.n], a = -2.35 + R.n * (4.7 / 7), [fx, fz] = R.at, x = fx + Math.sin(TREE.face + Math.PI + a) * 2, z = fz + Math.cos(TREE.face + Math.PI + a) * 2;
          const c = bring(b.who, { x, z, face: Math.atan2(fx - x, fz - z) }, null);
          if (c) { c.for = 'round'; c.sesh = c.r ? having(profile(c.r, c.i), { beer: true }) : { hold: 'coffee', id: 'coffee', left: 1 }; R.n++; } else if (!built) R.n++; }
        const near = Math.hypot(R.at[0] - y.x, R.at[1] - y.z);
        if (R.said < ROUND.length && near < 12 && R.t > 4 && (R.wait -= dt) <= 0 && ![...cast.values()].some(c => talks(c.name))) {
          const [id, words] = ROUND[R.said++];
          R.wait = 1.6;
          if (cast.get(id)) { speak(TEACHER[id], '', `“${words}”`, 9); for (const c of cast.values()) if (c.id !== id && Math.random() < 0.4) act(c.me, Math.random() < 0.5 ? 'laugh' : 'nod'); }
          if (R.said === ROUND.length) { T().partied = 1; save(); }
        }
        if (far > SEE + 20 || (T().partied && (near > 60 || R.t > 900))) { for (const c of [...cast.values()]) if (c.for === 'round') release(c.id); unlight(); round = null; }
      }
      return;
    }
    if (far > SEE || !evening() || show) return;
    if (ks.length) {
      const k = ks[0], id = BOUGHS[k].who;
      if (cast.has(id) || L()?.skill.bough.who === id) return;
      const [x, z] = TREE.at(giftAt(k)[0], 0.62), c = bring(id, { x, z, face: TREE.face });
      if (c) { c.for = 'gift'; hung = { c, b: k, k: 'wait', t: 0 }; }
    } else if (party() && !L() && far < 60) {
      round = { t: 0, n: 0, said: 0, wait: 0, at: TREE.at(0, 3.1) }; light(round.at);
    }
  }
  function light([x, z]) {
    const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0x4a3222 }), y = ground(x, z);
    for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.62, 6), wood), a = i * 1.257; l.position.set(Math.sin(a) * 0.13, 0.17, Math.cos(a) * 0.13); l.rotation.set(0.62 * Math.cos(a) * -1, 0, 0.62 * Math.sin(a)); g.add(l); }
    const cones = [[0xff7a1c, 0.2, 0.8], [0xffa531, 0.14, 0.6], [0xffd36b, 0.09, 0.42]].map(([color, r, h]) => { const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.y = 0.12; g.add(f); return f; });
    g.position.set(x, y, z); scene.add(g);
    fire = { g, cones, t: 0, at: [x, y + 0.7, z, 1] };
  }
  function burn(dt) { if (!fire) return; fire.t += dt; fire.cones.forEach((f, i) => { f.scale.set(1, 0.8 + 0.25 * Math.sin(fire.t * (9 + i * 3)) + 0.12 * Math.sin(fire.t * 23 + i), 1); f.rotation.y = fire.t * (i + 1); }); }
  function unlight() { if (!fire) return; scene.remove(fire.g); fire.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); fire = null; }

  // ---- A frame ----
  function frame(dt) {
    built = false; step = dt;
    const y = here(), far = TREE ? Math.hypot(TREE.x - y.x, TREE.z - y.z) : 1e9, now = performance.now();
    if (TREE) yardTree(dt, far);
    if (seen && (lately -= dt) < 0) seen = null;               // they stay a little after a lesson, then ride off
    stepLesson(dt);
    for (const c of cast.values()) {                            // how each of them stands, before what they are doing is laid over it
      const d = Math.hypot(c.x - y.x, c.z - y.z), k = c.for === 'round';
      if (c.sesh) { c.sesh.clock = now / 1000; c.sesh.lift = sip(c.sesh, dt); if (c.sesh.left <= 0) c.sesh = null; }
      const yours = d < 9 && !k, speaking = k && ROUND.map(r => cast.get(r[0])).find(o => o && o !== c && talks(o.name));
      c.want = { x: c.x, y: ground(c.x, c.z), z: c.z, face: yours ? Math.atan2(y.x - c.x, y.z - c.z) : c.face, look: speaking ? [speaking.x, ground(speaking.x, speaking.z) + 1.55, speaking.z] : d < 14 && (yours || Math.sin(now / 2900 + c.i) > 0) ? [y.x, (y.y ?? ground(y.x, y.z)) + 1.5, y.z] : null,
        talk: talks(c.name), sesh: c.sesh ?? null, lift: doing(c.me) ? 0 : c.sesh?.lift ?? 0, off: null };
    }
    if (show) perform(dt);
    stepEvening(dt, far);
    for (const c of cast.values()) {
      if (c.parkSoon && !built) { built = true; c.parkSoon = false; park(c); }
      if (show?.c === c && show.q.show === 'sip') c.sesh ??= { hold: 'coffee', id: 'coffee', left: 1 };
      if (c.r?.at) { c.r.at.walk = [c.x, c.z]; c.r.at.stand = [c.x, c.z]; if (c.me.visible) Object.assign(c.r, { x: c.bike?.x ?? c.x, z: c.bike?.z ?? c.z }); }
      if (c.want && c.me.visible) live(c.me, dt, c.want);
    }
    if (eyeOn !== wide) document.body.classList.toggle('lesson-eye', wide = eyeOn);
    blend = Math.max(0, Math.min(1, blend + (eyeOn ? dt / 0.9 : -dt / 0.7)));
  }
  // While you watch: from the best spot, going there from your own view and coming back to it. Null when the view is your own.
  let had = false;
  function eye(game) {
    if (blend <= 0) { had = false; return null; }
    const s = show, k = smooth(blend);
    if (s && eyeOn) {
      const e = s.eye ?? s.p.eye ?? [s.p.x, s.p.z];
      stand.set(e[0], ground(...e) + (s.k === 'ken' ? 1.32 : 1.65), e[1]);
      if (!had) { at.copy(gaze); had = true; cam.userData.at = stand.clone(); }
      cam.userData.at.copy(stand);
      at.lerp(gaze, 1 - Math.exp(-14 * step));
      const d = Math.max(1.5, stand.distanceTo(at));
      fovTo = s.k === 'ken' ? 45 : Math.max(24, Math.min(62, 2 * Math.atan(2.1 / d) * 180 / Math.PI + 8));
    }
    // A little low, so that whoever is shown is over the words along the bottom, not behind them.
    low.copy(at); low.y -= cam.userData.at.distanceTo(at) * Math.tan(fovTo * Math.PI / 360) * 0.3;
    toQ.setFromRotationMatrix(m4.lookAt(cam.userData.at, low, UP));
    cam.position.lerpVectors(game.position, cam.userData.at, k);
    cam.quaternion.slerpQuaternions(game.quaternion, toQ, k);
    cam.fov = game.fov + (fovTo - game.fov) * k; cam.near = game.near; cam.far = game.far; cam.aspect = game.aspect;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return cam;
  }

  // ---- What the action button has for you, riding or on foot ----
  function offer(x, z, slow = true) {
    if (show && !show.over && eyeOn) return { label: 'skip ahead', name: show.c.name, say: 'skips ahead', go: handOver };
    const l = L(), c = l && cast.get(l.skill.bough.who);
    if (!c || show || c.for !== 'lesson' || c.q !== l.id || !slow || Math.hypot(c.x - x, c.z - z) > TALK) return null;
    if (l.step === 'try' && l.skill.quiz) return { label: `answer ${c.name}’s question`, name: c.name, say: 'answers the question', go: quiz };
    return l.step === 'try' ? { label: `ask ${c.name} to go over it again`, name: c.name, say: 'goes over it again', go: () => begin(c, l.skill), again: true } : { label: `talk to ${c.name}: ${l.skill.name}`, name: c.name, say: `starts the lesson: ${l.skill.name}`, go: () => begin(c, l.skill) };
  }
  // The tree looked at close up: whoever stands before it steps out of the picture.
  function aside(on) { for (const c of cast.values()) if (!on || (TREE && Math.hypot(c.x - TREE.x, c.z - TREE.z) < 7)) { if (c.me.visible !== !on && c !== show?.c) c.me.visible = !on; if (c.parked && c !== show?.c) c.parked.visible = !on; } }
  return {
    aside, frame, eye, offer,
    // A disc of yours has come to rest (activities.js): on one of these lessons, whoever teaches it says the one thing to change.
    threw(r) { const l = L(), words = l?.step === 'try' ? skills.threwSay(l.id, r, US.feet) : null; if (words) speak(TEACHER[l.skill.bough.who], '', `“${words}”`, 5); },
    tree: () => yard, plant() { if (TREE) { yardAt = 9; yardTree(1, 0); } },      // plant: drawn now, for a scene that stands by it
    fresh: drawn, fire: () => fire?.at ?? null, watching: () => eyeOn, holding: () => !!show && !show.over,
    yardHere: (x, z, near = 6) => !!TREE && (!story || story.on()) && (() => { const s = Math.sin(TREE.face), c = Math.cos(TREE.face), a = x - TREE.x, b = z - TREE.z, v = a * s + b * c, u = a * c - b * s; return Math.abs(u) < 3.2 && v > 0 && v < near; })(),
    why: q => story?.why(q) || skills.cant(state, q, has(q, state)),
    story, shows: () => !story || story.on(), here: name => [...cast.values()].some(c => c.name === name), away() { for (const id of [...cast.keys()]) release(id); },
    where(q) { const h = here(), p = placeFor(q, h.x, h.z, state); return p ? { d: Math.hypot(p.x - h.x, p.z - h.z), dir: compass(p.x - h.x, p.z - h.z) } : null; },
    learn(q) {
      const p = here();
      skills.begin(state, q.id); T().on.from = [MAP_ID, Math.round(p.x), Math.round(p.z)]; whereFor = ''; show = null; eyeOn = false;
      place(); save();
    },
    drop() { skills.drop(state); show = null; eyeOn = false; save(); },
    eat(q) { if (skills.eat(state, q.id)) { yardAt = 9; yardTree(1, 0); sound.pickup(); toast(`You pick it and eat it: ${q.name.toLowerCase()}. ${q.bough.who === 'dana' ? 'Tastes faintly of chain oil.' : 'Crisp.'}`, 3); save(); return true; } return false; },
    missions() {
      const out = [], l = L();
      if (l) {
        const q = l.skill, who = TEACHER[q.bough.who], p = place(), doing = l.step === 'try', todo = doing ? skills.benchNow(state) : null, isle = l.from?.[0];
        out.push({ id: `skill:${q.id}`, group: GROUP, title: doing ? benchTitle(todo) ?? label(q) : `Meet ${who}: ${q.name}`, note: !p && !doing ? isle && isle !== MAP_ID ? `${who} is waiting for you on ${MAPS[isle].name}` : `Not on ${MAPS[MAP_ID].name}: take it again on another island` : doing ? `${who} is teaching you · ${q.name}` : `${who} is waiting there, for as long as it takes`,
          at: todo ? place2(todo) : !p || (doing && ANYWHERE.has(q.id)) ? null : doing ? { x: p.spot[0], z: p.spot[1] } : { x: p.x, z: p.z } });
      }
      const ks = due();
      if (ks.length) out.push({ id: 'skill:gift', group: GROUP, title: `${TEACHER[BOUGHS[ks[0]].who]} has something for your tree`, note: 'At home, any evening', at: { x: TREE.front[0], z: TREE.front[1] } });
      else if (party()) out.push({ id: 'skill:round', group: GROUP, title: 'Everybody’s coming to see the tree', note: 'At home, any evening', at: { x: TREE.front[0], z: TREE.front[1] } });
      return out;
    },
    // What skills.js tick had to say.
    events(list) {
      for (const e of list) {
        const q = e.skill, c = q && cast.get(q.bough.who), who = q && TEACHER[q.bough.who];
        if (e.kind === 'green') toast(things ? `On your tree: ${thingName(q.id)}, for “${q.name}”.` : `On your tree: ${q.name}, a small green apple.`, 3.5);
        if (e.kind === 'red') { toast(things ? `On your tree: ${thingName(q.id)}, painted now. You’ve got ${q.name.toLowerCase()} down.` : `On your tree: ${q.name} has gone red. You’ve got that down.`, 4.5); sound.pickup(); }
        if (e.kind === 'step') { toast(`${q.name}: ${e.got} of ${e.of}`, 2.5); if (c) act(c.me, 'nod'); if (q.quiz) quiz(); }
        if (e.kind === 'learnt') {
          const y = here(), near = c && Math.hypot(c.x - y.x, c.z - y.z) < 60;
          if (c) { act(c.me, 'cheer'); seen = c; lately = 25; }
          e.pay ? sound.caps() : sound.coin(); toast(`${q.name}: learnt.${e.pay ? ` +${e.pay} caps` : ''}`, 4);
          said(q, q.keep, near ? '' : '📱 A text');
        }
        if (e.kind === 'bough') toast(`Every ${things ? 'thing' : 'apple'} on the ${e.bough.name.toLowerCase()} branch is ${things ? 'painted' : 'red'}. +${e.pay} caps. ${TEACHER[e.bough.who]} says they’ll come by one evening.`, 7);
        if (e.kind === 'all') toast(`The whole tree. All 64. +${e.pay} caps.`, 7);
      }
      if (list.length) save();
    },
  };
}
