// Racks, baskets and bags: how each one looks, on the bike (bikeMesh.js) and lying at a stash or on a tile (itemMesh.js).
// Shapes are by eye from makers' and shops' photos, sizes from the catalogue's deck where it has one. Every builder adds its
// pieces to a group g in whatever space its points are given in: +z forward, +y up, -x the drive side.
import * as THREE from 'three';
import { box, rod, put, loft, turned, rounded, isFine, bake } from './partMesh.js';
import { cut, circle } from './houses.js';
import { LUGGAGE_TRIM, LUGGAGE_FRONT, LUGGAGE_REAR } from './luggage.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, t) => a.clone().lerp(b, t);
const BLACK = 0x1b1c1e, SILVER = 0xc9cdd3, WEB = 0x17181a, LEATHER = 0xa5642c, GREY = 0xb9bec4;

// A bent tube through pts, its corners rounded off from `cut` metres before them.
function bent(g, m, r, pts, cut = 0.02, closed = false, seg = 9) {
  const path = pts.length > 2 ? rounded(pts, cut, closed) : new THREE.LineCurve3(...pts);
  return put(g, new THREE.TubeGeometry(path, pts.length > 2 ? pts.length * (isFine() ? seg : 5) : 1, r, isFine() ? 12 : 6, closed), m);
}
// A flat strip of steel or webbing along pts, `w` wide (across `wide`) and t thick.
const strip = (g, m, pts, w, t, wide) => loft(g, m, pts.map(p => [p, w, t]), wide, 8, 8);
const clampRing = (g, m, at, dir, r) => put(g, new THREE.TorusGeometry(r, 0.0028, 5, 16), m, at.toArray()).quaternion.setFromUnitVectors(v(0, 0, 1), dir);

// A deck that isn't tubes: boards of wood running fore and aft, or one sheet with kites or holes cut in it. w, l its size, c its middle.
function deck(g, M, k, part, c, w, l) {
  if (k.wood) { const n = Math.max(3, Math.round(w / 0.056)), b = w / n; for (let i = 0; i < n; i++) { const x = c.x + (i + 0.5 - n / 2) * b; cut(g, M(i % 2 ? k.wood : k.wood - 0x0c0a08), [[x - b * 0.42, c.z - l * 0.49], [x + b * 0.42, c.z - l * 0.49], [x + b * 0.42, c.z + l * 0.49], [x - b * 0.42, c.z + l * 0.49]], 0.009, 0.0015, 'xz', [0, c.y + 0.0095, 0]); if (isFine()) for (const z of [-0.38, 0, 0.38]) rod(g, M(SILVER), 0.0026, v(x, c.y + 0.012, c.z + z * l), v(x, c.y + 0.0146, c.z + z * l), 8); } return; }
  const kind = k.plate === true ? null : k.plate ?? k.cut; if (!kind) return;
  const holes = [], q = 0.006, a = w / 2 - q, b = l / 2 - q;
  if (kind === 'holes') { const s = 0.024, nx = Math.floor((w - 0.03) / s), nz = Math.floor((l - 0.03) / s); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) holes.push(circle(c.x + (i - (nx - 1) / 2) * s, c.z + (j - (nz - 1) / 2) * s, 0.0076, isFine() ? 14 : 6)); }
  else for (const [x, z, h] of [[0, 0.24, 0.5], [0, -0.26, 0.44], [-0.62, 0, 0.3], [0.62, 0, 0.3]]) { const X = c.x + x * a, Z = c.z + z * l, W = w * (x ? 0.1 : 0.2), H = h * l / 2; const p = [[X, Z - H], [X + W, Z - H * 0.2], [X, Z + H], [X - W, Z - H * 0.2]]; holes.push(p); if (!x) cut(g, M(part.accent ?? 0xe8562a), p.map(([m, n]) => [X + (m - X) * 0.55, Z + (n - Z) * 0.55]), 0.003, 0.0004, 'xz', [0, c.y + 0.003, 0]); }
  cut(g, M(part.color), [[c.x - a, c.z - b], [c.x + a, c.z - b], [c.x + a, c.z + b], [c.x - a, c.z + b]], 0.0035, 0.0006, 'xz', [0, c.y + 0.003, 0], holes);
  if (kind !== 'holes') for (const x of [-1, 1]) rod(g, M(part.color), 0.0022, v(c.x, c.y + 0.003, c.z + l * 0.49 * x), v(c.x, c.y + 0.003, c.z), 6);
}

// ---- front racks ----
// back: the loop standing up behind the load [height, share of the width]; rail: a low rail round the edge; rungs: tubes across, as shares of the
// length from the back; slats: tubes running fore and aft; legs: 'mid' (a strut each side to the middle of the blade), 'end' (to the
// dropout), 'twin' (two each side to the dropout), 'Y' (one upright each side that forks under the deck); lower: the strut's own colour.
const FRONT = {
  'velo-orange-porteur': { rungs: [0.5], slats: 6, rail: 0.05, legs: 'twin' },
  'pass-and-stow': { rungs: [0.33, 0.66], slats: 2, rail: 0.05, legs: 'twin', color: BLACK },
  'surly-8-pack': { rungs: [0.3, 0.68], slats: 2, back: [0.075, 0.62], legs: 'mid', color: BLACK, lower: SILVER },
  'nitto-m18': { rungs: [0.3, 0.55], slats: 1, back: [0.13, 0.42], legs: 'mid' },
  'nitto-campee-32f': { rungs: [0.45], slats: 1, back: [0.06, 0.5], legs: 'mid' },
  'simworks-obento': { rungs: [0.3, 0.62], slats: 1, back: [0.07, 0.4], legs: 'mid' },
  'tumbleweed-t-rack': { rungs: [0.25, 0.5, 0.75], slats: 0, legs: 'Y' },
  'omm-elkhorn': { rungs: [0.12, 0.5, 0.88], slats: 1, flat: true, legs: 'Y' },
  ...LUGGAGE_FRONT,
};
// One flat leg from the dropout, forking a hand under the deck; bottle bosses on its outside. top: over it on the deck; arms: each fork's last two points.
function yLeg(g, m, steel, s, foot, top, arms) {
  const y = Math.min(0.09, (top.y - foot.y) * 0.3), neck = mix(top, foot, y / (top.y - foot.y)).setX(foot.x);
  loft(g, m, [[foot, 0.014, 0.007], [mix(foot, neck, 0.06), 0.011, 0.008], [neck, 0.013, 0.009]], v(0, 0, 1), 3.4, 12);
  for (const [near, end] of arms) bent(g, m, 0.0045, [neck.clone().add(v(0, -0.015, 0)), mix(neck, near, 0.55), end], 0.03);
  for (const t of [0.35, 0.5, 0.65]) { const b = mix(foot, neck, t); rod(g, steel, 0.0035, b.clone().add(v(s * 0.003, 0, 0)), b.clone().add(v(s * 0.0065, 0, 0)), 6); }
}
// c: the deck's middle; crown: the fork crown's bolt; blade(s, t): a point down the fork blade, 0 the crown, 1 the dropout.
export function frontRack(g, part, M, { c, crown, blade }) {
  const k = FRONT[part.base ?? part.id] ?? { rungs: [0.33, 0.66], slats: 1, legs: 'end' }, m = M(part.color ?? k.color ?? SILVER), steel = M(SILVER);
  const [w, l] = part.deck.map(n => n / 1000), R = w > 0.25 ? 0.005 : 0.0045, at = (x, z, y = 0) => c.clone().add(v(x, y, z)), Z = t => (t - 0.5) * l;
  bent(g, m, R, [at(-w / 2, -l / 2), at(w / 2, -l / 2), at(w / 2, l / 2), at(-w / 2, l / 2)], Math.min(0.045, w * 0.3), true, 12);
  for (const t of k.rungs) k.flat ? box(g, m, [w, 0.004, 0.02], at(0, Z(t)).toArray()) : rod(g, m, R * 0.8, at(-w / 2, Z(t)), at(w / 2, Z(t)), 8);
  for (let i = 1; i <= k.slats; i++) { const x = (i / (k.slats + 1) - 0.5) * w; rod(g, m, R * 0.75, at(x, -l / 2), at(x, l / 2), 8); }
  deck(g, M, k, part, c, w, l);
  if (k.moon) { const b = k.back[1] * w / 2, h = k.back[0]; put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const q = Math.PI * i / 12; return at(-Math.cos(q) * b, -l / 2 - 0.012 * Math.sin(q), Math.sin(q) * h); })), isFine() ? 30 : 10, R, isFine() ? 12 : 6), m); }
  else if (k.back) { const [h, b] = [k.back[0], k.back[1] * w / 2]; bent(g, m, R, [at(-b, -l / 2), at(-b * 0.96, -l / 2 - 0.012, h), at(b * 0.96, -l / 2 - 0.012, h), at(b, -l / 2)], Math.min(0.035, b * 0.8), false, 12); }
  if (k.rail) {                        // the rail stands on short posts, open at the back
    const h = k.rail, e = 0.004;
    bent(g, m, R * 0.85, [at(-w / 2, -l / 2), at(-w / 2 - e, -l / 2 + 0.012, h), at(-w / 2 - e, l / 2 + e, h), at(w / 2 + e, l / 2 + e, h), at(w / 2 + e, -l / 2 + 0.012, h), at(w / 2, -l / 2)], 0.03, false, 9);
    for (const x of [-1, 1]) { rod(g, m, R * 0.75, at(x * w / 2, Z(0.5)), at(x * (w / 2 + e), Z(0.5), h), 6); rod(g, m, R * 0.75, at(x * w * 0.27, l / 2), at(x * w * 0.27, l / 2 + e, h), 6); }
  }
  // The tang: a flat strap from the deck's back rung down to the crown bolt.
  strip(g, m, [at(0, Z(k.rungs[0]), -0.004), at(0, -l / 2, -0.005), mix(at(0, -l / 2, -0.005), crown, 0.6).add(v(0, 0.004, 0.004)), crown.clone().add(v(0, -0.008, 0.016))], 0.016, 0.003, v(1, 0, 0));
  rod(g, steel, 0.0048, crown.clone().add(v(0, -0.004, 0.013)), crown.clone().add(v(0, -0.004, 0.022)), 6);
  for (const s of [-1, 1]) {
    const mid = k.legs === 'mid', foot = blade(s, mid ? 0.48 : 0.985).add(v(s * (mid ? 0.017 : 0.014), 0, 0)), x = s * (w / 2 - (mid ? 0 : R));
    if (k.legs === 'Y') {
      yLeg(g, m, steel, s, foot, at(s * Math.max(w / 2, 0.05), 0), [-1, 1].map(e => [at(x, e * l * 0.3), at(x, e * l * 0.33)]));
    } else if (k.legs === 'twin') {
      for (const z of [-0.18, 0.3]) bent(g, m, 0.0042, [at(x, z * l), at(x, z * l, -0.012), foot.clone().add(v(0, 0.02, z * 0.02)), foot], 0.02);
    } else {                          // a round strut, held to the deck by an eyebolt
      const top = at(x, mid ? l * 0.2 : 0, -0.011), joint = mix(top, foot, 0.5);
      if (k.lower) { rod(g, m, 0.0055, top, joint, 10); rod(g, M(k.lower), 0.004, joint, foot, 8); clampRing(g, M(k.lower), joint, foot.clone().sub(top).normalize(), 0.0062); }
      else rod(g, m, 0.0038, top, foot, 8);
      rod(g, m, 0.0062, top.clone().add(v(-s * 0.006, 0.002, 0)), top.clone().add(v(s * 0.005, 0.002, 0)), 10);
      if (mid) {                      // a rubber-lined band round the blade
        const d = blade(s, 0.5).sub(blade(s, 0.46)).normalize();
        put(g, new THREE.CylinderGeometry(0.0155, 0.0155, 0.013, 16), M(BLACK), blade(s, 0.48).toArray()).quaternion.setFromUnitVectors(v(0, 1, 0), d);
      }
    }
    rod(g, steel, 0.0044, foot.clone().add(v(-s * 0.002, 0, 0)), foot.clone().add(v(s * 0.0062, 0, 0)), 6);   // the bolt at its foot
  }
}

