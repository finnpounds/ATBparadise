// How the things chapter four mends look, an island at a time (rules and words in lochring.js and the other islands' files; repairMesh.js
// makes this, and gives it a frame). Only in a game on the chapter: in Explore nothing here is drawn. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { bakeFlat } from './partMesh.js';
import { box, rod, group, words, glow } from './repairMesh.js';
import { CHAPTER, fixed, over, partOf, smalls } from './repairs.js';
import { near, seen, who } from './longway.js';
import { rideAt, rideLength, inLine, GAPS, SPACE } from './montecassetta.js';
import { TREE } from './tallstem.js';
import { pinchFlats } from './pinchflatsMesh.js';
import { clearanceville } from './clearancevilleMesh.js';
import { bikeInSteps, poseBike, fuseInSteps } from './bikeMesh.js';
import { some } from './bits.js';
import { PRESETS } from './catalogue.js';
import { START as ANYONE } from './apparel.js';
import { LEANS, inRing } from './lochring.js';
import { brazePeak } from './brazepeakMesh.js';
import { spindleCreek } from './spindlecreekMesh.js';
import { paradiseKey } from './paradisekeyMesh.js';
import { fellsKey } from './fellskeyMesh.js';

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

function lochRing({ scene, state, show = {} }) {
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
  const ring = seen('Clach an Tursa'), a0 = LEANS / 11 * 6.283, out = (r, on) => { const q = inRing(r, on); return [q.x, q.z]; };
  ring.less = LEANS;
  const lone = at(group(g => { box(g, 0.68, 2.9, 0.34, STONE, 0, 1.25, 0); box(g, 0.12, 0.1, 0.05, 0xf2efe6, 0.2, 0.75, 0.19, 0, 0, 0.4); }), ...out(6.5));
  lone.rotation.set(0, ring.a - a0 + Math.PI / 2, 0, 'YXZ');
  const post = at(group(g => { rod(g, 0.11, 1.3, POST, 0, 0.62, 0); for (let i = 0; i < 5; i++) box(g, 0.24, 0.03, 0.03, WOOD, 0, 0.35 + i * 0.17, 0.05, 0, i * 1.3); }), ...out(9));
  const sheep = at(group(g => { box(g, 0.5, 0.5, 0.95, 0xe9e4d6, 0, 0.68, 0); box(g, 0.42, 0.14, 0.8, 0xf2eee2, 0, 0.96, 0); box(g, 0.2, 0.26, 0.34, 0x24211f, 0, 0.88, 0.6, 0.3); for (const x of [-1, 1]) { for (const z of [-0.3, 0.3]) box(g, 0.08, 0.45, 0.08, 0x24211f, x * 0.17, 0.22, z); box(g, 0.14, 0.05, 0.06, 0x24211f, x * 0.15, 0.98, 0.52); } box(g, 0.12, 0.1, 0.02, 0x3f6fb5, 0.26, 0.75, -0.2, 0, 1.57); }), ...out(6.4, Math.PI / 11), 1.2);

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
    running.visible = wet; duck.visible = !wet && show.duck !== false;
    gate.position.y = bed + (wet ? 1.15 : 0);
    const up = mended('stone') || !!partOf(state, 'stone').true;
    lone.rotation.z += ((up ? 0 : 0.2) - lone.rotation.z) * (was ? Math.min(1, dt * 1.5) : 1);
    post.visible = sheep.visible = mended('stone');
    sign.visible = mended('bus');
    if (mended('bus') && here === null) here = 60;
    if (here > 0) here = Math.max(0, here - dt * Math.max(0.4, Math.min(9, here * 0.7)));
    bus.visible = here !== null && !over(state) && show.bus !== false;
    if (bus.visible) { const u = along - here, off = road.half - 0.6, x = onRoad[0] + ux * u + uz * side * off, z = onRoad[1] + uz * u - ux * side * off; bus.position.set(x, world.height(x, z), z); bus.rotation.y = h; }
    fromBothy(t, mended('stove') && show.smoke !== false, dark); fromKiln(t, mended('wheel'), dark);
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

// The nonni: seven old men on drop bars, one foot down on the Corso with a place left in the line. Once you have taken it they ride, all at one
// steady pace, down the valley and up the hill to San Gimignello. After that they do it every day: up for lunch, and home by three.
const PACE = 7.5;
function nonni({ scene, state }) {
  const KITS = [['eroica-jersey', 'cap-flipped', 'white', 'moustache'], ['wool-celeste', 'cap-red', 'grey', 'none'], ['wool-jersey', 'cap-green', 'white', 'full'], ['eroica-jersey', 'mill-cap', 'grey', 'moustache'], ['wool-jersey', 'cap-flipped', 'white', 'none'], ['wool-celeste', 'cap-green', 'white', 'moustache'], ['eroica-jersey', 'cap-red', 'grey', 'goatee']];
  const COLORS = [0xb3262e, 0x7fd0c0, 0x45474c, 0xb3262e, 0x45474c, 0x7fd0c0, 0xb3262e], RIGS = ['My Flirtateür', 'Drop-bar tourer', 'Track fixie'], END = rideLength() - 4;
  const men = KITS.map(([shirt, head, hairColor, beard], i) => {
    const far = group(g => {                                      // far off: a shape on two wheels
      for (const z of [-0.5, 0.5]) rod(g, 0.33, 0.04, 0x1c1c1e, 0, 0.34, z, 0, Math.PI / 2, 10);
      box(g, 0.05, 0.06, 0.6, 0x8d3a32, 0, 0.62, 0.05); box(g, 0.16, 0.5, 0.13, 0x24262a, 0, 0.62, 0, 0.25); box(g, 0.3, 0.5, 0.2, COLORS[i], 0, 1.12, 0.12, 0.7); box(g, 0.06, 0.06, 0.4, COLORS[i], 0, 1.05, 0.42, 0.2); box(g, 0.19, 0.22, 0.2, 0xe0b090, 0, 1.38, 0.4);
    });
    far.rotation.order = 'YXZ';
    scene.add(far);
    const place = i < GAPS ? i : i + 1;
    return { far, near: null, place, u: inLine(place), v: 0, dir: 1, heading: rideAt(inLine(place)).heading, side: 1.3, crank: i, pitch: 0, x: 0, y: 0, z: 0,
      who: { kit: { head, top: shirt, bottoms: 'lycra' }, look: { skin: i % 3, hair: 'short', hairColor, beard, height: 164 + i * 3 % 13 } },
      pose: { wheelie: 0, nose: 0, stand: 0, grounded: true, walking: false, skid: false, backing: false, drift: 0, table: 0, steer: 0, lean: 0 } };
  });
  function* whole(m) { return yield* fuseInSteps(yield* bikeInSteps(PRESETS[RIGS[m.place % 3]], { rider: true, who: dress(m), lite: true }), true); }
  const dress = m => { const { kit, look } = m.who; return { kit: { ...ANYONE, ...kit }, look }; };
  let was = null, started = false;
  return (t, eye) => {
    const dt = Math.min(0.1, Math.max(0, t - (was ?? t))), hour = state.settings.daynight ? state.clock : 12, up = !!state.work.rolled && (!over(state) || (hour >= 10.5 && hour < 14.5));
    was = t;
    const you = Math.min(...men.map(m => Math.hypot(m.x - eye.x, m.z - eye.z)));
    let built = false;
    for (const m of men) {
      const goal = up ? END - m.place * SPACE : inLine(m.place), left = goal - m.u;
      if (!started || (you > 260 && Math.abs(left) > 1)) { m.u = goal; m.v = 0; m.dir = 1; m.side = 1.3; m.heading = rideAt(goal).heading; }   // nobody there to see: they are where they were going
      else {
        const want = Math.abs(left) < 0.05 ? 0 : Math.min(PACE, Math.sqrt(2 * 0.8 * Math.abs(left)) + 0.1);
        m.v += Math.max(-2 * dt, Math.min(0.9 * dt, want - m.v));
        if (Math.abs(left) > 0.05) m.dir = Math.sign(left); else if (m.v < 0.2) m.dir = 1;      // stopped, they face the way they go next
        m.u += Math.sign(left) * Math.min(Math.abs(left), m.v * dt);
      }
      const k = Math.min(1, dt * 2.5), q = rideAt(m.u, m.side), turn = Math.atan2(Math.sin(q.heading + (m.dir < 0 ? Math.PI : 0) - m.heading), Math.cos(q.heading + (m.dir < 0 ? Math.PI : 0) - m.heading));
      m.side += (1.3 * m.dir - m.side) * k; m.heading += turn * k;
      const fx = Math.sin(m.heading), fz = Math.cos(m.heading), y = world.height(q.x, q.z), rolling = m.v > 0.3;
      m.x = q.x; m.z = q.z; m.y = y;
      m.pitch += (Math.atan2(world.height(q.x + fx * 0.6, q.z + fz * 0.6) - world.height(q.x - fx * 0.6, q.z - fz * 0.6), 1.2) - m.pitch) * Math.min(1, started ? dt * 8 : 1);
      const d = Math.hypot(m.x - eye.x, m.z - eye.z);
      if (!m.near && d < 55 && !built) { built = true; const s = some(m.making ??= whole(m)); if (s) { m.near = s.value; m.making = null; scene.add(m.near); } }      // (a little a frame, the plain one till then)
      else if (m.near && d > 75) { scene.remove(m.near); m.near.traverse(o => o.geometry?.dispose()); m.near = null; }
      m.far.visible = !m.near && d < 240;
      if (m.far.visible) { m.far.position.set(m.x, y, m.z); m.far.rotation.set(-m.pitch, m.heading, 0); }
      if (m.near) {
        const pedalling = rolling && m.pitch > -0.03;
        if (pedalling) m.crank += dt * m.v * 1.05;
        poseBike(m.near, Object.assign(m.pose, { x: m.x, y, z: m.z, heading: m.heading, pitch: m.pitch, lean: rolling ? Math.max(-0.3, Math.min(0.3, turn * 0.8)) : -0.09, crank: m.crank, vx: fx * m.v, vz: fz * m.v, foot: rolling ? 0 : -1 }), pedalling, dt);
      }
    }
    started = true;
  };
}

function monteCassetta({ scene, state }) {
  const at = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; };
  const mended = id => fixed(state, id), CREAM = 0xf0e6cc, PINK = 0xe58fa6, SUIT = 0x24262c, CORK = 0xc49a6a, WINE = 0x7a1730;
  const stepOf = id => partOf(state, id).step ?? 0;

  // The bell rope, along which it has all been hung out to dry: from the tower to a post; and the cork, when it is out.
  const wash = at(group(g => {
    rod(g, 0.05, 2.5, POST, 7, 1.25, 0); rod(g, 0.014, 17, CREAM, 0.06, 10.8, 0, 0, 0, 5); rod(g, 0.012, 7, CREAM, 3.5, 2.3, 0, 0, Math.PI / 2, 5);
    [[0.7, 0xf4f1e6], [1.7, 0x7fa9c8], [2.7, 0xf4f1e6]].forEach(([x, c]) => { box(g, 0.52, 0.66, 0.05, c, x, 1.94, 0); for (const k of [-1, 1]) box(g, 0.17, 0.5, 0.05, c, x + k * 0.33, 1.98, 0, 0, 0, k * 0.16); });
    box(g, 1.3, 0.85, 0.03, 0xc8463c, 4.05, 1.86, 0); for (let i = 0; i < 4; i++) box(g, 0.06, 0.85, 0.035, CREAM, 3.6 + i * 0.3, 1.86, 0);
    for (let i = 0; i < 6; i++) box(g, 0.1, 0.3, 0.05, [0xb3262e, 0x4d6b3c, 0xe9c53a][i >> 1], 5.05 + i * 0.27, 2.14, 0);
  }), -149.2, -148.68, -1.5);
  const cork = at(group(g => { rod(g, 0.42, 0.9, CORK, 0, 0.42, 0, 0, Math.PI / 2, 16); for (let i = 0; i < 9; i++) box(g, 0.05, 0.03, 0.06, 0x8f6a42, -0.35 + i * 0.09, 0.42 + Math.sin(i * 2.1) * 0.3, 0.42 * Math.cos(Math.asin(Math.sin(i * 2.1) * 0.3 / 0.42)), 0, 0, i); }), -152, -147.7, -1.2);
  { const w = words('1961', 0.36, 0.2, '#c49a6a', '#3a2a1c'); w.rotation.y = Math.PI / 2; w.position.set(0.455, 0.42, 0); cork.add(w); }

  // Red, in every basin of the Fonte del Corso, and its medal.
  const font = seen('Fonte del Corso'), red = at(group(g => { rod(g, 2.06, 0.04, WINE, 0, 0.56, 0, 0, 0, 12); for (const [r, y] of [[1.15, 1.1], [0.75, 1.8], [0.42, 2.45]]) { rod(g, r * 0.91, 0.03, WINE, 0, y + 0.125, 0, 0, 0, 10); for (let i = 0; i < 6; i++) { const a = i * 1.047 + y; rod(g, 0.016, 0.62, WINE, Math.cos(a) * r * 1.01, y - 0.24, Math.sin(a) * r * 1.01, 0, 0, 5); } } }), font.x, font.z, font.a);
  const medal = at(group(g => { box(g, 0.05, 0.42, 0.012, 0x2f5fa8, -0.06, 0.2, 0, 0, 0, 0.3); box(g, 0.05, 0.42, 0.012, 0x2f5fa8, 0.06, 0.2, 0, 0, 0, -0.3); rod(g, 0.11, 0.025, 0xd5dade, 0, -0.08, 0.01, Math.PI / 2, 0, 16); }), font.x + Math.sin(font.a) * 0.45, font.z + Math.cos(font.a) * 0.45, font.a, world.height(font.x, font.z) + 2.1);

  // The photograph under Il Pioniere: seven, and somebody.
  const hero = seen('Il Pioniere'), look = near('photosmall', near('sight:Il Pioniere', () => hero, 2.5, 12), 0, 6)();
  {
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 256; c.height = 128;
    q.fillStyle = '#b8a888'; q.fillRect(0, 0, 256, 128); q.fillStyle = '#9a8a6c'; q.fillRect(0, 88, 256, 40);
    for (let i = 0; i < 8; i++) { const x = 20 + i * 31, blur = i === 7; q.globalAlpha = blur ? 0.3 : 1; for (const o of blur ? [-7, -3, 0, 4, 8] : [0]) { q.fillStyle = '#4a3f30'; q.fillRect(x - 6 + o, 52, 12, 34); q.fillStyle = '#e4d6b8'; q.beginPath(); q.arc(x + o + (blur ? 0 : 2), 44, 6, 0, 7); q.fill(); } q.globalAlpha = 1; q.fillStyle = '#efe4c8'; q.font = 'bold 12px Georgia'; q.textAlign = 'center'; q.fillText(i + 1, x, 68); q.strokeStyle = '#2d261c'; for (const s of [-8, 8]) { q.beginPath(); q.arc(x + s, 96, 7, 0, 7); q.stroke(); } }
    const dx = look.x - hero.x, dz = look.z - hero.z, d = Math.hypot(dx, dz) || 1, g = new THREE.Group(), p = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.46), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }));
    p.position.set(0, 1.06, 0.045); p.rotation.x = -0.35; g.add(p, group(k => { box(k, 1.02, 0.56, 0.05, IRON, 0, 1.05, 0, -0.35); rod(k, 0.05, 1, IRON, 0, 0.5, -0.05); }));
    at(g, hero.x + dx / d * (d - 0.8), hero.z + dz / d * (d - 0.8), Math.atan2(dx, dz));
  }

  // The scarecrow, in number eight, and then in a wedding suit, with guests.
  const crow = seen('Lo Spaventapasseri'), dressed = (body, more) => at(group(g => { box(g, 0.6, 0.75, 0.27, body, 0, 1.3, 0); for (const s of [-1, 1]) box(g, 0.52, 0.24, 0.24, body, s * 0.51, 1.5, 0); more(g); }), crow.x, crow.z, crow.a);
  const eight = dressed(PINK, g => { box(g, 0.24, 0.05, 0.28, CREAM, 0, 1.68, 0); for (const s of [-1, 1]) box(g, 0.05, 0.25, 0.25, CREAM, s * 0.75, 1.5, 0); });
  { const w = words('8', 0.4, 0.4, '#e58fa6', '#f7efdc'); w.position.set(0, 1.32, -0.14); w.rotation.y = Math.PI; eight.add(w); }
  const suit = dressed(SUIT, g => { box(g, 0.2, 0.44, 0.02, 0xf6f3ea, 0, 1.44, 0.137); box(g, 0.16, 0.07, 0.03, SUIT, 0, 1.6, 0.15); for (const s of [-1, 1]) { box(g, 0.05, 0.25, 0.25, 0xf6f3ea, s * 0.76, 1.5, 0); box(g, 0.24, 0.5, 0.2, SUIT, s * 0.15, 0.72, 0); } box(g, 0.08, 0.08, 0.04, 0xc8372d, 0.2, 1.5, 0.15, 0, 0, 0.7); });
  const guests = Array.from({ length: 9 }, (_, i) => { const u = i % 2 ? 1 : -1, r = 2.2 + (i >> 1) * 0.55, a = crow.a, x = crow.x + Math.cos(a) * u * 0.9 + Math.sin(a) * r, z = crow.z - Math.sin(a) * u * 0.9 + Math.cos(a) * r; return at(group(g => { box(g, 0.13, 0.14, 0.28, 0x17181b, 0, 0.17, 0, -0.35); box(g, 0.1, 0.1, 0.1, 0x17181b, 0, 0.3, 0.12); box(g, 0.03, 0.03, 0.08, 0x3a3a3a, 0, 0.29, 0.2); box(g, 0.02, 0.1, 0.02, 0x3a3a3a, 0, 0.05, 0); }), x, z, a + Math.PI); });

  // Lunch: a table by the press with the oil and the salt, chairs, a card; then crumbs. And one laid for eight at the top.
  const press = near('press', () => who('cipressi'), 2.5, 12)(), laid = (g, long, places) => {
    box(g, long, 0.06, 0.95, WOOD, 0, 0.74, 0); box(g, long - 0.3, 0.012, 0.8, 0xf6f3ea, 0, 0.777, 0); for (const x of [-1, 1]) for (const z of [-0.36, 0.36]) box(g, 0.07, 0.74, 0.07, POST, x * (long / 2 - 0.12), 0.37, z);
    for (let i = 0; i < places; i++) { const x = ((i >> 1) - (places / 2 - 1) / 2) * 0.72, z = i % 2 ? 1 : -1; rod(g, 0.13, 0.015, 0xfbfaf5, x, 0.79, z * 0.27, 0, 0, 14); box(g, 0.4, 0.04, 0.4, 0x8a5f3a, x, 0.44, z * 0.86); box(g, 0.4, 0.45, 0.04, 0x8a5f3a, x, 0.68, z * 1.05); for (const p of [-0.17, 0.17]) for (const q of [-0.17, 0.17]) box(g, 0.035, 0.44, 0.035, 0x8a5f3a, x + p, 0.22, z * 0.86 + q); }
  };
  const table = near('lunchtable', () => press, 3, 14)(), lunch = at(group(g => { laid(g, 2.3, 6); rod(g, 0.05, 0.26, 0x4d6b2c, 0, 0.91, 0); rod(g, 0.02, 0.1, CORK, 0, 1.08, 0); box(g, 0.08, 0.06, 0.08, 0xffffff, 0.3, 0.81, 0); }), table.x, table.z, 0.3);
  const loaf = new THREE.Group(); loaf.add(group(g => { rod(g, 0.15, 0.13, 0xb9772f, -0.45, 0.85, 0, 0, 0, 12); for (const s of [-0.05, 0.05]) box(g, 0.22, 0.012, 0.02, 0xe6c48c, -0.45, 0.92, s); })); lunch.add(loaf);
  const card = at(new THREE.Group(), press.x + 1.1, press.z - 0.5, press.stand[2] + Math.PI);
  { const w = words('TORNO SUBITO', 0.7, 0.24, '#f6f1e2', '#2b2622'); w.position.set(0, 1.35, 0.03); card.add(w, group(g => { rod(g, 0.03, 1.25, POST, 0, 0.62, 0); box(g, 0.76, 0.3, 0.03, POST, 0, 1.35, 0.005); })); }
  const end = rideAt(rideLength()), T = near('toptable', () => end, 4, 18)(), eightLaid = at(group(g => { laid(g, 3.1, 8); for (let i = 0; i < 8; i++) { const x = ((i >> 1) - 1.5) * 0.72, z = i % 2 ? 1 : -1; rod(g, 0.032, 0.05, 0xffffff, x + 0.19, 0.81, z * 0.2, 0, 0, 10); rod(g, 0.026, 0.01, 0x3a2416, x + 0.19, 0.836, z * 0.2, 0, 0, 10); } rod(g, 0.07, 0.2, 0xb9bec4, 0, 0.88, 0, 0, 0, 8); }), T.x, T.z, 0);
  const sent = at(group(g => box(g, 0.15, 0.006, 0.1, 0xf2e6c4, 0, 0, 0)), T.x + 1.08 + 0.05, T.z + 0.16, 0.2, world.height(T.x, T.z) + 0.8);

  const ride = nonni({ scene, state });
  return (t, dark, eye) => {
    wash.visible = !mended('cork') && !stepOf('cork');
    cork.visible = mended('cork');
    red.visible = !mended('red') && stepOf('red') < 2;
    medal.visible = !!state.side?.done?.includes('medal') || (partOf(state, 'ask:medal').step ?? 0) > 1;
    eight.visible = !mended('eight'); suit.visible = mended('eight');
    guests.forEach((g, i) => { g.visible = mended('eight'); if (g.visible) g.rotation.x = Math.max(0, Math.sin(t * 1.3 + i * 2.4) - 0.8) * 1.5; });
    card.visible = !mended('lunch'); loaf.visible = mended('lunch');
    eightLaid.visible = CHAPTER.orders.every(o => mended(o.id)); sent.visible = eightLaid.visible && !over(state);
    ride(t, eye);
  };
}

