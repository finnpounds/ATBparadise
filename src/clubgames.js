// The shooting club's and the disc shop's places drawn (clubs.js says where), and the club's games: the long range, archery, pop-up targets
// and skeet, in first person. activities.js starts and ends them, and hands in what it shares with the slingshot range.
import { shown, handMark } from './showing.js';
import { hit as skill } from './skills.js';
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import * as world from './world.js';
import { CLUB, SKEET, EYE, GONG_UP, LONG_SHOTS, ENDS, POP_TIME, ROUNDS, CLASSES, BUTT, POP_R, ringScore, plateScore, throwClay, clayAt, shell, stepSkeet, setUpTrap, fieldClay } from './clubs.js';
import { CULL } from './farland.js';
import { BRASS, inSight } from './brass.js';
import { createBrass } from './brassMesh.js';
import { MAP_ID } from './maps.js';
import { gunShape } from './gunshapes.js';
import { SLINGS, RIFLES, SHOTGUNS, locker, longGuns, inUse, trigger, drift, shotSound, isGun, isArrow, reloads } from './gear.js';
import { launch, step, sightIn, holdover, passBy, CLAY, patternAt } from './throws.js';
import * as US from './units.js';

const canvasTexture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function createClubGames({ scene, camera, state, save, earn, toast, sound, panel, bar, fill, windAt, steadiness, slingsOwned, slingId, sling, pickSling, mouse, did, end, bow, touching, standAt, night, things, dared, warping, warpSwitch, landed }) {
  const ground = (x, z) => world.height(x, z, false),   // what the shops and mats are built on (floors.js)
     flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const props = new THREE.Group();
  const put = (geo, color, x, y, z, parent = props) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); parent.add(m); return m; };
  const box = (w, h, d, color, x, y, z, ry = 0, parent = props) => { const m = put(new THREE.BoxGeometry(w, h, d), color, x, y, z, parent); m.rotation.y = ry; return m; };
  const board = (w, h, x, y, z, ry, draw, px = 128) => {   // a painted board
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTexture(Math.round(w * px), Math.round(h * px), g => draw(g, Math.round(w * px), Math.round(h * px))) }));
    m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m;
  };
  const words = (g, text, x, y, size, color, max, font = 'Georgia, serif') => { g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${size}px ${font}`; g.fillText(text, x, y, max); };

  // ---- The shops: a clapboard building (main.js draws its walls and roof with the rest), and on its front the sign, the window, the porch. ----
  function shopFront(S, paint) {
    const [fx, fz] = S.face, [dx, dz] = S.door, yaw = Math.atan2(fx, fz), y = ground(S.box.x, S.box.z), at = (u, v) => [dx + fz * u + fx * v, dz - fx * u + fz * v];
    const thing = (w, h, d, color, u, up, v) => { const [x, z] = at(u, v); return box(w, h, d, color, x, y + up, z, yaw); };
    thing(1.15, 2.1, 0.06, paint.door, 0, 1.05, 0.03);
    thing(8.2, 0.16, 1.9, 0x7a5f42, 0, 0.02, 0.95);                        // the porch: a deck, two posts, a lean-to roof
    for (const u of [-3.7, 3.7]) thing(0.13, 2.5, 0.13, 0x5a4632, u, 1.25, 1.75);
    thing(8.4, 0.1, 2.2, paint.roof, 0, 2.62, 1.0).rotation.set(0.13, yaw, 0, 'YXZ');
    const [sx, sz] = at(0, 1.98);
    board(6.4, 0.95, sx, y + 3.05, sz, yaw, (g, w, h) => {
      g.fillStyle = paint.sign; g.fillRect(0, 0, w, h); g.strokeStyle = paint.ink; g.lineWidth = 5; g.strokeRect(7, 7, w - 14, h - 14);
      words(g, S.name.toUpperCase(), w / 2, h * 0.4, 50, paint.ink, w - 50); words(g, paint.line, w / 2, h * 0.77, 22, paint.small, w - 50, 'system-ui, sans-serif');
    });
    for (const u of [-2.4, 2.4]) { const [x, z] = at(u, 0.05); board(2, 1.15, x, y + 1.5, z, yaw, (g, w, h) => paint.window(g, w, h, u > 0)); }
    return { thing, at, y, yaw };
  }
  const glass = (g, w, h) => { g.fillStyle = '#2b3a40'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,240,200,.25)'; g.fillRect(0, 0, w, h * 0.5); g.strokeStyle = '#e9e4d8'; g.lineWidth = 12; g.strokeRect(0, 0, w, h); };
  const neon = (g, text, x, y, size, color) => { g.save(); g.shadowColor = color; g.shadowBlur = 14; words(g, text, x, y, size, color, 220, 'system-ui, sans-serif'); g.restore(); };
  if (CLUB.disc) {
    const s = shopFront(CLUB.disc, { door: 0xf2c531, roof: 0x34424a, sign: '#12343b', ink: '#f2c531', small: '#d8f3ee', line: 'DISCS · PUTTERS TO DRIVERS · OPEN', window(g, w, h) {
      glass(g, w, h);                                                     // discs in the window, in rows
      const colours = ['#f2c531', '#e0399a', '#22b8cf', '#f0612a', '#8b5cf6', '#84cc16', '#dc2626', '#f5f5f0'];
      for (let i = 0; i < 8; i++) { const x = w * (0.17 + 0.22 * (i % 4)), y = h * (i < 4 ? 0.32 : 0.7); g.fillStyle = colours[i]; g.beginPath(); g.arc(x, y, 23, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 16, 0, 7); g.stroke(); }
    } });
    // A practice basket by the porch and a rack of discs beside the door.
    const [bx, bz] = s.at(5.2, 2.6), by = ground(bx, bz);
    put(new THREE.CylinderGeometry(0.025, 0.03, 1.4, 6), 0x9aa0a6, bx, by + 0.7, bz); put(new THREE.CylinderGeometry(0.33, 0.33, 0.16, 12), 0xf2c531, bx, by + 0.62, bz); put(new THREE.CylinderGeometry(0.28, 0.28, 0.09, 12), 0xf2c531, bx, by + 1.36, bz);
    for (let i = 0; i < 10; i++) { const a = i * 0.628; put(new THREE.BoxGeometry(0.014, 0.6, 0.014), 0xc7ccd3, bx + Math.sin(a) * 0.17, by + 1.02, bz + Math.cos(a) * 0.17).rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); }
    s.thing(1.3, 0.8, 0.4, 0x8b6d47, -1.35, 0.5, 0.35);
    [0xe0399a, 0x22b8cf, 0xf0612a, 0x84cc16, 0xf5f5f0].forEach((c, i) => s.thing(0.05, 0.21, 0.21, c, -1.85 + i * 0.25, 0.98, 0.35));
  }
  if (CLUB.shop) {
    const s = shopFront(CLUB.shop, { door: 0x4a3524, roof: 0x3a4a34, sign: '#1f2d1c', ink: '#f0e2b6', small: '#f97316', line: 'GUNS · BOWS · SLINGSHOTS · AMMO · RANGE OUT BACK', window(g, w, h, right) {
      glass(g, w, h);
      if (right) {                                                        // long guns on a rack
        for (let i = 0; i < 5; i++) { const x = 40 + i * 44; g.fillStyle = '#8a5a2b'; g.fillRect(x, h * 0.55, 13, h * 0.36); g.fillStyle = '#15171a'; g.fillRect(x + 4, h * 0.12, 5, h * 0.5); }
      } else { neon(g, 'OPEN', w / 2, h * 0.34, 44, '#ff5a4a'); neon(g, 'SKEET TODAY', w / 2, h * 0.72, 26, '#6be3ff'); }
      g.strokeStyle = '#3c4246'; g.lineWidth = 5; for (let x = 24; x < w; x += 33) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, h - 8); g.stroke(); }   // bars
    } });
    // A paper-target board, an ammo crate and a steel bench; a flag so the club is seen from the trail.
    const [tx, tz] = s.at(5, 1.2);
    board(0.8, 0.8, tx, s.y + 1.4, tz, s.yaw, target); box(0.07, 1.8, 0.07, 0x5a4632, tx - s.at(0, 0.05)[0] + s.at(0, 0)[0], s.y + 0.9, tz - s.at(0, 0.05)[1] + s.at(0, 0)[1], s.yaw);
    s.thing(0.8, 0.45, 0.45, 0x5f6b3a, -1.6, 0.32, 0.5); s.thing(0.8, 0.45, 0.45, 0x6b5a3a, -1.55, 0.77, 0.5);
    const [px, pz] = s.at(-5, 1.6), py = ground(px, pz);
    put(new THREE.CylinderGeometry(0.04, 0.05, 6, 6), 0xd1d5db, px, py + 3, pz); box(1.2, 0.7, 0.03, 0xf97316, px + 0.6, py + 5.6, pz);
  }
  function target(g, w) { [['#f5f0e6', 1], ['#1c1c1c', 0.8], ['#2f7fc4', 0.6], ['#d8332b', 0.4], ['#f7d23a', 0.2]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); g.arc(w / 2, w / 2, w / 2 * r, 0, 7); g.fill(); }); }

  const mat = (R, name, line) => {
    const { mat: [x, z], facing: a } = R, y = ground(x, z), s = Math.sin(a), c = Math.cos(a);
    box(2.6, 0.08, 2.4, 0x6b5a42, x, y + 0.02, z, a);
    for (const u of [-1.15, 1.15]) box(0.1, 2.4, 0.1, 0x5a4632, x - c * u - s * 1.1, y + 1.2, z + s * u - c * 1.1, a);
    board(2.4, 0.5, x - s * 1.05, y + 2.3, z - c * 1.05, a, (g, w, h) => { g.fillStyle = '#1f2d1c'; g.fillRect(0, 0, w, h); words(g, name, w / 2, h * 0.36, 30, '#f0e2b6', w - 20); words(g, line, w / 2, h * 0.75, 16, '#f97316', w - 20, 'system-ui, sans-serif'); });
  };
  const gongs = [], butts = [], pops = [];
  const hide = p => p.shapes.forEach(q => { q.visible = false; });   // down, a pop-up shows only its stem
  const bright = color => new THREE.MeshBasicMaterial({ color, fog: false });   // seen through a scope from 300 m
  // A plate hung on a pipe frame, a board with its distance by it. The posts are baked with the club's props.
  function hang(g, a) {
    const s = Math.sin(a), c = Math.cos(a), gy = ground(g.x, g.z), w = g.r + 0.22, frame = new THREE.Group();
    for (const u of [-w, w]) box(0.05, GONG_UP + g.r + 0.2, 0.05, 0x4b4f55, g.x - c * u, gy + (GONG_UP + g.r + 0.2) / 2, g.z + s * u, a);
    box(w * 2 + 0.1, 0.05, 0.05, 0x4b4f55, g.x, g.y + g.r + 0.2, g.z, a);
    frame.position.set(g.x, g.y + g.r + 0.2, g.z); frame.rotation.y = a;          // it swings from the bar
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(g.r, g.r, 0.02, 20), bright(0xff8a1f)); plate.rotation.x = Math.PI / 2; plate.position.y = -g.r - 0.2;
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(g.r * 0.35, g.r * 0.35, 0.022, 14), bright(0xffffff)); spot.position.copy(plate.position); spot.rotation.x = Math.PI / 2;
    frame.add(plate, spot); scene.add(frame);
    const big = Math.max(0.5, g.dist * 0.0045), b = board(big, big * 0.5, g.x - c * (w + big * 0.7), gy + big * 0.35 + 0.1, g.z + s * (w + big * 0.7), a + Math.PI, (q, W, H) => { q.fillStyle = '#f5f0e6'; q.fillRect(0, 0, W, H); words(q, `${US.yd(g.dist)}`, W / 2, H / 2, H * 0.8, '#1c1c1c', W); }, 160);
    b.material.fog = false;
    return { ...g, frame, plate, swing: 0, v: 0 };
  }
  // The brass out in the country, and the little trap that throws your clays.
  const brass = createBrass({ scene, camera, night }), trap = new THREE.Group();
  scene.add(trap); trap.visible = false;
  box(0.5, 0.12, 0.7, 0x3c4246, 0, 0.08, 0, 0, trap); box(0.16, 0.3, 0.3, 0xf97316, 0, 0.28, -0.1, 0, trap); box(0.07, 0.03, 0.6, 0xb9bcc0, 0.1, 0.44, 0.1, 0.5, trap);
  if (CLUB.long) {
    const L = CLUB.long, s = Math.sin(L.facing), c = Math.cos(L.facing), [x, z] = L.mat, y = ground(x, z);
    mat(L, 'LONG RANGE', `STEEL AT ${L.gongs.map(g => US.yd(g.dist)).join(' ')} YD`);
    box(1.5, 0.07, 0.55, 0x8a6a45, x + s * 0.8, y + 0.98, z + c * 0.8, L.facing);          // the bench, with a sandbag
    for (const u of [-0.65, 0.65]) box(0.08, 0.95, 0.5, 0x6b4f33, x + s * 0.8 - c * u, y + 0.48, z + c * 0.8 + s * u, L.facing);
    box(0.35, 0.13, 0.2, 0xb8a47c, x + s * 0.9, y + 1.08, z + c * 0.9, L.facing);
    for (const g of L.gongs) gongs.push(hang(g, L.facing));
    // An earth bank behind each plate stops the round, but where it would stand before a farther plate.
    const left = (g, d = g.dist) => ((g.x - x) * c - (g.z - z) * s) * d / g.dist;
    for (const g of L.gongs) if (!L.gongs.some(f => f.dist > g.dist && Math.abs(left(f, g.dist) - left(g)) < 2.4)) box(3.2, 1.9, 0.9, 0x6e5a3e, g.x + s * 1.7, ground(g.x + s * 1.7, g.z + c * 1.7) + 0.6, g.z + c * 1.7, L.facing);
  }
  if (CLUB.near) {
    const N = CLUB.near, s = Math.sin(N.facing), c = Math.cos(N.facing);
    mat(N, 'ARCHERY & POP-UPS', 'BUTTS AT 20, 33 AND 49 YARDS');
    for (const b of N.butts) {                   // a straw boss on an easel with a paper face
      const r = BUTT[b.dist], y = ground(b.x, b.z);
      box(r * 2 + 0.3, r * 2 + 0.3, 0.3, 0xc9a85c, b.x + s * 0.18, b.y, b.z + c * 0.18, N.facing);
      for (const u of [-0.4, 0.4]) box(0.08, b.y - y + r, 0.08, 0x6b4f33, b.x + s * 0.38 - c * u, y + (b.y - y + r) / 2, b.z + c * 0.38 + s * u, N.facing);
      board(r * 2, r * 2, b.x, b.y, b.z, N.facing + Math.PI, (g, w) => { g.fillStyle = '#d9bd78'; g.fillRect(0, 0, w, w); target(g, w); for (let k = 1; k < 10; k++) { g.strokeStyle = 'rgba(120,120,120,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(w / 2, w / 2, w * k / 20, 0, 7); g.stroke(); } }, 256 / (r * 2));
      butts.push({ ...b, r });
    }
    for (const p of N.pops) {                    // a hinged plate that lies flat in the grass till it pops
      const hinge = new THREE.Group(), y = p.y - 0.95;
      hinge.position.set(p.x, y + 0.08, p.z); hinge.rotation.order = 'YXZ'; hinge.rotation.y = N.facing; hinge.rotation.x = Math.PI / 2;
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.03), flat(0x4b4f55)); stem.position.y = 0.37; hinge.add(stem);
      const orange = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 18), bright(0xff7a1a)), bottle = new THREE.Group(), friend = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 0.02), bright(0x2f7fe0));
      orange.rotation.x = Math.PI / 2; orange.position.y = friend.position.y = bottle.position.y = 0.87;
      bottle.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 10), bright(0xf5f5f0)), Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.11, 8), bright(0xf5f5f0)), {}));
      bottle.children[1].position.y = 0.15;
      hinge.add(orange, bottle, friend); scene.add(hinge);
      box(0.4, 0.1, 0.25, 0x3c4246, p.x, y + 0.05, p.z, N.facing);
      pops.push({ ...p, hinge, shapes: [orange, bottle, friend], up: 0, t: 0, kind: 0 });
      hide(pops.at(-1));
    }
  }
  const F = CLUB.skeet;
  if (F) {
    const s = Math.sin(F.facing), c = Math.cos(F.facing);
    for (const [h, trap, tall] of [[F.high, SKEET.high, 3.9], [F.low, SKEET.low, 2.1]]) {   // the houses, each with its window toward the crossing point
      const y = ground(...h), a = Math.atan2(F.x - h[0], F.z - h[1]);
      box(2.2, tall, 2.2, 0xe9e4d8, h[0], y + tall / 2, h[1], a); box(2.5, 0.14, 2.6, 0x3a4a34, h[0], y + tall + 0.06, h[1], a);
      box(0.9, 0.5, 0.06, 0x1c1c1c, h[0] + Math.sin(a) * 1.11, y + trap, h[1] + Math.cos(a) * 1.11, a);
    }
    F.stations.forEach(([x, z], i) => { const y = ground(x, z), a = Math.atan2(F.x - x, F.z - z); box(1, 0.08, 1, 0xb9b4a8, x, y + 0.02, z, a); const m = board(0.5, 0.5, x, y + 0.07, z, a, (g, w) => { g.fillStyle = '#b9b4a8'; g.fillRect(0, 0, w, w); words(g, `${i + 1}`, w / 2, w / 2, w * 0.8, '#1f2d1c', w); }); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; });
    put(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), 0xf97316, F.x, F.y + 0.55, F.z);   // the stake the clays cross over
    const [bx, bz] = [F.stations[3][0] - s * 3.4, F.stations[3][1] - c * 3.4], by = ground(bx, bz);
    box(2, 0.06, 0.45, 0x8a6a45, bx, by + 0.48, bz, F.facing); for (const u of [-0.8, 0.8]) box(0.08, 0.46, 0.4, 0x6b4f33, bx - c * u, by + 0.23, bz + s * u, F.facing);
  }
  if (props.children.length) { const baked = bakeFlat(props); baked.castShadow = baked.receiveShadow = true; scene.add(baked); }

  // ---- In your hands: a bow, a rifle, a shotgun, built when a game starts and carried before the camera. ----
  const hands = new THREE.Group(); hands.visible = false; scene.add(shown(hands));
  const steel = flat(0x24262a), wood = flat(0x7a4d26), black = flat(0x161616);
  const piece = (w, h, d, m, x, y, z, parent = hands) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); parent.add(q); return q; };
  let slide = null;
  function hold(g, what) {
    hands.clear(); slide = null;
    const X = 0.06, Y = -0.1, tube = (r, len, x, y, z, m = steel) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), m); q.rotation.x = Math.PI / 2; q.position.set(x, y, z); hands.add(q); return q; };
    if (what === 'shotgun') {
      if (g.kind === 'pump') { tube(0.011, 0.75, X, Y, -0.85); tube(0.012, 0.5, X, Y - 0.026, -0.72); slide = shown(tube(0.019, 0.17, X, Y - 0.026, -0.68, wood)); }
      else if (g.kind === 'semi-auto') { tube(0.011, 0.75, X, Y, -0.85); piece(0.036, 0.04, 0.3, black, X, Y - 0.024, -0.66); }
      else { const side = g.kind === 'side-by-side' ? 0.012 : 0, len = side ? 0.55 : 0.75; for (const s of [-1, 1]) tube(0.011, len, X + s * side, Y - 0.008 + (side ? 0 : s * 0.012), -0.475 - len / 2); piece(0.036, 0.03, 0.22, wood, X, Y - 0.04, -0.62); }
      piece(0.034, 0.055, 0.2, g.kind === 'pump' || g.kind === 'semi-auto' ? steel : flat(0xb9bcc0), X, Y - 0.015, -0.4);
      piece(0.032, 0.06, 0.26, g.kind === 'semi-auto' ? black : wood, X, Y - 0.05, -0.18).rotation.x = 0.22;
      piece(0.005, 0.005, 0.005, flat(0xffffff), X, Y + 0.02, -1.22);
    } else if (g.toy) { const q = new THREE.Group(), long = g.grip || g.type === 'auto'; gunShape(q, g.look, g.hue); q.rotation.y = Math.PI; if (long) q.scale.set(0.5, 0.5, 1.25); q.position.set(long ? X : 0.01, long ? Y - 0.015 : -0.12, long ? -0.46 : -0.64); hands.add(shown(q));
    } else if (g.look === 'blowgun') { tube(0.011, 1.5, 0, -0.075, -0.95, black); tube(0.018, 0.05, 0, -0.075, -0.22, wood);
    } else if (g.look === 'crossbow') {
      piece(0.03, 0.035, 0.6, black, X - 0.04, Y, -0.5); piece(0.034, 0.07, 0.2, black, X - 0.04, Y - 0.025, -0.22);
      for (const s of [-1, 1]) piece(0.24, 0.022, 0.03, steel, X - 0.04 + s * 0.12, Y + 0.01, -0.73).rotation.y = -s * 0.28;
      piece(0.006, 0.006, 0.42, wood, X - 0.04, Y + 0.022, -0.72);
    } else if (g.type === 'pistol') {              // held out: the slide or the barrel and cylinder, and the grip
      const six = g.look === 'revolver'; piece(six ? 0.016 : 0.026, 0.024, 0.2, six ? steel : black, 0.01, -0.085, -0.76); if (six) piece(0.036, 0.036, 0.045, steel, 0.01, -0.092, -0.68);
      piece(0.025, 0.08, 0.035, six ? wood : black, 0.01, -0.135, -0.64).rotation.x = -0.3;
    } else if (g.look === 'tommy') { tube(0.01, 0.5, X, Y, -0.78); piece(0.034, 0.05, 0.3, steel, X, Y - 0.015, -0.45); piece(0.022, 0.16, 0.04, steel, X, Y - 0.11, -0.5); piece(0.034, 0.05, 0.24, wood, X, Y - 0.05, -0.2);
    } else if (what === 'rifle') {
      tube(0.01, 0.6, X, Y, -0.85); piece(0.035, 0.045, 0.7, wood, X, Y - 0.03, -0.4); tube(0.02, 0.3, X, Y + 0.05, -0.45, black);
    }
  }
  // Arrows: the one in flight, and those standing in the target or the ground.
  const arrows = [...Array(ENDS + 2)].map(() => { const a = buildArrow(); a.visible = false; scene.add(shown(a)); return a; });
  const tracer = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), bright(0xfff2b0)); tracer.visible = false; scene.add(shown(tracer));

  // ---- The overlay: a scope's picture, a bead or sight pins, drawn on a canvas over the view. ----
  const glassEl = document.createElement('canvas');
  Object.assign(glassEl.style, { position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', display: 'none' });
  panel.before(glassEl);                         // over the view, under the words
  const shout = document.createElement('div');
  Object.assign(shout.style, { position: 'fixed', left: '50%', top: '68%', transform: 'translateX(-50%)', color: '#fff', font: '700 17px system-ui, sans-serif', textShadow: '0 0 4px #000', display: 'none', whiteSpace: 'nowrap', zIndex: 5 });
  document.body.append(shout);
  let G = null;                                  // the game going on
  const say = (text, color = '#fff', t = 2) => { shout.textContent = text; shout.style.color = color; shout.style.display = 'block'; G.sayT = t; };
  const best = () => (state.club ??= { long: {}, archery: 0, pops: 0, skeet: {}, plates: {} });
  const rifles = () => longGuns(state, RIFLES, !G.field), guns = () => longGuns(state, SHOTGUNS, !G.field);   // the club lends one of each; anywhere else, your own
  const bows = () => { const own = slingsOwned().filter(k => SLINGS[k].type === 'bow'); return own.length ? own : ['sage']; };   // the club lends its Sage to anyone without a bow
  // Drawing the overlay again: only when something on it has changed.
  let drawn = '';
  function overlay(kind, data = '') {
    const w = innerWidth, h = innerHeight, sig = `${kind}|${w}|${h}|${data}`;
    if (sig === drawn) return;
    drawn = sig;
    glassEl.width = w; glassEl.height = h;
    const g = glassEl.getContext('2d'), x = w / 2, y = h / 2, line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
    if (kind === 'scope') {
      const r = Math.min(w, h) * 0.47;
      g.fillStyle = '#07090a'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
      const edge = g.createRadialGradient(x, y, r * 0.9, x, y, r); edge.addColorStop(0, 'rgba(0,0,0,0)'); edge.addColorStop(1, 'rgba(0,0,0,.9)'); g.fillStyle = edge; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.9)'; g.lineWidth = 1.3; line(x - r, y, x + r, y); line(x, y - r, x, y + r);
      g.lineWidth = 4; line(x - r, y, x - r * 0.45, y); line(x + r, y, x + r * 0.45, y); line(x, y - r, x, y - r * 0.6);
      marks(g, x, y, '#0b0b0b', r);
    } else if (kind === 'bead') {
      const ring = (r, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
      ring(+data, 'rgba(0,0,0,.35)', 4); ring(+data, 'rgba(255,255,255,.8)', 1.6); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill();
    } else {
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 24, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, 24, 0, 7); g.stroke();
      g.fillStyle = '#7CFF6B'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
      marks(g, x, y, '#fff', h / 2);
    }
  }
  // The holdover marks under the middle, each with its distance, where there is room for it.
  function marks(g, x, y, color, r) {
    const per = innerHeight / 2 / Math.tan(camera.getEffectiveFOV() * Math.PI / 360);
    let at = 9;
    g.font = '700 12px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
    for (const [dist, up] of G.holds) {
      const dy = Math.tan(up) * per;
      if (dy < at || dy > r) continue;
      at = dy + 12;
      g.strokeStyle = color; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 9, y + dy); g.lineTo(x + 9, y + dy); g.stroke();
      g.strokeStyle = color === '#fff' ? '#000' : 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.strokeText(`${US.yd(dist)}`, x + 14, y + dy); g.fillStyle = color; g.fillText(`${US.yd(dist)}`, x + 14, y + dy);
    }
  }

  // ---- Starting and ending a game ----
  const face = (x, z, tx, ty, tz) => ({ yaw: Math.atan2(tx - x, tz - z), pitch: Math.atan2(ty - world.height(x, z) - EYE, Math.hypot(tx - x, tz - z)) });
  function start(kind, round = 12) {
    const R = kind === 'long' ? CLUB.long : kind === 'skeet' ? null : CLUB.near, pos = R ? R.mat : F.stations[ROUNDS[round][0][0] - 1];
    G = { kind, round, facing: (kind === 'long' ? CLUB.long : kind === 'skeet' ? F : CLUB.near).facing, pos: [...pos], yaw: 0, pitch: 0, shots: [], draw: 0, full: 0, armed: false, cocked: true, cockT: 0, t: Math.random() * 9, still: 0, was: true, wasB: true, wasZ: true, kick: 0, sayT: 0, score: 0, wait: 0, over: false, zoom: 0, holds: [], wind: windAt(...pos) };
    camera.updateProjectionMatrix();
    standAt(...pos, 0);
    if (kind === 'long') {
      const seen = gongs.filter(g => g.dist < CULL.reach * 0.94);
      Object.assign(G, { left: LONG_SHOTS, hit: {}, seen }, face(...pos, gongs[0].x, gongs[0].y, gongs[0].z));
      if (seen.length < gongs.length) toast(`It is too thick to see past ${US.yd(seen.at(-1)?.dist ?? 0)} yards just now${state.settings.view === 'far' ? '' : ' (Settings › View distance helps)'}.`, 4);
      useRifle();
    } else if (kind === 'archery') { Object.assign(G, { left: ENDS, arrows: [] }, face(...pos, butts[0].x, butts[0].y, butts[0].z)); useBow(inUse(bows(), slingId())); arrows.forEach(a => { a.visible = false; }); }
    else if (kind === 'pops') {
      Object.assign(G, { left: Infinity, clock: POP_TIME, ready: 2.5, next: 0, streak: 0, hits: 0 }, face(...pos, pops[3].x, pops[3].y, pops[3].z));
      useSling();
    } else {
      const id = inUse(guns(), locker(state).shotgun);
      Object.assign(G, { order: ROUNDS[round], turn: 0, clays: [], results: [], gun: SHOTGUNS[id], shells: 0, gap: 0 });
      hold(G.gun, 'shotgun'); toStation();
    }
    glassEl.style.display = 'block'; drawn = '';
    bar.style.display = kind === 'archery' || kind === 'pops' ? 'block' : 'none';
    mouse.take();
  }
  // Your own rifle or shotgun where you stand at (x, z), up along the way you were looking: nothing is set up and nothing turns you. What
  // there is to hit is what is really out there: the brass (brass.js), the club's steel, and things(), what activities.js has standing about.
  // Nothing is paid and it goes on until you lower it. A shotgun's clays come off a trap you put down with L2.
  function startField(kind, { x, z, yaw, pitch }) {
    G = { kind, field: true, facing: yaw, pos: [x, z], yaw, pitch, shots: [], draw: 0, full: 0, armed: false, cocked: true, cockT: 0, t: Math.random() * 9, still: 0, was: true, wasB: true, wasZ: true, wasW: true, kick: 0, sayT: 0, score: 0, wait: 0, over: false, zoom: 0, holds: [], wind: windAt(x, z), seen: [], lookT: 0 };
    standAt(x, z, G.yaw);
    if (kind === 'steel') { Object.assign(G, { left: Infinity, rung: 0 }); useRifle(); }
    else { Object.assign(G, { trap: null, clays: [], results: [], gun: SHOTGUNS[inUse(guns(), locker(state).shotgun)], shells: 2, gap: 0, run: 0 }); hold(G.gun, 'shotgun'); }
    glassEl.style.display = 'block'; drawn = ''; bar.style.display = 'none';
    mouse.take();
  }
  // Everything standing that a shot can ring or knock over: [{ x, y, z, r, name, hit(shot) }]. hit does it and returns what to say.
  const rungHere = () => ((best().brass ??= {})[MAP_ID] ??= []);
  function targets() {
    const hard = (s, r) => Math.min(1.5, Math.hypot(s.vx, s.vz) / 300 + 0.25) * (0.32 / r), at = (p, s) => { const [x, z] = s.from ?? G.pos; return Math.hypot(p.x - x, p.z - z); };
    const heard = (p, s) => { const d = at(p, s), B = best(); sound.gong(d / 343); did('shooting'); if (s.g?.round) skill('long'); if (d > (B.farthest ?? 0)) B.farthest = Math.round(d); return d; };
    return [...BRASS.map(b => ({ x: b.x, y: b.y, z: b.z, r: b.r, name: 'brass', hit(s) {
      const d = heard(b, s), got = rungHere(), first = !got.includes(b.i);
      brass.ring(b, hard(s, b.r));
      if (first) { got.push(b.i); save(); }
      return `Rang the brass at ${US.yd(d)} yards!${first ? ` ${got.length} of ${BRASS.length} on this island` : ''}`;
    } })), ...gongs.map(g => ({ x: g.x, y: g.y, z: g.z, r: g.r, name: 'plate', hit(s) { g.v = 2.2 * hard(s, g.r); return `Hit the plate at ${US.yd(heard(g, s))} yards!`; } })), ...things()];
  }
  const FIELD_MARKS = [50, 100, 150, 200, 250, 300, 400].map(y => y * 0.9144);   // round yards: nothing out there has its distance on a board
  const holdsFor = (g, zero, list) => list.filter(d => d !== zero).map(d => [d, holdover(g, zero, d)]);
  function useRifle(next = false) {
    const L = locker(state), list = rifles();
    if (next) L.rifle = list[(list.indexOf(inUse(list, L.rifle)) + 1) % list.length];
    G.id = inUse(list, L.rifle); G.gun = { ...RIFLES[G.id], type: 'rifle' };
    G.holds = holdsFor(G.gun, G.gun.zero, G.field ? FIELD_MARKS : G.seen.map(g => g.dist)); G.cocked = true; G.cockT = 0; hold(G.gun, 'rifle'); drawn = '';
  }
  function useBow(id) { G.id = id; G.gun = SLINGS[id]; G.zero = 18; G.holds = holdsFor(G.gun, 18, [30, 45]); hands.clear(); drawn = ''; }
  function useSling() {
    G.id = slingId(); G.gun = sling(); G.zero = 15; G.holds = holdsFor(G.gun, 15, [22, 29, 34]);
    Object.assign(G, { draw: 0, full: 0, armed: false, cocked: reloads(G.gun), cockT: 0 }); hold(isGun(G.gun) ? G.gun : {}, isGun(G.gun) ? 'rifle' : ''); drawn = '';
  }
  function stop() {
    if (!G) return;
    const field = G.field;
    if (field) standAt(...G.pos, G.yaw);         // back walking the way you were looking
    G = null;
    trap.visible = false;
    hands.visible = bow.group.visible = tracer.visible = false;
    glassEl.style.display = shout.style.display = bar.style.display = 'none';
    arrows.forEach(a => { a.visible = false; }); clays.forEach(c => { c.visible = false; }); bits.count = 0; bitList.length = 0;
    for (const p of pops) { p.up = 0; p.want = 0; p.hinge.rotation.x = Math.PI / 2; hide(p); }
    camera.fov = 58; camera.frame = 0; camera.updateProjectionMatrix();
    if (!field) mouse.free();                    // on foot the mouse goes on looking round
  }
  // A game over: its caps (first time, a better best) and what it says.
  function finish(text, isBest, first, bonus = 0) {
    const pay = (first ? 4 : isBest ? 3 : 0) + bonus;
    stop(); end();
    if (pay) earn(pay, text); else toast(text, 6);
    save();
  }

  // ---- Clays ----
  const clayGeo = new THREE.CylinderGeometry(0.075, 0.1, 0.05, 14);   // near twice the size of a real one, to be seen at 30 m on a screen
  const clays = [0, 1].map(() => { const m = new THREE.Mesh(clayGeo, bright(0xff6a13)); m.visible = false; scene.add(shown(m)); return m; });
  const BITS = 40, bits = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.045), bright(0xff6a13), BITS), bitList = [];
  bits.count = 0; bits.frustumCulled = false; scene.add(bits);
  const one = new THREE.Object3D();
  function burst(x, y, z, vx, vy, vz) {
    for (let i = 0; i < 20; i++) { const a = Math.random() * 6.28, b = Math.random() * 2 - 1, v = 1 + Math.random() * 5; bitList.push([x, y, z, vx * 0.6 + Math.cos(a) * v, vy * 0.5 + b * 4, vz * 0.6 + Math.sin(a) * v, 1.3]); }
    if (bitList.length > BITS) bitList.splice(0, bitList.length - BITS);
  }
  function bitFrame(dt) {
    let n = 0;
    for (const b of bitList) { b[4] -= 9.81 * dt; for (let k = 0; k < 3; k++) b[k] += b[k + 3] * dt; b[6] -= dt; }
    for (let i = bitList.length; i--;) if (bitList[i][6] <= 0) bitList.splice(i, 1);
    for (const b of bitList) { one.position.set(b[0], b[1], b[2]); one.rotation.set(b[6] * 9, b[6] * 7, 0); one.scale.setScalar(Math.min(1, b[6] * 2)); one.updateMatrix(); bits.setMatrixAt(n++, one.matrix); }
    bits.count = n; bits.instanceMatrix.needsUpdate = true;
  }
  // To the station for the turn, gun up where that clay is best met: a third of the way out from its house.
  function toStation() {
    const [n, order] = G.order[G.turn], [x, z] = F.stations[n - 1], h = order[0] === 'H' ? F.high : F.low;
    if (n !== G.at) { G.at = n; G.pos = [x, z]; standAt(x, z, 0); }
    const k = n === 8 ? 0.25 : 0.42, tx = h[0] + (F.x - h[0]) * k, tz = h[1] + (F.z - h[1]) * k;
    Object.assign(G, face(x, z, tx, F.y + 3.6, tz), { clays: [], shells: order.length, ready: false, wait: 0 });
  }

  // ---- Every frame ----
  // Whatever you are at, riding included: plates rung go on swinging, and the brass glints.
  function tick(dt) {
    dt = Math.min(dt, 0.05);
    for (const g of gongs) if (g.v || Math.abs(g.swing) > 0.001) { g.v += (-g.swing * 22 - g.v * 1.1) * dt; g.swing += g.v * dt; g.frame.rotation.x = g.swing; if (Math.abs(g.v) + Math.abs(g.swing) < 0.004) g.v = g.swing = 0; }
    brass.frame(dt);
  }
  function frame(realDt, aim) {
    if (!G) return;
    const dt = Math.min(realDt, 0.05), kind = G.kind;
    G.t += dt;
    if ((G.sayT -= realDt) <= 0) shout.style.display = 'none';
    bitFrame(dt);

    // Aim: slower through a scope, quicker for clays; the mouse the same.
    const scoped = kind === 'long' || kind === 'steel', clay = kind === 'skeet' || kind === 'clays', glasses = G.field ? [18, 7, 3.6] : [7, 3.6], fovWant = scoped ? glasses[G.zoom] : clay ? 58 : 42 - 14 * (G.drawn ?? 0);
    const rate = clay ? 1.55 : 0.35 * (scoped ? camera.fov / 14 * (G.field ? 1.5 : 1) : 1.4), m = mouse.move(), px = 0.0011 * Math.min(1.6, camera.fov / 30);
    G.yaw -= aim.x * rate * dt + m[0] * px;
    G.pitch = Math.max(G.field ? -1.1 : -0.3, Math.min(clay ? 1.25 : G.field ? 1 : 0.35, G.pitch + aim.y * rate * 0.75 * dt - m[1] * px));
    G.still = Math.hypot(aim.x, aim.y) > 0.05 || Math.hypot(...m) > 1.5 ? 0 : G.still + dt;
    const frame = scoped ? Math.min(1, innerWidth / innerHeight) : 0; if (frame !== camera.frame) { camera.frame = frame; camera.updateProjectionMatrix(); }   // the scope's circle on a tall screen (upright.js)
    if (Math.abs(camera.fov - fovWant) > 0.03) { camera.fov += (fovWant - camera.fov) * Math.min(1, dt * 9); camera.updateProjectionMatrix(); }
    const pull = !!(aim.held || aim.r2 || mouse.held() || (!clay && (aim.ry || 0) > 0.5)), press = pull && !G.was, loose = !pull && G.was;
    const swap = aim.b && !G.wasB, zoom = aim.style && !G.wasZ;
    G.was = pull; G.wasB = aim.b; G.wasZ = aim.style;
    if (G.field) {
      const w = !!(aim.r1 || aim.put);
      if (w && !G.wasW && scoped) warpSwitch();
      G.wasW = w; G.facing = G.yaw;
    }

    let words = '';
    if (clay) words = skeetFrame(dt, press, swap, zoom);
    else {
      const live = G.shots.some(s => !s.done), type = G.gun.type;
      if (swap && !live && !G.armed && !(G.cockT > 0)) {
        if (scoped && rifles().length > 1) { useRifle(true); say(G.gun.name, '#facc15'); }
        if (kind === 'archery' && bows().length > 1) { const l = bows(); useBow(l[(l.indexOf(G.id) + 1) % l.length]); pickSling(G.id); say(G.gun.name, '#facc15'); }
        if (kind === 'pops' && slingsOwned().length > 1) { const l = slingsOwned(); pickSling(l[(l.indexOf(G.id) + 1) % l.length]); useSling(); say(G.gun.name, '#facc15'); }
      }
      if (zoom && scoped) G.zoom = (G.zoom + 1) % glasses.length;
      const ready = G.left > 0 && !G.over && (!live || kind === 'pops') && !(G.ready > 0);
      const { fire, drawn: d } = trigger(G.gun, G, { pull, press, loose, ready }, dt, sound);
      G.drawn = d;
      // The crosshair wanders, less once you hold still: half as much after a second.
      const amp = (scoped ? G.gun.sway * (1.5 - Math.min(1, G.still) * 0.95) : drift(G.gun, G, d)) * steadiness();
      const yaw = G.yaw + amp * (Math.sin(G.t * 1.7) * 0.7 + Math.sin(G.t * 2.9 + 1.3) * 0.3), pitch = G.pitch + amp * (Math.sin(G.t * 1.3 + 0.7) * 0.7 + Math.sin(G.t * 3.3) * 0.3);
      if (fire != null) shoot(yaw, pitch, fire);
      flight(dt);
      const there = G.shots.find(s => s.warp && s.done);
      if (there) { const yaw = G.yaw; G.shots = []; landed(there, yaw, G.pitch); return; }   // you are where it struck, on foot
      look(yaw, pitch);
      overlay(scoped ? 'scope' : 'pins', `${camera.fov.toFixed(1)}|${G.id}`);
      hands.userData.mine = scoped;                        // through the scope you don't see it; your friends do
      hands.visible = !scoped && type !== 'bow' && type !== 'sling';
      bow.group.visible = type === 'bow'; if (type === 'bow') bow.set(camera, d, !G.shots.some(s => !s.done) && G.left > 0);
      fill.style.width = `${d * 100}%`;
      words = kind === 'long' ? longWords(dt, live) : kind === 'steel' ? steelWords(dt) : kind === 'archery' ? archeryWords(dt, live) : popFrame(dt, live);
    }
    G && (panel.textContent = words);
  }
  function look(yaw, pitch) {
    G.kick = Math.max(0, G.kick - G.kick * 0.12 - 0.0002);
    const [x, z] = G.pos, y = world.height(x, z) + EYE, p = pitch + G.kick, c = Math.cos(p);
    camera.position.set(x, y, z); camera.lookAt(x + Math.sin(yaw) * c * 10, y + Math.sin(p) * 10, z + Math.cos(yaw) * c * 10);
    hands.position.copy(camera.position); hands.quaternion.copy(camera.quaternion);
    if (slide) slide.position.z = -0.68 + (G.gap > 0 ? Math.sin(Math.min(1, G.gap / G.gun.second) * Math.PI) * 0.13 : 0);
  }
  function shoot(yaw, pitch, power) {
    const g = G.gun, [x, z] = G.pos, r = (g.scatter ?? 0) * Math.sqrt(Math.random()), a = Math.random() * 6.283;
    G.left--;
    if (g.type === 'rifle') { sound.rifle(g.kick ?? 1); G.cocked = false; G.cockT = g.bolt; G.kick = 0.0035 * (g.kick ?? 1); if (g.action === 'lever') sound.lever(); else if (g.action !== 'semi') sound.bolt(g.bolt * 0.35); }
    else { shotSound(g, sound); if (g.type !== 'sling' && g.type !== 'bow') { G.cocked = false; if (reloads(g)) G.cockT = g.cock; } }
    const s = launch('stone', x, world.height(x, z) + EYE, z, yaw + r * Math.cos(a), sightIn(pitch + r * Math.sin(a), g, g.zero ?? G.zero), power, g, { wind: G.wind });
    G.shots.push(Object.assign(s, { drawn: power, near: null, from: [x, z], warp: !!G.field && warping() }));
    if (G.field) G.seen = targets();
  }
  // Shots in the air, stepped finely enough that a bullet can't jump a trunk or a plate.
  function flight(dt) {
    const R = G, scope = G.kind === 'long' || G.kind === 'steel', right = (o, s) => -(s.x - o.x) * Math.cos(R.facing) + (s.z - o.z) * Math.sin(R.facing);
    for (const s of G.shots) {
      if (s.done) continue;
      const n = Math.max(2, Math.ceil(Math.hypot(s.vx, s.vy, s.vz) * dt / 0.4));
      for (let k = 0; k < n && !s.done; k++) {
        const a = [s.x, s.y, s.z];
        step(s, dt / n, world);
        const b = [s.x, s.y, s.z];
        if (G.field) {
          if (s.warp && s.hitTree) { s.done = 'tree'; break; }
          const said = dared(s, a, b);
          if (said) { s.done = 'hit'; say(said, '#4ade80', 2.5); break; }
        }
        const list = scope ? G.seen : G.kind === 'archery' ? butts : pops.filter(p => p.up > 0.6);
        for (const o of list) {
          const c = [o.x, o.y, o.z], dist = passBy(a, b, c);
          if (Math.hypot(b[0] - c[0], b[2] - c[2]) < 6 && (!s.near || dist < s.near[0])) s.near = [dist, o, s.y - o.y, right(o, s)];
          if (scope ? dist < o.r : G.kind === 'pops' ? dist < POP_R[o.kind] : false) { s.done = 'hit'; (scope ? ring : popped)(o, s); break; }
          if (G.kind === 'archery') {            // through the plane of the face: where on it
            const s0 = (a[0] - o.x) * Math.sin(R.facing) + (a[2] - o.z) * Math.cos(R.facing), s1 = (b[0] - o.x) * Math.sin(R.facing) + (b[2] - o.z) * Math.cos(R.facing);
            if (s0 < 0 && s1 >= 0) {
              const t = -s0 / (s1 - s0), y = a[1] + (b[1] - a[1]) * t, off = Math.hypot(y - o.y, passBy(a, b, [o.x, y, o.z]));
              if (off <= o.r + 0.12) { Object.assign(s, { x: a[0] + (b[0] - a[0]) * t, y, z: a[2] + (b[2] - a[2]) * t, done: 'hit' }); stuck(o, s, off); break; }
            }
          }
        }
      }
      if (!isArrow(G.gun)) { tracer.visible = !s.done && !scope; tracer.position.set(s.x, s.y, s.z); }
      if (isArrow(G.gun) || s.arrow) {
        s.arrow ??= arrows[G.n = ((G.n ?? -1) + 1) % arrows.length];
        s.arrow.visible = s.done !== 'gone'; aimArrow(s.arrow, s);
      }
      if (s.done && s.done !== 'hit') missed(s);
    }
    if ((G.kind === 'pops' || G.field) && G.shots.length > 6) G.shots.splice(0, G.shots.length - 6);
  }
  function missed(s) {
    if (G.kind === 'pops') { G.streak = 0; return; }
    if (G.field && (s.warp || !s.near || s.near[0] > 6)) return;   // shot at nothing in particular
    if (!s.near || s.near[0] > 6) { say(s.drawn < 0.95 ? 'Short: draw it all the way back' : 'Way off', '#fca5a5'); return; }
    const [, o, up, side] = s.near, parts = [Math.abs(up) > 0.04 && `${US.gap(up)} ${up > 0 ? 'high' : 'low'}`, Math.abs(side) > 0.04 && `${US.gap(side)} ${side > 0 ? 'right' : 'left'}`].filter(Boolean);
    say(`Missed the ${US.yd(o.dist ?? Math.hypot(o.x - G.pos[0], o.z - G.pos[1]))} yd ${o.name ? o.name : G.kind === 'archery' ? 'butt' : 'plate'}: ${parts.join(', ') || 'just off the edge'}`, '#fca5a5', 3.5);
  }
  const windWords = () => { const w = G.wind, a = G.facing, v = Math.hypot(...w), side = -w[0] * Math.cos(a) + w[1] * Math.sin(a); return v < 0.4 ? 'no wind' : `wind ${US.mph(v)} mph${Math.abs(side) > 0.3 ? `, pushing ${side > 0 ? 'right' : 'left'} ${US.mph(Math.abs(side))}` : ''}`; };
  const change = (n, thing) => n > 1 ? ` · ${touching() ? 'Change' : '△ or 2'}: ${thing}` : '';

  // The long range: ten rounds, a plate worth its distance, half when hit again. The ring comes back at the speed of sound.
  function ring(o, s) {
    if (G.field) { G.rung++; s.said = o.hit(s, 1 / 6); say(s.said, '#4ade80', 2.5); return; }
    skill('long');
    const again = G.hit[o.dist], pts = plateScore(o.dist, again);
    G.hit[o.dist] = (again ?? 0) + 1; G.score += pts; o.v = 2.2 * Math.min(1.5, Math.hypot(s.vx, s.vz) / 300) * (0.32 / o.r);
    sound.gong(o.dist / 343); did('shooting');
    const far = best(); if (o.dist > (far.farthest ?? 0)) { far.farthest = o.dist; }
    say(`Hit at ${US.yd(o.dist)} yards! +${pts}`, '#4ade80', 2.5);
  }
  // What the crosshair is near and how far off it is, looked up a few times a second.
  function ahead(dt) {
    if ((G.lookT -= dt) > 0) return G.ahead;
    G.lookT = 0.15;
    const [x, z] = G.pos, ey = world.height(x, z) + EYE, wide = camera.fov * Math.PI / 180 * 0.3;
    let by = null, off = wide;
    for (const o of targets()) {
      const d = Math.hypot(o.x - x, o.z - z), turn = Math.atan2(o.x - x, o.z - z) - G.yaw, a = Math.hypot(Math.atan2(Math.sin(turn), Math.cos(turn)), Math.atan2(o.y - ey, d) - G.pitch);
      if (a < off && d > 2 && d < CULL.reach * 0.94 && inSight(x, z, o)) { off = a; by = { name: o.name, d }; }
    }
    return G.ahead = by;
  }
  const steelWords = dt => { const o = ahead(dt); return `${G.gun.name}, ${G.gun.round}, on at ${US.yd(G.gun.zero)} yd${G.cockT > 0 && G.gun.action !== 'semi' ? ` · ${{ lever: 'working the lever', single: 'loading' }[G.gun.action] ?? 'working the bolt'}` : ''} · ${windWords()}\n${warping() ? '🌀 Teleport: you go where it hits · ' : ''}${o ? `${o.name[0].toUpperCase()}${o.name.slice(1)}, ${US.yd(o.d)} yd` : `Brass rung here ${rungHere().length} of ${BRASS.length}`}${change(rifles().length, 'the other rifle')}`; };
  function longWords(dt, live) {
    if (!G.over && !live && G.left <= 0) { G.over = true; G.wait = 0; }
    if (G.over && (G.wait += dt) > 1.6) {
      const B = best(), was = B.long[G.id], all = G.seen.length === gongs.length && gongs.every(g => G.hit[g.dist]), name = G.gun.name, hits = Object.values(G.hit).reduce((a, b) => a + b, 0), clean = all && !B.plates[CLUB.shop.name];
      if (clean) B.plates[CLUB.shop.name] = true;
      B.long[G.id] = Math.max(was ?? 0, G.score);
      finish(`Long range with the ${name}: ${G.score} points, ${hits} of ${LONG_SHOTS} on steel.${all ? ' Every plate rung!' : ''}${was == null ? '' : G.score > was ? ' A new best.' : ` Your best is ${was}.`}`, G.score > (was ?? 0), was == null && hits > 0, clean ? 8 : 0);
      return '';
    }
    return `Long range · ${G.score} points · rounds left ${G.left} · ${windWords()}\n${G.gun.name}, ${G.gun.round}, on at ${US.yd(G.gun.zero)} yd${G.cockT > 0 && G.gun.action !== 'semi' ? ` · ${{ lever: 'working the lever', single: 'loading' }[G.gun.action] ?? 'working the bolt'}` : ''} · ${G.seen.map(g => `${US.yd(g.dist)}${G.hit[g.dist] ? ' ●' : ' ○'}`).join('  ')}${change(rifles().length, 'the other rifle')}`;
  }
  // Archery: nine arrows at whichever butt you like, ten in the gold; a farther butt's face is bigger, and an arrow there scores more.
  function stuck(o, s, off) {
    const ring10 = ringScore(off, o.r), pts = ring10 + (ring10 ? { 18: 0, 30: 2, 45: 4 }[o.dist] : 0);
    G.score += pts; sound.thunk();
    if (ring10) { did('shooting'); skill('bow'); }
    say(ring10 === 10 ? `Gold at ${US.yd(o.dist)} yards! +${pts}` : ring10 ? `${ring10} at ${US.yd(o.dist)} yards · +${pts}` : 'In the straw, off the face', ring10 >= 9 ? '#facc15' : ring10 ? '#4ade80' : '#fca5a5', 2.5);
  }
  function archeryWords(dt, live) {
    if (!G.over && !live && G.left <= 0) { G.over = true; G.wait = 0; }
    if (G.over && (G.wait += dt) > 2.2) {
      const B = best(), was = B.archery;
      B.archery = Math.max(was, G.score);
      finish(`Archery: ${G.score} points with ${ENDS} arrows.${!was ? '' : G.score > was ? ' A new best.' : ` Your best is ${was}.`}`, G.score > was, !was && G.score > 0, G.score >= 90 && was < 90 ? 6 : 0);
      return '';
    }
    return `Archery · ${G.score} points · arrows left ${G.left} · ${windWords()}\n${G.gun.name}${bows()[0] === 'sage' && !slingsOwned().includes('sage') ? ' (the club\'s)' : ''} · 10 in the gold, 2 more at ${US.yd(30)} yards, 4 more at ${US.yd(45)}${change(bows().length, 'the other bow')}`;
  }
  // Pop-ups: plates spring up out of the grass for a moment, quicker as the clock runs down. Orange 10, the white bottle 25, blue is a friend.
  function popped(p) {
    const pts = [10, 25, -15][p.kind];
    G.score = Math.max(0, G.score + pts); p.want = 0; p.t = 0;
    if (p.kind === 2) { G.streak = 0; sound.clank(); say('That was a friend! -15', '#fca5a5', 1.4); return; }
    G.streak++; G.hits++; did('shooting');
    const extra = G.streak >= 3 ? 5 : 0; G.score += extra;
    if (p.kind === 1) sound.clay(); else sound.gong();
    say(`+${pts + extra}${extra ? ` · ${G.streak} in a row` : ''}`, '#4ade80', 1);
  }
  function popFrame(dt, live) {
    if (G.ready > 0) { G.ready -= dt; if (G.ready <= 0) { sound.go(); say('Go!', '#facc15', 1); } } else if (!G.over) {
      G.clock -= dt;
      const quick = 1 - G.clock / POP_TIME;
      if ((G.next -= dt) <= 0 && G.clock > 1) {
        const down = pops.filter(p => !p.want && p.up < 0.05), p = down[Math.floor(Math.random() * down.length)];
        if (p) { const r = Math.random(); p.kind = r < 0.62 ? 0 : r < 0.82 ? 1 : 2; p.shapes.forEach((q, i) => { q.visible = i === p.kind; }); p.want = 1; p.t = 4.2 - 1.7 * quick; sound.clack?.(0.7); }
        G.next = 1.9 - 0.8 * quick;
      }
      if (G.clock <= 0) { G.over = true; G.wait = 0; for (const p of pops) p.want = 0; }
    }
    for (const p of pops) { if (p.want && (p.t -= dt) <= 0) p.want = 0; const to = p.want ? 1 : 0; if (p.up !== to) { p.up += Math.sign(to - p.up) * Math.min(Math.abs(to - p.up), dt * 7); p.hinge.rotation.x = (1 - p.up) * Math.PI / 2; if (!p.up) hide(p); } }
    if (G.over && !live && (G.wait += dt) > 1.2) {
      const B = best(), was = B.pops;
      B.pops = Math.max(was, G.score);
      finish(`Pop-up targets: ${G.score} points, ${G.hits} down in ${POP_TIME} s.${!was ? '' : G.score > was ? ' A new best.' : ` Your best is ${was}.`}`, G.score > was, !was && G.score > 0);
      return '';
    }
    return `Pop-ups · ${Math.max(0, Math.ceil(G.clock))} s · ${G.score} points${G.ready > 0 ? ' · get ready' : ''}\n${G.gun.name}${G.gun.type === 'lever' ? (G.cocked ? ' · cocked' : ' · work the lever') : G.gun.type === 'crossbow' ? (G.cocked ? ' · spanned' : ' · span it') : ''} · orange 10, bottle 25, blue is a friend${change(slingsOwned().length, 'another')}`;
  }
  // Skeet: press to pull, swing past the clay, press to shoot. A pattern has a width and takes a moment to get there, so shoot in front.
  function skeetFrame(dt, press, swap, call) {
    const open = G.kind === 'clays';
    if (swap && guns().length > 1 && !G.clays.length) { const l = guns(), L = locker(state); L.shotgun = l[(l.findIndex(k => SHOTGUNS[k] === G.gun) + 1) % l.length]; G.gun = SHOTGUNS[L.shotgun]; hold(G.gun, 'shotgun'); say(G.gun.name, '#facc15'); }
    const [n, order] = open ? [0, 'H'] : G.order[G.turn] ?? G.order.at(-1), over = !open && G.turn >= G.order.length;
    if (G.gap > 0) G.gap -= dt;
    const flying = G.clays.some(c => !c.out), sway = 0.0025 * steadiness(), yaw = G.yaw + Math.sin(G.t * 1.6) * sway, pitch = G.pitch + Math.sin(G.t * 1.1 + 1) * sway;
    if (open && !G.clays.length && G.shells < 2 && !(G.gap > 0)) G.shells = 2;       // loaded again, with nothing in the air
    if (open && call && !G.clays.length && !G.trap) {     // the trap goes down out in front of you, only when you ask for it
      const at = setUpTrap(...G.pos, G.yaw);
      if (!at || Math.cos(at.facing - G.yaw) < 0.5) say('No open sky that way for clays', '#fca5a5', 2);
      else { G.trap = at; trap.visible = true; trap.position.set(at.x, at.y, at.z); trap.rotation.y = at.facing; }
    }
    if (open ? (call && G.trap && !G.clays.length) || press : press && !over) {
      if (!G.clays.length && (!open || call)) {
        // Anywhere: one at a time, any way within 20 degrees of straight out, now and then a pair, one to each side.
        const w = (Math.random() - 0.5) * 0.7, up = () => 3.6 + Math.random() * 2.4;
        G.clays = open ? Math.random() < 0.2 ? [fieldClay(G.trap, -0.2 - Math.random() * 0.15, up(), 0.12), fieldClay(G.trap, 0.2 + Math.random() * 0.15, up(), 0.12)] : [fieldClay(G.trap, w, up(), 0.12)] : [...order].map(h => throwClay(h, 0.12));
        if (open) G.shells = 2;
        sound.trap();
      }
      else if (press && (flying || open) && G.shells > 0 && !(G.gap > 0)) {
        G.shells--; G.gap = G.gun.second; G.kick = 0.03; sound.shotgun(); if (G.gun.kind === 'pump') sound.bolt(0.12);
        G.shots.push(Object.assign(shell(...G.pos, yaw, pitch), { calm: !flying }));
        if (open) { peppered(yaw, pitch); if (!G.shells) G.gap = Math.max(G.gap, 0.8); }
      }
    }
    for (const [kind, s, c, off, along] of stepSkeet(G.clays, G.shots, G.gun, dt)) {
      if (kind === 'miss') { if (!s.calm) behind(s); continue; }
      G.score++; did('shooting'); skill('skeet'); sound.clay(along / 343);
      burst(...clayAt(c), c.ux * CLAY.speed, 0, c.uz * CLAY.speed); say(off < 0.2 ? 'Smoked it!' : 'Dead!', '#4ade80', 1.2);
    }
    G.shots = G.shots.filter(s => !s.done);
    clays.forEach((m, i) => { const c = G.clays[i]; m.visible = !!c && !c.out && !(c.delay > 0); if (m.visible) { m.position.set(...clayAt(c)); m.rotation.y = c.s * 3; } });
    // Both gone: on to the next.
    if (G.clays.length && G.clays.every(c => c.out) && !G.shots.length && (G.wait += dt) > 0.9) {
      for (const c of G.clays) { const hit = c.out === 'hit'; G.results.push(hit); if (open) { G.run = hit ? G.run + 1 : 0; if (G.run > (best().run ?? 0)) best().run = G.run; } }
      G.turn++; G.clays = []; G.wait = 0;
      if (!open && G.turn < G.order.length) toStation();
    }
    if (over && (G.wait += dt) > 0.6) {
      const B = best(), was = B.skeet[G.round], total = G.round, straight = G.score === total;
      B.skeet[G.round] = Math.max(was ?? 0, G.score);
      finish(`Skeet: ${G.score}/${total}${straight ? ', straight! Not a clay left.' : `, ${CLASSES.find(([k]) => G.score * 25 / total >= k)[1]}.`}${was == null ? '' : G.score > was ? ' A new best.' : ` Your best is ${was}.`}`, G.score > (was ?? 0), was == null, straight && was !== total ? (total === 25 ? 20 : 8) : 0);
      return '';
    }
    look(yaw, pitch);
    hands.visible = true;
    const per = innerHeight / 2 / Math.tan(camera.getEffectiveFOV() * Math.PI / 360);
    overlay('bead', (patternAt(G.gun, 20) / 20 * per).toFixed(0));       // the ring is the pattern at 20 m
    if (open) return `${G.results.length ? `Clays · ${G.score} of ${G.results.length} broken · ${G.run} in a row, best ${best().run ?? 0}\n` : ''}${G.results.slice(-20).map(h => h ? '●' : '✕').join('')}\n${G.gun.name}${change(guns().length, 'the other gun')}`;
    const pairs = { H: 'high house', L: 'low house', HL: 'pair, high first', LH: 'pair, low first' }[order];
    const row = [...Array(G.round)].map((_, i) => i < G.results.length ? (G.results[i] ? '●' : '✕') : '○').join('');
    return `Skeet · station ${n}: ${pairs} · ${G.score}/${G.results.length}\n${row}\n${G.gun.name}${G.clays.length ? '' : ` · ${touching() ? 'Fire' : 'press'} to pull`}${change(guns().length, 'the other gun')}`;
  }
  // What a load of shot does to anything standing within 45 m: hit if the pattern covers its middle and nothing is between.
  function peppered(yaw, pitch) {
    const [x, z] = G.pos, ey = world.height(x, z) + EYE, c = Math.cos(pitch), u = [Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c], s = { vx: u[0] * 330, vy: u[1] * 330, vz: u[2] * 330, from: G.pos };
    for (const o of targets()) {
      const v = [o.x - x, o.y - ey, o.z - z], d = v[0] * u[0] + v[1] * u[1] + v[2] * u[2];
      if (d > 1 && d < 45 && Math.hypot(v[0] - u[0] * d, v[1] - u[1] * d, v[2] - u[2] * d) < Math.max(o.r, patternAt(G.gun, d) * 0.8) && inSight(x, z, o)) say(o.hit(s, 1 / 6), '#4ade80', 2);
    }
  }
  function behind(s) {
    if (!s.near) { say('Nowhere near', '#fca5a5', 1.5); return; }
    const { lead, up } = s.near;
    say(Math.abs(lead) >= Math.abs(up) ? `${US.gap(lead)} ${lead < 0 ? 'behind it: swing through and lead it more' : 'in front'}` : `${US.gap(up)} ${up > 0 ? 'over' : 'under'} it`, '#fca5a5', 2);
  }

  const near2 = (p, P, r) => Math.hypot(p[0] - P.x, p[1] - P.z) < r;
  const scoreLine = () => { const B = best(); return [Object.keys(B.long).length && `long range ${Object.entries(B.long).map(([k, v]) => `${v} (${RIFLES[k]?.name})`).join(', ')}`, B.archery && `archery ${B.archery}`, B.pops && `pop-ups ${B.pops}`, ...Object.entries(B.skeet).map(([n, v]) => `skeet ${v}/${n}`)].filter(Boolean).join(' · '); };
  return {
    start, startField, stop, frame, tick, targets, best, field: () => !!G?.field, scoreLine,
    playing: () => G?.kind ?? null, now: () => G,
    // The place of the club's at P: 'disc', 'shop', 'long', 'near', 'skeet', or null.
    at(P) {
      if (CLUB.disc && near2([CLUB.disc.x, CLUB.disc.z], P, 3.5)) return 'disc';
      if (!CLUB.shop) return null;
      if (near2([CLUB.shop.x, CLUB.shop.z], P, 3.5)) return 'shop';
      if (near2(CLUB.long.mat, P, 4)) return 'long';
      if (near2(CLUB.near.mat, P, 4)) return 'near';
      return F.stations.some(s => near2(s, P, 3)) ? 'skeet' : null;
    },
    help(pad, touch) {
      const fire = pad ? '✕ or R2' : touch ? 'Fire' : 'Space or a mouse button', own = !!G?.field && !touch, aimed = own ? (pad ? 'Right stick aims' : 'The mouse aims') : pad ? 'Left stick aims' : touch ? 'The stick or a finger on the view aims' : 'The mouse or A D W S aim', out = pad ? '◯' : touch ? 'Menu' : 'Esc';
      const how = { long: `${fire} shoots · hold still and it steadies · ${own ? 'the marks are for farther off, in yards' : 'the marks are the farther plates'} · ${own ? (pad ? 'L2' : 'right click') : pad ? '□' : touch ? 'Zoom' : 'R'} zooms${own ? ` · ${pad ? 'R1' : 'X'}: teleport shots` : ''}`,
        archery: `hold ${fire} to draw, let go to loose · green dot at ${US.yd(18)} yards, the marks at ${US.yd(30)} and ${US.yd(45)}`, pops: `shoot what pops up, not the blue · dot at ${US.yd(15)} yards`,
        skeet: G?.field ? `${fire} shoots · ${touch ? 'Zoom' : pad ? 'L2' : 'right click'} throws a clay: swing through it and shoot in front` : `${fire} calls the clay, again shoots · swing through it and shoot in front` }[{ steel: 'long', clays: 'skeet' }[G?.kind] ?? G?.kind];
      return `${aimed} · ${how} · ${out} ${G?.field ? `puts it down${own ? ', and so does walking off' : ''}` : 'gives up'}`;
    },
    marks(full) {
      const out = [];
      if (CLUB.disc) out.push({ x: CLUB.disc.x, z: CLUB.disc.z, color: '#0e7490', icon: '🥏', kind: 'shop', label: full && `${CLUB.disc.name}: golf discs of every kind` });
      if (CLUB.shop) out.push({ x: CLUB.shop.x, z: CLUB.shop.z, color: '#4d5d2a', icon: '🏹', kind: 'shop', label: full && `${CLUB.shop.name}: guns, bows, a long range and skeet${scoreLine() ? ` (best: ${scoreLine()})` : ''}` });
      return out;
    },
    spots: () => [CLUB.disc, CLUB.shop].filter(Boolean).map(s => ({ x: s.x, z: s.z, heading: Math.atan2(-s.face[0], -s.face[1]), name: s.name })),
  };
}

// A bow held out before the camera, for the club and the range alike: set(camera, drawn 0..1, is an arrow on the string).
export function buildBow() {
  const group = new THREE.Group(), limb = new THREE.MeshLambertMaterial({ color: 0x6b3f22, flatShading: true }), grip = new THREE.MeshLambertMaterial({ color: 0x2a1c12, flatShading: true });
  group.visible = false; group.userData.nudge = 0.55; shown(group);
  const X = 0.07, Z = -1.15, add = (w, h, d, m, y, z, rx = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(X, y, z); q.rotation.x = rx; group.add(q); };
  add(0.022, 0.16, 0.03, grip, -0.03, Z);
  for (const s of [1, -1]) { add(0.02, 0.2, 0.024, limb, -0.03 + s * 0.17, Z + 0.012, s * 0.15); add(0.024, 0.24, 0.012, limb, -0.03 + s * 0.37, Z + 0.065, s * 0.32); add(0.02, 0.1, 0.01, limb, -0.03 + s * 0.52, Z + 0.08, -s * 0.25); }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), string = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xe9e4d8 }));
  string.frustumCulled = false; shown(string, { line: true });
  const nocked = buildArrow(); group.add(string, nocked);
  return { group, set(camera, drawn, arrow) {
    group.position.copy(camera.position); group.quaternion.copy(camera.quaternion); group.rotateZ(-0.22);   // canted, as a recurve is held
    const z = Z + 0.1 + drawn * 0.42, p = geo.attributes.position.array;
    p.set([X, 0.54, Z + 0.09, X, -0.045, z, X, -0.6, Z + 0.09]); geo.attributes.position.needsUpdate = true;
    nocked.visible = arrow; nocked.position.set(X - 0.012, -0.045, z - 0.72); nocked.rotation.set(0, Math.PI, 0);
  } };
}
// An arrow 72 cm long, its point at the origin, flying along +z.
export function buildArrow() {
  const g = new THREE.Group(), m = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.7, 6), m(0x2b2b2b)); shaft.rotation.x = Math.PI / 2; shaft.position.z = -0.35;
  g.add(shaft);
  [[0, 0.018, 0xf97316], [0.016, -0.01, 0xf5f5f0], [-0.016, -0.01, 0xf5f5f0]].forEach(([x, y, c]) => { const v = new THREE.Mesh(new THREE.BoxGeometry(x ? 0.026 : 0.004, x ? 0.004 : 0.03, 0.08), m(c)); v.position.set(x, y, -0.62); g.add(v); });
  return g;
}
// The arrow a at s, a shot (throws.js), pointing the way it goes; stopped, it stays at the angle it came in at.
export function aimArrow(a, s) {
  if (Math.hypot(s.vx, s.vz) > 3 || !s.dir) s.dir = [s.vx, s.vy, s.vz];
  a.position.set(s.x, s.y, s.z); a.lookAt(s.x + s.dir[0], s.y + s.dir[1], s.z + s.dir[2]);
}