// ---- wire baskets ----
// Wald's: a grid of wire two inches apart, each wire bent up out of the floor to a heavier rim, the sides leaning out; one wire round
// at half height; two flat hooks over the handlebar and two flat steel legs to the axle. bar(x): a point on the handlebar, if there is one.
export function basket(g, part, M, { c, blade, bar }) {
  const [w, l, h] = part.deck.map(n => n / 1000), m = M(part.color ?? SILVER), flare = 0.86, wire = 0.0019;
  const P = (x, z, t) => { const f = flare + (1 - flare) * t; return c.clone().add(v(x * w / 2 * f, t * h, z * l / 2 * f)); };       // x, z -1 to 1; t 0 the floor, 1 the rim
  const k = trimOf(part), boxed = k.form ? FORMS[k.form](g, part, M, { k, c, w, l, h, P }) : false;
  if (!boxed) {
  const ring = (t, r) => bent(g, m, r, [P(-1, -1, t), P(1, -1, t), P(1, 1, t), P(-1, 1, t)], 0.03, true, 8);
  ring(1, 0.0036); ring(0, 0.0028); ring(0.5, wire);
  const nx = Math.round(w / 0.055), nz = Math.round(l / 0.055);
  for (let i = 1; i < nx; i++) { const x = i / nx * 2 - 1; bent(g, m, wire, [P(x, -1, 1), P(x, -1, 0), P(x, 1, 0), P(x, 1, 1)], 0.012, false, 4); }
  for (let i = 1; i < nz; i++) { const z = i / nz * 2 - 1; bent(g, m, wire, [P(-1, z, 1), P(-1, z, 0), P(1, z, 0), P(1, z, 1)], 0.012, false, 4); }
  }
  for (const s of [-1, 1]) {
    if (bar) {                        // the hooks: up from the back rim and over the bar
      const x = s * 0.034, b = bar(x), low = P(x / (w / 2), -1, 0.62).add(v(0, 0, -0.004)), rim = P(x / (w / 2), -1, 1).add(v(0, 0.002, -0.006));
      strip(g, k.strap || k.form === 'wicker' ? M(k.strap ?? 0x5a3320) : m, [low, rim, b.clone().add(v(0, -0.01, 0.0185)), b.clone().add(v(0, 0.012, 0.014)), b.clone().add(v(0, 0.0185, 0)), b.clone().add(v(0, 0.01, -0.0155))], 0.013, 0.0025, v(1, 0, 0));
    }
    const foot = blade(s, 0.985).add(v(s * 0.014, 0, 0)), top = P(s * 0.5, 0.05, 0).add(v(0, -0.003, 0));
    strip(g, k.form ? M(SILVER) : m, [top.clone().add(v(-s * 0.02, 0, 0)), top, mix(top, foot, 0.08).setX(foot.x * 0.3 + top.x * 0.7), foot.clone().add(v(0, 0.05, 0)), foot], 0.013, 0.003, v(0, 0, 1));
    rod(g, M(SILVER), 0.0048, foot.clone().add(v(-s * 0.002, 0, 0)), foot.clone().add(v(s * 0.006, 0, 0)), 6);
  }
}

