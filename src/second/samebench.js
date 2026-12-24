// Same bench. He mended it in chapter four, and it is there from then on: whenever you come back to it somebody new is already sitting on it, with
// room for you. Nobody is ever seen coming or going. D.free (outdoors.js) puts it there in every part after chapter four, for as long as the game is yours.
import * as THREE from 'three';
import { woodBench } from './ch4town.js';
import { solid } from './props.js';
import { HIS } from './home.js';
import { note, noted } from './save.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), B = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const HALF = 0.42, SEAT = 0.46;   // how far off the middle each of you sits; the seat's height

// What each has on their mind: said once you have sat a moment, and what comes a good while after, if you are still there. Then nothing, which is the point.
const SAYS = [
  [['It’s still warm.'], ['That wasn’t me.']],
  [['I ride a bit.'], ['Mostly I sit near bikes.']],
  [['I was saving it.'], ['Nobody told me who for.']],
  [['That cloud’s been a whale twice.'], ['There it goes again.']],
  [['There were eleven ducks.'], ['I don’t want to talk about it.']],
  [['Somebody fixed this.'], ['Four nails. I counted.']],
  [['Are you waiting too?'], ['No. Me neither.']],
  [['I had a sandwich.'], ['It was a good one.']],
  [['I only came for the last part.'], ['This isn’t it yet.']],
  [['Shh.'], ['Okay. You can talk now.']],
  [['I can move over.'], ['There. I moved over.']],
  [['I’ve been meaning to sit down since I got here.'], ['I got here this morning.']],
];
const WEAR = {
  head: ['none', 'none', 'none', 'bucket', 'beanie', 'mill-cap', 'beret'], top: ['breton', 'flannel-green', 'rugby', 'wool-sweater', 'fair-isle', 'argyle-sweater', 'tee-mustard', 'ringer-red', 'pocket-tee-navy'],
  bottoms: ['work-pants', 'jeans-rolled', 'dickies-khaki', 'overalls'], shoes: ['docs', 'work-boots', 'chucks-black', 'boston-clogs'], eyes: ['none', 'none', 'wire-specs'],
}, LOOK = { skin: [0, 1, 2, 3, 4, 5], hair: ['short', 'buzz', 'curly', 'long', 'bun', 'afro', 'shaggy'], hairColor: ['dark', 'black', 'grey', 'white', 'auburn'], beard: ['none', 'none', 'none', 'full', 'moustache', 'stubble'], height: [158, 164, 169, 174, 179, 186] };
const dice = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// The nth person to sit there: always the same nth, and never the same as the one before.
function sitter(n) {
  const r = dice(n * 977 + 5), from = o => Object.fromEntries(Object.entries(o).map(([k, l]) => [k, k === 'top' ? l[n * 4 % l.length] : l[Math.floor(r() * l.length)]]));
  return { kit: { ...HIS.kit, over: 'none', socks: 'crew-white', ...from(WEAR) }, look: { ...HIS.look, ...from(LOOK) } };
}
// What they have in their lap. The umbrella is only ever there in the rain, and it is wide enough for two.
const LAP = [
  () => solid([[C(0.036, 0.029, 0.1), 0xf4eedf, 0, 0.05, 0], [C(0.038, 0.038, 0.012), 0x6b4a33, 0, 0.1, 0]]),
  () => solid([[B(0.15, 0.03, 0.21), 0x8a3f3a, 0, 0.015, 0], [B(0.14, 0.022, 0.2), 0xf0e6d0, 0.006, 0.015, 0.003]]),
  () => solid([[C(0.055, 0.055, 0.26).rotateZ(Math.PI / 2), 0xc98f4e, 0, 0.055, 0], ...[-0.07, 0, 0.07].map(x => [B(0.012, 0.012, 0.08), 0xe6bd80, x, 0.108, 0])]),
  () => null,
];
const umbrella = () => solid([[C(0.008, 0.008, 1.0, 6), 0x3a3028, 0, 0.42, 0], [new THREE.ConeGeometry(0.78, 0.26, 10, 1, true), 0xc2503f, 0, 0.92, 0], [new THREE.ConeGeometry(0.77, 0.25, 10, 1, true).scale(-1, 1, 1), 0x8f3a30, 0, 0.915, 0], [C(0.006, 0.01, 0.07, 6), 0x3a3028, 0, 1.08, 0]]);

