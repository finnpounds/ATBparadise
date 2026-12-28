// How every rotor looks (Finn, 2026-12-28, 22:01Z: "more rotor patterns, take inspiration from real life"). Real ones differ in five things, seen in shop photos of fourteen of them: the
// cuts in the braking track (round holes of one size or several, slots that lean, slots in groups, long slots along the track, ovals that grow and shrink), the edge (round, waves, steps),
// the arms (how many, straight, leaning, swept, forked), whether the middle is one piece with the track or an alloy carrier riveted to it, and cooling fins. Each here is our own mix of
// those, one a maker, and none is a copy. Only points and numbers here, no three: partMesh.js's rotor() cuts them out. The parts are in rotorparts.js.
//   edge, inner  { n, d, kind }  the outside of the steel and the inside of its track: n waves ('wave'), steps ('saw') or small bites ('bite'), d mm deep
//   band         how wide the track is, mm.   thick: of the steel, mm
//   track        [{ n, at, r }] round holes, or { n, at, l, w, lean, bend } slots, or { sides, r, turn } flat-sided ones; at: across the track, -1 its inside and 1 its outside; n on a six inch
//                (160 mm) rotor; of: how many of them in a group, gap: how much of a group's room is left empty; each(i, of) changes one by its place in the group
//   arms         { n, w: [mm at the bolts, mm at the track], sweep, pow, round }: a one piece rotor's; or cuts: ({ r1, r2 }) => polygons
//   carrier      { n, w, sweep, pow, hub, slot, cuts, plate, color }: an alloy middle, its arms riveted to the track; slot: half the width of a window along each arm; plate: a round one
//   fins         { color, d }: dark cooling wings inside the track, between the rivets, d mm deep.   paint: a color along each arm of a one piece rotor
const TAU = Math.PI * 2, at2 = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
// The windows between arms: arms w[0] mm wide at r1 and w[1] at r2, that sweep round as they go out, and the windows' corners rounded.
export const windows = ({ n, w, sweep = 0, pow = 1, round = 3, fork = 0 }, r1, r2) => {
  const L = r2 - r1, rc = Math.min(round / 1000, L / 2.2), T = [0, 0.12, 0.45, 1].map(q => q * rc / L), ts = [...T, 0.3, 0.5, 0.7, ...T.map(t => 1 - t)].filter((t, i, a) => a.indexOf(t) === i).sort((p, q) => p - q), step = TAU / n, m = n > 8 ? 3 : n > 5 ? 5 : 9, out = [];
  const side = (a, s, t) => { const r = r1 + L * t, d = Math.min(t, 1 - t) * L, e = d < rc ? rc - Math.sqrt(Math.max(0, rc * rc - (rc - d) ** 2)) : 0; return at2(a + sweep * t ** pow + s * ((w[0] + (w[1] - w[0]) * t) / 2000 + e) / r, r); };
  for (let k = 0; k < n; k++) {
    const a = k * step, more = fork * (k % 2 ? 1 : -1), l = ts.map(t => side(a + more * 0.5, 1, t)), q = ts.map(t => side(a + step - more * 0.5, -1, t)), end = l.at(-1), far = q.at(-1);
    const a0 = Math.atan2(end[1], end[0]); let a1 = Math.atan2(far[1], far[0]); while (a1 < a0) a1 += TAU;
    out.push([...l, ...Array.from({ length: m - 1 }, (_, i) => at2(a0 + (a1 - a0) * (i + 1) / m, r2)), ...q.reverse()]);
  }
  return out;
};
// The line of an edge at the radius R; sign: -1 cut in from it, 1 out.
export const edgeOf = (e, R, N, sign = -1) => Array.from({ length: N }, (_, i) => {
  const a = i / N * TAU, q = e ? (a / TAU * e.n) % 1 : 0, d = !e ? 0 : e.kind === 'saw' ? (q < 0.8 ? q / 0.8 : (1 - q) / 0.2) : e.kind === 'bite' ? Math.max(0, 1 - ((q - 0.5) / (e.w ?? 0.16)) ** 2) : 0.5 - 0.5 * Math.cos(q * TAU);
  return at2(a, R + sign * d * (e?.d ?? 0) / 1000);
});
// The cuts in the track, as polygons.
export const cutsOf = (track, R, band) => {
  const out = [], mid = R - band / 2;
  for (const t0 of track ?? []) {
    const of = t0.of ?? 1, groups = Math.max(3, Math.round(t0.n / of * (t0.fixed ? 1 : R / 0.08)));
    for (let g = 0; g < groups; g++) for (let i = 0; i < of; i++) {
      const t = { at: 0, turn: 0, lean: 0, bend: 0, ...t0, ...t0.each?.(i, of, g) }; if (t.skip) continue;
      const a = (g + (t.off ?? 0) + (of > 1 ? (i + 0.5) / of * (1 - (t.gap ?? 0)) : 0)) / groups * TAU, r = mid + t.at * band / 2, [x, y] = at2(a, r), put = (o, u) => [x + Math.cos(a) * o / 1000 - Math.sin(a) * u / 1000, y + Math.sin(a) * o / 1000 + Math.cos(a) * u / 1000];
      if (t.l) {                                   // a slot l long and w wide with round ends, leaning lean radians from straight out; bend: it follows the track
        const L = t.l / 2 - t.w / 2, c = Math.cos(t.lean), s = Math.sin(t.lean), p = []; const spot = (along, over) => { const o = along * c - over * s, u = along * s + over * c; if (!t.bend) return put(o, u); const q = a + u / 1000 / r; return at2(q, r + o / 1000); };
        for (const e of [1, -1]) { for (const q of [-1.57, -0.6, 0.6, 1.57]) p.push(spot(e * (L + Math.cos(q) * t.w / 2), e * Math.sin(q) * t.w / 2)); if (t.bend) for (const m of [0.34, -0.34]) p.push(spot(e * L * m, e * t.w / 2)); }
        out.push(p);
      } else { const n = t.sides ?? 8; out.push(Array.from({ length: n }, (_, j) => { const q = j / n * TAU + t.turn; return put(Math.cos(q) * t.r * (t.tall ?? 1), Math.sin(q) * t.r); })); }
    }
  }
  return out;
};
const D = disc => ({ look: {}, disc }), rows = (list, more = {}) => list.map(([n, at, r, off = 0]) => ({ n, at, r, off, ...more }));
const hexes = (R0, R1, s) => { const o = []; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = (i + j / 2) * s, y = j * s * 0.866, r = Math.hypot(x, y) * 1000; if (r > R0 + s * 480 && r < R1 - s * 480) o.push(Array.from({ length: 6 }, (_, k) => { const [u, w] = at2(k / 6 * TAU + TAU / 12, s * 0.46); return [x + u, y + w]; })); } return o; };
export const discs = () => ({
  // ---- the ones that used to be real parts ----
  r1: D({ arms: { n: 6, w: [15, 9], sweep: 0.5 }, track: [{ n: 36, l: 8.5, w: 1.9, lean: 0.85 }] }),                                                              // Broom: every slot a bristle
  r2: D({ arms: { n: 5, w: [17, 19], sweep: -0.12, round: 5 }, track: rows([[30, 0.42, 1.9], [30, -0.42, 1.5, 0.5]]) }),                                      // Merry-go
  r3: D({ arms: { n: 6, w: [12, 10], round: 6 }, edge: { n: 6, d: 1.6, kind: 'bite', w: 0.1 }, track: [{ n: 36, of: 6, gap: 0.22, r: 2, each: i => ({ at: i % 2 ? 0.4 : -0.4 }) }] }),      // Six Spoke
  r4: D({ edge: { n: 14, d: 2.6 }, inner: { n: 14, d: 2.6 }, band: 14.5, arms: { n: 7, w: [8, 6], sweep: 0.75, pow: 1.3 }, track: [{ n: 28, l: 9, w: 2.3, lean: 0.4 }] }),                   // Ripple
  r5: D({ band: 15, inner: { n: 6, d: 3.4 }, track: [...rows([[36, 0.5, 1.9], [36, -0.45, 1.5, 0.5]]), { n: 6, fixed: true, at: 0, r: 0.9, off: 0.5 }], carrier: { n: 6, w: [15, 9], sweep: 0.32, slot: 2.1 } }),   // Floating
  r6: D({ arms: { n: 8, w: [6, 7], sweep: 0.42, pow: 2 }, track: [{ n: 24, of: 3, gap: 0.3, l: 9.4, w: 2, each: i => ({ lean: 0.45 * (i - 1), l: i === 1 ? 10 : 7.6 }) }] }),                // Meadow: tufts of three
  r7: D({ edge: { n: 12, d: 1.8 }, band: 15, track: [{ n: 24, l: 7, w: 3.4, lean: 1.0 }], carrier: { n: 6, w: [17, 8], sweep: 0.55, pow: 1.5, color: 0x26282c }, fins: { color: 0x3a3d43, d: 9 } }),   // Alpine Frostfin
  r8: D({ arms: { n: 6, w: [7, 11], sweep: 0.62, round: 5 }, track: [{ n: 42, of: 7, gap: 0.12, r: 2.2, each: i => ({ r: 2.9 - 0.42 * Math.abs(i - 3), tall: 1.45 }) }] }),                 // Meadow, splined: seeds that grow and shrink
  r9: D({ arms: { n: 12, w: [4.6, 4], sweep: 0.3, round: 3 }, track: [{ n: 12, fixed: true, l: 26, w: 1.8, lean: Math.PI / 2, bend: 1, at: 0.42 }, { n: 12, fixed: true, l: 20, w: 1.8, lean: Math.PI / 2, bend: 1, at: -0.42, off: 0.5 }] }),   // Straight Line

  // ---- Haltwell, who began with a drill and got a laser ----
  dime: D({ band: 21, centre: 17, arms: { n: 12, w: [7, 14], round: 5 }, track: rows([[36, 0.55, 2.2], [36, 0, 1.8, 0.5], [36, -0.52, 1.4]]) }),
  bakesale: D({ arms: { n: 3, w: [26, 34], sweep: 0.2, round: 7 }, track: [{ n: 42, of: 7, gap: 0.3, r: 1.7, each: i => ({ at: i < 3 ? 0.5 : -0.4 + (i === 6 ? 0.9 : 0), ...(i > 2 && { r: 1.7 }) }) }] }),
  division: D({ thick: 2, arms: { n: 6, w: [12, 9], sweep: -0.55, round: 2 }, paint: 0x1d1f22, track: [{ n: 30, l: 9, w: 1.7, lean: -0.95 }] }),
  // ---- Kitamori: soft shapes, black middles ----
  puddle: D({ edge: { n: 6, d: 1.4, kind: 'bite', w: 0.12 }, arms: { n: 6, w: [8, 14], sweep: 0.45, round: 7 }, carrier: { n: 6, w: [12, 8], hub: 20, reach: 27, color: 0x2a2c30 }, track: [{ n: 30, of: 5, gap: 0.16, each: i => ({ r: [1.6, 2.4, 3.1, 2.4, 1.6][i] }), r: 2 }] }),
  rainrotor: D({ band: 14.5, track: [{ n: 36, l: 6.6, w: 2.2, lean: 0.5, at: 0.1 }], inner: { n: 5, d: 3.2 }, carrier: { n: 5, w: [15, 7], sweep: 0.6, pow: 1.5, slot: 1.8 } }),
  heron: D({ edge: { n: 18, d: 1.7 }, band: 14.5, track: [{ n: 36, l: 7.6, w: 2.6, lean: -0.7 }], carrier: { n: 6, w: [20, 9], sweep: -0.75, pow: 1.4, color: 0x1d1f23 }, fins: { color: 0x2c2f35, d: 12 } }),
  towrotor: D({ band: 14.5, arms: { n: 9, w: [5, 5], sweep: 0.5, pow: 1.4 }, track: [{ n: 36, of: 2, gap: 0.3, l: 8, w: 1.9 }] }),
  rain03: D({ band: 15, arms: { n: 5, w: [9, 6], sweep: 0.8, pow: 1.4, round: 4 }, track: [{ n: 32, of: 2, gap: 0.3, l: 8.6, w: 2.4, each: i => ({ lean: i ? 1.1 : 0.6 }) }] }),
  rain19: D({ edge: { n: 10, d: 2 }, band: 15, inner: { n: 5, d: 3 }, track: [{ n: 30, l: 7.4, w: 2.8, lean: 0.8 }], carrier: { n: 5, w: [19, 8], sweep: 0.7, pow: 1.5, color: 0x5f6d7e }, fins: { color: 0x34393f, d: 9 } }),
  // ---- Knurl: noisy ----
  sliderotor: D({ thick: 2, edge: { n: 12, d: 2, kind: 'saw' }, arms: { n: 6, w: [16, 8], sweep: 0.6, round: 2 }, paint: 0xb8693a, track: [{ n: 36, of: 3, gap: 0.24, w: 2, lean: 0.75, l: 9, each: i => ({ l: 10 - i * 2.4, at: 0.15 * (1 - i) }) }] }),
  hopscotch: D({ arms: { n: 9, w: [5, 6], sweep: -0.35, round: 3 }, track: [{ n: 48, of: 4, gap: 0.24, sides: 4, turn: Math.PI / 4, r: 2.1, each: i => ({ at: i % 2 ? 0 : 0.46 }) }, { n: 12, of: 1, sides: 4, turn: Math.PI / 4, r: 2.1, at: -0.46, off: 0.095 }, { n: 12, of: 1, sides: 4, turn: Math.PI / 4, r: 2.1, at: -0.46, off: 0.475 }] }),
  // ---- the small shops ----
  doily: D({ edge: { n: 18, d: 2.2 }, band: 14.5, inner: { n: 18, d: 1.6 }, track: [{ n: 18, fixed: true, r: 2.5, at: -0.05, off: 0.5 }, { n: 18, fixed: true, r: 1.2, at: 0.3 }, { n: 18, fixed: true, r: 1.2, at: -0.5 }], carrier: { n: 6, w: [16, 8], slot: 2.4, color: 0x2f6fc4 } }),
  tatting: D({ edge: { n: 20, d: 1.8 }, band: 13.5, arms: { n: 12, w: [3.4, 3.2], sweep: 0.36, fork: 0.24, round: 2.5 }, track: [{ n: 40, l: 7.6, w: 2.7, lean: 0.35 }] }),
  gritrotor: D({ thick: 2, arms: { n: 5, w: [13, 11], sweep: 0.42, round: 4 }, edge: { n: 5, d: 1.8, kind: 'bite', w: 0.1 }, track: [{ n: 35, of: 7, gap: 0.2, r: 2.1, each: i => ({ at: [0.45, -0.4, 0.45, -0.4, 0.45, -0.4, 0.45][i], r: i % 2 ? 1.5 : 2.2 }) }] }),
  cobble: D({ band: 16, inner: { n: 8, d: 3.6 }, edge: { n: 8, d: 1.6 }, track: rows([[32, 0.35, 2.4], [32, -0.4, 1.5, 0.5]]), carrier: { n: 8, w: [10, 8], sweep: 0.2, slot: 1.5 } }),
  honeycomb: D({ band: 14.5, track: [{ n: 30, sides: 6, r: 2.6, at: 0.28 }, { n: 30, sides: 6, r: 2, at: -0.5, off: 0.5 }], carrier: { plate: true, n: 6, w: [0, 8], comb: true } }),
  paddle: D({ band: 14.5, track: [{ n: 32, l: 9, w: 2.4 }], carrier: { n: 8, w: [6.5, 13], sweep: 0 } }),
  duskrotor: D({ band: 14, edge: { n: 6, d: 1.6, kind: 'bite', w: 0.08 }, track: rows([[48, 0.4, 1.3], [48, -0.4, 1.3, 0.5]]), carrier: { n: 6, w: [24, 6], pow: 1, slot: 2.6 } }),
  facet: D({ edge: { n: 12, d: 1.9, kind: 'saw' }, band: 15.5, inner: { n: 12, d: 1.6, kind: 'saw' }, track: [{ n: 24, sides: 3, r: 3.6, at: 0.14 }, { n: 24, sides: 3, r: 3, at: -0.22, turn: Math.PI, off: 0.5 }], carrier: { n: 6, w: [19, 6.5], sweep: 0.34, round: 0, slot: 1.9 } }),
  sieve: D({ band: 17, arms: { n: 6, w: [15, 15], round: 6 }, track: rows([[40, 0.62, 1.9], [40, 0.06, 1.7, 0.5], [40, -0.5, 1.4]]), drilled: true }),
  grindstone: D({ band: 15, arms: { n: 6, w: [13, 4], sweep: 1.1, pow: 0.9, round: 3 }, track: [{ n: 24, l: 13, w: 1.7, lean: 1.15 }] }),
  rib: D({ band: 13.5, track: [{ n: 36, l: 7, w: 2 }], inner: { n: 9, d: 2 }, carrier: { n: 9, w: [4.4, 4.4], sweep: 0, hub: 24 } }),
  escapement: D({ band: 14.5, track: [{ n: 60, l: 4.6, w: 1.2, at: 0.42, each: (i, of, g) => (g % 5 ? {} : { l: 9.6, at: 0.06, w: 1.7 }) }], carrier: { plate: true, n: 6, w: [0, 6.5], teeth: 30, spokes: { n: 4, w: [6, 4.5], round: 6 } } }),
  saucer: D({ band: 14.5, track: rows([[24, 0, 2.7]]), carrier: { plate: true, n: 6, w: [0, 8], spokes: { n: 6, w: [15, 20], round: 8 } } }),
  goodrotor: D({ arms: { n: 6, w: [11, 9], sweep: 0.35, round: 4 }, track: rows([[24, 0, 2.2]]) }),
  zettel: D({ band: 14.5, edge: { n: 24, d: 1.2 }, arms: { n: 4, w: [11, 5.4], sweep: 0.95, pow: 1.3, round: 5 }, track: [{ n: 40, of: 10, gap: 0.16, w: 2.1, l: 8.6, each: i => ({ lean: i < 5 ? 0.6 : -0.6 }) }] }),
  potlid: D({ thick: 2.3, band: 18, arms: { n: 4, w: [22, 26], round: 9 }, track: [{ n: 16, l: 13, w: 3, lean: 0.62 }, { n: 16, r: 1.8, at: 0.5, off: 0.5 }] }),
  mucklewheel: D({ thick: 2.3, band: 17, inner: { n: 6, d: 2 }, track: [{ n: 24, l: 12, w: 2.8, lean: -0.5 }, { n: 24, r: 1.4, at: 0.55, off: 0.42 }], carrier: { plate: true, n: 6, w: [0, 10], teeth: 18, square: true, spokes: { n: 6, w: [12, 13], sweep: 0.1, round: 5 } } }),
  meridiana: D({ band: 14, track: [{ n: 48, fixed: true, w: 1.5, l: 4, at: 0.45, each: (i, of, g) => (g % 4 ? {} : { l: 9.4, at: 0, w: 2.1 }) }], carrier: { n: 4, w: [13, 7], sweep: 0.5, pow: 1.6, color: 0x222327 } }),
  nokogiri: D({ edge: { n: 24, d: 2.6, kind: 'saw' }, band: 15.5, arms: { n: 8, w: [6, 6], sweep: 0.55, pow: 1.2 }, track: [{ n: 24, fixed: true, l: 8, w: 2.4, lean: 0.95, at: -0.12 }] }),
  snowflake: D({ band: 13.5, track: [{ n: 36, of: 3, gap: 0.3, w: 1.9, l: 8, each: i => ({ lean: (i - 1) * 0.6, l: i === 1 ? 9.4 : 7 }) }], flake: true }),
});
// The two with a middle that is not arms: a comb, and a snowflake. ({ r1, r2 }) => polygons.
export const combOf = (R0, R1) => hexes(R0 * 1000, R1 * 1000, 0.0112);
export const flakeOf = ({ r1, r2 }) => {
  // Six thick arms; in each gap between, a pair of side branches leave three windows.
  const out = [], w = 0.0031, step = TAU / 6, L = r2 - r1, arm = (a, r, s) => { const [x, y] = at2(a, r); return [x - Math.sin(a) * s, y + Math.cos(a) * s]; };
  const m0 = r1 + L * 0.34, m1 = r1 + L * 0.72, dip = L * 0.26, b = 0.0021;
  for (let k = 0; k < 6; k++) {
    const a = k * step, z = a + step, h = a + step / 2, c = r => r * Math.cos(step / 2);
    out.push([arm(a, r1, w), arm(a, m0 - b, w), at2(h, c(m0 - dip) - b), arm(z, m0 - b, -w), arm(z, r1, -w), at2(h, r1)]);
    out.push([arm(a, m0 + b, w), arm(a, m1 - b, w), at2(h, c(m1 - dip) - b), arm(z, m1 - b, -w), arm(z, m0 + b, -w), at2(h, c(m0 - dip) + b)]);
    out.push([arm(a, m1 + b, w), arm(a, r2, w), at2(a + step * 0.3, r2), at2(h, r2), at2(a + step * 0.7, r2), arm(z, r2, -w), arm(z, m1 + b, -w), at2(h, c(m1 - dip) + b)]);
  }
  return out;
};
