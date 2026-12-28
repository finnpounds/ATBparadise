// What stands out in the country on Homespoke: the hut at the top of the lifts, a lift's hut, the lighthouse, the sandwich shack, the boathouse,
// the red barn, the farmhouse and the bothy; and what lies about between them (a lake dock, a footlog, dry-stone walls, rails, bales, trail
// boards, a viewpoint). Looks only: SIZES says how big each is and what can be stood on, for whoever puts them on the land.
//
// A building's own frame: origin on the ground at its middle, front toward +z, metres. A builder's: where its comment says. Each is ONE mesh
// (one draw call), and a second one for its snow, there only while snow lies. Windows and lamps are part of that mesh: a corner carries how much
// it glows (`glow`), and only those numbers change when a window is lit. All of it shares one material.
//
// userData of all of them: snow(k) 0 to 1; night(k) 0 to 1, their own lamps; tick(t), seconds, for flags and candles (only near by; nothing else needs
// it); floors, solids, seats, smoke (where smoke would leave a chimney). Buildings have `windows` too, [{ id, x, y, z, w, h, face, set(mode) }], mode 'dark',
// 'lit', 'green', 'candle', 'screen' or 'auto'. Until somebody sets one it is on 'auto': lit as night(k) says.
//
// The outposts (top hut, lighthouse, sunrise shack) have two looks. userData.open(0 | 1): shut for the season, which is how each starts, or somebody home.
// userData.light(k): null (the start), and the outpost's one big light burns after dark while it is open; 0, and nothing in the place is lit, open or not
// (a power cut); 1, and the big light burns though the place is shut (the lighthouse, running by itself). The big light shows right across the island.
// A shut outpost's windows stay dark whatever they are set to, and take what they were set to when it opens; of an open one the room behind the front is always lit.
import * as THREE from 'three';
import { HYGGE, PANE as ROOMS, paneAt, hash } from './hygge.js';
import { hutRoom, hutLight, hutFront, hutSpill, HUT_SEATS, HUT_FIRE, lightSpot, idaRoom, lightSpill, LIGHT_SEATS, shackPorch, shackSpill, SHACK_SEATS, SHACK_PORCH, SHACK_WALK } from './outpostNooks.js';

// ---- Sizes, with no drawing in them. floors: { x, z, w, d, y }, a step of a stair is a floor of its own (none is over 0.25 m above the last).
// solids: { x, z, w, d, h }, instead of the plain w by d. seats: { x, y, z, face }, y the top of the seat, face a heading (0 looks along +z).
const step = (x, z, w, d, y) => ({ x, z, w, d, y });
const row = (n, x0, x1, y, z, face = 0) => Array.from({ length: n }, (_, i) => ({ x: x0 + (x1 - x0) * (i + 0.5) / n, y, z, face }));
// `low`: it is let down onto the land with what it stands by (Kit.drape).
const named = (name, seats, open) => seats.map(s => ({ ...s, name, ...(open != null && { open }) }));
export const SIZES = {
  tophut: {
    w: 14, d: 9, h: 7,
    floors: [step(0, 7.25, 14, 5.5, 0.55), step(0, 10.2, 5, 0.4, 0.37), step(0, 10.6, 5, 0.4, 0.19)],
    seats: [...named('The deck at the top hut', [...row(5, -6.5, -2.8, 1.0, 8.75), ...row(5, 2.8, 6.5, 1.0, 8.75)]), ...named('The deck at the top hut', [...row(2, -5.4, -3.2, 1.0, 5.05), ...row(2, 3.2, 5.4, 1.0, 5.05)], 1), ...HUT_SEATS],   // the first ten watch the sun go down
    fires: [{ x: HUT_FIRE[0], y: 0.07, z: HUT_FIRE[1], low: 1 }],
    table: [-3.35, 3.35].flatMap(x => [-1.2, 0, 1.2].flatMap(u => [{ x: x + u, y: 1.03, z: 1.8, face: 0 }, { x: x + u, y: 1.03, z: 3.4, face: Math.PI }])),   // places at the long tables, for people to be sat at inside (nobody walks in)
  },
  lifthut: { w: 6, d: 5, h: 4, floors: [step(0, 3.2, 6, 1.4, 0.24)], seats: row(2, -2.7, -1.3, 0.69, 2.85) },
  lighthouse: { w: 7, d: 7, h: 18, floors: [step(1.75, 3.85, 1.7, 0.7, 0.2)], solids: [{ x: -0.9, z: -0.9, w: 4.3, d: 4.3, h: 18 }, { x: 1.75, z: 1.3, w: 3.4, d: 4.4, h: 3.6 }], seats: LIGHT_SEATS },
  sunshack: {
    w: 6, d: 5, h: 4, floors: [step(0, 3.75, 6.6, 2.5, 0.22), step(0, (SHACK_PORCH.z0 + SHACK_PORCH.z1) / 2, SHACK_PORCH.x * 2, SHACK_PORCH.z1 - SHACK_PORCH.z0, 0.22), step(SHACK_WALK.x, (SHACK_WALK.z0 + SHACK_WALK.z1) / 2, SHACK_WALK.w + 0.2, SHACK_WALK.z1 - SHACK_WALK.z0, 0.22)],
    seats: [...named('The counter at the Sunrise Shack', [0, 1, 2, 3].map(i => ({ x: -1.75 + i * 0.95, y: 0.94, z: 3.45, face: Math.PI })), 1), ...SHACK_SEATS],
  },
  boathouse: { w: 8, d: 10, h: 5, floors: [step(0, 8.5, 2.6, 7, 0.4), step(0, 4.7, 4.6, 0.7, 0.2)], solids: [{ x: 0, z: -0.15, w: 8, d: 9.7, h: 5 }, { x: 4.75, z: -0.6, w: 1.1, d: 5.4, h: 2 }], seats: [] },
  barn: { w: 12, d: 16, h: 9, floors: [], solids: [{ x: 0, z: 0, w: 12, d: 16, h: 9 }, { x: 8.3, z: -3.2, w: 3.9, d: 3.9, h: 11 }], seats: [] },
  farmhouse: { w: 10, d: 9, h: 8, floors: [step(0, 5.65, 10, 2.3, 0.5), step(0, 6.98, 2.4, 0.36, 0.33), step(0, 7.34, 2.4, 0.36, 0.16)], seats: [{ x: -3.4, y: 0.94, z: 5.5, face: 0.1 }, { x: -2.3, y: 0.94, z: 5.5, face: -0.1 }] },
  bothy: { w: 5, d: 5, h: 3.5, floors: [], seats: row(2, 0.75, 2.05, 0.45, 2.85) },
  // The builders'. A dock runs out along +z from its shore end, its top `y` over the origin.
  lakeDock: (length = 9) => ({ w: 2.2, d: length, y: 0.45, floors: [step(0, length / 2, 2.2, length, 0.45)] }),
  footLog: (length = 5) => ({ w: 0.6, d: length, y: 0.42, floors: [step(0, 0, 0.5, length, 0.42)] }),           // lies along z, the middle at the origin
  overlook: { w: 7, d: 5, floors: [], solids: [{ x: 0, z: 2.3, w: 6.6, d: 0.2, h: 1.1 }], seats: row(2, -1.45, -0.15, 0.46, 0.2) },
  trailSign: { w: 2, d: 0.2, h: 1.6 },
};

// ---- Colours, a few to go round.
const WHITE = 0xf1ede2, CREAM = 0xeee2c6, IRON = 0x2b3033, STONE = 0x8d8a82, SLATE = 0x676d72, RED = 0xa03b2c, BARN = 0x9c4233, TIMBER = 0x4e3726, PLANK = 0x8a6644, PALE = 0xb08b5e, GREY = 0x8f887b,
  HAY = 0xd6b45c, GREEN = 0x3f5a48, GLASS = 0x4c6573, SKYLIT = 0x8fa9b5, BRASS = 0xc39a45, BRICK = 0x8f4b3a, MOSS = 0x6f7450, SNOW = 0xe6ecf3, SHADE = 0xc6d3e2, LICHEN = [0x9c9f82, 0xa8966c, 0xaab0a4];
const WARM = [1.15, 0.72, 0.34];
const MODES = { dark: [0, 0, 0], lit: WARM, green: [0.2, 0.85, 0.42], candle: [0.5, 0.24, 0.075], screen: [0.42, 0.62, 1] };

// The one material: Lambert with the colours on the corners, and light of its own where a corner glows.
let mat = null;
function material() {
  if (mat) return mat;
  mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  mat.onBeforeCompile = function (s, renderer) {
    THREE.Material.prototype.onBeforeCompile.call(this, s, renderer);   // sky.js gives every material the light there, the mist and the haze with it
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow;\nvarying vec3 vGlow;\n' + ROOMS.vertex).replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;' + ROOMS.set); Object.assign(s.uniforms, HYGGE);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGlow;\n#define HY_PLAIN\n' + ROOMS.fragment).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec3 hyLit = vGlow; if ( vPaneIs.x > 0.5 && vGlow.r > 0.004 && abs( vGlow.g / vGlow.r - 0.626 ) < 0.03 && abs( vGlow.b / vGlow.r - 0.296 ) < 0.03 ) { hyLit = hyRoom( vPaneAt, vPaneIs ) * vGlow.r * 0.88; diffuseColor.rgb *= 1.0 - 0.6 * min( 1.0, vGlow.r ); } totalEmissiveRadiance += hyLit;`);      // lamplight (WARM) in a pane is a room with a lamp in it (hygge.js); a candle, a screen or a green light a story sets is as it was
  };
  mat.customProgramCacheKey = () => 'country-glow';
  return mat;
}

