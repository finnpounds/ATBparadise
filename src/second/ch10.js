// Chapter ten of Second Best Day Ever: the power cut. The best night the game has had, one storm in both worlds, the dark coming up the street, and
// then he is on the bike. The ride home, the window, and the morning after are in ch10ride.js. Nobody explains any of it, there is no music from the
// first lightning to the end, and what crosses over (one bike track in the snow) gets no remark.
import * as THREE from 'three';
import { PLAYERS, TOWN, PLAIN } from './cast.js';
import { person, live } from '../peopleMesh.js';
import { theCat, laptop, solid, B, C, dice } from './props.js';
import { STORM, snowfall, howl, bolt, between } from './storm.js';
import { rideHome } from './ch10ride.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), GREEN = 0x7be08a;

// Everybody in what they could find to put on. The ones with no name on the street are from somewhere else.
const COATS = ['detroit-jacket', 'mackinaw', 'hoodie-grey', 'sherpa-trucker', 'puffer-vest', 'hoodie-navy', 'chore-coat', 'trucker-jacket'];
export const warm = (who, i = 0) => ({ ...who, kit: { ...who.kit, over: COATS[i % COATS.length], hands: 'mittens', ...(i % 3 === 1 ? { carry: 'scarf' } : {}), ...(/shorts|jorts/.test(who.kit.bottoms) ? { bottoms: 'jeans-rolled' } : {}) } });
const EXTRA = [['soup', 176, 'short', 'dark', 2], ['two_left_feet', 170, 'bun', 'auburn', 1], ['halfwheel', 188, 'buzz', 'black', 5], ['probably_dave', 179, 'curly', 'brown', 2], ['snacks', 163, 'long', 'black', 4], ['lost_glove', 172, 'shaggy', 'blond', 1], ['tall_order', 156, 'short', 'auburn', 3], ['mossy', 181, 'afro', 'black', 6]]
  .map(([name, height, hair, hairColor, skin]) => ({ name, kit: PLAIN, look: { ...PLAYERS.wrongshoes.look, beard: 'none', height, hair, hairColor, skin } }));
export const CROWD = Object.fromEntries([...Object.values(PLAYERS), ...EXTRA].map((p, i) => [p.name, { ...warm(p, i), name: p.name }]));

// A line of points and how far along it: at(meters, to its left) gives { x, z, face }.
export function along(line) {
  const far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return { line, far, length: far.at(-1), at(s, left = 0) { let i = 1; while (i < line.length - 1 && far[i] < s) i++; const [a, b] = [line[i - 1], line[i]], k = (s - far[i - 1]) / ((far[i] - far[i - 1]) || 1), face = Math.atan2(b[0] - a[0], b[1] - a[1]); return { x: lerp(a[0], b[0], k) + Math.cos(face) * left, z: lerp(a[1], b[1], k) - Math.sin(face) * left, face }; } };
}
// Logs, flames and light: a fire to stand round. step(t, k): how high it burns.
export function campfire() {
  const r = dice(8), out = [[C(0.75, 0.75, 0.02, 14), 0x2b2724, 0, 0.01, 0]], root = new THREE.Group(), licks = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = 0.16 + r() * 0.05; out.push([new THREE.IcosahedronGeometry(q, 0), [0x8b8780, 0x77746f, 0x9a948a][i % 3], 0.78 * Math.sin(a), q * 0.4, 0.78 * Math.cos(a), r() * 3, r() * 3, 0]); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; out.push([C(0.05, 0.06, 0.85, 7), i % 2 ? 0x5d4030 : 0x4a3428, 0.2 * Math.sin(a), 0.33, 0.2 * Math.cos(a), -0.62 * Math.cos(a), 0, 0.62 * Math.sin(a)]); }
  root.add(solid(out));
  for (const [c, r0, h, o] of [[0xff6a14, 0.27, 1.2, 0], [0xff8a24, 0.2, 1, 0.12], [0xffa531, 0.18, 0.9, 0.13], [0xffd070, 0.12, 0.62, 0.04]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(r0, h, 7).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(o * Math.sin(licks.length * 2.4), 0.08, o * Math.cos(licks.length * 2.4)); licks.push(m); root.add(m); }
  return { root, step(t, k = 1) { licks.forEach((m, i) => { m.visible = k > 0.02; const w = k * (0.85 + 0.18 * Math.sin(t * 8.3 + i * 1.9)); m.scale.set(w, k * (0.8 + 0.22 * Math.sin(t * (10 + i * 1.7)) + 0.1 * Math.sin(t * 5.1 + i)), w); m.rotation.y = t * (0.7 + i * 0.13); }); } };
}

