// What chapter seven of Second Best Day Ever is made with, beside statues.js: players on bikes who ride where you rode and hop where you hopped, a talk typed with
// a friend on the laptop, the little coming and going of goals, rings on water, a lantern, and his own figure as the game has him dressed.
import * as THREE from 'three';
import { buildBike, poseBike, fuse } from '../bikeMesh.js';
import { nameTag, CITY } from './cast.js';
import { solid, B, C, dice } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
export const JULY = 4.5, JANUARY = 10.2, EVENING = 19.05;   // the one evening he ever made, in July: the sun a hand above the lake (it is down at half past seven by the game's sky)

// Where the chapter is, by what each place is for: the story's own island has them all, and The Big Ring stands in with somewhere near enough to try them.
export function places(P) {
  const near = (p, x, z) => ({ ...p, x: p.x + x, z: p.z + z });
  return { square: P.square ?? near(P.kendama, 0, 14), bench: P.bench ?? near(P.kendama, 24, 10), station: P.station ?? near(P.kendama, -14, 22), course: P.course ?? P.disc, library: P.library ?? near(P.bird, 6, -12), mill: P.mill ?? near(P.pond, -20, -16),
    quay: P.quay ?? P.pond, light: P.light ?? P.fire, sundown: P.sundown ?? P.fire, lanterns: P.lanterns ?? P.morning, dock: P.lake ?? near(P.pond, 0, -26), boat: P.boathouse ?? near(P.pond, -30, -40), tophut: P.tophut ?? P.launch, landing: P.landing ?? P.sandwich, shack: P.shack ?? P.fire };
}
export const mine = D => ({ kit: D.state.kit ?? D.HIS.kit, look: D.state.look ?? D.HIS.look });   // as he is dressed in the game just now

// ---- The line at the top. The chapter's own thing to do, and a small job over it while you are at one. ----
export function goals(D) {
  let main = null, job = null;
  const show = () => { const g = job ?? main; g ? D.goal(...g) : D.goal(null); };
  return { main(...g) { main = g[0] ? g : null; show(); }, job(...g) { job = g[0] ? g : null; show(); }, again: show, get busy() { return !!job; } };
}

// ---- A player on a bike ----
// lift: how far off the ground (or, below nought, under the water). follow(trail, back): along the way you came, that many metres behind.
export function rider(D, who, { parts = CITY[0], tag = who.name } = {}) {
  const R = D.cyclist(who, parts), p = R.pose; let y = 0, nose = 0; R.lift = 0; R.nose = 0;
  Object.defineProperty(p, 'y', { get: () => y + R.lift, set: v => { y = v; } }); Object.defineProperty(p, 'pitch', { get: () => nose + R.nose, set: v => { nose = v; } });
  R.want = { get x() { return R.x; }, get z() { return R.z; }, get y() { return y; }, get face() { return R.heading; } };
  if (tag) { R.label = nameTag(tag); R.label.position.y = 2.06; R.g.add(R.label); }
  R.set = (x, z, h) => { R.go([[x, z], [x + Math.sin(h) * 0.02, z + Math.cos(h) * 0.02]]); R.heading = h; R.v = 0; R.line = null; Object.assign(p, { x, z, y: D.height(x, z), heading: h, foot: 1, pitch: 0, lean: 0.05, steer: 0.1 }); R.x = x; R.z = z; poseBike(R.g, p, false, 0.016); };
  R.follow = (T, back) => { R.trail = T; R.back = back; R.line = T.at; R.s = clamp(T.at.length - 1 - back / 0.8, 0, 1e9); R.top = 9; R.loop = false;
    const step = R.step; R.step = dt => {
      if (R.line === T.at) { if (T.at.length < 2) return; R.len = T.at.length - 1; }   // you were put somewhere else, and the way starts again: they wait for it
      if (R.trail) { R.len = Math.max(1, R.trail.at.length - 1); const gap = (R.len - R.s) * 0.8; R.top = clamp((gap - R.back) * 0.9 + D.speed(), 0, 11); R.hold = gap < R.back * 0.7;
        const h = R.trail.hops[Math.round(R.s)]; if (h && !R.up) { R.up = h; R.air = 0; } }
      if (R.up) { R.air += dt; const k = R.air / 0.5; R.lift = R.up * 4 * Math.max(0, k * (1 - k)); if (k >= 1) { R.up = 0; R.lift = 0; } }
      step(dt);
    }; };
  R.hop = function* (h = 0.4, secs = 0.46) { for (let t = 0; t < secs;) { t += yield; const k = Math.min(1, t / secs); R.lift = h * 4 * k * (1 - k); if (R.line === null) poseBike(R.g, p, false, 0.016); } R.lift = 0; if (R.line === null) poseBike(R.g, p, false, 0.016); };
  return R;
}
// Where you have been, a point every 0.8 m, and where you hopped. hop: called each time you leave the ground by yourself.
export function trail(D, { hop = null } = {}) {
  const T = { at: [], hops: {}, on: true }, me = () => D.me(); let up = 0, v = 0; const q0 = me(); T.at.push([q0.x, q0.z]);
  D.speed = () => v;
  D.S.par((function* () { let was = { x: q0.x, z: q0.z }; for (;;) {
    const dt = yield, q = me(); if (!T.on) continue;
    v += (Math.hypot(q.x - was.x, q.z - was.z) / dt - v) * Math.min(1, dt * 4); was = { x: q.x, z: q.z };
    let a = T.at.at(-1), d = Math.hypot(q.x - a[0], q.z - a[1]); if (d > 12) { T.at.length = 0; T.at.push([q.x, q.z]); continue; }
    for (; d >= 0.8; d -= 0.8) { a = [a[0] + (q.x - a[0]) / d * 0.8, a[1] + (q.z - a[1]) / d * 0.8]; T.at.push(a); }
    const h = q.y - D.height(q.x, q.z); if (h > 0.16 && !up) { up = 1; T.hops[T.at.length - 1] = 0.32; hop?.(); } else if (h < 0.06) up = 0; } })());
  return T;
}
// A bike left leaning on its stand.
export function parked(D, parts, x, z, heading) {
  const g = fuse(buildBike(parts, { lite: true, rider: false }), true); D.S.add(g);
  poseBike(g, { wheelie: 0, nose: 0, stand: 0, grounded: true, walking: false, skid: false, backing: false, drift: 0, table: 0, steer: 0.35, crank: 0.4, foot: 0, pitch: 0, lean: 0.1, x, y: D.height(x, z), z, heading, vx: 0, vz: 0, onStand: true }, false, 0.016);
  return g;
}

