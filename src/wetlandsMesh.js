// The village under Steeple Water, the beavers' work and the swamp cabin of wetlands.js as drawn. Three meshes: the village, the ponds, the cabin.
import * as THREE from 'three';
import { Kit, SKIN } from './publicMesh.js';
import { WET } from './wetlands.js';

const SLATE = 0x4c5560, WHITE = 0xe9e4d6, STICK = [0x7a6248, 0x8d7455, 0x685340, 0x9a8464], MUD = 0x54453a, WARM = [1, 0.66, 0.3];
export function buildWetlands({ world }) {
  if (!WET) return null;
  const group = new THREE.Group(), kits = [], level = (x, z) => { const k = world.waterAt(x, z); return k < 0 ? world.height(x, z, false) : world.WATERS[k].y; }, night = [];
  const done = (K, x, y, z, o) => { const m = K.finish(o); m.position.set(x, y, z); m.updateMatrixWorld(true); group.add(m); kits.push(m); return m; };
  { // The village. y 0 is the lake.
    const [ox, oz, turn] = WET.church, oy = level(ox, oz), K = new Kit(41);
    K.in(0, 0, 0, turn, () => {
      K.box(-1.5, -3, -1.5, 1.5, 4.6, 1.5, WHITE, { tex: SKIN.CLAP, skip: 'd' }); K.box(-1.75, 4.6, -1.75, 1.75, 4.85, 1.75, 0xd8d2c2);
      K.box(-1.2, 4.85, -1.2, 1.2, 6.9, 1.2, WHITE, { tex: SKIN.CLAP }); K.box(-1.4, 6.9, -1.4, 1.4, 7.1, 1.4, 0xd8d2c2);
      K.lathe([[1.75, 0], [0.12, 6.2], [0, 6.3]], 4, SLATE, 0, 7.1, 0, { turn: 0.5, tex: SKIN.SHINGLE }); K.rod([0, 13.2, 0], [0, 14.6, 0], 0.04, 0x2f3438); K.rod([-0.55, 14.2, 0], [0.55, 14.2, 0], 0.035, 0xc9a24a); K.ball(0.13, 0, 14.6, 0, 0xc9a24a);
      for (const s of [0, 1, 2, 3]) K.in(0, 0, 0, s * Math.PI / 2, () => {
        K.lamp(WARM, () => K.box(-0.42, 5.3, 1.19, 0.42, 6.5, 1.23, 0x3c4650)); for (let i = 0; i < 5; i++) K.box(-0.46, 5.32 + i * 0.25, 1.22, 0.46, 5.4 + i * 0.25, 1.28, 0xd8d2c2);
        K.lathe([[0.62, 0], [0.62, 0.05], [0, 0.05]], 14, 0xf4efe0, 0, 0, 0); });
      K.in(0, 3.1, 1.52, 0, () => K.lathe([[0.72, 0], [0.72, 0.06], [0, 0.06]], 16, 0xf4efe0), Math.PI / 2); K.rod([0, 3.1, 1.6], [0.1, 3.62, 1.6], 0.03, 0x22262a); K.rod([0, 3.1, 1.6], [-0.36, 3.24, 1.6], 0.035, 0x22262a);      // the clock stopped at ten to twelve
      K.box(-1.52, 0.02, -1.52, 1.52, 0.3, 1.52, 0x76806c, { skip: 'ud' });                                                                                                              // the line the lake has left
      K.slab([[-3, -1.6], [3, -1.6], [0, 0.95]], -11, -1.5, SLATE, { tex: SKIN.SHINGLE });
    });
    for (const [x, z, a, up] of WET.houses) K.in(x - ox, 0, z - oz, a, () => {
      K.slab([[-2.9, up - 2.4], [2.9, up - 2.4], [0, up]], -3.6, 3.6, [SLATE, 0x6b4a3c, 0x5a6a5c][Math.abs(x | 0) % 3], { tex: SKIN.SHINGLE });
      K.box(0.5, up - 0.8, 1.4, 1.2, up + 1, 2.1, 0x8a5445, { tex: SKIN.BRICK }); K.box(0.42, up + 1, 1.32, 1.28, up + 1.12, 2.18, 0x6f4338);
    });
    WET.street.forEach(([x, z], i) => { const lean = [0.05, -0.09, 0.03, 0.12][i]; K.in(x - ox, 0, z - oz, turn, () => {                                                                       // street lamps, up to their necks
      K.rod([0, -2.5, 0], [0, 1.5, 0], 0.06, 0x2f3438, 6); K.box(-0.17, 1.5, -0.17, 0.17, 1.56, 0.17, 0x2f3438); K.lamp(WARM, () => K.box(-0.13, 1.56, -0.13, 0.13, 1.92, 0.13, 0xf3e6c0)); K.lathe([[0.24, 0], [0, 0.2]], 4, 0x2f3438, 0, 1.92, 0, { turn: 0.5 });
      if (i === 1) K.in(0, 1.1, 0.07, 0, () => K.sign('Church Street', 1.1, 0.24, { bg: 0x2f5a45, fg: '#f4efe0' }));
    }, 0, lean); });
    done(K, ox, oy, oz);
    // Windows lit down in the water: a soft patch on the surface over each house, up only after dark.
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec2 q; varying float n; void main(){ q = position.xz; n = instanceMatrix[3][0]; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float k, t; varying vec2 q; varying float n; void main(){ float r = length(q + .05 * vec2(sin(t + q.y * 9. + n), cos(t * .8 + q.x * 8. + n))); gl_FragColor = vec4(vec3(1., .62, .26) * k * pow(max(0., 1. - r), 1.8), 1.); }' }));
    const at = WET.houses.flatMap(([x, z, a]) => [-1, 1].map(s => [x + Math.cos(a) * s * 3.6, z - Math.sin(a) * s * 3.6, 2.1])).concat([[ox + Math.cos(turn) * 3.8, oz - Math.sin(turn) * 3.8, 2.8], [ox - Math.cos(turn) * 3.8 - Math.sin(turn) * 7, oz + Math.sin(turn) * 3.8 - Math.cos(turn) * 7, 2.6]], WET.street.map(([x, z]) => [x, z, 1.6]));
    const pools = new THREE.InstancedMesh(glow.geometry, glow.material, at.length), M = new THREE.Matrix4(); at.forEach(([x, z, r], i) => pools.setMatrixAt(i, M.makeScale(r, 1, r).setPosition(x - ox, 0, z - oz)));
    pools.position.set(ox, oy + 0.07, oz); pools.visible = false; pools.frustumCulled = false; group.add(pools); night.push((k, t) => { pools.visible = k > 0.02; glow.material.uniforms.k.value = 0.85 * k; glow.material.uniforms.t.value = t % 6283; });
  }
  { // The beavers': sticks thrown together, the same way every time.
    const [ox, oz] = WET.dams[0][0], oy = level(615, -372), K = new Kit(43), r = K.rand;
    const stick = (x, y, z, a, tip, L) => K.in(x, y, z, a, () => K.rod([0, 0, -L / 2], [0, 0, L / 2], 0.05 + r() * 0.05, STICK[(r() * 4) | 0], 4), tip);
    for (const [x, z] of WET.lodges) { const y = level(x, z) - oy, X = x - ox, Z = z - oz; K.lathe([[2.7, -0.7], [2.3, 0.25], [1.2, 1.15], [0, 1.5]], 9, MUD, X, y, Z, { turn: 0.2 });
      for (let i = 0; i < 54; i++) { const a = r() * 6.28, h = r(), q = 2.6 - h * 1.9; stick(X + Math.sin(a) * q, y + 0.05 + h * 1.25, Z + Math.cos(a) * q, a + (r() - 0.5) * 1.6, 0.55 + (r() - 0.5) * 0.5, 1.3 + r() * 1.2); } }
    for (const line of WET.dams) for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.atan2(b[0] - a[0], b[1] - a[1]), y = Math.max(level(...a), level(...b)) - oy;
      K.in((a[0] + b[0]) / 2 - ox, y, (a[1] + b[1]) / 2 - oz, w, () => K.slab([[-1.1, -1], [1.1, -1], [0.35, 0.35], [-0.35, 0.35]], -L / 2 - 0.3, L / 2 + 0.3, MUD));
      for (let k = 0; k < L * 5; k++) { const t = r(), s = (r() - 0.5) * 1.7; stick(a[0] + (b[0] - a[0]) * t + Math.cos(w) * s - ox, y + 0.42 - Math.abs(s) * 0.55, a[1] + (b[1] - a[1]) * t - Math.sin(w) * s - oz, w + 1.57 + (r() - 0.5) * 1.5, (s > 0 ? 0.5 : -0.5) * r(), 1.2 + r() * 1.3); } }
    done(K, ox, oy, oz);
  }
  { // The cabin: a room on posts, a porch, one lamp.
    const [x, z, a] = WET.cabin, y = Math.max(...[[-2, -2], [2, -2], [-2, 3], [2, 3]].map(([u, v]) => world.height(x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v, false))) + 0.35, K = new Kit(47);
    for (const u of [-2.1, 2.1]) for (const v of [-1.7, 1.7, 3.3]) K.box(u - 0.1, -2, v - 0.1, u + 0.1, v > 2 ? 2.3 : 0, v + 0.1, 0x5e4a34, { skip: 'd' });
    K.box(-2.4, -0.14, -2, 2.4, 0, 3.5, 0x8d7350, { skip: 'x' }); K.box(-2.2, 0, -1.8, 2.2, 2.4, 1.8, 0x7b8a78, { tex: SKIN.BOARDS });
    K.slab([[-2.7, 2.3], [2.7, 2.3], [0, 3.9]], -2.2, 2.1, 0x7d4a38, { tex: SKIN.SEAM }); K.face([[-2.6, 2.25, 3.6], [2.6, 2.25, 3.6], [2.6, 2.75, 1.8], [-2.6, 2.75, 1.8]], 0x7d4a38, { tex: SKIN.SEAM }); K.face([[2.6, 2.25, 3.6], [-2.6, 2.25, 3.6], [-2.6, 2.75, 1.8], [2.6, 2.75, 1.8]], 0x5b382c);
    K.box(-0.45, 0, 1.8, 0.45, 1.95, 1.86, 0x3f5a4a); for (const u of [-1.4, 1.4]) { K.box(u - 0.45, 0.9, 1.8, u + 0.45, 1.8, 1.84, WHITE); K.lamp(WARM, () => K.box(u - 0.38, 0.97, 1.83, u + 0.38, 1.73, 1.87, 0x3c4a52)); }
    K.box(1.3, 0, 2.2, 1.9, 0.42, 2.8, 0x9a7b52); K.box(1.3, 0.42, 2.2, 1.36, 1.1, 2.8, 0x9a7b52); K.rod([0.9, 2.25, 3.2], [0.9, 1.95, 3.2], 0.012, 0x2f3438); K.lamp(WARM, () => K.box(0.8, 1.7, 3.1, 1, 1.95, 3.3, 0xf3e6c0)); K.post(0.16, 1.7, 0x3a3f43, -1.4, 3.2, -0.8, 7);
    for (let i = 0; i < 4; i++) K.box(-0.7, -0.14 - (i + 1) * 0.2, 3.5 + i * 0.3, 0.7, -0.06 - (i + 1) * 0.2, 3.82 + i * 0.3, 0x8d7350);
    const m = done(K, x, y, z); m.rotation.y = a; m.updateMatrixWorld(true);
  }
  let white = -1, was = -1;
  group.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; }); group.updateMatrixWorld(true); group.updateMatrixWorld = () => {};      // none of it ever moves
  return { group, dress(look) { const s = Math.round(look.at(0, 0).snow * 10) / 10; if (s !== white) { white = s; for (const k of kits) k.userData.snow(s); } },
    frame(now, dark) { const k = Math.round(dark * 20) / 20; if (k !== was) { was = k; for (const m of kits) m.userData.night?.(k); } for (const f of night) f(k, now / 1000); } };
}
