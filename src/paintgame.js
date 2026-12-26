// Paintball drawn and run (paintball.js has the rules): the course, the riders in their vests and masks, the paint that stays where it
// lands, and you in first person with whatever you own. activities.js starts and ends it and hands in what it shares with the other games.
import { shown, grown, handMark } from './showing.js';
import * as THREE from 'three';
import { bake, bakeFlat } from './partMesh.js';
import * as world from './world.js';
import { FIELDS, recKey, TEAMS, HIT_CAPS, OUT_FOR, groundOf, toWorld, createMatch, paintGun, finish, skillFor, POWER } from './paintball.js';
import { RIFLES, SHOTGUNS, longGuns } from './gear.js';
import { makeSipArm, propMesh, dressProp } from './handheld.js';

const SPLATS = 220, BALLS = 70, FOV = 70, css = c => `#${c.toString(16).padStart(6, '0')}`, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const WORDS = { beer: ['🍺', 'a beer', 'V'], smoke: ['🚬', 'a cigarette', 'N'], spliff: ['🌿', 'a spliff', 'N'] };

export function createPaintGame({ scene, camera, state, toast, sound, panel, slingsOwned, mouse, did, touching, standAt, side, smoke: puffs, bag, over, near: nearPlane }) {
  if (!FIELDS.length) return { start() {}, stop() {}, frame() {}, at: () => null, field: () => null, fields: [], marks: () => [], spots: () => [], help: () => '', quit: () => true, on: () => false };
  const lam = color => new THREE.MeshLambertMaterial({ color, flatShading: true }), grounds = new Map();
  let splatN = 0, F = FIELDS[0], floor = null;                     // the field being played, and its ground
  const place = (g, F) => { g.position.set(F.x, world.height(F.x, F.z), F.z); g.rotation.y = F.a; g.updateMatrixWorld(true); };
  const field = new THREE.Group();                     // what moves and what has been painted, in the metres of the field being played
  scene.add(field);
  const groundFor = F => { if (!grounds.has(F)) grounds.set(F, groundOf(F)); return grounds.get(F); };
  function goTo(f) {                                   // onto field f: the paint left on another one is gone
    if (f !== F) { splatN = 0; splats.count = 0; }
    F = f; floor = groundFor(F); place(field, F);
  }
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  const stick = (g, a, b, r, color) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), new THREE.MeshLambertMaterial({ color })); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); return m; };
  const round = (g, r, color, x, y, z, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.scale.set(...s); g.add(m); return m; };
  // ---- The courses, each one mesh in a group of its own ----
  const box = (g, w, h, d, color, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(color)); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const drum = (g, r, h, color, x, y, z, n = 12) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, n), lam(color)); m.position.set(x, y, z); g.add(m); return m; };
  const flags = [0xff4fa3, 0x2fb8ff, 0xffd21f, 0x7ddc3a, 0xff7a1a, 0xa368ff];
  function buildCourse(F) {
    const c0 = F.c, floor = groundFor(F), ground = new THREE.Group(), props = new THREE.Group();
    place(ground, F); ground.add(props); scene.add(ground);
    c0.cover.forEach((c, i) => {
      const y = floor(...(c.at ?? [c.x, c.z])) + (c.y ?? 0), tone = [0xd9b65a, 0xcfa94e, 0xe0c06c][i % 3];
      const bale = (at, k) => { box(props, c.w, 1.02, c.d, k, c.x, y + at, c.z); for (const s of [-0.28, 0.28]) box(props, 0.05, 1.03, c.d + 0.02, 0xa9853a, c.x + s * c.w, y + at, c.z); };
      if (c.k === 'bale') bale(0.49, tone);
      else if (c.k === 'stack') { bale(0.47, tone); bale(1.44, 0xe4c676); }
      else if (c.k === 'crate') {
        box(props, c.w - 0.08, 1.05, c.d - 0.08, 0x9c7747, c.x, y + 0.45, c.z);
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(props, 0.16, 1.15, 0.16, 0x6f5330, c.x + a * (c.w / 2 - 0.08), y + 0.42, c.z + b * (c.d / 2 - 0.08));
        for (const h of [0.12, 0.92]) { box(props, c.w, 0.14, c.d, 0x7f6038, c.x, y + h, c.z); }
      } else if (c.k === 'barrels') [-0.66, 0, 0.66].forEach((u, k) => { const x = c.x + u, col = [0x2f7fc4, 0xd8432f, 0xe8e4d8][(i + k) % 3]; drum(props, 0.33, 1.1, col, x, y + 0.45, c.z); for (const h of [0.3, 0.66]) drum(props, 0.345, 0.05, 0x3c4246, x, y + h, c.z); drum(props, 0.28, 0.02, 0x2a2d31, x, y + 1.0, c.z); });
      else if (c.k === 'wall') {
        const along = c.w > c.d, L = along ? c.w : c.d;
        box(props, along ? L : 0.14, 1.95, along ? 0.14 : L, 0xc9a36a, c.x, y + 0.96, c.z);
        for (const u of [-0.46, 0, 0.46]) box(props, along ? 0.1 : c.w, 2.0, along ? c.d : 0.1, 0x6f5330, c.x + (along ? u * L : 0), y + 0.95, c.z + (along ? 0 : u * L));
        for (const h of [0.4, 1.7]) box(props, along ? L : 0.2, 0.1, along ? 0.2 : L, 0x8a6a45, c.x, y + h, c.z);
      } else if (c.k === 'ply' || c.k === 'sill' || c.k === 'beam') {      // plywood: weathered sheets, a rail along the top, posts at the ends
        const along = c.w > c.d, L = along ? c.w : c.d, up = c.k === 'beam', low = up ? 0 : 0.9, sheet = [0xc6a06a, 0xbc9660, 0xcfab78, 0xb58d58][i % 4];
        box(props, c.w, c.h + low, c.d, up ? 0x7f6038 : sheet, c.x, y + (c.h - low) / 2, c.z);
        if (!up) for (const u of [-1, 1]) box(props, along ? 0.09 : c.w + 0.05, c.h + low + 0.02, along ? c.d + 0.05 : 0.09, 0x6f5330, c.x + (along ? u * (L / 2 - 0.045) : 0), y + (c.h - low) / 2 + 0.01, c.z + (along ? 0 : u * (L / 2 - 0.045)));
        box(props, along ? L : c.w + 0.08, 0.07, along ? c.d + 0.08 : L, up ? 0x6f5330 : 0x8a6a45, c.x, y + c.h - 0.02, c.z);
        if (c.k === 'ply' && L > 1.5) { const s = (c.x + c.z) % 2 > 0 ? 1 : -1, hue = flags[(i * 5) % 6]; box(props, along ? 0.55 : c.w + 0.02, 0.5, along ? c.d + 0.02 : 0.55, hue, c.x + (along ? s * 0.2 * L : 0), y + 1.25, c.z + (along ? 0 : s * 0.2 * L)); }   // an old square of paint
      } else if (c.k === 'deck' || c.k === 'step' || c.k === 'rail') {     // the tower
        if (c.k === 'rail') { const along = c.w > c.d; box(props, c.w, 0.94, c.d, 0xb58d58, c.x, y + 2.03, c.z); box(props, along ? c.w : c.w + 0.06, 0.08, along ? c.d + 0.06 : c.d, 0x6f5330, c.x, y + 2.47, c.z); }
        else { box(props, c.w, c.h + 0.9, c.d, c.k === 'deck' ? 0x9c7747 : 0x8a6a45, c.x, y + (c.h - 0.9) / 2, c.z); box(props, c.w + 0.04, 0.07, c.d + 0.04, 0xcfab78, c.x, y + c.h - 0.03, c.z); }
        if (c.k === 'deck') { stick(props, V(c.x - 1.6, y + c.h, c.z - 1.6), V(c.x - 1.6, y + 6.4, c.z - 1.6), 0.05, 0x6f5330); const f = box(props, 1.5, 0.8, 0.03, 0xffd21f, c.x - 0.85, y + 5.9, c.z - 1.6); f.rotation.y = 0.2; }
      } else if (c.k === 'logs') {
        for (const [v, h, k] of [[-0.36, 0.26, 0x7a5a3a], [0, 0.27, 0x86643f], [0.36, 0.26, 0x7a5a3a], [-0.18, 0.56, 0x8f6d46], [0.18, 0.56, 0x7f5f3c], [0, 0.84, 0x86643f]]) { stick(props, V(c.x - c.w / 2, y + h - 0.06, c.z + v), V(c.x + c.w / 2, y + h - 0.06, c.z + v), 0.2, k); for (const u of [-1, 1]) stick(props, V(c.x + u * c.w / 2, y + h - 0.06, c.z + v), V(c.x + u * (c.w / 2 + 0.01), y + h - 0.06, c.z + v), 0.15, 0xd8b98a); }
        box(props, c.w - 0.1, 0.8, c.d - 0.2, 0x5f452c, c.x, y - 0.3, c.z);
      } else if (c.k === 'spool') {                      // a cable drum on its side
        drum(props, 0.52, 1.2, 0x8a6a45, c.x, y + 0.3, c.z, 14); drum(props, 0.76, 0.1, 0xb58d58, c.x, y + 0.95, c.z, 18); drum(props, 0.76, 0.1, 0xa8814f, c.x, y + 0.08, c.z, 18); drum(props, 0.12, 0.02, 0x2a2d31, c.x, y + 1.01, c.z, 10);
      } else if (c.k === 'wagon') {
        box(props, c.w - 0.2, 0.55, c.d - 0.12, 0x8f3b2c, c.x, y + 0.94, c.z); box(props, c.w - 0.1, 0.07, c.d, 0x6f5330, c.x, y + 1.22, c.z); box(props, c.w - 0.5, 1, c.d - 0.6, 0x3a2f26, c.x, y + 0.2, c.z);
        for (const u of [-1.05, 1.05]) for (const s of [-1, 1]) { const w = drum(props, 0.46, 0.09, 0x6f5330, c.x + u, y + 0.44, c.z + s * (c.d / 2 - 0.06), 14); w.rotation.x = Math.PI / 2; const h = drum(props, 0.33, 0.11, 0xc6a06a, c.x + u, y + 0.44, c.z + s * (c.d / 2 - 0.06), 12); h.rotation.x = Math.PI / 2; }
      } else {                                           // the old bus everyone fights over
        const teal = 0x3bb6a6, cream = 0xf3ead2;
        box(props, c.w, 0.75, c.d, teal, c.x, y + 0.72, c.z); box(props, c.w - 0.02, 0.12, c.d + 0.02, cream, c.x, y + 1.14, c.z);
        box(props, c.w - 0.12, 0.78, c.d - 0.14, cream, c.x, y + 1.56, c.z); box(props, c.w - 0.3, 0.08, c.d - 0.34, 0xe4d9bb, c.x, y + 1.97, c.z);
        box(props, c.w - 0.3, 0.5, c.d - 0.5, 0x23262a, c.x, y + 0.2, c.z);
        for (const s of [-1, 1]) {
          for (const u of [-1.45, -0.5, 0.45, 1.4]) box(props, 0.72, 0.42, 0.04, 0x2b3a40, c.x + u, y + 1.58, c.z + s * (c.d / 2 - 0.06));
          box(props, 0.05, 0.44, 1.35, 0x2b3a40, c.x + s * (c.w / 2 - 0.055), y + 1.58, c.z);
          for (const u of [-1.35, 1.35]) { const w = drum(props, 0.34, 0.22, 0x1c1c1e, c.x + u, y + 0.32, c.z + s * (c.d / 2 - 0.08), 14); w.rotation.x = Math.PI / 2; const h = drum(props, 0.17, 0.24, 0xd9dde1, c.x + u, y + 0.32, c.z + s * (c.d / 2 - 0.08), 10); h.rotation.x = Math.PI / 2; }
          const l = drum(props, 0.13, 0.05, 0xfff2b0, c.x + c.w / 2 + 0.01, y + 0.85, c.z + s * 0.62, 12); l.rotation.z = Math.PI / 2;
        }
      }
    });
    // The rope round it: posts, a line, and bunting in every player's colour.
    const rope = [];
    for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) {
      const X = c0.hx + 1, Z = c0.hz + 1, n = Math.round((Math.abs(ax - bx) * X + Math.abs(az - bz) * Z) / 4.6);
      for (let i = 0; i < n; i++) rope.push([ax * X + (bx - ax) * X * i / n, az * Z + (bz - az) * Z * i / n]);
    }
    const flagGeo = [], flagCol = [];
    rope.forEach(([x, z], i) => {
      const [qx, qz] = rope[(i + 1) % rope.length], a = V(x, floor(x, z) + 1.25, z), b = V(qx, floor(qx, qz) + 1.25, qz), d = b.clone().sub(a), L = d.length();
      box(props, 0.09, 1.7, 0.09, 0x7a5f42, x, a.y - 0.45, z);
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, L), lam(0xe9e4d8)); line.position.copy(a).addScaledVector(d, 0.5); props.add(line); line.lookAt(ground.localToWorld(b.clone()));   // on the field first, or it is turned as if it stood at the map's middle
      for (let k = 0; k < 7; k++) {
        const p = a.clone().addScaledVector(d, (k + 0.25) / 7), q = a.clone().addScaledVector(d, (k + 0.75) / 7), m = p.clone().lerp(q, 0.5), c = new THREE.Color(flags[(i * 7 + k) % 6]);
        m.y -= 0.3; flagGeo.push(...p.toArray(), ...q.toArray(), ...m.toArray()); for (let j = 0; j < 3; j++) flagCol.push(c.r, c.g, c.b);
      }
    });
    const bunting = new THREE.BufferGeometry();
    bunting.setAttribute('position', new THREE.Float32BufferAttribute(flagGeo, 3)); bunting.setAttribute('color', new THREE.Float32BufferAttribute(flagCol, 3)); bunting.computeVertexNormals();
    ground.add(new THREE.Mesh(bunting, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    // By its sign: a table of rental markers, a hopper of paint, a cooler.
    if (F.sign) {
      const { u, v } = F.sign, out = Math.abs(u) > c0.hx ? [Math.sign(u), 0] : [0, Math.sign(v)], yaw = Math.atan2(out[0], out[1]), g = new THREE.Group(), y = floor(u, v);
      g.position.set(u - out[0] * 1.6, y, v - out[1] * 1.6); g.rotation.y = yaw; props.add(g);
      for (const s of [-1.9, 1.9]) box(g, 0.12, 3, 0.12, 0x6f5330, s, 1.4, 0);
      box(g, 1.7, 0.07, 0.7, 0x8a6a45, 2.95, 0.8, 0.5); for (const s of [-0.7, 0.7]) box(g, 0.07, 0.85, 0.6, 0x6f5330, 2.95 + s, 0.38, 0.5);
      [0xff4fa3, 0x2fb8ff, 0xffd21f].forEach((c, i) => { box(g, 0.05, 0.08, 0.42, 0x1c1c1e, 2.45 + i * 0.5, 0.88, 0.5); box(g, 0.12, 0.13, 0.15, c, 2.45 + i * 0.5, 0.97, 0.45); });
      box(g, 0.6, 0.4, 0.38, 0xd8432f, -2.7, 0.2, 0.5); box(g, 0.62, 0.08, 0.4, 0xf5f5f0, -2.7, 0.43, 0.5);
      const c = document.createElement('canvas'); c.width = 768; c.height = 192;
      const q = c.getContext('2d'); q.fillStyle = '#23262a'; q.fillRect(0, 0, 768, 192);
      for (let i = 0; i < 26; i++) { q.fillStyle = css(flags[i % 6]); const x = (i * 197) % 768, h = (i * 83) % 192, r = 8 + (i * 13) % 26; for (let k = 0; k < 6; k++) { q.beginPath(); q.arc(x + Math.cos(k * 1.1 + i) * r, h + Math.sin(k * 1.1 + i) * r, r * (0.35 + 0.1 * (k % 3)), 0, 7); q.fill(); } q.beginPath(); q.arc(x, h, r, 0, 7); q.fill(); }
      q.fillStyle = 'rgba(35,38,42,.72)'; q.fillRect(40, 34, 688, 124); q.fillStyle = '#fff'; q.textAlign = 'center'; q.font = '900 64px system-ui, sans-serif'; q.fillText(F.name.toUpperCase(), 384, 108, 650); q.font = '600 24px system-ui, sans-serif'; q.fillText('BRING WHAT YOU SHOOT · WE SUPPLY THE PAINT', 384, 144, 650);
      const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
      const board = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.98, 0.06), [0, 1, 2, 3, 4, 5].map(k => k < 4 ? lam(0x6f5330) : new THREE.MeshBasicMaterial({ map })));
      board.position.copy(g.position).setY(y + 2.5); board.rotation.y = yaw; ground.add(board);
    }
    bakeFlat(props); for (const m of props.children) { m.castShadow = m.receiveShadow = true; }
    return ground;
    }

  FIELDS.forEach(buildCourse);

  // ---- Paint: where it has landed stays till you leave the map; what is in the air ----
  const blob = new THREE.BufferGeometry(), bp = [];
  const fan = (cx, cy, r, n, rough) => { const at = i => { const a = i / n * Math.PI * 2, q = r * (1 + rough * Math.sin(i * 2.6) + rough * 0.7 * Math.cos(i * 4.1)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q, 0]; }; for (let i = 0; i < n; i++) bp.push(cx, cy, 0, ...at(i % n), ...at((i + 1) % n)); };
  fan(0, 0, 0.62, 13, 0.24); fan(0.85, 0.3, 0.13, 6, 0); fan(-0.6, 0.72, 0.16, 6, 0); fan(-0.3, -0.92, 0.11, 6, 0); fan(0.5, -0.75, 0.15, 6, 0);
  blob.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); blob.computeVertexNormals();
  const splats = new THREE.InstancedMesh(blob, new THREE.MeshLambertMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide }), SPLATS);
  splats.count = 0; splats.frustumCulled = false; splats.receiveShadow = true; splats.visible = false; field.add(splats);
  const one = new THREE.Object3D(), tint = new THREE.Color(), up = V(0, 0, 1), dir = V(0, 0, 0), roll = new THREE.Quaternion();
  function splat({ x, y, z, face, color, big }) {
    if (!face) return;
    const k = Math.abs(face), s = Math.sign(face), n = k === 1 ? dir.set(s, 0, 0) : k === 3 ? dir.set(0, 0, s) : dir.set((floor(x - 0.4, z) - floor(x + 0.4, z)) / 0.8, 1, (floor(x, z - 0.4) - floor(x, z + 0.4)) / 0.8).normalize();
    const i = splatN++ % SPLATS;
    one.position.set(x, y, z).addScaledVector(n, 0.012 + (i % 9) * 0.0015);
    one.quaternion.setFromUnitVectors(up, n).multiply(roll.setFromAxisAngle(up, i * 2.4));
    one.scale.setScalar((big ? 0.6 : 0.17) * (0.8 + (i * 7 % 10) * 0.05)); one.updateMatrix();
    splats.setMatrixAt(i, one.matrix); splats.setColorAt(i, tint.setHex(color));
    splats.count = Math.min(SPLATS, splatN); splats.visible = true; splats.instanceMatrix.needsUpdate = splats.instanceColor.needsUpdate = true;
  }
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }), BALLS);
  balls.count = 0; balls.frustumCulled = false; field.add(balls);
  for (let i = 0; i < BALLS; i++) balls.setColorAt(i, tint);
  // Droplets off a hit.
  const DROPS = 90, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 5, 4), new THREE.MeshLambertMaterial({ color: 0xffffff }), DROPS), wet = [];
  drops.count = 0; drops.frustumCulled = false; field.add(drops);
  for (let i = 0; i < DROPS; i++) drops.setColorAt(i, tint);
  const spray = (x, y, z, color, n) => { for (let i = 0; i < n; i++) wet.push([x, y, z, (Math.random() - 0.5) * 5, Math.random() * 3.5, (Math.random() - 0.5) * 5, 0.6, color]); if (wet.length > DROPS) wet.splice(0, wet.length - DROPS); };

  // ---- What lies about: a can, a cigarette, a spliff, each on a little glowing disc ----
  const itemG = {};
  for (const k of ['beer', 'smoke', 'spliff']) itemG[k] = Array.from({ length: 5 }, () => {
    const g = new THREE.Group(), top = new THREE.Group();
    if (k === 'beer') { drum(top, 0.1, 0.36, 0xf1f1ee, 0, 0, 0); drum(top, 0.102, 0.1, 0xc62828, 0, 0.02, 0); drum(top, 0.085, 0.02, 0xb9bcc0, 0, 0.185, 0); }
    else { const c = drum(top, k === 'smoke' ? 0.045 : 0.055, 0.36, 0xf6f3ea, 0, 0.06, 0, 8), f = drum(top, k === 'smoke' ? 0.046 : 0.04, 0.13, k === 'smoke' ? 0xc98a4a : 0xe8e0c8, 0, -0.18, 0, 8); if (k === 'spliff') { const t = drum(top, 0.02, 0.09, 0xf6f3ea, 0, 0.27, 0, 6); drum(top, 0.057, 0.05, 0x5d9c3a, 0, 0, 0, 8); t.rotation.x = 0.2; } c.castShadow = f.castShadow = true; top.rotation.z = 0.5; }
    bake(top, true); top.position.y = 0.62; g.add(top);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: { beer: 0xffd21f, smoke: 0xf5f5f0, spliff: 0x7ddc3a }[k], transparent: true, opacity: 0.8 })); ring.position.y = 0.04; g.add(ring);
    g.userData.top = top; g.visible = false; field.add(g); return g;
  });

  // ---- The riders: a masked head and vest, two arms on what they carry, legs that run. Built once a match. ----
  const THIGH = 0.44, SHIN = 0.46;
  function gunShape(g, look, color) {                  // pointing along +z from the grip at the origin
    const black = 0x1d1f23, wood = 0x7a4d26;
    if (look === 'marker') { box(g, 0.05, 0.08, 0.3, black, 0, 0.02, 0.06); stick(g, V(0, 0.03, 0.2), V(0, 0.03, 0.5), 0.014, 0x2a2d31); round(g, 0.075, color, 0, 0.12, 0.05, [0.72, 0.75, 1.25]); box(g, 0.03, 0.05, 0.05, black, 0, 0.065, 0.06); stick(g, V(0, -0.02, -0.08), V(0, -0.05, -0.3), 0.036, 0xb9bcc0); box(g, 0.035, 0.12, 0.045, black, 0, -0.07, 0.0); }
    else if (look === 'pistol') { box(g, 0.035, 0.05, 0.2, 0x3c4246, 0, 0.03, 0.07); box(g, 0.03, 0.11, 0.045, black, 0, -0.04, 0); box(g, 0.04, 0.02, 0.05, color, 0, 0.065, 0.12); }
    else if (look === 'revolver') { stick(g, V(0, 0.045, 0.02), V(0, 0.045, 0.24), 0.011, 0x3c4246); stick(g, V(0, 0.035, -0.02), V(0, 0.035, 0.05), 0.026, 0x3c4246); box(g, 0.022, 0.05, 0.03, black, 0, 0.03, -0.04); box(g, 0.008, 0.025, 0.012, black, 0, 0.065, -0.055); stick(g, V(0, 0, -0.05), V(0, -0.09, -0.075), 0.016, wood); box(g, 0.024, 0.024, 0.02, color, 0, 0.045, 0.235); }
    else if (look === 'tommy') { stick(g, V(0, 0.03, 0.1), V(0, 0.03, 0.52), 0.012, black); box(g, 0.04, 0.06, 0.3, 0x2a2d31, 0, 0.02, 0.08); box(g, 0.026, 0.2, 0.045, 0x2a2d31, 0, -0.09, 0.14); box(g, 0.032, 0.03, 0.18, wood, 0, 0.005, 0.31); box(g, 0.034, 0.06, 0.24, wood, 0, -0.02, -0.2); box(g, 0.03, 0.03, 0.03, color, 0, 0.03, 0.52); }
    else if (look === 'crossbow') { box(g, 0.034, 0.04, 0.52, black, 0, 0.01, 0.12); box(g, 0.036, 0.09, 0.16, black, 0, -0.015, -0.2); for (const s of [-1, 1]) { stick(g, V(0, 0.025, 0.36), V(s * 0.25, 0.025, 0.27), 0.013, 0x3c4246); stick(g, V(s * 0.25, 0.025, 0.27), V(0, 0.035, 0.02), 0.003, 0xf5f5f0); } stick(g, V(0, 0.04, 0.02), V(0, 0.04, 0.4), 0.006, 0xd9a441); round(g, 0.035, color, 0, 0.04, 0.42); box(g, 0.02, 0.03, 0.1, black, 0, 0.065, 0.02); }
    else if (look === 'blowgun') { stick(g, V(0, 0.06, -0.3), V(0, 0.06, 0.85), 0.012, black); stick(g, V(0, 0.06, -0.32), V(0, 0.06, -0.26), 0.02, wood); stick(g, V(0, 0.06, 0.8), V(0, 0.06, 0.86), 0.016, color); }
    else if (look === 'sling') { stick(g, V(0, -0.09, 0), V(0, 0.03, 0), 0.016, wood); for (const s of [-1, 1]) { stick(g, V(0, 0.03, 0), V(s * 0.055, 0.12, 0.01), 0.011, wood); stick(g, V(s * 0.055, 0.12, 0.01), V(0, 0.09, -0.12), 0.005, 0xd9a441); } round(g, 0.04, color, 0, 0.09, -0.13); }
    else if (look === 'bow') { for (const s of [-1, 1]) { stick(g, V(0, 0, 0.03), V(0, s * 0.35, 0), 0.013, wood); stick(g, V(0, s * 0.35, 0), V(0, s * 0.62, -0.1), 0.01, wood); stick(g, V(0, s * 0.62, -0.1), V(0, 0, -0.1), 0.003, 0xf5f5f0); } stick(g, V(0, 0.03, -0.1), V(0, 0.03, 0.5), 0.005, 0xe8e4d8); round(g, 0.025, color, 0, 0.03, 0.5); }
    else {
      const two = look === 'shotgun'; box(g, 0.035, 0.07, 0.3, wood, 0, -0.03, -0.18); box(g, 0.036, 0.05, 0.2, black, 0, 0.02, 0.04); box(g, 0.034, 0.035, 0.24, wood, 0, 0, 0.24);
      stick(g, V(0, 0.03, 0.12), V(0, 0.03, 0.68), two ? 0.016 : 0.01, black); if (two) stick(g, V(0, 0, 0.12), V(0, 0, 0.66), 0.014, black); if (look === 'rifle') stick(g, V(0, 0.08, -0.05), V(0, 0.08, 0.2), 0.02, black);
      box(g, 0.03, 0.03, 0.04, color, 0, 0.03, 0.68);
    }
  }
  function figure(look, color, gun) {
    const [shirt, legs, skin, hair, cap] = look, g = new THREE.Group(), chest = new THREE.Group(), arms = new THREE.Group();
    stick(chest, V(0, 0, 0), V(0, 0.5, 0), 0.165, shirt); stick(chest, V(0, 0.07, 0), V(0, 0.46, 0), 0.185, color); round(chest, 0.17, legs, 0, 0, 0, [1.05, 0.7, 0.95]); round(chest, 0.17, shirt, 0, 0.5, 0, [1.2, 0.5, 0.9]);
    round(chest, 0.125, skin, 0, 0.72, 0); round(chest, 0.132, cap ?? hair, 0, 0.75, -0.02, [1, 0.85, 1.02]);
    box(chest, 0.21, 0.1, 0.1, 0x1c1c1e, 0, 0.74, 0.085); box(chest, 0.18, 0.066, 0.03, color, 0, 0.745, 0.13); box(chest, 0.14, 0.09, 0.09, 0x2a2d31, 0, 0.655, 0.09); box(chest, 0.27, 0.035, 0.24, 0x1c1c1e, 0, 0.74, -0.01);   // the mask, its lens in their colour
    bake(chest, true);
    const hold = V(-0.09, -0.08, 0.36), fore = V(-0.04, -0.07, 0.56);
    stick(arms, V(-0.22, -0.02, 0), V(-0.27, -0.2, 0.17), 0.05, shirt); stick(arms, V(-0.27, -0.2, 0.17), hold, 0.04, skin); stick(arms, V(0.22, -0.02, 0), V(0.21, -0.19, 0.25), 0.05, shirt); stick(arms, V(0.21, -0.19, 0.25), fore, 0.04, skin); round(arms, 0.05, 0x23262a, ...hold.toArray()); round(arms, 0.05, 0x23262a, ...fore.toArray());
    const G = new THREE.Group(); gunShape(G, gun.look, color); G.position.copy(hold).add(V(0, 0.05, 0.01)); arms.add(G); bake(arms, true);
    const limb = (len, r, c, foot) => { const l = new THREE.Group(); stick(l, V(0, 0, 0), V(0, -len, 0), r, c); round(l, r * 1.05, c, 0, 0, 0); if (foot) box(l, 0.1, 0.08, 0.26, 0x2b2b2e, 0, -len - 0.01, 0.05); bake(l, true); return l; };
    const leg = [-1, 1].map(() => { const t = limb(THIGH, 0.078, legs), s = limb(SHIN, 0.062, legs, true); s.position.y = -THIGH; t.add(s); g.add(t); return { t, s }; });
    const mark = new THREE.Mesh(blob, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide })); mark.visible = false; mark.scale.setScalar(0.17); mark.position.set(0, 0.28, 0.19); chest.add(mark);
    const can = propMesh(); can.visible = false; g.add(can);
    g.add(chest, arms); g.traverse(m => { if (m.isMesh) m.castShadow = true; });
    field.add(g);
    return { g, chest, arms, leg, mark, can, stride: 0, hand: 0 };
  }
  function pose(b, p, dt, t) {
    const speed = Math.hypot(p.vx, p.vz), out = p.out > 0, D = p.duck;
    b.g.visible = !(out && p.out < 0.35);
    b.g.position.set(p.x, p.y, p.z); b.g.rotation.y = p.yaw;
    b.hand += ((out ? 1 : 0) - b.hand) * (1 - Math.exp(-12 * dt));
    const along = Math.sign((p.vx * Math.sin(p.yaw) + p.vz * Math.cos(p.yaw)) || 1), go = Math.min(1, speed / 3), hip = 0.9 - 0.4 * D - 0.05 * go + 0.035 * go * Math.abs(Math.sin(p.path * 1.9)), lean = 0.12 * go * along + 0.32 * D;
    b.leg.forEach(({ t: T, s: S }, i) => {              // hip, knee, foot: each foot goes round, the knee bent to reach it
      const a = p.path * 1.9 * along + i * Math.PI, fz = Math.sin(a) * 0.42 * go + (p.air ? 0.1 - i * 0.3 : (i ? -0.16 : 0.2) * (1 - go) * (0.4 + D)), fy = 0.05 + Math.max(0, Math.cos(a)) * 0.22 * go + (p.air ? 0.18 : 0);
      const dy = hip - fy, d = Math.min(THIGH + SHIN - 0.01, Math.hypot(dy, fz)), base = Math.atan2(fz, dy), k = Math.acos(Math.max(-1, Math.min(1, (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d)))), kn = Math.PI - Math.acos(Math.max(-1, Math.min(1, (THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN))));
      T.position.set((i ? 1 : -1) * 0.095, hip, 0); T.rotation.x = -(base + k); S.rotation.x = kn;
    });
    b.chest.position.y = hip; b.chest.rotation.x = lean;
    b.arms.position.set(0, hip + 0.47 * Math.cos(lean), 0.47 * Math.sin(lean));
    b.arms.rotation.x = -p.pitch * (1 - b.hand) - 1.9 * b.hand + (p.reload > 0 ? 0.45 : 0) + (speed > 3.4 && !out ? 0.18 : 0) + (p.sip > 0 ? 0.7 : 0);   // hit: the gun goes up over the head
    // A rider's own can or smoke, up at the mask while they duck.
    const it = p.sip > 0 && !p.you ? b.sipKind : null;
    b.can.visible = !!it;
    if (!it) return;
    dressProp(b.can, it === 'beer' ? 'beer' : 'smoke', it === 'beer' ? 'gansett' : it === 'spliff' ? 'spliff' : 'marlboro', 0.7);
    b.can.position.set(0.02, hip + (it === 'beer' ? 0.6 : 0.65) - 0.03 * D, 0.2 + 0.12 * D); b.can.rotation.x = it === 'beer' ? -1.35 : 0;
    if (it !== 'beer') { const at = V(0, hip + 0.65, 0.3).applyAxisAngle(up, p.yaw).add(b.g.position); puffs.follow(b, { tip: at, mouth: at, dir: V(Math.sin(p.yaw), 0.1, Math.cos(p.yaw)), lift: p.sip > 0.3 ? 1 : 0 }, dt); }
  }
  let bots = [];
  const mineAir = [];
  const clearBots = () => { for (const b of bots) { b.g.traverse(m => { if (m.geometry !== blob) m.geometry?.dispose(); [].concat(m.material ?? []).forEach(q => q.dispose()); }); b.g.removeFromParent(); } bots = []; };

  // ---- In your hands ----
  const view = new THREE.Group(), gunG = new THREE.Group(), sideHand = new THREE.Group(); view.visible = false; view.scale.setScalar(0.5); scene.add(grown(view, 2)); view.add(shown(gunG), sideHand);   // drawn half size, half as far: never through a wall
  sideHand.rotation.y = Math.PI;   // ahead is +z in it, as for anyone's hands (handheld.js)
  const mine = makeSipArm(sideHand, { s: 1, sleeve: 0x3c4246, skin: 0x23262a });
  function take(g, color) {
    gunG.traverse(m => { m.geometry?.dispose(); [].concat(m.material ?? []).forEach(q => q.dispose()); }); gunG.clear();
    const q = new THREE.Group(); gunShape(q, g.look, color); q.rotation.y = Math.PI; gunG.add(q);   // the camera looks along -z
    round(q, 0.045, 0x23262a, 0, -0.05, 0); stick(q, V(0, -0.06, -0.02), V(-0.06, -0.3, -0.35), 0.04, 0x3c4246);
    handMark(gunG, -1, 0, -0.05, 0);
    if (!['pistol', 'revolver', 'sling', 'bow', 'blowgun'].includes(g.look)) handMark(gunG, 1, 0, -0.05, -0.26, true), round(q, 0.045, 0x23262a, 0, -0.03, 0.26);
    bake(q, true);
  }

  // ---- Over the view: the cross, a hit mark, paint on your mask, the score, who got whom ----
  const el = (style, parent = document.body) => { const e = document.createElement('div'); Object.assign(e.style, { position: 'fixed', pointerEvents: 'none', color: '#fff', font: '700 14px system-ui, sans-serif', textShadow: '0 0 4px #000', ...style }); parent.append(e); return e; };
  const hud = el({ inset: 0, display: 'none', zIndex: 4 });
  const mask = document.createElement('canvas'); Object.assign(mask.style, { position: 'absolute', inset: 0, width: '100%', height: '100%' }); hud.append(mask);
  const cross = el({ position: 'absolute', left: '50%', top: '50%', width: '0', height: '0' }, hud), ticks = [0, 1, 2, 3].map(i => el({ position: 'absolute', background: '#fff', boxShadow: '0 0 2px #000', width: i % 2 ? '2px' : '8px', height: i % 2 ? '8px' : '2px' }, cross));
  const dot = el({ position: 'absolute', left: '-1.5px', top: '-1.5px', width: '3px', height: '3px', borderRadius: '2px', background: '#fff' }, cross), hitEl = el({ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%) rotate(45deg)', font: '400 46px system-ui', opacity: 0 }, hud);
  hitEl.textContent = '＋';
  const who = el({ position: 'absolute', left: '50%', top: 'calc(50% + 24px)', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: '13px' }, hud), big = el({ position: 'absolute', left: '50%', top: '33%', transform: 'translate(-50%,-50%)', fontSize: '40px', fontWeight: 900, textAlign: 'center', whiteSpace: 'pre-line' }, hud);
  const feed = el({ position: 'absolute', right: '16px', top: '16px', textAlign: 'right', lineHeight: '1.55', whiteSpace: 'pre-line' }, hud), table = el({ position: 'absolute', left: '16px', top: '16px', lineHeight: '1.5', background: 'rgba(30,30,32,.6)', borderRadius: '10px', padding: '8px 12px' }, hud);
  const low = el({ position: 'absolute', left: '50%', bottom: '14px', transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap' }, hud), ammo = el({ position: 'static' }, low), track = el({ position: 'static', width: '190px', height: '7px', margin: '6px auto', borderRadius: '4px', background: 'rgba(30,30,32,.7)', overflow: 'hidden' }, low), legs = el({ position: 'static', height: '100%', background: '#4ade80' }, track), fxEl = el({ position: 'static', minHeight: '18px' }, low);
  const put = (e, text) => { if (e.textContent !== text) e.textContent = text; };
  let paint = [];                                      // the paint on your mask: [x, y, size, colour, age, drip]
  function drawMask(dt) {
    if (!paint.length) { if (mask.width > 1) mask.width = mask.height = 1; return; }
    const w = mask.width = Math.round(innerWidth / 3), h = mask.height = Math.round(innerHeight / 3), g = mask.getContext('2d');   // a third size: soft edges, little to fill
    for (const p of paint) {
      p[4] += dt; g.globalAlpha = Math.max(0, Math.min(0.88, (p[6] - p[4]) * 1.2)); g.fillStyle = p[3];
      const x = p[0] * w, y = p[1] * h, r = p[2] * h; g.beginPath(); const spot = (a, b, c) => { g.moveTo(a + c, b); g.arc(a, b, c, 0, 7); };
      spot(x, y, r * 0.72); for (let i = 0; i < 9; i++) { const a = i * 0.7 + p[5], q = r * (0.62 + 0.3 * Math.abs(Math.sin(i * 2.1 + p[5]))); spot(x + Math.cos(a) * q, y + Math.sin(a) * q, r * (0.18 + 0.14 * Math.abs(Math.cos(i * 1.7 + p[5])))); if (i % 2) spot(x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.35, r * 0.07); }
      for (let k = 0; k < 4; k++) { const dx = x + r * (k - 1.5) * 0.42, len = r * 0.5 + p[4] * h * 0.05 * (1 + k % 3); g.rect(dx, y, r * 0.09, r * 0.6 + len); spot(dx + r * 0.045, y + r * 0.6 + len, r * 0.075); }
      g.fill();                                          // one fill: no darker where the blobs lie over each other
    }
    paint = paint.filter(p => p[4] < p[6]);
  }
  const onMask = (color, n, size, life) => { for (let i = 0; i < n; i++) paint.push([0.12 + Math.random() * 0.76, 0.1 + Math.random() * 0.65, size * (0.6 + Math.random() * 0.8), css(color), 0, Math.random() * 9, life]); };

  // ---- A match ----
  let G = null, tally = '';
  const guns = () => ['marker', ...slingsOwned(), ...longGuns(state, RIFLES, false), ...longGuns(state, SHOTGUNS, false)].filter(id => paintGun(id));
  const rec = () => (state.club?.paint ?? {});
  function start(f, mode, riders, looks) {
    clearBots(); goTo(f);
    const list = guns(), id = list.includes(state.club?.paintGun) ? state.club.paintGun : 'marker', M = createMatch({ course: F.c, mode, riders, gun: paintGun(id), ground: floor, skill: skillFor(state) });
    G = { M, field: F, mode, riders, id, yaw: M.players[0].yaw, pitch: 0, t: 0, kick: 0, bob: 0, was: { b: true, r: true }, eye: null, feed: [], hit: 0, bigT: 0, roll: 0, zoom: 0, swap: 0, step: 0, armed: false, spare: null, quitAt: -9, mouth: 0, blow: null, best: 0 };
    bots = M.players.slice(1).map(p => figure(looks[p.i - 1], p.color, p.gun));
    take(G.M.players[0].gun, M.players[0].color);
    document.body.classList.add('painting'); hud.style.display = 'block'; view.visible = true; panel.style.display = 'none'; paint = []; tally = '';
    standAt(...toWorld(F, M.players[0].x, M.players[0].z), F.a + G.yaw);
    camera.fov = FOV; camera.updateProjectionMatrix();
    nearPlane(0.05);
    mouse.take();
  }
  function stop() {
    if (!G) return;
    if (G.spare) { state.cig = 0; unspare(); }        // the found one stubbed out, your own back in your hand
    for (const k in itemG) itemG[k].forEach(g => { g.visible = false; });
    G = null; clearBots();
    document.body.classList.remove('painting'); hud.style.display = 'none'; view.visible = false; mineAir.forEach(o => o.removeFromParent()); balls.count = drops.count = 0; wet.length = 0;
    camera.fov = 58; camera.updateProjectionMatrix(); nearPlane(0.1);
    mouse.free();
  }
  // A spliff picked up while a cigarette is going (or the other way): the one lit is put behind the ear, and comes back after.
  function unspare() { state.now.smoke = G.spare.kind; state.cig = G.spare.left; G.spare = null; }
  const say = (text, color, t = 1.6) => { big.textContent = text; big.style.color = color ?? '#fff'; G.bigT = t; };
  const loud = (p, far = 26) => { const m = G.M.players[0]; return p === m ? 1 : Math.max(0.12, 1 - Math.hypot(p.x - m.x, p.z - m.z) / far) * 0.6; };
  function happened(e) {
    const M = G.M, me = M.players[0];
    if (e.k === 'shot') {
      const look = e.p.gun.look, v = loud(e.p);
      if (e.p === me) { G.kick = { shotgun: 1.6, rifle: 1.4, marker: 0.45, tommy: 0.4, revolver: 1.3, blowgun: 0.2 }[look] ?? 0.8; if (['sling', 'bow', 'crossbow'].includes(look)) sound.twang(); }
      if (['sling', 'bow', 'crossbow'].includes(look)) { if (e.p !== me && v > 0.35) sound.puff(v * 0.5); } else sound.puff(look === 'blowgun' ? v * 0.4 : v, look === 'shotgun' ? 1.6 : look === 'rifle' ? 1.3 : 1);
    } else if (e.k === 'splat') {
      splat(e);
      const d = Math.hypot(e.x - me.x, e.z - me.z);
      if (d < 14) { spray(e.x, e.y, e.z, e.color, e.big ? 14 : 4); sound.splat((1 - d / 15) * (e.big ? 0.9 : 0.45)); }
      if (e.p !== me && d < 1.6 && Math.random() < 0.5) onMask(e.color, 1, 0.035, 1.6);   // a near one flecks your mask
    } else if (e.k === 'tag') {
      spray(e.x, e.y, e.z, e.by.color, 16);
      G.feed.push([`${e.by.you ? 'You' : e.by.name}  ●  ${e.p.you ? 'you' : e.p.name}`, css(e.by.color), 5]);
      if (e.p !== me) { const b = bots[e.p.i - 1]; b.mark.visible = true; b.mark.material.color.setHex(e.by.color); b.mark.rotation.z = Math.random() * 6; }
      if (e.by === me) {
        G.hit = 1; sound.tagged(); if (e.d < 45) did('shooting');
        say(me.streak >= 3 ? `${e.p.name}!\n${me.streak} in a row` : `${e.p.name}!`, css(me.color), 1.1); G.best = Math.max(G.best, me.streak);
      }
      if (e.p === me) { onMask(e.by.color, 5, 0.17, OUT_FOR + 0.8); sound.splat(1); G.by = e.by; say(`${e.by.name} got you${side().lift > 0.3 ? '\nright through the sip' : ''}`, css(e.by.color), 1.9); }
    } else if (e.k === 'say') { G.feed.push([`${e.p.name}: “${e.text}”`, css(e.p.color), 3.5]); }
    else if (e.k === 'spawn' && e.p === me) { G.yaw = me.yaw; G.pitch = 0; G.eye = null; G.by = null; }
    else if (e.k === 'whizz') sound.whizz();
    else if (e.k === 'reload' && e.p === me) sound.reload();
    else if (e.k === 'loaded' && e.p === me) sound.tick();
    else if (e.k === 'slide' && e.p === me) sound.slip();
    else if (e.k === 'land' && e.p === me) { G.dip = Math.min(0.16, e.v * 0.03); sound.footstep('dirt', true); }
    else if (e.k === 'count') { say(`${e.n}`, '#fff', 0.9); sound.tick(); }
    else if (e.k === 'go') { say('Go!', '#ffd21f', 0.9); sound.go(); }
    else if (e.k === 'sip') { bots[e.p.i - 1].sipKind = e.kind; }
    else if (e.k === 'grab' && e.p === me) grabbed(e.kind);
  }
  function grabbed(kind) {
    const lit = kind !== 'beer' && state.cig > 0 && (bag.weed() !== (kind === 'spliff'));
    if (lit && !G.spare) { G.spare = { kind: state.now.smoke, left: state.cig }; state.cig = 0; }
    bag.give(kind);
    sound.pickup();
    const [icon, name, key] = WORDS[kind];
    G.feed.push([`${icon} ${name} in the bag: ${touching() ? (kind === 'beer' ? 'Sip' : 'Drag') : G.pad ? 'L3' : key} to ${kind === 'beer' ? 'drink it' : 'smoke it'}`, '#ffd21f', 5]);
  }
  // A sip or a drag taken in a match (activities.js, as it happens): only now does it do anything.
  function took(what, n) {
    if (!G || G.M.over) return;
    if (what === 'beer') G.M.took(G.M.players[0], 'beer', n);
    else if (what === 'smoke') {
      if (!bag.weed()) G.M.took(G.M.players[0], 'smoke', n);
      else { const caps = G.M.took(G.M.players[0], 'smoke', n, true); if (caps) { state.caps = (state.caps ?? 0) + caps; G.caps = (G.caps ?? 0) + caps; sound.coin?.(); G.feed.push([`🌿 +${caps} cap${caps > 1 ? 's' : ''}${G.M.hits >= HIT_CAPS ? ' · that\'s the most a match pays' : ''}`, '#7ddc3a', 3]); } }
    }
  }
  function swap(by = 1) {
    const list = guns(); if (list.length < 2) { toast('Only the rental so far. Every slingshot, BB gun, bow, rifle and shotgun you own can be used here.', 3.5); return; }
    G.id = list[(list.indexOf(G.id) + by + list.length) % list.length];
    (state.club ??= { long: {}, archery: 0, pops: 0, skeet: {}, plates: {} }).paintGun = G.id;
    const g = paintGun(G.id); G.M.change(g); take(g, G.M.players[0].color); G.swap = 1; sound.tick();
    G.feed = G.feed.filter(f => !f[3]); G.feed.push([`${g.name}: ${g.note}`, '#fff', 3.5, true]);   // only the last one tried
  }

  const eye = V(0, 0, 0), at = V(0, 0, 0);
  function frame(realDt, aim) {
    if (!G) return;
    const dt = Math.min(realDt, 0.05), M = G.M, me = M.players[0], hand = side(), sip = hand.lift > 0.15;
    G.t += dt; G.pad = aim.pad;
    if (G.spare) { if (state.cig > 0) G.spare.lit = true; else if (G.spare.lit) unspare(); }
    // Looking: the mouse, a finger, or the right stick; slower while your sights are on somebody, so a stick can stay on them.
    const zoomed = !!me.gun.zoom && (aim.l2 || aim.tilt > 0) && !me.out, [mx, my] = mouse.move(), k = (G.zoom > 0.5 ? me.gun.zoom : 1), on = aimedOn(M, me);
    const slow = on && (aim.pad || touching()) ? 0.55 : 1, bend = v => Math.abs(v) < 0.12 ? 0 : Math.sign(v) * ((Math.abs(v) - 0.12) / 0.88) ** 1.7;
    let yaw = G.yaw - mx * 0.0022 * k - bend(aim.rx) * 3.4 * dt * k * slow - (aim.cam?.[0] || 0) * 2.2 * dt, pitch = G.pitch - my * 0.0022 * k - bend(aim.ry) * 2.3 * dt * k * slow + (aim.cam?.[1] || 0) * 1.5 * dt;
    if (on && (aim.pad || touching()) && (aim.x || aim.y || aim.rx)) { const w = wrap(Math.atan2(on.x - me.x, on.z - me.z) - yaw); yaw += w * Math.min(1, 1.6 * dt); }   // and a little pull their way
    if (me.out > 0 && G.by) { yaw = G.yaw + wrap(Math.atan2(G.by.x - me.x, G.by.z - me.z) - G.yaw) * (1 - Math.exp(-4 * dt)); pitch += (0 - pitch) * (1 - Math.exp(-4 * dt)); }
    G.yaw = wrap(yaw); G.pitch = Math.max(-1.3, Math.min(1.3, pitch));
    const beer = me.fx.beer, swayX = Math.sin(G.t * 1.1) * 0.006 * beer, swayY = Math.sin(G.t * 1.7 + 1) * 0.004 * beer;   // a beer or two and the aim wanders
    // R2, the mouse or Enter fires (Space and Cross hop); L2, Shift, C or R3 ducks, and at a run slides; triangle, F or 2 changes what you hold; R, square, R1 or X reloads.
    const fire = aim.r2 || mouse.held() || (aim.a && !aim.held && !aim.pad), duck = aim.run || aim.r3 || (aim.l2 && !me.gun.zoom);
    if (!fire) G.armed = true;                         // whatever was held when it began doesn't count
    if (aim.b && !G.was.b && !sip) swap();
    const load = aim.style || aim.r1 || aim.put, you = { x: aim.x, y: aim.y, yaw: G.yaw + swayX, pitch: G.pitch + swayY, fire: fire && G.armed && !sip, duck, hop: !!aim.held && G.armed, reload: load && !G.was.r, sip };
    G.was = { b: !!aim.b, r: !!load };
    if (!M.over) for (let n = Math.max(1, Math.ceil(dt * 60 - 0.01)), i = 0; i < n; i++) { M.frame(dt / n, you); for (const e of M.events) happened(e); you.reload = false; if (M.over) break; }
    if (M.over && !G.done) { G.done = 1.8; const w = M.teams ? (M.drawn ? 'A draw' : `${TEAMS[M.score[0] > M.score[1] ? 0 : 1].name} wins`) : M.place === 1 ? 'You win!' : `${M.order[0].name} wins`; say(w, M.won ? css(me.color) : '#fff', 3); (M.won ? sound.pickup : sound.go)(); }
    draw(dt, M, me, you, hand, zoomed);
    if (G.done && (G.done -= dt) <= 0) {
      const was = { M, field: G.field, mode: G.mode, riders: G.riders, streak: G.best, hits: G.caps ?? 0 }, res = finish(state, M);
      stop(); over(was, res);
    }
  }
  function aimedOn(M, me) {                            // whoever is within a few degrees of your sights, in plain view
    let best = null, m = 0.075;
    for (const p of M.players) if (p !== me && !p.out && (!M.teams || p.team !== me.team)) { const d = Math.hypot(p.x - me.x, p.z - me.z), w = Math.abs(wrap(Math.atan2(p.x - me.x, p.z - me.z) - G.yaw)), h = Math.abs(Math.atan2(p.y + 1 - M.eyeY(me), d) - G.pitch); if (w < m + 0.35 / d && h < 0.1 + 0.8 / d && d < M.course.sight && M.sees(me, p)) { m = w; best = p; } }
    return best;
  }
  function draw(dt, M, me, you, hand, zoomed) {
    const speed = Math.hypot(me.vx, me.vz), g = me.gun, s = Math.sin(you.yaw), c = Math.cos(you.yaw);
    G.kick = Math.max(0, G.kick - dt * 9 * Math.max(0.35, G.kick)); G.swap = Math.max(0, G.swap - dt * 3.5); G.dip = (G.dip ?? 0) * Math.exp(-9 * dt);
    G.zoom += ((zoomed ? 1 : 0) - G.zoom) * (1 - Math.exp(-14 * dt));
    if (!me.air && me.slide <= 0 && Math.floor(me.path / 1.9) !== G.step) { G.step = Math.floor(me.path / 1.9); if (speed > 2.6) sound.footstep('leaves', me.sprint); }
    const bob = me.air || me.slide > 0 ? 0 : Math.min(1, speed / 5), step = me.path * 1.65, y = M.eyeY(me) + Math.abs(Math.sin(step)) * 0.045 * bob - (G.dip || 0) - (me.out > 0 ? 0.55 : 0);
    G.eye = G.eye == null || Math.abs(G.eye - y) > 1.5 ? y : G.eye + (y - G.eye) * (1 - Math.exp(-22 * dt));
    G.roll += ((me.slide > 0 ? 0.07 : 0) - (you.x || 0) * 0.012 + (me.out > 0 ? 0.14 : 0) - G.roll) * (1 - Math.exp(-9 * dt));
    const cp = Math.cos(you.pitch);
    eye.set(me.x, G.eye, me.z); field.localToWorld(eye); at.set(me.x + s * cp, G.eye + Math.sin(you.pitch) + G.kick * 0.006, me.z + c * cp); field.localToWorld(at);
    camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(at); camera.rotateZ(G.roll);
    const fov = (FOV + (me.sprint ? 6 : 0) + (me.slide > 0 ? 8 : 0)) * (1 - G.zoom * (1 - (g.zoom ?? 1))), old = camera.fov;
    camera.fov += (fov - camera.fov) * (1 - Math.exp(-10 * dt)); if (Math.abs(camera.fov - old) > 0.01) camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // The gun: carried low running, dipped to reload, put down for a sip, kicked back by a shot, drawn back with a band.
    view.position.copy(camera.position); view.quaternion.copy(camera.quaternion);
    view.visible = me.out <= 0 && G.zoom < 0.6;
    const away = Math.max(me.sprint ? 0.55 : 0, me.reload > 0 ? 0.8 : 0, G.swap, hand.lift * 1.1); G.away = (G.away ?? 0) + (away - (G.away ?? 0)) * (1 - Math.exp(-12 * dt));
    const A = G.away;
    gunG.position.set(0.17 + Math.sin(step) * 0.012 * bob, -0.2 - Math.abs(Math.cos(step)) * 0.012 * bob - A * 0.13, -0.56 + G.kick * 0.05 + me.draw * 0.06);
    gunG.rotation.set(G.kick * 0.07 - A * 0.5, 0.05 + A * 0.55, me.draw * (g.look === 'bow' ? 0.25 : 0.1));
    // The other hand: what you are drinking or smoking, up to your mouth for each sip.
    mine.step(hand.held, dt, { shoulder: V(0.2, -0.36, 0.02), rest: V(0.25, -0.25 - 0.25 * (me.reload > 0 ? 1 : 0), 0.46), pocket: V(0.3, -0.55, 0.3), mouth: V(0, -0.1, 0.26), lift: hand.lift, eyes: true });
    if (!mine.up) mine.held.mesh.visible = false;          // your hand is back on the gun, out of sight, and the smoke with it
    sideHand.updateMatrixWorld(true);
    G.tip = mine.up && mine.held.smoking && mine.held.k > 0.9 ? sideHand.localToWorld(mine.held.tip()) : null;
    bots.forEach((b, i) => pose(b, M.players[i + 1], dt, G.t));
    // Yours, for the friends on your ride (showing.js): a few by themselves, drawn for them and not for you.
    M.balls.filter(b => b.p === me).slice(0, 8).forEach((b, i) => { const o = mineAir[i] ??= shown(Object.assign(new THREE.Mesh(balls.geometry, new THREE.MeshBasicMaterial()), { visible: false, userData: { mine: true } })); if (!o.parent) scene.add(o); o.position.set(b.x, b.y, b.z); o.scale.setScalar(0.06); o.material.color.setHex(me.color); });
    mineAir.forEach((o, i) => { if (i >= M.balls.filter(b => b.p === me).length) o.removeFromParent(); });
    // Paint in the air: a streak the way it goes.
    let n = 0;
    for (const b of M.balls) if (n < BALLS && !(b.p === me && Math.hypot(b.x - me.x, b.z - me.z) < 2)) { const v = Math.hypot(b.vx, b.vy, b.vz); one.position.set(b.x, b.y, b.z); one.quaternion.setFromUnitVectors(up, dir.set(b.vx, b.vy, b.vz).divideScalar(v)); const r = b.big ? 0.09 : b.arrow ? 0.03 : 0.045; one.scale.set(r, r, b.big ? 0.11 : b.arrow ? 0.4 : 0.2); one.updateMatrix(); balls.setMatrixAt(n, one.matrix); balls.setColorAt(n++, tint.setHex(b.p.color)); }
    balls.count = n; balls.instanceMatrix.needsUpdate = balls.instanceColor.needsUpdate = true;
    n = 0;
    for (const d of wet) { d[4] -= 11 * dt; d[0] += d[3] * dt; d[1] += d[4] * dt; d[2] += d[5] * dt; d[6] -= dt; }
    for (let i = wet.length; i--;) if (wet[i][6] <= 0) wet.splice(i, 1);
    for (const d of wet) { one.position.set(d[0], d[1], d[2]); one.quaternion.identity(); one.scale.setScalar(Math.min(1, d[6] * 3)); one.updateMatrix(); drops.setMatrixAt(n, one.matrix); drops.setColorAt(n++, tint.setHex(d[7])); }
    drops.count = n; drops.instanceMatrix.needsUpdate = drops.instanceColor.needsUpdate = true;
    const used = { beer: 0, smoke: 0, spliff: 0 };
    for (const i of M.items) { const o = itemG[i.kind][used[i.kind]++]; if (!o) continue; o.visible = true; o.position.set(i.x, i.y, i.z); const T = o.userData.top; T.position.y = 0.62 + Math.sin(G.t * 2.2 + i.x) * 0.06; o.rotation.y = G.t * 1.4; }
    for (const k2 in itemG) itemG[k2].forEach((o, i) => { if (i >= used[k2]) o.visible = false; });
    words(dt, M, me, g, zoomed);
  }
  function words(dt, M, me, g, zoomed) {
    const spread = (g.scatter + me.bloom + Math.hypot(me.vx, me.vz) * 0.0011) * M.loose(me), px = Math.max(4, Math.min(60, spread / Math.tan(camera.getEffectiveFOV() * Math.PI / 360) * innerHeight / 2)), gap = `${px + (g.kind === 'draw' ? (1 - me.draw) * 14 : 0)}`;
    cross.style.display = me.out > 0 ? 'none' : 'block';
    [[+gap, -1], [-1, +gap], [-gap - 8, -1], [-1, -gap - 8]].forEach(([x, y], i) => { ticks[i].style.transform = `translate(${x}px,${y}px)`; });
    G.hit = Math.max(0, G.hit - dt * 2.6); hitEl.style.opacity = G.hit; hitEl.style.color = css(me.color);
    const on = me.out > 0 ? null : aimedOn(M, me); put(who, on ? on.name : ''); if (on) who.style.color = css(on.color);
    ticks.concat(dot).forEach(e => { e.style.background = on ? '#ff5a4a' : '#fff'; });
    if (G.bigT > 0) { G.bigT -= dt; big.style.opacity = Math.min(1, G.bigT * 4); } else if (me.out > 0) { big.textContent = ''; } else big.style.opacity = 0;
    for (const f of G.feed) f[2] -= dt;
    G.feed = G.feed.filter(f => f[2] > 0).slice(-6);
    const lines = JSON.stringify(G.feed.map(f => [f[0], f[1]]));
    if (lines !== G.lines) { G.lines = lines; feed.replaceChildren(...G.feed.map(([t, col]) => { const d = document.createElement('div'); d.textContent = t; d.style.color = col; return d; })); }
    const clock = Math.max(0, Math.ceil(M.left)), time = `${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, '0')}`, rows = M.teams ? [[TEAMS[me.team].name + ' (you)', M.score[me.team], TEAMS[me.team].color], [TEAMS[1 - me.team].name, M.score[1 - me.team], TEAMS[1 - me.team].color]] : M.standing().map(p => [p.name, p.tags, p.color]);
    const sig = `${time}|${rows}`;
    if (sig !== tally) { tally = sig; table.replaceChildren(...[[`${time} · first to ${M.to}`, '', 0xffffff], ...rows].map(([a, b, col], i) => { const d = document.createElement('div'); d.textContent = i ? `${b}  ${a}` : a; d.style.color = css(col); if (a === 'You') d.style.fontWeight = 900; return d; })); }
    put(ammo, me.out > 0 ? `Back in ${Math.max(1, Math.ceil(me.out))}` : me.reload > 0 ? `${g.name} · loading…` : `${g.name}${g.mag ? ` · ${me.mag}/${g.mag}` : me.draw ? ` · ${Math.round(me.draw * 100)}%` : ''}${me.shield > 0 && M.count <= 0 ? ' · can\'t be hit yet' : ''}`);
    legs.style.width = `${me.legs * 100}%`; legs.style.background = me.legs < 0.25 ? '#ef4444' : '#4ade80';
    const f = me.fx, parts = [];
    if (f.beer > 0.05) parts.push(`🍺 ${Math.round(POWER.beer.speed * f.beer * 100)}% faster, looser aim`);
    if (f.smoke > 0.05) parts.push(`🚬 ${Math.round(POWER.smoke.aim * f.smoke * 100)}% steadier, shorter sprint`);
    put(fxEl, parts.join('   '));
    drawMask(dt);
  }
  // Where the smoke comes from (activities.js): your cigarette's end and your mouth.
  const smoke = () => { if (!G) return null; const f = V(0, 0, -1).applyQuaternion(camera.quaternion), m = camera.position.clone().addScaledVector(f, 0.25); m.y -= 0.1; return { tip: G.tip, mouth: m, dir: [f.x, f.z], big: bag.weed() ? 1.5 : 1 }; };
  const best = F => Math.max(0, ...['ffa', 'team'].map(m => rec()[recKey(m, F.c)]?.best ?? 0)), sign = F => F.sign ?? F;
  return {
    start, stop, frame, took, smoke, on: () => !!G,
    match: () => G?.M, look(yaw, pitch = 0) { if (G) { G.yaw = yaw; G.pitch = pitch; } },   // for poking at from the browser console
    at: P => FIELDS.find(F => Math.hypot(P.x - sign(F).x, P.z - sign(F).z) < 6) ?? null, field: () => F,
    note: (m, F) => { const r = rec()[recKey(m, F.c)]; return r?.played ? ` · won ${r.won} of ${r.played}, best ${r.best} tags` : ''; },
    // Leaving takes a second press, so an Esc meant for the mouse doesn't throw the match away.
    quit() { if (!G || G.done || G.t - G.quitAt < 2.5) return true; G.quitAt = G.t; toast('Press ◯ or Esc again to leave the match.', 2.5); return false; },
    help: (pad, touch) => touch && !pad ? 'Drag to look · stick to run · Fire · Hop · Duck (running: slide) · Gun to change · Load' : pad ? 'R2 fire · ✕ hop · L2 or R3 duck, running: slide · △ change gun · □ reload' : 'Click to lock the mouse · click fire · Space hop · Shift duck, running: slide · F change gun · R reload · Q scope',
    marks: full => FIELDS.map(F => ({ x: sign(F).x, z: sign(F).z, color: '#db2777', icon: '🎨', kind: 'games', label: full && `${F.name}: paintball against the riders${best(F) ? ` (best ${best(F)} tags)` : ''}` })),
    spots: () => FIELDS.map(F => ({ name: F.name, x: sign(F).x, z: sign(F).z })),
  };
}
