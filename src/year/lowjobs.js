// Old Chainstay's nine things to do in July in Story mode (docs/story-mode.md, "Any three of nine"): four out on the bed of the lake, five round Half Step and the hills. sides.js runs them and hands each what it has itself (H);
// every word is in lowwords.js. Everybody in them is having a lovely summer (Finn, 2026-12-28: "have the npc's love their days").
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { duck, rowboat, sail as cloth } from './lowthings.js';
import { letter } from '../momentThings.js';
import { SLACK, BASKETS } from '../slackline.js';
import { away } from './locals.js';
import { TRADE } from '../trade.js';
import { PARTS, why } from '../catalogue.js';
import * as world from '../world.js';

const PI = Math.PI, { height } = world, WOOD = 0x8a6640, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), HUES = [0xc8402f, 0xf0ece0, 0xe3b23c, 0x2f6f8f];
const level = (x, z) => world.WATERS[Math.max(0, world.waterAt(x, z))].y, onBike = D => D.me() === D.b, ball = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h), nearest = (q, G, far) => q.spots.filter((p, i) => !G.includes(i)).sort((a, b) => far(...a) - far(...b))[0];
const there = F => ({ x: F.want.x, z: F.want.z });

// ---- What people have dropped off the deck in nineteen years, for a museum with one fish in it. ----
const DROPPED = [
  () => [[C(0.05, 0.05, 1.1, 10), 0x4a4038, 0, 0.55, 0], [new THREE.TorusGeometry(0.42, 0.05, 7, 18, PI), 0x4a4038, 0, 0.45, 0, 0, 0, PI], [new THREE.TorusGeometry(0.1, 0.03, 6, 14), 0x4a4038, 0, 1.2, 0], [B(0.6, 0.06, 0.06), 0x5a4c40, 0, 0.95, 0]],
  () => [[C(0.11, 0.1, 0.42, 14), 0xe3b23c, 0, 0.3, 0], [ball(0.11).scale(1, 0.7, 1.9), 0xe3b23c, 0, 0.08, 0.1]],
  () => [[ball(0.2).scale(1, 0.85, 1), 0x4d7f8f, 0, 0.18, 0], [C(0.025, 0.05, 0.26, 8), 0x4d7f8f, 0.24, 0.24, 0, 0, 0, -0.8], [new THREE.TorusGeometry(0.11, 0.022, 6, 14), 0x4d7f8f, -0.22, 0.2, 0], [C(0.08, 0.1, 0.04, 14), 0x3b6472, 0, 0.36, 0], [ball(0.03), 0x3b6472, 0, 0.41, 0]],
  () => [[C(0.34, 0.06, 0.4, 20, 1), 0xd9a83a, 0, 0.75, 0], [new THREE.TorusGeometry(0.2, 0.06, 8, 20), 0xd9a83a, 0, 0.4, 0], [new THREE.TorusGeometry(0.15, 0.04, 8, 20), 0xc9983e, 0.1, 0.34, 0.09]],
  () => [[C(0.022, 0.024, 1.9, 9), 0xd9b27a, 0, 0.98, 0, 0.12], [B(0.17, 0.62, 0.028), 0xd9b27a, 0, 1.9, 0.115, 0.12], [B(0.1, 0.02, 0.034), 0x5a4030, 0, 1.9, 0.115, 0.12]],
];
export function* museum(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, stand, who, linger, spot } = H; away(D, 'Dorrit'); const dorrit = who('Dorrit', q.at), G = s.got ??= [], box = stand(solid([[B(0.9, 0.5, 0.6), WOOD, 0, 0.25, 0]]), q.at[0] - 1.2, q.at[1] + 0.3, 0.2);
  const made = q.spots.map(([x, z], i) => { const o = solid(DROPPED[i]()); if (G.includes(i)) { box.add(o); o.position.set(-0.3 + i * 0.15, 0.4, 0); o.scale.setScalar(0.6); } else { stand(o, x, z, i * 1.7, -0.06); o.rotation.z = 0.35; } return o; });
  yield* meet(q, W, dorrit);
  if (!s.done) {
    while (G.length < q.spots.length) {
      yield; made.forEach((o, i) => { if (G.includes(i) || far(...q.spots[i]) > 3) return; G.push(i); keep(); sound.clank(); H.chime(480 + 70 * G.length, 0.6); S.say(W.found[i], 2.6); box.add(o); o.position.set(-0.3 + i * 0.15, 0.4, 0); o.rotation.set(0, i, 0.1); o.scale.setScalar(0.6); });
      const n = nearest(q, G, far); if (n) aim(q, W.goal(G.length, q.spots.length), { x: n[0], z: n[1] });
    }
    aim(q, W.back, there(dorrit)); yield* D.taken(spot(dorrit), W.take, 4); yield* chat(dorrit, W.done); yield* finish(q, W);
  }
  yield* linger(dorrit, W);
}

