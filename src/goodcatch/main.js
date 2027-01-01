// Good Catch, played (Finn, 2026-12-31): the park, your friends, the kendama in your hand. A page of its own at ?catch (index.html): no island is loaded, and nothing in the
// game's own save is written, only read (your sleeves and hands). How the kendama plays is ../kendama.js, the same as everywhere. day.js is what is taught, park.js the place, lens.js the picture.
import * as THREE from 'three';
import * as KD from '../kendama.js';
import { HAND, kenModel, dress, kenPose, kenEvent, poseKen, hangString, springTo, fromFeet } from '../kenMesh.js';
import { GROOVES, createCircle, knees, recorder } from '../circle.js';
import { createFilmPhone, HOLD } from '../filmphone.js';
import { layHand } from '../handheld.js';
import { makeOwnHand } from '../riderMesh.js';
import { makeArmParts, bend, worn, SHOULDER, PAST } from '../ownarm.js';
import { person, outfit, live, act } from '../peopleMesh.js';
import { createSound } from '../sound.js';
import { capped, seen as padSeen } from '../pad.js';
import { readFor } from '../subtitles.js';
import { createPark, pathX } from './park.js';
import { createLens } from './lens.js';
import { createClip } from './clip.js';
import { createLevels, KINDS } from './levels.js';
import { FRESH } from './games.js';
import { FRIENDS, DAYS, AFTER, AFTER2, AFTER3, AFTER4, AFTER5, createDay, newHold, holdSpin } from './day.js';

const Q = new URLSearchParams(location.search), TEST = Q.has('test'), KEY = 'altbike.goodcatch' + (TEST ? '?test' : '');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const kept = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') ?? {}; } catch { return {}; } })();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* private window: this visit only */ } };

// ---- The page ----
document.title = 'AltBike · Good Catch';
document.body.replaceChildren(); document.body.className = 'good-catch';
const css = document.createElement('style');
css.textContent = `
  body.good-catch { margin: 0; overflow: hidden; background: #f2d3ac; font: 600 18px/1.35 'Avenir Next', system-ui, -apple-system, sans-serif; color: #fff8ea; user-select: none; -webkit-user-select: none; }
  .good-catch canvas { position: fixed; inset: 0; width: 100vw; height: 100vh; display: block; }
  .gc { position: fixed; pointer-events: none; z-index: 5; text-shadow: 0 1px 2px #0008, 0 2px 14px #0007; transition: opacity .35s; }
  #gc-do { font-size: 22px; left: calc(34px + env(safe-area-inset-left)); top: calc(28px + env(safe-area-inset-top)); max-width: min(420px, 60vw); white-space: pre-line; }
  #gc-do b { display: block; font-size: 30px; font-weight: 750; line-height: 1.15; margin-bottom: 6px; }
  #gc-do i { display: block; font-style: normal; font-size: 19px; opacity: .95; margin-top: 7px; font-variant-numeric: tabular-nums; }
  #gc-do kbd { display: inline-block; min-width: 1.25em; padding: 0 .35em; margin: 1px 1px; border-radius: .8em; background: #fff8ea; color: #3a2a1c; font-size: .86em; font-weight: 700; line-height: 1.5; text-align: center; text-shadow: none; }
  #gc-say { left: 31%; bottom: calc(6vh + env(safe-area-inset-bottom)); transform: translateX(-50%); width: 50vw; text-align: center; font-size: clamp(22px, 2.5vw, 34px); line-height: 1.28; }
  #gc-say b { font-weight: 750; color: #ffdf9a; margin-right: .4em; }
  #gc-pop { left: 50%; top: 20%; transform: translate(-50%, -50%); font-size: clamp(30px, 4.4vw, 60px); font-weight: 800; white-space: nowrap; }
  #gc-title { inset: 0; display: grid; place-content: center; text-align: center; font-size: clamp(46px, 8vw, 116px); font-weight: 800; letter-spacing: -.02em; line-height: 1; transition: opacity 1.2s; }
  #gc-title.high { place-content: start center; padding-top: 11vh; } #gc-title small { display: block; font-size: .22em; font-weight: 600; letter-spacing: .02em; margin-top: .7em; }
  #gc-fps { right: 16px; top: 12px; font: 500 13px/1.4 ui-monospace, Menlo, monospace; text-align: right; white-space: pre; }
  #gc-card { position: fixed; inset: 0; z-index: 9; display: grid; place-content: center; background: #2a1c1055; }
  #gc-card[hidden] { display: none; }
  #gc-card > div { width: min(460px, 84vw); padding: 28px 30px 22px; border-radius: 22px; background: #fff8ea; color: #3a2a1c; box-shadow: 0 18px 60px #0006; }
  #gc-card h2 { margin: 0 0 4px; font-size: 32px; line-height: 1.1; } #gc-card p { margin: 0 0 16px; font-weight: 500; }
  #gc-card button { display: block; width: 100%; padding: 12px 16px; margin: 4px 0; border: 0; border-radius: 12px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
  #gc-card .tricks { width: 100%; margin: 0 0 12px; border-collapse: collapse; font-size: 17px; } #gc-card .tricks td { padding: 7px 10px 7px 0; white-space: nowrap; } #gc-card .tricks td:nth-child(n+3) { text-align: right; padding-right: 0; padding-left: 10px; opacity: .7; font-size: 15px; } #gc-card .pips i { display: inline-block; width: 12px; height: 12px; margin-right: 4px; border-radius: 50%; background: #3a2a1c22; } #gc-card .pips i.on { background: #d2482a; } #gc-card > div:has(.tricks) { width: min(560px, 88vw); }
  #gc-card button.on { background: #d2482a; color: #fff8ea; }
  #gc-touch { display: none; } .touching #gc-touch { display: block; }
  #gc-touch button { position: fixed; z-index: 6; width: 68px; height: 68px; border-radius: 50%; border: 2px solid #fff8eacc; background: #3a2a1c55; color: #fff8ea; font: 700 13px system-ui; touch-action: none; }
  #gc-stick { position: fixed; z-index: 6; left: 30px; bottom: 40px; width: 124px; height: 124px; border-radius: 50%; border: 2px solid #fff8ea99; background: #3a2a1c33; touch-action: none; }
  #gc-stick i { position: absolute; left: 37px; top: 37px; width: 50px; height: 50px; border-radius: 50%; background: #fff8eacc; }
  #gc-do ol { list-style: none; margin: 6px 0 0; padding: 0; font-size: 19px; } #gc-do li { opacity: .75; } #gc-do li.did { opacity: 1; color: #ffd166; }
  #gc-do table { margin-top: 10px; font-size: 21px; border-spacing: 0; } #gc-do td { padding: 0 14px 0 0; } #gc-do td + td { letter-spacing: .12em; font-weight: 800; color: #ffd166; }
  #gc-card.side { place-content: center end; padding-right: 5vw; background: none; } #gc-card.side > div { width: min(280px, 34vw); }
  #gc-touch .ends { display: none; } .two #gc-touch .ends { display: block; }
  .touching #gc-say { bottom: 190px; font-size: 19px; }
  @media (max-aspect-ratio: 1) { #gc-say { left: 50%; width: 86vw; } }
  @media (max-height: 500px) { #gc-card > div { padding: 12px 20px 10px; max-height: 94vh; overflow: auto; box-sizing: border-box; } #gc-card h2 { font-size: 22px; } #gc-card p { margin-bottom: 6px; font-size: 15px; } #gc-card button { padding: 7px 12px; margin: 1px 0; font-size: 16px; } #gc-card .tricks { font-size: 15px; margin-bottom: 6px; } #gc-card .tricks td { padding-top: 5px; padding-bottom: 5px; } #gc-do table { font-size: 15px; margin-top: 4px; } #gc-do ol { font-size: 14px; margin-top: 4px; } #gc-card.side { padding-right: 1.5vw; } #gc-card.side > div { width: 210px; padding: 16px 18px; } #gc-do { max-width: 34vw; font-size: 15px; } #gc-do b { font-size: 21px; } #gc-do i { font-size: 14px; } #gc-pop { left: 62%; top: 14%; font-size: 30px; }
    .touching #gc-say { bottom: 18px; left: 40%; width: 36vw; } }`;
