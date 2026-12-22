// How the things chapter four mends look, an island at a time (rules and words in lochring.js and the other islands' files; repairMesh.js
// makes this, and gives it a frame). Only in a game on the chapter: in Explore nothing here is drawn. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { bakeFlat } from './partMesh.js';
import { box, rod, group, words, glow } from './repairMesh.js';
import { CHAPTER, fixed, over, partOf, smalls } from './repairs.js';
import { near, seen } from './longway.js';

const WOOD = 0xb08a57, POST = 0x6a5038, IRON = 0x2c3034, WATER = 0x7fa9b8, STONE = 0x86837b;
const water = (g, w, h, d, x, y, z, rx = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: WATER, transparent: true, opacity: 0.75 })); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); };

// Smoke from a chimney: a few soft puffs going up and thinning out.
function smoke(scene, x, y, z) {
  const puffs = Array.from({ length: 5 }, () => { const p = glow(0xe8e8e4, 1); p.material.blending = THREE.NormalBlending; scene.add(p); return p; });
  return (t, lit, dark) => puffs.forEach((p, i) => {
    const k = (t * 0.11 + i / 5) % 1;
    p.visible = lit;
    p.position.set(x + Math.sin(t * 0.4 + i * 2) * 0.25 * k + k * 1.6, y + k * 4.5, z + k * 0.5);
    p.scale.setScalar(0.5 + k * 1.9);
    p.material.opacity = 0.45 * Math.min(1, k * 6) * (1 - k) * (1 - 0.6 * dark);
  });
}

