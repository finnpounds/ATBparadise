// What you drink, smoke and eat, in anyone's hand (Finn, 2026-12-22: "do another pass on like the drinking and smoking animation
// mechanics. Like they could be better for sure"). One place for all of it, so you on foot, on the bike, under a glider or in a boat,
// the riders you hang out with and the friends on your ride all hold the same things the same way:
//   - how each kind looks (snacks.js says the kinds): one mesh with its colours on its corners, made once a kind and shared, a
//     cigarette shorter as it burns and a snack bitten away;
//   - how the hand holds it (GRIP) and carries it to the lips and back (pose): the wrist turns, a drink tips once it gets there and
//     further as it empties, a cigarette comes round to point away from you;
//   - getting it out of a pocket and putting it away (want), and lighting it.
// Everything is in the frame of whoever holds it: metres, +y up, +z the way they face, +x their left.
import * as THREE from 'three';
import { BEERS, SMOKES, SNACKS, COFFEES, HOUSE_BEER, HOUSE_SMOKE, bottleGlass, sipsOf } from './snacks.js';
import { mugLook } from './roasts.js';
import { joint, makeOwnHand } from './riderMesh.js';
import { makeArmParts } from './ownarm.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = x => { const u = clamp(x); return u * u * (3 - 2 * u); };

// ---- The shapes ----
// A drink stands on +y with its middle in the palm; its lip is at `top`, `lip` in from its middle on the side toward you (-z). A smoke
// lies along +z from the lips' end. r: how thick it is in the hand. tip: how far a drink is tipped at the lips, full and empty (rad);
// pov: the same in first person, where the view is over the lips and the thing has to come up into it, and lead: how far ahead of the
// lips it stops there. up: how much farther out of the fist it stands than held by its middle.
const SHAPE = {
  can:    { grip: 'wrap', r: 0.033, top: 0.062, lip: 0.024, tip: [0.75, 1.75], pov: [1.15, 1.7] },
  bottle: { grip: 'wrap', r: 0.031, top: 0.142, lip: 0.008, tip: [1.0, 2.0], pov: [1.25, 1.7] },
  flask:  { grip: 'wrap', r: 0.026, top: 0.083, lip: 0.007, tip: [1.0, 2.0], pov: [1.25, 1.7] },
  fizz:   { grip: 'wrap', r: 0.041, top: 0.215, lip: 0.009, tip: [1.0, 1.95], pov: [1.25, 1.68] },
  iced:   { grip: 'wrap', r: 0.036, top: 0.165, lip: 0.002, lead: 0.075, tip: [0.12, 0.3], pov: [0.35, 0.5] },
  mug:    { grip: 'wrap', r: 0.04, top: 0.046, lip: 0.036, tip: [0.4, 1.35], pov: [0.8, 1.35] },
  bar:    { grip: 'wrap', r: 0.012, top: 0.07, lip: 0, up: 0.026, lead: 0.07, tip: [0.9, 0.9], pov: [0.75, 0.75] },
  cob:    { grip: 'wrap', r: 0.012, top: 0.09, lip: 0, up: 0.026, lead: 0.07, tip: [1.3, 1.3], pov: [1.0, 1.0] },
  bag:    { grip: 'wrap', r: 0.02, top: 0.075, lip: 0, lead: 0.05, tip: [1.5, 1.9], pov: [1.2, 1.5] },
  round:  { grip: 'nip', r: 0.02, top: 0.036, lip: 0, lead: 0.08, tip: [0.9, 0.9], pov: [0.5, 0.5] },
  handful: { grip: 'nip', r: 0.016, top: 0.03, lip: 0, lead: 0.08, tip: [0.9, 0.9], pov: [0.5, 0.5] },
  ring:   { grip: 'nip', r: 0.014, top: 0.044, lip: 0, lead: 0.08, tip: [0.9, 0.9], pov: [0.5, 0.5] },
  mushroom: { grip: 'nip', r: 0.012, top: 0.034, lip: 0, lead: 0.07, tip: [0.9, 0.9], pov: [0.5, 0.5] },
  smore:  { grip: 'nip', r: 0.02, top: 0.032, lip: 0, lead: 0.08, tip: [0.9, 0.9], pov: [0.5, 0.5] },
  slice:  { grip: 'nip', r: 0.01, top: 0.085, lip: 0, lead: 0.08, tip: [1.15, 1.15], pov: [0.7, 0.7] },
  sandwich: { grip: 'nip', r: 0.02, top: 0.07, lip: 0, lead: 0.08, tip: [1.1, 1.1], pov: [0.6, 0.6] },
  banana: { grip: 'wrap', r: 0.015, top: 0.085, lip: 0, up: 0.02, lead: 0.07, tip: [0.8, 0.8], pov: [0.6, 0.6] },
  pot:    { grip: 'wrap', r: 0.054, top: 0.055, lip: 0.045, tip: [0.35, 0.7], pov: [0.5, 0.8] },
  cig:    { grip: 'two' },
  rolled: { grip: 'pinch' },
  pipe:   { grip: 'pinch' },
  box:    { grip: 'wrap', r: 0.01, top: 0.052, lip: 0, up: 0.022, lead: 0.06, tip: [1.15, 1.15], pov: [1.0, 1.0] },
  slab:   { grip: 'wrap', r: 0.01, top: 0.069, lip: 0, up: 0.026, lead: 0.06, tip: [1.15, 1.15], pov: [1.0, 1.0] },
  stick:  { grip: 'wrap', r: 0.007, top: 0.06, lip: 0, up: 0.026, lead: 0.06, tip: [1.15, 1.15], pov: [1.0, 1.0] },
};
const SMOKING = { cig: 1, rolled: 1, pipe: 1 };
// Which shape a thing is, and its kind: what is 'beer' | 'smoke' | 'snack' | 'coffee' (a rider's 'joint' is a smoke).
export function kindOf(what, id) {
  if (what === 'beer') { const K = BEERS[id] ?? BEERS[HOUSE_BEER]; return { K, shape: K.flask ? 'flask' : K.fizz ? 'fizz' : K.bottle ? 'bottle' : 'can' }; }
  if (what === 'coffee') { const [a, m] = String(id).split('@'), K = m ? { ...COFFEES[a], ...mugLook(m) } : COFFEES[a] ?? COFFEES.dunkin; return { K, shape: K.cup }; }
  if (what === 'snack') { const K = SNACKS[id] ?? SNACKS.clif; return { K, shape: SHAPE[K.shape] ? K.shape : 'bar' }; }
  const K = SMOKES[id] ?? SMOKES[what === 'joint' ? 'joint' : HOUSE_SMOKE];
  return { K, shape: K.pipe ? 'pipe' : K.vape ? K.shape : K.rolled ? 'rolled' : 'cig' };
}