const dice = seed => { let t = (seed * 7919 + 17) | 0; return () => { t = (t + 0x6D2B79F5) | 0; let r = Math.imul(t ^ t >>> 15, t | 1); r = r + Math.imul(r ^ r >>> 7, r | 61) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
const C = new Map();                                                                      // hex to linear rgb, once each
const rgb = hex => { let c = C.get(hex); if (!c) { const q = new THREE.Color(hex); C.set(hex, c = [q.r, q.g, q.b]); } return c; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix = (a, b, t) => plus(a, sub(b, a), t);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const heap = (x, z) => 0.82 + 0.13 * Math.sin(x * 1.3 + z * 0.7) + 0.09 * Math.sin(x * 2.9 - z * 2.3);     // how high snow lies here, of its most: the same from both sides of a ridge

// Letters as strokes on a grid 4 wide and 6 tall, so a sign is part of the same mesh and stays sharp up close.
const S = {   // each letter: strokes, each a string of xy pairs
  A: ['002640', '1232'], B: ['0006364534', '0333424130', '3403', '0030'], C: ['45361605011030', '3041'], D: ['00062644422000'], E: ['46060040', '0333'], F: ['460600', '0333'], G: ['453616050110304143', '4323'],
  H: ['0006', '4046', '0343'], I: ['2026'], J: ['4641301001'], K: ['0006', '4603', '1440'], L: ['060040'], M: ['0006234640'], N: ['00064046'], O: ['1005', '05163645', '4541', '41301001', '0105'], P: ['0006364534', '3403'],
  Q: ['05163645', '4541', '41301001', '0105', '2240'], R: ['0006364534', '3403', '2340'], S: ['4536160504134241301001'], T: ['0646', '2620'], U: ['0601103041', '4146'], V: ['062046'], W: ['0610233046'], X: ['0046', '0640'], Y: ['0623', '4623', '2320'], Z: ['06460040'],
  0: ['05163645', '4541', '41301001', '0105'], 1: ['152620', '1030'], 2: ['051636454400', '0040'], 3: ['06462334', '3442413010', '1001'], 4: ['30360242'], 5: ['460604344241301001'], 6: ['3615010130', '3041', '4142331302'], 7: ['064610'], 8: ['13050516364533', '1333', '3342413010010213'], 9: ['10303145', '4536160504133344'],
  '.': ['2021'], '-': ['1333'], '&': ['4014', '14152636343', '1201103042'], "'": ['2625'], '·': ['2333'], '/': ['0046'], '!': ['2622', '2021'], '→': ['0343', '2443', '2243'], '←': ['0343', '2403', '2203'],
};
S.O = ['0105163645413010 01'.replace(' ', '')]; S[0] = S.O; S.Q = [S.O[0], '2240']; S.D = ['000626444220', '2000']; S[6] = ['361605011030414233130 2'.replace(' ', '')]; S[8] = ['1304051636454433', '1333', '334241301001021 3'.replace(' ', '')]; S['&'] = ['401415263534', '340201102042']; S.U = ['060110304146'];

// Says which numbers of an attribute have changed. One not drawn for a while would gather these for ever, so past forty they become one that covers them all.
function soil(at, start, count) {
  at.addUpdateRange(start, count); at.needsUpdate = true;
  if (at.updateRanges.length > 40) { let a = Infinity, b = 0; for (const q of at.updateRanges) { a = Math.min(a, q.start); b = Math.max(b, q.start + q.count); } at.clearUpdateRanges(); at.addUpdateRange(a, b - a); }
}

export class Kit {
  constructor(seed = 1) {
    this.pos = []; this.col = []; this.base = []; this.s0 = []; this.s1 = []; this.sc = []; this.dice = dice(seed);
    this.pane = []; this.rooms = []; this.room = null;                                      // each corner's place in a pane (u, v and which one, from 1), and the panes
    this.f = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]];                                 // the frame pieces are put in: x, y, z ways and where
    this.shine = 0; this.flat = false; this.groups = new Map(); this.windows = []; this.flags = []; this.smoke = []; this.dim = 1; this.looks = []; this.drapes = [];
  }
  at(p) { const [x, y, z, o] = this.f; return [o[0] + x[0] * p[0] + y[0] * p[1] + z[0] * p[2], o[1] + x[1] * p[0] + y[1] * p[1] + z[1] * p[2], o[2] + x[2] * p[0] + y[2] * p[1] + z[2] * p[2]]; }
  way(p) { return sub(this.at(p), this.f[3]); }
  // What `draw` adds is there only while the place is open (1) or shut (0).
  only(open, draw) {
    const a = this.pos.length / 3, b = this.s0.length / 3; draw();
    this.looks.push({ open, from: a, to: this.pos.length / 3, s0: b, s1: this.s0.length / 3 });
  }
  // Everything `draw` adds is moved to (x, y, z) and turned: yaw about up, then pitch, then roll.
  // Things that stand on the land round a building, and not on its own floor: drawn as if it were level (y 0), and let down onto it when the building is placed.
  drape(draw) { const d = { from: this.pos.length / 3, s0: this.s0.length / 3 }; draw(); d.to = this.pos.length / 3; d.s1 = this.s0.length / 3; this.drapes.push(d); }
  put(x, y, z, [pitch = 0, yaw = 0, roll = 0], draw) {
    const was = this.f, o = this.at([x, y, z]), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    const turn = ([a, b, c]) => { let t = a * cr - b * sr; b = a * sr + b * cr; a = t; t = b * cp - c * sp; c = b * sp + c * cp; b = t; return this.way([a * cy + c * sy, b, c * cy - a * sy]); };
    const next = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1]), o];
    this.f = next; draw(); this.f = was;
  }
  // A wall's frame: x runs from a to b ([x, z], left to right as seen from outside), y up from y0, z out of the wall.
  wall(a, b, y0, draw) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.put(a[0], y0, a[1], [0, Math.atan2(-(b[1] - a[1]), b[0] - a[0])], () => draw(L)); }
  tint(c, by = 0.05) { const r = rgb(c), k = 1 + (this.dice() - 0.5) * 2 * by; return [r[0] * k, r[1] * k, r[2] * k]; }
  tri(a, b, c, ca, cb = ca, cc = ca) {
    for (const [p, q] of [[a, ca], [b, cb], [c, cc]]) {
      const g = typeof q === 'number' ? rgb(q) : q, d = this.dim;
      this.pos.push(...this.at(p)); this.col.push(g[0] * d, g[1] * d, g[2] * d);
      const m = this.room; if (m) this.pane.push((p[0] - m.x) / m.w, (p[1] - m.y) / m.h, m.n); else this.pane.push(0, 0, 0);
      const s = this.shine; if (this.flat) this.base.push(s, s, s); else this.base.push(g[0] * s, g[1] * s, g[2] * s);
    }
  }
  // Four corners, anticlockwise from outside; colours one for all, or one for the lower two and one for the upper.
  quad(a, b, c, d, low, up = low) { this.tri(a, b, c, low, low, up); this.tri(a, c, d, low, up, up); }
  both(a, b, c, d, color, back = color) { this.quad(a, b, c, d, color); this.quad(b, a, d, c, back); }
  // Pieces added by `draw` glow as `id` is told to: by `shine` of their own colour, or by `shine` whatever their colour (`flat`: glass).
  glow(id, shine, draw, flat = false) {
    const [s, f] = [this.shine, this.flat], from = this.pos.length / 3;
    this.shine = shine; this.flat = flat; draw(); this.shine = s; this.flat = f;
    if (!this.groups.has(id)) this.groups.set(id, []);
    this.groups.get(id).push([from, this.pos.length / 3]);
  }
  // A quad in n by m pieces, for a wall or floor that light falls off across. mix(i, j): the color of a piece.
  sheet(a, b, c, d, n, m, mix) {
    const p = (u, v) => [0, 1, 2].map(q => (a[q] * (1 - u) + b[q] * u) * (1 - v) + (d[q] * (1 - u) + c[q] * u) * v);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) this.quad(p(i / n, j / m), p((i + 1) / n, j / m), p((i + 1) / n, (j + 1) / m), p(i / n, (j + 1) / m), mix(i, j));
  }
  // Light painted into a room whose own glow is one flat brightness: of(x, y, z) gives what each corner of the group is multiplied by, [r, g, b]. Flames and lamps stay as they are.
  shade(id, of) { for (const [from, to] of this.groups.get(id) ?? []) for (let i = from * 3; i < to * 3; i += 3) { if (this.base[i] > 0.78) continue; const f = of(this.pos[i], this.pos[i + 1], this.pos[i + 2]); for (let q = 0; q < 3; q++) this.base[i + q] *= f[q]; } }
  // A box by its middle. o: r [pitch, yaw, roll], s how deep snow lies on it, no the faces nobody sees ('b' back, 'u' under, 'f' front, 't' top, 'l', 'r').
  box(w, h, d, color, x, y, z, o = {}) {
    const go = () => {
      const a = w / 2, b = h / 2, c = d / 2, k = this.tint(color, o.by ?? 0.03), no = o.no ?? '';
      if (!no.includes('f')) this.quad([-a, -b, c], [a, -b, c], [a, b, c], [-a, b, c], k);
      if (!no.includes('b')) this.quad([a, -b, -c], [-a, -b, -c], [-a, b, -c], [a, b, -c], k);
      if (!no.includes('r')) this.quad([a, -b, c], [a, -b, -c], [a, b, -c], [a, b, c], k);
      if (!no.includes('l')) this.quad([-a, -b, -c], [-a, -b, c], [-a, b, c], [-a, b, -c], k);
      if (!no.includes('t')) this.quad([-a, b, c], [a, b, c], [a, b, -c], [-a, b, -c], k);
      if (!no.includes('u')) this.quad([-a, -b, -c], [a, -b, -c], [a, -b, c], [-a, -b, c], k);
      if (o.s) this.cap(w, d, 0, b, 0, o.s);
    };
    if (o.r) this.put(x, y, z, o.r, go); else { const was = this.f; this.f = [was[0], was[1], was[2], this.at([x, y, z])]; go(); this.f = was; }
  }
  // A timber from a to b.
  beam(a, b, w, h, color, o = {}) {
    const d = sub(b, a), run = Math.hypot(d[0], d[2]), len = Math.hypot(...d);
    this.put(...mix(a, b, 0.5), [-Math.atan2(d[1], run), run > 1e-6 ? Math.atan2(d[0], d[2]) : 0], () => this.box(w, h, len, color, 0, 0, 0, o));
  }
  // A round thing standing on its middle: r0 at the top, r1 at the foot. lie: its length along z.
  tub(r0, r1, h, n, color, x, y, z, o = {}) {
    this.put(x, y, z, o.r ?? (o.lie ? [Math.PI / 2, 0, 0] : []), () => {
      const k = this.tint(color, 0.03), end = o.end != null ? this.tint(o.end, 0.06) : k, p = (r, i, v) => [Math.cos(i / n * 6.2832 + 0.2) * r, v, -Math.sin(i / n * 6.2832 + 0.2) * r];
      for (let i = 0; i < n; i++) {
        const q = o.uneven ? this.tint(color, o.uneven) : k;
        if (r0 > 0.001) this.quad(p(r1, i, -h / 2), p(r1, i + 1, -h / 2), p(r0, i + 1, h / 2), p(r0, i, h / 2), q); else this.tri(p(r1, i, -h / 2), p(r1, i + 1, -h / 2), [0, h / 2, 0], q);
        if (r0 > 0.001 && !o.open && i > 0 && i < n - 1) this.tri(p(r0, 0, h / 2), p(r0, i, h / 2), p(r0, i + 1, h / 2), end);
        if ((o.lie || o.under) && i > 0 && i < n - 1) this.tri(p(r1, 0, -h / 2), p(r1, i + 1, -h / 2), p(r1, i, -h / 2), end);
        if (o.s) { const a = p(r0, i, h / 2), b = p(r0, i + 1, h / 2), c = [0, h / 2, 0], up = o.s, inn = 0.75; const a1 = [a[0] * inn, h / 2 + up, a[2] * inn], b1 = [b[0] * inn, h / 2 + up, b[2] * inn]; this.snowTri([a, a], [b, b], [b, b1]); this.snowTri([a, a], [b, b1], [a, a1]); this.snowTri([a, a1], [b, b1], [c, [0, h / 2 + up * 1.15, 0]]); }
      }
    });
  }
  lump(r, color, x, y, z, [sx = 1, sy = 1, sz = 1] = [], by = 0.06) {
    const t = 1.618, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(p => { const k = r / 1.9 * (0.88 + this.dice() * 0.24); return [x + p[0] * k * sx, y + p[1] * k * sy, z + p[2] * k * sz]; });
    for (const [a, b, c] of [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]) this.tri(v[a], v[b], v[c], this.tint(color, by));
  }
  // A stone: a box knocked about, no two alike.
  stone(w, h, d, color, x, y, z, yaw = 0, rough = 0.09, by = 0.1) {
    this.put(x, y, z, [(this.dice() - 0.5) * rough, yaw, (this.dice() - 0.5) * rough], () => {
      const j = () => 1 - this.dice() * rough * 2.4, v = []; for (const b of [-1, 1]) for (const [a, c] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) v.push([a * w / 2 * j(), b * h / 2 * j(), c * d / 2 * j()]);
      const k = this.tint(color, by), k2 = this.dice() < 0.16 ? this.tint(LICHEN[(this.dice() * 3) | 0], 0.1) : k, dark = k.map(q => q * 0.86);
      for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; this.quad(v[i], v[n], v[4 + n], v[4 + i], dark, i === 1 ? k2 : k); }
      this.quad(v[4], v[5], v[6], v[7], k, k2);
    });
  }

  // ---- Snow. Each corner has where it is with none and where it is with the most.
  snowTri(a, b, c, white = SNOW) { for (const [p, q] of [a, b, c]) { this.s0.push(...this.at(p)); this.s1.push(...this.at(q)); const low = q[1] === p[1] && q[0] === p[0] && q[2] === p[2]; this.sc.push(...rgb(low ? SHADE : white)); } }
  snowQuad(a, b, c, d) { this.snowTri(a, b, c); this.snowTri(a, c, d); }
  cap(w, d, x, y, z, deep) {
    const up = unit([this.f[0][1], this.f[1][1], this.f[2][1]]), i = Math.min(w, d, deep * 2) * 0.22, C4 = [[-1, 1], [1, 1], [1, -1], [-1, -1]];     // up, as this frame sees it
    const low = C4.map(([a, c]) => { const p = [x + a * w / 2, y, z + c * d / 2]; return [p, p]; });
    const top = C4.map(([a, c], n) => { const p = [x + a * w / 2, y, z + c * d / 2]; return [p, plus([x + a * (w / 2 - i), y, z + c * (d / 2 - i)], up, deep * (0.86 + 0.28 * this.dice()))]; });
    for (let n = 0; n < 4; n++) { const m = (n + 1) % 4; this.snowQuad(low[n], low[m], top[m], top[n]); }
    this.snowQuad(...top);
  }
  // Over a roof's slope: eave left and right, ridge right and left. Hangs a little over the eave, as deep at the ridge from both sides.
  blanket(a, b, c, d, deep, o = {}) {
    const len = Math.hypot(...sub(b, a)), n = Math.max(2, Math.round(len / 0.9)), rows = o.rows ?? 3, out = unit(sub(mix(a, b, 0.5), mix(c, d, 0.5))), up = [0, 1, 0];
    const p = (i, j) => mix(mix(a, b, i / n), mix(d, c, i / n), j / rows);
    const hi = (i, j) => { const q = p(i, j), edge = i === 0 || i === n ? 0.7 : 1, h = deep * edge * heap(q[0], q[2]) * (j === 0 ? 0.72 + 0.2 * Math.sin(i * 2.4 + a[0]) : 1); let r = plus(q, up, h); if (j === 0) r = plus(r, out, 0.12 + 0.07 * Math.sin(i * 1.9)); return r; };
    const g = (i, j) => [p(i, j), hi(i, j)], low = (i, j) => { const q = p(i, j); return [q, j === 0 ? plus(plus(q, out, 0.06), up, -0.05) : q]; };
    for (let i = 0; i < n; i++) { for (let j = 0; j < rows; j++) this.snowQuad(g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)); this.snowQuad(low(i, 0), low(i + 1, 0), g(i + 1, 0), g(i, 0)); }
    for (let j = 0; j < rows; j++) { this.snowQuad(low(0, j + 1), low(0, j), g(0, j), g(0, j + 1)); this.snowQuad(low(n, j), low(n, j + 1), g(n, j + 1), g(n, j)); }
    if (o.icicles) for (let i = 0; i < len / 0.42; i++) if (this.dice() < 0.62) {
      const q = plus(mix(a, b, (i + this.dice()) / (len / 0.42)), out, 0.08), h = 0.12 + this.dice() * 0.42, e = 0.035, y = -0.04;
      const r = [[-e, y, e], [e, y, e], [0, y, -e]].map(v => plus(q, v)), tip = plus(q, [0, y - h, 0]), dot = v => [q, v];
      for (let m = 0; m < 3; m++) this.snowTri(dot(r[(m + 1) % 3]), dot(r[m]), dot(tip), 0xcfe2ee);
    }
  }

  // ---- Walls. In a wall's frame, L long, from y0 up to `top`: a height, or the outline of a gable [[u, y], ...]. holes: [u0, v0, u1, v1].
  face(L, y0, top, kind, color, holes = [], o = {}) {
    const line = typeof top === 'number' ? [[0, top], [L, top]] : top, peak = Math.max(...line.map(p => p[1])), D = this.dice;
    const over = u => { for (let i = 0; i + 1 < line.length; i++) if (u <= line[i + 1][0] + 1e-6) return line[i][1] + (line[i + 1][1] - line[i][1]) * (u - line[i][0]) / (line[i + 1][0] - line[i][0]); return line.at(-1)[1]; };
    const span = v => {                                                                 // how far the wall goes across at this height
      let a = 0, b = L; if (v <= Math.min(line[0][1], line.at(-1)[1])) return [0, L];
      for (let i = 0; i + 1 < line.length; i++) { const [p, q] = [line[i], line[i + 1]], u = p[0] + (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1] || 1e-9); if (p[1] < v && q[1] >= v) a = u; if (p[1] >= v && q[1] < v) b = u; }
      if (line[0][1] < v || line.at(-1)[1] < v) { if (line[0][1] >= v) a = 0; if (line.at(-1)[1] >= v) b = L; }
      return [a, b];
    };
    const parts = (a, b, cut) => { let out = [[a, b]]; for (const [p, q] of cut) out = out.flatMap(([x, y]) => q <= x || p >= y ? [[x, y]] : [[x, p], [q, y]].filter(([m, n]) => n - m > 0.02)); return out; };
    const wear = v => 1 - 0.16 * Math.max(0, 1 - (v - y0) / 0.5) - 0.2 * Math.max(0, 1 - (over(L / 2 > 0 && typeof top !== 'number' ? L * 0.02 : 0) - v) / 0.45) * (v < line[0][1] ? 1 : 0);    // dirty along the foot, in shade under the eaves
    if (kind === 'clap' || kind === 'log' || kind === 'shingle') {
      const dv = o.dv ?? (kind === 'log' ? 0.36 : kind === 'shingle' ? 0.24 : 0.2), n = Math.max(1, Math.round((peak - y0) / dv)), h = (peak - y0) / n;
      for (let i = 0; i < n; i++) {
        const v0 = y0 + i * h, v1 = v0 + h, mid = (v0 + v1) / 2, [a0, b0] = span(v0 + 0.001), [a1, b1] = span(Math.min(v1, peak - 0.01));
        for (const [p, q] of parts(a0, b0, holes.filter(k => k[1] < mid && k[3] > mid).map(k => [k[0], k[2]]))) {
          const cuts = [p]; const piece = kind === 'shingle' ? 0.55 : kind === 'log' ? 99 : 3.4; for (let u = p + piece * (0.4 + D()); u < q - piece * 0.4; u += piece * (0.6 + D() * 0.8)) cuts.push(u); cuts.push(q);
          for (let m = 0; m + 1 < cuts.length; m++) {
            const x0 = cuts[m], x1 = cuts[m + 1], k = this.tint(color, kind === 'shingle' ? 0.12 : kind === 'log' ? 0.09 : 0.035), w0 = k.map(c => c * wear(v0)), w1 = k.map(c => c * wear(v1)), dark = k.map(c => c * 0.55);
            const u0 = Math.max(x0, a1), u1 = Math.min(x1, b1); if (u1 <= u0 - 0.5) continue;
            const e0 = Math.min(u0, Math.max(x1, u0)), e1 = Math.max(u1, e0);
            if (kind === 'log') { const z = 0.07, c = 0.07; this.quad([x0, v0, 0], [x1, v0, 0], [x1, v0 + c, z], [x0, v0 + c, z], dark, w0); this.quad([x0, v0 + c, z], [x1, v0 + c, z], [e1, v1 - c, z], [e0, v1 - c, z], w0, w1); this.quad([e0, v1 - c, z], [e1, v1 - c, z], [e1, v1, 0], [e0, v1, 0], w1); }
            else this.quad([x0, v0, 0], [x1, v0, 0], [e1, v1, 0], [e0, v1, 0], w0.map(q => q * 1.03), w1.map(q => q * 0.8));      // flat, with the shadow of the board above painted along its top
          }
        }
      }
    } else if (kind === 'board') {
      const n = Math.max(1, Math.round(L / (o.dv ?? 0.34))), w = L / n;
      const at = [...new Set([...Array.from({ length: n + 1 }, (_, i) => i * w), ...line.map(p => p[0]), ...holes.flatMap(m => [m[0], m[2]])].map(v => +v.toFixed(3)))].sort((a, b) => a - b), edge = new Set(holes.flatMap(m => [m[0], m[2]]).map(v => +v.toFixed(3)));
      for (let i = 0; i + 1 < at.length; i++) {
        const [u0, u1] = [at[i], at[i + 1]], mid = (u0 + u1) / 2, k = this.tint(color, 0.07);
        for (const [p, q] of parts(y0, Math.max(over(u0), over(u1)), holes.filter(m => m[0] < mid && m[2] > mid).map(m => [m[1], m[3]]))) {
          const t0 = Math.min(q, over(u0)), t1 = Math.min(q, over(u1)); if (t0 <= p && t1 <= p) continue;
          this.quad([u0, p, 0], [u1, p, 0], [u1, Math.max(p, t1), 0], [u0, Math.max(p, t0), 0], k.map(c => c * wear(p)), k);
          if (i && t0 > p && !edge.has(u0)) { const b = 0.028, z = 0.03, kk = k.map(c => c * 1.04), kd = k.map(c => c * 0.7); this.quad([u0 - b, p, z], [u0 + b, p, z], [u0 + b, t0, z], [u0 - b, t0, z], kk); this.quad([u0 - b, p, 0], [u0 - b, p, z], [u0 - b, t0, z], [u0 - b, t0, 0], kk); this.quad([u0 + b, p, z], [u0 + b, p, 0], [u0 + b, t0, 0], [u0 + b, t0, z], kd); }
        }
      }
    } else if (kind === 'stone' || kind === 'brick') {
      const big = o.big ?? 1, deep = o.deep ?? 0.06, mortar = rgb(o.mortar ?? 0x6f6c65);
      let v = y0;
      while (v < peak - 0.03) {
        const h = Math.min((0.24 + D() * 0.14) * big, peak - v), v1 = peak - v - h < 0.1 ? peak : v + h, mid = (v + v1) / 2, [a, b] = span(mid), [aT, bT] = span(Math.min(v1, peak - 0.005));
        for (const [p, q] of parts(a, b, holes.filter(k => k[1] < mid && k[3] > mid).map(k => [k[0], k[2]]))) {
          this.quad([p, v, 0], [q, v, 0], [Math.min(q, Math.max(bT, p)), v1, 0], [Math.max(p, Math.min(aT, q)), v1, 0], mortar);
          for (let u = p; u < q - 0.02;) {
            let w = (0.34 + D() * 0.5) * big; if (q - u - w < 0.22 * big) w = q - u;
            const g = 0.018, z = deep * (0.5 + D() * 0.8), i = 0.035 * big, x0 = Math.max(u, aT) + g, x1 = Math.min(u + w, bT) - g; const first = u === p; u += w;
            if (x1 - x0 < 0.08) continue;
            const f0 = first && a !== aT ? Math.max(p, a) + g : x0, f1 = u >= q - 0.02 && b !== bT ? q - g : x1, y1 = v + g, y2 = v1 - g, k = D() < 0.09 ? this.tint(LICHEN[(D() * 3) | 0], 0.08) : this.tint(color, 0.13), s = k.map(c => c * 0.74), t = k.map(c => c * 1.08), A = [[f0, y1, 0], [f1, y1, 0], [x1, y2, 0], [x0, y2, 0]], B = [[f0 + i, y1 + i, z], [f1 - i, y1 + i * (0.5 + D()), z], [x1 - i, y2 - i, z], [x0 + i, y2 - i * (0.5 + D()), z]];
            this.quad(...B, k); this.quad(A[0], A[1], B[1], B[0], s); this.quad(A[1], A[2], B[2], B[1], k); this.quad(A[2], A[3], B[3], B[2], t); this.quad(A[3], A[0], B[0], B[3], k);
          }
        }
        v = v1;
      }
    } else {                                                                              // plain
      for (let i = 0; i + 1 < line.length; i++) this.quad([line[i][0], y0, 0], [line[i + 1][0], y0, 0], [line[i + 1][0], line[i + 1][1], 0], [line[i][0], line[i][1], 0], color);
    }
  }
  // What `draw` adds is a pane of glass, x0 to x1 and y0 to y1 in the frame it is drawn in: lit, there is a room behind it (hygge.js). Throws no dice.
  glass(x0, x1, y0, y1, draw) {
    const was = this.room, o = this.at([x0, y0, 0]), w = x1 - x0, h = y1 - y0; this.rooms.push({ w, h, seed: Math.floor(hash(o[0] + o[1] * 3.1 + this.pos.length * 0.013, o[2]) * 250) });
    this.room = { x: x0, y: y0, w, h, n: this.rooms.length }; draw(); this.room = was;
  }
  // A window in a wall's frame by its middle: a frame with depth, glass set back in it with the sky in its upper half, bars, a sill.
  window(id, u, v, w, h, o = {}) {
    const t = o.trim ?? WHITE, c = o.wide ?? 0.11, no = 'b';
    if (!o.bare) { this.box(w + c * 2, c, 0.14, t, u, v + h / 2 + c / 2, 0.03, { no, s: 0.05 }); this.box(w + c * 2 + 0.1, 0.07, 0.22, t, u, v - h / 2 - 0.035, 0.07, { no, s: 0.12 }); for (const e of [-1, 1]) this.box(c, h, 0.14, t, u + e * (w / 2 + c / 2), v, 0.03, { no: 'btu' }); }
    const a = [u - w / 2, v - h / 2], b = [u + w / 2, v + h / 2], z = o.z ?? -0.03, m = v + h * 0.08, lean = h * 0.16;
    this.glass(a[0], b[0], a[1], b[1], () => {
      this.glow(id, 0.82, () => { this.quad([a[0], a[1], z], [b[0], a[1], z], [b[0], m + lean, z], [a[0], m - lean, z], GLASS); }, true);
      this.glow(id, 1, () => { this.quad([a[0], m - lean, z], [b[0], m + lean, z], [b[0], b[1], z], [a[0], b[1], z], GLASS, SKYLIT); }, true);
    });
    if (o.curtain != null) this.glow(id, 0.5, () => { for (const e of [-1, 1]) this.quad(...[[-0.5, 0], [0.5, 0], [0.42, 1], [-0.5, 1]].map(([p, q]) => [u + e * w * 0.36 + p * w * 0.27, a[1] + 0.02 + q * (h - 0.04), z + 0.012]), o.curtain); });
    const nx = o.cols ?? 2, ny = o.rows ?? 2, bar = 0.045;
    for (let i = 1; i < nx; i++) this.box(bar, h, 0.05, t, a[0] + w * i / nx, v, z + 0.03, { no: 'btu' });
    for (let i = 1; i < ny; i++) this.box(w, bar, 0.05, t, u, a[1] + h * i / ny, z + 0.032, { no: 'blr' });
    if (o.shutters != null) for (const e of [-1, 1]) this.box(w * 0.42, h + 0.1, 0.05, o.shutters, u + e * (w / 2 + c + w * 0.22), v, 0.055, { no: 'bu' }), [0.26, -0.26].forEach(q => { const x = u + e * (w / 2 + c + w * 0.22), a = w * 0.15, y = v + q * h, b = h * 0.18, k = this.tint(o.shutters, 0.05); this.quad([x - a, y - b, 0.083], [x + a, y - b, 0.083], [x + a, y + b, 0.083], [x - a, y + b, 0.083], k.map(n => n * 0.95), k.map(n => n * 0.62)); });   // a panel let into it: darker along its top, where the edge shades it
    if (o.flowers) { this.box(w + 0.1, 0.2, 0.24, PLANK, u, a[1] - 0.17, 0.16, { no }); for (let i = 0; i < 7; i++) this.lump(0.1, i % 3 ? [0xc83c3a, 0xe0774c, 0xf0e6d8][i % 3] : 0x4f7a3c, u + (i / 6 - 0.5) * w, a[1] - 0.03 + 0.04 * (i % 2), 0.17 + 0.03 * (i % 2)); }
    const p = this.at([u, v, 0.05]), n = this.f[2];
    this.window1(id, p, w, h, Math.atan2(n[0], n[2]));
  }
  window1(id, [x, y, z], w, h, face) { if (!this.windows.some(q => q.id === id)) this.windows.push({ id, x, y, z, w, h, face }); }
  // A door in a wall's frame: planks or panels in a frame, a knob, a stone or board to step over; `light` a pane in it, by window id.
  door(u, v, w, h, color, o = {}) {
    const t = o.trim ?? WHITE, c = 0.13;
    for (const e of [-1, 1]) this.box(c, h, 0.15, t, u + e * (w / 2 + c / 2), v + h / 2, 0.03, { no: 'btu' });
    this.box(w + c * 2 + 0.08, c + 0.03, 0.18, t, u, v + h + c / 2, 0.04, { no: 'b', s: 0.06 });
    const n = o.planks ?? 0;
    if (n) for (let i = 0; i < n; i++) this.box(w / n - 0.012, h, 0.06, color, u + (i + 0.5 - n / 2) * w / n, v + h / 2, -0.01, { no: 'btu', by: 0.09 });
    else { this.box(w, h, 0.06, color, u, v + h / 2, -0.01, { no: 'btu' }); for (const e of [-1, 1]) this.box(w * 0.36, h * 0.3, 0.03, color, u + e * w * 0.23, v + h * 0.23, 0.03, { no: 'b', by: 0.1 }); }
    if (n) for (const q of [0.2, 0.78]) this.box(w * 0.9, 0.1, 0.03, o.iron ? IRON : color, u, v + h * q, 0.035, { no: 'b', by: 0.1 });
    if (o.light) { this.box(w * 0.66, h * 0.36, 0.03, t, u, v + h * 0.68, 0.025, { no: 'b' }); this.glass(u - w * 0.27, u + w * 0.27, v + h * 0.535, v + h * 0.825, () => this.glow(o.light, 0.9, () => this.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [u + a * w * 0.27, v + h * 0.68 + b * h * 0.145, 0.045]), GLASS, SKYLIT), true)); this.box(0.035, h * 0.29, 0.02, t, u, v + h * 0.68, 0.05, { no: 'btu' }); }
    this.lump(0.05, BRASS, u + w * 0.4, v + h * 0.46, 0.07);
    this.box(w + 0.2, 0.08, 0.3, o.sill ?? STONE, u, v + 0.02, 0.1, { no: 'bu' });
  }
  // A slope of roof: eave left, eave right, ridge right, ridge left as seen from outside. Laid in courses, each over the top of the one below, with boards along
  // its edges and its underside showing. o: kind 'shingle', 'slate' or 'tin', color, moss (a share of them green), deep (snow), thick.
  slope(a, b, c, d, o) {
    const D = this.dice, N = unit(cross(sub(b, a), sub(d, a))), len = Math.max(Math.hypot(...sub(b, a)), Math.hypot(...sub(c, d))), along = unit(sub(c, d)), run = Math.hypot(...sub(d, a)), th = o.thick ?? 0.16, trim = o.trim ?? TIMBER, kind = o.kind ?? 'shingle';
    const p = (s, t, up = 0) => plus(mix(mix(a, b, s), mix(d, c, s), t), N, up);
    if (kind === 'tin') {                                                                 // standing seams from eave to ridge
      const n = Math.round(len / 0.5);
      for (let i = 0; i < n; i++) { const k = this.tint(D() < 0.12 ? (o.rust ?? o.color) : o.color, 0.06), s0 = i / n, s1 = (i + 1) / n, e = 0.03 / len; this.quad(p(s0, 0), p(s1, 0), p(s1, 1), p(s0, 1), k.map(q => q * 0.94), k); if (i) { this.quad(p(s0 - e, 0), p(s0, 0, 0.055), p(s0, 1, 0.055), p(s0 - e, 1), k); this.quad(p(s0, 0, 0.055), p(s0 + e, 0), p(s0 + e, 1), p(s0, 1, 0.055), k.map(q => q * 0.72)); } }
    } else {
      const n = Math.max(3, Math.round(run / (o.course ?? 0.42))), lift = kind === 'slate' ? 0.045 : 0.06, w = o.piece ?? 0.8;
      for (let j = 0; j < n; j++) {
        const cuts = [0]; for (let u = w * (0.3 + D() * 0.7); u < len - w * 0.35; u += w * (0.65 + D() * 0.7)) cuts.push(u / len); cuts.push(1);
        for (let i = 0; i + 1 < cuts.length; i++) {
          const k = this.tint(D() < (o.moss ?? 0) * (1.6 - j / n) ? MOSS : o.color, 0.13), s0 = cuts[i], s1 = cuts[i + 1];
          this.quad(p(s0, j / n, lift), p(s1, j / n, lift), p(s1, (j + 1) / n, 0), p(s0, (j + 1) / n, 0), k, k.map(q => q * 0.84));
        }
        this.quad(p(0, j / n, -0.02), p(1, j / n, -0.02), p(1, j / n, lift), p(0, j / n, lift), this.tint(o.color, 0.05).map(q => q * 0.55));
      }
    }
    const under = this.tint(o.under ?? trim, 0.02).map(q => q * 0.8);
    this.quad(p(1, 0, -th), p(0, 0, -th), p(0, 1, -th), p(1, 1, -th), under);
    this.quad(p(0, 0, -th - 0.06), p(1, 0, -th - 0.06), p(1, 0, 0.01), p(0, 0, 0.01), trim);
    if (o.back) this.quad(p(1, 1, -th - 0.06), p(0, 1, -th - 0.06), p(0, 1, 0.07), p(1, 1, 0.07), trim);
    for (const [s, w] of [[0, -1], [1, 1]]) if (!(o.open ?? '').includes(w < 0 ? 'l' : 'r')) { const q = [p(s, 0, -th - 0.1), p(s, 1, -th - 0.1), p(s, 1, 0.07), p(s, 0, 0.07)]; if (w < 0) this.quad(q[1], q[0], q[3], q[2], trim); else this.quad(...q, trim); const e0 = plus(p(s, 0, 0.07), along, -0.05 * w), e1 = plus(p(s, 1, 0.07), along, -0.05 * w); this.quad(...(w < 0 ? [p(s, 0, 0.07), e0, e1, p(s, 1, 0.07)] : [e0, p(s, 0, 0.07), p(s, 1, 0.07), e1]), trim); }
    if (o.deep !== 0) this.blanket(p(0.004, 0, 0.03), p(0.996, 0, 0.03), p(0.996, 1, 0.03), p(0.004, 1, 0.03), o.deep ?? 0.36, { rows: o.rows, icicles: o.icicles });
  }
  // A roof of two slopes over a wall x0..x1 by z0..z1. along: the way the ridge runs, 'x' or 'z'. eave, peak: how high the walls go; out over the eaves, ends [low z or x, high] past the gables.
  gable({ x0, x1, z0, z1, along, eave, peak, out = 0.5, ends = [0.4, 0.4], lift = 0.14, cap, ...o }) {
    const half = (along === 'x' ? z1 - z0 : x1 - x0) / 2, m = (peak - eave) / half, mid = along === 'x' ? (z0 + z1) / 2 : (x0 + x1) / 2, lo = (along === 'x' ? x0 : z0) - ends[0], hi = (along === 'x' ? x1 : z1) + ends[1], ye = eave + lift - m * out, yp = peak + lift, w = half + out;
    const P = along === 'x' ? (u, y, v) => [u, y, mid + v] : (u, y, v) => [mid + v, y, u];
    if (along === 'x') { this.slope(P(lo, ye, w), P(hi, ye, w), P(hi, yp, 0), P(lo, yp, 0), o); this.slope(P(hi, ye, -w), P(lo, ye, -w), P(lo, yp, 0), P(hi, yp, 0), o); }
    else { this.slope(P(hi, ye, w), P(lo, ye, w), P(lo, yp, 0), P(hi, yp, 0), o); this.slope(P(lo, ye, -w), P(hi, ye, -w), P(hi, yp, 0), P(lo, yp, 0), o); }
    this.beam(P(lo - 0.01, yp + 0.03, 0), P(hi + 0.01, yp + 0.03, 0), 0.24, 0.1, cap ?? o.trim ?? TIMBER);
  }
  // Planks to walk on, their tops at y; across: they run along x.
  boards(x0, x1, z0, z1, y, color, o = {}) {
    const across = o.across ?? true, wide = across ? z1 - z0 : x1 - x0, n = Math.round(wide / (o.w ?? 0.2)), D = this.dice, long = across ? x1 - x0 : z1 - z0, g = 0.012, ends = o.ragged ?? 0;
    for (let i = 0; i < n; i++) {
      const a = i / n * wide + g, b = (i + 1) / n * wide - g, cut = long > 5 ? [0, long * (0.3 + D() * 0.4), long] : [0, long];
      for (let m = 0; m + 1 < cut.length; m++) { const s = cut[m] + (m ? 0.01 : -D() * ends), e = cut[m + 1] + (m + 2 === cut.length ? D() * ends : 0), k = this.tint(color, 0.1); if (across) this.quad([x0 + s, y, z0 + b], [x0 + e, y, z0 + b], [x0 + e, y, z0 + a], [x0 + s, y, z0 + a], k); else this.quad([x0 + a, y, z0 + e], [x0 + b, y, z0 + e], [x0 + b, y, z0 + s], [x0 + a, y, z0 + s], k); }
    }
    this.quad([x0, y - 0.03, z1], [x1, y - 0.03, z1], [x1, y - 0.03, z0], [x0, y - 0.03, z0], 0x2a241e);
    if (o.edge !== 0) { const t = o.edge ?? 0.2, c = o.trim ?? color, my = y - t / 2 - 0.005; this.box(x1 - x0, t, 0.05, c, (x0 + x1) / 2, my, z1 - 0.02, { no: 'tb' }); this.box(x1 - x0, t, 0.05, c, (x0 + x1) / 2, my, z0 + 0.02, { no: 'tf' }); for (const x of [x0 + 0.02, x1 - 0.02]) this.box(0.05, t, z1 - z0, c, x, my, (z0 + z1) / 2, { no: 't' }); }
  }
  bench(x, y, z, len, yaw, o = {}) {                                                       // its seat 0.45 over y, looking along +z of its own
    const c = o.color ?? PLANK, f = o.legs ?? TIMBER;
    this.put(x, y, z, [0, yaw], () => {
      for (const q of [-0.12, 0.06]) this.box(len, 0.06, 0.17, c, 0, 0.42, q, { s: o.s ?? 0 });
      if (o.back) { for (const q of [0.68, 0.88]) this.box(len, 0.13, 0.045, c, 0, q, -0.27 - (q - 0.68) * 0.25, { r: [-0.18, 0, 0], s: q > 0.8 ? 0.1 : 0 }); }
      for (const e of [-1, 1]) { this.box(0.09, 0.4, 0.34, f, e * (len / 2 - 0.3), 0.2, -0.03, { no: 'tu' }); if (o.back) this.box(0.07, 0.75, 0.06, f, e * (len / 2 - 0.3), 0.62, -0.26, { r: [-0.18, 0, 0], no: 'u' }); }
    });
  }
  // Letters, `tall` high, their middle at (x, y) on a board facing +z in this frame. Never wider than `max`.
  text(words, x, y, z, tall, color, o = {}) {
    const gap = 1.5, W = [...words.toUpperCase()].map(c => c === ' ' ? 2.4 : ('I1.\'!·'.includes(c) ? 1.6 : 4)), total = W.reduce((a, b) => a + b + gap, -gap), sy = tall / 6, sx = Math.min(sy * 0.86, (o.max ?? 99) / total), t = (o.fat ?? 0.8) * sy / 2;
    let at = x - total * sx / 2;
    [...words.toUpperCase()].forEach((c, i) => {
      const off = W[i] === 1.6 ? -1.2 : 0;
      for (const s of S[c] ?? []) for (let k = 0; k + 3 < s.length; k += 2) {
        const p = [at + (+s[k] + off) * sx, y - tall / 2 + s[k + 1] * sy], q = [at + (+s[k + 2] + off) * sx, y - tall / 2 + s[k + 3] * sy], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / d * t, uy = (q[1] - p[1]) / d * t, e = 0.75;
        this.quad([p[0] - ux * e + uy, p[1] - uy * e - ux, z], [q[0] + ux * e + uy, q[1] + uy * e - ux, z], [q[0] + ux * e - uy, q[1] + uy * e + ux, z], [p[0] - ux * e - uy, p[1] - uy * e + ux, z], color);
      }
      at += (W[i] + gap) * sx;
    });
  }
  board(words, x, y, z, w, h, color, ink, o = {}) { this.box(w + 0.12, h + 0.12, 0.05, o.rim ?? ink, x, y, z, { s: 0.08 }); this.box(w, h, 0.03, color, x, y, z + 0.035, { no: 'b' }); this.text(words, x, y, z + 0.062, o.tall ?? h * 0.56, ink, { max: w * 0.88, fat: o.fat }); }
  // A flag from its hoist: (x, y, z) the top corner, flying `len` along `way`, `h` deep. Pointed when `point`. It moves on tick(t).
  flag(x, y, z, way, len, h, color, o = {}) {
    const n = o.n ?? 4, from = this.pos.length / 3, side = unit(cross(unit(way), [0, 1, 0])), d = unit(way);
    const p = (i, v) => { const s = i / n, k = o.point ? 1 - s * 0.94 : 1; return plus(plus([x, y, z], d, s * len), [0, -1, 0], (o.point ? h / 2 : 0) + (v - (o.point ? 0.5 : 0)) * h * k + s * s * len * 0.12); };
    for (let i = 0; i < n; i++) { const c = o.stripe != null && i % 2 ? o.stripe : color, k = this.tint(c, 0.05); this.both(p(i, 1), p(i + 1, 1), p(i + 1, 0), p(i, 0), k, k); }
    this.flags.push({ from, to: this.pos.length / 3, o: this.at([x, y, z]), d: this.way(d), side: this.way(side), len, amp: o.amp ?? 0.16, phase: this.dice() * 9 });
  }
  // A lantern: a cage with a warm middle. Its light goes by night(k).
  lamp(x, y, z, s = 1, color = IRON) { this.box(0.18 * s, 0.03, 0.18 * s, color, x, y - 0.13 * s, z); this.glow('lamps', 1, () => this.box(0.12 * s, 0.2 * s, 0.12 * s, 0xf7e2b0, x, y - 0.02 * s, z, { no: 'tu' })); this.tub(0.03 * s, 0.13 * s, 0.09 * s, 5, color, x, y + 0.13 * s, z, { s: 0.05 * s }); }
  // A wire hung from a to b with bulbs or little flags on it.
  string(a, b, sag, n, what) {
    const p = t => plus(mix(a, b, t), [0, -4 * sag * t * (1 - t), 0]);
    for (let i = 0; i < n; i++) { this.beam(p(i / n), p((i + 1) / n), 0.018, 0.018, IRON, { no: 'fbt' }); if (what === 'bulbs') { if (i) this.glow('lamps', 1.3, () => this.tub(0.03, 0.055, 0.12, 4, 0xffe3a6, ...plus(p(i / n), [0, -0.08, 0]), { under: true, open: true })); } else this.flag(...p((i + 0.35) / n), [0, -1, 0.02], 0.3, 0.24, what[i % what.length], { n: 1, point: true, amp: 0.07 }); }
  }
  logs(x, y, z, n, rows, yaw = 0, len = 0.45) {                                             // split wood, stacked, ends to +z of its own
    this.put(x, y, z, [0, yaw], () => { for (let r = 0; r < rows; r++) for (let i = 0; i < n - (r % 2); i++) this.put((i - (n - 1 - (r % 2)) / 2) * 0.2, 0.09 + r * 0.165, len / 2 + 0.02 + this.dice() * 0.05, [Math.PI / 2, 0, 0], () => { const a = this.dice() * 6, q = m => [Math.cos(a + m * 1.2566) * 0.102, 0, -Math.sin(a + m * 1.2566) * 0.102], k = this.tint(this.dice() < 0.5 ? 0xb99462 : 0xa27c4e, 0.1); for (let m = 1; m < 4; m++) this.tri(q(0), q(m), q(m + 1), k); }); this.box(n * 0.2, rows * 0.165, len, 0x5e4832, 0, rows * 0.0825, 0, { no: 'bu' }); this.cap(n * 0.2, len, 0, rows * 0.165 + 0.03, 0, 0.16); });
  }
  // A boat's hull, bows along +z: canoe, or a rowing boat with a flat stern. Its rim at y 0, turned over when `up`.
  hull(x, y, z, len, beam, deep, color, inside, o = {}) {
    this.put(x, y, z, o.r ?? [], () => {
      const n = o.over ? 6 : 8, square = o.stern, st = i => { const t = i / n * 2 - 1, w = square ? (t < 0 ? 0.74 + 0.26 * (1 - t * t) : 1 - t ** 2.4) : 1 - Math.abs(t) ** 2.6; return { z: t * len / 2, w: Math.max(0.015, w) * beam / 2, top: Math.abs(t) ** 3 * (square && t < 0 ? 0.05 : 0.18) * (len / 4), d: deep * (square ? (t > 0 ? 1 - t ** 5 * 0.5 : 1) : 1 - Math.abs(t) ** 6 * 0.4) }; };
      const ring = i => { const s = st(i); return [[s.w, s.top, s.z], [s.w * 0.86, -s.d * 0.6, s.z], [s.w * 0.34, -s.d, s.z], [-s.w * 0.34, -s.d, s.z], [-s.w * 0.86, -s.d * 0.6, s.z], [-s.w, s.top, s.z]]; };
      for (let i = 0; i < n; i++) { const a = ring(i), b = ring(i + 1); for (let j = 0; j < 5; j++) { const k = this.tint(j === 0 || j === 4 ? color : o.bottom ?? color, 0.04); this.quad(a[j + 1], a[j], b[j], b[j + 1], k); if (!o.over) this.quad(a[j], a[j + 1], b[j + 1], b[j], this.tint(inside, 0.06)); } for (const e of [0, 5]) this.beam(plus(a[e], [0, 0.015, 0]), plus(b[e], [0, 0.015, 0]), 0.045, 0.04, o.rim ?? PALE, { no: 'fb' }); }
      if (square) { const a = ring(0); for (let j = 1; j < 5; j++) this.both(a[0], a[j + 1] ?? a[5], a[j], a[j], color); }
      if (!o.over) for (const t of o.seats ?? [-0.5, 0, 0.5]) { const s = st((t + 1) / 2 * n); this.box(s.w * 1.86, 0.035, square ? 0.26 : 0.09, PALE, 0, square ? -0.1 : -0.03, s.z); }
    });
  }

  panes() {
    const P = this.pane, n = P.length / 3, out = new Uint16Array(n * 4);
    for (let i = 0; i < n; i++) { const q = this.rooms[P[i * 3 + 2] - 1]; if (q) out.set(paneAt(P[i * 3], P[i * 3 + 1], q.w, q.h, q.seed), i * 4); }
    return new THREE.BufferAttribute(out, 4);
  }
  // keep: windows that are always lit while the place is open.
  done(kind, size = {}, { keep = [] } = {}) {
    // A place of two looks is still one mesh: what is only there open comes first, then what always is, then what is only there shut, and all that changes is
    // which stretch is drawn.
    const looks = this.looks, two = looks.length > 0, n = this.pos.length / 3, cuts = [0, n], snowCuts = [0, this.s0.length / 3];
    let runs = (from, to) => [[from, to]], snowRuns = runs;
    if (two) {
      const sort = (count, a, b, arrays, cut) => {
        const kind = new Uint8Array(count).fill(1); for (const l of looks) kind.fill(l.open ? 0 : 2, l[a], l[b]);
        const order = []; for (let q = 0; q < 3; q++) { for (let i = 0; i < count; i++) if (kind[i] === q) order.push(i); if (q < 2) cut[q] = order.length; }
        for (const k of arrays) { const was = this[k]; this[k] = new Array(was.length); order.forEach((from, i) => { for (let c = 0; c < 3; c++) this[k][i * 3 + c] = was[from * 3 + c]; }); }
        const at = new Uint32Array(count); order.forEach((from, i) => { at[from] = i; }); return at;
      };
      const at = sort(n, 'from', 'to', ['pos', 'col', 'base', 'pane'], cuts), snowAt = sort(this.s0.length / 3, 's0', 's1', ['s0', 's1', 'sc'], snowCuts);
      const through = at => (from, to) => { const out = []; for (let i = from; i < to; i++) { const j = at[i]; if (out.length && out.at(-1)[1] === j) out.at(-1)[1]++; else out.push([j, j + 1]); } return out; };
      runs = through(at); snowRuns = through(snowAt);
      for (const [id, list] of this.groups) this.groups.set(id, list.flatMap(q => runs(...q)));
      this.flags = this.flags.flatMap(f => runs(f.from, f.to).map(([from, to]) => ({ ...f, from, to })));
    }
    this.runs = runs;
    const g = new THREE.Group(), geo = new THREE.BufferGeometry(), glow = new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3), base = Float32Array.from(this.base), pos = new THREE.Float32BufferAttribute(this.pos, 3);
    geo.setAttribute('position', pos); geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); geo.setAttribute('glow', glow); if (this.rooms.length) geo.setAttribute('pane', this.panes()); geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox();
    const mesh = new THREE.Mesh(geo, material()); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); g.name = kind;
    const U = g.userData, { groups, flags } = this, touch = (at, from, to) => soil(at, from * 3, (to - from) * 3);
    const paint = (id, [r, q, b], k = 1) => { for (const [from, to] of groups.get(id) ?? []) { const A = glow.array; for (let i = from * 3; i < to * 3; i += 3) { A[i] = base[i] * r * k; A[i + 1] = base[i + 1] * q * k; A[i + 2] = base[i + 2] * b * k; } touch(glow, from, to); } };
    U.floors = size.floors ?? []; U.solids = size.solids ?? []; U.seats = size.seats ?? []; U.fires = size.fires ?? []; U.table = size.table; U.smoke = this.smoke;
    let night = 0, open = !two, power = null;
    const live = () => open && power !== 0;
    U.windows = this.windows.map(w => ({ ...w, mode: 'auto', set(mode) {
      this.mode = mode;
      if (!live()) paint(this.id, MODES.dark);
      else if (keep.includes(this.id) && (mode === 'auto' || mode === 'dark')) paint(this.id, WARM, 0.55 + 0.45 * night);
      else paint(this.id, mode === 'auto' ? WARM : MODES[mode] ?? MODES.dark, mode === 'auto' ? night * (w.dim ?? 1) : 1);
    } }));
    const all = () => { paint('lamps', WARM, live() ? night * 1.25 : 0); for (const w of U.windows) w.set(w.mode); };
    U.night = k => { night = Math.min(1, Math.max(0, k)); paint('lamps', WARM, live() ? night * 1.25 : 0); for (const w of U.windows) if (w.mode === 'auto' || keep.includes(w.id)) w.set(w.mode); };
    // Snow: made the first time any lies, then moved between bare and deep.
    let snow = null; const { s0, s1, sc } = this;
    const show = () => { if (!two) return; for (const [m, c, count] of [[mesh, cuts, n], [snow, snowCuts, s0.length / 3]]) if (m) { if (open) m.geometry.setDrawRange(0, c[1]); else m.geometry.setDrawRange(c[0], count - c[0]); } };
    U.snow = k => {
      k = Math.min(1, Math.max(0, k));
      if (k < 0.02 || !s0.length) { if (snow) snow.visible = false; return; }
      if (!snow) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(s1, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); q.computeVertexNormals(); q.computeBoundingSphere(); snow = new THREE.Mesh(q, material()); snow.castShadow = snow.receiveShadow = true; snow.name = 'snow'; g.add(snow); show(); }
      const at = snow.geometry.attributes.position, t = 0.12 + 0.88 * k;
      for (let i = 0; i < s0.length; i++) at.array[i] = s0[i] + (s1[i] - s0[i]) * t;
      at.needsUpdate = true; snow.visible = true;
    };
    if (two) {
      // `also`: what else a place does as it opens or shuts, or as its light is put on or out (lit: whether the big light is burning).
      const also = [], tell = () => { const lit = power === null ? open : !!power; for (const f of also) f({ open, lit, live: live(), night }); };
      U.open = k => { open = k >= 0.5; U.isOpen = open; show(); all(); tell(); };
      U.light = (k = null) => { power = k; all(); tell(); };
      const was = U.night; U.night = k => { was(k); tell(); };
      U.also = f => { also.push(f); tell(); };
    }
    const still = Float32Array.from(this.pos);
    // Called once it is placed. height(x, z): the bare land in the world.
    if (this.drapes.length) U.drape = height => {
      const seen = new Map(), v = new THREE.Vector3(), node = (i, j) => { const key = i * 4096 + j; if (!seen.has(key)) { v.set(i / 2, 0, j / 2); g.localToWorld(v); seen.set(key, height(v.x, v.z) - g.position.y); } return seen.get(key); };
      const low = (x, z) => { const i = Math.floor(x * 2), j = Math.floor(z * 2), a = x * 2 - i, b = z * 2 - j; return (node(i, j) * (1 - a) + node(i + 1, j) * a) * (1 - b) + (node(i, j + 1) * (1 - a) + node(i + 1, j + 1) * a) * b; };
      const down = (list, arrays) => { for (const [from, to] of list) for (let i = from * 3; i < to * 3; i += 3) { const y = low(arrays[0][i], arrays[0][i + 2]); for (const a of arrays) a[i + 1] += y; } };
      for (const d of this.drapes) { down(runs(d.from, d.to), [pos.array, still]); down(snowRuns(d.s0, d.s1), [s0, s1]); }
      const move = q => q.low ? { ...q, y: q.y + low(q.x, q.z) } : q; U.seats = U.seats.map(move); U.fires = U.fires.map(move);
      pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox();
    };
    U.tick = t => {
      for (const f of flags) {
        for (let i = f.from; i < f.to; i++) { const x = still[i * 3] - f.o[0], y = still[i * 3 + 1] - f.o[1], z = still[i * 3 + 2] - f.o[2], s = (x * f.d[0] + y * f.d[1] + z * f.d[2]) / f.len, w = Math.sin(t * 5.2 - s * 5 + f.phase) * f.amp * s + Math.sin(t * 2.1 + f.phase) * f.amp * 0.6 * s; pos.array[i * 3] = still[i * 3] + f.side[0] * w; pos.array[i * 3 + 1] = still[i * 3 + 1] + f.side[1] * w; pos.array[i * 3 + 2] = still[i * 3 + 2] + f.side[2] * w; }
        touch(pos, f.from, f.to);
      }
      if (live()) U.windows.forEach((w, i) => { if (w.mode === 'candle') paint(w.id, MODES.candle, 0.82 + 0.12 * Math.sin(t * 9 + i * 2) + 0.1 * Math.sin(t * 23 + i) * Math.sin(t * 3.1)); });
    };
    U.triangles = () => two ? { open: cuts[1] / 3, shut: (n - cuts[0]) / 3, snow: snowCuts[1] / 3 } : { bare: n / 3, snow: s0.length / 9 };
    if (two) U.open(0);
    return g;
  }
}

