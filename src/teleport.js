// The teleport disc (Finn, 2026-12-22: "it just kind of works like the ender pearl ... And then you land and it's like you're just
// walking"; "have a button to switch on teleport mode for disks ... throw a normal disk first to figure out like where you want to
// go ... and then commit to the same line with the teleport disk"). On foot, any disc in hand can be switched to teleport: thrown, it
// flies as that disc does, and you are where it stops. A normal throw is the scout: its line is remembered, and teleport thrown from
// the same spot, looking the same way, goes down that line again exactly. No rendering; activities.js draws and runs it.

// Always in the bag while exploring. Story mode is where it will have to be found or bought: that test goes here.
export const hasTeleport = () => true;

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