// ---- Round the buoys, which are lying down. Junie knows the way. ----
const buoy = c => { const g = new THREE.Group(), b = solid([[C(0.34, 0.34, 0.5, 16), c, 0, 0.34, 0], [new THREE.ConeGeometry(0.34, 0.9, 16), 0xf0ece0, 0, 1.03, 0], [ball(0.09), 0xffd58a, 0, 1.5, 0], [new THREE.ConeGeometry(0.34, 0.3, 16).rotateX(PI), 0x3b3a2c, 0, -0.06, 0]]); b.rotation.z = 1.25; b.position.y = 0.32; g.add(b); return g; };
export function* buoys(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, stand, who, linger, spot, people } = H, bo = who('Bo', q.at), n = q.spots.length, junie = D.cyclist(people.Junie); junie.g.scale.setScalar(0.86);
  const marks = q.spots.map(([x, z], i) => { const a = new THREE.Group(); a.add(solid([[new THREE.ConeGeometry(0.4, 0.7, 4).rotateX(PI), 0xffd23f, 0, 2.6, 0]])); stand(buoy(i % 2 ? HUES[2] : HUES[0]), x, z, i * 2); stand(a, x, z); a.visible = false; return a; }), show = i => marks.forEach((m, j) => { m.visible = i === j; }), home = [q.at[0] + 2.6, q.at[1] - 1.5];
  // Her line: past each a little to the outside, and back to Bo.
  const mid = q.spots.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), line = () => D.spread([home, ...q.spots.map(([x, z]) => { const d = Math.hypot(x - mid[0], z - mid[1]) || 1; return [x + (x - mid[0]) / d * 2.4, z + (z - mid[1]) / d * 2.4]; }), [q.at[0] - 2, q.at[1] + 2]]), ready = () => { junie.go([home, [home[0], home[1] - 1]], { v: 0 }); junie.hold = true; }; ready();
  yield* meet(q, W, bo);
  while (!s.done) {
    aim(q, W.goal, { x: home[0], z: home[1] }); show(-1); yield* D.taken({ x: home[0], z: home[1] }, W.start, 5); for (const w of W.count) { S.say(w, 0.9); sound.tock?.(0.6); yield* S.wait(0.85); } sound.whistle?.(); junie.hold = false; junie.go(line(), { v: q.v }); let i = 0, t = 0;
    while (i < n || far(q.at[0], q.at[1]) > 6) { const dt = yield; t += dt; show(i); const p = q.spots[i] ?? q.at; aim(q, W.goal, { x: p[0], z: p[1] }); H.tally(`<b style="font-size:1.5em">${Math.min(i, n)} of ${n}</b>`); if (i < n && far(p[0], p[1]) < 6) { i++; sound.tone({ type: 'sine', freq: 440 * 2 ** (i / 6), len: 0.2, vol: 0.06 }); } if (junie.stopped && t > 5 || t > 150) break; }
    H.tally(); show(-1); const won = !(junie.stopped && t > 5) && t <= 150; junie.top = 3; if (won) { H.chime(784); yield* chat(bo, W.done(Math.round(t))); yield* finish(q, W); } else { yield* chat(bo, W.lost); ready(); }
  }
  ready(); yield* linger(bo, W);
}

