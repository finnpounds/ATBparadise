// How each kind of part looks: one builder per part type, shared by the bike (bikeMesh.js), the parts
// found at stashes (itemMesh.js) and the parts gallery (parts.html). Real sizes, in metres. Low-poly but
// with the detail that tells parts apart: toothed rings and cogs, a derailleur's parallelogram and
// jockey wheels, the cage of a bear-trap pedal, a Brooks saddle's rivets and springs.
//
// Every builder is (part, M, options) => THREE.Group. part is the catalogue entry; M(color) gives a
// material (the caller owns and disposes materials). Each group's meshes are merged per material
// (bake), so a detailed part still costs a handful of draw calls.
// Axes match the bike: +z forward, +y up, -x is the rider's right (the drive side).
//
// What each style is based on. Looked up on 2026-12-17: the SunTour XC-II has a taller cage than the
// MKS XC-III, toothed plates with tall teeth over shorter ones, and a two-bolt cage (The Radavist);
// the MKS Lambda is 120 × 75 mm and the Sylvan Touring 94 × 63 mm (SCV Imports); the Paul Neo-Retro
// is a wide-profile cantilever with long T-section arms after the Mafac Tandem (Paul Component); the
// Brooks B67 has a steel frame with springs, a single rail and tubular steel rivets (Brooks); the Selle
// Anatomica X1 has a long slot down the middle and a tension bolt under the nose (Road Bike Rider);
// the Wald 137 is 15 × 10 × 4.75 inches. The rest (which saddles have copper rivets, which cantilevers
// are wide or low profile, grip patterns, crank arm shapes, bolt circles) is from memory.
import * as THREE from 'three';

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = v(0, 1, 0);
export const TOOTH = 0.00202;       // pitch radius per tooth: a 12.7 mm chain pitch / 2π
const SILVER = 0xc4c8cf, BLACK = 0x1c1c1e, STEEL = 0x8d9096, COPPER = 0xb87333, RUBBER = 0x26262a;

// ---- small shape helpers ----
function put(g, geometry, m, at = [0, 0, 0], turn = [0, 0, 0]) {
  const o = new THREE.Mesh(geometry, m);
  o.position.set(...at);
  o.rotation.set(...turn);
  o.castShadow = true;
  g.add(o);
  return o;
}
const box = (g, m, [w, h, d], at, turn) => put(g, new THREE.BoxGeometry(w, h, d), m, at, turn);
const ball = (g, m, r, at, seg = 8) => put(g, new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), m, at);
// A round rod from a to b (Vector3s); r2 tapers it.
function rod(g, m, r, a, b, seg = 8, r2 = r) {
  const o = put(g, new THREE.CylinderGeometry(r2, r, a.distanceTo(b), seg), m);
  o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  return o;
}
// A flat bar from a to b: w wide across, t thick (t lies along `flat`, default x).
function bar(g, m, w, t, a, b, flat = v(1, 0, 0)) {
  const d = b.clone().sub(a), len = d.length(), o = put(g, new THREE.BoxGeometry(t, len, w), m);
  o.position.copy(a).add(b).multiplyScalar(0.5);
  const y = d.normalize(), x = flat.clone().sub(y.clone().multiplyScalar(flat.dot(y))).normalize(), z = x.clone().cross(y);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return o;
}
// A disc whose axis runs along x.
const discX = (g, m, r, t, x = 0, y = 0, z = 0, seg = 14) => put(g, new THREE.CylinderGeometry(r, r, t, seg), m, [x, y, z], [0, 0, Math.PI / 2]);
// A ring around the x axis.
const hoopX = (g, m, R, r, at = [0, 0, 0], seg = 16) => put(g, new THREE.TorusGeometry(R, r, 5, seg), m, at, [0, Math.PI / 2, 0]);

// A toothed ring with its axis along x, centred on x = 0: chainrings, cogs, jockey wheels.
// windows cuts round holes in a wide web, like the lightening holes in a big cog.
export function gearGeometry(teeth, inner, thick, windows = 0) {
  const pitch = teeth * TOOTH, h = 0.0042, step = Math.PI * 2 / teeth, s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = i * step, p = (r, t) => [Math.cos(a + t * step) * r, Math.sin(a + t * step) * r];
    if (i === 0) s.moveTo(...p(pitch - h * 0.6, 0)); else s.lineTo(...p(pitch - h * 0.6, 0));
    s.lineTo(...p(pitch + h * 0.5, 0.3));
    s.lineTo(...p(pitch + h * 0.5, 0.55));
    s.lineTo(...p(pitch - h * 0.6, 0.85));
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const web = pitch - h - inner;
  if (windows && web > 0.022) for (let i = 0; i < windows; i++) {
    const a = (i + 0.5) / windows * Math.PI * 2, r = inner + web / 2, w = new THREE.Path();
    w.absarc(Math.cos(a) * r, Math.sin(a) * r, web * 0.28, 0, Math.PI * 2, true);
    s.holes.push(w);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 5 });
  geo.translate(0, 0, -thick / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

// Merge every mesh under g that shares a material into one mesh, so a detailed part draws cheaply.
// Meshes marked userData.keep (they move by themselves) are left alone.
export function bake(g) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), groups = new Map();
  g.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.keep) return;
    let k = o.parent;
    while (k !== g) { if (k.userData.keep) return; k = k.parent; }
    if (!groups.has(o.material)) groups.set(o.material, []);
    groups.get(o.material).push(o);
  });
  for (const [m, list] of groups) {
    if (list.length < 2) continue;
    const pos = [], nor = [];
    for (const o of list) {
      const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      pos.push(geo.attributes.position.array);
      nor.push(geo.attributes.normal.array);
      geo.dispose();
      o.geometry.dispose();
      o.removeFromParent();
    }
    const join = arrays => {
      const out = new Float32Array(arrays.reduce((n, a) => n + a.length, 0));
      let at = 0;
      for (const a of arrays) { out.set(a, at); at += a.length; }
      return out;
    };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(join(pos), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(join(nor), 3));
    const merged = new THREE.Mesh(geo, m);
    merged.castShadow = true;
    g.add(merged);
  }
  // Empty groups left behind are harmless but untidy.
  const empty = [];
  g.traverse(o => { if (o !== g && o.isGroup && !o.children.length && !o.userData.keep) empty.push(o); });
  empty.forEach(o => o.removeFromParent());
  return g;
}

