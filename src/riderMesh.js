// The rider as drawn on the bike: body, head, hair and beard, and the clothes from apparel.js. bikeMesh.js calls
// dressRider() and moves the limbs every frame (poseBike). Arms and legs are bones: each is drawn as a few pieces along
// the same line (a sleeve, then bare arm, then a glove's cuff), so a short sleeve or short shorts show skin past them.
// Clothes have their own materials, kept in `dyed` with their clean colour, so mud and rain can tint them (tint()).
// Local axes as the bike's: +z forward, +y up, +x the rider's left.
import * as THREE from 'three';
import { CLOTH, SKIN, HAIR_COLOR, START, START_LOOK, wearing } from './apparel.js';
import { blingMaterial, glitter } from './bling.js';

const UP = new THREE.Vector3(0, 1, 0);
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const MUD = new THREE.Color(0x5a4632);

// Cloth prints, drawn once on a small canvas each.
const prints = {};
function print(name) {
  if (prints[name]) return prints[name];
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), fill = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (name.startsWith('plaid')) {
    const [base, a, b] = name === 'plaid-red' ? ['#a8262b', 'rgba(20,30,25,0.55)', 'rgba(240,220,160,0.5)'] : ['#2f5a3a', 'rgba(15,20,45,0.55)', 'rgba(230,200,60,0.45)'];
    fill(base, 0, 0, 64, 64);
    for (const o of [0, 32]) { fill(a, o + 4, 0, 14, 64); fill(a, 0, o + 4, 64, 14); fill(b, o + 24, 0, 2, 64); fill(b, 0, o + 24, 64, 2); }
  } else if (name === 'tiedye') {
    const hues = [0, 35, 55, 120, 200, 280];
    for (let r = 46; r > 0; r -= 3) { g.fillStyle = `hsl(${hues[(r / 3 | 0) % hues.length]},75%,58%)`; g.beginPath(); g.ellipse(32 + r * 0.15, 32, r, r * 0.8, r * 0.2, 0, 7); g.fill(); }
  } else if (name === 'aloha') {
    fill('#1f3550', 0, 0, 64, 64);
    for (const [x, y, col] of [[12, 14, '#f2d6a0'], [44, 10, '#e07a5a'], [30, 38, '#f2d6a0'], [8, 50, '#e07a5a'], [52, 46, '#f2d6a0']]) {
      g.fillStyle = '#3f7a4a'; g.beginPath(); g.ellipse(x + 6, y + 6, 8, 3, 0.7, 0, 7); g.fill();
      g.fillStyle = col; for (let p = 0; p < 5; p++) { g.beginPath(); g.ellipse(x + 4 * Math.cos(p * 1.26), y + 4 * Math.sin(p * 1.26), 4, 2.5, p * 1.26, 0, 7); g.fill(); }
    }
  } else if (name === 'team') {
    for (const [y, col] of [[0, '#f2d22a'], [16, '#1d5fd1'], [30, '#e83f8a'], [44, '#111111'], [52, '#f2d22a']]) fill(col, 0, y, 64, 16);
    g.fillStyle = '#ffffff'; for (let x = 0; x < 64; x += 8) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 4, 22); g.lineTo(x + 8, 30); g.fill(); }
  } else if (name === 'pile-cobolt') {
    fill('#1f6ba3', 0, 0, 64, 64);                       // curly wool: lighter curls with dark gaps between them
    let s = 11; const roll = n => (s = s * 16807 % 2147483647) % n;
    for (let i = 0; i < 260; i++) fill(i % 2 ? 'rgba(85,165,215,0.4)' : 'rgba(8,22,40,0.5)', roll(64), roll(64), 1 + roll(3), 1 + roll(2));
  } else if (name === 'checker') {
    for (let x = 0; x < 64; x += 8) for (let y = 0; y < 64; y += 8) fill((x + y) % 16 ? '#f2f2ee' : '#1c1c1e', x, y, 8, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(name === 'checker' ? 1 : 2, 1);
  return prints[name] = t;
}

// A material for a piece of clothing (its print or its colour), or for its trim.
export function clothMaterial(item, trim = false) {
  if (item.bling) return blingMaterial(trim === (item.bling === 'gold') ? 'ice' : 'gold');   // iced out: gold or diamonds, the trim the other
  const m = new THREE.MeshLambertMaterial(item.pattern && !trim ? { color: 0xffffff, map: print(item.pattern) } : { color: trim ? item.trim ?? item.color : item.color });
  m.userData.clean = m.color.clone();
  return m;
}

// Shapes on a parent, positioned (and scaled) in its frame.
function mesh(parent, geometry, mat, at, scale) {
  const m = new THREE.Mesh(geometry, mat);
  m.castShadow = true;
  if (at) m.position.copy(at);
  if (scale) m.scale.set(...scale);
  parent.add(m);
  return m;
}
const ball = (parent, mat, r, at, scale) => mesh(parent, new THREE.SphereGeometry(r, 14, 10), mat, at, scale);
const box = (parent, mat, w, h, d, at) => mesh(parent, new THREE.BoxGeometry(w, h, d), mat, at);
function stick(parent, mat, r, a, b, sides = 12) {
  const m = mesh(parent, new THREE.CylinderGeometry(r, r, 1, sides), mat);
  const d = b.clone().sub(a);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.scale.y = d.length();
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  return m;
}
// A dome over a head of radius r: thetaLength 0.5π is the top half. Tilted back by tilt, so the front edge rides higher.
function dome(parent, mat, r, theta, tilt, at, scale) {
  const m = mesh(parent, new THREE.SphereGeometry(r, 16, 9, 0, Math.PI * 2, 0, theta), mat, at, scale);
  m.rotation.x = tilt;
  return m;
}

// ---- Head pieces, shared with the found clothes and the Kit tab's pictures (itemMesh.js). r is the head's radius;
// the group's origin is the head's centre, facing +z. ----
export function hat(item, r, mat = clothMaterial(item), trim = clothMaterial(item, true)) {
  const g = new THREE.Group(), o = v(0, 0, 0), k = item.kind;
  if (k === 'cycling' || k === 'flipped' || k === 'fivepanel' || k === 'trucker') {
    dome(g, mat, r * 1.07, Math.PI / 2, -0.25, v(0, r * 0.11, 0), k === 'fivepanel' ? [1.02, 0.85, 1.02] : undefined);
    const long = k === 'cycling' || k === 'flipped' ? 0.85 : 1.15, peak = box(g, k === 'flipped' ? trim : mat, r * 1.25, r * 0.11, r * long, v(0, r * 0.29, r * 1.12));
    if (k === 'flipped') { peak.rotation.x = -1.25; peak.position.set(0, r * 0.62, r * 0.95); }
    if (k === 'trucker') box(g, trim, r * 1.1, r * 0.55, r * 0.12, v(0, r * 0.62, r * 0.84)).rotation.x = -0.3;   // the white front panel
    if (k === 'fivepanel') box(g, trim, r * 1.6, r * 0.1, r * 0.1, v(0, r * 0.35, r * 0.95));                      // the strap
  } else if (k === 'bucket') {
    dome(g, mat, r * 1.1, Math.PI / 2, -0.12, v(0, r * 0.05, 0), [1, 0.95, 1]);
    mesh(g, new THREE.CylinderGeometry(r * 1.12, r * 1.65, r * 0.32, 18, 1, true), mat, v(0, r * 0.1, -r * 0.05)).material.side = THREE.DoubleSide;
  } else if (k === 'bandana') {
    dome(g, mat, r * 1.04, Math.PI * 0.52, -0.35, o);
    ball(g, mat, r * 0.22, v(0, r * 0.1, -r * 1.02));
  } else if (k === 'beanie') {
    dome(g, mat, r * 1.08, Math.PI / 2, -0.2, v(0, r * 0.1, 0), [1, 1.3, 1]);
    mesh(g, new THREE.TorusGeometry(r * 1.06, r * 0.13, 6, 18), mat, v(0, r * 0.18, -r * 0.02)).rotation.x = Math.PI / 2 - 0.2;
  } else if (k === 'helmet') {
    // A helmet, not a cap: a tall shell of foam that stands well off the head, longer behind than in front, with a
    // rim round its edge, vent slots running front to back over the top, a short visor tipped down over the brow
    // and straps down to the chin.
    const shell = dome(g, mat, r * 1.3, Math.PI * 0.55, -0.12, v(0, r * 0.02, -r * 0.08), [1, 1.05, 1.18]);
    const R = r * 1.3, edge = Math.PI * 0.55;
    mesh(shell, new THREE.TorusGeometry(R * Math.sin(edge), r * 0.05, 5, 24), trim, v(0, R * Math.cos(edge), 0)).rotation.x = Math.PI / 2;   // the rim, on the shell
    for (const [x, len] of [[-0.62, 0.9], [-0.22, 1.25], [0.22, 1.25], [0.62, 0.9]]) {
      const vent = box(g, trim, r * 0.13, r * 0.05, r * len, v(x * r, r * (1.36 - 0.42 * x * x), -r * 0.1));
      vent.rotation.set(-0.12, 0, -x * 0.55);
    }
    box(g, trim, r * 1.1, r * 0.05, r * 0.36, v(0, r * 0.48, r * 1.42)).rotation.x = 0.32;    // visor, tipped down
    for (const s of [-1, 1]) stick(g, trim, r * 0.035, v(s * r * 0.92, r * 0.05, -r * 0.05), v(s * r * 0.3, -r * 1.02, r * 0.55));
  } else if (k === 'skate') {
    dome(g, mat, r * 1.25, Math.PI * 0.58, -0.1, v(0, r * 0.05, 0), [1, 0.95, 1.05]);
  }
  return g;
}
export function glasses(item, r, mat = clothMaterial(item), lens = clothMaterial(item, true)) {
  const g = new THREE.Group(), y = r * 0.18, z = r * 0.97;
  if (item.kind === 'wrap') {
    const band = mesh(g, new THREE.CylinderGeometry(r * 1.03, r * 1.03, r * 0.33, 18, 1, true, -1.15, 2.3), lens, v(0, y, 0));
    band.material.side = THREE.DoubleSide;
    box(g, mat, r * 1.5, r * 0.07, r * 0.1, v(0, y + r * 0.17, z - r * 0.05));
  } else if (item.kind === 'specs') {
    for (const s of [-1, 1]) mesh(g, new THREE.TorusGeometry(r * 0.2, r * 0.03, 5, 14), mat, v(s * r * 0.36, y, z));
  } else {
    for (const s of [-1, 1]) box(g, lens, r * 0.5, r * 0.32, r * 0.06, v(s * r * 0.33, y, z));
    box(g, mat, r * 1.6, r * 0.07, r * 0.07, v(0, y + r * 0.16, z));
  }
  return g;
}
// A shoe for clipless pedals: a foot-shaped upper on a lugged sole, a heel cup and toe cap in the trim, closed by laces, straps
// or straps with a ratchet on top. Everything is in metres before the rider's size k.
function cycling(g, item, k, w, l, mat, trim, skin) {
  const flat = color => { const m = new THREE.MeshLambertMaterial({ color }); m.userData.clean = m.color.clone(); return m; };
  // the foot from above, heel to toe: [z, half width], and how high the upper stands there
  const foot = [[-0.49, 0.2], [-0.45, 0.31], [-0.34, 0.37], [-0.12, 0.35], [0.1, 0.42], [0.26, 0.48], [0.38, 0.42], [0.46, 0.27], [0.495, 0.1]];
  const tall = [0.05, 0.062, 0.066, 0.064, 0.054, 0.042, 0.034, 0.028, 0.022].map(y => y * k), N = 10;
  const sole = item.sole == null ? trim : flat(item.sole), base = 0.016 * k;
  const outline = (grow, from = 0, to = foot.length - 1) => {
    const side = foot.slice(from, to + 1), s = new THREE.Shape();
    side.forEach(([z, x], i) => s[i ? 'lineTo' : 'moveTo'](x * w * grow, -z * l * (1 + (grow - 1) / 3)));
    [...side].reverse().forEach(([z, x]) => s.lineTo(-x * w * grow, -z * l * (1 + (grow - 1) / 3)));
    return s;
  };
  mesh(g, new THREE.ExtrudeGeometry(outline(1.08), { depth: base * 0.7, bevelEnabled: false }).rotateX(-Math.PI / 2), sole, v(0, base * 0.35, 0));
  for (const z of [-0.4, -0.31, 0.2, 0.3, 0.4]) box(g, sole, w * (z === 0.4 ? 0.6 : 0.78), base * 0.7, 0.012 * k, v(0, base * 0.2, z * l));   // the lugs
  // the upper: rings from heel to toe, each an arch over the foot; `shell` lays a piece of the same shape over it, grown a little
  const shell = (m, from, to, grow, lift = 1) => {
    const pos = [], idx = [];
    for (let i = from; i <= to; i++) for (let j = 0; j <= N; j++) {
      const a = j / N * Math.PI, c = Math.cos(a), x = Math.sign(c) * Math.abs(c) ** 0.55 * foot[i][1] * w * grow;
      pos.push(x, base + Math.sin(a) ** 0.7 * tall[i] * grow * lift, foot[i][0] * l * (1 + (grow - 1) / 3));
    }
    for (let i = 0; i < to - from; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    for (let j = 1; j < N; j++) { const e = (to - from) * (N + 1); idx.push(0, j + 1, j, e, e + j, e + j + 1); }          // both ends closed
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, i) => i % 3 ? [] : [0, 0]), 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return mesh(g, geo, m, v(0, 0, 0));
  };
  const open = item.close === 'sandal';
  shell(open ? skin : mat, 0, 8, open ? 0.93 : 1);
  shell(open ? mat : trim, 0, 2, 1.035, 0.7);          // the heel cup
  if (!open) shell(trim, 6, 8, 1.05, 0.95);            // the toe cap
  const top = z => { let i = 0; while (i < 7 && foot[i + 1][0] < z) i++; const f = (z - foot[i][0]) / (foot[i + 1][0] - foot[i][0]); return [base + tall[i] + (tall[i + 1] - tall[i]) * f, (tall[i + 1] - tall[i]) / ((foot[i + 1][0] - foot[i][0]) * l), 2 * w * (foot[i][1] + (foot[i + 1][1] - foot[i][1]) * f)]; };
  const over = (m, z, wide, t, deep, x = 0, turn = 0) => { const [y, slope] = top(z), o = box(g, m, wide, t, deep, v(x, y + t * 0.3, z * l)); o.rotation.set(-Math.atan(slope), turn, 0); return o; };
  if (!item.close || item.close === 'lace') {
    const lace = flat(item.lace ?? 0xd8d8d2);
    over(trim, 0.06, w * 0.34, 0.004 * k, l * 0.3);    // the tongue
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) over(lace, -0.06 + i * 0.058, w * 0.44, 0.0045 * k, 0.0055 * k, 0, s * 0.24);   // laces, crossed
    for (const s of [-1, 1]) over(lace, -0.09, w * 0.26, 0.005 * k, 0.006 * k, s * w * 0.13, s * 0.7);                                    // the bow
  } else {
    const strap = (i, z) => {                          // a band over the foot, from sole to sole
      const [y, , wide] = top(z), pts = Array.from({ length: 9 }, (_, j) => { const a = j / 8 * Math.PI, c = Math.cos(a); return [Math.sign(c) * Math.abs(c) ** 0.55 * wide / 2 * 1.04, base + Math.sin(a) ** 0.7 * (y - base) * 1.05]; });
      for (let j = 0; j < 8; j++) { const [x0, y0] = pts[j], [x1, y1] = pts[j + 1]; box(g, open ? mat : trim, Math.hypot(x1 - x0, y1 - y0) * 1.08, 0.003 * k, 0.026 * k, v((x0 + x1) / 2, (y0 + y1) / 2, z * l)).rotation.z = Math.atan2(y1 - y0, x1 - x0); }
    };
    (open ? [0.27, 0.1, -0.12] : [0.2, 0.07, -0.07]).forEach((z, i) => strap(i, z));
    if (item.close === 'buckle') { over(flat(0xb9bdc4), -0.07, w * 0.34, 0.009 * k, 0.02 * k, w * 0.12); over(flat(0x26262a), -0.07, w * 0.16, 0.013 * k, 0.014 * k, w * 0.2); }
  }
}
// A shoe, its sole on the group's origin, toe towards +z. k is the rider's size; skin shows in a sandal.
// A grill over the teeth: an upper and a lower row in gold, set with diamonds, showing between the lips. r is the head's
// radius; the group's origin is the head's centre, facing +z.
export function grill(item, r, mat = clothMaterial(item), trim = clothMaterial(item, true)) {
  const g = new THREE.Group(), arc = 1.1;
  for (const [y, m, t] of [[-0.4, mat, 0.075], [-0.53, trim, 0.06]]) {
    const row = new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, r * t, 6, 14, arc).rotateX(Math.PI / 2).rotateY(arc / 2 - Math.PI / 2), m);
    row.position.y = y * r;
    row.scale.set(1, 1.5, 1);
    g.add(row);
  }
  return g;
}
export function shoe(item, k = 1, mat = clothMaterial(item), trim = clothMaterial(item, true), skin = new THREE.MeshLambertMaterial({ color: SKIN[2] })) {
  const g = new THREE.Group(), w = 0.095 * k, l = 0.26 * k, kind = item.kind;
  if (kind !== 'cleat') box(g, kind === 'skate' || kind === 'hitop' ? trim : mat === trim ? mat : trim, w * 1.04, 0.018, l * 1.02, v(0, 0.009, 0));   // sole
  if (kind === 'sandal') {
    box(g, skin, w * 0.9, 0.04, l * 0.95, v(0, 0.035, 0));
    for (const z of [-0.06, 0.04]) box(g, mat, w * 1.02, 0.014, 0.025, v(0, 0.05, z * k));
  } else if (kind === 'cleat') {
    cycling(g, item, k, w, l, mat, trim, skin);
  } else {
    const h = kind === 'hitop' ? 0.1 : kind === 'boot' ? 0.11 : 0.055;
    box(g, mat, w, h, l * 0.97, v(0, 0.018 + h / 2, -0.005));
    if (kind === 'hitop') box(g, trim, w * 1.02, 0.03, 0.05 * k, v(0, 0.035, l * 0.44));          // the rubber toe cap
    if (kind === 'skate' && !item.pattern) for (const s of [-1, 1]) box(g, trim, 0.004, 0.02, 0.09 * k, v(s * w / 2, 0.045, -0.02)).rotation.x = -0.35;   // the side stripe
  }
  return g;
}

