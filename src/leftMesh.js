// What people left, as it looks (leftThings.js says what and where): grey boards, a boot, a doorway, a chessboard on a stump. Each is one small mesh, drawn only from near by, and what is cut or written on it only from very near.
import * as THREE from 'three';
import { Kit, rgb, dice } from './homeMesh.js';
import { GREW, cut, boardOn } from './leftThings.js';

const GREY = 0x9a9282, DARK = 0x7f786a, STONE = [0x8d897e, 0x7d7a70, 0x9d988b, 0x86796a], WHITEWASH = 0xd9d4c4, LEAF = 0x55733f;

// ---- words: every sign of a place in one picture, a mesh for each thing they are on ----
export class Words {
  constructor(w = 512, h = 512) { this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.q = this.c.getContext('2d'); this.x = this.y = this.tall = 0; this.map = new THREE.CanvasTexture(this.c); this.map.colorSpace = THREE.SRGBColorSpace; this.map.anisotropy = 4; this.mat = new THREE.MeshLambertMaterial({ map: this.map, transparent: true, alphaTest: 0.35, side: THREE.FrontSide }); this.seen = {}; }
  // draw(q, w, h) paints it once in a strip w by h; the answer is where it is in the picture.
  put(id, w, h, draw) {                                // side by side where there is room, else on a row under
    if (this.seen[id]) return this.seen[id]; const q = this.q, W = this.c.width, H = this.c.height; if (this.x + w > W || h > this.tall && this.x) { this.y += this.tall + 2; this.x = this.tall = 0; } this.tall = Math.max(this.tall, h); const { x, y } = this; this.x += w + 2;
    q.save(); q.translate(x, y); q.beginPath(); q.rect(0, 0, w, h); q.clip(); draw(q, w, h); q.restore(); this.map.needsUpdate = true; return this.seen[id] = [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H];
  }
  // A mesh of them: [kit, where in the picture, wide, tall, x, y, z, yaw, tilt], stood in that kit's own frame.
  mesh(list) {
    const pos = [], uv = [], nor = [], g = new THREE.BufferGeometry(), m = new THREE.Matrix4(), v = new THREE.Vector3();
    for (const [r, w, h, x, y, z, yaw = 0, roll = 0, tilt = 0] of list) { m.makeRotationFromEuler(new THREE.Euler(tilt, yaw, roll, 'YXZ')).setPosition(x, y, z); for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { v.set((a - 0.5) * w, (b - 0.5) * h, 0).applyMatrix4(m); pos.push(v.x, v.y, v.z); nor.push(m.elements[8], m.elements[9], m.elements[10]); uv.push(r[0] + (r[2] - r[0]) * a, r[1] + (r[3] - r[1]) * b); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const o = new THREE.Mesh(g, this.mat); o.receiveShadow = true; return o;
  }
}

// ---- a knife's letters, and a pencil's: straight strokes only, on a grid 4 wide and 6 high ----
const S = { O: ['0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1'], H: ['0,0 0,6', '4,0 4,6', '0,3 4,3'], D: ['0,0 0,6', '0,0 2,0 4,2 4,4 2,6 0,6'], S: ['4,1 3,0 1,0 0,1 0,2 4,4 4,5 3,6 1,6 0,5'], W: ['0,0 1,6 2,2 3,6 4,0'], '+': ['2,1.5 2,4.5', '0.5,3 3.5,3'], '’': ['1.6,0 1,1.6'], '|': ['1,0.4 1.2,5.8'],
  0: ['1,0 3,0 4,2 4,4 3,6 1,6 0,4 0,2 1,0'], 1: ['1,1.4 2.4,0 2.4,6'], 2: ['0,1 1,0 3,0 4,1 4,2 0,6 4,6'], 3: ['0,0 4,0 2,2.5 4,4 3,6 0,6'], 4: ['3,6 3,0 0,4 4,4'], 5: ['4,0 0,0 0,2.6 3,2.6 4,4 3,6 0,6'], 6: ['3,0 0,3 0,5 1,6 3,6 4,5 3,3 0,3.6'], 7: ['0,0 4,0 1.4,6'], 8: ['1,0 3,0 4,1.4 0,4.6 1,6 3,6 4,4.6 0,1.4 1,0'], 9: ['4,3 1,3 0,1.4 1,0 3,0 4,1 4,3 1.6,6'] };
const wide = { ' ': 2.4, '’': 2.4, '|': 2.6 };
// text, its left top at x, y, letters h high; wob: how far a hand strays (each stroke the same every time).
function strokes(q, text, x, y, h, wob, seed) { const r = dice(seed), u = h / 6; q.beginPath(); for (const ch of text) { for (const s of S[ch] ?? []) s.split(' ').forEach((p, i) => { const [a, b] = p.split(',').map(Number), X = x + (a + (r() - 0.5) * wob) * u, Y = y + (b + (r() - 0.5) * wob) * u; i ? q.lineTo(X, Y) : q.moveTo(X, Y); }); x += (wide[ch] ?? 6) * u; } q.stroke(); return x; }
export const longOf = (text, h) => [...text].reduce((n, ch) => n + (wide[ch] ?? 6), 0) * h / 6;
// Cut with a knife: dark in the cut, and the lower lip catches the light.
export function carve(words, text, seed = 7) { const h = 44, W = Math.ceil(longOf(text, h) + 16); return [words.put(`cut ${text}`, W, 64, q => { q.lineCap = 'butt'; q.lineJoin = 'miter'; q.lineWidth = 7; q.strokeStyle = '#cfc5ae'; strokes(q, text, 9, 11.5, h, 0.5, seed); q.strokeStyle = '#3d3226'; strokes(q, text, 8, 9, h, 0.5, seed); }), W / 64]; }
// Pencilled on a doorframe: a line for each birthday, whose, and the year. The strip is 0.135 m wide and goes from 0.85 to 1.85 m off the floor.
export const CHART = { w: 0.135, y0: 0.85, y1: 1.85 };
export function chart(words, who) { const H = 768, W = 104; return words.put(`chart ${who}`, W, H, q => { q.lineCap = 'round'; [...who].forEach((n, k) => { q.strokeStyle = k ? '#3f5a86' : '#4a4640'; for (const [year, m] of GREW[n]) { const y = H * (1 - (m - CHART.y0) / (CHART.y1 - CHART.y0)), x = who.length > 1 ? k * 52 : 18; q.lineWidth = 3; q.beginPath(); q.moveTo(x + 1, y + (year % 3 - 1)); q.lineTo(x + (who.length > 1 ? 48 : 66), y - (year % 2)); q.stroke(); q.lineWidth = 2.2; strokes(q, `${n} ’${year}`.replace(/ ’/, who.length > 1 ? '’' : ' ’'), x + 3, y - 17, 13, 0.6, year * 7 + k); } }); }); }

// ---- flowers, by the season: [stalk, petals..., how many] ----
const BLOOM = { spring: [0xf2c53d, 0xf6efe0, 0xe58aa6], summer: [0xf4f0e4, 0x5b7fc4, 0xe0604a, 0xf4f0e4], autumn: [0x8f6bb0, 0xd98a2f, 0xc2543a, 0x8f6bb0], winter: [0xb3302c, 0x3f5f3c, 0xb3302c] };
export const seasonOf = month => { const m = Math.floor(month) % 12; return m >= 2 && m < 5 ? 'spring' : m >= 5 && m < 8 ? 'summer' : m >= 8 && m < 11 ? 'autumn' : 'winter'; };
function posy(k, x, y, z, wide, season) {
  const C = BLOOM[season], r = k.r, holly = season === 'winter';
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = wide * Math.sqrt((i + 0.4) / 9), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, h = (0.2 - 0.35 * d) * (0.85 + r() * 0.4), c = C[i % C.length]; k.rod([x + Math.cos(a) * d * 0.35, y, z + Math.sin(a) * d * 0.35], [X, y + h, Z], 0.006, 0.005, 3, LEAF, false); if (holly) { k.blob(X, y + h * 0.8, Z, 0.05, 0.045, 0x3f5f3c, 0.3, 5); if (i % 2) k.blob(X + 0.02, y + h * 0.8 + 0.045, Z, 0.017, 0.017, 0xb3302c, 0.05, 5); } else { k.blob(X, y + h, Z, 0.036 + 0.012 * r(), 0.026, c, 0.12, 6); k.blob(X, y + h + 0.022, Z, 0.014, 0.012, c === 0xf4f0e4 || c === 0xf6efe0 ? 0xe9b93a : rgb(c, 0.72), 0.05, 5); } }
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; k.blob(x + Math.cos(a) * wide * 0.7, y + 0.03, z + Math.sin(a) * wide * 0.7, 0.045, 0.03, rgb(LEAF, 0.85 + r() * 0.3), 0.3, 5); }
}
// A boot stood on something: side 1 a right one, -1 a left. The toe points along +z.
const BOOTS = { oxblood: [0x7a3b2c, 0x3a2a22], olive: [0x5f6b45, 0x34382a], blue: [0x3f6286, 0x26323c] };
export function boot(k, x, y, z, yaw, side, kind, season) {
  const [c, sole] = BOOTS[kind]; k.at(x, y, z, yaw, () => {
    const ring = (h, w, d, o, t = 0) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [side * t + Math.cos(a) * w, h, o - Math.sin(a) * d]; }), skin = (A, B, col) => { for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; k.quad(A[i], A[j], B[j], B[i], col); } };
    k.box(0.105, 0.028, 0.115, sole, 0, 0.014, -0.075); k.box(0.115, 0.018, 0.2, sole, side * 0.006, 0.012, 0.075);
    const A = ring(0.022, 0.056, 0.15, 0.022, 0.004), B = ring(0.075, 0.056, 0.145, 0.018, 0.004), C = ring(0.115, 0.05, 0.088, -0.045), D = ring(0.2, 0.05, 0.062, -0.066), E = ring(0.335, 0.064, 0.074, -0.062); skin(A, B, c); skin(B, C, rgb(c, 1.08)); skin(C, D, c); skin(D, E, rgb(c, 0.94)); k.poly(E, 0x2a211b);
    const F = ring(0.345, 0.069, 0.079, -0.062), G = ring(0.318, 0.069, 0.079, -0.062); skin(G, F, rgb(c, 0.75)); k.box(0.022, 0.05, 0.008, rgb(c, 0.7), 0, 0.345, -0.142);
    posy(k, 0, 0.32, -0.062, 0.125, season); k.drift(0.09, 0.09, 0, 0.09, 0.07, 0.03);
  });
}

