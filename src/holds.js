// The looks of what a rider touches: grips, saddles and the trim on bars, for the made-up makers (Finn, 2026-12-28: "I think I want to go for the full parts and frames re-do").
// One idea a maker, as with the treads (treads.js), and one shape a model. A part names its look (`look: { grip: 'twine' }`), or is one of the renamed ones listed here, which
// have theirs once the made-up names are on (`by`). All shapes are our own. partMesh.js makes the grip's and the saddle's body; what stands on it is made here.
// Only functions and tables when it loads, for the reason setlooks.js gives.
import * as THREE from 'three';
import { put, discX, box, ball, rod, turned, isFine } from './partMesh.js';

const TAU = Math.PI * 2, BRASS = 0xb8924a, SILVER = 0xd8dbe0, COPPER = 0xb0673a, CREAM = 0xeadfc6, BLACK = 0x1c1c1e, BLUE = 0x2c56c8;
const wave = (x, p = 1) => Math.max(0, x) ** p, hump = (x, at, w) => Math.exp(-(((x - at) / w) ** 2)), ease = (x, w = 0.05) => Math.sqrt(Math.min(1, Math.max(0, Math.min(x, 1 - x)) / w));

// ---- grips ----
// f: how far the skin is from the bar's middle, in grip radii, at x (0 the inner end, 1 the outer) and a (0 up, a quarter turn is forward, minus a quarter back to the palm).
// nx, na: how finely it is cut. flat: faces left flat. lock: clamps at both ends, in this color. on: what stands on it.
export const GRIPS = {
  // Palm Reader: the three lines of a hand, twice round.
  lines: { f: x => 0.97 + 0.33 * hump(x, 0, 0.025), nx: 26, na: 16, on: (g, k) => { for (const t of [0, Math.PI]) for (const [a0, a1, x0, x1, bend] of [[0.2, 0.75, 0.1, 0.9, 0.55], [0.95, 1.25, 0.12, 0.82, 0.3], [1.5, 2.6, 0.12, 0.94, -0.6]]) k.cord(x => t + a0 + (a1 - a0) * x + bend * Math.sin(Math.PI * x), x0, x1, 0.985, 0.0027); } },
  // An old wallet: hide sewn along the top with fat thread.
  wallet: { f: x => 0.99 + 0.05 * Math.sin(Math.PI * x), nx: 8, na: 18, on: (g, k) => { const m = k.M(CREAM); for (let i = 0; i < 13; i++) for (const s of [-1, 1]) k.stud(m, 0.06 + i * 0.073, s * 0.2, 1.045, [0.0042, 0.0014, 0.0016], s * 0.75); k.cap(BRASS); } },
  // Fluted, fat in the middle.
  fluted: { f: (x, a) => (1.14 + 0.08 * Math.sin(Math.PI * x) + 0.07 * Math.cos(8 * a) * ease(x, 0.12)) * (0.86 + 0.14 * ease(x)), nx: 14, na: 48 },
  // Gills up the stem and a round cap with spots.
  toadstool: { f: x => 0.94 + 0.16 * Math.abs(Math.cos(Math.PI * 9 * x)) ** 0.7 + 0.42 * hump(x, 0, 0.02), nx: 54, na: 14, on: (g, k) => {
    const L = k.len, r = k.r; turned(g, k.c, [[L - 0.004, r * 1.05], [L - 0.003, r * 1.55], [L + 0.002, r * 1.5], [L + 0.0065, r * 1.18], [L + 0.0095, r * 0.6], [L + 0.0102, 0]], [0, 0, 0], isFine() ? 22 : 12);
    if (isFine()) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ball(g, k.M(CREAM), 0.0034, [L + 0.0042, Math.cos(a) * r * 1.22, Math.sin(a) * r * 1.22], 8); } if (isFine()) ball(g, k.M(CREAM), 0.0042, [L + 0.0085, 0, 0], 8); } },
  // Foam, one long barrel.
  sponge: { f: x => (1.1 + 0.26 * Math.sin(Math.PI * x) ** 0.8) * (0.8 + 0.2 * ease(x, 0.06)), nx: 16, na: 18 },
  // Lock-ons cut in diamonds.
  ruff: { f: (x, a) => 1 + 0.1 * wave(Math.cos(6 * a + 34 * x) * Math.cos(6 * a - 34 * x), 0.6), nx: 60, na: 48, lock: BLACK },
  // Handschmeichler: a broad rest behind for the heel of the hand, fine lines across it; the other has a smaller rest and room for each finger.
  schmetterling: { f: (x, a) => 0.98 + 0.95 * Math.sin(Math.PI * x ** 1.5) ** 1.1 * wave(Math.cos(a + Math.PI / 2), 5) + 0.018 * Math.cos(110 * x), nx: 56, na: 32, on: (g, k) => k.ring(0, 0.006, 1.12, SILVER) },
  handschuh: { f: (x, a) => 1 + 0.5 * Math.sin(Math.PI * x ** 1.3) * wave(Math.cos(a + Math.PI / 2), 4) - 0.1 * wave(Math.cos(a - Math.PI / 2), 1) * Math.cos(TAU * 4 * x) ** 2, nx: 40, na: 28, on: (g, k) => k.ring(0, 0.006, 1.12, BLACK) },
  // Ferris: a rib for every finger's width, scooped out where the fingers go.
  firm: { f: (x, a) => 0.96 + 0.11 * Math.abs(Math.cos(TAU * 6 * x)) ** 0.4 - 0.08 * wave(Math.cos(a - 2.2), 1) * Math.sin(TAU * 2 * x) ** 2 + 0.28 * hump(x, 0, 0.022), nx: 64, na: 20 },
  // Birchall: rings of hide pushed on one by one and held by two of brass.
  washers: { f: x => 0.96 + 0.09 * Math.abs(Math.sin(Math.PI * 13 * x)) ** 0.35, nx: 78, na: 18, on: (g, k) => { k.ring(0, 0.0045, 1.12, BRASS); k.ring(k.len - 0.0045, 0.0045, 1.12, BRASS); } },
  // Birchall's plain ones: one strip wound round and round, edge over edge.
  wound: { f: (x, a) => 0.96 + 0.07 * (((x * 8 + a / TAU) % 1 + 1) % 1), nx: 60, na: 20, on: (g, k) => k.cap(BRASS) },
  // Pemberton: long flutes with a waist, as on every bike by the harbor wall.
  everyday: { f: (x, a) => 0.96 + 0.1 * hump(x, 0.5, 0.05) + 0.035 * Math.cos(12 * a) * (Math.abs(x - 0.5) > 0.09 ? 1 : 0) * ease(x, 0.1) + 0.4 * hump(x, 0, 0.022) + 0.12 * hump(x, 1, 0.03), nx: 40, na: 48 },
  // Tsuru: a length of cane, with its joints.
  cane: { f: x => 0.94 + 0.03 * Math.cos(TAU * 3 * x) + [0.03, 0.35, 0.67, 0.97].reduce((n, at) => n + 0.13 * hump(x, at, 0.012), 0), nx: 90, na: 18, on: (g, k) => { for (const at of [0.03, 0.35, 0.67, 0.97]) k.ring(at * k.len - 0.0022, 0.0009, 1.005, 0x7a5a2c); } },
  // Thistledown: cotton twine, whipped on and shellacked.
  twine: { f: (x, a) => 0.95 + 0.075 * Math.abs(Math.cos(Math.PI * 26 * x + a / 2)) ** 0.5, nx: 130, na: 12 },
  // Swann & Spooner: turned wood in silver collars.
  handle: { f: x => 0.9 + 0.2 * Math.sin(Math.PI * x ** 0.8) - 0.03 * hump(x, 0.12, 0.012) - 0.03 * hump(x, 0.88, 0.012), nx: 40, na: 22, on: (g, k) => { for (const at of [0, k.len - 0.008]) { k.ring(at, 0.008, 1.06, SILVER); if (isFine()) for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; ball(g, k.M(SILVER), 0.0015, [at + 0.004, Math.cos(a) * k.r * 1.08, Math.sin(a) * k.r * 1.08], 6); } } } },
  // Mostly Air: holes, big in the middle.
  pepper: { f: x => 1.03 + 0.04 * Math.sin(Math.PI * x), nx: 10, na: 20, on: (g, k) => { if (!isFine()) return; const m = k.M(0x050506); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) k.spot(m, 0.1 + j * 0.1, (i + j % 2 / 2) / 9 * TAU, 0.0037 - Math.abs(j - 4) * 0.00055, 1.035 + 0.04 * Math.sin(Math.PI * (0.1 + j * 0.1))); } },
  // Kitewright: flat faces, every ring of them turned half a face from the last.
  facets: { f: () => 1.1, nx: 6, na: 7, flat: true, lock: 'accent' },
  // Kuma: a bear has been along it.
  paws: { f: x => 1 + 0.3 * hump(x, 0, 0.022), nx: 24, na: 18, on: (g, k) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = 0.19 + j * 0.21, a = (i + j % 2 / 2) / 3 * TAU; k.stud(k.c, x - 0.025, a, 1.03, [0.0095, 0.0026, 0.0125], 0, 'round'); for (const [q, z] of [[0.055, -0.34], [0.075, 0], [0.055, 0.34]]) k.stud(k.c, x + q, a + z, 1.03, [0.0046, 0.0026, 0.0046], 0, 'round'); } } },
  // Haguruma: thin and long, sixty rings to it.
  track: { f: x => 0.91 + 0.05 * Math.abs(Math.cos(TAU * 11 * x)) + 0.4 * hump(x, 0, 0.022) + 0.2 * hump(x, 1, 0.03), nx: 90, na: 14 },
  // Violet Hour: fins, between two purple clamps.
  fins: { f: x => 0.95 + 0.15 * Math.abs(Math.cos(Math.PI * 10 * x)) ** 0.25, nx: 80, na: 18, lock: 'accent' },
  // Goodenough: a grip, with a dot.
  dot: { f: x => 1 + 0.03 * Math.sin(Math.PI * x), nx: 6, na: 18, on: (g, k) => discX(g, k.M(CREAM), k.r * 0.55, 0.001, k.len + 0.0004, 0, 0, 16) },
  // Trailmix: whatever was in the bag.
  gorp: { f: x => 0.98 + 0.3 * hump(x, 0, 0.022), nx: 24, na: 16, on: (g, k) => { const D = [[0.13, 0.1, 5, 4, 0.3], [0.2, 0.62, 4, 6, -0.4], [0.17, 0.36, 6, 3, 0.8], [0.27, 0.85, 5, 5, 0.1]]; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) for (const [x, a, p, q, t] of D) k.stud(k.c, x + j * 0.19, (a + i + j * 0.37) / 3 * TAU, 1.02, [p * 0.0011, 0.0026, q * 0.0011], t + j); } },
  // Bar tape on a straight bar: wound in wide overlapping turns.
  tape: { f: (x, a) => 0.86 + 0.05 * (((x * 6 + a / TAU) % 1 + 1) % 1), nx: 48, na: 18, on: (g, k) => k.ring(0, 0.004, 0.94, BLACK) },
};
const GRIP_OF = {
  'oury-black': 'lines', 'oury-olive': 'lines', 'collab-lifeline-transfer': 'lines', 'pdw-whiskey': 'wallet', 'esi-chunky-orange': 'fluted', 'odi-mushroom-red': 'toadstool', 'ergon-gc1': 'schmetterling', 'ergon-gp1': 'handschuh',
  'newbaums-yellow': 'tape', 'velo-orange-cloth-green': 'tape', 'raleigh-tape-black': 'tape', 'ritchey-true-grip': 'firm', 'grab-on-foam': 'sponge', 'brooks-slender': 'wound', 'odi-ruffian-blue': 'ruff', 'raleigh-sports-grips': 'everyday',
};
export const gripLook = part => GRIPS[part.look?.grip ?? (part.by ? GRIP_OF[part.base ?? part.id] : null)];
export function touchGrip(g, k, part, M, len, r) {
  const c = M(part.color ?? BLACK), nx = isFine() ? k.nx : Math.min(8, k.nx), na = isFine() ? k.na : Math.min(12, k.na), lock = k.lock && M(k.lock === 'accent' ? part.accent ?? 0x8d9096 : k.lock);
  const e = lock ? 0.0072 : 0, L = len - e * 2, pos = [], idx = [], rows = [[0, 0.0112], ...Array.from({ length: nx + 1 }, (_, i) => [i / nx]), [1, r * 0.72]];          // in to the bar at one end, to the sunk plug at the other
  rows.forEach(([x, fix], i) => { for (let j = 0; j <= na; j++) { const a = (j % na + (k.flat ? i % 2 / 2 : 0)) / na * TAU, q = fix ?? r * k.f(x, a > Math.PI ? a - TAU : a); pos.push(e + x * L, Math.cos(a) * q, Math.sin(a) * q); } });
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; if (k.flat && i % 2) idx.push(a, b + 1, b, a, a + 1, b + 1); else idx.push(a, a + 1, b, a + 1, b + 1, b); }
  let geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  if (k.flat) geo = geo.toNonIndexed();
  geo.computeVertexNormals();
  if (!k.flat) { const n = geo.attributes.normal; for (let i = 0; i < rows.length; i++) { const a = i * (na + 1), b = a + na, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }   // no seam along the top
  put(g, geo, c); discX(g, lock || c, r * (lock ? 0.8 : 0.74), 0.0014, len - 0.0012, 0, 0, 14);
  const on = {
    M, c, len, r,
    ring: (x, w, q, color) => turned(g, M(color), [[x, r * q * 0.94], [x + w * 0.2, r * q], [x + w * 0.8, r * q], [x + w, r * q * 0.94], [x + w, 0.0112]], [0, 0, 0], isFine() ? 22 : 12),
    cap: color => { on.ring(len - 0.006, 0.006, 1.06, color); discX(g, M(color), r * 1.0, 0.001, len, 0, 0, 18); },
    // Something small standing on the skin: [along, up, round] in metres, turned by t.
    stud: (m, x, a, q, [p, h, w], t = 0, shape = 'box') => { if (!isFine()) return; const o = put(g, shape === 'round' ? new THREE.CylinderGeometry(0.42, 0.5, 1, 10) : new THREE.BoxGeometry(1, 1, 1), m, [x * len, Math.cos(a) * r * q, Math.sin(a) * r * q], [a, 0, 0]); o.scale.set(p, h, w); if (t) o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), t)); },
    spot: (m, x, a, R, q) => put(g, new THREE.CircleGeometry(R, 10), m, [x * len, Math.cos(a) * (r * q + 0.0003), Math.sin(a) * (r * q + 0.0003)], [a - Math.PI / 2, 0, 0]),
    cord: (at, x0, x1, q, w) => { if (!isFine()) return; const C = new THREE.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => { const x = i / 10, a = at(x); return new THREE.Vector3((x0 + (x1 - x0) * x) * len, Math.cos(a) * r * q, Math.sin(a) * r * q); })); put(g, new THREE.TubeGeometry(C, 24, w, 6), c); },
  };
  if (lock) for (const x of [0, len - 0.007]) { turned(g, lock, [[x, 0.0112], [x + 0.0002, r * 1.04], [x + 0.001, r * 1.12], [x + 0.006, r * 1.12], [x + 0.0068, r * 1.04], [x + 0.007, 0.0112]], [0, 0, 0], isFine() ? 22 : 12); put(g, new THREE.CylinderGeometry(0.0017, 0.0017, 0.002, 6), M(0x8d9096), [x + 0.0035, -r * 1.12, 0]); }
  k.on?.(g, on);
}

