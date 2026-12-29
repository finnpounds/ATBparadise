// Your bike, on the first evening of Story mode (docs/first-bike.md): Dana has kept one by at Harbour Street Cycles, and you get it ready yourself. Air, the bars, and a gear found by ear.
// Finn, 2026-12-29: "Someone who's just like a big enthusiast about the bikes, and then you get your bike and you have to do a few things to it." All the words are in bikewords.js.
import * as THREE from 'three';
import { set } from '../momentStage.js';
import { solid, B, C } from '../second/solid.js';
import { normalise, resolve, frontOf } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { buildBike } from '../bikeMesh.js';
import { chainLoop, cogX, cageTo } from '../partMesh.js';
import { TOOTH } from '../geometry.js';
import { buildStand, CLAMP } from '../itemMesh.js';
import { snug, note, noted } from './kit.js';
import { DANA as W } from './bikewords.js';

const PI = Math.PI, PLAIN = normalise({ ...buildFor('antelope') }), LEVERS = 'suntour-power-ratchet';
export const BARS = Object.keys(W.bars);
export const SHOP = { x: -194.3, z: 161.1, yaw: 0, from: 6 };      // where the bike stands, before the shop's right-hand window; and where on the way to the lamps (places.js) the shop is
// The bike you were given: with the bars you picked and shifters that don't click. A game that was past this evening before there was a Dana in it keeps the bike it had.
const made = {}, withBars = bars => made[bars] ??= normalise({ ...PLAIN, bars, shifters: LEVERS, frontShifter: frontOf(LEVERS) });
export const yourBike = () => { const bars = noted('bars'); return BARS.includes(bars) ? withBars(bars) : PLAIN; };

// A dust sheet over a bike that points along x: a ridge as high as what is under it, and folds down both sides.
function dustSheet() {
  const NX = 34, NZ = 22, g = new THREE.PlaneGeometry(1, 1, NX, NZ), p = g.attributes.position, tops = [[-1.02, 0.3], [-0.9, 0.62], [-0.62, 0.8], [-0.42, 1.08], [-0.1, 1.08], [0.06, 1.05], [0.2, 1.14], [0.5, 1.17], [0.8, 1.02], [0.96, 0.6], [1.05, 0.28]];
  const top = x => { const i = Math.max(1, tops.findIndex(t => t[0] >= x)), [a, h] = tops[i - 1], [b, k] = tops[i]; return h + (k - h) * (x - a) / (b - a); }, wide = x => 0.11 + 0.25 * Math.exp(-(((x - 0.4) / 0.3) ** 4));
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xe6dcc4, side: THREE.DoubleSide, flatShading: true }));
  // k: how far it is off. It slides away to the left and falls in a heap as it goes.
  mesh.off = k => {
    for (let j = 0, n = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++, n++) {
      const u = -1 + 2 * i / NX, v = -1 + 2 * j / NZ, x = u * 1.04, a = Math.abs(v), s = Math.sign(v), h = top(x), w = wide(x), over = Math.max(0, a - 0.22) / 0.78, fold = 0.035 * Math.sin(i * 1.15 + s) * over;
      const y0 = a < 0.22 ? h + 0.012 - 0.03 * (a / 0.22) ** 2 : h - 0.02 - over * (h - 0.1), z0 = s * (a < 0.22 ? w * a / 0.22 : w + 0.1 * over + fold), late = Math.max(0, Math.min(1, k * 1.7 - 0.7 * (u + 1) / 2 * 1)), e = late * late * (3 - 2 * late);
      p.setXYZ(n, x + (-1.5 - x * 0.62) * e, y0 + 0.16 * Math.sin(e * PI) + (0.012 + 0.13 * (1 - a * a) * (1 - 0.8 * u * u) * (1 + 0.35 * Math.sin(i * 0.8 + j * 0.5)) - y0) * e ** 2, z0 + (0.62 + 0.34 * v + 0.03 * Math.sin(i * 0.9) - z0) * e);
    }
    p.needsUpdate = true; g.computeVertexNormals();
  };
  mesh.off(0); mesh.frustumCulled = false; return mesh;
}
// A floor pump. handle(k): how far up it is.
function floorPump() {
  const g = solid([[B(0.24, 0.02, 0.07), 0x2c2f33, 0, 0.012, 0], [C(0.019, 0.019, 0.5, 12), 0xc8402f, 0, 0.27, 0], [C(0.024, 0.024, 0.03, 12), 0xb9c0c6, 0, 0.53, 0], [C(0.034, 0.034, 0.02, 14).rotateX(PI / 2), 0xf3ecd8, 0, 0.1, 0.03]]), rod = solid([[C(0.006, 0.006, 0.46, 8), 0xb9c0c6, 0, -0.23, 0], [C(0.014, 0.014, 0.26, 10).rotateZ(PI / 2), 0x8a5a34, 0, 0, 0]]);
  g.add(rod); g.handle = k => { rod.position.y = 0.6 + 0.34 * k; g.updateMatrixWorld(true); return rod; }; g.handle(0.1); return g;
}

