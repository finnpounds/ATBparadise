// Story mode on New Year's Eve (docs/story-mode.md): back on Little Ringham with the welder. Midnight is at five, because of Pim's bedtime, and the whole town is out on the half of the drawbridge there is.
// You close the crack, which does for fireworks; you wind the bridge up while they count; the boat that has been shut in since August goes home; and it comes down, for you to be first across. All the words are
// in words.js. The bridge and the boat are the game's own (drawbridges.js), held where a scene wants them until the count is over, and left to themselves after it.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { solid, B, C } from '../second/solid.js';
import { lantern } from '../momentThings.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { DRAWS, ask, stageDraw, stepDraws } from '../drawbridges.js';
import { cracked, sparks, weld } from './weld.js';
import { people, yours as island, COAT, HAND, note, board, platform, bag } from './kit.js';
import { paper } from '../owners/things.js';
import { summer, standing } from './harbor.js';
import { wear } from '../water/kit.js';
import { EVE, RANG, SHEET } from './words.js';
import { jot } from './sheet.js';
import { REPAIRS } from '../world.js';

const PI = Math.PI, STEEL = 0xb9c0c6, IRON = 0x3a3f44, RED = 0xb4372f, EVENING = 9.6, HARBOR = -27;       // as it looks here late in December, before the island’s early spring (and New Year’s morning: the trees don’t turn in a night); and where the boat lies waiting, in meters short of the bridge
const PIMS = normalise({ ...buildFor('antelope'), cargo: 'none', bars: 'nitto-b352-albatross' });
const CRACK = [[-0.2, 0.012], [-0.13, -0.022], [-0.06, 0.016], [0.02, -0.018], [0.1, 0.02], [0.2, -0.006]];
const PIM = wear({ head: 'pom-beanie', top: 'wool-sweater', bottoms: 'jeans-rolled', shoes: 'boots' }, { skin: 3, hair: 'shaggy', hairColor: 'black', height: 126 });       // it is December
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;

