// Homespoke's cozy places as you use them (Finn, 2026-12-24: "all of it. That's so good" to the sauna, the balloon and the market; "The rain bar is super nice. A phone box
// on the downs is pretty good for the next day's weather. That's charming"; "I know exactly what to do with the leaf piles. Hell yeah"; "You should be able to hang glide
// from the balloon at any point"). cozyPlots.js has sizes and rules, cozyMesh.js the looks, cozyFolk.js the people, cozySound.js the sound. main.js loads this on Homespoke only.
//
// world(dt, now) every frame, whatever you are doing: what stands where, and only near it; on() while you are in one of them, and then frame(dt, input) has the frame:
// input { look: [x, y], x: -1 to 1, press: ✕ just pressed, hold, leave: ◯ just pressed }; action() is △ (or Enter). open(kind, yes) shuts one or opens it: the story does
// (src/second/outdoors.js); nothing in here needs a chapter, and no chapter needs anything in here. None of it is counted, timed or paid.
import { shown, shownBody } from './showing.js';
import * as THREE from 'three';
import * as world from './world.js';
import { KINDS, COZY, SAUNA, BALLOON, MARKET, BAR, PHONE, PILE, at, months, marketOn, balloonAt, isStorm, stepBalloon, aloft, rings, reading, hash } from './cozyPlots.js';
import * as M from './cozyMesh.js';
import { barFolk, marketFolk, pilot } from './cozyFolk.js';
import { createCozySound, RECORDS } from './cozySound.js';
import { person, live, act, smokeAt } from './peopleMesh.js';
import { ahead } from './weather.js';
import { when } from './outlook.js';
import { minutesTo } from './clock.js';
import { sunTimes } from './climate.js';
import { setFires } from './sky.js';
import { readFor } from './subtitles.js';
import * as W from './weekend.js';
import { SLOTS } from './catalogue.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = t => { t = clamp(t); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);
const DOWN = 40;                                       // how far under the ground the bar's room is
// d: { scene, camera, bike, state, sound, toast, say(words), setRider(yes), bikeMesh(), poseBike(mesh, bike), activities, flying(), water (swimHoles), sky, light (a puff's), day() (daylight()), storm() (it is the
//   story's weather, leave it), get(part, how, tag), save, done(facing) }
export function createCozy(d) {
  const { scene, camera, bike, state } = d, S = (state.cozy ??= { day: 0, clock: state.clock, told: null, rung: -1, storm: false, flew: -1, piles: null });
  const S2 = createCozySound(d.sound), allowed = Object.fromEntries(KINDS.map(k => [k, true])), up = {}, height = (x, z) => world.height(x, z), day = () => S.day;
  const glow = { value: new THREE.Color(1, 1, 1) }, steam = M.puffs(90, glow), lanterns = M.skyLanterns(), leaves = M.burst(d.light); scene.add(steam.mesh, lanterns.mesh, leaves.mesh); [steam, leaves].forEach(q => q.mesh.layers.enable(0));
  const eye = () => camera.position, you = () => d.activities.walker()?.position ?? bike, far = P => Math.hypot(P.x - eye().x, P.z - eye().z), near = (P, r, q = you()) => Math.hypot(P.x - q.x, P.z - q.z) < r;
  const FIRE = new THREE.Color(0.95, 0.72, 0.5);           // what lights the steam indoors
  let rising = false, shine = 0, warmth = 0, r = null, t = 0, look = { yaw: 0, pitch: 0.15, idle: 0 }, fires = [], lit = false;
  shownBody(() => r?.me);

  // ---- the words along the bottom, the heat at the edges, the black between two places ----
  const el = css => { const e = document.createElement('div'); e.style.cssText = css; document.body.appendChild(e); return e; };
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '.cozy #minimap, .cozy #mini, .cozy #goal, .cozy #info, .cozy #trailsign, .cozy #hud { visibility: hidden !important }' }));       // nothing on the screen but the place
  const veil = el('position:fixed;inset:0;pointer-events:none;opacity:0;z-index:3;background:radial-gradient(ellipse at center,transparent 45%,#e8752a55 80%,#c2491499 100%)'), black = el('position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;background:#07070a');
  const cue = el('position:fixed;left:50%;bottom:max(26px,env(safe-area-inset-bottom));transform:translateX(-50%);color:#fff;font:600 14px system-ui;text-shadow:0 1px 3px #000;width:max-content;max-width:94vw;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5'), rack = el('position:fixed;left:50%;bottom:84px;transform:translateX(-50%);display:none;gap:12px;pointer-events:none;z-index:5');
  cue.className = 'lowcue';
  const keys = () => d.pad() ? { x: '✕', a: '△', o: '◯', v: 'R3', lr: 'Left stick', look: 'Right stick' } : d.touch() ? { x: 'Hurry', a: 'Act', o: 'Be there', v: 'View', lr: 'Stick', look: 'Drag' } : { x: 'Space', a: 'Enter', o: 'Q', v: 'C', lr: 'A D', look: 'J L I K' };
  const tell = words => { if (cue.textContent !== words) cue.textContent = words; cue.style.display = words ? 'block' : 'none'; };

  // ---- What stands where ----
  const put = (g, P, y = P.y) => { g.position.set(P.x, y, P.z); g.rotation.y = P.a ?? 0; scene.add(g); g.updateMatrixWorld(true); return g; }, ground = (P, y = P.y) => (u, v) => { const [x, z] = at(P, u, v); return height(x, z) - y; };
  const drop = g => { g.removeFromParent(); g.traverse(o => { if (o.isMesh || o.isLine) o.geometry.dispose(); }); };
  const MAKE = {
    sauna: () => put(M.saunaMesh((u, v) => height(...at(SAUNA, u, v))), SAUNA),
    bar: () => put(M.barMesh(), BAR), phone: () => put(M.phoneMesh(ground(PHONE)), PHONE),
    market: () => { const g = put(M.marketMesh(), MARKET); g.folk = marketFolk(); g.folk.air = d.air; g.folk.all.forEach(p => { p.castShadow = false; scene.add(p); }); MARKET.stand(true); return g; },
    balloon: () => { const g = put(M.balloonMesh(), BALLOON); g.man = pilot(); scene.add(g.man); return g; },
    leaves: () => { const g = new THREE.Group(); g.piles = M.pilesMesh(COZY.piles, height); g.add(...g.piles); scene.add(g); g.updateMatrixWorld(true); return g; },
  };
  const LEAVE = { market: g => { g.folk.all.forEach(p => { p.removeFromParent(); p.geometry.dispose(); }); MARKET.stand(false); }, balloon: g => { g.man.removeFromParent(); g.man.geometry.dispose(); } };
  // One made at a time, well before it can be seen properly, and let go again further off.
  let built = 0;
  function have(kind, want, P, reach = 230) {
    const f = far(P), g = up[kind];
    if (!g && want && f < reach && built !== t) { built = t; return up[kind] = MAKE[kind](); }
    if (g && (!want || f > reach + 60) && r?.kind !== kind) { LEAVE[kind]?.(g); drop(g); up[kind] = null; }
    return up[kind];
  }
  MARKET.stand(false);

  // ---- The hour, the year, the days going by, and what the weather has been ----
  const yearT = () => ((state.year ?? 7) % 12 + 12) % 12, dn = () => !!state.settings.daynight, sunset = () => sunTimes(state.year).set, sunrise = () => sunTimes(state.year).rise;
  function days(dt) {
    if (state.clock < S.clock - 12) S.day++;
    S.clock = state.clock; const w = state.weather;
    if (isStorm(w) && !d.snowing()) S.wasStorm = true; else if (!w.raining && S.wasStorm) { S.wasStorm = false; S.storm = S.day; S.calm = 0; }   // a proper rain is over: the next still morning is the balloon's
    if (!w.raining) S.calm = (S.calm ?? 0) + dt;
  }
  // The balloon's morning: hours from sunrise, or null. With day and night off the sun never rises, so there it goes up five minutes after the rain, for ten.
  function morning() {
    if (force.balloon != null) return force.balloon;
    if (S.storm === false || S.storm == null || S.flew === S.day || state.weather.raining || d.snowing()) return null;
    if (!dn()) return S.calm > 900 ? null : S.calm > 120 ? Math.min(1.2, -1.1 + (S.calm - 120) / 90) + Math.max(0, S.calm - 780) / 60 : null;
    const h = state.clock - sunrise(); if (S.day > S.storm + 1 || (S.day === S.storm && S.stormAt == null && h > 1)) { if (S.day > S.storm + 1) S.storm = false; }
    return S.storm === false ? null : h;
  }
  // It goes up into a clear morning: the last of the cloud is sent off as the balloon is laid out, once.
  function clearUp(h) { if (h == null || h < -1.7 || S.cleared === S.day || d.storm() || state.weather.raining) return; S.cleared = S.day; const w = state.weather; w.sky = 'fair'; w.see = Math.max(w.see ?? 0.5, 0.9); w.next = Math.max(w.next ?? 0, 420); }
  const force = {};
  const marketUp = () => force.market ?? (dn() && !d.storm() && marketOn(yearT(), state.clock, sunset(), state.weather.raining));
  const barUp = () => allowed.bar && (force.bar ?? (state.weather.raining && !d.snowing()));

  // ---- The phone's word is kept ----
  // Tomorrow's spells by the clock, from the plan as it stands: worked out once a day, when it is asked, and then that is what comes.
  function forecast() {
    const w = state.weather, out = [], H = 0.5, stops = []; let secs = 0, first = null;                                       // how many seconds till each half hour from now to the end of tomorrow
    for (let h = state.clock; h < 48; h += H) { stops.push([h, secs]); secs += minutesTo(h % 24, (h + H) % 24, yearT(), state.settings) * 60; }
    const hourAt = s => { let i = stops.findIndex(q => q[1] > s); if (i < 0) return 48; if (!i) return state.clock; const a = stops[i - 1], b = stops[i]; return a[0] + (s - a[1]) / (b[1] - a[1]) * H; };
    for (const s of ahead(w, secs, { brisk: d.showers(), when: when(state) })) { const from = hourAt(s.in) - 24, to = hourAt(s.in + s.len) - 24; if (to > 0 && from < 24) out.push({ from: Math.max(0, from), to: Math.min(24, to), rain: s.rain, kind: s.kind ?? null, sky: s.sky, len: s.len }); }
    return out;
  }
  // The night slept through takes the weather on by itself (activities.js wake): whatever did that, what the voice said is put back.
  function keepWord() {
    const T = S.told; if (!T || d.storm()) return;
    if (S.day > T.day) { S.told = null; return; } if (S.day !== T.day || !dn()) return;
    const s = T.spells.find(q => state.clock >= q.from && state.clock < q.to), w = state.weather; if (!s || !!w.raining === !!s.rain) return;
    const left = Math.max(5, minutesTo(state.clock, s.to % 24, yearT(), state.settings) * 60) * (s.rain ? 1 : d.showers()), i = T.spells.indexOf(s);
    if (left < 8) return;                               // on the edge of a change: let it come by itself
    w.next = 0; w.plan = [{ rain: s.rain, kind: s.kind, len: left }, ...T.spells.slice(i + 1).map(q => ({ rain: q.rain, kind: q.kind, len: q.len }))];
  }

  // ---- Every frame, near them or not ----
  let ringAt = 0, ringing = false, tries = 0, hinted = false, wild = null, letGo = 6;
  const pileList = () => { if (S.piles?.day !== S.day) S.piles = { day: S.day, done: [] }; return S.piles; };
  let fallen = null;
  function kicks(dt) {                                   // through a pile: on the bike, or on your feet
    const g = up.leaves; if (!g || r) return;
    const P = pileList(); if (fallen !== P) { fallen = P; g.piles.forEach((q, i) => { q.full.visible = !P.done.includes(i); q.strewn.visible = P.done.includes(i); }); }
    const foot = d.activities.walker(), q = foot?.position ?? bike;
    COZY.piles.forEach((p, i) => {
      if (P.done.includes(i) || Math.hypot(q.x - p.x, q.z - p.z) > PILE.r * 0.85 || q.y - height(p.x, p.z) > 0.75) return;
      const v = foot ? [(q.x - (kicks.x ?? q.x)) / Math.max(dt, 0.01), (q.z - (kicks.z ?? q.z)) / Math.max(dt, 0.01)] : [bike.vx, bike.vz], s = Math.hypot(...v); if (s > 30) return; if (s < 0.6 && !(foot || bike).vy) return;
      P.done.push(i); g.piles[i].full.visible = false; g.piles[i].strewn.visible = true; const hard = clamp(0.55 + s / 9 + (foot ? 0 : clamp(-(bike.vy ?? 0) / 6, 0, 0.4)), 0.6, 1.5); leaves.go(p.x, height(p.x, p.z), p.z, v[0], v[1], hard); S2.leaves(Math.min(1, hard)); d.rumble?.(0.35 * hard);
      if (!foot) { bike.vx *= 0.94; bike.vz *= 0.94; }
      if (P.done.length === COZY.piles.length) d.toast('That was all of them. They will be raked up again by morning.', 4); d.save();
    });
    kicks.x = q.x; kicks.z = q.z;
  }
  function warm(list, P, y, k = 1) { for (const [u, h, v, w] of list) { const [x, z] = at(P, u, v); fires.push([x, y + h, z, w * k * 2]); } }
  function lampsOn(dt) {
    const sky = d.day(), night = 1 - sky.day; fires = [];
    const sa = have('sauna', true, SAUNA), ba = have('bar', true, BAR, 160), ph = have('phone', true, PHONE, 200), open = barUp();
    if (sa) { sa.look(night, allowed.sauna ? 0.86 + 0.08 * Math.sin(t * 7) * Math.sin(t * 2.3) : 0, +allowed.sauna); sa.snow(d.snowLies()); if (allowed.sauna && far(SAUNA) < 60) warm(M.WARM.sauna, SAUNA, SAUNA.y, clamp(night * 1.2)); if (allowed.sauna && Math.random() < dt * 2.2 && far(SAUNA) < 150) { const [x, z] = at(SAUNA, SAUNA.pipe[0], SAUNA.pipe[2]); const b = bike.wind ?? [0, 0]; steam.add(x, SAUNA.y + SAUNA.pipe[1], z, b[0] * 0.3, 0.7, b[1] * 0.3, { r0: 0.1, r1: 0.9, len: 4, a: 0.2 }); } S2.fire(r?.kind === 'sauna' && r.phase === 'in' ? 1 : 0); }
    if (ba) { ba.look(open ? 1 : 0); ba.snow?.(d.snowLies()); if (open && far(BAR) < 45) warm(M.WARM.bar, BAR, BAR.y, 0.4 + 0.6 * night); }
    if (ph) { ph.look(night); ph.userData.snow(d.snowLies()); if (night > 0.2 && far(PHONE) < 45) warm(M.WARM.phone, PHONE, PHONE.y, night); }
    return { night, open };
  }
  function market(dt, night) {
    const on = allowed.market && marketUp(), g = have('market', on, MARKET, 210); S2.crowd(g && !r?.under ? clamp(1 - far(MARKET) / 45) : 0); if (!g) return;
    g.look(night); warm(M.WARM.market, MARKET, MARKET.y, clamp(0.35 + night)); const f = far(MARKET);
    if (f < 90) g.folk.frame(dt, height, (r?.kind === 'eat' || r?.kind === 'lantern') ? r.at : [you().x, you().y + 1.6, you().z]);
    if (f < 60 && Math.random() < dt * 9) { const [x, z] = at(MARKET, Math.random() < 0.5 ? -0.9 : 0.35, -7.15); steam.add(x + rnd(-0.1, 0.1), MARKET.y + 1.3, z, rnd(-0.1, 0.1), 0.75, 0.1, { r0: 0.12, r1: 0.7, len: 2.3, a: 0.2 }); }
    if (night > 0.6 && (letGo -= dt) < 0) { letGo = rnd(18, 40); const [x, z] = at(MARKET, -7.6 + rnd(-1, 1), 3.4 + rnd(-1, 1)); lanterns.add(x, MARKET.y + 1.7, z); }        // now and then somebody lets one go
  }
  function balloon(dt) {
    if (r?.kind === 'balloon') { rising = true; return; }
    const h = allowed.balloon ? morning() : null; clearUp(h); rising = h != null || r?.kind === 'balloon' || !!wild; const b = h == null ? null : balloonAt(h);
    if (wild) {                                          // you have jumped, or it left without you: up and away by itself
      wild.t += dt; stepBalloon(wild.b, wild.b.y < height(wild.b.x, wild.b.z) + 170 && Math.sin(wild.t * 0.9) > -0.1 ? 1 : 0, dt, height(wild.b.x, wild.b.z) + 12, d.windFrom()); pose(up.balloon, wild.b, wild.t % 5 < 1.6 ? 1 : 0, null, dt); up.balloon.man.visible = far(wild.b) < 160;
      if (wild.t > 240 || far(wild.b) > 900) { wild = null; S.flew = S.day; up.balloon.visible = up.balloon.man.visible = false; LEAVE.balloon(up.balloon); drop(up.balloon); up.balloon = null; } return;
    }
    if (b && b.up > 0) { const g = up.balloon ?? (far(BALLOON) < 700 ? (up.balloon = MAKE.balloon()) : null); S.flew = S.day; if (g) wild = { t: 0, b: { x: BALLOON.x, y: BALLOON.y, z: BALLOON.z, vx: 0, vy: 0, vz: 0, heat: 0.5 } }; return; }
    const g = have('balloon', !!b, BALLOON, 520); if (!g) return;
    const gas = b.fill < 1 ? (Math.sin(t * 0.8) > 0.1 ? 1 : 0) : Math.sin(t * 0.45) > 0.86 ? 1 : 0; g.position.set(BALLOON.x, BALLOON.y, BALLOON.z); g.rotation.y = BALLOON.a; g.set(b.fill, gas, t); if (gas) fires.unshift([BALLOON.x, BALLOON.y + 3, BALLOON.z, 1.4]); S2.burner(gas * clamp(1 - far(BALLOON) / 90));
    const [x, z] = at(BALLOON, 1.9, 0.6); live(g.man, dt, { x, y: height(x, z), z, face: near(BALLOON, 14) ? Math.atan2(you().x - x, you().z - z) : BALLOON.a - 1.2, look: near(BALLOON, 14) ? [you().x, you().y + 1.5, you().z] : [BALLOON.x, BALLOON.y + 9, BALLOON.z] });
    if (!hinted && b.fill > 0.3 && far(BALLOON) < 900) { hinted = true; d.toast('Something big and striped is standing up in the field by the lake.', 5); }
    if (near(BALLOON, 9) && !g.met) { g.met = true; act(g.man, 'wave'); }
  }
  function phone(dt) {
    const g = up.phone; if (!g || r?.kind === 'phone') return;
    const wrongDay = !!window.day?.forecast, due = allowed.phone && S.rung !== S.day && (force.phone ?? (wrongDay || rings(S.day))), f = near(PHONE, 60) ? Math.hypot(PHONE.x - you().x, PHONE.z - you().z) : 99;
    // Eight tries, six seconds apart, and it gives up till you have been away and come back (Finn, 2026-12-25: "all the phone booths ring too much").
    if (f > 58) tries = 0; if (!ringing && due && f < 38 && !tries) { ringing = true; ringAt = 0; } if (ringing && (!due || f > 58)) ringing = false;
    if (ringing && (ringAt -= dt) < 0) { if (++tries > 8) { ringing = false; return g.hook(); } ringAt = 6; S2.ring(clamp(1.15 - f / 48) ** 1.6); g.shook = 1.2; }
    g.shook = Math.max(0, (g.shook ?? 0) - dt); g.hook(g.shook ? Math.sin(t * 90) * Math.min(1, g.shook) : 0);
  }

  // ---- In one of them: you, drawn by peopleMesh.js; the bike where you left it ----
  function begin(kind, phase, more = {}, wear = {}, park = null) {
    const foot = d.activities.onFoot(), from = park && Math.hypot(bike.x - park[0], bike.z - park[1]) < 6 ? { x: park[0], z: park[1], heading: park[2] } : { x: bike.x, z: bike.z, heading: bike.heading }, stood = d.activities.standing(); if (foot && !d.activities.bring()) return false;
    Object.assign(bike, from, { y: height(from.x, from.z), vx: 0, vz: 0, vy: 0, lean: 0, pitch: 0, wheelie: 0, steer: 0, onStand: true, walking: false }); d.setRider(false); d.poseBike(d.bikeMesh(), bike);
    const me = person({ kit: { ...state.kit, ...wear }, look: state.look }); scene.add(me); r = { kind, phase, t: 0, all: 0, foot, from, stood, me, at: [bike.x, bike.y + 1.6, bike.z], cam: null, ...more }; look = { yaw: 0, pitch: 0.12, idle: 9 }; ringing = false; document.body.classList.add('cozy'); return true;
  }
  function end({ quiet = false, flew = false, bikeAt = null, stand = null } = {}) {
    if (!r) return; const q = r; r = null; document.body.classList.remove('cozy'); q.me.removeFromParent(); q.me.geometry.dispose(); tell(''); rack.style.display = 'none'; veil.style.opacity = black.style.opacity = 0; if (up.sauna) up.sauna.back.visible = true; if (up.sauna) up.sauna.door.userData.swing(0); q.off?.(); S2.quiet(); camera.layers.set(0);
    if (flew) return;
    if (bikeAt) Object.assign(bike, bikeAt); bike.y = height(bike.x, bike.z); bike.onStand = false; Object.assign(bike, { vx: 0, vz: 0, vy: 0, grounded: true }); d.setRider(true); d.done();
    if (!quiet && (stand || q.foot)) d.activities.standSoon(stand ?? [q.stood.x, q.stood.z, q.stood.yaw]); d.save();
  }
  // You, moved by peopleMesh.js, with whatever you have going (Finn, 2026-12-24: "you should definitely be able to smoke and drink"): it is in the right hand, up to the lips on
  // a drag or a sip (activities.js rideSmoke has the buttons), unless that hand has something else to do: busy. what the right hand would have done, it leaves.
  function move(me, dt, want, busy = false) {
    const h = r.hand; if (h && !busy) { want.sesh = { hold: h.what, id: h.id, left: h.left }; want.lift = h.lift; want.hands = [null, want.hands?.[1] ?? null]; }
    live(me, dt, want); me.updateMatrixWorld(true);
  }
  // First person: out of your own eyes, your head left out of the picture (its bone made nothing, after live() has laid it).
  function pov(dt, face, yaw, pitch, down = 0) {
    const me = r.me, S = me.userData.life, B = me.skeleton.boneMatrices; A.copy(S.mouthAt).setY(S.mouthAt.y + 0.1); me.localToWorld(A); const f = face + yaw, C = Math.cos(pitch), e = [A.x - Math.sin(f) * 0.07, A.y, A.z - Math.cos(f) * 0.07]; for (let n = 32; n < 48; n++) B[n] = n === 47 ? 1 : n > 43 ? B[n] : 0; me.skeleton.boneTexture.needsUpdate = true;
    shoot(e, [e[0] + Math.sin(f) * 5 * C, e[1] + down + 5 * Math.sin(pitch), e[2] + Math.cos(f) * 5 * C], dt, { fov: 70, rate: 16 });
  }
  const go = phase => { r.phase = phase; r.t = 0; };
  // The camera eased to where it is wanted: p where from, l what at, both [x, y, z].
  const A = new THREE.Vector3(), B = new THREE.Vector3();
  function shoot(p, l, dt, { fov = 60, rate = 4, cut = false } = {}) {
    const c = (r.cam ??= { p: new THREE.Vector3(...p), l: new THREE.Vector3(...l), f: fov, new: true }), e = cut || c.new ? 1 : 1 - Math.exp(-dt * rate); c.new = false; c.p.lerp(A.set(...p), e); c.l.lerp(B.set(...l), e); c.f += (fov - c.f) * e; camera.position.copy(c.p); camera.lookAt(c.l); if (Math.abs(camera.fov - c.f) > 0.05) { camera.fov = c.f; camera.updateProjectionMatrix(); }
  }
  function turn(i, dt, y0, y1, p0, p1) { const m = Math.abs(i.look[0]) + Math.abs(i.look[1]); look.idle = m ? 0 : look.idle + dt; look.yaw = clamp(look.yaw - i.look[0] * dt * 1.9, y0, y1); look.pitch = clamp(look.pitch - i.look[1] * dt * 1.5, p0, p1); }

  // ---- The sauna ----
  const sy = v => { const T = SAUNA.steps, K = SAUNA.dock; return v < T.from ? SAUNA.y : v < T.to ? mix(SAUNA.y, SAUNA.dockY, clamp((v - T.from) / (T.to - T.from))) : SAUNA.dockY; }, SP = (u, v, h = 0) => { const [x, z] = at(SAUNA, u, v); return [x, sy(v) + h, z]; };
  const WAY = [[0.25, -0.35], [1.2, 0.2], [2.7, 0.35], [2.6, 2.3], [0.2, 3.5], [0, 12.6], [0, 25.2]], LEN = WAY.slice(1).map((p, i) => Math.hypot(p[0] - WAY[i][0], p[1] - WAY[i][1])), ALL = LEN.reduce((a, b) => a + b);
  const along = s => { let i = 0; while (i < LEN.length - 1 && s > LEN[i]) s -= LEN[i++]; const k = clamp(s / LEN[i]); return [mix(WAY[i][0], WAY[i + 1][0], k), mix(WAY[i][1], WAY[i + 1][1], k), i]; };
  const iced = () => world.surfaceAt(...at(SAUNA, 0, 34)) === 'ice', cold = () => { const T = yearT(); return T >= 6 || T < 1.6; };
  const RUN = {
    sauna(dt, i, K) {
      const g = up.sauna, S0 = SAUNA, me = r.me, face = S0.a; if (r.phase === 'in') { const [a, b] = at(S0, 0.7, -1.7); fires.unshift([a, S0.y + 1.9, b, 0.5]); } r.heat ??= 0.12; r.chill ??= 0; g.back.visible = r.phase !== 'in';
      veil.style.opacity = r.phase === 'in' ? r.heat * 0.95 : 0; veil.style.background = 'radial-gradient(ellipse at center,transparent 45%,#e8752a55 80%,#c2491499 100%)'; g.pane.material.opacity = 0.06 + 0.2 * clamp(r.heat - 0.3);
      if (r.phase === 'in') {
        r.heat = clamp(r.heat + dt * 0.011); r.ladle = Math.max(0, (r.ladle ?? 0) - dt); turn(i, dt, -0.75, 0.75, -0.25, 0.35);
        if (i.press && r.ladle <= 0 && !(r.hand?.lift > 0.1)) { r.ladle = 1.7; r.poured = false; }
        const k = r.ladle > 0 ? 1.7 - r.ladle : 0, dip = soft(k / 0.45) * (1 - soft((k - 0.45) / 0.3)), out = soft((k - 0.5) / 0.35) * (1 - soft((k - 1.2) / 0.45)), rest = [-0.2, 0.92, 0.32], hand = rest.map((q, n) => q + ([-0.52, 0.72, 0.52][n] - q) * dip + ([-0.62, 1.18, 0.66][n] - q) * out);
        if (k > 0.95 && !r.poured) { r.poured = true; S2.steam(0.8 + 0.4 * r.heat); r.heat = clamp(r.heat + 0.15); const [x, z] = at(S0, S0.stove.u, S0.stove.v); for (let n = 0; n < 22; n++) steam.add(x + rnd(-0.25, 0.25), S0.y + 1.1, z + rnd(-0.25, 0.25), rnd(-0.5, 0.5), rnd(0.5, 1.5), rnd(-0.5, 0.5), { r0: 0.16, r1: rnd(0.7, 1.4), len: rnd(2.4, 5), a: 0.24 }); d.rumble?.(0.15); }
        const [x, y, z] = SP(S0.bench.u, S0.bench.v); move(me, dt, { x, y, z, face, look: SP(-1.4 * (r.ladle > 0) + 0.6 * look.yaw, 6, 1.3), sit: 1, seat: S0.bench.y, feet: [0.43, 0.42], hands: r.ladle > 0 ? [hand, null] : null }, r.ladle > 0); ladle(g, me, r.ladle > 0, out);
        if (r.heat > 0.7 && (r.beat = (r.beat ?? 0) - dt) < 0) { r.beat = 1.15 - 0.4 * r.heat; S2.heart(); }
        const c = Math.cos(look.yaw * 0.6), q = Math.sin(look.yaw * 0.6), v = -1.45; if (r.fp) pov(dt, face, look.yaw * 1.6, look.pitch - 0.1); else shoot(SP(0.95 - q * 1.6, S0.hut.back - 1.55 * c, 1.9 + look.pitch * 1.2), SP(-0.2 + q * 2.6, 2.6, 0.95 - look.pitch), dt, { fov: 62 });
        const ready = r.heat > 0.5; tell(`${r.heat < 0.3 ? 'Warm.' : r.heat < 0.5 ? 'Hot.' : r.heat < 0.8 ? 'Properly hot.' : 'Too hot. Go.'}\n${K.x}: water on the stones · ${K.a}: ${ready ? 'run for the lake' : 'the lake'} · ${K.o}: enough`);
        if (r.act) go('run'); else if (i.leave) end({ stand: standAt(2.9, 1.4) });
      } else if (r.phase === 'run') {
        const s = Math.max(0, r.t - 0.35) * 3 + Math.max(0, r.t - 1.7) * 2.4, [u, v, n] = along(s); r.s = s; const nx = along(Math.min(ALL, s + 0.4)), [x, y, z] = SP(u, v), fw = Math.atan2(at(S0, nx[0], nx[1])[0] - x, at(S0, nx[0], nx[1])[1] - z); ladle(g, me, false);
        g.door.userData.swing(1.9 * soft((s - 0.3) / 0.8) * (1 - 0.8 * soft((r.t - 3.2) / 1.2))); move(me, dt, { x, y, z, face: s < ALL - 0.5 ? fw : face, look: SP(0, 40, 1) }); if ((r.foot2 = (r.foot2 ?? 0) + dt * (s > 3 ? 5.2 : 3)) > 1) { r.foot2 = 0; S2.step(0.8); } sweat(dt, x, y, z, 14);
        const lead = clamp(s / ALL); if (v < 3 || n < 4) shoot(SP(5.6, 6.5, 2.2), [x, y + 1.1, z], dt, { fov: 58, cut: r.t < 0.05 }); else shoot(SP(3.4 - lead, v - 4.6, 1.9), SP(0, v + 5, 0.9), dt, { fov: 64, rate: 3 }); tell('');
        if (s >= ALL) { go('jump'); r.b = { v: 25.2, y: S0.dockY, vy: 3.3, vv: 4.1 }; act(me, 'cheer', null, 1.3); d.sound.whoosh?.(); }
      } else if (r.phase === 'jump') {
        const b = r.b; b.vy -= 9.81 * dt; b.v += b.vv * dt; b.y += b.vy * dt; const [x, , z] = SP(0, b.v), ice = iced(); move(me, dt, { x, y: b.y, z, face, look: SP(0, 60, 2), squat: 0.7 }); sweat(dt, x, b.y, z, 20); shoot(SP(3.2, 24, 0.75), [x, b.y + 0.9, z], dt, { fov: 60, rate: 7 });
        if (b.y < S0.water - 0.9) { d.water.splash(x, S0.water, z, 1.5); d.sound.splash?.(); r.sx = b.v; go('swim'); r.heat = 0.55; r.chill = 1; d.rumble?.(0.8); for (let n = 0; n < 18; n++) steam.add(x + rnd(-0.6, 0.6), S0.water + 0.1, z + rnd(-0.6, 0.6), rnd(-0.3, 0.3), rnd(0.4, 1), rnd(-0.3, 0.3), { r0: 0.2, r1: 1.1, len: 3.4, a: 0.22 }); }
      } else if (r.phase === 'swim') {
        r.chill = Math.max(0, r.chill - dt * 0.35); r.heat = Math.max(0.1, r.heat - dt * 0.02); turn(i, dt, -2.6, 2.6, -0.3, 0.8); const under = 1 - soft(r.t / 0.75), v = r.sx, bob = 0.025 * Math.sin(t * 1.7), [x, , z] = SP(0, v), y = S0.water - 1.36 + bob - 0.75 * under, a = t * 1.5; veil.style.background = 'radial-gradient(ellipse at center,transparent 30%,#9fd8ff66 100%)'; veil.style.opacity = r.chill;
        move(me, dt, { x, y, z, face: face + Math.PI + look.yaw * 0.3, look: SP(0, 0, 2), hands: [[-0.42 + 0.1 * Math.sin(a), 1.3, 0.3 + 0.12 * Math.cos(a)], [0.42 - 0.1 * Math.sin(a), 1.3, 0.3 + 0.12 * Math.cos(a)]] }); if (Math.random() < dt * 1.1) d.water.ripple(x, S0.water, z, 0.9); sweat(dt, x, S0.water - 1.0, z, 7);
        const f = face + Math.PI + look.yaw, D = 3.1; shoot([x - Math.sin(f) * D, S0.water + 0.55 + Math.max(0, look.pitch), z - Math.cos(f) * D], [x + Math.sin(f) * 6, S0.water + 1.5 + look.pitch * 7, z + Math.cos(f) * 6], dt, { fov: 66, rate: 3 });
        tell(r.t < 1.6 ? '' : `${r.t < 5 ? 'Oh, that is cold.' : ''}\n${K.x}: lie on the dock · ${K.a}: back to the heat · ${K.o}: get dressed`); if (r.t > 1.4) { if (i.press) climb('lie'); else if (r.act) climb('in'); else if (i.leave) climb('off'); }
      } else if (r.phase === 'climb') {                 // up the ladder
        const k = soft(r.t / 1.7), l = SP(-1.5, SAUNA.dock.to + 0.3), a0 = SP(0, r.sx), e = soft((k - 0.45) / 0.55), x = mix(a0[0], l[0], soft(k / 0.45)), z = mix(a0[2], l[2], soft(k / 0.45)), dir = Math.atan2(at(S0, 0, -1)[0] - S0.x, at(S0, 0, -1)[1] - S0.z), fwd = 0.7 * soft((k - 0.75) / 0.25);
        move(me, dt, { x: x + Math.sin(dir) * fwd, y: mix(S0.water - 1.36, S0.dockY, e), z: z + Math.cos(dir) * fwd, face: dir, look: SP(-1.5, 15, 1.4), hands: k > 0.4 && k < 0.92 ? [[-0.24, 1.25 - 0.4 * e + 0.12 * Math.sin(r.t * 9), 0.3], [0.24, 1.25 - 0.4 * e - 0.12 * Math.sin(r.t * 9), 0.3]] : null }); sweat(dt, x, S0.dockY - 0.6, z, 12); shoot(SP(1.8, 22.6, 1.1), [x, S0.dockY + 0.7, z], dt, { fov: 58 }); tell('');
        if (r.t > 1.75) { if (r.then === 'off') return end({ stand: standAt(-1.4, 23.6) }); if (r.then === 'in') { black.style.opacity = clamp((r.t - 1.75) * 3); if (r.t > 2.2) { black.style.opacity = 0; r.heat = 0.3; r.cam = null; g.door.userData.swing(0); go('in'); } } else go('lie'); }
      } else if (r.phase === 'lie') {                   // on your back, and the whole sky
        r.heat = Math.max(0, r.heat - dt * 0.006); turn(i, dt, -1.5, 1.5, -0.55, 0.6); const L = S0.lie, k = soft(r.t / 1.8), [x, , z] = SP(L.u, L.v), clear = !state.weather.raining && !['grey', 'fog'].includes(state.weather.sky);
        if (!r.wondered && k > 0.5) { r.wondered = true; r.lights = clear && dn() && cold(); if (r.lights) d.sky.wonder('aurora'); if (clear && Math.random() < 0.5) r.star = 9; } if (r.star && (r.star -= dt) < 0) { r.star = 0; d.sky.wonder('meteor'); }
        move(me, dt, { x, y: S0.dockY, z, face: S0.a + Math.PI, look: SP(L.u, L.v, 9), rest: 0, hands: k > 0.6 ? [[-0.14, 1.06, 0.16], [0.14, 1.03, 0.17]] : null }); lay(me, k, x, S0.dockY, z, S0.a); sweat(dt, x, S0.dockY - 0.75, z, 3.4 * r.heat);
        const f = S0.a + look.yaw, e = 0.5 + look.pitch, h = S0.dockY + 0.52, from = SP(L.u - 0.55, L.v - 2.5, 0.62); shoot(k < 0.55 ? SP(-2.2, 21, 1.5) : from, k < 0.55 ? [x, S0.dockY + 0.4, z] : [from[0] + Math.sin(f) * 8 * Math.cos(e), h + 8 * Math.sin(e), from[2] + Math.cos(f) * 8 * Math.cos(e)], dt, { fov: k < 0.55 ? 58 : 74, rate: 1.7 });
        tell(r.t < 3 ? '' : `${K.look}: look about · ${K.a}: back to the heat · ${K.o}: get dressed`); if (r.t > 2) { if (r.act || i.press) { r.then = 'in'; go('climb'); r.t = 1.75; } else if (i.leave) end({ stand: standAt(-0.4, 22.6) }); }
      }
    },
    // ---- The balloon ----
    balloon(dt, i, K) {
      const b = r.b, g = up.balloon, me = r.me, P = BALLOON.basket; r.gas += ((r.phase === 'fly' && i.hold ? 1 : 0) - r.gas) * Math.min(1, dt * 14); turn(i, dt, -9, 9, -0.9, 1.1);
      const land = height(b.x, b.z), wet = world.waterAt(b.x, b.z) >= 0 || world.surfaceAt(b.x, b.z) === 'water', low = b.y - land < 40, bad = low && (wet || rough(b.x, b.z)), floor = bad ? land + (wet ? 4 : 13) : land, gas = bad && b.y - floor < 6 && b.vy < 0.4 ? Math.max(r.gas, 0.9) : r.gas;       // the pilot takes the burner back over water and trees
      if (r.phase === 'fly') { stepBalloon(b, gas > 0.4 ? gas : 0, dt, floor, d.windFrom()); if (b.thud) { if (b.thud > 0.4) { S2.step(1.6); d.rumble?.(clamp(b.thud / 3)); } b.thud = 0; } } pose(g, b, gas, me, dt); r.at = [b.x, b.y + 1.6, b.z];
      const above = b.y - land, down = above < 0.1 && b.y - BALLOON.y !== 0 && r.flown, C = Math.cos(look.pitch), D = r.inside ? 0 : 9 + 5 * clamp(above / 60); r.flown ||= above > 6;
      if (r.inside) { const e = [b.x + Math.sin(g.rotation.y + 0.5) * 0.25, b.y + 1.72, b.z + Math.cos(g.rotation.y + 0.5) * 0.25], f = look.yaw + BALLOON.a; me.visible = false; shoot(e, [e[0] + Math.sin(f) * 9 * C, e[1] - 9 * Math.sin(look.pitch), e[2] + Math.cos(f) * 9 * C], dt, { fov: 72, rate: 20 }); } else { me.visible = true; const f = look.yaw + BALLOON.a + 0.6, y = b.y + 3.2 + D * Math.sin(look.pitch); shoot([b.x - Math.sin(f) * D * C, Math.max(y, over(b.x - Math.sin(f) * D * C, b.z - Math.cos(f) * D * C, dt)), b.z - Math.cos(f) * D * C], [b.x, b.y + 3.4 + D * 0.12, b.z], dt, { fov: 62, rate: 6 }); }
      Object.assign(bike, { x: b.x, z: b.z }); S2.burner(gas); const feet = Math.round(above * 3.281 / 10) * 10, glide = d.flying()?.jump && above > 14;
      tell(`${above > 3 ? `${feet} ft up${Math.abs(b.vy) > 0.6 ? b.vy > 0 ? ', climbing' : ', coming down' : ''}` : r.flown ? '' : 'The pilot hands you the burner.'}${bad && !r.gas ? ` · ${wet ? 'over water' : 'over the trees'}, not here` : ''}\nHold ${K.x}: the burner · the wind turns as you climb${glide ? ` · ${K.a}: jump, with the glider` : down || !r.flown && above < 0.1 ? ` · ${K.a}: climb out` : ''} · ${K.o}: ${r.inside ? 'from outside' : 'over the side'}`);
      if (i.leave) { r.inside = !r.inside; r.cam = null; }
      if (r.act && glide) {
        const f = g.rotation.y + look.yaw, w = { t: 0, b: { ...b } }; if (d.flying().jump({ x: b.x + Math.sin(f) * 1.1, y: b.y + BALLOON.basket.h + 0.1, z: b.z + Math.cos(f) * 1.1, heading: f, vx: b.vx, vy: b.vy, vz: b.vz, name: 'the balloon' })) { wild = w; end({ flew: true }); }
      } else if (r.act && above < 0.1) { const f = g.rotation.y, spot = (e, n) => [b.x + Math.cos(f) * e + Math.sin(f) * n, b.z - Math.sin(f) * e + Math.cos(f) * n], [x, z] = spot(3, 0); if (r.flown) wild = { t: 0, b: { ...b, heat: 0.3 } }; end({ bikeAt: { x, z, heading: f } }); }
    },
    // ---- Noodles at the counter ----
    eat(dt, i, K) {
      const N = MARKET.stool, u = 0, [x, z] = at(MARKET, u, N.v), y = MARKET.y; { const [a, b] = at(MARKET, 0.1, -5.7); fires.unshift([a, y + 2.05, b, 0.8]); } const face = MARKET.a + Math.PI; r.left ??= 9; r.up = Math.max(0, (r.up ?? 0) - dt / 1.3); turn(i, dt, -2.4, 2.4, -0.4, 0.5);
      if (i.press && r.up <= 0 && r.left > 0 && !(r.hand?.lift > 0.1)) { r.up = 1; r.left--; r.slurped = false; } const e = Math.sin(Math.PI * clamp(1 - r.up)) * (r.up > 0 ? 1 : 0); if (e > 0.8 && !r.slurped) { r.slurped = true; S2.slurp(); }
      move(r.me, dt, { x, y, z, face, look: r.up > 0 ? [x, y + 1.0, z - 0.5] : null, sit: 1, seat: N.y, feet: [0.18, 0.36], hands: [[-0.12, mix(1.04, 1.36, e), mix(0.42, 0.27, e)], [0.16, mix(1.0, 1.12, e), 0.4]] }, r.up > 0); r.at = [x, y + 1.3, z];
      if (!r.bowl) { r.bowl = shown(bowl()); const [bx, bz] = at(MARKET, u, MARKET.stalls[0][2] + 0.42); r.bowl.position.set(bx, y + 0.97, bz); scene.add(r.bowl); r.off = () => { drop(r0.bowl); }; const r0 = r; } r.bowl.soup.position.y = 0.03 + 0.005 * r.left; r.bowl.top.visible = r.left > 3; if (Math.random() < dt * 5 && r.left) steam.add(r.bowl.position.x + rnd(-0.06, 0.06), y + 1.1, r.bowl.position.z, 0, 0.35, 0, { r0: 0.05, r1: 0.26, len: 1.8, a: 0.17 });
      const f = face + 0.75 + look.yaw, D = 2.3; if (r.fp) pov(dt, face, look.yaw, look.pitch - 0.25); else shoot([x - Math.sin(f) * D, y + 1.75 + look.pitch * 2, z - Math.cos(f) * D], [x + Math.sin(f) * 0.9, y + 1.25, z + Math.cos(f) * 0.9], dt, { fov: 60 });
      tell(r.left ? `${K.x}: noodles · ${K.look}: look about · ${K.o}: get up` : `That was a good bowl.\n${K.a}: get up`); if (r.act || i.leave) { if (r.left <= 2) d.fed(); end({ stand: [...at(MARKET, 0.6, -2.9), MARKET.a] }); }
    },
    // ---- A lantern to let go ----
    lantern(dt, i, K) {
      const [x, z] = r.spot, y = height(x, z), h = r.phase === 'hold' ? 1.32 : 1.32 + soft(r.t / 0.6) * 0.45, me = r.me; turn(i, dt, -3, 3, -0.3, 0.9); move(me, dt, { x, y, z, face: r.face, look: r.phase === 'hold' ? [x + Math.sin(r.face), y + 1.4, z + Math.cos(r.face)] : [x, y + 2 + r.t * 2, z], hands: r.t < 1.3 || r.phase === 'hold' ? [[-0.2, h, 0.44], [0.2, h, 0.44]] : null }); r.at = [x, y + 1.5, z];
      const k = me.userData.life.k, lx = x + Math.sin(r.face) * 0.44 * k, lz = z + Math.cos(r.face) * 0.44 * k; if (!r.paper) { const L = M.skyLanterns(1); L.add(0, 0, 0); L.step(0, 0, 0); r.paper = shown(L.mesh); scene.add(L.mesh); const r0 = r; r.off = () => { r0.paper.removeFromParent(); r0.paper.geometry.dispose(); }; } r.paper.position.set(lx, y + h * k - 0.08, lz); fires.unshift([lx, y + h, lz, 0.8]);
      const f = r.face + Math.PI * 0.82 + look.yaw; if (r.phase === 'hold') { shoot([x - Math.sin(f) * 2.4, y + 1.35 + look.pitch, z - Math.cos(f) * 2.4], [x + Math.sin(r.face) * 0.2, y + 1.45, z + Math.cos(r.face) * 0.2], dt, { fov: 52 }); tell(`Warm, and it already wants to go.\n${K.x}: let go · ${K.o}: hand it back`); if (i.press) { go('gone'); r.paper.visible = false; lanterns.add(lx, y + h * k - 0.08, lz); for (let n = 0; n < 5; n++) setTimeout(() => { const [a, b] = at(MARKET, rnd(-8, 8), rnd(-2, 7)); if (up.market) lanterns.add(a, MARKET.y + 1.9, b); }, 900 + n * 1100); } else if (i.leave) end({ stand: [x, z, r.face] }); }
      else { shoot([x - Math.sin(f) * 3.2, y + 1.1, z - Math.cos(f) * 3.2], [x, y + 2.2 + Math.min(16, r.t * r.t * 0.35) + look.pitch * 4, z], dt, { fov: 60, rate: 2 }); tell(r.t < 2 ? '' : `${K.a}: stay down here with the rest of us`); if (r.act || i.leave) end({ stand: [x, z, r.face] }); }
    },
    // ---- The rain bar ----
    bar(dt, i, K) {
      const R = M.ROOM, oy = BAR.y - DOWN, X = BAR.x, Z = BAR.z, dry = !state.weather.raining, near1 = r.phase === 'in';
      if (r.phase === 'steps') {                         // down the steps, and it goes dark for a moment
        const k = soft(r.t / 1.9), v = mix(2.9, -1.2, k), [x, z] = at(BAR, 0, v), y = BAR.y - clamp((2.15 - v) / 3.1) * BAR.pit.deep; move(r.me, dt, { x, y, z, face: BAR.a + Math.PI, look: null }); shoot([...at(BAR, 0.3, 5.6)].toSpliced(1, 0, BAR.y + 1.9), [x, y + 1.0, z], dt, { fov: 56, cut: r.t < 0.05 }); black.style.opacity = clamp((r.t - 1.2) / 0.6); if ((r.foot2 = (r.foot2 ?? 0) + dt * 3.4) > 1) { r.foot2 = 0; S2.step(0.6, false); } S2.frame(soft(r.t / 1.8) * 0.5, 0.8); tell('');
        if (r.t > 1.95) { room(true); go('in'); r.cam = null; look = { yaw: 0, pitch: -0.12, idle: 0 }; if (!S2.playing()) S2.record(RECORDS[S.side ?? 0]); r.pick = S.side ?? 0; r.under = true; r.sips = 0; } return;
      }
      black.style.opacity = r.phase === 'out' ? clamp(r.t / 0.5) : 1 - clamp(r.t / 0.9);
      const m = S2.frame(1, 0), g = r.room, [sx, seat, sz] = R.stool; turn(i, dt, -2.7, 1.75, -0.5, 0.55); r.up = Math.max(0, (r.up ?? 0) - dt / 1.7); const e = Math.sin(Math.PI * clamp(1 - r.up)) * (r.up > 0 ? 1 : 0);
      if (i.press && r.up <= 0) { if (r.sips >= 7) { r.sips = 0; act(r.folk.keeper, 'nod'); S2.clink(); r.pour = 1.4; } else { r.up = 1; r.sips++; } } if (r.up > 0 && r.up - dt / 1.7 <= 0) S2.clink(); r.pour = Math.max(0, (r.pour ?? 0) - dt);
      const eyeAt = [X + sx, oy + 1.52, Z + sz + 0.1]; r.folk.frame(dt, m, Math.abs(look.yaw) < 1 ? eyeAt : null); if (m.on) { g.disc.rotation.y -= dt * 3.49; } g.rainy.wet.value += ((dry ? 0 : 1) - g.rainy.wet.value) * Math.min(1, dt * 0.4); M.windClock(t); S2.rainBy(dry ? 0 : 1);
      const f = Math.PI + look.yaw, C = Math.cos(look.pitch); move(r.me, dt, { x: X + sx, y: oy, z: Z + sz, face: Math.PI, look: r.fp ? null : [X + sx - 5 * Math.sin(look.yaw), oy + 1.4, Z + sz - 5 * Math.cos(look.yaw)], sit: 1, seat, feet: [0.22, 0.34], hands: [null, mixed([0.2, 1.13, 0.46], [0.05, 1.42, 0.24], e)] }); r.at = [X + sx, oy + 1.45, Z + sz];
      A.copy(r.me.userData.life.hands[1]); r.me.localToWorld(A); r.glass.position.set(A.x, A.y - 0.05 + 0.02 * e, A.z - 0.03); r.glass.rotation.x = 0.95 * e; r.glass.fill.scale.y = Math.max(0.03, 1 - (r.sips - e * 0.5) / 7.2); if (r.fp) pov(dt, Math.PI, look.yaw, look.pitch - 0.1); else { const D = 1.75; shoot([X + sx - Math.sin(f + 0.5) * D * C, oy + 1.72 - look.pitch, Z + sz - Math.cos(f + 0.5) * D * C], [X + sx + Math.sin(f) * 1.4, oy + 1.25 + look.pitch, Z + sz + Math.cos(f) * 1.4], dt, { fov: 60, rate: 5 }); }
      if (Math.abs(i.x) > 0.5 && !r.held) { r.pick = (r.pick + Math.sign(i.x) + RECORDS.length) % RECORDS.length; r.held = 0.4; r.shown = 6; } r.held = Math.abs(i.x) > 0.5 ? Math.max(0, (r.held ?? 0) - dt) : 0; r.shown = Math.max(0, (r.shown ?? 5) - dt); sleeves(r.pick, S2.playing(), r.shown > 0 || r.pick !== RECORDS.indexOf(S2.playing()));
      const P = RECORDS[r.pick], on = S2.playing() === P; tell(`${dry ? 'The rain has stopped. Finish your drink.\n' : ''}${P.name}${on ? ', playing' : `: ${P.say}`}\n${K.x}: ${r.sips >= 7 ? 'another' : 'a sip'} · ${K.lr}: the records${on ? '' : ` · ${K.a}: put it on`} · ${K.look}: look round · ${K.o}: back up the steps`);
      if (r.act && !on && r.phase === 'in') { S.side = r.pick; S2.record(P); g.tag.material.color.set(P.colors[0]); r.shown = 3; } if (i.leave && r.phase === 'in') go('out'); if (r.phase === 'out' && r.t > 0.6) end({ stand: [...at(BAR, 0, 3.3), BAR.a] });
    },
    // ---- The phone ----
    phone(dt, i, K) {
      const g = up.phone; if (!g) return end(); const me = r.me, [x, z] = at(PHONE, 0, 0.12), y = PHONE.y + 0.09, face = PHONE.a + Math.PI, k = soft((r.t - 0.25) / 0.6), away = r.phase === 'hang' ? 1 - soft(r.t / 0.5) : k; move(me, dt, { x, y, z, face, look: at(PHONE, 0.3, -6).toSpliced(1, 0, y + 1.5), hands: [mixed([-0.2, 1.0, 0.2], [-0.155, 1.6, 0.05], away), null] }, true); r.at = [x, y + 1.5, z];
      const hd = me.userData.life.hands[0], q = Math.PI, lx = -hd.x, lz = 0.12 - hd.z; if (r.phase === 'talk' && r.t > 0.35 || r.phase === 'hang' && r.t < 0.35) g.hold(lx, 0.09 + hd.y + 0.03, lz, 0.25, 0.12); else g.hook(); const f = PHONE.a + 0.55 + look.yaw; turn(i, dt, -1.3, 1.3, -0.25, 0.5); shoot([x + Math.sin(f) * 3.1, y + 1.55 + look.pitch, z + Math.cos(f) * 3.1], [x, y + 1.4, z], dt, { fov: 50, rate: 3 });
      if (r.phase === 'talk') {
        S2.line(r.t > 0.5); if (!r.lifted && r.t > 0.35) { r.lifted = true; S2.lift(); } r.wait ??= 1.7; if ((r.wait -= dt) < 0) { if (r.n < r.lines.length) { const w = r.lines[r.n++], secs = readFor(w) + 0.5; r.wait = secs + 0.35; d.say(w); S2.voice(Math.min(secs - 0.5, 0.4 + w.length * 0.062)); } else go('hang'); }
        tell(r.t > 1.2 ? `${K.x}: go on · ${K.o}: hang up` : ''); if (i.press && r.t > 1.5) r.wait = Math.min(r.wait, 0); if (i.leave && r.t > 0.6) go('hang');
      } else { S2.line(false); tell(''); if (!r.hung && r.t > 0.35) { r.hung = true; S2.lift(); } if (r.t > 0.9) { d.say(''); end(); } }
    },
  };
  const mixed = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), standAt = (u, v) => [...at(SAUNA, u, v), SAUNA.a + Math.PI], climb = then => { r.then = then; go('climb'); };
  function sweat(dt, x, y, z, rate) { if (Math.random() < dt * rate) steam.add(x + rnd(-0.18, 0.18), y + rnd(0.8, 1.6), z + rnd(-0.18, 0.18), rnd(-0.1, 0.1), rnd(0.25, 0.6), rnd(-0.1, 0.1), { r0: 0.08, r1: 0.45, len: 1.9, a: 0.16 }); }
  // On your back with your head at the pillow: the standing figure tipped over, a little at a time.
  function lay(me, k, x, y, z, a) { const h = 1.72 * me.userData.life.k; me.rotation.set(-Math.PI / 2 * k, a, 0, 'YXZ'); const s = Math.sin(Math.PI / 2 * k); me.position.set(x + Math.sin(a) * (h * 0.5) * s, y + 0.13 * s, z + Math.cos(a) * (h * 0.5) * s); }
  // Where a smoke or a drink can be had: everywhere but in the lake, on the way to it, and on the phone.
  const holds = () => !['run', 'jump', 'swim', 'climb', 'steps', 'talk', 'hang'].includes(r.phase);
  let scoop = null;
  function ladle(g, me, on, tip = 0) { if (!on) { scoop?.removeFromParent(); return; } if (!scoop) { scoop = new THREE.Group(); const wood = new THREE.MeshLambertMaterial({ color: 0xb07b44 }), h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.52, 6).rotateX(Math.PI / 2).translate(0, 0, 0.2), wood), c = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.07, 9).translate(0, -0.01, 0.48), wood); scoop.add(h, c); } if (scoop.parent !== me) me.add(scoop); const p = me.userData.life.hands[0]; scoop.position.copy(p); scoop.rotation.set(0.1, -0.5, -1.4 * tip); }
  function bowl() { const g = new THREE.Group(), q = (geo, c) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, flatShading: true })); g.add(m); return m; }; q(new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.055, 0.02], [0.12, 0.085]].map(p => new THREE.Vector2(...p)), 12), 0xefe6d2); g.soup = q(new THREE.CircleGeometry(0.1, 12).rotateX(-Math.PI / 2), 0xc98a3c); g.top = new THREE.Group(); for (const [x, z, c, w] of [[0.03, 0.02, 0xf4ead0, 0.035], [-0.04, 0.03, 0xb5583a, 0.04], [0, -0.05, 0x4f8a45, 0.03]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 0.014, 8), new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, 0.008, z); g.top.add(m); } g.soup.add(g.top); return g; }
  // Trees, walls and slopes a basket would not come down among.
  // How low the view may come outside the basket: over the crowns where there are trees.
  let overAt = 0, overIn = 0;
  function over(x, z, dt) { if ((overIn -= dt) < 0) { overIn = 0.2; overAt = world.TREES.some(q => Math.abs(q[0] - x) < 6 && Math.abs(q[1] - z) < 6) ? 15 : 1.2; } return height(x, z) + overAt; }
  let roughAt = [1e9, 0, false];
  function rough(x, z) { if (Math.hypot(x - roughAt[0], z - roughAt[1]) < 1.5) return roughAt[2]; const bad = world.TREES.some(q => Math.abs(q[0] - x) < 5 && Math.abs(q[1] - z) < 5) || [0, 1, 2, 3].some(k => { const a = x + Math.cos(k * 1.57) * 3, b = z + Math.sin(k * 1.57) * 3; return world.blocked(a, b) || Math.abs(height(a, b) - height(x, z)) > 1.3; }) || Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 20; roughAt = [x, z, bad]; return bad; }
  // The balloon where b has it, whoever is aboard in it and the bike on its side.
  function pose(g, b, gas, me, dt) {
    if (!g) return; const f = g.rotation.y = BALLOON.a, sway = clamp(Math.hypot(b.vx, b.vz) / 9) * 0.03, P = (u, v) => [b.x + Math.cos(f) * u + Math.sin(f) * v, b.z - Math.sin(f) * u + Math.cos(f) * v]; g.position.set(b.x, b.y, b.z); g.set(1, gas, t, sway * Math.sin(t * 0.4)); fires.unshift([b.x, b.y + 3, b.z, 1.5 * gas]);
    const [px, pz] = P(-0.5, -0.25); live(g.man, dt, { x: px, y: b.y + 0.09, z: pz, face: f + 0.9, look: me ? [b.x, b.y + 1.6, b.z] : null, talk: false, hands: !me && gas ? [[0.1, 1.95, 0.2], null] : null });
    if (!me) return; const [x, z] = P(0.35, 0.22); move(me, dt, { x, y: b.y + 0.09, z, face: f + look.yaw * 0.5, look: null, hands: gas > 0.3 ? r.hand ? [null, [0.1, 1.98, 0.1]] : [[-0.1, 1.98, 0.1], [0.24, 1.2, 0.4]] : [[-0.24, 1.2, 0.4], [0.24, 1.2, 0.4]] });
    const m = d.bikeMesh(), [bx, bz] = P(BALLOON.basket.w / 2 + 0.24, 0); Object.assign(bike, { heading: f, lean: 0, pitch: 0, steer: 0 }); d.poseBike(m, { ...bike, x: bx, z: bz, y: b.y + 0.28 }); m.position.set(bx, b.y + 0.28, bz); m.rotation.set(0, f, 0.1, 'YXZ');
  }
  // The room under the alley, made on the way down and let go on the way out.
  function room(on) {
    const r0 = r, y = BAR.y - DOWN, g = M.roomMesh(); g.position.set(BAR.x, y, BAR.z); scene.add(g); g.updateMatrixWorld(true); const folk = barFolk(BAR.x, y, BAR.z); folk.all.forEach(p => scene.add(p));
    const glass = shown(new THREE.Group()), clear = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.095, 10, 1, true).translate(0, 0.048, 0), new THREE.MeshLambertMaterial({ color: 0xcfe2de, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })), fill = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.03, 0.06, 10).translate(0, 0.032, 0), new THREE.MeshLambertMaterial({ color: 0xc9782a })); glass.add(fill, clear); glass.fill = fill; scene.add(glass);
    folk.air = d.air; Object.assign(r, { room: g, folk, glass, fp: true }); g.tag.material.color.set(RECORDS[S.side ?? 0].colors[0]);
    r.off = () => { drop(g); drop(glass); for (const p of folk.all) { p.removeFromParent(); if (p.isSkinnedMesh) p.geometry.dispose(); } r0.under = false; };
  }
  // The record sleeves, four of them, drawn once.
  let drawn = false;
  function sleeves(pick, playing, show) {
    if (!drawn) { drawn = true; RECORDS.forEach((R, n) => { const c = document.createElement('canvas'); c.width = c.height = 168; c.style.cssText = 'width:84px;height:84px;border-radius:3px;transition:transform .2s,filter .2s;box-shadow:0 4px 14px #0009'; const x = c.getContext('2d'), [a, b] = R.colors; x.fillStyle = a; x.fillRect(0, 0, 168, 168); x.fillStyle = b; x.strokeStyle = b; x.lineWidth = 6;
      if (n === 0) { x.beginPath(); x.ellipse(80, 92, 34, 27, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(108, 84); x.lineTo(134, 66); x.lineTo(116, 104); x.fill(); x.beginPath(); x.arc(80, 70, 25, Math.PI, 0); x.stroke(); }
      if (n === 1) { x.fillRect(30, 60, 108, 52); x.fillStyle = a; for (let k = 0; k < 4; k++) x.fillRect(38 + k * 25, 68, 18, 16); x.beginPath(); x.arc(56, 112, 9, 0, 7); x.arc(114, 112, 9, 0, 7); x.fill(); }
      if (n === 2) for (const [u, v] of [[58, 78], [106, 98]]) { x.beginPath(); x.arc(u, v, 26, Math.PI, 0); x.fill(); x.beginPath(); x.moveTo(u, v); x.lineTo(u, v + 26); x.stroke(); }
      if (n === 3) { for (let k = 0; k < 7; k++) x.fillRect(26 + k * 17, 72, 14, 54); x.fillStyle = a; for (const k of [0, 1, 3, 4, 5]) x.fillRect(36 + k * 17, 72, 9, 30); }
      x.fillStyle = b; x.font = '700 17px system-ui'; x.textAlign = 'center'; x.fillText(R.name.toUpperCase(), 84, 150); x.font = '600 11px system-ui'; x.fillText('HOMESPOKE RECORDS', 84, 24); rack.appendChild(c); }); }
    rack.style.display = show ? 'flex' : 'none'; [...rack.children].forEach((c, n) => { c.style.transform = n === pick ? 'translateY(-10px) scale(1.12)' : ''; c.style.filter = n === pick ? '' : `brightness(${RECORDS[n] === playing ? 0.75 : 0.45})`; });
  }

  // ---- The parts tables: weekend.js's swaps, without its Sunday ----
  const SELL = [['The one in the mill cap', 1], ['The one with the ponytail', 3], ['The empty table', 6]], meetNo = () => 5000 + S.day;
  function table(k) {
    const [name, i] = SELL[k], who = { id: `market${k}`, i, name }, n = meetNo(), shape = c => `${Math.round(c * 100)}%`, says = w => d.toast(`${name}: “${w}”`, 4);
    if (k === 2) { const free = W.meet(state, n).free; return d.activities.menu('An honesty box and nobody there', free ? [{ label: W.named(free), note: `${SLOTS[free.slot]} · ${shape(free.c)} · the card says "take it, somebody gave it to me"`, go() { W.meet(state, n).free = null; d.get(free, 'the honesty box at the night market', 'Free'); } }] : [{ label: 'An empty tray', note: 'and a thank you, in pencil', go() {} }], { back: 'Leave it' }); }
    if (state.free) return d.toast('Free build is on: every part is yours already, so there is nothing to swap.', 4);
    const left = W.stallOf(state, n, who, false), after = W.wants(n, i).map(s => SLOTS[s].toLowerCase()).join(' and '); if (!left.length) return says("That's me cleaned out. Have some noodles.");
    d.activities.menu(`${name} is after ${after}`, left.map(o => ({ label: W.named(o), note: `${SLOTS[o.slot]} · ${shape(o.c)}${o.id in state.owned[o.slot] ? ' · you have one' : ''}`, go() {
      const list = W.deals(state, n, who, o); if (!list.length) { says(`I'd want more than that for it. ${after[0].toUpperCase()}${after.slice(1)} would do nicely.`); return table(k); }
      d.activities.menu(`For the ${W.named(o)}`, list.map(({ give }) => ({ label: `Your ${give.map(W.named).join(' and ')}`, note: give.map(q => `${q.dupe ? 'a duplicate' : 'your only one'}, ${shape(q.c)}`).join(' · '), go() { if (!W.handOver(state, n, who, o, give)) return d.toast('That one has gone.', 3); d.get(o, 'swapped for at the night market', `Swapped for your ${give.map(W.named).join(' and ')}`); if (up.market) act(up.market.folk.spots[k + 1]?.me, 'nod'); } })), { up: () => table(k), back: 'Something else' });
    } })), { back: 'Done' });
  }

  // ---- What there is to do where you are: [{ label (for the bike's button), name, say (on foot), go }] ----
  function here(x, z) {
    const q = { x, z }, out = [], d2 = (P, u, v) => { const [a, b] = at(P, u, v); return Math.hypot(a - x, b - z); }, add = (name, say, go, direct = true) => out.push({ name, say, label: say === 'swaps parts' ? 'look over the parts' : say, go, direct });
    if (r) return out;
    if (allowed.sauna && up.sauna && (d2(SAUNA, 2.9, 0.6) < 2.6 || d2(SAUNA, 0, -4) < 2.6 || d2(SAUNA, 1, 2.6) < 2)) add('The sauna', 'step into the sauna', () => { if (sauna()) r.heat = 0.12; });
    if (allowed.balloon && up.balloon && !wild && near(BALLOON, 5, q)) { const h = morning(), b = h == null ? null : balloonAt(h); if (b?.fill === 1 && !b.up) add('The balloon', 'climb in, bike and all', fly); else if (b) add('The balloon', b.fill > 0.7 ? 'wait for it to stand up' : 'hold the crown line', () => { act(up.balloon.man, 'nod'); d.toast('Nearly. It has to stand up by itself.', 3); }); }
    if (up.market) { const N = MARKET.stalls; if (d2(MARKET, 0, -4) < 1.9) add('The noodle stall', 'sit down to noodles', () => eat()); [1, 2, 3].forEach((s, k) => { const [, u, v, f] = N[s]; if (d2(MARKET, u + Math.sin(f) * 1.4, v + Math.cos(f) * 1.4) < 1.9) add('A table of parts', 'swaps parts', () => table(k)); }); const [, u, v, f] = N[4]; if (d2(MARKET, u + Math.sin(f) * 1.5, v + Math.cos(f) * 1.5) < 1.9) add('The lantern maker', 'let a lantern go', () => { const spot = at(MARKET, u + Math.sin(f) * 3, v + Math.cos(f) * 3); begin('lantern', 'hold', { spot, face: MARKET.a + f }); }); }
    if (up.bar && d2(BAR, 0, 3.2) < 1.9) { if (barUp()) add('The rain bar', 'go down the steps', () => bar()); else if (allowed.bar) add('A door at the bottom of some steps', 'read the sign', () => d.toast(d.snowing() ? 'It says "Open when it rains." Snow does not count.' : 'It says "Open when it rains."', 4)); }
    if (allowed.phone && ringing && d2(PHONE, 0, 0.9) < 3.4) add('The phone', 'answer the phone', answer);
    return out;
  }
  const sauna = () => begin('sauna', 'in', {}, { head: 'none', eyes: 'none', mouth: 'none', hands: 'none', over: 'none', top: 'tank-white', bottoms: /baggies|trunks|shorts/.test(state.kit.bottoms) ? state.kit.bottoms : 'trunks', socks: 'none', shoes: 'arizona', cleats: 'none', carry: 'none' }, [...at(SAUNA, 4.2, -1.4), SAUNA.a + 0.2]);
  const bar = () => begin('bar', 'steps', {}, {}, [...at(BAR, 2.3, 3.9), BAR.a + 1.4]);
  const eat = () => begin('eat', 'sit', {}, {}, [...at(MARKET, 3.4, -2.4), MARKET.a + 1.9]);
  const answer = () => {
    const wrong = window.day?.forecast; let lines;
    if (wrong) lines = wrong.match(/[^.]+\./g).map(s => s.trim()); else if (S.told?.day === S.day + 1) lines = S.told.lines; else if (dn()) { const spells = forecast(); lines = reading(spells, { snow: d.snowing() }); S.told = { day: S.day + 1, spells, lines }; } else { const n = state.weather; lines = reading([{ from: 0, to: 24, rain: false, sky: n.sky ?? 'fair' }]); }
    if (begin('phone', 'talk', { n: 0, lines })) { S.rung = S.day; }
  };
  function fly() { const b = { x: BALLOON.x, y: BALLOON.y, z: BALLOON.z, vx: 0, vy: 0, vz: 0, heat: 0.12 }; if (begin('balloon', 'fly', { b, gas: 0 })) { act(up.balloon.man, 'give'); look.pitch = 0.08; } }

  const api = {
    glow() { if (r?.under) setFires([]); else if (fires.length && Math.hypot(fires[0][0] - eye().x, fires[0][2] - eye().z) < 60) setFires(fires.slice(0, 3)); },      // the lamps' warm light, after the fires people sit round (main.js firesNow)
    mist: () => rising ? 0.3 : 1,                        // the most the morning mist may be
    lights: () => shine,                                 // how much the northern lights are out for you alone, lying on the dock on a clear night from September to April
    on: () => !!r, smokeAt: () => r && holds() ? smokeAt(r.me) : null, holds: () => !!r && holds(), kind: () => r?.kind ?? null, under: () => !!r?.under, here, at: () => r ? r.at : null,
    marks: () => { const out = []; if (up.balloon && !r) out.push({ x: wild?.b.x ?? BALLOON.x, z: wild?.b.z ?? BALLOON.z, color: '#e2643a', icon: '🎈', kind: 'places', label: 'A hot air balloon' }); if (up.market) out.push({ x: MARKET.x, z: MARKET.z, color: '#f0a13c', icon: '🏮', kind: 'places', label: 'Night market' }); return out; },
    world(dt) {
      t += dt; days(dt); shine += ((r?.phase === 'lie' && r.lights ? 1 : 0) - shine) * Math.min(1, dt * 0.35); warmth += ((r?.phase === 'in' || r?.kind === 'eat' ? 1 : 0) - warmth) * Math.min(1, dt * 3); glow.value.copy(d.light.value).lerp(FIRE, 0.12 + 0.88 * warmth); keepWord(); if (!r?.under) M.windClock(t); const { night } = lampsOn(dt); market(dt, night); balloon(dt);
      const leafy = allowed.leaves && (force.leaves ?? (months.leaves(yearT()) && d.snowLies() < 0.15)), mid = COZY.piles[COZY.piles.length >> 1]; if (mid) have('leaves', leafy, mid, 260); kicks(dt); phone(dt);
      const [wx, wz] = aloft(60, d.windFrom()); steam.step(dt); leaves.step(dt); lanterns.step(dt, wx * 0.35, wz * 0.35);
      const open = barUp(); if (!r?.under && !(r?.kind === 'bar')) { const k = open ? clamp(1 - far(BAR) / 16) ** 2 : 0; if (k > 0.02 && !S2.playing()) S2.record(RECORDS[S.side ?? 0]); if (S2.playing()) { S2.frame(k * 0.5, 1); if (k <= 0 && far(BAR) > 40) S2.stop(); } }
      fires.sort((a, b) => Math.hypot(a[0] - eye().x, a[2] - eye().z) - Math.hypot(b[0] - eye().x, b[2] - eye().z));
    },
    frame(dt, input) { r.t += dt; r.all += dt; r.hand = input.hand; if (input.view && ['sauna', 'eat', 'bar'].includes(r.kind)) { r.fp = !r.fp; r.cam = null; } RUN[r.kind](dt, input, keys()); if (r) { r.act = false; r.t += 0; } return r && { under: !!r.under }; },
    action() { if (r) r.act = true; },
    abandon() { if (r) end({ quiet: true }); },
    open(kind, yes = true) { if (!KINDS.includes(kind)) return; allowed[kind] = !!yes; if (!yes && r?.kind === kind) end({ quiet: true }); }, isOpen: k => allowed[k],
    force, state: () => ({ r, S, up, wild, ringing, morning: morning(), market: marketUp(), bar: barUp() }), forecast, start: k => ({ sauna: () => sauna(), balloon: fly, eat: () => eat(), bar: () => bar(), phone: answer, lantern: () => begin('lantern', 'hold', { spot: at(MARKET, -7, 3), face: 0.6 }) })[k](), sound: S2,        // for testing
  };
  return api;
}