document.head.append(css);
const el = id => { const d = document.createElement('div'); d.id = 'gc-' + id; d.className = id === 'card' ? '' : 'gc'; document.body.append(d); return d; };

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
// How you are seen: a step back from your own eyes and a little up, looking down enough for the whole kendama, hanging ball and all (Finn, 2026-12-31: "you can't quite see the whole kendama that you're playing").
const VIEW = { back: 0.3, up: 0.1, drop: 0.36, fov: 62 };
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, 0.03, 4000), lens = createLens(renderer);
const park = createPark(scene), sound = createSound();
const ui = { do: el('do'), say: el('say'), pop: el('pop'), title: el('title'), fps: el('fps'), card: el('card') };
ui.card.hidden = true;
const fit = () => { camera.aspect = innerWidth / innerHeight; camera.fov = clamp(VIEW.fov + (camera.aspect < 1 ? 14 : 0), 40, 80); camera.updateProjectionMatrix(); lens.size(innerWidth, innerHeight); };
addEventListener('resize', fit); fit();

// ---- What is pressed ----
const keys = new Set(), touch = { x: 0, y: 0, on: new Set() };
let usingPad = false, taps = new Set();
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey) return; if (!keys.has(e.code)) taps.add(e.code); keys.add(e.code); usingPad = false; if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); sound.start(); });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
addEventListener('pointerdown', () => sound.start());
document.addEventListener('visibilitychange', () => { if (document.hidden) { keys.clear(); if (!card) pause(); } });
{ const box = document.createElement('div'); box.id = 'gc-touch'; document.body.append(box);
  const stick = document.createElement('div'); stick.id = 'gc-stick'; stick.innerHTML = '<i></i>'; box.append(stick);
  const move = e => { const r = stick.getBoundingClientRect(), x = (e.clientX - r.left - 62) / 50, y = (e.clientY - r.top - 62) / 50, l = Math.max(1, Math.hypot(x, y)); touch.x = x / l; touch.y = -y / l; stick.firstChild.style.transform = `translate(${touch.x * 34}px, ${-touch.y * 34}px)`; };
  stick.onpointerdown = e => { stick.setPointerCapture(e.pointerId); move(e); }; stick.onpointermove = e => { if (stick.hasPointerCapture(e.pointerId)) move(e); };
  stick.onpointerup = stick.onpointercancel = () => { touch.x = touch.y = 0; stick.firstChild.style.transform = ''; };
  for (const [id, label, r, b] of [['toss', 'Toss', 30, 34], ['flip', 'Flip', 112, 34], ['grip', 'Grip', 30, 116], ['stall', 'Stall', 112, 116], ['ends', 'Ends', 194, 34]]) { const k = document.createElement('button'); k.textContent = label; k.className = id; Object.assign(k.style, { right: r + 'px', bottom: b + 'px' }); k.onpointerdown = e => { k.setPointerCapture(e.pointerId); touch.on.add(id); }; k.onpointerup = k.onpointercancel = () => touch.on.delete(id); box.append(k); }
  addEventListener('touchstart', () => { document.body.classList.add('touching'); usingPad = false; }, { passive: true }); }
const was = {}, soft = v => Math.abs(v) < 0.14 ? 0 : (v - Math.sign(v) * 0.14) / 0.86;
function read() {
  const pads = [...(navigator.getGamepads?.() ?? [])].filter(p => p?.connected), pad = pads.find(p => p.mapping === 'standard') ?? pads[0] ?? null, B = i => (pad?.buttons[i]?.value ?? 0) > 0.5, k = c => keys.has(c), t = c => touch.on.has(c);
  padSeen(pad);
  if (pad && (pad.buttons.some(b => b.pressed) || pad.axes.some(a => Math.abs(a) > 0.4))) { usingPad = true; document.body.classList.remove('touching'); }
  const hit = (id, down) => { const h = down && !was[id]; was[id] = down; return h; };
  const x = clamp(soft(pad?.axes[0] ?? 0) + B(15) - B(14) + (k('KeyD') || k('ArrowRight')) - (k('KeyA') || k('ArrowLeft')) + touch.x, -1, 1), y = clamp(-soft(pad?.axes[1] ?? 0) + B(12) - B(13) + (k('KeyW') || k('ArrowUp')) - (k('KeyS') || k('ArrowDown')) + touch.y, -1, 1);
  const out = {
    aim: { x, y, held: B(0) || k('Space') || t('toss'), b: B(3) || k('KeyF') || t('grip'), style: B(2) || k('KeyR') || t('flip'), stall: B(5) || k('KeyE') || t('stall'), inward: B(4) || k('KeyQ'), l2: B(6) || k('KeyX') || t('ends'), r2: B(7), press: B(1) || k('KeyI'), rx: pad?.axes[2] ?? 0, ry: pad?.axes[3] ?? 0, keys: [k('KeyJ'), k('KeyK'), k('KeyL')], tricks: [k('KeyZ'), k('KeyC')], pad: usingPad },
    ok: hit('ok', B(0) || k('Space') || k('Enter')), back: hit('back', B(1)), menu: hit('menu', B(9) || taps.has('Escape') || taps.has('KeyP')), walk: hit('walk', B(8) || taps.has('Tab')), up: hit('up', y > 0.6), down: hit('down', y < -0.6), left: hit('left', x < -0.6), right: hit('right', x > 0.6), any: hit('any', pad?.buttons.some(b => b.pressed) || taps.size > 0),
  };
  taps = new Set();
  return out;
}
const buzz = (strong, weak, ms) => { if (usingPad) for (const p of navigator.getGamepads?.() ?? []) p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); };
// The buttons in use, in what is written: {toss} and the rest (day.js).
const NAMES = { toss: ['✕', 'Space', 'Toss'], flip: ['□', 'R', 'Flip'], grip: ['△', 'F', 'Grip'], L: ['◀', 'A', '◀'], F: ['▲', 'W', '▲'], B: ['▼', 'S', '▼'], R: ['▶', 'D', '▶'], ends: ['L2', 'X', 'Ends'], stall: ['R1', 'E', 'Stall'], walk: ['Create', 'Tab', ''] };
const written = s => capped(s.replace(/\{(\w+)\}/g, (_, id) => `[${NAMES[id][usingPad ? 0 : document.body.classList.contains('touching') ? 2 : 1]}]`));

// ---- Your friends ----
// Two things of theirs the circle hasn't got (circle.js): what you can't do yet. Only on this page.
GROOVES.push({ id: 'bird flips', from: 'on_bird', moves: ['t R 2'], hard: 0.5, pace: 0.56 }, { id: 'lighthouse flips', from: 'lh_st', moves: ['f n 2'], hard: 0.7, pace: 0.6 });
const PARK_PLAYS = [...GROOVES], TREE_PLAYS = [GROOVES[0], { id: 'on and off a bird', from: 'on_bird', moves: ['t n 1', 't R 2'], hard: 0.5, pace: 0.72 }, { id: 'bird flips', from: 'on_bird', moves: ['t R 2'], hard: 0.5, pace: 0.56 },
  { id: 'lighthouse to stilt', from: 'lh_st', moves: ['t R 2', 't F 2'], hard: 0.6, pace: 0.66 }, { id: 'stilt and in', from: 'planed', moves: ['t R 2', 't B 1'], hard: 0.6, pace: 0.8 }];