// ---- looks by part id, where the catalogue's own fields don't say enough ----
const PEDAL = {
  'suntour-xc-ii': 'beartrap', 'mks-sylvan-touring': 'quill', 'mks-lambda': 'ribbed', 'mks-allways': 'ribbed',
  'wellgo-mg1': 'pins', 'crank-brothers-stamp': 'pins', 'mks-gr9': 'blocks', 'shimano-pd-m737': 'spd', 'shimano-pd-m520': 'spd',
  'shimano-pd-m324': 'spdPlatform', 'time-atac': 'atac', 'onza-ho': 'onza',
};
// shape: 'leather' (a stretched hide on a frame), 'padded', 'cambium'; rivets: 'steel' | 'copper' | 'big';
// springs; slot (a cut-out down the middle); kick (how far the tail turns up).
const SADDLE = {
  'brooks-b17': { shape: 'leather', rivets: 'steel' }, 'brooks-b17-black': { shape: 'leather', rivets: 'steel' },
  'brooks-b67': { shape: 'leather', rivets: 'steel', springs: true }, 'brooks-flyer': { shape: 'leather', rivets: 'steel', springs: true },
  'brooks-swift': { shape: 'leather', rivets: 'copper' }, 'selle-san-marco-regal': { shape: 'leather', rivets: 'big' },
  'gilles-berthoud-aspin': { shape: 'leather', rivets: 'steel' }, 'selle-anatomica-x1': { shape: 'leather', rivets: 'steel', slot: true },
  'brooks-c17': { shape: 'cambium' },
  'selle-italia-flite': { shape: 'padded', thin: true, kick: 0.25 }, 'selle-italia-turbo': { shape: 'padded', kick: 0.1 },
  'selle-san-marco-rolls': { shape: 'padded', kick: 0.15 }, 'wtb-sst': { shape: 'padded', kick: 0.3 },
  'wtb-rocket-v': { shape: 'padded', kick: 0.55 }, 'wtb-speed-v': { shape: 'padded', kick: 0.4 },
};
// Wide-profile cantilevers stick their arms far out; low-profile ones stand nearly upright.
const CANTI = { 'paul-neo-retro': 'wide', 'mafac-cantilever': 'wide', 'dia-compe-986': 'wide', 'tektro-cr720': 'wide', 'tektro-oryx': 'wide' };
const TSECTION = { 'paul-neo-retro': true, 'paul-motolite': true, 'paul-mini-moto': true };
const GRIP = {
  'oury-black': 'ribbed', 'oury-olive': 'ribbed', 'ritchey-true-grip': 'ribbed', 'pdw-whiskey': 'leather', 'brooks-slender': 'leather',
  'esi-chunky-orange': 'chunky', 'cork': 'cork', 'odi-mushroom-red': 'mushroom', 'ergon-gc1': 'wing', 'ergon-gp1': 'wing',
  'grab-on-foam': 'foam', 'odi-ruffian-blue': 'lockon',
};
// Flange radius of each hub, metres; large-flange hubs make the spokes start further out.
const FLANGE = { 'hope-pro-4': 0.031, 'chris-king-classic': 0.024, 'industry-nine-hydra': 0.029, 'onyx-vesper': 0.03, 'white-industries-mi5': 0.026 };

// ---- drivetrain ----

// Chainrings, spider and both arms. Origin on the axle. The right arm points down (-y) at x = -armX.
export function crankset(part, M, { crank = 0.17, armX = 0.072 } = {}) {
  const g = new THREE.Group(), alloy = M(part.color ?? SILVER), bolt = M(STEEL);
  const rings = [...(part.rings ?? [40])].sort((a, b) => b - a), n = rings.length, arms = part.arms ?? 5;
  const ringX = i => -0.045 - (n - 1 - i) * 0.007;
  const modern = arms === 4 && (part.year ?? 0) >= 2010 || part.color === 0x26262a;
  // Bolt circles: 110/74 on the early triples, 94/58 once the granny went to 22 or less, 104/64 on 4-arm cranks.
  const outer = arms === 4 ? 0.052 : n > 1 && rings[n - 1] <= 22 ? 0.047 : n === 1 ? 0.065 : 0.055;
  const inner = arms === 4 ? 0.032 : n > 1 && rings[n - 1] <= 22 ? 0.029 : 0.037;
  rings.forEach((teeth, i) => {
    const granny = n === 3 && i === 2, pitch = teeth * TOOTH;
    const hole = Math.max((granny ? inner : outer) - 0.007, pitch - (granny ? 0.016 : 0.022));
    put(g, gearGeometry(teeth, hole, 0.0028), i === 0 && n > 1 ? alloy : M(part.color === 0x26262a ? 0x3a3a3e : STEEL), [ringX(i), 0, 0]);
    // tabs from the bolt circle out to each ring
    for (let k = 0; k < arms; k++) {
      const a = (k / arms) * Math.PI * 2 + 0.3, r0 = granny ? inner : outer;
      if (hole > r0) bar(g, M(STEEL), 0.012, 0.0028, v(ringX(i), Math.cos(a) * (r0 - 0.003), Math.sin(a) * (r0 - 0.003)), v(ringX(i), Math.cos(a) * (hole + 0.003), Math.sin(a) * (hole + 0.003)));
    }
  });
  const sx = n > 1 ? ringX(1) : ringX(0) - 0.003;
  for (let k = 0; k < arms; k++) {               // spider arms, and the chainring bolts at their tips
    const a = (k / arms) * Math.PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a);
    bar(g, alloy, 0.011, 0.006, v(sx, c * 0.016, s * 0.016), v(sx, c * outer, s * outer));
    discX(g, bolt, 0.0042, (n - 1) * 0.007 + 0.006, ringX(0) + (n - 1) * 0.0035, c * outer, s * outer, 6);
    if (n === 3) discX(g, bolt, 0.0035, 0.008, ringX(2), c * inner, s * inner, 6);
  }
  if (n === 3) for (let k = 0; k < arms; k++) {  // the granny ring's own little bolt circle
    const a = (k / arms) * Math.PI * 2 + 0.3;
    bar(g, alloy, 0.008, 0.005, v(ringX(2), 0, 0), v(ringX(2), Math.cos(a) * inner, Math.sin(a) * inner));
  }
  // Arms: a flat taper from a round boss to the pedal eye. Older forged arms are slim; newer hollow ones wide.
  const arm = new THREE.Shape(), w0 = modern ? 0.019 : 0.016, w1 = modern ? 0.012 : 0.009;
  arm.moveTo(-w0, 0);
  arm.absarc(0, 0, w0, Math.PI, Math.PI * 2, false);
  arm.lineTo(w1, crank);
  arm.absarc(0, crank, w1, 0, Math.PI, false);
  arm.lineTo(-w0, 0);
  for (const s of [-1, 1]) {
    const geo = new THREE.ExtrudeGeometry(arm, { depth: 0.013, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 6 });
    geo.translate(0, 0, -0.0065);
    geo.rotateY(Math.PI / 2);
    if (s < 0) geo.rotateX(Math.PI);
    put(g, geo, alloy, [s * armX, 0, 0]);
    discX(g, M(STEEL), 0.009, 0.004, s * (armX + 0.009), 0, 0, 10);   // crank bolt cap
  }
  bar(g, alloy, 0.016, 0.006, v(-0.064, 0, 0), v(sx, 0, 0));          // the arm's root, out to the spider
  discX(g, M(STEEL), 0.008, armX * 2, 0, 0, 0, 8);                     // the bottom-bracket spindle (hidden in the frame on a bike)
  return bake(g);
}