// ---- the four of them ----
const DRAW = {
  bench(k, q, words, signs) {                             // two posts leaning a little, a plank and a half for the back, three for the seat, one a newer board
    const r = k.r, low = q.foot - q.y - 0.3, [year, w] = q.what, back = -0.13;
    for (const e of [-1, 1]) { k.box(0.1, 0.42 - low, 0.36, DARK, e * 0.68, (0.42 + low) / 2, 0, 'u'); k.at(e * 0.68, 0.4, -0.2, 0, () => k.box(0.09, 0.56, 0.07, DARK, 0, 0.26, 0), back); }
    for (let i = 0; i < 3; i++) k.box(1.72 + r() * 0.05, 0.045, 0.135, i === 2 ? 0xa89c84 : rgb(GREY, 0.93 + r() * 0.12), (r() - 0.5) * 0.03, 0.443, -0.14 + i * 0.147);
    k.at(0, 0.4, -0.2, 0, () => { k.box(1.74, 0.15, 0.04, GREY, 0, 0.43, 0.055); k.box(1.7, 0.1, 0.04, rgb(GREY, 0.94), 0, 0.23, 0.055); }, back); k.drift(1.7, 0.4, 0, 0.466, 0, 0.12); k.drift(1.7, 0.06, 0, 0.9, -0.21, 0.07);
    const [R, n] = carve(words, cut(year), year), h = 0.105; signs.push([R, h * n, h, h * n / 2 - 0.74, 0.4 + 0.43 * Math.cos(back) + 0.077 * Math.sin(-back), -0.2 + 0.43 * Math.sin(back) + 0.077 * Math.cos(back), 0, 0, back]);
    if (w) { const [R2, n2] = carve(words, 'W|||', 3); signs.push([R2, 0.085 * n2, 0.085, 0.72, 0.468, 0.0, 0, 0, -Math.PI / 2]); }
  },
  boot(k, q, words, signs, season) {                      // three posts of a fence that goes nowhere now, and a boot on the middle one
    const y = u => q.ground(u, 0) - q.y, r = k.r; for (const u of [-1.9, 0, 1.9]) { const f = y(u); k.at(u, f, 0, 0, () => k.box(0.15, 1.45, 0.15, rgb(DARK, 0.95 + r() * 0.12), 0, 0.375, 0, 'd'), 0, u * 0.02); }
    for (const [a, b] of [[-1.9, 0], [0, 1.9]]) for (const h of [0.45, 0.85]) if (!(a === 0 && h > 0.6)) k.bar([a - 0.12, y(a) + h, 0.09], [b + 0.12, y(b) + h + (r() - 0.5) * 0.06, 0.09], 0.085, rgb(GREY, 0.92 + r() * 0.14), true);
    k.bar([0.02, y(0) + 0.83, 0.09], [1.95, y(1.9) + 0.06, 0.16], 0.085, GREY, true); boot(k, 0, y(0) + 1.1, 0.03, 0.35 * q.what[0], q.what[0], q.what[1], season);
  },
  door(k, q, words, signs, season) {                      // the doorway of a house that isn't there: its step, its frame, the chimney at the back, and what was planted by the door still coming up
    const g = (u, w) => q.ground(u, w) - q.y, r = k.r, low = q.foot - q.y - 0.3, F = 0.2;
    k.box(1.7, F - low, 0.62, STONE[2], 0, (F + low) / 2, 0.36); k.box(1.35, 0.12 - low, 0.4, STONE[0], 0.02, (0.02 + low) / 2, 0.85);
    for (const e of [-1, 1]) k.box(0.14, 2.12, 0.17, WHITEWASH, e * 0.6, F + 1.04, 0, 'd'); k.box(1.56, 0.17, 0.2, WHITEWASH, 0, F + 2.16, 0); k.box(1.68, 0.05, 0.26, DARK, 0, F + 2.27, 0); k.drift(1.6, 0.2, 0, F + 2.3, 0, 0.12); k.box(1.06, 0.05, 0.2, GREY, 0, F + 0.01, 0);
    k.box(0.02, 0.09, 0.03, 0x4a4038, 0.525, F + 0.4, 0.06); k.box(0.02, 0.09, 0.03, 0x4a4038, 0.525, F + 1.7, 0.06);        // its hinges
    for (let i = 0; i < 26; i++) { const t = i / 26 * 13.6, [u, w] = t < 4.8 ? [-2.4 + t, -0.05] : t < 8.8 ? [2.4, -0.05 - (t - 4.8)] : [2.4 - (t - 8.8), -4.05]; if (Math.abs(u) < 0.95 && w > -1 || r() < 0.18) continue; const s = 0.17 + r() * 0.14; k.blob(u, g(u, w) + s * 0.25, w, s * 1.25, s, STONE[i % 4], 0.22, 6); }
    { const X = -0.4, Z = -4.1, f = g(X, Z) - 0.3; for (let i = 0; i < 9; i++) { const h = f + 0.3 + i * 0.3, W = i < 5 ? 0.9 : 0.62, D = i < 5 ? 0.46 : 0.4, n = i < 5 ? 4 : 3; for (let j = 0; j < n; j++) { if (i > 0 && i < 3 && j > 0 && j < 3) continue; k.box(2 * W / n + 0.02, i ? 0.31 : 0.7, 2 * D + r() * 0.05, rgb(STONE[(i * 3 + j) % 4], 0.92 + r() * 0.16), X - W + (j + 0.5) * 2 * W / n, h - (i ? 0 : 0.2) + 0.15, Z); } } k.box(1.1, 0.62, 0.1, 0x2b2723, X, f + 0.95, Z - 0.3); k.box(1.1, 0.14, 1.02, STONE[2], X, f + 1.28, Z); k.drift(1.2, 0.8, X, f + 3.02, Z, 0.16); }
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const u = e * (1.12 + i * 0.36), w = 0.42 + r() * 0.2, y = g(u, w); k.blob(u, y + 0.1, w, 0.2, 0.16, rgb(LEAF, 0.85 + r() * 0.3), 0.3, 6); if (season !== 'winter') k.at(u, y + 0.12, w, 0, () => posy(k, 0, 0, 0, 0.2, season)); }
    signs.push([chart(words, q.what[0]), CHART.w, CHART.y1 - CHART.y0, -0.6, F + (CHART.y0 + CHART.y1) / 2, 0.0885, 0]);
  },
  board(k, q, words, signs, season, day) {                // a stump sawn flat, two more to sit on, and the game as far as it has got
    const g = (u, w) => q.ground(u, w) - q.y, stump = (u, h, R) => { const f = g(u, 0); k.rod([u, f - 0.2, 0], [u, f + h - 0.02, 0], R * 1.14, R, 9, 0x6f5a45, false); k.rod([u, f + h - 0.02, 0], [u, f + h, 0], R, R, 9, 0xb99c74); k.drift(R, R, u, f + h, 0, 0.06); };
    stump(0, 0.7, 0.36); stump(-0.95, 0.44, 0.22); stump(0.95, 0.44, 0.22);
    const y = 0.7, a = 0.056; k.box(0.5, 0.03, 0.5, 0x5c3f2b, 0, y + 0.015, 0, 'd'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const X = (i - 4) * a, Z = (j - 4) * a, Y = y + 0.0315; k.quad([X, Y, Z + a], [X + a, Y, Z + a], [X + a, Y, Z], [X, Y, Z], (i + j) % 2 ? 0x6d4c34 : 0xdcc7a0); }
    const TALL = { p: 0.04, r: 0.05, n: 0.056, b: 0.062, q: 0.074, k: 0.084 }; for (const [at, p] of Object.entries(boardOn(day))) { const X = (at.charCodeAt(0) - 97 - 3.5) * a, Z = (3.5 - (+at[1] - 1)) * a, c = p < 'a' ? 0xefe2c4 : 0x33281f, t = p.toLowerCase(), h = TALL[t], Y = y + 0.032, put = (u, w) => [-(w), Y, u]; const [px, , pz] = put(X, -Z);
      k.rod([px, Y, pz], [px, Y + 0.009, pz], 0.019, 0.017, 6, c); k.rod([px, Y + 0.009, pz], [px, Y + h * 0.8, pz], 0.013, t === 'r' ? 0.013 : 0.007, 6, c); if (t === 'r') k.box(0.03, 0.013, 0.03, c, px, Y + h * 0.88, pz); else if (t === 'n') k.box(0.036, 0.02, 0.016, c, px + (p < 'a' ? 0.008 : -0.008), Y + h * 0.88, pz); else k.blob(px, Y + h * 0.9, pz, 0.0115, 0.0125, c, 0.03, 6); if (t === 'k') { k.box(0.006, 0.02, 0.006, c, px, Y + h + 0.013, pz); k.box(0.017, 0.006, 0.006, c, px, Y + h + 0.014, pz); } if (t === 'q') k.rod([px, Y + h * 0.95, pz], [px, Y + h * 1.03, pz], 0.006, 0.015, 6, c); }
  },
};
const FAR = { bench: 240, boot: 170, door: 320, board: 130 }, TEXT = 24;

