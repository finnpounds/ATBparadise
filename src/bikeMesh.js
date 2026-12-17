// Draws a bike (and rider) from a build. Every part is made of simple shapes sized from the
// catalogue's real numbers. Local axes: +z forward, +y up, -x is the rider's right (the drive side).
import * as THREE from 'three';
import { resolve, LACING } from './catalogue.js';
import { layout } from './geometry.js';
import { crankset, pedal, cassette, rearMech, frontMech, chainRun, lever, roadLever, shifter, grip, brakeSet, saddle as saddleMesh, hub as hubMesh, stem as stemMesh, tread, orient, bake, TOOTH, rotor as rotorMesh, discCaliper, ROTOR_X } from './partMesh.js';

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

function tube(parent, mat, radius, a, b, sides = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, sides), mat);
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
  // A part drawn by partMesh.js, placed at `at` in its slot's group.
  const fit = (slot, parent, built, at = v(0, 0, 0)) => {
    built.position.add(at);
    part(slot, parent).add(built);
    return built;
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
  // Disc brakes: a rotor on each hub (the build's rotors, or a plain 160 if it has none) and a caliper behind
  // the fork leg and on the seat stay.
  const disc = brakes.type === 'disc' ? (parts.rotors && parts.rotors.id !== 'none' ? parts.rotors : { size: 160, mount: '6-bolt', style: 'round' }) : null;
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
    const knobs = tread(tyres, L.R, w * 2, mat(BLACK));
    if (knobs) g.add(knobs);
    const valve = shape(g, new THREE.CylinderGeometry(0.003, 0.003, 0.03, 6), metal, v(0, L.rim - 0.025, 0));   // valve stem
    valve.rotation.x = Math.PI;
    // The rim: a box-section hoop as wide as the rim really is, in its own colour.
    const rim = shape(part('rims', spin), new THREE.TorusGeometry(L.rim - 0.009, 0.011, 8, 56), mat(parts.rims.color ?? SILVER), v(0, 0, 0));
    rim.rotation.y = Math.PI / 2;
    rim.scale.z = (parts.rims.inner + 5) / 22;
    // Spokes, as many as the rim and hub are drilled for, alternately to each hub flange. Crossed
    // lacing leaves the hub at an angle (k crossings: k × 720° / n round from the spoke's rim hole),
    // leading and trailing in turn; radial spokes run straight out.
    const n = parts.holes, cross = LACING[parts.lacing[at === rear ? 'rear' : 'front']].cross, spokes = part('spokes', spin), sm = mat(parts.spokes.color ?? SILVER);
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n, r = L.rim - 0.012, x = i % 2 ? 0.026 : -0.026;
      const h = a + (Math.floor(i / 2) % 2 ? 1 : -1) * cross * 4 * Math.PI / n;
      tube(spokes, sm, 0.0012, v(x, Math.cos(h) * 0.022, Math.sin(h) * 0.022), v(x * 0.15, Math.cos(a) * r, Math.sin(a) * r), 4);
    }
    fit('hubs', spin, hubMesh(parts.hubs, mat, { rear: at === rear, holes: n }));
    if (disc) fit('rotors', spin, rotorMesh(disc, mat), v(ROTOR_X, 0, 0));
    return spin;
  };
  const rearWheel = wheel(bike, rear), frontWheel = wheel(steer, rel(front));

  // Cockpit: stem, bar, brake levers. Grips (or bar tape) are their own slot.
  const cockpit = part('bars', steer), clamp = rel(V(L.clamp)), stemTop = rel(V(L.stemTop));
  if (bars.type === 'bullmoose') {             // the bar is its own quill stem
    tube(cockpit, metal, 0.012, rel(headTop), stemTop);
    ball(cockpit, metal, 0.015, stemTop);
    for (const s of [-1, 1]) tube(cockpit, metal, 0.009, stemTop, clamp.clone().add(v(s * 0.07, 0, 0)));
  } else fit('stem', steer, stemMesh(parts.stem, mat, { top: stemTop, clamp, axis: steerer.clone().negate(), head: rel(headTop) }));
  const wrap = mat(parts.grips.color), drop = bars.type === 'drop', sh = parts.shifters;
  // Walk back along the bar from point i by d metres: where that is and which way the bar runs there.
  const back = (line, i, d) => {
    for (let j = i; j > 0; j--) {
      const seg = line[j].distanceTo(line[j - 1]);
      if (d <= seg) return { at: along(line[j], line[j - 1], d / seg), dir: line[j].clone().sub(line[j - 1]).normalize() };
      d -= seg;
    }
    return { at: line[0].clone(), dir: line[1].clone().sub(line[0]).normalize() };
  };
  const leverAt = {}, shifterAt = {};       // where each cable leaves the bars, by side, for the cables below
  for (const s of [-1, 1]) {
    const line = L.bar.line.map(p => clamp.clone().add(v(s * p[0], p[1], p[2])));
    for (let i = 0; i < line.length - 1; i++) {
      tube(cockpit, metal, 0.011, line[i], line[i + 1]);
      if (i) ball(cockpit, metal, 0.011, line[i]);                                                        // rounds off each bend
    }
    const g0 = L.bar.gripFrom, end = line[line.length - 1];
    if (drop) {                     // bar tape, wound from the tops round the drops
      const tape = new THREE.Group();
      for (let i = g0; i < line.length - 1; i++) {
        tube(tape, wrap, 0.013, line[i], line[i + 1]);
        if (i > g0) ball(tape, wrap, 0.013, line[i]);
      }
      ball(tape, wrap, 0.014, end);
      part('grips', steer).add(bake(tape));
      if (parts.levers.id !== 'none') fit('levers', steer, roadLever(parts.levers, mat), line[2].clone().add(v(0, 0.008, -0.012)));
      leverAt[s] = line[1].clone().lerp(line[2], 0.6).add(v(0, -0.01, 0));   // road cables run under the tape and come out by the stem
      shifterAt[s] = leverAt[s];
    } else {
      const a = line[g0], dir = end.clone().sub(a);
      fit('grips', steer, orient(grip(parts.grips, mat, dir.length()), dir, s < 0), a);
      const twist = sh.type === 'grip';
      if (parts.levers.id !== 'none') {             // the lever clamps inboard of the grip (and of a twist shifter)
        const at = back(line, g0, twist ? 0.068 : 0.012);
        fit('levers', steer, orient(lever(parts.levers, mat), dir, s < 0), at.at);   // lined up with the grip, even on a bend
        leverAt[s] = at.at.clone().add(v(-s * 0.01, 0.012, 0.02));
      }
      if (sh.id !== 'none' && sh.type !== 'barend') {
        const at = back(line, g0, twist ? 0.055 : 0.045);
        fit('shifters', steer, orient(shifter(sh, mat), dir, s < 0), at.at);
        shifterAt[s] = at.at.clone().add(v(-s * 0.012, 0.005, 0.015));
      }
    }
    if (sh.type === 'barend') {     // a lever plugged into the end of the bar
      const d = end.clone().sub(line[line.length - 2]);
      fit('shifters', steer, orient(shifter(sh, mat), d, s < 0), end);
      shifterAt[s] = end.clone();
    }
  }

  // Saddle and post.
  const top = V(L.saddle);
  tube(part('saddle', bike), metal, 0.012, cluster, top.clone().add(v(0, -0.045, 0)));
  fit('saddle', bike, saddleMesh(saddle, mat), top);

  // Drivetrain: cranks and rings (turn with the pedals), cogs (turn with the wheel), derailleurs and
  // chain. Each is its own slot, so each flies on and off by itself.
  const crank = new THREE.Group();
  crank.position.copy(bb);
  bike.add(crank);
  fit('cranks', crank, crankset(parts.cranks, mat, { crank: CRANK, armX: 0.072, bolts: parts.ringBolts, caps: parts.crankCaps }));
  const rings = [...dt.rings].sort((a, b) => b - a), ringX = i => -0.045 - (rings.length - 1 - i) * 0.007;
  const pedals = [-1, 1].map(s => {            // s = -1 is the right side; its crank starts pointing down
    tube(part('pedals', crank), metal, 0.005, v(s * 0.075, s * CRANK, 0), v(s * PEDAL_X, s * CRANK, 0));   // pedal axle
    return fit('pedals', crank, pedal(parts.pedals, mat, s), v(s * PEDAL_X, s * CRANK, 0));
  });
  fit('cassette', rearWheel, cassette(parts.cassette, mat));
  const [small] = dt.cogs.map(t => t * TOOTH);
  const links = part('chain', bike), ringR = rings[0] * TOOTH, cx = ringX(0);
  const chain = mat(parts.chain.color ?? 0x3a3a3e), cage = parts.rearMech.id !== 'none' ? 0.05 + dt.cogs[1] * 0.0015 : 0;
  const upper = rear.clone().add(v(cx, -0.065, 0)), lower = rear.clone().add(v(cx, -0.06 - cage, 0.03));
  chainRun(links, chain, v(cx, bb.y + ringR, bb.z), v(cx, rear.y + small, rear.z));
  chainRun(links, chain, v(cx, bb.y - ringR, bb.z), cage ? lower.clone().add(v(0, -0.02, 0)) : v(cx, rear.y - small, rear.z));
  if (cage) {
    fit('rearMech', bike, rearMech(parts.rearMech, mat, { lower: lower.clone().sub(upper), axleY: 0.065 }), upper);
    chainRun(links, chain, lower.clone().add(v(0, 0.02, 0)), upper.clone().add(v(0, -0.022, 0)));
    chainRun(links, chain, upper.clone().add(v(0, 0.022, 0)), v(cx, rear.y - small, rear.z + 0.012));
  }
  bake(links);
  if (parts.frontMech.id !== 'none') {
    const at = v(cx + 0.002, bb.y + ringR + 0.012, bb.z - 0.012), up = (at.y + 0.03 - bb.y) / seatDir.y;
    const onTube = bb.clone().addScaledVector(seatDir, up);
    fit('frontMech', bike, frontMech(parts.frontMech, mat, { clamp: onTube.sub(at), seatDir, seatR: 0.016 * k, tilt: Math.asin(0.012 / ringR) }), at);
  }

  // Brakes: a pair of arms on the fork and on the seat stays, level with the rim.
  const bossY = rear.y + L.rim - 0.03;
  const frontBrake = rel(along(front, crown, (bossY - front.y) / (crown.y - front.y))), rearBrake = along(rear, stayTop, (bossY - rear.y) / (stayTop.y - rear.y));
  let frontCaliper, rearCaliper;
  if (disc) {
    const R = (disc.size ?? 160) / 2000, turn = (d, a) => v(0, d.y * Math.cos(a) + d.z * Math.sin(a), -d.y * Math.sin(a) + d.z * Math.cos(a));
    const leg = rel(crown).sub(rel(front)).setX(0).normalize(), stay = stayTop.clone().sub(rear).setX(0).normalize();
    const fd = turn(leg, 0.55), rd = turn(stay, -0.4);   // behind the fork leg; between the stays
    fit('brakes', steer, discCaliper(brakes, mat, { R, dir: fd }), rel(front).add(v(ROTOR_X, 0, 0)));
    fit('brakes', bike, discCaliper(brakes, mat, { R, dir: rd }), rear.clone().add(v(ROTOR_X, 0, 0)));
    frontCaliper = rel(front).add(v(ROTOR_X + 0.006, 0, 0)).addScaledVector(fd, R + 0.014);
    rearCaliper = rear.clone().add(v(ROTOR_X + 0.006, 0, 0)).addScaledVector(rd, R + 0.014);
  } else {
    fit('brakes', steer, brakeSet(brakes, mat), frontBrake);
    fit('brakes', bike, brakeSet(brakes, mat), rearBrake);
  }

  // Cables. Housing runs from each lever and shifter in a loop to a stop on the frame; bare wire runs
  // along the tubes between stops; a last loop of housing reaches the rear brake and derailleur.
  // Cantilevers stop the housing at a hanger above the brake, V-brakes at the noodle.
  {
    const wire = mat(0x8d9096), bare = (g, a, b) => tube(g, wire, 0.0008, a, b, 4);
    const housing = (g, of, pts) => {
      const h = parts[of], m = mat(h.color);
      g.add(Object.assign(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, h.beads ? 0.0032 : 0.0025, 6), m), { castShadow: true }));
    };
    const vb = brakes.type !== 'canti', bh = brakes.type === 'mini-v' ? 0.08 : 0.105;
    const stop = c => disc ? (c === frontBrake ? frontCaliper : rearCaliper).clone()   // a disc's housing runs all the way to the caliper
      : c.clone().add(vb ? v(0.05, bh + 0.05, 0) : v(0, 0.21, 0));   // where the housing ends above a brake
    const lift = (a, b, up) => a.clone().lerp(b, 0.5).add(v(0, up, 0.06));
    if (leverAt[1] && leverAt[-1]) {
      const bf = part('brakeHousing', steer), br = part('brakeHousing', bike);
      // Front: the left lever (rider's left is +x) to the front brake.
      housing(bf, 'brakeHousing', [leverAt[1], lift(leverAt[1], stop(frontBrake), 0.08), stop(frontBrake)]);
      // Rear: the right lever, round to a stop on the top tube behind the head tube, bare along it, then down to the brake.
      const ttFront = along(headTop, cluster, 0.12).add(v(0.012, 0.02, 0)), ttBack = along(headTop, cluster, 0.9).add(v(0.012, 0.02, 0));
      housing(bf, 'brakeHousing', [leverAt[-1], lift(leverAt[-1], rel(ttFront), 0.1), rel(ttFront).add(v(0.02, 0.03, 0.05)), rel(ttFront)]);
      bare(br, ttFront, ttBack);
      const rb = stop(rearBrake);
      housing(br, 'brakeHousing', [ttBack, ttBack.clone().lerp(rb, 0.5).add(v(0.02, 0.03, -0.03)), rb]);
      if (!vb) { bare(bf, stop(frontBrake), frontBrake.clone().add(v(0, 0.19, 0))); bare(br, rb, rearBrake.clone().add(v(0, 0.19, 0))); }
    }
    // Shift cables: under the down tube to the bottom bracket, then the right one along the chainstay
    // to the rear derailleur and the left one up to the front derailleur.
    const dtTop = along(headBot, bb, 0.12);
    const sideOf = s => v(s * 0.018, -0.012, 0);
    const toFrame = s => {
      const g = part('shiftHousing', steer), end = rel(dtTop.clone().add(sideOf(s)));
      housing(g, 'shiftHousing', [shifterAt[s], lift(shifterAt[s], end, 0.1), end.clone().add(v(s * 0.02, 0.04, 0.03)), end]);
      const gb = part('shiftHousing', bike);
      bare(gb, dtTop.clone().add(sideOf(s)), bb.clone().add(v(s * 0.012, -0.03, 0.03)));
      return gb;
    };
    if (sh.id !== 'none' && parts.rearMech.id !== 'none' && shifterAt[-1]) {
      const gb = toFrame(-1), csStop = along(bb, rear, 0.75).add(v(-0.028, 0.02, 0));
      bare(gb, bb.clone().add(v(-0.012, -0.03, 0.03)), bb.clone().add(v(-0.028, -0.01, -0.03)));
      bare(gb, bb.clone().add(v(-0.028, -0.01, -0.03)), csStop);
      const rd = upper.clone().add(v(-0.012, 0.01, 0.02));
      housing(gb, 'shiftHousing', [csStop, csStop.clone().lerp(rd, 0.5).add(v(-0.02, 0.05, 0.02)), rd]);
    }
    if (sh.id !== 'none' && sh.front && parts.frontMech.id !== 'none' && shifterAt[1]) {
      const gb = toFrame(1), fd = bb.clone().addScaledVector(seatDir, 0.1).add(v(-0.02, 0, 0.02));
      bare(gb, bb.clone().add(v(0.012, -0.03, 0.03)), bb.clone().add(v(-0.01, -0.03, -0.02)));
      bare(gb, bb.clone().add(v(-0.01, -0.03, -0.02)), fd);
    }
  }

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

  // Merge each slot's meshes per material: a detailed bike in a few dozen draw calls. Pedals turn by themselves.
  pedals.forEach(p => { p.userData.keep = true; });
  for (const list of Object.values(slots)) list.forEach(bake);

  bike.userData = { L, slots, rearWheel, frontWheel, steer, crank, pedals, limbs, body, spinF: 0, spinR: 0, stand: 0, level: 0 };
  return bike;
}

