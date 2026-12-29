// Finds where a plane waits on each island (`node tools/planespots.mjs` writes src/planespots.js; `MAP=fourwinds node tools/planespots.mjs one` prints one). On the bank with its nose to
// the water and 200 m or more of clear water straight out, beside a trail but off it, clear of everything there is (tools/quiet.mjs lists it); and by a level strip of dry land, where there is one.
import { execFile } from 'child_process';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
const me = fileURLToPath(import.meta.url), root = me.replace(/tools\/[^/]*$/, '');
if (process.argv[2] !== 'one') {
  const { OPEN } = await import('../src/maps.js'), got = {}, todo = [...OPEN];
  await Promise.all([0, 1, 2, 3].map(async () => { for (let id; (id = todo.shift());) got[id] = await new Promise((yes, no) => execFile('node', [me, 'one'], { env: { ...process.env, MAP: id }, maxBuffer: 1e8 }, (e, o, err) => e ? no(new Error(id + err)) : yes(JSON.parse(o.trim().split('\n').at(-1))))); }));
  writeFileSync(root + 'src/planespots.js', `// Written by tools/planespots.mjs: change that, never this. Where the planes wait, an island a line: [x, z, heading], and what for (planeland.js).\nconst at = (kind, n, x, z, heading) => ({ kind, n, x, z, heading });\nexport const PLANES = {\n${OPEN.map(id => `  ${id}: [${got[id].map(p => `at('${p.kind}', ${JSON.stringify(p.n)}, ${p.x}, ${p.z}, ${p.h})`).join(', ')}],`).join('\n')}\n};\n`);
  for (const id of OPEN) console.log(id, got[id].map(p => `${p.kind} ${p.n} ${p.x},${p.z} run ${p.run} m, trail ${p.trail} m, shop ${p.shop} m`).join(' | ') || 'NONE');
} else {
  const world = await import('../src/world.js'), Q = await import('./quiet.mjs'), { over } = await import('../src/planeland.js'), { BOARD } = await import('../src/venues.js').then(v => ({ BOARD: v.BOARD }));
  await Q.land();
  const things = [...Q.things(), ...world.STASHES.map(s => [s.x, s.z, 6]), ...world.CAPS.map(c => [c.x ?? c[0], c.z ?? c[1], 3])], H = world.HALF, D = 5, out = [];
  const paths = []; for (const p of world.PATHS) for (let i = 0; i + 3 < p.pts.length; i += 2) { const [a, b, c, d] = p.pts.slice(i, i + 4), n = Math.ceil(Math.hypot(c - a, d - b) / 6); for (let k = 0; k < n; k++) paths.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
  const near = (list, x, z) => { let d = Infinity; for (const q of list) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z)); return d; }, shops = world.WORKSHOPS.map(w => [w.x, w.z]);
  const kind = (x, z) => over(x, z).kind, land = (x, z, r) => { for (let k = 0; k < 12; k++) if (kind(x + Math.sin(k * 0.5236) * r, z + Math.cos(k * 0.5236) * r) === 'rough') return false; return true; };
  const level = (x, z) => { let lo = Infinity, hi = -Infinity; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const y = world.height(x + i * 3, z + j * 3); lo = Math.min(lo, y); hi = Math.max(hi, y); } return hi - lo; };
  for (const easy of [false, true]) if (!out.length) for (let x = -H + 95; x < H - 95; x += D) for (let z = -H + 95; z < H - 95; z += D) {      // a second go, less fussy, where nowhere is just right
    if (world.waterAt(x, z) >= 0) continue;
    const wet = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; if (world.waterAt(x + Math.sin(a) * 10, z + Math.cos(a) * 10) >= 0) wet.push(a); }
    if (wet.length < (easy ? 3 : 4) || kind(x, z) !== 'land' || !land(x, z, 3) || !land(x, z, 6) || level(x, z) > (easy ? 2.8 : 1.7)) continue;
    let best = 0, way = 0, name = '';
    for (const a of wet) { const s = Math.sin(a), c = Math.cos(a); let run = 0, bad = false;
      for (let t = 6; t < 420 && !bad; t += 6) { for (const o of [-8, 0, 8]) { const q = kind(x + s * t + c * o, z + c * t - s * o); if (t < 16 ? q === 'rough' : q !== 'water') bad = true; } if (!bad) run = t; }
      if (run > best) { best = run; way = a; name = world.WATERS[world.waterAt(x + s * 30, z + c * 30)]?.name; } }
    if (best < 205) continue;
    const trail = near(paths, x, z), shop = near(shops, x, z);
    if (trail < 8 || trail > (easy ? 160 : 60) || things.some(t => Math.hypot(t[0] - x, t[1] - z) < 9 + Math.min(8, t[2] ?? 4))) continue;
    out.push({ kind: 'sea', n: name, x, z, h: +way.toFixed(3), run: best, trail: Math.round(trail), shop: Math.round(shop), score: shop + trail * 4 - Math.min(best, 300) * 0.6 });
  }
  for (let x = -H + 120; x < H - 120; x += 10) for (let z = -H + 120; z < H - 120; z += 10) for (let k = 0; k < 8; k++) {       // a strip
    if (kind(x, z) !== 'land') continue;
    const a = k * Math.PI / 8, s = Math.sin(a), c = Math.cos(a); let ok = true, was = null;
    for (let t = 0; t <= 170 && ok; t += 5) for (const o of [-6, 0, 6]) { const px = x + s * t + c * o, pz = z + c * t - s * o, g = over(px, pz); if (g.kind !== 'land') { ok = false; break; } if (o === 0) { const y = g.y; if (was !== null && Math.abs(y - was) > 0.7) { ok = false; break; } was = y; } }
    if (!ok || things.some(t => Math.hypot(t[0] - x, t[1] - z) < 14)) continue;
    const trail = near(paths, x, z), shop = near(shops, x, z); let on = 0; for (let t = 0; t <= 170; t += 10) if (near(paths, x + s * t, z + c * t) < 8) on++;
    if (trail > 60 || trail < 9 || on > 3 || shop < 60) continue;                    // a field, not a street
    out.push({ kind: 'land', n: 'strip', x, z, h: +a.toFixed(3), run: 170, trail: Math.round(trail), shop: Math.round(shop), score: 300 + shop + trail * 4 });
  }
  out.sort((a, b) => a.score - b.score);
  const pick = []; for (const p of out) { if (pick.length > 2) break; if (pick.every(q => Math.hypot(p.x - q.x, p.z - q.z) > 750) && !(p.kind === 'land' && pick.some(q => q.kind === 'land'))) pick.push(p); }
  console.log(JSON.stringify(pick));
}
