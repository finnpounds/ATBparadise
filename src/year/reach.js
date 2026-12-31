// In at your own window (before.js): the you inside, packing with his back to it, and your two hands over the sill, one holding on and one with the book. Finn, 2026-12-31, of the reach as it was
// (the book went from a point to a point with a hand stuck on it): "Animation for reach in while you're not looking needs to be way better." Everything is in the room's own metres: x to the right as you
// look in, y up, z toward you; R is the room. One loop poses it all from a few numbers, every frame, so no hand is ever left behind by the picture. docs/story-islands.md, "The reach at the window".
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { openHand } from '../second/ch10after.js';
import { paper } from '../owners/things.js';
import { HAND } from './kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, soft = k => { k = clamp(k); return k * k * (3 - 2 * k); }, to = (v, w, dt, rate) => lerp(v, w, 1 - Math.exp(-dt * rate));
export const SILL = { y: 0.895, z: 1.06, deep: 0.16 }, TABLE = { x: 0.4, y: 0.835, z: 0.66 }, ENV = { x: 0.33, z: 0.655, yaw: -0.8, w: 0.31, h: 0.2 };
const SECS = 3.4, STIR = 0.75, STARE = 2.2, CAUGHT = 0.95;                  // a reach with nothing in the way; his head up, before he turns; how long he looks; how long you get away with it. Guesses

// How far out of the envelope's middle, through its mouth, the book's own middle is.
const middle = inn => lerp(ENV.w / 2 + 0.115, -0.012, inn);
// The envelope, lying on the table with its flap undone: its mouth is at its right end, and its face lifts there (`gape`) and swells over what goes in (`inn`, 0 to 1).
export function envelope() {
  const { w, h } = ENV, g = new THREE.Group(), front = paper(w, h, { px: 620, bg: '#e9d9b0', ink: '#23211e', basic: false }), P = new THREE.PlaneGeometry(w, h, 24, 14).rotateX(-Math.PI / 2), pos = P.attributes.position;
  front.draw([['ARCHIPELAGO TRANSIT AUTHORITY', 36, 64, 28, { weight: 700 }], ['To our new fix-it person', 60, 225, 47, { font: HAND }]]); front.material.side = THREE.DoubleSide; front.geometry.dispose(); front.geometry = P;
  const flap = new THREE.BufferGeometry(); flap.setAttribute('position', new THREE.Float32BufferAttribute([w / 2, 0.003, -h / 2, w / 2, 0.003, h / 2, w / 2 + 0.062, 0.012, 0.035, w / 2 + 0.062, 0.012, -0.035], 3)); flap.setIndex([0, 1, 2, 0, 2, 3]); flap.computeVertexNormals();
  g.add(front, new THREE.Mesh(flap, new THREE.MeshLambertMaterial({ color: 0xd9c696, side: THREE.DoubleSide })), solid([[B(w, 0.002, h), 0xcdb988, 0, 0.001, 0]]));
  g.shape = (gape, inn) => {
    const mid = middle(inn), nose = mid - 0.104, tail = mid + 0.104;       // the book in it
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), side = 1 - Math.abs(z / (h / 2)) ** 3, flat = 1 - Math.abs(z / (h / 2)) ** 8, lip = clamp((x + w / 2) / w), over = soft((x - nose + 0.04) / 0.035) * soft((tail + 0.045 - x) / 0.04) * soft(lip / 0.12); pos.setY(i, 0.004 + Math.max(side * 0.06 * gape * lip * lip, flat * 0.039 * over)); }
    pos.needsUpdate = true; P.computeVertexNormals();
  };
  g.shape(0.25, 0); return g;
}
export const mug = () => solid([[C(0.036, 0.034, 0.085, 18), 0x3f6f8a, 0, 0.0425, 0], [C(0.031, 0.031, 0.004, 18), 0x2a1c14, 0, 0.0845, 0], [new THREE.TorusGeometry(0.024, 0.0055, 8, 16), 0x3f6f8a, 0.043, 0.043, 0]]);