// Pieces of plain geometry in their colours, as one geometry.
export function merge(parts) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const [geo, color, x = 0, y = 0, z = 0] of parts) {
    geo.translate(x, y, z);
    const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal;
    c.set(color);
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(c.r, c.g, c.b); }
    geo.dispose(); g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
export const cyl = (top, bottom, h, n = 14, open = false) => new THREE.CylinderGeometry(top, bottom, h, n, 1, open), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const turned = (pts, n = 14) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
const along = g => g.rotateX(Math.PI / 2);                 // a cylinder laid along +z, its top end ahead
const TIN = 0xc9ced6, DARK = 0x17181b;
export const shade = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
// A flat bite of food with its outline (points, +y the end you bite) and as much eaten off the top as `gone` (0 to 1): the edge
// left is the bites' own scallops.
function bitten(outline, gone, thick) {
  const ys = outline.map(p => p[1]), hi = Math.max(...ys), lo = Math.min(...ys), cut = hi - (hi - lo) * gone;
  const pts = outline.map(([x, y]) => { const edge = cut + 0.006 * Math.abs(Math.sin(x * 210)); return new THREE.Vector2(x, gone > 0 ? Math.min(y, edge) : y); });
  return new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2);
}
const disc = (r, n = 30) => [...Array(n)].map((_, i) => [r * Math.sin(i / n * 2 * Math.PI), r * Math.cos(i / n * 2 * Math.PI)]);

