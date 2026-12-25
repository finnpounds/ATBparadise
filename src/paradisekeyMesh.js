// How the things of Paradise Valley's chapter look (paradisekey.js has the rules and the words; longwayMesh.js makes this, and gives it a frame): the freezer and its orange cord, the
// sign over Main Street and the three letters off it, the telescope, the board on the marsh, the man at his sink, the small gray door. Only in a game on the chapter. Looks only.
// show.lit: which of the sign's letters are on, while a scene has the switches (paradisekeyMoments.js); show.scope: [yaw, pitch] of the telescope; show.scopeless: it is put away.
import * as THREE from 'three';
import * as world from './world.js';
import { box, rod, group, words, glow } from './repairMesh.js';
import { CHAPTER, fixed, partOf, smalls } from './repairs.js';
import { SIGN, LAMP, SCOPE, SINK, GRAY, FARM, HUSH } from './paradisekey.js';

const PI = Math.PI, WOOD = 0xb08a57, POST = 0x6a5038, IRON = 0x2c3034, WHITE = 0xf2efe6, BLUE = 0x8fd4ff, PINK = 0xff8cc4;

// Letters of glass tube: strokes in a box one wide and one high.
const S_ = [[0.92, 0.82], [0.7, 0.98], [0.3, 0.98], [0.08, 0.8], [0.14, 0.6], [0.5, 0.5], [0.86, 0.4], [0.92, 0.2], [0.7, 0.02], [0.3, 0.02], [0.08, 0.18]];
const TUBE = { P: [[[0.1, 0], [0.1, 1], [0.66, 1], [0.9, 0.86], [0.9, 0.62], [0.66, 0.48], [0.1, 0.48]]], A: [[[0.04, 0], [0.5, 1], [0.96, 0]], [[0.22, 0.36], [0.78, 0.36]]], R: [[[0.1, 0], [0.1, 1], [0.66, 1], [0.9, 0.86], [0.9, 0.64], [0.66, 0.5], [0.1, 0.5]], [[0.5, 0.5], [0.94, 0]]],
  D: [[[0.1, 0], [0.1, 1], [0.58, 1], [0.92, 0.74], [0.92, 0.26], [0.58, 0], [0.1, 0]]], I: [[[0.5, 0], [0.5, 1]], [[0.26, 1], [0.74, 1]], [[0.26, 0], [0.74, 0]]], S: [S_], E: [[[0.9, 1], [0.1, 1], [0.1, 0], [0.9, 0]], [[0.1, 0.52], [0.74, 0.52]]] };
const joined = list => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(o => [...o.toNonIndexed().attributes.position.array]), 3)); return g; };
// One letter, w by h, its middle at the origin: { g, on(k) }, k from 0 (dead glass) to 1.
export function letter(ch, w, h, color, r = 0.035) {
  const geo = [], up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion();
  for (const line of TUBE[ch]) for (let i = 1; i < line.length; i++) {
    a.set((line[i - 1][0] - 0.5) * w, (line[i - 1][1] - 0.5) * h, 0); b.set((line[i][0] - 0.5) * w, (line[i][1] - 0.5) * h, 0);
    const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length() + r, 6, 1); q.setFromUnitVectors(up, d.clone().normalize());
    geo.push(g.applyQuaternion(q).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2));
  }
  const m = new THREE.Mesh(joined(geo), new THREE.MeshBasicMaterial({ color })), lit = new THREE.Color(color), dead = new THREE.Color(0x566069);
  return { g: m, on: k => m.material.color.lerpColors(dead, lit, k) };
}
export const WORD = 'PARADISE', WENT = [3, 4, 7];                            // the letters that were away: A, D and E
export const hueOf = i => WENT.includes(i) ? PINK : BLUE;