const DOCK_PLAYS = [GROOVES[1], ...GROOVES.filter(g => g.id === 'juggles'), { id: 'juggles to spike', from: 'spiked', moves: ['tgg B 4'], hard: 0.6, pace: 0.5 }];
// Who is where, and where you stand: on the lawn, on the treehouse's deck (its own metres, treehouse.js), and with you out on the plank.
const HOUSE = park.house, DOCK = park.dock, JAM = park.jam, BOX = park.box, PHONE = [1.95, 0.44, -0.42], STAGES = {
  one: { you: [0, 0], dario: [-1.55, 3.3], ione: [0.75, 4.1], percy: [2.35, 3.2] },
  two: { you: [0, 0], dario: [-2.7, 3.5], gilda: [-0.8, 3.1], ione: [0.95, 4.2], percy: [2.5, 3.2], kid: [5.4, 9.5] },
  tree: { up: HOUSE, you: [0.5, -0.3], lord: [0.62, 3.1], percy: [1.75, 1.75] },
  plank: { up: HOUSE, you: HOUSE.plank, lord: [-0.75, 1.15], percy: [1.75, 1.0] },
  film: { up: HOUSE, you: [1.15, 1.75], to: PHONE, lord: [0.75, -0.75], percy: [1.5, -1.5] },          // your phone stood on the crate, the lake behind you
  three: { you: [0, 0], dario: [-1.75, 3.5], ione: [-0.45, 4.3], desta: [1.05, 4], percy: [2.35, 3.5], gilda: [3.7, 5], one: [-4.6, 7], two: [-3.4, 7.7], kid: [5.2, 8.6] },
  box: { you: [0, 0], percy: [-0.15, 3.1], dario: [-2.5, 2.9], ione: [-1.25, 3.7], gilda: [-3.1, 1.6], desta: [2.7, 2.5], kid: [3.6, 7.4] },
  sesh: { you: [0, 0], kid: [0.5, 3.5], percy: [1.75, 3.7], ione: [-0.6, 4.5], dario: [-2.5, 3.1], gilda: [-3.3, 1.6], desta: [2.9, 2.5] },
  ferry: { up: DOCK, you: [0, 2.2], desta: [0.62, 5.9], percy: [-0.62, 5.0], dario: [0.55, 4.5] },
  jam: { up: JAM, you: [0, -0.95], mako: [-1.3, 1.5], bex: [-2.15, 1.05], oke: [2.0, 3.3], inka: [1.15, 3.9], percy: [-0.75, 3.5], ione: [0.3, 4.3], dario: [-1.9, 3.9], gilda: [2.7, 4.5], lord: [3.7, 4.2], desta: [-2.9, 4.8], one: [-0.9, 5.6], two: [1.1, 5.7], kid: [-2.0, 5.2] },
  dock: { up: DOCK, you: [0, 2.7], desta: [0.12, 5.8], percy: [-0.72, 5.1], gilda: [0.8, 7.0] },
};
let stage = 'one', walk = null;
const ground = (x, z) => STAGES[stage].up ? STAGES[stage].up.floor(x, z) : park.y(x, z);
const circle = createCircle({ where: id => { const f = by(id); return [f.x, f.z]; } }), filmer = createFilmPhone(scene), friends = Object.entries(FRIENDS).map(([id, f]) => {
  const wear = outfit(f.look); Object.assign(wear.look, f.face);
  const me = person(wear), M = kenModel(f.tama);
  scene.add(me, M.g); me.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); M.g.traverse(o => { o.frustumCulled = false; });
  return { id, me, M, J: circle.add(id, f.skill), S: kenPose(), x: 0, z: 0, face: 0, here: false, calm: id === 'lord' || id === 'gilda', guest: !!f.guest, bare: !!f.bare, want: { x: 0, y: 0, z: 0, face: 0 }, look: 0, up: 0, hop: 0 };
});
const by = id => friends.find(f => f.id === id), here = () => friends.filter(f => f.here);
// What a kendama is doing, given to another: nobody's jumps when they go from playing along to playing you, or back.
const carry = (a, b) => { for (const [id, v] of Object.entries(a)) if (typeof v !== 'function' && !Object.getOwnPropertyDescriptor(b, id)?.get) b[id] = Array.isArray(v) ? v.slice() : v && typeof v === 'object' && !(v instanceof Set) ? { ...v } : v; };
function join() { for (const f of friends) if (f.here && !f.bare && !circle.members.has(f.id)) { f.J = circle.add(f.id, FRIENDS[f.id].skill); f.S = kenPose(); } else if ((!f.here || f.bare) && circle.members.has(f.id)) circle.remove(f.id); }
// Everybody to their places. at once, or (walked) on their feet, and you after them.
function setStage(id, walked) {
  stage = id; const L = STAGES[id], spot = p => { if (!L.up) return p; const [x, , z] = L.up.at(...p); return [x, z]; }, [yx, yz] = spot(L.you);
  GROOVES.splice(0, GROOVES.length, ...(L.up === DOCK ? DOCK_PLAYS : L.up === HOUSE ? TREE_PLAYS : PARK_PLAYS));
  for (const f of friends) { f.here = !!L[f.id]; f.me.visible = f.here; f.M.g.visible = f.here && !f.bare; if (!f.here) continue; [f.x, f.z] = spot(L[f.id]); f.face = Math.atan2(yx - f.x, yz - f.z); if (!walked) { f.want.x = f.x; f.want.z = f.z; f.want.face = f.face; } }
  if (walked) walk = { t: 0, from: [you.x, you.z], to: [yx, yz], yaw: you.yaw }; else { walk = null; you.x = yx; you.z = yz; you.yaw = 0; if (L.to) { const [tx, tz] = spot([L.to[0], L.to[2]]); you.yaw = Math.atan2(tx - yx, tz - yz); } }
  you.home = [yx, yz]; join(); JAM.show(day.n === 4); BOX.show(day.n === 5); JAM.ferry(id === 'ferry' ? 0 : 1); park.lit(L.up && L.up !== JAM ? L.up.at(0, L.up === DOCK ? 4 : 0) : null);
}

// ---- Your own hand ----
const rider = (() => { try { return JSON.parse(localStorage.getItem('altbike.rider') || 'null') ?? {}; } catch { return {}; } })();
const mine = kenModel(0xc8281f, true); scene.add(mine.g); mine.g.traverse(o => { o.frustumCulled = false; });
const { arm: sleeve, hand: palms } = worn({ kit: rider.kit, look: rider.look, now: rider.now }), arm = makeArmParts(scene, sleeve), fist = makeOwnHand(1, ...palms); scene.add(fist);
const levels = createLevels(kept.tricks), fresh = () => levels.watch(Object.assign(KD.createKendama(), { state: 'ken_grip', y: KD.HANG.ken })); kept.tricks = levels.saved;
let tapes = recorder(), hold = newHold(), k = fresh(), S = kenPose(), h = KD.newHands();
const paint = (M, i, or) => dress(M, FRESH[i]?.[1] ?? { c: or });       // one of the box's twelve, or as it came
paint(mine, kept.tama, 0xc8281f);
const you = { x: 0, z: 0, yaw: 0, pitch: -0.05, bob: 0, out: true, away: 0 };

