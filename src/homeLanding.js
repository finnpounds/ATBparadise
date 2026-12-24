// The Landing on Homespoke, where the lifts meet halfway up: a lift hut with a coffee hatch under its porch. Out of season the hatch is down, there
// is a card in the window, and the chairs are off the cable and stacked beside it. open(1) and the chairs are out on the lifts, the hatch is up, the
// pot is on and there are mugs along the shelf. OWN.landing: origin on the ground in the middle of the hut, its front toward +z. Meters.
// busSign() is the board at the covered bridge: a post at the origin, read from +z.
import * as THREE from 'three';
import { box, rod, dice, made, beam, letters, panes, sash, boards } from './homeMill.js';

const W = 8, D = 5.4, EAVE = 2.95, RIDGE = 4.9, PORCH = 2.3, DECK = 0.22, F = D / 2, HATCH = { a: 1.75, y: 1.75, w: 2.5, h: 1.15 };
const gable = a => EAVE + (1 - Math.min(1, Math.abs(a) / F)) * (RIDGE - EAVE);

// A chair for two off the lift, its seat's middle over the origin, facing +z: slats, a bent steel side each end, the hanger and its grip.
function chair(out, x, y, z, { ry = 0, tip = 0, seat = 0xb4482f }) {
  const s = Math.sin(ry), c = Math.cos(ry), st = Math.sin(tip), ct = Math.cos(tip), steel = 0x4b5358;
  const at = (a, b, d) => { const e = b * ct - d * st, f = b * st + d * ct; return [x + a * c + f * s, y + e, z - a * s + f * c]; };
  const bar = (p, q, w, d, color) => out.push(beam(at(...p), at(...q), w, d, color));
  for (let i = 0; i < 4; i++) bar([-0.58, 0.45, -0.17 + i * 0.13], [0.58, 0.45, -0.17 + i * 0.13], 0.035, 0.105, seat);
  for (let i = 0; i < 3; i++) bar([-0.58, 0.62 + i * 0.15, -0.27 - i * 0.035], [0.58, 0.62 + i * 0.15, -0.27 - i * 0.035], 0.11, 0.03, seat);
  for (const q of [-1, 1]) { bar([q * 0.62, 0.43, 0.27], [q * 0.62, 0.43, -0.25], 0.045, 0.045, steel); bar([q * 0.62, 0.43, -0.25], [q * 0.62, 1.06, -0.36], 0.045, 0.045, steel); bar([q * 0.62, 0.43, 0.25], [q * 0.62, 0.7, 0.2], 0.04, 0.04, steel); bar([q * 0.62, 0.7, 0.2], [q * 0.62, 0.74, -0.3], 0.04, 0.04, steel); }
  bar([-0.62, 1.06, -0.36], [0.62, 1.06, -0.36], 0.045, 0.045, steel); bar([0, 1.06, -0.36], [0, 1.95, -0.3], 0.055, 0.055, steel); bar([0, 1.95, -0.3], [0, 2.2, -0.02], 0.055, 0.055, steel); bar([0, 2.18, -0.09], [0, 2.18, 0.12], 0.1, 0.12, 0x2f3437);
}

