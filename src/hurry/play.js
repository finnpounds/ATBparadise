// No Hurry on screen (leg.js to leg5.js have who, where, the words and the rules): the pile, your friends, Clearanceville's four jobs, bikes left in the woods, the two camps, and the rides down from them. creek.js has the second leg's jobs, woods.js the third's, glen.js the fourth's, shed.js the end. Made only with ?hurry.
// Nothing is drawn until you are near it, and it goes again when you leave.
import * as THREE from 'three';
import * as world from '../world.js';
import * as L from './leg.js';
import * as lapped from './lap.js';
import * as forks from './forks.js';
import { readFor } from '../subtitles.js';
import { createArriving } from './arriving.js';
import { createDreaming } from './dreaming.js';
import { createPals } from './pals.js';
import { chapter, legOf } from './show.js';
import { createCrew } from './crewplay.js';
import { CHIP } from './crew.js';
import * as ready from './ready.js';
import { withYou } from '../athome.js';
import { createBoxes } from './box.js';
import { createCreek } from './creek.js';
import { createWoods } from './woods.js';
import { createGlen } from './glen.js';
import { createShed } from './shed.js';
import { createCorner } from './corner.js';
import { TRAIN } from './leg6.js';
import { createSea } from './sea.js';
import { createShelf } from './shelf.js';
import { films } from './films.js';
import { createCast } from './filmcast.js';
import { PARTS, SLOTS, title, withPart } from '../catalogue.js';
import { bakeFlat, still } from '../partMesh.js';
import { buildBike, disposeBike, poseBike, fuse } from '../bikeMesh.js';
import { buildItem } from '../itemMesh.js';
import { person, live, act } from '../peopleMesh.js';
import { catProp } from '../creature.js';
import { alsoFire } from '../sky.js';
import * as rides from '../rides.js';
import { camp, packed } from '../camp.js';
import { doing } from '../goeson.js';

const { hypot: hyp, sin, cos, PI, min, max } = Math, lam = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const put = (g, geo, c, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, lam(c)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
const box = (g, w, h, d, c, x, y, z, ...r) => put(g, new THREE.BoxGeometry(w, h, d), c, x, y, z, ...r), rod = (g, a, b, l, c, x, y, z, ...r) => put(g, new THREE.CylinderGeometry(a, b, l, 9), c, x, y, z, ...r);
const flat = draw => { const g = new THREE.Group(); draw(g); return bakeFlat(g); };

// ---- Things ----
function bareFrame(id, one = true) {
  const b = buildBike(L.firstBike(id), { rider: false, lite: true });
  for (const [s, list] of Object.entries(b.userData.slots)) if (!['frame', 'fork', 'headset'].includes(s)) for (const o of list) o.removeFromParent();
  return one ? still(b, true) : b;
}
function crate() { return flat(g => { for (const s of [-1, 1]) { box(g, 1.1, 0.36, 0.04, 0xb98d55, 0, 0.2, s * 0.32); box(g, 0.04, 0.36, 0.64, 0xa87c47, s * 0.55, 0.2, 0); } box(g, 1.1, 0.04, 0.64, 0x8d6636, 0, 0.03, 0); }); }
function tent(c, d) {
  const g = new THREE.Group(), q = (a, b, e, f, col) => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...e, ...a, ...e, ...f], 3)); G.computeVertexNormals(); const m = new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }); g.add(new THREE.Mesh(G, m)); };
  q([-1, 0, -1.2], [-1, 0, 1.2], [0, 1.25, 1.2], [0, 1.1, -1.2], c); q([1, 0, 1.2], [1, 0, -1.2], [0, 1.1, -1.2], [0, 1.25, 1.2], c); q([-1, 0, -1.2], [0, 1.1, -1.2], [1, 0, -1.2], [1, 0, -1.2], d); q([-1, 0, 1.2], [-0.5, 0, 1.25], [0, 1.25, 1.2], [0, 1.25, 1.2], d);
  return g;
}
const bedroll = c => flat(g => { box(g, 0.66, 0.05, 1.9, 0x5c6b4a, 0, 0.03, 0); box(g, 0.58, 0.13, 1.45, c, 0, 0.11, -0.16); box(g, 0.6, 0.15, 0.22, 0xf0e8d6, 0, 0.12, 0.42); rod(g, 0.12, 0.12, 0.44, 0xe9dfc8, 0, 0.16, 0.74, 0, 0, PI / 2); });
// The far end of the tunnel: a grassy bank with a stone mouth looking west (its own -x), the vault behind it going into the dark.
function mound(x, z) {
  const y0 = world.height(x, z), lie = (u, v) => world.height(x + u, z + v) - y0;
  return flat(g => {
    const R = 3.3, LONG = 19, N = 11, rock = [0xb9b09a, 0xa89f8a, 0xc6bda6], turf = [0x7f9a4e, 0x8aa556, 0x748f47];
    for (let i = 0; i < N; i++) { const t = (i + 0.5) / N * PI, c = cos(t), h = sin(t); box(g, LONG, 0.4, R * PI / N + 0.12, i % 3 ? 0x4a4640 : 0x55504a, LONG / 2, h * R, c * R, -t + PI / 2, 0, 0); box(g, 0.7, 0.75, (R + 0.4) * PI / N + 0.06, rock[i % 3], -0.1, h * (R + 0.35), c * (R + 0.35), -t + PI / 2, 0, 0); }
    box(g, 0.3, 7, 8, 0x0b0b0d, LONG, 2.6, 0); box(g, 0.9, 0.95, 0.75, 0xd4ccb6, -0.15, R + 0.45, 0);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(g, 0.6, 1.02, 1.5 + 0.3 * (i % 2), rock[(i + (s > 0)) % 3], 0, 0.45 + i, s * (R + 1.35));
    for (let i = 0; i < 7; i++) box(g, 0.75, 0.6, 1.7, rock[(i * 2) % 3], -0.05, R + 1.15 + (i % 2) * 0.04, -5.1 + i * 1.7);
    for (let i = 0; i < 15; i++) for (let j = -3; j <= 3; j++) { const n = Math.abs(j), r = 2 + 0.35 * sin(i * 3.1 + j * 5.3), low = 1 - 0.3 * (i / 14) ** 2, o = put(g, new THREE.IcosahedronGeometry(r, 0), turf[(i * 5 + j + 9) % 3], 1.8 + i * 1.32, [4.75, 4.5, 2.6, 0.5][n] * (n > 1 ? low : 1), Math.sign(j) * [0, 2.2, 5.9, 7.6][n], 0, i + j, 0); o.scale.y = [0.45, 0.5, 1, 0.9][n]; }
    for (let u = 0.5; u < LONG; u++) for (let v = -2.7; v < 3; v += 0.9) box(g, 1.02, 0.05, 0.92, (u * 3 + v * 7 | 0) % 4 ? 0x8f8672 : 0x857c69, u, lie(u, v) + 0.02, v, Math.atan((lie(u, v - 0.45) - lie(u, v + 0.45)) / 0.9), 0, Math.atan(lie(u + 0.5, v) - lie(u - 0.5, v)));      // its floor, on the hill as it lies
    for (let i = 0; i < 16; i++) put(g, new THREE.ConeGeometry(0.1, 0.5, 5), i % 3 ? 0x5c7a3a : 0xe0b83a, 0.6 + (i * 1.7) % 15, R + 2.05, ((i * 2.3) % 4) - 2);
  });
}
function hearth() {
  const g = new THREE.Group(); g.add(flat(k => { for (let i = 0; i < 9; i++) put(k, new THREE.DodecahedronGeometry(0.17), [0x8d8a82, 0x77746c, 0x9a968c][i % 3], 0.62 * sin(i * 0.698), 0.07, 0.62 * cos(i * 0.698), i, i * 2, 0); for (let i = 0; i < 4; i++) rod(k, 0.055, 0.065, 0.85, 0x4b3626, 0, 0.16, 0, PI / 2 - 0.3, i * 1.571, 0); }));
  const lit = new THREE.Group(); for (const [c, r, h, y] of [[0xf0622a, 0.24, 0.75, 0.42], [0xf6a83a, 0.17, 0.55, 0.36], [0xffe9a0, 0.09, 0.32, 0.28]]) { const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), new THREE.MeshBasicMaterial({ color: c })); o.position.y = y; lit.add(o); } g.add(lit); g.userData.lit = lit; return g;
}
const logSeat = () => flat(g => { rod(g, 0.23, 0.25, 1.7, 0x6b4e35, 0, 0.23, 0, 0, 0, PI / 2); for (const s of [-1, 1]) rod(g, 0.2, 0.2, 0.02, 0xc9a574, s * 0.856, 0.23, 0, 0, 0, PI / 2); });
function noteMesh(words) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const k = c.getContext('2d'); k.fillStyle = '#fbf6e6'; k.fillRect(0, 0, 256, 128); k.fillStyle = '#2f3438'; k.font = 'italic 600 40px Georgia, serif'; k.textAlign = 'center'; words.split('|').forEach((w, i, all) => k.fillText(w, 128, (all.length > 1 ? 54 : 77) + 46 * i));
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.22), new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }));
}
function townSign() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const k = c.getContext('2d'); k.fillStyle = '#2f6b4a'; k.fillRect(0, 0, 512, 160); k.strokeStyle = '#f4efe0'; k.lineWidth = 7; k.strokeRect(12, 12, 488, 136); k.fillStyle = '#f4efe0'; k.textAlign = 'center'; k.font = '700 54px Georgia, serif'; k.fillText('Clearanceville', 256, 82); k.font = 'italic 28px Georgia, serif'; k.fillText('Please come back', 256, 122);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const g = flat(b => { for (const s of [-1, 1]) rod(b, 0.05, 0.06, 2.2, 0x7a5f42, s * 0.95, 1.1, -0.06); box(b, 2.3, 0.74, 0.05, 0x24523a, 0, 1.75, -0.02); }); const face = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 0.7), new THREE.MeshLambertMaterial({ map })); face.position.set(0, 1.75, 0.012); g.add(face); return g;
}
function cakeMesh() { const g = new THREE.Group(); [[0.21, 0], [0.165, 0.13], [0.12, 0.26], [0.075, 0.39]].forEach(([r, y], i) => { const t = flat(k => { rod(k, r, r, 0.13, i % 2 ? 0xf7d9d6 : 0xfdf8ee, 0, y + 0.065, 0); for (let n = 0; n < 8; n++) put(k, new THREE.SphereGeometry(0.018, 5, 4), 0xe58a9a, r * sin(n * 0.785), y + 0.13, r * cos(n * 0.785)); }); g.add(t); }); return g; }
function kiteMesh() { const g = new THREE.Group(), s = new THREE.Shape([[0, 0.9], [0.62, 0.2], [0, -0.9], [-0.62, 0.2]].map(p => new THREE.Vector2(...p))); g.add(new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshLambertMaterial({ color: 0xe0522f, side: THREE.DoubleSide }))); for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.1), new THREE.MeshLambertMaterial({ color: [0xf4efe0, 0x3a7ab8][i % 2], side: THREE.DoubleSide })); o.position.y = -1.1 - i * 0.3; g.add(o); } return g; }
// A part by itself, its middle over the ground it stands on (mid: its middle at the middle).
function item(slot, id, mid = false, most = 9) {
  const m = buildItem(slot, PARTS[slot].find(p => p.id === id)); for (const o of m.userData.stump ?? []) o.removeFromParent(); const b = new THREE.Box3().setFromObject(m), size = b.getSize(new THREE.Vector3()), g = new THREE.Group(), k = min(1, most / max(size.x, size.y, size.z, 0.01));   // measured before it is made one mesh
  const h = new THREE.Group(); h.add(still(m, true)); h.position.set(-(b.min.x + b.max.x) / 2, mid ? -(b.min.y + b.max.y) / 2 : -b.min.y, -(b.min.z + b.max.z) / 2); g.add(h); g.scale.setScalar(k); g.userData.size = size.multiplyScalar(k); return g;
}
const junk = g => { g.removeFromParent(); g.traverse(o => { o.geometry?.dispose(); }); };