// Hair on a head of radius r (origin the head's centre); hatted is true when something covers the top.
function hair(g, style, mat, r, hatted) {
  const top = !hatted;
  if (style === 'bald') return;
  if (style === 'buzz' && top) dome(g, mat, r * 1.015, Math.PI * 0.5, -0.3, v(0, 0, 0));
  if (['short', 'mullet', 'ponytail', 'bun'].includes(style) && top) dome(g, mat, r * 1.05, Math.PI * 0.52, -0.38, v(0, 0, 0));
  if (style === 'shaggy' || style === 'long') dome(g, mat, r * (top ? 1.1 : 1.02), Math.PI * 0.62, -0.5, v(0, -r * 0.02, -r * 0.02), [1, 1.05, 1]);
  if (style === 'curly') for (let i = 0; i < 11; i++) {
    const a = i * 2.4, up = 0.35 + 0.55 * ((i * 7) % 11) / 11;
    if (top || up < 0.6) ball(g, mat, r * 0.32, v(Math.cos(a) * r * Math.sqrt(1 - up * up), r * up, Math.sin(a) * r * Math.sqrt(1 - up * up) - r * 0.15));
  }
  if (style === 'afro') ball(g, mat, r * 1.32, v(0, r * 0.3, -r * 0.15));
  if (style === 'mullet') ball(g, mat, r * 0.5, v(0, -r * 0.75, -r * 0.72), [1.3, 1.6, 0.6]);
  if (style === 'long') ball(g, mat, r * 0.6, v(0, -r * 0.95, -r * 0.7), [1.6, 2.1, 0.7]);
  if (style === 'ponytail') { ball(g, mat, r * 0.2, v(0, 0, -r * 1.05)); ball(g, mat, r * 0.18, v(0, -r * 0.45, -r * 1.12), [1, 2.4, 1]); }
  if (style === 'bun') ball(g, mat, r * 0.3, v(0, r * 0.75, -r * 0.75));
}
function beard(g, style, mat, stubble, r) {
  const jaw = (mat, R, from) => mesh(g, new THREE.SphereGeometry(R, 14, 7, Math.PI / 2 - 1.25, 2.5, from * Math.PI, (1 - from) * Math.PI * 0.92), mat);
  const lip = () => box(g, mat, r * 0.75, r * 0.13, r * 0.16, v(0, -r * 0.33, r * 0.95));
  if (style === 'stubble') jaw(stubble, r * 1.01, 0.56);
  if (style === 'moustache') lip();
  if (style === 'goatee') { lip(); ball(g, mat, r * 0.28, v(0, -r * 0.82, r * 0.55), [1, 1.2, 0.9]); }
  if (style === 'chops') { lip(); for (const s of [-1, 1]) ball(g, mat, r * 0.3, v(s * r * 0.82, -r * 0.35, r * 0.3), [0.5, 1.4, 1]); }
  if (style === 'full' || style === 'big') { jaw(mat, r * 1.06, 0.55); lip(); ball(g, mat, r * 0.42, v(0, -r * 0.78, r * 0.5)); }
  if (style === 'big') ball(g, mat, r * 0.55, v(0, -r * 1.25, r * 0.55), [1.2, 1.5, 0.9]);
}

