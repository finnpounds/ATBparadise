// The four ways The Big Ring's smaller towns are built, as drawn: Alpine chalets (Obergrat, the Alm), dark-timbered houses with tiled skirts and
// lanterns (Momiji, Shiosai), adobe under log porches (Redrock), shingle and thatch by the sea (Driftwood, Mango Cay); and what stands about
// in front of them. Finn, 2026-12-23: "see if you can do that in lots of places on the Big Ring". Looks only: towns.js says where each is, and
// which of the PROPS are solid. A `front` with a `sign` is a shop, one without is a house.
import * as THREE from 'three';

const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const GLASS = 0x5f7f90, WHITE = 0xf2efe6, CREAM = 0xf3ead6, IRON = 0x2e3a3a, WARM = 0xf6e3b4;
const PLANK = 0x8a5f3a, BEAM = 0x5c3d26, GERANIUM = [0xd7263d, 0xe0484f, 0xf0a3b0, 0xf2efe6];
const DARK = 0x2f2520, TILE = 0x3c444e, PAPER = 0xf4e6c4, LANTERN = 0xd2402e;
const LOG = 0x7d5a3c, TURQUOISE = 0x2f9a95;
const STRAW = [0xd9b566, 0xc9a254, 0xe3c47c], SEAGLASS = [0x2f7fb8, 0x3aa39a, 0xe8b64a, 0xd9604c];

