// Crashes with the rider thrown off (Settings › Ragdoll crashes). The rider is a set of points joined by
// sticks of fixed length (Verlet); the bike is five points held rigid (both hubs, the saddle, both bar
// ends). Both fall under gravity, slide to a stop on the ground and stop at trees, rocks and walls. When
// everything lies still, the rider gets up and the ride goes on. No rendering: bikeMesh.js draws it.
// The riding physics is not touched; physics.js only reports what was hit (b.hit) for main.js to decide.
import { BIKE } from './world.js';
import { FLIP_MIDDLE, SQUARE } from './physics.js';

const G = 9.8;
const STEP = 1 / 240;     // s: the longest substep; short steps keep the sticks from stretching
const ITER = 8;           // passes over the sticks per substep
const SLIDE = 0.65;       // friction of a body or a bike on the ground
const BOUNCE = 0.25;      // how much of the speed into a tree or a wall comes back out
// When to call a crash. 25 km/h into a trunk, a rock or a wall, and squarely (SQUARE, physics.js: a clip is ridden off); and every
// crash physics.js already names (over the bars, looped out, washed out, landed sideways) once the ride was going faster than a walk.
// Never how hard a landing was (Finn, 2026-12-26: "fall damage is 0"): it was 9 m/s into the ground, a flat landing off about 4 m.
export const CRASH = { hit: 7, named: 2.5 };
export const thrown = b => b.hit > CRASH.hit && b.square >= SQUARE;

export const JOINTS = ['head', 'neck', 'pelvis', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR',
  'hipL', 'hipR', 'kneeL', 'kneeR', 'footL', 'footR'];
const RADIUS = { head: 0.11, neck: 0.1, pelvis: 0.12, handL: 0.05, handR: 0.05, footL: 0.06, footR: 0.06 };
// Sticks: the torso is braced into one rigid piece; arms and legs bend at elbows and knees.
const TORSO = ['neck', 'pelvis', 'shoulderL', 'shoulderR', 'hipL', 'hipR'];
const LIMBS = [['head', 'neck'], ['head', 'shoulderL'], ['head', 'shoulderR'], ['shoulderL', 'elbowL'], ['elbowL', 'handL'],
  ['shoulderR', 'elbowR'], ['elbowR', 'handR'], ['hipL', 'kneeL'], ['kneeL', 'footL'], ['hipR', 'kneeR'], ['kneeR', 'footR']];
// A bent joint never folds flat: shoulder to hand and hip to foot keep at least this share of their full reach.
const FOLD = [['shoulderL', 'handL', 0.35], ['shoulderR', 'handR', 0.35], ['hipL', 'footL', 0.4], ['hipR', 'footR', 0.4]];
export const BIKE_POINTS = ['rear', 'front', 'saddle', 'barL', 'barR'];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => mul(a, 1 / (len(a) || 1));

// Bike-local (x left, y up, z forward, as bikeMesh draws it) to world, for the bike as physics.js has it:
// turned by heading, pitched, leaned (the same order as poseBike's 'YXZ' rotation).
function toWorld(b, [x, y, z]) {
  const cl = Math.cos(b.lean), sl = Math.sin(b.lean), cp = Math.cos(-b.pitch), sp = Math.sin(-b.pitch), ch = Math.cos(b.heading), sh = Math.sin(b.heading);
  [x, y] = [x * cl - y * sl, x * sl + y * cl];
  [y, z] = [y * cp - z * sp, y * sp + z * cp];
  if (b.flipOver) {                                      // part way round a flip, about its middle (as bikeMesh.js draws it)
    const c = Math.cos(-b.flipOver), s = Math.sin(-b.flipOver), my = FLIP_MIDDLE * cp, mz = FLIP_MIDDLE * sp;
    [y, z] = [my + (y - my) * c - (z - mz) * s, mz + (y - my) * s + (z - mz) * c];
  }
  [x, z] = [x * ch + z * sh, -x * sh + z * ch];
  return [b.x + x, b.y + y, b.z + z];
}

