// Your own page (docs/story-water.md, "Your own page"): your months over a line of water and Wren's under it, half a year behind, each drawn as you would with a pencil. Only canvas in here, no 3D, so the scene (sheet.js)
// and the bag draw the same page. A picture stands on the waterline and is drawn upward from it; hers is the same picture hung under it, so that folding the page along the water puts one exactly on the other.
import { SHEET as W } from './words.js';

export const SIZE = [1400, 1040], WATER = 480;
const HAND = '"Bradley Hand","Segoe Script","Comic Sans MS",cursive', LEAD = '#3a4048', BLUE = '#2f56a8', YELLOW = '#dfa51d', WET = '#2f7f9f', RED = '#c8402f', LEAF = '#5f8a3c', PINK = '#d9799a', BG = '#efe6cf';
export const COLS = 5, across = i => 212 + i * 256;
// ---- The pencil: strokes and words, each with how long it takes (n), drawn as far as k. ----
const jig = (i, s) => Math.sin(i * 12.99 + s * 78.2) * 1.3;
const line = (pts, ink = LEAD, wide = 6, n = 0.25, shake = 1) => ({ n, go: (c, k) => { c.strokeStyle = ink; c.lineWidth = wide; c.beginPath(); const m = Math.max(1, Math.round((pts.length - 1) * k)); pts.slice(0, m + 1).forEach(([x, y], i) => i ? c.lineTo(x + shake * jig(i, x), y + shake * jig(i, y)) : c.moveTo(x, y)); c.stroke(); } });
const arc = (x, y, r, a = 0, b = Math.PI * 2 + 0.15, ink = LEAD, wide = 6, sq = 1) => line(Array.from({ length: 33 }, (_, i) => { const q = a + (b - a) * i / 32, e = r * (1 + 0.035 * Math.sin(q * 2 + x) + 0.006 * i / 32); return [x + e * Math.cos(q), y + e * sq * Math.sin(q)]; }), ink, wide, 0.25, 0.25);
const wash = (pts, ink) => ({ n: 0.2, go: (c, k) => { c.save(); c.globalAlpha *= 0.75 * k; c.fillStyle = ink; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); c.restore(); } });
const words = (s, x, y, size, ink = LEAD, weight = 400) => ({ n: 0.2 + s.length * 0.03, go: (c, k) => { c.font = `${weight} ${size}px ${HAND}`; c.textAlign = 'left'; c.fillStyle = ink; c.fillText(s.slice(0, Math.ceil(s.length * k)), x - c.measureText(s).width / 2, y); } });
const moved = (list, dx, dy = 0) => list.map(q => ({ n: q.n, go: (c, k) => { c.save(); c.translate(dx, dy); q.go(c, k); c.restore(); } }));
// Hung under the line: the same thing in the water.
const under = list => list.map(q => ({ n: q.n, go: (c, k) => { c.save(); c.scale(1, -1); q.go(c, k); c.restore(); } }));

// ---- What there is to draw. x 0 is the middle of the month, y 0 the waterline, up is less. ----
// Somebody on a bike, headed right.
const rider = coat => { const f = pts => pts.map(([x, y]) => [x * 1.16, y * 1.16]), l = (pts, ink, wide, n) => line(f(pts), ink, wide, n), o = (x, y, r, wide = 5) => arc(x * 1.16, y * 1.16, r * 1.16, 0, 6.5, LEAD, wide);
  return [o(-37, -27, 25), o(39, -27, 25), l([[-37, -27], [-9, -26], [25, -62], [-19, -62], [-9, -26]], LEAD, 5), l([[-37, -27], [-19, -62], [-22, -73], [-31, -74], [-13, -74]], LEAD, 5), l([[39, -27], [23, -76], [36, -82], [30, -74]], LEAD, 5), l([[-20, -78], [4, -58], [-2, -28], [8, -26]], LEAD, 8),
    wash(f([[-30, -78], [-14, -130], [6, -130], [-6, -76]]), coat), l([[-30, -78], [-14, -130], [6, -130], [-6, -76], [-30, -78]], coat, 6), l([[2, -120], [14, -96], [32, -84]], coat, 9), o(6, -149, 14)]; };