// One pedal: its body centred on the origin, the spindle along x. s is the side (-1 right, +1 left);
// the outer end of the pedal is at x = s * w/2.
export function pedal(part, M, s = 1) {
  const g = new THREE.Group(), [w, l] = part.size ?? [0.09, 0.08], c = M(part.color ?? SILVER), dark = M(BLACK), steel = M(STEEL);
  const style = PEDAL[part.id] ?? 'ribbed';
  const barrel = r => discX(g, steel, r, w * 0.92, 0, 0, 0, 10);
  // a plate across the pedal with teeth on its top and bottom edges
  const toothed = (z, h, teeth, tall) => {
    const sh = new THREE.Shape(), step = w / teeth;
    sh.moveTo(-w / 2, -h / 2);
    for (let i = 0; i < teeth; i++) {
      const x = -w / 2 + i * step, t = tall && i % 2 ? 0.0055 : 0.0032;
      sh.lineTo(x + step * 0.35, -h / 2 - t); sh.lineTo(x + step * 0.65, -h / 2 - t); sh.lineTo(x + step, -h / 2);
    }
    sh.lineTo(w / 2, h / 2);
    for (let i = teeth - 1; i >= 0; i--) {
      const x = -w / 2 + i * step, t = tall && i % 2 ? 0.0055 : 0.0032;
      sh.lineTo(x + step * 0.65, h / 2 + t); sh.lineTo(x + step * 0.35, h / 2 + t); sh.lineTo(x, h / 2);
    }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.0028, bevelEnabled: false });
    geo.translate(0, 0, z - 0.0014);
    put(g, geo, c);
  };
  if (style === 'beartrap' || style === 'quill') {
    const bear = style === 'beartrap', h = bear ? 0.024 : 0.018;
    toothed(l / 2, h, bear ? 6 : 9, bear);
    toothed(-l / 2, h, bear ? 6 : 9, bear);
    for (const e of [-1, 1]) box(g, c, [0.004, h * 0.8, l], [e * w / 2, 0, 0]);    // end plates
    barrel(0.0105);
    if (!bear) bar(g, c, 0.008, 0.004, v(s * w / 2, h / 2, l / 2 - 0.004), v(s * w / 2, h / 2 + 0.012, l / 2 - 0.012)); // the quill
    if (bear) box(g, c, [w * 0.7, 0.004, 0.006], [0, -h / 2 + 0.002, -l / 2 + 0.008]);  // the bar behind the cage
  } else if (style === 'spd' || style === 'atac' || style === 'onza') {
    barrel(0.009);
    box(g, c, [w * 0.7, 0.02, l * 0.75], [0, 0, 0]);
    if (style === 'spd') for (const y of [-1, 1]) for (const z of [-1, 1]) box(g, steel, [w * 0.55, 0.005, 0.008], [0, y * 0.012, z * l * 0.32]);   // the claws, both sides
    if (style === 'atac') for (const y of [-1, 1]) for (const z of [-1, 1]) discX(g, steel, 0.0035, w * 0.8, 0, y * 0.011, z * l * 0.3, 6);       // ATAC's two bars a side
    if (style === 'onza') for (const z of [-1, 1]) discX(g, M(0xe2b93b), 0.006, w * 0.5, 0, 0.011, z * l * 0.3, 8);                       // elastomers
    for (const e of [-1, 1]) box(g, c, [0.004, 0.014, l], [e * w / 2, 0, 0]);
  } else if (style === 'spdPlatform') {
    barrel(0.009);
    for (const z of [-1, 1]) box(g, c, [w, 0.016, 0.008], [0, 0, z * l / 2]);
    for (const e of [-1, 1]) box(g, c, [0.006, 0.016, l], [e * w / 2, 0, 0]);
    box(g, M(0x3a3c42), [w * 0.45, 0.02, l * 0.55], [0, 0.002, 0]);
    box(g, steel, [w * 0.35, 0.005, 0.008], [0, 0.013, l * 0.2]);
  } else if (style === 'blocks') {      // rubber blocks in a metal frame (MKS GR-9)
    barrel(0.009);
    for (const e of [-1, 1]) box(g, c, [0.005, 0.02, l], [e * w / 2, 0, 0]);
    for (const z of [-1, 1]) {
      box(g, M(RUBBER), [w * 0.95, 0.024, 0.022], [0, 0, z * l * 0.3]);
      for (let k = -2; k <= 2; k++) box(g, M(RUBBER), [0.004, 0.028, 0.02], [k * w * 0.18, 0, z * l * 0.3]);
    }
  } else {                              // a platform: ribbed (MKS Lambda, Allways) or with pins
    const t = style === 'pins' ? 0.013 : 0.017, sh = new THREE.Shape();
    sh.moveTo(-w / 2, -l / 2 + 0.008); sh.lineTo(-w / 2 + 0.008, -l / 2); sh.lineTo(w / 2 - 0.008, -l / 2); sh.lineTo(w / 2, -l / 2 + 0.008);
    sh.lineTo(w / 2, l / 2 - 0.008); sh.lineTo(w / 2 - 0.008, l / 2); sh.lineTo(-w / 2 + 0.008, l / 2); sh.lineTo(-w / 2, l / 2 - 0.008);
    sh.closePath();
    const hole = new THREE.Path();       // a big window through the middle
    hole.moveTo(-w * 0.28, -l * 0.3); hole.lineTo(w * 0.28, -l * 0.3); hole.lineTo(w * 0.28, l * 0.3); hole.lineTo(-w * 0.28, l * 0.3); hole.closePath();
    if (style === 'pins') sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false });
    geo.translate(0, 0, -t / 2);
    geo.rotateX(Math.PI / 2);
    put(g, geo, c);
    barrel(0.011);
    if (style === 'pins') for (const y of [-1, 1]) for (let k = 0; k < 4; k++) for (const z of [-1, 1]) {
      const x = -w * 0.36 + k * w * 0.24;
      put(g, new THREE.CylinderGeometry(0.0018, 0.0018, 0.006, 5), steel, [x, y * (t / 2 + 0.003), z * (l / 2 - 0.007)]);
    }
    else for (const y of [-1, 1]) for (let k = -2; k <= 2; k++) box(g, c, [w * 0.9, 0.003, 0.004], [0, y * (t / 2 + 0.0015), k * l * 0.18]);   // grip ridges
  }
  return bake(g);
}

