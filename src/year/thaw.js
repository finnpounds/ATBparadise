// The thaw: February on Wrenchberg (docs/story-mode.md). It rains in the night, and the ski town stands under two inches of still water with every lamp out; and what the water shows is the street
// party last August, lit up, lanterns over the road, with somebody riding where your reflection should be. When she has gone the sky opens. Nobody says a word till it is over.
//
// The water is flood.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { goalHtml } from '../second/little.js';
import { LIFTS } from '../world.js';
import { people, yours as island, board, platform, COAT } from './kit.js';
import { phoneBox, outOf } from './phone.js';
import { wear, SOMEBODY, BIKE } from '../water/kit.js';
import { flood as sheet, only } from './flood.js';
import { workGlove } from '../water/things.js';
import { tagged } from './glove.js';
import { BELOW, MIRROR } from '../looks.js';
import { LIGHT, setFires } from '../sky.js';
import { PLACES, SPOTS, SEATS, FIRE, put } from '../lastchair.js';
import { june } from './wren.js';
import { lamps } from './lamps.js';
import { THAW, SLOPE, CALL, SPRING } from './words.js';
import { DONE } from './slope.js';
import { YEAR_PLACES } from './places.js';

// A soft round light, for what lies in the water.
let glowMap = null;
const soft = () => { if (glowMap) return glowMap; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return glowMap = new THREE.CanvasTexture(c); };
const PI = Math.PI, SNOWY = 10.9, BARE = 0.2, P = YEAR_PLACES.wheelhouse.thaw, LEVEL = P.level, WREN = 0xe3b52e;      // the months it looks like, before the rain and after; and how high the water stands: the town's ground is level to a hand (65.8 to 66.0)
const BOUNDS = [6, 110, -468, -398], LIGHTS = P.lights;      // LIGHTS: where you start under the northern lights: open water ahead, and the whole sky
// (Her way through the town, and why it ends where it does: places.js.)
const ROUTE = P.route, LAPS = [...ROUTE.slice(0, 13), ...ROUTE.slice(5)];      // (twice round the lamps in the middle of it: Finn, 2027-01-01, "it all just moves like pretty quickly")
const END = [...ROUTE.at(-1), 0.95];      // where she stops and you look at each other, and which way you look: up the street, at the lights
export const rider = { who: COAT, mark: null };
export const start = D => ({ x: ROUTE[0][0], z: ROUTE[0][1], face: PI / 2 });

// Summer people, plain ones. [clothes, look]
export const PARTY = [
  wear({ top: 'tee-cream', bottoms: 'baggies-navy', shoes: 'chucks-red' }, { skin: 3, hair: 'curly', hairColor: 'black', height: 168 }), wear({ top: 'tank-white', bottoms: 'jorts-short', shoes: 'samba' }, { skin: 1, hair: 'ponytail', hairColor: 'blonde', height: 171 }),
  wear({ top: 'tee-heather', bottoms: 'dickies-khaki', shoes: 'samba' }, { skin: 5, hair: 'short', hairColor: 'black', beard: 'short', height: 183 }), wear({ top: 'breton', bottoms: 'baggies-teal', shoes: 'samba' }, { skin: 2, hair: 'bun', hairColor: 'brown', height: 165 }),
  wear({ top: 'pocket-tee-navy', bottoms: 'jorts-black', shoes: 'chucks-red' }, { skin: 4, hair: 'long', hairColor: 'black', height: 176 }), wear({ top: 'tee-cream', bottoms: 'jorts-short', shoes: 'samba' }, { skin: 2, hair: 'shaggy', hairColor: 'brown', height: 124 }),
];