const rain = (n = 7) => Array.from({ length: n }, (_, i) => { const x = -104 + i * 35, y = -300 + (i * 53) % 90; return line([[x + 8, y], [x, y + 34]], WET, 4, 0.05); });
const lamp = [line([[0, 0], [0, -210]], LEAD, 7), line([[0, -210], [26, -226], [34, -208]], LEAD, 6), arc(34, -196, 13, 0, 6.5, YELLOW, 6)];
const trunk = [line([[-9, 0], [-6, -90], [-10, -130]], LEAD, 7), line([[11, 0], [8, -84], [12, -128]], LEAD, 7), line([[-10, -130], [-52, -190], [-60, -226]], LEAD, 6), line([[-34, -164], [-78, -176]], LEAD, 5), line([[0, -118], [4, -196], [-10, -250]], LEAD, 6), line([[12, -128], [48, -176], [62, -230]], LEAD, 6), line([[36, -160], [80, -178]], LEAD, 5)];
const leaves = (ink, n = 20) => Array.from({ length: n }, (_, i) => { const q = i * 2.4, r = 24 + 74 * Math.sqrt(i / n); return arc(r * Math.cos(q), -196 + 0.72 * r * Math.sin(q), 11, 0, 5.4, ink, 5); }).map(q => ({ ...q, n: 0.05 }));
const flakes = Array.from({ length: 9 }, (_, i) => { const x = -108 + i * 27, y = -300 + (i * 71) % 130; return [line([[x - 7, y], [x + 7, y]], WET, 3, 0.03), line([[x - 3, y - 7], [x + 3, y + 7]], WET, 3, 0.03), line([[x + 3, y - 7], [x - 3, y + 7]], WET, 3, 0.03)]; }).flat();
const SNOW = [line([[-6, -222], [14, -238], [36, -228]], '#9fb8c4', 9), line([[-70, -4], [-30, -16], [10, -8], [48, -18], [80, -5]], '#9fb8c4', 9)];
const glove = (() => { const p = [[-26, -96], [-30, -158], [-52, -186], [-42, -200], [-22, -184], [-20, -238], [-6, -240], [-3, -200], [2, -246], [16, -246], [16, -200], [24, -238], [38, -234], [34, -158], [28, -96], [-26, -96]]; return [wash(p, YELLOW), line(p, YELLOW, 7, 0.5), line([[-28, -112], [30, -112]], YELLOW, 6)]; })();
const tag = [line([[40, -128], [58, -112], [104, -118], [106, -74], [60, -70], [58, -112]], LEAD, 4), words('?', 82, -80, 40, LEAD, 700)];
const night = [arc(74, -262, 24, 0.9, 5.2, LEAD, 6), arc(84, -266, 20, 1.5, 4.7, LEAD, 5), ...[[-92, -270], [-40, -296], [16, -272]].map(([x, y]) => line([[x - 6, y], [x + 6, y], [x, y], [x, y - 7], [x, y + 7]], LEAD, 3, 0.05))];
// The tree in your yard, bare; hers has something on every bough, and a yellow jacket. The bridge: two halves, a tower on each side, and what was over it.
const yard = [line([[-8, 0], [-5, -80], [-9, -112]], LEAD, 7), line([[9, 0], [6, -80], [10, -112]], LEAD, 7), line([[-9, -112], [-44, -150], [-74, -160]], LEAD, 6), line([[-30, -134], [-46, -204]], LEAD, 5), line([[0, -104], [2, -170], [-6, -232]], LEAD, 6), line([[10, -112], [44, -152], [76, -158]], LEAD, 6), line([[32, -138], [44, -206]], LEAD, 5)];
const hung = [[-78, -150, RED], [-48, -216, YELLOW], [-8, -246, BLUE], [46, -218, PINK], [80, -148, LEAF], [-24, -178, PINK], [24, -184, RED], [-58, -178, LEAF], [60, -180, BLUE]].map(([x, y, ink]) => arc(x, y, 10, 0, 6.5, ink, 7)).map(q => ({ ...q, n: 0.08 }));
const jacket = (() => { const p = [[52, -146], [36, -132], [42, -100], [52, -108], [50, -74], [86, -74], [84, -108], [94, -100], [100, -132], [84, -146], [52, -146]]; return [wash(p, YELLOW), line(p, YELLOW, 5, 0.3)]; })();
const bridge = [line([[-108, -44], [-10, -44]], LEAD, 7), line([[10, -44], [108, -44]], LEAD, 7), ...[-70, 70].flatMap(x => [line([[x, 0], [x, -122]], LEAD, 7), line([[x, -118], [x - Math.sign(x) * 58, -46]], LEAD, 4)])];
const burst = (x, y, r, ink) => Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI * 2 / 9; return line([[x + 0.35 * r * Math.cos(a), y + 0.35 * r * Math.sin(a)], [x + r * Math.cos(a), y + r * Math.sin(a)]], ink, 5, 0.03); });
const sun = [arc(-58, -246, 22, 0, 6.5, YELLOW, 7), ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return line([[-58 + 32 * Math.cos(a), -246 + 32 * Math.sin(a)], [-58 + 46 * Math.cos(a), -246 + 46 * Math.sin(a)]], YELLOW, 5, 0.03); })];
const shovel = [line([[-46, 0], [-20, -34], [18, -40], [52, 0]], LEAD, 6), line([[4, -36], [30, -196]], LEAD, 8), line([[18, -200], [44, -192]], LEAD, 8)];
const ball = [arc(0, -58, 56, 0, 6.6, LEAD, 7), arc(0, -58, 10, 0, 6.5, LEAD, 5)], tulips = [-40, 0, 40].flatMap(x => [line([[x, 0], [x + 3, -46]], LEAF, 5, 0.1), line([[x - 10, -46], [x - 12, -72], [x + 2, -60], [x + 16, -72], [x + 14, -46], [x - 10, -46]], PINK, 6, 0.15)]);
const flag = [line([[0, 0], [0, -240]], LEAD, 6), line([[0, -238], [64, -216], [0, -192]], RED, 6)], plate = [arc(0, -20, 64, 0, 6.5, WET, 7, 0.28)], vane = [line([[0, 0], [0, -200]], LEAD, 6), line([[-60, -200], [64, -200], [44, -214]], LEAD, 6), line([[64, -200], [44, -186]], LEAD, 6)];

