// The helicopter as it is drawn, and the wash under it. One shell runs from the nose back into the tail boom, with a bubble you can see
// into: two seats, a stick, a panel, and whoever is flying. All of it that doesn't move is one mesh, the glass another (Finn, 2026-12-24:
// "spend more time on asset and animation"). Nose along +z, skids on y = 0, the bike's carrier out past the right-hand skid (-x). Looks only.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';

const RED = 0xc92a36, CREAM = 0xf2ead8, DARK = 0x2b2f35, METAL = 0x9aa1a8, GLASS = 0x1d2730;
const flat = c => new THREE.MeshLambertMaterial({ color: c });
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const put = (g, geo, c, at = [0, 0, 0], turn = [0, 0, 0]) => { const o = new THREE.Mesh(geo, flat(c)); o.position.set(...at); o.rotation.set(...turn); g.add(o); return o; };
const box = (g, w, h, d, c, at, turn) => put(g, new THREE.BoxGeometry(w, h, d), c, at, turn);
const tube = (g, a, b, r, c, r2 = r) => {
  const p = V(...a), q = V(...b), o = put(g, new THREE.CylinderGeometry(r2, r, p.distanceTo(q), 7), c);
  o.position.copy(p).lerp(q, 0.5); o.quaternion.setFromUnitVectors(UP, q.sub(p).normalize());
  return o;
};
// A flat shape in the y-z plane, `t` thick, points [z, y] round it.
const plate = (g, pts, t, c, x = 0) => {
  const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y))), geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
  return put(g, geo, c, [x - t / 2, 0, 0], [0, Math.PI / 2, 0]);
};

// The shell, ring by ring: [z, half as wide, half as high, its middle's height].
const HULL = [[2.28, 0.1, 0.1, 1.2], [2.17, 0.42, 0.36, 1.23], [1.88, 0.71, 0.64, 1.34], [1.45, 0.87, 0.81, 1.45], [0.95, 0.94, 0.88, 1.51], [0.35, 0.96, 0.9, 1.53], [-0.3, 0.92, 0.87, 1.55],
  [-0.85, 0.76, 0.72, 1.65], [-1.3, 0.5, 0.5, 1.79], [-1.75, 0.28, 0.3, 1.9], [-2.7, 0.2, 0.22, 1.98], [-4.35, 0.12, 0.14, 2.12], [-4.62, 0.05, 0.06, 2.15]];
const ROUND = 20;
const ringAt = (r, k) => { const [z, w, h, y] = HULL[r], a = k / ROUND * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), sq = q => Math.sign(q) * Math.abs(q) ** 0.86; return [w * sq(s), y + h * sq(c), z]; };   // k 0 at the top, a little squarer than round
function shell(body) {
  const at = ringAt;
  const heaps = {};
  for (let r = 0; r < HULL.length - 1; r++) for (let k = 0; k < ROUND; k++) {
    const mid = (k + 0.5) / ROUND, side = Math.abs(mid < 0.5 ? mid : 1 - mid) * 2;   // side: 0 at the top, 1 underneath
    // The bubble: all the nose down to the knees; a pillar up the middle behind the door line; the doors' windows behind it.
    const kind = r === 0 ? (side < 0.62 ? 'glass' : 'red') : r < 4 && side < 0.64 && !(r === 3 && side > 0.55) ? 'glass' : r === 5 && side > 0.18 && side < 0.52 ? 'pane' : side > 0.62 && side < 0.72 && r > 1 && r < 11 ? 'cream' : 'red';
    const [a, b, c, d] = [at(r, k), at(r, k + 1), at(r + 1, k + 1), at(r + 1, k)];
    (heaps[kind] ??= []).push(...a, ...d, ...b, ...b, ...d, ...c);
  }
  const mesh = (pts, m) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.computeVertexNormals(); const o = new THREE.Mesh(geo, m); body.add(o); return o; };
  mesh(heaps.red, flat(RED)); mesh(heaps.cream, flat(CREAM)); mesh(heaps.pane, flat(GLASS));
  // The frame between the panes: up the middle of the nose and over, and the hoop where the doors begin.
  for (let r = 0; r < 4; r++) { const [a, b] = [at(r, 0), at(r + 1, 0)]; tube(body, a, b, 0.028, RED); }
  for (const r of [2, 4]) for (let k = -6; k < 6; k++) tube(body, at(r, (k + ROUND) % ROUND), at(r, (k + 1 + ROUND) % ROUND), 0.026, RED);
  return heaps.glass;
}

