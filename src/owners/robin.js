// Chapter six of Seven Owners: a robin, spring 2015, Old Chainstay. The bike has been against the apple tree for eight years, and this year it has a tenant.
// There is not a word in it: the hints are only what is on the buttons. Everything in it is Claude's (docs/owners.md).
// The bike comes out of it with a small foot scratched under the cranks. She leaves the nest, and a strip of yellow cloth in it.
import * as THREE from 'three';
import { createGlide, stepGlide } from '../flight.js';
import { BIKES, kit } from './bike.js';
import { mark, blacked } from './marks.js';
import { orchard, flowers, low as under } from './orchard.js';
import { robin, nest, egg, chick, straws, mudball, ribbon, worm } from './robinMesh.js';
import { solid, B, C, dice } from '../second/props.js';
import * as T from './things.js';

const RIDER = { kit: kit({ top: 'wool-jersey', bottoms: 'jeans-rolled', shoes: 'chucks-black' }), look: { skin: 3, hair: 'short', hairColor: 'black', beard: 'none', height: 172 } };
export const rider = { who: RIDER, bike: BIKES.arlo, mark: null };
export const start = D => D.P.tree;

export function steps(D) {
  const { S, P, V, lerp, ease, wrap, height, input, sound, b, clock, scene, world, drag, rand } = D, p = P.tree, PI = Math.PI, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  // The orchard, the bike leaned in it, and what she has made so far. month as host.month has it: counted from March.
  const set = (month, hour, { sky = 'fair', wind = 3, grown = 0, mud = 0, tape = false, last = 'J' } = {}) => {
    D.dress(BIKES.arlo, { who: RIDER, mark: g => blacked(g, last) }); D.host.month(month); clock(hour); D.sky(sky, { wind });
    const O = S.add(orchard({ year: 2015, month })), g = lean(); O.updateMatrixWorld(true);
    const n = S.add(nest()); n.position.copy(home()); n.grow(grown); n.mud(mud); n.tape(tape);
    const r = dice(5), t = O.tree, fl = []; if (month > 1.3 && month < 2.7) for (const q of t.tips) for (let i = 0; i < 26; i++) { const f = V(q.x + (r() - 0.5) * 0.6, q.y + (r() - 0.4) * 0.42, q.z + (r() - 0.5) * 0.6); if (!under(f)) fl.push(f.add(t.position)); }
    if (fl.length) S.add(flowers(fl));
    D.near(false); b.x = p.x; b.z = p.z; return { O, g, n, tree: t };
  };
  const lean = () => { D.show('stand'); b.x = p.x; b.z = p.z; b.heading = p.face; b.vx = b.vz = 0; b.y = height(p.x, p.z); D.pose(false, 0.02); const g = D.bare; g.rotation.order = 'YXZ'; g.position.set(p.x, height(p.x, p.z) - 0.02, p.z); g.rotation.set(Math.atan2(height(p.x - 0.5, p.z) - height(p.x + 0.5, p.z), 1), p.face, -0.1); g.updateMatrixWorld(true); return g; };
  // The nest: on the stem, against the trunk.
  const home = () => D.bare.localToWorld(V(0.035, 0.99, 0.44));
  // The faded card on the top tube.
  const card = g => { const c = T.paper(0.15, 0.1, { px: 300, bg: '#b9a27c', ink: '#5a4a3a' }); c.draw([['FREE', 150, 128, 92, { align: 'center', weight: 700 }]]); c.material.side = THREE.DoubleSide; c.position.set(0.07, 0.7, 0.08); c.rotation.set(0, PI / 2, 0.09); g.add(c); S.later(() => c.removeFromParent()); return c; };
  const chirp = (far = 3) => sound.song('robin', 0.1, far);
  const peep = (k = 1, vol = 0.02) => { for (let i = 0; i < 2; i++) sound.tone({ type: 'triangle', vol, freq: 4300 * k, to: 3700 * k, at: i * 0.09, len: 0.06 }); };
  const flutter = (v = 0.5) => { for (let i = 0; i < 4; i++) sound.tone({ type: 'triangle', freq: 190 + 40 * rand(), to: 90, at: i * 0.055, len: 0.045, vol: 0.05 * v }); };
  const at = (l, f, u) => D.bare.localToWorld(V(l, u, f));       // on the bike: to its left, ahead, up
  const quiet = () => { D.near(false); };
  const surf = (x, z) => { const i = world.waterAt(x, z); return i < 0 ? height(x, z) : Math.max(height(x, z), world.WATERS[i].y); };   // the ground, or the top of the water
  const above = (x, z, u) => V(x, surf(x, z) + u, z);

  // A light to fly to: a gold one, and its petals drifting up. glow(k): how plain it is.
  const DOT = T.dot();
  const light = (q, size = 0.5, color = 0xffdf8a) => {
    const g = S.add(new THREE.Group()), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), bits = Array.from({ length: 7 }, (_, i) => { const s = new THREE.Sprite(m.material); s.userData.a = i * 0.9; g.add(s); return s; }); g.add(m); g.position.copy(q); let t = 0;
    g.step = (dt, k, far) => { t += dt; const s = size * (0.85 + 0.15 * Math.sin(t * 4)) * Math.max(1, far * 0.09); m.scale.setScalar(s * (0.35 + 0.65 * k)); m.material.opacity = 0.3 + 0.7 * k; bits.forEach((o, i) => { const u = (t * 0.45 + i / 7) % 1, a = o.userData.a + t; o.position.set(Math.cos(a) * s * 0.5 * (1 - u), u * s * 1.2 - 0.1, Math.sin(a) * s * 0.5 * (1 - u)); o.scale.setScalar(s * 0.17 * (1 - u) * k); }); };
    return g;
  };
  // Petals, or seed fluff, thrown up where she goes through one.
  const puff = (q, color = 0xfbe3ea, n = 14, v = 1.1) => {
    const m = new THREE.InstancedMesh(new THREE.CircleGeometry(0.02, 5), new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1), L = Array.from({ length: n }, () => ({ p: q.clone(), v: V((rand() - 0.5) * 2 * v, rand() * v, (rand() - 0.5) * 2 * v), a: rand() * 6 })); m.frustumCulled = false; S.add(m);
    S.par((function* () { for (let t = 0; t < 2.6;) { const dt = yield; t += dt; L.forEach((o, i) => { o.v.multiplyScalar(Math.exp(-dt * 1.6)); o.v.y -= 0.35 * dt; o.p.addScaledVector(o.v, dt); o.a += dt * 5; m.setMatrixAt(i, M.compose(o.p, Q.setFromEuler(e.set(o.a, o.a * 0.7, 0)), one)); }); m.instanceMatrix.needsUpdate = true; } S.drop(m); })());
  };

  // ---- Flying: the hang glider's own flying (stepGlide in flight.js), a bird's size of it: the stick banks her, forward dives, back swoops up on the speed she has. ----
  // Being a bird she holds her height with her wings, goes on climbing if you hold it back, and a press is a burst of them. She is always going somewhere: left alone, she makes for the light.
  const WING = v => ({ slow: v * 0.62, trim: v, fast: v * 1.4, dive: v * 2, sink: 0.5, best: v, k: 0.03, bank: 0.85, roll: 6, clear: 0, steep: 0.85, zoom: 0.95, pull: 3 }), CLIMB = 1.7, BURST = 2.6, STILL = [0, 0], DEEP = () => -1e9;
  // stops: where to, each { p: () => place, r, hit(R) } or a place; keep: [least x, most x, least z, most z], and she bends back from its edge.
  const finger = { x: 0, y: 0 };
  const stick = dt => {
    if (input.using !== 'touch') return input.stick;
    if (drag.on) { finger.x = clamp(finger.x + drag.x / 90, -1, 1); finger.y = clamp(finger.y - drag.y / 90, -1, 1); } else { finger.x *= Math.exp(-dt * 4); finger.y *= Math.exp(-dt * 4); }
    drag.x = drag.y = 0; return finger;
  };
  const STICK = () => input.using === 'keys' ? '<b>W A S D</b>' : S.btn('stick', '');
  const thick = (x, z, up) => world.blocked(x, z, up, undefined, 0.22);
  const camP = V(0, 0, 0), camA = V(0, 0, 0), tmp = V(0, 0, 0);
  const fly = function* (R, { from, yaw = 0, pitch = 0.2, stops, keep = [-722, -489, -90, 10], top = 14, low = 0.35, v0 = 6, back = 0.82, soft = true, during = null, beak = null }) {
    const F = { p: from.clone(), yaw, pitch, roll: 0, v: v0, beat: 1, last: 0, t: 0, dist: 99 }, wing = Object.assign(createGlide(from.x, from.z, from.y, yaw, WING(v0)), { path: pitch, air: 0 }), L = stops.map(q => q.isVector3 ? { p: () => q } : q); let n = 0, burst = 0.6, over = 0;
    const lamps = L.map(q => q.dark ? null : light(q.p(), q.size ?? 0.5)); for (const l of lamps) if (l) l.visible = false;
    D.bird = F; camP.copy(F.p).add(V(-Math.sin(yaw) * back, 0.35, -Math.cos(yaw) * back)); camA.copy(F.p); D.near(true); input.done;
    while (n < L.length) {
      const dt = yield, s = stick(dt), to = L[n].p(), d = tmp.copy(to).sub(F.p), flat = Math.hypot(d.x, d.z), dist = d.length(); F.t += dt; F.last += dt; F.dist = dist; F.to = to; F.n = n;
      if (input.press) { burst = Math.min(1.2, burst + 0.75); flutter(0.6); } if (input.held) burst = Math.max(burst, 0.5); burst = Math.max(0, burst - dt * 0.9);
      // Her own mind: nothing on the stick, or a long time looking, and she turns to it herself.
      const idle = Math.hypot(s.x, s.y) < 0.12, help = clamp((F.last - (idle ? 1.2 : 7)) / 5) * (idle ? 1 : 0.75), hy = wrap(Math.atan2(d.x, d.z) - F.yaw);
      let turn = help * clamp(hy * 2.8, -3, 3);   // what she adds to it herself
      // A trunk ahead: round it, on the side there is more room.
      const g1 = height(F.p.x, F.p.z); if (F.p.y - g1 < 5) for (const m of [1.2, 2.6]) { const q = a => thick(F.p.x + Math.sin(F.yaw + a) * m, F.p.z + Math.cos(F.yaw + a) * m, F.p.y - g1); if (q(0)) { const side = q(0.4) ? -1 : q(-0.4) ? 1 : F.dodge ?? (hy > 0 ? 1 : -1); F.dodge = side; turn += side * (m < 2 ? 4.5 : 2.4); break; } if (m > 2) F.dodge = undefined; }
      // The edge of where this is: she comes round.
      const ex = F.p.x < keep[0] ? 1 : F.p.x > keep[1] ? -1 : 0, ez = F.p.z < keep[2] ? 1 : F.p.z > keep[3] ? -1 : 0; if (ex || ez) turn = clamp(wrap(Math.atan2(to.x - F.p.x, to.z - F.p.z) - F.yaw) * 3, -3.2, 3.2);
      if (dist < 9 && flat > 0.4) turn += clamp(hy, -0.9, 0.9) * (9 - dist) * 0.32;      // close to it, a little of the last of the turn is hers
      const near = dist < 9 ? 0.75 - dist * 0.06 : 0, own = Math.max(help, near), toward = clamp(Math.atan2(d.y, flat), -0.9, 0.9), g0 = surf(F.p.x, F.p.z), ahead = surf(F.p.x + Math.sin(F.yaw) * 2, F.p.z + Math.cos(F.yaw) * 2), floor = Math.max(g0, ahead) + (L[n].low ?? low);
      stepGlide(wing, dt, { roll: s.x, pitch: s.y }, STILL, DEEP, Infinity, () => wing.wing.sink + (1 - own) * (burst * BURST + Math.max(0, -s.y) * CLIMB));
      // Her own part of it: a turn, the slope to the light, and an easy speed.
      wing.heading += turn * dt; wing.path = lerp(wing.path, toward, own * (1 - Math.exp(-dt * 6)));
      const easy = ((L[n].slow && dist < 5 ? 3.2 : v0) + burst * 2) * (dist < 8 ? 1 - 0.55 * clamp(Math.abs(hy) - 0.4) : 1); wing.v = lerp(wing.v, easy, Math.max(own, dist < 8 ? 0.8 : 0, burst * 0.3) * (1 - Math.exp(-dt * 2.2)));
      if (wing.y < floor) { wing.y = lerp(wing.y, floor, 1 - Math.exp(-dt * 12)); wing.path = Math.max(wing.path, 0); } if (wing.y > g0 + top) { wing.y = lerp(wing.y, g0 + top, 1 - Math.exp(-dt * 3)); wing.path = Math.min(wing.path, 0); }
      F.p.set(wing.x, wing.y, wing.z); F.yaw = wing.heading; F.v = wing.v; F.pitch = lerp(F.pitch, clamp(Math.atan2(wing.vy, wing.v), -0.9, 0.95), 1 - Math.exp(-dt * 9)); F.roll = lerp(F.roll, clamp(wing.bank - turn * 0.42, -0.95, 0.95), 1 - Math.exp(-dt * 6));
      F.beat = lerp(F.beat, F.pitch < -0.12 && burst < 0.1 ? 0 : burst > 0.05 ? 1 : 0.62 + 0.38 * Math.sin(F.t * 1.9), 1 - Math.exp(-dt * 7));
      R.root.position.copy(F.p); R.root.rotation.set(0, F.yaw, 0); R.body.rotation.z = F.roll; R.pose({ fly: 1, beat: F.beat, pitch: F.pitch, turn: clamp(hy, -0.6, 0.6) * 0.6, open: beak ? 0.25 : 0, spread: 0.3 + 0.5 * Math.abs(F.roll) }, dt); R.body.rotation.z = F.roll;
      // The eye behind her, slow to follow, never in the ground.
      const cy = F.yaw + F.roll * 0.12, want2 = tmp.set(F.p.x - Math.sin(cy) * back * (1 + F.v * 0.035), F.p.y + 0.24 - F.pitch * 0.4, F.p.z - Math.cos(cy) * back * (1 + F.v * 0.035)); want2.y = Math.max(want2.y, surf(want2.x, want2.z) + 0.22);
      const q1 = camP.distanceTo(want2) > 4 ? 1 : 1 - Math.exp(-dt * 8); camP.lerp(want2, q1); camA.lerp(tmp.set(F.p.x + Math.sin(F.yaw) * 1.1, F.p.y + 0.02 + F.pitch * 0.6, F.p.z + Math.cos(F.yaw) * 1.1), 1 - Math.exp(-dt * 11)); S.look(camP, camA, 56 + F.v * 0.8);
      b.x = F.p.x; b.z = F.p.z; over += dt;
      lamps.forEach((l, i) => { if (!l) return; l.visible = i >= n && i < n + 3; if (l.visible) { l.position.copy(L[i].p()); l.step(dt, i === n ? 1 : 0.35, camP.distanceTo(l.position)); } });
      during?.(dt, F, n);
      // Where the hint is needed, it is there: only what is on the buttons.
      S.hint(F.last > 9 && !idle ? '' : F.t < 7 && soft ? `${STICK()}${S.btn('go', '')}` : '');
      if (dist < (L[n].r ?? 1.5) + F.v * dt || F.last > 40) { lamps[n]?.removeFromParent(); L[n].hit?.(F); if (!L[n].hush) { sound.tone({ type: 'sine', freq: 660 * 1.122 ** [0, 2, 4, 7, 9, 12, 14, 16][n % 8], len: 0.5, vol: 0.035 }); puff(L[n].p(), L[n].puff); } n++; F.last = 0; }
    }
    S.hint(); D.bird = null; return F;
  };
  // From wherever she is in the air to a perch, over an arc. face: which way she ends up.
  const land = function* (R, to, face, secs = 0.8, F = null) {
    const a = R.root.position.clone(), y0 = R.root.rotation.y, v = F ? V(Math.sin(F.yaw), 0, Math.cos(F.yaw)).multiplyScalar(F.v * secs * 0.3) : V(0, 0.2, 0), r0 = R.body.rotation.z;
    for (let t = 0; t < secs;) { const dt = yield; t += dt; const k = ease(t / secs), q = Math.min(1, t / secs); R.root.position.copy(a).addScaledVector(v, Math.sin(q * PI) * 0.6).lerp(to, k); R.root.position.y += 0.18 * Math.sin(k * PI); R.root.rotation.y = y0 + wrap(face - y0) * k; R.pose({ fly: q < 0.92 ? 1 : 0, beat: 1, pitch: 0.7 * Math.sin(k * PI), spread: 1 }, dt); R.body.rotation.z = r0 * (1 - k); }
    flutter(0.4); R.root.position.copy(to); R.root.rotation.y = face; R.body.rotation.z = 0; R.pose();
  };
  // Sat there, alive: small quick turns of the head. at can be changed; until R.free.
  const sit = (R, o = {}) => { R.sit = { turn: 0, nod: 0, crouch: 0, open: 0, spread: 0, tilt: 0, ...o }; R.free = false; S.par((function* () { let next = 0.5, want = 0, t = 0, turn = 0; while (!R.free) { const dt = yield; t += dt; if (t > next) { next = t + 0.35 + 1.4 * rand(); want = (rand() - 0.5) * 1.5; } turn = lerp(turn, want, 1 - Math.exp(-dt * 26)); R.pose({ ...R.sit, turn: R.sit.still ? R.sit.turn : R.sit.turn + turn }, dt); } })()); return R.sit; };
  const bird = (o) => { const R = robin(o); S.add(R.root); return R; };
  const carry = (R, o) => { o.position.set(0, 0, -0.004); R.beak.add(o); return o; };

  // Home with it, and it goes in: the stick turns her round and round, which is how a nest gets its shape. grow(k): what comes of it.
  const weave = function* (N, load, grow, { turns = 2.2, face = 0.6 } = {}) {
    const R = bird(), h = home(), rim = h.clone().add(V(0, 0.028, 0)); R.root.position.copy(rim).add(V(-0.5, 0.5, -0.9)); if (load) carry(R, load); S.dark = 1; S.par(S.fade(0, 0.5));
    const eye = h.clone().add(V(-0.36, 0.3, -0.52)); D.near(true); S.look(eye, h, 40); yield* land(R, rim, face, 0.9); yield* S.wait(0.35);
    if (load) { for (let t = 0; t < 0.4;) { t += yield; R.pose({ nod: 0.9 * Math.sin(Math.min(1, t / 0.4) * PI), crouch: 0.4 }, 0.016); } load.removeFromParent(); }
    let a = 0, was = null, k = 0, idle = 0, jig = 0; S.hint(`${STICK()}${ROUND}`);
    while (k < 1) {
      const dt = yield, s = stick(dt), big = Math.hypot(s.x, s.y); let go = 0;
      if (big > 0.35) { const q = Math.atan2(s.x, s.y); if (was !== null) go = Math.abs(wrap(q - was)); was = q; go = Math.min(go, dt * 9) + (go < dt * 0.5 ? dt * 1.1 : 0); idle = 0; } else { was = null; idle += dt; if (idle > 5) go = dt * 2; }
      if (input.held) go = Math.max(go, dt * 3);
      a += go; k = Math.min(1, a / (turns * PI * 2)); grow(k); jig += go; S.fill(k);
      R.root.rotation.y = face - a; R.root.position.copy(rim).add(V(0, -0.012 * k - 0.004 * Math.abs(Math.sin(jig * 5)), 0)); R.pose({ crouch: 0.85, nod: 0.25 * Math.sin(jig * 5), spread: 0.3, step: jig * 1.4 }, dt); S.look(tmp.copy(eye).lerp(h, 0.12 * k), h, 40); if (go > dt && rand() < dt * 6) sound.forage?.('leaf');
    }
    S.hint(); sit(R, { crouch: 0.8 }); chirp(2); puff(h.clone().add(V(0, 0.06, 0)), 0xfbe3ea, 9, 0.5); yield* S.wait(1.7); yield* S.fade(1, 0.6); R.free = true;
  };
  const ROUND = '<svg viewBox="0 0 24 24" width="1.5em" height="1.5em" style="vertical-align:-.4em"><path d="M12 4a8 8 0 1 0 8 8" fill="none" stroke="#f7f1e3" stroke-width="2.6"/><path d="M20 5v7h-7z" fill="#f7f1e3"/></svg>';

  // ---- April, just after sunup. The bike has been there since somebody left it. ----
  function* tree() {
    const { O, g, tree: t } = set(1.95, 6.7, { sky: 'high' }), c = card(g); S.dark = 1; S.wide(true); S.par(S.fade(0, 2)); S.title('April 2015');
    const q = D.off(p, 0, 0, 0.6), a = V(0, 0, 0); chirp(14);
    yield* S.shot([D.off(p, -3.4, 9.5, 1.0), q.clone().add(V(0.8, 1.1, 0)), 40], [D.off(p, -0.8, 4.6, 0.9), q.clone().add(V(0.5, 0.35, 0)), 40], 6); S.title('');
    D.near(true); const cp = c.getWorldPosition(V(0, 0, 0)); yield* S.shot([D.off(p, 1.75, 1.0, 0.62), at(0, 0.72, 0.45), 40], [D.off(p, 0.55, 0.95, 0.72), at(0, 0.5, 0.6), 40], 4.5);
    yield* S.shot([V(cp.x - 0.12, cp.y + 0.05, cp.z - 0.62), cp, 40], [V(cp.x - 0.05, cp.y + 0.03, cp.z - 0.5), cp, 40], 2.6);
    // And somebody comes to look at it.
    const R = bird(), seat = at(0, -0.24, 0.95); R.root.position.copy(D.off(p, -4, 3, 3)); S.look(D.off(p, -1.15, 0.72, 1.16), at(0, 0.05, 0.98), 42); S.par((function* () { yield* S.wait(0.5); chirp(4); })()); yield* land(R, seat, 0.4, 1.3); const s = sit(R); yield* S.wait(1.6);
    // Along the bike in hops, looking it over: the saddle, the tube, the stem.
    for (const [l, f, u, w] of [[0, -0.1, 0.955, 0.5], [0, 0.08, 0.795, 0.7], [0, 0.26, 0.8, 0.8], [0, 0.43, 0.985, 1.7]]) { const to = at(l, f, u), from = R.root.position.clone(); for (let k = 0; k < 0.24;) { k += yield; const m = Math.min(1, k / 0.24); R.root.position.lerpVectors(from, to, m); R.root.position.y += 0.07 * Math.sin(m * PI); R.root.rotation.y = lerp(R.root.rotation.y, p.face, 0.2); } sound.tone({ type: 'triangle', freq: 1500 + 300 * rand(), to: 1100, len: 0.025, vol: 0.012 }); s.nod = 0.3; S.par(S.shot([camera.position.clone(), camA.copy(at(0, f, u)), 42], [D.off(p, -1.15 + f, 0.78, 1.18), at(0, f + 0.12, u), 42], w)); yield* S.wait(w); }
    s.nod = 0; chirp(1.5); s.open = 0.7; yield* S.wait(0.7); s.open = 0; yield* S.wait(1);
    // Up, and once round the tree. Nothing yet but flying.
    S.wide(false); S.hint(S.btn('go', '')); while (!input.press) yield; S.hint(); R.free = true; flutter(1);
    const T0 = O.tree.position, ring = [[3, -3, 2], [12, -9, 2.4], [26, -13, 4.4], [38, -6, 5.5], [30, 3, 4.4], [16, 3, 3.6], [5, 4, 3.4], [-6, 1.5, 3.4], [-6.5, -5, 2.8]].map(([x, z, u]) => D.ground(T0.x + x, T0.z + z, u)); quiet();
    yield* fly(R, { from: R.root.position.clone(), yaw: p.face + 0.7, pitch: 0.4, stops: [...ring, { p: () => home().add(V(0, 0.16, 0)), r: 0.55, slow: true }], v0: 5.6 });
    S.par(S.fade(1, 0.9)); yield* land(R, home().add(V(0, 0.03, 0)), p.face, 0.8); yield* S.wait(0.4);
  }

  // ---- The meadow: last year's grass, three beakfuls on one long low pass. ----
  function* grass() {
    set(1.95, 7.6); const places = [[-614, -17], [-596, -11], [-578, -15], [-562, -21], [-570, -31]], R = bird(), tufts = places.map(([x, z], i) => { const g = S.add(tuft(i)); g.position.copy(D.ground(x, z)); return g; }); let held = null, n = 0;
    S.dark = 1; S.par(S.fade(0, 0.7));
    yield* fly(R, { from: D.ground(-627, -21, 1.4), yaw: 1.5, stops: places.map(([x, z], i) => ({ p: () => D.ground(x, z, 0.42), low: 0.24, r: 1, puff: 0xe0c98a, hit: () => { n++; held?.removeFromParent(); held = carry(R, straws(3 + n * 3)); tufts[i].bend = 1; } })), top: 7, v0: 6.2, soft: false, beak: true, during: dt => tufts.forEach((g, i) => { g.bend = lerp(g.bend ?? 0, 0, 1 - Math.exp(-dt * 1.5)); g.rotation.x = 0.05 * Math.sin(S.time * 2 + i) + 0.7 * g.bend; }) });
    yield* S.wait(0.25); yield* S.fade(1, 0.5); S.drop(R.root);
    const N = S.add(nest()); N.position.copy(home()); yield* weave(N, straws(16), k => N.grow(0.62 * k));
  }
  const tuft = i => { const r = dice(i + 3); return solid(Array.from({ length: 46 }, () => { const a = r() * 6.3, R = 0.3 * r(), h = 0.4 + 0.42 * r(); return [C(0.0012, 0.0035, h, 4), [0xd9c48a, 0xc9b070, 0xb89a5c, 0xe2d09c][Math.floor(r() * 4)], Math.cos(a) * R, h / 2, Math.sin(a) * R, (r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5]; })); };

  // ---- The trail: somebody goes by with a yellow end of tape loose from the bars. It would look good on her. ----
  function* tape() {
    set(1.95, 9.2, { grown: 0.62, wind: 5 }); const way = []; for (let x = -709; x <= -519; x += 10) { const n = world.nearestPath(x, -37, q => (q.half ?? 1) >= 0.8)[1]; let z = -37, best = 99; if (n) for (let i = 0; i < n.pts.length; i += 2) { const d = Math.abs(n.pts[i] - x) + (Math.abs(n.pts[i + 1] + 37) > 20 ? 50 : 0); if (d < best) { best = d; z = n.pts[i + 1]; } } way.push([x, z]); }
    const who = D.cyclist(RIDER, { ...BIKES.jo, paint: 'cream', seatbag: 'none' }), strip = ribbon(0.34), R = bird(); who.g.add(strip); strip.position.set(0.21, 0.93, 0.42); who.go(way, { v: 3.9, at: 26 }); who.v = 3.6; let mine = null, t = 0; const end = V(0, 0, 0);
    const tip = () => { who.g.updateMatrixWorld(true); return who.g.localToWorld(end.set(0.23, 1.0, 0.16)); };
    S.dark = 1; S.par(S.fade(0, 0.7)); S.par((function* () { while (true) { t += yield; strip.wave(t); mine?.wave(t, 1.3); } })());
    yield* fly(R, { from: D.ground(-662, -22, 3.5), yaw: 1.9, pitch: -0.1, v0: 5.4, top: 7, keep: [-722, -504, -70, -5], beak: true, soft: false, stops: [{ p: tip, r: 0.42, size: 0.32, puff: 0xf2c230, hit: () => { strip.visible = false; mine = carry(R, ribbon(0.24)); sound.tone({ type: 'sawtooth', freq: 300, to: 900, len: 0.09, vol: 0.03 }); who.top = 0.6; } }, { p: () => R.root.position.clone().add(V(0, 4, 0)), dark: true, hush: true, r: 99 }] });
    // He stops, and looks at his bars, and at the sky.
    const g = who.g.position; who.hold = true; S.look(V(g.x + 3.4, g.y + 1.3, g.z - 2.6), V(g.x + 0.2, g.y + 1.15, g.z), 42); quiet(); S.par((function* () { const a = R.root.position.clone(); for (let k = 0; k < 2.6;) { const dt = yield; k += dt; R.root.position.set(a.x - k * 2.2, a.y + 0.6 + k * 1.1, a.z + k * 3.4); R.root.rotation.y = -0.55; R.pose({ fly: 1, beat: 1, pitch: 0.4, open: 0.25 }, dt); } })()); yield* S.wait(2.6);
    yield* S.fade(1, 0.5); S.drop(R.root); const N = S.add(nest()); N.position.copy(home()); N.grow(0.62); yield* weave(N, ribbon(0.2), k => { N.grow(0.62 + 0.3 * k); if (k > 0.25) N.tape(true); }, { turns: 1.6, face: 1.4 });
  }

  // ---- The river: low over the water the whole way, for a beakful of the far bank. ----
  function* mud() {
    set(1.98, 11, { grown: 0.92, tape: true, sky: 'fair' }); const R = bird(), line = [[-714, -80, 1.2], [-704, -93, 0.28], [-693, -94, 0.24], [-681, -94, 0.24], [-669, -94, 0.24], [-657, -93.5, 0.26]], bank = D.ground(-649.5, -89, 0.1); let wet = 0, spray = 0;
    S.dark = 1; S.par(S.fade(0, 0.7));
    yield* fly(R, { from: D.ground(-716, -60, 4), yaw: 2.6, pitch: -0.2, v0: 7.4, keep: [-732, -628, -99, -40], top: 6, low: 0.16, soft: false, stops: [...line.map(([x, z, u]) => ({ p: () => above(x, z, u), r: 1.3, low: 0.14, puff: 0xdff1f5 })), { p: () => bank, r: 0.6, slow: true, low: 0.08, puff: 0x6a5238 }], during: (dt, F) => { const onW = world.surfaceAt(F.p.x, F.p.z) === 'water' && F.p.y - surf(F.p.x, F.p.z) < 0.42; if (onW && (spray -= dt) < 0) { spray = 0.1; ripple(F.p); wet++; if (wet % 5 === 0) sound.tone({ type: 'sine', freq: 900 + 500 * rand(), to: 400, len: 0.05, vol: 0.02 }); } } });
    yield* land(R, bank, 1.2, 0.5); S.par(S.shot([camP.clone(), bank.clone().add(V(0, 0.05, 0)), 44], [bank.clone().add(V(-0.5, 0.28, 0.6)), bank.clone().add(V(0, 0.06, 0)), 44], 1.6));
    for (let i = 0; i < 3; i++) { for (let t = 0; t < 0.42;) { const dt = yield; t += dt; R.pose({ nod: 1.25 * Math.sin(Math.min(1, t / 0.42) * PI), crouch: 0.5 }, dt); } sound.forage?.('mushroom'); } carry(R, mudball()); R.pose(); yield* S.wait(0.7);
    yield* S.fade(1, 0.5); S.drop(R.root); const N = S.add(nest()); N.position.copy(home()); N.grow(0.92); N.tape(true); yield* weave(N, mudball(), k => { N.grow(0.92 + 0.08 * k); N.mud(k); }, { turns: 2.4, face: 0.2 });
  }
  const ripple = q => { const m = S.add(new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 20).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }))); m.position.set(q.x, surf(q.x, q.z) + 0.02, q.z); S.par((function* () { for (let t = 0; t < 1.1;) { t += yield; m.scale.setScalar(0.05 + t * 0.55); m.material.opacity = 0.5 * (1 - t / 1.1); } S.drop(m); m.geometry.dispose(); })()); };

  const EGGS = [[0, 0.02], [-0.0175, -0.011], [0.0175, -0.011]];
  // ---- A night in May: three eggs, and all the weather there is. Each gust, hold tight; between them, whichever egg has rolled is put back. ----
  function* storm() {
    const { n: N, O } = set(2.35, 21.2, { sky: 'thunder', wind: 26, grown: 1, mud: 1, tape: true }), h = home(), R = bird(), eggs = EGGS.map(([x, z], i) => { const e = S.add(egg()); e.position.copy(h).add(V(x, -0.006, z)); e.rotation.set(1.2, i * 2.1, 0); return e; });
    // The dark is a real one: a little light of her own to see by.
    const glow = S.add(new THREE.PointLight(0xffe2b8, 0.55, 2.4, 1.6)); glow.position.copy(h).add(V(-0.35, 0.45, -0.5));
    const eye = h.clone().add(V(-0.42, 0.24, -0.6)), look = h.clone().add(V(0, 0.035, 0)); R.root.position.copy(h).add(V(0, 0.004, 0)); R.root.rotation.y = -2.1; let gust = 0, tight = 0, up = 0, dir = 1, shake = 0, roll = null, k = 0, warm = 0;
    S.dark = 1; S.wide(true); D.near(true); S.look(eye, look, 40); S.par(S.fade(0, 1.2)); S.par((function* () { for (;;) { yield* S.wait(5 + 4 * rand()); sound.thunder?.(0.6 + rand(), 0.5); } })());
    const body = (function* () { let t = 0; for (;;) { const dt = yield; t += dt; tight = lerp(tight, input.held ? 1 : 0, 1 - Math.exp(-dt * 9)); shake = lerp(shake, gust, 1 - Math.exp(-dt * 3)); up = lerp(up, clamp(shake * 1.1 - tight * 1.2 + (roll ? 0.55 : 0)), 1 - Math.exp(-dt * 6));
      const w = Math.sin(t * 17) * 0.004 * shake, sway = Math.sin(t * 2.3) * 0.012 * shake; O.tree.rotation.z = sway * 0.35; R.root.position.set(h.x + w * 2 + dir * 0.014 * up * shake, h.y + 0.004 + 0.03 * up, h.z + w); R.body.rotation.z = 0; R.pose({ crouch: 1 - 0.55 * up, spread: 0.8 * shake * up, nod: 0.25 * tight, turn: roll ? clamp(-roll.side * 0.9) : 0.2 * Math.sin(t * 0.7), tilt: 0.1 * Math.sin(t * 1.3) }, dt); R.body.rotation.z = dir * 0.28 * shake * (1 - 0.7 * tight);
      S.look(eye.clone().add(V(w * 1.5, w, sway * 0.4)), look, 40); } })(); S.par(body);
    yield* S.wait(2.6);
    for (let i = 0; i < 4; i++) {
      dir = i % 2 ? -1 : 1; sound.tone({ type: 'sawtooth', freq: 90, to: 150, len: 1.4, vol: 0.02 }); S.hint(S.btn('go', '')); let held = 0, t = 0; const long = 2.2 + i * 0.35;
      for (; t < 0.7 || held < long && t < 14;) { const dt = yield; t += dt; gust = Math.min(1, t / 0.6); if (input.held) held += dt; S.fill(held / long); if (t > 1.2 && rand() < dt * 2.5) for (const e of eggs) e.rotation.y += 0.06 * (rand() - 0.5) * up; }
      gust = 0; S.hint(); yield* S.wait(0.7);
      if (i === 1 || i === 3) {                                    // one is up on the rim: the stick puts it back
        const j = i === 1 ? 2 : 1, side = j === 2 ? 1 : -1, e = eggs[j], rest = e.position.clone(), rim = h.clone().add(V(side * 0.05, 0.03, 0)); roll = { side }; for (let t = 0; t < 0.6;) { t += yield; const q = ease(t / 0.6); e.position.lerpVectors(rest, rim, q); e.rotation.z = -side * q * 2.2; } sound.tone({ type: 'triangle', freq: 1400, to: 900, len: 0.05, vol: 0.02 });
        S.hint(`${STICK()}${side > 0 ? '→' : '←'}`); let q = 0, t = 0; while (q < 1) { const dt = yield; t += dt; const s = stick(dt); const push = Math.abs(s.x) > 0.3 && Math.sign(s.x) === side ? 1 : t > 8 ? 0.6 : 0; q = clamp(q + dt * (push ? 0.95 * push : -0.25)); if (q < 0) q = 0; e.position.lerpVectors(rim, rest, ease(q)); e.position.y += 0.003 * Math.sin(t * 6); e.rotation.z = -side * 2.2 * (1 - q); S.fill(q); }
        S.hint(); roll = null; sound.tone({ type: 'triangle', freq: 700, to: 500, len: 0.06, vol: 0.02 }); yield* S.wait(0.6);
      }
    }
    // It goes over, and the morning is very clean.
    yield* S.fade(1, 1.4); S.drop(glow); D.sky('fair', { wind: 2 }); clock(6.9); yield* S.wait(0.3); gust = 0; chirp(6); S.par(S.fade(0, 1.6)); yield* S.wait(2.2);
    roll = { side: 0 }; yield* S.wait(0.8); const e = eggs[0]; for (let i = 0; i < 3; i++) { for (let t = 0; t < 0.22;) { t += yield; e.rotation.z = 0.2 * Math.sin(t / 0.22 * PI * 2); } sound.tone({ type: 'triangle', freq: 2300, to: 1500, len: 0.02, vol: 0.02 }); yield* S.wait(0.55); }
    const cr = S.add(solid([[B(0.0012, 0.0004, 0.011), 0x24525a, 0, 0.0106, 0, 0, 0.4], [B(0.0012, 0.0004, 0.009), 0x24525a, 0.004, 0.0101, 0.004, 0, -0.7]])); cr.position.copy(e.position); peep(1.15); yield* S.wait(1.9); yield* S.fade(1, 1);
  }

  // ---- Three mouths. A worm at a time: listen for it, get hold, and pull. ----
  function* worms() {
    const { n: N } = set(2.75, 8.4, { sky: 'fair', grown: 1, mud: 1, tape: true }), h = home(), kids = EGGS.map(([x, z], i) => { const c = S.add(chick(i)); c.position.copy(h).add(V(x * 1.35, -0.012, z * 1.35)); c.rotation.y = 3.6 + (i - 1) * 0.5; c.want = 0.4; c.up = 0; c.fed = 0; return c; });
    const alive = S.par((function* () { let t = 0; for (;;) { const dt = yield; t += dt; kids.forEach((c, i) => { c.up = lerp(c.up, c.want, 1 - Math.exp(-dt * 7)); c.pose({ up: c.up * (0.88 + 0.12 * Math.sin(t * 9 + i * 2)), open: c.up > 0.45 ? 0.85 + 0.15 * Math.sin(t * 13 + i) : 0.05, turn: 0.25 * Math.sin(t * 3 + i * 2), age: 0.25 + 0.25 * c.fed }); }); } })());
    const field = [[-633, -9.6], [-627.5, -10.4], [-635, -12.4]];
    for (let r = 0; r < 3; r++) {
      const R = bird(), [x, z] = field[r], W = worm(), hole = D.ground(x, z, 0.004), eye = V(0, 0, 0), look = V(0, 0, 0), dirt = S.add(solid([[new THREE.TorusGeometry(0.012, 0.006, 5, 9).rotateX(PI / 2), 0x4a3826, 0, 0.002, 0], ...Array.from({ length: 12 }, (_, i) => [B(0.007, 0.005, 0.006), 0x54402c, 0.03 * Math.cos(i * 2.2) * (0.6 + i / 16), 0.002, 0.03 * Math.sin(i * 2.2) * (0.6 + i / 16), i, i, 0])]));
      dirt.position.copy(hole); W.visible = false; S.add(W); let px = x + 1.5 - r * 0.4, pz = z - 1.3 - r * 0.25, yaw = -0.8, step = 0, v = 0, t = 0, near1 = false; const spot = light(hole.clone().add(V(0, 0.03, 0)), 0.16); b.x = x; b.z = z; D.near(true);
      eye.set(px + 0.35, height(px, pz) + 0.36, pz - 0.75); look.set(px, height(px, pz) + 0.08, pz); S.dark = 1; S.par(S.fade(0, 0.5)); const blades = S.add(lawn(x, z, r)); void blades;
      // She runs, and stops, and listens.
      for (let still = 0; !near1;) {
        const dt = yield, s = stick(dt), big = Math.min(1, Math.hypot(s.x, s.y)); t += dt; const d = Math.hypot(x - px, z - pz), face = Math.atan2(look.x - eye.x, look.z - eye.z), lost = t > 12;
        const to = big > 0.2 ? face - Math.atan2(s.x, s.y) : Math.atan2(x - px, z - pz), go = big > 0.2 ? big : lost ? 0.7 : 0; yaw += wrap(to - yaw) * (go ? 1 - Math.exp(-dt * 12) : 0); v = lerp(v, go * 0.85, 1 - Math.exp(-dt * 14)); px += Math.sin(yaw) * v * dt; pz += Math.cos(yaw) * v * dt; px = clamp(px, x - 2.4, x + 2.4); pz = clamp(pz, z - 2.4, z + 2.4); step += v * dt * 13; still = v < 0.1 ? still + dt : 0;
        R.root.position.set(px, height(px, pz), pz); R.root.rotation.y = yaw; R.pose({ step, pitch: 0.12 * (1 - v), tilt: still > 0.25 ? 0.35 * Math.sin(S.time * 1.5) : 0, turn: still > 0.25 ? clamp(wrap(Math.atan2(x - px, z - pz) - yaw), -1, 1) * 0.6 : 0 }, dt);
        spot.step(dt, still > 0.2 || t < 1.5 || t > 6 ? 1 : 0.25, 1); if (still > 0.3 && Math.sin(S.time * 8) > 0.9) sound.tone({ type: 'sine', freq: 240, to: 180, len: 0.03, vol: 0.02 * clamp(1 - d / 3) });
        S.hint(STICK()); near1 = d < 0.13; tmp.set(px + 0.3, height(px, pz) + 0.34, pz - 0.72); eye.lerp(tmp, 1 - Math.exp(-dt * 4)); look.lerp(tmp.set(px, height(px, pz) + 0.07, pz), 1 - Math.exp(-dt * 7)); S.look(eye, look, 44);
      }
      // Got hold of an end. Pull; it pulls back.
      S.drop(spot); W.visible = true; const wy = Math.atan2(x - px, z - pz), base = V(x - Math.sin(wy) * 0.075, 0, z - Math.cos(wy) * 0.075); base.y = height(base.x, base.z); R.root.rotation.y = wy; sound.forage?.('berry'); let k = 0, idle = 0; S.hint(S.btn('go', '')); const bk = V(0, 0, 0);
      while (k < 1) { const dt = yield; if (input.press) { k += 0.17; idle = 0; sound.tone({ type: 'triangle', freq: 260 + 420 * k, to: 340 + 520 * k, len: 0.1, vol: 0.03 }); } else { k = Math.max(0, k - dt * 0.14); idle += dt; if (input.held) k += dt * 0.42; else if (idle > 6) k += dt * 0.5; } R.root.position.copy(base).add(V(-Math.sin(wy) * 0.03 * k, 0, -Math.cos(wy) * 0.03 * k)); R.pose({ pitch: 0.75 * k - 0.35, nod: 0.8 - 0.75 * k, crouch: 0.3, spread: 0.5 * k, open: 0.12 }, dt); R.root.updateMatrixWorld(true); W.line(hole, R.beak.getWorldPosition(bk), -0.004, S.time * (1 + 2 * k)); S.fill(k); S.look(eye.lerp(tmp.copy(hole).add(V(0.3 * Math.cos(wy) + 0.05, 0.17, -0.42)), 1 - Math.exp(-dt * 3)), look.lerp(tmp.copy(hole).add(V(0, 0.07, 0)), 1 - Math.exp(-dt * 4)), 42); }
      S.hint(); sound.tone({ type: 'sine', freq: 420, to: 1150, len: 0.11, vol: 0.06 }); puff(hole, 0x54402c, 8, 0.5); for (let t = 0; t < 0.75;) { const dt = yield; t += dt; const q = Math.min(1, t / 0.2); R.root.position.copy(base).add(V(-Math.sin(wy) * (0.03 + 0.1 * q), 0.05 * Math.sin(q * PI), -Math.cos(wy) * (0.03 + 0.1 * q))); R.pose({ pitch: 0.4 * (1 - q), fly: q < 0.9 ? 1 : 0, beat: q < 0.9 ? 1 : 0, open: 0.12 }, dt); R.root.updateMatrixWorld(true); R.beak.getWorldPosition(bk); W.line(bk.clone().add(V(0.03, -0.02 - 0.02 * Math.sin(t * 20), 0)), bk.clone().add(V(-0.028, -0.024 + 0.02 * Math.sin(t * 17), 0)), -0.02, t * 5); }
      yield* S.fade(1, 0.35); S.drop(W); S.drop(dirt); S.drop(R.root);
      // Home with it. Which one? The stick chooses; the hungriest is up highest.
      const M = bird(), W2 = S.add(worm()), rim = h.clone().add(V(-0.056, 0.036, 0.024)), e1 = h.clone().add(V(-0.3, 0.25, -0.36)), hungry = [1, 0, 2][r]; kids.forEach((c, i) => { c.want = i === hungry ? 1.05 : c.fed ? 0.25 : 0.72; }); b.x = p.x; b.z = p.z; M.root.position.copy(rim); M.root.rotation.y = 1.7; S.look(e1, h.clone().add(V(0, 0.045, 0)), 38); D.near(true); let pick = r ? hungry === 0 ? 1 : 0 : 0, wait = 0, dip = 0, sx = 0; S.par(S.fade(0, 0.4)); S.par((function* () { for (let i = 0; i < 9; i++) { peep(0.95 + 0.2 * rand(), 0.014); yield* S.wait(0.4 + 0.3 * rand()); } })());
      const order = [1, 0, 2].map(i => [i, kids[i].position.clone().project(camera).x]).sort((a, b) => a[1] - b[1]).map(a => a[0]), pt = S.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color: 0xffdf8a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }))); pt.scale.setScalar(0.05); S.hint(`${STICK()}${S.btn('go', '')}`); let idx = r === 1 ? 2 : 1, fed = false; const mouth = V(0, 0, 0);
      while (!fed) { const dt = yield, s = stick(dt); wait += dt; if (Math.abs(s.x) < 0.3) sx = 0; else if (!sx) { sx = Math.sign(s.x); idx = clamp(idx + sx, 0, 2); } pick = order[idx]; const c = kids[pick]; c.head.getWorldPosition(mouth); pt.position.copy(mouth).add(V(0, 0.03, 0)); const yw = Math.atan2(mouth.x - rim.x, mouth.z - rim.z); M.root.rotation.y += wrap(yw - M.root.rotation.y) * (1 - Math.exp(-dt * 12)); M.pose({ open: 0.15, nod: 0.35, crouch: 0.3 }, dt); M.root.updateMatrixWorld(true); M.beak.getWorldPosition(bk); W2.line(bk.clone().add(V(0.02, -0.022, 0.006)), bk.clone().add(V(-0.022, -0.02, -0.004)), -0.016, S.time * 3);
        if (input.press || wait > 14) { if (wait > 14) pick = hungry; if (kids[pick].fed) { peep(0.7); M.pose({ turn: 0.4 }, dt); continue; } fed = true; } }
      S.hint(); S.drop(pt); const c = kids[pick]; for (let t = 0; t < 0.5;) { const dt = yield; t += dt; const q = Math.sin(Math.min(1, t / 0.5) * PI); c.head.getWorldPosition(mouth); M.root.position.copy(rim).lerp(mouth, 0.36 * q); M.root.position.y = rim.y; M.pose({ nod: 0.35 + 0.75 * q, crouch: 0.3 + 0.7 * q, open: 0.5 }, dt); M.root.updateMatrixWorld(true); M.beak.getWorldPosition(bk); W2.line(bk, bk.clone().lerp(mouth, 0.8), 0, t); if (t > 0.27) W2.visible = false; }
      c.fed = 1; c.want = 0.1; if (pick !== hungry) kids[hungry].want = 1.15; sound.tone({ type: 'sine', freq: 500, to: 260, len: 0.12, vol: 0.05 }); sit(M, { crouch: 0.3 }); yield* S.wait(1.1); yield* S.fade(1, 0.45); M.free = true; S.drop(M.root); S.drop(W2);
    }
    // All three asleep, for once.
    kids.forEach(c => { c.want = 0; }); const M = bird(); M.root.position.copy(h).add(V(0, 0.03, 0)); M.root.rotation.y = 0.9; sit(M, { crouch: 0.55 }); clock(19.6); S.par(S.fade(0, 0.8)); D.near(true); yield* S.shot([h.clone().add(V(-0.35, 0.3, -0.5)), h.clone().add(V(0, 0.03, 0)), 40], [h.clone().add(V(-0.9, 0.42, -1.5)), h.clone().add(V(0, -0.05, 0)), 40], 4.5); yield* S.fade(1, 1); M.free = true; void alive; void N;
  }
  const lawn = (x, z, seed) => { const r = dice(60 + seed), n = 520, m = new THREE.InstancedMesh(new THREE.ConeGeometry(0.0035, 1, 3).translate(0, 0.5, 0), new THREE.MeshLambertMaterial(), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const a = r() * 6.3, R = 0.12 + 2.6 * Math.sqrt(r()), gx = x + Math.cos(a) * R, gz = z + Math.sin(a) * R, h = 0.03 + 0.05 * r(); e.set((r() - 0.5) * 0.7, r() * 6, (r() - 0.5) * 0.7); m.setMatrixAt(i, M.compose(V(gx, height(gx, gz) - 0.004, gz), q.setFromEuler(e), V(1, h, 1))); m.setColorAt(i, c.set([0x7fae4a, 0x8dbb55, 0x6f9d40, 0xa2b86a][Math.floor(r() * 4)])); } m.frustumCulled = false; m.receiveShadow = true; return m; };

  // ---- June: out of the nest, one, two. Then the last one. ----
  function* fledge() {
    set(3.35, 7.8, { grown: 0.9, mud: 1, tape: true, sky: 'fair' }); const h = home(), kids = [0, 1, 2].map(() => bird({ young: true })), M = bird(), rim = i => h.clone().add(V([-0.055, 0.01, 0.055][i], 0.036, [-0.02, -0.055, -0.01][i])), stand = at(0, -0.3, 0.952);
    kids.forEach((k, i) => { k.root.scale.setScalar(0.84); k.root.position.copy(rim(i)); k.root.rotation.y = PI + [0.5, 0.1, -0.4][i]; sit(k); }); M.root.position.copy(stand); M.root.rotation.y = D.toward(stand.x, stand.z, h.x, h.z); const m = sit(M);
    const eye = D.off(p, 0.02, 1.45, 1.22), mid1 = at(0, 0.1, 0.9); D.near(true); S.look(eye, mid1, 44); S.dark = 1; S.par(S.fade(0, 0.9)); yield* S.wait(1.6);
    const call = function* () { S.hint(S.btn('go', '')); while (!input.press) yield; S.hint(); chirp(1); m.open = 0.8; S.par((function* () { yield* S.wait(0.8); m.open = 0; })()); yield* S.wait(0.7); };
    const leap = function* (k, to, { secs = 1.1, dip = 0.25, face = 0 } = {}) { k.free = true; yield; const a = k.root.position.clone(), y0 = k.root.rotation.y, y1 = D.toward(a.x, a.z, to.x, to.z); flutter(0.8); for (let t = 0; t < secs;) { const dt = yield; t += dt; const q = Math.min(1, t / secs); k.root.position.lerpVectors(a, to, q); k.root.position.y += -dip * Math.sin(q * PI) + 0.02 * Math.sin(t * 30); k.root.rotation.y = q < 0.85 ? y0 + wrap(y1 - y0) * Math.min(1, q * 5) : k.root.rotation.y + wrap(face - k.root.rotation.y) * 0.2; k.body.rotation.z = 0.35 * Math.sin(t * 13); k.pose({ fly: 1, beat: 1, pitch: 0.35, open: 0.3, spread: 0.7 }, dt); k.body.rotation.z = 0.35 * Math.sin(t * 13); } k.body.rotation.z = 0; k.root.position.copy(to); sit(k); };
    // One: straight to her, near enough.
    yield* call(); kids[0].sit.crouch = 0.7; yield* S.wait(0.35); yield* leap(kids[0], at(0, -0.05, 0.795), { face: 0.4 }); peep(); yield* S.wait(0.9);
    // Two: most of the way. The rest is grass.
    yield* call(); kids[1].sit.nod = 0.4; peep(0.8); yield* S.wait(0.8); yield* call(); const fall = D.off(p, -0.05, 0.55); yield* leap(kids[1], fall, { secs: 0.9, dip: -0.12, face: 2 }); puff(fall, 0x9dbb62, 10, 0.7); sound.forage?.('leaf'); kids[1].sit.spread = 1; S.par(S.shot([eye, mid1, 44], [D.off(p, -0.8, 0.7, 0.62), fall.clone().add(V(0, 0.2, 0.1)), 44], 1)); yield* S.wait(1.5); peep(1); kids[1].sit.spread = 0; yield* leap(kids[1], at(0, 0.1, 0.795), { secs: 0.9, dip: -0.2, face: -0.2 }); yield* S.shot([D.off(p, -0.8, 0.7, 0.62), fall.clone().add(V(0, 0.2, 0.1)), 44], [eye, mid1, 44], 1.1);
    // Three does not want to.
    const k = kids[2]; yield* call(); k.sit.turn = 1.3; k.sit.still = true; yield* S.wait(1.1); yield* call(); k.sit.turn = -0.2; k.sit.crouch = 0.8; k.sit.open = 0.5; peep(0.8); yield* S.wait(0.9); k.sit.open = 0; yield* call(); yield* S.wait(0.4); k.free = true; yield;
    // It slips: the bars, the down tube, and it has hold of the shell under the cranks by one foot.
    const bb = D.bare.localToWorld(V(0, D.bare.userData.L.bb[1] - 0.05, D.bare.userData.L.bb[2])), legs = [k.root.position.clone(), at(0.05, 0.42, 0.78), at(0.05, 0.22, 0.45), bb.clone().add(V(0, -0.0, -0.02))]; const cam0 = eye, cam1 = D.off(p, -0.3, 0.55, 0.17), lk = bb.clone().add(V(0, -0.03, 0));
    S.par(S.shot([cam0, mid1, 44], [cam1, lk, 40], 1.1)); for (let i = 1; i < 4; i++) { sound.tone({ type: 'triangle', freq: [900, 600, 1500][i - 1], to: 300, len: 0.08, vol: 0.05 }); const a = legs[i - 1], c = legs[i]; for (let t = 0; t < 0.34;) { const dt = yield; t += dt; const q = Math.min(1, t / 0.34); k.root.position.lerpVectors(a, c, q); k.root.position.y += 0.05 * Math.sin(q * PI); k.root.rotation.set(0, k.root.rotation.y, i === 3 ? q * PI : 0.5 * Math.sin(q * 6)); k.pose({ fly: 1, beat: 1, open: 0.8, spread: 1 }, dt); } }
    // Hanging there. Each flap is a scrape. This is the mark.
    const strips = D.bare.userData.foot ?? mark(D.bare, ['foot']); strips.forEach(s => { s.visible = false; }); let n = 0, t = 0; S.hint(S.btn('go', '')); let wob = 0;
    while (n < 4) { const dt = yield; t += dt; wob = Math.max(0, wob - dt * 2.5); if (input.press || t > 5) { t = 0; n++; wob = 1; flutter(1); peep(0.9); sound.tone({ type: 'sawtooth', freq: 3100, to: 2300, len: 0.07, vol: 0.018 }); strips.forEach((s, i) => { s.visible = i < strips.length * n / 4; }); } k.root.position.copy(legs[3]).add(V(0.012 * Math.sin(S.time * 3), 0, 0)); k.root.rotation.set(0.1 * Math.sin(S.time * 2.4), 0.5, PI + 0.3 * wob * Math.sin(S.time * 24)); k.pose({ fly: 1, beat: wob > 0.05 ? 1 : 0.15, open: 0.4, spread: 0.6 }, dt); k.legs.forEach(l => { l.rotation.x = 0; l.scale.y = 1.1; }); S.fill(n / 4); }
    S.hint(); const go = k.root.position.clone(); S.par(S.shot([cam1, lk, 40], [D.off(p, -0.5, 2.1, 0.8), D.off(p, -0.1, 0.4, 0.95), 50], 1.4)); for (let t = 0; t < 1.5;) { const dt = yield; t += dt; const q = Math.min(1, t / 1.5); k.root.position.lerpVectors(go, D.off(p, 0.6, 0.9, 2.3), ease(q)); k.root.position.y += -0.1 * Math.sin(Math.min(1, q * 2.4) * PI); k.root.rotation.set(0, lerp(0.5, 3.4, ease(q)), PI * (1 - ease(Math.min(1, q * 3)))); k.pose({ fly: 1, beat: 1, pitch: 0.4, spread: 0.6 }, dt); if (q > 0.6 && m) { m.open = 0.7; } }
    chirp(1); // The mark, with nobody hanging from it.
    yield* S.wait(0.3); yield* S.fade(1, 0.5); S.look(bb.clone().add(V(0.03, -0.17, -0.1)), bb.clone().add(V(0, 0.03, 0)), 38); D.near(true); yield* S.fade(0, 0.5); yield* S.wait(2.4); yield* S.fade(1, 0.8); for (const q of [...kids, M]) q.free = true;
  }

  // ---- All four, down the river and through the covered bridge. The third one is in front. ----
  function* river() {
    set(3.4, 18.9, { grown: 0.85, mud: 1, tape: true, sky: 'high', wind: 2 }); const R = bird({ young: true }), pals = [bird(), bird({ young: true }), bird({ young: true })], trail = [], c = V(0, 0, 0); R.root.scale.setScalar(0.86); pals[1].root.scale.setScalar(0.86); pals[2].root.scale.setScalar(0.86);
    const way = P.flight, last = way[way.length - 1]; S.dark = 1; S.par(S.fade(0, 0.9)); let sang = 0;
    yield* fly(R, { from: D.ground(-636, -14, 2.4), yaw: 2.5, pitch: 0.1, v0: 8.4, top: 16, keep: [-744, -500, -205, 25], stops: way.map(([x, z, u, r]) => ({ p: () => above(x, z, u), r: r ?? 1.7, puff: 0xffe9b8 })), low: 0.3, during: (dt, F) => {
      trail.unshift([F.p.clone(), F.yaw, F.roll, F.pitch]); if (trail.length > 90) trail.pop();
      pals.forEach((q, i) => { const s = trail[Math.min(trail.length - 1, Math.round((0.02 + 0.035 * i) / Math.max(dt, 0.008)))], side = [0.6, -0.66, 1.15][i], sx = Math.cos(s[1]) * side, sz = -Math.sin(s[1]) * side; const inB = world.surfaceAt(s[0].x, s[0].z) === 'bridge' || Math.hypot(s[0].x - P.span[0], s[0].z - P.span[1]) < 16; q.w = lerp(q.w ?? 1, inB ? 0.45 : 1, 1 - Math.exp(-dt * 3)); q.root.position.copy(s[0]).add(c.set(sx * q.w, 0.12 * Math.sin(S.time * 2 + i * 2) * q.w + 0.1 * i, sz * q.w)); q.root.rotation.y = s[1]; q.pose({ fly: 1, beat: 0.7 + 0.3 * Math.sin(S.time * 1.7 + i * 2), pitch: s[3], spread: 0.4 }, dt); q.body.rotation.z = s[2]; }); if ((sang -= dt) < 0) { sang = 5; chirp(3); } } });
    // They go on. The eye does not.
    const from = R.root.position.clone(), y = R.root.rotation.y, all = [R, ...pals], off0 = all.map(q => q.root.position.clone()); quiet(); const cp = camP.clone(); S.wide(true); S.par(S.fade(1, 5.2)); for (let t = 0; t < 5.4;) { const dt = yield; t += dt; all.forEach((q, i) => { const a = y + (i - 1.5) * 0.24; q.root.position.copy(off0[i]).add(V(Math.sin(a) * 8 * t, 1.6 * t + 0.35 * t * t * 0.4, Math.cos(a) * 8 * t)); q.root.rotation.y = a; q.body.rotation.z = 0; q.pose({ fly: 1, beat: 0.8, pitch: 0.3 }, dt); }); S.look(cp, camA.lerp(from.clone().add(V(Math.sin(y) * 8 * t, 1.8 * t, Math.cos(y) * 8 * t)), 1 - Math.exp(-dt * 5)), 52); }
    S.dark = 1; void last;
  }

  // ---- An empty nest, and the years going over it. ----
  function* empty() {
    const { O, n: N, g } = set(6.4, 16.5, { sky: 'fair', grown: 0.7, mud: 1, tape: true, last: 'foot', wind: 4 }), c = card(g), eye = D.off(p, -1.9, 3.4, 1.15), look = at(0, 0.18, 0.72);
    const kinds = [['bare', 10.1], ['blossom', 2.2], ['leaf', 4], ['fall', 7.6]], sets = Object.fromEntries(kinds.map(([k, m]) => { const o = orchard({ year: 2015, month: m }); o.visible = k === 'fall'; S.add(o); return [k, o]; })); O.visible = false;
    const old = orchard({ year: 2026, month: 7.6 }); old.visible = false; S.add(old); S.dark = 1; S.wide(true); S.look(eye, look, 40); S.par(S.fade(0, 1.4)); yield* S.wait(3);
    let last = 'fall'; const show = k => { if (k === last) return; for (const [n, o] of Object.entries(sets)) o.visible = n === k; last = k; };
    // The land is dressed again a few times a second: a month at a time is as fast as anybody can see.
    let m = 6.4, was = 6.4, t = 0, due = 0; const years = 4.1;
    for (let gone = 0; gone < years * 12 + 1.2;) { const dt = yield; t += dt; const v = 7 * clamp(t / 3.5) * clamp((years * 12 + 2.4 - gone) * 0.3); gone += v * dt; if ((due -= dt) < 0) { due = 0.12; was = m; m = (6.4 + gone) % 12; if (m < was) N.grow(Math.max(0.12, 0.6 - 0.12 * gone / 12)); D.host.month(m); show(m < 1.4 || m > 8.1 ? 'bare' : m < 2.7 ? 'blossom' : m < 6.4 ? 'leaf' : 'fall'); } S.look(eye.clone().add(V(0, 0.02 * Math.sin(t), 0)), look, 40 - 3 * clamp(gone / 48)); }
    D.host.month(7.6); show('fall'); yield* S.fade(1, 0.5); for (const o of Object.values(sets)) o.visible = false; old.visible = true; N.grow(0.1); clock(12.6); D.sky('fair', { wind: 3 }); S.par(S.fade(0, 1)); D.near(true); const cp = c.getWorldPosition(V(0, 0, 0)), over = cp.clone().add(V(0, 0.13, 0)); S.title('October'); yield* S.shot([V(cp.x - 0.5, cp.y + 0.3, cp.z - 1.4), over, 40], [V(cp.x - 0.1, cp.y + 0.12, cp.z - 0.72), over, 40], 4.5); S.title('');
    // Somebody's feet, in dry leaves. They stop.
    for (let i = 0; i < 7; i++) { sound.footstep('grass'); yield* S.wait(0.55); } yield* S.wait(0.9); yield* S.fade(1, 1.2); quiet();
  }

  return [{ id: 'tree', run: tree }, { id: 'grass', run: grass }, { id: 'tape', run: tape }, { id: 'mud', run: mud }, { id: 'storm', run: storm }, { id: 'worm', run: worms }, { id: 'fledge', run: fledge }, { id: 'river', run: river }, { id: 'empty', run: empty }];
}
