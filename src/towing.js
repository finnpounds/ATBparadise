// A trailer behind the bike (Finn, 2026-12-28: "Yes, please add all those", of a trailer to haul your board, skis or a cat). No rendering: bikeMesh.js draws it where this says.
// Its wheels go where the bike's back axle drags them, so it cuts the inside of a corner, takes a moment to come round behind you, and folds up if you back into it.
// b.tune.tow: metres from the bike's back axle to the trailer's wheels. b.towed: { x, z, y } where the trailer's wheels meet the ground, a: the way it points, tip: how steeply it stands to the bike.
const AXLE = 0.53, FOLD = 1.15, STEEP = 0.6;          // m from the bike's middle back to its axle; rad: as far as it folds, and as far as it hangs or climbs (guesses)
export function tow(b, world, dt) {
  const len = b.tune?.tow;
  if (!len) { b.towed = null; return; }
  const face = b.heading + (b.flip || 0), hx = b.x - Math.sin(face) * AXLE, hz = b.z - Math.cos(face) * AXLE;
  let t = b.towed;
  if (!t || Math.hypot(t.x - hx, t.z - hz) > len * 2) t = b.towed = { x: hx - Math.sin(face) * len, z: hz - Math.cos(face) * len, y: b.y, v: 0, a: face, tip: 0 };   // hitched up, or taken somewhere with the bike
  const swing = Math.max(-FOLD, Math.min(FOLD, Math.atan2(Math.sin(Math.atan2(hx - t.x, hz - t.z) - face), Math.cos(Math.atan2(hx - t.x, hz - t.z) - face))));
  t.a = face + swing; t.x = hx - Math.sin(t.a) * len; t.z = hz - Math.cos(t.a) * len;
  const ground = world.height(t.x, t.z), reach = Math.sin(STEEP) * len;
  t.v -= 9.8 * dt; t.y += t.v * dt;
  if (t.y < ground) { t.v = Math.min(3, Math.max(0, (ground - t.y) / Math.max(dt, 1e-3) * 0.12)); t.y = ground; }   // over a bump it skips a little
  if (Math.abs(t.y - b.y) > reach) { t.y = b.y + Math.sign(t.y - b.y) * reach; t.v = b.vy || 0; }
  t.tip = Math.asin((t.y - b.y) / len);
}
