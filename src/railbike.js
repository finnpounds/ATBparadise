// The rail bike and the echo (Finn, 2026-12-24: "The rail bike is super fun. The Echo is wonderful"): an old quarry railway in the woods with a cart you bolt your own
// bike to, and the quarry at its end, where a bell comes back. The rules only: railbikeMesh.js draws it, main.js hands it the frame. A map has it if its places carry
// `railbike` ({ line: [[x, z, y of the rail]...], trestle: [from, to] along it, canyon: [[x, z, half the floor's width]...], floor }); on the others none of this runs.
import { stepBike } from './physics.js';

export const GAUGE = 0.914, DECK = 0.44;    // m: between the rails (a yard gauge, as quarry lines had), and the platform's top over them
export const REAR = -0.46;                  // where along the cart the bike's back axle sits, over the drums it drives
const STOP = 2.1;                           // m from the cart's middle to its buffers
const MASS = 0.5;                           // what your push is worth with the cart to move as well: bike and rider over bike, rider and cart (a guess: 90 kg and 90)
const DRAG = 0.016;                         // the cart's own air drag, 1/m (a guess: all day it rolls at 15 mph, flat out at 20)
const ON = 1.25, OFF = 0.8, TURN = 2.6;     // s: bolting on, getting off, jacking the cart up and swinging it round
export const JOINT = 9.14;                  // m between rail joints: thirty foot rails
const AWAY = 90;                            // m: nearer than this the cart is never moved behind your back
const ss = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// The line by how far along it: at(s) gives { x, z, y, a (the way it runs, as a heading), up (its slope) }.
export function lineOf(pts) {
  const S = [0], n = pts.length;
  for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const A = pts.map((_, i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)]; return Math.atan2(q[0] - p[0], q[1] - p[1]); });
  const G = pts.map((_, i) => { const p = Math.max(0, i - 1), q = Math.min(n - 1, i + 1); return (pts[q][2] - pts[p][2]) / (S[q] - S[p]); });
  const at = s => {
    s = Math.max(0, Math.min(S[n - 1], s));
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
    const k = (s - S[lo]) / (S[hi] - S[lo] || 1), p = pts[lo], q = pts[hi], mix = (a, b) => a + (b - a) * k;
    return { x: mix(p[0], q[0]), z: mix(p[1], q[1]), y: mix(p[2], q[2]), a: A[lo] + wrap(A[hi] - A[lo]) * k, up: mix(G[lo], G[hi]) };
  };
  const near = (x, z) => { let d = 1e9, s = 0; pts.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[1] - z); if (e < d) [d, s] = [e, S[i]]; }); return { d, s }; };
  return { pts, S, len: S[n - 1], at, near };
}

