// The day Emil and Bea went in together, played in the middle of `ask` in chapter three (soup.js): December, a puddle with June in it, the peas, and Bea is already in her own kitchen. You are Emil. Finn, 2026-12-30, of the one with no words
// before this: "the scene where she merges into her past self needs some work ... it's got to be cool and good"; it "just doesn't make sense. It makes sense now that I know". So everything that has to be known is seen or said once, by the two of them:
// where they come from (snow, coats), where they are (June), whose kitchen that is, who is in it, that you reached for her and there was only water, and that the one who is left knows nothing of it.
// Their kitchen is built for this and stands against the side of their house while it lasts; so do the peas.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { WALT, BEA, wear } from '../water/kit.js';
import * as T from '../water/things.js';
import { ease } from '../second/stage.js';
import { handy } from '../owners/scene.js';
import { LIGHT } from '../sky.js';
import { BELOW, MIRROR } from '../looks.js';
import { PEAS as W } from './words.js';

// The one at the stove, dressed for June: the coat and the scarf came in with the other, so whose face is in the glass can be told at a glance.
const HOME = wear({ top: 'tee-cream', bottoms: 'jeans-rolled', shoes: 'boots' }, BEA.look);
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, PI = Math.PI, JUNE = 3.5, DEC = 9.95, WALL = 0x7fb0a8, LAP = 0x6a9a92, WHITE = 0xf4f1e8, WOOD = 0x9a7448;
// The kitchen, its window at 0, looking out along +z: 1.5 m wide, from 0.95 to 1.95 m up, with the stove right under it.
function kitchen() {
  const end = s => [[B(0.65, 1, 0.08), WALL, s * 1.075, 1.45, 0], [B(0.08, 2.55, 2), WALL, s * 1.4, 1.275, -1], [B(0.07, 1.14, 0.12), WHITE, s * 0.785, 1.45, 0.01], [B(0.1, 2.5, 0.12), WHITE, s * 1.37, 1.25, 0.01], ...[1.06, 1.24, 1.42, 1.6, 1.78].map(y => [B(0.56, 0.018, 0.1), LAP, s * 1.06, y, 0])], cut = solid(end(-1));      // cut: the end that is taken off to see in from the side
  const g = solid([
    [B(2.8, 0.95, 0.08), WALL, 0, 0.475, 0], [B(2.8, 0.6, 0.08), WALL, 0, 2.25, 0], ...end(1), ...[0.16, 0.34, 0.52, 0.7, 0.88, 2.06, 2.24, 2.42].map(y => [B(2.8, 0.018, 0.1), LAP, 0, y, 0]),
    [B(2.8, 2.55, 0.08), WALL, 0, 1.275, -2], [B(2.7, 0.04, 1.9), WOOD, 0, 0.05, -1], [B(3.1, 0.09, 2.5), 0x6d4a3e, 0, 2.62, -0.95, 0.09], [B(1.64, 0.07, 0.12), WHITE, 0, 1.985, 0.01], [B(1.74, 0.06, 0.2), WHITE, 0, 0.93, 0.05],
    [B(1.1, 0.86, 0.42), 0xe9e4d6, -0.3, 0.43, -0.29], [B(1.14, 0.03, 0.45), 0x2c2e31, -0.3, 0.875, -0.29],      // the stove
    [B(2.7, 0.9, 0.86), 0xe9e4d6, 0, 0.47, -1.52], [B(2.72, 0.04, 0.9), WOOD, 0, 0.94, -1.51],      // cupboards all along the back, over what stands against the house there
    [B(1.5, 0.03, 0.2), WOOD, 0.2, 1.62, -1.83], ...[0x3f6f8a, 0xb8863a, 0xb5622e, 0x5f8a3a].map((c, i) => [C(0.055, 0.05, 0.13, 12), c, -0.3 + i * 0.27, 1.7, -1.83]), [B(0.34, 0.44, 0.02), 0xa9c7d6, -0.85, 1.7, -1.92],
  ]);
  // The walls inside as lit as the lamp in there would have them, whatever the sun is doing.
  for (const [w, x, z, turn] of [[2.7, 0, -1.95, 0], [1.9, -1.35, -1, PI / 2], [1.9, 1.35, -1, -PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.5), new THREE.MeshBasicMaterial({ color: turn ? 0xd9bf8c : 0xe8d2a2 })); m.position.set(x, 1.25, z); m.rotation.y = turn; (x < -1 ? cut : g).add(m); } g.add(cut); g.userData.cut = cut;
  const pot = T.pot(); pot.position.set(-0.34, 0.89, -0.27); g.add(pot);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), new THREE.MeshBasicMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); glass.position.set(0, 1.45, 0); g.add(glass); return g;
}
// Nothing of it above a height: the coat and the scarf in the glass, without a second face over the one that is there.
function under(c, q, top) {
  if (top > 1e4) return c; const patch = q.onBeforeCompile;
  if (q.cut) { c.onBeforeCompile = patch; c.customProgramCacheKey = q.customProgramCacheKey; return c; } c.cut = true;      // a copy of one that is cut already: once is enough, twice doesn't compile
  c.onBeforeCompile = (sh, r) => { patch?.call(q, sh, r); sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying float vTop;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvTop = (modelMatrix * vec4(transformed, 1.)).y;'); sh.fragmentShader = sh.fragmentShader.replace('void main() {', `varying float vTop;\nvoid main() {\nif (vTop > ${top.toFixed(3)}) discard;`); };
  c.customProgramCacheKey = () => `under${top}${q.customProgramCacheKey?.() ?? ''}`; return c;
}
// Two rows of peas on sticks.
const peas = () => solid([-1, 1].flatMap(r => Array.from({ length: 7 }, (_, i) => { const x = r * 0.55 + 0.06 * Math.sin(i * 5), z = i * 0.42; return [[C(0.012, 0.012, 1.25, 5), WOOD, x, 0.62, z, 0.05 * r], [new THREE.IcosahedronGeometry(0.15, 1).scale(0.8, 1.7, 0.9), i % 2 ? 0x5f9438 : 0x74a845, x, 0.42, z], [new THREE.IcosahedronGeometry(0.1, 1).scale(0.8, 1.9, 0.9), 0x6aa03e, x, 0.8, z], [new THREE.IcosahedronGeometry(0.028, 0).scale(1, 1.2, 0.5), 0xf6f2ea, x + 0.13, 0.7 + 0.05 * (i % 3), z - 0.1]]; }).flat()));
const basket = () => solid([[C(0.17, 0.13, 0.15, 14), 0xb98a55, 0, 0.075, 0], [new THREE.TorusGeometry(0.15, 0.011, 6, 16, PI), 0x9a7040, 0, 0.14, 0]]);
const pods = () => solid([...Array.from({ length: 9 }, (_, i) => [B(0.09, 0.022, 0.022), 0x74a845, 0.08 * Math.sin(i * 2.4), 0.155 + 0.01 * (i % 2), 0.08 * Math.cos(i * 2.4), 0, i])]);

export const HOUSE = { x: 15.7, z: -13.2, face: PI };       // the window: on the side of their house (Homespoke's, 10, -13.8), looking at the road
// back(): puts the scene that this one interrupts as it was.
export function* seen(D, back) {
  const { S, V, off, sound, height, input, lerp, b } = D, K = handy(D), p = HOUSE, y0 = height(p.x, p.z), canvas = S.renderer.domElement, at = (f, s, h = 0) => { const v = off(p, f, s); v.y = y0 + h; return v; }, all = [], folk = [], U = D.host.pools.water.uniforms;
  const put = (o, f, s, turn = 0, h = 0) => { o.position.copy(at(f, s, h)); o.rotation.y = p.face + turn; S.add(o); all.push(o); return o; }, step = (f, s) => { const v = at(f, s); return [v.x, v.z]; }, who = (...a) => { const F = D.folk(...a); folk.push(F); return F; };
  const was = { other: LIGHT.wlOther.value, shows: BELOW.shows, beyond: U.beyond.value.clone(), gold: U.beyondGold.value, leaf: U.beyondLeaf.value.clone(), wet: D.state.weather.wet, mirror: input.mirror, x: b.x, z: b.z };
  let on = true; const h = V(0, 0, 0), bas = S.add(basket()), full = pods(); bas.add(full); full.visible = false; all.push(bas); let holds = null;      // holds: whose basket it is just now
  S.par((function* () { while (on) { if (holds) { holds.hand(0, h); bas.position.copy(h).y -= 0.3; bas.rotation.y = holds.want.face; } yield; } })());

  // ---- December, by the puddle in front of the house, and there is June in it. ----
  D.show('none'); D.host.month(DEC); D.clock(11.2); D.sky('fair', { wind: 2 }); D.state.weather.wet = 0.2; LIGHT.wlOther.value = 0; BELOW.shows = 5; U.beyond.value.set(0.62, 1.05, 1.5, 1); U.beyondGold.value = 1; U.beyondLeaf.value.set(0.3, 0.72, 0.14); D.host.freshSky?.();
  {
    const q = D.P.two, home = D.toward(q.x, q.z, D.P.walt.x, D.P.walt.z), o = { x: q.x, z: q.z, face: home }, g = (f, s, y = 0) => { const v = off(o, f, s); v.y = height(v.x, v.z) + y; return v; }, xz = (f, s) => { const v = g(f, s); return [v.x, v.z]; }, um = S.add(T.umbrella()); all.push(um);
    const e = who(WALT, ...xz(5.2, 0.34), home + PI, { rest: 0, hands: [[-0.3, 1.16, 0.26], null] }), w = who(BEA, ...xz(5.2, -0.34), home + PI, { rest: 0 }), mid = g(0, 0); let up = true; holds = w;
    for (const [f, s2] of [[2.5, -0.9], [2.5, 0.35], [2.5, 1.6]]) { const o2 = S.add(peas()); all.push(o2); o2.position.copy(g(f, s2)); o2.rotation.y = home; o2.scale.setScalar(1.35); o2.traverse(m => m.layers.set(MIRROR)); }      // only in the water
    S.par((function* () { while (up) { e.hand(0, h); um.position.copy(h).y -= 0.06; um.rotation.set(0.06, e.want.face, 0.12); yield; } })()); e.see(mid); w.see(mid);
    S.dark = 1; S.par(S.fade(0, 0.7)); S.title('Winter'); S.par(e.walk(...xz(1.75, 0.34), 0.95)); S.par(w.walk(...xz(1.75, -0.34), 0.95)); yield* S.shot([g(-3.5, 1.6, 1.9), g(1.2, 0, 0.75), 46], [g(-2.9, 1.3, 1.95), g(1.0, 0, 0.6), 44], 4.2); S.title('');
    S.par(S.shot([g(-2.9, 1.3, 1.95), g(1.0, 0, 0.6), 44], [g(-1.7, 0.7, 2.1), g(0.5, 0, 0.1), 42], 7.5)); const top = F => F.at().setY(F.at().y + 1.6); w.see(top(e)); e.see(top(w)); yield* S.line(W.up[0]); w.see(mid); e.see(mid); yield* S.line(W.up[1]); e.see(top(w)); yield* S.line(W.up[2]); w.see(top(e)); yield* S.line(W.up[3]); w.see(mid); yield* S.wait(0.3);
    S.par(e.walk(...xz(0.1, 0.3), 1.2)); S.par(w.walk(...xz(0.1, -0.3), 1.2)); yield* S.wait(1.1); sound.dip(0, 1, 0.9); sound.whoosh?.(); input.rumble(0.4, 0.7, 160); yield* S.fade(1, 0.35); up = false; for (const F of [e, w]) F.leave(); S.drop(um); um.visible = false;
  }

  // ---- June. You are Emil. ----
  LIGHT.wlOther.value = 0; D.state.weather.wet = 0; D.host.month(JUNE); D.clock(10.6); D.sky('fair', { wind: 3 }); canvas.style.transform = 'scaleX(-1)'; input.mirror = true; D.host.freshSky?.();
  const LEFT = -0.4, kit = kitchen(); put(kit, 0, 0); put(peas(), 2.6, -1.35);
  const out = who(BEA, ...step(3.7, -0.75), p.face + PI, { rest: 0 }), inn = who(HOME, ...step(-0.72, LEFT), p.face, { rest: 0, hands: [[-0.1, 1.06, 0.42], [0.2, 0.98, 0.3]] }); holds = out;
  const pan = at(-0.27, LEFT + 0.06, 1.0), eyeIn = (s = 0) => at(-0.72, s, 1.47), eyeOut = (f = 0.62) => at(f, 0, 1.47);
  // Thin as a reflection: every part of somebody see-through together, and none of what is inside them. to(k): how much of them there is.
  const thin = (F, top = 1e5) => {
    const parts = [], mats = []; F.g.traverse(m => { if (m.isMesh) parts.push(m); });
    for (const m of parts) { const clear = q => { const c = q.clone(); c.transparent = true; mats.push(c); return under(c, q, top); }; m.material = Array.isArray(m.material) ? m.material.map(clear) : clear(m.material); m.castShadow = false; const near = m.clone(false); { const q = Array.isArray(m.material) ? m.material[0] : m.material; near.material = under(Object.assign(q.clone(), { colorWrite: false, opacity: 1 }), q, top); } near.position.set(0, 0, 0); near.quaternion.identity(); near.scale.setScalar(1); near.renderOrder = 5; m.renderOrder = 6; m.add(near); }
    return k => { F.g.visible = k > 0.01; for (const c of mats) c.opacity = k; };
  };
  // What the glass gives back: her in her coat, from outside (Finn, 2026-12-29: "She should see her reflection in the other scenes too. Because it's the window"), and the one inside, from inside.
  const theirs = who(BEA, ...step(-0.62, 0), p.face, { rest: 0 }), hers = who(HOME, ...step(0.72, 0), p.face + PI, { rest: 0 }), coat = thin(theirs, y0 + 1.385), cream = thin(hers); coat(0); cream(0);
  inn.see(pan); inn.g.visible = false; const e0 = at(5.0, 0.15), E = D.eyes({ x: e0.x, z: e0.z, face: D.toward(e0.x, e0.z, ...step(3.3, -1.35)), h: 1.66, pitch: -0.24, turn: [1.1, 0.6], fov: 56 }), arm = K.hand({ sleeve: 0x7a5230, skin: 0xe8bc98 }); K.eyes(E, 0.7); out.want.face = p.face + 0.4; out.see(E.at);
  S.wide(false); S.title('Summer'); yield* S.fade(0, 0.8); yield* S.wait(0.9);
  const pod = put(solid([[B(0.03, 0.12, 0.03), 0x74a845, 0, 0.06, 0], [B(0.022, 0.1, 0.022), 0x5f9438, 0.014, 0.05, 0.02, 0, 0, 0.3]]), 4.25, -0.75, 0, 0.92); out.see(pod.position); yield* K.choose(E, arm, [{ words: W.pick, at: pod.position.clone().add(V(0, 0.08, 0)) }], { near: 0.92, follow: 0.7 }); S.title(''); yield* K.get(arm, E, pod, { up: 0.07, r: 0.012, secs: 0.5, reach: 0.4 }); sound.tone({ noise: true, freq: 1700, len: 0.05, vol: 0.05 });
  full.visible = true;
  // A lid goes on a pot, in there.
  yield* S.wait(0.35); inn.g.visible = true; for (const q of [0, 0.16]) sound.tone({ type: 'triangle', freq: 1240, to: 1100, len: 0.18, vol: 0.05, at: q }); out.see(eyeIn(LEFT)); out.want.face = p.face + PI; yield* K.turn(E, at(0, -0.1, 1.5), 0.8, 44); yield* S.line(W.who); yield* out.walk(...step(1.15, -0.05), 1.15);
  E.shut = true; yield; D.near(false); S.wide(true);
  const cut = function* (from, to, fov, secs, near = 0.06) { yield* S.shot([from, to, fov], [from.clone().lerp(to, near), to, fov], secs); }; let gone = false;
  S.par(cut(at(2.5, 0.8, 1.72), at(-0.6, -0.2, 1.36), 34, 3.2)); yield* S.wait(1.5); inn.want.hands = null; inn.see(eyeOut(1.15)); yield* S.wait(1.7);      // over her shoulder: somebody at the stove, who looks up
  yield* cut(at(0.5, -0.12, 1.5), eyeIn(LEFT), 24, 1.5);                                    // her face, in there
  yield* cut(at(-0.42, -0.3, 1.5), at(1.15, -0.05, 1.45), 27, 1.3);                          // and the same face, out here
  S.par(cut(at(-0.42, -0.3, 1.5), at(1.15, -0.05, 1.45), 25, 2.4)); yield* S.line(W.me);
  // From the side, the wall cut away: the two of them come up to the glass, and whatever the one does the other does.
  kit.userData.cut.visible = false; S.par(out.walk(...step(0.6, 0), 0.5)); S.par((function* () { yield* inn.walk(...step(-0.6, 0), 0.5); })()); S.par((function* () { while (on && !gone) { yield; if (Math.hypot(inn.want.x - step(-0.6, 0)[0], inn.want.z - step(-0.6, 0)[1]) < 0.08) inn.want.face = p.face; } })());
  holds = out; out.see(eyeIn()); inn.see(eyeOut()); const side = [at(0, -3.1, 1.5), at(0, 0, 1.32), 34];
  S.par(cut(...side, 5.4, 0.12)); yield* S.wait(1.7); const lift = (F, i, k) => { const a = [[-0.2, 0.95, 0.12], [0.2, 0.95, 0.12]][i], c = [i ? 0.14 : -0.14, 1.34, 0.5]; F.want.hands = i ? [F === out ? [-0.24, 0.92, 0.12] : null, a.map((v, n) => lerp(v, c[n], k))] : [a.map((v, n) => lerp(v, c[n], k)), null]; };
  for (let t = 0; t < 1.8;) { t += yield; const k = ease(clamp(t / 1.6)); lift(out, 1, k); lift(inn, 0, k); } yield* S.wait(1.7);
  // You, behind her. You reach; and she is water, and it runs into the glass.
  kit.userData.cut.visible = true; { const a = at(0.06, 0).sub(at(0, 0)); theirs.want.x = inn.want.x + a.x; theirs.want.z = inn.want.z + a.z; theirs.want.hands = inn.want.hands; const { weight, weightTo, weightT, t, seed, rest, restT } = inn.g.userData.life; Object.assign(theirs.g.userData.life, { weight, weightTo, weightT, t, seed, rest, restT }); } coat(0.22); S.wide(false); const e = at(2.2, 0.62); Object.assign(E, { shut: false, still: true, fov: 50 }); E.at.set(e.x, y0 + 1.66, e.z); K.eyes(E, 0.5); { const to = at(0.2, -0.05, 1.32); E.yaw = Math.atan2(to.x - E.at.x, to.z - E.at.z); E.pitch = Math.atan2(to.y - E.at.y, Math.hypot(to.x - E.at.x, to.z - E.at.z)); }
  const back1 = at(0.85, 0.16, 1.36); yield* S.press(W.reach); S.par((function* () { for (let t = 0; t < 1.1;) { t += yield; const k = ease(clamp(t / 1.0)); arm.grip(E.p(0.34, -0.7, 0.3).lerp(back1, 0.8 * k), E.p(0.42, -0.55, 0.05), V(0, 1, 0), 0.05, 0.35); } let q = 0; while (!gone) { q += yield; arm.grip(E.p(0.34, -0.7, 0.3).lerp(back1, 0.8 + 0.16 * ease(clamp(q / 0.5))), E.p(0.42, -0.55, 0.05), V(0, 1, 0), 0.05, 0.35 + 0.4 * ease(clamp(q / 0.7))); } })());
  yield* S.wait(0.75); yield* poured({ D, out, wears: k => coat(k), to: at(0.03, 0.02, 1.36), face: p.face, all, drop: () => { holds = null; const f = bas.position.y, g0 = at(0.75, -0.42, 0.02); S.par((function* () { const a = bas.position.clone(); for (let t = 0; t < 0.45;) { t += yield; const k = clamp(t / 0.45); bas.position.lerpVectors(a, g0, k); bas.position.y = lerp(f, g0.y, k * k); } sound.footstep?.('dirt'); })()); } });
  out.g.visible = false; coat(0); yield* S.wait(1.1); gone = true; yield* K.away(arm, E, E.p(0.1, -0.2, 0.6)); E.shut = true; yield; D.near(false); S.wide(true);
  // From inside, over the one who is left: her own reflection on the glass, and past it a man on his own.
  const emil = who(WALT, ...step(1.95, 0.5), p.face + PI, { rest: 0 }); emil.see(eyeIn()); emil.want.hands = [[-0.3, 1.16, 0.26], [0.22, 1.3, 0.5]]; { const um = S.add(T.umbrella()), v = V(0, 0, 0); all.push(um); S.par((function* () { while (on) { emil.hand(0, v); um.position.copy(v).y -= 0.06; um.rotation.set(0.05, emil.want.face, 0.16); yield; } })()); } cream(0.26); { const [x, z] = step(0.6, 0); hers.want.x = x; hers.want.z = z; } hers.want.hands = [null, [0.14, 1.34, 0.5]]; hers.see(eyeIn());
  yield* cut(at(-1.25, 0.62, 1.62), at(0.9, 0.05, 1.38), 44, 2.6, 0.05); inn.want.hands = null; hers.want.hands = null; cream(0.13); inn.see(emil.at().setY(y0 + 1.62)); yield* S.wait(0.3);
  S.par(cut(at(0.95, 0.42, 1.55), eyeIn(-0.02), 28, 3.6)); cream(0); yield* S.line(W.coat); yield* S.wait(0.7);
  // And that is all. She has a pot on.
  inn.see(pan); inn.want.hands = [[-0.1, 1.06, 0.42], [0.2, 0.98, 0.3]]; emil.want.hands = [[-0.3, 1.16, 0.26], null]; emil.see(bas.position); yield* cut(at(5.4, -0.75, 1.8), at(0.9, 0.25, 1.1), 42, 4.2, 0.08);
  yield* S.fade(1, 0.7); on = false; for (const F of folk) if (!F.gone) F.leave(); for (const o of all) { o.visible = false; S.drop(o); } canvas.style.transform = ''; input.mirror = was.mirror;
  LIGHT.wlOther.value = was.other; BELOW.shows = was.shows; U.beyond.value.copy(was.beyond); U.beyondGold.value = was.gold; U.beyondLeaf.value.copy(was.leaf); D.state.weather.wet = was.wet; b.x = was.x; b.z = was.z; D.show('stand'); yield* back();
}
// She goes to water where she stands, from the hand on the glass back to her heels, and all of it runs into the glass, where the one inside has her coat on for a moment and then hasn't; rings go out over it.
// wears(k): how much of that coat there is.
function* poured({ D, out, wears, to, face, all, drop }) {
  const { S, V, sound, input } = D, pts = [], v = V(0, 0, 0), N = 2600, SPEED = 0.62, START = 0.25, dice = i => { const q = Math.sin(i * 127.1) * 43758.5453; return q - Math.floor(q); }, R = { value: 0 }; out.g.updateMatrixWorld(true);
  // What has gone is no longer drawn, and where it is going it is wet.
  out.g.traverse(m => {
    const P = m.isMesh && m.geometry.getAttribute('position'); if (!P) return; const bones = m.skeleton?.boneMatrices, I = m.geometry.getAttribute('skinIndex'), W4 = m.geometry.getAttribute('skinWeight'), M4 = new THREE.Matrix4(), a = V(0, 0, 0);      // (peopleMesh.js writes the bones' matrices itself)
    for (let i = 0; i < P.count; i += 2) { v.fromBufferAttribute(P, i); if (bones) { a.set(0, 0, 0); for (let j = 0; j < 4; j++) { const w = W4.getComponent(i, j); if (w) a.addScaledVector(V(v.x, v.y, v.z).applyMatrix4(M4.fromArray(bones, I.getComponent(i, j) * 16)), w); } v.copy(a); } pts.push(v.clone().applyMatrix4(m.matrixWorld)); }
    const melt = q => { const c = q.clone(), patch = q.onBeforeCompile; c.onBeforeCompile = (sh, r) => { patch?.call(q, sh, r); sh.uniforms.meltR = R; sh.uniforms.meltTo = { value: to };
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vMelt;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvMelt = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying vec3 vMelt; uniform float meltR; uniform vec3 meltTo;\nvoid main() {\nfloat mD = distance(vMelt, meltTo) + .03 * sin(vMelt.x * 41. + vMelt.y * 23.) * sin(vMelt.y * 37. + vMelt.z * 29.) - meltR; if (mD < 0.) discard;').replace(/}\s*$/, 'gl_FragColor.rgb = mix(vec3(.72, .92, 1.), gl_FragColor.rgb, smoothstep(0., .1, mD));\n}'); }; c.customProgramCacheKey = () => `melt${q.customProgramCacheKey?.() ?? ''}`; return c; };
    m.material = Array.isArray(m.material) ? m.material.map(melt) : melt(m.material);
  });
  const seeds = Array.from({ length: N }, (_, i) => { const a = pts[Math.floor(dice(i) * pts.length)] ?? to; return { a, late: START + a.distanceTo(to) / SPEED - 0.06 + 0.1 * dice(i + 500), secs: 0.5 + 0.35 * dice(i + 900), r: 0.003 + 0.011 * dice(i + 1300) ** 2, sag: 0.05 + 0.3 * dice(i + 1700), off: V((dice(i + 2100) - 0.5) * 0.35, (dice(i + 2500) - 0.5) * 0.45, 0) }; });
  const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ emissive: 0x27404a, transparent: true, opacity: 0.92 }), N), M = new THREE.Matrix4(), one = V(0, 0, 0), sc = V(1, 1, 1), qn = new THREE.Quaternion(); drops.frustumCulled = false; drops.renderOrder = 7; S.add(drops); all.push(drops);
  { const c = new THREE.Color(); seeds.forEach((_, i) => { const q = dice(i + 3100); drops.setColorAt(i, c.set(q < 0.3 ? 0x3f74d8 : q < 0.38 ? 0xe0a03a : 0xc6ebf7)); }); }
  const rings = [0, 1, 2, 3, 4].map(() => { const r = S.add(new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }))); r.position.copy(to); r.rotation.y = face; r.renderOrder = 8; all.push(r); return r; });
  sound.dip(0, 1, 0.8); sound.tone?.({ type: 'sine', freq: 880, to: 330, len: 2.8, vol: 0.035 }); sound.tone?.({ noise: true, freq: 900, len: 2.4, vol: 0.03 }); input.rumble(0.3, 0.6, 500); let dropped = false;
  for (let t = 0; t < 4.2;) {
    t += yield; R.value = Math.max(0, t - START) * SPEED; if (R.value > 2.2) out.g.visible = false; if (!dropped && R.value > 0.62) { dropped = true; drop(); }
    wears(t < 2.9 ? 0.22 + 0.6 * ease(clamp((t - 0.4) / 1.8)) : 0.82 * (1 - ease(clamp((t - 2.9) / 1.2))));
    seeds.forEach((q, i) => { const k = clamp((t - q.late) / q.secs), n = k * k, grow = clamp((t - q.late + 0.12) / 0.12); one.lerpVectors(q.a, to, n).addScaledVector(q.off, 4 * n * (1 - n)); one.y -= q.sag * 4 * n * (1 - n) * 0.5; sc.setScalar(k >= 1 || grow <= 0 ? 0.0001 : q.r * grow * (1 - 0.4 * n)); M.compose(one, qn, sc); drops.setMatrixAt(i, M); }); drops.instanceMatrix.needsUpdate = true;
    rings.forEach((r, i) => { const k = clamp((t - 0.3 - i * 0.55) / 1.3); r.scale.setScalar(0.03 + 0.46 * k); r.material.opacity = k > 0 && k < 1 ? 0.8 * (1 - k) : 0; });
  }
  drops.visible = false; for (const r of rings) r.visible = false;
}