export function steps(D) {
  const { S, V, lerp, clamp, ease, sound, input, b, height, rand } = D, K = handy(D), { talk, murmur, folk, face } = people(D, K), SKIN = { sleeve: 0x2f56a8 };
  const town = () => window.lastChair, say = function* (w) { const m = /^(\w+): /.exec(w); if (m) murmur(m[1], w); yield* S.line(w); };
  // Every lamp in the town, out (lamps.js). The same ones are lit in the water.
  const hang = () => { const houses = []; S.scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && (o.parent?.name === 'lastchair' && !o.name || o.userData.stations)) houses.push(o); }); return lamps(S, { bounds: BOUNDS, level: LEVEL, way: D.spread(ROUTE), meshes: houses }); };
  // The water, and the evening in it (flood.js).
  function flood({ hour, sky = 'grey', lit = 3.6, up = 0.45, glow: hue = 0xffbe68, tint = [0.09, 0.11, 0.26] }) {
    town()?.show(false); town()?.fire(false); D.stopped = new Set(LIFTS.map(l => l.name)); S.later(() => { town()?.light(); town()?.fire(); town()?.show(true); D.stopped = new Set(); });
    const lights = hang(), near = lights.middles; let fires = []; const flame = new THREE.Vector3(), HUE = LIGHT.wlFireHue.value; const warm = new THREE.Color(hue), ground = new THREE.Color(), hemi = S.scene.children.find(o => o.isHemisphereLight);
    const A = sheet(D, { bounds: BOUNDS, level: LEVEL, month: BARE, hour, sky, air: [0.013, 0.011, 0.02, 0.95], lit, brim: 0.6, tint, turn: k => {
      town()?.light(k); if (k) { fires = LIGHT.wlFire.value.map(v => v.toArray()); const c = D.camera.position; near.sort((p, q) => Math.hypot(p[0] - c.x, p[2] - c.z) - Math.hypot(q[0] - c.x, q[2] - c.z)); setFires(near.slice(0, 3).map(([x, y, z]) => [x, y, z, 5 * k])); flame.copy(HUE); HUE.set(1, 0.6, 0.2); ground.copy(hemi.groundColor); hemi.groundColor.lerp(warm, k); } else { hemi.groundColor.copy(ground); setFires(fires); HUE.copy(flame); } lights.show(k); } });
    // With every lamp out, what there is to see by comes up out of the water.
    const glow = S.add(new THREE.HemisphereLight(0x39456e, 0xffa65c, 0)); S.par((function* () { for (;;) { glow.intensity = up * (0.25 + 0.75 * A.k); yield; } })()); return A;
  }
  // Everybody who was out on the street that night: on the chairs round the fire, along the bar, at the doors; trees in leaf behind them.
  function party(A) {
    const at = (x, z, a, i, more = {}) => { const F = only(D.folk(PARTY[i % PARTY.length], x, z, a, { rest: i % 3, ...more })); F.g.castShadow = false; A.party.push(F); return F; };
    SEATS.filter(s => s.k === 'fire').forEach((s, i) => { if (i % 4 !== 3) at(s.x, s.z, s.a, i, { sit: 1, seat: s.y, feet: [0, 0.46] }); }); SEATS.filter(s => s.k === 'bar').forEach((s, i) => { if (i !== 2) at(s.x, s.z, s.a + PI, i + 2, { sit: 1, seat: 0.62, feet: [0, 0.4] }); });
    for (const [k, u, v, i] of [['hut', -1.2, 4.2, 1], ['mug', -0.9, 3.0, 3], ['mug', -0.1, 3.2, 5], ['boots', 1.4, 3.2, 4], ['cabin2', 0.9, 4.4, 0]]) { const [x, z] = put(PLACES[k], u, v); at(x, z, PLACES[k].a + 0.3 * i, i); }
    for (const [x, z] of [[44, -451], [66, -444], [82, -434], [57, -423.5], [30, -426]]) { const t = S.add(june(false)); t.traverse(o => o.isMesh && o.material.color.setHex(0x464b34)); t.position.set(x, height(x, z), z); t.scale.setScalar(1.5); }
    const fire = only(S.add(new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 7), new THREE.MeshBasicMaterial({ color: 0xffb43c, fog: false })))); fire.position.set(FIRE.x, height(FIRE.x, FIRE.z) + 0.85, FIRE.z); S.par((function* () { for (let t = 0; ;) { t += yield; fire.scale.set(1, 0.9 + 0.15 * Math.sin(t * 9) + 0.08 * Math.sin(t * 23), 1); } })());
  }

  // ---- In the night: it rains, and the snow goes, and the lamps, and then you are out in it. ----
  function* rain() {
    D.dress(D.state.build, { who: COAT, mark: null }); D.show('none'); D.host.month(SNOWY); D.clock(18.1); D.sky('snow', { wind: 2 }); town()?.show(false); const lights = hang(); lights.light(1); S.later(() => { town()?.light(); town()?.fire(); town()?.show(true); }); const eye = V(32.5, LEVEL + 3.4, -442.8), to = V(62, LEVEL + 2, -424); D.place(40, -436, 0); D.show('none');
    S.wide(true); S.dark = 1; S.title(THAW.title); S.par(S.fade(0, 1.4)); S.par(S.shot([eye, to, 46], [eye.clone().lerp(to, 0.07), to, 44], 17)); yield* S.wait(3); S.title(''); D.sky('rain', { wind: 3, ease: 1.5 }); S.say(THAW.rain[0], 3.4); yield* S.wait(2.4);
    // (why there is a flood at all is said and seen here: the snow goes down, and the water it was comes up over the street)
    const pool = S.add(new THREE.Mesh(new THREE.PlaneGeometry(BOUNDS[1] - BOUNDS[0], BOUNDS[3] - BOUNDS[2]).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x33465c, transparent: true, opacity: 0.82 }))); pool.position.set((BOUNDS[0] + BOUNDS[1]) / 2, LEVEL - 0.5, (BOUNDS[2] + BOUNDS[3]) / 2);
    let n = 1, told = false; S.par((function* () { for (;;) { yield; town()?.light(n); lights.light(n); } })()); for (let t = 0; t < 6.4;) { t += yield; const k = clamp(t / 5); pool.position.y = lerp(LEVEL - 0.34, LEVEL, ease(clamp((t - 2) / 4))); D.host.month(k < 0.96 ? lerp(SNOWY, 11.99, k) : BARE); n = t > 4.4 && !(t > 4.7 && t < 4.85) && !(t > 5.1 && t < 5.2) ? 0 : 1; if (t > 2.4 && !told) { told = true; S.say(THAW.rain[1], 3.4); } } town()?.fire(false); sound.tone({ type: 'triangle', freq: 95, to: 50, len: 0.6, vol: 0.05 }); yield* S.wait(1.6); yield* S.fade(1, 1.4);
  }

  // ---- Out on it. Nobody rides under you, and then somebody does. She leads; you keep to her. ----
  function* out() {
    const A = flood({ hour: 21.6, sky: 'rain', lit: 4 }); party(A); const W = D.cyclist(SOMEBODY, BIKE), way = D.spread(LAPS); only(W); W.g.visible = false; const [sx, sz] = ROUTE[0], face0 = Math.atan2(ROUTE[1][0] - sx, ROUTE[1][1] - sz);
    D.place(sx - 6, sz - 0.4, face0); D.show('none');
    { const eye = V(33, LEVEL + 1.5, -444), to = V(62, LEVEL + 0.7, -425); S.wide(true); S.dark = 1; S.par(S.fade(0, 1.6)); S.par(S.shot([eye, to, 46], [eye.clone().lerp(to, 0.12), to, 44], 9)); yield* S.wait(7); yield* S.fade(1, 0.4); S.wide(false); }
    D.show('ride'); D.buttons('ride'); S.par(S.fade(0, 0.8));
    // s: how far along her way she is; near: how much she is your reflection yet and no more.
    let t = 0, s = 0, v = 0, mode = 0, held = 0, lost = 0; const len = way.length - 1, step = Math.hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]), on = q => { const i = clamp(Math.floor(q), 0, len - 1), k = clamp(q - i); return [lerp(way[i][0], way[i + 1][0], k), lerp(way[i][1], way[i + 1][1], k)]; };
    const nearest = (from = 0, to = len) => { let m = 1e9, at = 0; way.forEach(([x, z], i) => { if (i < from || i > to) return; const d = Math.hypot(x - b.x, z - b.z); if (d < m) { m = d; at = i; } }); return at; };
    W.heading = face0; let stood = 0;
    for (;;) {
      const dt = yield; t += dt; D.ride(dt); b.puddleIce = false; D.chase(dt); const mine = Math.hypot(b.vx, b.vz), was = W.heading;
      { const st = mine < 0.6 ? stood + dt : 0; if (st > 6 && stood <= 6) S.hint(S.btn('pedal', 'Ride on')); else if (!st && stood > 6) S.hint(); stood = st; }      // (nothing says where to: she does. But a rider who only sits there is told that it is theirs to ride.)
      if (mode === 0) { if (t > 3.5 && b.x > 27 || t > 14) { mode = 1; W.g.visible = true; W.x = b.x - Math.sin(b.heading) * 13; W.z = b.z - Math.cos(b.heading) * 13; W.heading = b.heading; W.v = mine + 3; sound.tone({ type: 'sine', freq: 392, len: 1.6, vol: 0.03 }); } continue; }
      if (mode === 1) {      // she catches up, and is where your reflection should be
        const k = 1 - Math.exp(-dt * (0.7 + Math.min(2, held) * 2)); W.x = lerp(W.x + b.vx * dt, b.x, k); W.z = lerp(W.z + b.vz * dt, b.z, k); W.heading += D.wrap(b.heading - W.heading) * k; W.v = mine + Math.hypot(W.x - b.x, W.z - b.z) * 0.8; held = Math.min(6, held + (Math.hypot(W.x - b.x, W.z - b.z) < 1 ? dt : 0));
        if (held >= 6 || t > 24) { mode = 2; s = nearest(0, len / 2) + 1; v = mine; }
      } else {               // and then she goes on, and waits when you are far behind
        const by = nearest(s - 35 / step, s + 12 / step), q = by + 7 / step, want = clamp(mine + (q - s) * step * 0.7, 0, 9) * (s - by > 14 / step ? 0 : 1);      // (only the stretch she is on: the way crosses itself)
         v += clamp(want - v, -6 * dt, 4 * dt); s = Math.min(len, s + v * dt / step); const [x, z] = on(s), k = 1 - Math.exp(-dt * 5); W.x = lerp(W.x, x, k); W.z = lerp(W.z, z, k); const [fx, fz] = on(Math.min(len, s + 2 / step)); if (Math.hypot(fx - W.x, fz - W.z) > 0.4) W.heading += D.wrap(Math.atan2(fx - W.x, fz - W.z) - W.heading) * (1 - Math.exp(-dt * 7)); W.v = v;
        lost = Math.hypot(b.x - W.x, b.z - W.z) > 30 ? lost + dt : 0; if (lost > 12 || t > 180) break;      // (gone off some other way, or stopped to look: she finds you)
        if (s >= len - 0.5 && Math.hypot(b.x - W.x, b.z - W.z) < 7) break;
      }
      W.lay(dt, was, W.v > 1);
    }
    if (stood > 6) S.hint();
    for (let q = 0; q < 2 && Math.hypot(b.vx, b.vz) > 0.3;) { const dt = yield; q += dt; D.ride(dt, { still: true }); b.puddleIce = false; D.chase(dt); } D.hush(); D.buttons(null); yield* S.fade(1, 0.5);
  }

  // ---- She looks down, and there you are. ----
  function* two() {
    const A = flood({ hour: 22, lit: 3.4, glow: 0xffd9a8, tint: [0.7, 0.68, 0.72] }), Q0 = A.Q; party(A); D.show('none'); const [x, z, yaw] = END, q = set(D, K, { x, z }, { exact: true, yaw }), w = q.at(0, 1.15), her = only(D.folk(SOMEBODY, w.x, w.z, q.yaw + PI)), k = q.at(0.9, 1.5), bike = D.cyclist(SOMEBODY, BIKE); her.y = LEVEL + 0.01; Object.assign(bike, { x: k.x, z: k.z, heading: q.yaw + 1.2, v: 0 }); only(bike); bike.g.visible = false;
 const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.5, pitch: -0.5, turn: [0.5, 0.35], fov: 54 }), arm = K.hand(SKIN), G = tagged(), at = V(w.x, LEVEL - 0.95, w.z), hers = only(S.add(workGlove(WREN, -1))), hv = V(0, 0, 0); K.eyes(E, 0.6); G.scale.setScalar(1.2); hers.scale.setScalar(1.9); S.add(G); G.visible = false;
    S.par((function* () { for (;;) { yield; her.hand(1, hv); hers.position.copy(hv).y -= 0.05; hers.rotation.set(her.want.hands ? 0 : PI, her.want.face, 0); her.see(V(E.at.x, 2 * LEVEL - E.at.y, E.at.z)); } })());
    yield* S.fade(0, 0.8); E.still = true; yield* Q0.move(E, { ...q.at(0, 0.1), y: LEVEL + 1.05 }, at, 1.6, 46); yield* S.wait(1.6); her.do('wave'); yield* S.wait(1.4);
    // You hold up her glove. She has the other one on.
    yield* S.press(THAW.hold); let up = 0, going = true; G.visible = true; S.par((function* () { while (going) { up = Math.min(1, up + (yield) * 2.4); const e = ease(up); G.position.copy(E.p(0.15, lerp(-0.6, -0.16, e), 0.5)); G.quaternion.copy(D.camera.quaternion); G.rotateX(-0.2); arm.grip(E.p(0.15, lerp(-0.62, -0.2, e), 0.5), E.p(0.42, -0.6, 0.02), E.u, 0.03, 0.6); } })());
    yield* S.wait(1.3); her.want.hands = [null, [0.3, 1.2, 0.42]]; sound.tone({ type: 'sine', freq: 523, len: 1.8, vol: 0.04 }); yield* S.wait(2.6); her.want.hands = null; her.do('nod'); yield* S.wait(1.5);
    // Somebody calls, back there. She looks round, and goes; and the lamps in the water with her.
    yield* S.fade(1, 0.35); going = false; arm.hide(); G.visible = false; her.g.visible = hers.visible = false; bike.g.visible = true; const line = D.spread([[k.x, k.z], [43, -442.5], [49, -437], [56.5, -434.4], [66.5, -434.4], [75, -431]]); bike.go(line, { v: 5 }); S.par((function* () { for (;;) bike.step(yield); })());
    E.shut = true; S.wide(true); D.near(false); const eye = q.cam(-1.2, 3.2, -2.8, q.v(0, 0, 3)); S.par(S.fade(0, 0.4)); S.par(S.shot([eye, V(line[4][0], LEVEL - 1, line[4][1]), 50], [eye.clone().add(V(0, 0.5, 0)), V(line[9][0], LEVEL - 1, line[9][1]), 44], 7)); yield* S.wait(4.2);
    for (let t = 0; t < 2.6;) { t += yield; A.k = 1 - ease(clamp(t / 2.4)); } for (const F of A.party) F.g.visible = false; bike.g.visible = false; yield* S.wait(1.6); yield* S.fade(1, 0.8);
  }

  // ---- She has gone, and it is only water: you are in it again. Then the clouds open (Finn, 2026-12-27: "or the northern lights in a big reflected pool"). ----
  // A light lies in the water; you and your reflection ride through it, the sky answers, and the next one lies further on (Finn, 2026-12-30: "It's nighttime, it's amazing, but there's nothing really to do").
  // After the last of them the night goes by where you stopped, and it is there, in the morning, that Edie finds you ("And then you jump back to daytime for the other scene").
  function* lights() {
    const A = flood({ hour: 23.2, sky: 'clear', up: 0 }), sky = window.sky; A.k = 0; A.pd.sky = true; BELOW.alone = false; sky.below(true); S.later(() => { sky.below(false); sky.northern = 0; });
    const green = S.add(new THREE.HemisphereLight(0x7df0b8, 0x4a3a8c, 0)), [x, z, face] = LIGHTS; let k = 0, flare = 0, night = 1; S.par((function* () { for (;;) { const dt = yield; k = Math.min(1, k + dt / 9); flare *= Math.exp(-dt * 0.9); sky.northern = (1.15 + 0.5 * flare) * ease(k) * night; green.intensity = (0.55 + 0.6 * flare) * ease(k) * night; } })());
    D.place(x, z, face); D.show('none'); { const eye = V(x + 3.5, LEVEL + 1.2, z + 9), to = V(x - 3, LEVEL + 5, z - 30); S.wide(true); S.dark = 1; S.par(S.fade(0, 1.6)); S.par(S.shot([eye, to, 56], [eye.clone().add(V(-1, 0.5, 0)), to, 60], 9)); yield* S.wait(8); yield* S.fade(1, 0.5); S.wide(false); }
    // The light in the water, and the ring that goes out from you when you are through it.
    const flat = (g, color) => { const m = S.add(new THREE.Mesh(g.rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color, map: soft(), transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }))); m.position.y = LEVEL + 0.03; m.renderOrder = 6; return m; };
    const pool = flat(new THREE.PlaneGeometry(9, 9), 0x6dffc0), heart = flat(new THREE.PlaneGeometry(3.4, 3.4), 0xd8ffee), ring = flat(new THREE.RingGeometry(0.93, 1, 64), 0x9dffd8); ring.material.map = null; ring.material.needsUpdate = true;
    const put = (px, pz) => { for (const m of [pool, heart]) { m.position.x = px; m.position.z = pz; } }, shine = o => { pool.material.opacity = 0.5 * o; heart.material.opacity = 0.75 * o; }, NOTES = [392, 440, 523, 587, 659, 784, 880, 784, 1047, 1175];
    let n = 0, went = 0, t = 0, off = 0, from = null, ringed = 9; const all = P.pools, over = () => off > 7 || t > 180;      // (seven seconds off the water is a goodbye)
    D.show('ride'); D.buttons('ride'); D.mirrored(); S.par(S.fade(0, 0.9)); put(...all[0]); const aim = () => S.top(goalHtml(THAW.ride, n, all.length)); aim();
    while (n < all.length && !over()) {
      const dt = yield; t += dt; went += dt; ringed += dt; off = b.x < BOUNDS[0] || b.x > BOUNDS[1] || b.z < BOUNDS[2] || b.z > BOUNDS[3] ? off + dt : 0; D.ride(dt); b.puddleIce = false; D.chase(dt);
      const [px, pz] = all[n], q = from ? ease(clamp(went / 1.3)) : 1; if (from) put(lerp(from[0], px, q), lerp(from[1], pz, q));      // (it runs on ahead of you through the water to where the next one lies)
      shine(clamp(t / 2) * (0.82 + 0.18 * Math.sin(t * 2.4)) * (q < 1 ? 0.6 : 1)); ring.scale.setScalar(1 + 13 * ease(clamp(ringed / 2.6))); ring.material.opacity = 0.8 * (1 - clamp(ringed / 2.6));
      if (q < 1 || Math.hypot(b.x - px, b.z - pz) > 4) continue;
      sound.tone({ type: 'sine', freq: NOTES[n], len: 2.4, vol: 0.045 }); sound.tone({ type: 'sine', freq: NOTES[n] * 1.5, len: 2, vol: 0.02 }); input.rumble(0.15, 0.25, 120); ring.position.x = px; ring.position.z = pz; ringed = 0; flare = 1; from = [px, pz]; went = 0; n++; if (n < all.length) aim();
    }
    S.top(); shine(0); for (let e = 0; e < (n < all.length ? 0.4 : 6);) { const dt = yield; e += dt; ringed += dt; D.ride(dt, { still: e > 4.4 }); b.puddleIce = false; D.chase(dt); ring.scale.setScalar(1 + 13 * ease(clamp(ringed / 2.6))); ring.material.opacity = 0.8 * (1 - clamp(ringed / 2.6)); } D.hush(); D.buttons(null); yield* S.fade(1, 0.6);
    // And the rest of the night, from beside you, till the sun is up over the street.
    const [ex, ez, yaw] = END, q = set(D, K, { x: ex, z: ez }, { exact: true, yaw }); D.place(ex, ez, yaw); ring.visible = false; flare = 0; const eye = q.cam(1.7, 1.5, -5.4, q.v(0, 0, 6)), to = q.v(0.2, 0, 14).setY(LEVEL + 3.4); S.wide(true); D.near(false); S.par(S.shot([eye, to, 52], [eye.clone().add(V(0, 0.5, 0)), to, 50], 11)); S.par(S.fade(0, 0.7)); let eased = false;
    for (let e = 0; e < 10.6;) { e += yield; const w = ease(clamp((e - 1.4) / 7.6)); D.clock((23.2 + 8.2 * w) % 24); night = 1 - clamp((w - 0.35) / 0.4); if (w > 0.5 && !eased) { eased = true; D.sky('fair', { wind: 2, ease: true }); } } yield* S.fade(1, 0.5);
  }

  // ---- And they had all seen it. ----
  function* dry() {
    const A = flood({ hour: 7.4, sky: 'fair', up: 0 }); A.k = 0; D.show('none'); const [x, z, yaw] = END, q = set(D, K, { x, z }, { exact: true, yaw }), e = q.at(0.3, 1.7), cast = { Edie: folk('Edie', e.x, e.z, q.yaw + PI) };
    for (const [n, u, v] of [['Frank', -1.7, 3.6], ['Wendell', 2.3, 4.4], ['Ferris', -0.4, 5.2]]) { const c = q.at(u, v); cast[n] = folk(n, c.x, c.z, q.yaw + PI + 0.5 * u); cast[n].see(V(c.x, LEVEL - 0.5, c.z)); }
    BELOW.alone = false; const E = D.eyes({ x: q.x, z: q.z, face: q.yaw, h: 1.6, pitch: -0.1, turn: [1, 0.5], fov: 52 }); K.eyes(E, 0.6); cast.Edie.see(V(e.x, LEVEL - 0.5, e.z)); yield* S.fade(0, 0.9); yield* S.wait(1.4); cast.Edie.see(E.at); yield* talk(E, cast, THAW.seen); yield* S.wait(0.8); yield* talk(E, cast, THAW.left); yield* S.wait(0.6); yield* S.fade(1, 1.2);
  }

  // The town again, bare and drying, as far as the telephone; and then the train home, whenever you like.
  const roam = function* (run, hour, jobs) { island(D, { jobs, list: () => DONE, book: SLOPE.book, shop: THAW.shop }); D.stopped = new Set(); D.skis = true; S.later(() => { D.skis = false; }); yield* D.free(function* () { yield* run(); D.goal(null); }, { hour, month: BARE }); };
  function* rest() {
    const [x, z] = ROUTE.at(-1); D.place(x, z, PI); yield* roam(function* () { D.goal(THAW.goal, D.P.phone); S.par((function* () { yield* S.wait(1); S.say(THAW.say, 4); })()); yield* D.taken(D.P.phone, THAW.at, 6); }, 9, () => [{ id: 'ring', group: 'Story', title: THAW.goal, note: THAW.note, at: D.P.phone }]); yield* S.fade(1, 0.5);
  }
  function* ring() { D.dress(D.state.build, { who: COAT, mark: null }); D.host.month(BARE); D.clock(9.6); D.sky('fair', { wind: 2 }); const { ear, up } = yield* phoneBox(D, K, { murmur, folk }, { ring: CALL.ring, skin: SKIN }); yield* ear(THAW.hello); yield* S.wait(0.6); yield* ear(THAW.so); yield* S.press('Hang up'); sound.tock(0.4); up(); yield* S.fade(1, 0.8); }
  function* after() { outOf(D); yield* roam(function* () { S.par((function* () { yield* S.wait(1); S.say(SPRING.say, 5); })()); yield* board(D, SPRING); }, 10, () => [{ id: 'train', group: 'Story', title: SPRING.goal, note: SPRING.note, at: platform() }]); yield* S.fade(1, 0.8); }

  return [{ id: 'rain', run: rain }, { id: 'out', run: out }, { id: 'two', run: two }, { id: 'lights', run: lights }, { id: 'dry', run: dry }, { id: 'rest', run: rest }, { id: 'ring', run: ring }, { id: 'after', run: after }];
}
