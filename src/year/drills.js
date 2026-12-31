// Small missions beside Story mode that teach a newer riding move (sidelist.js DRILLS; docs/skill-tree.md, "Learn a move"). Finn, 2026-12-30: "there probably should be little missions to teach you to use all the new kind of like
// features if you want". Somebody has a silly reason for the move, you do it, and it is done: a birthday candle at the end of a rail, a tin snowman your handlebars wind up, a pancake that turns over when you do, a sign about a wall, a wing off a moving
// bike. Any time from its step on (pace.js), and never asked for. Done: state.things.drills. What the move needs lit on the bike's tree is lit when you ask, so it can always be done. How anything rides is not touched here.
import * as THREE from 'three';
import { solid } from '../second/solid.js';
import { sign } from '../second/props.js';
import { openTree, isOpen } from '../thingtrees.js';
import { quest } from '../pay.js';
import { MAP_ID } from '../maps.js';
import { label } from '../pad.js';
import { DRILLS } from './sidelist.js';
import { DRILL } from './words.js';
import { away } from './locals.js';

const PI = Math.PI, PAY = quest(3), NEAR = 60;            // m from it a move counts (a guess)

export function* drills(D, H) {
  const { S, b, state, sound, height, V, input } = D, { now, who, spot, chat, stand, keep, hush, chime, tween } = H, T = state.things ??= { said: [] }, had = () => T.drills ??= [], done = q => had().includes(q.id);
  const riding = () => { const m = D.me(); return Math.hypot(m.x - b.x, m.z - b.z) < 0.4 && !b.crashed; }, near = q => Math.hypot(b.x - q.at[0], b.z - q.at[1]) < NEAR;
  const how = W => label(W.how[input.using] ?? W.how.keys), count = q => q.tricks.reduce((n, id) => n + (state.trickList?.[id] ?? 0), 0);
  const aim = (q, title, at, note) => { now[q.id] = { group: DRILL.group, title, note, at: { x: at[0], z: at[1] } }; };
  // Go and ask; what it needs is yours to use; and what to press.
  const begin = function* (q, W, F) { aim(q, W.name, q.at, W.note); yield* D.taken(F ? spot(F) : { x: q.at[0], z: q.at[1] }, W.take, 3.6); yield* chat(F, W.ask); if (q.skill) openTree(state, 'bike', q.skill); keep(); aim(q, W.goal, q.end ?? q.at, how(W)); S.say(how(W), 5); };
  const finish = function* (q, W, F) { had().push(q.id); delete now[q.id]; state.caps += PAY; chime(988); keep(); yield* S.wait(1.2); yield* hush(); yield* chat(F, W.done); S.say(`+${PAY} caps`, 2.5); };
  const after = function* (F, W) { for (;;) { yield* D.taken(spot(F), W.take, 3.4); yield* chat(F, W.after); } };
  // Till you have done it n times, near by; told again how, now and then, while you are here.
  const till = function* (q, W, n, each) { let was = count(q), got = 0, nag = 0; while (got < n) { const dt = yield; nag += near(q) ? dt : 0; if (nag > 28) { nag = 0; S.say(how(W), 4); } const is = count(q); if (is > was && near(q)) { got++; nag = 0; each?.(got); } was = is; } };

  const RUN = {
    // ---- A birthday candle at the far end of a rail, and it goes out as you come off. ----
    *candle(q, W, F) {
      const [x, z] = q.candle, wax = stand(solid([[new THREE.CylinderGeometry(0.05, 0.06, 0.5, 8), 0xf2a7b5, 0, 0.25, 0], [new THREE.CylinderGeometry(0.16, 0.2, 0.06, 10), 0xe9dfc6, 0, 0.03, 0]]), x, z), flame = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 7), new THREE.MeshBasicMaterial({ color: 0xffc34d })); flame.position.y = 0.62; wax.add(flame); let out = 0;
      S.par((function* () { for (let t = 0; ;) { const dt = yield; t += dt; out = Math.max(0, out - dt); flame.visible = !out; flame.scale.set(1, 1 + 0.18 * Math.sin(t * 11) + 0.1 * Math.sin(t * 17), 1); } })());
      const puff = () => { out = 8; sound.tone({ noise: true, freq: 700, len: 0.35, vol: 0.09 }); };
      if (!done(q)) { yield* begin(q, W, F); yield* till(q, W, 1, puff); yield* finish(q, W, F); }
      S.par((function* () { for (;;) { yield* till(q, { how: { keys: '' } }, 1, puff); } })()); yield* after(F, W);
    },
    // ---- A tin snowman with a key in its back. Your bars go round, and so does the key. ----
    *snowman(q, W) {
      const g = new THREE.Group(), body = solid([[new THREE.SphereGeometry(0.52, 12, 9), 0xf0f2f2, 0, 0.48, 0], [new THREE.SphereGeometry(0.36, 12, 9), 0xf0f2f2, 0, 1.18, 0], [new THREE.SphereGeometry(0.25, 12, 9), 0xf0f2f2, 0, 1.7, 0], [new THREE.CylinderGeometry(0.37, 0.37, 0.03, 14), 0xb9bfc2, 0, 0.9, 0], [new THREE.CylinderGeometry(0.29, 0.29, 0.03, 12), 0xd9543a, 0, 0.03, 0],
        [new THREE.ConeGeometry(0.045, 0.24, 7).rotateX(PI / 2), 0xe0823a, 0, 1.7, 0.34], ...[-0.09, 0.09].map(x => [new THREE.SphereGeometry(0.03, 6, 5), 0x22262a, x, 1.78, 0.22]), ...[1.08, 1.26].map(y => [new THREE.SphereGeometry(0.035, 6, 5), 0x22262a, 0, y, 0.355]), [new THREE.CylinderGeometry(0.3, 0.3, 0.03, 14), 0x2c3034, 0, 1.91, 0], [new THREE.CylinderGeometry(0.19, 0.2, 0.26, 12), 0x2c3034, 0, 2.05, 0]]);
      const key = solid([[new THREE.CylinderGeometry(0.03, 0.03, 0.24, 7).rotateX(PI / 2), 0xc9a24a, 0, 0, -0.1], ...[-1, 1].map(i => [new THREE.TorusGeometry(0.1, 0.03, 6, 14), 0xc9a24a, i * 0.12, 0, -0.24])]); key.position.set(0, 1.18, -0.32); g.add(body, key); body.add(...[-1, 1].map(i => { const a = solid([[new THREE.CylinderGeometry(0.018, 0.024, 0.55, 5), 0x6f4f34, 0, 0.27, 0]]); a.position.set(i * 0.33, 1.22, 0); a.rotation.z = -i * 1.1; return a; })); stand(g, ...q.at); let busy = 0;
      const wind = n => { busy++; S.par((function* () { sound.tock(1); const r = key.rotation.z; yield* tween(0.7, u => { key.rotation.z = r + 2 * PI * u; }); chime([523, 659, 784][Math.min(n, 3) - 1], 0.7); busy--; })()); };
      const dance = function* () { while (busy) yield; const tune = [523, 659, 784, 1047, 784, 1047, 1319]; S.par((function* () { for (const f of tune) { chime(f, 0.6, 0.05); yield* S.wait(0.3); } })()); yield* tween(2.4, u => { g.rotation.y = q.at[2] + 6 * PI * u; g.position.y = height(q.at[0], q.at[1]) + 0.12 * Math.abs(Math.sin(u * 16)); key.rotation.z = -6 * PI * u; }); yield* tween(0.5, u => { g.rotation.x = 0; body.rotation.x = 0.45 * u; }); yield* S.wait(0.6); yield* tween(0.5, u => { body.rotation.x = 0.45 * (1 - u); }); };
      if (!done(q)) { yield* begin(q, W, null); yield* till(q, W, 3, n => { wind(n); if (n < 3) aim(q, W.count(n), q.end ?? q.at, how(W)); }); yield* S.wait(0.4); delete now[q.id]; yield* dance(); yield* finish(q, W, null); }
      for (;;) { yield* till(q, { how: { keys: '' } }, 3, wind); yield* dance(); }
    },
    // ---- Dee, who was nearly home, and goes round when you do. ----
    *kettle(q, W, F) {
      const round = () => { S.par((function* () { const a = F.want.face; yield* tween(0.8, u => { F.want.face = a + 2 * PI * u; }); F.want.face = a; })()); };
      if (!done(q)) { yield* begin(q, W, F); yield* till(q, W, 1, round); yield* finish(q, W, F); }
      S.par((function* () { for (;;) yield* till(q, { how: { keys: '' } }, 1, round); })()); yield* after(F, W);
    },
    // ---- A sign that says a wall is not a road, on three boards. Ride it, and one of them falls off. ----
    *noroad(q, W) {
      const g = new THREE.Group(), boards = W.sign.map((t, i) => { const b0 = sign(t, i === 1 ? 0.5 : 1.15, 0.24, { fg: '#3a2c1c', bg: i === 1 ? '#e0b04a' : '#e9dfc6', font: '700 {}px Georgia, serif', lit: false }); b0.position.set(0, 1.62 - 0.27 * i, 0.06); return b0; }); g.add(solid([[new THREE.BoxGeometry(0.09, 1.85, 0.07), 0x8a6640, 0, 0.92, 0]]), ...boards); stand(g, ...q.at);
      const no = boards[1], down = u => { no.position.y = 1.35 - 1.27 * u * u; no.position.z = 0.06 + 0.4 * u; no.rotation.x = -PI / 2 * u; no.rotation.z = 0.5 * u; }; if (done(q)) return down(1);
      yield* begin(q, W, null); yield* till(q, W, 1); yield* tween(0.5, down); down(1); sound.tock(1); yield* finish(q, W, null);
    },
    // ---- A pancake that watches how you do it. ----
    *pancake(q, W, F) {
      F.want.hands = [[-0.05, 1.08, 0.36], [0.07, 1.08, 0.3]]; const pan = S.add(solid([[new THREE.CylinderGeometry(0.29, 0.25, 0.06, 18), 0x2c3034, 0, 0, 0.5], [new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6).rotateX(PI / 2), 0x2c3034, 0, 0.01, 0.1]])), cake = S.add(solid([[new THREE.CylinderGeometry(0.24, 0.24, 0.045, 18), 0xe8c98a, 0, 0, 0], [new THREE.CylinderGeometry(0.21, 0.21, 0.008, 18), 0xb97a35, 0, -0.025, 0]])); let up = 0, over = 0;
      S.par((function* () { const hand = V(0, 0, 0); for (;;) { const dt = yield, a = F.want.face, fly = riding() && near(q) && !b.grounded && (b.flipDir || Math.abs(b.flipOver || 0) > 0.2); up += ((fly ? 1 : 0) - up) * Math.min(1, dt * (fly ? 7 : 5)); if (fly) over = b.flipOver; else over += (Math.round(over / PI) * PI - over) * Math.min(1, dt * 8);
        F.hand(1, hand); pan.position.copy(hand); pan.rotation.y = a; cake.position.set(hand.x + Math.sin(a) * 0.5, hand.y + 0.06 + 1.7 * up, hand.z + Math.cos(a) * 0.5); cake.rotation.set(over, a, 0, 'YXZ'); pan.visible = cake.visible = F.g.visible; } })());
      if (!done(q)) { yield* begin(q, W, F); yield* till(q, W, 1); yield* finish(q, W, F); } yield* after(F, W);
    },
    // ---- Off the bike and onto the wing, without stopping in between. ----
    *going(q, W, F) {
      const A = D.host.activities; F.see(V(q.end[0], height(...q.end) + 25, q.end[1]));
      if (!done(q)) {
        yield* begin(q, W, F); let was = 9, nag = 0, on = 0;      // was: s since you were off the ground on the bike
        while (on < 1.5) { const dt = yield; was = riding() && !b.grounded && !A.para() ? 0 : was + dt; if (A.para()) on = on || was < 0.6 ? on + dt : 0; else on = 0; nag += near(q) && !A.para() ? dt : 0; if (nag > 28) { nag = 0; S.say(how(W), 4); } }
        yield* finish(q, W, null);
      }
      yield* after(F, W);
    },
  };
  for (const q of DRILLS[MAP_ID] ?? []) S.par((function* () {
    while (!isOpen(state, 'bike') || (T.step ?? 0) < q.step) yield* S.wait(2);
    if (!q.who) return yield* RUN[q.id](q, DRILL[q.id], null);
    away(D, q.who); const F = who(q.who, q.at); if (Math.hypot(F.want.x - q.at[0], F.want.z - q.at[1]) > 3) return;      // (the scene has them somewhere else)
    yield* RUN[q.id](q, DRILL[q.id], F);
  })());
}
