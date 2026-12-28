// Downhill longboarding, how the rider and board look: the board (deck, trucks that steer, wheels), the game's own dressed rider posed on it for every
// stance (tuck, stood up, arms out, heelside and toeside slides stood up and with a glove down, a foot down, a push, sat on the road), and the lines the
// wheels leave when they slide. boarding.js makes the scene and calls these each frame. The poses are by eye; standing, the tuck, the stood-up slides and the heelside hand-down one were set against frames of Byron Essert's Blood Orange raw run (docs/longboard.md). Finn has not seen them.
import * as THREE from 'three';
import { buildRagdoll, poseRagdoll, roundBack } from './bikeMesh.js';
import { BOARD, BOARDS, angle, switched, heelside, speed } from './board.js';
import { newMove, playMove } from './boardmoves.js';
import { changes, part, fits } from './boardparts.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const DECK = 0.108;      // m, the top of the deck over the road: 70 mm wheels under a flat topmount

// ---- The board ----
// What each board is to look at: deck height over the road, wheel radius and width, hanger and track, where the feet stand (toward the nose, metres).
// The cruiser is 33 inches with a kicktail (Comet's page); the park board the common 32 inch popsicle on 54 mm wheels. Widths and kick angles are by eye.
export const LOOKS = {
  downhill: { deck: DECK, r: 0.035, w: 0.052, hanger: 0.165, track: 0.11, feet: [0.25, -0.25] },
  cruiser: { deck: 0.104, r: 0.0325, w: 0.05, hanger: 0.15, track: 0.1, feet: [0.2, -0.3] },
  park: { deck: 0.09, r: 0.027, w: 0.032, hanger: 0.135, track: 0.085, feet: [0.17, -0.33] },
};
// The same with somebody's own parts on it (boardparts.js): the wheels' size and the deck's drop move the deck, a shorter deck brings the feet in. Kept on the board (b.look).
export function lookOf(kind, setup) {
  const c = changes(kind, setup), L = LOOKS[kind]; if (!c) return L;
  const at = slot => fits(kind, slot, setup[slot]) ? part(setup[slot]) : null, deck = at('deck'), w = c.wheels, r = w ? w.mm[0] / 2000 : L.r, stock = BOARDS[kind].wheelbase ?? BOARD.wheelbase, in_ = (c.wheelbase ?? stock) / stock;
  const hanger = slot => (at(slot)?.hanger[kind] ?? L.hanger * 1000) / 1000, wide = Math.max(hanger('front'), hanger('rear'));
  return { ...L, r, w: w ? w.mm[1] / 1000 : L.w, deck: L.deck + r - L.r - (deck?.drop ?? 0), hangers: [hanger('front'), hanger('rear')], hues: [at('front')?.hue, at('rear')?.hue], track: L.track + (wide - L.hanger) / 2, base: c.wheelbase ?? stock,
    feet: deck ? L.feet.map(f => f * (0.45 + 0.55 * in_)) : L.feet, size: deck?.size, belly: deck?.belly, thane: w?.color };
}
const lookOn = b => b.look ??= lookOf(b.kind, b.setup);
export function buildBoard(kind = 'downhill', setup = null) {
  const g = new THREE.Group(), L = lookOf(kind, setup), base = L.base ?? BOARDS[kind].wheelbase ?? BOARD.wheelbase;
  const long = L.size ? L.size[0] / { downhill: 37, cruiser: 33, park: 32 }[kind] : 1, broad = L.size ? L.size[1] / { downhill: 9.8, cruiser: 9, park: 8.25 }[kind] : 1;      // a bought deck is the board's own outline at its size
  const top = new THREE.MeshLambertMaterial({ color: kind === 'cruiser' ? 0x2c3a34 : 0x1b1b1d }), wood = new THREE.MeshLambertMaterial({ color: 0xc9a66b });
  const flat = (pts, from, to) => {      // a deck outline, extruded: length along z (the nose at +z), top at y = 0
    const shape = new THREE.Shape(); pts(shape);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false, curveSegments: 4 });
    geo.rotateX(Math.PI / 2); geo.rotateY(-Math.PI / 2);
    const m = new THREE.Mesh(geo, [top, wood]); m.castShadow = true;       // (an extrusion's first material is its two faces, the second its edge)
    const belly = new THREE.Mesh(new THREE.PlaneGeometry(0.17 * broad, to - from), new THREE.MeshLambertMaterial({ color: L.belly ?? 0xb98a4a }));
    belly.rotation.x = Math.PI / 2; belly.position.set(0, -0.0145, (from + to) / 2);
    g.add(m, belly);
  };
  const kick = (z, long, wide, up) => {  // a kicked-up end: a rounded tongue, hinged where it leaves the flat
    const shape = new THREE.Shape(); shape.moveTo(0, -wide); shape.lineTo(long * 0.55, -wide); shape.quadraticCurveTo(long, -wide * 0.9, long, 0); shape.quadraticCurveTo(long, wide * 0.9, long * 0.55, wide); shape.lineTo(0, wide); shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false, curveSegments: 4 });
    geo.rotateX(Math.PI / 2); geo.rotateY(-Math.PI / 2);
    const m = new THREE.Mesh(geo, [top, wood]); m.castShadow = true;
    const hinge = new THREE.Group(); hinge.position.z = z; hinge.rotation.y = z < 0 ? Math.PI : 0; hinge.rotation.x = z < 0 ? up : -up; hinge.add(m); g.add(hinge);
  };
  if (kind === 'downhill') {
    const w = 0.125 * broad, n = 0.47 * long;           // a 37 inch directional topmount: wide at the front foot, a little taper to the tail
    flat(sh => { sh.moveTo(-n, -w * 0.82); sh.lineTo(-n * 0.2, -w); sh.lineTo(n * 0.72, -w); sh.quadraticCurveTo(n, -w * 0.9, n, -w * 0.35); sh.lineTo(n, w * 0.35); sh.quadraticCurveTo(n, w * 0.9, n * 0.72, w); sh.lineTo(-n * 0.2, w); sh.lineTo(-n, w * 0.82); sh.closePath(); }, -n, n);
  } else if (kind === 'cruiser') {
    const w = 0.115 * broad, n = 0.42 * long, t = L.size ? -base / 2 - 0.045 : -0.29; // 33 inches: a pointed nose, a kicktail behind the back truck
    flat(sh => { sh.moveTo(t, -w * 0.9); sh.lineTo(n * 0.45, -w); sh.quadraticCurveTo(n * 0.95, -w * 0.8, n, 0); sh.quadraticCurveTo(n * 0.95, w * 0.8, n * 0.45, w); sh.lineTo(t, w * 0.9); sh.closePath(); }, t, n);
    kick(t, 0.13, w * 0.9, 0.33);
  } else {
    const w = 0.105 * broad, n = 0.235;           // 32 inches: flat between the trucks' bolts, a nose and a tail the same
    flat(sh => { sh.moveTo(-n, -w); sh.lineTo(n, -w); sh.lineTo(n, w); sh.lineTo(-n, w); sh.closePath(); }, -n, n);
    kick(n, 0.17, w, 0.36); kick(-n, 0.17, w, 0.36);
  }
  const metal = new THREE.MeshLambertMaterial({ color: 0x9aa0a6 }), thane = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const trucks = [], wheelGeo = new THREE.CylinderGeometry(L.r, L.r, L.w, 14), drop = L.deck - 0.014 - L.r;
  wheelGeo.rotateZ(Math.PI / 2);
  for (const end of [1, -1]) {
    const t = new THREE.Group();
    t.position.set(0, -0.014, end * base / 2);
    const k = end > 0 ? 0 : 1, hue = L.hues?.[k], alloy = hue ? new THREE.MeshLambertMaterial({ color: hue }) : metal, plate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.085), alloy), hanger = new THREE.Mesh(new THREE.BoxGeometry(L.hangers?.[k] ?? L.hanger, 0.03, 0.035), alloy);
    plate.position.y = -0.01;
    const swing = new THREE.Group();
    hanger.position.y = -drop + 0.013; swing.add(hanger);
    for (const side of [1, -1]) { const wh = new THREE.Mesh(wheelGeo, thane); wh.position.set(side * L.track, -drop, 0); wh.castShadow = true; wh.userData.side = side; swing.add(wh); }
    t.add(plate, swing); g.add(t); trucks.push(swing);
  }
  if (L.thane) thane.color.setHex(L.thane);
  // k 0 to 1: the wheels turned flat to the ground and shining, for a hoverboard (skating.js).
  const hover = k => { for (const t of trucks) for (const w of t.children) if (w.userData.side) w.rotation.z = w.userData.side * k * Math.PI / 2; thane.emissive.setHex(0x59d8ff).multiplyScalar(k); };
  g.userData = { trucks, thane, kind, look: L, hover };
  return g;
}
export const WHEEL_COLOR = { freeride: 0xf2e8d0, race: 0xe2553a, cruiser: 0xe9a23b, park: 0xf4f4f0 };       // cream, and a red: no maker's colours
export const thaneOf = b => lookOn(b).thane ?? WHEEL_COLOR[b.wheels];

