// The small drawn sign in the corner while a disc is in your hand (Finn, 2026-12-29: "the disk could have a better little icon for how it flies and the power, etc. Be up in the corner of the screen"; the bottom left one, Finn, 2027-01-01): the disc, leant
// the way you hold it, the ones either side of it in the bag, the line it flies seen from above, and round it the power as you wind up. No box. The line is throws.js's own, over flat ground with no wind.
import { launch, step } from './throws.js';
import { DISCS } from './gear.js';
import * as US from './units.js';

export const speedOf = g => +g.flight.split('/')[0];
// How far in the rim goes and how deep it is, in metres, by the disc's speed.
export const rimOf = g => { const k = Math.min(1, Math.max(0, (speedOf(g) - 2) / 10)); return { wide: 0.009 + 0.0125 * k, deep: 0.0205 - 0.0055 * k, nose: 0.35 + 0.3 * k }; };
const flat = { height: () => 0, blocked: () => false, surfaceAt: () => 'grass', HALF: 1e6 };
// From above: [metres to the right of the line you throw down, metres along it], from the hand to where it first comes down.
export function flightOf(g, { hand = 1, bank = 0, power = 1, pitch = 0.12 } = {}) {
  const p = launch('disc', 0, 1.25, 0, 0, pitch, Math.max(0.02, power), g, { hand, bank }), out = [[0, 0]];
  for (let i = 1; !step(p, 1 / 60, flat) && !p.landed && i < 900; i++) if (i % 4 === 0) out.push([-p.x, p.z]);
  out.push([-p.x, p.z]); return out;
}
export const LONG = 135, WIDER = 1.7;                      // metres the drawing is high: more than the longest there is; how much wider than true the bends are drawn, or a fade is a hair's breadth
// In a few plain words, for the hand it is thrown with.
export function plainly(g, hand = 1) {
  const line = flightOf(g, { hand }), most = hand > 0 ? Math.max(...line.map(p => p[0])) : -Math.min(...line.map(p => p[0])), fin = -line.at(-1)[0] * hand, [r, l] = hand > 0 ? ['right', 'left'] : ['left', 'right'];
  const turns = most >= 1.5, straight = fin > -1.5 && fin < 1.5, then = fin >= 8 ? `hooks hard ${l}` : fin >= 1.5 ? `fades ${l}` : straight ? turns ? 'comes back straight' : 'finishes straight' : 'stays there';
  return (turns ? `turns ${r}${fin <= -1.5 ? '' : ','} ${fin >= 1.5 ? 'then ' : fin > -1.5 ? '' : 'and '}${fin <= -1.5 ? 'keeps going' : then}` : then).replace(/^./, c => c.toUpperCase());
}
const hex = (n, k = 1) => `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(Math.min(255, v * k))).join()})`;
const TAU = Math.PI * 2;

