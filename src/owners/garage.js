// Len's garage on Fells Island, for chapter three of Seven Owners (len.js) and whoever comes after: a one-car garage with a hook in the wall, and
// what gathers in it from 1986 to 1997. Low-poly, by hand; the sizes are guesses at a small American garage of the fifties. Its own frame:
// z 0 is the doorway and +z is out of it, x is to the left of somebody looking out, y 0 the floor.
import * as THREE from 'three';
import { solid, B, C, sign, windowFrame } from '../second/props.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), W = 4.6, DEEP = 6.2, H = 2.5, DOOR = 3, TALL = 2.15, FLOOR = 0.3, RAMP = 1.7;
export const HOOK = V(-W / 2 + 0.36, 2.16, -2.5);                                     // where the front rim hangs
export const JAMB = DOOR / 2 + 0.13;                                                 // the middle of the board beside the door, on the +x side, where her heights are
// How tall she is, year by year, in cm: a line on the board for each. She is as tall as the bike wants in 1997.
export const TALLS = { 1987: 95, 1988: 102, 1989: 109, 1990: 115, 1991: 121, 1992: 127, 1993: 133, 1994: 139, 1995: 146, 1996: 154, 1997: 163 };

export function garage(D, { x, z, face = 0, year = 1986, light = 1 }) {
  const { S } = D, y = D.height(x, z), root = S.add(new THREE.Group()), out = year >= 1991 ? 0xe0c87a : 0xe9e4d6, stud = 0xb58a5a, board = 0xc49c6c, dark = 0x7b5836, trim = 0xf4f0e4;
  root.position.set(x, y + FLOOR, z); root.rotation.y = face;
  D.dry({ x, z, face, w: W / 2, front: 0, back: DEEP, top: y + FLOOR + H + 0.6 });
  const k = [], w = W / 2, side = (W - DOOR) / 2, peak = 1.15;
  k.push([B(W + 0.1, 0.5, DEEP + 0.1), 0x9b978d, 0, -0.25, -DEEP / 2], [B(DOOR, 0.3, RAMP + 0.05), 0x9b978d, 0, -0.302, RAMP / 2 + 0.02, Math.atan2(FLOOR, RAMP)], [B(0.012, 0.004, 3.4), 0x77736a, 0.5, 0.002, -2.7, 0, 0.35], [C(0.19, 0.19, 0.004, 14), 0x87837a, -0.3, 0.002, -3.6]);
  // Walls: siding outside, boards and studs inside.
  for (const s of [-1, 1]) { k.push([B(0.05, H, DEEP), out, s * (w + 0.03), H / 2, -DEEP / 2], [B(0.03, H, DEEP), board, s * (w - 0.005), H / 2, -DEEP / 2], [B(0.06, 0.12, DEEP), stud, s * (w - 0.05), H - 0.06, -DEEP / 2]); for (let i = 0; i < 9; i++) k.push([B(0.08, H, 0.045), stud, s * (w - 0.06), H / 2, -0.35 - i * 0.68]); for (let i = 1; i < 9; i++) k.push([B(0.012, 0.012, DEEP), 0xcfc8b6, s * (w + 0.058), i * 0.29, -DEEP / 2]); }
  k.push([B(W, H, 0.05), out, 0, H / 2, -DEEP - 0.03], [B(W, H, 0.03), board, 0, H / 2, -DEEP], ...[-1, 1].flatMap(s => [[B(side, H, 0.05), out, s * (DOOR / 2 + side / 2), H / 2, 0.03], [B(side, H, 0.03), board, s * (DOOR / 2 + side / 2), H / 2, -0.005], [B(0.13, TALL + 0.08, 0.09), trim, s * (DOOR / 2 + 0.05), TALL / 2 + 0.04, 0.04], [B(0.2, H, 0.02), 0xd9c39a, s * JAMB, H / 2, -0.03]]), [B(DOOR + 0.24, 0.14, 0.09), trim, 0, TALL + 0.09, 0.04], [B(DOOR, H - TALL, 0.05), out, 0, (H + TALL) / 2, 0.03], [B(DOOR, H - TALL, 0.03), board, 0, (H + TALL) / 2, -0.005]);
  for (let i = 0; i < 6; i++) k.push([B(W, 0.012, 0.012), dark, 0, 0.35 + i * 0.36, -DEEP + 0.02]);
  // The roof, and the joists over your head with things laid across them.
  const slope = Math.atan2(peak, w), len = Math.hypot(peak, w) + 0.28; for (const s of [-1, 1]) k.push([B(len, 0.06, DEEP + 0.5), 0x5d5a57, s * (w / 2 + 0.1), H + peak / 2 - 0.05, -DEEP / 2, 0, 0, -s * slope]);
  // Outside, as the houses are (dressed.js): clapboards, corner boards, shingles in courses, a board up each rake, a lamp over the door, a window.
  const shade = new THREE.Color(out).multiplyScalar(0.8).getHex(), tile = [0x65605b, 0x5a5652, 0x605b57], rake = Math.hypot(peak, w) + 0.3;
  for (let i = 1; i < 12; i++) { const h = i * 0.2; for (const s of [-1, 1]) { k.push([B(0.02, 0.022, DEEP + 0.06), shade, s * (w + 0.058), h, -DEEP / 2]); if (h < TALL + 0.1) k.push([B(side - 0.12, 0.022, 0.02), shade, s * (DOOR / 2 + side / 2 + 0.06), h, 0.058]); } if (h > TALL + 0.1) k.push([B(W, 0.022, 0.02), shade, 0, h, 0.058]); k.push([B(W, 0.022, 0.02), shade, 0, h, -DEEP - 0.058]); }
  for (let i = 0; i < 5; i++) for (const q of [0.058, -DEEP - 0.058]) k.push([B(W * (1 - (i * 0.2 + 0.06) / peak) - 0.1, 0.022, 0.02), shade, 0, H + 0.03 + i * 0.2, q]);
  for (const s of [-1, 1]) {
    for (const q of [0.04, -DEEP - 0.04]) k.push([B(0.11, H, 0.07), trim, s * (w + 0.02), H / 2, q]);
    for (const q of [0.24, -DEEP - 0.24]) k.push([B(rake, 0.17, 0.05), trim, s * (w / 2 + 0.11), H + peak / 2 - 0.09, q, 0, 0, -s * slope]);
    k.push([B(0.05, 0.13, DEEP + 0.44), trim, s * (w + 0.25), H - 0.17, -DEEP / 2]);
    for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, a = s * (w + 0.26) * (1 - t), l = rake / 9; k.push([B(l + 0.05, 0.035, DEEP + 0.56), tile[(i * 2 + (s > 0 ? 1 : 0)) % 3], a, H + peak - Math.abs(a) * peak / w + 0.02 + 0.01, -DEEP / 2, 0, 0, -s * (slope - 0.05)]); }
    k.push([B(0.18, 0.035, DEEP + 0.58), 0x55514d, s * 0.075, H + peak + 0.045, -DEEP / 2, 0, 0, -s * slope]);
  }
  k.push([B(0.92, 0.72, 0.03), trim, w + 0.07, 1.5, -1.55, 0, PI / 2], [B(0.72, 0.52, 0.03), 0x6f8a94, w + 0.08, 1.5, -1.55, 0, PI / 2], [B(0.03, 0.52, 0.04), trim, w + 0.09, 1.5, -1.55, 0, PI / 2], [B(0.72, 0.03, 0.04), trim, w + 0.09, 1.5, -1.55, 0, PI / 2], [B(1, 0.05, 0.1), trim, w + 0.1, 1.13, -1.55, 0, PI / 2],
    [B(0.05, 0.05, 0.24), 0x2e3a3a, 0, H + 0.36, 0.16], [C(0.05, 0.17, 0.12, 12), 0x3f5a4a, 0, H + 0.29, 0.28], [new THREE.SphereGeometry(0.05, 10, 7), 0xf6ecd0, 0, H + 0.23, 0.28]);
  for (let i = 0; i < 7; i++) k.push([B(W, 0.12, 0.045), stud, 0, H + 0.0, -0.5 - i * 0.85]);
  for (const q of [0.03, -DEEP - 0.03]) for (let i = 0; i < 6; i++) k.push([B(W * (1 - i / 6), peak / 6 + 0.01, 0.05), out, 0, H + peak * (i + 0.5) / 6 - 0.03, q]);
  k.push([B(0.24, 0.03, 3.2), 0xc9a46c, 0.9, H + 0.08, -3.4], [B(0.24, 0.03, 3.2), 0xb8925e, 1.2, H + 0.08, -3.5], [C(0.05, 0.05, 2.6, 8).rotateX(PI / 2), 0x8d9093, 0.45, H + 0.11, -3.2]);
  // The bench along the other wall, the board with everything's outline on it, the shelf of cans.
  k.push([B(0.62, 0.05, 2.5), 0xa9804f, w - 0.36, 0.9, -3.6], [B(0.04, 0.14, 2.5), 0x8a663c, w - 0.66, 0.83, -3.6], ...[-1, 1].flatMap(s => [[B(0.08, 0.88, 0.08), stud, w - 0.62, 0.44, -3.6 + s * 1.15]]), [B(0.6, 0.03, 2.3), 0x94703f, w - 0.36, 0.22, -3.6], [B(0.02, 0.8, 2.1), 0xcbb28a, w - 0.1, 1.5, -3.6], [B(0.24, 0.025, 2.3), 0xa9804f, w - 0.2, 2.05, -3.6],
    [B(0.12, 0.12, 0.16), 0x3f5a6b, w - 0.6, 0.99, -2.62], [B(0.05, 0.1, 0.2), 0x3f5a6b, w - 0.7, 1.02, -2.62], [C(0.008, 0.008, 0.22, 6).rotateX(PI / 2), 0xb8bcc0, w - 0.76, 0.97, -2.62]);
  for (let i = 0; i < 7; i++) k.push([C(0.055, 0.055, 0.13, 12), [0x8a2f22, 0x2f5d8a, 0xd9b04a, 0xe6e0d0, 0x3f6b46, 0x2c2e32, 0xb5642c][i], w - 0.2, 2.13, -2.65 - i * 0.29], [C(0.057, 0.057, 0.012, 12), 0xc6c9cb, w - 0.2, 2.2, -2.65 - i * 0.29]);
  for (let i = 0; i < 6; i++) { const q = -2.75 - i * 0.33, l = 0.16 + 0.05 * (i * 3 % 4); k.push([B(0.012, l, 0.03), [0xa9adb0, 0x8a5f38, 0xb3231c, 0xa9adb0, 0xe3b23c, 0x8a5f38][i], w - 0.12, 1.6, q], [B(0.014, 0.05, i % 2 ? 0.12 : 0.05), 0xa9adb0, w - 0.12, 1.6 + l / 2, q]); }
  k.push([C(0.05, 0.045, 0.14, 12), 0xb3231c, w - 0.3, 0.995, -3.4], ...[0, 1, 2, 3].map(i => [C(0.004, 0.004, 0.2, 5), [0xe3b23c, 0x2f6fa8, 0xc9362b, 0x3f8f5a][i], w - 0.3 + 0.02 * Math.sin(i * 2), 1.1, -3.4 + 0.02 * Math.cos(i * 2), 0.1 * Math.cos(i * 2), 0, 0.1 * Math.sin(i * 2)]));
  // On the back wall, always: old plates, a coil of hose on a nail, a calendar from the oil company, a coffee can of brushes on a bracket.
  k.push(...[[0x2f5d8a, 0.28, 1.98, 0.04], [0xe6dcc4, 0.62, 1.95, -0.05], [0x3f6b46, 0.95, 1.99, 0.03]].flatMap(([c, x1, y1, t]) => [[B(0.3, 0.15, 0.008), c, x1, y1, -DEEP + 0.028, 0, 0, t], [B(0.2, 0.05, 0.004), c === 0xe6dcc4 ? 0x8a2f22 : 0xf2ead6, x1, y1 - 0.005, -DEEP + 0.034, 0, 0, t]]),
    ...[0, 1, 2].map(i => [new THREE.TorusGeometry(0.17 - i * 0.012, 0.014, 6, 22), 0x3f7a4a, 0.45, 1.5 - i * 0.012, -DEEP + 0.04 + i * 0.022]), [C(0.008, 0.008, 0.1, 6).rotateX(PI / 2), 0x3a3c40, 0.45, 1.66, -DEEP + 0.06],
    [B(0.3, 0.2, 0.006), 0x6f9ab0, 1.0, 1.66, -DEEP + 0.026], [B(0.3, 0.07, 0.007), 0x5f8a4a, 1.0, 1.6, -DEEP + 0.027], [B(0.3, 0.24, 0.006), 0xf6f1e2, 1.0, 1.43, -DEEP + 0.026], ...Array.from({ length: 28 }, (_, i) => [B(0.018, 0.014, 0.003), i % 7 ? 0x5a5650 : 0xb3231c, 0.88 + (i % 7) * 0.04, 1.5 - (i / 7 | 0) * 0.045, -DEEP + 0.031]),
    [B(0.42, 0.025, 0.16), 0xa9804f, 1.62, 1.42, -DEEP + 0.1], [B(0.025, 0.12, 0.12), 0x8a663c, 1.5, 1.35, -DEEP + 0.08], [B(0.025, 0.12, 0.12), 0x8a663c, 1.74, 1.35, -DEEP + 0.08], [C(0.05, 0.05, 0.13, 12), 0x8a2f22, 1.54, 1.5, -DEEP + 0.1], ...[-1, 0, 1].flatMap(i => [[B(0.016, 0.16, 0.01), 0xc49c5a, 1.54 + i * 0.022, 1.6, -DEEP + 0.1, 0, 0, -i * 0.16], [B(0.036, 0.05, 0.014), 0x3a332c, 1.54 + i * 0.037, 1.69, -DEEP + 0.1, 0, 0, -i * 0.16]]), [C(0.04, 0.045, 0.1, 12), 0xb9bdc0, 1.7, 1.48, -DEEP + 0.1]);
  // What came to stay, in the year it came.
  const cardboard = (x1, y1, z1, a = 0.5, h = 0.38, t = 0) => [[B(a, h, 0.42), 0xb98d5a, x1, y1 + h / 2, z1, 0, t], [B(0.06, h + 0.004, 0.424), 0xd8c08f, x1, y1 + h / 2, z1, 0, t]];
  if (year >= 1987) k.push(...[-1, 1].flatMap(s => [[B(1.2, 0.05, 0.03), trim, 0.2, 0.95, -DEEP + 0.2 + s * 0.09], [B(1.2, 0.05, 0.03), trim, 0.2, 0.3, -DEEP + 0.2 + s * 0.09], ...Array.from({ length: 9 }, (_, i) => [C(0.011, 0.011, 0.64, 6), trim, -0.36 + i * 0.14, 0.62, -DEEP + 0.2 + s * 0.09])]));   // the crib, in its two sides
  if (year >= 1988) k.push([C(0.012, 0.012, 1.5, 7), 0xb58a5a, -w + 0.16, 0.8, -4.0, 0.12], ...Array.from({ length: 9 }, (_, i) => [B(0.006, 0.28, 0.012), 0x3f8f5a, -w + 0.16, 0.16, -4.18 + i * 0.045, 0.6 * (i - 4) / 4 * -0.6]));
  if (year >= 1989) k.push(...[-1, 1].map(s => [B(0.03, 0.05, 1.1), 0xb3231c, -0.95 + s * 0.17, 1.7, -DEEP + 0.12, PI / 2]), ...[0, 1, 2, 3].map(i => [B(0.46, 0.09, 0.02), 0xe3c48c, -0.95, 1.36 + i * 0.22, -DEEP + 0.16]));
  if (year >= 1990) k.push([C(0.11, 0.11, 0.7, 12).rotateX(PI / 2), 0xc8742c, w - 0.36, 0.36, -3.2], [C(0.09, 0.09, 0.5, 12).rotateX(PI / 2), 0x2f5d8a, w - 0.36, 0.34, -4.1]);
  if (year >= 1991) k.push([C(0.09, 0.09, 0.2, 14), 0xc6c9cb, w - 0.45, 1.03, -4.3], [C(0.082, 0.082, 0.012, 14), 0xe8c65a, w - 0.45, 1.13, -4.3], [B(0.35, 0.03, 0.04), stud, w - 0.45, 1.15, -4.3, 0, 0.5]);
  if (year >= 1994) k.push(...cardboard(1.3, 0, -5.8, 0.6, 0.42, 0.08), ...cardboard(1.25, 0.42, -5.8, 0.5, 0.36, -0.12), ...cardboard(0.95, 0, -5.2, 0.5, 0.36, 0.2), ...cardboard(-1.7, 0, -5.7, 0.55, 0.4, -0.05), ...cardboard(-1.72, 0.4, -5.72, 0.5, 0.34, 0.1));
  k.push([C(0.012, 0.012, 0.16, 8).rotateZ(PI / 2), 0x3a3c40, HOOK.x - 0.2, HOOK.y - 0.01, HOOK.z], [B(0.05, 0.2, 0.1), stud, HOOK.x - 0.28, HOOK.y, HOOK.z], [C(0.012, 0.012, 0.1, 8), 0x3a3c40, HOOK.x - 0.115, HOOK.y + 0.03, HOOK.z]);
  const shell = solid(k); shell.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.side = THREE.DoubleSide; } }); root.add(shell);
  // The door is one piece: it swings up under the joists.
  const slab = new THREE.Group(), leaf = solid([[B(DOOR, TALL, 0.05), year >= 1991 ? 0xf4f0e4 : 0x8fa79a, 0, 0, 0], ...[-1, 0, 1].flatMap(i => [-1, 1].map(j => [B(DOOR / 3 - 0.16, TALL / 2 - 0.2, 0.02), year >= 1991 ? 0xe6dfcc : 0x9db5a7, i * DOOR / 3, j * TALL / 4, 0.03])), ...[-1, 1].map(j => [B(DOOR, 0.09, 0.05), stud, 0, j * (TALL / 2 - 0.1), -0.045]), [B(0.16, 0.03, 0.05), 0x2a2c2f, 0, -0.4, 0.06]]);
  leaf.traverse(o => { if (o.isMesh) o.castShadow = true; }); slab.add(leaf); root.add(slab);
  // The window over the bench, and a bulb on a cord.
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshBasicMaterial({ color: 0xbfd3da })), frame = windowFrame({ w: 0.7, h: 0.5 }); for (const o of [pane, frame]) { o.position.set(w - 0.045, 1.55, -1.55); o.rotation.y = -PI / 2; root.add(o); } pane.position.x += 0.01;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 9), new THREE.MeshBasicMaterial({ color: 0x8f8a7c })), glow = new THREE.PointLight(0xffdca6, 0, 9, 1.2); bulb.position.set(0.35, 2.12, -2.9); glow.position.set(0.35, 2.02, -2.9); root.add(bulb, glow, solid([[C(0.005, 0.005, 0.36, 5), 0x2a2c2f, 0.35, 2.32, -2.9], [C(0.02, 0.03, 0.05, 10), 0x2a2c2f, 0.35, 2.17, -2.9], [C(0.002, 0.002, 0.34, 4), 0xe9e4d6, 0.39, 1.98, -2.9]]));
  // Her heights: a pencil line a year, up the board beside the door.
  const c = document.createElement('canvas'); c.width = 160; c.height = 1200; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const rule = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.2), new THREE.MeshLambertMaterial({ map: t })); rule.rotation.y = PI; rule.position.set(JAMB, 1.2, -0.043); root.add(rule);
  const g = {
    root, floor: y + FLOOR, year, foot: ahead => ahead < 0.05 ? y + FLOOR : y + FLOOR * Math.max(0, 1 - ahead / RAMP),   // how high somebody's feet are, so far out of the doorway bench: V(w - 0.4, 0.93, -3.6), hook: HOOK,
    // From the middle of the doorway: so far out of it, to the left of whoever looks out, and up from the floor. In the world.
    off: (ahead, left = 0, up = 0) => root.localToWorld(V(left, up, ahead)), face,
    door(q) { const a = q * PI / 2; slab.rotation.x = a; slab.position.set(0, TALL / 2 + (TALL / 2 + 0.02) * Math.sin(a) * 0.98, 0.0 - (TALL / 2 + 0.08) * Math.sin(a)); slab.q = q; },
    lamp(q) { glow.intensity = 5 * q; bulb.material.color.set(q > 0.5 ? 0xffe9b8 : 0x8f8a7c); }, pane(color) { pane.material.color.set(color); },
    // tall: the line for when she can ride it, once there is one. upto: the last year drawn.
    lines(upto = year, tall = year >= 1992) { const p = c.getContext('2d'); p.fillStyle = '#d9c39a'; p.fillRect(0, 0, 160, 1200); p.fillStyle = p.strokeStyle = '#4a4038'; p.lineWidth = 3.4; p.font = '400 27px "Bradley Hand","Segoe Script","Comic Sans MS",cursive'; const at = cm => 1200 - (cm - 60) * 10; for (const [n, cm] of Object.entries(TALLS)) if (n <= upto && n < 1997) { p.beginPath(); p.moveTo(8, at(cm) + 2); p.lineTo(78, at(cm) - 1); p.stroke(); p.fillText(`’${n % 100}`, 86, at(cm) + 9); } if (tall) { p.lineWidth = 6; p.beginPath(); p.moveTo(4, at(163) + 1); p.lineTo(150 * tall, at(163) - 2); p.stroke(); } t.needsUpdate = true; },
    // A bike hung by its front wheel, wheels to the wall and its left side to the door. b: as buildBike gives it.
    hang(o) { const L = o.userData.L; root.updateMatrixWorld(true); o.rotation.order = 'YXZ'; o.position.copy(root.localToWorld(V(HOOK.x - 0.31, HOOK.y - L.front[2] - L.R + 0.035, HOOK.z))); o.rotation.set(-PI / 2, face - PI / 2, 0); o.updateMatrixWorld(true); return o; },
  };
  g.door(1); g.lamp(light > 1 ? 1 : 0); g.lines(); return g;
}