// ---- Lottie's sail, on your bike, with four hundred yards of flat and a wind. ----
export function* sail(D, q, W, H) {
  const { S, sound, input } = D, { s, aim, finish, meet, chat, far, stand, who, linger } = H; away(D, 'Lottie'); const lottie = who('Lottie', q.at), [ex, ez] = q.end, [x0, z0] = q.at, L = Math.hypot(ex - x0, ez - z0), ux = (ex - x0) / L, uz = (ez - z0) / L, flag = new THREE.Group(); flag.add(solid([[C(0.04, 0.05, 4.2, 8), 0xf0ece0, 0, 2.1, 0], [B(1.5, 0.9, 0.03), 0xc8402f, 0.78, 3.7, 0], [B(1.5, 0.3, 0.035), 0xf0ece0, 0.78, 3.7, 0]])); stand(flag, ex, ez, Math.atan2(ux, uz) + PI / 2);
  const M = S.add(cloth()); M.visible = false; yield* meet(q, W, lottie);
  while (!s.done) {
    aim(q, W.name, { x: x0 + ux * 4, z: z0 + uz * 4 }); yield* D.taken(() => onBike(D) ? { x: x0 + ux * 4, z: z0 + uz * 4 } : null, W.start, 7); M.visible = true; S.say(W.go, 3); sound.whoosh?.(); aim(q, W.goal, { x: ex, z: ez }); let t = 0, top = 0, fill = 0, gone = false;
    while (far(ex, ez) > 9) {
      const dt = Math.min(0.05, yield), b = D.b; t += dt; if (!onBike(D) || far(x0, z0) > L + 90 || t > 120) { gone = true; break; }
      // The wind goes straight at the flag. Off it, there is less in the sail, and none side on.
      const s1 = Math.sin(b.heading), c1 = Math.cos(b.heading), run = clamp(s1 * ux + c1 * uz), v = Math.hypot(b.vx, b.vz), pull = Math.max(0, 14.5 - v) * 0.34 * run * run; if (b.grounded) { b.vx += s1 * pull * dt; b.vz += c1 * pull * dt; } top = Math.max(top, v); fill += (run * clamp(v / 8 + 0.4) - fill) * Math.min(1, dt * 3);
      M.position.set(b.x, b.y, b.z); M.rotation.set(0, b.heading, -(b.lean ?? 0) * 0.8, 'YXZ'); M.fill(fill + 0.06 * Math.sin(t * 9) * fill); if (Math.random() < dt * 2 * fill) sound.tone({ noise: true, freq: 420, len: 0.3, vol: 0.03 * fill }); if (v > 11) input.rumble?.(0.06, 0.1, 40);
    }
    if (gone) { M.visible = false; S.say(W.off, 3); yield* S.wait(2); continue; }
    H.chime(660); s.top = top; yield* chat(null, W.done(D.fast?.(top) ?? Math.round(top * 2.237))); yield* H.tween(0.8, k => { const b = D.b; M.position.set(b.x, b.y, b.z); M.rotation.y = b.heading; M.fill(1 - k); }); M.visible = false; yield* finish(q, W);
  }
  yield* linger(lottie, W);
}

