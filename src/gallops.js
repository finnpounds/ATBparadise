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
  fourwinds: {
    name: 'The Lavender Gallop', beat: 58,
    way: [[485, 505], [450.7, 491.2], [419.2, 470.4], [396.2, 441.4], [374.3, 411.7], [358, 387], [338, 369], [306, 368], [270, 375], [232.6, 385.2], [203.1, 406.4], [199.5, 444.5], [221.8, 467.4], [252.2, 491.7], [282.5, 506.7], [322.2, 511.8], [356.7, 513], [392.5, 505.2], [425.4, 521.8], [460.3, 515.2], [485.9, 488.7], [495.8, 453.6], [483.8, 418.9], [460.8, 393.1], [427.2, 379.4]],
    hedges: [44, 118, 192, 268, 364, 438, 518, 592, 688, 774],
    marks: [[9, 0, 5], [66, 5, 8], [90, -5, 6], [140, 5, 7], [164, -5, 7.5], [214, -5, 8.5], [238, 5, 6.5], [290, -5, 6.5], [314, 5, 6], [386, -5, 8], [410, 5, 7.5], [460, -5, 7], [484, 5, 6.5], [540, -5, 8.5], [564, 5, 6], [614, 5, 6.5], [638, -5, 7.5], [710, -5, 8], [734, 5, 6.5], [796, -5, 7], [820, 5, 6], [857, 0, 8]],
  },
  strade: {
    name: 'The Farm Gallop', beat: 50,
    way: [[-160, -940], [-153, -901.6], [-149.8, -862.8], [-163.5, -826.7], [-175.1, -790.4], [-151.4, -760.3], [-121, -735.9], [-90.7, -711.4], [-65.5, -682.1], [-55.3, -648.4], [-64.2, -606.5], [-68.7, -566.6], [-105.2, -540.4], [-163, -551.5], [-179.2, -517.8], [-210.1, -505.2], [-245.1, -514.3], [-280.1, -503.1], [-290.8, -474.3]],
    hedges: [48, 128, 220, 284, 372, 446, 510, 596],
    marks: [[9, 0, 5], [70, 5, 8], [94, -5, 6], [150, -5, 7], [174, 5, 7.5], [242, 5, 8.5], [266, -5, 6.5], [306, 5, 6.5], [330, -5, 6], [394, -5, 8], [418, 5, 7.5], [468, 5, 7], [492, -5, 6.5], [532, -5, 8.5], [556, 5, 6], [618, 5, 6.5], [642, -5, 7.5], [708, 0, 8]],
  },
  highland: {
    name: 'The Clifftop Gallop', beat: 53,
    way: [[70, -750], [87.7, -784.7], [116.3, -808.2], [154.9, -811.8], [192.1, -804.1], [230.4, -797.3], [267.8, -790.8], [301.9, -772.3], [327.1, -744.1], [339.8, -708], [333, -686], [322, -668], [303, -655.5], [280, -648], [252.4, -636.6], [215.9, -626.3], [177.1, -622.8], [147.1, -640.4], [138.7, -675.1], [148.2, -713], [163, -725], [196, -722], [230, -722], [264, -729]],
    hedges: [36, 132, 206, 270, 366, 450, 516, 606, 702],
    marks: [[9, 0, 5], [58, 5, 8], [82, -5, 6], [154, -5, 7], [178, 5, 7.5], [228, 5, 8.5], [252, -5, 6.5], [292, 5, 6.5], [316, -5, 6], [388, 5, 8], [412, -5, 7.5], [472, 5, 7], [496, -5, 6.5], [538, 5, 8.5], [562, -5, 6], [628, 5, 6.5], [652, -5, 7.5], [724, -5, 8], [748, 5, 6.5], [772, 0, 8]],
  },
  redwood: {
    name: 'The Bald Hill Gallop', beat: 51,
    way: [[545, -150], [574.8, -126.4], [610.4, -111.2], [648, -107.7], [682.6, -122.7], [703.4, -153.6], [711.6, -192], [708.4, -229], [692.4, -262.9], [661, -283.8], [623, -289.6], [588.7, -274], [564.1, -245.3], [559.4, -207.8], [580.9, -177.5], [617.2, -164.8], [652.6, -177.6], [673, -206.4], [653.3, -239.2], [616, -242.9]],
    hedges: [48, 132, 208, 272, 354, 438, 522, 606, 702],
    marks: [[9, 0, 5], [70, -5, 8], [94, 5, 6], [154, -5, 7], [178, 5, 7.5], [230, -5, 8.5], [254, 5, 6.5], [294, -5, 6.5], [318, 5, 6], [376, -5, 8], [400, 5, 7.5], [460, -5, 7], [484, 5, 6.5], [544, -5, 8.5], [568, 5, 6], [628, -5, 6.5], [652, 5, 7.5], [720, 0, 8]],
  },
  volcano: {
    name: 'The Surf Gallop', beat: 44,
    way: [[-150, -770], [-184.3, -756.9], [-220.3, -751], [-258.5, -746.5], [-291.1, -732.5], [-326.4, -724.8], [-362.8, -716.1], [-395.2, -696.2], [-431.6, -688], [-455, -685], [-475, -678.5], [-493, -669], [-506, -652], [-527.2, -625.7], [-556.9, -600.4], [-586.1, -576.2], [-608.5, -545.6], [-630.2, -514.5], [-654.7, -485.4]],
    hedges: [58, 132, 206, 286, 378, 468, 546],
    marks: [[9, 0, 5], [80, -5, 8], [104, 5, 6], [154, 5, 7], [178, -5, 7.5], [228, -5, 8.5], [252, 5, 6.5], [308, -5, 6.5], [332, 3, 6], [400, 5, 8], [424, -5, 7.5], [490, -5, 7], [514, 5, 6.5], [568, 5, 8.5], [602, 0, 8]],
  },
  fattire: {
    name: 'The Dune Gallop', beat: 62,
    way: [[-320, -700], [-289.4, -722.5], [-256.6, -739.2], [-222.6, -726.2], [-192.5, -703.1], [-157.9, -710.8], [-130.4, -735.5], [-95.6, -741], [-65.6, -717.7], [-32.2, -706], [0, -725.8], [34.2, -739.6], [68.5, -723.9], [90.2, -695.7], [68.7, -665.3], [33.7, -655.6], [-12.1, -683.9], [-38.7, -666.3], [-74.2, -652.8], [-110.7, -652.6], [-147.1, -663.3], [-184.7, -661.8], [-221.9, -654.5], [-256.9, -665.2], [-289.5, -684.7]],
    hedges: [36, 128, 204, 280, 356, 438, 506, 588, 664, 740, 814],
    marks: [[9, 0, 5], [58, 5, 8], [82, -5, 6], [150, -5, 7], [174, 5, 7.5], [226, 5, 8.5], [250, -5, 6.5], [302, -5, 6.5], [326, 5, 6], [378, 5, 8], [402, -5, 7.5], [460, 5, 7], [484, -5, 6.5], [528, 5, 8.5], [552, -5, 6], [610, -5, 6.5], [634, 5, 7.5], [686, 5, 8], [710, -5, 6.5], [762, -5, 7], [786, 5, 6], [836, 5, 8.5], [860, -5, 7.5], [905, 0, 8]],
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
