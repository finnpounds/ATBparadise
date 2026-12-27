// The thaw: February on Wrenchberg (docs/story-mode.md). It rains in the night, and in the morning the ski town stands under two inches of still water, every lamp out; and what the water shows is the street
// party last August, lit up, with somebody riding where your reflection should be. Nobody says a word till it is over.
//
// Nothing is drawn twice for it. The water is one big puddle (looks.js), and a puddle's picture is drawn on its own: BELOW.turn gives that picture its lamps, its evening light and its people, and takes them
// away again before the town itself is drawn. Who is only down there is on the mirror's layer alone, as in harbor.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { LIFTS } from '../world.js';
import { people, yours as island, board, platform, COAT } from './kit.js';
import { phoneBox } from './phone.js';
import { water, wear, SOMEBODY, BIKE } from '../water/kit.js';
import { mitten } from '../water/things.js';
import { BELOW, MIRROR } from '../looks.js';
import { PLACES, SPOTS, SEATS, FIRE, put } from '../lastchair.js';
import { june } from './wren.js';
import { THAW, SLOPE, CALL, SPRING } from './words.js';

const PI = Math.PI, SNOWY = 10.9, BARE = 0.2, LEVEL = 66.07, WREN = 0xe3b52e;      // the months it looks like, before the rain and after; and how high the water stands: the town's ground is level to a hand (65.8 to 66.0)
const BOUNDS = [6, 110, -468, -398];
// Her way through the town, from the cabins round the fire to the bottom of the East Run: clear of everything that stands there by 1.6 m.
const ROUTE = [[22, -439], [34, -439], [46, -437.3], [56.5, -434.4], [62, -432.6], [66.5, -434.4], [71, -434], [75.8, -430.5], [75.4, -425.6], [71, -422.8], [66.6, -423.8], [62.4, -427], [60.5, -431], [64, -436], [72, -441], [82, -444], [89, -446]];
export const rider = { who: COAT, mark: null };
export const start = D => ({ x: ROUTE[0][0], z: ROUTE[0][1], face: PI / 2 });

// Summer people, plain ones. [clothes, look]
const PARTY = [
  wear({ top: 'tee-cream', bottoms: 'baggies-navy', shoes: 'chucks-red' }, { skin: 3, hair: 'curly', hairColor: 'black', height: 168 }), wear({ top: 'tank-white', bottoms: 'jorts-short', shoes: 'samba' }, { skin: 1, hair: 'ponytail', hairColor: 'blonde', height: 171 }),
  wear({ top: 'tee-heather', bottoms: 'dickies-khaki', shoes: 'samba' }, { skin: 5, hair: 'short', hairColor: 'black', beard: 'short', height: 183 }), wear({ top: 'breton', bottoms: 'baggies-teal', shoes: 'samba' }, { skin: 2, hair: 'bun', hairColor: 'brown', height: 165 }),
  wear({ top: 'pocket-tee-navy', bottoms: 'jorts-black', shoes: 'chucks-red' }, { skin: 4, hair: 'long', hairColor: 'black', height: 176 }), wear({ top: 'tee-cream', bottoms: 'jorts-short', shoes: 'samba' }, { skin: 2, hair: 'shaggy', hairColor: 'brown', height: 124 }),
];

