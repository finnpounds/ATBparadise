// What the scenes you play when something is mended (moments.js) share from Wrenchberg on: ground found for a scene and everything put against it, your own eyes and back out of
// them, a thing carried in somebody's hand. docs/moments.md says how to write one.
import * as world from './world.js';
import { clear, offDeck } from './workorder.js';
import { CHAPTER } from './repairs.js';
import { locals } from './locals.js';

const PI = Math.PI;
export const spotOf = (id, D) => { const s = CHAPTER.moves.find(m => m.order === id)?.spot?.(D.state); return s && { x: s[0], z: s[1] }; };
export const wet = (x, z) => ['water', 'ice'].includes(world.surfaceAt(x, z));

// What grows low enough to fill the picture, near `to`: bushes, and firs with their branches down. [x, z, how far off it a camera wants to be].
const TALL = new Set([2, 3, 4, 8, 9, 10]);   // flora.js ROLES: laurel, witch hazel, swamp shrub, scrub oak, bush, undergrowth
const boards = () => locals().flatMap(({ board: b }) => b ? [-1, 0, 1].map(i => [b.x + Math.cos(b.facing) * i, b.z - Math.sin(b.facing) * i]) : []);   // what a local shows their collection on: as good as a wall
export const greens = (to, r) => [[world.BUSHES, 1.1, () => true], [world.PLANTS, 1.1, t => TALL.has(t[3])], [world.TREES, 1.7, t => !t[3]]].flatMap(([list, w, ok]) => list.filter(t => Math.abs(t[0] - to.x) < r && Math.abs(t[1] - to.z) < r && ok(t)).map(t => [t[0], t[1], w * (t[2] || 1)]));
// A stage set down round a place: (a, b) are meters to the left and ahead of somebody stood at it looking `yaw`. With no yaw given, it looks whichever way there is most to see; `exact`: right there, wherever that is.
export function set(D, K, near, { r0 = 1.5, r1 = 30, yaw = null, room = 2.4, ok, exact } = {}) {
  const { S, V, height } = D, free = (x, z, r) => { for (let i = 0; i < 8; i++) if (world.blocked(x + Math.sin(i * 0.785) * r, z + Math.cos(i * 0.785) * r)) return false; return true; };
  const p = exact ? { ...near } : clear(near.x, near.z, r0, r1, (x, z) => free(x, z, room) && offDeck(x, z) && (!ok || ok(x, z))) ?? clear(near.x, near.z, 0, r1 + 8) ?? near, y0 = height(p.x, p.z);
  // How far down the land goes that way, and nothing in the way of seeing it.
  const see = a => { let s = 0; for (const r of [12, 25, 45, 80, 130]) { const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, h = height(x, z); s += Math.max(-20, Math.min(30, y0 - h)) * (r < 60 ? 1.5 : 1) + (wet(x, z) ? 6 : 0); } for (let r = 3; r < 34; r += 1.5) if (world.blocked(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r, 0, undefined, 1)) s -= 26 * (1 - r / 40); return s; };
  if (yaw == null) { yaw = 0; let best = -Infinity; for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2, s = see(a); if (s > best) { best = s; yaw = a; } } }
  const s = Math.sin(yaw), c = Math.cos(yaw), at = (a, b) => ({ x: p.x + c * a + s * b, z: p.z - s * a + c * b }), v = (a, up, b) => { const g = at(a, b); return V(g.x, height(g.x, g.z) + up, g.z); };
  const Q = { ...p, yaw, y: y0, at, v,
    // Somebody of the island at (a, b), facing `face` (against yaw); you as you are drawn; a thing stood somewhere.
    who: (id, a, b, face = 0, more) => { const g = at(a, b); return K.who(id, g.x, g.z, yaw + face, { rest: 0, ...more }); },
    you: (a, b, face = 0, more) => { const g = at(a, b); return D.folk(K.from.you(), g.x, g.z, yaw + face, { rest: 0, ...more }); },
    put: (o, a, up, b, turn = 0) => { S.add(o); o.position.copy(v(a, up, b)); o.rotation.y = yaw + turn; return o; },
    // Moved while it is dark: no walk to be seen.
    shift: (F, a, b, face, more = {}) => { const g = at(a, b); Object.assign(F.want, { x: g.x, z: g.z, face: yaw + face, sit: 0, seat: undefined, hands: null, squat: 0, look: undefined }, more); F.g.userData.life.placed = false; F.g.userData.life.sit = more.sit ?? 0; },
    // Your own eyes at (a, b), looking `face` against yaw.
    eyes: (a, b, face, more) => D.eyes({ ...at(a, b), face: yaw + face, ...more }),
    // A place for the camera about there, with nothing in the way of `to` and out of the ground.
    cam(a, up, b, to) {
      const w = v(a, up, b), dx = w.x - to.x, dz = w.z - to.z, d = Math.hypot(dx, dz), a0 = Math.atan2(dx, dz), low = greens(to, d + 3), flat = boards(); let best = null;
      for (const off of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6, 2.2, -2.2]) { let bad = 0; const X = r => to.x + Math.sin(a0 + off) * r, Z = r => to.z + Math.cos(a0 + off) * r; for (let r = 1.2; r <= d + 0.6; r += 0.5) { if (world.blocked(X(r), Z(r), 0, undefined, 0.75) || flat.some(g => Math.hypot(g[0] - X(r), g[1] - Z(r)) < 0.9)) bad++; else if (r > 0.45 * d && low.some(g => Math.hypot(g[0] - X(r), g[1] - Z(r)) < g[2])) bad += 0.5; } if (!best || bad < best.bad) best = { bad, x: X(d), z: Z(d) }; if (!bad) break; }
      let y = Math.max(w.y, height(best.x, best.z) + 0.6); for (let k = 0.2; k < 1; k += 0.1) { const h = height(to.x + (best.x - to.x) * k, to.z + (best.z - to.z) * k) + 0.35, line = to.y + (y - to.y) * k; if (h > line) y += (h - line) / k; }
      return V(best.x, y, best.z);
    },
    // In from the first to a bit nearer, on something, over so long.
    *shot(from, to, fov = 44, secs = 6, k = 0.16) { yield* S.shot([from, to, fov], [from.clone().lerp(to, k), to], secs); } };
  return Q;
}
// A point r meters off, a from the way q looks, just above whatever stands or rises between here and there.
export function above(D, q, a, r, up = 0.03) {
  const w = q.yaw + a, from = q.y + 1.6; let m = -1; for (let s = 6; s <= r; s += 6) { const x = q.x + Math.sin(w) * s, z = q.z + Math.cos(w) * s; m = Math.max(m, (D.height(x, z) + (world.blocked(x, z, 0, undefined, 1) ? 9 : 0) - from) / s); }
  return D.V(q.x + Math.sin(w) * r, Math.max(D.height(q.x + Math.sin(w) * r, q.z + Math.cos(w) * r) + 4, from + r * (m + up)), q.z + Math.cos(w) * r);
}
// From your eyes to the same place seen from outside it: black between. Your hand goes for good: whatever was moving it has one more turn yet, and would show it again.
export const out = function* (D, E, arm) { yield* D.S.fade(1, 0.4); if (E) E.shut = true; arm?.hide(); arm?.root.removeFromParent(); D.near(false); D.S.wide(true); };
// Somebody with something in their right hand: carried(F, o, [x, y, z]) keeps it there; off() lets go.
export const carried = (D, F, o, at = [-0.08, 0.98, 0.38], drop = 0.03) => { const v = D.V(0, 0, 0); let on = true; D.S.add(o); D.S.par((function* () { while (on) { F.want.hands = [null, at]; F.hand(1, v); o.position.copy(v).y -= drop; o.rotation.y = F.g.rotation.y; yield; } })()); return { off() { on = false; F.want.hands = null; }, at }; };
// Black gone, and the first shot of a scene: from where, to what, how wide, how long.
export const opening = (D, q, from, to, fov = 50, secs = 9, ...push) => { D.S.wide(true); D.S.par(D.S.fade(0, 0.6)); D.S.par(q.shot(from, to, fov, secs, ...push)); };
// Into your own eyes at (a, b) of q, a hand and its elbow; it is still black after. slow: how quick you look about; 0 and only the scene turns them.
export const into = function* (D, K, q, a, b, face, more, slow = 0.6) {
  yield* D.S.fade(1, 0.35); D.S.wide(false); const E = q.eyes(a, b, face, more), arm = K.hand(), el = () => E.p(0.42, -0.5, 0.02);
  if (slow) K.eyes(E, slow); else D.S.par((function* () { while (!E.shut) { yield; if (!E.shut) E.see(); } })());
  return { E, arm, el };
};
// Which way you push, -1 to 1 each way: the stick or the keys, or a finger drawn over the picture.
export function push(D, dt) { const { input, drag, clamp } = D; if (input.using !== 'touch') return { x: input.stick.x, y: input.stick.y }; const o = { x: clamp(drag.x / (dt * 420), -1, 1), y: clamp(-drag.y / (dt * 420), -1, 1) }; drag.x = drag.y = 0; return o; }