// Other things in a basket's place: woven willow, a wooden crate, a canvas box with a lid. Each gets the basket's P (x, z -1 to 1, t up the side).
const FORMS = {
  wicker(g, part, M, { k, c, w, l, h, P }) {
    const f = isFine(), n = f ? 96 : 36, rows = f ? 26 : 9, m = M(part.color), edge = (j, t, off) => { const q = j / n * Math.PI * 2, e = 2 / 5, x = Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** e, z = Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** e, p = P(x, z, t), d = v(p.x - c.x, 0, p.z - c.z).normalize(); return p.addScaledVector(d, off); };
    for (const inside of [0, 1]) {
      const pos = [], idx = [];
      for (let i = 0; i <= rows; i++) for (let j = 0; j < n; j++) { const p = edge(j, i / rows, (inside ? -0.006 : 0) + (Math.floor(j / 3) % 2 === i % 2 ? 0.0024 : -0.0014) * (j % 3 === 1 ? 1 : 0.35)); pos.push(p.x, p.y, p.z); }
      for (let i = 1; i <= rows; i++) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n; inside ? idx.push(a, b, b + n, a, b + n, a + n) : idx.push(a, b + n, b, a, a + n, b + n); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); put(g, geo, inside ? M(k.dark) : m);
    }
    cut(g, M(k.dark), Array.from({ length: n / 2 }, (_, j) => { const p = edge(j * 2, 0, -0.002); return [p.x, p.z]; }), 0.005, 0.0005, 'xz', [0, c.y + 0.003, 0]);
    for (const [t, r, s] of [[1, 0.0052, 0], [1, 0.0052, 1], [0.02, 0.0042, 0], [0.66, 0.0032, 0]]) {           // the rim is two rods wound round each other
      const pts = Array.from({ length: n }, (_, j) => { const q = j / n * Math.PI * 2 * 16 + s * Math.PI; return edge(j, t, t === 1 ? Math.cos(q) * 0.0036 : 0.001).add(v(0, t === 1 ? Math.sin(q) * 0.0036 : 0, 0)); });
      put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), n, r, f ? 7 : 4, true), t === 0.66 ? M(k.dark) : m);
    }
    return true;
  },
  crate(g, part, M, { k, c, w, l, h }) {
    const wood = M(part.color), pale = M(part.color + 0x0c0c0a), T = 0.008, S = h / 3.35;
    for (let i = 0; i < 3; i++) { const y = c.y + S * 0.5 + i * S * 1.16; for (const e of [-1, 1]) { box(g, i % 2 ? pale : wood, [w, S, T], [c.x, y, c.z + e * (l / 2 - T / 2)]); box(g, i % 2 ? wood : pale, [T, S, l - T * 2], [c.x + e * (w / 2 - T / 2), y, c.z]); } }
    for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, wood, [0.022, h, 0.022], [c.x + x * (w / 2 - T - 0.011), c.y + h / 2, c.z + z * (l / 2 - T - 0.011)]);
    for (let i = 0; i < 6; i++) box(g, i % 2 ? pale : wood, [w - T * 2, 0.007, l / 6 * 0.86], [c.x, c.y + 0.0035, c.z + (i + 0.5 - 3) * l / 6 * 0.96]);
    if (isFine()) { const lab = [c.x, c.y + S * 1.66, c.z + l / 2 + 0.0004]; box(g, M(0xeadfc6), [0.15, S * 0.94, 0.001], lab); box(g, M(k.label), [0.138, S * 0.8, 0.0014], lab); for (const [x, y, r, q] of [[-0.03, 0, 0.012, 0xd9b24a], [-0.03, 0.013, 0.007, 0xd9b24a], [0.004, -0.002, 0.012, 0xd9b24a], [0.004, 0.011, 0.007, 0xd9b24a]]) put(g, new THREE.CylinderGeometry(r, r, 0.0018, 20), M(q), [lab[0] + x, lab[1] + y, lab[2]], [Math.PI / 2, 0, 0]); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) put(g, new THREE.CylinderGeometry(0.0022, 0.0022, 0.001, 8), M(0x55585c), [c.x + x * (w / 2 - T - 0.011), c.y + S * 0.5 + i * S * 1.16, c.z + l / 2 + 0.0002], [Math.PI / 2, 0, 0]); }
    return true;
  },
  box(g, part, M, { k, c, w, l, h }) {
    const m = M(part.color), lid = M(k.lid), strap = M(k.strap), hide = M(k.corner ?? k.strap), p = (y, z = 0) => c.clone().add(v(0, y, z));
    const at = sack(g, m, [[p(0.004), w * 0.96, l * 0.94], [p(h * 0.2), w, l], [p(h * 0.7), w * 1.01, l * 1.01], [p(h * 0.97), w, l]], { sq: 9, crease: 0.0008 });
    skin(g, hide, at, [0.0, 0.1], [0, 1], 0.0014);
    const top = sack(g, lid, [[p(h * 0.8), w * 1.035, l * 1.05], [p(h * 0.99), w * 1.03, l * 1.045], [p(h * 1.05), w * 0.96, l * 0.95]], { sq: 8, ends: 0.12 });
    skin(g, strap, top, [0.0, 0.07], [0, 1], 0.0012);
    const F = at(0.4, 0.25).z > at(0.4, 0.75).z ? 0.25 : 0.75;                    // which way round is forward
    const pk = sack(g, m, [[p(h * 0.1, l / 2 + 0.014), w * 0.6, 0.03], [p(h * 0.3, l / 2 + 0.018), w * 0.64, 0.042], [p(h * 0.62, l / 2 + 0.012), w * 0.62, 0.03]], { sq: 5 });
    skin(g, lid, pk, [0.66, 0.995], [0, 1], 0.002);
    for (const s of [-1, 1]) { const x = s * w * 0.27, z = l / 2 * 1.05, q = (y, d) => c.clone().add(v(x, y, d)); strip(g, strap, [q(h * 1.065, z * 0.2), q(h * 1.055, z * 0.9), q(h * 0.98, z + 0.0035), q(h * 0.74, z + 0.004), q(h * 0.6, z + 0.022)], 0.017, 0.003, v(1, 0, 0)); box(g, M(k.corner ? 0x24262a : GREY), [0.022, 0.014, 0.005], q(h * 0.72, z + 0.008).toArray()); }
    if (k.window) { const o = p(h * 1.071 + 0.002); box(g, strap, [w * 0.74, 0.002, l * 0.72], o.toArray()); box(g, M(0xe9e2cb), [w * 0.66, 0.0032, l * 0.6], o.toArray()); if (isFine()) { const d = o.y + 0.002; for (const [a, b, q] of [[0x8fae7a, 0.2, -0.1], [0x7fa8c0, -0.22, 0.12]]) box(g, M(a), [w * 0.16, 0.0008, l * 0.2], [c.x + b * w, d, c.z + q * l]); bent(g, M(0xb3402b), 0.0009, [[-0.28, 0.2], [-0.05, 0.05], [0.02, -0.16], [0.28, -0.05]].map(([x, z]) => v(c.x + x * w, d, c.z + z * l)), 0.012); } }
    return !!F;
  },
};

// ---- rear racks ----
// legs: where each side's legs meet the deck, -1 the back to 1 the front; lip: the deck's front bent up; loop: a rail for the panniers, hung under
// the deck and bent down at the back; plate: a solid deck; r: tube; reflector on the back; y: one forked leg a side, as on the same rack's front; flat: flat rungs.
const REAR = {
  'tubus-cargo': { legs: [-0.35, 0.55], lip: 0.03, loop: 0.055, spine: true, r: 0.005 },
  'tubus-logo-backroller': { legs: [-0.35, 0.45], lip: 0.02, loop: 0.085, spine: true, r: 0.005, color: BLACK },
  'jandd-expedition': { legs: [-0.62, 0, 0.62], loop: 0, rungs: [-0.7, -0.35, 0, 0.35, 0.7], r: 0.0042, brace: 0.45 },
  'blackburn-mountain': { legs: [-0.5, 0.05, 0.4], lip: 0.028, plate: true, r: 0.0042, reflector: true },
  'tumbleweed-t-rack-rear': { legs: [], y: true, rungs: [-0.5, 0, 0.5], r: 0.0045 },
  'omm-elkhorn-rear': { legs: [], y: true, flat: true, rungs: [-0.76, 0, 0.76], spine: true, r: 0.0045 },
  ...LUGGAGE_REAR,
};
// c: the deck's middle; w, l its size; foot: the eyelet on one side (x turned for the other); stay: where its front arms bolt on, likewise. lit: a light is there, not a reflector.
export function rearRack(g, part, M, { c, w, l, foot, stay, lit = false }) {
  const k = REAR[part.base ?? part.id] ?? REAR['tubus-cargo'], m = M(k.color ?? (part.type === 'panniers' ? BLACK : part.color) ?? BLACK), r = k.r, steel = M(SILVER);
  const at = (x, z, y = 0) => c.clone().add(v(x * w / 2, y, z * l / 2)), side = (p, s) => p.clone().setX(Math.abs(p.x) * s), lip = k.lip ?? 0;
  bent(g, m, r, lip ? [at(-1, -1), at(1, -1), at(1, 0.8), at(0.9, 1, lip), at(-0.9, 1, lip), at(-1, 0.8)] : [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], 0.035, true, 10);
  for (const z of k.rungs ?? (k.plate ? [-0.8, 0.7] : [-0.5, 0.05, 0.6])) k.flat ? box(g, m, [w, 0.004, 0.02], at(0, z).toArray()) : rod(g, m, r * 0.85, at(-1, z), at(1, z), 8);
  if (k.spine) rod(g, m, r * 0.85, at(0, -0.99), at(0, 0.6), 8);
  deck(g, M, k, part, c, w, l);
  if (k.plate) {                      // the MTN's moulded deck, ribbed along its length and turned up at the front
    loft(g, m, [[at(0, -0.96, 0.001), w * 0.6, 0.004], [at(0, 0.72, 0.001), w * 0.6, 0.004], [at(0, 0.97, lip - 0.002), w * 0.55, 0.004]], v(1, 0, 0), 9, 12);
    for (const x of [-0.42, -0.21, 0, 0.21, 0.42]) box(g, m, [0.0022, 0.003, l * 0.8], at(x, -0.1, 0.0035).toArray());
  }
  if (k.reflector && !lit) { const p = at(0, -1.01, 0.002); rod(g, M(0xb3201c), 0.02, p, p.clone().add(v(0, 0.0, -0.008)), 14); rod(g, M(BLACK), 0.0215, p.clone().add(v(0, 0, 0.003)), p.clone().add(v(0, 0, -0.005)), 14); }
  for (const s of [-1, 1]) {
    const f = side(foot, s), n = k.legs.length;
    k.legs.forEach((z, i) => bent(g, m, r * 0.95, [at(s, z), at(s, z, -0.014), f.clone().add(v(0, 0.035, (i - (n - 1) / 2) * 0.011)), f.clone().add(v(0, 0.004, (i - (n - 1) / 2) * 0.006))], 0.03, false, 6));
    if (k.y) yLeg(g, m, steel, s, f, at(s, 0).setX(s * Math.max(w / 2, 0.05)), [-1, 1].map(e => [at(s, e * 0.6), at(s, e * 0.66)]));
    if (k.loop) {                     // the lower rail: down off the back of the deck, forward under it, up into the front leg
      const d = k.loop, x = s * (1 + 0.012 / w), low = z => { const p = at(x, z, -d); return p; };
      bent(g, m, r * 0.85, [at(s, -0.86), low(-1.02), mix(low(-0.8), f, 0.12), mix(low(-0.35), f, 0.12), mix(at(s, k.legs[0]), f, 0.42)], 0.03, false, 7);
      rod(g, m, r * 0.8, low(-0.93), low(0.35), 8); rod(g, m, r * 0.8, low(0.35), at(s, 0.5), 8);
    }
    if (k.brace) { const q = t => mix(at(s, k.legs[t]), f, k.brace); bent(g, m, r * 0.8, [q(0), q(1), q(2)], 0.005); }
    strip(g, m, [f.clone().add(v(0, -0.009, 0)), f.clone().add(v(0, 0.02, 0))], 0.017, 0.0045, v(0, 0, 1));   // the foot, a flat tab with its bolt
    rod(g, steel, 0.0045, f.clone().add(v(s * 0.001, 0, 0)), f.clone().add(v(s * 0.007, 0, 0)), 6);
    const a = at(s * 0.62, 0.85, lip * 0.3), b = side(stay, s);                                                   // the arm to the seat stay
    bent(g, steel, 0.0032, [a.clone().add(v(0, -0.004, -0.05)), a.clone().add(v(0, -0.004, 0.012)), b], 0.012);
    clampRing(g, m, a.clone().add(v(0, -0.002, -0.012)), v(0, 0, 1), 0.0046);
    rod(g, steel, 0.0044, b.clone().add(v(-0.003 * s, 0, 0)), b.clone().add(v(0.005 * s, 0, 0)), 6);
  }
}