export function telescope() {                                                // on its post, the eyepiece at the origin's side: { root, head }
  const root = new THREE.Group(), head = new THREE.Group();
  root.add(group(g => { rod(g, 0.07, 1.15, 0x4f6a63, 0, 0.57, 0, 0, 0, 12); rod(g, 0.2, 0.06, 0x4f6a63, 0, 0.03, 0, 0, 0, 14); box(g, 0.2, 0.26, 0.16, 0x4f6a63, 0, 1.0, 0); box(g, 0.05, 0.012, 0.01, 0xd9ad55, 0, 1.06, -0.085); }));
  head.add(group(g => { rod(g, 0.085, 0.62, 0x5f8078, 0, 0, 0.12, PI / 2, 0, 16); rod(g, 0.1, 0.1, 0x3a4f4a, 0, 0, 0.44, PI / 2, 0, 16); rod(g, 0.04, 0.14, IRON, 0, 0, -0.25, PI / 2, 0, 12); for (const s of [-1, 1]) box(g, 0.03, 0.03, 0.2, IRON, s * 0.13, -0.02, -0.12); box(g, 0.24, 0.04, 0.05, IRON, 0, -0.07, 0); }));
  head.position.y = 1.28; root.add(head);
  return { root, head };
}
export function chest(color = WHITE) {                                       // a chest freezer: { root, lid, light }
  const root = new THREE.Group(), lid = new THREE.Group();
  root.add(group(g => { box(g, 1.3, 0.8, 0.06, color, 0, 0.44, 0.32); box(g, 1.3, 0.8, 0.06, color, 0, 0.44, -0.32); for (const s of [-1, 1]) box(g, 0.06, 0.8, 0.64, color, s * 0.62, 0.44, 0); box(g, 1.2, 0.05, 0.6, 0xbfd3d8, 0, 0.12, 0); box(g, 1.28, 0.06, 0.66, IRON, 0, 0.03, 0); box(g, 0.16, 0.1, 0.02, 0xc9ccc8, -0.36, 0.2, 0.355, 0.12); }));
  { const w = words('ICE CREAM', 0.8, 0.2, '#f2efe6', '#c8463c'); w.position.set(0.1, 0.55, 0.352); root.add(w); }
  lid.add(group(g => { box(g, 1.32, 0.06, 0.7, 0xdfe6e4, 0, 0.03, 0.35); box(g, 0.3, 0.03, 0.04, IRON, 0, 0.03, 0.72); })); lid.position.set(0, 0.84, -0.35); root.add(lid);
  const light = glow(0xfff0c8, 1.1); light.position.set(0, 0.9, 0); root.add(light);
  return { root, lid, light };
}

