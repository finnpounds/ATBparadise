// The lot behind the Rialto on a clear summer night: a bedsheet the size of a wall, a projector on a card table, the town coming round the side of the
// building with folding chairs, and the film (filmnight.js what is in it, filmpaper.js how it looks). A few chairs are left empty, and one is yours.
//
//   const movie = createFilmNight({ scene, world, town, state, seats, album, map, say })
//   movie.frame(dt, w)    each frame. w: { year, hour, sky, raining, snowing, eye, you, sound, date, look }
//   movie.on(false)       there is no such thing (real life, or a chapter that needs the wall); true again when the game is yours
//
// Built the first time it is wanted; nothing is made, drawn or counted on any other night. The film waits for you: it starts when it is dark and
// you are somewhere you could see it from. Twelve pictures a second, and only while the sheet is near enough to look at.
import * as THREE from 'three';
import { Kit, rgb, WOOD, IRON, MODES } from './homeMesh.js';
import { person, live, act } from './peopleMesh.js';
import { someone } from './apparel.js';
import { evening, script, at, LENGTH } from './filmnight.js';
import { paint, blank, W, H, FPS } from './filmpaper.js';
import { SR } from './radiomusic.js';

const WIDE = 8.6, TALL = WIDE * H / W, LOW = 2.55, NEAR = 85, SEES = 45, FRONT = 24;      // the sheet, how near it is drawn and watched, and how far round the front: from the square there is only the wall of the Rialto to see
const LOUD = 0.4;                                                        // the piano, sat among the chairs: about -39 dBFS (not heard by ear)
const SEAT = 0.44;
// Metres from the middle of the back wall: to the right as you stand with your back to it, and out from it. Everybody comes and goes by the alley.
const ALLEY = [[8.6, -9.5], [8.6, 2.5]];
const FOLK = [[-2.9, 7.6, 41], [-1.75, 7.5, 52], [2.3, 7.7, 63], [-0.55, 9.6, 34], [0.6, 9.7, 75], [3.4, 9.5, 46], [-3.6, 11.4, 57], [2.0, 11.6, 68]], SPARE = [[0.75, 7.55], [-2.2, 9.6], [-1.0, 11.5]];
const AFTER = ['That was a good one.', 'I liked the part with the bicycle.', 'Was that today? It looked like today.', 'My chair is stuck to me.', 'I have seen that cloud.', 'Same time tomorrow, if it is clear.'];