// The lost glove (glove.js) in this chapter: on the windowsill at home; in the snow by his gate in the game, while he's there.
export const SILL = [-1.42, 0.958, -1.93, 1.35];

export function steps(D) {
  const { S, P, sound, host, height, ground, toward } = D, way = along(D.wayTo(P.crowd));
  D.forecast = undefined; D.stopped?.clear();      // chapter nine's: the phone box is right again, and every lift turns

  // ---- The best night it has ever had. Free: the fire up on the hill, everybody there, and nobody in a hurry. It begins to snow. ----
  function* night() {
    S.dark = 1; const go = way.at(1); D.place(go.x, go.z, go.face); D.sky('high', { wind: 3 });
    const f = way.at(31, -7.5), at = ground(f.x, f.z), F = campfire(), who = {}; F.root.position.copy(at); S.add(F.root);
    let t = 0, snow = 0, coming = false, sit = false;      // sit: that is the one thing on the button by the fire, once it's time
    const flakes = snowfall(D.scene, { n: 1600 }); S.later(() => flakes.root.removeFromParent());
    S.par((function* () { for (;;) { const dt = yield; t += dt; F.step(t); host.fire([at.x, at.y + 0.7, at.z, 1]); if (coming) snow = Math.min(0.75, snow + dt / 60); flakes.step(dt, D.camera.position, snow); } })());
    const stand = (name, a, r, more) => { const x = f.x + r * Math.sin(a), z = f.z + r * Math.cos(a), g = D.folk(CROWD[name], x, z, a + Math.PI, more); g.tag(name); who[name] = g; return g; };
    ['hedge', 'onTime_44', 'soup', 'quiet_please', 'halfwheel', 'snacks', 'Guest 7', 'two_left_feet', 'mossy'].forEach((n, i) => stand(n, i * 0.62 + 0.4, 2.5 + (i % 3) * 0.4, { rest: i % 4 }));
    S.par((function* () { const g = Object.values(who); for (let i = 0; ; i++) { yield* S.wait(1.3 + Math.random() * 1.6); const a = g[i * 5 % g.length], b = g[(i * 5 + 1 + i % 3) % g.length]; if (a === b) continue; a.see(b.at().setY(b.want.y + 1.55)); b.see(a.at().setY(a.want.y + 1.55)); b.want.talk = false; a.want.talk = true; yield* S.wait(1.8); a.want.talk = false; if (i % 2) b.do(i % 4 === 1 ? 'laugh' : 'nod'); } })());
    // Two of them throwing snowballs, over and over, and one going round and round on a bike.
    const pit = way.at(56, 6), A = D.folk(CROWD.lost_glove, pit.x - 3, pit.z, Math.PI / 2), Z = D.folk(CROWD.tall_order, pit.x + 3, pit.z, -Math.PI / 2), ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 1), new THREE.MeshLambertMaterial({ color: 0xf6f9fd })); A.tag('lost_glove'); Z.tag('tall_order'); S.add(ball);
    S.par((function* () { for (let i = 0; ; i++) { const a = i % 2 ? Z : A, b = i % 2 ? A : Z, p = V(0, 0, 0), q = b.at().setY(b.want.y + 1.2); a.do('cheer'); yield* S.wait(0.5); a.hand(0, p); for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.5); ball.position.lerpVectors(p, q, k).y += 3 * k * (1 - k); } ball.position.y = -99; b.do('laugh'); yield* S.wait(1.4); } })());
    const kid = way.at(40, 2.6), K = D.folk(CROWD.kenlord9000, kid.x, kid.z, kid.face + 2); K.tag('kenlord9000');
    const lines = {
      hedge: ["I had a mortar and pestle in my hand all day and I was thinking about that second berm.", "Is it always this many people?"], onTime_44: ["Nineteen of us. I counted. You count, in my line of work."],
      quiet_please: ["I'm reading. I just like the fire."], 'Guest 7': ['No fishing in this.', "I like it, though."], halfwheel: ['Whoever does the snow, well done.'],
    };
    for (const [n, l] of Object.entries(lines)) S.par((function* () { for (let i = 0; ; i++) { yield* D.taken(() => sit ? null : who[n].at(), `talk to ${n}`, 2.6); yield* D.talk(who[n], l[i % l.length]); } })());
    let raced = 0;
    S.par((function* () { for (;;) { yield* D.taken(() => K.g.visible && K.at(), 'race kenlord9000 to the gondola', 3); yield* race(K); raced++; } })());
    function* race(K) {
      yield* D.talk(K, raced ? 'Again. Again, again.' : "First to the gondola. I'll give you a start. No I won't.");
      const R = D.cyclist(CROWD.kenlord9000); K.g.visible = false; S.later(() => R.g.removeFromParent()); const [s0, s1] = [42, 212]; R.go(way.line.slice(way.far.findIndex(q => q > s0), way.far.findIndex(q => q > s1)), { v: 7.4 }); D.goal('First to the gondola', way.at(s1));
      const end = way.at(s1); let you = 0; while (!R.stopped && !you) { yield; if (Math.hypot(D.me().x - end.x, D.me().z - end.z) < 9) you = 1; }
      S.say(you ? "kenlord9000: That's not fair, you're old. You've had more practice." : 'kenlord9000: I WON. I won. Did you see? I won.'); yield* S.wait(4); D.goal(coming ? 'Sit down by the fire' : 'The fire up on the hill', at);
      S.drop(R.g); K.want.x = kid.x; K.want.z = kid.z; K.g.visible = true;
    }
    yield* D.free(function* () {
      D.goal('The fire up on the hill', at); yield* D.reach(at, 14);
      yield* S.line('hedge: There he is.'); yield* S.wait(2.5);
      coming = true; D.sky('snow', { wind: STORM.wind * 0.5, from: STORM.to + Math.PI, ease: true });      // nobody asked for it
      yield* S.wait(3); who.snacks.see(V(f.x, at.y + 9, f.z)); yield* S.line('snacks: Oh, nice.');
      sit = true; D.goal('Sit down by the fire', at); yield* D.taken(() => at, 'sit down by the fire', 6); D.goal(null);
      yield* D.talk(who.hedge, ['hedge: Nobody ever logs off when it snows.', 'hedge: You ever notice that?']); yield* S.wait(2);
    }, { hour: 19.8, month: STORM.month });
  }

  // ---- The cut. His desk, the street and the faces in one go, each a straight cut from the last. ----
  function* cut() {
    const pole = P.pole, own = window.ownTown, home = own?.at(P.home.x, P.home.z);
    // The street as it will be seen: every house up, everybody in it playing.
    D.place(P.gate.x + 6, P.gate.z, 0); D.b.x = 70; D.b.z = -38; host.updateTiles(70, -38); host.clock(STORM.hour); host.month(STORM.month); D.sky('snow', { wind: STORM.wind, from: STORM.to + Math.PI });
    const street = own ? [...own.houses.values()].filter(h => Math.abs(h.b.z + 22) < 34 && h.b.x > -110 && h.b.x < 130) : [], on = (h, mode) => { own.hold(h); h.windows.forEach((w, i) => w.set(mode === 'green' ? i % 3 === 2 ? 'dark' : 'green' : 'dark')); if (mode === 'dark') h.g.userData.night?.(0); };
    for (const h of street) on(h, 'green');
    S.later(() => { for (const h of street) { own.hold(h, false); h.g.userData.night?.(1); } });
    const barn = new Set(); D.scene.traverse(o => { if (o.material?.emissive?.getHex() === 0xffb55a) barn.add(o.material); }); for (const m of barn) m.emissive.setHex(0); S.later(() => { for (const m of barn) m.emissive.setHex(0xffb55a); });      // (the plainer buildings: nobody in them)
    const lamps = k => { for (const g of [...(own?.pieces.lampposts ?? []), ...(own?.pieces.streetLamp ?? [])]) g.userData.night?.(k); }; S.later(() => lamps(1));
    const flash = new THREE.PointLight(0xd8dcff, 0, 0, 0), flakes = snowfall(D.scene); flash.position.set(100, 70, -70); D.scene.add(flash);      // (the world's shaders know one sun: a second one of its kind won't do)
    S.later(() => { flash.removeFromParent(); flakes.root.removeFromParent(); });
    yield* D.home(function* (H) { yield* indoors(H, { street, on, lamps, flash, flakes, pole, home }); }, { season: 'winter', night: true, windows: GREEN, friend: { shoes: 'in', door: 1 }, glove: SILL });
    S.dark = 1;
  }
  function* indoors(H, { street, on, lamps, flash, flakes, pole, home }) {
    const { S, top, sound, R, scene } = H, G = between(D, H), wind = howl(sound), rnd = dice(4); let blow = 0.55, t = 0, hit = 0;
    // The same storm past the glass: the same flakes, the same slant.
    R.G.traverse(o => { if (o.isPoints) o.visible = false; });
    const out = snowfall(scene, { n: 2600, at: V(-1, 1.6, -7.3), box: [6, 4.2, 5], size: 0.085 }), far = neighbours(scene, rnd), bang = new THREE.DirectionalLight(0xd8dcff, 0); bang.position.set(-3, 6, -14); S.add(bang); S.add(bang.target);
    const { l, cup } = H.deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), cat = theCat(); S.add(cat.root); cat.root.scale.setScalar(0.88); cup.position.set(-1.4, top, -1.86);
    const cable = S.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(CABLE), 60, 0.0035, 5), new THREE.MeshLambertMaterial({ color: 0x2a2c30 })));
    cable.castShadow = true; S.add(solid([[B(0.075, 0.115, 0.008), 0xf4eedf, -0.16, 0.34, -1.99], [B(0.03, 0.03, 0.024), 0x2a2c30, -0.16, 0.325, -1.976]]));
    let catV = 0, paw = 0; const hand0 = V(-0.67, top + 0.077, -1.385), C0 = V(-0.3, top, -1.72);
    cat.at(C0.x, C0.y, C0.z, -2.2); cat.q.lie = 1;
    S.par((function* () { for (;;) {
      const dt = yield; t += dt; wind(dt, blow, G.out ? 1 : 2.1); out.step(dt, null, 1); if (!G.out && t < 14) G.air(dt);      // (the woods put on their winter a few trees at a time)
      flakes.step(dt, D.camera.position, 1);
      hit = Math.max(0, hit - dt * 5.5); const f = hit * (0.75 + 0.25 * Math.sin(t * 90)); flash.intensity = 7 * f; bang.intensity = 5 * f;
      cat.step(dt, catV, t); reachPaw(cat, paw, hand0);
      cast.set(V(-0.7, top + 0.045, -1.43), V(-0.555, top + 0.04, -1.14), 0.28 + 0.04 * Math.sin(t * 0.9) - 0.1 * paw, 1); G.step(dt);
    } })());
    const strike = (near, d = 0) => { hit = 1; sound.thunder(d, near); };
    // At the desk, late, still building. The wind is on the glass and he doesn't look up.
    const lines = ['more lights in the trees', 'let everybody in'], last = "make it feel like you're really th";
    l.screen.draw({ lines, typing: '' }); arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27));
    S.dark = 1; const a = S.par(S.shot([[-0.35, 1.62, 0.15], [-0.9, 1.15, -1.9], 50], [[-0.72, 1.36, -0.72], [-0.86, 0.95, -1.75], 46], 6)); yield* S.fade(0, 1.6);
    yield* S.wait(1.4); strike(0.12, 2.4); yield* S.join(a);
    S.par(S.shot([[-0.72, 1.36, -0.72], [-0.86, 0.95, -1.75], 46], H.TYPE, 2.4));
    S.par((function* () { yield* S.wait(1.2); cat.q.headYaw = -0.4; })());
    yield* H.typeLine(l, arm, last, { lines }, false);
    // The cat gets up, comes along the desk, steps onto the keys, and puts a paw on his cast.
    S.par(S.shot([H.TYPE[0], H.TYPE[1], H.TYPE[2]], [[-1.02, 1.16, -0.86], [-0.68, 0.89, -1.62], 40], 3.2)); arm.set(V(-1.24, top + 0.035, -1.45), V(-1.24, top + 0.05, -1.15), 0.3, 1);
    for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 1.6); cat.q.lie = 1 - k; cat.root.rotation.y = lerp(-2.2, -1.36, k); }
    const p0 = C0.clone(), p1 = V(-0.53, top, -1.565); catV = 0.4;
    for (let k = 0; k < 1;) { const was = k; k = Math.min(1, k + (yield) / 1.3); cat.root.position.lerpVectors(p0, p1, k); if (was < 0.62 && k >= 0.62 || was < 0.9 && k >= 0.9) { sound.click(); sound.click(); } }
    catV = 0; yield* S.wait(0.7); cat.q.headYaw = 0.75; cat.q.headDown = 0.25;
    for (; paw < 1;) paw = Math.min(1, paw + (yield) * 1.7);
    yield* S.wait(1.5); cat.q.headYaw = -0.55; cat.q.headDown = -0.1; yield* S.wait(0.7);                     // it looks at the window

    // Outside. The pole.
    const { camera } = D, foot = ground(pole.x, pole.z), tip = foot.clone().add(V(0, 8.2, 0));
    G.world(true); blow = 1; D.S.look(foot.clone().add(V(-17, 2.6, 7.5)), foot.clone().add(V(4, 7.2, 0)), 52); yield* S.wait(1.5);
    const B1 = bolt(tip.clone().add(V(26, 120, 30)), tip, { wide: 0.3, forks: 7, rand: dice(23) }), sparks = burst(tip); D.scene.add(B1, sparks.root); S.later(() => { B1.removeFromParent(); sparks.root.removeFromParent(); });
    strike(1); D.input.rumble(1, 1, 400);
    for (let q = 0; q < 1.7;) { const dt = yield; q += dt; B1.material.opacity = q < 0.07 ? 1 : q < 0.11 ? 0.15 : Math.max(0, 1 - (q - 0.11) / 0.32); sparks.step(dt); }
    B1.visible = false;

    // One house at a time.
    G.world(false); const sets = faces(scene), clunk = () => { sound.thunk(); sound.tone({ type: 'sine', freq: 60, to: 34, len: 0.5, vol: 0.12 }); }; blow = 0.35;
    const hemi = H.hemi.intensity, sun = H.sun.intensity, lamp = H.lamp.intensity; H.hemi.intensity = 0.1; H.sun.intensity = 0;
    for (const s of sets) {
      s.show(true); S.par(S.shot([s.from, s.to, s.fov], [s.from.clone().lerp(s.to, 0.06), s.to, s.fov], 4, false));
      S.par((function* () { while (s.g.visible) s.step(yield); })());
      yield* S.wait(s.lit); s.off(); clunk(); yield* S.wait(1.15); s.show(false);
    }
    // And from the street: the dark coming up it, house by house, to the last one.
    G.world(true); blow = 0.9; const eye = ground(108, -39.5, 6.2), aim = ground(40, -31.5, 2.4), list = street.filter(h => h !== home).sort((a, b) => a.b.x - b.b.x);
    let k = 0; S.par((function* () { for (;;) { D.S.look(eye.clone().add(V(-1.6 * k, -0.5 * k, 0)), aim.clone().lerp(ground(82, -25, 2.2), smooth((k - 3.4) / 3.2)), 47); k += yield; } })()); yield* S.wait(1);
    for (const [i, h] of list.entries()) { on(h, 'dark'); sound.tone({ type: 'sine', freq: 62 + i * 3, to: 36, len: 0.35, vol: 0.03 + 0.09 * i / list.length }); if (i === 4) lamps(0); yield* S.wait(0.42 - 0.012 * i); }
    yield* S.wait(1.6);

    // His is the last one on.
    G.world(false); H.hemi.intensity = hemi; H.sun.intensity = sun; H.lamp.intensity = lamp; blow = 0.5; far.all(false);
    S.par(S.shot([[-0.9, 1.0, -0.9], [-0.55, 0.84, -1.68], 42], [[-0.84, 0.95, -1.04], [-0.55, 0.82, -1.66], 38], 5)); cat.q.headYaw = -0.55;
    yield* S.wait(2.3); cat.q.headYaw = 0.3; cat.q.headDown = 0.3; yield* S.wait(0.35);
    H.lamp.intensity = 0; l.face.visible = false; H.hemi.intensity = hemi * 0.5; clunk(); far.all(false); yield* S.wait(0.42);
    // It comes in along the wire: to the cat, and from the cat to him.
    const curve = new THREE.CatmullRomCurve3(CABLE), blue = new THREE.PointLight(0x7db4ff, 0, 2.4, 1.6), bead = new THREE.Mesh(new THREE.IcosahedronGeometry(0.007, 1), new THREE.MeshBasicMaterial({ color: 0xcfe4ff, toneMapped: false })); S.add(blue); S.add(bead);
    let arc = null; const spark = (a, b, w = 0.004) => { arc?.removeFromParent(); arc = S.add(bolt(a, b, { wide: w, forks: 2, steps: 9, color: 0x9cc6ff })); }, buzz = () => sound.tone({ type: 'sawtooth', freq: 1900 + 900 * Math.random(), len: 0.025, vol: 0.03, noise: Math.random() < 0.6 });
    for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 2.6); const p = curve.getPoint(k * 0.62); bead.position.copy(p); blue.position.copy(p).y += 0.04; blue.intensity = 0.8; spark(p, curve.getPoint(Math.min(1, k * 0.62 + 0.05)).add(V(0, 0.02 * Math.random(), 0))); buzz(); }
    const back = V(-0.47, top + 0.17, -1.665), hand = V(-0.7, top + 0.1, -1.43), from = curve.getPoint(0.62); bead.visible = false;
    cat.q.tail = 1.2; for (let q = 0; q < 0.14;) { q += yield; spark(from, back, 0.006); blue.position.copy(back); blue.intensity = 2.2; buzz(); }
    for (let q = 0; q < 0.2;) { q += yield; spark(back, hand, 0.008); blue.position.copy(hand).y += 0.05; blue.intensity = 4; buzz(); }
    D.input.rumble(0.6, 1, 120); S.dark = 1; arc.removeFromParent(); sound.snap(); blow = 0.7;
    yield* S.wait(2.6);
  }

  return [{ id: 'night', run: night }, { id: 'cut', run: cut }, ...rideHome(D, { way, along })];
}