// Each has draw(ctx), with townMesh.js's helpers, and floors(b): how high the windows on its other walls sit. `trim` is the colour round those, `foot` of what it
// stands on, which shows where the ground falls away.
export const COUNTRY = {
  // Plaster below and boards above, a balcony of cut boards full of geraniums right across, shutters with a pale stripe.
  chalet: { trim: WHITE, foot: 0x9a9384, floors: b => [1.6, b.h - 1.2], draw({ f, n, b, W, at, pane, door, sign, things, lit }) {
    const D = 1.15, up = 2.85, green = [0x3f6b4f, 0x8c3b2e, 0x35607a][n % 3];
    at(things, 0, 0.02, (up + b.h) / 2, W + 0.06, b.h - up, 0.1, PLANK);
    for (let y = up + 0.45; y < b.h - 0.2; y += 0.42) at(things, 0, 0.055, y, W + 0.06, 0.05, 0.06, BEAM);
    for (const e of [-1, 1]) at(things, e * (W / 2 - 0.02), 0.06, (up + b.h) / 2, 0.22, b.h - up, 0.18, BEAM);
    door(0, BEAM);
    const w = f.sign ? Math.min(2.3, W / 2 - 1.6) : 1.1, u0 = f.sign ? w / 2 + 1 : W * 0.29;
    for (const e of [-1, 1]) {
      pane(e * u0, 1.6, w, f.sign ? 1.5 : 1.2);
      if (!f.sign) for (const k of [-1, 1]) { at(things, e * u0 + k * 0.86, 0.07, 1.6, 0.46, 1.34, 0.08, green); at(things, e * u0 + k * 0.86, 0.12, 1.6, 0.12, 1.34, 0.03, WHITE); }
      at(things, e * 0.95, 0.16, 2.2, 0.08, 0.1, 0.3, IRON); at(lit, e * 0.95, 0.3, 2.02, 0.2, 0.28, 0.2, WARM);
    }
    at(things, 0, D / 2, up, W - 0.3, 0.14, D, BEAM);
    for (let k = 0, m = Math.max(2, Math.round(W / 2.6)); k <= m; k++) {
      const u = (k / m - 0.5) * (W - 0.6);
      at(things, u, 0.42, up - 0.24, 0.13, 0.16, 0.84, BEAM);
      at(things, u, D - 0.08, up + 0.5, 0.12, 0.95, 0.12, BEAM); at(things, u, 0.2, up - 0.7, 0.13, 0.9, 0.13, BEAM);
    }
    for (let k = 0, m = Math.round((W - 0.5) / 0.3); k < m; k++) at(things, (k + 0.5 - m / 2) * (W - 0.5) / m, D - 0.08, up + 0.5, 0.2, 0.72, 0.05, k % 2 ? PLANK : 0x9a6c43);
    at(things, 0, D - 0.06, up + 0.98, W - 0.3, 0.09, 0.2, BEAM);
    at(things, 0, D + 0.12, up + 0.88, W - 0.9, 0.2, 0.26, BEAM);
    for (let k = 0, m = Math.round((W - 1) / 0.3); k < m; k++) at(things, (k + 0.5 - m / 2) * (W - 1) / m, D + 0.13 + 0.05 * Math.sin(k * 2.1), up + 1.06 + 0.05 * Math.sin(k * 1.3), 0.25, 0.24, 0.28, k % 3 === 1 ? 0x4f7a3c : GERANIUM[(k * 5 + n) % 4]);
    const top = b.h - 0.95;
    for (const u of [-W * 0.32, 0, W * 0.32]) { pane(u, top, 0.95, 1.15); for (const k of [-1, 1]) { at(things, u + k * 0.78, 0.1, top, 0.42, 1.24, 0.06, green); at(things, u + k * 0.78, 0.14, top, 0.1, 1.24, 0.02, WHITE); } }
    if (f.sign) { const s = Math.min(W * 0.62, 6.4); at(things, 0, D + 0.02, up + 0.44, s + 0.3, 0.66, 0.1, f.color ?? IRON); sign(f.sign, 0, D + 0.08, up + 0.44, s, 0.54, { bg: f.color ?? IRON }); }
    for (let k = 0, m = Math.round(W / 0.4); k < m; k++) at(things, (k + 0.5 - m / 2) * W / m, 0.62, b.h - 0.06, 0.24, 0.2, 0.05, WHITE);    // the cut edge under the eaves
  } },
  // Dark posts and beams over pale walls, fine slats over the windows, a skirt of grey tiles, a cloth over the door and paper lanterns either side.
  machiya: { trim: DARK, foot: 0x8d8a80, floors: b => b.h > 4.9 ? [1.6, b.h - 0.9] : [1.6], draw({ f, n, b, W, tilt, at, sign, things, lit }) {
    const out = at(things, 0, 0, 0.12, W + 0.3, 0.24, 0.5, 0x8d8a80);
    out.castShadow = true;
    for (const y of [0.32, 2.62, b.h - 0.14]) at(things, 0, 0.05, y, W + 0.06, 0.2, 0.14, DARK);
    const m = Math.max(4, Math.round(W / 1.7) & ~1);
    for (let k = 0; k <= m; k++) at(things, (k / m - 0.5) * W, 0.06, b.h / 2, 0.17, b.h, 0.17, DARK);
    // Slats: paper behind them, warm at night. The door is two sliding screens.
    const door = 1.8, w = W / 2 - door / 2 - 0.55;
    for (const e of [-1, 1]) {
      const u = e * (door / 2 + 0.3 + w / 2);
      at(lit, u, 0.05, 1.55, w, 1.5, 0.08, PAPER); at(things, u, 0.1, 2.34, w + 0.1, 0.1, 0.14, DARK); at(things, u, 0.1, 0.76, w + 0.1, 0.1, 0.14, DARK);
      for (let k = 0, q = Math.round(w / 0.17); k <= q; k++) at(things, u + (k / q - 0.5) * w, 0.12, 1.55, 0.06, 1.5, 0.06, 0x4a372b);
      at(lit, e * door / 4, 0.07, 1.3, door / 2 - 0.08, 1.9, 0.08, PAPER); at(things, e * door / 4, 0.09, 0.45, door / 2 - 0.06, 0.6, 0.1, 0x6b4a32);
      for (const y of [1.15, 1.7]) at(things, e * door / 4, 0.12, y, door / 2 - 0.06, 0.05, 0.05, DARK);
      for (const k of [0, 1]) at(things, e * (door / 4 + (k - 0.5) * (door / 2 - 0.05)), 0.12, 1.25, 0.06, 2, 0.06, DARK);
    }
    tilt(at(things, 0, 0.72, 2.98, W + 0.5, 0.1, 1.6, TILE), 0.36);
    for (let k = 0, q = Math.round(W / 0.42); k <= q; k++) tilt(at(things, (k / q - 0.5) * (W + 0.4), 0.72, 3.05, 0.1, 0.1, 1.6, 0x4a535e), 0.36);
    at(things, 0, 1.45, 2.72, W + 0.5, 0.12, 0.1, DARK); at(things, 0, 0.1, 3.3, W + 0.3, 0.16, 0.24, TILE);
    for (const e of [-1, 1]) at(things, e * (W / 2 - 0.1), 1.36, 1.4, 0.14, 2.6, 0.14, DARK);
    if (f.sign) {
      for (let k = 0; k < 4; k++) at(things, (k - 1.5) * 0.46, 0.4, 2.02, 0.42, 0.72, 0.03, k % 2 ? new THREE.Color(f.awning).offsetHSL(0, 0, 0.03) : f.awning);
      at(things, 0, 0.4, 2.42, 2.1, 0.05, 0.05, LOG);
      const s = Math.min(W * 0.74, 6), y = 3.74;
      at(things, 0, 0.14, y, s + 0.3, 0.7, 0.14, f.color ?? DARK); sign(f.sign, 0, 0.23, y, s, 0.54, { bg: f.color ?? DARK, fg: '#f4e6c4' });
      for (const e of [-1, 1]) for (const k of [0, 1]) ball(at, lit, e * (1.35 + k * 0.62), 1.38, 2.28, 0.21, 0.52, k ? PAPER : LANTERN, things);
    } else {
      ball(at, lit, -1.25, 1.38, 2.28, 0.2, 0.48, PAPER, things);
      if (b.h > 4.2) for (const e of [-1, 1]) { at(lit, e * W * 0.25, 0.05, b.h - 0.62, W * 0.3, 0.5, 0.08, PAPER); for (let k = 0; k <= 8; k++) at(things, e * W * 0.25 + (k / 8 - 0.5) * W * 0.3, 0.1, b.h - 0.62, 0.05, 0.5, 0.06, DARK); }
    }
    if (f.top === 'flue') { const m2 = at(things, W / 2 - 0.9, -b.d * 0.7, 5.2, 1, 1, 1, 0xb9b2a0); m2.geometry.dispose(); m2.geometry = new THREE.CylinderGeometry(0.42, 0.55, 10.4, 10); const r = at(things, W / 2 - 0.9, -b.d * 0.7, 9.6, 1, 1, 1, 0x9a3b2c); r.geometry.dispose(); r.geometry = new THREE.CylinderGeometry(0.46, 0.46, 0.9, 10); }
  } },
  // Mud walls with log ends out of them, a porch on peeled logs, turquoise round the door and windows, chillies hung up to dry.
  adobe: { trim: TURQUOISE, foot: 0xa8704c, floors: () => [1.7], draw({ f, n, b, W, at, sign, things, lit }) {
    const pale = new THREE.Color(b.color).offsetHSL(0, -0.03, 0.05).getHex(), deep = 2;
    for (const e of [-1, 1]) { at(things, e * (W / 2 - 0.1), 0.05, b.h * 0.42, 0.9, b.h * 0.84, 0.5, pale); at(things, e * (W / 2 - 0.1), 0.16, 0.55, 1.1, 1.1, 0.7, pale); }
    for (let k = 0, m = Math.round(W / 1.05); k < m; k++) log(at, things, (k + 0.5 - m / 2) * W / m, 0.28, b.h - 0.42, 0.13, 0.7);
    const window = (u, w) => { at(things, u, 0.03, 1.6, w + 0.3, 1.4, 0.12, TURQUOISE); at(lit, u, 0.07, 1.6, w, 1.1, 0.1, GLASS); at(things, u, 0.1, 1.6, 0.08, 1.1, 0.08, TURQUOISE); at(things, u, 0.1, 1.6, w, 0.07, 0.08, TURQUOISE); };
    at(things, 0, 0.03, 1.14, 1.5, 2.28, 0.12, LOG); at(things, 0, 0.08, 1.06, 1.16, 2.1, 0.1, TURQUOISE); at(lit, 0, 0.11, 1.6, 0.5, 0.5, 0.1, GLASS);
    for (const e of [-1, 1]) window(e * W * 0.29, f.sign ? Math.min(1.9, W * 0.24) : 1.1);
    const P = W * (f.sign ? 0.92 : 0.6), m = Math.max(2, Math.round(P / 2.7));
    for (let k = 0; k <= m; k++) { const u = (k / m - 0.5) * (P - 0.3); post(at, things, u, deep, 1.22, 0.14, 2.44, LOG); at(things, u, deep, 2.44, 0.7, 0.16, 0.24, BEAM); }
    at(things, 0, deep, 2.6, P + 0.4, 0.22, 0.26, LOG);
    for (let k = 0, q = Math.round(P / 0.5); k <= q; k++) at(things, (k / q - 0.5) * P, deep / 2 + 0.1, 2.76, 0.12, 0.12, deep + 0.7, LOG);
    at(things, 0, deep / 2, 2.85, P + 0.1, 0.07, deep + 0.3, 0xa98a5c);
    for (const u of [-0.98, 0.98]) for (let k = 0; k < 6; k++) at(things, u + 0.05 * (k % 2), 0.16, 2.06 - k * 0.15, 0.22 - k * 0.02, 0.16, 0.16, k % 2 ? 0xb3261e : 0x8c1d18);
    if (f.sign) { const s = Math.min(W * 0.72, 6.6), y = 3.32; at(things, 0, 0.16, y, s + 0.3, 0.66, 0.12, f.color ?? 0x7a3b2c); sign(f.sign, 0, 0.23, y, s, 0.54, { bg: f.color ?? 0x7a3b2c }); }
    else for (const e of [-0.24, 0.24]) { const l = at(things, W * 0.42 + e, 0.5, b.h / 2 + 0.3, 0.07, b.h + 1.4, 0.07, LOG); l.castShadow = true; if (e > 0) for (let k = 0; k < 9; k++) at(things, W * 0.42, 0.5, 0.35 + k * 0.45, 0.5, 0.06, 0.06, LOG); }   // the way up to the roof
  } },
  // Clapboard and white corners, shutters, a board over the door, and what came in on the tide hung on the wall.
  shingle: { trim: WHITE, foot: 0x8b867a, floors: b => b.h > 5 ? [1.6, b.h - 1] : [1.6], draw({ f, n, b, W, tilt, at, pane, door, sign, things, lit }) {
    const line = new THREE.Color(b.color).offsetHSL(0, 0, -0.07).getHex(), blue = [0x2f5d8a, 0x9a4436, 0x2f6a5a, 0x3a4668][n % 4];
    for (let y = 0.45; y < b.h - 0.25; y += 0.3) at(things, 0, 0.015, y, W, 0.05, 0.05, line);
    for (const e of [-1, 1]) at(things, e * (W / 2 - 0.08), 0.03, b.h / 2, 0.28, b.h, 0.14, WHITE);
    at(things, 0, 0.05, b.h - 0.12, W + 0.1, 0.24, 0.16, WHITE);
    at(things, 0, 0.55, 0.1, 2.2, 0.2, 1.1, 0x9a9384); door(0, blue);
    const w = f.sign ? Math.min(2.2, W / 2 - 1.7) : 1.15, u0 = f.sign ? w / 2 + 1 : W * 0.29;
    for (const e of [-1, 1]) {
      pane(e * u0, 1.6, w, f.sign ? 1.5 : 1.25); at(things, e * u0, 0.09, 1.6, w, 0.06, 0.08, WHITE);
      if (!f.sign) for (const k of [-1, 1]) at(things, e * u0 + k * 0.88, 0.07, 1.6, 0.44, 1.4, 0.08, blue);
      else for (let k = 0; k < 3; k++) { const c = SEAGLASS[(k + n + (e > 0 ? 1 : 0)) % 4], u = e * (W / 2 - 0.45), y = 2.35 - k * 0.62; at(things, u, 0.18, y, 0.2, 0.4, 0.2, c); at(things, u, 0.18, y, 0.22, 0.12, 0.22, WHITE); at(things, u, 0.18, y + 0.3, 0.05, 0.24, 0.05, LOG); }   // lobster buoys down the corner
      at(things, e * 0.92, 0.14, 2.16, 0.08, 0.1, 0.26, IRON); at(lit, e * 0.92, 0.27, 1.98, 0.2, 0.26, 0.2, WARM);
    }
    if (f.sign) {
      const s = Math.min(W * 0.76, 6.6), y = 3.12;
      at(things, 0, 0.1, y, s + 0.36, 0.78, 0.12, WHITE); at(things, 0, 0.14, y, s + 0.16, 0.64, 0.12, f.color ?? 0x24435a); sign(f.sign, 0, 0.22, y, s, 0.54, { bg: f.color ?? 0x24435a });
      if (f.awning != null) for (let k = 0; k < 10; k++) { tilt(at(things, (k - 4.5) * (W - 1.4) / 10, 0.62, 2.52, (W - 1.4) / 10, 0.06, 1.25, k % 2 ? WHITE : f.awning), 0.26); }
    }
    if (b.h > 4.8) for (const u of [-W * 0.3, 0, W * 0.3]) if (!f.sign || b.h - 1 - 0.6 > 3.6) pane(u, b.h - 0.95, 0.9, 1);
  } },
  // Painted boards under a fringe of thatch on bamboo, the shutters propped open, a surfboard or two against the wall.
  cay: { trim: WHITE, foot: LOG, floors: () => [1.6], draw({ f, n, b, W, tilt, at, sign, things, lit }) {
    const line = new THREE.Color(b.color).offsetHSL(0, 0, -0.08).getHex(), hue = SEAGLASS[(n + 1) % 4];
    for (let u = -W / 2 + 0.35; u < W / 2; u += 0.35) at(things, u, 0.015, b.h / 2, 0.04, b.h - 0.1, 0.05, line);
    at(things, 0, 0.03, 1.1, 1.3, 2.2, 0.12, WHITE); at(things, 0, 0.07, 1.05, 1.06, 2.1, 0.12, hue); at(lit, 0, 0.1, 1.6, 0.6, 0.5, 0.1, GLASS);
    const w = Math.min(1.5, W / 2 - 1.3);
    for (const e of [-1, 1]) {
      const u = e * (0.95 + w / 2);
      at(things, u, 0.02, 1.6, w + 0.2, 1.2, 0.1, WHITE); at(lit, u, 0.05, 1.6, w, 1, 0.1, f.sign ? 0x7a5a3a : GLASS);
      if (f.sign) { at(things, u, 0.3, 1.04, w + 0.2, 0.09, 0.6, LOG); for (let k = 0; k < 5; k++) { const m = at(things, u + (k - 2) * w / 5.4, 0.36, 1.18, 1, 1, 1, [0xf2a93b, 0xe8743a, 0x8fbf4a, 0xf2c531, 0xe06a4a][(k + (e > 0 ? 2 : 0)) % 5]); m.geometry.dispose(); m.geometry = new THREE.IcosahedronGeometry(0.13, 0); } }
    }
    const D = 1.7;
    for (let k = 0; k < 4; k++) {                                // four courses of thatch, each over the end of the one below, ragged along the edge
      const v = 0.2 + k * 0.44, y = b.h - 0.32 - k * 0.2;
      tilt(at(things, 0, v, y, W + 0.5, 0.16, 0.66, STRAW[k % 3]), 0.42);
      for (let j = 0, m = Math.round(W / 0.32); j < m; j++) tilt(at(things, (j + 0.5 - m / 2) * (W + 0.4) / m, v + 0.33, y - 0.17, 0.2, 0.2 + 0.09 * Math.sin(j * 3.1 + k), 0.06, STRAW[(j + k) % 3]), 0.2);
    }
    for (const e of [-1, 1]) post(at, things, e * (W / 2 - 0.05), D, (b.h - 1) / 2, 0.07, b.h - 1, 0xcfa85a);
    if (f.sign) { const q = Math.min(W * 0.8, 5), y = 2.34; at(things, 0, D + 0.1, y, q + 0.24, 0.62, 0.08, f.color ?? hue); sign(f.sign, 0, D + 0.16, y, q, 0.5, { bg: f.color ?? hue }); for (const e of [-1, 1]) at(things, e * q * 0.4, D + 0.08, y + 0.42, 0.03, 0.36, 0.03, LOG); }
    else for (const k of [0, 1]) board(at, things, W / 2 - 0.5 - k * 0.55, 0.3, SEAGLASS[(n + k) % 4]);
    for (let k = 0; k < 7; k++) at(lit, (k - 3) * W / 7, D, b.h - 1.02 - 0.12 * (k % 2), 0.1, 0.13, 0.1, 0xffe2a0);
  } },
};
const swap = (m, geo) => { m.geometry.dispose(); m.geometry = geo; return m; };
const post = (at, to, u, v, up, r, h, color) => swap(at(to, u, v, up, 1, 1, 1, color), new THREE.CylinderGeometry(r, r * 1.1, h, 7));
const log = (at, to, u, v, up, r, len) => { const m = at(to, u, v, up, 0.01, 0.01, len, LOG), along = m.geometry.parameters.width > 0.02; return swap(m, new THREE.CylinderGeometry(r, r, len, 7)[along ? 'rotateZ' : 'rotateX'](Math.PI / 2)); };
const board = (at, to, u, v, color) => { const m = at(to, u, v, 1.12, 0.05, 1, 0.2, color), thin = m.geometry.parameters.width > 0.1; swap(m, new THREE.SphereGeometry(1, 8, 10).scale(thin ? 0.05 : 0.25, 1.1, thin ? 0.25 : 0.05)); return m; };
// A paper lantern on its string: ribs of two greys would be lost at this size, so a fat barrel with a dark cap each end.
function ball(at, lit, u, v, up, r, h, color, things) {
  swap(at(lit, u, v, up, 1, 1, 1, color), new THREE.CylinderGeometry(r * 0.72, r * 0.72, h, 8)); swap(at(lit, u, v, up, 1, 1, 1, color), new THREE.CylinderGeometry(r, r, h * 0.62, 8));
  for (const e of [-1, 1]) swap(at(things, u, v, up + e * h * 0.52, 1, 1, 1, 0x26201c), new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.06, 8));
}

