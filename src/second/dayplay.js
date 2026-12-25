// The stops of the first day of Second Best Day Ever: a disc into a hedge, the kendama with a kid watching, a bird and a photo of it, a fish,
// cans on a log with his friend, the hang glider and a sandwich. One button each, nothing counted, no way to get any of it wrong. Each
// begins by riding up to its place (day.js rideTo) with the people already there, and is played through his own eyes but for the flying.
import * as THREE from 'three';
import { createGlide, stepGlide } from '../flight.js';
import { gliderMesh, createPilot } from '../gliderMesh.js';
import { prone, trailing, standing, between, swungBack, handsDown } from '../pilotpose.js';
import { rodMesh, lureMesh, fishMesh } from '../tackleMesh.js';
import { bankNear } from '../fishing.js';
import { poseBike } from '../bikeMesh.js';
import { createArm, createDama, hedge as makeHedge, cansOnLog, sandwich as makeSandwich, chickadee, tree as makeTree, solid, B, C, dice } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const lam = (color, o) => new THREE.MeshLambertMaterial({ color, ...o });

export function discMesh(color = 0xe8742c) {
  const g = new THREE.Group(), pts = [[0, 0.012], [0.07, 0.012], [0.095, 0.008], [0.106, 0], [0.104, -0.006], [0.098, -0.002], [0.09, 0.002], [0, 0.006]].map(p => new THREE.Vector2(...p));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), lam(color, { side: THREE.DoubleSide })), new THREE.Mesh(new THREE.RingGeometry(0.03, 0.045, 20).rotateX(-Math.PI / 2).translate(0, 0.0125, 0), lam(0xf7f1e3)));
  g.children[0].castShadow = true;
  return g;
}
// A disc golf basket: pole, tray, chains, and the band round the top.
export function basketMesh() {
  const out = [[C(0.024, 0.024, 1.42, 8), 0x8d9296, 0, 0.71, 0], [C(0.33, 0.27, 0.16, 18).toNonIndexed(), 0x8d9296, 0, 0.62, 0], [C(0.29, 0.29, 0.1, 18), 0xe3b23c, 0, 1.34, 0], [C(0.03, 0.03, 0.05, 8), 0xe3b23c, 0, 1.44, 0]];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; out.push([C(0.006, 0.006, 0.56, 4), 0xc9ced2, 0.15 * Math.sin(a), 1.02, 0.15 * Math.cos(a), -0.42 * Math.cos(a), 0, 0.42 * Math.sin(a)]); }
  return solid(out);
}
// A forked stick, two rubber bands and a leather patch. pull(k, to): the patch drawn to a point, in the slingshot's own space.
function slingshot() {
  const root = new THREE.Group(), wood = 0x8a5a34;
  root.add(solid([[C(0.013, 0.016, 0.15, 8), wood, 0, -0.03, 0], [C(0.009, 0.012, 0.1, 8), wood, 0.03, 0.082, 0, 0, 0, -0.62], [C(0.009, 0.012, 0.1, 8), wood, -0.03, 0.082, 0, 0, 0, 0.62], [C(0.011, 0.011, 0.02, 8), 0xd9c7a0, 0.055, 0.115, 0, 0, 0, -0.62], [C(0.011, 0.011, 0.02, 8), 0xd9c7a0, -0.055, 0.115, 0, 0, 0, 0.62]]));
  const rubber = lam(0xb9552f), band = () => { const m = new THREE.Mesh(C(0.0032, 0.0032, 1, 5).translate(0, 0.5, 0), rubber); root.add(m); return m; }, bands = [band(), band()], tips = [V(0.057, 0.119, 0), V(-0.057, 0.119, 0)];
  const patch = new THREE.Mesh(B(0.032, 0.02, 0.006), lam(0x4a3524)); root.add(patch);
  const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.009, 0), lam(0x9a9a96)); root.add(stone);
  return { root, patch, stone, pull(p) { patch.position.copy(p); stone.position.copy(p).z += 0.006; bands.forEach((m, i) => { const d = p.clone().sub(tips[i]); m.position.copy(tips[i]); m.scale.y = Math.max(0.01, d.length()); m.quaternion.setFromUnitVectors(UP, d.normalize()); }); } };
}