const chairKit = () => {
  const k = new Kit(12), c = 0xa8794c, legs = 0x5d4630;
  for (const e of [-1, 1]) { k.bar([e * 0.2, 0, 0.21], [e * 0.2, 0.86, -0.24], 0.028, legs, true); k.bar([e * 0.17, 0, -0.22], [e * 0.17, SEAT, 0.18], 0.026, legs, true); }
  for (let i = 0; i < 5; i++) k.box(0.4, 0.016, 0.066, rgb(c, 0.9 + k.r() * 0.2), 0, SEAT, -0.15 + i * 0.08);
  for (let i = 0; i < 2; i++) k.at(0, 0.69 + i * 0.1, -0.165 - i * 0.052, 0, () => k.box(0.42, 0.075, 0.014, rgb(c, 0.92 + k.r() * 0.2), 0, 0, 0.012), -0.48);
  k.box(0.34, 0.02, 0.02, legs, 0, 0.14, -0.1); return k;
};
// The table, the projector on it, the rope the sheet hangs by, a loudspeaker in a box, two poles and a string of small lights that go down when it starts.
function things() {
  const k = new Kit(21), top = LOW + TALL;
  k.bar([-WIDE / 2 - 0.7, top + 0.32, 0.16], [WIDE / 2 + 0.7, top + 0.32, 0.16], 0.022, 0xcdbf9f);
  for (let i = 0; i <= 12; i++) { const x = -WIDE / 2 + 0.08 + i * (WIDE - 0.16) / 12; k.box(0.035, 0.13, 0.05, 0xc99f68, x, top + 0.03, 0.27); k.bar([x, top + 0.06, 0.26], [x, top + 0.33, 0.16], 0.01, 0xcdbf9f); }
  for (const e of [-1, 1]) { k.box(0.13, 0.05, 0.13, IRON, e * (WIDE / 2 + 0.7), top + 0.32, 0.09); k.bar([e * (WIDE / 2 - 0.06), LOW + 0.05, 0.28], [e * (WIDE / 2 + 0.35), 0.5, 0.2], 0.012, 0xcdbf9f); k.box(0.3, 0.42, 0.26, 0x8a8478, e * (WIDE / 2 + 0.42), 0.21, 0.26); }
  k.at(-3.3, 0, 0.75, 0.12, () => { k.box(0.62, 0.8, 0.44, 0x5c3f2b, 0, 0.42, 0); k.box(0.52, 0.68, 0.01, 0xb59f78, 0, 0.42, 0.226); for (let i = 0; i < 7; i++) k.box(0.5, 0.012, 0.008, 0x6d5a3e, 0, 0.14 + i * 0.09, 0.234); k.box(0.66, 0.04, 0.48, 0x44301f, 0, 0.83, 0); });
  k.at(0.35, 0, 13.4, 0.04, () => {                         // the table and what is on it
    k.box(0.95, 0.035, 0.7, 0x7b5a3b, 0, 0.98, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.bar([a * 0.42, 0, b * 0.3], [a * 0.38, 0.97, b * 0.27], 0.035, WOOD, true);
    k.box(0.26, 0.3, 0.42, 0x4a5552, 0, 1.17, 0.02); k.box(0.2, 0.1, 0.3, 0x3c4543, 0, 1.36, 0.05); k.rod([0, 1.2, -0.19], [0, 1.225, -0.4], 0.05, 0.062, 10, 0x8d8f8c);
    for (let i = 0; i < 4; i++) k.box(0.012, 0.05, 0.18, 0x20262a, 0.131, 1.12 + i * 0.06, 0.04);
    k.bar([-0.02, 1.4, -0.12], [-0.02, 1.72, -0.2], 0.03, 0x4a5552, true); k.bar([-0.02, 1.28, 0.22], [-0.02, 1.42, 0.46], 0.03, 0x4a5552, true);
    k.box(0.28, 0.035, 0.28, 0xb8b2a0, 0.34, 1.015, 0.18); k.box(0.27, 0.035, 0.27, 0x9a9688, 0.35, 1.05, 0.17); k.box(0.1, 0.13, 0.1, 0xcf5a3f, -0.37, 1.06, -0.2);
    k.lamp(0, 1.31, 0.245, { size: 0.05, tall: 0.03, reach: 1.7, power: 0.8, hang: false, id: 'gate' });
  });
  const P = [[-6.3, 13.6], [6.3, 12.9]], tops = [[-4.9, 7.55, 0.15], [-6.3, 3.5, 13.6], [6.3, 3.5, 12.9], [4.9, 7.55, 0.15]];
  for (const [x, z] of P) { k.rod([x, -0.2, z], [x, 3.6, z], 0.05, 0.035, 5, 0x6f553a); k.box(0.34, 0.12, 0.34, 0x8a8478, x, 0.05, z); }
  for (const s of [0, 2]) { const a = tops[s], b = tops[s + 1], n = 12, q = i => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 2.9 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; };
    for (let i = 0; i < n; i++) { k.bar(q(i), q(i + 1), 0.012, 0x2a2a2a); if (i) { const [x, y, z] = q(i); k.lamp(x, y - 0.07, z, { size: 0.045, tall: 0.06, reach: 1.1, power: 0.35, color: [1, 0.62, 0.26], hang: false, id: 'string' }); } } }
  return k;
}
const cutout = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const board = () => {                                      // at the mouth of the alley, chalked
  const g = new THREE.Group(), k = new Kit(6); for (const e of [-1, 1]) k.at(0, 0, e * 0.17, e > 0 ? 0 : Math.PI, () => { k.box(0.62, 0.92, 0.03, 0x6b4a30, 0, 0.5, 0); k.box(0.52, 0.76, 0.006, 0x2b3331, 0, 0.53, 0.018); }, -0.2);
  g.add(k.build());
  const t = cutout(256, 374, c => { c.fillStyle = '#2b3331'; c.fillRect(0, 0, 256, 374); c.fillStyle = '#efe6d2'; c.textAlign = 'center'; c.font = 'italic 600 50px Georgia, serif'; c.fillText('Film', 128, 84); c.font = 'italic 32px Georgia, serif'; c.fillText('out back', 128, 130); c.fillText('when it is dark', 128, 172); c.fillStyle = '#e6b04a'; c.font = 'italic 27px Georgia, serif'; c.fillText('Bring a chair.', 128, 250); c.fillText('Or don’t.', 128, 286); c.strokeStyle = '#efe6d2'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(88, 326); c.lineTo(160, 326); c.lineTo(150, 316); c.moveTo(160, 326); c.lineTo(150, 336); c.stroke(); });
  for (const e of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.73), new THREE.MeshLambertMaterial({ map: t })), f = new THREE.Group(); m.position.set(0, 0.53, 0.024); const tip = new THREE.Group(); tip.rotation.x = -0.2; tip.position.z = 0.17; tip.add(m); f.rotation.y = e; f.add(tip); g.add(f); }
  return g;
};