// ---- The stances ----
// Each joint as [toward the nose, toward your toes, up from the deck], metres, for a rider 1.78 m tall. `turn` is how far the chest has come round from
// side-on to face the nose; kF kB are which way the knees point.
const S = (pelvis, neck, turn, handF, handB, footF, footB, kF, kB) => ({ pelvis, neck, turn: [turn, 0, 0], handF, handB, footF, footB, kF, kB });
const ROAD = -DECK + 0.02;
const POSE = {
  // Finn, 2026-12-27: "weird body position of the rider". Standing was a plank: legs straight, arms stiff, and the same in a carve as rolling straight.
  // Now the knees are bent and the chest is opened toward the nose, and a carve has a body of its own each way (carveToe, carveHeel).
  stand: S([0, 0.02, 0.75], [0.06, 0.08, 1.2], 0.7, [0.42, -0.32, 0.86], [-0.26, 0.58, 0.86], [0.25, 0.02, 0], [-0.25, 0, 0], [0.6, 1, 0.1], [0.2, 1, 0.1]),      // easy: knees soft, shoulders over the toes, the front arm a little ahead
  carveToe: S([0.01, 0.14, 0.56], [0.14, 0.4, 0.9], 0.7, [0.6, 0.5, 0.82], [-0.42, 0.62, 0.98], [0.25, 0.02, 0], [-0.25, 0, 0], [0.55, 1, 0.1], [0.25, 1, 0.1]),   // a hard carve is a deep crouch (Byron Essert's full run): chest down over the toes, the front arm long into the turn, the back one out behind
  carveHeel: S([-0.02, -0.2, 0.54], [0.1, -0.14, 0.94], 0.6, [0.55, -0.3, 0.92], [-0.36, 0.3, 0.86], [0.25, 0.02, 0], [-0.25, 0, 0], [0.55, 1, 0.15], [0.15, 1, 0.15]),   // sat back as into a chair, deep, the front arm out where it is going
  crouch: S([-0.03, 0.02, 0.5], [0.1, 0.06, 0.93], 0.3, [0.3, 0.2, 0.62], [-0.3, 0.18, 0.6], [0.25, 0.02, 0], [-0.25, 0, 0], [0.5, 1, 0.2], [-0.5, 1, 0.2]),
  ollie: S([0, 0.02, 0.6], [0.07, 0.05, 1.05], 0.22, [0.44, 0.2, 1.18], [-0.44, 0.16, 1.12], [0.25, 0.02, 0.02], [-0.25, 0, 0.02], [0.6, 1, 0.2], [-0.6, 1, 0.2]),
  air: S([0, 0.02, 0.7], [0.08, 0.08, 1.14], 0.7, [0.42, -0.3, 0.86], [-0.3, 0.5, 0.88], [0.25, 0.02, 0], [-0.25, 0, 0], [0.6, 1, 0.1], [0.2, 1, 0.1]),   // stood up at speed: lower, arms a little out to each side (it was bolt upright with both arms straight out)
  tuck: S([-0.17, 0, 0.55], [0.27, 0.02, 0.7], 0.92, [-0.2, 0.05, 0.66], [-0.2, -0.03, 0.66], [0.27, 0, 0], [-0.22, 0.03, 0.085], [1, 0.25, 0.3], [1, 0.5, -0.5]),   // the back foot is up on its toes behind the front one
  heelUp: S([-0.02, -0.3, 0.58], [0.05, -0.4, 0.98], 0.25, [0.36, 0.16, 0.8], [-0.3, 0.14, 0.84], [0.26, 0, 0], [-0.26, 0, 0], [0.45, 1, 0.5], [-0.45, 1, 0.5]),   // a plank leant back up the hill, knees bent (they were near straight until Finn found the body weird), back arm up, front arm out where it is going
  toeUp: S([0, 0.22, 0.64], [0.05, 0.46, 1.0], -0.1, [0.44, 0.6, 0.82], [-0.42, 0.58, 0.88], [0.26, 0, 0], [-0.26, 0, 0], [0.4, 1, -0.5], [-0.4, 1, -0.5]),          // leant over the toes, knees bent, head leading, arms hanging low
  heelGlove: S([-0.05, -0.26, 0.26], [0.1, -0.6, 0.42], 0.3, [0.25, -0.78, ROAD], [-0.25, -0.2, 0.45], [0.24, 0, 0], [-0.24, 0, 0], [0.5, 1, 0.4], [-0.5, 1, 0.4]),   // from the raw runs (docs/longboard.md): hung off the heel edge on a straight arm, hips low between the hand and the board, the legs pushing the board out, the other hand resting by the knee (it was sat over the board with that arm over the head)
  toeGlove: S([0, 0.3, 0.5], [0.14, 0.74, 0.5], 0, [0.3, 0.96, ROAD], [-0.3, 0.34, 0.78], [0.25, 0, 0], [-0.25, 0, 0], [0.5, 1, -0.5], [-0.5, 1, -0.5]),   // from the raw runs: knees driven down toward the road, hips out past the toe edge, chest low over the one hand on the road ahead, the other arm trailing up behind (it was squatted with both hands down)
  foot: S([0.1, 0.05, 0.72], [0.17, 0.09, 1.18], 0.85, [0.34, 0.22, 0.86], [-0.06, 0.34, 0.86], [0.22, 0, 0], [-0.04, 0.27, ROAD], [1, 0.4, 0], [1, 0.4, 0.3]),
  down: S([0, 0, ROAD + 0.12], [-0.33, 0, ROAD + 0.46], 1, [-0.4, 0.3, ROAD], [-0.4, -0.3, ROAD], [0.78, 0.14, ROAD + 0.04], [0.74, -0.16, ROAD + 0.04], [0, 0, 1], [0, 0, 1]),
};
const KEYS = Object.keys(POSE.stand), MOVED = ['pelvis', 'neck', 'handF', 'handB', 'kF', 'kB', 'eF', 'eB', 'shoulders', 'hips', 'head'];
const HOME = (f, L) => [f[0] * -L.feet[1] / 0.25, f[1], f[2]];      // where the back foot stands on this board's deck
const mix = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const o = {}; for (const k of KEYS) o[k] = [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t, a[k][2] + (b[k][2] - a[k][2]) * t]; return o; };