// What stands about: [kind, x, z, yaw]. on(u, up, v, w, h, d, colour) puts a box u to its right, v ahead; tub(u, up, v, r0, r1, h, colour) a round one.
export const PROPS = {
  // A spring running into a hollowed log.
  trough({ on, tub }) { on(0, 0.42, 0, 3, 0.62, 0.9, 0x7a5738); on(0, 0.7, 0, 2.6, 0.08, 0.56, 0x6fa3b5); for (const u of [-1.1, 1.1]) on(u, 0.1, 0, 0.3, 0.24, 1.1, 0x9a9384); on(-1.3, 1, -0.62, 0.26, 2, 0.26, BEAM); on(-1.3, 1.36, -0.3, 0.1, 0.1, 0.7, IRON); on(-1.3, 1.02, 0.02, 0.05, 0.62, 0.05, 0xcfe6ee); tub(-1.3, 2.16, -0.62, 0.1, 0.24, 0.26, 0xd7263d); },
  // The village pole: blue and white all the way up, a wreath, and a board for each trade.
  maypole({ on, tub }) { for (let k = 0; k < 12; k++) tub(0, 0.45 + k * 0.9, 0, 0.13, 0.13, 0.91, k % 2 ? WHITE : 0x2f7fb8); on(0, 0.3, 0, 0.7, 0.6, 0.7, BEAM); tub(0, 9.3, 0, 0.75, 0.75, 0.18, 0x3f6b3a); tub(0, 11.3, 0, 0.02, 0.5, 1.3, 0x3f6b3a); for (let k = 0; k < 4; k++) { const y = 3.6 + k * 1.2; on(0, y, 0, 2.6 - k * 0.3, 0.08, 0.08, BEAM); for (const e of [-1, 1]) { on(e * (1 - k * 0.14), y + 0.36, 0, 0.5, 0.56, 0.06, [0xe8b64a, 0xd9604c, 0x3aa35a, WHITE][(k + (e > 0)) % 4]); on(e * (1 - k * 0.14), y + 0.36, 0, 0.2, 0.24, 0.09, IRON); } } },
  woodpile({ on, tub }) { for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) tub(-1.4 + k * 0.34 + (r % 2) * 0.1, 0.17 + r * 0.3, 0, 0.16, 0.16, 0.9, (k + r) % 3 ? 0x8a6238 : 0xb58a54, 'lie'); for (const u of [-1.6, 1.6]) on(u, 0.85, 0, 0.1, 1.7, 0.8, BEAM); on(0, 1.72, 0, 3.7, 0.08, 1.3, 0x6b5138); },
  haycart({ on, tub }) { on(0, 0.85, 0, 1.4, 0.12, 2.6, PLANK); for (const e of [-1, 1]) { on(e * 0.74, 1.15, 0, 0.07, 0.5, 2.6, PLANK); for (const v of [-0.8, 0.8]) tub(e * 0.86, 0.5, v, 0.5, 0.5, 0.1, BEAM, 'wheel'); } on(0, 1.45, 0, 1.3, 1, 2.3, 0xd9b45a); on(0, 2.05, 0, 0.9, 0.5, 1.8, 0xe3c470); on(0, 0.75, 2, 0.1, 0.1, 1.5, BEAM); },
  // Skis stood in a rack.
  skis({ on }) { for (const y of [0.5, 1.15]) on(0, y, 0, 2.4, 0.08, 0.1, BEAM); for (const u of [-1.2, 1.2]) on(u, 0.6, 0, 0.1, 1.2, 0.5, BEAM); for (let k = 0; k < 8; k++) on(-0.98 + k * 0.28, 0.95, 0.12, 0.09, 1.85, 0.04, [0xd7263d, 0x2f7fb8, 0xf2c531, WHITE][k >> 1]); },
  // A stone lantern.
  toro({ on, tub, glow }) { tub(0, 0.12, 0, 0.42, 0.48, 0.24, 0x8d8a80); tub(0, 0.66, 0, 0.17, 0.2, 0.9, 0x9a968a); tub(0, 1.16, 0, 0.42, 0.28, 0.16, 0x8d8a80); on(0, 1.42, 0, 0.42, 0.38, 0.42, 0x9a968a); glow(0, 1.42, 0, 0.24, 0.24, 0.46); glow(0, 1.42, 0, 0.46, 0.24, 0.24); tub(0, 1.72, 0, 0.1, 0.56, 0.26, 0x8d8a80); tub(0, 1.92, 0, 0.03, 0.1, 0.2, 0x8d8a80); },
  // Drinks, hot on the red buttons and cold on the blue.
  vending({ on, glow }) { on(0, 0.95, 0, 1.1, 1.9, 0.75, 0xe9ebea); on(0, 1.82, 0.02, 1.1, 0.2, 0.76, 0xd2402e); glow(0, 1.24, 0.38, 0.94, 0.86, 0.04); for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) on(-0.38 + k * 0.152, 1.02 + r * 0.42, 0.42, 0.09, 0.24, 0.05, [0xd2402e, 0x2f7fb8, 0xe8b64a, 0x4f7a3c, WHITE, 0x5a3020][(k + r * 2) % 6]); on(0, 0.4, 0.38, 0.8, 0.24, 0.04, IRON); },
  // A red paper parasol over a bench with a red cloth.
  parasol({ on, tub }) { on(0, 0.42, 0, 1.9, 0.08, 0.8, LANTERN); on(0, 0.36, 0, 1.86, 0.1, 0.76, DARK); for (const u of [-0.8, 0.8]) on(u, 0.16, 0, 0.09, 0.34, 0.7, DARK); tub(-1.2, 1.25, -0.2, 0.05, 0.05, 2.5, DARK); tub(-1.2, 2.5, -0.2, 0.06, 1.5, 0.5, LANTERN); tub(-1.2, 2.24, -0.2, 1.5, 1.52, 0.05, 0xf4e6c4); },
  bamboo({ tub }) { for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.15 + 0.07 * k, h = 3 + 1.2 * Math.sin(k * 1.9); tub(Math.sin(a) * r, h / 2, Math.cos(a) * r, 0.045, 0.055, h, k % 3 ? 0x7fa04a : 0x95b45c); for (const q of [0.62, 0.8, 0.96]) tub(Math.sin(a) * r + 0.2 * Math.sin(k + q * 9), h * q, Math.cos(a) * r + 0.2 * Math.cos(k + q * 9), 0.02, 0.32, 0.34, k % 2 ? 0x6b8f3a : 0x86ab4a); } },
  // A water barrel, a wagon wheel, a cactus in a pot, a rail to hitch things to.
  barrel({ tub }) { tub(0, 0.45, 0, 0.36, 0.33, 0.9, 0x8a6238); for (const y of [0.18, 0.72]) tub(0, y, 0, 0.375, 0.375, 0.06, IRON); tub(0, 0.88, 0, 0.32, 0.32, 0.06, 0x5f93a8); },
  wagonwheel({ on, tub }) { tub(0, 0.72, 0, 0.74, 0.74, 0.08, 0x9a7a50, 'face'); tub(0, 0.72, 0.01, 0.6, 0.6, 0.1, 0xc98b5e, 'face'); for (let k = 0; k < 4; k++) on(0, 0.72, 0.03, 0.06, 1.36, 0.09, 0x7d5a3c, k * Math.PI / 4); tub(0, 0.72, 0.03, 0.14, 0.14, 0.16, BEAM, 'face'); },
  cactus({ tub }) { tub(0, 0.28, 0, 0.42, 0.3, 0.56, 0xb5633f); tub(0, 0.57, 0, 0.44, 0.44, 0.08, 0xc9764e); tub(0, 1.2, 0, 0.17, 0.2, 1.3, 0x5f8a4e); tub(0.3, 1.2, 0, 0.09, 0.1, 0.6, 0x6f9a5a); tub(-0.28, 1.45, 0, 0.08, 0.09, 0.5, 0x6f9a5a); tub(0.16, 0.96, 0, 0.07, 0.07, 0.3, 0x6f9a5a, 'wheel'); tub(-0.16, 1.24, 0, 0.07, 0.07, 0.28, 0x6f9a5a, 'wheel'); tub(0, 1.9, 0, 0.05, 0.1, 0.12, 0xe85a8a); },
  hitch({ on }) { for (const u of [-1.5, 0, 1.5]) on(u, 0.55, 0, 0.14, 1.1, 0.14, LOG); on(0, 0.95, 0, 3.5, 0.12, 0.12, LOG); },
  oven({ tub, on, glow }) { tub(0, 0.35, 0, 0.95, 1.05, 0.7, 0xb87a50); tub(0, 0.98, 0, 0.62, 0.92, 0.6, 0xc98b5e); tub(0, 1.4, 0, 0.16, 0.62, 0.3, 0xc98b5e); on(0, 0.88, 0.84, 0.5, 0.46, 0.14, 0x2a201c); glow(0, 0.78, 0.9, 0.34, 0.2, 0.08); },
  // A dory turned over on two logs, lobster floats on a pole, surfboards in a rack, a deck chair, a flaming torch.
  dory({ on, tub }) { on(0, 0.62, 0, 1.3, 0.3, 3.4, 0x2f7fb8); on(0, 0.82, 0, 0.95, 0.2, 3, 0x3b8fc8); on(0, 0.95, 0, 0.12, 0.1, 3.2, WHITE); on(0, 0.46, 0, 1.38, 0.08, 3.5, WHITE); for (const v of [-1, 1]) tub(0, 0.2, v, 0.2, 0.2, 1.7, LOG, 'wheel'); },
  floats({ on, tub }) { on(0, 1.3, 0, 0.13, 2.6, 0.13, 0x9a9384); for (let k = 0; k < 11; k++) { const a = k * 2.1, y = 0.7 + k * 0.17; tub(Math.sin(a) * 0.2, y, Math.cos(a) * 0.2, 0.1, 0.13, 0.36, [0xe8742c, 0xf2c531, 0x2f7fb8, WHITE, 0xd7263d][k % 5]); tub(Math.sin(a) * 0.2, y + 0.04, Math.cos(a) * 0.2, 0.125, 0.125, 0.09, WHITE); } },
  surfrack({ on, disc }) { for (const y of [0.45, 1.3]) on(0, y, 0, 2.6, 0.09, 0.09, LOG); for (const u of [-1.3, 1.3]) on(u, 0.7, 0, 0.1, 1.4, 0.4, LOG); for (let k = 0; k < 4; k++) { disc(-0.9 + k * 0.6, 1.2, 0.16, 0.27, 1.2, 0.05, SEAGLASS[k]); on(-0.9 + k * 0.6, 1.2, 0.2, 0.05, 2, 0.04, WHITE); } },
  deckchair({ on }) { on(0, 0.36, 0.1, 0.62, 0.05, 0.95, 0xe8b64a, 0, 0.12); on(0, 0.72, -0.52, 0.62, 0.05, 0.85, 0xf2efe6, 0, 0.95); for (const u of [-0.34, 0.34]) { on(u, 0.24, 0, 0.05, 0.05, 1.3, LOG, 0, -0.32); on(u, 0.24, 0, 0.05, 0.05, 1.3, LOG, 0, 0.32); } },
  torch({ tub, glow }) { tub(0, 0.95, 0, 0.04, 0.05, 1.9, 0xcfa85a); tub(0, 1.95, 0, 0.13, 0.07, 0.26, 0x6b4a32); glow(0, 2.18, 0, 0.13, 0.24, 0.13); },
  crates({ on }) { on(0, 0.22, 0, 0.8, 0.44, 0.55, 0xb58a54); on(0.75, 0.22, 0.1, 0.7, 0.44, 0.55, 0xa87a48); on(0.3, 0.64, 0, 0.8, 0.4, 0.5, 0xc09a62); for (let k = 0; k < 6; k++) on(0.02 + k * 0.11, 0.88, (k % 2) * 0.2 - 0.1, 0.17, 0.17, 0.17, [0xf2a93b, 0xe8743a, 0x8fbf4a][k % 3], k); },
  // An arch of stones and a little gate of red posts, low enough to be a shop's own.
  shrine({ on }) { for (const u of [-0.7, 0.7]) on(u, 0.85, 0, 0.13, 1.7, 0.13, 0xc8402c); on(0, 1.72, 0, 2, 0.14, 0.2, 0xc8402c); on(0, 1.84, 0, 2.2, 0.09, 0.26, DARK); on(0, 1.42, 0, 1.6, 0.09, 0.1, 0xc8402c); on(0, 0.3, -0.7, 0.7, 0.6, 0.5, 0x8d8a80); on(0, 0.82, -0.7, 0.54, 0.46, 0.4, 0x6b4a32); on(0, 1.12, -0.7, 0.86, 0.14, 0.7, TILE); },
};