// The sprockets on the rear hub, axis along x; largest cog inboard at x = -0.025, smallest outboard.
export function cassette(part, M) {
  const g = new THREE.Group(), cogs = [...(part.cogs ?? [18])].sort((a, b) => b - a), n = cogs.length;
  const width = Math.min(0.04, n * 0.0045), step = n > 1 ? width / (n - 1) : 0, c = M(part.color ?? SILVER);
  cogs.forEach((t, i) => put(g, gearGeometry(t, 0.0165, 0.0018, t >= 30 ? 5 : 0), i % 2 && n > 6 ? M(STEEL) : c, [-0.025 - i * step, 0, 0]));
  if (n > 1) discX(g, M(part.kind === 'freewheel' ? BLACK : STEEL), 0.0175, width, -0.025 - width / 2, 0, 0, 12);   // the body the cogs sit on
  hoopX(g, M(STEEL), 0.016, 0.0025, [-0.026 - width, 0, 0], 12);       // lockring
  return bake(g);
}

// The rear derailleur. Origin at the centre of the upper jockey wheel; lower is the lower jockey's
// offset from it (a Vector3). The hanger is above and behind, under the rear axle at (0, axleY, 0).
export function rearMech(part, M, { lower = v(0, -0.08, 0.03), axleY = 0.065 } = {}) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), dark = M(BLACK), steel = M(STEEL);
  const shadow = part.cage === 'shadow';
  for (const at of [v(0, 0, 0), lower]) {        // jockey wheels
    put(g, gearGeometry(11, 0.004, 0.005), dark, [at.x, at.y, at.z]);
    discX(g, steel, 0.004, 0.012, at.x, at.y, at.z, 6);
  }
  const top = v(0, 0.012, -0.004), bottom = lower.clone().add(v(0, -0.012, 0.004));
  for (const x of [-0.008, 0.008]) bar(g, x < 0 ? c : steel, 0.014, 0.002, top.clone().setX(x), bottom.clone().setX(x));   // cage plates
  const B = v(-0.014, axleY - 0.022, -0.012), P = shadow ? v(-0.006, 0.016, -0.03) : v(-0.018, 0.014, -0.03);
  discX(g, c, 0.013, 0.018, B.x, B.y, B.z, 10);   // the B-knuckle on the hanger, its spring inside
  box(g, c, [0.016, 0.018, 0.02], [P.x, P.y, P.z]);
  for (const y of [-0.006, 0.006]) rod(g, c, 0.004, B.clone().add(v(-0.004, y, 0)), P.clone().add(v(-0.004, y, 0)), 6);   // the parallelogram's links
  bar(g, c, 0.024, 0.007, B.clone().add(v(-0.01, 0, 0.002)), P.clone().add(v(-0.01, 0, 0.002)));      // its outer plate
  rod(g, c, 0.0035, P, v(0, 0.006, -0.003), 6);                                                      // P-knuckle to cage pivot
  rod(g, steel, 0.0032, B.clone().add(v(-0.006, 0.008, 0.004)), B.clone().add(v(-0.006, 0.014, 0.022)), 6);   // cable barrel adjuster
  return bake(g);
}

