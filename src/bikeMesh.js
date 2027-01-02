// Draws a bike (and rider) from a build. Every part is made of simple shapes sized from the
// catalogue's real numbers. Local axes: +z forward, +y up, -x is the rider's right (the drive side).
import * as THREE from 'three';
import { resolve, LACING, BAGS, placeOf, PARTS, COAT, SPACER_COLOURS } from './catalogue.js';
import { partModel } from './itemMesh.js';
import { layout, TOP_STACK, CROWN, REAR_GAP, STAY_R, spread, stayLine, stayOut, stayHalf, stayEnd, crankOut, taut, RING_X, RING_STEP, ARM_X, ABOVE, dropOf } from './geometry.js';
import { moreTubes, strung } from './moretubes.js';
import { CROWNS, drawCrown, plateEnd, bossAt } from './forkcrown.js';
import { dressRider, bone, bone2, joint as bend, clothMaterial, makeOwnHand } from './riderMesh.js';
import { makeArmParts, makeMiddle, worn } from './ownarm.js';
import { makeSide, layHand, propMesh, dressProp } from './handheld.js';
import { iceMaterial, goldMaterial, glitter } from './bling.js';
import { riderScale, clipless, CLOTH, setPost } from './apparel.js';
import { seatpost as seatpostMesh, postHead, dropLever, fender, scoop, bottleCage, framePump, trailer as trailerMesh } from './fitments.js';
import { barTrim } from './holds.js';
import { rimHalf, rimDeep, rimWalls, wallOf, stripeLine, crankset, pedal, eyeFace, pedalOut, cassette, rearMech, cageTo, frontMech, chainRun, chainLoop, cogX, lever, roadLever, shifter, grip, brakeSet, PAD_UP, VEE_UP, CANTI_WIDE, CENTER_YOKE, CENTER_TIP, saddle as saddleMesh, hub as hubMesh, flangeOf, bar, stem as stemMesh, quillAdapter, headset as headsetMesh, tread, orient, bake, bakeSteps, TOOTH, tyreLabels, rotor as rotorMesh, discCaliper, ROTOR_X, frameLook, joint, dropout, lamp, bottleDynamo, seatCollar, skewer, bell as bellMesh, tailLight, wireTail, housingMat, housingTube, fine, isFine, creased, rounded } from './partMesh.js';
import { frontRack, basket, rearRack, pannier, seatPack, barRoll, frameBag, saddleBag, wedge, stemBag, tankBag } from './cargoMesh.js';
import { oneMeshSteps } from './onemesh.js';
import { wholly } from './bits.js';
import { lighten } from './coarse.js';
import { FLIP_MIDDLE } from './physics.js';
import { painted } from './brands.js';
export { rounded };

const UP = new THREE.Vector3(0, 1, 0), TAPE_END = 0.08;      // where a drop bar's tape stops, out from the middle (m): by eye
const V = p => new THREE.Vector3(p[0], p[1], p[2]);
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const CRANK = 0.17, THIGH = 0.44, SHIN = 0.47;
const SILVER = 0xc4c8cf, BLACK = 0x1c1c1e;

// Stretch a unit cylinder so it runs from a to b.
function setTube(mesh, a, b) {
  const d = b.clone().sub(a);
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.scale.y = d.length();
  mesh.quaternion.setFromUnitVectors(UP, d.normalize());
  return mesh;
}

function tube(parent, mat, radius, a, b, sides = 12, rb = radius) {     // rb: the radius at b, for a tapered tube
  if (sides >= 10 && isFine()) sides = 26;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rb, radius, 1, sides), mat);
  m.castShadow = true;
  parent.add(m);
  return setTube(m, a, b);
}

function shape(parent, geometry, mat, at) {
  const m = new THREE.Mesh(geometry, mat);
  m.position.copy(at);
  m.castShadow = true;
  parent.add(m);
  return m;
}
// A tube along a curve.
function curved(parent, mat, radius, curve, segments = 24, r1 = radius, sides = isFine() ? 20 : 10) {     // r1: the radius at the curve's end, or a function of 0-1 along it
  const geo = new THREE.TubeGeometry(curve, segments, radius, sides), rAt = typeof r1 === 'function' ? r1 : t => radius + (r1 - radius) * t;
  if (r1 !== radius) {             // taper: pull each ring of vertices toward the centre line
    const p = geo.attributes.position, c = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const ring = Math.floor(i / (sides + 1)), t = ring / segments;
      curve.getPointAt(t, c); const to = rAt(t); q.fromBufferAttribute(p, i).sub(c);
      if (to.length) { q.x *= to[0] / radius; q.y *= to[1] / radius; q.z *= to[1] / radius; } else q.multiplyScalar(to / radius);   // [across the bike, fore and aft]: an oval one
      q.add(c);
      p.setXYZ(i, q.x, q.y, q.z);
    }
    geo.computeVertexNormals();
  }
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  parent.add(m);
  return m;
}
const ball = (parent, mat, r, at) => shape(parent, new THREE.SphereGeometry(r, 14, 10), mat, at);
// A unit vector square to d.
const squareTo = (d, want) => want.clone().addScaledVector(d, -want.dot(d)).normalize();   // want, turned square to d
const perpTo = d => (Math.abs(d.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).cross(d).normalize();

// A fork end: a flat forged tab, its tongue up in the blade, round about the axle, the slot open downward and an eyelet
// behind. dir: the way the blade runs down into it.
const FORK_END = 0.027;            // the blade stops this far short of the axle
function forkEnd(m, at, dir) {
  const sh = new THREE.Shape();
  sh.moveTo(-0.0052, 0.036); sh.lineTo(0.0052, 0.036); sh.lineTo(0.0056, 0.019); sh.quadraticCurveTo(0.0118, 0.0115, 0.0112, -0.001);
  sh.quadraticCurveTo(0.0102, -0.0098, 0.0045, -0.0112); sh.lineTo(0.0026, -0.0112); sh.lineTo(0.0026, 0);
  sh.absarc(0, 0, 0.0026, 0, Math.PI, false); sh.lineTo(-0.0026, -0.0112); sh.lineTo(-0.0045, -0.0112);
  sh.quadraticCurveTo(-0.0102, -0.0098, -0.0112, -0.001); sh.quadraticCurveTo(-0.0118, 0.0115, -0.0056, 0.019);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.0042, bevelEnabled: true, bevelThickness: 0.0009, bevelSize: 0.0009, bevelSegments: 2, curveSegments: 7 });
  geo.translate(0, 0, -0.0021); geo.rotateY(-Math.PI / 2); creased(geo);      // shape x runs along the bike (z), the plate stands in the wheel's plane
  const g = new THREE.Group();
  shape(g, geo, m, v(0, 0, 0));
  tube(g, m, 0.0045, v(-0.0029, 0.007, -0.0142), v(0.0029, 0.007, -0.0142), 12);
  g.position.copy(at);
  g.rotation.x = Math.atan2(-dir.z, -dir.y);
  return g;
}
// A curve's first `keep` (0-1 of its length), for a blade that stops short of the axle.
const upTo = (c, keep) => { const q = new THREE.Curve(); q.getPoint = q.getPointAt = (t, p = v(0, 0, 0)) => p.copy(c.getPointAt(t * keep)); return q; };

// A decal: text printed round a tube, centred at t (0-1 from a to b), on the side `out` points to. It reads left to
// right for someone looking at that side, upright, in plain bold capitals (names as text, no logos).
function decal(parent, text, a, b, r, t, out, color, cap = 0.6, edge = null, serif = false, bent = null) {   // bent: the tube's own curve, a point on it at t, when it isn't straight
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = serif ? '700 122px Georgia, "Times New Roman", serif' : '900 92px "Helvetica Neue", Arial, sans-serif', gap = serif ? 20 : 6;
  const setup = () => { x.font = font; if (x.letterSpacing !== undefined) x.letterSpacing = gap + 'px'; };
  setup();                                   // measure with the spacing on, or the first and last letters are cut off
  const w = Math.ceil(x.measureText(text).width + gap * text.length) + 32;
  c.width = w; c.height = 128;               // (resizing clears the context's settings)
  setup(); x.fillStyle = '#' + color.toString(16).padStart(6, '0'); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (edge != null) {                        // retro decals: the letters outlined in a second colour
    x.lineWidth = serif ? 6 : 14; x.lineJoin = 'round'; x.strokeStyle = '#' + edge.toString(16).padStart(6, '0');
    x.strokeText(text, w / 2, 68);
  }
  x.fillText(text, w / 2, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const d = b.clone().sub(a).normalize(), n = out.clone().addScaledVector(d, -out.dot(d)).normalize();
  let m = d.clone().cross(n);
  if (m.y < 0) m.negate();
  const right = m.clone().cross(n), flip = right.dot(d) < 0;
  const arc = 2 * cap * r, len = arc * w / 128 * 0.95, whole = a.distanceTo(b), mid = a.clone().lerp(b, t), R = r * 1.012, N = 8, M = 16;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) {
    const u = i / M, phi = (j / N * 2 - 1) * cap;
    const p = (bent ? bent(t + (u - 0.5) * len / whole) : mid.clone().addScaledVector(d, (u - 0.5) * len)).addScaledVector(n, Math.cos(phi) * R).addScaledVector(m, Math.sin(phi) * R);
    pos.push(p.x, p.y, p.z); uv.push(flip ? 1 - u : u, j / N);
  }
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) {
    const k = i * (N + 1) + j;
    idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  geo.addEventListener('dispose', () => tex.dispose());      // the words go with the bike: every one built used to leave its own behind on the graphics card
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -2 }));
  parent.add(mesh);
  return mesh;
}

// First person on the bike (main.js): no head, no torso, and your own arms (ownarm.js) in place of the figure's. The camera is over and behind the head, so
// the figure's own upper arms ended in the picture, at a shoulder that wasn't there (seen 2026-12-26). The legs end in the whole of your shorts and your own middle
// (makeMiddle), below the picture on level ground and seen when the front wheel comes up.
export function seenByYou(bike, on, who) {
  const u = bike.userData;
  for (const m of [...(u.hide || []), ...(u.torso || [])]) m.visible = !on;
  if (u.limbs && !!u.middle !== on) { if (on) u.middle = makeMiddle(bike, worn(who).body); else { u.middle.dispose(); u.middle = null; } }
  for (const l of u.limbs || []) {
    if (!!l.own === on) continue;
    if (on) {
      const w = worn(who); l.own = makeArmParts(bike, { ...w.arm, shadow: true }); l.own.size = l.hand.scale.clone();
      l.own.hand = makeOwnHand(u.k ?? 1, ...w.hand); l.own.hand.visible = false; bike.add(l.own.hand);     // for when it is off the bar: a wave, a can, a shifter on the frame
    } else { l.hand.scale.copy(l.own.size); l.own.dispose(); l.own.hand.removeFromParent(); l.own.hand.traverse(o => o.geometry?.dispose()); l.own = null; }
    l.arm.cut = on ? 1.01 : 0; l.elbow.visible = !on;
  }
}
// Its materials are left to go by themselves: they hold nothing on the graphics card but a share in their shaders (a name's picture goes with its shape: decal), and with the last share given up the
// shaders go too. The next bike, a moment later, then had all six compiled again: a freeze at every part you rested on in a shop (Finn, 2027-01-01: "the shops are really slow now").
export function disposeBike(bike) {
  bike.traverse(o => { o.geometry?.dispose(); });
}