// ---- The water closing over something ----
export function rings(S, level) {
  const geo = new THREE.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2), list = [];
  S.par((function* () { for (;;) { const dt = yield; for (const o of list) { o.t += dt; const s = 0.15 + o.t * 1.1 * o.big; o.m.scale.set(s, 1, s); o.m.material.opacity = Math.max(0, 0.6 - o.t * 0.22 / o.big); } } })());
  return (x, z, big = 1) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); m.position.set(x, level + 0.03, z); S.add(m); list.push({ m, t: 0, big }); };
}

// ---- A lantern: tin, four panes, a candle. lit(0 to 1) ----
export function lantern({ color = 0x2f3b38 } = {}) {
  const root = new THREE.Group(), out = [[B(0.17, 0.02, 0.17), color, 0, 0.01, 0], [new THREE.ConeGeometry(0.135, 0.09, 4).rotateY(Math.PI / 4), color, 0, 0.285, 0], [C(0.022, 0.03, 0.04, 8), color, 0, 0.335, 0], [new THREE.TorusGeometry(0.05, 0.006, 5, 14), color, 0, 0.39, 0], [C(0.02, 0.022, 0.09, 8), 0xf4ecd8, 0, 0.065, 0]];
  for (const x of [-1, 1]) for (const z of [-1, 1]) out.push([B(0.014, 0.23, 0.014), color, x * 0.075, 0.13, z * 0.075]);
  const glass = new THREE.Mesh(B(0.138, 0.2, 0.138), new THREE.MeshBasicMaterial({ color: 0xffc56b, transparent: true, opacity: 0.1, depthWrite: false })); glass.position.y = 0.13;
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 6).translate(0, 0.025, 0), new THREE.MeshBasicMaterial({ color: 0xfff0b8 })); flame.position.y = 0.112;
  root.add(solid(out), glass, flame); const L = { root, k: 0, lit(k) { L.k = k; flame.visible = k > 0.05; flame.scale.setScalar(0.4 + 0.6 * k); glass.material.opacity = 0.08 + 0.72 * k; } }; L.lit(0); return L;
}
// A post with an arm for one to hang from, top of the hook at (0.34, 1.93, 0).
export const crook = () => { const wood = 0x6b4c33; return solid([[C(0.035, 0.05, 2.1, 7), wood, 0, 1.0, 0], [C(0.022, 0.028, 0.46, 6), wood, 0.17, 2.02, 0, 0, 0, Math.PI / 2 - 0.1], [C(0.014, 0.014, 0.32, 5), wood, 0.13, 1.88, 0, 0, 0, 0.9], [C(0.005, 0.005, 0.1, 5), 0x2b2d30, 0.34, 1.98, 0]]); };