// The front derailleur. Origin at the middle of its cage, over the big ring; clamp is where the seat
// tube is (offset from the origin), seatDir the way up the seat tube, seatR the tube's radius.
export function frontMech(part, M, { clamp = v(0.06, 0.02, -0.03), seatDir = v(0, 1, 0), seatR = 0.016, tilt = 0.12 } = {}) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER);
  const cage = new THREE.Group();
  cage.rotation.x = tilt;
  g.add(cage);
  box(cage, c, [0.002, 0.024, 0.075], [-0.009, 0, 0]);      // outer plate
  box(cage, c, [0.002, 0.018, 0.06], [0.007, 0.003, 0]);    // inner plate
  box(cage, c, [0.018, 0.004, 0.01], [-0.001, 0.012, -0.03]);
  box(cage, c, [0.018, 0.004, 0.01], [-0.001, 0.012, 0.025]);
  const band = put(g, new THREE.TorusGeometry(seatR + 0.004, 0.004, 5, 14), c, [clamp.x, clamp.y, clamp.z]);
  band.quaternion.setFromUnitVectors(v(0, 0, 1), seatDir.clone().normalize());
  const reach = clamp.clone().add(v(-seatR - 0.004, 0, 0));
  for (const z of [-0.012, 0.012]) rod(g, c, 0.004, v(-0.002, 0.014, z), reach.clone().add(v(0, -0.004, z * 0.5)), 6);   // the swing links
  box(g, c, [0.012, 0.02, 0.02], [reach.x + 0.004, reach.y - 0.004, reach.z]);
  return bake(g);
}

// A run of chain from a to b: alternating inner and outer links.
export function chainRun(g, m, a, b) {
  const d = b.clone().sub(a), len = d.length(), n = Math.max(1, Math.round(len / 0.0127)), step = d.clone().divideScalar(n);
  for (let i = 0; i < n; i++) {
    const p = a.clone().addScaledVector(step, i), q = p.clone().add(step), outer = i % 2 === 0;
    bar(g, m, outer ? 0.0088 : 0.0075, outer ? 0.0078 : 0.0058, p, q);
  }
}

// ---- cockpit ----
// Cockpit parts are built in a bar frame: x along the bar (outwards), y up, z forward, origin on the
// bar's centre line. orient() turns such a group to sit on a bar running in direction dir.
export function orient(group, dir, mirror = dir.x < 0, up = UP) {
  const x = dir.clone().normalize();
  if (mirror) x.negate();                    // the right-hand side is the left mirrored
  const z = x.clone().cross(up).normalize(), y = z.clone().cross(x).normalize();
  group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  group.scale.x = mirror ? -1 : 1;
  return group;
}

// A flat-bar brake lever: clamp at the origin, the blade reaching out over the grip in front of it.
export function lever(part, M) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), dark = M(BLACK);
  hoopX(g, c, 0.0125, 0.0035);
  box(g, c, [0.022, 0.022, 0.03], [0, 0.002, 0.022]);
  const len = part.pull === 'long' ? 0.085 : 0.11, p = v(0.006, -0.004, 0.036);
  bar(g, c, 0.012, 0.006, p, v(len * 0.6, -0.014, 0.05), v(0, 1, 0));                           // blade, curving back at the tip
  bar(g, c, 0.011, 0.006, v(len * 0.6, -0.014, 0.05), v(len, -0.022, 0.042), v(0, 1, 0));
  rod(g, M(STEEL), 0.0045, v(-0.004, 0.012, 0.03), v(-0.016, 0.022, 0.02), 6);                  // cable barrel adjuster
  if (part.id === 'avid-speed-dial-7') discX(g, dark, 0.008, 0.004, -0.012, 0.004, 0.024, 10);   // the Speed Dial
  return bake(g);
}

// A drop-bar brake lever: hood and blade, in bike space with the hood's base at the origin.
export function roadLever(part, M) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), hood = M(BLACK);
  box(g, hood, [0.026, 0.03, 0.05], [0, 0.006, 0.022]);
  ball(g, hood, 0.016, [0, 0.022, 0.044]).scale.set(0.85, 1, 0.9);                                // the hood's horn
  bar(g, c, 0.012, 0.006, v(0, 0.002, 0.048), v(0, -0.05, 0.058), v(0, 0, 1));
  bar(g, c, 0.011, 0.006, v(0, -0.05, 0.058), v(0, -0.095, 0.035), v(0, 0, 1));
  return bake(g);
}

// Shifters, in the bar frame. Thumb shifters sit on top of the bar; Rapidfire pods and triggers
// hang under it; a Grip Shift is a twist collar; a bar-end shifter plugs into the bar's open end.
export function shifter(part, M) {
  const g = new THREE.Group(), c = M(part.color ?? BLACK), steel = M(STEEL), dark = M(BLACK);
  const type = part.type ?? 'thumb';
  if (type === 'barend') {
    discX(g, steel, 0.012, 0.014, 0.007, 0, 0, 10);
    bar(g, c, 0.01, 0.005, v(0.014, 0, 0), v(0.02, -0.055, -0.006), v(0, 0, 1));
    ball(g, c, 0.007, [0.02, -0.055, -0.006]);
  } else if (type === 'grip') {
    discX(g, c, 0.021, 0.012, 0.006, 0, 0, 12);                       // the housing
    discX(g, M(0x3a3a3e), 0.019, 0.05, 0.037, 0, 0, 12);             // the twisting part
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2;
      box(g, M(0x3a3a3e), [0.045, 0.004, 0.004], [0.037, Math.cos(a) * 0.02, Math.sin(a) * 0.02], [a, 0, 0]);
    }
  } else {
    hoopX(g, c, 0.0125, 0.0035);
    if (type === 'thumb') {
      box(g, c, [0.024, 0.012, 0.028], [0, 0.018, 0.004]);
      discX(g, steel, 0.007, 0.004, 0.0, 0.026, 0.004, 8);           // the friction knob
      bar(g, c, 0.008, 0.004, v(0, 0.02, 0.004), v(-0.03, 0.026, -0.03), v(0, 1, 0));   // the lever, swung back towards the thumb
      box(g, c, [0.014, 0.004, 0.012], [-0.032, 0.026, -0.032]);
    } else {                // rapidfire, trigger
      const pod = type === 'trigger' ? [0.028, 0.024, 0.034] : [0.034, 0.03, 0.04];
      box(g, c, pod, [0, -0.022, 0.006]);
      bar(g, c, 0.012, 0.005, v(-0.004, -0.03, -0.01), v(0.004, -0.032, -0.042), v(0, 1, 0));   // thumb paddle
      bar(g, c, 0.01, 0.005, v(0.004, -0.032, 0.02), v(0.01, -0.04, 0.045), v(0, 1, 0));          // finger paddle
      if (type === 'rapidfire') {    // Rapidfire Plus has a gear indicator on top of the pod
        ball(g, M(0xd8dbe0), 0.009, [0, -0.006, 0.012], 8).scale.set(1, 0.6, 1);
        box(g, M(0xe8742c), [0.002, 0.002, 0.012], [0, -0.001, 0.012]);
      }
    }
  }
  return bake(g);
}