// build: one part id per slot. Returns a group; userData.slots lists the groups that make up each
// slot, so the workshop can fly a part off and on.
// who is the rider's { kit, look } (apparel.js); without it the rider wears the starting kit.
export const buildBike = (build, how = {}) => fine(!how.lite, () => { const g = drawBike(build, how); for (;;) { const s = g.next(); if (s.done) return s.value; } });
// The same bike a piece at a time (a generator that returns it), for one made while you ride: whole, each held up a frame by 30 to 70 ms on an M3.
export function* bikeInSteps(build, how = {}) {
  for (const g = drawBike(build, how); ;) { const s = fine(!how.lite, () => g.next()); if (s.done) return s.value; yield; }
}
function* drawBike(build, { rider = true, who = null, lite = false } = {}) {
  const rk = riderScale(who?.look?.height), parts = resolve(build);
  if (lite && who && (build.fit?.post == null || build.fit.post === setPost(parts.frame))) parts.fit.post = setPost(parts.frame, who.look?.height);   // somebody else's bike is set up for their own legs
  const L = layout(parts, rk);
  const { frame: f, tyres, bars, drivetrain: dt, brakes, saddle } = parts;
  const mats = {};
  // Smooth shading, so round tubes look round. Polished alloy and steel catch a bright highlight and the
  // frame's paint a softer gloss (gloss() below); rubber, leather, cloth and the rider stay matte.
  const shiny = c => { const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255; return Math.min(r, g, b) > 0x80 && Math.max(r, g, b) - Math.min(r, g, b) < 0x1c; };
  const mat = color => mats[color] ??= shiny(color)
    ? new THREE.MeshPhongMaterial({ color, specular: 0x8c8c8c, shininess: 70 })
    : new THREE.MeshLambertMaterial({ color });
  const glosses = {}, gloss = color => glosses[color] ??= new THREE.MeshPhongMaterial({ color, specular: 0x5a5a5a, shininess: 60 });
  // The iced-out frame (bling.js): diamond pavé where the paint goes, gold lugs and fork, until it is repainted.
  const iced = f.bling && parts.paint.color == null, gold = iced ? goldMaterial() : null;
  const paint = iced ? iceMaterial() : gloss(parts.paint.color ?? f.color), metal = iced ? gold : mat(SILVER);   // iced: gold collar, cups, bosses

  const bike = new THREE.Group(), slots = {};
  const part = (slot, parent) => {
    const g = new THREE.Group();
    (slots[slot] ??= []).push(g);
    parent.add(g);
    return g;
  };
  // A part drawn by partMesh.js, placed at `at` in its slot's group.
  const fit = (slot, parent, built, at = v(0, 0, 0)) => {
    built.position.add(at);
    part(slot, parent).add(built);
    return built;
  };
  const [bb, rear, front, cluster, headTop, headBot] = [L.bb, L.rear, L.front, L.cluster, L.headTop, L.headBot].map(V);
  const steerer = V(L.steerer), seatDir = V(L.seatDir), sp = spread(f), bladeSide = s => v(s * sp.blade, 0, 0);
  const along = (a, b, t) => a.clone().lerp(b, t);

  // The fork, bars, front wheel and anything bolted to them turn together about a vertical line.
  const pivot = v(0, 0, L.pivotZ);
  const steer = new THREE.Group();
  steer.position.copy(pivot);
  bike.add(steer);
  const rel = p => p.clone().sub(pivot);
  // A cargo bike's fork (L.cargo) stands out in front on its own line and turns with the bars by a rod: fg is whatever the fork
  // hangs on, relF a point in it. On every other bike that is the bars' own group.
  const cargo = L.cargo, steerF = cargo ? new THREE.Group() : null, fg = steerF ?? steer, pivotF = cargo ? v(0, 0, cargo.pivotZ) : pivot, relF = p => p.clone().sub(pivotF);
  if (cargo) { steerF.position.copy(pivotF); bike.add(steerF); }

  // Frame: tubes in the frame's paint scheme, joined by lugs, fillets or weld beads (frameLook), with
  // dropouts, a BB shell, a chainstay bridge, bottle bosses and a seat binder.
  const fr = part('frame', bike), look = frameLook(f), k = f.fat * (look.slim ?? 1), factory = parts.paint.color == null;
  const stayTop = f.triple ? along(cluster, headTop, 0.17) : cluster;
  const STAY_X = f.triple ? 0.024 : 0.02;   // where the seat stays meet the seat tube (or the top tube), each side of the middle   // GT's triple triangle: stays run on to the top tube
  const seatTop = cluster.clone().addScaledVector(seatDir, f.above ?? ABOVE);
  // The stays, each side's line from the dropout (0) to the bottom bracket or the seat tube (1), bent out round the tyre (stayLine in geometry.js).
  const CS_X = stayEnd(f), csLen = bb.distanceTo(rear), ssLen = stayTop.distanceTo(rear);
  const csLine = stayLine(f, 'chain', csLen, CS_X), ssLine = stayLine(f, 'seat', ssLen, STAY_X);
  const ease = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  const onCS = (s, t) => along(rear, bb, t).setX(s * stayOut(csLine, t * csLen)),
    ssAt = t => along(rear, stayTop, t).add(v(0, (stayTop.z - rear.z) / ssLen, (rear.y - stayTop.y) / ssLen).multiplyScalar((look.bow ?? 0) * Math.sin(Math.PI * t))), onSS = (s, t) => ssAt(t).setX(s * stayOut(ssLine, t * ssLen));   // look.bow: how far back the seat stays bow, seen from the side (m)
  // The paint job (catalogue.js coatOf): 'maker' is the frame's own scheme on its factory paint, solid over a repaint.
  const job = parts.coat ?? COAT, paintOf = id => PARTS.paint.find(q => q.id === id)?.color ?? f.color;
  const scheme = job.scheme === 'maker' ? (factory ? look.scheme : 'solid') : job.scheme;
  const secondColour = job.scheme === 'maker' ? look.second : paintOf(job.second), second = gloss(secondColour);
  const base = new THREE.Color(parts.paint.color ?? f.color), to = new THREE.Color(secondColour);
  const lo = bb.y - 0.05, hi = headTop.y + 0.02, zFront = headTop.z + 0.03, zBack = rear.z;
  const fades = scheme === 'fade' || scheme === 'sweep';
  // The paint at a point, on the main triangle, the stays or the fork. A fade runs from the base colour low down into the
  // second colour up top ('fade'), or from the head tube back to the dropouts ('sweep'), in bands; two-tone paints the
  // stays and fork in the second colour.
  const coat = (p, where = 'main') => {
    if (scheme === 'twotone' && where !== 'main') return second;
    if (!fades) return paint;
    const t = scheme === 'fade' ? (p.y - lo) / (hi - lo) : (p.z - zFront) / (zBack - zFront);
    return gloss(base.clone().lerp(to, Math.round(Math.max(0, Math.min(1, t)) * 8) / 8 * 0.9).getHex());
  };
  const ptube = (r, a, b, rb = r, where) => {
    const n = fades ? Math.max(1, Math.ceil(a.distanceTo(b) / 0.05)) : 1;
    for (let i = 0; i < n; i++) {
      const p = a.clone().lerp(b, i / n), q = a.clone().lerp(b, (i + 1) / n);
      tube(fr, coat(p.clone().lerp(q, 0.5), where), r + (rb - r) * i / n, p, q, 12, r + (rb - r) * (i + 1) / n);
    }
  };
  const ttEnd = headTop.clone().addScaledVector(steerer, look.drop ?? f.drop ?? 0.02), dtEnd = headBot.clone().addScaledVector(steerer, -0.02);
  // The down tube, straight or arched up and back (look.arc: how far, m), so it only ever moves away from the front tyre: a point on it, from the bottom bracket (0) to the head tube (1).
  const dtCurve = look.arc && new THREE.QuadraticBezierCurve3(bb, along(bb, dtEnd, 0.5).add(v(0, dtEnd.z - bb.z, bb.y - dtEnd.y).normalize().multiplyScalar(look.arc * 2)), dtEnd);
  const onDT = t => dtCurve ? dtCurve.getPointAt(Math.max(0, Math.min(1, t))) : along(bb, dtEnd, t), dtWay = t => dtCurve ? dtCurve.getTangentAt(t) : dtEnd.clone().sub(bb).normalize();
  // A bent main tube, in the paint scheme's bands where it fades.
  const btube = (r, curve) => {
    const n = fades ? 10 : 1;
    for (let i = 0; i < n; i++) {
      const c = new THREE.Curve();
      c.getPoint = c.getPointAt = (t, q = v(0, 0, 0)) => curve.getPointAt(Math.min(1, (i + t) / n), q);
      curved(fr, coat(curve.getPointAt((i + 0.5) / n)), r, n > 1 ? c : curve, n > 1 ? 4 : 28);
    }
  };
  ptube(0.016 * k, bb, seatTop);
  // A step-through (look.step): the top tube swoops down from the head tube, levelling off to meet the seat tube low down. A swooped one
  // (look.swoop) leaves the head tube steeply and levels off to meet the seat tube below its top, where the seat stays join.
  // An arched one (look.hump: how far it rises, m) runs where a straight one does, bowed up in the middle.
  const swoop = look.swoop != null, stepAt = swoop || look.step ? along(bb, cluster, look.swoop ?? look.step) : null;
  // It sags less over an arched down tube on a small frame, so there is always room for the housing between the two.
  let sag = !swoop && stepAt && v(0, stepAt.y + 0.044, stepAt.z + (ttEnd.z - stepAt.z) * 0.56);
  if (sag && look.level) sag = ttEnd.clone().lerp(stepAt, 0.5);          // a Platypus's runs straight down to it
  if (sag && dtCurve) {
    const low = sag, mid = ttEnd.clone().lerp(stepAt, 0.5), near = () => [0.25, 0.35, 0.45, 0.55, 0.65].some(t => { const p = new THREE.QuadraticBezierCurve3(ttEnd, sag, stepAt).getPoint(t); return dtCurve.getPoints(20).some(q => q.distanceTo(p) < 0.034 * k + 0.03); });
    for (let u = 0.1; u < 1.05 && near(); u += 0.1) sag = low.clone().lerp(mid, u);
  }
  // look.wave: rises and dips of the top tube off its straight line, [how far along from the head tube (0-1), up (m)]. look.glide: it sweeps up off the head tube and over the seat tube into the
  // line of the seat stays, one curve from the head tube to the axle. Both, like the arch, are looks: the ends stay where the numbers put them.
  const arched = look.hump != null || look.wave != null || look.glide != null, ttUpWay = squareTo(cluster.clone().sub(ttEnd).normalize(), UP);
  const waved = look.wave && new THREE.CatmullRomCurve3([[0, 0], ...look.wave, [1, 0]].map(([t, up]) => along(ttEnd, cluster, t).addScaledVector(ttUpWay, up)), false, 'centripetal');
  const glide = look.glide != null && (() => { const n = ttEnd.distanceTo(cluster), fall = ssAt(0.97).sub(ssAt(1)).normalize();
    return new THREE.CubicBezierCurve3(ttEnd, ttEnd.clone().add(cluster.clone().sub(ttEnd).multiplyScalar(0.38)).addScaledVector(ttUpWay, look.glide), cluster.clone().addScaledVector(fall, -n * 0.3), cluster); })();
  const ttCurve = waved || glide || (look.hump ? new THREE.QuadraticBezierCurve3(ttEnd, ttEnd.clone().lerp(cluster, 0.5).add(v(0, look.hump * 2, 0)), cluster) : stepAt && new THREE.QuadraticBezierCurve3(ttEnd, swoop ? v(0, stepAt.y - 0.004, stepAt.z + (ttEnd.z - stepAt.z) * 0.42) : sag, stepAt));
  const twin = look.twin && [along(headTop, headBot, look.twin[0]), along(bb, cluster, look.twin[1])], TWIN_R = 0.0127 * k;   // a second top tube, sloping back under the first
  const onTop = t => ttCurve ? ttCurve.getPointAt(1 - t) : along(cluster, ttEnd, t);   // a point on the top tube, from the seat tube (0) to the head tube
  yield;
  // Decals: the maker down the down tube, the model along the top tube, on the factory paint (a repaint goes over them)
  // unless the paint job puts them back; retro ones are outlined in the second colour; your own words go down the down tube.
  const decals = job.decals === 'maker' ? (factory && !iced ? 'names' : 'none') : job.decals;
  if (decals !== 'none' && typeof document !== 'undefined') {
    const under = fades ? base.clone().lerp(to, 0.45) : base, lum = under.r * 0.3 + under.g * 0.59 + under.b * 0.11, ink = job.ink === 'auto' ? (lum > 0.55 ? 0x1c1c1e : 0xf4f4f0) : paintOf(job.ink);
    const edge = decals === 'retro' ? (job.ink === 'auto' || paintOf(job.ink) === secondColour ? (lum > 0.55 ? 0xf4f4f0 : 0x1c1c1e) : secondColour) : null;
    const nameInk = job.ink === 'auto' && look.ink != null && factory ? look.ink : ink;
    const [maker, model] = painted(f), words = (decals === 'own' && job.text || maker).toUpperCase();
    const sides = f.real ? [look.wordsAt === 0.3 ? words : look.serif ? model : model.toUpperCase()] : look.words;     // with made-up makers (brands.js) its new name; the one at 0.3 is its maker's
    // look.words: some makers put only the model's name on the down tube, small (one for each side of the frame, left first).
    if (look.words && decals !== 'own') for (const s of [-1, 1]) {
      decal(fr, sides[s < 0 ? sides.length - 1 : 0], bb, dtEnd, 0.018 * k, look.wordsAt ?? 0.62, v(s, 0, 0), job.ink === 'auto' && look.ink != null ? look.ink : job.ink === 'auto' && lum <= 0.55 ? 0xeee4c8 : ink, look.serif ? 1.3 : look.wordsAt ? 1.05 : 0.62, edge ?? look.serif ?? null, look.serif != null, dtCurve && onDT);
    } else for (const s of [-1, 1]) {
      decal(fr, words, bb, dtEnd, 0.018 * k, 0.56, v(s, 0, 0), nameInk, 1.4, edge, false, dtCurve && onDT);
      if (!stepAt && decals !== 'own') decal(fr, model.toUpperCase(), cluster, ttEnd, 0.015 * k, look.nameAt ?? (f.triple ? 0.6 : 0.52), v(s, 0, 0), nameInk, 0.85, edge, false, ttCurve && onTop);
    }
  }
  // Two thin top tubes for one, side by side. look.mixte: a step-through's, running on into its low stays. look.doubled: past both sides of the seat tube and into the seat stays.
  const halfR = (look.mixte ? 0.0075 : 0.0095) * k;
  const halves = (look.doubled || look.mixte) && [-1, 1].map(s => {
    const from = look.mixte ? 0.0095 : halfR * 0.95, past = look.mixte ? 0.02125 * k : 0.016 * k + halfR * 0.9, n = 14;
    const line = [...Array(n + 1)].map((_, i) => onTop(1 - i / n).setX(s * (from + (past - from) * i / n)));
    return new THREE.CatmullRomCurve3(look.mixte ? line : line.concat(onSS(s, 0.95), onSS(s, 0.88)));
  });
  if (halves) for (const c of halves) curved(fr, coat(cluster), halfR, c, lite ? 24 : 48);
  else if (ttCurve) btube(0.015 * k, ttCurve);
  else ptube(0.015 * k, cluster, ttEnd);
  if (dtCurve) btube(0.018 * k, dtCurve); else ptube(0.018 * k, bb, dtEnd);
  if (twin) ptube(TWIN_R, ...twin);
  // look.more (moretubes.js; docs/world-frames.md): a second top tube, a strut, or a pair of rails that run back past the seat tube.
  const extras = moreTubes(look.more ?? [], { ht: t => along(headTop, headBot, t), st: t => along(bb, cluster, t), tt: onTop, dt: onDT, ss: ssAt, side: onSS, rear, k, tyre: sp.tyre, tread: L.rim + sp.tyre });
  for (const e of extras) if (e.curve) curved(fr, coat(e.curve.getPointAt(0.5)), e.r, e.curve, lite ? 20 : 40); else ptube(e.r, e.a, e.b);
  tube(fr, scheme === 'panels' ? second : coat(headTop), 0.021 * k, headTop, headBot);
  if (scheme === 'panels' && look.band !== null) tube(fr, second, 0.0165 * k, along(bb, cluster, look.band?.[0] ?? 0.45), along(bb, cluster, look.band?.[1] ?? 0.75));   // the seat-tube band
  if (scheme === 'bands') for (const t of [0.6, 0.68, 0.76]) {     // three stripes round the seat tube and the down tube, 80s style
    tube(fr, second, 0.0166 * k, along(bb, seatTop, t - 0.018), along(bb, seatTop, t + 0.018));
    tube(fr, second, 0.0186 * k, onDT(t * 0.55 + 0.53 - 0.012), onDT(t * 0.55 + 0.53 + 0.012));   // up by the head tube, clear of the decal
  }
  tube(fr, coat(bb), 0.021 * k, v(-sp.shell, bb.y, bb.z), v(sp.shell, bb.y, bb.z));                        // BB shell, 68 mm, 100 on a fat bike
  if (iced || !parts.collar) {
    tube(fr, metal, 0.02 * k, seatTop.clone().addScaledVector(seatDir, -0.012), seatTop);                 // seat collar
    tube(fr, metal, 0.0035, seatTop.clone().add(v(-0.016 * k, -0.006, -0.02 * k)), seatTop.clone().add(v(0.016 * k, -0.006, -0.02 * k)), 6);   // binder bolt
  } else {                                // the seatpost clamp (its own slot): turned to lie along the seat tube
    // A brazed-on binder is part of the frame, so it wears the frame's paint; aluminium frames have a plain clamp there.
    const binder = parts.collar.style === 'binder' && f.metal === 'steel' ? { ...parts.collar, color: base.getHex() } : parts.collar;
    const sc = fit('collar', bike, seatCollar(binder, binder === parts.collar ? mat : c => c === binder.color ? paint : mat(c), { r: 0.0165 * k }), seatTop);
    sc.quaternion.setFromUnitVectors(UP, seatDir);
  }
  // The headset (its own slot), and under a threadless stem its spacers: 10 mm ones, and a 5 mm one when the stack needs it,
  // in the fit's spacer colour. The stem's height on the Fit tab is how tall the stack is.
  const htUp = steerer.clone().negate(), threadedHead = parts.headset?.cups ? parts.headset.cups === 'threaded' : f.threaded;
  fit('headset', bike, headsetMesh(parts.headset, mat, { top: headTop, bottom: headBot, up: htUp, r: 0.021 * k, threaded: threadedHead }));
  if (L.spacers > 0) {
    const [, colour] = SPACER_COLOURS[parts.fit.spacer ?? 0] ?? SPACER_COLOURS[0], sm = mat(colour ?? parts.headset?.color ?? SILVER), gap = mat(BLACK);
    const r = (f.steerer > 1 ? 0.0172 : 0.0152), sizes = [];
    for (let left = L.spacers; left >= 5; left -= left >= 10 ? 10 : 5) sizes.push(left >= 10 ? 10 : 5);
    let at = TOP_STACK;
    for (const mm of sizes) {
      const a = rel(headTop).addScaledVector(htUp, at), b = rel(headTop).addScaledVector(htUp, at + mm / 1000);
      tube(part('headset', steer), sm, r, a.clone().addScaledVector(htUp, 0.0004), b.clone().addScaledVector(htUp, -0.0004), 18);
      tube(part('headset', steer), gap, r - 0.0012, a.clone().addScaledVector(htUp, -0.0004), a.clone().addScaledVector(htUp, 0.0004), 12);
      at += mm / 1000;
    }
  }
  yield;
  // Each stay is one bent tube, thin at the dropout: the chain stay is fullest past the tyre, by the bottom bracket, and squeezed
  // flat sideways between the tyre and the chainrings (squeeze).
  const stay = (on, rAt, from, squash) => {      // from: where along it the tube starts, past the dropout's tongue; squash: a chain stay's side
    const n = fades ? 8 : 1, seg = Math.ceil((lite ? 14 : 24) / n);
    for (let i = 0; i < n; i++) {
      const c = new THREE.Curve(), T = t => from + (1 - from) * (i + t) / n;
      c.getPoint = (t, q = v(0, 0, 0)) => q.copy(on(T(t)));
      c.getPointAt = c.getPoint;               // (points along it are even enough, and the tapers are by distance from the axle)
      const m = curved(fr, coat(on(T(0.5)), 'stay'), 0.011 * k, c, seg, t => rAt(T(t)) * k);
      if (squash) squeeze(m, (x, y, z, j, n) => T(Math.floor(j * (seg + 1) / n) / seg), squash);
    }
    const cap = ball(fr, coat(on(from), 'stay'), rAt(from) * k * 1.015, on(from));       // its end, domed over the tongue
    cap.scale.y = 1.3; cap.quaternion.setFromUnitVectors(UP, on(from).sub(on(from + 0.03)).normalize());
  };
  const past = (L.rim + sp.tyre * 1.3) / csLen;     // where the chain stay is past the tyre's widest
  const csR = t => 0.0068 + (STAY_R.chain - 0.0068) * ease(t, 0.05, 0.5) + (0.011 - STAY_R.chain) * ease(t, past, 1);
  const csHalf = t => { const e = (1 - t) * csLen, r = csR(t) * k, flat = Math.min(r, stayHalf(f, e)); return flat + (r - flat) * (1 - ease(e, 0.008, 0.03)); };   // round again where it meets the shell
  const squeeze = (m, tAt, s) => {               // draws a mesh's corners in toward side s's chain stay as the stay is squeezed there; tAt: where along it a corner is
    const p = m.geometry.attributes.position;
    for (let j = 0; j < p.count; j++) { const x = p.getX(j), t = Math.min(1, tAt(x, p.getY(j), p.getZ(j), j, p.count)), mid = onCS(s, t).x; p.setX(j, mid + (x - mid) * csHalf(t) / (csR(t) * k)); }
    m.geometry.computeVertexNormals();
  };
  for (const s of [-1, 1]) {
    stay(t => onCS(s, t), csR, 0.026 / csLen, s);
    stay(t => onSS(s, t), t => 0.0058 + (STAY_R.seat - 0.0058) * ease(t, 0.05, 0.4) + (0.0078 - STAY_R.seat) * ease(t, 0.8, 1), 0.026 / rear.distanceTo(stayTop));
    const drop = onCS(s, 0);
    dropout(fr, look.ends != null ? mat(look.ends) : coat(rear, 'stay'), drop, bb.clone().sub(rear).normalize(), (look.bow ? ssAt(0.07) : stayTop.clone()).sub(rear).normalize(), look.dropout, s < 0);
  }
  const csb = Math.min(0.97, Math.max(0.83, (L.R + REAR_GAP + 0.006 * k) / csLen));   // the chainstay bridge, ahead of the tyre on short stays
  tube(fr, coat(bb, 'stay'), 0.006 * k, onCS(-1, csb), onCS(1, csb), 8);
  // The front of a cargo bike: a spar on from the rider's head tube to a short head tube over the little wheel, a truss over it,
  // and the load bed: two square rails, cross tubes and webbing, all fixed to the frame. The rod runs under the spar from an arm on the
  // rider's steerer to one on the fork. Both arms stand the same way and the same length, so the rod only shifts along (poseBike).
  const nose = [];                 // the spar and truss, [radius, a, b], for the housing to keep out of
  let rod = null;
  if (cargo) {
    const fTop = V(cargo.top), fBot = V(cargo.bot), { y, from, w, l } = cargo.bed, spar = along(fTop, fBot, 0.55), RAIL = 0.032;
    ptube(0.021 * k, dtEnd, spar);
    tube(fr, coat(headTop), 0.021 * k, fTop, fBot);
    const neck = along(headTop, headBot, (headTop.y - (y - 0.03)) / (headTop.y - headBot.y)), knee = along(dtEnd, spar, 0.52);
    ptube(0.014 * k, neck, knee); ptube(0.014 * k, knee, along(fTop, fBot, 0.12));
    nose.push([0.021 * k, dtEnd, spar], [0.014 * k, neck, knee], [0.014 * k, knee, fTop], [0.021 * k, headTop, headBot]);
    const box = (m, w, h, d, x, y, z) => shape(fr, new THREE.BoxGeometry(w, h, d), m, v(x, y, z));
    for (const s of [-1, 1]) box(coat(fTop), RAIL, RAIL, l, s * (w - RAIL) / 2, y - RAIL / 2, from + l / 2);
    const cross = [0.02, fTop.z - from, l - 0.02].map(z => from + z);
    for (const z of cross) box(coat(fTop), w - RAIL * 2, RAIL * 0.8, RAIL * 0.8, 0, y - RAIL / 2, z);
    for (const s of [-1, 1]) for (const z of [knee.z]) tube(fr, coat(fTop), 0.008, v(0, knee.y, z), v(s * (w / 2 - RAIL), y - RAIL * 0.6, z + 0.03));   // struts out to the rails
    const web = mat(0x1b1b1d), straps = Math.round(l / 0.11);
    for (let i = 0; i < straps; i++) box(web, w, 0.003, 0.045, 0, y + 0.0015, from + l * (i + 0.7) / (straps + 0.4));
    // The rod and its arms (in the bars' and the fork's groups), and the foot of the rider's steerer under its bearing.
    const armY = headBot.y - 0.028, forkY = fBot.y + steerer.y * CROWN - 0.006, black = mat(0x1c1c1e), REACH = 0.06;
    const a = part('frame', steer), b = part('frame', fg), at = (o, y) => o.clone().addScaledVector(steerer, (y - o.y) / steerer.y), p = at(headBot, armY), q = at(fBot, forkY);
    tube(a, black, 0.0145, rel(headBot), rel(at(headBot, armY - 0.008)), 14);
    tube(a, black, 0.0075, rel(p), rel(p).setX(REACH)); tube(b, black, 0.0075, relF(q), relF(q).setX(REACH));
    rod = new THREE.Group(); bike.add(rod);
    Object.assign(rod.userData, { reach: REACH, axis: steerer.clone().negate(), on: [[steer, at(headBot, 0), pivot], [steerF, at(fBot, 0), pivotF]] });
    const g = part('frame', rod);
    tube(g, black, 0.006, p, q); for (const e of [p, q]) ball(g, black, 0.0115, e);
  }
  // Bottle bosses: a pair on top of the down tube (a second pair underneath on some), and under the top tube on some.
  const boss = (at, out, r) => tube(fr, metal, 0.0028, at.clone().addScaledVector(out, r), at.clone().addScaledVector(out, r + 0.005), 6);
  const dtUp = squareTo(dtEnd.clone().sub(bb).normalize(), UP);   // square to the down tube, upward
  for (const t of [0.42, 0.6]) boss(onDT(t), dtUp, 0.018 * k);
  if (look.bosses.down > 1) for (const t of [0.2, 0.36]) boss(onDT(t), dtUp.clone().negate(), 0.018 * k);
  if (look.bosses.seat) for (const t of [0.38, 0.54]) boss(along(bb, cluster, t), squareTo(seatDir, v(0, 0, 1)), 0.016 * k);
  if (twin) for (const t of [0.62, 0.8]) boss(along(...twin, t), squareTo(twin[1].clone().sub(twin[0]).normalize(), UP), TWIN_R);
  if (look.bosses.top) for (const t of [0.35, 0.55]) {
    const at = onTop(t);
    boss(at, v(0, look.step ? 1 : -1, 0), 0.015 * k);     // a step-through's bottle stands on top of it
  }
  yield;
  // Joints, in the paint (or bare alloy lugs).
  const jm = iced ? gold : job.accent !== 'none' ? gloss(paintOf(job.accent)) : look.lug != null ? mat(look.lug) : null, dir = (a, b) => b.clone().sub(a).normalize();
  const edge = look.edge != null ? mat(look.edge) : null;
  const line = look.line != null ? mat(look.line) : null;   // hand-painted lines round the lugs and the head tube's ends
  // Lugs cut at the framebuilder have a shadow line under their edge where they are the tubes' colour, and their windows show dark; in another colour the tube's paint shows through.
  const shade = look.lugs && gloss(base.clone().multiplyScalar(0.35).getHex());
  const j = (at, to, r, kind = look.joins) => joint(fr, jm ?? coat(at), kind, at, [dir(at, to)], r, edge ?? (kind !== 'lugs' ? null : line ?? (look.lugs && !jm ? shade : null)), look.lugs && { style: look.lugs, cut: jm ? coat(at) : shade });
  if (halves) for (const c of halves) j(ttEnd.clone().setX(c.getPointAt(0).x), c.getPointAt(0.05), halfR);
  else j(ttEnd, ttCurve ? ttCurve.getPointAt(0.05) : cluster, 0.015 * k);
  j(dtEnd, dtCurve ? onDT(0.95) : bb, 0.018 * k);
  for (const e of extras) for (const [p, q] of e.curve ? [[e.a, e.curve.getPointAt(0.04)], [e.b, e.curve.getPointAt(0.96)]] : [[e.a, e.b], [e.b, e.a]]) j(p, q, e.r);
  if (twin) { j(twin[0], twin[1], TWIN_R); j(twin[1], twin[0], TWIN_R); }
  if (look.joins === 'lugs') { j(headTop, headBot, 0.021 * k); j(headBot, headTop, 0.021 * k); }
  // Cream windows (look.windows): a small triangle cut in each lug, at the front of the head tube's and on the sides of the seat lug's.
  const windows = look.windows && scheme === 'panels', win = (at, out, up, size) => {
    const a = at.clone().addScaledVector(up, size), side = up.clone().cross(out).multiplyScalar(size * 0.85), geo = new THREE.BufferGeometry().setFromPoints([a, at.clone().add(side), at.clone().sub(side)]);
    geo.setAttribute('normal', new THREE.Float32BufferAttribute([out, out, out].flatMap(n => [n.x, n.y, n.z]), 3)); geo.setIndex([0, 1, 2, 0, 2, 1]);
    shape(fr, geo, second, v(0, 0, 0));
  };
  if (windows) {
    const out = perpTo(steerer); out.set(0, -steerer.z, steerer.y); if (out.z < 0) out.negate();
    for (const [a, b] of [[headTop, headBot], [headBot, headTop]]) win(a.clone().addScaledVector(dir(a, b), 0.017).addScaledVector(out, 0.0241 * k), out, dir(a, b), 0.009);
  }
  else if (line) for (const [a, b] of [[headTop, headBot], [headBot, headTop]]) {   // a band round each end of the head tube, its edge picked out
    const d = dir(a, b), p = t => a.clone().addScaledVector(d, t);
    tube(fr, jm ?? coat(a), 0.0222 * k, a, p(0.014), 16);
    const ring = shape(fr, new THREE.TorusGeometry(0.0218 * k, 0.0012, 5, 24), line, p(0.0145));
    ring.quaternion.setFromUnitVectors(v(0, 0, 1), d);
  }
  j(cluster, bb, 0.016 * k, look.seatLug ? 'lugs' : look.joins);
  const lowStays = [];               // a step-through's, for the housing to keep out of
  if (swoop) j(stepAt, ttCurve.getPointAt(0.95), 0.015 * k);
  else if (stepAt) {
    const out = ttCurve.getTangentAt(1), LEAD = look.mixte ? 0 : look.level ? 0.004 : 0.05, R = 0.0075 * k;
    if (!halves) j(stepAt.clone().addScaledVector(out, -0.012), ttCurve.getPointAt(0.93), 0.015 * k);
    // The top tube runs on past the seat tube in the same line as two thin stays: brazed to its sides from LEAD ahead, by the seat tube on
    // either side, then turning down into the seat stays a little way up from the dropouts (look.lowStays of the stay's length).
    const meet = ssAt(look.lowStays), far = stepAt.distanceTo(meet), fall = ssAt(0).sub(ssAt(1)).normalize();
    // A Platypus's (look.level) start afresh from the seat tube's sides instead, nearly level, and run out to the seat stays in one shallow curve.
    const back = look.level ? new THREE.QuadraticBezierCurve3(stepAt, along(stepAt, meet, 0.5).add(v(0, -0.02, 0)), meet) : new THREE.CubicBezierCurve3(stepAt, stepAt.clone().addScaledVector(out, far * 0.36), meet.clone().addScaledVector(v(0, 0, -1).lerp(fall, 0.62).normalize(), -far * 0.33), meet);
    const lead = LEAD / ttCurve.getLength(), len = back.getLength(), run = t => t < 0 ? ttCurve.getPointAt(1 + t / LEAD * lead) : back.getPointAt(Math.min(1, t / len));   // t: metres past the seat tube
    // How far out each runs: a string pulled tight from the seat tube's side to the seat stay, round the widest tyre the frame takes.
    const round = sp.tyre + 0.006 + R, tread = L.rim + sp.tyre, need = [[0, 0.016 * k + R * 0.7]];
    for (let i = 1; i < 24; i++) { const d = len * i / 24, c = run(d).distanceTo(rear) - tread; if (Math.abs(c) < round) need.push([d, Math.sqrt(round * round - c * c)]); }
    need.push([len, onSS(1, look.lowStays).x]);
    const wide = taut(need), wideAt = d => d < 0 ? need[0][1] + (0.008 * k - need[0][1]) * ease(-d, 0, LEAD) : stayOut(wide, d);
    for (const s of [-1, 1]) {
      const c = new THREE.CatmullRomCurve3([...Array(25)].map((_, i) => { const d = -LEAD + (len + LEAD) * i / 24; return run(d).setX(s * wideAt(d)); }));
      curved(fr, coat(meet, 'stay'), R, c, lite ? 20 : 40, t => R * (1 - 0.2 * ease(t, 0.6, 1)));
      ball(fr, coat(meet, 'stay'), R * 0.95, c.getPointAt(1));       // filed smooth into the seat stay
      lowStays.push(c);
    }
    if (look.level) { const t = 0.3; tube(fr, coat(stepAt, 'stay'), 0.0055 * k, lowStays[0].getPointAt(t), lowStays[1].getPointAt(t), 8); }   // the bridge between them, ahead of the tyre
  } else if (!halves) j(cluster, ttCurve ? onTop(0.05) : headTop, 0.015 * k);
  j(bb, cluster, 0.016 * k); j(bb, dtCurve ? onDT(0.05) : headBot, 0.018 * k);
  for (const s of [-1, 1]) {
    if (!f.triple) j(onSS(s, 1), onSS(s, 0.9), 0.008 * k);
    const n = fr.children.length;
    j(onCS(s, 1), onCS(s, 0.95), 0.0105 * k);
    for (const m of fr.children.slice(n)) {          // its lug or fillet is squeezed with the stay, or the rings would touch it
      m.updateMatrix(); m.geometry.applyMatrix4(m.matrix);
      m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1);
      squeeze(m, (x, y, z) => 1 - ((y - bb.y) * (rear.y - bb.y) + (z - bb.z) * (rear.z - bb.z)) / csLen ** 2, s);
    }
  }
  if (scheme === 'splatter') {                 // flecks of a second colour, the same on every build of the frame
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const runs = [[bb, seatTop, 0.016], ...(ttCurve && !arched ? [] : [[cluster, ttEnd, 0.015, onTop]]), [bb, dtEnd, 0.018, onDT]];
    for (let i = 0; i < 90; i++) {
      const [a0, b0, r, on] = runs[i % runs.length], t = 0.1 + rnd() * 0.8, p = on ? on(t) : along(a0, b0, t), ang = rnd() * Math.PI * 2;
      const d = dir(a0, b0), x = perpTo(d), y = d.clone().cross(x);
      const fleck = ball(fr, second, 0.0022 + rnd() * 0.002, p.addScaledVector(x, Math.cos(ang) * r * k).addScaledVector(y, Math.sin(ang) * r * k));
      fleck.scale.setScalar(0.5);
      fleck.geometry = new THREE.SphereGeometry(fleck.geometry.parameters.radius, 5, 3);
    }
  }
  if (scheme === 'crackle') {                  // fine jagged cracks of a second colour, lying on the main tubes: one mesh, the same on every build of the frame
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pos = [], nor = [], idx = [];
    for (const [a, b, r, n] of [[bb, seatTop, 0.016, 5], [cluster, ttEnd, 0.015, 6], [bb, dtEnd, 0.018, 7], [headTop, headBot, 0.021, 2]]) {
      const d = dir(a, b), x = perpTo(d), y = d.clone().cross(x), long = a.distanceTo(b), R = r * k * 1.006;
      for (let i = 0; i < n * (lite ? 8 : 26); i++) {
        let h = long * (0.03 + rnd() * 0.94), ang = rnd() * Math.PI * 2, way = rnd() * Math.PI * 2;
        const w = 0.0003 + rnd() * 0.0004, first = pos.length / 3;
        for (let q = 0; q < 5; q++) {          // a strip of four short pieces, each off at an angle to the last
          for (const e of [-w, w]) {
            const u = ang + Math.cos(way) * e / R, n = x.clone().multiplyScalar(Math.cos(u)).addScaledVector(y, Math.sin(u)), p = a.clone().addScaledVector(d, h - Math.sin(way) * e).addScaledVector(n, R);
            pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z);
          }
          if (q < 4) { const o = first + q * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o, o + 2, o + 1, o + 1, o + 2, o + 3); }
          way += (rnd() - 0.5) * 2.4;
          const step = 0.003 + rnd() * 0.006;
          h = Math.max(0, Math.min(long, h + Math.cos(way) * step)); ang += Math.sin(way) * step / R;
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    shape(fr, geo, second, v(0, 0, 0));
  }
  yield;
  // Fork: a flat crown on lugged and fillet frames, a unicrown on welded ones (the blades themselves curving in
  // and up to meet under the headset); blades that run straight down
  // the steering axis and bend forward to the dropouts (the rake).
  const fork = part('fork', fg), crown = (cargo ? V(cargo.bot) : headBot).clone().addScaledVector(steerer, CROWN - 0.012);   // its underside CROWN down: room() in geometry.js keeps the tyre clear of it
  const forkPaint = iced && !f.forkPart ? gold : PARTS.paint.some(q => q.id === job.fork && q.color != null) ? gloss(paintOf(job.fork)) : f.forkColor && job.fork !== 'match' && (f.forkPart || factory && job.scheme === 'maker') ? gloss(f.forkColor) : coat(scheme === 'sweep' ? headBot : bb, 'fork');   // some frames came with a contrasting fork
  const kind = CROWNS[look.fork] && look.fork, bladeR = look.oval ? t => { const r = 0.0135 - 0.0052 * ease(t, 0.3, 1), o = 1 - ease(t, 0.35, 0.8); return [r * (1 - 0.16 * o), r * (1 + 0.1 * o)]; } : null;   // look.fork: a crown of its own (forkcrown.js)
  const uni = !kind && (look.uni ?? (!look.crown && (look.joins === 'tig' || look.joins === 'smooth'))), capped = !kind && look.sweptFork && look.joins === 'fillet';   // capped: the blades run up past a plain round crown, their tops closed flat
  const alloy = CROWNS[kind]?.metal, crownMat = f.forkPart ? kind && (look.forkLug ?? alloy) != null ? mat(look.forkLug ?? alloy) : forkPaint : alloy != null && !iced ? mat(alloy) : !kind || iced || !jm || !CROWNS[kind].socket && !CROWNS[kind].plates ? forkPaint : jm, ownTop = kind ? drawCrown(kind, { crown: relF(crown), up: steerer.clone().negate(), w: sp.blade, crownMat, bladeMat: forkPaint,
    put: (g, m, at, q) => { const o = shape(fork, g, m, at); if (q) o.quaternion.copy(q); }, tube: (m, r, a, b, rb) => tube(fork, m, r, a, b, 18, rb), curve: (m, r, c) => curved(fork, m, r, c, 10) }) : 0;
  if (!uni && !kind) {
    // The crown: a bar rounded front and back, a boss round the steerer in the middle, and a socket over each blade (below).
    const cb = shape(fork, new THREE.CylinderGeometry(capped ? 0.0125 : 0.0165, capped ? 0.0125 : 0.0165, sp.blade * 2, 16).rotateZ(Math.PI / 2).scale(1, capped ? 0.95 : 0.72, 1), forkPaint, relF(crown));
    cb.quaternion.setFromUnitVectors(UP, steerer.clone().negate());
    if (windows) shape(fork, new THREE.CylinderGeometry(0.0169, 0.0169, sp.blade * 2 - 0.012, 8, 1, true, Math.PI / 2 - 0.75, 1.5).rotateZ(Math.PI / 2).scale(1, 0.72, 1), second, relF(crown)).quaternion.copy(cb.quaternion);   // the crown's cream top
    tube(fork, forkPaint, 0.0195, relF(crown).addScaledVector(steerer, 0.006), relF(crown).addScaledVector(steerer, -0.0115), 18);
  }
  const blades = {};                 // each blade's centre line (steer coordinates), for cables run down it
  for (const s of [-1, 1]) {
    const down = steerer.clone(), top = relF(crown).add(bladeSide(s)).addScaledVector(down, -ownTop), tip = relF(front).add(bladeSide(s));
    blades[s] = new THREE.LineCurve3(top, tip);
    const along1 = tip.clone().sub(top).dot(down), rakes = Math.min(look.hook ? 0.125 : 0.19, along1 - 0.07), bend = top.clone().addScaledVector(down, along1 - rakes);   // a short fork bends over less
    if (capped) tube(fork, forkPaint, 0.0135, top.clone().addScaledVector(down, -0.017), top, 18);
    else if (kind) {
      if (CROWNS[kind].socket) joint(fork, crownMat, 'lugs', top.clone().addScaledVector(down, -0.004), [down], 0.0138, crownMat === forkPaint ? line ?? shade : null, { style: look.lugs ?? 'points', cut: forkPaint });
      if (kind === 'biplane') tube(fork, crownMat, 0.0155, top.clone().addScaledVector(down, -0.0105), top, 18);
    }
    else if (!uni) {
      tube(fork, forkPaint, 0.0158, top.clone().addScaledVector(down, -0.0115), top.clone().addScaledVector(down, 0.02), 14);
      tube(fork, forkPaint, 0.0158, top.clone().addScaledVector(down, 0.02), top.clone().addScaledVector(down, 0.04), 14, 0.0136);   // drawn down onto the blade
      if (isFine()) { const d = ball(fork, forkPaint, 0.0157, top.clone().addScaledVector(down, -0.0113)); d.scale.y = 0.24; d.quaternion.setFromUnitVectors(UP, down); }   // the socket's crowned top
      if (windows) for (const [z, y] of [[-0.007, 0.001], [0, -0.004], [0.007, 0.001]]) {          // three cream dots on the crown's side
        const q = top.clone().addScaledVector(down, y); q.z += z;
        tube(fork, second, 0.0019, q.clone().setX(top.x + s * 0.012), q.clone().setX(top.x + s * (Math.sqrt(0.0158 ** 2 - z * z) + 0.0006)), 8);
      }
      if (line) shape(fork, new THREE.TorusGeometry(0.0157, 0.0011, 5, 18), line, top.clone().addScaledVector(down, 0.02)).quaternion.setFromUnitVectors(v(0, 0, 1), down);
    }
    if (look.plateFork) {          // straight down the steering axis all the way, and a plate out to the axle (forkcrown.js plateEnd)
      const c = new THREE.LineCurve3(top, top.clone().addScaledVector(down, along1 - 0.01)), way = down.clone(), out = tip.clone().sub(top).addScaledVector(down, -along1).length();
      curved(fork, forkPaint, 0.0135, c, 28, t => 0.0135 - 0.0035 * ease(t, 0.35, 1)); ball(fork, forkPaint, 0.01, c.getPoint(1)).scale.y = 0.5;
      blades[s] = c; fork.add(plateEnd(forkPaint, tip, way, out));
    } else if (look.sweptFork) {          // straight down the steering axis for half its length, then one long sweep forward
      const from = uni ? top.clone().addScaledVector(down, 0.05) : top, sweep = new THREE.CubicBezierCurve3(from, top.clone().addScaledVector(down, along1 * 0.45), top.clone().addScaledVector(down, along1 * 0.85), tip), c = uni ? new THREE.CurvePath() : sweep;
      if (uni) { c.add(new THREE.QuadraticBezierCurve3(relF(crown).setX(-s * 0.006), top, from)); c.add(sweep); }
      curved(fork, forkPaint, 0.0135, upTo(c, 1 - FORK_END / c.getLength()), uni ? 34 : 28, bladeR ?? (t => 0.0135 - 0.004 * ease(t, 0.35, 1)));
      blades[s] = c;
      if (edge) joint(fork, forkPaint, 'fillet', tip, [c.getTangentAt(1).negate()], 0.0105, edge);
    } else {                       // one blade: straight down past the brake, then one long even bend forward to the axle, thinning as it goes
      const c = new THREE.CurvePath();
      const turn = top.clone().addScaledVector(down, 0.05);
      if (uni) c.add(new THREE.QuadraticBezierCurve3(relF(crown).setX(-s * 0.006), top, turn));   // the shoulder
      if (look.straightFork) c.add(new THREE.LineCurve3(uni ? turn : top, tip));   // straight blades, set forward at the crown instead
      else {
        c.add(new THREE.LineCurve3(uni ? turn : top, bend));
        c.add(new THREE.QuadraticBezierCurve3(bend, bend.clone().addScaledVector(down, rakes * 0.63), tip));
      }
      curved(fork, forkPaint, 0.0135, upTo(c, 1 - FORK_END / c.getLength()), uni ? 34 : 28, bladeR ?? (t => t < 0.45 ? 0.0135 : 0.0135 - 0.0055 * (t - 0.45) / 0.55));
      blades[s] = c;
    }
    for (let i = 0; i < look.bosses.fork; i++) {     // three-pack bosses on the outside of each blade
      const at = blades[s].getPointAt(bossAt(i, look.bosses.fork));
      tube(fork, look.bosses.color != null ? mat(look.bosses.color) : metal, 0.0026, at.clone().add(v(s * 0.011, 0, 0)), at.clone().add(v(s * 0.016, 0, 0)), 6);
    }
    if (look.plateFork) continue;
    const d = blades[s].getTangentAt(1), foot = blades[s].getPointAt(1 - FORK_END / blades[s].getLength());
    const dome = ball(fork, forkPaint, look.sweptFork ? 0.0097 : 0.0083, foot);        // the blade's end, closed round over the tab
    dome.scale.y = 1.25; dome.quaternion.setFromUnitVectors(UP, d);
    fork.add(forkEnd(forkPaint, tip, d));
  }
  if (uni) tube(fork, forkPaint, 0.0175, relF(crown).addScaledVector(steerer, -0.0125), relF(crown).addScaledVector(steerer, 0.004), 18);   // the steerer's foot, where the shoulders meet under the crown race
  if (look.badge != null) {          // a head badge on the front of the head tube
    const ht = along(headTop, headBot, 0.4), out = steerer.clone().cross(v(1, 0, 0)).normalize();   // square to the head tube, forward
    if (out.z < 0) out.negate();
    const b = shape(fr, new THREE.CylinderGeometry(0.014, 0.014, 0.002, 20), mat(look.badge), ht.clone().addScaledVector(out, 0.021 * k + 0.001));
    b.quaternion.setFromUnitVectors(UP, out);
    b.scale.set(1, 1, 1.35);
  }

  yield;
  // Wheels: tyre (with knobs if it has them), rim, spokes and hub. Each spins about its axle.
  // Disc brakes: a rotor on each hub (the build's rotors, or a plain 160 if it has none) and a caliper behind
  // the fork leg and on the seat stay.
  const disc = brakes.type === 'disc' ? (parts.rotors && parts.rotors.id !== 'none' ? parts.rotors : { size: 160, mount: '6-bolt', style: 'round' }) : null;
  const rotorF = ROTOR_X + sp.blade - 0.055, rotorR = ROTOR_X + sp.drop - 0.055;     // as far in from the blade as from the dropout
  const wheel = (parent, at) => {
    const back = at === rear, rim = back ? L.rim : L.rimF, outer = back ? L.R : L.Rf, wide = back ? tyres.width : tyres.front?.width ?? tyres.width, axle = back ? sp.drop : sp.blade - 0.005, flange = back ? 0.026 + sp.wide : 0.026 + (sp.blade - 0.055) * 0.8;
    const spin = new THREE.Group();
    spin.position.copy(at);
    parent.add(spin);
    // The rim: a box-section hoop as wide as the rim really is, in its own colour, turned from its cross-section (x across,
    // r out from the axle; drawn round counter-clockwise): flat braking walls standing 4.5 mm proud of the bead seat, hooks
    // turned in at their tops, the bead seats and a dropped well between, and the box below down to the spoke bed. A
    // rim-brake rim's walls are machined bright (black rims too, as MSW rims are), with a groove along the track's bottom.
    const R = rim, hw = (parts.rims.inner + 5) / 2000, lathe = (pts, n = lite ? 36 : 72) => {   // lite: a bike that isn't yours, turned in half the steps (about 1 mm off round)
      const geo = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)).reverse(), n);
      geo.rotateZ(-Math.PI / 2);             // the lathe's axis (y) becomes the axle (x)
      return geo;
    };
    const lip = hw - 0.0016, seat = hw * 0.5;
    const half = rimHalf(parts.rims, R, hw), deep = rimDeep(parts.rims);
    const well = [[-lip + 0.0002, R + 0.0045], [-lip, R + 0.0022], [-lip + 0.0011, R + 0.0016], [-lip + 0.0011, R], [-seat, R], [-seat * 0.7, R - 0.004], [0, R - 0.0046]];
    const mirror = pts => pts.map(([x, r]) => [-x, r]);
    const section = [...half, ...mirror(half).reverse().slice(1), ...mirror(well), ...well.reverse().slice(1), half[0]];
    const rims = part('rims', spin), rimM = mat(parts.rims.color ?? SILVER);
    shape(rims, lathe(section), rimM, v(0, 0, 0));
    if (parts.rims.deep) rims.add(rimWalls(parts.rims, R, hw, mat, { n: parts.holes, words: !lite }));
    if (parts.rims.track !== false && !parts.rims.painted && brakes.type !== 'disc') {
      const bright = mat(0xd6d9de), groove = mat(0x55585e);
      for (const sd of [-1, 1]) {
        const x = sd * (hw + 0.00025), band = [[x, R + 0.0034], [x, R - 0.0062]];
        shape(rims, lathe(sd < 0 ? band : band.reverse()), bright, v(0, 0, 0));
        const gx = sd * (hw + 0.0003), line = [[gx, R - 0.0064], [gx, R - 0.0071]];
        shape(rims, lathe(sd < 0 ? line : line.reverse()), groove, v(0, 0, 0));
      }
    }
    // The tyre: round where it's free (as wide as it is tall), but its sidewalls come down to the rim's hooks, so it meets
    // the rim as one piece instead of pinching to a point inside it. Tan or grey walls are a second skin, a little wider
    // and lower, that shows on the sidewalls below the tread.
    const g = part('tyres', spin), w = wide / 2000, bead = lip - 0.0004;
    const casing = (c, rx, ry, color) => {           // from the right bead up over the top and down to the left one
      const beta = Math.acos(Math.min(1, bead / rx)), pts = [[bead, R + 0.001]];
      const steps = lite ? 14 : 40;
      for (let i = 0; i <= steps; i++) {
        const t = -beta + (Math.PI + 2 * beta) * i / steps;
        pts.push([Math.cos(t) * rx, Math.max(R + 0.001, c + Math.sin(t) * ry)]);
      }
      pts.push([-bead, R + 0.001]);
      return shape(g, lathe(pts, lite ? 36 : 56), mat(color), v(0, 0, 0));
    };
    const rubber = tyres.tread ?? BLACK;   // coloured tread compounds (grey, red) on some tyres
    casing(outer - w, w, w, rubber);
    const wall = wallOf(tyres);
    if (wall != null) casing(outer - w - 0.007, w * 1.07, w, wall);   // a little wider, so it shows on the sidewalls
    if (tyres.stripe != null) shape(g, lathe(stripeLine(outer - w, w).map(p => [-p.y, p.x]), lite ? 36 : 56), mat(tyres.stripe), v(0, 0, 0));
    for (const m of tyreLabels(tyres, outer, w)) g.add(m);
    const knobs = tread(tyres, outer, w * 2, mat(rubber), mat);
    if (knobs) g.add(knobs);
    const valve = shape(g, new THREE.CylinderGeometry(0.003, 0.003, 0.03 + deep - 0.0205, 6), metal, v(0, rim - 0.025 - (deep - 0.0205) / 2, 0));   // valve stem, longer through a deep rim
    valve.rotation.x = Math.PI;
    // Spokes, as many as the rim and hub are drilled for, alternately to each hub flange. Crossed
    // lacing leaves the hub at an angle (k crossings: k × 720° / n round from the spoke's rim hole),
    // leading and trailing in turn; radial spokes run straight out.
    const n = parts.holes, cross = LACING[parts.lacing[at === rear ? 'rear' : 'front']].cross, spokes = part('spokes', spin), sm = mat(parts.spokes.color ?? SILVER), nipple = mat(parts.nipples?.color ?? 0xc9ccd2);
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n, r = rim - deep + 0.0085, x = i % 2 ? flange : -flange;
      const h = a + (Math.floor(i / 2) % 2 ? 1 : -1) * cross * 4 * Math.PI / n;
      const from = (parts.hubs.gears || parts.hubs.coaster ? flangeOf(parts.hubs, back) : parts.hubs.flange ?? 0.0275) * 0.8, hubEnd = v(x, Math.cos(h) * from, Math.sin(h) * from), rimEnd = v(Math.sign(x) * (parts.rims.deep ? 0.0015 : 0.004), Math.cos(a) * r, Math.sin(a) * r);
      tube(spokes, sm, 0.0012, hubEnd, rimEnd, 4);
      const len = rimEnd.distanceTo(hubEnd);
      tube(spokes, nipple, 0.0019, rimEnd.clone().lerp(hubEnd, 0.0155 / len), rimEnd.clone().lerp(hubEnd, 0.004 / len), 6);   // the nipple, standing out of the spoke bed
    }
    fit('hubs', spin, hubMesh(parts.hubs, mat, { rear: back, holes: n, flangeX: flange, half: axle, rotorX: back ? rotorR : rotorF }));
    if (disc) fit('rotors', spin, rotorMesh(disc, mat), v(back ? rotorR : rotorF, 0, 0));
    return spin;
  };
  const rearWheel = wheel(bike, rear), frontWheel = wheel(fg, relF(front));
  if (parts.hubs.coaster) {                    // the coaster brake's arm, along the left chain stay to a strap round it: it takes the push when the hub stops
    const from = rear.clone().add(v(sp.drop - 0.011, 0, 0)), to = onCS(1, 0.3).add(v(0.004, -0.017, 0)), arm = part('hubs', bike), steel = mat(0x8d9096);
    tube(arm, steel, 0.013, from.clone().add(v(-0.002, 0, 0)), from.clone().add(v(0.002, 0, 0)), 14);
    bar(arm, steel, 0.013, 0.0028, from, to, v(1, 0, 0));
    tube(arm, steel, 0.0035, to.clone().add(v(0, -0.006, 0)), to.clone().add(v(0, 0.03, 0)), 8);
  }
  yield;
  // Skewers (their own slot): through each hub, the quick release's lever lying up the fork blade and along the chain stay.
  if (parts.skewers) {
    fit('skewers', fg, skewer(parts.skewers, mat, { half: sp.blade + 0.002, dir: v(0, 1, -0.45) }), relF(front));
    fit('skewers', bike, skewer(parts.hubs.gears || parts.hubs.coaster ? { style: 'bolt', color: 0x8d9096 } : parts.skewers, mat, { half: sp.drop + 0.0025, dir: bb.clone().sub(rear).setX(0).normalize() }), rear);
  }

  // Cockpit: stem, bar, brake levers. Grips (or bar tape) are their own slot.
  const cockpit = part('bars', steer), clamp = rel(V(L.clamp)), stemTop = rel(V(L.stemTop));
  if (bars.type === 'bullmoose') {             // the bar is its own quill stem
    tube(cockpit, metal, 0.012, rel(headTop), stemTop);
    ball(cockpit, metal, 0.015, stemTop);
    for (const s of [-1, 1]) tube(cockpit, metal, 0.009, stemTop, clamp.clone().add(v(s * 0.07, 0, 0)));
  } else {
    const axis = steerer.clone().negate(), adapter = parts.adapter.id !== 'none';
    fit('stem', steer, stemMesh(parts.stem, mat, { top: stemTop, clamp, axis, head: rel(headTop), headset: true, adapter }));
    if (adapter) fit('adapter', steer, quillAdapter(parts.adapter, mat, { top: stemTop.clone().addScaledVector(axis, -0.02), axis, head: rel(headTop) }));   // under the stem's clamp
  }
  const wrap = mat(parts.grips.color), drop = bars.type === 'drop';
  const shiftSlot = s => s < 0 ? 'shifters' : 'frontShifter', shiftOf = s => parts[shiftSlot(s)];   // the right one works the back, the left one the front
  // Walk back along the bar from point i by d metres: where that is and which way the bar runs there.
  const back = (line, i, d) => {
    for (let j = i; j > 0; j--) {
      const seg = line[j].distanceTo(line[j - 1]);
      if (d <= seg) return { at: along(line[j], line[j - 1], d / seg), dir: line[j].clone().sub(line[j - 1]).normalize() };
      d -= seg;
    }
    return { at: line[0].clone(), dir: line[1].clone().sub(line[0]).normalize() };
  };
  const barMetal = bars.color != null && !iced ? mat(bars.color) : metal;      // carbon, bamboo, black
  const leverAt = {}, shifterAt = {}, podRun = {}, onTube = [null, null];   // onTube: where a hand goes to shift on the down tube, right and left       // (down tube shifters: with the gear cables)
  // where each cable leaves the bars, by side, for the cables below
  const roll = BAGS.some(q => parts[q] && placeOf(parts[q]) === q && ['barroll', 'bikepacking'].includes(parts[q].type));     // a roll strapped under the bar
  const barTube = [];   // the bar itself as short straight pieces, for the cables to lie beside; not a drop bar's whose cables run under the tape
  const bends = {};      // each half of the bar, for its trim
  const leverTurn = (parts.fit.lever ?? 0) * Math.PI / 180;   // the fit's lever angle: positive tips the blades down
  for (const s of [-1, 1]) {
    const line = L.bar.line.map(p => clamp.clone().add(v(s * p[0], p[1], p[2])));
    // One bent tube: as fat as the stem's clamp through the middle, tapering to 22.2 mm where the levers and grips go.
    const bent = rounded(line, L.bar.cut ?? 0.035), whole = (bends[s] = bent).getLength(), fat = Math.max(0.0127, (bars.clamp ?? 25.4) / 2000);
    const thick = t => 0.0111 + (fat - 0.0111) * (1 - Math.min(1, Math.max(0, (t * whole - (drop ? 0.022 : 0.045)) / (drop ? 0.03 : 0.045))));
    curved(cockpit, barMetal, fat, bent, lite ? 24 : 44, thick);
    if (!drop || parts.levers.top) for (let i = 0; i < 24; i++) barTube.push({ a: bent.getPointAt(i / 24), b: bent.getPointAt((i + 1) / 24), r: thick(i / 24) });
    for (const ex of L.bar.extra ?? []) {     // a Jones or Moloko's crossbar stub and loops (geometry.js)
      const pts = ex.map(p => clamp.clone().add(v(s * p[0], p[1], p[2])));
      const curve = new THREE.CatmullRomCurve3(pts);
      cockpit.add(Object.assign(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.011, 8), barMetal), { castShadow: true }));
      if (ex[ex.length - 1][0] !== 0) ball(cockpit, barMetal, 0.0115, pts[pts.length - 1]);                   // the H-Bar's end plug
    }
    const g0 = L.bar.gripFrom, end = line[line.length - 1];
    if (drop) {                     // bar tape, wound from the tops round the drops
      const tape = new THREE.Group();
      const wound = line.slice(g0 - 1), in0 = TAPE_END - Math.abs(wound[0].x - clamp.x);          // stopped short of the stem, so its cables have room to turn down past the headset (Finn, 2026-12-30: "Maybe don't wrap the bars quite as close to the stem")
      if (in0 > 0) wound[0] = wound[0].clone().addScaledVector(wound[1].clone().sub(wound[0]).normalize(), in0);
      const round = rounded(wound, 0.035), turns = round.getLength() / 0.021;          // each turn lies over the edge of the last
      if (isFine() && !lite) curved(tape, wrap, 0.0132, round, 108, t => 0.0126 + 0.0011 * (1 - t * turns % 1), 14); else curved(tape, wrap, 0.013, round, lite ? 24 : 40);
      const plugged = shiftOf(s).type === 'barend';
      if (!plugged) ball(tape, wrap, 0.014, end);
      else if (!lite) {      // a bar-end's housing: a ridge under the tape, round the outside of the drop from the shifter up to behind the hood
        const from = 1 - (line[6].distanceTo(line[5]) + line[5].distanceTo(line[4]) + line[4].distanceTo(line[3])) / round.getLength(), pts = [];
        for (let i = 0; i <= 14; i++) { const u = from + (1 - from) * i / 14, t = round.getTangentAt(u), n = v(0, t.z, -t.y).normalize(); pts.push(round.getPointAt(u).addScaledVector(n, i ? 0.0108 : 0.007)); }
        curved(tape, wrap, 0.0036, new THREE.CatmullRomCurve3(pts), 28, undefined, 6);
      }
      part('grips', steer).add(bake(tape));
      const hood = line[2].clone().add(v(0, -0.006, 0.008));       // where the lever's band holds it: on the front of the bend, so the tape's top runs level into the hood's (was sat on top of the bar until 2026-12-30)
      if (parts.levers.id !== 'none') fit('levers', steer, roadLever(parts.levers, mat), hood).rotation.x = leverTurn;   // hoods rolled up or down the bend
      const out = d => round.getPointAt(0).add(v(-s * 0.002, d ? -0.0125 : -0.006, d ? -0.004 : roll ? -0.0115 : 0.0115));      // every cable under the tape comes out where the wrap ends, by the stem: the brake's in front (behind, with a handlebar roll there), the shifter's below (Finn, 2026-12-30, of the bar-ends)
      leverAt[s] = parts.levers.top ? hood.clone().add(v(0, 0.028, 0.04).applyAxisAngle(v(1, 0, 0), leverTurn)) : out(0);
      if (shiftOf(s).type === 'dual') fit(shiftSlot(s), steer, shifter(shiftOf(s), mat), hood).rotation.x = leverTurn;       // behind the brake lever's blade
      shifterAt[s] = out(1);
    } else {
      const a = line[g0], dir = end.clone().sub(a);
      fit('grips', steer, orient(grip(parts.grips, mat, dir.length()), dir, s < 0), a);
      const sh = shiftOf(s), twist = sh.type === 'grip';
      if (parts.levers.id !== 'none') {             // the lever clamps inboard of the grip (and of a twist shifter)
        const at = back(line, g0, twist ? 0.068 : 0.012);
        const lv = fit('levers', steer, orient(lever(parts.levers, mat, s < 0), dir, s < 0), at.at);   // lined up with the grip, even on a bend
        const turned = new THREE.Quaternion().setFromAxisAngle(v(1, 0, 0), leverTurn);              // then turned round the bar, as its clamp allows
        const round = lv.quaternion.clone().multiply(turned).multiply(lv.quaternion.clone().invert());
        lv.quaternion.multiply(turned);
        leverAt[s] = at.at.clone().add(v(-s * 0.01, 0.012, 0.02).applyQuaternion(round));   // the cable leaves the turned barrel adjuster
      }
      if (sh.id !== 'none' && !['barend', 'downtube', 'dual'].includes(sh.type)) {
        const at = back(line, g0, twist ? 0.055 : 0.045);
        fit(shiftSlot(s), steer, orient(shifter(sh, mat), dir, s < 0), at.at);
        shifterAt[s] = at.at.clone().add(v(-s * 0.012, 0.005, 0.015));
      }
    }
    if (shiftOf(s).type === 'barend') {     // a lever plugged into the end of the bar
      const d = end.clone().sub(line[line.length - 2]), pod = fit(shiftSlot(s), steer, orient(shifter(shiftOf(s), mat), d, s < 0), end);
      pod.updateMatrix();
      podRun[s] = [v(0.013, -0.0095, -0.004), v(0.004, -0.016, -0.003)].map(p => p.applyMatrix4(pod.matrix));      // its housing: under the tape on a drop bar, or held along under the grip and past the brake lever, and only then off to the frame
      if (drop) podRun[s].push(...[v(-0.008, -0.0148, 0), v(-0.02, -0.0105, 0)].map(p => p.applyMatrix4(pod.matrix)));
      else {
        podRun[s].push(...[[0.012, 0.0195], [0.06, 0.0195], [0.11, 0.0195], [0.15, 0.0185], [0.18, 0.0165]].map(([w, low]) => back(line, line.length - 1, w).at.add(v(0, -low, 0))));
        shifterAt[s] = podRun[s].at(-1).clone().add(v(-s * 0.014, -0.001, 0.012)); podRun[s].push(shifterAt[s].clone());
      }
    }
  }
  if (!lite) barTrim(cockpit, bars, mat, barMetal, { fat: Math.max(0.0127, (bars.clamp ?? 25.4) / 2000), at: (s, d) => bends[s].getPointAt(Math.min(1, d / bends[s].getLength())) });

  yield;
  // The light: on the bar beside the stem, or a dynamo lamp on the fork crown with its bottle dynamo
  // against the tyre. No battery is drawn on the frame (Finn). Headlamps go on the rider (below).
  const light = parts.light;
  if (light.mount === 'bar') fit('light', steer, lamp(light, mat), clamp.clone().add(v(0.06, 0, 0)));
  if (light.mount === 'crown') {
    fit('light', fg, lamp(light, mat), relF(crown).add(v(0, -0.01, 0.018)));
    const top = relF(crown).add(bladeSide(-1)), tip = relF(front).add(bladeSide(-1));
    fit('light', fg, bottleDynamo(light, mat), top.lerp(tip, 0.4).add(v(-0.012, 0, -0.03)));
  }

  // The bell, on the bar just right of the stem (a light sits on the left).
  if (parts.bell && parts.bell.id !== 'none' && bars.type !== 'bullmoose') {
    const at = L.bar.line.map(p => clamp.clone().add(v(-p[0], p[1], p[2]))), i = Math.max(1, at.findIndex(p => p.x < clamp.x - 0.055));
    const seg = at[i].clone().sub(at[i - 1]);
    fit('bell', steer, orient(bellMesh(parts.bell, mat), seg, false), at[i - 1].clone().addScaledVector(seg, (clamp.x - 0.055 - at[i - 1].x) / seg.x));
  }
  // The rear light: on the back of the seatpost under the saddle, or on the left seat stay.
  let tailAt = null;
  if (parts.tail && parts.tail.id !== 'none') {
    const bagged = ['seatpack', 'saddlebag', 'wedge', 'bikepacking'].includes(parts.seatbag?.type), racked = parts.tail.mount === 'rack' && parts.rack && parts.rack.id !== 'none';
    const on = parts.tail.mount === 'stay' ? 'stay' : racked ? 'rack' : bagged ? 'bag' : 'post';
    const t = tailLight(parts.tail, mat, { on, dir: onSS(1, 0.77).sub(onSS(1, 0.67)) });
    if (on === 'stay') fit('tail', bike, t, onSS(1, 0.72).add(v(0.012, 0, -0.01)));
    else if (on === 'rack') fit('tail', bike, t, v(0, 2 * L.R + 0.02, rear.z - 0.042 - (parts.rack.deck?.[1] ?? 340) / 2000));
    else tailAt = fit('tail', bike, t, along(cluster, V(L.saddle), 0.5).add(v(0, 0, -0.024)));    // a seat bag moves it onto its back, below
    if (on !== 'bag') tailAt = null;
  }

  // The kickstand: a leg (two for a double) on a pivot clamped to the left chain stay, folded back along the stay
  // while riding and swung down when the bike is parked on it (setKickstand). It reaches the ground with the bike
  // leaning a little to the left.
  const ks = parts.kickstand, kick = [];
  if (ks && ks.id !== 'none') {
    const g = part('kickstand', bike), m = mat(ks.color ?? BLACK), at = along(bb, rear, ks.mount === 'rear' ? 0.8 : 0.12);
    for (const s of ks.mount === 'double' ? [-1, 1] : [1]) {
      const pv = new THREE.Group();
      pv.position.copy(at).add(v(ks.mount === 'double' ? s * 0.03 : ks.mount === 'rear' ? onCS(1, 0.2).x + 0.014 : 0.035, -0.012, 0));
      const len = pv.position.y + 0.03;
      tube(pv, m, 0.008, v(0, 0, 0), v(0, -len, 0), 6);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.05), m);
      foot.position.set(0, -len, 0);
      pv.add(foot);
      tube(g, m, 0.014, at.clone().add(v(0.01, 0, -0.02)), at.clone().add(v(0.01, 0, 0.02)), 8);   // the clamp
      pv.userData.s = s;
      g.add(pv);
      kick.push(pv);
    }
  }

  // Saddle and post.
  const top = V(L.saddle);
  const postTop = top.clone().addScaledVector(seatDir, -0.062 / seatDir.y);   // down the seat tube's line: the post slides along it
  // A post of its own (fitments.js); a dropper's upper half and all that sits on it are in one group, which poseBike slides down.
  const post = parts.post?.id !== 'none' ? parts.post : null, falls = dropOf(parts), perch = falls ? new THREE.Group() : bike;
  if (falls) bike.add(perch);
  if (post) {
    const g = seatpostMesh({ ...post, drop: falls }, mat, cluster, postTop), slide = g.userData.slide;
    fit('post', bike, g); if (falls) fit('post', perch, slide);
    if (post.remote) fit('post', steer, dropLever(post, mat), clamp.clone().add(v(0.105, 0, 0)));
  } else tube(part('saddle', bike), metal, 0.0136, cluster, postTop, 16);            // a 27.2 mm post
  // The fit's tilt turns the saddle, and the post's cradle with it, about the clamp on its rails.
  const tilt = -(parts.fit.tilt ?? 0) * Math.PI / 180, clampAt = v(0, -0.038, -0.006);
  fit(post ? 'post' : 'saddle', perch, postHead(post, mat, postTop.clone().sub(cluster).normalize(), -tilt), top);
  const seat = fit('saddle', perch, saddleMesh(saddle, mat), top);
  seat.rotation.x = tilt;
  seat.position.add(clampAt.clone().sub(clampAt.clone().applyEuler(seat.rotation)));

  // Fenders (fitments.js): one round each wheel, off the fork's crown and the stays' bridge, their wires to the dropouts; or the scoops that clip on.
  const F_ = parts.fenders;
  if (F_ && F_.id !== 'none') {
    const wideR = parts.tyres.width / 1000, wideF = (parts.tyres.front?.width ?? parts.tyres.width) / 1000, axle = (to, wheel) => [to.y - wheel.y, to.z - wheel.z];
    if (F_.style === 'scoop') {
      const dt = dtCurve ? dtWay(0.6) : dtEnd.clone().sub(bb).normalize(), s = scoop(F_, mat, { long: 0.36, wide: 0.05, front: true }), q = new THREE.Quaternion().setFromUnitVectors(v(0, 0, 1), dt.clone());
      s.quaternion.copy(q); fit('fenders', bike, s, onDT(0.42).add(v(0, -0.021 * k, 0.012 * k)));
      const from = along(cluster, postTop, Math.min(0.5, 0.045 / Math.max(0.05, cluster.distanceTo(postTop)))), r = scoop(F_, mat, { long: 0.52, wide: 0.055 }); r.rotation.x = 0.08;
      tube(part('fenders', bike), mat(F_.color), 0.0172, from.clone().addScaledVector(seatDir, -0.012), from.clone().addScaledVector(seatDir, 0.012), 14); fit('fenders', bike, r, from.clone().add(v(0, 0, -0.012)));
    } else {
      const toBB = Math.atan2(rear.z - bb.z, bb.y - rear.y) * 180 / Math.PI;       // the way from the back axle to the bottom bracket, in the fender's own degrees
      fit('fenders', bike, fender(F_, mat, { R: L.R, tire: wideR, from: toBB + 10, to: 112, half: sp.drop + 0.006, flap: false, stays: [{ a: 62, to: [0.012, -0.012] }, { a: 96, to: [0.004, -0.014] }] }), rear.clone());
      fit('fenders', fg, fender(F_, mat, { R: L.Rf, tire: wideF, from: -24, to: 118, half: sp.blade + 0.007, stays: [{ a: 88, to: [0.01, -0.01] }] }), relF(front));
    }
  }
  // A bottle on the down tube, a pump under the top one.
  if (parts.bottle && parts.bottle.id !== 'none') {
    const t = 0.52, d = dtCurve ? dtWay(t).clone().normalize() : dtEnd.clone().sub(bb).normalize(), out = squareTo(d, UP), c = bottleCage(parts.bottle, mat);
    c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d.clone().cross(out), d, out)); fit('bottle', bike, c, onDT(t).addScaledVector(out, 0.0165 * k));
  }
  if (parts.pump && parts.pump.id !== 'none') {
    const a = onTop(0.1), b = onTop(0.9), d = b.clone().sub(a).normalize(), out = squareTo(d, v(0, -1, 0)), room = a.distanceTo(b), long = Math.max(0.24, Math.min(0.46, room - 0.03));
    let off = 0; for (let i = 1; i < 10; i++) off = Math.max(off, onTop(i / 10).sub(a).dot(out));
    const g = framePump(parts.pump, mat, long), c = a.clone().lerp(b, 0.5).addScaledVector(out, off + 0.0155 * k + 0.0155); g.quaternion.setFromUnitVectors(UP, d); fit('pump', bike, g, c);
    for (const s of [-1, 1]) { const p = c.clone().addScaledVector(d, s * long * 0.33); tube(part('pump', bike), mat(BLACK), 0.0024, p.clone().addScaledVector(out, 0.0135), p.clone().addScaledVector(out, -0.02), 6); }   // its straps
  }
  yield;
  // Drivetrain: cranks and rings (turn with the pedals), cogs (turn with the wheel), derailleurs and
  // chain. Each is its own slot, so each flies on and off by itself.
  const crank = new THREE.Group();
  crank.position.copy(bb);
  bike.add(crank);
  // On a spindle long enough for these rings to pass the chain stay (crankOut in geometry.js).
  const rings = [...dt.rings].sort((a, b) => b - a), wide = sp.wide + crankOut(f, csLen, rings);
  fit('cranks', crank, crankset(parts.cranks, mat, { crank: CRANK, armX: ARM_X, wide, bolts: parts.ringBolts, caps: parts.crankCaps }));
  yield;
  const ringX = i => -RING_X - wide - (rings.length - 1 - i) * RING_STEP;
  // The pedals screw into the arms' outer faces: a collar for the spanner against the arm, then the axle on into the pedal.
  const eye = ARM_X + wide + eyeFace(parts.cranks), pedalX = eye + pedalOut(parts.pedals), pedals = [-1, 1].map(s => {            // s = -1 is the right side; its crank starts pointing down
    const at = x => v(s * x, s * CRANK, 0), axle = part('pedals', crank);
    tube(axle, metal, 0.0055, at(eye - 0.004), at(pedalX));
    tube(axle, metal, 0.0078, at(eye - 0.001), at(eye + 0.003), 8);
    return fit('pedals', crank, pedal(parts.pedals, mat, s), v(s * pedalX, s * CRANK, 0));
  });
  fit('cassette', rearWheel, cassette(parts.cassette, mat), v(-sp.wide, 0, 0));
  yield;
  // The chain runs on the big ring and the smallest cog, each where it really is along the axle, so the chain line angles
  // across between them as a real one does; it wraps each wheel it meets (chainLoop).
  const smallest = Math.min(...(parts.cassette.cogs ?? dt.cogs)), small = smallest * TOOTH, kx = cogX(parts.cassette, smallest) - sp.wide;
  const links = part('chain', bike), ringR = rings[0] * TOOTH, cx = ringX(0);
  const tensioner = parts.rearMech.kind === 'tensioner';
  const chain = mat(parts.chain.color ?? 0x3a3a3e), cage = parts.rearMech.id !== 'none' && !tensioner;
  const rdOut = {};                       // where the rear derailleur's cable clamp is, for the wire's tail
  const upper = rear.clone().add(v(kx, -0.065, 0)), lower = upper.clone().add(cageTo(parts.rearMech)), JOCKEY = 0.0205;
  const ringW = { at: v(cx, bb.y, bb.z), r: ringR, turn: 1 }, cogW = { at: v(kx, rear.y, rear.z), r: small, turn: 1 };
  if (tensioner) {                       // one jockey wheel pushing up into the bottom run, a little ahead of the cog
    const ring = v(cx, bb.y - ringR, bb.z), cog = v(kx, rear.y - small, rear.z + 0.006), z = rear.z + 0.085;
    const top = v(kx, cog.y + (ring.y - cog.y) * (z - cog.z) / (ring.z - cog.z) + 0.014, z), hanger = rear.clone().add(v(kx, -0.012, -0.004));
    const pulley = top.clone().add(v(0, -0.0225, 0));
    fit('rearMech', bike, rearMech(parts.rearMech, mat, { lower: pulley.clone().sub(hanger) }), hanger);
    chainLoop(links, chain, [ringW, cogW, { at: pulley, r: JOCKEY, turn: -1 }], !lite);
  } else if (cage) {
    fit('rearMech', bike, rearMech(parts.rearMech, mat, { lower: lower.clone().sub(upper), axleY: 0.065, out: rdOut, words: !lite }), upper);
    for (const q of ['anchor', 'barrel']) rdOut[q]?.add(upper);
    chainLoop(links, chain, [ringW, cogW, { at: upper, r: JOCKEY, turn: -1 }, { at: lower, r: JOCKEY, turn: 1 }], !lite);
  } else chainLoop(links, chain, [ringW, cogW], !lite);
  yield;
  bake(links);
  let fdAnchor = null;                     // the front derailleur's cable bolt, for the cables below
  if (parts.frontMech.id !== 'none') {
    const at = v(cx + 0.002, bb.y + ringR + 0.012, bb.z - 0.012), up = (at.y + 0.03 - bb.y) / seatDir.y;
    const fdOut = {};
    const onTube = bb.clone().addScaledVector(seatDir, up);
    fit('frontMech', bike, frontMech(parts.frontMech, mat, { clamp: onTube.sub(at), seatDir, seatR: 0.016 * k, tilt: Math.asin(0.012 / ringR), out: fdOut, words: !lite }), at);
    fdAnchor = at.clone().add(fdOut.anchor);
  }

  yield;
  // Brakes: a pair of arms on posts brazed to the fork blades and the seat stays. Blade and stay both run straight out from
  // their axle, so a post on one, a pad's reach (PAD_UP) short of the rim's braking track, puts the pad square on the track.
  // Each brake is turned to stand along the blade or the stay; the front faces forward off the front of the blades, the rear
  // backward off the back of the stays (drawn mirrored, so the noodle and the cable clamp stay on the same sides).
  const track = L.rim - 0.0012, face = (parts.rims.inner + 5) / 2000 + 0.001, rb = track - PAD_UP;
  const flat = p => p.clone().setX(0);
  const basis = (u, out, mirror) => {            // a brake's turn: up along u, its posts' axis along out
    const x = mirror ? v(-1, 0, 0) : v(1, 0, 0);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, u, out));
  };
  // Front: the point on the blade (as drawn, curved or swept) rb from the axle; the post on the blade's front.
  const axleF = flat(relF(front)), blade = blades[1], bladeAt = r => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (flat(blade.getPoint(m)).distanceTo(axleF) > r) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  // The arms stand along the blade where the posts are (its tangent there: a raked blade leans less than the line out from
  // the axle, so arms on that line tipped back into it); the pad still lands on the braking track.
  const mF = bladeAt(rb), uF = flat(blade.getTangent(mF)).normalize();
  if (uF.y < 0) uF.negate();
  const fwd = v(0, -uF.z, uF.y);
  // Each brake stands STAND clear of the blade or stay on longer posts (Finn, 2026-12-20: "a little farther from the fork and the seat stays").
  const STAND = 0.008;
  const frontBrake = flat(blade.getPoint(mF)).addScaledVector(fwd, 0.016 + STAND);
  const bossF = sp.blade - 0.008;                  // the posts on the blades' inner front
  // Rear: up the stays, the posts on the back of each stay where it is at that height (the stays close in toward the top).
  const stayUp = stayTop.clone().sub(rear).normalize(), aft = v(0, stayUp.z, -stayUp.y);
  let stayAt = rb / stayTop.distanceTo(rear), upR = stayUp, aftR = aft;
  if (look.bow) {                                  // stays that bow back: where one really is that far from the axle, and the way it runs there
    for (let i = 0; i < 8; i++) stayAt *= rb / ssAt(stayAt).distanceTo(rear);
    upR = ssAt(stayAt + 0.05).sub(ssAt(stayAt - 0.05)).setX(0).normalize(); aftR = v(0, upR.z, -upR.y);
  }
  const rearBrake = ssAt(stayAt).addScaledVector(aftR, 0.008 + STAND), bossR = onSS(1, stayAt).x - 0.004;
  const qf = basis(uF, fwd, false), qr = basis(upR, aftR, true);
  // The front straddle yoke sits low over the tyre and forward of the crown, under the hanger; the rear one stands up the stays.
  // The two Straddle height settings move them up or down from there: never below the arms' tips (partMesh brakeSet: 50 mm wide, 82 low), never into
  // the tyre, whose top is L.R from the axle where the posts are rb, and never up into the hanger the wire comes down from. YOKE_ROOM is a guess.
  const wideC = CANTI_WIDE(brakes), tipY = brakes.center ? CENTER_TIP : wideC ? 0.05 : 0.082, lowest = Math.max(tipY + 0.01, L.R - rb + (wideC ? 0.036 : 0.024)), YOKE_ROOM = 0.03;
  // The front hanger: a plate under the headset's top nut, reaching forward (rearHang: how far up the stays the bridge is that the back one is on).
  const hangUp = rel(headTop).sub(rel(headBot)).normalize(), hangAt = rel(headTop).addScaledVector(hangUp, threadedHead ? 0.0155 : TOP_STACK + 0.001), hangTip = hangAt.clone().addScaledVector(squareTo(hangUp, v(0, 0, 1)), 0.045);
  const overTire = Math.min(0.97, (L.R + 0.014 * k) / ssLen);
  let rearHang = Math.max(overTire, Math.min(0.9, (rearBrake.distanceTo(rear) + 0.2) / ssLen));
  while (rearHang - 0.01 > overTire && ssAt(rearHang).sub(bb).dot(squareTo(seatDir, v(0, 0, -1))) < 0.016 * k + (swoop ? 0.055 : 0.04)) rearHang -= 0.01;   // well behind the seat tube: the housing turns down in between
  const straddles = {}, straddle = (key, base, top) => {
    const from = Math.max(base, lowest), most = Math.max(from, top - YOKE_ROOM), at = Math.max(lowest, Math.min(most, from + parts.fit[key] / 1000));
    straddles[key] = { low: Math.ceil((lowest - from) * 200 - 1e-6) * 5 || 0, high: Math.floor((most - from) * 200 + 1e-6) * 5, at };      // mm from as built, in the slider's steps of 5
    return at;
  };
  const yokeF = v(0, straddle('straddle', brakes.center ? CENTER_YOKE : wideC ? 0.075 : 0.095, cargo ? 9 : hangTip.clone().sub(frontBrake).dot(uF)), brakes.center ? 0.012 : 0.025);
  const yokeR = straddle('straddleR', brakes.center ? CENTER_YOKE : wideC ? 0.11 : 0.12, ssAt(rearHang).sub(rearBrake).dot(upR));
  let hoseF, hoseR;
  const capColour = parts.ferrules?.end ?? 0x9a9da3;   // the end caps on the wires' tails
  if (disc) {                       // calipers behind the fork leg and between the stays, astride the rotors
    const R = (disc.size ?? 160) / 2000, turn = (d, a) => v(0, d.y * Math.cos(a) + d.z * Math.sin(a), -d.y * Math.sin(a) + d.z * Math.cos(a));
    const leg = relF(crown).sub(relF(front)).setX(0).normalize(), stay = (look.bow ? ssAt(0.2) : stayTop.clone()).sub(rear).setX(0).normalize();
    const cs = bb.clone().sub(rear).setX(0).normalize();
    const fd = turn(leg, brakes.hydraulic ? 0.55 : 0.95), rd = look.caliper === 'chainstay' ? turn(cs, 0.66) : turn(stay, -0.34);   // flat mounts on the chain stay
    // A cable disc sits farther round behind the leg: its cable goes in at a barrel in front of it, which would be inside the leg otherwise.
    const fo = {}, ro = {};                 // where the housing ends, on a caliper that says so
    fit('brakes', fg, discCaliper(brakes, mat, { R, dir: fd, cap: capColour, out: fo, below: true }), relF(front).add(v(rotorF, 0, 0)));
    fit('brakes', bike, discCaliper(brakes, mat, { R, dir: rd, cap: capColour, out: ro, below: true }), rear.clone().add(v(rotorR, 0, 0)));
    if (!brakes.hydraulic) for (const e of [-0.018, 0.018]) {       // the mount that holds it: two arms off the back of the leg
      const at = relF(front).add(v(rotorF + 0.0085, 0, 0)).addScaledVector(fd, R - 0.006).addScaledVector(turn(fd, Math.PI / 2), e);
      const foot = Array.from({ length: 41 }, (_, i) => blade.getPoint(1 - i / 100)).reduce((q, p) => p.distanceTo(at) < q.distanceTo(at) ? p : q);
      tube(fork, forkPaint, 0.0046, foot, at, 10);
    }
    hoseF = { at: fo.stop.add(relF(front)).add(v(rotorF, 0, 0)), into: fo.into };      // down the back of the fork leg, straight down into the caliper
    // The rear hose or cable comes along the chain stay and up into the caliper from in front.
    hoseR = { at: ro.stop.add(rear).add(v(rotorR, 0, 0)), into: ro.into };
  } else if (brakes.id !== 'none') {
    fit('brakes', steer, brakeSet(brakes, mat, { boss: bossF, face, cable: false, yoke: yokeF, stand: STAND, cap: capColour, top: L.R - rb, track }), frontBrake).quaternion.copy(qf);
    const rb2 = fit('brakes', bike, brakeSet(brakes, mat, { boss: bossR, face, cable: false, yoke: v(0, yokeR, 0), stand: STAND, cap: capColour, top: L.R - rb, track, mirrored: true }), rearBrake);
    rb2.quaternion.copy(qr);
    rb2.scale.x = -1;
  }
  const onBrake = (c, q, x, y) => c.clone().add(v(q === qr ? -x : x, y, 0).applyQuaternion(q));   // a point on a brake, in its group (the rear is mirrored)

  yield;
  // Cables, routed the way real frames route them. Housing runs from each lever and shifter to a stop
  // brazed on the frame; bare wire runs between stops (through guides on long tubes); a last loop of
  // housing reaches the brake or derailleur. Every end of housing wears a ferrule. Where the gear cables
  // go depends on the frame's era (f.routing, see catalogue.js): along the top tube and down the
  // drive-side seat stay on 90s mountain bikes, under the down tube and round a guide under the bottom
  // bracket on older bikes and today's tourers, inside the top tube on a Klein. Cantilevers stop the
  // front housing at a hanger under the headset locknut and the rear at a hanger on the seat-stay
  // bridge, with bare wire down to the straddle yoke; V-brakes take the housing into the noodle. A rear
  // disc's line stays in its housing all the way, under the down tube and the left chain stay, a front one's down the fork leg.
  // As a mechanic cuts it, each length on the frame leaves its stop straight, turns once in one wide bend and goes
  // straight into the next (flow); the last one, to the rear derailleur, loops out behind the dropout and
  // comes forward into the barrel. check.mjs measures the bends and looks for housing inside a tube.
  let housed;                       // the housing on the frame and the tubes it lies beside, for check.mjs
  {
    const wire = mat(0x8d9096), dark = mat(BLACK), ferrule = mat(parts.ferrules?.color ?? 0xd4d7dc), crimp = mat(capColour);
    const bare = (g, a, b) => tube(g, wire, 0.0008, a, b, 4);
    // Past each clamp bolt the wire's cut tail hangs a little way out, with an end cap crimped on (the ferrules' `end` colour).
    const tail = (g, pts) => wireTail(g, wire, crimp, pts);
    const fdTail = () => tail(gb, [fdAnchor, fdAnchor.clone().add(v(-0.003, -0.008, 0.006)), fdAnchor.clone().add(v(-0.005, -0.02, 0.01))]);
    // A run of housing through pts, with a ferrule on each end along the run's direction there (ends: which
    // ends get one; a full-length run drawn in two pieces, bars and frame, has none where they meet).
    // Runs are gathered and drawn at the end of this block (lay()), once those that cross have been laid against each other.
    const runs = [];
    const housing = (g, of, pts, ends = [true, true]) => {
      const r = parts[of].beads ? 0.0032 : 0.0025, c = new THREE.CatmullRomCurve3(pts), n = Math.max(16, Math.ceil(c.getLength() * (lite ? 120 : 220)));
      runs.push({ g, of, r, ends, past: fromBars(pts[0]), pts: c.getSpacedPoints(n) });
    };
    // A ferrule over a housing end at `at` (out: the way out of the housing there): a sleeve a little fatter than the housing,
    // a rounded shoulder, and the short nose the wire comes out of, which sits in the stop or barrel.
    const capEnd = (g, r, at, out) => {
      const R = r + 0.0007, p = t => at.clone().addScaledVector(out, t);
      tube(g, ferrule, R, p(-0.0075), p(-0.001), 10);
      tube(g, ferrule, R, p(-0.001), p(0.0006), 10, 0.0017);
      tube(g, ferrule, 0.0015, p(0.0006), p(0.003), 8);
    };
    // Housing on the frame: through stations [point, the way it runs there, how far it holds that line (a share of the distance
    // to the next one, 0.4)], one smooth bend between each two.
    const flow = (...st) => {
      const out = [];
      for (let i = 1; i < st.length; i++) {
        const [p, d, h = 0.4] = st[i - 1], [q, e, j = 0.4] = st[i], len = p.distanceTo(q);
        const c = new THREE.CubicBezierCurve3(p, p.clone().addScaledVector(d, len * h), q.clone().addScaledVector(e, -len * j), q).getPoints(Math.max(8, Math.ceil(len * 60)));
        out.push(...(i > 1 ? c.slice(1) : c));
      }
      return out;
    };
    // The loop into a rear derailleur, seen from the side: out of its stop at p along d, round behind the dropout and into the
    // barrel at q along e. Where the straight way in would be too tight it swings out a little first, on a wider arc, then round
    // (a teardrop, when the stop is on a chain stay hardly higher than the barrel): two arcs with a straight between.
    const loop = (p, d, q, e) => {
      const P = [p.z, p.y], Q = [q.z, q.y], a0 = Math.atan2(d.y, d.z), a1 = Math.atan2(e.y, e.z), TAU = Math.PI * 2;
      const round = a => ((a % TAU) + TAU) % TAU;
      const mid = (o, a, r) => [o[0] - Math.sin(a) * r, o[1] + Math.cos(a) * r];     // the middle of a turn of radius r: left (back, down, forward), or right for a negative one
      const at = (c, a, r) => [c[0] + Math.sin(a) * r, c[1] - Math.cos(a) * r];      // the point on it where the way is a
      const way = (r1, r) => {                       // r1 the first turn's radius, r the second's; null where there is no such way
        const c1 = mid(P, a0, r1), c2 = mid(Q, a1, r), dz = c2[0] - c1[0], dy = c2[1] - c1[1], far = Math.hypot(dz, dy);
        if (far < Math.abs(r - r1)) return null;
        const run = Math.sqrt(far * far - (r - r1) ** 2), h = Math.atan2(dy, dz) + Math.atan2(r1 - r, run);
        const first = r1 > 0 ? round(h - a0) : -round(a0 - h), last = round(a1 - h);
        return Math.abs(first) > Math.PI * 0.75 || last > Math.PI * 1.5 ? null : { r1, r, c1, c2, h, run, first, last };
      };
      let w = null;
      for (let r = 0.036; !w && r > 0.01; r -= 0.002) {
        w = way(r, r);
        for (let r1 = 0.15; !w && r1 >= r; r1 -= 0.01) w = way(-r1, r);
      }
      if (!w) return flow([p, d], [q, e]);
      const l1 = Math.abs(w.first * w.r1), len = l1 + w.run + w.last * w.r, A = at(w.c1, w.h, w.r1), out = [];
      for (let i = 0, n = Math.ceil(len / 0.006); i <= n; i++) {
        const l = len * i / n, u = l / len;
        const [z, y] = l < l1 ? at(w.c1, a0 + l / w.r1, w.r1) : l < l1 + w.run ? [A[0] + Math.cos(w.h) * (l - l1), A[1] + Math.sin(w.h) * (l - l1)] : at(w.c2, w.h + (l - l1 - w.run) / w.r, w.r);
        out.push(v(p.x + (q.x - p.x) * u * u * (3 - 2 * u), y, z));
      }
      return out;
    };
    const drawRun = ({ g, of, r, ends, pts }) => {
      const h = parts[of], curve = new THREE.CatmullRomCurve3(pts);
      g.add(Object.assign(new THREE.Mesh(housingTube(h, curve, Math.max(28, Math.ceil(curve.getLength() * (lite ? 60 : 130))), r), housingMat(h, mat)), { castShadow: true }));
      const t0 = curve.getTangentAt(0), t1 = curve.getTangentAt(1);
      if (ends[0]) capEnd(g, r, pts[0], t0.clone().negate());
      if (ends[1]) capEnd(g, r, pts.at(-1), t1);
    };
    // A brazed-on stop: a short socket in frame paint lying along dir, on a little foot to the tube.
    // Housing seats in the end at +dir; wire leaves from the end at -dir.
    const stopOn = (g, at, dir, foot) => {
      tube(g, paint, 0.0042, at.clone().addScaledVector(dir, -0.006), at.clone().addScaledVector(dir, 0.006), 8);
      tube(g, paint, 0.0026, at, at.clone().addScaledVector(foot, -0.006), 6);
      return { seat: at.clone().addScaledVector(dir, 0.006), exit: at.clone().addScaledVector(dir, -0.006) };
    };
    const guideOn = (g, at, dir, foot) => {          // an open guide the bare wire runs through
      tube(g, paint, 0.0028, at.clone().addScaledVector(dir, -0.004), at.clone().addScaledVector(dir, 0.004), 6);
      tube(g, paint, 0.002, at, at.clone().addScaledVector(foot, -0.005), 4);
    };
    // Housing hung the way a mechanic cuts it: out of the lever or shifter forward and a little in and down, round in an
    // easy loop ahead of the bars, and into its stop along the stop's own line (inDir: the way it travels going in).
    // A cubic curve whose handles grow with the run, so long runs swing wider and none is pulled straight.
    const cut = 1 + 0.09 * (parts.fit.slack ?? 0);   // the Cable slack setting: shorter or longer housing, so tighter or wider loops
    // From a lever, a shifter or under a drop bar's tape a cable keeps to its own side: forward and down, past the side of the
    // headset, and in behind it. Ahead of the bars it has only the room a basket, a rack's load or a handlebar roll leaves (`ahead`), and with none it goes
    // down behind them (Finn, 2026-12-30: "the cables end up going straight through the headset and some basket things"). `about`: what it lies clear of (clear, below).
    const about = [], fromBars = p => [leverAt[1], leverAt[-1], shifterAt[1], shifterAt[-1]].includes(p);
    const bag = parts.cargo.type, bed = parts.cargo.deck ?? [360, 300, 120];
    const ahead = (roll ? { z: clamp.z + 0.017, half: 0.21, top: clamp.y - 0.012, low: clamp.y - 0.158 } : bag === 'porteur' || bag === 'basket' ? { z: rel(front).z + 0.03 - bed[1] / 2000, half: bed[0] / 2000, top: 9, low: 2 * L.R } : null);
    {
      const add = (r, ...p) => p.slice(1).forEach((b, i) => about.push({ a: p[i], b, r })), rh = headUp => rel(headTop).addScaledVector(steerer, -headUp);
      add(0.0245 * k, rel(headBot).addScaledVector(steerer, 0.012), rh(0.004)); add(0.021, rh(0), rh(0.022)); for (const x of bars.type === 'bullmoose' ? [-0.07, 0.07] : [0]) add(bars.type === 'bullmoose' ? 0.0105 : 0.0175, rh(0.02), stemTop, clamp.clone().add(v(x, 0, 0))); add(0.0175, clamp.clone().setX(-0.045), clamp.clone().setX(0.045));
      add(0.0175 * k, ...[1, 0.9, 0.8, 0.7].map(t => rel(ttCurve ? onTop(1 - t) : along(cluster, ttEnd, t)))); add(0.0185 * k, ...[1, 0.9, 0.8, 0.7].map(t => rel(dtCurve ? onDT(t) : along(bb, dtEnd, t))));
      for (const ex of L.bar.extra ?? []) for (const s of [-1, 1]) add(0.012, ...ex.map(p => clamp.clone().add(v(s * p[0], p[1], p[2]))));        // a loop bar's loops
      if (bag === 'basket') for (const s of [-1, 1]) add(0.0105, clamp.clone().add(v(s * 0.034, -0.01, 0.0185)), rel(front).add(v(s * 0.034, 0, 0)).setY(2 * L.R + 0.03 + bed[2] * 0.00062).setZ(ahead.z + 0.004));        // the hooks it hangs from the bar by (cargoMesh.js)
      if (parts.stembag.type === 'stembag') { const c = clamp.clone().add(v(0.07, -0.06, -0.05)); add(0.0475, c.clone().add(v(0, -0.02, 0)), c.clone().add(v(0, 0.02, 0))); }
      if (parts.light.mount === 'bar') add(0.026, clamp.clone().add(v(0.06, 0, 0)), clamp.clone().add(v(0.06, 0, 0.03)));
    }
    const past = (from, to, inDir, slack, over) => {
      const s = Math.sign(from.x), col = y => rel(headTop).addScaledVector(steerer, (rel(headTop).y - y) / -steerer.y), room = ahead ? ahead.z - from.z : 1;
      const out = over ? v(-s * 0.3, 1, -0.1) : v(-s * (room < 0.04 ? 0.05 : 0.35), drop ? -0.55 : -0.3, Math.max(-0.3, Math.min(0.9, room / 0.05 - 0.6))), into = flat(inDir);
      if (into.y < -0.85) return flow([from, out.normalize(), over ? 0.8 * slack : 0.45 * slack], [to, into, 0.35 * slack]);        // to the front brake: nothing to go round
      const y = Math.max(rel(headBot).y + 0.02, Math.min(to.y + 0.03, from.y - 0.05)), side = col(y).setX(s * (0.0245 * k + 0.0075));
      return flow([from, out.normalize(), 0.55 * slack], [side, flat(v(-s * 0.08, -0.7, -0.7)), 0.4], [to, into, 0.4]);
    };
    const drape = (from, to, inDir, slack = 1) => {
      slack *= cut;
      const pts = past(from, to, inDir, Math.min(1.5, slack), parts.levers.top && (from === leverAt[1] || from === leverAt[-1]));
      pts[0] = from; return pts;
    };
    const DOWN = v(0, -1, 0), onMid = p => p.clone().setX(0);
    const flat = d => d.clone().normalize();
    const perp = squareTo;
    const fr2 = part('frame', bike);
    // Full-length housing (f.routing 'full', as on the Crumbworks Chunk): every line stays in its housing from the bars to
    // the brake or derailleur, side by side under the down tube, round under the bottom bracket and along the underside of
    // a chain stay, held in little brazed-on tube guides. Lanes: x across the down tube; s the chain stay it takes.
    const full = f.routing === 'full';
    const dtDir = flat(bb.clone().sub(dtEnd)), dtDown = perp(dtDir, v(0, -1, 0)), dtR = 0.018 * k;
    const sleeve = (g, at, d, foot, r = 0.0042) => {            // a tube guide round the housing, on a foot to the frame
      tube(g, paint, r, at.clone().addScaledVector(d, -0.006), at.clone().addScaledVector(d, 0.006), 8);
      tube(g, paint, 0.0022, at, at.clone().addScaledVector(foot, -0.007), 5);
    };
    const dtOff = t => dtCurve ? perp(dtWay(1 - t), v(0, -1, 0)) : dtDown, underDT = (x, t) => onDT(1 - t).addScaledVector(dtOff(t), dtR + 0.0045).add(v(x, 0, 0));
    const csDir = flat(rear.clone().sub(bb));
    const underCS = (s, t) => onCS(s, 1 - t).addScaledVector(perp(csDir, v(0, -1, 0)), 0.01 * k + 0.0045);
    // From the bars to the frame (in the steering group, no ferrule at the frame), then along the frame, guides and all.
    // Returns the points the frame piece runs through, from the down tube to just past the chain stay's last guide.
    const fullRun = (g, of, from, x, s, toCS = 0.76) => {
      const entry = underDT(x, 0.05);
      housing(g, of, drape(from, rel(entry), v(0, -0.7, -0.7)), [true, false]);
      for (const t of [0.3, 0.62, 0.9]) sleeve(fr2, underDT(x, t), dtCurve ? dtWay(1 - t).negate() : dtDir, dtOff(t));
      const pts = [entry, ...(dtCurve ? [0.2, 0.35, 0.5, 0.65, 0.8] : [0.5]).map(t => underDT(x, t)), underDT(x, 0.94), bb.clone().add(v(x + s * 0.008, -(0.021 * k + 0.008), -0.006))];
      if (s == null) return pts;
      const csUp = perp(csDir, UP).negate();
      for (const t of [0.3, 0.62]) sleeve(fr2, underCS(s, t), csDir, csUp);
      return pts.concat([underCS(s, 0.12), underCS(s, 0.45), underCS(s, toCS)]);
    };

    // Top tube: up to three lines along its top, rear brake on the left, then front and rear derailleur.
    // Along the top tube as drawn: it meets the head tube 2 cm below its top (ttEnd), not at headTop.
    const ttDir = flat(ttEnd.clone().sub(cluster)), ttUp = perp(ttDir, UP), ttR = 0.015 * k;
    const ttWay = t => arched ? ttCurve.getTangentAt(1 - t).negate() : ttDir.clone(), ttOff = t => arched ? perp(ttWay(t), UP) : ttUp;   // the way an arched one runs there, and up off it
    const onTT = (t, x) => (arched ? onTop(t) : along(cluster, ttEnd, t)).addScaledVector(ttOff(t), ttR + 0.0035 - Math.abs(x) * 0.25).add(v(x, 0, 0));
    // The last stop is a hand ahead of the seat tube, so the housing has room to swing round it.
    const ttLine = (x, { inside = false } = {}) => {
      const end = 0.105 / cluster.distanceTo(ttEnd), front = onTT(0.84, x), back = onTT(end, x);
      if (inside) {                                   // ports: a grommet where the wire goes in and comes out
        for (const p of [front, back]) tube(fr2, dark, 0.004, p.clone().addScaledVector(ttUp, -0.003), p.clone().addScaledVector(ttUp, 0.001), 8);
        return { seat: front.clone().addScaledVector(ttDir, 0.004), exit: back.clone().addScaledVector(ttDir, -0.004), wire: false };
      }
      const a = stopOn(fr2, front, ttWay(0.84), ttOff(0.84)), b = stopOn(fr2, back, ttWay(end).negate(), ttOff(end)), held = look.wave ? strung(t => onTop(t).sub(cluster).dot(ttUpWay), end, 0.84) : arched ? [0.3, 0.42, 0.54, 0.66, 0.75] : [0.42, 0.62];
      for (const t of held) guideOn(fr2, onTT(t, x), ttWay(t), ttOff(t));
      return { seat: a.seat, exit: b.seat, from: a.exit, to: b.exit, wire: true, into: ttWay(0.84), out: ttWay(end), held: held.map(t => onTT(t, x)) };
    };
    // A swooped top tube carries the rear brake's line in one length of housing under the tube, following its curve through guides.
    const ttUnder = t => { const d = ttCurve.getTangentAt(1 - t); return { d, down: perp(d, v(0, -1, 0)), at: onTop(t).addScaledVector(perp(d, v(0, -1, 0)), ttR + 0.0035).add(v(0.004, 0, 0)) }; };
    const loopIn = (g, of, from, at, seatDir, up = 0.1) => {    // a lever's loop of housing forward and down into a stop
      housing(g, of, drape(from, at, seatDir.clone().negate(), 0.8 + up));
    };

    const vb = brakes.type !== 'canti', bh = VEE_UP(brakes, L.R - rb);
    const noodle = (c, q) => onBrake(c, q, 0.05 + (q === qr ? bossR : bossF) - 0.045, bh + 0.035);
    const yoke = yokeR;   // the straddle yoke, up from the posts
    if (leverAt[1] && leverAt[-1] && brakes.id !== 'none') {
      const bf = part('brakeHousing', steer), bf2 = cargo ? part('brakeHousing', fg) : null, br = part('brakeHousing', bike), hw = part('brakes', steer), hwr = part('brakes', bike);
      // Front.
      // A disc's line comes down onto the outside of the rotor-side fork leg under the crown, round to its back, held there in two
      // guides, and off it where the leg starts its bend, straight down into the caliper (Finn, 2026-12-22: "front cable housing should go down the fork").
      const downFork = () => {
        const top = onMid(blade.getPoint(0)).distanceTo(axleF) - 0.075, low = Math.min(top - 0.04, onMid(hoseF.at).distanceTo(axleF) + 0.1);
        const turn = u => 0.2 + 1.45 * ease(u, 0, 0.8), leg = u => bladeAt(top + (low - top) * u);
        const off = u => perp(blade.getTangent(leg(u)).normalize(), v(0, 0, -1)).multiplyScalar(Math.sin(turn(u))).add(v(Math.cos(turn(u)), 0, 0));
        const on = u => blade.getPoint(leg(u)).addScaledVector(off(u), 0.0135 + 0.0042), way = u => blade.getTangent(leg(u)).normalize();
        for (const u of top - low > 0.09 ? [0.4, 0.95] : [0.9]) sleeve(fork, on(u), way(u), off(u));
        const pts = [...Array(11)].map((_, i) => on(i / 10));
        return { d: way(0), pts: [...pts, ...flow([pts.at(-1), way(1)], [hoseF.at, hoseF.into]).slice(1)] };
      };
      // A load bed fills the space ahead of the head tube, so on a cargo bike both lines come down beside the head tube, then
      // turn along the frame: the front one forward down the spar and across to the fork, the back one back down the down tube.
      const beside = (s, t) => along(headTop, headBot, t).setX(s * (0.021 * k + 0.007)), hang = (s, lever) => housing(bf, 'brakeHousing', drape(lever, rel(beside(s, 0.34)), steerer, 0.8), [true, false]);
      if (cargo) {
        const spar = nose[0], sd = spar[2].clone().sub(spar[1]).normalize(), lane = t => along(spar[1], spar[2], t).setX(0.021 * k + 0.004);
        hang(1, leverAt[1]);
        housing(br, 'brakeHousing', [...flow([beside(1, 0.34), steerer], [beside(1, 0.6), steerer], [lane(0.3), sd], [lane(0.78), sd])], [false, false]);
        for (const t of [0.4, 0.74]) sleeve(fr2, lane(t), sd, v(1, 0, 0));
        const leg = downFork();
        housing(bf2, 'brakeHousing', [...flow([relF(lane(0.78)), sd], [leg.pts[0], leg.d]), ...leg.pts.slice(1)], [false, true]);
        runs.at(-1).fork = true;
      } else if (disc) {
        const leg = downFork();
        housing(bf, 'brakeHousing', [...drape(leverAt[1], leg.pts[0], leg.d), ...leg.pts.slice(1)]);
        runs.at(-1).fork = true;
      }
      else if (vb) housing(bf, 'brakeHousing', drape(leverAt[1], noodle(frontBrake, qf), uF.clone().negate()));
      else {
        // The headset hanger: a plate under the top nut reaching forward, housing in its top, wire out below.
        const up = hangUp, base = hangAt, tip = hangTip, sq = squareTo(up, v(0, 0, 1));
        tube(hw, metal, 0.004, base.clone().addScaledVector(sq, 0.012), tip, 6);
        tube(hw, metal, 0.0045, tip.clone().addScaledVector(up, -0.006), tip.clone().addScaledVector(up, 0.008), 8);
        const seat = tip.clone().addScaledVector(up, 0.008);
        housing(bf, 'brakeHousing', drape(leverAt[1], seat, up.clone().negate()));
        bare(hw, tip.clone().addScaledVector(up, -0.006), frontBrake.clone().add(yokeF.clone().applyQuaternion(qf)));
      }
      // Rear: right lever round to the top tube, bare along it, then down to the brake (or, to a disc caliper, full length under
      // the down tube and along the rotor-side chain stay, up into it from below).
      const under = swoop || stepAt, tt = disc ? null : under ? { exit: ttUnder(0.1).at } : ttLine(0.011);
      let tin = 0.95;
      if (tt && under) {
        // In at the head tube, or farther back where a short one leaves no room between the top and down tubes.
        while (tin > 0.7 && [...Array(21)].some((_, i) => onDT(i / 20).distanceTo(ttUnder(tin).at) < 0.018 * k + 0.012)) tin -= 0.03;
        const into = ttUnder(tin);
        housing(bf, 'brakeHousing', drape(leverAt[-1], rel(into.at), into.d), [true, false]);
        for (const t of [Math.min(0.8, tin - 0.05), 0.5, 0.2]) { const q = ttUnder(t); sleeve(fr2, q.at, q.d, q.down); }
      } else if (tt) {
        loopIn(bf, 'brakeHousing', leverAt[-1], rel(tt.seat), tt.into, 0.11);
        if (arched) [tt.to, ...tt.held, tt.from].reduce((a, b) => (bare(br, a, b), b)); else bare(br, tt.from, tt.to);
      } else {
        // Past the bottom bracket it comes up the outside of the chain stay onto its top, there before the crank arm comes close, and off that up into the caliper.
        if (cargo) hang(-1, leverAt[-1]);
        const low = t => along(dtEnd, bb, t).setX(-0.018 * k - 0.004);
        if (cargo) for (const t of [0.42, 0.8]) sleeve(fr2, low(t), dtDir, v(-1, 0, 0));
        const pts = cargo ? [...flow([beside(-1, 0.34), steerer], [beside(-1, 0.6), steerer], [low(0.3), dtDir], [low(0.8), dtDir]), null] : fullRun(bf, 'brakeHousing', leverAt[-1], full ? 0.008 : 0, null);
        const csUp = perp(csDir, UP), lane = (d, a) => onCS(1, d / csLen).addScaledVector(csUp, Math.sin(a) * (0.0105 * k + 0.0035)).add(v(Math.cos(a) * (0.0105 * k + 0.0035), 0, 0));
        const off = Math.max(0.16, hoseR.at.z - rear.z + 0.07), under = bb.clone().add(v(0.02, -(full ? 0.021 * k + 0.008 : 0.022 * k + 0.013), -0.004));
        const stay = [[csLen * 0.86, -0.4], [csLen * 0.76, 0.9], [Math.max(off + 0.03, csLen * 0.58), 1.5], [off, 1.5]].map(([d, a]) => lane(d, a));
        for (const i of [1, 3]) sleeve(fr2, stay[i], csDir, stay[i].clone().sub(onCS(1, (i > 1 ? off : csLen * 0.72) / csLen)).normalize().negate());
        housing(br, 'brakeHousing', [...pts.slice(0, -1), under, ...stay, ...flow([stay.at(-1), csDir], [hoseR.at, hoseR.into]).slice(1)], [false, true]);
      }
      // The seat-stay bridge, a hand above the brake.
      let t = rearHang;
      const sx = s => onSS(s, t);
      if (look.arch) {             // an arched bridge close over the tyre
        if (disc) t = Math.max(0, overTire - 0.05);
        const rise = stayUp.clone().multiplyScalar(0.045), a = sx(-1), b = sx(1);
        curved(fr2, paint, 0.006 * k, new THREE.CubicBezierCurve3(a, a.clone().add(rise), b.clone().add(rise), b), 16);
      } else tube(fr2, paint, 0.0065 * k, sx(-1), sx(1));
      // Off the top tube's last stop the housing runs on past the left of the seat tube, level with the top tube, in one wide
      // bend to behind it, and down between the stays to the brake, never rising first.
      if (tt) {
        const from = under ? ttUnder(0.2) : { at: tt.exit, d: tt.out }, back = from.d.clone().multiplyScalar(under ? 1 : -1), down = stayUp.clone().negate();
        const side = (under ? stepAt : cluster).clone().addScaledVector(under ? from.d : ttUp, under ? 0 : ttR).setX(0.021 * k + 0.006);
        // From a step-through's low top tube, or a small frame's swooped one (look.climb), it climbs past the seat tube first, up between it and the stays, and turns over down into the brake.
        const climb = v(0, 1, -0.35).normalize();
        const to = (at, d, h) => housing(br, 'brakeHousing', stepAt && (!swoop || look.climb)
          ? [...[tin, tin - 0.15, 0.6, 0.4].filter((t, i) => i !== 1 || t > 0.65).map(t => ttUnder(t).at), ...flow([from.at, from.d], [side, climb]), ...loop(side, climb, at, d).slice(1)]
          : swoop
          ? [...[tin, tin - 0.15, 0.6, 0.4].filter((t, i) => i !== 1 || t > 0.65).map(t => ttUnder(t).at), ...flow([from.at, from.d], [side, back], [at, d, h])]
          : flow([from.at, back], [side, back], [at, d, h]), [!under, true]);
        if (vb) to(noodle(rearBrake, qr), down);
        else {
          // The hanger on the seat-stay bridge, just above the straddle yoke, its tab reaching back.
          const aftOf = perp(stayUp, v(0, 0, -1));
          const tab = ssAt(t).addScaledVector(aftOf, 0.016), seat = tab.clone().addScaledVector(stayUp, 0.008);
          tube(hwr, metal, 0.0035, ssAt(t), tab, 6);
          tube(hwr, metal, 0.0045, tab.clone().addScaledVector(stayUp, -0.006), seat, 8);
          to(seat, down, swoop ? 0.75 : 0.4);
          bare(hwr, tab.clone().addScaledVector(stayUp, -0.006), onBrake(rearBrake, qr, 0, yoke));
        }
      }
    }

    // Gear cables.
    // A down tube shifter stands on its side of the tube, its lever pointing up along it when the cable is slack; the bare wire
    // starts there, and goes the old way to the bottom bracket whatever stops the frame has for the rest.
    const onFrame = s => shiftOf(s).type === 'downtube', LEVER = 0.76;
    for (const s of [-1, 1]) if (onFrame(s)) {
      const up = dtWay(LEVER), at = onDT(LEVER).add(v(s * (dtR - 0.001), 0, 0)), m = shifter(shiftOf(s), mat);
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v(s, 0, 0), up, v(s, 0, 0).cross(up)));
      m.rotateX(s * -0.3);
      fit(shiftSlot(s), bike, m, at);
      shifterAt[s] = at.clone().add(v(s * 0.007, 0, 0)).addScaledVector(up, -0.008);
      onTube[s < 0 ? 0 : 1] = at.clone().add(v(s * 0.045, 0.02, 0)).addScaledVector(up, 0.05);
    }
    const geared = shiftOf(-1).pull === 'hub' && parts.hubs.gears;     // the cable goes to the end of the back axle
    if (geared) Object.assign(rdOut, { barrel: rear.clone().add(v(-sp.drop - 0.013, 0.012, -0.004)), into: flat(stayTop.clone().sub(rear)) });
    const rd = geared && shifterAt[-1] || shiftOf(-1).id !== 'none' && parts.rearMech.id !== 'none' && parts.rearMech.kind !== 'tensioner' && shifterAt[-1];
    const fd = shiftOf(1).id !== 'none' && parts.frontMech.id !== 'none' && shifterAt[1] && fdAnchor;
    const rdBars = rd && !onFrame(-1), fdBars = fd && !onFrame(1), down = !full && f.routing === 'down';
    const rdBarrel = rdOut.barrel, rdInto = rdOut.into?.clone().negate();    // the mouth of the derailleur's barrel adjuster, behind its body, and the way the wire goes in (forward)
    const stBack = perp(seatDir, v(0, 0, -1)), stR = 0.016 * k;
    const gs = part('shiftHousing', steer), gb = part('shiftHousing', bike);
    for (const s of [-1, 1]) if (podRun[s]) housing(gs, 'shiftHousing', podRun[s], [false, false]);
    if (full) {
      if (rdBars) {                         // under the down tube, round the bottom bracket, under the drive-side chain stay
        const pts = fullRun(gs, 'shiftHousing', shifterAt[-1], -0.008, -1);
        housing(gb, 'shiftHousing', [...pts, ...loop(pts.at(-1), csDir, rdBarrel, rdInto).slice(1)], [false, true]);
      }
      if (fdBars) {                         // under the down tube, then up the back of the seat tube to a bottom-pull derailleur
        const pts = fullRun(gs, 'shiftHousing', shifterAt[1], 0, null);
        const up = along(bb, cluster, 0.12).addScaledVector(stBack, 0.016 * k + 0.0045);
        sleeve(fr2, up, seatDir, stBack);
        housing(gb, 'shiftHousing', [...pts, bb.clone().addScaledVector(stBack, 0.036 * k).add(v(0, -0.012, 0)), up], [false, true]);
        bare(gb, up, fdAnchor);
        fdTail();
      }
    } else if (!down) {
      const inside = f.routing === 'internal';
      // Drive-side seat stay: a stop near the top and another above the dropout.
      const ssDown = flat(rear.clone().sub(stayTop));
      const ssOut = perp(ssDown, v(-1, 0.6, 0)), byStay = t => onSS(-1, t).addScaledVector(ssOut, 0.007 * k + 0.004);
      if (rdBars) {
        const tt = ttLine(-0.011, { inside });
        loopIn(gs, 'shiftHousing', shifterAt[-1], rel(tt.seat), ttDir.clone(), 0.12);
        if (tt.wire) bare(gb, tt.from, tt.to);
        // The upper stop is where the stay is well behind the seat tube, so the housing passes the tube and turns down once; the
        // lower one a hand above the axle, with room under it for the loop into the derailleur.
        let hi = 0.86;
        while (hi > 0.6 && onSS(-1, hi).sub(bb).dot(stBack) < stR + 0.05) hi -= 0.01;
        const a = stopOn(fr2, byStay(hi), ssDown.clone().negate(), ssOut), b = stopOn(fr2, byStay(0.115 / ssLen), ssDown, ssOut);
        const back = ttDir.clone().negate(), side = cluster.clone().addScaledVector(ttUp, ttR).setX(-0.021 * k - 0.006);
        housing(gb, 'shiftHousing', flow([tt.exit, back], [side, back], [a.seat, ssDown]));
        bare(gb, a.exit, b.exit);
        housing(gb, 'shiftHousing', loop(b.seat, ssDown, rdBarrel, rdInto));
      }
      if (fdBars) {
        // Top pull: the top tube, then round the drive side of the seat tube to a stop on its back, and bare down to the clamp.
        const tt = ttLine(0, { inside });
        loopIn(gs, 'shiftHousing', shifterAt[1], rel(tt.seat), ttDir.clone(), 0.1);
        if (tt.wire) bare(gb, tt.from, tt.to);
        const down = seatDir.clone().negate(), back = ttDir.clone().negate();
        const st = stopOn(fr2, along(bb, cluster, 0.68).addScaledVector(stBack, stR + 0.004).add(v(-0.004, 0, 0)), seatDir.clone(), stBack);
        const side = cluster.clone().addScaledVector(seatDir, -0.03).setX(-stR - 0.004).addScaledVector(stBack, 0.004);
        housing(gb, 'shiftHousing', flow([tt.exit, back], [side, flat(back.clone().add(down))], [st.seat, down]));
        bare(gb, st.exit, fdAnchor);
        fdTail();
      }
    }
    if (down || (rd && !rdBars) || (fd && !fdBars)) {
      // Down tube: a stop each side near the head tube, bare wire along its underside to a guide under the
      // bottom bracket; the rear wire then runs along the top of the drive-side chain stay to a stop, the
      // front one up the back of the seat tube to a bottom-pull derailleur.
      const dtDir = flat(bb.clone().sub(headBot)), dtDown = perp(dtDir, v(0, -1, 0)), dtR = 0.018 * k;
      const guideY = bb.y - 0.022 * k - 0.005;
      tube(fr2, dark, 0.004, v(-0.016, guideY, bb.z - 0.012), v(0.016, guideY, bb.z - 0.012), 6);
      tube(fr2, dark, 0.004, v(-0.016, guideY, bb.z + 0.012), v(0.016, guideY, bb.z + 0.012), 6);
      const toBB = s => {
        const own = onFrame(s) && shifterAt[s];
        const way = dtCurve ? dtWay(0.86).negate() : dtDir, off = dtCurve ? perp(way, v(0, -1, 0)) : dtDown;
        const at = (dtCurve ? onDT(0.86) : along(headBot, bb, 0.14)).addScaledVector(off, dtR * 0.6).add(v(s * (dtR * 0.8 + 0.004), 0, 0));
        const st = own ? { exit: own } : stopOn(fr2, at, way.clone().negate(), v(s, 0, 0));
        if (!own) loopIn(gs, 'shiftHousing', shifterAt[s], rel(st.seat), way.clone().negate(), 0.1);
        const under = (dtCurve ? onDT(0.15) : along(headBot, bb, 0.85)).addScaledVector(dtCurve ? perp(dtWay(0.15), v(0, -1, 0)) : dtDown, dtR + 0.003).add(v(s * 0.006, 0, 0));
        // Under an arched tube the wire is held up along it by guides.
        const held = dtCurve ? [0.7, 0.55, 0.4, 0.27].map(t => { const w = dtWay(t), o = perp(w, v(0, -1, 0)), q = onDT(t).addScaledVector(o, dtR + 0.003).add(v(s * 0.006, 0, 0)); guideOn(fr2, q, w, o); return q; }) : [];
        [st.exit, ...held, under].reduce((a, b) => (bare(gb, a, b), b));
        const g = v(s * 0.006, guideY - 0.003, bb.z);
        bare(gb, under, g.clone().add(v(0, 0, 0.012)));
        return g;
      };
      if (rd && (down || !rdBars)) {
        // Under the drive-side chain stay where the rings are, then to a stop on its outer underside short of the dropout.
        const g = toBB(-1), csOut = perp(csDir, v(-1, -0.7, 0)), csIn = perp(csDir, v(-0.2, -1, 0)), byCS = (t, way) => onCS(-1, 1 - t).addScaledVector(way, 0.009 * k + 0.004);
        const past = g.clone().add(v(-0.006, 0, -0.012)), gd = byCS(0.3, csIn), st = stopOn(fr2, byCS(1 - 0.105 / csLen, csOut), csDir.clone().negate(), csOut.clone());
        bare(gb, g.clone().add(v(0, 0, 0.012)), past);
        guideOn(fr2, gd, csDir, csIn);
        bare(gb, past, gd); bare(gb, gd, st.exit);
        housing(gb, 'shiftHousing', loop(st.seat, csDir, rdBarrel, rdInto));
      }
      if (fd && (down || !fdBars)) {
        const g = toBB(1);
        const up = bb.clone().addScaledVector(stBack, 0.016 * k + 0.004).add(v(-0.004, -0.01, 0));
        bare(gb, g.clone().add(v(0, 0, 0.012)), g.clone().add(v(-0.004, 0, -0.012)));
        bare(gb, g.clone().add(v(-0.004, 0, -0.012)), up);
        bare(gb, up, fdAnchor);
        fdTail();
      }
    }
    if (rd && rdOut.anchor) {                // into the barrel, through the derailleur to its clamp bolt, the tail out behind
      const a = rdOut.anchor;
      bare(gb, rdBarrel, a);
      tail(gb, [a, a.clone().add(v(-0.001, -0.004, -0.008)), a.clone().add(v(-0.002, -0.013, -0.015)), a.clone().add(v(-0.002, -0.022, -0.017))]);
    }
    // Where two runs cross they lie against each other, one over the other, as real housing does, never through: points
    // closer than the two radii are pushed apart (half each; the ends stay in their stops), then each run is eased smooth,
    // a few times over. Only runs in the same frame (bars or bike) are compared.
    // Housing on the frame lies beside its tubes, never in them: `solid` is each tube as short straight pieces.
    const solid = [];
    const wall = (r, ...pts) => pts.slice(1).forEach((b, i) => solid.push({ a: pts[i], b, r }));
    const upTo = n => [...Array(n + 1)].map((_, i) => i / n);
    wall(0.016 * k, bb, seatTop); wall(0.021 * k, seatTop.clone().addScaledVector(seatDir, -0.014), seatTop); wall(0.0145, seatTop, seatTop.clone().addScaledVector(seatDir, 0.12));
    for (const [r, a, b] of nose) wall(r, a, b);
    wall(0.015 * k, ...(ttCurve ? upTo(8).map(onTop) : [cluster, ttEnd])); wall(0.018 * k, ...(dtCurve ? upTo(8).map(onDT) : [bb, dtEnd]));
    for (const s of [-1, 1]) { wall(0.0085 * k, ...upTo(10).map(t => onSS(s, t))); wall(0.0095 * k, ...upTo(10).map(t => onCS(s, t))); }
    if (twin) wall(TWIN_R, ...twin);
    if (halves) for (const c of halves) wall(halfR, ...upTo(12).map(t => c.getPointAt(t)));
    for (const e of extras) wall(e.r, ...(e.curve ? upTo(10).map(t => e.curve.getPointAt(t)) : [e.a, e.b]));
    for (const c of lowStays) wall(0.0075 * k, ...upTo(10).map(t => c.getPointAt(t)));
    const line = new THREE.Line3(), on = v(0, 0, 0);
    const legs = [];                 // the rotor-side fork leg, as short straight pieces too, for a front disc's line
    for (let i = 0, a = blade.getPoint(0); i < 24; i++) { const b = blade.getPoint((i + 1) / 24), t = i / 24; legs.push({ a, b, r: t < 0.45 ? 0.0135 : 0.0135 - 0.0055 * (t - 0.45) / 0.55 }); a = b; }
    const clear = run => {
      const by = run.past ? run.fork ? [...legs, ...about] : [...about, ...barTube] : run.fork ? legs : run.g.parent === bike ? solid : barTube, ends = by === barTube ? [] : [run.pts[0], run.pts.at(-1)];
      for (let i = 2; i < run.pts.length - 2; i++) {
        const p = run.pts[i];
        if (ends.some(e => e.distanceTo(p) < 0.012)) continue;            // by its stop, which sits on the tube
        for (const { a, b, r } of by) {
          line.set(a, b).closestPointToPoint(p, true, on);
          const d = on.distanceTo(p), gap = r + run.r + 0.0006;
          if (d < gap && d > 1e-5) p.addScaledVector(on.sub(p).negate().divideScalar(d), gap - d);
        }
        if (run.past && ahead && Math.abs(p.x) < ahead.half && p.y < ahead.top && p.y > ahead.low) p.z = Math.min(p.z, ahead.z - run.r - 0.004);
      }
    };
    const lay = function* () {
      const near = (a, b) => {                     // a quick test on the runs' boxes
        const A = new THREE.Box3().setFromPoints(a.pts).expandByScalar(a.r + b.r), B = new THREE.Box3().setFromPoints(b.pts);
        return A.intersectsBox(B);
      };
      const free = (run, i) => i > 1 && i < run.pts.length - 2;
      const tmp = v(0, 0, 0);
      for (let it = 0; it < 12; it++) {
        for (let x = 0; x < runs.length; x++) for (let y = x + 1; y < runs.length; y++) {
          const a = runs[x], b = runs[y];
          if ((a.g.parent ?? a.g) !== (b.g.parent ?? b.g) || !near(a, b)) continue;
          const gap = a.r + b.r + 0.0004;
          for (let i = 0; i < a.pts.length; i++) for (let j = 0; j < b.pts.length; j++) {
            const fa = free(a, i), fb = free(b, j);
            if (!fa && !fb) continue;
            tmp.subVectors(a.pts[i], b.pts[j]);
            const d = tmp.length();
            if (d >= gap) continue;
            if (d < 1e-5) tmp.set(0, 0, 1); else tmp.divideScalar(d);
            const push = gap - d, wa = fa ? (fb ? 0.5 : 1) : 0;
            a.pts[i].addScaledVector(tmp, push * wa);
            b.pts[j].addScaledVector(tmp, -push * (1 - wa));
          }
        }
        for (const run of runs) {
          const p = run.pts, n = p.length - 2;
          if (run.g.parent !== bike && !run.fork) { for (let i = 2; i < n; i++) p[i].lerp(p[i - 1].clone().add(p[i + 1]).multiplyScalar(0.5), 0.3); clear(run); continue; }
          // On the frame, as springy housing does: it evens its bend out along its length and keeps the way it leaves its stops.
          for (let e = 0; e < 4; e++) for (let i = 2; i < n; i++)
            p[i].addScaledVector(tmp.copy(p[i - 1]).add(p[i + 1]).multiplyScalar(4).sub(p[i - 2]).sub(p[i + 2]).addScaledVector(p[i], -6), 1 / 8);
          if (it < 11) clear(run);
        }
        yield;
      }
    };
    yield* lay();
    runs.forEach(drawRun);
    housed = { bars: runs.filter(run => run.g.parent !== bike && !run.fork).map(({ g, of, r, pts }) => ({ g, of, r, pts })), runs: runs.filter(run => run.g.parent === bike).map(({ of, r, pts }) => ({ of, r, pts })), solid, low: lowStays.map(c => ({ r: 0.0075 * k, pts: c.getPoints(60) })),
      fork: runs.filter(run => run.fork).map(({ r, pts }) => ({ r, pts, leg: legs }))[0] };
  }

  // Racks and bags (catalogue.js BAGS): one in each place on the bike, front, back, under the saddle, in the frame, by the stem.
  // Where things can be stacked (an open rack or basket) is kept in decks for packLoad, which draws what rides on them.
  const deckY = 2 * L.R + 0.03, decks = {};
  const carriers = BAGS.map(s => [s, parts[s]]).filter(([s, q]) => q && q.id !== 'none' && placeOf(q) === s);
  let stemCan = null;                // the open can in a stem bag (poseBike)
  const typeOf = t => carriers.some(([, q]) => q.type === t || (q.type === 'bikepacking' && ['seatpack', 'framebag', 'barroll'].includes(t)));
  const bagOf = t => carriers.find(([, q]) => q.type === t || (q.type === 'bikepacking' && ['seatpack', 'framebag', 'barroll'].includes(t)));
  // How each looks is in cargoMesh.js; this says where on this bike it goes.
  const downBlade = (s, t) => blades[s].getPointAt(t);
  const barAt = x => {               // the handlebar's middle x to the left of the stem's clamp
    const p = L.bar.line.map(q => clamp.clone().add(v(Math.sign(x) * q[0], q[1], q[2]))), i = Math.max(1, p.findIndex(q => Math.abs(q.x) >= Math.abs(x)));
    return p[i - 1].clone().lerp(p[i], (Math.abs(x) - Math.abs(p[i - 1].x)) / (Math.abs(p[i].x) - Math.abs(p[i - 1].x) || 1));
  };
  const front_ = carriers.find(([s]) => s === 'cargo')?.[1];
  if (front_ && (front_.type === 'porteur' || front_.type === 'basket')) {
    const g = part('cargo', steer), c = rel(v(0, deckY, front.z + 0.03)), isBasket = front_.type === 'basket', [w, l, tall] = (front_.deck ?? [360, 300, 120]).map(n => n / 1000);
    if (isBasket) {
      basket(g, front_, mat, { c, blade: downBlade, bar: barAt });
      const seat = new THREE.Object3D();   // where a cat sits (animals.js): on the floor, a little back so its front paws are in
      seat.position.copy(c).add(v(0, 0.006, -0.08)); seat.userData.basket = true; g.add(seat);
    } else frontRack(g, front_, mat, { c, crown: rel(crown), blade: downBlade });
    decks.cargo = { parent: steer, at: c.clone().add(v(0, 0.006, 0)), w, l, walls: isBasket ? tall : front_.rail ? 0.045 : 0 };
  }
  if (cargo) {                      // the load bed (drawn with the frame), and where a cat sits on it: up at the front corner
    const { y, from, w, l } = cargo.bed, seat = new THREE.Object3D();
    decks.cargo = { parent: bike, at: v(0, y + 0.003, from + l / 2), w, l, walls: 0 };
    seat.position.set(w / 2 - 0.12, y + 0.003, from + l - 0.24); seat.userData.basket = seat.userData.bed = true; bike.add(seat);
  }
  // A trailer on the back axle (fitments.js), straight behind till poseBike is told where it goes (b.towed, towing.js).
  const hauls = parts.trailer?.len ? trailerMesh(parts.trailer, mat, L.rear[1]) : null;
  if (hauls) { fit('trailer', bike, hauls, rear); hauls.userData.single = parts.trailer.style === 'single'; decks.trailer = { parent: hauls, ...hauls.userData.deck }; }
  const back_ = carriers.find(([s]) => s === 'rack')?.[1];
  if (back_) {                      // a rear rack, with panniers hung off it if they came with it
    const g = part('rack', bike), [w, l] = (back_.deck ?? [130, 340]).map(n => n / 1000), c = v(0, deckY, rear.z - 0.03);
    rearRack(g, back_, mat, { lit: parts.tail?.mount === 'rack', c, w, l, foot: rear.clone().add(v(sp.drop + 0.012, 0.012, 0)), stay: onSS(1, 0.8).add(v(0.012, 0, -0.004)) });
    if (back_.type === 'panniers') for (const s of [-1, 1]) pannier(g, back_, mat, { c: c.clone().add(v(s * (w / 2 + 0.008), 0, -0.02)), s });
    decks.rack = { parent: bike, at: c.clone().add(v(0, 0.006, 0)), w, l, walls: 0 };
  }
  if (carriers.length) {
    const seat = V(L.saddle), post = seatDir.clone().negate(), its = t => bagOf(t)[1];
    let hung = null;                  // the back of whatever bag is under the saddle: where a rear light clips on
    if (typeOf('seatpack')) hung = seatPack(part('seatbag', perch), its('seatpack'), mat, { seat, post });
    if (typeOf('barroll')) barRoll(part('cargo', steer), its('barroll'), mat, { c: clamp.clone().add(v(0, -0.085, 0.085)), bar: barAt });
    if (typeOf('framebag')) {
      // The main triangle, in from the tubes: under the top tube, behind the head tube, above the down tube, ahead of the seat tube.
      const low = p => p.clone().add(v(0, -0.02 * k, 0)), inDT = t => onDT(t).add(v(0, 0.026 * k, -0.018 * k)), inST = t => along(bb, stepAt ?? cluster, t).add(v(0, 0, 0.022 * k));
      const twinUp = twin && squareTo(dir(...twin), UP), over = t => along(...twin, t).addScaledVector(twinUp, TWIN_R + 0.008);      // with a second top tube it hangs between the two
      const nook = look.more?.some(e => e.bend);      // a small tube across the back corner (Threecorner): it starts ahead of that
      const tip = look.corner ? 0.62 : 0.9;       // a tube across the front corner (brands.js): the bag stops short of it
      const pts = (twin ? [over(0.92), inST(0.9), low(onTop(0.08)), low(onTop(0.9)), over(0.1)] : [inST(0.5), inST(nook ? 0.66 : 0.9), ...(ttCurve ? [0.2, 0.45, 0.7] : [nook ? 0.3 : 0.08]).map(t => low(onTop(t))), low(onTop(tip)), inDT(look.corner ? 0.7 : 0.86), ...(dtCurve ? [inDT(0.72), inDT(0.57)] : []), inDT(0.42)]).map(p => [p.z, p.y]);
      const zipAt = t => { const p = low(onTop(t)); return [p.z, p.y - 0.026]; };
      const dt = dtEnd.clone().sub(bb), tt = t => onTop(t + 0.02).sub(onTop(t - 0.02));
      frameBag(part('framebag', bike), its('framebag'), mat, { pts, zip: [zipAt(tip - 0.06), zipAt(nook ? 0.36 : 0.16)], straps: [...[nook ? 0.36 : 0.2, nook ? 0.6 : 0.5, tip - 0.1].map(t => [onTop(t), tt(t), 0.0152 * k]), twin ? [along(...twin, 0.4), dir(...twin), TWIN_R * 1.02] : [onDT(0.7), dtCurve ? dtWay(0.7) : dt, 0.018 * k], [along(bb, stepAt ?? cluster, 0.68), seatDir, 0.0162 * k]] });
    }
    if (typeOf('saddlebag')) hung = saddleBag(part('seatbag', perch), its('saddlebag'), mat, { c: seat.clone().add(v(0, -0.15, -0.185)), loops: s => seat.clone().add(v(s * 0.045, -0.028, -0.105)) });
    if (typeOf('wedge')) hung = wedge(part('seatbag', perch), its('wedge'), mat, { seat, post });
    if (hung && tailAt) tailAt.position.copy(hung);
    if (typeOf('stembag')) {        // beside the stem, on the left of it
      const g = part('stembag', steer), c = clamp.clone().add(v(0.07, -0.06, -0.05));
      stemBag(g, its('stembag'), mat, { c, bar: barAt(0.07) });
      // The open can rides in it between sips (Finn, 2026-12-20: "the stem bags, so you can put like a beer or something in
      // that on the ride"): its top showing over the cinch. poseBike shows it (b.bagCan, from main.js) and the hand reaches down for it.
      const can = propMesh();
      can.position.copy(c).add(v(0, 0.05, 0));
      can.visible = false;
      steer.add(can);
      stemCan = can;
    }
    if (typeOf('toptube')) tankBag(part('stembag', bike), its('toptube'), mat, { a: onTop(0.95), b: onTop(0.62), r: 0.0145 * k });
  }

  // The layer packed on the bike (apparel.js LAYER; Finn, 2026-12-22: "maybe you can have like a jacket on your bike or something, or like a
  // hoodie"): folded on the front rack or in the basket, else on the rear rack (packLoad), else rolled up and strapped to the bars.
  if (!carriers.length) decks.strap = { parent: steer, at: clamp.clone().add(v(0, -0.13, 0.1)), w: 0.2, l: 0.01, walls: 0, narrow: true };   // no bag at all: one thing strapped to the bars (packing.js)
  const layer = who?.kit?.layer === 'bike' && CLOTH[who.kit.over] ? { slot: 'cloth', id: who.kit.over, at: decks.cargo ? 'cargo' : decks.rack ? 'rack' : 'bars' } : null;
  if (layer?.at === 'bars') rolledUp(steer, CLOTH[layer.id], clamp.clone().add(v(0, -0.05, typeOf('barroll') ? 0.21 : 0.1)));

  // Rider (riderMesh.js): torso, head and hat move as one when standing; arms and legs are re-aimed every frame.
  yield;
  let limbs = null, body = null, dyed = [];
  const u = {};
  if (rider) {
    const r = dressRider(bike, L, who, parts.pedals, rk);
    ({ limbs, body, dyed } = r);
    Object.assign(u, { hide: r.hide, torso: r.torso, eye: r.eye, mouth: r.mouth, perch: r.perch });   // first person (main.js) hides the head and looks from the eye
    // A worn headlamp (its own slot since 2026-12-20) on the hat, hidden with the head in first person. Its lens and beam spot
    // are marked headLens / headBeam, not the bike light's lens / beam: main.js aims its own spot from there where the camera looks.
    const hl = parts.headlamp;
    if (hl && hl.id !== 'none') {
      const worn = fit('headlamp', body, lamp(hl, mat), r.lampAt);
      worn.traverse(o => { if (o.userData.beam) { delete o.userData.beam; o.userData.headBeam = true; } if (o.userData.lens) { delete o.userData.lens; o.userData.headLens = true; } });
      r.hide.push(worn.parent);                                     // the slot group: baking may swap the meshes inside it
    }
  }

  // Merge each slot's meshes per material: a detailed bike in a few dozen draw calls. Pedals turn by themselves, and a kickstand's leg folds.
  [...pedals, ...kick, ...(hauls ? [hauls, ...hauls.userData.wheels.map(w => w.o)] : [])].forEach(p => { p.userData.keep = true; });
  if (build.bare) { slots.grips?.forEach(g => g.removeFromParent()); delete slots.grips; }
  for (const list of Object.values(slots)) for (const g of list) yield* bakeSteps(g);
  // The iced-out frame and fork glisten; so do the grill, the Rolex and the diamond socks (riderMesh.js).
  yield;
  if (iced) [...slots.frame, ...(f.forkPart ? [] : slots.fork)].forEach(g => glitter(g, 2600, 0.045));

  let beam = null;
  const lenses = [];
  const tails = new Set();
  let headBeam = null; const headLenses = [];
  bike.traverse(o => { if (o.userData.beam) beam = o; if (o.userData.lens) lenses.push(o); if (o.userData.headBeam) headBeam = o; if (o.userData.headLens) headLenses.push(o); if (o.material?.userData?.tailLens) tails.add(o.material); });
  bike.userData = { L, straddles, chainAt: { ring: cx, r: ringR, upper }, hauls, k: rk, setback: parts.pedals.look?.pedal === 'clips' || clipless(parts.pedals) ? 0.112 : 0.088, slots, housed, decks, layer, kick, kickMount: ks?.mount, perchG: falls ? perch : null, falls, seatDir, beam, lenses, headBeam, headLenses, tails: [...tails], rearWheel, frontWheel, steer, steerF, rod, crank, pedals, limbs, body, dyed, hide: u.hide, torso: u.torso, eye: u.eye, mouth: u.mouth, perch: u.perch, stemCan, onTube, spinF: 0, spinR: 0, stand: 0, level: 0 };
  // A part under 6 cm across is about a texel of the sun's shadow map (4.4 cm): its shadow can't be seen, so it isn't drawn
  // into the map. About a fifth of a bike's shadow draw calls.
  bike.updateMatrixWorld(true);
  bike.traverse(o => {
    if (!o.isMesh || !o.castShadow) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    if (o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < 0.03) o.castShadow = false;
  });
  if (layer) packLoad(bike, []);
  return bike;
}