// ---- The one big light of an outpost: a soft round glow, no shaft. Close to, it is `size` across; from far off it never gets smaller than a bright star, and
// it is drawn past where the land stops being, so on a clear evening it shows from the top of the island. Mist and rain take it. gain(way, t): how bright toward somebody
// in that direction (a heading in the building's own frame) at t seconds.
let soft = null;
function beacon(g, [x, y, z], { size = 5, color = 0xffd79a, day = 0, gain = null } = {}) {
  if (!soft) {
    const S = 64, px = new Uint8Array(S * S * 4); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const r = Math.min(1, Math.hypot(i - 31.5, j - 31.5) / 31), q = (j * S + i) * 4; px[q] = px[q + 1] = px[q + 2] = 255; px[q + 3] = Math.min(1, (1 - r) ** 2.6 + 0.8 * Math.max(0, 1 - r * 4)) * 255; }
    soft = new THREE.DataTexture(px, S, S); soft.magFilter = soft.minFilter = THREE.LinearFilter; soft.colorSpace = THREE.SRGBColorSpace; soft.needsUpdate = true;
  }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })), p = new THREE.Vector3(), eye = new THREE.Vector3(), way = new THREE.Vector3(), turn = new THREE.Quaternion();
  halo.position.set(x, y, z); halo.name = 'halo'; halo.renderOrder = 4; halo.userData.far = true; halo.frustumCulled = false; halo.visible = false; g.add(halo);
  let bright = 0;
  halo.onBeforeRender = (r, scene, cam) => {
    p.set(x, y, z).applyMatrix4(g.matrixWorld); eye.setFromMatrixPosition(cam.matrixWorld); way.copy(eye).sub(p);
    const d = way.length() || 1, haze = scene.fog?.far ? Math.exp(-((d / (scene.fog.far * 6)) ** 2)) : 1;
    let s = Math.max(size, d * 0.075), k = 1; way.divideScalar(d); const near = Math.min(0.8 + 180 * THREE.MathUtils.smoothstep(way.y, 0.08, 0.14), d * 0.3); p.addScaledVector(way, near); s *= 1 - near / d;   // a touch nearer than the lamp, not half sunk in it; and from high above, past the trees and the low rise beside it
    if (gain) { const w = way.clone().applyQuaternion(g.getWorldQuaternion(turn).invert()); k = gain(Math.atan2(w.x, w.z), performance.now() / 1000); }
    if (d > cam.far * 0.92) { const q = cam.far * 0.92 / d; p.sub(eye).multiplyScalar(q).add(eye); s *= q; }
    halo.matrixWorld.makeScale(s, s, s).setPosition(p); halo.material.opacity = bright * haze * k;
  };
  g.userData.also(({ lit, night }) => { bright = lit ? Math.min(1, day + night * 2.2) : 0; halo.visible = bright > 0.01; });
  return halo;
}

// Smoke from a chimney, while somebody is home: a few round puffs that swell, lean with the breeze and thin away. One mesh; the shader moves it.
let puffs = null; const clock = { value: 0 };
export function smokes(g, { x, y, z }) {
  if (!puffs) {
    puffs = new THREE.MeshLambertMaterial({ color: 0xe4e2dd, flatShading: true, transparent: true, opacity: 0.5, depthWrite: false });
    puffs.onBeforeCompile = function (s, renderer) {
      THREE.Material.prototype.onBeforeCompile.call(this, s, renderer);   // sky.js gives every material the light there, the mist and the haze with it
      s.uniforms.puffT = clock;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 puff;\nuniform float puffT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat pk = fract(puff.x + puffT * 0.075);\ntransformed = transformed * (0.3 + 1.5 * pk) * (1.0 - smoothstep(0.7, 1.0, pk)) + vec3(2.6 * pk * pk + 0.2 * sin(puff.y + pk * 7.0), 4.6 * pk, 0.8 * pk * pk + 0.16 * cos(puff.y * 2.0 + pk * 5.0));');
    };
    puffs.customProgramCacheKey = () => 'country-smoke';
  }
  const at = [], tag = [], N = 8; for (let i = 0; i < N; i++) { const b = new THREE.IcosahedronGeometry(0.42, 0).rotateY(i * 1.7).rotateX(i).attributes.position; for (let j = 0; j < b.count; j++) { at.push(b.getX(j), b.getY(j), b.getZ(j)); tag.push(i / N, i * 2.4); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geo.setAttribute('puff', new THREE.Float32BufferAttribute(tag, 2)); geo.computeVertexNormals(); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(1.2, 2.4, 0.4), 4);
  const m = new THREE.Mesh(geo, puffs); m.position.set(x, y, z); m.name = 'smoke'; m.userData.noMirror = true; m.onBeforeRender = () => { clock.value = performance.now() / 1000 % 4000; }; g.add(m);
  g.userData.also(({ open }) => { m.visible = open; });
}
// Small things, in a mesh of their own that is there only while the place is open and you are close by (ownBuildings.js says how near).
function nook(g, kind, seed, draw, reach = 60) {
  const k = new Kit(seed); let more = null; k.only(1, () => { more = draw(k); });
  for (const id of k.groups.keys()) if (id !== 'lamps') k.window1(id, [0, 0, 0], 1, 1, 0);
  const n = k.done(kind, {}, { keep: [...k.groups.keys()] }), U = n.userData; let open = false, close = true; n.children[0].castShadow = false;
  U.open(1); g.add(n);
  const show = () => { n.visible = open && close; };
  g.userData.also(w => { open = w.open; U.light(w.live ? 1 : 0); U.night(w.night); show(); });
  g.userData.near = far => { const was = close; close = far < reach; if (close !== was) show(); };
  return { n, k, more };
}
// What falls out of its windows while it is lit.
function spills(g, list) { g.userData.spill = list; list.stamp = 0; g.userData.also(w => { const on = w.live ? 1 : 0; if (list[0].on === on) return; for (const s of list) s.on = on; list.stamp++; }); }
const colors = (o, d) => { const v = {}; for (const k of Object.keys(d)) v[k] = o?.[k] ?? d[k]; return v; };
// Below the ground, for where it falls away.
const foot = (k, w, d, color, x = 0, z = 0) => k.box(w, 1.6, d, color, x, -0.8, z, { no: 'tu' });

// Something put away under a sheet, tied down: x, z its middle.
function tarp(k, x, y, z, w, h, d, color) {
  const p = (i, j) => { const u = i / 4, v = j / 3, top = v > 0 && v < 1 ? 1 : 0.16, dip = i % 2 ? 0.9 : 1.02; return [x + (u - 0.5) * w * (top < 1 ? 1.12 : 1), y + h * top * (i === 0 || i === 4 ? 0.8 : dip) * (j === 1 ? 0.92 : 1), z + (v - 0.5) * d * (top < 1 ? 1.35 : 0.9)]; };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const q = k.tint(color, 0.07); k.quad(p(i, 2 - j + 1), p(i + 1, 2 - j + 1), p(i + 1, 2 - j), p(i, 2 - j), j === 0 ? q.map(c => c * 0.8) : q); }
  for (const [i, e] of [[0, -1], [4, 1]]) { const a = p(i, 0), b = p(i, 1), c = p(i, 2), f = p(i, 3), q = k.tint(color, 0.05).map(n => n * 0.75); if (e < 0) { k.quad(a, f, c, b, q); } else k.quad(f, a, b, c, q); }
  for (const u of [-0.25, 0.25]) k.beam([x + u * w, y + h * 0.99, z - d * 0.1], [x + u * w, y + 0.1, z + d * 0.7], 0.025, 0.025, 0xd8c7a0, { no: 'fb' }); k.cap(w, d * 0.5, x, y + h * 0.9, z, 0.14);
}
// What a place is shut up with, the same grey boards on all of them. In a wall's frame, over a hole by its middle: `n` rough planks across, not quite straight, and one nailed over them.
const RAW = 0x9a9184;
function boarded(k, u, v, w, h, n, z = 0.1, o = {}) {
  const gap = h / n; for (let i = 0; i < n; i++) k.box(w + 0.16 + k.dice() * 0.12, gap * (o.tight ? 0.95 : 0.74), 0.04, RAW, u + (k.dice() - 0.5) * 0.08, v + (i + 0.5 - n / 2) * gap, z, { r: [0, 0, (k.dice() - 0.5) * 0.05], by: 0.12, no: 'b' });
  if (o.brace !== false) k.beam([u - w * 0.4, v - h * 0.42, z + 0.04], [u + w * (o.lean ?? 0.4), v + h * 0.42, z + 0.04], 0.035, 0.15, 0x857c70, { no: 'fb' });
}
// A paper notice in a frame of its own: a line big, a line small.
function notice(k, u, v, z, w, h, big, small, roll = 0) { k.put(u, v, z, [0, 0, roll], () => { k.box(w, h, 0.03, 0xe6dcc2, 0, 0, 0, { no: 'b' }); k.text(big, 0, h * 0.17, 0.018, h * 0.3, 0x9a3b2c, { max: w * 0.86 }); k.text(small, 0, -h * 0.24, 0.018, h * 0.19, 0x4b463d, { max: w * 0.86 }); }); }

