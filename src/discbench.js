// The drawing beside the bench where you design a disc (docs/golf.md, "Building a disc"): the field from above with the way it flies let go hyzer, flat and anhyzer, each with a disc going down it over and over, and the disc itself
// with its stamp. The lines are throws.js's own, by discbuild.js, so what you see here is what it does. Turning a dial bends them over to their new shape. The dials are the shop's own card (activities.js openDiscBench).
import { madeOf, madeId } from './gear.js';
import { pathOf, LEAN } from './discbuild.js';
import { drawDisc } from './discsign.js';
import { paint } from './discModel.js';
import * as US from './units.js';

const WAYS = [{ name: 'Hyzer', bank: LEAN, ink: '#ffd35c' }, { name: 'Anhyzer', bank: -LEAN, ink: '#9fe0ff' }, { name: 'Flat', bank: 0, ink: '#fffaf0' }];
const N = 48, TAU = Math.PI * 2, PRESS = 0.9, WIDE = 1.5;      // WIDE: how much wider than true the bends are drawn
// A flight as N + 1 points evenly along its time, so that one can bend into another.
const even = l => Array.from({ length: N + 1 }, (_, i) => { const u = i / N * (l.length - 1), a = l[Math.floor(u)], b = l[Math.min(l.length - 1, Math.floor(u) + 1)], k = u % 1; return a.map((v, j) => v + (b[j] - v) * k); });

