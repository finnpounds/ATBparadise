// The Loop Line's stations, drawn (trains.js runs the trains; railway.js says where everything is): Hollis Central, a round hall of iron and glass over the street where the four lines meet, and each halt in the
// style of its own town, its lift tower with it (Finn, 2026-12-28: "make the train stations beautiful too ... styles that match towns"). Made with the houses' builder (homeMesh.js Kit), so they light up at dusk.
// Looks only: every pier, platform and tower stands where it did.
import { Kit, rgb, IRON } from './homeMesh.js';
import { column, canopy, clock, seat, flowers } from './stationKit.js';

const BRICK = 0x9c4f3c, CREAM = 0xe9dfc8, GREEN = 0x2f4a42, COPPER = 0x6fa893, GLASS = 0xa9cdd4, GOLD = 0xd9b45a;

// Hollis Central: hub { x, y, z, facing }, the lines' headings out from it.
export function hollis(world, hub, lines) {
  const k = new Kit(77), N = 24, R = 8.3, S = 4.35, ring = (r, i, y) => { const t = i / N * Math.PI * 2; return [Math.sin(t) * r, y, Math.cos(t) * r]; };
  k.at(hub.x, hub.y, hub.z, 0, () => {
    // The floor, on four piers of brick (their places are railway.js's), and a cornice round it.
    const disc = (r, y, c, up = 1) => { for (let i = 0; i < N; i++) { const a = [0, y, 0], b = ring(r, i, y), d = ring(r, i + 1, y); k.poly(up > 0 ? [a, b, d] : [a, d, b], rgb(c, 0.94 + (i % 2) * 0.08)); } };
    const band = (r0, y0, r1, y1, c, odd = 0.05) => { for (let i = 0; i < N; i++) k.quad(ring(r0, i, y0), ring(r0, i + 1, y0), ring(r1, i + 1, y1), ring(r1, i, y1), rgb(c, 1 + (i % 2 ? odd : -odd))); };
    disc(9.4, -1.35, 0xe6dcc6, -1); band(9.4, -1.35, 9.7, -1.0, CREAM); band(9.7, -1.0, 9.3, -0.85, BRICK); band(9.3, -0.85, 9.3, -0.3, BRICK, 0.03); band(9.3, -0.3, 9.7, -0.18, CREAM); band(9.7, -0.18, 9.7, -0.02, CREAM); disc(9.7, -0.02, 0xb3a894); disc(7.7, 0.24, 0xc4b79f); band(7.7, -0.02, 7.7, 0.24, CREAM);
    const ox = Math.round(Math.sin(hub.facing)) * 2.3, oz = Math.round(Math.cos(hub.facing)) * 2.3;
    for (const [px, pz] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) {
      const past = px * ox + pz * oz > 0 ? 1 : 0, x = px + ox * past, z = pz + oz * past, g = world.height(hub.x + x, hub.z + z, false) - hub.y - 1;
      k.box(1.3, -1.3 - g, 1.3, BRICK, x, (g - 1.3) / 2, z, 'ud'); k.box(1.5, 1.7, 1.5, CREAM, x, g + 0.95, z, 'd'); for (const y of [-2.1, -1.55]) k.box(1.5, 0.22, 1.5, CREAM, x, y, z);
      const q = Math.hypot(x, z), tx = x / q * 8.6, tz = z / q * 8.6; k.bar([x, -1.5, z], [tx, -1.2, tz], 0.7, rgb(BRICK, 0.9)); if (past) k.box(Math.abs(ox) + 1.2, 0.5, Math.abs(oz) + 1.2, 0x8c8478, x - ox / 2, -1.12, z - oz / 2);
    }
    // Iron columns round it, but where a line comes in, and arches from each to the next.
    const inTheWay = i => { const [x, , z] = ring(R, i, 0); return lines.some(l => x * l.ux + z * l.uz > 0 && Math.abs(x * l.uz - z * l.ux) < 2.35); };
    for (let i = 0; i < N; i++) if (!inTheWay(i)) { const [x, , z] = ring(R, i, 0); column(k, x, z, S, GREEN, { r: 0.1, brackets: '', y: 0, foot: CREAM }); }
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2; if (inTheWay(i) || inTheWay(i + 1)) continue; let p = null; for (let j = 0; j <= 6; j++) { const t = a + (b - a) * j / 6, q = [Math.sin(t) * R, S - 0.75 + 0.7 * Math.sin(j / 6 * Math.PI), Math.cos(t) * R]; if (p) k.bar(p, q, 0.07, GREEN); p = q; } if (i % 2) for (const y of [0.6, 1.05]) k.bar(ring(R, i, y), ring(R, i + 1, y), 0.05, GREEN); }
    band(R + 0.25, S, R + 0.25, S + 0.5, CREAM); band(R - 0.1, S + 0.5, R - 0.1, S, CREAM); band(R - 0.1, S, R + 0.25, S, GREEN); band(R + 0.25, S + 0.5, R + 0.55, S + 0.62, GOLD); band(R + 0.55, S + 0.62, R, S + 0.75, GREEN);
    // The dome: green ribs and glass, which the lamps inside light.
    const M = 6, prof = j => { const t = j / M * Math.PI / 2 * 0.86; return [R * Math.cos(t), S + 0.7 + 5.2 * Math.sin(t)]; }, from = k.P.length / 3, w = [];
    for (let j = 0; j < M; j++) { const [r0, y0] = prof(j), [r1, y1] = prof(j + 1); for (let i = 0; i < N; i++) { const c = j === 0 ? COPPER : rgb(GLASS, 0.9 + ((i * 5 + j * 3) % 4) * 0.05), f = k.P.length / 3; k.quad(ring(r0, i, y0), ring(r0, i + 1, y0), ring(r1, i + 1, y1), ring(r1, i, y1), c); k.quad(ring(r1, i, y1 - 0.05), ring(r1, i + 1, y1 - 0.05), ring(r0, i + 1, y0 - 0.05), ring(r0, i, y0 - 0.05), j ? 0xe4f3f5 : c); for (let n = f; n < k.P.length / 3; n++) w.push(j === 0 ? 0 : 0.8 - j * 0.07); } }
    k.shine('dome', from, w, [0, S + 1.5, 0], 6, 6, 7);
    for (let j = 0; j < M; j++) { const [r0, y0] = prof(j), [r1, y1] = prof(j + 1); for (let i = 0; i < N; i += 2) k.bar(ring(r0 + 0.04, i, y0 + 0.02), ring(r1 + 0.04, i, y1 + 0.02), 0.13, GREEN); if (j) for (let i = 0; i < N; i++) k.bar(ring(r0 + 0.02, i, y0), ring(r0 + 0.02, i + 1, y0), 0.09, GREEN); }
    const [r9, y9] = prof(M); band(r9 + 0.15, y9 - 0.1, r9 + 0.15, y9 + 0.15, CREAM); disc(r9 + 0.15, y9 + 0.15, COPPER);
    for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2, x = Math.sin(t) * r9 * 0.85, z = Math.cos(t) * r9 * 0.85; k.rod([x, y9, z], [x, y9 + 1.2, z], 0.07, 0.07, 5, CREAM); } k.lamp(0, y9 + 0.7, 0, { size: 0.5, tall: 0.6, reach: 3, hang: false });
    k.rod([0, y9 + 1.2, 0], [0, y9 + 1.35, 0], r9 + 0.1, r9 + 0.1, 12, CREAM); k.rod([0, y9 + 1.35, 0], [0, y9 + 2.0, 0], r9, r9 * 0.5, 12, COPPER); k.rod([0, y9 + 2.0, 0], [0, y9 + 2.4, 0], r9 * 0.5, 0.05, 12, COPPER); k.bar([0, y9 + 2.3, 0], [0, y9 + 3.4, 0], 0.06, GOLD); for (const y of [0, Math.PI / 2]) k.at(0, y9 + 3.6, 0, y, () => k.ring(0.34, 0.06, 14, GOLD, 0.06));   // the Big Ring, on top
    // Benches back to back in the middle of it under a clock, and tubs of flowers.
    k.rod([0, 0.24, 0], [0, 3.2, 0], 0.12, 0.08, 8, GREEN); for (const y of [0, Math.PI / 2]) clock(k, 0, 3.55, 0, GOLD, { r: 0.42, yaw: y, hang: 0.02 });
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2 + 0.6, () => { seat(k, 0, 1.0, 1.5, 0x9a5b3c, IRON, { y: 0.24 }); flowers(k, 1.35, 1.35, 0.7, 0.7, 0.24, BRICK); });
    // Its lift, a clock tower of brick down to the street.
    const tx = 9.5, tz = 9.5, top = 8.4, foot = world.height(hub.x + tx, hub.z + tz, false) - hub.y;
    k.at(tx, 0, tz, 0, () => {
      k.box(3, top - foot + 1, 3, BRICK, 0, (top + foot - 1) / 2, 0, 'ud'); k.box(3.3, 1.9, 3.3, CREAM, 0, foot + 0.4, 0, 'd');
      for (const x of [-1.4, 1.4]) for (const z of [-1.4, 1.4]) k.box(0.45, top - foot - 1, 0.45, rgb(BRICK, 1.1), x, (top + foot) / 2 + 0.4, z, 'ud');
      for (const y of [-0.6, 4.6, top]) k.box(3.5, 0.3, 3.5, CREAM, 0, y, 0);
      for (let i = 0; i < 4; i++) k.at(Math.sin(i * Math.PI / 2) * 1.5, 0, Math.cos(i * Math.PI / 2) * 1.5, i * Math.PI / 2, () => {
        clock(k, 0, 7.55, 0.02, GOLD, { r: 0.95, yaw: 0, hang: 0.02 }); for (let y = foot + 4.2; y < 4; y += 2.6) if (y < -1.8 || y > 0.4) k.window('t' + i + y, 0, y, 0.8, 1.5, { trim: CREAM, sash: GREEN, over: 1 });
        if (i !== 1) { k.box(1.5, 2.6, 0.08, GREEN, 0, foot + 1.45, 0.18); for (const s of [-0.36, 0.36]) k.at(s, 0, 0.2, 0, () => k.pane('lift' + i, -0.3, 0.3, foot + 1.1, foot + 2.5)); k.box(1.9, 0.2, 0.3, CREAM, 0, foot + 2.85, 0.2); }
      });
      k.hip({ x0: -1.75, x1: 1.75, z0: -1.75, z1: 1.75, e: top + 0.15, r: top + 3.4, over: 0.25, roof: COPPER, trim: CREAM }); k.bar([0, top + 3.2, 0], [0, top + 4.4, 0], 0.06, GOLD); k.blob(0, top + 3.6, 0, 0.16, 0.16, GOLD, 0, 8);
    });
  });
  for (const w of k.windows) w.evening = 1;
  return k.build();
}

