// Things that sit in the world: a found part lying where it was stashed, the shopkeeper outside
// each workshop, and the repair stand beside them. All low-poly, built from a few primitives.
// Every group's origin is on the ground; +z is its front.
import * as THREE from 'three';
import { hat, glasses, shoe, clothMaterial, grill, wordsMaterial } from './riderMesh.js';
import { iceMaterial, goldMaterial, glitter } from './bling.js';
import { BAGS } from './catalogue.js';
import { seatpost, postHead, dropLever, fender, scoop, bottleCage, framePump, trailer } from './fitments.js';
import { cargoAlone } from './cargoMesh.js';
import { loneFork } from './forkcrown.js';
import { rimHalf, rimWalls, fine, crankset, pedal, cassette, rearMech, frontMech, chainRun, lever, roadLever, shifter, grip, brakeSet, saddle, hub, rotor, stem as stemModel, quillAdapter, orient, lamp, bottleDynamo, tyre, gearGeometry, TOOTH, seatCollar, skewer, bell, tailLight, headset, housingMat, housingTube, cableEnd } from './partMesh.js';
import { WEBS, boltHead } from './swaplooks.js';

const SILVER = 0xc3c7cc, RUBBER = 0x26262a, TAN = 0xc9a36b, WALL = { tan: TAN, grey: 0x63666a };
const mats = {};
const mat = color => mats[color] ??= new THREE.MeshLambertMaterial({ color });
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const add = (g, geometry, color, at = [0, 0, 0], turn = [0, 0, 0]) => {
  const m = new THREE.Mesh(geometry, mat(color));
  m.position.set(...at); m.rotation.set(...turn); m.castShadow = true;
  g.add(m);
  return m;
};
const UP = v(0, 1, 0);
// A round tube from a to b.
const tube = (g, a, b, r, color) => {
  const m = add(g, new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), color);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  return m;
};
const ring = (g, R, r, color, at, turn) => add(g, new THREE.TorusGeometry(R, r, 8, 20), color, at, turn);
const block = (g, w, h, d, color, at, turn) => add(g, new THREE.BoxGeometry(w, h, d), color, at, turn);