// A line of flight in a box w by h, from the bottom middle up. goal: metres off the basket is, or null.
export function drawFlight(c, x, y, w, h, line, { faint = null, goal = null, near = false } = {}) {
  const k = h / LONG, at = ([a, b]) => [x + w / 2 + a * k * WIDER, y + h - b * k];
  c.save(); c.lineCap = c.lineJoin = 'round';
  for (let ft = 100; ft <= 400; ft += 100) { const [, q] = at([0, ft / US.FT]); if (q < y) break; c.globalAlpha = 0.38; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + w / 2 - 13, q); c.lineTo(x + w / 2 + 13, q); c.stroke(); }
  const run = (pts, a, wide) => { c.globalAlpha = a; c.lineWidth = wide; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...at(p))); c.stroke(); };
  if (faint) run(faint, 0.4, 2.2);
  if (line) { run(line, 1, 3.6); const [a, b] = at(line.at(-1)); c.beginPath(); c.arc(a, b, 5, 0, TAU); c.fillStyle = c.strokeStyle; c.fill(); }
  if (goal != null && goal < LONG) { const [a, b] = at([0, goal]); c.globalAlpha = 1; c.strokeStyle = near ? '#7ee787' : '#ffd35c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(a, b + 7); c.lineTo(a, b - 9); c.moveTo(a - 7, b - 9); c.lineTo(a + 7, b - 9); c.moveTo(a - 6, b + 2); c.quadraticCurveTo(a, b + 7, a + 6, b + 2); c.stroke(); }
  c.restore();
}
// The disc itself, from a little above, leant over by `bank`.
export function drawDisc(c, x, y, r, g, { bank = 0, plain = null, thin = 0.36 } = {}) {
  const col = plain ?? g.color, deep = rimOf(g).deep / 0.105 * r * 0.75;
  c.save(); c.translate(x, y); c.rotate(bank); c.shadowColor = 'rgba(24,15,9,.55)'; c.shadowBlur = 8;
  c.fillStyle = hex(col, 0.62); c.beginPath(); c.ellipse(0, 0, r, r * thin, 0, 0, Math.PI); c.ellipse(0, -deep, r, r * thin, 0, Math.PI, TAU); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = hex(col, 0.9); c.beginPath(); c.ellipse(0, -deep, r, r * thin, 0, 0, TAU); c.fill();
  c.fillStyle = hex(col, 1.08); c.beginPath(); c.ellipse(0, -deep, r * 0.84, r * thin * 0.84, 0, 0, TAU); c.fill();
  c.restore();
}

// A putt, from the side, with the pull beside it (Finn, 2026-12-29: "just like the top one, just with a more intuitive sort of read for putting, like all of it merged"). On the left the disc on its string, drawn down as you pull and
// leaning over to the side you tip it, and the gold it goes in from. On the right the basket and the way this pull flies: under it, into the chains, or over. s: { arc: [[x, y, z]...], from, at: [x, z], y, left, zone: [least, most] or null, tip, into }
export function drawPutt(c, W, H, g, s, { pull = null, bank = 0, need = 0.62 } = {}) {
  const top = 34, low = H - 26, X = 52, yOf = u => top + (low - top) * u, on = pull != null && s.into, tone = on ? '#7ee787' : '#fdf3da', gold = '#ffd35c';
  c.save(); c.lineCap = c.lineJoin = 'round';
  c.globalAlpha = 0.35; c.lineWidth = 4; c.beginPath(); c.moveTo(X, top); c.lineTo(X, low); c.stroke(); c.globalAlpha = 1;
  const [a, b] = s.zone ?? [need, need]; c.strokeStyle = on ? tone : gold; c.lineWidth = s.zone ? 13 : 4; c.globalAlpha = s.zone ? 0.9 : 0.6; c.lineCap = s.zone ? 'round' : 'butt'; c.beginPath(); if (s.zone) { c.moveTo(X, yOf(a)); c.lineTo(X, Math.max(yOf(a) + 1, yOf(b))); } else { c.moveTo(X - 13, yOf(need)); c.lineTo(X + 13, yOf(need)); } c.stroke(); c.globalAlpha = 1; c.lineCap = 'round';
  const u = pull ?? 0, dx = X + s.tip * 24 * Math.min(1, u * 3), dy = yOf(u); if (pull) { c.strokeStyle = tone; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X - 15, top); c.lineTo(dx, dy); c.lineTo(X + 15, top); c.stroke(); }
  drawDisc(c, dx, dy, 23, g, { bank });
  // From the side: the basket always as big, and the ground to it as long, however far off it is.
  const G = H - 24, B = W - 48, K = 62, x0 = 108, D = Math.max(1, s.left), at = ([x, y, z]) => { const [ex, ez] = [(s.at[0] - s.from[0]) / D, (s.at[1] - s.from[1]) / D], v = (x - s.from[0]) * ex + (z - s.from[1]) * ez; return [x0 + (B - x0) * v / D, G - (y - s.y) * K]; };
  c.strokeStyle = '#fdf3da'; c.globalAlpha = 0.45; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 - 8, G); c.lineTo(W - 8, G); c.stroke(); c.globalAlpha = 1;
  const chain = on ? '#7ee787' : pull == null && s.into ? gold : '#fdf3da', R = 22;
  c.lineWidth = 3; c.beginPath(); c.moveTo(B, G); c.lineTo(B, G - 1.4 * K); c.stroke(); c.lineWidth = 4.5; c.beginPath(); c.moveTo(B - R, G - 1.32 * K); c.lineTo(B + R, G - 1.32 * K); c.stroke();
  c.beginPath(); c.moveTo(B - R, G - 0.72 * K); c.lineTo(B - R, G - 0.55 * K); c.lineTo(B + R, G - 0.55 * K); c.lineTo(B + R, G - 0.72 * K); c.lineWidth = 3; c.stroke();
  c.strokeStyle = chain; c.lineWidth = 1.8; for (const k of [-1, -0.62, -0.25, 0.25, 0.62, 1]) { c.beginPath(); c.moveTo(B + k * (R - 2), G - 1.3 * K); c.quadraticCurveTo(B + k * R * 0.72, G - 0.95 * K, B + k * 5, G - 0.78 * K); c.stroke(); }
  if (s.arc?.length > 1) { c.beginPath(); c.rect(x0 - 12, 0, W - x0 + 12, H); c.clip(); c.strokeStyle = c.fillStyle = pull == null ? s.into ? gold : '#fdf3da' : tone; c.globalAlpha = pull == null ? 0.65 : 1; c.lineWidth = pull == null ? 2.4 : 3.6; c.setLineDash(pull == null ? [2, 7] : []); c.beginPath(); s.arc.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...at(p))); c.stroke(); c.setLineDash([]); const e = at(s.arc.at(-1)); c.beginPath(); c.arc(Math.min(W - 6, e[0]), Math.min(G, e[1]), 5, 0, TAU); c.fill(); }
  c.restore();
}