// ---- cloth ----
// A stuffed bag: stations [centre, width, thickness] smoothed into one skin, its section a rounded box (sq as in loft). wide: which way
// the width runs. crease: how rumpled the cloth is (metres). at(t, a, off) gives a point on the skin, t 0 to 1 along it and a round it in turns
// (0 out along the width, 0.25 the thickness's side), off metres proud of it, which is what straps, patches and pockets are laid on with skin().
function sack(g, m, stations, { wide = v(1, 0, 0), sq = 3.2, crease = 0, ends = 0.35 } = {}) {
  const n = isFine() ? 36 : 14, steps = isFine() ? 30 : 9, k = stations.length - 1;
  const mid = new THREE.CatmullRomCurve3(stations.map(s => s[0]), false, 'centripetal'), size = new THREE.CatmullRomCurve3(stations.map((s, i) => v(s[1], s[2], i)), false, 'catmullrom', 0.5);
  const pw = 2 / sq, bend = q => Math.sign(q) * Math.abs(q) ** pw;
  const at = (t, a, off = 0) => {
    const c = mid.getPoint(t), d = mid.getTangent(t), s = size.getPoint(t), x = wide.clone().addScaledVector(d, -wide.dot(d)).normalize(), y = d.clone().cross(x), q = a * Math.PI * 2;
    const X = bend(Math.cos(q)) * s.x / 2, Y = bend(Math.sin(q)) * s.y / 2, len = Math.hypot(Math.cos(q) / s.x, Math.sin(q) / s.y);
    const r = off + (crease ? crease * (Math.sin(t * 23 + Math.sin(q * 2 + 1) * 1.7) * 0.6 + Math.sin(q * 5 + t * 9) * 0.4) * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) : 0);
    return c.addScaledVector(x, X + Math.cos(q) / s.x / len * r).addScaledVector(y, Y + Math.sin(q) / s.y / len * r);
  };
  const pos = [], idx = [], rows = [];
  const row = (t, squeeze) => { const c = mid.getPoint(t), r = []; for (let j = 0; j < n; j++) { const p = at(t, j / n); if (squeeze !== 1) p.sub(c).multiplyScalar(squeeze).add(c); r.push(p); } rows.push(r); };
  row(0, 0.82); row(0.004, 0.95);
  for (let i = 0; i <= steps; i++) row(0.012 + 0.976 * i / steps, 1);
  row(0.996, 0.95); row(1, 0.82);
  rows.forEach((r, i) => { for (const p of r) pos.push(p.x, p.y, p.z); if (i) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); } });
  for (const [r, flip] of [[0, false], [rows.length - 1, true]]) {       // the two ends, domed a little
    const c = mid.getPoint(r ? 1 : 0), d = mid.getTangent(r ? 1 : 0), s = stations[r ? k : 0], o = pos.length / 3;
    c.addScaledVector(d, (r ? 1 : -1) * Math.min(s[1], s[2]) * 0.12 * ends); pos.push(c.x, c.y, c.z);
    for (let j = 0; j < n; j++) { const a = r * n + j, b = r * n + (j + 1) % n; flip ? idx.push(o, a, b) : idx.push(o, b, a); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  put(g, geo, m);
  return at;
}
// Something laid flat on a sack's skin: from t0 to t1 along it and a0 to a1 round it, off metres proud, its edges tucked down to the skin.
function skin(g, m, at, [t0, t1], [a0, a1], off = 0.0018) {
  const na = Math.max(2, Math.ceil(Math.abs(a1 - a0) * (isFine() ? 36 : 14))), nt = Math.max(1, Math.ceil((t1 - t0) * (isFine() ? 26 : 8))), pos = [], idx = [];
  const T = [t0, ...Array.from({ length: nt + 1 }, (_, i) => t0 + (t1 - t0) * i / nt), t1], A = [a0, ...Array.from({ length: na + 1 }, (_, i) => a0 + (a1 - a0) * i / na), a1];
  T.forEach((t, i) => A.forEach((a, j) => { const p = at(t, a, i && j && i < T.length - 1 && j < A.length - 1 ? off : -0.001); pos.push(p.x, p.y, p.z); }));
  for (let i = 1; i < T.length; i++) for (let j = 1; j < A.length; j++) { const a = (i - 1) * A.length + j - 1, b = a + 1, c = a + A.length; idx.push(a, b, c + 1, a, c + 1, c); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return put(g, geo, m);
}
// A side-release buckle on a skin at (t, a).
function buckle(g, M, at, t, a, w = 0.02, turn = 0) {
  const p = at(t, a, 0.004), n = at(t, a, 0.02).sub(p).normalize(), along = at(Math.min(1, t + 0.02), a).sub(at(Math.max(0, t - 0.02), a)).normalize();
  const o = new THREE.Group(), y = n.clone().cross(along).normalize();
  box(o, M(0x0f1011), [w * 1.15, w * 1.5, 0.006], [0, 0, 0]); box(o, M(0x2a2c2f), [w * 0.6, w * 0.5, 0.0075], [0, w * 0.1, 0]);
  o.position.copy(p); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(along, y, n)); o.rotateZ(turn); g.add(o);
}
// Hook-and-loop or webbing round a tube: a short sleeve.
function cuff(g, m, at, dir, r, w) { put(g, new THREE.CylinderGeometry(r, r, w, 16), m, at.toArray()).quaternion.setFromUnitVectors(v(0, 1, 0), dir.clone().normalize()); }

// Each soft bag's own trim: accent (a second colour), web (its straps), base (its reinforced underside), leather or webbing on a saddlebag.
const TRIM = {
  'revelate-viscacha': { accent: 0x8f2323 }, 'revelate-sweetroll': { accent: 0xb8281f, daisy: true }, 'revelate-full-kit': { accent: 0x1f2320, daisy: true }, 'revelate-tangle': { accent: 0x8f2323 },
  'ortlieb-seat-pack': { base: 0x3a3d40, slick: true }, 'ortlieb-bikepacking': { base: 0x2a2c2e, slick: true }, 'apidura-expedition': { base: 0x24272a, accent: 0xd9c23a, slick: true },
  'carradice-camper': { strap: LEATHER, label: 0xe4dfd0 }, 'sackville-saddlesack': { strap: 0x6d3f1f, label: 0x6d3f1f, edge: 0x5a4a2c }, 'swift-zeitgeist': { strap: 0x24262a, label: 0x24262a, web: true },
  'ortlieb-saddle-bag-two': { base: 0x232528, roll: true }, 'jandd-mountain-wedge': { zip: true }, 'topeak-aero-wedge': { zip: true, stripe: true },
  'swift-sidekick': { accent: 0x1d3a33 }, 'revelate-feedbag': { accent: 0x1b1c1e },
  ...LUGGAGE_TRIM,
};
const trimOf = p => TRIM[p.base ?? p.id] ?? {};

// The big seat bag of a bikepacking rig: a narrow nose cinched to the seatpost, the body rising back under the saddle and filling out, its
// mouth rolled shut and clipped down at the back. seat: the saddle's clamp; post: the way down the seatpost.
export function seatPack(g, part, M, { seat, post }) {
  const k = trimOf(part), m = M(part.color ?? 0x2b2d2f), web = M(k.web ?? WEB), base = M(k.base ?? 0x17191b), on = t => seat.clone().addScaledVector(post, t);
  const nose = on(0.105).add(v(0, 0.005, -0.028)), p = (z, y) => nose.clone().add(v(0, y, z));
  const at = sack(g, m, [[p(0, 0), 0.055, 0.1], [p(-0.07, 0.008), 0.1, 0.125], [p(-0.17, 0.042), 0.14, 0.15], [p(-0.27, 0.074), 0.155, 0.155], [p(-0.345, 0.094), 0.152, 0.135], [p(-0.385, 0.108), 0.15, 0.085]], { sq: 2.7, crease: k.slick ? 0.0008 : 0.0022 });
  // (round this one 0.25 is down, 0.75 up)
  skin(g, base, at, [0.02, 0.5], [0.03, 0.47], 0.0014);                                // the stiff underside, dark against tyre spray
  if (k.panel) { skin(g, M(k.panel), at, [0.52, 0.985], [0, 1], 0.0011); (k.stripes ?? []).forEach((q, i) => skin(g, M(q), at, [0.58 + i * 0.09, 0.62 + i * 0.09], [0, 1], 0.0017)); }
  loft(g, k.panel ? M(k.panel) : m, [-0.076, 0, 0.076].map(x => [p(-0.392, 0.142).add(v(x, 0, 0)), x ? 0.034 : 0.036, x ? 0.028 : 0.031]), v(0, 1, 0), 2.4, 14);   // the mouth, rolled down on itself
  for (const s of [-1, 1]) {
    const a = s > 0 ? 0 : 0.5, up = q => s > 0 ? q : 0.5 - q;
    rod(g, web, 0.006, p(-0.396, 0.138).add(v(s * 0.074, 0, 0)), p(-0.396, 0.138).add(v(s * 0.084, 0, 0)), 8);
    strip(g, web, [p(-0.396, 0.136).add(v(s * 0.083, 0, 0)), p(-0.33, 0.09).add(v(s * 0.079, 0, 0)), at(0.62, up(0.03), 0.003)], 0.016, 0.0022, v(0, 1, 0.3));   // clips the roll down to the side
    skin(g, web, at, [0.3, 0.335], s > 0 ? [-0.18, 0.18] : [0.32, 0.68], 0.0022);          // the compression strap, up over the rails
    buckle(g, M, at, 0.32, a, 0.018, Math.PI / 2);
    const rail = seat.clone().add(v(s * 0.022, -0.028, -0.05)), hold = at(0.33, up(-0.17), 0.002);
    strip(g, web, [hold, mix(hold, rail, 0.6), rail.clone().add(v(0, 0.006, 0)), rail.clone().add(v(-s * 0.004, 0.0, -0.012))], 0.018, 0.002, v(0, 0, 1));
  }
  if (k.accent) for (const t of [0.42, 0.56]) skin(g, M(k.accent), at, [t, t + 0.012], [0.62, 0.88], 0.003);        // cord loops along the top
  for (const t of [0.085, 0.128]) { cuff(g, web, on(t), post, 0.0165, 0.024); strip(g, web, [on(t).add(v(0, 0, -0.012)), on(t).add(v(0, 0, -0.04))], 0.034, 0.02, v(1, 0, 0)); }   // two wide straps round the post
  return p(-0.392, 0.1);
}

// A handlebar roll: a dry bag along the bar, both mouths rolled and strapped in, in a sling with its straps over the bar. bar(x): the bar.
export function barRoll(g, part, M, { c, bar }) {
  const k = trimOf(part), m = M(part.color ?? 0x3a3d40), web = M(k.web ?? WEB), p = x => c.clone().add(v(x, 0, 0)), R = 0.136;
  const at = sack(g, m, [[p(-0.205), 0.125, 0.03], [p(-0.185), 0.128, 0.065], [p(-0.145), R, 0.118], [p(-0.06), R, R], [p(0.06), R, R], [p(0.145), R, 0.118], [p(0.185), 0.128, 0.065], [p(0.205), 0.125, 0.03]], { wide: v(0, 1, 0), sq: 2.3, crease: k.slick ? 0.0007 : 0.0018 });
  const base = M(k.base ?? 0x232527);
  if (k.panel) for (const e of [[0.1, 0.2], [0.8, 0.9]]) skin(g, M(k.panel), at, e, [0, 1], 0.0012);
  (k.stripes ?? []).forEach((q, i) => { for (const e of [0.215 + i * 0.028, 0.767 - i * 0.028]) skin(g, M(q), at, [e, e + 0.018], [0, 1], 0.0012); });
  skin(g, base, at, [0.29, 0.71], [-0.05, 0.92], 0.0016);                              // the sling round the middle
  if (k.daisy) for (const a of [0.17, 0.25]) { skin(g, M(k.accent), at, [0.3, 0.7], [a, a + 0.036], 0.0032); for (let i = 0; i < 7; i++) skin(g, base, at, [0.33 + i * 0.056, 0.336 + i * 0.056], [a - 0.004, a + 0.04], 0.0042); }   // rows of webbing, stitched down in loops
  for (const s of [-1, 1]) {
    const t = 0.5 + s * 0.15;
    skin(g, web, at, [t - 0.022, t + 0.022], [0.02, 0.98], 0.0034); buckle(g, M, at, t, 0.12, 0.02, Math.PI / 2);
    const x = s * 0.062, b = bar(x), top = at(0.5 + s * 0.15, 0, 0.002);
    cuff(g, web, b, v(1, 0, 0), 0.0158, 0.022);
    strip(g, web, [top.clone().add(v(0, -0.01, -0.02)), mix(top, b, 0.5).add(v(0, 0, 0.004)), b.clone().add(v(0, -0.012, 0.006))], 0.022, 0.0035, v(1, 0, 0));
    const e = p(s * 0.21);                                                             // the rolled mouth, and the strap that pulls it in to the sling
    loft(g, m, [[e.clone().add(v(0, -0.064, 0)), 0.024, 0.02], [e, 0.028, 0.022], [e.clone().add(v(0, 0.064, 0)), 0.024, 0.02]], v(0, 0, 1), 3.5, 12);
    strip(g, web, [e.clone().add(v(0, 0.05, 0.01)), p(s * 0.165).add(v(0, 0.05, 0.05)), at(0.5 + s * 0.21, 0.17, 0.002)], 0.016, 0.002, v(0, 1, 0));
  }
}

// A frame bag, cut to the triangle it hangs in: pts is that triangle's outline [z, y] (already in from the tubes), going round. top, down and seat are
// [point, way, radius] for the straps round each tube.
export function frameBag(g, part, M, { pts, straps, zip }) {
  const k = trimOf(part), m = M(part.color ?? 0x2b2d2f), web = M(k.web ?? WEB), path = rounded(pts.map(([z, y]) => v(0, y, z)), 0.03, true);
  const P = path.getSpacedPoints(isFine() ? 72 : 30).slice(0, -1), mid = P.reduce((a, q) => a.add(q), v(0, 0, 0)).multiplyScalar(1 / P.length), pos = [], idx = [], n = P.length;
  // Rings from one edge to the other: the sides belly out a little, the way a packed one does.
  const ring = (x, inset) => P.forEach(q => { const d = q.clone().sub(mid), L = d.length(), p = mid.clone().addScaledVector(d, Math.max(0, 1 - inset / L)); pos.push(x, p.y, p.z); });
  const half = [[0.024, 0], [0.0285, 0.004], [0.031, 0.012], [0.0335, 0.035], [0.0355, 0.075]], rows = [...half.map(([x, i]) => [-x, i]).reverse(), ...half];
  rows.forEach(([x, i]) => ring(x, i));
  for (let r = 1; r < rows.length; r++) for (let j = 0; j < n; j++) { const a = (r - 1) * n + j, b = (r - 1) * n + (j + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); }
  for (const r of [0, rows.length - 1]) { const o = pos.length / 3; pos.push(r ? 0.0365 : -0.0365, mid.y, mid.z); for (let j = 0; j < n; j++) { const a = r * n + j, b = r * n + (j + 1) % n; r ? idx.push(o, a, b) : idx.push(o, b, a); } }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  // (the outline may go round either way: turn the faces out if they came out inside out)
  let area = 0; P.forEach((q, i) => { const w = P[(i + 1) % n]; area += q.z * w.y - w.z * q.y; });
  if (area > 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; geo.setIndex(idx); }
  geo.computeVertexNormals(); put(g, geo, m);
  if (k.panel) {                       // a pocket sewn on the side in a second color, below the zip; quartered, two corners of the bag instead
    const inner = P.map(q => mid.clone().addScaledVector(q.clone().sub(mid), 0.86)).map(q => [q.z, q.y]);
    const half = (poly, f) => { const out = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], x = f(a), y = f(b); if (x >= 0) out.push(a); if (x * y < 0) { const t = x / (x - y); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return out; };
    const [za, zb] = zip, line = ([z, y]) => za[1] + (zb[1] - za[1]) * (z - za[0]) / (zb[0] - za[0]) - 0.03 - y, under = half(inner, line);
    const shapes = k.quarter ? [half(half(inner, line), ([z]) => mid.z - z)] : [half(under, ([z, y]) => mid.y + 0.012 - y)];
    for (const s of [-1, 1]) for (const q of shapes) if (q.length > 2) cut(g, M(k.panel), q, 0.004, 0.0012, 'yz', [s * 0.0345, 0, 0]);
  }
  for (const s of [-1, 1]) {           // the zip along under the top tube, a storm flap over it, a puller
    const [a, b] = zip.map(q => v(s * 0.0322, q[1], q[0]));
    strip(g, web, [a, mix(a, b, 0.5).add(v(s * 0.0015, 0, 0)), b], 0.014, 0.0025, v(0, 1, 0)); strip(g, M(k.accent ?? k.base ?? 0x55595e), [mix(a, b, 0.03).add(v(s * 0.0016, 0, 0)), mix(a, b, 0.97).add(v(s * 0.0016, 0, 0))], 0.0028, 0.0018, v(0, 1, 0));
    const q = mix(a, b, 0.12).add(v(s * 0.003, 0, 0)); box(g, M(GREY), [0.003, 0.01, 0.006], q.toArray()); rod(g, M(k.accent ?? 0x9a2a22), 0.0016, q, q.clone().add(v(s * 0.002, -0.026, -0.004)), 6);
  }
  for (const [q, d, r] of straps) cuff(g, web, q, d, r + 0.0018, 0.026);
}

// A transverse saddlebag, hung from the saddle's bag loops: canvas body, a pocket each end, a long flap over the top and down the back, held
// by two leather straps. c: its middle; loops(s): the saddle's loop each side.
export function saddleBag(g, part, M, { c, loops }) {
  const k = trimOf(part), m = M(part.color ?? 0x2f3b2a), strap = M(k.strap ?? LEATHER), metal = M(k.web ? 0x24262a : GREY), p = (x, y = 0, z = 0) => c.clone().add(v(x, y, z)), W = 0.148;
  const at = sack(g, m, [[p(-W), 0.168, 0.135], [p(-W + 0.02), 0.18, 0.15], [p(0, 0.002), 0.186, 0.166], [p(W - 0.02), 0.18, 0.15], [p(W), 0.168, 0.135]], { wide: v(0, 1, 0), sq: 3.4, crease: 0.0012, ends: 0.4 });
  // round the bag: 0 is up, 0.25 the front (toward the post) and 0.75 the back
  skin(g, k.flap ? M(k.flap) : m, at, [0.015, 0.985], [-0.36, 0.12], 0.0042); if (k.stripe) skin(g, M(k.stripe), at, [0.015, 0.985], [-0.33, -0.31], 0.0052);                                 // the flap
  skin(g, M(k.edge ?? 0x15181a), at, [0.015, 0.985], [-0.372, -0.352], 0.005);            // its bound edge
  for (const s of [-1, 1]) {
    const t = 0.5 + s * 0.23, x = s * (W + 0.034);
    skin(g, strap, at, [t - 0.034, t + 0.034], [-0.44, -0.12], 0.0068);
    const b = at(t, -0.31, 0.009), n = at(t, -0.31, 0.03).sub(b).normalize();               // a roller buckle, square, with its tongue
    const o = new THREE.Group(); for (const q of [-1, 1]) { rod(o, metal, 0.0017, v(q * 0.0125, -0.009, 0), v(q * 0.0125, 0.009, 0), 6); rod(o, metal, 0.0017, v(-0.0125, q * 0.009, 0), v(0.0125, q * 0.009, 0), 6); } rod(o, metal, 0.0013, v(0, 0.009, 0.001), v(0, -0.01, 0.002), 6);
    o.position.copy(b); o.quaternion.setFromUnitVectors(v(0, 0, 1), n); g.add(o);
    // the end pocket, its own little flap and strap
    const e = (dx, y, z = 0) => p(x + s * dx, y, z);
    const pk = sack(g, m, [[e(0.0, -0.082), 0.05, 0.105], [e(0.002, -0.06), 0.062, 0.115], [e(0, -0.01), 0.06, 0.112], [e(-0.004, 0.03), 0.046, 0.1]], { sq: 3.6, crease: 0.0008 });
    skin(g, m, pk, [0.7, 0.998], [0, 1], 0.003);
    skin(g, strap, pk, [0.3, 0.97], s > 0 ? [-0.006, 0.006] : [0.494, 0.506], 0.0048);
    const l = loops(s), h = at(0.5 + (l.x - c.x) / (2 * W), 0.02, 0.004);                   // up to the saddle's loop and back
    strip(g, strap, [h.clone().add(v(0, -0.03, 0.03)), h, mix(h, l, 0.6), l.clone().add(v(0, 0.008, 0)), l.clone().add(v(0, 0, 0.007))], 0.018, 0.003, v(1, 0, 0));
  }
  if (k.label) skin(g, M(k.label), at, [0.42, 0.58], [-0.3, -0.24], 0.0062);               // the maker's patch, blank
  return at(0.5, -0.2, 0.006);
}

// A tool roll strapped across under the rails, or a hard leather case hung there.
function toolRoll(g, part, M, { k, seat, post }) {
  const c = seat.clone().addScaledVector(post, 0.012).add(v(0, -0.052, -0.066)), p = (x, y = 0, z = 0) => c.clone().add(v(x, y, z)), m = M(part.color), strap = M(k.strap), metal = M(k.metal ?? 0xb08d4a), hard = k.form === 'case', X = hard ? 0.07 : 0.092;
  const at = sack(g, m, hard ? [[p(-X), 0.05, 0.05], [p(-X + 0.006), 0.062, 0.064], [p(0), 0.064, 0.066], [p(X - 0.006), 0.062, 0.064], [p(X), 0.05, 0.05]] : [[p(-X), 0.058, 0.06], [p(-X * 0.5), 0.068, 0.07], [p(0), 0.062, 0.064], [p(X * 0.5), 0.068, 0.07], [p(X), 0.058, 0.06]], { wide: v(0, 1, 0), sq: hard ? 3.4 : 2.1, crease: hard ? 0 : 0.0012, ends: 0.1 });
  if (hard) { skin(g, m, at, [0.02, 0.98], [-0.42, 0.14], 0.0026); skin(g, strap, at, [0.02, 0.98], [-0.43, -0.41], 0.0034); for (const s of [-1, 1]) { skin(g, strap, at, [0.5 + s * 0.27 - 0.05, 0.5 + s * 0.27 + 0.05], [-0.48, 0.14], 0.0042); const b = at(0.5 + s * 0.27, -0.33, 0.006); put(g, new THREE.SphereGeometry(0.0055, 14, 8), metal, b.toArray()); } }
  else {
    skin(g, M(k.panel), at, [0.02, 0.98], [-0.32, -0.3], 0.0016);                            // the cloth's own edge, and its white stitches
    if (isFine()) for (let i = 0; i < 22; i++) for (const q of [-0.36, -0.4]) skin(g, M(k.panel), at, [0.05 + i * 0.042, 0.068 + i * 0.042], [q, q + 0.008], 0.0012);
    for (const s of [-1, 1]) for (const [r, q] of [[0.024, 0], [0.016, 1], [0.008, 2]]) put(g, new THREE.TorusGeometry(r, 0.0016, 5, 20), q === 1 ? M(k.panel) : m, p(s * (X + 0.0012)).toArray(), [0, Math.PI / 2, 0]);     // rolled up, seen from the end
    skin(g, strap, at, [0.43, 0.57], [0, 1], 0.003); const b = at(0.5, -0.25, 0.006), n = at(0.5, -0.25, 0.03).sub(b).normalize(), o = new THREE.Group(); for (const q of [-1, 1]) { rod(o, metal, 0.0016, v(q * 0.012, -0.01, 0), v(q * 0.012, 0.01, 0), 6); rod(o, metal, 0.0016, v(-0.012, q * 0.01, 0), v(0.012, q * 0.01, 0), 6); } o.position.copy(b); o.quaternion.setFromUnitVectors(v(0, 0, 1), n); g.add(o);
  }
  for (const s of hard ? [-1, 1] : [-0.45, 0.45]) { const rail = seat.clone().add(v(s * 0.022, -0.026, -0.055)), h = p(s * 0.022, 0.03, 0); strip(g, strap, [h.clone().add(v(0, -0.002, 0.012)), rail.clone().add(v(0, 0, 0.008)), rail.clone().add(v(0, 0.006, 0)), rail.clone().add(v(0, 0, -0.008)), h.clone().add(v(0, -0.002, -0.012))], 0.016, 0.0028, v(1, 0, 0)); }
}
// A little wedge under the rails: narrow at the post, deep at the back; a zip round it, or Ortlieb's rolled end. seat, post as for the seat pack.
export function wedge(g, part, M, { seat, post }) {
  const k = trimOf(part), web = M(WEB); if (k.form === 'roll' || k.form === 'case') return toolRoll(g, part, M, { k, seat, post });
  const m = M(part.color ?? 0x26262a), a = seat.clone().add(v(0, -0.066, -0.026)), p = (z, y = 0) => a.clone().add(v(0, y, z)), sq = 3.2;
  const at = sack(g, m, [[p(0), 0.036, 0.042], [p(-0.04, -0.004), 0.058, 0.058], [p(-0.1, -0.007), 0.084, 0.076], [p(-0.145, -0.004), 0.086, 0.078], [p(-0.165, 0.0), 0.074, 0.064]], { sq, crease: 0.0006 });
  if (k.base) skin(g, M(k.base), at, [0.0, 0.98], [0.03, 0.47], 0.0012);
  if (k.zip) { skin(g, web, at, [0.12, 0.93], [-0.02, 0.02], 0.0016); skin(g, web, at, [0.12, 0.93], [0.48, 0.52], 0.0016); skin(g, M(0x6a6e73), at, [0.14, 0.92], [-0.004, 0.004], 0.0026); skin(g, M(0x6a6e73), at, [0.14, 0.92], [0.496, 0.504], 0.0026); }
  if (k.dot) { const q = p(-0.1, -0.007); for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(0.014, 0.014, 0.0016, 24), M(k.dot), q.clone().add(v(s * 0.0425, 0, 0)).toArray(), [0, 0, Math.PI / 2]); }
  if (k.roll) loft(g, m, [[p(-0.168, 0.022).add(v(-0.036, 0, 0)), 0.02, 0.016], [p(-0.171, 0.022), 0.022, 0.018], [p(-0.168, 0.022).add(v(0.036, 0, 0)), 0.02, 0.016]], v(0, 1, 0), 3, 10);
  const back = p(-0.1665, -0.004);
  strip(g, M(k.stripe ? 0xd8dbe0 : 0xc4c8cc), [back.clone().add(v(-0.026, 0, 0.001)), back.clone().add(v(0, 0, -0.0035)), back.clone().add(v(0.026, 0, 0.001))], 0.009, 0.002, v(0, 1, 0));   // reflective tape
  cuff(g, web, seat.clone().addScaledVector(post, 0.074), post, 0.0158, 0.02); strip(g, web, [seat.clone().addScaledVector(post, 0.074).add(v(0, 0, -0.012)), p(-0.006)], 0.022, 0.012, v(0, 1, 0));
  for (const s of [-1, 1]) { const rail = seat.clone().add(v(s * 0.021, -0.028, -0.09)); strip(g, web, [at(0.5, s > 0 ? -0.12 : 0.62, 0.001), rail.clone().add(v(s * 0.005, 0.0, 0)), rail.clone().add(v(0, 0.006, 0))], 0.018, 0.002, v(0, 0, 1)); }
  return back.add(v(0, 0, -0.004));
}