// A flat-bar grip from x = 0 to x = len, radius r.
export function grip(part, M, len = 0.13, r = 0.016) {
  const g = new THREE.Group(), c = M(part.color ?? RUBBER), style = GRIP[part.id] ?? 'plain';
  const body = (rr, from = 0, to = len) => discX(g, c, rr, to - from, (from + to) / 2, 0, 0, 12);
  if (style === 'mushroom') {
    body(r * 0.9);
    for (let x = 0.008; x < len - 0.004; x += 0.0065) discX(g, c, r * 1.12, 0.003, x, 0, 0, 10);
    discX(g, c, r * 1.5, 0.006, 0.003, 0, 0, 12);                      // inboard flange
  } else if (style === 'ribbed') {
    body(r * 0.95);
    for (let x = 0.01; x < len - 0.005; x += 0.009) hoopX(g, c, r * 0.97, 0.0022, [x, 0, 0], 10);
    discX(g, c, r * 1.25, 0.006, 0.003, 0, 0, 12);
  } else if (style === 'leather') {
    body(r * 0.95);
    box(g, M(0xe8dcc0), [len * 0.95, 0.0015, 0.0015], [len / 2, -r * 0.95, 0]);   // the stitched seam underneath
    discX(g, M(SILVER), r * 1.02, 0.005, len - 0.002, 0, 0, 12);       // end cap
  } else if (style === 'wing') {
    body(r);
    ball(g, c, 0.028, [len * 0.62, -0.002, -0.006], 10).scale.set(1.3, 0.38, 0.95);   // the palm wing
  } else if (style === 'lockon') {
    body(r * 1.02, 0.006, len - 0.006);
    for (const x of [0.003, len - 0.003]) discX(g, M(BLACK), r * 1.05, 0.006, x, 0, 0, 12);
    for (let x = 0.015; x < len - 0.01; x += 0.012) hoopX(g, c, r * 1.02, 0.0018, [x, 0, 0], 10);
  } else if (style === 'foam') body(r * 1.3);
  else if (style === 'chunky') body(r * 1.2);
  else if (style === 'cork') { body(r * 1.05); discX(g, M(BLACK), r * 0.8, 0.004, len + 0.001, 0, 0, 10); }
  else body(r);
  return bake(g);
}

// ---- brakes ----
// One brake: both arms, pads and cable. Origin midway between the bosses; the rim's braking surface
// is at y = 0.03, its middle at x = 0.
export function brakeSet(part, M) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), dark = M(BLACK), steel = M(STEEL), wire = M(0x55585e);
  const fin = TSECTION[part.id];
  for (const s of [-1, 1]) {
    const boss = v(s * 0.045, 0, 0), padAt = v(s * 0.03, 0.03, 0);
    put(g, new THREE.CylinderGeometry(0.006, 0.006, 0.018, 8), steel, [boss.x, boss.y, boss.z], [Math.PI / 2, 0, 0]);   // boss
    box(g, dark, [0.01, 0.012, 0.038], [padAt.x, padAt.y, padAt.z]);                                                     // pad
    rod(g, steel, 0.0025, padAt, padAt.clone().add(v(s * 0.018, 0, 0)), 5);                                               // pad post
    if (part.type === 'canti') {
      const wide = CANTI[part.id] === 'wide', tip = wide ? v(s * 0.1, 0.05, 0) : v(s * 0.062, 0.085, 0);
      bar(g, c, 0.014, 0.008, boss, tip, v(0, 0, 1));
      if (fin) bar(g, c, 0.004, 0.012, boss.clone().add(v(0, 0, 0.004)), tip.clone().add(v(0, 0, 0.004)), v(0, 0, 1));
      ball(g, c, 0.007, [tip.x, tip.y, tip.z]);
      rod(g, wire, 0.0015, tip, v(0, wide ? 0.11 : 0.12, 0), 4);   // straddle wire up to the yoke
    } else {
      const h = part.type === 'mini-v' ? 0.08 : 0.105, top = v(s * 0.045, h, 0);
      bar(g, c, 0.014, 0.008, boss, v(s * 0.05, h * 0.45, 0), v(0, 0, 1));
      bar(g, c, 0.012, 0.008, v(s * 0.05, h * 0.45, 0), top, v(0, 0, 1));
      if (fin) bar(g, c, 0.004, 0.012, boss.clone().add(v(0, 0, 0.004)), top.clone().add(v(0, 0, 0.004)), v(0, 0, 1));
      put(g, new THREE.CylinderGeometry(0.007, 0.007, 0.012, 8), steel, [boss.x, boss.y + 0.008, boss.z], [Math.PI / 2, 0, 0]);   // spring
    }
  }
  if (part.type === 'canti') {
    const y = CANTI[part.id] === 'wide' ? 0.11 : 0.12;
    box(g, steel, [0.014, 0.012, 0.006], [0, y, 0]);                  // the straddle yoke
    rod(g, wire, 0.0018, v(0, y, 0), v(0, y + 0.07, 0), 4);
  } else {
    const h = part.type === 'mini-v' ? 0.08 : 0.105;
    rod(g, steel, 0.0035, v(0.05, h + 0.05, 0), v(0.05, h + 0.02, 0), 6);      // the noodle, down and bending in
    rod(g, steel, 0.0035, v(0.05, h + 0.02, 0), v(0.036, h + 0.003, 0), 6);
    rod(g, dark, 0.005, v(0.034, h, 0), v(0.016, h, 0), 6);                     // its rubber boot
    rod(g, wire, 0.0015, v(0.016, h, 0), v(-0.045, h, 0), 4);
  }
  return bake(g);
}

