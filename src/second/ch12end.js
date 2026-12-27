// How Second Best Day Ever ends (chapter twelve, after Murph has asked): the next morning everybody has one thing from the game and nobody wonders at it,
// the doors open, you ride down the street of the first day with all of them out in it, and in the game's square the ones with names have stopped.
// Finn, 2026-12-25: "I like the doors all opening. and maybe each person in the game sees something slightly changed in real life by the game/world overlap that makes
// them serendipitously want to keep doing that thing. like just waking up with a fishing lure that he bought in the game, and not really questioning it and just going fishing?"
// Nobody says a word about any of it, there is no music, and nothing explains it. docs/second-played.md, "The ending".
import * as THREE from 'three';
import { solid, bus as makeBus, sign, B, C } from './props.js';
import { TOWN, FRIEND, MADE, CITY, PLAYERS, TRAVELER } from './cast.js';
import { pin, put, statue, BONE } from './statues.js';
import { handprint } from './ch10after.js';
import { lureMesh, rodMesh } from '../tackleMesh.js';
import { layPicnic, eater } from '../picnic.js';
import { createPlayer } from '../filming.js';
import { HAND, kenModel, kenPose, kenEvent, poseKen, hangString, fromFeet } from '../kenMesh.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const own = (who, kit = {}, look = {}) => ({ ...who, kit: { ...who.kit, ...kit }, look: { ...who.look, ...look } });

// What rolls up the side while he rides. Only what can be said without saying who anybody is. An empty line is a gap.
const ROLL = ['with', 'Murph', 'Pell, who baked it', 'The Captain, who leaves tomorrow', 'The clerk', 'Bev', 'Otto', 'Dot', 'Ida, who took the pictures', '', 'and', 'onTime_44', 'hedge', 'Guest 7', 'kenlord9000', 'quiet_please', 'wrongshoes', '',
  'The cat', 'as the cat', '', 'Weather', 'by itself', '', 'Trolley', 'We regret there is no trolley', '', 'Forty of the same man', 'one man', '', 'The glove', 'has been found', '', 'Bread', 'comes out at six'];
const SMALL = new Set(['with', 'and', 'as the cat', 'by itself', 'We regret there is no trolley', 'one man', 'has been found', 'comes out at six']);