// A bike nobody will take apart (another rider's): within each piece that moves as one (the frame and all that is bolted
// to it, the bars and fork, each wheel, the cranks) every mesh that shares a material becomes one mesh. A bike and rider
// go from about 180 draw calls to about 70, and as many fewer again into the shadow map. What poseBike and the rest move
// or show and hide is whatever userData can reach, so those stay their own; userData.slots is no use after this.
// Call it on a bike just built, before it is posed.
// one: another rider's bike, all of it as nearly one mesh (onemesh.js).
export const fuse = (bike, one = false) => { const g = fuseInSteps(bike, one); for (;;) { const s = g.next(); if (s.done) return s.value; } };
export function* fuseInSteps(bike, one = false) {
  const movers = new Set(), seen = new Set();
  const mark = v => {
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (v.isObject3D) movers.add(v);
    else if (Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype) for (const x of Object.values(v)) mark(x);
  };
  for (const [k, v] of Object.entries(bike.userData)) if (k !== 'slots') mark(v);
  bike.traverse(o => { if (o === bike) return; if (!o.visible || Object.keys(o.userData).length) movers.add(o); mark(o.userData); });   // hidden or marked things are somebody's
  movers.delete(bike);
  const was = new Map([...movers].map(o => [o, o.userData.keep]));
  for (const o of movers) o.userData.keep = true;
  yield* bakeSteps(bike, true);
  for (const o of movers) if (!o.isMesh && o.children.length) { yield; o.userData.keep = false; yield* bakeSteps(o, true); o.userData.keep = true; }
  yield;
  for (const [o, keep] of was) o.userData.keep = keep;
  return one && (yield* oneMeshSteps(bike, movers)) || lighten(bike);
}