const HIDE = 0x9a7250, DARK = 0x4a3426, RUMP = 0xe0c9a0;
// An elk, looking down its own +z: the whole of it, and its head, which turns.
export function elk(bull, big = 1) {
  const g = new THREE.Group(), head = new THREE.Group();
  g.add(group(b => { box(b, 0.52, 0.6, 1.35, HIDE, 0, 1.2, 0); box(b, 0.42, 0.4, 0.1, RUMP, 0, 1.28, -0.69); for (const s of [-1, 1]) for (const q of [-0.52, 0.5]) box(b, 0.11, 0.95, 0.12, DARK, s * 0.17, 0.47, q); }));
  head.add(group(b => {
    box(b, 0.32, 0.85, 0.36, DARK, 0, 0.3, 0.12, 0.45); box(b, 0.24, 0.26, 0.52, DARK, 0, 0.72, 0.5, 0.15); for (const s of [-1, 1]) box(b, 0.16, 0.08, 0.05, HIDE, s * 0.2, 0.86, 0.3, 0, 0, s * 0.4);
    if (bull) for (const s of [-1, 1]) { rod(b, 0.028, 0.95, RUMP, s * 0.32, 1.25, 0.1, -0.5, -s * 0.5, 5); for (let k = 0; k < 4; k++) rod(b, 0.018, 0.34, RUMP, s * (0.16 + k * 0.12), 1.05 + k * 0.17, 0.32 - k * 0.1, 0.7, -s * 0.2, 5); }
  }));
  head.position.set(0, 1.3, 0.6); g.add(head); g.scale.setScalar(big);
  return { g, head };
}
// Tallstem: a lamp that is always on, a very small frame, eleven elk, and a mayor.
function tallstem({ scene, state, show = {} }) {
  const at = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); return g; };
  const mended = id => fixed(state, id), stepOf = id => partOf(state, id).step ?? 0, asked = id => !!state.side?.done?.includes(id);
  const RED = 0xc23a2c, GREEN = 0x3f7a4e, STEEL = 0x8a9096, PAPER = 0xf2ead4;

  // Merle's piano, off the Fannie Hare, with its back to the sea.
  const m = near('piano', () => { const q = world.BAR ?? { x: 0, z: 0 }; return { x: q.x + 2.6, z: q.z + 4.4 }; }, 0, 6)();
  at(group(g => {
    box(g, 1.5, 1.2, 0.5, 0x4a3022, 0, 0.62, 0, 0, 0, 0.04); box(g, 1.56, 0.06, 0.56, 0x5a3c2a, 0, 1.25, 0, 0, 0, 0.04); box(g, 1.46, 0.08, 0.3, 0x4a3022, 0, 0.66, 0.38, 0, 0, 0.04); box(g, 1.3, 0.03, 0.2, PAPER, 0, 0.72, 0.42, 0, 0, 0.04);
    for (let i = 0; i < 14; i++) if (i % 7 !== 2 && i % 7 !== 6) box(g, 0.045, 0.03, 0.12, 0x1d1b1a, -0.58 + i * 0.09, 0.74 - 0.02 + i * 0.0036, 0.37);
    for (const [x, y] of [[-0.7, 0.3], [-0.62, 0.42], [-0.72, 0.52], [0.68, 0.24]]) box(g, 0.07, 0.07, 0.05, 0xd9d4c4, x, y, 0.26, 0.4, 0.3, 0.7);   // barnacles
    rod(g, 0.2, 0.42, POST, 0, 0.21, 1.0, 0, 0, 10);
  }), m.x, m.z, 0);

  // The lookout's ON AIR lamp, by the foot of the stair with the radio's box under it; and the kettle's steam from the cab.
  const L = seen('King Ridge Lookout'), foot = near('onair', () => near('sight:King Ridge Lookout', () => L, 4, 16)(), 1.6, 8)(), top = world.height(L.x, L.z) + 16.6;
  const box2 = at(group(g => { rod(g, 0.05, 1.5, IRON, 0, 0.75, 0); box(g, 0.5, 0.42, 0.24, 0x55604a, 0, 1.45, 0); rod(g, 0.08, 0.03, IRON, -0.12, 1.45, 0.13, Math.PI / 2, 0, 12); rod(g, 0.012, 1.3, IRON, 0.2, 2.2, 0); }), foot.x, foot.z, Math.atan2(foot.x - L.x, foot.z - L.z));
  const lamp = on => { const g = new THREE.Group(), h = glow(on ? 0xff5030 : 0x60ff90, 0.6), w = words(on ? 'ON AIR' : 'LISTENING', 0.5, 0.16, on ? '#b3281c' : '#2f6b42', '#fff4e0'); w.position.set(0, 1.78, 0.02); h.position.set(0.14, 1.52, 0.16); g.add(w, h); box2.add(g); return g; };
  const talking = lamp(true), hearing = lamp(false), steam = smoke(scene, L.x + 0.6, top, L.z + 0.4);

  // The framebuilder's one hook, on the wall by the door: number one, then number two not started, then started. And over Loretta's.
  const wall = (n, z) => { const w = world.WORKSHOPS.find(q => q.name === n) ?? { x: 0, z: 0 }, b = world.BUILDINGS.reduce((a, q) => Math.hypot(q.x - w.x, q.z - w.z) < Math.hypot(a.x - w.x, a.z - w.z) ? q : a); return [b, z]; };
  const little = (g, paint) => {
    const P = { bb: [0, 0], seat: [-0.1, 0.27], head: [0.27, 0.33], low: [0.3, 0.23], axle: [-0.3, 0.04], tip: [0.42, 0.02] };
    for (const [a, b, r] of [['bb', 'seat', 0.016], ['seat', 'head', 0.014], ['bb', 'low', 0.016], ['head', 'low', 0.02], ['bb', 'axle', 0.01], ['seat', 'axle', 0.009], ['low', 'tip', 0.012]]) { const [x0, y0] = P[a], [x1, y1] = P[b]; rod(g, r, Math.hypot(x1 - x0, y1 - y0), paint, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0, Math.atan2(x0 - x1, y1 - y0)); }
    rod(g, 0.024, 0.06, 0xd8dde0, 0, 0, 0, Math.PI / 2, 0, 10);
  };
  const [shop] = wall('Redwood Frame Works'), hookAt = at(group(g => { box(g, 1.3, 1.0, 0.05, WOOD, 0, 0, 0); box(g, 0.05, 0.05, 0.16, 0xc9a24a, 0.05, 0.36, 0.08); }), shop.x - shop.w / 2 - 0.05, shop.z + 1.7, -Math.PI / 2, world.height(shop.x, shop.z) + 1.75);
  const hung = f => { const g = new THREE.Group(); g.add(group(f)); g.children[0].position.set(0, -0.05, 0.14); hookAt.add(g); return g; };
  const one = hung(g => little(g, GREEN)), two = hung(g => little(g, 0xb9b2a6));
  two.scale.setScalar(1.35);
  { const w = words('No. 1: FINISHED', 0.9, 0.16, '#efe6cf', '#2f5d46'); w.position.set(0, -0.38, 0.035); one.add(w); }
  { const w = words('NOW BUILDING: No. 2', 0.7, 0.12, '#efe6cf', '#7a3a22'); w.position.set(0, -0.28, 0.026); two.add(w); }
  const [feed] = wall('Elkhorn Feed & Tack'), lo = near('hangside', () => who('baldhills'), 0, 6)(), side = Math.sign(lo.x - feed.x) || 1;
  const gift = at(group(g => { box(g, 1.1, 0.06, 0.05, POST, 0, 0.42, -0.04); little(g, GREEN); }), feed.x + side * (feed.w / 2 + 0.12), feed.z + 0.9, side * Math.PI / 2, world.height(feed.x, feed.z) + 2.35);

  // The fog signal, and the eleven who like it. They stand about in front of it, and now and then one of them says so.
  const T = seen('Punta Niebla Light'), spots = [];
  const ha = 1.9;                                                        // which way the horn faces: along the shore, clear of the door
  at(group(g => { rod(g, 0.12, 0.7, RED, 0, 0, 0.3, Math.PI / 2, 0, 12); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.13, 1.1, 16, 1, true), new THREE.MeshLambertMaterial({ color: RED, side: THREE.DoubleSide })); c.rotation.x = Math.PI / 2; c.position.z = 1.15; g.add(c); box(g, 0.14, 0.7, 0.14, IRON, 0, -0.35, 0.5); }), T.x + Math.sin(ha) * 1.6, T.z + Math.cos(ha) * 1.6, ha, world.height(T.x, T.z) + 3);
  for (let r = 8; r < 26 && spots.length < 11; r += 2.7) for (let i = 0; i < 5 && spots.length < 11; i++) {
    const a = ha + (i - 2) * 0.27 + (r % 5.4 < 2.7 ? 0.12 : 0), x = T.x + Math.sin(a) * r, z = T.z + Math.cos(a) * r;
    if (world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z, 1) && world.nearestPath(x, z)[0] > 2.2) spots.push([x, z]);
  }
  const herd = spots.map(([x, z], i) => {
    const { g, head } = elk(i % 3 === 0, i === 0 ? 1.15 : 0.85 + (i * 7 % 5) * 0.04);
    return { g: at(g, x, z, Math.atan2(T.x - x, T.z - z) + (i * 3 % 5 - 2) * 0.05), head, i };
  });
  const branch = (x, z) => at(group(g => { rod(g, 0.025, 1.2, POST, 0, 0.05, 0, 0, Math.PI / 2, 5); for (let k = 0; k < 6; k++) box(g, 0.05, 0.03, 0.42, 0x3d6a3c, -0.4 + k * 0.17, 0.07, k % 2 ? 0.16 : -0.16, 0, k % 2 ? 0.5 : -0.5); }), x, z, 0.4);
  branch(T.x + Math.sin(ha) * 4.4, T.z + Math.cos(ha) * 4.4);

  // The mayor's sash, wherever it is now; the corner of a ballot box in a tree; and the count.
  const S = seen('Sluggo'), tree = seen('The Chandelier Tree'), hole = TREE();
  const sash = at(group(g => { box(g, 1.27, 0.95, 0.2, 0xc8372d, 0, 1.04, 0.25, 0, 0, 0); box(g, 1.29, 0.97, 0.05, 0xf0d060, 0, 1.04, 0.25); }), S.x, S.z, S.a);
  const ta = Math.atan2(hole.x - tree.x, hole.z - tree.z), out = (r, y, g, da = 0) => at(g, tree.x + Math.sin(ta + da) * r, tree.z + Math.cos(ta + da) * r, ta + da, world.height(tree.x, tree.z) + y);
  const band = out(0, 2.6, group(g => { for (let i = 0; i < 22; i++) { const a = (i + 0.5) / 22 * Math.PI * 2; if (Math.abs(Math.sin(a + ta - tree.a) * 4.7) < 2.1) continue; box(g, 1.42, 0.5, 0.06, 0xc8372d, Math.sin(a) * 4.72, 0, Math.cos(a) * 4.72, 0, a); box(g, 1.42, 0.08, 0.08, 0xf0d060, Math.sin(a) * 4.72, 0, Math.cos(a) * 4.72, 0, a); } }));
  { const w = words('MAYOR', 1.1, 0.36, '#c8372d', '#f6e7b0'); w.position.set(Math.sin(0.75) * 4.88, 0, Math.cos(0.75) * 4.88); w.rotation.y = 0.75; band.add(w); }
  const caught = out(4.66, 1.35, group(g => { box(g, 0.42, 0.34, 0.3, 0x2f5d78, 0, 0, 0, 0.1, 0.5, 0.35); box(g, 0.2, 0.02, 0.03, 0x101418, 0.02, 0.17, 0.06, 0.1, 0.5, 0.35); for (const [x, y, r] of [[-0.3, 0.1, 0.5], [0.3, -0.05, -0.4], [0, -0.28, 1.5], [0.05, 0.3, 1.4]]) box(g, 0.16, 0.55, 0.3, 0x7a3a22, x, y, 0, 0, 0, r); }), 0.5);
  const c = near('counttable', () => ({ x: S.x - 3.2, z: S.z + 2.6 }), 0, 8)(), count = at(group(g => {
    box(g, 1.3, 0.05, 0.6, WOOD, 0, 0.74, 0); for (const x of [-0.55, 0.55]) box(g, 0.06, 0.74, 0.5, POST, x, 0.37, 0); box(g, 0.4, 0.34, 0.3, 0x2f5d78, 0, 0.94, 0); box(g, 0.2, 0.01, 0.03, 0x101418, 0, 1.115, 0);
    for (const [x, n] of [[-0.45, 12], [0.45, 13]]) for (let i = 0; i < n; i++) box(g, 0.16, 0.012, 0.11, PAPER, x + (i * 5 % 3 - 1) * 0.008, 0.775 + i * 0.013, 0, 0, (i * 7 % 5 - 2) * 0.05);
  }), c.x, c.z, 0);

  // The night of the horn: everybody's chairs, a lantern each, and somebody's kettle.
  const seats = Array.from({ length: 6 }, (_, i) => { const p = near('sight:Punta Niebla Light', () => T, 5, 18)(), a = Math.atan2(p.x - T.x, p.z - T.z) + (i < 3 ? -0.75 + i * 0.2 : 0.35 + (i - 3) * 0.2), r = 9 + i % 2, x = T.x + Math.sin(a) * r, z = T.z + Math.cos(a) * r; const g = new THREE.Group(), h = glow(0xffc060, 1.3); h.position.set(0.5, 0.3, 0.1); g.add(group(k => { box(k, 0.44, 0.05, 0.42, [0x3f6fb5, 0xc8573a, 0x4d8a5a][i % 3], 0, 0.42, 0); box(k, 0.44, 0.5, 0.04, [0x3f6fb5, 0xc8573a, 0x4d8a5a][i % 3], 0, 0.68, -0.22, -0.15); for (const u of [-0.2, 0.2]) for (const v of [-0.18, 0.18]) box(k, 0.03, 0.42, 0.03, IRON, u, 0.21, v); rod(k, 0.07, 0.22, 0xe8b860, 0.5, 0.13, 0.1); rod(k, 0.08, 0.04, IRON, 0.5, 0.26, 0.1); }), h); g.userData.h = h; return at(g, x, z, a + Math.PI); });

  return (t, dark) => {
    const up = mended('radio'), gone = mended('horn') || stepOf('horn') > 1, all = CHAPTER.orders.every(o => mended(o.id));
    talking.visible = !up; hearing.visible = up;
    steam(t, !up || asked('fourclock'), dark);
    one.visible = !mended('first') && stepOf('first') < 3; two.visible = mended('first') || stepOf('first') >= 3; gift.visible = mended('first');
    for (const e of herd) { e.g.visible = !gone; if (e.g.visible) e.head.rotation.set(Math.sin(t * 0.5 + e.i * 1.9) * 0.08 - 0.25 * Math.max(0, Math.sin(t * 0.23 + e.i * 2.3) - 0.8), Math.sin(t * 0.17 + e.i * 1.3) * 0.18, 0); }
    sash.visible = !mended('vote'); band.visible = mended('vote') && show.sash !== false; caught.visible = !mended('vote') && stepOf('vote') < 4; count.visible = mended('vote') || stepOf('vote') >= 4;
    seats.forEach((g, i) => { g.visible = all; g.userData.h.material.opacity = (0.15 + 0.75 * dark) * (0.9 + 0.1 * Math.sin(t * 7 + i * 2)); });
  };
}

const ISLANDS = { highland: lochRing, bridges: oldChainstay, strade: monteCassetta, redwood: tallstem, volcano: brazePeak, driftless: spindleCreek, fattire: pinchFlats, ridgegap: clearanceville, paradise: paradiseKey, fellsisland: fellsKey };
export const createLongway = o => ISLANDS[CHAPTER.map]?.(o) ?? null;