// One railway with its cart. `mode`: '' (standing there), 'on' (bolting on), 'ride', 'turn' (swinging round on its jack) or 'off'.
export function createRail(data) {
  const line = lineOf(data.line), over = data.trestle || [0, 0], least = STOP + 0.4, most = line.len - STOP - 0.4;
  const cart = { s: least + 1.5, dir: 1, v: 0, mode: '', t: 0, swing: 0, jack: 0, brake: 0, roll: 0, sway: 0, swayV: 0, bump: 0, joints: 0, clunk: 0, click: 0 };
  let from = null, to = null, after = '', rear = -0.52;
  const pose = (s = cart.s, dir = cart.dir) => { const p = line.at(s); return { ...p, heading: wrap(p.a + (dir < 0 ? Math.PI : 0) + cart.swing), pitch: Math.atan(p.up) * dir * Math.cos(cart.swing) }; };
  // Where the bike is on the cart: its back axle over the drums, whatever its length.
  const seat = () => { const p = pose(), f = REAR - rear; return { x: p.x + Math.sin(p.heading) * f, z: p.z + Math.cos(p.heading) * f, y: p.y + DECK + cart.jack * 0.1 + f * Math.tan(p.pitch), heading: p.heading, pitch: p.pitch }; };
  const sit = b => {
    const p = seat();
    b.x = p.x; b.z = p.z; b.y = p.y; b.heading = p.heading; b.pitch = p.pitch; b.lean = cart.sway; b.steer = 0; b.vy = 0;
    b.vx = Math.sin(p.heading) * cart.v; b.vz = Math.cos(p.heading) * cart.v; b.grounded = true; b.impact = 0;
  };
  const room = () => cart.dir > 0 ? most - cart.s : cart.s - least;
  const straight = b => { b.wheelie = b.wheelieRate = b.nose = b.noseRate = 0; b.skid = b.fakie = b.carry = b.walking = b.backing = false; b.flip = b.flipOver = 0; b.stall = ''; b.railOn = null; b.rail = 0; b.steerIn = b.leanRate = 0; };

  const rail = {
    line, cart, pose, seat, room, span: over,
    on: () => !!cart.mode, riding: () => cart.mode === 'ride',
    onTrestle: (s = cart.s) => s > over[0] - 1 && s < over[1] + 1,
    // Bolt the bike on: `b` comes up from where it stands. `axle` is how far behind its middle the back axle is (bikeMesh.js L.rear[2]).
    board(b, axle = -0.52) {
      if (cart.mode) return false;
      rear = axle; straight(b);
      Object.assign(cart, { mode: 'on', t: 0, v: 0, click: 0 });
      from = { x: b.x, y: b.y, z: b.z, heading: b.heading, pitch: b.pitch };
      after = room() < 5 ? 'turn' : 'ride';                 // left against the buffers, it is swung round for you
      return true;
    },
    canTurn: () => cart.mode === 'ride' && Math.abs(cart.v) < 0.4 && !rail.onTrestle(),
    turn() { if (!rail.canTurn()) return false; Object.assign(cart, { mode: 'turn', t: 0, v: 0 }); return true; },
    canLeave: () => cart.mode === 'ride' && Math.abs(cart.v) < 1.2 && !rail.onTrestle(),
    // Off beside the track, on whichever side `clear(x, z)` says a bike can stand and the ground is nearest level.
    leave(b, height, clear = () => true) {
      if (!rail.canLeave()) return false;
      const p = pose(), spots = [];
      for (const side of [1, -1]) for (const out of [1.9, 2.4]) for (const along of [0, 1.5, -1.5]) {
        const x = p.x + Math.cos(p.heading) * side * out + Math.sin(p.heading) * along, z = p.z - Math.sin(p.heading) * side * out + Math.cos(p.heading) * along, y = height(x, z);
        if (clear(x, z)) spots.push({ x, y, z, fall: Math.abs(y - p.y) + Math.abs(along) * 0.1 + out * 0.1 });
      }
      spots.sort((a, c) => a.fall - c.fall);
      if (!spots[0] || spots[0].fall > 1.8) return false;
      to = { ...spots[0], heading: p.heading };
      from = { x: b.x, y: b.y, z: b.z, heading: b.heading, pitch: b.pitch };
      Object.assign(cart, { mode: 'off', t: 0, v: 0, click: 0 });
      return true;
    },
    abandon() { if (cart.mode) Object.assign(cart, { mode: '', v: 0, swing: 0, jack: 0, brake: 0 }); },   // you were put somewhere else
    // With you well away it waits at whichever end you are nearer, facing out; never moved while either place is in sight.
    wait(x, z) {
      if (cart.mode) return;
      const p = line.at(cart.s); if (Math.hypot(p.x - x, p.z - z) < AWAY) return;
      const ends = [[least + 1.5, 1], [most - 1.5, -1]].map(([s, dir]) => { const q = line.at(s); return { s, dir, d: Math.hypot(q.x - x, q.z - z) }; }).sort((a, c) => a.d - c.d);
      if (ends[0].d > AWAY && ends[0].s !== cart.s) Object.assign(cart, { s: ends[0].s, dir: ends[0].dir, v: 0, sway: 0 });
    },
    // One frame aboard. The bike is ridden by physics.js as ever, with its own gears, legs, brakes and tyres, on a straight smooth road that
    // rises and falls as the rails do; what comes of it moves the cart, which is heavy, and the bike is put back on the cart.
    step(b, input, dt, SURFACES) {
      cart.t += dt; cart.clunk = 0;
      const clicks = Math.floor(cart.t / 0.16);
      if (cart.mode === 'on') {
        const k = Math.min(1, cart.t / ON), p = seat(), m = ss(k / 0.8);
        b.x = from.x + (p.x - from.x) * m; b.z = from.z + (p.z - from.z) * m; b.y = from.y + (p.y - from.y) * ss(k / 0.55) + 0.12 * Math.sin(Math.PI * Math.min(1, k / 0.8));
        b.heading = from.heading + wrap(p.heading - from.heading) * m; b.pitch = from.pitch + (p.pitch - from.pitch) * m; b.lean = 0; b.steer = 0; b.vx = b.vz = b.vy = 0; b.grounded = true;
        if (k > 0.72 && clicks !== cart.click) { cart.click = clicks; cart.clunk = 2; }       // the ratchet
        if (k > 0.74 && !cart.set) { cart.set = true; cart.swayV += 0.18; }                      // its weight coming on
        if (k >= 1) { cart.set = false; cart.mode = after; cart.t = 0; cart.click = 0; }
        rail.rock(dt); return;
      }
      if (cart.mode === 'off') {
        const k = Math.min(1, cart.t / OFF), m = ss(k);
        b.x = from.x + (to.x - from.x) * m; b.z = from.z + (to.z - from.z) * m; b.y = from.y + (to.y - from.y) * ss((k - 0.35) / 0.65) + 0.1 * Math.sin(Math.PI * k);
        b.heading = from.heading + wrap(to.heading - from.heading) * m; b.pitch = from.pitch * (1 - m); b.lean = 0; b.vx = b.vz = b.vy = 0; b.grounded = true;
        if (k >= 1) { cart.mode = ''; cart.swayV -= 0.12; }
        rail.rock(dt); return;
      }
      if (cart.mode === 'turn') {
        const k = Math.min(1, cart.t / TURN);
        cart.jack = ss(k / 0.2) * ss((1 - k) / 0.16); cart.swing = Math.PI * ss((k - 0.18) / 0.66);
        if ((k < 0.18 || k > 0.86) && clicks !== cart.click) { cart.click = clicks; cart.clunk = 2; }
        if (k >= 1) { cart.dir = -cart.dir; cart.swing = cart.jack = 0; cart.mode = 'ride'; cart.clunk = 3; cart.t = 0; }
        rail.rock(dt); sit(b); return;
      }
      const s0 = cart.s, dir = cart.dir, was = cart.v, rear = Math.min(0.85, Math.max(input.rear || 0, input.skid ? 0.85 : 0)), brake = Math.max(input.brake || 0, input.front || 0, rear);
      const flat = { SURFACES, HALF: Infinity, height: (x, z) => { const s = s0 + dir * z; return line.at(s).y; }, surfaceAt: () => 'road', blocked: () => null };
      const snow = b.snow, wet = b.wet, puddles = b.puddles, wind = b.wind;
      straight(b);
      Object.assign(b, { x: 0, z: 0, y: line.at(s0).y, heading: 0, vx: 0, vz: Math.max(0, was), vy: 0, grounded: true, lean: 0, steer: 0, snow: 0, wet: 0, puddles: 0 });
      if (wind && typeof wind === 'object') b.wind = null;
      stepBike(b, { pedal: input.pedal || 0, stand: input.stand, front: 0, brake: 0, rear: brake * 0.85, steer: 0, lean: 0, shift: input.shift, shiftFront: input.shiftFront }, dt, flat);
      Object.assign(b, { snow, wet, puddles, wind });
      const slope = line.at(s0).up * dir, fall = -9.81 * slope, did = (b.vz - Math.max(0, was)) / dt;
      let v = Math.max(0, was + ((did - fall) * MASS + fall - DRAG * was * was) * dt);
      if (v < 0.25 && !(input.pedal > 0.05)) v = 0;         // it stands where it is left: the brake shoe is on the wheel
      cart.s = s0 + dir * v * dt;
      if (cart.s < least || cart.s > most) {                // the buffers
        cart.s = Math.max(least, Math.min(most, cart.s));
        if (v > 0.6) { cart.clunk = 3; cart.bump = Math.min(1, v / 6); cart.swayV += 0.3 * cart.bump; }
        v = 0;
      }
      cart.v = v; cart.brake += (brake - cart.brake) * Math.min(1, dt * 10); cart.roll += v * dt;
      const j = Math.floor(cart.s / JOINT);
      if (j !== Math.floor(s0 / JOINT)) { cart.joints++; cart.clunk = 1; cart.swayV += (cart.joints % 2 ? 1 : -1) * Math.min(0.16, 0.022 * v); }
      rail.rock(dt); sit(b);
    },
    // How it rocks on its springs: joints set it going, and it settles.
    rock(dt) {
      cart.bump = Math.max(0, cart.bump - dt * 2.5);
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
      for (let i = 0; i < n; i++) { cart.swayV += (-70 * cart.sway - 5 * cart.swayV) * h; cart.sway += cart.swayV * h; }
    },
  };
  return rail;
}

