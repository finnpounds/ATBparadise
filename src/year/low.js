// Story mode on Old Chainstay in July (docs/story-mode.md). It hasn't rained since April, and the lake that Slack Line stands in has gone out from under it. What needs mending is mended, and then nothing needs you, and you stay:
// past the day you said you would be home. What water there is goes back up the hill with you. The words are in lowwords.js, the dry lake in lakebed.js.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { paper } from '../owners/things.js';
import { solid, C, B } from '../second/solid.js';
import { SLACK, FOLK as AT } from '../slackline.js';
import { WHO } from '../slackfolk.js';
import { people, yours as island, note, noted, COAT, HAND } from './kit.js';
import { lakebed, LEVELS, POOL, floorAt, theFish } from './lakebed.js';
import { LOW as W, DRAWN } from './lowwords.js';

const PI = Math.PI, N = PI, JULY = 4.5;
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;
// Everybody of Slack Line's by the name they are called, as they are drawn there (slackfolk.js).
const CAST = Object.fromEntries(Object.values(WHO).map(w => [w.n.replace('Mrs. ', ''), { kit: w.kit, look: w.look }]));

// A jam jar with something rolled up in it, on the brick it was left on.
export const jarred = () => { const g = new THREE.Group(), glass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.17, 18, 1, true).translate(0, 0.085, 0), new THREE.MeshLambertMaterial({ color: 0xcfe4e2, transparent: true, opacity: 0.34, depthWrite: false })), lid = solid([[C(0.062, 0.062, 0.024, 18), 0xb8402f, 0, 0.178, 0]]), roll = solid([[C(0.026, 0.026, 0.14, 12), 0xf3ecd8, 0, 0.08, 0, 0, 0, 0.12]]); g.add(roll, glass, lid); g.lid = lid; return g; };
const brick = () => solid([[B(0.24, 0.09, 0.12), 0x9c4f38, 0, 0.045, 0]]);
// Wren's drawing: the town on its legs, the lake full, her on the top of it and you on the bottom, looking up.
function drawing() {
  const p = paper(0.25, 0.2, { px: 900, bg: '#f3ecd8', ink: '#2c3550', basic: true }), f = { font: HAND, weight: 700 }; p.material.side = THREE.DoubleSide;
  p.draw([[DRAWN.there, 40, 92, 50, { ...f, weight: 400 }], [DRAWN.here, 40, 672, 50, { ...f, weight: 400 }], [DRAWN.me, 668, 236, 58, f], [DRAWN.you, 412, 548, 60, { ...f, ink: '#b8402f' }]], k => {
    k.lineCap = k.lineJoin = 'round'; k.strokeStyle = '#2c3550'; const line = (...q) => { k.beginPath(); q.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.stroke(); };
    k.fillStyle = '#8db4c455'; k.fillRect(24, 318, 852, 290);
    k.lineWidth = 5; line([60, 250], [430, 250]); for (const x of [84, 160, 236, 312, 400]) line([x, 252], [x + 3, 606]);
    for (const [x, w] of [[78, 96], [196, 84], [300, 104]]) { line([x, 250], [x, 186], [x + w, 186], [x + w, 250]); k.beginPath(); k.moveTo(x - 10, 186); k.quadraticCurveTo(x + w / 2, 104, x + w + 10, 186); k.stroke(); line([x + w * 0.38, 250], [x + w * 0.38, 212], [x + w * 0.62, 212], [x + w * 0.62, 250]); }
    k.lineWidth = 4; for (const [y, a] of [[318, 0], [332, 9]]) { k.beginPath(); for (let x = 24; x < 876; x += 6) k.lineTo(x, y + 5 * Math.sin(x / 17 + a)); k.stroke(); } line([24, 610], [300, 606], [560, 612], [876, 606]);
    k.lineWidth = 6; k.beginPath(); k.moveTo(560, 300); k.quadraticCurveTo(640, 352, 726, 298); k.closePath(); k.stroke(); k.beginPath(); k.arc(628, 214, 18, 0, 7); k.stroke(); line([628, 232], [628, 292]); line([628, 250], [598, 280], [560, 322]); line([628, 250], [660, 270]);
    k.strokeStyle = '#b8402f'; k.beginPath(); k.arc(548, 508, 18, 0, 7); k.stroke(); line([548, 526], [548, 574]); line([530, 606], [548, 574], [568, 606]); line([548, 540], [588, 498]); line([548, 540], [520, 562]); k.lineWidth = 5; line([596, 470], [622, 372]); line([606, 388], [622, 368], [634, 392]);
  }); return p;
}

