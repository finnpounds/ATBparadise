// What only one of the town centers has, drawn into its one mesh (centersMesh.js calls it with its own pens): by the center's id.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { put, box, tube, rod, group, shade, merge } from './slacklineMesh.js';
import { A, at, Y, GATE } from './cableStreet.js';
import { C, L, R, W, TOP, UPPER, HI, STREET, BASE, GREEN, LANE, OUT, lie } from './velodrome.js';
import { A as SA, at as sat, DECK, HALF, SPAN, EAVE, WATER, HUNG, BOARDS } from './straitStreet.js';
import { A as DA, OUT as DOUT, at as dat, Y as DY, LAKE, D1, WHEEL, LOOK, JETTY } from './damStreet.js';
import { SPANS, REACH, HALF as HB, spanY, POOLS, lie as bed } from './cinderRow.js';
import { cinderGround } from './cinderMesh.js';
import { X as KX, Y as KY, Z0 as KZ0, Z1 as KZ1, Z2 as KZ2, IN as KIN, OUT as KOUT, ROPE, SAG } from './keelStreet.js';
import { Z as GZ, X0 as GX0, WHARF, LIGHT, lie as granite, SEA as GSEA } from './graniteStreet.js';
import { graniteGround } from './graniteMesh.js';
import { X as TX, Y as TY, TREE, WALK } from './dirtStreet.js';
import { dirtGround } from './dirtMesh.js';
import { POOL, TREE as RTREE, FLOOR } from './cliffStreet.js';
import { cliffGround } from './cliffMesh.js';
import { A as TA, at as tat, terrace, N as TN, U0 as TU, PITCH as TP, GATE as TG, JETTY as TJ, BELVEDERE } from './stairStreet.js';
import { stairGround } from './stairMesh.js';
import { BRIDGES3, NECK, LAND, TOP as GTOP, HALF as GH, FOOT as GF, HEAD, MOUTH, mid as gmid, bed as gbed } from './gorgeStreet.js';
import { gorgeGround } from './gorgeMesh.js';
import { velodromeGround } from './velodromeMesh.js';

const PI = Math.PI, IRON = 0x2f3437, DARK = 0x4a3526, CREAM = 0xf1e6cf, FLOWERS = [0xd9604c, 0xe8b64a, 0xb36aa8, 0xf2efe6];
const bench = (g, [x, z, a], y) => { const q = group(g, x, y, z, a); for (const v of [-0.16, 0, 0.16]) box(q, 1.8, 0.05, 0.13, 0x9a744c, 0, 0.47, v); for (const h of [0.68, 0.86]) box(q, 1.8, 0.13, 0.05, 0x9a744c, 0, h, -0.25, -0.15); for (const s of [-1, 1]) { box(q, 0.07, 0.46, 0.42, IRON, s * 0.75, 0.23, 0); box(q, 0.07, 0.5, 0.06, IRON, s * 0.75, 0.7, -0.24, -0.15); } };

// Flat pieces by their corners, seen from both sides: [[a, b, c], ...] in g's own frame.
const facets = (g, tris, color) => { const p = []; for (const [a, b, c] of tris) p.push(...a, ...b, ...c, ...a, ...c, ...b); const q = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); q.computeVertexNormals(); return put(g, q, color); };

// A palm, `t` its lean.
const palm = (g, x, y, z, h, t) => { const P = [0, 0.35, 0.7, 1].map(k => [x + t * k * k, y + h * k, z + t * 0.4 * k * k]); for (let i = 0; i < 3; i++) rod(g, P[i], P[i + 1], 0.2 - i * 0.035, 0x8a6a48, 6); const [a, b, c] = P[3]; for (let i = 0; i < 9; i++) { const q = i * PI * 2 / 9 + t, s = Math.sin(q), e = Math.cos(q), o = (l, d, w) => [a + s * l + e * w, b + d, c + e * l - s * w]; facets(g, [[o(0, 0.1, 0), o(1.3, 0.35, 0.34), o(1.3, 0.35, -0.34)], [o(1.3, 0.35, 0.34), o(2.9, -0.9, 0), o(1.3, 0.35, -0.34)]], i % 2 ? 0x3f8f45 : 0x54a24a); } for (let i = 0; i < 3; i++) put(g, new THREE.IcosahedronGeometry(0.17, 0), 0x6b4a30, a + Math.sin(i * 2.1) * 0.25, b - 0.12, c + Math.cos(i * 2.1) * 0.25); };

// Falling water: a picture of streaks, to slide.
const streaks = () => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const q = c.getContext('2d'); q.fillStyle = 'rgba(170,205,215,0.62)'; q.fillRect(0, 0, 64, 256); for (let i = 0; i < 90; i++) { const x = i * 37 % 64, y = i * 91 % 256, l = 30 + i * 53 % 90; q.fillStyle = `rgba(255,255,255,${0.16 + (i % 5) * 0.12})`; for (const o of [0, -256]) q.fillRect(x, y + o, 1 + i % 3, l); }
  const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; return map;
};

// A cottonwood standing at [x, z] on the ground at Y: trunk, limbs and roots in the center's one mesh, its crown a mesh of its own, which turns and comes down with the year (year()).
function cottonwood(g, root, [x, z], Y) {
  const BARK = 0x7d6a55; tube(g, 0.62, 1.05, 6, BARK, x, Y + 3, z, 8); tube(g, 0.36, 0.62, 5, BARK, x, Y + 8.4, z, 7); for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5 + 0.4, s = Math.sin(a), c = Math.cos(a); rod(g, [x + s * 0.3, Y + 6.2 + i % 3 * 0.8, z + c * 0.3], [x + s * 3.1, Y + 11.4 + i % 2, z + c * 3.1], 0.2, BARK, 5); rod(g, [x + s * 0.7, Y + 0.5, z + c * 0.7], [x + s * 2.1, Y - 0.05, z + c * 2.1], 0.24, BARK, 5); }
  const crown = new THREE.Mesh(merge([[0, 3.4, 0, 4.7], [4, 1.6, 1.6, 3.5], [-4, 1.4, -1.5, 3.6], [1.2, 0.9, -4.1, 3.3], [-1.6, 0.8, 3.9, 3.2], [3, 4.2, -2, 3], [-2.8, 4.4, 1.6, 3.1]].map(([x, y, z, r]) => new THREE.IcosahedronGeometry(r, 1).scale(1, 0.82, 1).translate(x, y, z))), new THREE.MeshLambertMaterial({ color: 0x8fbf4f, flatShading: true })), GOLD = new THREE.Color(0xe3b534), GREEN = new THREE.Color(0x86b04a), NEW = new THREE.Color(0xb4cf6c);
  crown.position.set(x, Y + 10, z); crown.castShadow = crown.receiveShadow = true; root.add(crown);
  return { year(L) { crown.visible = L.leaves > 0.12; crown.scale.setScalar(0.62 + 0.38 * L.leaves); crown.material.color.copy(GREEN).lerp(NEW, L.fresh).lerp(GOLD, L.turn); } };
}