// ---- The buildings.
// The hut at the top: a stone foot, squared dark logs, its whole west gable glass, and through it a long table, a red pot and a fire. Shut, the glass is behind shutters,
// the doors are barred and there is only the thermometer to look at. Open, the top halves of the doors are back, there are flags, and the lamp on the prow is lit.
function tophut(o = {}) {
  const k = new Kit(o.seed ?? 11), c = colors(o, { color: 0x7a5639, roof: 0x7a6c5c, trim: 0x4a3526, sign: 'THE TOP HUT' }), W = 7, D = 4.5, F = 0.55, E = 2.75, P = 6.5, m = (P - E) / W, over = u => E + m * (W - Math.abs(u - W));
  foot(k, 14.2, 9.2, 0x6f6c65);
  const G = [[0, E], [7, P], [14, E]];
  // The front. The windows are open: what is behind them is the room itself.
  k.wall([-W, D], [W, D], 0, () => {
    k.face(14, 0, 0.98, 'stone', STONE, [[5.85, 0, 8.15, 2]], { big: 1.9, deep: 0.1 });
    k.face(14, 0.98, 2.95, 'log', c.color, [[1.35, 0.98, 5.35, 2.72], [5.75, 0, 8.25, 2.8], [8.65, 0.98, 12.65, 2.72]], { dv: 0.4 });
    k.face(14, 2.95, G, 'board', c.color, [[3.2, 0, 10.8, 99]], { dv: 0.4 });
    for (const u of [3.35, 10.65]) for (const v of [0.98 - 0.02, 2.72]) k.box(4.2, 0.16, 0.24, c.trim, u, v, 0.05, { s: v < 2 ? 0.14 : 0 });
    for (const s of [1.35, 8.65]) for (let i = 0; i <= 3; i++) k.box(i % 3 ? 0.08 : 0.17, 1.74, i % 3 ? 0.12 : 0.24, c.trim, s + i * 4 / 3, 1.85, 0.03, { no: 'tu' });
    k.box(14.1, 0.26, 0.34, c.trim, 7, 2.98, 0.06, { s: 0.12 });
    for (const u of [3.2, 5.1, 7, 8.9, 10.8]) k.box(0.15, over(u) - 3.1, 0.22, c.trim, u, (over(u) + 3.0) / 2, 0.02, { no: 'tu' });
    k.box(5.6, 0.12, 0.16, c.trim, 7, 4.55, 0.04);
    for (const e of [-1, 1]) k.beam([7 + e * 7.05, E - 0.14, 0.08], [7, P - 0.12, 0.08], 0.3, 0.3, c.trim, { no: 'fb' });
    k.board(c.sign, 7, 3.42, 0.28, 3.1, 0.5, 0x2f2419, 0xe9cf97);
    // A big thermometer, for whoever comes by.
    k.box(0.44, 1.5, 0.06, 0xefe6cf, 13.33, 1.85, 0.12, { s: 0.06 }); k.box(0.07, 1.0, 0.03, 0xffffff, 13.33, 1.98, 0.155, { no: 'b' }); k.box(0.045, 0.42, 0.03, 0xc8281e, 13.33, 1.67, 0.17, { no: 'b' }); k.tub(0.1, 0.1, 0.05, 8, 0xc8281e, 13.33, 1.38, 0.17, { lie: true }); for (let i = 0; i < 7; i++) k.box(i % 2 ? 0.07 : 0.12, 0.02, 0.01, IRON, 13.46 - (i % 2 ? 0.02 : 0), 1.54 + i * 0.14, 0.152, { no: 'blrtu' });
    k.only(0, () => {
      for (const e of [-1, 1]) { const u = 7 + e * 0.52; k.door(u, F, 0.96, 2.05, 0x7c2f25, { trim: c.trim, light: 'room', planks: 4, iron: true, sill: TIMBER }); }
      // Shutters over all of the glass, painted once: big ones below, a wall of boards in the gable.
      const paint = 0x5d7468;
      for (const u of [3.35, 10.65]) { for (let i = 0; i < 10; i++) k.box(0.4, 1.86, 0.05, paint, u + (i - 4.5) * 0.4, 1.85, 0.19, { no: 'blr', by: 0.12 }); for (const e of [-1, 1]) { for (const v of [1.2, 2.5]) k.box(1.9, 0.15, 0.05, 0x4b5f55, u + e * 1.0, v, 0.235, { no: 'b' }); k.beam([u + e * 1.0 - 0.85, 1.28, 0.235], [u + e * 1.0 + 0.85, 2.42, 0.235], 0.04, 0.14, 0x4b5f55, { no: 'fb' }); } }
      k.put(0, 0, 0.14, [], () => k.face(14, 3.08, G, 'board', paint, [[0, 0, 3.2, 99], [10.8, 0, 14, 99]], { dv: 0.4 }));
      k.quad([5.36, 0, -0.03], [8.64, 0, -0.03], [8.64, 2.95, -0.03], [5.36, 2.95, -0.03], 0x1d1712);      // dark, where the light would come through beside the frame
      // A bar across the doors, a padlock, and when to come back.
      k.box(2.6, 0.2, 0.09, TIMBER, 7, 1.42, 0.17); for (const e of [-1, 1]) k.box(0.1, 0.36, 0.13, IRON, 7 + e * 0.95, 1.42, 0.17, { no: 'b' }); k.box(0.17, 0.2, 0.09, BRASS, 7, 1.24, 0.24); k.box(0.11, 0.1, 0.03, IRON, 7, 1.38, 0.24);
      notice(k, 7, 2.02, 0.12, 1.5, 0.62, 'SHUT', 'BACK IN DECEMBER', -0.03);
    });
    k.only(1, () => {
      // The doors: the lower halves to, the upper halves back against the logs, and the warm in between.
      for (const e of [-1, 1]) {
        const u = 7 + e * 0.52; k.box(0.13, 2.05, 0.15, c.trim, 7 + e * 1.065, F + 1.02, 0.03, { no: 'btu' });
        for (let i = 0; i < 4; i++) k.box(0.23, 1.0, 0.06, 0x9c3a2c, u + (i - 1.5) * 0.24, F + 0.5, -0.01, { no: 'lru', by: 0.09 }); k.box(0.88, 0.1, 0.03, IRON, u, F + 0.24, 0.035, { no: 'b' }); k.box(0.98, 0.06, 0.2, PALE, u, F + 1.02, 0.03);
        k.put(7 + e * 1.02, F + 1.54, 0.1, [0, e * -0.42], () => { k.box(0.94, 0.96, 0.06, 0x9c3a2c, e * 0.47, 0, 0); k.box(0.8, 0.1, 0.09, IRON, e * 0.42, 0.24, 0); k.quad([e * 0.47 - 0.26, -0.3, 0.033], [e * 0.47 + 0.26, -0.3, 0.033], [e * 0.47 + 0.26, 0.12, 0.033], [e * 0.47 - 0.26, 0.12, 0.033], GLASS, SKYLIT); });
      }
      k.box(2.4, 0.16, 0.18, c.trim, 7, F + 2.12, 0.04, { no: 'b' }); k.box(2.2, 0.08, 0.3, TIMBER, 7, F + 0.02, 0.1, { no: 'bu' });
      // Skis by the glass on the left, a slate on the right that has said the same thing since summer.
      for (const [u, t, col] of [[0.38, 0.07, 0xc23a30], [0.56, 0.05, 0xc23a30], [0.86, -0.05, 0x3a7d92], [1.02, -0.03, 0x3a7d92]]) k.put(u, 1.55, 0.24, [-0.05, 0, t], () => { k.box(0.085, 1.85, 0.03, col, 0, 0, 0, { no: 'bu' }); k.box(0.085, 0.2, 0.03, col, 0, 1.0, 0.03, { r: [0.35, 0, 0], no: 'u' }); k.box(0.07, 0.24, 0.07, IRON, 0, -0.15, 0.04, { no: 'b' }); });
      k.put(9.05, F + 0.5, 1.5, [-0.16, -0.12], () => { k.box(0.8, 1.05, 0.05, PALE, 0, 0, 0); k.box(0.68, 0.9, 0.05, 0x26302c, 0, 0.02, 0.012, { no: 'b' }); k.text('FONDUE', 0, 0.22, 0.042, 0.16, 0xf3e3b8, { max: 0.58 }); k.text('SOON', 0, -0.1, 0.042, 0.2, 0xf0a98c, { max: 0.5 }); k.beam([0, 0.4, -0.05], [0, -0.52, -0.42], 0.05, 0.05, PALE); });
    });
  });
  k.wall([W, D], [W, -D], 0, () => { k.face(9, 0, 0.98, 'stone', STONE, [], { big: 2.3, deep: 0.1 }); k.face(9, 0.98, E, 'log', c.color, [[1.2, 1.2, 2.6, 2.3], [6.4, 1.2, 7.8, 2.3]], { dv: 0.44 }); k.window('s1', 1.9, 1.75, 1.4, 1.1, { trim: c.trim, curtain: 0xb0432f }); k.window('s2', 7.1, 1.75, 1.4, 1.1, { trim: c.trim, curtain: 0xb0432f }); k.logs(4.5, 0.04, 0.4, 13, 5); for (const e of [-1, 1]) k.box(0.08, 1.2, 0.5, TIMBER, 4.5 + e * 1.36, 0.55, 0.4); for (const u of [1.9, 7.1]) k.only(0, () => boarded(k, u, 1.75, 1.4, 1.1, 4, 0.13)); });
  k.wall([-W, -D], [-W, D], 0, () => { k.face(9, 0, 0.98, 'stone', STONE, [], { big: 2.3, deep: 0.1 }); k.face(9, 0.98, E, 'log', c.color, [[1.2, 1.2, 2.6, 2.3], [6.4, 1.2, 7.8, 2.3]], { dv: 0.44 }); k.window('n1', 1.9, 1.75, 1.4, 1.1, { trim: c.trim, curtain: 0xb0432f }); k.window('n2', 7.1, 1.75, 1.4, 1.1, { trim: c.trim, curtain: 0xb0432f });
    k.put(4.5, 1.75, 0.13, [0, 0, 0], () => { for (const e of [-1, 1]) k.put(e * 0.32, 0, 0, [0, 0, e * 0.25], () => { for (let i = 0; i < 6; i++) { const p = t => { const a = t * 1.0472; return [Math.sin(a) * 0.18, Math.cos(a) * 0.4 + (Math.cos(a) < -0.9 ? -0.12 : 0), 0]; }; k.beam(p(i), p(i + 1), 0.035, 0.04, PALE, { no: 'fb' }); } for (const y of [-0.16, 0.12]) k.box(0.3, 0.03, 0.02, TIMBER, 0, y, 0, { no: 'blr' }); }); }); for (const u of [1.9, 7.1]) k.only(0, () => boarded(k, u, 1.75, 1.4, 1.1, 4, 0.13)); });
  k.wall([W, -D], [-W, -D], 0, () => { k.face(14, 0, 0.98, 'stone', STONE, [], { big: 2.3, deep: 0.1 }); k.face(14, 0.98, 2.95, 'log', c.color, [[2.3, 1.2, 3.7, 2.3], [10.3, 1.2, 11.7, 2.3]], { dv: 0.5 }); k.face(14, 2.95, G, 'board', c.color, [], { dv: 0.88 }); k.box(14.1, 0.24, 0.2, c.trim, 7, 2.98, 0.06, { s: 0.1 }); k.window('b1', 3, 1.75, 1.4, 1.1, { trim: c.trim }); k.window('b2', 11, 1.75, 1.4, 1.1, { trim: c.trim }); k.window('b3', 7, 4.3, 1.2, 1.1, { trim: c.trim }); for (const u of [3, 11]) k.only(0, () => boarded(k, u, 1.75, 1.4, 1.1, 4, 0.13)); for (const e of [-1, 1]) k.beam([7 + e * 7.05, E - 0.14, 0.06], [7, P - 0.12, 0.06], 0.26, 0.26, c.trim, { no: 'fb' }); });
  for (const x of [-W, W]) for (const z of [-D, D]) for (let i = 0; i < 4; i++) { const y = 1.2 + i * 0.44; k.box(i % 2 ? 0.26 : 0.62, 0.33, i % 2 ? 0.62 : 0.26, c.color, x, y, z, { by: 0.1, s: i === 3 ? 0.06 : 0 }); }     // log ends past the corners
  // The room, which nobody can see into while it is shut.
  k.only(1, () => {
  k.dim = 0.62;
  k.glow('room', 1.0, () => {
    const X = 6.8, Z = 4.3, wood = 0x9a6d43;
    const planks = Array.from({ length: 24 }, () => k.tint(0x7a5536, 0.07)), logs = Array.from({ length: 5 }, () => k.tint(wood, 0.1)), beams = Array.from({ length: 8 }, () => k.tint(0x6e4a2e, 0.06));
    k.sheet([-X, F, Z], [X, F, Z], [X, F, -Z], [-X, F, -Z], 24, 6, i => planks[i]); k.sheet([-X, F, -Z], [X, F, -Z], [X, F + 2.25, -Z], [-X, F + 2.25, -Z], 10, 5, (i, j) => logs[j]);
    k.tri([-X, E + 0.1, -Z + 0.01], [X, E + 0.1, -Z + 0.01], [0, P - 0.1, -Z + 0.01], k.tint(wood, 0.02));
    k.sheet([-X, F, Z], [-X, F, -Z], [-X, E + 0.1, -Z], [-X, E + 0.1, Z], 5, 5, (i, j) => logs[j]); k.sheet([X, F, -Z], [X, F, Z], [X, E + 0.1, Z], [X, E + 0.1, -Z], 5, 5, (i, j) => logs[j]);
    k.sheet([-X, E + 0.1, -Z], [0, P - 0.05, -Z], [0, P - 0.05, Z], [-X, E + 0.1, Z], 4, 8, (i, j) => beams[j]); k.sheet([X, E + 0.1, Z], [0, P - 0.05, Z], [0, P - 0.05, -Z], [X, E + 0.1, -Z], 4, 8, (i, j) => beams[j]);
    for (const z of [-2.2, 0.6]) { const no = 'fb'; k.beam([-X, E + 0.02, z], [X, E + 0.02, z], 0.2, 0.24, TIMBER, { no }); k.beam([0, E, z], [0, P - 0.2, z], 0.2, 0.2, TIMBER, { no }); for (const e of [-1, 1]) k.beam([e * X, E, z], [0, P - 0.2, z], 0.2, 0.2, TIMBER, { no }); }
    // A hearth and its chimney breast.
    k.box(2.6, 1.7, 0.7, STONE, 0, F + 0.85, -Z + 0.3); k.box(1.5, 3.6, 0.5, STONE, 0, F + 3, -Z + 0.2); k.box(3, 0.14, 0.9, TIMBER, 0, F + 1.72, -Z + 0.35); for (const [x, col] of [[-1.1, 0x3a7d92], [-0.7, BRASS], [0.9, 0xc23a30]]) k.tub(0.08, 0.1, 0.26, 5, col, x, F + 1.92, -Z + 0.4);
    for (const x of [-4.4, 4.4]) { k.box(2.4, 1.9, 0.35, TIMBER, x, F + 0.95, -Z + 0.2); for (let i = 0; i < 15; i++) k.box(0.1, 0.34, 0.2, [0xb0432f, 0x3a6b7a, 0xd3a94a, 0x5c7a4a, 0xe8dcc0][i % 5], x - 1 + (i % 5) * 0.46, F + 0.5 + ((i / 5) | 0) * 0.55, -Z + 0.42, { no: 'blrtu' }); }
    // The table, laid for ten.
    for (const x of [-3.35, 3.35]) {
      k.box(3.9, 0.08, 0.95, PALE, x, F + 0.78, 2.6, { no: 'bu' }); for (const e of [-1.6, 1.6]) k.box(0.12, 0.74, 0.7, TIMBER, x + e, F + 0.37, 2.6, { no: 'btu' });
      for (const z of [1.8, 3.4]) { k.box(3.7, 0.06, 0.3, PLANK, x, F + 0.45, z, { no: 'bu' }); for (const e of [-1.5, 1.5]) k.box(0.1, 0.42, 0.26, TIMBER, x + e, F + 0.21, z, { no: 'btu' }); }
      for (let i = 0; i < 5; i++) for (const z of [2.3, 2.9]) { { const u = x - 1.5 + i * 0.75, q = m => [u + Math.cos(m * 1.0472) * 0.14, F + 0.835, z - Math.sin(m * 1.0472) * 0.14], w = k.tint(WHITE, 0.03); for (let m = 1; m < 5; m++) k.tri(q(0), q(m), q(m + 1), w); } if ((i + (z > 2.5)) % 2) k.tub(0.045, 0.04, 0.11, 5, [0x3a7d92, 0xc23a30, WHITE][i % 3], x - 1.25 + i * 0.75, F + 0.88, z + 0.05); }
      k.box(0.5, 0.03, 0.24, PLANK, x + 0.95, F + 0.84, 2.6); k.lump(0.13, 0xc98f4a, x + 0.95, F + 0.92, 2.6, [1.6, 0.8, 0.9]);
    }
    for (const x of [-3.5, 3.2]) { k.tub(0.13, 0.15, 0.1, 6, IRON, x, F + 0.87, 2.6, { open: true }); k.tub(0.24, 0.17, 0.2, 8, 0xc8281e, x, F + 1.03, 2.6, { end: 0xf2d06a }); k.beam([x + 0.22, F + 1.06, 2.6], [x + 0.46, F + 1.1, 2.6], 0.04, 0.04, IRON); for (const [a, b] of [[0.2, 0.16], [-0.18, 0.2], [0.05, -0.22]]) k.beam([x + a * 0.3, F + 1.1, 2.6 + b * 0.3], [x + a * 1.2, F + 1.42, 2.6 + b * 1.3], 0.015, 0.015, BRASS, { no: 'fb' }); }
  });
  k.dim = 1;
  k.glow('room', 0.42, () => k.box(1.1, 0.8, 0.05, 0xff7a14, 0, F + 0.55, -4.3 + 0.67));
  k.glow('room', 1.25, () => { k.lump(0.3, 0xffb040, 0, F + 0.45, -3.55, [1.2, 1, 0.3]); for (const x of [-4.6, -2.2, 2.2, 4.6]) k.tub(0.05, 0.09, 0.12, 5, 0xffe6ae, x, F + 1.72, 2.6, { under: true, open: true }); });
  for (const x of [-4.6, -2.2, 2.2, 4.6]) { k.tub(0.05, 0.22, 0.18, 8, 0x7c2f25, x, F + 1.84, 2.6, { open: true }); k.beam([x, F + 1.9, 2.6], [x, Math.min(P - 0.4, E + m * (W - Math.abs(x))), 2.6], 0.02, 0.02, IRON, { no: 'fb' }); }
  });
  k.window1('room', [0, 2.6, D], 10, 3, 0);
  // The roof, well out over the deck, on a truss.
  k.gable({ x0: -W, x1: W, z0: -D, z1: D, along: 'z', eave: E, peak: P, out: 0.95, ends: [0.7, 1.9], kind: 'shingle', color: c.roof, trim: c.trim, moss: 0.03, deep: 0.55, course: 0.72, piece: 1.9, icicles: true, lift: 0.3, thick: 0.2 });
  const T = D + 1.6; for (const e of [-1, 1]) { k.beam([e * 7.75, E - 0.42, T], [0, P + 0.03, T], 0.24, 0.22, c.trim, { no: 'fb' }); k.beam([e * 6.9, F, T], [e * 6.9, E + 0.05, T], 0.26, 0.26, c.trim); k.beam([e * 6.9, 1.9, T], [e * 6.1, E + 0.36, T], 0.14, 0.14, c.trim); k.box(0.42, 0.3, 0.42, STONE, e * 6.9, F + 0.15, T); k.beam([e * 1.7, 5.25, T], [0, 4.7, T], 0.14, 0.14, c.trim); }
  k.box(5, 0.22, 0.2, c.trim, 0, 5.2, T, { s: 0.12 }); k.box(0.2, 1.7, 0.2, c.trim, 0, 5.75, T);
  // Stove pipe.
  k.tub(0.13, 0.13, 2, 8, 0x3c4144, 2.7, 6.2, -1.7); k.tub(0.2, 0.26, 0.12, 8, 0x3c4144, 2.7, 5.55, -1.7, { open: true }); k.only(1, () => k.tub(0.04, 0.28, 0.14, 8, 0x3c4144, 2.7, 7.32, -1.7, { s: 0.1 })); k.only(0, () => k.tub(0.19, 0.17, 0.3, 8, 0x8d9490, 2.7, 7.24, -1.7, { s: 0.1 }));   // a bucket over it till December
  k.smoke.push({ x: 2.7, y: 7.45, z: -1.7 });
  // The deck.
  k.boards(-7, 7, D, 10, F, 0x9a7752, { edge: 0.3, trim: TIMBER, w: 0.25 });
  k.quad([-7, -1, 9.9], [7, -1, 9.9], [7, 0.3, 9.9], [-7, 0.3, 9.9], 0x2e2720); for (const e of [-1, 1]) k.quad(...(e > 0 ? [[6.9, -1, 9.9], [6.9, -1, 4.5], [6.9, 0.3, 4.5], [6.9, 0.3, 9.9]] : [[-6.9, -1, 4.5], [-6.9, -1, 9.9], [-6.9, 0.3, 9.9], [-6.9, 0.3, 4.5]]), 0x2e2720);
  for (const x of [-6.8, -4.6, -2.6, 2.6, 4.6, 6.8]) k.box(0.2, 1.6, 0.2, TIMBER, x, -0.5, 9.93);
  k.box(5, 0.07, 0.42, 0x9a7752, 0, 0.335, 10.2, { no: 'bu' }); k.box(5, 0.07, 0.42, 0x9a7752, 0, 0.155, 10.6, { no: 'bu' }); k.box(5, 0.9, 0.05, TIMBER, 0, -0.14, 10.0); k.box(5, 0.9, 0.05, TIMBER, 0, -0.32, 10.4);
  for (const e of [-1, 1]) {                                                              // rails at both ends, and round the corners
    const X = e * 6.9; for (const z of [6.1, 7.4, 8.65, 9.9]) k.box(0.13, 1.05, 0.13, c.trim, X, F + 0.52, z, { no: 'tu' }); k.box(0.17, 0.08, 3.9, PLANK, X, F + 1.06, 8, { s: 0.16 }); for (const y of [0.38, 0.72]) k.box(0.05, 0.08, 3.8, PLANK, X, F + y, 8);
    k.bench(e * 4.65, F, 8.75, 3.9, 0, { back: false, color: PALE, s: 0.03 }); k.only(1, () => k.bench(e * 4.3, F, 4.95, 2.4, 0, { color: PALE }));
    k.box(0.12, 3.3, 0.12, c.trim, X, F + 1.65, 9.9, { s: 0.1 }); k.lamp(X, F + 2.55, 10.08, 1.3); k.beam([X, F + 2.8, 9.9], [X, F + 2.8, 10.12], 0.04, 0.04, IRON);
    k.only(1, () => { k.string([X, F + 3.25, 9.9], [e * 0.5, 5.15, T + 0.1], 0.5, 8, 'bulbs'); k.string([X, F + 3.2, 9.9], [e * 6.95, E + 0.1, T + 0.1], 0.25, 6, [0xc23a30, 0xe8c35a, 0x3a7d92, WHITE, 0x5c8a5a]); });
    k.cap(4.6, 4.9, e * 4.45, F + 0.002, 7.3, 0.17); k.cap(1.5, 0.4, e * 1.7, 0.372, 10.2, 0.13); k.cap(1.3, 0.4, e * 1.8, 0.192, 10.6, 0.14);
  }
  k.box(0.09, 7.2, 0.09, 0xd8d2c4, -6.9, 3.6, 10.15); k.lump(0.11, BRASS, -6.9, 7.25, 10.15); k.only(1, () => k.flag(-6.85, 7.1, 10.15, [1, 0, 0.25], 1.7, 0.85, 0xc23a30, { stripe: null, n: 6 }));
  k.box(0.3, 0.55, 0.3, TIMBER, 6.3, F + 0.28, 5.0); k.tub(0.04, 0.04, 0.02, 5, IRON, 6.3, F + 0.57, 5.0);
  // While it is shut: the benches from the wall stacked under a tarp, and what the wind has left on the deck.
  k.only(0, () => { tarp(k, -4.3, F, 5.15, 2.6, 0.95, 0.8, 0x5b7f96); for (const [x, z, w] of [[4.6, 4.95, 2.6], [0.4, 4.8, 1.5], [-6.3, 7.6, 0.9], [5.9, 8.2, 1.1]]) for (let i = 0; i < 9; i++) k.put(x + (k.dice() - 0.5) * w, F + 0.02 + k.dice() * 0.04, z + (k.dice() - 0.5) * 0.7, [k.dice() * 0.5, k.dice() * 6, k.dice() * 0.5], () => { const q = k.tint([0xb06a2c, 0x8f5a2c, 0xc08a3a][i % 3], 0.1); k.tri([-0.09, 0, 0.05], [0.09, 0, 0.05], [0, 0, -0.1], q); }); });
  // The lamp out on the prow: the light you ride home to.
  const L = [0, 6.05, D + 2.35]; k.beam([0, P + 0.12, T - 0.3], [0, P + 0.12, L[2] + 0.12], 0.14, 0.16, c.trim); k.beam([0, 5.75, T + 0.05], [0, P + 0.05, L[2] - 0.1], 0.1, 0.1, c.trim, { no: 'fb' }); k.lamp(...L, 2.4); k.beam([L[0], L[1] + 0.4, L[2]], [L[0], P + 0.06, L[2]], 0.04, 0.04, IRON, { no: 'fb' });
  k.shade('room', hutLight(F)); hutFront(k);
  const g = k.done('tophut', SIZES.tophut, { keep: ['room'] }); beacon(g, L, { size: 4.5 }); smokes(g, k.smoke[0]); spills(g, hutSpill());
  // The dog breathes.
  const room = nook(g, 'hutroom', 41, q => { const dog = hutRoom(q, F); q.shade('room', hutLight(F)); return dog; }), pos = room.n.children[0].geometry.attributes.position, tick = g.userData.tick;
  const [[d0, d1]] = room.k.runs(...room.more), was = pos.array.slice(d0 * 3, d1 * 3);
  g.userData.tick = t => { tick(t); if (!room.n.visible) return; const b = 1 + 0.045 * Math.sin(t * 1.5) ** 3; for (let i = 0; i < was.length; i += 3) pos.array[d0 * 3 + i + 1] = F + (was[i + 1] - F) * b; soil(pos, d0 * 3, was.length); };
  return g;
}

