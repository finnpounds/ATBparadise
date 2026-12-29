// How the bridges that raise and lower look (rules in drawbridges.js), whole, from bank to bank: the deck on its piers, the span that moves (straight
// up between two towers, round on a pier, two leaves tipping up, or one under balance beams), striped barriers, red lights that flash, the keeper's
// cabin, and the boats that come through. Each still part is one mesh, and each moving one another.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { hullGeo } from './boating.js';
import { MIRROR } from './looks.js';
import * as world from './world.js';
import { DRAWS, VESSELS } from './drawbridges.js';

const UP = new THREE.Vector3(0, 1, 0), SEEN = 900;
const ease = k => k * k * (3 - 2 * k);
const GEAR = 0x5b6066, CREAM = 0xf2efe6;
// Each kind's colours: its steel or timber, its rails, and what its approaches are laid with.
const LOOKS = { lift: [0x2f6f73, CREAM, 0], swing: [0xd9a13b, CREAM, 0], bascule: [0xc0452f, 0xc0452f, 1], dutch: [CREAM, CREAM, 0] };
const PLANKS = [0xc2a878, 0xb59a6a, 0xcdb58a];

// Things put together from boxes and rods in a group.
function kit(to) {
  const mesh = (geo, color, g) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, flatShading: true })); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  return {
    box: (w, h, d, color, x, y, z, g = to) => { const m = mesh(new THREE.BoxGeometry(w, h, d), color, g); m.position.set(x, y, z); return m; },
    rod: (p, q, r, color, g = to, sides = 6, r2 = r) => {
      const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), m = mesh(new THREE.CylinderGeometry(r2, r, a.distanceTo(b), sides), color, g);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(UP, b.sub(a).normalize());
      return m;
    },
    mesh,
  };
}