// Dress a rider on the bike. L is the bike's layout for this rider's size k; who is { kit, look }. Returns the body
// (a group that moves as one), the limbs (bones of pieces, re-aimed by poseBike), where a helmet lamp goes, and the
// clothes' materials (for tint()).
export function dressRider(bike, L, who, pedal, k) {
  const look = { ...START_LOOK, ...who?.look }, on = wearing({ ...START, ...who?.kit }, pedal);
  const item = slot => on[slot] && on[slot] !== 'none' ? CLOTH[on[slot]] : null;
  const top = item('top'), bottoms = item('bottoms'), socks = item('socks'), shoes = item('shoes');
  const dyed = [], skin = new THREE.MeshLambertMaterial({ color: SKIN[look.skin] ?? SKIN[2] });
  const hairCol = HAIR_COLOR[look.hairColor] ?? HAIR_COLOR.brown, hairMat = new THREE.MeshLambertMaterial({ color: hairCol });
  const stubble = new THREE.MeshLambertMaterial({ color: new THREE.Color(SKIN[look.skin] ?? SKIN[2]).lerp(new THREE.Color(hairCol), 0.5) });
  const cloth = (it, trim) => { const m = clothMaterial(it, trim); dyed.push(m); return m; };
  const topM = cloth(top), topTrim = cloth(top, true), botM = cloth(bottoms), botTrim = cloth(bottoms, true);
  const V = p => v(p[0], p[1], p[2]);
  const hip = V(L.hip), neck = V(L.shoulder).setX(0), spine = neck.clone().sub(hip).normalize(), back = v(0, spine.z, -spine.y);
  const body = new THREE.Group();
  bike.add(body);

  // Torso and hips.
  const R = 0.125 * k, chestTop = neck.clone().addScaledVector(spine, 0.02);
  const chest = stick(body, topM, R, hip.clone().addScaledVector(spine, 0.05), chestTop);
  if (top.pattern) chest.material.map = chest.material.map;   // prints wrap round the chest
  ball(body, top.kind === 'tank' ? skin : topM, R, chestTop, top.kind === 'tank' ? [1.15, 0.7, 0.9] : [1.35, 0.8, 1]);   // shoulders
  if (top.kind === 'tank') ball(body, topM, R * 0.98, chestTop.clone().addScaledVector(spine, -0.02), [1.05, 0.75, 0.95]);
  ball(body, botM, 0.13 * k, hip.clone().addScaledVector(spine, 0.04), [1.15, 0.9, 1]);
  const front = (along, out) => hip.clone().addScaledVector(spine, along).addScaledVector(back, -out);
  const collar = (m, r = 0.055) => mesh(body, new THREE.TorusGeometry(r * k, 0.014 * k, 6, 16), m, neck.clone().addScaledVector(spine, 0.06)).quaternion.setFromUnitVectors(v(0, 0, 1), spine);
  if (top.kind === 'pocket') box(body, topTrim, 0.07 * k, 0.08 * k, 0.012, front(0.36 * k, R)).position.x = 0.055 * k;
  if (top.kind === 'graphic') box(body, topTrim, 0.13 * k, 0.1 * k, 0.012, front(0.3 * k, R)).quaternion.setFromUnitVectors(UP, spine);
  if (top.kind === 'ringer' || top.kind === 'jersey' || top.kind === 'fleece') collar(topTrim, top.kind === 'ringer' ? 0.055 : 0.06);
  if (top.kind === 'fleece') box(body, topTrim, 0.05 * k, 0.12 * k, 0.012, front(0.39 * k, R)).quaternion.setFromUnitVectors(UP, spine);   // the snap placket
  if (top.kind === 'shell') { collar(topM, 0.07); stick(body, topTrim, 0.006, front(0.06, R + 0.003), front(0.43 * k, R + 0.003)); }
  if (top.kind === 'pile') {                             // the Sköll jacket: a high-loft wool body, tough black panels over the shoulders, a tall collar
    const face = (x, along, out = 0) => front(along * k, Math.sqrt(R ** 2 - (x * k) ** 2) + out).setX(x * k), plain = color => new THREE.MeshLambertMaterial({ color });
    mesh(body, new THREE.SphereGeometry(R, 16, 6, 0, Math.PI * 2, 0, Math.PI * 0.36), topTrim, chestTop, [1.37, 0.84, 1.04]).quaternion.setFromUnitVectors(UP, spine.clone().addScaledVector(back, 0.35).normalize());
    stick(body, topM, R * 1.06, hip.clone().addScaledVector(spine, 0.025 * k).addScaledVector(back, 0.018 * k), hip.clone().addScaledVector(spine, 0.13 * k).addScaledVector(back, 0.004 * k));   // the longer back
    stick(body, topM, 0.07 * k, neck.clone().addScaledVector(spine, 0.06 * k), neck.clone().addScaledVector(spine, 0.155 * k));
    stick(body, topTrim, 0.007 * k, face(0.02, 0.08, 0.004), face(0.02, 0.44, 0.004), 6);                  // the zip, off centre
    box(body, plain(0xc23a4a), 0.012 * k, 0.045 * k, 0.012, face(0.02, 0.4, 0.012)).quaternion.setFromUnitVectors(UP, spine);   // its woven pull
    for (const s of [-1, 1]) stick(body, topTrim, 0.007 * k, face(s * 0.09, 0.13, 0.003), face(s * 0.085, 0.25, 0.003), 6);   // hand pockets
    box(body, plain(0x2aa5dc), 0.014 * k, 0.014 * k, 0.006, face(0.07, 0.34, 0.002)).quaternion.setFromUnitVectors(UP, spine);   // the maker's mark
    for (let i = 0; i < 5; i++) {                        // the embroidery: an arc of stitches on the right shoulder
      const a = 0.5 + i * 0.5, d = v(-0.62 + 0.16 * Math.cos(a), 0.72, 0.12 + 0.2 * Math.sin(a)).normalize();
      ball(body, plain(i % 2 ? 0xe9e4da : 0xc23a4a), 0.007 * k, chestTop.clone().add(v(d.x * R * 1.35, d.y * R * 0.85, d.z * R * 1.03)));
    }
  }
  if (top.kind === 'shirt') for (const s of [-1, 1]) box(body, topM, 0.06 * k, 0.012, 0.05 * k, neck.clone().addScaledVector(spine, 0.04).add(v(s * 0.04 * k, 0, 0.05 * k))).rotation.z = s * 0.5;
  if (bottoms.kind === 'gshorts') mesh(body, new THREE.TorusGeometry(0.135 * k, 0.012 * k, 6, 20), botTrim, hip.clone().addScaledVector(spine, 0.1)).quaternion.setFromUnitVectors(v(0, 0, 1), spine);

  // Head, neck, face, hair and beard, then the hat and glasses.
  const headR = 0.105 * (0.6 + 0.4 * k), head = neck.clone().addScaledVector(spine, 0.19 * k).add(v(0, 0.04 * k, 0.02 * k));
  const neckM = stick(body, skin, 0.045 * k, neck.clone().addScaledVector(spine, 0.04), head), headM = ball(body, skin, headR, head);
  const face = new THREE.Group();
  face.position.copy(head);
  body.add(face);
  const eyeM = new THREE.MeshLambertMaterial({ color: 0x1c1c1e }), hatItem = item('head'), glass = item('eyes');
  if (!glass) for (const s of [-1, 1]) ball(face, eyeM, headR * 0.12, v(s * headR * 0.38, headR * 0.15, headR * 0.93));
  hair(face, look.hair, hairMat, headR, !!hatItem && look.hair !== 'afro');
  beard(face, look.beard, hairMat, stubble, headR);
  if (hatItem) { const h = hat(hatItem, headR, cloth(hatItem), cloth(hatItem, true)); if (look.hair === 'afro' && hatItem.kind !== 'bandana') h.position.y = headR * 0.4; face.add(h); }
  if (glass) face.add(glasses(glass, headR, cloth(glass), cloth(glass, true)));
  const mouth = item('mouth');
  if (mouth) face.add(grill(mouth, headR, cloth(mouth), cloth(mouth, true)));

  // In first person (main.js) the head, neck, hair, hat and glasses are hidden, and so is the torso (below); the eye is a
  // helmet camera 35 cm over the head and 34 cm back, looking down past where the chest was to the bars, hands and knees.
  const hide = [neckM, headM, face], sleeves = [];
  const eye = new THREE.Object3D();
  eye.position.copy(head).add(v(0, 0.35 * k, -0.34 * k));
  body.add(eye);
  // Where a cat rides on your shoulders (animals.js, given a treat): lying across the back of them behind the neck, head to the left.
  const perch = new THREE.Object3D();
  perch.position.copy(chestTop).addScaledVector(back, R * 0.55).add(v(-0.13 * k, -0.01 * k, 0));
  perch.rotation.y = Math.PI / 2;
  body.add(perch);

  // Carried things.
  const carry = item('carry');
  if (carry?.kind === 'hippack') {
    box(body, cloth(carry), 0.22 * k, 0.1 * k, 0.08 * k, hip.clone().addScaledVector(spine, 0.06).addScaledVector(back, 0.15 * k)).quaternion.setFromUnitVectors(UP, spine);
    mesh(body, new THREE.TorusGeometry(0.142 * k, 0.01 * k, 5, 20), cloth(carry, true), hip.clone().addScaledVector(spine, 0.06)).quaternion.setFromUnitVectors(v(0, 0, 1), spine);
  }
  if (carry?.kind === 'daypack') {
    box(body, cloth(carry), 0.26 * k, 0.34 * k, 0.12 * k, hip.clone().addScaledVector(spine, 0.27 * k).addScaledVector(back, R + 0.03 * k)).quaternion.setFromUnitVectors(UP, spine);
    for (const s of [-1, 1]) stick(body, cloth(carry, true), 0.012 * k, chestTop.clone().add(v(s * 0.08 * k, 0, 0)).addScaledVector(back, -R * 0.9), hip.clone().addScaledVector(spine, 0.2).add(v(s * 0.1 * k, 0, 0)).addScaledVector(back, -R * 0.95));
  }
  if (carry?.kind === 'musette') {
    // Slung over the right shoulder, the strap across the chest and the back, the bag lying flat on the small of the
    // back on the left, tipped with the spine (it used to hang in the air beside the saddle).
    const bagAt = hip.clone().addScaledVector(spine, 0.13 * k).addScaledVector(back, R * 0.95).add(v(-0.1 * k, 0, 0));
    const shoulder = chestTop.clone().add(v(0.09 * k, 0, 0)), strap = cloth(carry, true);
    stick(body, strap, 0.01 * k, shoulder.clone().addScaledVector(back, -R * 0.75), hip.clone().addScaledVector(spine, 0.12 * k).addScaledVector(back, -R * 0.55).add(v(-0.15 * k, 0, 0)));
    stick(body, strap, 0.01 * k, hip.clone().addScaledVector(spine, 0.12 * k).addScaledVector(back, -R * 0.55).add(v(-0.15 * k, 0, 0)), bagAt.clone().add(v(-0.1 * k, 0.04 * k, 0)));
    stick(body, strap, 0.01 * k, shoulder.clone().addScaledVector(back, R * 0.8), bagAt.clone().addScaledVector(spine, 0.08 * k).add(v(0.05 * k, 0, 0)));
    box(body, cloth(carry), 0.22 * k, 0.2 * k, 0.05 * k, bagAt).quaternion.setFromUnitVectors(UP, spine);
  }
  if (carry?.kind === 'neckerchief') {
    const n = neck.clone().addScaledVector(spine, 0.05);
    mesh(body, new THREE.TorusGeometry(0.05 * k, 0.018 * k, 6, 14), cloth(carry), n).quaternion.setFromUnitVectors(v(0, 0, 1), spine);
    mesh(body, new THREE.ConeGeometry(0.05 * k, 0.09 * k, 4), cloth(carry), n.clone().addScaledVector(back, -0.06 * k).addScaledVector(spine, -0.05 * k)).rotation.x = Math.PI;
  }

  // Limbs: pieces along each bone, from its start (0) to its end (1). The bike moves them; they hang off the bike.
  const piece = (list, m, r, t0, t1) => { const s = stick(bike, m, r, v(0, 0, 0), v(0, 1, 0)); s.userData.t = [t0, t1]; list.push(s); };
  const len = bottoms.len ?? 0.6, sleeve = top.sleeve ?? 0.3, hands = item('hands'), wrist = item('wrist');
  const handMat = hands ? cloth(hands) : skin, socksMat = socks ? cloth(socks) : null, socksTrim = socks ? cloth(socks, true) : null;
  const wide = bottoms.kind === 'baggies' || bottoms.kind === 'cargo' ? 1.15 : bottoms.kind === 'lycra' ? 0.97 : 1.05;
  const limbs = [-1, 1].map(s => {
    const L = { thigh: [], shin: [], arm: [] };
    // Thigh: the shorts to their hem (a frayed or turned-up hem in the trim colour), then bare leg.
    piece(L.thigh, botM, 0.068 * k * wide, 0, Math.min(1, len));
    if (len < 1 && bottoms.trim && bottoms.kind !== 'gshorts') piece(L.thigh, botTrim, 0.07 * k * wide, len - 0.05, len);
    if (len < 1) piece(L.thigh, skin, 0.058 * k, len - 0.02, 1);
    // Shin: trousers (the drive side rolled up to mid-shin), the sock from the shoe up, bare leg between.
    const rolled = bottoms.roll && s < 0, legTo = len > 1 ? (rolled ? 0.5 : 1) : 0;
    if (legTo) piece(L.shin, botM, 0.06 * k * wide, 0, legTo);
    if (rolled) piece(L.shin, botTrim, 0.066 * k, 0.43, 0.53);
    const sockFrom = !socks ? 1 : socks.kind === 'tube' ? 0.35 : 0.68;
    if (legTo < 1 && sockFrom > legTo) piece(L.shin, skin, 0.045 * k, legTo, sockFrom);
    if (socks && legTo < 1) {
      piece(L.shin, socksMat, 0.048 * k, Math.max(legTo, sockFrom), 1);
      if (socks.trim && sockFrom >= legTo) for (const t of socks.kind === 'tube' ? [0.39, 0.46] : [0.72]) piece(L.shin, socksTrim, 0.05 * k, t, t + 0.035);
    }
    // Arm: the sleeve (with its cuff), bare arm, a watch or band on the wrist, a glove's cuff. The elbow is halfway
    // (bone2), so a piece that crosses it is drawn as two.
    const armPiece = (m, r, t0, t1) => { if (t0 < 0.5 && t1 > 0.5) { piece(L.arm, m, r, t0, 0.5); piece(L.arm, m, r, 0.5, t1); } else piece(L.arm, m, r, t0, t1); };
    const loft = top.kind === 'pile' ? 1.15 : 1;          // thick wool
    if (sleeve > 0) armPiece(topM, 0.046 * k * loft, 0, sleeve);
    if (top.kind === 'pile') {                           // the panel down the outside and back of the lower sleeve (half round), and a bound cuff
      const r = 0.0475 * k * loft;
      armPiece(topTrim, r, 0.54, 0.93);
      L.arm.at(-1).geometry = new THREE.CylinderGeometry(r, r, 1, 8, 1, true, s * 0.5 - 1.1, 2.2);
      armPiece(topTrim, r, 0.93, sleeve);
    }
    if (sleeve > 0 && sleeve < 0.9 && top.kind === 'ringer') armPiece(topTrim, 0.048 * k, sleeve - 0.05, sleeve);
    if (sleeve > 0.9 && top.trim && top.kind !== 'shell' && top.kind !== 'pile') armPiece(topTrim, 0.047 * k, sleeve - 0.04, sleeve);
    if (sleeve < 1) armPiece(skin, 0.038 * k, Math.max(0, sleeve - 0.02), 1);
    if (wrist && (wrist.kind === 'watch' ? s > 0 : s < 0)) armPiece(cloth(wrist), 0.043 * k, 0.86, 0.9);
    if (wrist?.bling && s > 0) armPiece(cloth(wrist, true), 0.054 * k, 0.868, 0.89);   // the bust-down bezel
    if (hands) armPiece(handMat, 0.044 * k, 0.9, 0.98);
    L.elbow = ball(bike, sleeve > 0.5 ? topM : skin, (sleeve > 0.5 ? 0.046 * loft : 0.038) * k, v(0, 0, 0));
    L.knee = ball(bike, len >= 1 ? botM : skin, 0.05 * k, v(0, 0, 0));
    L.hand = ball(bike, handMat, 0.045 * k, v(0, 0, 0));
    L.hand.scale.set(0.8, 1, 1.12);           // a fist is longer than it is wide
    // Two fingers on the brake lever (bikeMesh pulls them in) and a thumb on the shifter (it flicks with each shift), in a
    // group that sits on the grip and turns with the bars. Fingerless gloves leave the fingers bare.
    const digits = hands?.kind === 'fingerless' ? skin : handMat;
    L.grip = new THREE.Group(); L.fingers = new THREE.Group(); L.thumb = new THREE.Group();
    bike.add(L.grip);
    L.grip.add(L.fingers, L.thumb);
    L.fingers.position.set(-s * 0.03 * k, 0.03 * k, 0.01 * k);
    mesh(L.fingers, new THREE.BoxGeometry(0.04 * k, 0.02 * k, 0.075 * k).translate(0, 0, 0.0375 * k), digits);
    L.thumb.position.set(-s * 0.045 * k, -0.005 * k, 0);
    mesh(L.thumb, new THREE.BoxGeometry(0.018 * k, 0.018 * k, 0.05 * k).translate(0, 0, 0.025 * k), digits);
    L.shoe = shoe(shoes, k, cloth(shoes), cloth(shoes, true), skin);
    L.shoe.position.y = -0.03;
    bike.add(L.shoe);
    if (who?.fingers) { L.fist = makeHand(k, handMat, digits); bike.add(L.fist); L.hand.visible = false; }   // on foot: a real hand (setHand)
    return L;
  });
  // A cigarette and a can or snack for the left hand (bikeMesh and activities.js hold them and bring them to the mouth).
  const { cig, held } = handItems();
  bike.add(cig, held);
  limbs[1].cig = cig;
  limbs[1].held = held;
  // Iced out (bling.js): the grill glistens with the head; socks and watch with their own pieces, which stretch as the limbs move.
  glitter(face, 6000);
  for (const L of limbs) for (const list of [L.shin, L.arm]) for (const m of list) if (m.material.userData.bling) glitter(m, 160);
  // The torso (chest, shoulders, hips and what is on them): hidden too in first person on the bike (Finn, 2026-12-20: "the belly of
  // the rider is kind of in the way ... you should just see the knees and the hands"), so the view is of bars, hands, knees and legs.
  const torso = body.children.filter(m => !hide.includes(m) && m !== eye && m !== perch);
  return { body, limbs, dyed, hide, torso, sleeves, eye, perch, face, mouth: head.clone().add(v(0, -0.045 * k, headR * 0.95)), lampAt: head.clone().add(v(0, 0.05 * k + (hatItem?.kind === 'helmet' ? 0.03 : 0), 0.12 * k)) };
}