// A feed bag by the stem: a padded tub, mesh pockets round its lower half, a webbing band, and a collar that draws shut with a cord. c: its middle;
// bar: the bar's nearest point; stem: the stem's side.
export function stemBag(g, part, M, { c, bar, stem }) {
  const k = trimOf(part), m = M(part.color ?? 0x2b2d2f), web = M(WEB), mesh = M(k.accent ?? 0x1b1c1e), H = 0.062, at = c.toArray();
  const tub = pts => turned(g, pts[0], pts[1].map(([y, r]) => [y, r]), at, 24, [0, 0, Math.PI / 2]);
  tub([m, [[-H, 0], [-H, 0.036], [-H + 0.004, 0.0405], [-0.01, 0.0435], [H - 0.006, 0.0455], [H - 0.001, 0.0448], [H, 0.043]]]);
  tub([mesh, [[-H + 0.008, 0.041], [-H + 0.01, 0.0432], [-0.012, 0.0465], [-0.002, 0.0468], [0, 0.0438]]]);                       // the pockets
  tub([k.band ? M(k.band) : web, [[0.012, 0.0438], [0.013, 0.0462], [0.03, 0.0468], [0.031, 0.0442]]]);                                                 // the band
  tub([mesh, [[H - 0.004, 0.0445], [H + 0.008, 0.0425], [H + 0.02, 0.0405], [H + 0.024, 0.042], [H + 0.025, 0.0395], [H + 0.018, 0.036], [H, 0.037], [H - 0.03, 0.036], [H - 0.03, 0]]]);   // the collar, open, and the dark inside
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.6; box(g, web, [0.0025, 0.055, 0.01], [c.x + Math.cos(a) * 0.0463, c.y - 0.032, c.z + Math.sin(a) * 0.0463], [0, -a, 0]); }   // seams between the pockets
  if (k.stitch && isFine()) for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { const a = (i + r % 2 / 2) / 26 * Math.PI * 2, y = c.y - 0.05 + r * 0.011; box(g, M(k.stitch), [0.0008, 0.001, 0.0055], [c.x + Math.cos(a) * (0.0436 + r * 0.0009), y, c.z + Math.sin(a) * (0.0436 + r * 0.0009)], [r % 2 ? 0.5 : -0.5, -a, 0]); }
  const cord = c.clone().add(v(0.02, H + 0.018, 0.037)); bent(g, web, 0.0013, [cord, cord.clone().add(v(0.008, 0.012, 0.012)), cord.clone().add(v(0.014, -0.012, 0.016)), cord.clone().add(v(0.004, -0.02, 0.012))], 0.01); rod(g, M(0x0f1011), 0.005, cord.clone().add(v(0.002, -0.004, 0.004)), cord.clone().add(v(0.004, 0.006, 0.009)), 8);
  cuff(g, web, bar, v(1, 0, 0), 0.0155, 0.022); strip(g, web, [bar.clone().add(v(0, -0.01, -0.008)), c.clone().add(v(0, 0.028, 0.044))], 0.022, 0.004, v(1, 0, 0));
  if (stem) strip(g, web, [c.clone().add(v(-0.043, 0.022, 0)), stem], 0.018, 0.003, v(0, 0, 1));
}