// A halt's look: the roof over its platforms and its lift tower, by the town it is in. Each draws one platform's shelter (x along it, z toward the track, y 0 a foot or so under the platform's top) and the tower,
// `t` tall, 1.4 m to a side, its door toward -z.
const POSTS = [-8.6, -2.9, 2.9, 8.6];
const LOOKS = {
  // Shiosai, by the bay: vermilion posts, dark tiles turned up at the corners, paper lanterns.
  'Shiosai Halt': {
    shelter(k) {
      const red = 0xb8402c, tile = 0x3e454c, wood = 0x6a4a34;
      for (const x of POSTS) for (const z of [2.45, 3.95]) k.box(0.18, 2.75, 0.18, red, x, 1.6, z, 'ud'); for (const z of [2.45, 3.95]) { k.box(18.4, 0.18, 0.14, red, 0, 2.9, z); k.box(18.4, 0.1, 0.1, red, 0, 2.6, z); }
      for (const [s, z] of [[1, 4.75], [-1, 1.65]]) for (let i = 0; i < 12; i++) { const a = -9.9 + i * 1.65, b = a + 1.65, up = u => 0.42 * Math.abs(u / 9.9) ** 5, m = 3.2, q = [[a, 3.0 + up(a), z], [b, 3.0 + up(b), z], [b, 3.42 + up(b) * 0.5, (z + m) / 2], [a, 3.42 + up(a) * 0.5, (z + m) / 2], [b, 4.05 + up(b) * 0.3, m], [a, 4.05 + up(a) * 0.3, m]], f = (o, c) => k.quad(...(s > 0 ? o : [o[1], o[0], o[3], o[2]]), c); f([q[0], q[1], q[2], q[3]], rgb(tile, 0.95 + (i % 2) * 0.14)); f([q[3], q[2], q[4], q[5]], rgb(tile, 1.05 + (i % 2) * 0.14)); f([q[1], q[0], q[3], q[2]].map(p => [p[0], p[1] - 0.05, p[2]]), wood); }
      k.box(19.8, 0.22, 0.3, rgb(tile, 0.8), 0, 4.12, 3.2); for (const s of [-1, 1]) { k.blob(s * 9.8, 4.36, 3.2, 0.24, 0.3, tile, 0.1, 6); k.poly(s > 0 ? [[9.6, 3.05, 4.4], [9.6, 3.05, 2.0], [9.6, 4, 3.2]] : [[-9.6, 3.05, 2.0], [-9.6, 3.05, 4.4], [-9.6, 4, 3.2]], 0xf1e7d2); }
      for (const x of [-5.7, 0, 5.7]) { k.rod([x, 2.28, 3.2], [x, 2.62, 3.2], 0.16, 0.16, 8, red); k.lamp(x, 2.42, 3.2, { size: 0.3, tall: 0.42, hood: red, reach: 4.5 }); } for (const x of [-5.7, 5.7]) seat(k, x, 2.6, 2.2, wood, 0x33302c, { y: 0.25, back: false }); flowers(k, 0, 2.5, 1.2, 0.4, 0.25, 0x3f4a44, [0xf2b8c6, 0xf6dfe6, 0xe58aa0]);
    },
    tower(k, t) {
      const wall = 0xf0e8d8, wood = 0x5f4433, tile = 0x3e454c, red = 0xb8402c;
      k.box(2.7, t + 1, 2.7, wall, 0, (t - 1) / 2, 0, 'ud'); k.box(3, 1.5, 3, 0x6f7370, 0, 0.1, 0, 'd'); for (const x of [-1.32, 1.32]) for (const z of [-1.32, 1.32]) k.box(0.2, t, 0.2, wood, x, t / 2, z, 'ud');
      for (const [y, o] of [[t - 3.3, 0.75], [t - 0.1, 0.9]]) { k.hip({ x0: -1.45, x1: 1.45, z0: -1.45, z1: 1.45, e: y, r: y + (o > 0.8 ? 2.2 : 0.9), over: o, roof: tile, trim: red }); for (const a of [0, 1, 2, 3]) { const d = 1.45 + o, s = [[1, 1], [1, -1], [-1, -1], [-1, 1]][a]; k.bar([s[0] * d * 0.9, y - 0.05, s[1] * d * 0.9], [s[0] * (d + 0.25), y + 0.3, s[1] * (d + 0.25)], 0.13, tile); } } k.bar([0, t + 2, 0], [0, t + 3.4, 0], 0.07, 0xc9a24a); for (const y of [2.4, 2.7, 3]) k.rod([0, t + y, 0], [0, t + y + 0.05, 0], 0.17, 0.17, 8, 0xc9a24a);
    }, trim: 0x5f4433, door: 0xb8402c,
  },
  // Hoodoo, in the red rock: thick adobe, poles through it, a flat roof of sticks.
  'Hoodoo Halt': {
    shelter(k) {
      const mud = 0xc98a5e, pole = 0x8a6244, blue = 0x3f8f98;
      for (const x of POSTS) for (const z of [2.45, 3.95]) { k.rod([x, 0.25, z], [x, 2.9, z], 0.14, 0.12, 7, pole); k.box(0.7, 0.16, 0.2, pole, x, 2.85, z); }
      for (const z of [2.45, 3.95]) k.rod([-9.6, 3.05, z], [9.6, 3.05, z], 0.14, 0.14, 7, pole); for (let x = -9.2; x < 9.4; x += 1.02) k.rod([x, 3.26, 1.75], [x, 3.26, 4.75], 0.09, 0.09, 6, rgb(pole, 0.9 + k.r() * 0.25)); for (let i = 0; i < 38; i++) k.box(0.4, 0.05, 2.7 + k.r() * 0.3, rgb(0xb5936a, 0.85 + k.r() * 0.3), -9.4 + i * 0.505, 3.38, 3.22);
      k.box(4.2, 1.9, 0.5, mud, 0, 1.1, 2.2, 'd'); k.box(4.4, 0.16, 0.6, rgb(mud, 1.1), 0, 2.08, 2.2); k.at(0, 0, 2.46, 0, () => { for (const x of [-1.2, 1.2]) k.window('w' + x, x, 1.35, 0.7, 0.7, { trim: blue, over: 1, head: false }); });
      seat(k, 0, 2.95, 2.2, blue, pole, { y: 0.25 }); for (const x of [-5.7, 5.7]) { seat(k, x, 2.65, 2, pole, pole, { y: 0.25 }); k.lamp(x, 2.65, 3.2, { size: 0.2, tall: 0.26, reach: 4.5 }); }
      for (const [x, z] of [[-3.4, 2.5], [3.5, 2.55], [7.4, 2.5]]) { k.rod([x, 0.25, z], [x, 0.65, z], 0.2, 0.28, 8, 0xb0603a); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.bar([x, 0.62, z], [x + Math.cos(a) * 0.3, 1.0 + (i % 2) * 0.2, z + Math.sin(a) * 0.3], 0.07, 0x6f9470); } }
    },
    tower(k, t) {
      const mud = 0xc98a5e, pole = 0x8a6244; const sides = (w0, w1, y0, y1, c) => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2, () => k.quad([-w0, y0, w0], [w0, y0, w0], [w1, y1, w1], [-w1, y1, w1], c)); };
      sides(1.75, 1.4, -1, t * 0.55, mud); sides(1.4, 1.28, t * 0.55, t + 0.7, rgb(mud, 1.06)); k.box(2.56, 0.3, 2.56, rgb(mud, 0.8), 0, t + 0.3, 0); for (const x of [-1.05, 1.05]) for (const z of [-1.05, 1.05]) k.blob(x, t + 0.7, z, 0.36, 0.3, mud, 0.1, 6);
      for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * Math.PI / 2, () => { for (const x of [-0.8, 0, 0.8]) k.rod([x, t - 0.35, 1.2], [x, t - 0.35, 1.95], 0.1, 0.09, 6, pole); });
    }, trim: 0x3f8f98, door: 0x3f8f98,
  },
  // Driftwood, at the headland: silver boards and white trim, and the lift is in a lighthouse.
  'Driftwood Halt': {
    shelter(k) {
      const grey = 0x9aa09c, white = 0xf3efe4, navy = 0x2f4a60;
      canopy(k, -9.4, 9.4, { z0: 1.75, z1: 4.75, rear: 2.45, front: 3.95, posts: POSTS, iron: white, roof: grey, trim: white, val: navy, val2: white, eave: 3.0, ridge: 3.95, deep: 0.26 });
      for (const x of [-5.7, 5.7]) { seat(k, x, 2.65, 2.2, navy, white, { y: 0.25 }); k.lamp(x, 2.75, 3.2, { size: 0.2, tall: 0.26, reach: 4.5 }); } flowers(k, 0, 2.5, 1.6, 0.4, 0.25, grey); clock(k, 0, 3.0, 3.2, white, { at: [10, 9] });
      k.at(8.6, 1.5, 2.33, Math.PI, () => { k.ring(0.3, 0.1, 12, white, 0.08); for (let i = 0; i < 4; i++) k.box(0.13, 0.13, 0.1, 0xc23b2c, Math.cos(i * 1.571) * 0.3, Math.sin(i * 1.571) * 0.3, 0); });
    },
    tower(k, t) {
      const white = 0xf6f1e6, red = 0xb8402c, n = 12, H = Math.round((t + 1) / 2.2), r = y => 1.62 - 0.3 * Math.max(0, y) / t;
      for (let i = 0; i < H; i++) { const a = -1 + i * (t + 1) / H, b = a + (t + 1) / H; k.rod([0, a, 0], [0, b, 0], r(a), r(b), n, i % 2 ? red : white, false); }
      k.rod([0, t, 0], [0, t + 0.2, 0], 1.95, 1.95, n, 0x33424c); for (let i = 0; i < n; i++) { const p = q => [Math.cos(q / n * Math.PI * 2) * 1.85, t + 1, Math.sin(q / n * Math.PI * 2) * 1.85], a = p(i); k.bar([a[0], t + 0.2, a[2]], a, 0.05, white); k.bar(a, p(i + 1), 0.05, white); }
      k.lamp(0, t + 1.1, 0, { size: 1.3, tall: 1.5, reach: 5, power: 0.9, hang: false, hood: red }); k.rod([0, t + 1.9, 0], [0, t + 2.7, 0], 1.25, 0.06, n, red); k.blob(0, t + 2.8, 0, 0.13, 0.13, 0xc9a24a, 0, 6);
    }, trim: 0xf6f1e6, door: 0x2f4a60,
  },
};
// The yard at the Alm: a mountain shelter, carved boards and geraniums.
const YARD = {
  shelter(k) {
    const wood = 0x8a5a3a, dark = 0x5a3a26;
    canopy(k, -13.6, 13.6, { z0: 2.0, z1: 4.75, rear: 2.75, front: 4.2, posts: [-12.8, -6.4, 0, 6.4, 12.8], iron: wood, roof: 0x5e5148, trim: dark, val: 0xf0e2c4, val2: 0xb8402c, eave: 2.95, ridge: 3.75 });
    for (const x of [-9.6, 3.2]) { seat(k, x, 2.95, 2.2, wood, dark, { y: 0.25 }); k.lamp(x, 2.7, 3.4, { size: 0.2, tall: 0.26, reach: 4.5 }); } for (const x of [-3.2, 9.6]) flowers(k, x, 2.75, 1.8, 0.4, 0.25, dark, [0xd9433a, 0xe0566a, 0xf4efe4]);
  },
};
export const hasLook = l => !!(LOOKS[l.halt] || l.house);
export function halt(world, l, { along, PLATFORM }) {
  const L = LOOKS[l.halt] ?? YARD, k = new Kit(l.halt.length * 5), p = along(l, l.len - PLATFORM / 2);
  for (const t of [0, Math.PI]) k.at(p.x, p.y - 0.05, p.z, l.heading - Math.PI / 2 + t, () => k.at(0, 0, -6.4, 0, () => L.shelter(k)));
  if (L.tower) {
    const end = l.pts.at(-1), x = end.x + l.uz * 5.6, z = end.z - l.ux * 5.6, g = world.height(x, z, false), t = end.y + 3.6 - g, face = l.heading + (world.LOOP.find(o => o.name === l.halt)?.track ? 0 : Math.PI);
    k.at(x, g, z, face, () => {
      L.tower(k, t);
      k.at(0, 0, 1.42, 0, () => { k.box(1.7, 2.6, 0.5, L.trim, 0, 1.2, 0); k.box(1.25, 2.2, 0.1, L.door, 0, 1.1, 0.24); for (const s of [-0.3, 0.3]) k.at(s, 0, 0.27, 0, () => k.pane('lift', -0.22, 0.22, 0.9, 2)); k.lamp(0, 2.75, 0.4, { size: 0.2, tall: 0.24 }); });
      for (let y = 4.6; y < t - 3.4; y += 2.8) for (const a of [Math.PI / 2, -Math.PI / 2]) k.at(Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5, a, () => k.window('t' + a + y, 0, y, 0.6, 0.95, { trim: L.trim, over: 1 }));
    });
  }
  for (const w of k.windows) w.evening = 1;
  return k.build();
}