// A part on its own, as partMesh.js draws it, the way it sits on a bike: pairs (pedals, grips,
// levers, shifters) side by side. Used at stashes and in the parts gallery (parts.html).
export const partModel = (slot, part, close = false) => fine(close, () => modelOf(slot, part));     // close: seen close up (a tile, the gallery)
function modelOf(slot, part) {
  const g = new THREE.Group(), pair = (make, gap, sides = [-1, 1]) => sides.forEach(s => { const o = make(s); o.position.x += s * gap; g.add(o); });
  const stub = (s, len = 0.1) => { const o = new THREE.Group(); tube(o, v(-0.02, 0, 0), v(len, 0, 0), 0.011, SILVER); return o; };
  const onBar = (make, gap, sides) => pair(s => {
    const o = new THREE.Group(), p = make();
    if (part.type === 'barend') p.position.x = 0.1;     // at the bar's end
    o.add(stub(s));
    o.add(p);
    return orient(o, v(s, 0, 0));
  }, gap, sides);
  if (slot === 'cranks') g.add(crankset(part, mat));
  else if (slot === 'pedals') pair(s => pedal(part, mat, s), 0.07);
  else if (slot === 'cassette') g.add(cassette(part, mat));
  else if (slot === 'rearMech') g.add(rearMech(part, mat, { words: true }));
  else if (slot === 'frontMech') g.add(frontMech(part, mat, { words: true }));
  else if (slot === 'chain') {          // a loop of chain
    const c = mat(part.color ?? 0x8d9096), p = [v(0, 0.05, -0.12), v(0, 0.05, 0.12), v(0, -0.05, 0.12), v(0, -0.05, -0.12)];
    p.forEach((a, i) => chainRun(g, c, a, p[(i + 1) % 4]));
  } else if ((slot === 'shifters' || slot === 'frontShifter') && part.type === 'downtube') {   // on a stub of down tube
    const s = slot === 'shifters' ? 1 : -1, m = shifter(part, mat);
    tube(g, v(0, -0.05, 0), v(0, 0.07, 0), 0.0155, 0x3d5a73);
    m.scale.x = s; m.position.x = s * 0.0165; g.add(m);
  } else if ((slot === 'shifters' || slot === 'frontShifter') && part.type === 'dual') g.add(shifter(part, mat));
  else if (slot === 'shifters' || slot === 'frontShifter') onBar(() => shifter(part, mat), 0.03, slot === 'shifters' ? [1] : [-1]);
  else if (slot === 'levers') {
    if (part.type === 'road') pair(() => roadLever(part, mat), 0.05);
    else onBar(() => lever(part, mat), 0.03);
  } else if (slot === 'brakes') g.add(brakeSet(part, mat));
  else if (slot === 'saddle') g.add(saddle(part, mat));
  else if (slot === 'tyres') {          // the tyre on a bare rim, turned a little to show the tread and the drive-side wall
    const t = tyre(part, mat), R = 0.335, w = (Object.values(part.fit ?? {})[0]?.[1] ?? 50) / 2000;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 2 * w + 0.004, 0.007, 8, 64), mat(SILVER));
    rim.rotation.y = Math.PI / 2; t.add(rim);
    t.rotation.set(-Math.PI / 2, 0.55, 0, 'YXZ');   // spun so the maker's name is at the top
    g.add(t);
    g.userData.thumb = { at: [0, R + 0.01, 0], from: [-0.3, 0.24, 0.15] };   // the tile is a close look at the top: tread and name
  }
  else if (slot === 'hubs') g.add(hub(part, mat, { rear: true }));
  else if (slot === 'kickstand' && part.id !== 'none') {   // the leg (two for a double) and its clamp, folded out
    const c = part.color ?? 0x1c1c1e;
    tube(g, v(0, 0, -0.03), v(0, 0, 0.03), 0.016, c);
    for (const s of part.mount === 'double' ? [-1, 1] : [0]) {
      const foot = v(s * 0.06, -0.27, 0.02);
      tube(g, v(s * 0.015, 0, 0), foot, 0.009, c);
      add(g, new THREE.BoxGeometry(0.03, 0.01, 0.05), c, [foot.x, foot.y, foot.z]);
    }
  } else if (BAGS.includes(slot) && part.id !== 'none') g.add(cargoAlone(part, mat));
  else if (slot === 'light' || slot === 'headlamp') {
    g.add(lamp(part, mat));
    if (part.mount === 'bar') tube(g, v(-0.06, 0, 0), v(0.06, 0, 0), 0.011, SILVER);    // a stub of bar under it
    if (part.mount === 'crown') { const d = bottleDynamo(part, mat); d.position.set(0.07, 0, 0); g.add(d); }
  }
  else if (slot === 'rings' && part.id !== 'none') part.teeth.forEach((n, i) => {   // the ring set, side by side as on a spider
    const r = new THREE.Mesh(gearGeometry(n, part.spline ? 0.024 : Math.min(n * TOOTH - 0.012, (part.inner && i === part.teeth.length - 1 && part.teeth.length > 2 ? part.inner : part.bcd === 'vbc' ? 110 : part.bcd) / 2000 - 0.007), 0.003, WEBS[part.web] ?? (part.drilled ? 'drilled' : part.spline ? 'arms' : part.teeth.length === 1 ? 4 : 0), !!part.web), mat(part.color ?? SILVER));
    r.position.x = -i * 0.007; r.castShadow = true; g.add(r);
  });
  else if (slot === 'collar') { tube(g, v(0, -0.06, 0), v(0, 0.03, 0), 0.0136, SILVER); g.add(seatCollar(part, mat)); }   // on a stub of seatpost
  else if (slot === 'post' && part.id !== 'none') { const p = seatpost(part, mat, v(0, 0, 0), v(0, 0.3, 0)); g.add(p); const h = postHead(part, mat, v(0, 1, 0), 0); h.position.set(0, 0.362, 0); g.add(h); if (part.remote) { const l = dropLever(part, mat); l.position.set(0.09, 0.05, 0); g.add(l); } }
  else if (slot === 'fenders' && part.id !== 'none') g.add(part.style === 'scoop' ? scoop(part, mat, { long: 0.5, wide: 0.055 }) : fender(part, mat, { R: 0.34, tire: 0.045, from: -70, to: 100, stays: [{ a: 58, to: [0.01, -0.01] }, { a: 88, to: [0.004, -0.012] }] }));
  else if (slot === 'bottle' && part.id !== 'none') g.add(bottleCage(part, mat));
  else if (slot === 'fork' && part.id !== 'none') g.add(loneFork(part, mat));
  else if (slot === 'trailer' && part.id !== 'none') { const t = trailer(part, mat); t.position.set(0, 0.335 * 0.4, part.len * 0.36); t.scale.setScalar(0.4); g.add(t); }
  else if (slot === 'pump' && part.id !== 'none') g.add(framePump(part, mat, 0.42));
  else if (slot === 'skewers') { g.add(skewer(part, mat, { half: 0.05 })); tube(g, v(-0.05, 0, 0), v(0.05, 0, 0), 0.0025, SILVER); }
  else if (slot === 'bell' && part.id !== 'none') { g.add(bell(part, mat)); tube(g, v(-0.05, 0, 0), v(0.05, 0, 0), 0.011, SILVER); }
  else if (slot === 'tail' && part.id !== 'none') { const t = tailLight(part, mat); t.rotation.y = Math.PI; g.add(t); }   // lens to the front
  else if (slot === 'ferrules') for (let i = 0; i < 6; i++) {   // a few ferrules and cable-end crimps, scattered
    const a = i * 1.05;
    if (i % 2) cableEnd(g, mat(part.end), v(Math.cos(a) * 0.02, 0.0012, Math.sin(a) * 0.02), v(Math.sin(a), 0, -Math.cos(a)));   // an end cap, as on a wire's tail
    else add(g, new THREE.CylinderGeometry(0.0034, 0.0034, 0.01, 10), part.color, [Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], [Math.PI / 2, a, 0]);
  }
  else if (slot === 'nipples') for (let i = 0; i < 9; i++) {
    const a = i * 0.7, r = 0.006 + 0.0035 * i;
    add(g, new THREE.CylinderGeometry(0.0021, 0.0021, 0.012, 6), part.color, [Math.cos(a) * r, 0, Math.sin(a) * r], [Math.PI / 2, a, 0]);
  }
  else if (slot === 'grips') onBar(() => grip(part, mat), 0.02);
  else if (slot === 'stem') {           // stood up as on a 71° head tube, with a stub of bar in it
    const axis = v(0, Math.sin(1.24), -Math.cos(1.24)), sq = v(0, Math.cos(1.24), Math.sin(1.24)), up = part.rise * Math.PI / 180;
    const clamp = sq.clone().multiplyScalar(part.length / 1000 * Math.cos(up)).addScaledVector(axis, part.length / 1000 * Math.sin(up));
    g.add(stemModel(part, mat, { top: v(0, 0, 0), clamp, axis, head: axis.clone().multiplyScalar(-0.07) }));
    tube(g, clamp.clone().add(v(-0.07, 0, 0)), clamp.clone().add(v(0.07, 0, 0)), part.clamp / 2000, SILVER);
  }
  else if (slot === 'adapter' && part.id !== 'none') g.add(quillAdapter(part, mat, { whole: true }));
  else if (slot === 'rims') {           // a bare hoop, valve hole at the top
    if (part.deep) {                     // a deep one from its real section
      const hw = (part.inner + 5) / 2000, half = rimHalf(part, 0.27, hw), geo = new THREE.LatheGeometry([...half, ...half.slice(0, -1).reverse().map(([x, r]) => [-x, r]), [0, 0.267], half[0]].map(([x, r]) => new THREE.Vector2(r, x)).reverse(), 56);
      geo.rotateZ(-Math.PI / 2); g.add(new THREE.Mesh(geo, mat(part.color ?? SILVER)), rimWalls(part, 0.27, hw, mat));
      return g;
    }
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.011, 8, 56), mat(part.color ?? SILVER));
    hoop.rotation.y = Math.PI / 2;
    hoop.scale.z = (part.inner + 5) / 22;
    g.add(hoop);
  } else if (slot === 'spokes') {       // a bundle of spokes, bent heads at one end, tied in the middle
    for (let i = 0; i < 12; i++) {
      const y = (i % 4) * 0.004, z = Math.floor(i / 4) * 0.004;
      tube(g, v(-0.13, y, z), v(0.13, y, z), 0.0011, part.color ?? SILVER);
      tube(g, v(-0.13, y, z), v(-0.135, y + 0.006, z), 0.0011, part.color ?? SILVER);
    }
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.002, 6, 12).rotateY(Math.PI / 2), mat(0xc9463a)));
  } else if (slot === 'brakeHousing' || slot === 'shiftHousing') {   // a coil of housing with its cable poking out
    const pts = [];
    for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 5; pts.push(v(Math.cos(a) * 0.08, i * 0.0006, Math.sin(a) * 0.08)); }
    g.add(new THREE.Mesh(housingTube(part, new THREE.CatmullRomCurve3(pts), 120, part.beads ? 0.0035 : 0.0028), housingMat(part, mat)));
    tube(g, pts[60], pts[60].clone().add(v(0.05, 0, 0.03)), 0.0008, 0x8d9096);
  } else if (slot === 'bars') {         // the bar seen from above its clamp: rise, sweep back (drops forward)
    const c = part.color ?? SILVER, half = Math.min(0.2, (part.width ?? 600) / 3000), rise = (part.rise ?? 0) / 1000, back = part.type === 'drop' ? 0.09 : -0.05;
    const pts = [v(-half, rise, back), v(-half * 0.45, 0, 0), v(half * 0.45, 0, 0), v(half, rise, back)];
    for (let i = 0; i < 3; i++) tube(g, pts[i], pts[i + 1], 0.011, c);
  } else if (slot === 'rotors') g.add(rotor(part, mat));
  else if (slot === 'headset' && part.house) {
    const r = part.size * 0.0127 + 0.0045;
    tube(g, v(0, -0.044, 0), v(0, 0.044, 0), r - 0.001, 0x55585c);
    g.add(headset(part, mat, { top: v(0, 0.044, 0), bottom: v(0, -0.044, 0), up: v(0, 1, 0), r, threaded: part.cups === 'threaded' }));
  } else if (slot === 'headset') {        // the two cups as they sit on a head tube, a locknut (threaded) or top cap (threadless) above
    const c = part.color ?? SILVER, r = part.size * 0.0127 + 0.007, cup = y => add(g, new THREE.CylinderGeometry(r, r, 0.012, 18), c, [0, y, 0]);
    cup(0.05); cup(-0.05);
    tube(g, v(0, -0.044, 0), v(0, 0.044, 0), r * 0.92, 0x55585c);                              // a stub of head tube between them
    if (part.cups === 'threaded') add(g, new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.01, 6), c, [0, 0.067, 0]);   // the locknut's flats
    else {
      add(g, new THREE.CylinderGeometry(r * 0.9, r, 0.008, 18), c, [0, 0.06, 0]);              // the compression ring's cover
      add(g, new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.004, 18), c, [0, 0.07, 0]);     // top cap
      add(g, new THREE.CylinderGeometry(0.004, 0.004, 0.003, 6), RUBBER, [0, 0.0735, 0]);      // its bolt
    }
  } else if (slot === 'ringBolts') {    // five bolts in a row: a sleeve nut and its domed head
    if (part.head) for (let i = -2; i <= 2; i++) { const o = new THREE.Group(); boltHead(o, mat, part, 0, 0, 0, i + 2, 5); o.rotation.z = -Math.PI / 2; o.position.set(i * 0.016, 0.012, 0); g.add(o); add(g, new THREE.CylinderGeometry(0.0045, 0.0045, 0.012, 10), part.color, [i * 0.016, 0.006, 0]); }
    else for (let i = -2; i <= 2; i++) {
      add(g, new THREE.CylinderGeometry(0.0045, 0.0045, 0.012, 10), part.color ?? SILVER, [i * 0.016, 0.006, 0]);
      add(g, new THREE.CylinderGeometry(0.0055, 0.0065, 0.003, 12), part.color ?? SILVER, [i * 0.016, 0.0135, 0]);
      add(g, new THREE.CylinderGeometry(0.0022, 0.0022, 0.001, 6), RUBBER, [i * 0.016, 0.0152, 0]);   // the hex socket
    }
  } else if (slot === 'crankCaps') {    // a pair, face up
    for (const x of [-0.016, 0.016]) {
      add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.005, part.sides ?? 18), part.color ?? SILVER, [x, 0.0025, 0]);
      if (part.style === 'extractor') add(g, new THREE.CylinderGeometry(0.004, 0.004, 0.001, 6), RUBBER, [x, 0.0055, 0]);          // hex for the wrench
      else if (part.style === 'bolt') for (const k of [0, 1]) add(g, new THREE.BoxGeometry(0.0025, 0.001, 0.008), RUBBER, [x, 0.0055, 0], [0, k * Math.PI / 2, 0]);   // splines for the tool
      else add(g, new THREE.BoxGeometry(0.014, 0.001, 0.002), RUBBER, [x, 0.0055, 0]);   // a screwdriver slot
    }
  }
  return g;
}
// How each part lies on the stump: [x, y, z] turns.
const LIE = { cranks: [0, 0, Math.PI / 2], cassette: [0, 0, Math.PI / 2], rearMech: [0, 0, Math.PI / 2], frontMech: [0, 0, Math.PI / 2],
  brakes: [-Math.PI / 2, 0, 0], adapter: [0, 0, Math.PI / 2], chain: [0, 0, Math.PI / 2], hubs: [0, 0.6, 0], rings: [0, 0, Math.PI / 2], post: [0, 0.5, Math.PI / 2], pump: [0, 0.5, Math.PI / 2] };
