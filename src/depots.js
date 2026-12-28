// Each island's own station, in the style of its town (Finn, 2026-12-28: "make them wonderful. styles that match towns"). An entry draws in the platform's frame (x along it, z toward the train, y 0 the ground,
// the platform's top 0.25) and needs nothing from the world, so another scene can have one: stationMesh.js stationFor(id). H is its HOUSES line (stations.js): the ground the house stands on.
// { sign: [ground, ink, font], rim: the sign's frame, platform, edge: its stones, coach: [lower, upper, roof], draw(k, H) }. The styles, colours and every name on them are Claude's.
import { rgb, IRON, WOOD, STONE } from './homeMesh.js';
import { TOP, walls, valance, column, clock, lampPost, seat, flowers, luggage, canopy, fan, arcade, cypress, palm, furnish } from './stationKit.js';

const WHITEISH = 0xf6f2e8;
export const DEPOTS = {
  // Little Ringham: a grey-blue clapboard depot by the sea, white trim, cedar shingles, a cupola with a starling on it, a round window like a ship's.
  tutorial: {
    sign: ['#f5f1e6', '#2c4a5a', '600 52px Georgia, serif'], rim: 0x2c4a5a, platform: 0xa89f8e, edge: 0xddd6c6, coach: [0x2c4a5a, 0xf1e7cf, 0x59636a],
    draw(k, H) {
      const wall = 0x93adb3, trim = 0xf4f0e4, roof = 0x8f867a, deep = 0x2c4a5a, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, e = 3.3;
      walls(k, { x0: a0, x1: a1, z0: b0, z1: b1, e, wall, corner: trim });
      k.hip({ x0: a0, x1: a1, z0: b0, z1: b1, e, r: 5.3, over: 0.95, roof, trim, gutter: false });
      for (let x = a0 + 0.35; x < a1; x += (a1 - a0 - 0.7) / 6) for (const [z, s] of [[b1, 1], [b0, -1]]) { k.bar([x, e - 0.75, z], [x, e - 0.1, z + s * 0.72], 0.08, trim); k.box(0.08, 0.7, 0.07, trim, x, e - 0.45, z + s * 0.04); }
      k.at(xm, 0, b1, 0, () => {                                              // the bay the agent looks up and down the line from, between two doors
        k.box(2.3, 0.75, 0.7, deep, 0, TOP + 0.38, 0.35, 'kd'); k.box(2.42, 0.07, 0.82, trim, 0, TOP + 0.79, 0.36, 'k'); k.box(2.3, 0.32, 0.7, trim, 0, 2.72, 0.35, 'k');
        k.at(0, 0, 0.7, 0, () => { for (const x of [-0.72, 0, 0.72]) k.window('bay', x, 1.76, 0.6, 1.5, { trim, head: false, chair: x > 0.1, over: 0 }); });
        for (const s of [-1, 1]) k.at(s * 1.15, 0, 0.35, s * Math.PI / 2, () => k.window('bay', 0, 1.76, 0.46, 1.5, { trim, head: false, over: 0 }));
        for (const s of [-1, 1]) k.door(s * 2.35, TOP, 0.95, 2.1, deep, { trim, id: 'door' + s });
        for (const s of [-1, 1]) k.window('end' + s, s * 3.7, 1.75, 0.8, 1.4, { trim, shut: deep, curtain: 0xe9dfc4, box: 0xf4f0e4 });
      });
      k.at(xm, 0, b0, Math.PI, () => { k.door(0, 0.2, 1.3, 2.15, deep, { trim, id: 'street' }); for (const x of [-3, -1.6, 1.6, 3]) k.window('back' + x, x, 1.75, 0.8, 1.4, { trim, shut: deep, box: 0xf4f0e4 }); k.lamp(0.95, 2.1, 0.22); k.lamp(-0.95, 2.1, 0.22); k.steps(0, 0.22, 0, 2, 0xb9b0a0, trim); });
      for (const [x, yaw] of [[a0, -Math.PI / 2], [a1, Math.PI / 2]]) k.at(x, 0, (b0 + b1) / 2, yaw, () => { for (const u of [-1.4, 1.4]) k.window('side' + x + u, u, 1.75, 0.8, 1.4, { trim, shut: deep }); });
      k.at(xm, 5.15, (b0 + b1) / 2, 0, () => {                                 // the cupola
        walls(k, { x0: -0.75, x1: 0.75, z0: -0.75, z1: 0.75, y0: 0, e: 1.25, wall: trim, foot: null, corner: trim });
        for (let i = 0; i < 4; i++) k.at(Math.sin(i * Math.PI / 2) * 0.75, 0, Math.cos(i * Math.PI / 2) * 0.75, i * Math.PI / 2, () => { k.ring(0.36, 0.09, 12, deep, 0.1); }, 0), k.at(Math.sin(i * Math.PI / 2) * 0.75, 0.68, Math.cos(i * Math.PI / 2) * 0.75, i * Math.PI / 2, () => { k.pane('cupola', -0.34, 0.34, -0.3, 0.3); k.ring(0.38, 0.1, 12, trim, 0.12); });
        k.hip({ x0: -0.75, x1: 0.75, z0: -0.75, z1: 0.75, e: 1.25, r: 2.0, over: 0.25, roof, trim });
        k.bar([0, 2, 0], [0, 3.1, 0], 0.045, IRON); k.box(0.9, 0.03, 0.03, IRON, 0, 2.55, 0); k.box(0.03, 0.03, 0.6, IRON, 0, 2.55, 0);
        k.at(0, 3.12, 0, 0.5, () => { k.blob(0, 0.05, 0, 0.12, 0.1, 0x2b2a33, 0.05, 5); k.rod([0.08, 0.08, 0], [0.42, 0.02, 0], 0.09, 0.02, 4, 0x2b2a33); k.blob(-0.14, 0.15, 0, 0.075, 0.075, 0x2b2a33, 0.05, 5); k.rod([-0.19, 0.15, 0], [-0.32, 0.13, 0], 0.025, 0.004, 4, 0xd9a23a); });
      });
      k.chimney(a1 - 1.6, (b0 + b1) / 2 - 0.4, 0.6, 0.6, 3.9, 6.1);
      canopy(k, 1.2, a0 - 0.7, { posts: [1.6, 5.2, 9.2], iron: trim, roof, trim, val: trim, val2: 0xc9d6d6 });
      clock(k, 7.2, 2.85, 2.55, deep, { at: [10, 9] });
      seat(k, 4, 1.75, 2.6, 0xa9764a, deep); seat(k, -4.2, 1.5, 1.8, 0xa9764a, deep);
      for (const x of [-9.4, -1]) lampPost(k, x, 1.35, deep, { arm: x < -5 ? 0.6 : 0 });
      flowers(k, 7.6, 1.5, 1.2, 0.45, TOP, 0xf4f0e4); flowers(k, -6.2, 1.4, 1, 0.45, TOP, 0xf4f0e4); luggage(k, 9.4, 2.2);
      for (let x = a0 + 0.2; x < a1 - 0.2; x += 0.34) for (const z of [b0 - 2.6]) if (Math.abs(x - xm) > 1.1) { k.box(0.09, 0.8, 0.03, trim, x, 0.4, z); k.box(0.36, 0.05, 0.04, trim, x, 0.6, z); }   // a picket fence and hydrangeas along the street side
      for (let x = a0 + 0.8; x < a1; x += 1.05) if (Math.abs(x - xm) > 1.3) k.blob(x, 0.4, b0 - 2, 0.5, 0.5, k.r() < 0.5 ? 0x7f94c9 : 0x9fb0d8, 0.25, 7);
    },
  },
  // Tanbark Landing: a painted lady of a depot. Shingles in bands, a tower with a witch's hat, spindles along the roof.
  redwood: {
    sign: ['#5a2f45', '#f3dfae', '700 50px Georgia, serif'], rim: 0xd9a94a, platform: 0x8a6a4c, edge: 0xd8c39a, coach: [0x6b2f3a, 0xe9b27c, 0x4b4048],
    draw(k, H) {
      const wall = 0x7f9f8a, band = 0xd9835f, trim = 0xf3e6c4, roof = 0x5f4a52, plum = 0x5a2f45, gold = 0xd9a94a, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2;
      walls(k, { x0: a0, x1: a1, z0: b0, z1: b1, e: 3.4, wall: y => y > 2.7 ? band : y < 0.9 ? plum : wall, step: 0.18, corner: trim, foot: 0x7b5a48 });
      k.gable({ x0: a0, x1: a1, z0: b0, z1: b1, y0: 3.4, e: 3.6, r: 6.3, over: 0.55, rake: 0.4, wall: y => (y / 0.36 | 0) % 2 ? band : 0xe9b27c, roof, trim, step: 0.18, foot: null, corners: false, sides: 'fklr' });
      for (const [x, s] of [[a0 - 0.42, -1], [a1 + 0.42, 1]]) k.at(x, 0, zm, s * Math.PI / 2, () => {           // sunburst in each gable
        for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI; k.bar([0, 4.75, 0.05], [Math.cos(t) * 0.95, 4.75 + Math.sin(t) * 0.95, 0.05], 0.05, i % 2 ? gold : trim); } k.ring(0.3, 0.1, 10, gold, 0.08);
        k.at(0, 4.75, 0, 0, () => k.ring(0.98, 0.07, 14, trim, 0.07));
      });
      // The tower on the platform's corner: eight-sided, up through the eaves.
      const T = [a0 + 0.5, b1 - 0.35], R = 1.25, ring = (r, y) => Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) / 8 * Math.PI * 2; return [T[0] + Math.sin(t) * r, y, T[1] + Math.cos(t) * r]; });
      const lift = (r0, y0, r1, y1, c) => { const A = ring(r0, y0), B = ring(r1, y1); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; k.quad(A[i], A[j], B[j], B[i], typeof c === 'function' ? c(i) : c); } };
      lift(R + 0.1, -0.8, R + 0.1, TOP + 0.05, 0x7b5a48); lift(R, TOP, R, 0.95, plum);
      for (let y = 0.95, n = 0; y < 6.1; y += 0.2, n++) lift(R + 0.03, y, R, y + 0.21, i => rgb(y > 2.7 && y < 3.5 || y > 5.4 ? band : wall, 0.94 + ((i * 3 + n) % 4) * 0.04));
      for (const y of [0.95, 3.5, 6.1]) lift(R + 0.1, y - 0.07, R + 0.1, y + 0.07, trim), lift(R + 0.1, y + 0.07, R, y + 0.08, trim);
      for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2, d = R * Math.cos(Math.PI / 8) + 0.03; if ([1, 0, 7, 6].includes(i)) k.at(T[0] + Math.sin(t) * d, 0, T[1] + Math.cos(t) * d, t, () => k.window('low' + i, 0, 1.85, 0.52, 1.25, { trim, sash: plum, head: false, over: 0 })); if (i !== 3) k.at(T[0] + Math.sin(t) * d, 0, T[1] + Math.cos(t) * d, t, () => k.window('high', 0, 4.55, 0.5, 1.2, { trim, sash: plum, head: false, over: 0 })); }
      lift(R + 0.5, 6.12, R, 6.14, rgb(trim, 0.7)); { let r = R + 0.52, y = 6.12; for (const [r1, y1] of [[1.3, 6.65], [0.98, 7.3], [0.68, 8.0], [0.4, 8.75], [0.14, 9.5]]) { lift(r, y, r1, y1, i => rgb(roof, 0.9 + (i % 2) * 0.16)); r = r1; y = y1; } k.rod([T[0], 9.4, T[1]], [T[0], 10.3, T[1]], 0.09, 0.02, 6, gold); k.blob(T[0], 9.75, T[1], 0.14, 0.14, gold, 0, 6); }
      for (let i = 0; i < 8; i++) { const a = ring(R + 0.42, 6.05)[i], b = ring(R, 5.65)[i]; k.bar(b, a, 0.06, gold); }
      k.at(xm + 0.55, 0, b1, 0, () => { k.door(0.55, TOP, 0.95, 2.2, plum, { trim, id: 'door' }); k.window('front', 1.75, 1.85, 0.6, 1.4, { trim, sash: plum, curtain: 0xf0d9b0 }); });
      k.at(a1, 0, zm, Math.PI / 2, () => { for (const x of [-1.1, 1.1]) k.window('end' + x, x, 1.85, 0.75, 1.4, { trim, sash: plum, curtain: 0xf0d9b0, box: plum }); });
      k.at(xm, 0, b0, Math.PI, () => { k.door(0, 0.2, 1.05, 2.2, plum, { trim, id: 'street' }); for (const x of [-1.7, 1.7]) k.window('back' + x, x, 1.85, 0.75, 1.4, { trim, sash: plum, box: plum }); k.lamp(0.85, 2.1, 0.22); k.steps(0, 0.22, 0, 1.7, 0x9a7650, trim); });
      canopy(k, 1.2, a0 - 0.75, { posts: [1.6, 5, 8.9], iron: trim, roof, trim, val: gold, val2: plum, deep: 0.34 });
      for (let x = 1.75; x < 8.8; x += 0.16) if (Math.abs(x - 5) > 0.2) k.box(0.035, 0.24, 0.035, trim, x, 2.6, 3.75, 'ud'); k.box(7.2, 0.05, 0.06, trim, 5.25, 2.47, 3.75);        // a rail of spindles
      clock(k, 7.1, 2.86, 2.4, plum, { at: [4, 35] }); seat(k, 3.6, 1.75, 2.4, 0x9a5b3c, plum); seat(k, -4.2, 1.5, 1.8, 0x9a5b3c, plum);
      for (const x of [-9.4, -1]) lampPost(k, x, 1.35, plum, { arm: x < -5 ? 0.6 : 0 }); flowers(k, 6.6, 1.5, 1.2, 0.45, TOP, plum); flowers(k, -6.2, 1.4, 1, 0.45, TOP, plum);
    },
  },
  // Kilbrae Pier: whitewashed stone, crow-stepped gables, blue slate, a green and cream canopy.
  highland: {
    sign: ['#1f3d36', '#f3ead2', '700 50px Georgia, serif'], rim: 0xf3ead2, platform: 0x8f9290, edge: 0xc9c9c2, coach: [0x24493f, 0xf0e6cb, 0x4b4f54],
    draw(k, H) {
      const wall = 0xebe7db, slate = 0x56606c, stone = 0x9a978f, green = 0x24493f, cream = 0xf0e6cb, { a0, a1, b0, b1 } = H, zm = (b0 + b1) / 2, e = 3, r = 5.7;
      const rough = { step: 0.42, lip: 0.012 };
      k.gable({ x0: a0, x1: a1, z0: b0, z1: b1, y0: TOP, e, r, over: 0.12, rake: -0.3, wall, roof: slate, trim: stone, ...rough, foot: stone, corners: false, ridge: true });
      for (const x of [a0, a1]) {                                               // the crow steps, stone to stone up each gable
        for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const z = zm + s * ((b1 - b0) / 2 + 0.05) * (1 - i / 7), y = e + (r - e) * i / 7; k.box(0.42, 0.85, 0.5, rgb(stone, 0.92 + k.r() * 0.16), x, y + 0.12, z - s * 0.12); k.box(0.5, 0.08, 0.56, rgb(stone, 1.12), x, y + 0.58, z - s * 0.12); }
        k.chimney(x + (x < 15 ? 0.05 : -0.05), zm, 0.5, 1.1, r - 0.2, r + 1.15, stone);
        for (const z of [b0, b1]) for (let y = TOP; y < e - 0.2; y += 0.42) k.box(0.36 + (y * 7 | 0) % 2 * 0.16, 0.38, 0.36, rgb(stone, 0.9 + k.r() * 0.2), x - Math.sign(x - 16) * 0.12, y + 0.2, z - Math.sign(z - zm) * 0.12, 'ud');
      }
      k.at((a0 + a1) / 2, 0, b1, 0, () => { for (const x of [-3.9, -1.3, 3.9]) { k.window('f' + x, x, 1.75, 0.85, 1.4, { trim: stone, sash: cream, box: green, curtain: 0xd9c9a4 }); } k.door(1.3, TOP, 1.05, 2.15, green, { trim: stone, id: 'door' }); });
      k.at((a0 + a1) / 2, 0, b0, Math.PI, () => { for (const x of [-3.9, 3.9, 2]) k.window('b' + x, x, 1.75, 0.85, 1.4, { trim: stone, sash: cream, box: green });
        k.gable({ x0: -1.6, x1: 0.6, z0: 0, z1: 1.5, y0: 0.05, e: 2.6, r: 2.62, zr: 0.1, over: 0.1, rake: 0.1, wall, roof: slate, trim: stone, ...rough, corners: false, sides: 'flr' }); k.at(-0.5, 0, 1.5, 0, () => { k.door(0, 0.15, 1.05, 2.1, green, { trim: stone, id: 'street' }); k.lamp(0.8, 2.05, 0.22); }); });
      for (const [x, yaw] of [[a0, -Math.PI / 2], [a1, Math.PI / 2]]) k.at(x, 0, zm, yaw, () => { for (const u of [-1.3, 1.3]) k.window('s' + x + u, u, 1.75, 0.8, 1.4, { trim: stone, sash: cream }); k.window('s' + x, 0, 4.0, 0.6, 0.9, { trim: stone, sash: cream, head: false }); });
      canopy(k, 1.2, a0 - 0.5, { posts: [1.6, 5.2, 9.2], iron: green, roof: slate, trim: cream, val: cream, val2: green, eave: 2.9, ridge: 3.45, deep: 0.36 });
      clock(k, 7.2, 2.9, 2.55, green, { at: [8, 5] }); seat(k, 4, 1.75, 2.6, 0x6f8a5a, green); seat(k, -4.2, 1.5, 1.8, 0x6f8a5a, green);
      for (const x of [-9.4, -1]) lampPost(k, x, 1.35, green, { arm: x < -5 ? 0.6 : 0 }); luggage(k, 9.2, 2.2);
      for (const x of [7.2, -6.2]) flowers(k, x, 1.45, 1.1, 0.45, TOP, 0x7a5a3e, [0xb668b8, 0x8f6fc0, 0xf4efe4]);   // heather
      for (let i = 0; i < 16; i++) { const x = a0 - 0.5 + i * 0.72; if (Math.abs(x - 16.5) > 1.2) k.blob(x, 0.34 + (i % 3) * 0.03, b0 - 2.4, 0.4, 0.34, rgb(0x8d8b84, 0.85 + k.r() * 0.3), 0.2, 5); }              // a dry stone wall
    },
  },
  // Paradise Valley: a park lodge of logs and river stones, a red tin roof, a stone chimney with its fire lit.
  paradise: {
    sign: ['#4a3423', '#f2dfb4', '700 48px Georgia, serif'], rim: 0x6e4a30, platform: 0x9a7a58, edge: 0xcbb591, coach: [0x7a3a2a, 0xeed9ae, 0x50483f],
    draw(k, H) {
      const log = 0x9a6b45, stone = 0x8d8a84, red = 0xa8432f, green = 0x3f5f45, cream = 0xefe2c2, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2, e = 3.1;
      walls(k, { x0: a0 + 0.12, x1: a1 - 0.12, z0: b0 + 0.12, z1: b1 - 0.12, e: 1.05, wall: stone, step: 0.27, lip: 0.02, foot: stone });
      for (let y = 1.15, i = 0; y < e; y += 0.26, i++) { const c = rgb(log, 0.9 + (i % 3) * 0.08); for (const z of [b0, b1]) k.rod([a0 - 0.32, y, z], [a1 + 0.32, y, z], 0.15, 0.15, 6, c); for (const x of [a0, a1]) k.rod([x, y + 0.13, b0 - 0.32], [x, y + 0.13, b1 + 0.32], 0.15, 0.15, 6, c); }
      k.gable({ x0: a0, x1: a1, z0: b0, z1: b1, y0: e, e: e + 0.02, r: 5.4, over: 0.9, rake: 0.8, wall: log, roof: red, trim: 0x6e4a30, foot: null, corners: false, sides: 'lr', step: 0.26 });
      for (const [x, s] of [[a0 - 0.78, -1], [a1 + 0.78, 1]]) k.at(x, 0, zm, s * Math.PI / 2, () => { k.rod([-2.1, 3.35, 0], [2.1, 3.35, 0], 0.13, 0.13, 6, log); k.rod([0, 3.35, 0], [0, 5.1, 0], 0.11, 0.11, 6, log); for (const t of [-1, 1]) k.rod([0, 3.4, 0], [t * 1.15, 4.4, 0], 0.09, 0.09, 6, log); });
      k.at(xm, 0, b1 + 0.13, 0, () => { k.door(-2.2, TOP, 1.1, 2.15, green, { trim: cream, id: 'door' }); for (const x of [0.1, 2.2]) k.window('f' + x, x, 1.85, 1.2, 1.25, { trim: cream, sash: green, over: 2, curtain: 0xb5573a, box: 0x6e4a30 }); });
      k.at(xm, 0, b0 - 0.13, Math.PI, () => { k.door(0, 0.2, 1.1, 2.15, green, { trim: cream, id: 'street' }); for (const x of [-2.4, 2.4]) k.window('b' + x, x, 1.85, 1.2, 1.25, { trim: cream, sash: green, over: 2, box: 0x6e4a30 }); k.lamp(0.95, 2.1, 0.22); });
      k.at(a0 - 0.13, 0, zm, -Math.PI / 2, () => k.window('s', 0, 1.85, 1.3, 1.25, { trim: cream, sash: green, over: 2 }));
      for (let y = -0.5, i = 0; y < 6.6; y += 0.3, i++) k.box(1.5 - i * 0.022, 0.31, 0.95 - i * 0.008, rgb(stone, 0.8 + k.r() * 0.45), a1 + 0.42, y + 0.15, zm, 'ud'); k.box(1.2, 0.14, 0.95, rgb(stone, 1.1), a1 + 0.42, 6.7, zm);
      canopy(k, 1.2, a0 - 1.2, { posts: [1.7, 5.2, 8.9], iron: log, roof: red, trim: 0x6e4a30, val: 0x6e4a30, deep: 0.16, ridge: 3.75 });
      furnish(k, green, { bench: log, box: 0x6e4a30, at: [7, 40] }); luggage(k, 9.2, 2.3);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4 - (i % 2 ? 1 : 0); j++) k.at(a0 - 0.42, 0.16 + j * 0.2, b0 + 0.5 + i * 0.21, Math.PI / 2, () => k.rod([-0.04, 0, -0.25], [-0.04, 0, 0.25], 0.1, 0.1, 6, 0xb58a5c));                                                   // firewood
    },
  },
  // Gap Mills: the company's own look: brick to the sill, boards above, slate, deep eaves on curved brackets, one green. The old line's stations (oldline.js) are the same, faded. Its house is the depot that was here.
  ridgegap: {
    sign: ['#2f5a4a', '#f3e9d0', '700 50px Georgia, serif'], rim: 0x2f5a4a, platform: 0x8f8a80, edge: 0xcfc8b8, coach: [0x2f5a4a, 0xe6d9b8, 0x4d5560], signAt: -3.4,
    draw(k) {
      const green = 0x2f5a4a, slate = 0x4d5560, cream = 0xe6d9b8, brick = 0x8f4a3a;
      canopy(k, -2.6, 5.4, { posts: [-2.2, 1.4, 5], iron: green, roof: slate, trim: cream, val: green, val2: cream, ridge: 3.55, rear: 1.25 });
      k.box(7.6, 1.1, 0.24, brick, 1.4, TOP + 0.4, 0.92); for (let i = 0; i < 38; i++) k.box(0.19, 1.5, 0.05, rgb(cream, 0.94 + (i % 3) * 0.05), -2.3 + i * 0.2, 1.9, 0.92); k.box(7.7, 0.1, 0.32, rgb(brick, 1.2), 1.4, TOP + 0.98, 0.92);   // a wall at its back, brick and boards
      for (const x of [-1, 3.6]) k.at(x, 0, 0.96, 0, () => k.window('w' + x, 0, 1.95, 0.9, 0.95, { trim: green, sash: green, over: 1, glass: true }));
      furnish(k, green, { eave: 2.85, clockAt: 0.2, at: [11, 55], lamps: [-5.4], boxes: [-4.4, 4.7], seats: [1.4], front: 1.5 });
    },
  },
  // Hartwell: a red barn of a freight house with white crossed doors, by the river the rails cross under a roof of their own.
  bridges: {
    sign: ['#f4efe2', '#7d2f28', '700 52px Georgia, serif'], rim: 0xf4efe2, platform: 0x8f765a, edge: 0xcdbb98, coach: [0x7d2f28, 0xf0e6cf, 0x4b4f54], cover: 0x9a3a30,
    draw(k, H) {
      const red = 0x9a3a30, white = 0xf4efe2, slate = 0x5d6470, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2, e = 3.3, r = 6.3;
      const up = (len, top, z, flip) => { const n = Math.round(len / 0.3); for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 0.5) * len / n, t = top(flip ? -x : x); k.box(len / n - 0.012, t - TOP, 0.05, rgb(red, 0.93 + (i * 7 % 4) * 0.05), x, (t + TOP) / 2, z, 'ud'); } };
      k.box(a1 - a0 - 0.05, e, b1 - b0 - 0.05, rgb(red, 0.6), xm, e / 2, zm); k.box(a1 - a0 + 0.1, 1.5, b1 - b0 + 0.1, STONE, xm, TOP - 0.7, zm);
      k.at(xm, 0, b1, 0, () => up(a1 - a0, () => e, 0)); k.at(xm, 0, b0, Math.PI, () => up(a1 - a0, () => e, 0));
      for (const [x, yaw] of [[a0, -Math.PI / 2], [a1, Math.PI / 2]]) k.at(x, 0, zm, yaw, () => { const d = (b1 - b0) / 2; up(d * 2, u => r - (r - e) * Math.abs(u) / d - 0.05, 0); fan(k, 'loft' + x, 0, 4.35, 0.62, white, { full: true, spokes: 8 }); for (const u of [-1.3, 1.3]) k.window('s' + x + u, u, 1.85, 0.8, 1.35, { trim: white, over: 2 }); });
      k.gable({ x0: a0, x1: a1, z0: b0, z1: b1, y0: 3, e, r, over: 0.75, rake: 0.55, wall: red, roof: slate, trim: white, foot: null, sides: '', corners: false });
      const cross = (x, w, id) => k.at(x, TOP, 0.07, 0, () => { k.box(w, 2.35, 0.06, rgb(red, 0.86), 0, 1.18, 0); for (const y of [0.06, 1.2, 2.3]) k.box(w, 0.12, 0.05, white, 0, y, 0.05); for (const s of [-1, 1]) k.box(0.12, 2.35, 0.05, white, s * (w / 2 - 0.06), 1.18, 0.05); k.bar([-w / 2, 0.1, 0.05], [w / 2, 1.15, 0.05], 0.1, white); k.bar([w / 2, 0.1, 0.06], [-w / 2, 1.15, 0.06], 0.1, white); });
      k.at(xm, 0, b1, 0, () => { cross(-2.1, 2.1); k.box(4.4, 0.1, 0.12, IRON, -1.2, 2.72, 0.1); k.door(0.7, TOP, 1, 2.15, white, { trim: white, id: 'door' }); for (const x of [2, 3.4]) k.window('f' + x, x, 1.85, 0.8, 1.35, { trim: white, over: 2, box: white }); });
      k.at(xm, 0, b0, Math.PI, () => { cross(2.4, 2.1); k.door(-0.4, 0.2, 1, 2.15, white, { trim: white, id: 'street' }); for (const x of [-3.4, -2]) k.window('b' + x, x, 1.85, 0.8, 1.35, { trim: white, over: 2, box: white }); k.lamp(0.6, 2.1, 0.22); });
      k.at(xm, r, zm, 0, () => { walls(k, { x0: -0.6, x1: 0.6, z0: -0.6, z1: 0.6, y0: -0.6, e: 0.95, wall: white, foot: null }); for (let i = 0; i < 4; i++) k.at(Math.sin(i * Math.PI / 2) * 0.63, 0.45, Math.cos(i * Math.PI / 2) * 0.63, i * Math.PI / 2, () => { for (let j = 0; j < 5; j++) k.box(0.7, 0.05, 0.05, rgb(red, 0.8), 0, -0.26 + j * 0.14, 0); }); k.hip({ x0: -0.6, x1: 0.6, z0: -0.6, z1: 0.6, e: 0.95, r: 1.7, over: 0.2, roof: slate }); k.bar([0, 1.6, 0], [0, 2.5, 0], 0.04, IRON); k.box(0.7, 0.03, 0.03, IRON, 0, 2.15, 0); k.box(0.62, 0.26, 0.03, 0xc9a24a, 0.05, 2.55, 0); });
      canopy(k, 1.2, 9.6, { posts: [1.6, 5.4, 9.2], iron: white, roof: slate, trim: white, val: white, val2: red });
      furnish(k, 0x4a4f4c, { bench: 0xa9764a, box: white, at: [3, 20], boxes: [8.4, -5] }); luggage(k, -8.9, 2.4);
      for (const [x, y] of [[-2, 0.3], [-1.35, 0.3], [-1.7, 0.75]]) k.rod([x, y + TOP - 0.3, 2.0], [x, y + TOP + 0.12, 2.0], 0.22, 0.2, 9, 0xb9bdbd);          // milk cans
    },
  },
  // Norskedal: a stave church of a station. Tarred timber, roof upon roof, a dragon's head at each end of the ridge.
  driftless: {
    sign: ['#7d2b22', '#f0d9a0', '700 52px Georgia, serif'], rim: 0x4f3524, platform: 0x7d6a55, edge: 0xc2ab82, coach: [0x7d2b22, 0xf0d9a0, 0x3f3a36],
    draw(k, H) {
      const tar = 0x6a4530, dark = 0x4f3524, shake = 0x574a40, gold = 0xd9a94a, red = 0xa33a2c, green = 0x3f6a55, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2, W = (a1 - a0) / 2, D = (b1 - b0) / 2;
      const staves = (w, d, y0, e) => { for (const [z, yaw, len] of [[d, 0, w * 2], [-d, Math.PI, w * 2]]) k.at(xm, 0, zm + z, yaw, () => { const n = Math.round(len / 0.34); for (let i = 0; i < n; i++) k.box(len / n - 0.02, e - y0, 0.07, rgb(tar, 0.88 + (i * 5 % 4) * 0.08), -len / 2 + (i + 0.5) * len / n, (y0 + e) / 2, 0, 'udk'); }); for (const s of [-1, 1]) k.at(xm + s * w, 0, zm, s * Math.PI / 2, () => { const n = Math.round(d * 2 / 0.34); for (let i = 0; i < n; i++) k.box(d * 2 / n - 0.02, e - y0, 0.07, rgb(tar, 0.88 + (i * 5 % 4) * 0.08), -d + (i + 0.5) * d * 2 / n, (y0 + e) / 2, 0, 'udk'); }); for (const x of [-w, w]) for (const z of [-d, d]) k.rod([xm + x, y0 - 0.1, zm + z], [xm + x, e + 0.1, zm + z], 0.17, 0.15, 8, dark); };
      k.box(W * 2 + 0.3, 1.4, D * 2 + 0.3, STONE, xm, TOP - 0.68, zm); staves(W, D, TOP, 2.9);
      k.hip({ x0: a0, x1: a1, z0: b0, z1: b1, e: 2.9, r: 4.35, over: 0.85, roof: shake, trim: dark });
      staves(W - 1.5, D - 1.25, 3.9, 5.1); k.gable({ x0: a0 + 1.5, x1: a1 - 1.5, z0: b0 + 1.25, z1: b1 - 1.25, y0: 5, e: 5.1, r: 7.6, over: 0.55, rake: 0.5, wall: tar, roof: shake, trim: red, foot: null, corners: false, sides: 'lr' });
      const dragon = (x, y, s, big = 1) => { let p = [x, y, zm]; for (const [u, v, r] of [[0.35, 0.18, 0.11], [0.62, 0.55, 0.1], [0.72, 0.95, 0.09], [1.0, 1.15, 0.08], [1.28, 1.05, 0.03]]) { const q = [x + s * u * big, y + v * big, zm]; k.rod(p, q, r * big * 1.15, r * big, 6, dark); p = q; } k.bar([x + s * 0.95 * big, y + 1.2 * big, zm], [x + s * 0.72 * big, y + 1.42 * big, zm], 0.04, gold); k.bar([x + s * 1.05 * big, y + 1.02 * big, zm], [x + s * 1.2 * big, y + 0.86 * big, zm], 0.05, red); };
      dragon(a0 + 0.95, 7.65, -1); dragon(a1 - 0.95, 7.65, 1); k.box(0.5, 0.9, 0.5, dark, xm, 7.95, zm); k.hip({ x0: xm - 0.35, x1: xm + 0.35, z0: zm - 0.35, z1: zm + 0.35, e: 8.35, r: 9.9, over: 0.22, roof: shake, trim: dark }); k.bar([xm, 9.8, zm], [xm, 10.7, zm], 0.05, gold);
      for (const s of [-1, 1]) k.at(xm + s * (W - 1.45), 0, zm, s * Math.PI / 2, () => { fan(k, 'high', 0, 5.7, 0.45, gold, { full: true, spokes: 6 }); });
      for (const z of [1, -1]) k.at(xm, 0, zm + z * (D - 1.2), z > 0 ? 0 : Math.PI, () => { for (const x of [-1.8, 0, 1.8]) k.window('up' + x, x, 4.7, 0.5, 0.5, { trim: red, head: false, over: 0 }); });
      const door = (id) => { k.door(0, TOP, 1.05, 2.05, green, { trim: gold, id }); for (const s of [-1, 1]) { k.rod([s * 0.8, TOP, 0.12], [s * 0.8, 2.6, 0.12], 0.12, 0.1, 7, red); for (let i = 0; i < 6; i++) k.rod([s * 0.8, 0.5 + i * 0.36, 0.12], [s * 0.8, 0.58 + i * 0.36, 0.12], 0.145, 0.145, 7, gold); } };
      k.at(xm, 0, b1 + 0.03, 0, () => { door('door'); for (const x of [-3, -1.8, 1.8, 3]) k.window('f' + x, x, 1.7, 0.75, 1.1, { trim: red, sash: gold, box: green, over: 1 }); });
      k.at(xm, 0, b0 - 0.03, Math.PI, () => { door('street'); for (const x of [-3, 3]) k.window('b' + x, x, 1.7, 0.75, 1.1, { trim: red, sash: gold, box: green }); k.lamp(1.3, 2.1, 0.2); });
      for (const s of [-1, 1]) k.at(xm + s * (W + 0.03), 0, zm, s * Math.PI / 2, () => { for (const u of [-1.3, 1.3]) k.window('e' + s + u, u, 1.7, 0.75, 1.1, { trim: red, sash: gold, box: green }); });
      canopy(k, 1.2, a0 - 0.9, { posts: [1.6, 5.2, 9], iron: dark, roof: shake, trim: red, val: red, val2: gold, ridge: 4.0, deep: 0.34 });
      furnish(k, dark, { bench: tar, box: green, at: [6, 25], petals: [0xd9433a, 0xf4efe4, 0xf2c14e] }); luggage(k, 9.3, 2.3);
    },
  },
  // Fells Harbour: rough pink granite and brownstone under one broad low roof, an arch to go in by.
  fellsisland: {
    sign: ['#5a3a30', '#f1e2c6', '700 48px Georgia, serif'], rim: 0x5a3a30, platform: 0x99938a, edge: 0xd2ccbf, coach: [0x5a3a30, 0xe9d5ad, 0x474a4c],
    draw(k, H) {
      const granite = 0xb59a8c, brown = 0x7a4a3a, slate = 0x4f5a5c, green = 0x35544a, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2, e = 2.9;
      for (const [x, z, yaw, len] of [[xm, b1, 0, a1 - a0], [xm, b0, Math.PI, a1 - a0], [a1, zm, Math.PI / 2, b1 - b0], [a0, zm, -Math.PI / 2, b1 - b0]]) k.at(x, 0, z, yaw, () => { for (let y = -0.4, r = 0; y < e; y += 0.36, r++) { let u = -len / 2; while (u < len / 2 - 0.02) { const w = Math.min(len / 2 - u, 0.45 + k.r() * 0.55), low = y < 0.6; k.box(w - 0.02, 0.345, 0.14, rgb(y > 2.2 && y < 2.6 ? brown : granite, (low ? 0.85 : 0.92) + k.r() * 0.2), u + w / 2, y + 0.18, -0.02 + k.r() * 0.05, 'k'); u += w; } } });
      k.hip({ x0: a0, x1: a1, z0: b0, z1: b1, e, r: 5.7, over: 1.15, roof: slate, trim: green }); k.box(a1 - a0 - 0.2, 0.2, b1 - b0 - 0.2, granite, xm, e, zm);
      for (const z of [1, -1]) k.at(xm + (z > 0 ? -1.6 : 1.4), 3.62, zm + z * 2.35, z > 0 ? 0 : Math.PI, () => { fan(k, 'brow', 0, 0, 0.75, green, { spokes: 5, z: 0.12 }); for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI, u = (i + 1) / 8 * Math.PI, R = 1.02; k.quad([Math.cos(t) * R, Math.sin(t) * R, 0.35], [Math.cos(t) * R, Math.sin(t) * R, -1.6], [Math.cos(u) * R, Math.sin(u) * R, -1.6], [Math.cos(u) * R, Math.sin(u) * R, 0.35], rgb(slate, 0.95 + (i % 2) * 0.1)); } });   // eyebrows in the roof
      const arch = (id) => { fan(k, id, 0, 1.55, 0.95, brown, { spokes: 5, rim: 0.42, z: 0.1 }); k.box(1.9, 1.35, 0.06, green, 0, TOP + 0.65, 0.1); for (const s of [-1, 1]) { k.box(0.42, 1.35, 0.16, brown, s * 1.16, TOP + 0.65, 0.08); k.at(s * 0.47, 0, 0.14, 0, () => k.pane(id, -0.36, 0.36, 0.85, 1.42)); } };
      k.at(xm, 0, b1 + 0.1, 0, () => { arch('door'); for (const x of [-2.9, -2, 2, 2.9]) k.window('f' + x, x, 1.6, 0.62, 1.15, { trim: brown, sash: green }); });
      k.at(xm, 0, b0 - 0.1, Math.PI, () => { arch('street'); for (const x of [-2.9, 2.9]) k.window('b' + x, x, 1.6, 0.62, 1.15, { trim: brown, sash: green, box: green }); k.lamp(1.75, 2, 0.2); });
      for (const s of [-1, 1]) k.at(xm + s * ((a1 - a0) / 2 + 0.1), 0, zm, s * Math.PI / 2, () => { for (const u of [-1.1, 0, 1.1]) k.window('e' + s + u, u, 1.6, 0.62, 1.15, { trim: brown, sash: green }); });
      k.chimney(a1 - 1.6, zm, 0.8, 0.8, 4.4, 6.5, brown);
      canopy(k, 1.2, a0 - 0.9, { posts: [1.7, 5.3, 8.9], iron: green, roof: slate, trim: green, val: green, deep: 0.18, ridge: 3.7 });
      furnish(k, green, { bench: 0x8a5a3c, box: brown, at: [12, 10] }); luggage(k, 9.2, 2.3);
    },
  },
  // Braze Peak: a plantation house of a station, pale green boards, a rust red tin roof, a deep porch all round and hibiscus.
  volcano: {
    sign: ['#f6e7c0', '#a8432f', '700 50px Georgia, serif'], rim: 0xa8432f, platform: 0x4b4a4c, edge: 0xb9ab8f, coach: [0xc9562f, 0xf6e7c0, 0x5f5a50],
    draw(k, H) {
      const wall = 0xa9c9a4, white = 0xf6f0df, tin = 0xa8482f, rust = 0xbd6a3f, teal = 0x3f7f7a, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2;
      const x0 = a0 + 1.1, x1 = a1 - 1.1, z0 = b0 + 1.1, z1 = b1 - 1.1, e = 3.2;
      k.box(a1 - a0, 0.1, b1 - b0, 0x9a7f5c, xm, TOP + 0.03, zm); for (let x = a0 + 0.3; x < a1; x += 1.6) for (const z of [b0 + 0.2, b1 - 0.2]) k.box(0.4, 1.2, 0.4, 0x4b4a4c, x, TOP - 0.62, z);
      walls(k, { x0, x1, z0, z1, e, wall, corner: white, foot: null });
      const sheets = (w, d, y0, y1, c) => { for (const [yaw, len, out] of [[0, w, d], [Math.PI, w, d], [Math.PI / 2, d, w], [-Math.PI / 2, d, w]]) k.at(xm, 0, zm, yaw, () => { const n = Math.round(len * 2 / 0.4), run = Math.min(w, d); for (let i = 0; i < n; i++) { const a = -len + i * 2 * len / n, b = a + 2 * len / n, up = u => Math.min(1, (len - Math.abs(u)) / run), A = up(a), B = up(b), Y = t => y0 + (y1 - y0) * t; k.quad([a, y0, out], [b, y0, out], [b, Y(B), out - run * B], [a, Y(A), out - run * A], rgb(i * 7 % 5 === 0 ? rust : c, 0.9 + (i % 2) * 0.16)); } }); };
      sheets((a1 - a0) / 2 + 0.5, (b1 - b0) / 2 + 0.5, 2.75, 5.5, tin); k.box(a1 - a0 + 0.9, 0.12, b1 - b0 + 0.9, white, xm, 2.72, zm, 'u');
      for (const x of [a0 + 0.12, xm - 1.2, xm + 1.2, a1 - 0.12]) for (const z of [b0 + 0.12, b1 - 0.12]) { k.box(0.13, 2.5, 0.13, white, x, 1.5, z); for (const s of [-1, 1]) if (x + s * 0.4 > a0 && x + s * 0.4 < a1) k.bar([x, 2.2, z], [x + s * 0.4, 2.62, z], 0.07, white); }
      for (const x of [a0 + 0.12, a1 - 0.12]) { k.box(0.06, 0.06, b1 - b0 - 0.3, white, x, 1.12, zm); for (let z = b0 + 0.3; z < b1 - 0.2; z += 0.22) k.box(0.04, 0.75, 0.04, white, x, 0.74, z); }
      k.at(xm, 0, z1, 0, () => { k.door(0, TOP, 1, 2.1, teal, { trim: white, id: 'door' }); for (const x of [-1.6, 1.6]) k.window('f' + x, x, 1.75, 0.8, 1.35, { trim: white, shut: teal, slat: true }); });
      k.at(xm, 0, z0, Math.PI, () => { k.door(0, TOP, 1, 2.1, teal, { trim: white, id: 'street' }); for (const x of [-1.6, 1.6]) k.window('b' + x, x, 1.75, 0.8, 1.35, { trim: white, shut: teal, slat: true }); }); k.lamp(xm + 0.9, 2.3, b0 + 0.6); k.lamp(xm + 0.9, 2.3, b1 - 0.6);
      canopy(k, 1.2, a0 - 0.8, { posts: [1.6, 5.1, 8.8], iron: white, roof: tin, trim: white, val: white, deep: 0.16, ridge: 3.6 });
      furnish(k, teal, { bench: 0x9a6b45, box: white, at: [2, 30], petals: [0xe0403a, 0xf08a4b, 0xf4c6d4] });
      palm(k, a1 + 1.3, b0 - 0.8, 6.2, 0.9); palm(k, a0 + 0.4, b0 - 2.2, 4.8, -0.7); for (let i = 0; i < 6; i++) { const x = a0 + 0.6 + i * 1.25; if (Math.abs(x - xm) < 1) continue; k.blob(x, 0.4, b0 - 0.6, 0.5, 0.5, 0x4f7a45, 0.25, 7); for (let j = 0; j < 4; j++) k.blob(x + (k.r() - 0.5) * 0.7, 0.55 + k.r() * 0.35, b0 - 0.9 + k.r() * 0.3, 0.1, 0.1, j % 2 ? 0xe0403a : 0xf08a4b, 0.2, 5); }
      for (let i = 0; i < 3; i++) { k.box(0.5, 0.42, 0.42, 0xb58a5c, -8.3 + i * 0.55, TOP + 0.21, 1.6); if (i < 2) k.box(0.5, 0.42, 0.42, 0xa97c50, -8.05 + i * 0.55, TOP + 0.63, 1.6); }                              // coffee, waiting for the boat
    },
  },
  // Castelbianco: an ochre villa with green shutters, a loggia of round arches in place of iron, cypresses.
  strade: {
    sign: ['#f3ead6', '#7a3a24', '700 44px Georgia, serif'], rim: 0x4a5a48, platform: 0xc3ab86, edge: 0xe9dcc2, coach: [0x6b7a5a, 0xf0e2c0, 0x5a5148],
    draw(k, H) {
      const ochre = 0xdfae66, stone = 0xe6d8bc, tile = 0xb8623f, green = 0x4f6a4e, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2, e = 6, coat = { step: 0.75, lip: 0.004 };
      walls(k, { x0: a0, x1: a1, z0: b0, z1: b1, e, wall: y => y < 0.9 ? rgb(ochre, 0.82) : ochre, ...coat, foot: 0xb9a586, low: 0.95 });
      for (const x of [a0, a1]) for (const z of [b0, b1]) for (let y = TOP; y < e - 0.3; y += 0.5) k.box(0.42 + (Math.round(y * 2) % 2) * 0.16, 0.46, 0.42, rgb(stone, 0.95 + k.r() * 0.08), x - Math.sign(x - xm) * 0.17, y + 0.24, z - Math.sign(z - zm) * 0.17, 'ud');
      k.box(a1 - a0 + 0.16, 0.16, b1 - b0 + 0.16, stone, xm, 3.35, zm); k.box(a1 - a0 + 0.4, 0.22, b1 - b0 + 0.4, stone, xm, e - 0.02, zm);
      k.hip({ x0: a0, x1: a1, z0: b0, z1: b1, e: e + 0.08, r: 7.5, over: 0.55, roof: tile, trim: stone });
      const face = (id, wide) => { for (const x of wide) { fan(k, id + x, x, 1.95, 0.52, stone, { spokes: 4 }); k.box(1.04, 1.7, 0.05, x === 0 ? green : 0x31444c, x, 1.1, 0.03); if (x) k.pane(id + x, x - 0.5, x + 0.5, 0.7, 1.9); for (const s of [-1, 1]) k.box(0.13, 1.7, 0.1, stone, x + s * 0.585, 1.1, 0.04); k.window(id + 'up' + x, x, 4.65, 0.75, 1.35, { trim: stone, shut: green, sash: green, curtain: 0xf0e2c0, box: x ? 0xb8623f : null }); } };
      k.at(xm, 0, b1, 0, () => { face('f', [-2.2, 0, 2.2]); }); k.at(xm, 0, b0, Math.PI, () => { face('b', [-2.2, 0, 2.2]); k.lamp(1.1, 2.5, 0.25); });
      for (const [x, yaw] of [[a0, -Math.PI / 2], [a1, Math.PI / 2]]) k.at(x, 0, zm, yaw, () => { k.window('s' + x, 0, 4.65, 0.75, 1.35, { trim: stone, shut: green, sash: green, curtain: 0xf0e2c0 }); if (x === a1) k.window('l' + x, 0, 1.75, 0.8, 1.3, { trim: stone, shut: green, sash: green }); });
      k.at(xm, 6.9, b1 - 0.9, 0, () => { clock(k, 0, 1.3, 0.55, stone, { r: 0.5, yaw: 0, hang: 0.02, at: [9, 15] }); k.box(1.5, 1.7, 0.5, ochre, 0, 0.6, 0.15); k.box(1.7, 0.16, 0.7, stone, 0, 1.5, 0.15); });
      // The loggia over the platform: arches front and back, a lean of tiles on beams.
      arcade(k, 1.3, a0, 4, 1.15, ochre, { spring: 1.85, top: 2.95, cap: stone }); arcade(k, 1.3, a0, 4, 3.95, ochre, { spring: 1.85, top: 2.95, cap: stone });
      k.at(0, 3.1, 4.3, 0, () => k.slope(1.1, a0, 1.75, 0.75, 0.05, tile, { trim: stone, rake: false })); k.at(0, 3.1, 0.8, Math.PI, () => k.slope(-a0, -1.1, 1.75, 0.75, 0.05, tile, { trim: stone, rake: false })); k.box(a0 - 1.1, 0.12, 0.26, rgb(tile, 0.8), (a0 + 1.1) / 2, 4.0, 2.55); k.poly([[1.1, 3.1, 0.8], [1.1, 3.1, 4.3], [1.1, 3.95, 2.55]], ochre);
      for (let x = 2.6; x < a0; x += 2.5) k.box(0.14, 0.16, 2.8, 0x6e5238, x, 3.0, 2.55);
      furnish(k, 0x3f4a40, { bench: green, box: 0xb8623f, clockAt: null, seats: [-4.2], boxes: [], lamps: [-9.4, -1] }); seat(k, 6.4, 1.75, 2, green, 0x3f4a40); k.lamp(4.0, 2.55, 2.55); k.lamp(8.9, 2.55, 2.55);
      for (const [x, z] of [[-6.2, 1.5], [0.6, 1.5], [a1 + 0.7, b1 + 0.4]]) { k.rod([x, TOP, z], [x, TOP + 0.5, z], 0.22, 0.34, 8, 0xb8623f); k.blob(x, TOP + 0.95, z, 0.45, 0.5, 0x5f7f4a, 0.12, 8); for (let i = 0; i < 6; i++) k.blob(x + Math.cos(i) * 0.4, TOP + 0.8 + (i % 3) * 0.2, z + Math.sin(i) * 0.4, 0.08, 0.08, 0xf2b63c, 0.1, 5); }   // lemon trees in pots
      cypress(k, a1 + 1.5, b0 - 0.4, 8.5); cypress(k, a0 - 0.9, b0 - 0.8, 7.4); cypress(k, a1 + 1.6, b1 + 1.4, 6.6);
    },
  },
  // Pinch Flats: a pink conch cottage with a white tin roof and turquoise shutters, halfway to being a beach bar.
  fattire: {
    sign: ['#2f8f92', '#fff3da', '700 50px Georgia, serif'], rim: 0xfff3da, platform: 0xd8c7a4, edge: 0xf3ead4, coach: [0x2f8f92, 0xfff3da, 0xd9dcd6],
    draw(k, H) {
      const pink = 0xeda79a, white = 0xfdf6e6, tin = 0xd3dad8, sea = 0x2f8f92, sun = 0xf2b84b, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2, e = 3.1;
      walls(k, { x0: a0, x1: a1, z0: b0, z1: b1, e, wall: pink, corner: white, foot: 0xd8cbb0 });
      k.gable({ x0: a0, x1: a1, z0: b0, z1: b1, y0: e, e: e + 0.02, r: 5.2, over: 0.6, rake: 0.5, wall: pink, roof: tin, trim: white, foot: null, sides: 'lr', step: 0.21 });
      for (const [x, s] of [[a0 - 0.5, -1], [a1 + 0.5, 1]]) k.at(x, 0, zm, s * Math.PI / 2, () => { for (let i = -5; i <= 5; i++) { const u = i * 0.3, y = 5.15 - Math.abs(u) * 1.12; k.box(0.05, 0.5 - Math.abs(i) * 0.03, 0.05, white, u, y - 0.25, 0.02); } fan(k, 'gable' + s, 0, 4.0, 0.5, white, { spokes: 5, z: -0.42 }); });
      k.at(xm, 0, b1, 0, () => { k.door(0, TOP, 1, 2.1, sun, { trim: white, id: 'door' }); for (const x of [-1.8, 1.8]) k.window('f' + x, x, 1.75, 0.85, 1.35, { trim: white, shut: sea, slat: true, box: sea }); });
      k.at(xm, 0, b0, Math.PI, () => { k.door(0, 0.2, 1, 2.1, sun, { trim: white, id: 'street' }); for (const x of [-1.8, 1.8]) k.window('b' + x, x, 1.75, 0.85, 1.35, { trim: white, shut: sea, slat: true, box: sea }); k.lamp(0.85, 2.1, 0.22); });
      for (const s of [-1, 1]) k.at(xm + s * (a1 - a0) / 2, 0, zm, s * Math.PI / 2, () => k.window('e' + s, 0, 1.75, 0.85, 1.35, { trim: white, shut: sea, slat: true }));
      canopy(k, 1.2, a0 - 0.8, { posts: [1.6, 5.1, 8.6], iron: white, roof: tin, trim: white, val: sea, val2: white, ridge: 3.55 });
      furnish(k, sea, { bench: sun, box: white, at: [1, 5], petals: [0xe8508a, 0xf08a4b, 0xf4d35e] }); luggage(k, 9.0, 2.3);
      palm(k, a1 + 1.2, b1 + 1.2, 5.6, 0.8); palm(k, a0 - 0.6, b0 - 1.1, 6.6, -1.1);
      for (const [x, c] of [[a0 + 1, 0xf2b84b], [a0 + 1.45, 0xe8508a], [a0 + 1.9, 0x2f8f92]]) k.at(x, 1.35, b0 - 0.16, 0, () => { k.blob(0, 0, 0, 0.19, 1.15, c, 0, 8); k.box(0.03, 2.1, 0.4, white, 0, 0, 0, 'fk'); }, 0.09);                                        // surfboards against the wall
    },
  },
  // Wrenchberg Central: the city's front door. Brick and cream stone, a green copper roof in one round sweep, a wheel for a window at each end.
  wheelhouse: {
    sign: ['#22312e', '#e8c878', '700 46px Georgia, serif'], rim: 0xe8c878, platform: 0xa39c90, edge: 0xe2dac8, coach: [0x22403a, 0xe8c878, 0x3f4a47], over: 4.0,
    draw(k, H) {
      const brick = 0x9c4f3c, stone = 0xe4d8bf, copper = 0x6fa893, iron = 0x22403a, gold = 0xd9b45a, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2, D = (b1 - b0) / 2, e = 4.4, N = 12;
      walls(k, { x0: a0, x1: a1, z0: b0, z1: b1, e, wall: y => y < 0.9 ? stone : brick, step: 0.16, lip: 0.008, foot: 0xb9ad96 });
      k.box(a1 - a0 + 0.3, 0.3, b1 - b0 + 0.3, stone, xm, e + 0.05, zm);
      const R = D + 0.35, H2 = 3.6, P = i => { const t = i / N * Math.PI; return [zm + Math.cos(t) * R, e + 0.2 + Math.sin(t) * H2]; };                        // the roof: a barrel along the platform, ribbed
      for (let i = 0; i < N; i++) { const [z1, y1] = P(i), [z2, y2] = P(i + 1), n = 12; for (let j = 0; j < n; j++) { const u0 = a0 - 0.3 + j * (a1 - a0 + 0.6) / n, u1 = u0 + (a1 - a0 + 0.6) / n; k.quad([u0, y1, z1], [u1, y1, z1], [u1, y2, z2], [u0, y2, z2], rgb(i > 3 && i < 8 && j > 1 && j < 10 ? 0x9fc3c4 : copper, 0.9 + ((i + j) % 2) * 0.12)); } }
      for (let j = 0; j <= 6; j++) { const u = a0 - 0.3 + j * (a1 - a0 + 0.6) / 6; for (let i = 0; i < N; i++) { const [z1, y1] = P(i), [z2, y2] = P(i + 1); k.bar([u, y1 + 0.04, z1], [u, y2 + 0.04, z2], 0.12, rgb(copper, 0.75)); } }
      for (const [x, s] of [[a0 - 0.3, -1], [a1 + 0.3, 1]]) k.at(x, 0, zm, s * Math.PI / 2, () => {                                                         // the ends: a wheel, all spokes
        k.poly(Array.from({ length: N + 1 }, (_, i) => [Math.cos(i / N * Math.PI) * R, e + 0.2 + Math.sin(i / N * Math.PI) * H2, 0]), stone); fan(k, 'wheel' + s, 0, e + 0.45, 2.2, iron, { spokes: 16, hub: 0.3, rim: 0.2, z: 0.05 }); k.at(0, e + 0.45, 0.14, 0, () => { k.ring(1.2, 0.05, 20, gold, 0.04); });
        for (const u of [-1.7, 0, 1.7]) k.window('e' + s + u, u, 2.3, 1, 2.3, { trim: stone, sash: iron, over: 2 }); });
      const hall = (id) => { for (const x of [-4.4, -2.75, 2.75, 4.4]) k.window(id + x, x, 2.25, 1.05, 2.3, { trim: stone, sash: iron, over: 2, box: id === 'b' ? iron : null }); for (const x of [-0.85, 0.85]) k.door(x, TOP, 1.35, 2.4, iron, { trim: stone, id: id + 'door', knob: gold }); for (const x of [-3.6, -1.85, 1.85, 3.6, -5.4, 5.4]) k.box(0.36, e - TOP, 0.14, stone, x, (e + TOP) / 2, 0.05, 'kud'); fan(k, id + 'over', 0, 2.95, 0.95, stone, { spokes: 9, z: 0.06 }); };
      k.at(xm, 0, b1, 0, () => { hall('f'); }); k.at(xm, 0, b0, Math.PI, () => { hall('b'); for (const s of [-1, 1]) k.lamp(s * 1.85, 2.7, 0.3, { size: 0.24, tall: 0.34, hood: gold }); });
      k.at(xm, e + 3.6, zm, 0, () => { for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2; k.rod([Math.cos(t) * 0.75, 0, Math.sin(t) * 0.75], [Math.cos(t) * 0.75, 1.3, Math.sin(t) * 0.75], 0.07, 0.07, 5, stone); } k.rod([0, 1.3, 0], [0, 1.5, 0], 1, 1, 12, stone); k.rod([0, 1.5, 0], [0, 2.1, 0], 0.9, 0.5, 12, copper); k.rod([0, 2.1, 0], [0, 2.4, 0], 0.5, 0.05, 12, copper); k.lamp(0, 0.75, 0, { size: 0.4, tall: 0.6, reach: 3, hang: false }); k.bar([0, 2.3, 0], [0, 3.2, 0], 0.05, gold); for (const y of [0, Math.PI / 2]) k.at(0, 3.45, 0, y, () => k.ring(0.32, 0.05, 14, gold, 0.05)); });
      canopy(k, 0.9, a0 - 0.45, { posts: [1.4, 4.7, 8, 10.9], iron, roof: 0xaecbc9, trim: iron, val: gold, val2: iron, eave: 3.2, ridge: 3.95, step: 0.6, deep: 0.26 });
      clock(k, 6.35, 3.2, 2.55, gold, { r: 0.42, at: [10, 9] }); furnish(k, iron, { clockAt: null, bench: 0x9a5b3c, box: stone, boxes: [9.4, -6.2], seats: [3, -4.2] }); luggage(k, 6.6, 2.0);
    },
  },
  // Harvard Square: a brick pavilion with a bowed copper roof, white windows, black ironwork.
  harvard: {
    sign: ['#7a2230', '#f6efe0', '700 50px Georgia, serif'], rim: 0x232527, platform: 0xa4998c, edge: 0xddd4c4, coach: [0x7a2230, 0xf1e8d6, 0x3e4143],
    draw(k, H) {
      const brick = 0x96503f, stone = 0xe9e0cf, copper = 0x7bb09c, iron = 0x232527, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2, e = 3.5, N = 10, R = (b1 - b0) / 2 + 0.75;
      walls(k, { x0: a0, x1: a1, z0: b0, z1: b1, e, wall: y => (y > 3.1 ? stone : brick), step: 0.15, lip: 0.006, corner: stone, foot: 0xa9a196 });
      const P = i => { const t = i / N * 2 - 1; return [zm - t * R, e + 0.05 + 1.15 * (1 - t * t)]; };
      for (let i = 0; i < N; i++) { const [z1, y1] = P(i), [z2, y2] = P(i + 1); for (let j = 0; j < 10; j++) { const u0 = a0 - 0.6 + j * (a1 - a0 + 1.2) / 10, u1 = u0 + (a1 - a0 + 1.2) / 10; k.quad([u0, y1, z1], [u1, y1, z1], [u1, y2, z2], [u0, y2, z2], rgb(copper, 0.92 + ((i + j) % 2) * 0.1)); } k.quad([a0 - 0.6, y2 - 0.1, z2], [a1 + 0.6, y2 - 0.1, z2], [a1 + 0.6, y1 - 0.1, z1], [a0 - 0.6, y1 - 0.1, z1], stone); }
      for (const [x, s] of [[a0 - 0.6, -1], [a1 + 0.6, 1]]) for (let i = 0; i < N; i++) { const [z1, y1] = P(i), [z2, y2] = P(i + 1); k.bar([x, y1 - 0.05, z1], [x, y2 - 0.05, z2], 0.17, stone); }
      for (const [x, s] of [[a0, -1], [a1, 1]]) k.at(x, 0, zm, s * Math.PI / 2, () => { k.poly(Array.from({ length: N + 1 }, (_, i) => { const t = 1 - i / N * 2; return [t * (b1 - b0) / 2, e - 0.05 + 1.05 * (1 - t * t), 0.01]; }), stone); fan(k, 'g' + s, 0, 3.55, 0.75, iron, { spokes: 7 }); for (const u of [-1.3, 0, 1.3]) k.window('e' + s + u, u, 1.75, 0.8, 1.7, { trim: stone, sash: WHITEISH, over: 2 }); });
      const side = (id) => { for (const x of [-3.1, -1.8, 1.8, 3.1]) k.window(id + x, x, 1.75, 0.85, 1.7, { trim: stone, sash: WHITEISH, over: 2, box: id === 'b' ? iron : null }); k.door(0, TOP, 1.4, 2.25, iron, { trim: stone, id: id + 'd' }); };
      k.at(xm, 0, b1, 0, () => side('f')); k.at(xm, 0, b0, Math.PI, () => { side('b'); for (const s of [-1, 1]) k.lamp(s * 1.05, 2.2, 0.24); });
      k.at(xm, e + 1.1, zm, 0, () => { k.box(1.1, 0.7, 1.1, WHITEISH, 0, 0.3, 0); for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) k.box(0.12, 1, 0.12, WHITEISH, x, 1.1, z); k.lamp(0, 1.05, 0, { size: 0.24, tall: 0.34, hang: false, reach: 2 }); k.box(1.2, 0.12, 1.2, WHITEISH, 0, 1.62, 0); k.rod([0, 1.66, 0], [0, 2.05, 0], 0.55, 0.36, 10, copper); k.rod([0, 2.05, 0], [0, 2.3, 0], 0.36, 0.04, 10, copper); k.bar([0, 2.2, 0], [0, 2.9, 0], 0.04, 0xc9a24a); });
      canopy(k, 1.2, a0 - 1.1, { posts: [1.6, 5.1, 8.9], iron, roof: copper, trim: iron, val: iron, deep: 0.14, ridge: 3.35, step: 0.5 });
      furnish(k, iron, { bench: 0x8a5a3c, box: 0x96503f, at: [9, 7] });
      k.at(-8.2, TOP, 1.5, 0, () => { k.box(1.3, 0.8, 0.6, 0x3f5a4a, 0, 0.4, 0); for (let i = 0; i < 4; i++) k.box(0.27, 0.05, 0.4, [0xf4efe4, 0xe0c25a, 0xc9d3dc, 0xe6a08a][i], -0.48 + i * 0.32, 0.83, 0); });                                       // the papers
    },
  },
  // Dropout: a little mission of a station, white walls, a scalloped front with a bell in it, palms.
  dropout: {
    sign: ['#f6eedd', '#b0532f', '700 50px Georgia, serif'], rim: 0xb0532f, platform: 0xcdb58e, edge: 0xefe3c9, coach: [0xd0672f, 0xf6eedd, 0x6b6258],
    draw(k, H) {
      const white = 0xf4ecda, tile = 0xc06a42, blue = 0x3f7f9a, wood = 0x6e4a30, { a0, a1, b0, b1 } = H, xm = (a0 + a1) / 2, zm = (b0 + b1) / 2, e = 3.1;
      walls(k, { x0: a0, x1: a1, z0: b0, z1: b1, e, wall: white, step: 0.8, lip: 0.003, foot: 0xcdbb9a, low: 0.94 }); k.at(0, e, b1, 0, () => k.slope(a0 + 0.3, a1 - 0.3, (b1 - b0) / 2, 1.2, 0.35, tile, { trim: white, rake: false })); k.at(0, e, b0, Math.PI, () => k.slope(-a1 + 0.3, -a0 - 0.3, (b1 - b0) / 2, 1.2, 0.35, tile, { trim: white, rake: false }));
      for (const [x, s] of [[a0, -1], [a1, 1]]) k.at(x, 0, zm, s * Math.PI / 2, () => {                                                                       // the scalloped front, with a bell in an arch at the top
        const d = (b1 - b0) / 2 + 0.12, O = [[d, 0.4], [d, 3.5], [d - 0.5, 3.6], [d - 0.8, 4.2], [d - 1.4, 4.35], [0.75, 5.0], [0.65, 5.7], [0.35, 6.05], [0, 6.15]], F = [...O, ...O.slice(0, -1).reverse().map(([u, y]) => [-u, y])], f = 0.16;
        for (let i = 1; i < O.length; i++) for (const t of [-1, 1]) { const [u0, y0] = O[i - 1], [u1, y1] = O[i], q = [[0, y0, f], [t * u0, y0, f], [t * u1, y1, f], [0, y1, f]], w = q.map(([u, y]) => [u, y, -f]); k.poly(t > 0 ? q : q.slice().reverse(), white); k.poly(t > 0 ? w.reverse() : w, white); const a = [t * u0, y0, f], b = [t * u0, y0, -f], c = [t * u1, y1, -f], g = [t * u1, y1, f]; k.quad(...(t > 0 ? [a, b, c, g] : [g, c, b, a]), rgb(tile, 1.05)); }
        fan(k, 'bell' + s, 0, 4.95, 0.36, tile, { spokes: 1, z: 0.17, hub: 0 }); k.rod([0, 5.12, 0.3], [0, 4.82, 0.3], 0.07, 0.2, 8, 0xc9a24a); k.at(0, 0, 0.17, 0, () => { if (s > 0) { fan(k, 'rose', 0, 2.2, 0.55, blue, { full: true, spokes: 8 }); } else k.window('in', 0, 1.7, 0.9, 1.3, { trim: wood, sash: blue }); }); });
      k.at(xm, 0, b1, 0, () => { k.door(-0.9, TOP, 1.05, 2.15, blue, { trim: wood, id: 'door' }); k.window('f', 1.3, 1.7, 0.9, 1.25, { trim: wood, sash: blue, box: tile }); }); k.at(xm, 0, b0, Math.PI, () => { k.door(0, 0.2, 1.05, 2.15, blue, { trim: wood, id: 'street' }); for (const x of [-1.8, 1.8]) k.window('b' + x, x, 1.7, 0.9, 1.25, { trim: wood, sash: blue, box: tile }); k.lamp(0.9, 2.1, 0.22); });
      arcade(k, 1.3, a0 - 0.1, 4, 1.15, white, { spring: 1.75, top: 2.85, cap: rgb(white, 1.04) }); arcade(k, 1.3, a0 - 0.1, 4, 3.95, white, { spring: 1.75, top: 2.85, cap: rgb(white, 1.04) }); k.at(0, 3.0, 4.3, 0, () => k.slope(1.1, a0, 1.75, 0.7, 0.05, tile, { trim: white, rake: false })); k.at(0, 3.0, 0.8, Math.PI, () => k.slope(-a0, -1.1, 1.75, 0.7, 0.05, tile, { trim: white, rake: false })); k.box(a0 - 1.1, 0.12, 0.26, rgb(tile, 0.8), (a0 + 1.1) / 2, 3.85, 2.55); k.poly([[1.1, 3, 0.8], [1.1, 3, 4.3], [1.1, 3.8, 2.55]], white);
      furnish(k, wood, { bench: blue, box: tile, clockAt: null, seats: [-4.2], boxes: [-6.2] }); seat(k, 6.3, 1.75, 2, blue, wood); k.lamp(3.9, 2.45, 2.55); k.lamp(8.8, 2.45, 2.55); clock(k, -2.4, 2.9, 1.5, wood, { at: [4, 20], hang: 0.05 }); k.bar([-2.4, TOP, 1.5], [-2.4, 2.3, 1.5], 0.1, wood);
      palm(k, a1 + 1.4, b1 + 1, 7, 0.9); palm(k, a1 + 1.8, b0 - 0.4, 5.6, 1.2); palm(k, -9.6, -0.6, 6.4, -0.8);
      for (const [x, c] of [[1.7, 0xd0672f], [2.0, 0x3f7f9a]]) k.at(x, TOP + 0.42, 1.42, 0, () => { k.box(0.2, 0.82, 0.03, c, 0, 0, 0); for (const y of [-0.27, 0.27]) k.box(0.24, 0.07, 0.07, 0xf2e7c9, 0, y, 0.05); }, -0.18);                              // two boards left against the pier
    },
  },
  // The Big Ring: under Hollis Central's own roof (stationMesh.js hollis()), in the town's brick and the Loop Line's red and cream.
  fourwinds: {
    sign: ['#7a1f1a', '#f4f1e6', '700 48px Georgia, serif'], rim: 0xc9a24a, platform: 0x9a5a48, edge: 0xe2dac8, coach: [0xa8322a, 0xf1e7cf, 0x4b4f54],
    draw(k) {
      const iron = 0x2f4a42, cream = 0xf1e7cf, red = 0x8a2f26;
      canopy(k, 1.2, 9.4, { posts: [1.7, 5.3, 8.9], iron, roof: red, trim: cream, val: cream, val2: red });
      furnish(k, iron, { bench: 0x9a5b3c, box: red, at: [10, 9], boxes: [6.8, -6.2] }); luggage(k, 9.0, 1.9);
    },
  },
};
