// The evening the suitcase falls off the 4:10 (suitcase.js; docs/four-ten.md): three small scenes on Little Ringham, on the stage every scene in your own game is played on (moments.js). It
// comes off the back, you ride after the train till the land runs out, and then the case is opened on the table in the yard. Every word of it is Claude's. Nothing in it can be failed: the
// train waits for whoever is slow, and nobody catches it. Not said, and must not be: who is on it, whose the cup is, and where the gap in the luggage rack comes in.
import * as THREE from 'three';
import * as world from './world.js';
import { STATION } from './venues.js';
import { set, out, opening, into } from './momentStage.js';
import { ghostCars, CAR, glow } from './repairMesh.js';
import { solid, B, C } from './second/solid.js';
import { cup } from './momentThings.js';
import { puffs } from './momentBits.js';
import { table } from './owners/things.js';
import { handy } from './owners/scene.js';
import { spotOf } from './momentStage.js';
import { THINGS } from './suitcase.js';
import { suitcase, tag, MAKE, CASE } from './caseThings.js';

const PI = Math.PI, HALF = CAR / 2;
// The back of the last car: a lamp in the window, a cup on the sill, and a rack for luggage with a gap in it.
function tail() {
  const g = new THREE.Group(), x = -(HALF - 0.3) - 0.02, c = cup({ color: 0xf4ead0, band: 0xe3b23c }), pane = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.8), new THREE.MeshBasicMaterial({ color: 0xffc873, transparent: true })), halo = glow(0xffb45a, 3.4);
  pane.rotation.y = -PI / 2; pane.position.set(x, 2.5, -0.35); halo.position.set(x - 0.15, 2.5, -0.35);
  c.root ? g.add(c.root) : g.add(c); const cupAt = c.root ?? c; cupAt.scale.setScalar(2.1); cupAt.position.set(x - 0.09, 2.11, -0.1);
  g.add(pane, halo, solid([[B(0.03, 0.9, 0.05), 0x20262c, x - 0.01, 2.5, -0.35], [B(0.03, 0.05, 1.2), 0x20262c, x - 0.01, 2.5, -0.35], [B(0.2, 0.04, 1.3), 0x20262c, x - 0.08, 2.07, -0.35], [B(0.75, 0.08, 2.5), 0x20262c, x - 0.36, 1.0, 0],
    ...[-1.2, 1.2].map(z => [B(0.05, 0.75, 0.05), 0x8a7a50, x - 0.7, 1.4, z]), [B(0.05, 0.05, 2.45), 0x8a7a50, x - 0.7, 1.78, 0],
    [B(0.3, 0.55, 0.62), 0x5a3a2a, x - 0.3, 1.32, -0.86], [B(0.3, 0.42, 0.5), 0x39506a, x - 0.3, 1.25, 0.92]]));
  const red = glow(0xff4a30, 0.7); red.position.set(x - 0.05, 1.2, 0); g.add(red);
  const steam = puffs(4, 0xfff4dc); g.add(steam.root);
  return { root: g, frame(t, k) { pane.material.opacity = k; halo.material.opacity = 0.55 * k; red.material.opacity = 0.8 * k; for (let i = 0; i < 4; i++) { const a = (t * 0.4 + i / 4) % 1; steam.set(i, { x: x - 0.12 + 0.05 * Math.sin(a * 5 + i), y: 2.34 + a * 0.55, z: -0.1 + 0.05 * Math.sin(a * 4), isVector3: true }, 0.5 * k * Math.min(1, a * 5) * (1 - a), 0.14 + a * 0.25); } } };
}
// The train on a line of points: at(s) sets the back of its last car s meters along it. up(x, z): how high it runs there.
function trainOn(D, line, up) {
  const cars = ghostCars(D.scene), back = tail(), far = [0]; cars.at(-1).g.add(back.root); D.S.later(() => { for (const c of cars) c.g.removeFromParent(); });
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const len = far.at(-1), point = s => { s = Math.max(0, Math.min(len - 0.01, s)); let a = 0, b = far.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (far[m] <= s) a = m; else b = m; } const k = (s - far[a]) / (far[b] - far[a]); return [line[a][0] + (line[b][0] - line[a][0]) * k, line[a][1] + (line[b][1] - line[a][1]) * k]; };
  const T = { len, point, cars, s: 0, solid: 1, frame(t) {
    cars.forEach(({ g, mats }, i) => { const mid = T.s + HALF + (cars.length - 1 - i) * CAR, [ax, az] = point(mid - 3.6), [bx, bz] = point(mid + 3.6), ay = up(ax, az, mid - 3.6), by = up(bx, bz, mid + 3.6), n = Math.hypot(bx - ax, bz - az) || 1; g.visible = T.solid > 0.01 && mid < len - 1; g.position.set((ax + bx) / 2, (ay + by) / 2 + Math.sin(t * 9 + i) * 0.012, (az + bz) / 2); g.rotation.set(0, Math.atan2(-(bz - az), bx - ax), Math.atan2(by - ay, n), 'YXZ'); for (const m of mats) m.opacity = T.solid; });
    back.frame(t, T.solid);
  } };
  return T;
}
// The shore road as it leaves the back of town, going north, from `from` to `to` meters along it.
function shore(from, to) {
  const p = world.PATHS.filter(q => q.name === 'Shore Road').at(-1).pts, all = []; let s = 0;
  for (let i = p.length - 2; i >= 0 && s < to; i -= 2) { if (all.length || s >= from) all.push([p[i], p[i + 1]]); if (i >= 2) s += Math.hypot(p[i - 2] - p[i], p[i - 1] - p[i + 1]); }
  return all;
}
const HEAD = 338;                 // how far along it the road turns inland and the land does not