function build(D) {
  const { br, u0, u1, kind, span } = D, W = br.w, L = br.len, half = W / 2, [STEEL, RAIL, road] = LOOKS[kind], sin = Math.sin(br.heading), cos = Math.cos(br.heading);
  const g = new THREE.Group(), base = new THREE.Group(), { box, rod } = kit(base), grade = (br.yb - br.ya) / L;
  const down = (u, v = 0) => Math.min(26, Math.max(0.8, br.ya + grade * u - world.bedAt(br.a[0] + sin * u + cos * v, br.a[1] + cos * u - sin * v) + 0.8));   // deck to the bed
  // A length of deck with its beams and rails, from a to b.
  const deck = (a, b, to, ox = 0, sides = [-1, 1]) => {
    const n = Math.max(1, Math.round((b - a) / 0.9)), bays = Math.max(1, Math.round((b - a) / 3.5)), at = kit(to);
    if (road) at.box(W + 0.3, 0.3, b - a, 0x4b4f54, 0, -0.15, (a + b) / 2 - ox);
    else for (let i = 0; i < n; i++) at.box(W, 0.08, (b - a) / n - 0.05, PLANKS[i * 7 % 3], 0, -0.04, a + (i + 0.5) * (b - a) / n - ox);
    for (const sd of sides) {
      at.box(0.2, road ? 0.6 : 0.34, b - a, road ? STEEL : 0x7a6244, sd * (half - 0.3), road ? -0.55 : -0.26, (a + b) / 2 - ox);
      const lo = to === base ? Math.max(a, br.sides?.[sd][0] ?? a) : a, hi = to === base ? Math.min(b, br.sides?.[sd][1] ?? b) : b, m = Math.max(1, Math.round(bays * (hi - lo) / (b - a)));      // left out where a way comes on from the side (centers.js)
      for (const h of [1.05, 0.55]) at.box(0.07, 0.07, hi - lo, RAIL, sd * (half + 0.02), h, (lo + hi) / 2 - ox);
      for (let i = 0; i <= m; i++) at.box(0.12, 1.2, 0.12, RAIL, sd * (half + 0.02), 0.55, Math.min(hi - 0.07, Math.max(lo + 0.07, lo + (hi - lo) * i / m)) - ox);
    }
  };
  deck(0, u0 - 0.03, base); deck(u1 + 0.03, L, base);
  // Piers under the approaches, and a stout one of stone each side of the span.
  for (const [a, b] of [[0, u0 - 3], [u1 + 3, L]]) for (let n = Math.max(1, Math.round((b - a) / (road ? 14 : 8))), i = 0; i <= n; i++) {
    const u = a + (b - a) * i / n;
    for (const sd of [-1, 1]) box(road ? 0.7 : 0.3, down(u, sd * half), road ? 0.7 : 0.3, road ? 0x8c8e89 : 0x6b563c, sd * (half - 0.4), -down(u, sd * half) / 2 - 0.3, u);
    box(W, 0.26, 0.3, road ? 0x8c8e89 : 0x6b563c, 0, -0.55, u);
  }
  const PIER = 0x9a9c97, pier = (u, d = 2.2) => { const h = down(u); box(W + 2.4, h, d, PIER, 0, -h / 2 - 0.35, u); box(W + 2.8, 0.3, d + 0.4, 0xb4b6b0, 0, -0.5, u); };
  pier(u0 - 1.2); pier(u1 + 1.2);

  const parts = [];                                             // what moves: [group, set(k)] with k 0 shut to 1 open
  const moving = (x, y, z, set) => { const m = new THREE.Group(); m.position.set(x, y, z); g.add(m); parts.push([m, set]); return m; };
  if (kind === 'lift') {
    const H = 14, RISE = 10;
    for (const u of [u0 - 0.9, u1 + 0.9]) {
      const out = u < D.u0 ? -1 : 1;
      for (const sd of [-1, 1]) {
        const x = sd * (half + 0.75);
        for (const e of [-0.6, 0.6]) box(0.3, H + 1, 0.3, STEEL, x, H / 2 - 0.5, u + e);
        for (let y = 0.4; y < H - 1; y += 2.6) for (const k of [-1, 1]) rod([x, y, u - 0.6 * k], [x, y + 2.6, u + 0.6 * k], 0.05, STEEL, base, 4);
        rod([x - 0.16, H + 0.35, u], [x + 0.16, H + 0.35, u], 0.75, GEAR, base, 16);       // the sheave its cables run over
      }
      for (const y of [6.2, H]) box(W + 2, 0.4, 1.5, STEEL, 0, y, u);
      box(W + 2.2, 0.16, 1.9, CREAM, 0, H + 1.2, u);
      const weight = moving(0, H - 1.6, u + out * 0.95, (m, k) => { m.position.y = H - 1.6 - RISE * k; });   // the counterweight comes down as the span goes up
      kit(weight).box(W + 0.4, 2, 0.7, PIER, 0, 0, 0);
      bakeFlat(weight);
      for (const sd of [-1, 1]) for (const [z, down] of [[-out * 0.65, false], [out * 0.95, true]]) {   // and the cables pay out on one side and in on the other
        const c = moving(sd * (half + (down ? 0.1 : 0.4)), H + 0.4, u + z, (m, k) => { m.scale.y = down ? 1.1 + RISE * k : H + 0.2 - RISE * k; });
        kit(c).box(0.06, 1, 0.06, 0x3a3f46, 0, -0.5, 0);
      }
    }
    const s = moving(0, 0, (u0 + u1) / 2, (m, k) => { m.position.y = grade * (u0 + u1) / 2 + RISE * k; }), at = kit(s);
    deck(-span / 2, span / 2, s);
    for (const sd of [-1, 1]) {                                 // a truss down each side of it
      const x = sd * (half + 0.2), n = 4, bay = span / n;
      at.box(0.2, 0.24, span - bay, STEEL, x, 2.5, 0); at.box(0.2, 0.3, span, STEEL, x, -0.1, 0);
      for (let i = 0; i <= n; i++) { const z = -span / 2 + i * bay; if (i && i < n) at.rod([x, 0, z], [x, 2.5, z], 0.07, STEEL, s, 4); if (i < n) at.rod([x, i % 2 ? 2.5 : 0, z], [x, i % 2 ? 0 : 2.5, z + bay], 0.08, STEEL, s, 4); }
    }
    bakeFlat(s);
  } else if (kind === 'swing') {
    const mid = (u0 + u1) / 2, h = down(mid);
    rod([0, -h, mid], [0, -0.9, mid], 2.5, PIER, base, 16); rod([0, -0.9, mid], [0, -0.55, mid], 2.1, GEAR, base, 20);   // the round pier, and the ring it turns on
    for (const e of [-1, 1]) for (const v of [-1.6, 1.6]) rod([v, -h, mid + e * 4.4], [v, -1.2, mid + e * 4.4], 0.2, 0x6b563c, base, 6);
    const s = moving(0, grade * mid, mid, (m, k) => { m.rotation.y = k * Math.PI / 2; }), at = kit(s), T = 6;
    deck(-span / 2, span / 2, s);
    for (const sd of [-1, 1]) {
      const x = sd * (half + 0.2);
      at.box(0.22, 0.36, span, STEEL, x, -0.1, 0);
      at.rod([x, 0, -1.3], [x * 0.8, T, 0], 0.13, STEEL, s); at.rod([x, 0, 1.3], [x * 0.8, T, 0], 0.13, STEEL, s);
      for (const z of [4, 8, span / 2 - 0.4]) for (const e of [-1, 1]) at.rod([x, 0.1, e * z], [x * 0.8, T, 0], 0.045, STEEL, s, 4);   // stays from the head of the frame out along it
    }
    at.box(W + 0.6, 0.3, 0.4, STEEL, 0, T, 0);
    bakeFlat(s);
  } else if (kind === 'bascule') {
    const T = 26, WALK = 21, near = [u0 - 2.4, u1 + 2.4];
    for (const u of near) {
      const h = down(u);
      for (const sd of [-1, 1]) { box(1.2, T + h, 1.6, STEEL, sd * (half + 1), (T - h) / 2, u); box(1.6, 0.6, 2, 0x8f3021, sd * (half + 1), T + 0.3, u); rod([sd * (half + 1), T + 0.6, u], [sd * (half + 1), T + 3, u], 0.7, 0x8f3021, base, 4, 0.02); }
      for (const y of [T - 1, T * 0.5]) box(W + 3.2, 1.2, 1.2, STEEL, 0, y, u);
    }
    for (const sd of [-1, 1]) {                                 // the high walk between the towers, clear of the tallest mast
      box(0.3, 0.3, near[1] - near[0], STEEL, sd * (half + 0.5), WALK + 2, (u0 + u1) / 2); box(0.3, 0.3, near[1] - near[0], STEEL, sd * (half + 0.5), WALK, (u0 + u1) / 2);
      for (let u = near[0], k = 0; u < near[1] - 1; u += 3.6, k++) rod([sd * (half + 0.5), WALK + (k % 2) * 2, u], [sd * (half + 0.5), WALK + 2 - (k % 2) * 2, Math.min(near[1], u + 3.6)], 0.07, STEEL, base, 4);
      for (const [t, e] of [[near[0], 0], [near[1], L]]) {      // the cables, from each tower's head down to the bank, and their hangers
        const y = u => 1.4 + (T - 2.4) * (Math.abs(u - e) / Math.abs(t - e)) ** 1.6, n = 10, at = i => e + (t - e) * i / n;
        for (let i = 0; i < n; i++) rod([sd * (half + 0.9), y(at(i)), at(i)], [sd * (half + 0.9), y(at(i + 1)), at(i + 1)], 0.13, STEEL, base, 5);
        for (let i = 2; i < n; i++) rod([sd * (half + 0.9), 0, at(i)], [sd * (half + 0.9), y(at(i)), at(i)], 0.04, STEEL, base, 3);
      }
    }
    box(W + 1.2, 0.2, near[1] - near[0], 0x8f3021, 0, WALK - 0.2, (u0 + u1) / 2);
    for (const [u, e] of [[u0, 1], [u1, -1]]) {
      const s = moving(0, grade * u, u, (m, k) => { m.rotation.x = -e * k * 1.3; });
      deck(e > 0 ? 0 : -span / 2 + 0.03, e > 0 ? span / 2 - 0.03 : 0, s);
      for (const sd of [-1, 1]) kit(s).box(0.35, 0.9, span / 2 - 0.5, STEEL, sd * (half - 0.6), -0.75, e * span / 4);
      bakeFlat(s);
    }
  } else {                                                      // dutch
    const H = 8.4, OUT = span * 0.72;
    for (const sd of [-1, 1]) { rod([sd * (half + 0.75), -0.4, u0 - 0.7], [sd * (half + 0.55), H, u0 - 0.5], 0.24, STEEL, base, 6, 0.18); rod([sd * (half + 0.75), 0.1, u0 - 3.6], [sd * (half + 0.6), H * 0.75, u0 - 0.6], 0.13, STEEL); }
    box(W + 1.6, 0.4, 0.4, STEEL, 0, H - 0.1, u0 - 0.5); box(W + 1.4, 0.22, 0.25, STEEL, 0, H - 1.5, u0 - 0.52);
    const tip = k => -k * 1.32;
    const beam = moving(0, H + 0.2, u0 - 0.5, (m, k) => { m.rotation.x = tip(k); }), at = kit(beam);   // the balance, tipping back as the leaf comes up
    for (const sd of [-1, 1]) { at.rod([sd * (half + 0.3), 0, OUT + 0.4], [sd * (half + 0.3), 0, -4.6], 0.12, STEEL, beam, 6, 0.2); }
    for (const z of [OUT, OUT * 0.5]) at.box(W + 0.6, 0.18, 0.18, STEEL, 0, 0, z);
    at.box(W + 0.9, 1.1, 1.5, 0xb4372f, 0, -0.1, -4.4);
    const s = moving(0, grade * u0, u0, (m, k) => { m.rotation.x = tip(k); });
    deck(0, span, s);
    for (const sd of [-1, 1]) {
      kit(s).box(0.22, 0.5, span, STEEL, sd * (half - 0.3), -0.45, span / 2);
      const c = moving(sd * (half + 0.3), 0, 0, (m, k) => { m.position.set(sd * (half + 0.3), grade * u0 - Math.sin(tip(k)) * OUT, u0 - 0.25 + Math.cos(tip(k)) * OUT); });   // the rods between the two
      kit(c).box(0.07, H + 0.2, 0.07, 0x3a3f46, 0, (H + 0.2) / 2, 0);
    }
    bakeFlat(s); bakeFlat(beam);
  }

  // The keeper's cabin, on a stage beside the pier, with a window over the water.
  {
    const u = u0 - (kind === 'bascule' ? 7 : 4.6), x = -(half + 2.1), h = down(u, x);
    box(3, 0.22, 3.2, 0x7a6244, x, -0.1, u);
    for (const a of [-1.2, 1.2]) for (const b of [-1.3, 1.3]) box(0.24, h, 0.24, 0x6b563c, x + a, -h / 2 - 0.2, u + b);
    box(2.2, 2.3, 2.4, kind === 'dutch' ? 0x3f7f86 : CREAM, x, 1.15, u); box(2.8, 0.18, 3, 0x7d2f24, x, 2.4, u); box(1.8, 0.4, 2, 0x7d2f24, x, 2.65, u);
    box(0.06, 0.8, 1.5, 0x32444e, x - 1.1, 1.45, u); box(1.4, 0.8, 0.06, 0x32444e, x, 1.45, u + 1.2); box(0.06, 1.8, 0.8, 0x5b3a28, x + 1.1, 0.95, u - 0.4);
    rod([x + 0.7, 2.6, u - 0.6], [x + 0.7, 3.7, u - 0.6], 0.09, GEAR);
    rod([x + 1.3, 2.3, u + 1.4], [x + 1.3, 1.95, u + 1.4], 0.2, 0xc9a13b, base, 10, 0.09);   // the bell under its eave
  }
  if (D.crank) {                                                // one worked by hand: a cast wheel on a post at the rail, with its handle
    const u = D.gates[0] - 1.6, x = -(half + 0.12);
    box(0.3, 1.15, 0.36, GEAR, x, 0.55, u); rod([x, 1.15, u], [x + 0.34, 1.15, u], 0.05, GEAR);
    for (let i = 0; i < 12; i++) { const p = k => [x + 0.32, 1.15 + 0.36 * Math.sin(k * Math.PI / 6), u + 0.36 * Math.cos(k * Math.PI / 6)]; rod(p(i), p(i + 1), 0.035, 0xb4372f, base, 5); if (i % 3 === 0) rod([x + 0.32, 1.15, u], p(i), 0.025, 0xb4372f, base, 4); }
    rod([x + 0.32, 1.51, u], [x + 0.52, 1.51, u], 0.035, 0x5b3a28);
  }
  bakeFlat(base);
  g.add(base);

  // The barriers: a striped arm on a post at each side, and a pair of lamps that flash by turns over the road.
  const arms = [], lamps = [[], []];
  D.gates.forEach((u, i) => {
    const post = new THREE.Group(), at = kit(post), arm = new THREE.Group(), sd = i ? -1 : 1, x = sd * (half + 0.35), y = grade * u;
    at.box(0.3, 1.25, 0.4, 0xf2efe6, x, 0.6, 0); at.box(0.14, 3, 0.14, 0x3a3f46, x + sd * 0.35, 1.5, 0); at.box(1.1, 0.5, 0.12, 0x22262b, x, 2.85, 0);
    post.position.set(0, y, u); g.add(bakeFlat(post));
    for (let k = 0, n = Math.ceil((W + 0.3) / 0.7); k < n; k++) kit(arm).box((W + 0.3) / n, 0.13, 0.07, k % 2 ? 0xc62f2f : CREAM, -sd * (k + 0.5) * (W + 0.3) / n, 0, 0);
    kit(arm).box(0.5, 0.3, 0.16, GEAR, sd * 0.3, 0, 0);
    arm.position.set(x, y + 1.05, u); g.add(bakeFlat(arm)); arms.push([arm, sd]);
    [0, 1].forEach(k => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 12), new THREE.MeshBasicMaterial({ color: 0x4a1512 }));
      l.rotation.x = Math.PI / 2; l.position.set(x + (k ? 0.28 : -0.28), y + 2.85, u); g.add(l); lamps[k].push(l.material);
    });
  });

  g.position.set(br.a[0], br.ya, br.a[1]);
  g.rotation.y = br.heading;                                    // built level: `grade` puts each part at its height, a few cm in all
  if (Math.abs(grade) > 0.0005) base.rotation.x = -Math.atan(grade);
  return { D, g, parts, arms, lamps, was: -1, gate: -1 };
}

