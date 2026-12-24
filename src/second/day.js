// Chapter one, outside, of Second Best Day Ever: the last good day of fall, in the game's own world. main.js loads the world as ever and
// then hands its frames over to this (playDay): the bike is the game's own bike under the game's own physics, the sky, trees and sounds
// are the world's, and the people, the props and the scenes are the story's. This file is the frame round it all (the ride, the view,
// the people, the one arrow) and the ride through town; the stops are in dayplay.js and the evening and the corner in dayend.js.
// Places come by name from places.js. Nothing here is saved into the game.
import * as THREE from 'three';
import { tuneFor } from '../tune.js';
import { normalise } from '../catalogue.js';
import { stepBike } from '../physics.js';
import { buildBike, poseBike, fuse } from '../bikeMesh.js';
import { fine } from '../partMesh.js';
import { stepTyres } from '../tyrespring.js';
import { person, live, act } from '../peopleMesh.js';
import { MAP_ID } from '../maps.js';
import { PLACES } from './places.js';
import { keep, load } from './save.js';
import { settingsOf, leave } from './boot.js';
import { createInput } from './input.js';
import { createStage, ease } from './stage.js';
import { HIS_BIKE, HIS } from './room.js';
import { theCat, bus as makeBus, broom, meow } from './props.js';
import { stops } from './dayplay.js';
import { evening } from './dayend.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// The people of the first day. Every one of them turns up again.
const kit = o => ({ ...HIS.kit, head: 'none', socks: 'crew-white', shoes: 'boots', ...o }), look = o => ({ ...HIS.look, ...o });
export const TOWN = {
  driver: { kit: kit({ head: 'transit-cap', top: 'breton', over: 'transit-coat', bottoms: 'work-pants' }), look: look({ skin: 4, beard: 'moustache', hair: 'buzz', hairColor: 'grey' }) },
  pharmacist: { kit: kit({ top: 'fair-isle', bottoms: 'jeans-rolled', shoes: 'boston-clogs', eyes: 'wire-specs' }), look: look({ skin: 1, hair: 'bun', hairColor: 'grey', height: 164 }) },
  kid: { kit: kit({ head: 'propeller', top: 'ringer-red', bottoms: 'jeans-rolled', shoes: 'chucks-black' }), look: look({ skin: 3, hair: 'shaggy', hairColor: 'dark', height: 150 }) },
  sweeper: { kit: kit({ head: 'mill-cap', top: 'flannel-green', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 2, hair: 'short', hairColor: 'white', beard: 'full', height: 172 }) },
  librarian: { kit: kit({ top: 'argyle-sweater', bottoms: 'dickies-khaki', shoes: 'docs', eyes: 'wire-specs' }), look: look({ skin: 5, hair: 'afro', hairColor: 'black', height: 168 }) },
  friend: { kit: kit({ top: 'pocket-tee-navy', over: 'windbreaker', bottoms: 'dickies-khaki', socks: 'argyle-socks', shoes: 'crocs' }), look: look({ skin: 3, hair: 'curly', hairColor: 'dark', beard: 'stubble', height: 184 }) },
  shopper: { kit: kit({ head: 'bucket', top: 'rugby', bottoms: 'jeans-rolled' }), look: look({ skin: 1, hair: 'long', hairColor: 'auburn', height: 166 }) },
  uncle: { kit: kit({ head: 'beret', top: 'wool-sweater', bottoms: 'work-pants' }), look: look({ skin: 4, hair: 'short', hairColor: 'grey', beard: 'goatee', height: 175 }) },
};
// What they ride: city bikes, older ones, with a basket.
export const CITY = ['schwinn-crisscross-94', 'schwinn-high-sierra-86', 'ross-mt-hood-85'].map((frame, i) => normalise({ ...HIS_BIKE, frame, bars: 'nitto-b352-albatross', cargo: i === 1 ? 'none' : 'wald-137' }));