// Where the rider's joints are on the bike, in bike-local coordinates: seated (or standing) with the
// cranks level, hands on the grips. L is geometry.js's layout for the build.
function riderPose(L, stand) {
  const up = 0.11 * stand, fwd = 0.1 * stand, body = ([x, y, z]) => [x, y + up, z + fwd];
  const hip = L.hip, neck = [0, L.shoulder[1], L.shoulder[2]], spine = unit(sub(neck, hip));
  const p = {
    pelvis: body([0, hip[1] + 0.04, hip[2]]), neck: body(neck),
    head: body(add(add(neck, mul(spine, 0.19)), [0, 0.04, 0.02])),
  };
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    p['shoulder' + k] = body([s * L.shoulder[0], L.shoulder[1], L.shoulder[2]]);
    p['hand' + k] = [s * (L.hand[0] - 0.02), L.hand[1] + 0.03, L.hand[2]];
    p['elbow' + k] = add(mul(add(p['shoulder' + k], p['hand' + k]), 0.5), [s * 0.06, -0.05, 0]);
    p['hip' + k] = body([s * 0.09, hip[1], hip[2]]);
    const foot = p['foot' + k] = [s * 0.12, L.bb[1] + 0.05, L.bb[2] + s * 0.17], h = p['hip' + k];
    // The knee, bent forward, where a 0.44 m thigh and a 0.47 m shin meet.
    const dy = foot[1] - h[1], dz = foot[2] - h[2], reach = Math.hypot(dy, dz), d = Math.min(reach, 0.909);
    const along = (0.44 ** 2 + d * d - 0.47 ** 2) / (2 * d), out = Math.sqrt(Math.max(0, 0.44 ** 2 - along * along));
    p['knee' + k] = [(h[0] + foot[0]) / 2, h[1] + dy / reach * along + dz / reach * out, h[2] + dz / reach * along - dy / reach * out];
  }
  return p;
}

function bikePose(L) {
  return { rear: L.rear, front: L.front, saddle: L.saddle, barL: [L.hand[0], L.hand[1], L.hand[2]], barR: [-L.hand[0], L.hand[1], L.hand[2]] };
}

// A body of points: each { p, q (where it was a substep ago), r }, with sticks [i, j, length, kind].
function body(names, world, radius, vel) {
  const pts = names.map(n => {
    const p = world[n], v = vel(p, n);
    return { p: [...p], q: sub(p, mul(v, STEP)), r: radius(n) };
  });
  return { names, pts, sticks: [] };
}
const stick = (B, a, b, kind = 'fixed', k = 1) => {
  const i = B.names.indexOf(a), j = B.names.indexOf(b);
  B.sticks.push([i, j, len(sub(B.pts[i].p, B.pts[j].p)) * k, kind]);
};