function lochRing({ scene, state }) {
  const at = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; };
  const mended = id => fixed(state, id), tasks = [];

  // The wheel, on the stillhouse's east end: water comes along a trough on posts and over the top.
  const R = 2.2, wx = -437.1, wz = 40, base = world.height(wx, wz), axle = base + R + 0.15;
  const wheel = group(g => {
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; box(g, 0.08, 0.3, 0.9, POST, s * 0.48, Math.cos(a) * (R - 0.15), Math.sin(a) * (R - 0.15), a); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(g, 0.1, R * 2 - 0.3, 0.14, WOOD, s * 0.44, 0, 0, i * Math.PI / 4);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; box(g, 0.92, 0.05, 0.42, WOOD, 0, Math.cos(a) * (R - 0.2), Math.sin(a) * (R - 0.2), a + 0.9); }
    rod(g, 0.13, 1.5, IRON, 0, 0, 0, 0, Math.PI / 2, 10);
  });
  at(wheel, wx, wz, 0, axle);
  world.addSolid(wx, wz, 1, 0, 0.75, R);
  const top = R * 2 + 0.45;
  at(group(g => {
    box(g, 0.9, 0.08, 11.4, WOOD, 0, top, 5.5); for (const s of [-1, 1]) box(g, 0.08, 0.34, 11.4, WOOD, s * 0.45, top + 0.14, 5.5);
    for (const z of [2.9, 6.4, 9.9]) { for (const s of [-1, 1]) rod(g, 0.07, top, POST, s * 0.42, top / 2, z); box(g, 1.1, 0.1, 0.12, POST, 0, top - 0.1, z); }
    rod(g, 0.2, top + 0.5, IRON, 0, (top + 0.5) / 2, 11.4, 0, 0, 12);                      // the pipe up from the lade
    box(g, 1.3, 0.05, 5, STONE, 0, 0.03, 0);
    box(g, 0.2, 1.6, 0.3, POST, 0.72, 0.8, 0);
  }), wx, wz);
  const running = new THREE.Group();
  water(running, 0.8, 0.06, 11.2, 0, top + 0.12, 5.4); water(running, 0.8, 0.05, 1, 0, top - 0.05, -0.5, -0.5); water(running, 0.7, 3.2, 0.06, 0, 2.2, -R - 0.05, 0.1); water(running, 1.2, 0.05, 4.8, 0, 0.09, 0);
  at(running, wx, wz);
  const duck = at(group(g => { box(g, 0.2, 0.16, 0.36, 0x8a7f72, 0, 0.09, 0); box(g, 0.21, 0.13, 0.12, 0x5a3a2a, 0, 0.1, 0.17); box(g, 0.1, 0.1, 0.12, 0x2f6a48, 0.05, 0.22, 0.08); box(g, 0.05, 0.03, 0.08, 0xd9a93f, 0.05, 0.21, -0.02); }), wx, wz + 4.2, 0.6, base + top + 0.05);

  // The sluice on the Brae: a gate between two posts, down till the wedge is out.
  const gx = -395.6, gz = 99.4, bed = world.height(gx, gz);
  at(group(g => { for (const s of [-1, 1]) box(g, 0.18, 2.2, 0.18, POST, s * 0.8, 1.1, 0); box(g, 2, 0.16, 0.2, POST, 0, 2.2, 0); rod(g, 0.035, 1.3, IRON, 0, 2.3, 0); }), gx, gz, 0.9, bed);
  const gate = at(group(g => { box(g, 1.4, 0.9, 0.08, WOOD, 0, 0.45, 0); box(g, 0.3, 0.12, 0.14, 0xd8c49a, 0.55, 0.95, 0.04, 0, 0, 0.2); }), gx, gz, 0.9, bed);

  // The stone that leans, and what the sheep have instead.
  const ring = seen('Clach an Tursa'), less = 4, a0 = less / 11 * 6.283, c = Math.cos(ring.a), s = Math.sin(ring.a);
  const inRing = (a, r) => { const u = Math.cos(a) * r, v = Math.sin(a) * r; return [ring.x + u * c + v * s, ring.z - u * s + v * c]; };
  ring.less = less;
  const lone = at(group(g => { box(g, 0.68, 2.9, 0.34, STONE, 0, 1.25, 0); box(g, 0.12, 0.1, 0.05, 0xf2efe6, 0.2, 0.75, 0.19, 0, 0, 0.4); }), ...inRing(a0, 6.5));
  lone.rotation.set(0, ring.a - a0 + Math.PI / 2, 0, 'YXZ');
  const post = at(group(g => { rod(g, 0.11, 1.3, POST, 0, 0.62, 0); for (let i = 0; i < 5; i++) box(g, 0.24, 0.03, 0.03, WOOD, 0, 0.35 + i * 0.17, 0.05, 0, i * 1.3); }), ...inRing(a0, 9));
  const sheep = at(group(g => { box(g, 0.5, 0.5, 0.95, 0xe9e4d6, 0, 0.68, 0); box(g, 0.42, 0.14, 0.8, 0xf2eee2, 0, 0.96, 0); box(g, 0.2, 0.26, 0.34, 0x24211f, 0, 0.88, 0.6, 0.3); for (const x of [-1, 1]) { for (const z of [-0.3, 0.3]) box(g, 0.08, 0.45, 0.08, 0x24211f, x * 0.17, 0.22, z); box(g, 0.14, 0.05, 0.06, 0x24211f, x * 0.15, 0.98, 0.52); } box(g, 0.12, 0.1, 0.02, 0x3f6fb5, 0.26, 0.75, -0.2, 0, 1.57); }), ...inRing(a0 + Math.PI / 11, 6.4), 1.2);

  // The bus stop, and the bus, which was only ever looking for one. It comes along the road the once, if you are there to see it.
  const shelter = seen('Bus Shelter'), pole = near('buspole', () => shelter, 3.4, 14)(), sign = new THREE.Group();
  at(group(g => { rod(g, 0.04, 2.5, IRON, 0, 1.25, 0); }), pole.x, pole.z);
  { const w = words('BUS', 0.62, 0.42, '#f2c531', '#1d2422'); w.position.y = 2.42; sign.add(w); at(sign, pole.x, pole.z, pole.stand[2] + Math.PI / 2); }
  const [, road, o] = world.nearestPath(shelter.x, shelter.z), P = road.pts, k = Math.min(o, P.length - 4) & ~1, h = Math.atan2(P[k + 2] - P[k], P[k + 3] - P[k + 1]);
  const bus = new THREE.Group();
  bus.add(group(g => {
    box(g, 2.1, 1.0, 5.6, 0x2f6f9a, 0, 1.0, 0); box(g, 2.04, 0.75, 5.4, 0xbfd3d8, 0, 1.85, 0); box(g, 2.1, 0.2, 5.6, 0xf0e6cc, 0, 2.3, 0); box(g, 2.12, 0.1, 5.62, 0xf0e6cc, 0, 1.42, 0);
    for (const z of [-2.1, -0.7, 0.7, 2.1]) box(g, 2.12, 0.78, 0.12, 0x2f6f9a, 0, 1.85, z);
    for (const x of [-1, 1]) { for (const z of [-1.8, 1.8]) rod(g, 0.42, 0.24, 0x1d1f21, x * 0.98, 0.42, z, 0, Math.PI / 2, 14); box(g, 0.3, 0.2, 0.05, 0xfff2c8, x * 0.7, 0.95, 2.82); }
  }));
  { const w = words('KILBRAE', 1.3, 0.24, '#1d2422', '#f2c531'); w.position.set(0, 2.3, 2.83); bus.add(w); }
  scene.add(bus);
  let here = mended('bus') ? 0 : null;                       // metres still to come
  const mid = [shelter.x, shelter.z], onRoad = [P[k], P[k + 1]], ux = Math.sin(h), uz = Math.cos(h), along = (mid[0] - onRoad[0]) * ux + (mid[1] - onRoad[1]) * uz, side = Math.sign((mid[0] - onRoad[0]) * uz - (mid[1] - onRoad[1]) * ux) || 1;

  // The cask with a name on it.
  const cask = smalls().find(q => q.id === 'chalk')?.at;
  if (cask) {
    const g = at(new THREE.Group(), cask.x, cask.z, cask.yaw + Math.PI);
    g.add(group(k => { rod(k, 0.3, 0.86, 0x8a5f3a, 0, 0.44, 0, 0, 0, 14); rod(k, 0.34, 0.4, 0x8a5f3a, 0, 0.44, 0, 0, 0, 14); for (const y of [0.12, 0.27, 0.61, 0.76]) rod(k, y > 0.2 && y < 0.7 ? 0.348 : 0.312, 0.045, IRON, 0, y, 0, 0, 0, 14); }));
    const w = words('WREN', 0.36, 0.13, '#8a5f3a', '#f4f1e6'); w.rotation.x = -Math.PI / 2; w.position.y = 0.876; g.add(w);
  }

  const bothy = world.BOTHIES.find(q => q.n === 'Corrie Bothy'), house = world.BUILDINGS[bothy.house], kiln = world.BUILDINGS.find(b => b.x === -428 && b.z === 30);
  const fromBothy = smoke(scene, house.x, world.height(house.x, house.z) + house.h + 1.4, house.z), fromKiln = smoke(scene, kiln.x, world.height(kiln.x, kiln.z) + kiln.h + 1.2, kiln.z);
  let was = null;
  return (t, dark) => {
    const wet = mended('wheel') || !!partOf(state, 'wheel').wet, dt = Math.min(0.1, Math.max(0, t - (was ?? t)));
    was = t;
    if (mended('wheel')) wheel.rotation.x = -t * 0.55;
    running.visible = wet; duck.visible = !wet;
    gate.position.y = bed + (wet ? 1.15 : 0);
    const up = mended('stone') || !!partOf(state, 'stone').true;
    lone.rotation.z += ((up ? 0 : 0.2) - lone.rotation.z) * (was ? Math.min(1, dt * 1.5) : 1);
    post.visible = sheep.visible = mended('stone');
    sign.visible = mended('bus');
    if (mended('bus') && here === null) here = 60;
    if (here > 0) here = Math.max(0, here - dt * Math.max(0.4, Math.min(9, here * 0.7)));
    bus.visible = here !== null && !over(state);
    if (bus.visible) { const u = along - here, off = road.half - 0.6, x = onRoad[0] + ux * u + uz * side * off, z = onRoad[1] + uz * u - ux * side * off; bus.position.set(x, world.height(x, z), z); bus.rotation.y = h; }
    fromBothy(t, mended('stove'), dark); fromKiln(t, mended('wheel'), dark);
  };
}