// A hand for the figure on foot, seen close in first person (Finn, 2026-12-21: "what the arms do ... arms and the fingers"): a palm,
// four fingers in two rows that curl, and a thumb. Along +z from the wrist, the thumb to +x, the back of the hand to +y.
function makeHand(k, palmMat, fingerMat) {
  const hand = new THREE.Group(), put = (g, w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w * k, h * k, d * k).translate(x * k, y * k, z * k), m); g.add(o); return o; };
  // Four fingers as one mesh: the middle ones longest.
  const row = (g, thick, len, m) => {
    const parts = [0.027, 0.009, -0.009, -0.027].map((x, i) => { const l = len * [0.93, 1.05, 1, 0.8][i]; return new THREE.BoxGeometry(0.0155 * k, thick * k, l * k).translate(x * k, 0, l * k / 2).toNonIndexed(); });
    const geo = new THREE.BufferGeometry();
    for (const name of ['position', 'normal']) geo.setAttribute(name, new THREE.BufferAttribute(new Float32Array(parts.flatMap(q => [...q.attributes[name].array])), 3));
    g.add(new THREE.Mesh(geo, m));
  };
  put(hand, 0.072, 0.027, 0.08, 0, 0, 0.005, palmMat);
  put(hand, 0.05, 0.034, 0.03, 0, 0, -0.045, palmMat);   // the heel of the hand, into the wrist
  const near = new THREE.Group(), far = new THREE.Group(), thumb = new THREE.Group();
  near.position.set(0, 0, 0.043 * k); far.position.set(0, 0, 0.038 * k); thumb.position.set(0.032 * k, 0, -0.018 * k);
  row(near, 0.018, 0.04, fingerMat); row(far, 0.0165, 0.036, fingerMat);
  put(thumb, 0.019, 0.02, 0.058, 0, 0, 0.029, fingerMat);
  near.add(far); hand.add(near, thumb);
  hand.userData = { near, far, thumb };
  hand.matrixAutoUpdate = false;
  return hand;
}
// Sets L's hand at `at` on the end of the forearm from `elbow`. s: 1 the left hand, -1 the right. curl: 0 open to 1 a fist.
// flat: 0 the back of the hand faces out (an arm hanging), 1 it faces up (hands ahead of you).
const hx = new THREE.Vector3(), hy = new THREE.Vector3(), hz = new THREE.Vector3();
export function setHand(L, at, elbow, s, curl, flat = 0) {
  const f = L.fist;
  if (!f) return;
  hz.copy(at).sub(elbow).normalize();
  hy.set(s * (1 - flat), flat, 0.001).addScaledVector(hz, -hz.dot(hy)).normalize();   // the back of the hand
  hx.crossVectors(hy, hz);                              // for the right hand this is the thumb's side; the left is its mirror
  f.matrix.makeBasis(s > 0 ? hx.negate() : hx, hy, hz).setPosition(at.x, at.y, at.z);
  f.matrixWorldNeedsUpdate = true;
  const { near, far, thumb } = f.userData;
  near.rotation.x = 0.1 + 1.25 * curl; far.rotation.x = 0.15 + 1.5 * curl;
  thumb.rotation.set(0.25 + 0.5 * curl, 0.55 - 0.85 * curl, 0);
}