// ---- Saying things ----
const line = [];
kept.day = DAYS[kept.day] ? kept.day : 1;
let saying = null, popped = 0, day = createDay(kept.at ?? 0, kept.day), sun = day.now?.sun ?? 1, sunTo = sun, card = null, far = null;
const say = (who, text, soft) => { text = text.replace('{clip}', (kept.clip ?? 'swap bird').replace(/^[A-Z]/, c => c.toLowerCase())); if (soft && (saying || line.length)) return; line.push({ who, text }); };
function talk(dt) {
  if (saying && (saying.t -= dt) <= 0) { saying = null; ui.say.style.opacity = 0; }
  if (saying || !line.length) return;
  const l = line.shift(); saying = { ...l, t: readFor(l.text) };
  const b = document.createElement('b'); b.textContent = l.who === 'you' ? 'You' : FRIENDS[l.who].name; ui.say.replaceChildren(b, l.text); ui.say.style.opacity = 1;
  const f = by(l.who); if (f) f.look = 2.2;
}
const pop = (text, long = 1.2, color = '#fff8ea') => { ui.pop.textContent = text; ui.pop.style.color = color; ui.pop.style.opacity = 1; popped = long; };
let shown = '';
function lesson() {
  const L = day.now, G = day.game?.hud(), esc = s => s.replace(/[<>&]/g, ''), count = G ? G.count : !L ? '' : L.stay ? `${Math.min(L.stay, day.run.t ?? 0).toFixed(1)} of ${L.stay} seconds` : L.many ? `${Math.min(day.run.n ?? 0, L.many)} of ${L.many}` : L.id === 'usa' && (day.run.far || day.run.best) ? `${day.run.far ?? 0} of 9${day.run.best > (day.run.far ?? 0) ? ` · best ${day.run.best}` : ''}` : L.id === 'triple' && day.tries ? `Try ${day.tries + 1}` : '';
  const html = scenes || party || leaving || walk || (!L && document.body.classList.contains('touching')) || clip.on ? '' : !L ? `<i>${written(you.out ? '{walk} puts it away, to walk about' : '{walk} gets it out again')}</i>` : `<b>${G?.title ?? L.title}</b>${written(G?.how ?? L.how)}${count ? `<i>${count}</i>` : ''}${G?.list?.length ? `<ol>${G.list.map(c => `<li${c.done ? ' class="did"' : ''}>${esc(c.name)}</li>`).join('')}</ol>` : ''}${G?.score ? `<table>${G.score.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>` : ''}`;
  if (html !== shown) { shown = html; ui.do.innerHTML = html; }
}

// ---- Pulling up, and how the day ends ----
let scenes = null, party = 0, over = 0, leaving = null;
const LAST = { 1: 'one', 2: 'plank', 3: 'dock', 4: 'jam', 5: 'sesh' }, stageFor = L => !L ? LAST[day.n] : !L.at ? 'one' : L.at === 'park' ? 'two' : L.at;
function begin(from, n = kept.day) {
  if (card) shut();
  day = createDay(from, n); kept.at = day.at; kept.day = n; keep(); sun = sunTo = day.now?.sun ?? 1; over = party = 0; leaving = null; line.length = 0; if (saying) saying.t = 0;
  k = fresh(); hold = newHold(); S = kenPose(); h = KD.newHands(); tapes = recorder(); clip.shut(); you.out = true; document.body.classList.toggle('two', n > 1);
  for (const f of friends) { f.bare = !!FRIENDS[f.id].bare && !(n === 5 && !day.now); paint(f.M, n === 5 && !day.now ? kept.took?.[f.id] : null, FRIENDS[f.id].tama); } if (day.now?.id === 'gift') BOX.fill(); paint(mine, kept.tama, 0xc8281f);
  ui.title.classList.remove('high'); setStage(stageFor(day.now)); scenes = from ? null : n > 2 ? { id: 'place', t: 0, to: stage, title: `Good Catch<small>${NAMED[n]}</small>` } : { id: 'arrive', t: 0 }; if (from && day.now) say(...day.now.say);
}
// The next lesson is somewhere else: once they have said what they were saying, off you go.
function onward() {
  const to = stageFor(day.now); sunTo = day.now.sun;
  if (to !== stage) leaving = to; else say(...day.now.say);
}
function moveOn(dt) {
  if (leaving && !saying && !line.length && k.phase === 'rest') { if (leaving === 'plank') { setStage('plank', true); say(...day.now.say); } else scenes = PLACES[leaving] ? { id: 'place', t: 0, to: leaving, title: PLACES[leaving].title } : { id: 'climb', t: 0 }; leaving = null; }
  if (!walk) return;
  walk.t += dt; const u = clamp((walk.t - 1.9) / 3.4, 0, 1), e = u * u * (3 - 2 * u);
  you.x = walk.from[0] + (walk.to[0] - walk.from[0]) * Math.min(1, e * 3); you.z = walk.from[1] + (walk.to[1] - walk.from[1]) * e; you.yaw = walk.yaw * (1 - Math.min(1, walk.t)); you.bob = 0.014 * Math.abs(Math.sin(e * 6 * Math.PI)) * Math.sin(u * Math.PI);
  const foot = Math.floor(e * 6); if (foot !== walk.foot) { walk.foot = foot; if (e > 0 && e < 1) sound.footstep('wood'); }
  if (u >= 1) walk = null;
}
// Along the shore and up the ladder: where your eyes are, and what they are on, one after another.
const CLIMB = 9.5, WAY = (() => {
  const g = (x, z, h = 1.62) => V(x, park.y(x, z) + h, z), d = (x, z, h) => { const p = HOUSE.at(x, z); return V(p[0], p[1] + h, p[2]); }, top = d(0.62, 3.1, 1.2);
  return { at: new THREE.CatmullRomCurve3([g(0, 0), g(1.6, 8), g(3.2, 17), g(1.9, 25), g(0.6, 30.5), d(3.5, -0.2, -3.2), d(3.3, -0.2, 0.4), d(1.8, -0.35, 1.7), d(0.5, -0.3, 1.72)]), on: new THREE.CatmullRomCurve3([V(0, 1.2, 6), d(1, 0, 0.5), d(0.5, 0, 0.8), d(0.5, 0, 0.9), d(0.6, 0, 0.6), d(0.3, -0.2, 0.2), d(0, 0.4, 1), top, top]) };
})();
function climb(dt, any) {
  const s = scenes; s.t += dt; if (any && s.t > 0.8) s.t = Math.max(s.t, CLIMB);
  const u = clamp(s.t / CLIMB, 0, 1), e = u < 0.12 ? u * u / 0.24 : u > 0.88 ? 1 - (1 - u) ** 2 / 0.24 : u - 0.06, t = clamp(u < 0.12 ? e / 0.88 : u > 0.88 ? 1 - (1 - u) ** 2 / 0.24 / 0.88 : e / 0.88, 0, 1);
  if (t > 0.3 && !s.up) { s.up = true; setStage('tree'); k = fresh(); hold = newHold(); S = kenPose(); h = KD.newHands(); }
  camera.position.copy(WAY.at.getPoint(t)); camera.position.y += 0.02 * Math.sin(s.t * 8) * Math.sin(u * Math.PI); camera.lookAt(WAY.on.getPoint(t));
  const foot = Math.floor(t * 26); if (foot !== s.foot && t < 0.95) { s.foot = foot; sound.footstep(t > 0.55 ? 'wood' : 'grass'); }
  ui.title.innerHTML = 'The stall lord'; ui.title.style.opacity = s.t > 2.6 && s.t < 6.4 ? 1 : 0;
  if (s.t >= CLIMB) { if (!s.up) setStage('tree'); ui.title.style.opacity = 0; scenes = null; idle = 0.3; say('lord', "Mind that board. And that one."); say(...day.now.say); }
}
// Somewhere new: seen from outside, drifting, before you are in it.
const PLACES = {
  film: { from: HOUSE.at(6.5, 7.5), by: [-1.6, 0.5, -0.6], up: 2.6, on: HOUSE.at(0, 0), high: 0.9 },
  three: { title: 'Everybody came', from: [-6.5, park.y(-6.5, -4), -4], by: [2.2, 0.1, 0.6], up: 2.3, on: [0, 0, 5], high: 1 },
  ferry: { from: DOCK.at(-7.5, -1), by: [1.2, 0.3, 2], up: 2.4, on: DOCK.at(3, 16), high: 0.6 },
  jam: { title: 'Friday jam', from: JAM.at(-4.6, 8.8), by: [1.5, 0.1, -0.9], up: 2.5, on: JAM.at(0.2, 0), high: 1.1 },
  box: { from: [-4.2, park.y(-4.2, -2.4), -2.4], by: [1.1, 0, 0.5], up: 1.9, on: [-0.3, 0, 2.6], high: 0.7 },
  dock: { title: 'The dock', from: DOCK.at(-6.5, -3.5), by: [1.4, 0.2, 1.6], up: 2.6, on: DOCK.at(0.3, 4.6), high: 0.7 },
}, LOOK = 5.2;
function place(dt, any) {
  const s = scenes, P = PLACES[s.to], O = P.from; s.t += dt; if (any && s.t > 0.8) s.t = Math.max(s.t, LOOK);
  if (stage !== s.to || !s.up) { s.up = true; setStage(s.to); k = fresh(); hold = newHold(); S = kenPose(); h = KD.newHands(); tapes = recorder(); }
  const u = s.t / LOOK; camera.position.set(O[0] + P.by[0] * u, O[1] + P.up + P.by[1] * u, O[2] + P.by[2] * u); camera.lookAt(P.on[0], P.on[1] + P.high, P.on[2]);
  ui.title.innerHTML = s.title; ui.title.style.opacity = s.t > 0.4 && s.t < 3.6 ? 1 : 0;
  if (s.t >= LOOK) { ui.title.style.opacity = 0; scenes = null; idle = 0.3; for (const f of here()) f.look = 2.5; say(...day.now.say); }
}
const RIDE = 7.5;
function arrive(dt, any) {
  const s = scenes; s.t += dt; if (any && s.t > 0.8) s.t = Math.max(s.t, RIDE);
  ui.title.innerHTML = `Good Catch<small>Day ${day.n === 2 ? 'two' : 'one'}</small>`; ui.title.style.opacity = s.t > 0.6 && s.t < 4.6 ? 1 : 0;
  const u = clamp(s.t / RIDE, 0, 1), e = 1 - (1 - u) ** 2.2, z = -15 * (1 - e), on = clamp((z + 5) / 5, 0, 1), x = (pathX(z) - 0.1) * (1 - on * on * (3 - 2 * on));
  camera.position.set(x, park.y(x, z) + 1.5 + 0.12 * on + 0.012 * Math.sin(s.t * 7) * (1 - e), z); camera.lookAt(0.3 * e + x * 0.35, 1.25, 4 + z * 0.4);
  if (s.t > RIDE * 0.55 && !s.hi) { s.hi = true; for (const f of here()) { act(f.me, 'wave'); f.look = 3; } say('dario', day.n === 2 ? 'You came back! This is Gilda.' : 'Heyyy, there you are!'); }
  if (s.t >= RIDE) { ui.title.style.opacity = 0; scenes = null; say(...day.now.say); }
}
// The last of it: up and away from everybody playing, the kid too.
const AWAY = 13;
function theEnd(dt, any) {
  const s = scenes; s.t += dt; if (any && s.t > 2) s.t = Math.max(s.t, AWAY);
  const u = clamp(s.t / AWAY, 0, 1), e = u * u * (3 - 2 * u), kid = by('kid');
  camera.position.set(0.4 - 2.6 * e, ground(0, 0) + 1.45 + 2.6 * e, 0.9 - 5 * e); camera.lookAt(V(kid.x, 0.95, kid.z).lerp(V(-0.2, 1.9, 4), e));
  ui.title.innerHTML = 'Good Catch'; ui.title.classList.add('high'); ui.title.style.opacity = s.t > 5 && s.t < AWAY - 0.5 ? 1 : 0;
  if (s.t >= AWAY) { ui.title.style.opacity = 0; scenes = null; done(); }
}
// The box, as it goes (games.js, gift()): what you see of each thing that happens in it.
function unboxing(o) {
  if (o.opened) { sound.tock(1); buzz(0.4, 0.2, 90); }
  if (o.turned) sound.tock(0.5);
  if ('mine' in o) { kept.tama = o.mine; kept.took = {}; paint(mine, o.mine); sound.ken('cup', 1, 1); buzz(0.3, 0.3, 70); }
  if (o.gets) { const f = by(o.gets); kept.took[f.id] = o.look; paint(f.M, o.look); f.up = 0.9; f.look = 2; sound.ken('cup', 1.1, 0.6); }
  if ('kids' in o) { kept.took.kid = o.kids; paint(mine, o.kids); paint(by('kid').M, o.kids); you.out = false; by('kid').look = 99; k = fresh(); k.state = 'spiked'; S = kenPose(); }
  if ('given' in o) { const f = by('kid'); f.bare = false; f.M.g.visible = true; f.up = 1.2; paint(mine, kept.tama); k = fresh(); S = kenPose(); you.out = true; sound.ken('cup', 1, 1); buzz(0.4, 0.4, 160); keep(); }
}
function landedIt() {                             // the triple, or four stalls on the plank. Half a second of nobody believing it
  party = 0.0001; over = day.n === 5 ? 6 : 9.5; kept.done = true; if (day.n > 2) kept[{ 3: 'three', 4: 'four', 5: 'five' }[day.n]] = true; else if (day.n === 2) kept.two = true; else kept.tries ??= day.tries; kept.at = day.list.length; keep(); sunTo = 1; line.length = 0; if (saying) saying.t = 0;
}
function celebrate(dt) {
  if (!party) return;
  const t = party; party += dt;
  if (t < 0.55 && party >= 0.55) { sound.cheer?.(2); buzz(0.7, 0.7, 260); pop(['Triple jumping stick!', '1.5 swap bird!', 'K E N', 'K E N', 'Big cup!'][day.n - 1], 3.2, '#ffd166'); for (const l of [AFTER, AFTER2, AFTER3, AFTER4, AFTER5][day.n - 1]) say(...l); for (const f of here()) f.look = 9; }
  if (day.n === 2) { const u = clamp((party - 1.1) / 1.7, 0, 1); you.yaw = Math.PI * u * u * (3 - 2 * u); }   // you turn round on the plank, and there they are
  const near = STAGES[stage].up || day.n === 5 ? 0 : 0.3;
  for (const [i, f] of here().entries()) { const j = party - 0.6 - i * 0.13; f.hop = !f.calm && j > 0 && j < 2.4 ? 0.3 * Math.abs(Math.sin(j * 5.4)) * (1 - j / 3.4) : 0; const c = near * clamp(j / 1.4, 0, 1); f.want.x = f.x + (you.x - f.x) * c; f.want.z = f.z + (you.z - f.z) * c; }
  if (party > 5) { const c = here().filter(f => !f.calm); act(c[Math.floor(party / 2) % c.length].me, 'laugh'); }
  if (over && (over -= dt) <= 0) { over = 0; party = 0; for (const f of friends) { f.hop = 0; f.want.x = f.x; f.want.z = f.z; } if (day.n === 5) { setStage('sesh'); scenes = { id: 'end', t: 0 }; } else done(); }
}

// ---- Cards ----
function open(title, text, rows, side = false) {
  ui.card.classList.toggle('side', side);
  const box = document.createElement('div'), H = document.createElement('h2'), P = document.createElement('p'); H.textContent = title; P.textContent = text; box.append(H, P);
  card = { rows, at: 0, el: rows.map(([label, go], i) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { shut(); go(); }; b.onpointerenter = () => { card.at = i; lit(); }; box.append(b); return b; }) };
  ui.card.replaceChildren(box); ui.card.hidden = false; lit();
}
const lit = () => { card.el.forEach((b, i) => b.classList.toggle('on', i === card.at)); card.el[card.at]?.scrollIntoView({ block: 'nearest' }); }, shut = () => { card = null; ui.card.hidden = true; idle = 0.25; };
const leave = () => { sessionStorage.removeItem('altbike.menu'); location.search = TEST ? '?test' : ''; };
const NAMED = { 1: 'Day one', 2: 'Day two', 3: 'Day three', 4: 'Day four', 5: 'Day five' }, OPENS = { 2: 'done', 3: 'two', 4: 'three', 5: 'four' };
// The next day first, if you have got that far; then this one again, and the others.
const days = () => [...(kept[OPENS[day.n + 1]] ? [[NAMED[day.n + 1], () => begin(0, day.n + 1)]] : []), [`Start ${NAMED[day.n].toLowerCase()} again`, () => begin(0)], ...[1, 2, 3, 4, 5].filter(n => n !== day.n && n !== day.n + 1 && (n === 1 || kept[OPENS[n]])).map(n => [`${NAMED[n]} again`, () => begin(0, n)])];
const PLAYS = { film: 'filming a clip', follow: 'Follow', addon: 'Add On', ken: 'KEN', rematch: 'KEN again', free: 'freestyle', semi: 'KEN with Bex', final: 'KEN with Mako', gift: 'a box' };
// How far each kind of trick has come: five pips, and how many of your last ones you landed.
function tricks() {
  keep(); open('Your tricks', 'Land a kind a lot and it gets easier to catch.', [['Back', pause]]);
  const t = document.createElement('table'); t.className = 'tricks';
  for (const r of levels.list()) { const tr = t.insertRow(); tr.insertCell().textContent = r.name; const pips = tr.insertCell(); pips.className = 'pips'; for (let i = 1; i <= r.most; i++) { const d = document.createElement('i'); if (i <= r.level) d.className = 'on'; pips.append(d); } tr.insertCell().textContent = r.rate === null ? '' : `${Math.round(r.rate * 100)}% landed`; tr.insertCell().textContent = r.landed && r.next ? `${r.next - r.landed} to go` : ''; }
  ui.card.querySelector('p').after(t);
}
function pause() {
  open('Good Catch', day.now ? `${NAMED[day.n]}: ${day.now.title?.toLowerCase() ?? PLAYS[day.now.id]}` : `${NAMED[day.n]} is done. The sesh goes on.`, [['Keep going', () => {}],
    ...(day.now && day.at && !scenes && !leaving && !walk ? [['Skip this one', () => { day.skip(); kept.at = day.at; keep(); if (day.now) onward(); else landedIt(); }]] : []), ...days(),
    ['Your tricks', tricks], ...(kept.five ? [[`Your kendama: ${FRESH[kept.tama]?.[0] ?? 'the old one'}`, () => { const at = card?.at; kept.tama = ((kept.tama ?? -1) + 1) % FRESH.length; paint(mine, kept.tama); keep(); pause(); card.at = card.rows.findIndex(r => r[0].startsWith('Your kendama')); lit(); }]] : []), [ui.fps.hidden ? 'Show frame times' : 'Hide frame times', () => { kept.fps = ui.fps.hidden; ui.fps.hidden = !ui.fps.hidden; keep(); }], ['Back to AltBike', leave]]);
}
function done() {
  const text = day.n === 5 ? 'The sesh goes on.' : day.n === 4 ? 'You won the Friday jam.' : day.n === 3 ? 'KEN against Desta, out on the dock.' : day.n === 2 ? 'A 1.5 swap bird, out on the plank.' : `A triple jumping stick${kept.tries > 1 ? `, on try ${kept.tries}` : ', first try'}.`, stay = ['Stay and sesh', join], more = days();
  open(NAMED[day.n], text, NAMED[day.n + 1] ? [more[0], stay, ...more.slice(1), ['Back to AltBike', leave]] : [stay, ...more, ['Back to AltBike', leave]]);
}
ui.fps.hidden = !(kept.fps || Q.has('fps'));

