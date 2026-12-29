// Fits roads and trails that were drawn by hand to steep land, for tools/build_fourwinds.mjs. Lines are [[x, z], ...] in metres.
// faceRoad(): a road down a mountainside that keeps to its own grade by going along the slope. fit(): slides a drawn line up or down
// its slope until it lies where its grade wants it. level(): works out the road's height all along, and cuts and fills the land to it.
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function every(line, step) {
  const out = [[...line[0]]]; let left = step;
  for (let i = 1; i < line.length; i++) {
    let a = line[i - 1]; const b = line[i];
    for (let L = far(a, b); L >= left; L = far(a, b)) { const t = left / L; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); left = step; }
    left -= far(a, b);
  }
  if (far(out[out.length - 1], line[line.length - 1]) > step * 0.3) out.push([...line[line.length - 1]]);
  return out;
}
// The heights nearest to `h` (a point every `step` metres) that are nowhere steeper than g, held at its ends where told.
export function graded(h, g, step, first, last) {
  const n = h.length, up = [...h], dn = [...h], m = g * step;
  for (let i = 1; i < n; i++) { up[i] = Math.min(up[i], up[i - 1] + m); dn[i] = Math.max(dn[i], dn[i - 1] - m); }
  for (let i = n - 2; i >= 0; i--) { up[i] = Math.min(up[i], up[i + 1] + m); dn[i] = Math.max(dn[i], dn[i + 1] - m); }
  let y = up.map((v, i) => (v + dn[i]) / 2);
  for (let k = 0; k < 4; k++) y = y.map((v, i) => i && i < n - 1 ? (y[i - 1] + 2 * v + y[i + 1]) / 4 : v);
  const hold = (v, at) => { y = y.map((q, i) => { const r = Math.abs(i - at) * m; return Math.min(v + r, Math.max(v - r, q)); }); };
  if (first !== undefined) hold(first, 0);
  if (last !== undefined) hold(last, n - 1);
  return y;
}
export function fit(line, g, hAt, reach = 30) {
  const home = every(line, 9), n = home.length; let p = home.map(q => [...q]);
  for (let k = 0; k < 160; k++) {
    const h = p.map(q => hAt(...q)), y = graded(h, g, 9);
    p = p.map((q, i) => {
      if (!i || i === n - 1) return q;
      const gx = (hAt(q[0] + 4, q[1]) - hAt(q[0] - 4, q[1])) / 8, gz = (hAt(q[0], q[1] + 4) - hAt(q[0], q[1] - 4)) / 8, s = gx * gx + gz * gz + 0.02, e = Math.max(-1.5, Math.min(1.5, (h[i] - y[i]) * 0.3 / Math.sqrt(s)));
      let a = q[0] - gx / Math.sqrt(s) * e, b = q[1] - gz / Math.sqrt(s) * e;
      a += 0.35 * ((p[i - 1][0] + p[i + 1][0]) / 2 - q[0]) - 0.35 * ((home[i - 1][0] + home[i + 1][0]) / 2 - home[i][0]);   // its bends stay the bends that were drawn
      b += 0.35 * ((p[i - 1][1] + p[i + 1][1]) / 2 - q[1]) - 0.35 * ((home[i - 1][1] + home[i + 1][1]) / 2 - home[i][1]);
      const d = Math.hypot(a - home[i][0], b - home[i][1]), t = d > reach ? reach / d : 1;
      return [home[i][0] + (a - home[i][0]) * t, home[i][1] + (b - home[i][1]) * t];
    });
  }
  return p;
}
// Down a face that looks toward +z: from `start` (at height y) across to each x in `turns` with a hairpin between, always on the line
// where the face stands as high as the road should. A road zigzags in Vs on a steep face: at its hairpins its legs are nearly at one height.
export function faceRoad(start, y, turns, grade, hAt, { hairpin = 12, lost = 26 } = {}) {
  const out = [[...start]], soft = (a, b) => (hAt(a, b) * 2 + hAt(a + 12, b) + hAt(a - 12, b)) / 4;
  let [x, z] = start, s = 0, off = 0, last = z;
  const at = (px, py, z0) => { let q = z0; if (soft(px, q) > py) while (q < z0 + 60 && soft(px, q) > py) q += 0.5; else while (q > z0 - 60 && soft(px, q) <= py) q -= 0.5; return Math.abs(q - z0) < 59 ? q : z0; };
  const put = (a, b) => { const L = Math.hypot(a - x, b - z); s += L; y -= grade(s) * L; x = a; z = b; out.push([x, z]); };
  off = z - at(x, y, z); last = z - off;
  turns.forEach((to, n) => {
    const way = Math.sign(to - x) || 1;
    while ((to - x) * way > 0) {
      const slow = Math.max(0.35, 1 - Math.abs(off) / 40), nx = x + way * 3 * slow; let want = at(nx, y - grade(s) * 3, last);
      want = last + Math.max(-3.2, Math.min(3.2, want - last)); last = want; off *= Math.exp(-3 / lost);
      put(nx, want + off);
    }
    if (n === turns.length - 1) return;
    const cz = z + hairpin, cx = x;
    for (let a = 0.25; a <= Math.PI + 0.01; a += 0.25) put(cx + way * Math.sin(a) * hairpin, cz - Math.cos(a) * hairpin);
    last = at(x, y, last); off = z - last;
  });
  return { line: out, y };
}
// Cuts the land to the line: flat for `half` metres either side, then banks of slope `wall`. Returns what it moved.
export function level(line, { g, half, wall = 1.5, first, last, H, COLS, CELL, HALF, hAt, wet, over = (x, z, h) => h, kept = () => 0 }) {
  const p = every(line, 3), raw = p.map(q => over(...q, hAt(...q))), y = graded(raw, g, 3, first ?? raw[0], last ?? raw[p.length - 1]), held = p.map((q, i) => kept(...q) ? i : -1).filter(i => i >= 0);
  for (const at of held) for (let i = 0; i < y.length; i++) { const r = Math.abs(i - at) * g * 3; y[i] = Math.min(raw[at] + r, Math.max(raw[at] - r, y[i])); }
  let deep = 0, high = 0; raw.forEach((h, i) => { deep = Math.max(deep, h - y[i]); high = Math.max(high, y[i] - h); });
  const near = new Map(), R = Math.min(46, half + 4 + Math.max(deep, high) / Math.max(0.5, wall - 0.4)), r = Math.ceil(R / CELL);
  p.forEach(([x, z], i) => {
    const ci = Math.round((x + HALF) / CELL), cj = Math.round((z + HALF) / CELL);
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= COLS || b >= COLS) continue;
      const d = Math.hypot(a * CELL - HALF - x, b * CELL - HALF - z); if (d > R) continue;
      const k = b * COLS + a, q = near.get(k);
      if (!q) near.set(k, [d, i]); else if (d < q[0]) { q[0] = d; q[1] = i; }
    }
  });
  for (const [k, [d, i]] of near) { if (wet(k)) continue; const m = Math.max(0, d - half), f = m * wall + (m > 0 ? 0.15 : 0); H[k] = Math.min(y[i] + f, Math.max(y[i] - f, H[k])) * ease((R - d) / 4) + H[k] * (1 - ease((R - d) / 4)); }
  return { line: p, y, deep, high, long: (p.length - 1) * 3 };
}
