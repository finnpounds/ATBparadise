// The day Emil and Bea went in together (chapter three, soup.js): June, for the peas, and Bea is already at her own window. No words. Finn, 2026-12-29: "for seeing the rule with no words, there should be a little like cut back
// and forth where they're looking at each other for a second, and then on one cut, like, yeah, she's just looking and only sees her own reflection." The one outside is gone, and the one who is left goes back to the pot.
// Their kitchen is built for this and stands against the side of their house while it lasts; so do the peas.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { WALT, BEA, wear } from '../water/kit.js';
import * as T from '../water/things.js';
import { ease } from '../second/stage.js';

// The one at the stove, dressed for June: the coat and the scarf came in with the other, so whose face is in the glass can be told at a glance.
const HOME = wear({ top: 'tee-cream', bottoms: 'jeans-rolled', shoes: 'boots' }, BEA.look);
const PI = Math.PI, JUNE = 3.5, WALL = 0x4f8784, WHITE = 0xf4f1e8, WOOD = 0x9a7448;
// The kitchen, its window at 0, looking out along +z: 1.5 m wide, from 0.95 to 1.95 m up, with the stove right under it.
function kitchen() {
  const g = solid([
    [B(2.8, 0.95, 0.08), WALL, 0, 0.475, 0], [B(2.8, 0.6, 0.08), WALL, 0, 2.25, 0], ...[-1, 1].flatMap(s => [[B(0.65, 1, 0.08), WALL, s * 1.075, 1.45, 0], [B(0.08, 2.55, 2), WALL, s * 1.4, 1.275, -1], [B(0.07, 1.14, 0.12), WHITE, s * 0.785, 1.45, 0.01]]),
    [B(2.8, 2.55, 0.08), WALL, 0, 1.275, -2], [B(2.7, 0.04, 1.9), WOOD, 0, 0.05, -1], [B(3.1, 0.09, 2.5), 0x6d4a3e, 0, 2.62, -0.95, 0.09], [B(1.64, 0.07, 0.12), WHITE, 0, 1.985, 0.01], [B(1.74, 0.06, 0.2), WHITE, 0, 0.93, 0.05],
    [B(1.1, 0.86, 0.42), 0xe9e4d6, -0.3, 0.43, -0.29], [B(1.14, 0.03, 0.45), 0x2c2e31, -0.3, 0.875, -0.29],      // the stove
    [B(1.5, 0.03, 0.2), WOOD, 0.2, 1.62, -1.83], ...[0x3f6f8a, 0xb8863a, 0xb5622e, 0x5f8a3a].map((c, i) => [C(0.055, 0.05, 0.13, 12), c, -0.3 + i * 0.27, 1.7, -1.83]), [B(0.34, 0.44, 0.02), 0xa9c7d6, -0.85, 1.7, -1.92],
  ]);
  // The walls inside as lit as the lamp in there would have them, whatever the sun is doing.
  for (const [w, x, z, turn] of [[2.7, 0, -1.95, 0], [1.9, -1.35, -1, PI / 2], [1.9, 1.35, -1, -PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.5), new THREE.MeshBasicMaterial({ color: turn ? 0xd9bf8c : 0xe8d2a2 })); m.position.set(x, 1.25, z); m.rotation.y = turn; g.add(m); }
  const pot = T.pot(); pot.position.set(-0.34, 0.89, -0.27); g.add(pot);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), new THREE.MeshBasicMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); glass.position.set(0, 1.45, 0); g.add(glass); return g;
}
// Two rows of peas on sticks.
const peas = () => solid([-1, 1].flatMap(r => Array.from({ length: 7 }, (_, i) => { const x = r * 0.55 + 0.06 * Math.sin(i * 5), z = i * 0.42; return [[C(0.012, 0.012, 1.25, 5), WOOD, x, 0.62, z, 0.05 * r], [new THREE.IcosahedronGeometry(0.15, 1).scale(0.8, 1.7, 0.9), i % 2 ? 0x5f9438 : 0x74a845, x, 0.42, z], [new THREE.IcosahedronGeometry(0.1, 1).scale(0.8, 1.9, 0.9), 0x6aa03e, x, 0.8, z], [B(0.05, 0.05, 0.05), 0xf6f2ea, x + 0.13, 0.7 + 0.05 * (i % 3), z - 0.1]]; }).flat()));
const basket = () => solid([[C(0.17, 0.13, 0.15, 14), 0xb98a55, 0, 0.075, 0], [new THREE.TorusGeometry(0.15, 0.011, 6, 16, PI), 0x9a7040, 0, 0.14, 0], ...Array.from({ length: 9 }, (_, i) => [B(0.09, 0.022, 0.022), 0x74a845, 0.08 * Math.sin(i * 2.4), 0.155 + 0.01 * (i % 2), 0.08 * Math.cos(i * 2.4), 0, i])]);