export function paradiseKey({ scene, state, show = {} }) {
  const at = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; }, mended = id => fixed(state, id);

  // The freezer, by the kiosk's hatch; its cord, over the bank; the lamp, the nest, and half an egg.
  const kiosk = world.SHOPS?.find(q => q.name === 'Lakeside Kiosk') ?? { x: 621, z: 240 }, cold = chest(), fx = 617.2, fz = 243.4;
  at(cold.root, fx, fz, -PI / 2); world.addSolid(fx, fz, 1, 0, 0.45, 0.75);
  const lx = LAMP.x, lz = LAMP.z, ground = (x, z) => world.height(x, z), run = [];
  for (let i = 0; i <= 26; i++) { const k = i / 26, x = fx - 0.6 + (lx - fx + 0.6) * k + Math.sin(k * 9) * 1.1 * Math.sin(k * PI), z = fz + (lz - fz) * k + Math.sin(k * 13 + 1) * 0.8 * Math.sin(k * PI); run.push(new THREE.Vector3(x, ground(x, z) + 0.04, z)); }
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(run), 78, 0.022, 5), new THREE.MeshLambertMaterial({ color: 0xe8772e })); scene.add(cord);
  const lamp = at(group(g => {
    rod(g, 0.03, 1.1, WOOD, 0, 0.55, 0); box(g, 0.34, 0.03, 0.03, WOOD, 0.15, 1.08, 0); rod(g, 0.1, 0.1, 0xb9bec4, 0.3, 1.0, 0, 0, 0, 14); rod(g, 0.05, 0.05, 0xd0452f, 0.3, 0.94, 0, 0, 0, 12); box(g, 0.2, 0.14, 0.01, WHITE, 0, 0.72, 0.035);
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, r = 0.26 + 0.03 * (i % 3); box(g, 0.26, 0.05, 0.05, i % 2 ? 0x9a8a58 : 0x7f7146, 0.32 + Math.cos(a) * r, 0.05 + 0.03 * (i % 2), Math.sin(a) * r, 0, -a + 1.4, 0.1); }
    rod(g, 0.05, 0.05, 0xe9e4d0, 0.34, 0.06, 0.04, 0.5, 0.4, 10); }), lx, lz, 2.4);
  const warm = glow(0xff5a3a, 1.3); scene.add(warm); warm.position.set(lx + 0.3 * Math.cos(2.4), ground(lx, lz) + 0.9, lz - 0.3 * Math.sin(2.4));

  // The sign: two posts and a beam over the street, the word on it both ways.
  const top = Math.max(...[-1, 1].map(s => ground(SIGN.x, SIGN.z + s * SIGN.half)), ground(SIGN.x, SIGN.z)), H = 7.2, sign = at(new THREE.Group(), SIGN.x, SIGN.z, -PI / 2, top);
  sign.add(group(g => { for (const s of [-1, 1]) { rod(g, 0.13, H + 1, IRON, s * SIGN.half, (H - 1) / 2, 0, 0, 0, 10); box(g, 0.5, 0.3, 0.5, 0x8d8a82, s * SIGN.half, 0.1, 0); } box(g, SIGN.half * 2 + 0.3, 0.12, 0.14, IRON, 0, H - 0.05, 0); box(g, SIGN.half * 2, 0.1, 0.1, IRON, 0, H - 1.75, 0); box(g, 12.6, 1.62, 0.07, 0x22303a, 0, H - 0.9, 0); }));
  for (const s of [-1, 1]) world.addSolid(SIGN.x, SIGN.z + s * SIGN.half, 1, 0, 0.25, 0.25);
  const L = [...WORD].map((c, i) => { const o = letter(c, 0.95, 1.2, hueOf(i), 0.06); o.g.position.set((i - 3.5) * 1.52, H - 0.9, 0.1); sign.add(o.g); const p = letter(c, 0.95, 1.2, hueOf(i), 0.06); p.g.position.set(-(i - 3.5) * 1.52, H - 0.9, -0.1); p.g.rotation.y = PI; sign.add(p.g); return [o, p]; });
  const hums = [BLUE, PINK].map(c => { return [1, -1].map(s => { const h = glow(c, 1); h.scale.set(c === BLUE ? 17 : 11, 4, 1); h.position.set(c === BLUE ? 0 : s * 0.8, H - 0.9, s * 0.5); sign.add(h); return h.material; }); });

  // The Farm Stand's board: LEMON, in paint, and what blew in after it.
  const farm = at(new THREE.Group(), FARM.x, FARM.z, PI);
  farm.add(group(g => { for (const s of [-1, 1]) rod(g, 0.06, 2.5, POST, s * 1.7, 1.2, 0); box(g, 3.6, 0.8, 0.06, 0x3f6b4a, 0, 2.0, 0); }));
  { const w = words('LEMON', 1.9, 0.62, '#3f6b4a', '#fff6e0'); w.position.set(-0.75, 2.0, 0.04); farm.add(w); }
  const ade = ['A', 'D', 'E'].map((c, i) => { const o = letter(c, 0.36, 0.52, PINK, 0.03); o.g.position.set(0.55 + i * 0.47, 2.0, 0.07); farm.add(o.g); return o; });
  world.addSolid(FARM.x, FARM.z, 1, 0, 1.8, 0.12);

  // The telescope: on the kitchen, for nine years; and then on the mesa.
  const T = telescope(), eye = [SCOPE.x, ground(SCOPE.x, SCOPE.z) + 1.28, SCOPE.z], aim = (x, y, z) => [Math.atan2(x - eye[0], z - eye[2]), Math.atan2(y - eye[1], Math.hypot(x - eye[0], z - eye[2]))], kitchen = aim(SINK.x, ground(SINK.x, SINK.z + 1) + 1.6, SINK.z), mesa = aim(-560, world.height(-560, 300) + 3, 300), way = [...kitchen];
  at(T.root, SCOPE.x, SCOPE.z); world.addSolid(SCOPE.x, SCOPE.z, 1, 0, 0.2, 0.2);

  // Silas's board, on the edge of the boards: QUIET PLEASE, or what is on the back of it.
  const hush = HUSH(), hx = hush.x, hz = hush.z, board = at(new THREE.Group(), hx, hz, hush.stand[2]);
  at(group(g => rod(g, 0.05, 1.7, POST, 0, 0.6, 0)), hx, hz, 0);
  board.add(group(g => box(g, 1.1, 0.56, 0.05, WOOD, 0, 1.3, 0))); { const a = words('QUIET PLEASE', 1.0, 0.44, '#e9dfc4', '#26343a'), b = words('AS YOU WERE', 1.0, 0.44, '#e9dfc4', '#26343a'); a.position.set(0, 1.3, 0.03); b.position.set(0, 1.3, -0.03); b.rotation.y = PI; board.add(a, b); }

  // The man at his sink: a lit window on the end of the blue house, him in it to the elbows, and a plate.
  const wy = ground(SINK.x, SINK.z + 1), man = at(new THREE.Group(), SINK.x, SINK.z + 0.04, 0, wy), arm = new THREE.Group();
  man.add(group(g => { box(g, 1.7, 1.3, 0.04, 0xffe9b8, 0, 1.75, 0); for (const s of [-1, 1]) { box(g, 0.1, 1.5, 0.3, WHITE, s * 0.86, 1.75, 0.13); } box(g, 1.82, 0.1, 0.36, WHITE, 0, 2.45, 0.15); box(g, 1.9, 0.12, 0.42, WHITE, 0, 1.05, 0.18); box(g, 0.05, 1.3, 0.03, WHITE, 0.42, 1.75, 0.27);
    box(g, 0.46, 0.56, 0.2, 0x7a93a8, -0.1, 1.36, 0.13); box(g, 0.24, 0.28, 0.2, 0xe6b48c, -0.1, 1.8, 0.14); box(g, 0.26, 0.08, 0.22, 0x8a8f96, -0.1, 1.97, 0.13); box(g, 0.05, 0.05, 0.03, 0xd99f78, -0.1, 1.78, 0.25); box(g, 0.13, 0.03, 0.02, 0x8a8f96, -0.1, 1.72, 0.25); rod(g, 0.02, 0.2, 0xb9bec4, 0.55, 1.2, 0.2); }));
  arm.add(group(g => { box(g, 0.11, 0.34, 0.11, 0x7a93a8, 0, 0.14, 0); box(g, 0.1, 0.12, 0.1, 0xe6b48c, 0, 0.36, 0); rod(g, 0.17, 0.02, 0x4f8fc0, 0, 0.52, 0.03, PI / 2, 0, 18); rod(g, 0.11, 0.022, 0x7db4dc, 0, 0.52, 0.032, PI / 2, 0, 18); })); arm.position.set(0.18, 1.42, 0.22); man.add(arm);

  // The small gray door, and what stands on the depot's shelf.
  const gy = ground(GRAY.x, GRAY.z + GRAY.half + 0.5), hinge = at(new THREE.Group(), GRAY.x - 0.42, GRAY.z + GRAY.half + 0.03, 0, gy); hinge.add(group(g => { box(g, 0.84, 1.75, 0.06, 0x8b8f92, 0.42, 0.88, 0.02); rod(g, 0.035, 0.05, 0x5f6366, 0.74, 0.9, 0.07, PI / 2, 0, 10); }));
  at(group(g => { box(g, 1.04, 0.09, 0.1, 0x74787b, 0, 1.8, 0.03); for (const s of [-1, 1]) box(g, 0.09, 1.8, 0.1, 0x74787b, s * 0.475, 0.9, 0.03); box(g, 0.84, 1.75, 0.02, 0x17181a, 0, 0.88, 0.005); }), GRAY.x, GRAY.z + GRAY.half, 0, gy);
  const lost = smalls().find(q => q.id === 'lostshelf')?.at;
  if (lost) { at(group(g => { for (const y of [0.35, 0.8, 1.25]) box(g, 1.2, 0.04, 0.34, WOOD, 0, y, -0.1); for (const s of [-1, 1]) box(g, 0.05, 1.5, 0.34, POST, s * 0.6, 0.75, -0.1); box(g, 0.42, 0.28, 0.2, 0x7a4a34, -0.28, 0.51, -0.1); box(g, 0.1, 0.03, 0.02, 0xd9b27a, -0.28, 0.67, -0.1); rod(g, 0.06, 0.16, 0xbfd3d8, 0.3, 0.9, -0.1, 0, 0, 12); rod(g, 0.045, 0.09, 0xb9bec4, 0.3, 0.87, -0.1); box(g, 0.1, 0.03, 0.16, 0xb8442f, -0.32, 0.84, -0.06, 0, 0.4); rod(g, 0.13, 0.2, 0xd9ad55, 0.05, 1.4, -0.1, 0.3, 0.2, 14); rod(g, 0.05, 0.3, 0xd9ad55, 0.24, 1.36, -0.1, 0, 1.2, 10); }), lost.x, lost.z, lost.yaw); { const w = words('LOST', 0.6, 0.18, '#2f4a5a', '#f4f1e6'), g = new THREE.Group(); w.position.set(0, 1.58, 0.05); g.add(w); at(g, lost.x, lost.z, lost.yaw); } }

  // Hattie's board.
  const hat = CHAPTER.cast.find(c => c.id === 'hattie').home(); at(group(g => { for (const s of [-1, 1]) box(g, 0.05, 1.5, 0.05, POST, s * 0.42 + 1.3, 0.75, -0.5); box(g, 0.95, 0.7, 0.05, 0x24302c, 1.3, 1.2, -0.46); for (let i = 0; i < 4; i++) box(g, 0.5 + 0.08 * (i % 2), 0.025, 0.01, WHITE, 1.24, 1.4 - i * 0.13, -0.43); }), hat.x, hat.z, hat.stand[2]);

  return (t, dark) => {
    const done = mended('freezer'), p = partOf(state, 'freezer'), wound = done || p.wound; cord.visible = !wound; warm.visible = !wound; if (warm.visible) warm.material.opacity = 0.5 + 0.35 * dark;
    cold.light.visible = done; cold.light.material.opacity = 0.2 + 0.4 * dark; cold.lid.rotation.x = done ? 0 : -0.35;
    const back = mended('neon'), took = back || partOf(state, 'neon').took;
    L.forEach((two, i) => { const away = !back && WENT.includes(i) && !show.lit, on = show.lit ? show.lit[i] : 1, k = on * (0.93 + 0.07 * Math.sin(t * 31 + i * 2)) * (i === 4 && back && !show.lit && Math.sin(t * 0.9) > 0.985 ? 0.3 : 1); for (const o of two) { o.g.visible = !away; o.on(k); } });
    { const n = show.lit ? show.lit.reduce((a, b) => a + b, 0) / 8 : 1; hums.forEach((h, j) => h.forEach(o => { o.opacity = j && !back ? 0 : n * (0.06 + 0.26 * dark); })); }
    for (const o of ade) { o.g.visible = !took; }
    const want = show.scope ?? (mended('scope') ? mesa : kitchen); for (const i of [0, 1]) way[i] += (want[i] - way[i]) * (show.scope ? 1 : 0.03); T.head.rotation.set(-way[1], way[0], 0, 'YXZ'); T.root.visible = !show.scopeless;
    board.rotation.y = hush.stand[2] + (mended('frogs') ? PI : 0);
    { const w = Math.sin(t * 0.35) > 0.2; arm.rotation.z = w ? -0.25 + 0.3 * Math.sin(t * 5) : 0.95 + 0.12 * Math.sin(t * 4); arm.position.y = w ? 1.46 : 1.2; }
    const open = !!state.late?.paradise; hinge.rotation.y = open ? -1.9 - 0.04 * Math.sin(t * 0.7) : 0;
  };
}
