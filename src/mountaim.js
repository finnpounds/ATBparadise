// Shooting from whatever carries you (Finn, 2026-12-26: "You should probably be able to shoot also from like boats, like kayaks, canoes. You should be able to
// shoot while skiing, while riding a horse, while flying, all sorts of things"). One way of doing it for all of them. Here are the sums, with no drawing, so
// check.mjs runs them: what can be shot from up there, where the camera stands, where the hands are, and which buttons the mount goes without meanwhile.
// mounted.js draws and runs it; the trigger, the flight of what is shot and what it hits are quick hands' (activities.js handsThen), as on foot.
import { SLINGS, RIFLES, SHOTGUNS, PELLETS, longGuns } from './gear.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// How each is shot from. back, side, up: where the camera is from your eyes (m), aiming; twist: how far round your chest turns (rad), arms do the rest;
// lean: how much of the mount's own tipping the hands go with.
export const SEATS = {
  horse: { back: 2.7, side: 0.75, up: 0.42 },
  ski: { back: 2.5, side: 0.7, up: 0.35 },
  board: { back: 2.5, side: 0.7, up: 0.35 },
  boat: { back: 2.5, side: 0.7, up: 0.45 },
  motor: { back: 2.8, side: 0.8, up: 0.5 },
  glider: { back: 3.2, side: 0.9, up: -0.1 },
  para: { back: 3, side: 0.8, up: 0.3 },
  heli: { back: 0, side: 0, up: 0 },                 // from the open door: always your own eyes
  bike: { back: 2.6, side: 0.75, up: 0.45 },
};
export const TWIST = 1.15, PITCH = [-1.35, 1.2];
export const LOOK = { x: 2.6, y: 1.7, mouse: [0.0022, 0.0018], fov: 62, steady: 38 };

// Everything you own that shoots, in the order it is gone through, and one of them as quick hands wants it. A rifle works its own bolt; a shotgun's
// pellets are one shot that counts as wide as they have spread (open: m a metre).
export const mountGuns = state => [...Object.keys(SLINGS).filter(k => state.gear.slings.includes(k)), ...longGuns(state, RIFLES), ...longGuns(state, SHOTGUNS)];
// What the riders lend you for paint: held down it goes on firing (paintball.js MARKER, as quick hands wants it).
const LENT = { name: 'Paint marker', type: 'auto', look: 'marker', muzzle: 62, drag: 0.0012, blown: true, spread: 0.002, scatter: 0.012, cock: 0.14, toy: true, big: 1.9, sound: 'puff', hue: 0xff4fa3 };
export function mountGun(id) {
  if (id === 'marker') return LENT;
  const S = SLINGS[id], R = RIFLES[id], B = SHOTGUNS[id];
  if (R) return { ...R, type: 'rifle', spread: R.sway, cock: R.bolt };
  if (B) return { ...B, ...PELLETS, type: 'shotgun', spread: 0.003, scatter: 0, cock: Math.max(0.35, B.second) };
  return S ?? SLINGS.fork;
}
// The one that is up: the last used from a mount, else what is in hand on foot.
export function mountPick(state, next = 0) {
  const list = mountGuns(state), was = list.indexOf(state.gear.mount ?? state.gear.sling);
  const at = was < 0 ? list.length ? Math.max(0, list.findLastIndex(k => SLINGS[k]?.type === 'sling')) : 0 : was;
  return list[(at + next + list.length) % list.length] ?? 'fork';
}

export const dirOf = (yaw, pitch) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
// Where the camera stands to look along yaw and pitch past somebody whose eyes are at `eye`: brought in to them by whatever is in the way. free(x, y, z).
export function overShoulder(eye, yaw, pitch, { back, side, up }, free) {
  const d = dirOf(yaw, pitch), rx = -Math.cos(yaw), rz = Math.sin(yaw);
  const at = k => [eye[0] + (rx * side - d[0] * back) * k, eye[1] + (up - d[1] * back) * k, eye[2] + (rz * side - d[2] * back) * k];
  let k = 0;
  while (k < 1 && free(...at(k + 0.125))) k += 0.125;
  return at(k);
}

// Where it is held, in the world: { grip (gunshapes.js's origin), hands: [right, left] }. eye: your eyes; type: gear.js's; drawn 0 to 1; k: your size; up 0 to 1.
export function holdOf(look, eye, yaw, pitch, { drawn = 0, k = 1, up = 1 } = {}) {
  const d = dirOf(yaw, pitch), r = [-Math.cos(yaw), 0, Math.sin(yaw)], u = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]];   // the way it points, its right and its up
  const at = (x, y, z) => [0, 1, 2].map(i => eye[i] + (r[i] * x + u[i] * y + d[i] * z) * k), low = 0.3 * (1 - up);
  const both = (g, h) => ({ grip: at(g[0], g[1] - low, g[2]), hands: h.map(([x, y, z]) => at(g[0] + x, g[1] - low + y, g[2] + z)) });
  if (look === 'sling') return both([0.0, -0.12, 0.52], [[0, 0.09, -0.13 - 0.3 * drawn], [0, -0.03, -0.01]]);
  if (look === 'bow') return both([0.0, -0.1, 0.54], [[0.02, 0, -0.1 - 0.36 * drawn], [0, 0, 0.02]]);
  if (look === 'pistol' || look === 'revolver' || look === 'dart' || look === 'flare') return both([0.05, -0.1, 0.46], [[0, -0.03, -0.02], [-0.035, -0.055, -0.01]]);
  if (look === 'blowgun') return both([0, -0.15, 0.42], [[0, 0.05, -0.12], [0, 0.05, 0.08]]);
  return both([0.1, -0.13, 0.27], [[0, -0.04, -0.03], [0, -0.02, look === 'crossbow' ? 0.2 : 0.25]]);
}
// How far round the chest goes to follow the aim, from the way the body faces.
export const twistOf = (yaw, facing) => clamp(wrap(yaw - facing), -TWIST, TWIST);

// The controller while something is up: R2, L2, △, R3 and the right stick are the gun's, and everything else is still the mount's. pad: what readPad returned.
const MINE = [3, 6, 7, 11];
export function without(pad) {
  if (!pad?.pad) return pad;
  const g = pad.pad, off = { pressed: false, touched: false, value: 0 };
  return { ...pad, front: 0, rear: 0, lookX: 0, lookY: 0, walk: 0, shiftFront: 0, pad: { id: g.id, mapping: g.mapping, connected: true, vibrationActuator: g.vibrationActuator, axes: [g.axes[0] || 0, g.axes[1] || 0, 0, 0], buttons: g.buttons.map((b, i) => MINE.includes(i) ? off : b) } };
}
// And the keys that are: F fires, Q steadies (and drifts a horse), 2 changes it, G puts it away.
export const GUN_KEYS = ['KeyF', 'KeyQ', 'Digit2', 'KeyG', 'KeyI', 'KeyJ', 'KeyK', 'KeyL'];