// ---- The post. The baskets are thirteen feet up now, and nobody has told the post. ----
export function* ups(D, q, W, H) {
  const { S, V, sound } = D, { s, aim, finish, meet, chat, keep, who, linger, spot, far } = H; away(D, 'Vesna'); const vesna = who('Vesna', q.at), G = s.got ??= [], up = BASKETS.map(b => { const [x, z] = SLACK.at(b.u, b.v); return V(x, SLACK.y + b.up, z); });
  // Where each is thrown from: the nearest bit of the lake bed with no deck over it, so that it goes up past the edge and not through the boards.
  const from = up.map(p => { for (let d = 0.5; d < 14; d += 0.5) for (let a = 0; a < 16; a++) { const x = p.x + d * Math.sin(a * PI / 8), z = p.z + d * Math.cos(a * PI / 8); if (world.surfaceAt(x, z) !== 'water' && [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].every(([u, v]) => height(x + u, z + v) < SLACK.y - 2)) return { x, z }; } return p; });
  const marks = up.map((p, i) => { const m = S.add(solid([[new THREE.ConeGeometry(0.3, 0.6, 4), 0xffd23f, 0, 0, 0]], false)); m.position.set(from[i].x, height(from[i].x, from[i].z) + 2.7, from[i].z); void p; m.visible = false; m.i = i; return m; });
  yield* meet(q, W, vesna);
  if (!s.done) {
    const near = () => from.map((p, i) => [p, i]).filter(([, i]) => !G.includes(i)).sort((a, b) => far(a[0].x, a[0].z) - far(b[0].x, b[0].z))[0];
    const send = function* (i) { const e = S.add(letter().root), m = D.me(), a = V(m.x, m.y + 1.4, m.z), to = up[i].clone().add(V(0, 0.15, 0)); e.scale.setScalar(3.5); sound.page(); yield* H.tween(0.75, k => { e.position.lerpVectors(a, to, k); e.position.y += (1.5 + 0.2 * BASKETS[i].up) * Math.sin(Math.min(1, k * 1.05) * PI); e.rotation.set(k * 9, k * 7, 0); }); S.drop(e); sound.tock?.(0.8); H.chime(520 + 60 * G.length, 0.7); };
    const off = D.offer(() => near()?.[0] ?? null, W.throw, () => { const [, i] = near(); G.push(i); keep(); marks[i].visible = false; S.par(send(i)); S.say(W.to[i], 2); if (G.length === up.length) off(); }, 4.5, 9);
    while (G.length < up.length) { yield; const n = near(); if (n) aim(q, W.goal(G.length, up.length), { x: n[0].x, z: n[0].z }); for (const m of marks) { m.visible = !G.includes(m.i); m.rotation.y += 0.03; } }
    yield* S.wait(1.4); aim(q, W.back, there(vesna)); yield* D.taken(spot(vesna), W.take, 4); yield* chat(vesna, W.done); yield* finish(q, W);
  }
  yield* linger(vesna, W);
}

// ---- A duck, and seven behind her, walking to water. They will follow anybody who isn't in a hurry. ----
export function* ducks(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far } = H, [ex, ez] = q.end, all = Array.from({ length: 8 }, (_, i) => { const o = S.add(duck(i > 0)); return o; }), trail = []; let [x, z] = s.done ? [ex, ez + 7] : q.at, h = q.at[2], t = 0; for (let i = 0; i < 90; i++) trail.push([x - Math.sin(h) * i * 0.1, z - Math.cos(h) * i * 0.1, h]);
  const quack = (f = 1, v = 0.05) => { for (const at of [0, 0.16]) sound.tone({ type: 'sawtooth', freq: 420 * f, to: 300 * f, len: 0.1, vol: v, at }); };
  const wet = (u, v) => world.surfaceAt(u, v) === 'water', lay = v => all.forEach((o, i) => { const p = trail[Math.min(trail.length - 1, i ? 4 + i * 4 : 0)], w = wet(p[0], p[1]); o.position.set(p[0], w ? level(p[0], p[1]) : height(p[0], p[1]), p[1]); o.rotation.set(0, p[2], w ? 0 : 0.16 * clamp(v) * Math.sin(t * 13 + i * 1.9)); });
  const step = (dt, X, Z, top) => { t += dt; const d = Math.hypot(X - x, Z - z), v = Math.min(top, d * 1.4); h += D.wrap(Math.atan2(X - x, Z - z) - h) * Math.min(1, dt * 4); if (d > 0.3) { x += Math.sin(h) * v * dt; z += Math.cos(h) * v * dt; if (Math.hypot(x - trail[0][0], z - trail[0][1]) > 0.1) { trail.unshift([x, z, h]); trail.length = 90; } } lay(v); return v; };
  lay(0); const lead = { want: { x, z }, g: { visible: true } };
  if (!s.done) {
    if (!s.told) S.par((function* () { while (!s.told) { step(yield, q.at[0], q.at[1], 0); } })()); yield* meet(q, { ...W, ask: W.ask }, { ...lead, see() {} }); quack(); let lost = 0, said = 0;
    while (Math.hypot(x - ex, z - ez) > 3.4) { const dt = yield, m = D.me(), d = far(x, z), v = Math.hypot(m.vx ?? 0, m.vz ?? 0), fast = v > 4.2 && d < 14; lost = fast ? Math.min(1.5, lost + dt) : Math.max(0, lost - dt * 0.6); const go = d < 15 && d > 2.2 && lost < 0.7; if (far(ex, ez) < 6 && d < 16) step(dt, ex, ez, 1.9); else if (go) step(dt, m.x, m.z, 3.2); else step(dt, x, z, 0); aim(q, W.goal, d < 18 ? { x: ex, z: ez } : { x, z }); if (Math.random() < dt * 0.5) quack(1.8, 0.02); if (said <= 0 && d < 45 && (lost >= 0.7 || d > 20)) { said = 9; quack(1, 0.07); S.say(lost >= 0.7 ? W.fast : W.wait, 2.6); } said -= dt; }
    for (let u = 0, i = 0; u < 7;) { const dt = yield; u += dt; step(dt, ex + (q.out[0] - ex) * clamp(u / 5), ez + (q.out[1] - ez) * clamp(u / 5), 2); if (u > i * 0.55 + 1 && i < 8) { i++; sound.dip?.(0, 6, 0.2); H.chime(700 + 60 * i, 0.4, 0.04); } }
    yield* chat(null, W.done); yield* finish(q, W);
  }
  for (let u = 0; ;) { const dt = yield; u += dt * 0.22; step(dt, q.out[0] + 3 * Math.sin(u), q.out[1] + 1.6 * Math.cos(u), 0.8); }
}

