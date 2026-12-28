// The teleport disc (Finn, 2026-12-22: "it just kind of works like the ender pearl ... And then you land and it's like you're just
// walking"; "have a button to switch on teleport mode for disks ... throw a normal disk first to figure out like where you want to
// go ... and then commit to the same line with the teleport disk"). On foot, any disc in hand can be switched to teleport: thrown, it
// flies as that disc does, and you are where it stops. A normal throw is the scout: its line is remembered, and teleport thrown from
// the same spot, looking the same way, goes down that line again exactly. No rendering; activities.js draws and runs it.

import { SECOND, BARE } from './maps.js';
import { uses, isOpen } from './thingtrees.js';

// In Explore it is unlocked on the disc's own small tree, by a throw of 150 ft (Finn, 2026-12-28: "disc you should unlock teleport (maybe not
// after a ton of play)"; thingtrees.js). The told stories have it from the start, and Story mode
// once it opens the disc's tree (year/keepers.js).
export const hasTeleport = state => SECOND && !BARE && !isOpen(state, 'disc') || uses(state, 'disc', 'warp');
// The top of that tree: set to teleport, the stick bends the disc as it flies.
export const canSteer = state => uses(state, 'disc', 'steer');
const BEND = 0.85, RISE = 7, SLOW = 9;               // rad/s round, m/s² up or down at a full stick, and m/s below which it will not climb (guesses, all three)
export function steer(d, x, y, dt) {
  if (d.landed || d.slide || d.hitTree || d.done) return false;
  const a = BEND * x * dt, c = Math.cos(a), s = Math.sin(a), v = Math.hypot(d.vx, d.vz);
  [d.vx, d.vz] = [d.vx * c - d.vz * s, d.vz * c + d.vx * s];
  d.vy += RISE * (y > 0 ? y * Math.max(0, Math.min(1, (v - SLOW) / 4)) : y) * dt;
  return true;
}

export const FLIES = 40;                             // s a disc thrown on foot may fly: off a mountain it is a long way down
const FAR = 14;                                      // m from where the disc stopped there may be room to stand (a big building's middle is about 8 from its wall)
const NEAR = 2.5, TURNED = 0.12;                     // m walked and radians turned that still count as the same line

// Where you stand when the disc has stopped at (x, z): there, or the nearest spot with room for a person that is not in a trunk, a rock
// or a building, nor (unless the disc is) in the water, on ground no more than a step or a bank away in height. Null if there is none.
export function landAt(world, x, z) {
  const y = world.height(x, z), wet = world.surfaceAt(x, z) === 'water', edge = world.HALF - 3;
  const ok = (px, pz) => {
    if (Math.abs(px) > edge || Math.abs(pz) > edge) return false;
    const h = world.height(px, pz);
    return Math.abs(h - y) < 0.6 + 1.2 * Math.hypot(px - x, pz - z) && (wet || world.surfaceAt(px, pz) !== 'water') && !world.walkBlocked(px, pz, h);
  };
  if (ok(x, z)) return { x, z };
  const reach = world.CITY?.kindAt(x, z) === 7 ? 80 : FAR;       // come down on the roof of a house in a city: the street beside it
  for (let r = 0.4; r <= reach; r += 0.4) for (let k = 0, n = Math.ceil(8 + r * 3); k < n; k++) {
    const a = k / n * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    if (ok(px, pz)) return { x: px, z: pz };
  }
  return null;
}

// Is someone at (x, z) looking (yaw, look) with this disc still on the line of an earlier throw? line: { from, view: [yaw, look], disc }.
export function onLine(line, x, z, yaw, look, disc) {
  if (!line || line.disc !== disc || Math.hypot(line.from[0] - x, line.from[1] - z) > NEAR) return false;
  const turn = Math.atan2(Math.sin(yaw - line.view[0]), Math.cos(yaw - line.view[0]));
  return Math.abs(turn) < TURNED && Math.abs(look - line.view[1]) < TURNED;
}
