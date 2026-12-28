// Chapter five of Seven Owners, its night: Arlo, nineteen, July 2007, Wrenchberg. Everything comes off the bike but one brake. It gets a fixed cog and flat black paint, wins or loses an alleycat, and he is sure he invented it.
// Finn gave the pitch (one bike, an owner a chapter; this one a fixed gear, at night); who he is, what happens and every word is Claude's (docs/owners.md). The morning after is hills.js.
// The bike comes out of it black, with one gear, one brake, and an A.
import * as THREE from 'three';
import * as US from '../units.js';
import { kit, BIKES } from './bike.js';
import { mark, marksOf, blacked, GROOVE } from './marks.js';
import { scenes } from './scenes.js';
import { handy } from './scene.js';
import { coat } from './coat.js';
import * as T from './things.js';
import * as F from './tessThings.js';
import * as A from './arloThings.js';
import { solid, B, C } from '../second/props.js';
import { buildBike } from '../bikeMesh.js';
import { fine } from '../partMesh.js';

const wear = (k, l) => ({ kit: kit(k), look: { skin: 2, hair: 'shaggy', hairColor: 'black', beard: 'none', height: 178, ...l } });
export const ARLO = wear({ head: 'cap-flipped', top: 'tee-faded-black', bottoms: 'jeans-rolled', shoes: 'vans-old-skool', wrist: 'casio' });
// His friend, who has gears.
export const MINA = wear({ head: 'pro-tec', top: 'tee-mustard', bottoms: 'jorts-black', socks: 'crew-white', shoes: 'samba', carry: 'hip-pack' }, { skin: 3, hair: 'bun', hairColor: 'black', height: 165 });
export const HERS = { frame: 'miyata-ridge-runner-87', tyres: 'panaracer-fire-xc', bars: 'nitto-b352-albatross', grips: 'cork', drivetrain: 'shimano-deore-lx-m550', rearMech: 'suntour-v-gt-rd', brakes: 'shimano-xt-m732-canti', levers: 'shimano-xt-m732-levers', saddle: 'brooks-b17-narrow', cargo: 'none', paint: 'factory' };
const SELLER = wear({ head: 'bucket', top: 'tee-faded-black', bottoms: 'cargo', shoes: 'arizona', eyes: 'gas-station' }, { skin: 1, hair: 'long', hairColor: 'grey', beard: 'mustache', height: 183 });
const CREW = [wear({ head: 'transit-cap', top: 'tee-one-less', bottoms: 'jorts-short', shoes: 'chucks-red' }, { skin: 1, beard: 'full', hairColor: 'red', height: 184 }), wear({ head: 'bandana', top: 'breton', bottoms: 'dickies-cutoffs', shoes: 'chucks-black' }, { skin: 4, hair: 'long', height: 170 }),
  wear({ head: 'cap-green', top: 'tank-white', bottoms: 'jorts-black', shoes: 'vans-old-skool' }, { skin: 0, hair: 'short', hairColor: 'blond', beard: 'mustache', height: 176 }), wear({ head: 'beanie', top: 'tee-heather', over: 'trucker-jacket', bottoms: 'jeans-rolled', shoes: 'samba' }, { skin: 3, hair: 'short', height: 172 })];
