// Boating (boats.js has the rules): the canoes on the banks, your boat on the water with the bike laid in it and you
// paddling, the sailboats going round their lakes, and sailing one. main.js runs a frame of it instead of riding while
// you are afloat, and gives it the bike, so the bike stays where you are (the sun, the ground and the map follow it).
// Frame rate: each boat is a handful of meshes (a hull, its seats, a paddler or a sail), the sailboats move along their
// marks with no search, and the shore is looked for only a few times a second.
import { shown } from './showing.js';
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { BOATS, ORU, stepBoat, sailing, windSide, launches, fleet, landing, putIn, putNow, afloat } from './boats.js';
import { pieceAt, bankNear, WATER } from './fishing.js';
import { withYou } from './athome.js';
import { windAt } from './wind.js';
import { CLOTH } from './apparel.js';
import { hat } from './riderMesh.js';
import { makeSipArm } from './handheld.js';
import * as US from './units.js';
import { bakeFlat } from './partMesh.js';

const mats = {};
const mat = (c, two = false) => mats[c + (two ? 'd' : '')] ??= new THREE.MeshLambertMaterial({ color: c, side: two ? THREE.DoubleSide : THREE.FrontSide });
// Sailcloth lets the light through: lit from behind it still glows, not grey.
const cloth = () => mats.cloth ??= new THREE.MeshLambertMaterial({ color: 0xf3ecd8, emissive: 0x5a564c, side: THREE.DoubleSide });