// Him: a sock from the bed, folded over at his chest, down into the bag, and the next one. mind: 'pack', 'stir' (he has heard something: his hands stop and his head comes up) or 'look' (round, at the window).
export function packing(D, { you, bagAt, R, seat, eye }) {
  const { S, sound } = D, w = V(0, 0, 0), bagTo = Math.atan2(bagAt.x - seat.x, bagAt.z - seat.z), HUES = [0xd9543a, 0x3f6f8a, 0xe3b23c], socks = HUES.map(c => { const s = S.add(solid([[C(0.026, 0.03, 0.12, 12), c, 0, 0, 0], [C(0.028, 0.026, 0.07, 12).rotateX(Math.PI / 2), c, 0, -0.055, 0.03], [C(0.031, 0.031, 0.02, 12), 0xf3ead6, 0, 0.055, 0]])); s.visible = false; return s; });
  const M = { mind: 'pack', gone: false }, KEYS = [[0, [-0.16, 0.86, 0.3], [0.34, 0.8, 0.26]], [0.2, [-0.1, 1.12, 0.3], [0.13, 1.14, 0.3]], [0.36, [-0.05, 1.1, 0.32], [0.06, 1.17, 0.33]], [0.48, [-0.09, 1.08, 0.32], [0.05, 1.08, 0.34]], [0.66, [-0.13, 0.84, 0.5], [0.06, 0.8, 0.52]], [0.76, [-0.15, 0.9, 0.42], [0.1, 0.78, 0.52]], [1, [-0.16, 0.86, 0.3], [0.34, 0.8, 0.26]]];
  const ahead = seat.clone().add(V(Math.sin(bagTo), 0, Math.cos(bagTo)).multiplyScalar(3)).setY(seat.y + 1.95);
  S.par((function* () {
    for (let t = 0, hum = 0, n = 0, was = ''; !M.gone;) {
      const dt = yield; if (M.gone) return;
      if (M.mind !== was) { was = M.mind; if (was === 'pack') { you.want.face = bagTo; you.see(bagAt); } else if (was === 'stir') you.see(ahead); else { you.want.face = Math.atan2(eye().x - seat.x, eye().z - seat.z); you.see(eye()); you.want.hands = undefined; } }
      if (was === 'pack') { t += dt / 3.1; hum += dt; if (hum > 0.62) { hum = 0; n++; if (n % 8 < 5) sound.tone({ type: 'triangle', freq: [392, 440, 523, 494, 440][n % 8], len: 0.5, vol: 0.016 }); } }      // (humming; he stops when he listens)
      if (was === 'look') you.see(eye()); const u = t % 1, i = KEYS.findIndex(k => k[0] > u), a = KEYS[i - 1], c = KEYS[i], k = soft((u - a[0]) / (c[0] - a[0])); if (was !== 'look') you.want.hands = [1, 2].map(j => a[j].map((v, m) => lerp(v, c[j][m], k)));
      const o = socks[Math.floor(t) % socks.length]; for (const s of socks) s.visible = s === o && u > 0.04 && u < 0.7; if (you.hand(1, w)) { o.position.copy(w); o.position.y += 0.02; o.rotation.set(1.3 * soft((u - 0.2) / 0.16), you.want.face, 0, 'YXZ'); o.scale.y = 1 - 0.45 * soft((u - 0.24) / 0.2); }
    }
  })());
  S.later(() => { M.gone = true; }); void R; return M;
}