const TRACK = { frame: 'surly-steamroller', tyres: 'continental-gatorskin', rims: 'velocity-deep-v', hubs: 'formula-flip-flop', drivetrain: 'track-fixed', bars: 'answer-hyperlite-cut', grips: 'oury-black', brakes: 'none', levers: 'none', saddle: 'selle-italia-flite', pedals: 'mks-sylvan-touring', cargo: 'none' };
const JULY = 4.5, OLD = marksOf('T');
export const rider = { who: ARLO, bike: BIKES.arlo, mark: g => blacked(g, 'T') };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, input, sound, b, clock, off, scene } = D, K = scenes(D, { who: ARLO, bikes: BIKES, month: JULY }), { lean, along, eyes, quiet } = K;
  const speed = () => Math.hypot(b.vx, b.vz), at = (x, z, up = 0) => V(x, height(x, z) + up, z);
  // His bike as it is by now, and the hour. bright: his A is on it.
  const set = (hour, { night = false, last = 'T', sky = 'clear', wind = 2 } = {}) => { K.set('arlo', [], hour, { sky, wind }); D.dress(BIKES[night ? 'arloNight' : 'arlo'], { who: ARLO, mark: g => blacked(g, last) }); };
  const LED = { color: 0xe4ecff, lens: [0xf4f8ff, 0xdfe9ff], power: 34 };
  const street = (p, up = 3.3, ahead = 0.4) => S.add(A.lamp(off(p, ahead, 1.6, up), off(p, 1.9, 0, 0.7)));   // a street lamp over a piece of sidewalk
  const rear = words => `<b>${input.word('rear')}</b>${words}`;

  // ---- Eighty dollars. ----
  function* buy() {
    K.set('tess', OLD, 21.6, { sky: 'clear', wind: 2 }); const p = P.buy, g = lean(off(p, 2.15, 0.35), Math.PI / 2, 0.05), E = D.eyes({ ...p, h: 1.66, pitch: -0.13, turn: [0.75, 0.4], fov: 56 }), arm = K.hand(), him = D.folk(SELLER, off(p, 1.75, -1.05).x, off(p, 1.75, -1.05).z, 0.35, { rest: 1 }), mina = D.folk(MINA, off(p, 2.3, 1.8).x, off(p, 2.3, 1.8).z, 0.5, { rest: 2 }), van = S.add(F.van());
    van.position.copy(off(p, 0.6, -7.2)); van.rotation.y = Math.PI / 2; street(p); eyes(E); him.see(E.at); mina.see(g.position.clone().add(V(0, 0.6, 0)));
    S.dark = 1; S.wide(true); yield* S.fade(0, 1); yield* S.wait(0.8); yield* S.line('Hundred.', 1.2); yield* S.wait(0.3); yield* S.line('Eighty.', 1.1); him.do('shrug'); yield* S.line('It’s got brand new tires.', 1.7); mina.see(him.at().add(V(0, 1.6, 0))); yield* S.line('They’ve got mud on them.', 1.7); yield* S.line('That’s how you know they work.', 1.9); yield* S.wait(0.5); yield* S.line('Eighty.', 1.1); yield* S.line('Eighty.', 1.2);
    S.wide(false); const bills = S.add(T.bills(4)); bills.visible = false; yield* S.press('Four twenties'); bills.visible = true; const give = V(0, 0, 0); for (let t = 0; t < 1.1;) { t += yield; const k = ease(t / 1); him.hand(0, give); bills.position.copy(E.p(0.16, -0.34, 0.4)).lerp(E.p(0.12, -0.14, 0.62), k); bills.rotation.set(0.5, E.yaw + 0.2, 0); arm.grip(bills.position.clone().add(V(0, 0.004, 0)), E.p(0.36, -0.5, 0), V(1, 0, 0.1), 0.006, 0.7); if (k > 0.25) him.do('take', bills.position.toArray()); }
    for (let t = 0; t < 0.6;) { t += yield; him.hand(0, give); bills.position.lerp(give, Math.min(1, t * 1.6)); } arm.hide(); bills.visible = false; sound.click();
    yield* S.wait(0.4); mina.see(E.at); yield* S.line('Ask him where he got it.', 1.7); yield* S.line('I don’t want to know where he got it.', 2.1); yield* S.wait(0.3); yield* S.line('I got it from a guy.', 1.6); yield* S.wait(1); yield* S.line('Now I know.', 1.4); yield* S.fade(1, 0.8); E.shut = true; quiet(); him.leave(); mina.leave(); S.drop(van);
  }

  // ---- What comes off. The frame hangs by two cords from an awning. ----
  const OUT = [['Pull the wheels', ['rims', 'tyres', 'spokes', 'hubs', 'skewers', 'cassette']], ['Pull the cranks', ['cranks', 'pedals', 'chain', 'frontMech']], ['Pull the brakes', ['brakes', 'levers', 'brakeHousing']], ['Pull the bars', ['bars', 'stem', 'grips', 'shifters', 'frontShifter', 'shiftHousing']], ['Pull the saddle', ['saddle']], ['Pull the derailleur', ['rearMech']]];
  const HANG = 0.42;
  // The old bike hung up, as many of its parts gone as `gone` says: { g, strips, pull(i), mid(i) }: the part's own groups, each on a pivot at its middle; where that part is.
  const hung = (gone = 0) => {
    const p = P.gate, g = fine(true, () => buildBike(BIKES.tess, { rider: false })), strips = mark(g, OLD), q = off(p, 1.95, 0); g.position.copy(q).add(V(0, HANG, 0)); g.rotation.y = -Math.PI / 2; S.add(g); g.updateMatrixWorld(true);
    const u = g.userData, box = new THREE.Box3(), pull = i => { const all = OUT[i][1].flatMap(s => u.slots[s] ?? []), sets = i ? [all] : [0, 1].map(k => all.filter(o => (g.worldToLocal(o.getWorldPosition(V(0, 0, 0))).z > 0) === !k)); return sets.map(l => { box.makeEmpty(); for (const o of l) box.expandByObject(o); const o = new THREE.Group(); box.getCenter(o.position); scene.add(o); S.add(o); o.updateMatrixWorld(true); for (const q of l) o.attach(q); return o; }); }, mid = i => { box.makeEmpty(); for (const s of OUT[i][1]) for (const o of u.slots[s] ?? []) if (i || g.worldToLocal(o.getWorldPosition(V(0, 0, 0))).z < 0) box.expandByObject(o); return box.getCenter(V(0, 0, 0)); };
    for (const y of ['kick']) if (u[y]?.isObject3D) u[y].visible = false;
    const cord = z => { const top = g.localToWorld(V(0, 2.28, z)), low = g.localToWorld(V(0, 0.79, z)), m = solid([[C(0.004, 0.004, top.y - low.y, 5), 0xd8cfb8, 0, 0, 0]]); m.position.copy(top).lerp(low, 0.5); S.add(m); }; cord(0.22); cord(-0.14);
    const flat = S.add(A.flat()); flat.position.copy(off(p, 1.95, 0, 0.012)); for (let i = 0; i < gone; i++) for (const o of pull(i)) S.drop(o);
    return { g, strips, pull, mid };
  };
  function* strip() {
    K.set('tess', OLD, 22.1, { sky: 'clear', wind: 2 }); D.show('none'); const p = P.gate, H = hung(), E = D.eyes({ ...p, h: 1.55, pitch: -0.2, turn: [0.7, 0.45], fov: 58 }), arm = K.hand(), bx = S.add(A.box()), mina = D.folk(MINA, off(p, 2.1, -1.55).x, off(p, 2.1, -1.55).z, -0.6, { rest: 1 }); bx.position.copy(off(p, 1.35, 1.25)); bx.rotation.y = 0.2; street(p); eyes(E); mina.see(H.g.localToWorld(V(0, 0.7, 0)));
    S.dark = 1; yield* S.fade(0, 0.8); yield* S.line('So what’s wrong with it?', 1.6); yield* S.line('Nothing. There’s just too much of it.', 2.1);
    // Off it, over his shoulder, and into the box or against the wall.
    const toss = function* (o, to, spin, secs = 0.75, lay = null) { const a = o.position.clone(), q0 = o.quaternion.clone(), q1 = lay ?? q0; for (let t = 0; t < secs;) { t += yield; const k = Math.min(1, t / secs); o.position.lerpVectors(a, to, k); o.position.y += Math.sin(k * Math.PI) * 0.45; o.quaternion.copy(q0).slerp(q1, k); if (!lay) { o.rotation.x += spin * k; o.rotation.z += spin * 0.6 * k; } } sound.land(0.25); sound.tone({ type: 'triangle', freq: 900 + 500 * Math.random(), to: 400, len: 0.07, vol: 0.05 }); };
    const says = [['That’s a wheel.', 'I’m getting different wheels.'], ['You’ll want two of those.', 'Two of what?', 'Never mind.'], ['Tell me you’re keeping a brake.', 'One.', 'Which one?', '…The front?'], null, null];
    // Whichever he likes next, and she goes on talking meanwhile.
    const left = [0, 1, 2, 3, 4], where = left.map(H.mid); let talk = { done: true };
    for (let n = 0; left.length; n++) {
      const i = left.splice(yield* handy(D).choose(E, arm, left.map(j => ({ at: where[j], words: OUT[j][0] }))), 1)[0], l = H.pull(i); sound.click(); const near1 = l[0].position; for (let t = 0; t < 0.22;) { t += yield; const k = ease(t / 0.2); arm.grip(E.p(0.3, -0.45, 0.4).lerp(near1, k), E.p(0.42, -0.5, 0.04), V(1, 0, 0), 0.02, 0.5); } arm.hide();
      if (!i) { S.par(toss(l[0], off(p, 2.55, 1.75, 0.34), 0, 0.8, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.1, 0.0)).multiply(l[0].quaternion))); yield* S.wait(0.2); yield* toss(l[1], off(p, 2.45, 2.0, 0.34), 0, 0.8); }
      else yield* toss(l[0], bx.position.clone().add(V(-0.1 + 0.06 * i, 0.12 + 0.05 * n, 0.03 * (i % 2))), 3 + i);
      if (says[i]) { yield* S.join(talk); talk = S.par((function* () { for (const w of says[i]) yield* S.line(w, 0.75 + w.length * 0.042); })()); }
    }
    E.still = false; yield* S.join(talk); yield* S.wait(0.3);
    // The one thing she wants.
    yield* S.press(OUT[5][0]); const [mech] = H.pull(5); sound.click(); const palm = V(0, 0, 0); for (let t = 0; t < 0.7;) { t += yield; const k = ease(t / 0.6); mech.position.lerp(E.p(0.1, -0.1, 0.5), Math.min(1, k * 0.35)); arm.grip(mech.position, E.p(0.42, -0.5, 0.04), V(0, 1, 0), 0.02, 0.6); }
    mina.see(mech.position); yield* S.line('Wait. That’s a Harukaze.', 1.7); yield* S.line('It’s a gear thing.', 1.4); yield* S.line('It’s THE gear thing. That’s from about 1974.', 2.5); yield* S.press('Toss it to her'); arm.hide(); mina.do('take', off(p, 1.45, -1.3, 1.25).toArray()); const a = mech.position.clone(); for (let t = 0; t < 0.62;) { t += yield; const k = Math.min(1, t / 0.6); mina.hand(0, palm); mech.position.lerpVectors(a, palm, k); mech.position.y += Math.sin(k * Math.PI) * 0.3; mech.rotation.x += 0.1; } sound.click();
    let had = true; S.par((function* () { while (had) { yield; mina.hand(0, palm); mech.position.copy(palm); } })()); yield* S.line('You’re just giving me this?', 1.7); yield* S.line('I’m never going to need a gear again.', 2.1); yield* S.wait(0.6); yield* S.fade(1, 0.7); had = false; E.shut = true; quiet(); mina.leave();
  }

  // ---- Flat black, out of a can, and fourteen inches of handlebar. ----
  function* paint() {
    K.set('tess', OLD, 23, { sky: 'clear', wind: 1 }); D.show('none'); const p = P.gate, H = hung(6), strips = new Set(H.strips.map(m => m.material)), M = coat(H.g, { color: 0x1a1a1c, full: 0, skip: m => strips.has(m) || m.userData.under && strips.has(m.userData.under) }), E = D.eyes({ ...p, x: p.x - 0.1, h: 1.52, pitch: -0.13, turn: [0.5, 0.36], fov: 50, speed: 1.1 }), arm = K.hand(), can = S.add(A.can()), fog = A.mist(), mina = D.folk(MINA, off(p, 1.6, -1.7).x, off(p, 1.6, -1.7).z, -0.8, { rest: 2 }); E.at.copy(off(p, 0.55, 0.1, 1.5)); S.add(fog.root); street(p); mina.see(H.g.localToWorld(V(0, 0.8, 0))); eyes(E, 0.8);
    let on = false, shake = 0, done = false, t = 0, hiss = 0; const tip = V(0, 0, 0), hit = V(0, 0, 0);
    S.par((function* () { for (;;) { const dt = yield; if (done) return; const q = M.aim(E.at, E.f); hit.copy(E.at).addScaledVector(E.f, 1.3); if (q) hit.copy(H.g.localToWorld(V(0, clamp(q[1], 0.1, 1.0), clamp(q[0], -0.7, 0.8)))); can.position.copy(E.p(0.15, -0.17 + 0.03 * Math.sin(shake * 34), 0.42)); can.rotation.set(0, E.yaw + Math.PI, 0); arm.grip(can.position, E.p(0.4, -0.5, 0.02), V(0, 1, 0), 0.034, 0.62); tip.copy(can.position).add(V(0, 0.112, 0)); fog.step(dt, tip, hit, on);
      if (on) { if ((hiss -= dt) < 0) { hiss = 0.06; sound.tone({ type: 'sawtooth', freq: 5200, to: 4600, len: 0.09, vol: 0.012, noise: 1 }); } if (q) M.dab(q[0], q[1], 0.12, Math.min(1, dt * 8)); } } })());
    S.dark = 1; yield* S.fade(0, 0.7); yield* S.line('It was a nice green.', 1.6); yield* S.line('Everybody’s got a green one.', 1.9);
    yield* S.hold('Shake it', 1.1, (k, dt) => { if (S.on) { shake += dt; if (Math.random() < 0.35) sound.tone({ type: 'triangle', freq: 1500 + 500 * Math.random(), to: 900, len: 0.03, vol: 0.05 }); } });
    let far = 0, said = 0, much = 0; const words = [[0.3, 'You’re painting the bolts.', 1.8], [0.62, 'You’re painting the sidewalk.', 1.9]];
    while (far < 1) { S.hint(`${S.btn('go', 'Spray')} &nbsp; ${S.btn('stick', 'Aim')}`); for (let n = 0; n < 10; n++) { const dt = yield; t += on ? dt : 0; on = !!input.held; if (t > 14 && on) { const l = M.left(false); if (l) M.dab(l[0], l[1], 0.12, 0.6); } } much = M.much(); far = much / 0.9; S.fill(far); if (said < words.length && far > words[said][0]) S.say(...words[said++].slice(1)); }
    on = false; S.hint(); for (let k = 0; k < 14; k++) { for (let n = 0; n < 4; n++) { const l = M.left(false); if (l) M.dab(l[0], l[1], 0.12, 1); } yield* S.wait(0.04); } M.dab(0, 0.5, 9, 1);
    // What the paint does not hide.
    for (const m of H.strips) m.material.color.setHex(GROOVE); done = true; can.visible = false; arm.hide(); yield* S.wait(0.5); const scar = H.strips[0].getWorldPosition(V(0, 0, 0)); yield* K.turn(E, scar, 0.9); const f0 = E.fov; for (let k = 0; k < 1;) { k += (yield) / 0.8; E.fov = lerp(f0, 22, ease(Math.min(1, k))); } yield* S.wait(0.3); yield* S.line('You can still see the scratch.', 1.9); yield* S.line('Do another coat.', 1.4); yield* S.wait(0.7); yield* S.line('Nah.', 1.1); yield* S.fade(1, 0.6); E.shut = true; H.g.visible = false; mina.leave();
    // Her dead bike's handlebar, as wide as he thinks a handlebar should be.
    const E2 = D.eyes({ ...p, h: 1.05, pitch: -0.62, turn: [0.25, 0.2], fov: 48 }), bar = A.flatbar(), saw = S.add(A.hacksaw()), hold1 = E2.p(0, -0.04, 0.5); S.add(bar.root); bar.root.position.copy(hold1); eyes(E2, 0.4); let k0 = 0, cut = 0; const step = k => { const side = k < 0.5 ? 0 : 1, x = side ? -0.19 : 0.19, c = bar.root.localToWorld(V(x, 0, 0)), s = 0.09 * Math.sin(k * 66), d = (k * 2) % 1; saw.position.copy(c).add(V(0, 0.017 - 0.022 * d, s)); arm.grip(saw.position.clone().add(V(0, 0.03, 0.17)), E2.p(0.4, -0.35, 0.02), V(0, 1, 0), 0.016, 0.78); if (side > cut) { cut++; drop(bar.ends[0], 1); } };
    const drop = (o, s) => S.par((function* () { sound.tone({ type: 'triangle', freq: 2300, to: 1700, len: 0.12, vol: 0.06, at: 0.45 }); for (let v = 0, t = 0; t < 0.7;) { const dt = yield; t += dt; v -= 9.8 * dt; o.position.y += v * dt; o.position.x += s * 0.25 * dt; o.rotation.z -= s * 3 * dt; } o.visible = false; })()); step(0); saw.rotation.y = Math.PI;
    yield* S.fade(0, 0.5); S.say('That was a good handlebar.', 1.9); yield* S.hold('Saw it', 2.6, k => { if (k !== k0 && Math.random() < 0.4) sound.tone({ type: 'sawtooth', freq: 900 + 300 * Math.sin(k * 66), to: 700, len: 0.05, vol: 0.02, noise: 1 }); k0 = k; step(Math.min(k, 0.999)); }); drop(bar.ends[1], -1); arm.hide(); saw.visible = false; yield* S.wait(0.9); yield* S.line('How do you hold on to that?', 1.6); yield* S.line('Loosely.', 1.3); yield* S.fade(1, 0.6); E2.shut = true; S.drop(bar.root); quiet();
    // And there it is.
    set(0.2); const q = off(P.gate, 1.25, 0), g = lean(q, Math.PI / 2, -0.035); street(P.gate, 3.2, -0.6); void g; S.wide(true); S.par(S.fade(0, 0.8)); const y = height(q.x, q.z); yield* S.shot([V(q.x - 1.15, y + 0.62, q.z + 1.05), V(q.x - 0.35, y + 0.5, q.z), 44], [V(q.x + 1.0, y + 0.82, q.z + 1.75), V(q.x + 0.05, y + 0.48, q.z), 42], 4.4); yield* S.line('Nobody’s ever made one like this.', 2.2); yield* S.wait(0.5); yield* S.fade(1, 0.7); S.wide(false); quiet();
  }

  // ---- It does not coast. ----
  function* learn() {
    set(0.4, { night: true }); const L = K.torch(LED); L.on(D.m); L.k = 1; const pal = D.cyclist(MINA, HERS), beside = (pts, side) => pts.map(([x, z]) => [x, z + side]);
    const keep1 = () => { if (!pal.line) return; const ahead = pal.x - b.x + 0.6; pal.top = clamp(speed() + ahead * 0.5, 0.6, 13); };    // she keeps level with him; west is ahead
    pal.go(beside([...P.first.route, ...P.second.route.slice(1), ...P.third.route.slice(1)], -1.9), { v: 5 });
    S.dark = 1; S.par(S.fade(0, 0.8)); const ride1 = along([[0.05, 'How is it?'], [0.16, 'It’s perfect.']]); let tried = 0, told = 0;
    yield* D.rideTo({ way: D.spread(P.first.route), name: 'Main Street', within: 4, stop: false, lesson: { after: 3, words: () => 'Get going, then let go of the pedals', done: (i, dt) => (tried += i.pedal < 0.1 && speed() > 2.6 ? dt : 0) > 1.3 }, during: (dt, i, k) => { ride1(k / 65); keep1(); if (tried > 0.5 && !told) { told = 1; S.say('It won’t coast!', 1.4); } if (tried > 1.3 && told === 1) { told = 2; S.later(() => {}); S.say('What do you do about corners?', 1.9); } } });
    if (!told) S.say('It won’t coast!', 1.4);
    let slid = 0, n = 0, was = false, most = 0, run = 0; yield* D.rideTo({ way: D.spread(P.second.route), name: 'Main Street', within: 4, stop: false, set: false, lesson: { after: 1.2, words: () => rear('Lock the back wheel'), done: () => slid > 0.7 }, during: dt => { keep1(); if (b.skid) { slid += dt; run += speed() * dt; most = Math.max(most, run); if (!was) { n++; if (n === 1) S.say('WOO!', 1); if (n === 3) S.say('That tire was new!', 1.6); } } else run = 0; was = b.skid; } });
    // A red light, and nobody there.
    const r = P.red, sig = S.add(A.light()); sig.position.copy(off(r, 4.6, -4.6)); sig.rotation.y = Math.PI / 2; let stood = 0, fell = 0, wasTrack = 0, green = false;
    yield* D.rideTo({ way: D.spread(P.third.route), name: 'The red light', within: 5.5, set: false, during: keep1 });
    pal.hold = false; D.buttons('ride'); yield* S.line('There’s nobody here.', 1.4); S.say('It’s red.', 1.3);
    for (let t = 0; t < 22 && !green;) { const dt = yield; t += dt; S.hint(`${S.btn('stand', 'Hold to balance')} &nbsp; ${S.btn('stick', 'Lean')}`); D.ride(dt, { change: i => { i.pedal = 0; if (speed() > 0.4) { i.front = 0.5; i.rear = 0.4; } i.hop = 0; } }); D.chase(dt, 4.4, 1.9); keep1(); if (b.track) { stood += dt; S.fill(stood / 4); } if (wasTrack && !b.track && stood < 4) { fell++; if (fell === 1) S.say('That was a foot.', 1.4); } wasTrack = b.track; if (stood >= 4 || t > 16) green = true; }
    S.hint(); sig.go(true); sound.click(); S.say(stood >= 4 ? (fell ? 'Okay. That one counts.' : 'Okay, that was pretty good.') : 'It’s green, you know.', 1.9); for (let t = 0; t < 2;) { const dt = yield; t += dt; D.ride(dt, { change: i => { i.pedal = 0; i.hop = 0; } }); D.chase(dt, 4.4, 1.9); } S.say('There’s a race at one.', 1.7); for (let t = 0; t < 2;) { const dt = yield; t += dt; D.ride(dt, { still: true }); D.chase(dt, 4.4, 1.9); } D.hush(); D.buttons(null); yield* S.fade(1, 0.7); quiet();
  }

  // ---- The alleycat. Five stops, any order, and back to the fountain; each of them wants a different thing. ----
  function* race() {
    set(1.05, { night: true }); const L = K.torch(LED), J = P.joint, G = P.grid; L.on(D.m); L.k = 1; const stops = P.stops.map((q, i) => ({ ...q, i, done: false })), done = [], names = stops.map(q => q.name), by = Object.fromEntries(stops.map(q => [q.id, q]));
    D.place(G.x, G.z + 0.6, G.face); D.show('ride'); for (let i = 0; i < 12; i++) D.ride(0.05, { still: true }); D.hush();
    // Who stands where, each by a lantern.
    const keepers = { noodles: [CREW[1], -457.4, 35.6, 0.6], hall: [wear({ top: 'thermal', over: 'chore-coat', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { skin: 1, hair: 'short', hairColor: 'white', height: 170 }), -255.2, 86, 1.2], line: [SELLER, -538, 36.2, 0], yard: [wear({ top: 'cardigan', bottoms: 'cords', shoes: 'boston-clogs' }, { skin: 4, hair: 'bun', height: 164 }), -246, 170, 0.8], walk: [wear({ head: 'cap-flipped', top: 'tee-sky', bottoms: 'jorts-knee', shoes: 'chucks-black' }, { skin: 2, hair: 'curly', height: 131 }), -223.6, -46.6, 1.2] }, who = {}, lamps = {};
    for (const [id, [w, x, z, face]] of Object.entries(keepers)) { who[id] = D.folk(w, x, z, face, { rest: 1 }); lamps[id] = S.add(A.lantern()); lamps[id].position.copy(at(x - 0.9 * Math.cos(face), z + 0.9 * Math.sin(face))); }
    S.add(A.lantern()).position.copy(at(P.fountain.x - 2.6, P.fountain.z - 2.2));   // and one by the fountain, to come home to
    const line = [S.add(A.chalk(D.ground, by.line.x + 9, by.line.z, Math.PI / 2, 6)), S.add(A.chalk(D.ground, by.line.x + 4, by.line.z, Math.PI / 2, 6))]; void line;
    // The others: the same five stops in an order of their own, a rest at each, as people ride.
    const ways = { noodles: [[-455, 38.4]], hall: [[-251, 84]], line: [[-540, 41]], yard: [[-243, 166]], walk: [[-219.5, -46]] }, hub = [[J.x, J.z]], main1 = ['noodles', 'line'], path = (from, to) => { const m = id => id === null || main1.includes(id); return [...(from === null ? [] : ways[from]), ...(m(from) && m(to) && from !== null ? [] : hub), ...(to === 'walk' ? [[-231, 8]] : from === 'walk' ? [[-231, 8], ...hub] : []), ...(to === null ? [[P.after.x, P.after.z - 1.5]] : ways[to])]; };
    let home = 0, over = false, going = false; const others = [[['noodles', 'line', 'hall', 'yard', 'walk'], 7.5], [['hall', 'yard', 'walk', 'line', 'noodles'], 7.0], [['walk', 'yard', 'hall', 'noodles', 'line'], 6.6], [['line', 'noodles', 'walk', 'hall', 'yard'], 6.0]].map(([order, v], n) => { const c = D.cyclist(CREW[(n + 2) % 4], { ...TRACK, paint: ['turquoise', 'pink', 'raw', 'neon'][n] }), x = G.x + 1.4 + n * 0.5, z = G.z + [-2.4, -1.1, 2.1, 3.3][n]; c.go([[x, z], [x - 3, z]], { v: 0.01 }); c.hold = true;
      S.par((function* () { while (!going) yield; c.hold = false; let from = null; for (const to of [...order, null]) { const pts = path(from, to).map(([a, b1], i, l) => [a, b1 + (i < l.length - 1 ? (n - 1.5) * 0.6 : 0)]); if (from === null) pts.unshift([c.x, c.z]); c.go(pts, { v }); yield; while (!c.stopped && !over) yield; if (over) return; from = to; if (to) yield* S.wait(3 + n); } home++; c.home = home; })()); return c; });
    const card = S.add(A.card(names)), E = V(0, 0, 0); void E; card.visible = false;
    // The start: everybody looks at the card, and then nobody says go.
    S.dark = 1; S.wide(true); const gy = height(G.x, G.z); S.look(V(G.x - 6.5, gy + 1.3, G.z + 2.6), V(G.x + 1, gy + 1.0, G.z + 0.2), 46); yield* S.fade(0, 0.8); yield* S.line('Five stops. Any order. Get your card marked at all of them, and back to the fountain.', 3.8); yield* S.line('What does the winner get?', 1.5); yield* S.line('To say so.', 1.3);
    S.wide(false); const cam = V(G.x + 1.1, gy + 1.95, G.z + 1.3); card.visible = true; { const to = cam.clone().add(V(-0.36, -0.1, 0)); S.look(cam, to, 40); card.position.copy(to); card.lookAt(cam); } yield* S.press('Got it'); card.visible = false; D.chase(0.02); S.say('GO!', 0.9); sound.tone({ type: 'square', freq: 880, to: 880, len: 0.25, vol: 0.05 }); going = true; D.buttons('ride');

    const arrow = '<span class="way"><svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 2 21 20 12 15 3 20Z" fill="#ffd84a"/></svg></span>'; let shown = '', bag = null, spilt = 0, skid = 0, need = 4.57, longest = 0, stand = 0, near = null, last = { x: G.x, z: G.z, face: G.face }, told = new Set();
    const once = (k, words, secs) => { if (!told.has(k)) { told.add(k); S.say(words, secs); } }, mark1 = (q, words, secs = 2) => { q.done = true; done.push(q.i); lamps[q.id].done(); sound.click(); sound.tone({ type: 'triangle', freq: 660, to: 990, len: 0.16, vol: 0.08 }); input.rumble(0.3, 0.5, 90); S.say(words, secs); who[q.id].do('wave'); S.hint(); last = { x: b.x, z: b.z, face: b.heading }; };
    const branch = q => q.z > 56 ? 's' : q.z < 22 ? 'n' : 'm', open = q => !q.done && (q.id !== 'hall' || bag), dist = q => { const a = Math.hypot(q.x - b.x, q.z - b.z); return branch(q) === branch(b) || q.r && a < 20 ? a : Math.hypot(J.x - b.x, J.z - b.z) + Math.hypot(J.x - q.x, J.z - q.z); };
    let T0 = 0;
    for (;;) {
      const dt = yield; T0 += dt; D.ride(dt); D.chase(dt); const v = speed();
      if (D.world.surfaceAt(b.x, b.z) === 'water') { yield* S.cut(() => { D.place(last.x, last.z, last.face); D.show('ride'); }); continue; }
      // Where next: the nearest one that is still to do, by way of the corner.
      const left = stops.filter(open), goal = left.length ? left.reduce((a, q) => dist(q) < dist(a) ? q : a) : { ...P.fountain, name: 'The fountain' }, next = branch(goal) !== branch(b) && !(goal.r && dist(goal) < 20) && Math.hypot(J.x - b.x, J.z - b.z) > 14 ? J : goal, via = b.z > 56 && Math.abs(next.z - b.z) > 34 ? { x: -249.5, z: b.z + (Math.abs(b.x + 249.5) > 4 ? 7 : 25) * Math.sign(next.z - b.z) } : branch(b) === 'm' && Math.abs(next.x - b.x) > 34 ? { x: b.x + 20 * Math.sign(next.x - b.x), z: 40.8 } : next;   // the streets are long: along them, not through the houses
      D.way = [[via.x, via.z]];
      const label = `${goal.name}|${done.length}`; if (label !== shown) { shown = label; S.top(`<span class="go">${arrow}${goal.name}<i></i> &nbsp;${done.length} of 5</span>`); }
      const go = S.el.top.querySelector('.go'), f = D.camera.getWorldDirection(V(0, 0, 0)), d = D.toward(b.x, b.z, via.x, via.z); if (go) { go.querySelector('.way').style.transform = `rotate(${(-D.wrap(d - Math.atan2(f.x, f.z)) * 180 / Math.PI).toFixed(0)}deg)`; const to = US.far(dist(goal)), i = go.querySelector('i'); if (i.textContent !== to) i.textContent = to; }
      if (b.skid && bag && !by.hall.done) spilt += dt;
      const here = q => Math.hypot(q.x - b.x, q.z - b.z); near = stops.find(q => !q.done && here(q) < 22) ?? null; let hint = '';
      if (near) switch (near.id) {
        case 'noodles': if (here(near) < 16) hint = 'Stop here'; if (here(near) < 7 && v < 1.6) { bag = A.noodles(); const u = D.m.userData; (u.steer ?? D.m).add(bag); bag.position.copy(u.steer ? u.steer.worldToLocal(u.beam.getWorldPosition(V(0, 0, 0))) : V(0, 1, 0.4)).add(V(0.13, 0.02, 0.0)); mark1(near, 'Extra hot. Transit Hall. Don’t tip it.', 2.3); } break;
        case 'hall': if (!bag) { if (here(near) < 9) once('hungry', 'No noodles, no mark.', 1.8); } else { if (here(near) < 16) hint = 'Stop here'; if (here(near) < 7 && v < 1.6) { bag.removeFromParent(); mark1(near, spilt > 0.5 ? 'Where’s the other half?' : 'Not a drop. Who ARE you?', 2); } } break;
        case 'line': once('line', 'Skid! From the chalk! Fifteen feet!', 2.2); hint = null; if (b.skid && v > 0.3) { skid += v * dt; S.fill(skid / need); } else { if (skid > 0.6 && skid < need) { S.say(`${US.far(skid)}. Again!`, 1.4); need = Math.max(1.5, need - 0.9); } skid = 0; } longest = Math.max(longest, skid); if (skid >= need) mark1(near, need > 4.5 ? 'THAT’S a skid!' : 'Close enough! Go!', 1.7); break;
        case 'yard': if (here(near) < 9 && v < 1.4 || b.track) { hint = false; if (b.track) { stand += dt; S.fill(stand / 3); } if (stand >= 3) mark1(near, 'Three seconds. It felt longer.', 2); } else if (here(near) < 16) { hint = 'Stop here'; once('yard', 'No feet! Three seconds!', 1.8); } break;
        case 'walk': once('walk', 'Don’t stop! Slap my hand!', 1.9); who.walk.see(V(b.x, b.y + 1.3, b.z)); if (here(near) < 13) who.walk.do('offer', who.walk.at().add(V(0.55, 0.95, 0.15)).toArray()); hint = 'Ride close by'; { const h = who.walk.at(); if (Math.hypot(h.x + 0.6 - b.x, h.z - b.z) < 2.3) { if (v > 2) { sound.tone({ type: 'triangle', freq: 1300, to: 300, len: 0.05, vol: 0.3 }); mark1(near, 'OW! YES!', 1.4); } else once('slow', 'Faster!', 1.1); } } break;
      }
      S.hint(near && !near.done && hint !== '' ? hint === null ? rear('Skid') : hint === false ? `${S.btn('stand', 'Hold to balance')} &nbsp; ${S.btn('stick', 'Lean')}` : hint : '');
      if (!near) skid = 0; if (done.length === 5) { once('home', 'That’s five! Go! GO!', 1.6); if (here(P.fountain) < P.fountain.r) break; }
      if (done.length === 3 && home === 0) once('three', 'Two more. Any two!', 1.5);
    }
    over = true; const place = home + 1; S.hint(); S.top(); sound.tone({ type: 'square', freq: 880, to: 880, len: 0.4, vol: 0.05 }); for (let t = 0; t < 2.6 && speed() > 0.25;) { const dt = yield; t += dt; D.ride(dt, { still: true }); D.chase(dt); } D.hush(); D.buttons(null); yield* S.fade(1, 0.6); for (const c of others) S.drop(c.g); for (const id in who) who[id].leave();
    // By the fountain, after.
    const q = P.after, him = D.folk(ARLO, off(q, 0, 0).x, off(q, 0, 0).z, 0.2, { rest: 2 }), all = [CREW[0], CREW[1], CREW[3], MINA].map((w, i) => { const a = -1.1 + i * 0.75, r = 2.1; return D.folk(w, q.x + Math.sin(a) * r, q.z + Math.cos(a) * r, a + Math.PI, { rest: i % 3 }); }); L.on(null); lean(off(q, 0.9, 0.9), 2.2, 0.05); for (const f of all) f.see(him.at().add(V(0, 1.6, 0))); him.see(all[1].at().add(V(0, 1.6, 0))); S.add(A.lamp(at(q.x + 1.5, q.z + 4, 4.4), at(q.x, q.z + 0.6, 0.8), { power: 90, angle: 0.7 }));
    S.wide(true); const y = height(q.x, q.z); S.look(V(q.x + 3.9, y + 1.7, q.z - 2.6), V(q.x - 0.1, y + 1.05, q.z + 0.6), 44); yield* S.fade(0, 0.7); all[0].do('cheer');
    if (place === 1) { yield* S.line('First.', 1.2); yield* S.line('Did you stop at all of them?', 1.7); yield* S.line('Look at the card.', 1.4); yield* S.wait(0.5); yield* S.line('…First.', 1.4); } else { yield* S.line(`${['', '', 'Second', 'Third', 'Fourth', 'Fifth'][place]}.`, 1.3); yield* S.line('Out of?', 1.1); yield* S.line('Five.', 1.2); yield* S.line(place === 5 ? 'So I finished.' : 'So I beat somebody.', 1.6); }
    all[3].do('laugh'); yield* S.line('What IS that thing?', 1.5); yield* S.line('It’s got no gears. It’s got no gears and it doesn’t coast.', 2.7); yield* S.line('I made it up.', 1.5); all[1].do('nod'); yield* S.wait(0.4); yield* S.line('Those have been around for about a hundred years.', 2.6); yield* S.wait(0.8); yield* S.line('Not like this one.', 1.6); yield* S.fade(1, 0.9); for (const f of [him, ...all]) f.leave(); S.wide(false); quiet();
  }

  // ---- By the lake, when everybody has gone for breakfast. A light over there, where there is no house: what Tess saw, from this side of it. ----
  function* lake() {
    set(2.5, { night: true, wind: 1 }); const p = P.lake, g = lean(off(p, 1.0, 0.45), p.face, 0.03), E = D.eyes({ ...p, h: 1.5, pitch: -0.08, turn: [0.5, 0.3], fov: 54 }), arm = K.hand(), L = K.torch(LED), far = S.add(F.far(0xffc873, 4.6)), path = S.add(F.far(0xffc873, 1.4)), glow = S.add(F.far(0xe8f0ff, 0.22)), a = at(P.across.x, P.across.z, 1.5); L.on(g); L.k = 0; let cover = 0, theirs = 0, mine = 1;
    far.position.copy(a); { const x = lerp(a.x, p.x, 0.3), z = lerp(a.z, p.z, 0.3), w = D.world.WATERS[D.world.waterAt(x, z)]; path.position.set(x, (w?.y ?? a.y - 1.5) + 0.1, z); path.scale.set(1, 2.6, 1); } eyes(E, 0.35);
    const lens = V(0, 0, 0), palm = V(0, 0, 0); S.par((function* () { for (;;) { yield; g.userData.beam.getWorldPosition(lens); glow.position.copy(lens).addScaledVector(E.f, 0.03); L.k = mine * (1 - cover); glow.lit(L.k * 0.9); far.lit(theirs); path.lit(theirs * 0.45); } })());
    const reach = k => { palm.copy(lens).addScaledVector(E.f, 0.05); arm.set(palm.lerp(E.p(0.34, -0.5, 0.35), 1 - ease(clamp(k, 0, 1))), E.p(0.42, -0.5, 0.12), 0.18, 0.1); };
    // His hand is over it for as long as the button is down. What he sends, [dark, light] seconds each: until he has left it alone a while.
    let free = false, over = 0; S.par((function* () { for (;;) { const dt = yield, on = free && input.held, was = over; over = clamp(over + (on ? dt : -dt) / 0.13, 0, 1); cover = over > 0.85 ? 1 : 0; if (over) reach(over); else if (was) arm.hide(); } })());
    const send = function* (words, { most = 8, rest = 1.5, give = Infinity } = {}) { const said = []; let dark = 0, lit = 0, t = 0; free = true; if (words) S.hint(S.btn('go', words)); while (said.length < most || dark) { const dt = yield; t += dt; if (cover) { if (!dark) { if (said.length) said.at(-1)[1] = lit; S.hint(); } dark += dt; lit = 0; } else { if (dark) { said.push([clamp(dark, 0.15, 1.4), 0.4]); dark = 0; } lit += dt; if (!input.held && (said.length ? lit > rest : t > give)) break; } } S.hint(); free = false; return said; };
    const wink = function* (n, dur, gap = 0.5) { for (let i = 0; i < n; i++) { theirs = 0; yield* S.wait(dur); theirs = 1; yield* S.wait(gap); } };
    S.dark = 1; yield* S.fade(0, 1.2); yield* S.wait(2.2);
    // There is a light there, all at once, a yellow one, as they were. It goes the way hers went: once, twice, and the third time it waits for him to ask.
    theirs = 0.6; yield* S.wait(0.09); theirs = 0; yield* S.wait(0.9); theirs = 1; yield* S.wait(3.4); yield* wink(1, 0.75, 1.3); yield* send('Hold your hand over the light'); yield* wink(2, 0.42, 0.42); yield* S.wait(0.6); yield* send('Answer it');
    // Now it only waits; and whatever he sends, it sends back, as long as he sent it. When he has nothing more to say, it goes out.
    yield* S.wait(1.6); for (let n = 0; n < 4; n++) { const said = yield* send(n ? '' : 'Your turn', { give: n ? 4.5 : 20 }); if (!said.length) break; for (const [dark, lit] of said) { theirs = 0; yield* S.wait(dark); theirs = 1; yield* S.wait(clamp(lit, 0.12, 1.2)); } }
    yield* S.wait(1.2); theirs = 0; yield* S.wait(2.6); yield* S.press('Turn it off'); for (let t = 0; t < 0.4;) { t += yield; arm.grip(E.p(0.34, -0.5, 0.35).lerp(lens, ease(t / 0.35)), E.p(0.42, -0.5, 0.1), V(1, 0, 0), 0.02, 0.6); } sound.click(); mine = 0; arm.hide(); yield* S.wait(2); yield* S.line('Arlo! They’ve got pancakes!', 1.9); yield* S.wait(0.7); yield* S.line('Coming.', 1.3); yield* S.fade(1, 1.2); E.shut = true; quiet();
  }

  // ---- The first light, the bike on its back, and four people he never met. ----
  function* letters() {
    let strips = null; K.set('arlo', [], 5.7, { sky: 'fair', wind: 1 }); D.dress(BIKES.arlo, { who: ARLO, mark: g => { blacked(g, 'T'); strips = mark(g, ['A']); } }); for (const m of strips) m.visible = false; const p = P.lake, o = K.over(off(p, 1.2, 0), p.face + Math.PI / 2), g = D.bare, Lb = g.userData.L, bb = o.localToWorld(V(0, Lb.bb[1] - 0.021, Lb.bb[2])), arm = K.hand(), E = D.eyes({ ...p, h: 1.4, pitch: -0.45, turn: [0.5, 0.35], fov: 52 }); eyes(E, 0.5);
    S.dark = 1; yield* S.fade(0, 1.2); yield* S.line('Your chain’s loose.', 1.5); yield* S.line('I know my chain’s loose.', 1.6); yield* S.press('Look underneath'); yield* K.turn(E, bb, 0.7); yield* S.fade(1, 0.35); E.shut = true;
    const E2 = D.eyes({ x: bb.x, z: bb.z, face: p.face + Math.PI / 2, h: 0, pitch: -1.4, turn: [0.12, 0.1], fov: 26 }); E2.at.copy(o.localToWorld(V(0, Lb.bb[1] - 0.381, Lb.bb[2] - 0.06))); eyes(E2, 0.3); yield* S.fade(0, 0.5); yield* S.wait(0.9); yield* S.line('Huh.', 1.1); yield* S.line('There’s letters. J. D. L. T.', 2.3); yield* S.line('What’s that, a serial number?', 1.8); yield* S.line('No. They’re all different. Somebody did them by hand.', 2.7); yield* S.wait(0.7); yield* S.line('It’s everybody.', 1.7); yield* S.wait(1); yield* S.line('And you painted it.', 1.6); yield* S.wait(1.3); yield* S.line('…Yeah.', 1.3);
    const key = S.add(solid([[B(0.0018, 0.009, 0.05), 0xc9a24a, 0, 0, 0], [C(0.012, 0.012, 0.002, 14).rotateZ(Math.PI / 2), 0xc9a24a, 0, 0, 0.034]])), tip = V(0, 0, 0); let go = 0, end = false; g.updateMatrixWorld(true);
    S.par((function* () { let t = 0; while (!end) { t += yield; const n = Math.min(strips.length - 1, Math.floor(go * strips.length)); strips[n].getWorldPosition(tip); const way = E2.p(0.6, 0.3, -0.55).sub(E2.at).normalize(); tip.x += 0.0012 * Math.sin(t * 40) * (S.on ? 1 : 0); key.position.copy(tip).addScaledVector(way, 0.026); key.quaternion.setFromUnitVectors(V(0, 0, 1), way); arm.grip(tip.clone().addScaledVector(way, 0.05), E2.p(0.42, -0.3, 0.02), way, 0.004, 0.84); } })());
    yield* S.hold('Scratch an A', 2.8, k => { go = k; strips.forEach((m, i) => { m.visible = i < k * strips.length; }); if (Math.random() < 0.25) sound.tone({ type: 'sawtooth', freq: 2300 + 700 * Math.random(), to: 1500, len: 0.04, vol: 0.008, noise: 1 }); });
    strips.forEach(m => { m.visible = true; }); yield* S.wait(0.4); end = true; key.visible = false; arm.hide(); yield* S.wait(1); yield* S.line('Where’s the train go?', 1.5); yield* S.line('Old Chainstay. It’s supposed to be pretty.', 2.2); yield* S.line('Is it flat?', 1.3); yield* S.wait(1); yield* S.line('It’s supposed to be pretty.', 1.9); yield* S.fade(1, 1.1); E2.shut = true; quiet();
  }

  return [{ id: 'buy', run: buy }, { id: 'strip', run: strip }, { id: 'paint', run: paint }, { id: 'learn', run: learn }, { id: 'race', run: race }, { id: 'lake', run: lake }, { id: 'letters', run: letters }];
}