export function steps(D) {
  const { S, P, V, clamp, ease, sound, input, b, height } = D, K = handy(D), { talk, murmur, folk, fishing, face, read } = people(D, K, { Pim: PIM }), SKIN = { sleeve: 0x2f56a8 }, M = D.host.mended;
  const W = DRAWS.find(q => q.id === 'bascule'), { a: from, ya } = W.br, UP = W.u0;       // UP: where the half you can stand on ends
  ask(() => true);           // it isn't stuck any more, only held (below)
  // On the bridge: u meters along it from the town, v out to sea of its middle (under 0 is the harbor), and up off the deck.
  const on = (u, v, up = 0) => V(from[0] - u, ya + (W.br.yb - ya) * u / W.br.len + up, from[1] + v), WEST = -PI / 2, EAST = PI / 2, SEA = 0, IN = PI;
  const span = { rise: 0.5, s: HARBOR, free: false }, warm = new THREE.PointLight(0xffc27a, 0, 16, 1.1), warmAt = (p, i) => { warm.position.copy(p); warm.intensity = i; };
  const held = (hour, { rise = 0.5, s = HARBOR, free = false } = {}) => {
    D.dress(D.state.build, { who: COAT, mark: null }); D.host.month(EVENING); D.clock(hour); D.sky('broken', { wind: 2 }); D.sunset('rose'); Object.assign(M.show, { lamps: 8, door: 1, signal: true, lift: null, breaker: 3 }); Object.assign(span, { rise, s, free });
    S.add(new THREE.HemisphereLight(0xcfc4ff, 0x8a7a72, 0.9)); S.add(warm); warm.intensity = 0; if (free) down();
    S.par((function* () { for (;;) { const dt = yield; if (span.free) { stepDraws(dt); if (span.up) Object.assign(W, { phase: 'open', t: 0, rise: 1, gate: 1 }); } else stageDraw('bascule', span.rise, span.s); M.frame(); } })());
  };
  const down = () => { Object.assign(W, { phase: 'rest', rise: 0, gate: 0, t: 999, quiet: 0 }); stepDraws(0); };
  // A lantern in somebody's hand; and all along the rails, as far as the deck goes.
  const bearer = (F, side = 1) => { const L = lantern(), v = V(0, 0, 0); L.lit(1); S.add(L.root); F.want.hands = side ? [null, [-0.22, 0.98, 0.24]] : [[0.22, 0.98, 0.24], null]; S.par((function* () { while (L.root.parent) { F.hand(side, v); L.root.position.copy(v).y -= 0.36; L.root.visible = F.g.visible; yield; } })()); return F; };
  const rails = () => { for (let u = 3; u < UP - 4; u += 5) for (const s of [-1, 1]) { const L = lantern(s * (u % 2 ? 1 : -1) > 0 ? 0xf6d9a0 : 0xf2b28a); L.lit(1); S.add(L.root); L.root.position.copy(on(u + (s > 0 ? 2.5 : 0), s * 1.72, 1.16)); } };
  // Everybody, in twos and threes along both rails. at: { name: [u, v, face] } for whoever stands somewhere else.
  const PLACES = { Ines: [15.5, 1.15, IN], Mo: [17.5, -1.2, SEA], Dee: [18.4, -1.2, SEA], Hal: [22.4, -0.85, EAST], Dot: [24.2, 0.95, EAST], Nell: [23.5, -1.1, EAST], Walt: [28.6, -1.1, IN], Pim: [26.2, 1.1, EAST] };
  const town = (at = {}, not = []) => { const cast = {}; for (const [name, was] of Object.entries(PLACES)) { if (not.includes(name)) continue; const [u, v, f] = at[name] ?? was, p = on(u, v); cast[name] = folk(name, p.x, p.z, f); } for (const n of ['Ines', 'Dee', 'Dot']) if (cast[n]) bearer(cast[n], n === 'Dee' ? 0 : 1); return cast; };
  const chorus = (cast, words) => { for (const n in cast) murmur(n, words.slice(0, 8)); }, all = (cast, what) => Object.values(cast).forEach((F, i) => S.par((function* () { yield* S.wait(0.18 * i); F.do(what); })()));
  const glide = function* (E, to, secs) { const a = E.at.clone(); for (let s = 0; s < secs;) { s += yield; E.at.lerpVectors(a, to, ease(clamp(s / secs, 0, 1))); } };
  const cut = function* () { yield* S.fade(1, 0.35); D.near(false); S.wide(true); };
  // The boat's own lanterns, from bow to masthead to stern, and whoever is aboard. A place aboard: x to port, z toward the bow, up over the water.
  const boat = () => W.fleet[0], aboard = (x, up, z) => { const [bx, bz] = W.at(boat().s), h = boat().heading, s = Math.sin(h), c = Math.cos(h); return V(bx + c * x + s * z, (W.piece?.y ?? ya - 2) + up, bz - s * x + c * z); };
  const strung = () => { const line = [[2.2, 4.4], [4.4, 3.1], [6.8, 1.9], [8.9, 0.9], [6.4, -1.0], [4.5, -2.7], [3.4, -4.4]].map(([up, z], i) => { const L = lantern(i % 2 ? 0xf2b28a : 0xf6d9a0); L.lit(1); S.add(L.root); return [L.root, up, z]; }); S.par((function* () { for (;;) { for (const [o, up, z] of line) o.position.copy(aboard(0.12, up - 0.2, z)); yield; } })()); };
  const sails = (F, x, z, turn) => { F.want.glide = true; S.par((function* () { for (;;) { const p = aboard(x, 1.1, z); Object.assign(F.want, { x: p.x, z: p.z, face: boat().heading + turn }); F.y = p.y; yield; } })()); return F; };

  // ---- Off the platform, and through the town after Pim. ----
  function* race() {
    held(17.05); const way = D.spread(P.eve.route), kid = D.cyclist(PIM, PIMS), lamp = lantern(); kid.g.scale.setScalar(0.78); kid.go(way.slice(9), { v: 0.01 }); lamp.lit(1); S.add(lamp.root);
    // People on their way there, with lanterns.
    [['Ines', 12, 1.6], ['Mo', 14, -1.7], ['Dee', 15, -1.2]].forEach(([n, k, side]) => { const at = i => { const i0 = Math.min(way.length - 2, Math.round(i / 23 * way.length)), [x, z] = way[i0], [u, v] = way[i0 + 1], d = Math.hypot(u - x, v - z) || 1; return [x + (v - z) / d * side, z - (u - x) / d * side]; }, F = bearer(folk(n, ...at(k), 0)); S.par((function* () { for (let i = k + 0.25; i < 22; i += 0.25) yield* F.walk(...at(i), 1.25); })()); });
    S.dark = 1; S.par(S.fade(0, 1)); let said = 0, t = 0;
    S.par((function* () { yield* S.wait(1.1); for (const l of EVE.race) { murmur('Pim', l.startsWith('Pim') ? l : ''); S.say(l, 2.6); yield* S.wait(2.8); } })());
    yield* D.rideTo({ way, name: EVE.name, within: 5, during: dt => {
      t += dt; const d = Math.hypot(kid.x - b.x, kid.z - b.z); kid.top = t < 1.2 ? 0.01 : clamp(13 - d * 0.42, 2.6, 11);
      lamp.root.position.set(kid.x - Math.sin(kid.heading) * 0.62, height(kid.x, kid.z) + 0.55, kid.z - Math.cos(kid.heading) * 0.62); if (t > 13 && d > 14 && !said) { said = 1; murmur('Pim', EVE.follow[0]); S.say(EVE.follow[0], 1.8); }
    } });
    D.hush(); yield* S.fade(1, 0.5);
  }

  // ---- Everybody there is, on half a bridge. ----
  function* deck() {
    held(17.3); D.show('none'); rails(); const cast = town(), { Hal, Nell, Walt, Dot, Pim } = cast; Walt.see(on(29, -8)); fishing(Walt); warmAt(on(24, 0, 2.6), 9); K.lean(on(2.5, 1.2), EAST + 0.1, 0.05);
    S.wide(true); S.dark = 1; S.par(S.fade(0, 1.1)); yield* S.shot([on(30, -29, 1.4), on(27, 0, 3.4), 50], [on(27, -23, 1.7), on(25, 0, 3), 48], 6.5); yield* S.fade(1, 0.35); S.wide(false);
    const p = on(19.6, 0), E = D.eyes({ x: p.x, z: p.z, face: WEST, h: 1.6, pitch: -0.02, turn: [1.2, 0.5], fov: 52 }); K.eyes(E, 0.6); Hal.see(E.at); Nell.see(E.at); yield* S.fade(0, 0.4); yield* S.wait(0.3); yield* talk(E, cast, EVE.hal); Nell.do('wave'); yield* talk(E, cast, EVE.nell);
    // Along to the end of it, where Walt is.
    { const to = on(26.4, 0.1, 1.6); S.par(K.turn(E, face(Walt), 1.6)); Hal.see(to); yield* glide(E, to, 2.2); } { const w = on(28.1, 0.95); S.par(Nell.walk(w.x, w.z, 2.2)); Nell.see(null); } yield* talk(E, cast, EVE.spot.slice(0, 1)); Walt.see(face(Nell)); yield* talk(E, cast, EVE.spot.slice(1)); Dot.see(E.at); Pim.see(E.at); yield* talk(E, cast, EVE.dot); yield* S.fade(1, 0.6);
  }

  // ---- The crack, and the best fireworks they've had. ----
  function* closing() {
    held(17.5); D.show('none'); rails(); const cast = town({ Walt: [27.2, -1.1, WEST], Nell: [27.6, 1.1, WEST], Hal: [26.2, -1.0, WEST], Dot: [28.6, 0.8, WEST], Pim: [32.3, 1.0, WEST - 0.5], Dee: [24.8, -1.2, WEST], Mo: [24.4, 1.1, WEST], Ines: [23.4, -1.0, WEST] }), { Pim } = cast; bearer(Pim); warmAt(on(30.6, 0.9, 2.4), 2.2);
    // The strap it hinges on, bolted across the gap, and cracked from side to side.
    const strap = solid([[B(0.46, 0.03, 0.34), IRON, 0, 0.015, 0], ...[-1, 1].flatMap(x => [-1, 1].map(z => [C(0.028, 0.032, 0.022, 6), STEEL, x * 0.17, 0.04, z * 0.125]))]); cracked(strap, CRACK, 0.0315); S.add(strap); strap.position.copy(on(UP - 0.42, 0, 0.0)); strap.rotation.y = -PI / 2; strap.updateMatrixWorld(true);
    const { spray, step } = sparks(D, 60), seam = CRACK.map(([x, z]) => strap.localToWorld(V(x, 0.034, z))); let arc = null; S.par((function* () { for (;;) { const dt = yield; step(dt, arc); D.host.fire(arc ? [arc.x, arc.y + 0.15, arc.z, 1.1 + 0.6 * Math.random(), true] : null); } })()); S.later(() => D.host.fire(null));
    const p = on(UP - 1.35, 0), E = D.eyes({ x: p.x, z: p.z, face: WEST, h: 1.15, pitch: -0.3, turn: [1.6, 0.8], fov: 54 }), arm = K.hand(SKIN); K.eyes(E, 0.6); Pim.see(strap.position); for (const n in cast) if (n !== 'Pim') cast[n].see(strap.position); S.dark = 1; yield* S.fade(0, 0.6); yield* S.wait(0.5); yield* talk(E, cast, EVE.pim); Pim.see(strap.position);
    yield* K.choose(E, arm, [{ at: strap.position.clone(), words: 'Weld the crack' }], { near: 0.9, follow: 0.7 }); yield* K.turn(E, seam[2], 0.6, 32); E.still = true; let n = 0;
    yield* weld(D, E, arm, strap, CRACK, seam, q => { arc = q; }, (m, at, hard) => { spray(m, at, hard); if (D.rand() < 0.5) spray(3, at, 1.6, 0.8); }, k => { if (n < EVE.ooh.length && k > 0.2 + n * 0.3) { S.say(EVE.ooh[n], 1.7); chorus(cast, EVE.ooh[n++]); } }, i => { murmur(['Pim', 'Walt'][i], EVE.miss[i]); S.say(EVE.miss[i], 1.8); }); arc = null; yield* S.wait(0.8);
    // Once more, as it looks from the water: off the end of the deck and all the way down.
    Pim.see(E.at); yield* S.press('Once more, for Pim'); yield* cut(); E.shut = true; const you = folk('You', on(UP - 1.2, -0.2).x, on(UP - 1.2, -0.2).z, WEST, { squat: 0.6 }); you.see(strap.position); const lip = on(UP - 0.1, 0.3, 0.05), big = sparks(D, 150, 0.17); let run = true; S.par((function* () { for (;;) big.step(yield, null); })());
    S.par((function* () { while (run) { arc = lip; for (const v of [-1.2, -0.4, 0.4, 1.2]) big.spray(1, on(UP + 0.4, v + 0.7 * D.rand() - 0.35, 0.1), 1.2, 0.42); sound.tone({ noise: true, freq: 3000 + 1500 * D.rand(), len: 0.09, vol: 0.03 }); yield* S.wait(0.05); } arc = null; })()); S.par(S.fade(0, 0.4)); S.par((function* () { yield* S.wait(1); S.say(EVE.ooh[2], 2); chorus(cast, EVE.ooh[2]); all(cast, 'cheer'); })()); yield* S.shot([on(UP + 9.5, -5.5, -0.7), on(UP - 1, 0, 0.5), 46], [on(UP + 8.5, -4.8, -0.6), on(UP - 1, 0, 0.6), 44], 4.4); run = false; yield* S.fade(1, 0.35); you.leave();
    S.wide(false); const p2 = on(25.9, 0), E2 = D.eyes({ x: p2.x, z: p2.z, face: WEST, h: 1.6, pitch: -0.03, turn: [1.3, 0.5], fov: 52 }); K.eyes(E2, 0.6); { const h = on(27.8, -0.9); Object.assign(cast.Hal.want, { x: h.x, z: h.z }); cast.Hal.g.userData.life.placed = false; const w = on(29.4, -1.1); Object.assign(cast.Walt.want, { x: w.x, z: w.z }); cast.Walt.g.userData.life.placed = false; } cast.Dot.see(E2.at); cast.Hal.see(E2.at); yield* S.fade(0, 0.4); yield* talk(E2, cast, EVE.sparks); yield* S.fade(1, 0.5);
  }

  // ---- Wound up by hand, to their counting. ----
  function* midnight() {
    held(17.65); D.show('none'); rails(); strung(); const cast = town({ Hal: [25.6, 1.0, IN], Dot: [30.2, 0.9, IN], Pim: [26.6, 0.9, IN], Mo: [22.0, 1.1, IN], Dee: [23.0, 1.2, IN], Ines: [20.6, 1.1, IN] }, ['Walt', 'Nell']), walt = sails(folk('Walt', 0, 0, 0), -0.55, -3.3, PI), nell = sails(folk('Nell', 0, 0, 0), 0.5, -2.4, 0); fishing(walt); walt.want.hands = [[-0.06, 1.0, 0.36], [0.08, 1.06, 0.42]]; warmAt(on(27.5, 0.2, 2.6), 8);
    const crank = W.gates[0] - 1.6, hub = on(crank, -1.46, 1.15), wheel = solid([[new THREE.TorusGeometry(0.4, 0.034, 8, 30), RED], [C(0.07, 0.07, 0.1, 14).rotateX(PI / 2), IRON], ...[0, 1, 2].map(i => [B(0.78, 0.045, 0.03), RED, 0, 0, 0, 0, 0, i * PI / 3]), [C(0.026, 0.022, 0.16, 10).rotateX(PI / 2), 0x5b3a28, 0, 0.4, 0.09]]); S.add(wheel); wheel.position.copy(hub); S.add(solid([[C(0.37, 0.37, 0.02, 28).rotateX(PI / 2), 0x4b5056]])).position.copy(hub).z -= 0.045;      // (a plate over the one that is always there, which doesn't turn)
    const p = on(crank - 0.12, -0.72), E = D.eyes({ x: p.x, z: p.z, face: IN + 0.12, h: 1.62, pitch: -0.2, turn: [1.5, 0.6], fov: 62 }), arm = K.hand(SKIN), grip = () => { wheel.updateMatrixWorld(true); arm.grip(wheel.localToWorld(V(0, 0.4, 0.1)), E.p(0.42, -0.5, 0.02), V(0, 0, -1), 0.024, 0.7); }; K.eyes(E, 0.6); for (const n in cast) cast[n].see(E.at); S.dark = 1; yield* S.fade(0, 0.6); yield* S.wait(0.3); yield* talk(E, cast, EVE.ready); yield* K.turn(E, V(hub.x - 0.6, hub.y + 0.1, hub.z), 0.7);
    // It turns for as long as you hold, and they count as fast as you wind. The last three are seen from the water.
    S.hint(S.btn('go', 'Hold to wind it up')); let k = 0, n = 0, beat = 0, let0 = 0, told = false; const tell = () => { S.title(EVE.count[n]); chorus(cast, EVE.count[n]); sound.tone({ type: 'sine', freq: 523, len: 0.5, vol: 0.06 }); n++; };
    while (k < 0.7) { const dt = yield; if (input.held) { let0 = 0; k += dt / 11; wheel.rotation.z -= dt * 3.1; if ((beat -= dt) < 0) { beat = 0.33; sound.tock(0.45); input.rumble(0.2, 0.3, 50); } } else if (k > 0.02) { const least = Math.max(0, n - 1) * 0.1; if (k > least) { k = Math.max(least, k - dt / 14); wheel.rotation.z += dt * 2.4; } if ((let0 += dt) > 0.9 && !told) { told = true; murmur('Dot', EVE.sinks); S.say(EVE.sinks, 2); } } span.rise = 0.5 + 0.5 * k; if (n < 7 && k >= n * 0.1) tell(); grip(); S.fill(k); }
    S.hint(); arm.hide(); S.wide(true); E.shut = true; D.near(false); const you = folk('You', p.x, p.z, IN); you.see(on(40, 0, 6)); for (const F of Object.values(cast)) F.see(on(40, 0, 6)); S.par((function* () { while (k < 1) { k = Math.min(1, k + (yield) / 9.5); span.rise = 0.5 + 0.5 * k; wheel.rotation.z -= 0.05; if (n < 10 && k >= n * 0.1) tell(); } })()); yield* S.shot([on(56, -40, 1.2), on(36, 0, 5), 46], [on(54, -36, 1.4), on(37, 0, 5.4), 44], 3.4);
    // And out she goes. (span.up: it stays up behind her: coming down, for the first time since August, is the next scene.)
    note('drawn'); D.sky('snow', { wind: 2, ease: 4 }); D.sunset('rose'); span.free = span.up = true; Object.assign(W, { phase: 'open', t: 0, rise: 1, gate: 1 }); Object.assign(boat(), { s: -17, v: 2.6, going: true }); S.title(''); sound.horn?.(1); sound.bridgeBell?.(0.8); [523, 659, 784, 1047].forEach((f, i) => sound.tone({ type: 'sine', freq: f, len: 1.6, vol: 0.05, at: i * 0.12 })); all(cast, 'cheer'); yield* S.shot([on(63, -13, 0.6), on(37, -9, 3), 46], [on(61, -9, 0.8), on(37, -1, 3.2), 46], 5.6);
    for (const F of Object.values(cast)) F.see(aboard(0, 2, 0)); { let on1 = true; S.par((function* () { while (on1) { S.look(aboard(3.4, 2.7, -8.6), aboard(-0.2, 1.9, -1.2), 44); yield; } })()); yield* S.wait(0.5); walt.do('cheer'); murmur('Walt', EVE.boat[0]); yield* S.line(EVE.boat[0]); murmur('Nell', EVE.boat[1]); yield* S.line(EVE.boat[1]); yield* S.wait(0.5); on1 = false; yield; }
    all(cast, 'wave'); S.title('January'); yield* S.shot([on(47, 47, 3), on(35, 0, 4.6), 44], [on(49, 50, 3.4), on(35, 0, 5), 46], 6); S.title(''); yield* S.fade(1, 0.8); you.leave(); Object.assign(span, { free: false, up: false, rise: 1, s: 60 });
    // Ten seconds in.
    S.wide(false); const p2 = on(24.4, 0.1), E2 = D.eyes({ x: p2.x, z: p2.z, face: WEST, h: 1.6, pitch: -0.03, turn: [1.4, 0.6], fov: 52 }), arm2 = K.hand(SKIN); { const at = (F, u, v) => { const g = on(u, v); Object.assign(F.want, { x: g.x, z: g.z, face: EAST }); F.g.userData.life.placed = false; F.see(E2.at); }; at(cast.Dot, 26.6, 0.8); at(cast.Pim, 26.0, -0.7); at(cast.Hal, 28.4, -0.9); } K.eyes(E2, 0.6); yield* S.fade(0, 0.5); yield* talk(E2, cast, EVE.year); yield* K.turn(E2, on(36, 1.5, 5), 0.9); yield* S.wait(1.4); yield* talk(E2, cast, EVE.snow);
    { const m = S.add(new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), new THREE.MeshLambertMaterial({ color: 0xe0a23a, emissive: 0x4a3010 }))), v = V(0, 0, 0); let his = true; cast.Pim.want.hands = [null, [0.1, 0.98, 0.42]]; S.par((function* () { while (his) { cast.Pim.hand(1, v); m.position.copy(v).add(V(0, 0.035, 0)); yield; } })()); yield* talk(E2, cast, EVE.marble); yield* K.choose(E2, arm2, [{ at: m.position.clone(), words: 'Take the marble' }], { near: 0.85, follow: 0.6 }); his = false; yield* K.get(arm2, E2, m, { up: 0, r: 0.016, secs: 0.5, reach: 0.3 }); sound.tone({ type: 'triangle', freq: 1568, len: 0.3, vol: 0.03 }); cast.Pim.want.hands = null; } yield* S.wait(0.3); yield* S.fade(1, 0.5);
  }

  // ---- It comes down, for the first time since August, and somebody has to be first. ----
  function* over() {
    held(17.7, { rise: 1, s: 60 }); D.sky('snow', { wind: 2 }); D.sunset('rose'); D.show('none'); rails(); const cast = town({ Hal: [22.4, -1.15, WEST], Dot: [24.2, 1.15, WEST], Pim: [26.2, 1.2, WEST] }, ['Walt', 'Nell']); warmAt(on(24, 0, 2.6), 8); let k = 1; for (const F of Object.values(cast)) F.see(on(40, 0, 3)); S.par((function* () { while (k > 0) { k = Math.max(0, k - (yield) / 5.2); span.rise = k; } sound.clank(); input.rumble(0.5, 0.5, 120); down(); span.free = true; all(cast, 'cheer'); })()); S.par((function* () { while (k > 0) { sound.bridgeMotor?.(0.7); yield* S.wait(1.05); } })());
    S.wide(true); S.dark = 1; S.par(S.fade(0, 0.6)); yield* S.shot([on(58, 15, 2.2), on(36, 0, 3.4), 46], [on(56, 13, 2.2), on(37, 0, 1.6), 44], 6.6); yield* S.fade(1, 0.35); S.wide(false);
    { const p = on(19.8, 0), E = D.eyes({ x: p.x, z: p.z, face: WEST, h: 1.6, pitch: -0.02, turn: [1.1, 0.5], fov: 52 }); K.eyes(E, 0.6); cast.Hal.see(E.at); yield* S.fade(0, 0.4); yield* talk(E, cast, EVE.first); yield* S.fade(1, 0.35); E.shut = true; D.near(false); }
    for (const F of Object.values(cast)) F.see(null); S.par(S.fade(0, 0.6)); const cheered = new Set(); yield* D.rideTo({ way: D.spread(P.over.route), name: EVE.across, within: 5, during: () => { for (const n in cast) if (!cheered.has(n) && Math.hypot(cast[n].want.x - b.x, cast[n].want.z - b.z) < 7) { cheered.add(n); cast[n].do(n.length % 2 ? 'wave' : 'cheer'); } } }); D.hush(); yield* S.fade(1, 0.5); D.show('none');
    // On the first post over there, since August: a note.
    { const p = { x: -193.5, z: 284.5 }, post = [-194.4, 284.9], y = height(...post), L = lantern(); S.add(solid([[B(0.13, 1.7, 0.13), 0x5b3a28, 0, 0.85, 0], [B(0.3, 0.05, 0.3), 0x4e301c, 0, 1.72, 0]])).position.set(post[0], y, post[1]); L.lit(1); S.add(L.root); L.root.position.set(post[0], y + 1.76, post[1]);
      const letter = (w, h) => { const c = paper(w, h, { px: 600, bg: '#f4efe0', ink: '#27505c', basic: true }); c.draw(EVE.note.map((l, i) => [l, 56, 110 + i * 84, i === 4 ? 66 : 52, { font: HAND, weight: i ? 700 : 400 }])); c.material.side = THREE.DoubleSide; return c; }, small = S.add(letter(0.15, 0.13)), E = D.eyes({ ...p, face: D.toward(p.x, p.z, ...post), h: 1.6, pitch: -0.1, turn: [1.3, 0.5], fov: 50 }), arm = K.hand(SKIN), away = Math.atan2(p.x - post[0], p.z - post[1]); small.position.set(post[0] + Math.sin(away) * 0.1, y + 1.32, post[1] + Math.cos(away) * 0.1); small.rotation.y = away;
      warmAt(V(p.x, y + 2.4, p.z), 5); K.lean(V(-191.8, height(-191.8, 288.4), 288.4), EAST, 0.05); K.eyes(E, 0.6); yield* S.fade(0, 0.5); yield* K.choose(E, arm, [{ at: small.position.clone(), words: EVE.find }], { near: 0.9, follow: 0.7 }); small.visible = false; yield* read(E, arm, letter(0.2, 0.17), EVE.keep);
      const w = [-191.6, 283.6], hal = folk('Hal', w[0] + 5, w[1] + 1.4, WEST); S.par(hal.walk(...w, 1.7)); yield* K.turn(E, V(w[0] + 2, y + 1.6, w[1] + 0.6), 0.8); hal.see(E.at); yield* talk(E, { Hal: hal }, EVE.over); murmur('Pim', EVE.look[0]); yield* S.line(EVE.look[0]); yield* S.fade(1, 0.35); E.shut = true; hal.leave(); L.root.visible = false; }
    // Rain stands on the half nobody has walked on since August, and last summer is in it. Pim sees it as well, and knows it; and then Hal does.
    for (const F of Object.values(cast)) F.leave(); const u = W.gates[1] + 19, p = on(u, 0), E = D.eyes({ x: p.x, z: p.z, face: EAST, h: 1.6, pitch: -0.3, turn: [0.9, 0.4], fov: 60 }), mid = on(u - 8.6, 0, 0.035), kid = on(u - 0.7, 1.2), old = on(u - 0.5, -1.25), pool = standing(D, mid, EAST, 7.6, 1.6, Math.atan2(W.br.yb - ya, W.br.len)); E.at.y = p.y + 1.62;
    const pim = bearer(folk('Pim', kid.x, kid.z, EAST), 1), hal = folk('Hal', old.x, old.z, EAST), pair = { Pim: pim, Hal: hal }, H = summer(D, { mid, out: EAST }); D.clock(17.75); D.sky('grey', { wind: 0 }); K.eyes(E, 0.5); pim.see(H.at); hal.see(H.at); warmAt(on(u, 1.2, 2.2), 2.5);
    yield* S.fade(0, 0.7); yield* S.wait(4.2); murmur('Pim', EVE.july[0]); yield* S.line(EVE.july[0]); yield* S.wait(1); yield* K.turn(E, H.at.clone().setY(mid.y - 1.4), 1.2, 38); murmur('Pim', EVE.july[1]); yield* S.line(EVE.july[1]); H.wren.do('wave'); yield* S.wait(3); yield* H.stop(); yield* pool.dry(); yield* S.wait(0.6); yield* K.turn(E, on(u - 20, 0, 1), 0.8, 54); yield* talk(E, pair, EVE.gone); yield* S.press(SHEET.add); const page = yield* jot(D, 2, 3); yield* S.press(SHEET.keep); page.put(); yield* S.fade(1, 1.4);
  }

  // And the island is yours, with a bridge in it, until you go to bed.
  const bed = P.stand, tidy = () => { Object.assign(M.show, { lamps: 8, door: 1, signal: true, lift: null, breaker: 3 }); down(); };
  function* after() {
    island(D, { list: () => EVE.list, shop: EVE.late, book: EVE.book, jobs: () => [{ id: 'bed', group: 'Story', title: EVE.goal, note: 'It has been a long year', at: bed }] }); tidy(); rails(); D.place(-191, 285, EAST);
    yield* D.free(function* () { D.goal(EVE.goal, bed); S.par((function* () { yield* S.wait(1); S.say(EVE.say, 6); })()); yield* D.taken(bed, EVE.bed, 7); D.goal(null); }, { hour: 17.8, dusk: 18.5, month: EVENING }); yield* S.fade(1, 0.8);
  }
  // ---- January, and somebody has rung. ----
  function* rang() {
    held(8.9, { rise: 0, s: 60, free: true }); D.host.month(EVENING); D.sky('fair', { wind: 2 }); D.sunset('plain'); const q = set(D, K, { x: REPAIRS.shed.x, z: REPAIRS.shed.z + 3.4 }, { exact: true, yaw: 0 }), h = q.at(0.1, 1.5), hal = folk('Hal', h.x, h.z, PI), cast = { Hal: hal }; K.lean(q.v(2.6, 0, -0.8), PI / 2 + 0.2, 0.05); q.put(S.add(bag()), -0.95, 0, 1.35, 0.5);
    S.wide(true); S.dark = 1; S.title('January'); S.par(S.fade(0, 1)); hal.see(q.v(0, 1.4, -2)); const eye = q.cam(-3.6, 1.8, 8.2, q.v(0, 1.3, 0)); S.par(S.shot([eye, q.v(0, 1.3, 0), 42], [eye.clone().lerp(q.v(0, 1.3, 0), 0.16), q.v(0, 1.2, 0), 41], 6)); yield* S.wait(3.2); S.title(''); yield* S.wait(0.9); yield* S.fade(1, 0.35); S.wide(false);
    const E = D.eyes({ x: q.x, z: q.z, face: 0, h: 1.6, pitch: -0.04, turn: [0.9, 0.5], fov: 50 }); K.eyes(E, 0.6); hal.see(E.at); yield* S.fade(0, 0.4); yield* S.wait(0.3); yield* talk(E, cast, RANG.hal); yield* S.wait(0.4); yield* S.fade(1, 0.5);
  }
  function* go() {
    island(D, { list: () => EVE.list, shop: [...RANG.shop, ...EVE.shop], book: EVE.book, jobs: () => [{ id: 'train', group: 'Story', title: RANG.goal, note: RANG.note, at: platform() }] }); tidy(); D.place(bed.x, bed.z, bed.face);
    yield* D.free(function* () { S.par((function* () { yield* S.wait(1); S.say(RANG.say, 5); })()); yield* board(D, RANG); D.goal(null); }, { hour: 9.4, month: EVENING }); yield* S.fade(1, 0.8);
  }
  return [{ id: 'race', run: race }, { id: 'deck', run: deck }, { id: 'weld', run: closing }, { id: 'midnight', run: midnight }, { id: 'over', run: over }, { id: 'after', run: after }, { id: 'rang', run: rang }, { id: 'go', run: go }];
}
