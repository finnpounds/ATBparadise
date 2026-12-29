// The roads round Topmount as drawn (toproads.js lays them): asphalt with its lines, decks on pale piers, a painted steel rail along each deck in the road's own
// colour, lamps round the hairpin, and a board with the names where one road leaves another. A mesh for every PIECE metres. Looks only.
import * as THREE from 'three';
import { Kit } from './publicMesh.js';
import { TOP, SHOULDER, THICK, RAIL, PIER, railed, gapped } from './toproads.js';

const PIECE = 130, UP = 0.045, TAR = 0x34373e, PATCH = 0x4b4f57, SEAM = 0x6a6d73, KERB = 0x9a958a, LINE = 0xf2efe4, YELLOW = 0xe8b23a, STONE = 0xd9ceb4, SHADE = 0xb9ad93, POST = 0x5b5148, STEEL = 0xc6cac8, WARM = 0xffd9a0;
export const PAINT = { 'Non-Drive Side': 0xd8705a, 'Drive Side': 0x3f8f8a, 'Quarter Turn': 0xe3b04b, 'The Threads': 0xc4504a, 'Short Spoke': 0x7d6aa8, 'Bottom Bracket': 0x4f7fb0, 'Fishmouth Road': 0x5f8f86, 'The Steerer': 0xb5573c, Downtube: 0xd9a441, 'Toe Clip': 0x6f9a5b, 'Bidon Road': 0x4f8fa8, Derailleur: 0xc4504a, 'Upper Tarn Road': 0x3f8f8a, Spillway: 0x4f7fb0, 'Crank Puller': 0xe3843b, 'Last Chair Road': 0xc4504a, 'Causeway Road': 0x3f7d78 };

