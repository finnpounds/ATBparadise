// Aboard the night train (Finn, 2026-12-28: "I like history and trains"; docs/night-train.md). A page of its own: no island is loaded while it runs. main.js puts a note in this tab (`note`) and loads the page again; cloudboot.js sees it
// and calls board(), which ends by writing an ordinary ticket and going to the island you got off at. It saves nothing itself: closing the tab on the way leaves you where you got on. The line is line.js, what is outside outside.js,
// the carriages cars.js, who is in them people.js. Here is what you do: walk, sit, turn the lamps down, eat, sleep, get off, or not.
import * as THREE from 'three';
import { openSet, createArm, mug, solid, B, C } from '../second/props.js';
import { settingsOf, remember } from '../second/prefs.js';
import { openOptions } from '../second/options.js';
import { ease } from '../second/stage.js';
import { choose } from '../cloud.js';
import { chooseMap, MAP_ID, SAVE_TAG, TEST } from '../maps.js';
import { loadSaves } from '../saves.js';
import { seasonAt } from '../seasons.js';
import { normalise } from '../catalogue.js';
import { buildBike, fuse } from '../bikeMesh.js';
import { BIKES } from '../owners/bike.js';
import { sayAt } from '../subtitles.js';
import { soundGate } from '../soundgate.js';
import { music } from '../music.js';
import { createOutside, DOOR } from './outside.js';
import { stationFor } from '../stationMesh.js';
import { WALK } from './walk.js';
import { createCars, BAYS, TABLES, YOURS, MILOS, carAt } from './cars.js';
import { createPeople, SAYS, lanternsAt } from './people.js';
import { RING, TUNNEL, LENGTH, FAST, begin, step, ahead, toGo, nameOf, oclock, nextOf } from './line.js';

export const KEY = 'altbike.night' + TEST;
export const aboard = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), PI = Math.PI;
const EYE = 1.56, PACE = 1.75;                                                    // m, m/s: a stroll, on something that moves
const free = (x, z) => WALK.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
const FOOD = [['cocoa', 'Cocoa', 'With the skin on, unless you say'], ['bun', 'A cinnamon bun', 'The middle one'], ['toastie', 'A grilled cheese', 'Cut corner to corner']];

// What the ticket says to the island: main.js reads it as it reads any other, and sets the clock by it.
function ticket(from, to, clock) { return JSON.stringify({ from, to, name: nameOf(to), by: 'night', port: null, clock }); }

