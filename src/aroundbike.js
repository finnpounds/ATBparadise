// Going round the bike itself to choose what to change (workshop.js, "Around the bike"): where on the bike each part is pointed at, and which
// one a push of the stick goes to. Only the rules, no drawing, so check.mjs can run them.

// Hardware too small to be worth a push of the d-pad: the cursor finds it once zoomed in, and it is on the list (Triangle).
export const SMALL = ['nipples', 'ferrules', 'ringBolts', 'crankCaps', 'skewers', 'collar', 'adapter'];
// Worn by the rider, or not on the bike at all.
export const NOT_ON = ['headlamp'];

const round = (c, r, deg, s) => [0, c[1] + Math.sin(deg * Math.PI / 180) * r, c[2] + Math.cos(deg * Math.PI / 180) * r * s];
const mid = (a, b, t = 0.5) => a.map((q, i) => q + (b[i] - q) * t);
const by = (a, x, y, z) => [a[0] + x, a[1] + y, a[2] + z];

// The point on the bike that stands for a part, in the bike's own metres. L: its layout (geometry.js), front: the front one of a pair,
// box: { min, max } round the part as drawn, or null for a place with nothing on it. Null: nowhere to point.
// A wheel's parts all have the same middle, so each is pointed at on its own part of the wheel.
export function spotAt(of, front, L, box) {
  const hub = front ? L.front : L.rear, s = front ? 1 : -1, R = front ? L.Rf : L.R, rim = front ? L.rimF : L.rim;
  const wheel = { tyres: [R * 0.96, 42], rims: [rim, -12], spokes: [rim * 0.55, -55], nipples: [rim * 0.93, -38], hubs: [0, 0], skewers: [0.03, 180], rotors: [0.075, 100] }[of];
  if (wheel) return round(hub, wheel[0], wheel[1], s);
  const on = { frame: mid(L.headBot, L.bb), paint: mid(L.cluster, L.headTop, 0.45), cassette: by(L.rear, 0, 0.055, 0), cranks: L.bb, rings: by(L.bb, 0, 0.06, 0.075), chain: by(mid(L.bb, L.rear), 0, -0.07, 0),
    bars: L.clamp, headset: L.headTop, saddle: by(L.saddle, 0, 0.02, 0) }[of];
  if (on) return on;
  if (box) return box.min.map((q, i) => (q + box.max[i]) / 2);
  return { fork: by(mid(L.headBot, L.front), 0, 0.02, 0.03), post: by(L.cluster, 0, 0.05, -0.015), fenders: by(L.rear, 0, L.R + 0.02, -0.02), trailer: by(L.rear, 0, -0.12, -0.45), bottle: by(mid(L.headBot, L.bb), 0, 0.05, 0.02), pump: by(mid(L.cluster, L.headTop), 0, -0.05, 0), cargo: by(L.front, 0, L.Rf + 0.09, 0.02), rack: by(L.rear, 0, L.R + 0.09, -0.04), seatbag: by(L.saddle, 0, -0.1, -0.09), framebag: mid(mid(L.headBot, L.bb), L.cluster), stembag: by(L.headTop, 0, 0.05, -0.12),
    kickstand: by(L.bb, 0, -0.08, -0.13), light: by(L.headTop, 0, 0, 0.14), tail: by(L.cluster, 0, 0.02, -0.1), bell: by(L.clamp, 0.08, 0.03, 0), frontMech: by(L.bb, 0, 0.13, -0.05), frontShifter: by(L.clamp, 0.2, 0, 0) }[of] ?? null;
}

// Points on the screen, { x, y }, pushed apart until none is nearer another than gap pixels: the cockpit's stand on top of each other from the side.
export function apart(pts, gap) {
  const out = pts.map(p => ({ x: p.x, y: p.y }));
  for (let n = 0; n < 24; n++) {
    let moved = false;
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
      const a = out[i], b = out[j];
      let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= gap - 0.5) continue;
      if (d < 0.01) { dx = Math.cos(i + j); dy = Math.sin(i + j); d = 1; }
      const k = (gap - Math.min(d, gap)) / 2 / d;
      a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
      moved = true;
    }
    if (!moved) break;
  }
  return out;
}

// The point a push of the stick goes to from pts[from]: the nearest that way, one straight ahead before one off to the side. dx, dy: the push, y down
// the screen. ok: whether a point can be gone to. The one you are on when there is none.
export function toward(pts, from, dx, dy, ok = () => true) {
  let best = from, least = Infinity;
  for (let i = 0; i < pts.length; i++) {
    if (i === from || !ok(i)) continue;
    const x = pts[i].x - pts[from].x, y = pts[i].y - pts[from].y, ahead = x * dx + y * dy, side = Math.abs(x * dy - y * dx);
    if (ahead <= 1 || side > ahead * 1.75) continue;       // within 60 degrees of the push
    const far = ahead + side * 1.6;
    if (far < least) { least = far; best = i; }
  }
  return best;
}