// The middle joint of a limb of two bones a and b long, bent toward `pole`.
function bend(root, end, a, b, pole) {
  const d = end.clone().sub(root), len = Math.min(d.length(), (a + b) * 0.999), along = (a * a - b * b + len * len) / (2 * len), out = Math.sqrt(Math.max(0, a * a - along * along));
  d.normalize();
  const p = pole.clone().addScaledVector(d, -pole.dot(d));
  if (p.lengthSq() < 1e-8) p.set(0, 1, 0);
  return root.clone().addScaledVector(d, along).addScaledVector(p.normalize(), out);
}

export function buildRider(who) {
  const g = buildRagdoll(who);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // Slide gloves: a puck on each palm.
  const puck = new THREE.MeshLambertMaterial({ color: 0xf4f1e6 });
  g.userData.pucks = g.userData.limbs.map(L => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 10), puck); m.rotation.x = Math.PI / 2; m.position.z = 0.03; L.hand.add(m); return m; });
  g.userData.look = { slide: 0, glove: 0, hook: 9, heel: 1, down: 0, sw: 0, push: 0, air: 0, crouch: 0, up: 0, tilt: 0, carve: 0, press: 0, pf: null, pt: 0, chain: false, sign: 0, signed: '', move: newMove() };
  return g;
}