// A hull: sections along its length, each a U from one gunwale under the keel to the other, closing to a stem at each end
// and rising there (sheer). Open on top, drawn both sides. v: how deep the U is (round 1, flatter less); chine: a harder
// turn of the bilge (the Oru's folded panels).
export function hullGeo(len, beam, depth, sheer, { chine = 0, n = 14, m = 8 } = {}) {
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n * 2 - 1, half = beam / 2 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.2)), top = depth * 0.62 + sheer * u * u, keel = -depth * 0.38 * (1 - 0.35 * u * u);
    for (let j = 0; j <= m; j++) {
      const a = (j / m - 0.5) * Math.PI, s = Math.sin(a), c = Math.cos(a);
      const xx = half * (chine ? Math.sign(s) * Math.min(1, Math.abs(s) * (1 + chine)) : s), yy = keel + (top - keel) * (1 - (chine ? Math.min(1, c * (1 + chine * 0.5)) : c));
      pos.push(xx, yy, u * len / 2);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// The pond is one flat sheet that runs straight through a hull (Finn, 2026-12-21: "there's water in the bottom of the canoe").
// So a hull afloat has a lid from gunwale to gunwale that is never seen but sets the depth: drawn after everything solid (the
// inside of the hull, the bike, you) and just before the water, it keeps the water out of whatever is looked at through it.
const LID = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide });
export function keepDry(g, hull, m = 8) {
  const p = hull.geometry.attributes.position, pos = [], idx = [], rows = p.count / (m + 1);
  for (let i = 0; i < rows; i++) for (const j of [0, m]) { const k = i * (m + 1) + j; pos.push(p.getX(k), p.getY(k), p.getZ(k)); }
  for (let i = 0; i < rows - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const lid = new THREE.Mesh(geo, LID);
  lid.renderOrder = -0.2;             // after the sky's things (sky.js), before the water (0)
  g.add(lid);
}
const add = (g, geo, c, at = [0, 0, 0], turn = [0, 0, 0], two = false) => { const o = new THREE.Mesh(geo, mat(c, two)); o.position.set(...at); o.rotation.set(...turn); o.castShadow = true; g.add(o); return o; };
// A canoe: a 16 ft Old Town, forest green, with ash seats and thwarts.
// wet: it is going on the water (the ones on the banks need no lid).
export function canoeMesh(wet = false, color = 0x2f6b3a) {
  const g = new THREE.Group(), K = BOATS.canoe;
  const hull = add(g, hullGeo(K.len, K.beam, 0.36, 0.2), color, [0, 0, 0], [0, 0, 0], true);
  if (wet) keepDry(g, hull);
  for (const [z, w, y] of [[-1.75, 0.62, 0.12], [1.85, 0.5, 0.12], [0.1, 0.84, 0.2], [-0.9, 0.8, 0.19], [1.0, 0.78, 0.19]]) add(g, new THREE.BoxGeometry(w, 0.03, z === -1.75 || z === 1.85 ? 0.26 : 0.06), 0x9a7a52, [0, y, z]);
  return bakeFlat(g, o => o !== hull);
}
// The Oru Inlet: white folded panels, a grey deck fore and aft round the cockpit.
function oruMesh() {
  const g = new THREE.Group(), K = BOATS.oru;
  keepDry(g, add(g, hullGeo(K.len, K.beam, 0.3, 0.06, { chine: 0.6, n: 10, m: 6 }), 0xf1f1ec, [0, 0, 0], [0, 0, 0], true), 6);
  add(g, new THREE.BoxGeometry(0.5, 0.025, 0.95), 0x50565c, [0, 0.19, 0.95]);
  add(g, new THREE.BoxGeometry(0.46, 0.025, 0.55), 0x50565c, [0, 0.19, -1.05]);
  add(g, new THREE.BoxGeometry(0.6, 0.03, 0.04), 0xf08a24, [0, 0.2, 0.47]);          // the orange cockpit rim
  add(g, new THREE.BoxGeometry(0.42, 0.06, 0.3), 0x2b2f33, [0, 0.08, -0.25]);        // the seat
  return g;
}
// Your legs, for the two boats you can see them in: from the hips at (0, y, z) over a knee to the feet. [legs, skin, shoe] colors.
function legsIn(g, z, knee, foot, [cloth, skin, shoe]) {
  for (const s of [-1, 1]) {
    const pts = [[s * 0.1, 0.12, z], [s * knee[0], knee[1], knee[2]], [s * foot[0], foot[1], foot[2]]].map(p => new THREE.Vector3(...p));
    for (const [i, r, c] of [[0, 0.075, cloth], [1, 0.05, skin]]) { const d = pts[i + 1].clone().sub(pts[i]), o = add(g, new THREE.CylinderGeometry(r * 0.8, r, d.length(), 7), c, pts[i].clone().add(pts[i + 1]).multiplyScalar(0.5).toArray()); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
    add(g, new THREE.BoxGeometry(0.09, 0.22, 0.08), shoe, [s * foot[0], foot[1] + 0.05, foot[2] + 0.05], [0.35, 0, 0]);
  }
}
const ringGeo = (R, r, sx = 1, sz = 1, rise = 0) => { const g = new THREE.TorusGeometry(R, r, 8, 22).rotateX(Math.PI / 2).scale(sx, 1, sz), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getZ(i) / (R * sz); p.setY(i, p.getY(i) + rise * u * u); } g.computeVertexNormals(); return g; };
// The packraft: one fat tube round, up a little at the ends, a floor, a back to lean on.
function raftMesh(legs) {
  const g = new THREE.Group(), K = BOATS.raft, hull = add(g, hullGeo(K.len * 0.82, K.beam * 0.78, 0.3, 0.05), 0x2f3a40, [0, 0.06, 0], [0, 0, 0], true); keepDry(g, hull);
  add(g, ringGeo(0.35, 0.14, 1, 2.75, 0.09), 0xd9772b, [0, 0.12, 0]); add(g, new THREE.BoxGeometry(0.44, 0.3, 0.12), 0x2f6f73, [0, 0.26, -0.66], [-0.2, 0, 0]);
  for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.02, 0.012, 1.2), 0x26302f, [s * 0.35, 0.262, 0]);
  legsIn(g, -0.3, [0.17, 0.34, 0.12], [0.14, 0.1, 0.42], legs); return bakeFlat(g, o => o !== hull && o.material.colorWrite !== false);
}
// The tube, off a truck: black, a patch on it. legs: whose are over the edge, or null for the bike's.
function tubeMesh(legs) {
  const g = new THREE.Group(); add(g, ringGeo(0.4, 0.17), 0x24272b, [0, 0.12, 0]); add(g, new THREE.BoxGeometry(0.13, 0.012, 0.09), 0xb0452f, [0.38, 0.288, 0.1]); add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.07, 6), 0xb59a5a, [-0.27, 0.17, 0.05], [0, 0, 0.9]);
  if (legs) legsIn(g, -0.05, [0.17, 0.43, 0.34], [0.2, 0.12, 0.68], legs); return bakeFlat(g);
}
const TOW = -2.25;                                       // the bike's tube, behind yours on a bit of line
// A daysailer: a white hull with a coloured stripe, mast, boom, a cream main and jib, and its skipper at the tiller.
function sailMesh(S) {
  const g = new THREE.Group(), K = BOATS.sail;
  keepDry(g, add(g, hullGeo(K.len, K.beam, 0.62, 0.12, { n: 12 }), S.hull, [0, 0, 0], [0, 0, 0], true));
  add(g, new THREE.BoxGeometry(K.beam * 0.62, 0.04, K.len * 0.42), S.trim, [0, 0.36, 0.85]);   // the foredeck
  add(g, new THREE.BoxGeometry(0.3, 0.05, 0.9), 0x9a7a52, [0.45, 0.18, -1.2]); add(g, new THREE.BoxGeometry(0.3, 0.05, 0.9), 0x9a7a52, [-0.45, 0.18, -1.2]);
  add(g, new THREE.CylinderGeometry(0.035, 0.045, 6.2, 6), 0xc8ccd0, [0, 3.4, 0.6]);
  const boom = new THREE.Group(); boom.position.set(0, 1.05, 0.6); g.add(boom);
  add(boom, new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6), 0xc8ccd0, [0, 0, -1.25], [Math.PI / 2, 0, 0]);
  const tri = (a, b, c) => { const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); t.computeVertexNormals(); return t; };
  add(boom, tri([0, 0.05, 0], [0, 5.3, 0], [0, 0.05, -2.45]), 0xf3ecd8, [0, 0, 0], [0, 0, 0], true).material = cloth();      // the mainsail, on the boom
  const jib = new THREE.Group(); jib.position.set(0, 0.45, 2.15); g.add(jib);
  add(jib, tri([0, 0, 0], [0, 4.6, -1.5], [0, 0.35, -1.55]), 0xf3ecd8, [0, 0, 0], [0, 0, 0], true).material = cloth();
  add(g, new THREE.BoxGeometry(0.04, 0.6, 0.35), 0x9a7a52, [0, -0.1, -K.len / 2 + 0.05]);                  // the rudder
  bakeFlat(g, o => o.parent === g);
  // Laid up for the winter: the sails off, a canvas cover over the boom down to the gunwales, two stands under the hull.
  const winter = new THREE.Group(), roof = [];
  for (const s of [-1, 1]) roof.push([[0, 1.12, 0.7], [0, 1.12, -2.1], [s * 0.86, 0.36, -1.75]], [[0, 1.12, 0.7], [s * 0.86, 0.36, -1.75], [s * 0.88, 0.36, 0.5]]);
  const canvas = new THREE.BufferGeometry(); canvas.setAttribute('position', new THREE.Float32BufferAttribute(roof.flat(2), 3)); canvas.computeVertexNormals();
  add(winter, canvas, 0x5f7a6a, [0, 0, 0], [0, 0, 0], true);
  for (const z of [-1.1, 1.1]) add(winter, new THREE.BoxGeometry(1.5, 0.14, 0.16), 0x6b5236, [0, -0.3, z]);
  for (const z of [-1.1, 1.1]) for (const s of [-1, 1]) add(winter, new THREE.BoxGeometry(0.1, 0.62, 0.12), 0x6b5236, [s * 0.68, -0.05, z], [0, 0, -s * 0.18]);
  winter.visible = false; g.add(winter);
  const skipper = person(S.look ?? [0x2f5d8a, 0x3a3f46, 0xe0b090, 0x6b4a2a, 0xf2efe6], 0.85);
  skipper.position.set(0.35, 0.16, -1.35); g.add(skipper);
  g.userData = { boom, jib, skipper, winter, main: boom.children[1] };
  return g;
}
// A seated figure from the waist up: [shirt, legs, skin, hair, cap]. Arms are set each frame by reach() (shoulder to hand).
export function person([shirt, legs, skin, hair, cap], k = 1, headItem = null) {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.16 * k, 0.19 * k, 0.5 * k, 8), shirt, [0, 0.27 * k, 0]);
  add(g, new THREE.BoxGeometry(0.36 * k, 0.14 * k, 0.5 * k), legs, [0, 0.03 * k, 0.22 * k]);                // thighs forward
  const head = new THREE.Group(); head.position.set(0, 0.66 * k, 0); g.add(head);
  add(head, new THREE.SphereGeometry(0.115 * k, 10, 8), skin);
  let hatted = false;
  if (headItem) { try { const h = hat(headItem, 0.115 * k); head.add(h); hatted = true; } catch { /* a head piece hat() can't draw */ } }
  if (!hatted) add(head, new THREE.SphereGeometry(0.12 * k, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), cap ?? hair, [0, 0.015 * k, -0.01]);
  const arms = [0, 1].map(() => add(g, new THREE.CylinderGeometry(0.045 * k, 0.04 * k, 1, 6), shirt));
  g.userData = { head, arms, body: g.children.slice(0, 2), k, shoulder: [[0.19 * k, 0.48 * k, 0], [-0.19 * k, 0.48 * k, 0]] };
  return g;
}
// An arm from the shoulder to the hand (both in the figure's own frame).
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export function reach(arm, from, to) {
  _a.set(...from); _b.copy(to).sub(_a);
  const l = _b.length();
  arm.position.copy(_a).addScaledVector(_b, 0.5);
  arm.scale.set(1, Math.max(0.05, l), 1);
  arm.quaternion.setFromUnitVectors(UP, _b.normalize());
  (arm.userData.hand ??= new THREE.Vector3()).copy(to);   // where the hand is, for a sip or a drag (holdUp)
}
export function paddleMesh(double) {
  const g = new THREE.Group(), L = double ? 2.2 : 1.45;
  add(g, new THREE.CylinderGeometry(0.016, 0.016, L, 6), double ? 0x2b2f33 : 0x9a7a52, [0, 0, 0], [0, 0, Math.PI / 2]);
  for (const s of double ? [-1, 1] : [1]) add(g, new THREE.BoxGeometry(0.42, 0.012, 0.17), double ? 0xf08a24 : 0x9a7a52, [s * (L / 2 - 0.15), 0, 0], [0, 0, 0]);
  if (!double) add(g, new THREE.BoxGeometry(0.03, 0.03, 0.12), 0x9a7a52, [-L / 2, 0, 0]);    // the grip
  g.userData = { L };
  return g;
}