// The quarry: where the middle of its floor is a share u of the way in, and each piece of its walls, by the point on the floor's edge and the way out (ox, oz).
export function alongOf(canyon) {
  const n = canyon.length, S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(canyon[i][0] - canyon[i - 1][0], canyon[i][1] - canyon[i - 1][1]));
  const spot = u => { const s = S[n - 1] * u; let i = 1; while (S[i] < s && i < n - 1) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), p = canyon[i - 1], q = canyon[i], mix = j => p[j] + (q[j] - p[j]) * k; return { x: mix(0), z: mix(1), half: mix(2), a: Math.atan2(q[0] - p[0], q[1] - p[1]) }; };
  spot.len = S[n - 1]; return spot;
}
const COLUMN = 4.6, HEAD = 2.6;                   // m: the width of one column of cut stone, and how far the curved head stands in from the ground's own wall
export function facesOf(canyon) {
  const spot = alongOf(canyon), out = [], n = canyon.length;
  for (let s = spot.len * 0.2; s < spot.len - 1; s += COLUMN) { const p = spot(s / spot.len), c = Math.cos(p.a), q = Math.sin(p.a); for (const e of [-1, 1]) out.push({ x: p.x + c * e * p.half, z: p.z - q * e * p.half, ox: c * e, oz: -q * e, wide: COLUMN }); }
  const [hx, hz, hr] = canyon[n - 1], a = Math.atan2(hx - canyon[n - 3][0], hz - canyon[n - 3][1]), N = Math.ceil(Math.PI * hr / COLUMN), r = hr - HEAD;
  for (let i = 0; i <= N; i++) { const t = a - Math.PI / 2 + Math.PI * i / N; out.push({ x: hx + Math.sin(t) * r, z: hz + Math.cos(t) * r, ox: Math.sin(t), oz: Math.cos(t), wide: Math.PI * hr / N, round: r }); }
  return out;
}

