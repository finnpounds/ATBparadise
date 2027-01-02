// Lifts, drawn and ridden (Finn, 2026-12-20: "the ski chair lift should have little hooks for the bike ... when you get on the
// chairlift, you like actually kind of get on it, and it shows ... a reasonably sped up overview of you going on the chairlift up the
// mountain, and you can pan around during it"). world.js (layLifts) says where each lift's stations, towers, pads and solid parts
// are; this draws them and runs a ride. Four kinds:
//   chair:   you sit on the chair; the bike hangs by its front wheel on the hook carrier behind the back rest.
//   gondola: you sit in the cabin; the bike hangs on the rack on the cabin's outside.
//            A horse you are riding sits on the chair beside you, or in the cabin (Finn, 2026-12-26: "the horse sits on the chairlift with you").
//   tbar:    you stay on the bike and a T-bar behind the saddle pulls you up the slope; let go at the top and you roll off.
//   cable:   a bike elevator in the road (after Trondheim's Trampe): your right foot on a plate that comes up out of the rail and
//            pushes you up the street.
// A ride plays out sped up: getting on (the bike rolled to the load line; the chair comes round behind you), the line up the hill
// at a few times the real speed (hold ✕ / Space to hurry it), getting off at the top. The camera circles the chair on the right
// stick, J L I K or a mouse drag. Frame rate: a lift is one mesh for its towers and stations, one for the cables and one
// instanced mesh for its chairs (as before); a ride adds one chair. You ride in one of the chairs that go round (liftlines.js
// `loading`): its place on the rope is kept, and while you are on it the whole rope goes at your pace, so no chair passes through another. A lift with a `look` (liftlooks.js) wears its own shapes.
import { shown } from './showing.js';
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { cableY, ropeOf, loading, flat as level } from './liftlines.js';
import { did } from './awards.js';
import { LOOKS, carsAt, dressStation, step, track, tractor } from './liftlooks.js';

