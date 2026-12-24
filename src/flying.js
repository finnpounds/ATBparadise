// Hang gliding and the helicopter (flight.js has the rules): the launch ramps on the tops, each with a glider waiting, the
// helipad in town with its helicopter, and the flight itself, with the bike slung under the keel. main.js runs a frame of
// it instead of riding while you are in the air, and gives it the bike, so the bike is where you are (the ground, the sky
// and the map follow it). Frame rate: a ramp is one baked mesh and a wing, shown within 500 m; the flight is one group.
import * as THREE from '../vendor/three.module.js';
import { heliPad } from './floors.js';
import * as world from './world.js';
import { GLIDER, HELI, rollOn, createGlide, stepGlide, createThermals, createHeli, stepHeli, flyHome } from './flight.js';
import { windAt } from './wind.js';
import { CULL } from './farland.js';
import { bakeFlat } from './partMesh.js';
import { makeSipArm } from './handheld.js';
import * as US from './units.js';
import * as helifix from './helifix.js';

const mats = {};
const mat = (c, two = false) => mats[c + (two ? 'd' : '')] ??= new THREE.MeshLambertMaterial({ color: c, side: two ? THREE.DoubleSide : THREE.FrontSide });
const box = (g, w, h, d, c, at, turn = [0, 0, 0]) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); o.position.set(...at); o.rotation.set(...turn); o.castShadow = true; g.add(o); return o; };
const SAILS = [[0xe4572e, 0xf2c14e], [0x2e86ab, 0xf6f5ae], [0x7b2d8b, 0xf2a65a], [0x1b998b, 0xfffd82], [0xd7263d, 0xf4f4f8], [0xf18f01, 0x2e4057], [0x3a86ff, 0xffbe0b]];
// A hang glider: a swept wing in two colours (nose forward along +z), keel, leading edges, king post and the control frame.
export function gliderMesh([a, b]) {
  const g = new THREE.Group(), span = 4.9, nose = 1.5, tail = -1.3, tip = -0.5;
  const tri = (pts, c) => { const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); t.computeVertexNormals(); const o = new THREE.Mesh(t, mat(c, true)); o.castShadow = true; g.add(o); };
  for (const s of [-1, 1]) {
    tri([[0, 0, nose], [s * span * 0.55, 0.06, 0.2], [0, 0.02, tail]], a);
    tri([[s * span * 0.55, 0.06, 0.2], [s * span, 0.14, tip], [0, 0.02, tail]], b);
    const L = Math.hypot(span, nose - tip), le = box(g, 0.05, 0.05, L, 0xc8ccd0, [s * span / 2, 0.08, (nose + tip) / 2]);
    le.rotation.y = Math.atan2(s * span, tip - nose) + Math.PI;
    const d = box(g, 0.035, 1.35, 0.035, 0xc8ccd0, [s * 0.36, -0.62, 0.35]); d.rotation.z = s * 0.52;   // the control frame's uprights
  }
  box(g, 0.05, 0.05, nose - tail, 0xc8ccd0, [0, 0.01, (nose + tail) / 2]);
  box(g, 0.03, 0.55, 0.03, 0xc8ccd0, [0, 0.3, 0.1]);
  box(g, 1.45, 0.035, 0.035, 0x2b2f33, [0, -1.2, 0.35]);                                               // the base bar
  return g;
}
// The pilot, prone in a harness under the keel: [shirt, legs, skin, hair, cap].
export function pilotMesh([shirt, legs, skin, hair, cap]) {
  const g = new THREE.Group();
  box(g, 0.42, 0.26, 0.75, 0x2b2f33, [0, -0.78, -0.1]);              // the harness
  box(g, 0.38, 0.22, 0.5, shirt, [0, -0.76, 0.3]);
  box(g, 0.3, 0.18, 0.85, legs, [0, -0.78, -0.75]);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), mat(skin)); head.position.set(0, -0.72, 0.68); g.add(head);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(cap ?? hair)); lid.position.set(0, -0.71, 0.67); g.add(lid);
  let arm = null;
  for (const s of [-1, 1]) { const a = box(g, 0.08, 0.08, 0.6, shirt, [s * 0.3, -0.95, 0.4]); a.rotation.set(0.75, 0, -s * 0.35); if (s > 0) arm = a; }
  box(g, 0.02, 0.75, 0.02, 0x111111, [0, -0.36, -0.05]);             // the hang strap
  // That arm, shoulder to the hand on the base bar, for a sip or a drag (holdUp in createFlying).
  const half = new THREE.Vector3(0, 0, 0.3).applyEuler(arm.rotation);
  g.userData = { arm, shoulder: arm.position.clone().sub(half), rest: arm.position.clone().add(half), mouth: new THREE.Vector3(0, -0.765, 0.795), sip: makeSipArm(g, { s: 1, sleeve: shirt, skin }) };
  return g;
}

