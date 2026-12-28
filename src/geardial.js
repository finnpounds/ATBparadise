// The gears as you see them looking down between your knees: chainrings in front, cogs behind, and the chain going from one to the other (Finn,
// 2026-12-26: "when you're shifting, like it actually it shows something move between some rings ... seen from the top, like similar to how you look down
// at your bike when you're riding it to determine what gear you're in"). Left is easier and right is harder, on both, as on a bike and as L1 and R1 are.
// The chain is where the physics has it: it goes over as long as the shift takes, and one asked for while coasting waits, its ring lit, for the
// next pedal stroke. riding.js calls it, so Explore and the stories have the same one; in a story it is there only while you shift by hand.
const W = 150, H = 118, DPR = 3;                 // css px, and how much finer it is drawn
const RING_Y = 31, COG_Y = 84, MID = 60;         // the middles of the rings and the cogs, and the chain line
const LEAST = 0.18, LIT = 1.6;                   // s: the quickest the chain is seen to cross; how long the picture stands out after you shift (guesses)
export const HARDER = '#38bdf8', EASIER = '#f59e0b';
const GOLD = '#ffd23a', CREAM = '#f3efe4';

// Which way to shift, if any: 1 harder (spinning past 110 rpm, where the legs start to lose power), -1 easier (the push is capped), 0 this gear is right.
export function hint(b) {
  const T = b.tune, top = Math.max(...T.rings) / Math.min(...T.cogs) * (T.radius ?? 0.335) / 0.335, still = Math.hypot(b.vx, b.vz) <= 0.5 && !b.pedalling;   // top: the hardest gear, nothing to shift up to
  if (b.walking || still) return 0;
  return b.rpm > 110 && b.ratio < top - 1e-6 ? 1 : (b.gearPower ?? 0) < 0.8 ? -1 : 0;
}

// Where the chain is, in rings and cogs counted from the easiest: whole numbers when it is on one, between them while it goes over.
export const freshChain = () => ({ tune: null, ring: 0, cog: 0, to: [0, 0], from: [0, 0], t: 1, total: 0 });
export function stepChain(c, b, dt) {
  if (c.tune !== b.tune) { Object.assign(c, { tune: b.tune, to: [b.ring, b.cog], from: [b.ring, b.cog], t: 1, total: 0 }); }   // another bike, or other parts on it
  else if (b.ring !== c.to[0] || b.cog !== c.to[1]) Object.assign(c, { from: [c.ring, c.cog], to: [b.ring, b.cog], t: 0, total: b.shifting });
  else c.t += dt;
  const left = Math.min(1, Math.max(c.total > 0 ? b.shifting / c.total : 0, 1 - c.t / LEAST)), k = left * left * (3 - 2 * left);
  c.ring = c.to[0] + (c.from[0] - c.to[0]) * k; c.cog = c.to[1] + (c.from[1] - c.to[1]) * k;
  return left > 0;
}
// What the shifters are set to: the gear itself, or the one waiting for the cranks to turn.
export const asked = b => [['ring', 'front', 'rings'], ['cog', 'rear', 'cogs']].map(([at, q, all]) => Math.max(0, Math.min(b.tune[all].length - 1, b[at] + b.queued[q])));

// n of them across, gap apart at most, in the room there is.
const across = (n, gap, room) => { const g = n > 1 ? Math.min(gap, room / (n - 1)) : 0; return i => MID + (i - (n - 1) / 2) * g; };

