// Round minimap in the corner: the land around the bike, turned so "ahead" is up, with N E S W round the rim.
import * as world from './world.js';
import { RAIL } from './railway.js';
import { ZONE, LEVELS, chillAt, levelAt } from './zones.js';
import { METRO } from './metro.js';
import { TOP } from './toproads.js';
import * as US from './units.js';
import { showing } from './quiet.js';

const SIZE = 170, RANGE = 140;   // CSS pixels across; metres from the centre to the rim
const css = hex => '#' + hex.toString(16).padStart(6, '0');

// Returns { map, draw(bike, marks) }: map is the picture of the whole world, one pixel per metre.
// marks are things to show on top: [{ x, z, color, guide }]. A guide mark that is out of range is
// drawn at the rim, pointing the way.
export function createMinimap() {
  // Paint the whole world, one pixel per metre. Each pixel's surface is kept, so the season (seasons.js) can
  // repaint it from a palette: paint(colourOf, treeColour), where colourOf(surface name, level) gives a colour. Where the season
  // differs over the map (zones.js) there is a palette for each level of it, looked up by 4 m squares; trees have a colour a level too.
  const map = document.createElement('canvas');
  map.width = map.height = 2 * world.HALF;
  const g = map.getContext('2d');
  const img = g.createImageData(map.width, map.height);
  const names = [...Object.keys(world.SURFACES), 'cap'], under = new Uint16Array(map.width * map.height), LAND = names.length;
  for (let z = 0; z < map.height; z++) {
    for (let x = 0; x < map.width; x++) {
      const s = world.surfaceAt(x - world.HALF + 0.5, z - world.HALF + 0.5);
      const w = s === 'water' || s === 'ice' ? world.waterAt(x - world.HALF + 0.5, z - world.HALF + 0.5) : -1;
      under[z * map.width + x] = w >= 0 ? LAND + w : names.indexOf(s === 'grass' && world.capAt(x - world.HALF, z - world.HALF) > 0.5 ? 'cap' : s);   // each water by its number, to be painted as the season has it
    }
  }
  const pixels = new Uint32Array(img.data.buffer), Q = map.width >> 2;
  const LEVEL = ZONE && Uint8Array.from({ length: Q * Q }, (_, i) => Math.round((chillAt(i % Q * 4 + 2 - world.HALF, Math.floor(i / Q) * 4 + 2 - world.HALF) + 1) * (LEVELS - 1) / 2));
  let as = [];                                         // how it was last painted, to paint it again
  const paint = (colourOf = name => world.SURFACES[name]?.color ?? 0xe2e8ef, treeOf = () => 0x3f7a44) => {
    as = [colourOf, treeOf];
    // A colour for each kind of ground and then each water, a row of them for each level, as the canvas keeps its pixels (blue first).
    const ROW = LAND + world.WATERS.length, pal = new Uint32Array(LEVELS * ROW), W = map.width;
    for (let l = 0; l < LEVELS; l++) for (let n = 0; n < ROW; n++) {
      const c = colourOf(n < LAND ? names[n] : world.iced(n - LAND) ? 'ice' : 'water', l);
      pal[l * ROW + n] = (0xff000000 | (c & 255) << 16 | c & 0xff00 | c >> 16) >>> 0;
    }
    for (let i = 0, z = 0; z < W; z++) for (let x = 0, row = 0; x < W; x++, i++) {
      if (ZONE && x % 4 === 0) row = LEVEL[(z >> 2) * Q + (x >> 2)] * ROW;
      pixels[i] = pal[row + under[i]];
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.putImageData(img, 0, 0);
    g.translate(world.HALF, world.HALF);
    const byLevel = Array.from({ length: LEVELS }, () => []);
    for (const t of world.TREES) byLevel[levelAt(t[0], t[1])].push(t);
    byLevel.forEach((trees, l) => { g.fillStyle = css(treeOf(l)); for (const [x, z] of trees) g.fillRect(x - 1.5, z - 1.5, 3, 3); });
    for (const b of world.BUILDINGS) {
      g.fillStyle = css(b.color);
      g.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d);
    }
    // The bridges over the gaps that can be ridden (crossings.js): a pale plank line.
    g.strokeStyle = '#d9b98a'; g.lineCap = 'butt'; g.lineWidth = 2.4;
    for (const c of world.CROSSINGS) if (c.open) { g.beginPath(); g.moveTo(...c.a); g.lineTo(...c.b); g.stroke(); }
    // The roads up on decks round Topmount (toproads.js), the lowest first so the upper one crosses over; what lies on the ground is in the land's own picture.
    g.lineCap = 'round'; const road = css(colourOf('road', LEVELS >> 1));
    for (const [a, b] of TOP.ways.flatMap(w => w.P.slice(1).map((b, i) => [w.P[i], b, w.deck[i] || w.deck[i + 1]])).filter(s => s[2]).sort((a, b) => a[0][2] - b[0][2])) for (const [colour, wide, cap] of [['#4a4038', 9, 'butt'], [road, 6.4, 'round']]) {
      g.strokeStyle = colour; g.lineWidth = wide; g.lineCap = cap; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
    // The Loop Line's railway (railway.js): a dark red line on its viaducts, dashed where it runs in a tunnel.
    g.strokeStyle = '#7a1f1a'; g.lineCap = 'round';
    for (const l of RAIL.lines) for (let k = 1; k < l.pts.length; k++) {
      const a = l.pts[k - 1], b = l.pts[k], under = a.kind === 'tun' && b.kind === 'tun';
      if (under && k % 3) continue;
      g.lineWidth = under ? 2 : 3.5;
      g.beginPath(); g.moveTo(a.x, a.z); g.lineTo(b.x, b.z); g.stroke();
    }
    // The metro (metro.js): each line in its own colour, dashed under the ground.
    for (const l of METRO.lines) for (let k = 1; k < l.pts.length; k++) {
      const a = l.pts[k - 1], b = l.pts[k], out = b.kind === 'open';
      if (!out && k % 4 > 1) continue;
      g.strokeStyle = css(l.colour); g.lineWidth = out ? 4 : 2.2;
      g.beginPath(); g.moveTo(a.x, a.z); g.lineTo(b.x, b.z); g.stroke();
    }
  };
  paint();

  const el = document.createElement('canvas');
  const px = SIZE * Math.min(devicePixelRatio, 2), k = px / SIZE;
  el.id = 'minimap';
  el.width = el.height = px;
  document.body.appendChild(el);
  const ctx = el.getContext('2d');

  // routes: lines to light up, such as the sprint being ridden: [{ pts: [x, z, x, z, ...], color, thin, dash }]. thin: the way somewhere (wayto.js), dash: where it is over open ground.
  // wind: [x, z] m/s at the bike, drawn as a white arrow below the bike, pointing the way the air is going.
  // quiet: 0 to 1, how far the marks that aren't close have faded, as you roll (quiet.js).
  const draw = (bike, marks, routes = [], wind = null, quiet = 0) => {
    ctx.setTransform(1, 0, 0, 1, px / 2, px / 2);
    ctx.fillStyle = '#35573a';                       // beyond the edge of the world
    ctx.fillRect(-px / 2, -px / 2, px, px);
    ctx.save();
    ctx.rotate(bike.heading - Math.PI);              // heading pi is north, which is already up
    ctx.scale(px / (2 * RANGE), px / (2 * RANGE));
    ctx.drawImage(map, -bike.x - world.HALF, -bike.z - world.HALF);
    drawLifts(ctx, 2.6, (x, z) => [x - bike.x, z - bike.z], RANGE * 1.5);
    for (const r of routes) {                        // a glowing line: a wide soft stroke under a bright one
      if (r.thin) { drawWay(ctx, r, 5, (x, z) => [x - bike.x, z - bike.z]); continue; }
      ctx.beginPath();
      for (let i = 0; i < r.pts.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](r.pts[i] - bike.x, r.pts[i + 1] - bike.z);
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.strokeStyle = r.color; ctx.globalAlpha = 0.35; ctx.lineWidth = 16; ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    }
    const t = performance.now();
    for (const m of marks) {                         // a ringed dot, 7 m across
      let dx = m.x - bike.x, dz = m.z - bike.z;
      const far = Math.hypot(dx, dz);
      if (m.guide && far > RANGE * 0.92) { dx *= RANGE * 0.92 / far; dz *= RANGE * 0.92 / far; }
      else if (far > (m.near ?? RANGE * 1.5)) continue;   // out past the corners; or shown only once it is close (side missions)
      const seen = showing(m, far, quiet);
      if (seen < 0.02) continue;
      ctx.globalAlpha = seen;
      if (m.shape) {                                 // an objective or a tip: its own shape, kept upright
        ctx.save();
        ctx.translate(dx, dz);
        ctx.rotate(Math.PI - bike.heading);
        drawShape(ctx, m, m.shape === 'star' ? 15 : m.shape === 'order' ? (m.now ? 17 : 14) : m.shape === 'sapling' ? 17 : 11, m.pulse ? t : 0);
        ctx.restore();
        continue;
      }
      ctx.beginPath();
      ctx.arc(dx, dz, m.big ? 16 : m.icon ? 12 : 7, 0, 6.283);     // big: where somebody asked you along to (comealong.js)
      ctx.fillStyle = m.icon ? '#fff' : m.color; ctx.strokeStyle = m.icon ? m.color : '#fff'; ctx.lineWidth = m.big ? 5 : m.icon ? 3.5 : 2.5;
      ctx.fill(); ctx.stroke();
      if (m.icon) {                                  // a place to play: its icon, kept upright
        ctx.save();
        ctx.translate(dx, dz);
        ctx.rotate(Math.PI - bike.heading);
        drawIcon(ctx, m.icon, 0, 1, m.big ? 19 : 15, px / (2 * RANGE));
        ctx.restore();
      }
    }
    ctx.restore();                                   // and the marks' fading with it

    // The compass: N, E, S and W just inside the rim, turning with the map but kept upright. North is red.
    const turn = bike.heading - Math.PI, rim = px / 2 - 11 * k;
    ctx.font = `800 ${Math.round(13 * k)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3 * k; ctx.strokeStyle = 'rgba(20, 24, 22, .8)';
    for (const [letter, dx, dz] of [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['W', -1, 0]]) {
      const x = (dx * Math.cos(turn) - dz * Math.sin(turn)) * rim, y = (dx * Math.sin(turn) + dz * Math.cos(turn)) * rim;
      ctx.fillStyle = letter === 'N' ? '#ff5a4a' : '#fff';
      ctx.strokeText(letter, x, y);
      ctx.fillText(letter, x, y);
    }

    const ws = wind ? Math.hypot(wind[0], wind[1]) : 0;
    if (ws > 0.4) {                                  // the wind: an arrow the way it blows, longer the harder, and its speed
      const ux = wind[0] / ws, uz = wind[1] / ws, x = ux * Math.cos(turn) - uz * Math.sin(turn), y = ux * Math.sin(turn) + uz * Math.cos(turn);
      const cx = 0, cy = rim * 0.58, len = (8 + Math.min(16, ws * 2.2)) * k;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(20, 24, 22, .7)'; ctx.fillStyle = '#e8f4ff'; ctx.lineCap = 'round';
      for (const [w, c] of [[5 * k, 'rgba(20, 24, 22, .7)'], [2.2 * k, '#e8f4ff']]) {
        ctx.lineWidth = w; ctx.strokeStyle = c;
        ctx.beginPath(); ctx.moveTo(-x * len, -y * len); ctx.lineTo(x * len, y * len);
        ctx.moveTo(x * len, y * len); ctx.lineTo(x * len - (x * 0.8 - y * 0.6) * 6 * k, y * len - (y * 0.8 + x * 0.6) * 6 * k);
        ctx.moveTo(x * len, y * len); ctx.lineTo(x * len - (x * 0.8 + y * 0.6) * 6 * k, y * len - (y * 0.8 - x * 0.6) * 6 * k);
        ctx.stroke();
      }
      ctx.font = `700 ${Math.round(10 * k)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
      ctx.lineWidth = 3 * k; ctx.strokeStyle = 'rgba(20, 24, 22, .8)';
      ctx.strokeText(`${US.mph(ws)} mph`, 0, 13 * k); ctx.fillText(`${US.mph(ws)} mph`, 0, 13 * k);
      ctx.restore();
    }

    ctx.beginPath();                                 // the bike: an arrow pointing ahead
    ctx.moveTo(0, -9 * k); ctx.lineTo(6 * k, 7 * k); ctx.lineTo(0, 3 * k); ctx.lineTo(-6 * k, 7 * k);
    ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5 * k;
    ctx.fill(); ctx.stroke();
  };
  return { map, draw, paint, bridges: () => paint(...as) };   // bridges: one has been mended
}

// A mark's icon (an emoji), its middle at (x, y) and size units tall. Written once on a small canvas of its own and copied from
// there ever after: Safari unpacks an emoji's picture again each time it is written, and doing that for every icon on the minimap, every
// frame, took over a quarter of the page's time on Finn's Mac (2026-12-25). So never fillText an emoji every frame.
// scale: how many of the canvas's pixels a unit is.
const icons = new Map();
export function drawIcon(ctx, icon, x, y, size, scale = 1) {
  const n = size * scale, key = `${icon} ${n}`, w = Math.ceil(n) * 2;
  let c = icons.get(key);
  if (!c) {
    if (icons.size > 300) icons.clear();             // a window being dragged asks for many sizes
    c = document.createElement('canvas'); c.width = c.height = w;
    const g = c.getContext('2d');
    g.font = `${n}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000';
    g.fillText(icon, w / 2, w / 2);
    icons.set(key, c);
  }
  ctx.drawImage(c, x - w / 2 / scale, y - w / 2 / scale, w / scale, w / scale);
}

// Each lift's line, as a ski map has it (Finn, 2026-12-22: "Put chairlifts on the map"; only its stations were marked): dark on a
// white edge, station to station, with a short bar across it for each few chairs. Shared by both maps: w is how wide in the canvas's
// units, at(x, z) where a place on the world is on it.
// within: only those that come this near the middle (the minimap has a few hundred feet of an island miles long, and drew every lift there is, bars and all, each frame).
export function drawLifts(ctx, w, at, within = Infinity) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const l of world.LIFTS) {
    const a = at(...l.from), b = at(...l.to), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, u = Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dy) / (len * len))), n = Math.max(2, Math.round(len / (w * 7)));
    if (Math.hypot(a[0] + dx * u, a[1] + dy * u) > within) continue;
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b);
    const ux = dx / len * w * 1.9, uy = dy / len * w * 1.9;
    for (let i = 1; i < n; i++) { const x = a[0] + dx * i / n, y = a[1] + dy * i / n; ctx.moveTo(x - uy, y + ux); ctx.lineTo(x + uy, y - ux); }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = w * 2.4; ctx.stroke();
    ctx.strokeStyle = LIFT_COLOR; ctx.lineWidth = w; ctx.stroke();
  }
  ctx.restore();
}
export const LIFT_COLOR = '#1f3b5a';
// A way lit on either map (wayto.js), w wide in the canvas's units: its color on a dark edge, so that it reads on a pale road and on dark woods.
export function drawWay(ctx, r, w, at) {
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round'; if (r.dash) ctx.setLineDash([w * 0.4, w * 2.2]);
  ctx.beginPath(); for (let i = 0; i < r.pts.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](...at(r.pts[i], r.pts[i + 1]));
  ctx.strokeStyle = 'rgba(20, 24, 22, .7)'; ctx.lineWidth = w * 1.7; ctx.stroke();
  ctx.strokeStyle = r.color; ctx.lineWidth = w; ctx.stroke();
  ctx.restore();
}

// The shapes that say what a mark is for (Finn, 2026-12-20: "a little star on the map or a special symbol for your story
// objective, different symbols for the secondary objectives. Like make it not cluttered"): a gold star is what you are
// doing now (the story's step, or the mission you track), a diamond another mission (gold for the story, silver for the
// rest), and a ? a box someone told you of or a bought map showed. Drawn about (0, 0) at radius r; pulse (a time in ms)
// rings it, to catch the eye. Shared by the minimap and the full map.
// A work order of the story's is a clipboard (Finn, 2026-12-23: "work orders should have a special icon for them in the map"); the one you
// are on has the gold star on its paper (m.now) and pulses as the star does.
export const SHAPES = { star: '★', diamond: '◆', tip: '?' };
export function drawShape(ctx, m, r, pulse = 0) {
  if (pulse) {
    const k = (pulse / 1400) % 1;
    ctx.beginPath(); ctx.arc(0, 0, r * (1 + 1.2 * k), 0, 6.283);
    ctx.strokeStyle = m.color; ctx.globalAlpha = 0.9 * (1 - k); ctx.lineWidth = r * 0.22; ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (m.shape === 'order') return drawOrder(ctx, r, m.now);
  if (m.shape === 'sapling') return drawSapling(ctx, r, m);
  ctx.beginPath();
  if (m.shape === 'star') for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r;
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
  }
  else if (m.shape === 'diamond') { ctx.moveTo(0, -r); ctx.lineTo(r * 0.72, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.72, 0); }
  else ctx.arc(0, 0, r * 0.75, 0, 6.283);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.fillStyle = m.color; ctx.strokeStyle = m.shape === 'tip' ? '#fff' : 'rgba(20, 24, 22, .85)'; ctx.lineWidth = r * 0.2;
  ctx.fill(); ctx.stroke();
  if (m.shape === 'tip') {
    ctx.font = `800 ${Math.round(r * 1.1)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText('?', 0, r * 0.06);
    ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
  }
}
// The clipboard, r from its middle to its top: a brown board, its paper with three lines written on it (or the star), a steel clip.
function drawOrder(ctx, r, now) {
  const box = (x, y, w, h, q, fill) => { ctx.beginPath(); ctx.roundRect(x * r, y * r, w * r, h * r, q * r); ctx.fillStyle = fill; ctx.fill(); };
  box(-0.86, -0.98, 1.72, 2.02, 0.26, '#fff');
  box(-0.76, -0.88, 1.52, 1.82, 0.18, '#7c3f16');
  box(-0.58, -0.62, 1.16, 1.4, 0.05, '#fdf6e3');
  if (now) { ctx.save(); ctx.translate(0, r * 0.12); drawShape(ctx, { shape: 'star', color: '#facc15' }, r * 0.72); ctx.restore(); }
  else for (const [y, w] of [[-0.28, 0.84], [0.06, 0.84], [0.4, 0.5]]) box(-0.42, y, w, 0.16, 0.04, '#4b5563');
  box(-0.36, -1.08, 0.72, 0.4, 0.12, '#374151');
}
// A small tree of Story mode's (Finn, 2026-12-29), r from its middle to its top: a trunk, and a round crown in the thing's color with the thing in it.
function drawSapling(ctx, r, { color, icon }) {
  ctx.lineCap = 'round';
  for (const [c, w] of [['#fff', 0.5], ['#6b4a2c', 0.26]]) { ctx.beginPath(); ctx.moveTo(0, r * 0.98); ctx.lineTo(0, 0); ctx.strokeStyle = c; ctx.lineWidth = r * w; ctx.stroke(); }
  ctx.beginPath(); for (const [x, y, q] of [[-0.5, 0, 0.42], [0.5, 0, 0.42], [-0.3, -0.45, 0.45], [0.3, -0.45, 0.45], [0, -0.1, 0.5]]) { ctx.moveTo((x + q) * r, y * r); ctx.arc(x * r, y * r, q * r, 0, 6.283); }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.24; ctx.stroke(); ctx.fillStyle = '#4d8f3f'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.46, 0, 6.283); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = r * 0.1; ctx.stroke();
  if (icon) drawIcon(ctx, icon, 0, -r * 0.2, Math.max(8, Math.round(r * 0.66)));
}
// The same as a picture, for a line of the full map's lists.
const pictures = {};
export function shapePicture(m) {
  return pictures[`${m.shape}${!!m.now}${m.shape === 'sapling' ? m.icon + m.color : ''}`] ??= (() => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = 72; g.translate(36, 37); drawShape(g, m, 32);
    return c.toDataURL();
  })();
}
