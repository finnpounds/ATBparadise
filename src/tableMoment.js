// The evening at the table (keys.js): once a chair from every one of the six outer islands is home, the people whose doors they were behind come to supper in your yard. Every word of it and
// what happens is Claude's. One thing to do with your hands, as in every scene (moments.js): go round with a lit taper, keeping the wind off it with your other hand, and whenever a candle
// is lit somebody comes in out of the dusk and sits down to it. Nothing can be got wrong: blown out, you light it again off the last one. Nobody sits in the chair from their own island, and
// one chair is over. Not said, and must not be: whose that is, who lights the last candle, who rings, and what the seventh key is for.
import * as THREE from 'three';
import * as world from './world.js';
import { set, out, opening, into, push } from './momentStage.js';
import { TABLE } from './keys.js';
import { TOP, SEATS, candle, lastKey } from './keysMesh.js';
import { solid, C, B } from './second/props.js';
import { glow } from './repairMesh.js';
import { lookOf } from './locals.js';

const PI = Math.PI;
// Who comes, whose chair they take, how high it is, the look they have on their own island (a chapter's people are only made there), and what they say on sitting down.
const GUESTS = [
  { id: 'Clem', chair: 'fellsisland', seat: 0.52, look: lookOf('Clem'), says: '“Glass feet,” says Clem. “That’s for lightning. I’ve brought biscuits.”' },
  { id: 'Terry', chair: 'paradise', seat: 0.44, look: [0x2f8f8a, 0xc9b48a, 0xc98f6a, 0x6a5a48, 0xe8553c], says: '“This one won’t keep still,” says Terry. “Good. I can’t sleep on land.”' },
  { id: 'Hattie', chair: 'ridgegap', seat: 0.475, look: [0x2f4a5a, 0x2c3034, 0xc99070, 0x6b5a50, 0x2f4a5a], says: '“Is this one going up,” says Hattie, “or coming down?”' },
  { id: 'Signe', chair: 'volcano', seat: 0.72, look: [0x5a7a9a, 0x3a3f50, 0xf0c8a4, 0xe6e4de, 0xc8372d], says: '“You can see everything from up here,” says Signe. “It’s only a little supper. It’s eleven dishes.”' },
  { id: 'Duke', chair: 'driftless', seat: 0.38, look: [0xc2321a, 0xe8dcc0, 0xb07a50, 0xd8d8d4, 0xe9c46a], says: '“It isn’t my stool,” says Duke. “I’m only watching it for somebody.”' },
  { id: 'Dorothea', chair: 'fattire', seat: 0.36, look: [0x6a3f5a, 0x3a3f46, 0xe6b893, 0xb9b4aa, 0xd9b25a], says: '“I’ve only got it out till spring,” says Dorothea. “Shh.” That was to the chair.' },
];
const flame = () => { const root = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 8, 8).scale(1, 2.3, 1).translate(0, 0.019, 0), new THREE.MeshBasicMaterial({ color: 0xffdf90 })), halo = glow(0xffa040, 0.34); halo.position.y = 0.02; root.add(body, halo); return { root, set(k, lean = 0) { root.visible = k > 0.02; body.scale.setScalar(0.35 + 0.65 * k); body.rotation.z = lean; halo.scale.setScalar(0.12 + 0.22 * k); } }; };
const taper = () => solid([[C(0.0065, 0.008, 0.3, 9), 0xf3ead2, 0, 0.15, 0], [C(0.001, 0.001, 0.012, 5), 0x26262a, 0, 0.305, 0]]);
const plate = () => solid([[C(0.115, 0.075, 0.014, 20), 0xf4f1e6, 0, 0.007, 0], [C(0.075, 0.075, 0.002, 18), 0xe3ddcc, 0, 0.0145, 0]]);
const dish = () => solid([[C(0.13, 0.1, 0.09, 20), 0x3f77a8, 0, 0.045, 0], [C(0.122, 0.122, 0.004, 20), 0xd9a85a, 0, 0.086, 0], ...[-1, 1].map(s => [B(0.05, 0.015, 0.04), 0x3f77a8, s * 0.145, 0.07, 0])]);

