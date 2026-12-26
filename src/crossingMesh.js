// How the bridges over the gaps look (places in crossings.js, rules in world.js layCrossings): a rope bridge on posts, two felled trunks with slats
// across, a trestle on timber legs down to the gully's floor, a steel hanging bridge between towers, a bowed timber one. A broken one has a hole
// in its deck, a side hanging loose and boards across its ends; mended (trailwork.js), its planks go down one by one. Each is one mesh, its
// planks one more, and what is only there whole or only there broken one each.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { MIRROR } from './looks.js';
import { MAP_ID } from './maps.js';
import * as world from './world.js';

const UP = new THREE.Vector3(0, 1, 0), LOOK = 90;       // LOOK: from how far a rope bridge is seen to sway, metres
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

function build(c, n) {
  const g = new THREE.Group(), base = new THREE.Group(), whole = new THREE.Group(), broken = new THREE.Group(), { len: L, w: W, style } = c;
  const y = u => world.deckAt(c, Math.max(0, Math.min(L, u))) - c.ya, sin = Math.sin(c.heading), cos = Math.cos(c.heading);
  const land = (v, u) => world.height(c.a[0] + sin * u + cos * v, c.a[1] + cos * u - sin * v, false) - c.ya;   // the ground beneath, as the group has it
  const mesh = (geo, color, to, shade = true) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, flatShading: true })); m.castShadow = shade; m.receiveShadow = true; to.add(m); return m; };
  const box = (w, h, d, color, x, yy, u, to = base) => { const m = mesh(new THREE.BoxGeometry(w, h, d), color, to); m.position.set(x, yy, u); return m; };
  const rod = (p, q, r, color, to = base, sides = 6, r2 = r) => {   // a straight round piece from p to q
    const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), m = mesh(new THREE.CylinderGeometry(r2, r, a.distanceTo(b), sides), color, to, r > 0.03);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(UP, b.sub(a).normalize());
    return m;
  };
  const line = (at, u0, u1, r, color, to = base, step = 1.5) => {   // and one that follows a curve: at(u) gives [x, y]
    const k = Math.max(1, Math.ceil((u1 - u0) / step)), pts = Array.from({ length: k + 1 }, (_, i) => { const u = u0 + (u1 - u0) * i / k; return new THREE.Vector3(...at(u), u); });
    if (k === 1) return rod(pts[0].toArray(), pts[1].toArray(), r, color, to);
    return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), k * 2, r, r > 0.2 ? 9 : 5), color, to, r > 0.03);
  };
  const ROPE = 0xb99d6b, half = W / 2, hole = [0.3, 0.74];   // hole: where a broken one's deck is mostly gone, as shares of its length
  // A side: `draw(sd, u0, u1, group)`. On a broken bridge the right one is gone over the hole until it is mended.
  const sides = draw => {
    draw(-1, 0, L, base);
    if (!c.broken) return draw(1, 0, L, base);
    draw(1, 0, L * hole[0], base); draw(1, L * hole[1], L, base); draw(1, L * hole[0], L * hole[1], whole);
    for (const [u, s] of [[L * hole[0], 1], [L * hole[1], -1]]) rod([half - 0.05, y(u) + 0.9, u], [half + 0.1, y(u) - 1.3, u + s * 0.35], 0.03, style === 'cable' ? 0x8b9096 : ROPE, broken);   // its loose ends, hanging
  };
  let plank = { d: 0.24, gap: 0.33, t: 0.06, w: W - 0.12, tones: [0xa07d52, 0x8d6c45, 0xb08d60, 0x967449] };

  if (style === 'rope') {
    const hand = u => y(u) + 0.95 + 0.4 * ((1 + Math.cos(2 * Math.PI * u / L)) / 2) ** 2;
    for (const sd of [-1, 1]) line(u => [sd * (half - 0.12), y(u) - 0.07], -0.3, L + 0.3, 0.05, ROPE);
    sides((sd, u0, u1, to) => {
      line(u => [sd * (half + 0.02), hand(u)], u0, u1, 0.038, ROPE, to);
      line(u => [sd * (half - 0.02), (y(u) + hand(u)) / 2], u0, u1, 0.018, ROPE, to);
      for (let u = u0 + 0.5; u < u1 - 0.4; u += 1.1) for (const e of [-0.5, 0.5]) rod([sd * (half - 0.08), y(u) - 0.05, u], [sd * (half + 0.02), hand(u + e), u + e], 0.012, ROPE, to, 3);
    });
    for (const [u, out] of [[0, -1], [L, 1]]) {
      for (const sd of [-1, 1]) {
        const x = sd * (half + 0.12), g0 = land(x, u + out * 0.25);
        rod([x, Math.min(g0, y(u)) - 0.8, u + out * 0.25], [x, y(u) + 1.75, u + out * 0.25], 0.14, 0x6a5038, base, 8, 0.12);
        const back = land(sd * (half + 0.7), u + out * 3);                 // and the rope from its head to a stake behind
        rod([x, y(u) + 1.4, u + out * 0.3], [sd * (half + 0.7), back + 0.1, u + out * 3], 0.035, ROPE);
        rod([sd * (half + 0.7), back - 0.3, u + out * 2.95], [sd * (half + 0.75), back + 0.4, u + out * 3.15], 0.06, 0x6a5038);
      }
      box(W + 0.5, 0.2, 0.4, 0x6a5038, 0, y(u) - 0.13, u + out * 0.05);
    }
  } else if (style === 'log') {
    const R = 0.46, BARK = MAP_ID === 'redwood' ? 0x7a4631 : MAP_ID === 'highland' ? 0x8a5a40 : 0x67543f;
    for (const sd of [-1, 1]) {
      const r1 = R * (0.92 + hash(n + sd) * 0.16), over = [1.3 + hash(n * 3 + sd), 1.2 + hash(n * 5 - sd)];
      rod([sd * 0.52, y(0) - R - 0.04, -over[0]], [sd * 0.52, y(L) - R - 0.04, L + over[1]], r1, BARK, base, 11, r1 * 0.9);
      for (const [u, k] of [[-over[0], 1], [L + over[1], 0.9]]) rod([sd * 0.52, y(u) - R - 0.04, u - 0.02], [sd * 0.52, y(u) - R - 0.04, u + 0.02], r1 * k * 0.93, 0xd2ab78, base, 11);
    }
    sides((sd, u0, u1, to) => {
      const k = Math.max(1, Math.round((u1 - u0) / 2.4)), at = i => u0 + (u1 - u0) * i / k;
      for (let i = 0; i <= k; i++) rod([sd * (half - 0.12), y(at(i)) - 0.4, at(i)], [sd * (half - 0.02), y(at(i)) + 1.05, at(i)], 0.055, 0x7d6448, to);
      for (let i = 0; i < k; i++) { const m = (at(i) + at(i + 1)) / 2; rod([sd * (half - 0.03), y(at(i)) + 1, at(i)], [sd * half, y(m) + 0.88, m], 0.03, ROPE, to); rod([sd * half, y(m) + 0.88, m], [sd * (half - 0.03), y(at(i + 1)) + 1, at(i + 1)], 0.03, ROPE, to); }
    });
    plank = { d: 0.17, gap: 0.24, t: 0.09, w: W - 0.2, tones: [0xb08a5a, 0x9b7850, 0xc09a68] };   // split slats, close together
  } else if (style === 'trestle') {
    const DARK = 0x5a4632, POST = 0x75593c, k = Math.max(2, Math.round(L / 5));
    for (const sd of [-1, 1]) line(u => [sd * (half - 0.35), y(u) - 0.24], 0, L, 0.15, DARK, base, 60);
    for (let i = 1; i < k; i++) {
      const u = L * i / k, top = y(u) - 0.35, foot = [-1, 1].map(sd => land(sd * (half + 0.35), u) - 0.3), down = top - Math.min(...foot);
      if (down < 0.8) continue;
      const spread = half + 0.1 + Math.min(1.6, down * 0.12), leg = [-1, 1].map(sd => land(sd * spread, u) - 0.4);
      box(W + 0.3, 0.24, 0.26, DARK, 0, top, u);
      [-1, 1].forEach((sd, j) => rod([sd * spread, leg[j], u], [sd * (half - 0.25), top, u], 0.13, POST, base, 6, 0.11));
      for (let h = top - 0.3; h - 2.6 > Math.max(...leg); h -= 2.8) {      // crossed braces, a storey at a time
        const wide = q => half - 0.25 + (spread - half + 0.25) * (top - q) / Math.max(1, top - Math.min(...leg));
        for (const sd of [-1, 1]) rod([sd * wide(h), h, u + sd * 0.1], [-sd * wide(h - 2.5), h - 2.5, u + sd * 0.1], 0.05, DARK, base, 4);
        rod([-wide(h - 2.5), h - 2.6, u], [wide(h - 2.5), h - 2.6, u], 0.07, DARK, base, 4);
      }
    }
    sides((sd, u0, u1, to) => {
      const m = Math.max(1, Math.round((u1 - u0) / 2.1));
      for (let i = 0; i <= m; i++) { const u = u0 + (u1 - u0) * i / m; box(0.11, 1.35, 0.11, POST, sd * (half - 0.03), y(u) + 0.4, Math.min(L - 0.06, Math.max(0.06, u)), to); }
      for (const [h, r] of [[1.05, 0.055], [0.55, 0.04]]) rod([sd * (half - 0.03), y(u0) + h, u0], [sd * (half - 0.03), y(u1) + h, u1], r, POST, to, 4);
    });
    for (const u of [0, L]) box(W + 0.5, 0.5, 0.5, DARK, 0, y(u) - 0.33, u);
    plank = { d: 0.27, gap: 0.31, t: 0.07, w: W, tones: [0x9a7a54, 0x87694a, 0xa98a62] };
  } else if (style === 'cable') {
    const STEEL = 0x7d858c, TOWER = 0x9a4a32, H = 3.4 + L * 0.03, rope = u => y(u) + 1.25 + (H - 1.25) * ((u - L / 2) / (L / 2)) ** 2;
    for (const [u, out] of [[0, -1], [L, 1]]) {
      for (const sd of [-1, 1]) {
        const x = sd * (half + 0.18);
        rod([x, Math.min(land(x, u), y(u)) - 0.8, u], [x, y(u) + H + 0.2, u], 0.1, TOWER, base, 8);
        const back = land(x, u + out * 5);
        rod([x, y(u) + H, u], [x, back + 0.2, u + out * 5], 0.035, STEEL);
        box(0.5, 0.6, 0.7, 0x9c9d98, x, back + 0.05, u + out * 5);
      }
      for (const h of [H, H - 0.8]) box(W + 0.5, 0.13, 0.13, TOWER, 0, y(u) + h, u);
      for (const sd of [-1, 1]) rod([sd * (half + 0.18), y(u) + H - 0.8, u], [-sd * (half + 0.18), y(u) + H, u], 0.04, TOWER, base, 5);
      box(W + 0.7, 0.7, 0.9, 0x9c9d98, 0, y(u) - 0.42, u + out * 0.2);
    }
    for (const sd of [-1, 1]) line(u => [sd * (half - 0.08), y(u) - 0.1], 0, L, 0.06, STEEL);
    for (const sd of [-1, 1]) line(u => [sd * (half + 0.12), rope(u)], 0, L, 0.045, STEEL);
    sides((sd, u0, u1, to) => {
      for (const h of [0.4, 0.75, 1.08]) line(u => [sd * (half + 0.02), y(u) + h], u0, u1, 0.018, STEEL, to);
      for (let u = u0 + 0.8; u < u1 - 0.3; u += 1.6) rod([sd * (half - 0.02), y(u) - 0.1, u], [sd * (half + 0.12), rope(u), u], 0.018, STEEL, to, 4);
    });
    plank = { d: 0.29, gap: 0.32, t: 0.05, w: W - 0.08, tones: [0x8f8878, 0x827b6c, 0x9b9484] };
  } else {                                                                  // bow
    const red = MAP_ID === 'fourwinds', RAIL = red ? 0xb7382a : 0x6f4c30, BEAM = red ? 0x96301f : 0x5b3f29;
    for (const sd of [-1, 1]) for (const h of [0.22, 0.5]) line(u => [sd * (half - 0.25), y(u) - h], -0.2, L + 0.2, 0.17, BEAM, base, 1);
    sides((sd, u0, u1, to) => {
      const k = Math.max(1, Math.round((u1 - u0) / 1.7));
      for (const [h, r] of [[1.1, 0.075], [0.6, 0.045]]) line(u => [sd * (half - 0.02), y(u) + h], u0, u1, r, RAIL, to, 1);
      for (let i = 0; i <= k; i++) { const u = u0 + (u1 - u0) * i / k; box(0.12, 1.3, 0.12, RAIL, sd * (half - 0.02), y(u) + 0.5, Math.min(L - 0.06, Math.max(0.06, u)), to); }
    });
    for (const u of [0, L]) {
      for (const sd of [-1, 1]) { box(0.24, 1.7, 0.24, RAIL, sd * (half - 0.02), y(u) + 0.55, u); box(0.32, 0.12, 0.32, red ? 0x2e2a28 : 0x8c8e89, sd * (half - 0.02), y(u) + 1.45, u); }
      box(W + 0.8, 1.3, 1, 0x8c8a82, 0, y(u) - 0.72, u);
    }
    plank = { d: 0.25, gap: 0.27, t: 0.07, w: W - 0.1, tones: red ? [0xb08a5e, 0xa07c52, 0xbd976a] : [0x9a774e, 0x896842, 0xa9865a] };
  }

  // The planks: those there from the start first, then the missing ones in the order they go down.
  const N = Math.floor(L / plank.gap), all = Array.from({ length: N }, (_, i) => i), gone = i => c.broken && (() => { const t = i / N, h = hash(i + n * 97); return t > hole[0] && t < hole[1] ? h < 0.86 : h < 0.14; })();
  const order = [...all.filter(i => !gone(i)), ...all.filter(gone)], start = all.filter(i => !gone(i)).length;
  const deck = new THREE.InstancedMesh(new THREE.BoxGeometry(plank.w, plank.t, plank.d), new THREE.MeshLambertMaterial({ color: 0xffffff }), N), o = new THREE.Object3D(), tone = new THREE.Color();
  order.forEach((i, k) => {
    const u = (i + 0.5) * L / N, h = hash(i + n * 31);
    o.position.set((h - 0.5) * 0.06, y(u) - plank.t / 2, u);
    o.rotation.set(-Math.atan2(y(u + 0.1) - y(u - 0.1), 0.2), (hash(i * 3 + n) - 0.5) * 0.07, 0);
    o.updateMatrix();
    deck.setMatrixAt(k, o.matrix);
    deck.setColorAt(k, tone.setHex(k >= start ? 0xd9b57e : plank.tones[Math.floor(h * plank.tones.length)]));   // new planks are bright
  });
  deck.computeBoundingSphere();                      // over all of them, before any are left out
  deck.castShadow = deck.receiveShadow = true;
  if (c.broken) {                                    // boarded off at both ends: two posts, two striped boards
    for (const [u, out] of [[0, -1], [L, 1]]) {
      for (const sd of [-1, 1]) box(0.12, 1.5, 0.12, 0x6a5038, sd * (half + 0.15), y(u) + 0.6, u);
      for (const h of [0.95, 0.55]) for (let i = 0; i < 6; i++) box((W + 0.4) / 6, 0.2, 0.05, i % 2 ? 0xf1ece0 : 0xc8412e, -(W + 0.4) / 2 + (W + 0.4) / 6 * (i + 0.5), y(u) + h, u + out * 0.09, broken);
    }
  }
  for (const part of [base, whole, broken]) if (part.children.length) { bakeFlat(part); g.add(part); }
  g.add(deck);
  g.position.set(c.a[0], c.ya, c.a[1]);
  g.rotation.y = c.heading;
  g.traverse(m => { m.layers.enable(MIRROR); });
  const show = share => { deck.count = start + Math.round((N - start) * share); whole.visible = share >= 1; broken.visible = share < 1; };
  return { g, show, sway: style === 'rope' ? 1 : style === 'cable' ? 0.35 : 0 };
}

export function createCrossingMesh(scene) {
  const all = world.CROSSINGS.map((c, i) => { if (c.style === 'river') return { show() {}, sway: 0 }; const m = build(c, i); m.show(c.open ? 1 : 0); scene.add(m.g); return m; });
  return {
    show: (i, share) => all[i].show(share),
    // A hanging bridge near you stirs a little, more in wind and with you on it. Looks only: the deck you ride is still.
    frame(t, x, z, wind = 0) {
      world.CROSSINGS.forEach((c, i) => {
        const { g, sway } = all[i], d = Math.hypot(c.x - x, c.z - z);
        if (!sway || d > LOOK) return;
        g.rotation.z = sway * (0.004 + Math.min(8, wind) * 0.0011 + (d < c.len / 2 ? 0.006 : 0)) * (Math.sin(t * 1.7 + i) + 0.4 * Math.sin(t * 2.9));
      });
    },
  };
}
