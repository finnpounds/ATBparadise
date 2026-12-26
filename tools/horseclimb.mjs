// A horse ridden up one of the places only a horse gets up (src/horsecourse.js), by somebody who runs at each edge, jumps, runs the wall and flips where they must. For
// check.mjs, and for trying a course out while it is being made. Returns { ok, deck (how far it got), t }.
import { newHorse, stepHorse } from '../src/horse.js';
export function climb(c, world, { dt = 1 / 60, say = null } = {}) {
  const { K, F } = c, [sx, sz] = F.at(...K.start); world.feetAt(null);
  const h = newHorse(sx, sz, 0, world, world.height(sx, sz, false)), on = f => { const dx = h.x - f.x, dz = h.z - f.z; return h.grounded && Math.abs(h.y - f.y) < 0.3 && (f.r ? Math.hypot(dx, dz) < f.r + 0.4 : Math.abs(dx * f.c - dz * f.s) < f.hw + 0.4 && Math.abs(dx * f.s + dz * f.c) < f.hd + 0.4); };
  let t = 0, jumping = false, second = false, back = false;
  for (let i = 0; i < K.line.length; i++) {
    const leg = K.line[i], to = c.decks[i], from = i ? c.decks[i - 1] : null, w = leg.wall === undefined ? null : c.walls[leg.wall], t0 = t; jumping = second = false; back = !!from;
    // Where to run at: the deck, or the near end of the wall's face on this side of it.
    let aim = [to.x, to.z], run = null, start = null, press = null;
    if (w) {
      const [hu, hv] = F.back(from.x, from.z), [tu, tv] = F.back(to.x, to.z), long = w.d > w.w;                // long: the wall runs along v
      const side = long ? Math.sign(hu - w.u) : Math.sign(hv - w.v), face = long ? w.u + side * (w.w / 2 + 0.5) : w.v + side * (w.d / 2 + 0.5), way = long ? Math.sign(tv - hv) : Math.sign(tu - hu);
      const far = long ? tv : tu, near = (long ? hv : hu) - way * 1.7, at = (out, along) => long ? F.at(out, along) : F.at(along, out);
      start = at(face + side * 1.5, near); aim = at(face - side * 1.2, far); run = at(face, far);
      press = () => { const [u, v] = F.back(h.x, h.z); return at(face - side * 2, (long ? v : u) + way * 3); };      // in the air, over to the wall
    }
    const d0 = Math.hypot(aim[0] - from?.x, aim[1] - from?.z) || 1, r0 = from ? (from.r ?? from.hw) * 0.6 : 0;
    const [bx, bz] = start ?? (from ? [from.x - (aim[0] - from.x) / d0 * r0, from.z - (aim[1] - from.z) / d0 * r0] : [0, 0]);
    let ran = false, stop = false;
    for (; t - t0 < 14; t += dt) {
      if (h.wall) ran = true;
      const goal = back ? [bx, bz] : ran ? (h.wall ? run : [to.x, to.z]) : press && !h.grounded ? press() : aim, dx = goal[0] - h.x, dz = goal[1] - h.z, d = Math.hypot(dx, dz) || 1;
      if (back && (d < 0.8 || t - t0 > 4)) { back = false; stop = true; }
      if (stop && h.speed < 0.5) stop = false;
      let jump = false;
      if (!back && !stop && h.grounded && !jumping) {
        const l = Math.hypot(h.vx, h.vz), ahead = leg.early ?? 0.55; world.feetAt(h.y);
        const lip = from ? world.height(h.x + dx / d * ahead, h.z + dz / d * ahead) < h.y - 0.4 : Math.hypot(to.x - h.x, to.z - h.z) < (to.r ?? to.hd) + 4.4;
        if (lip && l > 3) jumping = true;
      }
      if (jumping && !h.grounded || jumping && h.grounded && !second) jump = !(leg.flip && h.vy < 0.8 && !second && !h.grounded);
      if (leg.flip && !h.grounded && h.vy < 0.8 && h.jumps === 1 && jumping && !second) { second = true; jump = false; }
      if (second && h.jumps < 2) jump = !h.held;
      const arriving = !h.grounded && !h.wall && !(w && !ran) && d < 1.2, slow = back && d < 1.5;
      stepHorse(h, { dx: dx / d, dz: dz / d, m: arriving || stop ? 0 : slow ? 0.4 : 1, jump }, dt, world);
      if (say && Math.round(t / dt) % 6 === 0) { const [u, v] = F.back(h.x, h.z); say(i, t.toFixed(2), u.toFixed(1), v.toFixed(1), (h.y - c.y).toFixed(2), Math.hypot(h.vx, h.vz).toFixed(1), h.wall ? 'wall' : h.grounded ? 'down' : 'up', back ? 'back' : '', h.jumps); }
      if (on(to)) break;
      if (from && h.grounded && !on(from) && h.y < from.y - 1) return { ok: false, deck: i, t, why: 'fell' };
      if (h.grounded && jumping && h.speed < 0.1) jumping = false;
    }
    if (!on(to)) return { ok: false, deck: i, t, why: 'stuck' };
    for (let k = 0; k < 0.5; k += dt, t += dt) stepHorse(h, { dx: 0, dz: 0, m: 0 }, dt, world);
    if (!on(to)) return { ok: false, deck: i, t, why: 'slid off' };
  }
  return { ok: true, deck: K.line.length, t, h };
}
