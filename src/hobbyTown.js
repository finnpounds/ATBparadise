// High Flange's three hobby towns as they go: what moves in them, who is about, and what there is to do (hobbyTowns.js is where everything is, hobbyTownMesh.js how it looks).
// Finn, 2026-12-27, of the story: "we need to rely more on showing". So everybody here does their one thing where you can see it, and says a few words at most.
//
//   Big Cup    Wim, up in the tall chair, holds up a card out of ten for a line of your kendama or your air on the bike, and never speaks. Lotte hands nobody bread: she throws it.
//   Topmount   Roz spins a wheel by her ear and listens. Ansel walks down the long road, looking at the pavement, and only ever down.
//   Chains     Tilda looks under things for her disc, finds somebody else's, and hangs it on the wall. Gil gives directions in throws. A putt opens the gate.
//
// For a story (window.hobbyTowns): set('cup' | 'top' | 'chains', { whole, going }) is each town's big thing, the ball, the wheel, the basket lift: whole by default, and going. folk(false) puts everybody away
// (a held scene), talk(false) leaves them there with nothing to say or offer, away(name) is somebody a story has of its own. gate(yes) opens or shuts Chains' gate. FOLK has their looks.
import * as THREE from 'three';
import * as world from './world.js';
import { person, live, act } from './peopleMesh.js';
import { basket as hitBasket } from './throws.js';
import { lampSpill, spillOf } from './windowlight.js';
import { drawHobbyTowns } from './hobbyTownMesh.js';
import { HOBBY, KEN, HUT, ROLL, liftAt, throwWords, cardFor } from './hobbyTowns.js';
import { DOORS } from './mainstreet.js';
import { MAP_ID } from './maps.js';
import { DISCS, DYE, dyeDisc } from './gear.js';
import { COUNTERS, WIN, KENS, kenRack, owned, getKen } from './kendamas.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
const kit = (top, bottoms, shoes, more = {}) => ({ top, bottoms, shoes, cleats: 'none', socks: 'crew-white', head: 'none', eyes: 'none', hands: 'none', wrist: 'none', carry: 'none', mouth: 'none', over: 'none', layer: 'on', ...more });
const look = (skin, hair, hairColor, beard, height) => ({ skin, hair, hairColor, beard, height });
export const FOLK = {
  Wim: { name: 'Wim', kit: kit('tee-heather', 'dickies-khaki', 'boston-clogs', { over: 'cardigan', eyes: 'wire-specs' }), look: look(2, 'short', 'grey', 'full', 179) },
  Lotte: { name: 'Lotte', kit: kit('tee-cream', 'jeans-rolled', 'boston-clogs', { head: 'bandana' }), look: look(4, 'curly', 'black', 'none', 165) },
  Roz: { name: 'Roz', kit: kit('tee-rust', 'work-pants', 'vans-old-skool', {}), look: look(5, 'short', 'black', 'none', 170) },
  Ansel: { name: 'Ansel', kit: kit('thermal', 'baggies-navy', 'work-boots', { head: 'mill-cap' }), look: look(1, 'short', 'grey', 'full', 183) },
  Tilda: { name: 'Tilda', kit: kit('tee-forest', 'baggies-orange', 'boots', { head: 'bucket' }), look: look(3, 'ponytail', 'brown', 'none', 168) },
  Gil: { name: 'Gil', kit: kit('tee-sky', 'jorts-knee', 'samba', { carry: 'daypack' }), look: look(6, 'shaggy', 'black', 'stubble', 176) },
};
const WHERE = { cup: ['Wim', 'Lotte'], top: ['Roz', 'Ansel'], chains: ['Tilda', 'Gil'] };
const SAY = {
  caught: ['See? Bread.', 'Clean.', 'Two hands. Good.'], dropped: ['For the birds.', 'Hands, love.', 'It was coming right at you.'],
  roz: ['Hear that?', 'No. Nor me. That’s a good bearing.'], ansel: ['New crack.', 'Smooth to the third bend. Then hold on.', 'I take the chair back up.'], tilda: ['Not mine.', 'Blue. Says TILDA on it. Eleven years.', 'Not mine either.'],
};
const COMPASS = ['south', 'southeast', 'east', 'northeast', 'north', 'northwest', 'west', 'southwest'];

