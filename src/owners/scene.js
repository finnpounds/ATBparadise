// What the scenes of Seven Owners from chapter two on have in common: the bike leaned somewhere, a pair of eyes with a hand to them, a thing put
// down or passed over, words along a way. handy(D) gives them for the world the story is in. (Chapter one has its own, in jo.js.)
import { createArm } from '../second/props.js';
import { mark, marksOf } from './marks.js';
import { BIKES } from './bike.js';

export function handy(D) {
  const { S, V, b, height, lerp, clamp, ease, input, sound } = D, auto = b.auto;
  const K = {
    // The bike as it is by then, with every mark up to `last`; the hour, the month, the sky. more(g): the bike as drawn, for anything else done to it.
    set({ bike, who, last = null, month, hour, sky = 'fair', wind = 4, more = null }) { b.auto = auto; D.dress(BIKES[bike] ?? bike, { who, mark: g => { if (last) mark(g, marksOf(last)); more?.(g); } }); D.host.month(month); D.clock(hour); D.sky(sky, { wind }); },
    // Leaned on something, nobody on it: where its wheels stand, which way it points, how far over (+ to its left), how far up.
    lean(p, heading, roll = 0, up = 0) { D.show('stand'); b.x = p.x; b.z = p.z; b.heading = heading; b.vx = b.vz = b.lean = b.steer = 0; b.y = height(p.x, p.z); D.pose(false, 0.02); const g = D.bare; g.rotation.order = 'YXZ'; g.position.set(p.x, b.y + up, p.z); g.rotation.set(0, heading, roll); g.updateMatrixWorld(true); return g; },
    // On its bars and saddle, wheels up: over the point p, whose y is the floor. Which way it points is `heading`, looking down on it.
    upside(p, heading) { K.lean(p, heading); const g = D.bare, L = g.userData.L; g.rotation.set(0, heading, Math.PI); g.position.set(p.x, p.y + 0.955, p.z); g.updateMatrixWorld(true); return g; },
    hand(more = {}) { const a = createArm(D.scene, { s: -1, ...more }); S.add(a.root); a.root.traverse(o => { o.frustumCulled = false; }); a.hide(); return a; },
    // Eyes that look about till E.shut.
    eyes(E, slow = 0.6) { E.slow = slow; return S.par((function* () { while (!E.shut) { const dt = yield; if (!E.still) E.aim(dt, E.slow); if (!E.shut) E.see(); } })()); },
    quiet() { D.show('none'); D.near(false); },
    // Turned to look at a point, over so many seconds.
    *turn(E, to, secs = 0.8, fov = E.fov) { const y0 = E.yaw, p0 = E.pitch, f0 = E.fov, dx = to.x - E.at.x, dz = to.z - E.at.z, y1 = y0 + D.wrap(Math.atan2(dx, dz) - y0), p1 = Math.atan2(to.y - E.at.y, Math.hypot(dx, dz)), was = E.slow; E.slow = 0; E.face?.(y1, p1); for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs); E.yaw = lerp(y0, y1, k); E.pitch = lerp(p0, p1, k); E.fov = lerp(f0, fov, k); } E.slow = was; },
    // From a hand to a place: o held `up` above its foot, r how thick it is there.
    *put(arm, E, o, to, { secs = 0.9, up = 0.04, r = 0.03, keep = true, from = E.p(0.16, -0.2, 0.46), axis = V(0, 1, 0), lift = 0.07 } = {}) {
      const hold = p => { o.position.copy(p); arm.grip(p.clone().addScaledVector(axis, up), E.p(0.42, -0.5, 0.06), axis, r, 0.62); }; o.visible = true;
      for (let t = 0; t < 0.4;) { t += yield; hold(E.p(0.24, lerp(-0.62, -0.2, ease(t / 0.4)), 0.42).lerp(from, ease(t / 0.4))); }
      for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs), p = from.clone().lerp(to, k); p.y += lift * Math.sin(k * Math.PI); hold(p); }
      o.position.copy(to); if (!keep) o.visible = false; yield* K.away(arm, E, to.clone().addScaledVector(axis, up), axis, r);
    },
    // The other way about: reached for, taken and brought in, out of sight below.
    *get(arm, E, o, { secs = 0.8, up = 0.04, r = 0.03, axis = V(0, 1, 0), reach = 0.45, gone = true } = {}) {
      const at = o.position.clone().addScaledVector(axis, up), el = () => E.p(0.42, -0.5, 0.06);
      for (let t = 0; t < reach;) { t += yield; arm.grip(E.p(0.34, -0.7, 0.3).lerp(at, ease(t / reach)), el(), axis, r + 0.012 * (1 - t / reach), lerp(0.35, 0.62, t / reach)); }
      const p0 = o.position.clone(), to = E.p(0.2, -0.62, 0.36);
      for (let t = 0; t < secs;) { t += yield; o.position.lerpVectors(p0, to, ease(t / secs)); arm.grip(o.position.clone().addScaledVector(axis, up), el(), axis, r, 0.62); }
      if (gone) { arm.hide(); o.visible = false; }
    },
    *away(arm, E, at, axis = V(0, 1, 0), r = 0.03) { for (let t = 0; t < 0.35;) { t += yield; arm.grip(at.clone().lerp(E.p(0.34, -0.72, 0.3), ease(t / 0.35)), E.p(0.44, -0.7, 0.02), axis, r + 0.01, 0.4); } arm.hide(); },
    // A thing passed from one person's hand to another's (F, or a point), and held there.
    *pass(o, from, to, { secs = 0.7, turn = 0 } = {}) { const a = V(0, 0, 0), c = V(0, 0, 0), get = (w, v) => w.hand ? w.hand(0, v) : v.copy(w); for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs); o.position.lerpVectors(get(from, a), get(to, c), k); o.rotation.y += turn * Math.min(1, t); } },
    // One of several things: left and right goes from one to the next, a press takes it. list: [{ at, words }]. The eyes follow, the hand goes
    // toward it, and the hint says what would happen. Gives back its place in the list. The eyes are left where they are: set E.still false after.
    *choose(E, arm, list, { near = 0.85, follow = 0.45, start = 0 } = {}) {
      const side = p => p.at.clone().sub(E.at).dot(E.r), row = list.map((_, i) => i).sort((i, j) => side(list[i]) - side(list[j])), y0 = E.yaw, p0 = E.pitch, hand = E.p(0.34, -0.7, 0.3), way = V(0, 0, 0), rest = V(0, 0, 0);
      let at = row.indexOf(start), was = 1, hinted = '', slid = 0; E.still = true; D.drag.x = 0;
      for (;;) {
        const dt = yield, x = Math.abs(input.stick.x) > 0.5 ? input.stick.x : input.look.x, go = Math.abs(x) > 0.5 ? Math.sign(x) : 0; slid += input.using === 'touch' ? D.drag.x : 0; D.drag.x = 0;
        const step = Math.abs(slid) > 46 ? -Math.sign(slid) : go !== was ? go : 0; was = go;
        if (step) { slid = 0; const to = clamp(at + step, 0, row.length - 1); if (to !== at) { at = to; sound.tone({ type: 'triangle', freq: 2300, to: 1600, len: 0.03, vol: 0.015 }); } }
        const o = list[row[at]], words = `${list.length > 1 ? `<b>${input.using === 'touch' ? 'Swipe' : input.word('stick')}</b>Choose &nbsp; ` : ''}${S.btn('go', o.words)}`; if (words !== hinted) S.hint(hinted = words);
        way.subVectors(o.at, E.at); const k = 1 - Math.exp(-dt * 7), y1 = y0 + D.wrap(Math.atan2(way.x, way.z) - y0) * follow, p1 = lerp(p0, Math.atan2(way.y, Math.hypot(way.x, way.z)), follow);
        E.yaw = lerp(E.yaw, y1, k); E.pitch = lerp(E.pitch, p1, k); rest.copy(E.p(0.34, -0.7, 0.3)); hand.lerp(rest.lerp(o.at, Math.min(near, 0.6 / rest.distanceTo(o.at))), k); arm.grip(hand, E.p(0.42, -0.5, 0.05), V(0, 1, 0), 0.045, 0.45);
        if (input.press && Math.abs(slid) < 14) { S.hint(); sound.click(); return row[at]; }
      }
    },
    // Words now and then along a way, each once: [how far along (0 to 1), words].
    along(list) { let n = 0; return k => { if (n < list.length && k >= list[n][0]) S.say(list[n++][1]); }; },
    // A line of points a little to the right of the way's middle.
    side(way, d) { return way.map((q, i) => { const a = way[Math.max(0, i - 1)], c = way[Math.min(way.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [q[0] - (c[1] - a[1]) / l * d, q[1] + (c[0] - a[0]) / l * d]; }); },
    // How far along the way, 0 to 1, the bike is.
    clamp,
  };
  return K;
}