// ---- saddles ----
// Each is what partMesh.js needs for the body (shape, rivets, springs, kick, thin, nose: how broad the nose is) and `on`, what is sewn, pinned or laid on top.
// k.strip(material, [[u, z]...], half width): a band lying on the cover; u is -1 to 1 across it, z metres, the nose at +0.14. k.tack: a pin's head. k.at: a point on it.
const LEATHER = { shape: 'leather', rivets: 'copper' }, PAD = { shape: 'padded', kick: 0.15 };
const line = (u0, u1, z0, z1, n = 12) => Array.from({ length: n + 1 }, (_, i) => [u0 + (u1 - u0) * i / n, z0 + (z1 - z0) * i / n]);
const edge = (u, z0 = -0.114, z1 = 0.125, R = 0.024) => { const turn = Array.from({ length: 5 }, (_, i) => { const t = (i + 1) / 6 * Math.PI / 2; return [u * (0.74 + 0.26 * Math.cos(t)), z0 + R * (1 - Math.sin(t))]; }), side = [...line(u, u, z1, z0 + R, 18), ...turn]; return [...side, ...line(u * 0.74, -u * 0.74, z0, z0, 8), ...side.map(([a, z]) => [-a, z]).reverse()]; };        // round the cover, a share u of the way out, with the back corners turned
const crease = (k, color, ...us) => { for (const u of us) k.strip(k.M(color), edge(u), 0.0008); };
const quilt = (k, color, z0, z1, d = 0.03) => { const m = k.M(color); for (let c = z0 - 0.12; c < z1 + 0.12; c += d) for (const s of [-1, 1]) { const p = line(-0.66, 0.66, 0, 0, 16).map(([u]) => [u, c + s * u * 0.062]).filter(q => q[1] >= z0 && q[1] <= z1); if (p.length > 2) k.strip(m, p, 0.0008); } k.strip(m, line(-0.68, -0.68, z0, z1), 0.0009); k.strip(m, line(0.68, 0.68, z0, z1), 0.0009); };
const slotted = (k, lace) => { const n = 14; k.strip(k.M(0x141210), line(0, 0, -0.082, 0.078, n), 0.0062); k.strip(k.M(lace), line(-0.0001, -0.0001, -0.09, -0.083, 2), 0.004); for (let i = 0; i < 7; i++) { const z = -0.072 + i * 0.0235; for (const s of [-1, 1]) k.rope(k.M(lace), [k.at(-0.009 * s, z, 0.0008, true), k.at(0, z + 0.006, 0.0012, true), k.at(0.009 * s, z + 0.012, 0.0008, true)], 0.0011); } };
const vine = k => {                                        // leaves cut into the hide by hand, up both sides
  const m = k.M(k.deepen), leaf = (u, z, a, r) => { const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * TAU, x = Math.cos(t) * r, y = Math.sin(t) * r * 0.42 * (1 - 0.35 * Math.cos(t)); p.push([(u * 1 + (x * Math.cos(a) - y * Math.sin(a)) / 0.06), z + x * Math.sin(a) + y * Math.cos(a)]); } k.strip(m, p, 0.0005); };
  for (const s of [-1, 1]) { k.strip(m, Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [s * (0.46 + 0.1 * Math.sin(t * 15)), -0.098 + t * 0.13]; }), 0.0008); for (let i = 0; i < 6; i++) leaf(s * (0.46 + (i % 2 ? 0.2 : -0.19)), -0.088 + i * 0.022, s * (i % 2 ? 0.6 : 2.4) + (s < 0 ? Math.PI : 0) * 0, 0.0085); }
  for (let i = 0; i < 6; i++) leaf(0.0 + Math.cos(i / 6 * TAU) * 0.1, -0.082 + Math.sin(i / 6 * TAU) * 0.0075, i / 6 * TAU, 0.0068); k.tack(m, 0, -0.082, 0.0026, 0.3);
};
export const SADDLES = {
  curate: { ...LEATHER, on: k => { crease(k, 0x2a1c12, 0.8, 0.86); k.badge(BRASS); } },
  slim: { ...LEATHER, rivets: 'steel', on: k => { crease(k, 0x2a1c12, 0.84); k.badge(SILVER); } },
  bishop: { ...LEATHER, rivets: 'big', on: k => { crease(k, 0x8a6a3a, 0.7); k.badge(COPPER); } },
  kestrel: { ...LEATHER, nose: 0.92, on: k => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.strip(k.M(0x2a1c12), line(s * 0.2, s * 0.84, -0.1 + i * 0.02, -0.056 + i * 0.024), 0.0009); k.badge(COPPER); } },       // a wing's three long feathers
  sprung: { ...LEATHER, springs: true, on: k => { crease(k, 0x2a1c12, 0.8, 0.86); k.badge(BRASS); } },
  magpie: { ...LEATHER, springs: true, on: k => { for (const s of [-1, 1]) k.strip(k.M(CREAM), line(s * 0.86, s * 0.74, -0.095, 0.05), 0.0026); k.badge(SILVER); } },
  wren: { ...LEATHER, nose: 1.12, on: k => { crease(k, CREAM, 0.76); k.badge(BRASS); } },
  // More leather (Finn, 2026-12-28, 21:41Z: "make sure there are a few  good leather ones"). cut: the skirt trimmed away by the thighs; laced: a cord under it, its color; deep: a longer skirt.
  sandpiper: { ...LEATHER, nose: 0.92, cut: 0.021, on: k => { crease(k, 0x2a1c12, 0.62); k.badge(BRASS); } },
  grandcol: { ...LEATHER, rivets: 'flat', deep: 1.35, nose: 1.06, laced: 0xe8dcc0, on: k => { crease(k, 0x6b4424, 0.72, 0.78); k.badge(SILVER); } },
  homestead: { ...LEATHER, deep: 1.15, on: k => { crease(k, k.deepen, 0.84); vine(k); k.badge(BRASS); } },
  chestnut: { ...LEATHER, rivets: 'big', nose: 0.96, deep: 1.1, on: k => { k.strip(k.M(k.deepen), line(0, 0, -0.1, 0.12, 18), 0.0008); crease(k, k.deepen, 0.76); k.badge(COPPER); } },
  persimmon: { ...LEATHER, cut: 0.01, on: k => { for (const s of [-1, 1]) for (let i = 0; i < 26; i++) k.strip(k.M(CREAM), line(s * 0.74, s * 0.74, -0.098 + i * 0.0083, -0.0932 + i * 0.0083, 1), 0.0009); k.badge(BRASS); } },
  // Many Hands (handparts.js): blue thread, and four brass pins down each side.
  hands: { ...LEATHER, deep: 1.12, cut: 0.008, on: k => { crease(k, 0x1f3767, 0.76, 0.81); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.tack(k.M(BRASS), s * 0.6, -0.084 + i * 0.021, 0.0026, 0.4); k.badge(BRASS); } },
  galosh: { shape: 'cambium', on: k => { for (let i = -4; i <= 4; i++) k.strip(k.M(k.dark), line(i * 0.17, i * 0.17, -0.112, 0.118, 18), 0.0007); } },
  // Nonna sews hers in diamonds, more of them the slower you mean to go.
  piuma: { ...PAD, thin: true, kick: 0.22, on: k => quilt(k, k.dark, -0.115, -0.045) },
  veloce: { ...PAD, kick: 0.1, on: k => { for (const u of [-0.45, 0, 0.45]) k.strip(k.M(k.dark), line(u, u * 0.8, -0.11, 0.1, 16), 0.0011); } },
  domenica: { ...PAD, on: k => quilt(k, k.dark, -0.115, 0.03) },
  contessa: { shape: 'leather', rivets: 'big', on: k => { quilt(k, 0x3a2414, -0.1, -0.02, 0.026); k.badge(BRASS); } },
  merenda: { ...PAD, kick: 0.08, on: k => { quilt(k, k.dark, -0.115, 0.1, 0.036); k.strip(k.M(0xa3262a), edge(0.9), 0.0016); } },
  // Trailmix: a garage, a glue gun and a sofa.
  recliner: { ...PAD, kick: 0.3, on: k => { for (let i = 0; i < 6; i++) k.strip(k.M(k.dark), line(-0.76, 0.76, -0.108 + i * 0.013, -0.108 + i * 0.013), 0.0011); for (const s of [-1, 1]) k.strip(k.M(k.dark), line(s * 0.76, s * 0.7, -0.112, 0.09, 16), 0.0011); } },
  lawnchair: { ...PAD, kick: 0.36, on: k => { for (let i = 0; i < 5; i++) k.strip(k.M(i % 2 ? 0xe6e2d6 : 0x2f7d5b), line(-0.8, 0.8, -0.094 + i * 0.019, -0.094 + i * 0.019, 18), 0.0064); for (const u of [-0.52, 0, 0.52]) k.strip(k.M(u ? 0x2f7d5b : 0xe6e2d6), line(u, u, -0.106, -0.008, 18), 0.0058, 0.0016); } },
  rocket: { ...PAD, kick: 0.5, on: k => { for (const s of [-1, 1]) { k.strip(k.M(0xd8432e), line(s * 0.62, s * 0.1, -0.112, 0.105, 18), 0.0026); k.strip(k.M(0xe9a02c), line(s * 0.38, s * 0.06, -0.112, 0.06, 16), 0.0018); } } },
  // Porch Swing: a slot, laced across.
  hammock: { ...LEATHER, slot: true, on: k => { slotted(k, CREAM); k.badge(BRASS); } },
  glider: { ...LEATHER, slot: true, springs: true, on: k => { slotted(k, 0x7a2e24); crease(k, 0x2a1c12, 0.84); } },
  // Mirabelle: a cornflower on each corner.
  dimanche: { ...LEATHER, rivets: 'steel', on: k => { crease(k, 0xb8924a, 0.82); for (const s of [-1, 1]) k.flower(s * 0.62, -0.093); } },
  bleuet: { ...LEATHER, rivets: 'steel', on: k => { crease(k, BLUE, 0.84); for (const s of [-1, 1]) k.flower(s * 0.62, -0.093); k.flower(0, 0.118, 0.7); } },
  parlour: { ...PAD, kick: 0.05, springs: true, on: k => { k.strip(k.M(CREAM), edge(0.9), 0.002); for (const [u, z] of [[-0.45, -0.088], [0, -0.092], [0.45, -0.088], [-0.3, -0.055], [0.3, -0.055], [0, -0.02]]) k.tack(k.M(CREAM), u, z, 0.0034); } },
  meadow: { ...LEATHER, on: k => { k.strip(k.M(0x6b4324), edge(0.8, -0.106), 0.0075); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.tack(k.M(COPPER), s * 0.8, -0.068 + i * 0.022, 0.0016); } },
  banked: { ...PAD, thin: true, kick: 0.08, nose: 0.88, on: k => { for (const u of [-0.32, 0.32]) k.strip(k.M(CREAM), line(u, u * 0.8, -0.112, 0.112, 18), 0.0011); } },
  plenty: { ...PAD, on: k => k.tack(k.M(CREAM), 0, -0.085, 0.0075, 0.16) },
  dusk: { ...PAD, thin: true, kick: 0.24, on: k => { for (let i = 0; i < 7; i++) k.strip(k.M(k.dark), line(-0.74 + i * 0.07, 0.74 - i * 0.07, -0.106 + i * 0.012, -0.106 + i * 0.012), 0.0016); } },
  // The black ones (Finn, 2026-12-28, 21:37Z: "make sure to have the classic black mtb and road seats too"). deep: how tall the sides are; scoop: how far the middle dips (m); relief: a channel (m deep).
  vigilia: { ...PAD, kick: 0.12, deep: 1.3, nose: 1.08, on: k => { crease(k, k.dark, 0.7); for (const u of [-0.72, -0.36, 0, 0.36, 0.72]) k.tack(k.M(COPPER), u, -0.106 + u * u * 0.012, 0.0036); } },
  tornante: { ...PAD, thin: true, kick: 0.62, scoop: 0.004, nose: 0.92, on: k => { for (const u of [-0.5, 0.5]) k.strip(k.M(k.dark), line(u, u * 0.7, -0.112, 0.118, 20), 0.0009); k.strip(k.M(CREAM), line(-0.46, 0.46, -0.106, -0.106), 0.0021); } },
  stirrup: { ...PAD, thin: true, kick: 0.16, on: k => { crease(k, k.dark, 0.62); const p = []; for (let i = 0; i < 13; i++) for (let j = -2; j <= 2; j++) if ((i + j) % 2 === 0) p.push([j * 0.2, -0.09 + i * 0.0135]); k.dots(0x050506, p, 0.0017); } },
  overpass: { ...PAD, thin: true, kick: 0.1, nose: 1.3, relief: 0.007, on: k => { k.strip(k.M(0x060607), line(0, 0, -0.112, 0.068, 22), 0.0056, 0.0018); for (const s of [-1, 1]) k.strip(k.M(k.dark), line(s * 0.78, s * 0.86, -0.1, 0.06, 18), 0.0012); } },
  tailgate: { ...PAD, kick: 0.46, deep: 1.12, relief: 0.0045, on: k => { k.strip(k.M(0x060607), line(0, 0, -0.112, 0.05, 22), 0.0056, 0.0018); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) k.strip(k.M(k.dark), line(s * 0.34, s * 0.88, -0.108 + i * 0.016, -0.098 + i * 0.013), 0.0011); k.strip(k.M(0x55585e), line(s * 0.93, s * 0.93, -0.106, -0.062), 0.0055, 0.0011); } } },
  nap: { ...PAD, kick: 0.24, deep: 1.22, nose: 1.15, on: k => { for (const u of [-0.56, -0.28, 0.28, 0.56]) k.strip(k.M(k.dark), line(u, u, -0.108, -0.012, 14), 0.0016); k.strip(k.M(k.dark), line(-0.56, 0.56, -0.012, -0.012), 0.0016); for (const [u, z, r] of [[0, -0.062, 0.0068], [-0.15, -0.046, 0.0026], [-0.055, -0.0425, 0.0028], [0.055, -0.0425, 0.0028], [0.15, -0.046, 0.0026]]) k.tack(k.M(k.dark), u, z, r, 0.12); } },
  gritstone: { ...PAD, thin: true, kick: 0.3, nose: 1.04, on: k => { for (const s of [-1, 1]) { k.strip(k.M(0x3f4248), line(s * 0.71, s * 0.72, -0.108, -0.03, 12), 0.0088, 0.0007); k.strip(k.M(k.dark), line(s * 0.44, s * 0.42, -0.114, 0.1, 18), 0.0009); } k.strip(k.M(0x3f4248), line(0, 0, 0.1, 0.128, 8), 0.0088, 0.0008); } },
  skidder: { ...PAD, kick: 0.2, deep: 1.1, on: k => { crease(k, 0x9a9da3, 0.8); for (let i = 0; i < 4; i++) { const z = -0.1 + i * 0.022; k.strip(k.M(k.dark), [...line(-0.72, 0, z, z + 0.02, 6), ...line(0, 0.72, z + 0.02, z, 6)], 0.0016); } } },
};
const SADDLE_OF = {
  'selle-italia-flite': 'piuma', 'wtb-sst': 'recliner', 'brooks-b17': 'curate', 'brooks-b17-black': 'curate', 'brooks-c17': 'galosh', 'selle-italia-turbo': 'veloce', 'brooks-b67': 'sprung', 'wtb-rocket-v': 'rocket', 'selle-anatomica-x1': 'hammock', 'selle-san-marco-rolls': 'domenica',
  'selle-san-marco-regal': 'contessa', 'wtb-speed-v': 'lawnchair', 'brooks-flyer': 'magpie', 'brooks-swift': 'kestrel', 'gilles-berthoud-aspin': 'dimanche', 'brooks-team-pro': 'bishop', 'brooks-c15': 'galosh', 'brooks-b17-narrow': 'slim', 'collab-curate-indigo': 'curate',
};
export const saddleLook = part => SADDLES[part.look?.saddle ?? (part.by ? SADDLE_OF[part.base ?? part.id] : null)];
const shade = (c, k) => [16, 8, 0].reduce((o, b) => o | Math.min(255, Math.max(0, Math.round((c >> b & 255) * k + (k > 1 ? 26 : 0)))) << b, 0);
// skin(x, z): how high the cover is there; wide(z): half its width.
export function touchSaddle(g, look, { M, part, skin, wide }) {
  if (!look.on || !isFine()) return;                      // far off a saddle is its shape and its color
  const c = part.color ?? BLACK, dim = (c >> 16 & 255) + (c >> 8 & 255) + (c & 255) < 200;
  const at = (u, z, up = 0, metres = false) => { const x = metres ? u : u * wide(z); return new THREE.Vector3(x, skin(x, z) + up, z); };
  const k = {
    M, at, dark: dim ? shade(c, 1.35) : shade(c, 0.62), accent: part.accent ?? 0xe8562a, deepen: dim ? shade(c, 1.35) : shade(c, 0.48),
    strip: (m, pts, half, up = half > 0.004 ? 0.0009 : 0.0005) => {
      const N = half > 0.004 ? 5 : 1, P = pts.map(([u, z]) => at(u, z)), pos = [], idx = [];
      P.forEach((p, i) => { const d = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]), n = new THREE.Vector3(d.z, 0, -d.x).normalize(); for (let j = 0; j <= N; j++) { const s = j / N * 2 - 1; const x = Math.max(-wide(p.z), Math.min(wide(p.z), p.x + n.x * half * s)), z = p.z + n.z * half * s; pos.push(x, skin(x, z) + up, z); } });
      for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      if (geo.attributes.normal.getY(0) < 0) { geo.setIndex(idx.reverse()); geo.computeVertexNormals(); }
      return put(g, geo, m);
    },
    tack: (m, u, z, r, flat = 0.6) => { const o = ball(g, m, r, at(u, z, 0.0002).toArray(), 10); o.scale.y *= flat; return o; },
    dots: (color, pts, r) => {                             // small holes punched in the cover: six-sided, flat, all one shape
      const pos = [], idx = [];
      for (const [u, z0] of pts) { const c0 = at(u, z0), n = pos.length / 3; for (let i = 0; i < 6; i++) { const a = -i / 6 * TAU, x = c0.x + Math.cos(a) * r, z = z0 + Math.sin(a) * r; pos.push(x, skin(x, z) + 0.0004, z); } for (let i = 1; i < 5; i++) idx.push(n, n + i, n + i + 1); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return put(g, geo, M(color));
    },
    rope: (m, pts, r) => put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, r, 5), m),
    badge: color => { const o = put(g, new THREE.CylinderGeometry(0.5, 0.5, 1, 24), M(color), [0, skin(0, -0.124) - 0.013, -0.1302], [Math.PI / 2, 0, 0]); o.scale.set(0.026, 0.0016, 0.0085); },                  // the maker's oval on the plate at the back
    flower: (u, z, s = 1) => { const p = at(u, z, 0.0012); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, o = ball(g, M(BLUE), 0.0032 * s, [p.x + Math.cos(a) * 0.0046 * s, p.y - 0.0004, p.z + Math.sin(a) * 0.0046 * s], 8); o.scale.y *= 0.4; } ball(g, M(BRASS), 0.0026 * s, p.toArray(), 8); },
  };
  look.on(k);
}