const LEAD = 2;                               // metres ahead of you a T-bar's cable end is
const WIDE = 1.55;                            // how much wider a chair is with a horse on it
export const LIFT_SPEED = 2.5;                // m/s, chairs going round
export const GAP = { chair: 14, gondola: 45, tbar: 12, cable: 0 };
const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
// Boxes [w, h, d, colour, x, y, z, turn about y] as one geometry with vertex colours (or { geo, colour }, a shape of its own).
export function boxes(list) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const it of list) {
    const [w, h, d, colour, x, y, z, turn = 0] = it.geo ? [0, 0, 0, it.colour] : it;
    const g = it.geo ? it.geo.index ? it.geo.toNonIndexed() : it.geo : new THREE.BoxGeometry(w, h, d).toNonIndexed().rotateY(turn).translate(x, y, z);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    c.set(colour);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

// A station, in boxes. u runs up the line, v across it (+v is the side the chairs go up on). The deck is flush with the level pad
// world.js made (2 cm proud), so you ride straight on; the parts that stand up are the solid ones (world.js SOLIDS), no others.
function station(l, s, kind, tall) {
  const { ux, uz, heading } = l, out = [], paint = LOOKS[l.look]?.paint ?? {};
  const put = (w, h, d, colour, u, v, up) => out.push([w, h, d, colour, s.x + ux * u + uz * v, s.y + up, s.z + uz * u - ux * v, heading]);
  const hut = s.hut || [0, 4.9], mid = s.at === 'mid';
  if (kind === 'gondola') {
    put(9, 0.6, 14, 0xa8a49a, 0, 0, -0.28);                                        // the concrete floor
    for (const v of [-4.2, 4.2]) for (const u of [-4, 4]) {                         // the walls, a doorway in the middle of each
      put(0.4, tall + 0.6, 4, paint.wall ?? 0xd9d2c3, u, v, (tall + 0.6) / 2);
      put(0.42, 1.2, 4.02, paint.band ?? 0xb43a2c, u, v, 1.6);
    }
    put(0.4, tall - 2.4, 4, paint.wall ?? 0xd9d2c3, 0, 4.2, tall - (tall - 2.4) / 2 + 0.6); put(0.4, tall - 2.4, 4, paint.wall ?? 0xd9d2c3, 0, -4.2, tall - (tall - 2.4) / 2 + 0.6);   // over the doorways
    put(10, 0.4, 13, paint.roof ?? 0x4b4f54, 0, 0, tall + 1.1);                                  // the roof over the wheel
    put(9.4, 1.1, 12.6, paint.under ?? 0x7a7d80, 0, 0, tall + 0.4);                               // the wheel house under it
    for (const u of [-5.2, 5.2]) put(6, 0.02, 0.2, 0xe8c547, u > 0 ? 0 : 0, 0, 0.03); // where the cabins stop
    dressStation(l, s, put, out, tall);
    return out;
  }
  if (kind === 'tbar') {
    put(7, 0.05, 9, 0x8a7a5a, 0, 0, 0.02);                                         // packed gravel round the track
    put(6.6, 0.02, 0.2, 0xe8c547, s.at === 'from' ? 2.4 : -3, 1.8, 0.05);           // where to wait, and where to let go
    const post = s.at === 'from' ? -2.4 : 2.4;
    put(0.6, tall + 0.4, 0.6, 0x5f646b, post, 0, (tall + 0.4) / 2);                // the drive (or return) post
    put(0.4, 0.4, Math.abs(post) + 0.2, 0x5f646b, post / 2, 0, tall + 0.2);        // its arm out to the wheel
    if (s.at === 'from') { if (l.look === 'tractor') tractor(l, s, put, out, tall); else put(1.2, 1.1, 1.4, 0x3f4a45, post - 0.3, 0, 1.1); }     // the motor box on it
    put(2.2, 2.4, 2.4, 0x6d4a34, hut[0], hut[1], 1.2); put(2.24, 0.7, 1.4, 0x2a3440, hut[0], hut[1], 1.6); put(2.8, 0.2, 3, 0x3f4a45, hut[0], hut[1], 2.5);
    return out;
  }
  // A chair's station (the ends and a mid station alike): a plank deck, yellow load and unload lines, a roof on four posts over
  // the bull wheel (or, mid way, over the line coming down to seat height), the operator's hut with a window and its own roof.
  put(7, 0.08, 10, paint.deck ?? 0x8a6a45, 0, 0, 0.0);
  for (const u of [-2.4, 2.4]) put(6.8, 0.02, 0.18, 0xe8c547, u, 0, 0.05);
  for (const u of [-3.6, 3.6]) for (const v of [-3.1, 3.1]) put(0.25, tall + 0.9, 0.25, paint.post ?? 0x5f646b, u, v, (tall + 0.9) / 2);
  put(7.6, 0.3, 8.6, paint.roof ?? 0x3f4a45, 0, 0, tall + 1.05);
  if (mid) put(0.6, 0.6, 7.2, 0x5f646b, 0, 0, tall + 0.6);                         // the sheaves the cable runs over
  put(2.2, 2.4, 2.4, paint.hut ?? 0x6d4a34, hut[0], hut[1], 1.2); put(2.24, 0.7, 1.4, 0x2a3440, hut[0], hut[1], 1.6); put(2.8, 0.2, 3, paint.roof ?? 0x3f4a45, hut[0], hut[1], 2.5);
  put(0.14, 2.4, 0.14, 0x5f646b, hut[0] - 1.6, hut[1], 1.2); put(0.08, 0.5, 1.5, 0xf4f1e6, hut[0] - 1.6, hut[1], 2.3);   // a sign by the hut
  dressStation(l, s, put, out, tall);
  return out;
}

// One lift drawn: { ...l, kind, rope (liftlines.js ropeOf: the cable's way round), count, gap, hung }.
export function drawLift(scene, l, flat) {
  const kind = world.liftKind(l), look = world.lookOf(l), { ux, uz, heading, len } = l;
  const steel = l.look === 'rail' ? track(l) : [];
  if (kind === 'cable') return drawCable(scene, l);
  if (l.look !== 'rail') for (const tw of l.towers) {
    if (!tw.station) {
      steel.push([0.45, tw.tall, 0.45, 0x5f646b, tw.x, tw.y + tw.tall / 2, tw.z], [look.across * 2 + 0.8, 0.3, 0.3, 0x5f646b, tw.x, tw.y + tw.tall, tw.z, heading]);
    } else if (tw.station !== 'mid') {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(look.across, look.across, 0.25, 16), flat(0x8b8d88));
      wheel.position.set(tw.x, tw.y + tw.tall + 0.2, tw.z);
      scene.add(wheel);
    }
  }
  for (const s of l.stops) steel.push(...station(l, s, kind, look.end));
  const frame = new THREE.Mesh(boxes(steel), mat); frame.userData.stations = true;
  frame.castShadow = true; frame.receiveShadow = true;
  scene.add(frame);
  const ts = l.towers.map(t => t.t), [ax, az] = l.from, [bx, bz] = l.to, sx = uz * look.across, sz = -ux * look.across;
  const at = (t, side) => [ax + (bx - ax) * t + sx * side, cableY(l, t), az + (bz - az) * t + sz * side];   // a point on one side's cable, t from 0 (bottom) to 1
  if (l.look !== 'rail') for (const side of [1, -1]) {
    const pts = [];
    for (let k = 0; k <= 60; k++) pts.push(new THREE.Vector3(...at(Math.max(ts[0], Math.min(ts[ts.length - 1], k / 60)), side)));
    for (const t of l.towers) for (const o of t.station ? [-1, 0, 1] : [0]) pts.push(new THREE.Vector3(...at(Math.max(ts[0], Math.min(ts[ts.length - 1], t.t + o * level(l, t))), side)));   // each tower, and where it runs level through a station
    pts.sort((p, q) => (p.x - ax) * ux + (p.z - az) * uz - ((q.x - ax) * ux + (q.z - az) * uz));
    const cable = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x333333 })); cable.userData.scenery = true; scene.add(cable);
  }
  // The chairs (a double, with a hook carrier for a bike behind its back rest), a gondola's red cabins with a bike rack on the
  // side, or a T-bar's bars wound up on their springs: one instanced mesh a lift.
  const rope = ropeOf(l), count = l.look === 'rail' ? 2 : Math.floor(rope.total / GAP[kind]), gap = rope.total / count;   // evenly round it
  const hung = new THREE.InstancedMesh(boxes(LOOKS[l.look]?.hung ?? SHAPES[kind]), mat, count);
  hung.boundingSphere = new THREE.Sphere(new THREE.Vector3((ax + bx) / 2, (at(0, 0)[1] + at(1, 0)[1]) / 2, (az + bz) / 2), Math.hypot(bx - ax, bz - az, at(1, 0)[1] - at(0, 0)[1]) / 2 + 25);   // round the whole line, wherever the chairs are on it
  hung.castShadow = kind === 'gondola';
  scene.add(hung);
  return { ...l, kind, rope, chairs: [], hung, count, gap };
}
const CHAIR = [[0.06, 2, 0.06, 0x444444, 0, -1, 0], [1.3, 0.12, 0.55, 0x2f5d8a, 0, -2, 0], [1.3, 0.6, 0.08, 0x2f5d8a, 0, -1.7, -0.27],
  [1.3, 0.04, 0.04, 0x9aa0a6, 0, -1.55, 0.35], [0.04, 0.4, 0.04, 0x9aa0a6, -0.63, -1.75, 0.35], [0.04, 0.4, 0.04, 0x9aa0a6, 0.63, -1.75, 0.35],   // the safety bar
  [0.32, 0.05, 0.05, 0x9aa0a6, 0.16, -0.62, 0], [0.05, 0.05, 0.84, 0x9aa0a6, 0.32, -0.62, -0.42], [0.05, 0.2, 0.05, 0xe8c547, 0.32, -0.7, -0.82]];       // the bike's hook, out behind the back rest
