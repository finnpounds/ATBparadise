// The shops and makers' sheds of trade.js put up and working: the buildings (tradeMesh.js), who is behind the counter, what is for sale on the walls and by the door as the real parts and bikes, the machines, and a
// thing being made for you. main.js makes one where there are any, and talks to whoever is at the counter as it does in every other shop (WORKSHOPS). docs/trade.md.
import * as THREE from 'three';
import * as world from './world.js';
import { drawTrade, SHOWN } from './tradeMesh.js';
import { RING } from './tradeLooks.js';
import { TRADE, place } from './trade.js';
import { SHEDS, madeHere } from './making.js';
import { PARTS } from './catalogue.js';
import { shelf, forkRack, restock } from './economy.js';
import { bikes } from './completes.js';
import { person, live, act } from './peopleMesh.js';
import { partModel, buildItem } from './itemMesh.js';
import { barMesh } from './localMesh.js';
import { stillSteps } from './partMesh.js';
import { bikeInSteps } from './bikeMesh.js';

const NEAR = 75, FAR = 100, partOf = (slot, id) => PARTS[slot].find(p => p.id === id);
// A part as it hangs on a peg: turned to face out, no bigger than its peg has room for and no smaller than can be seen from the door.
const FLAT = { cargo: 0.5, tyres: 0.5, bars: 0.62 };
function hung(slot, part, size) {
  const m = size && slot === 'bars' ? barMesh(part) : partModel(slot, part); if (size && slot === 'tyres') m.traverse(o => { if (o.rotation.order === 'YXZ') o.rotation.y = 0; });      // flat to the wall: a tile turns it to show the tread
  const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), big = Math.max(s.x, s.y, s.z) || 1, g = new THREE.Group(), n = new THREE.Group();
  if (s.x < s.z * 0.6) n.rotation.y = Math.PI / 2; m.position.sub(c); n.add(m); g.add(n); g.scale.setScalar((size ?? Math.min(FLAT[slot] ?? 0.44, Math.max(0.3, big * 1.6))) / big); g.userData.tall = s.y * g.scale.x / 2; g.userData.deep = (n.rotation.y ? s.x : s.z) * g.scale.x / 2;
  return g;
}
const drop = g => { g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); };