// t: what dusk.js has for its scenes: set0(hour, lamps), warmAt(x, y, z, how bright), talk, face, folk, SKIN.
export function* firstBike(D, K, { set0, warmAt, talk, face, folk, SKIN }) {
  const { S, V, lerp, clamp, ease, sound, input } = D;
  set0(17.6); D.show('none'); S.dark = 1;
  const q = set(D, K, SHOP, { exact: true, yaw: SHOP.yaw }), all = new THREE.Group(); q.put(all, 0, 0, 0, PI / 2);       // it points to your right as you face it, the chain on your side
  const bikes = Object.fromEntries(BARS.map((id, i) => { const g = buildBike(withBars(id), { rider: false }); g.visible = !i; all.add(g); return [id, g]; })); S.later(() => all.traverse(o => o.geometry?.dispose()));
  let bike = bikes[BARS[0]]; const stand = buildStand(); stand.visible = false; all.add(stand);
  const up = on => { stand.visible = on; for (const g of Object.values(bikes)) { g.position.y = on ? CLAMP.y : 0; g.rotation.z = on ? 0 : 0.05; for (const k of g.userData.kick ?? []) k.rotation.set(on ? -1.4 : 0.08, 0, on ? 0 : 0.3); } all.updateMatrixWorld(true); }; up(false);
  const L = bike.userData.L, at = (x, y, z) => bike.localToWorld(V(x, y, z)), part = slot => { const b = new THREE.Box3(); for (const g of bike.userData.slots[slot] ?? []) b.expandByObject(g); return b.getCenter(V(0, 0, 0)); };
  const dw = q.at(-1.5, -0.55), dana = folk('Dana', dw.x, dw.z, q.yaw + 0.55), cast = { Dana: dana }, you = folk('You', q.at(1.9, 2.3).x, q.at(1.9, 2.3).z, q.yaw + PI + 0.7); dana.see(face(you)); you.see(face(dana));
  const sheet = S.add(dustSheet()); q.put(sheet, 0, 0, 0, 0); { const l = q.v(-0.3, 2.5, 2.2); warmAt(l.x, l.y, l.z, 9); }

  // From across the road: a shop with its lights on, somebody at the door of it, and something under a sheet.
  const eye = q.v(2.6, 1.7, 8.6), to = q.v(-0.5, 1.5, 0); S.wide(true); S.par(S.fade(0, 0.7)); S.par(S.shot([eye, to, 42], [eye.clone().lerp(to, 0.24), to, 40], 6)); yield* S.wait(1.1);
  dana.do('wave'); yield* talk({ at: face(you) }, cast, W.shop, { stay: true }); yield* S.fade(1, 0.35); S.wide(false); you.g.visible = false;

  const e = q.at(-0.1, 2.35), E = D.eyes({ x: e.x, z: e.z, face: q.yaw + PI, h: 1.55, pitch: -0.28, turn: [0.9, 0.6], fov: 56 }), arm = K.hand(SKIN), left = K.hand({ ...SKIN, s: 1 }), el = () => E.p(0.42, -0.5, 0.02), el2 = () => E.p(-0.42, -0.5, 0.02); K.eyes(E, 0.6); dana.see(E.at); yield* S.fade(0, 0.4);
  yield* talk(E, cast, W.sheet);
  const mid = q.v(0, 0.78, 0); yield* K.turn(E, mid, 0.6, 56); yield* K.choose(E, arm, [{ at: q.v(0.3, 1.0, 0.25), words: W.pull }], { near: 0.9, follow: 0.2 });
  sound.tone({ noise: true, freq: 700, to: 260, len: 0.9, vol: 0.09 }); { const h0 = q.v(0.3, 1.0, 0.25); for (let t = 0; t < 1.15;) { t += yield; const k = clamp(t / 1.15, 0, 1); sheet.off(k); if (k < 0.6) arm.grip(h0.clone().lerp(E.p(-0.25, -0.5, 0.5), ease(k / 0.6)), el(), V(0, 1, 0), 0.02, 0.8); else arm.hide(); } }
  [523, 659, 784].forEach((f, i) => sound.tone({ type: 'sine', freq: f, len: 1.6, vol: 0.045, at: i * 0.11 })); yield* S.wait(1.3);

  const step = function* (a, b, h, look, secs, fov) { const g = q.at(a, b), p0 = E.at.clone(), p1 = V(g.x, q.y + h, g.z), y0 = E.yaw, i0 = E.pitch, f0 = E.fov, dx = look.x - p1.x, dz = look.z - p1.z, y1 = y0 + D.wrap(Math.atan2(dx, dz) - y0), i1 = Math.atan2(look.y - p1.y, Math.hypot(dx, dz)); E.still = true; for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs); E.at.lerpVectors(p0, p1, k); E.yaw = lerp(y0, y1, k); E.pitch = lerp(i0, i1, k); E.fov = lerp(f0, fov, k); } E.still = false; };      // your eyes go somewhere else, and look at something from there
  // What it is: the picture goes to each thing as it is named.
  const see = [[0.25, 1.35, 1.1, at(0, L.bb[1] + 0.27, (L.bb[2] + L.stemTop[2]) / 2 - 0.05), 44], [-0.75, 0.95, 0.62, at(0, 0.36, L.rear[2]), 46], [-0.55, 0.95, 1.3, part('saddle'), 40]];
  for (const [i, l] of W.parts.entries()) { S.par(step(...see[i].slice(0, 4), 1, see[i][4])); yield* talk(E, cast, l, { stay: true }); }
  yield* step(-0.1, 2.35, 1.55, mid, 0.9, 54); yield* talk(E, cast, W.met);

  // Air. The back one is down on its rim, or near it.
  const flat = 0.02, pump = S.add(floorPump()), pw = q.at(-0.1, 0.75), valve = at(0, 0.09, L.rear[2]); pump.position.set(pw.x, q.y, pw.z); pump.rotation.y = q.yaw; const hose = S.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(pw.x, q.y + 0.04, pw.z), V(pw.x - 0.16, q.y + 0.03, pw.z + 0.1), V(lerp(pw.x, valve.x, 0.7), q.y + 0.1, pw.z - 0.1), valve.clone().add(V(0, 0, 0.04))]), 20, 0.006, 6), new THREE.MeshLambertMaterial({ color: 0x1c1c1e })));
  const squash = k => { for (const g of Object.values(bikes)) g.rotation.x = -flat * k; }; squash(1);
  yield* talk(E, cast, W.air); const down = V(pw.x - 0.12, q.y + 0.5, pw.z - 0.25); yield* step(-0.1, 1.42, 1.5, down, 0.8, 62); let beat = 0, was = 0;
  const hands = k => { const rod = pump.handle(k), c = rod.getWorldPosition(V(0, 0, 0)), x = V(Math.cos(q.yaw), 0, -Math.sin(q.yaw)); arm.grip(c.clone().addScaledVector(x, 0.085), el(), V(1, 0, 0), 0.016, 0.8); left.grip(c.clone().addScaledVector(x, -0.085), el2(), V(-1, 0, 0), 0.016, 0.8); };
  hands(0.9); yield* snug(D, W.pump, 3.4, (t, dt) => { if (input.held) beat += dt * 1.5; const k = 0.5 + 0.45 * Math.cos(beat * PI * 2); hands(k); if (Math.floor(beat) !== was) { was = Math.floor(beat); sound.pumpUp(); input.rumble(0.15, 0.2, 60); } squash(clamp(1 - t / 0.68, 0, 1)); }, () => S.say(W.hard, 1.9));
  squash(0); arm.hide(); left.hide(); sound.tock(0.5); yield* talk(E, cast, W.soft); yield* S.fade(1, 0.35);

  // Up in the stand, and the bars: left and right goes from one to the next, and what is on the screen is the bike with them on.
  pump.visible = hose.visible = sheet.visible = false; up(true); const bars = q.v(0.36, CLAMP.y + 0.9, 0); yield* step(1.3, 1.3, 1.9, bars, 0.02, 40); { const g = q.at(-1.25, -0.1); dana.want.x = g.x; dana.want.z = g.z; dana.g.userData.life.placed = false; } yield* S.fade(0, 0.4);
  yield* talk(E, cast, W.sit); yield* K.turn(E, bars, 0.6, 40);
  { let i = 0, move = 1, hinted = '', slid = 0, t = 1; D.drag.x = 0; E.still = true; S.say(W.bars[BARS[0]], 60);
    for (;;) { t += yield; const x = Math.abs(input.stick.x) > 0.5 ? input.stick.x : input.look.x, go = Math.abs(x) > 0.5 ? Math.sign(x) : 0; slid += input.using === 'touch' ? D.drag.x : 0; D.drag.x = 0; const step = Math.abs(slid) > 46 ? -Math.sign(slid) : go !== move ? go : 0; move = go;
      if (step) { slid = 0; t = 0; i = (i + step + BARS.length) % BARS.length; bike.visible = false; bike = bikes[BARS[i]]; bike.visible = true; sound.fitted('bars'); input.rumble(0.2, 0.4, 70); S.say(W.bars[BARS[i]], 60); }
      all.scale.setScalar(1 + 0.012 * Math.exp(-t * 9)); const words = `<b>${input.using === 'touch' ? 'Swipe' : input.word('stick')}</b>Try others &nbsp; ${S.btn('go', W.keep)}`; if (words !== hinted) S.hint(hinted = words);
      if (input.press && t > 0.2 && Math.abs(slid) < 14) break; }
    all.scale.setScalar(1); S.hint(); S.say(''); sound.click(); note('bars', BARS[i]); E.still = false; }
  yield* talk(E, cast, W.inch);

  // The lever, and the gear. Your left hand turns the pedal and your right is on the lever; nothing says which gear it is but the noise.
  const u = bike.userData, spec = resolve(withBars(BARS[0])), cogs = [...spec.cassette.cogs].sort((a, b) => a - b).slice(0, 6), k0 = cogX(spec.cassette, cogs[0]), mech = u.slots.rearMech[0], m0 = mech.position.clone(), oldChain = u.slots.chain[0], cog = V(...L.rear), chainM = (() => { let m = null; oldChain.traverse(o => { m ??= o.material; }); return m; })();
  const drop = c => Math.max(0, c * TOOTH + 0.0205 + 0.004 - 0.065);
  const R = Math.max(...(spec.rings?.teeth ?? spec.cranks.rings ?? [42])) * TOOTH; let ringX = m0.x - 0.004; { const c = new THREE.Box3(), v = V(0, 0, 0); c.makeEmpty(); oldChain.traverse(o => { const p = o.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i += 5) { v.fromBufferAttribute(p, i); if (v.z > L.bb[2] + 0.02) c.expandByPoint(v); } }); if (!c.isEmpty()) ringX = (c.min.x + c.max.x) / 2; }
  const runs = cogs.map(c => { const x = m0.x + cogX(spec.cassette, c) - k0, g = new THREE.Group(), hi = V(x, m0.y - drop(c), m0.z); chainLoop(g, chainM, [{ at: V(ringX, L.bb[1], L.bb[2]), r: R, turn: 1 }, { at: V(x, cog.y, cog.z), r: c * TOOTH, turn: 1 }, { at: hi, r: 0.0205, turn: -1 }, { at: hi.clone().add(cageTo(spec.rearMech)), r: 0.0205, turn: 1 }], true); g.visible = false; bike.add(g); return g; });
  oldChain.visible = false; let pull = 2.46, spin = 0, turning = 0, still = 0, rough = 0, tick = 0, on = true;
  const place = off => { const i = Math.round(pull), s = pull - i; runs.forEach((g, j) => { g.visible = j === i; }); const x = lerp(cogX(spec.cassette, cogs[Math.floor(pull)]), cogX(spec.cassette, cogs[Math.ceil(pull)]), pull % 1) - k0; mech.position.set(m0.x + x, m0.y - lerp(drop(cogs[Math.floor(pull)]), drop(cogs[Math.ceil(pull)]), pull % 1), m0.z); runs[i].position.set(s * -0.0035 + off * 0.0012 * Math.sin(spin * 61), off * 0.0028 * Math.sin(spin * 47), 0); }; place(0);
  const lev = part('shifters'); yield* K.turn(E, lev, 0.6, 38); yield* talk(E, cast, W.lever.slice(0, 2), { stay: true });
  const look = at(0, L.rear[1] - 0.03, lerp(L.rear[2], L.bb[2], 0.3)), crankHand = K.hand({ ...SKIN, s: 1, stay: true }); yield* step(-1.0, 0.72, 1.16, look, 1, 50);
  const pedal = V(0, 0, 0); E.still = true; S.par((function* () { while (on) { const dt = yield; turning += (1 - turning) * Math.min(1, dt * 3); spin += dt * turning; const a = spin * 4.4; u.crank.rotation.x = a; u.rearWheel.rotation.x = a * 2; bike.updateMatrixWorld(true); u.pedals[0].getWorldPosition(pedal); crankHand.grip(pedal, el2(), V(0, 0, 1), 0.022, 0.75);
    tick -= dt; if (tick <= 0) { const n = rough; tick = lerp(0.11, 0.05, n) * (0.8 + 0.4 * D.rand()); if (n > 0.02) { sound.tone({ noise: true, freq: 1900 + 1500 * D.rand(), len: 0.03, vol: 0.02 + 0.09 * n }); input.rumble(0.12 * n, 0.35 * n, 45); } else sound.tone({ noise: true, freq: 900, len: 0.04, vol: 0.008 }); } } })());
  { let hint = '', t = 0, said = false, moved = false; rough = 0.9; D.drag.x = 0;
    for (;;) { const dt = yield; t += dt; const x = input.using === 'touch' ? clamp(D.drag.x * 0.05 / Math.max(dt, 0.01) * 0.02, -1, 1) : clamp(input.stick.x + input.look.x, -1, 1); D.drag.x = 0; const w = S.btn('stick', W.push); if (w !== hint) S.hint(hint = w);
      const c0 = Math.round(pull); if (Math.abs(x) > 0.12) { moved = true; pull = clamp(pull + x * dt * 0.85, 0.02, cogs.length - 1.02); } else if (Math.abs(pull - c0) < 0.17) pull = lerp(pull, c0, 1 - Math.exp(-dt * 7)); if (Math.round(pull) !== c0) { sound.tock(0.55); input.rumble(0.3, 0.5, 60); }
      const s = Math.abs(pull - Math.round(pull)); rough = clamp((s - 0.1) / 0.34, 0, 1); place(rough); still = moved && rough === 0 && Math.abs(x) < 0.12 ? still + dt : 0; if (still > 0.75) break; if (!said && t > 7 && rough > 0) { said = true; S.say(W.near, 2.4); } }
    S.hint(); }
  pull = Math.round(pull); rough = 0; place(0); yield* S.wait(0.5); yield* talk(E, cast, W.lever.slice(2), { stay: true }); yield* talk(E, cast, W.quiet, { stay: true }); yield* S.wait(0.3); yield* talk(E, cast, W.more.slice(0, 1), { stay: true }); on = false; crankHand.hide(); crankHand.root.removeFromParent(); arm.hide(); dana.see(E.at); yield* step(0.35, 2.2, 1.55, face(dana), 0.9, 48); dana.see(E.at); yield* talk(E, cast, W.more.slice(1)); yield* talk(E, cast, W.owe); yield* S.fade(1, 0.5);
}

// Afterwards, outside the shop whenever the island is yours: go back and say how it went, once, and a word after that. chat(name, F, lines): lenders.js.
export function* danaOut(D, { folk, chat, hobday }) {
  if (!noted('bars')) return; const at = { x: -197.9, z: 159.4 }, F = folk('Dana', at.x, at.z, 0.2); F.name = 'Dana';
  if (!noted('danaTold')) { yield* D.taken(at, W.take, 4.5); note('danaTold'); yield* chat('Dana', F, [...W.told, ...hobday() ? W.hobday : []]); D.host.save?.(); }
  for (;;) { yield* D.taken(at, W.again, 4.5); yield* chat('Dana', F, W.after); }
}