// { body, rotor, tail, cowl, beacon, turn(angle, spin) }: turn both rotors, spin 0 (stood still) to 1 (flying), when the blades blur to a disc.
export function heliMesh() {
  const body = new THREE.Group(), g = new THREE.Group();
  const pane = shell(g);
  // Inside: the floor, the wall behind the seats, two seats, the panel on its stalk.
  box(g, 1.5, 0.06, 1.75, DARK, [0, 0.98, 1.05]);
  const wall = Array.from({ length: ROUND }, (_, k) => { const [x, y] = ringAt(5, k); return new THREE.Vector2(x * 0.97, 1.53 + (y - 1.53) * 0.97); });   // cut to the shell
  put(g, new THREE.ShapeGeometry(new THREE.Shape(wall)), 0x4a4038, [0, 0, 0.4]);
  for (const x of [-0.4, 0.4]) { box(g, 0.5, 0.16, 0.5, 0x6b4a34, [x, 1.16, 0.85]); box(g, 0.5, 0.68, 0.12, 0x7a563c, [x, 1.5, 0.56], [-0.14, 0, 0]); }
  box(g, 0.2, 0.34, 0.2, DARK, [0, 1.12, 1.72]); box(g, 0.62, 0.26, 0.14, DARK, [0, 1.34, 1.7], [-0.35, 0, 0]);
  for (const x of [-0.2, 0, 0.2]) box(g, 0.13, 0.13, 0.02, 0xe8e2cc, [x, 1.36, 1.615], [-0.35, 0, 0]);
  // Doors: the line of each, its handle; an air intake each side, and the exhaust.
  for (const s of [-1, 1]) {
    tube(g, [s * 0.945, 0.98, 0.38], [s * 0.78, 2.2, 0.38], 0.018, DARK); tube(g, [s * 0.9, 1.0, -0.32], [s * 0.73, 2.18, -0.32], 0.018, DARK);
    box(g, 0.05, 0.04, 0.16, METAL, [s * 0.975, 1.36, -0.15]);
    // The skids: two cross tubes bowed out from the belly, the long runners turned up at the front, a step.
    for (const z of [-0.55, 1.15]) { tube(g, [0, 0.72, z], [s * 0.55, 0.66, z], 0.045, METAL); tube(g, [s * 0.55, 0.66, z], [s * 0.95, 0.08, z], 0.045, METAL); }
    tube(g, [s * 0.95, 0.055, -1.25], [s * 0.95, 0.055, 1.75], 0.052, DARK); tube(g, [s * 0.95, 0.055, 1.75], [s * 0.95, 0.14, 2.02], 0.05, DARK); tube(g, [s * 0.95, 0.14, 2.02], [s * 0.95, 0.31, 2.16], 0.046, DARK, 0.03);
    tube(g, [s * 0.8, 0.36, 0.0], [s * 0.8, 0.36, 0.75], 0.035, DARK);
    plate(g, [[-3.35, 2.02], [-3.75, 2.02], [-3.75, 2.06], [-3.35, 2.06]], 0.62, CREAM, s * 0.38);              // the tailplane
    tube(g, [s * 0.16, 2.35, -1.1], [s * 0.24, 2.42, -1.55], 0.075, DARK, 0.085);
  }
  plate(g, [[-3.95, 2.1], [-4.5, 3.05], [-4.85, 3.05], [-4.62, 2.1]], 0.07, RED); plate(g, [[-4.33, 2.76], [-4.5, 3.05], [-4.85, 3.05], [-4.78, 2.76]], 0.076, CREAM);
  plate(g, [[-4.1, 2.08], [-4.5, 1.45], [-4.68, 1.45], [-4.6, 2.08]], 0.06, RED);
  tube(g, [0, 1.52, -4.55], [0, 1.4, -4.95], 0.02, METAL);                                                  // the tail's guard
  tube(g, [-0.02, 2.3, -4.35], [0.14, 2.3, -4.35], 0.05, METAL);
  tube(g, [0, 2.36, 0.3], [0, 2.98, 0.3], 0.06, METAL); put(g, new THREE.CylinderGeometry(0.17, 0.2, 0.07, 10), METAL, [0, 2.72, 0.3]);   // the mast
  for (const a of [0.6, 2.7, 4.8]) tube(g, [0.15 * Math.sin(a), 2.72, 0.3 + 0.15 * Math.cos(a)], [0.12 * Math.sin(a + 0.4), 2.95, 0.3 + 0.12 * Math.cos(a + 0.4)], 0.018, METAL);
  // The bike's carrier, out past the right skid: a rail, two arms, and an upright to strap it to.
  tube(g, [-1.45, 0.32, -0.85], [-1.45, 0.32, 1.45], 0.035, DARK);
  for (const z of [-0.5, 1.1]) { tube(g, [-0.92, 0.12, z], [-1.45, 0.32, z], 0.028, DARK); tube(g, [-0.9, 1.05, z * 0.5 + 0.1], [-1.24, 0.95, z * 0.5 + 0.1], 0.022, DARK); }
  tube(g, [-1.24, 0.95, -0.25], [-1.24, 0.95, 0.75], 0.022, DARK);
  put(g, new THREE.SphereGeometry(0.09, 8, 6), 0xfff3cf, [0, 0.82, 1.82]);                                        // the lamp under the nose
  bakeFlat(g); body.add(g);
  // The glass, seen through from both sides.
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pane, 3)); geo.computeVertexNormals();
  const glass = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x9fc4d6, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })); body.add(glass);
  // The engine's cowl behind the mast, off while it is being mended.
  const cowl = new THREE.Group(); box(cowl, 0.74, 0.34, 1.15, RED, [0, 2.46, -0.35]); box(cowl, 0.56, 0.16, 0.95, RED, [0, 2.68, -0.38]); box(cowl, 0.62, 0.2, 0.05, DARK, [0, 2.48, 0.24]);
  tube(cowl, [0, 2.44, -0.85], [0, 2.2, -1.6], 0.3, RED, 0.1); bakeFlat(cowl); body.add(cowl);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3b30 })); beacon.position.set(0, 2.84, -0.6); body.add(beacon);

  const rotor = new THREE.Group(); rotor.position.set(0, 2.98, 0.3); body.add(rotor);
  const blades = new THREE.Group(); put(blades, new THREE.CylinderGeometry(0.16, 0.16, 0.1, 10), METAL);
  for (let k = 0; k < 4; k++) {                     // each droops a little to its tip
    const a = k * Math.PI / 2, on = new THREE.Group(); on.rotation.y = a; blades.add(on);
    box(on, 0.09, 0.05, 0.55, METAL, [0, 0, 0.36]); box(on, 0.27, 0.03, 1.95, DARK, [0.02, -0.015, 1.6], [0.02, 0, 0.05]); box(on, 0.27, 0.03, 1.75, DARK, [0.02, -0.075, 3.43], [0.05, 0, 0.05]); box(on, 0.27, 0.032, 0.24, 0xe8b93a, [0.02, -0.127, 4.4], [0.05, 0, 0.05]);
  }
  bakeFlat(blades); rotor.add(blades);
  const blur = (r, o) => new THREE.Mesh(new THREE.RingGeometry(r * 0.08, r, 32), new THREE.MeshBasicMaterial({ color: 0x30343a, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }));
  const disc = blur(4.5, 0.13); disc.rotation.x = Math.PI / 2; disc.position.y = -0.05; rotor.add(disc);
  const tail = new THREE.Group(); tail.position.set(0.16, 2.3, -4.35); body.add(tail);
  const small = new THREE.Group(); box(small, 0.03, 1.35, 0.11, DARK, [0, 0, 0]); for (const s of [-1, 1]) box(small, 0.032, 0.12, 0.112, 0xe8b93a, [0, s * 0.6, 0]); bakeFlat(small); tail.add(small);
  for (const o of [g, cowl, glass]) { o.matrixAutoUpdate = false; o.updateMatrix(); }
  body.traverse(o => { if (o.isMesh) o.castShadow = !o.material.transparent && o !== beacon; });
  const turn = (angle, spin, now = 0) => {
    rotor.rotation.y = angle; small.rotation.x = angle * 4;
    disc.visible = spin > 0.55; disc.material.opacity = 0.16 * Math.min(1, (spin - 0.55) / 0.3);
    beacon.visible = spin > 0.15 && now % 1.1 < 0.16;
  };
  turn(0, 0);
  return { body, rotor, tail: small, cowl, beacon, turn };
}

