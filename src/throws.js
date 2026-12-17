// Things thrown or shot on foot: a golf disc and a slingshot stone. Plain maths, no rendering, so
// check.mjs can throw them. A throw is { x, y, z, vx, vy, vz, kind, t, done } in world metres; step()
// moves it and says when it stops: 'ground', 'tree' (dropped out of a tree), 'water' or 'gone'.
const G = 9.81;
export const DISC = { speed: 27, drag: 0.003, lift: 0.0115, fade: 7 };   // full power, m/s; drag and lift per (m/s)²; fade m/s² at its strongest
export const STONE = { speed: 44, min: 16, drag: 0.0011 };

// A throw leaving (x, y, z) towards yaw (0 is +z, as the bike's heading) and pitch (up, radians), at
// power 0..1. A disc's speed goes with the square root of the power, so the distance grows about evenly with it.
// g is the disc or slingshot (gear.js); without one it is the stock putter or forked stick.
const STOCK = { speed: 1, lift: 1, fade: 1, turn: 0 };
export function launch(kind, x, y, z, yaw, pitch, power, g = STOCK) {
  const speed = (kind === 'disc' ? DISC.speed * Math.sqrt(power) : STONE.min + (STONE.speed - STONE.min) * power) * g.speed;
  const c = Math.cos(pitch);
  return { kind, x, y, z, vx: Math.sin(yaw) * c * speed, vy: Math.sin(pitch) * speed, vz: Math.cos(yaw) * c * speed, t: 0, done: null, hitTree: false, g };
}

// One step. A disc glides: lift grows with the square of its speed, so a fast disc holds its line
// and a slow one sinks; as it slows it fades left (a right-hander's backhand). A faster disc fades
// sooner, and one with turn drifts right while it is still near its top speed. A stone just falls.
export function step(p, dt, world) {
  if (p.done) return p.done;
  const v = Math.hypot(p.vx, p.vy, p.vz), h = Math.hypot(p.vx, p.vz) || 1;
  if (p.kind === 'disc') {
    const g = p.g ?? STOCK, top = 22 * g.speed;
    const drag = DISC.drag * v, lift = DISC.lift * g.lift * h * h, fade = DISC.fade * g.fade * Math.max(0, 1 - h / top);
    const turn = 3 * g.turn * Math.max(0, h / top - 0.8);
    const left = fade - turn;                             // left of travel, seen from behind, is (vz, -vx)
    p.vx += (-drag * p.vx + left * p.vz / h) * dt;
    p.vz += (-drag * p.vz - left * p.vx / h) * dt;
    p.vy += (Math.min(lift, G * 0.85) - G - drag * p.vy) * dt;
  } else {
    const drag = STONE.drag * v;
    p.vx -= drag * p.vx * dt;
    p.vz -= drag * p.vz * dt;
    p.vy -= (G + drag * p.vy) * dt;
  }
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.z += p.vz * dt;
  p.t += dt;
  const ground = world.height(p.x, p.z);
  // A tree trunk or a building in the way knocks it down where it is.
  if (!p.hitTree && p.y - ground < 6 && world.blocked(p.x, p.z, p.y - ground)) {
    p.hitTree = true;
    p.vx *= -0.15;
    p.vz *= -0.15;
    p.vy = Math.min(p.vy, 0);
  }
  if (Math.max(Math.abs(p.x), Math.abs(p.z)) > world.HALF - 2 || p.t > 12) return p.done = 'gone';
  if (p.y <= ground) {
    p.y = ground;
    return p.done = world.surfaceAt(p.x, p.z) === 'water' ? 'water' : p.hitTree ? 'tree' : 'ground';
  }
  return null;
}

// Throws p until it stops, calling each(p) after every step; returns how it ended.
export function fly(p, world, each, dt = 1 / 120) {
  let end = null;
  while (!(end = step(p, dt, world))) each?.(p);
  return end;
}

// Distance from point c to the segment a-b in 3D: whether a stone passed a can between two steps.
export function passBy(a, b, c) {
  const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2], len2 = abx * abx + aby * aby + abz * abz || 1;
  const t = Math.max(0, Math.min(1, ((c[0] - a[0]) * abx + (c[1] - a[1]) * aby + (c[2] - a[2]) * abz) / len2));
  return Math.hypot(a[0] + abx * t - c[0], a[1] + aby * t - c[1], a[2] + abz * t - c[2]);
}