const SHAPES = {
  chair: CHAIR,
  gondola: [[0.08, 1.6, 0.08, 0x444444, 0, -0.8, 0], [1.9, 2.1, 1.9, 0xc0362c, 0, -2.7, 0], [1.95, 0.75, 1.95, 0x2a3440, 0, -2.35, 0], [2.1, 0.15, 2.1, 0xdddddd, 0, -1.6, 0],
    [0.08, 0.08, 1.4, 0x9aa0a6, 1.02, -1.75, 0], [0.08, 0.25, 0.08, 0xe8c547, 1.02, -1.85, 0.55]],          // the bike rack on its side
  tbar: [[0.05, 1.3, 0.05, 0x444444, 0, -0.65, 0], [0.22, 0.3, 0.22, 0xc0362c, 0, -1.4, 0], [0.04, 0.7, 0.04, 0x9aa0a6, 0, -1.9, 0], [0.9, 0.06, 0.06, 0x9aa0a6, 0, -2.25, 0]],
};
// The cabin you ride in has its windows down, so you are seen in it, and so is a smoke.
export const OPEN_CABIN = [...SHAPES.gondola.filter(b => b[1] < 0.5 || b[0] < 0.1), [1.9, 1.05, 1.9, 0xc0362c, 0, -3.225, 0], [1.95, 0.1, 1.95, 0x2a3440, 0, -2.68, 0],
  ...[-0.9, 0.9].flatMap(x => [-0.9, 0.9].map(z => [0.1, 1, 0.1, 0xc0362c, x, -2.15, z]))];
// A bike elevator: a dark rail slot along the road with a grey cover and white footplate marks, a housing at each end.
function drawCable(scene, l) {
  const { ux, uz, heading, len } = l, [ax, az] = l.from, steps = Math.max(2, Math.ceil(len / 2));
  const pos = [], col = [], dark = new THREE.Color(0x2b2f33), grey = new THREE.Color(0x8a8f94);
  const v0 = 0.35, w = 0.16;                                                        // the rail, 35 cm right of the line the bike rides
  for (let i = 0; i < steps; i++) {
    const quad = (a, b, c) => {
      const t0 = i / steps * len, t1 = (i + 1) / steps * len, p = (t, v) => { const x = ax + ux * t + uz * v, z = az + uz * t - ux * v; return [x, world.height(x, z) + 0.025, z]; };
      const A = p(t0, a), B = p(t0, b), C = p(t1, a), D = p(t1, b);
      pos.push(...A, ...C, ...B, ...B, ...C, ...D);
      for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b);
    };
    quad(v0 - w, v0 + w, grey); quad(v0 - 0.03, v0 + 0.03, dark);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const rail = new THREE.Mesh(g, mat);
  rail.receiveShadow = true;
  scene.add(rail);
  const housings = [];
  for (const s of l.stops) {
    const [hu, hv] = s.hut, x = s.x + ux * hu + uz * hv, z = s.z + uz * hu - ux * hv, y = world.height(x, z);
    housings.push([0.7, 1.1, 1.4, 0x3d6fa8, x, y + 0.55, z, heading], [0.74, 0.25, 1.44, 0xf4f1e6, x, y + 1.0, z, heading]);
  }
  const box = new THREE.Mesh(boxes(housings), mat); box.userData.stations = true;
  box.castShadow = true;
  scene.add(box);
  const at = t => { const x = ax + ux * t * len + uz * v0, z = az + uz * t * len - ux * v0; return [x, world.height(x, z), z]; };
  return { ...l, kind: 'cable', at, chairs: [], count: 0, gap: 0 };
}