// One front paw of the cat lifted, k 0 to 1, and laid on something: at, in the room.
const rest = new THREE.Quaternion(), laid = new THREE.Quaternion(), DOWN = V(0, -1, 0);
export function reachPaw(cat, k, at) {
  const leg = cat.root.getObjectByName('leg0'); leg.rotation.y = leg.rotation.z = 0; if (k <= 0) return;
  cat.root.updateMatrixWorld(true); const d = leg.parent.worldToLocal(at.clone().add(V(0, 0.07 * Math.sin(Math.PI * Math.min(1, k)), 0))).sub(leg.position), len = d.length();
  rest.copy(leg.quaternion); laid.setFromUnitVectors(DOWN, d.normalize()); leg.quaternion.slerpQuaternions(rest, laid, smooth(k)); leg.scale.y = lerp(leg.scale.y, len / 0.15, smooth(k));
}
// The lead from the plug up over the back of the desk and along it to the laptop, under where the cat sits.
const CABLE = [V(-0.16, 0.33, -1.965), V(-0.14, 0.5, -1.95), V(-0.13, 0.7, -1.96), V(-0.18, 0.752, -1.9), V(-0.34, 0.746, -1.76), V(-0.5, 0.746, -1.69), V(-0.63, 0.746, -1.735), V(-0.765, 0.75, -1.72)];

