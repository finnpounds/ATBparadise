// Finds where a plane waits on each island (`node tools/planespots.mjs` writes src/planespots.js; `MAP=fourwinds node tools/planespots.mjs one` prints one; `node tools/planespots.mjs pads` finds only the pads again and keeps the rest, in under a minute). On the bank with its nose to
// the water and 200 m or more of clear water straight out, beside a trail but off it, clear of everything there is (tools/quiet.mjs lists it); and by a level strip of dry land, where there is one; then the pads of the ones that go straight up.
import { execFile } from 'child_process';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
const me = fileURLToPath(import.meta.url), root = me.replace(/tools\/[^/]*$/, '');
if (process.argv[2] !== 'one') {
  const { OPEN } = await import('../src/maps.js'), got = {}, todo = [...OPEN];
  await Promise.all([0, 1, 2, 3].map(async () => { for (let id; (id = todo.shift());) got[id] = await new Promise((yes, no) => execFile('node', [me, 'one', process.argv[2] ?? ''], { env: { ...process.env, MAP: id }, maxBuffer: 1e8 }, (e, o, err) => e ? no(new Error(id + err)) : yes(JSON.parse(o.trim().split('\n').at(-1))))); }));
  writeFileSync(root + 'src/planespots.js', `// Written by tools/planespots.mjs: change that, never this. Where the planes wait, an island a line: [x, z, heading], and what for (planeland.js).\nconst at = (kind, n, x, z, heading) => ({ kind, n, x, z, heading });\nexport const PLANES = {\n${OPEN.map(id => `  ${id}: [${got[id].map(p => `at('${p.kind}', ${JSON.stringify(p.n)}, ${p.x}, ${p.z}, ${p.h})`).join(', ')}],`).join('\n')}\n};\n`);
  for (const id of OPEN) console.log(id, got[id].map(p => `${p.kind} ${p.n} ${p.x},${p.z} run ${p.run ?? '-'} m, trail ${p.trail} m, shop ${p.shop} m`).join(' | ') || 'NONE');
} else {
  const world = await import('../src/world.js'), Q = await import('./quiet.mjs'), { over } = await import('../src/planeland.js'), { BOARD } = await import('../src/venues.js').then(v => ({ BOARD: v.BOARD }));
  await Q.land();
  (await import('../src/towns.js')).layTowns(); (await import('../src/mainstreet.js')).layMainStreet();      // (laid after what quiet.mjs lays: a block of The Big Ring's stood on a strip, 2026-12-30)
  const things = [...Q.things(), ...world.STASHES.map(s => [s.x, s.z, 6]), ...world.CAPS.map(c => [c.x ?? c[0], c.z ?? c[1], 3])], H = world.HALF, D = 5, out = [];
  const paths = []; for (const p of [...world.PATHS, ...(await import('../src/hobbyTowns.js')).hobbyWays()]) for (let i = 0; i + 3 < p.pts.length; i += 2) { const [a, b, c, d] = p.pts.slice(i, i + 4), n = Math.ceil(Math.hypot(c - a, d - b) / 6); for (let k = 0; k < n; k++) paths.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
  const near = (list, x, z) => { let d = Infinity; for (const q of list) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z)); return d; }, shops = world.WORKSHOPS.map(w => [w.x, w.z]);
  const TC = 20, wood = new Map(); for (const t of world.TREES) { const x = t.x ?? t[0], z = t.z ?? t[1], k = Math.floor(x / TC) * 10007 + Math.floor(z / TC); wood.has(k) ? wood.get(k).push([x, z]) : wood.set(k, [[x, z]]); }
  const trunk = (x, z, r) => { const i = Math.floor(x / TC), j = Math.floor(z / TC); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const t of wood.get((i + a) * 10007 + j + b) ?? []) if (Math.hypot(t[0] - x, t[1] - z) < r) return true; return false; };      // lone trees, which over() does not know of
  const kind = (x, z) => over(x, z).kind, land = (x, z, r) => { for (let k = 0; k < 12; k++) if (kind(x + Math.sin(k * 0.5236) * r, z + Math.cos(k * 0.5236) * r) === 'rough') return false; return true; };
  const level = (x, z) => { let lo = Infinity, hi = -Infinity; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const y = world.height(x + i * 3, z + j * 3); lo = Math.min(lo, y); hi = Math.max(hi, y); } return hi - lo; };
  const kept = process.argv[3] === 'pads' && (await import('../src/planespots.js')).PLANES[process.env.MAP]?.filter(p => p.kind === 'sea' || p.kind === 'land').map(p => ({ ...p, h: p.heading }));
  for (const easy of [false, true]) if (!kept && !out.length) for (let x = -H + 95; x < H - 95; x += D) for (let z = -H + 95; z < H - 95; z += D) {      // a second go, less fussy, where nowhere is just right
    if (world.waterAt(x, z) >= 0) continue;
    const wet = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; if (world.waterAt(x + Math.sin(a) * 10, z + Math.cos(a) * 10) >= 0) wet.push(a); }
    if (wet.length < (easy ? 3 : 4) || kind(x, z) !== 'land' || !land(x, z, 3) || !land(x, z, 6) || level(x, z) > (easy ? 2.8 : 1.7) || trunk(x, z, 5)) continue;
    let best = 0, way = 0, name = '';
    for (const a of wet) { const s = Math.sin(a), c = Math.cos(a); let run = 0, bad = false;
      for (let t = 6; t < 420 && !bad; t += 6) { for (const o of [-8, 0, 8]) { const q = kind(x + s * t + c * o, z + c * t - s * o); if (t < 16 ? q === 'rough' : q !== 'water') bad = true; } if (!bad) run = t; }
      if (run > best) { best = run; way = a; name = world.WATERS[world.waterAt(x + s * 30, z + c * 30)]?.name; } }
    if (best < 205) continue;
    const trail = near(paths, x, z), shop = near(shops, x, z);
    if (trail < 8 || trail > (easy ? 160 : 60) || things.some(t => Math.hypot(t[0] - x, t[1] - z) < 9 + Math.min(8, t[2] ?? 4))) continue;
    out.push({ kind: 'sea', n: name, x, z, h: +way.toFixed(3), run: best, trail: Math.round(trail), shop: Math.round(shop), score: shop + trail * 4 - Math.min(best, 300) * 0.6 });
  }
  if (!kept) for (let x = -H + 120; x < H - 120; x += 10) for (let z = -H + 120; z < H - 120; z += 10) for (let k = 0; k < 8; k++) {       // a strip
    if (kind(x, z) !== 'land') continue;
    const a = k * Math.PI / 8, s = Math.sin(a), c = Math.cos(a); let ok = true, was = null;
    for (let t = 0; t <= 170 && ok; t += 5) for (const o of [-6, 0, 6]) { const px = x + s * t + c * o, pz = z + c * t - s * o, g = over(px, pz); if (g.kind !== 'land') { ok = false; break; } if (o === 0) { const y = g.y; if (was !== null && Math.abs(y - was) > 0.7) { ok = false; break; } was = y; } }
    for (let t = 0; t <= 100 && ok; t += 5) if (trunk(x + s * t, z + c * t, 6)) ok = false;       // it is up in half that
    if (!ok || things.some(t => Math.hypot(t[0] - x, t[1] - z) < 14)) continue;
    const trail = near(paths, x, z), shop = near(shops, x, z); let on = 0; for (let t = 0; t <= 170; t += 10) if (near(paths, x + s * t, z + c * t) < 8) on++;
    if (trail > 60 || trail < 9 || on > 3 || shop < 60) continue;                    // a field, not a street
    out.push({ kind: 'land', n: 'strip', x, z, h: +a.toFixed(3), run: 170, trail: Math.round(trail), shop: Math.round(shop), score: 300 + shop + trail * 4 });
  }
  out.sort((a, b) => a.score - b.score);
  const pick = kept || []; for (const p of out) { if (pick.length > 2) break; if (pick.every(q => Math.hypot(p.x - q.x, p.z - q.z) > 750) && !(p.kind === 'land' && pick.some(q => q.kind === 'land'))) pick.push(p); }
  const C = 50, cells = new Map(), cell = (i, j) => i * 10007 + j; for (const q of paths) { const k = cell(Math.floor(q[0] / C), Math.floor(q[1] / C)); cells.has(k) ? cells.get(k).push(q) : cells.set(k, [q]); }
  const trailTo = (x, z) => { const i = Math.floor(x / C), j = Math.floor(z / C); let d = 99; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) d = Math.min(d, near(cells.get(cell(i + a, j + b)) ?? [], x, z)); return d; };
  // The ones that go straight up need only a level clearing. They stand together, a little flying club: five pads as near a shop as there is room for them all, off the trails, noses to the open side.
  // The Dropper waits on the bank by the first seaplane.
  const T = Math.PI / 6, pads = [], open = (x, z, r) => { for (let q = 2.5; q <= r; q += 2.5) for (let k = 0; k < 12; k++) if (kind(x + Math.sin(k * T) * q, z + Math.cos(k * T) * q) === 'rough') return false; return true; };
  const free = (x, z, r) => trailTo(x, z) >= 7 && kind(x, z) === 'land' && world.surfaceAt(x, z) !== 'water' && level(x, z) < 1.1 && open(x, z, r) && !trunk(x, z, 5) && !things.some(t => Math.hypot(t[0] - x, t[1] - z) < 9);
  const nose = (x, z) => { let best = -1, way = 0; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; let t = 6; while (t < 90 && kind(x + Math.sin(a) * t, z + Math.cos(a) * t) !== 'rough') t += 4; if (t > best) { best = t; way = a; } } return +way.toFixed(3); };
  const apart = (x, z, list, d) => list.every(q => Math.hypot(q.x - x, q.z - z) >= d);
  for (let x = -H + 60; x < H - 60; x += 4) for (let z = -H + 60; z < H - 60; z += 4) { const shop = near(shops, x, z); if (shop < 22 || shop > 330 || !apart(x, z, pick, 22) || trailTo(x, z) > 45 || !free(x, z, 7.5)) continue; pads.push({ x, z, shop }); }
  pads.sort((a, b) => a.shop - b.shop);
  let club = null;
  for (const wide of [34, 55, 90]) { for (const p of pads) { const got = [p]; for (const q of pads) if (got.length < 5 && Math.hypot(q.x - p.x, q.z - p.z) < wide && apart(q.x, q.z, got, 14.5)) got.push(q); if (got.length === 5) { club = got; break; } } if (club) break; }
  const put = (kind, p, n) => pick.push({ kind, n, x: p.x, z: p.z, h: nose(p.x, p.z), run: 0, trail: Math.round(trailTo(p.x, p.z)), shop: Math.round(near(shops, p.x, p.z)) });
  const sea = pick.find(p => p.kind === 'sea');
  if (club) ['quill', 'adjuster', 'flatpedal', 'whip', 'brevet'].forEach((k, i) => put(k, club[i], 'pad'));
  if (sea) { let best = null; for (let r = 15; r < 70 && !best; r += 3) for (let k = 0; k < 24 && !best; k++) { const x = Math.round(sea.x + Math.sin(k * T / 2) * r), z = Math.round(sea.z + Math.cos(k * T / 2) * r); if (free(x, z, 6) && apart(x, z, pick, 15)) best = { x, z }; } if (best) put('dropper', best, 'bank'); }
  console.log(JSON.stringify(pick));
}