// The boats, bow at +z, the waterline at 0.
export function vessel(kind, n = 0) {
  const g = new THREE.Group(), { box, rod, mesh } = kit(g), { len, tall } = VESSELS[kind], beam = len * (kind === 'tug' ? 0.4 : 0.27), deep = kind === 'schooner' ? 2.6 : kind === 'tug' ? 2.2 : 1.6;
  const colour = kind === 'tug' ? 0xb4372f : kind === 'schooner' ? (n % 2 ? 0x2f5d4a : 0x24384a) : 0x35566e, WOOD = 0x9a7a52, SAIL = kind === 'schooner' ? 0xc98a5a : 0xf3ecd8;
  const hull = new THREE.Mesh(hullGeo(len, beam, deep, len * 0.03), new THREE.MeshLambertMaterial({ color: colour, flatShading: true, side: THREE.DoubleSide }));
  hull.castShadow = true; hull.position.y = 0.1; g.add(hull);
  const top = 0.1 + deep * 0.62, wide = z => beam * Math.sqrt(Math.max(0, 1 - Math.abs(z / len * 2) ** 2.2));
  for (let z = -len / 2 + 0.5; z < len / 2 - 0.2; z += 0.5) box(wide(z) * 0.97, 0.06, 0.52, WOOD, 0, top - 0.1, z);     // her deck
  const flat3 = (...p) => { const t = new THREE.BufferGeometry(), v = p.length === 3 ? p : [p[0], p[1], p[2], p[0], p[2], p[3]]; t.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); t.computeVertexNormals();
    const m = new THREE.Mesh(t, new THREE.MeshLambertMaterial({ color: SAIL, side: THREE.DoubleSide })); m.castShadow = true; g.add(m); };
  const hand = (x, z, shirt) => { box(0.36, 0.55, 0.24, shirt, x, top + 1.05, z); box(0.3, 0.75, 0.22, 0x3a3f46, x, top + 0.4, z); mesh(new THREE.SphereGeometry(0.13, 8, 6), 0xd9a27c, g).position.set(x, top + 1.5, z); box(0.27, 0.1, 0.27, 0xf2efe6, x, top + 1.62, z); };
  if (kind === 'tug') {
    box(1.9, 1.9, 2.2, CREAM, 0, top + 0.9, 0.9); box(2.2, 0.14, 2.6, 0xb4372f, 0, top + 1.95, 0.9); box(1.92, 0.6, 1.9, 0x32444e, 0, top + 1.3, 0.96);
    box(1.6, 0.8, 1.8, 0x6b563c, 0, top + 0.35, -1.2); rod([0, top + 0.5, -0.9], [0, top + 3, -0.9], 0.36, 0x22262b, g, 10); rod([0, top + 2.2, -0.9], [0, top + 2.6, -0.9], 0.39, 0xd9a13b, g, 10);
    rod([0, top + 1.9, 0.4], [0, tall, 0.4], 0.05, CREAM);
    for (const z of [-2.4, -1, 0.6, 2]) for (const s of [-1, 1]) { const m = mesh(new THREE.TorusGeometry(0.3, 0.12, 6, 10), 0x22262b, g); m.position.set(s * wide(z) / 2, top - 0.35, z); m.rotation.y = Math.PI / 2; }
    hand(0.5, -2.4, 0xd9a13b);
  } else {
    const big = kind === 'schooner', masts = big ? [[len * 0.14, tall - 1.6, 0.36], [-len * 0.13, tall, 0.4]] : [[len * 0.1, tall, 0.42], [-len * 0.33, tall * 0.62, 0.2]];
    for (const [z, h, out] of masts) {
      rod([0, 0, z], [0, h, z], big ? 0.17 : 0.09, WOOD, g, 7, 0.05);
      const foot = len * out * 0.62, y = top + 1.1, peak = h - (big ? 2.6 : 0.4);
      rod([0, y, z], [0.5, y, z - foot], 0.07, WOOD);
      if (big) { rod([0, peak - 1.2, z], [0.35, peak + 0.9, z - foot * 0.7], 0.06, WOOD); flat3([0, y + 0.1, z - 0.15], [0.5, y + 0.1, z - foot], [0.35, peak + 0.8, z - foot * 0.7], [0, peak - 1.3, z - 0.15]); }
      else flat3([0, y + 0.1, z - 0.1], [0.5, y + 0.1, z - foot], [0, peak, z - 0.1]);
    }
    const bow = len / 2, [fz, fh] = masts[0];
    rod([0, top, bow - 1.2], [0, top + 0.7, bow + (big ? 2.6 : 0.8)], 0.08, WOOD);
    flat3([0, top + 0.6, bow + (big ? 2.3 : 0.5)], [0.4, top + 0.7, fz + 0.5], [0, fh * 0.84, fz + 0.1]);
    box(big ? 2 : 1.3, 0.6, len * 0.16, CREAM, 0, top + 0.25, -len * 0.02);
    if (big) { box(1.6, 0.5, 1.6, 0x6b563c, 0, top + 0.2, len * 0.28); for (let i = 0; i < 3; i++) box(0.8, 0.35, 0.6, [0x2f6f73, 0xd9a13b, 0xb4372f][i], (i - 1) * 0.85, top + 0.15, -len * 0.27); }
    hand(0.35, -len * 0.4, n % 2 ? 0x2f6f73 : 0xd9a13b);
  }
  return bakeFlat(g);
}