export function createBoating({ scene, camera, bike, state, sound, toast, setRider, bikeMesh, poseBike, look, firstPerson, save, landed = () => {}, fishing = () => false }) {
  if (state.boats) state.boats.afloat = false;      // a save made afloat: the Oru is back in its box on the bike
  // ---- The canoes on the banks: upside down on two logs, by each launch. Shown within 400 m. ----
  const racks = launches().map(l => {
    const g = new THREE.Group(), [x, z, h] = l.canoe, y = world.height(x, z);
    const c = canoeMesh(); c.rotation.z = Math.PI; c.position.y = 0.55; g.add(c);
    for (const s of [-1.2, 1.2]) add(g, new THREE.CylinderGeometry(0.09, 0.09, 1.1, 6), 0x6b5236, [0, 0.12, s], [0, 0, Math.PI / 2]);
    g.position.set(x, y, z); g.rotation.y = h; g.visible = false; scene.add(g);
    g.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; });   // it lies still
    return { l, g };
  });
  // ---- The sailboats ----
  const boats = fleet().map((S, i) => {
    const g = sailMesh(S), [x, z] = S.marks[0], [nx, nz] = S.marks[1];
    g.visible = false; scene.add(g);
    return { S, g, x, z, y: S.y, heading: Math.atan2(nx - x, nz - z), k: 1, u: 2, heel: 0, i };
  });
  const iced = n => { const p = pieceAt(...n.S.marks[0]); return !!p && world.iced(p.i); };
  // Or the lake has gone down till its keel would touch somewhere on its round (world.js setLake: Story mode's dry summer).
  const low = n => n.S.marks.some(([x, z]) => world.lakeBed(x, z) && world.bedAt(x, z) > n.S.y - 0.9), ashore = n => iced(n) || low(n);
  // A sailboat whose water has frozen, or gone, is hauled out onto the bank and covered till it is back; with nowhere to lie it is put away.
  function layUp(n, up) {
    const B = n.S.berth, u = n.g.userData;
    n.up = up; u.winter.visible = up; u.main.visible = u.jib.visible = u.skipper.visible = !up;
    if (B) { if (up) world.addSolid(B.x, B.z, Math.sin(B.heading), Math.cos(B.heading), BOATS.sail.beam / 2, BOATS.sail.len / 2, 2, world.height(B.x, B.z) + 2); else world.dropSolid(B.x, B.z); }
    if (up) {
      n.u = n.heel = 0; if (!B) return;
      Object.assign(n, { x: B.x, z: B.z, heading: B.heading });
      const s = Math.sin(B.heading), c = Math.cos(B.heading), l = 1.1, bow = world.height(B.x + l * s, B.z + l * c), aft = world.height(B.x - l * s, B.z - l * c);
      n.g.position.set(B.x, (bow + aft) / 2 + 0.37, B.z); n.g.rotation.set(-Math.atan2(bow - aft, 2 * l), B.heading, 0, 'YXZ'); u.boom.rotation.y = 0;
    } else { const [[x, z], [nx, nz]] = n.S.marks; Object.assign(n, { x, z, y: n.S.y, k: 1, u: 0, heading: Math.atan2(nx - x, nz - z) }); }
  }
  // ---- Your boat ----
  let b = null;                        // afloat: { kind, x, z, y, heading, u, yawRate, piece, g (the hull), sail (the sailboat sailed, or null) }
  let paddler = null, paddle = null, phase = 0, stroke = 0, stern = 1, strokes = 0;
  let camYaw = 0, swing = 0, tilt = 0, shoreAt = 0, shore = null, near = null, sayT = 0, bikeOff = null, meshSeen = null;
  const left = [];                     // canoes left on a bank: { g, x, z }
  const cue = document.createElement('div');
  cue.className = 'lowcue'; cue.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);color:#fff;font:600 14px system-ui;text-shadow:0 1px 3px #000;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5';
  document.body.appendChild(cue);
  const boats$ = () => state.boats ??= { oru: false, paddled: 0, sailed: 0 };

  function dress() {
    if (paddler) paddler.removeFromParent();
    paddler = person(look(), 1, CLOTH[state.kit?.head] ?? null);
    sipArm = makeSipArm(paddler, { s: -1, k: paddler.userData.k, sleeve: look()[0], skin: look()[2] });
  }
  // A smoke, a beer, a coffee or a snack afloat (Finn, 2026-12-20: "smoke and drink ... in the boats"; activities.js rideSmoke keeps
  // the count and the smoke, main.js passes what it says as input.hand): in the left hand, which leaves the paddle or the sheet
  // and comes up to the mouth for each one. A lit cigarette stays in that hand between drags.
  let hand = null, smokeAt = null, sipArm = null;
  const from = new THREE.Vector3(), mouthAt = new THREE.Vector3(), floor = new THREE.Vector3();
  function holdUp(u, dt) {
    const k = u.k, arm = u.arms[1], own = arm.userData.hand;
    smokeAt = null;
    if (!own) return;
    sipArm.step(hand, dt, { shoulder: from.set(...u.shoulder[1]), rest: own, pocket: floor.set(-0.3 * k, 0.02, 0.12 * k), mouth: mouthAt.set(0, 0.615 * k, 0.11 * k), lift: hand?.lift ?? 0 });
    arm.visible = !sipArm.up;
    if (hand?.what !== 'smoke' || !(sipArm.held.k > 0.9)) return;
    paddler.updateMatrixWorld(true);
    const h = (b.sail ?? b).heading, v = (b.sail ?? b).u;
    smokeAt = { tip: paddler.localToWorld(sipArm.held.tip()), mouth: paddler.localToWorld(mouthAt.clone().add(floor.set(0, 0, 0.04))), vel: [Math.sin(h) * v, Math.cos(h) * v], dir: [Math.sin(h), Math.cos(h)] };
  }
  // The bike laid in the boat: where its middle is in its own frame, worked out once a bike (its mesh) is built.
  function fitBike() {
    const m = bikeMesh();
    if (meshSeen === m && bikeOff) return;
    meshSeen = m;
    Object.assign(bike, { x: 0, z: 0, y: 0, heading: 0, lean: -1.45, pitch: 0, wheelie: 0, nose: 0, onStand: false, foot: 0, table: 0 });
    poseBike(m, bike);
    m.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3());
    bikeOff = { x: c.x, z: c.z, y: box.min.y };
  }
  // Lay the bike in the carrying boat: along it, its middle at `along` m forward of the boat's middle, its lowest point at `floor`.
  function layBike(carrier, along, floor) {
    fitBike();
    const h = carrier.heading, s = Math.sin(h), c = Math.cos(h);
    const ox = bikeOff.x * c + bikeOff.z * s, oz = -bikeOff.x * s + bikeOff.z * c;   // the middle's offset turned with the boat
    Object.assign(bike, { heading: h, lean: -1.45, pitch: 0, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, x: carrier.x + s * along - ox, z: carrier.z + c * along - oz, y: floor - bikeOff.y });
    poseBike(bikeMesh(), bike);
  }

  // ---- Getting in and out ----
  function start(kind, at, from = null) {
    const K = BOATS[kind], piece = pieceAt(at.x, at.z);
    b = { kind, x: at.x, z: at.z, y: piece?.y ?? at.y ?? world.height(at.x, at.z), heading: at.heading, u: 0, yawRate: 0, piece, sail: null, from };
    const L = look(), legs = [L[1], L[2], 0x2a2a2c];
    b.g = kind === 'oru' ? oruMesh() : kind === 'raft' ? raftMesh(legs) : kind === 'tube' ? tubeMesh(legs) : canoeMesh(true);
    if (kind === 'tube') { const t = tubeMesh(null); t.position.z = TOW; b.g.add(t); add(b.g, new THREE.CylinderGeometry(0.008, 0.008, -TOW - 1.1, 4), 0xe6dcc0, [0, 0.16, TOW / 2], [Math.PI / 2, 0, 0]); }
    scene.add(shown(b.g));
    if (kind === 'oru') boats$().afloat = true;
    dress(); scene.add(shown(paddler, { when: () => !fishing() })); paddler.userData.arms.forEach(a => shown(a, { when: () => !fishing() })); shown(sipArm.held.mesh);
    for (const o of [paddler.userData.head, ...paddler.userData.body]) o.userData.mine = true;                 // hidden from your own eyes, not from your friends'
    paddle?.removeFromParent(); paddle = paddleMesh(kind !== 'canoe'); paddle.visible = kind !== 'tube'; scene.add(shown(paddle, { when: () => !fishing() }));
    setRider(false);
    camYaw = b.heading; bikeOff = null;
    cue.style.display = 'block';
    sound.plop?.(0.8);
    toast(kind === 'raft' ? `Blew up the raft, strapped the bike on the bow and pushed off${piece?.body?.name ? ` onto ${piece.body.name}` : ''}.` : kind === 'tube' ? `In you sit. It’s cold, then it isn’t. The bike has a tube of its own.` : kind === 'oru' ? `Unfolded the kayak (a minute's work), lashed the bike on the bow and pushed off${piece?.body?.name ? ` onto ${piece.body.name}` : ''}.` : `Slid the canoe in, laid the bike across the thwarts and pushed off${piece?.body?.name ? ` onto ${piece.body.name}` : ''}.`, 5);
    if (state.weather?.raining && kind !== 'sail') toast('Raining: it\'s a wet paddle.', 3);
    save();
  }
  function stop(spot, say = null) {
    if (b.sail) leaveSail();
    const was = b;
    if (was.kind === 'canoe') {                        // the canoe is left pulled up on the bank
      const g = canoeMesh(); g.rotation.z = Math.PI;
      const [ex, ez] = spot.left ?? spot.edge;
      g.position.set(ex, world.height(ex, ez) + 0.24, ez); g.rotation.y = spot.heading + Math.PI / 2;
      scene.add(g); left.push({ g, x: ex, z: ez });
      if (left.length > 3) left.shift().g.removeFromParent();
    }
    if (was.kind === 'oru') boats$().afloat = false;
    was.g.removeFromParent(); paddler.removeFromParent(); paddle.removeFromParent();
    b = null;
    cue.style.display = 'none';
    Object.assign(bike, { x: spot.x, z: spot.z, y: world.height(spot.x, spot.z), heading: spot.heading, lean: 0, vx: 0, vz: 0, vy: 0, pitch: 0 });
    setRider(true);
    landed();
    toast(say ?? (was.kind === 'raft' ? 'Landed. Rolled the raft up and strapped it to the bars.' : was.kind === 'tube' ? 'Out you climb. The tubes let down flat.' : was.kind === 'oru' ? 'Landed. Folded the kayak back into its box and strapped it on the bike.' : 'Landed. Pulled the canoe up the bank: the livery comes for it.'), 4);
    save();
  }
  // Taken off the water some other way (fast travel, the train, back to a path): the boat is put away where it is.
  function abandon() {
    if (!b) return;
    if (b.sail) leaveSail();
    if (b.kind === 'oru') boats$().afloat = false;
    b.g.removeFromParent(); paddler.removeFromParent(); paddle.removeFromParent();
    b = null; cue.style.display = 'none';
    Object.assign(bike, { lean: 0, pitch: 0 });
    setRider(true);
  }
  // Board a sailboat from your boat: your boat goes on a line behind, you take the tiller and the skipper moves up front.
  function boardSail(n) {
    const mine = { when: () => n.player };
    shown(n.g, mine); shown(n.g.userData.boom, mine); shown(n.g.userData.jib, mine);
    b.sail = n; n.player = true; n.u = Math.max(n.u, 0.5);
    n.g.userData.skipper.position.set(0.3, 0.2, 0.9);
    paddle.visible = false;
    toast(`Aboard the ${n.S.name}. "Take the tiller," says the skipper, moving up to mind the jib. Steer off the wind: nothing sails closer than about 45 degrees to it.`, 7);
    sound.plop?.(0.5);
  }
  function leaveSail() {
    const n = b.sail;
    n.player = false; n.g.userData.skipper.position.set(0.35, 0.16, -1.35);
    let best = 0, far = Infinity;                      // back to its round: the nearest mark
    n.S.marks.forEach(([x, z], k) => { const d = Math.hypot(x - n.x, z - n.z); if (d < far) { far = d; best = k; } });
    n.k = best;
    b.sail = null; paddle.visible = b.kind !== 'tube'; b.u = 0;
    sound.plop?.(0.5);
  }

  // ---- Every frame: the canoes on the banks and the sailboats, whether you're afloat or not ----
  function world$(dt, now) {
    // The water froze with you out on it: ashore at the nearest bank.
    if (b && !fishing() && b.piece && world.iced(b.piece.i)) { if (b.sail) leaveSail(); const spot = landing(b.x, b.z, b.y, 600); if (spot) stop(spot, 'The ice is coming in. You get ashore just ahead of it.'); else abandon(); }
    for (const r of racks) r.g.visible = Math.abs(r.g.position.x - bike.x) < 400 && Math.abs(r.g.position.z - bike.z) < 400;
    for (let i = left.length - 1; i >= 0; i--) if (Math.hypot(left[i].x - bike.x, left[i].z - bike.z) > 300 && !b) { left[i].g.removeFromParent(); left.splice(i, 1); }
    for (const n of boats) {
      if (!n.player && ashore(n) !== !!n.up) layUp(n, !n.up);
      const far = Math.hypot(n.x - bike.x, n.z - bike.z);
      n.g.visible = far < 900 && !(n.up && !n.S.berth);
      if (n.up) continue;
      const wind = (state.wind ? windAt(state.wind, n.x, n.z, 1) : [0, 0]);
      if (!n.player) {
        n.y = n.S.y;                                    // down and up with the water
        // round its marks, looks only: as fast as a reach on this wind
        const [mx, mz] = n.S.marks[n.k];
        if (Math.hypot(mx - n.x, mz - n.z) < 14) n.k = (n.k + 1) % n.S.marks.length;
        let d = Math.atan2(mx - n.x, mz - n.z) - n.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
        n.heading += Math.max(-0.22 * dt, Math.min(0.22 * dt, d));
        const W = Math.hypot(wind[0], wind[1]);
        n.u += (Math.min(4, 1.3 + 0.4 * W) - n.u) * Math.min(1, dt / 4);
        n.x += Math.sin(n.heading) * n.u * dt; n.z += Math.cos(n.heading) * n.u * dt;
      }
      if (!n.g.visible) continue;
      const s = sailing(n.heading, wind), side = windSide(n.heading, wind);
      n.heel += (-side * Math.min(0.32, 0.045 * s.W * Math.sin(s.off) * (n.player ? Math.min(1, n.u / 2) + 0.3 : 1)) - n.heel) * Math.min(1, dt * 1.5);
      const boom = Math.max(0.12, Math.min(1.35, (s.off - 0.35) * 0.6)) * side;     // let out to leeward as the wind goes aft
      n.g.userData.boom.rotation.y += (boom - n.g.userData.boom.rotation.y) * Math.min(1, dt * 2);
      n.g.userData.jib.rotation.y = n.g.userData.boom.rotation.y * 0.6;
      n.g.position.set(n.x, n.y + 0.02 * Math.sin(now / 900 + n.i), n.z);
      n.g.rotation.set(0.015 * Math.sin(now / 1100 + n.i), n.heading, n.heel, 'YXZ');
    }
  }

  // ---- Afloat: one frame. input: { fwd, steer, fish (pressed), lookX, lookY } ----
  function frame(dt, input, now) {
    const K = BOATS[b.sail ? 'sail' : b.kind];
    const wind = (state.wind ? windAt(state.wind, b.x, b.z, 1) : [0, 0]);
    let hit = null;
    if (b.sail) {
      const n = b.sail, me = { kind: 'sail', x: n.x, z: n.z, y: n.y, heading: n.heading, u: n.u, yawRate: n.yawRate || 0, piece: n.piece };
      hit = stepBoat(me, { steer: input.steer }, dt, wind);
      Object.assign(n, { x: me.x, z: me.z, heading: me.heading, u: me.u, yawRate: me.yawRate, piece: me.piece, point: me.point });
      if (me.piece) n.y = me.piece.y;
      // Your boat on its line, 3 m behind the stern.
      const back = BOATS.sail.len / 2 + 3 + BOATS[b.kind].len / 2, tx = n.x - Math.sin(n.heading) * back, tz = n.z - Math.cos(n.heading) * back;
      b.x += (tx - b.x) * Math.min(1, dt * 2); b.z += (tz - b.z) * Math.min(1, dt * 2);
      b.heading = Math.atan2(n.x - b.x, n.z - b.z); b.y = n.y;
      boats$().sailed += Math.abs(n.u) * dt;
    } else {
      hit = stepBoat(b, input, dt, wind);
      boats$().paddled += Math.abs(b.u) * dt;
    }
    if (hit === 'bump') { sound.plop?.(0.3); sound.bonk?.(); }
    // The paddle: strokes at a pace with how hard you paddle; turning on the spot is a sweep.
    const effort = Math.max(Math.abs(input.fwd || 0), Math.abs(input.steer || 0) * 0.7);
    const was = phase;
    stroke += ((effort > 0.05 ? 1 : 0) - stroke) * Math.min(1, dt * 4);
    phase += dt * (effort > 0.05 ? (1.2 + 0.7 * effort) : 0.4 * stroke) * Math.PI * 2 * ((input.fwd || 0) < -0.05 ? -1 : 1);
    // The blade going into the water and coming out (the same either way round, so back-paddling sounds right too).
    const wet = p => ((p % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) < Math.PI, wasWet = wet(was), isWet = wet(phase);
    if (wasWet !== isWet && stroke > 0.5 && !b.sail) sound.paddle?.(isWet ? 'catch' : 'lift', stern, effort);
    sound.hull?.(b.sail ? b.sail.u : b.u);
    if (Math.floor(was / Math.PI) !== Math.floor(phase / Math.PI) && stroke > 0.5 && !b.sail) {
      if (b.kind === 'canoe' && ++strokes % 8 === 0) stern = -stern;        // switch sides now and then
      else if (b.kind !== 'canoe') stern = -stern;
    }
    hand = input.hand ?? null;
    draw(dt, now, wind);
    holdUp(paddler.userData, dt);
    camFrame(dt, input);
    // What the action button would do here: a few times a second.
    if ((shoreAt -= dt) <= 0) {
      shoreAt = 0.3;
      const n = b.sail ? null : boats.find(q => !q.player && !q.up && Math.hypot(q.x - b.x, q.z - b.z) < 9);
      near = n ?? null;
      shore = b.sail ? null : landing(b.x, b.z, b.y);
      if (shore && Math.hypot(shore.edge[0] - b.x, shore.edge[1] - b.z) > 5) shore = null;
    }
    if (input.fish && !b.sail) return 'fish';
    const W = Math.hypot(wind[0], wind[1]), pace = `${US.mph(b.kind === 'tube' && !b.sail ? Math.hypot(b.vx ?? 0, b.vz ?? 0) : Math.abs(b.sail?.u ?? b.u), 1)} mph`;
    const flow = !b.sail && b.piece?.flow ? WATER[b.piece.body.kind].flow : 0;
    const pad = input.pad, act = pad ? '△' : 'Enter', sip = `\n${pad ? 'L3' : 'N V T Y'}: a drag, a drink, a bite`;
    cue.textContent = b.sail
      ? `The ${b.sail.S.name}: ${b.sail.point}${b.sail.point === 'in irons' ? ' (head to wind: steer off it)' : ''} · ${pace} · wind ${US.mph(W)} mph\n${pad ? 'Left stick' : 'A D'} steers · ${act}: back into your ${BOATS[b.kind].name}${sip}`
      : `${BOATS[b.kind].name}${b.piece?.body?.name ? ` on ${b.piece.body.name}` : ''} · ${pace}${flow ? ' · with the current' : ''}\n${pad ? input.keeps ? 'Paddling on: ✕ stops' : `Stick or ✕ paddles${['oru', 'raft'].includes(b.kind) && input.easy ? ', ✕ twice keeps going' : ''}` : 'W S paddle, A D turn'} · ${pad ? '□' : 'Shift'}: fish from the boat${near ? ` · ${act}: climb aboard the ${near.S.name}` : shore ? ` · ${act}: land here` : ' · paddle to a bank to land'}${sip}`;
    if (document.body.classList.contains('aiming')) cue.textContent = cue.textContent.split('\n')[0];   // something to shoot with up: its buttons are the ones that count
    return null;
  }
  // Paddler, paddle, boats and the bike.
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), M = new THREE.Matrix4(), INV = new THREE.Matrix4();
  function draw(dt, now, wind) {
    const bob = 0.015 * Math.sin(now / 700), roll = 0.02 * Math.sin(now / 900) + (b.yawRate || 0) * 0.05;
    b.g.position.set(b.x, b.y + bob, b.z);
    b.g.rotation.set(0, b.heading, roll, 'YXZ');
    // The bike: in a canoe laid across the thwarts ahead of you; on the Oru across the front deck.
    if (b.kind === 'canoe') layBike(b, 0.55, b.y + 0.05 + bob);
    else if (b.kind === 'raft') layBike(b, 0.62, b.y + 0.3 + bob);
    else if (b.kind === 'tube') layBike(b, TOW, b.y + 0.27 + bob);
    else layBike(b, 0.95, b.y + 0.2 + bob);
    // You: at the stern seat of the canoe, in the Oru's cockpit, or at the sailboat's tiller.
    const carrier = b.sail ?? b, cg = b.sail ? b.sail.g : b.g;
    const seatZ = b.sail ? -1.35 : b.kind === 'canoe' ? -1.75 : b.kind === 'raft' ? -0.38 : b.kind === 'tube' ? -0.14 : -0.25, seatY = b.sail ? 0.18 : b.kind === 'canoe' ? 0.14 : b.kind === 'raft' ? 0.12 : b.kind === 'tube' ? 0.08 : 0.06;
    cg.updateMatrixWorld(true);
    paddler.position.set(b.sail ? -0.35 : 0, seatY, seatZ).applyMatrix4(cg.matrixWorld);
    paddler.quaternion.setFromRotationMatrix(M.extractRotation(cg.matrixWorld));
    paddler.updateMatrixWorld(true);
    const u = paddler.userData, inv = INV.copy(paddler.matrixWorld).invert();
    u.head.visible = !firstPerson();
    for (const o of u.body) o.visible = !firstPerson();   // in first person only the arms and the paddle show
    if (b.sail) {                                      // a hand on the tiller, the other on the mainsheet
      reach(u.arms[0], u.shoulder[0], Q.set(0.32, 0.3, -0.3));
      reach(u.arms[1], u.shoulder[1], Q.set(-0.1, 0.35, 0.35));
      return;
    }
    // The paddle in the boat's frame: a stroke pulls the blade from ahead of you to beside your hip, then lifts it forward.
    const s = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), inWater = s < Math.PI, t = inWater ? s / Math.PI : 1 - (s - Math.PI) / Math.PI;
    const sweep = 0.55 - 1.0 * t;                     // blade from 0.55 m ahead to 0.45 m behind the hips
    const dip = inWater ? Math.sin(t * Math.PI) * 0.12 + 0.05 : -0.18 - 0.1 * Math.sin(t * Math.PI);
    const rest = 1 - stroke;
    if (b.kind === 'tube') {                           // no paddle: your hands, over the sides, one and then the other
      for (const k of [0, 1]) { const e = k ? -1 : 1, mine = stern === e && stroke > 0.05, w = stroke; reach(u.arms[k], u.shoulder[k], Q.set(e * (0.44 + 0.14 * w), 0.27 - (mine ? 0.12 + dip : 0.04) * w, 0.12 + (mine ? sweep * 0.7 : 0.1) * w)); }
      return;
    }
    if (b.kind === 'canoe') {
      const side = stern, blade = P.set(side * 0.55, -0.1 - dip * stroke + rest * 0.35, (sweep * stroke + rest * 0.1)), grip = Q.set(side * 0.05, 0.85 - 0.1 * rest, 0.25 + 0.15 * sweep * stroke);
      blade.applyMatrix4(paddler.matrixWorld); grip.applyMatrix4(paddler.matrixWorld);
      paddle.position.copy(blade).add(grip).multiplyScalar(0.5);
      const dir = Q.clone().sub(blade).normalize();     // shaft: blade to grip
      paddle.quaternion.setFromUnitVectors(new THREE.Vector3(-1, 0, 0), dir);
      paddle.scale.setScalar(1);
      const L = paddle.userData.L, top = P.copy(paddle.position).addScaledVector(dir, L / 2 - 0.05), low = new THREE.Vector3().copy(paddle.position).addScaledVector(dir, L * 0.02);
      reach(u.arms[side > 0 ? 1 : 0], u.shoulder[side > 0 ? 1 : 0], top.applyMatrix4(inv));
      reach(u.arms[side > 0 ? 0 : 1], u.shoulder[side > 0 ? 0 : 1], low.applyMatrix4(inv));
    } else {                                           // a double blade: the shaft rolls side to side, one blade then the other
      const side = stern, tilt$ = side * (inWater ? 0.5 : 0.35) * stroke, centre = P.set(0, 0.42, 0.35 + 0.1 * sweep * stroke);
      centre.applyMatrix4(paddler.matrixWorld);
      paddle.position.copy(centre);
      paddle.quaternion.setFromRotationMatrix(M.extractRotation(paddler.matrixWorld));
      paddle.rotateY(-side * 0.25 * sweep * stroke);
      paddle.rotateZ(tilt$);
      paddle.updateMatrixWorld(true);
      for (const [k, x] of [[0, 0.32], [1, -0.32]]) reach(u.arms[k], u.shoulder[k], Q.set(x, 0, 0).applyMatrix4(paddle.matrixWorld).applyMatrix4(inv));
    }
  }
  function hold(H) {
    if (!b) return; const u = paddler.userData, c = Math.cos(H ? H.twist * H.k : 0), sn = Math.sin(H ? H.twist * H.k : 0);
    for (const a of u.arms) a.visible = !(H?.first);
    if (!b.sail) paddle.visible = !H?.first;
    if (!H) return;
    paddler.updateMatrixWorld(true); INV.copy(paddler.matrixWorld).invert();
    [1, 0].forEach((n, i) => { const [x, y, z] = u.shoulder[n], from = [x * c + z * sn, y, z * c - x * sn], own = u.arms[n].userData.hand; P.set(...H.hands[i]).applyMatrix4(INV); if (own) P.lerp(own, 1 - H.k); reach(u.arms[n], from, P.clone()); });
    if (!b.sail) { paddle.position.set(0, 0.2, 0.42).applyMatrix4(paddler.matrixWorld); paddle.quaternion.setFromRotationMatrix(M.extractRotation(paddler.matrixWorld)); }
  }
  function camFrame(dt, input) {
    const carrier = b.sail ?? b;
    swing += ((input.lookX || 0) * 2.6 - swing) * Math.min(1, dt * 6);
    tilt += ((input.lookY || 0) - tilt) * Math.min(1, dt * 6);
    let turn = carrier.heading - swing - camYaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    camYaw += turn * (1 - Math.exp(-1.6 * dt));
    const cx = Math.sin(camYaw), cz = Math.cos(camYaw);
    if (firstPerson()) {
      paddler.userData.head.getWorldPosition(camera.position);
      camera.position.y += 0.15;
      const pitch = -0.1 - tilt * 0.5;
      camera.lookAt(camera.position.x + cx * Math.cos(pitch), camera.position.y + Math.sin(pitch), camera.position.z + cz * Math.cos(pitch));
      return;
    }
    const back = b.sail ? 11 : b.kind === 'tube' ? 5.6 : b.kind === 'raft' ? 6 : 7.5, up = b.sail ? 4.2 : b.kind === 'tube' ? 2.6 : 3;
    const gx = carrier.x - cx * back, gz = carrier.z - cz * back;
    camera.position.lerp(Q.set(gx, carrier.y + up - tilt * 2, gz), 1 - Math.exp(-4 * dt));
    camera.position.y = Math.max(camera.position.y, world.height(camera.position.x, camera.position.z, false) + 1, carrier.y + 0.8);
    camera.lookAt(carrier.x, carrier.y + (b.sail ? 1.6 : 0.8), carrier.z);
  }

  // ---- The action button afloat ----
  function action() {
    if (b.sail) { leaveSail(); toast(`Back in your ${BOATS[b.kind].name}. The ${boats.find(n => n === b.sail)?.S.name ?? 'sailboat'} sails on.`, 3); return; }
    const n = boats.find(q => !q.player && !q.up && Math.hypot(q.x - b.x, q.z - b.z) < 9);
    if (n) return boardSail(n);
    const spot = landing(b.x, b.z, b.y);
    if (spot && Math.hypot(spot.edge[0] - b.x, spot.edge[1] - b.z) <= 5) return stop(spot);
    toast('Paddle up to a bank (dry, not too steep) to land.', 3);
  }
  // Fishing from the boat: the spot angling.js fishes from, at the water's level, facing the way the boat points.
  const fishSpot = () => b && !b.sail ? { x: b.x, z: b.z, yaw: b.heading, piece: b.piece ?? pieceAt(b.x, b.z), body: (b.piece ?? pieceAt(b.x, b.z))?.body, boat: true, seat: b.y + (b.kind === 'canoe' ? 0.95 : 0.85) } : null;

  // ---- On the bank: the canoe here, or the Oru ----
  // Not while the water is frozen, or gone.
  const launchHere = (x, z) => { const l = canoeBy(x, z); return l && !frozenAt(l) && !dryAt(l) ? l : null; };
  const canoeBy = (x, z) => racks.find(r => Math.hypot(r.l.x - x, r.l.z - z) < 7 || Math.hypot(r.l.canoe[0] - x, r.l.canoe[1] - z) < 5)?.l
    ?? (() => { const c = left.find(c => Math.hypot(c.x - x, c.z - z) < 5); return c && { name: 'the water', left: c }; })();
  const dryAt = l => { const [x, z] = l.put ?? [l.left.x, l.left.z]; return world.lakeBed(x, z) && world.surfaceAt(x, z) !== 'water'; };
  const frozenAt = l => { const p = l.put ? pieceAt(l.put[0], l.put[1]) : bankNear(l.left.x, l.left.z, 8)?.piece; return !!p && world.iced(p.i); };
  function takeCanoe(l) {
    if (frozenAt(l)) return toast('The water is frozen hard. Come back when it opens up.', 3);
    let at = l.put ? putNow(l) : null;
    if (l.left) { const spot = bankNear(l.left.x, l.left.z, 8); at = spot && putIn(spot, 'canoe'); if (at) { l.left.g.removeFromParent(); left.splice(left.indexOf(l.left), 1); } }
    if (!at) return toast(world.TIDE ? 'The tide is out: no water to put in here yet.' : 'No room to put in here.', 3);
    start('canoe', at);
  }
  // The hop-off card's option, stopped by water with the Oru on the bike: { label, note, go } or null.
  let seen = { x: NaN, z: NaN, spot: null };
  function offer(x, z) {
    const mine = ['oru', 'raft', 'tube'].filter(k => state.boats?.[k] && withYou(k)); if (!mine.length || b) return null;
    if (!(Math.hypot(seen.x - x, seen.z - z) <= 0.4)) seen = { x, z, spot: bankNear(x, z, 14) };
    const spot = seen.spot; if (!spot || world.iced(spot.piece.i)) return null;
    const name = spot.body.name || `the ${WATER[spot.body.kind].name}`, WORDS = { oru: ['Launch the folding kayak', `Unfold the kayak, lash the bike on the bow and paddle out on ${name}`], raft: ['Launch the raft', `Blow it up, strap the bike on the bow and paddle out on ${name}`], tube: ['Float in the inner tube', spot.piece.flow ? `Sit in it and let ${name} take you` : `Sit in it and drift about on ${name}`] };
    // On moving water the raft and the tube come first, on a lake the kayak.
    const out = (spot.piece.flow ? ['raft', 'tube', 'oru'] : ['oru', 'raft', 'tube']).filter(k => mine.includes(k)).map(k => { const at = putIn(spot, k); return at && { where: name, label: WORDS[k][0], note: WORDS[k][1], go: () => start(k, at) }; }).filter(Boolean);
    return out.length ? { ...out[0], more: out.slice(1) } : null;
  }

  return {
    smokeAt: () => smokeAt,
    // Shooting from the boat (mounted.js): where your eyes are, and both arms round what is up, the paddle laid across your knees.
    mount: () => b && !fishing() ? { kind: 'boat', how: b.sail ? 'sail' : b.kind, facing: (b.sail ?? b).heading, speed: Math.abs((b.sail ?? b).u), look: to => { camYaw = to; }, eye: v => paddler.userData.head.getWorldPosition(v).setY(v.y + 0.1), hold } : null,
    on: () => !!b, frame, world: world$, action, settle() { for (const n of boats) if (!n.player && !n.up && low(n)) layUp(n, true); }, abandon, fishSpot, launchHere, takeCanoe, offer, kind: () => b?.kind,
    sailing: () => !!b?.sail,
    hide() { cue.style.display = 'none'; }, show() { if (b) cue.style.display = 'block'; },
    racks: () => racks.map(r => r.l), fleet: () => boats, get now() { return b; },
  };
}
export { ORU };