// A bag on the top tube behind the stem: tall at the front, sloping away, a zip along its top. a: its front on the tube, b: its back; r: the tube's radius.
export function tankBag(g, part, M, { a, b, r }) {
  const k = trimOf(part), m = M(part.color ?? 0x2b2d2f), web = M(WEB), up = b.clone().sub(a).normalize().cross(v(1, 0, 0)).normalize(); if (up.y < 0) up.negate();
  const st = (t, w, h) => [mix(a, b, t).addScaledVector(up, r + h / 2), w, h], at = sack(g, m, [st(0, 0.046, 0.088), st(0.12, 0.054, 0.092), st(0.5, 0.056, 0.078), st(0.85, 0.05, 0.055), st(1, 0.036, 0.034)], { sq: 3.6, crease: 0.0005 });
  const T = at(0.4, 0.25).sub(mix(a, b, 0.4)).dot(up) > at(0.4, 0.75).sub(mix(a, b, 0.4)).dot(up) ? 0.25 : 0.75;    // which way round is up
  skin(g, web, at, [0.06, 0.9], [T - 0.05, T + 0.05], 0.0014); skin(g, M(0x6a6e73), at, [0.08, 0.88], [T - 0.01, T + 0.01], 0.0026);
  if (k.panel) for (const e of [0.2, 0.68]) skin(g, M(k.panel), at, [0.02, 0.98], [T + e, T + e + 0.12], 0.0014);
  const q = at(0.14, T, 0.004); rod(g, M(k.puller ?? 0x9a2a22), 0.0016, q, q.clone().addScaledVector(up, 0.004).add(v(0.016, 0, -0.01)), 6);
  skin(g, web, at, [0.03, 0.97], [T + 0.37, T + 0.63], 0.0012);                             // the stiff base
  for (const t of [0.2, 0.72]) cuff(g, web, mix(a, b, t), b.clone().sub(a), r + 0.0018, 0.022);
}

