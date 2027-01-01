// The towns' boards (src/bounties.js) held to their rules, on the land as it is once all is laid: each stands clear and can be read, every place a job names on this island is there and can be got to, every part exists, and each job
// is taken, carried, broken, late and done by the rules' own `tick`. check.mjs runs it; alone, about half a minute: MAP=bridges node tools/bountycheck.mjs
import { fileURLToPath } from 'node:url';
export async function checkBoards(world, layed = false) {
  const B = await import('../src/bounties.js'), { BOARDS } = await import('../src/bountybook.js'), { MAP_ID, OPEN } = await import('../src/maps.js'), { PARTS } = await import('../src/catalogue.js'), { gradeOf } = await import('../src/brands.js'), { place } = await import('../src/locals.js'), { TRADE } = await import('../src/trade.js'), E = await import('../src/economy.js'), { RIDER } = await import('../src/saves.js'), { ACT, logDone } = await import('../src/awards.js');
  const bad = [], { blocked, nearestPath, halfAt, height } = world, here = B.boards(), was = world.feetAt(null);
  if (!layed) B.layBoards();
  if (!RIDER.includes('bounty')) bad.push('the jobs are not kept in the rider’s save');
  for (const m of OPEN) if (!BOARDS[m]?.length) bad.push(`${m} has no board`);
  for (const b of here) {
    const [x, z, a] = b.at, s = Math.sin(a), c = Math.cos(a), at = (u, v) => [x + c * u + s * v, z - s * u + c * v];
    for (const u of [-1.2, 0, 1.2]) { const [px, pz] = at(u, 0), [d, p, i] = nearestPath(px, pz); if (p && !world.CITY && d < halfAt(p, i) + 0.3) bad.push(`${b.name} board is on ${p.name || 'a trail'}`); if (world.surfaceAt(px, pz) === 'water') bad.push(`${b.name} board is in the water`); if (Math.abs(height(px, pz) - height(x, z)) > 0.35) bad.push(`${b.name} board stands ${(height(px, pz) - height(x, z)).toFixed(2)} m out of level`); }
    for (const v of [1.4, 2, 2.8]) for (const u of [-0.8, 0, 0.8]) if (blocked(...at(u, v), 0)) bad.push(`${b.name} board: something is in front of it at ${u}, ${v}`);
    for (const P of TRADE) if (Math.hypot(P.x - x, P.z - z) < Math.hypot(P.W, P.D) / 2 + 1.5) bad.push(`${b.name} board stands in ${P.name}`);
    for (const q of world.BUILDINGS) if (Math.abs(q.x - x) < q.w / 2 + 0.6 && Math.abs(q.z - z) < q.d / 2 + 0.6) bad.push(`${b.name} board stands in a building`);
  }
  const fresh = () => ({ caps: 0, odo: 0, owned: Object.fromEntries(Object.keys(PARTS).map(k => [k, {}])), dupes: [], done: {} }), ids = new Set(), kept = new Set();
  let n = 0;
  for (const [map, list] of Object.entries(BOARDS)) for (const b of list) for (const j of b.jobs) {
    const key = `${map}/${b.id}/${j.id}`, say = t => bad.push(`${key} ${t}`), part = PARTS[j.keep[0]]?.find(p => p.id === j.keep[1]); n++;
    if (ids.has(key)) say('is there twice'); ids.add(key); if (!part?.by) say(`pays in ${j.keep[1]}, which is no maker’s`); if (kept.has(j.keep[1])) say(`pays in ${j.keep[1]}, as another job does`); kept.add(j.keep[1]);
    if (j.note.length > 125 || j.title.length > 32) say(`has too much on its card (${j.title.length}, ${j.note.length})`);
    let from = map === MAP_ID ? { x: b.at[0], z: b.at[1] } : null;
    for (const st of j.steps) {
      if (st.map && !OPEN.includes(st.map)) say(`sends you to ${st.map}`);
      if ((st.map ?? map) !== MAP_ID) { from = null; continue; }
      if (st.kind === 'act') { if (!ACT[st.id]) say(`counts ${st.id}`); continue; }
      const p = place(st.at); if (!p) { say(`has no such place as ${st.at}`); continue; }
      const q = st.kind === 'find' ? B.lieOf(st.at) : p, r = st.kind === 'find' ? B.FOUND : Math.max(6, Math.min(12, p.r)); let ok = false;
      for (let k = 0; k < 16 && !ok; k++) for (const d of [0, r * 0.45, r * 0.85]) if (!blocked(q.x + Math.sin(k * 0.4) * d, q.z + Math.cos(k * 0.4) * d, 0) && world.surfaceAt(q.x + Math.sin(k * 0.4) * d, q.z + Math.cos(k * 0.4) * d) !== 'water') { ok = true; break; }
      if (!ok) say(`${st.at}: nowhere dry and clear to stand`); if (st.kind === 'find' && (blocked(q.x, q.z, 0) || world.surfaceAt(q.x, q.z) === 'water')) say(`${st.at}: what you look for lies in something`);
      const [d, pth, i] = nearestPath(q.x, q.z); if (d - (pth ? halfAt(pth, i) : 0) > 75) say(`${st.at} is ${d.toFixed(0)} m from any trail`);
      if (from) { const far = Math.hypot(from.x - q.x, from.z - q.z); if (far < (j.big ? 0 : 40) || far > 1150) say(`${st.at} is ${far.toFixed(0)} m from where it starts`); } from = q;
    }
    // Played through on its own island and wherever it sends you, as the game does it.
    if (map !== MAP_ID || j.steps.some(t => t.map)) continue;
    for (const rough of [false, true]) {
      const s = fresh(); let [x, z] = b.at, paid = null; const k = B.take(s, b, j);
      for (let g = 0; g < 2000 && !paid; g++) {
        const o = B.open(s)[0]; if (!o) break; if (o.step.kind === 'act') logDone(s, o.step.id, 1); else if (rough && o.step.clock && o.left === undefined) x += 10; else if (rough && g < 1200 && (o.left > 0 || o.whole > 0)) B.thump(s, 6); else ({ x, z } = o.at);
        for (const e of B.tick(s, x, z, 0.25, true, k)) { if (e.kind === 'done') paid = e; if (e.kind === 'step') { x += 200; } }
      }
      const loses = j.steps.some(t => t.gentle || t.clock), full = j.pay * 5;
      if (!paid) say(`can’t be finished${rough ? ' once it is late or broken' : ''}`); else if (paid.pay !== (rough && loses ? Math.round(full / 2) : full)) say(`pays ${paid.pay} of ${full}`); if (paid && !s.bounty.done[k]) say('is not kept as done');
    }
  }
  for (const b of here) {
    { const s = fresh(), bigs = () => B.cards(s, b).filter(c => c.job.big).length, first = bigs(); B.cards(s, b); s.bounty = { on: {}, done: {}, seen: {} }; for (const j of b.jobs.slice(0, 2)) s.bounty.done[B.keyOf(b, j)] = 1; if (b.jobs.filter(j => j.big).length !== 1 || first || bigs() !== 1) bad.push(`${b.name}: the big job doesn’t go up after two others`); }
    const names = new Set(); for (let t = 0; t < 24; t++) { const s = fresh(); s.odo = t * E.RESTOCK; const l = B.lost(s, b); if (!l) { bad.push(`${b.name}: nothing lost, delivery ${t}`); continue; } names.add(l.keep[1]); const q = B.lieOf(l.steps[0].at); if (!q || blocked(q.x, q.z, 0) || world.surfaceAt(q.x, q.z) === 'water') bad.push(`${b.name}: ${l.title} lies in something (${l.steps[0].at})`); if (l.title.length > 46) bad.push(`${b.name}: ${l.title} is too long`); }
    if (names.size < 14) bad.push(`${b.name}: only ${names.size} different things lost in 24 deliveries`);
    const s = fresh(); s.dupes = [['bell', 'mirrycle-incredibell', 0.8], ['frame', PARTS.frame[2].id, 1]]; const q = B.spares(s); if (q.length !== 1) bad.push(`${b.name}: ${q.length} spares to trade of 1`); else { const [slot, id] = B.swap(s, b, q[0]); if (slot !== 'bell' || gradeOf(id) !== 1 || s.dupes.length !== 1 || !B.traded(s, b)) bad.push(`${b.name}: the trade gave ${id}`); s.odo = E.RESTOCK; if (B.traded(s, b)) bad.push(`${b.name}: no new trade with the next delivery`); }
    // All of them taken at one go: each is on, and no clock runs till its job is followed and you are away from the board.
    { const s = fresh(), far = { x: b.at[0] + 3000, z: b.at[1] }, all = B.cards(s, b); for (const q of all) B.take(s, b, q.job); const on = B.open(s); if (on.length !== all.length || B.cards(s, b).some(q => !q.on)) bad.push(`${b.name}: ${on.length} of ${all.length} jobs on, all taken`);
      for (const q of on.filter(q => q.step.clock && !q.away)) { const left = () => B.open(s).find(o => o.key === q.key).left; B.tick(s, far.x, far.z, 1); B.tick(s, ...b.at, 1, false, q.key); if (left() !== undefined) bad.push(`${q.key}: the clock runs before you set off`); B.tick(s, far.x, far.z, 1, false, q.key); if (!(left() > 0)) bad.push(`${q.key}: the clock never starts`); } }
    // No Hurry, a job for another island isn't up, and one you have on waits and is kept.
    for (const j of b.jobs.filter(j => !j.big && j.steps.some(t => t.map && t.map !== MAP_ID))) { const s = fresh(), up = () => B.cards(s, b).find(q => q.job.id === j.id); B.oneByOne(true); if (up()) bad.push(`${b.name}: ${j.title} is up before its island`); B.take(s, b, j); B.tick(s, 0, 0, 1);
      if (B.open(s).length || B.missions(s, null).some(q => q.id === `bounty:${B.keyOf(b, j)}`) || !up()?.waits || !B.waiting(s, B.keyOf(b, j))) bad.push(`${b.name}: ${j.title} doesn’t wait for its island`); B.oneByOne(false); if (B.open(s).length !== 1) bad.push(`${b.name}: ${j.title} was lost waiting`); }
    const w = fresh(), c = B.cards(w, b); if (c.length !== 4) bad.push(`${b.name}: ${c.length} cards`); B.take(w, b, c.find(e => e.job.turn).job); w.odo = E.RESTOCK * 3; if (B.cards(w, b).filter(e => e.job.turn).length !== 1 || !B.open(JSON.parse(JSON.stringify(w)))[0]) bad.push(`${b.name}: a lost thing you were after is forgotten`);
  }
  world.feetAt(was);
  return { bad: [...new Set(bad)], boards: here.length, jobs: n };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const { wholeLand } = await import('./wholeland.mjs'); await wholeLand(); const r = await checkBoards(await import('../src/world.js'), true); console.log(process.env.MAP, r.boards, 'boards,', r.jobs, 'jobs', r.bad.length ? '\n  ' + r.bad.join('\n  ') : 'all good'); process.exitCode = r.bad.length ? 1 : 0; }
