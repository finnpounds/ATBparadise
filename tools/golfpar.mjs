// Plays mini golf courses to set their pars: `node tools/golfpar.mjs alm volcano` (or none, for all) prints each hole's
// strokes for a perfect player and for a shaky one, and what random shots do. Paste the PARS line into src/golfcourses.js.
import { GOLF_COURSES } from '../src/golfcourses.js';
import { togo, perfect, shaky, spray } from './golfplay.mjs';

const ids = process.argv.slice(2), only = ids.filter(a => a.includes(':'));   // alm:3 plays one hole
for (const c of Object.values(GOLF_COURSES)) {
  if (ids.length && !ids.some(a => a.split(':')[0] === c.id)) continue;
  const pars = c.holes.map((h, i) => {
    if (only.length && !only.includes(`${c.id}:${i + 1}`)) return h.par;
    const left = togo(h), t0 = performance.now(), best = perfect(h, 9, left), avg = shaky(h, 8, left), s = spray(h), par = Math.max(2, best.n, Math.min(6, Math.round(avg)));
    console.log(`${c.id} ${i + 1} ${h.name.padEnd(24)} best ${best.done ? best.n : 'NEVER'}  shaky ${avg.toFixed(1)}  par ${par}  random: ${(s.aces / s.shots * 100).toFixed(1)}% in, ${(s.wet / s.shots * 100).toFixed(0)}% wet, ${s.lost} lost  (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
    return par;
  });
  console.log(`PARS ${c.id}: ${JSON.stringify(pars)},`);
}