// Start a crash. b is the bike from physics.js (its position and lean the moment it happened), v0 the
// velocity it had just before (the hit has already taken some away from b), L the layout, and kind one
// of 'hit' (with n, the way out of what was hit), 'over the bars!', 'looped out!', 'washed out!',
// or 'landed sideways!'. random gives a little variety (Math.random in the game); world, to
// start clear of the trunk or wall.
export function startCrash(b, v0, L, kind, { n = null, random = Math.random, world = null } = {}) {
  const fx = Math.sin(b.heading), fz = Math.cos(b.heading), fwd = [fx, 0, fz], right = [-fz, 0, fx];
  const speed = Math.hypot(v0[0], v0[2]), jiggle = () => (random() - 0.5) * 0.6;
  const tilt = up => cross([0, 1, 0], up);   // the spin axis that swings what is above the pivot towards up
  const side = Math.sign(b.lean) || (random() < 0.5 ? -1 : 1);
  const riderLocal = riderPose(L, b.stand || 0), bikeLocal = bikePose(L);
  const rider = Object.fromEntries(Object.entries(riderLocal).map(([k, p]) => [k, toWorld(b, p)]));
  const frame = Object.fromEntries(Object.entries(bikeLocal).map(([k, p]) => [k, toWorld(b, p)]));
  const feet = mul(add(rider.footL, rider.footR), 0.5);

  // Each kind: the rider's velocity, and a spin (axis times rad/s) about a pivot; the same for the bike.
  let rv = v0, rspin = [0, 0, 0], rpivot = feet, bv = [b.vx, 0, b.vz], bspin = [0, 0, 0], bpivot = frame.front;
  if (kind === 'hit' || kind === 'over the bars!') {
    // The bike stops; the rider carries on, up and over the front, head first.
    rv = add(mul(v0, 0.85), [0, 1.2 + 0.12 * speed, 0]);
    rspin = mul(tilt(fwd), (0.45 + jiggle() * 0.3) * speed);
    if (kind === 'hit' && n) bv = add(bv, mul([n[0], 0, n[1]], 0.25 * speed));   // the bike bounces back off the trunk a little
    bspin = mul(tilt(fwd), (kind === 'hit' ? 0.2 : 0.5) * speed);                 // and its back wheel kicks up
    rspin = add(rspin, mul(fwd, jiggle() * 2));
  } else if (kind === 'looped out!') {
    // Off the back: the bike goes over backwards and the rider sits down hard behind it.
    rv = add(mul(v0, 0.5), [0, 1, 0]);
    rspin = mul(tilt(fwd), -2.5);
    bpivot = frame.rear; bspin = mul(tilt(fwd), -3);
    bv = mul(v0, 0.4);
  } else {
    // A low-side: the wheels slide out and bike and rider go down on the side they were leaning to.
    rv = mul(v0, 0.9);
    rspin = mul(tilt(mul(right, side)), 2.5 + speed * 0.12);
    bspin = mul(tilt(mul(right, side)), 3);
    bpivot = mul(add(frame.rear, frame.front), 0.5);
    bv = mul(v0, 0.85);
  }
  rv = add(rv, [jiggle() * 0.5, 0, jiggle() * 0.5]);
  bspin = add(bspin, mul(tilt(mul(right, side)), 1.5));   // with nobody on it, a bike falls over on its side
  const spun = (v, spin, pivot) => p => add(v, cross(spin, sub(p, pivot)));
  const R = body(JOINTS, rider, n => RADIUS[n] ?? 0.08, spun(rv, rspin, rpivot));
  TORSO.forEach((a, i) => TORSO.slice(i + 1).forEach(b => stick(R, a, b)));
  LIMBS.forEach(([a, b]) => stick(R, a, b));
  FOLD.forEach(([a, b, k]) => stick(R, a, b, 'least', k));
  const B = body(BIKE_POINTS, frame, n => n === 'rear' ? L.R : n === 'front' ? L.Rf : 0.03, spun(add(bv, [0, Math.max(0, v0[1] || 0) * 0.3, 0]), bspin, bpivot));
  BIKE_POINTS.forEach((a, i) => BIKE_POINTS.slice(i + 1).forEach(b => stick(B, a, b)));
  // physics.js keeps only the bike's middle out of the trunk, so the front wheel and the rider's hands
  // start inside it: step each body back out, whole, before it moves.
  if (world) for (const X of [R, B]) for (let tries = 0; tries < 30; tries++) {
    let most = 0, way = null;
    for (const pt of X.pts) {
      const hit = world.blocked(pt.p[0], pt.p[2], pt.p[1] - world.height(pt.p[0], pt.p[2]));
      const push = hit ? hit[2] - BIKE + Math.min(pt.r, 0.3) : 0;
      if (push > most) { most = push; way = hit; }
    }
    if (!way) break;
    for (const pt of X.pts) for (const p of [pt.p, pt.q]) { p[0] += way[0] * (most + 0.01); p[2] += way[1] * (most + 0.01); }
  }
  return { kind, rider: R, bike: B, wheel: L.R, t: 0, still: 0, bumps: 0, hardest: 0 };
}

// The lowest point of a wheel: a disc of radius r round its hub, square to the bike's side.
function wheelLow(hub, r, side) {
  const d = sub([0, -1, 0], mul(side, -side[1])), k = len(d);
  return k < 0.15 ? null : add(hub, mul(d, r / k));   // lying flat, the hub itself is what touches
}

