// Chapter 6 of Second Best Day Ever, "I wish you could do this in the game": five things lie about his room, deep in winter. He picks one up, plays with
// it, types a line, and goes to learn it at the outpost where it lives, in the weather it wants. In any order. The things are ch6things.js, the outposts
// ch6posts.js. Small things slip from one world to the other and nobody says a word about it. What was decided is in docs/story.md.
import * as THREE from 'three';
import { THINGS } from './ch6things.js';
import { posts, thereIs } from './ch6posts.js';
import { solid, C, B, theCat, meow, squeak, gate, fence } from './props.js';
import { TOWN, MADE } from './cast.js';
import { HIS } from './home.js';
import { cast } from './statues.js';
import { note, noted } from './save.js';

const JANUARY = 10.5, IDS = Object.keys(THINGS), STEP = { x: 80.1, z: -17.9, face: -0.9 };
const left = () => IDS.filter(id => !noted(`did-${id}`));
export const start = (D, step) => step === 'smoke' ? STEP : step === 'over' ? D.P.bench : D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, ease, height, input, sound, clock } = D, post = posts(D);

  // ---- One round: his room, a thing, a line, and out. nth: 0 to 4. A day of each: light, then dark, then light. ----
  function* round(nth) {
    const todo = left(); if (!todo.length) return;
    // What is on his screen when he picks the controller up: the gate, over there.
    let pick = null; S.dark = 1; D.sky('fair'); D.host.month(4.5); clock(10); const g = P.gate, y = height(g.x, g.z); D.place(g.x - 1.6, g.z - 1.7, g.face + 2.1); D.show('stand'); D.pose(false, 0.02); yield* S.wait(0.3);
    const picture = yield* D.picture([g.x - 4.6, y + 1.7, g.z - 6.4], [g.x + 0.6, y + 1.5, g.z + 4], 52);
    yield* D.home(function* (H) { pick = yield* choose(H, todo, nth, picture); }, { night: nth % 2 === 1, windows: 0xe8b060, friend: { note: nth > 2 ? 'i fixed\nthe gate' : null, shoes: ['out', 'both', 'in', 'both', 'out'][nth], lamp: nth === 1 } });
    if (!pick) return;
    yield* post[pick]();
    note(`did-${pick}`);
  }

  function* choose(H, todo, nth, picture) {
    const { S: s, V: v } = H, eye = v(-0.93, 1.22, -0.86), cat = theCat(), out = {}; s.add(cat.root);
    const fill = new THREE.PointLight(0xfff0dc, nth % 2 ? 1.6 : 4, 7, 1.2); fill.position.set(0.5, 2.2, 0.5); s.add(fill);   // the ceiling's
    let t = 0, seen = null, walk = 0; cat.at(0.45, 0, 0.62, -2.4);
    s.par((function* () { for (;;) { const dt = yield; t += dt; const p = cat.root.position; if (seen) { const a = Math.atan2(seen.x - p.x, seen.z - p.z) - cat.root.rotation.y, to = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(a), Math.cos(a)))); cat.q.headYaw += (to - cat.q.headYaw) * Math.min(1, dt * 3.5); } cat.step(dt, walk, t); } })());
    for (const id of todo) { const q = THINGS[id], o = out[id] = s.add(q.make()); o.position.set(...q.at); o.rotation.set(...q.turn); if (q.hang) { const line = s.add(solid([[C(0.0012, 0.0012, 1, 4).translate(0, 0.5, 0), 0xeeeae0]])); line.position.set(...q.at); line.scale.y = 2.5 - q.at[1]; o.line = line; } }
    s.par((function* () { for (;;) { yield; for (const id of todo) if (THINGS[id].hang && !out[id].held) out[id].rotation.y = THINGS[id].turn[1] + 0.35 * Math.sin(t * 0.45); } })());
    // The cap: it was in the street, over there. It is on the desk by the beer. He puts it in his pocket.
    const { l, beer } = H.deskThings(); l.screen.draw({ lines: [], typing: '' });
    let i = 0; const aim = v(...THINGS[todo[0]].at), to = aim.clone(); let fov = 52, want = THINGS[todo[0]].see;
    s.look(eye, [-0.9, 1.5, -2], 46); s.dark = 1; yield* s.fade(0, 0.9);
    // What it is like out, then what there is in here.
    yield* s.shot([eye, [-0.9, 1.5, -2], 46], [eye, [-0.9, 1.46, -2], 45], nth ? 1.5 : 2.6);
    if (nth === 2) { const cap = s.add(solid([[C(0.0135, 0.016, 0.006, 21), 0xc9362b, 0, 0.003, 0], [C(0.009, 0.009, 0.0065, 16), 0xf2e6c8, 0, 0.0032, 0]])); cap.position.set(-1.16, H.top, -1.43); yield* pocket(H, eye, cap); }
    const turn = function* (from, dest, f0, f1, secs) { for (let q = 0; q < secs;) { q += yield; const k = ease(q / secs), d = from.clone().sub(eye).normalize().lerp(dest.clone().sub(eye).normalize(), k), n = Math.hypot(d.x, d.z) || 1e-3; if (n < 0.3) { d.x += 0.5 * (1 - n); } aim.copy(eye).add(d); s.look(eye, aim, lerp(f0, f1, k)); } };
    yield* turn(v(-0.9, 1.46, -2), v(...THINGS[todo[0]].at), 45, want, 1.5); seen = v(...THINGS[todo[0]].at);
    let was = 0, hinted = ''; D.drag.x = 0;
    for (;;) {
      yield;
      const go = Math.abs(input2(H).x) > 0.5 ? Math.sign(input2(H).x) : 0, slid = H.input.using === 'touch' && Math.abs(D.drag.x) > 46 ? -Math.sign(D.drag.x) : 0, dir = slid || (go && go !== was ? go : 0); was = go;
      const words = `${todo.length > 1 ? `<b>${H.input.using === 'touch' ? 'Swipe' : H.input.word('stick')}</b>Look &nbsp; ` : ''}${s.btn('go', 'Pick it up')}`; if (words !== hinted) s.hint(hinted = words);
      if (dir && todo.length > 1) { const a = v(...THINGS[todo[i]].at), f0 = THINGS[todo[i]].see; i = (i + dir + todo.length) % todo.length; seen = v(...THINGS[todo[i]].at); s.hint(hinted = ''); H.input.done(); yield* turn(a, seen, f0, THINGS[todo[i]].see, 0.75); D.drag.x = 0; continue; }
      if (H.input.press) break;
    }
    s.hint(); const id = todo[i], q = THINGS[id], o = out[id];
    yield* take(H, id, o, eye, cat);
    // And then the line. The cat has something to look at, in the second one and in the wet one.
    s.dark = 1; o.removeFromParent(); o.line?.removeFromParent(); l.root.removeFromParent(); beer.removeFromParent(); s.clean(); s.add(cat.root); t = 0; seen = null; walk = 0;
    s.par((function* () { for (;;) { const dt = yield; t += dt; cat.step(dt, walk, t); } })());
    if (id === 'lure') { cat.at(-0.47, H.top, -1.78, 0.5); cat.q.headYaw = 0; wet(H, cat); }
    else if (nth && !noted('crossed')) { note('crossed'); D.crossing = true; cat.at(-0.06, H.top, -1.62, -1.57); past(H, cat, w => { walk = w; }); }
    else cat.at(0.45, 0, 0.62, -2.4);
    yield* H.prompt(q.line, { wait: id === 'lure' ? 7 : 3.2, screen: { picture } });
    return id;
  }
  const input2 = H => H.input.stick.x ? H.input.stick : H.input.look;

  // A hand comes in and has it, and he plays with it a moment.
  function* take(H, id, o, eye, cat) {
    const { S: s, V: v } = H, q = THINGS[id], arm = s.arm({ s: 1 }), f = v(...q.at).sub(eye).setY(0).normalize(), pitch = -0.1; f.y = pitch; f.normalize();
    const r = v(-f.z, 0, f.x).normalize(), u = r.clone().cross(f), near = q.near ?? 0.44, from = o.position.clone(), q0 = o.quaternion.clone(), face = Math.atan2(-f.x, -f.z);
    const heldAt = eye.clone().addScaledVector(f, near).addScaledVector(u, -(q.low ?? 0.1)).addScaledVector(r, 0.02), e = new THREE.Euler(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), off = [0, 0, 0, 0, 0, 0]; let k = 0, loose = false, rest = heldAt.clone(), gone = false;
    o.held = true; H.sound.swish?.(0.2);
    const shoulder = eye.clone().addScaledVector(r, -0.34).addScaledVector(u, -0.52).addScaledVector(f, 0.06), g = v(0, 0, 0), ax = v(0, 0, 0);
    const pose = () => {
      const p = v(0, 0, 0).lerpVectors(from, heldAt, ease(k)); p.addScaledVector(r, off[0]).addScaledVector(u, off[1]).addScaledVector(f, off[2]);
      if (!gone) { o.position.copy(p); qb.setFromEuler(e.set(q.hold[0] + off[3], q.hold[1] + off[4] + face, q.hold[2] + off[5], 'YXZ')); o.quaternion.copy(qa.slerpQuaternions(q0, qb, ease(k))); o.updateMatrixWorld(); }
      if (!loose) { g.copy(q.grip[0]).applyMatrix4(o.matrixWorld); ax.copy(q.grip[1]).transformDirection(o.matrixWorld); rest.copy(g); }
      const el = shoulder.clone().lerp(rest, 0.25); el.y = q.over ? rest.y - 0.02 : Math.min(el.y, rest.y - 0.1); arm.grip(rest, el, ax, q.grip[2], loose ? 0.25 : q.grip[3]);
    };
    s.par((function* () { for (;;) { yield; pose(); } })());
    const look0 = v(...q.at), look1 = eye.clone().addScaledVector(f, 1).addScaledVector(u, -0.1);
    yield* s.shot([eye, look0, q.see], [eye, look1, 46], 0.12);
    for (let t = 0; t < 0.75;) { t += yield; k = Math.min(1, t / 0.75); s.look(eye, look0.clone().sub(eye).normalize().lerp(look1.clone().sub(eye).normalize(), ease(k)).add(eye), lerp(q.see, 46, ease(k))); }
    o.line && (o.line.visible = false);
    const put = (x, y, z, a, b, c, free = false) => { off[0] = x; off[1] = y; off[2] = z; off[3] = a; off[4] = b; off[5] = c; loose = free; };
    yield* s.wait(0.5);
    if (q.play) yield* q.play({ H, put, cat });
    else {
      // The glider goes round the room on its own. Everybody watches it.
      for (let t = 0; t < 0.5;) { t += yield; put(0.02, 0.03, -0.12 * ease(t / 0.5), 0, 0, 0); }
      H.sound.whoosh?.(); loose = gone = true; const a = o.position.clone(), path = new THREE.CatmullRomCurve3([a, a.clone().addScaledVector(f, 0.7).setY(1.55), v(1.5, 1.85, 0.4), v(1.55, 1.75, 1.3), v(0.4, 1.7, 1.55), v(-1.0, 1.35, 1.35), v(-1.75, 0.62, 0.75)]), d = v(0, 0, 0), at = v(0, 0, 0), sight = look1.clone();
      for (let t = 0; t < 3.3;) { const dt = yield; t += dt; const w = Math.min(1, t / 3.3), w2 = 1 - (1 - w) ** 1.25; path.getPointAt(w2, at); path.getTangentAt(Math.min(0.999, w2), d); o.position.copy(at); o.position.y += 0.015 * Math.sin(t * 7); const h = Math.atan2(d.x, d.z); path.getTangentAt(Math.min(0.999, w2 + 0.05), d); const bank = Math.atan2(d.x, d.z) - h; o.rotation.set(-d.y * 0.7 + 0.04 * Math.sin(t * 5), h, -Math.max(-0.7, Math.min(0.7, Math.atan2(Math.sin(bank), Math.cos(bank)) * 2.2)), 'YXZ');
        rest.y -= dt * 0.2; sight.lerp(at, Math.min(1, dt * 7)); s.look(eye, sight, 50); const p = cat.root.position; cat.q.headYaw = Math.max(-1.3, Math.min(1.3, Math.atan2(Math.sin(Math.atan2(at.x - p.x, at.z - p.z) - cat.root.rotation.y), Math.cos(Math.atan2(at.x - p.x, at.z - p.z) - cat.root.rotation.y)))); }
      H.sound.tock?.(); yield* s.wait(0.9);
    }
    yield* s.fade(1, 0.45);
  }
  // The bottle cap, looked at, and into the pocket.
  function* pocket(H, eye, cap) {
    const { S: s, V: v } = H, arm = s.arm({ s: 1 }), c = cap.position.clone(); arm.hide();
    yield* s.shot([eye, [-0.9, 1.46, -2], 45], [eye, c, 24], 1.2); yield* s.wait(0.5); yield* s.press('Pick it up');
    for (let t = 0; t < 2;) { t += yield; const a = ease(t / 0.55), b = ease((t - 0.7) / 0.6), d = ease((t - 1.45) / 0.5), p = c.clone().add(v(0, 0.02 + 0.25 * (1 - a), 0.05 * (1 - a))).lerp(v(-1.0, 1.08, -1.18), b).lerp(v(-1.25, 0.6, -0.75), d); if (t > 0.55) { cap.position.copy(p); cap.rotation.x = 1.1 * b; } arm.grip(p, v(p.x - 0.18, p.y - 0.16, p.z + 0.26), v(0.9, 0.15, -0.35), 0.012, 0.8); s.look(eye, c.clone().lerp(p, 0.4), 24 + 16 * b); }
    H.sound.tock?.(); arm.root.visible = cap.visible = false; note('cap', 'pocket'); yield* s.shot([eye, c, 40], [eye, [-0.9, 1.46, -2], 45], 0.7);
  }
  // He typed rain. The snow outside the window turns to it. Only the cat sees.
  function wet(H, cat) {
    H.S.par(cupAway(H));
    const { S: s, V: v } = H; let sent = false, k = 0; const was = H.sound.clack; H.sound.clack = (...a) => { sent = true; was.apply(H.sound, a); }; s.later(() => { H.sound.clack = was; });
    let snow = null; H.R.G.traverse(o => { if (o.isPoints) snow = o; });
    const n = 700, p = new Float32Array(n * 6), at = Array.from({ length: n }, () => [-7 + Math.random() * 11, Math.random() * 5, -2.3 - Math.random() ** 1.5 * 10]), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xc6d2e2, transparent: true, opacity: 0, depthWrite: false }), rain = s.add(new THREE.LineSegments(geo, mat)); rain.frustumCulled = false;
    // On the glass: drops that run.
    const drop = new THREE.MeshBasicMaterial({ color: 0xe6eef8, transparent: true, opacity: 0 }), runs = Array.from({ length: 26 }, () => { const o = s.add(new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.03), drop)); o.position.set(-1.55 + 1.3 * Math.random(), 1 + 1.03 * Math.random(), -2.055); o.v = 0.05 + 0.3 * Math.random(); return o; });
    s.par((function* () { yield* s.until(() => sent); yield* s.wait(1.1); for (let q = 0; q < 1;) { q += yield; cat.q.headYaw = 0; cat.root.rotation.y = lerp(0.5, 2.7, ease(q)); } })());
    s.par((function* () { yield* s.until(() => sent); yield* s.wait(1.9); for (let tick = 0; ;) { const dt = yield; k = Math.min(1, k + dt / 3); mat.opacity = 0.5 * k; drop.opacity = 0.55 * k; if (snow) { snow.material.opacity = 1 - k; snow.position.y -= dt * 2.5 * k; if (snow.position.y < -2) snow.position.y = 0; }
      at.forEach((a, i) => { a[1] -= dt * 6.5; if (a[1] < -0.1) a[1] += 5; p.set([a[0], a[1], a[2], a[0] + 0.01, a[1] + 0.16, a[2]], i * 6); }); geo.attributes.position.needsUpdate = true;
      for (const o of runs) { o.position.y -= dt * o.v * (0.6 + 0.4 * Math.sin(o.position.y * 40)); if (o.position.y < 0.98) o.position.y = 2.03; }
      if ((tick -= dt) < 0) { tick = 0.05 + Math.random() * 0.12; H.sound.tone({ type: 'sine', freq: 1500 + 1500 * Math.random(), len: 0.02, vol: 0.004 * k, noise: 0.9 }); } } })());
  }
  // The mug, out of the cat's way.
  function* cupAway(H) { for (let i = 0; i < 2; i++) yield; for (const o of H.scene.children) if (Math.abs(o.position.x + 0.42) < 0.01 && Math.abs(o.position.z + 1.82) < 0.01) o.position.set(-0.24, o.position.y, -1.78); }
  // Along the desk behind the screen, just before he plays. D.crossing has it come out the other side.
  function past(H, cat, go) {
    const { S: s } = H; s.par(cupAway(H)); s.par((function* () { yield* s.until(() => /Play/.test(s.el.hint.textContent) && s.el.hint.style.opacity > 0); 
      for (let x = -0.06; x > -1.5;) { const dt = yield; go(0.42); x -= 0.42 * dt; cat.at(x, H.top, lerp(-1.62, -1.9, ease((-0.06 - x) / 0.4)), -1.57); } go(0); cat.root.visible = false; })());
  }

  // ---- The back step at night, in the snow. He hasn't got it on him. ----
  function* smoke() {
    if (left().length > 2) return;
    D.host.month(JANUARY); D.sky('snow', { wind: 2 }); clock(18.4); S.dark = 1;
    const p = STEP, floor = height(84, -23.3) + 0.5, F = D.folk({ kit: { ...HIS.kit, top: 'flannel-red', over: 'none', bottoms: 'jeans-rolled', shoes: 'boots', head: 'beanie' }, look: HIS.look }, p.x, p.z + 0.1, p.face, { sit: 1, seat: 0.02, feet: [-0.42, 0.5] }); F.y = F.want.y = floor; cast(F);
    D.catSit(p.x + 0.55, p.z - 0.15, p.face + 0.3); D.cat.root.position.y = floor;
    const smoke = solid([[C(0.006, 0.006, 0.085, 8).rotateX(Math.PI / 2), 0xf4efe2, 0, 0, 0.0425]]), tip = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 6), new THREE.MeshBasicMaterial({ color: 0x3a2a22 })); tip.position.z = 0.087; smoke.add(tip); S.add(smoke);
    const w = [p.x + Math.sin(p.face + 0.25) * 30, floor + 1.2, p.z + Math.cos(p.face + 0.25) * 30], lap = [[-0.2, 0.2, 0.36], [0.14, 0.16, 0.34]], mouth = [0.05, 0.73, 0.29]; F.want.hands = [lap[0], lap[1]]; F.see(w);
    const s1 = Math.sin(p.face), c1 = Math.cos(p.face), at = (x, y, z) => [p.x + x * c1 + z * s1, floor + y, p.z - x * s1 + z * c1];
    // One light: the window's on him, then the match, then the street's.
    const glow = S.add(new THREE.PointLight(0xffc48a, 3, 7, 1.4)), lamp = { away: false, back() { glow.position.set(...at(1.1, 1.5, 1.7)); glow.intensity = 3; glow.distance = 7; } };
    let lit = 0, inHand = true; const a = V(0, 0, 0);
    const puffs = Array.from({ length: 16 }, () => { const o = S.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0, depthWrite: false }))); o.t = 9; return o; });
    const breathe = n => { for (let i = 0; i < n; i++) { const o = puffs.find(q => q.t > 2.6); if (!o) return; o.t = -i * 0.07; o.from = F.g.localToWorld(V(0, 0.75, 0.17)); } };
    S.par((function* () { for (;;) { const dt = yield; F.hand(1, a); smoke.visible = inHand; smoke.position.copy(a).add(V(s1 * 0.05, 0.035, c1 * 0.05)); smoke.rotation.set(0.15, p.face - 0.6, 0, 'YXZ'); tip.material.color.setHex(lit ? 0xff7a2a : 0x3a2a22);
      for (const o of puffs) { o.t += dt; if (o.t < 0 || o.t > 2.6) { o.material.opacity = 0; continue; } const k = o.t / 2.6; o.position.set(o.from.x + s1 * (0.1 + 0.5 * k ** 0.6), o.from.y + 0.35 * k, o.from.z + c1 * (0.1 + 0.5 * k ** 0.6)); o.scale.setScalar(1 + 4 * k); o.material.opacity = 0.3 * (1 - k) * Math.min(1, o.t * 5); } } })());
    const move = function* (to, secs) { const f = F.want.hands[1]; for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs); F.want.hands = [F.want.hands[0], f.map((q, i) => lerp(q, to[i], k))]; } };
    lamp.back(); S.wide(true); S.look(at(1.5, 1.0, 2.6), at(0.1, 0.62, 0), 34); S.par(S.fade(0, 1.2)); S.par(S.shot([at(1.5, 1.0, 2.6), at(0.1, 0.62, 0), 34], [at(1.2, 0.95, 2.35), at(0.1, 0.62, 0), 32], 9));
    yield* S.wait(1.8); yield* move(mouth, 0.7); yield* S.wait(0.5);
    // One pocket, then the other. Then the first one again.
    inHand = false; const put = S.add(smoke.clone()); put.position.copy(F.g.localToWorld(V(0.02, 0.765, 0.125))); put.rotation.set(0.15, p.face - 0.45, 0, 'YXZ'); put.visible = true;
    for (const [x, y, z] of [[0.2, 0.08, 0.04], [-0.08, 0.42, 0.18], [0.2, 0.08, 0.04]]) { yield* move([x, y, z], 0.45); sound.tone({ type: 'sine', freq: 140, to: 90, len: 0.08, vol: 0.02, noise: 0.8 }); yield* S.wait(0.35); }
    F.see(at(0.3, 0.0, 0.5)); yield* S.wait(1); note('lighter', 'gone'); yield* S.fade(1, 0.5);
    // The matches from the kitchen.
    F.see(w); const m = solid([[B(0.003, 0.003, 0.05), 0xe0c890, 0, 0, 0.025]]), flame = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.05, 10), new THREE.MeshBasicMaterial({ color: 0xffc050 })); S.add(m); S.add(flame); flame.visible = false; put.visible = true; let burn = 0;
    S.par((function* () { for (let t = 0; ;) { t += yield; F.hand(1, a); m.position.copy(a).add(V(s1 * 0.04, 0.04, c1 * 0.04)); m.rotation.set(-0.6, p.face + 2.6, 0, 'YXZ'); flame.position.copy(m.position).add(V(-s1 * 0.03, 0.05, -c1 * 0.03)); flame.scale.setScalar(burn * (0.9 + 0.15 * Math.sin(t * 23))); if (burn) { glow.position.copy(flame.position).add(V(s1 * 0.12, 0.05, c1 * 0.12)); glow.intensity = 0.7 + burn * (0.5 + 0.1 * Math.sin(t * 19)); } else if (!lamp.away) lamp.back(); } })());
    F.want.hands = [[-0.16, 0.36, 0.33], [0.06, 0.5, 0.33]]; yield* S.wait(0.3); const c = [at(0.5, 0.86, 1.25), at(0, 0.74, 0.05), 32]; S.par(S.shot(c, [at(0.38, 0.85, 1.15), at(0, 0.74, 0.05), 32], 6)); yield* S.fade(0, 0.5);
    yield* S.wait(0.5); sound.tone({ type: 'sine', freq: 900, to: 2600, len: 0.3, vol: 0.02, noise: 1 }); flame.visible = true; for (let t = 0; t < 0.25;) { t += yield; burn = Math.min(1, t * 4); }
    yield* move([0.02, 0.69, 0.32], 0.7); yield* S.wait(0.6); lit = 1; put.children[0] && put.traverse(o => { if (o.material?.color && o.geometry.type === 'SphereGeometry') o.material = tip.material; }); yield* S.wait(0.3);
    burn = 0; flame.visible = m.visible = false; yield* move(mouth, 0.4); put.visible = false; inHand = true; yield* move([0.17, 0.32, 0.36], 0.8); breathe(9); yield* S.wait(0.8);
    // Somebody comes in at the gate he has fixed.
    yield* S.fade(1, 0.4); const G = P.gate, gy = height(G.x, G.z), g = gate(), pal = D.folk({ ...TOWN.friend, kit: { ...TOWN.friend.kit, head: 'none', bottoms: 'jeans-rolled', shoes: 'boots' } }, G.x + 0.1, G.z - 4.2, 0); g.root.position.set(G.x, gy - 0.02, G.z); S.add(g.root);
    for (const x of [G.x - 4.1, G.x + 0.7]) S.add(fence(3.4)).position.set(x, gy - 0.02, G.z);
    lamp.away = true; glow.position.set(G.x + 1.6, gy + 2.6, G.z + 1.4); glow.intensity = 5; glow.distance = 9;
    const far = [[G.x + 2.5, gy + 1.35, G.z + 4.4], [G.x, gy + 0.85, G.z], 40]; S.look(...far); S.par(S.shot(far, [[G.x + 2.3, gy + 1.35, G.z + 4.1], [G.x, gy + 0.85, G.z + 0.3], 40], 6)); S.par(S.fade(0, 0.4));
    yield* pal.walk(G.x + 0.1, G.z - 0.75, 1.3); S.par((function* () { for (let t = 0; t < 1.1;) { t += yield; g.open(-ease(t / 1.1)); } })()); squeak(sound, 1); yield* S.wait(0.75); squeak(sound, 0.72); S.par(pal.walk(G.x - 0.1, G.z + 5.5, 1.3)); yield* S.wait(1.1);
    // He stops, and looks at it.
    S.par((function* () { for (let t = 0; t < 1.6;) { t += yield; g.open(-1 + ease(t / 1.6)); } })()); squeak(sound, 0.86, 0.02); yield* S.wait(1.9); lamp.away = false; lamp.back();
    yield* S.fade(1, 0.4); F.see(w); S.look(at(1.2, 0.95, 2.35), at(0.1, 0.62, 0), 32); yield* S.fade(0, 0.4); meow(sound, 0.03); yield* move(mouth, 0.8); yield* S.wait(0.8); yield* move([0.17, 0.32, 0.36], 0.8); breathe(9); yield* S.wait(1.6); meow(sound, 0.04); yield* S.wait(1.2); yield* S.fade(1, 1.2); S.wide(false);
  }

  // ---- The bench he mended. All five, and an evening. ----
  function* over() {
    D.host.month(4.5); D.sky('fair', { wind: 4 }); clock(18.7); S.dark = 1; const p = P.bench, y = height(p.x, p.z), sit = { sit: 1, seat: 0.49, feet: [0, 0.42] }, side = [Math.cos(p.face), -Math.sin(p.face)], on = d => [p.x + side[0] * d, p.z + side[1] * d];
    const him = D.folk(HIS, ...on(0.5), p.face, sit), murph = D.folk(MADE.murph, ...on(-0.5), p.face, sit), way = [p.x + Math.sin(p.face) * 60, y + 3, p.z + Math.cos(p.face) * 60]; him.see(way); murph.see(way); D.b.x = p.x; D.b.z = p.z; thereIs(D, 'bench'); thereIs(D, 'lighter');
    D.catSit(p.x + 1.3, p.z + 0.7, p.face); const f = (a, l, up) => [p.x + Math.sin(p.face) * a + side[0] * l, y + up, p.z + Math.cos(p.face) * a + side[1] * l];
    S.wide(true); S.par(S.fade(0, 1)); yield* S.shot([f(4.6, 1.9, 1.25), f(0, -0.05, 0.85), 34], [f(4.1, 1.5, 1.2), f(0, -0.05, 0.85), 34], 4);
    murph.see(him.at().add(V(0, 1.2, 0))); yield* S.line('What did you do yesterday?', 1.9); him.see(murph.at().add(V(0, 1.3, 0))); yield* S.wait(0.7); yield* S.line('Everything.', 1.4); yield* S.wait(1.3);
    yield* S.line('Who with?', 1.6); him.see(way); yield* S.wait(3.2); murph.see(way);
    yield* S.shot([f(-3.6, 0.4, 1.7), f(6, 0, 0.7), 44], [f(-4.8, 0.4, 2.1), f(6, 0, 0.8), 44], 5.5); yield* S.fade(1, 1.6); S.wide(false);
  }

  return [['one', () => round(0)], ['two', () => round(1)], ['three', () => round(2)], ['smoke', smoke], ['four', () => round(3)], ['five', () => round(4)], ['over', over]].map(([id, run]) => ({ id, run }));
}
