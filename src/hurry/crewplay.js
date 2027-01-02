// Draws crew.js (No Hurry, ?hurry only): what Hank and Pinion have going in each town, where the two of them stand while you are in on it, who turns up, and the bike you lost lying in the hay. Made by play.js, which lends its people, things and view.
import * as THREE from 'three';
import * as world from '../world.js';
import * as C from './crew.js';
import * as L from './leg.js';
import { tip, hasTip } from './guide.js';
import { bakeFlat, still } from '../partMesh.js';
import { buildBike } from '../bikeMesh.js';
import { REAL, swap } from '../garage.js';

const { hypot: hyp, sin, cos, PI, max } = Math, FAR = 34, NEAR = 15, MATES = { Hank: [1.7, -0.3], Pinion: [-1.7, -0.2] };      // m: how far off you are when they move on to the next place; or how near the next one
export function createCrew(k) {
  const { d, H, map, scene, prop, lay, stand, drop, say, look, lookAt, keep, pay, act, folk, put, box, rod, flip, noteMesh } = k, { state, bike } = d, S = C.schemeOn(map), ground = (x, z) => world.height(x, z);
  const flat = draw => { const g = new THREE.Group(); draw(g); return bakeFlat(g); }, dist = (p, q) => hyp(p.x - q.x, p.z - q.z), you = () => d.you(), near = (p, r) => dist(p, you()) < r;
  const town = map === 'ridgegap' ? L.HOME : Object.fromEntries(['Hank', 'Pinion'].map((w, i) => [w, { x: L.DAWNS[map]?.there[i][0], z: L.DAWNS[map]?.there[i][1] }]));
  const on = () => !!S && H.jobs[S.id] === 'on' && C.here(H, map), mates = S ? S.both ? ['Hank', 'Pinion'] : [S.who] : [];
  let posted = null, busy = false, T = 0;      // posted: where they are standing, { x, z, a }, or null for in town
  const has = who => !!posted && mates.includes(who);
  // One after another, each when the last has been read.
  function chat(lines, then) { let t = 0; for (const [who, words] of lines) { setTimeout(() => say(who, words, 7), t); t += 1700 + words.length * 58; } if (then) setTimeout(then, t); }

  // ---- In town: what have they got going? ----
  function offer() {
    d.menu(`${S.who}: “${S.ask}”`, [{ label: S.yes, note: S.note, go() { H.jobs[S.id] = 'on'; keep(); d.card(S.title, `${S.sub}.`); d.sound.pickup?.(); } }, { label: 'Not now', note: 'It’ll keep. So will they', go() { H.jobs[S.id] = 'later'; keep(); say(S.who, 'No hurry.', 3); setTimeout(shops, 3200, S.who); } }], { talk: {} });
  }

  // Nothing on: a shop worth knowing (guide.js).
  function shops(who) { const q = tip(state, map, who); if (!q) return; keep(); act(folk.get(who), 'nod'); say(...q, 6); }

  // ---- At each place ----
  function press() {
    const b = C.beatOf(S, H); if (!b.pick) return next(b.say);
    busy = true; const P = C.spotOf(b), then = o => () => { look(); busy = false; if (o.ok) next([o.say]); else { say(...o.say, 5); setTimeout(() => { if (on() && C.beatOf(S, H) === b && near(P, 9) && !d.menuUp()) press(); }, 2600); } };
    if (b.pick[0].part) flip(b.title, b.pick.map(o => ({ part: o.part, label: L.nameOf(...o.part), note: o.note ?? 'How about this?', go: then(o) })), { take: 'That one', base: null, back: 'Let me think' });
    else d.menu(b.title, b.pick.map(o => ({ label: o.label, note: o.note ?? '', go: then(o) })), { talk: {} });
    busy = false;
  }
  function next(lines) {
    d.sound.ting?.(560 + 60 * (H.crew?.[S.id] ?? 0), 0.08); act(folk.get(S.who), 'nod');
    if (!C.onward(S, H)) { keep(); return chat(lines); }
    busy = true; if (lines.length) chat(lines, over); else over();
  }
  function over() { busy = false; pay(S, S.pay, S.done); for (const w of mates) act(folk.get(w), 'cheer'); }
  if (S && H.jobs[S.id] === 'on' && (H.crew?.[S.id] ?? 0) >= S.beats.length) setTimeout(over, 3000);      // the page went between the last of it and the pay

  // ---- What stands about ----
  const sign = (words, w = 1) => { const n = noteMesh(words); n.scale.setScalar(w * 2); return n; };
  const shade = (g, x, z, c) => { rod(g, 0.03, 0.03, 2.3, 0xe8e0cf, x, 1.15, z); for (let i = 0; i < 8; i++) { const a = i * PI / 4, o = put(g, new THREE.ConeGeometry(1.25, 0.42, 3, 1, true, 0, PI / 4), i % 2 ? 0xf7f1e1 : c, x, 2.35, z); o.rotation.y = a; o.material.side = THREE.DoubleSide; } };
  const bench = (g, c) => { box(g, 2, 0.05, 0.7, 0xb98d55, 0, 0.78, 0); box(g, 2.04, 0.34, 0.02, c, 0, 0.63, 0.36); for (const s of [-1, 1]) for (const t of [-1, 1]) box(g, 0.05, 0.78, 0.05, 0x8d6636, s * 0.92, 0.39, t * 0.28); };
  const bowl = (g, x, c, n) => { rod(g, 0.17, 0.12, 0.1, 0xa87c47, x, 0.86, 0); for (let i = 0; i < n; i++) put(g, new THREE.IcosahedronGeometry(0.045, 0), c, x + 0.1 * sin(i * 2.4), 0.92 + 0.02 * (i % 3), 0.1 * cos(i * 2.4)); };
  // Where a table goes: in front of them, between them and whoever comes.
  const front = (p, r = 1.5) => ({ x: p.x + sin(p.a) * r, z: p.z + cos(p.a) * r });
  const MADE = {
    nest: p => { const g = flat(b => { for (let i = 0; i < 14; i++) box(b, 0.34, 0.03, 0.04, i % 3 ? 0x8d6f45 : 0x6f5434, 0.17 * sin(i * 0.9), 0.03 * (i % 4), 0.17 * cos(i * 0.9), 0, i * 0.9 + PI / 2, 0.1); for (let i = 0; i < 4; i++) { const a = i * 1.57; put(b, new THREE.SphereGeometry(0.055, 7, 6), 0x5b4a3c, 0.09 * sin(a), 0.14, 0.09 * cos(a)); put(b, new THREE.ConeGeometry(0.026, 0.06, 4), 0xf2b33a, 0.1 * sin(a), 0.22, 0.1 * cos(a)); } }); g.position.set(p.tx + (p.x > p.tx ? 0.5 : -0.5), ground(p.tx, p.tz) + 2.1, p.tz); return g; },
    mushrooms: p => lay(flat(g => { for (let i = 0; i < 22; i++) { const r = 0.5 + 0.9 * ((i * 7 % 10) / 10), a = i * 2.4, s = 0.7 + 0.5 * (i % 3) / 2, x = r * sin(a), z = r * cos(a), y = ground(p.x + sin(p.a) * 2 + x, p.z + cos(p.a) * 2 + z) - ground(p.x + sin(p.a) * 2, p.z + cos(p.a) * 2); rod(g, 0.03 * s, 0.022 * s, 0.13 * s, 0xf3c46a, x, y + 0.06 * s, z); const c = put(g, new THREE.ConeGeometry(0.1 * s, 0.07 * s, 9), 0xf0a02c, x, y + 0.14 * s, z); c.rotation.x = PI; } }), p.x + sin(p.a) * 2, p.z + cos(p.a) * 2),
    berries: p => lay(flat(g => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.42, z = 0.3 * sin(i * 2), h = 0.55 + 0.2 * (i % 3); put(g, new THREE.IcosahedronGeometry(h, 0), i % 2 ? 0x3f6b35 : 0x4d7c3d, x, h * 0.7, z); for (let j = 0; j < 7; j++) { const a = j * 0.9 + i, e = 0.5 * (j % 3 - 1); put(g, new THREE.IcosahedronGeometry(0.055, 0), j % 4 ? 0x2a1836 : 0xb8324a, x + h * 0.97 * sin(a) * cos(e), h * 0.7 + h * sin(e) + 0.05, z + h * 0.97 * cos(a) * cos(e)); } } }), p.x + sin(p.a) * 2.3, p.z + cos(p.a) * 2.3, p.a),
    nuts: p => lay(flat(g => { for (let i = 0; i < 40; i++) { const r = 1.3 * Math.sqrt((i + 1) / 40), a = i * 2.4, x = r * sin(a), z = r * cos(a), o = put(g, new THREE.IcosahedronGeometry(0.05, 0), i % 3 ? 0xa8743c : 0x6f8a3c, x, ground(p.x + sin(p.a) * 2 + x, p.z + cos(p.a) * 2 + z) - ground(p.x + sin(p.a) * 2, p.z + cos(p.a) * 2) + 0.04, z); o.rotation.set(i, i * 2, 0); } box(g, 0.1, 0.16, 0.2, 0x9a5a2c, 1.9, 0.1, 0.4); put(g, new THREE.SphereGeometry(0.07, 7, 6), 0x9a5a2c, 1.9, 0.24, 0.52); const t = put(g, new THREE.SphereGeometry(0.1, 7, 6), 0xb36f38, 1.9, 0.26, 0.24); t.scale.set(0.7, 1.7, 0.7); }), p.x + sin(p.a) * 2, p.z + cos(p.a) * 2),
    table: p => { const q = front(p), g = flat(b => { bench(b, 0xd9843b); shade(b, -0.95, -0.35, 0xd9843b); bowl(b, -0.55, 0xf0a02c, 9); bowl(b, 0, 0x2a1836, 11); bowl(b, 0.55, 0xa8743c, 9); }), s = sign('THINGS'); s.position.set(0, 0.62, 0.38); s.scale.setScalar(1.35); g.add(s); return lay(g, q.x, q.z, p.a); },
    counter: p => { const q = front(p), g = flat(b => { bench(b, 0x3f7f86); rod(b, 0.05, 0.05, 0.16, 0xe5b93c, 0.7, 0.88, 0); box(b, 0.3, 0.2, 0.24, 0x2f3a40, -0.66, 0.9, 0); }), s = sign('OPEN,|probably'); s.position.set(0, 0.62, 0.38); s.scale.setScalar(1.35); g.add(s); return lay(g, q.x, q.z, p.a); },
    cafe: p => { const q = front(p), g = flat(b => { bench(b, 0x8d4a5e); shade(b, 0.95, -0.35, 0x8d4a5e); rod(b, 0.13, 0.16, 0.12, 0x3a3f42, -0.6, 0.87, 0); rod(b, 0.07, 0.12, 0.2, 0xc8ccd0, -0.6, 1.02, 0); put(b, new THREE.ConeGeometry(0.06, 0.07, 8), 0x2b2b2e, -0.6, 1.15, 0); rod(b, 0.012, 0.02, 0.13, 0xc8ccd0, -0.47, 1.04, 0, 0, 0, -0.9); for (const [x, c] of [[0, 0xf3ead8], [0.25, 0x1d1512], [0.5, 0xdfeef2]]) { rod(b, 0.05, 0.04, 0.09, 0xf7f3ea, x, 0.85, 0.05); rod(b, 0.043, 0.043, 0.01, c, x, 0.893, 0.05); } for (const [x, z] of [[2.6, 0.9], [3.1, -0.6]]) { rod(b, 0.27, 0.3, 0.42, 0x6b4e35, x, 0.2, z); rod(b, 0.26, 0.26, 0.02, 0xc9a574, x, 0.42, z); } }); return lay(g, q.x, q.z, p.a); },
    heap: p => lay(parcels(), p.x + sin(p.a) * 1.6, p.z + cos(p.a) * 1.6, p.a),
  };
  const parcels = () => { const g = new THREE.Group(); for (const [w, h, t, x, y, z, c] of [[0.44, 0.26, 0.34, 0, 0.13, 0, 0xb98a55], [0.3, 0.2, 0.28, -0.04, 0.36, 0.02, 0xc79a64], [0.24, 0.24, 0.2, 0.02, 0.58, 0, 0xa87c47]]) g.add(flat(b => { box(b, w, h, t, c, x, y, z); box(b, w + 0.006, 0.02, t + 0.006, 0xf2ead8, x, y, z); box(b, 0.02, h + 0.006, t + 0.006, 0xf2ead8, x, y, z); })); return g; };

  // ---- Your own bike, in the hay ----
  const P0 = C.LOST, bale = (g, x, y, z, a) => { box(g, 1.5, 0.62, 0.78, 0xdcbc62, x, y, z, 0, a, 0); for (const s of [-0.4, 0.4]) box(g, 0.03, 0.64, 0.8, 0x9a7a3a, x + s * cos(a), y, z - s * sin(a), 0, a, 0); };
  function inHay() {
    const g = flat(b => { bale(b, 0, 0.31, 0, 0); bale(b, 0.2, 0.31, 0.85, 0.1); bale(b, -0.25, 0.31, -0.86, -0.12); bale(b, 1.5, 0.31, 0.2, 1.5); bale(b, -1.5, 0.31, -0.1, 1.62); bale(b, -0.9, 0.93, 0.5, 0.9); bale(b, 0.95, 0.93, -0.55, 0.8); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 1.5 + 1.5 * ((i * 7 % 10) / 10); box(b, 0.5, 0.02, 0.05, 0xe6cd84, r * sin(a), 0.03, r * cos(a), 0, i, 0.1); } });
    const b = still(buildBike(P0.build, { rider: false, lite: true }), true), t = new THREE.Group(); t.add(b); t.position.set(0, 0.5, 0.05); t.rotation.set(0.32, 0.5, 0.2, 'YXZ'); g.add(t); return lay(g, P0.x, P0.z, P0.a);
  }
  const lost = () => map === P0.map && H.lost === 'gone';
  function found() {
    H.lost = 'found'; (state.garage ??= []).push({ name: P0.name, build: structuredClone(P0.build), parts: REAL.filter(s => P0.build[s] && P0.build[s] !== 'none').map(s => [s, P0.build[s], 0.85]) }); drop('hay'); keep();
    d.sound.bell?.(620); d.toast(P0.found, 6); look();
    setTimeout(() => d.menu('Your bike', [{ label: 'Ride it', note: 'The one you’re on goes to the co-op house', go() { const i = state.garage.findIndex(b => b.name === P0.name), no = i < 0 ? '' : swap(state, i); if (no) return d.toast(no, 5); look(); d.refit(); keep(); say('Pinion', 'There it is. Hello, bike.', 5); } }, { label: 'Send it to the house', note: 'It’ll be there on every island', go() { say('Hank', 'Two bikes! Now you’ll have to choose every day. Sorry.', 5); } }], { talk: {} }), 1500);
  }

  function here(add, by) {
    if (busy) return; if (lost() && C.here(H, map) && by(P0, 7)) add('Your bike', 'pull your bike out of the hay', 'pulls a bike out of the hay', () => { lookAt(P0, 0.9, 5, 0.6); found(); });
    if (!S || !C.here(H, map)) return;
    if (on()) { const b = C.beatOf(S, H), p = C.spotOf(b); if (by(p, 6)) add(S.who, b.press, b.press, press); return; }
    if (H.jobs[S.id] !== 'done' && by(town[S.who], 5)) add(S.who, `see what ${S.who} is up to`, `talks to ${S.who}`, offer);
    if (H.jobs[S.id] === 'done') for (const who of ['Hank', 'Pinion']) if (by(town[who], 5) && hasTip(state, map, who)) { add(who, `ask ${who} about the shops`, `asks ${who} about the shops`, () => shops(who)); break; }
  }
  function frame(dt) {
    T += dt; prop('hay', lost() && near(P0, 190), inHay); if (!S) return;
    const o = on(), n = H.crew?.[S.id] ?? 0, b = o ? C.beatOf(S, H) : null, P = b && C.spotOf(b), at = b ? { x: P.x, z: P.z, a: P.a } : null;
    // They are still where they were until you have gone, or are at the next place first.
    if (!C.here(H, map)) posted = null; else if (at ? !posted || dist(posted, at) > 1 : posted) { const was = posted ?? town[S.who]; if (!near(was, FAR) || at && near(at, NEAR)) posted = at; }
    for (const who of mates) if (posted) { const [u, v] = MATES[who], s = sin(posted.a), c = cos(posted.a); stand(who, { x: posted.x + c * u + s * v, z: posted.z - s * u + c * v, a: posted.a, crew: true }, dt); }
    for (const [who, q] of Object.entries(S.cast ?? {})) { const there = o && n >= q.from && n <= q.to; stand(who, there ? q : folk.has(who) && near(q, FAR) ? q : null, dt); }      // they don't vanish in front of you
    for (const [i, q] of S.beats.entries()) { if (!q.prop || S.beats.findIndex(r => r.prop === q.prop) !== i) continue; const last = S.beats.findLastIndex(r => r.prop === q.prop), p = C.spotOf(q), stays = ['table', 'counter', 'cafe', 'nest'].includes(q.prop); prop(`crew${q.prop}`, near(p, 130) && (o && n <= last && n >= i - 1 || stays && (o && n > last || H.jobs[S.id] === 'done') && near(p, FAR) && k.props.has(`crew${q.prop}`)), () => MADE[q.prop](p)); }
    // The parcels ride behind you, one fewer at each door.
    const left = o && S.id === 'round' && n ? S.beats.length - n : 0, g = prop('crewload', left > 0, parcels); if (g) { g.children.forEach((q, i) => { q.visible = i < left; }); const s = sin(bike.heading), c = cos(bike.heading); g.position.set(bike.x - s * 0.52, bike.y + 0.76 - 0.52 * sin(bike.pitch ?? 0), bike.z - c * 0.52); g.rotation.set(-(bike.pitch ?? 0), bike.heading, -(bike.lean ?? 0), 'YXZ'); }
  }
  return { frame, here, has, on, town, offer, press };
}