function settle(B, world, isBike, crash, h) {
  const side = isBike ? unit(sub(B.pts[3].p, B.pts[4].p)) : null;
  for (let it = 0; it < ITER; it++) {
    for (const [i, j, rest, kind] of B.sticks) {
      const a = B.pts[i].p, b = B.pts[j].p, d = sub(b, a), l = len(d) || 1e-6;
      if (kind === 'least' && l >= rest) continue;
      const fix = mul(d, (l - rest) / l / 2);
      a[0] += fix[0]; a[1] += fix[1]; a[2] += fix[2];
      b[0] -= fix[0]; b[1] -= fix[1]; b[2] -= fix[2];
    }
    B.pts.forEach((pt, k) => {
      const p = pt.p, wheel = isBike && k < 2;
      // The ground: what touches it is the bottom of the wheel (a disc) or of a ball of radius r.
      const low = wheel ? wheelLow(p, pt.r, side) : null, r = wheel ? (low ? 0 : 0.04) : pt.r;
      const at = low || p, ground = world.height(at[0], at[2]), under = ground + r - at[1];
      if (under > 0) {
        const into = (pt.q[1] - p[1]) / h;        // m/s down into the ground, for the thud
        p[1] += under;
        if (it === 0 && into > 2) { crash.bumps++; crash.hardest = Math.max(crash.hardest, into); }
        // Friction: the slide along the ground loses as much as the push out of it allows, times SLIDE.
        const vx = p[0] - pt.q[0], vz = p[2] - pt.q[2], vh = Math.hypot(vx, vz);
        if (vh > 0) { const keep = Math.max(0, 1 - SLIDE * under / vh); pt.q[0] = p[0] - vx * keep; pt.q[2] = p[2] - vz * keep; }
      }
      // Trees, rocks, logs and walls. world.blocked keeps the bike's own room (BIKE) round its centre;
      // a hand or a hub needs only its own radius.
      const hit = world.blocked(p[0], p[2], p[1] - (at === p ? ground : world.height(p[0], p[2])));     // (straight under it, the ground is the one just asked for)
      if (hit) {
        const [nx, nz, depth] = hit, push = depth - BIKE + Math.min(pt.r, 0.3);
        if (push > 0) {
          p[0] += nx * push; p[2] += nz * push;
          const v = sub(p, pt.q), vn = v[0] * nx + v[2] * nz;
          if (vn < 0) {
            pt.q[0] = p[0] - (v[0] - (1 + BOUNCE) * vn * nx) * 0.8; pt.q[2] = p[2] - (v[2] - (1 + BOUNCE) * vn * nz) * 0.8;
            if (it === 0 && -vn / h > 3) { crash.bumps++; crash.hardest = Math.max(crash.hardest, -vn / h); }
          }
        }
      }
    });
  }
}

// Move the crash on by dt, in fixed substeps. Returns true once rider and bike have lain still for 0.3 s (or after 2.6 s: since 2026-12-28, when it came on for everybody; it was 0.6 and 4.5).
export function stepCrash(c, dt, world) {
  c.acc = (c.acc || 0) + dt;
  for (; c.acc >= STEP; c.acc -= STEP) {
    for (const B of [c.rider, c.bike]) {
      for (const pt of B.pts) {
        const p = pt.p, v = mul(sub(p, pt.q), 0.999);   // a breath of air drag
        pt.q = [...p];
        p[0] += v[0]; p[1] += v[1] - G * STEP * STEP; p[2] += v[2];
      }
      settle(B, world, B === c.bike, c, STEP);
    }
  }
  c.t += dt;
  const fastest = Math.max(...[...c.rider.pts, ...c.bike.pts].map(pt => len(sub(pt.p, pt.q)) / STEP));
  c.still = fastest < 0.5 ? c.still + dt : 0;
  return c.still > 0.3 || c.t > 2.6;
}

export const joint = (c, name) => c.rider.pts[JOINTS.indexOf(name)].p;
export const bikePoint = (c, name) => c.bike.pts[BIKE_POINTS.indexOf(name)].p;

// The bike's frame where it lies: origin (bikeMesh's, on the ground under the middle of the bike) and
// its local axes x (left), y (up), z (forward), each in world coordinates. L is the layout again.
export function bikeFrame(c, L) {
  const rear = bikePoint(c, 'rear'), front = bikePoint(c, 'front');
  const z = unit(sub(front, rear));
  let x = sub(bikePoint(c, 'barL'), bikePoint(c, 'barR'));
  x = unit(sub(x, mul(z, dot(x, z))));
  const y = cross(z, x);
  const origin = sub(sub(sub(rear, mul(x, L.rear[0])), mul(y, L.rear[1])), mul(z, L.rear[2]));
  return { origin, x, y, z };
}

// Back on the bike: where it should stand, and which way it points.
export function getUp(c) {
  const rear = bikePoint(c, 'rear'), front = bikePoint(c, 'front');
  return { x: (rear[0] + front[0]) / 2, z: (rear[2] + front[2]) / 2, heading: Math.atan2(front[0] - rear[0], front[2] - rear[2]) };
}

// How far the sticks have stretched or squashed, the worst one as a share of its length (check.mjs).
export function strain(c) {
  let worst = 0;
  for (const B of [c.rider, c.bike]) for (const [i, j, rest, kind] of B.sticks) {
    const l = len(sub(B.pts[i].p, B.pts[j].p));
    if (kind === 'least' && l >= rest) continue;
    worst = Math.max(worst, Math.abs(l - rest) / rest);
  }
  return worst;
}