// What has to give way for it: the trees along the line and in the quarry come out (no dice, nothing moved), and the quarry's walls, the buffers and what stands on its
// floor stop you. main.js and check.mjs call it with the other late layers; on a map without one it does nothing.
export function layRailbike(world) {
  const D = world.RAILBIKE; if (!D) return;
  settle(D, (x, z) => world.height(x, z, false));
  const line = lineOf(D.line), [t0, t1] = D.trestle;
  world.clearTrees((x, z) => { const { d, s } = line.near(x, z); return d < (s > t0 - 4 && s < t1 + 4 ? 4.6 : 3.4) || D.canyon.some(([cx, cz, half]) => Math.hypot(x - cx, z - cz) < half + 7); });
  // A sight the map tool stood on the rails (Homespoke's pumpkin cart) goes beside them, on the side with the leveller ground.
  for (const o of world.SIGHTS) {
    const { d, s } = line.near(o.x, o.z); if (d > 3.4 || o.on) continue;
    const p = line.at(s), beside = k => [+(p.x + Math.cos(p.a) * k).toFixed(1), +(p.z - Math.sin(p.a) * k).toFixed(1)], drop = ([x, z]) => Math.abs(world.height(x, z) - world.height(p.x, p.z));
    [o.x, o.z] = [-4.5, 4.5].map(beside).sort((a, b) => drop(a) - drop(b))[0];
  }
  for (const f of facesOf(D.canyon)) world.addSolid(f.x + f.ox * 3, f.z + f.oz * 3, f.ox, f.oz, f.wide * 0.56, 2.6);
  for (const s of [0.9, line.len - 0.9]) { const p = line.at(s); world.addSolid(p.x, p.z, Math.sin(p.a), Math.cos(p.a), 0.35, 0.95); }
  for (let s = t0 + 4.9; s < t1 - 1; s += 4.9) { const p = line.at(s); if (p.y - world.height(p.x, p.z, false) > 1.2 && p.y - world.height(p.x, p.z, false) < 2.6) world.addSolid(p.x, p.z, Math.sin(p.a), Math.cos(p.a), 0.3, 1.3); }
}

