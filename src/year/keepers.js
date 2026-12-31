// Where the small trees grow in Story mode, and who looks after them (sidelist.js KEEPERS; docs/skill-tree.md, "Places and people"). Finn, 2026-12-28: "in the story there are people who teach you all these? maybe? or you
// unlock them? maybe places to go on the map to unpack skills could be cool". Each beside whatever free stretch the story is in (sides.js besides). You stop, they do it, you do it with them, and the tree there opens with that one
// lit. It grows with every other you light, and its page can be looked at there from then on. What is done is what is lit and shown to you (state.things, `taught`): nothing more is kept.
import * as THREE from 'three';
import { solid } from '../second/solid.js';
import { buildBike, buildRagdoll, poseRagdoll } from '../bikeMesh.js';
import { startCrash, stepCrash, bikeFrame, joint } from '../ragdoll.js';
import { openTree, isOpen, lit, litCount, treeOf } from '../thingtrees.js';
import { MAP_ID } from '../maps.js';
import { yours } from '../yours.js';
import { label } from '../pad.js';
import * as world from '../world.js';
import { PEOPLE } from './kit.js';
import { sapling } from './sprout.js';
import { away } from './locals.js';
import { KEEPERS } from './sidelist.js';
import { FOLK } from '../hobbyTown.js';
import { firstBoards } from '../gearout.js';
import { firstSkis } from '../skishop.js';
import { KEEP } from './words.js';

const PI = Math.PI, TALL = 2.1, MORE = 0.22;      // how big it is with one lit, and how much bigger for each more (guesses)