// Where whoever runs the lift sits: a painted plywood box with windows round three sides, a stool, a stove, a board of what is open.
function lifthut(o = {}) {
  const k = new Kit(o.seed ?? 12), c = colors(o, { color: 0x3f6b72, roof: 0x7b7f80, trim: CREAM, sign: 'LIFT' }), W = 3, D = 2.5, B = 2.85, H = 3.45;     // low at the back, high in front
  foot(k, 6, 5, 0x6f6c65); k.box(6.1, 0.3, 5.1, 0x77746c, 0, 0.12, 0, { no: 'u' });
  k.wall([-W, D], [W, D], 0, () => {
    k.face(6, 0.24, H, 'board', c.color, [[0.5, 1.15, 3.7, 2.35], [4.35, 0, 5.35, 2.35]]);
    k.window('front', 2.1, 1.75, 3.2, 1.2, { cols: 3, rows: 1, trim: c.trim, z: -0.04 }); k.door(4.85, 0.24, 0.96, 2.1, 0xc2572f, { light: 'front', trim: c.trim, sill: PLANK });
    k.board(c.sign, 2.1, 2.88, 0.05, 2.6, 0.48, 0x23343a, 0xf3e3b8);
    k.box(0.4, 0.55, 0.04, 0x26302c, 5.7, 1.65, 0.03); for (let i = 0; i < 4; i++) k.box(0.26 - 0.05 * (i % 2), 0.03, 0.01, 0xe8e4d8, 5.69, 1.83 - i * 0.12, 0.06, { no: 'b' }); k.lamp(4.1, 2.5, 0.16, 1.1);
  });
  const side = [[0, H], [5, B]], other = [[0, B], [5, H]];
  k.wall([W, D], [W, -D], 0, () => { k.face(5, 0.24, side, 'board', c.color, [[0.5, 1.15, 2.7, 2.35]]); k.window('right', 1.6, 1.75, 2.2, 1.2, { cols: 2, rows: 1, trim: c.trim }); k.put(3.7, 0.9, 0.12, [-0.1, 0, 0.06], () => { k.box(0.04, 1.5, 0.04, PALE, 0, 0.2, 0); k.box(0.42, 0.4, 0.04, 0xc2572f, 0, -0.6, 0.04); }); k.put(4.3, 0.95, 0.12, [-0.1, 0, -0.04], () => { k.box(0.04, 1.5, 0.04, PALE, 0, 0.2, 0); k.box(0.5, 0.12, 0.05, PALE, 0, -0.55, 0.03); k.box(0.46, 0.2, 0.03, HAY, 0, -0.7, 0.03); }); });
  k.wall([-W, -D], [-W, D], 0, () => { k.face(5, 0.24, other, 'board', c.color, [[2.3, 1.15, 4.5, 2.35]]); k.window('left', 3.4, 1.75, 2.2, 1.2, { cols: 2, rows: 1, trim: c.trim }); k.logs(1.2, 0, 0.3, 8, 5); });
  k.wall([W, -D], [-W, -D], 0, () => { k.face(6, 0.24, B, 'board', c.color, [[2.4, 1.4, 3.6, 2.2]]); k.window('back', 3, 1.8, 1.2, 0.8, { trim: c.trim }); k.box(0.7, 0.9, 0.24, 0xb8bdb8, 4.9, 1.4, 0.12); k.box(0.1, 0.16, 0.03, 0xc23a30, 4.9, 1.6, 0.26); k.beam([4.9, 0.95, 0.1], [4.9, -0.2, 0.1], 0.06, 0.06, IRON); });
  for (const x of [-W, W]) for (const [z, h] of [[D, H], [-D, B]]) k.box(0.16, h - 0.24, 0.16, c.trim, x, (h + 0.24) / 2, z, { no: 'tu' });
  k.slope([-3.45, H + 0.2 + 0.09, 3.2], [3.45, H + 0.2 + 0.09, 3.2], [3.45, B + 0.02, -2.9], [-3.45, B + 0.02, -2.9], { kind: 'tin', color: c.roof, rust: 0x96684c, trim: c.trim, back: true, deep: 0.42, thick: 0.14 });
  k.tub(0.09, 0.09, 1.1, 7, 0x3c4144, 1.9, 3.65, -1.3); k.tub(0.02, 0.2, 0.12, 7, 0x3c4144, 1.9, 4.24, -1.3, { s: 0.08 }); k.smoke.push({ x: 1.9, y: 4.35, z: -1.3 });
  // The step in front, a bench, a flag, the red button on its post and a stake to measure the snow by.
  k.boards(-3, 3, 2.5, 3.9, 0.24, PLANK, { edge: 0.22 }); k.cap(3.9, 0.7, -0.95, 0.242, 3.5, 0.14); k.bench(-2, 0.24, 2.85, 1.7, 0, { color: PALE, back: true });
  k.box(0.1, 1.05, 0.1, 0xe3b23c, 2.75, 0.75, 3.75); k.box(0.24, 0.3, 0.14, 0xe3b23c, 2.75, 1.35, 3.75, { s: 0.05 }); k.tub(0.06, 0.06, 0.06, 8, 0xc8281e, 2.75, 1.38, 3.84, { lie: true });
  for (let i = 0; i < 8; i++) k.box(0.1, 0.25, 0.04, i % 2 ? 0xc23a30 : WHITE, 3.5, 0.12 + i * 0.25, 2.7);
  k.box(0.06, 1.5, 0.06, 0xd8d2c4, -2.95, 4.1, 2.6); k.flag(-2.92, 4.8, 2.6, [1, 0, 0.2], 0.95, 0.5, 0xe3b23c, { n: 4, amp: 0.1 });
  return k.done('lifthut', SIZES.lifthut);
}

// The light on the point: a tapering tower, two red bands, a gallery, a lens that turns, and the keeper's little house at its foot. Shut, the lens is dark and the house
// boarded; open, the lens goes round, flags fly from the gallery down to the roof, and there is a book by the door to sign.
function lighthouse(o = {}) {
  const k = new Kit(o.seed ?? 13), c = colors(o, { color: WHITE, roof: 0xa8392c, trim: WHITE, sign: null }), N = 16, X = -0.9, Z = -0.9;
  const at = (r, i, y) => [X + Math.sin(i / N * 6.2832) * r, y, Z + Math.cos(i / N * 6.2832) * r], ring = (r0, y0, r1, y1, color, by = 0.025) => { for (let i = 0; i < N; i++) { const q = k.tint(color, by); k.quad(at(r0, i, y0), at(r0, i + 1, y0), at(r1, i + 1, y1), at(r1, i, y1), q.map(v => v * 0.97), q); } };
  const R = y => 2.2 - 0.72 * Math.pow((y - 1) / 12.2, 0.8);
  k.tub(2.7, 2.8, 1.6, 12, 0x6f6c65, X, -0.7, Z);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 18; i++) { const a = (i + j * 0.5) / 18 * 6.2832; k.stone(0.92, 0.37, 0.5, STONE, X + Math.sin(a) * (2.36 - j * 0.06), 0.18 + j * 0.36, Z + Math.cos(a) * (2.36 - j * 0.06), a, 0.05); }
  ring(2.56, 1.02, 2.4, 1.12, 0xa09c92); ring(2.4, 1.12, R(1.12), 1.13, 0xa09c92);
  for (const [a, b, color] of [[1.12, 2.6, c.color], [2.6, 4.2, c.color], [4.2, 5.5, c.roof], [5.5, 6.9, c.roof], [6.9, 8.2, c.color], [8.2, 9.5, c.color], [9.5, 10.7, c.roof], [10.7, 12, c.roof], [12, 13.2, c.color]]) ring(R(a), a, R(b), b, color);
  // Windows winding up the stair.
  [[0.35, 3.1], [2.3, 5.6], [4.4, 7.7], [0.1, 9.9], [2.9, 12.0]].forEach(([a, y], i) => k.put(X + Math.sin(a) * (R(y) - 0.02), y, Z + Math.cos(a) * (R(y) - 0.02), [-0.055, a], () => { k.window('stair' + i, 0, 0, 0.5, 0.85, { rows: 2, cols: 2, trim: i === 1 || i === 3 ? c.color : 0xc9c4b6, z: 0.03 }); k.box(0.86, 0.1, 0.3, 0xc9c4b6, 0, 0.6, 0.08, { s: 0.08 }); }));
  // The gallery on its brackets.
  ring(R(13.2), 13.05, 2.02, 13.5, 0xd9d4c6); ring(2.12, 13.5, 2.12, 13.64, IRON); for (let i = 0; i < N; i++) { k.tri(at(2.12, i, 13.64), at(2.12, i + 1, 13.64), [X, 13.64, Z], 0x5b5f60); const p = at(2.05, i, 13.64); k.beam(p, plus(p, [0, 0.95, 0]), 0.045, 0.045, IRON); for (const y of [0.4, 0.7, 0.98]) k.beam(at(2.05, i, 13.64 + y), at(2.05, i + 1, 13.64 + y), y > 0.9 ? 0.06 : 0.03, y > 0.9 ? 0.05 : 0.03, IRON, { s: y > 0.9 ? 0.07 : 0, no: y > 0.9 ? 'fb' : 'fbu' }); const b0 = at(1.55, i + 0.5, 12.75), b1 = at(2.02, i + 0.5, 13.46); if (i % 2) k.beam(b0, b1, 0.1, 0.12, 0xc9c4b6); }
  k.put(X, 0, Z, [], () => { for (let i = 0; i < 6; i++) k.put(0, 0, 0, [0, i * 1.047], () => k.cap(1.1, 0.5, 0, 13.65, 1.75, 0.12)); });
  // The lantern room, open between its bars, and the lens in it.
  ring(1.28, 13.64, 1.28, 14.35, c.roof); ring(1.36, 14.35, 1.36, 14.45, IRON); for (let i = 0; i < N; i++) k.tri(at(1.36, i, 14.45), at(1.36, i + 1, 14.45), [X, 14.45, Z], 0x4a4d4d);
  for (let i = 0; i < N; i += 2) { k.beam(at(1.24, i, 14.45), at(1.24, i, 16.05), 0.06, 0.06, IRON); k.beam(at(1.24, i, 15.25), at(1.24, i + 2, 15.25), 0.035, 0.035, IRON, { no: 'fb' }); }
  const lens = k.pos.length / 3; k.glow('beam', 1, () => { const M = 12, q = (r, i, y) => [X + Math.sin(i / M * 6.2832) * r, y, Z + Math.cos(i / M * 6.2832) * r]; for (const [r0, y0, r1, y1] of [[0.34, 14.6, 0.58, 14.95], [0.58, 14.95, 0.66, 15.25], [0.66, 15.25, 0.58, 15.55], [0.58, 15.55, 0.32, 15.9]]) for (let i = 0; i < M; i++) k.quad(q(r0, i, y0), q(r0, i + 1, y0), q(r1, i + 1, y1), q(r1, i, y1), k.tint(0xbfd3c9, 0.1)); }, true); const lensEnd = k.pos.length / 3;
  k.tub(0.3, 0.42, 0.2, 8, BRASS, X, 14.53, Z);
  ring(1.45, 16.05, 1.45, 16.15, IRON); for (let i = 0; i < N; i++) k.tri(at(1.45, i + 1, 16.05), at(1.45, i, 16.05), [X, 16.05, Z], 0xd9d4c6);
  for (const [r0, y0, r1, y1] of [[1.45, 16.15, 1.12, 16.62], [1.12, 16.62, 0.62, 16.98], [0.62, 16.98, 0.16, 17.16]]) { ring(r0, y0, r1, y1, c.roof, 0.05); for (let i = 0; i < N; i++) { const S0 = r => p => [p, plus(p, [0, r, 0])], a = S0(r0 > 1.4 ? 0.02 : 0.2), b = S0(0.2); k.snowQuad(a(at(r0, i, y0)), a(at(r0, i + 1, y0)), b(at(r1, i + 1, y1)), b(at(r1, i, y1))); } }
  k.lump(0.2, c.roof, X, 17.3, Z); k.beam([X, 17.4, Z], [X, 18.05, Z], 0.04, 0.04, IRON);
  // The keeper's house.
  const x0 = 0.05, x1 = 3.45, z0 = -0.9, z1 = 3.5, E = 2.35, P = 3.45, mid = (x0 + x1) / 2; foot(k, 3.5, 4.5, 0x6f6c65, mid, 1.3);
  k.wall([x0, z1], [x1, z1], 0, L => { k.face(L, 0, 0.3, 'stone', STONE); k.face(L, 0.3, [[0, E], [L / 2, P], [L, E]], 'clap', c.color, [[1.2, 0, 2.2, 2.2]]); k.only(1, () => {                      // back against the wall, the light coming out
      for (const e of [-1, 1]) k.box(0.13, 1.98, 0.15, c.trim, L / 2 + e * 0.515, 1.19, 0.03, { no: 'tu' }); k.box(1.24, 0.16, 0.18, c.trim, L / 2, 2.245, 0.04, { no: 'b', s: 0.06 }); k.box(1.1, 0.08, 0.3, STONE, L / 2, 0.22, 0.1, { no: 'bu' });
      k.put(L / 2 + 0.47, 1.19, 0.08, [0, -0.35], () => { k.box(0.9, 1.94, 0.06, 0xa8392c, 0.45, 0, 0); for (const y of [-0.45, 0.42]) k.box(0.6, 0.62, 0.03, 0x8a2e23, 0.45, y, 0.03, { no: 'b' }); k.lump(0.05, BRASS, 0.8, -0.08, 0.07); });
    });
    k.only(0, () => { k.door(L / 2, 0.2, 0.9, 1.98, 0xa8392c, { light: 'keeper', trim: c.trim }); boarded(k, L / 2, 1.5, 0.9, 0.66, 3, 0.11, { brace: false }); notice(k, L / 2, 0.86, 0.1, 0.8, 0.44, 'NOBODY IN', 'THE LIGHT RUNS ITSELF', 0.04); }); k.window('loft', L / 2, 2.78, 0.42, 0.4, { rows: 1, trim: c.trim, wide: 0.08 }); k.lamp(0.62, 1.95, 0.2, 1.2); k.beam([0.62, 2.16, 0], [0.62, 2.16, 0.24], 0.03, 0.03, IRON); k.put(2.86, 1.15, 0.1, [], () => { for (let i = 0; i < 10; i++) { const p = j => [Math.cos(j * 0.6283) * 0.27, Math.sin(j * 0.6283) * 0.27, 0]; k.beam(p(i), p(i + 1), 0.1, 0.1, i % 5 < 1 ? 0xc23a30 : 0xf0ead8); } }); });
  k.wall([x1, z1], [x1, z0], 0, L => { k.face(L, 0, 0.3, 'stone', STONE); k.face(L, 0.3, E, 'clap', c.color, [[0.75, 0.95, 1.65, 1.95], [2.7, 0.95, 3.6, 1.95]]); for (const [id, u] of [['keeper', 1.2], ['kitchen', 3.15]]) {
      k.window(id, u, 1.45, 0.9, 1, { trim: c.trim, curtain: 0xe8dcc0 });
      k.only(1, () => { for (const e of [-1, 1]) { k.box(0.38, 1.1, 0.05, 0xa8392c, u + e * 0.76, 1.45, 0.055, { no: 'bu' }); for (const q of [0.26, -0.26]) k.box(0.27, 0.36, 0.03, 0x8a2e23, u + e * 0.76, 1.45 + q, 0.07, { no: 'blrtu' }); } k.box(1, 0.2, 0.24, PLANK, u, 0.78, 0.16, { no: 'b' }); for (let i = 0; i < 6; i++) k.lump(0.1, i % 3 ? [0, 0xe8b64a, 0xf0e6d8][i % 3] : 0xc83c3a, u + (i / 5 - 0.5) * 0.85, 0.93 + 0.04 * (i % 2), 0.17); });
      k.only(0, () => { for (const e of [-1, 1]) { k.box(0.46, 1.06, 0.05, 0x8d4a40, u + e * 0.235, 1.45, 0.13, { no: 'b' }); for (const q of [0.3, -0.3]) k.box(0.4, 0.1, 0.03, 0x74392f, u + e * 0.235, 1.45 + q, 0.165, { no: 'b' }); } k.box(1.06, 0.09, 0.05, RAW, u, 1.45, 0.19, { r: [0, 0, 0.05] }); });
    } });
  k.wall([x1, z0], [x0, z0], 0, L => { k.face(L, 0, 0.3, 'stone', STONE); k.face(L, 0.3, [[0, E], [L / 2, P], [L, E]], 'clap', c.color); });
  k.wall([x0, z0], [x0, z1], 0, L => { k.face(L, 0, 0.3, 'stone', STONE); k.face(L, 0.3, E, 'clap', c.color, [[3, 0.95, 3.8, 1.95]]); k.window('west', 3.4, 1.45, 0.8, 1, { trim: c.trim, curtain: 0xe8dcc0 }); k.only(0, () => boarded(k, 3.4, 1.45, 0.8, 1, 4, 0.13)); });
  for (const x of [x0, x1]) k.box(0.13, E - 0.3, 0.13, c.trim, x, (E + 0.3) / 2, z1, { no: 'tu' });
  k.gable({ x0, x1, z0, z1, along: 'z', eave: E, peak: P, out: 0.3, ends: [0.1, 0.35], color: 0x74685a, trim: c.trim, kind: 'shingle', deep: 0.3, course: 0.3, piece: 0.6, rows: 2 });
  k.box(0.5, 1.5, 0.5, BRICK, 2.75, 3.6, 0.4); k.box(0.62, 0.1, 0.62, 0xb9b2a0, 2.75, 4.35, 0.4, { s: 0.12 }); k.only(0, () => k.box(0.5, 0.06, 0.5, SLATE, 2.75, 4.44, 0.4, { r: [0.04, 0.1, 0.05] })); k.smoke.push({ x: 2.75, y: 4.45, z: 0.4 });
  k.stone(1.7, 0.4, 0.7, STONE, 1.75, 0.0, 3.85, 0, 0.02); k.box(0.7, 0.4, 0.5, 0x6f8a94, 3.0, 0.2, 3.85, { s: 0.1 });
  k.only(1, () => {
    // Every flag in the locker, from the gallery to the ridge of the house, and one of its own on the mast.
    const F = [0xc23a30, 0xf2efe6, 0x2f6da8, 0xe8c33c, 0x3c7a55]; const a = [-0.1, 14.5, 1.0], b = [mid, P + 0.35, z1 + 0.25], p = t => plus(mix(a, b, t), [0.35, 0, 0.5], 4 * t * (1 - t) * 0.6); for (let i = 0; i < 6; i++) k.beam(p(i / 6), p((i + 1) / 6), 0.025, 0.025, IRON, { no: 'fbt' }); for (let i = 0; i < 11; i++) k.flag(...p((i + 0.5) / 11.4), [1, 0, 0.35], 0.95, 0.66, F[(i * 3) % 5], { n: 2, amp: 0.2, point: i % 4 === 2 }); k.flag(X, 17.95, Z, [-1, 0, 0.3], 1.3, 0.6, 0xc23a30, { point: true, n: 5 });
    // The book: everyone who arrives is in it. A stand by the door, a pen on a string, and a slate to say what to do.
    k.put(0.02, 0, 4.0, [0, 0.25], () => { k.box(0.1, 0.95, 0.1, TIMBER, 0, 0.47, 0, { no: 'tu' }); k.box(0.5, 0.07, 0.36, TIMBER, 0, 0.04, 0, { no: 'u' }); k.put(0, 1.0, 0.02, [0.5, 0], () => { k.box(0.72, 0.05, 0.5, PLANK, 0, 0, 0); for (const e of [-1, 1]) { k.box(0.3, 0.05, 0.4, 0xf6f0dc, e * 0.155, 0.05, 0, { r: [0, 0, e * 0.08], no: 'u' }); for (let i = 0; i < 5; i++) k.quad([e * 0.155 - 0.1, 0.085 + 0.008 * e, 0.15 - i * 0.065], [e * 0.155 + 0.1 - 0.05 * (i % 2), 0.085 + 0.008, 0.15 - i * 0.065], [e * 0.155 + 0.1 - 0.05 * (i % 2), 0.085 + 0.008, 0.135 - i * 0.065], [e * 0.155 - 0.1, 0.085 + 0.008 * e, 0.135 - i * 0.065], 0x4a5568); } }); k.board('SIGN IN', 0, 1.42, -0.12, 0.72, 0.24, 0x23343a, 0xf3e3b8, { tall: 0.13 }); k.beam([0, 0.9, -0.14], [0, 1.4, -0.14], 0.05, 0.05, TIMBER, { no: 'fb' }); });
  });
  // While there is nobody: her boat turned over by the wall, and grass grown up along the foot.
  k.only(0, () => { k.hull(4.12, 0.12, 1.2, 2.7, 1.05, 0.4, 0x8fa3a6, 0xb08b5e, { stern: true, over: true, r: [0, 0, Math.PI], bottom: 0x7b6a58 }); for (let i = 0; i < 26; i++) { const u = i / 25, x = u < 0.5 ? x0 + u * 2 * (x1 - x0) : x1 + 0.12, z = u < 0.5 ? z1 + 0.14 : z1 - (u - 0.5) * 2 * (z1 - z0); if (Math.abs(x - mid) < 0.85 && u < 0.5) continue; k.put(x, 0, z, [(k.dice() - 0.5) * 0.5, k.dice() * 6, 0], () => { const h = 0.3 + k.dice() * 0.35, q = k.tint([0xa89a5a, 0x7f8a4a, 0xb8a468][i % 3], 0.1); for (const a of [-0.07, 0.05]) k.both([a - 0.05, 0, 0], [a + 0.05, 0, 0], [a * 2.6 + 0.01, h, 0.03], [a * 2.6 - 0.01, h, 0.03], q); }); } });
  lightSpot(k);
  const runs = [lens, lensEnd], g = k.done('lighthouse', SIZES.lighthouse, { keep: ['keeper'] }), U = g.userData;
  // The lens goes round, and a soft glow with it that grows as the lens looks your way. No shafts. It turns by itself while it is lit (tick, near by); beam(t) sets it to t seconds
  // and beam(null) puts it out.
  const attr = g.children[0].geometry.attributes, [[l0, l1]] = k.runs(...runs), tints = [];
  for (let i = l0; i < l1; i++) tints.push(Math.atan2(attr.position.array[i * 3] - X, attr.position.array[i * 3 + 2] - Z));
  const TURN = 9; let lit = false, dusk = 0;                                               // seconds once round, a lens on each side
  U.beam = t => {
    const on = t != null, turn = on ? t / TURN * 6.2832 : 0;
    for (let i = l0; i < l1; i++) { const f = Math.cos(tints[i - l0] - turn), b = on ? (0.35 + 1.9 * f ** 8) * (0.45 + 0.55 * dusk) : 0; attr.glow.array[i * 3] = b * 1.1; attr.glow.array[i * 3 + 1] = b * 0.92; attr.glow.array[i * 3 + 2] = b * 0.6; }
    soil(attr.glow, l0 * 3, (l1 - l0) * 3);
  };
  const tick = U.tick; U.tick = t => { tick(t); if (lit) U.beam(t); };
  U.also(w => { lit = w.lit; dusk = w.night; U.beam(lit ? performance.now() / 1000 : null); });
  beacon(g, [X, 15.25, Z], { size: 9, color: 0xffe2a8, day: 0.12, gain: (way, t) => 0.5 + 0.5 * Math.cos(way - t / TURN * 6.2832) ** 10 }); smokes(g, k.smoke[0]);
  spills(g, lightSpill()); nook(g, 'idaroom', 43, q => idaRoom(q, x0, x1, z0, z1), 45);
  return g;
}