// Put the bike where the physics says it is and animate wheels, cranks and the rider.
export function poseBike(bike, b, pedalling, dt) {
  const u = bike.userData, L = u.L;
  // A wheelie tips the bike back about the rear tyre's contact patch, not its middle; a stoppie
  // tips it forward about the front tyre's.
  const tip = b.wheelie - (b.nose || 0), pz = tip >= 0 ? L.rear[2] : L.front[2];
  const back = pz * (1 - Math.cos(tip));
  bike.position.set(b.x + Math.sin(b.heading) * back, b.y - pz * Math.sin(tip), b.z + Math.cos(b.heading) * back);
  // Out of the saddle and pedalling, the bike rocks from side to side under the rider with each stroke.
  u.stand += (b.stand - u.stand) * Math.min(1, dt * 10);
  const vf = b.vx * Math.sin(b.heading) + b.vz * Math.cos(b.heading);
  // Backing up, the rider slides off the saddle, puts both feet down and waddles: one full
  // left-right pair of steps every 0.7 m, the bike and body swaying with them.
  u.waddle = (u.waddle || 0) + ((b.backing ? 1 : 0) - (u.waddle || 0)) * Math.min(1, dt * 8);
  u.step = (u.step || 0) + Math.abs(vf) * dt / 0.7 * Math.PI * 2 * (b.backing ? 1 : 0);
  const sway = Math.sin(u.step) * u.waddle;
  const rock = (pedalling && !b.walking ? 0.075 * u.stand * Math.sin(b.crank) : 0) + 0.035 * sway;
  bike.rotation.set(-b.pitch - tip, b.heading, b.lean + (b.table || 0) + rock, 'YXZ');   // table: laid over in a tabletop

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
    // A saddle set higher than the legs reach: the hip rocks down towards the low pedal, as a rider's does.
    const over = hip.distanceTo(foot) - (THIGH + SHIN - 0.002);
    if (over > 0) hip.lerp(foot, over / hip.distanceTo(foot));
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