export function* keepers(D, H) {
  const { S, b, state, sound, height, V, input } = D, { c, now, who, spot, chat, far, stand, keep, hush, chime, tween } = H, list = KEEPERS[MAP_ID] ?? [], going = new Set(), trees = new Map();
  const has = (t, q) => isOpen(state, t) && lit(state, treeOf(t), q), more = { ...c, get part() { return c.part; }, get step() { return c.step; }, lit: has, tree: t => isOpen(state, t) };
  const key = k => `${k.tree}.${k.skill}`, done = k => has(k.tree, k.skill) && !!state.things.taught?.includes(key(k));      // what you lit by yourself they still have a word about: it is done when they have shown you (state.things.taught, seeded in pace.js)
  const riding = () => { const m = D.me(); return Math.hypot(m.x - b.x, m.z - b.z) < 0.4 && !b.crashed; }, speed = () => Math.hypot(b.vx, b.vz);
  const how = k => { const W = KEEP[k.id].how; if (W) return label(W[input.using] ?? W.keys); const q = treeOf(k.tree).skills.find(q => q.id === k.skill); return label(`${q.how(input.using === 'pad', input.using === 'touch')}.`); };

  // The tree itself, in a ring of stones: a bud till the first is lit, then as big as what is lit on it. One for a place, however many are learned there.
  const plant = k => {
    const at = k.at.join(); if (trees.has(at)) return trees.get(at);
    const T = sapling(), g = new THREE.Group(), P = { g, T, size: () => { const n = litCount(state, treeOf(k.tree)); T.scale.setScalar(TALL + MORE * Math.max(0, n - 2)); } }; trees.set(at, P);
    g.add(T, solid(Array.from({ length: 9 }, (_, i) => [new THREE.IcosahedronGeometry(0.09 + 0.03 * (i % 3), 0).scale(1.2, 0.7, 1), [0x9a978c, 0x86847a, 0xa8a498][i % 3], Math.sin(i / 9 * PI * 2) * 0.42, 0.04, Math.cos(i / 9 * PI * 2) * 0.42, 0, i])));
    P.size(); T.grow(has(k.tree, k.skill) ? 1 : 0.5); stand(g, k.at[0], k.at[1], k.at[2]); return P;
  };
  // It is yours, wherever you are by then: and the tree is to be seen, when you like. (Its page doesn't come up by itself: you are most likely riding.)
  const grown = (k, P) => { openTree(state, k.tree, k.skill); const l = state.things.taught ??= []; if (!l.includes(key(k))) l.push(key(k)); keep(); P.fresh = k; now[k.id] = { group: KEEP.group, title: KEEP.see, at: { x: k.at[0], z: k.at[1] }, note: treeOf(k.tree).skills.find(q => q.id === k.skill).name }; };
  const beside = (k, a, d) => [k.at[0] + Math.sin(k.at[2] + a) * d, k.at[1] + Math.cos(k.at[2] + a) * d];
  const keeper = k => (FOLK[k.who] && (window.hobbyTowns?.away(k.who), S.later(() => window.hobbyTowns?.away(k.who, false))), who(k.who, [...beside(k, 0.6, 1.2), k.at[2]], undefined, FOLK[k.who])), aim = (k, title, at) => { now[k.id] = { group: KEEP.group, title, at, note: how(k) }; };

  // ---- A very big pile of leaves. fly(v): what goes up when somebody lands in it. ----
  const heap = ([x, z]) => {
    const N = 1100, COLORS = [0xc8622a, 0xd98a2e, 0xe0b23c, 0xa8482c, 0x8f5a2e], leaf = new THREE.PlaneGeometry(0.17, 0.12), m = S.add(new THREE.InstancedMesh(leaf, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), N)), o = new THREE.Object3D(), col = new THREE.Color(), fly = [];
    const spots = Array.from({ length: N }, (_, i) => { const a = i * 2.39996, r = 2.1 * Math.sqrt((i + 0.5) / N), u = x + Math.sin(a) * r, v = z + Math.cos(a) * r, up = 0.78 * Math.max(0, 1 - (r / 2.05) ** 2); return { x: u, z: v, y: height(u, v) + 0.05 + up * (0.8 + 0.2 * Math.sin(i * 7)), r: [i * 1.7, i * 2.3, i * 0.9] }; });
    const put = (i, p) => { o.position.set(p.x, p.y, p.z); o.rotation.set(...p.r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }; spots.forEach((p, i) => { put(i, p); m.setColorAt(i, col.setHex(COLORS[i % 5])); }); m.frustumCulled = false; m.castShadow = true;
    const mound = solid([[new THREE.SphereGeometry(1.95, 18, 8, 0, PI * 2, 0, PI / 2).scale(1, 0.36, 1), 0xa8622c, 0, 0, 0]]); stand(mound, x, z);
    S.par((function* () { for (;;) { const dt = yield; if (!fly.length) continue; for (let j = fly.length - 1; j >= 0; j--) { const f = fly[j], p = f.p; f.vy -= 5 * dt; f.vy = Math.max(f.vy, -1.3); p.x += (f.vx *= 1 - 1.2 * dt) * dt; p.z += (f.vz *= 1 - 1.2 * dt) * dt; p.y += f.vy * dt; p.r = [p.r[0] + f.w * dt, p.r[1] + f.w * 0.7 * dt, p.r[2]]; const g = f.home.y; if (p.y < g && f.vy < 0) { fly.splice(j, 1); put(f.i, spots[f.i] = { ...f.home }); } else put(f.i, p); } m.instanceMatrix.needsUpdate = true; } })());
    const homes = spots.map(p => ({ ...p })); return { burst(vx, vz) { sound.tone({ noise: true, freq: 1700, len: 0.5, vol: 0.12 }); for (let i = 0; i < N; i += 3) { if (fly.some(f => f.i === i)) continue; const h = homes[i], a = i * 1.3; fly.push({ i, home: h, p: { ...h }, vx: vx * 0.35 + Math.sin(a) * 2, vz: vz * 0.35 + Math.cos(a) * 2, vy: 2.5 + 3 * ((i * 37 % 100) / 100), w: 3 + i % 5 }); } } };
  };
  // Off somebody goes, over the bars and into them, and is up again and riding on. Drawn with the game's own crash.
  const tumble = function* (C, bare, doll, pile, still) {
    const v = Math.max(5, C.v), at = { x: C.x, z: C.z, y: height(C.x, C.z), heading: C.heading, lean: 0, pitch: 0, wheelie: 0, nose: 0, stand: 0, vx: Math.sin(C.heading) * v, vz: Math.cos(C.heading) * v }, L = C.g.userData.L, K = startCrash(at, [at.vx, 0, at.vz], L, 'over the bars!', { world }), M = new THREE.Matrix4();
    C.g.visible = false; doll.visible = bare.visible = true; pile.burst(at.vx, at.vz); sound.land(0.5);
    for (let t = 0; t < still;) { const dt = yield; t += dt; stepCrash(K, dt, world); const f = bikeFrame(K, L); bare.position.set(...f.origin); bare.quaternion.setFromRotationMatrix(M.makeBasis(V(...f.x), V(...f.y), V(...f.z))); poseRagdoll(doll, n => joint(K, n)); }
    const p = joint(K, 'pelvis'); doll.visible = bare.visible = false; C.g.visible = true; return [p[0], p[2]];
  };

  const RUN = {
    // ---- Dot falls off, and is up before she has noticed. ----
    *fall(k, W, P) {
      const pile = heap(k.heap); if (!state.settings.ragdoll) return;
      const dot = keeper(k), [hx, hz] = k.heap, parts = H.bike(); let hidden = false; S.par((function* () { for (;;) { yield; if (hidden) dot.g.visible = false; } })());
      if (!done(k)) {
        aim(k, W.name, { x: k.at[0], z: k.at[1] }); now[k.id].note = W.note; yield* D.taken(spot(dot), W.take, 3.6); yield* chat(dot, W.ask);
        // Seen from beside the leaves, whichever way you were looking.
        yield* D.aside(function* () {
          const C = D.cyclist(PEOPLE.Dot, parts), bare = S.add(buildBike(parts, { lite: true })), doll = S.add(buildRagdoll(PEOPLE.Dot)), a = Math.atan2(k.at[0] - hx, k.at[1] - hz) + PI / 2, s = Math.sin(a), q = Math.cos(a), me = beside(k, 0, 2.4), g = height(hx, hz); bare.visible = doll.visible = false; hidden = true;
          D.dress(state.build); D.place(me[0], me[1], Math.atan2(hx - me[0], hz - me[1])); D.show('stand'); D.pose(false, 0.02); S.wide(true);
          C.go([[hx - s * 13, hz - q * 13], [hx + s * 3, hz + q * 3]], { v: 6 }); C.v = 4.6; const eye = V(hx + s * 3.2 - q * 5.6, 0, hz + q * 3.2 + s * 5.6), to = V(hx - s * 0.5, g + 0.9, hz - q * 0.5); eye.y = height(eye.x, eye.z) + 1.5;
          S.par(S.shot([eye, to, 46], [eye.clone().lerp(to, 0.12), to.clone().add(V(s * 1.6, 0, q * 1.6)), 44], 5)); S.par(S.fade(0, 0.35)); yield* S.wait(0.3); sound.bell(2600);
          while ((C.x - hx) * s + (C.z - hz) * q < -1.5) { C.v = Math.max(C.v, 5.4); yield; }
          C.line = null; const [px, pz] = yield* tumble(C, bare, doll, pile, 0.6); chime(784, 0.6); C.x = px; C.z = pz; C.go([[px, pz], [hx + s * 16, hz + q * 16]], { v: 5 }); C.v = 4.6; yield* S.wait(0.7); yield* S.line(W.shown[0]);
          openTree(state, k.tree, k.skill); keep(); S.drop(C.g); S.drop(bare); S.drop(doll); hidden = false;
        });
        aim(k, W.goal, { x: hx, z: hz }); S.say(how(k), 5);
        for (let ok = false, said = 0; !ok;) {
          yield; if (!riding() || speed() < 2.6 || Math.hypot(b.x - hx, b.z - hz) > 1.7) continue;
          const v = [b.vx, b.vz]; D.host.fall('over the bars!'); yield; yield; if (!D.host.crashed()) continue; pile.burst(...v); let t = 0; while (D.host.crashed()) t += yield; ok = t < 1.3 && speed() > 2; if (!ok) { yield* S.wait(0.5); yield* chat(null, W.slow); if (++said > 1) S.say(how(k), 5); while (Math.hypot(b.x - hx, b.z - hz) < 4) yield; }
        }
        delete now[k.id]; chime(988); yield* S.wait(1); yield* chat(dot, W.done); grown(k, P);
      }
      // Into the leaves again whenever you like, once she has taught you.
      S.par((function* () { for (;;) { yield; if (!riding() || speed() < 3 || Math.hypot(b.x - hx, b.z - hz) > 1.6) continue; pile.burst(b.vx, b.vz); while (Math.hypot(b.x - hx, b.z - hz) < 4) yield; } })());
      if (list.some(q => q.id === 'hop' && !done(q) && q.open(more))) return; yield* after(k, dot, W);
    },
    // ---- And hops again off nothing at all. ----
    *hop(k, W, P) {
      const dot = keeper(k); if (done(k)) return;
      aim(k, W.name, { x: k.at[0], z: k.at[1] }); now[k.id].note = W.note; yield* D.taken(spot(dot), W.take, 3.6); yield* chat(dot, W.ask); openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, null); S.say(how(k), 5);
      const M = window.bikeMagic; let nag = 0; while (!(M?.used && riding())) { nag += yield; if (nag > 25) { nag = 0; S.say(how(k), 4); } } while (!b.grounded) yield;
      delete now[k.id]; chime(988); yield* S.wait(0.6); yield* chat(dot, W.done); grown(k, P); yield* after(k, dot, W);
    },
    // ---- By Finn's trough. Nobody is there but the two of you. ----
    *catch(k, W, P) {
      if (done(k)) return; const at = { x: k.at[0], z: k.at[1] };
      aim(k, W.name, at); now[k.id].note = W.note; yield* D.taken(at, W.take, 3); yield* chat(null, W.ask); ((state.horse ??= { rides: 0, far: 0, flips: 0, wall: 0, shoes: {}, hoists: {} }).can ??= {}).trick = 1; openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, null);      // (can: so the card that tells it in Explore doesn't come up)
      S.say(W.goal + '.', 4); const n = () => state.horse?.caught ?? 0, n0 = n(); let nag = 0;
      while (n() === n0) { nag += yield; if (nag > 6 && nag < 7 && !riding()) { nag = 7; S.say(how(k), 5); } if (nag > 30) nag = 0; }
      delete now[k.id]; chime(988); yield* S.wait(3); yield* hush(); yield* chat(null, W.done); grown(k, P);
    },
    // ---- Mo, hanging from a branch by a line, quite content. ----
    *line(k, W, P) {
      const [tx, tz] = k.hang, a = Math.atan2(k.at[0] - tx, k.at[1] - tz), x = tx + Math.sin(a) * 1.7, z = tz + Math.cos(a) * 1.7, mo = who('Mo', [x, z, a]), top = V(tx + Math.sin(a) * 1.5, height(x, z) + 5.6, tz + Math.cos(a) * 1.5), rope = S.add(solid([[new THREE.CylinderGeometry(0.012, 0.012, 1, 5), 0xefe6cf, 0, 0.5, 0]])), h = V(0, 0, 0), up = V(0, 1, 0); let t = 0;
      Object.assign(mo.want, { hands: [[-0.04, 1.95, 0.14], [0.06, 1.88, 0.14]] }); const disc = stand(solid([[new THREE.CylinderGeometry(0.11, 0.12, 0.025, 14), 0xe05a3a, 0, 0, 0]]), top.x + 0.35, top.z, 0); disc.position.y = top.y + 0.15;
      S.par((function* () { for (;;) { t += yield; const w = 0.35 * Math.sin(t * 1.1); mo.want.x = x + Math.cos(a) * w; mo.want.z = z - Math.sin(a) * w; mo.want.face = a + 0.3 * Math.sin(t * 0.5); mo.y = height(x, z) + 1.35 + 0.1 * Math.abs(w); mo.hand(1, h); rope.position.copy(h); rope.scale.y = h.distanceTo(top); rope.quaternion.setFromUnitVectors(up, h.clone().subVectors(top, h).normalize()); rope.visible = mo.g.visible; } })());
      const here = () => mo.g.visible ? { x, z } : null;
      if (!done(k)) {
        aim(k, W.name, { x, z }); now[k.id].note = W.note; yield* D.taken(here, W.take, 4); yield* chat(mo, W.ask); openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, null); S.say(how(k), 5);
        const n = () => state.things?.lines ?? 0, n0 = n(); let nag = 0; while (n() === n0) { nag += yield; if (nag > 25) { nag = 0; S.say(how(k), 4); } } delete now[k.id]; chime(988); yield* S.wait(1.6); yield* hush(); yield* chat(mo, W.done); grown(k, P);
      }
      for (;;) { yield* D.taken(here, W.take, 4); yield* chat(mo, W.after); }
    },
    // ---- On the stones, by itself. ----
    // ---- And over the water on Finn, who doesn't like getting his feet wet. ----
    *gallop(k, W, P) {
      if (done(k)) return; const at = { x: k.at[0], z: k.at[1] }, wet = () => state.horse?.skim ?? 0; aim(k, W.name, at); now[k.id].note = W.note; yield* D.taken(at, W.take, 3); yield* chat(null, W.ask); ((state.horse ??= { rides: 0, far: 0, flips: 0, wall: 0, shoes: {}, hoists: {} }).can ??= {}).water = state.horse.can.swim = 1; openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, null); S.say(W.goal + '.', 5);
      for (const w0 = wet(); wet() < w0 + 18;) yield; delete now[k.id]; chime(988); yield* chat(null, W.done); grown(k, P);
    },
    *skim(k, W, P) {
      if (done(k)) return; const at = { x: k.at[0], z: k.at[1] }, M = window.bikeMagic; aim(k, W.name, at); now[k.id].note = W.note; yield* D.taken(at, W.take, 3); yield* chat(null, W.ask); openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, null); S.say(W.goal + '.', 5);
      let on = 0; while (on < 1.2) { const dt = yield; on = M?.skimming && world.surfaceAt(b.x, b.z) === 'water' ? on + dt : 0; } delete now[k.id]; chime(988); yield* chat(null, W.done); grown(k, P);
    },
    // ---- Ferris, and a lazy fire. ----
    *puff(k, W, P) {
      const ferris = keeper(k), M = window.bikeMagic;
      if (!done(k)) {
        aim(k, W.name, spot(ferris)() ?? { x: k.at[0], z: k.at[1] }); now[k.id].note = W.note; yield* D.taken(spot(ferris), W.take, 4); yield* chat(ferris, W.ask); sound.tone({ noise: true, freq: 420, len: 1.4, vol: 0.1 }); openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, null); S.say(how(k), 5);
        let on = 0, nag = 0; while (on < 0.9) { const dt = yield; on = M?.sprint > 0 && speed() > 4 ? on + dt : 0; nag += dt; if (nag > 25) { nag = 0; S.say(how(k), 4); } } delete now[k.id]; chime(988); yield* S.wait(1.4); yield* chat(ferris, W.done); grown(k, P);
      }
      yield* after(k, ferris, W);
    },
    // ---- A long plank over a log, and Junie on a crate at the high end. You are on the low end. ----
    *plank(k, W, P) {
      const [x, z, a] = k.plank, s = Math.sin(a), q = Math.cos(a), LEN = 2.3, tip = 0.3, g = new THREE.Group(), board = solid([[new THREE.BoxGeometry(0.5, 0.06, LEN * 2), 0xb98a52, 0, 0.03, 0], [new THREE.BoxGeometry(0.52, 0.03, 0.12), 0x8a6640, 0, 0.07, LEN - 0.2], [new THREE.BoxGeometry(0.52, 0.03, 0.12), 0x8a6640, 0, 0.07, 0.2 - LEN]]); board.position.y = 0.62; board.rotation.x = -tip;
      g.add(board, solid([[new THREE.CylinderGeometry(0.3, 0.3, 0.9, 12).rotateZ(PI / 2), 0x6f4f34, 0, 0.3, 0], [new THREE.BoxGeometry(0.8, 1.7, 0.8), 0x8a6640, 0, 0.85, LEN + 0.75], [new THREE.BoxGeometry(0.86, 0.08, 0.86), 0xa57b4c, 0, 1.72, LEN + 0.75]])); stand(g, x, z, a);
      const up = [x + s * (LEN + 0.75), z + q * (LEN + 0.75)], far1 = [x + s * (LEN - 0.35), z + q * (LEN - 0.35)], low = { x: x - s * (LEN - 0.5), z: z - q * (LEN - 0.5) }, junie = who('Junie', [...up, a + PI]), base = height(x, z); junie.want.x = up[0]; junie.want.z = up[1]; junie.y = base + 1.76; let busy = false;
      const at = () => junie.g.visible ? low : null, lowEnd = () => riding() && b.grounded && Math.hypot(b.x - low.x, b.z - low.z) < 1.1 && speed() < 7;
      // She jumps, it tips, and up you go. Where you come down is your own business.
      const fling = function* () {
        busy = true; for (let t = 0; t < 0.42;) { t += yield; const u = Math.min(1, t / 0.42); junie.want.x = up[0] + (far1[0] - up[0]) * u; junie.want.z = up[1] + (far1[1] - up[1]) * u; junie.y = base + 1.76 + 1.5 * u * (1 - u) * 2 - 0.55 * u; }
        const on = riding() && Math.hypot(b.x - low.x, b.z - low.z) < 2; sound.land(1); sound.tock(1); input.rumble?.(0.8, 0.8, 160); if (on) { b.vy = 11.5; b.y += 0.1; b.grounded = false; b.vx *= 0.4; b.vz *= 0.4; b.vx -= s * 1.6; b.vz -= q * 1.6; sound.surge?.(true); }
        for (let t = 0; t < 0.12;) { t += yield; const u = Math.min(1, t / 0.12); board.rotation.x = -tip + 2 * tip * u; junie.y = base + 1.21 - 0.95 * u; }
        let was = b.y, top = b.y; while (on && !b.grounded) { yield; top = Math.max(top, b.y); } yield* S.wait(0.8); S.par(tween(0.5, u => { board.rotation.x = tip - 2 * tip * u; })); for (let t = 0; t < 0.6;) { t += yield; const u = Math.min(1, t / 0.6); junie.want.x = far1[0] + (up[0] - far1[0]) * u; junie.want.z = far1[1] + (up[1] - far1[1]) * u; junie.y = base + 0.26 + 1.5 * u + 0.8 * u * (1 - u) * 2; } busy = false; return on && top - was > 2;
      };
      if (!done(k)) {
        aim(k, W.name, low); now[k.id].note = W.note; yield* D.taken(at, W.take, 4.2); yield* chat(junie, W.ask); openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, low);
        for (let ok = false; !ok;) { while (!lowEnd()) yield; S.say(W.ready, 0.9); yield* S.wait(0.7); ok = yield* fling(); } delete now[k.id]; chime(988); yield* chat(junie, W.done); grown(k, P);
      }
      S.par((function* () { for (;;) { yield; if (busy || !lowEnd()) continue; yield* S.wait(0.35); if (lowEnd()) yield* fling(); } })()); for (;;) { yield* D.taken(() => busy || lowEnd() ? null : at(), W.take, 4.2); yield* chat(junie, W.after); }
    },
    // ---- Frank, by the station, in all his ski things. ----
    *snow(k, W, P) {
      const frank = keeper(k), f = frank.want, own = stand(solid([-1, 1].flatMap(i => [[new THREE.BoxGeometry(0.09, 0.02, 1.7), 0x3f6b8a, i * 0.13, 0.03, 0.12], [new THREE.BoxGeometry(0.085, 0.02, 0.2), 0xe9dfc6, i * 0.13, 0.07, 1.04, -0.4], [new THREE.CylinderGeometry(0.01, 0.01, 1.15, 5), 0x3a3f44, i * 0.42, 0.57, 0.24, 0.12]])), f.x, f.z, f.face); own.position.y += 0.1; S.par((function* () { for (;;) { own.visible = frank.g.visible; yield; } })());
      if (!done(k)) {
        aim(k, W.name, { x: f.x, z: f.z }); now[k.id].note = W.note; yield* D.taken(spot(frank), W.take, 3.6); yield* chat(frank, W.ask); firstSkis(state); openTree(state, k.tree, k.skill); keep(); const from = [b.x, b.z]; D.host.skis(); aim(k, W.goal, null); S.say(how(k), 5);
        let far0 = 0; while (far0 < 22) { yield; far0 = Math.max(far0, Math.hypot(b.x - from[0], b.z - from[1])); } delete now[k.id]; chime(988); yield* chat(frank, W.done); yield* S.wait(1); S.say(W.bag, 5); grown(k, P);
      }
      yield* after(k, frank, W);
    },
    // ---- Roz, and a board that hasn't been told. ----
    *hover(k, W, P) {
      const roz = keeper(k);
      if (!done(k)) {
        aim(k, W.name, { x: k.at[0], z: k.at[1] }); now[k.id].note = W.note; yield* D.taken(spot(roz), W.take, 3.6); yield* chat(roz, W.ask); firstBoards(state); if (state.skate) delete state.skate.fresh; openTree(state, k.tree, k.skill); keep(); const from = [b.x, b.z]; D.host.onBoard('cruiser'); aim(k, W.goal, null); S.say(how(k), 5);
        let far0 = 0; while (far0 < 25) { yield; far0 = Math.max(far0, Math.hypot(b.x - from[0], b.z - from[1])); } delete now[k.id]; chime(988); yield* chat(roz, W.done); yield* S.wait(1); S.say(W.bag, 5); grown(k, P);
      }
      yield* after(k, roz, W);
    },
    // ---- Gil, who throws, and is there. ----
    *warp(k, W, P) {
      const gil = keeper(k), home = { x: gil.want.x, z: gil.want.z };
      if (!done(k)) {
        aim(k, W.name, { x: k.at[0], z: k.at[1] }); now[k.id].note = W.note; yield* D.taken(spot(gil), W.take, 3.6); yield* chat(gil, W.ask);
        // He shows you: there, and back again.
        const a = Math.atan2(D.me().x - gil.want.x, D.me().z - gil.want.z) + PI, there = [home.x + Math.sin(a) * 24, home.z + Math.cos(a) * 24], disc = S.add(solid([[new THREE.CylinderGeometry(0.11, 0.12, 0.025, 14), 0xa78bfa, 0, 0, 0]])), ring = S.add(new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 32).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, depthWrite: false, side: THREE.DoubleSide }))); ring.visible = false;
        const fly = function* (p, q1) { gil.want.face = Math.atan2(q1[0] - p[0], q1[1] - p[1]); yield* S.wait(0.35); disc.visible = true; const y0 = height(...p) + 1.2, y1 = height(...q1) + 0.2; sound.tone({ noise: true, freq: 900, len: 0.4, vol: 0.06 }); for (let t = 0; t < 1.1;) { t += yield; const u = Math.min(1, t / 1.1); disc.position.set(p[0] + (q1[0] - p[0]) * u, y0 + (y1 - y0) * u + 3 * u * (1 - u), p[1] + (q1[1] - p[1]) * u); disc.rotation.y += 0.5; } disc.visible = false; gil.want.x = q1[0]; gil.want.z = q1[1]; sound.warp?.(); ring.visible = true; for (let t = 0; t < 0.6;) { t += yield; const u = t / 0.6; ring.position.set(q1[0], height(...q1) + 0.08, q1[1]); ring.scale.setScalar(0.5 + 2 * u); ring.material.opacity = 0.9 * (1 - u); } ring.visible = false; };
        yield* fly([home.x, home.z], there); gil.do('wave'); yield* S.wait(1); yield* fly(there, [home.x, home.z]);
        if (!yours(state, 'discs').length) { state.gear.discs.push('buzzz'); state.gear.disc = 'buzzz'; } openTree(state, k.tree, k.skill); state.gear.warp = true; state.gear.hand = 'disc'; keep(); aim(k, W.goal, null); S.say(how(k), 6);
        const n0 = D.host.warped(); let nag = 0; while (D.host.warped() === n0) { nag += yield; if (nag > 25) { nag = 0; S.say(how(k), 5); } } delete now[k.id]; chime(988); yield* S.wait(1); yield* hush(); yield* chat(null, W.done); grown(k, P);
      }
      yield* after(k, gil, W);
    },
    // ---- Tunde, on the bed of a lake that has gone somewhere. The ground is hot and the air over it goes up, and you with it. ----
    *gone(k, W, P) {
      away(D, 'Tunde'); const tunde = keeper(k), A = D.host.activities; tunde.see(V(k.at[0] + Math.sin(k.at[2]) * 60, height(k.at[0], k.at[1]) + 50, k.at[1] + Math.cos(k.at[2]) * 60));
      // Up you go, and he stands there and watches. up: how high a whistle took you.
      const off = function* () { state.gear.hand = 'para'; if (!A.wingUp(k.at[2])) return 0; S.say(how(k), 5); let y0 = null, up = 0; while (A.para()) { yield; const g = A.para()?.g; if (!g) continue; if (A.para().call > 0) y0 ??= g.y; if (y0 !== null) up = Math.max(up, g.y - y0); if (up > 9) return up; } return up; };
      if (!done(k)) {
        aim(k, W.name, { x: k.at[0], z: k.at[1] }); now[k.id].note = W.note; yield* D.taken(spot(tunde), W.take, 3.6); yield* chat(tunde, W.ask); openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, { x: k.at[0], z: k.at[1] });
        while ((yield* off()) < 9) { while (A.para()) yield; yield* D.taken(spot(tunde), W.again, 4); }
        delete now[k.id]; chime(988); yield* S.wait(0.8); yield* chat(null, W.done); grown(k, P); while (A.para()) yield;
      }
      for (let n = 0; ; n++) { yield* D.taken(spot(tunde), n ? W.again : W.take, 3.6); if (!n) yield* chat(tunde, W.after); else { yield* off(); while (A.para()) yield; } }
    },
    // ---- Enid, who waits till it is dark. ----
    *late(k, W, P) {
      away(D, 'Enid'); const enid = keeper(k), A = D.host.activities, x = k.at[0], z = k.at[1], DARK = 21.4, n = () => state.fishing?.stars ?? 0, fishing = () => A.game() === 'fish', gone = () => !fishing() && Math.hypot(D.me().x - x, D.me().z - z) > 45; enid.see(V(x - 40, height(x, z) + 9, z - 10)); let night = false;
      // The night goes by behind you as you ride away from it.
      const dawn = function* () { if (!night) return; night = false; for (let t = 0, w = 0; t < 14;) { t += yield; if ((w += 1) % 6 === 0 || t >= 14) D.clock((DARK + (33.4 - DARK) * Math.min(1, t / 14)) % 24); } };
      if (!done(k)) while (!done(k) || !n()) {
        aim(k, W.name, { x, z }); now[k.id].note = W.note; yield* D.taken(spot(enid), W.take, 3.6);
        yield* D.aside(function* () { const p = beside(k, -1.9, 2.2); D.dress(state.build); D.clock(DARK); D.place(p[0], p[1], k.at[2]); D.show('stand'); yield* S.wait(0.2); }); night = true; yield* chat(enid, W.ask);
        if ((state.fishing?.rods.length ?? 0) < 2) { state.fishing.rods.push('featherlight'); state.fishing.rod = 'featherlight'; } openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, { x, z }); A.fishAt(D.me().x, D.me().z, true); S.say(how(k), 5);
        const n0 = n(); while (n() === n0 && !gone()) yield; if (n() === n0) { yield* dawn(); continue; }
        delete now[k.id]; chime(988); yield* S.wait(2.5); yield* chat(enid, W.done); grown(k, P); while (!gone()) yield; yield* dawn(); break;
      }
      yield* after(k, enid, W);
    },
  };
  const after = function* (k, F, W) { for (;;) { yield* D.taken(spot(F), W.back ?? W.take, 3); yield* chat(F, W.after); } };
  // Come back to it and look at what is on it: right by the tree, on foot or stopped beside it. The first time it comes up as you look.
  const pages = function* (at, P) {
    for (;;) {
      const on = () => P.fresh ?? list.filter(k => k.at.join() === at.join() && done(k)).at(-1); yield* D.taken(() => on() ? { x: at[0], z: at[1] } : null, KEEP.look, 1.9); const k = on(), T = P.T;
      if (P.fresh) { P.fresh = null; delete now[k.id]; T.grow(0.5); for (let t = 0, n = 0; t < 1.5;) { t += yield; T.grow(0.5 + 0.5 * Math.min(1, t / 1.5)); if (t > n * 0.2 && n < 6) sound.tone({ type: 'sine', freq: [523, 659, 784, 880, 1047, 1319][n++], len: 0.4, vol: 0.05 }); } P.size(); yield* S.wait(0.5); }
      window.treeView?.things(k.tree, k.skill); yield; while (window.treeView?.isOpen()) yield;
    }
  };
  for (;;) { for (const k of list) if (!going.has(k.id) && k.open(more)) { going.add(k.id); const first = !trees.has(k.at.join()), P = plant(k); if (first) S.par(pages(k.at, P)); S.par(RUN[k.id](k, KEEP[k.id], P)); } yield* S.wait(1); }
}