const MAKE = {
  can: ({ body = 0xf1f1ee, band = 0xc62828, color }) => {
    const c = color ?? body;
    return [[turned([[0.0001, -0.056], [0.021, -0.058], [0.0245, -0.061], [0.033, -0.05]]), TIN], [cyl(0.033, 0.033, 0.095, 16, true), c, 0, -0.0025], [cyl(0.0342, 0.0342, 0.034, 16, true), band, 0, 0.002],
      [cyl(0.034, 0.034, 0.004, 16, true), band, 0, -0.03], [turned([[0.033, 0.045], [0.0275, 0.057], [0.0275, 0.0615], [0.0245, 0.0615], [0.024, 0.057], [0.0001, 0.057]], 16), TIN],
      [cyl(0.009, 0.009, 0.0012, 10), DARK, 0, 0.0574, -0.013], [box(0.011, 0.0016, 0.021), 0xdfe3e8, 0, 0.0588, 0.006]];
  },
  bottle: B => { const g = bottleGlass(B); return [[turned([[0.0001, -0.07], [0.029, -0.07], [0.031, -0.066], [0.031, 0.038], [0.027, 0.056], [0.0145, 0.082], [0.0125, 0.1], [0.0122, 0.134]], 16), g],
    [cyl(0.0322, 0.0322, 0.062, 16, true), B.band, 0, -0.018], [cyl(0.0328, 0.0328, 0.008, 16, true), shade(B.band, 0.55), 0, 0.004], [cyl(0.0138, 0.0152, 0.02, 12, true), B.band, 0, 0.098],
    [cyl(0.0138, 0.0138, 0.007, 12), shade(g, 1.2), 0, 0.1345], [cyl(0.009, 0.009, 0.001, 10), 0x0c0d0f, 0, 0.1387]]; },
  flask: B => [[cyl(0.036, 0.036, 0.1, 22).scale(1, 1, 0.42), B.band], [cyl(0.0366, 0.0366, 0.066, 22, true).scale(1, 1, 0.44), B.body, 0, -0.008], [cyl(0.0369, 0.0369, 0.003, 22, true).scale(1, 1, 0.45), shade(B.body, 0.6), 0, 0.02], [cyl(0.0369, 0.0369, 0.003, 22, true).scale(1, 1, 0.45), shade(B.body, 0.6), 0, -0.036],
    [cyl(0.0095, 0.012, 0.018, 14), shade(B.band, 0.85), 0, 0.059], [cyl(0.0078, 0.0078, 0.014, 12), B.band, 0, 0.075], [cyl(0.0055, 0.0055, 0.001, 10), 0x0c0d0f, 0, 0.0825]],
  fizz: B => [[turned([[0.0001, -0.095], [0.039, -0.095], [0.0415, -0.09], [0.0415, 0.03], [0.037, 0.062], [0.02, 0.108], [0.0165, 0.135]], 18), B.glass], [cyl(0.0427, 0.0427, 0.07, 18, true), B.band, 0, -0.025],
    [cyl(0.0432, 0.0432, 0.01, 18, true), shade(B.band, 0.6), 0, 0.002], [turned([[0.0212, 0.106], [0.0172, 0.14], [0.0155, 0.185], [0.0175, 0.19], [0.0175, 0.2], [0.0145, 0.204]], 14), B.foil], [cyl(0.0125, 0.014, 0.012, 12), shade(B.glass, 1.2), 0, 0.208], [cyl(0.0095, 0.0095, 0.001, 10), 0x0c0d0f, 0, 0.2145]],
  // The coffee goes down in the cup as it's drunk; the ice stays.
  iced: ({ band }, left) => { const y = -0.066 + 0.118 * left, R = 0.0315 + 0.0095 * left; return [[cyl(R, 0.0315, y + 0.068, 16), 0x7a4a26, 0, (y - 0.068) / 2], [cyl(0.0445, R, 0.058 - y, 16), 0xe6ecef, 0, (y + 0.058) / 2],
    [cyl(0.0438, 0.0402, 0.036, 16, true), band, 0, 0.012], [turned([[0.045, 0.056], [0.045, 0.061], [0.039, 0.068], [0.0001, 0.068]], 16), 0xf7f8f9], [cyl(0.0032, 0.0032, 0.105, 7), 0xf0722c, 0, 0.113], ...[[0.012, 0.01], [-0.014, 0.004], [0.002, -0.016]].map(([x, z]) => [box(0.016, 0.016, 0.016), 0xcfe3ea, x, Math.min(0.045, y + 0.004), z])]; },
  mug: ({ color = 0xe8e2d4, rim }, left) => [...(rim ? [[new THREE.TorusGeometry(0.039, 0.0022, 6, 22).rotateX(Math.PI / 2), rim, 0, 0.045]] : []), [turned([[0.0001, -0.045], [0.035, -0.045], [0.038, -0.04], [0.041, 0.045], [0.037, 0.045], [0.034, -0.036], [0.0001, -0.036]], 18), color], [cyl(0.0372, 0.0372, 0.001, 16), 0x3b2414, 0, -0.03 + 0.062 * left],
    [new THREE.TorusGeometry(0.023, 0.006, 6, 12, Math.PI).rotateZ(Math.PI / 2), color, -0.038, 0, 0]],
  // The wrapper peeled down as it goes, the top always a fresh bite.
  // An ear of corn on a short stick: eaten down from the top, the bare cob left.
  cob: ({ wrap, color }, left) => { const h = 0.105 * left; return [[cyl(0.004, 0.005, 0.07, 6), 0x9a7142, 0, -0.05], [cyl(0.01, 0.016, 0.02, 8), wrap, 0, -0.02], [cyl(0.0095, 0.0115, 0.105, 8), 0xe6d6a6, 0, 0.0375], ...(h > 0.004 ? [[cyl(0.0125 + 0.004 * left, 0.0185, h, 10), color, 0, -0.012 + h / 2]] : []), ...(left > 0.95 ? [[new THREE.SphereGeometry(0.0165, 9, 5).scale(1, 0.7, 1), color, 0, 0.092]] : [])]; },
  bar: ({ wrap, color }, left) => { const top = -0.045 + 0.115 * left, w = Math.min(top - 0.012, 0.036); return [[box(0.034, w + 0.06, 0.015), wrap, 0, (w - 0.06) / 2], [box(0.03, 0.014, 0.018), shade(wrap, 1.5), 0, w - 0.006],
    [bitten([[-0.0145, w - 0.01], [-0.0145, top - 0.004], ...[...Array(9)].map((_, i) => [-0.0145 + 0.029 * i / 8, top - 0.004 * Math.abs(Math.sin(i * 1.6))]), [0.0145, w - 0.01]], 0, 0.012), color]]; },
  bag: ({ wrap, color }) => [[new THREE.SphereGeometry(1, 12, 8).scale(0.05, 0.068, 0.021), wrap, 0, -0.008], [box(0.092, 0.03, 0.005), wrap, 0, 0.05, 0.009], [box(0.092, 0.03, 0.005), shade(wrap, 0.8), 0, 0.05, -0.009], [box(0.084, 0.006, 0.014), color, 0, 0.052], [box(0.096, 0.007, 0.012), shade(wrap, 0.7), 0, -0.07], [new THREE.SphereGeometry(1, 10, 6).scale(0.03, 0.026, 0.004), 0xf5efe0, 0, -0.004, 0.0195]],
  round: ({ color, wrap }, left) => { const g = clamp(0.92 * (1 - left)); return [[bitten(disc(0.036), g, 0.014), color, 0, 0, -0.013], [bitten(disc(0.0335), g, 0.013), wrap], [bitten(disc(0.036), g, 0.014), color, 0, 0, 0.013]]; },
  // Something picked (forage.js): the last few of a handful between finger and thumb.
  handful: ({ color }, left) => { const n = Math.max(1, Math.ceil(left * 6 - 1e-6)); return [...Array(n)].map((_, i) => [new THREE.SphereGeometry(0.0105, 7, 5), shade(color, 0.85 + 0.1 * (i % 4)), 0.013 * Math.sin(i * 2.4) * (i ? 1 : 0), 0.004 + 0.007 * (i % 3), 0.013 * Math.cos(i * 2.4) * (i ? 1 : 0)]); },
  ring: ({ color }, left) => { const a = 2 * Math.PI * (0.12 + 0.88 * left); return [[new THREE.TorusGeometry(0.029, 0.0145, 8, 22, a).rotateZ(-Math.PI / 2 - a / 2), color], [new THREE.TorusGeometry(0.029, 0.012, 6, 22, a * 0.96).rotateZ(-Math.PI / 2 - a * 0.48), shade(color, 1.25), 0, 0, 0.0045]]; },
  // Held by the stem, eaten from the cap down: pale gills under it, a few light spots on it.
  mushroom: ({ color, wrap }, left) => { const h = 0.034 * left; return [[turned([[0.0001, -0.05], [0.0085, -0.05], [0.0062, -0.03], [0.0052, 0.004]], 10), wrap], ...(left > 0.05 ? [[turned([[0.0055, 0.002], [0.024, -0.003]], 16), shade(wrap, 0.8)],
    [turned([[0.024, -0.003], [0.0262, 0.001], ...(left > 0.99 ? [[0.0235, 0.013], [0.016, 0.0245], [0.0075, 0.031], [0.0001, 0.034]] : [[0.0262 - 0.2 * h, h * 0.55], [0.0001, h * 0.45]])], 16), color], ...(left > 0.99 ? [[0.3, 0.017], [1.7, 0.012], [2.9, 0.018], [4.1, 0.011], [5.2, 0.016]].map(([a, r]) => [new THREE.SphereGeometry(0.0026, 6, 4), 0xd8fff4, r * Math.sin(a), 0.034 - r * r * 48, r * Math.cos(a)]) : [])] : [])]; },
  // Two crackers, the marshmallow squashed out between them, and the chocolate under it.
  smore: ({ color, wrap }, left) => { const h = 0.064 * (0.2 + 0.8 * left), y = -0.032 + h / 2; return [[box(0.062, h, 0.006), wrap, 0, y, -0.0145], [box(0.062, h, 0.006), wrap, 0, y, 0.0145], [box(0.054, h * 0.9, 0.006), 0x3b2116, 0, y - 0.001, -0.0085], [new THREE.SphereGeometry(1, 10, 6).scale(0.033, h / 2 + 0.003, 0.0125), color, 0, y, 0.002]]; },
  slice: ({ color, wrap, dots }, left) => { const g = 0.86 * (1 - left), cut = 0.085 - 0.17 * g, tri = [...Array(13)].map((_, i) => { const u = i / 12; return [-0.052 + 0.104 * u, 0.085 - 0.17 * Math.abs(2 * u - 1)]; });
    return [[bitten([[-0.052, -0.085], ...tri, [0.052, -0.085]], g, 0.006), color], [bitten([[-0.05, -0.084], ...tri.map(([x, y]) => [x * 0.96, y]), [0.05, -0.084]], g, 0.004), shade(wrap, 0.9), 0, 0, -0.005], [cyl(0.0105, 0.0105, 0.108, 8).rotateZ(Math.PI / 2), 0xc98f4a, 0, -0.088],
      ...(dots ? [[0, 0.03], [-0.012, -0.01], [0.016, -0.03], [-0.004, -0.058], [0.03, -0.066]].filter(([, y]) => y < cut - 0.012).map(([x, y]) => [along(cyl(0.0105, 0.0105, 0.003, 9)), 0xb3261e, x, y, 0.004]) : [])]; },
  // Half a sandwich cut corner to corner, eaten from the point: crust, bread, and what is in it.
  sandwich: ({ color, wrap, inside = [0xe79a97, 0xf2c84b, 0x6fa84a] }, left) => { const g = 0.82 * (1 - left), tri = (w, lo, hi) => [[-w, lo], ...[...Array(13)].map((_, i) => { const u = i / 12; return [-w + 2 * w * u, lo + (hi - lo) * (1 - Math.abs(2 * u - 1))]; }), [w, lo]];
    const slab = (w, lo, hi, thick, c, z) => [bitten(tri(w, lo, hi), g, thick), c, 0, 0, z];
    return [...[-1, 1].flatMap(e => [slab(0.066, -0.062, 0.07, 0.0095, wrap, e * 0.0125), slab(0.061, -0.057, 0.0665, 0.0105, color, e * 0.0128)]), slab(0.066, -0.064, 0.066, 0.0045, inside[0], -0.0045), slab(0.0675, -0.06, 0.069, 0.003, inside[1], 0), slab(0.07, -0.066, 0.07, 0.003, inside[2], 0.0045)]; },
  banana: ({ color }, left) => { const arc = (r, t, from, to, c) => [new THREE.TorusGeometry(r, t, 8, 12, to - from).rotateZ(from), c, -0.11, 0]; const end = -0.12 + 0.88 * left; return [arc(0.11, 0.0155, -0.75, -0.1, color), ...(end > -0.06 ? [arc(0.11, 0.0125, -0.12, end, 0xf6ecc4)] : []), ...[-1, 0, 1].map(i => [box(0.012, 0.05, 0.003).rotateZ(-0.7 * (i || 0.2)).rotateY(i * 1.4), shade(color, 0.95), 0.012 * i, -0.03, 0.014 - 0.006 * Math.abs(i)])]; },
  pot: ({ color, wrap }, left) => [[turned([[0.0001, -0.036], [0.05, -0.036], [0.054, -0.03], [0.055, 0.036], [0.0565, 0.037], [0.053, 0.037], [0.051, -0.03]], 18), wrap ?? 0x9aa0a6], [cyl(0.0515, 0.05, 0.002, 16), color, 0, -0.026 + 0.05 * left], [box(0.0075, 0.1, 0.003).rotateZ(-0.35), 0xf97316, 0.03, 0.05, 0.016], [box(0.022, 0.026, 0.004), 0xf97316, 0.01, Math.max(-0.004, 0.05 * left - 0.02), 0.016]],
  // The paper is as long as what is left; ash on the end.
  // band: a ring in a brand's own color where the tip ends. bare: no filter, so paper all the way down, a little tobacco showing.
  cig: ({ filter, paper, long = 1, band, bare }, left) => { const L = 0.008 + 0.054 * long * left; return [[along(cyl(0.0042, 0.0042, 0.024, 9)), filter, 0, 0, 0.012], ...(bare ? [[along(cyl(0.0034, 0.0034, 0.0006, 8)), 0x8a5a2c, 0, 0, 0]] : [[along(cyl(0.00435, 0.00435, band ? 0.0028 : 0.0014, 9)), band ?? shade(filter, 0.7), 0, 0, 0.0235]]), [along(cyl(0.0041, 0.0041, L, 9)), paper, 0, 0, 0.024 + L / 2], [along(cyl(0.0034, 0.0039, 0.006, 8)), 0x8f9094, 0, 0, 0.0275 + L]]; },
  rolled: ({ filter, paper, weed, long = 1, thick }, left) => { if (thick) { const L = 0.008 + 0.068 * long * left, R = 0.0043 * thick; return [[along(cyl(R, R * 0.6, 0.016, 12)), filter, 0, 0, 0.008], [along(cyl(R, R, L, 12)), paper, 0, 0, 0.016 + L / 2], ...(left > 0.35 ? [[along(cyl(R * 1.04, R * 1.04, 0.009, 12)), 0xb3261e, 0, 0, 0.03], [along(cyl(R * 1.05, R * 1.05, 0.002, 12)), 0xe2b13c, 0, 0, 0.03]] : []), [along(cyl(R * 0.8, R * 0.98, 0.007, 12)), 0x9a9a96, 0, 0, 0.019 + L]]; }
     const L = 0.008 + 0.068 * long * left, r1 = weed ? 0.0062 : 0.0046, R = 0.0034 + (r1 - 0.0034) * left; return [[along(cyl(0.0036, 0.0034, 0.016, 8)), filter, 0, 0, 0.008], [along(cyl(R, 0.0036, L, 8)), paper, 0, 0, 0.016 + L / 2], [along(cyl(R * 0.75, R * 0.97, 0.006, 8)), 0x7f7f7d, 0, 0, 0.0185 + L]]; },
  pipe: ({ bowl, stem }) => bowl ? [[along(cyl(0.0052, 0.0034, 0.05, 10)), stem, 0, 0, 0.025], [along(cyl(0.0062, 0.0055, 0.022, 10)), bowl, 0, -0.001, 0.058], [along(cyl(0.0064, 0.0064, 0.003, 10)), 0xc9a24a, 0, 0, 0.0485], [turned([[0.0001, -0.018], [0.009, -0.0165], [0.0135, -0.008], [0.0145, 0.004], [0.0128, 0.016], [0.0098, 0.0165], [0.0095, 0.012]], 18), bowl, 0, 0, 0.08], [cyl(0.0098, 0.0098, 0.002, 12), 0x3a2414, 0, 0.0128, 0.08]] : [[along(cyl(0.0105, 0.0068, 0.075, 10)), 0x2aa198, 0, 0, 0.0375], [new THREE.SphereGeometry(0.0165, 12, 9), 0x2aa198, 0, 0.001, 0.08], [along(new THREE.TorusGeometry(0.0125, 0.0035, 6, 14)), 0x1f7f8c, 0, 0.0145, 0.08], [new THREE.SphereGeometry(0.0055, 7, 5), 0xf2c14e, 0.0085, 0.001, 0.045], [new THREE.SphereGeometry(0.0045, 7, 5), 0xd9466f, -0.0085, 0.002, 0.03], [cyl(0.0105, 0.0105, 0.002, 10), 0x39421d, 0, 0.0152, 0.08]],
  box: ({ paper, filter }) => [[box(0.026, 0.072, 0.0135), paper, 0, -0.004], [box(0.0265, 0.016, 0.014), shade(paper, 0.6), 0, -0.032], [box(0.017, 0.03, 0.0142), 0x0f1420, 0, 0.0], [box(0.014, 0.008, 0.01), filter, 0, 0.035], [box(0.011, 0.011, 0.007), filter, 0, 0.0445]],
  slab: ({ paper, filter }) => [[box(0.027, 0.1, 0.013), paper, 0, -0.002], [box(0.0274, 0.003, 0.0134), shade(paper, 0.7), 0, 0.044], [box(0.022, 0.006, 0.011), filter, 0, 0.051], [box(0.016, 0.015, 0.0075), filter, 0, 0.0615]],
  stick: ({ paper, filter }) => [[box(0.0125, 0.082, 0.0085), paper, 0, -0.01], [box(0.0105, 0.021, 0.0072), filter, 0, 0.0405], [cyl(0.0026, 0.0026, 0.001, 8).rotateX(Math.PI / 2), 0xe8eef5, 0, -0.004, 0.0044]],
};
// How finely each is worn down as it goes: sips, drags and bites all look different, and each look is made once.
const STEPS = { smore: 6, cob: 5, mushroom: 6, iced: 6, mug: 6, bar: 8, round: 6, handful: 6, ring: 8, slice: 8, sandwich: 8, banana: 6, pot: 6, cig: 14, rolled: 14 };
const looks = new Map(), PAINT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
function look(shape, K, id, left) {
  const n = STEPS[shape] ?? 0, step = n ? Math.ceil(clamp(left) * n - 1e-6) : 0, key = `${shape}|${id}|${step}${id === 'mine' ? K.color + K.inside?.join() : ''}`;
  let g = looks.get(key);
  if (!g) looks.set(key, g = merge(MAKE[shape](K, n ? step / n : 1)));
  return g;
}
// Where a smoke burns, along it from the lips, by what is left of it.
const lit = (shape, left, long = 1) => { const s = STEPS[shape] ? Math.ceil(clamp(left) * STEPS[shape] - 1e-6) / STEPS[shape] : 1; return shape === 'cig' ? 0.029 + 0.054 * long * s : shape === 'rolled' ? 0.02 + 0.068 * long * s + 0.004 : 0.08; };
// The thing alone, for a drink set down in a stem bag: swap(mesh, what, id, left) dresses it.
export function propMesh() { const m = new THREE.Mesh(new THREE.BufferGeometry(), PAINT); m.castShadow = true; return m; }
export function dressProp(m, what, id, left = 1) { const { K, shape } = kindOf(what, id); m.geometry = look(shape, K, id, left); return m; }