// What a hand holds, riding, flying or in a boat: a cigarette (filter, paper and a glowing end, along +z with the filter at
// the origin, its paper scaled by what is left: burnDown) and a can (beer or coffee) or a snack bar, coloured as it comes out
// (wear() below). Both start hidden.
export function handItems() {
  const lam = c => new THREE.MeshLambertMaterial({ color: c }), put = (g, geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o); return o; };
  const cig = new THREE.Group();
  put(cig, new THREE.CylinderGeometry(0.0045, 0.0045, 0.022, 6).rotateX(Math.PI / 2).translate(0, 0, 0.011), lam(0xc98a4a));
  const paper = put(cig, new THREE.CylinderGeometry(0.0045, 0.0045, 0.06, 6).rotateX(Math.PI / 2).translate(0, 0, 0.03), lam(0xf2efe6));
  const ember = put(cig, new THREE.CylinderGeometry(0.0047, 0.0047, 0.005, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a1f }));
  paper.position.z = 0.022; ember.position.z = 0.082;
  // A vape in the same place (smokeLook shows one or the other): a body and a mouthpiece at the lips' end (the origin).
  const vape = new THREE.Group(), vBody = put(vape, new THREE.BoxGeometry(1, 1, 1), lam(0x2563eb)), vTip = put(vape, new THREE.BoxGeometry(1, 1, 1), lam(0x111827));
  vape.visible = false; cig.add(vape);
  cig.userData = { paper, ember, filter: cig.children[0], vape, vBody, vTip };
  cig.visible = false;
  const held = new THREE.Group(), heldCan = new THREE.Group();
  const canBody = put(heldCan, new THREE.CylinderGeometry(0.033, 0.033, 0.12, 10), lam(0xf1f1ee));
  const canBand = put(heldCan, new THREE.CylinderGeometry(0.0335, 0.0335, 0.03, 10), lam(0xc62828));
  canBand.position.y = 0.01;
  const bar = put(held, new THREE.BoxGeometry(0.035, 0.11, 0.016), lam(0x1f5130));
  held.add(heldCan);
  held.userData = { can: heldCan, bar, body: canBody, band: canBand };
  held.visible = false;
  return { cig, held };
}
// The can or snack in `held` dressed as `look` ({ what: 'can' | 'snack', color, band }) says.
export function wear(held, look) {
  const H = held.userData, can = look.what === 'can';
  H.can.visible = can; H.bar.visible = !can;
  if (H.color !== look.color) { H.color = look.color; (can ? H.body : H.bar).material.color.setHex(look.color); H.band.material.color.setHex(look.band ?? 0xffffff); }
}