// The rails lie on the ground as the game has it, which is a little smoother than the map tool laid it (world.js SMOOTH): each point goes to the highest ground under its
// ties, evened out along the line; across the trestle it runs from one bank to the other as drawn.
function settle(D, height) {
  const { S, at } = lineOf(D.line), [t0, t1] = D.trestle, P = D.line, up = i => S[i] > t0 && S[i] < t1;
  let off = P.map((p, i) => { const { a } = at(S[i]); return up(i) ? 0 : Math.max(...[-0.9, 0, 0.9].map(u => height(p[0] + Math.cos(a) * u, p[1] - Math.sin(a) * u))) + 0.2 - p[2]; });
  const a = P.findIndex((_, i) => up(i)), b = P.findLastIndex((_, i) => up(i));
  if (a > 0) for (let i = a; i <= b; i++) off[i] = off[a - 1] + (off[b + 1] - off[a - 1]) * (S[i] - S[a - 1]) / (S[b + 1] - S[a - 1]);
  for (let k = 0; k < 14; k++) off = off.map((v, i) => (off[Math.max(1, i) - 1] + 2 * v + off[Math.min(P.length - 2, i) + 1]) / 4);
  let y = P.map((p, i) => p[2] + off[i]);
  for (let k = 0; k < 24; k++) y = y.map((v, i) => (y[Math.max(1, i) - 1] + 2 * v + y[Math.min(P.length - 2, i) + 1]) / 4);
  D.line = P.map((p, i) => [p[0], p[1], y[i]]);
  D.floor = D.line.at(-1)[2] - 0.2;
}

// The echo. In the quarry a bell comes back twice, later and duller each time. And some evenings, when somebody has stopped in there and not yet rung, it comes back
// first; the ring it belonged to then gets no answer. Nothing in the game says so, ever (Finn wanted it left alone): no toast, no note, no card.
const FIRST = 0.95, SECOND = 1.75;          // s: a guess at what sounds right, not the quarry's own size (its walls would answer in a tenth of that)
const EVENINGS = 0.34, FROM = 17.5, TILL = 22;
const die = n => { const s = Math.sin(n * 91.7 + 4.3) * 43758.5453; return s - Math.floor(s); };
export function createEcho(canyon) {
  const inside = (x, z, more = 1) => canyon.some(([cx, cz, half], i) => i > canyon.length * 0.2 && Math.hypot(x - cx, z - cz) < half + more);
  const echo = {
    inside, still: 0, rang: false, owed: false, spent: -1,
    // You rang (or somebody did): what comes back, [{ at, vol, dull }].
    ring(x, z) {
      if (!inside(x, z)) return [];
      echo.rang = true;
      if (echo.owed) { echo.owed = false; return []; }
      return [{ at: FIRST, vol: 0.42, dull: 0.5 }, { at: SECOND, vol: 0.16, dull: 0.85 }];
    },
    // Every frame: true on the one when it rings by itself.
    step(x, z, speed, day, clock, dt) {
      if (!inside(x, z)) { echo.still = 0; echo.rang = false; echo.owed = false; return false; }
      echo.still = speed < 0.6 ? echo.still + dt : 0;
      if (echo.rang || echo.owed || echo.spent === day || clock < FROM || clock > TILL || die(day) > EVENINGS || echo.still < 5 + 6 * die(day + 0.5)) return false;
      echo.spent = day; echo.owed = true;
      return true;
    },
  };
  return echo;
}