// The bars turned by `a`: about straight up, which is near enough on most bikes. A cargo bike's tall head tube would show it, so its bars
// and its fork each turn about their own steerer (`on`: the group, a point on its line, where it stands), and the rod between shifts along with its arms.
export function turnBars(u, a) {
  u.turned = a;
  if (!u.rod) { u.steer.rotation.y = a; return; }
  const { reach, axis, on } = u.rod.userData;
  for (const [g, p, at] of on) { g.quaternion.setFromAxisAngle(axis, a); g.position.copy(at).sub(p).applyQuaternion(g.quaternion).add(p); g.updateMatrix(); }
  u.rod.position.set(reach, 0, 0).applyQuaternion(u.steer.quaternion);
}

// What rides on the bike (packing.js packed(): [{ kind, at, part, size }]): stacked on the open front rack or basket and the rear
// rack, and in a backpack on the rider for whatever the bags don't hold (a frame strapped across it). Built again whenever what is
// carried changes; the old pile is thrown away. Looks only.
const PART_DRAWN = ['cranks', 'pedals', 'cassette', 'rearMech', 'frontMech', 'chain', 'shifters', 'frontShifter', 'levers', 'brakes', 'saddle', 'stem', 'hubs', 'light', 'kickstand', 'grips', 'post', 'fenders', 'bottle', 'pump', 'fork'];
const loadMats = {};
const lmat = c => loadMats[c] ??= new THREE.MeshLambertMaterial({ color: c });
// Clothes off the rider: folded, a sleeve hanging loose; or rolled and strapped, the ends of the sleeves hanging.
function folded(item) {
  const g = new THREE.Group(), m = clothMaterial(item), t = clothMaterial(item, true), box = (w, h, l, mat, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const big = item.slot === 'over' || item.slot === 'top' || item.slot === 'bottoms' ? 1 : 0.6;
  box(0.24 * big, 0.034, 0.19 * big, m, 0, 0.018, 0); box(0.225 * big, 0.03, 0.17 * big, m, 0.004, 0.05, -0.004); box(0.1 * big, 0.014, 0.05, t, 0, 0.07, 0.05 * big);
  if (big === 1 && item.slot !== 'bottoms') box(0.05, 0.016, 0.21, m, 0.05, 0.072, 0.02).rotation.y = 0.5;
  return g;
}
function rolledUp(to, item, at) {
  const m = clothMaterial(item), t = clothMaterial(item, true), puff = item.kind === 'puffer' || item.kind === 'pile' || item.kind === 'robe' ? 0.066 : 0.053;
  const add = (geo, mat, x, y, z, turn = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(at.x + x, at.y + y, at.z + z); o.rotation.z = turn; o.castShadow = true; to.add(o); return o; };
  add(new THREE.CapsuleGeometry(puff, 0.25, 4, 12), m, 0, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    add(new THREE.TorusGeometry(puff * 1.04, 0.006, 5, 14), lmat(0x1d1d1f), s * 0.085, 0, 0).rotation.y = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.026, 0.021, 0.13, 8), m, s * 0.135, -puff - 0.035, 0.012, s * 0.12);
    add(new THREE.CylinderGeometry(0.023, 0.023, 0.02, 8), t, s * 0.143, -puff - 0.103, 0.012, s * 0.12);
  }
}
export function thingMesh(t) {
  const g = new THREE.Group(), add = (geo, c, at = [0, 0, 0], turn = [0, 0, 0]) => { const m = new THREE.Mesh(geo, lmat(c)); m.position.set(...at); m.rotation.set(...turn); m.castShadow = true; g.add(m); return m; };
  let h = 0.06, flat = false;
  const part = t.part && PARTS[t.part.slot]?.find(q => q.id === t.part.id);
  if (t.kind === 'cloth' && CLOTH[t.part.id]) { g.add(folded(CLOTH[t.part.id])); h = 0.08; }   // something to wear, folded
  else if (t.kind === 'part' && t.part.slot === 'frame') {          // a bare frame and fork, lying flat, strapped down
    const c = part?.color ?? 0x3f4f2c, k = 0.62;
    const bar = (a, b, r) => { const A = v(...a), B = v(...b), d = B.clone().sub(A); const m = add(new THREE.CylinderGeometry(r, r, d.length(), 6), c); m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize()); };
    bar([0, 0, -0.05], [0.12, 0, -0.3], 0.014); bar([0.12, 0, -0.3], [0.12, 0, 0.3], 0.013); bar([0, 0, -0.05], [0.06, 0, 0.32], 0.016); bar([0.06, 0, 0.32], [0.14, 0, 0.32], 0.018);
    bar([0, 0, -0.05], [-0.02, 0, -0.42], 0.009); bar([0.12, 0, -0.3], [-0.02, 0, -0.42], 0.008);
    g.scale.setScalar(k / 0.62); h = 0.035; flat = true;
  } else if (t.kind === 'part' && (t.part.slot === 'tyres' || t.part.slot === 'rims')) {   // a wheel's worth, lying flat
    const c = t.part.slot === 'tyres' ? (part?.tread ?? 0x26262a) : (part?.color ?? 0xc3c7cc), R = t.part.slot === 'tyres' ? 0.3 : 0.27;
    add(new THREE.TorusGeometry(R, t.part.slot === 'tyres' ? 0.03 : 0.012, 6, 28), c, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    h = 0.05; flat = true;
  } else if (t.kind === 'part' && t.part.slot === 'bars') {
    const c = part?.color ?? 0xc3c7cc;
    add(new THREE.CylinderGeometry(0.011, 0.011, 0.56, 6), c, [0, 0.015, 0], [0, 0, Math.PI / 2]);
    h = 0.03;
  } else if (t.kind === 'part' && part && PART_DRAWN.includes(t.part.slot)) {   // the part as the game draws it, laid on its side
    const m = partModel(t.part.slot, part);
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(v(0, 0, 0)), lie = size.y > size.x && size.y > size.z;
    if (lie) m.rotation.z = Math.PI / 2;
    const b2 = new THREE.Box3().setFromObject(m), c2 = b2.getCenter(v(0, 0, 0));
    m.position.set(-c2.x, -b2.min.y, -c2.z);
    g.add(m);
    h = b2.max.y - b2.min.y;
  } else if (t.kind === 'part') {                              // a box: a boxed groupset, a rack, anything else
    const big = t.part.slot === 'drivetrain' || t.part.slot === 'cargo';
    add(new THREE.BoxGeometry(big ? 0.3 : 0.16, big ? 0.12 : 0.07, big ? 0.22 : 0.12), t.part.slot === 'drivetrain' ? 0x2d4f8a : 0xb08a5a, [0, big ? 0.06 : 0.035, 0]);
    h = big ? 0.12 : 0.07;
  } else if (t.kind === 'beer') {                              // a six-pack
    for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.032, 0.032, 0.12, 8), 0xc0c4c8, [(i % 3 - 1) * 0.066, 0.06, (i < 3 ? -1 : 1) * 0.034]);
    add(new THREE.BoxGeometry(0.21, 0.07, 0.14), 0x9b6a35, [0, 0.035, 0]);
    h = 0.12;
  } else if (t.kind === 'roll') { add(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), 0x1f1f22, [0, 0.035, 0], [0, 0, Math.PI / 2]); h = 0.07; }
  else if (t.kind === 'shelter' || t.kind === 'bed') {         // rolled up, a strap round each end
    const s = t.kind === 'shelter', r = 0.045 + 0.018 * Math.min(3, t.size), l = s ? 0.34 : 0.26;
    add(new THREE.CylinderGeometry(r, r, l, 12), { hot: 0xe6dcc0, tarp: 0x5f7a4a, hammock: 0xc2412a, bivy: 0x56657a, winter: 0x8a2f3c, flannel: 0x7a4a2a, quilt: 0x5f8a7a }[t.look] ?? (s ? 0xd9852b : 0x35618e), [0, r, 0], [0, 0, Math.PI / 2]);
    for (const x of [-1, 1]) add(new THREE.CylinderGeometry(r * 1.04, r * 1.04, 0.018, 12), 0x2b1d14, [x * l * 0.27, r, 0], [0, 0, Math.PI / 2]);
    h = 2 * r;
  } else if (t.kind === 'bottle') { add(new THREE.CylinderGeometry(0.036, 0.036, 0.18, 12), 0xf1ead6, [0, 0.036, 0], [0, 0, Math.PI / 2]); add(new THREE.CylinderGeometry(0.02, 0.026, 0.03, 10), 0x2b1d14, [0.105, 0.036, 0], [0, 0, Math.PI / 2]); h = 0.072; }
  else if (t.kind === 'parcel') {
    const k = Math.min(1.6, 0.7 + 0.3 * t.size);
    add(new THREE.BoxGeometry(0.22 * k, 0.12 * k, 0.18 * k), 0xb8925e, [0, 0.06 * k, 0]);
    add(new THREE.BoxGeometry(0.225 * k, 0.122 * k, 0.012), 0xe8dcc4, [0, 0.06 * k, 0]);   // the string
    h = 0.12 * k;
  } else if (t.kind === 'oru') {                               // the Oru folded: a white box with its handle and straps, drawn at 0.7 of the real 42 x 13 x 23 in, which looked too big on a bike (Finn)
    add(new THREE.BoxGeometry(0.33, 0.58, 1.07), 0xeeeeea, [0, 0.29, 0]);
    add(new THREE.BoxGeometry(0.335, 0.05, 1.075), 0x3a3f44, [0, 0.4, 0]);
    add(new THREE.BoxGeometry(0.05, 0.04, 0.16), 0x1f2226, [0, 0.6, 0]);
    g.scale.setScalar(0.7); h = 0.62 * 0.7;
  } else if (t.kind === 'skis') {                              // a pair, side by side, tips up, a strap round them
    const L = t.long * 0.94;
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(0.068, 0.012, L * 0.86), t.top, [s * 0.04, 0.012, -L * 0.02]);
      const tip = add(new THREE.BoxGeometry(0.07, 0.01, L * 0.13), t.tip, [s * 0.04, 0.036, L * 0.46], [-0.42, 0, 0]); tip.scale.x = 0.92;
      add(new THREE.BoxGeometry(0.052, 0.034, 0.1), 0x1d1f22, [s * 0.04, 0.034, 0.05]); add(new THREE.BoxGeometry(0.056, 0.046, 0.09), 0x1d1f22, [s * 0.04, 0.04, -0.17]);
    }
    add(new THREE.BoxGeometry(0.165, 0.03, 0.03), 0xd9a441, [0, 0.012, 0.3]); add(new THREE.BoxGeometry(0.165, 0.03, 0.03), 0xd9a441, [0, 0.012, -0.36]);
    h = 0.05; flat = true;
  } else if (t.kind === 'board') {                             // upside down, its wheels in the air
    add(new THREE.BoxGeometry(0.2, 0.013, 0.5), 0xc99a5b, [0, 0.012, 0]);
    for (const z of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.1, 0.1, 0.013, 18, 1, false, -Math.PI / 2, Math.PI), 0xc99a5b, [0, 0.012, z * 0.25], [0, z > 0 ? 0 : Math.PI, 0]);
      add(new THREE.BoxGeometry(0.13, 0.03, 0.03), 0xb9bcc2, [0, 0.036, z * 0.2]);
      for (const x of [-1, 1]) add(new THREE.CylinderGeometry(0.029, 0.029, 0.034, 14), 0xf2e8d0, [x * 0.083, 0.046, z * 0.2], [0, 0, Math.PI / 2]);
    }
    h = 0.075; flat = true;
  } else if (t.kind === 'rod') { add(new THREE.CylinderGeometry(0.022, 0.022, 0.6, 8), 0x4a4f2a, [0, 0.022, 0], [Math.PI / 2, 0, 0]); h = 0.045; }
  else if (t.kind === 'discs') { for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.105, 0.105, 0.018, 14), [0xf2c12e, 0xe0482f, 0x3f8fd9][i], [0, 0.01 + i * 0.019, 0]); h = 0.06; }
  else { add(new THREE.BoxGeometry(0.1, 0.05, 0.08), 0x6a5a48, [0, 0.025, 0]); h = 0.05; }
  return { g, h, flat };
}
export function packLoad(bike, list) {
  const u = bike.userData;
  for (const o of u.load ?? []) { o.parent?.remove(o); o.traverse(q => q.geometry?.dispose()); }
  u.load = [];
  if (u.layer && u.layer.at !== 'bars') list = [{ kind: 'cloth', at: u.layer.at, part: u.layer }, ...(list ?? [])];   // your hoodie, under whatever else is on there
  if (!list?.length) return;
  for (const [at, deck] of Object.entries(u.decks ?? {})) {
    const on = list.filter(t => t.at === at);
    if (!on.length) continue;
    const pile = new THREE.Group();
    pile.position.copy(deck.at);
    deck.parent.add(pile);
    u.load.push(pile);
    // Four spots across the deck; each thing goes on the lowest, flat things (frames, wheels) across the middle, over everything.
    // A deck narrower than a box takes them in single file, sitting on its rails.
    const spots = deck.narrow ? [-1, 1].map(z => ({ x: 0, z: z * deck.l / 4, y: deck.walls })) : [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ x: x * deck.w / 4, z: z * deck.l / 4, y: 0 }));
    if (u.layer?.at === at) {                                    // your layer lies across the bottom, as big as there is room for
      const t = thingMesh(on.shift());
      t.g.scale.setScalar(Math.min(1.1, deck.w / 0.27, deck.l / 0.22));
      pile.add(t.g);
      for (const s of spots) s.y = t.h;
    }
    const things = on.map(q => ({ ...thingMesh(q), long: q.kind === 'skis' ? q.long * 0.94 : q.kind === 'board' ? 0.7 : 0 })).sort((a, b) => a.flat - b.flat || b.long - a.long);
    for (const t of things) {
      if (t.long && deck.walls > 0.2) { t.g.rotation.x = 0.14 - Math.PI / 2; t.g.position.set(t.long > 1 ? -0.09 : 0.1, t.long * 0.47, -deck.l / 2 + (t.long > 1 ? 0.12 : 0.08)); }   // skis and a board stand in a deep basket, at the back
      else if (t.long > 1) { const y = Math.max(...spots.map(s => s.y), deck.walls, deck.clear ?? 0); t.g.rotation.y = Math.PI; t.g.position.set(0, y, deck.l / 2 - t.long / 2 + 0.02); spots.forEach(s => { s.y = y + t.h; }); }   // skis hang off the tail of a flat one, clear of the wheel in front
      else if (t.flat) { const y = Math.max(...spots.map(s => s.y), deck.walls * 0.6); t.g.position.set(0, y, 0); spots.forEach(s => { s.y = y + t.h; }); }
      else { const s = spots.reduce((a, b) => (b.y < a.y ? b : a)); t.g.position.set(s.x, s.y, s.z); t.g.rotation.y = (s.x > 0 ? 0.3 : -0.2); s.y += t.h; }
      pile.add(t.g);
    }
    const top = Math.max(...spots.map(s => s.y));
    if (top > deck.walls + 0.02) for (const z of [-deck.l / 4, deck.l / 4]) {   // a bungee over anything piled above the rails
      const m = new THREE.Mesh(new THREE.TorusGeometry(deck.w / 2 + 0.01, 0.006, 4, 16, Math.PI), lmat(0x1d1d1f));
      m.scale.y = top / (deck.w / 2 + 0.01); m.position.set(0, 0, z); pile.add(m);
    }
  }
  const back = list.filter(t => t.at === 'back');
  if (back.length && u.body) {                                   // the backpack, sized by what is in it, with a frame strapped across
    const L = u.L, k = u.k ?? 1, hip = V(L.hip), neck = V(L.shoulder).setX(0), spine = neck.clone().sub(hip).normalize(), out = v(0, spine.z, -spine.y);
    const fill = back.reduce((n, t) => n + (t.size || 0.4), 0), d = Math.min(0.2, 0.08 + 0.04 * fill) * k;
    const pack = new THREE.Group();
    pack.position.copy(hip).addScaledVector(spine, 0.3 * k).addScaledVector(out, 0.125 * k + d / 2);
    pack.quaternion.setFromUnitVectors(v(0, 1, 0), spine);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.28 * k, 0.36 * k, d), lmat(0x3b4a5a)); m.castShadow = true; pack.add(m);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.29 * k, 0.06 * k, d + 0.01), lmat(0x26303a)); lid.position.y = 0.17 * k; pack.add(lid);
    const frame = back.find(t => t.part?.slot === 'frame');
    if (frame) { const f = thingMesh(frame); f.g.rotation.x = Math.PI / 2; f.g.position.set(0, 0.05, -d / 2 - 0.04); pack.add(f.g); }
    u.body.add(pack);
    u.load.push(pack);
    if (u.torso) u.torso.push(pack);                             // hidden with the torso in first person
  }
}