export function createFilmNight({ scene, world, town, state, seats = [], album, map, say }) {
  const h = [...(town?.houses.values() ?? [])].find(q => q.b.sign === 'The Rialto'); if (!h) return null;
  const [fx, fz] = h.b.face, deep = (Math.abs(fx) > 0.5 ? h.b.w : h.b.d) / 2, yaw = Math.atan2(-fx, -fz), c = Math.cos(yaw), s = Math.sin(yaw), ox = h.b.x - fx * deep, oz = h.b.z - fz * deep;
  const out = (x, z) => [ox + x * c + z * s, oz - x * s + z * c], ground = (x, z) => world.height(x, z, false), mid = out(0, 8), front = Math.atan2(fx, fz);      // the way you look, sat down
  let all = null, sign = null, g = null, sheet, pic, ctx, glow, lens, kit, chairs, folk = [], mine = [], air = true, made = false;
  let film = null, t = 0, reel = 0, shown = -1, pics = new Map(), state_ = null, wait = 0, dim = 1, dimmed = -1, gone = 0, ear = null, src = null, music = null, level = 0, said = false, asked = false, drew = '', wasHere = false;

  function build() {
    made = true; all = new THREE.Group(); g = new THREE.Group(); const y = ground(...out(0, 6)); g.position.set(ox, y, oz); g.rotation.y = yaw; all.add(g);
    kit = things().build(); g.add(kit);
    const b = sign = board(), [bx, bz] = out(7.4, -deep * 2 - 1.1); b.position.set(bx, ground(bx, bz), bz); b.rotation.y = front + 0.35; scene.add(b);
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; ctx = canvas.getContext('2d'); pic = new THREE.CanvasTexture(canvas); pic.colorSpace = THREE.SRGBColorSpace; pic.generateMipmaps = false; pic.minFilter = THREE.LinearFilter;
    const cloth = new THREE.PlaneGeometry(WIDE, TALL, 28, 10); sheet = new THREE.Mesh(cloth, new THREE.MeshBasicMaterial({ map: pic, toneMapped: false })); sheet.position.set(0, LOW + TALL / 2, 0.3); g.add(sheet);
    // What the sheet throws back: on the bricks round it and the grass before it. One mesh, added to what is there.
    const soft = cutout(128, 128, q => { const r = q.createRadialGradient(64, 64, 6, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); });
    const flat = (pts, uv) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return q; };
    const X = 8.5, Z = 14, halo = [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]].map(([a, b]) => [a * 5.45, b * 8.15]);      // no wider than the wall
    glow = new THREE.Mesh(flat([-X, 0.07, 0.4, -X, 0.07, Z, X, 0.07, Z, -X, 0.07, 0.4, X, 0.07, Z, X, 0.07, 0.4, ...halo.flatMap(([a, b]) => [a, b, 0.14])], [0, 0.42, 0, 0, 1, 0, 0, 0.42, 1, 0, 1, 0.42, ...halo.flatMap(([a, b]) => [0.5 + a / 15, 0.5 + (b - LOW - TALL / 2) / 10.6])]), new THREE.MeshBasicMaterial({ map: soft, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); glow.renderOrder = 3; g.add(glow);
    lens = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xfff0cf })); lens.position.set(0.36, 1.235, 12.96); lens.scale.setScalar(0.5); g.add(lens);
    const ck = chairKit().build(), cm = ck.userData.mesh; chairs = new THREE.InstancedMesh(cm.geometry, cm.material, FOLK.length + SPARE.length); chairs.castShadow = chairs.receiveShadow = true; chairs.frustumCulled = false; all.add(chairs);
    folk = FOLK.map(([x, z, n], i) => { const me = person(someone(n)), way = [...ALLEY, [x + 0.55 * (x < 2 ? 1 : -1), z + 0.75]]; all.add(me); return { me, i, x, z, way, phase: 'away', wait: i * 4.5 + (i % 3) * 1.6, d: 0, k: 0, pace: 1.05 + 0.07 * (i % 4) }; });
    mine = SPARE.map(([x, z]) => { const [wx, wz] = out(x, z); return { x: wx, z: wz, a: front, n: 'the picture show' }; });
    scene.add(all);
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), V = new THREE.Vector3();
  const chairAt = (i, x, y, z, a, open, show = true) => chairs.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, a, 0)), S.set(show ? 1 : 0, show ? 1 : 0, show ? 0.12 + 0.88 * open : 0)));
  const sat = yes => { for (const b of mine) { const i = seats.indexOf(b); if (yes && i < 0) seats.push(b); else if (!yes && i >= 0) seats.splice(i, 1); } };
  // One of the town: along the way with a chair under an arm, puts it up, sits; and later folds it and goes home the same way.
  function step(p, dt, here, leaving) {
    const [sx, sz] = out(p.x, p.z), way = p.way, screen = out(0, 0), len = way.slice(1).map((q, i) => Math.hypot(q[0] - way[i][0], q[1] - way[i][1])), total = len[0] + len[1], along = d => { let i = 0; while (i < len.length - 1 && d > len[i]) d -= len[i++]; const u = Math.min(1, d / len[i]), a = way[i], b = way[i + 1]; return { at: out(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u), to: out(...b), from: out(...a) }; };
    let face = front, sit = 0, open = 1, at_ = [sx, sz], hide = false, cx = sx, cz = sz, ca = front, cy = 0, look = [screen[0], g.position.y + LOW + TALL / 2, screen[1]];
    if (p.phase === 'away') { hide = true; if (!leaving) { if (!here) { p.phase = 'sat'; p.k = 1; } else if ((p.wait -= dt) <= 0) { p.phase = 'come'; p.d = 0; } } }
    else if (p.phase === 'come' || p.phase === 'go') {
      p.d += p.pace * (p.phase === 'come' ? 1 : -1.05) * dt; if (p.phase === 'come' && p.d >= total) { p.d = total; p.phase = 'open'; p.k = 0; } if (p.phase === 'go' && (p.d <= 0 || !here)) { p.phase = 'away'; p.wait = 1e9; }
      const q = along(Math.max(0, p.d)); at_ = q.at; const e = p.phase === 'go' ? q.from : q.to; face = p.phase === 'open' ? front : Math.atan2(e[0] - at_[0], e[1] - at_[1]); look = null; open = 0;
      cx = at_[0] + Math.cos(face) * 0.34; cz = at_[1] - Math.sin(face) * 0.34; ca = face + Math.PI / 2; cy = 0.32;
    } else if (p.phase === 'open' || p.phase === 'fold') {      // stood behind it, setting it down and pulling it open
      p.k = Math.min(1, p.k + dt / 1.5); const u = p.phase === 'open' ? p.k : 1 - p.k, e = u * u * (3 - 2 * u); at_ = along(total).at; const f = Math.atan2(sx - at_[0], sz - at_[1]); face = f; look = [sx, g.position.y + 0.3, sz];
      const l = Math.min(1, u * 2.2), hx = at_[0] + Math.cos(f) * 0.34, hz = at_[1] - Math.sin(f) * 0.34; cx = hx + (sx - hx) * l; cz = hz + (sz - hz) * l; cy = 0.32 * (1 - l); ca = f + Math.PI / 2 + (front - f - Math.PI / 2) * l; open = Math.max(0, (u - 0.4) / 0.6); if (e >= 1 && p.phase === 'open') { p.phase = 'round'; p.k = 0; } if (p.k >= 1 && p.phase === 'fold') { p.phase = 'go'; p.d = total; }
    } else if (p.phase === 'round' || p.phase === 'up') {       // round the side of it to the front, and back again after
      p.k = Math.min(1, p.k + dt / 1.7); const u = p.phase === 'round' ? p.k : 1 - p.k, a = along(total).at, side = p.x < 2 ? 1 : -1, m = out(p.x + 0.62 * side, p.z - 0.15), f = out(p.x, p.z - 0.34), v = u < 0.5 ? u * 2 : u * 2 - 1, A = u < 0.5 ? a : m, B = u < 0.5 ? m : f;
      at_ = [A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v]; const w = p.phase === 'round' ? 1 : -1; face = u > 0.85 ? front : Math.atan2((B[0] - A[0]) * w, (B[1] - A[1]) * w); if (p.k >= 1) { p.phase = p.phase === 'round' ? 'sat' : 'fold'; p.k = 0; }
    } else { sit = 1; at_ = out(p.x, p.z - 0.02); if (leaving && (p.wait2 = (p.wait2 ?? 1 + p.i * 1.7) - dt) <= 0) { p.wait2 = undefined; if (!here) { p.phase = 'away'; p.wait = 1e9; } else { p.phase = 'up'; p.k = 0; } } }
    if (sit === 0 && p.phase === 'sat') at_ = out(p.x, p.z - 0.3);
    p.me.visible = !hide && here; chairAt(p.i, cx, g.position.y + cy, cz, ca, open, !hide);
    if (p.me.visible) live(p.me, dt, { x: at_[0], y: g.position.y, z: at_[1], face, look, sit, seat: SEAT + 0.02, feet: [0, 0.46], rest: 0 });
  }
  // ---- The film ----
  async function load(reel_, w) {
    const ids = reel_ ? [] : (state.page?.photos ?? []).map(p => p[0]), got = new Map();
    await Promise.all(ids.slice(-12).map(async id => { try { const p = await album?.get(id); if (p?.blob) got.set(id, await createImageBitmap(p.blob, { resizeWidth: 720, resizeQuality: 'medium' })); } catch { /* deleted since, or this browser keeps no pictures */ } }));
    for (const b of pics.values()) b.close?.(); pics = got;
    film = script(state, { map, photos: [...got.keys()], words: { date: w.date }, reel: reel_ }); t = 0; asked = false;
  }
  function draw(w, live_) {
    const n = Math.floor(t * FPS), key = film ? `f${n}` : `b${live_ ? n % 3 : 0}${state_}`; if (key === drew) return; drew = key; ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (film) { const shot = at(film, t); paint(ctx, shot, t - shot.from, { photo: pics.get(shot.photo), look: w.look }); } else if (live_) blank(ctx, t, reel ? 'There is a short one after this.' : ''); else { ctx.fillStyle = '#4b5060'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(40,30,25,.10)'; for (const x of [W / 3, 2 * W / 3]) ctx.fillRect(x - 1, 0, 2, H);                // three sheets, sewn together
    pic.needsUpdate = true;
  }
  // The piano, and the projector's small clatter under it.
  function hear(dt, w, near_) {
    if (!ear && near_ > 0 && film && w.sound) { const l = w.sound.line?.(); if (l) { const { ctx: a, to } = l, gain = a.createGain(), low = a.createBiquadFilter(), n = a.createBuffer(1, a.sampleRate / 2, a.sampleRate), d = n.getChannelData(0); gain.gain.value = 0; low.type = 'lowpass'; low.frequency.value = 5200; low.connect(gain).connect(to);
      for (let i = 0; i < 12; i++) for (let j = 0; j < 420; j++) d[Math.floor(i * d.length / 12) + j] += (Math.random() * 2 - 1) * Math.exp(-j / 60) * (i % 2 ? 0.03 : 0.045); const r = a.createBufferSource(); r.buffer = n; r.loop = true; r.connect(low); r.start(); ear = { a, gain, low, reel: r }; } }
    if (!ear) return; level += ((film && air ? near_ * LOUD : 0) - level) * (1 - Math.exp(-dt * 3)); ear.gain.gain.value = level;
    if (film && !src && near_ > 0 && !asked && t < LENGTH - 8) { asked = true; const go = () => { if (!film || !air) return; src = ear.a.createBufferSource(); src.buffer = music; src.connect(ear.low); src.onended = () => { src = null; }; src.start(0, t); };
      if (music) go(); else { const k = new Worker(new URL('./radiowork.js', import.meta.url), { type: 'module' }); k.onmessage = ({ data }) => { music = ear.a.createBuffer(1, data.x.length, SR); music.copyToChannel(data.x, 0); k.terminate(); go(); }; k.postMessage('the-day-we-had'); } }
  }
  const hushed = () => { try { src?.stop(); } catch { /* over already */ } src = null; if (ear) { ear.reel.stop(); ear.gain.disconnect(); ear = null; } level = 0; };
  function clear() { film = null; reel = 0; t = 0; said = false; wait = 0; gone = 0; hushed(); sat(false); if (all) all.visible = sign.visible = false; folk.forEach((p, i) => { p.phase = 'away'; p.wait = i * 4.5 + (i % 3) * 1.6; p.wait2 = undefined; }); state_ = null; }

  let loading = false;
  function frame(dt, w) {
    if (!air) return;
    const now = evening(w), d = Math.hypot(w.eye.x - mid[0], w.eye.z - mid[1]), here = d < NEAR && (w.eye.x - ox) * -fx + (w.eye.z - oz) * -fz > -FRONT;
    if (!now && !state_) return;
    if (!made) { if (d > NEAR) return; build(); all.visible = sign.visible = false; }
    if (now && !state_) { clear(); all.visible = sign.visible = true; }
    if (!now && state_) { if (film) { film = null; hushed(); } gone += dt; if (!here || folk.every(p => p.phase === 'away') && gone > 40 && d > 40) return clear(); }
    state_ = now ?? 'over'; all.visible = here; if (!here) { if (ear) hushed(); wasHere = false; return; }
    if (!wasHere) { wasHere = true; if (now === 'on' || film) for (const p of folk) { p.phase = 'sat'; p.k = 1; } }      // it was dark before you came: they are in their places
    const going = now === null || now === 'late' && !film, you = Math.hypot(w.you.x - mid[0], w.you.z - mid[1]);
    sat(!!now); for (const p of folk) step(p, dt, here, going); SPARE.forEach(([x, z], i) => { const [a, b] = out(x, z); chairAt(FOLK.length + i, a, g.position.y, b, front + [0.05, -0.09, 0.12][i], 1); }); chairs.instanceMatrix.needsUpdate = true;
    // It starts when it is dark and you are there, a few seconds after the lights go down.
    if (!film && now === 'on' && you < SEES && !loading) { if ((wait += dt) > 6) { wait = -14; loading = true; load(reel, w).finally(() => { loading = false; }); } } else if (!film && you >= SEES) wait = Math.min(wait, 0);
    if (film) { t += dt; const u = t / LENGTH; if (u >= 1) { film = null; reel++; hushed(); if (!said) { said = true; folk.forEach((p, i) => setTimeout(() => p.phase === 'sat' && act(p.me, i % 3 ? 'nod' : 'cheer'), 300 + i * 170)); setTimeout(() => you < 25 && say?.('A voice in the dark', AFTER[(state.day?.k ?? 0) % AFTER.length], 5), 2600); } } } else t += dt;
    const live_ = now === 'on' || !!film; draw(w, live_);
    const shot = film && at(film, t), bright = !live_ ? 0 : shot?.kind === 'card' ? 0.22 : 0.62, fl = bright * (0.94 + 0.06 * Math.sin(t * 31) * Math.sin(t * 17)); glow.material.color.setRGB(0.36 * fl, 0.33 * fl, 0.27 * fl); lens.material.opacity = live_ ? 0.75 + 0.2 * Math.sin(t * 23) * Math.sin(t * 9) : 0;
    dim += ((film ? 0.1 : 1) - dim) * (1 - Math.exp(-dt * 0.9)); const q = Math.round(dim * 14) / 14; if (q !== dimmed) { dimmed = q; for (const l of kit.userData.lamps) l.force = l.id === 'string' ? q : 0.8; kit.userData.apply(); }
    const P = sheet.geometry.attributes.position, wind = 0.6 + 0.4 * Math.sin(t * 0.23); for (let i = 0; i < P.count; i++) { const x = P.getX(i), v = 0.5 - P.getY(i) / TALL; P.setZ(i, v * (0.05 + 0.075 * wind * (Math.sin(x * 1.3 + t * 1.5) + 0.6 * Math.sin(x * 2.7 - t * 2.1 + v * 3)))); } P.needsUpdate = true;
    hear(dt, w, you > SEES ? 0 : 1 / (1 + (Math.max(0, you - 5) / 9) ** 2) * (1 - you / SEES));
  }
  return { frame, on(yes = true) { yes = !!yes; if (yes === air) return; air = yes; if (!yes) clear(); }, tonight: w => air && !!evening(w), near: p => film && air ? Math.max(0, 1 - Math.hypot(p.x - mid[0], p.z - mid[1]) / 60) : 0,
    mid, get film() { return film; }, seek: v => { t = v; }, folk: () => folk, level: () => level };
}
