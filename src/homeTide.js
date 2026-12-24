// The low tide road to the lighthouse, the life of it (homeWeather.js has the hours and the places, tools/homespoke_weather.mjs lays the land): withies along the
// sandbar with a lantern on every other one, wet sand that holds the sky, the boat on its rope, Ida's table, and what happens to somebody the sea catches.
import * as THREE from 'three';
import { Kit } from './countryBuildings.js';
import { towel } from './homeStage.js';
import { MADE } from './second/cast.js';
import * as W from './homeWeather.js';

const WOOD = 0x6f5a42, GREY = 0x8f887b, WEED = 0x3d4a2c, RED = 0xb5412f, WHITE = 0xf1ede2, IRON = 0x2b3033, PALE = 0xb08b5e, BLUE = 0x4d7f8f;
const LIGHT = { night: 0 };

// ---- What stands there ----
function withies(world) {
  const k = new Kit(31);
  let last = -99, n = 0, s = 0;
  W.LINE.forEach(([x, z], i) => {
    if (i) s += Math.hypot(x - W.LINE[i - 1][0], z - W.LINE[i - 1][1]);
    if (i < 6 || i > W.LINE.length - 4 || s - last < 34) return;
    last = s; n++;
    const [ax, az] = W.LINE[i - 1], [bx, bz] = W.LINE[i + 1], l = Math.hypot(bx - ax, bz - az), side = 5.4, px = x + (bz - az) / l * side, pz = z - (bx - ax) / l * side, y = world.bedAt(px, pz), top = 4.1 + k.dice() * 0.5;
    k.put(px, y, pz, [(k.dice() - 0.5) * 0.12, k.dice() * 6, (k.dice() - 0.5) * 0.12], () => {
      k.tub(0.045, 0.075, top + 0.5, 5, WOOD, 0, top / 2 - 0.25, 0);
      for (let j = 0; j < 3; j++) k.lump(0.13, WEED, (k.dice() - 0.5) * 0.12, 0.25 + j * 0.36, (k.dice() - 0.5) * 0.12, [0.9, 1.3, 0.9], 0.15);      // weed as high as the sea comes
      if (n % 2) { k.beam([0, top - 0.1, 0], [0, top - 0.1, 0.34], 0.04, 0.04, IRON); k.beam([0, top - 0.1, 0.3], [0, top - 0.24, 0.3], 0.02, 0.02, IRON); k.lamp(0, top - 0.42, 0.3, 1.35); }
      else for (let j = 0; j < 9; j++) { const a = j * 0.7; k.beam([0, top - 0.35, 0], [Math.cos(a) * 0.16, top + 0.25 + 0.1 * (j % 3), Math.sin(a) * 0.16], 0.018, 0.018, 0x5a4632, { no: 'fb' }); }      // a broom of twigs
    });
  });
  // The board at the head of the beach, and another at the foot of the rock for the way home.
  const board = (x, z, yaw, lines) => k.put(x, world.bedAt(x, z), z, [0, yaw], () => {
    for (const e of [-0.85, 0.85]) k.box(0.12, 2.3, 0.12, GREY, e, 1.05, 0, { r: [0, 0, e * 0.02] });
    lines.forEach(([t, w, h, c, ink], i) => k.board(t, 0, 1.92 - i * 0.44, 0.09, w, h, c, ink, { tall: h * 0.58 }));
  });
  const [a, b] = [W.LINE[2], W.LINE[9]], ya = Math.atan2(a[0] - b[0], a[1] - b[1]);
  board(a[0] + Math.cos(ya) * 6.4, a[1] - Math.sin(ya) * 6.4, ya - 0.35, [['TO THE LIGHT', 1.95, 0.34, WHITE, RED], ['DRY 5 TO 9, TWICE A DAY', 1.95, 0.27, 0xe6dcc2, 0x2b3a40], ['OTHERWISE, DINNER', 1.5, 0.25, 0xe6dcc2, 0x2b3a40]]);
  board(-842.5, -147.5, 0.25 + Math.PI, [['HOME', 1.2, 0.34, WHITE, 0x2f6f7a], ['IF THE SAND IS WET, GO', 1.95, 0.27, 0xe6dcc2, 0x2b3a40], ['IF IT IS SEA, STAY', 1.95, 0.27, 0xe6dcc2, 0x2b3a40]]);
  // Shells and starfish on the crest.
  for (let i = 8; i < W.LINE.length - 3; i += 2) if (k.dice() < 0.7) {
    const [x0, z0, , half] = W.LINE[i], x = x0 + (k.dice() - 0.5) * half * 1.5, z = z0 + (k.dice() - 0.5) * half * 1.5, y = world.bedAt(x, z);
    k.put(x, y + 0.02, z, [0, k.dice() * 6, 0], () => { if (i % 5) k.lump(0.07 + 0.05 * k.dice(), [0xf0e2cf, 0xe3b9a4, 0xc9b8c4][i % 3], 0, 0, 0, [1, 0.5, 0.8], 0.1); else { const c = k.tint([0xd9713a, 0xc4536a][i % 2], 0.1); for (let j = 0; j < 5; j++) { const q = j * 1.2566, p = (r, t, h) => [Math.cos(q + t) * r, h, -Math.sin(q + t) * r]; k.tri(p(0.05, -0.6, 0.015), p(0.21, 0, 0.005), [0, 0.05, 0], c); k.tri(p(0.21, 0, 0.005), p(0.05, 0.6, 0.015), [0, 0.05, 0], c); } } });
  }
  const g = k.done('withies'); g.children[0].castShadow = false; return g;
}
// The boat's two posts and the rope between them, sagging to a hand's height over the sea.
function ropeway(world, high) {
  const k = new Kit(32), A = W.FERRY.from.post, B = W.FERRY.to.post, top = p => [p[0], Math.max(world.height(...p, false) + 1.25, high + 1.5), p[1]], a = top(A), b = top(B);
  for (const p of [a, b]) { k.box(0.24, 2.6, 0.24, WOOD, p[0], p[1] - 1.05, p[2]); k.tub(0.2, 0.2, 0.09, 8, IRON, p[0], p[1] - 0.02, p[2]); k.box(0.3, 0.07, 0.3, GREY, p[0], p[1] + 0.27, p[2], { s: 0.07 }); }
  const at = t => { const sag = 0.95 * 4 * t * (1 - t); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag, a[2] + (b[2] - a[2]) * t]; };
  for (let i = 0; i < 14; i++) k.beam(at(i / 14), at((i + 1) / 14), 0.045, 0.045, 0xd8c7a0, { no: 'fb' });
  k.put(a[0] + 0.05, a[1] - 0.55, a[2] + 0.2, [0, 0.9], () => k.board('PULL', 0, 0, 0, 0.62, 0.26, WHITE, 0x2b3a40)); k.put(b[0], b[1] - 0.55, b[2] + 0.2, [0, -0.9], () => k.board('PULL', 0, 0, 0, 0.62, 0.26, WHITE, 0x2b3a40));
  const g = k.done('ropeway'); g.userData.rope = at; return g;
}
// A flat-sterned rowing boat. The lid is never seen: it keeps the sea out of the bottom (boating.js).
const LID = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide });
export function rowboat(color = BLUE, len = 4.6, beam = 1.7) {
  const k = new Kit(33); k.hull(0, 0.32, 0, len, beam, 0.52, color, 0xc9b28c, { stern: true, seats: [-0.62, 0.2], bottom: 0xe9e2d0 }); k.box(0.9, 0.05, 2.1, PALE, 0, -0.06, 0.1, { no: 'u' });
  const g = k.done('rowboat'), n = 10, pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, w = Math.max(0.01, t < 0 ? 0.74 + 0.26 * (1 - t * t) : 1 - t ** 2.4) * beam / 2; pos.push(-w, 0.3, t * len / 2, w, 0.3, t * len / 2); if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 2, i * 2 + 3, i * 2 + 1); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); const lid = new THREE.Mesh(q, LID); lid.renderOrder = -0.2; g.add(lid);
  g.rotation.order = 'YXZ'; return g;
}
// The table on the grass, laid: a lantern, bread, a pot, two bowls. Only while somebody is home.
function table(world) {
  const k = new Kit(34);
  k.box(1.7, 0.06, 0.95, PALE, 0, 0.74, 0); for (let i = 0; i < 4; i++) k.box(0.08, 0.72, 0.08, WOOD, i % 2 ? 0.75 : -0.75, 0.36, i < 2 ? 0.36 : -0.36, { no: 'tu' });
  k.box(1.25, 0.012, 0.97, 0xe9e2d0, 0, 0.777, 0, { no: 'u' }); for (const x of [-0.36, 0, 0.36]) k.box(0.05, 0.014, 0.975, RED, x, 0.779, 0, { no: 'u' });
  k.bench(0, 0, 0.92, 1.5, Math.PI); k.bench(0, 0, -0.92, 1.5, 0);
  k.tub(0.19, 0.16, 0.2, 10, 0x2f6f7a, 0.42, 0.88, 0.02); k.tub(0.2, 0.2, 0.03, 10, 0x2a6370, 0.42, 0.995, 0.02); k.lump(0.035, IRON, 0.42, 1.03, 0.02);
  for (const s of [-1, 1]) { k.tub(0.12, 0.07, 0.07, 10, WHITE, -0.02, 0.82, s * 0.27); k.tub(0.105, 0.105, 0.005, 10, 0xd98a3a, -0.02, 0.853, s * 0.27); k.tub(0.045, 0.04, 0.1, 8, 0x9fb7c4, 0.22 * s - 0.05, 0.83, s * 0.3); }
  k.box(0.34, 0.03, 0.2, WOOD, -0.5, 0.79, 0.02); k.lump(0.12, 0xc08a4a, -0.53, 0.85, 0.02, [1.3, 0.7, 0.75]); k.box(0.03, 0.09, 0.12, 0xe8cfa0, -0.36, 0.85, 0.02);
  k.lamp(0.02, 0.92, -0.01, 1.5);
  const g = k.done('table'), [x, z] = W.TABLE; g.position.set(x, world.height(x, z, false), z); g.rotation.y = TABLE_YAW; g.updateMatrixWorld(true); return g;
}
const TABLE_YAW = -0.75;      // its long side to the sunset, a bench either side