export function steps(D) {
  const { S, V, lerp, clamp, ease, sound, input, b, height, rand } = D, K = handy(D), { talk, murmur, folk, face } = people(D, K), SKIN = { sleeve: 0x2f56a8 };
  const only = o => { (o.g ?? o).traverse(m => m.layers.set(MIRROR)); return o; }, town = () => window.lastChair, say = function* (w) { const m = /^(\w+): /.exec(w); if (m) murmur(m[1], w); yield* S.line(w); };
  // The water, and the evening in it. K.k: how much of that evening shows, 0 to 1.
  function flood({ hour, sky = 'grey', lit = 3.6 }) {
    const Q = water(D, { month: BARE, sides: { here: { name: '', sky, wind: 0, hour, wet: 1 }, there: { look: 5, air: [0.13, 0.13, 0.27, 0.95], leaf: null } } }); Q.set({ as: COAT, tools: false, hour });
    town()?.show(false); town()?.fire(false); D.stopped = new Set(LIFTS.map(l => l.name)); const PW = D.host.pools, [x0, x1, z0, z1] = BOUNDS, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, g = new THREE.PlaneGeometry(w, d, 52, 35).rotateX(-PI / 2), p = g.attributes.position, rim = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) rim[i] = Math.max(0, (Math.max(Math.abs(p.getX(i)) / w, Math.abs(p.getZ(i)) / d) * 2 - 0.9) * 10);
    g.setAttribute('rim', new THREE.BufferAttribute(rim, 1)); g.setAttribute('wood', new THREE.BufferAttribute(new Float32Array(p.count), 1));
    const m = S.add(new THREE.Mesh(g, PW.water)), pd = { x: mx, z: mz, heading: 0, a: 62, b: 62, y: LEVEL, fine: true }, U = PW.water.uniforms; m.position.set(mx, LEVEL, mz); PW.list.push(pd); Q.mirrored({ x: mx, z: mz }, 75);
    const hemi = S.scene.children.find(o => o.isHemisphereLight), sun = S.scene.children.find(o => o.isDirectionalLight), was = {}, A = { Q, m, pd, k: 1, party: [] };
    BELOW.alone = true; BELOW.turn = on => {
      if (on) { was.h = hemi.intensity; was.s = sun.intensity; was.c = hemi.color.getHex(); hemi.intensity = lerp(was.h, lit, A.k); hemi.color.setRGB(lerp(1, 1.0, A.k), lerp(1, 0.8, A.k), lerp(1, 0.62, A.k)); sun.intensity = lerp(was.s, 0.25, A.k); town()?.light(A.k); }
      else { hemi.intensity = was.h; sun.intensity = was.s; hemi.color.setHex(was.c); town()?.light(0); }
    };
    S.later(() => { BELOW.alone = false; BELOW.turn = null; town()?.light(); town()?.fire(); town()?.show(true); PW.list.splice(PW.list.indexOf(pd), 1); g.dispose(); D.stopped = new Set(); });
    // (The puddle nearest the eye is the one that is drawn: this one is wherever you are.)
    S.par((function* () { for (;;) { yield; const c = D.camera.position; pd.x = c.x; pd.z = c.z; U.ripple.value = 0.12; U.beyond.value.w = 0.95 * A.k; } })()); return A;
  }
  // Everybody who was out on the street that night: on the chairs round the fire, along the bar, at the doors; trees in leaf behind them.
  function party(A) {
    const at = (x, z, a, i, more = {}) => { const F = only(D.folk(PARTY[i % PARTY.length], x, z, a, { rest: i % 3, ...more })); F.g.castShadow = false; A.party.push(F); return F; };
    SEATS.filter(s => s.k === 'fire').forEach((s, i) => { if (i % 4 !== 3) at(s.x, s.z, s.a, i, { sit: 1, seat: s.y, feet: [0, 0.46] }); }); SEATS.filter(s => s.k === 'bar').forEach((s, i) => { if (i !== 2) at(s.x, s.z, s.a + PI, i + 2, { sit: 1, seat: 0.62, feet: [0, 0.4] }); });
    for (const [k, u, v, i] of [['hut', -1.2, 4.2, 1], ['mug', -0.9, 3.0, 3], ['mug', -0.1, 3.2, 5], ['boots', 1.4, 3.2, 4], ['cabin2', 0.9, 4.4, 0]]) { const [x, z] = put(PLACES[k], u, v); at(x, z, PLACES[k].a + 0.3 * i, i); }
    for (const [x, z] of [[40, -443.5], [66, -444], [82, -434], [57, -423.5], [30, -426]]) { const t = S.add(june(false)); t.traverse(o => o.isMesh && o.material.color.setHex(0xa9a48c)); t.position.set(x, height(x, z), z); t.scale.setScalar(1.5); }
    const fire = only(S.add(new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 7), new THREE.MeshBasicMaterial({ color: 0xffb43c, fog: false })))); fire.position.set(FIRE.x, height(FIRE.x, FIRE.z) + 0.85, FIRE.z); S.par((function* () { for (let t = 0; ;) { t += yield; fire.scale.set(1, 0.9 + 0.15 * Math.sin(t * 9) + 0.08 * Math.sin(t * 23), 1); } })());
  }

  // ---- In the night: it rains, and the snow goes, and the lamps, and then it is morning. ----
  function* rain() {
    D.dress(D.state.build, { who: COAT, mark: null }); D.show('none'); D.host.month(SNOWY); D.clock(18.1); D.sky('snow', { wind: 2 }); town()?.show(false); S.later(() => { town()?.light(); town()?.fire(); town()?.show(true); }); const eye = V(29, LEVEL + 3.4, -445), to = V(62, LEVEL + 2, -424); D.place(40, -436, 0); D.show('none');
    S.wide(true); S.dark = 1; S.title(THAW.title); S.par(S.fade(0, 1.4)); S.par(S.shot([eye, to, 46], [eye.clone().lerp(to, 0.07), to, 44], 13)); yield* S.wait(3); S.title(''); D.sky('rain', { wind: 3, ease: 1.5 }); yield* S.wait(1.6);
    let n = 1; S.par((function* () { for (;;) { yield; town()?.light(n); } })()); for (let t = 0; t < 4.6;) { t += yield; const k = clamp(t / 4.2); D.host.month(k < 0.96 ? lerp(SNOWY, 11.99, k) : BARE); n = t > 2.6 && !(t > 2.9 && t < 3.05) && !(t > 3.3 && t < 3.4) ? 0 : 1; } town()?.fire(false); sound.tone({ type: 'triangle', freq: 95, to: 50, len: 0.6, vol: 0.05 }); yield* S.wait(1.6); yield* S.fade(1, 1.4);
  }

  // ---- Out on it. Nobody rides under you, and then somebody does. She leads; you keep to her. ----
  function* out() {
    const A = flood({ hour: 6.0 }); party(A); const W = D.cyclist(SOMEBODY, BIKE), way = D.spread(ROUTE); only(W); W.g.visible = false; const [sx, sz] = ROUTE[0], face0 = Math.atan2(ROUTE[1][0] - sx, ROUTE[1][1] - sz);
    D.place(sx - 6, sz - 0.4, face0); D.show('none');
    { const eye = V(33, LEVEL + 1.5, -444), to = V(62, LEVEL + 0.7, -425); S.wide(true); S.dark = 1; S.par(S.fade(0, 1.6)); S.par(S.shot([eye, to, 46], [eye.clone().lerp(to, 0.12), to, 44], 7)); yield* S.wait(5.6); yield* S.fade(1, 0.4); S.wide(false); }
    D.show('ride'); S.par(S.fade(0, 0.8));
    // s: how far along her way she is; near: how much she is your reflection yet and no more.
    let t = 0, s = 0, v = 0, mode = 0, held = 0, lost = 0; const len = way.length - 1, step = Math.hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]), on = q => { const i = clamp(Math.floor(q), 0, len - 1), k = clamp(q - i); return [lerp(way[i][0], way[i + 1][0], k), lerp(way[i][1], way[i + 1][1], k)]; };
    const nearest = () => { let m = 1e9, at = 0; way.forEach(([x, z], i) => { const d = Math.hypot(x - b.x, z - b.z); if (d < m) { m = d; at = i; } }); return at; };
    W.heading = face0;
    for (;;) {
      const dt = yield; t += dt; D.ride(dt); b.puddleIce = false; D.chase(dt); const mine = Math.hypot(b.vx, b.vz), was = W.heading;
      if (mode === 0) { if (t > 3.5 && b.x > 27 || t > 14) { mode = 1; W.g.visible = true; W.x = b.x - Math.sin(b.heading) * 13; W.z = b.z - Math.cos(b.heading) * 13; W.heading = b.heading; W.v = mine + 3; sound.tone({ type: 'sine', freq: 392, len: 1.6, vol: 0.03 }); } continue; }
      if (mode === 1) {      // she catches up, and is where your reflection should be
        const k = 1 - Math.exp(-dt * (0.7 + held * 2)); W.x = lerp(W.x + b.vx * dt, b.x, k); W.z = lerp(W.z + b.vz * dt, b.z, k); W.heading += D.wrap(b.heading - W.heading) * k; W.v = mine + Math.hypot(W.x - b.x, W.z - b.z) * 0.8; held = Math.min(2, held + (Math.hypot(W.x - b.x, W.z - b.z) < 1 ? dt : 0));
        if (held >= 2 || t > 16) { mode = 2; s = nearest() + 1; v = mine; }
      } else {               // and then she goes on, and waits when you are far behind
        const q = nearest() + 7 / step, want = clamp(mine + (q - s) * step * 0.7, 0, 9) * (s - nearest() > 14 / step ? 0 : 1); v += clamp(want - v, -6 * dt, 4 * dt); s = Math.min(len, s + v * dt / step); const [x, z] = on(s), k = 1 - Math.exp(-dt * 5); W.x = lerp(W.x, x, k); W.z = lerp(W.z, z, k); const [fx, fz] = on(Math.min(len, s + 2 / step)); if (Math.hypot(fx - W.x, fz - W.z) > 0.4) W.heading += D.wrap(Math.atan2(fx - W.x, fz - W.z) - W.heading) * (1 - Math.exp(-dt * 7)); W.v = v;
        lost = Math.hypot(b.x - W.x, b.z - W.z) > 30 ? lost + dt : 0; if (lost > 12 || t > 150) break;      // (gone off some other way, or stopped to look: she finds you)
        if (s >= len - 0.5 && Math.hypot(b.x - W.x, b.z - W.z) < 7) break;
      }
      W.lay(dt, was, W.v > 1);
    }
    for (let q = 0; q < 2 && Math.hypot(b.vx, b.vz) > 0.3;) { const dt = yield; q += dt; D.ride(dt, { still: true }); b.puddleIce = false; D.chase(dt); } D.hush(); yield* S.fade(1, 0.5);
  }

  // ---- She looks down, and there you are. ----
  function* two() {
    const A = flood({ hour: 6.3, lit: 11 }), Q0 = A.Q; party(A); D.show('none'); const [x, z] = ROUTE.at(-1), q = set(D, K, { x, z }, { exact: true, yaw: -PI / 2 - 0.35 }), w = q.at(0, 1.15), her = only(D.folk(SOMEBODY, w.x, w.z, q.yaw + PI)), k = q.at(0.9, 1.5), bike = D.cyclist(SOMEBODY, BIKE); her.y = LEVEL + 0.01; Object.assign(bike, { x: k.x, z: k.z, heading: q.yaw + 1.2, v: 0 }); only(bike); bike.g.visible = false;
 const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.5, pitch: -0.5, turn: [0.5, 0.35], fov: 54 }), arm = K.hand(SKIN), G = mitten(WREN), at = V(w.x, LEVEL - 0.95, w.z), hers = only(S.add(mitten(WREN))), hv = V(0, 0, 0); K.eyes(E, 0.6); G.scale.setScalar(1.2); hers.scale.setScalar(1.9); S.add(G); G.visible = false;
    S.par((function* () { for (;;) { yield; her.hand(1, hv); hers.position.copy(hv).y -= 0.05; hers.rotation.set(her.want.hands ? 0 : PI, her.want.face, 0); her.see(V(E.at.x, 2 * LEVEL - E.at.y, E.at.z)); } })());
    yield* S.fade(0, 0.8); E.still = true; yield* Q0.move(E, { ...q.at(0, 0.1), y: LEVEL + 1.05 }, at, 1.6, 46); yield* S.wait(1.6); her.do('wave'); yield* S.wait(1.4);
    // You hold up her glove. She has the other one on.
    yield* S.press(THAW.hold); let up = 0, going = true; G.visible = true; S.par((function* () { while (going) { up = Math.min(1, up + (yield) * 2.4); const e = ease(up); G.position.copy(E.p(0.15, lerp(-0.6, -0.16, e), 0.5)); G.quaternion.copy(D.camera.quaternion); G.rotateX(-0.2); arm.grip(E.p(0.15, lerp(-0.62, -0.2, e), 0.5), E.p(0.42, -0.6, 0.02), E.u, 0.03, 0.6); } })());
    yield* S.wait(1.3); her.want.hands = [null, [0.3, 1.2, 0.42]]; sound.tone({ type: 'sine', freq: 523, len: 1.8, vol: 0.04 }); yield* S.wait(2.6); her.want.hands = null; her.do('nod'); yield* S.wait(1.5);
    // Somebody calls, back there. She looks round, and goes; and the lamps in the water with her.
    yield* S.fade(1, 0.35); going = false; arm.hide(); G.visible = false; her.g.visible = hers.visible = false; bike.g.visible = true; const a = Math.atan2(-1, -0.35), line = [...Array(16)].map((_, i) => [k.x + Math.sin(a) * i * 2.2, k.z + Math.cos(a) * i * 2.2 + Math.sin(i / 5) * 2]); bike.go(line, { v: 5 }); S.par((function* () { for (;;) bike.step(yield); })());
    E.shut = true; S.wide(true); D.near(false); const eye = q.cam(-1.2, 3.2, -2.8, q.v(0, 0, 3)); S.par(S.fade(0, 0.4)); S.par(S.shot([eye, V(line[4][0], LEVEL - 1, line[4][1]), 50], [eye.clone().add(V(0, 0.5, 0)), V(line[9][0], LEVEL - 1, line[9][1]), 44], 7)); yield* S.wait(4.2);
    for (let t = 0; t < 2.6;) { t += yield; A.k = 1 - ease(clamp(t / 2.4)); } for (const F of A.party) F.g.visible = false; bike.g.visible = false; yield* S.wait(1.6); yield* S.fade(1, 0.8);
  }

  // ---- And they had all seen it. ----
  function* dry() {
    const A = flood({ hour: 7.4, sky: 'fair' }); A.k = 0; D.show('none'); const [x, z] = ROUTE.at(-1), q = set(D, K, { x, z }, { exact: true, yaw: -PI / 2 - 0.35 }), e = q.at(0.3, 1.7), cast = { Edie: folk('Edie', e.x, e.z, q.yaw + PI) };
    for (const [n, u, v] of [['Frank', -1.7, 3.6], ['Wendell', 2.3, 4.4], ['Ferris', -0.4, 5.2]]) { const c = q.at(u, v); cast[n] = folk(n, c.x, c.z, q.yaw + PI + 0.5 * u); cast[n].see(V(c.x, LEVEL - 0.5, c.z)); }
    BELOW.alone = false; const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.1, turn: [1, 0.5], fov: 52 }); K.eyes(E, 0.6); cast.Edie.see(V(e.x, LEVEL - 0.5, e.z)); yield* S.fade(0, 0.9); yield* S.wait(1.4); cast.Edie.see(E.at); yield* talk(E, cast, THAW.seen); yield* S.wait(0.8); yield* talk(E, cast, THAW.left); yield* S.wait(0.6); yield* S.fade(1, 1.2);
  }

  // The town again, bare and drying, as far as the telephone; and then the train home, whenever you like.
  const roam = function* (run, hour, jobs) { island(D, { jobs, list: () => SLOPE.list, book: SLOPE.book, shop: SLOPE.shop }); D.stopped = new Set(); D.skis = true; S.later(() => { D.skis = false; }); yield* D.free(function* () { yield* run(); D.goal(null); }, { hour, month: BARE }); };
  function* rest() {
    const [x, z] = ROUTE.at(-1); D.place(x, z, PI); yield* roam(function* () { D.goal(THAW.goal, D.P.phone); S.par((function* () { yield* S.wait(1); S.say(THAW.say, 4); })()); yield* D.taken(D.P.phone, THAW.at, 6); }, 9, () => [{ id: 'ring', group: 'Story', title: THAW.goal, note: THAW.note, at: D.P.phone }]); yield* S.fade(1, 0.5);
  }
  function* ring() { D.dress(D.state.build, { who: COAT, mark: null }); D.host.month(BARE); D.clock(9.6); D.sky('fair', { wind: 2 }); const { ear, up } = yield* phoneBox(D, K, { murmur, folk }, { ring: CALL.ring, skin: SKIN }); yield* ear(THAW.hello); yield* S.wait(0.6); yield* ear(THAW.so); yield* S.press('Hang up'); sound.tock(0.4); up(); yield* S.fade(1, 0.8); }
  function* after() { D.place(D.P.phone.x, D.P.phone.z, D.P.phone.face + PI); yield* roam(function* () { S.par((function* () { yield* S.wait(1); S.say(SPRING.say, 5); })()); yield* board(D, SPRING); }, 10, () => [{ id: 'train', group: 'Story', title: SPRING.goal, note: SPRING.note, at: platform() }]); yield* S.fade(1, 0.8); }

  return [{ id: 'rain', run: rain }, { id: 'out', run: out }, { id: 'two', run: two }, { id: 'dry', run: dry }, { id: 'rest', run: rest }, { id: 'ring', run: ring }, { id: 'after', run: after }];
}