// The iron arch from one pier to the next under the deck, as boxes for trains.js: [across, up, along, colour, x, y, z, yaw, pitch].
export function ribs(l) {
  const out = [], s = p => (p.x - l.pts[0].x) * l.ux + (p.z - l.pts[0].z) * l.uz;
  for (let i = 1; i < l.piers.length; i++) {
    const a = l.piers[i - 1], b = l.piers[i], s0 = s(a) + 0.7, s1 = s(b) - 0.7, w = s1 - s0, deep = Math.min(2.3, Math.min(a.y - a.g, b.y - b.g) - 4.1); if (w > 34 || w < 8 || deep < 1.2) continue;
    const N = 8, Y = u => a.y + (b.y - a.y) * u - 1.5 - deep * (2 * u - 1) ** 2, pt = u => [a.x + l.ux * (0.7 + w * u), Y(u), a.z + l.uz * (0.7 + w * u)];
    for (let j = 0; j < N; j++) { const p = pt(j / N), q = pt((j + 1) / N), f = Math.hypot(q[0] - p[0], q[2] - p[2]), h = q[1] - p[1]; for (const v of [-1.35, 1.35]) out.push([0.3, 0.34, Math.hypot(f, h) + 0.08, 0x3f5f54, (p[0] + q[0]) / 2 + l.uz * v, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 - l.ux * v, l.heading, Math.atan2(h, f)]); if (j && j !== N / 2) { const deck = a.y + (b.y - a.y) * j / N - 1.3; if (deck - p[1] > 0.3) for (const v of [-1.35, 1.35]) out.push([0.16, deck - p[1], 0.16, 0x4a6b5f, p[0] + l.uz * v, (deck + p[1]) / 2, p[2] - l.ux * v, l.heading]); } }
  }
  return out;
}
