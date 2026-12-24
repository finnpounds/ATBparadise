// His room, for the story Second Best Day Ever: the morning of the good day (waking, the last two parts on the bike, the kendama on the
// porch, out through the gate), and, weeks later with a cast on, the desk (snow, the laptop, two lines typed with one finger). One small
// set built here: the room, its porch and the garden to the street. Played on a canvas of its own (props.js openSet); loads no world.
// The room is x -2.4 to 2.4, z -2 to 2: the window and desk are in the north wall (-z), the bed is west, the door and porch east (+x).
import * as THREE from 'three';
import { STOCK, normalise } from '../catalogue.js';
import { tuneFor } from '../tune.js';
import { buildBike, poseBike, fuse } from '../bikeMesh.js';
import { fine } from '../partMesh.js';
import { buildStand } from '../itemMesh.js';
import { START, START_LOOK } from '../apparel.js';
import { createBike } from '../physics.js';
import { kenModel } from '../kenMesh.js';
import { ease } from './stage.js';
import { B, C, solid, dice, openSet, createArm, createDama, theCat, chickadee, desk, chair, windowFrame, coffeePot, mug, steam, laptop, controller, can, gate, hedge, fence, tree, broom, meow, bloop, squeak } from './props.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, FLOOR = 0.12;   // the porch's boards over the garden
export const HIS_BIKE = normalise({ ...STOCK, pedals: 'oneup-aluminum-purple', grips: 'odi-mushroom-red' });   // the last two came out of a drawer
export const HIS = { kit: START, look: START_LOOK };
const still = { height: () => 0, surfaceAt: () => 'gravel', blocked: () => false };

function bikeOf(build, o = {}) {
  const m = fine(!o.lite, () => buildBike(build, { rider: false, ...o })), b = createBike(0, 0, 0, still, tuneFor(build));
  m.traverse(x => { if (x.isMesh) x.castShadow = x.receiveShadow = true; });
  return { m, b, pose(x, y, z, heading, pedalling = false, dt = 0) { Object.assign(b, { x, y, z, heading }); poseBike(m, b, pedalling, dt); } };
}

