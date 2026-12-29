// Chapter two of Seven Owners: Dez, a messenger for Four Corners Courier, October 1983, Hollis. One week of deliveries on the green Raleigh, each from
// somewhere else: what Dez carries is what the ride is about. The town, the people and every word are Claude's (docs/owners.md).
// The bike comes out of it with a SunTour derailleur, a three-speed's upright bars and a second letter under the cranks.
// The phones ring wherever Dez is, and it is always the dispatcher. Nobody ever says anything about it: leave it so.
import * as THREE from 'three';
import { kit, BIKES } from './bike.js';
import { mark, marksOf } from './marks.js';
import { buildBike, fuse } from '../bikeMesh.js';
import { fine } from '../partMesh.js';
import { solid, B, C } from '../second/props.js';
import { handy } from './scene.js';
import * as T from './deztown.js';

const PI = Math.PI, wear = (k, l) => ({ kit: kit(k), look: { skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 174, ...l } });
export const DEZ = wear({ head: 'cap-flipped', top: 'thermal', bottoms: 'dickies-cutoffs', socks: 'tube-red', shoes: 'samba', hands: 'fingerless' }, { skin: 4, hair: 'curly', hairColor: 'black', height: 173 });
const PROFESSOR = wear({ top: 'wool-sweater', over: 'chore-coat', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { hair: 'short', hairColor: 'white', beard: 'full', height: 176 });
const BAKER = wear({ head: 'chef-hat', top: 'tee-cream', bottoms: 'work-pants', shoes: 'boston-clogs' }, { skin: 1, hair: 'bun', hairColor: 'grey', height: 163 });
const MOTHER = wear({ top: 'flannel-red', bottoms: 'jeans-rolled', shoes: 'chucks-black' }, { hair: 'long', hairColor: 'black', height: 168 });
const SIX = wear({ head: 'crown', top: 'ringer-blue', bottoms: 'work-pants', shoes: 'chucks-red' }, { hair: 'shaggy', hairColor: 'black', height: 116 });
const KIDS = [['party-hat', 'tee-cream', 'ponytail', 1], ['party-hat', 'tee-mustard', 'short', 4], ['party-hat', 'ringer-red', 'curly', 3], ['party-hat', 'tee-sky', 'shaggy', 0]].map(([head, top, hair, skin], i) => wear({ head, top, bottoms: 'jeans-rolled', shoes: 'chucks-black' }, { skin, hair, height: 112 + 4 * i }));
const GIL = wear({ top: 'tee-faded-black', bottoms: 'overalls', shoes: 'work-boots', eyes: 'wire-specs' }, { skin: 1, hair: 'ponytail', hairColor: 'grey', beard: 'moustache', height: 180 });
const CHEF = wear({ head: 'chef-hat', top: 'tee-cream', bottoms: 'dickies-khaki', shoes: 'boston-clogs' }, { skin: 3, hair: 'short', hairColor: 'black', beard: 'moustache', height: 170 });
const GROOM = wear({ top: 'tuxedo-tee', bottoms: 'work-pants', shoes: 'boots' }, { skin: 3, hair: 'shaggy', hairColor: 'black', height: 181 });
const BRIDE = wear({ top: 'tank-white', bottoms: 'running-shorts', shoes: 'chucks-red' }, { skin: 1, hair: 'curly', hairColor: 'brown', height: 169 });
const VICAR = wear({ top: 'tee-faded-black', over: 'cardigan', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { skin: 4, hair: 'short', hairColor: 'white', height: 166 });
const NORA = wear({ top: 'flannel-green', bottoms: 'work-pants', shoes: 'boots', eyes: 'aviators' }, { hair: 'bun', hairColor: 'grey', height: 165 });
const FERRANTE = wear({ head: 'mill-cap', top: 'tee-cream', over: 'cardigan', bottoms: 'work-pants', shoes: 'boston-clogs' }, { skin: 1, hair: 'short', hairColor: 'grey', beard: 'moustache', height: 167 });
const DRIVER = wear({ top: 'rugby', bottoms: 'jeans-rolled', shoes: 'boots' }, { skin: 1, hair: 'shaggy', hairColor: 'brown', height: 177 });

const QUIET = 20, AGAIN = 5;         // seconds: between two phones on a ride; between two rings of one nobody has picked up
const TOWN = 7.5, NOVEMBER = 8.05;   // the last week of October, and the Tuesday after it
export const rider = { who: DEZ, bike: BIKES.shop, mark: g => mark(g, marksOf('J')) };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, lerp, ease, clamp, height, input, sound, b, off, scene } = D, K = handy(D), { lean, hand, put, get, eyes, quiet, along } = K, SLEEVE = { sleeve: 0xe3dac6, skin: 0x8a5a3c };
  const carry = f => g => { const q = T.bag(); q.position.set(0, 1.17, -0.2); g.userData.body?.add(q); f?.(g); };
  // The bike as it is that day. rest: what to do to it as drawn. The bag is on Dez's back, whatever is in it.
  const set = (bike, last, hour, more = {}, rest = null) => { K.set({ bike, who: DEZ, last, month: TOWN, hour, more: carry(rest), ...more }); b.cog = 2; b.ring = 0; };
  const hide = names => g => { for (const n of names) g.userData.slots[n]?.forEach(o => { o.visible = false; }); };
  // Every phone in town. Each rings once as Dez goes by, softer from across the street, and never two within QUIET seconds (Finn, 2026-12-25: "all the phone booths ring too much").
  const phones = () => { const all = [[P.booth.x, P.booth.z, 0], ...P.phones].map(([x, z, f]) => { const g = S.add(T.booth()); g.position.set(x, height(x, z), z); g.rotation.y = f; return { x, z, g, t: 0, rung: false }; }); let still = 0; return { all, step(dt) { still -= dt; for (const p of all) { p.t -= dt; const f = Math.hypot(p.x - b.x, p.z - b.z); if (!p.rung && still < 0 && f < 15) { p.rung = true; p.t = 1; still = QUIET; T.ring(sound, clamp(1.1 - f / 25, 0.3, 0.8)); } p.g.handset.rotation.z = p.t > 0 ? 0.09 * Math.sin(p.t * 70) : 0; } } }; };
  // Before a job: a phone somewhere in town rings, Dez picks it up, and there is the next thing. n: which of P.phones.
  function* call(n, ...words) {
    const [x, z, f] = P.phones[n], p = { x, z, face: f }, y = height(x, z), was = [b.x, b.z], g = S.add(T.booth()), h = S.add(T.handset()), q = off(p, 0.72), dez = D.folk(DEZ, q.x, q.z, f + PI - 0.35); g.position.set(x, y, z); g.rotation.y = f; h.visible = false; b.x = x; b.z = z;
    dez.want.look = [x, y + 1.3, z]; dez.tick = () => { if (h.visible) { dez.hand(0, h.position); h.rotation.set(0.2, dez.want.face + PI / 2, 0); } };
    const eye = (o, l, up, fov) => [V(off(p, o, l).x, y + up, off(p, o, l).z), V(off(p, 0.45, 0.1).x, y + 1.25, off(p, 0.45, 0.1).z), fov];
    S.dark = 1; S.wide(true); let on = true; S.par((function* () { for (let t = 0; on; t += yield) g.handset.rotation.z = t < 1 ? 0.09 * Math.sin(t * 70) : 0; })()); T.ring(sound); S.par(S.fade(0, 0.6)); const cam = S.shot(eye(4.6, 2.7, 1.5, 40), eye(3.7, 2.2, 1.5, 38), 14); let live = !cam.next().done; S.par((function* () { while (live) { const dt = yield; if (live) live = !cam.next(dt).done; } })());
    yield* S.wait(1.3); on = false; g.handset.visible = false; h.visible = true; dez.want.hands = [[-0.13, 1.5, 0.12], null]; sound.click(); yield* S.wait(0.35); for (const w of words) yield* S.line(w); sound.clank(); yield* S.fade(1, 0.45); live = false; S.wide(false); dez.leave(); h.visible = g.visible = false; [b.x, b.z] = was;
  }
  const face = (F, G) => { F.want.face = D.toward(F.want.x, F.want.z, G.want.x, G.want.z); F.see(G.g.position.clone().setY(G.want.y + 1.4)); };
  const held = (F, o, y = 1.05, z = 0.36, w = 0.16) => { F.want.hands = [[w, y, z], [-w, y, z]]; F.tick = () => { const q = F.g.localToWorld(V(0, y, z)); o.position.copy(q); o.rotation.y = F.want.face; }; };
  const empty = F => { F.want.hands = null; F.tick = null; };
  const honk = (v = 0.05) => { for (const f of [392, 494]) sound.tone({ type: 'sawtooth', freq: f, to: f, len: 0.32, vol: v }); };

  // ---- The phone by the newsstand. ----
  function* phone() {
    set('shop', 'J', 8.6); const p = P.booth, town = phones(), g = town.all[0].g, dez = D.folk(DEZ, p.x - 1.5, p.z + 2.3, 0.4, { rest: 1 }); lean(V(p.x + 0.78, 0, p.z + 0.35), PI / 2 * 0 + 0.1, 0.13);
    const roll = S.add(solid([[C(0.045, 0.045, 0.03, 12), 0xc98f4a, 0, 0, 0]])); dez.want.hands = [null, [-0.07, 1.36, 0.2]]; dez.tick = () => { dez.hand(1, roll.position); roll.position.y += 0.04; roll.rotation.x = 1.2; };
    S.dark = 1; S.wide(true); S.par(S.fade(0, 1.4)); S.title('October 1983'); const y = height(p.x, p.z); dez.want.look = [p.x - 6, y + 1.5, p.z + 12];
    yield* S.shot([V(p.x - 8.5, y + 1.5, p.z + 9.5), V(p.x - 0.5, y + 1.3, p.z + 0.5), 40], [V(p.x - 4.6, y + 1.35, p.z + 6.6), V(p.x - 0.2, y + 1.2, p.z + 0.6), 40], 5); S.title('');
    let on = true; S.par((function* () { while (on) { T.ring(sound); for (let t = 0; t < AGAIN && on;) { t += yield; g.handset.rotation.z = t < 1 ? 0.09 * Math.sin(t * 70) : 0; } } })());
    yield* S.wait(0.9); dez.see(V(p.x, y + 1.4, p.z)); dez.want.face = D.toward(dez.want.x, dez.want.z, p.x, p.z); yield* S.wait(1); yield* S.fade(1, 0.35); S.wide(false); dez.leave(); roll.visible = false;
    const q = off(p, 0.36), E = D.eyes({ x: q.x, z: q.z, face: PI, h: 1.56, pitch: -0.2, turn: [0.7, 0.4], fov: 60 }), arm = hand(SLEEVE); eyes(E); yield* S.fade(0, 0.4); yield* S.press('Pick up'); on = false;
    const h = g.handset, w = S.add(T.handset()), from = h.getWorldPosition(V(0, 0, 0)), ear = () => E.p(0.2, -0.08, 0.25); h.visible = false; w.position.copy(from); sound.click(); let up = 0, talk = true;
    S.par((function* () { for (let t = 0; t < 0.35;) { t += yield; arm.grip(E.p(0.34, -0.7, 0.3).lerp(from, ease(t / 0.35)), E.p(0.42, -0.5, 0.06), V(0, 1, 0), 0.016, 0.7); } while (talk) { up = Math.min(1, up + (yield) * 1.8); w.position.lerpVectors(from, ear(), ease(up)); w.rotation.set(0.25 * ease(up), E.yaw + PI, -0.2 * ease(up)); arm.grip(w.position, E.p(0.46, -0.5, 0.02), V(0, 1, 0).addScaledVector(E.f, -0.3 * up), 0.016, 0.75); } arm.hide(); w.visible = false; h.visible = true; })());
    yield* S.wait(0.7); yield* S.line('Four Corners Courier. Where are you?', 2.4); yield* S.line('By the newsstand.', 1.5); yield* S.line('You’re always by the newsstand.', 1.8); yield* S.line('You always call the newsstand.', 1.9); yield* S.wait(0.5);
    yield* S.line('Printer’s, out on East Road. An envelope for Professor Abbott, on the College steps.', 3.8); yield* S.line('What is it?', 1.1); yield* S.line('It says do not bend. So don’t.', 2); yield* S.wait(0.4);
    yield* S.line('And your landlord called. Mr. Ferrante. He wants October.', 3); yield* S.line('What did you tell him?', 1.5); yield* S.line('I said, who’s Dez?', 1.8); yield* S.press('Hang up'); talk = false; sound.clank(); yield* S.wait(0.4); yield* S.fade(1, 0.6); quiet();
  }

  // ---- East Road to the College, with a sail on. ----
  function* envelope() {
    let e = null; set('shop', 'J', 9.4, { wind: 16 }, g => { const q = T.envelope(); q.position.set(0, 1.25, -0.29); q.rotation.z = 0.12; g.userData.body?.add(q); }); const way = D.spread(P.envelope.route), town = phones(), talk = along([[0.1, 'Do not bend.'], [0.45, 'I’m not bending. The wind’s bending.'], [0.8, 'Nearly. Flat. Flat.']]); let next = 4, gust = 0, side = 1, felt = 0;
    S.dark = 1; S.par(S.fade(0, 0.7));
    yield* D.rideTo({ way, name: 'The College steps', lesson: { after: 3.2, words: () => S.btn('stick', 'Lean against the wind'), done: () => felt > 1 },
      during: (dt, i, k) => { town.step(dt); talk(k / way.length); if (!i) return; const v = Math.hypot(b.vx, b.vz); next -= dt;
        if (next < 0) { next = 3.6 + 2.2 * Math.random(); gust = 1; side = -side; for (let n = 0; n < 3; n++) sound.tone({ type: 'sawtooth', freq: 420, to: 180, at: n * 0.12, len: 0.5, vol: 0.02, noise: 1 }); }
        if (gust > 0) { gust -= dt / 0.9; felt += dt; const a = side * 0.34 * Math.sin(PI * clamp(gust, 0, 1)) * dt * Math.min(1, v / 5), s = Math.sin(a), c = Math.cos(a); b.heading += a; [b.vx, b.vz] = [b.vx * c + b.vz * s, b.vz * c - b.vx * s]; } } });
    yield* S.fade(1, 0.5); const p = P.college; set('shop', 'J', 9.6, { wind: 5 }); lean(V(p.x + 2.6, 0, p.z + 1), PI / 2, 0.1); S.wide(true);
    const prof = D.folk(PROFESSOR, p.x - 0.55, p.z - 0.2, PI / 2 * 0.8), dez = D.folk(DEZ, p.x + 0.55, p.z + 0.25, -PI / 2), y = height(p.x, p.z), o = S.add(T.envelope()); face(prof, dez); face(dez, prof); held(dez, o, 1.12, 0.36, 0.3); const back = S.add(T.bag()); dez.g.add(back); back.position.set(0, 1.15, -0.2);
    S.look(V(p.x + 0.7, y + 1.5, p.z + 3.6), V(p.x, y + 1.15, p.z), 40); yield* S.fade(0, 0.6); yield* S.line('Professor Abbott? It’s flat. I kept it flat.', 2.8); yield* S.line('Oh, well done.', 1.4);
    empty(dez); prof.do('take'); held(prof, o, 1.12, 0.36, 0.3); yield* S.wait(1.2);
    for (const [axis, w] of [['y', 0.2], ['x', 0.12]]) { for (let t = 0; t < 0.4;) { t += yield; o.scale[axis] = lerp(1, 0.5, ease(t / 0.4)); o.scale.z = 1 + 2 * ease(t / 0.4); } prof.want.hands = [[w, 1.12, 0.3], [-w, 1.12, 0.3]]; sound.snap(); yield* S.wait(0.35); }
    dez.want.look = [prof.want.x, y + 1.1, prof.want.z]; for (let t = 0; t < 0.6;) { t += yield; o.scale.setScalar(lerp(0.5, 0.24, t / 0.6)); } empty(prof); o.visible = false; yield* S.wait(0.9);
    yield* S.line('It said do not bend.', 1.7); yield* S.line('It’s from my mother. She writes that on everything.', 2.9); yield* S.wait(1.1); T.ring(sound); yield* S.wait(1.1); yield* S.fade(1, 0.6); quiet();
  }

  // ---- A cake, up the only hill in town. ----
  let tipped = 0;   // how it came through: 0 as it was, 1 leaning, 2 lying down
  function* cake() {
    set('shop', 'J', 13); D.near(false); yield* call(2, 'Where are you?', 'The College.', 'There’s a cake at Burnt Caramel. It’s for a birthday. Keep it level.');
    const p = P.bakery, y = height(p.x, p.z), town = phones(); { const w = D.folk(BAKER, p.x - 0.5, p.z, PI / 2), z = D.folk(DEZ, p.x + 0.55, p.z + 0.15, -PI / 2), o = S.add(T.box()); held(w, o, 0.98, 0.36); face(w, z); face(z, w); S.wide(true); S.look(V(p.x + 1.9, y + 1.45, p.z + 2.6), V(p.x, y + 1.15, p.z), 40); yield* S.fade(0, 0.5);
      yield* S.line('She’s six. They notice everything at six.', 2.6); empty(w); w.do('give'); held(z, o, 0.98, 0.36); yield* S.wait(1); yield* S.fade(1, 0.4); S.wide(false); w.leave(); z.leave(); o.visible = false; }
    // On the bars, on a strap. It leans the way a cake would, and that is how you see what you are doing to it.
    const boxes = [D.m, D.bare].map(g => { const o = T.box(), c = g.userData.L.clamp; o.position.set(0, c[1] + 0.03, c[2] + 0.1); const h = g.userData.steer; g.updateMatrixWorld(true); o.applyMatrix4(h.matrixWorld.clone().invert().multiply(g.matrixWorld)); h.add(o); o.q0 = o.quaternion.clone(); return o; });
    const way = D.spread(P.cake.route), talk = along([[0.04, 'Level.'], [0.3, 'Like a cup of soup. A birthday soup.']]), at = way.findIndex(q => q[1] < -134); let slop = 0, broke = false, pvx = 0, pvz = 0, lx = 0, lz = 0, said = 0, quietT = 0, ph = 0;
    S.par(S.fade(0, 0.6));
    yield* D.rideTo({ way, name: 'A birthday, at the top', lesson: { after: 0.6, words: () => S.btn('stick', 'Keep it level: turn gently, brake gently'), done: () => S.time && b.z < -14 },
      during: (dt, i, k) => { town.step(dt); talk(k / way.length); const s = Math.sin(b.heading), c = Math.cos(b.heading), ax = clamp((b.vx - pvx) / Math.max(dt, 0.008), -9, 9), az = clamp((b.vz - pvz) / Math.max(dt, 0.008), -9, 9); pvx = b.vx; pvz = b.vz; const e = Math.min(1, dt * 6);
        lx += ((ax * c - az * s) - lx) * e; lz += ((ax * s + az * c) - lz) * e; const hard = Math.max(0, Math.hypot(lx, Math.min(0, lz)) - 3); slop += hard * dt; quietT -= dt; ph += dt;
        for (const o of boxes) { o.quaternion.copy(o.q0); o.rotateZ(clamp(lx * 0.045, -0.3, 0.3)); o.rotateX(clamp(-lz * 0.03, -0.2, 0.2)); }
        if (hard > 1.2 && quietT < 0 && broke === false) { quietT = 5; S.say(['Easy.', 'Easy, easy.', 'That was the cake.', 'Sorry. Sorry, cake.'][said++ % 4]); }
        // The foot of the hill, and the plastic gives up. The spring lets the chain down to the smallest cog, and that is the gear there is.
        if (!broke && k >= at) { broke = true; sound.crack(); sound.snap(); sound.clank(); b.tune = { ...b.tune, cogs: [14], rings: [40] }; b.cog = b.ring = 0; b.queued.rear = b.queued.front = 0; S.par((function* () { yield* S.wait(0.5); yield* S.line('What was that?', 1.3); yield* S.line('That was my gears. I’ve got one gear.', 2.4); yield* S.wait(2); yield* S.line('It’s the wrong one.', 1.6); })()); }
        if (broke && i) { b.auto = false; const v = Math.hypot(b.vx, b.vz); if (i.pedal > 0.1 && v < 2.6) { b.vx += s * dt * (6.5 + 2 * Math.sin(ph * 4)); b.vz += c * dt * (6.5 + 2 * Math.sin(ph * 4)); } } } });
    tipped = slop < 2.5 ? 0 : slop < 8 ? 1 : 2; D.slop = slop; yield* S.fade(1, 0.5);
    // The top of the hill. Everybody there is waiting for it.
    set('shop', 'J', 13.6, {}, hide(['rearMech'])); const q = P.party, w = height(q.x, q.z), table = S.add(solid([[B(2.2, 0.04, 0.85), 0xf6f1e4, 0, 0.62, 0], [B(2.22, 0.2, 0.01), 0xf6f1e4, 0, 0.53, 0.43], [B(2.22, 0.2, 0.01), 0xf6f1e4, 0, 0.53, -0.43], ...[-1, 1].flatMap(s => [-1, 1].map(r => [C(0.025, 0.025, 0.62, 8), 0x8a5f38, s, 0.31, r * 0.36])), ...Array.from({ length: 7 }, (_, i) => [C(0.03, 0.024, 0.08, 10), [0xc9362b, 0x2f6fa8, 0xe3b23c][i % 3], -0.95 + i * 0.32, 0.68, i % 2 ? 0.26 : -0.27])])), tp = off(q, 0); table.position.copy(tp); table.rotation.y = q.face;
    for (const s of [-1.25, 1.25]) { const o = S.add(T.balloons(5, s > 0 ? 3 : 0)); o.position.copy(off(q, 0, s)); }
    const six = D.folk(SIX, off(q, -0.75).x, off(q, -0.75).z, q.face), kids = KIDS.map((k, i) => { const s = [-0.62, 0.62, -1.15, 1.2][i], f = D.folk(k, off(q, i > 1 ? -0.1 : -0.8, s).x, off(q, i > 1 ? -0.1 : -0.8, s).z, q.face + (i === 2 ? 1.2 : i === 3 ? -1.2 : 0)); f.want.face = q.face - (i > 1 ? Math.sign(s) * 1.2 : 0); return f; }), mom = D.folk(MOTHER, off(q, -1.5, 0.5).x, off(q, -1.5, 0.5).z, q.face), dez = D.folk(DEZ, off(q, 0.95, -0.35).x, off(q, 0.95, -0.35).z, q.face + PI), o = S.add(T.box()), it = S.add(T.cake(tipped)); it.visible = false;
    held(dez, o, 0.95, 0.36); const top = off(q, 0.02, -0.02, 0.645), all = [six, mom, ...kids]; for (const f of all) f.see(V(dez.want.x, w + 1.4, dez.want.z)); S.wide(true); S.look(off(q, 3.1, 1.75, 1.75), off(q, -0.5, 0, 0.92), 44); yield* S.fade(0, 0.6);
    yield* S.line('You’re late!', 1.2); yield* S.line('I’m six all day.', 1.8); empty(dez); dez.do('give'); const o0 = o.position.clone(); for (let t = 0; t < 0.5;) { t += yield; o.position.lerpVectors(o0, top, ease(t / 0.5)); } o.rotation.y = q.face; for (const f of all) f.see(top); yield* S.wait(0.4);
    S.look(off(q, 1.25, 0.35, 1.42), off(q, -0.25, 0, 0.8), 40); yield* S.wait(0.5); o.visible = false; it.visible = true; it.position.copy(top); it.rotation.y = q.face + 0.1; it.fire.visible = false; sound.footstep('leaves'); yield* S.wait(1.3);
    if (tipped === 0) { yield* S.line('It’s perfect.', 1.4); yield* S.line('It came up the hill?', 1.5); yield* S.line('It did most of the work.', 1.9); } else if (tipped === 1) { yield* S.line('It’s leaning.', 1.4); yield* S.line('It’s looking at who’s six.', 2); } else { yield* S.line('It’s lying down.', 1.5); yield* S.line('It was a long hill.', 1.7); yield* S.line('Can I have the lying down part?', 2); }
    it.fire.visible = true; yield* S.wait(1.1); six.do('nod'); sound.tone({ type: 'sawtooth', freq: 900, to: 300, len: 0.5, vol: 0.03, noise: 1 }); yield* S.wait(0.35); it.fire.visible = false; for (const f of [mom, ...kids]) f.do('cheer'); yield* S.wait(1.5);
    S.look(off(q, 3.1, 1.75, 1.75), off(q, -0.4, 0, 0.92), 42); for (const f of all) f.see(V(dez.want.x, w + 1.4, dez.want.z)); const bit = S.add(T.slice()); six.do('offer'); held(dez, bit, 0.98, 0.34, 0.06); yield* S.line('You get a corner.', 1.6); yield* S.line('It’s round.', 1.1); yield* S.line('It’s a round corner.', 1.8); yield* S.wait(0.5); yield* S.fade(1, 0.7); quiet();
  }

  // ---- The curb outside Hollis Square Cycles. ----
  function* curb() {
    set('shop', 'J', 15.2, {}, hide(['rearMech'])); const p = P.curb, at = off(p, 0.75), g = K.upside(at, PI / 2), L = g.userData.L, hub = () => g.localToWorld(V(-0.075, L.rear[1], L.rear[2])), hang = () => g.localToWorld(V(-0.078, L.rear[1] - 0.034, L.rear[2] + 0.004));
    b.crank = 1; const y = at.y, E = D.eyes({ ...off(p, -0.12, -0.18), face: 0, h: 1.2, pitch: -0.5, turn: [0.8, 0.45], fov: 56 }), arm = hand(SLEEVE), old = T.simplex(), h = hang(); eyes(E); S.add(old.a); S.add(old.z); for (const o of [old.a, old.z]) { o.position.copy(h); o.rotation.set(PI, PI / 2, 0); } old.z.position.y += 0.03;
    const gil = D.folk(GIL, off(p, 1.45, 0.95).x, off(p, 1.45, 0.95).z, PI + 0.55, { rest: 1 }); gil.see(V(h.x, h.y, h.z)); E.yaw = D.toward(E.at.x, E.at.z, h.x, h.z);
    S.dark = 1; yield* S.fade(0, 0.8); yield* S.wait(0.5); yield* S.line('What happened to it?', 1.6); yield* S.line('I changed gear.', 1.4); yield* S.press('Take a look');
    // It comes off in the hand.
    yield* get(arm, E, old.z, { secs: 0.5, up: 0.02, r: 0.014, gone: false }); arm.hide(); sound.snap(); const show = () => { old.z.position.copy(E.p(0.1, -0.13, 0.42)); arm.grip(E.p(0.1, -0.12, 0.42), E.p(0.42, -0.5, 0.05), E.u, 0.014, 0.75); }; let see = true; S.par((function* () { let t = 0; while (see) { t += yield; show(); old.z.rotation.y = PI / 2 + t; } arm.hide(); old.z.visible = false; })());
    gil.see(E.at); yield* S.wait(0.6); yield* S.line('It’s plastic.', 1.3); yield* S.line('It was the future.', 1.7); yield* S.wait(0.7); see = false;
    // The cigar box, and what is in it.
    gil.want.hands = [[0.12, 1.0, 0.36], [-0.12, 1.0, 0.36]]; const tray = S.add(T.cigars()), nu = S.add(T.suntour()), foot = V(p.x + 0.42, y + 0.59, p.z + 0.36), stool = S.add(solid([[C(0.17, 0.17, 0.03, 16), 0x8a5f38, 0, 0.575, 0], ...[0, 1, 2].map(i => [C(0.012, 0.018, 0.57, 6), 0x5f4630, 0.1 * Math.sin(i * 2.1), 0.285, 0.1 * Math.cos(i * 2.1)])])); stool.position.set(foot.x, y, foot.z);
    held(gil, tray, 1.0, 0.36); nu.visible = false; yield* S.wait(0.7); yield* S.line('Here. Harukaze. Off a tandem.', 2.2); empty(gil); gil.do('give'); const t0 = tray.position.clone(); for (let t = 0; t < 0.6;) { t += yield; tray.position.lerpVectors(t0, foot, ease(t / 0.6)); } sound.clank(); nu.visible = true; nu.position.copy(foot).add(V(0, 0.075, 0)); nu.rotation.set(PI / 2, 0.4, 0); yield* K.turn(E, foot, 0.5);
    yield* S.line('It’s shifted for two people. You’ll bore it.', 2.6); yield* S.line('How much?', 1); yield* S.line('Five dollars.', 1.2); yield* S.line('I’ve got four.', 1.3); yield* S.wait(0.6); yield* S.line('What’s in the napkin?', 1.6); yield* K.turn(E, V(gil.want.x, y + 1.45, gil.want.z), 0.5);
    yield* S.press('Four dollars and a corner of cake'); const c = S.add(T.slice()); yield* put(arm, E, c, V(foot.x - 0.02, foot.y + 0.06, foot.z + 0.18), { secs: 0.6, up: 0.02, r: 0.03 }); held(gil, c, 1.18, 0.3, 0.05); yield* S.wait(0.7); yield* S.line('It’s got a six on it.', 1.7); yield* S.line('It’s round, too.', 1.5); yield* K.turn(E, h, 0.6);
    // On a claw that hangs from the axle: nobody drilled this frame for anything.
    yield* S.press('Hang it on the axle'); const n0 = nu.position.clone(); old.a.visible = false; for (let t = 0; t < 1;) { t += yield; const k = ease(t); nu.position.lerpVectors(n0, hub(), k); nu.position.y += 0.1 * Math.sin(k * PI); nu.rotation.set(lerp(PI / 2, PI, k), lerp(0.4, PI / 2, k), 0); arm.grip(nu.position.clone().add(V(0, 0.03, -0.01)), E.p(0.42, -0.5, 0.05), E.u, 0.016, 0.72); } sound.click(); arm.hide();
    const key = S.add(T.wrench()); let on = true, turn = 0; S.par((function* () { while (on) { yield; const o = hub(), a = 0.5 + 0.5 * Math.sin(turn), way = V(Math.sin(a), Math.cos(a), 0); key.position.copy(o).add(V(0, 0, -0.03)).addScaledVector(way, 0.08); key.rotation.set(0, 0, -a); arm.grip(o.clone().add(V(0, 0, -0.035)).addScaledVector(way, 0.14), E.p(0.44, -0.4, 0.04), way, 0.012, 0.8); } key.visible = false; arm.hide(); })());
    let tick = 0; yield* S.hold('Do it up', 1.8, (k, dt) => { if (!S.on) return; turn += dt * 5; if ((tick -= dt) < 0) { tick = 0.42; sound.ratchet(); } }); on = false; yield* S.fade(1, 0.25);
    // The bike as it is now, and the cranks turned by hand, up through all of them.
    set('vgt', 'J', 15.4); nu.visible = false; const r = K.upside(at, PI / 2); D.near(true); b.crank = 1; yield* S.fade(0, 0.25); yield* S.press('Turn the cranks'); const pedal = V(0, 0, 0); let v = 0, n = 0; const wheel = r.userData.rearWheel;
    for (let t = 0; t < 4.6;) { const dt = yield; t += dt; v += ((t < 3.8 ? 1 : 0.1) - v) * dt * 3; b.crank += dt * 5.5 * v; if (r.userData.crank) r.userData.crank.rotation.x = b.crank; if (wheel) wheel.rotation.x += dt * 13 * v; const a = b.crank; pedal.set(-0.12, r.userData.L.bb[1] - 0.17 * Math.cos(a), r.userData.L.bb[2] - 0.17 * Math.sin(a)); if (t < 3.8) arm.grip(r.localToWorld(pedal), E.p(0.42, -0.42, 0.04), V(0, 0, 1), 0.016, 0.7); else arm.hide(); if (t > 0.9 + n * 0.55 && n < 5) { n++; sound.shift(false, 0.9, true, true); sound.shiftLand(false, true); } }
    gil.see(E.at); yield* S.line('Listen to that.', 1.5); yield* S.line('That’ll outlast the bike.', 2); yield* S.line('Nothing’s outlasting this bike.', 2.2); yield* S.fade(1, 0.7); quiet();
  }

  // ---- Tuesday's fish. ----
  const COATS = ['ginger', 'black', 'grey', 'calico', 'tuxedo', 'cream', 'tabby', 'ginger', 'grey'];
  // They sit about along the way, and get up and come along behind. where: how far along each is (0 to 1), and which side.
  const followers = (way, n) => {
    const trail = [], all = Array.from({ length: n }, (_, i) => { const c = T.cat(COATS[i % COATS.length]), k = Math.floor(way.length * (0.16 + 0.66 * i / n)), [x, z] = way[k], f = D.toward(...way[k - 2], ...way[k + 2]), s = i % 2 ? 4.2 : -4.2; S.add(c.root); Object.assign(c, { x: x + Math.cos(f) * s, z: z - Math.sin(f) * s, face: f + (s > 0 ? -PI / 2 : PI / 2), k, on: false, v: 0 }); return c; });
    return { all, count: () => all.filter(c => c.on).length, step(dt, k, t) {
      const l = trail.at(-1); if (!l || Math.hypot(l[0] - b.x, l[1] - b.z) > 0.4) trail.push([b.x, b.z]); let m = 0;
      for (const c of all) { if (!c.on && k > c.k + 2) { c.on = true; D.meow(0.05); } let v = 0;
        if (c.on) { const q = trail[Math.max(0, trail.length - 1 - Math.round((2.6 + 1.25 * m) / 0.4))], a = 0.45 * Math.sin(m * 2.3 + t * 0.7), dx = q[0] + a - c.x, dz = q[1] + a - c.z, d = Math.hypot(dx, dz); m++; if (d > 0.35) { v = Math.min(15, 0.6 + d * 2.2); const s = Math.min(d, v * dt); c.x += dx / d * s; c.z += dz / d * s; c.face += D.wrap(Math.atan2(dx, dz) - c.face) * Math.min(1, dt * 8); } }
        c.v += (v - c.v) * Math.min(1, dt * 8); c.root.position.set(c.x, height(c.x, c.z), c.z); c.root.rotation.y = c.face; c.step(dt, c.v > 0.3 ? c.v : 0, t); }
    } };
  };
  const fishBack = g => { const f = T.fish(); f.position.set(0.05, 1.3, -0.29); f.rotation.z = -0.5; g.userData.body?.add(f); };
  // The kitchen door, with however many of them round it.
  function* door(cats, hour, script) {
    yield* S.fade(1, 0.45); const p = P.kitchen, y = height(p.x, p.z), chef = D.folk(CHEF, p.x, p.z - 0.2, PI), dez = D.folk(DEZ, p.x - 0.1, p.z - 1.45, 0), f = S.add(T.fish()); lean(V(p.x + 2.4, 0, p.z - 1.2), PI / 2, 0.1); D.clock(hour); held(dez, f, 1.05, 0.34, 0.1); f.rotation.z = 0; const n = cats.all.length;
    cats.all.forEach((c, i) => { const a = -PI / 2 + PI * (i + 0.5) / n, r = 1.25 + 0.45 * (i % 2); c.x = dez.want.x + Math.sin(a) * r * 1.35; c.z = dez.want.z - Math.cos(a) * r; c.face = D.toward(c.x, c.z, dez.want.x, dez.want.z); c.q.sit = 1; c.q.swing = 0; c.root.position.set(c.x, height(c.x, c.z), c.z); c.root.rotation.y = c.face; }); let t = 0, over = false; S.par((function* () { while (!over) { const dt = yield; t += dt; for (const c of cats.all) { c.q.headDown = 0; c.step(dt, 0, t); } } })());
    chef.see(V(dez.want.x, y + 1.4, dez.want.z)); dez.see(V(chef.want.x, y + 1.4, chef.want.z)); S.wide(true); S.look(V(p.x - 3.3, y + 1.55, p.z - 4.3), V(p.x + 0.1, y + 0.75, p.z - 1), 42); yield* S.fade(0, 0.6); yield* script(chef, dez, f); over = true; yield* S.fade(1, 0.7); quiet();
  }
  function* fish() {
    set('vgt', 'J', 16.4, {}, fishBack); yield* call(1, 'Where are you?', 'On a curb.', 'It’s Tuesday. The Stopping Place wants its fish, from the boat on Coast Road.', 'I’ve got ten gears again.', 'That’s nice, dear.');
    const way = D.spread(P.fish.route), town = phones(), cats = followers(way, 9); let t = 0, seen = 0, n0 = b.shifts; const talk = along([[0.13, 'Is somebody there?'], [0.4, 'No.'], [0.55, 'Shoo. All of you.'], [0.72, 'It isn’t for you.'], [0.88, 'Act natural.']]); S.par(S.fade(0, 0.7));
    yield* D.rideTo({ way, name: 'The Stopping Place', lesson: { after: 1.5, words: () => input.using === 'touch' ? 'Ten gears again. It shifts by itself' : S.btn('up', 'Ten gears again. Shift'), done: () => input.using === 'touch' ? (seen += 0.016) > 3 : b.shifts !== n0 && !b.auto }, during: (dt, i, k) => { t += dt; town.step(dt); cats.step(dt, k, t); talk(k / way.length); } });
    yield* door(cats, 17, function* (chef, dez, f) { yield* S.line('One fish.', 1.2); empty(dez); held(chef, f, 1.05, 0.34, 0.1); f.rotation.z = 0; yield* S.wait(1.1); chef.see(V(dez.want.x - 0.8, height(dez.want.x, dez.want.z) + 0.2, dez.want.z - 1)); yield* S.wait(1); yield* S.line('What are those?', 1.6); D.meow(0.06); yield* S.wait(0.6); yield* S.line('They came with it.', 1.8); yield* S.wait(1.2); });
  }

  // ---- A ring, and the bells have started. ----
  function* ring() {
    set('vgt', 'J', 11.3); yield* call(6, 'Where are you?', 'Garden Street.', 'Good. The jeweler’s got a ring there for the church, and the church has got everything else.', 'When’s it for?', 'Listen.');
    const way = D.spread(P.ring.route), town = phones(), talk = along([[0.06, 'I’ll wear it. I can’t lose it if I’m wearing it.'], [0.35, 'Sorry! Wedding!'], [0.7, 'Tell them to talk slower!']]); let next = 0.5; S.par(S.fade(0, 0.6));
    yield* D.rideTo({ way, name: 'The church', stop: false, within: 4, during: (dt, i, k) => { town.step(dt); talk(k / way.length); if ((next -= dt) < 0) { next = 3.4; sound.townBell(0, 30 + 160 * (1 - k / way.length)); } } });
    yield* S.fade(1, 0.35);
  }

  // ---- Up the aisle. ----
  function* aisle() {
    set('vgt', 'J', 11.5); const p = P.church, Y = height(p.x, p.z) + 140, set0 = S.add(T.church()); set0.position.set(p.x, Y, p.z); const at = (x, z, y = 0) => V(p.x + x, Y + 0.06 + y, p.z + z), stand = (who, x, z, f, more) => { const F = D.folk(who, p.x + x, p.z + z, f, more); F.y = Y + 0.06; return F; };
    const vicar = stand(VICAR, 0, -5.4, 0), groom = stand(GROOM, 0.62, -4.3, PI + 0.5), bride = stand(BRIDE, -0.62, -4.3, PI - 0.5), dress = T.gown(); vicar.y = Y + 0.21; bride.g.add(dress); vicar.g.add(T.collar());
    const sat = [[MOTHER, -1.7, 3.6], [PROFESSOR, 1.7, 3.6], [NORA, 1.9, 2], [KIDS[1], -1.6, 0.4], [GIL, 2.6, 0.4], [BAKER, -2.6, 2], [DRIVER, -2.4, -1.2], [CHEF, 1.8, -1.2]].map(([w, x, z]) => stand(w, x, z, PI, { sit: 1, seat: 0.47 })), all = [vicar, groom, bride, ...sat];
    // Ridden, but not under the game's own physics: this floor is the story's.
    let z = 5.6, v = 1.6, crank = 0, cam = 0; const lay = dt => { Object.assign(b, { x: p.x, z: p.z + z, y: Y + 0.06, heading: PI, vx: 0, vz: -v, lean: 0, steer: 0, pitch: 0, grounded: true, wheelie: 0 }); b.crank += v * dt * 1.35; D.pose(v > 0.3, dt); };
    Object.assign(b, { foot: 0, stand: 0 }); D.show('ride'); lay(0.02); D.near(false); S.wide(true); let going = true, t = 0; const mind = V(0, 0, 0); S.par((function* () { while (going) { const dt = yield; t += dt; mind.copy(at(0, z, 1.4)); for (const F of all) F.see(mind); cam += (z + 2.9 - cam) * (cam ? Math.min(1, dt * 4) : 1); cam = Math.min(cam, 7.2); S.look(at(0.25, cam, 1.95), at(0, z - 2.6, 1.05), 58); } })());
    S.dark = 1; S.par(S.fade(0, 0.35)); S.par((function* () { yield* S.wait(0.7); S.say('And do you have the ring?', 2); })()); S.hint(S.btn('pedal', 'Up the aisle'));
    while (z > -2.5) { const dt = yield, i = input.ride(b, dt), go = i.pedal > 0.1 || t > 5; v += ((go ? 4.2 : 1.1) * clamp((z + 3.1) / 3, 0.12, 1) - v) * Math.min(1, dt * 2.2); z -= v * dt; lay(dt); if (go) S.hint(); sound.update(b, i, b.tune, dt); }
    S.hint(); D.hush(); sound.kickstand?.(); yield* S.wait(0.6); yield* S.line('Yes.', 1); yield* S.fade(1, 0.35); going = false;
    // Off it comes. In a while.
    lean(V(p.x + 1.5, 0, p.z - 1.9), PI, -0.12); D.bare.position.y = Y + 0.06; const dez = stand(DEZ, 0.9, -3.4, -PI / 2), gold = S.add(T.theRing()); gold.visible = false; for (const F of [groom, bride]) { F.want.x = p.x + (F === groom ? -0.05 : -0.95); F.want.z = p.z - 3.4; F.want.face = PI / 2 - (F === groom ? 0.45 : 0.15); F.see(null); } vicar.want.x = p.x - 0.1; for (const F of [groom, vicar]) F.see(at(0.4, -3.4, 1)); bride.see(at(0.4, -3.4, 1.1)); dez.see(at(-0.05, -3.4, 1.5)); const eye = [at(1.0, 0.35, 1.75), at(-0.15, -3.6, 0.95)]; S.look(...eye, 42);
    dez.want.hands = [[0, 1.08, 0.46], null]; groom.want.hands = null; yield* S.fade(0, 0.5); yield* S.line('You’re late.', 1.2); yield* S.line('Nice suit.', 1.2); yield* S.line('The suit’s late too.', 1.7); yield* S.wait(0.3); yield* S.line('It’s stuck.', 1.3);
    groom.want.hands = [[0.05, 1.1, 0.44], [-0.05, 1.05, 0.44]]; const line = [groom], tug = function* () { sound.creak(0.5); const x0 = [dez, ...line].map(F => F.want.x); for (let q = 0; q < 1.1;) { q += yield; const k = Math.sin(PI * clamp(q / 1.1, 0, 1)); [dez, ...line].forEach((F, i) => { F.want.x = x0[i] - (i ? 0.16 : 0.1) * k; }); } };
    yield* S.press('Pull'); yield* tug(); yield* S.line('Ow.', 0.8);
    bride.want.hands = [[0.12, 1.02, 0.42], [-0.12, 1.02, 0.42]]; bride.want.x = p.x - 0.66; line.push(bride); yield* S.press('Pull'); yield* tug(); yield* S.line('Has anybody got any butter?', 1.8); yield* S.wait(0.2); S.par(vicar.walk(p.x - 1.35, p.z - 3.4, 1.6)); yield* S.wait(1.1); vicar.y = Y + 0.06; vicar.want.x = p.x - 1.3; vicar.want.z = p.z - 3.4; vicar.want.face = PI / 2; vicar.want.hands = [[0.12, 1.0, 0.42], [-0.12, 1.0, 0.42]]; line.push(vicar); yield* S.wait(0.4);
    yield* S.press('Everybody pull'); S.par(tug()); yield* S.wait(0.7); sound.tone({ type: 'sine', freq: 300, to: 1200, len: 0.12, vol: 0.18 }); for (const F of [dez, ...line]) F.want.hands = null; for (const F of line) F.want.x -= 0.3; dez.want.x += 0.35;
    // It goes up, comes down, and rolls the whole length of its own mind.
    gold.visible = true; gold.scale.setScalar(2.4); let k = 0; for (; k < 0.95;) { k += yield; const q = k / 0.95; gold.position.copy(at(0.3 - 0.5 * q, -3.4 + 1.7 * q, 1.05 + 2.6 * q - 3.6 * q * q)); gold.rotation.set(k * 14, 0, k * 9); for (const F of [dez, ...line]) F.see(gold.position); }
    sound.tone({ type: 'triangle', freq: 3300, to: 3200, len: 0.35, vol: 0.05 }); S.look(at(0.42, 0.25, 0.6), at(-0.2, -1.75, 0.1), 38); for (let q = 0; q < 2.8;) { const dt = yield; q += dt; const a = q * 2.6, r = 0.42 * Math.exp(-q * 0.62); gold.position.copy(at(-0.2 + r * Math.sin(a), -1.6 + r * Math.cos(a), 0.034 * Math.cos(clamp((q - 2.1) / 0.7, 0, 1) * 1.45))); gold.rotation.set(0, a + PI, clamp((q - 2.1) / 0.7, 0, 1) * 1.45); if (q > 2 && Math.random() < 0.5) sound.tone({ type: 'triangle', freq: 3600, to: 3500, len: 0.04, vol: 0.02 }); }
    yield* S.wait(0.7); S.look(at(0.3, -1.0, 1.55), at(-0.75, -3.5, 1.32), 36); bride.see(at(0.2, -1.2, 1.4)); yield* S.wait(0.4); yield* S.line('I do!', 1.1); vicar.see(at(-0.66, -3.4, 1.5)); yield* S.line('Not yet.', 1.3); yield* S.wait(0.6); yield* S.fade(1, 0.7); quiet();
  }

  // ---- Six o'clock, and nothing in the bag. ----
  // The brake cables' housing between the levers and the frame, which goes where the bars go.
  const hung = g => (g.userData.slots.brakeHousing ?? []).filter(o => o.parent === g.userData.steer);
  // Handlebars hit by something: turned and dropped about the clamp, whatever is on them with them.
  const bent = g => { const c = g.userData.L.clamp, at = V(0, c[1], c[2]), m = new THREE.Matrix4().makeTranslation(at.x, at.y, at.z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.35, 0.34, 0.3))).multiply(new THREE.Matrix4().makeTranslation(-at.x, -at.y, -at.z)); g.updateMatrixWorld(true); for (const n of ['bars', 'grips', 'levers']) for (const o of g.userData.slots[n] ?? []) { const q = o.parent.matrixWorld; o.applyMatrix4(q.clone().invert().multiply(m).multiply(q)); }
    // The housing goes with the levers at one end and stays in its stops, by the top of the head tube, at the other.
    const L = g.userData.L, top = V(0, L.headTop[1], L.headTop[2]), p = V(0, 0, 0), w = V(0, 0, 0); for (const h of hung(g)) h.traverse(o => { if (!o.isMesh) return; o.geometry = o.geometry.clone(); const a = o.geometry.attributes.position, q = o.matrixWorld, back = q.clone().invert(); for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(q); w.copy(p).applyMatrix4(m); p.lerp(w, ease(clamp((p.distanceTo(top) - 0.1) / 0.1, 0, 1))).applyMatrix4(back); a.setXYZ(i, p.x, p.y, p.z); } o.geometry.computeBoundingSphere(); }); };
  function* wagon() {
    set('vgt', 'J', 17.35, { sky: 'high' }); const way = D.spread(P.home.route), list = []; for (let i = 0; i < 30; i++) { const x = 180 - i * 7.6; if (Math.abs(x) < 14 || Math.abs(x + 45) < 7) continue; list.push({ x, z: -4.75, face: -PI / 2, kind: ['sedan', 'hatch', 'wagon', 'sedan', 'van'][i * 3 % 5], color: T.PAINTS[i * 7 % 10] }); if (i % 3) list.push({ x: x + 2, z: 4.75, face: PI / 2, kind: ['wagon', 'sedan', 'sedan', 'hatch'][i % 4], color: T.PAINTS[(i * 3 + 4) % 10] }); }
    const X = -45, row = T.cars(D, list), car = S.add(T.doorCar(D, { x: X, z: -4.75, face: -PI / 2, color: 0x8c7a3c })), town = phones(), talk = along([[0.06, 'Nothing.'], [0.2, 'Nothing in the bag. Nobody waiting.'], [0.5, 'I could go anywhere on this.']]); S.add(row.root); let hit = false;
    S.dark = 1; S.par(S.fade(0, 0.9));
    yield* D.rideTo({ way, name: 'Home', stop: false, until: () => hit || b.x < X + 6.5, during: (dt, i, k) => { talk(k / way.length); row.hit(b); } });
    // Into its door, whoever is steering.
    const v = Math.max(5, Math.min(8, Math.hypot(b.vx, b.vz))), x0 = b.x, z0 = b.z, x1 = X + 0.15, zone = [b.x + 4.4, -0.4]; const secs = (x0 - x1) / v; let k = 0; b.heading = -PI / 2; S.wide(true); const y = height(X, -3); S.par((function* () { yield* S.wait(Math.max(0, secs - 0.42)); sound.thunk(); for (let t = 0; t < 0.24;) { t += yield; car.open(ease(t / 0.24)); } })());
    for (let t = 0; t < secs;) { const dt = yield; t += dt; k = Math.min(1, t / secs); Object.assign(b, { x: lerp(x0, x1, k), z: lerp(z0, -3.05, ease(k)), vx: -v, vz: 0, heading: -PI / 2, steer: 0 }); b.y = height(b.x, b.z); D.pose(false, dt); S.look(V(b.x + 4.6, y + 1.9, b.z + 0.9), V(b.x - 3, y + 1, b.z - 0.3), 56); }
    S.dark = 1; D.hush(); D.show('none'); sound.bonk(); sound.land(1); sound.crack(); sound.clank(); input.rumble?.(1, 1, 260); yield* S.wait(1.7);
    // What is left.
    D.clock(17.55); set('vgt', 'J', 17.55, { sky: 'high' }, bent); D.near(false); lean(V(X - 2.1, 0, -2.4), -PI / 2 + 0.5, 0); const g = D.bare; g.rotation.set(0, -PI / 2 + 0.5, 1.5); g.position.y = height(X - 2.1, -2.4) + 0.12; car.open(1); const w = height(X, -6);
    const dez = D.folk(DEZ, X + 1.9, -6.35, 0.1, { sit: 'knees' }), nora = D.folk(NORA, X + 0.9, -3.0, -0.6); dez.want.x = X - 1.9; dez.want.z = -2.9 + 0.9; dez.want.face = 0.4; dez.want.hands = [[0.06, 0.55, 0.3], [-0.02, 0.5, 0.3]]; nora.want.x = X + 0.85; nora.want.z = -2.6; face(nora, dez); dez.see(V(X - 2.4, w + 0.4, -2.6));
    S.look(V(X - 4.6, y + 1.25, 1.7), V(X - 1.2, y + 0.7, -2.5), 42); yield* S.fade(0, 1); yield* S.line('I looked. I did look.', 2); yield* S.line('I saw you looking.', 1.8); yield* S.wait(0.6); yield* S.line('Is it broken?', 1.3); yield* S.wait(0.5); yield* S.line('It’s just the bars. The fork’s straight.', 2.4); yield* S.line('I meant your arm.', 1.6); dez.see(V(nora.want.x, y + 1.4, nora.want.z)); yield* S.line('Oh. No. It’s only sore.', 1.9); yield* S.wait(0.7);
    yield* S.line('I’ve got a Pemberton in the garage. A three-speed. It was my mother’s.', 3.4); nora.do('shrug'); yield* S.line('She doesn’t need the handlebars. Would they fit?', 2.8); yield* S.line('They’d fit.', 1.4); yield* S.wait(0.8); yield* S.fade(1, 0.9); quiet();
  }

  // ---- The cellar on Garden Street. Other bars, and the other letter. ----
  // Only the bars of a build and the cables on them, as one thing to hold, standing where they would be on the bike as it is.
  const loose = (build, more) => { const g = fine(true, () => buildBike(build, { rider: false })); more?.(g); for (const [n, l] of Object.entries(g.userData.slots)) if (!['bars', 'grips', 'levers', 'stem'].includes(n)) l.forEach(o => { o.visible = false; }); hung(g).forEach(o => { o.visible = true; }); fuse(g); S.add(g); return g; };
  function* bars() {
    const p = P.gate, Y = height(p.x, p.z) + 160, none = g => { hide(['bars', 'grips', 'levers', 'stem'])(g); hung(g).forEach(o => { o.visible = false; }); }; set('vgt', 'J', 22, { sky: 'high' }, none); const room = S.add(T.cellar()), at = (x, z, y = 0) => V(p.x + x, Y + y, p.z + z); room.position.set(p.x, Y, p.z);
    const lamp = new THREE.PointLight(0xffe2b8, 4, 7, 1.3); lamp.position.copy(at(0, -0.3, 1.8)); S.add(lamp); const fill = new THREE.HemisphereLight(0xffe3bd, 0x6a5040, 0.7); S.add(fill);
    let g = lean(at(0, 0), PI / 2, 0); g.position.y = Y; g.updateMatrixWorld(true); const c = g.userData.L.clamp, head = g.localToWorld(V(0, c[1], c[2])), was = loose(BIKES.vgt, bent), now = loose(BIKES.dez); for (const o of [was, now]) { o.rotation.order = 'YXZ'; o.position.copy(g.position); o.rotation.copy(g.rotation); } now.visible = false;
    const E = D.eyes({ x: head.x - 0.12, z: p.z + 0.86, face: PI, h: 0, pitch: -0.42, turn: [0.6, 0.4], fov: 58 }), arm = hand(SLEEVE); E.at.y = Y + 1.46; eyes(E); S.dark = 1; yield* S.fade(0, 1); yield* S.wait(0.5); yield* S.line('Four dollars, a piece of cake, and now this.', 2.6);
    const spin = S.add(T.wrench(0.13)); let on = true, turn = 0, tick = 0; S.par((function* () { while (on) { yield; const a = 0.9 + 0.5 * Math.sin(turn), way = V(Math.cos(a), 0.12, Math.sin(a)); spin.position.copy(head).add(V(0, 0.03, 0)).addScaledVector(way, 0.06); spin.quaternion.setFromUnitVectors(V(0, 1, 0), way.clone().normalize()); arm.grip(head.clone().add(V(0, 0.035, 0)).addScaledVector(way, 0.12), E.p(0.42, -0.45, 0.04), way, 0.011, 0.8); } spin.visible = false; arm.hide(); })());
    const work = (k, dt) => { if (!S.on) return; turn += dt * 6; if ((tick -= dt) < 0) { tick = 0.4; sound.ratchet(); } }; yield* S.hold('Undo the bolt', 1.4, work); on = false; sound.clank();
    const move = function* (o, from, to, secs) { const o0 = o.position.clone(); o.visible = true; for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs), d = from.clone().lerp(to, k); d.y += 0.1 * Math.sin(PI * k); o.position.copy(g.position).add(d); arm.grip(head.clone().add(d).add(V(-0.02, 0.02, 0.11)), E.p(0.42, -0.5, 0.04), V(0.2, 0, 1), 0.014, 0.8); } arm.hide(); return o0; };
    yield* S.press('Lift them off'); yield* move(was, V(0, 0, 0), V(-0.9, -0.9, 0.55), 1); was.visible = false; sound.clank(); yield* S.wait(0.3);
    yield* S.press('Her mother’s'); yield* move(now, V(-0.9, -0.9, 0.55), V(0, 0, 0), 1.2); sound.click(); on = true; spin.visible = true; S.par((function* () { while (on) { yield; const a = 0.9 + 0.5 * Math.sin(turn), way = V(Math.cos(a), 0.12, Math.sin(a)); spin.position.copy(head).add(V(0, 0.03, 0)).addScaledVector(way, 0.06); spin.quaternion.setFromUnitVectors(V(0, 1, 0), way.clone().normalize()); arm.grip(head.clone().add(V(0, 0.035, 0)).addScaledVector(way, 0.12), E.p(0.42, -0.45, 0.04), way, 0.011, 0.8); } spin.visible = false; arm.hide(); })());
    yield* S.hold('Do it up', 1.4, work); on = false; yield* S.wait(0.6); yield* S.line('You look like somebody’s aunt.', 2.2); yield* S.wait(0.5); yield* S.fade(1, 0.5);
    // Upside down, to see that nothing else got bent. And there it is.
    let strips = null; now.visible = false; set('dez', null, 22, { sky: 'high' }, q => { mark(q, marksOf('J')); strips = mark(q, ['D']); q.userData.letter = strips; }); D.near(true); strips = D.bare.userData.letter; for (const m of strips) m.visible = false;
    g = K.upside(at(0, 0), PI / 2); g.updateMatrixWorld(true); const bb = g.localToWorld(V(0.006, g.userData.L.bb[1] - 0.021, g.userData.L.bb[2])); E.shut = true; yield; const F = D.eyes({ x: bb.x, z: bb.z + 0.34, face: PI, h: 0, pitch: -1.02, turn: [0.15, 0.15], fov: 30 }); F.at.set(bb.x - 0.02, bb.y + 0.38, bb.z + 0.22); eyes(F, 0.4);
    yield* S.fade(0, 0.7); yield* S.wait(1.6); yield* S.line('J.', 1); yield* S.wait(0.9); yield* S.line('Who’s J?', 1.4); yield* S.wait(1);
    const k = S.add(T.key()), tip = V(0, 0, 0); let go = 0, done = false; S.par((function* () { let t = 0; while (!done) { t += yield; strips[Math.min(strips.length - 1, Math.floor(go * strips.length))].getWorldPosition(tip); tip.x += 0.0014 * Math.sin(t * 38) * (S.on ? 1 : 0); const way = F.p(0.6, 0.3, -0.55).sub(F.at).normalize(); k.position.copy(tip).addScaledVector(way, 0.026); k.quaternion.setFromUnitVectors(V(0, 1, 0), way); arm.grip(tip.clone().addScaledVector(way, 0.05), F.p(0.42, -0.3, 0.02), way, 0.006, 0.8); } k.visible = false; arm.hide(); })());
    yield* S.hold('Door key', 2.6, q => { go = q; strips.forEach((m, i) => { m.visible = i < q * strips.length; }); if (Math.random() < 0.25) sound.tone({ type: 'sawtooth', freq: 2100 + 700 * Math.random(), to: 1500, len: 0.04, vol: 0.008, noise: 1 }); }); strips.forEach(m => { m.visible = true; }); done = true; yield* S.wait(1); yield* S.line('D. Pleased to meet you.', 2.2); yield* S.wait(0.8); yield* S.fade(1, 0.9); F.shut = true; quiet();
  }

  // ---- The Tuesday after. All of College Avenue has stopped. ----
  function* jam() {
    set('dez', 'D', 10.6, { month: NOVEMBER, sky: 'high' }, fishBack); yield* call(4, 'Where are you?', 'Coming in from the boat. With the fish.', 'How’s the wrist?', 'Upright.', 'There’s some traffic, dear.');
    // A way that winds between them, and the cars set down on both sides of it.
    const { from, to } = P.jam, mid = x => 2 * Math.sin((from - x) * 0.06) + 0.7 * Math.sin((from - x) * 0.023 + 1), way = [], list = []; for (let x = from; x >= to; x -= 2) way.push([x, mid(x)]); let n = 0;
    for (let x = from - 12; x > to + 9; x -= 6.1) { const m = mid(x), slope = (mid(x - 1) - mid(x + 1)) / 2, turn = Math.atan2(-1, slope); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const z = m + s * (2.15 + j * 2.3); if (Math.abs(z) > 6.2) continue; n++; list.push({ x: x + (n * 0.7 % 1 - 0.5) * 0.5, z, face: turn + (j ? 0.09 * Math.sin(n * 3.1) : 0) + (z > 0 && n % 5 === 0 ? PI : 0), kind: ['sedan', 'wagon', 'hatch', 'cab', 'sedan', 'sedan', 'van', 'wagon'][n * 5 % 8], color: T.PAINTS[n * 7 % 10], by: [0x8a5a3c, 0x2f3f5c, 0x6e2530, 0xc9b98f, 0x39503c][n % 5] }); } }
    const row = T.cars(D, list), town = phones(), talk = along([[0.05, 'I can see over everybody.'], [0.3, 'What is it?'], [0.36, 'Nobody knows!'], [0.6, 'Excuse me. Fish. Excuse me.'], [0.8, 'It’s something in the road.']]); S.add(row.root); let mad = 0, noise = 1, m = 0;
    const cats = COATS.map((c, i) => { const q = T.cat(c), x = to - 7 - 1.4 * (i % 3), z = -2.6 + 0.66 * i; S.add(q.root); q.root.position.set(x, height(x, z), z); q.root.rotation.y = 0.6 + i * 1.3; Object.assign(q, { x, z, face: q.root.rotation.y, on: true, v: 0 }); return q; }); let t = 0, rest = true; S.par((function* () { while (rest) { const dt = yield; t += dt; cats.forEach((c, i) => { c.q.lie = 1; c.step(dt, 0, t); }); } })());
    S.par(S.fade(0, 0.7)); yield* D.rideTo({ way, name: 'The Stopping Place', within: 5, lesson: { after: 0.4, words: () => S.btn('stick', 'Between the cars'), done: () => b.x < from - 22 }, during: (dt, i) => { m = (from - b.x) / (from - to); talk(m); mad -= dt; const h = row.hit(b); if (h) { const e = Math.min(1, dt * 3), q = Math.atan2(-1, (mid(b.x - 2) - b.z) / 2); b.z += (mid(b.x) - b.z) * e; b.heading += D.wrap(q - b.heading) * e; } if (h && h.hard > 0.8 && mad < 0) { mad = 2.6; honk(); sound.thunk(); S.say(['Hey!', 'Watch it!', 'That’s a rental!', 'Hey, my mirror!'][Math.random() * 4 | 0], 1.2); } if ((noise -= dt) < 0) { noise = 1.4 + 2.6 * Math.random(); honk(0.012 + 0.015 * Math.random()); } } });
    yield* S.fade(1, 0.4); D.near(false); const x = to - 8, y = height(x, 0), dez = D.folk(DEZ, x + 2.6, 1.2, -PI / 2), man = D.folk(DRIVER, x + 2.7, -0.4, -PI / 2, { rest: 2 }), f = S.add(T.fish()); lean(V(x + 3.4, 0, 2.6), -PI / 2, 0.05); dez.g.add(f); f.position.set(0.05, 1.25, -0.24); f.rotation.z = -0.5; for (const F of [dez, man]) F.see(V(x, y + 0.2, 0)); S.wide(true); S.look(V(x - 4.6, y + 1.1, 2.4), V(x + 2, y + 0.75, 0), 46); yield* S.fade(0, 0.6);
    yield* S.wait(0.9); yield* S.line('They won’t move. We’ve tried everything.', 2.5); yield* S.wait(0.4); man.see(V(dez.want.x, y + 1.4, dez.want.z)); yield* S.line('It’s Tuesday.', 1.3); yield* S.line('So?', 0.9); yield* S.wait(0.5); yield* S.line('They’re waiting for the fish.', 2.2); yield* S.wait(0.6);
    // And they get up, one after another.
    rest = false; dez.see(null); D.meow(0.06); let on = 0; S.par((function* () { for (;;) { const dt = yield; t += dt; on += dt; cats.forEach((c, i) => { const go = on > 0.3 + i * 0.22; c.q.lie = go ? Math.max(0, c.q.lie - dt * 3) : c.q.lie; let v = 0; if (go && on > 1 + i * 0.22) { const dx = dez.want.x + 0.7 + 0.85 * i - c.x, dz = dez.want.z + 0.6 * Math.sin(i * 2) - c.z, d = Math.hypot(dx, dz); if (d > 0.3) { v = 1.7; c.x += dx / d * v * dt; c.z += dz / d * v * dt; c.face += D.wrap(Math.atan2(dx, dz) - c.face) * Math.min(1, dt * 7); } } c.root.position.set(c.x, height(c.x, c.z), c.z); c.root.rotation.y = c.face; c.step(dt, v, t); }); } })());
    yield* S.wait(1.4); man.see(V(x + 3, y + 0.2, 1.4)); dez.want.face = PI / 2 * 0.3; S.par(dez.walk(x + 0.6, 7.5, 1.3)); yield* S.wait(2.2); honk(0.03); yield* S.wait(1.4); yield* S.line('Every Tuesday?', 1.6); yield* S.wait(0.8); yield* S.fade(1, 0.8); quiet();
  }

  // ---- The first of November. ----
  function* rent() {
    set('dez', 'D', 15.9, { month: NOVEMBER, sky: 'fair' }); D.sunset('gold'); S.later(() => D.sunset()); yield* call(2, 'Where are you?', 'Brattle Lane.', 'Mr. Ferrante called. He says today, or he changes the lock.', 'Tell him it’s on its way.', 'What is?', 'What it says on the slip.');
    const way = D.spread(P.rent.route), town = phones(), talk = along([[0.1, 'Ten gears.'], [0.3, 'One hill. One door. Nine cats.'], [0.55, 'You never once made me late.'], [0.72, 'That was all me.']]); S.par(S.fade(0, 0.9));
    yield* D.rideTo({ way, name: 'Home, the long way', during: (dt, i, k) => { town.step(dt); talk(k / way.length); } }); yield* S.fade(1, 0.6);
    const p = P.flats, y = height(p.x, p.z), F = D.folk(FERRANTE, p.x + 0.75, p.z - 0.7, PI), at = V(p.x - 1.9, 0, p.z - 1.75); lean(at, 0.3, 0.06); D.clock(16.3); const E = D.eyes({ x: p.x + 0.35, z: p.z - 1.75, face: 0.15, h: 1.56, pitch: -0.12, turn: [2, 0.6], fov: 54 }), arm = hand(SLEEVE); eyes(E); F.see(E.at);
    yield* S.fade(0, 0.7); yield* S.line('It’s the first.', 1.3); yield* S.line('I’ve got a delivery for you.', 1.9); yield* S.line('I’m not expecting anything.', 1.9); yield* S.press('Give Mr. Ferrante the slip');
    const paper = S.add(T.slip(['one bicycle.', 'green.', 'for October', '(and Nov.)'])), pen = S.add(solid([[C(0.004, 0.004, 0.14, 8), 0x2a4a8c, 0, 0, 0]])); pen.visible = false; let signed = 0, mode = 0, up = 0; S.par((function* () { while (mode < 3) { const dt = yield; up = Math.min(1, up + dt * 1.8); const q = E.p(0.1, lerp(-0.6, -0.1, ease(up)), 0.44); if (mode === 1) q.addScaledVector(E.f, 0.12); paper.position.copy(q); paper.quaternion.copy(D.camera.quaternion); paper.rotateX(-0.12); if (mode < 1) arm.grip(E.p(0.188, lerp(-0.68, -0.205, ease(up)), 0.452), E.p(0.44, -0.6, 0.04), E.p(-0.4, 1, 0).sub(E.at), 0.006, 0.7); else { arm.hide(); pen.visible = mode === 1; const s = paper.localToWorld(V(-0.05 + 0.1 * signed, -0.078 + 0.004 * Math.sin(signed * 60), 0.004)); pen.position.copy(s).add(V(0.035, 0.05, -0.02)); pen.rotation.z = -0.6; } } paper.visible = pen.visible = false; })());
    yield* S.wait(0.8); yield* S.line('Sign there, please.', 1.5); yield* S.wait(1.4); yield* S.line('One bicycle.', 1.4); yield* S.wait(0.7); yield* S.line('Does it ride?', 1.3); yield* S.line('It rides good.', 1.6); yield* S.wait(0.5); mode = 1; while (signed < 1) { signed = Math.min(1, signed + (yield) * 0.9); paper.draw(signed); if (Math.random() < 0.3) sound.tone({ type: 'triangle', freq: 3000, to: 2400, len: 0.02, vol: 0.006, noise: 1 }); } yield* S.wait(0.7); mode = 3; yield* S.wait(0.1);
    F.see(D.bare.position.clone().setY(y + 0.7)); yield* K.turn(E, V(at.x, y + 0.75, at.z), 0.9); yield* S.wait(0.6); yield* S.line('My sister on Fells Island’s having a yard sale.', 2.7); yield* S.wait(1.2); yield* S.fade(1, 0.7);
    // Off up the avenue on foot. Somewhere along it a phone rings.
    E.shut = true; arm.hide(); yield; D.near(false); E.see = () => {}; D.clock(16.55); const box = town.all.find(q => q.x === 150), dez = D.folk(DEZ, 135.5, -6.4, PI / 2), bag = T.bag(); dez.g.add(bag); bag.position.set(0, 1.15, -0.2); S.wide(true); S.par(dez.walk(148.4, -6.9, 1.5));
    S.par(S.shot([V(143, y + 1.5, 2.2), V(142.4, y + 1.2, -8), 50], [V(146.5, y + 1.5, 0.4), V(148.2, y + 1.25, -9), 44], 8.5)); S.par(S.fade(0, 1.2)); yield* S.wait(4.6); let ringing = true; S.par((function* () { while (ringing) { T.ring(sound); yield* S.wait(AGAIN); } })()); yield* S.wait(4); dez.see(V(box.x, y + 1.4, box.z)); yield* S.wait(0.7); yield* dez.walk(149.7, -9.3, 1.3);
    ringing = false; dez.want.face = PI; const h = S.add(T.handset()); box.g.handset.visible = false; dez.want.hands = [[-0.13, 1.5, 0.08], null]; dez.tick = () => { dez.hand(0, h.position); }; sound.click();
    S.look(V(152.4, y + 1.55, -7), V(149.9, y + 1.3, -9.7), 42); yield* S.wait(0.9); yield* S.line('Where are you?', 1.7); yield* S.wait(0.9); yield* S.line('Walking.', 1.7); yield* S.wait(1.6); yield* S.fade(1, 1.8);
  }
  return [{ id: 'phone', run: phone }, { id: 'envelope', run: envelope }, { id: 'cake', run: cake }, { id: 'curb', run: curb }, { id: 'fish', run: fish }, { id: 'ring', run: ring }, { id: 'aisle', run: aisle }, { id: 'wagon', run: wagon }, { id: 'bars', run: bars }, { id: 'jam', run: jam }, { id: 'rent', run: rent }];
}