// The boats put away while a scene has one of its own out there (bigringMoments2.js), and out again.
export const BOATS = { list: [], away: false, hide(on) { BOATS.away = on; if (on) for (const g of BOATS.list) g.visible = false; } };
export function createDrawbridgeMesh(scene) {
  const all = DRAWS.map(build), boats = DRAWS.map(D => D.fleet.map((b, i) => vessel(D.boat, i)));
  const still = o => { o.updateMatrix(); o.matrixAutoUpdate = false; };
  for (const B of all) { B.g.traverse(o => o.layers.enable(MIRROR)); B.g.traverse(o => { if (!B.parts.some(([m]) => m === o) && !B.arms.some(([a]) => a === o)) still(o); }); scene.add(B.g); }
  BOATS.list = boats.flat();
  for (const g of boats.flat()) { g.traverse(o => o.layers.enable(MIRROR)); g.visible = false; scene.add(g); }
  return {
    // now: seconds; (x, z): where you are; blow: the wind, m/s.
    frame(now, x, z, blow = 0) {
      all.forEach((B, k) => {
        const { D } = B, far = Math.hypot(D.x - x, D.z - z);
        if (B.was !== D.rise) { for (const [m, set] of B.parts) set(m, ease(D.rise)); B.was = D.rise; }
        if (B.gate !== D.gate) { for (const [a, sd] of B.arms) a.rotation.z = -sd * (1 - ease(D.gate)) * 1.4; B.gate = D.gate; }
        const lit = D.phase !== 'rest' || D.stuck === 'open', beat = Math.floor(now * 2.2) % 2;
        if (far < SEEN) B.lamps.forEach((list, i) => { for (const m of list) m.color.setHex(lit && beat === i ? 0xff3b28 : 0x4a1512); });
        D.fleet.forEach((b, i) => {
          const g = boats[k][i], [bx, bz] = D.at(b.s);
          g.visible = !BOATS.away && Math.hypot(bx - x, bz - z) < SEEN;
          if (!g.visible) return;
          g.position.set(bx, (D.piece?.y ?? 0) + 0.04 * Math.sin(now * 0.9 + i * 2), bz);
          g.rotation.set(0.012 * Math.sin(now * 0.8 + i), b.heading, 0.02 * Math.sin(now * 0.65 + i) + Math.min(0.05, blow * 0.006), 'YXZ');
        });
      });
    },
  };
}