// The set. winter: the ground white, the trees bare, the bike and kendama on the wall, the laptop out.
function build(scene, winter) {
  const wall = winter ? 0xd9d3c6 : 0xe8dcc4, side = 0xb9c4bd, floor = 0x9c6b42, out = [], r = dice(11), G = new THREE.Group();
  scene.add(G);
  const w = (x0, x1, y0, y1, z0, z1, c = wall) => out.push([B(x1 - x0, y1 - y0, z1 - z0), c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  // Boards, walls with the window's and the door's holes, ceiling, skirting; siding outside.
  for (let i = 0; i < 24; i++) out.push([B(4.8, 0.04, 0.163), new THREE.Color(floor).multiplyScalar(0.88 + 0.2 * r()).getHex(), 0, -0.02, -1.917 + i * 0.1667]);
  w(-2.5, -1.6, 0, 2.5, -2.1, -2); w(-0.2, 2.5, 0, 2.5, -2.1, -2); w(-1.6, -0.2, 0, 0.95, -2.1, -2); w(-1.6, -0.2, 2.05, 2.5, -2.1, -2);
  w(2.4, 2.5, 0, 2.5, -2, 0.12); w(2.4, 2.5, 0, 2.5, 1.02, 2); w(2.4, 2.5, 2.05, 2.5, 0.12, 1.02);
  w(-2.5, -2.4, 0, 2.5, -2, 2); w(-2.5, 2.5, 0, 2.5, 2, 2.1); w(-2.6, 2.6, 2.5, 2.6, -2.2, 2.2, 0xf1ebdd);
  for (const [x0, x1, z0, z1] of [[-2.4, 2.4, -2, -1.985], [-2.4, -2.385, -2, 2], [2.385, 2.4, -2, 0.05], [2.385, 2.4, 1.09, 2]]) w(x0, x1, 0, 0.09, z0, z1, 0xf4eedf);
  for (let y = 0; y < 13; y++) { const c = y % 2 ? side : 0xb0bcb5, a = y * 0.2; w(2.5, 2.515 + (y % 2) * 0.006, a, a + 0.2, -2.1, 0.05, c); w(2.5, 2.515 + (y % 2) * 0.006, a, a + 0.2, 1.09, 2.1, c); if (a > 2) w(2.5, 2.52, a, a + 0.2, 0.05, 1.09, c); }
  for (const z of [0.085, 1.055]) w(2.37, 2.54, 0, 2.1, z - 0.035, z + 0.035, 0xf4eedf);
  w(2.37, 2.54, 2.05, 2.12, 0.05, 1.09, 0xf4eedf);
  // The roof, seen from the gate: a slope to the street over the porch.
  out.push([B(3.6, 0.09, 5.2), 0x5b5e63, 0.9, 3.33, 0, 0, 0, -0.42], [B(3.6, 0.09, 5.2), 0x5b5e63, -2.3, 3.33, 0, 0, 0, 0.42], [B(2.35, 0.07, 5.2), 0x5b5e63, 3.7, 2.38, 0, 0, 0, -0.12], [B(0.1, 0.16, 5.2), 0xf4eedf, 4.86, 2.2, 0]);
  // The door, standing open into the room.
  out.push([B(0.045, 2.02, 0.88), 0x3f6b5c, 1.965, 1.01, 1.1, 0, 1.44, 0], [new THREE.IcosahedronGeometry(0.028, 1), 0xc9a24a, 1.62, 1.0, 1.1]);
  // The porch: boards, posts, a rail each side of the steps, two steps down to the path.
  for (let i = 0; i < 15; i++) out.push([B(0.142, 0.05, 4.4), new THREE.Color(0x8d8478).multiplyScalar(0.9 + 0.16 * r()).getHex(), 2.58 + i * 0.147, FLOOR - 0.025 - 0.0, 0]);
  w(2.5, 4.7, 0, FLOOR - 0.05, -2.2, 2.2, 0x6d655a);
  for (const z of [-2.1, -0.05, 1.15, 2.1]) w(4.58, 4.68, FLOOR, 2.25, z - 0.05, z + 0.05, 0xf4eedf);
  for (const [a, b] of [[-2.1, -0.05], [1.15, 2.1]]) { w(4.6, 4.66, FLOOR + 0.78, FLOOR + 0.84, a, b, 0xf4eedf); w(4.61, 4.65, FLOOR + 0.1, FLOOR + 0.15, a, b, 0xf4eedf); for (let z = a + 0.14; z < b - 0.05; z += 0.13) w(4.62, 4.64, FLOOR + 0.12, FLOOR + 0.8, z - 0.012, z + 0.012, 0xf4eedf); }
  out.push([B(0.34, 0.06, 1.1), 0x8d8478, 4.86, 0.03, 0.55]);
  // Bed, rug, shelf of books, a picture.
  w(-2.36, -1.42, 0.12, 0.3, -0.15, 1.95, 0x8a5a36); w(-2.36, -1.42, 0.0, 0.82, 1.92, 1.98, 0x8a5a36); w(-2.33, -1.45, 0.3, 0.46, -0.1, 1.9, 0xf0ebe0);
  out.push([B(0.98, 0.1, 1.35), 0x4d6f8f, -1.89, 0.47, 0.5, 0.02, 0, 0.02], [B(1.0, 0.105, 0.2), 0xe9e2d2, -1.89, 0.475, 1.13, 0.02, 0, 0.02], [B(0.6, 0.12, 0.36), 0xf7f3ea, -1.89, 0.52, 1.66, -0.12, 0, 0]);
  out.push([B(1.9, 0.012, 1.3), 0x9c4a3a, 0.55, 0.006, 0.55], [B(1.7, 0.014, 1.1), 0xd9b98a, 0.55, 0.006, 0.55], [B(1.6, 0.016, 1.0), 0x9c4a3a, 0.55, 0.006, 0.55]);
  w(-2.4, -2.2, 1.5, 1.53, -1.6, -0.4, 0x8a5a36);
  for (let z = -1.55, i = 0; z < -0.55; i++) { const t = 0.022 + 0.025 * r(), h = 0.17 + 0.09 * r(); w(-2.37, -2.23, 1.53, 1.53 + h, z, z + t, [0x3f6b5c, 0xb8553a, 0xe3b23c, 0x2f4f6f, 0xd8cdb8, 0x6b4a6b][Math.floor(r() * 6)]); z += t + 0.003; }
  out.push([B(0.02, 0.5, 0.66), 0x4b3526, -2.385, 1.45, 0.75], [B(0.022, 0.43, 0.59), 0x9cc3d8, -2.382, 1.45, 0.75], [B(0.024, 0.16, 0.59), 0x7a9c5a, -2.381, 1.31, 0.75], [new THREE.ConeGeometry(0.16, 0.2, 4).rotateY(0.78).scale(0.05, 1, 1), 0x6c7f9c, -2.37, 1.46, 0.82]);
  // Outside: the ground, the path, the street and its far side.
  const grass = winter ? 0xe9eef5 : 0x8f8a45, path = winter ? 0xdfe5ee : 0xc0ad8c, road = winter ? 0xb9c0ca : 0x5e6064;
  out.push([B(70, 0.1, 150), grass, -25, -0.13, 0], [B(5.3, 0.012, 1.15), path, 7.3, -0.073, 0.55], [B(1.6, 0.05, 150), winter ? 0xeef2f8 : 0xb6b0a4, 10.2, -0.08, 0], [B(6.4, 0.04, 150), road, 14.2, -0.12, 0], [B(40, 0.1, 150), grass, 37.4, -0.13, 0]);
  if (!winter) for (let i = -18; i < 19; i++) out.push([B(0.12, 0.012, 1.7), 0xe3c35a, 14.2, -0.098, i * 4]);
  for (const [z, c, h] of [[-13, 0xb5654a, 3.4], [-2.5, 0xd6c9a8, 3], [9, 0x7d95a3, 3.6]]) {
    w(20, 26, 0, h, z - 3.4, z + 3.4, c); w(19.95, 20, 0, 2.1, z - 0.5, z + 0.5, 0x4b3a30);
    for (const s of [-2.1, 2.1]) { w(19.96, 20, 1, 2.2, z + s - 0.55, z + s + 0.55, 0xf4eedf); w(19.94, 20, 1.07, 2.13, z + s - 0.48, z + s + 0.48, winter ? 0xf2c36b : 0x5f7480); }
    out.push([new THREE.CylinderGeometry(0.02, 5.2, 2.2, 4, 1).rotateY(Math.PI / 4).scale(0.96, 1, 1.05), winter ? 0xf2f5fa : 0x55504d, 23, h + 1.1, z]);
  }
  for (const [x, z, s, h] of [[-34, -92, 40, 11], [14, -104, 46, 15], [66, -66, 38, 13], [92, 12, 44, 16], [70, 62, 36, 11]]) out.push([new THREE.IcosahedronGeometry(1, 2).scale(s, h, s), winter ? 0xcdd6e2 : [0xb58a55, 0xa3945a, 0xb97f50][Math.abs(x) % 3], x, -2, z]);
  const set = solid(out); G.add(set);
  const place = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); G.add(o); return o; };
  place(windowFrame(), -0.9, 1.5, -2.03); place(desk(), -0.9, 0, -1.67); const seat = place(chair(), winter ? -0.9 : -1.28, 0, winter ? -1.0 : -1.2, winter ? 0 : 0.6);
  place(broom(), 2.62, FLOOR, 1.32, 1.57).rotation.z = 0.1;
  const g = gate(); place(g.root, 9.1, -0.08, 0.55, -Math.PI / 2);
  for (const s of [-1, 1]) { place(hedge({ len: 6, seed: 3 + s, color: winter ? 0x55663f : 0x4c6b34 }), 9.1, -0.08, 0.55 + s * 3.85, Math.PI / 2); if (winter) place(solid([[B(5.9, 0.06, 0.62), 0xf4f7fb]]), 9.1, 1.06, 0.55 + s * 3.85, Math.PI / 2); }
  // Trees round about, and outside the window the one with the feeder branch.
  const tones = [0xd98a2b, 0xc25a28, 0xe2ac3a, 0xb2452a];
  [[7.2, -4.2, 5.4], [6.5, 5.6, 6.2], [17.9, -7.5, 7], [18.1, 3.4, 6.4], [12, 14, 7.5], [-5, -9, 7.4], [1.8, -8.4, 6], [-9, -15, 8.4], [5, -17, 8], [17.8, 13, 7], [-14, -24, 9], [-3, -28, 9], [9, -30, 10], [-22, -34, 10], [17, -26, 9]].forEach(([x, z, h], i) => place(tree({ h, seed: 20 + i, leaves: winter ? 0 : 0.72, snow: winter, color: tones[i % 4] }), x, -0.1, z, i));
  if (winter) place(solid([[7.2, -4.2, 5.4], [6.5, 5.6, 6.2], [-5, -9, 7.4], [1.8, -8.4, 6], [-9, -15, 8.4], [5, -17, 8], [-2.6, -4.6, 5]].map(([x, z, h]) => [new THREE.IcosahedronGeometry(1, 2).scale(0.13 * h, 0.034 * h, 0.13 * h), 0xf6f9fd, x, -0.1, z])), 0, 0, 0);   // snow banked round the trunks
  place(tree({ h: 4.2, seed: 5, leaves: winter ? 0 : 0.5, snow: winter, color: 0xe2ac3a }), -2.6, -0.1, -4.6);
  // Leaves on the grass, or snow in the air.
  let fall = null;
  if (!winter) {
    const geo = new THREE.CircleGeometry(0.055, 5).rotateX(-Math.PI / 2), m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 900), o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < 900; i++) { const near = i < 500; o.position.set(near ? 5 + r() * 8 : -14 + r() * 32, -0.07, near ? -7 + r() * 15 : -16 + r() * 13); if (o.position.x < 5 && o.position.z > -2.4) o.position.z -= 6; if (Math.abs(o.position.x - 14.2) < 3.2) o.position.y = -0.09; o.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5); o.scale.setScalar(0.7 + 0.8 * r()); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex(tones[i % 4]).multiplyScalar(0.8 + 0.4 * r())); }
    m.receiveShadow = true; G.add(m);
    // A few still coming down.
    const f = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 46), at = Array.from({ length: 46 }, () => [4.8 + r() * 11, r() * 5, -8 + r() * 15, r() * 6]);
    at.forEach((_, i) => f.setColorAt(i, c.setHex(tones[i % 4]))); f.frustumCulled = false; G.add(f);
    fall = dt => at.forEach((p, i) => { p[1] -= dt * (0.55 + 0.02 * (i % 9)); p[3] += dt * 2; if (p[1] < -0.05) p[1] = 5; o.position.set(p[0] + 0.35 * Math.sin(p[3]), p[1], p[2] + 0.3 * Math.cos(p[3] * 0.8)); o.rotation.set(p[3], p[3] * 1.3, 0.5); o.scale.setScalar(1); o.updateMatrix(); f.setMatrixAt(i, o.matrix); f.instanceMatrix.needsUpdate = true; });
  } else {
    const n = 1500, p = new Float32Array(n * 3), geo = new THREE.BufferGeometry(), c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, '#fffc'); gr.addColorStop(1, '#fff0'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    for (let i = 0; i < n; i++) { p[i * 3] = -7 + r() * 11; p[i * 3 + 1] = r() * 5; p[i * 3 + 2] = -2.35 - r() ** 1.5 * 12; }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 0.055, transparent: true, depthWrite: false })); m.frustumCulled = false; G.add(m);
    let t = 0;
    fall = dt => { t += dt; for (let i = 0; i < n; i++) { p[i * 3 + 1] -= dt * (0.6 + (i % 7) * 0.05); p[i * 3] += dt * 0.16 * Math.sin(t * 0.9 + i); if (p[i * 3 + 1] < -0.1) p[i * 3 + 1] += 5; } geo.attributes.position.needsUpdate = true; };
    // Snow gathered on the sill outside and in the corners of the panes.
    place(solid([[B(1.36, 0.05, 0.08), 0xf6f9fd, 0, 0, 0], ...[-0.67, 0.03].map(q => [new THREE.IcosahedronGeometry(1, 2).scale(0.2, 0.045, 0.04), 0xf6f9fd, q + 0.1, 0.025, 0])]), -0.9, 0.975, -2.1);
  }
  // The sky: a gradient on a great ball.
  const ball = new THREE.SphereGeometry(180, 24, 16), P = ball.attributes.position, col = new Float32Array(P.count * 3), low = new THREE.Color(winter ? 0xb9c4d6 : 0xffdca8), high = new THREE.Color(winter ? 0x8c9bb4 : 0x6fa6dc), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { c.lerpColors(low, high, Math.min(1, Math.max(0, P.getY(i) / 95)) ** 0.7); c.toArray(col, i * 3); }
  ball.setAttribute('color', new THREE.BufferAttribute(col, 3));
  G.add(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false })));
  scene.fog = new THREE.Fog(winter ? 0xb9c4d6 : 0xf6d9ae, winter ? 9 : 26, winter ? 44 : 130);
  return { G, gate: g, seat, fall, place };
}

