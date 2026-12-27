// The Loop Line's railway, drawn, and its trains run and ridden (railway.js lays it out). Each line is one mesh (deck, rails,
// parapets, piers, portals, platforms, the lift tower at a halt), the hub at Hollis Central another, and each line has its own
// train shuttling out and back on it (one mesh, two cars; a rack railway's one car, its floor stepped to the slope).
// A ride: the train you board leaves the platform, runs in to Hollis Central, stands a moment and runs out to where you are going,
// sped up (hold ✕ / Space to hurry it, ◯ / Esc to be there), the camera free to circle it as on a lift. The bike rides in the
// luggage end; you are set down at the halt with it. main.js's `railFrame` while riding.
import * as THREE from '../vendor/three.module.js';
import { RAIL, along, legs, shuttle, SPEED, PLATFORM, HOUSE, FOOT } from './railway.js';
import * as world from './world.js';

const WARP = 4;                                        // a ride runs four times as fast as the trains do
const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const C = new THREE.Color();
// Boxes [w (across), h, d (along), colour, x, y, z, yaw, pitch] into one geometry with vertex colours.
export function boxes(list) {
  const pos = [], nor = [], col = [], e = new THREE.Euler(), m = new THREE.Matrix4();
  for (const [w, h, d, colour, x, y, z, yaw = 0, pitch = 0] of list) {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
    m.makeRotationFromEuler(e.set(-pitch, yaw, 0, 'YXZ')).setPosition(x, y, z);
    g.applyMatrix4(m);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    C.set(colour);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(C.r, C.g, C.b);
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const STONE = 0x9b9488, DECK = 0x6d6862, RAILC = 0x8c9096, SLEEPER = 0x4e463e, PLAT = 0xb3aa9a, ROOF = 0x3f4a45, CREAM = 0xf1e7cf, RED = 0xa8322a, GREEN = 0x2f5d46;

// One line's track and works.
// open (The 8:15, src/train/): only the track between two places on it, with holes in it: { from, to, gaps: [{ s, long }], portals }.
export function lineBoxes(l, open = null) {
  const out = [], pts = l.pts, h = l.heading, ux = l.ux, uz = l.uz;
  const side = (x, z, v) => [x + uz * v, z - ux * v];
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    if (open ? b.s <= open.from || a.s >= open.to || open.gaps?.some(q => Math.abs((a.s + b.s) / 2 - q.s) < q.long / 2) : a.kind === 'tun' && b.kind === 'tun') continue;      // under the hill
    const step = b.s - a.s, x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, y = (a.y + b.y) / 2, pitch = Math.atan2(b.y - a.y, step), len = Math.hypot(step, b.y - a.y) + 0.12;
    out.push([3.8, 1.1, len, DECK, x, y - 0.75, z, h, pitch]);                       // the deck
    out.push([2.6, 0.12, len, SLEEPER, x, y - 0.16, z, h, pitch]);                   // ballast and sleepers
    for (const v of [-0.72, 0.72]) { const [px, pz] = side(x, z, v); out.push([0.09, 0.14, len, RAILC, px, y - 0.03, pz, h, pitch]); }
    if (l.rack) out.push([0.14, 0.18, len, 0x5a5e63, x, y - 0.02, z, h, pitch]);    // the toothed rack between the rails
    for (const v of [-1.85, 1.85]) { const [px, pz] = side(x, z, v); out.push([0.12, 0.55, len, STONE, px, y + 0.05, pz, h, pitch]); }   // the parapets
  }
  for (const p of l.piers) {
    if (open && (open.piers === false || open.gaps?.some(q => Math.abs((p.x - pts[0].x) * ux + (p.z - pts[0].z) * uz - q.s) < q.long / 2 + 1))) continue;
    const tall = p.y - 1.3 - (p.g - 1);
    out.push([2.4, tall, 1.5, STONE, p.x, p.g - 1 + tall / 2, p.z, h]);
    out.push([3.6, 0.5, 1.9, 0x8a8378, p.x, p.y - 1.45, p.z, h]);                    // its cap under the deck
  }
  if (!open) for (const p of l.portals) {
    const along = p.out * 1.2;                                                     // the face stands out of the hill
    const x = p.x - ux * along, z = p.z - uz * along;
    out.push([7, 7, 1.6, 0x8a8172, x, p.y + 1.6, z, h]);
    out.push([4, 4.6, 1.7, 0x141414, x - ux * p.out * 0.08, p.y + 1.6, z - uz * p.out * 0.08, h]);
    out.push([7.6, 0.6, 2.2, 0x6e665a, x, p.y + 5.3, z, h]);
  }
  // The platform at the halt: side platforms on the deck, a canopy, and a lift tower down to the halt's ground beside the end.
  // At a yard (world.js YARDS) the platforms are narrower and run level into the station house instead.
  const end = pts[pts.length - 1], wide = l.house ? 1.9 : 2.4;
  for (const v of l.house ? [-2.6, 2.6] : [-3.1, 3.1]) {
    for (let s = l.len - PLATFORM + 2; s < l.len; s += 4) { const p = along(l, s), [px, pz] = side(p.x, p.z, v); out.push([wide, 0.7, 4.05, PLAT, px, p.y - 0.15, pz, h]); }
    const p = along(l, l.len - PLATFORM / 2), [px, pz] = side(p.x, p.z, v * 0.95);
    for (const o of [-10, 0, 10]) { const [qx, qz] = [px + ux * o, pz + uz * o]; out.push([0.2, 3, 0.2, 0x5f646b, qx, p.y + 1.7, qz, h]); }
    out.push([wide + 0.4, 0.2, PLATFORM - 6, ROOF, px, p.y + 3.25, pz, h]);
  }
  if (l.house) { if (open?.house !== false) houseBoxes(out, l, end, side); return out; }
  const [tx, tz] = side(end.x, end.z, 5.6), tg = world.height(tx, tz), tall = end.y + 3.6 - tg;
  out.push([2.8, tall, 2.8, 0xc9c0ae, tx, tg + tall / 2, tz, h]);                // the lift tower
  out.push([3.2, 0.3, 3.2, ROOF, tx, tg + tall + 0.15, tz, h]);
  const door = world.LOOP.find(o => o.name === l.halt)?.track ? -1.42 : 1.42;     // facing the hub, or a yard out past the end
  out.push([1.2, 2.2, 0.1, 0x2a3440, tx - ux * door, tg + 1.1, tz - uz * door, h]);   // its door at the ground
  return out;
}

// A yard's station house: a timber chalet across the end of the track, its doors on the square, and the square's few things kept
// to its edge (two benches, bike stands, flower tubs), so the middle is clear to ride.
function houseBoxes(out, l, end, side) {
  const { ux, uz, heading: h } = l, y = end.y - 0.05, { w, d, out: mid } = HOUSE;
  // a: metres out from the buffers toward the square; v: across; up: over the square
  const put = (bw, bh, bd, colour, v, a, up, pitch = 0) => { const [x, z] = side(end.x + ux * a, end.z + uz * a, v); out.push([bw, bh, bd, colour, x, y + up, z, h, pitch]); };
  const TIMBER = 0x8a5a3a, DARK = 0x4a2e1e, face = mid + d / 2;
  put(w, 9, FOOT, STONE, 0, -FOOT / 2, -5.4);                                      // the footing under the deck, down into the bank
  put(w + 0.2, 1.6, d + 0.2, STONE, 0, mid, -0.15);                                // a stone base, timber over it
  put(w, 2.7, d, TIMBER, 0, mid, 1.95);
  for (const s of [-1, 1]) put(w + 1.4, 0.18, d / 2 + 1.15, ROOF, 0, mid + s * (d / 4 + 0.35), 3.75, -s * 0.5);   // the roof, its ridge across the track
  for (const v of [-w / 2 + 0.06, w / 2 - 0.06]) put(0.1, 0.9, d * 0.5, TIMBER, v, mid, 3.65);
  put(2.2, 2.3, 0.1, 0x2a3440, 0, face + 0.03, 1.15);                              // the doors, a window each side with red shutters and a flower box
  put(2.5, 0.16, 0.16, DARK, 0, face + 0.05, 2.38);
  for (const v of [-2.45, 2.45]) {
    put(1, 1, 0.1, 0xf3e3a8, v, face + 0.03, 1.65);
    for (const s of [-0.7, 0.7]) put(0.34, 1.1, 0.12, RED, v + s, face + 0.05, 1.65);
    put(1.2, 0.22, 0.3, DARK, v, face + 0.2, 1.02); put(1.1, 0.16, 0.26, 0xd8432f, v, face + 0.2, 1.2);
    put(1.6, 0.08, 0.45, TIMBER, v, face + 0.55, 0.46); for (const s of [-0.65, 0.65]) put(0.1, 0.44, 0.4, DARK, v + s, face + 0.55, 0.22);   // a bench under it
    put(0.6, 0.5, 0.6, STONE, Math.sign(v) * 1.45, face + 0.5, 0.25); put(0.5, 0.3, 0.5, 0xe8c547, Math.sign(v) * 1.45, face + 0.5, 0.62);   // a flower tub either side of the doors
  }
  for (const a of [0, 0.9, 1.8]) for (const s of [-0.45, 0.45]) put(0.07, 0.8, 0.07, 0x5f646b, 4.6 + s, face + 0.2 + a, 0.4), s > 0 && put(0.97, 0.07, 0.07, 0x5f646b, 4.6, face + 0.2 + a, 0.8);   // the bike stands
}

// Hollis Central: a high concourse over the town's station where the lines meet, on columns, under one roof.
function hubBoxes() {
  const hb = RAIL.hub, out = [], g = world.height(hb.x, hb.z);
  // The street's own track runs under it (main.js, 6.4 m in front of the station): the two columns on that side stand beyond it, and the deck reaches out to them.
  const ox = Math.round(Math.sin(hb.facing)) * 2.3, oz = Math.round(Math.cos(hb.facing)) * 2.3;
  out.push([16 + Math.abs(ox), 1.1, 16 + Math.abs(oz), DECK, hb.x + ox / 2, hb.y - 0.75, hb.z + oz / 2]);
  out.push([15, 0.7, 15, PLAT, hb.x, hb.y - 0.1, hb.z]);
  for (const [x, z] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) { const past = x * ox + z * oz > 0 ? 1 : 0, dx = x + ox * past, dz = z + oz * past, tall = hb.y - 1.3 - (world.height(hb.x + dx, hb.z + dz) - 1); out.push([1.3, tall, 1.3, STONE, hb.x + dx, hb.y - 1.3 - tall / 2, hb.z + dz]); }
  for (const [dx, dz] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) out.push([0.3, 3.6, 0.3, 0x5f646b, hb.x + dx, hb.y + 2, hb.z + dz]);
  out.push([15, 0.3, 15, 0x7a1f1a, hb.x, hb.y + 3.9, hb.z]);                     // a flat roof with a lantern on it
  out.push([5, 1.2, 5, 0xf1e7cf, hb.x, hb.y + 4.6, hb.z]);
  out.push([5.6, 0.3, 5.6, 0x7a1f1a, hb.x, hb.y + 5.3, hb.z]);
  out.push([3, hb.y + 3.6 - g, 3, 0xc9c0ae, hb.x + 9.5, g + (hb.y + 3.6 - g) / 2, hb.z + 9.5]);   // its lift tower to the street
  return out;
}

// A train: two cars along +z (a rack railway's one car), the floor at y 0, from z -L/2 to L/2.
// `open` is the one you ride: its windows are down, with a floor and benches inside, so you are seen in it (SEAT is yours).
const FLOOR = 1.05, SEAT = { x: -0.88, train: -4.7, rack: 0.6 };
export function trainMesh(rack, open = false) {
  const out = [], car = (z0, len) => {
    if (open) {
      const body = rack ? GREEN : RED;
      out.push([2.7, 0.7, len, body, 0, 0.7, z0], [2.9, 0.22, len + 0.2, 0x4b4f54, 0, 3, z0], [2.56, 0.04, len - 0.1, 0x7a5a45, 0, FLOOR - 0.01, z0]);
      for (const x of [-1.31, 1.31]) {
        out.push([0.08, 0.5, len, body, x, 1.3, z0], [0.08, 0.12, len, CREAM, x, 1.61, z0], [0.08, 0.22, len, CREAM, x, 2.8, z0]);
        for (let z = -len / 2 + 0.05; z < len / 2; z += (len - 0.1) / 6) out.push([0.1, 1.05, 0.1, CREAM, x, 2.18, z0 + z]);
      }
      for (const zz of [-len / 2 + 0.04, len / 2 - 0.04]) out.push([2.7, 0.62, 0.08, body, 0, 1.36, z0 + zz], [2.7, 0.22, 0.08, CREAM, 0, 2.8, z0 + zz]);
      for (const zz of [-len / 2 + 2, len / 2 - 2]) out.push([2, 0.5, 2.2, 0x222222, 0, 0.3, z0 + zz]);
      const at = SEAT[rack ? 'rack' : 'train'] - z0, first = -len / 2 + 0.6;
      for (let z = first + (((at - first) % 1.7) + 1.7) % 1.7; z < len / 2 - 0.5; z += 1.7) for (const x of [-0.8, 0.8]) {      // benches for two either side of the way through, facing ahead
        if (x > 0 && Math.abs(z - at) < 1.8) continue;                     // room for the bike across from you
        out.push([0.9, 0.08, 0.46, 0x9a6a3c, x, FLOOR + 0.42, z0 + z], [0.9, 0.5, 0.07, 0x9a6a3c, x, FLOOR + 0.68, z0 + z - 0.24], [0.8, 0.38, 0.3, 0x3c4246, x, FLOOR + 0.19, z0 + z]);
      }
      return;
    }
    out.push([2.7, 1.2, len, rack ? GREEN : RED, 0, 0.95, z0]);
    out.push([2.7, 1.35, len, CREAM, 0, 2.2, z0]);
    out.push([2.9, 0.22, len + 0.2, 0x4b4f54, 0, 3, z0]);
    for (const x of [-1.36, 1.36]) out.push([0.04, 0.75, len - 1.6, 0x1d2730, x, 2.25, z0]);
    for (const zz of [-len / 2 + 0.03, len / 2 - 0.03]) out.push([2.2, 0.75, 0.04, 0x1d2730, 0, 2.25, z0 + zz]);
    for (const zz of [-len / 2 + 2, len / 2 - 2]) out.push([2, 0.5, 2.2, 0x222222, 0, 0.3, z0 + zz]);
  };
  if (rack) car(0, 11);
  else { car(-5.15, 10); car(5.15, 10); out.push([2.2, 1.9, 0.5, 0x2c2c2c, 0, 1.7, 0]); }
  out.push([0.8, 0.45, 0.6, 0x5f646b, 0, 3.3, rack ? 2 : 3]);                       // the pantograph's base
  const m = new THREE.Mesh(boxes(out), mat);
  m.castShadow = true;
  m.userData.len = rack ? 11 : 20.3;
  return m;
}

export function createTrains({ scene, camera, bike, setRider, bikeMesh, toast, stopped = () => false, seat = () => {}, carry = () => {} }) {
  if (!RAIL.lines.length) return { on: () => false, frame() {}, start() {}, step() {}, stage() {}, abandon() {}, legs: () => [] };
  const meshes = [];
  for (const l of RAIL.lines) { const m = new THREE.Mesh(boxes(lineBoxes(l)), mat); m.castShadow = m.receiveShadow = true; meshes.push(m); }
  const hub = new THREE.Mesh(boxes(hubBoxes()), mat); hub.castShadow = hub.receiveShadow = true; meshes.push(hub);
  for (const m of meshes) { m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); }
  const trains = RAIL.lines.map(l => { const t = trainMesh(l.rack); scene.add(t); return t; });
  const ride = trainMesh(false, true); ride.visible = false; scene.add(ride);
  const rideRack = trainMesh(true, true); rideRack.visible = false; scene.add(rideRack);
  // A train stood on the line at s, its nose facing dir (1 out from the hub): sat on the rails at both its ends.
  const place = (m, l, s, dir) => {
    const half = m.userData.len / 2 - 1, a = along(l, s - half * dir), b = along(l, s + half * dir);
    m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    m.rotation.set(-Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)), Math.atan2(b.x - a.x, b.z - a.z), 0, 'YXZ');
  };
  // Where a train stands at each end: at the far end of the hub's platform (clear of the concourse), and at the buffers at the halt.
  const ends = (l, m) => [PLATFORM - m.userData.len / 2 + 1, l.len - m.userData.len / 2];
  let r = null, camYaw = 0, camPitch = 0.3, dist = 26, close = 0;
  const Q = new THREE.Vector3(), was = new THREE.Vector3(), you = new THREE.Vector3();

  // The trains going about their lines (every frame, wherever you are); one whose line you ride is hidden.
  let staged = null;                                   // a cutscene's: { name, s, dir }, one line's train put where a shot wants it (scenes.js)
  function step(now) {
    const t = now / 1000;
    RAIL.lines.forEach((l, i) => {
      const busy = r && r.legs.some(g => g.line === l);
      trains[i].visible = !busy;
      if (busy) return;
      const at = staged?.name === l.name ? staged : stopped(l) ? { s: l.len, dir: -1 } : shuttle(l, t), [lo, hi] = ends(l, trains[i]);
      place(trains[i], l, lo + (hi - lo) * at.s / l.len, at.dir);
    });
  }

  function start(from, to, done) {
    const g = legs(from, to);
    if (!g.length) return false;
    r = { legs: g, i: 0, s: g[0].from, k: 0, phase: 'wait', hurry: 0, done, mesh: null };
    pick();
    camYaw = 0.6; camPitch = 0.32; dist = 26; close = 0;
    setRider(false);
    return true;
  }
  function pick() {
    const leg = r.legs[r.i];
    ride.visible = rideRack.visible = false;
    r.mesh = leg.line.rack ? rideRack : ride;
    r.mesh.visible = true;
  }
  function finish() {
    ride.visible = rideRack.visible = false;
    seat(null);
    bikeMesh().visible = true; setRider(true);
    const done = r.done;
    r = null;
    done?.();
  }

  function frame(dt, input) {
    const leg = r.legs[r.i], l = leg.line, dir = Math.sign(leg.to - leg.from) || 1;
    camYaw -= (input.lookX || 0) * dt * 2.2;
    camPitch = Math.max(-0.1, Math.min(1.2, camPitch - (input.lookY || 0) * dt * 1.5));
    if (input.zoom) dist = Math.max(12, Math.min(70, dist * (1 + input.zoom * 0.1)));
    r.hurry += ((input.hurry ? 1 : 0) - r.hurry) * Math.min(1, dt * 4);
    if (input.skip) { r.i = r.legs.length - 1; r.phase = 'end'; r.k = 99; }
    r.k += dt;
    const [lo, hi] = ends(l, r.mesh);
    const start = dir > 0 ? lo : hi, stop = dir > 0 ? hi : lo, run = Math.abs(stop - start);
    if (r.phase === 'wait') { r.s = start; if (r.k > (r.i ? 1.6 : 1.2)) { r.phase = 'go'; r.k = 0; r.d = 0; } }
    else if (r.phase === 'go') {
      const v = SPEED[l.rack ? 'rack' : 'train'] * WARP * (1 + 2 * r.hurry);
      const into = Math.min(1, 0.15 + r.k / 1.5), out = Math.min(1, Math.max(0.12, (run - r.d) / (v * 1.4)));
      r.d = Math.min(run, r.d + v * Math.min(into, out) * dt);
      r.s = start + r.d * dir;
      if (r.d >= run - 0.01) {
        if (r.i < r.legs.length - 1) { r.i++; pick(); r.phase = 'wait'; r.k = 0; }
        else { r.phase = 'end'; r.k = 0; }
      }
    } else if (r.k > 0.9) { finish(); return; }
    if (r.phase === 'end') r.s = stop;
    const cur = r.legs[r.i], cl = cur.line, cd = Math.sign(cur.to - cur.from) || 1;
    was.copy(r.mesh.position); const moved = r.placed === r.mesh; r.placed = r.mesh;
    place(r.mesh, cl, r.s, cd);
    r.mesh.updateMatrixWorld();
    if (moved) { was.subVectors(r.mesh.position, was); carry(was.x * 0.97, was.y, was.z * 0.97); } else was.set(0, 0, 0);   // smoke goes along with the train, and back out of the window a little
    // You sit by an open window with the bike across from you (Finn, 2026-12-22: "gotta be able to drink and smoke on the train").
    const at = SEAT[cl.rack ? 'rack' : 'train'], h = r.mesh.rotation.y, b = bikeMesh();
    you.set(SEAT.x, FLOOR + 0.02, at).applyMatrix4(r.mesh.matrixWorld);
    seat({ x: you.x, y: you.y, z: you.z, yaw: h, sit: true });
    b.visible = true; b.position.set(0.75, FLOOR, at).applyMatrix4(r.mesh.matrixWorld); b.rotation.set(r.mesh.rotation.x, h, 0.06, 'YXZ');
    // The view comes in to your window for a sip or a drag, and goes back out to the train after.
    r.near = input.sip ? 6 : Math.max(0, (r.near ?? 0) - dt);
    close += ((r.near > 0 ? 1 : 0) - close) * (1 - Math.exp(-2.2 * dt));
    // The bike rides along: kept under the train (hidden), so the world round it (tiles, birds) follows.
    const p = along(cl, r.s);
    Object.assign(bike, { x: p.x, z: p.z, y: p.y, vx: 0, vz: 0, vy: 0 });
    const mix = (a, b) => a + (b - a) * close, far = mix(dist, 2.9), up = mix(camPitch, camPitch - 0.22);
    const focus = [mix(r.mesh.position.x, you.x), mix(r.mesh.position.y + 2, you.y + 1.05), mix(r.mesh.position.z, you.z)], yaw = h + Math.PI + camYaw + 1.35 * close;
    const cx = focus[0] + Math.sin(yaw) * Math.cos(up) * far, cz = focus[2] + Math.cos(yaw) * Math.cos(up) * far;
    const cy = Math.max(focus[1] + Math.sin(up) * far, world.height(cx, cz) + mix(2, 0.5));
    camera.position.addScaledVector(was, close);          // close to, it goes along with the train rather than after it
    camera.position.lerp(Q.set(cx, cy, cz), 1 - Math.exp(-5 * dt));
    camera.lookAt(...focus);
    const toGo = r.legs.slice(r.i).reduce((a, g, j) => a + (j ? Math.abs(g.to - g.from) : Math.abs(stop - r.s)), 0);
    const left = Math.round(toGo / (SPEED.train * WARP * (1 + 2 * r.hurry)));
    const last = r.legs[r.legs.length - 1];
    input.cue?.(`${cl.name}${r.legs.length > 1 && r.i === 0 ? ' · in to Hollis Central, then out' : ''} · to ${last.to === 0 ? 'Hollis Central' : last.line.halt}${r.phase === 'go' ? ` · ${left} s` : r.phase === 'wait' && r.i ? ' · Hollis Central' : ''}`);
  }

  return { on: () => !!r, start, frame, step, stage(q) { staged = q; }, abandon() { if (r) { r.done = null; finish(); } }, meshes, cars: trains };
}