export function ending(D, april) {
  const { S, P, b, lerp, clamp, height, off, ground, input, sound, scene, clock, toward } = D;
  const at = (p, a, l, up = 0) => { const q = off(p, a, l); q.y = height(p.x, p.z) + up; return q; };   // ahead of a place and to its left, up from its own ground

  // The front door of the house at a place, as the town has it (Kit.door keeps where): the way in behind it and a leaf of its own over the painted one. open(k): 0 to 1.
  // at(a, l, up): out from its foot and to its left, up from the sill. out(F, far): F comes over the sill, along the porch and down the step.
  function door(p) {
    let best = null; for (const g of window.ownTown?.groups ?? []) for (const d of g.userData.doors ?? []) { const f = g.localToWorld(d.foot.clone()), m = Math.hypot(f.x - p.x, f.z - p.z); if (f.y < height(f.x, f.z) + 1.4 && m < (best?.m ?? 14)) { const o = g.localToWorld(d.out.clone()); best = { m, f, d, face: toward(f.x, f.z, o.x, o.z) }; } }
    const { f, d, face } = best ?? { f: ground(p.x, p.z), d: { w: 0.92, h: 2.02, c: 0x7a3f33 }, face: p.face ?? 0 }, n = Math.sin(face), c = Math.cos(face), g = new THREE.Group(), leaf = new THREE.Group(), dark = new THREE.Color(d.c).multiplyScalar(0.7).getHex(); leaf.position.set(d.w / 2, 0, 0.135);
    leaf.add(solid([[B(d.w, d.h, 0.045), d.c, -d.w / 2, d.h / 2, 0], ...[-0.22, 0.22].map(e => [B(d.w * 0.3, d.h * 0.29, 0.052), dark, -d.w * (0.5 + e), d.h * 0.24, 0]), [B(d.w * 0.74, d.h * 0.4, 0.052), 0x8fb0c4, -d.w / 2, d.h * 0.69, 0], [new THREE.IcosahedronGeometry(0.03, 1), 0xc9a24a, -d.w * 0.9, d.h * 0.46, 0.045]]));
    const hall = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), new THREE.MeshBasicMaterial({ color: 0x4a3524 })); hall.position.set(0, d.h / 2, 0.1); g.add(hall, leaf, solid([[B(d.w, 0.02, 0.05), 0x8a7a66, 0, 0.01, 0.07]])); g.position.copy(f); g.rotation.y = face; S.add(g);
    const o = { f, face, g, x: f.x, z: f.z, at: (a, l, up) => V(f.x + n * a + c * l, f.y + up, f.z + c * a - n * l), open(k) { leaf.rotation.y = 1.9 * k; },
      *swing(secs = 0.9) { sound.clack(0.5, 0.25); for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) / secs); o.open(smooth(k)); } },
      *out(F, far = 3, l = 0) { for (let a = 0.2; a < far;) { a = Math.min(far, a + (yield) * 1.05); const q = o.at(a, l * smooth((a - 1) / (far - 1)), 0); F.want.x = q.x; F.want.z = q.z; F.want.face = face; F.y = lerp(f.y, height(q.x, q.z), smooth((a - 1.5) / 0.9)); } } };
    return o;
  }
  // Somebody playing kendama for real: kendama.js's rules, one trick after another, and he has them all.
  function plays(F, seed) {
    const p = createPlayer({ seed, skill: 0.95, wait: true }), s = kenPose(), M = kenModel(0x2f7fb5), feet = V(0, 0, 0), tall = F.g.userData.life.k; S.add(M.g); M.g.traverse(o => { o.frustumCulled = false; });
    F.tick = dt => {
      M.g.visible = F.g.visible;
      if (p.landed || !p.trick) { p.again(); p.misses = 0; p.resting = 0.25; }
      feet.set(F.want.x, F.want.y, F.want.z); for (const e of p.step(dt)) { kenEvent(e, p.k, s); if (e.type === 'land') { const d = Math.hypot(b.x - feet.x, b.z - feet.z); if (d < 26) sound.ken('cup', 1.05, 0.7 * (1 - d / 26)); } }
      const K = poseKen(p.k, s, feet, F.want.face, dt, { hand: HAND.map(v => v * tall), x: p.x });
      M.ken.position.copy(K.kenAt); M.ken.quaternion.copy(K.kenQ); M.tama.position.copy(K.tamaAt); M.tama.quaternion.copy(K.tamaQ); hangString(M.string, M.rope, K.tie, K.tamaAt, dt, s, K);
      F.want.hands = [fromFeet(K.fist, feet, F.want.face, tall), null];
    };
    F.drop = () => M.g.removeFromParent(); return F;
  }
  const lure = F => { const l = lureMesh('dardevle'), g = new THREE.Group(); l.scale.setScalar(1.3); g.add(l); return pin(F, BONE.chest, g, [0.1, 0.45, 0.17], [1.5, 0, 1.5]); };
  const towel = F => pin(F, BONE.chest, solid([[new THREE.TorusGeometry(0.1, 0.034, 6, 18, 4.4).rotateZ(-0.63).rotateX(Math.PI / 2), 0xf2efe6, 0, 0.6, -0.005], ...[-1, 1].flatMap(s => [[B(0.1, 0.36, 0.026), 0xf2efe6, s * 0.1, 0.4, 0.158, -0.08], [B(0.102, 0.035, 0.028), 0x3d6f9c, s * 0.1, 0.27, 0.168, -0.08], [B(0.102, 0.015, 0.028), 0x3d6f9c, s * 0.1, 0.32, 0.164, -0.08]])]));
  const basket = F => { const g = S.add(solid([[B(0.4, 0.2, 0.26), 0xb98a4e, 0, 0.1, 0], ...[0.04, 0.1, 0.16].map(y => [B(0.41, 0.018, 0.27), 0x8f6532, 0, y, 0]), [B(0.42, 0.02, 0.28), 0x8f6532, 0, 0.21, 0], [new THREE.TorusGeometry(0.16, 0.012, 6, 16, Math.PI), 0x8f6532, 0, 0.21, 0], [B(0.2, 0.05, 0.24), 0xb23a32, 0.1, 0.215, 0.02, 0, 0.2, 0.06]])), w = F.want; F.lift = 0; w.hands = [[-0.13, 1.1, 0.3], [0.13, 1.1, 0.3]];
    F.tick = () => { const y = 0.98 + F.lift; w.hands = [[-0.13, y, 0.32], [0.13, y, 0.32]]; g.position.set(w.x + Math.sin(w.face) * 0.36, w.y + y - 0.36, w.z + Math.cos(w.face) * 0.36); g.rotation.y = w.face; g.visible = F.g.visible; }; };
  const blanket = F => pin(F, BONE.handL, solid([[B(0.34, 0.14, 0.26), 0xb23a32, 0, 0, 0], ...[-0.1, 0, 0.1].map(x => [B(0.03, 0.145, 0.265), 0xf3e9d6, x, 0, 0]), ...[-0.07, 0.07].map(z => [B(0.345, 0.145, 0.025), 0xd98a7c, 0, 0, z])]), [0.02, 0.02, 0.1]);

  // Ida's picture of him going past, as it was: taken again at the lighthouse and drawn out sideways.
  function* blurred() {
    const p = P.light, t = window.ownTown?.of('lighthouse')[0]?.g?.position ?? { x: p.x - 6, z: p.z - 7 }, a = 0.9, x = t.x + Math.sin(a) * 11, z = t.z + Math.cos(a) * 11, e = [x + Math.sin(a) * 5.2, height(x, z) + 1.5, z + Math.cos(a) * 5.2];
    D.host.month(5.2); clock(18.5); D.sky('high', { wind: 3 }); D.place(x, z, a + Math.PI / 2); D.show('ride'); D.pose(true, 0.02); yield* S.wait(0.4);
    const img = yield* D.picture(e, [x, height(x, z) + 1.05, z], 38), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 384; D.show('none');
    const w = img.width || 1, h = img.height || 1, cw = Math.min(w, h * 4 / 3); for (let i = 0; i < 9; i++) { g.globalAlpha = 1 / (i + 1); g.drawImage(img, (w - cw) / 2, 0, cw, h, (i - 4) * 5, 0, 512, 384); }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return map;
  }

  // ---- The next morning. One thing each, a few seconds. ----
  function* morning() {
    S.dark = 1; S.wide(true); D.cat.on = 'away'; const his = yield* blurred(); april(7.7, 3); D.show('none');

    // His friend, at the gate, in the right boots for once, with the Captain's lure in the front of his jacket.
    {
      const p = P.gate; D.place(at(p, 6, 5).x, at(p, 6, 5).z, p.face); D.show('none'); const q = at(p, 1.2, 0.9), F = D.folk(own(TOWN.friend, { shoes: 'work-boots' }), q.x, q.z, p.face, { rest: 0 }), l = lure(F), way = off(p, 9, 7); yield* S.wait(0.3); const spot = l.getWorldPosition(V(0, 0, 0)); F.see(spot.clone().addScaledVector(V(Math.sin(p.face), 0, Math.cos(p.face)), 0.12).setY(spot.y - 0.1));
      const c = { x: q.x, z: q.z, face: p.face }; S.par(S.shot([at(c, 1.7, -0.5, 1.66), at(c, 0, 0.02, 1.5), 32], [at(c, 1.35, -0.38, 1.6), at(c, 0, 0.03, 1.47), 31], 3.6)); yield* S.fade(0, 0.9); yield* S.wait(1.1); F.want.hands = [null, [0.12, 1.3, 0.24]]; yield* S.wait(1); F.see(way.clone().setY(way.y + 3)); F.want.hands = null; yield* S.wait(0.8);
      const rod = rodMesh('zebco33'); pin(F, BONE.handR, rod.root, [0, -0.02, 0.03], [-2.5, 0, 0]); F.see(null); S.par(F.walk(way.x, way.z, 1.5)); yield* S.shot([at(p, 6.5, -2.4, 1.3), at(p, 2.5, 1.6, 1), 44], [at(p, 6.3, -2, 1.3), at(p, 5, 4, 1), 44], 2.8); F.leave();
    }
    // The driver. His hair is wet. He looks at the front of his bus.
    {
      const p = P.busstop, big = makeBus({ to: '44  Lake' }), old = sign('44  Harbor', 1.7, 0.26), r = at(p, 3.2, 0); r.y = height(r.x, r.z); D.place(r.x, r.z, 0); D.show('none'); S.add(big.root); big.root.position.copy(r); big.root.rotation.y = p.face + Math.PI / 2; old.position.set(0, 2.95 - 0.16, 5.3 + 0.02); big.root.add(old); big.door(1);
      const nose = { x: r.x + Math.sin(p.face + Math.PI / 2) * 5.3, z: r.z + Math.cos(p.face + Math.PI / 2) * 5.3, face: p.face + Math.PI / 2 }, q = at(nose, 1.7, -0.9), F = D.folk(own(TOWN.driver, { head: 'none', over: 'none' }, { hair: 'short', hairColor: 'black' }), q.x, q.z, nose.face + 0.5, { rest: 0 }); towel(F);
      const drops = [0, 1, 2].map(i => { const m = S.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.011, 0), new THREE.MeshLambertMaterial({ color: 0xbfe0f0 }))); m.userData.t = i * 0.35; return m; }); F.tick = dt => { for (const [i, m] of drops.entries()) { const u = m.userData.t = (m.userData.t + dt) % 1.1; m.position.set(F.want.x + 0.09 * Math.sin(i * 2.4), F.want.y + 1.6 - 4.9 * u * u, F.want.z + 0.09 * Math.cos(i * 2.4)); m.visible = u < 0.56; } };
      const sg = big.root.localToWorld(V(0, 2.8, 5.35)); F.want.hands = [[-0.08, 1.72, 0.12], null]; S.look(at(nose, 5.4, -2.6, 1.55), at(nose, 0.6, -0.5, 1.75), 40); yield* S.wait(1.3); F.want.hands = null; F.want.face = nose.face + Math.PI + 0.35; F.see(sg); yield* S.wait(0.9);
      for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 2.4); old.scale.y = 1 - smooth(k); old.position.y = 2.79 + 0.13 * smooth(k); old.visible = k < 0.8; } sound.click(); yield* S.wait(1.1); F.do('nod'); yield* S.wait(1); F.leave(); big.root.removeFromParent(); for (const m of drops) m.removeFromParent();
    }
    // The librarian, and what is in the returns.
    {
      const p = P.library, g0 = window.ownTown?.of('library')[0]?.g, dr = g0 ? g0.localToWorld(V(4.75, 0, 5.5)) : at(p, 1.3, 2.2), bx = { x: dr.x, z: dr.z, face: p.face }; D.place(at(p, 7, 0).x, at(p, 7, 0).z, p.face); D.show('none');   // the book drop by the steps (publicMesh.js)
      const q = at(bx, 0.95, 0.45), F = D.folk(TOWN.librarian, q.x, q.z, p.face + 0.25, { rest: 0 }), book = new THREE.Group(), page = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshLambertMaterial({ map: his, side: THREE.DoubleSide }));
      book.add(solid([[B(0.27, 0.014, 0.3), 0x7a3f33, -0.137, 0, 0, 0, 0, -0.1], [B(0.27, 0.014, 0.3), 0x7a3f33, 0.137, 0, 0, 0, 0, 0.1], [B(0.255, 0.012, 0.285), 0xf6f1e2, -0.133, 0.012, 0, 0, 0, -0.1], [B(0.255, 0.012, 0.285), 0xf6f1e2, 0.133, 0.012, 0, 0, 0, 0.1], ...[-0.09, -0.06, -0.03].map(z => [B(0.16, 0.002, 0.006), 0x9a927f, -0.133, 0.019, z, 0, 0, -0.1])])); page.rotation.set(-Math.PI / 2, 0, 0); page.position.set(0.133, 0.0335, 0); S.add(book); book.add(page);
      F.tick = () => { const f = F.want.face, s = Math.sin(f), c = Math.cos(f); book.position.set(F.want.x + s * 0.36, F.want.y + 1.13, F.want.z + c * 0.36); book.rotation.set(0.5, f + Math.PI, 0, 'YXZ'); }; F.want.hands = [[-0.24, 1.1, 0.34], [0.24, 1.1, 0.34]]; F.see(ground(F.want.x + Math.sin(F.want.face) * 0.4, F.want.z + Math.cos(F.want.face) * 0.4, 1.1));
      const c = { x: F.want.x, z: F.want.z, face: F.want.face }; S.look(at(c, 2.6, -1.3, 1.5), at(c, 0, 0.35, 1.05), 38); yield* S.wait(1.7);
      yield* S.shot([at(c, -0.02, -0.46, 1.62), at(c, 0.36, -0.13, 1.13), 40], [at(c, 0.04, -0.4, 1.57), at(c, 0.36, -0.14, 1.13), 34], 2.7);
      S.look(at(c, 2.2, -0.9, 1.5), at(c, 0, 0.1, 1.35), 34); yield* S.wait(0.5); F.see(at(c, 30, -8, 6)); sound.song('robin', 0.3, 12); yield* S.wait(1.7); F.leave(); book.removeFromParent(); 
    }
    // The doors, one after another, and somebody at each.
    for (const [p, who, l, act1] of [[P.kidhouse, TOWN.kid, 1.7, 'ken'], [P.lasthouse, TOWN.shopper, -1.8, 'stretch'], [{ x: 55, z: -45 }, TOWN.uncle, 1.8, 'wave'], [{ x: -3, z: -33 }, own(TRAVELER, { top: 'flannel-green', bottoms: 'overalls' }, { skin: 4, hair: 'bun', hairColor: 'grey', height: 166 }), -1.8, 'nod']]) {
      const o = door(p); D.place(o.at(8, 5, 0).x, o.at(8, 5, 0).z, o.face); D.show('none'); const F = D.folk(who, o.at(0.2, 0, 0).x, o.at(0.2, 0, 0).z, o.face, { rest: 0 }); F.y = o.f.y; if (act1 === 'ken') plays(F, 5); F.g.visible = false;
      S.look(o.at(5.4, l, 1.35), o.at(0, 0, 1.15), 36); yield* S.wait(0.3); S.par(o.swing(0.7)); yield* S.wait(0.2); F.g.visible = true; S.par(o.out(F, 1.2)); yield* S.wait(1); if (act1 !== 'ken') F.do(act1); yield* S.wait(act1 === 'ken' ? 2.2 : 0.7); F.leave(); F.drop?.();
    }
    // And two of them, next door to each other, at the same moment.
    {
      const one = door(P.sweeper), two = door({ x: -18, z: -12.6 }), man = D.folk(TOWN.sweeper, one.at(0.2, 0, 0).x, one.at(0.2, 0, 0).z, one.face, { rest: 0 }), her = D.folk(TOWN.pharmacist, two.at(0.2, 0, 0).x, two.at(0.2, 0, 0).z, two.face, { rest: 0 }); blanket(man); basket(her); man.want.hands = [null, [0.16, 1.02, 0.3]]; man.y = one.f.y; her.y = two.f.y; man.g.visible = her.g.visible = false;
      D.place(one.at(9, 9, 0).x, one.at(9, 9, 0).z, one.face); D.show('none'); S.look(one.at(6, 1.2, 1.3), one.at(0, 0, 1.1), 38); yield* S.wait(0.4); S.par(one.swing(1)); S.par(two.swing(1)); yield* S.wait(0.3); man.g.visible = her.g.visible = true; S.par(one.out(man, 4.2)); S.par(two.out(her, 5.8)); yield* S.wait(1.7);
      S.look(two.at(6.2, 1.5, 1.3), two.at(0.8, 0, 1.0), 38); yield* S.wait(2.4);
      const a = one.at(4.2, 0, 0), c = two.at(5.8, 0, 0), f = toward(a.x, a.z, c.x, c.z), eye = q => V(q.x, height(q.x, q.z) + 1.5, q.z), back = { x: a.x, z: a.z, face: f }; man.see(eye(c)); her.see(eye(a));
      S.par(S.shot([at(back, -7.5, 1.0, 1.75), eye(c).setY(eye(c).y - 0.4), 15], [at(back, -7.5, 0.8, 1.72), eye(c).setY(eye(c).y - 0.4), 13], 6)); yield* S.wait(2.1); for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 2); her.lift = 0.12 * smooth(k); } yield* S.wait(0.9); man.do('nod'); yield* S.wait(2.2);
    }
    yield* S.fade(1, 0.9); S.wide(false);
  }

  // ---- The street he rode on the first day, with everybody in it. The names roll till he stops pedaling. ----
  function* out() {
    april(10.2, 4); S.dark = 1; const R = P.street.route, all = [...D.spread(R), ...D.spread([R.at(-1), [60, 80], [80, 82], [100, 84.5], [120, 86.5], [136, 88.8], [150, 89.8], [160, 91.2], [167.3, 92.3], [189, 95.6], [212, 95.8]])];
    { const r = off(P.busstop, 1.7, 0), side = all.map(([x, z], i) => { const l = 1.5 * Math.max(0, 1 - Math.hypot(x - r.x, z - r.z) / 22), a = all[Math.max(0, i - 1)], c = all[Math.min(all.length - 1, i + 1)], f = toward(a[0], a[1], c[0], c[1]); return [x + Math.cos(f) * l, z - Math.sin(f) * l]; }); side.forEach((q, i) => { all[i] = q; }); }   // round the bus
    const doors = [P.kidhouse, P.driverhouse, P.lasthouse, P.sweeper, { x: -18, z: -12.6 }, { x: 55, z: -45 }, { x: -3, z: -33 }, { x: 36, z: -24 }, { x: 10, z: -18 }, { x: -34, z: -27 }, { x: -29.9, z: -27 }, { x: -74, z: 0 }, { x: -90, z: -15 }].map(p => { const o = door(p); o.open(1); return o; });
    // By the way: k (0 to 1) along it, m meters to the left. Off to the side, looking at whoever comes.
    const by = (i, l) => { const a = all[Math.max(0, i - 1)], c = all[Math.min(all.length - 1, i + 1)], f = toward(a[0], a[1], c[0], c[1]); return { x: all[i][0] + Math.cos(f) * l, z: all[i][1] - Math.sin(f) * l, face: f }; };
    const near = (F, r) => Math.hypot(F.want.x - b.x, F.want.z - b.z) < r, once = (F, r, f) => { if (!F.did && near(F, r)) { F.did = true; S.par(f(F)); } }, folk = [];
    const stand = (who, i, l, does = 'wave') => { const q = by(i, l), F = D.folk(who, q.x, q.z, toward(q.x, q.z, ...all[Math.max(0, i - 7)]), { rest: folk.length % 4 }); F.does = does; folk.push(F); return F; };
    // Anybody at all: a neighbor made up from a number.
    const TOPS = ['tee-mustard', 'breton', 'flannel-green', 'ringer-red', 'thermal', 'tee-mustard'], LOW = ['baggies-navy', 'jorts-knee', 'overalls', 'g-shorts-olive'], HAIR = [['curly', 'black'], ['bun', 'grey'], ['long', 'auburn'], ['short', 'grey'], ['afro', 'black'], ['ponytail', 'brown']];
    const who = i => { const [hair, hairColor] = HAIR[i * 5 % 6]; return own(TRAVELER, { top: TOPS[i % 6], bottoms: LOW[i * 3 % 4], head: i % 4 === 1 ? 'bucket' : 'none', over: 'none' }, { skin: i * 2 % 6, hair, hairColor, height: 158 + i * 7 % 30, beard: i % 5 === 3 ? 'full' : 'none' }); };
    const n = all.length, cut = D.spread(R).length;
    const kid = plays(stand(TOWN.kid, 52, 3.1, null), 5), lib = stand(TOWN.librarian, cut - 34, 3.4, 'wave');
    stand(own(TRAVELER, { top: 'ringer-red', bottoms: 'jorts-knee' }, { hair: 'curly', height: 168 }), 20, -3.5, 'wave'); stand(own(TRAVELER, { top: 'tee-mustard', bottoms: 'g-shorts-olive' }, { skin: 5, hair: 'afro', height: 171 }), 74, -3.4, 'cheer');
    stand(own(TRAVELER, { top: 'breton', bottoms: 'baggies-navy', head: 'bucket' }, { skin: 1, hair: 'long', hairColor: 'auburn', height: 163 }), 77, -3.8, 'laugh'); stand(own(TRAVELER, { top: 'flannel-green', bottoms: 'overalls' }, { skin: 4, hair: 'bun', hairColor: 'grey', height: 166 }), 98, 3.3, 'wave'); stand(own(TRAVELER, { top: 'thermal' }, { skin: 2, beard: 'full', hairColor: 'auburn', height: 188 }), cut - 58, -3.6, 'cheer');
    [[11, 3.4, 'nod'], [34, -3.3, 'laugh'], [35.5, -3.9, 'wave'], [63, 3.6, 'wave'], [112, -3.4, 'wave'], [113.5, -4, 'laugh'], [128, 3.5, 'cheer'], [146, -3.6, 'wave'], [92, 5.5, 'wave'], [100, 7, 'laugh'], [100.6, 8.2, 'cheer'], [106, 5, 'nod']].forEach(([i, l, does], k) => stand(who(k), Math.floor(i), l, does));
    [5, 6, 7, 8, 11].forEach((i, k) => { const o = doors[i], q = o.at(1.15, k % 2 ? 0.5 : -0.5, 0), F = D.folk(who(k + 13), q.x, q.z, o.face, { rest: k % 4 }); F.y = o.f.y; F.does = k % 2 ? 'wave' : 'stretch'; F.r = 24; folk.push(F); });
    lib.want.hands = [[0.02, 1.52, 0.2], [0.28, 1.12, 0.46]]; { const q = lib.want, f = q.face; lib.see([q.x + Math.sin(f + 0.8) * 20, q.y + 9, q.z + Math.cos(f + 0.8) * 20]); }
    // The bus, at its stop, going to the lake. He has the door open for them.
    { const s = P.busstop, big = makeBus({ to: '44  Lake' }), r = off(s, 1.7, 0); S.add(big.root); big.root.position.copy(r); big.root.rotation.y = s.face + Math.PI / 2; big.door(1); const q = off(s, 0.3, -4.2), F = D.folk(own(TOWN.driver, { head: 'none', over: 'none' }, { hair: 'short', hairColor: 'black' }), q.x, q.z, s.face, { rest: 1 }); towel(F); F.does = 'wave'; folk.push(F); }
    // The two from next door, on the grass before the lake.
    { const q = by(n - 34, -4.9), X = layPicnic({ height, x: q.x, z: q.z, face: q.face + 1.2 }); S.add(X.root); S.later(() => X.off()); [TOWN.pharmacist, TOWN.sweeper].forEach((w, j) => { const s = X.seats[j], F = D.folk(w, s.x, s.z, s.face, { sit: 'cross' }), e = eater(F.g, F.want, X, { seed: j * 3 }); F.tick = dt => e.step(dt); }); }
    // And his friend, at the water, fishing.
    { const F = D.folk(own(TOWN.friend, { shoes: 'work-boots' }), 154, 107.5, P.lake.face, { rest: 0 }), rod = rodMesh('zebco33'); lure(F); pin(F, BONE.handR, rod.root, [0, -0.02, 0.03], [-0.35, 0, 0]); F.want.hands = [[-0.14, 1.08, 0.36], [0.06, 1.05, 0.32]]; F.does = 'nod'; F.r = 24; folk.push(F); }
    // People on bikes, both ways, and Murph beside him, squeaking.
    const loop = D.there(all.slice(6, cut - 4)); ['shopper', 'uncle'].forEach((w, k) => { const c = D.cyclist(TOWN[w], CITY[k * 2]); c.g.traverse(o => { if (!o.isSkinnedMesh) o.castShadow = false; }); c.go(loop, { v: 3.2 + 0.3 * k, loop: true }); c.s = c.len * (0.62 + 0.24 * k); S.par((function* () { for (;;) { yield; const d = Math.hypot(c.x - b.x, c.z - b.z); c.g.visible = d < 45; c.hold = d < 3.4 && Math.sin(c.heading) * (b.x - c.x) + Math.cos(c.heading) * (b.z - c.z) > 0; if (d < 9 && !c.rung) { c.rung = 1; sound.bell(2300 + 200 * k); } } })()); });
    const lane = all.map((_, i) => { const q = by(i, 1.9); return [q.x, q.z]; }), murph = D.cyclist(MADE.murph, CITY[1]); murph.go(lane.slice(3), { v: 3 }); let sq = 0;
    // The names.
    const roll = document.createElement('div'); roll.style.cssText = 'position:absolute;right:7vw;top:0;bottom:0;width:min(38vw,420px);overflow:hidden;text-align:center;pointer-events:none;-webkit-mask-image:linear-gradient(#0000 6%,#000 24%,#000 66%,#0000 86%);mask-image:linear-gradient(#0000 6%,#000 24%,#000 66%,#0000 86%)'; const col = document.createElement('div'); col.style.cssText = 'position:absolute;left:0;right:0;top:86vh;text-shadow:0 1px 10px #000a';
    for (const l of ROLL) { const d = document.createElement('div'); d.textContent = l || '\u00a0'; d.style.cssText = SMALL.has(l) ? 'font-size:clamp(13px,2.2vh,19px);opacity:.8;margin-bottom:1vh' : 'font-size:clamp(17px,3.4vh,30px);font-weight:600;margin-bottom:.5vh'; col.append(d); } roll.append(col); S.root.append(roll); S.later(() => roll.remove());
    const long = all.reduce((s, q, i) => i ? s + Math.hypot(q[0] - all[i - 1][0], q[1] - all[i - 1][1]) : 0, 0); let bare = false, t = 0, still = 0, gone = 0, y = 0, tall = 0;
    S.par((function* () { yield* S.wait(1.4); S.title('Second Best Day Ever'); yield* S.wait(4.2); S.title(''); })()); S.par(S.fade(0, 1.6));
    yield* D.rideTo({ way: all, within: 8, stop: false, lesson: { after: 5, words: () => S.btn('pedal', 'Pedal'), done: () => Math.hypot(b.vx, b.vz) > 2 }, during: dt => {
      const v = Math.hypot(b.vx, b.vz); t += dt; gone += v * dt; still = v < 1.2 ? still + dt : 0; if (!bare) { bare = true; S.top(); }
      if (t > 6.5) { tall ||= col.offsetHeight; y = (tall + innerHeight * 0.8) * Math.max((t - 6.5) / 78, (gone - 45) / (long - 50)); col.style.transform = `translateY(${-y}px)`; }
      for (const F of folk) F.g.visible = near(F, F.r ? 40 : 50); for (const o of doors) o.g.visible = Math.hypot(o.x - b.x, o.z - b.z) < 80;
      for (const F of folk) if (F.does) once(F, F.r ?? 17, function* () { F.see([b.x, b.y + 1.5, b.z]); F.want.hands = null; F.do(F.does); yield* S.wait(2.6); F.see(null); });
      const fr = murph.heading, ahead = Math.sin(fr) * (murph.x - b.x) + Math.cos(fr) * (murph.z - b.z); murph.top = clamp(v + (1.2 - ahead) * 0.5, 0.6, 9); murph.hold = v < 0.4 && ahead > -0.5; if ((sq -= dt) < 0 && murph.v > 0.6) { sq = 1.1; sound.tone({ type: 'sine', freq: 2350, to: 2600, len: 0.1, vol: 0.006 }); }
    }, until: () => gone > 90 && still > 1.8 || b.x > 153 });
    // He lets it roll: into the covered bridge, if he came that far.
    S.wide(true); const h = b.heading, s = Math.sin(h), c = Math.cos(h), e = V(b.x - s * 4.8, b.y + 2.3, b.z - c * 4.8); let go = true; S.par((function* () { while (go) D.ride(yield, { change: i => { i.pedal = i.lean = i.hop = i.hopHeld = 0; let j = 0; all.forEach((q, k) => { if (Math.hypot(q[0] - b.x, q[1] - b.z) < Math.hypot(all[j][0] - b.x, all[j][1] - b.z)) j = k; }); const q = all[Math.min(n - 1, j + 4)], e = toward(b.x, b.z, q[0], q[1]) - b.heading; i.steer = clamp(-2 * Math.atan2(Math.sin(e), Math.cos(e)), -1, 1); } }); })());
    roll.style.transition = 'opacity 1.2s'; roll.style.opacity = 0; for (let k = 0; k < 3.6;) { k += yield; D.near(false); S.look(e.clone().setY(e.y + 0.5 * smooth(k / 3.6)), [b.x, b.y + 1, b.z], lerp(52, 40, smooth(k / 3.6))); if (k > 2.2) S.dark = Math.min(1, (k - 2.2) / 1.3); } go = false; D.hush(); S.dark = 1; S.wide(false);
  }

  // ---- His room, with nobody in it. ----
  function* still() {
    const q = P.square; S.dark = 1; S.wide(true); D.cat.on = 'away'; D.host.month(4.5); clock(17.6); D.sky('fair', { wind: 3 }); D.place(off(q, -14, 9).x, off(q, -14, 9).z, q.face); D.show('none');
    const X = PLAYERS, one = (who, a, l, turn, pose) => { const p = off(q, a, l); return statue(D, who, p.x, p.z, q.face + turn, { pose }); };
    one(X.onTime_44, 1.6, 3.5, 3.4, 'watch'); one(X.hedge, 3.9, 1.6, 2.9, 'sandwich'); one(X.guest7, 3.7, 0.2, 3.5, 'wave'); one(X.kenlord9000, 0.2, -4.1, 2.4, 'stride'); one(X.quiet_please, 5.2, -2.9, 3.0, 'shrug'); one(X.wrongshoes, 6.6, 4, 2.7, 'stretch');
    const me = statue(D, { kit: { ...(D.state.kit ?? D.HIS.kit) }, look: D.HIS.look, name: null }, off(q, 0.4, -0.9).x, off(q, 0.4, -0.9).z, q.face + Math.PI + 0.25, { pose: 'stand', tag: null }), m = { ...me.want, face: me.want.face };
    const bev = D.folk(MADE.bev, off(q, 1.9, 7.4).x, off(q, 1.9, 7.4).z, q.face - Math.PI / 2, { rest: 0 }); pin(bev, BONE.handR, solid([[C(0.045, 0.045, 0.24, 12), 0x3f6b5c, 0, -0.08, 0], [C(0.038, 0.045, 0.06, 12), 0xd0d3d7, 0, 0.07, 0]]), [0, -0.02, 0.04]); bev.g.visible = false;
    const e0 = at(q, -6.4, 1.6, 1.75), a0 = at(q, 1.6, -0.2, 1.05), e1 = at(m, 3.1, -0.35, 1.55), a1 = at(m, -0.2, 0.25, 1.3); yield* S.wait(0.4); const seen = yield* D.picture(e0, a0, 44); bev.g.visible = true;
    yield* D.home(function* (H) {
      const Q = H.S, { l } = H.deskThings(), print = Q.add(handprint(true)); print.position.set(-1.1, 1.27, -2.052); print.rotation.z = -0.12; l.screen.draw({ picture: seen }); Q.dark = 1; Q.wide(true);
      Q.par(Q.fade(0, 1.6)); yield* Q.shot([[1.3, 1.5, 1.1], [-0.7, 1.05, -1.7], 48], [[0.8, 1.45, 0.4], [-0.8, 1.08, -1.75], 46], 4.6);
      yield* Q.shot([[-0.85, 1.36, -1.02], [-1.08, 1.27, -2.05], 36], [[-0.87, 1.34, -1.12], [-1.07, 1.26, -2.05], 34], 2.6);
      yield* Q.shot([[-0.87, 1.34, -1.12], [-1.07, 1.26, -2.05], 34], [[-0.93, 1.02, -1.2], [-0.93, 0.87, -1.8], 30], 2.6); yield* Q.wait(0.9); yield* Q.fade(1, 0.35);
    }, { season: 'spring', cast: false, friend: { shoes: 'out' } });
    // The same picture, from inside it. They have all stopped, because they are all outside.
    S.wide(true); S.look(e0, a0, 44); S.par(S.fade(0, 0.5)); S.par(S.shot([e0, a0, 44], [at(q, -5.6, 1.3, 1.7), a0, 43], 7)); const s1 = at(m, 0.55, 1.15); yield* bev.walk(off(q, 2.2, 4.6).x, off(q, 2.2, 4.6).z, 1.05); bev.see(at(q, 1.6, 3.5, 1.5)); yield* S.wait(1.1); bev.see(null); yield* bev.walk(s1.x, s1.z, 1.05); bev.want.face = toward(s1.x, s1.z, m.x, m.z); bev.see(at(m, 0, 0, 1.6));
    S.par(S.shot([e1, a1, 40], [at(m, 2.6, -0.3, 1.55), a1, 38], 7)); yield* S.wait(2.2); yield* S.line('This one’s just standing here.', 2.5); yield* S.wait(1.7);
    S.dark = 1; sound.quiet?.(); S.wide(false); yield* S.wait(3);
  }
  return [{ id: 'next', run: morning }, { id: 'out', run: out }, { id: 'still', run: still }];
}