// ---- saddle ----
// The saddle's top view, nose at +z.
function outline(w) {
  const s = new THREE.Shape(), right = [[0.022, 0.13], [0.026, 0.08], [0.034, 0.02], [w * 0.36, -0.03], [w * 0.48, -0.075], [w * 0.46, -0.105], [w * 0.25, -0.123]];
  s.moveTo(0, 0.148);
  s.splineThru([...right.map(([x, y]) => new THREE.Vector2(x, y)), new THREE.Vector2(0, -0.127)]);
  s.splineThru([...right.reverse().map(([x, y]) => new THREE.Vector2(-x, y)), new THREE.Vector2(0, 0.148)]);
  return s;
}

// Origin at the top of the saddle, where the rider sits; nose towards +z.
export function saddle(part, M) {
  const g = new THREE.Group(), w = part.w ?? 0.15, look = SADDLE[part.id] ?? { shape: 'padded', kick: 0.2 };
  const top = M(part.color ?? BLACK), steel = M(STEEL), frame = M(look.shape === 'cambium' ? SILVER : 0x2a2a2e);
  const sh = outline(w);
  if (look.slot) {
    const slot = new THREE.Path();
    slot.absarc(0, 0.07, 0.007, 0, Math.PI, false);
    slot.absarc(0, -0.075, 0.007, Math.PI, Math.PI * 2, false);
    slot.closePath();
    sh.holes.push(slot);
  }
  const leather = look.shape !== 'padded';
  const depth = leather ? 0.02 : look.thin ? 0.006 : 0.012;
  const geo = new THREE.ExtrudeGeometry(sh, leather
    ? { depth, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 1, curveSegments: 6 }
    : { depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2, curveSegments: 6 });
  geo.rotateX(Math.PI / 2);                 // shape y becomes +z, the extrusion goes down
  geo.translate(0, leather ? -0.002 : -0.008, 0);
  const p = geo.attributes.position;        // a racing saddle's tail kicks up and its nose dips a little
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    if (z < -0.04) p.setY(i, p.getY(i) + (-0.04 - z) * (look.kick ?? 0));
    if (!leather && z > 0.06) p.setY(i, p.getY(i) - (z - 0.06) * 0.12);
  }
  geo.computeVertexNormals();
  put(g, geo, top);
  // rails, from under the nose back to the cantle
  for (const x of [-1, 1]) {
    rod(g, steel, 0.0035, v(x * 0.008, -0.03, 0.12), v(x * 0.024, -0.038, 0.0), 6);
    rod(g, steel, 0.0035, v(x * 0.024, -0.038, 0.0), v(x * 0.03, -0.038, -0.07), 6);
    rod(g, steel, 0.0035, v(x * 0.03, -0.038, -0.07), v(x * w * 0.3, -0.018, -0.1), 6);
  }
  if (leather) {
    box(g, frame, [w * 0.62, 0.012, 0.004], [0, -0.012, -0.122]);              // cantle plate
    put(g, new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6), steel, [0, -0.026, 0.12], [Math.PI / 2, 0, 0]);   // nose tension bolt
    if (look.rivets) {
      const rm = M(look.rivets === 'steel' ? 0xd8dbe0 : COPPER), r = look.rivets === 'big' ? 0.0055 : 0.0032;
      for (let k = -2; k <= 2; k++) ball(g, rm, r, [k * w * 0.16, 0.001, -0.115 + k * k * 0.0016], 6);
      for (const x of [-1, 1]) ball(g, rm, r, [x * 0.012, 0.001, 0.138], 6);
      if (look.rivets === 'big') for (const x of [-1, 1]) ball(g, rm, r, [x * w * 0.43, 0.001, -0.07], 6);
    }
    if (look.springs) for (const x of [-1, 1]) {                                 // coil springs at the back
      for (let k = 0; k < 5; k++) put(g, new THREE.TorusGeometry(0.011, 0.0022, 4, 10), steel, [x * w * 0.3, -0.03 - k * 0.0065, -0.095], [Math.PI / 2, 0, 0]);
      rod(g, steel, 0.003, v(x * w * 0.3, -0.06, -0.095), v(x * 0.02, -0.045, 0.02), 6);
    }
  } else box(g, M(0x2a2a2e), [w * 0.5, 0.008, 0.012], [0, -0.022, -0.11]);         // the shell's tail
  box(g, steel, [0.03, 0.012, 0.035], [0, -0.048, -0.02]);                         // seatpost clamp
  return bake(g);
}