export const MOMENTS = {
  table: { name: 'The Table in the Yard', *run(D, K) {
    const { S, V, sound, input, clamp, lerp } = D, T = TABLE(), q = set(D, K, { x: T.x, z: T.z }, { exact: true, yaw: 0 }), p = (a, up, b) => V(T.x + a, q.y + up, T.z + b), UP = V(0, 1, 0);
    K.show.table = false; K.sun(18.55); D.sky('clear', { wind: 3 });
    // The candles: one before every chair, yours at this end, and one more at the other.
    const lit = [], add = (a, b) => { const c = candle(), f = flame(); S.add(c); S.add(f.root); c.position.copy(p(a, TOP, b)); f.root.position.copy(p(a, TOP + 0.137, b)); f.set(0); return { a, b, f, k: 0, at: f.root.position }; };
    const G = GUESTS.map(g => { const [x, z] = SEATS[g.chair], side = Math.sign(z), F = q.who(g.id, x * 2.3 + side * 0.4, z * 5.2, z > 0 ? PI : 0, { rest: 1, as: g.look }); return { ...g, x, z, side, F, c: add(x > 0.8 ? 0.85 : x, side * 0.15) }; }), mine = add(1.2, 0), over = add(-1.2, 0), all = [...G.map(g => g.c), mine, over];
    for (const g of G) { const m = plate(); S.add(m); m.position.copy(p(g.c.a, TOP, g.side * 0.29)); } for (const a of [1.36, -1.36]) { const m = plate(); S.add(m); m.position.copy(p(a, TOP, 0)); }
    let t = 0, gust = 0, from = 1; S.par((function* () { for (;;) { t += yield; let n = 0; all.forEach((c, i) => { n += c.k; c.f.set(c.k * (0.93 + 0.07 * Math.sin(t * 9 + i * 2)), 0.12 * Math.sin(t * 3 + i)); }); D.host.fire(n > 0.2 ? [T.x, q.y + 1.25, T.z, Math.min(0.62, 0.14 + 0.07 * n) + 0.015 * Math.sin(t * 7)] : null); } })());
    const hal = q.who('Hal', 2.9, -1.5, -1.1, { rest: 0 });
    opening(D, q, q.cam(-1.6, 1.9, -6.6, p(0, 0.9, 0)), p(0, 0.85, 0), 50); yield* S.wait(1.5); yield* S.line('Hal has put candles out. There’s one each, and one more.', 2.8); yield* S.line('“They won’t stay lit,” says Hal. “You’ll have to go round with a hand to it.”', 3.2);

    // Round with the taper. Behind one row of chairs first, then the other; whoever a candle is for comes in out of the dusk across the table from you.
    const { E, arm } = yield* into(D, K, q, 0.43, -0.7, 0, { h: 1.5, pitch: -0.5, turn: [0, 0], fov: 62 }, 0), left = K.hand({ s: 1 }), stick = taper(), fire = flame(), tip = V(0, 0, 0), foot = V(0, 0, 0), ax = V(0, 0, 0), wick = V(0, 0, 0); S.add(stick); S.add(fire.root);
    let alive = 1, reach = 0, cup = 0, near = null, back = null, told = 0, steps = 0; hal.g.visible = false;
    S.par((function* () { while (!E.shut) { const dt = yield; if (E.shut) break; if (near !== null) cup += (clamp(push(D, dt).x * 1.6, -1, 1) - cup) * Math.min(1, dt * 9); else cup *= 1 - Math.min(1, dt * 6);
      // The wind on it: sheltered with your hand on the side it comes from.
      const safe = clamp(cup * from, 0, 1); alive = back ? alive : clamp(alive + dt * (gust > 0.05 ? (safe > 0.45 ? 0.6 : -0.95 * gust) : 0.5), 0, 1);
      foot.copy(E.p(0.15, -0.225, 0.52)); foot.y += 0.007 * Math.sin(steps * 7); ax.set(0, 1, 0).addScaledVector(E.f, 0.5).normalize(); const to = back?.at ?? near?.at; if (to && reach > 0) { wick.copy(to); wick.y += 0.02; wick.addScaledVector(ax, -0.31).addScaledVector(E.r, 0.03); foot.lerp(wick, reach); }
      stick.position.copy(foot); stick.quaternion.setFromUnitVectors(UP, ax); tip.copy(foot).addScaledVector(ax, 0.305); fire.root.position.copy(tip); fire.set(alive, 0); fire.root.quaternion.copy(D.camera.quaternion); fire.root.rotateZ(from * gust * 0.95 * (1 - safe) + 0.05 * Math.sin(t * 8));
      arm.grip(foot.clone().addScaledVector(ax, 0.035), E.p(0.42, -0.55, 0.02), ax, 0.009, 0.8);
      const w = Math.abs(cup), side = cup < 0 ? -1 : 1, h = tip.clone().addScaledVector(E.r, side * 0.062).addScaledVector(E.u, -0.035).addScaledVector(E.f, side > 0 ? 0.03 : -0.015); left.grip(E.p(-0.3, -0.5, 0.3).lerp(h, Math.min(1, w * 1.7)), E.p(-0.42, -0.5, 0.04), UP, 0.055, 0.35);
    } left.hide(); left.root.removeFromParent(); stick.visible = fire.root.visible = false; })());
    const step = function* (a, b, look) { const x0 = E.at.x, z0 = E.at.z, y0 = E.yaw, p0 = E.pitch, dx = look.x - (T.x + a), dz = look.z - (T.z + b), y1 = y0 + D.wrap(Math.atan2(dx, dz) - y0) * 0.72, p1 = look.high ? -0.36 : -0.45; yield* K.move(0.9, k => { steps = k; E.at.x = lerp(x0, T.x + a, k); E.at.z = lerp(z0, T.z + b, k); E.yaw = lerp(y0, y1, k); E.pitch = lerp(p0, p1, k); }); };
    // One lit: a breath of wind from one side or the other each time, and a hold to light it. Gone out, the last one lights it again.
    const light = function* (c, n) {
      near = c; from = [1, -1, -1, 1, -1, 1, 1][n]; let wait = 0, held = 0; D.level = 0; S.hint(S.btn('stick', 'Your hand to the side the wind’s on') + S.btn('go', 'Hold to light it')); if (!n) S.say('The flame leans away from the wind.', 2.4);
      for (;;) { const dt = yield; wait += dt; gust = wait < 3.4 ? Math.min(1, wait * 2.5, (3.4 - wait) * 2) : 0; D.level = gust > 0.05 ? from : 0;   // D.level: for the bot that plays this
        if (alive <= 0.02) { gust = 0; held = 0; S.hint(); yield* K.move(0.25, k => { reach *= 1 - k; }); const o = lit.at(-1); if (told++ < 1) S.say(o ? 'Out. The last one has some to spare.' : '“I’ve a match,” says Hal. He’s got a whole box.', 2.2); if (o) { back = o; yield* K.move(0.45, k => { reach = k; }); } sound.tone({ noise: true, freq: 2600, len: 0.18, vol: 0.05 }); yield* K.move(0.3, k => { alive = k; }); if (o) { yield* K.move(0.4, k => { reach = 1 - k; }); back = null; } wait = 9; S.hint(S.btn('go', 'Hold to light it')); continue; }
        reach = clamp(reach + (input.held ? dt * 2.6 : -dt * 3.2), 0, 1); held = input.held && reach > 0.96 && alive > 0.25 && (gust < 0.2 || cup * from > 0.45) ? held + dt : Math.max(0, held - dt); S.fill(clamp(held / 0.5, 0, 1)); if (held > 0.5) break; }
      S.hint(); S.fill(0); gust = 0; D.level = 0; sound.tone({ noise: true, freq: 1900, len: 0.22, vol: 0.05 }); lit.push(c); S.par(K.move(0.5, k => { c.k = k; })); yield* K.move(0.35, k => { reach = 1 - k; }); near = null;
    };
    // In to a chair from beside it, and down. What they say comes as they sit.
    const come = g => S.par((function* () { const { F } = g, by = g.x + (g.x > 0.4 ? -0.43 : 0.43) * (g.x === 0 ? -1 : 1); F.want.rest = 0; F.see(null); yield* F.walk(T.x + by, T.z + g.z * 1.55, 2.1); yield* F.walk(T.x + by * 0.6 + g.x * 0.4, T.z + g.z * 1.02, 1.3); Object.assign(F.want, { face: g.z > 0 ? PI : 0, x: T.x + g.x, z: T.z + g.z, y: q.y, sit: 1, seat: g.seat }); F.y = q.y; sound.tock(0.4); F.see(E.at); S.say(g.says, 3.4); g.sat = true; })());
    yield* S.fade(0, 0.4); let n = 0;
    const row = function* (list, b) { for (const g of list) { yield* step(g.x > 0.4 ? 0.43 : -0.43, b, { x: g.c.at.x, z: g.c.at.z, high: g.seat > 0.6 }); yield* light(g.c, n++); come(g); while (!g.sat) yield; yield* S.wait(1.9); } };
    yield* row(G.slice(0, 3), -0.7); yield* S.fade(1, 0.35); K.sun(18.95); E.at.x = T.x - 0.43; E.at.z = T.z + 0.72; E.yaw = PI; yield* S.wait(0.2); S.par(S.fade(0, 0.4)); for (const g of G.slice(0, 3)) g.F.see(p(0, 1.1, 0)); yield* row(G.slice(3), 0.72);
    yield* S.wait(0.4); yield* S.line('Nobody’s in their own. Nobody mentions it.', 2.4);

    // Your own, from your end. Then Hal, with something to sit on.
    yield* S.fade(1, 0.35); K.sun(19.35); E.at.set(T.x + 1.93, q.y + 1.32, T.z); E.yaw = -PI / 2; E.pitch = -0.3; E.fov = 66; for (const g of G) g.F.see(p(g.x * 0.5, 1.05, -g.z)); hal.g.visible = true; q.shift(hal, 1.75, 1.75, -2.2); yield* S.wait(0.2); yield* S.fade(0, 0.4); near = mine; { const E0 = E.pitch; yield* K.move(0.3, k => { E.pitch = E0 - 0.08 * k; }); } yield* light(mine, 6);
    E.shut = true; yield; arm.hide(); const crate = (a, b, r) => { const m = solid([[B(0.42, 0.3, 0.34), 0xb98f5a, 0, 0.15, 0], [B(0.424, 0.03, 0.344), 0x8a6238, 0, 0.1, 0], [B(0.424, 0.03, 0.344), 0x8a6238, 0, 0.2, 0]]); S.add(m); m.position.copy(p(a, 0, b)); m.rotation.y = r; return m; }; let done = false; const looking = S.par((function* () { while (!done) { yield; E.see(); } })());
    const y0 = E.yaw, p0 = E.pitch, aside = k => { E.yaw = y0 + 0.62 * k; E.pitch = p0 + 0.16 * k; }; hal.see(E.at); S.par(K.move(0.7, aside)); yield* S.line('“I’ve brought two crates,” says Hal. “Yours says EGGS.”', 2.8); crate(1.62, 0.92, 0.5); yield* hal.walk(T.x + 1.62, T.z + 0.92, 1.2); Object.assign(hal.want, { sit: 1, seat: 0.32, face: -2.2 }); hal.y = q.y; sound.tock(0.6); yield* S.wait(0.9); S.par(K.move(0.8, k => aside(1 - k)));
    // The dish goes round, and comes back with one in it.
    const D0 = dish(), way = [[1.0, 0], ...[0, 1, 2].map(i => [G[i].c.a, 0.36]), [-1.2, 0], ...[3, 4, 5].map(i => [G[i].c.a, -0.36]), [1.0, 0]], by = [null, ...G.slice(0, 3), null, ...G.slice(3), null]; S.add(D0); D0.position.copy(p(1, TOP + 0.02, 0)); yield* S.line('“That’s only the first,” says Signe. “There’s one each.”', 2.6);
    for (let i = 1; i < way.length; i++) { const a = way[i - 1], c = way[i], g = by[i]; yield* K.move(i === 4 || i === 5 ? 0.65 : 0.5, k => { D0.position.copy(p(lerp(a[0], c[0], k), TOP + 0.02 + 0.06 * Math.sin(k * PI), lerp(a[1], c[1], k))); if (g) g.F.want.hands = [[0.16, 0.98, 0.3 + 0.14 * k], [-0.16, 0.98, 0.3 + 0.14 * k]]; }); sound.tock(0.3); if (g) { g.F.see(D0.position.clone()); S.par((function* () { yield* S.wait(0.4); g.F.want.hands = null; })()); } else if (i === 4) { S.say('It stops at the end for a moment.', 1.8); yield* S.wait(0.9); } }
    yield* S.line('It comes back to you. There’s one left.', 2.2); const ate = (yield* K.choose(['Have it', 'Leave it'])) === 0; yield* S.line(ate ? 'You have it. It’s very good. There’s one left.' : '“Somebody’ll have that,” says Signe, and puts the lid on.', 2.8);
    // The seventh.
    const key = lastKey(); S.add(key); key.position.copy(p(1.08, TOP + 0.012, 0.2)); key.rotation.set(-PI / 2, 0, 0.6); sound.tock(0.3); hal.see(key.position); for (const g of G) g.F.see(key.position); yield* S.line('“That’s six of them done something,” says Hal. “This one’s got no name on.”', 3.2); yield* S.line('“I’ve tried it in the shed, the station, and a tin of sardines.”', 3);
    const what = yield* K.choose(['Try the biscuit tin', 'Put it at the end']); if (what === 0) { G[0].F.see(E.at); yield* S.line('“It isn’t locked,” says Clem. “It’s biscuits.”', 2.6); } S.par(K.move(1.6, k => { key.position.copy(p(lerp(1.08, -1.2, k), TOP + 0.012, lerp(0.2, 0.2, k))); })); yield* S.line(what ? 'It goes down the table, hand to hand. Everybody has a look at it.' : 'It goes on down the table. Everybody has a look at it.', 2.8);

    // From past the empty chair. Somebody has lit that one.
    done = true; yield* S.join(looking); yield* out(D, E, arm); K.sun(20.7); crate(2.0, 0, 0.1); const you = D.folk(K.from.you(), T.x + 2.0, T.z, -PI / 2, { sit: 1, seat: 0.32, rest: 0 }); you.y = q.y; over.k = 1; D0.position.copy(p(0.3, TOP, 0)); hal.see(p(0, 1, 0)); for (const g of G) g.F.see(p(-g.x * 0.6, 1.2, -g.z)); you.see(p(0, 1.1, 0));
    const c = q.cam(-4.7, 1.75, 1.5, p(-0.4, 0.95, 0)), look = p(-0.1, 0.95, 0); S.par(q.shot(c, look, 44, 24, 0.14)); S.par((function* () { for (let i = 0; ; i++) { yield* S.wait(1.6); const g = G[(i * 5 + 2) % 6]; g.F.do(i % 3 ? 'nod' : 'laugh'); } })()); yield* S.fade(0, 0.7); yield* S.wait(1.8);
    yield* S.line('Somebody has lit the one at the end.', 2.6); yield* S.wait(1.6);
    const road = world.nearestPath(T.x - 8, T.z)[1]; sound.bell(1320); const far = road ? p(-14, 1.4, 3) : p(-14, 1.4, 0); yield* S.wait(0.5); for (const F of [...G.map(g => g.F), hal, you]) F.see(far); yield* S.line('A bell, out on the road. Just the one.', 2.6); yield* S.line('“That’ll be for next door,” says Hal.', 2.2); yield* S.line('There isn’t a next door.', 2); for (const g of G) g.F.see(p(-g.x * 0.6, 1.2, -g.z)); you.see(p(-1.9, 1, 0)); hal.see(p(0, 1.1, 0));
    const m = G[2], a = G[3]; yield* S.wait(0.6); S.par(K.move(0.7, k => { m.F.want.x = T.x + m.x + 0.1 * k; a.F.want.x = T.x + a.x + 0.1 * k; })); sound.tock(0.4); yield* S.line('Hattie moves up a bit. So does Signe.', 2.6); yield* S.wait(2.6);
  } },
};