// Whoever is flying it, sat on its left, a headset on and a hand on the stick: [shirt, legs, skin, hair, cap].
export function heliPilot([shirt, legs, skin, hair, cap]) {
  const p = new THREE.Group(), x = 0.4;
  put(p, new THREE.CylinderGeometry(0.19, 0.16, 0.5, 9), shirt, [x, 1.5, 0.8], [-0.08, 0, 0]);
  tube(p, [x, 1.75, 0.79], [x, 1.86, 0.81], 0.055, skin); put(p, new THREE.SphereGeometry(0.115, 12, 9), skin, [x, 1.95, 0.83]);
  put(p, new THREE.SphereGeometry(0.125, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.52), cap ?? hair, [x, 1.965, 0.815], [-0.12, 0, 0]);
  if (cap != null) box(p, 0.17, 0.02, 0.12, cap, [x, 1.985, 0.965]);
  for (const s of [-1, 1]) {
    put(p, new THREE.CylinderGeometry(0.045, 0.045, 0.05, 9), DARK, [x + s * 0.125, 1.94, 0.83], [0, 0, Math.PI / 2]);
    tube(p, [x + s * 0.09, 1.28, 0.86], [x + s * 0.13, 1.33, 1.28], 0.085, legs, 0.068); tube(p, [x + s * 0.13, 1.33, 1.28], [x + s * 0.12, 1.05, 1.52], 0.06, s ? skin : legs, 0.045);
    box(p, 0.1, 0.09, 0.25, 0x3a332c, [x + s * 0.12, 1.05, 1.58]);
  }
  tube(p, [x - 0.125, 1.92, 0.84], [x - 0.05, 1.88, 0.97], 0.008, DARK);                                         // the microphone
  tube(p, [x - 0.2, 1.68, 0.8], [x - 0.24, 1.42, 0.92], 0.055, shirt, 0.045); tube(p, [x - 0.24, 1.42, 0.92], [x - 0.02, 1.44, 1.2], 0.042, skin, 0.034);   // to the stick
  tube(p, [x + 0.2, 1.68, 0.8], [x + 0.26, 1.42, 0.8], 0.055, shirt, 0.045); tube(p, [x + 0.26, 1.42, 0.8], [x + 0.28, 1.24, 1.02], 0.042, skin, 0.034);      // and the lever by the seat
  tube(p, [x, 1.0, 1.32], [x - 0.02, 1.47, 1.21], 0.014, DARK);
  return bakeFlat(p);
}