// ---- bars ----
// What a maker does to a bar beside the clamp, where the light catches it; brace: a tube across, as on a motorbike's. at(s, d): the bar's place d metres out on side s; along the bar is about x there.
const TRIM = {
  rings: (g, k) => { for (const x of [0.0285, 0.0325, 0.0415]) k.ring(x, 0.0016, 1.05, k.metal); },
  sleeve: (g, k) => { k.ring(0.0265, 0.0165, 1.07, k.metal); for (const x of [0.0265, 0.0425]) k.ring(x, 0.0018, 1.13, k.metal); },
  grooves: (g, k) => { for (let i = 0; i < 5; i++) k.ring(0.0275 + i * 0.0036, 0.0011, 1.012, k.M(0x3a3c42)); },
  bands: (g, k) => { k.ring(0.029, 0.0045, 1.015, k.M(k.part.accent ?? 0xc23a2b)); k.ring(0.036, 0.0022, 1.015, k.M(k.part.accent ?? 0xc23a2b)); },
};
const TRIM_OF = { tsuru: 'rings', redferrule: 'bands', pample: 'sleeve', manubrio: 'grooves', pemberton: 'sleeve', thistledown: 'rings', burnttoast: 'grooves', rebuttal: 'bands', muckle: 'grooves', twodoor: 'bands', swann: 'sleeve' };
export function barTrim(g, part, M, metal, { at, fat }) {
  if (!part.by) return;
  if (part.brace) {
    const a = at(1, part.brace), b = at(-1, part.brace), m = metal; rod(g, m, 0.0062, a, b, isFine() ? 14 : 8); for (const p of [a, b]) ball(g, m, 0.0128, p.toArray(), 12);
    if (part.accent) { const p = a.clone().lerp(b, 0.33), q = a.clone().lerp(b, 0.67); rod(g, M(part.accent), 0.0145, p, q, isFine() ? 16 : 8); }            // the pad
  }
  const t = TRIM[part.trim ?? TRIM_OF[part.by]];
  if (!t || !isFine()) return;
  t(g, { M, metal, part, ring: (x, w, q, m) => { for (const s of [-1, 1]) { const p = at(s, x + w / 2), o = put(g, new THREE.CylinderGeometry(fat * q, fat * q, w, 22), m, p.toArray(), [0, 0, Math.PI / 2]); o.castShadow = false; } } });
}
