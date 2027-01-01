// Story mode on Little Ringham in March (docs/story-mode.md): every puddle has dried up, because you mended what it stood by. The one that is left is the last thing on Wren's list, and why she left it is found out here:
// it is the only way in. So it stays, with a light by it. All the words are in words.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { lantern } from '../momentThings.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { ask } from '../drawbridges.js';
import { STATION } from '../venues.js';
import { REPAIRS } from '../world.js';
import { MIRROR } from '../looks.js';
import { water } from '../water/kit.js';
import { gravel, shovel } from '../water/things.js';
import { people, yours as island, PEOPLE, COAT } from './kit.js';
import { HOLE, LIST2, APRIL } from './words.js';

const PI = Math.PI, APRIL1 = 1.5, PIMS = normalise({ ...buildFor('antelope'), cargo: 'none', bars: 'nitto-b352-albatross' });
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;

// Where a puddle was: pale mud, cracked at the edge.
export const mud = (D, x, z, r = 1.3) => { const { S, height } = D, g = new THREE.CircleGeometry(1, 40).rotateX(-PI / 2), m = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), at = g.attributes.position, c = []; for (let i = 0; i < at.count; i++) { const k = i ? 1 : 0; c.push(k ? 0.3 : 0.16, k ? 0.22 : 0.11, k ? 0.14 : 0.07, 0.95); const s = r * (i ? 1 + 0.12 * Math.sin((i - 1) * PI / 10 + x) + 0.07 * Math.sin((i - 1) * 3 * PI / 20 + z) : 0), px = at.getX(i) * s, pz = at.getZ(i) * s * 0.8; at.setXYZ(i, px, height(x + px, z + pz) - height(x, z), pz); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.computeVertexNormals(); const o = S.add(new THREE.Mesh(g, m)); o.position.set(x, height(x, z) + 0.03, z); return o; };
export function steps(D) {
  const { S, P, V, clamp, height, sound, b } = D, K = handy(D), { talk, murmur, folk, face, listPaper, read } = people(D, K), SKIN = { sleeve: 0x2f56a8 }, M = D.host.mended;
  ask(() => true);
  const town = () => Object.assign(M.show, { lamps: 8, door: 1, signal: true, lift: null, breaker: 3 });
  const held = (hour, sky = 'fair') => { D.dress(D.state.build, { who: COAT, mark: null }); D.host.month(APRIL1); D.clock(hour); D.sky(sky, { wind: 4 }); D.state.weather.wet = 0; D.host.trailFx.dry = true; S.later(() => { D.host.trailFx.dry = false; }); town(); S.add(new THREE.HemisphereLight(0xfff1dc, 0x8a7a62, 0.45)); S.par((function* () { for (;;) { M.frame(); yield; } })()); };
  const dried = (x, z, r) => mud(D, x, z, r);

  // ---- Off the train. Somebody has been counting. ----
  function* home() {
    held(9.6); D.show('none'); const q = set(D, K, STATION, { exact: true, yaw: STATION.facing }), h = q.at(-0.9, 3.4), k = q.at(0.75, 3.5), hal = folk('Hal', h.x, h.z, q.yaw + PI), pim = folk('Pim', k.x, k.z, q.yaw + PI), cast = { Hal: hal, Pim: pim }, e = q.at(0.1, 1.5); K.lean(q.v(3.0, 0, 0.6), q.yaw + PI / 2, 0.05);
    const you = folk('You', e.x, e.z, q.yaw); hal.see(face(you)); pim.see(face(you)); you.see(face(hal)); S.wide(true); S.dark = 1; S.title(HOLE.title); S.par(S.fade(0, 1.2)); { const mid = q.v(0, 1.3, 2.6), eye = q.cam(5.2, 1.9, -2.2, mid); S.par(S.shot([eye, mid, 44], [eye.clone().lerp(mid, 0.14), mid, 43], 6)); } yield* S.wait(3.4); S.title(''); yield* S.wait(0.6); yield* S.fade(1, 0.35); you.leave(); S.wide(false);
    const E = D.eyes({ x: e.x, z: e.z, face: q.yaw, h: 1.6, pitch: -0.05, turn: [1.2, 0.5], fov: 50 }), arm = K.hand(SKIN); K.eyes(E, 0.6); hal.see(E.at); pim.see(E.at); yield* S.fade(0, 0.4); yield* talk(E, cast, HOLE.pim[0]); yield* S.fade(1, 0.3);
    // The shed door, and the bridge: mended, and dry.
    E.shut = true; S.wide(true); const over = function* (x, z, cx, cz, h, up, fov = 44) { dried(x, z, 1.7); D.b.x = x; D.b.z = z; const eye = V(cx, height(cx, cz) + h, cz), to = V(x, height(x, z) + up, z); S.par(S.fade(0, 0.3)); yield* S.shot([eye, to, fov], [eye.clone().lerp(to, 0.1), to, fov - 2], 2.4); yield* S.fade(1, 0.25); };
    S.par(S.line(HOLE.pim[1])); yield* over(REPAIRS.shed.x + 0.8, REPAIRS.shed.z + 5.2, REPAIRS.shed.x + 4.6, REPAIRS.shed.z + 12, 2.2, 0.6); S.par(S.line(HOLE.pim[2])); yield* over(-92.4, 272, -87.5, 262, 2.6, 0.7);
    D.b.x = e.x; D.b.z = e.z; S.wide(false); E.shut = false; K.eyes(E, 0.6); yield* S.fade(0, 0.3); yield* S.wait(0.6); yield* talk(E, cast, HOLE.did); yield* S.wait(0.8); yield* talk(E, cast, HOLE.left); yield* read(E, arm, listPaper(2, LIST2)); yield* talk(E, cast, HOLE.lane); yield* S.fade(1, 0.6);
  }

  // ---- Down through the town after Pim, who knows where they all were. ----
  function* lane() {
    held(10.2); const way = D.spread(P.lamps.route.slice(0, 17)), kid = D.cyclist(PEOPLE.Pim, PIMS), n = way.length; kid.g.scale.setScalar(0.78); kid.go(way.slice(9), { v: 0.01 }); const were = [0.26, 0.5, 0.74].map(k => { const [x, z] = way[Math.round(k * n)]; dried(x + 0.4, z + 0.3, 1.5); return [x, z]; }); water(D).hole(P.puddle);
    S.dark = 1; S.par(S.fade(0, 0.9)); let t = 0, i = 0; yield* D.rideTo({ way, name: HOLE.name, within: 5, during: dt => { t += dt; const d = Math.hypot(kid.x - b.x, kid.z - b.z); kid.top = t < 1 ? 0.01 : clamp(13 - d * 0.42, 2.6, 11); if (i < were.length && Math.hypot(kid.x - were[i][0], kid.z - were[i][1]) < 5) { murmur('Pim', HOLE.race[i]); S.say(HOLE.race[i++], 2); } } }); D.hush(); yield* S.fade(1, 0.5);
  }

  // ---- The last one. It is October in there, and nobody is in it. ----
  function* look() {
    held(10.6); const Q = water(D, { month: APRIL1, sides: { here: { name: '', sky: 'fair', wind: 4, hour: 10.6, wet: 0, air: [0.5, 0.42, 0.24, 0.92], leaf: null }, there: { look: 1 } } }); Q.set({ as: COAT, tools: false }); D.show('none');
    const p = P.puddle, y = height(p.x, p.z), H = Q.hole(p), q = set(D, K, { x: p.x, z: p.z + 2.9 }, { exact: true, yaw: PI }), at = V(p.x, y, p.z), low = o => { o.traverse(m => m.layers.set(MIRROR)); return S.add(o); }; Q.mirrored(p); void H;
    { const h = q.v(0.35, 0, 4.75), g = low(gravel(0.75, 0.42)), s = low(shovel()); s.scale.setScalar(1.15); g.position.set(h.x, height(h.x, h.z), h.z); s.position.set(h.x, height(h.x, h.z) + 0.28, h.z); s.rotation.set(0.14, 0.5, 0.12); }
    const k = q.at(-1.5, 3.6), pim = folk('Pim', k.x, k.z, D.toward(k.x, k.z, p.x, p.z), { squat: 0.5 }), cast = { Pim: pim }, E = D.eyes({ x: q.x, z: q.z, face: PI, h: 1.6, pitch: -0.3, turn: [1.3, 0.7], fov: 54 }), arm = K.hand(SKIN); K.lean(q.v(2.2, 0, 0.3), 0.4, 0.05); K.eyes(E, 0.6); pim.see(at);
    S.dark = 1; yield* S.fade(0, 0.8); yield* S.wait(0.5); yield* talk(E, cast, HOLE.ask); pim.see(at); yield* S.press(HOLE.look); E.still = true; yield* Q.move(E, { ...q.at(0, 1.0), y: y + 0.95 }, at, 1.6, 42); yield* S.wait(1.6); yield* S.line(HOLE.see[0]); yield* S.wait(0.6); yield* S.line(HOLE.see[1]); yield* S.wait(0.5); yield* Q.move(E, { ...q.at(0, 0), y: y + 1.6 }, face(pim), 1.1, 52); E.still = false; yield* talk(E, cast, HOLE.where);
    // And Hal, with what it takes to fill it.
    const a = q.at(3.6, 1.0), h = q.at(1.9, 2.6), hal = folk('Hal', a.x, a.z, 0); cast.Hal = hal; { const g = S.add(gravel(0.7, 0.42)), v = q.v(2.7, 0, 3.7); g.position.set(v.x, height(v.x, v.z), v.z); const s = S.add(shovel()); s.position.set(v.x, height(v.x, v.z) + 0.22, v.z); s.rotation.set(0.1, 1.4, -0.14); } S.par(K.turn(E, face(hal), 0.8)); yield* hal.walk(h.x, h.z, 1.5); hal.want.face = D.toward(h.x, h.z, q.x, q.z); yield* talk(E, cast, HOLE.forgot); yield* S.wait(0.5); yield* talk(E, cast, HOLE.fill); yield* K.turn(E, at, 0.8); yield* S.wait(0.6); yield* talk(E, cast, HOLE.more);
    yield* S.press(HOLE.not); yield* S.line(HOLE.said[0]); pim.see(face(hal)); yield* S.wait(0.7); hal.see(at); yield* S.wait(1); yield* talk(E, cast, HOLE.said.slice(1)); yield* S.wait(0.8); yield* S.fade(1, 0.7);
    // That night.
    hal.leave(); pim.leave(); E.shut = true; D.clock(18.9); D.sky('clear', { wind: 1 }); D.host.freshSky?.(); const E2 = D.eyes({ x: q.x, z: q.z, face: PI, h: 1.5, pitch: -0.45, turn: [1.1, 0.6], fov: 52 }), L = lantern(), put = q.v(-1.55, 0, 1.75), glow = S.add(new THREE.PointLight(0xffc27a, 0, 9, 1.2)); K.eyes(E2, 0.6); put.y = height(put.x, put.z); S.add(L.root); L.root.visible = false; yield* S.fade(0, 0.9); yield* K.choose(E2, arm, [{ at: put.clone().add(V(0, 0.15, 0)), words: HOLE.lamp }], { near: 0.9, follow: 0.6 });
    L.root.visible = true; for (let t = 0; t < 0.8;) { t += yield; const e = D.ease(clamp(t / 0.8)); L.root.position.copy(E2.p(0.2, -0.75, 0.6)).lerp(put, e); arm.grip(L.root.position.clone().add(V(0, 0.36, 0)), E2.p(0.42, -0.5, 0.02), V(1, 0, 0), 0.014, 0.8); } arm.hide(); sound.tock(0.3); glow.position.copy(put).y += 0.5; for (let t = 0; t < 0.6;) { t += yield; const e = clamp(t / 0.6); L.lit(e); glow.intensity = 6 * e; } sound.tone({ type: 'sine', freq: 523, len: 1.6, vol: 0.05 }); yield* S.wait(0.7); yield* S.line(HOLE.so[0]); yield* S.wait(0.6); yield* S.fade(1, 0.5);
    E2.shut = true; S.wide(true); const eye = q.cam(-2.6, 1.5, -3.6, at), up = V(p.x, y + 0.4, p.z); S.par(S.fade(0, 0.6)); yield* S.shot([eye, up, 40], [eye.clone().add(V(0, 5, 3)), V(p.x, y + 1, p.z - 6), 46], 8); yield* S.fade(1, 1.4);
  }

  function* after() { island(D, { list: () => HOLE.left[0].replace('Hal: ', ''), shop: HOLE.shop, book: 'So far: a puddle dries up once what’s by it is mended, and this one is the only way back in' }); town(); water(D).hole(P.puddle); { const p = P.puddle, x = p.x + 1.55, z = p.z + 1.15, L = lantern(); L.lit(1); S.add(L.root).position.set(x, height(x, z), z); } D.place(-124.5, 126, 0);      // (the lantern you have just put there)
    yield* D.free(function* () { const bed = P.stand; D.goal(APRIL.goal, bed); S.par((function* () { yield* S.wait(1); S.say(APRIL.say, 6); })()); yield* D.taken(bed, APRIL.bed, 7); D.goal(null); }, { hour: 19, month: APRIL1 }); yield* S.fade(1, 0.8); }
  return [{ id: 'home', run: home }, { id: 'lane', run: lane }, { id: 'look', run: look }, { id: 'after', run: after }];
}