// ---- A frame ----
let idle = 0.3, up = 0, upV = 0, still = 0;
const SPOTS = { big: 0.85, small: 1.25, base: 1, lighthouse: 0.9, lunar: 1.1, inward: 1.1, stilt: 1.2, instilt: 1.2, bird: 1.2, lbird: 1.3, handle: 1.05 };
function heard(e, state, vol = 1) {
  const spot = KD.STATES[state].spot ?? KD.STATES[state].pose;
  if (e.type === 'land') { if (['spike', 'sspike', 'airplane'].includes(spot)) sound.ken('spike', 1, vol); else sound.ken('cup', SPOTS[spot] ?? 1, vol); }
  else if (e.type === 'tap') sound.ken('cup', 1.4, vol); else if (e.type === 'miss') sound.ken('string', 1, vol); else if (e.type === 'swap') sound.tock(vol);
}
let chose = {};
let dip = 0;   // a little further down while the ken hangs from the ball: it reaches lower than the ball does
function game(dt, aim) {
  const at = V(you.x, ground(you.x, you.z), you.z), step = still > 0 ? 0 : dt; still -= dt;
  const none = { x: 0, y: 0, toss: false, flip: false, alt: false }, input = you.out && !(day.game?.id === 'gift') && idle <= 0 && !party && !walk && !scenes ? holdSpin(hold, KD.hands(h, aim, k, dt), k, step) : none;
  const events = k.step(step, input);
  for (const e of events) {
    kenEvent(e, k, S); heard(e, k.state);
    if (e.type === 'land') { still = 0.06; buzz(0.35, 0.25, 60); if (e.flips || e.juggles || e.swap || e.taps || /flip|turn|jumping|whirl|bird|stall|lighthouse|lunar|airplane|stilt/i.test(e.name)) pop(`${e.name}!`, 1.1, '#ffd166'); }
    else if (e.type === 'line') { pop(`${e.name}!`, 2, '#ffd166'); sound.go(); }
    else if (e.type === 'turn' || (e.type === 'miss' && !day.now?.hush)) { if (e.type === 'miss') pop(`Missed: ${e.why}`, 1.1); else buzz(0, 0.5, 35); }
  }
  for (const u of levels.step(k, step, events)) { pop(`${KINDS[u.up]}, level ${u.level}`, 2.4, '#ffd166'); keep(); }
  let ended = null;
  const G = day.game, gift = G?.id === 'gift' ? G : null, kid = gift && by('kid');
  if (gift) { const near = Math.hypot(kid.x - you.x, kid.z - you.z) < 1.75; gift.hand = scenes ? { near } : { ...chose, near }; }
  const own = tapes.feel(step, input, events, k), foe = G?.who ? by(G.who) : null;
  if (stage === 'film' && G && !scenes) clip.take(step);
  // Whoever plays you finishes what they were doing with the others first.
  if (foe && foe.act !== G.actor && !circle.members.has(foe.id) && foe.J.k.phase === 'rest' && !scenes) { carry(foe.J.k, G.actor.k); foe.act = G.actor; }
  for (const o of G && (scenes || walk || leaving || (foe && foe.act !== G.actor)) ? [] : day.feel(events, k, step, input, own)) {
    if (o.pop) pop(o.pop, 1.4, o.letter === 'you' ? '#ff9a7a' : '#ffd166');
    if (o.cheer || (o.letter === 'them' && stage === 'jam')) crowd();
    if (o.letter) { sound.tock(1); if (o.letter === 'them') buzz(0.5, 0.4, 160); }
    if (o.watch) clip.play(o.watch);
    if (gift) unboxing(o);
    if (o.done) { line.length = 0; if (saying) saying.t = Math.min(saying.t, 0.25);                 // what was still to be said was about the last one
      kept.at = day.at; keep(); ended = o.done; if (day.now) { const all = here(), f = all[day.at % all.length]; for (const g of all) g.look = 1.6; act(f.me, f.calm || day.at % 2 ? 'nod' : 'cheer'); } }
    if (o.next) { for (const l of ended?.leave ?? []) say(...l); onward(); }
    if (o.say) say(o.who, o.say, o.soft);
    if (o.over) landedIt();
  }
  if (!party && !day.game) circle.you(dt, input, events, k);
  const carrying = gift?.at === 'carry';
  you.away += ((you.out ? 0 : carrying ? 0.28 : 1) - you.away) * Math.min(1, 7 * dt);
  const K = poseKen(k, S, at, you.yaw, dt, { x: aim.x, hand: [HAND[0], HAND[1] - 0.75 * you.away, HAND[2]] }), hf = K.hf;
  mine.ken.position.copy(K.kenAt); mine.ken.quaternion.copy(K.kenQ); mine.tama.position.copy(K.tamaAt); mine.tama.quaternion.copy(K.tamaQ); hangString(mine.string, mine.rope, K.tie, K.tamaAt, dt, S, K);
  const eye = hf(at, [0, 1.62 + S.eye + you.bob, 0]), heel = K.palm.at.clone().addScaledVector(K.palm.z, -0.052), sh = hf(eye, SHOULDER), pole = hf(heel, [0.2, -0.24, -0.3]).sub(sh);
  layHand(fist, K.palm); arm.lay(hf(eye, SHOULDER.map((v, i) => v + PAST[i])), bend(sh, heel, pole), heel, K.palm.x);
  const choosing = !!gift && ['shut', 'open', 'mine', 'share', 'kids'].includes(gift.at); you.over = (you.over ?? 0) + ((choosing && !scenes ? 1 : 0) - (you.over ?? 0)) * Math.min(1, 5 * dt); if (!gift) you.over = 0;
  const seen = you.away < 0.97 && !scenes && you.over < 0.2; mine.g.visible = seen; fist.visible = seen && !clip.on; for (const m of arm.all) m.visible = seen && !clip.on;
  clip.see(K, at, events, k);
  [up, upV] = springTo(up, upV, K.look, 9, dt);
  dip += ((KD.STATES[k.state].grip !== 'ken' && !KD.STATES[k.state].spot && k.phase === 'rest' ? 0.17 : 0) - dip) * Math.min(1, 5 * dt);
  if (!scenes) {
    camera.position.copy(hf(eye, [0, VIEW.up * (1 - you.away), -VIEW.back * (1 - you.away)]));
    const play = hf(at, [-0.12, 1.52 - VIEW.drop - dip + up * 0.6 + S.eye, 1.3]), go = hf(eye, [0, Math.tan(you.pitch), 1]), look = play.lerp(go, you.away * you.away * (3 - 2 * you.away));
    if (you.over > 0.001) look.lerp(BOX.look(camera, you.over), you.over);
    camera.lookAt(look);
  }
}
// The crowd, at something good: a few hands up, and heard.
let cheers = 0;
function crowd() { sound.cheer?.(5); const all = here().filter(f => !f.calm && f.act !== day.game?.actor); for (let i = 0; i < 4; i++) { const f = all[(cheers * 3 + i * 2) % all.length]; f.up = 1 + 0.15 * i; f.look = 2; } cheers++; }
function stroll(dt, aim) {
  if (you.out || scenes || card || walk) { you.bob += -you.bob * Math.min(1, 8 * dt); return; }
  you.yaw -= soft(aim.rx) * 2.4 * dt + (aim.keys[2] - aim.keys[0]) * 1.8 * dt; you.pitch = clamp(you.pitch - soft(aim.ry) * 1.5 * dt, -0.7, 0.6);
  const s = Math.sin(you.yaw), c = Math.cos(you.yaw), v = 1.9 * dt, dx = (s * aim.y - c * aim.x) * v, dz = (c * aim.y + s * aim.x) * v, ok = (x, z) => (STAGES[stage].up || park).free(x, z) && !here().some(f => Math.hypot(f.x - x, f.z - z) < 0.7);
  if (ok(you.x + dx, you.z)) you.x += dx; if (ok(you.x, you.z + dz)) you.z += dz;
  if (day.game?.at === 'carry' && !soft(aim.rx)) { const d = by('kid'); you.yaw += Math.atan2(Math.sin(Math.atan2(d.x - you.x, d.z - you.z) - you.yaw), Math.cos(Math.atan2(d.x - you.x, d.z - you.z) - you.yaw)) * Math.min(1, 2 * dt); }
  const go = Math.hypot(aim.x, aim.y); you.step = (you.step ?? 0) + go * dt * 2; you.bob = 0.018 * Math.abs(Math.sin(you.step * Math.PI)) * Math.min(1, go);
  if (Math.floor(you.step) !== you.foot) { you.foot = Math.floor(you.step); if (go > 0.3) sound.footstep(STAGES[stage].up ? 'wood' : Math.abs(you.x - pathX(you.z)) < 1 ? 'dirt' : 'grass'); }
}
function others(dt) {
  const hush = day.now?.hush || party > 0, G = day.game, quiet = f => hush || stage === 'jam' || (!!G && !f.guest);
  // Your last one: they finish what they are doing, and watch.
  for (const f of here()) {
    if (f.act && f.act !== G?.actor && f.act.k.phase === 'rest') { carry(f.act.k, f.J.k); f.act = null; }
    if (f.bare) continue;
    if (quiet(f)) { if (circle.members.has(f.id) && f.J.k.phase === 'rest') { circle.remove(f.id); f.look = 99; } }
    else if (!circle.members.has(f.id) && !f.act && f.J.k.phase === 'rest') { const was = f.J.k; f.J = circle.add(f.id, FRIENDS[f.id].skill); carry(was, f.J.k); f.look = 1; }
  }
  for (const o of circle.step(dt)) { const f = by(o.id); if (f) { kenEvent(o.e, f.J.k, f.S); heard(o.e, f.J.k.state, 0.28 / (1 + 0.12 * Math.hypot(f.x - you.x, f.z - you.z))); } else if (o.copied && o.landed) by(o.who).up = 0.9; else if (o.doubles && o.landed) { pop('Doubles!', 1.4, '#ffd166'); for (const id of o.who) if (!by(id).calm) by(id).up = 0.9; } }
  const D = circle.doubles; if (!D) filmer.hide();
  const eye = [you.x, ground(you.x, you.z) + 1.55, you.z], up = STAGES[stage].up, lip = up === HOUSE ? HOUSE.at(0, 2.3)[2] : -1e9;
  for (const f of here()) {
    const K1 = f.me.userData.life.k, g = f.act?.k ?? f.J.k, w = f.want; f.arms = (f.arms ?? 0) + ((party > 0.55 && party < 4.2 && !f.calm ? 1 : 0) - (f.arms ?? 0)) * Math.min(1, 9 * dt); f.look -= dt; f.up -= dt;
    if (f.act) for (const e of f.act === G?.actor ? f.act.take() : g.step(dt, { x: 0, y: 0, toss: false, flip: false, alt: false })) { kenEvent(e, g, f.S); heard(e, g.state, 0.5); }
    else if (!circle.members.has(f.id)) for (const e of g.step(dt, { x: 0, y: 0, toss: false, flip: false, alt: false })) kenEvent(e, g, f.S);
    // On their feet to a new place: off the plank first, then across.
    if (up && up !== JAM && !party) { const s = 1.5 * dt; w.z += clamp(f.z - w.z, -s, s); if (w.z < lip) w.x += clamp(f.x - w.x, -s, s); }
    // In the park whoever is playing you steps up, and back again after.
    if ((stage === 'three' || stage === 'jam') && !party) { const s0 = stage === 'jam' ? JAM.at(0.3, 1.45) : [0.3, 0, 2.75], [tx, tz] = f.act && f.act === G?.actor ? [s0[0], s0[2]] : [f.x, f.z], d = Math.hypot(tx - w.x, tz - w.z), s = Math.min(1, 1.3 * dt / Math.max(d, 1e-6)); w.x += (tx - w.x) * s; w.z += (tz - w.z) * s; }
    w.y = ground(w.x, w.z) + f.hop; w.face = Math.atan2(you.x - w.x, you.z - w.z) * 0.5 + f.face * 0.5;
    if (up) w.face = Math.atan2(you.x - w.x, you.z - w.z); else if (Math.abs(you.x) + Math.abs(you.z) < 0.3) w.face = f.face;
    // Doubles: the two of them to whoever films it.
    const films = D?.by === f.id, a = D && by(D.a).want, b = D && by(D.b).want; f.to = films ? [(a.x + b.x) / 2, (a.z + b.z) / 2] : D && (D.a === f.id || D.b === f.id) ? [by(D.by).want.x, by(D.by).want.z] : null;
    const off = f.to ? Math.atan2(f.to[0] - w.x, f.to[1] - w.z) - w.face : 0; f.turn = (f.turn ?? 0) + (Math.atan2(Math.sin(off), Math.cos(off)) - (f.turn ?? 0)) * Math.min(1, 4 * dt); w.face += f.turn;
    const at = V(w.x, w.y, w.z), K = poseKen(g, f.S, at, w.face, dt, { hand: HAND.map((v, i) => (v + (i === 1 ? 0.52 : 0) * f.arms) * K1), x: f.act?.x ?? f.J.x }), M = f.M;
    M.ken.position.copy(K.kenAt); M.ken.quaternion.copy(K.kenQ); M.tama.position.copy(K.tamaAt); M.tama.quaternion.copy(K.tamaQ); hangString(M.string, M.rope, K.tie, K.tamaAt, dt, f.S, K);
    if (f.bare) { w.hands = [null, f.up > 0 ? [0.32, 1.25 * K1 + 0.5, 0.24] : null]; w.look = eye; w.squat = 0.02; w.talk = saying?.who === f.id; live(f.me, dt, w); continue; }
    w.hands = [fromFeet(K.fist, at, w.face, K1), f.up > 0 || f.arms > 0.05 ? [0.32, 1.3 + 0.52 * Math.max(f.arms, f.up > 0 ? 0.92 : 0), 0.24] : null]; w.look = f.look > 0 || saying?.who === f.id ? eye : K.tamaAt.toArray(); w.talk = saying?.who === f.id;
    w.squat = f.act || !circle.members.has(f.id) ? Math.max(hush ? 0.03 : 0.08, knees(g) - (g.phase === 'rest' ? 0.1 : 0)) : f.J.knees();      // with their own trick
    if (films) { w.hands[1] = HOLD; w.look = [f.to[0], w.y + 1.15, f.to[1]]; filmer.hold(at, w.face, K1, D.going); }
    live(f.me, dt, w);
  }
}
function frame(dt, steady) {
  const p = read();
  if (card) {
    if (p.up || p.down) { card.at = (card.at + (p.down ? 1 : -1) + card.rows.length) % card.rows.length; lit(); }
    if (p.menu || p.back) { if (!over && card.rows[0][0] === 'Keep going') shut(); } else if (p.ok) { const go = card.rows[card.at][1]; shut(); go(); }
  } else if (clip.on) { /* being watched */ }
  else if (p.menu) pause();
  else {
    idle -= dt; chose = { ok: p.ok, left: p.left, right: p.right }; if (p.walk && day.game?.id !== 'gift' && !scenes && !party && !walk && !leaving && k.phase === 'rest') { you.out = !you.out; if (you.out) idle = 0.2; }
    if (scenes) (scenes.id === 'climb' ? climb : scenes.id === 'place' ? place : scenes.id === 'end' ? theEnd : arrive)(dt, p.any && !p.menu); moveOn(dt);
    if (stage === 'ferry') JAM.ferry(Math.min(1, JAM.sea + dt / 50));
    stroll(dt, p.aim); sun += clamp((sunTo - sun) * 0.12, -0.05, 0.05) * dt;
    celebrate(dt); others(dt); game(dt, p.aim); talk(dt); if ((popped -= dt) <= 0) ui.pop.style.opacity = 0; lesson();
    const lap = clamp((camera.position.z + 5) / 40, 0.1, 1);
    sound.ambient(dt, { mix: { leaves: 0.5, lap: 0.35 * lap, meadow: 0.3 * (1 - sun), crickets: 0.35 * clamp(sun * 3 - 2, 0, 1) }, speed: 0 });
  }
  if (clip.on) { clip.watch(dt, p.any); talk(dt); }
  if (STAGES[stage].up === HOUSE) park.stand(clamp((Math.max(HOUSE.local(you.x, you.z)[1], ...here().map(f => HOUSE.local(f.want.x, f.want.z)[1])) - 2.5) / 3, 0, 1));
  park.frame(card && !clip.on ? 0 : dt, camera, sun); BOX.frame(card ? 0 : dt, day.game?.id === 'gift' ? day.game : day.n === 5 ? { taken: new Set([kept.tama, ...Object.values(kept.took ?? {})]) } : null);
  lens.draw(scene, camera, dt, { steady });
  if (!ui.fps.hidden) { const i = lens.info; ui.fps.textContent = `${i.ms ? i.ms.toFixed(1) + ' ms a frame' : 'timing…'}\n${i.size} (${Math.round(i.scale * 100)}%)\n${i.calls} draws, ${(i.triangles / 1e6).toFixed(2)} M triangles`; }
}
// ---- Your phone ----
const clip = createClip({ scene, camera, mine, rider, spot: HOUSE.at(PHONE[0], PHONE[2]), high: PHONE[1], hands: v => { mine.g.visible = v; fist.visible = v; for (const m of arm.all) m.visible = v; }, heard, buzz, sound,
  zoom: fov => { popped = 0; ui.pop.style.opacity = 0; if (saying) saying.t = 0; if (fov) { camera.fov = fov; camera.updateProjectionMatrix(); } else fit(); },
  ask: () => open('Post it?', day.game.clip, [['Post it', () => { kept.clip = day.game.clip; keep(); clip.post(kept.clip); }], ['Film another', () => { clip.shut(); day.game.again(); }]], true),
  done: () => { clip.shut(); day.game?.post(); } });
begin(kept.at ?? 0);
if (!day.now) done();
let last = 0;
const loop = t => { requestAnimationFrame(loop); const dt = last ? (t - last) / 1000 : 1 / 60; last = t; frame(Math.min(0.05, Math.max(0.001, dt)), false); };
if (TEST) window.goodCatch = { frame, levels, VIEW, fit, mine, scene, clip, get stage() { return stage; }, get scenes() { return scenes; }, get walk() { return walk; }, get k() { return k; }, circle, friends, you, lens, park, camera, renderer, begin, get day() { return day; }, get card() { return card; }, get party() { return party; }, set sun(v) { sun = sunTo = v; }, get sun() { return sun; } };
if (!Q.has('hold')) requestAnimationFrame(loop);