// The trailer where b.towed has it, whatever the bike over the hitch is doing: level from side to side on two wheels, leaning with the bike on one. With nothing towed it stands straight behind.
const HAUL = new THREE.Quaternion(), HAUL_E = new THREE.Euler(0, 0, 0, 'YXZ');
function haul(o, bike, b, dt) {
  const t = b.towed;
  if (t) o.quaternion.copy(bike.quaternion).invert().multiply(HAUL.setFromEuler(HAUL_E.set(t.tip, t.a, o.userData.single ? b.lean || 0 : 0)));
  else o.quaternion.identity();
  const v0 = b.vx * Math.sin(b.heading) + b.vz * Math.cos(b.heading);
  for (const w of o.userData.wheels) w.o.rotation.x += v0 * dt / w.r;
}
const MIDDLE = new THREE.Vector3(), TAIL = new THREE.Quaternion(), UPWARD = new THREE.Vector3(0, 1, 0);
// A point straight down from your eyes, x to the left, in the bike's space: out of the picture in first person however far the bike is tipped up and whichever way you look, for the
// gaze never goes lower than FP (riding.js chase), and goes round with a flip. Returns 0 to 1: how much the upper arms have to come from there too, as their own end would be
// seen: with the front wheel up (from about 23 to 43 degrees) or looking well round to a side (u.looks, set by chase).
const under = new THREE.Vector3(), LEVEL = new THREE.Quaternion(), TILT = new THREE.Euler();
function underEyes(bike, b, x) {
  const u = bike.userData, tilt = u.tilted ?? bike.rotation, rx = tilt.x + (b.flipOver || 0), looks = (u.looks || 0) - (b.flip || 0);   // (riding fakie you look over the back wheel)
  const up = Math.max(0, Math.min(1, Math.max((-rx - 0.4) / 0.35, (Math.acos(Math.cos(looks)) - 0.5) / 0.4)));
  under.set(x, -0.6, 0).multiplyScalar(u.k).applyQuaternion(LEVEL.setFromEuler(TILT.set(rx, 0, tilt.z, 'YXZ')).invert()).add(MIDDLE.copy(u.eye.position).applyMatrix4(u.body.matrix));
  return up * up * (3 - 2 * up);
}