export function createDiscBench() {
  const root = document.createElement('div'), cv = document.createElement('canvas'); root.id = 'discbench'; root.append(cv); document.body.append(root);
  const face = document.createElement('canvas'); face.width = face.height = 256;
  let key = '', want = null, now = null, t = 0, pop = 0, press = 0, done = null, faced = '', was = '';
  return {
    root,
    // Pressed: it comes down on the disc, and then `then` is called. The card waits.
    press(then) { press = PRESS; done = then; },
    busy(dt) { if (press <= 0) return false; press -= dt; if (press <= 0) { const f = done; done = null; f?.(); } return true; },
    clear() { key = ''; now = null; press = 0; done = null; },
    frame(dt, d, { arm = 0, hand = 1 } = {}) {
      const W = root.clientWidth, H = root.clientHeight; if (!W || !H) return;
      const S = Math.min(2, globalThis.devicePixelRatio || 1); if (cv.width !== Math.round(W * S) || cv.height !== Math.round(H * S)) { cv.width = Math.round(W * S); cv.height = Math.round(H * S); }
      const k = [d.speed, d.glide, d.turn, d.fade, arm, hand].join('|'), id = madeId(d), g = madeOf(id);
      if (k !== key) { key = k; want = WAYS.map(w => even(pathOf(d, w.bank, arm, hand))); now ??= want.map(l => l.map(p => [...p])); }
      if (id !== was) { if (was) pop = 1; was = id; }
      const near = 1 - Math.exp(-dt * 9); now.forEach((l, a) => l.forEach((p, i) => p.forEach((v, j) => { p[j] = v + (want[a][i][j] - v) * near; })));
      t = (t + dt / 3.4) % 1; pop *= Math.exp(-dt * 9);
      const c = cv.getContext('2d'); c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H); c.lineCap = c.lineJoin = 'round';
      // The field: mown stripes, and a line every 100 ft.
      const LONG = arm ? 178 : 138, small = Math.min(W, H) < 420, low = H - (small ? 20 : 44), high = small ? 22 : 58, m = (low - high) / LONG, X = W / 2, at = ([x, z]) => [X + x * m * WIDE, low - z * m], print = (size, weight = 700) => `${weight} ${small ? size * 0.78 : size}px Print, "Avenir Next", Arial, sans-serif`;
      for (let f = 0, i = 0; f < LONG * US.FT + 200; f += 50, i++) { const y = low - f / US.FT * m; c.fillStyle = i % 2 ? '#4d7a45' : '#54834b'; c.fillRect(0, y - 50 / US.FT * m, W, 50 / US.FT * m + 1); }
      c.fillStyle = '#54834b'; c.fillRect(0, low, W, H - low);
      c.font = print(14); c.textBaseline = 'middle'; c.textAlign = 'left';
      for (let f = 100; f / US.FT < LONG; f += 100) { const y = low - f / US.FT * m; c.strokeStyle = c.fillStyle = 'rgba(255,250,240,.5)'; c.lineWidth = 1.5; c.setLineDash([3, 9]); c.beginPath(); c.moveTo(small ? 40 : 62, y); c.lineTo(W - 14, y); c.stroke(); c.setLineDash([]); c.fillText(`${f} ft`, small ? 5 : 14, y); }
      // Everywhere it can go between the two, then the three lines.
      c.fillStyle = 'rgba(255,250,240,.13)'; c.beginPath(); now[0].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...at(p))); c.lineTo(...at(now[2].at(-1))); [...now[1]].reverse().forEach(p => c.lineTo(...at(p))); c.fill();
      c.fillStyle = '#8b6d47'; c.fillRect(X - 13, low - 4, 26, 14);
      const ends = now.map((l, a) => { const [x, y] = at(l.at(-1)); return { a, x, y, far: Math.hypot(l.at(-1)[0], l.at(-1)[1]) }; });
      now.forEach((l, a) => { const run = (ink, wide) => { c.strokeStyle = ink; c.lineWidth = wide; c.beginPath(); l.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...at(p))); c.stroke(); }; run('rgba(24,40,20,.45)', a === 2 ? 8 : 6); run(WAYS[a].ink, a === 2 ? 4.5 : 3); });
      // What each is and how far it went, over its end, kept apart from each other and on the sheet.
      ends.forEach(e => { c.font = print(17, 800); e.w = Math.max(c.measureText(WAYS[e.a].name).width, c.measureText(US.feet(e.far)).width) + 10; e.y -= small ? 20 : 30; });
      const row = [...ends].sort((p, q) => p.x - q.x), mid = row[1]; for (const [e, s] of [[row[0], -1], [row[2], 1]]) { const gap = (e.w + mid.w) / 2; if (Math.abs(e.x - mid.x) < gap && Math.abs(e.y - mid.y) < 42) e.x = mid.x + s * gap; }
      c.textAlign = 'center'; c.shadowColor = 'rgba(24,40,20,.9)'; c.shadowBlur = 6;
      for (const e of ends) { const x = Math.max(e.w / 2 + 4, Math.min(W - e.w / 2 - 4, e.x)), y = Math.max(20, e.y); c.fillStyle = WAYS[e.a].ink; c.font = print(17, 800); c.fillText(WAYS[e.a].name, x, y - (small ? 7 : 9)); c.font = print(15, 600); c.fillText(US.feet(e.far), x, y + (small ? 7 : 9)); }
      c.shadowColor = 'transparent'; c.shadowBlur = 0;
      // The discs on their way, each with its shadow on the grass under it.
      for (const l of now) { const u = Math.min(1, t * 1.25) * N, i = Math.min(N - 1, Math.floor(u)), p = l[i].map((v, j) => v + (l[i + 1][j] - v) * (u - i)), [x, y] = at(p), up = p[2] * m * 0.9, r = small ? 7 : 11; c.fillStyle = 'rgba(20,34,16,.4)'; c.beginPath(); c.ellipse(x + 3, y + 3, r, r * 0.6, 0, 0, TAU); c.fill(); drawDisc(c, x, y - up, r, g, { bank: -p[3] * hand, thin: 0.55 }); }
      // The disc on the bench: from straight above, its stamp and its numbers on it.
      const R = small ? 42 : Math.min(92, W * 0.13), down = press > 0 ? Math.sin(Math.PI * Math.min(1, (PRESS - press) / 0.5)) : 0, q = R * (1 + 0.07 * pop - 0.12 * down), bx = W - R - (small ? 10 : 26), by = H - R - (small ? 10 : 26);
      if (faced !== id) { faced = id; paint(face, id, g); }
      const col = n => `rgb(${[g.color >> 16, g.color >> 8 & 255, g.color & 255].map(v => Math.min(255, Math.round(v * n))).join()})`;
      c.fillStyle = 'rgba(20,34,16,.45)'; c.beginPath(); c.arc(bx + 5, by + 7, q, 0, TAU); c.fill(); c.fillStyle = col(0.72); c.beginPath(); c.arc(bx, by, q, 0, TAU); c.fill(); c.fillStyle = col(1); c.beginPath(); c.arc(bx, by, q * 0.95, 0, TAU); c.fill();
      c.drawImage(face, bx - q * 0.95, by - q * 0.95, q * 1.9, q * 1.9);
      if (press > 0) { c.strokeStyle = '#fffaf0'; c.globalAlpha = Math.max(0, press / PRESS); c.lineWidth = 5; c.beginPath(); c.arc(bx, by, R * (1 + 0.9 * (1 - press / PRESS)), 0, TAU); c.stroke(); c.globalAlpha = 1; }
    },
  };
}
