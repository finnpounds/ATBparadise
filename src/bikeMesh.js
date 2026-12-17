// Draws a bike (and rider) from a build. Every part is made of simple shapes sized from the
// catalogue's real numbers. Local axes: +z forward, +y up, -x is the rider's right (the drive side).
import * as THREE from 'three';
import { resolve } from './catalogue.js';
import { layout } from './geometry.js';

const UP = new THREE.Vector3(0, 1, 0);
const V = p => new THREE.Vector3(p[0], p[1], p[2]);
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const CRANK = 0.17, PEDAL_X = 0.12, THIGH = 0.44, SHIN = 0.47;
const SILVER = 0xc4c8cf, BLACK = 0x1c1c1e, TAN = 0xb98a55;

// Stretch a unit cylinder so it runs from a to b.
function setTube(mesh, a, b) {
  const d = b.clone().sub(a);
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.scale.y = d.length();
  mesh.quaternion.setFromUnitVectors(UP, d.normalize());
  return mesh;
}

function tube(parent, mat, radius, a, b) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 12), mat);
  m.castShadow = true;
  parent.add(m);
  return setTube(m, a, b);
}

function shape(parent, geometry, mat, at) {
  const m = new THREE.Mesh(geometry, mat);
  m.position.copy(at);
  m.castShadow = true;
  parent.add(m);
  return m;
}
const ball = (parent, mat, r, at) => shape(parent, new THREE.SphereGeometry(r, 14, 10), mat, at);

// A flat rectangle of tubing, centred on c, w wide (x) and l long (z).
function rect(parent, mat, r, c, w, l) {
  const p = [v(-w / 2, 0, -l / 2), v(w / 2, 0, -l / 2), v(w / 2, 0, l / 2), v(-w / 2, 0, l / 2)].map(q => q.add(c));
  p.forEach((q, i) => tube(parent, mat, r, q, p[(i + 1) % 4]));
  return p;
}

export function disposeBike(bike) {
  bike.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
}