// Put a bone's pieces between a and b.
export function bone(list, a, b) {
  for (const m of list) {
    const [t0, t1] = m.userData.t, p = a.clone().lerp(b, t0), q = a.clone().lerp(b, t1), d = q.clone().sub(p);
    m.position.copy(p).addScaledVector(d, 0.5);
    m.scale.y = Math.max(1e-4, d.length());
    if (d.lengthSq() > 1e-12) m.quaternion.setFromUnitVectors(UP, d.normalize());
  }
}

// A smoke in the hand dressed as its kind K (snacks.js SMOKES): a cigarette in its filter and paper, or a vape (a Geek Bar's flat
// box, a Krave's or a JUUL's slim stick) in its colours, with nothing lit. Only redone when the kind changes.
export function smokeLook(cig, K) {
  const U = cig.userData;
  if (!K || U.kind === K) return;
  U.kind = K;
  const v = !!K.vape;
  U.filter.visible = U.paper.visible = U.ember.visible = !v; U.vape.visible = v;
  if (v) {
    const box = K.shape === 'box', w = box ? 0.024 : 0.011, d = box ? 0.012 : 0.009, len = box ? 0.075 : 0.09, tip = box ? 0.016 : 0.012;
    U.vTip.scale.set(w * 0.55, d * 0.8, tip); U.vTip.position.set(0, 0, tip / 2);
    U.vBody.scale.set(w, d, len); U.vBody.position.set(0, 0, tip + len / 2);
    U.vBody.material.color.setHex(K.paper); U.vTip.material.color.setHex(K.filter);
  } else { U.filter.material.color.setHex(K.filter); U.paper.material.color.setHex(K.paper); }
}