// The wet sand: a skin of water over the bar and the flats round it, in patches, with the puddles' own water on it (sky.js), so it holds the sky, the rock and the lanterns' line.
function sheen(world, water) {
  const low = (world.WATERS.find(w => w.tidal)?.high ?? 0) - world.TIDE;              // under this it is sea, not wet sand
  const pos = [], rim = [], wood = [], idx = [], M = 10; let seed = 5; const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  W.LINE.forEach(([x, z, , half], i) => {
    const [ax, az] = W.LINE[Math.max(0, i - 1)], [bx, bz] = W.LINE[Math.min(W.LINE.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az) || 1, ux = (bz - az) / l, uz = -(bx - ax) / l, wide = half + 5;
    for (let j = 0; j <= M; j++) {
      const u = (j / M * 2 - 1) * wide, px = x + ux * u, pz = z + uz * u, edge = Math.max(0, Math.abs(j / M * 2 - 1) - 0.7) / 0.3;
      pos.push(px, world.bedAt(px, pz) + 0.035, pz); rim.push(Math.max(0, Math.min(1, (low + 0.16 - world.bedAt(px, pz)) / 0.16)) * 1.6 + (i < 2 || i > W.LINE.length - 3 ? 1.6 : 0) + edge * 1.2 + 0.52 + 0.62 * Math.sin(i * 0.55 + Math.sin(j * 1.1) * 1.4) * Math.cos(j * 0.9 + i * 0.13) + 0.25 * (dice() - 0.5)); wood.push(0);
      if (i && j) { const a = i * (M + 1) + j; idx.push(a, a - 1, a - M - 2, a, a - M - 2, a - M - 1); }
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('rim', new THREE.Float32BufferAttribute(rim, 1)); g.setAttribute('wood', new THREE.Float32BufferAttribute(wood, 1)); g.setIndex(idx);
  const mat = water.clone(); mat.uniforms = { ...water.uniforms, fill: { value: 0.8 } }; mat.defines = { ...water.defines }; mat.needsUpdate = true;
  const m = new THREE.Mesh(g, mat); m.name = 'wetsand'; return m;
}

// Crabs. They have somewhere to be, sideways.
function crabs(world) {
  const list = [12, 40, 71, 104, 131].map((i, n) => {
    const k = new Kit(40 + n), c = [0xc4583a, 0xa8483a, 0xd07a42][n % 3]; k.lump(0.09, c, 0, 0.075, 0, [1.25, 0.55, 0.85]);
    for (const e of [-1, 1]) { for (let j = 0; j < 3; j++) { const z = (j - 1) * 0.045; k.beam([e * 0.07, 0.07, z], [e * 0.15, 0.1, z * 1.6], 0.018, 0.018, c, { no: 'fb' }); k.beam([e * 0.15, 0.1, z * 1.6], [e * 0.19, 0, z * 1.9], 0.014, 0.014, c, { no: 'fb' }); } k.lump(0.04, c, e * 0.1, 0.08, 0.12, [1, 0.7, 1.4]); k.lump(0.012, IRON, e * 0.025, 0.14, 0.05); }
    const [x, z, , half] = W.LINE[i], g = k.done('crab'); g.children[0].castShadow = false; return { g, x: x + half * 0.4, z, i, u: half * 0.4, to: half * 0.4, t: n };
  });
  return { list, frame(dt, at, up) {
    for (const c of list) {
      const [x, z, , half] = W.LINE[c.i], [bx, bz] = W.LINE[c.i + 1], l = Math.hypot(bx - x, bz - z), ux = (bz - z) / l, uz = -(bx - x) / l, d = Math.hypot(c.x - at.x, c.z - at.z);
      c.g.visible = up && d < 60; if (!c.g.visible) continue;
      if (d < 7) { const s = (at.x - x) * ux + (at.z - z) * uz; c.to = (s > c.u ? -1 : 1) * (half + 1.5); } else if ((c.t -= dt) < 0) { c.t = 2 + Math.random() * 5; c.to = (Math.random() * 2 - 1) * half; }
      const go = Math.max(-1, Math.min(1, (c.to - c.u) * 3)) * (d < 9 ? 2.6 : 0.5); c.u += go * dt;
      c.x = x + ux * c.u; c.z = z + uz * c.u; c.g.position.set(c.x, world.bedAt(c.x, c.z) + 0.01 + Math.abs(go) * 0.012 * Math.abs(Math.sin(performance.now() / 32)), c.z); c.g.rotation.y = Math.atan2(ux, uz) + Math.PI / 2;
    }
  } };
}

// ---- What Ida says. Nobody ever says why the sea does it. ----
const CAUGHT = ['Good evening. You’re in the sea.', 'Don’t get up.', 'There you are. I put out two bowls.', 'You’ve got a starfish. No, leave it, it’s fine.'];
const DINNER = [
  [['It’s only soup. The sea does the rest.', 5], ['I read that a fish never finds out about water. I think about that fish.', 6.5], ['More bread?', 3]],
  [['People ask if it’s lonely. It’s the same as anywhere. You set the table and see.', 6.5], ['I had a radio. It only got one station, and the station was me.', 6], ['Eat, eat.', 3]],
  [['There was a man who came every day to ask the time. He had a watch.', 6], ['Lovely man.', 3], ['You’re holding your spoon like a tire lever.', 4.5]],
  [['I write down what color it was. Tonight I’m going to have to make up a word.', 6.5], ['Pass me that? No. Never mind. It’s perfect where it is.', 5]],
];

export function createHomeTide({ scene, bike, world, state, stage, sound, toast, menu, hour, hourTo, ownTown, water, save }) {
  const sea = world.WATERS.find(w => w.tidal), high = sea.high ?? sea.y, group = new THREE.Group(), poles = withies(world), rope = ropeway(world, high), board = table(world), wet = sheen(world, water()), walkers = crabs(world), boat = rowboat();
  group.name = 'homeTide'; group.add(poles, rope, wet, boat, ...walkers.list.map(c => c.g)); scene.add(group, board);
  const home = () => ownTown()?.of('lighthouse')[0]?.g.userData.isOpen, D = () => state.homeDays ??= {}, level = () => sea.y - 0.1, depth = (x, z) => sea.y - world.bedAt(x, z);
  // How far across the boat floats, from the headland (0) to the rock (1), as the sea stands now.
  const A = W.FERRY.from.bow, B = W.FERRY.to.bow, LONG = Math.hypot(B[0] - A[0], B[1] - A[1]), HEAD = Math.atan2(B[0] - A[0], B[1] - A[1]), at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  const ends = () => { let a = 0, b = 1; while (a < 0.45 && depth(...at(a)) < 0.4) a += 0.02; while (b > 0.55 && depth(...at(b)) < 0.4) b -= 0.02; return [a, b]; };
  let side = 0, wetFor = 0, was = null, caught = 0;        // side: which shore the boat is at, 0 the headland
  const moor = () => { const [a, b] = ends(), [x, z] = at(side ? b : a), t = performance.now() / 1000; boat.position.set(x, level() + 0.03 + 0.02 * Math.sin(t * 1.3), z); boat.rotation.set(0.012 * Math.sin(t), HEAD, 0.025 * Math.sin(t * 0.9)); };

  // ---- Across by the rope: you pull, hand over hand, and it goes on a little by itself. ----
  function* cross(S) {
    const [a, b] = ends(), from = side ? b : a, to = side ? a : b, dir = side ? -1 : 1, face = HEAD + (side ? Math.PI : 0), fx = Math.sin(HEAD), fz = Math.cos(HEAD), at3 = W.FERRY[side ? 'to' : 'from'].post, mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    let u = 0, v = 0, reach = 0, t = performance.now() / 1000, told = 0; const far = Math.abs(to - from) * LONG;
    const pose = () => {
      t += S.dt; const [x, z] = at(from + dir * u / LONG), y = level() + 0.03 + 0.02 * Math.sin(t * 1.3), roll = 0.03 * Math.sin(t * 1.1) + 0.02 * v * Math.sin(reach), pitch = 0.012 * Math.sin(t * 0.8);
      boat.position.set(x, y, z); boat.rotation.set(pitch, HEAD, roll); S.layBike(x - fx * 0.95, z - fz * 0.95, y + 0.16, HEAD + 0.15);
      // You stand amidships, both hands on the rope that runs past your shoulder.
      const px = x + fx * 0.75, pz = z + fz * 0.75, q = ((px - at3[0]) * (B[0] - A[0]) + (pz - at3[1]) * (B[1] - A[1])) / LONG / Math.hypot(W.FERRY.to.post[0] - W.FERRY.from.post[0], W.FERRY.to.post[1] - W.FERRY.from.post[1]), r = rope.userData.rope(Math.max(0, Math.min(1, side ? 1 + q : q)));
      const c = Math.cos(face), s = Math.sin(face), dx = r[0] - px, dz = r[2] - pz, lx = dx * c - dz * s, ly = Math.min(1.5, Math.max(0.95, r[1] - y - 0.1)), hand = o => { const p = (reach / Math.PI + o) % 2, z = p < 1 ? 0.62 - 0.55 * p : 0.07 + 0.55 * (p - 1), up = p < 1 ? 0 : 0.12 * Math.sin((p - 1) * Math.PI); return [Math.max(-0.35, Math.min(0.35, lx)), ly + up, z]; };
      Object.assign(S.me.want, { x: px, y: y - 0.05, z: pz, face, glide: true, hands: [hand(0), hand(1)], look: [px + Math.sin(face) * 9, y + 1.3, pz + Math.cos(face) * 9] }); S.me.roll = roll * 0.6; S.me.pitch = 0.1 + 0.07 * Math.sin(reach) * Math.min(1, v);
      return [x, y, z];
    };
    let p = pose(); const cam = () => { const k = u / far, w = 0.9 - 1.5 * k; S.cam([p[0] - Math.sin(face + w) * 7.2, p[1] + 2.5 - 0.5 * k, p[2] - Math.cos(face + w) * 7.2], [p[0] + Math.sin(face) * 3, p[1] + 1.6 + 1.6 * (side ? 0 : k), p[2] + Math.cos(face) * 3], { fov: 58, ease: 2.2 }); };
    sound.plop?.(0.8); cam();
    while (u < far) {
      const pull = Math.max(0, S.input.fwd || 0), old = reach; if (S.input.back > 0.3 && u < 1) { side ^= 0; return { ...landing(side) }; }
      v += (pull * 1.9 - v * 0.95) * S.dt; u = Math.min(far, u + v * S.dt); reach += S.dt * (pull ? 3.6 : 0.8 * v);
      if (Math.floor(old / Math.PI) !== Math.floor(reach / Math.PI) && pull) { sound.tone?.({ noise: true, freq: 900, len: 0.16, vol: 0.05 }); sound.plop?.(0.12); }
      if (!told && u > 1) { told = 1; S.cue(''); } else if (!told) S.cue(S.input.pad ? 'Hold ✕ to pull' : 'Hold W to pull');
      p = pose(); cam(); yield;
    }
    side ^= 1; S.cue(''); sound.bonk?.();
    for (let q = 0; q < 0.5; q += S.dt) { v = 0; p = pose(); yield; }
    return landing(side);
  }
  function landing(at) {      // off the bows and up to dry ground
    const [x, z] = W.FERRY[at ? 'to' : 'from'].stand; return { x, z, heading: at ? Math.PI * 1.1 : HEAD + Math.PI };
  }

  // ---- At Ida's table ----
  const T = board.position, yaw = TABLE_YAW, spot = (x, z) => [T.x + x * Math.cos(yaw) + z * Math.sin(yaw), T.z - x * Math.sin(yaw) + z * Math.cos(yaw)];
  const eat = (one, S, o, talking) => { const c = (S.t * 0.42 + o) % 1, up = c < 0.35 ? 0 : c < 0.5 ? (c - 0.35) / 0.15 : c < 0.68 ? 1 : c < 0.82 ? 1 - (c - 0.68) / 0.14 : 0, e = up * up * (3 - 2 * up) * (talking ? 0 : 1); one.want.hands = [[-0.1 + 0.06 * e, 0.86 + 0.42 * e - 0.02 * Math.sin(S.t * 6) * (1 - e), 0.42 - 0.2 * e], [0.16, 0.82, 0.38]]; };
  const spoon = (S, one) => { const k = new Kit(50); k.beam([0, 0, -0.05], [0, 0.01, 0.12], 0.012, 0.008, 0xc8ccd0); k.lump(0.022, 0xc8ccd0, 0, 0.01, 0.14, [1, 0.5, 1.3], 0); const m = k.done('spoon'); one.me.add(m); return () => { const h = one.me.userData.life.hands[0]; if (h) { m.position.copy(h); m.position.y += 0.02; m.rotation.set(0.25, 0.7, 0); } }; };
  function* dine(S) {
    const h = hour(), n = D().dinners = (D().dinners ?? 0) + 1, lines = DINNER[(n - 1) % DINNER.length], ida = S.cast(MADE.ida);
    const [ax, az] = spot(0, 0.92), [bx, bz] = spot(0, -0.92), y = T.y;
    Object.assign(S.me.want, { x: ax, y, z: az, face: yaw + Math.PI, glide: true, sit: 1, seat: 0.45, feet: [0, 0.4] }); Object.assign(ida.want, { x: bx, y, z: bz, face: yaw, glide: true, sit: 1, seat: 0.45, feet: [0, 0.38] });
    S.me.want.look = [bx, y + 1.15, bz]; ida.want.look = [ax, y + 1.2, az];
    const [px, pz] = [W.ROCK.x + 9.3, W.ROCK.z + 11]; S.bike({ x: px, z: pz, heading: 0.4, lean: -0.12, onStand: true });
    if (LIGHT.night > 0.35) S.lamp([T.x, y + 1.25, T.z], 0xffb060, 3, 7); const mine = spoon(S, S.me), hers = spoon(S, ida); let talk = 0;
    const view = k => { const a = yaw + 1.05 + k * 0.34, d = 3.0 + k * 1.1, mx = T.x, mz = T.z; S.cam([mx + Math.sin(a) * d, y + 1.4 + k * 0.4, mz + Math.cos(a) * d], [mx - 0.2, y + 1.12 + 0.25 * k, mz], { fov: 52, ease: 1.2, cut: k === 0 }); };
    view(0); let k = 0; const frame = () => { k += S.dt / 26; view(Math.min(1, k + 1e-4)); eat(S.me, S, 0.1, false); eat(ida, S, 0.55, talk > 0); ida.want.talk = talk > 0; talk -= S.dt; mine(); hers(); };
    const go = function* (s) { for (let t = 0; t < s; t += S.dt) { frame(); if (t > 0.6 && S.input.press) break; yield; } };
    frame(); { const fade = S.in(1.1); for (let r = fade.next(); !r.done; r = fade.next()) { frame(); yield; } }
    yield* go(1.6);
    for (const [text, s] of lines) { S.say('Ida', text, s, [bx, y + 1.4, bz]); talk = s * 0.62; yield* go(s + 0.5); }
    ida.act('nod'); yield* go(1.6);
    S.after = () => after(h);
    const [ex, ez] = [W.ROCK.x + 10.4, W.ROCK.z + 9.4]; return { x: ex, z: ez, heading: 2.2 };
  }
  // The plates are done: stay for the road, or take the boat.
  function after(h) {
    if (W.roadOpen(h)) return toast('The road is still dry. Ida is already washing up.', 5);
    const opens = Math.round((h + W.opensIn(h)) % 24 * 2) / 2, clock = `${(opens + 11) % 12 + 1 | 0}${opens % 1 ? ':30' : ''} ${opens < 12 ? 'AM' : 'PM'}`;
    menu('The sea is in', [
      { label: 'Stay until the road comes back', note: `About ${clock}. There’s a blanket`, go: () => stage.play(stay) },
      { label: 'Take the boat home', note: 'It’s down on the rope, by the east landing', go: () => toast('The boat is on its rope at the foot of the road.', 5) },
    ]);
  }
  function* stay(S) {
    const h = hour(), [ax, az] = spot(0, 0.92), y = T.y; S.bike({ x: W.ROCK.x + 9.3, z: W.ROCK.z + 11, heading: 0.4, lean: -0.12, onStand: true }); S.wear(add => towel(add, 0x5b6f86, 0xe9e2d0));
    Object.assign(S.me.want, { x: ax, y, z: az, face: yaw + 0.5, glide: true, sit: 1, seat: 0.45, feet: [0, 0.42], look: [ax - 30, y + 1, az + 14] });
    const cam = (d, up, cut) => S.cam([ax + Math.sin(yaw + 2.7) * d, y + up, az + Math.cos(yaw + 2.7) * d], [ax - 1.2, y + 1.1, az + 0.6], { fov: 50, ease: 0.8, cut });
    cam(3.4, 1.7, true); yield* S.in(0.8); cam(5.2, 2.3); yield* S.wait(2.4); yield* S.out(1.4);
    hourTo((h + W.opensIn(h) + 0.12) % 24); yield* S.wait(0.5); cam(5.8, 2.5, true); yield* S.in(1.8); S.say('Ida', ['You snore like an outboard. It was nice to have one again.', 'The road’s back. Take some bread.', 'Mind the crabs. They’re in a mood.'][(D().dinners ?? 0) % 3], 5.5); cam(4.6, 2.1); yield* S.wait(5);
    save?.(); return { x: W.ROCK.x + 10.4, z: W.ROCK.z + 9.4, heading: 2.2 };
  }

  // ---- The sea got there first ----
  function* rescue(S) {
    const { x, z } = S.from, n = D().caught = (D().caught ?? 0) + 1, face = S.from.heading, ida = S.cast(MADE.ida), row = rowboat(0xc8743f, 4.4, 1.6), y = () => Math.max(world.bedAt(x, z), level() - 1.02);
    S.add(row); S.bike(null); const star = new Kit(60); { const c = star.tint(0xd9713a, 0.05); for (let j = 0; j < 5; j++) { const q = j * 1.2566, p = (r, t, h) => [Math.cos(q + t) * r, h, -Math.sin(q + t) * r]; star.tri(p(0.045, -0.6, 0.02), p(0.15, 0, -0.03), [0, 0.04, 0], c); star.tri(p(0.15, 0, -0.03), p(0.045, 0.6, 0.02), [0, 0.04, 0], c); } }
    const s = star.done('starfish'); s.position.set(0, 1.83 * (S.me.me.userData.life.k ?? 1), 0); S.me.me.add(s);
    // She comes from the rock's side, across your view, rowing with her back to you, as one does, and stops exactly beside you.
    const toRock = Math.atan2(W.ROCK.x - x, W.ROCK.z - z), sx = Math.cos(toRock), sz = -Math.sin(toRock), end = [x + sx * 1.75, z + sz * 1.75]; let d = 17, v = 2.6, stroke = 0;
    const side = toRock + Math.PI / 2; S.cam([x + Math.sin(side + 0.5) * 6.3, level() + 1.7, z + Math.cos(side + 0.5) * 6.3], [x + Math.sin(toRock) * 1.6, level() + 0.9, z + Math.cos(toRock) * 1.6], { fov: 54, ease: 2 });
    const oars = [-1, 1].map(e => { const k = new Kit(61); k.tub(0.02, 0.02, 2.1, 5, PALE, 0, 0, 0.45, { lie: true }); k.box(0.15, 0.02, 0.5, PALE, 0, 0, 1.6); const g = k.done('oar'); g.position.set(e * 0.72, 0.42, 0.25); g.rotation.order = 'YXZ'; row.add(g); return [e, g]; });
    const pose = () => {
      const t = S.t; stroke += S.dt * (v > 0.3 ? 3.1 : 0); const bx = end[0] + Math.sin(toRock) * d, bz = end[1] + Math.cos(toRock) * d, by = level() + 0.03 + 0.025 * Math.sin(t * 1.7), head = toRock + Math.PI, pull = Math.sin(stroke), dip = Math.cos(stroke);
      row.position.set(bx, by, bz); row.rotation.set(0.02 * pull * Math.min(1, v), head, 0.02 * Math.sin(t)); for (const [e, g] of oars) g.rotation.set(v > 0.3 ? 0.12 + 0.14 * Math.max(-0.6, dip) : -0.05, e * (Math.PI / 2 + (v > 0.3 ? 0.55 * pull : 0.5)), 0);
      Object.assign(ida.want, { x: bx + Math.sin(head) * 0.45, y: by - 0.12, z: bz + Math.cos(head) * 0.45, face: v > 0.3 ? head + Math.PI : head + Math.PI + (sx * Math.cos(head) - sz * Math.sin(head) > 0 ? -1.2 : 1.2), glide: true, sit: 1, seat: 0.38, feet: [0, 0.6], hands: v > 0.3 ? [[-0.24, 0.82, 0.42 + 0.17 * pull], [0.24, 0.82, 0.42 + 0.17 * pull]] : null, look: v > 0.3 ? null : [x, level() + 0.6, z] });
      ida.pitch = v > 0.3 ? -0.16 * pull : 0; Object.assign(S.me.want, { x, y: y() + 0.03 * Math.sin(t * 1.7), z, face, glide: true, hands: [[-0.42, 1.02, 0.25], [0.42, 1.02, 0.25]], look: [bx, by + 1, bz] });
    };
    sound.plop?.(1); pose(); { let t = 0; while (d > 0.05) { t += S.dt; v = Math.min(2.6, 0.25 + d * 0.8); d = Math.max(0, d - v * S.dt); if (Math.floor((stroke + S.dt * 3.1) / 6.283) > Math.floor(stroke / 6.283)) sound.plop?.(0.25); pose(); yield; } }
    v = 0; const say = CAUGHT[(n - 1) % CAUGHT.length]; S.say('Ida', say, 4, [row.position.x, row.position.y + 1.2, row.position.z]); for (let t = 0; t < 2.6; t += S.dt) { ida.want.talk = t < 1.8; pose(); yield; }
    S.me.act('shrug'); for (let t = 0; t < 1.5; t += S.dt) { pose(); yield; }
    yield* S.out(0.9); S.remove(row); S.drop(ida); S.wear(towel); return yield* dine(S);
  }
  // Nobody home, or not far out: the sea hands you back to the beach, politely.
  function* ashore(S) {
    const [x, z] = [W.LINE[0][0] + 5, W.LINE[0][1] + 2], y = world.height(x, z, false), a = Math.atan2(W.LINE[8][0] - x, W.LINE[8][1] - z); S.bike(null); yield* S.out(0.8); S.wear(towel);
    S.bike({ x: x + Math.cos(a) * 1.7, z: z - Math.sin(a) * 1.7, heading: a + 0.5, lean: -1.45 }); Object.assign(S.me.want, { x, y, z, face: a, glide: true, sit: 1, seat: 0.1, feet: [0, 0.62], look: [W.ROCK.x, 20, W.ROCK.z] });
    S.cam([x - Math.sin(a - 0.5) * 4.6, y + 1.9, z - Math.cos(a - 0.5) * 4.6], [x + Math.sin(a) * 3, y + 0.8, z + Math.cos(a) * 3], { cut: true, fov: 55 }); yield* S.in(1); yield* S.wait(1.2); toast('Handed back by the sea, with a towel. Nobody saw whose.', 5); yield* S.wait(3.4);
    D().caught = (D().caught ?? 0) + 1; return { x, z, heading: a + 1.2 };
  }

  return {
    group, board,
    offers(x, z, add) {                                  // the boat goes even while the story holds the rest: it is the only way over at high water
      const s = W.FERRY[side ? 'to' : 'from'].stand, o = W.FERRY[side ? 'from' : 'to'].stand;
      if (Math.hypot(x - s[0], z - s[1]) < 5) add(side ? 'take the boat back across' : 'take the boat across to the light', () => stage.play(cross), { note: 'Hand over hand, along the rope', direct: true });
      else if (Math.hypot(x - o[0], z - o[1]) < 5) add('pull the boat over', () => { side ^= 1; sound.plop?.(0.6); toast('The boat comes over by itself, bumping a little, like a cow.', 4); }, { note: 'It’s on the other side', direct: true });
      if (!W.held() && home() && Math.hypot(x - T.x, z - T.z) < 6.5) { const h = hour(); add(`sit down to ${h < 11 && h > 4 ? 'breakfast' : h < 16 && h > 4 ? 'lunch' : 'dinner'} with Ida`, () => stage.play(function* (S) { yield* S.out(0.5); return yield* dine(S); }), { note: 'There’s soup', direct: true }); }
    },
    // Each frame, riding or not. p: where you are; free: whether the sea may do anything to you.
    frame(dt, p, night, free) {
      const drop = high - sea.y, near = Math.min(W.nearBar(p.x, p.z).d, Math.hypot(p.x - W.ROCK.x, p.z - W.ROCK.z)), open = drop > W.ROAD_OPEN * 0.8;
      board.visible = !!home() && near < 260; poles.visible = near < 900; rope.visible = boat.visible = Math.hypot(p.x - A[0], p.z - A[1]) < 500;
      wet.visible = near < 230 && drop > 0.9; wet.material.uniforms.fill.value = Math.max(0, Math.min(0.92, (drop - 0.9) * 2.4)) * (0.72 + 0.28 * Math.min(1, W.shutsIn(hour()) / 3 + 0.4));
      if (Math.abs(night - LIGHT.night) > 0.03) { LIGHT.night = night; for (const g of [poles, rope, board]) g.userData.night(night); }
      if (rope.visible && !stage.on()) moor();
      if (near < 260) walkers.frame(dt, p, open && !stage.on());
      if (near > 420) { was = null; wetFor = 0; return; }
      const dry = W.roadOpen(hour()) || drop >= W.ROAD_OPEN;
      if (free && was !== null && dry !== was) toast(dry ? 'The road to the lighthouse is up. It’s wet sand all the way, and fast.' : 'The sea is over the road.', 5);
      if (free && dry && caught !== 1 && W.shutsIn(hour()) < 0.35 && near < 40) { caught = 1; toast('The edges of the road are getting closer together.', 5); } if (!dry) caught = 0;
      was = dry;
      const b = W.nearBar(p.x, p.z), deep = depth(p.x, p.z);
      wetFor = free && !W.held() && deep > 0.5 && (b.d < 45 || Math.hypot(p.x - W.ROCK.x, p.z - W.ROCK.z) < 48) ? wetFor + dt : Math.max(0, wetFor - dt * 2);
      if (wetFor > 3.2) { wetFor = 0; stage.play(home() && b.at > 0.25 ? rescue : ashore); }
    },
    // for the pictures and the tests
    scenes: { cross, dine, stay, rescue, ashore }, side: s => { if (s !== undefined) side = s; return side; },
  };
}