export function* sameBench(D) {
  const { S, height, camera, state } = D, P = D.P.bench; if (!P) return;
  const y = height(P.x, P.z), bench = woodBench(); bench.board(1); [0, 1, 2, 3].forEach(i => bench.nail(i, 1)); bench.root.position.set(P.x, y, P.z); bench.root.rotation.y = P.face; S.add(bench.root);
  const at = (x, up, ahead) => bench.root.localToWorld(V(x, up, ahead)); bench.root.updateMatrixWorld(true);
  const cone = new THREE.Frustum(), M = new THREE.Matrix4(), ball = new THREE.Sphere(V(P.x, y + 0.8, P.z), 2);
  const seen = far => far < 90 && (camera.updateMatrixWorld(), cone.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsSphere(ball));
  let n = noted('bench') ?? 0, F = null, brolly = null, lap = null, side = 1, been = false, took = null, sat = 0, said = 0;
  const come = () => {
    F?.leave(); lap?.removeFromParent(); took?.();
    side = n % 2 ? -1 : 1; const p = at(side * HALF, 0, 0.02), away = at(side * 1.2, 1.1, 14);
    F = D.folk(sitter(n), p.x, p.z, P.face, { sit: 1, seat: SEAT, feet: [0, 0.44] }); F.y = y; F.off = [away.x, away.y, away.z]; F.see(F.off);
    lap = LAP[n % LAP.length](); if (lap) { S.add(lap); lap.position.copy(at(side * HALF, SEAT + 0.19, 0.22)); lap.rotation.y = P.face; }
    const q = at(-side * HALF, 0, 0); took = D.host.activities.seat({ x: q.x, z: q.z, a: P.face, n: 'the bench' }); been = false; sat = said = 0;
  };
  come();
  try {
    for (;;) {
      const dt = yield; if (D.holds) return;
      const me = D.me(), far = Math.hypot(me.x - P.x, me.z - P.z), here = far < 1.2 && D.host.activities.game() === 'seat';
      if (far < 12) been = true;
      if (been && far > 40 && !seen(far)) { note('bench', ++n); come(); }
      // In the rain they hold it over the both of you, whether you are there yet or not.
      const wet = !!state.weather.raining;
      if (wet !== !!brolly) { if (wet) { S.add(brolly = umbrella()); if (lap) lap.visible = false; } else { brolly.removeFromParent(); brolly = null; if (lap) lap.visible = true; } }
      if (brolly) { brolly.position.copy(at(side * 0.2, 0.86, 0.2)); brolly.rotation.set(0, P.face, side * 0.1); const h = [-side * 0.22, 0.98, 0.24]; F.want.hands = side > 0 ? [h, null] : [null, h]; } else F.want.hands = undefined;
      if (!here) { sat = 0; F.see(far < 7 ? V(me.x, y + 1.5, me.z) : F.off); continue; }
      const was = sat; sat += dt; const [first, later] = SAYS[n % SAYS.length], look = (a, b) => sat > a && sat < b;
      F.see(look(0.3, 1.9) || look(5, 7.6) || look(29, 32) ? at(-side * HALF, 1.15, 0.05) : F.off);
      for (const [when, words, i] of [[5.3, first, 0], [29.5, later, 1]]) if (was <= when && sat > when && said === i) { said++; S.par((function* () { for (const l of words) yield* S.line(l); })()); }
    }
  } finally { took?.(); F.leave(); for (const o of [lap, brolly, bench.root]) if (o) S.drop(o); }
}
