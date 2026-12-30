// The last page of the book: how the water works, drawn by you, in pencil, a piece more after each chapter (docs/story-mode.md, "How the water works"). Three puddles, one under another, each further
// back: in on the left, if you left something there, and home the same way, on the right. Drawn in a space 760 wide. The words are in words.js (RULES).
import * as THREE from 'three';
import { paper } from '../owners/things.js';
import { RULES as W } from './words.js';

const PAST = '#8f979d', HAND = '"Bradley Hand","Segoe Script","Comic Sans MS",cursive', LEAD = '#3a3f44', IN = '#b5562f', HOME = '#2f6f8f', X = 380, Y = [225, 505, 785];
const text = (s, x, y, size, ink = LEAD, align = 'center', weight = 400) => ({ n: 0.35 + s.length * 0.03, go: (c, k) => { c.font = `${weight} ${size}px ${HAND}`; c.textAlign = 'left'; c.fillStyle = ink; const w = c.measureText(s).width; c.fillText(s.slice(0, Math.ceil(s.length * k)), align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y); } });
const stroke = (pts, ink, wide = 7) => ({ n: 0.45, go: (c, k) => { c.strokeStyle = ink; c.lineWidth = wide; c.beginPath(); const m = Math.max(1, Math.round((pts.length - 1) * k)); pts.slice(0, m + 1).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } });
const ring = (x, y, a, b) => stroke(Array.from({ length: 45 }, (_, i) => { const q = i / 42 * Math.PI * 2 - 2, r = 1 + 0.012 * Math.sin(i * 1.7) + i * 0.0006; return [x + a * r * Math.cos(q), y + b * r * Math.sin(q)]; }), LEAD, 5);
const puddle = i => [ring(X, Y[i], 205, 66), text(W.places[i], X, Y[i] + 13, 38, LEAD, 'center', 700)];      // (no months: those are on your own page)
// An arrow down the left side from puddle i to the next, or up the right.
const arrow = (i, down) => { const s = down ? -1 : 1, y0 = Y[i] + 34, y1 = Y[i + 1] - 34, x0 = X + s * 214, out = X + s * 318, p = q => { const k = down ? q : 1 - q; return [x0 * (1 - k) ** 2 + 2 * out * k * (1 - k) + x0 * k * k, y0 + (y1 - y0) * k]; }, ink = down ? IN : HOME, tip = p(1), d = down ? -1 : 1; return [stroke(Array.from({ length: 25 }, (_, q) => p(q / 24)), ink, 9), stroke([[tip[0] - 34, tip[1] + d * 14], tip, [tip[0] + (down ? -4 : 4) , tip[1] + d * 40]].map(([x, y], q) => q || down ? [x, y] : [tip[0] + 34, y]), ink, 9)]; };
// Somebody, standing at the edge of the water.
const man = (x, y, coat, lead = LEAD) => [stroke([[x, y], [x + 14, y - 40], [x + 28, y]], lead, 6), stroke([[x + 14, y - 40], [x + 14, y - 84]], coat ?? lead, coat ? 20 : 7), stroke(Array.from({ length: 16 }, (_, i) => [x + 14 + 15 * Math.cos(i * 0.42), y - 108 + 15 * Math.sin(i * 0.42)]), lead, 6)];      // (your past self is fainter, and has no yellow jacket yet)
const mid = (Y[0] + Y[1]) / 2 + 10, low = (Y[1] + Y[2]) / 2 + 10;
// What is added, a piece at a time: chapters one and two; the glove, on Wrenchberg; chapters three and four (docs/story-islands.md, "The new shape"). Further back waits for chapter four: nobody has gone there or said a word of it before April.
const ADDS = [
  [text(W.head, X, 110, 50, LEAD, 'center', 700), ...puddle(0), ...puddle(1), ...arrow(0, true), text(W.ride, 146, mid - 32, 36, IN, 'left')],
  [...W.left.map((l, i) => text(l, 146, mid + 8 + i * 38, 32, IN, 'left', 700)), ...arrow(0, false), ...[...W.home, ...W.dries].map((l, i) => text(l, 606, mid - 42 + i * 36, 31, HOME, 'right', 700))],
  [stroke([[358, 646], [375, 680], [433, 680], [450, 646]], LEAD, 5), stroke([[358, 646], [351, 664]], LEAD, 5), stroke([[358, 646], [370, 658]], LEAD, 5), stroke([[450, 646], [457, 664]], LEAD, 5), stroke([[450, 646], [438, 658]], LEAD, 5), stroke([[391, 670], [390, 638], [396, 622], [407, 620], [414, 635], [416, 650], [424, 638], [430, 644], [417, 670], [391, 670]], '#d9a520', 7), text(W.cross, X, 1029, 40, LEAD, 'center', 700)],
  [...man(302, Y[1] - 72, null, PAST), ...man(436, Y[1] - 72, '#d9a520'), ...W.two.map((l, i) => text(l, X, 925 + i * 52, 40, LEAD, 'center', i ? 700 : 400))],
  [...puddle(2), ...arrow(1, true), text(W.further, 146, low + 10, 34, IN, 'left', 700), ...arrow(1, false), text(W.out, X, 1081, 40, HOME, 'center', 700), stroke([[150, 1098], [390, 1104], [612, 1096]], HOME, 5), text(W.twice, X, 1144, 36, IN, 'center', 700)],
];
const took = A => A.reduce((s, q) => s + q.n, 0);
export function rulesPage(w, h) {
  const m = paper(w, h, { px: 760, bg: '#efe6cf', ink: LEAD, basic: true }); m.material.side = THREE.DoubleSide;
  // n chapters read; the last one's part of it as far as k, 0 to 1.
  m.write = (n, k = 1) => m.draw([], c => { c.lineCap = c.lineJoin = 'round'; ADDS.slice(0, n).forEach((A, i) => { let left = i < n - 1 ? Infinity : k * took(A); for (const q of A) { if (left <= 0) break; q.go(c, Math.min(1, left / q.n)); left -= q.n; } }); });
  m.secs = n => took(ADDS[n - 1]) * 0.42; return m;
}
