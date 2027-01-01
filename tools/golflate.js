// Where a big mini golf course goes (golfcourses.js, late: true), on the finished land. Not for node: open /?test&map=<its island>, paste this in the
// page's console, and it prints the best plots as `at`s: level, off the paths, clear of everything world.js and golfkeep.js know of. What is only drawn
// (homeMeadows.js's drifts of flowers) or only there on a job (skyspots.js's are kept off) it can't know: go and look, in Story mode too.
(async () => {
  const W = await import('/src/world.js'), V = await import('/src/venues.js'), K = await import('/src/golfkeep.js'), { GOLF_COURSES } = await import('/src/golfcourses.js'), { MAP_ID } = await import('/src/maps.js');
  const sky = Object.values(await import('/src/skyspots.js')).map(v => v?.[MAP_ID] ?? null);
  for (const c of Object.values(GOLF_COURSES).filter(c => c.late && c.map === MAP_ID)) {
    const wide = V.golfWidth(c) + 3, L = Math.max(...c.holes.map(h => h.max[1])), keep = K.bigKeep([], []).map(([x, z, r]) => [x, z, Math.min(r, 16)]).filter(k => Number.isFinite(k[0] + k[1] + k[2]));
    JSON.stringify(sky, (k, v) => { if (Array.isArray(v) && typeof v[0] === 'number' && typeof v[1] === 'number') keep.push([v[0], v[1], 5]); return v; });
    for (const list of ['STASHES', 'CAPS', 'DROP_SPOTS', 'PLATES', 'PUDDLES', 'MUD', 'DIGS', 'SIGHTS']) for (const p of W[list] ?? []) { const x = p.x ?? p[0], z = p.z ?? p[1]; if (Number.isFinite(x + z)) keep.push([x, z, 2.5]); }
    for (const f of W.FLOORS) keep.push([f.x, f.z, (f.r ?? Math.hypot(f.hw, f.hd)) + 3]);
    for (const g of W.GRINDS) for (const p of g.pts) keep.push([p[0], p[2], 3]);
    const trees = new Set(W.TREES.map(t => `${Math.floor(t[0] / 3)},${Math.floor(t[1] / 3)}`)), H = W.HALF - 40, found = [];
    const ok = (x, z) => ['grass', 'rock'].includes(W.surfaceAt(x, z)) && !W.blocked(x, z, 0) && !trees.has(`${Math.floor(x / 3)},${Math.floor(z / 3)}`);
    for (let x = -H; x < H; x += 9) for (let z = -H; z < H; z += 9) {
      const [road, path] = W.nearestPath(x, z);
      if (road < 9 || road > 45 || !ok(x, z)) continue;
      const near = keep.filter(k => Math.hypot(k[0] - x, k[1] - z) < k[2] + 22);
      for (let q = 0; q < 12; q++) {
        const yaw = q * Math.PI / 6, rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw), X = x - fx * L / 2, Z = z - fz * L / 2; let top = -1e9, low = 1e9;
        let bad = near.some(k => { const dx = k[0] - X, dz = k[1] - Z, a = dx * rx + dz * rz, b = dx * fx + dz * fz; return Math.hypot(Math.max(0, Math.abs(a) - wide / 2), Math.max(0, -4 - b, b - L - 5)) < k[2]; });
        for (let a = -wide / 2; a <= wide / 2 + 0.1 && !bad; a += wide / 10) for (let b = -4; b <= L + 5 && !bad; b += 2) {
          const px = X + rx * a + fx * b, pz = Z + rz * a + fz * b, [d, p, i] = W.nearestPath(px, pz);
          if (!ok(px, pz) || p && d - W.halfAt(p, i) < 2) bad = true;
          if (b >= -0.5 && b <= L + 1) { const y = W.height(px, pz); top = Math.max(top, y); low = Math.min(low, y); if (top - low > 2.2) bad = true; }
        }
        if (!bad) found.push({ at: [+X.toFixed(1), +Z.toFixed(1), +yaw.toFixed(4)], rise: +(top - low).toFixed(2), path: path?.name, score: (top - low) * 1.2 + Math.hypot(x - W.SPAWN.x, z - W.SPAWN.z) / 180 });
      }
    }
    const best = [];
    for (const f of found.sort((a, b) => a.score - b.score)) if (best.length < 8 && !best.some(b => Math.hypot(b.at[0] - f.at[0], b.at[1] - f.at[1]) < 30)) best.push(f);
    console.log(c.id + '\n' + best.map(f => JSON.stringify(f)).join('\n'));
  }
})();