export async function board() {
  const N = aboard(), settings = settingsOf(), loading = document.getElementById('loading'); if (!N || !RING.includes(N.from)) { sessionStorage.removeItem(KEY); return; }
  sayAt(settings);
  const state = loadSaves(localStorage, MAP_ID, SAVE_TAG), T = N.T ?? begin(N.from, N.clock ?? 21), keep = () => sessionStorage.setItem(KEY, JSON.stringify({ ...N, T, me: [me.x, me.z, me.yaw] }));
  const me = { x: N.me?.[0] ?? 0.55, z: N.me?.[1] ?? DOOR, yaw: N.me?.[2] ?? -PI / 2 - 0.25, pitch: -0.04, y: EYE, fov: 62, spot: null, went: 0 };
  await soundGate(settings.volume);
  const X = openSet({ settings, leave() {}, fov: 62, shadows: false, exposure: 1.12 }), { S, scene, camera, renderer, input, sound } = X;
  scene.background = null; renderer.autoClear = false; S.quiet = true;
  let snow = 0; try { snow = state.settings?.daynight ? clamp(seasonAt(state.year).snow ?? 0, 0, 1) : 0; } catch {}
  const O = createOutside({ snow, lend: id => stationFor(id, { name: nameOf(id) }) }), K = createCars(scene), P = createPeople(scene); O.windows(K.spill);
  hangBikes(scene, state);
  const drag = { x: 0, y: 0 }, gone = new AbortController(); let finger = null; const on = (e, f) => addEventListener(e, f, { signal: gone.signal });
  on('pointerdown', e => { if (!e.target.closest?.('#choose, #touch button, #touch .stick')) finger = [e.clientX, e.clientY, e.pointerId]; }); on('pointermove', e => { if (!finger || e.pointerId !== finger[2]) return; drag.x += e.clientX - finger[0]; drag.y += e.clientY - finger[1]; finger = [e.clientX, e.clientY, e.pointerId]; });
  for (const e of ['pointerup', 'pointercancel']) on(e, q => { if (finger?.[2] === q.pointerId) finger = null; });

  // ---- Your eyes ----
  const f = V(0, 0, 0), r = V(0, 0, 0), u = V(0, 0, 0), at = V(0, 0, 0), aim = V(0, 0, 0); let time = 0, shake = 1, pose = null;                    // pose: sat, lying, or on the way to it or from it: { x, y, z, yaw, pitch, k }
  const p = (a, b, c) => at.clone().addScaledVector(r, a).addScaledVector(u, b).addScaledVector(f, c);
  const see = () => {
    const w = shake * clamp(T.v / FAST, 0, 1); at.set(me.x + 0.006 * w * Math.sin(time * 1.9), me.y + 0.004 * w * Math.sin(time * 7.3) + 0.003 * w * Math.sin(time * 11.7) + (me.step ?? 0), me.z); if (pose) at.lerpVectors(at, aim.set(pose.x + 0.004 * w * Math.sin(time * 1.9), pose.y + 0.003 * w * Math.sin(time * 7.3), pose.z), ease(pose.k));
    const y = me.yaw, q = me.pitch; f.set(Math.sin(y) * Math.cos(q), Math.sin(q), Math.cos(y) * Math.cos(q)); r.set(-Math.cos(y), 0, Math.sin(y)); u.crossVectors(r, f); S.look(at, at.clone().add(f), me.fov);
  };
  const looking = (dt, turnKeys) => {
    const key = turnKeys && input.using === 'keys' ? input.keys('ArrowRight') - input.keys('ArrowLeft') : 0, x = clamp(input.look.x + key + (pose && input.using !== 'touch' && !key ? input.stick.x * 0.8 : 0), -1, 1), y = input.look.y + (pose && input.using === 'keys' ? input.keys('ArrowDown') - input.keys('ArrowUp') : 0);
    me.yaw -= x * 2.0 * dt; me.pitch = clamp(me.pitch - y * 1.3 * dt, -1.2, 1.1); const k = input.using === 'touch' ? 0.0046 : -0.0036; me.yaw += drag.x * k; me.pitch = clamp(me.pitch + drag.y * k, -1.2, 1.1); drag.x = drag.y = 0;
  };
  function walk(dt) {
    looking(dt, true); const keys = input.using === 'keys', sx = keys ? input.keys('KeyD') - input.keys('KeyA') : input.stick.x, sy = input.stick.y, l = Math.max(1, Math.hypot(sx, sy)), v = PACE * dt * (keys && input.keys('ShiftLeft', 'ShiftRight') ? 1.6 : 1), fx = Math.sin(me.yaw), fz = Math.cos(me.yaw);
    const dx = (fx * sy - fz * sx) / l * v, dz = (fz * sy + fx * sx) / l * v, x0 = me.x, z0 = me.z;
    if (free(me.x + dx, me.z + dz)) { me.x += dx; me.z += dz; } else if (Math.abs(dz) > Math.abs(dx) && free(me.x, me.z + dz)) me.z += dz; else if (free(me.x + dx, me.z)) me.x += dx; else if (free(me.x, me.z + dz)) me.z += dz;
    // Pushed at a corner with the way on beside it, you are eased round it: an aisle is narrow and a stick isn't exact.
    if (Math.abs(me.z - z0) < Math.abs(dz) * 0.5 && Math.abs(dz) > v * 0.5) round: for (const q of [0.15, 0.4, 0.8, 1.2]) for (const s of [-1, 1]) if (free(me.x + s * q, me.z + dz * 6) && free(me.x + s * v * 0.7, me.z)) { me.x += s * v * 0.7; break round; }
    const went = Math.hypot(me.x - x0, me.z - z0); me.went += went; me.step = 0.018 * Math.abs(Math.sin(me.went * 2.3)); if (Math.floor(me.went * 0.735) !== Math.floor((me.went - went) * 0.735)) sound.tone({ noise: true, freq: carAt(me.z) === 'van' ? 300 : 220, len: 0.05, vol: 0.03 });
  }

  // ---- What there is to do, and where. pose: where your eyes go for it ----
  const spots = [];
  for (const z of BAYS) for (const s of [-1, 1]) for (const e of [-1, 1]) { if (s < 0 && z === BAYS[3] && e > 0) continue; spots.push({ kind: 'sit', at: [s * 0.28, z + e * 0.45], face: [s * 1.3, z], pose: [s * 0.88, 1.2, z + e * 0.66, s, -e * 0.25], table: [s * 1.02, 0.774, z + e * 0.12], free: () => !(s > 0 && z === BAYS[1] && e < 0 && !P.playing) }); }
  for (const z of TABLES) for (const s of [-1, 1]) for (const e of [-1, 1]) spots.push({ kind: 'sit', at: [s * 0.28, z + e * 0.5], face: [s * 1.2, z], pose: [s * 0.88, 1.21, z + e * 0.6, s, -e * 0.35], table: [s * 0.9, 0.774, z + e * 0.2] });
  spots.push({ kind: 'lie', words: 'Lie down', at: [0.28, YOURS.z], face: [1, YOURS.z], pose: [0.94, 0.8, YOURS.z + 0.62, 1, -0.55] }, { kind: 'lean', words: 'Lean on the rail', at: [0, 12.5], face: [0, 14], pose: [0, 1.42, 12.72, 0, 1], r: 0.95 });
  spots.push({ kind: 'talk', who: 'odette', words: 'Talk to Odette', at: [-0.55, -4.75], face: [-1, -4.62], r: 1.7 }, { kind: 'food', words: "Ask what's warm", at: [-0.1, 7.6], face: [-1, 7.7], r: 1.0 }, { kind: 'talk', who: 'milo', words: 'Talk to the boy up there', at: [-0.2, MILOS.z], face: [-0.7, MILOS.z], r: 0.75 });
  spots.push({ kind: 'talk', who: 'casimir', words: 'Talk to the man with the cello', at: [-0.05, BAYS[1] + 0.15], face: [0.62, BAYS[1] - 0.72], free: () => !P.playing }, { kind: 'talk', who: 'casimir', words: 'Talk to the man with the cello', at: [0.2, 8.85], face: [1, 8.85], r: 0.9, free: () => P.playing && music.playing() !== 'nighttrain' });
  spots.push({ kind: 'note', words: 'Read her label', line: SAYS.cat, at: [0.15, -38.75], face: [0.8, -38.75], r: 0.9, free: () => !T.gone }, { kind: 'note', words: 'Look at your bike', line: SAYS.bike, at: [0.4, -41.0], face: [-1.2, -41.0], r: 1.1 });
  // The one you are nearest to and looking toward.
  const found = () => { let best = null, most = 0.35; for (const s of spots) { const d = Math.hypot(s.at[0] - me.x, s.at[1] - me.z); if (d > (s.r ?? 0.62) || s.free && !s.free()) continue; const a = Math.abs(wrap(Math.atan2(s.face[0] - me.x, s.face[1] - me.z) - me.yaw)), n = 1.45 - a - d * 0.5; if (n > most) { most = n; best = s; } } return best; };
  const said = {}, talk = who => { const [id, list] = P.lines(who, T, lanternsAt(T.s) ? 'lanterns' : ''), n = Math.min(said[id] ?? 0, list.length - 1); said[id] = n + 1; S.say(list[n]); };

  // ---- Food: in your hand, and on whatever table you sit down at ----
  const arm = createArm(scene, { s: -1, sleeve: 0x4a5c74 }); arm.root.traverse(o => { o.frustumCulled = false; }); arm.hide();
  const things = { cocoa: (() => { const m = mug(0x6f93a8); m.add(solid([[C(0.034, 0.034, 0.004, 14), 0x6a4028, 0, 0.082, 0], [B(0.018, 0.012, 0.018), 0xf8f0e4, 0.008, 0.088, 0.006], [B(0.016, 0.012, 0.016), 0xf8f0e4, -0.012, 0.088, -0.006]], false)); return m; })(),
    bun: solid([[C(0.048, 0.054, 0.04, 12), 0xc98a4a, 0, 0.022, 0], [new THREE.TorusGeometry(0.03, 0.008, 5, 14).rotateX(PI / 2), 0x8a4a22, 0, 0.043, 0], [new THREE.TorusGeometry(0.013, 0.007, 5, 10).rotateX(PI / 2), 0x8a4a22, 0, 0.044, 0], [C(0.02, 0.03, 0.008, 9), 0xf6efe0, 0.018, 0.047, 0.012]], false),
    toastie: solid([[C(0.075, 0.075, 0.014, 3), 0xc98d48, 0, 0.012, 0], [C(0.08, 0.08, 0.008, 3), 0xf2b63c, 0, 0.022, 0], [C(0.075, 0.075, 0.014, 3), 0xd49a52, 0, 0.032, 0]], false) };
  for (const k in things) { things[k].visible = false; scene.add(things[k]); }
  let food = null, sip = 0; const UP = V(0, 1, 0);                            // food: { kind, left, on: null (in your hand) or the table's [x, y, z] }
  function hold(dt) {
    for (const k in things) things[k].visible = food?.kind === k; if (!food) { arm.hide(); return; }
    const o = things[food.kind], solidFood = food.kind !== 'cocoa'; o.scale.setScalar(solidFood ? 0.55 + 0.45 * food.left / 4 : 1); sip = Math.max(0, sip - dt);
    const k = sip > 0 ? Math.sin(PI * clamp(1 - sip / 1.5, 0, 1)) ** 0.7 : 0, down = food.on && V(...food.on), carried = p(0.17, -0.2, 0.42), mouth = p(0.02, -0.105, 0.2);
    if (down && sip <= 0) { o.position.copy(down); o.rotation.set(0, 0, 0); arm.hide(); return; }
    o.position.copy(down ?? carried).lerp(mouth, ease(k)); o.rotation.set(0, me.yaw + PI, 0); if (!solidFood) o.rotateX(-0.5 * k); arm.grip(o.position.clone().addScaledVector(UP, solidFood ? 0.02 : 0.045), p(0.42, -0.5, 0.05), UP, solidFood ? 0.045 : 0.036, 0.6);
  }
  function bite() { if (!food || sip > 0) return; sip = 1.5; food.left--; sound.tone(food.kind === 'cocoa' ? { noise: true, freq: 2600, len: 0.22, vol: 0.02, at: 0.6 } : { noise: true, freq: 900, len: 0.07, vol: 0.03, at: 0.7 }); if (food.left <= 0) { const was = food; setTimeout(() => { if (food === was) food = null; }, 1500); } }

  // ---- The train: what it does, what it sounds like ----
  let beat = 0, open = N.T ? 0 : 1, called = false, card = false, tunnel = 0, asked = !!N.asked, day = 0, swell = 0, faded = 0, theEnd = false, resting = 0;
  const speak = (line, secs) => S.say(line, secs), btn = (k, words) => input.using === 'touch' ? `<b>${k === 'go' ? 'Act' : 'Lamps'}</b>${words}` : S.btn(k, words);   // by the names on its own two buttons (touch.js GAMES)
  function news(e) {
    if (e === 'stopped') { called = false; N.stops = (N.stops ?? 0) + 1; keep(); if (T.last) speak(SAYS.morning(nameOf(RING[T.at])), 6); }
    if (e === 'left') { sound.horn?.(0.1, 1.25); if (RING[T.at] === 'harvard') T.gone = 1; keep(); if (N.stops && N.dest === RING[T.at] && !leaving) { N.missed = 1; N.dest = null; } }
  }
  function going(dt) {
    if (!card) news(step(T, dt)); const k = clamp(T.v / FAST, 0, 1), here = carAt(me.z), loud = { van: 1.5, sleeper: 0.6, seats: 1, dining: 0.9, back: 1.7 }[here];
    const inside = s => s > TUNNEL[0] && s < TUNNEL[1], s = T.s % LENGTH; tunnel += clamp((inside(s - (pose ? pose.z : me.z)) ? 1 : 0) - tunnel, -dt * 2.5, dt * 2.5);
    if (T.phase === 'go' && !called && toGo(T) < 330) { called = true; const id = RING[nextOf(T)]; if (faded < 0.5) speak(id === N.dest ? SAYS.yours(nameOf(id)) : SAYS.next(nameOf(id)), 5); }
    open += clamp((T.phase === 'stand' && (T.last || T.left > 2.2) ? 1 : 0) - open, -dt * 0.9, dt * 0.9);
    beat += T.v * dt; if (beat > 21) { beat -= 21; for (const [a, v] of [[0, 1], [0.13, 0.8], [0.62, 0.7], [0.75, 0.6]]) sound.tone({ noise: true, freq: 170 + 60 * tunnel, len: 0.07, vol: 0.075 * v * k * loud * (1 + tunnel * 0.6), at: a / Math.max(0.45, k), wet: 0.4 * tunnel }); }
    if ((swell -= dt) < 0) { swell = 0.9; if (k > 0.05) sound.tone({ noise: true, freq: 240 + 240 * k + 200 * tunnel, len: 1.25, vol: 0.022 * k * loud * (1 + tunnel) }); if (here === 'back' || here === 'van') sound.tone({ noise: true, freq: 700, len: 1.3, vol: 0.014 * (0.4 + k) }); }
    if (P.playing && here === 'dining') music.cue('nighttrain'); else if (music.playing() === 'nighttrain') music.stop(2.5);
  }
  X.ticks.push(dt0 => {
    const dt = card ? 0 : dt0; time += dt; going(dt); see(); hold(dt); if (!pose && !card) resting = 0;
    const here = carAt(at.z), L = O.u; P.frame(Math.max(dt, 1e-3), at, T, here);
    if (K.frame(dt, at, { day: L.sun.value, sun: L.sunDir.value, open: ease(open), flicker: 1 - 0.04 * Math.sin(time * 13) * clamp(T.v / FAST, 0, 1) })) sound.tone({ noise: true, freq: 500, len: 0.28, vol: 0.035 });
    O.frame(dt, { s: T.s, clock: T.clock, lit: clamp(K.level[here] / K.full[here], 0.07, 1), tunnel: Math.round(tunnel) }); O.look(camera, renderer);
    renderer.clear(); renderer.render(O.scene, O.camera); renderer.clearDepth();
  });

  // ---- Off ----
  let leaving = false;
  function off(id, clock) {
    if (leaving) return; leaving = true; S.par((function* () { yield* S.fade(1, 0.7); S.say(''); music.stop(0.3); sessionStorage.removeItem(KEY); sessionStorage.removeItem('altbike.back'); sessionStorage.setItem('altbike.train', ticket(N.from, id, clock)); chooseMap(id); })());
  }
  const pick = async (...a) => { card = true; const i = await choose(...a); await new Promise(q => setTimeout(q, 60)); card = false; return i; };
  const times = () => ahead(T).map(q => [nameOf(q.id), oclock(q.clock)]);
  async function whereTo() {
    const list = ahead(T), i = await pick('Where to?', '', [...times(), ["I'll know it when I see it", 'Stay aboard as long as you like']], '', { back: list.length }); asked = N.asked = true;
    if (list[i]) { N.dest = list[i].id; N.missed = 0; speak(SAYS.to(nameOf(list[i].id), oclock(list[i].clock)), 4); } else { N.dest = null; speak(SAYS.anywhere, 4); } keep();
  }
  async function menu() {
    for (;;) {
      const here = T.phase === 'stand' ? RING[T.at] : null, rows = [['on', 'Carry on'], ...(here ? [['here', `Get off here, ${nameOf(here)}`]] : []), ...(T.last ? [] : [['skip', 'Skip to a stop', 'Straight there, at the time the train gets in']]), ['options', 'Settings', 'The controller, the view and the sound']];
      const i = await pick('The night train', here ? `Standing at ${nameOf(here)}, ${oclock(T.clock)}` : `${nameOf(RING[nextOf(T)])} next, ${oclock(ahead(T)[0].clock)}`, rows.map(q => q.slice(1)), '', { back: 0 }), what = rows[i][0];
      if (what === 'here') return off(here, T.clock);
      if (what === 'options') { card = true; await openOptions({ settings, using: input.using, set: name => { remember(settings, [name]); if (name === 'volume') sound.setVolume(settings.volume); if (name === 'volume' || name === 'music') music.volume(); if (name === 'sharp') dispatchEvent(new Event('resize')); } }); card = false; continue; }
      if (what === 'skip') { const list = ahead(T), j = await pick('Skip to a stop', '', [...times(), ['Back']], '', { back: list.length }); if (list[j]) return off(list[j].id, list[j].clock); continue; }
      return;
    }
  }
  // Asleep: the lamp goes down, the dark comes up, and the train gets on with it. until: a stop's id to be woken before, or null for the morning.
  function* sleep(until) {
    if (!K.down('sleeper')) K.dim('sleeper'); yield* S.wait(1.6); const lids = S.fade(1, 2.6); yield* lids; faded = 1; S.say(''); yield* S.wait(0.8);
    for (let n = 0; n < 60000 && !T.last; n++) { const e = step(T, 0.1); if (e === 'left' && RING[T.at] === 'harvard') T.gone = 1; const h = (T.clock + 12) % 24; if (until ? T.phase === 'go' && RING[nextOf(T)] === until && toGo(T) < 420 : h > 17.62 && T.phase === 'go') break; }
    N.dest = until ?? N.dest; called = true; keep(); yield* S.wait(0.4); me.yaw = PI / 2 + 0.35; me.pitch = 0.02; faded = 0; yield* S.fade(0, until ? 1.2 : 3.4); if (until) speak(SAYS.knock(nameOf(until)), 5);
  }
  async function bed() { const list = ahead(T), i = await pick('Lie down', '', [["Don't wake me", 'Till the sun does'], ...list.map(q => [`Wake me before ${nameOf(q.id)}`, oclock(q.clock)]), ['Just lie here']], '', { back: list.length + 1 }); return i === 0 ? null : list[i - 1]?.id ?? false; }

  // Down into a seat or a bunk, up out of it.
  function* down(s) { const [x, y, z, sx, sz] = s.pose; pose = { x, y, z, k: 0 }; const y0 = me.yaw, p0 = me.pitch, y1 = y0 + wrap(Math.atan2(sx, sz) - y0); if (food && s.table) food.on = s.table; for (let t = 0; t < 1;) { t += (yield) / 0.9; pose.k = Math.min(1, t); me.yaw = lerp(y0, y1, ease(pose.k)); me.pitch = lerp(p0, s.kind === 'lean' ? -0.12 : s.kind === 'lie' ? 0.03 : -0.06, ease(pose.k)); } sound.tone({ noise: true, freq: 320, len: 0.12, vol: 0.03 }); }
  function* up(s) { if (food) food.on = null; me.x = s.at[0]; me.z = s.at[1]; for (let t = 1; t > 0;) { t -= (yield) / 0.7; pose.k = Math.max(0, t); } pose = null; }
  function* sitting(s) {
    yield* down(s); let hint = '', slept = false; const car = carAt(s.pose[2]), lie = s.kind === 'lie';
    for (;;) {
      const dt = yield; if (card || leaving) continue; looking(dt, true); resting += dt;
      const eat = food && food.left > 0, words = [btn('go', eat ? food.kind === 'cocoa' ? 'Sip' : 'Bite' : lie ? 'Sleep' : 'Get up'), ...(car === 'back' ? [] : [btn('alt', K.down(car) ? 'Lamps up' : 'Lamps down')]), ...(eat || lie ? [`<b>${input.using === 'pad' ? 'Left stick' : input.using === 'touch' ? 'Stick' : 'S'}</b>Get up`] : [])].join(' &nbsp; ');
      const quiet = resting > 9 && !called; if ((quiet ? '' : words) !== hint) S.hint(hint = quiet ? '' : words);          // looked out for a while: the words go, till something is touched
      if (Math.hypot(input.stick.x, input.stick.y, input.look.x, input.look.y) > 0.3 || input.press || input.alt || finger) { if (quiet && !input.press && !input.alt) resting = 6; else if (!quiet) resting = Math.min(resting, 6); else resting = 0; }
      if (input.pause) { menu(); continue; }
      if (input.alt && car !== 'back') { K.dim(car); sound.click?.(); }
      const back = input.stick.y < -0.6 && !(input.using === 'keys' && input.keys('ArrowDown'));
      if (input.press && eat) { bite(); continue; }
      if (input.press && lie) { S.hint(hint = ''); const job = { v: undefined }; bed().then(v => { job.v = v; }); while (job.v === undefined) yield; if (job.v !== false) { yield* sleep(job.v); slept = true; } continue; }
      if (input.press || back) break;
    }
    S.hint(); if (slept && K.down('sleeper')) K.dim('sleeper'); yield* up(s);
  }
  function* aboardNow() {
    S.dark = 1; see(); yield; yield* S.fade(0, 1.4); X.buttons('night'); let hint = '', wait = 0;
    if (!asked) S.par((function* () { yield* S.wait(1.2); if (!asked) speak(SAYS.hello, 6); })());
    for (;;) {
      const dt = yield; if (card || leaving) { S.hint(hint = ''); continue; }
      if (input.pause) { S.hint(hint = ''); menu(); continue; }
      walk(dt);
      // Your stop has gone by, with you still on it: she says so once, and you may answer.
      if (N.missed === 1 && T.phase === 'go' && T.run > 60) { N.missed = 2; wait = 9; speak(SAYS.missed, 6); keep(); }
      const door = T.phase === 'stand' && open > 0.6 && me.x > 0.25 && Math.abs(me.z - DOOR) < 0.7 && Math.sin(me.yaw) > 0.3, s = door ? null : found();
      let words = door ? `Get off at ${nameOf(RING[T.at])}` : s ? s.kind === 'sit' ? 'Sit by the window' : s.who === 'odette' && !asked ? 'Say where to' : s.words : '';
      if (wait > 0) { wait -= dt; if (!words || s?.who === 'odette') words = SAYS.know; }
      const show = words ? btn('go', words) : time < 14 && !N.T ? `<b>${input.word('walk')}</b>Walk` : ''; if (show !== hint) S.hint(hint = show);
      if (!input.press) continue;
      if (words === SAYS.know) { wait = 0; speak(SAYS.missedAfter, 4); continue; }
      if (door) { off(RING[T.at], T.clock); continue; } if (!s) continue;
      S.hint(hint = '');
      if (s.kind === 'talk') { if (s.who === 'odette' && !asked) whereTo(); else talk(s.who); }
      else if (s.kind === 'note') speak(s.line, 4);
      else if (s.kind === 'food') { if (food) { speak(said.alba ? SAYS.alba[Math.min(said.alba, 2)] : SAYS.alba[0]); said.alba = (said.alba ?? 0) + 1; } else pick("What's warm", '', [...FOOD.map(q => q.slice(1)), ['Nothing, thank you']], '', { back: 3 }).then(i => { if (FOOD[i]) { food = { kind: FOOD[i][0], left: 4, on: null }; speak(SAYS.served[FOOD[i][0]], 3.5); } else talk('alba'); }); }
      else { resting = 0; yield* sitting(s); X.buttons('night'); hint = ''; }
    }
  }
  if (loading) loading.style.display = 'none';
  addEventListener('pagehide', () => { if (!leaving) keep(); }, { signal: gone.signal });
  if (TEST) window.night = { T, me, K, O, P, S, X, N, off, input, set food(v) { food = v; }, get pose() { return pose; }, get card() { return card; }, sit: s => s, spots, sleepNow: function* (u) { yield* sleep(u); } };
  keep(); await X.run([{ id: 'night', run: aboardNow }], 'night'); await new Promise(() => {});
}

// In the van: yours, and two other people's, hung by the front wheel along the far wall.
function hangBikes(scene, state) {
  const list = [state.build, BIKES.shop, BIKES.arlo];
  list.forEach((b, i) => {
    try { const g = buildBike(normalise(b ?? {}), { rider: false, lite: true }), L = g.userData.L, hook = new THREE.Group(); fuse(g); g.rotation.x = -PI / 2; g.position.set(0, -(L?.front?.[2] ?? 0.55) , 0); hook.add(g); hook.rotation.y = -PI / 2; hook.position.set(-1.3, i ? 1.72 : 1.92, -41.0 - 0.9 * (i === 0 ? 0 : i === 1 ? 1 : -1)); scene.add(hook); hook.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); }
    catch (e) { console.warn('a bike in the van', e); }
  });
}
