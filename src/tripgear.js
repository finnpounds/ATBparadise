// What you take on a trip, as the Pack tab draws it in your bags and on its tiles (packview.js; Finn, 2027-01-01: "make a cool visual menu"): a tent, a sleeping bag, a stove. Metres, each round its own
// middle, its long way along x. Shapes of our own, by eye. What rides on the open racks out on the trail is bikeMesh.js thingMesh, which is plainer.
import * as THREE from '../vendor/three.module.js';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
const mesh = (g, geo, m, p = [0,0,0], r = [0,0,0]) => { const o = new THREE.Mesh(geo, typeof m === 'number' ? M(m) : m); o.position.set(...p); o.rotation.set(...r); g.add(o); return o; };
const cyl = (r, h, n = 28, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n), H = Math.PI / 2;
const roll = (g, r, l, c, strap, end) => { // a stuffed roll, soft at its ends
  const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * 2 - 1, e = Math.pow(1 - Math.pow(Math.abs(t), 9), 0.5); pts.push(new THREE.Vector2(r * e * (1 + 0.025 * Math.sin(i * 1.9)), t * l / 2)); }
  mesh(g, new THREE.LatheGeometry(pts, 32), c, [0,0,0], [0,0,H]);
  for (const s of [-1, 1]) { mesh(g, new THREE.TorusGeometry(r * 1.02, r * 0.045, 8, 36), strap, [s * l * 0.24, 0, 0], [0, H, 0]); mesh(g, new THREE.BoxGeometry(r * 0.28, r * 0.12, r * 0.3), 0x15100c, [s * l * 0.24, r * 0.72, r * 0.72], [-0.78 + H, 0, 0]); }
  for (const s of [-1, 1]) mesh(g, cyl(r * 0.55, l * 0.02), end, [s * l * 0.5, 0, 0], [0, 0, H]);
};
const sack = (g, r, l, c, strap, end) => { roll(g, r, l, c, strap, end); for (let i = -2; i <= 2; i++) mesh(g, new THREE.TorusGeometry(r * 0.995, r * 0.02, 6, 36), end, [i * l / 6, 0, 0], [0, H, 0]); };     // quilted
const poles = (g, n, r = 0.062) => { for (let i = 0; i < n; i++) mesh(g, cyl(0.0055, r * 6, 10), 0xc9d0d6, [0, r + (i % 2) * 0.008, (i - (n - 1) / 2) * 0.012], [0, 0, H]); for (const x of [-0.05, 0.05]) mesh(g, new THREE.TorusGeometry(0.02, 0.003, 6, 20), 0x2b1d14, [x, r + 0.004, 0], [0, H, 0]); };
const box = (g, w, h, d, c, at, turn) => mesh(g, new THREE.BoxGeometry(w, h, d), c, at, turn);
const GEAR = {
  tent(g) { roll(g, 0.062, 0.33, 0xd9852b, 0x2b1d14, 0xb5651a); poles(g, 4); },
  tarp(g) { roll(g, 0.045, 0.28, 0x5f7a4a, 0x2b1d14, 0x465c36); poles(g, 1, 0.045); },
  bivy(g) { roll(g, 0.05, 0.24, 0x56657a, 0xf0b429, 0x3e4a5b); },
  hammock(g) { roll(g, 0.05, 0.2, 0xc2412a, 0x2b1d14, 0x8f2d1b); for (const s of [-1, 1]) { mesh(g, new THREE.TorusGeometry(0.03, 0.005, 6, 20), 0x1b1c1e, [s * 0.13, 0, 0], [0, 0, 0]); } },
  three(g) { sack(g, 0.082, 0.24, 0x35618e, 0xf0b429, 0x274a6e); },
  winter(g) { sack(g, 0.1, 0.27, 0x8a2f3c, 0xf4e9cd, 0x64202b); },
  flannel(g) { sack(g, 0.098, 0.28, 0x7a4a2a, 0xe2b32c, 0x57331b); },
  quilt(g) { sack(g, 0.055, 0.18, 0x5f8a7a, 0xf4e9cd, 0x456a5d); },
  stove(g) { mesh(g, cyl(0.055, 0.066, 32, 0.05), M(0xb3b9bd, { metalness: 0.65, roughness: 0.35 }), [0, 0.018, 0]); mesh(g, cyl(0.0565, 0.006, 32), M(0xd5dadd, { metalness: 0.6, roughness: 0.3 }), [0, 0.053, 0]); mesh(g, cyl(0.008, 0.014, 16), 0x1b1c1e, [0, 0.063, 0]);
    mesh(g, new THREE.TorusGeometry(0.024, 0.0032, 8, 24, Math.PI), 0xc2412a, [0.057, 0.02, 0], [0, 0, -H]); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; mesh(g, new THREE.BoxGeometry(0.05, 0.004, 0.008), 0x3a3d40, [Math.cos(a) * 0.032, -0.019, Math.sin(a) * 0.032], [0, -a, 0]); }
    mesh(g, cyl(0.009, 0.022, 14), 0xc9a44a, [0, -0.028, 0]); mesh(g, new THREE.SphereGeometry(0.046, 28, 14, 0, 6.3, 0, H), 0x2c7043, [0, -0.075, 0]); mesh(g, cyl(0.046, 0.03, 28, 0.043), 0x2c7043, [0, -0.09, 0]); mesh(g, cyl(0.0464, 0.01, 28), 0xf4e9cd, [0, -0.084, 0]); },
  bottle(g) { const p = [[0,-.1],[.034,-.1],[.0365,-.094],[.0365,.02],[.032,.03],[.032,.042],[.0365,.052],[.0365,.066],[.022,.082],[0,.082]].map(a => new THREE.Vector2(...a)); mesh(g, new THREE.LatheGeometry(p, 32), M(0xf1ead6, { roughness: 0.5 })); mesh(g, cyl(0.0372, 0.05, 32), 0xc2412a, [0, -0.045, 0]); mesh(g, cyl(0.026, 0.016, 24), 0x2b1d14, [0, 0.082, 0]); mesh(g, cyl(0.009, 0.02, 16), 0xf1ead6, [0, 0.098, 0]); },
  food(g) { mesh(g, new THREE.BoxGeometry(0.11, 0.13, 0.055), 0xc9a06a); mesh(g, new THREE.BoxGeometry(0.112, 0.03, 0.06), 0xb3874f, [0, 0.06, 0]); mesh(g, new THREE.BoxGeometry(0.06, 0.045, 0.002), 0xf4e9cd, [0, -0.01, 0.0285]); mesh(g, cyl(0.014, 0.19, 12), 0xd9a35a, [0.03, 0.08, 0], [0, 0, -0.25]); mesh(g, new THREE.SphereGeometry(0.014, 12, 8), 0xd9a35a, [0.0535, 0.172, 0]); mesh(g, new THREE.SphereGeometry(0.03, 16, 12), 0xb0321d, [-0.028, 0.088, 0.004]); mesh(g, cyl(0.002, 0.014, 6), 0x3f2b17, [-0.028, 0.12, 0.004]); },
  tools(g) { roll(g, 0.032, 0.15, 0x7a5a36, 0x2b1d14, 0x5f4427); for (const [x, c] of [[-0.03, 0xc3cbd0], [0.0, 0xa9b1b6], [0.03, 0xc3cbd0]]) mesh(g, cyl(0.005, 0.03, 10), M(c, { metalness: .6, roughness: .35 }), [0.085, x * 0.5, x * 0.4], [0, 0, H]); },
  rod(g) { for (let i = 0; i < 3; i++) mesh(g, cyl(0.004 + i * 0.001, 0.5, 10), [0x6b4a2a, 0x7a5530, 0x5f4427][i], [0, i * 0.013, i * 0.006], [0, 0, H]); mesh(g, cyl(0.011, 0.11, 16), 0xd0a877, [-0.2, 0.026, 0.012], [0, 0, H]); mesh(g, cyl(0.026, 0.02, 24), 0x2b1d14, [-0.13, -0.014, 0.012], [H, 0, 0]); mesh(g, cyl(0.018, 0.024, 24), 0xc9a44a, [-0.13, -0.014, 0.012], [H, 0, 0]); for (const x of [-0.05, 0.16]) mesh(g, new THREE.BoxGeometry(0.014, 0.04, 0.03), 0xc2412a, [x, 0.013, 0.006]); },
  hot(g) { roll(g, 0.105, 0.44, 0xe6dcc0, 0x7a4a26, 0xcabd98); mesh(g, cyl(0.022, 0.36, 20), M(0x3a3d40), [0, 0.125, 0], [0, 0, H]); mesh(g, new THREE.BoxGeometry(0.13, 0.085, 0.075), 0x2f3335, [0, 0.0, 0.135]); mesh(g, new THREE.BoxGeometry(0.05, 0.045, 0.004), 0x7a2e18, [0, 0, 0.174]); },
  chair(g) { roll(g, 0.05, 0.34, 0x1f2937, 0xc9a44a, 0x141b26); mesh(g, new THREE.TorusGeometry(0.06, 0.006, 6, 20, Math.PI), 0xc9a44a, [0, 0.045, 0]); },
  raft(g) { roll(g, 0.07, 0.3, 0xe2b32c, 0x1b1c1e, 0xb98f1c); mesh(g, cyl(0.014, 0.05, 14), 0x1b1c1e, [0.06, 0.07, 0.02]); },
  oru(g) { box(g, 0.52, 0.28, 0.16, 0xeeeeea); box(g, 0.525, 0.028, 0.165, 0x3a3f44, [0, 0.05, 0]); box(g, 0.09, 0.022, 0.03, 0x1f2226, [0, 0.15, 0]); },
  beer(g) { for (let i = 0; i < 6; i++) { const at = [(i % 3 - 1) * 0.067, 0, (i < 3 ? -1 : 1) * 0.034]; mesh(g, cyl(0.032, 0.12, 20), M(0xc9a44a, { metalness: 0.5, roughness: 0.4 }), at); mesh(g, cyl(0.027, 0.006, 20), M(0xd5dadd, { metalness: 0.6, roughness: 0.3 }), [at[0], 0.063, at[2]]); } box(g, 0.21, 0.07, 0.142, 0x9b6a35, [0, -0.026, 0]); },
  cooler(g) { box(g, 0.27, 0.15, 0.17, 0x2f6a5a); box(g, 0.275, 0.035, 0.175, 0xf4e9cd, [0, 0.09, 0]); mesh(g, new THREE.TorusGeometry(0.07, 0.006, 6, 20, Math.PI), M(0xd5dadd, { metalness: 0.6, roughness: 0.3 }), [0, 0.105, 0]); },
  discs(g) { [0xf2c12e, 0xe0482f, 0x3f8fd9].forEach((c, i) => mesh(g, cyl(0.105, 0.017, 32), c, [0, (i - 1) * 0.019, 0])); },
  axe(g) { mesh(g, cyl(0.011, 0.4, 12), 0xb98652, [0, 0, 0], [0, 0, H]); box(g, 0.05, 0.1, 0.02, M(0x8d969c, { metalness: 0.6, roughness: 0.4 }), [0.16, -0.03, 0]); box(g, 0.34, 0.03, 0.006, M(0xc3cbd0, { metalness: 0.6, roughness: 0.35 }), [-0.02, 0.05, 0.02]); box(g, 0.12, 0.035, 0.022, 0xc2412a, [-0.2, 0.05, 0.02]); },
  longgun(g) { box(g, 0.2, 0.045, 0.026, 0x7a5530, [-0.17, -0.012, 0], [0, 0, 0.1]); box(g, 0.16, 0.03, 0.024, 0x7a5530, [0.03, 0, 0]); mesh(g, cyl(0.008, 0.36, 12), 0x26292c, [0.13, 0.014, 0], [0, 0, H]); mesh(g, new THREE.TorusGeometry(0.016, 0.003, 6, 16), 0x26292c, [-0.05, -0.022, 0]); },
  parcel(g) { box(g, 0.24, 0.13, 0.19, 0xb8925e); box(g, 0.245, 0.133, 0.013, 0xe8dcc4); box(g, 0.013, 0.133, 0.195, 0xe8dcc4); box(g, 0.07, 0.002, 0.05, 0xf4e9cd, [0.06, 0.067, 0.045]); },
  box(g) { box(g, 0.16, 0.08, 0.12, 0x6a5a48); },
};
export const gear = look => { const g = new THREE.Group(); (GEAR[look] ?? GEAR.box)(g); return g; };