// ---- The last of January, out of Hob's ice house, to a shop that wants it cold. It is smaller all the way. ----
export function* ice(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, stand, who, linger, spot } = H; away(D, 'Hob'); away(D, 'Olive'); const hob = who('Hob', q.at), olive = who('Olive', q.end), [x, z, f] = q.at, bx = x + Math.cos(f) * 3.2, bz = z - Math.sin(f) * 3.2;
  stand(solid([[B(3, 1.7, 2.6), 0x8a7a5a, 0, 0.85, 0], [B(3.3, 0.1, 1.9), 0x6f8a45, 0, 2.05, 0.72, 0.55], [B(3.3, 0.1, 1.9), 0x7a9650, 0, 2.05, -0.72, -0.55], [B(0.9, 1.4, 0.06), 0x4e3526, 0, 0.72, 1.31], ...[-0.9, 0.9].map(a => [B(0.62, 0.42, 0.42), 0xcfe8ee, a, 0.21, 1.75])]), bx, bz, f); const block = S.add(new THREE.Mesh(B(0.5, 0.36, 0.36), new THREE.MeshLambertMaterial({ color: 0xcfeaf2, emissive: 0x1a3a44, transparent: true, opacity: 0.86 }))); block.castShadow = true; block.visible = false;
  yield* meet(q, W, hob);
  while (!s.done) {
    if (s.told > 1) { aim(q, W.more, there(hob)); yield* D.taken(spot(hob), W.load, 4); } s.told = 2; let k = 1, drip = 0, warned = false; block.visible = true; aim(q, W.goal, { x: q.end[0], z: q.end[1] });
    while ((far(q.end[0], q.end[1]) > 5 || !onBike(D)) && k > 0.14) { const dt = yield, b = D.b; k -= dt * q.melt; const g = 0.35 + 0.65 * k; block.scale.setScalar(g); block.position.set(b.x - Math.sin(b.heading) * 0.62, b.y + 0.84 + 0.18 * g, b.z - Math.cos(b.heading) * 0.62); block.rotation.y = b.heading; H.tally(`${W.name2}<br><b style="font-size:1.5em">${Math.round(k * 100)}%</b>`); if ((drip -= dt) < 0) { drip = 0.8 + 0.8 * Math.random(); sound.dip?.(0, 2, 0); } if (!warned && k < 0.55) { warned = true; S.say(W.drip, 2.5); } }
    H.tally(); if (k <= 0.14) { block.visible = false; S.say(W.gone, 3); yield* S.wait(2); continue; }
    block.visible = false; { const c = S.add(block.clone()); c.visible = true; c.position.set(olive.want.x + 0.7, height(olive.want.x + 0.7, olive.want.z + 0.4) + 0.2, olive.want.z + 0.4); } yield* chat(olive, W.done(Math.round(k * 100))); yield* finish(q, W);
  }
  yield* linger(hob, W);
}

