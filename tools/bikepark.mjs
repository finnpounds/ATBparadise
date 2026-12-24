// A lift-served bike park's features, shared by the made-up maps' generators (Finn, 2026-12-19: "like Whistler
// Mountain Bike Park with some big berms and jumps"). Given a park trail's line (points about 3 m apart):
//   berms: every turn tighter than about 30 m radius that turns through 35 degrees or more gets a banked
//          wall of dirt on its outside, 1 to 1.9 m high (up to 3.2 m where the hillside falls away outside it), [side, height, x0, z0, x1, z1, ...] (side 1: the outside is to the
//          right going along the line). world.js raises the ground there; physics.js lets the bank hold the bike.
//   jumps: on the straights between berms, kept clear of them. A 'jump' line gets big tables and step-downs;
//          a 'flow' line gets rollers in threes and small tables. Same [x, z, angle, len, h, kind] as any jump.
//   pads:  bare dirt under each berm's outside, as unnamed groomed paths.
// It draws from its own dice (rand), so adding a park doesn't move anything else on the map.
export function bikePark(line, kind, { hAt, wetAt, rand }) {
  const n = line.length;
  const headingAt = i => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const turn = line.map((_, i) => i < 1 || i > n - 2 ? 0 : wrap(headingAt(i + 1) - headingAt(i - 1)) / 2);   // radians per point
  const berms = [], pads = [], jumps = [], near = new Uint8Array(n);
  for (let i = 2; i < n - 2;) {
    if (Math.abs(turn[i]) < 0.1) { i++; continue; }
    const sg = Math.sign(turn[i]);
    let j = i, total = 0;
    while (j < n - 2 && Math.sign(turn[j]) === sg && Math.abs(turn[j]) > 0.04) total += turn[j++];
    const a = Math.max(0, i - 2), e = Math.min(n - 1, j + 2), pts = line.slice(a, e + 1);
    if (Math.abs(total) > 0.6 && !pts.some(p => wetAt(...p))) {
      // Heading grows turning left (from facing +z toward +x), so a left turn's outside is on the right.
      const side = sg > 0 ? 1 : -1;
      // Tighter and longer turns get taller berms; and on a hillside that falls away to the outside the berm is
      // built up higher, so the bank the bike rides is still about 30 degrees.
      let fall = 0;
      pts.forEach((p, k) => {
        const q = pts[Math.min(pts.length - 1, k + 1)], o = pts[Math.max(0, k - 1)], dx = q[0] - o[0], dz = q[1] - o[1], L = Math.hypot(dx, dz) || 1;
        const ox = -dz / L * side, oz = dx / L * side;   // toward the outside
        fall = Math.min(fall, (hAt(p[0] + ox * 1.5, p[1] + oz * 1.5) - hAt(p[0] - ox * 1.5, p[1] - oz * 1.5)) / 3);
      });
      const h = Math.min(3.2, Math.max(Math.min(1.9, Math.max(1, 0.8 + 0.4 * Math.abs(total))), (0.6 - fall) / 0.48));
      berms.push([side, +h.toFixed(2), ...pts.flatMap(([x, z]) => [+x.toFixed(1), +z.toFixed(1)])]);
      pads.push(pts.map((p, k) => {
        const q = pts[Math.min(pts.length - 1, k + 1)], o = pts[Math.max(0, k - 1)], dx = q[0] - o[0], dz = q[1] - o[1], L = Math.hypot(dx, dz) || 1;
        return [p[0] - dz / L * 1.3 * side, p[1] + dx / L * 1.3 * side];
      }));
      for (let k = Math.max(0, a - 2); k <= Math.min(n - 1, e + 2); k++) near[k] = 1;   // 6 m of run-out either side
    }
    i = j + 1;
  }
  // Straights: a jump fits where its whole length (and a little more) stays clear of the berms, runs straight and
  // goes downhill or level.
  const along = [0];
  for (let i = 1; i < n; i++) along.push(along[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const fits = (i, len, bendy = 0.2) => {
    const reach = Math.ceil(len / 6) + 2;
    if (i - reach < 2 || i + reach > n - 3) return false;
    for (let k = i - reach; k <= i + reach; k++) if (near[k] || wetAt(...line[k]) || Math.abs(wrap(headingAt(k) - headingAt(i))) > bendy) return false;
    const p = line[i - reach], q = line[i + reach], grade = (hAt(...q) - hAt(...p)) / Math.hypot(q[0] - p[0], q[1] - p[1]);
    return grade < 0.02 && grade > -0.3;
  };
  let next = kind === 'berms' || kind === 'banks' ? Infinity : 15;            // 'berms': a trail that has its own jumps already; 'banks': carved rock, nothing built on it
  for (let i = 2; i < n - 2; i++) {
    if (along[i] < next) continue;
    const a = +headingAt(i).toFixed(3);
    if (kind === 'jump') {
      const drop = rand() < 0.3, len = drop ? 10 : 14 + Math.round(rand() * 6), h = drop ? 1.2 + rand() * 0.4 : 1.2 + rand() * 0.8;
      if (!fits(i, len)) continue;
      jumps.push([...line[i], a, len, h, drop ? 'drop' : 'table']);
      next = along[i] + len / 2 + 16 + rand() * 12;
    } else if (rand() < 0.6) {                          // three rollers, 7 m apart
      if (!fits(i, 6, 0.4) || !fits(i + 2, 6, 0.4) || !fits(i + 5, 6, 0.4)) continue;   // rollers can bend a little
      for (const k of [0, 2, 5]) if (i + k < n) jumps.push([...line[i + k], +headingAt(i + k).toFixed(3), 6, 0.6, 'wave']);
      next = along[i] + 30 + rand() * 12;
    } else {
      if (!fits(i, 12)) continue;
      jumps.push([...line[i], a, 12, 0.8 + rand() * 0.3, 'table']);
      next = along[i] + 28 + rand() * 12;
    }
  }
  return { berms, jumps, pads };
}

// Via points that zigzag down a hill: from top to bottom, swinging `width` metres either side of the
// straight line between them, `legs` times. Each swing is a turn, and each turn gets a berm.
export function zigzag(top, bottom, width, legs, lean = 0) {
  const dx = bottom[0] - top[0], dz = bottom[1] - top[1], L = Math.hypot(dx, dz), rx = -dz / L, rz = dx / L, out = [top];
  for (let k = 1; k < legs; k++) {
    const t = k / legs, s = (k % 2 ? 1 : -1) * width / 2 + lean;
    out.push([+(top[0] + dx * t + rx * s).toFixed(1), +(top[1] + dz * t + rz * s).toFixed(1)]);
  }
  out.push(bottom);
  return out;
}

// The park's own dice, so the rest of the map's draws stay where they were.
export function dice(seed) {
  return () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// The path search turns a switchback on the spot, legs a few metres apart: fine walking a bike, not at bike
// park speed. Swing every hairpin (a turn of 125 degrees or more, tighter than `radius`) out into a loop of that
// radius past the turn, the way built switchbacks are, so it can be ridden round a berm.
export function openHairpins(line, radius = 6) {
  const n = line.length, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const headingAt = i => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
  const turn = line.map((_, i) => i < 1 || i > n - 2 ? 0 : wrap(headingAt(i + 1) - headingAt(i - 1)) / 2);
  const out = [];
  let i = 0;
  while (i < n) {
    if (i < 4 || i > n - 6 || Math.abs(turn[i]) < 0.15) { out.push(line[i++]); continue; }
    const sg = Math.sign(turn[i]);
    let j = i, total = 0;
    while (j < n - 2 && Math.sign(turn[j]) === sg && Math.abs(turn[j]) > 0.04) total += turn[j++];
    if (Math.abs(total) < 2.2 || (j - i) * 3 / Math.abs(total) > radius) { while (i < j) out.push(line[i++]); continue; }
    // Entry E (9 m before) heading u; exit X (9 m after). The loop's centre is ahead of the turn, between them.
    const a = Math.max(0, i - 3), e = Math.min(n - 1, j + 3), E = line[a], X = line[e];
    const h = headingAt(a), u = [Math.sin(h), Math.cos(h)];
    let s = [X[0] - E[0], X[1] - E[1]];
    const along = s[0] * u[0] + s[1] * u[1]; s = [s[0] - u[0] * along, s[1] - u[1] * along];
    const sl = Math.hypot(...s);
    s = sl > 0.1 ? [s[0] / sl, s[1] / sl] : [-u[1] * sg, u[0] * sg];
    const ahead = Math.max(0, ...line.slice(a, e + 1).map(q => (q[0] - E[0]) * u[0] + (q[1] - E[1]) * u[1]));
    const M = [(E[0] + X[0]) / 2, (E[1] + X[1]) / 2], C = [M[0] + u[0] * (ahead - radius * 0.2), M[1] + u[1] * (ahead - radius * 0.2)];
    const steps = 14, loop = [];
    for (let k = 0; k <= steps; k++) {
      const f = Math.PI + 0.45 - (Math.PI + 0.9) * k / steps;
      loop.push([C[0] + radius * (Math.cos(f) * s[0] + Math.sin(f) * u[0]), C[1] + radius * (Math.cos(f) * s[1] + Math.sin(f) * u[1])]);
    }
    // Not where the loop would run into another stretch of the same trail.
    if (loop.some(q => line.some((r, k) => (k < a - 6 || k > e + 6) && Math.hypot(r[0] - q[0], r[1] - q[1]) < 5))) { while (i < j) out.push(line[i++]); continue; }
    while (out.length > a) out.pop();
    out.push(E, ...loop, X);
    i = e + 1;
  }
  return out;
}