// The wash: dust (or spray, or snow) pushed out in a ring along the ground under it when it is low. One draw call, none when it isn't.
const DUST = { water: 0xdcecf2, ice: 0xf2f6fa, snow: 0xf4f7fa, sand: 0xdcc79a, beach: 0xdcc79a, wetsand: 0xc4b089, road: 0xb5b0a6, rock: 0xb8b0a2, slickrock: 0xd29a6c, gravel: 0xc2b8a6, dirt: 0xb99a74, mud: 0x9a8468, marsh: 0xa9a884 };
const PUFFS = 90;
export function createWash(scene, { height, surfaceAt }, light = { value: new THREE.Color(1, 1, 1) }) {   // light: how bright the sky makes smoke (smoke.js), shared
  const plane = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry(), attr = n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
  geo.index = plane.index; geo.setAttribute('position', plane.attributes.position);
  const at4 = attr(4), tint = attr(4), seed = attr(1); geo.setAttribute('puff', at4); geo.setAttribute('seed', seed); geo.setAttribute('tint', tint); geo.instanceCount = 0;   // where and how big; colour and how thick
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { light },
    vertexShader: `attribute vec4 puff; attribute vec4 tint; attribute float seed; varying vec2 vAt; varying vec4 vC; varying float vS;
      void main() { vAt = position.xy * 2.0; vC = tint; vS = seed; vec4 p = viewMatrix * vec4(puff.xyz, 1.0);
        vC.a *= smoothstep(0.4, 2.5, -p.z); p.xy += position.xy * vec2(1.0, 0.72) * puff.w; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 light; varying vec2 vAt; varying vec4 vC; varying float vS;
      void main() { float r = length(vAt), a = atan(vAt.y, vAt.x);
        float soft = 1.0 - smoothstep(0.05, 1.0, r + 0.12 * sin(a * 3.0 + vS) * r); soft *= sqrt(soft);
        float alpha = vC.a * soft; if (alpha < 0.004) discard;
        gl_FragColor = vec4(vC.rgb * light * (0.95 + 0.12 * vAt.y), alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 5; scene.add(mesh);
  const puffs = Array.from({ length: PUFFS }, () => ({ life: 0 })), C = new THREE.Color();
  let owed = 0, next = 0, live = 0;
  return {
    live: () => live,
    // at: where it is ({ x, y, z }) or null; spin: how hard the rotor is going, 0 to 1; snow: 0 to 1, how much lies.
    step(dt, at, spin = 0, snow = 0) {
      const up = at ? at.y - height(at.x, at.z) : 99, hard = spin > 0.6 ? Math.max(0, 1 - up / 15) * (spin - 0.6) / 0.4 : 0;
      if (!hard && !live) { mesh.visible = false; return; }
      owed = Math.min(6, owed + dt * 55 * hard);
      while (owed >= 1) {
        owed--;
        const a = Math.random() * Math.PI * 2, r = 1.4 + Math.random() * 2.4, x = at.x + Math.sin(a) * r, z = at.z + Math.cos(a) * r, on = surfaceAt(x, z), T = 1 + 0.9 * Math.random();
        const c = C.set(snow > 0.4 && on !== 'water' ? DUST.snow : DUST[on] ?? 0xb7b48c).offsetHSL(0, 0, (Math.random() - 0.5) * 0.06);
        next = (next + 1) % PUFFS;
        puffs[next] = { x, z, a, v: (4 + 5 * Math.random()) * (0.5 + 0.5 * hard), y: 0.25, vy: 0.3 + 0.7 * Math.random(), life: T, T, size: 0.7 + 0.7 * Math.random(), thick: (on in DUST || snow > 0.4 ? 0.85 : 0.42) * (0.5 + 0.5 * hard), c: [c.r, c.g, c.b] };
      }
      live = 0;
      for (const p of puffs) {
        if (!((p.life -= dt) > 0)) continue;
        p.v *= Math.exp(-1.5 * dt); p.x += Math.sin(p.a) * p.v * dt; p.z += Math.cos(p.a) * p.v * dt; p.y += p.vy * dt;
        const u = 1 - p.life / p.T, s = p.size * (1 + 3.4 * u);
        at4.setXYZW(live, p.x, height(p.x, p.z) + p.y + s * 0.2, p.z, s); seed.setX(live, p.a * 9); tint.setXYZW(live, ...p.c, p.thick * Math.min(1, u * 6) * (1 - u)); live++;
      }
      geo.instanceCount = live; mesh.visible = live > 0; at4.needsUpdate = seed.needsUpdate = tint.needsUpdate = true;
    },
  };
}
