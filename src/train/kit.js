// What every chapter of The 8:15 stands on (docs/train.md): the railway with a horse on it. He is the train: he goes along one rail or the other, sparks at his feet, and is on time whatever happens (line.js).
//   Q.line('Shiosai Halt', { gaps })   a line of the island's own railway, open for him: { T: the track, l, end }
//   Q.horse({ T, s, lane, who })       him, and who is on him: H.step(dt, want), H.cam(dt), H.stand(dt)
//   Q.ride(H, { to, v, items })        you on him, from here to there
//   Q.spot(T, s, u, up)                a place by the rails: s along, u to the right of the middle, up over them. Q.lay, Q.body, Q.look put a thing, a person, your eyes there
import { handy } from '../owners/scene.js';
import { kit as dressed } from '../owners/bike.js';
import { boxes, lineBoxes, trainMesh } from '../trains.js';
import { RAIL } from '../railway.js';
import { buildHorse, poseHorse, placeHorse, createRiderOn } from '../horseMesh.js';
import { createHorseSound } from '../horsesound.js';
import { LIGHT } from '../sky.js';
import { cow } from '../livestock.js';
import { COWS } from '../herds.js';
import * as US from '../units.js';
import { track, newRun, stepRun, RAILS } from './line.js';
import * as T from './things.js';

const { THREE } = T, PI = Math.PI, BRISK = 0.7, upFor = words => 1.35 + words.length * 0.05;
export const wear = (kit, look) => ({ kit: dressed(kit), look: { skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 174, ...look } });
const ME = { skin: 4, hair: 'curly', hairColor: 'black', height: 170 };
export const YOU = wear({ head: 'transit-cap', top: 'breton', over: 'chore-coat', bottoms: 'work-pants', shoes: 'boots' }, ME);
export const YOU_WARM = wear({ head: 'transit-cap', top: 'wool-sweater', over: 'chore-coat', bottoms: 'work-pants', shoes: 'bean-boots', carry: 'scarf' }, ME);
export const YOU_OFF = wear({ top: 'breton', over: 'cardigan', bottoms: 'jeans-rolled', shoes: 'chucks-red' }, ME);
export const ODILE = wear({ head: 'transit-cap', top: 'depot-shirt', over: 'cardigan', bottoms: 'work-pants', shoes: 'docs', eyes: 'wire-specs' }, { skin: 1, hair: 'bun', hairColor: 'white', height: 158 });
export const HARU = wear({ head: 'straw-hat', top: 'tee-cream', over: 'happi-coat', bottoms: 'dickies-khaki', shoes: 'boston-clogs' }, { skin: 2, hair: 'short', hairColor: 'grey', height: 166 });
export const RESI = wear({ head: 'alpine-hat', top: 'fair-isle', over: 'chore-coat', bottoms: 'work-pants', shoes: 'boots' }, { skin: 1, hair: 'ponytail', hairColor: 'blond', height: 171 });
export const INES = wear({ top: 'wool-sweater', over: 'cardigan', bottoms: 'work-pants', shoes: 'wellies' }, { skin: 5, hair: 'long', hairColor: 'black', height: 168 });
export const RIDERS = [
  wear({ head: 'beret', top: 'argyle-sweater', bottoms: 'work-pants', shoes: 'docs', eyes: 'wire-specs' }, { skin: 3, hair: 'short', hairColor: 'grey', beard: 'moustache', height: 180 }),
  wear({ top: 'pocket-tee-navy', over: 'chore-coat', bottoms: 'jeans-rolled', shoes: 'boots', carry: 'musette' }, { skin: 5, hair: 'bun', hairColor: 'black', height: 165 }),
  wear({ head: 'cap-green', top: 'thermal', over: 'puffer-vest', bottoms: 'cargo', shoes: 'boots' }, { skin: 1, hair: 'shaggy', hairColor: 'ginger', beard: 'full', height: 184 }),
  wear({ head: 'pom-beanie', top: 'flannel-red', bottoms: 'overalls', shoes: 'boots' }, { skin: 4, hair: 'long', hairColor: 'brown', height: 160 }),
  wear({ head: 'bucket', top: 'aloha', bottoms: 'baggies-teal', shoes: 'teva' }, { skin: 2, hair: 'curly', hairColor: 'black', height: 172 }),
];
export const SLEEVE = { sleeve: T.NAVY, skin: 0xb07a50 }, WHITE = [1, 0.93, 0.8], EMBER = [1, 0.5, 0.17];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), SPARKS = 220;

