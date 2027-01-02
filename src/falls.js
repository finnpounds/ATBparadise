// Waterfalls: where one piece of a stream meets the next one down with a drop between them. Found from the finished world with no dice,
// so nothing placed moves. No rendering; waterMesh.js draws them, main.js hears them, check.mjs looks at each.
import * as world from './world.js';

const DROP = 1.2, GAP = 4;                             // the least drop, and the most ground between the two pieces, metres
const box = w => { const b = [Infinity, -Infinity, Infinity, -Infinity]; for (let i = 0; i < w.p.length; i += 2) { b[0] = Math.min(b[0], w.p[i]); b[1] = Math.max(b[1], w.p[i]); b[2] = Math.min(b[2], w.p[i + 1]); b[3] = Math.max(b[3], w.p[i + 1]); } return b; };

// Each fall: { name, water (the upper one, its place in WATERS), x, z (the middle of its lip), dx, dz (the way it falls), top, foot (the two waters' levels), drop, threads }.
// A thread is one line of the falling water, side by side about 0.7 m apart: [u (metres across), [[x, y, z], ...] from lip to foot].
let found = null;
export const refind = () => { found = null; };        // the waters' levels have changed (sinkwater.js)
export function falls() {
  if (found) return found;
  found = [];
  const W = world.WATERS.map((w, i) => ({ ...w, i, b: box(w) }));
  for (const A of W) for (const B of W) {
    if (A.y - B.y < DROP || A.b[0] > B.b[1] + GAP || B.b[0] > A.b[1] + GAP || A.b[2] > B.b[3] + GAP || B.b[2] > A.b[3] + GAP) continue;
    let near = GAP, q = null;
    for (let i = 0; i < A.p.length; i += 2) if (A.p[i] > B.b[0] - GAP && A.p[i] < B.b[1] + GAP && A.p[i + 1] > B.b[2] - GAP && A.p[i + 1] < B.b[3] + GAP) for (let j = 0; j < B.p.length; j += 2) {
      if (Math.abs(A.p[i] - B.p[j]) >= near) continue;
      const d = Math.hypot(A.p[i] - B.p[j], A.p[i + 1] - B.p[j + 1]);
      if (d < near) { near = d; q = [(A.p[i] + B.p[j]) / 2, (A.p[i + 1] + B.p[j + 1]) / 2]; }
    }
    if (!q || found.some(f => Math.hypot(f.x - q[0], f.z - q[1]) < 5)) continue;
    const f = fallAt(A, B, q);
    if (f) found.push(f);
  }
  // A lake with a lip of its own over a cliff (plateaus.js).
  for (const A of W) if (A.over) for (const B of W) { if (A.y - B.y < DROP || B.name === A.name) continue; const f = fallAt(A, B, A.over); if (f && !found.some(o => Math.hypot(f.x - o.x, f.z - o.z) < 5)) found.push(f); }
  return found;
}

const bed = (x, z) => world.height(x, z, false), on = (w, x, z) => ['water', 'ice'].includes(world.surfaceAt(x, z)) && Math.abs(bed(x, z) - (w.y - (world.iced(w.i) ? 0.05 : 0.6))) < 0.02;   // in this very piece of water
function fallAt(A, B, [qx, qz]) {
  // The way down: from the middle of the upper water round here to the middle of the lower.
  let ax = 0, az = 0, an = 0, bx = 0, bz = 0, bn = 0;
  for (let i = -9; i <= 9; i += 0.5) for (let j = -9; j <= 9; j += 0.5) {
    if (i * i + j * j > 81) continue;
    if (on(A, qx + i, qz + j)) { ax += i; az += j; an++; } else if (on(B, qx + i, qz + j)) { bx += i; bz += j; bn++; }
  }
  if (an < 6 || bn < 6) return null;
  let dx = bx / bn - ax / an, dz = bz / bn - az / an;
  const l = Math.hypot(dx, dz);
  if (l < 0.5) return null;
  dx /= l; dz /= l;
  // The lip, across the stream: the last of the upper water along each line down, and the line the water takes from there: out and down
  // as thrown water goes, or down the rock where that is in the way.
  const drop = A.y - B.y, top = A.y - 0.08, foot = B.y - 0.08, threads = [];
  for (let u = -9.1; u <= 9.1; u += 0.7) {
    const x0 = qx - dz * u, z0 = qz + dx * u;
    let lip = null;
    for (let s = -8; s <= 8; s += 0.25) if (on(A, x0 + dx * s, z0 + dz * s)) lip = s;
    if (lip === null) { if (threads.length) { if (u > 0) break; threads.length = 0; } continue; }
    const pts = [[x0 + dx * (lip - 1.4), top, z0 + dz * (lip - 1.4)], [x0 + dx * (lip - 0.4), top, z0 + dz * (lip - 0.4)]];
    let landed = false;
    for (let s = 0.35; s < 11; s += 0.35) {
      const x = x0 + dx * (lip + s), z = z0 + dz * (lip + s), t = s / 2.1, y = Math.max(top - 4.9 * t * t, on(B, x, z) ? -Infinity : bed(x, z) + 0.12);
      if (y <= foot) {                                 // the last step cut off at the water
        const [px, py, pz] = pts.at(-1), k = Math.min(1, (py - foot) / Math.max(0.01, py - y));
        const end = [px + (x - px) * k, foot, pz + (z - pz) * k], n = Math.ceil((py - foot) / 4);
        for (let i = 1; i <= n; i++) pts.push([px + (end[0] - px) * i / n, py + (foot - py) * i / n, pz + (end[2] - pz) * i / n]);
        landed = on(B, end[0], end[2]) || on(B, x, z) || on(B, x + dx, z + dz);
        break;
      }
      pts.push([x, Math.min(pts.at(-1)[1], y), z]);
    }
    if (landed) threads.push([u, pts]); else if (threads.length && u > 0) break;
  }
  if (threads.length < 2) return null;
  const mid = threads[threads.length >> 1][1], [x, , z] = mid[1], end = mid.at(-1);
  return { name: A.name, water: A.i, x, z, dx, dz, top, foot, drop, width: threads.at(-1)[0] - threads[0][0], end, threads };
}