// The helicopter (nose along +z, skids on y = 0): the red cabin, the bubble, the tail boom and fin, skids, the main and tail
// rotors (turned by whoever flies or idles it), and a carrier for the bike on the right-hand side, outboard of the skid.
export function heliMesh() {
  const body = new THREE.Group();
  box(body, 1.7, 1.5, 2.6, 0xd7263d, [0, 1.45, 0.3]);
  box(body, 1.5, 0.9, 1.0, 0x1d2730, [0, 1.6, 1.75]);               // the bubble
  box(body, 0.35, 0.4, 3.6, 0xd7263d, [0, 1.85, -2.6]);
  box(body, 0.1, 1.1, 0.6, 0xf2efe6, [0, 2.3, -4.2]);
  box(body, 0.5, 0.3, 0.5, 0x3a3f46, [0, 2.3, 0.3]);
  for (const sx of [-0.95, 0.95]) { box(body, 0.1, 0.1, 3, 0x3a3f46, [sx, 0.1, 0.4]); for (const sz of [-0.5, 1.2]) box(body, 0.07, 0.75, 0.07, 0x3a3f46, [sx * 0.9, 0.45, sz]); }
  box(body, 0.06, 0.06, 2.2, 0x222222, [-1.45, 0.32, 0.3]);         // the bike carrier, out past the right skid
  for (const sz of [-0.5, 1.1]) box(body, 0.55, 0.05, 0.05, 0x222222, [-1.2, 0.3, sz]);
  const rotor = new THREE.Group(); rotor.position.set(0, 2.55, 0.3); body.add(rotor);
  box(rotor, 9, 0.05, 0.28, 0x2b2f33, [0, 0, 0]); box(rotor, 0.28, 0.05, 9, 0x2b2f33, [0, 0, 0]);
  const tail = new THREE.Group(); tail.position.set(0.12, 2.3, -4.2); body.add(tail);
  box(tail, 0.04, 1.5, 0.14, 0x2b2f33, [0, 0, 0]);
  return { body, rotor, tail };
}

