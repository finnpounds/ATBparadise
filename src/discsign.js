// The small drawn sign in the corner while a disc is in your hand (Finn, 2026-12-29: "the disk could have a better little icon for how it flies and the power, etc. Be up in the corner of the screen"): the disc, leant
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

export function createDiscSign() {
  const W = 300, H = 236, root = document.createElement('div'), cv = document.createElement('canvas'), words = document.createElement('div'), S = Math.min(2, globalThis.devicePixelRatio || 1);
  root.id = 'discsign'; Object.assign(root.style, { position: 'fixed', right: '22px', top: '18px', width: `${W}px`, pointerEvents: 'none', color: '#fdf3da', textAlign: 'right', textShadow: '0 1px 2px rgba(24,15,9,.95), 0 0 10px rgba(24,15,9,.75), 0 0 22px rgba(24,15,9,.45)', opacity: 0, transition: 'opacity .25s', zIndex: 5 });
  cv.width = W * S; cv.height = H * S; Object.assign(cv.style, { width: `${W}px`, height: `${H}px`, display: 'block', filter: 'drop-shadow(0 1px 2px rgba(24,15,9,.8))' });
  Object.assign(words.style, { font: '600 17px/1.25 var(--print)', marginTop: '-2px' }); root.append(cv, words); document.body.append(root);
  let was = '', slide = 0, from = null, full = {}, now = {};
  const lineOf = (o, key, make) => o.key === key ? o.line : (Object.assign(o, { key, line: make() })).line;
  return {
    root, hide() { root.style.opacity = 0; was = ''; },
    // s: { id, before, after: the ones either side or null, hand, bank, pull: 0 to 1 or null, need: the power that gets there or null, goal: metres to the basket or null, lands: metres or null, warp, say, keys: the buttons that switch }
    show(dt, s) {
      root.style.opacity = 1;
      if (from !== s.key) { if (from) slide = 1; from = s.key; }
      slide *= Math.exp(-dt * 13); if (Math.abs(slide) < 0.01) slide = 0;
      const pull = s.pull == null ? null : Math.round(s.pull * 50) / 50, bank = Math.round(s.bank * 40) / 40, near = pull != null && s.need != null && Math.abs(s.pull - s.need) < 0.03;
      const key = [s.key, s.before?.g.name, s.after?.g.name, s.hand, bank, pull, s.need?.toFixed(2), s.goal?.toFixed(0), s.warp, s.plain, slide.toFixed(2), s.keys].join('|');
      if (key !== was) {
        was = key; const g = DISCS[s.id], c = cv.getContext('2d'); c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H); c.strokeStyle = c.fillStyle = '#fdf3da';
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
      const end = now.line?.at(-1), say = `<b style="display:block;font:900 italic 27px/1.05 var(--decal);text-transform:uppercase">${s.name}</b>${pull ? US.feet(Math.hypot(...end)) : s.plain ? 'You go where it stops' : plainly(DISCS[s.id], s.hand)}`;
      if (words.innerHTML !== say) words.innerHTML = say;
    },
  };
}