// ---- Three covered bridges, and who sleeps in each. ----
const owl = () => { const g = new THREE.Group(), lids = solid([-1, 1].map(k => [ball(0.056).scale(1, 1, 0.5), 0x7a6248, k * 0.07, 0.34, 0.125]), false); g.add(solid([[ball(0.17).scale(1, 1.35, 0.9), 0x7a6248, 0, 0.2, 0], [ball(0.12).scale(1, 1.3, 0.6), 0xcdb894, 0, 0.17, 0.085], ...[-1, 1].flatMap(k => [[ball(0.05).scale(1, 1, 0.4), 0xffd23f, k * 0.07, 0.34, 0.125], [ball(0.024).scale(1, 1, 0.4), 0x16181a, k * 0.07, 0.34, 0.15], [new THREE.ConeGeometry(0.04, 0.1, 5), 0x7a6248, k * 0.1, 0.46, 0.05]]), [new THREE.ConeGeometry(0.022, 0.05, 5).rotateX(PI / 2 + 0.5), 0x3a3f44, 0, 0.29, 0.16]]), lids); g.lids = lids; return g; };
export function* owls(D, q, W, H) {
  const { S, sound } = D, { s, aim, finish, meet, chat, far, keep, who, linger, spot } = H; away(D, 'Ottoline'); const ott = who('Ottoline', q.at), G = s.got ??= [], B3 = q.bridges.map(n => world.BRIDGES.find(b => b.name === n)), birds = B3.map(b => { const o = S.add(owl()); const e = b.w / 2 - 0.55; o.scale.setScalar(1.7); o.position.set((b.a[0] + b.b[0]) / 2 + Math.cos(b.heading) * e, (b.ya + b.yb) / 2 + 1.75, (b.a[1] + b.b[1]) / 2 - Math.sin(b.heading) * e); const p = S.add(solid([[B(0.1, 0.1, 1.1), 0x5a4634, 0, 0, 0], [B(0.08, 1.75, 0.08), 0x5a4634, 0, -0.88, 0]])); p.position.copy(o.position).y -= 0.05; p.rotation.y = b.heading; return o; }), mid = b => ({ x: (b.a[0] + b.b[0]) / 2, z: (b.a[1] + b.b[1]) / 2 });
  S.par((function* () { let t = 0; for (;;) { t += yield; const m = D.me(); birds.forEach((o, i) => { o.scale.y = 1.7 * (1 + 0.02 * Math.sin(t * 1.4 + i)); o.rotation.y = o.awake ? Math.atan2(m.x - o.position.x, m.z - o.position.z) : B3[i].heading - PI / 2; }); } })());
  yield* meet(q, W, ott);
  if (!s.done) {
    let on = null, was = 0, loud = 0;
    while (G.length < B3.length) {
      const dt = yield, m = D.me(), n = B3.map((b, i) => [b, i]).filter(([, i]) => !G.includes(i)).sort((a, c) => far(mid(a[0]).x, mid(a[0]).z) - far(mid(c[0]).x, mid(c[0]).z))[0]; if (!n) break; aim(q, W.goal(G.length, B3.length), mid(n[0]));
      // How far through it you are, and whether you are under its roof at all.
      const [b, i] = n, sx = Math.sin(b.heading), cz = Math.cos(b.heading), a = (m.x - b.a[0]) * sx + (m.z - b.a[1]) * cz, c = Math.abs((m.x - b.a[0]) * cz - (m.z - b.a[1]) * sx), in_ = a > 0 && a < b.len && c < b.w / 2;
      if (in_) { if (on !== i) { on = i; was = a; loud = 0; } const v = Math.hypot(m.vx ?? 0, m.vz ?? 0); loud = clamp(loud + (v > 3.3 ? (v - 3.3) * 0.5 : -0.35) * dt); H.tally(`${W.hush}<br><b style="font-size:1.5em">${loud > 0.66 ? '👁 👁' : loud > 0.25 ? '– 👁' : '– –'}</b>`); birds[i].lids.visible = loud < 0.66; if (loud >= 1) { birds[i].awake = true; birds[i].lids.visible = false; for (const at of [0, 0.32, 0.5]) sound.tone({ type: 'sine', freq: 340, to: 300, len: at ? 0.4 : 0.22, vol: 0.09, at }); S.say(W.who, 2.4); H.tally(); while (Math.hypot(D.me().x - mid(b).x, D.me().z - mid(b).z) < b.len / 2 + 5) yield; birds[i].awake = false; birds[i].lids.visible = true; on = null; } }
      else if (on !== null) { const o = on; on = null; H.tally(); if (Math.abs(a - was) > b.len * 0.7) { G.push(o); keep(); H.chime(392 + 60 * G.length, 1.2, 0.05); S.say(W.past[G.length - 1], 2.4); } }
    }
    H.tally(); aim(q, W.back, there(ott)); yield* D.taken(spot(ott), W.take, 4); yield* chat(ott, W.done); yield* finish(q, W);
  }
  yield* linger(ott, W);
}