// ---- In the hand ----
// Where a thing lies in a right hand (makeHand in riderMesh.js: +z the fingers, +x the thumb's side, the palm to -y), and how shut it is.
const GRIP = {
  two:   { at: [0.018, -0.022, 0.075], curl: 0.16, thumb: 0.45 },          // between the first two fingers, near their tips
  pinch: { at: [0.036, -0.03, 0.062], curl: 0.55, thumb: 0.75 },           // finger and thumb
};
const EMBER = new THREE.CylinderGeometry(0.0036, 0.0043, 0.0045, 8).rotateX(Math.PI / 2), COAL = new THREE.CylinderGeometry(0.0095, 0.0095, 0.0035, 10);
const DULL = new THREE.Color(0xc2410c), HOT = new THREE.Color(0xffb45a), u$ = V(0, 0, 0), x$ = V(0, 0, 0), y$ = V(0, 0, 0), z$ = V(0, 0, 0), f$ = V(0, 0, 0), c$ = V(0, 0, 0), a$ = V(0, 0, 0), b$ = V(0, 0, 0), M$ = new THREE.Matrix4();
const SWAP = 0.24;                                          // seconds from the hand to a pocket, and out again

const ACROSS = new THREE.Vector3(1, 0, 0);
export function makeHeld(parent) {
  const mesh = propMesh(), ember = new THREE.Mesh(EMBER, new THREE.MeshBasicMaterial({ color: 0xff5a1f }));
  mesh.matrixAutoUpdate = false; mesh.visible = false;
  ember.castShadow = false; mesh.add(ember);
  parent.add(mesh);
  // Where the hand and the arm go this frame (pose): the hand's place and axes, the wrist, the elbow.
  const out = { at: V(0, 0, 0), x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1), wrist: V(0, 0, 0), elbow: V(0, 0, 0), curl: 0.5, thumb: 0.5, back: 0 };
  let cur = null, k = 0, sip = 0;                           // what is out, how far out (0 in the pocket to 1), how long at the lips
  const H = {
    mesh, ember, out,
    get what() { return cur?.what ?? null; }, get id() { return cur?.id; }, get k() { return k; }, get shape() { return cur?.shape; }, get both() { return !!cur?.K.both; }, get smoking() { return !!cur && !!SMOKING[cur.shape]; },
    hide() { mesh.visible = false; }, clear() { cur = null; k = 0; mesh.visible = false; },
    // What the hand should have ({ what, id, left }, or null): what it had goes in the pocket first, then this comes out. now: at once.
    want(w, dt, now = false) {
      const same = !!w && !!cur && cur.what === w.what && cur.id === w.id;
      if (now) { k = w ? 1 : 0; cur = w ? { ...w, ...kindOf(w.what, w.id) } : null; }
      else if (same) k = Math.min(1, k + dt / SWAP);
      else { k = Math.max(0, k - dt / SWAP); if (k <= 0) cur = w ? { ...w, ...kindOf(w.what, w.id) } : null; }
      if (cur && w && (same || cur.id === w.id)) cur.left = w.left ?? 1;
      return !!cur;
    },
    // Poses the arm and what it holds. o: { s (1 the left hand, -1 the right), k (the rider's size), shoulder, rest (where the hand is
    // between sips), pocket, mouth, lift (0 to 1), eyes (first person), upper, fore (bone lengths), dt, away (where a smoke points at rest) }.
    pose(o) {
      const { s, k: size = 1, shoulder, mouth, eyes = false, dt = 0 } = o, S = SHAPE[cur.shape], g = GRIP[S.grip], left = clamp(cur.left ?? 1), lift = clamp(o.lift || 0) * smooth(k * 1.6 - 0.6);
      sip = lift > 0.97 ? sip + dt : 0;
      const travel = smooth(lift / 0.86), turn = smooth((lift - 0.3) / 0.7), out$ = smooth(k), up = o.upper ?? 0.31 * size, fo = o.fore ?? 0.34 * size;
      // Swallowing: the drink rocks a little with each one.
      const gulp = sip > 0 && cur.what !== 'smoke' ? 0.07 * Math.sin(Math.min(1, sip * 4) * sip * 8.4) : 0;
      const drink = !SMOKING[cur.shape], lips = b$.copy(mouth), rest = a$.copy(o.rest);
      if (eyes) { lips.z += (S.lead ?? 0.075) * size; lips.y += (S.lead ? 0.012 : -0.035) * size; if (o.tip) lips.sub(o.eye).applyAxisAngle(ACROSS, -o.tip).add(o.eye); }      // tip: how far up you are looking; your lips go with your eyes
      if (o.pocket) rest.lerp(o.pocket, 1 - out$);
      out.back = lift * (cur.what === 'beer' || cur.what === 'coffee' ? (cur.shape === 'iced' ? -0.1 : 0.1 + 0.3 * (1 - left)) : cur.what === 'smoke' ? 0.03 : -0.03);
      if (drink) { const [a, b] = eyes ? S.pov : S.tip, t = (a + (b - a) * (1 - left)) * turn + gulp; u$.set(s * 0.1 * (1 - turn), Math.cos(t), -Math.sin(t)).normalize(); }
      else {                                               // a smoke: up and out of the way at rest, straight out from the lips there
        c$.set(...(o.away ?? [0.5, 0.62, 0.6])); c$.x *= s; c$.normalize();
        u$.set(eyes ? -s * 0.12 : s * 0.04, eyes ? 0.3 : cur.shape === 'pipe' ? 0 : 0.05, 1).normalize();
        u$.lerp(c$, 1 - turn).normalize();
      }
      if (eyes && o.tip) u$.applyAxisAngle(ACROSS, -o.tip);
      // The arm and the hand settle on each other: the hand's fingers go on from the forearm, square to what it holds.
      out.at.copy(rest);
      for (let i = 0; i < 3; i++) {
        out.wrist.copy(out.at).addScaledVector(out.z, i ? -0.05 * size : 0);
        f$.set(s * (0.25 + 0.85 * travel), -0.5 - 0.35 * travel, -0.7 + 1.0 * travel);
        out.elbow.copy(joint(shoulder, out.wrist, up, fo, f$));
        f$.copy(out.wrist).sub(out.elbow).normalize();
        if (!i && o.along) f$.copy(o.along);
        out.z.copy(f$).addScaledVector(u$, -f$.dot(u$));
        if (out.z.lengthSq() < 0.02) out.z.add(x$.set(-s * 0.3, 0.1, 0.1)).addScaledVector(u$, -out.z.dot(u$));
        out.z.normalize();
        // Worked as a right hand, x the thumb's side; the left is its mirror.
        if (drink) { out.x.copy(u$); out.y.crossVectors(out.z, out.x); if (s > 0) out.y.negate(); }
        else { out.y.copy(u$); out.x.crossVectors(out.y, out.z); if (s > 0) out.x.negate(); }
        // From the hand to the end that goes to the lips.
        if (S.grip === 'wrap') c$.copy(out.y).multiplyScalar(-(S.r + 0.0135 * size)).addScaledVector(out.z, 0.03 * size).addScaledVector(u$, (S.up ?? 0) * size);
        else if (S.grip === 'nip') c$.copy(out.y).multiplyScalar(-0.03 * size).addScaledVector(out.z, 0.052 * size).addScaledVector(out.x, S.top * 0.75);
        else c$.copy(out.x).multiplyScalar(g.at[0] * size).addScaledVector(out.y, g.at[1] * size).addScaledVector(out.z, g.at[2] * size);
        if (drink) { x$.set(1, 0, 0).addScaledVector(u$, -u$.x).normalize(); z$.crossVectors(x$, u$); }
        else { y$.set(0, 1, 0).addScaledVector(u$, -u$.y).normalize(); x$.crossVectors(y$, u$); z$.copy(u$); }
        y$.copy(c$); if (drink) y$.addScaledVector(u$, S.top).addScaledVector(z$, -S.lip);
        // Up to the lips by a curve, out and round, not through the chest.
        out.at.copy(lips).sub(y$).lerp(rest, 1 - travel);
        const arc = Math.sin(Math.PI * travel);
        out.at.x += s * 0.05 * arc * size; out.at.z += 0.06 * arc * size;
      }
      out.wrist.copy(out.at).addScaledVector(out.z, -0.05 * size);
      f$.set(s * (0.25 + 0.85 * travel), -0.5 - 0.35 * travel, -0.7 + 1.0 * travel);
      out.elbow.copy(joint(shoulder, out.wrist, up, fo, f$));
      out.curl = S.grip === 'wrap' ? clamp(0.95 - S.r * 9, 0.42, 0.9) : S.grip === 'nip' ? 0.4 : g.curl; out.thumb = g?.thumb ?? (S.grip === 'nip' ? 0.65 : 0.55);
      // The thing itself.
      if (drink) y$.copy(u$); else { y$.set(0, 1, 0).addScaledVector(u$, -u$.y).normalize(); }
      if (!drink) x$.crossVectors(y$, z$);
      mesh.matrix.makeBasis(x$, y$, z$).setPosition(c$.add(out.at));
      mesh.matrix.scale(b$.setScalar(Math.max(0.001, smooth(k * 3))));
      mesh.matrixWorldNeedsUpdate = true;
      mesh.geometry = look(cur.shape, cur.K, cur.id, left);
      mesh.visible = k > 0.02;
      const glow = smooth((lift - 0.9) * 10), vape = !!cur.K.vape;
      ember.visible = !drink && cur.lit !== false || (vape && glow > 0.1);
      if (vape) { ember.geometry = COAL; ember.scale.set(0.35, 0.4, 0.35); ember.position.set(0, cur.shape === 'box' ? 0.006 : cur.shape === 'slab' ? -0.042 : -0.024, cur.shape === 'box' ? 0.0075 : cur.shape === 'slab' ? 0.007 : 0.0045); ember.rotation.x = Math.PI / 2; ember.material.color.set(0x7dd3fc); }
      else if (ember.visible) {
        const pipe = cur.shape === 'pipe';
        ember.geometry = pipe ? COAL : EMBER; ember.rotation.x = 0;
        ember.position.set(0, pipe ? 0.0155 : 0, lit(cur.shape, left, cur.K.long) - (pipe ? 0 : 0.001)); ember.scale.setScalar((cur.K.weed && !pipe ? 1.25 : 1) * (1 + 0.18 * glow));
        ember.material.color.copy(DULL).lerp(HOT, glow * (0.85 + 0.15 * Math.sin(sip * 23)) + 0.12);
      }
      return out;
    },
    // Whether it is alight yet (a smoke just out of the pack is not).
    set lit(v) { if (cur) cur.lit = v; },
    // The lit end, in the holder's own space.
    tip(v = V(0, 0, 0)) { return v.set(0, cur.shape === 'pipe' ? 0.02 : 0, SMOKING[cur.shape] ? lit(cur.shape, cur.left ?? 1, cur.K.long) + 0.004 : 0).applyMatrix4(mesh.matrix); },
    // The top of a drink, for the hand that opens it.
    top(v = V(0, 0, 0)) { return v.set(0, SHAPE[cur.shape].top ?? 0, 0).applyMatrix4(mesh.matrix); },
  };
  return H;
}