// d: { scene, bike, state, sound, activities, say(name, words), toast, save, mirror, me() (where you are: { x, y, z }), riding() (you are on the bike), way() (the waypoint, or null) }
export function createHobbyTown(d) {
  const { scene, bike, state, sound } = d, bare = (x, z) => world.height(x, z, false), M = drawHobbyTowns(HOBBY, bare), { cup, top, chains } = HOBBY, S = (state.hobby ??= {});
  const on = { cup: { whole: true, going: true }, top: { whole: true, going: true }, chains: { whole: true, going: true } }, far = (x, z, e) => Math.hypot(x - e.x, z - e.z);
  const lent = new Set(); let present = true, talking = true, t = 0, lifted = 0, spin = 0, speed = 0.7, turned = 0, open = S.gate ? 1 : 0, last = {};
  for (const T of Object.values(M)) { scene.add(T.group); T.group.updateMatrixWorld(true); if (d.mirror !== undefined) T.group.traverse(o => o.layers.enable(d.mirror)); }      // (the group as well: water is handed only what in the scene itself is on that layer, looks.js)
  const benches = [...cup.benches.map(b => ({ x: b.x, z: b.z, a: b.a, n: 'a bench in Big Cup' })), ...(chains ? [[584.6, -80.6, 2.3], [592.4, -86.6, -0.9]] : []).map(([x, z, a]) => ({ x, z, a, n: 'a bench under the bridges' }))]; for (const b of benches) d.activities.seat(b);

  // The three houses with something on a peg: a counter each, as on a main street (mainstreet.js). The kendama mode's island has the houses, and nothing to buy.
  if (MAP_ID !== 'earthturn') for (const h of cup.houses) if (COUNTERS[h.k]) {
    const x = h.x + Math.sin(h.a) * (h.r + 1), z = h.z + Math.cos(h.a) * (h.r + 1), { sign, say } = COUNTERS[h.k];
    DOORS.push({ sign, x, z, b: { x: h.x, z: h.z }, shop: { say, stock: s => kenRack(s, h.k) } });
  }

  // ---- The big things ----
  const lain = cup.lain;
  function set(id, want) {
    const was = { ...on[id] }; Object.assign(on[id], want); const q = on[id];
    if (id === 'cup' && q.whole !== was.whole) { const B = M.cup.ball; if (q.whole) { B.position.set(cup.ball.x, cup.ball.y, cup.ball.z); B.rotation.set(0, turned, 0); world.dropSolid(lain.x, lain.z); } else { B.position.set(lain.x, cup.y + KEN.ball * 0.96, lain.z); B.rotation.set(0.5, 0.4, 2.1); world.addSolid(lain.x, lain.z, 0, 1, 2.1, 2.1); } B.updateMatrixWorld(true); }
  }
  // The gate: a leaf each side, and one box across while it is shut.
  const g = chains?.gate, bar = yes => { if (!g) return; world.dropSolid(g.x, g.z); if (!yes) world.addSolid(g.x, g.z, Math.sin(g.a), Math.cos(g.a), 1.05, 0.1, Infinity, g.y + 2.4, g.y); };
  bar(!!S.gate); const gate = yes => { if (!!S.gate === !!yes) return; S.gate = yes ? 1 : 0; bar(yes); if (yes) sound.creak?.(0.7); };

  // ---- Who is about ----
  const folk = {}, card = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.45, 0.012), new THREE.MeshLambertMaterial({ map })); m.visible = false; scene.add(m);
    return { m, show(n) { const x = c.getContext('2d'); x.fillStyle = '#f7f1e0'; x.fillRect(0, 0, 128, 160); x.strokeStyle = '#8c3b2e'; x.lineWidth = 7; x.strokeRect(8, 8, 112, 144); x.fillStyle = '#23211e'; x.font = '700 100px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 64, 86); map.needsUpdate = true; m.visible = true; } }; })();
  const small = (geo, color) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, flatShading: true })); m.castShadow = true; m.visible = false; scene.add(m); return m; };
  const roll = small(new THREE.SphereGeometry(0.09, 7, 5).scale(1.25, 0.75, 1), 0xc98a45), found = small(new THREE.CylinderGeometry(0.15, 0.15, 0.025, 12), 0xd9603f), ear = small(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 10).rotateZ(Math.PI / 2), 0xe58a2f);
  const spot = { Wim: cup.folk.judge, Lotte: cup.folk.baker, ...(top && { Roz: top.folk.bearings, Ansel: top.folk.walker }), ...(chains && { Tilda: chains.folk.looker, Gil: chains.folk.throws }) };
  function meet(name) { const q = spot[name], me = person(FOLK[name]); scene.add(me); return folk[name] = { name, me, want: { x: q.x, y: q.y, z: q.z, face: q.a }, t: 0, n: 0, step: 0, waved: false }; }
  function part(name) { const f = folk[name]; if (!f) return; f.me.removeFromParent(); f.me.geometry?.dispose?.(); delete folk[name]; if (name === 'Wim') card.m.visible = false; if (name === 'Tilda') found.visible = false; if (name === 'Roz') ear.visible = false; if (name === 'Lotte') { roll.visible = false; bread = null; } }
  const tell = (f, words) => { f.talk = 1.2 + words.length * 0.05; d.say(f.name, words); };
  const next = (f, key) => { const L = SAY[key], w = L[f.n % L.length]; f.n++; return w; };
  const nearest = (f, you, r = 7) => { f.want.look = far(f.want.x, f.want.z, you) < r ? [you.x, you.y + 1.5, you.z] : undefined; return !!f.want.look; };

  // Wim: a card for whatever you did where he can see it. He has a book to look at otherwise.
  const judge = { due: null, up: 0, air: 0, line: 0, score: 0 };
  // A nine or a ten for the kendama, once: he holds out the one that is never sold (kendamas.js).
  function prize(n) {
    if (n < WIN || owned(state).includes('glow')) return;
    getKen(state, 'glow'); act(folk.Wim.me, 'offer'); sound.pickup?.(); d.save();
    d.toast(`Wim reaches under his chair and holds one out to you. ${KENS.glow.name}, in the dark.`, 6);
  }
  function watch(dt, f, you) {
    const seen = far(f.want.x, f.want.z, you) < 21, k = window.kendama, playing = d.activities.game?.() === 'kendama' && k;
    if (playing && seen) { if (k.line.length) { judge.line = k.line.length; judge.score = k.score ?? 0; } else if (judge.line) { judge.due = cardFor.ken(judge.line, judge.score); judge.line = 0; prize(judge.due); } } else judge.line = 0;
    if (d.riding() && seen && !bike.grounded) judge.air += dt; else { if (judge.air > 0.45 && bike.grounded && seen) judge.due = cardFor.air(judge.air); judge.air = 0; }
    if (judge.due !== null) { card.show(judge.due); judge.up = 4.5; judge.due = null; sound.tock?.(0.6); }
    judge.up -= dt; const up = judge.up > 0, e = clamp(up ? (4.5 - judge.up) * 5 : 0), a = f.want.face, s = Math.sin(a), c = Math.cos(a);
    Object.assign(f.want, { sit: 1, seat: 0.44, hands: up ? [[-0.13, 1.05 + 0.5 * e, 0.3], [0.13, 1.05 + 0.5 * e, 0.3]] : undefined }); nearest(f, you, 21);
    card.m.visible = up; if (up) { card.m.position.set(f.want.x + s * 0.36, f.want.y + 0.98 + 0.5 * e, f.want.z + c * 0.36); card.m.rotation.set(-0.08, a, 0); }
  }
  // Lotte: a roll through the air, and your hands or the birds.
  let bread = null;
  function throwRoll(f) { const y = d.me(); bread = { t: 0, from: [f.want.x + Math.sin(f.want.face) * 0.4, f.want.y + 1.35, f.want.z + Math.cos(f.want.face) * 0.4], to: [y.x, y.y + 1.25, y.z], caught: false, down: 0 }; act(f.me, 'give'); roll.visible = true; sound.whoosh?.(); }
  function catchRoll() { if (!bread || bread.done) return; bread.done = true; bread.caught = bread.t > ROLL.from && bread.t < ROLL.to; if (bread.caught) { roll.visible = false; sound.tock?.(1); d.fed?.(); tell(folk.Lotte, next(folk.Lotte, 'caught')); S.bread = (S.bread ?? 0) + 1; act(folk.Lotte.me, 'nod'); d.save(); bread = null; } }
  function bake(dt, f, you) {
    nearest(f, you, 9); if (!bread) return; const b = bread; b.t += dt; const k = b.t / ROLL.fly;
    if (!b.down) { const [p, q] = [b.from, b.to]; roll.position.set(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * Math.min(k, 1) + 4 * 1.0 * k * (1 - k), p[2] + (q[2] - p[2]) * k); roll.rotation.x += dt * 9; const gr = world.height(roll.position.x, roll.position.z) + 0.07; if (roll.position.y < gr) { roll.position.y = gr; b.down = 0.01; sound.footstep?.('grass'); tell(f, next(f, 'dropped')); act(f.me, 'shrug'); } }
    else if ((b.down += dt) > 4) { roll.visible = false; bread = null; }
  }
  // Roz: a wheel held to the ear, flicked now and then.
  function listen(dt, f, you) { f.t += dt; const a = f.want.face, s = Math.sin(a), c = Math.cos(a), hear = f.t % 9 < 6; f.want.hands = hear ? [null, [0.2, 1.52, 0.1]] : undefined; nearest(f, you, 6); ear.visible = hear; if (hear) { const u = 0.24; ear.position.set(f.want.x + c * u + s * 0.1, f.want.y + 1.6, f.want.z - s * u + c * 0.1); ear.rotation.set(t * 22, a, 0, 'YXZ'); } }
  // Ansel: down the road's edge, a stop now and then to look at it close. Far enough down, and nobody looking, he is at the top again.
  const road = top ? world.PATHS.find(p => p.name === 'Long Spoke Road').pts : [], run = [0]; for (let i = 2; i < road.length; i += 2) run.push(run.at(-1) + Math.hypot(road[i] - road[i - 2], road[i + 1] - road[i - 1]));
  const down = s => { let i = 1; while (i < run.length - 1 && run[i] < s) i++; const k = (s - run[i - 1]) / (run[i] - run[i - 1]), ax = road[2 * i - 2], az = road[2 * i - 1], bx = road[2 * i], bz = road[2 * i + 1], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l; return [ax + (bx - ax) * k + uz * 3.1, az + (bz - az) * k - ux * 3.1, Math.atan2(ux, uz)]; };      // (his side is the outside of it: not where the crew waits)
  let along = 30;
  function walk(dt, f, you) {
    f.t += dt; const stop = f.t % 11 > 7.6, close = far(f.want.x, f.want.z, you) < 3.4; if (!stop && !close) along += 1.05 * dt; if (along > 330 && far(f.want.x, f.want.z, you) > 55) along = 6;
    const [x, z, h] = down(Math.min(along, 340)); Object.assign(f.want, { x, z, y: world.height(x, z), face: stop ? h - 1.3 : h, squat: stop ? 1 : 0 }); f.want.look = close && !stop ? [you.x, you.y + 1.5, you.z] : [x + Math.sin(f.want.face) * 1.1, f.want.y, z + Math.cos(f.want.face) * 1.1];
  }
  // Tilda: to a bush, down to look under it, up with a disc, to the wall with it.
  const PLACES = [[580.5, -86.6], [596.2, -80.4], [583.2, -78.3], [594.6, -88.8]], HUES = [0xd9603f, 0xe3b23c, 0xe9e4d6, 0x5d8f5a, 0x8a5a83];
  function search(dt, f, you) {
    f.t += dt; const w = f.want, i = f.step >> 2, part = f.step % 4, home = spot.Tilda, goal = part < 2 ? PLACES[i % PLACES.length] : [home.x + (i % 4) * 0.7, home.z], dx = goal[0] - w.x, dz = goal[1] - w.z, l = Math.hypot(dx, dz), go = () => { f.step++; f.t = 0; };
    if (part === 0 || part === 2) { if (l < 0.12) go(); else if (far(w.x, w.z, you) > 2 || !talking) { const v = Math.min(l, 1.15 * dt); w.x += dx / l * v; w.z += dz / l * v; w.face = Math.atan2(dx, dz); } }
    if (part === 1) { w.squat = f.t < 2.2 ? 1 : 0; if (f.t > 2 && !found.visible) { found.material.color.set(HUES[i % 5]); found.visible = true; } if (f.t > 3.6) { act(f.me, 'shrug'); go(); if (talking && far(w.x, w.z, you) < 8) tell(f, SAY.tilda[i % 2 * 2]); } }
    if (part === 3) { w.face = home.a; if (f.t > 0.9) found.visible = false; if (f.t > 1.6) go(); }
    w.y = world.height(w.x, w.z); w.hands = found.visible ? [null, part === 3 ? [0.16, 1.35, 0.42] : [0.24, 1.02, 0.32]] : undefined; if (found.visible) { const s = Math.sin(w.face), c = Math.cos(w.face), up = part === 3 ? 1.4 : 1.05, a = part === 3 ? 0.52 : 0.42; found.position.set(w.x + c * 0.2 + s * a, w.y + up, w.z - s * 0.2 + c * a); found.rotation.set(part === 3 ? Math.PI / 2 : 0.5, w.face, 0, 'YXZ'); }
    nearest(f, you, 5);
  }
  const DO = { Wim: watch, Lotte: bake, Roz: listen, Ansel: walk, Tilda: search, Gil: (dt, f, you) => { if (nearest(f, you, 8) && !f.waved) { f.waved = true; act(f.me, 'wave'); } else if (far(f.want.x, f.want.z, you) > 30) f.waved = false; } };

  function askWay(f) {
    const w = d.way?.(), to = w ?? { x: 0, z: 27 }, name = w ? 'Where you’re headed' : 'The Axle', dx = to.x - f.want.x, dz = to.z - f.want.z, m = Math.hypot(dx, dz), way = COMPASS[Math.round(((Math.atan2(dx, dz) + TAU) % TAU) / (TAU / 8)) % 8]; f.want.face = Math.atan2(dx, dz); act(f.me, 'offer');
    tell(f, `${name}? ${throwWords(m)}, ${way}.`);
  }

  const seen = (id, away) => { M[id].group.visible = away < (id === 'chains' ? 420 : 900); };
  const api = {
    HOBBY, FOLK, set, gate, on: id => ({ ...on[id] }), folk(yes) { present = yes; if (!yes) for (const n of Object.keys(folk)) part(n); }, away(name, yes = true) { yes ? lent.add(name) : lent.delete(name); if (yes) part(name); }, talk(yes) { talking = yes; }, people: folk, meshes: M,
    // Drawn or not, by how far off the camera is: a scene asks for this by itself, as frame() is not run in one (main.js `air`).
    near(eye) { for (const id of Object.keys(HOBBY)) seen(id, Math.hypot(HOBBY[id].at[0] - eye.x, HOBBY[id].at[1] - eye.z)); },
    // Every frame, whatever you are doing. night, clock, snowAt(x, z) as ownBuildings.js; eye: the camera's place.
    frame(dt, { night, clock, snowAt, eye }) {
      t += dt; const you = d.me(), dark = Math.round(night * 20) / 20, near = {};
      for (const id of Object.keys(HOBBY)) {
        const T = HOBBY[id], q = M[id], away = Math.hypot(T.at[0] - eye.x, T.at[1] - eye.z); near[id] = away; seen(id, away);
        const snow = Math.round(snowAt(T.at[0], T.at[1]) * 10) / 10, was = (last[id] ??= {}); if (away < 900 || was.snow === undefined) { if (snow !== was.snow) { was.snow = snow; for (const p of q.parts) p.userData.snow?.(snow); } if (dark !== was.dark) { was.dark = dark; for (const p of q.parts) p.userData.night?.(dark); } }
        for (const name of WHERE[id]) { const s = folk[name]?.want ?? spot[name], r = far(s.x, s.z, you), here = present && !lent.has(name) && (clock > 6.5 && clock < 21.5 || !state.settings?.daynight); if (!folk[name] && here && r < 95) meet(name); else if (folk[name] && (!here || r > 125)) part(name); }
      }
      if (near.cup < 400 && on.cup.whole && on.cup.going) { turned += dt * Math.min(0.12, 0.02 + 0.012 * Math.hypot(...(bike.wind ?? [1.5, 0]))); M.cup.ball.rotation.y = turned; }      // the ball goes round on its spike with the wind, as slow as a cloud
      if (near.top < 500) { speed += ((on.top.whole && on.top.going ? 0.55 + 0.25 * Math.sin(t * 0.21) : 0) - speed) * Math.min(1, dt * 0.8); spin -= speed * dt; M.top.wheel.rotation.z = spin; M.top.wheel.rotation.x = on.top.whole ? 0 : 0.05; }
      if (chains) { const L = chains.lift, run = on.chains.whole && on.chains.going; if (run) lifted += dt; const k = on.chains.whole ? liftAt(lifted) : 0.42, y = L.low + (L.high - L.low) * k; L.floor.y = y; if (near.chains < 420) { M.chains.lift.position.y = y; M.chains.lift.rotation.z = on.chains.whole ? 0 : 0.16; M.chains.cord.position.set(L.x, y + 3.25, L.z); M.chains.cord.scale.y = Math.max(0.1, L.high + 3.75 - y - 3.25); } }
      if (chains) open += ((S.gate ? 1 : 0) - open) * Math.min(1, dt * 2.2); M.chains?.leaves.forEach((q, i) => { q.rotation.y = (i ? 1 : -1) * 1.75 * open; });
      for (const f of Object.values(folk)) { DO[f.name](dt, f, you); f.want.talk = (f.talk = (f.talk ?? 0) - dt) > 0; live(f.me, dt, f.want); }
    },
    // A disc in the air: the gate's basket. True if it took it.
    flew(p, was) {
      if (!chains) return false; const b = chains.basket; if (Math.abs(p.x - b.x) > 2 || Math.abs(p.z - b.z) > 2) return false; const hit = hitBasket(p, was, b.x, b.y, b.z); if (!hit) return false;
      if (hit !== 'chains') { sound.clank(); return false; }
      sound.chains(); Object.assign(p, { x: b.x, z: b.z, y: b.y + 0.6, vx: 0, vz: 0, vy: 0, slide: false }); if (!S.gate) { gate(true); d.toast('The gate is open.', 4); d.save(); } return true;
    },
    // What lays light on the ground at night (windowlight.js): each town's windows, Big Cup's street lamps and the one over Roz's bench. There it lies level with the square, or its patches would dip under the kerb.
    spills() {
      const g = M.cup.parts[0], lit = g.userData.spill = spillOf(g), lamps = lampSpill(cup.lamps.map(l => [l.x, l.z])); for (const s of lit) s.y = 0.05; for (const q of lamps) q.userData.spill[0].y = cup.y - q.position.y + 0.05;
      if (!top) return [g, ...lamps]; const shed = top.sheds[0], [bench] = lampSpill([[shed.x, shed.z]]);
      Object.assign(bench.userData.spill[0], { r: 2.6, gain: 0.5, y: shed.y - bench.position.y + 0.04 });
      return [g, M.top.parts[0], M.chains.parts[0], ...lamps, bench];
    },
    // What there is to do where you stand, for the action button (main.js), on the bike or off it.
    here(x, z) {
      const out = [], by = (n, r) => talking && folk[n] && far(folk[n].want.x, folk[n].want.z, { x, z }) < r ? folk[n] : null, add = (name, label, say, go) => out.push({ name, label, say, go });
      if (bread && !bread.done && !bread.down) return [{ name: 'Lotte', label: 'catch it', say: 'catch it', go: catchRoll }];
      const L = by('Lotte', 5), R = by('Roz', 4.6), A = by('Ansel', 3.6), T = by('Tilda', 3), G = by('Gil', 3.6);
      if (L && !bread) add('Lotte', 'ask for a roll', 'asks for a roll', () => throwRoll(L));
      if (R) add('Roz', 'listen to the wheel', 'listens to the wheel', () => { R.t = 0; tell(R, next(R, 'roz')); });
      if (A) add('Ansel', 'look at the road with him', 'looks at the road', () => tell(A, next(A, 'ansel')));
      if (T) add('Tilda', 'ask what she’s after', 'asks what she’s after', () => tell(T, SAY.tilda[1]));
      if (T && state.gear?.disc && state.caps >= DYE.price) add('Tilda', `have your ${DISCS[state.gear.disc]?.name ?? 'disc'} dyed (${DYE.price} caps)`, 'dyes your disc', () => { dyeDisc(state); sound.pickup?.(); d.save(); tell(T, 'Done. Nobody else has that one, and I couldn’t make it twice.'); });
      if (G) add('Gil', 'ask the way', 'asks the way', () => askWay(G));
      return out;
    },
    marks: () => [{ x: cup.at[0], z: cup.at[1], color: '#c8553d', kind: 'places', icon: '🪀', label: cup.name }, ...(top ? [{ x: top.at[0], z: top.at[1], color: '#e08a3c', kind: 'places', icon: '🛹', label: top.name }] : []), ...(chains ? [{ x: chains.at[0], z: chains.at[1], color: '#2f8a86', kind: 'places', icon: '🥏', label: chains.name }] : [])],
  };
  return api;
}