// build: one part id per slot. Returns a group; userData.slots lists the groups that make up each
// slot, so the workshop can fly a part off and on.
export function buildBike(build, { rider = true } = {}) {
  const parts = resolve(build), L = layout(parts);
  const { frame: f, tyres, bars, drivetrain: dt, brakes, saddle, cargo } = parts;
  const mats = {};
  const mat = color => mats[color] ??= new THREE.MeshLambertMaterial({ color });   // smooth shading: round tubes look round
  const paint = mat(parts.paint.color ?? f.color), metal = mat(SILVER);

  const bike = new THREE.Group(), slots = {};
  const part = (slot, parent) => {
    const g = new THREE.Group();
    (slots[slot] ??= []).push(g);
    parent.add(g);
    return g;
  };
  const [bb, rear, front, cluster, headTop, headBot] = [L.bb, L.rear, L.front, L.cluster, L.headTop, L.headBot].map(V);
  const steerer = V(L.steerer), seatDir = V(L.seatDir), side = s => v(s * 0.055, 0, 0);
  const along = (a, b, t) => a.clone().lerp(b, t);

  // The fork, bars, front wheel and anything bolted to them turn together about a vertical line.
  const pivot = v(0, 0, L.pivotZ);
  const steer = new THREE.Group();
  steer.position.copy(pivot);
  bike.add(steer);
  const rel = p => p.clone().sub(pivot);

  // Frame
  const fr = part('frame', bike), k = f.fat;
  const stayTop = f.triple ? along(cluster, headTop, 0.17) : cluster;   // GT's triple triangle: stays run on to the top tube
  const seatTop = cluster.clone().addScaledVector(seatDir, 0.03);
  tube(fr, paint, 0.016 * k, bb, seatTop);
  tube(fr, paint, 0.015 * k, cluster, headTop.clone().addScaledVector(steerer, 0.02));
  tube(fr, paint, 0.018 * k, bb, headBot.clone().addScaledVector(steerer, -0.02));
  tube(fr, paint, 0.021 * k, headTop, headBot);
  tube(fr, paint, 0.022 * k, v(-0.035, bb.y, bb.z), v(0.035, bb.y, bb.z));
  tube(fr, metal, 0.02 * k, seatTop.clone().addScaledVector(seatDir, -0.012), seatTop);                 // seat collar
  for (const end of [headTop, headBot]) tube(fr, metal, 0.024 * k, end.clone().addScaledVector(steerer, -0.008), end.clone().addScaledVector(steerer, 0.008));   // headset cups
  for (const s of [-1, 1]) {
    tube(fr, paint, 0.01 * k, rear.clone().add(side(s)), bb.clone().add(v(s * 0.02, 0, 0)));
    tube(fr, paint, 0.008 * k, rear.clone().add(side(s)), stayTop.clone().add(v(s * (f.triple ? 0.024 : 0.012), 0, 0)));
    ball(fr, paint, 0.014, rear.clone().add(side(s)));                                                    // dropout
  }
  const fork = part('frame', steer), crown = headBot.clone().addScaledVector(steerer, 0.025);
  const forkPaint = parts.paint.color == null && f.forkColor ? mat(f.forkColor) : paint;   // some frames came with a contrasting fork
  tube(fork, forkPaint, 0.014, rel(crown).add(side(-1)), rel(crown).add(side(1)));
  for (const s of [-1, 1]) {
    tube(fork, forkPaint, 0.012, rel(crown).add(side(s)), rel(front).add(side(s)));
    ball(fork, forkPaint, 0.014, rel(crown).add(side(s)));
  }

  // Wheels: tyre (with knobs if it has them), rim, spokes and hub. Each spins about its axle.
  const wheel = (parent, at) => {
    const spin = new THREE.Group();
    spin.position.copy(at);
    parent.add(spin);
    const g = part('tyres', spin), w = tyres.width / 2000, ring = (major, minor, color) => {
      const m = shape(g, new THREE.TorusGeometry(major, minor, 12, 56), mat(color), v(0, 0, 0));
      m.rotation.y = Math.PI / 2;
      return m;
    };
    ring(L.R - w, w, BLACK);
    if (tyres.wall === 'tan') ring(L.R - w - 0.007, w, TAN).scale.z = 1.07;   // a little wider, so it shows on the sidewalls
    ring(L.rim - 0.009, 0.011, SILVER);
    if (tyres.knob > 0.5) {         // three rows of tread blocks round the tyre
      const N = 44, knobs = new THREE.InstancedMesh(new THREE.BoxGeometry(w * 0.5, 0.012, 0.026), mat(BLACK), N * 3), m = new THREE.Object3D();
      for (let i = 0; i < N * 3; i++) {
        const row = i % 3 - 1, a = (Math.floor(i / 3) + (row ? 0.5 : 0)) / N * Math.PI * 2, r = L.R - (row ? w * 0.22 : 0);
        m.position.set(row * w * 0.62, Math.cos(a) * r, Math.sin(a) * r);
        m.rotation.set(a, 0, 0);
        m.updateMatrix();
        knobs.setMatrixAt(i, m.matrix);
      }
      knobs.castShadow = true;
      g.add(knobs);
    }
    for (let i = 0; i < 14; i++) {  // 28 spokes, laced alternately to each hub flange
      const a = i * Math.PI / 14, r = L.rim - 0.012, x = i % 2 ? 0.026 : -0.026;
      tube(g, metal, 0.0016, v(x, 0, 0), v(0, Math.cos(a) * r, Math.sin(a) * r));
      tube(g, metal, 0.0016, v(-x, 0, 0), v(0, -Math.cos(a) * r, -Math.sin(a) * r));
    }
    const hub = part('hubs', spin), shell = mat(parts.hubs.color);
    tube(hub, shell, 0.017, v(-0.045, 0, 0), v(0.045, 0, 0));
    for (const x of [-0.028, 0.028]) tube(hub, shell, 0.028, v(x - 0.003, 0, 0), v(x + 0.003, 0, 0));     // hub flanges
    return spin;
  };
  const rearWheel = wheel(bike, rear), frontWheel = wheel(steer, rel(front));

  // Cockpit: stem, bar, brake levers. Grips (or bar tape) are their own slot.
  const cockpit = part('bars', steer), clamp = rel(V(L.clamp)), stemTop = rel(V(L.stemTop));
  tube(cockpit, metal, 0.012, rel(headTop), stemTop);
  ball(cockpit, metal, 0.015, stemTop);
  if (bars.type === 'bullmoose') for (const s of [-1, 1]) tube(cockpit, metal, 0.009, stemTop, clamp.clone().add(v(s * 0.07, 0, 0)));
  else tube(cockpit, metal, 0.013, stemTop, clamp);
  const wrap = mat(parts.grips.color), grips = part('grips', steer), levers = part('levers', steer), shifters = part('shifters', steer);
  const lever = mat(parts.levers.color ?? SILVER), pod = mat(parts.shifters.color ?? BLACK);
  for (const s of [-1, 1]) {
    const line = L.bar.line.map(p => clamp.clone().add(v(s * p[0], p[1], p[2])));
    for (let i = 0; i < line.length - 1; i++) {
      tube(cockpit, metal, 0.011, line[i], line[i + 1]);
      if (i) ball(cockpit, metal, 0.011, line[i]);                                                        // rounds off each bend
      if (i >= L.bar.gripFrom) tube(grips, wrap, bars.type === 'drop' ? 0.013 : 0.016, line[i], line[i + 1]);   // grip or tape
      if (i > L.bar.gripFrom) ball(grips, wrap, bars.type === 'drop' ? 0.013 : 0.016, line[i]);
    }
    ball(grips, wrap, bars.type === 'drop' ? 0.014 : 0.017, line[line.length - 1]);                      // bar end
    if (bars.type === 'drop') {     // brake hood and lever
      const hood = line[2].clone().add(v(0, 0.02, 0.02));
      shape(levers, new THREE.BoxGeometry(0.03, 0.05, 0.035), mat(BLACK), hood);
      tube(levers, lever, 0.005, hood.clone().add(v(0, -0.01, 0.02)), line[4].clone().add(v(0, 0, 0.035)));
    } else {                        // lever ahead of the grip, on a clamp
      const a = line[L.bar.gripFrom], b = line[L.bar.gripFrom + 1];
      ball(levers, mat(BLACK), 0.015, a.clone().add(v(0, -0.008, 0.012)));
      tube(levers, lever, 0.005, a.clone().add(v(0, -0.012, 0.03)), along(a, b, 0.7).add(v(0, -0.02, 0.04)));
    }
    if (parts.shifters.type === 'barend') {    // a lever plugged into the end of the bar
      const end = line[line.length - 1];
      tube(shifters, pod, 0.006, end, end.clone().add(v(s * 0.01, -0.04, -0.01)));
    } else if (parts.shifters.id !== 'none' && bars.type !== 'drop') {   // a pod or twist grip inboard of the lever
      const a = line[L.bar.gripFrom], b = line[Math.max(0, L.bar.gripFrom - 1)];
      if (parts.shifters.type === 'grip') tube(shifters, pod, 0.018, a, along(a, b, 0.5));
      else shape(shifters, new THREE.BoxGeometry(0.03, 0.02, 0.03), pod, along(a, b, 0.4).add(v(0, -0.018, 0.012)));
    }
  }

  // Saddle and post: a broad rear and a narrow nose.
  const seat = part('saddle', bike), top = V(L.saddle), leather = mat(saddle.color);
  tube(seat, metal, 0.012, cluster, top.clone().add(v(0, -0.03, 0)));
  shape(seat, new THREE.SphereGeometry(0.5, 16, 10), leather, top.clone().add(v(0, -0.004, -0.05))).scale.set(saddle.w, 0.05, 0.2);
  shape(seat, new THREE.SphereGeometry(0.5, 12, 8), leather, top.clone().add(v(0, -0.006, 0.08))).scale.set(saddle.w * 0.42, 0.04, 0.17);
  for (const s of [-1, 1]) tube(seat, metal, 0.003, top.clone().add(v(s * 0.02, -0.03, -0.09)), top.clone().add(v(s * 0.02, -0.03, 0.08)));   // rails

  // Drivetrain: cranks and rings (turn with the pedals), cogs (turn with the wheel), derailleurs and
  // chain. Each is its own slot, so each flies on and off by itself.
  const TOOTH = 0.00202, alloy = mat(dt.color);
  const crank = new THREE.Group();
  crank.position.copy(bb);
  bike.add(crank);
  const cranks = part('cranks', crank), rings = [...dt.rings].sort((a, b) => b - a);
  const ringX = i => -0.045 - (rings.length - 1 - i) * 0.007;
  rings.forEach((teeth, i) => {     // each chainring is a hoop, held by a five-arm spider
    const hoop = shape(cranks, new THREE.TorusGeometry(teeth * TOOTH - 0.004, 0.005, 6, 44), alloy, v(ringX(i), 0, 0));
    hoop.rotation.y = Math.PI / 2;
    hoop.scale.z = 0.5;
  });
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + 0.3, r = rings[0] * TOOTH - 0.004;
    tube(cranks, alloy, 0.006, v(ringX(0), 0, 0), v(ringX(0), Math.cos(a) * r, Math.sin(a) * r));
  }
  const platforms = part('pedals', crank), [pedalW, pedalL] = parts.pedals.size;
  const pedals = [-1, 1].map(s => {            // s = -1 is the right side; its crank starts pointing down
    tube(cranks, alloy, 0.011, v(s * 0.072, 0, 0), v(s * 0.072, s * CRANK, 0));
    ball(cranks, alloy, 0.016, v(s * 0.072, 0, 0));
    tube(cranks, metal, 0.006, v(s * 0.072, s * CRANK, 0), v(s * PEDAL_X, s * CRANK, 0));                // pedal axle
    return shape(platforms, new THREE.BoxGeometry(pedalW, 0.02, pedalL), mat(parts.pedals.color), v(s * PEDAL_X, s * CRANK, 0));
  });
  const [small, big] = dt.cogs.map(t => t * TOOTH);
  const cogs = shape(part('cassette', rearWheel), new THREE.CylinderGeometry(small, big, 0.03, 32), mat(parts.cassette.color), v(-0.04, 0, 0));
  cogs.rotation.z = Math.PI / 2;               // small cog outboard
  const links = part('chain', bike), ringR = rings[0] * TOOTH, cx = ringX(0);
  const chain = mat(parts.chain.color ?? 0x3a3a3e), cage = parts.rearMech.id !== 'none' ? 0.05 + dt.cogs[1] * 0.0015 : 0;
  const lower = rear.clone().add(v(cx, -0.06 - cage, 0.03));
  tube(links, chain, 0.004, v(cx, bb.y + ringR, bb.z), v(cx, rear.y + small, rear.z));
  tube(links, chain, 0.004, v(cx, bb.y - ringR, bb.z), cage ? lower : v(cx, rear.y - small, rear.z));
  if (cage) {                                  // rear derailleur: body, cage and two jockey wheels
    const gears = part('rearMech', bike), body = mat(parts.rearMech.color);
    shape(gears, new THREE.BoxGeometry(0.03, 0.04, 0.05), body, rear.clone().add(v(cx - 0.012, -0.045, 0)));
    tube(gears, body, 0.006, rear.clone().add(v(cx - 0.008, -0.06, 0)), lower.clone().add(v(-0.008, 0, 0)));
    for (const at of [rear.clone().add(v(cx, -0.065, 0)), lower]) tube(gears, mat(BLACK), 0.02, at.clone().add(v(-0.004, 0, 0)), at.clone().add(v(0.004, 0, 0)));
    tube(links, chain, 0.004, lower, v(cx, rear.y - small * 0.6, rear.z + 0.01));
  }
  if (parts.frontMech.id !== 'none') shape(part('frontMech', bike), new THREE.BoxGeometry(0.03, 0.035, 0.05), mat(parts.frontMech.color), v(cx, bb.y + ringR + 0.012, bb.z - 0.012));

  // Brakes: a pair of arms on the fork and on the seat stays, level with the rim.
  const bossY = rear.y + L.rim - 0.03;
  const brake = (g, at) => {
    const m = mat(brakes.color);
    for (const s of [-1, 1]) {
      const boss = at.clone().add(v(s * 0.045, 0, 0));
      shape(g, new THREE.BoxGeometry(0.015, 0.012, 0.035), mat(BLACK), at.clone().add(v(s * 0.03, 0.03, 0)));   // pad
      if (brakes.type === 'v') tube(g, m, 0.007, boss, boss.clone().add(v(0, 0.105, 0)));
      else {
        const tip = boss.clone().add(v(s * 0.04, 0.035, 0));
        tube(g, m, 0.007, boss, tip);
        tube(g, mat(0x55585e), 0.0025, tip, at.clone().add(v(0, 0.1, 0)));    // straddle wire
      }
    }
    if (brakes.type === 'v') tube(g, mat(0x55585e), 0.003, at.clone().add(v(-0.045, 0.1, 0)), at.clone().add(v(0.045, 0.1, 0)));
  };
  brake(part('brakes', steer), rel(along(front, crown, (bossY - front.y) / (crown.y - front.y))));
  brake(part('brakes', bike), along(rear, stayTop, (bossY - rear.y) / (stayTop.y - rear.y)));

  // Cargo
  const deckY = 2 * L.R + 0.03;
  if (cargo.type === 'porteur' || cargo.type === 'basket') {
    const g = part('cargo', steer), c = rel(v(0, deckY, front.z + 0.03));
    const basket = cargo.type === 'basket', w = basket ? 0.38 : 0.36, l = basket ? 0.25 : 0.3;
    const deck = rect(g, metal, basket ? 0.004 : 0.006, c, w, l);
    for (const z of [-l / 4, 0, l / 4]) tube(g, metal, 0.004, c.clone().add(v(-w / 2, 0, z)), c.clone().add(v(w / 2, 0, z)));
    if (basket) {                   // wire sides
      const rim = rect(g, metal, 0.005, c.clone().add(v(0, 0.12, 0)), w + 0.03, l + 0.03);
      deck.forEach((p, i) => {
        for (const t of [0, 0.33, 0.66]) tube(g, metal, 0.003, along(p, deck[(i + 1) % 4], t), along(rim[i], rim[(i + 1) % 4], t));
      });
    } else rect(g, metal, 0.005, c.clone().add(v(0, 0.045, 0)), w, l);        // low rail
    for (const s of [-1, 1]) tube(g, metal, 0.005, rel(front).add(v(s * 0.065, 0, 0)), c.clone().add(v(s * w * 0.4, 0, 0)));
    tube(g, metal, 0.005, rel(crown), c.clone().add(v(0, 0, -l / 2)));
  }
  if (cargo.type === 'rear') {
    const g = part('cargo', bike), m = mat(BLACK), c = v(0, deckY, rear.z - 0.03);
    const deck = rect(g, m, 0.005, c, 0.13, 0.34);
    for (const s of [-1, 1]) {
      const axle = rear.clone().add(v(s * 0.07, 0, 0));
      tube(g, m, 0.005, axle, s < 0 ? deck[0] : deck[1]);
      tube(g, m, 0.005, axle, c.clone().add(v(s * 0.065, 0, 0.05)));
      tube(g, m, 0.004, s < 0 ? deck[3] : deck[2], cluster.clone().add(v(s * 0.015, -0.03, 0)));
    }
  }

  // Rider: torso, head and cap move as one when standing; arms and legs are re-aimed every frame.
  let limbs = null, body = null;
  if (rider) {
    const shirt = mat(0xd9603b), skin = mat(0xe0b090), shorts = mat(0x2d3a4f), hip = V(L.hip), neck = V(L.shoulder).setX(0);
    const spine = neck.clone().sub(hip).normalize();
    body = new THREE.Group();
    bike.add(body);
    tube(body, shirt, 0.125, hip.clone().addScaledVector(spine, 0.05), neck.clone().addScaledVector(spine, 0.02));
    ball(body, shirt, 0.125, neck.clone().addScaledVector(spine, 0.02)).scale.set(1.35, 0.8, 1);          // shoulders
    ball(body, shorts, 0.13, hip.clone().addScaledVector(spine, 0.04)).scale.set(1.15, 0.9, 1);            // hips
    const head = neck.clone().addScaledVector(spine, 0.19).add(v(0, 0.04, 0.02));
    tube(body, skin, 0.045, neck.clone().addScaledVector(spine, 0.04), head);
    ball(body, skin, 0.105, head);
    const cap = shape(body, new THREE.SphereGeometry(0.112, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x2f6b3c), head.clone().add(v(0, 0.012, 0)));
    cap.rotation.x = -0.25;
    shape(body, new THREE.BoxGeometry(0.13, 0.012, 0.09), mat(0x2f6b3c), head.clone().add(v(0, 0.03, 0.12)));   // the cap's peak
    const limb = (m, r) => tube(bike, m, r, v(0, 0, 0), v(0, 1, 0));
    limbs = [-1, 1].map(() => ({
      thigh: limb(shorts, 0.068), shin: limb(skin, 0.045), arm: limb(skin, 0.038),
      knee: ball(bike, skin, 0.05, v(0, 0, 0)), hand: ball(bike, skin, 0.045, v(0, 0, 0)),
      shoe: shape(bike, new THREE.BoxGeometry(0.095, 0.06, 0.26), mat(0x5a3b28), v(0, 0, 0)),
    }));
  }

  bike.userData = { L, slots, rearWheel, frontWheel, steer, crank, pedals, limbs, body, spinF: 0, spinR: 0, stand: 0, level: 0 };
  return bike;
}

