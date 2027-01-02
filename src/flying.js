// Hang gliding and the helicopter (flight.js has the rules): the launch ramps on the tops, each with a glider waiting, the
// helipad in town with its helicopter, and the flight itself, with the bike slung under the keel. main.js runs a frame of
// it instead of riding while you are in the air, and gives it the bike, so the bike is where you are (the ground, the sky
// and the map follow it). Frame rate: a ramp is one baked mesh and a wing, shown within 500 m; the flight is one group.
import { shown, shownBody } from './showing.js';
import { hit as skill } from './skills.js';
import * as THREE from '../vendor/three.module.js';
import { heliPad } from './floors.js';
import * as world from './world.js';
import { GLIDER, CHUTE, HELI, varioDue, rollOn, createGlide, stepGlide, createThermals, createHeli, stepHeli, flyHome } from './flight.js';
import { windAt } from './wind.js';
import { CULL } from './farland.js';
import { bakeFlat } from './partMesh.js';
import { gliderMesh, createPilot, lineMesh, foldMesh, ONBACK } from './gliderMesh.js';
import { FALL, createFall, foldWing, stepFall, openWing, stepOpen, mustOpen, mayFold } from './freefall.js';
import { planRun, takeOff, swungBack, handsDown, gap, prone, standing, between, touchIn, stepFlare, letGo, trailing, falling, leaping, caught, smooth } from './pilotpose.js';
import * as US from './units.js';
import { wingMesh } from './paraglide.js';
import * as helifix from './helifix.js';
import * as call from './helicall.js';
import { createRoom, landUnder, slip } from './viewroom.js';
import { heliMesh, heliPilot, createWash } from './heliMesh.js';
import { createHeliCat } from './helicat.js';