export function steps(D) {
  const { S, V, clamp, lerp, ease, sound, input, b, state } = D, K = handy(D), { talk, murmur, folk, face, read } = people(D, K, CAST), SKIN = { sleeve: 0x2f56a8 }, T = window.slack;
  // Places in the town's own way of saying them (slackline.js): on its decks, and on the bottom under it.
  const deck = (u, v, up = 0) => { const [x, z] = SLACK.at(u, v); return V(x, SLACK.y + up, z); }, bed = (u, v, up = 0) => { const f = floorAt(u, v); return V(f.x, f.y + up, f.z); };
  // Some of them, each where the town keeps them (it doesn't draw them while a scene has the frames), by the name talk() knows them by. The five have their rods held out over the hole.
  const here = (...ids) => Object.fromEntries(ids.map(id => { const [u, v, a] = AT[id].at, w = WHO[id], sat = AT[id].sit, [x, z] = SLACK.at(u, v), n = w.n.replace('Mrs. ', ''), F = folk(n, x, z, a, sat ? { sit: 1, seat: sat, hands: [[0.02, 0.72, 0.4], [0.16, 0.9, 0.52]] } : {}); F.y = SLACK.y; F.want.y = SLACK.y; if (sat) { F.high = (w.look.height - 45) / 174; F.see(deck(u + Math.sin(a) * 2.6, v - Math.cos(a) * 2.6, -1)); } return [n, F]; }));
  let L = null;
  const held = (hour, { level = LEVELS.gone, sky = 'fair', far = true, pool = 1 } = {}) => {
    D.dress(state.build, { who: COAT, mark: null }); D.host.month(JULY); D.clock(hour); D.sky(sky, { wind: 3 }); state.weather.wet = 0; D.host.lake(level); T.dry(true); { const k = noted('low-leg') ? 0 : 1; T.lean(k, true); T.mesh.plumb.lean(k, 0); } D.show('none');
    L = lakebed(D, { far }); L.pool.size(pool); S.add(new THREE.HemisphereLight(0xfff1dc, 0x9a8258, 0.45)); return L;
  };
  // The Fish, going round in what there is.
  const swims = (k = 1) => { const F = theFish(), c = bed(POOL.u, POOL.v); S.add(F.root); let t = 2; S.par((function* () { for (;;) { t += yield; const a = t * 0.34, r = 1 + 0.25 * Math.sin(t * 0.21); { const x = c.x + Math.sin(a) * (POOL.a - 1.6) * r * k, z = c.z + Math.cos(a) * (POOL.b - 1.5) * r * k; F.root.position.set(x, D.world.bedAt(x, z) + 0.1, z); } F.root.rotation.y = Math.atan2(Math.cos(a) * POOL.a, -Math.sin(a) * POOL.b); F.wag(t); } })()); return F; };

  // ---- A town thirteen feet up, with nothing under it. ----
  function* stilts() {
    held(10); swims(); const five = here('casper', 'tunde', 'enid', 'edda', 'zelda'); here('wilma', 'solange', 'plumb'); S.wide(true); S.dark = 1; b.x = 440; b.z = -640; S.title(W.title); S.par(S.fade(0, 1.2));
    { const a = bed(-27, 6, 1.5), to = deck(-2, 30, 1.4), c = bed(-21, 12, 1.3); S.par(S.shot([a, to, 54], [c, to, 50], 7)); } yield* S.wait(3.4); S.title(''); yield* S.wait(2.6); yield* S.fade(1, 0.35); S.wide(false);
    const [x, z] = SLACK.at(-0.2, 21.2), E = D.eyes({ x, z, face: N, h: 1.6, pitch: -0.08, turn: [1.4, 1.1], fov: 58 }), cast = five; E.at.y = SLACK.y + 1.6; K.eyes(E, 0.6); yield* S.fade(0, 0.5); yield* S.wait(0.8);
    yield* talk(E, cast, W.luck); yield* S.press(W.look); E.still = true; { const from = E.at.clone(), to = deck(-0.2, 22.75, 1.6); S.par(K.turn(E, bed(0, 27), 1.1, 50)); for (let t = 0; t < 1;) { t += yield; E.at.lerpVectors(from, to, ease(clamp(t))); } } E.still = false; yield* S.wait(1.2);
    yield* S.line(W.big[0]); yield* talk(E, cast, W.big.slice(1)); yield* talk(E, cast, W.rain); yield* talk(E, cast, W.jar[0]); yield* K.turn(E, bed(-6.4, 27.4), 0.7, 40); yield* S.wait(0.6); yield* S.line(W.jar[1]); yield* S.fade(1, 0.5);
  }

  // ---- In under it, on the bottom of the lake, to what she left there. ----
  const JAR = [-6.6, 27.6];
  function* jar() {
    held(10.4); swims(); const p = bed(...JAR), J = jarred(); S.add(brick()).position.copy(p); J.position.copy(p).y += 0.09; S.add(J);
    const way = D.spread([[-15, -14], [-12, -7], [-9.4, 0], [-7.9, 7], [-7.4, 14], [-7.4, 20], [-7.6, 25]].map(([u, v]) => SLACK.at(u, v)));
    S.dark = 1; S.par(S.fade(0, 0.8)); yield* D.rideTo({ way, name: W.down, within: 3.2, clear: false, marks: false }); yield* S.fade(1, 0.35);
    D.show('none'); const e = bed(-8.0, 26.3), E = D.eyes({ x: e.x, z: e.z, face: D.toward(e.x, e.z, p.x, p.z), h: 1.6, pitch: -0.5, turn: [1.6, 1.3], fov: 54 }), arm = K.hand(SKIN); E.at.y = e.y + 1.25; K.eyes(E, 0.6); yield* S.fade(0, 0.4);
    yield* K.choose(E, arm, [{ at: J.position.clone().add(V(0, 0.1, 0)), words: W.open }], { near: 0.8, follow: 0.8 }); sound.clank(); yield* K.get(arm, E, J, { up: 0.09, r: 0.06 }); E.still = false; yield* read(E, arm, drawing(), W.keep);
    yield* K.turn(E, deck(-5, 34, 1), 1, 60); yield* S.line(W.year[0]); yield* S.wait(0.8); yield* S.fade(1, 0.6);
  }
  return [{ id: 'stilts', run: stilts }, { id: 'jar', run: jar }];
}