function draw(g, c, b, way) {
  const T = b.tune, { rings, cogs } = T, big = Math.max(...rings, 44), fat = Math.max(...cogs, 28), ask = asked(b);
  const front = { list: rings, x: across(rings.length, 19, 40), y: RING_Y, wide: 5, half: t => 24 * t / big, at: c.ring, on: b.ring, ask: ask[0] };
  const back = { list: cogs, x: across(cogs.length, 11, 98), y: COG_Y, wide: cogs.length > 9 ? 3.8 : 4.4, half: t => 22 * t / fat, at: c.cog, on: b.cog, ask: ask[1] };
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const s of [front, back]) s.list.forEach((t, i) => {
    const wait = i === s.ask && i !== s.on, on = i === s.on;
    g.beginPath(); g.ellipse(s.x(i), s.y, s.wide, s.half(t), 0, 0, 7); g.strokeStyle = '#0e0f10'; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = wait ? EASIER : on ? GOLD : '#9a9e97'; g.fill();
    g.beginPath(); g.ellipse(s.x(i), s.y, s.wide * 0.45, s.half(t) * 0.66, 0, 0, 7); g.fillStyle = on || wait ? '#6b4d10' : '#4a4e49'; g.fill();   // open in the middle, as a ring is
  });
  // The chain: over the ring from its front edge, across, and round the back of the cog. Between two it is as high as it is far across.
  if (!T.snapped) {
    const size = s => { const i = Math.floor(s.at), j = Math.min(s.list.length - 1, i + 1); return s.half(s.list[i] + (s.list[j] - s.list[i]) * (s.at - i)); };
    const off = b.dropped > 0, fx = off ? front.x(0) - 11 : front.x(front.at), bx = back.x(back.at), a = size(front), z = size(back);   // dropped: it hangs inside the smallest ring
    g.beginPath(); g.moveTo(fx, front.y - a); g.lineTo(fx, front.y + a * 0.4); g.lineTo(bx, back.y - z * 0.4); g.lineTo(bx, back.y + z);
    g.strokeStyle = '#0e0f10'; g.lineWidth = 5; g.setLineDash([]); g.stroke();
    g.strokeStyle = off ? '#ef4444' : CREAM; g.lineWidth = 3; g.lineCap = 'butt'; g.setLineDash([3.6, 1.3]); g.stroke(); g.setLineDash([]);
  }
  // Teeth, in figures: what is on, or in amber what is waiting.
  g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '700 20px ui-monospace, Menlo, monospace';
  for (const s of [front, back]) { g.fillStyle = s.ask !== s.on ? EASIER : CREAM; g.fillText(s === back && T.hubGears ? s.ask + 1 : Math.round(s.list[s.ask]), W - 6, s.y); }   // a hub gear's are numbered
  g.font = '700 9px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; g.fillStyle = '#b3b6ae';
  if (rings.length * cogs.length > 1) g.fillText(b.auto ? 'AUTO' : 'MANUAL', W - 7, (RING_Y + COG_Y) / 2);
  // Which way to shift: an arrow by the cogs, or by the rings when the cogs have no more that way.
  if (way) {
    const s = way > 0 ? (b.cog < cogs.length - 1 ? back : front) : b.cog > 0 ? back : front, end = way > 0 ? s.list.length - 1 : 0;
    if (s.on !== end) {
      const x = s.x(s.on) + way * 3, y = s === back ? H - 6 : RING_Y + 29;
      g.beginPath(); g.moveTo(x + way * 8, y); g.lineTo(x, y - 4.5); g.lineTo(x, y + 4.5); g.closePath(); g.fillStyle = way > 0 ? HARDER : EASIER; g.fill();
    }
  }
}

// In the page's #shift. frame(bike, dt) once a frame while riding; it draws only when something in it has changed.
export function createGearDial(el = document.getElementById('shift')) {
  if (el.dial) return el.dial;                   // the stories' little worlds and the game share the one
  const cv = document.createElement('canvas'), chain = freshChain(); cv.width = W * DPR; cv.height = H * DPR; el.replaceChildren(cv);
  const g = cv.getContext('2d'); let was = '', clicks = null, off = 0;
  return el.dial = (b, dt) => {
    const going = stepChain(chain, b, dt), way = hint(b), n = b.shifts + b.missed;
    if (clicks !== null && !b.auto && (n !== clicks || b.queued.rear || b.queued.front)) {   // and for as long as a shift is waiting
      el.classList.add('now'); clearTimeout(off); off = setTimeout(() => el.classList.remove('now'), LIT * 1000); }
    clicks = n;
    const key = `${b.ring} ${b.cog} ${b.queued.front} ${b.queued.rear} ${way} ${b.auto} ${b.dropped > 0} ${chain.ring} ${chain.cog}`;
    if (key === was && !going && g.tune === b.tune) return;
    was = key; g.tune = b.tune; draw(g, chain, b, way);
  };
}
