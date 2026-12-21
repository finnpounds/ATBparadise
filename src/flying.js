// Hang gliding and the helicopter (flight.js has the rules): the launch ramps on the tops, each with a glider waiting, the
// helipad in town with its helicopter, and the flight itself, with the bike slung under the keel. main.js runs a frame of
// it instead of riding while you are in the air, and gives it the bike, so the bike is where you are (the ground, the sky
// and the map follow it). Frame rate: a ramp is one baked mesh and a wing, shown within 500 m; the flight is one group.
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { GLIDER, createGlide, stepGlide } from './flight.js';
import { windAt } from './wind.js';
import { bakeFlat } from './partMesh.js';
import { handItems, burnDown, wear } from './riderMesh.js';

const mats = {};
const mat = (c, two = false) => mats[c + (two ? 'd' : '')] ??= new THREE.MeshLambertMaterial({ color: c, side: two ? THREE.DoubleSide : THREE.FrontSide });
const box = (g, w, h, d, c, at, turn = [0, 0, 0]) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); o.position.set(...at); o.rotation.set(...turn); o.castShadow = true; g.add(o); return o; };
const SAILS = [[0xe4572e, 0xf2c14e], [0x2e86ab, 0xf6f5ae], [0x7b2d8b, 0xf2a65a], [0x1b998b, 0xfffd82], [0xd7263d, 0xf4f4f8], [0xf18f01, 0x2e4057], [0x3a86ff, 0xffbe0b]];
// A hang glider: a swept wing in two colours (nose forward along +z), keel, leading edges, king post and the control frame.
function gliderMesh([a, b]) {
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
function pilotMesh([shirt, legs, skin, hair, cap]) {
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
  g.userData = { arm, shoulder: arm.position.clone().sub(half), rest: arm.position.clone().add(half), mouth: new THREE.Vector3(0, -0.8, 0.78) };
  return g;
}

export function createFlying({ scene, camera, bike, state, sound, toast, setRider, bikeMesh, poseBike, look, save, menu, putBike, landed = () => {} }) {
  const LAUNCHES = world.GLIDERS.map((l, i) => ({ ...l, i }));
  const PAD = world.HELIPAD;
  // ---- The launches: a plank ramp tipped down the hill, a windsock, and a glider standing on its base bar. ----
  const sites = LAUNCHES.map(l => {
    const g = new THREE.Group(), y = world.height(l.x, l.z);
    const s = Math.sin(l.out), c = Math.cos(l.out), y1 = world.height(l.x + s * 6, l.z + c * 6);
    const tilt = Math.atan2(y - y1 + 0.3, 6);
    const ramp = new THREE.Group(); ramp.position.set(0, 0.35, 2); ramp.rotation.x = tilt; g.add(ramp);
    for (let k = 0; k < 8; k++) box(ramp, 3, 0.06, 0.72, k % 2 ? 0x9a7a52 : 0x8b6d47, [0, 0, 0.4 + k * 0.75]);
    for (const sx of [-1.4, 1.4]) box(ramp, 0.12, 0.12, 6.1, 0x5a4a40, [sx, -0.08, 3.05]);
    for (const [sx, sz] of [[-1.4, 7], [1.4, 7]]) { const h = Math.max(0.3, y + 0.35 - Math.sin(tilt) * 5 - world.height(l.x + s * sz + c * sx, l.z + c * sz - s * sx)); box(g, 0.14, h + 0.4, 0.14, 0x5a4a40, [sx, 0.35 - Math.sin(tilt) * 5 - h / 2 - 0.2, sz]); }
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
  let heli = null, rotor = null, tailRotor = null;
  if (PAD) {
    const g = new THREE.Group(), y = Math.max(...[[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].map(([a, b]) => world.height(PAD.x + a, PAD.z + b)));
    const back = PAD.face + Math.PI;                                   // the pad lies behind where you stand, away from the path
    const padG = new THREE.Group(); padG.position.set(0, 0, 8); g.add(padG);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.3, 0.5, 20), mat(0x6d7278)); disc.position.y = -0.2; disc.receiveShadow = true; padG.add(disc);
    for (const sx of [-1.1, 1.1]) box(padG, 0.4, 0.02, 3, 0xf2efe6, [sx, 0.06, 0]);
    box(padG, 2.2, 0.02, 0.4, 0xf2efe6, [0, 0.06, 0]);
    const body = new THREE.Group(); body.position.set(0, 0.05, 0); body.rotation.y = 0.5; padG.add(body);
    box(body, 1.7, 1.5, 2.6, 0xd7263d, [0, 1.45, 0.3]);
    box(body, 1.5, 0.9, 1.0, 0x1d2730, [0, 1.6, 1.75]);               // the bubble
    box(body, 0.35, 0.4, 3.6, 0xd7263d, [0, 1.85, -2.6]);
    box(body, 0.1, 1.1, 0.6, 0xf2efe6, [0, 2.3, -4.2]);
    box(body, 0.5, 0.3, 0.5, 0x3a3f46, [0, 2.3, 0.3]);
    for (const sx of [-0.95, 0.95]) { box(body, 0.1, 0.1, 3, 0x3a3f46, [sx, 0.1, 0.4]); for (const sz of [-0.5, 1.2]) box(body, 0.07, 0.75, 0.07, 0x3a3f46, [sx * 0.9, 0.45, sz]); }
    box(body, 2.3, 0.08, 0.5, 0x222222, [0, 0.95, 0.3]);              // the bike rack across the skids
    rotor = new THREE.Group(); rotor.position.set(0, 2.55, 0.3); body.add(rotor);
    box(rotor, 9, 0.05, 0.28, 0x2b2f33, [0, 0, 0]); box(rotor, 0.28, 0.05, 9, 0x2b2f33, [0, 0, 0]);
    tailRotor = new THREE.Group(); tailRotor.position.set(0.12, 2.3, -4.2); body.add(tailRotor);
    box(tailRotor, 0.04, 1.5, 0.14, 0x2b2f33, [0, 0, 0]);
    box(g, 0.1, 2.4, 0.1, 0x3a3a3a, [-2.2, 1.2, 1.2]);                // a sign post by where you stand
    box(g, 1.6, 0.5, 0.06, 0x1f3b5a, [-2.2, 2.2, 1.2]);
    g.position.set(PAD.x, y, PAD.z); g.rotation.y = back;
    scene.add(g); heli = g;
  }

  // ---- In the air ----
  let f = null, wing = null, pilot = null, camYaw = 0, swing = 0, tilt = 0, vario = 0;
  // A smoke, a beer, a coffee or a snack in the air (Finn, 2026-12-20: "You should be able to smoke and drink on the hang
  // gliders"; activities.js rideSmoke keeps the count and the smoke, main.js passes what it says as input.hand): one hand off
  // the base bar and up to the mouth for each one. A lit cigarette stays between two fingers on the bar between drags.
  const inHand = handItems(), Z = new THREE.Vector3(0, 0, 1), V = new THREE.Vector3();
  let smokeAt = null;
  function holdUp(h, vel) {
    const P = pilot.userData, { cig, held } = inHand, lift = h?.lift ?? 0;
    const to = P.rest.clone().lerp(P.mouth, lift);
    V.copy(to).sub(P.shoulder);
    P.arm.position.copy(P.shoulder).addScaledVector(V, 0.5);
    P.arm.quaternion.setFromUnitVectors(Z, V.clone().normalize());
    P.arm.scale.z = V.length() / 0.6;
    cig.visible = held.visible = false; smokeAt = null;
    if (!h) return;
    if (cig.parent !== pilot) pilot.add(cig, held);
    if (h.what === 'smoke') {
      cig.visible = true; cig.position.copy(to); cig.rotation.set(0.6 * (1 - lift) - 0.3, 0, 0);
      burnDown(cig, h.left);
      pilot.updateMatrixWorld(true);
      smokeAt = { tip: cig.localToWorld(new THREE.Vector3(0, 0, cig.userData.ember.position.z)), mouth: pilot.localToWorld(P.mouth.clone()), vel, dir: [Math.sin(f.heading), Math.cos(f.heading)] };
    } else {
      held.visible = true; wear(held, h);
      held.position.copy(to);
      held.rotation.set(h.what === 'can' ? -1.6 * lift : -0.3 - 0.8 * lift, 0, 0);
    }
  }
  const cue = document.createElement('div');
  cue.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);color:#fff;font:600 14px system-ui;text-shadow:0 1px 3px #000;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5';
  document.body.appendChild(cue);
  const log = () => state.glides ??= { n: 0, far: 0, long: 0, spot: 0 };
  const Q = new THREE.Vector3();

  function start(l) {
    const y = world.height(l.x, l.z) + 2.2;
    f = createGlide(l.x + Math.sin(l.out) * 5, l.z + Math.cos(l.out) * 5, y, l.out);
    f.name = l.name;
    wing = gliderMesh(SAILS[l.i % SAILS.length]); pilot = pilotMesh(look()); wing.add(pilot); scene.add(wing);
    setRider(false);
    camYaw = f.heading; swing = tilt = 0;
    cue.style.display = 'block';
    toast(`Clipped in at the ${l.name}, the bike slung under the keel, and ran off the ramp.`, 5);
  }
  function finish(quiet) {
    wing.removeFromParent(); wing = pilot = null;
    cue.style.display = 'none';
    Object.assign(bike, { lean: 0, pitch: 0 });
    setRider(true);
    const g = f; f = null;
    if (quiet) return;
    const L = log(), wet = world.surfaceAt(g.x, g.z) === 'water', r = wet && world.rescue(g.x, g.z);
    const far = Math.round(Math.hypot(g.x - g.from[0], g.z - g.from[1])), secs = Math.round(g.t), spot = PAD && Math.hypot(g.x - PAD.x, g.z - PAD.z) < 25;
    putBike(r ? r.x : g.x, r ? r.z : g.z, r ? r.heading ?? g.heading : g.heading);
    const first = !L.n, best = far > L.far;
    L.n++; L.far = Math.max(L.far, far); L.long = Math.max(L.long, secs);
    let pay = (first ? 3 : 0) + (spot ? 3 : 0);
    if (spot) L.spot++;
    if (pay) { state.caps += pay; sound.coin?.(); }
    toast(`${wet ? 'Ditched in the water and swam the lot ashore' : spot ? 'Landed by the helipad in town' : 'Landed'}: ${far} m from the ${g.name}, ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} in the air, ${Math.round(g.top - g.y)} m down${best && !first ? ', your longest glide' : ''}${pay ? ` · +${pay} caps` : ''}.`, 7);
    landed(); save();
  }
  function frame(dt, input, now) {
    const wind = state.wind ? windAt(state.wind, f.x, f.z, 1) : [0, 0];
    stepGlide(f, Math.min(dt, 0.05), input, wind, world.height, world.HALF);
    // The wing: banked, nose down with speed; the bike hangs level under the keel behind the pilot's feet.
    const nose = -0.08 - 0.022 * (f.v - GLIDER.trim) + Math.atan2(f.vy, f.v) * 0.5;
    wing.position.set(f.x, f.y + 1.2, f.z);
    wing.rotation.set(-nose, f.heading, -f.bank, 'YXZ');
    Object.assign(bike, { x: f.x - Math.sin(f.heading) * 0.2, z: f.z - Math.cos(f.heading) * 0.2, y: f.y - 1.25, heading: f.heading, lean: -f.bank * 0.6, pitch: 0, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, onStand: false, foot: 0 });
    poseBike(bikeMesh(), bike);
    holdUp(input.hand, [Math.sin(f.heading) * f.v, Math.cos(f.heading) * f.v]);
    // The camera: behind and a little above, swung by the right stick.
    swing += ((input.lookX || 0) * 2.6 - swing) * Math.min(1, dt * 6);
    tilt += ((input.lookY || 0) - tilt) * Math.min(1, dt * 6);
    let turn = f.heading - swing - camYaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    camYaw += turn * (1 - Math.exp(-2.2 * dt));
    const cx = Math.sin(camYaw), cz = Math.cos(camYaw), gx = f.x - cx * 10, gz = f.z - cz * 10;
    camera.position.lerp(Q.set(gx, Math.max(f.y + 3.4 - tilt * 3, world.height(gx, gz) + 1.2), gz), 1 - Math.exp(-5 * dt));
    camera.lookAt(f.x + cx * 6, f.y - 0.4, f.z + cz * 6);
    vario += (f.vy - vario) * Math.min(1, dt * 3);
    const agl = Math.max(0, Math.round(f.y - GLIDER.clear - world.height(f.x, f.z))), W = Math.hypot(wind[0], wind[1]);
    cue.textContent = `Hang glider · ${Math.round(f.v * 3.6)} km/h · ${agl} m up · ${vario >= 0.05 ? `climbing ${vario.toFixed(1)}` : `sinking ${(-vario).toFixed(1)}`} m/s${f.lift > 0.3 ? ' · ridge lift' : ''} · wind ${W.toFixed(1)} m/s\n${input.pad ? 'Left stick: lean to turn, forward faster, back slower' : 'A D turn · W faster · S slower'} · it lands where it comes down\n${input.pad ? 'L3' : 'N V T Y'}: a drag, a drink, a bite`;
    if (f.landed) finish();
  }
  // What is here to do: a launch or the helipad within reach of the stopped bike.
  function here() {
    if (f || Math.hypot(bike.vx, bike.vz) > 3) return null;
    const l = LAUNCHES.find(l => Math.hypot(l.x - bike.x, l.z - bike.z) < 6);
    if (l) return { label: `fly the hang glider off the ${l.name}`, go: () => start(l) };
    if (PAD && Math.hypot(PAD.x - bike.x, PAD.z - bike.z) < 6) return { label: `${PAD.name}: take the helicopter up`, go: heliCard };
    return null;
  }
  function heliCard() {
    menu(`${PAD.name}: the helicopter`, [...LAUNCHES].sort((a, b) => world.height(b.x, b.z) - world.height(a.x, a.z)).map(l => ({
      label: `Fly up to the ${l.name}`, note: `${Math.round(world.height(l.x, l.z) - world.height(PAD.x, PAD.z))} m over town, the bike on the skid rack. A glider waits at the ramp`,
      go() { putBike(l.x, l.z, l.out); save(); setTimeout(() => toast(`The helicopter set you down at the ${l.name} and went back for the next lot.`, 6), 300); },
    })));
  }
  // The sites near the bike are shown, the rotor idles.
  function step(dt, now) {
    for (const s of sites) s.g.visible = Math.hypot(s.l.x - bike.x, s.l.z - bike.z) < 500;
    if (heli) {
      heli.visible = Math.hypot(PAD.x - bike.x, PAD.z - bike.z) < 500;
      if (heli.visible) { rotor.rotation.y = now / 1000 * 2.2; tailRotor.rotation.x = now / 1000 * 9; }
    }
  }
  return {
    on: () => !!f, frame, smokeAt: () => smokeAt, here, world: step, abandon() { if (f) finish(true); },
    hide() { cue.style.display = 'none'; }, show() { if (f) cue.style.display = 'block'; },
    launches: () => LAUNCHES, pad: () => PAD,
  };
}