// A hand (makeHand in riderMesh.js) laid where pose() says. s: 1 the left, whose axes are the right one's mirrored.
export function layHand(fist, o) {
  fist.matrix.makeBasis(o.x, o.y, o.z).setPosition(o.at);
  fist.matrixWorldNeedsUpdate = true;
  const { near, far, thumb } = fist.userData, t = o.thumb ?? o.curl;
  near.rotation.x = 0.1 + 1.25 * o.curl; far.rotation.x = 0.15 + 1.5 * (o.ends ?? o.curl);
  const over = o.over ?? 0;                          // the thumb laid across, over what is held (the kendama's grips)
  thumb.rotation.set(0.25 + 0.5 * t + 0.3 * over, 0.55 - 0.85 * t - 0.15 * over, 0);
}

// What the save has open, as makeHeld's want() likes it. state.now is the kind of each.
const LEFT = { beer: 'can', smoke: 'cig', snack: 'bite', coffee: 'cup' }, HOUSE = { beer: HOUSE_BEER, smoke: HOUSE_SMOKE, snack: 'clif', coffee: 'dunkin' };
export const openAs = (state, what) => ({ what, id: state.now?.[what] && (what === 'beer' ? BEERS : what === 'smoke' ? SMOKES : what === 'snack' ? SNACKS : COFFEES)[state.now[what]] ? state.now[what] : HOUSE[what], left: state[LEFT[what]] || 0 });
export { sipsOf };