// Put the bike where the physics says it is and animate wheels, cranks and the rider.
export function poseBike(bike, b, pedalling, dt) {
  const u = bike.userData, L = u.L;
  // A wheelie tips the bike back about the rear tyre's contact patch, not its middle.
  const back = L.rear[2] * (1 - Math.cos(b.wheelie));
  bike.position.set(b.x + Math.sin(b.heading) * back, b.y - L.rear[2] * Math.sin(b.wheelie), b.z + Math.cos(b.heading) * back);
  // Out of the saddle and pedalling, the bike rocks from side to side under the rider with each stroke.
  u.stand += (b.stand - u.stand) * Math.min(1, dt * 10);
  const vf = b.vx * Math.sin(b.heading) + b.vz * Math.cos(b.heading);
  // Backing up, the rider slides off the saddle, puts both feet down and waddles: one full
  // left-right pair of steps every 0.7 m, the bike and body swaying with them.
  u.waddle = (u.waddle || 0) + ((b.backing ? 1 : 0) - (u.waddle || 0)) * Math.min(1, dt * 8);
  u.step = (u.step || 0) + Math.abs(vf) * dt / 0.7 * Math.PI * 2 * (b.backing ? 1 : 0);
  const sway = Math.sin(u.step) * u.waddle;
  const rock = (pedalling && !b.walking ? 0.075 * u.stand * Math.sin(b.crank) : 0) + 0.035 * sway;
  bike.rotation.set(-b.pitch - b.wheelie, b.heading, b.lean + rock, 'YXZ');

  u.spinF += vf * dt / L.R;
  if (!b.skid) u.spinR += vf * dt / L.R;       // a skidding rear wheel is locked
  u.frontWheel.rotation.x = u.spinF;
  u.rearWheel.rotation.x = u.spinR;
  u.steer.rotation.y = -b.steer;
  // Cranks turn with the physics while pedalling; coasting, they settle level, the ready position.
  u.level += ((pedalling ? 0 : 1) - u.level) * Math.min(1, dt * 6);
  const flat = Math.round((b.crank - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2, crankAngle = b.crank + (flat - b.crank) * u.level;
  u.crank.rotation.x = crankAngle;

  // The rider moves on the bike. The body follows the ground more smoothly than the bike does (the
  // legs soak up the lumps, fully when standing or coasting, a little when seated and pedalling);
  // it shifts forward on climbs and back on descents, tucks in the air, turns into corners and
  // stays upright while the bike rocks.
  u.floatY = u.floatY === undefined ? b.y : u.floatY + (b.y - u.floatY) * Math.min(1, dt * 9);
  if (Math.abs(u.floatY - b.y) > 1) u.floatY = b.y;      // a teleport, not a bump
  const legs = 0.3 + 0.7 * Math.max(u.stand, u.level);
  const soak = Math.max(-0.11, Math.min(0.13, u.floatY - b.y)) * legs;
  const up = 0.11 * u.stand + soak - (b.grounded ? 0 : 0.05) - 0.1 * u.waddle;
  const fwd = 0.1 * u.stand + Math.max(-0.1, Math.min(0.08, b.pitch * 0.35)) + 0.12 * u.waddle;
  const side = 0.05 * sway;                  // the waddle shifts the rider's weight from foot to foot
  if (u.body) {
    u.body.position.set(side, up, fwd);
    u.body.rotation.set(0, -b.steer * 0.5, -rock * 0.8);
    u.body.updateMatrix();
  }
  // Limbs join the body where it actually is: its turn and counter-roll swing the shoulders several cm
  // when standing, so the joints go through the body's whole transform, not just its shift.
  const onBody = (x, y, z) => v(x, y, z).applyMatrix4(u.body.matrix);   // limbs exist only with a body

  const cs = Math.cos(b.steer), sn = Math.sin(b.steer);
  [-1, 1].forEach((s, i) => {
    u.pedals[i].rotation.x = -crankAngle;      // keep the pedals level
    if (!u.limbs) return;
    const limb = u.limbs[i];

    // Leg: two bones from hip to pedal, knee bent forward.
    const hip = onBody(s * 0.09, L.hip[1], L.hip[2]);
    const foot = v(s * PEDAL_X, L.bb[1] + s * CRANK * Math.cos(crankAngle) + 0.05, L.bb[2] + s * CRANK * Math.sin(crankAngle));
    if (u.waddle > 0.001) {                    // off the pedal and onto the ground: planted feet slide forward under the bike, then lift and swing back
      const p = u.step + (s > 0 ? Math.PI : 0);
      foot.lerp(v(s * 0.25, 0.04 + 0.08 * Math.max(0, Math.sin(p)), L.bb[2] + 0.12 + 0.17 * Math.cos(p)), u.waddle);
    }
    const dy = foot.y - hip.y, dz = foot.z - hip.z, reach = Math.hypot(dy, dz);
    const d = Math.min(reach, THIGH + SHIN - 0.001);
    const along = (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * d);
    const out = Math.sqrt(Math.max(0, THIGH * THIGH - along * along));
    const uy = dy / reach, uz = dz / reach;
    const knee = v((hip.x + foot.x) / 2, hip.y + uy * along + uz * out, hip.z + uz * along - uy * out);
    setTube(limb.thigh, hip, knee);
    setTube(limb.shin, knee, foot);
    limb.knee.position.copy(knee);
    limb.shoe.position.set(foot.x, foot.y - 0.02, foot.z + 0.04);

    // Arm: shoulder to the grip, which swings with the bars.
    const gx = s * (L.hand[0] - 0.02), gz = L.hand[2] - L.pivotZ;
    const grip = v(gx * cs - gz * sn, L.hand[1] + 0.03, L.pivotZ + gx * sn + gz * cs);
    setTube(limb.arm, onBody(s * L.shoulder[0], L.shoulder[1], L.shoulder[2]), grip);
    limb.hand.position.copy(grip);
  });
}