export const HOUSE = { x: 15.7, z: -13.2, face: PI };       // the window: on the side of their house (Homespoke's, 10, -13.8), looking at the road
// back(): puts the scene that this one interrupts as it was.
export function* seen(D, back) {
  const { S, V, off, sound, height } = D, p = HOUSE, y0 = height(p.x, p.z), canvas = S.renderer.domElement, at = (f, s, h = 0) => { const v = off(p, f, s); v.y = y0 + h; return v; }, all = [];
  const put = (o, f, s, turn = 0, h = 0) => { o.position.copy(at(f, s, h)); o.rotation.y = p.face + turn; S.add(o); all.push(o); return o; };
  D.host.month(JUNE); D.clock(10.6); D.sky('fair', { wind: 3 }); canvas.style.transform = 'scaleX(-1)'; D.host.freshSky?.();
  const LEFT = -0.4, IN = 0.7, OUT = 0.95;      // the stove's end of the window; how far each of them stands from the glass
  put(kitchen(), 0, 0); put(peas(), 3.0, -1.5); const step = (f, s) => { const v = at(f, s); return [v.x, v.z]; };
  const out = D.folk(BEA, ...step(5.6, 0.3), p.face + PI, { rest: 0 }), inn = D.folk(HOME, ...step(-IN, LEFT), p.face, { rest: 0, hands: [[-0.1, 1.06, 0.42], [0.2, 0.98, 0.3]] }), emil = D.folk(WALT, ...step(6.6, 0.9), p.face + PI, { rest: 0, hands: [[-0.3, 1.16, 0.26], [0.3, 1.16, 0.26]] }), folk = [out, inn, emil];
  const pan = at(-0.27, LEFT + 0.06, 1.0), eyeIn = (s = 0) => at(-IN, s, 1.47), eyeOut = at(OUT, 0, 1.47), u = [0, 1].map(i => { const o = S.add(T.umbrella(i ? 0x8c3b34 : 0x27303c)); all.push(o); return o; }), bas = put(basket(), 5, 0), h = V(0, 0, 0); let on = true, held = true, side = LEFT;
  // The glass gives back whoever is on your side of it, from the first look to the last: the same one, drawn again as far out as she is in, and mostly not there.
  // (Finn, 2026-12-29: "She should see her reflection in the other scenes too. Because it's the window".) Which side the eye is on: glass(0) none, 1 in the kitchen, 2 outside.
  const faint = (who, f, turn, hands, opacity) => {
    const F = D.folk(who, ...step(f, LEFT), p.face + turn, { rest: 0, hands }), parts = []; folk.push(F); F.g.traverse(m => { if (m.isMesh) parts.push(m); });
    for (const m of parts) { const thin = q => { const c = q.clone(); c.transparent = true; c.opacity = opacity; return c; }; m.material = Array.isArray(m.material) ? m.material.map(thin) : thin(m.material); m.castShadow = false; const near = m.clone(false); near.material = Object.assign((Array.isArray(m.material) ? m.material[0] : m.material).clone(), { colorWrite: false, opacity: 1 }); near.renderOrder = 5; m.renderOrder = 6; m.parent.add(near); }
    F.g.visible = false; return F;
  };
  const hers = faint(HOME, IN, PI, [[-0.2, 0.98, 0.3], [0.1, 1.06, 0.42]], 0.5), theirs = faint(BEA, -OUT, 0, null, 0.35), glass = k => { hers.g.visible = k === 1; theirs.g.visible = k === 2 && out.g.visible; };
  S.par((function* () { while (on) { for (const [F, f] of [[inn, -IN], [hers, IN]]) { const [x, z] = step(f, side); F.want.x = x; F.want.z = z; } { const [x, z] = step(-OUT, 0); theirs.want.x = x; theirs.want.z = z; } u.forEach((o, i) => { emil.hand(i, h); o.position.copy(h).y -= 0.06; o.rotation.set(0.05, emil.want.face, i ? -0.16 : 0.16); }); if (held) { out.hand(0, h); bas.position.copy(h).y -= 0.3; bas.rotation.y = out.want.face; } yield; } })());
  inn.see(pan); out.see(eyeIn(LEFT)); emil.see(eyeIn()); hers.see(at(0.27, LEFT, 1)); theirs.see(eyeOut);
  const cut = function* (from, to, fov, secs, near = 0.06) { yield* S.shot([from, to, fov], [from.clone().lerp(to, near), to, fov], secs); };
  const drift = (to, secs) => S.par((function* () { const a = side; for (let t = 0; t < secs;) { t += yield; side = a + (to - a) * ease(Math.min(1, t / secs)); } })());

  S.dark = 1; S.par(S.fade(0, 0.7)); S.title('June'); S.par(out.walk(...step(OUT, 0), 1.05)); S.par((function* () { yield* S.wait(0.5); yield* emil.walk(...step(3.4, 0.95), 0.9); })());
  yield* cut(at(6.4, -3.6, 1.7), at(1.2, 0.2, 1.1), 44, 4.6, 0.12); S.title('');
  glass(2); yield* cut(at(2.15, 0.66, 1.7), at(-0.6, -0.14, 1.35), 36, 2.2);                   // over her shoulder: somebody at the stove
  inn.see(eyeOut); hers.see(eyeIn(LEFT)); yield* cut(at(1.35, 0.3, 1.54), eyeIn(LEFT / 2), 36, 1.6);      // who looks up
  glass(1); drift(-0.24, 1.6); yield* cut(at(-0.95, 0.42, 1.53), at(OUT, -0.12, 1.45), 40, 1.7);      // two faces: one outside, one on the glass
  glass(2); yield* cut(at(1.3, 0.3, 1.52), eyeIn(-0.16), 30, 1.1);
  glass(1); drift(0, 1.5); yield* cut(at(-0.95, 0.36, 1.52), at(OUT, -0.04, 1.46), 34, 1.6);           // and the one slides over the other
  glass(2); yield* cut(at(1.25, 0.28, 1.51), eyeIn(), 26, 1.0);
  held = false; out.g.visible = false; bas.position.copy(at(1.1, 0.2)); glass(1); sound.tone?.({ type: 'sine', freq: 880, to: 440, len: 1.4, vol: 0.025 });
  yield* cut(at(-0.95, 0.36, 1.52), at(OUT, -0.04, 1.46), 34, 2.9, 0.03);                              // the same face on the same glass, and nobody behind it
  glass(0); side = LEFT; inn.see(pan); emil.see(at(1.1, 0.2, 0.2)); yield* cut(at(5.5, -0.55, 1.75), at(0.8, 0.4, 1.05), 44, 4.2, 0.08);
  yield* S.fade(1, 0.7); on = false; for (const F of folk) F.leave(); for (const o of all) { o.visible = false; S.drop(o); } canvas.style.transform = ''; yield* back();
}