// ---- A boat on a lawn, a horse, and a rope. ----
export function* tow(D, q, W, H) {
  const { S, V, sound } = D, { s, aim, finish, meet, chat, far, who, linger, spot } = H; away(D, 'Vern'); const vern = who('Vern', q.at), R = window.horseback, stock = window.livestock, boat = S.add(rowboat(0x8fb4c8, 0xf0ece0)), [bx, bz, bh] = s.done ? q.moored : q.boat; if (!stock?.keep) return;
  let x = bx, z = bz, h = bh; const lay = up => { const y = up ?? height(x, z), e = 1.2; boat.position.set(x, y + 0.02, z); boat.rotation.set(up ? 0 : -Math.atan2(height(x + Math.sin(h) * e, z + Math.cos(h) * e) - height(x - Math.sin(h) * e, z - Math.cos(h) * e), 2 * e), h, up ? 0 : 0.1, 'YXZ'); }; const sea = level(q.moored[0], q.moored[1]); lay(s.done ? sea - 0.16 : undefined); const horse = s.done ? null : stock.keep('Biscuit', 'grey', ...q.horse); S.later(() => { if (horse) { if (R.on()) R.stop(true); stock.away(horse); } });
  yield* meet(q, W, vern);
  if (!s.done) {
    const rope = S.add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), new THREE.MeshLambertMaterial({ color: 0xc9ac74 }))); rope.visible = false; let tied = false, grind = 0; const [ex, ez] = q.end, up = V(0, 1, 0);
    while (Math.hypot(x - ex, z - ez) > 4.5) {
      const dt = yield; if (!tied) { if (!R.on()) aim(q, W.mount, { x: horse.x, z: horse.z }); else { aim(q, W.hitch, { x, z }); if (far(x, z) < 5) { tied = true; sound.tock?.(0.7); S.say(W.go, 2.5); } } continue; }
      const m = D.me(), a = V(m.x, m.y + 1.0, m.z); aim(q, W.goal, { x: ex, z: ez }); if (!R.on()) { tied = false; rope.visible = false; continue; }
      const nose = V(x + Math.sin(h) * 1.9, height(x, z) + 0.5, z + Math.cos(h) * 1.9), dx = m.x - nose.x, dz = m.z - nose.z, d = Math.hypot(dx, dz), L = 4.2; if (d > 26) { tied = false; rope.visible = false; S.say(W.slip, 2.5); continue; }
      if (d > L) { const pull = Math.min(d - L, 9 * dt); h += D.wrap(Math.atan2(dx, dz) - h) * Math.min(1, pull * 0.7); x += dx / d * pull; z += dz / d * pull; lay(); if ((grind -= pull) < 0) { grind = 1.1; sound.tone({ noise: true, freq: 240, len: 0.35, vol: 0.05 }); } }
      rope.visible = true; const b = V(x + Math.sin(h) * 1.9, boat.position.y + 0.5, z + Math.cos(h) * 1.9); rope.position.copy(a).lerp(b, 0.5); rope.scale.y = a.distanceTo(b); rope.quaternion.setFromUnitVectors(up, b.sub(a).normalize());
    }
    rope.visible = false; const x0 = x, z0 = z, h0 = h, y0 = height(x, z), [u, v, w] = q.moored; sound.whoosh?.(); yield* H.tween(2.2, k => { x = x0 + (u - x0) * k; z = z0 + (v - z0) * k; h = h0 + D.wrap(w - h0) * k; lay(y0 + (sea - 0.16 - y0) * Math.min(1, k * 1.5)); }); sound.dip?.(0, 3, 0.8); S.par((function* () { for (let t = 0; ;) { t += yield; boat.position.y = sea - 0.16 + 0.03 * Math.sin(t * 1.6); boat.rotation.z = 0.04 * Math.sin(t * 1.2); } })()); yield* S.wait(0.8); yield* S.line(W.floats); aim(q, W.back, there(vern)); yield* D.taken(spot(vern), W.take, 5); yield* chat(vern, W.done); yield* finish(q, W);
  }
  yield* linger(vern, W);
}