export const EXTRA = {
  bothsides(T, g, { height, root }) {
    root.add(gorgeGround(height)); for (const s of T.seats) bench(g, s, GTOP); const STONE = 0xa9a598, LIGHTER = 0xbcb8aa, WOOD = 0x6b4630;
    for (const { z, hw, stone } of BRIDGES3) { const m = gmid(z);
      if (stone) {      // an arch of cut stones springing from the walls, filled up to the road, and a parapet over the railing
        const R = GF + 0.5, H = 6.4, w = hw * 2 + 0.2, n = 15; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * PI, x = Math.cos(a) * R, y = Math.sin(a) * H - H - 1.5, q = box(g, 0.9, R * PI / n * 0.98, w + 0.24, i === 7 ? LIGHTER : i % 2 ? STONE : shade(STONE, 0.93), m + x, GTOP + y, z); q.rotation.z = Math.atan2(Math.sin(a) * R, Math.cos(a) * H); }
        for (let i = 0; i < 12; i++) { const x = -R + (i + 0.5) * R / 6, top = GTOP - 0.7, low = GTOP - H - 1.1 + H * Math.sqrt(Math.max(0, 1 - (x / R) ** 2)); if (top > low) box(g, R / 6 + 0.01, top - low, w - 0.1, shade(STONE, 0.86 + 0.04 * (i % 3)), m + x, (top + low) / 2, z); }
        for (const s of [-1, 1]) { box(g, NECK * 2, 0.98, 0.36, STONE, m, GTOP + 0.49, z + s * (hw - 0.12)); box(g, NECK * 2 + 0.1, 0.14, 0.52, LIGHTER, m, GTOP + 1.05, z + s * (hw - 0.12)); const E = GH + 0.4, l = Math.hypot(E - NECK, LAND), a = Math.atan2(LAND, E - NECK); for (const e of [-1, 1]) { const q = group(g, m + e * (E + NECK) / 2, GTOP, z + s * (hw - 0.12 + LAND / 2), -e * s * a); box(q, l, 0.98, 0.36, STONE, 0, 0.49, 0); box(q, l + 0.2, 0.14, 0.52, LIGHTER, 0, 1.05, 0); const p = [m + e * E, z + s * (hw + LAND - 0.12)]; box(g, 0.62, 1.4, 0.62, LIGHTER, p[0], GTOP + 0.7, p[1]); } }
        for (const s of [-1, 1]) for (const e of [-1, 1]) facets(g, [[[m + e * NECK, GTOP - 0.8, z + s * hw], [m + e * (GH + 0.1), GTOP - 0.8, z + s * (hw + LAND)], [m + e * (GH + 0.1), GTOP - 4.6, z + s * hw]]], shade(STONE, 0.85));
      } else {          // two posts at each end, the ropes hanging between them, and a plank every foot
        const at = t => [m + t * (GH + 0.6), GTOP + 4.1 - 2.75 * (1 - t * t)]; for (const s of [-1, 1]) { const y = z + s * (hw + 0.02); for (const e of [-1, 1]) { const x = m + e * (GH + 0.6); tube(g, 0.16, 0.2, 4.6, WOOD, x, GTOP + 2.1, y + s * 0.35, 7); rod(g, [x, GTOP + 4.1, y + s * 0.3], [x + e * 2.6, GTOP, y + s * (LAND + 0.6)], 0.045, 0xc9b48a, 5); } for (let i = 0; i < 16; i++) { const [a, b] = at(-1 + i / 8), [c, d] = at(-1 + (i + 1) / 8); rod(g, [a, b, y + s * 0.18], [c, d, y + s * 0.18], 0.05, 0xc9b48a, 5); if (i) rod(g, [a, b, y + s * 0.18], [a, GTOP, y], 0.022, 0xc9b48a, 4); } rod(g, [m - GH, GTOP - 0.16, y], [m + GH, GTOP - 0.16, y], 0.07, 0x9a8560, 5); } for (const e of [-1, 1]) box(g, 0.24, 0.24, hw * 2 + 1.3, WOOD, m + e * (GH + 0.6), GTOP + 4.3, z);
        for (let x = -GH - 1.3, i = 0; x < GH + 1.3; x += 0.33, i++) box(g, 0.27, 0.05, 2 * hw + 0.12, i % 5 === 2 ? 0x8a6642 : i % 2 ? 0xa67f58 : 0x9a7450, m + x, GTOP + 0.055, z);
      } }
    // A box of geraniums by every door.
    for (const h of T.houses) { const s = Math.sin(h.a), c = Math.cos(h.a), p = (u, v, y) => [h.x + c * u + s * v, h.y + y, h.z - s * u + c * v]; for (let i = 0; i < 7; i++) put(g, new THREE.IcosahedronGeometry(0.17 + 0.03 * (i % 2), 0), [0xd8383c, 0xe86a80, 0xf2ece0][i % 3], ...p(-3.5 + (i % 4) * 0.36, h.d / 2 + 0.34, 0.62 + 0.08 * (i % 2))); { const q = group(g, ...p(-2.96, h.d / 2 + 0.32, 0.36), h.a); box(q, 1.7, 0.34, 0.36, 0x6b4630, 0, 0, 0); } }
    // The stream along the bottom, over the edge, and down into a pool in the valley.
    const map = streaks(), way = [], P = [-450, -722]; for (let z = HEAD - 5; z <= MOUTH + 2; z += 2.5) way.push([gmid(z), Math.max(gbed(z), height(gmid(z), z, false)) + 0.2, z, 1.7]);
    { const a = way.at(-1), n = 14; let y = a[1]; for (let i = 1; i <= n; i++) { const t = i / n, x = a[0] + (-453 - a[0]) * t, z = a[2] + (-731 - a[2]) * t; y = Math.min(y - 0.1, height(x, z, false) + 0.9 - 0.5 * t); way.push([x, y, z, 1.7 + 1.5 * t]); } }
    const ribbon = (pts, far0 = 0) => { const pos = [], uv = [], idx = []; let far = far0; pts.forEach(([x, y, z, w], i) => { const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l; if (i) far += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1], z - pts[i - 1][2]); for (const s of [-1, 1]) { pos.push(x + nx * w * s, y, z + nz * w * s); uv.push((s + 1) / 2 * (w / 1.6), -far / 9); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); return geo; };
    const water = new THREE.Mesh(ribbon(way), new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, depthWrite: false })), pool = new THREE.Mesh(new THREE.CircleGeometry(9, 18).rotateX(-PI / 2).translate(P[0], 134.35, P[1]), new THREE.MeshLambertMaterial({ color: 0x4f93a0, transparent: true, opacity: 0.86 })); root.add(water, pool);
    for (let i = 0; i < 22; i++) { const a = i * PI * 2 / 22, r = 8.4 + 1.1 * Math.sin(i * 2.7), x = P[0] + Math.cos(a) * r, z = P[1] + Math.sin(a) * r, y = height(x, z, false); if (y < 136.4) put(g, new THREE.IcosahedronGeometry(0.7 + 0.35 * Math.sin(i * 1.9) ** 2, 0).scale(1, 0.7, 1), i % 3 ? 0x858b86 : 0x969a94, x, y + 0.2, z); }
    return { frame(dt, day) { map.offset.y = (map.offset.y + dt * 0.5) % 1; water.material.color.setScalar(day); } };
  },
  tidewalk(T, g, { bulbs, pools, height, root }) {
    root.add(stairGround(height)); for (const s of T.seats) bench(g, s, height(s[0], s[1])); const WOOD = 0x6b2f26, TILE = 0x3a4650, pt = (u, v, y) => { const [x, z] = tat(u, v); return [x, y, z]; }, across = TA + PI / 2;
    // The gate at the top: two posts, two beams and a little roof.
    { const y = terrace(0), q = group(g, ...pt(TG, 0, y), TA); for (const s of [-1, 1]) { tube(q, 0.17, 0.2, 4.4, WOOD, s * 5.2, 2.2, 0, 8); box(q, 0.7, 0.4, 0.7, 0x8b877d, s * 5.2, 0.1, 0); } box(q, 11.6, 0.3, 0.3, WOOD, 0, 3.75, 0); box(q, 12.4, 0.34, 0.4, WOOD, 0, 4.5, 0); for (const s of [-1, 1]) box(q, 13, 0.12, 0.95, TILE, 0, 4.95, s * 0.4, s * 0.42); box(q, 13.1, 0.22, 0.24, shade(TILE, 0.8), 0, 5.16, 0); }
    // Paper lanterns on lines over the street, one line to a terrace; and one by one down the jetty.
    const lantern = ([x, y, z], r = 0.3) => { bulbs.push(new THREE.IcosahedronGeometry(r * 0.9, 1).scale(1, 1.2, 1).translate(x, y, z)); for (const e of [-1, 1]) tube(g, r * 0.5, r * 0.5, 0.09, 0x2a2622, x, y + e * r * 1.06, z, 6); for (const e of [-0.45, 0.45]) tube(g, r * 0.88, r * 0.88, 0.05, 0xc9502f, x, y + e * r, z, 8); };
    for (let i = 1; i <= TN; i++) { const u = TU + (i - 1) * TP + 5.6, y = terrace(i) + 5.1, e = i === TN ? 5.4 : 7, line = Array.from({ length: 9 }, (_, k) => { const v = -e + k * (e + 7) / 8, t = (k - 4) / 4; return pt(u, v, y - 0.8 * (1 - t * t)); }); for (let k = 1; k < 9; k++) rod(g, line[k - 1], line[k], 0.02, 0x23211e, 4); for (let k = 1; k < 8; k++) { const [x, q, z] = line[k]; lantern([x, q - 0.45, z]); } if (i === TN) tube(g, 0.08, 0.11, 5.3, WOOD, ...pt(u, -e, y - 2.6), 6); pools.push([...pt(u, 0, terrace(i) + 0.6), 3.4]); }
    // The jetty: its posts, its lanterns, a rowing boat each side and a sailing one at the end.
    for (let u = TJ[0] + 3; u < TJ[1] + 5; u += 4.6) for (const s of [-1, 1]) { const w = u > TJ[1] ? 4 : 1.8; tube(g, 0.13, 0.13, 6, WOOD, ...pt(u, s * w, TJ[2] - 2.2), 6); if ((Math.round((u - TJ[0] - 3) / 4.6) + (s > 0)) % 2) { tube(g, 0.05, 0.05, 1.5, WOOD, ...pt(u, s * w, TJ[2] + 1.4), 5); lantern(pt(u, s * w, TJ[2] + 2.35), 0.24); } }
    [[82, -3.4, 0xf4efe4, 0.06], [91, 3.5, 0x3f5a78, -0.05], [97, -6.8, 0xb84a38, 0.1]].forEach(([u, v, c, t], i) => { const q = group(g, ...pt(u, v, 39.14), TA + t), k = i === 2 ? 1.35 : 1; put(q, new THREE.SphereGeometry(1, 8, 5, 0, PI * 2, PI / 2, PI / 2).scale(0.72 * k, 0.5 * k, 2.4 * k), c, 0, 0.34 * k, 0); put(q, new THREE.CylinderGeometry(1, 1, 0.02, 10).scale(0.62 * k, 1, 2.2 * k), 0x8a6a48, 0, 0.22 * k, 0); for (const w of [-0.9, 0.7]) box(q, 1.2 * k, 0.06, 0.26, 0xb08a5a, 0, 0.32 * k, w * k); if (i === 2) { tube(q, 0.05, 0.07, 5, 0x8a6a48, 0, 2.6, 0.6, 6); rod(q, [0, 1, 0.6], [0, 1.1, -2.2], 0.09, 0xe9e2d0, 6); } });
    // Maples: trunks here, their crowns one mesh, green in summer and as red as they get in the fall.
    const M = [[...BELVEDERE, terrace(TN), 1], [...tat(-3.2, -8.6), terrace(0), 1.15], [...tat(-2.4, 8.4), terrace(0), 0.9], [...tat(56, 6), 0, 1.1], [...tat(54.5, -6.4), 0, 0.95]].map(([x, z, y, k]) => [x, y || height(x, z), z, k]), crowns = [];
    for (const [x, y, z, k] of M) { rod(g, [x, y - 0.3, z], [x + 0.25, y + 1.7 * k, z - 0.1], 0.2 * k, 0x4f3d33, 6); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + k * 3; rod(g, [x + 0.25, y + 1.6 * k, z - 0.1], [x + Math.cos(a) * 1.4 * k, y + (3 + 0.3 * (i % 2)) * k, z + Math.sin(a) * 1.4 * k], 0.09 * k, 0x4f3d33, 5); crowns.push(new THREE.IcosahedronGeometry(1.25 * k, 1).scale(1.15, 0.62, 1.15).translate(x + Math.cos(a) * 1.35 * k, y + (3.2 + 0.4 * (i % 2)) * k, z + Math.sin(a) * 1.35 * k)); } crowns.push(new THREE.IcosahedronGeometry(1.4 * k, 1).scale(1.1, 0.62, 1.1).translate(x, y + 4.1 * k, z)); }
    const crown = new THREE.Mesh(merge(crowns), new THREE.MeshLambertMaterial({ color: 0x7fa050, flatShading: true })), RED = new THREE.Color(0xc23a26), GREEN = new THREE.Color(0x7fa050), NEW = new THREE.Color(0xc98a5a); crown.castShadow = crown.receiveShadow = true; root.add(crown);
    return { year(L) { crown.visible = L.leaves > 0.12; crown.material.color.copy(GREEN).lerp(NEW, L.fresh).lerp(RED, L.turn); } };
  },
  underhang(T, g, { bulbs, pools, height, root }) {
    root.add(cliffGround(height)); for (const s of T.seats) bench(g, s, height(s[0], s[1]));
    // The spring: a ring of stones with water in it, and two canoes pulled up by the river.
    const [x, z, r] = POOL; tube(g, r, r, 0.1, 0x3f97a6, x, FLOOR + 0.22, z, 16); for (let i = 0; i < 15; i++) { const a = i * PI * 2 / 15; put(g, new THREE.IcosahedronGeometry(0.62 + 0.14 * Math.sin(i * 2.3), 0).scale(1, 0.75, 1), i % 3 ? 0xb9623c : 0xcf8f62, x + Math.cos(a) * r, FLOOR + 0.12, z + Math.sin(a) * r); }
    for (const [cx, cz, a, c] of [[219, 820.6, 1.3, 0x2f7f86], [215.4, 822.6, 1.1, 0xc2452f]]) { const q = group(g, cx, height(cx, cz) + 0.32, cz, a), H = new THREE.SphereGeometry(1, 8, 5, 0, PI * 2, PI / 2, PI / 2).scale(0.48, 0.42, 2.5); put(q, H, c, 0, 0.12, 0); for (const v of [-1, 0.9]) box(q, 0.8, 0.05, 0.2, 0xd8b98a, 0, 0.08, v); }
    // Strings of peppers by the doors, and lights along under the brow.
    for (const h of T.houses) { const s = Math.sin(h.a), c = Math.cos(h.a), u = h.w * 0.09 + 0.36, v = h.d / 2 + 0.14; for (let i = 0; i < 6; i++) put(g, new THREE.IcosahedronGeometry(0.1 + 0.02 * (i % 2), 0).scale(1, 1.5, 1), i % 2 ? 0xb3261e : 0x8f1f1a, h.x + c * u + s * v, h.y + 2.5 - i * 0.17, h.z - s * u + c * v); }
    for (let f = -66; f <= -4; f += 3.1) { const a = f * PI / 180, R = 27.6; bulbs.push(new THREE.IcosahedronGeometry(0.11, 0).translate(232 + Math.sin(a) * R, FLOOR + 5.1 + 0.4 * Math.abs(Math.sin(f * 0.34)), 826 + Math.cos(a) * R)); } pools.push([x + 1, FLOOR, z + 7, 4]);
    return cottonwood(g, root, RTREE, FLOOR);
  },
  tumble(T, g, { bulbs, height, root }) {
    root.add(dirtGround(height)); const POST = 0x6b4630, H = 3.1, top = TY + WALK.up; for (const s of T.seats) bench(g, s, height(s[0], s[1]));
    // The boardwalks and the porch over each, on posts.
    for (const s of [-1, 1]) { const mid = TX + s * (WALK.x0 + WALK.x1) / 2; for (let z = WALK.z0, i = 0; z < WALK.z1 - 0.1; z += 0.6, i++) box(g, WALK.x1 - WALK.x0, 0.03, 0.57, [0x9a6b43, 0x8f623c, 0xa5754c][i * 5 % 3], mid, top + 0.012, z + 0.3);
      box(g, 3.9, 0.12, WALK.z1 - WALK.z0 + 0.6, 0xa85c36, mid - s * 0.05, top + H + 0.1, (WALK.z0 + WALK.z1) / 2, 0, 0, -s * 0.09); box(g, 0.16, 0.22, WALK.z1 - WALK.z0, POST, TX + s * (WALK.x0 + 0.15), top + H - 0.16, (WALK.z0 + WALK.z1) / 2); for (const q of T.solids.slice(1)) if (Math.sign(q.x - TX) === s) box(g, 0.18, H, 0.18, POST, q.x, top + H / 2, q.z); }
    for (const z of [174.5, 184, 194, 204]) for (let i = -4; i <= 4; i++) bulbs.push(new THREE.IcosahedronGeometry(0.12, 0).translate(TX + i * 1.45, TY + 4.2 - 0.8 * (1 - (i / 4) ** 2), z));
    return cottonwood(g, root, TREE, TY);
  },
  outcrop(T, g, { bulbs, pools, height, root }) {
    root.add(graniteGround(height)); const WOOD = 0x6b4a30, bare = (x, z) => height(x, z, false); for (const s of T.seats) bench(g, s, height(s[0], s[1]));
    for (const h of T.houses) box(g, 2, 0.5, 0.9, 0xc9c3b9, h.x, h.y - 0.24, h.z + Math.cos(h.a) * (h.d / 2 + 0.4));      // a step before each door
    // The wharf: boards, posts into the mud, a lamp's worth of rope and pots.
    const n = Math.round((GX0 - WHARF.x0) / 0.6); for (let i = 0; i < n; i++) box(g, 0.56, 0.03, WHARF.half * 2, [0x9a7852, 0x8c6b48, 0xa3825c][i * 5 % 3], GX0 - 0.3 - i * 0.6, WHARF.y + 0.012, GZ); for (let i = 0; i < 27; i++) box(g, 5.2, 0.03, 0.56, [0x9a7852, 0x8c6b48, 0xa3825c][i * 5 % 3], WHARF.x0 - 2, WHARF.y + 0.014, GZ - 7.75 + i * 0.596);
    const post = (x, z, up = 0) => { const b = bare(x, z) - 0.5, y = WHARF.y + up; tube(g, 0.2, 0.22, y - b, WOOD, x, (y + b) / 2 - 0.05, z, 6); }; for (let x = GX0 - 4; x > WHARF.x0; x -= 5) for (const s of [-1, 1]) post(x, GZ + s * (WHARF.half + 0.1), 0.35); for (const z of [-7.8, -3, 3, 7.8]) for (const x of [0.4, -4.7]) post(WHARF.x0 + x, GZ + z, 0.35);
    [[-6.6, 0.3], [-6.3, -0.4], [6.4, 0.2]].forEach(([z, a], i) => { const q = group(g, WHARF.x0 - 3.4, WHARF.y, GZ + z, a); box(q, 0.9, 0.42, 0.6, 0x9a7b45, 0, 0.21, 0); if (i !== 1) box(q, 0.9, 0.42, 0.6, 0x8a6c3a, 0.05, 0.64, 0.04); });
    // The light: a white tower on a hump of rock, red round the middle, the lamp lit with the street's.
    { const [x, z] = LIGHT, L = group(g, x, GSEA - 0.6, z, 0); put(L, new THREE.IcosahedronGeometry(6.4, 1).scale(1, 0.34, 0.9), 0xa8a29b, 0, 0, 0); tube(L, 1.75, 2.5, 3.6, 0xf4efe4, 0, 3.4, 0, 10); tube(L, 1.42, 1.75, 3.2, 0xb93a30, 0, 6.8, 0, 10); tube(L, 1.2, 1.42, 2.6, 0xf4efe4, 0, 9.7, 0, 10); tube(L, 1.95, 1.7, 0.3, IRON, 0, 11.1, 0, 10); tube(L, 0.06, 0.06, 1.7, IRON, 0.85, 12, 0.5, 5); tube(L, 0.06, 0.06, 1.7, IRON, -0.85, 12, -0.5, 5); put(L, new THREE.ConeGeometry(1.35, 1.1, 10), 0x33404a, 0, 13.4, 0); box(L, 0.9, 1.9, 0.12, 0x23404d, 0, 2.7, -2.42); bulbs.push(new THREE.CylinderGeometry(0.72, 0.72, 1.6, 10).translate(x, GSEA - 0.6 + 12, z)); }
    // Three boats lying off it.
    for (const [x, z, a, c] of [[GX0 - 20, GZ - 9, 1.4, 0xf4efe4], [GX0 - 33, GZ + 9.5, 1.75, 0xc2452f], [GX0 - 52, GZ - 13, 0.5, 0x2f6b8a]]) { const q = group(g, x, GSEA - 0.1, z, a), H = new THREE.SphereGeometry(1, 10, 6, 0, PI * 2, PI / 2, PI / 2); H.scale(1.25, 1, 3.4); put(q, H, c, 0, 0.85, 0); put(q, new THREE.CylinderGeometry(1, 1, 0.08, 14).scale(1.24, 1, 3.36), 0xc9b48a, 0, 0.82, 0); box(q, 1.5, 1.35, 1.6, 0xf6f1e4, 0, 1.5, 0.7); box(q, 1.75, 0.1, 2.3, c, 0, 2.22, 0.5); box(q, 1.3, 0.5, 0.06, 0x2c4556, 0, 1.75, 1.52); tube(q, 0.05, 0.07, 3.2, WOOD, 0, 2.6, -0.7, 5); }
    for (const x of [-490, -515, -541]) for (let i = -6; i <= 6; i++) bulbs.push(new THREE.IcosahedronGeometry(0.12, 0).translate(x, granite(x) + 5.2 - 1.1 * (1 - (i / 6) ** 2), GZ + i * 1.25));
    pools.push([WHARF.x0 - 2, WHARF.y, GZ, 4]);
  },
  keel(T, g, { bulbs, height }) {
    const POST = 0x6b4a30, bare = (x, z) => height(x, z, false);
    for (const s of T.seats) bench(g, s, KY);
    // Boards over the decks, the timbers under them, and the stilts.
    for (const s of [-1, 1]) for (let z = KZ0, i = 0; z < KZ1 - 0.1; z += 0.6, i++) box(g, KOUT - KIN, 0.03, 0.57, [0xb08a5c, 0xa57f52, 0xb99366][i * 5 % 3], KX + s * (KIN + KOUT) / 2, KY + 0.012, z + 0.3);
    for (let x = KX - KOUT, i = 0; x < KX + KOUT - 0.1; x += 0.6, i++) box(g, 0.57, 0.03, KZ2 - KZ1, [0xb08a5c, 0xa57f52, 0xb99366][i * 5 % 3], x + 0.3, KY + 0.012, (KZ1 + KZ2) / 2);
    const post = (x, z) => { const b = bare(x, z); if (KY - b > 0.7) tube(g, 0.17, 0.2, KY - b + 0.6, POST, x, (KY + b - 0.6) / 2 - 0.15, z, 6); };
    for (const s of [-1, 1]) { for (const u of [KIN + 0.4, 11.4, KOUT - 0.4]) { for (let z = KZ0 + 5.5; z < KZ1; z += 6) post(KX + s * u, z); box(g, 0.24, 0.34, KZ1 - KZ0, POST, KX + s * u, KY - 0.4, (KZ0 + KZ1) / 2); } }
    for (const z of [KZ1 + 0.6, KZ2 - 0.5]) { for (const u of [-17.2, -11.4, -5.6, 0, 5.6, 11.4, 17.2]) post(KX + u, z); box(g, KOUT * 2, 0.34, 0.24, POST, KX, KY - 0.4, z); } for (const z of [517, 511, 505]) for (const s of [-1, 1]) { const y = height(KX, z), b = bare(KX + s * 1.3, z); tube(g, 0.12, 0.14, y - b + 0.4, POST, KX + s * 1.3, (y + b) / 2 - 0.3, z, 6); }
    // The rope bridge.
    for (let i = -8; i <= 8; i++) { const x = KX + i * 0.445; box(g, 0.4, 0.09, 4.6, 0x9a7450, x, height(x, ROPE) - 0.03, ROPE); } for (const s of [-1, 1]) { const E = KIN - 1.4, y = x => height(KX + x, ROPE); for (let i = -5; i < 5; i++) { const a = i * E / 5, b = (i + 1) * E / 5; for (const u of [0.5, 1]) rod(g, [KX + a, y(a) + u, ROPE + s * 2.2], [KX + b, y(b) + u, ROPE + s * 2.2], 0.035, 0xe8dcc0, 4); rod(g, [KX + a, y(a), ROPE + s * 2.2], [KX + a, y(a) + 1, ROPE + s * 2.2], 0.022, 0xe8dcc0, 4); } for (const e of [-1, 1]) tube(g, 0.11, 0.13, 1.4, POST, KX + e * (KIN - 1.35), KY + 0.6, ROPE + s * 2.25, 6); }
    for (const [x, z, h, t] of [[KX - 3.6, 473, 6.4, 0.8], [KX + 3.8, 481, 7.2, -0.9], [KX - 3.7, 488, 6.6, 0.9], [KX - 20, 472, 7.4, -1.2], [KX + 20.4, 476, 6.8, 1.1], [KX + 20, 490, 7.6, 1.4], [KX - 20.6, 486, 7, -1]]) palm(g, x, bare(x, z) - 0.2, z, h, t);
    for (const [x, z, a, c] of [[KX - 1, 508.5, 0.5, 0xf0b93a], [KX + 24, 512, -0.8, 0xc2452f], [KX - 24, 520, 1.3, 0xf4efe4]]) { const q = group(g, x, 8.78, z, a), H = new THREE.SphereGeometry(1, 8, 5, 0, PI * 2, PI / 2, PI / 2); H.scale(0.62, 0.5, 2.3); put(q, H, c, 0, 0.36, 0); put(q, new THREE.CylinderGeometry(1, 1, 0.03, 12).scale(0.56, 1, 2.1), POST, 0, 0.14, 0); for (const k of [-0.9, 0.6]) box(q, 1.05, 0.05, 0.26, 0x9a744c, 0, 0.32, k); }
    for (const z of [474.5, 483, 501, 507, 516]) for (let i = -5; i <= 5; i++) bulbs.push(new THREE.IcosahedronGeometry(0.13, 0).translate(KX + i * 1.7, KY + 4.4 - 1 * (1 - (i / 5) ** 2), z));
  },
  cinder(T, g, { bulbs, pools, height, root }) {
    root.add(cinderGround(height)); for (const s of T.seats) bench(g, s, bed(s[1]));
    // The bridges: boards on two long timbers, with a brace each side out of the wall.
    for (const S of SPANS) { const l = REACH * 2, t = Math.atan((S.b - S.a) / l), q = group(g, 3, (S.a + S.b) / 2, S.z, 0); q.rotation.z = t; const n = Math.round(l / 0.45); for (let i = 0; i < n; i++) box(q, l / n - 0.02, 0.12, HB * 2, i % 2 ? 0x8a5a3c : 0x7d5036, -l / 2 + (i + 0.5) * l / n, -0.06, 0); for (const s of [-1, 1]) { box(q, l, 0.36, 0.2, 0x5a3a28, 0, -0.3, s * 1.1); for (const e of [-1, 1]) rod(g, [3 + e * 17.4, spanY(S, 3 + e * 17) - 2.8, S.z + s * 1.1], [3 + e * 12, spanY(S, 3 + e * 12) - 0.4, S.z + s * 1.1], 0.13, 0x5a3a28, 6); } }
    // The pools: a ring of lava stones, the water, somebody else's towel, and steam off it.
    const steam = [], wet = []; for (const [x, z, r] of POOLS) { const y = bed(z), n = Math.round(r * 6); for (let i = 0; i < n; i++) { const a = i * PI * 2 / n; put(g, new THREE.IcosahedronGeometry(0.42 + 0.1 * (i * 7 % 3), 0).scale(1, 0.8, 1), [0x57504e, 0x4a4442, 0x635b57][i % 3], x + Math.cos(a) * r, y + 0.18, z + Math.sin(a) * r); } wet.push(new THREE.CircleGeometry(r, 18).rotateX(-PI / 2).translate(x, y + 0.36, z)); box(g, 0.7, 0.05, 0.4, [0xe59ac0, 0xf2c14e, 0x5a8fd0][steam.length % 3], x - Math.sign(x - 3) * r * 0.75, y + 0.58, z + r * 0.75, 0, 0.6, 0);
      for (let i = 0; i < 4; i++) steam.push([x, y, z, i / 4, r]); }
    const w = new THREE.Mesh(merge(wet), new THREE.MeshLambertMaterial({ color: 0x5fd0cf, emissive: 0x1d6664 })); root.add(w);
    const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, depthWrite: false }), steam.length), M = new THREE.Matrix4(); puffs.frustumCulled = false; root.add(puffs);
    // Strings of lights from shop to shop.
    for (const z of [697, 681, 671.5, 656]) for (let i = -6; i <= 6; i++) bulbs.push(new THREE.IcosahedronGeometry(0.13, 0).translate(3 + i * 1.8, bed(z) + 4.6 - 1.2 * (1 - (i / 6) ** 2), z));
    let t = 0; return { frame(dt, day) { t += dt; steam.forEach(([x, y, z, p, r], i) => { const q = (t * 0.11 + p) % 1, s = (0.35 + q * 0.95) * Math.sin(Math.min(1, q * 4) * PI / 2) * (1 - Math.max(0, q - 0.75) * 4) + 0.001; M.makeScale(s, s * 0.85, s).setPosition(x + Math.sin(i * 2.4) * r * 0.4 + q * 0.9, y + 0.6 + q * 4.2, z + Math.cos(i * 2.4) * r * 0.4); puffs.setMatrixAt(i, M); }); puffs.instanceMatrix.needsUpdate = true; puffs.material.color.setScalar(day); } };
  },
  spill(T, g, { pools, height, root }) {
    const STONE = 0x8d8c86, WOOD = 0x6b4a30, RUST = 0x5a4632, bare = (u, d) => height(...dat(u, d), false), pt = (u, d, y) => { const [x, z] = dat(u, d); return [x, y, z]; };
    for (const s of T.seats) bench(g, s, DY);
    // The dam's face, down as far as the cliff leaves it bare; and what the houses and the platform are held up by.
    for (let u = -31; u < 65; u += 4) { if (u > 0 && u < 9) continue; const h = Math.min(16, DY - bare(u + 2, D1 + 2.4) + 3), [x, z] = dat(u + 2, D1 + 0.3); box(group(g, x, DY - 1.4, z, DA), 1.6, h, 4.02, STONE, 0, -h / 2, 0); }
    const brace = (u, d, y) => { const f = bare(u, D1 + 2.2) - 5; rod(g, pt(u, d, y), pt(u, D1 + 0.8, Math.min(f, y - 7)), 0.2, WOOD, 6); const b = bare(u, d); if (y - b < 34) rod(g, pt(u, d, y), pt(u, d, b - 1), 0.18, WOOD, 6); };
    // Each house stands on a stone foot built up off the rock, however far down that is (Finn, 2026-12-29, of the first one, a big house on two thin poles: "I'm detecting a little bit of slop here").
    for (const h of T.houses) {
      const mid = (h.x - dat(0, 0)[0]) * Math.sin(DA) + (h.z - dat(0, 0)[1]) * Math.cos(DA), top = DY - 2.9, half = h.w / 2 - 0.5, out = D1 + 7.7, foot = Math.min(...[-half, 0, half].map(q => bare(mid + q, out))) - 1;
      for (let y = top, k = 0; y > foot; y -= 4.5, k++) { const g0 = k * 0.22, d0 = D1 - 1, d1 = out + g0; box(group(g, ...pt(mid, (d0 + d1) / 2, y), DA), d1 - d0, Math.min(4.5, y - foot), 2 * (half + g0), k % 2 ? 0x868680 : STONE, 0, -Math.min(4.5, y - foot) / 2, 0); }   // wider a step at a time
    }
    for (const u of [LOOK.u0 + 0.4, LOOK.u1 - 0.4]) brace(u, LOOK.d1 - 0.5, DY - 0.3);
    { const n = 16; for (let i = 0; i < n; i++) box(group(g, ...pt(LOOK.u0 + (i + 0.5) * (LOOK.u1 - LOOK.u0) / n, (D1 + LOOK.d1) / 2, DY + 0.012), DOUT), 0.3, 0.03, LOOK.d1 - D1, i % 2 ? 0x936f4c : 0x80613f, 0, 0, 0); }
    // The way out for the water: an arch through the dam under the street, with a wooden trough to the top of the wheel.
    for (const s of [-1, 1]) box(group(g, ...pt(WHEEL.u + s * 3.2, D1 + 0.5, DY - 7), DA), 2.6, 12, 1.7, STONE, 0, 0, 0); box(group(g, ...pt(WHEEL.u, D1 + 0.5, DY - 0.75), DA), 2.4, 1.1, 8, 0xa5a398, 0, 0, 0); box(group(g, ...pt(WHEEL.u, D1 - 0.4, DY - 7.4), DA), 1, 11, 5, 0x3a3f42, 0, 0, 0);
    const spout = D1 + 4.6, F = group(g, ...pt(WHEEL.u, (D1 + spout) / 2, DY - 1.96), DOUT); box(F, 2.3, 0.14, spout - D1, WOOD, 0, -0.1, 0); for (const s of [-1, 1]) box(F, 0.12, 0.5, spout - D1, WOOD, s * 1.15, 0.1, 0);
    for (const s of [-1, 1]) { const u = WHEEL.u + s * 1.9; rod(g, pt(u, WHEEL.d, WHEEL.y), pt(u, D1 + 0.6, WHEEL.y - 1), 0.24, RUST, 6); rod(g, pt(u, WHEEL.d, WHEEL.y), pt(u, D1 + 1, WHEEL.y - 9), 0.24, RUST, 6); rod(g, pt(u, spout - 0.4, DY - 2.1), pt(u, WHEEL.d, WHEEL.y), 0.14, RUST, 5); }
    // The jetties' posts, and a boat at each.
    JETTY.forEach((u, i) => { for (const d of [-3, -7, -11.2]) for (const s of [-1, 1]) { const [x, y, z] = pt(u + s * 1.25, d, 0); rod(g, [x, LAKE - 4, z], [x, DY - 0.2, z], 0.1, WOOD, 6); } const q = group(g, ...pt(u + 2.5, -7.4, LAKE + 0.06), DOUT + 0.06), H = new THREE.SphereGeometry(1, 8, 5, 0, PI * 2, PI / 2, PI / 2); H.scale(0.62, 0.46, 2.1); put(q, H, i ? 0xe6c069 : 0xb0402f, 0, 0.36, 0); put(q, new THREE.CylinderGeometry(1, 1, 0.03, 12).scale(0.56, 1, 1.95), WOOD, 0, 0.16, 0); for (const k of [-0.9, 0.5]) box(q, 1.05, 0.05, 0.26, 0x9a744c, 0, 0.32, k); });
    // The wheel itself turns, so it is a mesh of its own; and the water: down the trough, over the wheel's far side and into the drop. One picture of streaks, sliding.
    const W = new THREE.Group(), R = WHEEL.r, n = 16; for (let i = 0; i < n; i++) { const a = i * PI * 2 / n, s = Math.sin(a), c = Math.cos(a), l = 2 * R * Math.tan(PI / n) + 0.05; for (const e of [-1, 1]) { const m = box(W, 0.16, 0.5, l, RUST, e * WHEEL.w / 2, c * R * 0.985, s * R * 0.985); m.rotation.x = a; if (i % 2) { const k = box(W, 0.14, R, 0.2, WOOD, e * WHEEL.w / 2, c * R / 2, s * R / 2); k.rotation.x = a; } } const p = box(W, WHEEL.w, 0.62, 0.07, WOOD, 0, c * (R - 0.1), s * (R - 0.1)); p.rotation.x = a + 0.35; }
    tube(W, 0.22, 0.22, WHEEL.w + 2, IRON, 0, 0, 0, 8).rotation.z = PI / 2; bakeFlat(W); W.children.forEach(m => { m.castShadow = true; }); W.position.set(...pt(WHEEL.u, WHEEL.d, WHEEL.y)); W.rotation.y = DOUT; root.add(W);
    const map = streaks();
    const foot = bare(WHEEL.u, D1 + 12), way = [[D1 - 1, DY - 1.86], [spout, DY - 1.86]]; for (let i = 0; i <= 12; i++) { const a = 0.05 + i * PI / 2 / 12 * 1.06; way.push([WHEEL.d + Math.sin(a) * (R + 0.34), WHEEL.y + Math.cos(a) * (R + 0.34)]); } { const [d, y] = way.at(-1); for (let i = 1; i <= 8; i++) way.push([d + i * 0.24, y - (y - foot) * (i / 8) ** 1.35]); }
    const lands = way.length; for (let d = way.at(-1)[0] + 0.4; d < D1 + 28 && bare(WHEEL.u, d - 0.8) > 2.5; d += 0.8) way.push([d, null]);   // then on down the rock into the sea, a skin of water on it
    const pos = [], uv = [], idx = []; let far = 0; way.forEach((p, i) => { const on = i >= lands, [d] = p, y = p[1] = Math.max(p[1] ?? 0, i > 15 ? bare(WHEEL.u, d) + 1 : 0); if (i) far += Math.hypot(d - way[i - 1][0], y - way[i - 1][1]); const w = 0.98 + Math.max(0, Math.min(i, lands) - 15) * 0.1 + (on ? (i - lands) * 0.09 : 0); for (const s of [-1, 1]) { pos.push(...pt(WHEEL.u + s * w, d, i > 15 ? Math.max(on ? 0 : y, bare(WHEEL.u + s * w, d) + 1) : y)); uv.push((s + 1) / 2, -far / 9); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); const water = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, depthWrite: false })); root.add(water);
    { const [x, z] = dat(12.6, 17); pools.push([x, DY, z, 3]); }
    let dry = false; return { still(yes = true) { dry = yes; water.visible = !yes; }, frame(dt, day) { if (dry) return; W.rotation.x = 0; W.children.forEach(m => { m.rotation.x += dt * 0.62; }); map.offset.y = (map.offset.y + dt * 0.55) % 1; water.material.color.setScalar(day); } };      // still(): the lake has run dry, and the wheel stands (Story mode's July)
  },
  strait(T, g, { signs, glass, pools, bulbs, drifts, height }) {
    // In the bridge's own frame: x across it (+ is the south side), z along it from its west end.
    const B = group(g, sat(0, 0)[0], DECK, sat(0, 0)[1], SA), RED = 0x9b3b2c, WHITE = 0xf1ebdc, TIMBER = 0x7d6248, SLATE = 0x54595e, PLANK = [0x8a6a48, 0x80613f, 0x936f4c], W = HALF, PITCH = 0.66, OUT = 0.75, PEAK = W * PITCH, L = SPAN, BAY = 3.1;
    const shops = T.houses.filter(h => h.hung).map(h => { const dx = h.x - B.position.x, dz = h.z - B.position.z; return { h, u: dx * Math.sin(SA) + dz * Math.cos(SA), s: Math.sign(dx * Math.cos(SA) - dz * Math.sin(SA)) }; }), open = (u, s) => !shops.some(q => q.s === s && Math.abs(q.u - u) < q.h.w / 2);
    for (let i = 0, n = Math.round(L / 0.42); i < n; i++) box(B, W * 2 + 0.2, 0.24, L / n - 0.015, PLANK[i * 7 % 3], 0, -0.12, (i + 0.5) * L / n);
    for (const x of [-4.4, -1.5, 1.5, 4.4]) box(B, 0.36, 0.55, L, 0x5a4632, x, -0.5, L / 2);
    // What holds it up: stone at both ends and three trestles in the water, and struts out to the shops.
    for (const u of [1.1, L - 1.1]) box(B, W * 2 + 0.6, 5.4, 2.6, 0x8d8c86, 0, -3.4, u);
    for (const u of [24.8, 36.8]) { for (const x of [-4.4, -1.5, 1.5, 4.4]) rod(B, [x * 1.12, WATER - DECK - 1.6, u], [x, -0.7, u], 0.2, DARK, 6); box(B, W * 2, 0.3, 0.3, DARK, 0, -0.9, u); box(B, W * 2 + 0.6, 0.26, 0.26, DARK, 0, -4.6, u); }
    for (const { h, u, s } of shops) for (const q of [-3.4, 0, 3.4]) { rod(B, [s * (W - 0.4), -5, u + q], [s * (W + HUNG - 0.7), -2.9, u + q], 0.13, DARK, 5); }
    // The frame: posts, tie beams with braces, and red boards low and high along the open bays, with the lattice between.
    const m = Math.round(L / BAY), bay = L / m;
    for (let i = 0; i <= m; i++) { const u = Math.min(L - 0.16, Math.max(0.16, i * bay)); box(B, W * 2, 0.24, 0.24, TIMBER, 0, EAVE - 0.05, u); rod(B, [0, EAVE, u], [0, EAVE + PEAK - 0.15, u], 0.1, TIMBER, 4); for (const s of [-1, 1]) if (!shops.some(q => q.s === s && Math.abs(q.u - u) < q.h.w / 2 - 0.5)) { box(B, 0.24, EAVE, 0.24, WHITE, s * (W - 0.02), EAVE / 2, u); rod(B, [s * (W - 0.1), EAVE - 1.1, u], [s * (W - 1.2), EAVE - 0.05, u], 0.08, TIMBER, 4); } }
    const runs = s => { const cut = shops.filter(q => q.s === s).map(q => [q.u - q.h.w / 2, q.u + q.h.w / 2]).sort((a, b) => a[0] - b[0]), out = []; let u = 0; for (const [a, b] of cut) { out.push([u, a]); u = b; } out.push([u, L]); return out; };
    for (const s of [-1, 1]) for (const [a, b] of runs(s)) { const l = b - a, c = (a + b) / 2; box(B, 0.16, 1.05, l, RED, s * (W + 0.1), 0.45, c); box(B, 0.16, 0.62, l, RED, s * (W + 0.1), EAVE - 0.31, c); box(B, 0.3, 0.1, l, WHITE, s * (W + 0.08), 1.02, c); box(B, 0.24, 0.1, l, WHITE, s * (W + 0.1), EAVE - 0.66, c); }
    for (const s of [-1, 1]) for (const u of [2.4, L - 2.4]) if (open(u, s)) for (const q of [-1, 1]) for (const k of [-1.5, 0, 1.5]) rod(B, [s * (W + 0.1), 1.05, u + k - q * 0.75], [s * (W + 0.1), EAVE - 0.65, u + k + q * 0.75], 0.045, TIMBER, 4);
    // The roof: two long slopes, and a gable run out over each shop that meets them.
    const run = Math.hypot(W + OUT, (W + OUT) * PITCH), tilt = Math.atan(PITCH);
    for (const s of [-1, 1]) { const x = s * (W + OUT) / 2, y = EAVE + PEAK - (W + OUT) * PITCH / 2 + 0.12; box(B, run, 0.16, L + 1.6, SLATE, x, y, L / 2, 0, 0, -s * tilt); drifts.push([B, new THREE.BoxGeometry(run - 0.1, 0.16, L + 1.5).rotateZ(-s * tilt), x + s * 0.08, y + 0.13, L / 2]); for (const z of [-0.8, L + 0.8]) box(B, run, 0.3, 0.1, WHITE, x, y - 0.1, z, 0, 0, -s * tilt); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) box(B, run / 9 - 0.03, 0.05, L, [0xd2ab78, 0xc79f6c, 0xdab583][(i * 2 + (s > 0 ? 1 : 0)) % 3], s * (i + 0.5) * (W + OUT) / 9, EAVE + PEAK - (i + 0.5) * (W + OUT) / 9 * PITCH - 0.02, L / 2, 0, 0, -s * tilt);      // boarded in pale wood underneath
    box(B, 0.4, 0.12, L + 1.6, 0x43484c, 0, EAVE + PEAK + 0.24, L / 2);
    for (const { h, u, s } of shops) { const y = h.h + h.rise + 0.16, w = h.w / 2 + 0.45, low = y - w * h.rise / (h.w / 2), slope = q => W - (q - EAVE - 0.2) / PITCH, x0 = s * (W + 0.4), x1 = s * slope(y), x2 = s * slope(low); for (const e of [-1, 1]) facets(B, [[[x0, y, u], [x1, y, u], [x0, low, u + e * w]], [[x1, y, u], [x2, low, u + e * w], [x0, low, u + e * w]]], shade(SLATE, 0.94)); }
    // The ends: red boards with white corners, and the name.
    for (const [z, e] of [[0, -1], [L, 1]]) { for (const s of [-1, 1]) { box(B, 1.5, EAVE + 0.6, 0.3, RED, s * (W - 0.35), EAVE / 2 - 0.3, z + e * 0.1); box(B, 0.22, EAVE + 0.6, 0.4, WHITE, s * (W - 1.12), EAVE / 2 - 0.3, z + e * 0.1); box(B, 0.26, EAVE + 0.6, 0.42, WHITE, s * (W + 0.36), EAVE / 2 - 0.3, z + e * 0.1); }
      const s = new THREE.Shape([new THREE.Vector2(-W - 0.35, 0), new THREE.Vector2(W + 0.35, 0), new THREE.Vector2(0, PEAK + 0.2)]); put(B, new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false }).translate(0, 0, -0.12), RED, 0, EAVE - 0.05, z + e * 0.1); box(B, W * 2 + 0.8, 0.26, 0.4, WHITE, 0, EAVE, z + e * 0.12);
      const [x, zz] = sat(z + e * 0.3, 0); signs.add('THE LONG ROOM', '', WHITE, 0x7c2418, 5.6, 1.05, x, DECK + EAVE + 0.95, zz, e > 0 ? SA : SA + PI, 0, 0); }
    // Lanterns down the middle, off the beams.
    for (let i = 0; i < 8; i++) { const u = (i + 0.5) * L / 8, [x, z] = sat(u, 0); rod(B, [0, EAVE + PEAK, u], [0, EAVE - 0.55, u], 0.02, IRON, 4); put(B, new THREE.ConeGeometry(0.26, 0.2, 8), IRON, 0, EAVE - 0.55, u); bulbs.push(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 8).translate(x, DECK + EAVE - 0.8, z)); }
    for (const [x, z, a] of T.seats) bench(g, [x, z, a], DECK);
    // The boardwalk under it, on its posts.
    for (let i = 1; i < BOARDS.length; i++) { const [ax, az, ay] = BOARDS[i - 1], [bx, bz, by] = BOARDS[i], l = Math.hypot(bx - ax, bz - az), h = Math.atan2(bx - ax, bz - az), n = Math.max(1, Math.round(l / 0.4)), q = group(g, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, h); q.rotation.set(-Math.atan2(by - ay, l), h, 0, 'YXZ');
      for (let k = 0; k < n; k++) box(q, 3, 0.1, l / n + 0.03, PLANK[(k + i) % 3], 0, -0.05, -l / 2 + (k + 0.5) * l / n); for (const s of [-1, 1]) { box(q, 0.14, 0.24, l + 0.2, 0x5a4632, s * 1.2, -0.2, 0); box(q, 0.12, 0.1, l + 0.1, WHITE, s * 1.45, 0.05, 0); }
      if (i % 2) for (const s of [-1, 1]) { const x = ax + Math.cos(h) * s * 1.25, z = az - Math.sin(h) * s * 1.25; rod(g, [x, height(x, z, false) - 0.8, z], [x, ay - 0.1, z], 0.11, DARK, 5); } }
    // Two canoes tied up under the shops, and one more on its way out of the light.
    for (const [u, v, a, c] of [[22.4, 1.5, 0.12, 0xc2452f], [22.6, 7.4, -0.1, 0x3f6b5a], [30, -13, 1.1, 0xe6c069]]) { const [x, z] = sat(u, v), q = group(g, x, WATER + 0.06, z, SA + PI / 2 + a), H = new THREE.SphereGeometry(1, 8, 5, 0, PI * 2, PI / 2, PI / 2); H.scale(0.45, 0.42, 2.4); put(q, H, c, 0, 0.3, 0); put(q, new THREE.CylinderGeometry(1, 1, 0.03, 12).scale(0.4, 1, 2.25), 0x6b4a30, 0, 0.12, 0); for (const k of [-1, 1]) box(q, 0.8, 0.05, 0.24, 0x9a744c, 0, 0.28, k * 1.1); }
  },
  cable(T, g, { signs, glass, pools, drifts }) {
    for (const s of T.seats) bench(g, s, Y);
    // The bed the cabins come down over, where they are too low to ride under.
    { const [x, z] = at(16, 0), q = group(g, x, Y, z, A); box(q, 8.4, 0.5, 12, 0x8d8578, 0, 0.2, 0); box(q, 7.8, 0.1, 11.4, 0x4a3a2a, 0, 0.45, 0); for (let i = 0; i < 15; i++) for (let j = 0; j < 21; j++) put(q, new THREE.IcosahedronGeometry(0.2 + 0.05 * ((i + j) % 3), 0), (i + j) % 2 ? 0x4f7a3c : FLOWERS[Math.floor(j / 3 + i / 5) % 4], -3.6 + i * 0.51, 0.58, -5.4 + j * 0.54); drifts.push([q, new THREE.BoxGeometry(7.9, 0.55, 11.5), 0, 0.62, 0]); }
    // The gate the cabins go out by: two towers, a room over the street between them with a clock each way, and its own steep roof.
    const [x, z] = at(GATE, 0), q = group(g, x, Y, z, A), H = 15.4, STONE = 0xc9b89d, ROOF = 0x7a4238;
    for (const s of [-1, 1]) { box(q, 2.4, H + 3.6, 3, STONE, s * 7.6, (H + 3.6) / 2 - 0.6, 0); box(q, 2.8, 0.8, 3.4, 0x8d8578, s * 7.6, 0.2, 0); for (const y of [4.4, 9.4, H]) box(q, 2.7, 0.26, 3.3, CREAM, s * 7.6, y, 0); put(q, new THREE.ConeGeometry(2.3, 3.6, 4).rotateY(PI / 4), ROOF, s * 7.6, H + 4.7, 0); rod(q, [s * 7.6, H + 6.4, 0], [s * 7.6, H + 7.6, 0], 0.05, IRON); box(q, 0.8, 0.36, 0.04, 0xc99a3a, s * 7.6 + 0.4, H + 7.3, 0);
      for (const e of [-1, 1]) for (const y of [2.6, 7, 12]) { box(q, 0.9, 1.7, 0.1, CREAM, s * 7.6, y, e * 1.5); const p = new THREE.PlaneGeometry(0.6, 1.4).rotateY(e > 0 ? 0 : PI).translate(s * 7.6, y, e * 1.58); q.updateWorldMatrix(true, false); glass.push(p.applyMatrix4(q.matrixWorld)); }
      rod(q, [s * 6.4, H - 2, 0], [s * 4.2, H, 0], 0.2, DARK, 4); }
    box(q, 12.9, 3, 2.6, 0x3f6b5a, 0, H + 1.5, 0); box(q, 13, 0.4, 2.9, DARK, 0, H + 0.1, 0); for (const e of [-1, 1]) { const l = Math.hypot(1.7, 2); box(q, 13, 0.2, l + 0.3, ROOF, 0, H + 4, e * 0.88, e * Math.atan2(2, 1.7), 0, 0); drifts.push([q, new THREE.BoxGeometry(12.9, 0.2, l + 0.1).rotateX(e * Math.atan2(2, 1.7)), 0, H + 4.12, e * 1]); }
    for (const e of [-1, 1]) { const d = group(q, 0, H + 1.6, e * 1.36, e > 0 ? 0 : PI); put(d, new THREE.CylinderGeometry(1.25, 1.25, 0.14, 20).rotateX(PI / 2), CREAM); for (let i = 0; i < 12; i++) box(d, i % 3 ? 0.05 : 0.1, 0.2, 0.04, IRON, Math.sin(i * PI / 6) * 1, Math.cos(i * PI / 6) * 1, 0.09).rotation.z = -i * PI / 6; for (const [l, w, a] of [[0.6, 0.1, -1.05], [0.9, 0.07, 1.05]]) box(d, w, l, 0.03, IRON, Math.sin(a) * l * 0.42, Math.cos(a) * l * 0.42, 0.1).rotation.z = -a;
      for (const u of [-4.6, -3, 3, 4.6]) { box(q, 1.1, 1.6, 0.08, CREAM, u, H + 1.6, e * 1.32); const p = new THREE.PlaneGeometry(0.8, 1.3).rotateY(e > 0 ? 0 : PI).translate(u, H + 1.6, e * 1.38); glass.push(p.applyMatrix4(q.matrixWorld)); } }
    const f = (e, words) => signs.add(words, '', CREAM, 0x7a2f26, 5.2, 0.7, x + Math.sin(A) * e * 1.62, Y + H - 0.55, z + Math.cos(A) * e * 1.62, e > 0 ? A : A + PI, 0, 0); f(-1, 'CABLE STREET'); f(1, 'CABLE STREET');
    pools.push([x, Y, z, 4.5]);
  },
  infield(T, g, { signs, glass, pools, drifts, root, height }) {
    root.add(velodromeGround(height)); for (const s of T.seats) bench(g, s, STREET);
    const O = group(g, C[0], BASE, C[1], 0), WHITE = 0xf6f1e4, TEAL = 0x3f6b5a, RUST = 0xa86a50, BLUE = 0x2c4556, V = 0xc2452f;
    // The café tower on the green: a round room at the bottom, a gallery level with the street, a lamp-lit room on that.
    tube(O, 3, 3.1, TOP - GREEN, CREAM, 0, (TOP + GREEN) / 2, 0, 12); tube(O, 5, 5, 0.34, RUST, 0, TOP - 0.18, 0, 16); tube(O, 2.95, 2.95, 3, CREAM, 0, TOP + 1.5, 0, 12); tube(O, 4.7, 4.7, 0.26, WHITE, 0, TOP + 3.1, 0, 16); put(O, new THREE.ConeGeometry(4.4, 2.4, 12), TEAL, 0, TOP + 4.4, 0); tube(O, 0.06, 0.06, 2, IRON, 0, TOP + 6.2, 0, 6); box(O, 1.3, 0.7, 0.04, V, 0.68, TOP + 6.7, 0); drifts.push([O, new THREE.ConeGeometry(4.45, 2.4, 12), 0, TOP + 4.52, 0]);
    O.updateWorldMatrix(true, false); for (let i = 0; i < 12; i++) { const a = (i + 0.5) * PI / 6; for (const [y, h] of [[GREEN + 1.6, 1.9], [TOP + 1.6, 1.9]]) { if (i % 3 === 1 && y < 0) continue; const f = group(O, Math.sin(a) * 3.03, y, Math.cos(a) * 3.03, a); box(f, 1.15, h + 0.24, 0.12, WHITE, 0, 0, -0.03); const p = new THREE.PlaneGeometry(0.92, h).translate(0, 0, 0.05); f.updateWorldMatrix(true, false); glass.push(p.applyMatrix4(f.matrixWorld)); } const q = i * PI / 6; tube(O, 0.09, 0.09, TOP - GREEN, WHITE, Math.sin(q) * 4.6, (TOP + GREEN) / 2, Math.cos(q) * 4.6, 6); }
    // The bridge to it over the finish line, with its name along both sides.
    for (const s of [-1, 1]) { box(O, UPPER - 4.6, 0.7, 0.12, V, (UPPER + 4.6) / 2, TOP - 0.42, s * 1.42); const [x, z] = [C[0] + R + W / 2, C[1] + s * 1.5]; signs.add('INFIELD', '', WHITE, V, 4.6, 0.62, x, STREET - 0.42, z, s > 0 ? 0 : PI, 0, 0); }
    // The gate the ramp leaves from.
    { const z = T.start.b, q = group(O, 0, TOP + HI, z, 0); for (const s of [-1, 1]) { box(q, 0.9, 5, 1, CREAM, s * 3.2, 2.5, 0); box(q, 1.2, 0.4, 1.3, 0x8d8578, s * 3.2, 0.2, 0); } box(q, 7.6, 1.5, 1.2, CREAM, 0, 5.4, 0); for (const e of [-1, 1]) box(q, 8, 0.16, 1.5, TEAL, 0, 6.42, e * 0.56, e * 0.6); drifts.push([q, new THREE.BoxGeometry(7.8, 0.14, 1.9), 0, 6.72, 0]);
      for (const e of [-1, 1]) signs.add('START', '', WHITE, V, 4.4, 0.9, C[0], STREET + HI + 5.4, C[1] + z + e * 0.62, e > 0 ? 0 : PI, 0, 0); pools.push([C[0], STREET + HI, C[1] + z, 4]); }
    // The tunnel's mouths, and the name over the way in.
    for (const b of [L + R - 1.2, L + UPPER + 1.1]) { const y = lie(0, b); box(O, LANE * 2 + 1, 0.55, 0.35, 0xc9c1b0, 0, y - 0.3, b); } signs.add('VELODROME', 'mind your head', WHITE, V, 4, 0.8, C[0], STREET - 0.5, C[1] + L + UPPER + 1.32, 0, 0, 0);
    for (const s of T.lamps.slice(0, 8)) pools.push([s[0], STREET, s[1], 4]); for (const s of [-1, 1]) pools.push([C[0] + s * 22.6, BASE + 1.2, C[1], 5]);
    for (const [u, b] of [[-5.5, -9], [6, -12], [5.4, 9.5], [-3.5, 13]]) { const q = group(O, u, GREEN, b, 0); tube(q, 0.14, 0.2, 1.9, DARK, 0, 0.95, 0, 6); put(q, new THREE.IcosahedronGeometry(1.35, 0), 0x6f9a44, 0, 2.7, 0); put(q, new THREE.IcosahedronGeometry(0.95, 0), 0x86a94a, 0.6, 3.3, 0.3); }
  },
};