// Turn obj, then set it down centred on t's origin with its lowest point at y = 0.
function lay(t, obj, turn = [0, 0, 0]) {
  const o = new THREE.Group();
  o.add(obj);
  o.rotation.set(...turn);
  t.add(o);
  t.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), inv = t.matrixWorld.clone().invert();
  const low = new THREE.Vector3(c.x, b.min.y, c.z).applyMatrix4(inv);
  o.position.sub(low);
}

// Small parts are set on a sawn stump so they can be seen; big ones lie on the ground.
function onStump(g, build) {
  g.userData.stump = [add(g, new THREE.CylinderGeometry(0.2, 0.24, 0.3, 9), 0x6b4a2f, [0, 0.15, 0]),
    add(g, new THREE.CylinderGeometry(0.19, 0.19, 0.02, 9), 0xc8a877, [0, 0.305, 0])];   // weekendMesh.js takes it away for a part on a blanket
  const top = new THREE.Group();
  top.position.y = 0.32;
  top.scale.setScalar(1.5);            // a little bigger than life, so a pedal reads from the saddle
  g.add(top);
  build(top);
}

const MAKE = {
  // A bare frame and fork, dropped on its side.
  frame(g, part) {
    const f = new THREE.Group(), c = part.color ?? 0x3f4f2c, fork = part.forkColor ?? c;
    const bb = v(0, 0, 0), seat = v(0, 0.5, -0.16), headTop = v(0, 0.52, 0.42), headBot = v(0, 0.38, 0.46), rear = v(0, 0.05, -0.42);
    for (const [a, b, r] of [[bb, seat, 0.016], [seat, headTop, 0.015], [bb, headBot, 0.018], [headTop, headBot, 0.02], [bb, rear, 0.011], [seat, rear, 0.009]]) tube(f, a, b, r, c);
    for (const s of [-1, 1]) tube(f, v(s * 0.045, 0.36, 0.47), v(s * 0.05, 0.04, 0.62), 0.012, fork);
    f.rotation.z = 1.25;               // lying nearly flat
    f.position.set(0.22, 0.05, 0);
    g.add(f);
    if (part.bling) {                  // iced out: diamond pavé, gold fork, glistening
      const ice = iceMaterial(), gold = goldMaterial();
      f.children.forEach((o, i) => { o.material = i < 6 ? ice : gold; });
      glitter(g);
    }
  },
  // A wheel with its tyre on, lying against a rock.
  tyres(g, part) {
    const w = new THREE.Group();
    ring(w, 0.305, 0.036, part.tread ?? RUBBER);
    if (WALL[part.wall] ?? part.tread) ring(w, 0.282, 0.02, WALL[part.wall] ?? RUBBER);
    ring(w, 0.265, 0.012, SILVER);
    add(w, new THREE.CylinderGeometry(0.025, 0.025, 0.1, 8), SILVER, [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 8; i++) tube(w, v(0, 0, 0), v(0.265 * Math.cos(i * 0.785), 0.265 * Math.sin(i * 0.785), 0), 0.003, SILVER);
    w.rotation.set(-1.0, 0, 0);       // leaning back on the rock
    w.position.set(0, 0.2, 0.1);
    g.add(w);
    add(g, new THREE.DodecahedronGeometry(0.2), 0x8d8f8a, [0, 0.12, -0.2]);
  },
  bars: (g, part) => onStump(g, t => {
    const c = part.color ?? SILVER, half = Math.min(0.2, (part.width ?? 600) / 3000), rise = (part.rise ?? 0) / 1000 + 0.015, back = part.type === 'drop' ? 0.09 : -0.05;
    const pts = [v(-half, rise + 0.02, back), v(-half * 0.45, 0.02, 0), v(half * 0.45, 0.02, 0), v(half, rise + 0.02, back)];
    for (let i = 0; i < 3; i++) tube(t, pts[i], pts[i + 1], 0.009, c);
    block(t, 0.03, 0.03, 0.07, RUBBER, [0, 0.02, 0.03]);      // the stem clamp
  }),
  // A crankset with its chainring, and a rear derailleur beside it.
  drivetrain: (g, part) => onStump(g, t => {
    ring(t, 0.075, 0.006, SILVER, [-0.02, 0.012, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 5; i++) block(t, 0.075, 0.006, 0.012, SILVER, [-0.02 + 0.037 * Math.cos(i * 1.2566), 0.012, 0.037 * Math.sin(i * 1.2566)], [0, -i * 1.2566, 0]);
    block(t, 0.02, 0.012, 0.13, SILVER, [-0.02, 0.02, 0.065]);
    block(t, 0.03, 0.02, 0.045, part.color ?? 0x8f9399, [0.09, 0.012, -0.03]);
    for (const z of [-0.07, 0.0]) add(t, new THREE.CylinderGeometry(0.014, 0.014, 0.008, 8), RUBBER, [0.1, 0.01, z]);
  }),
  // A rack, a basket or a bag, as it is on the bike (cargoMesh.js), set down or tipped over a little.
  cargo(g, part) {
    g.add(cargoAlone(part, mat));
    if (['porteur', 'basket', 'rear'].includes(part.type)) g.rotation.z = 0.12;
  },
  // A red toolbox, with caps in it.
  kit(g) {
    block(g, 0.4, 0.2, 0.2, 0xc9463a, [0, 0.1, 0]);
    block(g, 0.42, 0.03, 0.22, 0x8f2f27, [0, 0.2, 0]);
    block(g, 0.14, 0.02, 0.03, SILVER, [0, 0.245, 0]);
    for (const s of [-1, 1]) block(g, 0.02, 0.04, 0.03, SILVER, [s * 0.06, 0.225, 0]);
  },
  // Tubeless supplies, dropped by the trail (world.SUPPLIES): a bottle of sealant, a pair of valve stems in their bag, or a
  // spare tube folded in its box. All on a stump, as small things are.
  supply: (g, part) => onStump(g, t => {
    if (part.kind === 'sealant') {
      add(t, new THREE.CylinderGeometry(0.03, 0.03, 0.11, 12), 0xf4f1e8, [0, 0.055, 0]);
      add(t, new THREE.CylinderGeometry(0.031, 0.031, 0.05, 12), 0x2f7fd0, [0, 0.06, 0]);     // the label
      add(t, new THREE.CylinderGeometry(0.008, 0.018, 0.035, 8), 0x1d1d1f, [0, 0.128, 0]);    // the nozzle cap
    } else if (part.kind === 'valves') {
      block(t, 0.07, 0.004, 0.09, 0xdfe7ee, [0, 0.003, 0]);                                    // the little bag
      for (const s of [-1, 1]) {
        add(t, new THREE.CylinderGeometry(0.0035, 0.0035, 0.05, 6), 0xb8862f, [s * 0.015, 0.012, 0], [Math.PI / 2, 0, 0]);
        add(t, new THREE.CylinderGeometry(0.009, 0.009, 0.006, 8), RUBBER, [s * 0.015, 0.012, 0.026], [Math.PI / 2, 0, 0]);   // the rubber foot
        add(t, new THREE.CylinderGeometry(0.0045, 0.0045, 0.012, 6), 0x1d1d1f, [s * 0.015, 0.012, -0.03], [Math.PI / 2, 0, 0]);  // the cap
      }
    } else {
      block(t, 0.1, 0.04, 0.07, 0xe0a030, [0, 0.02, 0]);                                     // the box
      ring(t, 0.04, 0.009, RUBBER, [0.02, 0.05, 0.005], [Math.PI / 2 - 0.2, 0, 0]);          // the tube, half out of it
      add(t, new THREE.CylinderGeometry(0.003, 0.003, 0.03, 6), SILVER, [0.065, 0.055, 0.005], [0, 0, Math.PI / 2]);
    }
  }),
  // A golf disc, lost in the leaves: a bright flat dome, tipped up on a root.
  disc(g, part) {
    const d = add(g, new THREE.CylinderGeometry(0.105, 0.11, 0.022, 16), part.color ?? 0xff7a1a, [0, 0.06, 0], [0.35, 0, 0.1]);
    add(d, new THREE.CylinderGeometry(0.06, 0.06, 0.004, 12), 0xffffff, [0, 0.012, 0]);   // the stamp
    add(g, new THREE.CylinderGeometry(0.03, 0.04, 0.3, 6), 0x5a4330, [0, 0.03, -0.1], [0, 0, Math.PI / 2]);   // the root it rests on
  },
  // A slingshot: a forked frame with its band, lying on a stump.
  // A BB gun (gear.js type lever, pump or pistol) lies across the stump instead.
  sling: (g, part) => onStump(g, t => {
    if (part.type && part.type !== 'sling') {
      const steel = 0x2a2b2e, wood = 0x8a5a2b;
      if (part.look === 'blowgun') { tube(t, v(0, 0.015, -0.7), v(0, 0.015, 0.7), 0.012, 0x161616); return; }
      if (part.look === 'crossbow') { tube(t, v(0, 0.02, -0.25), v(0, 0.02, 0.35), 0.018, 0x161616); for (const s of [-1, 1]) { tube(t, v(0, 0.02, -0.24), v(s * 0.26, 0.02, -0.15), 0.01, steel); tube(t, v(s * 0.26, 0.02, -0.15), v(0, 0.02, 0), 0.003, 0xd9d2c0); } return; }
      if (part.type === 'pistol') {
        tube(t, v(0, 0.018, -0.07), v(0, 0.018, 0.08), 0.014, 0x161616);
        tube(t, v(0, 0.018, 0.06), v(0.05, 0.018, 0.09), 0.013, 0x161616);
        return;
      }
      tube(t, v(0, 0.015, -0.2), v(0, 0.015, 0.12), 0.007, steel);                       // the barrel
      tube(t, v(0, 0.018, 0.04), v(0, 0.018, 0.13), 0.016, part.name.includes('Red Ryder') ? 0xb8893a : steel);   // the receiver
      tube(t, v(0, 0.02, 0.13), v(0.02, 0.03, 0.32), 0.022, wood);                       // the stock
      if (part.type === 'pump') tube(t, v(0.02, 0.012, -0.16), v(0.02, 0.012, 0.0), 0.012, wood);   // the pump arm
      else tube(t, v(0.02, 0.012, 0.05), v(0.03, 0.012, 0.12), 0.005, steel);                           // the lever
      return;
    }
    const c = part.color ?? 0x2b2b2e;
    tube(t, v(0, 0.012, 0.09), v(0, 0.012, 0), 0.013, c);
    for (const s of [-1, 1]) tube(t, v(0, 0.012, 0), v(s * 0.045, 0.012, -0.07), 0.009, c);
    tube(t, v(-0.045, 0.014, -0.07), v(0, 0.014, -0.12), 0.003, 0xd6a640);
    tube(t, v(0.045, 0.014, -0.07), v(0, 0.014, -0.12), 0.003, 0xd6a640);
  }),
  // A fishing rod left on the bank: the blank in its colour across a rock, cork grip and reel at the butt.
  rod(g, part) {
    const color = { fenglass: 0xc89a3a, tenkara: 0x111111, featherlight: 0x8a5a2a, redington: 0x2a3a2a }[part.id] ?? 0x1c1c1c, len = part.kind === 'tenkara' ? 0.6 : 1.4;
    add(g, new THREE.DodecahedronGeometry(0.16), 0x8d8f8a, [0, 0.08, 0.1]);
    tube(g, v(-0.05, 0.03, -0.45), v(0.05, 0.2, -0.45 + len), 0.008, color);
    tube(g, v(-0.06, 0.03, -0.5), v(-0.05, 0.05, -0.25), 0.016, 0xc8a070);
    if (part.kind !== 'tenkara') add(g, new THREE.CylinderGeometry(0.04, 0.04, 0.025, 12), 0x3a3a40, [-0.1, 0.05, -0.4], [0, 0, Math.PI / 2]);
  },
  // A bare rim, leaning against a rock.
  rims(g, part) {
    const w = partModel('rims', part);
    w.rotation.set(-1.0, Math.PI / 2, 0);
    w.position.set(0, 0.2, 0.1);
    g.add(w);
    add(g, new THREE.DodecahedronGeometry(0.2), 0x8d8f8a, [0, 0.12, -0.2]);
  },
  // Clothes (apparel.js), dropped on the ground: a shirt or shorts folded flat, shoes in a pair, a hat, glasses, the rest
  // as they'd sit. Also the Kit tab's pictures.
  cloth(g, c) {
    const m = clothMaterial(c), t = clothMaterial(c, true), put = (geo, mat, at, turn = [0, 0, 0]) => {
      const o = new THREE.Mesh(geo, mat); o.position.set(...at); o.rotation.set(...turn); o.castShadow = true; g.add(o); return o; };
    if (c.slot === 'top' || c.slot === 'over') {
      put(new THREE.BoxGeometry(0.3, 0.03, 0.36), m, [0, 0.015, 0]);
      const arm = c.sleeve > 0.6 ? 0.28 : c.sleeve > 0 ? 0.14 : 0;
      if (arm) for (const s of [-1, 1]) put(new THREE.BoxGeometry(arm, 0.025, 0.1), m, [s * (0.14 + arm / 2 * Math.cos(0.45)), 0.014, 0.12 - arm / 2 * Math.sin(0.45)], [0, s * 0.45, 0]);   // sleeves out and a little down, as a shirt lies
      put(new THREE.TorusGeometry(0.05, 0.012, 6, 14), c.trim && c.kind !== 'pocket' && c.kind !== 'pile' ? t : m, [0, 0.03, 0.16], [Math.PI / 2, 0, 0]);
      if (c.kind === 'graphic') put(new THREE.BoxGeometry(0.12, 0.004, 0.1), t, [0, 0.032, 0.02]);
      if (c.kind === 'pile') {                           // the Sköll jacket: shoulder panels, lower sleeves, zip, pockets and mark
        put(new THREE.BoxGeometry(0.302, 0.032, 0.06), t, [0, 0.016, 0.151]);
        for (const s of [-1, 1]) {
          put(new THREE.BoxGeometry(0.12, 0.028, 0.045), t, [s * (0.14 + 0.23 * Math.cos(0.45)) - 0.03 * Math.sin(0.45) * s, 0.0145, 0.12 - 0.23 * Math.sin(0.45) - 0.03 * Math.cos(0.45)], [0, s * 0.45, 0]);
          put(new THREE.BoxGeometry(0.008, 0.004, 0.09), t, [s * 0.1, 0.031, -0.09], [0, s * 0.25, 0]);
        }
        put(new THREE.BoxGeometry(0.008, 0.004, 0.26), t, [0.02, 0.031, -0.045]);
        put(new THREE.BoxGeometry(0.014, 0.004, 0.014), new THREE.MeshLambertMaterial({ color: 0x2aa5dc }), [0.075, 0.031, 0.09]);
      }
      if (c.says) put(new THREE.PlaneGeometry(0.2, 0.15), wordsMaterial(c), [0, 0.033, 0.0], [-Math.PI / 2, 0, Math.PI]);
      if (c.kind === 'hoodie') { put(new THREE.SphereGeometry(0.08, 12, 8).scale(1.2, 0.4, 0.8), m, [0, 0.035, 0.17]); put(new THREE.BoxGeometry(0.16, 0.012, 0.08), m, [0, 0.032, -0.11]); }
      if (c.kind === 'puffer') for (let i = 0; i < 5; i++) put(new THREE.CapsuleGeometry(0.036, 0.23, 3, 8), i === 4 ? t : m, [0, 0.03, -0.14 + i * 0.07], [0, 0, Math.PI / 2]);
      if (['jacket', 'varsity', 'fringe', 'vest', 'robe'].includes(c.kind)) put(new THREE.BoxGeometry(0.01, 0.004, 0.32), t, [0, 0.032, -0.01]);
      if (c.kind === 'fringe') for (let i = 0; i < 9; i++) put(new THREE.BoxGeometry(0.006, 0.004, 0.1), t, [(i - 4) * 0.03, 0.033, 0.02]);
      if (c.kind === 'vest') for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.03, 0.004, 0.34), t, [s * 0.08, 0.032, 0]);
      if (c.kind === 'tuxedo') put(new THREE.BoxGeometry(0.1, 0.004, 0.22), t, [0, 0.032, 0.05]);
      if (c.kind === 'cape' || c.kind === 'hero') put(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 20), m, [0, 0.03, -0.04]);
      if (c.patch) put(new THREE.BoxGeometry(0.06, 0.004, 0.03), t, [0.07, 0.032, 0.09]);
      if (c.kind === 'pocket') put(new THREE.BoxGeometry(0.06, 0.004, 0.07), t, [0.06, 0.032, 0.07]);
    } else if (c.slot === 'bottoms') {
      const leg = Math.min(2, c.len ?? 0.6) * 0.2 + 0.06;
      put(new THREE.BoxGeometry(0.32, 0.035, 0.1), m, [0, 0.018, 0.12]);
      for (const s of [-1, 1]) {
        put(new THREE.BoxGeometry(0.15, 0.03, leg), m, [s * 0.085, 0.016, 0.07 - leg / 2], [0, s * 0.12, 0]);
        if (c.kind === 'overalls' && s > 0) { put(new THREE.BoxGeometry(0.17, 0.03, 0.14), m, [0, 0.017, 0.23]); for (const q of [-1, 1]) put(new THREE.BoxGeometry(0.025, 0.02, 0.14), m, [q * 0.065, 0.012, 0.35], [0, q * 0.2, 0]); }
        if (c.trim) put(new THREE.BoxGeometry(0.15, 0.032, 0.02), t, [s * (0.085 + leg * 0.12), 0.017, 0.07 - leg], [0, s * 0.12, 0]);
      }
    } else if (c.slot === 'shoes' || c.slot === 'cleats') {
      for (const s of [-1, 1]) { const o = shoe(c, 1, m, t); o.position.set(s * 0.065, 0, s * 0.03); o.rotation.y = s * 0.15; g.add(o); }
    } else if (c.slot === 'head') {
      const h = hat(c, 0.105, m, t); h.position.y = 0.04; g.add(h);
    } else if (c.slot === 'eyes') {
      const e = glasses(c, 0.105, m, t); e.position.set(0, 0.01, -0.1); e.rotation.x = -0.3; g.add(e);
    } else if (c.slot === 'socks') {
      for (const s of [-1, 1]) { put(new THREE.BoxGeometry(0.07, 0.02, c.kind === 'tube' ? 0.3 : 0.2), m, [s * 0.045, 0.01, 0]); if (c.trim) put(new THREE.BoxGeometry(0.072, 0.022, 0.02), t, [s * 0.045, 0.011, -0.1]); }
    } else if (c.slot === 'hands') {
      for (const s of [-1, 1]) { put(new THREE.BoxGeometry(0.09, 0.025, 0.12), m, [s * 0.06, 0.013, 0]); put(new THREE.BoxGeometry(0.025, 0.022, 0.06), m, [s * 0.11, 0.012, 0.03], [0, -s * 0.5, 0]); }
    } else if (c.slot === 'wrist') {
      put(new THREE.TorusGeometry(0.035, 0.008, 6, 16), c.kind === 'band' ? t : m, [0, 0.008, 0], [Math.PI / 2, 0, 0]);
      put(new THREE.TorusGeometry(0.035, 0.006, 6, 16), m, [0, 0.012, 0], [Math.PI / 2, 0, 0.3]);
      if (c.kind === 'watch') put(new THREE.BoxGeometry(0.035, 0.012, 0.04), c.bling ? t : new THREE.MeshLambertMaterial({ color: 0x9aa0a6 }), [0, 0.02, 0.035]);
    } else if (c.slot === 'mouth') {
      const o = grill(c, 0.105, m, t); o.position.set(0, 0.06, -0.06); o.rotation.x = -0.5; g.add(o);
    } else if (c.kind === 'boa' || c.kind === 'lei') {
      const n = c.kind === 'lei' ? 20 : 15, r = c.kind === 'lei' ? 0.022 : 0.042;
      for (let i = 0; i < n; i++) put(new THREE.SphereGeometry(r, 8, 6), i % 2 && c.trim ? t : m, [Math.sin(i / n * 6.283) * 0.13, r, Math.cos(i / n * 6.283) * 0.13]);
    } else if (c.kind === 'scarf') {
      for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.09, 0.02, 0.4), m, [s * 0.055, 0.01, s * 0.03], [0, s * 0.12, 0]);
    } else if (c.kind === 'bowtie') {
      for (const s of [-1, 1]) put(new THREE.ConeGeometry(0.05, 0.09, 4), m, [s * 0.045, 0.03, 0], [0, 0, s * Math.PI / 2]);
    } else if (c.kind === 'bell') {
      put(new THREE.CylinderGeometry(0.035, 0.065, 0.11, 4), m, [0, 0.055, 0]); put(new THREE.TorusGeometry(0.12, 0.01, 5, 18), t, [0, 0.01, 0.1], [Math.PI / 2, 0, 0]);
    } else if (c.kind === 'neckerchief') {
      put(new THREE.ConeGeometry(0.16, 0.01, 3), m, [0, 0.005, 0], [0, 0.4, 0]);
    } else {
      const big = c.kind === 'daypack';
      put(new THREE.BoxGeometry(big ? 0.3 : 0.24, big ? 0.36 : 0.1, big ? 0.13 : 0.08), m, [0, big ? 0.18 : 0.05, 0], [big ? -0.25 : 0, 0, 0]);
      put(new THREE.TorusGeometry(big ? 0.12 : 0.16, 0.01, 5, 18), t, [0, 0.008, big ? 0.16 : 0], [Math.PI / 2, 0, 0]);
    }
    if (c.bling) glitter(g, 2500);
  },
  // Parts drawn by partMesh.js, laid down on the stump.
  ...Object.fromEntries(['stem', 'adapter', 'spokes', 'brakeHousing', 'shiftHousing', 'hubs', 'grips', 'cranks', 'frontMech', 'rearMech', 'cassette', 'chain', 'shifters', 'frontShifter', 'levers', 'brakes', 'saddle', 'pedals', 'light', 'headlamp', 'kickstand', 'rings', 'collar', 'skewers', 'bell', 'tail', 'ferrules', 'nipples', 'post', 'fenders', 'bottle', 'pump', 'fork']
    .map(slot => [slot, (g, part) => onStump(g, t => lay(t, partModel(slot, part), LIE[slot]))])),
};

// The thing found at a stash: slot is a part slot or 'kit'; part is its catalogue entry.
export function buildItem(slot, part = {}) {
  const g = new THREE.Group();
  (MAKE[slot] || (BAGS.includes(slot) ? MAKE.cargo : MAKE.kit))(g, part);
  return g;
}

// A repair stand: a foot, a post and an arm ending in a clamp. A bike lifted CLAMP.y off the ground
// with its seat tube at the clamp hangs in it; the post stands to the bike's left.
export const CLAMP = { y: 0.42 };
export function buildStand() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.3, 0.32, 0.03, 10), 0x33363a, [0.36, 0.015, -0.2]);
  tube(g, v(0.36, 0.03, -0.2), v(0.36, 1.3, -0.2), 0.025, 0x2f5d8a);
  tube(g, v(0.36, 1.27, -0.2), v(0.04, 1.27, -0.2), 0.022, 0x2f5d8a);
  block(g, 0.07, 0.09, 0.07, 0x1c1c1e, [0.03, 1.27, -0.2]);
  return g;
}