// ---- Apiary, where forty hubs run on one bench: Bertil hears what is wrong with yours as you coast by, and you ride off on one of his. ----
const HUB = 'chris-king-classic-brass', LISTEN = 2.2;      // seconds of coasting he needs
export function* hub(D, q, W, H) {
  const { S, sound, state } = D, { s, aim, finish, meet, chat, far, who, linger } = H, P = TRADE.find(p => p.id === 'apiary'); if (!P) return;
  const bertil = who('Bertil', q.at, {}, P.keep); P.out = true; S.later(() => { P.out = false; });
  yield* meet(q, W, bertil);
  // Past him with your legs still. sing: what your back wheel sounds like meanwhile.
  const coast = function* (goal, sing) {
    aim(q, goal, there(bertil)); let t = 0, beat = 0, told = 0;
    while (t < LISTEN) {
      const dt = Math.min(0.05, yield), b = D.b, v = Math.hypot(b.vx, b.vz); told -= dt;
      if (!onBike(D) || far(q.at[0], q.at[1]) > 26 || v < 1.6) { t = 0; continue; }
      if (b.pedalling) { if (t > 0.7 && told < 0) { S.say(W.pedal, 1.8); told = 6; } t = 0; continue; }
      if (t === 0 && told < 0) { S.say(W.near, 1.4); told = 6; } t += dt; if ((beat -= dt) < 0) beat = sing(v, t / LISTEN);
    }
  };
  if (!s.done) {
    yield* coast(W.goal, () => { sound.tone({ type: 'triangle', freq: 1500, to: 1150, len: 0.09, vol: 0.05 }); return 0.34; }); yield* chat(bertil, W.sand);
    yield* S.cut(() => { (state.owned.hubs ??= {})[HUB] = 1; if (!why('hubs', PARTS.hubs.find(p => p.id === HUB), state.build)) { state.build.hubs = HUB; D.host.refit(); } D.place(q.at[0] - 9, q.at[1] - 3, PI / 2); }, 0.9); S.say(W.fitted, 2.6); yield* S.wait(1.2);
    yield* coast(W.again, (v, k) => { for (const f of [196, 294]) sound.tone({ type: 'sine', freq: f * (1 + 0.12 * k), len: 0.5, vol: 0.05 }); return 0.22; }); H.chime(588); yield* chat(bertil, W.done); yield* finish(q, W);
  }
  yield* linger(bertil, W);
}

// ---- The Blue Hole is as deep as it ever was. In, off the high side. ----
export function* quarry(D, q, W, H) {
  const { S } = D, { s, aim, finish, meet, chat, who, linger, far, stand } = H; away(D, 'Zelda'); const zelda = who('Zelda', q.at), [ex, ez] = q.end, top = level(q.mid[0], q.mid[1]); { const g = solid([[B(1.8, 0.1, 5), 0xb98f5a, 0, 0.12, 0], ...[-1, 1].map(k => [B(0.1, 0.5, 0.1), WOOD, k * 0.8, 0.0, 1.9])]); stand(g, q.edge[0], q.edge[1], q.edge[2]); }
  yield* meet(q, W, zelda);
  while (!s.done) { let high = 0; aim(q, W.goal, { x: ex, z: ez }); while (!s.done) { yield; const m = D.me(), over = world.surfaceAt(m.x, m.z) === 'water' && Math.hypot(m.x - q.mid[0], m.z - q.mid[1]) < 60; if (!over) high = Math.max(high * (far(q.edge[0], q.edge[1]) < 14 ? 1 : 0), m.y); if (over && m.y < top + 1.4) { if (high > top + 7) { yield* S.wait(1.2); yield* chat(zelda, W.done(Math.round((high - top) * 3.281))); yield* S.cut(() => { D.place(q.at[0] - 3, q.at[1] + 2, PI / 2); }, 0.5); yield* finish(q, W); } else { S.say(W.low, 3); high = 0; yield* S.wait(4); } } } }
  yield* linger(zelda, W);
}