// The way in, nose of the book first: up from below the sill, over it, down to the mouth of the envelope.
const c0 = Math.cos(ENV.yaw), s0 = Math.sin(ENV.yaw), along = d => [ENV.x + c0 * d, ENV.z - s0 * d];      // (d metres out of the envelope's middle, through its mouth)
const [mx, mz] = along(ENV.w / 2 + 0.115), WAY = new THREE.CatmullRomCurve3([V(0.6, 0.76, 1.29), V(0.6, 0.92, 1.23), V(0.585, 1.005, 1.09), V(0.56, 0.985, 0.94), V(mx + 0.015, 0.915, mz + 0.03), V(mx, 0.872, mz)], false, 'centripetal');
const HEAD = [[0, 0, 0.75], [0.3, 0.05, 0.5], [0.55, 0.12, 0.05], [0.8, 0.5, -0.12], [1, 0, 0]].map((q, i, A) => i === A.length - 1 ? [1, Math.PI / 2 + ENV.yaw, 0] : q);      // how far along: turned to the left by, nose up by
const at = (row, u) => { let i = 1; while (i < row.length - 1 && u > row[i][0]) i++; const a = row[i - 1], b = row[i], k = soft((u - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };

// Gives { creep, slip, stop }: creep is played till the book is at the envelope, slip puts it in and takes your hands back.
export function reaching(D, { R, E, arm, left, book, env, cup, him, words }) {
  const { S, sound, input } = D, p = v => R.localToWorld(v), way = v => v.transformDirection(R.matrixWorld), w = V(0, 0, 0), eye0 = R.worldToLocal(E.at.clone()), yaw0 = R.rotation.y + Math.PI;
  // u: how far in. hid: down behind the sill. slip: into the envelope. let go: the hand off the book, and home. held: the left hand on the sill; pinch: it has gone to the envelope's lip.
  const s = { u: 0, v: 0, hid: 0, down: 0, inn: 0, off: 0, held: 0, pinch: 0, near: 0, t: 0, knock: 9, on: true };
  const right = V(0, 0, 0), nose = V(0, 0, 0), top = V(0, 0, 0), mid = V(0, 0, 0), m = new THREE.Matrix4();
  const elbow = x => E.p(x * lerp(0.5, x > 0 ? 0.95 : 0.6, soft(s.u * 2)), lerp(-0.42, x > 0 ? 0.06 : -0.14, soft(s.u * 2)), 0.05);      // out to the side, clear of the sill, once they are over it
  const pose = dt => {
    s.t += dt; s.held = to(s.held, 1, dt, 5); const u = s.u * (1 - soft(s.hid)), low = soft(s.hid), calm = 1 - low, sway = Math.sin(s.t * 1.3) * 0.006;
    // Your head: up and over the sill as the arm goes in, down with your chin on it when he turns.
    w.set(lerp(eye0.x, 0.21, soft(u)) + sway, lerp(lerp(eye0.y, 1.2, soft(u)), lerp(0.965, 0.72, s.down), low), lerp(eye0.z, 1.38, soft(u) * calm)); w.lerp(V(0.2, 1.25, 1.2), s.near); E.at.copy(p(w));
    E.pitch = lerp(lerp(-0.1, -0.2, soft(u)), 0.02, low) - 0.36 * s.near + 0.004 * Math.sin(s.t * 1.9); E.yaw = yaw0 - 0.03 * soft(u) * calm - 0.1 * s.near; E.fov = lerp(62, 56, s.near);
    // The book, flat, its cover up.
    WAY.getPoint(u, mid); let [turn, up] = at(HEAD, u);
    if (s.inn > 0) { const [x, z] = along(middle(s.inn)); mid.set(x, lerp(0.872, TABLE.y + 0.0185, soft(s.inn * 1.6)), z); turn = Math.PI / 2 + ENV.yaw; up = -0.12 * Math.sin(Math.PI * clamp(s.inn * 1.3)); }
    mid.y += 0.0016 * Math.sin(s.t * 9) * u * (1 - s.inn);                // held out at the end of an arm
    nose.set(-Math.sin(turn) * Math.cos(up), Math.sin(up), -Math.cos(turn) * Math.cos(up)); right.crossVectors(nose, UP).normalize(); top.crossVectors(right, nose);
    const P = p(mid.clone()), F = way(nose.clone()), X = way(right.clone()), Y = way(top.clone()); book.quaternion.setFromRotationMatrix(m.makeBasis(X, F, Y)); book.position.copy(P).addScaledVector(X, -0.0635);
    env.shape(Math.max(0.25 * (1 - s.pinch), s.pinch * (1 - soft((s.off - 0.3) * 2.5))), s.inn);
    // The right hand: fingers under its near corner, the thumb on the cover. Off it, it opens and comes back the way it came.
    const go = soft((s.off - 0.22) / 0.78), hand = P.clone().addScaledVector(F, -0.085 - 0.1 * soft((s.inn - 0.35) / 0.55)).addScaledVector(X, 0.05).addScaledVector(Y, -0.036), z = F.clone().addScaledVector(X, -0.32).normalize(), back = Y.clone().multiplyScalar(-0.75).addScaledVector(X, 0.66);
    hand.addScaledVector(F, -0.13 * soft(s.off / 0.4));                    // straight out of the paper first
    if (go > 0) { const h = p(V(0.72, 0.99 - 0.35 * go * go, lerp(mz, 1.34, go))); hand.lerp(h, go).addScaledVector(UP, 0.05 * Math.sin(Math.PI * go)); }
    openHand(arm, -1, hand, elbow(1), z, back, lerp(0.12, 0.3, go), 0.2); arm.hand.userData.thumb.rotation.set(lerp(1.15, 0.35, go), lerp(-0.1, 0.4, go), 0);
    // The left one holds the sill, and then the lip of the envelope.
    { const h = V(-0.1, SILL.y + 0.021, SILL.z - 0.012), hz = V(0.16, -0.05, -1), hy = V(0, 1, 0), q = soft(s.pinch), [lx, lz] = along(ENV.w / 2 - 0.005); h.y -= 0.42 * (1 - soft(s.held)) + 0.3 * low; h.z += 0.12 * (1 - soft(s.held)) + 0.14 * low;
      if (q) { h.lerp(V(lx - 0.132, TABLE.y + 0.103, lz + 0.072), q); h.y += 0.05 * Math.sin(Math.PI * q); hz.lerp(V(0.85, -0.42, -0.35), q).normalize(); hy.lerp(V(-0.1, 0.9, 0.35), q); }
      openHand(left, 1, p(h), elbow(-1), way(hz.normalize()), way(hy.normalize()), lerp(0.4, 0.5, q), lerp(0.1, 0.75, q)); }
    // What your sleeve catches on the way out.
    s.knock += dt; cup.rotation.z = -0.34 * Math.exp(-s.knock * 3.2) * Math.sin(Math.min(1, s.knock * 9) * Math.PI / 2) * Math.cos(s.knock * 15);
  };
  S.par((function* () { while (s.on) { const dt = yield; if (s.on) pose(dt); } })());
  return {
    *creep() {
      const pressed = S.tapped(0.35); let look = 0, stir = 0, next = Infinity, caught = false, hinted = null; book.visible = true;
      while (s.u < 1) {
        const dt = yield, on = pressed(dt), clear = !look && s.hid < 0.4, h = clear ? S.btn('go', words.creep) : ''; if (h !== hinted) S.hint(hinted = h);
        // He looks round once when you are nearly half way, and after that now and then.
        if (next === Infinity && s.u > 0.46) next = s.t; if (!look && !stir && s.t >= next) { stir = 1e-6; him.mind = 'stir'; }
        if (stir && (stir += dt) > STIR) { stir = 0; look = 1e-6; him.mind = 'look'; }
        if (look) { look += dt; if (!caught && on && s.hid < 0.3 && look > CAUGHT) { caught = true; S.say(words.who, 1.4); } if (look > STARE + (caught ? 0.7 : 0)) { look = 0; caught = false; him.mind = 'pack'; next = s.t + 4.2 + 1.8 * ((s.t * 0.618) % 1); } }
        const hide = look && (!on || caught || s.hid > 0.3); s.hid = clamp(s.hid + (hide ? dt / 0.42 : look ? 0 : -dt / 0.75)); s.down = to(s.down, caught ? 1 : 0, dt, 7);
        // Steady while it is held down, still when it is let go, and it never jumps: a hand has weight.
        s.v = to(s.v, on && clear ? 1 / SECS : 0, dt, 6); s.u = clamp(s.u + s.v * dt); if (caught) s.u = to(s.u, Math.min(s.u, 0.34), dt, 3); if (s.u > 0.994) s.u = 1;
      }
      him.mind = 'pack'; S.hint();
    },
    *slip() {
      const go = function* (secs, each) { for (let t = 0; t < secs;) { t += yield; each(clamp(t / secs)); } };
      S.par(go(1.1, k => { s.near = soft(k); })); yield* go(0.55, k => { s.pinch = k; }); sound.page?.();
      yield* go(0.95, k => { s.inn = soft(k); input.rumble?.(0.05, 0.12, 30); }); sound.tock?.(0.2); yield* S.wait(0.12);
      let hit = false; S.par(go(0.8, k => { s.near = 1 - soft(k); s.pinch = 1 - soft(k * 1.3); })); yield* go(0.9, k => { s.off = k; if (k > 0.62 && !hit) { hit = true; s.knock = 0; sound.tock?.(0.9); sound.clank(); input.rumble?.(0.3, 0.3, 80); } });
      book.visible = false;
    },
    // Down out of sight, hands and all.
    *hide() { for (let t = 0; t < 0.45;) { t += yield; s.hid = clamp(t / 0.45); s.down = soft(t / 0.45); } s.on = false; arm.hide(); left.hide(); },
  };
}