// Houses over the way, past his garden: their windows green, and gone.
function neighbours(scene, r) {
  const glow = new THREE.MeshBasicMaterial({ color: GREEN, fog: false }), out = [], root = new THREE.Group();
  for (const [x, z, w, c] of [[-4.4, -21, 5.2, 0x7a8798], [3.6, -24, 6, 0x87828a], [-12.5, -27, 5.6, 0x74838c]]) {
    out.push([B(w, 3, 4.4), c, x, 1.4, z], [C(0.05, w * 0.74, 1.9, 4).rotateY(Math.PI / 4).scale(1, 1, 0.8), 0xc9d3e4, x, 3.8, z]);
    for (const s of [-1, 1]) for (const y of [1.35]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.95), glow); m.position.set(x + s * w * 0.25, y + r() * 0.1, z + 2.22); root.add(m); }
  }
  root.add(solid(out, false)); scene.add(root);
  return { root, all(on) { glow.color.setHex(on ? GREEN : 0x141a24); } };
}
// Sparks off the top of the pole, falling and going out.
function burst(at) {
  const n = 90, p = new Float32Array(n * 3), v = Array.from({ length: n }, () => V((Math.random() - 0.5) * 7, Math.random() * 5.5, (Math.random() - 0.5) * 7)), geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)), root = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd9a0, size: 0.09, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  for (let i = 0; i < n; i++) p.set([at.x, at.y, at.z], i * 3); root.frustumCulled = false; let t = 0;
  return { root, step(dt) { t += dt; v.forEach((q, i) => { q.y -= 9.8 * dt; p[i * 3] += q.x * dt; p[i * 3 + 1] += q.y * dt; p[i * 3 + 2] += q.z * dt; }); geo.attributes.position.needsUpdate = true; root.material.opacity = Math.max(0, 1 - t / 1.5); } };
}