function landing({ color = 0x5d6f5a, roof = 0x5a4238, trim = 0xefe6d2, seed = 5 } = {}) {
  const g = new THREE.Group(), r = dice(seed * 911 + 7), out = [], wins = [], shut = [], open = [], wood = 0x8d6a49, dark = 0x23292b;
  // The hut: a stone foot, upright boards on every side, a dark inside behind the hatch.
  out.push([box(W + 0.12, 0.5, D + 0.12), 0x86817a, 0, 0.1, 0], [box(W - 0.12, EAVE - 0.3, D - 0.12), dark, 0, 0.3 + (EAVE - 0.3) / 2, -0.03]);
  const holes = [{ a: HATCH.a, y: HATCH.y, w: HATCH.w, h: HATCH.h }];
  boards(out, { x: 0, z: F, ry: 0, wide: W, y0: 0.32, top: () => EAVE, color, r, holes }); boards(out, { x: 0, z: -F, ry: Math.PI, wide: W, y0: 0.32, top: () => EAVE, color, r });
  for (const q of [-1, 1]) boards(out, { x: q * W / 2, z: 0, ry: q * Math.PI / 2, wide: D, y0: 0.32, top: gable, color, r });
  for (const q of [-1, 1]) { const tri = new THREE.Shape([[-F, EAVE - 0.1], [F, EAVE - 0.1], [0, RIDGE - 0.06]].map(p => new THREE.Vector2(...p))); out.push([new THREE.ShapeGeometry(tri), dark, q * (W / 2 - 0.05), 0, 0, 0, q * Math.PI / 2, 0]); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) out.push([box(0.16, EAVE - 0.3, 0.16), trim, a * W / 2, 0.3 + (EAVE - 0.3) / 2, b * F]);
  const win = (id, x, y, z, w, h, ry, bars, rows) => { const s = Math.sin(ry), c = Math.cos(ry); wins.push({ id, x: x + 0.045 * s, y, z: z + 0.045 * c, w, h, ry }); sash(out, { x: x + 0.05 * s, y, z: z + 0.05 * c, w, h, ry }, trim, { bars, rows }); };
  win('front', -3.05, 1.75, F, 1.0, 1.05, 0, 1, 1); for (const q of [-1, 1]) { win(q < 0 ? 'left' : 'right', q * W / 2, 1.75, 0, 1.5, 1.05, q * Math.PI / 2, 2, 1); win(q < 0 ? 'loftL' : 'loftR', q * W / 2, 3.65, 0, 0.7, 0.6, q * Math.PI / 2, 1, 0); }
  // The door: planks, two ledges and a brace, a hook for a coat.
  const dx = -1.35; for (let i = 0; i < 5; i++) out.push([box(0.19, 2.1, 0.05), i % 2 ? 0xa2432f : 0x983d2b, dx - 0.4 + i * 0.2, DECK + 1.07, F + 0.05]);
  for (const y of [0.45, 1.75]) out.push([box(0.92, 0.13, 0.04), 0x7f3325, dx, DECK + y, F + 0.09]); out.push(beam([dx - 0.4, DECK + 0.5, F + 0.09], [dx + 0.4, DECK + 1.7, F + 0.09], 0.11, 0.035, 0x7f3325));
  for (const q of [-1, 1]) out.push([box(0.12, 2.24, 0.12), trim, dx + q * 0.57, DECK + 1.1, F + 0.05]); out.push([box(1.34, 0.14, 0.14), trim, dx, DECK + 2.24, F + 0.05], [box(0.05, 0.05, 0.09), 0xd8b25a, dx + 0.36, DECK + 1.05, F + 0.13]);
  // The roof: the front slope runs on out over the porch at an easier pitch. Boards under, battens on, rafter ends showing.
  const dy = RIDGE - EAVE, tilt = Math.atan2(dy, F), len = Math.hypot(dy, F) + 0.42, L = W + 1.1;
  const slab = (q, z0, y0, z1, y1, color, thick, up = 0, wide = L) => { const l = Math.hypot(z1 - z0, y1 - y0), t = Math.atan2(y0 - y1, Math.abs(z1 - z0)); return [box(wide, thick, l), color, 0, (y0 + y1) / 2 + up, (z0 + z1) / 2, q * t, 0, 0]; };
  const back = [-F - 0.42 * Math.cos(tilt), EAVE - 0.42 * Math.sin(tilt)], lip = [F + PORCH + 0.35, 2.32];
  out.push(slab(-1, 0, RIDGE, ...back, roof, 0.1, 0.09), slab(1, 0, RIDGE, F + 0.05, EAVE - 0.02, roof, 0.1, 0.09), slab(1, F, EAVE, ...lip, roof, 0.09, 0.08));
  for (let i = 0; i <= 14; i++) { const x = -L / 2 + 0.04 + i * (L - 0.08) / 14, rib = (q, a, b, c, d) => { const s = slab(q, a, b, c, d, 0x4c372f, 0.05, 0.155, 0.045); s[2] = x; return s; }; out.push(rib(-1, 0, RIDGE, ...back), rib(1, 0, RIDGE, F + 0.05, EAVE - 0.02), rib(1, F, EAVE, ...lip)); }
  out.push([box(L + 0.04, 0.09, 0.34), 0x4c372f, 0, RIDGE + 0.15, 0]);
  for (let i = 0; i < 8; i++) { const x = -W / 2 + 0.1 + i * (W - 0.2) / 7; out.push(beam([x, EAVE - 0.05, F], [x, lip[1] - 0.02, lip[0] - 0.06], 0.08, 0.13, wood)); }
  // The porch: a deck of planks, four posts with their braces, a rail each end, a step.
  for (let i = 0; i < 9; i++) out.push([box(W + 0.3, 0.06, PORCH / 9 - 0.015), [0xa88460, 0x9c7a58, 0xb08c68][i % 3], 0, DECK - 0.03, F + 0.12 + (i + 0.5) * PORCH / 9]); out.push([box(W + 0.24, DECK - 0.04, PORCH - 0.1), 0x4b3c30, 0, (DECK - 0.06) / 2, F + 0.12 + PORCH / 2], [box(2.2, 0.12, 0.42), 0x9c7a58, -1.0, 0.06, F + PORCH + 0.36]);
  const pz = F + PORCH - 0.02, ptop = 2.42; for (const x of [-3.95, -2.3, 0.3, 3.95]) { out.push([box(0.15, ptop - DECK, 0.15), wood, x, DECK + (ptop - DECK) / 2, pz]); for (const q of [-1, 1]) if (Math.abs(x + q * 0.6) < 4) out.push(beam([x, ptop - 0.62, pz], [x + q * 0.5, ptop - 0.06, pz], 0.09, 0.08, wood)); }
  out.push([box(W + 0.5, 0.17, 0.15), wood, 0, ptop, pz]);
  for (const q of [-1, 1]) { for (const y of [0.55, 0.95]) out.push([box(0.06, 0.08, PORCH - 0.1), wood, q * 3.95, DECK + y, F + PORCH / 2]); }
  // The name, on a board on the roof's edge, and the four lifts on a small one by the door with a hand for each.
  out.push([box(4.5, 0.62, 0.07), 0x2f4a3d, 0, ptop + 0.44, pz + 0.18], [box(4.66, 0.06, 0.1), trim, 0, ptop + 0.77, pz + 0.18], [box(4.66, 0.06, 0.1), trim, 0, ptop + 0.12, pz + 0.18], ...letters('THE LANDING', 0.36, 0xf2e3b8, 0, ptop + 0.44, pz + 0.225));
  out.push([box(0.62, 0.78, 0.05), 0x2f4a3d, -2.25, DECK + 1.6, F + 0.06]);
  for (let i = 0; i < 4; i++) { const y = DECK + 1.87 - i * 0.18; out.push([rod(0.055, 0.055, 0.02, 10), 0xefe6d2, -2.44, y, F + 0.095, Math.PI / 2], [box(0.26, 0.035, 0.01), 0xefe6d2, -2.16, y, F + 0.09]); shut.push([rod(0.04, 0.04, 0.02, 8), 0xb4382a, -2.44, y, F + 0.106, Math.PI / 2]); open.push([rod(0.04, 0.04, 0.02, 8), 0x4f9a5a, -2.44, y, F + 0.106, Math.PI / 2]); }
  // The stovepipe, a woodpile against the end, skis from another time crossed over the door's side.
  out.push([rod(0.12, 0.12, 1.7, 10), 0x3b4245, 2.6, RIDGE + 0.1, -0.9], [rod(0.02, 0.24, 0.16, 10), 0x30363a, 2.6, RIDGE + 1.06, -0.9], [rod(0.2, 0.2, 0.08, 10), 0x30363a, 2.6, gable(0.9) + 0.22, -0.9]);
  for (let row = 0; row < 5; row++) for (let i = 0; i < 9 - (row % 2); i++) { const z = -2.1 + (i + (row % 2) / 2) * 0.235, c = [0x8a6545, 0x9a7350, 0x7b583b][Math.floor(r() * 3)]; out.push([rod(0.11, 0.11, 0.5, 7), c, -W / 2 - 0.36, 0.13 + row * 0.2, z, 0, 0, Math.PI / 2], [rod(0.085, 0.085, 0.512, 7), 0xd9b98a, -W / 2 - 0.36, 0.13 + row * 0.2, z, 0, 0, Math.PI / 2]); }
  // The hatch: a frame, and a shelf that is there whatever the season.
  const h = HATCH, hz = F + 0.04; for (const q of [-1, 1]) out.push([box(0.12, h.h + 0.24, 0.14), trim, h.a + q * (h.w / 2 + 0.05), h.y, hz]); out.push([box(h.w + 0.34, 0.13, 0.16), trim, h.a, h.y + h.h / 2 + 0.06, hz], [box(h.w + 0.5, 0.07, 0.5), 0xb08c68, h.a, h.y - h.h / 2 - 0.03, hz + 0.2]);
  for (const q of [-0.9, 0, 0.9]) out.push(beam([h.a + q, h.y - h.h / 2 - 0.42, hz], [h.a + q, h.y - h.h / 2 - 0.06, hz + 0.36], 0.06, 0.05, wood));
  // Shut: the shutter down, a padlock, a card. The chairs, nested in a row on two timbers with three more on top, and a strap over.
  for (let i = 0; i < 11; i++) shut.push([box(h.w / 11 - 0.012, h.h, 0.05), i % 2 ? 0x51624f : 0x4b5b49, h.a - h.w / 2 + (i + 0.5) * h.w / 11, h.y, hz + 0.02]); for (const q of [-1, 1]) shut.push([box(h.w, 0.1, 0.03), 0x465544, h.a, h.y + q * 0.36, hz + 0.06]);
  shut.push([box(0.1, 0.12, 0.05), 0xc9a24a, h.a, h.y - 0.42, hz + 0.09], [box(0.86, 0.42, 0.015), 0xf4eedd, h.a, h.y + 0.05, hz + 0.09, 0, 0, 0.03], ...letters('BACK IN', 0.1, 0x3a3f40, h.a, h.y + 0.14, hz + 0.1, { rz: 0.03 }), ...letters('DECEMBER', 0.1, 0x3a3f40, h.a, h.y - 0.04, hz + 0.1, { rz: 0.03 }));
  const cx = W / 2 + 1.25, paints = [0xb4482f, 0xb4482f, 0x3f6f86, 0xb4482f, 0xc9973a, 0xb4482f]; for (const q of [-0.45, 0.45]) shut.push([box(0.14, 0.14, 4.6), 0x6e5138, cx + q, 0.07, -0.2]);
  for (let i = 0; i < 9; i++) chair(shut, cx + 0.05 * (r() - 0.5), -0.24, -2.05 + i * 0.44, { ry: 0.05 * (r() - 0.5), tip: 0.1, seat: paints[i % 6] });
  for (let i = 0; i < 3; i++) chair(shut, cx + 0.12 * (r() - 0.5), 0.12 + i * 0.06, 2.75 + i * 0.4, { ry: Math.PI + 0.2 * (r() - 0.5), tip: 0.42, seat: paints[(i + 2) % 6] });
  for (let i = 0; i < 46; i++) shut.push([box(0.11, 0.012, 0.08), [0xc8742c, 0xd9a23a, 0xa8482a][i % 3], -3.9 + 7.8 * r(), DECK + 0.012, F + 0.3 + (PORCH - 0.5) * r() ** 0.5, 0.15 * r(), 6 * r(), 0.15 * r()]);
  // Open: the shutter propped up on two sticks, warm inside, the pot, mugs in a line, a board with one thing on it, a bench with a blanket.
  const up = h.y + h.h / 2 + 0.05; open.push([box(h.w, 0.05, 1.05), 0x51624f, h.a, up + 0.16, hz + 0.55, -0.3], [box(h.w - 0.05, h.h - 0.02, 0.02), 0xd89a52, h.a, h.y, F + 0.0], [box(h.w - 0.1, 0.05, 0.05), 0x7a5637, h.a, h.y + 0.12, F + 0.03]);
  for (const q of [-1, 1]) open.push(beam([h.a + q * 1.12, h.y - 0.45, hz + 0.08], [h.a + q * 1.12, up + 0.24, hz + 0.86], 0.04, 0.04, wood));
  for (let i = 0; i < 9; i++) open.push([rod(0.06, 0.05, 0.13, 8), [0x3f6f86, 0xf0e8d8, 0xb4482f, 0xc9973a][i % 4], h.a - 1.0 + i * 0.25, h.y + 0.21, F + 0.05]);
  const sh = h.y - h.h / 2 + 0.005; open.push([rod(0.1, 0.15, 0.3, 12), 0x3f6f86, h.a + 0.75, sh + 0.15, hz + 0.18], [rod(0.02, 0.1, 0.05, 12), 0x34596b, h.a + 0.75, sh + 0.325, hz + 0.18], beam([h.a + 0.62, sh + 0.12, hz + 0.18], [h.a + 0.48, sh + 0.28, hz + 0.2], 0.045, 0.045, 0x3f6f86), [new THREE.TorusGeometry(0.09, 0.016, 5, 10, Math.PI), 0x23292b, h.a + 0.87, sh + 0.17, hz + 0.18, 0, 0, -Math.PI / 2]);
  for (const [i, c] of [0xf0e8d8, 0xb4482f, 0xf0e8d8].entries()) open.push([rod(0.055, 0.045, 0.11, 8), c, h.a - 0.2 + i * 0.2, sh + 0.055, hz + 0.2 + 0.05 * (i % 2)], [rod(0.045, 0.045, 0.005, 8), 0x3b2418, h.a - 0.2 + i * 0.2, sh + 0.1, hz + 0.2 + 0.05 * (i % 2)]);
  open.push([box(0.7, 0.95, 0.04), 0x2b3331, 0.05 - 0.0, DECK + 0.5, pz - 0.35, -0.16], [box(0.78, 0.06, 0.06), wood, 0.05, DECK + 0.97, pz - 0.42, -0.16], ...letters('COFFEE', 0.12, 0xf0ead6, 0.05, DECK + 0.62, pz - 0.3));
  open.push([box(1.6, 0.06, 0.42), 0xb08c68, -3.05, DECK + 0.46, F + 0.42], [box(1.6, 0.34, 0.05), 0xb08c68, -3.05, DECK + 0.76, F + 0.2, -0.12], [box(0.6, 0.03, 0.46), 0xb4482f, -2.7, DECK + 0.505, F + 0.42], [box(0.6, 0.26, 0.03), 0xb4482f, -2.7, DECK + 0.38, F + 0.66]); for (const q of [-0.68, 0.68]) open.push([box(0.07, 0.44, 0.36), 0x7a5637, -3.05 + q, DECK + 0.22, F + 0.42]);
  g.add(made(out)); const shutG = made(shut), openG = made(open); g.add(shutG, openG);
  // Lamps along the porch: small, warm, lit by night().
  const bulbs = new THREE.Group(), glow = new THREE.MeshBasicMaterial({ color: 0x8d8468 }), wire = []; { const n = 9, geo = new THREE.SphereGeometry(0.055, 7, 5), at = i => [-3.9 + 7.8 * i / n, ptop - 0.16 - 0.1 * Math.sin((i % 3) / 3 * Math.PI), pz + 0.1]; for (let i = 0; i <= n; i++) { const m = new THREE.Mesh(geo, glow); m.position.set(...at(i)); m.position.y -= 0.06; bulbs.add(m); if (i) wire.push(beam(at(i - 1), at(i), 0.012, 0.012, 0x23292b)); } bulbs.add(made(wire, false)); } openG.add(bulbs);
  // What the pot does all day.
  const steam = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.012, 0.4, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })); steam.position.set(h.a + 0.75, sh + 0.55, hz + 0.18); openG.add(steam);
  const { mesh, windows } = panes(wins); g.add(mesh);
  const white = [slab(-1, 0, RIDGE, ...back, 0xf4f7fa, 0.2, 0.2), slab(1, 0, RIDGE, F + 0.05, EAVE - 0.02, 0xf4f7fa, 0.2, 0.2), slab(1, F, EAVE, ...lip, 0xf4f7fa, 0.2, 0.2), [box(0.5, 0.12, 2.1), 0xf4f7fa, -W / 2 - 0.36, 1.1, -1.15], [box(2.1, 0.07, 0.36), 0xf4f7fa, -1.0, 0.15, F + PORCH + 0.4]]; const snowG = made(white); snowG.visible = false; g.add(snowG);
  let t = 0;
  Object.assign(g.userData, {
    windows, hatch: { x: h.a, y: h.y, z: F + 0.9 },           // where to stand for a coffee
    open(k) { const yes = k >= 0.5; shutG.visible = !yes; openG.visible = yes; for (const w of windows) w.set(yes && !/loft/.test(w.id) ? 'lit' : 'dark'); },
    snow(k) { snowG.visible = k > 0.05; },
    night(k) { glow.color.setHex(k > 0.3 ? 0xffd890 : 0xcdbb8a); },
    step(dt) { t += dt; if (openG.visible) { steam.rotation.y = t * 0.4; steam.position.y = sh + 0.55 + 0.03 * Math.sin(t * 1.3); steam.material.opacity = 0.14 + 0.07 * Math.sin(t * 1.9); } },
  });
  g.userData.tick = g.userData.step; g.userData.open(0);
  return g;
}

// The board before the covered bridge. A town's own sign: nobody has painted it for a while.
export function busSign() {
  const out = [[box(0.11, 2.1, 0.11), 0x7a6650, 0, 1.05, 0, 0, 0, 0.02], [box(1.5, 0.86, 0.04), 0xf0ead8, 0, 1.72, 0.08, 0, 0, -0.025], [box(1.56, 0.05, 0.06), 0x3a3f40, 0, 2.17, 0.08, 0, 0, -0.025], [box(1.56, 0.05, 0.06), 0x3a3f40, 0, 1.27, 0.08, 0, 0, -0.025]];
  ['CLOSED', 'TO BUSES'].forEach((w, i) => out.push(...letters(w, 0.22, 0x9c2f24, 0, 1.9 - i * 0.36, 0.105, { rz: -0.025 })));
  return made(out);
}
export const OWN = { landing: { w: W, d: D, h: RIDGE, floors: [{ x: 0, z: F + 0.12 + PORCH / 2, w: W + 0.3, d: PORCH, y: DECK }], draw: landing } };