// Where the board is in the world: the middle of the deck's top, its axes (nose, left, up, tipped with the lean), and the road's own up.
const _f = V(), _l = V(), _u = V(), _o = V(), _q = new THREE.Quaternion();
export function boardFrame(b, hill, tip) {
  const p = hill.at(b.s), sn = Math.sin(b.h), cs = Math.cos(b.h), rel = b.h - p.h;
  // the road falls by its grade along itself and by its bank across: the deck lies on that
  const dyF = -(p.g * Math.cos(rel) + p.bank * Math.sin(rel)), dyL = p.g * Math.sin(rel) - p.bank * Math.cos(rel);
  _f.set(sn, dyF, cs).normalize(); _l.set(cs, dyL, -sn).normalize();
  _u.crossVectors(_f, _l).normalize();          // nose x left is up, in this game's axes (x right, z on, y up)
  const up = _u.clone();
  _q.setFromAxisAngle(_f, -tip);                 // + tips the left rail down
  _l.applyQuaternion(_q); _u.applyQuaternion(_q);
  _o.set(b.x, b.y + (b.alt || 0), b.z).addScaledVector(up, lookOn(b).deck);
  return { o: _o.clone(), f: _f.clone(), l: _l.clone(), u: _u.clone(), up };
}

// One frame of the rider and the board. `t` is the clock for the push; dt eases the stance.
export function poseAll(rider, board, b, hill, dt) {
  const K = rider.userData.k, look = rider.userData.look, v = speed(b), W = b.W;
  const ang = angle(b), sliding = b.out || !!b.skid;
  const ease = (key, to, rate) => { look[key] += (to - look[key]) * (1 - Math.exp(-rate * dt)); };
  { const to = sliding ? smooth(0.1, 0.6, Math.abs(ang)) : 0; const deep = sliding && Math.abs(ang) > 0.25; look.hook = deep ? 0 : look.hook + dt; ease('slide', to, to > look.slide ? 12 : deep ? 3.5 : look.hook < 0.35 ? 0.5 : 4.5); }   // down into it at once; hooked up, they ride on low for a third of a second and then stand over half of one (the raw runs; it used to be up in a third)      // down into it at once; out of it you stay low a moment and stand up over half a second, as they do (it was up in a third of one)
  if (sliding && Math.abs(ang) > 0.08) ease('heel', heelside(b) ? 1 : 0, 14);
  ease('glove', b.glove, b.glove > look.glove ? 14 : look.hook < 0.35 ? 0.5 : 3);   // the hand comes up off the road slowly: out of a hands-down slide they stay squatting, they do not stand through the stood-up slide
  ease('down', b.fall ? 1 : 0, b.fall ? 14 : 6);
  ease('air', (1 - b.tuck) * smooth(8, 13, v) * (b.foot > 0.2 ? 0 : 1), 5);
  if (!sliding || Math.abs(ang) > 1.3) look.sw = switched(b) ? 1 : 0;
  // The deck tips with the lean, and you see the wobbles in it. (At speed the true lean is under a degree: a little of the cornering push is added so it reads.)
  const fx = Math.sin(b.h), fz = Math.cos(b.h), sideG = (b.ax * fz - b.az * fx) / 9.81;
  const tip = b.fall ? 0 : clamp(b.lean * 0.8 + 0.16 * sideG * (1 - look.slide) + b.wob * 0.22, -0.42, 0.42);
  const F = boardFrame(b, hill, tip);
  board.position.copy(F.o);
  board.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.l, F.u, F.f));      // the board is built with its nose at +z, up at +y
  board.userData.trucks[0].rotation.y = b.axle[0].steer; board.userData.trucks[1].rotation.y = b.axle[1].steer;
  // Off the ground: the tail goes down and the nose up as it pops, it levels at the top; a flip rolls it, a shove-it turns it round under you.
  ease('crouch', b.fall ? 0 : b.crouch, 18); ease('up', b.air && !b.fall ? 1 : 0, b.air ? 22 : 9);
  // A press: the board tips up on the truck that is down, the other end a hand's width off the road.
  ease('press', b.fall || b.air ? 0 : b.press || 0, 14);
  const pitch = 0.24 * look.press, half = b.kit.wheelbase / 2;      // + is the nose down
  if (Math.abs(pitch) > 0.002) { board.rotateX(pitch); board.position.addScaledVector(F.up, half * Math.abs(Math.sin(pitch))); }
  if (b.air && b.trick?.pop) { const t = clamp(b.airT / 0.3, 0, 1); board.rotateX(-0.6 * Math.sin(Math.PI * t) * (1 - t * 0.4)); board.position.addScaledVector(F.up, 0.05 * Math.sin(Math.PI * t)); }
  if (b.shoveDir) board.rotateY(Math.PI * b.shove * b.shoveDir);
  if (b.tailFirst) board.rotateY(Math.PI);
  if (b.flipDir) { board.rotateZ(-2 * Math.PI * b.flip * b.flipDir); board.position.addScaledVector(F.up, 0.06 * Math.sin(Math.PI * b.flip)); }

  // The stance, mixed from the ones above.
  let pose = mix(mix(POSE.stand, POSE.air, look.air), POSE.tuck, b.tuck);
  // A carve: the body goes down and in, one way over the toes and another over the heels, as far as the push asks.
  ease('carve', b.fall || b.air ? 0 : clamp(sideG * (b.goofy ? 1 : -1) / 0.55, -1, 1), 5);
  { const c = Math.abs(look.carve) * (1 - 0.7 * b.tuck); if (c > 0.01) pose = mix(pose, look.carve > 0 ? POSE.carveToe : POSE.carveHeel, smooth(0, 1, c)); }
  if (b.foot > 0.02) pose = mix(pose, POSE.foot, b.foot);
  // A push. The back foot steps off the deck to the road beside the front one, sweeps back, and swings up and round: back on to the deck where it
  // stands, or straight on to the next push if the button is still down. (Finn, 2026-12-26: "the foot position after pushing is still broken": the
  // sweep used to end beside the board at road height, and the foot was on the deck the next frame, a foot to the side, with no step between.)
  let pushFoot = null;
  if (b.pushT > 0) {
    const ph = 1 - b.pushT / 0.62, home = HOME(pose.footB, lookOn(b)), plant = [0.24, 0.25, ROAD], end = [-0.40, 0.25, ROAD], go = (a, c, t, lift) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t + lift * Math.sin(Math.PI * t)];
    if (ph < 0.2) pushFoot = go(look.chain ? plant : home, plant, smooth(0, 0.2, ph), 0.05);
    else if (ph < 0.58) { look.chain = false; pushFoot = go(plant, end, (ph - 0.2) / 0.38, 0); }
    else { look.chain = !!b.pushAgain; pushFoot = go(end, look.chain ? plant : home, smooth(0.58, 1, ph), 0.15); }   // (chain: this push runs on into another)
    pose = mix(pose, POSE.foot, look.chain ? 1 : smooth(0, 1, Math.min(ph / 0.2, (1 - ph) / 0.25)));
  }
  if (look.crouch > 0.01) pose = mix(pose, POSE.crouch, look.crouch);
  if (look.up > 0.01) { pose = mix(pose, POSE.ollie, look.up); if (b.flipDir || b.shoveDir) { const lift = 0.16 * Math.sin(Math.PI * Math.max(b.flip, b.shove)); pose = { ...pose, footF: [pose.footF[0], pose.footF[1], pose.footF[2] + lift], footB: [pose.footB[0], pose.footB[1], pose.footB[2] + lift] }; } }
  { const ft = lookOn(b).feet; pose = { ...pose, footF: [pose.footF[0] * ft[0] / 0.25, pose.footF[1], pose.footF[2]], footB: pushFoot ?? HOME(pose.footB, lookOn(b)) }; }
  // Whatever the push left the foot doing, it is brought to where it stands over a sixth of a second, never in one frame.
  if (!pushFoot) look.chain = false;
  if (pushFoot) { look.pf = pushFoot; look.pt = 0; }
  else if (look.pf) { look.pt += dt; const t = smooth(0, 0.16, look.pt), h = pose.footB; if (t >= 1 || b.fall) look.pf = null; else pose = { ...pose, footB: [look.pf[0] + (h[0] - look.pf[0]) * t, look.pf[1] + (h[1] - look.pf[1]) * t, look.pf[2] + (h[2] - look.pf[2]) * t + 0.06 * Math.sin(Math.PI * t)] }; }
  // Never quite still (Finn, 2026-12-27: "not super fluid or steezy"; the list he approved: "a looser rider"): the arms hang and drift, the knees breathe,
  // and the faster it goes the more the road comes up through the legs. Small, and none of it in a slide or a tuck's locked arms. (Sizes: guesses.)
  look.t = (look.t || 0) + dt;
  if (!b.fall && !b.air) {
    const live = (1 - 0.75 * b.tuck) * (1 - look.slide), w = look.t, buzz = clamp(v / 22, 0, 1), drift = (h, ph) => [h[0] + 0.035 * live * Math.sin(w * 1.3 + ph), h[1] + 0.03 * live * Math.sin(w * 0.9 + ph * 2), h[2] + live * (0.03 * Math.sin(w * 1.7 + ph) - 0.05 * Math.abs(look.carve || 0))];
    const bob = 0.018 * live * Math.sin(w * 1.1) + 0.006 * buzz * Math.sin(w * 23);
    pose = { ...pose, handF: drift(pose.handF, 0), handB: drift(pose.handB, 2.1), pelvis: [pose.pelvis[0], pose.pelvis[1], pose.pelvis[2] + bob], neck: [pose.neck[0], pose.neck[1], pose.neck[2] + bob * 0.6] };
  }
  if (look.slide > 0.01) {
    const g = look.glove, sl = mix(mix(POSE.toeUp, POSE.heelUp, look.heel), mix(POSE.toeGlove, POSE.heelGlove, look.heel), g);
    pose = mix(pose, sl, look.slide);
  }
  // Riding switch, the tail leads: the stance is laid out the other way along the board, and F is still the leading hand and foot (the two were swapped over
  // as well, and the slides not turned round at all, which crossed your arms and legs after every 180). The feet stand where this board has them.
  if (look.sw) { const m = {}, ft = lookOn(b).feet, r = -ft[1] / ft[0]; for (const k of KEYS) m[k] = [-pose[k][0], pose[k][1], pose[k][2]]; m.footF[0] *= r; m.footB[0] /= r; pose = { ...m, turn: pose.turn }; }
  // The body a slide starts from is the one you had as the wheels let go: the tuck and the carve ease off by themselves, and you rose with them before going down again.
  if (sliding && !look.loose) { look.entry = look.move.w < 0.05 ? look.was : null; look.held = 1; look.tuck0 = b.tuck; look.low = b.tuck > 0.4 || Math.abs(look.carve) > 0.3; }
  look.loose = sliding;
  if (look.entry) { if (!sliding || b.fall || b.air || look.move.w > 0.98) look.held -= dt * 5; if (look.held <= 0 || b.round || b.fall) look.entry = null; else pose = mix(pose, { ...pose, ...look.entry }, look.held); }
  const tuck = look.entry ? Math.max(b.tuck, look.tuck0 * look.held * (1 - look.move.w)) : b.tuck;      // how tucked the head, the elbows and the lean still are
  // The moment the other end takes the lead, F and B are the other hand and foot: what they were doing is carried over and let go of in a quarter of a second.
  const crossed = p => ({ ...p, handF: p.handB, handB: p.handF, footF: p.footB, footB: p.footF, kF: p.kB, kB: p.kF, turn: [-p.turn[0], 0, 0] });
  if (look.was && look.swWas !== look.sw && !b.fall) look.turnover = { pose: crossed(look.was), t: 0 };
  look.swWas = look.sw;
  if (look.turnover) { look.turnover.t += dt; const t = smooth(0, 0.25, look.turnover.t); if (t >= 1) look.turnover = null; else pose = mix(look.turnover.pose, pose, t); }
  look.was = pose;
  // A body tracked from a real clip (tools/mocap): it stands in for the stance, whole or in part (w), and brings its own shoulders, hips, knees, elbows and head.
  // Slides stood up are Finn's own two (boardmoves.js); `rider.userData.motion` puts any other one there, for the filming tools.
  const move = playMove(look.move, { on: sliding && Math.abs(ang) > 0.12, low: look.low, ang: Math.abs(ang), heel: heelside(b), sw: look.sw, round: !!b.round, glove: b.glove, off: !!(b.fall || b.air || b.pushT > 0) || b.foot > 0.2 }, dt);
  const M0 = rider.userData.motion ?? move, M = M0?.w > 0.001 ? { ...M0 } : null;
  if (M) {
    const lead = M.sw ?? look.sw; let p = M.pose;
    if (lead) { const n = v => [-v[0], v[1], v[2]]; p = { ...p, ...Object.fromEntries(MOVED.map(k => [k, n(p[k])])) }; }
    if (lead !== look.sw) { const n = v => v.map(x => -x); p = { ...p, handF: p.handB, handB: p.handF, kF: p.kB, kB: p.kF, eF: p.eB, eB: p.eF, shoulders: n(p.shoulders), hips: n(p.hips), heelB: 0 }; }
    M.pose = p;
  }
  if (M) { pose = { ...pose }; for (const k of ['pelvis', 'neck', 'handF', 'handB', 'kF', 'kB']) pose[k] = pose[k].map((v, i) => v + (M.pose[k][i] - v) * M.w); }
  // A hand signal to whoever is behind (b.sign: 'left', 'right', 'slow'): an arm straight out to that side, or straight up. A regular rider's right is the toe side.
  ease('sign', b.sign && !b.fall ? 1 : 0, 11); if (b.sign) look.signed = b.sign;
  if (look.sign > 0.01) {
    const n = pose.neck, k = look.sign, to = look.signed === 'slow' ? 0 : (look.signed === 'right' ? 1 : -1) * (b.goofy ? -1 : 1), arm = to > 0 ? 'handF' : 'handB', at = to ? [n[0] + (to > 0 ? 0.1 : -0.1), n[1] + to * 0.62, n[2] + 0.02] : [n[0] - 0.14, n[1], n[2] + 0.6];
    pose = { ...pose, [arm]: pose[arm].map((v, i) => v + (at[i] - v) * k) };
  }
  // A foot here is its ankle, and the rig's shoe has its sole 5 cm under that and its toe out ahead the way the knee points. So the ankle stands over
  // the deck by that much, and back toward the heel rail when the shoe lies across the board, or the sole is in the deck and the toes are off it
  // (Finn, 2026-12-26: "bug with the longboarders foot being off the board").
  if (Math.abs(pitch) > 0.002) { const up = f => [f[0], f[1], f[2] - f[0] * Math.sin(pitch) + half * Math.abs(Math.sin(pitch))]; pose = { ...pose, footF: up(pose.footF), footB: up(pose.footB), pelvis: [pose.pelvis[0] + 0.14 * look.press, pose.pelvis[1], pose.pelvis[2] - 0.04 * Math.abs(look.press)], neck: [pose.neck[0] + 0.1 * look.press, pose.neck[1], pose.neck[2] - 0.04 * Math.abs(look.press)] }; }
  { const shoe = (f, k) => [f[0], f[1] - 0.045 * Math.abs(k[1]) / (Math.hypot(k[0], k[1]) || 1), f[2] + 0.05]; pose = { ...pose, footF: shoe(pose.footF, pose.kF), footB: shoe(pose.footB, pose.kB) }; }
  // A tracked body's shoes stay where they stand and as they point, whatever the knees do; the back one may come up on its toes (motion.pose.heelB, how far the
  // ankle is up, metres), turning toward its knee as it does. The ball of the foot, 13 cm ahead of the ankle, does not move.
  let soles = null;
  if (M) {
    const q = Math.asin(clamp((M.pose.heelB || 0) * M.w / 0.13, 0, 0.97)), k = Math.hypot(M.pose.kB[0], M.pose.kB[1]) || 1, t = clamp(q / 0.9, 0, 1), d = [0.3 + (M.pose.kB[0] / k - 0.3) * t, 0.954 + (M.pose.kB[1] / k - 0.954) * t], n = Math.hypot(...d) || 1; d[0] /= n; d[1] /= n;
    pose.footB = [pose.footB[0] + 0.13 * (1 - Math.cos(q)) * d[0], pose.footB[1] + 0.13 * (1 - Math.cos(q)) * d[1], pose.footB[2] + 0.13 * Math.sin(q)];
    soles = { front: { d: [0.6, 0.8], q: 0 }, back: { d, q } };
  }

  const goofy = b.goofy ? 1 : -1;                                          // toes are to the right of the nose, for a regular rider
  const toWorld = a => F.o.clone().addScaledVector(F.f, a[0] * K).addScaledVector(F.l, a[1] * K * goofy).addScaledVector(a[2] > 0.2 ? F.up : F.u, a[2] * K);
  // Lean in against the push of a carve: the body goes over as far as the push asks, the feet stay on the deck.
  // Stood up there is more of you above the deck, and the same angle carried your head twice as far to the side as in a tuck (Finn, 2026-12-26:
  // "the character leans too much out of tuck"). Stood up it is now a little over half the tuck's angle, and it comes on over a fifth of a second.
  ease('tilt', clamp(sideG, -0.9, 0.9) * (0.4 + 0.35 * tuck), 6);
  const tilt = (1 - look.slide) * look.tilt;
  const J = {};
  for (const k of ['pelvis', 'neck', 'handF', 'handB', 'footF', 'footB']) { J[k] = toWorld(pose[k]); if (pose[k][2] > 0.2) J[k].addScaledVector(F.l, tilt * pose[k][2] * K); }
  // The hand that is down is on the road, however the deck is tipped.
  if (M?.down > 0.01) { const hand = J[(M.sw ?? look.sw) === look.sw ? M.hand : M.hand === 'handF' ? 'handB' : 'handF'], h = hand.clone().sub(F.o).dot(F.up); hand.addScaledVector(F.up, (0.045 - (lookOn(b).deck) - h) * M.down); }
  if (look.down > 0.01) {
    // Down: sat on the road, sliding on shorts and gloves, feet first the way it is going.
    const cx = Math.sin(b.chi), cz = Math.cos(b.chi), base = V(b.x, b.y + (hill.free ? b.alt : 0) + DECK, b.z).addScaledVector(V(cz, 0, -cx), 0.5 * goofy);
    const hand = (b.goofy ? -1 : 1) * (look.sw ? -1 : 1), D = k => base.clone().add(V(cx * POSE.down[k][0] + cz * POSE.down[k][1] * hand, POSE.down[k][2], cz * POSE.down[k][0] - cx * POSE.down[k][1] * hand).multiplyScalar(K));
    for (const k of Object.keys(J)) J[k].lerp(D(k), look.down);
  }
  // Which of your own limbs is the leading one: the left, for a regular rider, till you are riding switch.
  const front = (b.goofy ? 'R' : 'L'), back = b.goofy ? 'L' : 'R', nameF = look.sw ? back : front;
  // The shoulders and hips: side-on to the board, the leading one toward the end that leads, and round toward square as the stance turns to face that end.
  const turn = pose.turn[0] * Math.PI / 2, across = F.f.clone().multiplyScalar(Math.cos(turn) * (look.sw ? -1 : 1)).addScaledVector(F.l, -Math.sin(turn) * goofy);
  if (look.down > 0.01) across.lerp(V(Math.cos(b.chi), 0, -Math.sin(b.chi)).multiplyScalar(nameF === 'L' ? 1 : -1), look.down).normalize();
  // The line of the shoulders is square to the spine, so it banks with a lean and dips with a bend at the waist (Finn, 2026-12-27: "shoulders are
  // still crazy": it lay flat in the board's plane whatever the spine did, so the chest was drawn at one angle and the arms hung from another).
  { const sp = J.neck.clone().sub(J.pelvis).normalize(); across.addScaledVector(sp, -across.dot(sp)).normalize(); }
  const real = a => F.f.clone().multiplyScalar(a[0]).addScaledVector(F.l, a[1] * goofy).addScaledVector(F.up, a[2]), hips = across.clone();
  if (M) { across.lerp(real(M.pose.shoulders), M.w).normalize(); hips.lerp(real(M.pose.hips), M.w).normalize(); }
  const sh = 0.19 * K, hip = 0.1 * K;
  J.shF = J.neck.clone().addScaledVector(across, sh); J.shB = J.neck.clone().addScaledVector(across, -sh);
  J.hipF = J.pelvis.clone().addScaledVector(hips, hip); J.hipB = J.pelvis.clone().addScaledVector(hips, -hip);
  // The head looks where you are going, which in a slide is not where the board points.
  const go = v > 1 ? V(Math.sin(b.chi), 0, Math.cos(b.chi)) : F.f.clone(), spine = J.neck.clone().sub(J.pelvis).normalize();
  J.head = J.neck.clone().add(spine.multiplyScalar(0.6).addScaledVector(go, 0.22 + 0.83 * tuck).add(V(0, 0.55 - 0.25 * tuck, 0)).normalize().multiplyScalar(0.2 * K));
  if (M) J.head.lerp(J.neck.clone().addScaledVector(real(M.pose.head), 0.2 * K), M.w);
  const pole = a => F.f.clone().multiplyScalar(a[0]).addScaledVector(F.l, a[1] * goofy).addScaledVector(F.u, a[2]);
  const thigh = 0.44 * K, shin = 0.46 * K, upper = 0.29 * K, fore = 0.27 * K;
  J.kneeF = bend(J.hipF, J.footF, thigh, shin, look.down > 0.5 ? V(0, 1, 0) : pole(pose.kF)); J.kneeB = bend(J.hipB, J.footB, thigh, shin, look.down > 0.5 ? V(0, 1, 0) : pole(pose.kB));
  // Elbows hang down and a little out from the chest: pointed back as well, an arm held out to the side folded up like a wing.
  const elbow = side => V(0, -1, 0).addScaledVector(go, -0.2 - 0.3 * tuck).addScaledVector(across, side * 0.35);
  const arm = (side, k) => M ? elbow(side).normalize().lerp(real(M.pose[k]), M.w) : elbow(side);
  J.elbowF = bend(J.shF, J.handF, upper, fore, arm(1, 'eF')); J.elbowB = bend(J.shB, J.handB, upper, fore, arm(-1, 'eB'));
  const at = name => {
    const side = name.slice(-1), part = name.slice(0, -1);
    const j = name === 'pelvis' || name === 'neck' || name === 'head' ? J[name] : J[({ shoulder: 'sh', elbow: 'elbow', hand: 'hand', hip: 'hip', knee: 'knee', foot: 'foot' })[part] + (side === nameF ? 'F' : 'B')];
    return [j.x, j.y, j.z];
  };
  if (soles) {
    const sole = ({ d, q }) => { const a = F.f.clone().multiplyScalar(d[0]).addScaledVector(F.l, d[1] * goofy); return { toe: a.clone().multiplyScalar(Math.cos(q)).addScaledVector(F.u, -Math.sin(q)), up: F.u.clone().multiplyScalar(Math.cos(q)).addScaledVector(a, Math.sin(q)) }; };
    soles = { [nameF]: sole(soles.front), [nameF === 'L' ? 'R' : 'L']: sole(soles.back) };
  }
  roundBack(rider, M ? (M.pose.back || 0) * M.w * K : 0);
  poseRagdoll(rider, at, M && M.w > 0.5 ? soles : undefined);
  return { frame: F, hands: [J.handF, J.handB], feet: [J.footF, J.footB], head: J.head ?? J.neck, arm: { shoulder: nameF === 'L' ? J.shF : J.shB, upper, fore }, joints: { neck: J.neck, shoulderR: nameF === 'L' ? J.shB : J.shF, shoulderL: nameF === 'L' ? J.shF : J.shB, handR: nameF === 'L' ? J.handB : J.handF, handL: nameF === 'L' ? J.handF : J.handB }, gloveDown: look.slide * b.glove, wheel: W };
}