// Everything of PROPS a town has, put into two groups: `still` for what is baked with the street, `lit` for what glows after dark.
export function buildProps(props, height, still, lit) {
  for (const [kind, x, z, yaw = 0] of props) {
    const g = new THREE.Group(), l = new THREE.Group();
    for (const o of [g, l]) { o.position.set(x, height(x, z), z); o.rotation.y = yaw; }
    const add = (to, geo, color, u, up, v) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(u, up, v); to.add(m); return m; };
    PROPS[kind]({
      on: (u, up, v, w, h, d, color, roll = 0, pitch = 0) => { const m = add(g, new THREE.BoxGeometry(w, h, d), color, u, up, v); m.rotation.z = roll; m.rotation.x = pitch; return m; },
      tub: (u, up, v, r0, r1, h, color, way) => { const m = add(g, new THREE.CylinderGeometry(r0, r1, h, r1 > 0.3 ? 12 : 7), color, u, up, v); if (way === 'wheel') m.rotation.z = Math.PI / 2; else if (way) m.rotation.x = Math.PI / 2; return m; },
      disc: (u, up, v, rx, ry, rz, color) => add(g, new THREE.SphereGeometry(1, 8, 10).scale(rx, ry, rz), color, u, up, v),
      glow: (u, up, v, w, h, d) => add(l, new THREE.BoxGeometry(w, h, d), WARM, u, up, v),
    });
    still.add(g); lit.add(l);
  }
}
