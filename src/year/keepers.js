// Where the small trees grow in Story mode, and who looks after them (sidelist.js KEEPERS; docs/skill-tree.md, "Places and people"). Finn, 2026-12-28: "in the story there are people who teach you all these? maybe? or you
// unlock them? maybe places to go on the map to unpack skills could be cool". Each beside whatever free stretch the story is in (sides.js besides). You stop, they do it, you do it with them, and the tree there opens with that one
// lit. It grows with every other you light, and its page can be looked at there from then on. What is done is what is lit (state.things): nothing more is kept.
import * as THREE from 'three';
import { solid } from '../second/solid.js';
import { buildBike, buildRagdoll, poseRagdoll } from '../bikeMesh.js';
import { startCrash, stepCrash, bikeFrame, joint } from '../ragdoll.js';
import { openTree, isOpen, lit, litCount, treeOf } from '../thingtrees.js';
import { MAP_ID } from '../maps.js';
import { label } from '../pad.js';
import * as world from '../world.js';
import { PEOPLE } from './kit.js';
import { sapling } from './sprout.js';
import { KEEPERS } from './sidelist.js';
import { KEEP } from './words.js';

const PI = Math.PI, TALL = 2.1, MORE = 0.22;      // how big it is with one lit, and how much bigger for each more (guesses)

export function* keepers(D, H) {
  const { S, b, state, sound, height, V, input } = D, { c, now, who, spot, chat, far, stand, keep, hush, chime, tween } = H, list = KEEPERS[MAP_ID] ?? [], going = new Set(), trees = new Map();
  const has = (t, q) => isOpen(state, t) && lit(state, treeOf(t), q), more = { ...c, get part() { return c.part; }, get step() { return c.step; }, lit: has, tree: t => isOpen(state, t) };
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
  const grown = (k, P) => { openTree(state, k.tree, k.skill); keep(); P.fresh = k; now[k.id] = { group: KEEP.group, title: KEEP.see, at: { x: k.at[0], z: k.at[1] }, note: treeOf(k.tree).skills.find(q => q.id === k.skill).name }; };
  const beside = (k, a, d) => [k.at[0] + Math.sin(k.at[2] + a) * d, k.at[1] + Math.cos(k.at[2] + a) * d];
  const keeper = k => who(k.who, [...beside(k, 0.6, 1.2), k.at[2]]), aim = (k, title, at) => { now[k.id] = { group: KEEP.group, title, at, note: how(k) }; };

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
      if (!has(k.tree, k.skill)) {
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
      if (list.some(q => q.id === 'hop' && !has(q.tree, q.skill))) return; yield* after(k, dot, W);
    },
    // ---- And hops again off nothing at all. ----
    *hop(k, W, P) {
      const dot = keeper(k); if (has(k.tree, k.skill)) return;
      aim(k, W.name, { x: k.at[0], z: k.at[1] }); now[k.id].note = W.note; yield* D.taken(spot(dot), W.take, 3.6); yield* chat(dot, W.ask); openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, null); S.say(how(k), 5);
      const M = window.bikeMagic; let nag = 0; while (!(M?.used && riding())) { nag += yield; if (nag > 25) { nag = 0; S.say(how(k), 4); } } while (!b.grounded) yield;
      delete now[k.id]; chime(988); yield* S.wait(0.6); yield* chat(dot, W.done); grown(k, P); yield* after(k, dot, W);
    },
    // ---- By Finn's trough. Nobody is there but the two of you. ----
    *catch(k, W, P) {
      if (has(k.tree, k.skill)) return; const at = { x: k.at[0], z: k.at[1] };
      aim(k, W.name, at); now[k.id].note = W.note; yield* D.taken(at, W.take, 3); yield* chat(null, W.ask); ((state.horse ??= { rides: 0, far: 0, flips: 0, wall: 0, shoes: {}, hoists: {} }).can ??= {}).trick = 1; openTree(state, k.tree, k.skill); keep(); aim(k, W.goal, null);      // (can: so the card that tells it in Explore doesn't come up)
      S.say(W.goal + '.', 4); const n = () => state.horse?.caught ?? 0, n0 = n(); let nag = 0;
      while (n() === n0) { nag += yield; if (nag > 6 && nag < 7 && !riding()) { nag = 7; S.say(how(k), 5); } if (nag > 30) nag = 0; }
      delete now[k.id]; chime(988); yield* S.wait(3); yield* hush(); yield* chat(null, W.done); grown(k, P);
    },
  };
  const after = function* (k, F, W) { for (;;) { yield* D.taken(spot(F), W.take, 3); yield* chat(F, W.after); } };
  // Come back to it and look at what is on it: right by the tree, on foot or stopped beside it. The first time it comes up as you look.
  const pages = function* (at, P) {
    for (;;) {
      const on = () => P.fresh ?? list.filter(k => k.at.join() === at.join() && has(k.tree, k.skill)).at(-1); yield* D.taken(() => on() ? { x: at[0], z: at[1] } : null, KEEP.look, 1.9); const k = on(), T = P.T;
      if (P.fresh) { P.fresh = null; delete now[k.id]; T.grow(0.5); for (let t = 0, n = 0; t < 1.5;) { t += yield; T.grow(0.5 + 0.5 * Math.min(1, t / 1.5)); if (t > n * 0.2 && n < 6) sound.tone({ type: 'sine', freq: [523, 659, 784, 880, 1047, 1319][n++], len: 0.4, vol: 0.05 }); } P.size(); yield* S.wait(0.5); }
      window.treeView?.things(k.tree, k.skill); yield; while (window.treeView?.isOpen()) yield;
    }
  };
  for (;;) { for (const k of list) if (!going.has(k.id) && k.open(more)) { going.add(k.id); const first = !trees.has(k.at.join()), P = plant(k); if (first) S.par(pages(k.at, P)); S.par(RUN[k.id](k, KEEP[k.id], P)); } yield* S.wait(1); }
}
