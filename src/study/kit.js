// What every chapter of Independent Study sets a scene with, on top of what Seven Owners' chapters use (owners/scene.js): you and your bike as they are by
// then, the cellar with Staff in it, a problem set held up to be read, people crossing with somewhere to be, and the Dean.
import { handy } from '../owners/scene.js';
import { noted } from '../second/save.js';
import { pin, BONE } from '../second/statues.js';
import { createArm } from '../second/props.js';
import { YOU, SLEEVES, bikeOf, staff, passer } from './cast.js';
import * as T from './things.js';

const ROOM = 150;   // how far over the land a room is built, in meters: out of the way of everything
export function study(D, { month, wear = 'fall', lit = true }) {
  const { S, P, V, lerp, clamp, ease, height, b, off, sound, wrap, rand } = D, K = handy(D); if (window.students) window.students.off = true;   // who crosses the Yard in a scene is the scene's own
  const Q = {
    ...K, mine: () => bikeOf(noted('bike') ?? 0, lit),
    // You and the bike by now, the hour, the sky. Every step stands on its own.
    // town: what goes on in the Square by itself goes on here too: its band, its chess players, the tour (squareLife.js). A number: as if it were that hour. Without it nobody is about but who the scene puts there.
    set({ hour, sky = 'fair', wind = 4, m = month, as = wear, bike = Q.mine(), more = null, town = false } = {}) {
      K.set({ bike, who: YOU[as], month: m, hour, sky, wind, more }); Q.life(0, hour, !town);
      if (town) S.par((function* () { for (;;) { const dt = yield; Q.life(dt, town === true ? hour : town); } })());
      return YOU[as];
    },
    // Not its turkeys: in this story there is one, and it is the Dean.
    life: (dt, hour = 12, hide = false) => { const L = window.squareLife; if (!L) return; L.frame(dt, { x: b.x, z: b.z, v: Math.hypot(b.vx, b.vz), hour, fair: true, ice: false, yaw: b.heading, hide }); for (const t of L.turkeys) t.g.visible = false; },
    quiet() { Q.life(0, 12, true); K.quiet(); },
    hand: (as = wear, s = -1) => { const a = createArm(D.scene, { s, ...SLEEVES[as] }); S.add(a.root); a.root.traverse(o => { o.frustumCulled = false; }); a.hide(); return a; },
    *lines(...all) { for (const l of all) typeof l === 'number' ? yield* S.wait(l) : yield* S.line(l); },
    face(F, p) { const q = p.want ? F2(p) : p; F.want.face = D.toward(F.want.x, F.want.z, q.x, q.z); F.see(q); },
    // Staff, name tag and all.
    staff(x, z, face, { y = null, over, head, apron, tag = 'STAFF', ...more } = {}) { const F = D.folk(staff({ over, head, apron }), x, z, face, more); if (y !== null) F.y = y; F.step(0.016); if (tag) F.badge = pin(F, BONE.chest, T.nameTag(tag), [-0.07, 0.36, over && over !== 'none' ? 0.2 : 0.172], [-0.08, 0, 0]); return F; },
    // The cellar, high over its own door. at(x, z, up): a place in it. E: your eyes, at the foot of the steps unless told.
    cellar(more = {}) {
      const p = P.cellarwall, Y = height(p.x, p.z) + ROOM, g = S.add(T.cellar(more)), at = (x, z, y = 0) => V(p.x + x, Y + y, p.z + z); g.position.set(p.x, Y, p.z); b.x = p.x; b.z = p.z;
      let t = 0; S.par((function* () { for (;;) { const dt = yield; t += dt; g.step(dt); g.bulb.position.x = 0.35 + 0.006 * Math.sin(t * 1.1); } })());
      const R = { g, at, Y, bench: at(g.bench.x, g.bench.z, g.bench.y), plate: at(g.plate.x, g.plate.z, g.plate.y),
        stand(who, x, z, face, m2) { const F = D.folk(who, p.x + x, p.z + z, face, m2); F.y = Y; F.step(0.016); return F; },
        staff: (x, z, face, m2 = {}) => Q.staff(p.x + x, p.z + z, face, { y: Y, ...m2 }),
        eyes(x, z, face, m2 = {}) { const E = D.eyes({ x: p.x + x, z: p.z + z, face, turn: [1, 0.55], fov: 60, ...m2 }); E.at.y = Y + (m2.h ?? 1.58); E.see(); K.eyes(E); return E; },
        bike: (x, z, heading, roll = 0) => K.lean(V(p.x + x, 0, p.z + z), heading, roll, ROOM), over: (x, z, heading) => { const o = K.upside(V(p.x + x, Y, p.z + z), heading); return o; } };
      return R;
    },
    // Something flat held up before the eyes to be read, till the button; then down again.
    *read(E, arm, o, words = 'Put it away', { far = 0.3, x = 0.02, y = -0.035, half = 0.07, keep = false } = {}) {
      S.add(o); let k = 0, down = false; const hold = dt => { k = clamp(k + (down ? -dt : dt) * 2.4); const e = ease(k); o.position.copy(E.p(x, lerp(-0.5, y, e), far)); o.quaternion.copy(D.camera.quaternion); o.rotateX(lerp(-0.9, -0.05, e)); arm.grip(E.p(x + half * 0.75, lerp(-0.5, y, e) - 0.075, far - 0.004), E.p(0.42, -0.62, 0.02), E.r.clone().multiplyScalar(-0.4).addScaledVector(E.u, 1), 0.006, 0.7); };
      let on = true; S.par((function* () { while (on) { const dt = yield; if (on) hold(dt); } })()); sound.page?.(); yield* S.wait(0.7); yield* S.press(words); down = true; yield* S.wait(0.45); on = false; if (!keep) { arm.hide(); o.visible = false; }
    },
    // The next problem set, out of the tin.
    *problem(E, arm, n, ...words) { yield* Q.read(E, arm, T.card(`PROBLEM SET ${n}`, words), 'Put it in your pocket'); },
    // People crossing. paths: [[x, z], [x, z]] each; back and forth for as long as the scene is. They stop for a bike, and say so. hits() counts the times you were in their way.
    crowd(paths, n, { cold = false, first = 0, v = 1.35 } = {}) {
      const all = Array.from({ length: n }, (_, i) => { const w = paths[i % paths.length], k = (i * 0.37 + 0.13) % 1, s = ((i * 7) % 5 - 2) * 0.55, l = Math.hypot(w[1][0] - w[0][0], w[1][1] - w[0][1]) || 1, nx = -(w[1][1] - w[0][1]) / l * s, nz = (w[1][0] - w[0][0]) / l * s, A = [w[0][0] + nx, w[0][1] + nz], Z = [w[1][0] + nx, w[1][1] + nz], F = D.folk(passer(i + first, cold), lerp(A[0], Z[0], k), lerp(A[1], Z[1], k), 0); Object.assign(F, { ends: [A, Z], to: i % 2, v: v * (0.85 + 0.1 * (i % 4)), slow: 0 }); F.want.face = D.toward(F.want.x, F.want.z, ...F.ends[F.to]); return F; });
      const words = ['Hey!', 'Sorry!', 'On your left. My left.', 'Walk much?', 'Nice bike!', 'Whoa.']; let said = 0, quiet = 0;
      const C = { all, near: 0, step(dt) {
        quiet -= dt; C.near = 0; for (const F of all) {
          const d = Math.hypot(F.want.x - b.x, F.want.z - b.z), bv = Math.hypot(b.vx, b.vz), [tx, tz] = F.ends[F.to], dx = tx - F.want.x, dz = tz - F.want.z, l = Math.hypot(dx, dz) || 1, ahead = (b.x - F.want.x) * dx / l + (b.z - F.want.z) * dz / l;
          if (d < 9) C.near++; const wait = d < 3 && ahead > -0.4 && bv > 0.4; F.slow += ((wait ? 0 : 1) - F.slow) * Math.min(1, dt * 7); F.see(d < 5 ? V(b.x, b.y + 1.3, b.z) : null);
          if (l < 0.4) F.to = 1 - F.to; else { const s = F.v * F.slow * dt; F.want.x += dx / l * s; F.want.z += dz / l * s; F.want.face += wrap(Math.atan2(dx, dz) - F.want.face) * Math.min(1, dt * 6); }
          // Into somebody: shouldered off them, and slower for it. Nobody is ever hurt.
          if (d < 0.75 && F.y === null) { const nx = (b.x - F.want.x) / (d || 1), nz = (b.z - F.want.z) / (d || 1), into = b.vx * nx + b.vz * nz; b.x += nx * (0.75 - d); b.z += nz * (0.75 - d); if (into < 0) { b.vx -= nx * into * 1.05; b.vz -= nz * into * 1.05; } if (bv > 1 && quiet < 0) { quiet = 3.5; F.do('shrug'); S.say(words[said++ % words.length], 1.5); } }
        } } }; S.par((function* () { for (;;) C.step(yield); })()); return C;
    },
    // The Dean. put() somewhere; after(dt, p, far) runs him at a point and keeps him `far` short of it; home and strut are up to the scene.
    dean(x, z, face) {
      const B = T.turkey(), root = S.add(B.root); root.rotation.order = 'YXZ'; const G = { B, q: B.q, root, x, z, face, v: 0, y: null, t: 0,
        put(x1, z1, f = G.face) { G.x = x1; G.z = z1; G.face = f; G.v = 0; G.lay(); }, lay() { root.position.set(G.x, G.y ?? height(G.x, G.z), G.z); root.rotation.y = G.face; },
        say(v) { T.gobble(sound, v); B.q.neck = 1.35; G.t = 0.6; },
        after(dt, p, far = 0, top = 6) { const dx = p.x - G.x, dz = p.z - G.z, d = Math.hypot(dx, dz), want = clamp((d - far) * 2.2, 0, top); G.v += clamp(want - G.v, -14 * dt, 7 * dt); if (d > 0.05) { const s = Math.min(d, G.v * dt); G.x += dx / d * s; G.z += dz / d * s; G.face += wrap(Math.atan2(dx, dz) - G.face) * Math.min(1, dt * 9); } return d; },
        step(dt) { if ((G.t -= dt) < 0 && B.q.neck > 1.1) B.q.neck = 1; B.step(dt, G.v); G.lay(); } };
      G.lay(); S.par((function* () { for (;;) G.step(yield); })()); return G;
    },
    // A slow wide look at a place to open on: from a little way off and up, closing in.
    *open(words, p, [a1, l1, u1], [a2, l2, u2], secs = 5, { up = 1.2, fov = 42, hold = 0 } = {}) { S.wide(true); S.dark = 1; S.par(S.fade(0, 1.2)); if (words) S.title(words); yield* S.shot([off(p, a1, l1, u1), off(p, 0, 0, up), fov], [off(p, a2, l2, u2), off(p, 0, 0, up), fov], secs); S.title(''); if (hold) yield* S.wait(hold); },
    // No faster than this, in meters a second, however hard you pedal: it comes off you gently. For a ride's during().
    most(v, dt) { const now = Math.hypot(b.vx, b.vz); if (now > v) { const k = lerp(1, v / now, Math.min(1, dt * 2.5)); b.vx *= k; b.vz *= k; } },
    // The middle of a way between two shares of its length.
    part(way, k0, k1) { return way.slice(Math.floor(way.length * k0), Math.max(Math.floor(way.length * k0) + 2, Math.ceil(way.length * k1))); },
    rand,
  };
  const F2 = p => V(p.want.x, (p.y ?? height(p.want.x, p.want.z)) + 1.45, p.want.z);
  Q.head = F2; return Q;
}