export function poseBike(bike, b, pedalling, dt) {
  const u = bike.userData, L = u.L;
  if (u.held) { for (const [o, q] of u.held) o.quaternion.copy(q); u.held = null; }   // out of a tailwhip's turn (below)
  // A barspin or a tailwhip part way round (b.twirl, b.twirlAt 0 to 1): how far the bars, or the bike under the rider, have turned.
  const round = b.twirl ? 2 * Math.PI * b.twirlWay * b.twirlAt * b.twirlAt * (3 - 2 * b.twirlAt) : 0, bars = b.twirl === 'bar' ? round : 0, tail = b.twirl === 'tail' ? round : 0;
  // The kickstand: down while the bike is parked on it (b.onStand), folded back along the chain stay otherwise.
  for (const pv of u.kick || []) {
    if (b.onStand) pv.rotation.set(0.08, 0, u.kickMount === 'double' ? pv.userData.s * 0.22 : 0.3);
    else pv.rotation.set(Math.PI / 2 + 0.15, 0, 0);
  }
  if (u.perchG) u.perchG.position.copy(u.seatDir).multiplyScalar(-u.falls * (b.seatDown || 0));   // a dropper post, down
  // A wheelie tips the bike back about the rear tyre's contact patch, not its middle; a stoppie
  // tips it forward about the front tyre's.
  const tip = b.wheelie - (b.nose || 0), pz = tip >= 0 ? L.rear[2] : L.front[2];
  const back = pz * (1 - Math.cos(tip));
  const face = b.heading + (b.flip || 0);            // riding fakie the bike points back the way it came (physics.js)
  bike.position.set(b.x + Math.sin(face) * back, b.y + (b.bob || 0) - pz * Math.sin(tip), b.z + Math.cos(face) * back);   // bob, nod: the bike on its tyres (tyrespring.js)
  // Out of the saddle and pedalling, the bike rocks from side to side under the rider with each stroke.
  u.stand += (b.stand - u.stand) * Math.min(1, dt * 10);
  const vf = b.vx * Math.sin(face) + b.vz * Math.cos(face);
  // Backing up, the rider slides off the saddle, puts both feet down and waddles: one full
  // left-right pair of steps every 0.7 m, the bike and body swaying with them.
  // Turned round on the spot with the feet down (b.shuffle) it is the same little steps: a planted foot used to skate round with the bike.
  const aboutK = b.foot && !b.backing ? Math.abs(b.shuffle || 0) : 0, steps = b.backing || aboutK > 0.25;
  u.waddle = (u.waddle || 0) + ((steps ? 1 : 0) - (u.waddle || 0)) * Math.min(1, dt * 8);
  u.step = (u.step || 0) + (b.backing ? Math.abs(vf) : steps ? aboutK * 0.45 : 0) * dt / 0.7 * Math.PI * 2;
  const sway = Math.sin(u.step) * u.waddle;
  // Stopped, one foot comes off its pedal onto the ground (b.foot: -1 left, 1 right; the bike's right is its -x side),
  // and the rider slides forward off the saddle onto the top tube, the bike leaning a little towards that foot.
  u.footK = (u.footK || 0) + ((b.foot && !steps ? 1 : 0) - (u.footK || 0)) * Math.min(1, dt * 7);
  if (b.foot) u.footX = -b.foot;
  u.offK = (u.offK || 0) + ((b.footOut ? 1 : 0) - (u.offK || 0)) * Math.min(1, dt * 12);   // a foot kicked out in the air
  const rock = (pedalling && !b.walking ? 0.075 * u.stand * Math.sin(b.crank) : 0) + 0.035 * sway;
  const turned = b.flip ? Math.cos(b.flip) : 1;      // turned round, the slope and the lean are the other way about to the bike
  bike.rotation.set(-(b.pitch + (b.nod || 0)) * turned - tip, face, (b.lean + (b.table || 0)) * turned + rock, 'YXZ');   // table: laid over in a tabletop
  if (b.flipOver) {                                      // a flip turns about the bike and rider's middle, not the tyres
    bike.position.add(MIDDLE.set(0, FLIP_MIDDLE, 0).applyEuler(bike.rotation));
    bike.rotation.x -= b.flipOver;
    bike.position.sub(MIDDLE.set(0, FLIP_MIDDLE, 0).applyEuler(bike.rotation));
  }

  if (b.hung) bike.quaternion.premultiply(b.hung);       // under the paraglider, going over in a roll or a loop (paraglide.js), turned about your feet, as the wing's path is

  u.carryK = (u.carryK || 0) + ((b.carry ? 1 : 0) - (u.carryK || 0)) * Math.min(1, dt * 6);   // up on the shoulder, 0 to 1
  const rolling = 1 - u.carryK;                 // a carried bike's wheels stop turning
  u.spinF += vf * dt / L.Rf * rolling;
  if (!b.skid) u.spinR += vf * dt / L.R * rolling;   // a skidding rear wheel is locked
  if (u.hauls) haul(u.hauls, bike, b, dt);
  u.frontWheel.rotation.x = u.spinF;
  u.rearWheel.rotation.x = u.spinR;
  turnBars(u, -b.steer + bars - tail);                  // (in a tailwhip the bars and fork stay with the rider)
  u.tilted = tail ? bike.rotation.clone() : null;        // as the rider still is (underEyes)
  if (tail) {                                            // and the rest of the bike goes round the head tube
    const head = MIDDLE.set(0, 0, L.pivotZ), at = head.clone().applyEuler(bike.rotation).add(bike.position);
    bike.quaternion.multiply(TAIL.setFromAxisAngle(UPWARD, tail));
    bike.position.copy(at).sub(head.set(0, 0, L.pivotZ).applyQuaternion(bike.quaternion));
  }
  // Poses in the air (b.pose, physics.js): each eases in and out. offHands: the hands off the bars, by a barspin too. offFeet: both feet up, clear of the frame going round.
  const ease = (k, on, rate = 11) => u[k] = (u[k] || 0) + ((on ? 1 : 0) - (u[k] || 0)) * Math.min(1, dt * rate);
  const free = ease('freeK', b.pose === 'No-hander!'), fly = ease('flyK', b.pose === 'Superman!'), can = ease('canK', b.pose === 'Can-can!');
  if (b.pose === 'Can-can!') u.canWay = -b.poseWay;       // the bike's right is its -x side
  const near = Math.min(b.twirlAt || 0, 1 - (b.twirlAt || 0)), offHands = Math.max(free, bars ? Math.min(1, near * 7) : 0), offFeet = tail ? Math.min(1, near * 7) : 0;
  // Cranks turn with the physics while pedalling; coasting, they settle level, the ready position.
  u.level += ((pedalling ? 0 : 1) - u.level) * Math.min(1, dt * 6);
  const flat = Math.round((b.crank - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2, crankAngle = b.crank + (flat - b.crank) * u.level;
  u.crank.rotation.x = crankAngle;

  // The rider moves on the bike. The body follows the ground more smoothly than the bike does (the
  // legs soak up the lumps, fully when standing or coasting, a little when seated and pedalling);
  // it shifts forward on climbs and back on descents, tucks in the air, turns into corners and
  // stays upright while the bike rocks.
  const rideY = b.y + (b.bob || 0);
  u.floatY = u.floatY === undefined ? rideY : u.floatY + (rideY - u.floatY) * Math.min(1, dt * 9);
  if (Math.abs(u.floatY - rideY) > 1) u.floatY = rideY;      // a teleport, not a bump
  const legs = 0.3 + 0.7 * Math.max(u.stand, u.level);
  const soak = Math.max(-0.11, Math.min(0.13, u.floatY - rideY)) * legs;
  const up = 0.11 * u.stand + soak - (b.grounded ? 0 : 0.05) - 0.1 * u.waddle - 0.06 * u.footK - 0.1 * Math.abs(Math.sin((b.flipOver || 0) / 2)) + 0.16 * fly + 0.1 * free + 0.12 * offFeet;   // tucked in a flip
  const fwd = 0.1 * u.stand + Math.max(-0.1, Math.min(0.08, b.pitch * 0.35)) + 0.12 * u.waddle + 0.09 * u.footK - 0.16 * fly - 0.2 * Math.min(0.5, b.nose || 0);   // up on the front wheel, the hips hang back
  const side = 0.05 * sway + 0.05 * (u.footX || 0) * u.footK;   // the waddle shifts the rider's weight from foot to foot
  if (u.body) {
    u.body.position.set(side, up, fwd);
    const aside = b.drift || 0;                            // a skid that stops crossed up: the chest comes back in line over a moment, not in one frame
    u.aside = Math.abs(aside) >= Math.abs(u.aside || 0) ? aside : u.aside + (aside - u.aside) * Math.min(1, dt * 9);
    // At a crawl a rider keeps the body upright and leans the bike under it; at speed body and bike lean together.
    u.body.rotation.set(0, -b.steer * 0.5 - u.aside * 0.6, -rock * 0.8 - b.lean * 0.6 * Math.max(0, 1 - Math.abs(vf) / 5, 0.5 * (1 - Math.abs(b.lean) / 0.35)));   // and in a gentle weave the bike moves under a quiet upper body   // in a skid the hips are thrown out and the chest faces the way the bike is going
    u.body.updateMatrix();
  }
  // Limbs join the body where it actually is: its turn and counter-roll swing the shoulders several cm
  // when standing, so the joints go through the body's whole transform, not just its shift.
  const onBody = (x, y, z) => v(x, y, z).applyMatrix4(u.body.matrix);   // limbs exist only with a body

  const cs = Math.cos(b.steer), sn = Math.sin(b.steer);
  u.flick ??= [0, 0];
  if (u.cog !== undefined && b.cog !== u.cog) u.flick[0] = 0.25;
  if (u.ring !== undefined && b.ring !== u.ring) u.flick[1] = 0.25;
  u.cog = b.cog; u.ring = b.ring;
  // Down tube shifters: a hand comes off the bar, down to the lever, and back, three quarters of a second.
  u.dip ??= [0, 0];
  for (const i of [0, 1]) { if (u.flick[i] === 0.25 && u.onTube?.[i] && b.grounded) u.dip[i] = u.dip[i] ? 0.55 : 0.75; else u.dip[i] = Math.max(0, u.dip[i] - dt); }
  u.flick[0] -= dt; u.flick[1] -= dt;
  const joints = [];                            // where each limb's joints went, for the carry (below) to start from
  [-1, 1].forEach((s, i) => {
    // The heel lifts as the foot comes up behind and is nearly level going down in front; coasting, the foot is level (radians, a guess by eye).
    const heel = u.limbs ? (1 - u.level) * (0.13 - 0.2 * Math.min(0.45, s * Math.sin(crankAngle))) : 0;
    u.pedals[i].rotation.x = heel - crankAngle; // the pedals stay under the foot
    if (!u.limbs) return;
    const limb = u.limbs[i];

    // Leg: two bones from hip to pedal, knee bent forward.
    const TH = THIGH * u.k, SH = SHIN * u.k, hip = onBody(s * 0.09 * u.k, L.hip[1], L.hip[2]);
    const back = u.setback * u.k, foot = v(u.pedals[i].position.x, L.bb[1] + s * CRANK * Math.cos(crankAngle) + 0.05 * Math.cos(heel) + back * Math.sin(heel), L.bb[2] + s * CRANK * Math.sin(crankAngle) + 0.05 * Math.sin(heel) - back * Math.cos(heel));    // the ankle: so far behind the axle
    if (u.waddle > 0.001) {                    // off the pedal and onto the ground: planted feet slide forward under the bike, then lift and swing back
      const p = u.step + (s > 0 ? Math.PI : 0);
      foot.lerp(v(s * 0.25, 0.04 + 0.08 * Math.max(0, Math.sin(p)), L.bb[2] + 0.12 + 0.17 * Math.cos(p)), u.waddle);
    }
    if (u.footK > 0.001 && s === u.footX) foot.lerp(v(s * 0.34, 0.06, L.bb[2] + 0.14), u.footK);
    if (fly > 0.001) foot.lerp(onBody(s * 0.15, L.hip[1] - 0.02, L.hip[2] - 0.78 * u.k), fly);              // a superman: both legs straight out behind
    if (can > 0.001 && s === u.canWay) foot.lerp(v(-s * 0.42, L.hip[1] - 0.12, L.bb[2] + 0.42), can);         // a can-can: one leg over the top tube to the other side
    if (offFeet > 0.001) foot.lerp(onBody(s * 0.2, L.hip[1] - 0.42, L.hip[2] + 0.2), offFeet);                // a tailwhip: knees up, the frame goes by underneath
    if (u.offK > 0.001 && s === 1 && (b.pose || 'Foot off!') === 'Foot off!' && fly + free + can < 0.1) foot.lerp(v(s * 0.55, L.bb[1] + 0.12, L.bb[2] + 0.22), u.offK);   // foot off: the leg out to the side   // the foot planted beside the bike
    // A saddle set higher than the legs reach: the hip rocks down towards the low pedal, as a rider's does.
    const over = hip.distanceTo(foot) - (TH + SH - 0.002);
    if (over > 0) hip.lerp(foot, over / hip.distanceTo(foot));
    const knee = kneeOf(hip, foot, u.k);
    bone(limb.thigh, hip, knee);
    bone(limb.shin, knee, foot);
    limb.knee.position.copy(knee);
    const lifted = Math.max(u.waddle, fly, can, offFeet, u.offK, s === u.footX ? u.footK : 0), tip = heel * Math.max(0, 1 - (lifted || 0));       // off the pedal it is level again
    limb.shoe.rotation.x = tip; limb.shoe.position.set(foot.x, foot.y - 0.05 * Math.cos(tip) - 0.04 * Math.sin(tip), foot.z + 0.04 * Math.cos(tip) - 0.05 * Math.sin(tip));   // the shoe's origin is its sole

    // Arm: shoulder to the grip, which swings with the bars.
    const hoods = L.bar.gripFrom === 1 ? 0.016 : 0, gy = L.hand[1] + 0.03 - hoods, gx = s * (L.hand[0] - 0.02), gz = L.hand[2] + hoods * 0.6 - L.pivotZ;      // on a drop bar the palm is down on the hood (roadLever's place); drawn only, L.hand and the lean stay
    const grip = u.rod ? v(gx, gy, gz).applyMatrix4(u.steer.matrix) : v(gx * cs - gz * sn, gy, L.pivotZ + gx * sn + gz * cs);
    const shoulder = onBody(s * L.shoulder[0], L.shoulder[1], L.shoulder[2]);
    // A sip, a drag or a bite on the way (b.smoke: { lift, what, id, left }, main.js): the left hand comes off the bar for it, down to the
    // stem bag or a pocket and up to the mouth (handheld.js makeSide). A lit smoke rides between its fingers on the bar.
    const off = i === 0 || !u.mouth || !limb.hand.visible || u.carryK > 0.3, side = off ? (i && u.side) || null : b.smoke ? u.side ??= makeSide(bike) : u.side;
    let S = null, raise = 0;
    if (side && off) side.held.clear();
    else if (side) {
      const has = b.smoke?.what ?? side.held.what, bagged = b.bagCan && u.stemCan && (has === 'beer' || has === 'coffee');
      const pocket = bagged ? bike.worldToLocal(u.stemCan.getWorldPosition(v(0, 0, 0))).add(v(0, 0.05, -0.02)) : onBody(0.17 * u.k, L.shoulder[1] - 0.3 * u.k, L.shoulder[2] - 0.02 * u.k);
      S = side.step(b.smoke || null, dt, { s, k: u.k, shoulder, rest: grip.clone().add(v(-0.01, 0.03, -0.045)), pocket, mouth: onBody(...u.mouth.toArray()), lift: b.smoke?.lift || 0, upper: 0.3 * u.k, fore: 0.32 * u.k, away: [0.35, 0.35, 1] });
      raise = S?.raise ?? 0;
    }
    // Hello to you in passing (b.wave, 0 to 1): the left hand up beside the head, and back to the bar.
    const wave = i === 1 && !S && u.body ? b.wave || 0 : 0, t = 0.75 - (u.dip[i] || 0.75), dip = u.dip[i] && !raise && !wave ? soft01(Math.min(1, t / 0.2)) * soft01(Math.min(1, u.dip[i] / 0.25)) : 0;
    const hand = wave > 0 ? grip.clone().lerp(onBody(L.shoulder[0] + (0.2 + 0.07 * Math.sin((b.waveT || 0) * 12)) * u.k, L.shoulder[1] + 0.34 * u.k, L.shoulder[2] + 0.12 * u.k), wave) : raise > 0 ? grip.clone().lerp(S.wrist, raise) : offHands > 0.001 ? grip.clone().lerp(onBody(s * (L.shoulder[0] + (0.42 * free + 0.12 * (1 - free)) * u.k), L.shoulder[1] + (0.24 * free - 0.12 * (1 - free)) * u.k, L.shoulder[2] + (0.05 + 0.2 * (1 - free)) * u.k), offHands) : dip > 0 ? grip.clone().lerp(u.onTube[i], dip) : grip;
    // The elbow bends out and down, more as the hand comes in to the body.
    const elbow = bend(shoulder, hand, 0.3 * u.k, 0.32 * u.k, v(s, -0.35 - 0.4 * wave, -0.2));
    if (raise > 0) elbow.lerp(S.elbow, raise);
    bone2(limb.arm, shoulder, elbow, hand);
    limb.elbow.position.copy(elbow);
    limb.hand.position.copy(hand);
    if (limb.own) {                              // your own, from your eyes (seenByYou): past the elbow it goes back and down out of the picture
      const e = u.eye.position; for (const m of limb.own.all) { m.position.set(0, 0, 0); m.quaternion.identity(); }
      const from = onBody(s * (L.shoulder[0] + 0.05), e.y - 0.5 * u.k, e.z - 0.2 * u.k), up = underEyes(bike, b, s * 0.14);
      limb.own.lay(from.lerp(under, up), elbow, hand.clone().addScaledVector(v(0, 0, 0).copy(hand).sub(elbow).normalize(), raise > 0.05 ? 0 : wave > 0.05 ? -0.052 : -0.03), v(-s, 0, 0));
    }
    if (i === 1) {
      const up = raise > 0.05;
      if (up && !limb.fist) limb.makeFist?.();
      if (limb.fist) { limb.fist.visible = up; if (up) layHand(limb.fist, S); }
      limb.hand.scale.setScalar(up ? 0.62 : 1); if (!up) limb.hand.scale.set(0.8, 1, 1.12);     // the plain fist is the wrist of the real hand
      if (u.stemCan) {                                 // the open can in the stem bag, unless it is in the hand
        const it = b.bagCan, inHand = side?.held.what === it?.what && side?.held.k > 0.05;
        u.stemCan.visible = !!it && !inHand;
        if (it && !inHand) dressProp(u.stemCan, it.what, it.id, it.left);
      }
      if (S && side.held.k > 0.9 && side.held.what === 'smoke') {        // where the smoke comes from, in the world (activities.js)
        bike.updateWorldMatrix(true, false);
        u.smokeAt = { tip: bike.localToWorld(side.held.tip()), mouth: bike.localToWorld(onBody(...u.mouth.toArray()).add(v(0, 0, 0.05))) };
      }
    }
    // Fingers: resting on the lever, pulled in with the brake (b.pull: right hand rear, left hand front, 0 to 1);
    // thumb: pushed forward for a quarter of a second at each shift (right hand rear, left hand front).
    limb.grip.position.copy(grip);
    limb.grip.visible = limb.hand.visible && !(u.carryK > 0.3) && raise < 0.05 && wave < 0.05 && offHands < 0.05 && dip < 0.05;    // off the bars when the bike is shouldered, or the hand is up
    limb.grip.rotation.y = -b.steer;
    if (limb.own) {
      const h = limb.own.hand; h.visible = !limb.grip.visible && limb.hand.visible; limb.hand.scale.copy(limb.own.size); if (limb.fist) limb.fist.visible = false;
      if (h.visible) {
        limb.hand.scale.setScalar(1e-4);
        if (S && raise > 0.05) layHand(h, S);
        else { const z = hand.clone().sub(elbow).normalize(), y = v(s * 0.25, 1, 0).lerp(v(0, 0.1, -1), wave); y.addScaledVector(z, -z.dot(y)).normalize(); layHand(h, { at: hand, x: y.clone().cross(z).multiplyScalar(-s), y, z, curl: 0.35 - 0.29 * wave }); }
      }
    }
    limb.fingers.rotation.x = 0.55 + 0.65 * (b.pull?.[i] || 0);
    const flick = Math.max(0, u.flick[i]) / 0.25;
    limb.thumb.rotation.set(0.25, s * (0.5 - 0.7 * Math.sin(flick * Math.PI)), 0);
    joints.push({ hip, knee, foot, shoulder, grip: hand });
  });
  u.joints = joints;
  if (u.carryK > 0.002) carryPose(bike, b, u, L, joints, dt);
  if (u.middle) {
    const B = u.limbs[0].seat.userData.bend; u.middle.mesh.position.set(0, 0, 0); u.middle.mesh.quaternion.identity(); underEyes(bike, b, 0);
    TAIL.copy(u.body.quaternion).multiply(B.turn);
    u.middle.lay(v(0, B.hip.y, B.hip.z).applyMatrix4(u.body.matrix), v(1, 0, 0).applyQuaternion(TAIL), v(0, 1, 0).applyQuaternion(TAIL), under, u.k);
  }
  if (tail && u.body) {                                  // the rider hangs off the bike, so is turned back by as much as it has gone round
    TAIL.setFromAxisAngle(UPWARD, -tail); u.held = [];
    const parts = [u.body, ...u.limbs.flatMap(l => [...l.thigh, ...l.shin, ...l.arm, l.elbow, l.knee, l.hand, l.grip, l.shoe, ...(l.own?.all ?? [])]), ...(u.middle ? [u.middle.mesh] : [])];
    for (const o of parts) {
      u.held.push([o, o.quaternion.clone()]);
      o.position.z -= L.pivotZ; o.position.applyQuaternion(TAIL); o.position.z += L.pivotZ;
      o.quaternion.premultiply(TAIL);
    }
    u.body.updateMatrix();
  }
}

const soft01 = k => k * k * (3 - 2 * k);
// Leg: two bones from hip to foot, the knee bent forward, in the plane of the hip and foot.
// k is the rider's size (apparel.js riderScale).
function kneeOf(hip, foot, k = 1) {
  const TH = THIGH * k, SH = SHIN * k, dy = foot.y - hip.y, dz = foot.z - hip.z, reach = Math.hypot(dy, dz) || 1e-6;
  const d = Math.min(reach, TH + SH - 0.001);
  const along = (TH * TH + d * d - SH * SH) / (2 * d);
  const out = Math.sqrt(Math.max(0, TH * TH - along * along));
  const uy = dy / reach, uz = dz / reach;
  return v((hip.x + foot.x) / 2, hip.y + uy * along + uz * out, hip.z + uz * along - uy * out);
}

// Carrying the bike on the shoulder, the cyclocross way: the rider walks upright on the ground, the top tube on
// the right shoulder just ahead of the seat tube, the bike a little nose down with its wheels tipped out, the right
// arm forward to the near grip and the left swinging. Everything is placed in the rider's frame (standing on the
// ground where the physics point is, facing the bike's heading), then blended from the riding pose by u.carryK
// (about a sixth of a second each way) and put back into the bike's frame, since the rider's meshes hang off it.
const M = { ride: new THREE.Matrix4(), rider: new THREE.Matrix4(), carry: new THREE.Matrix4(), body: new THREE.Matrix4(), inv: new THREE.Matrix4(), t: new THREE.Matrix4() };
const Q = [new THREE.Quaternion(), new THREE.Quaternion()], P = [new THREE.Vector3(), new THREE.Vector3()], S = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
const HIP_Y = 0.94;                             // hip height standing, legs nearly straight
function blend(a, b, k, out) {
  a.decompose(P[0], Q[0], S); b.decompose(P[1], Q[1], S);
  return out.compose(P[0].lerp(P[1], k), Q[0].slerp(Q[1], k), ONE);
}
function carryPose(bike, b, u, L, joints, dt) {
  const k = u.carryK * u.carryK * (3 - 2 * u.carryK);     // eased
  const speed = Math.hypot(b.vx, b.vz), moving = Math.min(1, speed / 0.5);
  u.walk = (u.walk || 0) + speed * dt / 1.4 * Math.PI * 2;   // a stride is 0.7 m, so a left-right pair is 1.4
  bike.updateMatrix();
  M.ride.copy(bike.matrix);
  M.rider.compose(P[0].set(b.x, b.y, b.z), Q[0].setFromEuler(new THREE.Euler(0, b.heading, 0)), ONE);
  // The bike in the rider's frame (+x is the rider's left): a point on the top tube 40% of the way from the seat
  // cluster to the head tube sits on top of the right shoulder.
  const tt = V(L.cluster).lerp(V(L.headTop), 0.4), spine = V(L.shoulder).setX(0).sub(V(L.hip));
  const shoulderTop = HIP_Y * u.k + spine.length() + 0.12 * u.k;
  M.carry.makeTranslation(-0.12, shoulderTop, 0.03)
    .multiply(M.t.makeRotationFromEuler(new THREE.Euler(0.12, 0, -0.16, 'YXZ')))      // nose down a touch, the wheels tipped out
    .multiply(M.t.makeTranslation(-tt.x, -tt.y, -tt.z));
  const carryBike = M.rider.clone().multiply(M.carry);
  blend(M.ride, carryBike, k, M.t).decompose(bike.position, bike.quaternion, bike.scale);
  bike.updateMatrix();
  M.inv.copy(bike.matrix).invert();
  turnBars(u, u.turned * (1 - k));                // the bars come straight
  if (!u.body) return;

  // The body stands up straight (leaning in a little when walking uphill), hips over the feet.
  const lean = -Math.atan2(spine.z, spine.y) + 0.05 + Math.max(0, Math.min(0.2, b.pitch * 0.5));
  M.body.makeTranslation(0, HIP_Y * u.k - 0.015 * moving * Math.abs(Math.sin(u.walk)), 0)
    .multiply(M.t.makeRotationX(lean)).multiply(new THREE.Matrix4().makeTranslation(-L.hip[0], -L.hip[1], -L.hip[2]));
  const bodyWorld = M.rider.clone().multiply(M.body);
  u.body.updateMatrix();
  blend(M.ride.clone().multiply(u.body.matrix), bodyWorld, k, M.t);
  M.inv.clone().multiply(M.t).decompose(u.body.position, u.body.quaternion, u.body.scale);
  u.body.updateMatrix();

  // A point in the rider's frame, blended from where the riding pose put it (in the bike's frame), back into the bike's frame.
  const place = (rideLocal, riderPt) => rideLocal.clone().applyMatrix4(M.ride).lerp(riderPt.applyMatrix4(M.rider), k).applyMatrix4(M.inv);
  const onStand = (x, y, z) => v(x, y, z).applyMatrix4(M.body);
  const nearGrip = v(L.hand[0] - 0.02, L.hand[1] + 0.03, L.hand[2]).applyMatrix4(M.carry);   // the bike's left grip, in the rider's frame
  [-1, 1].forEach((s, i) => {
    const limb = u.limbs[i], j = joints[i], p = u.walk + (s > 0 ? Math.PI : 0);
    const hipR = onStand(s * 0.09 * u.k, L.hip[1], L.hip[2]);
    // Walking: each foot pushes back along the ground, then lifts and swings forward.
    const footR = v(s * 0.11, 0.06 + 0.09 * Math.max(0, Math.cos(p)) * moving, hipR.z + 0.24 * Math.sin(p) * moving);
    const kneeR = kneeOf(hipR, footR, u.k);
    const shoulderR = onStand(s * L.shoulder[0], L.shoulder[1], L.shoulder[2]);
    let handR;
    if (s < 0) {                                 // the right hand holds the bike's near grip, as far as the arm reaches
      const to = nearGrip.clone().sub(shoulderR), d = to.length();
      handR = shoulderR.clone().addScaledVector(to, Math.min(1, 0.62 * u.k / d));
    } else handR = shoulderR.clone().add(v(0.05, -0.56 * u.k, 0.13 * Math.sin(p + Math.PI) * moving));   // the left arm swings against the left leg
    const hip = place(j.hip, hipR), knee = place(j.knee, kneeR), foot = place(j.foot, footR), shoulder = place(j.shoulder, shoulderR), hand = place(j.grip, handR);
    bone(limb.thigh, hip, knee);
    bone(limb.shin, knee, foot);
    limb.knee.position.copy(knee);
    limb.shoe.position.set(foot.x, foot.y - 0.05, foot.z + 0.04);
    const elbow = bend(shoulder, hand, 0.31 * u.k, 0.34 * u.k, v(s * 0.5, -0.4, -0.6).applyAxisAngle(v(0, 1, 0), b.heading).applyQuaternion(bike.quaternion.clone().invert()));
    bone2(limb.arm, shoulder, elbow, hand);
    limb.elbow.position.copy(elbow);
    limb.hand.position.copy(hand);
  });
}

// The rider thrown off in a crash (ragdoll.js): the same figure in the same clothes as on the bike (riderMesh.js), stood up
// straight and then placed every frame from the crash's points. The bike itself is moved with bikeFrame().
// Both hands off the bars and round something to shoot with (mounted.js), laid on top of the pose just drawn. H: mounted.js's hold, null to let go of it.
export function holdOnBike(bike, H) {
  const u = bike.userData; if (!u.limbs || !u.joints?.length) return;
  bike.updateMatrixWorld(true);
  const dir = H && v(...H.dir).transformDirection(bike.matrixWorld.clone().invert());
  u.limbs.forEach((l, i) => {
    const s = i ? 1 : -1, show = !H?.first; for (const m of [...l.arm, l.elbow, l.hand]) if (u.heldBefore || H) m.visible = show;
    if (l.own && (u.heldBefore || H)) for (const m of l.own.all) m.visible = !H;
    if (!H) return; l.grip.visible = false; if (l.fist) l.fist.visible = false; if (l.own?.hand) l.own.hand.visible = false;
    const { shoulder, grip } = u.joints[i], hand = grip.clone().lerp(bike.worldToLocal(v(...H.hands[i])), H.k).sub(shoulder).clampLength(0, 0.61 * u.k).add(shoulder), elbow = bend(shoulder, hand, 0.3 * u.k, 0.32 * u.k, v(s * 0.6, -1, 0).addScaledVector(dir, -0.2));
    bone2(l.arm, shoulder, elbow, hand); l.elbow.position.copy(elbow); l.hand.position.copy(hand); l.hand.quaternion.setFromUnitVectors(v(0, 0, 1), hand.clone().sub(elbow).normalize());
  });
  u.heldBefore = !!H;
}
export function buildRagdoll(who = null) {
  const g = new THREE.Group(), k = riderScale(who?.look?.height), high = 0.48 * k;
  const r = dressRider(g, { hip: [0, 0, 0], shoulder: [0.19 * k, high, 0] }, who, null, k);
  // The head turns by itself, about the foot of the neck.
  const head = new THREE.Group(), [, headM] = r.hide;
  head.position.set(0, high, 0);
  for (const m of r.hide) { m.position.y -= high; head.add(m); }
  r.body.add(head);
  for (const L of r.limbs) L.grip.visible = false;
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  g.userData = { ...r, k, high, head, nod: headM.position.clone().normalize() };
  return g;
}

// Its right forearm and hand put out of sight, for a plaster cast to be drawn there instead (createArm in second/props.js, `other`).
export function plastered(g) { const [right] = g.userData.limbs; right.hand.visible = false; for (const m of right.arm) if (m.userData.t[1] > 0.5) m.visible = false; }

// A round back: the trunk's middle pushed out behind the straight line from hips to neck by `out` metres, the two ends where they were. The body is one
// stiff shape otherwise. Its shapes are copied the first time, so nobody else's back goes with it.
export function roundBack(g, out) {
  const P = g.userData; if (!P.bent && Math.abs(out) < 0.002) return;
  P.bent ??= { by: 0, on: P.body.children.filter(m => m.isMesh).map(m => { m.geometry = m.geometry.clone(); return { m, p: m.geometry.attributes.position.array.slice(), n: m.geometry.attributes.normal.array.slice() }; }) };
  if (Math.abs(P.bent.by - out) < 0.0005) return;
  P.bent.by = out;
  for (const { m, p, n } of P.bent.on) {
    const q = m.geometry.attributes.position, r = m.geometry.attributes.normal;
    for (let i = 0; i < p.length; i += 3) {
      const t = Math.min(1, Math.max(0, p[i + 1] / P.high)), slope = -4 * out * (1 - 2 * t) / P.high, ny = n[i + 1] - slope * n[i + 2], d = Math.hypot(n[i], ny, n[i + 2]) || 1;
      q.array[i + 2] = p[i + 2] - 4 * out * t * (1 - t); r.array[i] = n[i] / d; r.array[i + 1] = ny / d; r.array[i + 2] = n[i + 2] / d;
    }
    q.needsUpdate = r.needsUpdate = true;
  }
}

// at(name) gives a joint's world position as [x, y, z].
// soles, if given: for a side ('L', 'R') which way the shoe points and which way its sole's up is, for a foot stood on something.
export function poseRagdoll(g, at, soles) {
  const P = g.userData, p = name => V(at(name));
  const pelvis = p('pelvis'), neck = p('neck');
  // The chest's axes: up the spine, across the shoulders (to the left), and forward out of the chest.
  const up = neck.clone().sub(pelvis).normalize();
  const left = p('shoulderL').sub(p('shoulderR'));
  left.addScaledVector(up, -left.dot(up)).normalize();
  const fwd = left.clone().cross(up);
  P.body.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(left, up, fwd));
  P.body.position.copy(neck).addScaledVector(up, -P.high); P.body.updateMatrix();
  P.head.quaternion.setFromUnitVectors(P.nod, p('head').sub(neck).normalize().applyQuaternion(P.body.quaternion.clone().invert()));
  ['R', 'L'].forEach((k, i) => {
    const s = P.limbs[i], sh = p('shoulder' + k), el = p('elbow' + k), hand = p('hand' + k), hip = p('hip' + k), knee = p('knee' + k), foot = p('foot' + k);
    bone2(s.arm, sh, el, hand); s.elbow.position.copy(el); s.hand.position.copy(hand);
    s.hand.quaternion.setFromUnitVectors(v(0, 0, 1), hand.clone().sub(el).normalize());
    bone(s.thigh, hip, knee); bone(s.shin, knee, foot); s.knee.position.copy(knee);
    // The shoe points the way the knee does, square to the shin.
    const shin = knee.clone().sub(foot).normalize(), toe = knee.clone().sub(hip);
    toe.addScaledVector(shin, -toe.dot(shin));
    if (toe.lengthSq() < 1e-6) toe.copy(fwd);
    toe.normalize();
    if (soles) { shin.copy(soles[k].up); toe.copy(soles[k].toe); }
    s.shoe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(shin.clone().cross(toe), shin, toe));
    s.shoe.position.copy(foot).addScaledVector(toe, 0.04).addScaledVector(shin, -0.05);
  });
}
