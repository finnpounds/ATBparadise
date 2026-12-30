// Deep snow to ski, and pillows to hop down (Finn, 2026-12-26: "ski some powder and pillows and stuff like that. That'd make all the butters and the turns and the
// weighting of the skis super, super fun"). A powder line is a steep swath through the woods that nobody grooms: a blanket of soft snow, and boulders buried under it that
// stand up as pillows, one below the other. tools/skiruns.mjs finds the lines (skiruns.js LINES); an island can bring its own as places.powder, { n, w, pts } from the top
// down, as for its runs. No rendering: skiMesh.js draws what `over` says.
//
// `world` is the same land with a height that has the snow on it. It stands there for everybody while snow lies (skiing.js); a line whose snow has gone is `off`.
import { LINES } from './skiruns.js';
import { MAP_ID } from './maps.js';

const BLANKET = 0.14, CELL = 8;                      // m of snow over the ground on a line
const key = (x, z) => Math.floor(x / CELL) * 100003 + Math.floor(z / CELL), smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const dice = text => { let a = 7; for (const c of text) a = (a * 31 + c.charCodeAt(0)) | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export const linesOf = world => world.POWDER?.length ? world.POWDER : LINES[MAP_ID] ?? [];
let own = null;
export function powder(world) {
  if (own) return own;
  const cells = new Map(), put = (x0, x1, z0, z1, kind, o) => { for (let x = Math.floor(x0 / CELL); x <= Math.floor(x1 / CELL); x++) for (let z = Math.floor(z0 / CELL); z <= Math.floor(z1 / CELL); z++) { const k = x * 100003 + z; let c = cells.get(k); if (!c) cells.set(k, c = { segs: [], pillows: [] }); c[kind].push(o); } };
  const list = linesOf(world).map(l => {
    const p = { name: l.n, half: l.w, pts: [], s: [0], pillows: [] }, r = dice(l.n);
    for (let i = 0; i < l.pts.length; i += 2) p.pts.push([l.pts[i], l.pts[i + 1]]);
    for (let i = 1; i < p.pts.length; i++) p.s.push(p.s[i - 1] + Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1]));
    p.len = p.s.at(-1); p.drop = world.height(...p.pts[0]) - world.height(...p.pts.at(-1));
    for (let i = 1; i < p.pts.length; i++) { const [ax, az] = p.pts[i - 1], [bx, bz] = p.pts[i], m = p.half + 1; put(Math.min(ax, bx) - m, Math.max(ax, bx) + m, Math.min(az, bz) - m, Math.max(az, bz) + m, 'segs', { p, ax, az, dx: bx - ax, dz: bz - az, s: p.s[i - 1], l: p.s[i] - p.s[i - 1] || 1 }); }
    // The pillows: a row of one to three every 20 ft or so where it is steep, each row to one side of the one above, with a way between them. The last 50 ft are for stopping.
    let side = r() < 0.5 ? 1 : -1;
    for (let s = 10 + 3 * r(); s < p.len - 15; s += 5.5 + 3.2 * r()) {
      const q = at(p, s), n = r() < 0.25 ? 1 : r() < 0.75 ? 2 : 3; side = -side;
      for (let k = 0; k < n; k++) {
        const size = 1.8 + 1.3 * r(), v = side * (k === 0 ? 0.4 + 1.8 * r() : k === 1 ? -(3.2 + 1.2 * r()) : 4.4 + r()), on = s + 2.2 * (r() - 0.5), x = q.x - q.uz * v + q.ux * (on - s), z = q.z + q.ux * v + q.uz * (on - s), h = 0.45 + 0.6 * r();
        const grade = (world.height(x - q.ux * 2, z - q.uz * 2) - world.height(x + q.ux * 2, z + q.uz * 2)) / 4;
        if (grade < 0.22 || ['road', 'water', 'ice'].includes(world.surfaceAt(x, z)) || world.trailAt?.(x, z, 4) || world.blocked(x, z, 0.3, undefined, size) || p.pillows.some(o => Math.hypot(o.x - x, o.z - z) < (o.r + size) * 0.72)) continue;
        const o = { x, z, r: size, y: world.height(x, z, false) + h, ux: q.ux, uz: q.uz, tilt: Math.min(0.32, grade * 0.4), s: on, p }, foot = o.r * 0.85;
        if (o.y - o.tilt * foot - world.height(x + q.ux * foot, z + q.uz * foot, false) > 2.9) continue;   // at the top of a drop: it would stand twice as tall as you
        p.pillows.push(o); put(x - size * 1.35, x + size * 1.35, z - size * 1.35, z + size * 1.35, 'pillows', o);
      }
    }
    const xs = p.pts.map(q => q[0]), zs = p.pts.map(q => q[1]); p.box = [Math.min(...xs) - p.half, Math.max(...xs) + p.half, Math.min(...zs) - p.half, Math.max(...zs) + p.half];
    return p;
  });
  // The line (x, z) is on, how far down it, and how much of the blanket lies there (0 to 1): { p, s, k }, or null.
  function on(x, z, every) {
    const c = cells.get(key(x, z)); if (!c) return null; let best = null, most = 1e9;
    for (const q of c.segs) { const t = Math.max(0, Math.min(1, ((x - q.ax) * q.dx + (z - q.az) * q.dz) / (q.l * q.l))), d = Math.hypot(x - q.ax - q.dx * t, z - q.az - q.dz * t); if (d < most) { most = d; best = q; best.t = t; } }
    if (!best || most > best.p.half || best.p.off && !every) return null;
    const s = best.s + best.l * best.t; return { p: best.p, s, k: Math.min(1, (best.p.half - most) / 1.5) * smooth(0, 5, Math.min(s, best.p.len - s) + 0.5) };
  }
  // How high the snow stands over ground that is at y.
  function over(x, z, y, every) {
    const c = cells.get(key(x, z)); if (!c) return 0;
    let top = (on(x, z, every)?.k ?? 0) * BLANKET;
    for (const o of c.pillows) {
      if (o.p.off && !every) continue;
      const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz) / o.r; if (d > 1.32) continue;
      const h = o.y - o.tilt * (dx * o.ux + dz * o.uz) - 0.16 * d * d - y; if (h > 0) top = Math.max(top, h * smooth(1.32, 0.86, d));   // nearly level on top, and round over the edge
    }
    return top;
  }
  const height = (x, z, ...more) => { const y = world.height(x, z, ...more); return y + over(x, z, y, true); };
  return own = { list, on, over, world: Object.create(world, { height: { value: height } }) };
}
const at = (p, s) => { let i = 1; while (i < p.s.length - 1 && p.s[i] < s) i++; const a = p.pts[i - 1], b = p.pts[i], l = p.s[i] - p.s[i - 1] || 1, t = (s - p.s[i - 1]) / l; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l }; };
export const spotOnLine = at;