// ---- The months. me: over the line; wren: under it. The first page is filled in by hand (sheet.js); the second fills in by itself, a month at a time, once its part of the story is behind you (`part`: that part's id). ----
const PAGE1 = [
  { me: [...moved(yard, -34), ...moved(rider(BLUE), 66)], wren: [...moved(yard, -34), ...moved(hung, -34), ...jacket] },
  { me: [...lamp, ...SNOW, ...flakes], wren: [...lamp, ...sun, ...tulips] },
  { me: [...bridge, ...flakes], wren: [...bridge, ...burst(-44, -206, 46, RED), ...burst(48, -222, 40, YELLOW), ...burst(6, -158, 28, BLUE)] },
  { me: glove, wren: [...glove, ...tag] },
  { me: [], wren: [...moved(rider(YELLOW), -58), ...night], later: moved(rider(BLUE), 62), part: 'thaw' },
];
const PAGE2 = [
  { me: shovel, wren: [], part: 'hole' },
  { me: [...moved(rider(YELLOW), -62), ...moved(tulips, 60)], wren: [...rain(), ...lamp, ...moved(rider(BLUE), 62)], part: 'april' },
  { me: moved(flag, -30), wren: ball, part: 'fair' },
  { me: plate, wren: flakes, part: 'carry' },
  { me: vane, wren: [...trunk, ...leaves(PINK)], part: 'winds' },
];
const total = list => list.reduce((s, q) => s + q.n, 0);
// Drawn as far as `k` (0 to 1) of the way through.
function draw(c, list, k = 1) { let left = k >= 1 ? Infinity : k * total(list); for (const q of list) { if (left <= 0) break; q.go(c, Math.min(1, left / q.n)); left -= q.n; } }
const at = (c, i, f) => { c.save(); c.translate(across(i), WATER); f(); c.restore(); };
const top = (i, w, m) => [words(w[0], 0, -WATER + 84, 44, LEAD, 700), ...w[1] ? [words(w[1], 0, -WATER + 128, 30, LEAD)] : [], ...m], low = (w, m, bare) => bare ? under(m) : [...under(m), words(w[0], 0, 414, 44, WET, 700), ...w[1] ? [words(w[1], 0, 456, 30, WET)] : []];
const river = line(Array.from({ length: 111 }, (_, i) => [40 + i * 12, WATER + 7 * Math.sin(i * 0.42)]), WET, 8, 1.2);
// s: { line, me: [k of each month], wren: [k of each month], rule, ring, ghost: { i, m, k } }, each 0 to 1: how much of it there is. ghost: her picture m held under month i, not yet put down.
export function page1(c, s) {
  c.lineCap = c.lineJoin = 'round';
  if (s.line) { river.go(c, s.line); if (s.line >= 1) { for (const [w, y, ink] of [[W.me, WATER - 90, LEAD], ...s.bare ? [] : [[W.wren, WATER + 90, WET]]]) { c.save(); c.translate(50, y); c.rotate(-Math.PI / 2); c.font = `700 40px ${HAND}`; c.textAlign = 'center'; c.fillStyle = ink; c.fillText(w, 0, 0); c.restore(); } } }
  PAGE1.forEach((q, i) => {
    if (s.me?.[i]) at(c, i, () => draw(c, top(i, W.mine[i], q.me), s.me[i]));
    if (s.wren?.[i]) at(c, i, () => draw(c, low(W.hers[i], q.wren, s.bare), s.wren[i]));
    if (q.later && s.later) at(c, i, () => draw(c, q.later, s.later));
  });
  if (s.ring) at(c, 4, () => arc(66, -80, 72, -1.4, -1.4 + 6.7 * s.ring, RED, 7).go(c, 1));
  if (s.ghost) at(c, s.ghost.i, () => { c.globalAlpha = 0.55; draw(c, under(PAGE1[s.ghost.m].wren)); c.globalAlpha = 1; });
  if (s.rule) words(W.rule, SIZE[0] / 2, 1006, 44, LEAD, 700).go(c, s.rule);
}
export function page2(c, n) { c.lineCap = c.lineJoin = 'round'; river.go(c, 1); PAGE2.slice(0, n).forEach((q, i) => at(c, i, () => { draw(c, top(i, W.mine2[i], q.me)); draw(c, low(W.hers2[i], q.wren)); })); }
// How far the page has got: so many months of it, both sides, and nothing else.
export const upto = n => ({ line: n ? 1 : 0, me: PAGE1.map((_, i) => +(i < n)), wren: PAGE1.map((_, i) => +(i < n)), rule: 0, ring: 0, ghost: null });
export const LATER = PAGE2.map(q => q.part), secs = (i, mine) => total(mine ? top(i, W.mine[i], PAGE1[i].me) : low(W.hers[i], PAGE1[i].wren)) * 0.34;
export const blank = (c, w = SIZE[0], h = SIZE[1]) => { c.fillStyle = BG; c.fillRect(0, 0, w, h); c.strokeStyle = '#b9ab8455'; c.lineWidth = 3; for (const x of [w / 3, w * 2 / 3]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.beginPath(); c.moveTo(0, WATER); c.lineTo(w, WATER); c.stroke(); };
// Folded along the water and held up to a lamp: her half shows through yours, turned up the right way by the fold. light: 0 to 1.
export function through(c, s, light, sheet) {
  const [w] = SIZE, x = sheet.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); blank(x); page1(x, { ...s, bare: true, rule: 0 });
  c.drawImage(sheet, 0, 0, w, WATER, 0, 0, w, WATER); if (light <= 0) return;
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = light; c.translate(0, WATER); c.scale(1, -1); c.drawImage(sheet, 0, WATER, w, WATER, 0, 0, w, WATER); c.restore();
  const g = c.createRadialGradient(w / 2, WATER * 0.55, 40, w / 2, WATER * 0.55, w * 0.62); g.addColorStop(0, `rgba(255,214,120,${0.55 * light})`); g.addColorStop(1, `rgba(255,150,60,0)`); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,214,150,${0.6 * light})`; c.fillRect(0, 0, w, WATER); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, w, WATER); c.restore();
}