// d: what main.js lends. map, state, scene, bike, sound, you() where you are { x, z }, menu(title, rows), say(who, words), talk(text of two), toast, earn(caps, why), changed(), refit(), save(), putBike, checkOut(build, whose), crash() thrown off,
// mesh() your bike as drawn, chooseMap(id), hour(h) sets the clock.
export function createHurry(d) {
  const { state, scene, bike, map } = d, home = map === 'ridgegap', N = L.NIGHTS[map], D = L.DAWNS[map], first = L.begin(state), H = state.hurry, ground = (x, z) => world.height(x, z), dist = (p, x, z) => hyp((p.x ?? p[0]) - x, (p.z ?? p[1]) - z);
  state.settings.openTold = true; state.settings.daynight = true;
  let view = null, viewW = 0, tick = 0, T = 0, roll = 0, cooked = false, race = null, down = null, asleep = false, fell = 0, wasUp = true, pass = 0, kite = 0, flown = false, met = 0, cakeAt = null, catAt = 0;
  L.turn(H);           // a save from when this leg, or the last, was all there was
  H.house ??= {};      // the islands whose co-op house you have looked in at
  if (H.lent) state.build = structuredClone(L.bikeOf(H, H.lent).build);       // what the save's check for parts you own did to a bike that isn't yours
  const fair = () => Object.assign(state.weather, { raining: false, kind: null, sky: 'fair', see: 0.7, next: max(state.weather.next ?? 0, 1200) });
  if (first) fair();
  const keep = () => { d.changed(); d.save(); };

  // ---- What stands about: made when you are near, gone when you are not ----
  const props = new Map();
  function prop(key, want, make) { let o = props.get(key); if (o && !want) { junk(o); props.delete(key); return null; } if (!o && want) { o = make(); props.set(key, o); scene.add(o); } return o ?? null; }
  const lay = (o, x, z, a = 0, y = 0) => { o.position.set(x, ground(x, z) + y, z); o.rotation.order = 'YXZ'; o.rotation.y = a; return o; };
  const parked = (key, want, build, x, z, a, lean = 0.1) => prop(key, want, () => { const b = still(buildBike(build, { rider: false, lite: true }), true), g = new THREE.Group(); g.add(b); lay(g, x, z, a); const f = 0.53, tilt = -Math.atan2(ground(x + sin(a) * f, z + cos(a) * f) - ground(x - sin(a) * f, z - cos(a) * f), 2 * f); g.rotation.set(tilt, a, lean); return g; });
  const drop = key => { const o = props.get(key); if (o) { junk(o); props.delete(key); } };
  const folk = new Map(); let pals = null, crew = null;
  let speaking = null, till = 0;
  const say = (who, words, s = 7) => { speaking = who; till = T + min(s, 1.6 + words.length * 0.055); d.say(who, words, s); };
  // Somebody standing, sitting (sit: seat height) or not there (at null).
  function stand(who, at, dt, more = {}) {
    const G = pals?.guest(); if (G?.who === who && !at?.guest) return folk.get(who) ?? null;      // beside you, with a hobby (pals.js)
    if (crew?.has(who) && !at?.crew && !at?.guest) return folk.get(who) ?? null;      // off with you on some scheme (crewplay.js)
    let me = folk.get(who); const u = d.you(), far = at ? dist(at, u.x, u.z) : 1e9;
    if (far > 130) { if (me) { junk(me); folk.delete(who); } return null; }
    if (!me) { me = person(L.FOLK[who]); scene.add(me); folk.set(who, me); }
    const close = far < 14; live(me, dt, { x: at.x, y: at.y ?? ground(at.x, at.z), z: at.z, face: close && !more.sit ? Math.atan2(u.x - at.x, u.z - at.z) : at.a ?? 0, look: close ? [u.x, ground(u.x, u.z) + 1.5, u.z] : null, talk: speaking === who && T < till, ...more }); return me;
  }

  // ---- Choosing by looking (shelf.js) ----
  // rows: { label, note, go } and what is shown: part [slot, id], frame id, or bike (a build). base: the bike a part is shown on, yours if none is named; null for none.
  const shelf = createShelf(d), whole = b => fuse(buildBike(b, { rider: false, lite: true }));      // (not one mesh: shelf.js measures it)
  const partsOf = (rows, base) => rows.map(r => { const [s, id] = r.part ?? [], p = r.frame ? PARTS.frame.find(q => q.id === r.frame) : s && PARTS[s].find(q => q.id === id), on = base === undefined ? state.build : base;
    return { ...r, bike: !!(r.frame || r.bike), facts: r.facts ?? (r.frame ? `${p.year} · ${p.metal} · ${p.wheel} inch wheels` : ''), see: r.bike ? () => whole(r.bike) : r.frame ? () => bareFrame(r.frame, false) : s === 'frame' ? () => bareFrame(id, false) : p && id !== 'none' ? () => item(s, id, true) : null,
      built: r.built ? () => whole(r.built()) : r.frame ? () => whole(L.firstBike(r.frame)) : s && s !== 'frame' && on && L.fits({ build: on }, s, id) ? () => whole(withPart(on, s, id)) : null }; });
  const flip = (name, rows, o = {}) => shelf.open(name, partsOf(rows, o.base), o);

  // What a box had in it that is new to you (main.js openBox): yours already, in the bag, whatever you press. One goes on the bike if it will, and then the rest go by.
  const quiet = () => !down && !lap && !race && !asleep && !d.menuUp() && !/^(frame|pile|plan)$/.test(H.step);
  function finds(name, list) { setTimeout(() => {
    if (!quiet()) return d.toast(`In the bag: ${list.map(q => q.label).join(', ')}.`, 5);
    const has = (k, v) => v in (state.owned[k] ?? {}), how = ([s, id]) => s === 'frame' ? 'Just the frame. It wants a new life' : H.lent ? 'For when you’re back on your own bike' : !L.fits(state, s, id) ? 'Doesn’t fit this bike'
      : (({ need, but }) => need.length ? `Wants another ${need.map(k => (SLOTS[k] ?? k).toLowerCase()).join(' and ')} to go on` : but ? `Goes on, but: ${but}` : '')(doing(state.build, s, id, has));
    flip(name, list.map(q => ({ q, no: how(q.part) })).sort((a, b) => !!a.no - !!b.no).map(({ q, no }) => { const [s, id] = q.part, on = !no;
      return { part: q.part, label: q.label, facts: q.facts, take: on ? 'Put it on' : 'Into the bag', note: no || 'Fits your bike',
        go() { if (on) { L.fit(state, s, id, q.c); d.refit(); keep(); d.toast(`${q.label}: on.`, 2.5); } d.sound.pickup?.(); const rest = list.filter(o => o !== q); if (rest.length) finds(name, rest); } }; }), { other: 'See it on your bike', back: list.length > 1 ? 'All in the bag' : 'Into the bag', base: H.lent ? H.mine : undefined });
  }, 800); }

  // ---- The start ----
  const frameMenu = () => flip('Pick a frame', L.FRAMES.map(f => ({ frame: f.id, label: title(PARTS.frame.find(p => p.id === f.id)), note: f.say, go() { look(); L.pickFrame(state, f.id); d.refit(); d.sound.pickup?.(); drop('frames'); keep(); say('Hank', 'Good one! I’d still be looking. One gear, and you pedal backwards to stop. Take three things off the pile.', 9); } })), { take: 'This one', other: 'See it as a bike', plain: 'Just the frame', from: PI / 2 + 0.35 });
  const pileMenu = () => flip(`Take three things (${H.picks.length} of ${L.PICKS})`, L.PILE.map((o, i) => ({ o, i })).filter(({ o, i }) => !H.picks.includes(i) && L.fits(state, o.s, o.id)).map(({ o, i }) => ({ part: [o.s, o.id], label: o.label, note: o.say, facts: title(L.partOf(o)), go() {
    look(); L.pickPart(state, i); d.refit(); d.sound.pickup?.(); d.sound.ting?.(520 + 120 * H.picks.length, 0.1); drop('pile'); keep(); d.toast(`${o.label}: on.`, 2.5);
    if (H.step === 'pile') setTimeout(pileMenu, 1100); else film('built', plan);
  } })), { take: 'Take it', other: 'See it on your bike' });
  function plan() { H.step = 'town'; keep(); d.talk('Pinion: “Roof, bed, somewhere to put them.” Hank: “Six bike shops, and everybody needs something carried. I can’t pick.” Pinion: “You pick. We’ll wait.”'); act(folk.get('Hank'), 'nod'); H.lap = 'ask'; H.ready = []; d.save(); setTimeout(askLap, 7600); }

  // ---- Round the block first (lap.js) ----
  let lap = null; if (H.lap === 'on') H.lap = 'ask';      // a ride cut short is asked about again
  function askLap() { if (H.lap !== 'ask' || d.menuUp() || lap) return; const [words, yes, no] = lapped.ASK; d.menu(words, [{ ...yes, go: startLap }, { ...no, go: () => doneLap() }], { talk: {} }); }
  function doneLap(words) { H.lap = 'done'; if (lap) { if (down === lap.ride) apart(); lap = null; for (const k of ['sign', 'hose', 'chalk', 'spray']) drop(k); } keep(); if (words) say(...words, 7); }
  function startLap() {
    const out = joined(lapped.WAY), a = lapped.WAY.at(-1), b = lapped.HOME, last = hyp(b.x - a[0], b.z - a[1]), way = { long: out.long + last, at: u => u <= out.long ? out.at(u) : { x: a[0] + (b.x - a[0]) * min(1, (u - out.long) / last), z: a[1] + (b.z - a[1]) * min(1, (u - out.long) / last), a: Math.atan2(b.x - a[0], b.z - a[1]) } };
    H.lap = 'on'; keep(); escort({ way, from: { x: lapped.WAY[0][0], z: lapped.WAY[0][1] }, to: b, lines: [], end() {}, list: ['Pinion', 'Hank'].map(who => ({ who, build: L.loaded(who) })) });
    lap = { s: lapped.begin(out.long), way, ride: down, wasUp: 0, spray: 0 };
  }
  // Across the way at u, off to its side by off.
  const beside = (u, off) => { const p = lap.way.at(u); return { x: p.x + cos(p.a) * off, z: p.z - sin(p.a) * off, a: p.a }; };
  const hoseMesh = (p, n) => flat(g => { for (let i = -n; i < n; i++) { const t = i + 0.5, x = p.x + cos(p.a) * t * 0.5 + sin(p.a) * 0.12 * sin(t), z = p.z - sin(p.a) * t * 0.5 + cos(p.a) * 0.12 * sin(t); rod(g, 0.035, 0.035, 0.56, 0x3f8f4e, x - p.x, ground(x, z) + 0.04 - ground(p.x, p.z), z - p.z, PI / 2, 0, -(p.a + PI / 2) - 0.2 * cos(t)); } });
  // Getting ready to sleep out (ready.js): said as you get each thing, when nobody is talking and no screen is up.
  let look2 = 0;
  function readyNow(dt) { if (H.step !== 'town' || !ready.on(H) || lap || (look2 -= dt) > 0) return; look2 = 1; if (d.menuUp()) return; const got = ready.news(state); if (!got.length) return; const all = !ready.missing(state).length; say(...got.at(-1).say, 6); if (all) setTimeout(() => d.card(...ready.ALL), 5200); keep(); }
  function lapNow(dt, near) {
    if (H.lap === 'ask' && !lap && !near(L.HOME.pile, lapped.AWAY)) return doneLap(); if (!lap) return;
    const S = lap.s, at = lap.way.at(S.u); let u = S.u, best = dist(at, bike.x, bike.z); for (let q = max(0, S.u - 12); q < S.u + 30; q += 1.5) { const k = dist(lap.way.at(q), bike.x, bike.z); if (k < best) { best = k; u = q; } }
    const [pinion, hank] = lap.ride.all; hank.l.R.race = S.beat === 'sprint' && hank.l.r.u < lapped.SIGN + 12; hank.l.R.pace = hank.l.R.race ? lapped.PACE : 6.5;
    if (min(dist(pinion.l, bike.x, bike.z), dist(hank.l, bike.x, bike.z)) > lapped.OFF) return doneLap(lapped.SAY.left);
    const up = !bike.grounded; if (up) lap.wasUp = 0.25; else lap.wasUp -= dt;
    const words = lapped.step(S, { u, v: hyp(bike.vx, bike.vz), stand: bike.stand && !bike.walking, up: lap.wasUp > 0, hank: hank.l.r.u, build: S.beat === 'stop' || S.beat === 'fit' ? JSON.stringify(state.build) : '' }, dt);
    const sign = beside(lapped.SIGN, 4.6), hose = beside(lapped.HOSE, 0), line = beside(S.long - lapped.CHALK, 0);
    prop('sign', dist(sign, bike.x, bike.z) < 200, () => lay(townSign(), sign.x, sign.z, sign.a + PI)); prop('hose', dist(hose, bike.x, bike.z) < 120, () => lay(hoseMesh(hose, 9), hose.x, hose.z));
    prop('chalk', dist(line, bike.x, bike.z) < 120, () => lay(flat(g => { for (let i = -5; i < 5; i++) { const t = (i + 0.5) * 0.42, x = cos(line.a) * t, z = -sin(line.a) * t; box(g, 0.43, 0.014, 0.2 + 0.05 * (i & 1), 0xfaf7ee, x, ground(line.x + x, line.z + z) - ground(line.x, line.z) + 0.03, z, 0, line.a, 0); } }), line.x, line.z));
    if (S.wet) { S.wet = false; lap.spray = 1; d.sound.splash?.(0.25); }
    const drops = prop('spray', (lap.spray -= dt) > 0, () => flat(g => { for (let i = 0; i < 14; i++) put(g, new THREE.SphereGeometry(0.035, 5, 4), 0xcfe6f2, 0.5 * sin(i * 2.4), 0.3 + 0.1 * (i % 5), 0.5 * cos(i * 2.4)); })); if (drops) { lay(drops, hose.x, hose.z); drops.scale.set(2 - lap.spray, 0.3 + 2.4 * lap.spray * (1 - lap.spray) * 2, 2 - lap.spray); }
    if (words) say(...words, 6); if (S.over) doneLap();
  }

  // ---- Jobs ----
  const J = id => H.jobs[id], set = (id, v) => { H.jobs[id] = v; keep(); };
  function pay(j, n, words) { if (!L.finish(H, j.id)) return; keep(); if (words) say(words[0], words[1], 8); setTimeout(() => d.earn(n, j.title), 900); if (!shows[j.id] && L.LATER.filter(q => q.map === map && J(q.id) === 'done').length > 1) setTimeout(asked, 7500); }
  // Once in each town, after the second favor that has no scene of its own, once you have slowed down, or at the latest when you sit down at the camp: Hank and Pinion have been asking about the purple parts.
  function asked(then) { const H0 = H.heard ??= {}; if (H0[map] || !shows.asked || !then && (down || race || !night(0) && !night(1))) return then?.(); if (!then && (d.menuUp() || Math.hypot(bike.vx, bike.vz) > 2.5)) return void setTimeout(asked, 2500); H0[map] = 1; keep(); film('asked', then); }
  function ask(j) {
    if (j.id === 'cat') return cat(j);
    say(j.who, j.ask, 9); set(j.id, 'on');
    if (j.id === 'cake') { H.cake = 4; setTimeout(() => say(j.who, j.on, 5), 6500); }
    if (j.id === 'race') setTimeout(() => startRace(j), 4200);
  }
  function cat(j) {
    set('cat', 'on'); H.tried ??= []; if (!H.tried.length && !met) { met = 1; say(j.who, j.ask, 8); }
    const bx = j.at.x - 1.2, bz = j.at.z - 1.6; look({ x: bx - 0.55, y: ground(bx, bz) + 0.75, z: bz, ex: bx - 1.7, ez: bz + 3.5 });
    d.menu('Waldo, which one?', [...j.seats.map((q, i) => ({ label: L.nameOf('saddle', q.id), note: H.tried.includes(i) ? 'Asked' : 'Put him by it', go() { if (!H.tried.includes(i)) H.tried.push(i); catAt = i + 1; d.toast(q.say, 4); view && (view.until = T + 9); keep(); if (H.tried.length === 3) setTimeout(() => { catAt = 4; d.toast(j.box, 4); setTimeout(() => { say(j.who, j.done, 7); prize(j); }, 2600); }, 3200); else setTimeout(() => cat(j), 2600); } }))], { talk: {} });
  }
  const prize = j => flip('Take a saddle', j.seats.map(q => ({ part: ['saddle', q.id], label: L.nameOf('saddle', q.id), note: 'On the bike now, or change it back at any shop', go() { look(); L.fit(state, 'saddle', q.id, 1); d.refit(); pay(j, j.pay); } })), { take: 'Take it', other: 'See it on your bike' });
  function startRace(j) { if (race) return; say(j.who, j.off, 3); race = { j, way: rides.track(j.from, j.to), u: 0, v: 0, b: poseOf(), bus: false, g: null }; }
  const poseOf = () => ({ x: 0, y: 0, z: 0, heading: 0, pitch: 0, lean: 0, wheelie: 0, nose: 0, stand: 0, grounded: true, walking: false, skid: false, backing: false, drift: 0, table: 0, steer: 0, crank: 0, foot: 0, vx: 0, vz: 0 });
  // Somebody riding, at u along a way.
  function ridden(b, w, v, dt, g, trick = null) {      // trick: what a friend is showing you, laid over it (show.js pose)
    const f = 0.55, s = sin(w.a), c = cos(w.a), up = ground(w.x + s * f, w.z + c * f), dn = ground(w.x - s * f, w.z - c * f), was = b.heading - (b.yaw ?? 0), turn = Math.atan2(sin(w.a - was), cos(w.a - was));
    Object.assign(b, { x: w.x, z: w.z, y: (up + dn) / 2, heading: w.a, pitch: Math.atan2(up - dn, 2 * f), lean: b.lean + (max(-0.35, min(0.35, turn / max(dt, 0.01) * v * 0.09)) - b.lean) * min(1, dt * 5), vx: s * v, vz: c * v, foot: v < 0.4 ? -1 : 0 });
    const going = v > 0.4 && Math.atan2(up - dn, 2 * f) > -0.05; if (going && trick?.crank !== 0 || trick?.crank) b.crank += dt * (3 + v * 0.7); const R = trick ?? {}; Object.assign(b, { wheelie: R.wheelie ?? 0, grounded: R.grounded ?? true, skid: !!R.skid, flip: R.flip ?? 0, twirl: R.twirl ?? '', twirlWay: 1, twirlAt: R.twirlAt ?? 0 }); b.y += R.lift ?? 0; b.heading += b.yaw = R.yaw ?? 0; poseBike(g, b, trick ? !!trick.crank : going, dt);
  }
  function raceNow(dt) {
    const R = race, j = R.j, u = d.you(); R.v = min(j.pace, R.v + dt * 2.5); if (!R.bus) R.u += R.v * dt;
    R.g ??= (g => (scene.add(g), g))(fuse(buildBike(L.DEAD[1].build, { rider: true, who: L.FOLK[j.who], lite: true }), true));
    if (R.u > R.way.long * 0.45 && dist(R.way.at(R.u), u.x, u.z) > 22 || R.u > R.way.long * 0.8) { R.bus = true; }      // the bus
    R.g.visible = !R.bus; if (!R.bus) ridden(R.b, R.way.at(R.u), R.v, dt, R.g);
    if (dist(j.to, u.x, u.z) < 12) { junk(R.g); race = null; H.raced = true; set('race', 'done'); film('race', () => d.earn(j.pay, j.title)); }
  }

  // ---- A bike left in the woods ----
  const deadMenu = q => flip('An old bike: take one thing', [...q.take.map(slots => ({ part: [slots[0], q.build[slots[0]]], label: L.nameOf(slots[0], q.build[slots[0]]) + (slots[1] ? ', and its levers' : ''), note: slots[0] === 'frame' ? 'Just the frame. It wants a new life' : L.fits(state, slots[0], q.build[slots[0]]) ? 'Fits your bike. On it goes' : 'Doesn’t fit yours. Into the bag', go() {
    H.dead[q.id] = slots[0]; for (const s of slots) if (s !== 'frame' && L.fits(state, s, q.build[s])) L.fit(state, s, q.build[s], 0.5); else d.take(s, q.build[s], 0.5);
    look(); d.refit(); d.sound.pickup?.(); drop(q.id); keep(); d.toast(slots[0] === 'frame' ? 'You take the frame, and leave the rest for whoever’s next.' : 'You take that, and leave the rest for whoever’s next.', 5);
  } }))], { take: 'Take it', other: 'See it on your bike', back: 'Leave it be' });

  // ---- The camp ----
  const CAMP = N?.camp, spot = ([x, z]) => ({ x: CAMP.x + x, z: CAMP.z + z }), night = i => !!N && H.step === N.steps[i];
  function sitDown() { const bare = N.leg === 1 && ready.on(H) && !!packed(state); H.step = N.steps[2]; keep(); asked(() => film('camp', () => { if (state.clock > 5 && state.clock < 20.4) d.hour(20.4); lookFire(); if (bare) say(...ready.LENT, 6); setTimeout(swapMenu, bare ? 5000 : 1100); })); }
  const swapMenu = () => { if (H.lent || H.asked) return; lookFire(); flip(`Swap bikes for the ${N.leg === 3 || N.stay ? 'morning' : 'ride down'}?`, [...L.friends(H).map(who => ({ bike: L.bikeOf(H, who).build, label: `Ride ${who}’s`, note: L.bikeOf(H, who).note, go() { H.asked = who; H.swap = who; keep(); say(who, L.bikeOf(H, who).lend, 6); } })), { bike: state.build, label: 'Ride mine', note: N.leg === 1 ? 'You’ve only just finished it' : 'It’s how you like it', go() { H.asked = 'mine'; keep(); say('Pinion', 'Fair.', 3); } }], { take: 'Ride this one' }); };
  const lookFire = () => lookAt(CAMP, 0.8, 7, 2);
  // From beside you, not through you: a little to your right. left: how far to its left to look, so that the card covers nothing.
  const lookAt = (q, up, off, left = 0) => { const u = d.you(), k = hyp(u.x - q.x, u.z - q.z) || 1, a = (u.x - q.x) / k, b = (u.z - q.z) / k, X = a + b * 0.8, Z = b - a * 0.8, n = hyp(X, Z), dx = X / n, dz = Z / n; look({ x: q.x - dz * left, y: ground(q.x, q.z) + up, z: q.z + dx * left, ex: q.x + dx * off, ez: q.z + dz * off }); };
  const hosted = () => N.host && (!N.only || N.only(H));
  function sleep() {
    if (asleep) return; asleep = true;
    H.step = N.steps[3]; if (H.swap && !H.lent) L.borrow(state, H.swap); state.rested = 900; state.clock = N.wake ?? 10.6; fair(); d.save();      // slept in: at half past seven the valley is still under its mist, and the ride down is for the view
    const el = document.createElement('div'), stars = Array.from({ length: 90 }, (_, i) => `${(i * 61.8 % 100).toFixed(1)}vw ${(i * i * 7.3 % 74).toFixed(1)}vh ${i % 7 ? 0 : 1}px ${i % 5 ? '#cfd8ea' : '#fff'}`).join(',');
    el.style.cssText = 'position:fixed;inset:0;z-index:98;background:linear-gradient(#0a1026,#1c2747 70%,#33406a);opacity:0;transition:opacity 1.6s;color:#e9e2cf;font:italic 500 22px Georgia,serif;display:flex;align-items:center;justify-content:center';
    el.innerHTML = `<i style="position:absolute;left:0;top:0;width:2px;height:2px;border-radius:2px;box-shadow:${stars}"></i>${N.dark ? '<i style="position:absolute;left:50%;top:56%;width:44vh;height:50vh;transform:translate(-50%,-50%);border-radius:22vh 22vh 0 0;box-shadow:0 0 0 200vmax #08080b"></i>' : ''}<span style="position:relative${N.dark ? ';top:36vh' : ''}">${N.sleep}</span>`; document.body.append(el); requestAnimationFrame(() => { el.style.opacity = 1; });
    const on = () => { el.style.transition = 'none'; el.style.opacity = 1; el.querySelector('span').textContent = ''; document.body.append(el); sessionStorage.setItem('altbike.hurry', 'night'); d.chooseMap(N.next); };
    const rest = () => { if (!N.stay) { el.style.background = '#ece6f2'; el.querySelectorAll('i').forEach(q => q.remove()); return on(); } el.style.opacity = 0; asleep = false; d.hour(state.clock); if (H.lent) d.refit(); setTimeout(() => el.remove(), 1700); say('Hank', 'A bend’s next, and it isn’t for me. Is that bad?', 4); setTimeout(() => say('Pinion', 'It’s Tuesday. Nobody’s using the plane.', 4), 4600); };      // the morning is here, and the way on is somebody's seaplane (sea.js)
    setTimeout(() => { dreaming.begin(N.leg, CAMP, rest); el.style.opacity = 0; }, 3600);      // the same road every night, a little further (dreamroad.js)
  }

  // ---- After it is over: a train, for no reason (leg6.js) ----
  function board() {
    if (asleep) return; asleep = true; const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:98;background:#f6e7c4;color:#7a5a3a;opacity:0;transition:opacity 1.5s;font:italic 500 22px Georgia,serif;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px'; el.textContent = TRAIN.sleep;
    const [one, two] = TRAIN.talk; say(...one, 5); setTimeout(() => say(...two, 4), 1000 * readFor(one[1])); setTimeout(() => { document.body.append(el); requestAnimationFrame(() => { el.style.opacity = 1; }); }, 1000 * (readFor(one[1]) + 2)); setTimeout(() => { H.step = 'wake6'; state.clock = 9.6; fair(); d.save(); d.chooseMap('bridges'); }, 1000 * (readFor(one[1]) + 5.5));
  }

  // ---- The ride down ----
  const joined = pts => { const legs = pts.slice(1).map((p, i) => rides.track({ x: pts[i][0], z: pts[i][1] }, { x: p[0], z: p[1] })), long = legs.reduce((n, l) => n + l.long, 0); return { long, at(u) { for (const l of legs) { if (u <= l.long) return l.at(u); u -= l.long; } return legs.at(-1).at(1e9); } }; };
  // Company on the way: whoever is in list ({ who, build }) goes ahead by the paths, waits for you, and talks. end: when you are all there.
  function escort({ way, list, from, to, lines, end, shows = false }) {
    down = { way, lines, to, end, shows, said: 0, quiet: T + 6, all: list.map(({ who, build, dress }, i) => { const R = { kind: 'after', pace: 6.5, top: 13, gap: 9 + i * 9 }, k = { ride: R }, l = rides.begin(k, {}, 0, from, to); l.way = way; l.r.u = 4 + i * 9; l.r.off = true; Object.assign(l, way.at(l.r.u)); return { who, build, dress, l, b: poseOf(), g: null }; }) };
  }
  const apart = () => { forks.now.goal = null; for (const f of down.all) if (f.g) { scene.remove(f.g); disposeBike(f.g); } down = null; pals.over(); };
  function setOff() {
    H.step = D.steps[1]; keep(); say('Hank', 'Go! Wait! No, go!', 3); const all = L.friends(H);
    escort({ shows: true, way: joined(D.way), from: { x: D.way[0][0], z: D.way[0][1] }, to: D.ends, end, lines: D.said.filter(q => !q[2] || q[2] === H.lent || q[2] === 'arvid' && all.includes('Arvid')), list: ['Pinion', 'Hank', 'Arvid'].filter(q => all.includes(q)).map(who => ({ who, build: H.lent === who ? H.mine : L.bikeOf(H, who).build })) });
    const F = forks.FORKS[map]; if (F) { down.fork = { F, t: 3, n: 0, way: null, ...forks.forked(F, down.way, D.ends, rides.track) }; down.way = down.fork.main; for (const f of down.all) f.l.way = down.way; }
  }
  // The fork: they stop, Hank lists, Pinion picks, they both turn to you. Whichever way you ride, they come (forks.js). True while they wait.
  function atFork(dt, at) {
    const k = down.fork, { F } = k; if (k.way) { const t = T < k.until && forks.taken(k, at.x, at.z); if (t && t !== k.way) { k.way = t; down.way = k[t]; for (const f of down.all) { f.l.way = down.way; f.l.r.u = min(f.l.r.u, k.stop); } } const q = F[k.way]; if (!k.told && T > down.quiet - 5 && dist(q.at ? { x: q.at[0], z: q.at[1] } : world.SIGHTS.find(o => o.n === q.sight), at.x, at.z) < 45) { k.told = true; say(...q.words, 4); down.quiet = T + 8; } return false; }
    const go = way => { k.way = way; k.until = T + 60; down.way = k[way]; forks.now.goal = null; for (const f of down.all) f.l.way = down.way; down.quiet = T + 5; return false; }, mine = forks.taken(k, at.x, at.z), p = k.main.at(k.stop), d = dist(p, at.x, at.z);
    if (mine) { if (k.n === F.said.length && mine !== F.pick && !F.swap) say('Pinion', 'Also good.', 3); return go(mine); }
    if (!k.n && d > 24) return down.all[0].l.r.u > k.stop - 30 && dist(D.ends, at.x, at.z) < dist(D.ends, p.x, p.z) - 90 ? go(F.pick) : false;      // (you went round it, over the grass)
    k.t -= dt; forks.now.goal = F.goal;
    if (k.n < F.said.length) { if (k.t <= 0) { const q = F.said[k.n++]; say(...q, 4); k.t = k.n < F.said.length ? readFor(q[1]) + 0.1 : F.shrug ? 2.6 : 25; } }
    else if (k.t <= 0) { if (F.shrug && !k.shrugged) { k.shrugged = true; say('You', F.shrug, 3); k.t = 1.8; } else if (F.shrug) return go(F.pick); else { say('Pinion', 'No hurry.', 3); k.t = 60; } }
    return true;
  }
  function downNow(dt) {
    const at = { x: bike.x, z: bike.z, vx: bike.vx, vy: bike.vy, vz: bike.vz, grounded: bike.grounded, bike: true }, { lines, to } = down;
    let far = 0; const wait = down.fork && atFork(dt, at), held = down.fork && !down.fork.way;
    down.all.forEach((f, i) => {
      f.g ??= (g => (f.dress?.(g), scene.add(g), g))(fuse(buildBike(f.build, { rider: true, who: L.FOLK[f.who], lite: true }), true));
      rides.step(f.l, at, dt, []); const stop = held ? max(0.5, down.fork.stop - 6 + i * 3) : 1e9, top = held && down.fork.stop < 30;      // (top: the ways part where you slept)
      if (f.l.r.u >= stop) { f.l.r.u = stop; f.l.v = 0; }
      if (down.fork?.way) { const r = f.l.r; let k = 1e9, me = r.u; for (let u = r.u; u < r.u + 90; u += 3) { const e = dist(down.way.at(u), at.x, at.z); if (e < k) { k = e; me = u; } } if (k < 14 && me > r.u + 5) { f.l.v = max(f.l.v, min(13, hyp(at.vx, at.vz) + 4)); r.u = min(down.way.long, r.u + f.l.v * dt); f.by = 1; } else f.by = max(0, (f.by ?? 0) - dt / 3); }      // you are ahead of them: they catch up, and come by on one side
      const p = f.l.way.at(f.l.r.u), look = wait && f.l.v < 0.3 && down.fork.n > 1; f.turn = (f.turn ?? 0) + ((look ? 1 : 0) - (f.turn ?? 0)) * min(1, dt * 2.5); const b = Math.atan2(at.x - p.x, at.z - p.z) - p.a, w = f.turn > 0.01 ? { ...p, a: p.a + Math.atan2(sin(b), cos(b)) * f.turn * 0.7 } : p, off = (f.side ?? 0) || (top ? [2.4, -2.4, 4.6][i] : 0) || 1.6 * min(1, (f.by ?? 0) * 2); ridden(f.b, off ? { x: w.x - cos(w.a) * off, z: w.z + sin(w.a) * off, a: w.a } : w, f.l.v, dt, f.g, pals.trick(f, dt)); far = max(far, f.l.r.u / down.way.long); f.g.visible = dist(f.l, at.x, at.z) < 260;
    });
    if (wait) return;
    if (down.shows && !held && pals.ride(dt, down.all, far, at, T > down.quiet - 3)) down.quiet = max(down.quiet, T + 4);
    const n = min(lines.length, Math.floor(far * (lines.length + 0.5)) + 1);
    if (down.said < n && T > down.quiet && dist(down.all[0].l, at.x, at.z) < 60) { say(...lines[down.said++], 5); down.quiet = T + 9; }
    if (dist(to, at.x, at.z) < 16 && (corner && down.end === end || hyp(at.vx, at.vz) < 6)) down.end();
  }
  function end() {
    if (corner) { const { way, all } = down; forks.now.goal = null; down = null; pals.over(); H.step = D.steps[2]; keep(); return corner.begin(way, all); }      // nobody stops, and nobody asks (corner.js)
    if (down) apart(); H.step = D.steps[2]; const who = L.giveBack(state); if (who) d.refit(); L.turn(H); keep();
    const words = 'I’ll have her back now. You can visit.'; if (home) return d.talk(`${who ? `${who}: “${words}” ` : ''}${D.talk}`);
    film('town', () => { if (who) say(who, words, 5); setTimeout(() => d.card(...D.card), who ? 4500 : 600); });
  }

  // ---- What the button does here ----
  function here(x, z) {
    if (dreaming.on()) return [{ name: 'The morning', label: 'wake up', say: 'wakes up', go: dreaming.wake }];
    const out = [], add = (name, label, say, go) => out.push({ name, label, say, go }), by = (p, r) => dist(p, x, z) < r;
    if (home) {
      if (H.step === 'frame' && !arriving.on() && by(L.HOME.pile, 8)) add('The pile', 'pick a frame', 'picks a frame', frameMenu);
      if (H.step === 'pile' && by(L.HOME.pile, 8)) add('The pile', 'pick something off the pile', 'picks something', pileMenu);
      if (H.lap === 'ask' && !lap && (by(L.HOME.Pinion, 7) || by(L.HOME.Hank, 7))) add('Hank and Pinion', 'ride round the block', 'rides round the block', askLap);
      if (H.step === 'plan' && by(L.HOME.Pinion, 9)) add('Pinion', 'ask what the plan is', 'asks what the plan is', plan);
      if (L.STEPS.indexOf(H.step) >= 3) for (const j of L.JOBS) if (J(j.id) !== 'done' && (J(j.id) !== 'on' || j.id === 'cat' || j.id === 'race' && !race) && by(j.at, 6)) add(j.who, J(j.id) === 'on' && j.id === 'race' ? 'race Mr. Purcell again' : `talk to ${j.who}`, `talks to ${j.who}`, () => ask(j));
      if (J('cake') === 'on' && by(L.jobFor('cake').to, 6)) add('Tobin', 'hand over the cake', 'hands over the cake', () => { const j = L.jobFor('cake'), i = 4 - H.cake; pay(j, j.pay[i], ['Tobin', j.done[i]]); });
    }
    crew.here(add, by); boxes.here(add, by); for (const q of L.DEAD) if (q.map === map && !H.dead[q.id] && by(q, 5)) add('An old bike', 'see what’s still good', 'sees what’s still good', () => { lookAt(q, 0.6, 3.4, 0.5); d.toast(q.say, 5); deadMenu(q); });
    if (D && H.step === D.steps[0] && by(D.camp.start, 9)) add('Pinion', D.go ?? 'ride down', 'rides down', setOff);
    if (home && H.step === 'end' && D.there.slice(0, 2).some(p => by(p, 7))) add('Hank and Pinion', TRAIN.label, 'goes somewhere with them', board);
    creek?.here(add, by); woods?.here(add, by); glen?.here(add, by); shed?.here(add, by); sea?.here(add, by);
    if (N) {
      if ((night(0) || night(1)) && by(CAMP, 7)) add('The fire', 'sit down with them', 'sits down', sitDown);
      if (night(2) && !roll) {
        if (by(CAMP, 7)) add('The fire', 'go to sleep', 'goes to sleep', () => (lookFire(), d.menu)('By the fire', [{ label: 'Go to sleep', note: N.ahead ?? 'It’s downhill tomorrow', go: sleep }, ...(!H.asked ? [{ label: 'Swap bikes for the morning', note: 'They’re all asking', go: swapMenu }] : []), ...L.friends(H).map(who => ({ label: `Look at ${who}’s bike`, note: L.bikeOf(H, who).note, go() { const B = L.bikeOf(H, who); say(who, B.say, 5); d.checkOut(B.build, `${who}’s bike`); } }))], { talk: {} }));
      }
    }
    return out;
  }

  // ---- Every frame ----
  let soon = null;      // what the page begins with, once it has drawn what is about you
  function frame(dt) {
    if (!dt) return; T += dt; if (dreaming.on()) return dreaming.frame(dt); if (soon && T > 0.15) { const f = soon; soon = null; f(); } if (view?.first && hyp(bike.vx, bike.vz) > 1) view.until = 0; tick = dt; const u = d.you(), near = (p, r) => dist(p, u.x, u.z) < r, k = L.STEPS.indexOf(H.step);
    if (home) homeNow(dt, u, near, k); if (D && (!home || k >= L.STEPS.indexOf('wake5'))) morning(dt, near, k >= L.STEPS.indexOf(home ? 'end' : 'echelon') ? 2 : D.steps.indexOf(H.step)); if (N) evening(dt, near, k); creek?.frame(dt); woods?.frame(dt); glen?.frame(dt); shed?.frame(dt); sea?.frame(dt); corner?.frame(dt); crew.frame(dt);
    boxes.frame(near); for (const q of L.DEAD) if (q.map === map) parked(q.id, H.dead[q.id] !== 'frame' && near(q, 110), q.build, q.x, q.z, q.a, 0.24);
    if (down) downNow(dt); pals.frame(dt, u, !down && !race && !lap && !view && !d.menuUp() && !crew.on() && !sea?.goal() && /^(town|done\d?|end|echelon)$/.test(H.step), d.game());
    if (L.HOUSE[map] && H.step === D.steps[2] && !H.house[map] && !view && near(world.GARAGE, 9)) { H.house[map] = 1; keep(); say(...L.HOUSE[map], 5); }
  }
  function homeNow(dt, u, near, k) {
    arriving.frame(dt);
    const town = k < 4 && near(L.HOME.pile, 130), P = L.HOME.pile;
    prop('frames', town && k === 0, () => { const g = new THREE.Group(); L.FRAMES.forEach((f, i) => { const o = bareFrame(f.id), h = new THREE.Group(); h.add(o); h.position.set(-2.45 + i * 0.7, -0.1, 0.5); h.rotation.set(0, 0.7 + 0.05 * (i % 3), 0.16); g.add(h); }); g.add(flat(b => { for (const x of [-3, 3]) for (const s of [-1, 1]) rod(b, 0.035, 0.035, 1.05, 0x9a7a52, x, 0.48, 0.85 + s * 0.2, s * 0.38); rod(b, 0.04, 0.04, 6.4, 0xb98d55, 0, 0.93, 0.85, 0, 0, PI / 2); })); return lay(g, P.x, P.z, PI); });
    prop('pile', town && k <= 1, () => { const g = new THREE.Group(); const c = crate(); g.add(c); const c2 = crate(); c2.position.set(1.3, 0, 0.1); c2.rotation.y = 0.3; g.add(c2);
      L.PILE.forEach((o, i) => { if (H.picks.includes(i)) return; const h = item(o.s, o.id, true, 0.75); h.position.set([0, -0.9, 1.3, 0.2, 1.4, -0.25, 1][i], [0.45, 0.34, 0.5, 0.52, 0.42, 0.5, 0.45][i], [0, 0.2, 0, 0.15, -0.55, -0.1, 0.2][i]); if (o.s === 'tyres') h.rotation.z = 0.3; g.add(h); });
      return lay(g, P.x, P.z - 1.7, PI); });
    lapNow(dt, near); readyNow(dt);
    if (arriving.on()) { for (const who of ['Hank', 'Pinion']) { stand(who, null, dt); drop(`${who}h`); } } else if (k < 3 || k === 3 && !lap && near(L.HOME.pile, 135)) ['Hank', 'Pinion'].forEach((who, i) => { stand(who, L.HOME[who], dt); parked(`${who}h`, near(L.HOME.bikes[i], 130) && !crew.has(who), L.loaded(who), ...L.HOME.bikes[i]); }); else for (const who of ['Hank', 'Pinion']) { drop(`${who}h`); if (lap) stand(who, null, dt); }
    for (const j of L.JOBS) {
      const there = k >= 3 && (J(j.id) !== 'done' || near(j.at, 60)) && !(j.id === 'race' && (race || H.raced)); stand(j.who, j.id === 'race' && (H.raced || race?.bus) ? { ...j.to, a: 0 } : there ? j.at : null, dt);
    }
    const C = L.jobFor('cake'), K = L.jobFor('kite'), W = L.jobFor('cat'); stand('Tobin', J('cake') ? C.to : null, dt);
    // The cake: a layer goes with each hard landing, and with a fall.
    if (J('cake') === 'on') {
      const g = prop('cake', true, cakeMesh), up = !bike.grounded; g.children.forEach((t, i) => { t.visible = i < H.cake; });
      if (up) fell = min(fell, bike.vy); const hard = !up && wasUp && fell < -3.6 || d.crash() && !cakeAt; if (hard && H.cake > 1) { H.cake--; d.toast(['', 'One layer. It’s the best one.', 'Two layers. Still a cake.', 'Three layers. The bottom one was too big anyway.'][H.cake], 4); d.sound.splash?.(0.3); d.save(); } cakeAt = d.crash(); if (!up) fell = 0; wasUp = up;
      const s = sin(bike.heading), c = cos(bike.heading), y = 0.78; g.position.set(bike.x - s * 0.52, bike.y + y + 0.52 * sin(bike.pitch ?? 0) * -1, bike.z - c * 0.52); g.rotation.set(-(bike.pitch ?? 0) + 0.03 * sin(T * 7), bike.heading, -(bike.lean ?? 0), 'YXZ');
    } else prop('cake', false);
    // The kite: flat on the grass until somebody is the wind.
    { const want = k >= 3 && near(K.at, 160), g = prop('kite', want, kiteMesh); if (g) { kite = max(0, kite - dt * 0.12); fly(g, min(1, kite) ** 0.5, T); }
      if (J('kite') === 'on' && !flown && near(K.at, K.r)) { const v = hyp(bike.vx, bike.vz); if (v >= K.fast) { flown = true; kite = 2.2; film('kite', () => { kite = 2.2; pay(K, K.pay, ['Odie', K.done]); }); } else if (v > 4 && T > pass) { pass = T + 8; kite = max(kite, 0.25); say('Odie', K.slow, 4); } } }
    // Waldo, three saddles and a box.
    { const g = prop('cat', k >= 3 && near(W.at, 100), () => { const g = new THREE.Group(), x = W.at.x, z = W.at.z; g.add(flat(b => { box(b, 2.5, 0.06, 0.4, 0xb98d55, 0, 0.46, 0); for (const s of [-1, 1]) box(b, 0.07, 0.44, 0.34, 0x8d6636, s * 1.05, 0.22, 0); for (const [w, h, dd, px, pz] of [[0.5, 0.26, 0.03, 0, 0.2], [0.5, 0.26, 0.03, 0, -0.2], [0.03, 0.26, 0.4, 0.25, 0], [0.03, 0.26, 0.4, -0.25, 0]]) box(b, w, h, dd, 0xc79a5e, px + 1.75, 0.14, pz + 0.3); }));
        W.seats.forEach((q, i) => { const h = item('saddle', q.id); h.position.set(-0.85 + i * 0.8, 0.49, 0); g.add(h); }); const c = catProp('tuxedo'); g.add(c.root); g.userData.c = c; return lay(g, x - 1.2, z - 1.6, 0.3); });
      if (g) { const c = g.userData.c, at = J('cat') === 'done' ? 4 : catAt, [x, y, z] = [[-1.9, 0, 0.5], [-0.85, 0.56, 0], [-0.05, 0.56, 0], [0.75, 0.56, 0], [1.75, 0.03, 0.3]][at], e = min(1, dt * 5); c.root.position.x += (x - c.root.position.x) * e; c.root.position.y += (y - c.root.position.y) * e; c.root.position.z += (z - c.root.position.z) * e; c.pose({ sit: 0, lie: at === 4 ? 1 : 0, pitch: 0, headDown: 0, headYaw: 0.5 * sin(T * 0.8), tail: 1 + 0.2 * sin(T * 2.4) }); } }
    if (race) raceNow(dt);
  }
  // The camp for the night, from when it is what comes next: they are there before you.
  const atCamp = k => k >= L.STEPS.indexOf(N.steps[1]) && k <= L.STEPS.indexOf(N.steps[2]) || night(0) && !(D && dist(D.ends, d.you().x, d.you().z) < 135) && !(home && dist(L.HOME.pile, d.you().x, d.you().z) < 135);
  const seat = who => ({ ...spot(CAMP.seats[who]), a: Math.atan2(-CAMP.seats[who][0], -CAMP.seats[who][1]) });
  function evening(dt, near, k) {
    const want = near(CAMP, 150), they = atCamp(k), mates = L.friends(H).filter(q => CAMP.seats[q]);
    beds(CAMP, 'n', want); if (N.leg === 1 && ready.on(H)) { const c = camp(state), own = they && want && c.bag && withYou('bed'), roof = withYou('shelter') && /tent|hot/.test(c.shelter); prop('tentyou', own && roof, () => lay(tent(0x6f8f4e, 0x566f3c), CAMP.x + ready.PITCH[0], CAMP.z + ready.PITCH[1], ready.PITCH[2])); prop('bedyou', own && !roof, () => lay(bedroll(0x6f8f4e), CAMP.x + ready.PITCH[0], CAMP.z + ready.PITCH[1], ready.PITCH[2])); }      // what you bought, put up with theirs
    const f = prop('fire', want, () => lay(hearth(), CAMP.x, CAMP.z)); if (f) { const flame = f.userData.lit; flame.scale.set(1 + 0.1 * sin(T * 11), 1 + 0.18 * sin(T * 9.1) + 0.1 * sin(T * 17), 1); flame.rotation.y = T * 1.7; }
    for (const [who, [x, z]] of Object.entries(CAMP.seats)) prop(`log${who}`, want, () => lay(logSeat(), CAMP.x + x, CAMP.z + z, Math.atan2(-x, -z)));
    mates.forEach((who, i) => { if (they && !(who === 'Arvid' && map === 'driftless')) stand(who, seat(who), dt, { sit: 1, seat: 0.46 }); const b = CAMP.bikes[i]; parked(`${who}c`, they && want, L.camped(H, who, N.leg).build, CAMP.x + b[0], CAMP.z + b[1], b[2]); });
    if (N.host && hosted()) stand(N.host, L.STEPS.indexOf(H.step) <= L.STEPS.indexOf(N.steps[2]) ? seat(N.host) : null, dt, { sit: 1, seat: 0.46 });
    if (night(0) && near(CAMP, 40)) { H.step = N.steps[1]; keep(); say(...N.hello, 4); act(folk.get(N.hello[0]), 'wave'); }
    if (roll) { const h = state.clock + dt * 2.6; if (h >= 20.4 || h < 5) { roll = 0; d.hour(20.4); } else d.hour(h); }
  }
  const beds = (C, key, want) => { C.tents.forEach(([x, z, a], i) => prop(`tent${key}${i}`, want, () => lay(tent([0xd98a3a, 0x3f7f86][i], [0xc0742a, 0x33686f][i]), C.x + x, C.z + z, a))); (C.beds ?? []).forEach(([x, z, a], i) => prop(`bed${key}${i}`, want, () => lay(bedroll([0xd98a3a, 0x3f7f86, 0x8d4a5e][i]), C.x + x, C.z + z, a))); };
  // The morning over the next island, and your friends in its town after the ride. at: 0 waking, 1 riding, 2 arrived.
  function morning(dt, near, at) {
    const C = D.camp, all = L.friends(H), k0 = L.STEPS.indexOf(H.step); beds(C, 'd', near(C, 150));
    if (D.mound) prop('mound', near(C, 420), () => lay(mound(C.x, C.z), C.x, C.z, 0)); woods?.leaving(D.camp.boat, at);
    if (at === 0) all.forEach((who, i) => { const [x, z] = C.stand[who], p = { x: C.x + x, z: C.z + z, a: -2 }; stand(who, p, dt); parked(`${who}m`, near(C, 130), H.lent === who ? H.mine : L.bikeOf(H, who).build, p.x - 1, p.z + 0.9, -1.4 + 0.2 * i); });
    else { for (const who of all) drop(`${who}m`); if (at === 1) for (const who of all) stand(who, null, dt); }
    const town = at === 2 && H.step !== 'road' && !(home && H.step !== 'end' && k0 > L.STEPS.indexOf('end')) && !(N && atCamp(L.STEPS.indexOf(H.step))); all.forEach((who, i) => { if (who === 'Arvid' && map === 'driftless') return; const [x, z] = D.there[i]; if (town) stand(who, { x, z, a: PI }, dt); parked(`${who}t`, town && !crew.has(who) && near(D.there[0], 130), L.bikeOf(H, who).build, x + 1, z + 1, 1.3 + 0.3 * i); });
  }
  // The fire's light on everything about it (sky.js), after the other fires there are.
  const glow = () => { if (props.has('fire')) alsoFire([CAMP.x, ground(CAMP.x, CAMP.z) + 0.7, CAMP.z, (0.3 + 2.3 * d.dark()) * (0.93 + 0.07 * sin(T * 13))]); };
  // While you pick, the view stands beside the bike, so that you see each thing go on. The card goes to the left of it.
  const seen = new THREE.PerspectiveCamera(), aim = new THREE.Vector3(), to = new THREE.Vector3(), q = new THREE.Quaternion(), turned = new THREE.Matrix4();
  let was = null;
  function eye(cam) {
    const on = view && (d.menuUp() || T < view.until); if (view && on && d.menuUp()) view.until = T + 1.6; if (view && !on) { was = view.at; view = null; }
    viewW += ((on ? 1 : 0) - viewW) * min(1, tick * 4.5); if (viewW < 0.01) return null;
    seen.copy(cam, false); const s = sin(bike.heading), c = cos(bike.heading), at = (r, f) => [bike.x - c * r + s * f, bike.z + s * r + c * f];      // r: to its right, f: ahead of it
    const [ex, ez] = at(2.9, 1.1), [ax, az] = at(0, -0.42), k = viewW * viewW * (3 - 2 * viewW); const A = view?.at ?? was; was = viewW < 0.02 && !view ? null : A;
    if (A) { to.set(A.ex, ground(A.ex, A.ez) + 1.5, A.ez); aim.set(A.x, A.y, A.z); } else { to.set(ex, max(bike.y, ground(ex, ez)) + 1.15, ez); aim.set(ax, bike.y + 0.68, az); }
    q.setFromRotationMatrix(turned.lookAt(to, aim, THREE.Object3D.DEFAULT_UP)); seen.position.lerp(to, k); seen.quaternion.slerp(q, k); seen.updateMatrixWorld(); return seen;
  }
  const look = (at = null) => { view = { until: T + 2, at }; };      // at: { x, y, z, ex, ez } something else to look at, and from where
  const fly = (g, e, t) => { const K = L.jobFor('kite'), x = K.at.x + 1.8 + 3 * e, z = K.at.z - 1.5 - 5 * e; g.position.set(x, ground(x, z) + 0.12 + 7 * e, z); g.scale.setScalar(1 + 0.6 * e); g.rotation.set(-1.5 * (1 - e) + 0.2 * sin(t * 3) * e, 0.4 + 0.9 * e, 0.25 * sin(t * 2.1) * e); };
  // The cutscenes (films.js). film(id, then): then comes when it is over, or skipped, or at once if there is none of that name here.
  const iceCream = () => flat(g => { put(g, new THREE.ConeGeometry(0.035, 0.13, 8), 0xd9a55a, 0, 0, 0, PI); put(g, new THREE.SphereGeometry(0.045, 8, 6), 0xf6d9de, 0, 0.09, 0); });
  const pieMesh = () => flat(g => { rod(g, 0.17, 0.12, 0.05, 0xb9b3a4, 0, 0, 0); rod(g, 0.165, 0.165, 0.035, 0xd9a14e, 0, 0.035, 0); rod(g, 0.11, 0.11, 0.01, 0x8d2433, 0, 0.055, 0); for (const i of [-1, 0, 1]) for (const t of [0, 1]) box(g, t ? 0.03 : 0.3, 0.012, t ? 0.3 : 0.03, 0xe6b566, t ? i * 0.08 : 0, 0.062, t ? 0 : i * 0.08); });
  const cast = createCast({ d, H, scene, props, folk, logSeat, fly, ridden, poseOf, junk, cone: iceCream, pie: pieMesh }), shows = films(cast, () => H, map); d.films(shows);
  const film = (id, then) => shows[id] ? d.film(id, then) : then?.();
  const lends = { cast, d: { ...d, bike }, film, flip, H, map, scene, prop, lay, stand, parked, drop, say, look, lookAt, keep, pay, folk, act, junk, put, box, rod, cakeMesh, joined, ridden, poseOf, fair, item, escort, apart, busy: () => !!down, hold: s => { if (view) view.until = T + s; },
    camped: who => atCamp(L.STEPS.indexOf(H.step)) && L.friends(H).includes(who) ? seat(who) : null, seat: () => ({ sit: 1, seat: 0.46 }) };
  const arriving = home ? createArriving({ ...lends, picked: () => picked(), filming: () => d.filming() }) : null;      // off the plane, and three on one bike (arrive.js)
  const dreaming = createDreaming({ ...lends, d: { ...d, bike }, flat });
  const boxes = createBoxes(lends);
  pals = createPals(lends); crew = createCrew({ ...lends, props, noteMesh });
  const creek = map === 'driftless' || map === 'strade' ? createCreek(lends) : null, woods = map === 'strade' || map === 'redwood' ? createWoods(lends) : null, glen = map === 'highland' ? createGlen(lends) : null, shed = home ? createShed(lends) : null, sea = map === 'redwood' || map === 'highland' ? createSea({ ...lends, noteMesh, arrived: end }) : null, corner = map === 'bridges' ? createCorner({ ...lends, flat }) : null;
  // Where this page begins: at the pile, or over Spindle Creek in the morning.
  // (every time until a frame is picked, and not only on a new save: a visit that was cut short, or the page getting itself afresh, would lose the opening. Finn, 2026-12-31.)
  if (home && H.step === 'frame') { d.putBike(-53, -121.4, 0); d.refit(); soon = H.air === 'in' ? picked : arriving.begin; }
  function picked() { film('pockets', () => { if (H.lost && !H.chip) { H.chip = 1; d.earn(CHIP, 'From Hank and Pinion’s pockets'); d.save(); } say('Hank', 'Pick a frame. I’ve picked four.', 8); act(folk.get('Hank'), 'wave'); }); }
  if (H.lent) d.refit();
  if (D && H.step === D.steps[1]) H.step = D.steps[0];
  if (D?.fly && H.step === D.steps[0]) { H.step = D.steps[1]; d.putBike(D.ends.x, D.ends.z, 0); soon = () => film('dawn', sea.arrive); }      // over the sea, on your way in
  if (corner && H.step === 'road') { const q = D.ends; d.putBike(q.x, q.z, 0.5); soon = () => { const way = joined(D.way.slice(-2)); corner.begin(way, L.friends(H).slice(0, 2).map((who, i) => ({ who, b: poseOf(), l: { r: { u: way.long - 2 - 4 * i } }, g: (g => (scene.add(g), g))(fuse(buildBike(L.bikeOf(H, who).build, { rider: true, who: L.FOLK[who], lite: true }), true)) }))); }; }
  let off = false;      // you have pedaled: until then, on these hilltop mornings, a hand on each lever
  if (D && H.step === D.steps[0]) { const s = D.camp.start; d.putBike(s.x, s.z, s.heading); soon = () => film('dawn', () => { if (D.mound || D.over) { view.until = T + (D.over ? 6 : 4); viewW = 1; } }); if (D.mound) { look({ x: s.x - 8, y: ground(s.x, s.z) + 1.5, z: s.z, ex: s.x + 6.5, ez: s.z + 0.6 }); view.until = T + 9; view.first = true; viewW = 1; } if (D.over) { look(D.over); view.until = T + 9; view.first = true; viewW = 1; } }      // out of the dark, until you ride
  sessionStorage.removeItem('altbike.hurry');
  return { still: () => !!view || dreaming.on() || H.step === 'frame' || H.step === 'pile', chapter: () => chapter(state, legOf(L.STEPS, H.step)), airy: () => cast.airy, dreaming: dreaming.top, as: dreaming.as, dream: dreaming, over: (renderer, dt) => shelf.over(renderer, dt), holding: going => !(off ||= going) && !!D && H.step === D.steps[0], lap: () => lap, ride: () => down, corner, how: using => lap ? lapped.how(lap.s, hyp(bike.vx, bike.vz), using) : arriving?.how(hyp(bike.vx, bike.vz), using) ?? pals.how(using), pals, creek, rang() { creek?.rang(); woods?.rang(); }, woods, glen, shed, sea, crew, arriving, here, frame, glow, eye, goal: () => dreaming.on() || corner?.now()?.best > 15 ? { goal: '', progress: '', target: null } : race ? { goal: `Beat Mr. Purcell to the river`, progress: '', target: race.j.to } : lap ? { goal: 'Round the block with Hank and Pinion', progress: '', target: (p => ({ x: p.x, z: p.z }))(lap.ride.all[0].l) } : sea?.goal() ?? L.goal(state, map), missions: () => L.missions(state, map), quiet, finds, lent: () => H.lent, H, state };
}