// ---- wheels ----
// One hub: shell and flanges, axis along x. The rear hub carries a freehub body on its drive side.
// Both have a quick-release lever on the left.
export function hub(part, M, { rear = false, flangeX = 0.026, holes = part.holes?.[part.holes.length - 1] ?? 28 } = {}) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), steel = M(STEEL), fr = FLANGE[part.id] ?? 0.027;
  const king = part.id === 'chris-king-classic';
  rod(g, c, king ? 0.013 : 0.016, v(-flangeX, 0, 0), v(0, 0, 0), 10, king ? 0.019 : 0.016);
  rod(g, c, king ? 0.019 : 0.016, v(0, 0, 0), v(flangeX, 0, 0), 10, king ? 0.013 : 0.016);
  for (const x of [-flangeX, flangeX]) {
    discX(g, c, fr, 0.004, x, 0, 0, 16);
    for (let k = 0; k < holes / 2; k++) {   // spoke holes show as dark dots round the flange
      const a = k / (holes / 2) * Math.PI * 2;
      discX(g, M(0x3a3a3e), 0.0016, 0.0045, x, Math.cos(a) * fr * 0.8, Math.sin(a) * fr * 0.8, 4);
    }
  }
  discX(g, steel, 0.007, 0.02, flangeX + 0.017, 0, 0, 8);                  // locknut and axle end, left
  discX(g, steel, 0.007, 0.012, -flangeX - 0.012, 0, 0, 8);
  if (rear) discX(g, M(0x3a3a3e), 0.0165, 0.036, -flangeX - 0.018, 0, 0, 12);   // freehub body (the cassette sits on it)
  // quick release: a cam lever on the left, a nut on the right
  const qx = flangeX + 0.03;
  discX(g, steel, 0.009, 0.008, qx, 0, 0, 10);
  bar(g, steel, 0.012, 0.005, v(qx + 0.003, 0, 0), v(qx + 0.008, 0.012, -0.06), v(1, 0, 0));
  discX(g, steel, 0.008, 0.008, -flangeX - (rear ? 0.045 : 0.022), 0, 0, 8);
  return bake(g);
}

// Tread for a tyre: an InstancedMesh of knobs round the tyre. R is the outer radius, w the width.
// knob 1 is a full knobby, 0 a slick: big square blocks, then small close knobs, then a file tread
// with a centre ridge; slicks get only a faint centre line.
export function tread(tyre, R, w, m) {
  const k = tyre.knob ?? 0, o = new THREE.Object3D(), rows = [];
  let geo, N;
  if (k >= 0.85) {
    geo = new THREE.BoxGeometry(w * 0.3, 0.012, 0.024); N = 40;
    rows.push([0, 0, R], [-0.31, 0.5, R - w * 0.04], [0.31, 0.5, R - w * 0.04], [-0.55, 0, R - w * 0.2], [0.55, 0, R - w * 0.2]);
  } else if (k >= 0.45) {
    geo = new THREE.BoxGeometry(w * 0.2, 0.007, 0.012); N = 64;
    rows.push([-0.18, 0, R - 0.002], [0.18, 0.5, R - 0.002], [-0.5, 0.5, R - w * 0.12], [0.5, 0, R - w * 0.12]);
  } else if (k >= 0.2) {
    geo = new THREE.BoxGeometry(w * 0.14, 0.005, 0.01); N = 56;
    rows.push([-0.5, 0, R - w * 0.15], [0.5, 0.5, R - w * 0.15]);
  } else return null;
  const mesh = new THREE.InstancedMesh(geo, m, N * rows.length);
  let i = 0;
  for (const [x, off, r] of rows) for (let j = 0; j < N; j++) {
    const a = (j + off) / N * Math.PI * 2;
    o.position.set(x * w, Math.cos(a) * r, Math.sin(a) * r);
    o.rotation.set(a, 0, x ? -Math.sign(x) * 0.35 : 0);
    o.updateMatrix();
    mesh.setMatrixAt(i++, o.matrix);
  }
  mesh.castShadow = true;
  return mesh;
}

// ---- stem ----
// A stem from `top` (where it meets the steerer, the axis running up the steerer along `axis`) out to
// the bar clamp at `clamp`. A quill dives down into the steerer to the headset at `head` and has a
// small round clamp; a threadless stem wraps the steerer, which stands up through it with spacers
// and a top cap, and holds the bar with a bolted faceplate, bigger for a 31.8 mm bar.
export function stem(part, M, { top = v(0, 0, 0), clamp = v(0, 0.02, 0.1), axis = UP, head = v(0, -0.06, 0) } = {}) {
  const g = new THREE.Group(), c = M(part.color ?? SILVER), steel = M(STEEL), dark = M(BLACK);
  const barR = part.clamp / 2000 + 0.004;
  const out = clamp.clone().sub(top).normalize();
  if (part.kind === 'quill') {
    rod(g, c, 0.0105, head, top.clone().addScaledVector(axis, 0.01), 10);                          // the quill, down into the steerer
    rod(g, steel, 0.017, head, head.clone().addScaledVector(axis, 0.012), 12);                       // headset locknut
    ball(g, c, 0.013, top, 10);
    rod(g, c, 0.011, top, clamp.clone().addScaledVector(out, -barR * 0.6), 10, 0.012);               // the extension
    put(g, new THREE.CylinderGeometry(barR, barR, 0.032, 12), c, [clamp.x, clamp.y, clamp.z], [0, 0, Math.PI / 2]);   // bar clamp
    rod(g, steel, 0.0035, top.clone().addScaledVector(axis, 0.012), top.clone().addScaledVector(axis, 0.02), 6);       // the expander bolt head
  } else {
    const h = 0.04;
    rod(g, steel, 0.0145, head, top.clone().addScaledVector(axis, h / 2 + 0.006), 12);              // the steerer, up through the stem
    for (let k = 0; k < 2; k++) rod(g, dark, 0.017, head.clone().lerp(top, 0.3 + k * 0.3), head.clone().lerp(top, 0.3 + k * 0.3).addScaledVector(axis, 0.008), 12);   // spacers
    rod(g, c, 0.019, top.clone().addScaledVector(axis, -h / 2), top.clone().addScaledVector(axis, h / 2), 14);   // the clamp round the steerer
    rod(g, dark, 0.016, top.clone().addScaledVector(axis, h / 2), top.clone().addScaledVector(axis, h / 2 + 0.006), 12);   // top cap
    rod(g, c, 0.014, top, clamp.clone().addScaledVector(out, -barR), 10, 0.016);                     // the extension
    put(g, new THREE.CylinderGeometry(barR + 0.002, barR + 0.002, 0.04, 14), c, [clamp.x, clamp.y, clamp.z], [0, 0, Math.PI / 2]);
    const face = clamp.clone().addScaledVector(out, barR + 0.002);
    box(g, c, [part.clamp > 30 ? 0.05 : 0.04, 0.03, 0.006], [face.x, face.y, face.z]);                // faceplate
  }
  return bake(g);
}