// d: { scene, state, mirror, toast, card(name, words), sound, you() }
export function createTrading(d) {
  const { scene, state } = d, bare = (x, z) => world.height(x, z, false);
  const all = TRADE.map(P => { const T = drawTrade(P, bare); T.g.traverse(o => { if (o.isMesh && !o.userData.noMirror) o.layers.enable(d.mirror); }); scene.add(T.g); return { P, ...T, me: null, stock: null, job: null, met: false, talks: 0, on: null }; });
  let t = 0, was = { night: -1, snow: -1 };

  // ---- What is for sale, hung up: a few at a time, so no frame carries it all ----
  const stamp = () => `${restock(state)}|${state.bought.length}`;
  function* dress(q) {
    const { P } = q, S = SHOWN[P.look], g = new THREE.Group(), walls = new THREE.Group(); g.add(walls); g.position.set(P.x, P.y, P.z); g.rotation.y = P.a;
    // Every kind of thing gets a peg before any gets a second; racks and bags go along the shelf at the bottom.
    const goods = P.kind === 'maker' ? madeHere(P.shop, state) : [...shelf(P.shop, state), ...forkRack(P.shop, state)], of = {}; for (const o of S.pegs.length ? goods : []) if (o.slot !== 'frame' && o.slot !== 'spokes') (of[o.slot] ??= []).push(o);
    // Some shops keep one kind of thing in one place (townLooks.js).
    for (const [slot, pegs] of Object.entries(S.of ?? {})) for (const [u, y, v, yaw] of pegs) { const o = of[slot]?.shift(); if (!o) break; const m = hung(slot, partOf(slot, o.id), S.size[slot]); m.position.set(u + Math.sin(yaw) * m.userData.deep, y, v + Math.cos(yaw) * m.userData.deep); m.rotation.y = yaw; walls.add(m); yield; }
    const low = of.cargo ?? []; delete of.cargo; const rest = []; for (let i = 0; Object.values(of).some(l => l[i]); i++) for (const l of Object.values(of)) if (l[i]) rest.push(l[i]);
    for (const [u, y, v, yaw] of S.pegs) {
      const o = y < 1 ? low.shift() ?? rest.shift() : rest.shift(); if (!o) continue;
      const m = hung(o.slot, partOf(o.slot, o.id), S.size?.[o.slot]); m.position.set(u + Math.sin(yaw) * m.userData.deep, y < 1 ? y + m.userData.tall : y, v + Math.cos(yaw) * m.userData.deep); m.rotation.y = yaw; walls.add(m); yield;
    }
    // The frames hang from the roof, in a row.
    const hang = (S.frames ?? []).length ? goods.filter(o => o.slot === 'frame') : [];
    for (const [i, o] of hang.entries()) { const at = S.frames[i]; if (!at) break; const m = buildItem('frame', partOf('frame', o.id)); if (m.children[0]) m.children[0].rotation.z = 0; m.position.set(at[0], at[2] ?? 2.35, at[1]); m.rotation.y = 0.5; walls.add(m); yield; }
    yield* stillSteps(walls, true);
    for (const [i, o] of (S.bikes.length ? bikes(P.shop, state) : []).entries()) { const at = S.bikes[i]; if (!at) break; yield; const b = yield* bikeInSteps(o.build, { rider: false, lite: true }); b.rotation.z = 0.08; const s = new THREE.Group(); s.position.set(at[0], 0, at[1]); s.rotation.y = at[2]; s.add(b); yield* stillSteps(s, true); g.add(s); }
    g.traverse(o => { if (o.isMesh) { o.castShadow = false; } });
    return g;
  }

  // ---- Something being made for you, from one machine to the next, plain metal until it has been in the dye ----
  const LONG = 2.6;                                          // seconds at each
  function make(shop, o) {
    const q = all.find(a => a.P.shop === shop); if (!q) return; const W = SHEDS[q.P.by], part = partOf(o.slot, o.id), m = new THREE.Group(), raw = hung(o.slot, part), done = hung(o.slot, part), metal = new THREE.MeshLambertMaterial({ color: 0xb4b8bb });
    raw.traverse(k => { if (k.isMesh) k.material = metal; }); done.visible = false; m.add(raw, done); m.scale.setScalar(1.15); q.g.add(m);
    q.on = { m, raw, done, o, part, t: 0, at: -1, steps: W.steps };
  }
  function making(q, dt) {
    const N = q.on, S = SHOWN[q.P.look].steps, n = S.length; N.t += dt; const k = Math.min(n - 1, Math.floor(N.t / LONG)), f = N.t / LONG - k;
    if (k !== N.at) { N.at = k; if (N.steps[k]) d.toast(`${N.part.name}: ${N.steps[k]}`, 2.2); if (k === SHEDS[q.P.by].turns) { N.raw.visible = false; N.done.visible = true; } }
    const a = S[k], b = S[Math.min(n - 1, k + 1)], go = Math.max(0, Math.min(1, (f - 0.7) / 0.3)), s = go * go * (3 - 2 * go), dip = N.steps[k]?.includes('dye') && f < 0.7 ? Math.sin(f / 0.7 * Math.PI) : 0;
    if (dip > 0.9) { N.raw.visible = false; N.done.visible = true; }
    N.m.position.set(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + 0.35 * Math.sin(s * Math.PI) - 0.45 * dip, a[2] + (b[2] - a[2]) * s); N.m.rotation.y = k === n - 1 ? N.t * 1.2 : 0;
    if (N.t > LONG * (n - 1) + 2.4) { drop(N.m); q.on = null; q.talks = t + 3; if (q.me) act(q.me, 'give'); d.sound.pickup?.(); d.card(N.part.name, 'Made for you, and it’s in your parts. Your initials are inside, where nobody looks.'); }
  }

  const api = {
    all, make, nameOf: shop => all.find(q => q.P.shop === shop)?.P.keep?.name ?? null,
    light(n = null) { if (n === null) was.night = -1; else for (const q of all) q.g.userData.night(n); },
    // w: { eye, you, dark, snow(x, z) }
    frame(dt, w) {
      t += dt; const night = Math.round(w.dark * 20) / 20;
      for (const q of all) {
        const { P } = q, far = Math.hypot(w.eye.x - P.x, w.eye.z - P.z); q.g.visible = far < 520;
        if (night !== was.night) q.g.userData.night(night);
        const snow = Math.round(Math.min(1, w.snow(P.x, P.z)) * 10) / 10; if (snow !== q.snow) q.g.userData.snow(q.snow = snow);
        if (far < NEAR && !q.me) { const K = P.keep, [x, z] = place(P, ...P.keeper); q.me = person(K); q.me.layers.enable(d.mirror); scene.add(q.me); q.at = { x, z, y: P.y, a: P.a }; }
        if (far > FAR) { if (q.me) { drop(q.me); q.me = null; } if (q.stock) { drop(q.stock); q.stock = null; } q.job = null; continue; }
        if (far < NEAR && !q.job && (!q.stock || q.key !== stamp())) { q.job = dress(q); q.key = stamp(); }
        if (q.job) { const by = performance.now() + 4; let s; do s = q.job.next(); while (!s.done && performance.now() < by); if (s.done) { if (q.stock) drop(q.stock); scene.add(q.stock = s.value); q.job = null; } }
        if (P.look === 'belfry') { const n = Math.floor(t / RING); if (n !== q.rung) { if (q.rung != null) { const by = Math.hypot(w.you.x - P.x, w.you.z - P.z), vol = 0.16 * Math.max(0, 1 - by / 90) ** 2; if (vol > 0.002) for (const [f, k] of [[196, 1], [392, 0.5], [470, 0.35]]) d.sound.ting?.(f, vol * k); } q.rung = n; } q.hush = t % RING < 6 && t > RING; }   // they stop work to hear it
        for (const m of q.moves) { m.g.visible = far < 70; if (m.g.visible) m.tick(t); }
        if (q.on) making(q, dt);
        if (!q.me) continue;
        q.me.visible = !P.out;                  // out in front, for a story (year/lowjobs.js)
        const A = q.at, you = w.you, near = Math.hypot(you.x - A.x, you.z - A.z), want = { x: A.x, y: A.y, z: A.z, face: A.a, look: near < 7 ? [you.x, (you.y ?? A.y) + 1.55, you.z] : null, talk: t < q.talks };
        if (near > 4 && !q.on && !q.hush) { const a = t * 2; want.hands = [[-0.14, 1.12 + 0.015 * Math.sin(a), 0.32], [0.12 + 0.03 * Math.cos(a), 1.14, 0.33 + 0.03 * Math.sin(a)]]; }      // something small being wiped, or put together
        if (near < 6 && !q.met) { q.met = true; act(q.me, 'nod'); } else if (near > 16) q.met = false;
        live(q.me, dt, want);
      }
      was.night = night;
    },
    says(shop) { const q = all.find(a => a.P.shop === shop); if (q) q.talks = t + 3; },
  };
  return api;
}