// Bottom left, over the line with the place and the caps. By touch that is where the stick is, so there it stays top right. Somebody talking keeps to the right of it.
const CSS = `
  #discsign { left: 16px; bottom: 44px; transform-origin: 0 100%; }
  body:not(.touching):has(#discsign.up) #subtitle { left: 330px; right: 230px; }
  @media (max-height: 480px) { #discsign { transform: scale(.75); } body:not(.touching):has(#discsign.up) #subtitle { left: 250px; right: 190px; } }
  @media (max-width: 600px) and (orientation: portrait) { #discsign { transform: scale(.75); bottom: 190px; } body:not(.touching):has(#discsign.up) #subtitle { left: 10px; right: 10px; } }
  body.touching #discsign { left: auto; bottom: auto; right: 22px; top: 18px; transform: none; text-align: right; }`;
export function createDiscSign() {
  const W = 300, H = 236, root = document.createElement('div'), cv = document.createElement('canvas'), words = document.createElement('div'), S = Math.min(2, globalThis.devicePixelRatio || 1);
  root.id = 'discsign'; Object.assign(root.style, { position: 'fixed', width: `${W}px`, pointerEvents: 'none', color: '#fdf3da', textShadow: '0 1px 2px rgba(24,15,9,.95), 0 0 10px rgba(24,15,9,.75), 0 0 22px rgba(24,15,9,.45)', opacity: 0, transition: 'opacity .25s', zIndex: 5 });
  cv.width = W * S; cv.height = H * S; Object.assign(cv.style, { width: `${W}px`, height: `${H}px`, display: 'block', filter: 'drop-shadow(0 1px 2px rgba(24,15,9,.8))' });
  Object.assign(words.style, { font: '600 17px/1.25 var(--print)', marginTop: '-2px' }); root.append(cv, words); document.body.append(root);
  const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);
  let was = '', slide = 0, from = null, full = {}, now = {};
  const lineOf = (o, key, make) => o.key === key ? o.line : (Object.assign(o, { key, line: make() })).line;
  return {
    root, hide() { root.style.opacity = 0; root.classList.remove('up'); was = ''; },
    // s: { id, before, after: the ones either side or null, hand, bank, pull: 0 to 1 or null, need: the power that gets there or null, goal: metres to the basket or null, lands: metres or null, warp, say, keys: the buttons that switch }
    show(dt, s) {
      root.style.opacity = 1; root.classList.add('up');
      if (from !== s.key) { if (from) slide = 1; from = s.key; }
      slide *= Math.exp(-dt * 13); if (Math.abs(slide) < 0.01) slide = 0;
      const pull = s.pull == null ? null : Math.round(s.pull * 50) / 50, bank = Math.round(s.bank * 40) / 40, near = pull != null && s.need != null && Math.abs(s.pull - s.need) < 0.03;
      const key = [s.key, s.before?.g.name, s.after?.g.name, s.hand, bank, pull, s.need?.toFixed(2), s.goal?.toFixed(0), s.warp, s.plain, slide.toFixed(2), s.keys, s.putt && [s.putt.into, s.putt.left.toFixed(1), s.putt.tip.toFixed(2), s.putt.zone, s.putt.arc?.at(-1)?.map(v => v.toFixed(2))]].join('|');
      if (key !== was) {
        was = key; const g = DISCS[s.id], c = cv.getContext('2d'); c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H); c.strokeStyle = c.fillStyle = '#fdf3da';
        if (s.putt) drawPutt(c, W, H, g, s.putt, { pull, bank: bank * s.hand * -1, need: s.need ?? undefined }); else {
        const f = lineOf(full, `${s.id}|${s.hand}|${bank}`, () => flightOf(g, { hand: s.hand, bank })), n = pull ? lineOf(now, `${s.id}|${s.hand}|${bank}|${pull}`, () => flightOf(g, { hand: s.hand, bank, power: pull * (s.full ?? 1) })) : null;
        drawFlight(c, 168, 8, 120, H - 20, n ?? (pull == null ? f : null), { faint: pull == null ? null : f, goal: s.goal, near });
        const X = 82, Y = 122, R = 44;
        for (const [id, d] of [[s.before, -1], [s.after, 1]]) if (id) { c.globalAlpha = 0.72; drawDisc(c, X, Y + d * 88 + slide * 20, 24, id.g, { thin: 0.24, plain: id.plain }); c.globalAlpha = 1; }
        drawDisc(c, X, Y + 8 + slide * 40, R, g, { bank: bank * s.hand * -1, plain: s.plain });
        // the power: round the disc from the bottom, with the gold mark where it reaches the chains
        const arc = u => Math.PI * (0.75 + 1.5 * u), ring = R + 15; c.lineCap = 'round';
        if (pull != null || s.need != null) { c.globalAlpha = 0.35; c.lineWidth = 4; c.beginPath(); c.arc(X, Y, ring, arc(0), arc(1)); c.stroke(); c.globalAlpha = 1; }
        if (pull) { c.strokeStyle = near ? '#7ee787' : s.pull > 0.97 ? '#ff8d6b' : '#fdf3da'; c.lineWidth = 7; c.beginPath(); c.arc(X, Y, ring, arc(0), arc(s.pull)); c.stroke(); }
        if (s.need != null) { const a = arc(Math.min(1, s.need)); c.strokeStyle = '#ffd35c'; c.lineWidth = 4; c.beginPath(); c.moveTo(X + Math.cos(a) * (ring - 9), Y + Math.sin(a) * (ring - 9)); c.lineTo(X + Math.cos(a) * (ring + 9), Y + Math.sin(a) * (ring + 9)); c.stroke(); }
        }
      }
      const end = now.line?.at(-1), say = `<b style="display:block;font:900 italic 27px/1.05 var(--decal);text-transform:uppercase">${s.name}</b>${s.putt ? pull ? s.putt.into ? 'In' : !s.putt.zone ? 'Not on the chains' : s.pull < s.putt.zone[0] ? 'Short' : 'Too hard' : US.feet(s.putt.left) : pull ? US.feet(Math.hypot(...end)) : s.plain ? 'You go where it stops' : plainly(DISCS[s.id], s.hand)}`;
      if (words.innerHTML !== say) words.innerHTML = say;
    },
  };
}