// The picture at the Moonlight Drive-In: “Who Moved Mrs. Abernathy?”, a few shapes at a time, twelve frames a second.
function film() {
  const c = document.createElement('canvas'), q = c.getContext('2d'), W = c.width = 192, H = c.height = 100, map = new THREE.CanvasTexture(c);
  const card = (...lines) => { q.fillStyle = '#17171a'; q.fillRect(0, 0, W, H); q.strokeStyle = '#d8d4c4'; q.strokeRect(8.5, 8.5, W - 17, H - 17); q.fillStyle = '#f0ead8'; q.textAlign = 'center'; q.font = 'italic 15px Georgia, serif'; lines.forEach((l, i) => q.fillText(l, W / 2, H / 2 + 5 + (i - (lines.length - 1) / 2) * 19)); };
  const room = her => {                                         // a drawing room, a window with the moon in it, and a lady in a chair
    q.fillStyle = '#8f8c82'; q.fillRect(0, 0, W, H); q.fillStyle = '#5e5b54'; q.fillRect(0, 74, W, 26);
    q.fillStyle = '#e9e6da'; q.fillRect(136, 14, 34, 42); q.fillStyle = '#8f8c82'; q.fillRect(151, 14, 3, 42); q.fillRect(136, 33, 34, 3); q.fillStyle = '#fff'; q.beginPath(); q.arc(144, 24, 4, 0, 7); q.fill();
    q.fillStyle = '#2b2a28'; q.fillRect(her - 14, 44, 6, 40); q.fillRect(her - 14, 62, 28, 22); q.fillStyle = '#d9d4c4'; q.fillRect(her - 7, 46, 14, 20); q.beginPath(); q.arc(her, 40, 6, 0, 7); q.fill(); q.fillStyle = '#f4f1e6'; q.beginPath(); q.arc(her, 33, 5, 0, 7); q.fill();
  };
  const man = (x, hat) => { q.fillStyle = '#1b1b1d'; q.fillRect(x - 6, 44, 12, 40); q.fillStyle = '#d9d4c4'; q.beginPath(); q.arc(x, 38, 6, 0, 7); q.fill(); q.fillStyle = '#1b1b1d'; if (hat) { q.fillRect(x - 9, 32, 18, 3); q.fillRect(x - 6, 26, 12, 7); } };
  const SHOTS = [() => card('WHO MOVED', 'MRS. ABERNATHY?'), k => { room(44); man(180 - k * 70, true); }, () => card('“She was over THERE', 'at dinner.”'), k => { room(44); man(110, true); man(-10 + k * 90, false); }, () => card('“Nobody', 'leaves this room.”'), k => room(44 + Math.max(0, k - 0.25) * 88), () => card('“That’s better.”'), () => card('THE END')];
  let last = -1;
  return { map, show(t) {
    const n = Math.floor(t * 12);
    if (n === last) return;
    last = n;
    const at = t / 4.5 % SHOTS.length;
    SHOTS[Math.floor(at)](at % 1);
    q.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 3; i++) q.fillRect((n * 37 + i * 71) % W, (n * 53 + i * 29) % H, 1, 2 + (n + i) % 6);
    map.needsUpdate = true;
  } };
}