export function rails(D, base = {}) {
  const { S, V, lerp, clamp, ease, b, sound, input, rand, host } = D, K = handy(D), noise = createHorseSound(sound), trains = host.trains.meshes, lines = {};
  const Q = {
    ...K, noise, horses: [],
    // The scene: the month, the hour, the sky. The island's own trains are put away.
    set({ hour = 8.25, month = base.month ?? 1.4, sky = base.sky ?? 'fair', wind = base.wind ?? 3, sunset = null } = {}) { host.month(month); D.clock(hour); D.sky(sky, { wind }); D.sunset(sunset); D.show('none'); D.near(false); D.hush(); S.par((function* () { for (;;) { yield; D.hush(); } })()); S.later(() => { LIGHT.wlFireHue.value.set(1, 0.4, 0.12); host.fire(null); noise.slide(null); }); },
    // A line of the railway: gaps, spans that are not there today: [{ s, long }]. to: how far out from the hub it is drawn (a tunnel's mouth). back: he goes in to Hollis on it. house: false leaves out the station house at a yard's end (things.js through is one with its doors open).
    line(halt, { gaps = null, from = 0, to = Infinity, back = false, whole = false, house = true } = {}) {
      const i = RAIL.lines.findIndex(l => l.halt === halt), l = RAIL.lines[i], pts = back ? [...l.pts].reverse() : l.pts;
      if (!whole) { const m = S.add(new THREE.Mesh(boxes(lineBoxes(l, { from, to, gaps, house })), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); trains[i].visible = false; S.later(() => { trains[i].visible = true; m.geometry.dispose(); m.material.dispose(); }); lines[halt] = m; }
      return { T: track(pts), l, end: l.len };
    },
    spot(T, s, u = 0, up = 0) { const p = T.at(s, u, up); return V(p.x, p.y, p.z); },
    lay(o, T, s, u = 0, up = 0, turn = 0) { const p = T.at(s, u, up); o.position.set(p.x, p.y, p.z); o.rotation.y = p.h + turn; if (!o.parent) S.add(o); return o; },
    body(who, T, s, u, up = 0.2, turn = 0, more = {}) { const p = T.at(s, u, up), F = D.folk(who, p.x, p.z, p.h + turn, more); F.y = p.y; F.step(0.016); F.head = () => V(F.want.x, F.y + (F.want.sit ? 1.15 : 1.5), F.want.z); return F; },
    // Your eyes, standing by the rails. way 0: looking the way the line goes.
    look(T, s, u, up = 0.2, { way = 0, h = 1.6, ...more } = {}) { const p = T.at(s, u, up), E = D.eyes({ x: p.x, z: p.z, face: p.h + way, h, ...more }); E.at.y = p.y + h; b.y = p.y; E.see(); return E; },
    toward(E, p) { return Math.atan2(p.x - E.at.x, p.z - E.at.z); },
    // Hollis Central's own bit of platform, both sides, where the lines leave the concourse; and what stands on it.
    hollis(T, { words = 'HOLLIS CENTRAL', time = [8, 14] } = {}) {
      for (const s of [-1, 1]) { Q.lay(T_.platform(24, s), T, 8); Q.lay(T_.tub(s > 0 ? 0xe58fb0 : 0xf0c93a), T, 11.5, s * 4.1, 0.2); Q.lay(T_.tub(0xffd8e4), T, 27, s * 4.1, 0.2); Q.lay(T_.bench(), T, 19, s * 4.15, 0.2, s * PI / 2); }
      Q.lay(T_.board(words), T, 18, 3.0, 2.72, PI); const c = Q.lay(T_.clock(), T, 14.5, 2.5, 2.55, PI); c.set(...time); return { clock: c };
    },
    cow(kind, T, s, u, up, turn, seed = 1, k = 0.95) { const c = cow(COWS[kind], k, seed), g = S.add(c.g); Q.lay(g, T, s, u, up, turn); let t = rand() * 9; c.look = null; S.par((function* () { for (;;) { t += yield; const p = c.look; if (p) { const d = p.clone().sub(g.position), w = clamp(wrap(Math.atan2(d.x, d.z) - g.rotation.y), -1.1, 1.1); c.head.rotation.y += (w - c.head.rotation.y) * 0.08; } c.head.rotation.x = 0.06 * Math.sin(t * 1.1); } })()); return c; },
    // ---- Him. ----
    horse({ T: t0, s = 10, lane = -1, breed = 'bay', k = 1, who = null, along = null, v = 0, plate = true, seed = 0 } = {}) {
      const a = buildHorse(breed, seed, k), R = who ? createRiderOn({ scene: S.scene, who: () => who }) : null, R2 = along ? createRiderOn({ scene: S.scene, who: () => along, behind: 0.46 }) : null, r = newRun({ s, v, lane }); S.add(a.root); if (R) R.up(a); if (R2) R2.up(a);
      const H = { a, R, r, T: t0, items: [], stride: 0, push: 0, pushT: 0, nod: 0, look: 0, clack: 0, spark: 1, brake: 0, free: null, bags: 0, wave: 0, on: true, still: false, cam0: null, sleep: 1, R2, up: 0, plate: null };
      if (plate) { const p = H.plate = T_.plate(plate === true ? '8:15' : plate); p.position.set(0, 1.12, 0.9); p.rotation.x = -0.22; a.body.add(p); }
      // Where he is and how, from the run; or somewhere of a scene's own (H.free: { x, y, z, heading, pitch, gait, v }).
      H.pose = dt => {
        if (!H.on) return;
        const f = H.free, p = f ? { x: f.x, y: f.y, z: f.z, h: f.heading, p: f.pitch ?? 0 } : H.T.at(r.s, r.u, r.h + r.arc), v = f ? f.v ?? 0 : r.v, going = v > 0.4, side = r.wall;
        H.pushT = r.on && going && !f ? H.pushT + dt * (0.45 + 0.02 * v) : 0.6; const push = H.pushT % 1; H.push = push < 0.45 && !H.brake ? push / 0.45 : 0;
        const gait = f ? f.gait ?? (v > 9 ? 'gallop' : v > 4.5 ? 'canter' : v > 2 ? 'trot' : v > 0.2 ? 'walk' : 'stand') : side ? 'gallop' : 'stand'; H.stride += v * dt / { gallop: 5, canter: 3.2, trot: 2.4, walk: 1.7, stand: 5 }[gait];
        const air = f ? !!f.air : !r.on && !side, q = { gait, stride: H.stride, speed: v, nod: H.nod, look: H.look, air, rise: f ? f.rise ?? 0 : r.vy, tuck: !f && r.flip > 0 ? 1 : 0, rail: !f && r.on && going, push: H.push, wave: H.wave };
        poseHorse(a, q, dt); const w = side ? { nx: Math.cos(p.h) * side, nz: -Math.sin(p.h) * side } : null;
        placeHorse(a, { x: p.x, y: p.y, z: p.z, heading: p.h, pitch: p.p, grounded: f ? !air : r.on, rail: !f && r.on, wall: w, lean: f ? f.lean ?? 0 : r.lean, vy: f ? f.rise ?? 0 : r.vy, land: f ? 0 : r.land, flip: f ? 0 : r.flip, flipWay: r.flipWay }, dt);
        R?.pose(q, dt); if (R2) { q.sleep = H.sleep; q.wave = 0; R2.pose(q, dt); } if (H.lead) { b.x = p.x; b.y = p.y; b.z = p.z; b.heading = p.h; b.vx = b.vz = 0; }
        spark(H, dt, p, going && (f ? 0 : r.on || side), v);
      };
      H.step = (dt, want) => {
        const ev = stepRun(r, want, dt, H.T, H.items); H.pose(dt);
        if (r.on && r.v > 1) { H.clack += r.v * dt; if (H.clack > 12.5) { H.clack = 0; noise.hoof('rock', 0.4); setTimeout(() => noise.hoof('rock', 0.3), 90); } }
        noise.slide(r.on && r.v > 0.6 ? 'rail' : r.wall ? 'wall' : null, r.v * (H.brake ? 1.7 : 1));
        for (const e of ev) {
          if (e.kind === 'jump' || e.kind === 'self' || e.kind === 'kick' || e.kind === 'trip') noise.jump(); if (e.kind === 'flip') noise.flip();
          if (e.kind === 'land') { noise.land('rock', e.hard); burst(H, 14 + 40 * e.hard); input.rumble(0.25 + 0.5 * e.hard, 0.3, 90); } if (e.kind === 'swap') { noise.hoof('rock', 0.7); burst(H, 12); input.rumble(0.1, 0.35, 50); }
          if (e.kind === 'trip') { noise.snort(); input.rumble(0.7, 0.3, 130); } if (e.kind === 'wall') { noise.land('board', 0.5); input.rumble(0.2, 0.5, 90); }
          const o = e.of; if (e.kind === 'take') { o.got?.(H); input.rumble(0.1, 0.5, 70); } if (e.kind === 'missed') o.missed?.(H); if (e.kind === 'trip') o.hit?.(H); if (e.kind === 'past') o.past?.(H, e.over);
        }
        return ev;
      };
      // Stood where he is, breathing.
      H.stand = dt => { r.v = 0; r.on = true; H.pose(dt); };
      // The picture of the ride: behind him and over, a little to the side he isn't on, so the rail ahead is seen past him. low: how far it goes down the hill with somebody he pulls.
      H.cam = (dt, { far = 6.4, up = 2.75, ahead = 9, fov = 60, side = 0.3, tight = null, low = 0 } = {}) => {
        const c = H.cam0 ??= { u: r.u, h: 0, far, up, yaw: 0, fov, wide: 0 }, k = q => 1 - Math.exp(-q * dt); c.u += (r.u - c.u) * k(5); c.h += (Math.max(0, r.h) - c.h) * k(r.on ? 8 : 5); c.far += (far + (r.on ? 0 : 0.5) - c.far) * k(3); c.up += (up - c.up) * k(3); c.yaw += (input.look.x * 0.9 - c.yaw) * k(4); c.fov += (fov + clamp((r.v - 10) * 0.7, 0, 7) - c.fov) * k(3);
        const p = H.T.at(r.s, c.u, 0), most = tight ?? 99, a = p.h - c.yaw, u = clamp(-Math.sign(c.u) * side * Math.min(1, Math.abs(c.u) / 0.5), -most, most), back = H.T.at(Math.max(0, r.s - c.far * Math.cos(c.yaw))), y = (low ? lerp(p.y, back.y, low) : Math.max(p.y, lerp(p.y, back.y, 0.8))) + c.up + 0.5 * c.h;
        const from = V(p.x - Math.sin(a) * c.far - Math.cos(p.h) * u, y, p.z - Math.cos(a) * c.far + Math.sin(p.h) * u), on = H.T.at(r.s + ahead * Math.cos(c.yaw), c.u * 0.55, 1.15 + 0.35 * c.h); S.look(from, V(on.x + Math.sin(a) * 0, on.y, on.z), c.fov);
      };
      H.at = (up = 1.5, f = 0) => { const p = H.free ? { x: H.free.x, y: H.free.y, z: H.free.z, h: H.free.heading } : H.T.at(r.s, r.u, r.h); return V(p.x + Math.sin(p.h) * f, p.y + up, p.z + Math.cos(p.h) * f); };
      H.head = () => { a.root.updateMatrixWorld(true); return a.head.getWorldPosition(V(0, 0, 0)); };
      // A sack of mail on his flank.
      H.bag = (o = T_.sack()) => { const n = H.bags++; o.removeFromParent(); a.body.add(o); const q = n % 2 ? 1 : -1, i = Math.floor(n / 2); o.position.set(q * (0.36 + 0.03 * i), 1.42 - 0.02 * i, -0.24 - 0.17 * i); o.rotation.set(0, PI / 2, 0); o.scale.setScalar(0.85); return o; };
      H.down = () => { R2?.off(); }; H.off = () => { H.on = false; for (const q of [R, R2]) if (q) { q.off(); S.scene.remove(q.group); } a.root.removeFromParent(); };
      S.later(() => { for (const q of [R, R2]) if (q) { q.off(); S.scene.remove(q.group); } }); Q.horses.push(H); H.pose(0.016); return H;
    },
    // Snow on a line: what lies between the rails, outside them and along the parapets.
    snow(l, { from = 0, to = Infinity } = {}) { const out = [], c = 0xf4f8fc; for (let k = 1; k < l.pts.length; k++) { const p = l.pts[k - 1], q = l.pts[k]; if (q.s <= from || p.s >= to) continue; const step = q.s - p.s, x = (p.x + q.x) / 2, z = (p.z + q.z) / 2, y = (p.y + q.y) / 2, tilt = Math.atan2(q.y - p.y, step), len = Math.hypot(step, q.y - p.y) + 0.1; for (const [v, w, up, h] of [[0, 1.26, -0.05, 0.14], [-1.28, 0.98, -0.02, 0.16], [1.28, 0.98, -0.02, 0.16], [-1.86, 0.2, 0.36, 0.1], [1.86, 0.2, 0.36, 0.1]]) out.push([w, h, len, c, x + l.uz * v, y + up, z - l.ux * v, l.heading, tilt]); } const m = S.add(new THREE.Mesh(boxes(out), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); return m; },
    // Snow thrown up: puff(p, n, how fast).
    puffs(most = 160) { const m = S.add(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8899aa, emissiveIntensity: 0.25 }), most)), L = [], o = new THREE.Object3D(); m.frustumCulled = false; m.count = 0; S.par((function* () { for (;;) { const dt = yield; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if ((q.t -= dt) <= 0) { L[i] = L.at(-1); L.pop(); continue; } q.v.y -= 7 * dt; q.v.multiplyScalar(1 - 1.2 * dt); q.p.addScaledVector(q.v, dt); } L.forEach((q, i) => { o.position.copy(q.p); o.scale.setScalar(q.k * Math.min(1, q.t * 3)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.count = L.length; m.instanceMatrix.needsUpdate = true; } })()); return (p, n = 12, v = 2.4, wide = 0.6) => { for (let i = 0; i < n && L.length < most; i++) L.push({ p: V(p.x + (rand() - 0.5) * wide, p.y + 0.1 * rand(), p.z + (rand() - 0.5) * wide), v: V((rand() - 0.5) * v, v * (0.4 + 0.9 * rand()), (rand() - 0.5) * v), t: 0.35 + 0.5 * rand(), k: 0.6 + 1.6 * rand() }); }; },
    // The island's own train, as the company has it. Long boxes in one mesh, as the railway's are: ways([[w, h, long, color, x, y, z, heading, pitch]]).
    train(rack = false) { return S.add(trainMesh(rack)); },
    ways(list) { const m = S.add(new THREE.Mesh(boxes(list), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); S.later(() => { m.geometry.dispose(); m.material.dispose(); }); return m; },
    // Something in his way, or held out to him: shown, and in the list. what: { s, lane, tall, long, o: the thing, u, up, turn, ... } (line.js says what each is).
    item(H, i) { if (i.o && !i.laid) Q.lay(i.o, H.T, i.s, i.u ?? (i.lane ?? 0) * RAILS, i.up ?? 0, i.turn ?? 0); H.items.push(i); H.items.sort((p, q) => p.s - q.s); return i; },
    // A sack on a crane over one rail, taken as he goes by.
    mail(H, s, lane, got = null) {
      const o = T_.sack(); Q.lay(T_.crane(lane), H.T, s); let hung = true, t = rand() * 6; Q.lay(o, H.T, s, lane * 0.95, 2.82); S.par((function* () { while (hung) { t += yield; o.rotation.z = 0.06 * Math.sin(t * 2); } })());
      return Q.item(H, { s, lane, take: true, got() { hung = false; const a = o.position.clone(); sound.tone({ type: 'sine', freq: 170, to: 90, len: 0.14, vol: 0.16 }); sound.tone({ type: 'triangle', freq: 880, to: 1320, len: 0.12, vol: 0.05, at: 0.03 }); S.par((function* () { for (let q = 0; q < 0.22;) { q += yield; o.position.lerpVectors(a, H.at(1.4, -0.2), ease(q / 0.22)); } H.bag(o); })()); got?.(); }, missed() { S.par((function* () { for (let q = 0; q < 1.4;) { q += yield; o.rotation.z = 0.7 * Math.sin(q * 9) * (1 - q / 1.4); } })()); } });
    },
    // ---- You on him, from where he is to `to`. want(H): anything about how he is asked to go. during(dt, s, events). stop: to a stand there, sparks and all. ----
    *ride(H, { to, v = 13, name = '', on = to, lesson = [], low = null, stop = true, during = null, cam = {}, hands = null, end = null, soft = 4.2 } = {}) {
      const r = H.r, u0 = input.using; void u0; H.lead = true; D.show('none'); D.near(false); D.buttons('horse'); const learn = [...lesson]; let told = '', t = 0, dead = 0;
      for (;;) {
        const dt = yield, left = to - r.s; t += dt; const touch = input.using === 'touch' ? host.touch.stick?.()[0] ?? 0 : 0, fast = typeof v === 'function' ? v(r.s, t) : v, most = stop ? Math.sqrt(2 * soft * Math.max(0, left)) + 0.25 : 99; H.brake = stop && most < fast ? 1 : 0;
        const want = { x: touch || input.stick.x, jump: !!input.held, v: Math.min(fast, most), low: low?.(r.s) }; if (H.brake && left < 7) { want.jump = false; want.x = 0; } if (H.brake) r.v = Math.min(r.v, Math.max(0.25, most)); hands?.(want, dt);
        const ev = H.step(dt, want), c = typeof cam === 'function' ? cam(r.s, dt) : cam; if (c) H.cam(dt, c);
        // One small thing at a time to try, and gone once it is done.
        while (learn.length && (ev.some(e => learn[0].on.includes(e.kind)) || (learn[0].till ?? Infinity) < r.s)) { learn.shift(); told = ''; S.hint(); }
        if (learn.length && r.s > (learn[0].from ?? 0)) { const w = `${learn[0].words}${input.using}`; if (told !== w) { told = w; S.hint(learn[0].do === 'swap' ? S.btn('stick', learn[0].words) : S.btn('go', learn[0].words)); } }
        if (name) { const w = `<span class="go">${typeof name === 'function' ? name(r.s) : name}<i>${US.far(Math.max(0, on - r.s))}</i></span>`; if (Q.top !== w) { Q.top = w; S.top(w); } }
        during?.(dt, r.s, ev); if (end?.(r.s)) break; if (left < 0.12 || !stop && left <= 0) break; dead = r.v < 0.3 ? dead + dt : 0; if (dead > 3) break;
      }
      if (stop) { r.v = 0; } H.brake = 0; S.hint(); S.top(); Q.top = ''; D.buttons(null); noise.slide(null); if (stop) noise.snort();
    },
    // On by himself, nobody's hands on him: for a scene to watch. In par, till H.gone or he is there.
    *goes(H, { to, v = 12, stop = true, soft = 4.2, want = null }) { const r = H.r; for (;;) { const dt = yield, left = to - r.s; if (H.gone || left < 0.1) break; const most = stop ? Math.sqrt(2 * soft * Math.max(0, left)) + 0.25 : 99; H.brake = stop && most < v ? 1 : 0; if (H.brake) r.v = Math.min(r.v, Math.max(0.25, most)); H.step(dt, { x: 0, jump: false, v: Math.min(v, most), ...want?.(r.s) }); } H.brake = 0; if (stop) { r.v = 0; noise.slide(null); } },
    // Kept alive while a scene stands about: in par.
    idle(H) { let on = true; S.par((function* () { while (on && H.on) H.stand(yield); })()); return () => { on = false; }; },
    light(at, k = () => 1, hue = EMBER, bare = true) { const p = V(0, 0, 0); LIGHT.wlFireHue.value.set(...hue); let on = true; S.par((function* () { while (on) { yield; if (!on) break; at(p); host.fire([p.x, p.y, p.z, k(), bare]); } host.fire(null); })()); return { off() { on = false; host.fire(null); } }; },
    // ---- Words. As in Standing Water: few, and on to the next. ----
    *lines(...all) { for (const l of all) typeof l === 'number' ? yield* S.wait(l * BRISK) : yield* S.line(l, upFor(l.replace(/^\w+: /, ''))); },
    eyes(E, slow) { return K.eyes(E, slow); },
    *move(E, to, look = null, secs = 1.2, fov = E.fov) { const a = E.at.clone(), y0 = E.yaw, p0 = E.pitch, f0 = E.fov, was = E.slow; E.slow = 0; const y1 = look ? y0 + wrap(Math.atan2(look.x - to.x, look.z - to.z) - y0) : y0, p1 = look ? Math.atan2(look.y - to.y, Math.hypot(look.x - to.x, look.z - to.z)) : p0; E.still = true; for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs); E.at.lerpVectors(a, to, k); E.yaw = lerp(y0, y1, k); E.pitch = lerp(p0, p1, k); E.fov = lerp(f0, fov, k); } E.slow = was; },
    // Held up in one hand and looked at, till the button.
    *read(E, arm, o, words = 'Put it away', { far = 0.34, x = 0.02, y = -0.02, half = 0.1 } = {}) {
      S.add(o); let k = 0, down = false, on = true; const hold = dt => { k = clamp(k + (down ? -dt : dt) * 2.4, 0, 1); const e = ease(k); o.position.copy(E.p(x, lerp(-0.5, y, e), far)); o.quaternion.copy(D.camera.quaternion); o.rotateX(lerp(-0.9, -0.05, e)); arm.grip(E.p(x + half, lerp(-0.5, y, e) - 0.09, far - 0.004), E.p(0.42, -0.62, 0.02), E.r.clone().multiplyScalar(-0.4).addScaledVector(E.u, 1), 0.006, 0.7); };
      S.par((function* () { while (on) { const dt = yield; if (on) hold(dt); } })()); yield* S.wait(0.7); yield* S.press(words); down = true; yield* S.wait(0.45); on = false; arm.hide(); o.visible = false;
    },
    // The whistle to your lips, held down for as long as you like, and blown when it is let go of or run out. Two notes, a pea in it.
    *blow(E, arm, words = 'Blow the whistle', secs = 0.5, loud = 1) {
      const o = S.add(T_.whistle()); let k = 0, on = true; S.par((function* () { while (on) { const dt = yield; if (!on) break; k = Math.min(1, k + dt * 2.6); const e = ease(k); o.position.copy(E.p(0.012, lerp(-0.4, -0.082, e), lerp(0.3, 0.135, e))); o.quaternion.copy(D.camera.quaternion); o.rotateY(PI); o.rotateX(0.12); arm.grip(o.position.clone().addScaledVector(E.f, 0.028).addScaledVector(E.u, -0.012), E.p(0.4, -0.5, 0.1), E.r, 0.008, 0.8); } })());
      yield* S.wait(0.45); yield* S.hold(words, secs, () => {}, 2); Q.pheep(loud < 1 ? 0.3 : 0.75, 0.05 * loud); input.rumble(0.1, 0.6, 260); yield* S.wait(0.8); on = false; arm.hide(); S.drop(o);
    },
    pheep(len = 0.6, vol = 0.05) { for (const f of [2350, 2465]) sound.tone({ type: 'square', freq: f, to: f * 1.012, len, vol: vol * 0.4 }); for (let i = 0; i < len / 0.045; i++) sound.tone({ type: 'sine', freq: 2400 + (i % 2 ? 160 : 0), len: 0.05, vol, at: i * 0.045 }); sound.tone({ type: 'sawtooth', freq: 5200, len, vol: vol * 0.2, noise: 1 }); },
    low(k = 1) { sound.tone({ type: 'sawtooth', freq: 150 * k, to: 178 * k, len: 0.5, vol: 0.05 }); sound.tone({ type: 'sawtooth', freq: 178 * k, to: 112 * k, at: 0.48, len: 0.8, vol: 0.06 }); sound.tone({ type: 'triangle', freq: 150 * k, to: 110 * k, at: 0.1, len: 1.1, vol: 0.08 }); },
    far: US.far,
    // Sparks off both rails, for what is on wheels: where the horse's run says, k how hard.
    fling(H, dt, k) { for (const l of [-1, 1]) { const p = H.T.at(H.r.s, l * RAILS); H.brake = k > 0.5 ? 1 : 0; const was = H.spark; H.spark = 0.5 * k; spark(H, dt, p, true, H.r.v); H.spark = was; } H.brake = 0; },
    snore(k = 1) { sound.tone({ type: 'sawtooth', freq: 92, to: 74, len: 0.75, vol: 0.05 * k, noise: 0.6 }); sound.tone({ type: 'sine', freq: 520, to: 330, len: 0.7, vol: 0.012 * k, at: 1.0 }); },
    meow() { sound.tone({ type: 'sawtooth', freq: 620, to: 880, len: 0.16, vol: 0.035 }); sound.tone({ type: 'sawtooth', freq: 880, to: 520, len: 0.34, vol: 0.035, at: 0.15 }); },
    // What a horse says to a platform.
    neigh(k = 1) { const n = 15; for (let i = 0; i < n; i++) { const f = (1050 - 38 * i) * k * (i % 2 ? 1.07 : 1); sound.tone({ type: 'sawtooth', freq: f, to: f * 0.95, at: i * 0.062, len: 0.075, vol: 0.05 * (1 - 0.55 * i / n) }); sound.tone({ type: 'triangle', freq: f / 2, at: i * 0.062, len: 0.075, vol: 0.07 * (1 - 0.5 * i / n) }); } noise.snort(); },
    // A white that comes up and goes: out of the dark, into the day.
    white() { const o = document.createElement('div'); o.style.cssText = 'position:absolute;inset:0;background:#fffaf0;opacity:0'; S.root.insertBefore(o, S.el.black); S.later(() => o.remove()); return k => { o.style.opacity = k; }; },
    held(F, o, i = 1, up = 0, turn = 0) { const p = V(0, 0, 0); S.add(o); let on = true; S.par((function* () { while (on) { yield; if (!on) break; F.hand(i, p); o.position.copy(p); o.position.y += up; o.rotation.y = F.want.face + turn; } })()); return { o, let() { on = false; } }; },
  };
  // ---- Sparks: one mesh for whoever is on the rails. ----
  let pool = null; const list = [], o3 = new THREE.Object3D();
  const sheet = () => { if (pool?.parent) return pool; list.length = 0; pool = S.add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.016, 0.016, 0.16), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), SPARKS)); pool.frustumCulled = false; pool.count = 0; const c = new THREE.Color(); for (let i = 0; i < SPARKS; i++) pool.setColorAt(i, c.setHSL(0.06 + 0.07 * (i * 0.618 % 1), 1, 0.55 + 0.25 * (i * 0.37 % 1)));
    S.par((function* () { for (;;) { const dt = yield; for (let i = list.length - 1; i >= 0; i--) { const s = list[i]; if ((s.life -= dt) <= 0) { list[i] = list.at(-1); list.pop(); continue; } s.vy -= 9.8 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y < s.floor && s.vy < 0) { s.y = s.floor; s.vy *= -0.45; } } list.forEach((s, i) => { o3.position.set(s.x, s.y, s.z); o3.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz); o3.scale.set(1, 1, Math.min(1.6, 0.4 + Math.hypot(s.vx, s.vy, s.vz) * 0.09)).multiplyScalar(Math.min(1, s.life * 5)); o3.updateMatrix(); pool.setMatrixAt(i, o3.matrix); }); pool.count = list.length; pool.instanceMatrix.needsUpdate = true; } })()); return pool; };
  const fly = (p, v, k = 1) => { if (list.length >= SPARKS) return; const at = (rand() < 0.5 ? -0.62 : 0.55) + 0.2 * rand(), sn = Math.sin(p.h), cs = Math.cos(p.h), f = v * (0.15 + 0.65 * rand()), l = (rand() - 0.5) * 3.4 * k; list.push({ x: p.x + sn * at, y: p.y + 0.06, z: p.z + cs * at, floor: p.y - 0.08, vx: sn * f + cs * l, vy: 0.4 + 2.6 * rand() * k, vz: cs * f - sn * l, life: 0.16 + 0.42 * rand() }); };
  let owed = 0; const spark = (H, dt, p, on, v) => { if (!on || v < 2.5) return; sheet(); owed += (H.brake ? 15 : 5) * H.spark * v * dt; for (; owed > 1; owed--) fly(p, v, H.brake ? 1.5 : 1); };
  const burst = (H, n) => { if (!H.spark) return; sheet(); const p = H.T.at(H.r.s, H.r.u); for (let i = 0; i < n; i++) fly(p, H.r.v, 1.5); };
  const T_ = T; S.train = Q; return Q;
}