// Ortlieb's roll-tops, one each side: a tapering tarpaulin sack, coloured front and back with black sides, its mouth rolled down and a black
// strap in a V over the front. c: the pannier's top middle on the rack; s: the side.
export function pannier(g, part, M, { c, s }) {
  const k = trimOf(part);
  if (k.form === 'satchel') {                                             // canvas, a pocket in front, a long flap and two leather straps
    const m = M(part.color), flap = M(k.flap), strap = M(k.strap), T = 0.12, p = (x, y, z = 0) => c.clone().add(v(s * (x + T / 2), y, z));
    const at = sack(g, m, [[p(0, -0.31), 0.25, T * 0.8], [p(0, -0.27), 0.275, T * 0.98], [p(0, -0.14), 0.285, T], [p(0, -0.03), 0.28, T * 0.96], [p(-0.004, 0.006), 0.265, T * 0.8]], { wide: v(0, 0, 1), sq: 4.4, crease: 0.0014 }), out = at(0.5, 0.25).x * s > at(0.5, 0.75).x * s ? 0.25 : 0.75;
    skin(g, strap, at, [0, 0.12], [0, 1], 0.0012);                         // a leather bottom
    const pk = sack(g, m, [[p(T / 2 + 0.012, -0.275), 0.18, 0.03], [p(T / 2 + 0.017, -0.2), 0.19, 0.044], [p(T / 2 + 0.01, -0.12), 0.186, 0.03]], { wide: v(0, 0, 1), sq: 4, crease: 0.0008 }); skin(g, flap, pk, [0.6, 0.99], [0, 1], 0.002);
    skin(g, flap, at, [0.62, 0.996], [out - 0.19, out + 0.19], 0.0036); skin(g, flap, at, [0.9, 0.998], [0, 1], 0.003);
    for (const e of [-1, 1]) { const f = (x, y) => p(x, y, e * 0.075); strip(g, strap, [f(-0.02, 0.018), f(T / 2 - 0.02, 0.012), f(T / 2 + 0.004, -0.02), f(T / 2 + 0.008, -0.1), f(T / 2 + 0.028, -0.16), f(T / 2 + 0.036, -0.2)], 0.018, 0.003, v(0, 0, 1)); box(g, M(GREY), [0.004, 0.016, 0.023], f(T / 2 + 0.034, -0.166).toArray()); box(g, M(0x1d1f21), [0.014, 0.034, 0.02], p(-T / 2 - 0.004, -0.012, e * 0.07).toArray()); }
    return;
  }
  const m = M(part.color ?? 0xd9a21b), black = M(0x1d1f21), web = M(WEB), T = 0.135, p = (x, y, z = 0) => c.clone().add(v(s * (x + T / 2), y, z));
  const at = sack(g, black, [[p(0, -0.33), 0.215, T * 0.86], [p(0, -0.3), 0.235, T * 0.96], [p(0, -0.16), 0.275, T], [p(0, -0.03), 0.305, T * 0.95], [p(-0.012, 0.018), 0.31, T * 0.5], [p(-0.02, 0.034), 0.31, 0.02]], { wide: v(0, 0, 1), sq: 7, crease: 0.0006 });
  // round it: 0 and 0.5 are its ends, 0.25 and 0.75 its two faces
  for (const a of [0.25, 0.75]) skin(g, m, at, [0.1, 0.985], [a - 0.118, a + 0.118], 0.0016);
  const roll = y => p(-0.02, y); loft(g, m, [[roll(0.036).add(v(0, 0, -0.156)), 0.034, 0.03], [roll(0.038), 0.036, 0.034], [roll(0.036).add(v(0, 0, 0.156)), 0.034, 0.03]], v(0, 1, 0), 2.6, 14);   // the mouth, rolled
  const out = at(0.5, 0.25).x * s > at(0.5, 0.75).x * s ? 0.25 : 0.75, face = (z, y) => p(T / 2 + (y > -0.02 ? -0.024 : 0.0055), y, z);     // its outer face
  const low = face(0, -0.225);
  for (const e of [-1, 1]) {
    strip(g, web, [roll(0.036).add(v(0, 0, e * 0.162)), face(e * 0.152, -0.02), face(e * 0.143, -0.075), low], 0.022, 0.003, v(0, 1, e * 0.7).normalize());
    skin(g, M(0xc4c9ce), at, [0.4, 0.56], [(e > 0 ? 0 : 0.5) - 0.036, (e > 0 ? 0 : 0.5) + 0.036], 0.0016);          // a reflector on each side
    box(g, black, [0.01, 0.045, 0.05], p(T / 2 - 0.004, -0.312, e * 0.088).toArray());                                    // the hard corners
    box(g, black, [0.014, 0.034, 0.02], p(-T / 2 - 0.004, -0.012, e * 0.07).toArray());                                    // the hooks on the rack
  }
  box(g, M(0x0f1011), [0.007, 0.045, 0.024], low.clone().add(v(s * 0.002, 0.006, 0)).toArray());
  strip(g, web, [roll(0.056).add(v(-s * 0.012, 0, 0)), roll(0.058).add(v(s * 0.012, 0, 0)), roll(0.02).add(v(s * 0.024, 0, 0)), face(0, -0.045)], 0.022, 0.003, v(0, 0, 1));
  box(g, M(0x0f1011), [0.007, 0.03, 0.026], face(0, -0.03).add(v(s * 0.004, 0, 0)).toArray());
}