export function drawLeft(LEFT, bare) {
  const all = new THREE.Group(), words = new Words(1024, 1024), things = LEFT.list.map((q, i) => ({ ...q, i, ground: (u, w) => bare(...q.at(u, w)), g: null, key: '' }));
  const make = (q, season, day) => {
    if (q.g) { q.g.removeFromParent(); q.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
    const k = new Kit(1000 + q.i * 17), signs = []; DRAW[q.k](k, q, words, signs, season, day); q.g = k.build(); q.text = signs.length ? words.mesh(signs) : null; if (q.text) q.g.add(q.text); q.g.position.set(q.x, q.y, q.z); q.g.rotation.y = q.a; q.g.updateMatrixWorld(true); all.add(q.g);
  };
  return { all, things, words,
    frame({ eye, month, day, night, snowAt }) {           // built the first time you come near, and again when what grows or stands on it has changed
      const season = seasonOf(month);
      for (const q of things) {
        const d = Math.hypot(q.x - eye.x, q.z - eye.z), near = d < FAR[q.k]; if (!near) { if (q.g) q.g.visible = false; continue; }
        const key = `${q.k === 'boot' || q.k === 'door' ? season : ''}${q.k === 'board' ? Math.floor(day) : ''}`; if (!q.g || q.key !== key) { q.key = key; make(q, season, day); q.snow = undefined; }
        q.g.visible = true; if (q.text) q.text.visible = d < TEXT; const s = Math.round(snowAt(q.x, q.z) * 10) / 10; if (q.snow !== s) { q.snow = s; q.g.userData.snow?.(s); }
      }
    } };
}