function oldChainstay({ scene, state }) {
  const at = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; };
  const mended = id => fixed(state, id), RED = 0x9b3b2c, ROOF = 0x5a4a40, CREAM = 0xf0e6cc;
  const bridge = n => world.BRIDGES.find(b => b.name === n), hart = bridge('Hartwell Bridge'), west = bridge('West Branch Bridge');

  // The board over each door of Hartwell Bridge: red, like the rest, until somebody scrapes it.
  const boards = [0, 1].map(k => {
    const [x, z] = k ? hart.b : hart.a, h = hart.heading, out = k ? 0.12 : -0.12, g = new THREE.Group();
    g.add(group(q => box(q, 5, 0.86, 0.1, 0x86301f, 0, 0, 0)));
    const w = words('WALK YOUR HORSES or pay two dollars', 4.8, 0.7, '#f0e6cc', '#3a2018');
    w.position.z = 0.06; g.add(w);
    at(g, x + Math.sin(h) * out, z + Math.cos(h) * out, k ? h : h + Math.PI, (k ? hart.yb : hart.ya) + 3.3);
    return w;
  });

  // Opal's pie counter, between her and the bridge: stools, an awning, pies, a sign you can read from the door.
  const opal = CHAPTER.cast.find(c => c.id === 'opal').home();
  at(group(g => {
    box(g, 2.6, 0.95, 0.5, 0xb8d4d0, 0, 0.48, 1.0); box(g, 2.75, 0.06, 0.66, CREAM, 0, 0.98, 1.02);
    for (const x of [-0.9, 0, 0.9]) { rod(g, 0.03, 0.62, 0xb9bec4, x, 0.31, 1.75); rod(g, 0.17, 0.07, RED, x, 0.65, 1.75, 0, 0, 14); }
    for (const x of [-1.3, 1.3]) { rod(g, 0.035, 2.5, CREAM, x, 1.25, 1.2); rod(g, 0.035, 2.7, CREAM, x, 1.35, -0.7); }
    for (let i = 0; i < 9; i++) box(g, 0.32, 0.04, 2.5, i % 2 ? CREAM : 0xc8463c, -1.28 + i * 0.32, 2.58, 0.4, 0.1);
    for (const [x, c] of [[-0.95, 0x4b3a86], [-0.45, 0x4b3a86], [0.15, 0x4b3a86]]) { rod(g, 0.17, 0.05, 0xd9a860, x, 1.035, 0.98, 0, 0, 16); rod(g, 0.14, 0.02, c, x, 1.065, 0.98, 0, 0, 16); for (const r of [0.4, 1.97]) box(g, 0.3, 0.012, 0.025, 0xe0b878, x, 1.08, 0.98, 0, r); }
    rod(g, 0.19, 0.012, 0xf4f1e6, 0.75, 1.02, 0.98, 0, 0, 16); box(g, 0.12, 0.05, 0.16, 0x4b3a86, 0.75, 1.05, 0.98, 0, 0.5);   // the slice that is paid for
    box(g, 0.5, 1.0, 0.45, 0x3a3f44, -1.0, 0.5, -0.75); box(g, 0.4, 0.3, 0.02, 0x1d1f21, -1.0, 0.6, -0.52);
    box(g, 0.14, 0.2, 0.01, 0xf6f1e2, 1.15, 1.55, 1.24);                                            // the slip
  }), opal.x, opal.z, opal.stand[2]);
  { const s = words('PIE', 1.5, 0.6, '#c8463c', '#fff6e0'); s.position.set(0, 3.0, 1.35); const g = new THREE.Group(); g.add(s); at(g, opal.x, opal.z, opal.stand[2]); }

  // West Branch Bridge's roof, keeping the rain off Everett's tractor since 1971: one length up on posts, the rest in a stack.
  const tractor = seen('Everett’s Tractor'), half = west.w / 2 + 0.6, peak = half * Math.tan(0.6);
  const length = (g, long, y) => { for (const s of [-1, 1]) box(g, Math.hypot(half, peak) + 0.3, 0.14, long, ROOF, s * half / 2, y + peak / 2, 0, 0, 0, -s * 0.6); };
  const stack = g => { for (let i = 0; i < 4; i++) box(g, 3.9, 0.14, 7.6, i % 2 ? ROOF : 0x4f4038, (i % 2 - 0.5) * 0.12, 0.16 + i * 0.2, 0, 0, (i - 1.5) * 0.03); };
  const low = Math.min(...[-1, 1].flatMap(a => [-1, 1].map(b => world.height(tractor.x + a * 3, tractor.z + b * 3)))), over71 = at(group(g => {
    length(g, 7.4, 3.0);
    for (const x of [-1, 1]) for (const z of [-3.2, 3.2]) rod(g, 0.1, 3.6, POST, x * (half - 0.6), 1.5, z);
    for (const z of [-3.2, 3.2]) box(g, half * 2 - 1, 0.16, 0.16, POST, 0, 3.05, z);
  }), tractor.x, tractor.z, tractor.a, low);
  const spareAt = [tractor.x - Math.sin(tractor.a) * 9, tractor.z - Math.cos(tractor.a) * 9], spare = at(group(stack), ...spareAt, tractor.a + 0.2);
  const doorway = west.a, waiting = at(group(stack), doorway[0] + Math.cos(west.heading) * 7 - Math.sin(west.heading) * 7, doorway[1] - Math.sin(west.heading) * 7 - Math.cos(west.heading) * 7, west.heading);
  at(group(g => { rod(g, 0.07, 0.16, 0xcfe8d8, 0, 0.08, 0, 0, 0, 12); rod(g, 0.074, 0.03, 0xc9a24a, 0, 0.17, 0, 0, 0, 12); rod(g, 0.05, 0.08, 0x6b6f73, 0, 0.05, 0, 0, 0, 10); }), west.a[0] + Math.cos(west.heading) * (west.w / 2 - 0.3) + Math.sin(west.heading) * 0.6, west.a[1] - Math.sin(west.heading) * (west.w / 2 - 0.3) + Math.cos(west.heading) * 0.6, 0, west.ya + 0.02);

  // The pictures, every night from dusk, and the wire round Harold's neck.
  const drive = seen('Moonlight Drive-In'), picture = film(), screen = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 3.55), new THREE.MeshBasicMaterial({ map: picture.map, fog: false }));
  screen.position.set(0, 3.9, -1.36);
  { const g = new THREE.Group(); g.add(screen); at(g, drive.x, drive.z, drive.a); }
  const harold = seen('Harold the Moose'); at(group(g => {
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.42 + (i % 2) * 0.03, 0.025, 5, 16), new THREE.MeshLambertMaterial({ color: 0x24211f })); m.position.set(0, 1.86 + i * 0.06, 0.98 + i * 0.05); m.rotation.x = -0.65; g.add(m); }
    for (const s of [-1, 1]) box(g, 0.34, 0.2, 0.05, 0x24211f, s * 0.24, 1.7, 1.42, 0, 0, s * 0.35);
    box(g, 0.16, 0.11, 0.01, 0xf6f1e2, 0.02, 1.52, 1.47);
  }), harold.x, harold.z, harold.a);

  // Marge's telephone on its little shelf, and the popcorn stand that comes back with the pictures.
  const phone = smalls().find(q => q.id === 'phone').where(), corn = CHAPTER.stops.find(q => q.gives === 'popcorn').where();
  at(group(g => { box(g, 0.14, 1.3, 0.14, POST, 0, 0.65, 0); box(g, 0.36, 0.5, 0.16, WOOD, 0, 1.45, 0); for (const x of [-0.08, 0.08]) rod(g, 0.045, 0.03, 0xc9a24a, x, 1.62, 0.1, Math.PI / 2, 0, 12); rod(g, 0.03, 0.12, IRON, 0, 1.45, 0.13, Math.PI / 2); rod(g, 0.025, 0.2, IRON, -0.23, 1.42, 0.02); rod(g, 0.04, 0.05, IRON, -0.23, 1.54, 0.02); }), phone.x, phone.z, phone.yaw ?? phone.stand?.[2] ?? 0);
  const stand = at(group(g => {
    box(g, 1.1, 0.75, 0.7, 0xc8463c, 0, 0.6, 0); for (let i = 0; i < 4; i++) box(g, 0.13, 0.75, 0.02, CREAM, -0.42 + i * 0.28, 0.6, 0.36);
    box(g, 0.95, 0.3, 0.55, 0xf4e2a4, 0, 1.12, 0); for (const x of [-0.5, 0.5]) for (const z of [-0.3, 0.3]) rod(g, 0.02, 0.85, 0xc9a24a, x, 1.38, z);
    box(g, 1.25, 0.1, 0.85, 0xc8463c, 0, 1.84, 0); box(g, 0.8, 0.16, 0.5, CREAM, 0, 1.96, 0);
    for (const x of [-0.6, 0.6]) rod(g, 0.26, 0.05, IRON, x, 0.26, 0, 0, Math.PI / 2, 14);
  }), corn.x, corn.z, corn.yaw ?? corn.stand?.[2] ?? 0);
  { const w = words('POPCORN', 0.95, 0.2, '#fff6e0', '#a8322a'); w.position.set(0, 1.96, 0.27); stand.add(w); }

  return (t, dark) => {
    const p = partOf(state, 'roof'), on = mended('roof');
    for (const w of boards) w.visible = mended('walk') || !!partOf(state, 'walk').read;
    for (const m of west.roof ?? []) m.visible = on;
    over71.visible = spare.visible = !on && !p.off;
    waiting.visible = !on && !!p.off;
    stand.visible = mended('reel');
    screen.visible = mended('reel') && dark > 0.35;
    if (screen.visible) picture.show(t);
  };
}

const ISLANDS = { highland: lochRing, bridges: oldChainstay };
export const createLongway = o => ISLANDS[CHAPTER.map]?.(o) ?? null;
