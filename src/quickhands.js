// Quick hands on foot (Finn, 2026-12-24: "I also really like the first person shooter controls. It'd be cool to ... have something like
// that for just the third person or the first person ... if you're able to shoot and throw and smoke and do all that stuff, like much
// easier"): what is in hand works while you walk, the way paintball does, with no mode to go into and none to come out of. Here are the
// sums (how hard a throw is, where the crosshair points, which slot of the wheel); pickwheel.js draws the wheel, activities.js runs it
// (handsFirst, handsThen). The sums have no rendering, so check.mjs runs them.
import { sightIn } from './throws.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// A throw on the move: a tap is an easy lob, held for FULL seconds all you have, and it stays there till you let go. (Guesses.)
export const TAP = 0.3, FULL = 0.75;
export const powerAt = t => TAP + (1 - TAP) * clamp(t / FULL, 0, 1);
// How steeply it leaves, from how far up or down you look (footPitch, radians): looking level it is a good flat drive.
export const loftAt = look => clamp(0.12 + 0.9 * look, -0.6, 0.8);

export const HOT = 1.3;                              // s a slingshot or gun stays up after the last shot
export const AIM = { third: 42, first: 40, far: 1.75, side: 0.55 };   // L2 held: how narrow the view, and how close over the shoulder (m)
// A gun that needs work between shots is worked by itself here: a lever or a crossbow as soon as it has gone off, a pump gun kept pumped.
export const quickGun = g => g.type === 'pump' ? { ...g, type: 'pistol', cock: 0.8 } : g.type === 'lever' || g.type === 'crossbow' || g.type === 'rifle' || g.type === 'shotgun' ? { ...g, type: 'pistol' } : g;

// What the crosshair is on: from the camera, cam [x, y, z], along dir (unit), starting `from` metres out so nothing between you and the
// camera counts. free(x, y, z): nothing there. marks: [[x, y, z, r]] small things to hit, which count if the crosshair is within r of them,
// farther out than REACH too if the way there is open as far as that.
export const REACH = 45;                             // m: with nothing nearer, aimed at a point this far out
export function crosshairOn(cam, dir, from, free, marks = []) {
  let far = REACH;
  for (let d = from; d < REACH; d += 0.4) if (!free(cam[0] + dir[0] * d, cam[1] + dir[1] * d, cam[2] + dir[2] * d)) { far = d; break; }
  for (const [x, y, z, r] of marks) {
    const d = (x - cam[0]) * dir[0] + (y - cam[1]) * dir[1] + (z - cam[2]) * dir[2];
    if (d > from && (d < far + 1 || far === REACH) && Math.hypot(cam[0] + dir[0] * d - x, cam[1] + dir[1] * d - y, cam[2] + dir[2] * d - z) < r) far = d;
  }
  return [cam[0] + dir[0] * far, cam[1] + dir[1] * far, cam[2] + dir[2] * far];
}
// Somebody moving under the crosshair ({ x, y, z, r, vx, vy, vz }, horsering.js) is shot at where they will be when it gets there: you hold it on them, and that is enough. Or null.
export function leadOn(marks, cam, dir, eye, g) {
  let best = null, near = 1; for (const o of marks ?? []) { if (o.vx === undefined) continue; const v = [o.x - cam[0], o.y - cam[1], o.z - cam[2]], d = v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]; if (d < 2 || d > 60) continue; const off = Math.hypot(v[0] - dir[0] * d, v[1] - dir[1] * d, v[2] - dir[2] * d) / (o.r * 1.15 + 0.012 * d); if (off < near) { near = off; best = o; } }
  if (!best) return null; const t = Math.hypot(best.x - eye[0], best.y - eye[1], best.z - eye[2]) / g.muzzle; return [best.x + best.vx * t, best.y + best.vy * t, best.z + best.vz * t];
}
// The way to shoot g from the eye so a full-power shot goes through that point: { yaw, pitch }. The drop is allowed for.
export function shotAt(eye, to, g) {
  const dx = to[0] - eye[0], dz = to[2] - eye[2], far = Math.max(1, Math.hypot(dx, dz));
  return { yaw: Math.atan2(dx, dz), pitch: sightIn(Math.atan2(to[1] - eye[1], far), g, far), far };
}

// What a tap of R1 falls back to with nothing you held before: the next of these. A tap is otherwise the thing you had before (`swapHand` in activities.js).
export const ROUND = ['', 'disc', 'sling', 'rifle', 'shotgun', 'kendama', 'rod'];
export function nextInHand(list, hand) {             // list: [{ id }], what you can hold; hand: the id now. Returns the next one's place in it.
  const short = list.filter(h => ROUND.includes(h.id)), round = short.length > 1 ? short : list;
  return list.indexOf(round[(round.findIndex(h => h.id === hand) + 1) % round.length]);
}
// R1 held: the wheel (pickwheel.js). A slot for each kind of thing, always in this order, the first at the bottom and on clockwise; what is in one slot is gone through with the d-pad. A kind you have nothing of has no slot.
export const WHEEL = [['', ['']], ['smoke', ['smoke']], ['drink', ['beer', 'coffee', 'snack']], ['kendama', ['kendama']], ['disc', ['disc']], ['shoot', ['sling', 'rifle', 'shotgun', 'can']], ['rod', ['rod']], ['ride', ['skate', 'ski', 'para']], ['whistle', ['whistle', 'steed']], ['tool', ['camera', 'glass', 'axe', 'phone']]];
// kinds: [{ id, items, on }], what you have. hand: the kind in your hand; last: { slot: the kind picked from it last }. Returns [{ id, row: [[kind, item]], i }], i the one to begin on.
export function slotsOf(kinds, hand, last = {}) {
  return WHEEL.map(([id, holds]) => {
    const has = holds.map(k => kinds.find(q => q.id === k)).filter(Boolean), row = has.flatMap(q => q.items.map(it => [q.id, it])), first = has.find(q => q.id === hand) ?? has.find(q => q.id === last?.[id]) ?? has[0];
    return { id, row, i: Math.max(0, row.findIndex(([k, it]) => k === first?.id && it === first.on)) };
  }).filter(s => s.row.length);
}
export const slotTurn = (i, n) => (Math.PI + i / n * 2 * Math.PI) % (2 * Math.PI);       // the middle of slot i of n, radians clockwise from the top
// Which slot a stick pushed to (x, y down) points at; -1 at rest.
export function slotAt(n, x, y, least = 0.5) {
  if (n < 1 || Math.hypot(x, y) < least) return -1;
  return ((Math.round((Math.atan2(x, -y) - Math.PI) / (2 * Math.PI) * n) % n) + n) % n;
}
export const SWAP_SHOWN = 1.6;                       // s the sign of what is in hand now stays up (a guess)
export const HOLD = 0.2;                             // s R1 is held before it is the wheel; let go sooner it is a tap