// Sandwiches and coffee by the surf: a hatch with a counter under it, stools, a fish on the roof. Shut, it is an ice cream hatch boarded up till June, and its big wooden cone
// has blown over on the roof. Open, the cone stands up and the scoop in it is lit like the sun coming up.
function sunshack(o = {}) {
  const k = new Kit(o.seed ?? 14), c = colors(o, { color: 0x86b8b2, roof: 0x9aa19e, trim: WHITE, sign: 'SUNRISE SHACK' }), W = 3, D = 2.5, F = 0.22, H = 3.1, B = 2.5;
  foot(k, 6, 5, 0x6b5a45); k.boards(-3.3, 3.3, 2.5, 5, F, 0xa58a68, { edge: 0.24, trim: 0x7d6547, ragged: 0.06 }); for (const x of [-3, 0, 3]) k.box(0.18, 1, 0.18, 0x6b5a45, x, -0.35, 4.85);
  const hatch = [0.55, 1.22, 4.05, 2.3];
  k.wall([-W, D], [W, D], 0, () => {
    k.face(6, 0, H, 'board', c.color, [hatch, [4.6, 0, 5.5, 2.3]], { dv: 0.3 });
    for (const e of [0, 1]) k.box(0.13, 1.2, 0.18, c.trim, e ? 4.11 : 0.49, 1.76, 0.03, { no: 'u' }); k.box(3.76, 0.13, 0.18, c.trim, 2.3, 2.36, 0.03);
    k.only(0, () => {
      k.box(3.52, 1.1, 0.05, 0x4d4a42, 2.3, 1.76, 0.02, { no: 'b' }); boarded(k, 2.3, 1.76, 3.5, 1.12, 4, 0.12, { lean: -0.1 }); k.beam([3.9, 1.3, 0.16], [2.9, 2.24, 0.16], 0.035, 0.15, 0x857c70, { no: 'fb' });
      k.box(3.9, 0.6, 0.05, PALE, 2.3, 0.86, 0.06, { no: 'b' });                          // the counter, let down on its hinges
      notice(k, 2.2, 1.82, 0.2, 1.5, 0.74, 'ICE CREAM', 'BACK IN JUNE', 0.05); k.box(1.3, 0.16, 0.05, RAW, 5.05, 1.35, 0.08, { r: [0, 0, -0.08] }); k.box(1.3, 0.16, 0.05, RAW, 5.05, 0.75, 0.08, { r: [0, 0, 0.06] });
    });
    k.only(1, () => {
    k.box(3.9, 0.07, 0.62, PALE, 2.3, 1.2, 0.27, { s: 0.06 }); for (const u of [0.7, 2.3, 3.9]) k.beam([u, 0.85, 0.02], [u, 1.15, 0.45], 0.06, 0.06, c.trim);
    k.put(2.3, 2.42, 0.08, [-0.42, 0, 0], () => { for (let i = 0; i < 9; i++) k.box(0.41, 0.045, 1.25, i % 2 ? WHITE : 0xe08a4a, (i - 4) * 0.41, 0, 0.64); }); });
    k.door(5.05, 0.22, 0.86, 2.02, 0xe8b64a, { trim: c.trim, planks: 4, light: 'hatch' });
  });
  // Two sticks hold the shutter up.
  k.only(1, () => { for (const x of [-2.4, 1.0]) k.beam([x, 1.9, D + 0.12], [x, 2.9, D + 1.1], 0.045, 0.045, PALE);
  k.dim = 0.7; k.glow('hatch', 0.6, () => {
    k.quad([-2.8, 0.3, -0.4], [2.8, 0.3, -0.4], [2.8, 2.9, -0.4], [-2.8, 2.9, -0.4], 0xe7d6ac); k.quad([-2.6, 0.3, 2.45], [-2.6, 0.3, -0.4], [-2.6, 2.9, -0.4], [-2.6, 2.9, 2.45], 0xd9c79c); k.quad([1.4, 0.3, -0.4], [1.4, 0.3, 2.45], [1.4, 2.9, 2.45], [1.4, 2.9, -0.4], 0xd9c79c); k.quad([-2.8, 2.6, -0.4], [2.8, 2.6, -0.4], [2.8, 2.6, 2.45], [-2.8, 2.6, 2.45], 0xb99a6a);
    for (const y of [1.55, 2.0]) { k.box(3.4, 0.05, 0.28, PLANK, -0.7, y, -0.25); for (let i = 0; i < 10; i++) k.tub(0.06, 0.05, 0.15 + 0.05 * (i % 2), 6, [0xf2efe6, 0xe08a4a, 0x2f7fb8, 0xe8c35a, 0x8fbf6a][(i * 3 + (y > 1.8)) % 5], -2.2 + i * 0.33, y + 0.11, -0.22); }
    k.box(0.85, 0.42, 0.42, 0xc8cdca, -1.75, 1.43, 1.9); k.box(0.9, 0.08, 0.46, 0xc23a30, -1.75, 1.68, 1.9); for (const x of [-1.95, -1.6]) k.box(0.07, 0.07, 0.16, IRON, x, 1.38, 2.18); k.tub(0.09, 0.13, 0.3, 7, 0x8a5b34, -1.12, 1.4, 1.95);
  }); k.dim = 1;
  k.wall([-W, D], [W, D], 0, () => { for (let i = 0; i < 3; i++) k.lump(0.12, 0xcf9a55, 2.6 + i * 0.3, 1.33, 0.12, [1.5, 0.75, 0.8]); k.box(1.05, 0.03, 0.3, PLANK, 2.9, 1.25, 0.12); k.tub(0.1, 0.1, 0.24, 7, 0xf2c94a, 3.65, 1.36, 0.2); k.tub(0.04, 0.035, 0.1, 6, WHITE, 1.4, 1.29, 0.4); }); });
  k.only(1, () => k.glow('hatch', 1.3, () => { for (const x of [-1.7, 0.3]) k.tub(0.04, 0.08, 0.12, 6, 0xffe6ae, x, 2.28, 1.4, { under: true }); }));
  k.window1('hatch', [-0.7, 1.76, D], 3.5, 1.08, 0);
  k.wall([W, D], [W, -D], 0, () => { k.face(5, 0, [[0, H], [5, B]], 'board', c.color, [[1.7, 1.2, 3.1, 2.1]], { dv: 0.3 }); k.window('right', 2.4, 1.65, 1.4, 0.9, { trim: c.trim, rows: 1 }); k.only(1, () => { k.box(1.5, 0.2, 0.24, PLANK, 2.4, 1.03, 0.16, { no: 'b' }); for (let i = 0; i < 7; i++) k.lump(0.1, i % 3 ? [0, 0xe0774c, 0xf0e6d8][i % 3] : 0x4f7a3c, 2.4 + (i / 6 - 0.5) * 1.4, 1.17 + 0.04 * (i % 2), 0.17 + 0.03 * (i % 2)); }); k.only(0, () => boarded(k, 2.4, 1.65, 1.4, 0.9, 3, 0.13)); });
  k.wall([-W, -D], [-W, D], 0, () => { k.face(5, 0, [[0, B], [5, H]], 'board', c.color, [], { dv: 0.3 }); k.only(1, () => { for (const [u, col, st, t] of [[1.3, 0xf0e2c0, 0xc23a30, 0.1], [2.1, 0xe8b64a, 0x2f7fb8, 0.03], [3, 0xf2efe6, 0x3aa39a, -0.07]]) k.put(u, 1.12, 0.3, [-0.12, 0, t], () => { const n = 7, p = i => { const s = i / n * 2 - 1; return [0.27 * Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.4)), s * 1.1, 0.02 + 0.1 * s * s * (s > 0 ? 1 : 0)]; }; for (let i = 0; i < n; i++) { const [a, y0, z0] = p(i), [b, y1, z1] = p(i + 1); k.both([-a, y0, z0], [a, y0, z0], [b, y1, z1], [-b, y1, z1], col, 0xcfc6b0); k.quad([-0.035, y0, z0 + 0.012], [0.035, y0, z0 + 0.012], [0.035, y1, z1 + 0.012], [-0.035, y1, z1 + 0.012], st); } }); }); });
  k.wall([W, -D], [-W, -D], 0, () => { k.face(6, 0, B, 'board', c.color, [], { dv: 0.3 }); }); for (const z of [-2.2, -1.72]) k.tub(0.2, 0.2, 1.0, 9, 0xd9ddda, 3.32, 0.5, z, { s: 0.1 });
  for (const x of [-W, W]) for (const [z, h] of [[D, H], [-D, B]]) k.box(0.15, h, 0.15, c.trim, x, h / 2, z, { no: 'tu' });
  k.slope([-3.5, H + 0.22, 3.1], [3.5, H + 0.22, 3.1], [3.5, B + 0.1, -2.9], [-3.5, B + 0.1, -2.9], { kind: 'tin', color: c.roof, rust: 0xa86a44, trim: c.trim, back: true, deep: 0.26, thick: 0.12 });
  // The fish, cut out of a plank, over its name.
  k.put(0, 4.0, 2.95, [], () => {
    k.board(c.sign, 0.15, -0.26, 0, 3.7, 0.42, 0xf6ecd2, 0x23586a, { tall: 0.27 }); for (const x of [-1.3, 1.5]) k.beam([x, -0.1, -0.05], [x, -0.55, -0.7], 0.05, 0.05, IRON);
    const F0 = [[-1.15, 0], [-0.75, 0.24], [-0.2, 0.38], [0.35, 0.33], [0.8, 0.12], [1.2, 0.36], [1.12, 0.02], [1.24, -0.3], [0.8, -0.06], [0.3, -0.26], [-0.25, -0.3], [-0.8, -0.18]], y = 0.42, z = 0.03;
    for (let i = 0; i < 12; i++) { const a = F0[i], b = F0[(i + 1) % 12]; k.quad([b[0], b[1] + y, z], [a[0], a[1] + y, z], [a[0], a[1] + y, -z], [b[0], b[1] + y, -z], 0xb8542f); }
    const fan = [[0, 1, 11], [1, 10, 11], [1, 2, 10], [2, 9, 10], [2, 3, 9], [3, 8, 9], [3, 4, 8], [4, 7, 8], [4, 6, 7], [4, 5, 6]]; for (const [a, b, d] of fan) { const col = Math.max(a, b, d) === 7 || a === 4 ? 0xe8b64a : k.tint(0xe07a48, 0.06), P3 = (i, s) => [F0[i][0], F0[i][1] + y, z * s], w = (F0[b][0] - F0[a][0]) * (F0[d][1] - F0[a][1]) - (F0[b][1] - F0[a][1]) * (F0[d][0] - F0[a][0]) > 0; k.tri(P3(a, 1), P3(w ? b : d, 1), P3(w ? d : b, 1), col); k.tri(P3(a, -1), P3(w ? d : b, -1), P3(w ? b : d, -1), col); }
    for (let i = 0; i < 4; i++) k.beam([-0.45 + i * 0.27, 0.6 + (i === 1 || i === 2 ? 0.08 : 0), 0.04], [-0.38 + i * 0.27, 0.24, 0.04], 0.03, 0.02, 0xf6ecd2, { no: 'fb' }); k.tub(0.07, 0.07, 0.03, 8, WHITE, -0.82, 0.5, 0.04, { lie: true }); k.tub(0.03, 0.03, 0.04, 6, IRON, -0.83, 0.5, 0.05, { lie: true }); k.beam([-1.1, 0.4, 0.04], [-0.9, 0.36, 0.04], 0.02, 0.02, IRON);
  });
  k.only(1, () => { for (let i = 0; i < 4; i++) { const x = -1.75 + i * 0.95; k.tub(0.19, 0.19, 0.07, 9, [0xc23a30, 0xe8b64a, 0xf2efe6, 0x2f7fb8][i], x, F + 0.69, 3.45, { s: 0.06 }); for (const [a, b] of [[1, 1], [-1, 1], [0, -1.2]]) k.beam([x + a * 0.06, F + 0.66, 3.45 + b * 0.06], [x + a * 0.17, F, 3.45 + b * 0.16], 0.035, 0.035, PALE, { no: 'fb' }); }
  k.put(2.75, F, 4.35, [0, -0.35], () => { for (const e of [-1, 1]) k.put(0, 0.42, e * 0.16, [e * -0.2, 0], () => { k.box(0.6, 0.86, 0.04, PALE, 0, 0, 0); k.box(0.5, 0.7, 0.05, 0x26302c, 0, 0.02, 0); if (e > 0) { k.text('COFFEE', 0, 0.2, 0.032, 0.11, 0xf3e3b8, { max: 0.42 }); k.text('EGG & CHEESE', 0, 0.02, 0.032, 0.08, 0xf2efe6, { max: 0.44 }); k.text('ONE HOUR ONLY', 0, -0.16, 0.032, 0.08, 0xf0a98c, { max: 0.44 }); } }); }); });
  for (const e of [-1, 1]) k.box(0.09, 2.9, 0.09, PALE, e * 3.2, F + 1.45, 4.9, { s: 0.08 }); k.only(1, () => { k.string([-3.2, F + 2.85, 4.9], [3.2, F + 2.85, 4.9], 0.4, 12, 'bulbs'); for (const e of [-1, 1]) k.string([e * 3.2, F + 2.85, 4.9], [e * 3.4, 3.25, 3.05], 0.12, 4, 'bulbs'); });
  for (const [x, w] of [[-2.0, 2.3], [2.45, 1.4]]) k.cap(w, 1.5, x, F + 0.002, 4.15, 0.12);
  // A gull that has an eye on the counter.
  k.put(2.7, 3.44, 2.6, [0, 0.6], () => { k.lump(0.15, WHITE, 0, 0.18, 0, [0.8, 0.8, 1.5], 0.02); k.lump(0.075, WHITE, 0, 0.34, 0.15, [], 0.02); k.box(0.03, 0.03, 0.1, 0xe8b64a, 0, 0.33, 0.25); k.box(0.2, 0.05, 0.3, 0x9aa3a6, 0, 0.23, -0.1); for (const e of [-1, 1]) k.box(0.02, 0.12, 0.02, 0xe8b64a, e * 0.05, 0.04, 0); });
  // The cone, as tall as a child, by the end of the fish's tail.
  const cone = scoop => { k.tub(0.36, 0.05, 0.95, 8, 0xc98f4a, 0, 0.47, 0, { open: true, uneven: 0.12 }); k.tub(0.4, 0.38, 0.1, 8, 0xb07a3a, 0, 0.94, 0, { open: true }); for (const r of [0.33, 0.66]) k.tub(0.05 + 0.31 * r + 0.012, 0.05 + 0.31 * r, 0.035, 8, 0x9a6a34, 0, 0.95 * r, 0, { open: true }); scoop(); };
  const at = [-2.45, 3.42, 2.45], S = [at[0], at[1] + 1.2, at[2]];
  k.only(1, () => { k.put(...at, [], () => cone(() => k.glow('lamps', 0.8, () => k.lump(0.44, 0xff8630, 0, 1.2, 0, [], 0.03)))); for (const [a, b] of [[-0.4, 0.3], [0.4, 0.3], [0, -0.55]]) k.beam([at[0] + a, 3.2 - (b < 0 ? 0.06 : 0), at[2] + b], [at[0], 4.05, at[2]], 0.03, 0.03, IRON, { no: 'fb' }); k.cap(0.4, 0.4, S[0], S[1] + 0.36, S[2], 0.14); });
  k.only(0, () => {
    k.put(-1.75, 3.5, 2.75, [0, 0.12, 1.42], () => cone(() => { k.lump(0.42, 0xd8c3bb, 0, 1.18, 0, [], 0.05); }));
    tarp(k, 1.75, F, 3.0, 1.5, 0.75, 0.62, 0x5b7f96);                                      // the stools
    for (const [x, z, w, d] of [[-2.2, 2.75, 1.9, 0.7], [0.4, 2.7, 1.2, 0.45], [2.9, 4.6, 1.0, 0.6]]) { k.lump(0.5, 0xd9c79c, x, F - 0.02, z, [w, 0.34, d], 0.04); k.cap(w * 0.8, d * 0.8, x, F + 0.08, z, 0.12); }   // sand
  });
  shackPorch(k);
  const g = k.done('sunshack', SIZES.sunshack, { keep: ['hatch'] }); beacon(g, S, { size: 4.5, color: 0xffa650 }); spills(g, shackSpill()); return g;
}

function canoeRack(k, x, z, y0, yaw, list, wide = 0.9) {                                  // posts with arms, canoes upside down on them
  k.put(x, y0, z, [0, yaw], () => { const top = 0.4 + list.length * 0.62; for (const q of [-1.3, 1.3]) { for (const e of [-1, 1]) k.box(0.1, top, 0.1, TIMBER, e * wide / 2, top / 2, q, { s: 0 }); list.forEach((_, i) => k.box(wide + 0.1, 0.09, 0.1, TIMBER, 0, 0.42 + i * 0.62, q)); } list.forEach((c, i) => { k.hull(0, 0.5 + i * 0.62, 0, 4.6, 0.8, 0.34, c, 0xb99462, { r: [0, 0, Math.PI], rim: PALE, over: true }); }); if (list.length) k.cap(0.5, 3.4, 0, 0.84 + (list.length - 1) * 0.62, 0, 0.12); });
}

// Down on the lake: doors open to the water, canoes in racks, a dock off the sill.
function boathouse(o = {}) {
  const k = new Kit(o.seed ?? 15), c = colors(o, { color: 0x5f7f69, roof: 0x6d5f50, trim: CREAM, sign: 'BOATS' }), W = 4, D = 5, E = 2.75, P = 4.75, G = [[0, E], [4, P], [8, E]], door = [1.7, 0, 6.3, 2.6];
  foot(k, 8.1, 10.1, 0x6f6c65);
  k.wall([-W, D], [W, D], 0, () => {
    k.face(8, 0, 0.35, 'stone', STONE, [door]); k.face(8, 0.35, G, 'board', c.color, [door, [3.4, 3.2, 4.6, 4.05]]);
    for (const u of [1.63, 6.37]) k.box(0.15, 2.6, 0.2, c.trim, u, 1.3, 0.03, { no: 'tu' }); k.box(4.9, 0.18, 0.22, c.trim, 4, 2.68, 0.04, { s: 0.08 });
    k.window('loft', 4, 3.62, 1.2, 0.85, { cols: 3, trim: c.trim }); k.board(c.sign, 4, 2.95, 0.1, 1.8, 0.26, c.trim, 0x2b3f36, { rim: 0x2b3f36, tall: 0.17 });
    // The doors, folded back flat on the wall.
    for (const e of [-1, 1]) k.put(4 + e * 3.18, 1.3, 0.1, [0, e * -0.16], () => { k.box(1.55, 2.5, 0.06, c.color, 0, 0, 0, { by: 0.02 }); for (const y of [-1.19, 0, 1.19]) k.box(1.55, 0.13, 0.04, c.trim, 0, y, 0.045, { no: 'b' }); for (const x of [-0.71, 0.71]) k.box(0.13, 2.5, 0.04, c.trim, x, 0, 0.045, { no: 'btu' }); for (const s of [-1, 1]) k.beam([-0.68, s > 0 ? 0.06 : -1.13, 0.045], [0.68, s > 0 ? 1.13 : -0.06, 0.045], 0.035, 0.12, c.trim, { no: 'fb' }); });
    k.lamp(1.2, 2.72, 0.3, 1.2); k.lamp(6.8, 2.72, 0.3, 1.2);
    // A paddle hung up either side of the window.
    for (const e of [-1, 1]) k.put(4 + e * 1.32, 3.35, 0.08, [0, 0, e * 0.5], () => { k.box(0.045, 1.0, 0.04, PALE, 0, 0, 0); k.box(0.19, 0.46, 0.035, 0xc85a34, 0, -0.62, 0); k.box(0.17, 0.06, 0.05, PALE, 0, 0.5, 0); });
  });
  k.wall([W, D], [W, -D], 0, () => { k.face(10, 0, 0.35, 'stone', STONE); k.face(10, 0.35, E, 'board', c.color, [[1.1, 1.1, 2.1, 2.1], [8, 1.1, 9, 2.1]]); k.window('r1', 1.6, 1.6, 1, 1, { trim: c.trim }); k.window('r2', 8.5, 1.6, 1, 1, { trim: c.trim }); });
  k.wall([-W, -D], [-W, D], 0, () => { k.face(10, 0, 0.35, 'stone', STONE); k.face(10, 0.35, E, 'board', c.color, [[1.5, 1.1, 2.5, 2.1], [4.5, 1.1, 5.5, 2.1], [7.5, 1.1, 8.5, 2.1]]); for (const [i, u] of [2, 5, 8].entries()) k.window('l' + i, u, 1.6, 1, 1, { trim: c.trim }); for (const [u, t] of [[3.4, 0.05], [3.6, -0.02], [6.5, 0.03]]) k.put(u, 1.1, 0.14, [-0.06, 0, t], () => { k.box(0.045, 1.9, 0.04, PALE, 0, 0, 0); k.box(0.17, 0.5, 0.03, [0xc23a30, 0xe8b64a, 0xf2efe6][(u * 10) % 3 | 0], 0, 0.95, 0); }); });
  k.wall([W, -D], [-W, -D], 0, () => { k.face(8, 0, 0.35, 'stone', STONE); k.face(8, 0.35, G, 'board', c.color, [[3.5, 0, 4.5, 2.2]]); k.door(4, 0.1, 0.95, 2.02, 0x7a4a34, { trim: c.trim, planks: 5 }); });
  for (const x of [-W, W]) for (const z of [-D, D]) k.box(0.17, E - 0.35, 0.17, c.trim, x, (E + 0.35) / 2, z, { no: 'tu' });
  k.gable({ x0: -W, x1: W, z0: -D, z1: D, along: 'z', eave: E, peak: P, out: 0.5, ends: [0.4, 0.75], color: c.roof, trim: c.trim, moss: 0.09, deep: 0.36, course: 0.42, icicles: true });
  k.dim = 0.55; k.glow('inside', 0.6, () => {
    k.quad([-3.9, 0.2, 5], [3.9, 0.2, 5], [3.9, 0.2, -4.9], [-3.9, 0.2, -4.9], 0x8a7354); k.quad([-3.9, 0.2, -4.6], [3.9, 0.2, -4.6], [3.9, 3, -4.6], [-3.9, 3, -4.6], 0x9a7c56); k.quad([-3.9, 0.2, 5], [-3.9, 0.2, -4.9], [-3.9, 3, -4.9], [-3.9, 3, 5], 0x8a6d4a); k.quad([3.9, 0.2, -4.9], [3.9, 0.2, 5], [3.9, 3, 5], [3.9, 3, -4.9], 0x8a6d4a); k.quad([-3.9, 2.8, -4.9], [3.9, 2.8, -4.9], [3.9, 2.8, 4.95], [-3.9, 2.8, 4.95], 0x5a4530);
    canoeRack(k, -1.55, 1.9, 0.2, 0, [0xc23a30, 0x2f6d8a, 0xe0a83c]); canoeRack(k, 1.55, 1.9, 0.2, 0, [0x3f7a55, 0xefe3c4, 0xc85a34]);
    k.hull(0, 0.95, -2.6, 3.6, 1.25, 0.42, 0xf0ead8, 0xb08b5e, { stern: true, bottom: 0x2f6d8a }); for (const z of [-3.6, -1.7]) { k.box(1.3, 0.1, 0.1, TIMBER, 0, 0.5, z); for (const e of [-1, 1]) k.box(0.1, 0.4, 0.1, TIMBER, e * 0.5, 0.33, z); }
    for (let i = 0; i < 6; i++) k.lump(0.16, [0xe8743a, 0xe8c33c][i % 2], -3.6, 1.6 + (i % 2) * 0.35, 3.9 - i * 0.35, [0.5, 1.4, 1]);
  }); k.dim = 1; k.window1('inside', [0, 1.4, D], 4.6, 2.5, 0);
  k.glow('inside', 1.4, () => k.tub(0.05, 0.11, 0.14, 6, 0xffe6ae, 0, 2.55, 1.5, { under: true }));
  canoeRack(k, 4.75, -0.6, 0, 0, [0xb5452f, 0x35607a]);
  // The dock.
  k.box(4.6, 0.24, 0.8, 0x8a7354, 0, 0.08, 4.72, { no: 'b' }); k.boards(-1.3, 1.3, 5, 12, 0.4, GREY, { edge: 0.18, trim: 0x756c5e, ragged: 0.04 });
  for (const z of [6, 8.2, 10.4, 11.8]) for (const e of [-1, 1]) { const h = z > 11 || z === 8.2 ? 0.75 : 0.06; k.tub(0.11, 0.12, 2.6 + h, 7, 0x6e6557, e * 1.38, 0.4 + h - (2.6 + h) / 2, z, { s: h > 0.1 ? 0.14 : 0 }); }
  k.lamp(-1.38, 1.36, 11.8, 1.3); k.beam([-1.38, 1.1, 11.8], [-1.38, 1.22, 11.8], 0.05, 0.05, IRON); for (const x of [-0.24, 0.24]) k.beam([1.42 + 0, -0.9, 9.3 + x], [1.42, 0.95, 9.3 + x], 0.05, 0.05, 0xb9bdb8); for (let i = 0; i < 4; i++) k.box(0.05, 0.04, 0.46, 0xb9bdb8, 1.42, -0.5 + i * 0.28, 9.3); k.cap(2.5, 6.8, 0, 0.402, 8.5, 0.1);
  k.tub(0.16, 0.16, 0.05, 8, IRON, 1.1, 0.43, 11.5);
  return k.done('boathouse', SIZES.boathouse);
}

// One bale, tied twice, ragged at the ends.
function bale(k, x, y, z, yaw, o = {}) { k.put(x, y, z, [(k.dice() - 0.5) * 0.05, yaw + (k.dice() - 0.5) * 0.12, (k.dice() - 0.5) * 0.04], () => { k.box(1.0, 0.44, 0.5, HAY, 0, 0.22, 0, { by: 0.1, s: o.s, no: o.plain ? 'bu' : 'u' }); for (const e of [-1, 1]) { if (o.plain) k.quad([e * 0.24 - 0.015, 0, 0.256], [e * 0.24 + 0.015, 0, 0.256], [e * 0.24 + 0.015, 0.44, 0.256], [e * 0.24 - 0.015, 0.44, 0.256], 0x9a6a3a); else k.box(0.03, 0.455, 0.515, 0x9a6a3a, e * 0.24, 0.22, 0, { no: 'ulr' }); if (!o.plain) for (let i = 0; i < 3; i++) k.box(0.05, 0.03, 0.12, 0xe6cb7c, e * 0.51, 0.1 + i * 0.12, (i - 1) * 0.12, { r: [i, 0, e * 0.4], no: e > 0 ? 'lbu' : 'rbu' }); } }); }