export function stops(D) {
  const { S, P, sound, input, scene, camera, clock, b, HIS, TOWN, CITY, lerp, clamp, wrap, ease, height, off, ground, drag, act } = D;
  const armed = o => { const a = createArm(scene, { bare: true, ...o }); S.add(a.root); a.root.traverse(m => { m.frustumCulled = false; }); a.hide(); return a; };
  const at = (g, p) => { g.position.set(p.x, height(p.x, p.z), p.z); g.rotation.y = p.face ?? 0; return g; };
  // The step from riding to standing there: black, off the bike, the bike on its stand in view.
  const off1 = function* (p, view) { yield* S.fade(1, 0.45); D.hush(); D.park(p, p.bike?.[0] ?? 1.2, p.bike?.[1] ?? 2.6, 0.9); view(); };
  // Anything small that flies and falls and comes to rest on the ground: tins, stones, leaves.
  const loose = [];
  const flying = () => S.par((function* () { for (;;) { const dt = yield; for (const o of loose) { if (o.still) continue; o.v.y -= 9.81 * dt * (o.drag ? 0.25 : 1); if (o.drag) o.v.multiplyScalar(Math.exp(-o.drag * dt)); o.g.position.addScaledVector(o.v, dt); o.g.rotation.x += o.w[0] * dt; o.g.rotation.z += o.w[1] * dt; const y = height(o.g.position.x, o.g.position.z) + (o.r ?? 0.02); if (o.g.position.y < y) { o.g.position.y = y; if (Math.abs(o.v.y) > 1 && !o.drag) { o.v.y *= -0.35; o.v.x *= 0.6; o.v.z *= 0.6; o.w = o.w.map(w => w * 0.6); o.tink?.(); } else { o.still = true; if (o.flat) o.g.rotation.set(0, o.g.rotation.y, Math.PI / 2); } } } } })());
  const fling = o => { loose.push(o); S.later(() => loose.splice(0)); return o; };

  // ---- Disc golf: one throw. ----
  function* disc() {
    clock(9.4); S.dark = 1;
    const p = P.disc, h = p.hedge, bk = at(basketMesh(), p.basket), bush = at(makeHedge({ len: 7.5, h: 1.25, d: 0.95 }), { ...h, face: h.face + Math.PI / 2 }); S.add(bk); S.add(bush); flying();
    if (Math.abs(Math.sin(h.face - D.toward(p.x, p.z, h.x, h.z))) > 0.8) bush.rotation.y = h.face;
    const her = D.folk(TOWN.pharmacist, h.x + Math.sin(p.face) * 2.2, h.z + Math.cos(p.face) * 2.2, p.face + Math.PI, { squat: 1 }), way = D.wayTo(p, P.lasthouse, 90), d0 = discMesh(); S.add(d0);
    her.g.visible = false; d0.visible = false;
    S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way, name: 'Disc golf', lesson: { after: 1.5, words: () => `${S.btn('pedal', 'twice, quickly: he keeps pedaling')}`, done: (i, dt, q) => q.cruise !== undefined || (cruised += dt) > 8 } });
    let E, arm;
    yield* off1(p, () => { E = D.eyes({ ...p, pitch: 0.03, turn: [0.45, 0.25], speed: 0.8 }); arm = armed({ s: -1 }); });
    let k = 0, held = 0, thrown = false, sway = 0;
    const hold = (dt, back) => {                       // the disc across his chest, drawn back to the left as he winds up
      sway += dt; const r = lerp(0.1, -0.24, back), u = -0.2 + 0.008 * Math.sin(sway * 1.7), f = lerp(0.46, 0.33, back), q = E.p(r, u, f);
      d0.visible = true; d0.position.copy(q); d0.quaternion.setFromUnitVectors(UP, V(0, 1, 0).addScaledVector(E.r, 0.12 - 0.2 * back).addScaledVector(E.f, -0.14).normalize());
      arm.grip(E.p(r + 0.085, u - 0.004, f - 0.03), E.p(0.52 - 0.2 * back, -0.36, 0.2 + 0.08 * back), E.r.clone().multiplyScalar(-1).addScaledVector(E.f, 0.55), 0.008, 0.72);
    };
    hold(0.016, 0); yield* S.fade(0, 0.5);
    S.hint(`${S.btn('stick', 'Aim')} &nbsp; ${S.btn('go', 'Hold, then let go')}`);
    for (; !thrown;) {
      const dt = yield; E.aim(dt, 1 - 0.6 * k);
      if (input.held) { held += dt; k = Math.min(1, held / 0.9); S.fill(k); } else if (held > 0.12) thrown = true; else { held = 0; k = 0; S.fill(0); }
      E.see(); hold(dt, smooth(k));
    }
    S.hint(); sound.whoosh();
    for (let t = 0; t < 0.16;) { const dt = yield; t += dt; E.see(); hold(dt, smooth(k) * (1 - t / 0.16) - 0.35 * t / 0.16); }
    // It leaves beautifully, straight where he meant, and then it doesn't.
    const from = d0.position.clone(), to = ground(h.x, h.z, 0.95).addScaledVector(V(Math.cos(h.face), 0, -Math.sin(h.face)), 0), far = from.distanceTo(to), mid = from.clone().addScaledVector(E.f, far * 0.72).setY(from.y + 1.6 + 2.6 * k), long = far / (13 + 5 * k) + 0.5;
    const yaw0 = E.yaw, bez = (t, o) => o.set(0, 0, 0).addScaledVector(from, (1 - t) ** 2).addScaledVector(mid, 2 * t * (1 - t)).addScaledVector(to, t * t), q = V(0, 0, 0), q2 = V(0, 0, 0);
    input.rumble(0.2, 0.5, 90);
    for (let t = 0; t < long;) {
      const dt = yield; t += dt; const u = Math.min(1, t / long);
      bez(u, q); bez(Math.min(1, u + 0.02), q2); d0.position.copy(q);
      const side = q2.sub(q).normalize().cross(UP).normalize(), bank = lerp(-0.12, 0.7, smooth((u - 0.45) / 0.5)) * Math.sign(wrap(yaw0 - D.toward(from.x, from.z, to.x, to.z)) || 1);
      d0.quaternion.setFromAxisAngle(side.clone().cross(UP), bank).multiply(new THREE.Quaternion().setFromAxisAngle(UP, -t * 34));
      const want = Math.atan2(q.x - E.at.x, q.z - E.at.z), w = Math.min(1, dt * 5); E.yaw += wrap(want - E.yaw) * w; E.pitch += (Math.atan2(q.y - E.at.y, Math.hypot(q.x - E.at.x, q.z - E.at.z)) - E.pitch) * w; E.fov = lerp(58, 34, smooth(u)); E.see();
      const back = smooth(t / 0.7); arm.set(E.p(0.34 + 0.1 * back, -0.12 - 0.5 * back, 0.5), E.p(0.4, -0.45 - 0.3 * back, 0.2), 0.25, 0.4);
    }
    arm.hide(); d0.visible = false; sound.tone({ type: 'triangle', freq: 190, len: 0.3, vol: 0.12, noise: 1 });
    const r = dice(4); for (let i = 0; i < 14; i++) { const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.05), lam(i % 3 ? 0x5d7d3d : 0x7c9a4c, { side: THREE.DoubleSide })); leaf.position.copy(to).add(V((r() - 0.5) * 0.7, r() * 0.5, (r() - 0.5) * 0.7)); S.add(leaf); fling({ g: leaf, v: V((r() - 0.5) * 2, 1 + r() * 1.6, (r() - 0.5) * 2), w: [r() * 9, r() * 9], drag: 1.6 }); }
    for (let t = 0; t < 1.5;) { const dt = yield; t += dt; bush.rotation.z = 0.05 * Math.sin(t * 26) * Math.exp(-t * 4); E.see(); }
    // She comes up behind it, looks at the hedge, looks at him, and walks it over at arm's length.
    her.g.visible = true; her.want.squat = 0; her.see([E.at.x, E.at.y, E.at.z]); d0.visible = true;
    her.want.hands = [[-0.14, 1.27, 0.52], null];
    let hung = 0; her.tick = dt => { hung += dt; if (her.taken) return; const g = her.hand(0, V(0, 0, 0)); d0.position.copy(g).add(V(0, -0.1, 0)); d0.quaternion.setFromEuler(new THREE.Euler(Math.PI / 2 + 0.12 * Math.sin(hung * 3), her.want.face, 0, 'YXZ')); };
    yield* S.wait(1.6);
    const watch = S.par((function* () { for (;;) { const dt = yield; const g = her.at(), w = Math.min(1, dt * 3); E.yaw += wrap(Math.atan2(g.x - E.at.x, g.z - E.at.z) - E.yaw) * w; E.pitch += (Math.atan2(g.y + 1.28 - E.at.y, Math.max(1, Math.hypot(g.x - E.at.x, g.z - E.at.z))) - E.pitch) * w; E.fov = lerp(E.fov, clamp(20 + 300 / Math.max(6, g.distanceTo(E.at)) * 0.9, 34, 52), w); E.see(); } })());
    const s = Math.sin(p.face), c = Math.cos(p.face), hx = h.x + Math.cos(h.face + (Math.abs(Math.sin(h.face - p.face)) > 0.8 ? 0 : 0)) * 4.7, hz = h.z - Math.sin(h.face) * 4.7;
    yield* her.walk(hx + s * 1.6, hz + c * 1.6, 1.9); yield* her.walk(hx - s * 1.6, hz - c * 1.6, 1.9);
    const near = off(p, 7), end = off(p, 1.6, -0.12);
    if (Math.hypot(near.x - her.want.x, near.z - her.want.z) > 9) { yield* S.fade(1, 0.3); her.want.x = near.x; her.want.z = near.z; her.step(0.016); yield* S.fade(0, 0.3); }
    yield* her.walk(end.x, end.z, 1.3); her.want.face = p.face + Math.PI;
    yield* S.wait(0.6); yield* S.line('This was in the hedge.', 2);
    yield* S.press('Take it');
    her.taken = true; sound.click(); const a = d0.position.clone();
    for (let t = 0; t < 0.6;) { t += yield; const k2 = smooth(t / 0.6), g = E.p(0.2, -0.26, 0.42); d0.position.lerpVectors(a, g, k2); arm.grip(d0.position.clone().add(V(0, 0.09, 0)), E.p(0.42, -0.5, 0.1), E.r.clone().multiplyScalar(-1), 0.01, 0.7); }
    her.want.hands = null; her.want.rest = 2; yield* S.line('Thanks.', 1.2);
    her.do('nod'); yield* S.wait(0.9);
    const home = off(p, 16, -3); her.see(null); S.par(her.walk(home.x, home.z, 1.4));
    for (let t = 0; t < 1.8;) { const dt = yield; t += dt; d0.position.copy(E.p(0.2, -0.26 - 0.3 * smooth(t), 0.42)); arm.grip(d0.position.clone().add(V(0, 0.09, 0)), E.p(0.42, -0.7, 0.1), E.r.clone().multiplyScalar(-1), 0.01, 0.7); }
    yield* S.fade(1, 0.6);
  }
  let cruised = 0;

  // ---- The kendama, and a kid on a city bike. ----
  function* kendama() {
    clock(10.4); S.dark = 1;
    const p = P.kendama, way = D.wayTo(p, P.disc, 100), kid = D.cyclist(TOWN.kid, CITY[0]);
    kid.g.visible = false; S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way, name: 'Kendama', lesson: { after: 1.5, words: () => S.btn('stand', 'Hold in a dip, let go as it rises'), done: (i, dt) => (pumped += i.stand ? dt : 0.12 * dt) > 0.9 } });
    let E = null, arm, dama, t = 0, lands = 0, tried = 0, arrived = false;
    const stand = ground(p.x, p.z), f = p.face;
    yield* off1(p, () => { arm = armed({ s: -1 }); dama = createDama(scene, { sound, arm }); S.later(() => dama.drop()); D.eyes(p); });
    D.buttons('kendama');
    const come = off(p, 4.4, 1.7), out = off(p, 26, 9), mid = off(p, 12, 6.5), gone = off(p, 34, -6);
    const play = dt => {
      t += dt; const ev = dama.step(dt, input.dama(), stand, f); D.host.near(true); dama.view(S, stand, 62);
      for (const e of ev) { if (e.type === 'land') { lands++; input.rumble(0.2, 0.6, 60); } if (e.type === 'miss') tried++; }
    };
    play(0.016); S.par(S.fade(0, 0.6));
    const tell = () => S.hint(lands < 1 ? S.btn('go', 'Pull it up') : `${S.btn('back', 'spike')} ${S.btn('fwd', 'base cup')}`);
    tell(); let said = lands, seen = 0, real = 0, was = performance.now();
    // He watches nine seconds or so and goes at the next trick you land, or at twenty whatever you do. By the clock on the wall as well: on a slow machine
    // the story's own seconds are long ones, and nobody should be stood here for minutes.
    for (;;) {
      const now = lands; play(yield); const p1 = performance.now(), wall = Math.min(0.5, (p1 - was) / 1000); was = p1; real += wall;
      if (Math.min(lands, 1) !== said) { said = Math.min(lands, 1); tell(); }
      if (!arrived && t > 7) { arrived = true; kid.g.visible = true; kid.go([[out.x, out.z], [mid.x, mid.z], [come.x, come.z]], { v: 3.4 }); sound.tone({ type: 'triangle', freq: 1300, len: 0.05, vol: 0.02 }); }
      if (arrived && kid.stopped) { seen += wall; if (seen > 9 && lands > now || seen > 20) break; }
      if (real > 75) break;
    }
    // He says nothing. He goes, looking back, and wobbles.
    S.hint(); const turn = off(p, 7.5, -0.5);
    kid.go([[kid.x, kid.z], [turn.x, turn.z], [off(p, 11, -4).x, off(p, 11, -4).z], [gone.x, gone.z]], { v: 3.2 });
    for (let q = 0; q < 5;) { const dt = yield; q += dt; play(dt); }
    S.par(S.fade(1, 0.8)); for (let q = 0; q < 0.85;) { const dt = yield; q += dt; play(dt); }
    D.buttons(null);
  }
  let pumped = 0;

  // ---- A bird, and a photo of it. ----
  function* bird() {
    clock(11.2); S.dark = 1;
    const p = P.bird, tr = p.tree, face = D.toward(p.x, p.z, tr.x, tr.z), me = { ...p, face }, way = D.wayTo(p, P.kendama, 90), r = dice(9);
    if (p.ownTree) S.add(at(makeTree({ h: 7, leaves: 0.5, seed: 5 }), { ...tr, face: 1 }));
    // A bare branch out of the trunk toward him, and the three places it likes to sit.
    const far = Math.hypot(tr.x - p.x, tr.z - p.z), gy = height(tr.x, tr.z), s = Math.sin(face), c = Math.cos(face), spot = (a, l, h) => V(tr.x - s * a + c * l, gy + h, tr.z - c * a - s * l);
    const limb = (a, z, r0, r1) => { const d = z.clone().sub(a), m = new THREE.Mesh(C(r1, r0, d.length(), 7).translate(0, d.length() / 2, 0), lam(0x6d5a48)); m.position.copy(a); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.castShadow = true; S.add(m); };
    const root = spot(0, 0, 2.1), fork = spot(0.75, 0.55, 2.55), tips = [spot(1.1, 1.5, 2.95), spot(1.6, 0.35, 2.75), spot(0.35, -1.25, 2.72)];
    limb(root, fork, 0.055, 0.035); limb(fork, tips[0], 0.032, 0.012); limb(fork, tips[1], 0.026, 0.01); limb(root, tips[2], 0.04, 0.012);
    const perch = [fork.clone().lerp(tips[0], 0.7), fork.clone().lerp(tips[1], 0.75), root.clone().lerp(tips[2], 0.75)].map(v => v.add(V(0, 0.018, 0)));
    const dee = chickadee(); S.add(dee.root); let n = 0, hop = 0, from = perch[0].clone(), wait = 4, bt = 0, song = 1.2, faceB = face + Math.PI + 0.7;
    dee.root.position.copy(perch[0]);
    S.par((function* () { for (;;) { const dt = yield; bt += dt; wait -= dt; song -= dt;
      const d = dee.root.position.distanceTo(camera.position);
      if (song < 0) { song = 4.5 + r() * 2.5; sound.song('chickadee', clamp(wrap(Math.atan2(camera.position.x - dee.root.position.x, camera.position.z - dee.root.position.z) + Math.PI - E.yaw) * -1, -0.8, 0.8), Math.min(d, 9)); }
      if (wait < 0) { from = dee.root.position.clone(); n = (n + 1 + (r() < 0.4 ? 1 : 0)) % 3; hop = 0.001; wait = 3.8 + r() * 2.6; faceB = face + Math.PI + (r() - 0.5) * 2.6; sound.flush?.(0.12); }
      if (hop) { hop = Math.min(1, hop + dt / 0.5); dee.root.position.lerpVectors(from, perch[n], smooth(hop)); dee.root.position.y += 0.3 * Math.sin(Math.PI * hop); if (hop >= 1) hop = 0; }
      dee.root.rotation.y += wrap((hop ? Math.atan2(perch[n].x - from.x, perch[n].z - from.z) : faceB) - dee.root.rotation.y) * Math.min(1, dt * 9);
      dee.pose({ t: bt, flap: hop ? 1 : 0, turn: 0.8 * Math.sin(Math.floor(bt * 1.4) * 2.3), tail: 0.2 * Math.max(0, Math.sin(bt * 5)), hop: 0 }); } })());
    let E = { yaw: face };
    S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way, name: 'The big tree', lesson: { after: 1.2, words: () => S.btn('hop', 'Hop'), done: (i, dt, q) => !q.grounded && (hopped += dt) > 0.12 || (hopT += dt) > 9 } });
    yield* off1({ ...me, bike: [-0.5, 3] }, () => { E = D.eyes({ ...me, pitch: 0.12, turn: [0.8, 0.45], speed: 1.1 }); });
    // The camera at his eye: a frame, a mark in the middle that closes when there's a bird in it.
    const box = document.createElement('div'); box.innerHTML = '<style>#second .finder{position:absolute;inset:7vh 12vw 12vh;border:2px solid #f7f1e3aa;border-radius:6px;box-shadow:0 0 0 100vmax #000b}#second .finder u{position:absolute;left:50%;top:50%;width:9vh;height:9vh;margin:-4.5vh;border:2px solid #f7f1e3;border-radius:50%;opacity:.55;transition:transform .2s,opacity .2s}#second .finder.on u{transform:scale(.72);opacity:1}#second .print{position:absolute;left:50%;top:44%;width:min(62vw,96vh);transform:translate(-50%,-50%) rotate(-2.2deg) scale(var(--k,1));padding:1.4vh 1.4vh 6vh;background:#f4efe2;box-shadow:0 1vh 5vh #000a;transition:transform .35s ease-out}#second .print img{display:block;width:100%}#second .flash{position:absolute;inset:0;background:#fff;opacity:0}</style><div class="finder"><u></u></div><div class="flash"></div>';
    S.root.prepend(box); S.later(() => box.remove());
    const finder = box.querySelector('.finder'), flash = box.querySelector('.flash');
    E.fov = 34; E.see(); yield* S.fade(0, 0.5);
    S.hint(`${S.btn('stick', 'Look')} &nbsp; ${S.btn('go', 'Take it')}`);
    let got = false, looked = 0, taken = 0, t2 = 0; const dir = V(0, 0, 0);
    while (!got) {
      const dt = yield; looked += dt; t2 += dt;
      const o = dir.copy(dee.root.position).sub(E.at).normalize().angleTo(E.f), in1 = o < 0.05 + 0.03 * Math.max(0, taken - 1);
      if (taken > 3) { const w = Math.min(1, dt * 0.5); E.yaw += wrap(Math.atan2(dir.x, dir.z) - E.yaw) * w; E.pitch += (Math.asin(clamp(dir.y, -1, 1)) - E.pitch) * w; }   // whoever keeps missing is led to it
      E.fov += ((o < 0.16 ? 12 : 30) - E.fov) * Math.min(1, dt * 2.6); E.aim(dt, o < 0.1 ? 0.8 : 1);
      E.yaw += Math.sin(t2 * 1.3) * 0.0002; E.pitch += Math.cos(t2 * 1.1) * 0.00015;
      E.see(); finder.classList.toggle('on', in1);
      if (in1 && wait < 1) wait += dt * 0.8;                     // looked at, it stays a bit longer
      const shoot = input.using === 'touch' ? drag.tap : input.press;
      if (!shoot) continue;
      sound.click(); sound.tone({ type: 'square', freq: 1800, len: 0.03, vol: 0.03, noise: 1 }); taken++; got = in1;
      let print = null; finder.style.display = 'none'; D.shoot = url => { print = document.createElement('div'); print.className = 'print'; print.style.setProperty('--k', 0.6); const c0 = got ? dee.root.position.clone().add(V(0, 0.04, 0)).project(camera) : V(0, 0, 0), z = got ? clamp(E.fov / 7, 1.3, 4) : 1.25, px = clamp((0.5 + c0.x / 2) * z - 0.5, 0, z - 1) / (z - 1), py = clamp((0.5 - c0.y / 2) * z - 0.5, 0, z - 1) / (z - 1); print.innerHTML = `<div style="aspect-ratio:${innerWidth / innerHeight};background:url(${url}) ${px * 100}% ${py * 100}%/${z * 100}%"></div>`; box.append(print); requestAnimationFrame(() => print.style.setProperty('--k', 1)); };
      S.hint(); for (let t = 0; t < 0.35;) { t += yield; flash.style.opacity = 0.9 * (1 - t / 0.35); } flash.style.opacity = 0;
      yield* S.wait(got ? 1.6 : 1.1);
      if (!got) { S.say(taken === 1 ? 'Nice branch.' : 'Another branch.', 1.4); yield* S.wait(1.4); print?.remove(); finder.style.display = ''; S.hint(`${S.btn('stick', 'Look')} &nbsp; ${S.btn('go', 'Take it')}`); }
    }
    // The librarian, on the lake path with her list.
    const a = off(me, -1.2, -7), here = off(me, 2.0, -1.35), who = D.folk(TOWN.librarian, a.x, a.z, me.face), book = solid([[B(0.15, 0.21, 0.018), 0x5a3a2a], [B(0.142, 0.2, 0.014), 0xf4eedd, 0.006, 0, 0.001]]); S.add(book);
    who.want.hands = [null, [0.14, 1.12, 0.24]]; who.tick = () => { const h = who.hand(1, V(0, 0, 0)); book.position.copy(h).y += 0.09; book.rotation.set(-0.5, who.want.face + Math.PI, 0, 'YXZ'); };
    E.fov = 50; let hold = 0;
    S.par((function* () { yield* who.walk(here.x, here.z, 1.35); who.want.face = D.toward(here.x, here.z, p.x, p.z); who.see([E.at.x, E.at.y, E.at.z]); hold = 1; })());
    yield* S.wait(0.7); box.remove();
    const to = V(0, 0, 0); S.par((function* () { for (;;) { const dt = yield; to.copy(who.at()); const w = Math.min(1, dt * 2.4); E.yaw += wrap(Math.atan2(to.x - E.at.x, to.z - E.at.z) - E.yaw) * w; E.pitch += (Math.atan2(to.y + 1.4 - E.at.y, Math.hypot(to.x - E.at.x, to.z - E.at.z)) - E.pitch) * w; E.see(); } })());
    yield* S.until(() => hold, 9); yield* S.wait(0.4);
    who.want.talk = true; yield* S.line('What was it?', 1.5); who.want.talk = false; yield* S.wait(0.3);
    yield* S.line('Chickadee.', 1.4);
    who.do('nod'); yield* S.wait(1.1); yield* S.fade(1, 0.6);
  }
  let hopped = 0, hopT = 0;

  // ---- Fishing: cast, wait, press. ----
  function* fish() {
    clock(12.3); S.dark = 1;
    const p = P.pond, bank = bankNear(p.x, p.z) ?? { x: p.x, z: p.z, yaw: p.face }, me = { x: bank.x, z: bank.z, face: bank.yaw }, level = bank.body?.y ?? height(me.x, me.z) - 0.4, way = D.wayTo(p, P.bird, 110), r = dice(21);
    S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way, name: 'The pond', lesson: { after: 1.2, words: () => `${S.btn('fwd', 'Lean in to go faster downhill')}`, done: (i, dt) => (leant += i.lean > 0.2 || i.pedal ? dt : dt * 0.3) > 3 } });
    let E, arm, left; const rod = rodMesh('zebco33'), lure = lureMesh('worm'), wire = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(24 * 3), 3)), new THREE.LineBasicMaterial({ color: 0xf2f2ea, transparent: true, opacity: 0.7 }));
    wire.frustumCulled = false;
    yield* off1({ ...me, bike: [-3.4, 2.4] }, () => { E = D.eyes({ ...me, pitch: -0.12, turn: [0.6, 0.3], speed: 0.8 }); arm = armed({ s: -1 }); left = armed({ s: 1 }); S.add(rod.root); S.add(wire); if (lure.isObject3D) S.add(lure); });
    D.catSit(off(me, 0.7, 1.15).x, off(me, 0.7, 1.15).z, me.face);
    const bob = lure.isObject3D ? lure : S.add(new THREE.Group()), tip = V(0, 0, 0), rings = [], ringG = new THREE.RingGeometry(0.93, 1, 30).rotateX(-Math.PI / 2);
    const ripple = (x, z, big = 1) => { const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); m.position.set(x, level + 0.015, z); S.add(m); rings.push({ m, t: 0, big }); };
    let tilt = 0.5, bend = 0, turn = 0, crank = 0, slack = 0.2, landed = null;
    const hold = dt => {
      E.see();
      const grip = E.p(0.17, -0.2, 0.46), dirv = E.f.clone().setY(0).normalize().multiplyScalar(Math.cos(tilt)).addScaledVector(UP, Math.sin(tilt)).addScaledVector(E.r, turn).normalize();
      rod.root.position.copy(grip); rod.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(dirv, V(0, 0, 0), UP));
      rod.joints.forEach((j, i) => { j.rotation.x = bend * (0.25 + i / rod.joints.length) / rod.joints.length * 2; });
      rod.root.updateMatrixWorld(true); rod.end.getWorldPosition(tip); bob.scale.setScalar(clamp(0.28 + 0.1 * bob.position.distanceTo(E.at), 0.4, 1.5));
      arm.grip(grip, E.p(0.4, -0.55, 0.12), dirv, 0.013); const a = crank, knob = grip.clone().addScaledVector(dirv, 0.1).addScaledVector(E.r, -0.06).add(V(0, 0.035 * Math.sin(a), 0)).addScaledVector(E.f, 0.035 * Math.cos(a));
      left.set(knob, E.p(-0.38, -0.55, 0.16), 0.75, 0.3);
      const L = wire.geometry.attributes.position; for (let i = 0; i < 24; i++) { const k = i / 23; L.setXYZ(i, lerp(tip.x, bob.position.x, k), lerp(tip.y, bob.position.y, k) - slack * Math.sin(Math.PI * k), lerp(tip.z, bob.position.z, k)); } L.needsUpdate = true;
      for (const o of rings) { o.t += dt; const s = 0.1 + o.t * 0.7 * o.big; o.m.scale.set(s, 1, s); o.m.material.opacity = Math.max(0, 0.45 - o.t * 0.28); }
    };
    const hang = () => { bob.position.copy(tip).y -= 0.45; };
    hold(0.016); hang(); hold(0.016); yield* S.fade(0, 0.5);
    // The cast.
    S.hint(S.btn('go', 'Hold, then let go')); let held = 0;
    for (;;) { const dt = yield; E.aim(dt); if (input.held) held += dt; else if (held > 0.15) break; else held = 0; S.fill(held / 0.9); tilt = lerp(tilt, input.held ? 1.75 : 0.5, Math.min(1, dt * 6)); hold(dt); hang(); }
    S.hint(); sound.whip();
    const far = 8 + 6 * Math.min(1, held / 0.9); let spot = null;
    for (let t = 0; t < 0.16;) { const dt = yield; t += dt; tilt = lerp(1.6, 0.35, t / 0.16); hold(dt); hang(); }
    const s0 = bob.position.clone(), ex = me.x + Math.sin(E.yaw) * far, ez = me.z + Math.cos(E.yaw) * far; spot = V(ex, level, ez);
    for (let t = 0; t < 0.95;) { const dt = yield; t += dt; const k = Math.min(1, t / 0.95); bob.position.lerpVectors(s0, spot, k); bob.position.y += 3 * k * (1 - k) * 1.5; slack = 0.5 * k; hold(dt); }
    sound.plop(0.4); ripple(spot.x, spot.z);
    // The wait. Nothing hurries it. Two nibbles that are nothing, then one that isn't.
    let caught = false, first = true;
    while (!caught) {
      let w = first ? 4.5 + r() * 2 : 2 + r() * 2, nib = [w * 0.45, w * 0.75]; first = false; S.hint();
      for (let t = 0; t < w;) { const dt = yield; t += dt; E.aim(dt); slack = 0.35; bob.position.y = level + 0.012 * Math.sin(t * 2); if (nib.length && t > nib[0]) { nib.shift(); sound.plop(0.12); ripple(spot.x, spot.z, 0.5); bob.position.y -= 0.04; input.rumble(0, 0.25, 50); } bend *= 0.9; hold(dt); }
      sound.plop(0.7); sound.drag?.(); input.rumble(0.7, 0.5, 260); ripple(spot.x, spot.z, 1.5); S.hint(S.btn('go', 'Now'));
      for (let t = 0; t < 1.9 && !caught;) { const dt = yield; t += dt; bob.position.y = level - 0.12; slack = 0.02; bend = 0.9 + 0.3 * Math.sin(t * 20); hold(dt); caught = !!input.press; }
      bend = 0;
    }
    // In it comes: held, it's wound; let go, it takes a little line back.
    S.hint(S.btn('go', 'Hold to reel')); const fsh = fishMesh('largemouth', 14); let done = 0, click = 0; const start = spot.clone(), shore = V(me.x + Math.sin(E.yaw) * 1.9, level, me.z + Math.cos(E.yaw) * 1.9);
    for (let t = 0; done < 1;) {
      const dt = yield; t += dt; const pull = 0.5 + 0.5 * Math.sin(t * 2.1);
      done = Math.max(0, done + (input.held ? 0.21 * (1.15 - 0.5 * pull) : -0.05) * dt); S.fill(done); if (input.held) { crank -= dt * 11; if ((click -= dt) < 0) { click = 0.09; sound.tick(); } }
      tilt = lerp(tilt, 0.75 + 0.15 * pull, dt * 4); bend = 1.1 + 0.5 * pull; slack = 0.01; E.aim(dt, 0.4);
      bob.position.lerpVectors(start, shore, done); bob.position.addScaledVector(E.r, Math.sin(t * 1.4) * 1.1 * (1 - done)).y = level - 0.08; if (Math.random() < dt * 2.2) ripple(bob.position.x, bob.position.z, 0.8); if (Math.random() < dt * 0.4) sound.splash(); hold(dt);
    }
    S.hint(); sound.splash(); S.add(fsh);
    let lift = 0, wig = 0; const show = dt => { wig += dt; lift = Math.min(1, lift + dt / 1.1); bend = 0.7; tilt = lerp(tilt, 0.95, dt * 3); const goal = E.p(-0.1, -0.1, 1.05); bob.position.lerpVectors(shore, goal, smooth(lift)); fsh.position.copy(bob.position); fsh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(E.f.clone().multiplyScalar(-1), E.r, E.f.clone().multiplyScalar(-1).cross(E.r))); fsh.rotateX(0.2 * Math.sin(wig * 17) * Math.exp(-wig * 0.35)); fsh.rotateZ(0.5 + 0.35 * Math.sin(wig * 0.9)); fsh.position.y -= 0.22; hold(dt); };
    for (let t = 0; t < 1.7;) { const dt = yield; t += dt; E.pitch += (-0.1 - E.pitch) * dt * 3; show(dt); }
    S.say('Look at you.', 2); D.cat.q.headYaw = 0.6; for (let t = 0; t < 1.9;) { const dt = yield; t += dt; show(dt); }
    S.hint(S.btn('go', 'Let it go')); for (;;) { const dt = yield; show(dt); if (input.press) break; }
    S.hint(); bend = 0; const a = fsh.position.clone(), z = shore.clone().addScaledVector(E.f.clone().setY(0), 0.4);
    for (let t = 0; t < 0.55;) { const dt = yield; t += dt; const k = t / 0.55; fsh.position.lerpVectors(a, z, k); fsh.position.y = lerp(a.y, level - 0.1, k * k); fsh.rotateZ(-dt * 3); hold(dt); }
    fsh.visible = false; sound.splash(); ripple(z.x, z.z, 1.6); ripple(z.x, z.z, 0.9);
    S.par(S.fade(1, 1.4)); for (let t = 0; t < 1.45;) { const dt = yield; t += dt; hold(dt); }
  }
  let leant = 0;

  // ---- Cans on a log, and his friend. ----
  function* cans() {
    clock(13.7); S.dark = 1;
    const p = P.cans, way = D.wayTo(p, P.pond, 90), log = cansOnLog({ n: 5 }), lp = off(p, 5.4); for (const c of log.cans) c.scale.setScalar(1.7); S.add(at(log.root, { x: lp.x, z: lp.z, face: p.face })); log.root.position.y += 0.62; for (const q of [-0.5, 0.5]) { const s = off(p, 5.4, q), stump = solid([[C(0.13, 0.17, 0.86, 9), 0x6d4c33, 0, 0.2, 0], [C(0.125, 0.125, 0.01, 9), 0xc9a36c, 0, 0.632, 0]]); stump.position.set(s.x, log.root.position.y - 0.62, s.z); S.add(stump); } flying(); log.root.updateMatrixWorld(true);
    const his = off(p, 0.35, 1.25), pal = D.folk(TOWN.friend, his.x, his.z, p.face + 1.2, { rest: 3 });
    pal.tick = () => { if (!pal.shooting) pal.see([b.x, b.y + 1.5, b.z]); };
    S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way, name: 'Cans on a log', within: 8, during: dt => { if (!pal.waved && Math.hypot(b.x - his.x, b.z - his.z) < 40) { pal.waved = 1; pal.do('wave'); } } });
    let E, arm, left; const sl = slingshot(), theirs = slingshot();
    yield* off1({ ...p, bike: [-2.4, -2.2] }, () => {});
    // The shoes first.
    const q = pal.at(), fx = Math.sin(pal.want.face), fz = Math.cos(pal.want.face); D.host.near(true); S.look([q.x + fx * 0.95 + fz * 0.3, q.y + 0.24, q.z + fz * 0.95 - fx * 0.3], [q.x, q.y + 0.07, q.z], 40); yield* S.fade(0, 0.5);
    yield* S.shot([[q.x + fx * 0.95 + fz * 0.3, q.y + 0.24, q.z + fz * 0.95 - fx * 0.3], [q.x, q.y + 0.07, q.z], 40], [[q.x + fx * 2.2 + fz * 0.5, q.y + 1.5, q.z + fz * 2.2 - fx * 0.5], [q.x, q.y + 1.35, q.z], 46], 3.4);
    pal.want.talk = true; yield* S.line('You said it was a walk.', 1.9); pal.want.talk = false;
    yield* S.fade(1, 0.3);
    E = D.eyes({ ...p, pitch: -0.13, turn: [0.42, 0.28], speed: 0.75 }); arm = armed({ s: -1 }); left = armed({ s: 1 }); S.add(sl.root); S.add(theirs.root);
    const mark = document.createElement('div'); mark.style.cssText = 'position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#f7f1e3;opacity:.55'; S.root.append(mark); S.later(() => mark.remove());
    let draw = 0, snap = 0, t = 0, low = 0; const inv = new THREE.Matrix4(), stones = [], tins = log.cans.map(g => ({ g, up: true })), wp = V(0, 0, 0);
    const pose = dt => {
      t += dt; E.fov = lerp(54, 40, smooth(draw)); E.see(); const o = E.p(-0.03 + 0.003 * Math.sin(t * 1.9), -0.19 - 0.4 * low + 0.004 * Math.sin(t * 1.4), 0.52);
      sl.root.position.copy(o); sl.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(E.r.clone().multiplyScalar(-1), E.u, E.f)); sl.root.updateMatrixWorld(true);
      const back = E.p(lerp(0.035, 0.075, smooth(draw)), lerp(-0.1, -0.13, smooth(draw)) - 0.4 * low, lerp(0.49, 0.29, smooth(draw))); if (snap > 0) { snap -= dt; back.addScaledVector(E.f, 0.14 * Math.sin(snap * 60) * snap * 6); }
      sl.pull(sl.root.worldToLocal(back.clone())); sl.stone.visible = snap <= 0;
      left.grip(o.clone().addScaledVector(E.u, -0.045), E.p(-0.3, -0.5, 0.12), E.u, 0.015); arm.grip(back.clone().addScaledVector(E.f, -0.012), E.p(0.42, -0.3, 0.02), E.r.clone().multiplyScalar(-1).addScaledVector(E.u, 0.4), 0.006, 0.88);
    };
    const shoot = (from, dirv, v) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.012, 0), lam(0x9a9a96)); m.position.copy(from); S.add(m); stones.push({ m, v: dirv.clone().multiplyScalar(v), life: 2 }); sound.twang(); };
    const step = dt => {
      for (const s of stones) if (s.life > 0) for (let k = 0; k < 4 && s.life > 0; k++) {
        const h = dt / 4; s.life -= h; s.v.y -= 9.81 * h; s.m.position.addScaledVector(s.v, h);
        for (const c of tins) if (c.up) { c.g.getWorldPosition(wp).y += 0.1; const d = wp.clone().sub(s.m.position); if (Math.hypot(d.x, d.z) < 0.09 && Math.abs(d.y) < 0.13) { c.up = false; s.life = 0; s.m.visible = false; const w = c.g.getWorldPosition(V(0, 0, 0)), qq = c.g.getWorldQuaternion(new THREE.Quaternion()); S.add(c.g); c.g.position.copy(w); c.g.quaternion.copy(qq); fling({ g: c.g, v: V(s.v.x * 0.12, 2.6, s.v.z * 0.12), w: [14, 9], r: 0.058, flat: true, tink: () => sound.tone({ type: 'triangle', freq: 1500, to: 1100, len: 0.07, vol: 0.05 }) }); sound.clank?.(); sound.tone({ type: 'square', freq: 1900, to: 1500, len: 0.09, vol: 0.05 }); input.rumble(0.3, 0.6, 80); } }
        if (s.m.position.y < height(s.m.position.x, s.m.position.z)) s.life = 0;
      }
    };
    // His friend has a go now and then, and is not very good.
    let next = 5, goes = 0, aim = -1; pal.shooting = true; pal.want.face = p.face; pal.see(null);
    const palStep = dt => {
      const h = pal.hand(1, V(0, 0, 0)); theirs.root.position.copy(h).y += 0.04; theirs.root.rotation.y = pal.want.face; theirs.root.updateMatrixWorld(true);
      if (aim < 0) { theirs.pull(V(0, 0.06, -0.03)); theirs.stone.visible = false; if ((next -= dt) < 0) { aim = 0; pal.want.rest = 0; } return; }
      aim += dt; const k = smooth(aim / 1.3); pal.want.hands = [[-0.12, 1.42, lerp(0.42, 0.12, k)], [0.06, 1.4, 0.56]]; theirs.pull(theirs.root.worldToLocal(pal.hand(0, V(0, 0, 0)))); theirs.stone.visible = true;
      if (aim > 1.8) { goes++; const up = tins.filter(c => c.up), hit = goes === 3 && up.length > 1, to = (hit ? up[up.length - 1].g.getWorldPosition(V(0, 0, 0)).add(V(0, 0.06, 0)) : ground(lp.x + (goes % 2 ? 0.9 : -0.6), lp.z, goes % 2 ? 1.6 : 0.1)), from = theirs.root.position.clone().add(V(0, 0.12, 0)), d = to.sub(from), T = Math.hypot(d.x, d.z) / 24; d.y += 4.905 * T * T; shoot(from, d.normalize(), 24.2); aim = -1; next = 4.5 + goes; pal.want.hands = null; pal.want.rest = 3; S.par((function* () { yield* S.wait(0.6); if (hit) { pal.do('cheer'); S.say('Did you see that?', 1.7); } else if (goes === 1) S.say('That was the wind.', 1.7); else if (goes > 3 && goes % 2) pal.do('shrug'); })()); }
    };
    pose(0.016); yield* S.fade(0, 0.5);
    const words = () => S.hint(`${S.btn('stick', 'Aim')} &nbsp; ${S.btn('go', 'Hold, then let go')}`); words();
    let shots = 0, idle = 0;
    while (tins.some(c => c.up)) {
      const dt = yield; E.aim(dt, 1 - 0.45 * draw); if ((idle += dt) > 9 && shots > 1) { idle = -Infinity; words(); }   // stood there with some left: the words again
      if (input.held && snap <= 0) draw = Math.min(1, draw + dt / 0.6);
      else if (draw > 0.25) {
        // It goes where the dot is. Near enough to a tin and it leans to it.
        const from = E.p(0, -0.02, 0.5), aimAt = E.f.clone(); let best = Math.min(0.16, 0.035 + 0.006 * Math.max(0, shots - 5)); for (const c of tins) if (c.up) { c.g.getWorldPosition(wp).y += 0.1; const d = wp.clone().sub(E.at).normalize(), a = d.angleTo(E.f); if (a < best) { best = a; aimAt.copy(d); } }
        const v = 14 + 14 * draw, to = E.at.clone().addScaledVector(aimAt, 5.4), d = to.sub(from), T = Math.hypot(d.x, d.z) / 28; d.y += 4.905 * T * T; shoot(from, d.normalize(), v); idle = 0; if (++shots === 2) S.hint(); draw = 0; snap = 0.28; input.rumble(0.1, 0.5, 60);
      } else draw = Math.max(0, draw - dt * 4);
      pose(dt); step(dt); palStep(dt);
    }
    S.hint(); mark.remove(); pal.want.hands = null; pal.want.rest = 3; pal.shooting = false;
    S.par((function* () { for (;;) { const dt = yield; draw = Math.max(0, draw - dt * 3); low = Math.min(1, low + dt * 1.6); const g = pal.at(), w = Math.min(1, dt * 2.6); E.yaw += wrap(Math.atan2(g.x - E.at.x, g.z - E.at.z) - E.yaw) * w; E.pitch += (0 - E.pitch) * w; pose(dt); step(dt); theirs.root.visible = false; } })());
    pal.want.face = D.toward(his.x, his.z, p.x, p.z); yield* S.wait(1.1);
    pal.want.talk = true; yield* S.line('What now?', 1.3); pal.want.talk = false; yield* S.wait(0.7); yield* S.fade(1, 0.6);
  }

  // ---- The hang glider. ----
  function* glide() {
    clock(14.8); S.dark = 1;
    const p = P.launch, way = D.wayTo(p, P.cans, 60), wing = gliderMesh([0xe8742c, 0xf2c14e]); S.add(wing);
    const s = Math.sin(p.face), c = Math.cos(p.face), by = off(p, -3.5, 2.6), pal = D.folk(TOWN.friend, by.x, by.z, p.face + 2, { rest: 1 });
    const rest = off(p, 0); wing.position.copy(rest).y += 1.35; wing.rotation.set(0.14, p.face, 0, 'YXZ');
    pal.tick = () => { if (!pal.run) pal.see([b.x, b.y + 1.5, b.z]); };
    S.par(S.fade(0, 0.8)); yield* D.rideTo({ way, name: 'The glider', within: 8 });
    yield* S.fade(1, 0.45); D.hush(); D.show('none');
    const me = D.folk(HIS, rest.x, rest.z, p.face), pilot = createPilot(HIS), still = new THREE.Matrix4(), body = { roll: 0, pitch: 0, up: 0 }; pilot.group.visible = false; wing.add(pilot.group); S.later(() => pilot.dispose());
    let x = rest.x, z = rest.z, v = 0, t = 0; const cam = V(0, 0, 0), aim = V(0, 0, 0); let set = false;
    const view = (dt, px, py, pz, h, back, up, fov) => { const gx = px - Math.sin(h) * back, gz = pz - Math.cos(h) * back, gy = Math.max(py + up, height(gx, gz) + 0.9), k = set ? 1 - Math.exp(-dt * 2.6) : 1; cam.set(lerp(cam.x, gx, k), lerp(cam.y, gy, k), lerp(cam.z, gz, k)); const w = set ? 1 - Math.exp(-dt * 6) : 1; aim.set(lerp(aim.x, px + Math.sin(h) * 9, w), lerp(aim.y, py + 0.2, w), lerp(aim.z, pz + Math.cos(h) * 9, w)); set = true; D.host.near(false); S.look(cam, aim, fov); };
    const carry = () => { const y = height(x, z), slope = Math.atan2(height(x + s, z + c) - height(x - s, z - c), 2); me.want.x = x; me.want.z = z; me.want.face = p.face; me.want.hands = [[-0.33, 1.28, 0.22], [0.33, 1.28, 0.22]]; wing.position.set(x, y + 2.18, z); wing.rotation.set(-slope * 0.35 - 0.06 + 0.02 * Math.sin(t * 14) * Math.min(1, v), p.face, 0.012 * Math.sin(t * 7) * v, 'YXZ'); };
    carry(); view(0.016, x, height(x, z) + 1.6, z, p.face, 7.2, 1.5, 60); yield* S.fade(0, 0.6);
    pal.want.talk = true; yield* S.line('And you just run?', 1.6); pal.want.talk = false; yield* S.line('You just run.', 1.4);
    // Held, he runs; and the hill goes away from under him.
    S.hint(S.btn('go', 'Hold to run')); let step1 = 0, ran = 0;
    for (;;) {
      const dt = yield; t += dt; v = clamp(v + (input.held ? 3.1 : -5) * dt, 0, 8.4); x += s * v * dt; z += c * v * dt; ran += v * dt; carry(); S.fill(v / 8.4);
      if (v > 0.5 && (step1 -= v * dt) < 0) { step1 = 1.15; sound.footstep('grass', true); }
      if (v > 2.5 && !pal.run) { pal.run = 1; pal.see(null); S.par((function* () { const goal = off(p, 13, 3.2); pal.do('wave'); S.par((function* () { yield* S.wait(1.9); pal.do('wave'); })()); yield* pal.walk(goal.x, goal.z, 4.3); pal.want.face = p.face; for (;;) { pal.do('wave'); pal.see([x, fy, z]); yield* S.wait(1.9); } })()); }
      b.x = x; b.z = z; view(dt, x, height(x, z) + 1.6, z, p.face, 7.2, 1.5, 60 + v);
      if (v > 7.6 && ran > 11 || ran > 26) break;
    }
    S.hint(); sound.whoosh(); me.g.visible = false; pilot.group.visible = true; let fy = height(x, z) + 1;
    const g = createGlide(x, z, height(x, z) + 1.25, p.face), land = p.land, half = D.world.HALF, seat = V(0, 0, 0), wind = [0, 0], pose = { ...b }; g.vy = Math.max(g.vy ?? 0, 0.4); g.v = Math.max(g.v, 10.5);
    let fl = 0, said = 0, bank = 0, hum = 0, ending = false;
    S.hint(S.btn('stick', 'Fly')); D.show('stand');
    for (;;) {
      const dt = yield; fl += dt;
      let roll = input.stick.x, pitch = clamp(input.stick.y, -1, 1); if (fl < 1.4) { roll *= 0.2; pitch = 0; }
      const high = g.y - height(g.x, g.z); if (high < 14 && fl < 6) pitch = Math.max(pitch, 0);
      const off0 = wrap(g.heading - p.face); if (fl < 14 && Math.abs(off0) > 1) roll = off0 > 0 ? Math.max(roll, 0.35) : Math.min(roll, -0.35);   // not straight back into the hill
      if (land && fl > 40 && Math.abs(roll) < 0.1) { const to = wrap(D.toward(g.x, g.z, land.x, land.z) - g.heading); roll = clamp(-to * 0.8, -0.35, 0.35); }   // left to itself it finds its own way there
      stepGlide(g, dt, { pitch, roll }, wind, height, half, () => (fl < 25 && high < 45 ? 0.75 : 0.1)); x = g.x; z = g.z; fy = g.y;
      wing.position.set(g.x, g.y + 1.2, g.z); const nose = -0.04 - 0.008 * (g.v - 10) + g.path * 0.9; wing.rotation.set(-nose, g.heading, g.bank, 'YXZ'); {
        // Off his feet: the legs trail, he swings back and lies out flat, a hand at a time down to the bar; and upright again to land.
        const w = 1 - Math.exp(-dt * 5); body.roll += (clamp(roll, -1, 1) - body.roll) * w; body.pitch += (pitch - body.pitch) * w; body.up += ((fl > 8 && high < 7 ? 1 : 0) - body.up) * Math.min(1, dt * 1.6);
        const lie = prone(pilot.k, { roll: body.roll, pitch: body.pitch, t: fl, v: g.v }), P1 = fl < 2.2 ? between(trailing(pilot.k, fl), lie, Math.min(1, swungBack(fl))) : lie, d = handsDown(fl).map(q => q * (1 - smooth(body.up)));
        pilot.pose(between(P1, standing(pilot.k), smooth(body.up), 0.08), { wing: still, down: d, dt });
      }
      // The bike slung underneath, swinging a little behind the turns.
      bank += (g.bank - bank) * Math.min(1, dt * 1.6); wing.updateMatrixWorld(true); seat.set(-0.2 * bank, -1.62, 0.02).applyMatrix4(wing.matrixWorld);
      Object.assign(pose, { heading: g.heading, lean: bank * 0.8, pitch: nose * 0.5, vx: 0, vz: 0, steer: 0, onStand: false, grounded: true }); poseBike(D.bare, pose, false, dt); D.bare.position.copy(seat); D.bare.rotation.set(-nose * 0.5, g.heading, bank * 0.9, 'YXZ');
      b.x = g.x; b.z = g.z; b.y = g.y;
      if (fl > 6) S.hint(); if ((hum -= dt) < 0) { hum = 0.5; sound.tone({ type: 'sine', freq: 240 + g.v * 14, len: 0.9, vol: 0.02 + 0.002 * g.v, noise: 1 }); }
      // At first the camera looks back at the hill getting smaller, with somebody on it.
      const over = fl < 7 ? smooth((fl - 1) / 1.5) * (1 - smooth((fl - 5) / 2)) : 0;
      if (over > 0.5) { D.host.near(false); const h = g.heading, e = [g.x + Math.sin(h) * 6.2 + Math.cos(h) * 1.5, g.y + 1.1, g.z + Math.cos(h) * 6.2 - Math.sin(h) * 1.5]; S.look(e, [lerp(g.x, pal.want.x, 0.45), lerp(g.y + 0.6, pal.want.y + 1, 0.45), lerp(g.z, pal.want.z, 0.45)], 58); set = false; }
      else view(dt, g.x, g.y + 1, g.z, g.heading, 8.6, 2.3, 62);
      if (fl > 16 && !said) { said = 1; S.say('Ha.', 1.6); }
      // Down among trees, or long enough: it goes dark while he is still flying.
      if (!ending && (fl > 92 || fl > 9 && g.y - height(g.x, g.z) < 15 && D.world.TREES.some(q => Math.hypot(q[0] - g.x - Math.sin(g.heading) * 18, q[1] - g.z - Math.cos(g.heading) * 18) < 17))) { ending = true; S.par(S.fade(1, 0.9)); }
      if (g.landed || ending && S.dark >= 0.99) break;
    }
    if (g.landed && !ending) { sound.land(0.35); input.rumble(0.4, 0.3, 160); let v2 = g.v * 0.7; S.par(S.fade(1, 1.1)); for (let q = 0; q < 1.15;) { const dt = yield; q += dt; v2 *= Math.exp(-dt * 1.8); g.x += Math.sin(g.heading) * v2 * dt; g.z += Math.cos(g.heading) * v2 * dt; wing.position.set(g.x, height(g.x, g.z) + 2.2, g.z); wing.rotation.x = -0.1; D.bare.position.set(g.x, height(g.x, g.z) + 0.02, g.z); view(dt, g.x, height(g.x, g.z) + 1.4, g.z, g.heading, 8.6, 2.3, 62); } }
    else yield* S.fade(1, 0.3);
    D.show('none');
  }

  // ---- A sandwich. ----
  function* sandwich() {
    clock(16.2); S.dark = 1;
    const p = P.sandwich, E = D.eyes({ ...p, h: 0.92, pitch: -0.2, fov: 64, turn: [1.5, 0.6], speed: 1 }); D.park(p, 2.6, -2.4, 1.9);
    b.x = p.x; b.z = p.z;
    const sw = makeSandwich(), [one, two] = sw.halves, wrapper = sw.root, arm = armed({ s: -1 }), left = armed({ s: 1 }), lap = off(p, 0.62, 0.02, 0.06); S.add(wrapper); wrapper.position.copy(lap); wrapper.rotation.y = p.face + 0.3;
    const sit = off(p, 1.35, 1.25), pal = D.folk(TOWN.friend, sit.x, sit.z, p.face - 0.5, { squat: 1 });
    const cs = off(p, 1.25, -0.72); D.catSit(cs.x, cs.z, p.face + 2.4);
    // His legs, out in front of him on the grass.
    const legs = new THREE.Group(), jean = 0x5b7fa8, skin = 0xe0b090; for (const q of [-1, 1]) legs.add(solid([[C(0.075, 0.09, 0.44, 12), jean, q * 0.11, 0.13, 0.3, Math.PI / 2 - 0.1], [C(0.045, 0.06, 0.4, 12), skin, q * 0.125, 0.1, 0.72, Math.PI / 2 + 0.06], [C(0.047, 0.047, 0.12, 12), 0xf2efe6, q * 0.13, 0.075, 0.9, Math.PI / 2 + 0.06], [B(0.1, 0.24, 0.1), 0x23262b, q * 0.14, 0.15, 1.02, -0.18]])); S.add(at(legs, p));
    let t = 0, bites = 0, busy = 0, up = 0; const shapes = [1, 0.78, 0.52, 0.27], base = one.scale.clone();
    const held = dt => {
      t += dt; E.aim(dt); E.see(); up += ((busy > 0 ? 1 : 0) - up) * Math.min(1, dt * 6); busy -= dt;
      const eating = bites < 8; const h = eating ? (bites < 4 ? one : two) : null;
      for (const q of [arm, left]) if (!h) q.hide();
      if (h) { const g = E.p(0.03, lerp(-0.17, -0.1, up) + 0.004 * Math.sin(t * 1.6), lerp(0.44, 0.26, up)); if (h.parent !== scene) S.add(h); h.position.copy(g); h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(E.r, E.f.clone().multiplyScalar(-1), E.u)); h.rotateX(0.35); const k = shapes[bites % 4]; h.scale.set(base.x * (0.55 + 0.45 * k), base.y, base.z * k); arm.set(E.p(0.1, lerp(-0.2, -0.125, up), lerp(0.44, 0.26, up)), E.p(0.36, -0.5, 0.16), 0.55, 0.2); left.set(E.p(-0.05, lerp(-0.2, -0.125, up), lerp(0.44, 0.26, up)), E.p(-0.36, -0.5, 0.16), 0.55, 0.2); }
    };
    held(0.016); yield* S.fade(0, 1);
    const eat = function* () { busy = 0.55; yield* S.wait(0.42); bites++; sound.tone({ type: 'triangle', freq: 320, len: 0.07, vol: 0.07, noise: 1 }); sound.tone({ type: 'triangle', freq: 240, at: 0.16, len: 0.06, vol: 0.05, noise: 1 }); };
    S.par((function* () { for (;;) held(yield); })());
    // Nothing to learn. A bite when he wants one; the cat gets a corner; his friend goes before dark.
    let left1 = false; const words = () => S.hint(S.btn('go', bites < 8 ? 'Bite' : 'Get up, whenever')); words();
    S.par((function* () {
      yield* S.wait(7); pal.see([E.at.x, E.at.y, E.at.z]); pal.want.talk = true; yield* S.line('Good sandwich.', 1.6); pal.want.talk = false; yield* S.wait(0.6); yield* S.line('Yeah.', 1.2); pal.see(null);
      yield* S.until(() => bites >= 7, 9); D.cat.q.headDown = 0.8; yield* S.until(() => bites >= 8, 2.4); D.cat.q.headDown = 0;
      yield* S.until(() => bites >= 3, 30); clock(16.8); pal.want.squat = 0; yield* S.wait(1.1); pal.see([E.at.x, E.at.y, E.at.z]); pal.want.talk = true; yield* S.line('I’m heading home. It gets dark.', 2.2); pal.want.talk = false; yield* S.line('It does do that.', 1.7);
      pal.do('wave'); yield* S.wait(1.5); pal.see(null); const go = off(p, -4, 9), on = off(p, -22, 24); left1 = true; yield* pal.walk(go.x, go.z, 1.35); yield* pal.walk(on.x, on.z, 1.35); pal.g.visible = false;
    })());
    for (;;) { yield* S.press(bites < 8 ? 'Bite' : 'Get up, whenever'); if (bites >= 8) break; yield* eat(); yield* S.wait(0.25); if (bites >= 8) yield* S.until(() => left1, 40); }   // nobody gets up on a friend who is saying goodbye
    yield* S.fade(1, 1.2);
  }

  return [['disc', disc], ['kendama', kendama], ['bird', bird], ['fish', fish], ['cans', cans], ['glide', glide], ['sandwich', sandwich]].map(([id, run]) => ({ id, run }));
}