// ---- Riding one ----
export function createLiftRide({ scene, camera, bike, state, sound, toast, setRider, bikeMesh, poseBike, seat: sit, save, done = () => {}, skis = () => null }) {
  // skis(): on skis, their keeper (skiing.js) instead of the bike: it stands and sits you, and there is no bike to hang. On a horse, its (horseback.js `lift`), whose `sits` puts the horse where the bike would hang.
  const seat = p => { const at = sit(p); if (p && at) skis()?.seated(p, at, p.rack); };
  let r = null, camYaw = 0, camPitch = 0.28, dist = 7.5, drag = null;
  const cue = document.createElement('div');
  cue.className = 'lowcue'; cue.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);color:#fff;font:600 14px var(--print);text-shadow:0 1px 3px #000;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5';
  document.body.appendChild(cue);
  addEventListener('pointerdown', e => { if (r && e.target.tagName === 'CANVAS') drag = [e.clientX, e.clientY]; });
  addEventListener('pointermove', e => { if (!r || !drag) return; camYaw -= (e.clientX - drag[0]) * 0.006; camPitch = Math.max(-0.15, Math.min(1.2, camPitch + (e.clientY - drag[1]) * 0.004)); drag = [e.clientX, e.clientY]; });
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('wheel', e => { if (r) dist = Math.max(3.5, Math.min(25, dist * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: true });
  const chair = new THREE.Mesh(boxes(CHAIR), mat), cabin = new THREE.Mesh(boxes(OPEN_CABIN), mat), plain = { chair: chair.geometry, gondola: cabin.geometry }, worn = {}, bar = new THREE.Group(), pole = new THREE.Mesh(boxes([[0.06, 1, 0.06, 0x555555, 0, -0.5, 0]]), mat), tee = new THREE.Mesh(boxes([[0.9, 0.07, 0.07, 0x9aa0a6, 0, 0, 0]]), mat);
  bar.add(pole, tee); pole.castShadow = tee.castShadow = true;
  const plate = new THREE.Mesh(boxes([[0.14, 0.05, 0.3, 0xf4f1e6, 0, 0.03, 0], [0.05, 0.12, 0.05, 0x8a8f94, 0, -0.04, 0]]), mat);
  for (const m of [chair, cabin, pole, tee, plate]) shown(m, { riding: true });
  for (const m of [chair, cabin, bar, plate]) { m.visible = false; m.castShadow = true; scene.add(m); }
  const Q = new THREE.Vector3(), E = new THREE.Euler(), A = new THREE.Vector3();
  const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0), TURN = new THREE.Quaternion();
  const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  // Along the rope: a lift's own (liftlines.js), or the bike elevator's rail, which has no way round.
  const ropeAt = s => { if (r.line.rope) return r.line.rope.at(s); const [x, y, z] = r.line.at((r.up ? r.at.t * r.line.len + s : r.at.t * r.line.len - s) / r.line.len); return { x, y, z, heading: r.line.heading }; };
  // The rope with the thing you ride `s` metres along from the load line: the rest of what hangs on it goes as far (main.js moveLift draws them by `wound`).
  const wind = s => { if (r.load && !r.rail) r.lift.wound = (r.phase0 + r.load.d + s) / LIFT_SPEED; };
  // The world point `u` metres up the line from a station point and `v` across it.
  const off = (l, x, z, u, v) => [x + l.ux * u + l.uz * v, z + l.uz * u - l.ux * v];
  // The bike hung nose up, by its front wheel, from the point (hx, hy, hz), turned to `heading`; `tilt` 0 upright to 1 hung.
  function hangBike(hx, hy, hz, heading, tilt, sway = 0) {
    if (skis()) { Object.assign(bike, { x: hx, z: hz, y: world.height(hx, hz), heading, vx: 0, vz: 0, vy: 0 }); return; }
    const m = bikeMesh(), L = m.userData.L, sh = Math.sin(heading), ch = Math.cos(heading);
    // On the ground (tilt 0) the front axle stands under the hook; hung (1) the front axle is just under it, the bike nose up.
    const gx = hx - sh * L.front[2], gz = hz - ch * L.front[2], gy = world.height(hx, hz);
    Object.assign(bike, { x: gx, z: gz, y: gy, heading, lean: 0, pitch: 0, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, onStand: false, foot: 0, stand: 0, steer: 0, carry: false });
    poseBike(m, bike);
    if (tilt <= 0) return;
    tilt = Math.min(1, tilt);
    const ang = -1.3 * tilt;
    A.set(0, L.Rf, L.front[2]).applyEuler(E.set(ang, heading, sway * tilt, 'YXZ'));
    const t = ease(tilt);
    m.rotation.set(ang, heading, sway * tilt, 'YXZ');
    m.position.set(lerp(gx, hx - A.x, t), lerp(gy, hy - 0.28 - A.y, t), lerp(gz, hz - A.z, t));
    // Its back wheel swings down as it tips up: lifted as much as that takes, so it is never dragged through the deck (Finn, 2026-12-22).
    A.set(0, L.R, L.rear[2]).applyEuler(E.set(ang, heading, sway * tilt, 'YXZ')).add(m.position);
    m.position.y += Math.max(0, world.height(A.x, A.z) + L.R + 0.03 - A.y);
  }
  // The bike standing on its wheels at (x, z), facing `heading`, with no one on it.
  function standBike(x, z, heading, y = world.height(x, z)) {
    Object.assign(bike, { x, z, y, heading, lean: 0, pitch: 0, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, onStand: false, foot: 0, stand: 0, steer: 0 });
    poseBike(bikeMesh(), bike);
  }

  // A horse got onto the seat beside yours: from stood by it (t 0) up and round onto its rump (t 1), over a hop. (sx, sz) is where it stands, (x, y, z) where it sits.
  function sitHorse(sx, sz, x, y, z, heading, t) {
    const e = ease(t), g = world.height(sx, sz); skis().sits(lerp(sx, x, e), lerp(g, y, e) + 0.35 * Math.sin(Math.PI * e), lerp(sz, z, e), heading, e);
    Object.assign(bike, { x: sx, z: sz, y: world.height(sx, sz), heading, vx: 0, vz: 0, vy: 0 });
  }
  // From one of its boards to `stop`, a station ahead of it (world.stopsFrom); `to` says where that is.
  function start(line, board, stop, to) {
    const kind = line.kind, b = line.boards[board], lift = line, rail = line.look === 'rail';
    // Going down is the same ride along the line turned round: everything below goes by `line`'s direction, not by which end is up.
    if (!b.up) { const l = line; line = { ...l, ux: -l.ux, uz: -l.uz, heading: l.heading + Math.PI }; }
    const go = { from: [bike.x, bike.z, bike.heading], at: b, up: b.up, to, exit: stop.off[b.up ? 'up' : 'down'] };
    const lenUp = Math.abs(stop.t - b.t) * line.len, s0 = line.rope ? line.rope[b.up ? 'up' : 'down'](b.t) : 0;
    const secs = kind === 'cable' ? Math.min(10, 4 + lenUp / 30) : kind === 'tbar' ? Math.min(16, 6 + lenUp / 40) : Math.min(28, Math.max(10, 10 + lenUp / 45));
    const own = LOOKS[line.look]?.ridden, geo = own ? worn[line.look] ??= boxes(own) : plain[kind];   // a lift with a look of its own: its own seat or cabin to ride in
    if (kind === 'chair') chair.geometry = geo; if (kind === 'gondola') { cabin.geometry = geo; cabin.matrixAutoUpdate = line.look !== 'rail'; }
    // A T-bar pulls from a little ahead of you: that is where its bar is got on at.
    const phase0 = (lift.wound ??= 0) * LIFT_SPEED, v0 = LIFT_SPEED * (lift.going ?? 1) * (lift.clear ?? 1), lead = kind === 'tbar' ? LEAD : 0;
    const load = kind === 'cable' ? null : rail ? calling(carsAt(lift, phase0)[0]) : loading(kind, lift.count, lift.gap, phase0, s0 + lead, v0);
    r = { line, lift, rail, load, phase0, lead, mid: stop.at === 'mid', kind, ...go, lenUp, s0, secs, phase: 'board', k: 0, u: 0, hurry: 0 };
    camYaw = line.heading + Math.PI + (kind === 'gondola' ? 0 : 0.7); camPitch = kind === 'tbar' || kind === 'cable' ? 0.25 : 0.3; dist = kind === 'gondola' ? 11 : 7.5;   // a gondola's terminal is walled: look in at its open end
    cue.style.display = 'block';
  }
  // A hill railway's car is called from wherever it is on its own track, up or down it.
  const calling = d => { const arrive = Math.max(1.8, d / 30); return { i: 0, d, arrive, clear: 0, left: f => d * (1 - ease(f / arrive)) }; };
  // The cable point the chair (or cabin, or bar) hangs from at `s` metres along the line from where you got on.
  const hangAt = s => { const p = r.p = ropeAt(r.s0 + s); return [p.x, p.y, p.z, p.heading]; };
  function finish(quiet = false) {
    const l = r.line, k = r.kind;
    chair.visible = cabin.visible = bar.visible = plate.visible = false; chair.scale.x = 1; chair.rotation.z = 0;
    seat(null);
    r.lift.clear = 0;                               // the rope picks up its own pace again
    if (r.rail) r.lift.wound = carsAt(r.lift, 0, r.p)[0] / LIFT_SPEED;
    if (r.off) setRider(true);
    const { up, to, exit: e } = r, rolling = k === 'tbar' ? 3 : k === 'cable' ? 2.5 : 0;
    Object.assign(bike, { x: e.x, z: e.z, y: world.height(e.x, e.z), heading: e.heading, vx: Math.sin(e.heading) * rolling, vz: Math.cos(e.heading) * rolling, vy: 0, lean: 0, pitch: 0, wheelie: 0, steer: 0, grounded: true, walking: false });
    cue.style.display = 'none';
    const name = l.name, skied = !!skis(), nag = skis()?.name?.();
    r = null;
    done(quiet);
    did('lift', 1, name);                           // awards.js
    if (!quiet) toast(k === 'gondola' ? `Rode the ${name} ${to}${nag ? `, ${nag} taking up most of the cabin` : skied ? '' : `, the bike on the ${{ cask: 'cask', rail: 'car' }[l.look] ?? 'cabin'}'s rack`}.` : k === 'tbar' ? `${up ? 'Pulled' : 'Let'} ${to} on the ${name}. Let go and roll on.`
      : k === 'cable' ? `The ${name} ${up ? 'pushed you up' : 'eased you down'} the hill.` : `Rode the ${name} ${to}${nag ? `, ${nag} in the other seat` : ''}.`, 4);
    save();
  }

  function frame(dt, input) {
    const l = r.line, k = r.kind, h = l.heading;
    // Looking round: the right stick, J L I K (or the arrows' worth from main.js), a mouse drag, the wheel to come in or out.
    camYaw -= (input.lookX || 0) * dt * 2.2;
    camPitch = Math.max(-0.15, Math.min(1.2, camPitch - (input.lookY || 0) * dt * 1.5));
    r.hurry += ((input.hurry ? 1 : 0) - r.hurry) * Math.min(1, dt * 4);
    const Q0 = r.load, boardFor = k === 'cable' ? 1.4 : Q0.arrive + (k === 'tbar' ? 0.4 : 1), offFor = k === 'gondola' ? 2.4 : k === 'chair' ? 2.2 : 0;
    r.k += dt;
    let focus;
    const [bx, bz] = [r.at.x, r.at.z];
    if (r.phase === 'board') {
      const f = r.k, left = Q0 ? Q0.left(f) : 0;
      wind(-left);
      // Rolled to the load line, square to the line; first out of the way, if a chair is just going through there.
      const go = f - (Q0?.clear ?? 0), roll = ease(go / 0.8);
      let [fx, fz, fh] = r.from;
      if (Q0?.clear) { const u = Math.max(-2.5, Math.min(0.4, (fx - bx) * l.ux + (fz - bz) * l.uz)), [ax, az] = off(l, bx, bz, u, 1.7), a = ease(f / 0.5); fx = lerp(fx, ax, a); fz = lerp(fz, az, a); }
      let dh = h - fh; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      const px = lerp(fx, bx, roll), pz = lerp(fz, bz, roll), ph = fh + dh * roll;
      if (k === 'tbar' || k === 'cable') {
        standOn(px, pz, ph, f / 0.8 < 1 ? 1.2 : 0);
        if (k === 'tbar') placeBar(...hangAt(LEAD - left).slice(0, 3), px, pz, ease((f - Q0.arrive + 0.2) / 0.5));
        if (k === 'cable') { plate.visible = f > 0.6; plate.position.set(px + l.uz * 0.35, world.height(px, pz) - 0.1 + 0.12 * ease((f - 0.6) / 0.6), pz - l.ux * 0.35); plate.rotation.y = h; }
        focus = [px, world.height(px, pz) + 1, pz];
        if (f > boardFor) { r.phase = 'up'; r.k = 0; }
      } else {
        const c = hangAt(0), n = hangAt(r.rail ? left : -left);              // it comes in round the wheel (a hill railway's car down, or up, its own track)
        if (k === 'gondola') placeCabin(...n); else placeChair(...n);
        if (go < 0.8) { standOn(px, pz, ph, 1.2); seat(null); focus = [px, world.height(px, pz) + 1, pz]; }
        else {
          if (!r.off) { r.off = true; setRider(false); }
          // Off the bike at the load line, the bike stood by; the chair (or cabin) comes in round the wheel (or, mid way, up the line) and
          // stops, just behind you, you get on and the bike goes up onto its hook or rack.
          const y = world.height(bx, bz), lift = (f - boardFor + 0.8) / 0.8;
          if (k === 'gondola') {
            const [px, pz] = off(l, bx, bz, -1.5, 0);
            if (lift < 0.4) seat({ x: px, y, z: pz, yaw: h }); else inCabin(c, h);
            rackBike(c[0], c[1], c[2], h, Math.max(0, lift));
          } else {
            if (lift < 0) { const [px, pz] = off(l, bx, bz, 0.55, -0.32); seat({ x: px, y, z: pz, yaw: h }); } else seatOnChair(c, h);   // sat back as it comes under you
            hookBike(c, h, Math.max(0, lift));
          }
          focus = [bx, y + 1.2, bz];
          if (f > boardFor) { r.phase = 'up'; r.k = 0; r.s = 0; }
        }
      }
    } else if (r.phase === 'up') {
      // Along the line, sped up: eased in and out, hurried by ✕ / Space held.
      const v = r.lenUp / r.secs * (1 + 2 * r.hurry), into = Math.min(1, r.k / 1.2), out = Math.min(1, Math.max(0.15, (r.lenUp - (r.s || 0)) / (v * 1.2)));
      r.s = Math.min(r.lenUp, (r.s || 0) + v * Math.min(into, out) * dt);
      const lead = r.lead * Math.min(1, (r.lenUp - r.s) / 10), c = hangAt(r.s);   // let go of at the top, not beyond it
      wind(r.s + lead - r.lead);
      if (l.look === 'rail' && r.k < 2.5) { camYaw += (h + 2 * Math.PI - 1 - camYaw) * Math.min(1, dt * 2.2); camPitch += (0.6 - camPitch) * Math.min(1, dt * 2.2); }   // out of the station, round to its own side: the track climbs too steeply to look along it
      if (k === 'chair') { placeChair(c[0], c[1], c[2], h); seatOnChair(c, h); hookBike(c, h); focus = [c[0], c[1] - 1.7, c[2]]; }
      else if (k === 'gondola') { placeCabin(c[0], c[1], c[2], h); rackBike(c[0], c[1], c[2], h, 1); inCabin(c, h); focus = [c[0], c[1] - 2.6, c[2]]; }
      else {
        const [bx2, bz2] = [r.at.x + l.ux * r.s, r.at.z + l.uz * r.s];
        standOn(bx2, bz2, h, v * Math.min(into, out), k === 'cable');
        if (k === 'tbar') { const a = hangAt(r.s + lead); placeBar(a[0], a[1], a[2], bx2, bz2, 1); }   // the cable a little ahead, pulling
        else { plate.position.set(bx2 + l.uz * 0.35, world.height(bx2, bz2) + 0.02, bz2 - l.ux * 0.35); plate.rotation.y = h; }
        focus = [bx2, world.height(bx2, bz2) + 1, bz2];
      }
      // A T-bar or a bike lift is only let go of: a frame of getting off a gondola sat the horse up on its tail, and it stayed there (Finn, 2026-12-29).
      if (r.s >= r.lenUp - 0.01) { if (!offFor) return finish(); r.phase = 'off'; r.k = 0; }
    } else {
      // Getting off: off the chair at the unload line and onto the bike, which comes off its hook; the chair swings on round.
      // You step off to the side: the chair goes on past, round the wheel or (mid way) straight up the line.
      const f = r.k, c = hangAt(r.lenUp), y = world.height(c[0], c[2]);
      // Then on the bike and out along the deck to where you ride on from.
      const e = r.exit, on = r.rail || !offFor ? 0 : 9 * ease((f - 1) / (offFor - 1)), n = hangAt(r.lenUp + on), down = 1 - ease((f - 0.3) / 0.7);
      wind(r.lenUp + on - r.lead);
      if (k === 'chair') placeChair(...n); else placeCabin(...n);
      const [gx, gz] = k === 'chair' ? off(l, c[0], c[2], ...(skis()?.sits ? [2.2, 1.5] : [0.5, 1.35])) : off(l, c[0], c[2], 1.5, 1.25);
      if (f < 1.3) {
        if (k === 'chair') hookBike(c, h, down); else rackBike(c[0], c[1], c[2], h, down);
        if (f < 0.4) { if (k === 'chair') seatOnChair(c, h); else inCabin(c, h); } else seat({ x: gx, y, z: gz, yaw: h });
        r.left = [bike.x, bike.z];
      } else {
        if (r.off) { r.off = false; seat(null); setRider(true); }
        const go = ease((f - 1.3) / (offFor - 1.3));
        standOn(lerp(r.left[0], e.x, go), lerp(r.left[1], e.z, go), h, 2);
      }
      focus = [gx, y + 1.1, gz];
      if (f > offFor) finish();
    }
    if (!r) return;
    // The camera: round the focus at `dist`, never under the ground.
    const cx = focus[0] - Math.sin(camYaw) * Math.cos(camPitch) * dist, cz = focus[2] - Math.cos(camYaw) * Math.cos(camPitch) * dist;
    const cy = Math.max(focus[1] + Math.sin(camPitch) * dist, world.height(cx, cz) + 1);
    camera.position.lerp(Q.set(cx, cy, cz), 1 - Math.exp(-6 * dt));
    camera.position.y = Math.max(camera.position.y, world.height(camera.position.x, camera.position.z) + 0.8);   // it trails behind that point, and a bank in between was over its head
    camera.lookAt(focus[0], focus[1], focus[2]);
    const pad = input.pad, left = Math.max(0, Math.round(((r.lenUp - (r.s || 0)) / (r.lenUp / r.secs)) / (1 + 2 * r.hurry)));
    cue.textContent = `${l.name} · ${r.to}${r.phase === 'up' ? ` · ${left} s` : ''}\n${pad ? 'Right stick: look round · hold ✕ to hurry · L3: a sip or a drag' : 'Drag or J L I K: look round · hold Space to hurry · V: a sip · N: a drag'}`;
  }
  // You on the bike, rolling (or stood at the load line); for the elevator stood up with the right foot on the plate.
  function standOn(x, z, heading, v, up = false) {
    Object.assign(bike, { x, z, y: world.height(x, z), heading, lean: 0, pitch: 0, wheelie: 0, nose: 0, steer: 0, foot: 0, stand: up ? 1 : 0, vx: Math.sin(heading) * v, vz: Math.cos(heading) * v, vy: 0 });
    poseBike(bikeMesh(), bike);
  }
  function placeChair(x, y, z, h) { chair.visible = true; chair.position.set(x, y, z); chair.rotation.set(0, h, 0); if (skis()?.sits) { chair.scale.x = WIDE; chair.rotation.set(0, h, 0.02 * Math.sin(performance.now() / 700), 'YXZ'); } }
  function placeCabin(x, y, z, h) { cabin.visible = true; cabin.position.set(x, y, z); cabin.rotation.set(0, h, 0); if (r.line.look === 'rail') { cabin.updateMatrix(); step(r.line, r.p, cabin.matrix); } }
  // A T-bar from the cable down to behind the saddle, its spring paid out to reach.
  function placeBar(x, y, z, px, pz, on) {              // on: 0 to 1, swung over to behind you
    // Hung straight down from the cable, or, pulling, leant down to the T behind the saddle.
    bar.visible = true;
    const h = r.line.heading, back = skis()?.sits ? 1.25 : 0.25, tx = lerp(x, px - Math.sin(h) * back, on), tz = lerp(z, pz - Math.cos(h) * back, on), ty = lerp(y - 2.2, world.height(px, pz) + 1.0, on);
    A.set(tx - x, ty - y, tz - z);
    const d = Math.max(0.5, A.length());
    bar.position.set(x, y, z);
    pole.scale.set(1, d, 1); tee.position.y = -d;
    bar.quaternion.setFromUnitVectors(DOWN, A.normalize()).multiply(TURN.setFromAxisAngle(UP, h));
  }
  // Sat on the chair's left seat: the hips 7 cm over the cushion and back against the back rest (they sat in the cushion, Finn
  // 2026-12-21: "the chairs also fit a little low").
  function seatOnChair(c, h) { const side = skis()?.sits ? 0.68 : 0.32; seat({ x: c[0] - Math.cos(h) * side - Math.sin(h) * 0.05, y: c[1] - 1.94 - 0.46 + 0.07, z: c[2] + Math.sin(h) * side - Math.cos(h) * 0.05, yaw: h, sit: true }); }
  // Stood in the cabin, at its open window.
  const inCabin = (c, h) => seat({ x: c[0] - (skis()?.sits ? 0.55 * Math.cos(h) : 0), y: c[1] - 3.68, z: c[2] + (skis()?.sits ? 0.55 * Math.sin(h) : 0), yaw: h, rack: [c[0] + Math.cos(h) * 1.2 - Math.sin(h) * 0.5, c[1] - 2.75, c[2] - Math.sin(h) * 1.2 - Math.cos(h) * 0.5] });
  // The bike on the hook behind the chair's right half (t 0 stood beside it, 1 hung).
  function hookBike(c, h, t = 1) {
    if (skis()?.sits) { const [sx, sz] = [c[0] + Math.cos(h) * 1.75, c[2] - Math.sin(h) * 1.75]; return sitHorse(sx, sz, c[0] + Math.cos(h) * 0.34 + Math.sin(h) * 0.02, c[1] - 1.94 + 0.3, c[2] - Math.sin(h) * 0.34 + Math.cos(h) * 0.02, h, t); }
    const v = 0.32 + 1.1 * (1 - ease(t * 2)), hx = c[0] + Math.cos(h) * v - Math.sin(h) * 0.82, hz = c[2] - Math.sin(h) * v - Math.cos(h) * 0.82;   // stood out of the chair's way, then in under its hook
    hangBike(hx, c[1] - 0.72, hz, h, t, 0.02 * Math.sin(performance.now() / 900));
  }
  // The bike on the cabin's side rack (t 0 stood beside it, 1 hung up).
  function rackBike(x, y, z, h, t) {
    if (skis()?.sits) return sitHorse(x + Math.cos(h) * 0.4 - Math.sin(h) * 3.2, z - Math.sin(h) * 0.4 - Math.cos(h) * 3.2, x + Math.cos(h) * 0.38 - Math.sin(h) * 0.45, y - 3.68 + 0.34, z - Math.sin(h) * 0.38 - Math.cos(h) * 0.45, h, t);
    const v = 1.25 + 0.35 * (1 - ease(t * 2)); hangBike(x + Math.cos(h) * v + Math.sin(h) * 0.55, y - 1.85, z - Math.sin(h) * v + Math.cos(h) * 0.55, h, t); }   // stood clear of the cabin's corner as it swings in

  return {
    on: () => !!r, start, frame,
    aboard: () => !!r?.off,                                                        // off the bike, on the chair or in the cabin (or about to be)
    facing: () => [Math.sin(r.line.heading), Math.cos(r.line.heading)],
    drift: () => { const v = r.phase === 'up' ? LIFT_SPEED : 0; return [Math.sin(r.line.heading) * v, Math.cos(r.line.heading) * v]; },   // for smoke: at the chairs' own speed, not the hurried one
    beside: l => r?.line.name === l.name && r.p,                                  // where on its track the car being ridden is, for the other one
    // Which of what hangs on l's rope you are riding (its place in `hung`, drawn as the one you sit in instead): null if you aren't on l.
    riding: l => r?.lift === l && r.load ? r.rail ? r.up ? 0 : 1 : r.load.i : null,
    abandon() { if (r) finish(true); },
  };
}
