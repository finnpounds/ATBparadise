// Horse speed courses (Finn, 2026-12-29: "like speed courses where you get on the horse and you are like and shooting little targets in the air. Well, maybe not little. Shootable targets in the
// air. And you're galloping through this landscape using the sort of jump abilities of the horse"). The rules and the courses, no drawing (galloping.js), so check.mjs can ride them.
// Each is drawn by hand to go with its land, as a run of three: a brush hedge to jump, big balloons up in the air on the far side of it, and the way bends. Nothing is solid and nothing is laid.

// way: where it goes, joined in a smooth line. hedges: m along it. marks: [m along it, m to the right of it (or left, less than 0), m up]. beat: the time to beat, s. The first mark is where you begin, the last where you end.
export const GALLOPS = {
  paradise: {
    name: 'The Orchard Gallop', beat: 55,
    way: [[229, 599], [262, 599], [291, 598], [300, 602.4], [320, 597], [334, 575], [331, 548], [328, 520], [345, 488], [340, 462], [300, 447], [255, 440], [210, 452], [167, 480], [149, 495], [136, 504.5], [120, 545], [141, 582], [122.8, 620], [129.5, 636], [142, 656], [175, 680], [220, 682], [262, 668], [305, 655], [335, 650]],
    hedges: [44, 128, 188, 268, 352, 432, 528, 612, 690, 764],
    marks: [[9, 0, 5], [76, 0, 7], [106, -5, 6], [150, 5, 8], [212, -5, 6.5], [236, -6, 9], [292, 5, 8], [316, -4, 6], [376, 5, 8.5], [456, -5, 7.5], [480, 5, 6], [552, 6, 8], [580, -5, 6.5], [636, -6, 8], [714, 5, 9], [738, -5, 6.5], [796, 0, 8]],
  },
};
export const HIT = 1.9, HEDGE = { wide: 3.6, high: 1.05 }, LEFT = 3, KNOCK = 2, FLYING = 0.5, CLEAN = 5;      // m; s on for a balloon left up and for a hedge ridden through, off for one shot out of the air, and off for a clean run: every balloon, every hedge cleared. Guesses

const spline = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// The course as it stands on the land: line, a point a metre; at(s, right) for somewhere along it.
export function layGallop(G, world) {
  const P = G.way, raw = [], line = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 40; k++) raw.push([0, 1].map(j => spline(P[Math.max(0, i - 1)][j], P[i][j], P[i + 1][j], P[Math.min(P.length - 1, i + 2)][j], k / 40))); raw.push(P.at(-1));
  let s = 0; line.push([...raw[0]]); for (let i = 1; i < raw.length; i++) { const [x0, z0] = raw[i - 1], [x1, z1] = raw[i], d = Math.hypot(x1 - x0, z1 - z0); while (line.length <= s + d) { const u = (line.length - s) / d; line.push([x0 + (x1 - x0) * u, z0 + (z1 - z0) * u]); } s += d; }
  const len = line.length - 1, at = (m, right = 0) => { const i = Math.max(0, Math.min(len - 1, Math.floor(m))), [x0, z0] = line[i], [x1, z1] = line[i + 1], u = Math.max(0, Math.min(1, m - i)), a = Math.atan2(x1 - x0, z1 - z0), x = x0 + (x1 - x0) * u - Math.cos(a) * right, z = z0 + (z1 - z0) * u + Math.sin(a) * right; return { x, z, a, y: world.height(x, z) }; };
  return { ...G, line, len, at, hedges: G.hedges.map(m => ({ s: m, ...at(m) })), marks: G.marks.map(([m, right, up]) => { const o = at(m, right); return { s: m, x: o.x, z: o.z, y: at(m).y + up, up }; }) };
}

// One go round it. step(dt, h) with h { x, y, z, grounded }; events: { k: 'over' | 'knock' | 'round' (a hedge), 'left' (a balloon behind you), 'end', 'lost' }.
export function createGallop(C) {
  const M = { t: 0, s: C.marks[0].s, hit: 0, flying: 0, knocked: 0, left: 0, ended: false, events: [], hedge: 0, marks: C.marks.map(m => ({ ...m, state: 'up' })), astray: 0 }; let was = null;
  const last = M.marks.at(-1);
  M.shot = (m, air) => { if (m.state !== 'up' || M.ended) return false; m.state = 'hit'; M.hit++; if (air) M.flying++; return true; };
  M.step = (dt, h) => {
    if (M.ended) return; M.t += dt;
    let best = Infinity, on = M.s; for (let i = Math.max(0, Math.floor(M.s) - 12); i <= Math.min(C.len, M.s + 30); i++) { const d = Math.hypot(C.line[i][0] - h.x, C.line[i][1] - h.z); if (d < best) { best = d; on = i; } }
    M.s = Math.max(M.s - 2, on); M.off = best; M.astray = best > 45 ? M.astray + dt : 0; if (M.astray > 3) { M.ended = true; M.events.push({ k: 'lost' }); return; }
    const g = C.hedges[M.hedge];
    if (g) { const along = p => (p.x - g.x) * Math.sin(g.a) + (p.z - g.z) * Math.cos(g.a), a = along(h); if (a > 0 && (was && along(was) <= 0 || a > 4)) { const wide = Math.abs((h.x - g.x) * Math.cos(g.a) - (h.z - g.z) * Math.sin(g.a)); M.hedge++; const k = wide > HEDGE.wide + 0.6 ? 'round' : h.y - g.y < HEDGE.high ? 'knock' : 'over'; if (k !== 'over') M.knocked++; M.events.push({ k, g }); } }
    for (const m of M.marks) if (m.state === 'up' && M.s > m.s + 7) { m.state = 'left'; M.left++; M.events.push({ k: 'left', m }); }
    if (last.state !== 'up' || M.s >= C.len - 2) {
      M.ended = true; for (const m of M.marks) if (m.state === 'up') { m.state = 'left'; M.left++; }
      M.events.push({ k: 'end' });
    }
    was = { x: h.x, z: h.z };
  };
  // What it comes to, s: the clock, and what is added and taken off.
  M.result = () => { const clean = !M.left && !M.knocked && !M.hedgesLeft(); return { clean, t: Math.max(1, Math.round((M.t + M.left * LEFT + M.knocked * KNOCK - M.flying * FLYING - (clean ? CLEAN : 0)) * 10) / 10) }; };
  M.hedgesLeft = () => C.hedges.length - M.hedge;
  return M;
}