export function createFlying({ scene, camera, bike, state, sound, toast, setRider, bikeMesh, poseBike, look, save, menu, putBike, sun = () => 1, landed = () => {}, seen = () => 1, tell = () => {}, mend = () => {} }) {
  const LAUNCHES = world.GLIDERS.map((l, i) => ({ ...l, i }));
  const PAD = world.HELIPAD, under = (x, z) => world.height(x, z, false);   // the ground the ramps and the pad are built on (floors.js)
  // ---- The launches: a plank ramp tipped down the hill, a windsock, and a glider standing on its base bar. ----
  const sites = LAUNCHES.map(l => {
    const g = new THREE.Group(), y = under(l.x, l.z);
    const s = Math.sin(l.out), c = Math.cos(l.out), y1 = under(l.x + s * 6, l.z + c * 6);
    const tilt = Math.atan2(y - y1 + 0.3, 6);
    const ramp = new THREE.Group(); ramp.position.set(0, 0.35, 2); ramp.rotation.x = tilt; g.add(ramp);
    for (let k = 0; k < 8; k++) box(ramp, 3, 0.06, 0.72, k % 2 ? 0x9a7a52 : 0x8b6d47, [0, 0, 0.4 + k * 0.75]);
    for (const sx of [-1.4, 1.4]) box(ramp, 0.12, 0.12, 6.1, 0x5a4a40, [sx, -0.08, 3.05]);
    for (const [sx, sz] of [[-1.4, 7], [1.4, 7]]) { const h = Math.max(0.3, y + 0.35 - Math.sin(tilt) * 5 - under(l.x + s * sz + c * sx, l.z + c * sz - s * sx)); box(g, 0.14, h + 0.4, 0.14, 0x5a4a40, [sx, 0.35 - Math.sin(tilt) * 5 - h / 2 - 0.2, sz]); }
    box(g, 0.08, 4, 0.08, 0xdddddd, [-2.6, 2, 0]);                    // the windsock's pole
    box(g, 0.3, 0.3, 1.1, 0xf08a24, [-2.6, 3.8, 0.55]);
    g.position.set(l.x, y, l.z); g.rotation.y = l.out;
    bakeFlat(g);
    const wing = gliderMesh(SAILS[l.i % SAILS.length]); wing.position.set(2.6, 1.32, -0.6); wing.rotation.x = 0.28; g.add(wing);
    g.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; });
    g.visible = false; scene.add(g);
    return { l, g };
  });
  // ---- The helipad: a grey pad with a white H, and a helicopter whose rotor idles round. ----
  let heli = null, rotor = null, tailRotor = null, padBody = null, padSpot = null, broke = null;
  if (PAD) {
    const g = new THREE.Group(), { back, y: top } = heliPad(), y = top - 0.05, down = y - under(PAD.x, PAD.z);   // the pad lies behind where you stand, away from the path (floors.js)
    const padG = new THREE.Group(); padG.position.set(0, 0, 8); g.add(padG);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.3, 1.6, 20), mat(0x6d7278)); disc.position.y = -0.75; disc.receiveShadow = true; padG.add(disc);
    for (const sx of [-1.1, 1.1]) box(padG, 0.4, 0.02, 3, 0xf2efe6, [sx, 0.06, 0]);
    box(padG, 2.2, 0.02, 0.4, 0xf2efe6, [0, 0.06, 0]);
    const hm = heliMesh(), body = hm.body; rotor = hm.rotor; tailRotor = hm.tail; padBody = body;
    body.position.set(0, 0.05, 0); body.rotation.y = 0.5; padG.add(body);
    // Grounded (helifix.js): the engine's cowl off and lying by the skid, the works showing, a red tag on the door.
    broke = new THREE.Group(); body.add(broke);
    box(broke, 0.9, 0.35, 0.8, 0x8a9096, [0, 2.32, 0.3]); box(broke, 0.3, 0.5, 0.3, 0xb8862f, [0.45, 2.3, -0.3]);
    for (const s of [-1, 1]) box(broke, 1.1, 0.06, 0.9, 0xd7263d, [s * 2.3, 0.12, -1.3], [0, 0.5 * s, 0.12]);
    for (const s of [-1, 1]) box(broke, 0.03, 0.42, 0.26, 0xffc24a, [s * 0.87, 1.5, 0.9]);
    box(g, 0.1, 2.4, 0.1, 0x3a3a3a, [-2.2, 1.2 - down, 1.2]);                // a sign post by where you stand
    box(g, 1.6, 0.5, 0.06, 0x1f3b5a, [-2.2, 2.2 - down, 1.2]);
    g.position.set(PAD.x, y, PAD.z); g.rotation.y = back;
    scene.add(g); heli = g;
    g.updateMatrixWorld(true);
    const at = body.getWorldPosition(new THREE.Vector3());
    padSpot = { x: at.x, y: at.y - 0.05, z: at.z, heading: back + 0.5 };     // where it stands on the pad, for flying it off
  }

  // ---- In the air ----
  let f = null, wing = null, pilot = null, camYaw = 0, swing = 0, tilt = 0, tip = 0, vario = 0, beep = 0;
  // A smoke, a beer, a coffee or a snack in the air (Finn, 2026-12-20: "You should be able to smoke and drink on the hang
  // gliders"; activities.js rideSmoke keeps the count and the smoke, main.js passes what it says as input.hand): one hand off
  // the base bar and up to the mouth for each one. A lit cigarette stays between two fingers on the bar between drags.
  let smokeAt = null;
  function holdUp(h, vel, dt) {
    const P = pilot.userData;
    P.sip.step(h, dt, { shoulder: P.shoulder, rest: P.rest, pocket: P.shoulder.clone().add(new THREE.Vector3(-0.12, -0.02, -0.05)), mouth: P.mouth, lift: h?.lift ?? 0, away: [0.3, 0.5, 1] });
    P.arm.visible = !P.sip.up;
    smokeAt = null;
    if (h?.what !== 'smoke' || !(P.sip.held.k > 0.9)) return;
    pilot.updateMatrixWorld(true);
    smokeAt = { tip: pilot.localToWorld(P.sip.held.tip()), mouth: pilot.localToWorld(P.mouth.clone()), vel, dir: [Math.sin(f.heading), Math.cos(f.heading)] };
  }
  const cue = document.createElement('div');
  cue.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);color:#fff;font:600 14px system-ui;text-shadow:0 1px 3px #000;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5';
  document.body.appendChild(cue);
  const log = () => state.glides ??= { n: 0, far: 0, long: 0, spot: 0 };
  const Q = new THREE.Vector3(), M = new THREE.Matrix4(), S = new THREE.Vector3();
  // The thermals round the glider (flight.js), and the cumulus capping each: a flat-bottomed heap of a few puffs, out of the
  // fog, drawn no farther than the camera reaches but as big as it looks from here, so you can see where to go.
  const thermals = createThermals((x, z) => ({ height: world.height(x, z), surface: world.surfaceAt(x, z), woods: world.woodsAt(x, z) }), world.HALF);
  const puffMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a8f99, fog: false });
  const puffGeo = new THREE.IcosahedronGeometry(1, 1);
  const heaps = Array.from({ length: 8 }, (_, k) => {
    const g = new THREE.Group();
    for (const [x, y, z, s] of [[0, 0.35, 0, 1], [0.85, 0.15, 0.2, 0.75], [-0.8, 0.2, -0.15, 0.8], [0.25, 0.75, -0.3, 0.7], [-0.3, 0.1, 0.7, 0.65], [0.4, 0.1, -0.75, 0.6]]) {
      const o = new THREE.Mesh(puffGeo, puffMat); o.position.set(x, y, z); o.scale.set(s, s * 0.8, s); g.add(o);
    }
    g.rotation.y = k * 1.7; g.visible = false; scene.add(g); return g;
  });
  // The cumulus over each thermal, at its top, brought in to the camera's reach at the size it looks from here.
  function heapsNow() {
    const reach = CULL.reach * 0.85;
    heaps.forEach((h, k) => {
      const t = thermals.list[k], grow = t ? thermals.grown(t) * Math.min(1, t.s / 2.5) : 0;
      h.visible = grow > 0.08;
      if (!h.visible) return;
      Q.set(t.x, t.top + 15, t.z).sub(camera.position);
      const d = Q.length(), k2 = Math.min(1, reach / d);
      h.position.copy(camera.position).addScaledVector(Q, k2);
      h.scale.setScalar(t.r * 0.75 * (0.4 + 0.6 * grow) * k2);
    });
  }
  // The same sky for the paraglider (paraglide.js): its thermals, their clouds and lift, while you are up.
  const sky = {
    start: (x, z, heading, y) => thermals.start(x, z, heading, sun(), y),
    step(dt, wind, x, z) { thermals.step(dt, wind, x, z, sun()); heapsNow(); },
    lift: thermals.lift,
    stop() { thermals.list.length = 0; for (const h of heaps) h.visible = false; },
  };
  // Where the bike rides: hung level under the pilot's harness, lashed along the keel, so it banks and pitches with the
  // wing (it used to dangle a metre lower, half as banked). Worked out from the bike's own size when you clip in.
  const seat = new THREE.Matrix4(), straps = [];
  // The bike's own box, stood upright at the origin.
  function bikeBox() {
    const m = bikeMesh(), keep = [m.position.clone(), m.quaternion.clone()];
    m.position.set(0, 0, 0); m.quaternion.identity(); m.updateMatrixWorld(true);
    const box = new THREE.Box3(), part = new THREE.Box3();
    m.traverseVisible(o => { if (o.geometry) { o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); box.union(part.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
    m.position.copy(keep[0]); m.quaternion.copy(keep[1]);
    if (box.isEmpty()) box.set(new THREE.Vector3(-0.3, 0, -0.9), new THREE.Vector3(0.3, 1.05, 0.9));
    return box;
  }
  function seatBike() {
    const box = bikeBox();
    seat.makeTranslation(-(box.min.x + box.max.x) / 2, -0.97 - box.max.y, -0.6 - (box.min.z + box.max.z) / 2);
  }

  function start(l) {
    const y = world.height(l.x, l.z) + 2.2;
    f = createGlide(l.x + Math.sin(l.out) * 5, l.z + Math.cos(l.out) * 5, y, l.out);
    f.name = l.name;
    wing = gliderMesh(SAILS[l.i % SAILS.length]); pilot = pilotMesh(look()); wing.add(pilot); scene.add(wing);
    setRider(false); seatBike();
    for (const z of [-0.15, -0.95]) box(wing, 0.05, 0.24, 0.07, 0x1a1a1a, [0, -0.95, z]);   // two straps round the harness and the top tube
    thermals.start(f.x, f.z, l.out, sun(), f.y);
    beep = 0;
    camYaw = f.heading; swing = tilt = tip = 0;
    cue.style.display = 'block';
    toast(`Clipped in at the ${l.name}, the bike slung under the keel, and ran off the ramp.`, 5);
  }
  function finish(quiet) {
    wing.removeFromParent(); wing = pilot = null;
    sky.stop();
    cue.style.display = 'none';
    Object.assign(bike, { lean: 0, pitch: 0 });
    setRider(true);
    const g = f; f = null;
    if (quiet) return;
    const L = log(), wet = world.surfaceAt(g.x, g.z) === 'water', r = wet && world.rescue(g.x, g.z);
    const far = Math.round(Math.hypot(g.x - g.from[0], g.z - g.from[1])), secs = Math.round(g.t), spot = PAD && Math.hypot(g.x - PAD.x, g.z - PAD.z) < 25;
    // Touched down on land, you are on the bike at once, rolling on at the glider's ground speed along its nose (Finn,
    // 2026-12-21: "if you come like coasting into a trail, like you should be able to just continue on the bike with speed").
    // Not into a trunk or a wall: there the bike is stood clear of it, stopped.
    const roll = !wet && !world.blocked(g.x, g.z) ? rollOn(g) : 0;
    putBike(r ? r.x : g.x, r ? r.z : g.z, r ? r.heading ?? g.heading : g.heading);
    if (roll > 0) Object.assign(bike, { vx: Math.sin(g.heading) * roll, vz: Math.cos(g.heading) * roll });
    const first = L.n === (L.para ?? 0), best = far > L.far;
    L.n++; L.far = Math.max(L.far, far); L.long = Math.max(L.long, secs);
    let pay = (first ? 3 : 0) + (spot ? 3 : 0);
    if (spot) L.spot++;
    if (pay) { state.caps += pay; sound.coin?.(); }
    toast(`${wet ? 'Ditched in the water and swam the lot ashore' : spot ? 'Landed by the helipad in town' : roll > 1 ? `Touched down at ${US.mph(roll)} mph and rode on` : 'Landed'}: ${US.far(far)} from the ${g.name}, ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} in the air, ${US.feet(g.top - g.y)} down${best && !first ? ', your longest glide' : ''}${pay ? ` · +${pay} caps` : ''}.`, 7);
    landed(); save();
  }
  function frame(dt, input, now) {
    const wind = state.wind ? windAt(state.wind, f.x, f.z, 1) : [0, 0], warm = sun();
    thermals.step(Math.min(dt, 0.05), wind, f.x, f.z, warm);
    stepGlide(f, Math.min(dt, 0.05), input, wind, world.height, world.HALF, thermals.lift);
    // The wing: banked, its nose along the way it flies; the bike strapped level under the harness, moving with it.
    const nose = -0.04 - 0.008 * (f.v - GLIDER.trim) + f.path * 0.9;
    wing.position.set(f.x, f.y + 1.2, f.z);
    // A bank to the right (f.bank > 0) dips the right wing, which is the wing's -x: a positive roll about its nose. It used to
    // be drawn the other way, leaning out of every turn (Finn, 2026-12-21). The pilot swings their weight to the low side.
    wing.rotation.set(-nose, f.heading, f.bank, 'YXZ');
    pilot.position.x = -0.35 * f.bank;
    wing.updateMatrix();
    M.multiplyMatrices(wing.matrix, seat);
    Object.assign(bike, { x: M.elements[12], z: M.elements[14], y: M.elements[13], heading: f.heading, lean: f.bank, pitch: nose, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, onStand: false, foot: 0 });
    const m = bikeMesh();
    poseBike(m, bike);
    M.decompose(m.position, m.quaternion, S);
    heapsNow();
    // The vario: a beep that quickens and rises the faster you climb, as a real one does.
    if (f.vy > 0.25 && (beep -= dt) <= 0) { sound.vario?.(f.vy); beep = Math.max(0.12, 0.5 - 0.09 * f.vy); }
    holdUp(input.hand, [Math.sin(f.heading) * f.v, Math.cos(f.heading) * f.v], dt);
    // The camera: behind and a little above, swung by the right stick.
    swing += ((input.lookX || 0) * 2.6 - swing) * Math.min(1, dt * 6);
    tilt += ((input.lookY || 0) - tilt) * Math.min(1, dt * 6);
    let turn = f.heading - swing - camYaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    camYaw += turn * (1 - Math.exp(-2.2 * dt));
    const cx = Math.sin(camYaw), cz = Math.cos(camYaw), gx = f.x - cx * 10, gz = f.z - cz * 10;
    // It tips over with a dive and up with a swoop, a little behind the wing, and keeps up with it at speed.
    tip += ((Math.abs(f.path) > 0.2 ? f.path - Math.sign(f.path) * 0.2 : 0) - tip) * (1 - Math.exp(-3 * dt));
    camera.position.lerp(Q.set(gx, Math.max(f.y + 3.4 - tilt * 3 - tip * 8, world.height(gx, gz) + 1.2), gz), 1 - Math.exp(-(5 + 0.35 * Math.max(0, f.v - GLIDER.fast)) * dt));
    camera.lookAt(f.x + cx * 6, f.y - 0.4 + tip * 5, f.z + cz * 6);
    vario += (f.vy - vario) * Math.min(1, dt * 3);
    const agl = Math.max(0, f.y - GLIDER.clear - world.height(f.x, f.z)), W = Math.hypot(wind[0], wind[1]);
    cue.textContent = `Hang glider · ${US.mph(f.v)} mph · ${US.feet(agl)} up · ${f.path < -0.35 ? 'diving' : f.path > 0.2 ? 'swooping up' : vario >= 0.05 ? 'climbing' : 'sinking'} ${US.climb(vario)}${f.warm > 0.3 ? ' · in a thermal: circle tight' : f.warm < -0.2 ? ' · sinking air' : ''}${f.lift > 0.3 ? ' · ridge lift' : ''} · wind ${US.mph(W)} mph\n${input.pad ? 'Left stick: turn, forward to dive, back to swoop up or slow down' : 'A D turn · W dive · S swoop up or slow down'} · ☁ a thermal: circle under its cloud\n${input.pad ? 'L3' : 'N V T Y'}: a drag, a drink, a bite`;
    if (f.landed) finish();
  }
  // What is here to do: a launch or the helipad within reach of the stopped bike.
  function here() {
    if (f || hf || Math.hypot(bike.vx, bike.vz) > 3) return null;
    const l = LAUNCHES.find(l => Math.hypot(l.x - bike.x, l.z - bike.z) < 6);
    if (l) return { label: `fly the hang glider off the ${l.name}`, go: () => start(l) };
    if (parked && Math.hypot(parked.x - bike.x, parked.z - bike.z) < 8) return { label: 'the helicopter: fly it or send it home', go: () => parkedCard(), card: true };
    if (atPad(bike.x, bike.z) && helifix.grounded(state)) return { label: padSay(), go: lookOver };
    if (atPad(bike.x, bike.z)) return { label: `${PAD.name}: take the helicopter up`, go: heliCard };
    return null;
  }
  const atPad = (x, z) => PAD && Math.hypot(PAD.x - x, PAD.z - z) < 6;
  // Grounded, in a story game (helifix.js): what is wrong and how much of the island is still to see, or, that done, the mending.
  const padSay = () => helifix.ready(state, seen()) ? 'fix the helicopter' : `look over the helicopter (chart ${helifix.percent(seen())}% of ${helifix.needed}%)`;
  function lookOver() {
    if (!helifix.ready(state, seen())) { log().looked = 1; save(); return tell("The helicopter won't fly yet", helifix.why(seen())); }
    mend({ at: [padSpot.x, padSpot.z], stand: helifix.standBy(padSpot), J: helifix.JOB }, () => { helifix.fix(state); save(); });
  }
  function heliCard() {
    const fly = homing ? { label: 'It is on its way', note: 'Flying itself back here now', go() {} } : parked
      ? { label: 'Fly it yourself', note: `It's parked where you left it, ${US.far(Math.hypot(parked.x - PAD.x, parked.z - PAD.z))} off`, go() { toast('The helicopter is out where you set it down: fly it from there.', 4); } }
      : { label: 'Fly it yourself', note: 'The left stick flies it, R2 climbs, L2 comes down; set down anywhere dry and get out', go: heliStart };
    menu(`${PAD.name}: the helicopter`, [fly, ...(parked ? [{ label: 'Have it fly back here', note: 'It comes by itself and sets down on the pad', go: sendHome }] : []), ...[...LAUNCHES].sort((a, b) => world.height(b.x, b.z) - world.height(a.x, a.z)).map(l => ({
      label: `Fly up to the ${l.name}`, note: `${US.feet(world.height(l.x, l.z) - world.height(PAD.x, PAD.z))} over town, the bike on the skid rack. A glider waits at the ramp`,
      go() { putBike(l.x, l.z, l.out); save(); setTimeout(() => toast(`The helicopter set you down at the ${l.name} and went back for the next lot.`, 6), 300); },
    }))]);
  }
  // Parked where you set it down: fly it on, or leave it behind (Finn, 2026-12-22). bring: on foot, the bike comes to you first, to go aboard.
  function parkedCard(bring = () => true) {
    menu('The helicopter', [{ label: 'Fly it', note: 'You and the bike, from here', go: () => { if (bring()) heliStart(); } },
      { label: `Send it back to the ${PAD.name}`, note: 'It flies itself home and waits there', go: sendHome }]);
  }
  function sendHome() {
    homing = createHeli(parked.x, parked.z, parked.y, parked.heading);
    parked = null;
    toast(`Off it goes, back to the ${PAD.name}. It knows the way.`, 5);
  }
  // ---- Flying the helicopter yourself (flight.js stepHeli). You sit in the bubble, the bike rides on the carrier outboard of
  // the right skid. Set down on dry land and stopped, the action button gets you out with the bike beside it; it stays
  // parked there (a 🚁 on the maps) to fly again, and is flown back to the pad once you are 700 m from it. ----
  let hf = null, hm = null, parked = null, homing = null, spin = 0, spinAng = 0;
  const heliSeat = new THREE.Matrix4();
  function heliPilot(g) {
    const [shirt, , skin, hair, cap] = look(), p = new THREE.Group();
    box(p, 0.42, 0.45, 0.3, shirt, [0, 1.42, 1.35]);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat(skin)); head.position.set(0, 1.78, 1.38); p.add(head);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(cap ?? hair)); lid.position.set(0, 1.79, 1.37); p.add(lid);
    g.add(p); return p;
  }
  function heliStart() {
    const from = parked ?? padSpot;
    if (!from || homing) return;
    if (!hm) { hm = heliMesh(); scene.add(hm.body); }
    hm.pilot?.removeFromParent(); hm.pilot = heliPilot(hm.body);
    hm.body.visible = true;
    if (padBody) padBody.visible = !!parked;                           // taken off the pad
    hf = createHeli(from.x, from.z, from.y, from.heading);
    hf.from = [from.x, from.z];
    parked = null;
    setRider(false);
    const b = bikeBox();
    heliSeat.makeTranslation(-1.45 - (b.min.x + b.max.x) / 2, 0.36 - b.min.y, 0.3 - (b.min.z + b.max.z) / 2);
    camYaw = hf.heading; swing = tilt = tip = 0;
    cue.style.display = 'block';
    toast('In the pilot\'s seat, the bike on the carrier. Climb to lift off.', 5);
  }
  function heliPlace() {
    hm.body.position.set(hf.x, hf.y, hf.z);
    hm.body.rotation.set(-hf.pitch, hf.heading, hf.bank, 'YXZ');
    hm.body.updateMatrix();
    M.multiplyMatrices(hm.body.matrix, heliSeat);
    Object.assign(bike, { x: M.elements[12], z: M.elements[14], y: M.elements[13], heading: hf.heading, lean: hf.bank, pitch: -hf.pitch, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, onStand: false, foot: 0 });
    const m = bikeMesh();
    poseBike(m, bike);
    M.decompose(m.position, m.quaternion, S);
  }
  function heliFrame(dt, input) {
    dt = Math.min(dt, 0.05);
    stepHeli(hf, dt, { pitch: input.pitch, roll: input.roll, up: input.up }, world.height, world.HALF);
    heliPlace();
    spin = Math.min(1, spin + dt / 2);
    spinAng += dt * (2 + 22 * spin);
    hm.rotor.rotation.y = spinAng; hm.tail.rotation.x = spinAng * 4;
    // The camera: behind and above, swung by the right stick, a little farther back the faster it goes.
    swing += ((input.lookX || 0) * 2.6 - swing) * Math.min(1, dt * 6);
    tilt += ((input.lookY || 0) - tilt) * Math.min(1, dt * 6);
    let turn = hf.heading - swing - camYaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    camYaw += turn * (1 - Math.exp(-2.5 * dt));
    const back = 13 + hf.v * 0.12, cx = Math.sin(camYaw), cz = Math.cos(camYaw), gx = hf.x - cx * back, gz = hf.z - cz * back;
    tip += ((hf.pitch < -0.24 ? hf.pitch + 0.24 : Math.max(0, hf.pitch)) - tip) * (1 - Math.exp(-3 * dt));
    camera.position.lerp(Q.set(gx, Math.max(hf.y + 4.5 - tilt * 4 - tip * 9, world.height(gx, gz) + 1.5), gz), 1 - Math.exp(-5 * dt));
    camera.lookAt(hf.x + cx * 8, hf.y + 1.2 + tip * 7, hf.z + cz * 8);
    const agl = Math.max(0, hf.y - world.height(hf.x, hf.z)), wet = world.surfaceAt(hf.x, hf.z) === 'water';
    const out = hf.onGround && Math.abs(hf.v) < 1.5 ? (wet ? 'On the water: find dry ground to get out' : `${input.pad ? 'Triangle or d-pad' : 'Enter'}: get out with the bike`) : '';
    cue.textContent = `Helicopter · ${US.mph(Math.abs(hf.v))} mph · ${hf.onGround ? 'on the ground' : `${US.feet(agl)} up`}${hf.vy > HELI.climb + 1 ? ' · swooping up' : hf.vy > 0.3 ? ' · climbing' : hf.vy < -HELI.sink - 1 ? ' · diving' : hf.vy < -0.3 ? ' · coming down' : ''}${out ? ' · ' + out : ''}\n${input.pad ? 'Left stick: forward, back, turn · R2 climb · L2 down' : 'W S forward and back · A D turn · Space climb · Shift down'} · ${input.pad ? 'L2 and forward: dive · R2 and back: swoop up' : 'Shift + W dive · Space + S swoop up'} · let go to hover`;
  }
  // The action button in the helicopter: out with the bike, if it is sat on dry land and stopped.
  function heliOut() {
    if (!hf.onGround || Math.abs(hf.v) > 1.5) return toast(hf.onGround ? 'Let it stop first.' : 'Set it down first: L2 or Shift brings it down.', 3);
    if (world.surfaceAt(hf.x, hf.z) === 'water') return toast('Not on the water: find dry ground.', 3);
    const g = hf; hf = null;
    parked = { x: g.x, y: g.y, z: g.z, heading: g.heading };
    hm.body.rotation.set(0, g.heading, 0); hm.pilot.visible = false;
    cue.style.display = 'none';
    Object.assign(bike, { lean: 0, pitch: 0 });
    setRider(true);
    // The bike goes down beside the carrier, on the helicopter's right, facing the way it does.
    const rx = -Math.cos(g.heading), rz = Math.sin(g.heading);
    putBike(g.x + rx * 3.2, g.z + rz * 3.2, g.heading);
    const far = Math.round(Math.hypot(g.x - g.from[0], g.z - g.from[1]));
    const L = log(); L.heli = (L.heli ?? 0) + 1;
    if (L.heli === 1) { state.caps += 2; sound.coin?.(); }
    toast(`Set down ${US.far(far)} from where you took off${L.heli === 1 ? ' · +2 caps for a first flight' : ''}. It's parked here to fly again, or to send home.`, 7);
    landed(); save();
  }
  // Taken somewhere else in the air (fast travel, the train): it goes back to the pad.
  function heliAway() {
    hf = null; parked = null; spin = 0;
    if (hm) hm.body.visible = false;
    if (padBody) padBody.visible = true;
    cue.style.display = 'none';
    Object.assign(bike, { lean: 0, pitch: 0 });
    setRider(true);
  }
  // Going home by itself: the rotor winds up, then away over the trees and down onto its pad, wherever you are by then.
  function homeFrame(dt) {
    dt = Math.min(dt, 0.05);
    spin = Math.min(1, spin + dt / 2); spinAng += dt * (2 + 22 * spin);
    hm.rotor.rotation.y = spinAng; hm.tail.rotation.x = spinAng * 4;
    if (spin > 0.8 && flyHome(homing, dt, padSpot, world.height, world.HALF)) { homing = null; hm.body.visible = false; if (padBody) padBody.visible = true; return; }
    hm.body.visible = Math.hypot(homing.x - bike.x, homing.z - bike.z) < 500;
    hm.body.position.set(homing.x, homing.y, homing.z);
    hm.body.rotation.set(-homing.pitch, homing.heading, homing.bank, 'YXZ');
  }
  // The sites near the bike are shown, the rotor idles; a parked helicopter spins down, and goes home when you're far off.
  function step(dt, now) {
    for (const s of sites) s.g.visible = Math.hypot(s.l.x - bike.x, s.l.z - bike.z) < 500;
    if (heli) {
      heli.visible = Math.hypot(PAD.x - bike.x, PAD.z - bike.z) < 500;
      const down = helifix.grounded(state);
      broke.visible = down;
      rotor.rotation.z = down ? 0.1 : 0;
      if (down) { if (!log().told && helifix.ready(state, seen())) { log().told = 1; save(); tell('Enough of the island on the chart', `The helicopter at the ${PAD.name} can be fixed now. Go and see to it whenever you like.`); } }
      else if (heli.visible) { rotor.rotation.y = now / 1000 * 2.2; tailRotor.rotation.x = now / 1000 * 9; }
    }
    if (homing) homeFrame(dt);
    if (parked && hm) {
      const d = Math.hypot(parked.x - bike.x, parked.z - bike.z);
      if (d > 700) { parked = null; hm.body.visible = false; if (padBody) padBody.visible = true; return; }
      hm.body.visible = d < 500;
      spin = Math.max(0.1, spin - dt / 8); spinAng += dt * (2 + 22 * spin);
      hm.rotor.rotation.y = spinAng; hm.tail.rotation.x = spinAng * 4;
    }
  }
  return {
    sky, on: () => !!f || !!hf, frame: (dt, input, now) => hf ? heliFrame(dt, input) : frame(dt, input, now), smokeAt: () => smokeAt, here, world: step,
    abandon() { if (f) finish(true); if (hf) heliAway(); },
    action() { if (hf) heliOut(); },
    hide() { cue.style.display = 'none'; }, show() { if (f || hf) cue.style.display = 'block'; },
    launches: () => LAUNCHES, pad: () => PAD, grounded: () => helifix.grounded(state), padSay, lookOver,
    // What the maps and the mission book say of it while it is grounded: nothing until you have been to look, or it can be fixed.
    toFix: () => !helifix.grounded(state) ? null : helifix.ready(state, seen()) ? { ready: true } : log().looked ? { got: helifix.percent(seen()), need: helifix.needed } : null,
    parked: () => parked, parkedCard, homing: () => homing,
    // In the air, a cloud on the maps over each thermal that has grown.
    marks: () => thermals.list.filter(t => thermals.grown(t) > 0.3).map(t => ({ x: t.x, z: t.z, color: '#8fb8de', icon: '☁️', kind: 'places', label: 'a thermal: circle under the cloud' })),
    thermals: () => thermals.list,
  };
}