// A hand that has something else to do (on the bars, the paddle, the bar of a glider) and leaves it for a sip or a drag: into the pocket
// or the bag for it (o.pocket), up, and back. step(item, dt, o): item as want() has it, or null; o as pose() has it, but rest is where
// the hand belongs. Returns null while there is nothing to do, else { at, x, y, z, wrist, elbow, ..., raise }: raise 0 to 1 is how far
// the hand has left its own place; a lit smoke rides between the fingers there at 0.
export function makeSide(parent) {
  const held = makeHeld(parent), rest = V(0, 0, 0), pocket = V(0, 0, 0), hint = V(0, 0, 0);
  let e = 0;
  return {
    held,
    step(item, dt, o) {
      held.want(item, dt);
      e = clamp(e + (held.what ? dt : -dt) / 0.18);
      if (!held.what && e <= 0) return null;
      const u = smooth(e), out = held.out;
      pocket.copy(o.rest).lerp(o.pocket, u);
      if (!held.what) {                                      // put away: the hand on its way back
        out.at.copy(pocket); out.wrist.copy(pocket);
        out.elbow.copy(joint(o.shoulder, out.wrist, o.upper, o.fore, hint.set(o.s * 0.6, -0.6, -0.5)));
        out.raise = u; out.back = 0;
        return out;
      }
      rest.copy(o.rest);
      if (!held.smoking) rest.lerp(hint.copy(o.pocket).lerp(o.mouth, 0.4), u);   // nothing goes back to the bars with a can in it
      held.pose({ ...o, rest, pocket, lift: o.lift, dt });
      out.raise = held.smoking ? Math.max(smooth((o.lift || 0) * 6), Math.min(u, smooth((1 - held.k) * 3))) : u;
      return out;
    },
  };
}
// The same with an arm of its own, for the plain figures (a boat's paddler, a glider's pilot, your other hand at paintball). While
// `up` is true their own arm on that side should be hidden.
export function makeSipArm(parent, { s, k = 1, sleeve = 0x3c4246, skin = 0xe0b090, upper = 0.31 * k, fore = 0.34 * k }) {
  const mat = c => new THREE.MeshLambertMaterial({ color: c }), side = makeSide(parent), hand = mat(skin);
  const bones = makeArmParts(parent, { skin: hand, cloth: mat(sleeve), shadow: true }), fist = makeOwnHand(k, hand, hand), parts = [...bones.all, fist], d = V(0, 0, 0);
  parent.add(fist);
  const arm = {
    held: side.held, up: false,
    step(item, dt, o) {
      const p = { s, k, upper, fore, ...o }, out = side.step(item, dt, p);
      arm.up = !!out && out.raise > 0.02;
      for (const m of parts) m.visible = arm.up;
      if (!arm.up) return out;
      if (out.raise < 1) { out.wrist.lerp(o.rest, 1 - out.raise); out.elbow.copy(joint(o.shoulder, out.wrist, upper, fore, d.set(s * 0.6, -0.8, -0.3))); }
      bones.lay(o.shoulder, out.elbow, out.wrist, out.x); layHand(fist, out);
      return out;
    },
    remove() { for (const m of [...parts, side.held.mesh]) m.removeFromParent(); },
  };
  for (const m of parts) m.visible = false;
  return arm;
}

// A lighter for the other hand: a body in the fist and a flame that wavers. One each for whoever lights up.
export function makeLighter(parent) {
  const g = new THREE.Group(), body = new THREE.Mesh(merge([[box(0.022, 0.058, 0.011), 0xd9362b, 0, -0.01], [box(0.021, 0.013, 0.0105), TIN, 0, 0.026], [cyl(0.0045, 0.0045, 0.008, 8).rotateZ(Math.PI / 2), 0x3b3f45, 0, 0.032, 0.002]]), PAINT);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.0052, 0.026, 7).translate(0, 0.013, 0), new THREE.MeshBasicMaterial({ color: 0xffc04d, transparent: true, opacity: 0.9, depthWrite: false }));
  flame.position.y = 0.033; g.add(body, flame); g.visible = false; parent.add(g);
  let t = 0;
  return { group: g, show(at, on, dt) { g.visible = !!at; if (!at) return; t += dt; g.position.copy(at); flame.visible = on; flame.scale.set(1 + 0.12 * Math.sin(t * 31), 1 + 0.22 * Math.sin(t * 23) * Math.sin(t * 7), 1); } };
}