// The red barn: a gambrel roof, white crosses on its doors, hay in the loft door with the hoist over it, a silo.
function barn(o = {}) {
  const k = new Kit(o.seed ?? 16), c = colors(o, { color: BARN, roof: 0x7d7468, trim: WHITE, sign: null }), W = 6, D = 8, E = 4, K = [4.15, 6.85], P = 8.5, G = [[0, E], [W - K[0], K[1]], [W, P], [W + K[0], K[1]], [12, E]];
  foot(k, 12.2, 16.2, 0x6f6c65);
  const door = [3.7, 0, 8.3, 3.5], loft = [5.1, 4.75, 6.9, 6.75];
  k.wall([-W, D], [W, D], 0, () => {
    k.face(12, 0, 0.55, 'stone', STONE, [door], { big: 1.15, deep: 0.1 }); k.face(12, 0.55, G, 'board', c.color, [door, loft, [0.85, 1.5, 1.85, 2.6], [10.15, 1.5, 11.15, 2.6]], { dv: 0.5 });
    k.window('f1', 1.35, 2.05, 1, 1.1, { rows: 3, trim: c.trim }); k.window('f2', 10.65, 2.05, 1, 1.1, { rows: 3, trim: c.trim });
    for (const u of [3.62, 8.38]) k.box(0.18, 3.5, 0.2, c.trim, u, 1.75, 0.03, { no: 'tu' }); k.box(9.8, 0.12, 0.24, IRON, 6, 3.72, 0.12, { s: 0.1 }); k.box(5.1, 0.2, 0.18, c.trim, 6, 3.55, 0.04);
    const leaf = (u, w, h, v, yaw = 0) => k.put(u, v, 0.2, [0, yaw], () => { const n = Math.round(w / 0.3); for (let i = 0; i < n; i++) k.box(w / n, h, 0.05, c.color, (i + 0.5 - n / 2) * w / n, 0, 0, { by: 0.07, no: 'tu' }); for (const y of [-h / 2 + 0.08, 0, h / 2 - 0.08]) k.box(w, 0.16, 0.05, c.trim, 0, y, 0.045, { no: 'b' }); for (const x of [-w / 2 + 0.08, w / 2 - 0.08]) k.box(0.16, h, 0.05, c.trim, x, 0, 0.045, { no: 'btu' }); for (const s of [0, 1]) { const y0 = s ? 0.08 : -h / 2 + 0.16, y1 = s ? h / 2 - 0.16 : -0.08; for (const d of [0, 1]) k.beam([-w / 2 + 0.14, d ? y0 : y1, 0.045 + d * 0.004], [w / 2 - 0.14, d ? y1 : y0, 0.045 + d * 0.004], 0.03, 0.13, c.trim, { no: 'fb' }); } });
    leaf(3.24, 2.35, 3.45, 1.82); leaf(8.75, 2.35, 3.45, 1.82);                               // slid back along their rail, one not quite all the way
    for (const u of [2.5, 4, 8, 9.5]) k.box(0.08, 0.3, 0.05, IRON, u, 3.6, 0.25);
    for (const u of [5.02, 6.98]) k.box(0.16, 2.0, 0.18, c.trim, u, 5.75, 0.03, { no: 'tu' }); k.box(2.3, 0.18, 0.2, c.trim, 6, 6.84, 0.04, { s: 0.08 }); k.box(2.3, 0.12, 0.3, c.trim, 6, 4.7, 0.08, { s: 0.12 });
    for (const e of [-1, 1]) k.put(6 + e * 1.42, 5.75, 0.22, [0, e * -0.42], () => { k.box(0.88, 1.95, 0.05, c.color, 0, 0, 0); for (const y of [-0.9, 0.9]) k.box(0.88, 0.13, 0.04, c.trim, 0, y, 0.04); for (const x of [-0.38, 0.38]) k.box(0.13, 1.95, 0.04, c.trim, x, 0, 0.04); k.beam([-0.36, -0.86, 0.04], [0.36, 0.86, 0.04], 0.03, 0.11, c.trim); });
    k.box(0.2, 0.24, 1.7, TIMBER, 6, 7.55, 0.75, { s: 0.1 }); k.beam([6, 7.1, 0], [6, 7.5, 0.7], 0.12, 0.12, TIMBER); k.tub(0.12, 0.12, 0.08, 8, IRON, 6, 7.3, 1.4, { r: [0, 0, Math.PI / 2] }); k.beam([6, 7.2, 1.4], [6, 5.2, 1.42], 0.03, 0.03, 0xc9b48a); k.box(0.12, 0.2, 0.05, IRON, 6, 5.1, 1.42);
    k.box(0.05, 0.1, 0.4, IRON, 6, 4.25, 0.22); k.lamp(6, 4.12, 0.42, 1.5);
  });
  for (const [a, b, id] of [[[W, D], [W, -D], 'r'], [[-W, -D], [-W, D], 'l']]) k.wall(a, b, 0, () => { const at = [2, 5, id === 'r' ? 14 : 11, 14].filter((v, i, q) => q.indexOf(v) === i); k.face(16, 0, 0.55, 'stone', STONE, [], { big: 2.6, deep: 0.1 }); k.face(16, 0.55, E, 'board', c.color, at.map(u => [u - 0.45, 1.6, u + 0.45, 2.7]), { dv: 0.64 }); at.forEach((u, i) => k.window(id + i, u, 2.15, 0.9, 1.1, { rows: 3, trim: c.trim })); if (id === 'l') { k.door(8, 0.1, 1.2, 2.3, c.color, { trim: c.trim, planks: 4 }); } });
  k.wall([W, -D], [-W, -D], 0, () => { k.face(12, 0, 0.55, 'stone', STONE, [], { big: 2.6 }); k.face(12, 0.55, G, 'board', c.color, [[5.4, 5, 6.6, 6.3], [2.5, 1.6, 3.4, 2.7], [8.6, 1.6, 9.5, 2.7]], { dv: 0.66 }); k.window('back', 6, 5.65, 1.2, 1.3, { rows: 3, trim: c.trim }); for (const [i, u] of [2.95, 9.05].entries()) k.window('back' + i, u, 2.15, 0.9, 1.1, { rows: 3, trim: c.trim }); });
  for (const x of [-W, W]) for (const z of [-D, D]) k.box(0.22, E - 0.5, 0.22, c.trim, x, (E + 0.5) / 2, z, { no: 'tu' });
  // The roof: steep below, easy above.
  const kinds = { kind: 'shingle', color: c.roof, trim: c.trim, course: 0.8, piece: 2.2, moss: 0.03 }, z0 = -D - 0.45, z1 = D + 0.6, L = 0.12, m = (K[1] - E) / (W - K[0]), xe = W + 0.45, ye = E - m * 0.45 + L * 2;
  for (const e of [-1, 1]) { const A = (x, y, z) => [e * x, y, e > 0 ? z : -z], [za, zb] = e > 0 ? [z1, z0] : [-z0, -z1]; k.slope(A(xe, ye, za), A(xe, ye, zb), A(K[0] + 0.05, K[1] + L * 1.2, zb), A(K[0] + 0.05, K[1] + L * 1.2, za), { ...kinds, deep: 0.16, rows: 2, icicles: true }); k.slope(A(K[0] + 0.3, K[1] + L - 0.02, za), A(K[0] + 0.3, K[1] + L - 0.02, zb), A(0, P + L * 1.4, zb), A(0, P + L * 1.4, za), { ...kinds, deep: 0.48, rows: 2 }); }
  k.box(0.3, 0.12, z1 - z0, c.trim, 0, P + 0.2, (z0 + z1) / 2);
  // A cupola with a cock on it.
  k.box(1.5, 1.3, 1.5, c.trim, 0, P + 0.55, -1); for (const e of [-1, 1]) { for (let i = 0; i < 4; i++) { k.box(0.9, 0.1, 0.04, 0x9aa09a, 0, P + 0.55 + i * 0.16, -1 + e * 0.76, { r: [e * 0.5, 0, 0] }); k.box(0.04, 0.1, 0.9, 0x9aa09a, e * 0.76, P + 0.55 + i * 0.16, -1); } }
  k.put(0, P + 1.55, -1, [0, Math.PI / 4], () => { k.tub(0.05, 1.32, 0.75, 4, c.roof, 0, 0, 0, { r: [0, -0.2 + 0, 0] }); for (let i = 0; i < 4; i++) { const p = j => [Math.cos(j * 1.5708) * 1.3, -0.36, Math.sin(j * 1.5708) * 1.3], t = [0, 0.36, 0], up = q => [q, plus(q, [0, 0.3, 0])], lo = q => [q, plus(q, [0, 0.05, 0])]; k.snowTri(lo(p(i + 1)), lo(p(i)), up(t)); } });
  k.beam([0, P + 1.8, -1], [0, P + 2.9, -1], 0.04, 0.04, IRON); k.box(1.0, 0.04, 0.04, IRON, 0, P + 2.45, -1); k.box(0.42, 0.24, 0.03, IRON, 0.02, P + 2.95, -1); k.box(0.12, 0.26, 0.03, IRON, 0.2, P + 3.12, -1); k.box(0.2, 0.34, 0.03, IRON, -0.22, P + 3.08, -1, { r: [0, 0, 0.5] });
  // Inside: a floor of straw, bales up both sides, a loft full of it.
  k.dim = 0.6; k.glow('inside', 0.5, () => {
    k.quad([-3, 0.05, 7.95], [3, 0.05, 7.95], [3, 0.05, 1], [-3, 0.05, 1], 0xb79a58); k.quad([-3.4, 0, 1.4], [3.4, 0, 1.4], [3.4, 3.7, 1.4], [-3.4, 3.7, 1.4], 0x5a3f2a); for (const e of [-1, 1]) k.quad(...(e < 0 ? [[-3.3, 0, 8], [-3.3, 0, 1.4], [-3.3, 3.7, 1.4], [-3.3, 3.7, 8]] : [[3.3, 0, 1.4], [3.3, 0, 8], [3.3, 3.7, 8], [3.3, 3.7, 1.4]]), 0x6a4a30); k.quad([-3.4, 3.6, 1.4], [3.4, 3.6, 1.4], [3.4, 3.6, 7.95], [-3.4, 3.6, 7.95], 0x4a3524);
    for (const z of [3, 6]) k.box(6.6, 0.24, 0.24, TIMBER, 0, 3.45, z); for (const x of [-1.9, 1.9]) k.box(0.24, 3.4, 0.24, TIMBER, x, 1.7, 3);
    for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) if (r < 3 || (i > 0 && i < 5 && r < 4 + (i % 2))) bale(k, -2.6 + i * 1.04 + (r % 2) * 0.2, r * 0.45, 2.0 + (r % 2) * 0.1, 0, { plain: true }); for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) bale(k, 2.7, r * 0.45, 3.4 + i * 1.05 + r * 0.5, Math.PI / 2, { plain: true });
    k.box(2.1, 0.1, 1.2, PLANK, 0, 4.72, 7.35); k.quad([-1.1, 4.7, 6.9], [1.1, 4.7, 6.9], [1.1, 6.9, 6.9], [-1.1, 6.9, 6.9], 0x4a3524);
  }); k.dim = 0.85; for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) bale(k, -0.45 + i * 0.95, 4.77 + r * 0.45, 7.55 - (r > 1 ? 0.1 : 0), 0, { plain: true }); k.dim = 1;
  for (let i = 0; i < 14; i++) k.box(0.4, 0.02, 0.03, 0xe6cb7c, (k.dice() - 0.5) * 1.9, 4.72 - k.dice() * 0.1, 8.05 + k.dice() * 0.12, { r: [0.5, k.dice() * 3, 0.4], no: 'ulr' });
  k.window1('inside', [0, 1.8, D], 4.6, 3.5, 0); k.box(4.8, 0.1, 1.3, 0x8a8276, 0, 0.0, 8.6, { no: 'u' });
  bale(k, -4.9, 0, 9, 0.3, { s: 0.14 }); bale(k, -4.8, 0.44, 8.95, 0.1, { s: 0.14 }); k.tub(0.28, 0.24, 0.5, 8, 0xb8bdb8, 4.9, 0.25, 8.6, { s: 0.12 });
  // The silo.
  const sx = 8.3, sz = -3.2, r = 1.9, H = 9.6; for (let j = 0; j < 5; j++) k.tub(r, r, H / 5, 14, 0xb9b3a6, sx, (j + 0.5) * H / 5, sz, { open: true, uneven: 0.05 }); for (let j = 0; j < 6; j++) k.tub(r + 0.03, r + 0.03, 0.09, 14, 0x74706a, sx, 0.6 + j * 1.68, sz, { open: true }); k.tub(r + 0.05, r + 0.1, 0.8, 14, 0x77746c, sx, -0.3, sz);
  for (const [r0, r1, y0, y1] of [[1.72, 2.0, 0, 0.75], [1.1, 1.72, 0.75, 1.4], [0.1, 1.1, 1.4, 1.75]]) k.tub(r0, r1, y1 - y0, 14, 0xa8adac, sx, H + (y0 + y1) / 2, sz, { open: true, uneven: 0.04 });
  k.put(sx, H, sz, [], () => { const M = 14, p = (q, i, y) => [Math.sin(i / M * 6.2832) * q, y, Math.cos(i / M * 6.2832) * q], g = (v, h) => [v, plus(v, [0, h, 0])]; for (let i = 0; i < M; i++) { k.snowQuad(g(p(1.72, i, 0.76), 0.04), g(p(1.72, i + 1, 0.76), 0.04), g(p(1.1, i + 1, 1.41), 0.26), g(p(1.1, i, 1.41), 0.26)); k.snowTri(g(p(1.1, i, 1.41), 0.26), g(p(1.1, i + 1, 1.41), 0.26), g([0, 1.76, 0], 0.26)); } });
  for (const e of [-0.22, 0.22]) k.box(0.05, H - 0.6, 0.05, 0x5c6060, sx + e, H / 2 + 0.5, sz + r + 0.16, { no: 'tu' }); for (let i = 0; i < 20; i++) k.box(0.44, 0.04, 0.03, 0x5c6060, sx, 0.8 + i * 0.46, sz + r + 0.16, { no: 'lrub' });
  k.box(1.6, 2.4, 1.6, c.color, 6.55, 1.2, sz); k.box(1.7, 0.12, 1.8, c.roof, 6.55, 2.45, sz, { s: 0.2 });
  return k.done('barn', SIZES.barn);
}

// A white farmhouse that has had the same two chairs on its porch for thirty years.
function farmhouse(o = {}) {
  const k = new Kit(o.seed ?? 17), c = colors(o, { color: WHITE, roof: 0x59616a, trim: 0xf6f2e8, sign: null }), W = 5, D = 4.5, F = 0.5, E = 5.3, P = 7.75, shut = o.shutters ?? 0x35543f, G = [[0, E], [4.5, P], [9, E]], cur = 0xf0e4c8;
  foot(k, 10.1, 9.1, 0x6f6c65); const up = 4.1, lo = 1.75, ww = 0.95, wh = 1.45;
  const wins = (list, y, h = wh) => list.map(([, u, v = y, w = ww, q = h]) => [u - w / 2, v - q / 2, u + w / 2, v + q / 2]);
  const front = [['parlour1', 1.35, lo], ['parlour2', 2.95, lo], ['kitchen1', 7.05, lo], ['kitchen2', 8.65, lo], ['bed1', 1.6, up], ['bed2', 8.4, up], ['hall', 5, up, 0.95, 1.3]];
  k.wall([-W, D], [W, D], 0, () => {
    k.face(10, 0, 0.5, 'stone', STONE, [], { big: 2.2 }); k.face(10, 0.5, [[0, E], [3.2, E], [5, 7.05], [6.8, E], [10, E]], 'clap', c.color, [...wins(front), [4.4, 0, 5.6, 2.75], [4.62, 5.45, 5.38, 6.2]], { dv: 0.25 });
    front.forEach(([id, u, v, w = ww, h = wh]) => k.window(id, u, v, w, h, { trim: c.trim, curtain: cur, shutters: v > 3 ? shut : null }));
    k.window('attic', 5, 5.85, 0.7, 0.8, { trim: c.trim }); k.door(5, F, 1, 2.1, o.door ?? 0xa03b2c, { trim: c.trim, light: 'hall0', sill: PLANK }); k.window1('hall0', [0, 2, D], 0.6, 0.7, 0); k.lamp(5.95, 2.35, 0.2, 1.3);
    k.box(10.1, 0.2, 0.1, c.trim, 5, 3.05, 0.03, { no: 'b' });
  });
  k.wall([W, D], [W, -D], 0, () => { const L = [['east1', 2, lo], ['east2', 6.6, lo], ['east3', 2, up], ['east4', 6.6, up], ['attic2', 4.5, 6.35, 0.8, 0.9]]; k.face(9, 0, 0.5, 'stone', STONE, [], { big: 2.2 }); k.face(9, 0.5, G, 'clap', c.color, wins(L), { dv: 0.25 }); L.forEach(([id, u, v, w = ww, h = wh]) => k.window(id, u, v, w, h, { trim: c.trim, curtain: cur, shutters: v < 6 ? shut : null })); });
  k.wall([-W, -D], [-W, D], 0, () => { const L = [['west1', 6.8, lo], ['west2', 2.2, up], ['west3', 6.8, up]]; k.face(9, 0, 0.5, 'stone', STONE, [], { big: 2.2 }); k.face(9, 0.5, G, 'clap', c.color, wins(L), { dv: 0.25 }); L.forEach(([id, u, v]) => k.window(id, u, v, ww, wh, { trim: c.trim, curtain: cur, shutters: shut })); });
  k.wall([W, -D], [-W, -D], 0, () => { const L = [['back1', 2, lo], ['back2', 8, lo], ['back3', 2, up], ['back4', 5, up], ['back5', 8, up]]; k.face(10, 0, 0.5, 'stone', STONE, [], { big: 2.2 }); k.face(10, 0.5, E, 'clap', c.color, [...wins(L), [4.4, 0, 5.6, 2.75]], { dv: 0.25 }); L.forEach(([id, u, v]) => k.window(id, u, v, ww, wh, { trim: c.trim, curtain: cur })); k.door(5, F, 0.95, 2.1, shut, { trim: c.trim, light: 'back0' }); k.window1('back0', [0, 2, -D], 0.6, 0.7, Math.PI); k.stone(1.6, 0.5, 0.7, STONE, 5, 0.1, 0.4, 0, 0.03); });
  for (const x of [-W, W]) for (const z of [-D, D]) k.box(0.2, E - 0.5, 0.2, c.trim, x, (E + 0.5) / 2, z, { no: 'tu' });
  const roof = { color: c.roof, trim: c.trim, kind: 'slate', course: 0.56, piece: 1.5, deep: 0.42 };
  k.gable({ x0: -W, x1: W, z0: -D, z1: D, along: 'x', eave: E, peak: P, out: 0.45, ends: [0.45, 0.45], ...roof, icicles: true });
  // The little gable over the front door runs back into the big roof.
  const m = (P - E) / D, zAt = y => D - (y - E - 0.14) / m, rp = 7.05 + 0.16, re = E + 0.16 - 0.38, zf = D + 0.45; for (const e of [-1, 1]) { const a = [e * 2.18, re, zf], b = [e * 2.18, re, D + 0.35], t = [0, rp, zAt(rp) - 0.05], f = [0, rp, zf]; if (e > 0) k.slope(a, b, t, f, { ...roof, piece: 0.5, open: 'r', rows: 2, thick: 0.12 }); else k.slope(b, a, f, t, { ...roof, piece: 0.5, open: 'l', rows: 2, thick: 0.12 }); }
  // The porch.
  k.boards(-W, W, D, 6.8, F, 0x8b9294, { edge: 0.22, trim: c.trim, across: false, w: 0.25 }); k.box(9.9, 0.7, 0.04, 0x8d8a82, 0, 0.0, 6.72, { no: 'tu' }); for (const x of [-4.9, 4.9]) k.box(0.04, 0.7, 2.2, 0x8d8a82, x, 0, 5.65, { no: 'tu' });
  k.box(2.4, 0.07, 0.4, 0x8b9294, 0, 0.295, 6.98); k.box(2.4, 0.07, 0.4, 0x8b9294, 0, 0.125, 7.34); k.box(2.4, 0.6, 0.04, c.trim, 0, -0.04, 6.82); k.box(2.4, 0.6, 0.04, c.trim, 0, -0.21, 7.16);
  const Q = 6.6, top = 2.75; for (const x of [-4.8, -3.0, -1.3, 1.3, 3.0, 4.8]) { k.box(0.15, top - F, 0.15, c.trim, x, (top + F) / 2, Q, { no: 'tu' }); k.box(0.24, 0.12, 0.24, c.trim, x, F + 0.06, Q); for (const e of [-1, 1]) if (Math.abs(x + e * 0.4) < 4.9) k.beam([x, top - 0.42, Q], [x + e * 0.4, top - 0.04, Q], 0.06, 0.08, c.trim, { no: 'fb' }); }
  for (const [a, b] of [[-4.8, -3], [-3, -1.3], [1.3, 3], [3, 4.8]]) { k.box(b - a, 0.08, 0.12, c.trim, (a + b) / 2, F + 0.9, Q, { s: 0.12 }); k.box(b - a, 0.06, 0.06, c.trim, (a + b) / 2, F + 0.14, Q); for (let i = 1; i < 8; i++) k.box(0.045, 0.74, 0.045, c.trim, a + (b - a) * i / 8, F + 0.52, Q, { no: 'tu' }); }
  for (const x of [-4.8, 4.8]) { k.box(0.12, 0.08, 1.95, c.trim, x, F + 0.9, 5.6, { s: 0.12 }); for (let i = 1; i < 8; i++) k.box(0.045, 0.8, 0.045, c.trim, x, F + 0.48, D + i * 0.26, { no: 'tu' }); }
  k.box(10, 0.22, 0.16, c.trim, 0, top + 0.1, Q); k.quad([-5, top + 0.2, D], [5, top + 0.2, D], [5, top + 0.2, Q], [-5, top + 0.2, Q], 0xa9c4c4);         // a porch ceiling is painted the colour of the sky
  k.slope([-5.25, 2.98, 7.0], [5.25, 2.98, 7.0], [5.25, 3.62, D], [-5.25, 3.62, D], { ...roof, kind: 'tin', color: 0x7d8a8c, deep: 0.34, icicles: true, rows: 2, thick: 0.1 });
  for (const e of [-1, 1]) { const q = [[e * 5, 2.94, D], [e * 5, 2.94, Q], [e * 5, 3.46, D]]; if (e > 0) k.tri(q[1], q[0], q[2], c.trim); else k.tri(q[0], q[1], q[2], c.trim); }
  for (const x of [-3.1, 3.1]) k.cap(3.2, 0.9, x, F + 0.002, 6.05, 0.1); for (const e of [-1, 1]) { k.cap(0.6, 0.34, e * 0.85, 0.332, 6.99, 0.12); k.cap(0.6, 0.34, e * 0.85, 0.162, 7.35, 0.13); }
  // Chairs, boots, a milk can, wood by the door.
  for (const [x, a] of [[-3.4, 0.1], [-2.3, -0.1]]) k.put(x, F, 5.5, [0, a], () => { k.box(0.52, 0.05, 0.48, shut, 0, 0.44, 0, { r: [-0.08, 0, 0] }); for (let i = 0; i < 4; i++) k.box(0.09, 0.66, 0.03, shut, -0.18 + i * 0.12, 0.8, -0.29, { r: [-0.22, 0, 0] }); k.box(0.52, 0.09, 0.04, shut, 0, 1.13, -0.37); for (const e of [-1, 1]) { k.beam([e * 0.27, 0.03, -0.45], [e * 0.27, 0.0, 0.05], 0.04, 0.05, shut); k.beam([e * 0.27, 0.0, 0.05], [e * 0.27, 0.06, 0.45], 0.04, 0.05, shut); k.box(0.05, 0.6, 0.05, shut, e * 0.27, 0.33, 0.2); k.box(0.05, 0.5, 0.05, shut, e * 0.27, 0.25, -0.22); k.box(0.07, 0.04, 0.5, shut, e * 0.28, 0.65, 0.0); } });
  k.logs(3.1, F, 4.85, 9, 4); k.tub(0.1, 0.17, 0.24, 8, 0x9aa3a4, 1.2, F + 0.5, 5, {}); k.tub(0.17, 0.17, 0.4, 8, 0x9aa3a4, 1.2, F + 0.2, 5); for (const x of [-0.95, -0.78]) { k.box(0.1, 0.26, 0.11, 0x4a5a3a, x, F + 0.13, 4.75); k.box(0.1, 0.09, 0.24, 0x4a5a3a, x, F + 0.045, 4.82); }
  for (const e of [-1, 1]) { k.tub(0.2, 0.15, 0.28, 8, 0xb5633f, e * 1.55, F + 0.14, 6.3); for (let i = 0; i < 3; i++) k.lump(0.17, i % 2 ? 0xc05a2c : 0x55703c, e * 1.55 + Math.sin(i * 2.1) * 0.1, F + 0.36 + (i % 2) * 0.05, 6.3 + Math.cos(i * 2.1) * 0.1); }
  // Chimneys, gutters, downpipes.
  for (const [x, z, w] of [[-3.2, -0.2, 0.75], [4.0, 0.2, 0.62]]) { k.put(x, 0, z, [], () => { k.box(w, 2.3, w, BRICK, 0, 7.6, 0); for (let i = 0; i < 5; i++) k.box(w + 0.012, 0.03, w + 0.012, 0xb49a88, 0, 7.75 + i * 0.22, 0, { no: 'tu' }); k.box(w + 0.16, 0.14, w + 0.16, BRICK, 0, 8.72, 0); k.box(w + 0.04, 0.07, w + 0.04, 0xb9b2a0, 0, 8.82, 0, { s: 0.18 }); k.tub(0.13, 0.16, 0.3, 7, 0xa85f42, 0, 9.0, 0); }); } k.smoke.push({ x: -3.2, y: 9.2, z: -0.2 });
  for (const x of [-4.86, 4.86]) k.box(0.08, 4.6, 0.08, c.trim, x, 2.9, D + 0.1, { no: 'tu' });
  return k.done('farmhouse', SIZES.farmhouse);
}