// One on its own, for a stash or a tile: the same thing with nothing under it, standing about where the ground is y = 0.
export function cargoAlone(part, M) {
  const g = new THREE.Group(), post = v(0, -0.95, 0.3).normalize(), bar = x => v(x, 0.2, -0.02), kinds = part.type === 'bikepacking' ? ['seatpack', 'barroll', 'framebag'] : [part.type];
  const blade = (s, t) => v(s * 0.055, 0.36 * (1 - t), -0.1 + 0.1 * t);
  for (const k of kinds) {
    const o = new THREE.Group(), many = kinds.length > 1;
    if (k === 'porteur') frontRack(o, part, M, { c: v(0, 0.36, 0.02), crown: v(0, 0.33, -0.12), blade });
    else if (k === 'basket') basket(o, part, M, { c: v(0, 0.36, 0), blade });
    else if (k === 'rear' || k === 'panniers') {
      const [w, l] = (part.deck ?? [130, 340]).map(n => n / 1000), c = v(0, 0.36, 0);
      rearRack(o, part, M, { c, w, l, foot: v(0.075, 0.01, 0.03), stay: v(0.03, 0.4, 0.27) });
      if (k === 'panniers') for (const s of [-1, 1]) pannier(o, part, M, { c: c.clone().add(v(s * (w / 2 + 0.008), 0, -0.02)), s });
    }
    else if (k === 'seatpack') { seatPack(o, part, M, { seat: v(0, 0.17, 0.12), post }); if (many) o.position.set(-0.12, 0, 0); }
    else if (k === 'barroll') { barRoll(o, part, M, { c: v(0, 0.075, 0), bar: x => v(x, 0.15, -0.075) }); if (many) o.position.set(0.02, 0, 0.27); }
    else if (k === 'framebag') {
      const pts = [[-0.17, 0.02], [-0.2, 0.22], [0.2, 0.24], [0.2, 0.17], [-0.06, 0.0]];
      frameBag(o, part, M, { pts, zip: [[0.16, 0.205], [-0.17, 0.19]], straps: [-0.12, 0.05].map(z => [v(0, 0.243, z), v(0, 0.02, 0.4), 0.014]) });
      if (many) { o.position.set(0.16, 0, 0); }
    }
    else if (k === 'saddlebag') saddleBag(o, part, M, { c: v(0, 0.1, 0), loops: s => v(s * 0.04, 0.22, 0.05) });
    else if (k === 'wedge') wedge(o, part, M, { seat: v(0, 0.12, 0.08), post });
    else if (k === 'stembag') stemBag(o, part, M, { c: v(0, 0.064, 0), bar: v(0, 0.1, 0.06) });
    else if (k === 'toptube') tankBag(o, part, M, { a: v(0, 0.02, 0.1), b: v(0, 0.02, -0.12), r: 0.014 });
    g.add(o);
  }
  return bake(g);
}
