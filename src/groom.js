// The groomer (Finn, 2026-12-29: "make ski trails nice and rolling, with some super steep bits"; "I feel like the player is a little too bouncy"). The land under a run is a
// hillside made for bikes: benches and steps every 20 to 30 ft, and skis at speed left the snow off every one. So a run is filled with snow until it rolls: its ground, smoothed
// along the way down, and lifted till it lies over the lumps. A long pitch or a roll of 100 ft stays as it is; only what is shorter than a few ski lengths goes.
//
// Like the powder (powder.js) and the parks (snowpark.js), which are built on top of it, it stands there for everybody while snow lies (skiing.js): `world` is the land so far with this
// snow on it. No rendering: skiMesh.js draws the combed snow on `world`. `laying` works it out a little at a time, `lay` all at once.
// Where it is deep its sides are banks no steeper than a bike can cross (BANK), since trails go over the runs.
import { spotOn } from './pistes.js';

const DS = 1.5, DV = 2, SMOOTH = 4, MOST = 3, FULL = 2.2, EASE = 3, EDGE = 2.2, BANK = 3.3, ENDS = 10, CELL = 8;   // m: a sample down it, across it, how far lumps are smoothed over, the deepest fill (FULL: from where it holds back at a cliff; EASE: over how far that comes in), and how it runs out at the sides (BANK: for each m of its depth, where that is more) and ends (all guesses)
const key = (x, z) => Math.floor(x / CELL) * 100003 + Math.floor(z / CELL), clamp = x => Math.max(0, Math.min(1, x)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const NOT = new Set(['road', 'water', 'ice']);

// base: the skis' world so far (powder.js). runs(): pistes.js's.
export function createGroom(base, runs) {
  const cells = new Map(); let laid = false;
  function* laying() {
    if (laid) return; laid = true;
    for (const p of runs()) {
      const m = Math.ceil(p.half / DV) + 1, ns = Math.ceil(p.len / DS) + 1, nv = 2 * m + 1, g = new Float32Array(ns * nv), k = new Float32Array(ns * nv);
      for (let i = 0; i < ns; i++) { const q = spotOn(p, Math.min(p.len, i * DS)); for (let j = 0; j < nv; j++) { const v = (j - m) * DV, x = q.x - q.uz * v, z = q.z + q.ux * v; g[i * nv + j] = base.height(x, z); k[i * nv + j] = NOT.has(base.surfaceAt(x, z)) ? 0 : 1; } if (i % 12 === 11) yield; }
      const soft = blur(g, ns, nv, SMOOTH / DS), low = new Float32Array(ns * nv); yield;
      // What is missing where a lump stands through the smoothed ground: the most of it for a few metres about, itself smoothed, lifts the snow over it.
      const R = Math.ceil(SMOOTH * 1.65 / DS);
      for (let i = 0; i < ns; i++) for (let j = 0; j < nv; j++) { let d = 0; for (let a = Math.max(0, i - R); a <= Math.min(ns - 1, i + R); a++) for (let b = Math.max(0, j - 1); b <= Math.min(nv - 1, j + 1); b++) d = Math.max(d, g[a * nv + b] - soft[a * nv + b]); low[i * nv + j] = d; } yield;
      const lift = blur(low, ns, nv, SMOOTH * 0.75 / DS), dry = new Float32Array(ns * nv), R2 = Math.ceil(3 / DS);
      for (let i = 0; i < ns; i++) for (let j = 0; j < nv; j++) { let d = 1; for (let a = Math.max(0, i - R2); a <= Math.min(ns - 1, i + R2); a++) for (let b = Math.max(0, j - 1); b <= Math.min(nv - 1, j + 1); b++) d = Math.min(d, k[a * nv + b]); dry[i * nv + j] = d; } yield;
      // Where it would be deeper than FULL, at a cliff, what is too much is taken off again, eased in above and below: cut off short it ended in an edge sharper than the rock.
      const open = blur(dry, ns, nv, 2 / DS), full = soft.map((y, i) => y + lift[i]), much = blur(full.map((y, i) => Math.max(0, y - g[i] - FULL)), ns, nv, EASE / DS), top = full.map((y, i) => y - much[i]), run = { p, m, nv, ns, top, open };
      for (let i = 1; i < p.pts.length; i++) {
        const [ax, az] = p.pts[i - 1], [bx, bz] = p.pts[i], e = p.half + 1, seg = { run, i, ax, az, dx: bx - ax, dz: bz - az, s: p.s[i - 1], l: p.s[i] - p.s[i - 1] || 1 };
        for (let x = Math.floor((Math.min(ax, bx) - e) / CELL); x <= Math.floor((Math.max(ax, bx) + e) / CELL); x++) for (let z = Math.floor((Math.min(az, bz) - e) / CELL); z <= Math.floor((Math.max(az, bz) + e) / CELL); z++) { const c = x * 100003 + z, a = cells.get(c); a ? a.push(seg) : cells.set(c, [seg]); }
      }
    }
  }
  // How deep the groomed snow is over ground at y: on each run's nearest stretch, the deepest of them where two meet. Not a run's whose snow has gone (off: skiing.js), unless it is asked for every one.
  function over(x, z, y, every) {
    const c = cells.get(key(x, z)); if (!c) return 0;
    let deep = 0;
    for (let n = 0; n < c.length;) {
      const run = c[n].run; let best = null, most = 1e9, at = 0;
      for (; n < c.length && c[n].run === run; n++) { const q = c[n], t = clamp(((x - q.ax) * q.dx + (z - q.az) * q.dz) / (q.l * q.l)), ex = x - q.ax - q.dx * t, ez = z - q.az - q.dz * t, d = ex * ex + ez * ez; if (d < most) { most = d; best = q; at = t; } }
      if (run.p.off && !every) continue;
      const { p, m, nv, ns, top, open } = run, d = Math.sqrt(most), side = (z - best.az) * best.dx - (x - best.ax) * best.dz > 0 ? 1 : 0, wide = p.wide[best.i - 1][side] + (p.wide[best.i][side] - p.wide[best.i - 1][side]) * at;
      if (d >= wide) continue;
      const s = best.s + best.l * at, i = Math.min(ns - 2, Math.floor(s / DS)), j0 = (side ? d : -d) / DV + m, j = Math.min(nv - 2, Math.floor(j0)), a = Math.min(1, s / DS - i), b = j0 - j, o = i * nv + j;
      const mix = f => (f[o] * (1 - b) + f[o + 1] * b) * (1 - a) + (f[o + nv] * (1 - b) + f[o + nv + 1] * b) * a;
      const h = Math.min(MOST, mix(top) - y); if (h <= 0) continue;
      deep = Math.max(deep, h * ease((wide - d) / Math.max(EDGE, BANK * h)) * ease(Math.min(s, p.len - s) / ENDS) * ease(mix(open)));
    }
    return deep;
  }
  const height = (x, z, ...more) => { const y = base.height(x, z, ...more); return laid ? y + over(x, z, y, true) : y; };
  return { lay() { for (const _ of laying()); }, laying, over, world: Object.create(base, { height: { value: height } }) };
}
// Smoothed by about `r` samples down the run and a little across it. Its ends go on as they were going, or a steep run's top would be pulled down and its foot up.
function blur(f, ns, nv, r) {
  const w = [], R = Math.ceil(r * 2.2), out = new Float32Array(f.length), tmp = new Float32Array(f.length); let sum = 0;
  for (let a = -R; a <= R; a++) { const g = Math.exp(-a * a / (2 * r * r)); w.push(g); sum += g; }
  const at = (i, j) => i < 0 ? 2 * f[j] - f[Math.min(ns - 1, -i) * nv + j] : i >= ns ? 2 * f[(ns - 1) * nv + j] - f[Math.max(0, 2 * ns - 2 - i) * nv + j] : f[i * nv + j];
  for (let i = 0; i < ns; i++) for (let j = 0; j < nv; j++) { let t = 0; for (let a = -R; a <= R; a++) t += w[a + R] * at(i + a, j); tmp[i * nv + j] = t / sum; }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nv; j++) out[i * nv + j] = j && j < nv - 1 ? (tmp[i * nv + j - 1] + 2 * tmp[i * nv + j] + tmp[i * nv + j + 1]) / 4 : tmp[i * nv + j];
  return out;
}