// A cigarette burnt down to `left` (0 to 1): the paper shortens and the glowing end follows it.
export function burnDown(cig, left) {
  const { paper, ember, kind } = cig.userData, k = kind?.vape ? 1 : Math.max(0.05, left);   // a vape doesn't burn down
  paper.scale.z = k;
  ember.position.z = 0.022 + 0.06 * k;
}

// Put a bone's pieces from a through the joint m to b: the first half of the bone (t up to 0.5) from a to m, the rest from m to b.
// list.cut (0 to 1) leaves out the part of the limb nearer a than that: first person on the bike cuts the top of the arms
// off at the shoulder end (Finn, 2026-12-20: "the shoulders still look like they're a little bit in the way ... just the arms").
export function bone2(list, a, m, b) {
  for (const piece of list) {
    const t1 = piece.userData.t[1], t0 = Math.min(t1, Math.max(piece.userData.t[0], list.cut || 0)), lo = t1 <= 0.5 + 1e-9, s = lo ? 0 : 0.5;
    const p = lo ? a.clone().lerp(m, t0 * 2) : m.clone().lerp(b, (t0 - s) * 2), q = lo ? a.clone().lerp(m, t1 * 2) : m.clone().lerp(b, (t1 - s) * 2), d = q.clone().sub(p);
    piece.position.copy(p).addScaledVector(d, 0.5);
    piece.scale.y = Math.max(1e-4, d.length());
    if (d.lengthSq() > 1e-12) piece.quaternion.setFromUnitVectors(UP, d.normalize());
  }
}

// The joint between two bones of lengths l1 and l2 from a to b (an elbow or a knee), bent towards the direction `toward`.
// Out of reach, the limb is straight.
export function joint(a, b, l1, l2, toward) {
  const ab = b.clone().sub(a), d = Math.max(1e-6, ab.length()), u = ab.clone().divideScalar(d);
  const along = Math.min(l1, Math.max(0, (l1 * l1 + d * d - l2 * l2) / (2 * d)));
  const out = d >= l1 + l2 ? 0 : Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const side = toward.clone().addScaledVector(u, -toward.dot(u));
  if (side.lengthSq() < 1e-9) side.set(0, -1, 0).addScaledVector(u, u.y);
  return a.clone().addScaledVector(u, d >= l1 + l2 ? d * l1 / (l1 + l2) : along).addScaledVector(side.normalize(), out);
}

// Mud and rain on the clothes: dirt (0 to 1) browns them, wet (0 to 1) darkens them.
export function tint(dyed, dirt, wet) {
  for (const m of dyed) m.color.copy(m.userData.clean).lerp(MUD, Math.min(1, dirt) * 0.5).multiplyScalar(1 - 0.25 * wet);
}