export function buildTopRoads({ world }) {
  const group = new THREE.Group(), kits = [], bare = (x, z) => world.height(x, z, false);
  // Inside a road that was there first: there the older one's paving and lines go on, and this one's start at its edge.
  const older = (x, z, y, w) => {
    const [d, p, i] = world.nearestPath(x, z, p => p.surface === 'road'); if (p && d < world.halfAt(p, i) - 0.05 && Math.abs(bare(x, z) - y) < 1.2) return true;
    for (const o of TOP.ways) { if (o === w) return false; for (let k = 0; k + 1 < o.P.length; k++) { const a = o.P[k], b = o.P[k + 1]; if (Math.abs(a[0] - x) > 8 || Math.abs(a[1] - z) > 8 || Math.abs(a[2] - y) > 1.2) continue; const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < o.half - 0.05) return true; } }
    return false;
  };
  // Whether another road's paving is there at the same height: where one leaves a deck, neither has a rail across the other.
  const forked = ([x, y, z], w, first) => TOP.ways.some(o => o !== w && !(first && TOP.ways.indexOf(o) > TOP.ways.indexOf(w)) && o.P.some((a, k) => { const b = o.P[k + 1]; if (!b || Math.abs(a[0] - x) > 8 || Math.abs(a[1] - z) > 8 || Math.abs(a[2] - y) > 1.2) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < o.half + SHOULDER; }));
  // And inside one laid after it: there the older one has no kerb across the other's mouth, and its edge line is broken.
  const newer = ([x, y, z], w) => TOP.ways.some((o, m) => m > TOP.ways.indexOf(w) && o.P.some((a, k) => { const b = o.P[k + 1]; if (!b || Math.abs(a[0] - x) > 8 || Math.abs(a[1] - z) > 8 || Math.abs(a[2] - y) > 1.2) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz); return t >= 0 && t <= 1 && Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < o.half - 0.05; }));
  for (const w of TOP.ways) {
    const { P, S, half: h, deck } = w, n = P.length, paint = PAINT[w.n] ?? STONE;
    // Across each point: which way is right, and the paving's height d metres to the right of the middle.
    const R = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    const at = (i, d, up = 0) => { const x = P[i][0] + R[i][0] * d, z = P[i][1] + R[i][1] * d; return [x, (deck[i] ? P[i][2] + P[i][3] * d : bare(x, z)) + UP + up, z]; };
    const E = h + SHOULDER, strips = w.dash ? [[-E, -h, KERB], [-h, -h + 0.2, TAR], [-h + 0.2, -h + 0.32, LINE], [-h + 0.32, -0.07, TAR], [-0.07, 0.07, YELLOW], [0.07, h - 0.32, TAR], [h - 0.32, h - 0.2, LINE], [h - 0.2, h, TAR], [h, E, KERB]] : w.open ? [[-E, -h, KERB], [-h, 0, TAR], [0, h, TAR], [h, E, KERB]] : [[-E, -h, KERB], [-h, -h + 0.2, TAR], [-h + 0.2, -h + 0.32, LINE], [-h + 0.32, -0.17, TAR], [-0.17, -0.06, YELLOW], [-0.06, 0.06, TAR], [0.06, 0.17, YELLOW], [0.17, h - 0.32, TAR], [h - 0.32, h - 0.2, LINE], [h - 0.2, h, TAR], [h, E, KERB]];
    const bend = i => { const a = R[Math.max(0, i - 2)], b = R[Math.min(n - 1, i + 2)]; return a[0] * b[1] - a[1] * b[0]; };       // over 0: to the right
    for (let from = 0; from < n - 1;) {
      let to = from + 1; while (to < n - 1 && S[to] - S[from] < PIECE) to++;
      if (n - 1 - to < 8) to = n - 1;
      const K = new Kit(from + 7), [ox, , oz] = [P[(from + to) >> 1][0], 0, P[(from + to) >> 1][1]], oy = P[(from + to) >> 1][2], L = p => [p[0] - ox, p[1] - oy, p[2] - oz], quad = (a, b, c, d, color, o) => K.face([a, b, c, d].map(L), color, o);
      for (let i = from; i < to; i++) {
        const j = i + 1, up = deck[i] && deck[j];
        for (const [a, b, line] of strips) {
          let color = w.dash && line === YELLOW && i % 3 ? TAR : line; const m = (a + b) / 2, q = at(i, m), r = at(j, m);
          if ((line === KERB || line === LINE && i % 2) && newer(q, w) && newer(r, w)) color = TAR;
          if (up && color !== TAR && color !== KERB && forked(q, w, true)) continue;       // where it leaves a deck the older road's lines go on
          const lift = color === LINE || color === YELLOW ? 0.004 : 0, A = [at(i, a, lift), at(j, a, lift)], B = [at(i, b, lift), at(j, b, lift)];
          if (!up) {
            const in0 = older(q[0], q[2], q[1], w), in1 = older(r[0], r[2], r[1], w); if (in0 && in1) continue;
            // Cut off along the older one's edge, each side of the strip by itself: whole pieces left out stood there like saw teeth.
            if (in0 || in1) for (const e of [A, B]) { let lo = 0, hi = 1; const on = f => e[0].map((v, c) => v + (e[1][c] - v) * f), is = f => { const p = on(f); return older(p[0], p[2], p[1], w); }; if (is(in0 ? 1 : 0)) { e[in0 ? 0 : 1] = on(in0 ? 1 : 0); continue; } if (!is(in0 ? 0 : 1)) continue; for (let k = 0; k < 7; k++) { const f = (lo + hi) / 2; is(f) === in0 ? lo = f : hi = f; } e[in0 ? 0 : 1] = on(in0 ? hi : lo); }
          }
          quad(B[0], B[1], A[1], A[0], color, { snow: color === KERB ? 0.8 : 0 });
        }
        // Mended places and cracks across a lane: on plain black tar 40 mph looks like 20 (Finn, 2026-12-29: "the roads feel so slow").
        for (const s of [-1, 1]) {
          const [r, k, l, m] = [1, 2, 3, 4].map(v => { const q = Math.sin(i * 127.1 + s * 311.7 + v * 74.7 + n) * 43758.5453; return q - Math.floor(q); }), wide = h - 0.8, on = (f, d) => { const a = at(i, d), b = at(j, d); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + 0.004, a[2] + (b[2] - a[2]) * f]; };
          if (r > 0.62) continue;
          const d0 = s * (0.35 + (r < 0.2 ? k * wide * 0.4 : 0)), d1 = s * (0.35 + wide * (r < 0.2 ? 0.55 + l * 0.45 : 0.7 + l * 0.3)), [lo, hi] = d0 < d1 ? [d0, d1] : [d1, d0], f0 = r < 0.2 ? m * 0.4 : m * 0.8, f1 = r < 0.2 ? 0.6 + l * 0.4 : f0 + 0.035, q = on(f0, lo);
          if (!up && older(q[0], q[2], q[1], w)) continue;
          quad(on(f0, hi), on(f1, hi), on(f1, lo), on(f0, lo), r < 0.2 ? PATCH : SEAM);
        }
        // A guard rail all the way (Finn, 2026-12-29: "and guard rails lol"): one broad steel beam on posts, each side, on the ground and up on a deck.
        if (w.rails && railed(w, i) && railed(w, j)) for (const s of [-1, 1]) {
          const u = s * (E + 0.02), a = at(i, u), b = at(j, u); if (gapped(w, i, s) || forked(a, w) || forked(b, w) || older(a[0], a[2], a[1], w) || older(b[0], b[2], b[1], w)) continue;
          for (const [y0, y1, d0, d1] of [[0.42, 0.6, 0, 0.05], [0.6, 0.78, 0.05, 0]]) { const q = [at(i, u - s * d0, y0), at(j, u - s * d0, y0), at(j, u - s * d1, y1), at(i, u - s * d1, y1)]; quad(...q, STEEL); quad(...[...q].reverse(), STEEL); }
          const [x, y, z] = L(a); K.box(x - 0.06, y - 0.3, z - 0.06, x + 0.06, y + 0.8, z + 0.06, POST, { skip: 'd' });
        }
        if (!up) continue;
        // The slab: its two edges, its underside, narrower than its top.
        for (const s of [-1, 1]) {
          const o = E + 0.12, e = [at(i, s * o, 0.12), at(j, s * o, 0.12), at(j, s * o, -THICK * 0.6), at(i, s * o, -THICK * 0.6)], f = [e[3], e[2], at(j, s * (E - 0.9), -THICK - 0.25), at(i, s * (E - 0.9), -THICK - 0.25)], t = [at(i, s * (E - 0.1), 0.12), at(j, s * (E - 0.1), 0.12), e[1], e[0]];
          const g = (q, color) => s > 0 ? quad(q[3], q[2], q[1], q[0], color) : quad(q[0], q[1], q[2], q[3], color);
          g([e[0], e[1], e[2], e[3]].reverse(), STONE); g([f[0], f[1], f[2], f[3]].reverse(), SHADE); g(t, STONE);
          // The rail: two painted bars on dark posts.
          const u = s * (E + 0.02); if (w.rails || gapped(w, i, s) || forked(at(i, u), w) || forked(at(j, u), w)) continue;
          for (const [y0, y1] of [[0.62, RAIL], [0.32, 0.42]]) { const a = [at(i, u, y0), at(j, u, y0), at(j, u, y1), at(i, u, y1)], b = [a[3], a[2], a[1], a[0]]; quad(...a, paint); quad(...b, paint); }
          if (i % 2 === 0) { const [x, y, z] = L(at(i, u)); K.box(x - 0.05, y + 0.05, z - 0.05, x + 0.05, y + RAIL + 0.03, z + 0.05, POST, { skip: 'd' }); }
        }
        const v = E - 0.9; quad(at(i, -v, -THICK - 0.25), at(i, v, -THICK - 0.25), at(j, v, -THICK - 0.25), at(j, -v, -THICK - 0.25), SHADE);
      }
      // Where a deck starts and ends: a face of stone down into the bank.
      for (let i = from; i <= to; i++) if (deck[i] && (!deck[i - 1] || !deck[i + 1]) && i && i < n - 1) for (const s of [-1, 1]) { const a = at(i, s * (E + 0.12), 0.12), [x, , z] = L(a), y = a[1] - oy; if (forked(a, w)) continue; K.box(x - 0.35, bare(a[0], a[2]) - 0.6 - oy, z - 0.35, x + 0.35, y + RAIL + 0.12, z + 0.35, STONE, { skip: 'd' }); }
      // On the ground a low rail on the outside of the bends.
      for (let i = from; i < to; i++) if (!deck[i] && !deck[i + 1] && !w.open && !w.rails && Math.abs(bend(i)) > 0.16 && i % 2 === 0 && i + 2 <= to) {
        const u = -Math.sign(bend(i)) * (E + 0.5), a = at(i, u), b = at(i + 2, u); if (older(a[0], a[2], a[1], w) || older(b[0], b[2], b[1], w) || world.nearestPath(a[0], a[2])[0] < 6.5 || TOP.ways.some(o => o !== w && o.P.some(p => [a, b].some(q => Math.hypot(p[0] - q[0], p[1] - q[2]) < o.half + 4 && Math.abs(p[2] - q[1]) < 3)))) continue;
        const q = [[a[0], a[1] + 0.4, a[2]], [b[0], b[1] + 0.4, b[2]], [b[0], b[1] + 0.68, b[2]], [a[0], a[1] + 0.68, a[2]]]; quad(...q, paint); quad(...[...q].reverse(), paint); const [x, y, z] = L(a); K.box(x - 0.05, y - 0.3, z - 0.05, x + 0.05, y + 0.7, z + 0.05, POST, { skip: 'd' });
      }
      for (const p of TOP.piers) if (p.way === w && p.at >= from && p.at < to) {
        // A pier: a stem that widens to carry the slab.
        if (p.arm) {
          const [cx, , cz] = at(p.at, 0), y = P[p.at][2] - THICK - 0.2 - oy, l = Math.hypot(p.x - cx, p.z - cz), A = Math.atan2(cx - p.x, cz - p.z);
          K.in(p.x - ox, 0, p.z - oz, A - Math.PI / 2, () => { if (!p.on) K.box(-0.5, p.g - 0.8 - oy, -0.5, 0.5, p.y - THICK + 0.6 - oy, 0.5, STONE, { skip: 'd' }); K.slab([[0, y - 1.5], [l - 0.6, y - 0.35], [l + 1.4, y - 0.35], [l + 1.4, y], [0, y]], -0.4, 0.4, STONE); });
          continue;
        }
        const top = p.y - THICK - 0.2 - oy, foot = p.g - 0.8 - oy, tall = top - foot, cap = Math.min(2.4, tall * 0.5);
        K.in(p.x - ox, 0, p.z - oz, Math.atan2(p.ux, p.uz), () => {
          const a = PIER * 0.8, W = p.wide, ring = (hw, hd, y) => [[-hw, y, hd], [hw, y, hd], [hw, y, -hd], [-hw, y, -hd]], rows = [ring(W * 1.05, a * 1.15, foot), ring(W * 0.8, a * 0.9, top - cap), ring(E - 0.7, a * 1.2, top)];
          for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) K.face([rows[r][q], rows[r][(q + 1) % 4], rows[r + 1][(q + 1) % 4], rows[r + 1][q]], STONE);
        });
      }
      if (w.n === 'The Threads') for (let i = from; i < to; i += 5) if (deck[i] && S[i] > 235 && S[i] < 650) K.in(...L(at(i, E - 0.02)), 0, () => { K.box(-0.03, RAIL, -0.03, 0.03, RAIL + 0.5, 0.03, POST, { skip: 'd' }); K.lamp(WARM, () => K.ball(0.14, 0, RAIL + 0.62, 0, 0xf6e6c4, { n: 8 }), { day: 0.05 }); });
      if (!from && w.n) K.in(...L(at(3, -(E + 1.5))), Math.atan2(P[0][0] - P[3][0], P[0][1] - P[3][1]), () => { K.box(-0.05, -0.4, -0.05, 0.05, 2.3, 0.05, POST, { skip: 'd' }); K.in(0, 1.95, 0.07, 0, () => K.sign(w.n, 2.3, 0.56, { bg: paint, fg: '#fff6e0' })); });
      const m = K.finish(); m.position.set(ox, oy, oz); m.updateMatrixWorld(true); group.add(m); kits.push({ m, x: ox, z: oz });
      from = to;
    }
  }
  let last = -1, white = -1;
  return { group,
    light(night) { const q = Math.round(night * 20) / 20; if (q !== last) { last = q; for (const k of kits) if (k.m.userData.glow) k.m.userData.night(q); } },
    dress(look) { const s = Math.round(look.at(0, -450).snow * 10) / 10; if (s !== white) { white = s; for (const k of kits) k.m.userData.snow(s); } },
  };
}