export async function playRoom(which, { settings = {}, from, each, leave }) {
  const winter = which === 'desk', set = openSet({ settings, leave, fov: 50, exposure: winter ? 1.05 : 1.15 }), { S, scene, sound, input, ticks } = set, R = build(scene, winter);
  const hemi = new THREE.HemisphereLight(winter ? 0xc6d2ea : 0xfff8ee, winter ? 0x8a8078 : 0xc4b29c, winter ? 1.5 : 2.3), sun = new THREE.DirectionalLight(winter ? 0xd5e2ff : 0xffe0b0, 3.4);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.012; sun.shadow.bias = -0.0004; scene.add(hemi, sun, sun.target);
  // The sun, from which way, on what, and how far round that its shadows reach.
  const light = (dir, at, half, k = 3.4) => { sun.position.copy(V(...dir).normalize().multiplyScalar(22)).add(V(...at)); sun.target.position.set(...at); sun.intensity = k; const c = sun.shadow.camera; c.left = c.bottom = -half; c.right = c.top = half; c.near = 1; c.far = 50; c.updateProjectionMatrix(); };
  let t = 0;
  ticks.push(dt => { t += dt; R.fall?.(dt); });
  const say = (words, secs) => S.line(words, secs);

  // ---------------------------------------------------------------- the morning
  function* wake() {
    light([0.5, 0.42, -0.75], [0, 0.5, 0], 4.2, 4);
    const bird = chickadee(), cat = theCat(), bed = [-1.86, 0.8, 1.5];
    S.add(bird.root); S.add(cat.root); S.add(stood().root);
    bird.root.position.set(-0.72, 0.955, -2.115); bird.root.rotation.y = 0.5;
    cat.at(2.12, 0, 0.62, -1.35);
    let look = 0, sing = 1.2, hop = 9, face = 0.5, x = -0.72;
    S.par((function* () {                                  // the bird: a look about, a hop along the sill, its song
      for (let q = 0; ;) {
        const dt = yield; q += dt; hop += dt * 4.2;
        if ((look -= dt) < 0) { look = 0.35 + Math.random() * 1.1; face = (Math.random() - 0.5) * 2.2; if (Math.random() < 0.4) { hop = 0; bird.from = x; bird.to = Math.max(-1.25, Math.min(-0.5, x + (Math.random() - 0.5) * 0.3)); } }
        if (hop < 1) { x = lerp(bird.from, bird.to, hop); bird.root.position.x = x; }
        bird.h = lerp(bird.h ?? 0, face, Math.min(1, dt * 16));
        bird.pose({ turn: bird.h, hop, tail: 0.5 + 0.5 * Math.sin(q * 5), flap: 0 });
        if ((sing -= dt) < 0) { sing = 4.2; sound.song('chickadee', -0.2, 3); }
        cat.step(dt, 0, q);
      }
    })());
    S.dark = 1;
    S.look(bed, [-1.0, 1.42, -2], 58);
    yield* S.wait(0.8);
    yield* S.press('Wake up');
    sing = 0;
    yield* S.wait(1.6);
    yield* S.fade(0.55, 0.9); yield* S.fade(1, 0.45); yield* S.wait(0.35);     // two slow blinks
    const eyes = S.par(S.shot([bed, [-1.1, 1.3, -2], 58], [[-1.8, 0.9, 1.4], [-0.95, 1.4, -2], 50], 5));
    yield* S.fade(0, 1.6);
    yield* S.join(eyes);
    yield* S.wait(0.5);
    // Close, through the glass.
    x = -0.66; bird.root.position.x = x; sing = 1.1; hop = 9;
    yield* S.shot([[-0.98, 1.17, -1.4], [-0.68, 1.03, -2.115], 27], [[-0.93, 1.15, -1.48], [-0.68, 1.03, -2.115], 22], 5.5);
    meow(sound); yield* S.wait(0.35);
    bird.pose({ turn: 1.2 }); face = 1.2; look = 2;
    yield* S.wait(0.5);
    // Somebody is waiting for breakfast.
    yield* S.shot([[-1.8, 0.95, 1.4], [0.4, 1.0, -0.6], 50], [[-1.7, 0.98, 1.35], [2.12, 0.22, 0.62], 34], 1.5);
    meow(sound, 0.06, 1.06); cat.q.headYaw = 0.2;
    yield* S.wait(1.3);
    yield* S.press('Get up');
    let walk = 0;
    S.par((function* () { for (let p = 0; ;) { const dt = yield; p += dt; if (p > 0.7) { walk = Math.min(1, walk + dt * 1.5); cat.step(0.0001, 0.7); cat.q.swing = 0.4 * walk; cat.q.phase += dt * 8; cat.q.sit = Math.max(0, cat.q.sit - dt * 4); cat.at(2.12 + (p - 0.7) * 0.8 * walk, 0, 0.62, lerp(-1.35, 1.57, ease((p - 0.7) * 2))); } } })());
    const up = S.par(S.shot([[-1.7, 0.98, 1.35], [2.12, 0.22, 0.62], 34], [[-0.7, 1.62, 1.1], [2.6, 0.6, 0.6], 50], 2.6));
    yield* S.wait(1.5); yield* S.fade(1, 1.1); yield* S.join(up);
  }

  // The bike up in the stand, its chain side to the room; the stand's post behind it.
  function stood(o = {}) {
    const root = new THREE.Group(), s = buildStand(), bike = bikeOf(HIS_BIKE, { ...o });
    s.traverse(x => { if (x.isMesh) x.castShadow = x.receiveShadow = true; });
    bike.pose(0, 0.42, 0, 0); bike.m.position.set(0, 0.42, 0); root.add(s, bike.m);
    root.position.set(0.95, 0, -0.75); root.rotation.y = Math.PI / 2;
    return { root, bike };
  }
  function* standStep() {
    light([-0.82, 0.3, -0.56], [0.4, 0.8, -0.4], 3.2, 4.6);
    const { root, bike } = S.add2(stood()), u = bike.m.userData, right = createArm(root, { s: -1 }), left = createArm(root, { s: 1 });
    S.add(right.root, root); S.add(left.root, root); left.hide(); right.hide();
    const cat = theCat(); S.add(cat.root); cat.at(1.75, 0, 0.45, -2.4);
    const pedal = u.pedals[0], base = pedal.position.clone();
    const grips = u.slots.grips, near = grips.reduce((a, g) => (g.getWorldPosition(V(0, 0, 0)).z > a.getWorldPosition(V(0, 0, 0)).z ? g : a)), gb = near.position.clone();
    root.updateMatrixWorld(true);
    // In the stand's own space, where every hand is laid: the pedal's thread, and the bar's end with the way out of it.
    const local = o => root.worldToLocal(o.getWorldPosition(V(0, 0, 0))), box = new THREE.Box3().setFromObject(near), mid = root.worldToLocal(box.getCenter(V(0, 0, 0)));
    const P = local(pedal), stem = root.worldToLocal(u.steer.getWorldPosition(V(0, 0, 0))), outward = mid.clone().sub(V(stem.x * 0, mid.y, mid.z)); outward.set(Math.sign(mid.x), 0, 0);
    const inBar = outward.clone(); near.parent.updateWorldMatrix(true, false);
    const barWay = inBar.transformDirection(root.matrixWorld).transformDirection(near.parent.matrixWorld.clone().invert());
    const world = (x, y, z) => root.localToWorld(V(x, y, z));
    S.par((function* () { for (; ;) cat.step(yield, 0, t); })());
    // Off for now.
    const off = k => { pedal.position.copy(base).add(V(-0.2 * k, 0, 0)); }, slide = k => near.position.copy(gb).addScaledVector(barWay, 0.17 * k);
    pedal.visible = false; near.visible = false;
    S.dark = 1; S.wide(true);
    const wide = S.par(S.shot([[-0.95, 1.2, 1.5], [0.75, 0.9, -0.7], 46], [[0.1, 1.15, 1.75], [0.9, 0.88, -0.75], 44], 5));
    yield* S.fade(0, 1.2);
    yield* S.join(wide);
    // The pedal, down on the chain side.
    const c = root.localToWorld(P.clone());
    pedal.visible = true; off(1); S.wide(false);
    const hold = (k, spin) => right.grip(V(P.x - 0.075 - 0.2 * k, P.y - 0.0, P.z), V(P.x - 0.33 - 0.2 * k, P.y - 0.17, P.z + 0.16), V(0, 0.94, -0.35), 0.027, 0.55, spin);
    S.par((function* () { for (; !pedal.userData.home;) { hold(pedal.userData.k ?? 1, 0.1 * Math.sin(t * 1.3)); yield; } })());
    yield* S.shot([[c.x - 0.36, c.y + 0.24, c.z + 0.66], [c.x - 0.02, c.y + 0.04, c.z + 0.02], 40], [[c.x - 0.3, c.y + 0.2, c.z + 0.6], [c.x, c.y + 0.02, c.z + 0.04], 38], 1.4);
    let tick = 0;
    yield* S.hold('Hold to screw the pedal on', 2.6, k => {
      const n = ease(Math.min(1, k * 3)), into = k < 0.33 ? 0.19 * (1 - n) + 0.01 : 0.01 * (1 - (k - 0.33) / 0.67);
      pedal.userData.k = into / 0.2; off(into / 0.2);
      if (k > 0.33) { pedal.rotation.x = -(k - 0.33) * 26; const q = Math.floor(k * 22); if (q !== tick) { tick = q; sound.click(); } }
    });
    pedal.userData.home = true; off(0); sound.tock();
    yield* S.wait(0.35);
    right.hide(); yield* S.wait(0.5);
    // The grip.
    const w = root.localToWorld(mid.clone());
    near.visible = true; slide(1);
    const fist = k => { const at = mid.clone().addScaledVector(outward, 0.17 * k + 0.012); right.grip(at, at.clone().add(V(-0.1, -0.21, 0.16)).addScaledVector(outward, 0.17), outward.clone().negate(), 0.016, 0.85); };
    fist(1);
    yield* S.shot([[w.x + 0.38, w.y + 0.26, w.z + 0.55], [w.x - 0.02, w.y - 0.02, w.z], 40], [[w.x + 0.32, w.y + 0.23, w.z + 0.52], [w.x - 0.01, w.y, w.z + 0.02], 38], 1.2);
    tick = 0;
    yield* S.hold('Hold to twist the grip on', 2, k => { const n = 1 - k; slide(n); fist(n); near.rotation.y = 0; const q = Math.floor(k * 7); if (q !== tick) { tick = q; sound.tone({ type: 'triangle', freq: 210 + 25 * q, to: 170, len: 0.12, vol: 0.05 }); } });
    slide(0); sound.bonk();
    yield* S.wait(0.4); right.hide();
    // All of it. Give the back wheel a turn.
    S.wide(true);
    let speed = 0, turned = 0, tk = 0;
    S.par((function* () { for (; ;) { const dt = yield; speed *= Math.exp(-dt * 0.35); turned += speed * dt; u.rearWheel.rotation.x += speed * dt; const q = Math.floor(turned * 4); if (q !== tk && speed > 0.6) { tk = q; sound.tone({ type: 'square', freq: 2600, to: 1900, len: 0.012, vol: 0.012 }); } } })());
    yield* S.shot([[-0.35, 1.0, 0.95], [0.75, 0.85, -0.75], 46], [[0.35, 1.02, 1.5], [0.85, 0.86, -0.75], 46], 2.2);
    yield* S.press('Give the wheel a spin');
    speed = 13;
    yield* S.wait(1.1);
    yield* say('That’ll do.', 2);
    meow(sound, 0.04);
    yield* S.wait(0.8); yield* S.fade(1, 1);
  }

  function* porch() {
    light([0.75, 0.42, -0.5], [4, 0.5, 0], 6, 3.8);
    const at = V(3.05, FLOOR, 0.35), f = Math.PI / 2, arm = createArm(scene, { s: -1 }), D = createDama(scene, { sound, arm });
    S.later(() => D.drop()); S.add(arm.root);
    const pot = coffeePot(), cup = mug(), smoke = steam(16), cat = theCat();
    S.add(solid([[C(0.3, 0.3, 0.025, 20), 0x3f6b5c, 0, 0.56, 0], [C(0.02, 0.02, 0.55, 8), 0x2b2d30, 0, 0.28, 0], [C(0.17, 0.2, 0.02, 14), 0x2b2d30, 0, 0.01, 0]])).position.set(4.2, FLOOR, -0.42);
    S.add(pot.root).position.set(4.15, FLOOR + 0.573, -0.5); S.add(cup).position.set(4.2, FLOOR + 0.573, -0.26); S.add(smoke.root); S.add(cat.root);
    pot.root.rotation.y = 0.9; cat.at(4.25, FLOOR, 0.78, -1.2);
    let caught = false, misses = 0, boil = 0.25, song = 3, hinted = 0, tosses = 0, busy = true;
    S.par((function* () { for (; ;) { const dt = yield; cat.step(dt, 0, t); const p = pot.root.localToWorld(pot.spout.clone()); smoke.step(dt, p, 3 + boil * 9); pot.lid(boil > 0.6 ? Math.max(0, Math.sin(t * 34)) * (Math.sin(t * 3) > 0 ? 1 : 0.2) : 0); if (boil > 0.6 && Math.random() < dt * 5) sound.tone({ type: 'sine', freq: 180 + Math.random() * 130, to: 330, len: 0.08, vol: 0.02 }); if ((song -= dt) < 0) { song = 7; sound.song('chickadee', 0.5, 14); } } })());
    D.step(0.016, { x: 0, y: 0 }, at, f); D.view(S, at);
    S.dark = 1; set.buttons('kendama'); S.later(() => set.buttons(null));
    const words = () => misses > 3 ? S.btn('go', 'Straight up. Leave the stick alone.') : misses ? S.btn('go', 'Toss it, and let it come down in the cup') : S.btn('go', 'Toss it up');
    S.par(S.fade(0, 1.2));
    S.hint(words());
    let u = input.using;
    while (!caught) {
      const dt = yield;
      for (const e of D.step(dt, input.dama(), at, f)) { if (e.type === 'land') caught = true; if (e.type === 'miss') { misses++; S.hint(words()); } }
      if (u !== input.using) { u = input.using; S.hint(words()); }
      D.view(S, at);
    }
    S.hint(); set.buttons(null); input.rumble(0.3, 0.3, 90);
    boil = 1;
    for (let q = 0; q < 1.5;) { const dt = yield; q += dt; D.step(dt, { x: 0, y: 0 }, at, f); D.view(S, at); if (q > 0.3 && q - dt <= 0.3) S.say('Good enough.', 2.2); }
    // Coffee.
    D.drop();
    const p0 = pot.root.position.clone(), pouring = createArm(scene, { s: -1 }); S.add(pouring.root); pouring.hide();
    const stream = S.add(solid([[C(0.0035, 0.0025, 1, 6).translate(0, -0.5, 0), 0x3b2415]])); stream.visible = false;
    const eye = [[3.55, 1.2, -0.02], [4.18, 0.8, -0.38], 40];
    yield* S.shot([[3.3, 1.5, 0.1], [4.18, 0.78, -0.38], 46], eye, 1.1);
    pot.fire(false); boil = 0.4;
    const pour = k => {
      const lift = ease(Math.min(1, k * 4)), tip = ease(Math.min(1, Math.max(0, k * 4 - 1))) * 1.05;
      pot.root.position.set(p0.x + 0.05 * lift, p0.y + 0.1 * lift, p0.z - 0.02 * lift); pot.root.rotation.set(0, lerp(0.9, 0, lift), 0); pot.root.rotateX(tip);
      const h = pot.root.localToWorld(V(0, 0.115, -0.09)); pouring.grip(h, V(h.x - 0.3, h.y + 0.02, h.z + 0.14), V(0, 1, 0).applyQuaternion(pot.root.quaternion), 0.012, 0.85);
      const s = pot.root.localToWorld(pot.spout.clone().add(V(0, -0.012, 0.012))); stream.visible = k > 0.42 && k < 0.98; stream.position.copy(s); stream.scale.y = Math.max(0.01, s.y - (FLOOR + 0.64));
    };
    let glug = 0;
    yield* S.hold('Hold to pour', 2.4, k => { pour(k); const q = Math.floor(k * 16); if (k > 0.42 && q !== glug) { glug = q; sound.tone({ type: 'sine', freq: 300 + 22 * q, to: 420 + 22 * q, len: 0.09, vol: 0.03 }); } });
    stream.visible = false;
    for (let q = 1; q > 0;) { q -= (yield) * 1.6; const k = Math.max(0, q); pot.root.rotation.set(0, 0, 0); pot.root.rotateX(1.05 * ease(k)); pot.root.position.set(p0.x + 0.05, p0.y + 0.1 * ease(k * 1), p0.z - 0.02); const h = pot.root.localToWorld(V(0, 0.115, -0.09)); pouring.grip(h, V(h.x - 0.3, h.y + 0.02, h.z + 0.14), V(0, 1, 0).applyQuaternion(pot.root.quaternion), 0.012, 0.85); }
    pouring.hide();
    yield* S.shot(eye, [[3.35, 1.45, 0.1], [7.5, 0.9, -0.6], 50], 2.4);
    yield* S.wait(0.6);
    yield* S.fade(1, 1);
  }

  function* gateStep() {
    light([0.55, 0.5, -0.65], [8, 0.5, 0], 9, 3.8);
    const bike = bikeOf(normalise({ ...HIS_BIKE, cargo: 'wald-137' }), { rider: true, who: HIS }), { m, b } = bike, cat = theCat(), z = 0.55, y = -0.067;
    fuse(m); S.add(m); S.add(cat.root);
    cat.at(4.35, FLOOR, 0.42, 1.5); R.gate.open(0); S.later(() => R.gate.open(0));
    let x = 5.6, v = 0, open = 0, sq = 0, song = 2, aboard = false, heading = Math.PI / 2, zz = z;
    const seat = []; m.traverse(o => { if (o.userData.basket) seat.push(o); });
    const roll = (dt, want, pedal) => {
      v += (want - v) * Math.min(1, dt * (want > v ? 1.6 : 4)); x += v * Math.sin(heading) * dt; zz += v * Math.cos(heading) * dt; b.vx = v * Math.sin(heading); b.vz = v * Math.cos(heading); if (pedal) b.crank += dt * Math.min(6, 1.4 + v * 2.2);
      const front = x + 0.92; b.foot = v < 0.25 ? 1 : 0;
      if (heading > 1.5 && front > 9.06 && open < 1) { const to = Math.min(1, Math.max(open, (front - 9.06) / 0.75)); if (to > open + 0.0005) { sq -= dt; if (sq < 0) { sq = 0.42; squeak(sound, 0.9 + 0.35 * to); } } open = to; }
      R.gate.open(open);
      bike.pose(x, y + (x > 9.4 ? 0.012 : 0), zz, heading, pedal, dt);
      if (aboard) { const p = seat[0].getWorldPosition(V(0, 0, 0)); cat.at(p.x, p.y, p.z, heading); }
    };
    S.par((function* () { for (; ;) { const dt = yield; if (!cat.busy) cat.step(dt, 0, t); if ((song -= dt) < 0) { song = 8; sound.song('chickadee', -0.6, 18); } } })());
    roll(0.016, 0, false);
    S.dark = 1;
    S.par(S.fade(0, 1.2));
    // Down the path to the gate, from beyond it.
    S.hint(S.btn('go', 'Hold to ride'));
    for (let q = 0; x < 8.05;) { const dt = yield; q = Math.min(5, q + dt); { const go = x < 8 && (input.held || x > 6.6); roll(dt, go ? 1.9 : 0, go); }; if (x > 6.6) S.hint(); S.look([10.9 - 0.12 * q, 1.62, 2.5 - 0.05 * q], [lerp(6.4, x, 0.7), 0.85, 0.6], 42); if (v < 0.05 && x > 7.9) break; }
    S.hint();
    for (let q = 0; q < 1.0;) { const dt = yield; q += dt; roll(dt, 0, false); }
    // Through it, with the front wheel.
    S.hint(S.btn('go', 'Hold to nudge the gate'));
    const c0 = S.camera.position.clone();
    for (let q = 0; x < 10.35;) { const dt = yield; q += dt; const go = input.held || open > 0.4; roll(dt, go ? 1.05 : 0, go); if (open > 0.4) S.hint(); const k = ease(q / 3); S.look([lerp(c0.x, 12.2, k), lerp(c0.y, 1.35, k), lerp(c0.z, 2.5, k)], [Math.min(x + 0.2, 10.2), 0.85, 0.55], 42); }
    S.hint();
    for (let q = 0; q < 0.8;) { const dt = yield; q += dt; roll(dt, 0, false); }
    // Back at the house.
    m.userData.hide?.forEach?.(o => { o.visible = false; });
    meow(sound, 0.06);
    const eye = [x + 0.35, 1.62, 0.85];
    yield* S.shot([eye, [x - 2.5, 1.1, 2.6], 50], [eye, [4.35, 0.55, 0.45], 30], 1.3);
    yield* S.wait(1); meow(sound, 0.05, 1.1); yield* S.wait(0.6);
    yield* S.press('Pat the basket');
    sound.tock(); yield* S.wait(0.18); sound.tock();
    m.userData.hide?.forEach?.(o => { o.visible = true; });
    cat.busy = true;
    let cx = 4.6; const jump = V(0, 0, 0), land = V(0, 0, 0);
    for (let q = 0; cx < x + 0.75;) { const dt = yield; q += dt; const sp = 4.4; cx += sp * dt; cat.step(dt, sp, t); cat.at(cx, cx < 4.7 ? FLOOR : cx < 5.03 ? 0.06 : -0.07, lerp(0.42, 1.12, ease((cx - 6.4) / 2)) - (cx > 8.4 && cx < 9.8 ? 0.17 : 0), 1.45); roll(dt, 0, false); S.look([x + 2.6 - 0.1 * q, 1.25, 2.7], [lerp(cx, x + 0.3, 0.55), 0.62, 0.6], 44); }
    jump.copy(cat.root.position);
    for (let q = 0; q < 1;) { const dt = yield; q = Math.min(1, q + dt * 2.3); seat[0].getWorldPosition(land); cat.q.swing = 0; cat.q.pitch = 0.5 - q; cat.step(dt * 0.01, 1, t); cat.at(lerp(jump.x, land.x, q), lerp(jump.y, land.y, q) + 0.75 * q * (1 - q) * 1.6, lerp(jump.z, land.z, q), lerp(1.45, 2.4, q)); S.look([x + 2.35, 1.25, 2.7], [x + 0.35, 0.75, 0.6], 42); }
    cat.q.pitch = 0; cat.busy = false; aboard = true; sound.tock();
    for (let q = 0; q < 1.3;) { const dt = yield; q += dt; roll(dt, 0, false); S.look([x + 2.35 - 0.1 * q, 1.25, 2.7 - 0.2 * q], [x + 0.35, 0.8, 0.6], 42 - q * 2); }
    // Away up the street.
    S.hint(S.btn('go', 'Hold to ride')); S.wide(true);
    for (let q = 0, d = 0; d < 9;) { const dt = yield; const go = input.held || d > 1.6; if (go) q += dt; if (d > 1) S.hint(); d += v * dt; heading = Math.PI / 2 + ease((x - 11.3) / 2.6) * 1.5; roll(dt, go ? 3.4 : 0, go); const k = ease(q / 4); S.look([lerp(12.5, 11.6, k), lerp(1.25, 1.55, k), lerp(2.6, 5.2, k)], [lerp(x + 0.3, x, k), 0.95, zz], 44); if (d > 6.2) S.dark = Math.min(1, (d - 6.2) / 2.4); }
    S.dark = 1; yield* S.wait(0.6);
  }

  // ---------------------------------------------------------------- the desk
  const top = 0.74, LAP = V(-0.93, top, -1.66);
  let lamp = null, hung = null, hook = V(0.12, 1.52, -1.95);
  if (winter) {
    lamp = new THREE.PointLight(0xffb566, 2.6, 5, 1.7); lamp.position.set(-1.42, 1.13, -1.68); lamp.castShadow = false; scene.add(lamp);
    R.place(solid([[C(0.07, 0.08, 0.02, 16), 0x2f5d50], [C(0.008, 0.008, 0.3, 8), 0x2f5d50, 0, 0.16, 0, 0, 0, -0.1], [C(0.03, 0.085, 0.1, 16), 0x2f5d50, 0.05, 0.33, 0.02, 0.35, 0, 0.3], [new THREE.SphereGeometry(0.035, 10, 8), 0xffe9bb, 0.035, 0.29, 0.03]]), -1.5, top, -1.8);
    const wallBike = bikeOf(HIS_BIKE, { lite: true }); wallBike.pose(0, 0, 0, 0); fuse(wallBike.m);
    R.place(wallBike.m, 1.33, 0.86, -1.6, Math.PI / 2);
    R.place(solid([[B(0.05, 0.05, 0.36), 0x6b4a30, 1.24, 1.61, -1.83], [B(0.12, 0.3, 0.02), 0x6b4a30, 1.24, 1.6, -1.99], [C(0.006, 0.006, 0.06, 6).rotateX(Math.PI / 2), 0xc9a24a, hook.x, hook.y + 0.035, hook.z - 0.02]]), 0, 0, 0);
    hung = kenModel(); hung.g.position.copy(hook); R.G.add(hung.g);
    hung.ken.position.set(0, -0.09, 0.02); hung.tama.position.set(0.035, -0.36, 0.02); hung.string.visible = false;
    const cord = solid([[C(0.0014, 0.0014, 1, 4), 0xeeeae0]]); hung.g.add(cord); cord.position.set(0.022, -0.2, 0.024); cord.scale.y = 0.27; cord.rotation.z = 0.08;
    light([0.35, 0.6, -0.75], [0, 0.5, 0], 4.2, 0.9);
  }
  const deskThings = () => { const l = laptop(), cup = mug(0x9c4a3a), beer = can(0x2f6fa8); S.add(l.root).position.copy(LAP); S.add(cup).position.set(-0.42, top, -1.82); S.add(beer).position.set(-1.3, top, -1.5); return { l, cup, beer }; };
  // The cast, lying on the desk by the laptop.
  const castRest = arm => arm.set(V(-0.6, top + 0.045, -1.47), V(-0.5, top + 0.04, -1.17), 0.28 + 0.04 * Math.sin(t * 0.9), 1);

  function* snow() {
    deskThings(); const cast = S.arm({ s: -1, cast: true });
    S.dark = 1;
    S.par((function* () { for (; ;) { castRest(cast); yield; } })());
    const a = S.par(S.shot([[-0.9, 1.42, -0.85], [-0.86, 1.55, -2.6], 44], [[-0.9, 1.4, -0.98], [-0.86, 1.5, -2.6], 40], 5.5));
    yield* S.fade(0, 2);
    yield* S.join(a);
    yield* S.shot([[-0.9, 1.4, -0.98], [-0.86, 1.5, -2.6], 40], [[-0.85, 1.32, -0.95], [-0.58, 0.77, -1.4], 40], 2);
    yield* S.line('Six weeks.', 2.2);
    // The bike, then the kendama by it.
    yield* S.shot([[-0.85, 1.32, -0.95], [-0.58, 0.77, -1.4], 40], [[-0.45, 1.42, 0.1], [1.2, 1.25, -1.7], 48], 2.2);
    yield* S.wait(1.4);
    yield* S.shot([[-0.45, 1.42, 0.1], [1.2, 1.25, -1.7], 48], [[0.05, 1.5, -0.75], [0.13, 1.36, -1.95], 36], 1.8);
    yield* S.press('Take it down');
    yield* S.fade(1, 0.35);
  }
  function* left() {
    deskThings(); const arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), at = V(0.1, 0, -0.62), f = Math.PI, D = createDama(scene, { sound, arm, hand: [-0.12, 1.3, 0.44] }), none = { x: 0, y: 0 };
    S.later(() => D.drop()); hung.g.visible = false; S.later(() => { hung.g.visible = true; });
    let clumsy = none, seen = null;
    S.par((function* () { for (; ;) { const dt = yield; for (const e of D.step(dt, clumsy, at, f)) if (e.type === 'miss' || e.type === 'land') seen = e.type; D.view(S, at, 55); const h = D.K.hf(at, [0.18, 1.26 + 0.006 * Math.sin(t * 1.4), 0.4]); cast.set(h, D.K.hf(at, [0.36, 1.06, 0.2]), 0.3, 0.6); } })());
    S.dark = 1; yield* S.fade(0, 0.7);
    yield* S.wait(0.4);
    yield* S.press('Left hand, then');
    clumsy = { x: 0, y: 0, toss: true }; yield* S.wait(0.12); clumsy = none;
    // The wrist goes the wrong way just before it comes down.
    yield* S.until(() => D.k.phase === 'fly', 0.5);
    yield* S.until(() => D.k.phase !== 'fly' || D.k.timeLeft() < 0.12, 3);
    clumsy = { x: 0.9, y: -0.4 };
    yield* S.until(() => seen, 2.5);
    yield* S.wait(0.2); clumsy = none;
    yield* S.wait(0.9);
    yield* S.line('No.', 1.6);
    yield* S.wait(0.4);
    yield* S.fade(1, 0.6);
  }

  // Any key at all, any button, or a tap, is a poke at the keyboard.
  function pokes() {
    let n = 0, was = 0;
    const f = e => { if (!e.repeat && e.code !== 'Escape' && !e.metaKey && !e.ctrlKey) n++; };
    addEventListener('keydown', f); S.later(() => removeEventListener('keydown', f));
    return () => { const p = [...(navigator.getGamepads?.() ?? [])].find(q => q?.connected && q.buttons.length > 9); let on = 0; p?.buttons.forEach((b, i) => { if (b.value > 0.5 && i !== 9) on |= 1 << i; }); if (on & ~was) n++; was = on; if (input.press && input.using === 'touch') n++; const k = n; n = 0; return k; };
  }
  const TYPE = [[-0.93, 1.14, -1.13], [-0.93, 0.845, -1.72], 34];
  function* typeLine(l, arm, text, screen) {
    const poke = pokes();
    let shown = 0, due = 0, wait = 0, key = 0, press = 1, blink = 0;
    const word = () => S.btn('go', input.using === 'keys' ? 'Type. Any key.' : 'Type').replace(/<b>.*?<\/b>/, m => input.using === 'keys' ? '' : m);
    S.hint(word());
    const to = V(0, 0, 0), at = V(-0.99, top + 0.06, -1.6);
    for (; shown < text.length || press < 1;) {
      const dt = yield;
      due = Math.min(text.length, due + poke() * Math.ceil(text.length / 7)); blink += dt; wait -= dt; press += dt * 9;
      if (shown < due && wait < 0) { const c = text[shown++]; wait = c === ' ' ? 0.05 : 0.055 + Math.random() * 0.05; key = c === ' ' ? 41 : 4 + (c.charCodeAt(0) * 7) % 34; press = 0; sound.click(); }
      l.root.localToWorld(to.copy(l.keys[Math.min(key, l.keys.length - 1)])); to.y += 0.034 + 0.02 * Math.abs(Math.cos(Math.min(1, press) * Math.PI)); to.z += 0.062; to.x -= 0.01;
      at.lerp(to, Math.min(1, dt * 24)); arm.point(at, V(at.x - 0.13, top + 0.07, at.z + 0.28));
      if (shown > text.length * 0.6) S.hint();
      l.screen.draw({ ...screen, typing: text.slice(0, shown), cursor: blink % 1 < 0.6 });
    }
    S.hint();
    yield* S.wait(0.25);
    yield* S.press('Send it');
    sound.clack(0.7, 0.5);
  }
  const LINE1 = 'build me a bike game where you can ride around this area', LINE2 = 'and let me ride my bike in there and let me play kendama';
  function* prompt1() {
    const { l } = deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true });
    S.par((function* () { for (; ;) { castRest(cast); yield; } })());
    l.screen.draw({ typing: '' }); arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27));
    S.dark = 1; const a = S.par(S.shot([[-0.8, 1.34, -0.82], [-0.92, 0.86, -1.66], 44], TYPE, 2.6));
    yield* S.fade(0, 1); yield* S.join(a);
    yield* typeLine(l, arm, LINE1, {});
    l.screen.draw({ lines: [{ text: LINE1 }].map(q => q.text), busy: 1 });
    yield* S.wait(0.5); yield* S.fade(1, 0.5);
    yield* S.wait(1.6); bloop(sound); yield* S.wait(0.9);
    l.screen.draw({ lines: [LINE1], square: 1 }); arm.set(V(-1.24, top + 0.035, -1.45), V(-1.24, top + 0.05, -1.15), 0.3, 1);
    const b = S.par(S.shot([[-0.93, 1.0, -1.32], [-0.93, 0.86, -1.76], 34], [[-0.93, 0.98, -1.4], [-0.93, 0.86, -1.76], 34], 4));
    yield* S.fade(0, 0.5); yield* S.join(b);
    yield* S.line('Huh.', 1.6);
    yield* S.fade(1, 0.4);
  }
  function* prompt2() {
    const { l, beer } = deskThings(), arm = S.arm({ s: 1 }), cast = S.arm({ s: -1, cast: true }), shown = { lines: [LINE1], square: 0 };
    let resting = true;
    S.par((function* () { for (; ;) { if (resting) castRest(cast); yield; } })());
    l.screen.draw({ ...shown, typing: '' }); arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27));
    S.dark = 1; S.look(...TYPE); yield* S.fade(0, 0.5);
    yield* typeLine(l, arm, LINE2, shown);
    let busy = 0, waiting = true;
    S.par((function* () { for (; waiting;) { busy += yield; if (waiting) l.screen.draw({ lines: [LINE1, LINE2], busy }); } })());
    // A beer, the one-handed way.
    const b0 = beer.position.clone(), rest = V(-1.36, top + 0.07, -1.24);
    const hold = (p, k) => arm.grip(V(p.x, p.y + 0.055, p.z), V(p.x - 0.1, p.y + 0.0, p.z + 0.27).lerp(rest, 0), V(0, 1, 0), 0.034, k);
    S.par((function* () { for (let q = 0; !beer.up; q += 0) { q = Math.min(1, q + (yield) * 1.8); hold(b0.clone().lerp(V(b0.x - 0.12, b0.y + 0.02, b0.z + 0.14), 1 - ease(q)), 0.55); } })());
    yield* S.shot(TYPE, [[-1.0, 1.24, -1.05], [-1.2, 0.82, -1.56], 40], 1.4);
    yield* S.press('Open a beer');
    sound.crack(); input.rumble(0.2, 0.5, 80);
    beer.up = true; hold(b0, 0.55);
    yield* S.wait(0.7);
    // Up for a sip, and back; snow, and the screen thinking.
    for (let q = 0; q < 2.6;) { const dt = yield; q += dt; const k = ease(q / 0.9) * (1 - ease((q - 1.7) / 0.9)); beer.position.set(lerp(b0.x, -1.07, k), lerp(b0.y, 1.12, k), lerp(b0.z, -1.17, k)); beer.rotation.x = -0.75 * k * -1; hold(beer.position, 0.55); S.look([-1.0, 1.24, -1.05], [lerp(-1.2, -0.95, k), lerp(0.82, 1.2, k), lerp(-1.56, -1.95, k)], 40 + 4 * k); }
    beer.position.copy(b0); beer.rotation.set(0, 0, 0);
    yield* S.shot([[-1.0, 1.24, -1.05], [-0.95, 1.2, -1.95], 44], [[-0.95, 1.2, -1.02], [-0.9, 1.0, -1.85], 42], 2.6);
    waiting = false; bloop(sound); l.screen.draw({ lines: [LINE1, LINE2], done: true });
    yield* S.wait(1.1);
    // The controller, held as well as it can be.
    const padd = S.add(controller()); padd.position.set(-0.93, top + 0.13, -1.36); padd.rotation.x = 0.55; resting = false;
    l.screen.draw({ lines: [], square: 2 });
    const from = -0.25; let up = 0, fumble = 0;
    const grips = () => { const k = ease(up), y = lerp(from, 0, k), sl = 0.012 * Math.sin(fumble * 9) * Math.max(0, 1 - fumble); padd.position.set(-0.93 + sl, top + 0.16 + y, -1.3); padd.rotation.set(0.6, 0.12 * Math.sin(fumble * 7) * Math.max(0, 1 - fumble), 0.22 * Math.max(0, 1 - fumble) + 0.05);
      padd.updateMatrixWorld(true); const L = padd.localToWorld(V(-0.069, -0.004, 0.045)), Rr = padd.localToWorld(V(0.074, -0.016, 0.052)), ax = V(0.25, 0.55, -0.8).normalize();
      arm.grip(L, V(L.x - 0.13, L.y - 0.17, L.z + 0.2), ax, 0.021, 0.7); cast.grip(Rr, V(Rr.x + 0.16, Rr.y - 0.15, Rr.z + 0.2), V(-0.25, 0.55, -0.8).normalize(), 0.03, 0.42); };
    S.par((function* () { for (; ;) { const dt = yield; up = Math.min(1, up + dt * 1.2); if (up >= 1) fumble += dt * 0.6; grips(); } })());
    grips();
    yield* S.shot([[-0.95, 1.2, -1.02], [-0.9, 1.0, -1.85], 42], [[-0.93, 1.2, -0.98], [-0.93, 0.86, -1.6], 44], 1.2);
    yield* S.wait(1.6);
    yield* S.press('Play');
    yield* S.shot([[-0.93, 1.2, -0.98], [-0.93, 0.86, -1.6], 44], [[-0.93, 0.868, -1.735], [-0.93, 0.862, -1.79], 44], 2.2);
    S.dark = 1; yield* S.wait(0.4);
  }

  // Two small helpers on the stage: a prop that comes with its parts, and an arm that goes when the step does.
  S.add2 = o => { S.add(o.root); return o; };
  S.arm = o => { const a = createArm(scene, o); S.add(a.root); return a; };
  const steps = winter ? [['snow', snow], ['left', left], ['prompt', prompt1], ['again', prompt2]] : [['wake', wake], ['stand', standStep], ['kendama', porch], ['gate', gateStep]];
  await set.run(steps.map(([id, run]) => ({ id, run })), from, each);
}