// ---- The laptop, a talk with a friend on it. draw() takes over the screen's own, so home.js can type on it. ----
// said: [{ his, text, link }]; typing: what he has in the box; dots: the friend is writing; card: { t } the thing itself being played, so many seconds of it.
export function talk(l) {
  const { canvas, ctx: x, texture } = l.screen, W = canvas.width, H = canvas.height, r = dice(5), T = { said: [], dots: 0, card: null, read: '' };
  const wrap = (t, w) => { const o = []; let s = ''; for (const p of t.split(/(?<= )/)) { if (s && x.measureText(s + p).width > w) { o.push(s); s = ''; } s += p; } o.push(s); return o; };
  const bubble = (m, y, dry) => {
    x.font = '500 36px system-ui, sans-serif'; const ls = wrap(m.text, 560), w = Math.max(...ls.map(q => x.measureText(q).width), m.link ? 440 : 0) + 56, h = ls.length * 46 + 28 + (m.link ? 92 : 0); if (dry) return h;
    const X = m.his ? W - 44 - w : 44; x.fillStyle = m.his ? '#3d6fd6' : '#33373f'; x.beginPath(); x.roundRect(X, y, w, h, 28); x.fill(); x.fillStyle = '#fff'; ls.forEach((q, i) => x.fillText(q, X + 28, y + 48 + i * 46));
    if (m.link) { const Y = y + 24 + ls.length * 46; x.fillStyle = '#ffffff22'; x.beginPath(); x.roundRect(X + 16, Y, w - 32, 80, 18); x.fill(); x.fillStyle = '#8fd07a'; x.beginPath(); x.roundRect(X + 28, Y + 12, 56, 56, 12); x.fill(); x.fillStyle = '#4a9a45'; x.beginPath(); x.moveTo(X + 30, Y + 66); x.lineTo(X + 52, Y + 30); x.lineTo(X + 82, Y + 66); x.fill(); x.fillStyle = '#fff'; x.font = '600 30px system-ui, sans-serif'; x.fillText('the bike thing', X + 102, Y + 50); }
    return h;
  };
  T.draw = ({ typing = null, cursor = true } = {}) => {
    x.textBaseline = 'alphabetic'; x.fillStyle = '#1b1d22'; x.fillRect(0, 0, W, H);
    let y = H - (typing != null ? 118 : 40); if (T.read) { x.font = '400 24px system-ui, sans-serif'; x.fillStyle = '#8b919c'; x.textAlign = 'right'; x.fillText(T.read, W - 52, y); x.textAlign = 'left'; y -= 40; }
    if (T.dots) { y -= 66; x.fillStyle = '#33373f'; x.beginPath(); x.roundRect(44, y, 128, 62, 30); x.fill(); for (let i = 0; i < 3; i++) { x.globalAlpha = 0.35 + 0.65 * Math.max(0, Math.sin(T.dots * 6 - i * 0.9)); x.fillStyle = '#e6e8ec'; x.beginPath(); x.arc(78 + i * 30, y + 31, 9, 0, 7); x.fill(); } x.globalAlpha = 1; y -= 16; }
    for (let i = T.said.length - 1; i >= 0 && y > 60; i--) { y -= bubble(T.said[i], 0, true); bubble(T.said[i], y); y -= 16; }
    // Who it is: a picture of a canoe. No name.
    x.fillStyle = '#262930'; x.fillRect(0, 0, W, 92); x.fillStyle = '#6fa6dc'; x.beginPath(); x.arc(78, 46, 32, 0, 7); x.fill(); x.save(); x.clip(); x.fillStyle = '#2f6f8f'; x.fillRect(40, 48, 80, 40); x.fillStyle = '#c9472f'; x.beginPath(); x.moveTo(52, 44); x.quadraticCurveTo(78, 66, 104, 44); x.quadraticCurveTo(78, 50, 52, 44); x.fill(); x.restore();
    if (T.card) { const s = Math.floor(T.card.t), w = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; x.font = '600 30px system-ui, sans-serif'; const k = T.card.on ? '#8fd07a' : '#8b919c'; x.fillStyle = k; x.beginPath(); x.arc(148, 46, 9, 0, 7); x.fill(); x.fillText(`the bike thing   ${w}`, 172, 57); }
    if (typing != null) { x.fillStyle = '#2a2d34'; x.beginPath(); x.roundRect(30, H - 92, W - 60, 68, 34); x.fill(); x.font = '500 34px system-ui, sans-serif'; let t = typing; while (x.measureText(t).width > W - 160) t = t.slice(1); x.fillStyle = '#f7f1e3'; x.fillText(t, 62, H - 46); if (cursor) x.fillRect(66 + x.measureText(t).width, H - 76, 4, 38); }
    texture.needsUpdate = true;
  };
  l.screen.draw = T.draw; T.draw(); return T;
}
// The game itself on the laptop, as it was a moment ago: a picture of the world from D.shoot, drawn on the screen.
export function* snap(D) { let url = null; D.shoot = u => { url = u; }; for (let i = 0; i < 20 && !url; i++) yield; return url; }
export function* onScreen(l, url) {
  if (!url) return; const im = new Image(); let ok = false; im.onload = () => { ok = true; }; im.onerror = () => { ok = null; }; im.src = url; for (let i = 0; i < 90 && ok === false; i++) yield; if (!ok) return;
  const { canvas: c, ctx: x, texture } = l.screen, k = Math.max(c.width / im.width, c.height / im.height); x.drawImage(im, (c.width - im.width * k) / 2, (c.height - im.height * k) / 2, im.width * k, im.height * k); texture.needsUpdate = true;
}