export async function playDay(host) {
  const { scene, camera, renderer, sound, touch, state, world, bike: b, clock, air, updateTiles, putBike, near } = host, { height } = world;
  const settings = settingsOf(), P = PLACES[MAP_ID], input = createInput({ settings, touch }), rand = Math.random;
  const S = createStage({ renderer, scene, camera, sound, input, onMenu: leave });
  const wear = document.createElement('style'); wear.textContent = 'body.second #touch{z-index:62} body.second #touch .top button:not(:last-child){display:none} body.touching #second .count{bottom:auto;top:16vh} #second .way{display:inline-block;margin-right:.6em;font-size:2.2em;line-height:1;vertical-align:-.2em;font-weight:700}'; document.head.append(wear);
  Object.assign(state.settings, { daynight: false });
  Object.assign(state.weather, { raining: false, kind: null, sky: 'fair', see: 0.9, next: 99999, wet: 0 });
  const build = normalise({ ...HIS_BIKE, cargo: 'wald-137' }), tune = tuneFor(build);
  b.tune = tune; b.wind = [0, 0]; b.auto = settings.auto !== false;
  const make = on => { const g = fine(true, () => buildBike(build, { rider: on, who: HIS })); fuse(g); scene.add(g); return g; };
  const m = make(true), bare = make(false), seats = [m, bare].map(g => { let s = null; g.traverse(o => { if (o.userData.basket && !s) s = o; }); return s; });
  const D = { S, P, V, lerp, clamp, wrap, ease, world, height, input, sound, scene, camera, b, m, bare, build, state, clock, host, rand, act, HIS, TOWN, CITY, build1: build };

  // ---- Buttons on the glass: a riding set, a kendama set, or none and the whole screen is the button. ----
  D.buttons = kind => { S.fingers = !!kind; touch.layout(kind === 'ride' ? null : kind || 'none'); document.getElementById('touch')?.style.setProperty('display', kind ? '' : 'none'); };
  D.buttons(null);
  // A finger dragged over the picture aims; a short tap is a tap.
  const drag = D.drag = { x: 0, y: 0, tap: 0, on: false }; let from = null;
  addEventListener('pointerdown', e => { if (e.target.closest?.('button,#choose')) return; from = { x: e.clientX, y: e.clientY, far: 0, t: performance.now(), id: e.pointerId }; drag.on = true; });
  addEventListener('pointermove', e => { if (from?.id !== e.pointerId) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; drag.x += dx; drag.y += dy; from.far += Math.hypot(dx, dy); from.x = e.clientX; from.y = e.clientY; });
  const up = () => { if (from && from.far < 14 && performance.now() - from.t < 400) drag.tap = 1; from = null; drag.on = false; };
  addEventListener('pointerup', up); addEventListener('pointercancel', () => { from = null; drag.on = false; });

  // ---- Where things are ----
  const ground = D.ground = (x, z, up = 0) => V(x, height(x, z) + up, z);
  D.off = (p, ahead, left = 0, up = 0) => { const s = Math.sin(p.face), c = Math.cos(p.face), x = p.x + s * ahead + c * left, z = p.z + c * ahead - s * left; return ground(x, z, up); };   // ahead of a place and to its left
  D.toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // A line of points along the trail nearest to `to`, ending there, some meters long, coming from the side `prev` is on.
  const spread = (pts, step = 2) => { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / step)); for (let k = 1; k <= n; k++) out.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]); } return out; };
  D.spread = spread;
  D.wayTo = (to, prev, far = 100) => {
    if (to.route) return spread(to.route);
    const [, path] = world.nearestPath(to.x, to.z, q => (q.half ?? 1) >= 0.8), pts = [];
    if (!path) return spread([[to.x - Math.sin(to.face ?? 0) * 60, to.z - Math.cos(to.face ?? 0) * 60], [to.x, to.z]]);
    for (let i = 0; i < path.pts.length; i += 2) pts.push([path.pts[i], path.pts[i + 1]]);
    const all = spread(pts), at = p => all.reduce((best, q, i) => { const d = Math.hypot(q[0] - p.x, q[1] - p.z); return d < best[0] ? [d, i] : best; }, [Infinity, 0])[1], end = at(to);
    if (to.from) { const cl = Math.hypot(all[at(to.from)][0] - to.from.x, all[at(to.from)][1] - to.from.z) + 6, s = all.reduce((q, a, i) => Math.hypot(a[0] - to.from.x, a[1] - to.from.z) < cl && Math.abs(i - end) < Math.abs(q - end) ? i : q, 1e9), line = s < end ? all.slice(s, end + 1) : all.slice(end, s + 1).reverse(); return line.length > 4 ? line : [[to.from.x, to.from.z], [to.x, to.z]]; }
    const n = Math.round(far / 2), back = all.slice(Math.max(0, end - n), end + 1), on = all.slice(end, end + n + 1).reverse();
    if (Math.min(back.length, on.length) < n * 0.5) return back.length > on.length ? back : on;
    const d = l => Math.hypot(l[0][0] - prev.x, l[0][1] - prev.z);
    return d(back) <= d(on) ? back : on;
  };

  // ---- The bike ----
  const cat = theCat(); scene.add(cat.root);
  D.cat = { ...cat, root: cat.root, q: cat.q, on: 'basket', busy: false };
  let shown = 'none', yaw = 0, camSet = false, wasG = true, airT = 0, shifts = 0, done = 0, missed = 0, near0 = camera.near;
  const cam = V(0, 0, 0), aim = V(0, 0, 0), tmp = V(0, 0, 0);
  // 'ride' (him on it), 'stand' (parked, nobody on it) or 'none'.
  D.show = how => { shown = how; m.visible = how === 'ride'; bare.visible = how === 'stand'; b.onStand = how === 'stand'; };
  D.pose = (pedalling, dt) => { const g = shown === 'ride' ? m : bare; if (shown !== 'none') poseBike(g, b, pedalling, dt); };
  D.place = (x, z, heading) => { putBike(x, z, heading); camSet = false; yaw = 0; b.onStand = false; Object.assign(b, { looped: false, crashed: false, lean: 0, steer: 0, cruise: undefined }); wasG = true; airT = 0; updateTiles(x, z); D.pose(false, 0.02); };
  D.park = (p, ahead = -2, left = 2, turn = 0.5) => { const q = D.off(p, ahead, left); D.place(q.x, q.z, p.face + turn); D.show('stand'); D.pose(false, 0.02); };
  D.chase = (dt, far = 5.4, up = 2.35) => {
    const v = Math.hypot(b.vx, b.vz), h = v > 0.8 ? Math.atan2(b.vx, b.vz) : b.heading;
    yaw += input.look.x * -2.4 * dt; if (!input.look.x && v > 1) yaw *= Math.exp(-dt * 1.6);
    const a = h + yaw, x = b.x - Math.sin(a) * far, z = b.z - Math.cos(a) * far, y = Math.max(b.y + up, height(x, z) + 1.1), q = camSet ? 1 - Math.exp(-dt * 5) : 1, w = camSet ? 1 - Math.exp(-dt * 9) : 1;
    cam.set(lerp(cam.x, x, q), lerp(cam.y, y, q), lerp(cam.z, z, q));
    aim.set(lerp(aim.x, b.x + Math.sin(h) * 1.6, w), lerp(aim.y, b.y + 1.05, w), lerp(aim.z, b.z + Math.cos(h) * 1.6, w));
    camSet = true; near(false); S.look(cam, aim, 56 + Math.min(8, v * 0.7));
  };
  D.ride = (dt, { still = false, change = null } = {}) => {
    const i = input.ride(b, dt); i.walk = 0;
    if (still) Object.assign(i, { pedal: 0, front: 0.4, rear: 0.4, steer: 0, hop: 0, hopHeld: 0, stand: 0, lean: 0, back: 0 });
    change?.(i);
    for (let left = dt; left > 1e-5;) { const h = Math.min(left, 1 / 60); stepBike(b, i, h, world); i.hop = 0; i.shift = i.shiftFront = 0; left -= h; }
    stepTyres(b, dt, world); D.pose(i.pedal > 0, dt); sound.update(b, i, tune, dt);
    if (b.shifts !== shifts) { shifts = b.shifts; sound.shift(b.shiftedFront, 1 - (tune.shiftTime - 0.06) / 0.5, !b.auto, b.shiftedUp); }
    if (b.missed !== missed) { missed = b.missed; sound.deadClick(); }
    if (b.shiftsDone !== done) { done = b.shiftsDone; sound.shiftLand(b.shiftedFront, b.shiftedUp); }
    if (b.grounded && !wasG && airT > 0.15) { const hard = Math.min(1, b.impact / 7); sound.land(hard); input.rumble(hard, hard * 0.6, 130); }
    airT = b.grounded ? 0 : airT + dt; wasG = b.grounded;
    return i;
  };
  // Quiet hands and a still bike: what the sound hears when nobody rides.
  D.hush = () => sound.quiet();

  // ---- The ride up to somewhere: the bike set down at the start of the way, one small thing about riding to try on it, an arrow if it
  // is not getting any closer, and it rolls to a stop there by itself. Lost, or in the water, and it begins again. ----
  const arrow = (x, z) => { const d = D.toward(b.x, b.z, x, z), f = Math.atan2(aim.x - cam.x, aim.z - cam.z); return `<span class="way" style="transform:rotate(${(-wrap(d - f) * 180 / Math.PI).toFixed(0)}deg)"><svg viewBox="0 0 24 24" width="1.7em" height="1.7em"><path d="M12 2 21 20 12 15 3 20Z" fill="#f7f1e3" stroke="#17181b" stroke-width="1.4" stroke-linejoin="round"/></svg></span>`; };
  D.rideTo = function* ({ way, lesson = null, within = 7, during = null, stop = true, name = '' }) {
    const [ex, ez] = way[way.length - 1], start = () => { const q = way[Math.min(3, way.length - 1)]; D.place(way[0][0], way[0][1], D.toward(way[0][0], way[0][1], q[0], q[1])); D.show('ride'); };
    D.way = way; start(); D.buttons('ride'); D.cat.on = 'basket';
    let k = 0, best = Infinity, lost = 0, t = 0, taught = !lesson, show = 0;
    for (;;) {
      const dt = yield; t += dt;
      const i = D.ride(dt); D.chase(dt);
      while (k < way.length - 1 && Math.hypot(way[k][0] - b.x, way[k][1] - b.z) < 11) k++;           // the next bit of the way
      let near1 = Infinity; for (let j = 0; j < way.length; j += 2) near1 = Math.min(near1, Math.hypot(way[j][0] - b.x, way[j][1] - b.z));
      const d = Math.hypot(ex - b.x, ez - b.z), left = d + (way.length - 1 - k) * 0.6;
      if (left < best - 0.5) { best = left; lost = 0; } else lost += dt;
      show = t < 3.5 || lost > 4 ? 1 : 0;
      S.top(show ? `${arrow(way[k][0], way[k][1])}${name}` : '');
      if (!taught && t > (lesson.after ?? 1)) { S.hint(lesson.words()); if (lesson.done(i, dt, b)) { taught = true; S.hint(); } }
      during?.(dt, i, k);
      if (world.surfaceAt(b.x, b.z) === 'water' || near1 > 60) { yield* S.cut(start); best = Infinity; lost = 0; k = 0; continue; }
      if (d < within || k >= way.length - 1 && d < within * 1.6) break;
    }
    S.hint(); S.top();
    if (stop) { for (let q = 0; q < 3.2 && Math.hypot(b.vx, b.vz) > 0.25;) { const dt = yield; q += dt; D.ride(dt, { still: true }); D.chase(dt); during?.(dt, null, k); } D.hush(); }
    D.buttons(null);
  };

  // ---- His own eyes: standing (or sat) somewhere, looking about with the stick, the keys, the right stick or a finger. ----
  D.eyes = ({ x, z, face, h = 1.62, pitch = 0, fov = 58, turn = [0.9, 0.5], speed = 1.5 }) => {
    const E = { at: ground(x, z, h), yaw: face, pitch, fov, sway: 0, kick: 0, r: V(0, 0, 0), u: V(0, 0, 0), f: V(0, 0, 0),
      aim(dt, slow = 1) {
        const k = E.fov / 58, sx = input.stick.x + input.look.x, sy = input.stick.y - input.look.y;
        E.yaw -= clamp(sx, -1, 1) * speed * k * slow * dt; E.pitch += clamp(sy, -1, 1) * speed * 0.75 * k * slow * dt;
        if (input.using === 'touch') { E.yaw += drag.x * 0.0042 * k; E.pitch -= drag.y * 0.0042 * k; }
        drag.x = drag.y = 0;
        E.yaw = face + clamp(wrap(E.yaw - face), -turn[0], turn[0]); E.pitch = clamp(E.pitch, pitch - turn[1], pitch + turn[1]);
      },
      see() {
        const p = E.pitch + E.kick; E.f.set(Math.sin(E.yaw) * Math.cos(p), Math.sin(p), Math.cos(E.yaw) * Math.cos(p)); E.r.set(-Math.cos(E.yaw), 0, Math.sin(E.yaw)); E.u.crossVectors(E.r, E.f);
        near(true); S.look(E.at, tmp.copy(E.at).add(E.f), E.fov);
      },
      p: (r, u, f) => E.at.clone().addScaledVector(E.r, r).addScaledVector(E.u, u).addScaledVector(E.f, f),   // right, up and ahead of the eyes
    };
    b.x = x; b.z = z;                                       // the light, the ground and the weather follow the bike: it is where he is
    E.see(); D.eye = E; return E;
  };

  // ---- People: they stand, walk, wave; each keeps going beside the scene till it ends. ----
  D.folk = (who, x, z, face, more = {}) => {
    const g = person(who); S.add(g);
    const F = { g, want: { x, y: height(x, z), z, face, rest: 0, ...more }, go: null, y: null, tick: null,
      at: () => V(F.want.x, F.want.y, F.want.z),
      *walk(tx, tz, v = 1.35) { for (;;) { const dt = yield, dx = tx - F.want.x, dz = tz - F.want.z, d = Math.hypot(dx, dz); if (d < 0.06) return; const s = Math.min(d, v * dt); F.want.x += dx / d * s; F.want.z += dz / d * s; F.want.face = Math.atan2(dx, dz); } },
      see(p) { F.want.look = p ? (p.isVector3 ? [p.x, p.y, p.z] : p) : undefined; },
      do(name, to) { act(g, name, to); },
      hand(i, v) { const h = g.userData.life.hands[i]; return h ? g.localToWorld(v.copy(h)) : v.copy(F.at()).setY(F.want.y + 1); } };
    F.step = dt => { F.want.y = F.y ?? height(F.want.x, F.want.z); live(g, dt, F.want); F.tick?.(dt); };
    F.step(0.016);
    S.par((function* () { for (;;) F.step(yield); })());
    return F;
  };
  // Somebody on a city bike, riding along a line of points.
  D.cyclist = (who, parts = CITY[0]) => {
    const g = fuse(buildBike(parts, { lite: true, rider: true, who }), true); S.add(g);
    const u = g.userData, pose = { wheelie: 0, nose: 0, stand: 0, grounded: true, walking: false, skid: false, backing: false, drift: 0, table: 0, lean: 0, steer: 0, crank: 0, foot: 0, pitch: 0 };
    const C = { g, pose, x: 0, z: 0, heading: 0, v: 0, s: 0, line: null, len: 0, top: 3.6, loop: false, looking: null,
      go(pts, { v = 3.6, loop = false, at = 0 } = {}) { C.line = spread(pts, 0.8); C.len = C.line.length - 1; C.s = at; C.top = v; C.loop = loop; C.v = loop ? v : C.v; C.step(0.001); },
      get stopped() { return !C.line || (!C.loop && C.s >= C.len - 0.05); },
      step(dt) {
        if (!C.line) return;
        const togo = C.loop ? 99 : (C.len - C.s) * 0.8, want = C.hold ? 0 : Math.min(C.top, Math.sqrt(2 * 1.1 * Math.max(0, togo)));
        C.v += clamp(want - C.v, -2.5 * dt, 1.2 * dt); if (togo < 0.1) C.v = 0;
        C.s += C.v * dt / 0.8; if (C.loop && C.s >= C.len) C.s -= C.len; C.s = Math.min(C.s, C.len);
        const i = Math.min(C.len - 1, Math.floor(C.s)), k = C.s - i, a = C.line[i], c = C.line[i + 1] ?? a, far = C.line[Math.min(C.len, i + 3)];
        C.x = lerp(a[0], c[0], k); C.z = lerp(a[1], c[1], k);
        const to = Math.hypot(far[0] - C.x, far[1] - C.z) > 0.3 ? Math.atan2(far[0] - C.x, far[1] - C.z) : C.heading, off = wrap(to - C.heading), was = C.heading;
        C.heading = dt > 0.0011 ? C.heading + clamp(off, -2.6 * dt, 2.6 * dt) : to;
        const rate = wrap(C.heading - was) / Math.max(dt, 1e-3), f = [Math.sin(C.heading) * 0.5, Math.cos(C.heading) * 0.5], y = height(C.x, C.z);
        pose.lean += (clamp(-rate * C.v / 9.81, -0.35, 0.35) - pose.lean) * Math.min(1, dt * 5); pose.steer += (clamp(rate / Math.max(1.5, C.v) * 1.05, -0.6, 0.6) - pose.steer) * Math.min(1, dt * 5);
        Object.assign(pose, { x: C.x, y, z: C.z, heading: C.heading, pitch: Math.atan2(height(C.x + f[0], C.z + f[1]) - height(C.x - f[0], C.z - f[1]), 1), vx: Math.sin(C.heading) * C.v, vz: Math.cos(C.heading) * C.v, foot: C.v < 0.25 ? 1 : 0, crank: (pose.crank + C.v * dt * 1.35) % (Math.PI * 2) });
        poseBike(g, pose, C.v > 0.4 && want > C.v - 0.4, dt);
        if (u.rearWheel && !u.spun) for (const w of [u.rearWheel, u.frontWheel]) if (w && C.v) w.rotation.x += C.v * dt / 0.34;
      } };
    S.par((function* () { for (;;) C.step(yield); })());
    return C;
  };
  // A road made into a loop: out on the right hand side, round, and back on the other.
  D.there = (pts, side = 1.7) => {
    const L = spread(pts, 2), lane = s => L.map((p, i) => { const a = L[Math.max(0, i - 1)], c = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [p[0] - (c[1] - a[1]) / d * side * s, p[1] + (c[0] - a[0]) / d * side * s]; });
    const out = lane(1), home = lane(-1).reverse(), bend = (a, c, cx, cz) => Array.from({ length: 5 }, (_, i) => { const k = (i + 1) / 6 * Math.PI, dx = a[0] - cx, dz = a[1] - cz; return [cx + dx * Math.cos(k) + dz * Math.sin(k), cz + dz * Math.cos(k) - dx * Math.sin(k)]; });
    const e = L[L.length - 1], s = L[0];
    return [...out, ...bend(out[out.length - 1], home[0], ...e), ...home, ...bend(home[home.length - 1], out[0], ...s), out[0]];
  };
  // The cat, aboard or on its own feet.
  let catT = 0, wasCat = V(0, 0, 0);
  const catStep = dt => {
    catT += dt;
    const c = D.cat;
    cat.root.visible = c.on !== 'away';
    if (c.on === 'basket') {
      const g = shown === 'ride' ? 0 : 1; if (shown === 'none') { cat.root.visible = false; return; }
      const s = seats[g]; if (!s) return;
      [m, bare][g].updateMatrixWorld(); s.getWorldPosition(tmp); cat.at(tmp.x, tmp.y, tmp.z, b.heading); cat.q.headYaw = 0.35 * Math.sin(catT * 0.5); cat.q.pitch = 0; cat.q.lie = 0; cat.step(dt, 0, catT);
    } else if (c.on === 'ground') { const p = cat.root.position, v = Math.hypot(p.x - wasCat.x, p.z - wasCat.z) / Math.max(dt, 1e-3); wasCat.copy(p); cat.step(dt, v < 6 ? v : 0, catT); }
  };
  let catGo = null;   // the last walk it was sent on: a new one, or being put somewhere, ends the one before
  D.catTo = function* (x, z, v = 1.1) { const p = cat.root.position, going = catGo = {}; D.cat.on = 'ground'; for (;;) { const dt = yield; if (catGo !== going) return; const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.05) return; const s = Math.min(d, v * dt), to = Math.atan2(dx, dz); p.x += dx / d * s; p.z += dz / d * s; p.y = height(p.x, p.z); cat.root.rotation.y += wrap(to - cat.root.rotation.y) * Math.min(1, dt * 7); } };
  D.catSit = (x, z, face) => { catGo = null; D.cat.on = 'ground'; cat.at(x, height(x, z), z, face); wasCat.copy(cat.root.position); };
  D.meow = (v = 0.05) => meow(sound, v);

  // ---- Town: the cat in the basket, down the street and out past the last house. ----
  function* town() {
    clock(8.6);
    const way = spread(P.street.route), last = way.reduce((a, p, i) => { const d = Math.hypot(p[0] - P.lasthouse.x, p[1] - P.lasthouse.z); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1];
    const loop = D.there(way.slice(4, Math.max(8, last - 2)));   // everybody else turns round at the last house
    const people = [['shopper', 0], ['uncle', 1], ['librarian', 2]].map(([w, i], k) => { const c = D.cyclist(TOWN[w], CITY[i]); c.go(loop, { v: 3 + 0.35 * k, loop: true, at: 0 }); c.s = c.len * (0.16 + 0.31 * k); return c; });
    // The man sweeping his step.
    const sw = P.sweeper, man = D.folk(TOWN.sweeper, sw.x, sw.z, sw.face), br = broom(); S.add(br); let st = 0;
    man.tick = dt => {
      st += dt; const k = Math.sin(st * 2.6), near1 = Math.hypot(b.x - man.want.x, b.z - man.want.z);
      man.want.hands = near1 < 9 ? null : [[-0.12 + 0.06 * k, 1.02, 0.3], [0.1 + 0.16 * k, 0.78, 0.4]];
      if (near1 < 9) { man.see([b.x, b.y + 1.5, b.z]); if (!man.said) { man.said = 1; man.do('wave'); } } else man.see(null);
      const f = man.want.face, c = Math.cos(f), s = Math.sin(f), o = (x, y, z, v) => v.set(man.want.x + x * c + z * s, man.want.y + y, man.want.z - x * s + z * c);
      const foot = o(0.12 + 0.3 * (near1 < 9 ? 0 : k), 0.02, 0.62, V(0, 0, 0)), top = o(near1 < 9 ? -0.05 : -0.14 + 0.05 * k, 1.32, 0.24, V(0, 0, 0));
      br.position.copy(foot); br.quaternion.setFromUnitVectors(V(0, 1, 0), top.sub(foot).normalize());
      if (near1 > 9 && near1 < 40 && Math.floor(st * 0.83) !== man.beat) { man.beat = Math.floor(st * 0.83); sound.tone({ type: 'triangle', freq: 90, len: 0.22, vol: 0.02 * (1 - near1 / 40), noise: 1 }); }
    };
    // The bus, to the second.
    const big = makeBus({ to: '44  Harbor' }), stop = P.busstop, near2 = way.reduce((a, p, i) => { const d = Math.hypot(p[0] - stop.x, p[1] - stop.z); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1];
    S.add(big.root);
    const lane = spread(P.street.route, 1).map((p, i, L) => { const a = L[Math.max(0, i - 2)], c = L[Math.min(L.length - 1, i + 2)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [p[0] - (c[1] - a[1]) / d * 1.75, p[1] + (c[0] - a[0]) / d * 1.75]; }), stopAt = lane.reduce((a, p, i) => { const d = Math.hypot(p[0] - stop.x, p[1] - stop.z); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1];
    let bs = Math.min(8, stopAt), bv = 7, wait = 0, off = 0, door = 0;
    big.root.visible = false;
    const busAt = s => { const i = clamp(Math.floor(s), 0, lane.length - 2), k = s - i; return [lerp(lane[i][0], lane[i + 1][0], k), lerp(lane[i][1], lane[i + 1][1], k)]; };
    const busStep = dt => {
      if ((off += dt) < 2.5) return;
      big.root.visible = bs < lane.length - 3;
      if (!big.root.visible) return;
      const here = bs < stopAt ? Math.sqrt(2 * 1.6 * Math.max(0, stopAt - bs)) : 9, mine = Math.hypot(b.x - busAt(bs + 8)[0], b.z - busAt(bs + 8)[1]) < 4.5 && bs + 4 < lane.length;       // never through him
      if (bs >= stopAt - 0.25 && wait < 6.5) { wait += dt; bv = 0; door += ((wait > 0.8 && wait < 5.2 ? 1 : 0) - door) * Math.min(1, dt * 4); big.door(door); if (wait >= 0.8 && !big.hiss) { big.hiss = 1; sound.tone({ type: 'sine', freq: 200, len: 0.5, vol: 0.05, noise: 1 }); } }
      else { bv += clamp((mine ? 0 : Math.min(9, here)) - bv, -4 * dt, 1.3 * dt); big.door(0); }
      bs += bv * dt; big.roll(bv * dt);
      const f = busAt(bs + 3), r = busAt(Math.max(0, bs - 3)), yf = height(...f), yr = height(...r);
      big.root.position.set((f[0] + r[0]) / 2, (yf + yr) / 2, (f[1] + r[1]) / 2); big.root.rotation.set(-Math.atan2(yf - yr, 6), Math.atan2(f[0] - r[0], f[1] - r[1]), 0, 'YXZ');
      const d = Math.hypot(b.x - big.root.position.x, b.z - big.root.position.z);
      if ((big.hum = (big.hum ?? 0) - dt) < 0 && d < 60) { big.hum = 0.16; sound.tone({ type: 'sawtooth', freq: 46 + bv * 4, len: 0.24, vol: 0.05 * (1 - d / 60) }); }
    };
    S.title('Second Best Day Ever'); S.par((function* () { yield* S.wait(4.5); S.title(''); })());
    const lessons = [
      { after: 0.6, words: () => S.btn('pedal', 'Pedal'), done: () => Math.hypot(b.vx, b.vz) > 2.5 },
      { after: 0, words: () => S.btn('stick', 'Steer'), done: (i, dt) => (steered += Math.abs(i?.steer ?? 0) * dt) > 0.6 },
      { after: 0, words: () => S.btn('brakes', 'Front and back brake'), done: i => (i?.front ?? 0) + (i?.rear ?? 0) + (i?.brake ?? 0) > 0.3 || (braked += 1 / 60) > 7 },
    ];
    let steered = 0, braked = 0, at = 0, since = 0, bell = 0;
    const words = { after: 0.6, words: () => lessons[at].words(), done: (i, dt) => { since += dt; if (since > 1.2 && lessons[at].done(i, dt)) { since = 0; if (++at >= lessons.length) return true; } return false; } };
    S.par((function* () { for (;;) { const dt = yield; busStep(dt); for (const c of people) { const d = Math.hypot(c.x - b.x, c.z - b.z), ahead = Math.sin(c.heading) * (b.x - c.x) + Math.cos(c.heading) * (b.z - c.z); c.hold = d < 3.2 && ahead > 0; if (d < 9 && !c.rung && bell <= 0) { c.rung = 1; bell = 3; sound.bell(2300 + 200 * people.indexOf(c)); } } bell -= dt; } })());
    S.dark = 1; S.par(S.fade(0, 1.4));
    yield* D.rideTo({ way, lesson: words, within: 9, stop: false, during: () => {} });
    // Past the last house. The others have all turned round.
    const v = Math.hypot(b.vx, b.vz), h = Math.atan2(b.vx, b.vz), up = cam.clone();
    people[0].go([[people[0].x, people[0].z], [people[0].x, people[0].z]]);
    const c0 = people[0], back = way[Math.max(0, way.length - 22)], bk = D.toward(back[0], back[1], b.x, b.z);
    c0.line = null; Object.assign(c0, { x: back[0], z: back[1] }); c0.go([[back[0], back[1]], [back[0] + Math.sin(bk) * 1.6, back[1] + Math.cos(bk) * 1.6]], { v: 1 });
    S.wide(true);
    const e = [back[0] - Math.sin(bk) * 3.6 + Math.cos(bk) * 1.1, back[1] - Math.cos(bk) * 3.6 - Math.sin(bk) * 1.1];
    S.par((function* () { for (;;) { const dt = yield; D.ride(dt, { change: i => { i.steer = 0; i.pedal = 0.5; i.front = i.rear = i.brake = 0; } }); } })());
    for (let t = 0; t < 4.4;) { t += yield; near(false); S.look(ground(e[0], e[1], 1.9), [b.x, b.y + 1, b.z], lerp(44, 34, ease(t / 4.4))); }
    yield* S.fade(1, 0.8); S.wide(false); D.hush();
  }

  near(false);
  const steps = [{ id: 'town', run: town }, ...stops(D), ...evening(D)];
  const from1 = load().part === 'day' ? load().step : null;
  D.show('none'); D.cat.on = 'away';
  {
    const s = P[{ disc: 'disc', kendama: 'kendama', bird: 'bird', fish: 'pond', cans: 'cans', glide: 'launch', sandwich: 'sandwich', fire: 'fire', corner: 'morning' }[from1]] ?? { x: P.street.route[0][0], z: P.street.route[0][1], face: 0 };
    D.place(s.x, s.z, s.face ?? 0); S.look(ground(s.x, s.z, 2), D.off({ ...s, face: s.face ?? 0 }, 6, 0, 1));
  }
  S.dark = 1;
  S.play(steps, from1 ?? 'town', { each: id => { keep('day', id); D.buttons(null); D.show('none'); D.cat.on = 'away'; near(false); host.fire(null); drag.x = drag.y = drag.tap = 0; }, playing: () => !!S.fingers && input.using === 'touch' })
    .then(() => { S.dark = 1; keep('desk'); location.reload(); });
  const wake = () => sound.start();
  for (const e of ['pointerdown', 'keydown', 'gamepadconnected']) addEventListener(e, wake);
  window.second = S; window.day = D;
  D.frame = dt => {
    if (input.press) wake();
    if (S.frame(dt)) { catStep(dt); air(dt, shown === 'ride' ? Math.hypot(b.vx, b.vz) : 0); updateTiles(b.x, b.z); }
    drag.tap = 0;
    renderer.render(scene, camera);
    if (D.shoot) { const f = D.shoot; D.shoot = null; f(renderer.domElement.toDataURL('image/jpeg', 0.85)); }
  };
  return D;
}
