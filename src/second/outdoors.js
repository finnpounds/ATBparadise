// The world, for the story Second Best Day Ever. main.js loads the world as ever and then lends its frames to this (playWorld): it plays the
// story's parts that happen out there (story.js), one after another. Two ways to play a scene, and a part goes from one to the other as it likes:
//   held   the story has the camera, the buttons and every frame: walks, stops, cutscenes, D.rideTo. The bike is the game's own under the
//          game's own physics, the sky, trees and sounds are the world's, and the people and props are the story's.
//   free   (yield* D.free(...)) the whole game is yours as in Explore, HUD and all, and the story only watches: a goal on the line at the top
//          (D.goal), things the action button offers (D.offer), people standing about (D.folk), words along the bottom (S.say).
// D, the kit every part gets, is all here; docs/second.md says how to use it. Places come by name from places.js.
import { MIRROR } from '../looks.js';
import * as THREE from 'three';
import { tuneFor } from '../tune.js';
import { normalise } from '../catalogue.js';
import { buildBike, poseBike, fuse } from '../bikeMesh.js';
import { hold, cross } from '../thingtrees.js';
import { fine } from '../partMesh.js';
import { person, live, act } from '../peopleMesh.js';
import { MAP_ID, STORY_ID, mapOfPart } from '../maps.js';
import { arrive } from '../year/when.js';
import * as US from '../units.js';
import { PLACES } from './places.js';
import { OWNERS_PLACES } from '../owners/places.js';
import { STUDY_PLACES } from '../study/places.js';
import { WATER_PLACES } from '../water/places.js';
import { TRAIN_PLACES } from '../train/places.js';
import { YEAR_PLACES } from '../year/places.js';
import { keep, load, finish, goingHome, comeBack, setDown } from './save.js';
import { leave } from './boot.js';
import { remember } from './prefs.js';
import { partOf, after, past } from './story.js';
import { TOWN, CITY, nameTag } from './cast.js';
import { createInput } from './input.js';
import { createStage, ease } from './stage.js';
import { music } from '../music.js';
import { freshWind } from '../wind.js';
import { HIS_BIKE, HIS } from './home.js';
import { theCat, meow } from './props.js';
import { awake } from '../soundwake.js';
import { onPost } from './glove.js';
import { sameBench } from './samebench.js';
import { createReadying } from './readying.js';
import { sideFirst, wide } from '../year/sidefirst.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// guest: a scene in the middle of somebody's own game (moments.js), on their own bike in their own clothes: { build, who, name }. Then nothing here is
// the second story's: no parts are run, no save, settings or weather is touched but by the scene itself, and D.end() takes all of it away again.
export async function playWorld(host, guest = null) {
  const { scene, camera, renderer, sound, touch, state, world, bike: b, clock, air, updateTiles, putBike, near } = host, { height } = world;
  const settings = state.settings, P = ({ owners: OWNERS_PLACES, study: STUDY_PLACES, water: WATER_PLACES, train: TRAIN_PLACES, year: YEAR_PLACES }[STORY_ID] ?? PLACES)[MAP_ID], input = createInput({ settings, touch, hands: host.riding.hands, rumble: host.riding.rumble }), rand = Math.random;
  const S = createStage({ renderer, scene, camera, sound, input, onMenu: leave, guest: guest?.name, settings, bike: b, kept: name => { if (!guest) remember(settings, [name]); host.save(); if (name === 'volume' || name === 'music') music.volume(); if (name === 'volume') sound.setVolume(settings.volume); if (name === 'leverFeel') settings.leverFeel ? host.triggers.start() : host.triggers.off(); } }), gone = new AbortController(), listen = (e, f) => addEventListener(e, f, { signal: gone.signal });
  const wear = document.createElement('style'); wear.textContent = 'body.second #touch{z-index:62} body.second #touch .top button:not(:last-child){display:none} body.touching #second .count{bottom:auto;top:16vh} #second .go{display:inline-block;background:#14161acc;border-radius:99px;padding:.45em 1em;text-shadow:none} #second .go i{font-style:normal;color:#ffe27a;margin-left:.7em} #second .way{display:inline-block;margin-right:.6em;font-size:1.25em;line-height:1;vertical-align:-.18em}'; document.head.append(wear);
  if (!guest) Object.assign(state.settings, { daynight: false });
  if (!guest) Object.assign(state.weather, { raining: false, kind: null, sky: 'fair', see: 0.9, next: 99999, wet: 0 });
  const cam = V(0, 0, 0), aim = V(0, 0, 0);
  let build = guest?.build ?? normalise({ ...HIS_BIKE, cargo: 'wald-137' }), tune = tuneFor(build);
  b.tune = tune; b.auto = settings.auto !== false;
  // A part of the story may have a rider and a bike of its own: its file exports rider ({ who, bike, mark }: mark(g) is given the bike as drawn, for a scratch).
  let who = guest?.who ?? HIS, mark = null;
  const make = on => { const g = fine(true, () => buildBike(build, { rider: on, who })); mark?.(g); fuse(g); scene.add(g); return g; };
  let m, bare, seats;
  const made = () => { if (m) return; m = make(true); bare = make(false); seats = [m, bare].map(g => { let s = null; g.traverse(o => { if (o.userData.basket && !s) s = o; }); return s; }); };   // a guest's two bikes are made when first looked at: many a scene has none
  const dress = parts => { m?.removeFromParent(); bare?.removeFromParent(); m = bare = undefined; build = normalise(parts); tune = tuneFor(build); b.tune = tune; b.ring = Math.min(b.ring, tune.rings.length - 1); b.cog = Math.min(b.cog, tune.cogs.length - 1); if (!guest) made(); };      // (the gear you were in on your own bike may be one this one hasn't got)
  if (guest) b.tune = tune = host.riding.tune();      // your own bike in your own game, as worn and as loaded as it is
  if (!guest) dress(build);
  const D = { S, P, V, lerp, clamp, wrap, ease, world, height, input, sound, scene, camera, b, get m() { made(); return m; }, get bare() { made(); return bare; }, get build() { return build; }, state, clock, host, rand, act, HIS, get who() { return who; }, TOWN, CITY, get build1() { return build; }, cam, aim, near };

  // What he rides from here on, in scenes the story holds: a build's parts (HIS_BIKE unless a part says else).
  D.dress = (parts = { ...HIS_BIKE, cargo: 'wald-137' }, by = {}) => { const was = shown; who = by.who ?? who; mark = 'mark' in by ? by.mark : mark; dress(parts); D.show(was); };

  // ---- Buttons on the glass: a riding set, a kendama set, or none and the whole screen is the button. ----
  D.buttons = kind => { S.fingers = !!kind; touch.layout(kind === 'ride' ? null : kind || 'none'); document.getElementById('touch')?.style.setProperty('display', kind ? '' : 'none'); };
  D.buttons(null);
  // A finger dragged over the picture aims; a short tap is a tap.
  const drag = D.drag = { x: 0, y: 0, tap: 0, on: false }; let from = null;
  listen('pointerdown', e => { if (e.target.closest?.('button,#choose')) return; from = { x: e.clientX, y: e.clientY, far: 0, t: performance.now(), id: e.pointerId }; drag.on = true; });
  listen('pointermove', e => { if (from?.id !== e.pointerId) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; drag.x += input.mirror ? -dx : dx; drag.y += dy; from.far += Math.hypot(dx, dy); from.x = e.clientX; from.y = e.clientY; });
  const up = () => { if (from && from.far < 14 && performance.now() - from.t < 400) drag.tap = 1; from = null; drag.on = false; };
  listen('pointerup', up); listen('pointercancel', () => { from = null; drag.on = false; });

  // ---- Where things are ----
  const ground = D.ground = (x, z, up = 0) => V(x, height(x, z) + up, z);
  D.off = (p, ahead, left = 0, up = 0) => { const s = Math.sin(p.face), c = Math.cos(p.face), x = p.x + s * ahead + c * left, z = p.z + c * ahead - s * left; return ground(x, z, up); };   // ahead of a place and to its left
  D.toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // A line of points along the trail nearest to `to`, ending there, some meters long, coming from the side `prev` is on.
  const spread = (pts, step = 2) => { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / step)); for (let k = 1; k <= n; k++) out.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]); } return out; };
  D.spread = spread;
  // A way with nothing standing in it. Where a tree, a post or a hedge is within ROOM of the line, that stretch bows round it, to whichever side
  // needs less. The same number of points, and the two ends stay put.
  const ROOM = 1.3, hit = (x, z) => world.bikeBlocked(x, z, 0) || world.blocked(x, z, 0.3, undefined, ROOM);
  D.clear = way => {
    const n = way.length - 1, out = way.map(p => [...p]), tight = (L, i) => hit(...L[i]) || i < n && hit((L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2);
    const side = way.map((p, i) => { const a = way[Math.max(0, i - 2)], c = way[Math.min(n, i + 2)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [(c[1] - a[1]) / d, -(c[0] - a[0]) / d]; });
    for (let i = 4; i < n - 4; i++) {
      if (!tight(out, i)) continue;
      let j = i; while (j < n - 5 && (tight(out, j + 1) || tight(out, j + 2))) j++;
      const ease4 = q => q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q), from = i, bow = off => out.map((p, k) => { const w = off * ease4((k - from + 5) / 4) * ease4((j + 5 - k) / 4) * ease4(k / 3) * ease4((n - k) / 3); return [p[0] + side[k][0] * w, p[1] + side[k][1] * w]; });
      for (const off of [0.7, -0.7, 1.4, -1.4, 2.1, -2.1, 2.8, -2.8, 3.6, -3.6, 4.5, -4.5]) { const L = bow(off); let ok = true; for (let k = Math.max(1, i - 5); ok && k <= Math.min(n - 1, j + 5); k++) ok = !tight(L, k) && world.surfaceAt(...L[k]) !== 'water'; if (ok) { L.forEach((p, k) => { out[k] = p; }); break; } }
      i = j;
    }
    return out;
  };
  // A marked way with a trunk down across it: the trunk is sawn out, and stays so in this save.
  D.sawn = way => { world.DEADFALL.forEach((d, i) => { if (!d.cleared && way.some(q => Math.hypot(q[0] - d.x, q[1] - d.z) < 5)) host.workDone({ kind: 'deadfall', i }); }); return way; };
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
  let shown = 'none', yaw = 0, camSet = false, eyes = null, eyed = false, near0 = camera.near;   // eyes: the bike as drawn that is being seen from its rider's own eyes
  const tmp = V(0, 0, 0);
  // 'ride' (him on it), 'stand' (parked, nobody on it) or 'none'.
  D.show = how => { shown = how; if (how !== 'none') made(); if (m) { m.visible = how === 'ride'; bare.visible = how === 'stand'; } b.onStand = how === 'stand'; };
  // You and your bike, for a scene that wants you in the water under you (looks.js draws there only what is on the mirror's layer).
  D.mirrored = () => { made(); const q = m; q?.layers.enable(MIRROR); S.later(() => q?.layers.disable(MIRROR)); };
  D.pose = (pedalling, dt) => { const g = shown === 'ride' ? m : bare; if (shown !== 'none') poseBike(g, b, pedalling, dt); };
  D.place = (x, z, heading) => { putBike(x, z, heading); camSet = false; yaw = 0; b.onStand = false; Object.assign(b, { looped: false, crashed: false, lean: 0, steer: 0, cruise: undefined }); host.riding.placed(); updateTiles(x, z); D.pose(false, 0.02); };
  D.park = (p, ahead = -2, left = 2, turn = 0.5) => { const q = D.off(p, ahead, left); D.place(q.x, q.z, p.face + turn); D.show('stand'); D.pose(false, 0.02); };
  // Behind him, or out of his eyes with First person on: Explore's own camera, with the settings it has there. With far and up it is a scene's picture of a ride
  // instead, that near and that high.
  D.chase = (dt, far = null, up = 2.35) => {
    if (far === null) {
      const { pad, look } = input;
      near(false); if (camSet) camera.position.copy(cam); host.riding.view(dt, { pad, lookX: look.x, lookY: look.y }, D.m, !camSet, who); camSet = true;
      cam.copy(camera.position); if (host.riding.first()) { eyes = m; aim.set(0, 0, -4).applyQuaternion(camera.quaternion).add(cam); eyed = true; } else aim.set(b.x, b.y + 1.05, b.z);
      return;
    }
    const v = Math.hypot(b.vx, b.vz), h = v > 0.8 ? Math.atan2(b.vx, b.vz) : b.heading;
    yaw += input.look.x * -2.4 * dt; if (!input.look.x && v > 1) yaw *= Math.exp(-dt * 1.6);
    const a = h + yaw, x = b.x - Math.sin(a) * far, z = b.z - Math.cos(a) * far, y = Math.max(b.y + up, height(x, z) + 1.1), q = camSet ? 1 - Math.exp(-dt * 5) : 1, w = camSet ? 1 - Math.exp(-dt * 9) : 1;
    cam.set(lerp(cam.x, x, q), lerp(cam.y, y, q), lerp(cam.z, z, q));
    aim.set(lerp(aim.x, b.x + Math.sin(h) * 1.6, w), lerp(aim.y, b.y + 1.05, w), lerp(aim.z, b.z + Math.cos(h) * 1.6, w));
    camSet = true; near(false); S.look(cam, aim, lerp(camera.fov, 56 + Math.min(8, v * 0.7), q));
  };
  D.ride = (dt, { still = false, change = null } = {}) => {
    const i = input.ride(b, dt); i.walk = 0;            // (nobody gets off and walks in the middle of a scene)
    if (still) Object.assign(i, { pedal: 0, front: 0.4, rear: 0.4, steer: 0, hop: 0, hopHeld: 0, stand: 0, lean: 0, back: 0 });
    change?.(i);
    // Explore's riding, all of it (Finn, 2026-12-26: "bike changes in main game should be consistent throughout the other stories"): main.js yourRide, riding.js.
    host.riding.step(i, dt, input.pad);
    D.pose(host.riding.turning(i), dt);
    host.riding.heard(i, dt, { pad: input.pad });
    return i;
  };
  // Quiet hands and a still bike: what the sound hears when nobody rides.
  D.hush = () => sound.quiet();

  // ---- The ride up to somewhere: the bike set down at the start of the way, one small thing about riding to try on it, the way shown all along
  // it (D.guide), and it rolls to a stop there by itself. Lost, or in the water, and it is set down again a little way back. ----
  const arrow = '<span class="way"><svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 2 21 20 12 15 3 20Z" fill="#ffd84a"/></svg></span>';
  // Where to go (Finn, 2026-12-24, of the first ride through town: "where to go is a little confusing"). At the top, as the game's own goal line has it:
  // an arrow along the way, the place, and how far it is by the way. On the ground, arrows in yellow chalk: one every ten meters on a straight, every five round a bend
  // and over an open square. They are one mesh, laid on the land. step(k): k is the next point of the way. off() takes it all away.
  const CHALK = [[0, 1.15], [0.85, -0.15], [0.85, -0.85], [0, 0.45], [-0.85, -0.85], [-0.85, -0.15]], FACES = [0, 1, 3, 1, 2, 3, 0, 3, 5, 5, 3, 4];   // to its left, ahead (m); every face looks up
  D.guide = (way, name, marks = true, floor = -Infinity) => {
    const left = new Float32Array(way.length); for (let i = way.length - 2; i >= 0; i--) left[i] = left[i + 1] + Math.hypot(way[i + 1][0] - way[i][0], way[i + 1][1] - way[i][1]);
    const at = i => way[clamp(i, 0, way.length - 1)], head = i => D.toward(...at(i - 1), ...at(i + 1)), v = [], n = [], idx = [], put = [];
    for (let i = 5, last = -99; i < way.length - 3; i++) {
      const bend = Math.abs(wrap(D.toward(...at(i), ...at(i + 5)) - D.toward(...at(i - 5), ...at(i)))) > 0.3;
      if (left[Math.max(0, last)] - left[i] < (bend ? 5 : 10) && last >= 0) continue;
      last = i; put.push(i); const f = head(i), sn = Math.sin(f), cs = Math.cos(f), o = v.length / 3;
      for (const [l, a] of CHALK) { const x = way[i][0] + sn * a + cs * l, z = way[i][1] + cs * a - sn * l; v.push(x, Math.max(floor, height(x, z) + 0.05), z); n.push(0, 1, 0); }
      idx.push(...FACES.map(q => q + o));
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(idx);
    // A way that comes back over itself (Standing Water, "round, and in again from the other end"): the arrows of the way back lay across those of the way out.
    // They wait till he has been past those, and those go once he has.
    const over = put.map(i => put.find(j => left[j] - left[i] > 20 && Math.hypot(at(j)[0] - at(i)[0], at(j)[1] - at(i)[1]) < 6) ?? -1), twice = over.some(j => j >= 0);
    const chalk = S.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xffd84a, emissive: 0x7a6012, transparent: true, opacity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })));
    chalk.material.defines = { WL_PLAIN: '' }; chalk.visible = marks; S.top(`<span class="go">${arrow}${name}<i></i></span>`); const go = S.el.top.querySelector('.go'), turn = go.querySelector('.way'), far = go.querySelector('i'), flip = () => input.mirror ? -1 : 1;   // the picture may be the wrong way round (Standing Water)
    return {
      step(k) {
        if (twice) { const from = put.findIndex(i => i >= k - 7), to = put.findIndex((i, m) => m >= from && over[m] >= k); g.setDrawRange(Math.max(0, from) * FACES.length, from < 0 ? 0 : ((to < 0 ? put.length : to) - from) * FACES.length); }
        const q = at(k + 2), to = US.far(left[k] + Math.hypot(way[k][0] - b.x, way[k][1] - b.z)), d = D.toward(b.x, b.z, q[0], q[1]), f = Math.atan2(aim.x - cam.x, aim.z - cam.z);
        turn.style.transform = `rotate(${(-wrap(d - f) * flip() * 180 / Math.PI).toFixed(0)}deg)`; if (far.textContent !== to) far.textContent = to;
      },
      off() { S.top(); chalk.removeFromParent(); g.dispose(); chalk.material.dispose(); },
    };
  };
  // A ride with no way to keep to (a flooded square, an avenue in the rain): ridden into deep water, or a long way off, it is set down again at home ({ x, z, face }), as on one that has.
  D.astray = function* (home, r = 130) { if (world.surfaceAt(b.x, b.z) === 'water' || Math.hypot(b.x - home.x, b.z - home.z) > r) yield* S.cut(() => D.place(home.x, home.z, home.face)); };
  // set: false: ridden on from where the bike is and as fast as it goes, with nothing set down first.
  // marks: false: no chalk on the ground, only the arrow at the top. floor: the chalk no lower than this (on a lake that is only just freezing).
  // clear: false: the way as given, over whatever lies on it (a log to hop). change(i): what the legs and hands do, changed before the bike hears of it.
  D.rideTo = function* ({ way, lesson = null, within = 7, during = null, until = null, stop = true, name = '', set = true, clear = true, change = null, marks = true, floor = -Infinity, edge = 60, lost = null, back = null }) {      // edge: how far off the way, in meters, before you are put back on it; lost(): put back now, and to where; back(k): where to, instead of the usual
   
    if (clear) way = D.clear(way);
    let foot = false;      // set down standing: a foot stays on the ground till you do something, or on a slope it rolls off backward by itself
    const [ex, ez] = way[way.length - 1], start = (n = 0, v = 0) => { foot = !v; const p = way[n], q = way[Math.min(n + 3, way.length - 1)]; D.place(p[0], p[1], D.toward(p[0], p[1], q[0], q[1])); b.vx = Math.sin(b.heading) * v; b.vz = Math.cos(b.heading) * v; D.show('ride'); };
    D.way = way; if (set) start(); else D.show('ride'); D.buttons('ride'); D.cat.on = 'basket';
    let k = 0, t = 0, taught = !lesson, jam = 0, out = 0; const guide = D.guide(way, name, marks, floor);
    for (;;) {
      const dt = yield; t += dt;
      const i = D.ride(dt, { change: i => { change?.(i); if (foot && (i.pedal > 0.05 || Math.abs(i.steer) > 0.3 || i.hop || i.hopHeld)) foot = false; if (foot) i.front = i.rear = 1; } }); if (foot) i.front = i.rear = 0; D.chase(dt);
      while (k < way.length - 1 && Math.hypot(way[k][0] - b.x, way[k][1] - b.z) < 11) k++;           // the next bit of the way
      for (let j = Math.min(way.length - 1, k + 25); j > k; j--) if (Math.hypot(way[j][0] - b.x, way[j][1] - b.z) < 8) k = j;   // swung wide past it: go by what is near, or the arrow points back
      let near1 = Infinity, by = 0; for (let j = 0; j < way.length; j += 2) { const q = Math.hypot(way[j][0] - b.x, way[j][1] - b.z); if (q < near1) { near1 = q; by = j; } }
      const d = Math.hypot(ex - b.x, ez - b.z);
      guide.step(k);
      if (!taught && t > (lesson.after ?? 1)) { S.hint(lesson.words()); if (lesson.done(i, dt, b)) { taught = true; S.hint(); } }
      during?.(dt, i, k); if (until?.()) break;
      jam = i?.pedal > 0.5 && Math.hypot(b.vx, b.vz) < 0.4 ? jam + dt : 0;   // pushing at the pedals and going nowhere: in among the trees, most likely
      out = edge < 60 && near1 > edge * 0.6 ? out + dt : 0; const to = lost?.();                     // off a road you are meant to stay on: straight back onto it, still rolling
      if (to != null || edge < 60 && (near1 > edge || out > 2.5)) { jam = out = 0; k = clamp(to ?? back?.(by) ?? by, 0, way.length - 5); yield* S.cut(() => start(k, 5), 0.3); continue; }
      if (world.surfaceAt(b.x, b.z) === 'water' || near1 > 60 || jam > 4) { jam = 0; k = clamp(back?.(k - 14) ?? k - 14, 0, way.length - 5); yield* S.cut(() => start(k)); continue; }   // a little way back, not all of it
      if (d < within || k >= way.length - 1 && d < within * 1.6) break;
    }
    S.hint(); guide.off();
    if (stop) { for (let q = 0; q < 3.2 && Math.hypot(b.vx, b.vz) > 0.25;) { const dt = yield; q += dt; D.ride(dt, { still: true }); D.chase(dt); during?.(dt, null, k); } D.hush(); }
    D.buttons(null);
  };

  // ---- His own eyes: standing (or sat) somewhere, looking about with the stick, the keys, the right stick or a finger. ----
  D.eyes = ({ x, z, face, h = 1.62, pitch = 0, fov = 58, turn = [0.9, 0.5], speed = 1.5 }) => {
    let ry = 0, rp = 0;                                     // how far past the edge a turn to somewhere new may still be, on its way in
    const E = { at: ground(x, z, h), yaw: face, pitch, fov, sway: 0, kick: 0, r: V(0, 0, 0), u: V(0, 0, 0), f: V(0, 0, 0),
      aim(dt, slow = 1) {
        const k = E.fov / 58, sx = input.stick.x + input.look.x, sy = input.stick.y - input.look.y;
        E.yaw -= clamp(sx, -1, 1) * speed * k * slow * dt; E.pitch += clamp(sy, -1, 1) * speed * 0.75 * k * slow * dt;
        if (input.using === 'touch') { E.yaw += drag.x * 0.0042 * k; E.pitch -= drag.y * 0.0042 * k; }
        drag.x = drag.y = 0;
        const Y = Math.max(turn[0], ry), P = Math.max(turn[1], rp), dy = clamp(wrap(E.yaw - face), -Y, Y), dp = clamp(E.pitch - pitch, -P, P);
        E.yaw = face + dy; E.pitch = pitch + dp; ry = Math.min(ry, Math.abs(dy)); rp = Math.min(rp, Math.abs(dp));
      },
      // From here on it is there he looks about, not where he began. Nothing jumps: he may come to it from wherever he was looking.
      face(y, p) { face = y; pitch = p; ry = Math.abs(wrap(E.yaw - y)); rp = Math.abs(E.pitch - p); },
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
    const g = who.isObject3D ? who : person(who); S.add(g);
    const F = { g, want: { x, y: height(x, z), z, face, rest: 0, ...more }, go: null, y: null, tick: null,
      at: () => V(F.want.x, F.want.y, F.want.z),
      *walk(tx, tz, v = 1.35) { for (;;) { const dt = yield, dx = tx - F.want.x, dz = tz - F.want.z, d = Math.hypot(dx, dz); if (d < 0.06) return; const s = Math.min(d, v * dt); F.want.x += dx / d * s; F.want.z += dz / d * s; F.want.face = Math.atan2(dx, dz); } },
      see(p) { F.want.look = p ? (p.isVector3 ? [p.x, p.y, p.z] : p) : undefined; },
      do(name, to) { act(g, name, to); },
      hand(i, v) { const h = g.userData.life.hands[i]; return h ? g.localToWorld(v.copy(h)) : v.copy(F.at()).setY(F.want.y + 1); } };
    // Gone offline: stopped dead as they were, however long; F.still = false and they come round. F.tag(name): a player's name over their head.
    F.still = false; F.tag = words => { F.label?.removeFromParent(); F.label = words ? nameTag(words) : null; if (F.label) { F.label.position.y = (who.look?.height ?? 176) / 100 + 0.34; g.add(F.label); } };
    F.step = dt => { if (F.still) return; F.want.y = F.y ?? height(F.want.x, F.want.z); live(g, dt, F.want); F.tick?.(dt); };
    F.step(0.016);
    F.gone = false; F.leave = () => { F.gone = true; S.drop(g); };   // before the scene ends
    S.par((function* () { while (!F.gone) F.step(yield); })());
    return F;
  };
  // Somebody on a city bike, riding along a line of points.
  D.cyclist = (who, parts = CITY[0]) => {
    const g = fuse(buildBike(parts, { lite: true, rider: true, who }), true); S.add(g);
    const u = g.userData, pose = { wheelie: 0, nose: 0, stand: 0, grounded: true, walking: false, skid: false, backing: false, drift: 0, table: 0, lean: 0, steer: 0, crank: 0, foot: 0, pitch: 0 };
    const C = { g, pose, x: 0, z: 0, heading: 0, v: 0, s: 0, line: null, len: 0, top: 3.6, loop: false, looking: null,
      go(pts, { v = 3.6, loop = false, at = 0 } = {}) { C.line = spread(pts, 0.8); C.len = C.line.length - 1; C.s = at; C.top = v; C.loop = loop; C.v = loop ? v : C.v; C.step(0.001); },
      get stopped() { return !C.line || (!C.loop && (C.len - C.s) * 0.8 < 0.1); },      // the same hand's breadth from the end at which step() stops him: any less and he never counts as there
      step(dt) {
        if (!C.line) return;
        const togo = C.loop ? 99 : (C.len - C.s) * 0.8, want = C.hold ? 0 : Math.min(C.top, Math.sqrt(2 * 1.1 * Math.max(0, togo)));
        C.v += clamp(want - C.v, -2.5 * dt, 1.2 * dt); if (togo < 0.1) C.v = 0;
        C.s += C.v * dt / 0.8; if (C.loop && C.s >= C.len) C.s -= C.len; C.s = Math.min(C.s, C.len);
        const i = Math.min(C.len - 1, Math.floor(C.s)), k = C.s - i, a = C.line[i], c = C.line[i + 1] ?? a, far = C.line[Math.min(C.len, i + 3)];
        C.x = lerp(a[0], c[0], k); C.z = lerp(a[1], c[1], k);
        const to = Math.hypot(far[0] - C.x, far[1] - C.z) > 0.3 ? Math.atan2(far[0] - C.x, far[1] - C.z) : C.heading, off = wrap(to - C.heading), was = C.heading;
        C.heading = dt > 0.0011 ? C.heading + clamp(off, -2.6 * dt, 2.6 * dt) : to;
        C.lay(dt, was, want > C.v - 0.4);
      },
      // Drawn where x, z, heading and v say, for a scene that steers him itself (line: null, then to()). was: the heading before. lift: off the ground, in a hop.
      lay(dt, was, pushing, lift = 0) {
        const rate = wrap(C.heading - was) / Math.max(dt, 1e-3), f = [Math.sin(C.heading) * 0.5, Math.cos(C.heading) * 0.5], y = height(C.x, C.z) + lift;
        pose.lean += (clamp(-rate * C.v / 9.81, -0.35, 0.35) - pose.lean) * Math.min(1, dt * 5); pose.steer += (clamp(rate / Math.max(1.5, C.v) * 1.05, -0.6, 0.6) - pose.steer) * Math.min(1, dt * 5);
        Object.assign(pose, { x: C.x, y, z: C.z, heading: C.heading, pitch: Math.atan2(height(C.x + f[0], C.z + f[1]) - height(C.x - f[0], C.z - f[1]), 1), vx: Math.sin(C.heading) * C.v, vz: Math.cos(C.heading) * C.v, foot: C.v < 0.25 ? 1 : 0, crank: (pose.crank + C.v * dt * 1.35) % (Math.PI * 2) });
        poseBike(g, pose, C.v > 0.4 && pushing, dt);
        if (u.rearWheel && !u.spun) for (const w of [u.rearWheel, u.frontWheel]) if (w && C.v) w.rotation.x += C.v * dt / 0.34;
      },
      // Toward x, z at up to v, turning no quicker than a bike does.
      to(dt, x, z, v, lift = 0) {
        const dx = x - C.x, dz = z - C.z, d = Math.hypot(dx, dz), was = C.heading, s = Math.min(d, C.v * dt); C.line = null;
        C.v += clamp(Math.min(v, d * 2.2) - C.v, -9 * dt, 5 * dt); if (d > 0.02) { C.x += dx / d * s; C.z += dz / d * s; }
        if (d > 0.3) C.heading += clamp(wrap(Math.atan2(dx, dz) - C.heading) * Math.min(1, dt * 6), -3.2 * dt, 3.2 * dt);
        C.lay(dt, was, d > 0.6, lift);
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
    if (guest || STORY_ID !== 'second') { cat.root.visible = false; return; }   // the cat is his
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

  // ---- At home, in the middle of things: a scene in his room (home.js) over the world, which waits. run(H) is a generator, or a list of steps. ----
  D.home = function* (run, how = {}) {
    let over = false; D.hush(); sound.hush(0);           // the world outside is not heard in his room, which has sounds of its own
    inside = import('./home.js').then(({ openHome }) => { const H = openHome({ ...how, how: { settings, leave } }); return H.run(typeof run === 'function' ? [{ id: S.step, run: () => run(H) }] : run(H)); }).catch(e => console.error(e)).then(() => { S.back(); window.second = S; document.body.classList.toggle('second', !free); inside = null; over = true; sound.setVolume(settings.volume); sound.hush(1); });
    S.dark = 1;
    while (!over) yield;
  };

  // What the world looks like from there (as S.look has it), for his screen: `yield* D.picture(from, to, fov)` gives an image for H.prompt's screen, { picture }. In a held scene, in the black.
  D.picture = function* (from, to, fov = 56) { const img = new Image(); let up = false; img.onload = img.onerror = () => { up = true; }; near(false); for (let i = 0; i < 3; i++) { S.look(from, to, fov); yield; } D.shoot = url => { img.src = url; }; S.look(from, to, fov); yield* S.until(() => up, 4); return img; };

  // ---- The weather, which is what the story is about (docs/second.md, "Seasons and weather"). ----
  // sky(kind): 'clear', 'fair', 'high' (thin cloud), 'grey', 'fog', 'broken' (sun and shade), 'mackerel', 'towers', 'rain', 'shower', 'storm', 'drizzle', 'sunshower', 'thunder' or 'snow', whatever the month, until it is changed; sky() gives it back to the
  // game. wind in mph (0: dead still), from a compass heading in radians as wind.js has it. ease: true comes over in the weather's own time, a number in about so many seconds, in place of all at once.
  // In Story mode a day keeps its weather (Finn, 2026-12-30: "weather continuity with the story is kind of important ... I don't know how exactly to fix that and still have days cycle"): a step later in the same day begins under
  // the sky the last one ended with, a train ride in between or not, and its own comes over it in OVER seconds, seen. A new day, another month (a puddle) or cut: true has its own at once.
  let skyIs = null; const OVER = 14, SKY = 'altbike.storysky', year = STORY_ID === 'year' && !guest;
  if (year) S.ready = () => host.turned();      // (no light comes up on last month's trees)
  const same = (l, h, m) => l && Math.abs(l.month - m) < 0.05 && h >= l.hour && h - l.hour < 9;
  D.sky = (kind = null, { wind, from, ease = false, cut = false } = {}) => {
    if (year && kind && !ease) {
      const hour = host.hour(), month = state.year ?? 0; let last = null; try { last = JSON.parse(sessionStorage.getItem(SKY)); } catch { /* none */ }
      if (!cut && same(last, hour, month) && last.kind !== kind) { if (skyIs !== last.kind) D.sky(last.kind, { wind, from, cut: true }); ease = OVER; }
    }
    if (year && kind) try { sessionStorage.setItem(SKY, JSON.stringify({ kind, hour: host.hour(), month: state.year ?? 0 })); } catch { /* a private window */ }
    const W = state.weather, wet = ['rain', 'shower', 'storm', 'snow', 'drizzle', 'sunshower', 'thunder'].includes(kind); skyIs = kind;
    host.flakes(kind === 'snow' ? true : wet ? false : null);
    Object.assign(W, { raining: wet, kind: wet ? { shower: 'passing', storm: 'steady', snow: 'shower', drizzle: 'drizzle', sunshower: 'sun', thunder: 'thunder' }[kind] ?? 'shower' : null, next: kind ? 1e9 : 600, plan: [] }, guest ? { next: 600 } : {}, wet ? {} : { sky: kind ?? 'fair', see: 0.9 });
    if (!ease) { host.freshSky(); host.freshFall(); } else if (typeof ease === 'number') { host.skyIn(ease); S.later(() => host.skyIn(null)); }
    if (wind !== undefined || from !== undefined) { const A = state.wind ??= freshWind(), v = (wind ?? A.speed * 2.237) / 2.237, gust = wet ? 1.5 : 0; A.goal = Math.max(-gust, v - gust); A.goalFrom = from ?? A.from; A.next = 1e9; if (!ease) { A.speed = v; A.from = A.goalFrom; } } else if (!kind && state.wind) state.wind.next = 0;
  };
  // A room put up over the land: no rain or snow in it till the step ends. What it takes: dryIn in main.js.
  D.dry = room => { host.dry(room); S.later(() => host.dry(null)); };
  // sunset(name): this one and no other, evening or morning, until it is changed: 'plain' (an average one), 'gold', 'ember' (red), 'rose' (pink), 'slit' (with sky 'grey': dark cloud
  // and a clear strip under it that the sun drops into), 'storm'. sunset() lets the clouds decide again.
  D.sunset = (name = null) => { host.sunset(name); host.freshSky(); };
  // rush: the hours, and the months, running. days: hours of the sun to a second; months: months to a second. on() is asked how fast, 0 to 1, every frame. Ends with stop().
  D.rush = ({ hours = 0, months = 0, hour = 12, month = null, on = () => 1 } = {}) => {
    const T = { hour, month, stop: null }; let going = true;
    S.par((function* () { while (going) { const dt = yield, k = on(); T.hour = ((T.hour + hours * k * dt) % 24 + 24) % 24; clock(T.hour); if (T.month !== null) { T.month = ((T.month + months * k * dt) % 12 + 12) % 12; host.month(T.month); } } })());
    T.stop = () => { going = false; }; S.later(T.stop); return T;
  };
  // sun(f): it isn't where it should be: f(hour, { up, south, east }) gives any of the three: up is its height in radians, south and east the way to it over the ground. sun() puts it right. Right again when the step ends.
  D.sun = (f = null) => { host.sun(f); if (f) S.later(() => host.sun(null)); };

  // ---- The game's own hands on it. run is a generator that watches and waits; when it returns the story has the frames again. ----
  // goal: words and where, for the line at the top and the pin; or null. offers: what the action button has here, on the bike and on foot.
  let free = false, inside = null, goal = null, offers = [], within = 0; const kept = [];      // kept: the goal each small scene (D.aside) will put back; within: it is one of them that is speaking
  D.goal = (words, at = null, progress = '') => { goal = words ? { goal: words, progress: progress && !/^\s/.test(progress) ? ` · ${progress}` : progress,   // 'up to' and '0 of 4' need something between them
    who: '', target: at && { x: at.x, z: at.z }, ...(at ? { x: at.x, z: at.z } : {}) } : null; if (!within) for (const k of kept) k.goal = goal; };
  // An offer at a place (or on a person: at() is asked every time): within r meters, words like "talk to Murph", go() when taken. Returns what takes it away again.
  // v: the fastest you may be riding for it, m/s: a thing to do at a roll says so.
  // low: gives way to any other thing to do there. The train's is good all over a station, and would hide the phone on its platform.
  // idle: a thing nobody sent you to do. From a board or skis, stepping off comes before it (main.js wanted).
  D.offer = (where, words, go, r = 4, v = 2.5, low = false, idle = false) => { const o = { where, words, go, r, v, low, idle }; offers.push(o); const off = () => { offers = offers.filter(q => q !== o); }; S.later(off); return off; };
  // D.apart: { id, words }: you are through a puddle in the middle of a free stretch (nothing sets it since 2027-01-02, when year/snowjobs.js's lamp stopped going through), and only its own things are there to do: the offers with these words, and the one mission.
  // D.sidesAt: where the side missions stand, in Story mode: one within reach comes before anything else there (year/sidefirst.js). A game's flag (mountgames.js offer) counts as one: the train's button reached over High Flange's horse paintball.
  D.offered = (x, z) => { const l = offers.map(o => ({ o, p: D.apart && !D.apart.words.includes(o.words) ? null : typeof o.where === 'function' ? o.where() : o.where })).map(q => ({ ...q, d: q.p ? Math.hypot(q.p.x - x, q.p.z - z) : 1e9 })).filter(({ o, d }) => d < (D.sidesAt ? wide(o) : o.r)).sort((a, b) => a.o.low - b.o.low), p = D.sidesAt && window.mountGames?.offer(x, z); if (p) l.push({ o: { words: p.label, go: p.go, r: 6, v: 2.5, low: false }, p: p.at, d: Math.hypot(p.at.x - x, p.at.z - z) }); return D.sidesAt && l.length ? sideFirst(l, p ? [...D.sidesAt(), { title: p.name, at: p.at }] : D.sidesAt(), { x, z }, goal?.target) : l.map(q => q.o); };
  // What the button has when nothing else here wants it, wherever he has stopped: D.last = { words, go }, or null. On foot, not right by the bike, where it gets on.
  D.last = null;
  // Waits until the button is pressed there.
  D.taken = function* (where, words, r, low = false) { let hit = false; const off = D.offer(where, words, () => { hit = true; }, r, 2.5, low); while (!hit) yield; off(); };
  // Where the player is, on the bike or on foot, and getting there.
  D.me = () => host.me();
  D.reach = function* (p, r = 8) { for (;;) { const q = D.me(); if (Math.hypot(q.x - p.x, q.z - p.z) < r && !host.aloft?.()) return; yield; } };       // (flying over the place is not being there)
  // Somebody says their lines along the bottom, looking at you, and you can ride on meanwhile.
  D.talk = function* (F, lines) { F.see(V(D.me().x, D.me().y + 1.5, D.me().z)); for (const l of [lines].flat()) yield* S.line(l); F.see(null); };
  // The side things that live on the island by themselves, each built by somebody else and each there only if its switch is: all of them off while the story has the frames,
  // and only what a free stretch asks for on in it: extras: { weather: true, movie: true, radio: true, rounds: true, domino: true, cozy: ['sauna', ...] } (rounds: the cat's). 'all' is everything, for after the end.
  const COZY = ['sauna', 'balloon', 'market', 'bar', 'phone', 'leaves'];
  D.extras = (on = {}) => { const all = on === 'all'; window.homeWeather?.hold?.(!(all || on.weather)); window.movie?.on?.(all || !!on.movie); window.radio?.on?.(all || !!on.radio); window.rounds?.on?.(all || !!on.rounds); window.dominoStreet?.show(all || !!on.domino); for (const k of COZY) window.cozy?.open?.(k, all || !!on.cozy?.includes(k)); };
  D.free = function* (run, { hour, month, bike = null, daynight = false, glove = null, extras = {}, bench = STORY_ID === 'second' && past('nobody', load().part), begin = null, puddle = false, dusk = null } = {}) {
    if (hour !== undefined) clock(hour); if (month !== undefined) host.month(month); host.dusk?.(dusk);      // (dusk: the hour the evening comes on to by itself, storyhour.js)
    D.hush(); D.show('none'); D.cat.on = 'away'; D.buttons(null); S.hint(); S.top(); S.wide(false); near(false);
    const words = document.getElementById('touch'); words?.style.removeProperty('display');
    cross(puddle);                                          // (puddle: the free stretch is on the other side of the water, in Story mode)
    state.settings.daynight = daynight; free = S.quiet = true; document.body.classList.remove('second'); hold(false); host.game(true, bike); input.done();
    if (glove !== false && STORY_ID === 'second') D.glove(glove);
    D.extras(extras);
    if (bench) S.par(sameBench(D));
    { const at = STORY_ID === 'year' && setDown(); if (at?.map === MAP_ID) D.place(at.x, at.z, at.face); } D.now = { hour, month };      // (back from beside the story: where you were)
    begin?.();                                              // how he is set down in it, before anything is seen: on his feet, in the air
    try { if (S.dark) yield* S.fade(0, 0.8); yield* run(); yield* S.fade(1, 0.6); }
    finally { cross(false); host.dusk?.(null); hold(!guest); free = S.quiet = false; goal = D.last = null; D.extras(); state.settings.daynight = false; document.body.classList.add('second'); host.game(false); D.dress(state.build); D.buttons(null); camSet = false; S.dark = 1; }
  };
  // A small scene in the middle of a free stretch: run has the frames, and then the game is yours again where the bike was put (D.place).
  D.aside = function* (run) {
    const k = { goal }, lit = new Set(S.lights); kept.push(k); const it = run(); try { yield* S.fade(1, 0.35); S.say(''); document.getElementById('shift')?.style.setProperty('opacity', 0); hold(true); free = S.quiet = false; document.body.classList.add('second'); host.game(false); D.show('none'); S.dark = 1; for (const id of ['shift', 'power', 'legs']) document.getElementById(id)?.style.setProperty('visibility', 'hidden');
    // The story may set a new goal meanwhile (a second small scene begun as the first one's black goes): that is the one there is after it, not the one there was.
    for (let dt; ;) { let r; within++; try { r = it.next(dt); } finally { within--; } if (r.done) break; dt = yield r.value; } yield* S.fade(1, 0.4); if (year) for (const l of S.lights) if (!lit.has(l)) S.drop(l);      // (the light a scene brings goes with it: two of them on a stretch and it was twice as bright)
    D.hush(); D.show('none'); D.buttons(null); S.hint(); S.wide(false); near(false); document.getElementById('shift')?.style.removeProperty('opacity'); document.getElementById('touch')?.style.removeProperty('display'); free = S.quiet = true; document.body.classList.remove('second'); hold(false); host.game(true); input.done(); goal = k.goal; } finally { kept.splice(kept.indexOf(k), 1); it.return(); } yield* S.fade(0, 0.5);
  };
  // The lost glove (glove.js), on a post a little way along from where he is, beside the nearest road; or at { x, z, face } if a scene says.
  D.glove = (at = null) => {
    const g = S.add(onPost()); let p = at;
    if (!p) { const [, path] = world.nearestPath(b.x, b.z, q => (q.half ?? 1) >= 0.8); if (!path) return S.drop(g); let best = [Infinity, 2]; for (let i = 2; i < path.pts.length - 2; i += 2) { const d = Math.abs(Math.hypot(path.pts[i] - b.x, path.pts[i + 1] - b.z) - 14); if (d < best[0]) best = [d, i]; } const i = best[1], q = path.pts, dx = q[i + 2] - q[i - 2], dz = q[i + 3] - q[i - 1], d = Math.hypot(dx, dz) || 1, o = (path.half ?? 1) + 1.1; p = { x: q[i] + dz / d * o, z: q[i + 1] - dx / d * o, face: Math.atan2(-dx, -dz) }; }
    g.position.set(p.x, height(p.x, p.z), p.z); g.rotation.y = p.face ?? 0; return g;
  };
  S.anyway = () => { if (free) { free = S.quiet = false; goal = null; document.body.classList.add('second'); host.game(false); } };

  // ---- The parts, one after another ----
  if (!guest) D.extras(); window.addEventListener('extras', () => { if (!guest && !free) D.extras(); }, { signal: gone.signal });   // one that loads later says so (dispatchEvent(new Event('extras'))) and is told where it stands
  near(false);
  const wake = () => sound.start();
  for (const e of ['pointerdown', 'keydown', 'gamepadconnected']) listen(e, wake);
  // A guest's scene: steps as a chapter's are. Resolves when it is over or skipped, with the screen black.
  D.play = steps => S.play(steps, null, { each: () => { D.buttons(null); D.show('none'); near(false); host.fire(null); drag.x = drag.y = drag.tap = 0; }, playing: () => !!S.fingers && input.using === 'touch' });
  D.end = () => { gone.abort(); input.dispose(); wear.remove(); cat.root.removeFromParent(); m?.removeFromParent(); bare?.removeFromParent(); near(false); host.fire(null); document.getElementById('touch')?.style.removeProperty('display'); S.dispose(); };
  if (!guest) { window.second = S; window.day = D; }
  if (!guest) (async () => {
    for (let part = partOf((load().trip ?? load()).part), trip = load().trip; ; part = after(part.id)) {
      if (!part || part.kind !== 'world' || (trip?.map ?? mapOfPart(part.id)) !== MAP_ID) { part ? keep(part.id) : finish(); if (!goingHome()) location.reload(); return; }   // his room, the little world: those play before any world is made (boot.js); or it is on another island
      if (!trip && load().part !== part.id) keep(part.id); if (goingHome()) return;
      S.dark = 1;   // while the chapter's file comes: the street under it is not dressed yet
      const { steps, start, rider } = await part.load(); if (rider) D.dress(rider.bike, { mark: null, ...rider });
      const list = steps(D), from = (load().trip ?? load()).step ?? list[0].id, s = start?.(D, from) ?? P.gate;
      D.show('none'); D.cat.on = 'away'; D.place(s.x, s.z, s.face ?? 0); S.look(ground(s.x, s.z, 2), D.off({ ...s, face: s.face ?? 0 }, 6, 0, 1)); S.dark = 1;
      await S.play(list, from, { each: id => { if (id !== list[0].id) host.save(); keep(part.id, id); if (id === list[0].id) S.par(arrive(S, part.id, () => ({ hour: host.hour(), month: state.year }))); D.buttons(null); D.show('none'); D.cat.on = 'away'; near(false); host.fire(null); drag.x = drag.y = drag.tap = 0; offers = []; }, playing: () => !!S.fingers && input.using === 'touch' });
      S.dark = 1; if (trip) { host.save(); comeBack(); location.reload(); return; }      // beside the story's order (year/trips.js): back to where you were
    }
  })();
  // A black lifts once everything there is to see is ready (readying.js).
  const readying = D.readying = createReadying({ S, renderer, scene, camera, seeing: host.seeing, frame: dt => air(dt, 0), ground: ms => updateTiles(b.x, b.z, ms) });
  // Once a frame. True: the picture is drawn, and the game leaves this frame alone.
  D.frame = dt => {
    if (inside) return true;
    if (free) { S.frame(dt); if (free) { if (D.cat.on === 'ground') catStep(dt); return false; } }
    if (readying.holding) return readying.frame(dt);
    if (input.press || awake()) wake();
    eyed = false; const on = S.frame(dt);
    if (eyes && !eyed) { host.riding.head(true, eyes, who); eyes = null; }   // the scene has the camera again: his head is back on
    if (on && !free) { catStep(dt); air(dt, shown === 'ride' ? Math.hypot(b.vx, b.vz) : 0); updateTiles(b.x, b.z); }
    drag.tap = 0;
    if (inside || free) return !free;
    if (readying.frame(dt)) return true;
    renderer.render(scene, camera);
    if (D.shoot) { const f = D.shoot; D.shoot = null; f(renderer.domElement.toDataURL('image/jpeg', 0.85)); }
    return true;
  };
  Object.defineProperties(D, { holds: { get: () => !free }, aim1: { get: () => goal } });
  D.goalNow = () => goal;
  return D;
}