// Three rooms, each a corner of one with somebody's face lit green by what they are looking at: the driver at the kitchen table, the pharmacist up in bed, the kid
// under a blanket. They stand a long way under his floor, where nothing else is.
function faces(scene) {
  const set = (x, who, { lit, from, to, fov, screen, props, step, want = {}, wall }) => {
    const g = new THREE.Group(), man = person(who), glow = new THREE.PointLight(0xb4f7bd, 1.5, 4, 1.5), night = new THREE.PointLight(0x7f96c8, 0.75, 6, 1.4); g.position.set(x, -60, 0); g.visible = false;
    glow.position.copy(screen.clone().add(V(0, 0.12, -0.16))); night.position.set(1.4, 2.2, 1.2);
    const l = laptop(); l.screen.draw({ square: 2 }); l.root.position.copy(screen); l.root.rotation.y = Math.PI;
    g.add(man, glow, night, l.root, solid([[B(9, 7, 0.1), wall, 0, 2.4, -1.15], [B(0.1, 7, 5), wall, -1.9, 2.4, 0], [B(0.1, 7, 5), wall, 2.6, 2.4, 0], ...props])); scene.add(g);
    const W = { x: 0, y: 0, z: 0, face: 0, rest: 0, look: [screen.x, screen.y + 0.1, screen.z], ...want }; let on = true, t = 0;
    for (let i = 0; i < 40; i++) live(man, 0.05, W);
    return { g, lit, fov, from: from.clone().add(g.position), to: to.clone().add(g.position), show(k) { g.visible = k; }, off() { on = false; glow.intensity = 0; l.face.visible = false; W.look = [0.5, W.look[1] + 1.2, 1.4]; },
      step(dt) { t += dt; if (on) glow.intensity = 1.8 + 0.25 * Math.sin(t * 5.1) + 0.15 * Math.sin(t * 13); step?.(W, t, on); live(man, dt, W); } };
  };
  const hands = y => [[-0.09, y, 0.36], [0.09, y, 0.36]];
  return [
    set(0, TOWN.driver, { lit: 2.3, wall: 0x8a9a86, screen: V(0, 1.02, 0.62), from: V(0.3, 1.16, 0.95), to: V(0, 1.62, 0.05), fov: 33, want: { hands: hands(1.1) }, props: [[B(2.2, 0.05, 1), 0x9a6f45, 0, 0.99, 0.72], [C(0.045, 0.04, 0.1, 12), 0xd8d2c2, -0.42, 1.06, 0.55], [B(0.9, 0.7, 0.05), 0x5d7a86, 0.7, 1.75, -1.08], [C(0.15, 0.15, 0.03, 20).rotateX(Math.PI / 2), 0xf2efe6, -0.75, 1.95, -1.08]] }),
    set(40, TOWN.pharmacist, { lit: 1.9, wall: 0x7d6a72, screen: V(0, 0.98, 0.55), from: V(-0.45, 1.24, 0.95), to: V(0, 1.47, 0.02), fov: 32, want: { hands: hands(1.06) }, props: [[B(1.9, 0.9, 0.12), 0x6a4a32, 0, 1.15, -0.42], [B(0.8, 0.5, 0.22), 0xe9e2d2, 0, 1.3, -0.3, -0.2], [B(1.9, 0.12, 1.4), 0x7a8fae, 0, 0.9, 0.6], [B(1.9, 0.34, 0.5), 0x8fa4c2, 0, 0.8, 0.15], [C(0.1, 0.16, 0.2, 12), 0xd8c9a8, 1.05, 1.35, -0.5]] }),
    set(80, TOWN.kid, { lit: 2.2, wall: 0x15151a, screen: V(0, 0.14, 0.72), from: V(0.24, 0.5, 1.05), to: V(0, 0.86, 0.1), fov: 48, want: { squat: 1, look: [0.05, 0.6, 1.2] }, props: [[B(3, 0.12, 3), 0x5b6f8f, 0, -0.06, 0], ...BLANKET] }),
  ];
}
// Over the kid's head and down his sides: a quilt, in patches.
const BLANKET = (() => { const out = [], r = dice(9), tone = [0x8a3b3a, 0xc9a14f, 0x3f6b74, 0xd8cdb4, 0x6a4a6b]; for (let i = 0; i < 13; i++) for (let j = 0; j < 7; j++) { const a = (i / 12) * Math.PI, z = -0.62 + j * 0.2, w = 0.8 - 0.05 * Math.abs(j - 3), h = 1.36 - 0.03 * j; out.push([B(0.3, 0.022, 0.215), tone[(i * 2 + j * 3 + (r() * 2 | 0)) % 5], Math.cos(a) * w, Math.sin(a) * h + 0.02 * r(), z, 0, 0, a - Math.PI / 2]); } for (let i = 0; i < 11; i++) for (let j = 0; j < 9; j++) if (Math.hypot((i - 5) * 0.19, j * 0.16) < 1.24) out.push([B(0.165, 0.165, 0.02), tone[(i + j * 2) % 5], (i - 5) * 0.16, 0.05 + j * 0.16, -0.7]); return out; })();