export const MOMENTS = {
  case: { name: 'The 4:10', *run(D, K) {
    const { S, V, sound, height, lerp, clamp, ease } = D; let t = 0; S.par((function* () { for (;;) t += yield; })());

    // ---- It comes off the back. ----
    K.sun(18.25); D.sky('clear', { wind: 3 });
    { const f = STATION.facing, fx = Math.sin(f), fz = Math.cos(f), rx = fz, rz = -fx, at = (a, b) => [STATION.x + rx * a + fx * b, STATION.z + rz * a + fz * b], v = (a, up, b) => { const [x, z] = at(a, b); return V(x, height(x, z) + up, z); };
      const deck = height(...at(0, 6.4)) + 0.1, T = trainOn(D, Array.from({ length: 60 }, (_, i) => at(-60 + i * 3, 6.4)), () => deck), box = suitcase(), hal = K.who('Hal', ...at(-5.4, 2.5), f, { rest: 0 }); S.add(box.root);
      // Off the rack, down on the boards, along them, and still.
      const rack = 40; let fell = -1, done = false; box.root.visible = false;
      S.par((function* () { let u = 0; while (!done) { const dt = yield; u += dt; T.s = 22 + u * 11.5; T.solid = clamp((110 - T.s) / 30, 0, 1); T.frame(t);
        if (fell < 0 && T.s > 60) { fell = 0; box.root.visible = true; } if (fell >= 0 && fell < 9) { fell += dt; const [ax, az] = at(0, 5.6), k = Math.min(1, fell / 0.45), slide = 1 - Math.exp(-Math.max(0, fell - 0.45) * 2.6), a = lerp(0.2, 1.4, k) + 3.4 * slide, b = lerp(5.6, 3.4, k) - 1.0 * slide, [x, z] = at(a, b), y = lerp(deck + 1.3, height(...at(1.4, 3.4)), k * k); box.root.position.set(x, k < 1 ? y : height(x, z), z); box.root.rotation.set(0, f + 0.4 + 1.9 * k + 2.4 * slide, (1 - k) * -1.1); if (k >= 1 && !box.hit) { box.hit = true; sound.tock(1); sound.tone({ noise: true, freq: 900, len: 0.9, vol: 0.09 }); } } } })());
      hal.see(v(0, 1.5, 6.4)); S.wide(true); S.par(S.fade(0, 0.5)); S.par(S.shot([v(-7.5, 1.5, 1.2), v(1, 1.4, 5.6), 50], [v(-6.8, 1.45, 1.1), v(4.6, 0.5, 2.6), 42], 7)); sound.tone({ noise: true, freq: 300, len: 3.4, vol: 0.12 });
      yield* S.until(() => box.hit, 9); yield* S.wait(0.5); hal.see(box.root.position); yield* S.wait(1.3);
      yield* S.line('“It’s dropped something,” says Hal.', 2.1); yield* S.line('“It’s never dropped anything.”', 1.9);
      const lie = box.root.position, you = D.folk(K.from.you(), ...at(8.4, 1.6), 0, { rest: 0 }); S.par(you.walk(lie.x + rx * 0.7, lie.z + rz * 0.7, 1.5));
      yield* S.press('Pick it up'); done = true; for (const c of T.cars) c.g.visible = false; sound.click(); box.root.visible = false; yield* S.line('“It goes round by the shore,” says Hal. “If you’re quick.”', 2.4); yield* S.fade(1, 0.45); hal.g.visible = false; S.drop(you.g); S.wide(false); }

    // ---- After it, round the shore, until the land runs out. ----
    { K.sun(18.45); const road = shore(96, HEAD), line = D.spread(road, 2), n = line.length, [ex, ez] = line[n - 1], [px, pz] = line[n - 9], d = Math.hypot(ex - px, ez - pz), ux = (ex - px) / d, uz = (ez - pz) / d;
      // It goes straight on where the road turns: over the grass, over the beach, and over the water, a little way up.
      let shoreAt = 0; for (let r = 0; r < 120; r += 1) if (world.surfaceAt(ex + ux * r, ez + uz * r) === 'water') { shoreAt = r; break; }
      const sea = shoreAt ? world.WATERS[world.waterAt(ex + ux * (shoreAt + 3), ez + uz * (shoreAt + 3))]?.y ?? height(ex, ez) - 4 : height(ex, ez), track = [...line, ...Array.from({ length: 160 }, (_, i) => [ex + ux * (i + 1) * 3, ez + uz * (i + 1) * 3])], miles = l => { const m = [0]; for (let i = 1; i < l.length; i++) m.push(m[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return m; }, roadLen = miles(line).at(-1);
      const up = (x, z, s) => { const over = s - roadLen; return over < 0 ? height(x, z) + 0.08 : lerp(height(ex, ez) + 0.08, sea + 0.35, ease(over / Math.max(18, shoreAt))); }, T = trainOn(D, track, up);
      const way = [...line, ...Array.from({ length: Math.max(1, Math.floor((shoreAt - 20) / 2)) }, (_, i) => [ex + ux * (i + 1) * 2, ez + uz * (i + 1) * 2])], done = miles(way), all = done.at(-1), b = D.b, box = suitcase(); S.add(box.root);
      const far = (() => { let k = 0; return () => { for (let j = k; j < Math.min(way.length, k + 40); j++) if (Math.hypot(way[j][0] - b.x, way[j][1] - b.z) < Math.hypot(way[k][0] - b.x, way[k][1] - b.z)) k = j; for (let j = k; j >= Math.max(0, k - 40); j--) if (Math.hypot(way[j][0] - b.x, way[j][1] - b.z) < Math.hypot(way[k][0] - b.x, way[k][1] - b.z)) k = j; return done[k]; }; })();
      let gap = 15, speed = 6, over = false; T.s = gap; const said = K.along([[0.1, 'There’s one window lit.'], [0.34, 'There’s a cup on the sill. It’s steaming.'], [0.6, 'It isn’t on anything. There’s no track.'], [0.84, 'It’s speeding up.']]);
      S.par((function* () { for (;;) { const dt = yield, v = Math.hypot(b.vx, b.vz), s = far(), left = all - s;
        if (!over) { const want = left < 75 ? 15 + (75 - left) * 0.9 : lerp(24, 8.5, clamp(v / 9, 0, 1)); gap = T.s - s; speed += clamp(v + (want - gap) * 0.7 - speed, -7 * dt, 9 * dt); speed = Math.max(left < 75 ? 6 : gap > 45 ? 0 : 1.2, speed); T.s = Math.max(T.s + speed * dt, s + 7); said(s / all); }   // never nearer than 7 m, however fast you are
        T.frame(t);
        const h = b.heading, sn = Math.sin(h), cs = Math.cos(h); box.root.position.set(b.x - sn * 0.52, b.y + 0.79, b.z - cs * 0.52); box.root.rotation.set(-(b.pitch ?? 0), h + PI / 2, 0, 'YXZ'); } })());
      const beat = S.par((function* () { for (let k = 0; ;) { const dt = yield; k += speed * dt; if (k > 5.8) { k = 0; const near = clamp(1 - gap / 60, 0, 1); sound.tone({ noise: true, freq: 180, len: 0.07, vol: 0.12 * near }); sound.tone({ noise: true, freq: 150, len: 0.07, vol: 0.1 * near, at: 0.13 }); } if (over && T.solid < 0.05) return; } })());
      yield* S.fade(0, 0.4); S.title('The 4:10'); S.par((function* () { yield* S.wait(2.4); S.title(''); })());
      yield* D.rideTo({ way, name: 'The 4:10', within: 5, marks: false, clear: true, lesson: { after: 0.2, words: () => S.btn('pedal', 'After it'), done: () => Math.hypot(b.vx, b.vz) > 5 } });
      // From behind you: it doesn't stop.
      over = true; yield* S.fade(1, 0.25); { const r = Math.max(0, shoreAt - 6); D.place(ex + ux * r, ez + uz * r, Math.atan2(ux, uz)); D.show('ride'); D.pose(false, 0.02); } S.par(S.fade(0, 0.3)); const p = V(b.x, b.y, b.z), side = V(-uz, 0, ux), eye = p.clone().addScaledVector(V(ux, 0, uz), -4.4).addScaledVector(side, 1.5); eye.y = Math.max(height(eye.x, eye.z) + 1.1, p.y + 1.7); T.s = Math.min(T.s, roadLen + shoreAt + 14); K.sun(18.75); S.wide(true);
      let u = 0; S.par((function* () { for (;;) { const dt = yield; u += dt; T.s += (9 + u * 1.5) * dt; T.solid = clamp((9.5 - u) / 4.5, 0, 1); } })()); const look = () => V(p.x + ux * 40, sea + 3.2, p.z + uz * 40);
      S.par(S.shot([eye, look(), 52], [eye.clone().add(V(0, 0.7, 0)), look(), 40], 11)); yield* S.wait(1.6); yield* S.line('The land stops. It doesn’t.', 2.4); yield* S.wait(1.6); sound.horn(0.35, 1.3); yield* S.wait(4.2); yield* S.fade(1, 0.9); box.root.visible = false; for (const c of T.cars) c.g.visible = false; D.show('none'); D.hush(); }

    // ---- The case, open. ----
    { K.sun(19.0); const yard = spotOf('shed', D) ?? { x: world.SPAWN.x, z: world.SPAWN.z }, q = set(D, K, yard, { r0: 3, r1: 26, room: 2.2 }), board = q.put(table(), 0, 0, 0.95), top = height(board.position.x, board.position.z) + 0.76, box = suitcase(), lamp = new THREE.PointLight(0xffc27a, 0, 5, 1.6), p = (a, h, b) => { const g = q.v(a, 0, b); g.y = top + h; return g; };
      S.add(box.root); box.root.position.copy(p(0, 0, 0.93)); box.root.rotation.y = q.yaw + PI; S.add(lamp); lamp.position.copy(p(0.5, 0.75, 0.6)); lamp.intensity = 1.5;
      const hal = q.who('Hal', -0.75, 1.95, PI + 0.35, { rest: 1 }), my = handy(D); hal.see(p(0, 0.1, 0.9));
      const things = THINGS.map((o, i) => { const g = new THREE.Group(), m = MAKE[o.id](), l = tag(o.tag), x = (i % 3 - 1) * 0.235, z = (Math.floor(i / 3) - 1) * 0.152; m.position.set(-0.03, 0, -0.012); l.position.set(0.062, 0.002, 0.042); l.rotation.y = 0.2 * Math.sin(i * 2.3); g.add(m, l); box.root.add(g); g.position.set(x, 0.021, z); g.rotation.y = 0.12 * Math.sin(i * 1.7); return { ...o, g, m, home: g.position.clone(), turn: g.rotation.y, seen: false }; });
      S.par((function* () { for (;;) { yield; for (const o of things) o.m.userData.frame?.(t); } })());
      const { E, arm } = yield* into(D, K, q, 0, 0.12, 0, { h: 1.62, pitch: -0.72, turn: [0.5, 0.3], fov: 58 }, 0); hal.see(E.at); yield* S.fade(0, 0.6);
      yield* S.press('Open it'); sound.click(); S.par(K.move(0.8, k => box.open(k))); sound.tone({ noise: true, freq: 700, len: 0.3, vol: 0.04 }); yield* S.wait(0.9); hal.see(p(0, 0.05, 0.9));
      yield* S.line('Nine things. A tag on each.', 1.9);
      // Whichever you like, as many as you like: it comes up to be looked at. The last row is the end of it.
      const shut = { at: p(0, 0.1, 1.23), words: 'That’s enough for one evening' }, spot = o => box.root.localToWorld(o.home.clone().add(V(0, 0.03, 0))); let n = 0, was = 4;
      for (;;) {
        const list = [...things.map(o => ({ at: spot(o), words: o.name })), ...(n ? [shut] : [])], pick = yield* pickFrom(D, my, E, arm, list, was); if (pick === 9) break; was = pick;
        const o = things[pick], up = E.p(0, -0.055, 0.4), local = box.root.worldToLocal(up.clone()), face = E.pitch; arm.hide(); sound.tock(0.25);
        yield* K.move(0.4, k => { o.g.position.lerpVectors(o.home, local, k); o.g.rotation.set((PI / 2 + face) * k, lerp(o.turn, 0, k), 0); });
        S.say(o.tag + '.', 9); hal.see(up); yield* S.wait(0.25); yield* S.press('Put it back'); S.say('');
        yield* K.move(0.3, k => { o.g.position.lerpVectors(local, o.home, k); o.g.rotation.set((PI / 2 + face) * (1 - k), lerp(0, o.turn, k), 0); }); hal.see(p(0, 0.05, 0.9));
        if (!o.seen) { o.seen = true; n++; if (n === 1) { yield* S.line('“That’s Wren’s writing,” says Hal.', 2); yield* S.line('“A place and no name. That’s Wren all over.”', 2.4); } else if (n === 3) yield* S.line('“Wren was only going to be ten minutes.”', 2.2); }
      }
      arm.hide(); hal.see(E.at); { const p0 = E.pitch; S.par(K.move(0.9, k => { box.open(1 - k); E.pitch = lerp(p0, -0.24, k); })); } yield* S.wait(0.8); sound.tock(0.5);
      yield* S.line('“Somebody’ll be missing those,” says Hal.', 2.1); yield* S.line('“It’ll stop for you now. You’ve got its luggage.”', 2.6);
      yield* out(D, E, arm); hal.see(p(0, 0.1, 0.9)); const you = q.you(0, 0.1, 0); you.see(p(0, 0.1, 0.9)); const c = q.cam(-2.6, 1.5, -2.8, p(0, 0.2, 0.9)); S.par(S.shot([c, p(0, 0.25, 0.9), 44], [c.clone().add(V(0, 0.6, 0)), p(0, 0.35, 0.9), 40], 7)); yield* S.fade(0, 0.6); yield* S.wait(0.8); S.title('Nine things to take back'); yield* S.wait(3.2); S.title(''); yield* S.wait(0.8); }
  } },
};
// As K's own choose of Seven Owners, for rows and columns: the stick goes to whichever thing is nearest that way.
function* pickFrom(D, my, E, arm, list, start) {
  const { S, V, input, sound, ease } = D, col = i => i === 9 ? 1 : i % 3, row = i => i === 9 ? 3 : Math.floor(i / 3), find = (c, r) => r === 3 ? (list.length > 9 ? 9 : -1) : c < 0 || c > 2 || r < 0 ? -1 : r * 3 + c; let at = start, wx = 1, wy = 1, hinted = '', dx = 0, dy = 0; const hand = E.p(0.34, -0.7, 0.3), up = V(0, 1, 0); D.drag.x = D.drag.y = 0;
  for (;;) {
    const dt = yield, x = input.stick.x || input.look.x, y = input.stick.y || -input.look.y, gx = Math.abs(x) > 0.5 ? Math.sign(x) : 0, gy = Math.abs(y) > 0.5 ? -Math.sign(y) : 0; let sx = gx !== wx ? gx : 0, sy = gy !== wy ? gy : 0; wx = gx; wy = gy;
    if (input.using === 'touch') { dx += D.drag.x; dy += D.drag.y; if (Math.abs(dx) > 46) { sx = Math.sign(dx); dx = dy = 0; } if (Math.abs(dy) > 46) { sy = Math.sign(dy); dx = dy = 0; } } D.drag.x = D.drag.y = 0;
    if (sx || sy) { const to = find(at === 9 ? 1 + sx : col(at) + (sy ? 0 : sx), row(at) + sy); if (to >= 0 && to !== at) { at = to; sound.tone({ type: 'triangle', freq: 2300, to: 1600, len: 0.03, vol: 0.015 }); } }
    const o = list[at], words = `<b>${input.using === 'touch' ? 'Swipe' : input.word('stick')}</b>Choose &nbsp; ${S.btn('go', o.words)}`; if (words !== hinted) S.hint(hinted = words);
    const to = o.at.clone().add(V(0, 0.05, 0)); hand.lerp(to, 1 - Math.exp(-dt * 9)); arm.grip(hand, E.p(0.42, -0.5, 0.05), up, 0.04, 0.45);
    if (input.press && Math.abs(dx) < 14 && Math.abs(dy) < 14) { S.hint(); sound.click(); return at; }
  }
}