const mats = {};
const mat = (c, two = false) => mats[c + (two ? 'd' : '')] ??= new THREE.MeshLambertMaterial({ color: c, side: two ? THREE.DoubleSide : THREE.FrontSide });
const box = (g, w, h, d, c, at, turn = [0, 0, 0]) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); o.position.set(...at); o.rotation.set(...turn); o.castShadow = true; g.add(o); return o; };
const SAILS = [[0xe4572e, 0xf2c14e], [0x2e86ab, 0xf6f5ae], [0x7b2d8b, 0xf2a65a], [0x1b998b, 0xfffd82], [0xd7263d, 0xf4f4f8], [0xf18f01, 0x2e4057], [0x3a86ff, 0xffbe0b]];
export function createFlying({ scene, camera, bike, state, sound, toast, setRider, bikeMesh, poseBike, look, save, menu, putBike, who = null, sun = () => 1, landed = () => {}, seen = () => 1, tell = () => {}, mend = () => {}, compass = () => '', snow = () => 0, afoot = () => null, light }) {
  const LAUNCHES = world.GLIDERS.map((l, i) => ({ ...l, i }));
  call.unlock(state);                                  // one island's is yours to fly: it comes when called on all of them (helicall.js)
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
    const wing = gliderMesh(SAILS[l.i % SAILS.length]); wing.position.set(2.6, 1.32, -0.6); wing.rotation.x = 0.26; g.add(wing);
    g.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; });
    g.visible = false; scene.add(g);
    return { l, g, wing };
  });
  // ---- The helipad: a grey pad with a white H, and a helicopter whose rotor idles round. ----
  let heli = null, padHeli = null, padBody = null, padSpot = null, broke = null;
  if (PAD) {
    const g = new THREE.Group(), { back, y: top } = heliPad(), y = top - 0.05, down = y - under(PAD.x, PAD.z);   // the pad lies behind where you stand, away from the path (floors.js)
    const padG = new THREE.Group(); padG.position.set(0, 0, 8); g.add(padG);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.3, 1.6, 20), mat(0x6d7278)); disc.position.y = -0.75; disc.receiveShadow = true; padG.add(disc);
    for (const sx of [-1.1, 1.1]) box(padG, 0.4, 0.02, 3, 0xf2efe6, [sx, 0.06, 0]);
    box(padG, 2.2, 0.02, 0.4, 0xf2efe6, [0, 0.06, 0]);
    bakeFlat(padG);
    padHeli = heliMesh(); const body = padBody = padHeli.body;
    body.position.set(0, 0.05, 0); body.rotation.y = 0.5; padG.add(body);
    // Grounded (helifix.js): the engine's cowl off and lying by the skid, the works showing, a red tag on the door.
    broke = new THREE.Group(); body.add(broke);
    box(broke, 0.9, 0.35, 0.8, 0x8a9096, [0, 2.32, 0.3]); box(broke, 0.3, 0.5, 0.3, 0xb8862f, [0.45, 2.3, -0.3]);
    for (const s of [-1, 1]) box(broke, 1.1, 0.06, 0.9, 0xd7263d, [s * 2.3, 0.12, -1.3], [0, 0.5 * s, 0.12]);
    for (const s of [-1, 1]) box(broke, 0.03, 0.42, 0.26, 0xffc24a, [s * 0.97, 1.42, 0.05]);
    box(g, 0.1, 2.4, 0.1, 0x3a3a3a, [-2.2, 1.2 - down, 1.2]);                // a sign post by where you stand
    box(g, 1.6, 0.5, 0.06, 0x1f3b5a, [-2.2, 2.2 - down, 1.2]);
    g.position.set(PAD.x, y, PAD.z); g.rotation.y = back;
    scene.add(g); heli = g;
    g.updateMatrixWorld(true);
    const at = body.getWorldPosition(new THREE.Vector3());
    padSpot = { x: at.x, y: at.y - 0.05, z: at.z, heading: back + 0.5 };     // where it stands on the pad, for flying it off
  }

  // ---- In the air ----
  // run: running off the ramp, before there is a flight. up: seconds since the last step, and how far what is drawn was from the flight then (pilotpose.js gap).
  let f = null, run = null, up = null, wing = null, pilot = null, lines = null, camYaw = 0, swing = 0, tilt = 0, tip = 0, vario = 0, beep = {};
  const flare = { up: 0, down: 0 }, weight = { roll: 0, pitch: 0 }, eyeAt = new THREE.Vector3();
  // A smoke, a beer, a coffee or a snack in the air (Finn, 2026-12-20: "You should be able to smoke and drink on the hang
  // gliders"; activities.js rideSmoke keeps the count and the smoke, main.js passes what it says as input.hand): one hand off
  // the base bar and up to the mouth for each one (gliderMesh.js). A lit cigarette stays between two fingers on the bar between drags.
  let smokeAt = null;
  function smokeNow(h, vel) {
    const sip = pilot.sip;
    smokeAt = null;
    if (h?.what !== 'smoke' || !(sip.held.k > 0.9)) return;
    pilot.group.updateMatrixWorld(true);
    smokeAt = { tip: pilot.group.localToWorld(sip.held.tip()), mouth: pilot.group.localToWorld(pilot.seen.mouth.clone()), vel, dir: [Math.sin(f.heading), Math.cos(f.heading)] };
  }
  // Folded away and opened again, as often as you like (freefall.js has the rules; f.fall while it is folded, f.opening while it catches). pack: how far the wing is
  // folded; loose: how far the body has gone from lying under it to falling free (both 0 to 1); swung: the body thrown forward as it catches; nose: how head down
  // you fall; off: seconds since you jumped off something, or null; asked: the button pressed a little too soon, kept a moment; tied: s the camera still goes along with you.
  const fold = { pack: 0, loose: 0, swung: 0, since: 9, nose: 0, wing: 0, dive: 0, wide: 0, fast: {}, off: null, auto: 0, asked: 0, tied: 0, from: null, no: 0 };
  const calmAir = () => Object.assign(fold, { pack: 0, loose: 0, swung: 0, since: 9, nose: 0, wing: 0, dive: 0, wide: 0, fast: {}, off: null, auto: 0, asked: 0, tied: 0, from: null, no: 0 });
  const cue = document.createElement('div');
  cue.className = 'lowcue'; cue.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);color:#fff;font:600 14px system-ui;text-shadow:0 1px 3px #000;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5';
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
  const seat = new THREE.Matrix4();
  let size = null;                                         // the bike's own box, and how far back it is towed on the run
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
    const box = size = bikeBox();
    seat.makeTranslation(-(box.min.x + box.max.x) / 2, -0.97 - box.max.y, -0.6 - (box.min.z + box.max.z) / 2);
  }

  // The run off the ramp (Finn, 2026-12-24, for the story: "all the playability and the animations"). The glider picked up, a few steps down the ramp with
  // the bike rolling behind on its lines, and off the end; the flight itself starts then, where and as fast as it always has. FROM: m behind the launch it starts.
  const FROM = 0.5;
  function start(l) {
    dropWing(); calmAir();
    const s = Math.sin(l.out), c = Math.cos(l.out), ground = d => world.height(l.x + s * (d - FROM), l.z + c * (d - FROM));
    const w = who?.() ?? look();
    wing = gliderMesh(SAILS[l.i % SAILS.length]); pilot = createPilot(w, look()); lines = [lineMesh(), lineMesh()];
    scene.add(shown(wing), pilot.group, ...lines.map(l => shown(l))); shown(pilot.sip.held.mesh);
    sites[l.i].wing.visible = false;                                    // the one that stood there is the one you have
    run = { l, s, c, ground, plan: planRun(ground, pilot.k), t: 0, n: 0 };
    setRider(false); seatBike();
    Object.assign(flare, { up: 0, down: 0 }); Object.assign(weight, { roll: 0, pitch: 0 });
    beep = {};
    camYaw = l.out; swing = tilt = tip = 0;
    camera.getWorldDirection(eyeAt).multiplyScalar(7).add(camera.position);
    cue.style.display = 'block';
    toast(`Clipped in at the ${l.name}, the bike on a line behind.`, 4);
  }
  function runFrame(dt, input) {
    const { plan, l, s, c } = run;
    run.t = Math.min(run.t + dt, plan.T);
    const t = run.t, d = plan.s(t), x = l.x + s * (d - FROM), z = l.z + c * (d - FROM), y = plan.y(t), nose = plan.nose(t);
    while (run.n < plan.strikes.length && plan.strikes[run.n].t <= t) { const at = plan.strikes[run.n++].s - FROM; sound.footstep(at > 2 ? 'wood' : world.surfaceAt(l.x + s * at, l.z + c * at), plan.v(t) > 3); }
    draw(dt, { x, y, z, heading: l.out, nose, bank: 0 }, plan.pose(t), { rolling: plan.v(t) });
    look0(dt, x, y - 1.2, z, l.out, 0, input);
    cue.textContent = `Hang glider · ${l.name}\n${input.pad ? 'Left stick: turn, forward to dive, back to swoop up or slow down' : 'A D turn · W dive · S swoop up or slow down'}`;
    if (t < plan.T) return;
    // The last step: from here it is a flight.
    f = createGlide(l.x + s * 5, l.z + c * 5, world.height(l.x, l.z) + 2.2, l.out);
    f.name = l.name;
    const v = f.v * Math.cos(f.path ?? 0);
    up = { t: 0, plan, nose, s, c, ahead: (d - FROM) - 5, over: y - (f.y + 1.2), quick: plan.v(t) - v, rise: plan.slope + 1, back: y - tow.y };
    run = null;
    thermals.start(f.x, f.z, l.out, sun(), f.y);
    sound.whoosh();
  }
  // Off anything, anywhere, at any height and speed (Finn, 2026-12-24: "You should be able to hang glide from the balloon at any point"): x, y, z where your feet
  // are, heading the way you leap, vx, vy, vz how fast what you leap from is going, name what it is called. You leap, fall a moment and the wing opens by itself;
  // from then on it is a flight like any other. The bike comes with you from wherever it is drawn now. False if you are flying already.
  // A parachute on its back instead (f.chute, flight.js CHUTE): the same fall, then the canopy over you, upright under it with a hand on each toggle, and no folding it up again.
  const canopy = () => { const g = new THREE.Group(), c = wingMesh([0xe9b949, 0xf4efe0, 0x2f7f86, 0xe8743b, 0xf4efe0]); c.visible = true; c.position.y = -0.75; g.add(c); g.userData.chute = c; return g; };
  const toggles = (k, w) => { const P = standing(k); P.feet = P.feet.map((q, i) => [q[0], q[1] + 0.07 + 0.03 * Math.sin(f.t * 1.7 + i * 2), q[2] + (i ? 0.1 : -0.04)]); P.hands = [-1, 1].map(s => [s * 0.3, -0.2 - 0.42 * Math.max(0, -s * w.roll, -w.pitch), 0.13]); return P; };
  const STANDS = 1.85;                                                  // m from the soles up to where the harness hangs
  function jump({ x, y, z, heading, vx = 0, vy = 0, vz = 0, name = 'jump', chute = false }) {
    if (f || run || hf || craft?.on()) return false;
    dropWing(); calmAir();
    const m = bikeMesh(), wind = state.wind ? windAt(state.wind, x, z, 1) : [0, 0], s = Math.sin(heading), c = Math.cos(heading);
    fold.from = { at: m.position.clone().sub(Q.set(x, y + STANDS, z)), q: m.quaternion.clone() };
    if (fold.from.at.length() > 6) fold.from = null;                      // left behind somewhere: it is just there on its lines
    wing = chute ? canopy() : gliderMesh(SAILS[6]); pilot = createPilot(who?.() ?? look(), look()); lines = [lineMesh(), lineMesh()];
    scene.add(shown(wing), pilot.group, ...lines.map(l => shown(l))); shown(pilot.sip.held.mesh);
    setRider(false); seatBike();
    f = createFall({ x, y: y + STANDS - 1.2, z, heading, vx: vx + s * 2.6, vy: vy + 1.9, vz: vz + c * 2.6 }, wind);
    f.name = name; if (chute) { f.chute = true; f.wing = CHUTE; }
    Object.assign(flare, { up: 0, down: 0 }); Object.assign(weight, { roll: 0, pitch: 0 });
    Object.assign(fold, { pack: 1, loose: 1, off: 0, auto: chute ? 0 : 1.1, tied: 2 });        // with a parachute you fall till you ask for it, or have to
    beep = {}; vario = 0; camYaw = heading; swing = tilt = tip = 0;
    camera.getWorldDirection(eyeAt).multiplyScalar(7).add(camera.position); last.set(x, y + STANDS - 1.2, z);
    thermals.start(x, z, heading, sun(), y);
    cue.style.display = 'block'; sound.whoosh();
    return true;
  }
  // The button, and the wing that opens by itself: near the ground, or a second after a jump.
  function folding(dt, input, wind) {
    fold.asked = input.fold ? 0.8 : Math.max(0, fold.asked - dt); fold.no = Math.max(0, fold.no - dt);
    if (f.fall) {
      const late = mustOpen(f, wind, world.height), due = fold.auto > 0 && f.fall.t >= fold.auto;
      if (!late && !due && !(fold.asked && f.fall.t >= FALL.least)) return;
      const fast = Math.hypot(...f.fall.u);
      openWing(f, late); Object.assign(fold, { since: 0, asked: 0, auto: 0, tied: 2.6 });
      sound.unfurl?.(); input.jolt?.(Math.min(1, 0.3 + fast / 60), 0.5, 180);
    } else if (fold.asked && !f.chute && !up && fold.since > 0.55 && flare.up <= 0) {
      fold.asked = 0;
      if (!mayFold(f, wind, world.height)) { fold.no = 2.5; return; }
      foldWing(f, wind); Object.assign(fold, { tied: 2, auto: 0, off: null });
      sound.furl?.(); input.jolt?.(0.2, 0.4, 80);
    }
  }
  // Everything as it is drawn: W where the wing is and how it lies, P the pilot's pose. lying: 0 upright (plumb, whatever the wing does) to 1 flat under it and
  // going with it. rolling: the bike on its wheels behind, at that speed; hung: how far it has swung up under the harness since.
  const E = new THREE.Euler(), WM = new THREE.Matrix4(), IP = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), SW = new THREE.Matrix4(), P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), tow = { y: 0 };
  // How the bike stands at a spot: each wheel a hoop resting on whatever it touches first, so it rolls up onto the ramp's first plank and never through it.
  const RIM = 0.34, hoop = (x, z, s, c, d) => { let top = -Infinity; for (let j = -3; j <= 3; j++) { const e = j * 0.1; top = Math.max(top, world.height(x + s * (d + e), z + c * (d + e)) + Math.sqrt(RIM * RIM - e * e) - RIM); } return top; };
  const wheels = (x, z, s, c) => { const hf = hoop(x, z, s, c, 0.5), hr = hoop(x, z, s, c, -0.5); return { y: (hf + hr) / 2, pitch: Math.atan(hf - hr) }; };
  function draw(dt, W, P, { lying = 0, rolling = null, hung = 1, item = null, down, high, free } = {}) {
    const s = Math.sin(W.heading), c = Math.cos(W.heading), m = bikeMesh(), g = pilot.group;
    wing.position.set(W.x, W.y, W.z); wing.rotation.set(-W.nose, W.heading, W.bank, 'YXZ'); wing.updateMatrix();
    g.position.copy(wing.position); g.rotation.set(-W.nose * lying, W.heading, W.bank * lying, 'YXZ'); g.updateMatrix();
    IP.copy(g.matrix).invert(); WM.multiplyMatrices(IP, wing.matrix);
    // The bike: slung under the wing; towed on its wheels in the run; and, coming in to land, level under you, its wheels where the ground will be.
    M.copy(wing.matrix);
    if (fold.loose > 0) {                                                // falling, it hangs off you on longer lines, and swings about on them
      const k = smooth(fold.loose), t = f.t;
      M.multiply(SW.compose(P1.set(0, -0.26 * k, -0.12 * k), Q1.setFromEuler(E.set(k * (0.12 * Math.sin(t * 2.3) - 0.1), k * 0.12 * Math.sin(t * 1.3), k * 0.16 * Math.sin(t * 1.8 + 1))), S.set(1, 1, 1)));
    }
    M.multiply(seat).decompose(P1, Q1, S);
    if (fold.from) {                                                     // jumped: from where it was lashed, onto its lines
      const k = smooth(fold.off, 0, 1);
      P2.copy(fold.from.at).add(wing.position); P1.lerpVectors(P2, P1, k); Q1.slerpQuaternions(fold.from.q, Q1, k);
      if (k >= 1) fold.from = null;
    }
    let lean = W.bank, pitch = W.nose;
    const behind = -0.95 - size.max.z;
    if (rolling != null || hung < 1) {
      const x = W.x + s * behind, z = W.z + c * behind, on = wheels(x, z, s, c), y = rolling != null ? on.y : Math.max(on.y, W.y - up.back);
      tow.y = y;
      P2.set(x, y, z); Q2.setFromEuler(E.set(rolling != null ? -on.pitch : -0.1, W.heading, 0, 'YXZ'));
      const k = rolling != null ? 0 : hung;
      P2.lerp(P1, k); P2.y = Math.max(P2.y, on.y); Q2.slerp(Q1, k);
      P1.copy(P2); Q1.copy(Q2); lean *= k; pitch *= k;
    }
    if (flare.up > 0) {
      const on = wheels(W.x, W.z, s, c), slope = on.pitch * flare.down;
      P2.set(W.x, W.y - GLIDER.clear - 1.2, W.z); Q2.setFromEuler(E.set(-slope, W.heading, 0, 'YXZ'));
      P1.lerp(P2, flare.up); Q1.slerp(Q2, flare.up); lean *= 1 - flare.up; pitch = pitch * (1 - flare.up) + slope * flare.up;
    }
    Object.assign(bike, { x: P1.x, y: P1.y, z: P1.z, heading: W.heading, lean, pitch, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, onStand: false, foot: 0 });
    const spin = (rolling ?? 0) * dt / 0.02;                            // poseBike turns the wheels by a fiftieth of a second a frame
    poseBike(m, spin ? { ...bike, vx: s * spin, vz: c * spin } : bike);
    m.position.copy(P1); m.quaternion.copy(Q1); m.updateMatrix();
    // Down into the saddle: the hips, hands and feet where the rider's are (bikeMesh.js), so the one who rides away is already sat there.
    let bars = null;
    if (flare.down > 0) {
      const L = m.userData.L, pedal = m.userData.pedals, half = Math.round((bike.crank - Math.PI / 2) / Math.PI) % 2 ? -1 : 1;
      M.multiplyMatrices(IP, m.matrix);
      const at = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(M), hip = at(L.hip[0], L.hip[1], L.hip[2]), neck = at(0, L.shoulder[1], L.shoulder[2]);
      bars = [-1, 1].map(q => at(q * (L.hand[0] - 0.02), L.hand[1] + 0.03, L.hand[2]));
      const feet = [-1, 1].map((q, i) => at(pedal?.[i]?.position.x ?? q * 0.14, L.bb[1] + 0.05, L.bb[2] + q * half * 0.17).toArray());
      P = between(P, { hip: hip.toArray(), lean: Math.atan2(neck.z - hip.z, neck.y - hip.y), yaw: 0, roll: 0, head: 0.1, look: 0, pelvis: 0.6, feet, toe: [0, 0] }, flare.down, 0.1);
    }
    const seen = pilot.pose(P, { wing: WM, down, sit: flare.down, bars, item, dt, high, free, strapped: fold.pack < 0.12 });
    // Folded, the wing itself goes from over you onto your back.
    if (wing.userData.chute) { const o = 1 - fold.pack; wing.userData.chute.scale.set(0.12 + 0.88 * smooth(o, 0.35, 1), 0.3 + 0.7 * smooth(o, 0, 0.5), 0.2 + 0.8 * smooth(o, 0.2, 0.9)); wing.visible = o > 0.02; } else foldMesh(wing, fold.pack);
    if (fold.pack > 0 && !wing.userData.chute) {
      const k = smooth(fold.pack, 0.25, 1);
      M.multiplyMatrices(g.matrix, pilot.chest).multiply(ONBACK).decompose(Q, Q2, S);
      wing.position.lerp(Q, k); wing.quaternion.slerp(Q2, k);
    }
    // Its lines, from the harness to the head tube and the saddle.
    const L = m.userData.L, hold = P2.copy(seen.hip).applyMatrix4(g.matrix), gone = flare.up > 0.6;
    lines.forEach((o, i) => { if (gone) o.visible = false; else o.userData.span(hold, Q.set(...(i ? L.saddle : L.headTop)).applyMatrix4(m.matrix)); });
  }
  function finish(quiet) {
    const left = wing;
    pilot.dispose(); for (const o of lines) { o.geometry.dispose(); o.removeFromParent(); }
    wing = pilot = lines = run = up = null; smokeAt = null;
    sky.stop();
    cue.style.display = 'none';
    Object.assign(bike, { lean: 0, pitch: 0 });
    setRider(true);
    const g = f; f = null;
    if (quiet) return scrap(left);
    const L = log(), wet = world.surfaceAt(g.x, g.z) === 'water', r = wet && world.rescue(g.x, g.z);
    const far = Math.round(Math.hypot(g.x - g.from[0], g.z - g.from[1])), secs = Math.round(g.t), spot = PAD && Math.hypot(g.x - PAD.x, g.z - PAD.z) < 25;
    // Touched down on land, you are on the bike at once, rolling on at the glider's ground speed along its nose (Finn,
    // 2026-12-21: "if you come like coasting into a trail, like you should be able to just continue on the bike with speed").
    // Not into a trunk or a wall: there the bike is stood clear of it, stopped.
    const roll = !wet && !world.blocked(g.x, g.z) ? rollOn(g) : 0;
    putBike(r ? r.x : g.x, r ? r.z : g.z, r ? r.heading ?? g.heading : g.heading);
    if (roll > 0) Object.assign(bike, { vx: Math.sin(g.heading) * roll, vz: Math.cos(g.heading) * roll });
    if (wet || fold.pack > 0 || g.chute) scrap(left);
    else dropped = { mesh: left, x: g.x, z: g.z, heading: g.heading, v: Math.hypot(g.gx ?? 0, g.gz ?? 0), t: 0, y0: left.position.y - world.height(g.x, g.z), nose: -left.rotation.x, bank: left.rotation.z };
    if (g.chute) {
      const J = L.chute ??= { n: 0, high: 0 }, drop = Math.round(g.top - g.y), once = !J.n;
      J.n++; J.high = Math.max(J.high, drop); if (once) { state.caps += 3; sound.caps?.(); }
      toast(`${wet ? 'Down in the water, and swam it all ashore' : roll > 1 ? 'Down on two wheels and rolling' : 'Down'}: ${US.feet(drop)} from the ${g.name}${once ? ' · +3 caps for a first jump' : ''}`, 5);
      landed(roll > 0 ? camYaw : null); return save();
    }
    const first = L.n === (L.para ?? 0), best = far > L.far;
    L.n++; skill('glide'); L.far = Math.max(L.far, far); L.long = Math.max(L.long, secs);
    let pay = (first ? 3 : 0) + (spot ? 3 : 0);
    if (spot) L.spot++;
    if (pay) { state.caps += pay; sound.caps?.(); }
    toast(`${wet ? 'Ditched in the water and swam the lot ashore' : spot ? 'Landed by the helipad in town' : roll > 1 ? `Touched down at ${US.mph(roll)} mph and rode on` : 'Landed'}: ${US.far(far)} from the ${g.name}, ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} in the air, ${US.feet(g.top - g.y)} down${best && !first ? ', your longest glide' : ''}${pay ? ` · +${pay} caps` : ''}.`, 7);
    landed(roll > 0 ? camYaw : null); save();
  }
  // Let go of as you ride on: it balloons, stalls and settles on the grass behind (pilotpose.js letGo), and is gone once you are well away or fly again.
  let dropped = null;
  const scrap = w => { w.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); w.removeFromParent(); };
  function dropWing() { if (dropped) scrap(dropped.mesh); dropped = null; }
  function droppedNow(dt) {
    if (Math.hypot(dropped.x - bike.x, dropped.z - bike.z) > 90) return dropWing();
    if (dropped.still) return;
    const p = letGo(dropped, Math.min(dt, 0.05), world.height);
    dropped.mesh.position.set(p.x, p.y, p.z); dropped.mesh.rotation.set(-p.nose, dropped.heading, p.bank, 'YXZ');
    dropped.still = p.still;
  }
  // The camera: behind and a little above, swung by the right stick. On the ramp and coming in it is lower, nearer and off to one side, so you see
  // yourself under the wing. x, y, z: the glider (its feet, not its wing). air: 0 on the ramp to 1 flying.
  // Falling, and while the wing catches, it goes along with you (`last`: where you were a frame ago) and only its place beside you changes: up behind your shoulders, looking
  // down past you at the ground; then round to exactly where it would be trailing the glider, so it hands over without a jolt.
  const last = new THREE.Vector3(), OFF = new THREE.Vector3(), EYE = new THREE.Vector3(), OFFV = new THREE.Vector3(), EYEV = new THREE.Vector3();
  const spring = (at, v, to, w, dt) => { for (const a of ['x', 'y', 'z']) { v[a] += ((to[a] - at[a]) * w * w - 2 * w * v[a]) * dt; at[a] += v[a] * dt; } };   // there without a kick, whenever it is sent somewhere else
  function look0(dt, x, y, z, heading, air, input) {
    swing += ((input.lookX || 0) * 2.6 - swing) * Math.min(1, dt * 6);
    tilt += ((input.lookY || 0) - tilt) * Math.min(1, dt * 6);
    let turn = heading - swing - camYaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    camYaw += turn * (1 - Math.exp(-2.2 * dt));
    const v = f?.v ?? 0, path = f?.fall ? 0 : f?.path ?? 0, near = Math.max(1 - air, flare.up), mix = (a, b) => a + (b - a) * near;
    const home = flare.down, a = camYaw + 0.62 * (1 - air) - 0.3 * flare.up * air * (1 - home),   // home: over the last half second it comes round to where the chase camera takes over
       sx = Math.sin(a), sz = Math.cos(a), cx = Math.sin(camYaw), cz = Math.cos(camYaw), far = mix(10, air < 1 ? 6 : 6.6 - v / 5 + home * (v / 5 - 0.7)), gx = x - sx * far, gz = z - sz * far;
    // It tips over with a dive and up with a swoop, a little behind the wing, and keeps up with it at speed.
    tip += ((Math.abs(path) > 0.2 ? path - Math.sign(path) * 0.2 : 0) - tip) * (1 - Math.exp(-3 * dt));
    const rate = 5 + 0.35 * Math.max(0, v - GLIDER.fast);
    if (fold.tied > 0) {
      const q = f.fall, down = q ? smooth(-f.vy, 4, 40) : 0;
      OFF.copy(camera.position).sub(last); EYE.copy(eyeAt).sub(last);
      if (q) Q.set(-sx * (6.4 - 2.2 * down), 2.6 + 2.4 * down - tilt * 3, -sz * (6.4 - 2.2 * down));
      else Q.set(gx - x - (f.gx ?? 0) / rate, mix(3.4, 0.75 + 1.15 * home) - tilt * 3 - tip * 8 - f.vy / rate, gz - z - (f.gz ?? 0) / rate);
      spring(OFF, OFFV, Q, 4, dt); last.set(x, y, z); camera.position.copy(last).add(OFF);
      camera.position.y = Math.max(camera.position.y, world.height(camera.position.x, camera.position.z) + 1.2);
      if (q) Q.set(cx * (3 - 1.2 * down), 0.6 - 1.6 * down, cz * (3 - 1.2 * down)); else Q.set(cx * mix(6, 1.2 + 0.8 * home), -0.4 + mix(0, 0.45 + 0.15 * home) + tip * 5, cz * mix(6, 1.2 + 0.8 * home));
      spring(EYE, EYEV, Q, 5, dt); EYE.lerp(Q, (1 - smooth(fold.tied, 0, 0.8)) ** 3); eyeAt.copy(last).add(EYE);
      camera.lookAt(eyeAt);
      return;
    }
    last.set(x, y, z); OFFV.set(0, 0, 0); EYEV.set(0, 0, 0);
    camera.position.lerp(Q.set(gx, Math.max(y + mix(3.4, 0.75 + 1.15 * home) - tilt * 3 - tip * 8, world.height(gx, gz) + 1.2), gz), 1 - Math.exp(-rate * dt));
    Q.set(x + cx * mix(6, 1.2 + 0.8 * home), y - 0.4 + mix(0, 0.45 + 0.15 * home) + tip * 5, z + cz * mix(6, 1.2 + 0.8 * home));
    eyeAt.lerp(Q, 1 - Math.exp(-(7 + 300 * (1 - near) ** 6 + 90 * home) * dt));
    camera.lookAt(eyeAt);
  }
  function frame(dt, input, now) {
    if (run) return runFrame(Math.min(dt, 0.05), input);
    const wind = state.wind ? windAt(state.wind, f.x, f.z, 1) : [0, 0], warm = sun(), step = Math.min(dt, 0.05), ease = (a, b, rate) => a + (b - a) * (1 - Math.exp(-rate * step));
    thermals.step(step, wind, f.x, f.z, warm);
    folding(step, input, wind);
    if (f.fall) stepFall(f, step, input, wind, world.height, world.HALF); else stepOpen(f, step, input, wind, world.height, world.HALF, thermals.lift);
    // The wing: banked, its nose along the way it flies; the bike strapped level under the harness, moving with it. A bank to the right (f.bank > 0) dips
    // the right wing, which is the wing's -x: a positive roll about its nose (it leaned out of every turn until Finn said so, 2026-12-21).
    const W = { x: f.x, y: f.y + 1.2, z: f.z, heading: f.heading, bank: f.bank, nose: -0.04 - 0.008 * (f.v - GLIDER.trim) + f.path * 0.9 };
    // Your weight: thrown to the side you turn, pulled in through the bar to dive and pushed out to slow (pilotpose.js prone).
    const push = Math.max(-1, Math.min(1, input.pitch || 0)), lean = Math.max(-1, Math.min(1, input.roll || 0));
    weight.roll = ease(weight.roll, lean, 5.5); weight.pitch = ease(weight.pitch, push, 4.5);
    stepFlare(flare, step, f.landed ? 0 : f.fall || f.opening && f.path < -0.2 ? Infinity : touchIn(f, world.height, GLIDER.clear));
    if (f.landed) flare.up = flare.down = 1;
    const still = (1 - flare.up) ** 2;
    let P = prone(pilot.k, { roll: weight.roll * still, pitch: weight.pitch * still, t: f.t, v: f.v }), flat = 1, hands = [1, 1], hung = 1, air = 1;
    if (up) {                                                            // just off the ramp: drawn from where the run left it, eased onto the flight
      const t = up.t += step, on = gap(up.ahead, up.quick, t);
      W.x += up.s * on; W.z += up.c * on; W.y = Math.max(W.y + gap(up.over, up.rise, t), world.height(W.x, W.z) + 1.9);
      W.nose += (up.nose - W.nose) * (1 - smooth(t, 0, 1.3));
      P = takeOff(up.plan, t, pilot.k, P); flat = Math.min(1, swungBack(t)); hands = handsDown(t); hung = smooth(t, 0.1, 1.4); air = smooth(t, 0.2, 2.2);
      if (t > 2.3) up = null;
    }
    const loose = freely(step, W);
    let free, lying = flat * (1 - flare.up);
    if (f.chute) { P = toggles(pilot.k, weight); lying = 0; free = [1, 1]; }
    if (loose > 0 || fold.swung > 0) {
      const k = pilot.k;
      let Fp = falling(k, { dive: fold.dive, wide: fold.wide, roll: weight.roll, t: f.t, v: f.fall ? f.v : 0 });
      if (fold.off != null && fold.off < 1.2) Fp = between(leaping(k, fold.off), Fp, smooth(fold.off, 0.35, 1.2));
      const free0 = smooth(fold.loose, 0.25, 0.6), free1 = smooth(fold.loose, 0.15, 0.5);
      const own = P.hands; P = between(between(P, Fp, loose), trailing(k, f.t), 0.8 * fold.swung);
      if (f.chute) { P.hands = Fp.hands.map((h, i) => h.map((v, j) => v + (own[i][j] - v) * (1 - Math.min(1, loose)))); free = [1, 1]; lying = Math.min(1, loose); }
      else { P.hands ??= Fp.hands; free = [free0, free1]; lying *= 1 - 0.75 * fold.swung; }
    }
    if (flare.up > 0) {
      const own = P.hands; W.nose += 0.36 * flare.up; P = between(P, standing(pilot.k), smooth(flare.up), 0.08); P.hands ??= own;   // (hands on the toggles stay there: `standing` has none of its own)
      if (flare.down > 0) free = free?.map(v => v * (1 - Math.min(1, flare.down)));                     // and go to the bars as you sit down
      hands = [Math.min(hands[0], 1 - smooth(flare.up, 0.1, 0.55)), Math.min(hands[1], 1 - smooth(flare.up, 0.3, 0.75))];
    }
    const item = !up && !f.chute && flare.up < 0.05 && !(loose > 0) ? input.hand : null;
    if (held && !up && !f.chute && flare.up < 0.05 && !(loose > 0)) { P.hands = held.hands.map(h => pilot.group.worldToLocal(Q.set(...h)).toArray()); free = [held.k, held.k]; P.look = Math.max(-1, Math.min(1, held.twist)) * held.k; }
    draw(dt, W, P, { lying, hung, item, down: hands, high: 0.6 - 0.2 * flare.up, free });
    heapsNow();
    const falls = f.fall ? Math.hypot(f.v, f.vy) : 0;
    sound.air?.(falls || f.v, { path: falls ? Math.atan2(f.vy, f.v) : f.path, bank: f.bank });
    // The vario: a soft note that quickens and rises the faster the air lifts you.
    const lifted = !f.fall && !f.opening && varioDue(beep, f, step);
    if (lifted) sound.vario?.(lifted);
    smokeNow(item, [Math.sin(f.heading) * f.v, Math.cos(f.heading) * f.v]);
    look0(dt, W.x, W.y - 1.2, W.z, f.heading, air, input);
    vario += (f.vy - vario) * Math.min(1, dt * 3);
    fold.tied = f.fall ? 2.6 : Math.max(0, fold.tied - step);
    const agl = Math.max(0, f.y - GLIDER.clear - world.height(f.x, f.z)), blow = Math.hypot(wind[0], wind[1]);
    const button = input.pad ? 'Circle' : 'Space';
    if (f.fall) cue.textContent = `Free fall · ${US.mph(Math.max(0, -f.vy))} mph down · ${US.feet(agl)} up\n${button}: ${f.chute ? 'open the parachute' : 'pop the glider open'} · ${input.pad ? 'Left stick: turn, forward head first, back spread out' : 'A D turn · W head first · S spread out'}\nIt opens by itself before the ground`;
    else if (f.chute) cue.textContent = `Parachute · ${US.feet(agl)} up · ${US.mph(Math.max(0, -f.vy))} mph down\n${input.pad ? 'Left stick: turn, forward to go faster, back as you touch down' : 'A D turn · W faster · S as you touch down'}`;
    else cue.textContent = `Hang glider · ${US.mph(f.v)} mph · ${US.feet(agl)} up · ${f.path < -0.35 ? 'diving' : f.path > 0.2 ? 'swooping up' : vario >= 0.05 ? 'climbing' : 'sinking'} ${US.climb(vario)}${f.warm > 0.3 ? ' · in a thermal: circle tight' : f.warm < -0.2 ? ' · sinking air' : ''}${f.lift > 0.3 ? ' · ridge lift' : ''} · wind ${US.mph(blow)} mph\n${input.pad ? 'Left stick: turn, forward to dive, back to swoop up or slow down' : 'A D turn · W dive · S swoop up or slow down'} · ☁ a thermal: circle under its cloud\n${input.pad ? 'L3' : 'N V T Y'}: a drag, a drink, a bite · ${fold.no > 0 ? 'Too low to fold it here' : `${button}: fold the glider and fall`}`;
    if (f.landed) finish();
  }
  // Something about how they fall, brought to where it should be with no kick, whenever that changes (`fast` keeps how quickly each is moving).
  const settle = (key, to, w, dt) => { const v = fold.fast[key] = (fold.fast[key] ?? 0) + ((to - fold[key]) * w * w - 2 * w * (fold.fast[key] ?? 0)) * dt; fold[key] = Math.max(0, Math.min(1, fold[key] + v * dt)); };
  // How far they are falling free (0 to 1), and the wing's and the body's tilt while they are.
  function freely(dt, W) {
    fold.since += dt; if (fold.off != null) fold.off += dt;
    const q = f.fall, go = (a, b, up, down) => a < b ? Math.min(b, a + dt / up) : Math.max(b, a - dt / down);
    fold.pack = go(fold.pack, q ? 1 : 0, 0.6, 0.45); settle('loose', q ? 1 : 0, q ? 9 : 5, dt); if (!q && fold.loose < 0.002) fold.loose = 0;
    settle('swung', q ? 0 : caught(fold.since), q ? 7 : 16, dt); if (fold.swung < 1e-3) fold.swung = 0;
    settle('dive', q?.dive ?? 0, 9, dt); settle('wide', q?.wide ?? 0, 9, dt);
    if (q) fold.nose += (0.12 * fold.wide - 1.05 * fold.dive - 0.06 - fold.nose) * (1 - Math.exp(-3.5 * dt)); else if (!fold.loose) fold.nose = 0;
    if (!q) fold.wing += (W.nose - fold.wing) * (fold.loose > 0 ? 1 - Math.exp(-9 * dt) : 1);   // folded, the glide's own tilt stands still
    const k = Math.min(1, fold.loose); W.nose = fold.wing + (fold.nose - fold.wing) * k;
    return k;
  }
  // What is here to do: a launch or the helipad within reach of the stopped bike.
  function here() {
    if (f || run || hf || Math.hypot(bike.vx, bike.vz) > 3) return null;
    const l = LAUNCHES.find(l => Math.hypot(l.x - bike.x, l.z - bike.z) < 6);
    if (l) return { label: `fly the hang glider off the ${l.name}`, go: () => start(l) };
    if (nearParked(bike.x, bike.z)) return { label: 'the helicopter: fly it or send it away', go: () => parkedCard(), card: true };
    if (atPad(bike.x, bike.z) && helifix.grounded(state)) return helifix.buried() ? null : { label: padSay(), go: lookOver };
    if (atPad(bike.x, bike.z)) return bunty?.on() ? { label: bunty.asks(), go: () => bunty.meet(heliCard), card: true, where: 'Bunty' } : { label: `${PAD.name}: take the helicopter up`, go: heliCard };
    return null;
  }
  // Bunty the pilot (skyplay.js joins once it is made): who asks what at the pad, the jobs, and who is aboard. crew: Bunty is out with the helicopter, flying it to you or sat beside you.
  let bunty = null, crew = false;
  const mayFly = () => !call.ruled(state) || call.flies(state);
  const seated = beside => { const b = bunty?.on() && bunty.seat(); if (!b) return; if (hm && b.parent !== hm.body) hm.body.add(b); b.visible = crew; b.position.x = beside ? -0.8 : 0; };
  const atPad = (x, z) => !!PAD && (Math.hypot(PAD.x - x, PAD.z - z) < 6 || padBody.visible && call.byHull(padSpot, x, z));   // by its sign, or anywhere round the helicopter stood on it (helicall.js HULL)
  const nearParked = (x, z) => !!parked && call.byHull(parked, x, z);
  const stood = call.createStood(); let others = [];                  // what stands about and is solid; others: the far stations' own (main.js)
  // Grounded, in a story game (helifix.js): what is wrong and how much of the island is still to see, or, that done, the mending.
  const padSay = () => helifix.ready(state, seen()) ? 'fix the helicopter' : `look over the helicopter (chart ${helifix.percent(seen())}% of ${helifix.needed}%)`;
  function lookOver() {
    if (!helifix.ready(state, seen())) { log().looked = 1; save(); return tell("The helicopter won't fly yet", helifix.why(seen())); }
    mend({ at: [padSpot.x, padSpot.z], stand: helifix.standBy(padSpot), J: helifix.JOB }, () => { helifix.fix(state); call.unlock(state); save(); });
  }
  // bring: on foot, the bike comes to you first, to go aboard.
  function heliCard(bring = () => true) {
    const fly = homing ? (homing.to === 'you' ? { label: 'It is out on a call', note: 'On its way to where you rang from', go() {} } : { label: 'It is on its way', note: 'Flying itself back here now', go() {} }) : parked
      ? { label: 'Fly it yourself', note: `It's parked where you left it, ${US.far(Math.hypot(parked.x - PAD.x, parked.z - PAD.z))} off`, go() { toast('The helicopter is out where you set it down: fly it from there.', 4); } }
      : { label: 'Fly it yourself', note: 'The left stick flies it, R2 climbs, L2 comes down; set down anywhere dry and get out', go() { if (bring()) heliStart(); } };
    menu(bunty?.on() ? `${PAD.name}: Bunty, and the helicopter` : `${PAD.name}: the helicopter`, [...(bunty?.on() ? bunty.rows(bring, !homing && !parked) : []), ...(mayFly() || homing || parked ? [fly] : []), ...(parked ? [{ label: 'Have it fly back here', note: 'It comes by itself and sets down on the pad', go: sendHome }] : []), ...[...LAUNCHES].sort((a, b) => world.height(b.x, b.z) - world.height(a.x, a.z)).map(l => ({
      label: `Fly up to the ${l.name}`, note: `${US.feet(world.height(l.x, l.z) - world.height(PAD.x, PAD.z))} over town, the bike on the skid rack. A glider waits at the ramp`,
      go() { if (!bring()) return; putBike(l.x, l.z, l.out); save(); setTimeout(() => toast(`The helicopter set you down at the ${l.name} and went back for the next lot.`, 6), 300); },
    }))]);
  }
  // Parked where you set it down: fly it on, or leave it behind (Finn, 2026-12-22). bring: on foot, the bike comes to you first, to go aboard.
  function parkedCard(bring = () => true) {
    menu('The helicopter', [{ label: 'Fly it', note: 'You and the bike, from here', go: () => { if (bring()) heliStart(); } },
      ...(bunty?.on() ? bunty.rows(bring, true, true) : []),
      { label: 'Send it away', note: PAD ? `It flies itself home to the ${PAD.name} and waits there` : 'Back over the water it goes. Call it whenever you want it', go: sendHome }]);
  }
  function sendHome() {
    if (homing) { if (homing.to === 'home') return; }
    else if (parked) homing = createHeli(parked.x, parked.z, parked.y, parked.heading);
    else return;
    parked = null;
    seated(false);
    homing.to = 'home';
    if (!PAD) homing.exit = call.edgeFrom(homing.x, homing.z);
    toast(PAD ? `Off it goes, back to the ${PAD.name}. It knows the way.` : 'Off it goes, back over the water. Call it whenever you want it.', 5);
  }
  // ---- Called on the phone (helicall.js): it flies in from its pad, or off the sea on an island with none, and sets down near you. ----
  const callable = () => call.callable(state);
  // How the phone puts it: { label, note, go } for the call, and one to send it off while it is out. at: where you stand.
  function phoneRows(at, rang = () => {}) {
    if (!callable() && bunty?.rings() && !parked && !homing) return hf || f || run ? [] : bunty.phone();
    if (!callable() && !(bunty?.on() && (parked || homing))) return helifix.grounded(state) && (log().looked || helifix.ready(state, seen())) ? [{ label: 'The helicopter: grounded', note: helifix.ready(state, seen()) ? `Fix it at the ${PAD.name} and it comes when you call` : `It takes ${helifix.needed}% of the island on the chart, and you have ${helifix.percent(seen())}%`, go() {} }] : [];
    if (hf || f || run) return [];
    const coming = homing?.to === 'you', d = parked && Math.hypot(parked.x - at.x, parked.z - at.z), here = parked && d < call.CALL.near;
    const out = [];
    if (coming) out.push({ label: 'The helicopter is on its way', note: `About ${call.eta(homing, spot)} s. It sets down ${US.feet(Math.hypot(spot.x - at.x, spot.z - at.z))} ${compass(spot.x - at.x, spot.z - at.z)} of you`, go() {} });
    else if (here) out.push({ label: 'The helicopter is right here', note: `${US.feet(d)} ${compass(parked.x - at.x, parked.z - at.z)}. Go up to it to fly`, go() {} });
    else out.push({ label: 'Call the helicopter', note: 'It flies to you and sets down close by, wherever you are. Fly out, then send it away', go: () => { if (summon(at)) rang(); } });
    if (coming || parked) out.push({ label: coming ? 'Never mind, send it back' : 'Send the helicopter away', note: PAD ? `It goes home to the ${PAD.name}` : 'It goes back over the water', go: () => { rang(); sendHome(); } });
    return out;
  }
  let spot = null, ringing = null, sinceAim = 0;
  const people = () => [[bike.x, bike.z], ...(afoot() ? [[afoot().x, afoot().z]] : [])];
  function summon(at) {
    const to = call.landing(at.x, at.z, people());
    if (!to) { toast('Nowhere near you to set down. Get to some open ground and call again.', 5); return false; }
    spot = to; ringing = at; sinceAim = 0;
    const fresh = !homing && !parked;                                   // (from the pad or off the sea: only then may somebody be in it, helicat.js)
    if (homing) homing.exit = null;                                     // turned round on its way home
    else { homing = call.setOff(parked ?? padSpot, spot); if (homing.onGround) spin = parked ? spin : 0.1; else spin = 1; parked = null; }
    homing.to = 'you';
    if (!hm) { hm = heliMesh(); scene.add(shown(hm.body)); shown(hm.rotor); shown(hm.tail); }
    if (fresh) { kitty.called(hm.body); crew = !!bunty?.on() && !kitty.aboard(); }   // the cat has it to itself
    seated(false);
    if (hm.pilot) hm.pilot.visible = false;
    if (padBody) padBody.visible = false;
    toast(`${crew ? "Bunty's" : "The helicopter's"} on ${crew ? 'the' : 'its'} way: about ${call.eta(homing, spot)} seconds. It'll set down ${US.feet(Math.hypot(spot.x - at.x, spot.z - at.z))} ${compass(spot.x - at.x, spot.z - at.z)} of you.`, 6);
    return true;
  }
  // You have moved on since you rang: it comes to where you are now, unless it is already coming down.
  function follow(dt) {
    const at = afoot() ?? bike;
    if ((sinceAim += dt) < 1.5 || Math.hypot(homing.x - spot.x, homing.z - spot.z) < 40 || Math.hypot(at.x - ringing.x, at.z - ringing.z) < call.CALL.moved) return;
    sinceAim = 0; ringing = { x: at.x, z: at.z };
    const to = call.landing(at.x, at.z, people());
    if (!to) return;
    spot = to;
    if (Math.hypot(homing.x - spot.x, homing.z - spot.z) > call.CALL.far + 300) homing = Object.assign(call.setOff({ ...homing }, spot), { to: 'you' });   // carried far off (a train, the map): it catches up
  }
  // ---- Flying the helicopter yourself (flight.js stepHeli). You sit in the bubble, the bike rides on the carrier outboard of
  // the right skid. Set down on dry land and stopped, the action button gets you out with the bike beside it; it stays
  // parked there (a 🚁 on the maps) to fly again, and is flown back to the pad once you are 700 m from it. ----
  let hf = null, hm = null, parked = null, homing = null, spin = 0, spinAng = 0;
  const heliSeat = new THREE.Matrix4(), kitty = createHeliCat({ sound });
  shownBody(() => pilot?.me);
  function heliStart() {
    const from = parked ?? padSpot;
    if (!from || homing || hf) return false;
    if (!parked) crew = false;                                         // off the pad: Bunty stays there
    if (!hm) { hm = heliMesh(); scene.add(shown(hm.body)); shown(hm.rotor); shown(hm.tail); }
    hm.pilot?.removeFromParent(); hm.pilot = heliPilot(look()); hm.body.add(hm.pilot);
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
    seated(true); bunty?.up?.(crew);
    toast('In the pilot\'s seat, the bike on the carrier. Climb to lift off.', 5);
    return true;
  }
  function heliPlace() {
    hm.body.position.set(hf.x, hf.y, hf.z);
    tilted(hf, 1);
    hm.body.updateMatrix();
    M.multiplyMatrices(hm.body.matrix, heliSeat);
    Object.assign(bike, { x: M.elements[12], z: M.elements[14], y: M.elements[13], heading: hf.heading, lean: hf.bank, pitch: -hf.pitch, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, onStand: false, foot: 0 });
    const m = bikeMesh();
    poseBike(m, bike);
    M.decompose(m.position, m.quaternion, S);
  }
  const room = createRoom(camera), ground = (x, z) => Math.max(landUnder(x, (hf?.y ?? 1e9) + 0.1, z), bunty?.deck?.(x, z) ?? -Infinity);   // a raft is something to land on
  let far = 0, high = 0, sunk = 0;                                   // the camera stood off for something on a rope
  function heliFrame(dt, input) {
    dt = Math.min(dt, 0.05);
    stepHeli(hf, dt, { pitch: input.pitch, roll: input.roll, up: input.up }, ground, world.HALF);
    slip(hf, dt, ground(hf.x, hf.z));                   // under a deck it slides out, and doesn't jump up on top of it (viewroom.js)
    bunty?.fly(dt, hf, !!input.seeds);
    heliPlace();
    spin = Math.min(1, spin + dt / 2);
    spun(dt, hf);
    // The camera: behind and above, swung by the right stick, a little farther back the faster it goes.
    swing += ((input.lookX || 0) * 2.6 - swing) * Math.min(1, dt * 6);
    tilt += ((input.lookY || 0) - tilt) * Math.min(1, dt * 6);
    let turn = hf.heading - swing - camYaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    camYaw += turn * (1 - Math.exp(-2.5 * dt));
    const V = bunty?.view?.(hf), e1 = 1 - Math.exp(-1.6 * dt); far += ((V?.back ?? 0) - far) * e1; high += ((V?.up ?? 0) - high) * e1; sunk += ((V?.down ?? 0) - sunk) * e1;
    const back = 13 + far + hf.v * 0.12, cx = Math.sin(camYaw), cz = Math.cos(camYaw), gx = hf.x - cx * back, gz = hf.z - cz * back;
    tip += ((hf.pitch < -0.24 ? hf.pitch + 0.24 : Math.max(0, hf.pitch)) - tip) * (1 - Math.exp(-3 * dt));
    P1.set(hf.x, hf.y + 2, hf.z); room.begin(P1);
    const up = hf.y + 4.5 + high - tilt * 4 - tip * 9;
    camera.position.lerp(Q.set(gx, Math.max(up, landUnder(gx, up, gz) + 1.5), gz), 1 - Math.exp(-5 * dt));
    room.end(dt, P1, 3.5);
    camera.lookAt(hf.x + cx * 8, hf.y + 1.2 - sunk + tip * 7, hf.z + cz * 8);
    const agl = Math.max(0, hf.y - ground(hf.x, hf.z)), raft = bunty?.deck?.(hf.x, hf.z) > -Infinity, wet = !raft && world.surfaceAt(hf.x, hf.z) === 'water';
    const out = hf.onGround && Math.abs(hf.v) < 1.5 ? (raft ? 'On the raft' : wet ? 'On the water: find dry ground to get out' : `${input.pad ? 'Triangle or d-pad' : 'Enter'}: get out with the bike`) : '';
    cue.textContent = `Helicopter · ${US.mph(Math.abs(hf.v))} mph · ${hf.onGround ? 'on the ground' : `${US.feet(agl)} up`}${hf.vy > HELI.climb + 1 ? ' · swooping up' : hf.vy > 0.3 ? ' · climbing' : hf.vy < -HELI.sink - 1 ? ' · diving' : hf.vy < -0.3 ? ' · coming down' : ''}${out ? ' · ' + out : ''}\n${input.pad ? document.body.classList.contains('aiming') ? 'Left stick: forward, back, turn · R1 climb · L1 down' : 'Left stick: forward, back, turn · R2 climb · L2 down' : 'W S forward and back · A D turn · Space climb · Shift down'} · ${input.pad ? 'L2 and forward: dive · R2 and back: swoop up' : 'Shift + W dive · Space + S swoop up'}${bunty ? ` · ${input.pad ? '□' : 'F'} drops seeds` : ''} · let go to hover`;
  }
  // The action button in the helicopter: out with the bike, if it is sat on dry land and stopped.
  function heliOut() {
    if (!hf.onGround || Math.abs(hf.v) > 1.5) return toast(hf.onGround ? 'Let it stop first.' : 'Set it down first: L2 or Shift brings it down.', 3);
    if (world.surfaceAt(hf.x, hf.z) === 'water') return toast('Not on the water: find dry ground.', 3);
    const g = hf; hf = null; bunty?.down?.();
    parked = { x: g.x, y: g.y, z: g.z, heading: g.heading };
    hm.pilot.visible = false;
    cue.style.display = 'none';
    Object.assign(bike, { lean: 0, pitch: 0 });
    setRider(true);
    // The bike goes down beside the carrier, on the helicopter's right, facing the way it does.
    const rx = -Math.cos(g.heading), rz = Math.sin(g.heading);
    putBike(g.x + rx * 3.2, g.z + rz * 3.2, g.heading);
    const far = Math.round(Math.hypot(g.x - g.from[0], g.z - g.from[1]));
    const L = log(); L.heli = (L.heli ?? 0) + 1; skill('heli');
    if (L.heli === 1) { state.caps += 2; sound.caps?.(); }
    toast(`Set down ${US.far(far)} from where you took off${L.heli === 1 ? ' · +2 caps for a first flight' : ''}. It's parked here to fly again, or to send home.`, 7);
    landed(); save();
  }
  // Taken somewhere else in the air (fast travel, the train): it goes back to the pad.
  function heliAway() {
    hf = null; parked = null; spin = 0; crew = false; bunty?.down?.(); hm?.turn(0, 0); sound.rotor?.(0);
    if (hm) hm.body.visible = false;
    kitty.gone();
    if (padBody) padBody.visible = true;
    cue.style.display = 'none';
    Object.assign(bike, { lean: 0, pitch: 0 });
    setRider(true);
  }
  // The rotors going round, heard and felt: the beat of the blades by how far off it is, and the wash along the ground under it.
  function spun(dt, at) {
    spinAng += dt * (1 + 23 * spin * spin);
    hm.turn(spinAng, spin, performance.now() / 1000);
    kitty.frame(dt, at, hf ? null : afoot() ?? bike);
    const d = Q.set(at.x, at.y + 2, at.z).distanceTo(camera.position), e = camera.matrixWorld.elements;
    sound.rotor?.(spin, d, ((at.x - camera.position.x) * e[0] + (at.z - camera.position.z) * e[2]) / Math.max(8, d));
    wash.step(dt, d < 260 ? at : null, spin, snow());
  }
  const wash = createWash(scene, world, light);
  // How it sits: as it flies, easing onto the lie of the ground as the skids take the weight. slow: how much of a nose-up it is braking with.
  let slow = 0, lastV = 0, lain = null;
  function tilted(h, k = 1) {
    if (!lain || Math.hypot(lain.x - h.x, lain.z - h.z) > 0.3 || Math.abs(lain.heading - h.heading) > 0.05) lain = { x: h.x, z: h.z, heading: h.heading, ...call.lie(h.x, h.z, h.heading) };
    const down = Math.max(0, Math.min(1, 1 - (h.y - world.height(h.x, h.z)) / 0.5)) * k, cap = v => Math.max(-0.35, Math.min(0.35, v));
    hm.body.position.set(h.x, h.y, h.z);
    hm.body.rotation.set(-((h.pitch || 0) + slow) * (1 - down) - cap(lain.pitch) * down, h.heading, (h.bank || 0) * (1 - down) + cap(lain.roll) * down, 'YXZ');
  }
  // Flying with nobody aboard, in to you or away: the rotor winds up first, then over the trees and down.
  function homeFrame(dt) {
    dt = Math.min(dt, 0.05);
    spin = Math.min(1, spin + dt / 3);
    const at = afoot() ?? bike, coming = homing.to === 'you';
    if (coming) follow(dt);
    let there = false;
    if (spin > 0.8) there = coming ? call.flyIn(homing, dt, spot, people()) : PAD ? flyHome(homing, dt, padSpot, world.height, world.HALF) : call.flyOff(homing, dt, homing.exit, at.x, at.z);
    slow += (Math.max(0, Math.min(0.3, (lastV - homing.v) / dt * 0.03)) - slow) * Math.min(1, dt * 2.5); lastV = homing.v;
    if (there && coming) {
      parked = { x: homing.x, y: homing.y, z: homing.z, heading: homing.heading };
      homing = null; slow = 0;
      const d = Math.hypot(parked.x - at.x, parked.z - at.z);
      toast(`The helicopter's down, ${US.feet(d)} ${compass(parked.x - at.x, parked.z - at.z)} of you. Go up to it to fly out.`, 7);
      return;
    }
    if (there) { homing = null; slow = 0; kitty.gone(); crew = false; hm.body.visible = false; sound.rotor?.(0); if (padBody) padBody.visible = true; return; }
    if (homing.waits && !homing.said) { homing.said = 1; toast('Step back and give it some room to land.', 4); }
    hm.body.visible = Math.hypot(homing.x - camera.position.x, homing.z - camera.position.z) < 700;
    tilted(homing);
    spun(dt, homing);
  }
  // The sites near the bike are shown, the rotor idles; a parked helicopter spins down, and goes home when you're far off.
  function step(dt, now) {
    for (const s of sites) if (!(s.g.visible = Math.hypot(s.l.x - bike.x, s.l.z - bike.z) < 500)) s.wing.visible = true;   // another waiting, by the time you are back
    if (dropped) droppedNow(dt);
    if (heli) {
      heli.visible = Math.hypot(PAD.x - bike.x, PAD.z - bike.z) < 500;
      const down = helifix.grounded(state);
      broke.visible = down;
      padHeli.rotor.rotation.z = down ? 0.1 : 0; padHeli.cowl.visible = !down;
      if (down) { if (!log().told && helifix.ready(state, seen())) { log().told = 1; save(); tell('Enough of the island on the chart', `The helicopter at the ${PAD.name} can be fixed now. Go and see to it whenever you like.`); } }
      else if (heli.visible) padHeli.turn(now / 1000 * 2.2, 0.1);
    }
    if (homing) homeFrame(dt);
    stood([...others, ...(padBody?.visible ? [padSpot] : []), ...(parked ? [parked] : [])]);
    if (parked && hm) {
      const d = Math.min(...people().map(p => Math.hypot(parked.x - p[0], parked.z - p[1])));   // from you, or from your bike
      if (d > 700) { parked = null; kitty.gone(); crew = false; hm.body.visible = false; sound.rotor?.(0); if (padBody) padBody.visible = true; return; }
      hm.body.visible = d < 500;
      spin = Math.max(0.1, spin - dt / 8);
      tilted(parked); spun(dt, parked);
    }
  }
  // Shooting in the air (mounted.js): under the glider both hands leave the bar and the harness holds you; from the helicopter, out of the open door on your own side.
  let held = null, craft = null;
  const mount = () => f && !f.chute && !run && !up && !f.fall && !f.landed && flare.up <= 0 ? { kind: 'glider', facing: f.heading, speed: f.v, look: to => { camYaw = to; }, eye: v => pilot.group.localToWorld(v.copy(pilot.seen.mouth)).setY(v.y + 0.1), hold: H => { held = H; pilot.group.visible = !H?.first; } }
    : hf ? { kind: 'heli', facing: hf.heading, speed: hf.v, look: to => { camYaw = to; }, eye: v => hm.body.localToWorld(v.set(1.3, 1.85, 0.8)) } : null;
  return {
    // Another way of flying (planes.js) goes through here, so whatever asks whether you are in the air knows it of that too.
    craft(c) { craft = c; },
    mount, sky, on: () => !!f || !!run || !!hf || !!craft?.on(), frame: (dt, input, now) => craft?.on() ? craft.frame(dt, input, now) : hf ? heliFrame(dt, input) : frame(dt, input, now), smokeAt: () => smokeAt, here: () => craft?.on() ? null : here() ?? craft?.here() ?? null, world(dt, now) { step(dt, now); craft?.world(dt, now); },
    jump, gliding: () => !!f || !!run, falling: () => !!f?.fall,
    abandon() { if (f || run) finish(true); if (hf) heliAway(); craft?.abandon(); },
    action() { if (craft?.on()) craft.action(); else if (hf) heliOut(); },
    hide() { cue.style.display = 'none'; craft?.hide(); }, show() { if (f || run || hf) cue.style.display = 'block'; craft?.show(); },
    launches: () => LAUNCHES, pad: () => PAD, glide: () => f,   // glide: the flight itself, for poking at from the console
    join: b => { bunty = b; }, bike: () => bike, body: () => hm?.body, heli: () => hf, crew: () => crew, take: heliStart, heliCard,   // skyplay.js
    grounded: () => helifix.grounded(state), padSay, lookOver,
    // What the maps and the mission book say of it while it is grounded: nothing until you have been to look, or it can be fixed.
    toFix: () => !helifix.grounded(state) ? null : helifix.ready(state, seen()) ? { ready: true } : log().looked ? { got: helifix.percent(seen()), need: helifix.needed } : null,
    parked: () => parked, atPad, nearParked, others(list) { others = list; }, parkedCard, homing: () => homing, kitty, phoneRows, summon, sendHome, spot: () => spot,
    // In the air, a cloud on the maps over each thermal that has grown.
    marks: () => thermals.list.filter(t => thermals.grown(t) > 0.3).map(t => ({ x: t.x, z: t.z, color: '#8fb8de', icon: '☁️', kind: 'places', label: 'a thermal: circle under the cloud' })),
    thermals: () => thermals.list,
  };
}