// Four stone walls and a slate roof: anybody's for the night.
function bothy(o = {}) {
  const k = new Kit(o.seed ?? 18), c = colors(o, { color: 0x94908a, roof: SLATE, trim: 0x5a4634, sign: null }), W = 2.5, E = 1.95, P = 3.2, G = [[0, E], [2.5, P], [5, E]], st = { big: 1, deep: 0.11 };
  foot(k, 5.1, 5.1, 0x6f6c65);
  k.wall([-W, W], [W, W], 0, () => { k.face(5, 0, E, 'stone', c.color, [[0.85, 0, 1.75, 1.85], [3.05, 0.85, 3.95, 1.55]], st); k.door(1.3, 0.02, 0.86, 1.72, o.door ?? 0x3f6470, { trim: c.trim, planks: 4, iron: true }); k.window('front', 3.5, 1.2, 0.8, 0.7, { trim: c.trim, wide: 0.09, z: -0.05 }); k.box(1.4, 0.2, 0.2, 0xa39e94, 3.5, 1.68, 0.05, { no: 'b' }); k.lamp(2.35, 1.6, 0.25, 1.2); k.beam([2.35, 1.8, 0], [2.35, 1.8, 0.28], 0.03, 0.03, IRON); });
  k.wall([W, W], [W, -W], 0, () => { k.face(5, 0, G, 'stone', c.color, [[2.1, 0.95, 2.9, 1.65]], st); k.window('side', 2.5, 1.3, 0.7, 0.62, { trim: c.trim, wide: 0.09, z: -0.05 }); });
  k.wall([-W, -W], [-W, W], 0, () => { k.face(5, 0, G, 'stone', c.color, [], st); k.logs(2.5, 0, 0.36, 14, 5); });
  k.wall([W, -W], [-W, -W], 0, () => k.face(5, 0, E, 'stone', c.color, [], st));
  k.gable({ x0: -W, x1: W, z0: -W, z1: W, along: 'x', eave: E, peak: P, out: 0.22, ends: [0.12, 0.12], color: c.roof, trim: 0x4a4640, kind: 'slate', course: 0.3, piece: 0.5, moss: 0.12, deep: 0.36, lift: 0.12, thick: 0.1, cap: 0x7f7b73, icicles: true });
  k.box(0.7, 1.1, 0.8, 0x7f7b73, -2.12, 3.35, 0); for (let i = 0; i < 9; i++) { const a = i % 4, y = 2.98 + ((i / 4) | 0) * 0.3; k.stone(a % 2 ? 0.3 : 0.42, 0.27, a % 2 ? 0.44 : 0.3, c.color, -2.12 + [0.22, 0.28, -0.2, -0.28][a], y, [0.32, -0.15, -0.32, 0.15][a], 0, 0.06); } k.box(0.86, 0.1, 0.96, 0xa39e94, -2.12, 3.93, 0, { s: 0.2 }); k.tub(0.12, 0.15, 0.32, 7, 0xa85f42, -2.12, 4.12, 0); k.smoke.push({ x: -2.12, y: 4.35, z: 0 });
  // A plank on two stones to sit on, a bucket, antlers over the end window.
  k.box(1.6, 0.08, 0.36, GREY, 1.4, 0.41, 2.85, { s: 0.14 }); for (const x of [0.85, 1.95]) k.stone(0.34, 0.38, 0.34, STONE, x, 0.18, 2.85); k.tub(0.16, 0.12, 0.28, 8, 0x9aa3a4, -0.3, 0.14, 2.8, { end: 0x5b6a6e });
  k.put(2.66, 2.0, 0, [0, Math.PI / 2], () => { for (const e of [-1, 1]) { k.beam([0, 0, 0], [e * 0.24, 0.16, 0.08], 0.03, 0.03, 0xe0d5bb); k.beam([e * 0.24, 0.16, 0.08], [e * 0.22, 0.4, 0.1], 0.025, 0.025, 0xe0d5bb); k.beam([e * 0.24, 0.16, 0.08], [e * 0.38, 0.32, 0.12], 0.02, 0.02, 0xe0d5bb); } });
  k.stone(1.2, 0.14, 0.7, STONE, -1.2, 0.0, 2.95, 0, 0.05);
  return k.done('bothy', SIZES.bothy);
}

export const OWN = Object.fromEntries(Object.entries({ tophut, lifthut, lighthouse, sunshack, boathouse, barn, farmhouse, bothy }).map(([k, draw]) => [k, { ...SIZES[k], draw }]));

// ---- What lies about between them. o.seed for all; o.ground(x, z), where it matters, is the land's height at a point of the thing's own frame, over its origin.
// A dock of weathered boards out along +z from the shore end at the origin: a ladder, a lantern, a rowing boat tied up alongside. o.water: the water's height (-0.1).
export function lakeDock(length = 9, o = {}) {
  const k = new Kit(o.seed ?? 21), S0 = SIZES.lakeDock(length), Y = S0.y, w = 1.1, sea = o.water ?? -0.1;
  k.boards(-w, w, 0, length, Y, GREY, { edge: 0.16, trim: 0x70685b, ragged: 0.07 });
  const n = Math.max(2, Math.round(length / 2.4)); for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { const tall = i === n || i === n - 2 ? 0.7 : 0.05, z = 0.3 + (length - 0.5) * i / n; k.tub(0.1, 0.12, 2.6 + tall, 7, 0x665d50, e * (w + 0.06) + (k.dice() - 0.5) * 0.04, Y + tall - (2.6 + tall) / 2, z, { s: tall > 0.1 ? 0.13 : 0 }); if (tall > 0.1) k.tub(0.115, 0.115, 0.07, 7, 0xc9b48a, e * (w + 0.06), Y + 0.45, z, { open: true }); }
  const lz = length * 0.62; for (const q of [-0.22, 0.22]) { k.beam([-w - 0.08, -1.1, lz + q], [-w - 0.08, Y + 0.7, lz + q], 0.05, 0.05, 0xb9bdb8); k.beam([-w - 0.08, Y + 0.7, lz + q], [-w + 0.2, Y + 0.5, lz + q], 0.05, 0.05, 0xb9bdb8); } for (let i = 0; i < 5; i++) k.box(0.05, 0.04, 0.44, 0xb9bdb8, -w - 0.08, -0.8 + i * 0.28, lz);
  k.box(0.08, 1.9, 0.08, 0x665d50, -w + 0.05, Y + 0.95, length - 0.12, { s: 0.06 }); k.beam([-w + 0.05, Y + 1.82, length - 0.12], [-w + 0.4, Y + 1.82, length - 0.12], 0.05, 0.05, 0x665d50); k.lamp(-w + 0.38, Y + 1.58, length - 0.12, 1.3);
  k.hull(w + 1.0, sea + 0.32, length * 0.66, 3.5, 1.3, 0.45, o.color ?? 0xf0ead8, 0xa8845a, { stern: true, bottom: o.trim ?? 0x2f6d8a, seats: [-0.55, 0.05, 0.6], r: [0, 0.07, 0.02] }); for (const e of [-1, 1]) k.beam([w + 1 + e * 0.35, sea + 0.36, length * 0.66 - 1.2], [w + 1 + e * 0.28, sea + 0.4, length * 0.66 + 1.05], 0.045, 0.045, PALE);
  const a = [w + 1.05, sea + 0.55, length * 0.66 + 1.65], b = [w + 0.06, Y + 0.42, length - 0.2]; for (let i = 0; i < 4; i++) { const p = t => plus(mix(a, b, t), [0, -0.5 * t * (1 - t), 0]); k.beam(p(i / 4), p((i + 1) / 4), 0.025, 0.025, 0xc9b48a); }
  k.tub(0.2, 0.2, 0.05, 9, 0xc9b48a, w - 0.35, Y + 0.03, length - 0.5); k.cap(2.12, length - 0.1, 0, Y + 0.002, length / 2, 0.11);
  return k.done('lakeDock', S0);
}
// A big log over a brook, its top hewn flat, a rail along one side. Lies along z.
export function footLog(length = 5, o = {}) {
  const k = new Kit(o.seed ?? 22), S0 = SIZES.footLog(length), n = 8, r = 0.36, bark = 0x6a5744, p = (i, z) => { const a = i / n * 6.2832 + Math.PI / 8, y = Math.cos(a) * r, fat = z < 0 ? 1.08 : 0.95; return [Math.sin(a) * r * fat, y > 0.2 ? S0.y : S0.y - 0.2 + y * fat, z]; };
  const L = length / 2 + 0.35; for (let i = 0; i < n; i++) { const flat = p(i, 0)[1] === S0.y && p(i + 1, 0)[1] === S0.y, cuts = flat ? 6 : 3; for (let j = 0; j < cuts; j++) { const z0 = -L + 2 * L * j / cuts, z1 = -L + 2 * L * (j + 1) / cuts; k.quad(p(i, z1), p(i + 1, z1), p(i + 1, z0), p(i, z0), k.tint(flat ? 0xa98c66 : k.dice() < 0.25 && i < 3 ? MOSS : bark, 0.1)); } for (const e of [-1, 1]) { const m = [0, S0.y - 0.2, e * L]; if (e > 0) k.tri(p(i + 1, L), p(i, L), m, k.tint(0xb99a6e, 0.08)); else k.tri(p(i, -L), p(i + 1, -L), m, k.tint(0xb99a6e, 0.08)); } }
  for (const e of [-1, 1]) for (const x of [-0.42, 0.42]) k.stone(0.5, 0.45, 0.6, STONE, x, 0.0, e * (L - 0.25), 0.3 * x);
  for (const z of [-length * 0.42, 0, length * 0.42]) { k.beam([0.33, S0.y - 0.3, z], [0.46, S0.y + 0.95, z], 0.08, 0.08, PLANK); } k.beam([0.45, S0.y + 0.92, -length * 0.5], [0.47, S0.y + 0.98, length * 0.5], 0.08, 0.08, 0x9a7d5a, { s: 0.1 });
  for (let i = 0; i < 4; i++) k.cap(0.42, length / 4, 0, S0.y, (i - 1.5) * length / 4, 0.13);
  return k.done('footLog', S0);
}
// Along a line of [x, z], every so far. A null in the list is a gap.
function runs(points) { const out = [[]]; for (const p of points) if (p) out.at(-1).push(p); else out.push([]); return out.filter(r => r.length > 1); }
// Low dry-stone wall along points [[x, z], ...] (a null between two is a gap, squared off either side), 0.85 m high, tumbled here and there. userData.solids has a box for each stretch, `a` its heading.
export function stoneWall(points, o = {}) {
  const k = new Kit(o.seed ?? 23), g = o.ground ?? (() => 0), D = k.dice, solids = [], tall = o.h ?? 0.85, tops = 3;
  for (const run of runs(points)) {
    let far = 0; const all = run.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - run[i][0], p[1] - run[i][1]), 0);
    for (let i = 0; i + 1 < run.length; i++) {
      const [a, b] = [run[i], run[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, yaw = Math.atan2(-uz, ux);
      solids.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: L, d: 0.55, h: tall, a: yaw });
      const fallen = s => { const q = Math.sin((far + s) * 0.31 + (o.seed ?? 3)) + Math.sin((far + s) * 0.13 + 1.7); const e = Math.min(far + s, all - far - s); return q > 1.72 && e > 2 ? 2 : q > 1.5 && e > 2 ? 1 : 0; };
      for (let r = 0; r < tops; r++) for (let s = r % 2 ? -0.1 : 0.05; s < L;) {
        const w = 0.34 + D() * 0.42, c = Math.min(L, s + w / 2), h = tall * 0.29; s += w; if (r >= tops - fallen(c)) continue;
        const x = a[0] + ux * c, z = a[1] + uz * c, t = 0.56 - r * 0.06; k.stone(w + 0.02, h + 0.04, t, D() < 0.2 ? 0x7b7f80 : D() < 0.3 ? 0xa29a8a : STONE, x - uz * (D() - 0.5) * 0.06, g(x, z) + h * (r + 0.5) - 0.06, z + ux * (D() - 0.5) * 0.06, yaw + (D() - 0.5) * 0.1, 0.12, 0.13);
      }
      for (let s = 0; s < L;) {                                                          // the copes: thin ones on edge, or what is left lying at the foot
        const w = 0.26 + D() * 0.3, c = Math.min(L - 0.05, s + w / 2), f = fallen(c), x = a[0] + ux * c, z = a[1] + uz * c; s += w;
        if (f) { if (D() < 0.7) { const q = (D() < 0.5 ? -1 : 1) * (0.45 + D() * 0.5), X = x - uz * q, Z = z + ux * q; k.stone(0.4, 0.24, 0.34, STONE, X, g(X, Z) + 0.06, Z, D() * 3, 0.16); } continue; }
        k.stone(w, 0.2 + D() * 0.07, 0.46, D() < 0.25 ? 0xa29a8a : 0x85837c, x, g(x, z) + tall * 0.87 + 0.04, z, yaw + (D() - 0.5) * 0.12, 0.14, 0.13);
      }
      const n = Math.max(1, Math.round(L / 1.1)); for (let j = 0; j < n; j++) { const c = (j + 0.5) * L / n, x = a[0] + ux * c, z = a[1] + uz * c, f = fallen(c); k.put(x, g(x, z) + tall * (0.98 - f * 0.29) + 0.02, z, [0, yaw], () => k.cap(L / n, 0.5, 0, 0, 0, 0.24)); }
      far += L;
    }
  }
  return k.done('stoneWall', { solids });
}
// Split rails, laid zig into zag between pairs of posts. points as stoneWall's.
export function splitRail(points, o = {}) {
  const k = new Kit(o.seed ?? 24), g = o.ground ?? (() => 0), D = k.dice, solids = [], c = o.color ?? 0x92887a;
  for (const run of runs(points)) {
    const posts = []; for (let i = 0; i + 1 < run.length; i++) { const [a, b] = [run[i], run[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.7)); solids.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: L, d: 0.16, h: 1.15, a: Math.atan2(-(b[1] - a[1]), b[0] - a[0]) }); for (let j = 0; j < n; j++) posts.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } posts.push(run.at(-1));
    posts.forEach(([x, z], i) => { const y = g(x, z), q = posts[i + 1]; k.box(0.15, 1.7, 0.13, 0x7f7465, x, y + 0.36, z, { r: [(D() - 0.5) * 0.07, D(), (D() - 0.5) * 0.07], s: 0.1, by: 0.1, no: 'u' }); if (!q) return; const y1 = g(q[0], q[1]), dx = q[0] - x, dz = q[1] - z, l = Math.hypot(dx, dz); for (let r = 0; r < 3; r++) { const off = ((i + r) % 2 ? 1 : -1) * 0.035, h = 0.3 + r * 0.33, e = 0.14 / l, P = (t, s) => [x + dx * t - dz / l * off, (t < 0.5 ? y : y1) + h + s, z + dz * t + dx / l * off]; k.beam(P(-e, (D() - 0.5) * 0.08), P(1 + e, (D() - 0.5) * 0.08), 0.08 + D() * 0.03, 0.12, c, { by: 0.13, s: r === 2 ? 0.13 : 0.05 }); } });
  }
  return k.done('splitRail', { solids });
}
// An orchard ladder, wide at the foot and pointed at the top, stood on its third leg; a basket of apples by it.
export function orchardLadder(o = {}) {
  const k = new Kit(o.seed ?? 25), H = 3.1, top = [0, H, 0.1]; for (const e of [-1, 1]) k.beam([e * 0.55, 0, 0.75], [e * 0.07, H, 0.1], 0.07, 0.05, 0xb59a72); k.beam([0, 0, -0.95], [0, H - 0.1, 0.06], 0.06, 0.06, 0xa58a62); for (let i = 1; i < 10; i++) { const t = i / 10.3; k.box(2 * (0.55 - 0.48 * t) + 0.04, 0.05, 0.1, 0xc0a67c, 0, H * t, 0.75 - 0.65 * t, { s: 0.05 }); } k.box(0.26, 0.05, 0.14, IRON, ...top, { s: 0.07 });
  k.tub(0.27, 0.2, 0.3, 9, 0xb08b5e, 0.95, 0.15, 0.55, { uneven: 0.09, end: 0x7a5a3a }); k.tub(0.285, 0.285, 0.04, 9, 0x8a6644, 0.95, 0.29, 0.55, { open: true }); for (let i = 0; i < 9; i++) k.lump(0.07, [0xb3261e, 0xc8402c, 0xd8b04a][i % 3], 0.95 + Math.sin(i * 2.4) * 0.16 * (i > 0), 0.33 + (i < 3 ? 0.05 : 0), 0.55 + Math.cos(i * 2.4) * 0.16 * (i > 0)); for (const [x, z] of [[0.5, 1.1], [1.35, 0.9]]) k.lump(0.06, 0xb3261e, x, 0.05, z);
  return k.done('orchardLadder', { solids: [{ x: 0, z: 0, w: 1, d: 1.6, h: 3 }] });
}
// n bales in a heap, or o.round for big round ones left where they fell in the field. solids for each.
export function hayBales(n = 6, seed = 1, o = {}) {
  const k = new Kit(seed), D = k.dice, solids = [], g = o.ground ?? (() => 0);
  if (o.round) for (let i = 0; i < n; i++) {
    const a = i * 2.4 + D(), r = i ? 2.6 * Math.sqrt(i) + D() : 0, x = Math.sin(a) * r, z = Math.cos(a) * r, yaw = D() * 3, R = 0.72; solids.push({ x, z, w: 1.4, d: 1.4, h: 1.4 });
    k.put(x, g(x, z) + R - 0.05, z, [0, yaw], () => { k.tub(R, R, 1.25, 14, HAY, 0, 0, 0, { lie: true, uneven: 0.09, end: 0xc7a24e }); for (const e of [-1, 1]) for (const [q, c] of [[0.52, 0xdcbd6c], [0.36, 0xb8923f], [0.18, 0xdcbd6c]]) k.put(0, 0, e * (0.63 + (0.6 - q) * 0.03), [e * Math.PI / 2, 0], () => k.tub(q, q, 0.01, 10, c, 0, 0, 0)); for (const z1 of [-0.35, 0, 0.35]) k.tub(R + 0.012, R + 0.012, 0.03, 14, 0xe9d79c, 0, 0, z1, { lie: true, open: true }); for (const s of [-0.3, 0, 0.3]) k.cap(0.36, 1.2, s * 1.1, R - s * s * 1.1, 0, 0.16); });
  } else {
    let left = n, layer = 0, wide = Math.max(1, Math.ceil(Math.sqrt(n * 0.9)));
    while (left > 0) { const m = Math.min(left, wide * (layer ? 1 : 2)); for (let i = 0; i < m; i++) { const r = (i / wide) | 0, x = (i % wide - (wide - 1) / 2) * 1.06 + (D() - 0.5) * 0.08, z = r * 0.55 - (layer ? 0.05 : 0.27); if (layer === 0) solids.push({ x, z, w: 1, d: 0.5, h: 0.45 }); bale(k, x, layer * 0.45, z, layer && D() < 0.25 ? 0.35 : 0, { s: 0.15 }); } left -= m; layer++; if (wide > 1) wide--; }
    if (n > 3) { bale(k, 1.6 + D() * 0.5, 0, 0.9, 0.7, { s: 0.15 }); solids.push({ x: 1.85, z: 0.9, w: 1, d: 0.8, h: 0.45 }); }
  }
  return k.done('hayBales', { solids });
}
// A routed board on two posts. words: a string, '\n' for a new line; an arrow is → or ←. Read from +z, and from behind too unless o.back is false.
export function trailSign(words = 'TRAIL', color = 0x5a3f2a, o = {}) {
  const k = new Kit(o.seed ?? 26), lines = String(words).split('\n'), tall = o.tall ?? 0.17, W = Math.min(2.4, Math.max(0.8, Math.max(...lines.map(l => l.length)) * tall * 0.78 + 0.32)), H = lines.length * tall * 1.62 + 0.16, y = 1.5 - H / 2, ink = o.ink ?? 0xf0dfae;
  for (const e of [-1, 1]) { k.box(0.13, 1.9, 0.13, 0x6a5540, e * (W / 2 - 0.12), 0.68, -0.09 * 0, { r: [0, 0, e * 0.012], no: 'u' }); k.box(0.17, 0.06, 0.17, 0x57452f, e * (W / 2 - 0.12), 1.65, 0, { s: 0.1 }); }
  const n = Math.max(2, Math.round(H / 0.2)); for (let i = 0; i < n; i++) k.box(W + (k.dice() - 0.5) * 0.03, H / n - 0.008, 0.2, color, 0, y + (i + 0.5 - n / 2) * H / n, 0, { by: 0.06, s: i === n - 1 ? 0.1 : 0 });
  for (const yaw of o.back === false ? [0] : [0, Math.PI]) k.put(0, 0, 0, [0, yaw], () => { const z = 0.104, a = W / 2 - 0.05, b = H / 2 - 0.045; for (const e of [-1, 1]) { k.quad([-a, y + e * b - 0.008, z], [a, y + e * b - 0.008, z], [a, y + e * b + 0.008, z], [-a, y + e * b + 0.008, z], ink); k.quad([e * a - 0.008, y - b, z], [e * a + 0.008, y - b, z], [e * a + 0.008, y + b, z], [e * a - 0.008, y + b, z], ink); } lines.forEach((l, i) => k.text(yaw ? l.replace(/[→←]/g, q => q === '→' ? '←' : '→') : l, 0, y + (lines.length / 2 - i - 0.5) * tall * 1.62, z + 0.002, tall, ink, { max: W - 0.24 })); });
  for (const e of [-1, 1]) k.stone(0.3, 0.2, 0.26, STONE, e * (W / 2 - 0.05), 0.03, 0.16, e, 0.14);
  return k.done('trailSign', { solids: [{ x: 0, z: 0, w: W, d: 0.2, h: 1.6 }] });
}
// A viewpoint looking out along +z: a rail on stout posts in three bays, a bench back from it, a brass telescope nobody has to pay, a board that names the hills.
export function overlook(o = {}) {
  const k = new Kit(o.seed ?? 27), P = [[-3.2, 1.2], [-1.75, 2.2], [0, 2.45], [1.75, 2.2], [3.2, 1.2]], g = o.ground ?? (() => 0);
  for (const [i, [x, z]] of P.entries()) { const y = g(x, z); k.box(0.2, 1.7, 0.2, 0x7a6047, x, y + 0.3, z, { r: [0, i * 0.2 - 0.4, 0], no: 'u' }); k.tub(0.05, 0.17, 0.1, 4, 0x5c4733, x, y + 1.19, z, { r: [0, 0.78 + i * 0.2 - 0.4, 0], s: 0.12 }); if (i < 4) { const q = P[i + 1], y1 = g(...q); for (const [h, w, t, s] of [[1.0, 0.13, 0.13, 0.13], [0.55, 0.1, 0.1, 0.06]]) k.beam([x, y + h, z], [q[0], y1 + h, q[1]], w, t, 0x927655, { s, by: 0.08 }); } }
  for (let i = 0; i < 13; i++) { const x = (i % 5 - 2) * 1.05 + ((i / 5) | 0) * 0.35, z = -0.5 + ((i / 5) | 0) * 0.95; k.stone(0.98, 0.16, 0.86, i % 3 ? 0x99958b : 0x8a877e, x, g(x, z) - 0.055, z, (k.dice() - 0.5) * 0.4, 0.1); }
  k.bench(-0.8, g(-0.8, 0.2), 0.2, 1.9, 0, { back: true, color: 0x9a7b58, legs: 0x4e4a44, s: 0.06 });
  k.put(1.35, g(1.35, 1.45), 1.45, [0, 0.25], () => { k.tub(0.05, 0.08, 1.1, 8, 0x3f5a58, 0, 0.55, 0); k.tub(0.17, 0.2, 0.07, 9, 0x3f5a58, 0, 0.05, 0); k.box(0.05, 0.22, 0.2, 0x3f5a58, 0, 1.17, 0); k.put(0, 1.34, 0, [0.06, 0], () => { k.tub(0.1, 0.075, 0.62, 9, BRASS, 0, 0, 0.12, { lie: true, end: 0x26343a }); k.tub(0.115, 0.115, 0.09, 9, 0x8a6a2c, 0, 0, 0.4, { lie: true, open: true }); k.tub(0.05, 0.045, 0.2, 8, IRON, 0, 0, -0.28, { lie: true }); k.box(0.06, 0.03, 0.4, BRASS, 0, 0.1, 0.1, { s: 0.05 }); }); k.box(0.42, 0.12, 0.4, 0x7a6047, 0, 0.06, -0.55, {}); });
  // The hills cut in line on a sloping board.
  k.put(2.35, g(2.35, 1.35) + 0.93, 1.35, [0, Math.PI - 0.55], () => { for (const e of [-1, 1]) k.box(0.09, 1.1, 0.09, 0x5c4733, e * 0.36, -0.45, 0); k.put(0, 0.12, 0, [-0.85, 0], () => { k.box(1.0, 0.56, 0.05, 0x5c4733, 0, 0, 0, { s: 0 }); k.quad([-0.45, -0.23, 0.03], [0.45, -0.23, 0.03], [0.45, 0.23, 0.03], [-0.45, 0.23, 0.03], 0xe9dfc2); const H = [-0.02, 0.06, 0.0, 0.13, 0.05, 0.17, 0.04, 0.09, -0.03]; for (let i = 0; i < 8; i++) { const x = i * 0.105 - 0.42; k.quad([x, -0.1, 0.034], [x + 0.105, -0.1, 0.034], [x + 0.105, H[i + 1], 0.034], [x, H[i], 0.034], 0x5f8378); } for (let i = 0; i < 4; i++) k.quad([-0.38 + i * 0.2, -0.17, 0.034], [-0.24 + i * 0.2, -0.17, 0.034], [-0.24 + i * 0.2, -0.155, 0.034], [-0.38 + i * 0.2, -0.155, 0.034], 0x3a4a44); }); });
  return k.done('overlook', SIZES.overlook);
}