// ---- Thane lines ----
// What sliding urethane leaves on the road: a strip behind each wheel that is slipping, laid as it goes, the oldest written over.
export function buildLines(n = 5000) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 18), col = new Float32Array(n * 24);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  geo.setDrawRange(0, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  mesh.frustumCulled = false; mesh.renderOrder = 2;
  const last = [null, null, null, null];
  let at = 0, used = 0;
  return {
    mesh,
    clear() { used = at = 0; geo.setDrawRange(0, 0); last.fill(null); },
    // wheels: four [x, y, z, how hard it is sliding 0 to 1, the way it slips x, z]
    lay(wheels, color) {
      let wrote = false;
      wheels.forEach((w, i) => {
        const L = last[i];
        if (w[3] < 0.05) { last[i] = null; return; }
        if (L && (L[0] - w[0]) ** 2 + (L[2] - w[2]) ** 2 < 0.004) return;
        if (L) {
          // a strip as wide as the wheel's contact, square to the way the wheel is going over the road
          const dx = w[0] - L[0], dz = w[2] - L[2], d = Math.hypot(dx, dz) || 1, nx = -dz / d * 0.024, nz = dx / d * 0.024, o = at * 18, c = at * 24;
          const q = [[L[0] - nx, L[1], L[2] - nz], [L[0] + nx, L[1], L[2] + nz], [w[0] + nx, w[1], w[2] + nz], [L[0] - nx, L[1], L[2] - nz], [w[0] + nx, w[1], w[2] + nz], [w[0] - nx, w[1], w[2] - nz]];
          q.forEach((p, k) => { pos.set(p, o + k * 3); col.set([color.r, color.g, color.b, 0.8 * (k === 0 || k === 1 || k === 3 ? L[3] : w[3])], c + k * 4); });
          at = (at + 1) % n; used = Math.min(n, used + 1); wrote = true;
        }
        last[i] = w;
      });
      if (wrote) { geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.setDrawRange(0, used * 6); }
    },
  };
}
