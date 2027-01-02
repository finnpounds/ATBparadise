// Skiing, as drawn: the skier (you, in your own clothes, put together as the thrown rider is, bikeMesh.js buildRagdoll), skis that bend, boots and poles, the snow
// they throw, the tracks they leave, and the runs' corduroy and bamboo. What the body does comes from ski.js's numbers every frame; nothing here changes how it
// skis. All the poses are guesses from how people stand on skis, looked at in stills and not yet by Finn.
import { armsRound } from './mountarms.js';
import { shown, shownBody } from './showing.js';
import { createSideHand } from './sidehand.js';
import { spotOn } from './pistes.js';
import { spotOnLine } from './powder.js';
import { rises } from './snowpark.js';
import { ready } from './grind.js';
import { buildGrinds } from './grindMesh.js';
import * as THREE from 'three';
import { buildRagdoll, poseRagdoll } from './bikeMesh.js';
import { SKI, strideRate } from './ski.js';
import { bakeFlat } from './partMesh.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, UP = V(0, 1, 0);
const THIGH = 0.44, SHIN = 0.47, UPPER = 0.31, FORE = 0.34, SPINE = 0.48;   // m, as the thrown rider's
const ANKLE = 0.145;                                                        // the ankle over the snow: ski, plate and boot sole
// Skating, off film of cross-country skaters planting both poles on every stride (docs/skiing.md, "A real skating push"). A foot's round is two strides: set down at 0, on the snow till LEAVES,
// then in the air and back beside the other. ARMS: both through one stride, in degrees: [part of the stride, how far the upper arm is ahead of hanging straight down, how bent the elbow is,
// how far out to the side]. One swing round the shoulder with no stops in it: in front and bent as the poles go in, pulled down past the hips, long behind, and swung low and loose to the front.
const LEAVES = 1.1, SPLAY = 0.36, PUSHES = 0.5;                             // strides; rad a ski is turned out at most; m a ski runs out from the middle at speed
const ARMS = [[0, 29, 72, 14], [0.14, 30, 64, 12], [0.36, 6, 48, 14], [0.54, -40, 14, 15], [0.67, -62, 5, 17], [0.84, -14, 12, 12], [1, 29, 72, 14]];
// Where the hand is from the shoulder: forward, out, up.
function handAt(u) {
  let i = 1; while (ARMS[i][0] < u) i++;
  const n = ARMS.length - 1, a = ARMS[i - 1], b = ARMS[i], T = b[0] - a[0], w = (u - a[0]) / T, before = i > 1 ? ARMS[i - 2] : ARMS[n - 1], after = i < n ? ARMS[i + 1] : ARMS[1], from = i > 1 ? before[0] : before[0] - 1, to = i < n ? after[0] : after[0] + 1;
  const [x, bent, out] = [1, 2, 3].map(k => { const s = (b[k] - before[k]) / (b[0] - from) * T, e = (after[k] - a[k]) / (to - a[0]) * T; return (a[k] + w * (s + w * (3 * (b[k] - a[k]) - 2 * s - e + w * (2 * (a[k] - b[k]) + s + e)))) * Math.PI / 180; });
  return [(UPPER * Math.sin(x) + FORE * Math.sin(x + bent)) * Math.cos(out), (UPPER + 0.4 * FORE) * Math.sin(out), -(UPPER * Math.cos(x) + FORE * Math.cos(x + bent)) * Math.cos(out)];
}
// u: how far through its round a foot is (0 to 2). out: how far it runs out. Gives how far from the middle it is, forward, off the snow, and how far on its inside edge.
function strideAt(u, out) {
  if (u < LEAVES) return { out: 0.1 + out * u / LEAVES, on: 0.07 - 0.17 * ease(u / LEAVES), up: 0, edge: ease((u - 0.35) / 0.6) };   // evenly, so that it goes where it points
  const w = (u - LEAVES) / (2 - LEAVES), e = ease(w);
  return { out: 0.1 + out * (1 - e), on: -0.1 + 0.17 * e, up: 0.13 * Math.sin(Math.PI * Math.min(1, w)) ** 0.8, edge: 1 - ease(w * 2) };
}

// A ski: a strip of cross sections, wide at the tip and tail and narrow under the boot, both turned up: twin tips. `bend` presses its middle down (or its ends up).
const CUTS = [[-0.5, 0.015, 0.092], [-0.486, 0.038, 0.075], [-0.445, 0.055, 0.027], [-0.39, 0.057, 0.004], [-0.27, 0.05, 0], [0, 0.044, 0], [0.25, 0.05, 0], [0.38, 0.06, 0.004], [0.44, 0.058, 0.03], [0.485, 0.04, 0.085], [0.5, 0.015, 0.105]];
// p: a pair of skishop.js's, or null for the first: how long it is, and how wide at the tip, the waist and the tail, off its maker's sheet.
export function skiGeometry(p = null) {
  const top = p?.top ?? PAIRS[0][0], tipColor = p?.tip ?? PAIRS[0][1], long = p?.long ?? SKI.length;
  const broad = (z, w) => { if (!p) return w; const mid = p.wide[1] / 2000, end = (z < 0 ? p.wide[2] : p.wide[0]) / 2000, most = z < 0 ? 0.057 : 0.06; return Math.abs(z) > 0.43 ? end * w / most : mid + (end - mid) * (w - 0.044) / (most - 0.044); };
  const pos = [], col = [], c = new THREE.Color(), quad = (a, b, d, e, hex) => { c.set(hex); for (const p of [a, b, d, a, d, e]) { pos.push(...p); col.push(c.r, c.g, c.b); } };
  for (let i = 1; i < CUTS.length; i++) {
    const [z0, , y0] = CUTS[i - 1], [z1, , y1] = CUTS[i], w0 = broad(z0, CUTS[i - 1][1]), w1 = broad(z1, CUTS[i][1]), a = z0 * long, b = z1 * long, t = 0.018, shade = Math.abs(z0 + z1) > 0.76 ? tipColor : top;
    quad([-w0, y0 + t, a], [-w1, y1 + t, b], [w1, y1 + t, b], [w0, y0 + t, a], shade);
    quad([-w0, y0, a], [w0, y0, a], [w1, y1, b], [-w1, y1, b], 0x22262b);
    quad([w0, y0, a], [w0, y0 + t, a], [w1, y1 + t, b], [w1, y1, b], 0xb9bec4);
    quad([-w0, y0 + t, a], [-w0, y0, a], [-w1, y1, b], [-w1, y1 + t, b], 0xb9bec4);
  }
  const box = (w, h, l, x, y, z, hex) => { const g = new THREE.BoxGeometry(w, h, l).toNonIndexed(), p = g.attributes.position; c.set(hex); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); col.push(c.r, c.g, c.b); } };
  box(0.075, 0.03, 0.34, 0, 0.035, -0.02, 0x2b2f35); box(0.07, 0.05, 0.06, 0, 0.055, 0.15, 0x2b2f35); box(0.075, 0.07, 0.07, 0, 0.06, -0.19, 0x2b2f35);   // the plate, the toe and the heel
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  // Bent: the front half up, and the back half (metres up at a metre out, squared).
  const bent = way => { const a = new Float32Array(pos.length); for (let i = 0; i < pos.length; i += 3) { const z = Math.max(0, way * pos[i + 2] - 0.1); a[i + 1] = 0.26 * z * z; } return new THREE.BufferAttribute(a, 3); };
  g.morphAttributes.position = [bent(1), bent(-1)]; g.morphTargetsRelative = true;
  return g;
}
// The two of them side by side, for the ski shop's screen (boardbench.js).
export function buildPair(p) {
  const g = new THREE.Group(), geo = skiGeometry(p), mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  for (const x of [-0.09, 0.09]) { const m = new THREE.Mesh(geo, mat); m.position.x = x; m.morphTargetInfluences = [0, 0]; g.add(m); }
  return g;
}
// A boot: the shell round the foot and the cuff up the shin, which leans with it.
function bootParts(color, trim, mat) {
  const paint = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const shell = new THREE.Mesh(paint(new THREE.BoxGeometry(0.105, 0.1, 0.31), color), mat), cuff = new THREE.Mesh(paint(new THREE.CylinderGeometry(0.075, 0.062, 0.24, 7), color), mat), top = new THREE.Mesh(paint(new THREE.CylinderGeometry(0.079, 0.079, 0.035, 7), trim), mat);
  cuff.add(top); top.position.y = 0.115;
  return { shell, cuff };
}
const PAIRS = [[0xd8452e, 0xf4efe4], [0x2f6fb0, 0xf2c744], [0xf2c744, 0x23272c], [0x3b7d58, 0xf4efe4]];

// Two bones from a to c that together may not reach: [the joint between, where the end comes to].
// Each grab, tweaked: which ski is held (0 right, 1 left), how far the other leg is poked out in front, how the held ski and the other are tipped (+ the tips up), and the skis turned under you.
const NONE = { ski: 0, poke: 0, pitch: 0, other: 0, yaw: 0 };
const BONE = { 'Safety grab': { ski: 0, poke: 0.3, pitch: 0.3, other: 0.12, yaw: 0.25 }, 'Mute grab': { ski: 1, poke: 0.26, pitch: 0.42, other: 0.1, yaw: -0.35 }, 'Japan grab': { ski: 1, poke: 0.12, pitch: 0.55, other: 0.35, yaw: -0.75 }, 'Tail grab': { ski: 0, poke: 0.22, pitch: 0.85, other: 0.25, yaw: 0.1 }, 'Nose grab': { ski: 1, poke: -0.28, pitch: -0.45, other: -0.25, yaw: 0.1 } };
function joint2(a, c, l1, l2, toward) {
  const d = c.clone().sub(a), most = (l1 + l2) * 0.995; let l = d.length();
  if (l > most) { d.multiplyScalar(most / l); l = most; }
  const least = Math.abs(l1 - l2) + 0.02; if (l < least) { d.multiplyScalar(least / Math.max(1e-4, l)); l = least; }
  const u = d.clone().normalize(), along = (l1 * l1 - l2 * l2 + l * l) / (2 * l), out = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const side = toward.clone().addScaledVector(u, -toward.dot(u)); if (side.lengthSq() < 1e-6) side.set(0, 0, 1); side.normalize();
  return [a.clone().addScaledVector(u, along).addScaledVector(side, out), a.clone().add(d)];
}

export function createSkiMesh({ scene, who, world }) {
  const group = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }); scene.add(group); group.visible = false;
  let body = null, bodyKey = '';
  const [topColor] = PAIRS[0]; let geo = skiGeometry(), worn = null; const skis = [0, 1].map(() => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; group.add(shown(m)); return m; });
  const boots = [0, 1].map(() => { const b = bootParts(0x23272c, topColor, mat); for (const m of [b.shell, b.cuff]) { m.castShadow = true; group.add(shown(m)); } return b; });
  const poles = [0, 1].map(() => {
    const g = new THREE.Group(), shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.006, 1.16, 6).translate(0, -0.5, 0), new THREE.MeshLambertMaterial({ color: 0xcfd4d9 }));
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.13, 6), new THREE.MeshLambertMaterial({ color: 0x23272c })), basket = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.008, 8).translate(0, -1.0, 0), new THREE.MeshLambertMaterial({ color: topColor }));
    g.add(shaft, grip, basket); shaft.castShadow = true; group.add(shown(g)); return g;
  });
  const dress = () => { const w = who(), key = JSON.stringify(w ?? null); if (body && key === bodyKey) return; if (body) { group.remove(body); } bodyKey = key; body = buildRagdoll(w); body.traverse(o => { if (o.isMesh) o.castShadow = true; }); group.add(body); };

  shownBody(() => body);
  const sip = createSideHand(scene);                        // a drink, a smoke or a bite, in the left hand

  // What the drawing remembers, to move smoothly between one state and another.
  const L = { over: 0, hard: 0, against: 0, bang: 0, spinWas: 0, bangSide: 1, up: 0, shifty: 0, shiftSide: 1, cork: 0, drag: 0, swing: [null, null],
    n: V(0, 1, 0), b: V(0, 1, 0), crouch: 0.3, air: 0, grab: 0, rail: 0, down: 0, plant: 0, plantSide: 1, chest: 0, chestSet: false, tuck: 0, t: 0, lastDown: 0, tips: [null, null] };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), eye = V(), at = {};
  const eyes = { updateMatrixWorld() {}, userData: { eye: { getWorldPosition: v => v.copy(eye) } } };

  // s: ski.js's skier. hide: drawn from the skier's own eyes. seat: { x, y, z, yaw } sat on a chair instead, the feet hanging.
  function pose(s, dt, { firstPerson = false, hand = null } = {}) {
    dress(); group.visible = true; L.t += dt; if (s.pair !== worn) { worn = s.pair; geo.dispose(); geo = skiGeometry(worn); for (const m of skis) m.geometry = geo; }
    const k = body.userData.k, soft = r => 1 - Math.exp(-r * dt);
    const h = s.heading, T = V(Math.sin(h), 0, Math.cos(h)), Rr = V(-T.z, 0, T.x);                      // the way it goes, and the right of that
    const grounded = s.grounded || s.rail, air = grounded ? 0 : 1; L.air += (air - L.air) * soft(9); L.rail += ((s.rail ? 1 : 0) - L.rail) * soft(12); L.grab += ((s.grab ? 1 : 0) - L.grab) * soft(11);
    L.crouch += (s.crouch - L.crouch) * soft(22); L.tuck += (s.tuck - L.tuck) * soft(8);
    // The ground's own up, eased, so the body rides over lumps; in the air it follows the arc a little.
    const goal = s.rail ? V(0, 1, 0).addScaledVector(T, -Math.tan(s.pitch)).normalize() : grounded ? V(0, 1, 0).addScaledVector(T, -Math.tan(s.pitch)).addScaledVector(Rr, -Math.tan(s.roll)).normalize()
      : V(0, 1, 0).addScaledVector(T, clamp(-s.vy / Math.max(6, Math.hypot(s.vx, s.vz)), -0.5, 0.6) * 0.75).normalize();
    L.n.lerp(goal, soft(grounded ? 26 : 5)).normalize();
    // Style, none of which the skis know of. Straight off a jump with nothing else going on, the skis are shown to one side and brought back in time (a shifty); a spin is thrown a little off its axis; and a
    // landing is ridden away from with everything let go of for a beat.
    const free = air && !s.grab && Math.abs(s.flip) < 0.8 && !s.fromRail && !s.ahead && Math.abs(s.shift) < 0.15, left = s.left ?? 0, late = ease((left - 0.12) / 0.3);
    if (air) { if (!L.up) L.shiftSide = Math.sign(s.lean || s.swing || -L.shiftSide) || 1; L.up += dt; }
    else { if (L.up > 0.4 && !(s.down > 0)) { L.bang = Math.min(1, 0.55 + 0.5 * L.up); L.bangSide = Math.sign(L.spinWas || L.shiftSide); } L.up = 0; }
    if (air) L.spinWas = Math.abs(s.spin) > 1 ? s.spin : L.spinWas; else if (!(L.bang > 0)) L.spinWas = 0;
    L.bang = Math.max(0, L.bang - dt * (s.press || Math.abs(s.swing) > 0.6 || s.tuck > 0.3 ? 3 : 0.85));
    L.shifty += ((free && Math.abs(s.spin) < 1.2 && Math.abs(s.spun % Math.PI) < 0.3 && L.up > 0.05 ? L.shiftSide * 0.85 * late : 0) - L.shifty) * soft(left < 0.3 ? 14 : 10);
    L.cork += ((air && Math.abs(s.flip) < 0.8 ? clamp(s.spin * 0.05, -0.42, 0.42) * late : 0) - L.cork) * soft(8);
    // What was left of a flip as the skis touched is stood up out of, not dropped in one frame.
    if (air) L.over = s.flipped; else { const o = Math.atan2(Math.sin(L.over), Math.cos(L.over)); L.over = Math.abs(o) > 0.9 || s.down > 0 ? 0 : o * (1 - soft(10)); }
    const flipped = air ? s.flipped : L.over;
    L.hard += (s.hard - L.hard) * soft(16);
    const bang = ease(L.bang), yaw = h + (s.back ? Math.PI : 0) - s.swing - s.spun - s.shift - L.shifty, face = V(Math.sin(yaw), 0, Math.cos(yaw));
    // A flip turns all of it over about the skis' own cross axis, round the middle of the body.
    const n = L.n.clone(), F = face.clone().addScaledVector(n, -face.dot(n)).normalize(), R = F.clone().cross(n).normalize();   // F on, n up, R to the right
    const sk = s.skate, bu = s.butter, end = s.butterEnd, base = V(s.x, s.y, s.z);
    // Skating: a V only as wide as the ski goes out for the way it goes on, so that it runs along itself on the snow; the body rides over the ski that glides, comes down on the poles and goes tall again.
    const going = Math.hypot(s.vx, s.vz), rate = strideRate(going), runs = clamp(going * Math.tan(SPLAY) * LEAVES / rate, 0.16, PUSHES), splay = Math.min(SPLAY, Math.atan(runs * rate / LEAVES / Math.max(0.5, going))) * (s.back ? -1 : 1);
    const part = s.stride % 1, over = Math.sin(s.stride * Math.PI), crunch = Math.sin(Math.PI * clamp((part - 0.08) / 0.78, 0, 1)) ** 2, leg = (THIGH + SHIN) * k;
    let crouch = clamp(L.crouch * 0.8 + 0.24 * L.hard, 0, 1); crouch = mix(crouch, 0.42 + 0.2 * Math.abs(s.flip) / 6, L.air * (1 - 0.5 * L.grab)); crouch = mix(crouch, 0.92, L.grab); crouch = mix(crouch, 0.42, L.rail); crouch = Math.max(crouch, 0.72 * L.tuck); crouch = clamp(mix(crouch, 0.38, bu * (1 - L.air)) + 0.1 * s.soak + 0.5 * s.sinkRate * s.deep - (s.legs ?? 0) / (0.5 * leg) * (1 - L.air), 0, 1); crouch = mix(crouch, 0.14 + 0.3 * crunch, sk);
    const lean = s.lean * (s.back ? -1 : 1);                                                               // to the skier's own right
    L.b.lerp(L.n, soft(grounded ? 8 : 26)).normalize();                                                    // the skis tip over every lump, the body only with the hill
    const B = L.b.clone().lerp(UP, 0.55).normalize(), lateral = Rr.clone().multiplyScalar(Math.sin(s.lean)); B.multiplyScalar(Math.cos(s.lean)).add(lateral).normalize();
    // Thrown across to stop or slide, the body leans back up the way it came from.
    L.against += (clamp(Math.abs(s.swing) / 1.3, 0, 1) * (grounded && !s.rail ? 1 : 0) - L.against) * soft(14); const against = L.against; B.addScaledVector(T, -0.34 * against * clamp(Math.hypot(s.vx, s.vz) / 9, 0, 1)).normalize();
    const carving = grounded && !s.rail ? s.carve * ease((Math.abs(s.lean) - 0.5) / 0.28) * (1 - bu) : 0; L.drag += (carving - L.drag) * soft(6);
    const wide = 0.125 - 0.02 * bang + 0.07 * Math.min(1, Math.abs(s.lean) * 1.6) + 0.16 * s.wedge + 0.03 * L.air + 0.05 * against;
    // On a rail both feet are on its one line, so the more the skis point along it the further one is ahead of the other, and which one depends on the way you face: scissored. In the middle of a swap they come together.
    const A = s.swing + (s.back ? Math.PI : 0), across = Math.sin(A), down = Math.cos(A), spread = clamp(across * 2, -1, 1);
    const feet = [], ends = [];
    for (const i of [0, 1]) {                                                                              // 0 right, 1 left
      const q = i ? -1 : 1, inner = clamp(q * lean / 0.9, -1, 1), S = strideAt((s.stride + i) % 2, runs), out = q * mix(wide, S.out, sk), on = 0.09 * Math.max(0, inner) - 0.04 * L.air * q * Math.sign(s.spin || 0) + sk * S.on, lift = sk * S.up;
      const turn = q * (splay * sk - 0.3 * s.wedge) - (s.grab === 'Japan grab' || s.grab === 'Mute grab' ? q * 0.16 * L.grab : 0);
      const G = BONE[L.grabWas] ?? NONE, held = L.grab * (i === G.ski ? 1 : 0), poked = L.grab * (i === G.ski ? 0 : 1);
      const f = F.clone().applyAxisAngle(n, -turn - L.grab * G.yaw), p = base.clone().addScaledVector(R, out).addScaledVector(F, on);
      if (grounded && !s.rail) { const y = world.height(p.x, p.z) + 0.012 - s.sink; p.y = mix(Math.max(p.y, y), y, 0.85) + lift; }   // each foot on its own ground
      if (s.rail) {
        const w = L.rail * (s.rail.wide ? Math.abs(across) : 1), lead = q * spread;                          // lead: 1 the foot that goes first down the rail
        p.addScaledVector(R, -out * w).addScaledVector(T, 0.27 * lead * w).addScaledVector(R, q * 0.06 * (1 - Math.abs(spread)) * w); p.y = s.y + 0.02 + 0.27 * lead * w * Math.tan(s.pitch);      // the front foot lower down a falling one
        f.applyAxisAngle(n, -0.09 * q * Math.abs(spread) * w);                                                // the tips a little apart, as knees have it
      }
      if (L.grab > 0.01) p.addScaledVector(n, 0.24 * held - 0.05 * poked).addScaledVector(F, G.poke * poked - 0.06 * held).addScaledVector(R, q * 0.05 * poked);   // the one held pulled up under you, the other leg poked out straight
      const roll = (grounded && !s.rail ? lean * 0.92 - q * (0.3 * s.wedge + 0.24 * sk * S.edge) : 0), up = n.clone().applyAxisAngle(f, roll);
      if (L.grab > 0.01) { const a = L.grab * (held ? G.pitch : G.other); f.applyAxisAngle(R, a); up.applyAxisAngle(R, a); }
      const tip = grounded && !s.rail ? 0.16 * s.deep * clamp(0.35 - s.fore, -0.6, 1) : 0; if (Math.abs(tip) > 0.01) { f.applyAxisAngle(R, tip); up.applyAxisAngle(R, tip); }   // tips up out of deep snow, or down in it
      if (bu > 0.01) { p.addScaledVector(n, 0.26 * bu).addScaledVector(F, -0.46 * end * bu); f.applyAxisAngle(R, -0.5 * end * bu); up.applyAxisAngle(R, -0.5 * end * bu); }   // up on one end, that end under you and the other swinging round in the air
      feet.push({ p, f, up, q });
    }
    // The hips: over the feet along the lean, back a little as the knees bend.
    const mid = feet[0].p.clone().add(feet[1].p).multiplyScalar(0.5); if (sk > 0.01) { const on = feet[(s.stride % 2) < 1 ? 0 : 1].p; mid.lerp(base.clone().addScaledVector(R, 0.2 * over).setY(on.y), sk); }
    const high = ANKLE + leg * (0.95 - 0.5 * crouch);
    const pelvis = mid.clone().addScaledVector(B, high).addScaledVector(F, (-0.05 - 0.17 * crouch) * (1 - 0.6 * L.rail)).addScaledVector(F, 0.1 * sk * (1 - crunch)).addScaledVector(F, (end > 0 ? 0.42 : -0.3) * bu + 0.2 * s.fore * (1 - L.air));
    // A leg that would not reach its boot brings the hips down to it.
    for (const f of feet) {
      const to = f.p.clone().addScaledVector(f.up, ANKLE).addScaledVector(f.f, -0.06).sub(pelvis).addScaledVector(R, -0.095 * k * f.q), most = 0.985 * leg, side2 = to.lengthSq() - to.y * to.y;
      if (grounded && to.lengthSq() > most * most && side2 < most * most) pelvis.y += to.y + Math.sqrt(most * most - side2);
    }
    // The chest: quieter than the legs, more upright, folded forward; it looks down the hill while the skis work under it.
    const AR = Math.atan2(across, down), chestGoal = s.rail ? -0.8 * AR * (1 - ease((Math.abs(AR) - 1.9) / 0.9)) + 0.7 * s.rail.wind : 0.62 * s.swing * (grounded ? 1 : 0) - (grounded && !s.press ? 0 : clamp(s.spin * 0.11, -0.8, 0.8)) + 0.75 * s.wound - (air ? 1.25 * L.shifty + s.shift : 0) + 0.5 * bang * L.bangSide * (grounded ? 1 : 0) + (s.back && grounded && !s.press ? 0.55 : 0) - 0.16 * sk * over;   // the shoulders lead a spin, and are wound up the other way before it
    L.chest += (chestGoal - L.chest) * soft(10);
    const cf = F.clone().applyAxisAngle(n, L.chest * (s.rail ? -1 : 1) + 0.2 * lean * (grounded ? 1 : 0)), cr = cf.clone().cross(n).normalize();
    const fold = 0.42 + 0.32 * crouch + 0.62 * L.tuck + 0.45 * L.grab - 0.12 * s.wedge + sk * (0.42 * crunch - 0.1) - 0.1 * bang + 0.16 * L.rail + (end > 0 ? 0.12 : 0.3) * bu;
    const spine = B.clone().lerp(UP, grounded ? 0.45 : 0).normalize().addScaledVector(cf, Math.tan(Math.min(1.15, fold))).normalize();
    const neck = pelvis.clone().addScaledVector(spine, SPINE * k), chestUp = spine.clone();
    const side = cr.clone().addScaledVector(chestUp, -cr.dot(chestUp)).normalize();                         // to the right, square to the spine
    const look = s.rail ? T.clone().addScaledVector(cf, 0.35).addScaledVector(UP, -0.15).normalize() : s.back && grounded ? side.clone().multiplyScalar(0.9).addScaledVector(T, 0.75).addScaledVector(UP, -0.1).normalize()                          // riding switch: over the shoulder, down the hill
      : T.clone().addScaledVector(cf, 0.8).addScaledVector(side, 0.5 * bang * L.bangSide).addScaledVector(UP, -0.12 - 0.2 * bang).normalize();
    const head = neck.clone().addScaledVector(chestUp.clone().lerp(UP, 0.65).normalize(), 0.2 * k).addScaledVector(look, 0.05);
    // The hands.
    L.plant = Math.max(0, L.plant - dt * 2.6);
    const hands = [0, 1].map(i => {
      const q = i ? -1 : 1, sh = neck.clone().addScaledVector(side, 0.19 * k * q).addScaledVector(chestUp, -0.06 * k);
      const rest = sh.clone().addScaledVector(cf, 0.25).addScaledVector(side, 0.23 * q).addScaledVector(UP, -0.4);                         // low and loose, by the hips
      const tucked = neck.clone().addScaledVector(cf, 0.42).addScaledVector(side, 0.07 * q).addScaledVector(UP, -0.12);
      const lead = clamp(q * s.spin / 5, -1, 1);                                                          // in a spin the leading arm is drawn in across you and the other trails out low
      const flown = sh.clone().addScaledVector(side, (0.4 - 0.26 * Math.max(0, lead)) * q).addScaledVector(cf, 0.16 + 0.24 * lead).addScaledVector(UP, -0.2 + 0.07 * Math.sin(L.t * 3 + 2 * i) + 0.12 * Math.min(0, lead) + 0.14 * q * Math.sign(L.shifty) * Math.min(1, Math.abs(L.shifty) * 2));
      const dropped = sh.clone().addScaledVector(side, 0.17 * q).addScaledVector(cf, -0.06).addScaledVector(UP, -0.56);   // ridden away from: hanging, a little behind
      const [hf, ho, hu] = handAt(part), strode = sh.clone().addScaledVector(cf, hf * k).addScaledVector(side, ho * k * q).addScaledVector(UP, hu * k);   // both poles together, a push each stride
      const p = rest.lerp(strode, sk).lerp(tucked, L.tuck).lerp(flown, Math.max(L.air * 0.9, L.rail * 0.85, bu * 0.8)).lerp(dropped, 0.85 * bang * (1 - L.air));
      if (q === L.plantSide && L.plant > 0 && grounded) p.addScaledVector(cf, 0.2 * Math.sin(Math.PI * L.plant)).addScaledVector(UP, -0.1 * Math.sin(Math.PI * L.plant));
      // Laid over in a hard carve: the hand on the inside down in the snow, the other out and up for balance.
      const inn = q * Math.sign(s.lean) * (s.back ? -1 : 1);
      if (L.drag > 0.01) { if (inn > 0) { const to = sh.clone().addScaledVector(R, 0.26 * q).addScaledVector(F, 0.1); to.y = world.height(to.x, to.z) + 0.03; p.lerp(to, L.drag); } else p.lerp(sh.clone().addScaledVector(side, 0.5 * q).addScaledVector(cf, 0.12).addScaledVector(UP, 0.02), 0.8 * L.drag); }
      // Arms have weight: they come along a little after the body, and swing past.
      const rel = p.clone().sub(sh), W = L.swing[i] ??= { at: rel.clone(), v: V() }; if (rel.distanceTo(W.at) > 1.2 || s.down > 0) { W.at.copy(rel); W.v.set(0, 0, 0); }
      for (let n2 = Math.ceil(dt * 120 - 1e-6), j = 0; j < n2; j++) { const e = dt / n2; W.v.addScaledVector(rel.clone().sub(W.at), 210 * e).multiplyScalar(Math.max(0, 1 - 17 * e)); W.at.addScaledVector(W.v, e); }
      return { p: p.lerp(sh.clone().add(W.at), 1 - Math.max(L.drag * (inn > 0 ? 1 : 0), L.tuck, 0.8 * sk)), sh, q };
    });
    if (L.grab > 0.02 && s.grab || L.grabWas && L.grab > 0.05) {
      const g = s.grab || L.grabWas; L.grabWas = g;
      const [hand, ski, z, x] = { 'Safety grab': [0, 0, -0.05, 0.07], 'Mute grab': [0, 1, 0.3, -0.06], 'Japan grab': [0, 1, -0.12, -0.08], 'Tail grab': [0, 0, -0.72, 0.03], 'Nose grab': [1, 1, 0.66, -0.03] }[g] ?? [0, 0, 0, 0];
      const f = feet[ski], to = f.p.clone().addScaledVector(f.f, z * (worn?.long ?? SKI.length) * 0.56).addScaledVector(R, x); hands[hand].p.lerp(to, ease(L.grab));
    }
    const P = at;
    P.pelvis = pelvis; P.neck = neck; P.head = head;
    feet.forEach((f, i) => {
      const K = i ? 'L' : 'R', hip = pelvis.clone().addScaledVector(side, 0.095 * k * f.q).addScaledVector(chestUp, -0.02), foot = f.p.clone().addScaledVector(f.up, ANKLE).addScaledVector(f.f, -0.06);
      const [knee, end] = joint2(hip, foot, THIGH * k, SHIN * k, f.f.clone().addScaledVector(R, 0.35 * lean).addScaledVector(f.up, 0.15));
      P['hip' + K] = hip; P['knee' + K] = knee; P['foot' + K] = end;
    });
    hands.forEach((a, i) => { const K = i ? 'L' : 'R', [el, end] = joint2(a.sh, a.p, UPPER * k, FORE * k, UP.clone().multiplyScalar(-0.3).addScaledVector(side, 0.3 * a.q).addScaledVector(cf, -0.9)); P['shoulder' + K] = a.sh; P['elbow' + K] = el; P['hand' + K] = end; });

    // Over in a flip: all of it turned about the middle of the body.
    if (Math.abs(flipped) > 0.001) {
      const o = base.clone().addScaledVector(n, 0.75), turn = p => p.sub(o).applyAxisAngle(R, flipped).add(o);
      for (const j of Object.values(P)) turn(j); for (const f of feet) { turn(f.p); f.f.applyAxisAngle(R, flipped); f.up.applyAxisAngle(R, flipped); }
    }
    // A spin off its axis: all of it laid over to the side it turns to.
    if (Math.abs(L.cork) > 0.005 && !(s.down > 0)) {
      const o = base.clone().addScaledVector(n, 0.75), turn = p => p.sub(o).applyAxisAngle(T, L.cork).add(o);
      for (const j of Object.values(P)) turn(j); for (const f of feet) { turn(f.p); f.f.applyAxisAngle(T, L.cork); f.up.applyAxisAngle(T, L.cork); }
    }
    // Down: on a side in the snow, the skis across each other, then up on them again.
    L.down += ((s.down > 0 ? 1 : 0) - L.down) * soft(s.down > 0 ? 14 : 30);
    if (s.down > 0) {
      const t = 1 - s.down / s.downFor, lie = t < 0.62 ? ease(t / 0.1) : 1 - ease((t - 0.62) / 0.38), back = T.clone().multiplyScalar(-1), tum = 1 - ease(t / 0.45);
      const g = (x, z, y) => { const p = V(s.x, 0, s.z).addScaledVector(back, x).addScaledVector(Rr, z); p.y = Math.max(s.y - 0.3, world.height(p.x, p.z)) + y; return p; }, w = 0.12 * Math.sin(L.t * 17) * tum;
      const lying = { pelvis: g(0, 0, 0.17), neck: g(0.42, 0.1, 0.24 + w), head: g(0.6, 0.14, 0.3 + w), shoulderR: g(0.4, 0.27, 0.16), shoulderL: g(0.44, -0.08, 0.34), elbowR: g(0.55, 0.45, 0.12), elbowL: g(0.36, -0.28, 0.42 + w), handR: g(0.82, 0.55, 0.07), handL: g(0.2, -0.45, 0.25 - w), hipR: g(-0.03, 0.09, 0.14), hipL: g(-0.02, -0.08, 0.24), kneeR: g(-0.32, 0.3, 0.22), kneeL: g(-0.35, -0.1, 0.42 + w), footR: g(-0.68, 0.12, 0.16), footL: g(-0.7, -0.24, 0.2) };
      for (const j in lying) P[j].lerp(lying[j], lie);
      feet.forEach((f, i) => { const K = i ? 'L' : 'R'; f.f.lerp(Rr.clone().multiplyScalar(i ? 0.8 : 1).addScaledVector(T, i ? 0.7 : -0.25).addScaledVector(UP, i ? 0.3 + w : 0.05), lie).normalize(); f.up.lerp(UP.clone().addScaledVector(T, -0.5), lie).normalize(); if (lie > 0.02) f.p.copy(P['foot' + K]).addScaledVector(f.up, -ANKLE * 0.9); });
         }
    const carved = 0.5 * s.carve * Math.min(1, Math.abs(s.lean));
    for (const m of skis) { m.morphTargetInfluences[0] = Math.max(carved, end > 0 ? bu : 0); m.morphTargetInfluences[1] = Math.max(carved, end < 0 ? bu : 0); }
    // Bones keep their length whatever was asked of them.
    place(feet, k);
    poseRagdoll(body, j => { const p = P[j]; return [p.x, p.y, p.z]; }, { R: { up: feet[0].up, toe: feet[0].f }, L: { up: feet[1].up, toe: feet[1].f } });
    body.userData.head.visible = !firstPerson;
    // Down, or that hand at a ski's tip, what it had is in the pocket till it is free.
    const busy = s.down > 0 || L.grab > 0.05 && L.grabWas === 'Nose grab', raised = sip.step(body, busy ? null : hand, dt, { shoulder: P.shoulderL, upper: UPPER * k, fore: FORE * k, eyes: firstPerson });
    if (raised > 0) { P.handL.copy(body.userData.limbs[1].hand.position); P.elbowL.copy(body.userData.limbs[1].elbow.position); }
    eye.copy(head).addScaledVector(look, 0.09).addScaledVector(UP, 0.05);
    hands.forEach((a, i) => {                                                                               // the poles, from the hands: back and down, under the arms in a tuck, planted at a turn
      const K = i ? 'L' : 'R', hand = P['hand' + K], g = poles[i], plant = a.q === L.plantSide && grounded ? Math.sin(Math.PI * L.plant) : 0;
      const d = UP.clone().multiplyScalar(-1).addScaledVector(cf, mix(-0.75, 0.25, plant)).addScaledVector(side, 0.22 * a.q); d.normalize().lerp(cf.clone().multiplyScalar(-1).addScaledVector(UP, 0.05).addScaledVector(side, 0.08 * a.q), Math.max(L.tuck, 0.0)); d.lerp(cf.clone().multiplyScalar(-0.7).addScaledVector(UP, -0.35).addScaledVector(side, 0.7 * a.q), Math.max(L.air, L.rail, bu) * 0.8).normalize();
      // Skating: the tip stays where it was stuck in till the hand has gone by it, then trails and swings through.
      if (sk > 0.01) {
        const held = part > 0.1 && part < 0.6 && grounded; if (!held) L.tips[i] = null;
        else if (!L.tips[i]) { const p = hand.clone().addScaledVector(F, -0.3).addScaledVector(R, 0.2 * a.q); L.tips[i] = p.setY(world.height(p.x, p.z)); }
        const swung = cf.clone().multiplyScalar(-0.95).addScaledVector(UP, part > 0.3 ? mix(-0.35, -1.6, ease((part - 0.7) / 0.3)) : -1.6).addScaledVector(side, 0.12 * a.q).normalize();
        if (held) {                                                                                         // further off than the pole is long: it drags, still on the snow
          const tip = L.tips[i], dx = tip.x - hand.x, dz = tip.z - hand.z, off = Math.hypot(dx, dz), far = Math.sqrt(Math.max(0.04, 1.08 ** 2 - (hand.y - tip.y) ** 2));
          if (off > far) { tip.x = hand.x + dx * far / off; tip.z = hand.z + dz * far / off; tip.y = world.height(tip.x, tip.z); }
        }
        if (held) swung.lerp(L.tips[i].clone().sub(hand).normalize(), ease((part - 0.1) / 0.06) * (1 - ease((part - 0.5) / 0.1))).normalize();
        d.lerp(swung, sk).normalize();
      }
      if (flipped) d.applyAxisAngle(R, flipped);
      if (i && raised > 0) d.lerp(UP.clone().multiplyScalar(-1).addScaledVector(cf, -0.25 * clamp(Math.hypot(s.vx, s.vz) / 12, 0, 1)), raised).normalize();   // let go of, it hangs from the wrist by its strap
      g.position.copy(hand); if (i) g.position.addScaledVector(d, 0.13 * raised).addScaledVector(side, 0.03 * raised); g.quaternion.setFromUnitVectors(V(0, -1, 0), d);
      if (grounded || s.down > 0) { const end = hand.clone().addScaledVector(d, 1.05), y = world.height(end.x, end.z) - 0.03; if (end.y < y) { const d2 = end.setY(y).sub(hand).normalize(); g.quaternion.setFromUnitVectors(V(0, -1, 0), d2); } }
    });
    L.feet = feet;
    return feet;
  }
  // The skis and boots under the feet.
  function place(feet) {
    feet.forEach((f, i) => {
      const x = f.up.clone().cross(f.f).normalize(), up = f.f.clone().cross(x).normalize();
      M.makeBasis(x, up, f.f); skis[i].quaternion.setFromRotationMatrix(M); skis[i].position.copy(f.p);
      const b = boots[i]; b.shell.quaternion.copy(skis[i].quaternion); b.shell.position.copy(f.p).addScaledVector(up, 0.1).addScaledVector(f.f, -0.02);
      const K = i ? 'L' : 'R', foot = at['foot' + K], knee = at['knee' + K], shin = knee.clone().sub(foot).normalize();
      b.cuff.quaternion.setFromUnitVectors(UP, shin); b.cuff.position.copy(foot).addScaledVector(shin, 0.12);
    });
  }
  // Skis on the feet of somebody drawn elsewhere (sat on a chairlift: activities.js liftSeat). footing: [{ p: [x, y, z], yaw, pitch }] right and left.
  function only(footing, bare = false) {
    dress(); sip.clear(); group.visible = true; body.visible = false; for (const p of poles) p.visible = false;
    footing.forEach((o, i) => {
      Q.setFromEuler(new THREE.Euler(o.pitch || 0, o.yaw, 0, 'YXZ')); skis[i].quaternion.copy(Q); skis[i].position.set(...o.p);
      const up = UP.clone().applyQuaternion(Q), b = boots[i]; b.shell.quaternion.copy(Q); b.shell.position.set(...o.p).addScaledVector(up, 0.1); b.cuff.quaternion.copy(Q); b.cuff.position.set(...o.p).addScaledVector(up, 0.26); b.shell.visible = b.cuff.visible = !bare;
    });
  }
  return { group, eyes, pose, only,
    hold(H) { if (!body) return; armsRound(body, at, H); for (const p of poles) p.visible = !H; },   // something to shoot with in both hands (mounted.js): the poles are slung
    whole() { if (body) body.visible = true; for (const p of poles) p.visible = true; for (const b of boots) b.shell.visible = b.cuff.visible = true; },
    hide() { group.visible = false; sip.clear(); }, smokeAt: sip.smokeAt,
    turned(side) { L.plant = 1; L.plantSide = side; },
    feet: () => L.feet, joints: at };
}

// ---- The snow thrown up, and the tracks ----
export function createSkiSnow({ scene, world }) {
  const BITS = 520, PUFFS = 90, TRACKS = 2600, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V(), sc = V();
  const inst = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const bitMesh = inst(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshLambertMaterial({ color: 0xf6f9fc, flatShading: true, emissive: 0x39424c }), BITS);
  const puffMesh = inst(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false, emissive: 0x39424c }), PUFFS);
  const bits = [], puffs = [];
  const at = new Float32Array(TRACKS * 18), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(at, 3).setUsage(THREE.DynamicDrawUsage));
  const tracks = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x7d93ab, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); tracks.frustumCulled = false; scene.add(tracks);
  let next = 0, owed = 0, puffOwed = 0; const last = [null, null];
  const h = world.height;
  function mark(i, x, z, wx, wz) {                                         // from where this ski was to where it is, as wide as it is set across the way it goes
    const a = last[i]; if (!a) { last[i] = [x, z, wx, wz]; return; }
    const l = Math.hypot(x - a[0], z - a[1]); if (l < 0.22) return;
    if (l < 2.5) {
      const c = (px, pz) => [px, h(px, pz) + 0.035, pz], A = c(a[0] - a[2], a[1] - a[3]), B = c(a[0] + a[2], a[1] + a[3]), C = c(x + wx, z + wz), D = c(x - wx, z - wz);
      at.set([...A, ...B, ...C, ...A, ...C, ...D], next * 18); geo.attributes.position.addUpdateRange?.(next * 18, 18); next = (next + 1) % TRACKS; geo.attributes.position.needsUpdate = true;
    }
    last[i] = [x, z, wx, wz];
  }
  const fling = (x, y, z, vx, vy, vz, size) => { if (bits.length < BITS) bits.push({ x, y, z, vx, vy, vz, size, life: 0.5 + Math.random() * 0.7, spin: Math.random() * 6 }); };
  const puff = (x, y, z, vx, vy, vz, size) => { if (puffs.length < PUFFS) puffs.push({ x, y, z, vx, vy, vz, size, t: 0, long: 0.55 + Math.random() * 0.6 }); };
  return {
    // A lot at once: a landing, a fall, a stop against something.
    burst(s, hard) { const n = Math.round(24 + 90 * hard); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, o = 0.8 + Math.random() * 3 * (0.4 + hard); fling(s.x + Math.sin(a) * 0.4, s.y + 0.05, s.z + Math.cos(a) * 0.4, s.vx * 0.5 + Math.sin(a) * o, 0.8 + Math.random() * 3.2 * (0.35 + hard), s.vz * 0.5 + Math.cos(a) * o, 0.6 + Math.random()); if (i % 5 === 0) puff(s.x + Math.sin(a) * 0.5, s.y + 0.2, s.z + Math.cos(a) * 0.5, s.vx * 0.4 + Math.sin(a) * o * 0.4, 0.6 + Math.random(), s.vz * 0.4 + Math.cos(a) * o * 0.4, 0.7 + hard); } },
    lift() { last[0] = last[1] = null; },
    frame(dt, s, feet) {
      const v = s ? Math.hypot(s.vx, s.vz) : 0;
      if (s && feet && s.grounded && !s.rail && s.snow > 0.25 && !world.onDeck(s.x, s.z) && !(s.down > 0) && s.surface !== 'water') {
        const across = Math.abs(Math.sin(s.swing + s.spun)), rx = -Math.cos(s.heading), rz = Math.sin(s.heading), wide = Math.max(0.035 + 0.05 * s.deep, across * SKI.length * 0.42 * (1 - 0.8 * s.butter));   // up on one end, only that end marks the snow
        feet.forEach((f, i) => { if (s.skate > 0.3 && f.p.y - h(f.p.x, f.p.z) > 0.05) { last[i] = null; return; } mark(i, f.p.x, f.p.z, rx * wide, rz * wide); });
        // Thrown to the outside: off the edges in a turn, a sheet of it off skis dragged sideways, and in soft snow a cloud all along.
        const side = -Math.sign(Math.abs(s.swing) > 0.25 ? s.swing : s.lean || 1), drag = Math.min(1, across + 0.5 * s.skid), press = s.carve * Math.abs(s.lean);
        owed += dt * Math.min(520, v * (26 * drag + 9 * press + 10 * s.deep)) * (v > 2 ? 1 : 0);
        for (; owed >= 1; owed--) {
          const f = feet[Math.random() < 0.65 ? (side > 0 ? 0 : 1) : (side > 0 ? 1 : 0)], u = (Math.random() - 0.5) * SKI.length, o = side * (0.6 + Math.random() * 2.6) * (0.3 + drag + press), on = 0.35 + 0.5 * Math.random();
          fling(f.p.x + f.f.x * u, f.p.y + 0.04, f.p.z + f.f.z * u, s.vx * on + rx * o, 0.5 + Math.random() * (1.2 + 3.2 * drag + 1.6 * press), s.vz * on + rz * o, 0.5 + Math.random() * 0.9);
        }
        puffOwed += dt * v * (0.55 * drag + 0.18 * press + (0.9 + 3 * Math.max(0, s.sinkRate) + 1.4 * Math.abs(s.lean)) * s.deep) * (v > 3 ? 1 : 0);
        for (; puffOwed >= 1; puffOwed--) { const f = feet[Math.random() < 0.5 ? 0 : 1], o = side * Math.random() * 1.8 * (drag + press); puff(f.p.x - f.f.x * 0.5, f.p.y + 0.12, f.p.z - f.f.z * 0.5, s.vx * 0.45 + rx * o, 0.4 + Math.random() * (0.8 + 1.4 * drag), s.vz * 0.45 + rz * o, 0.45 + 0.5 * Math.random() + 0.5 * drag); }
      } else last[0] = last[1] = null;
      let n = 0;
      for (const b of bits) { b.life -= dt; if (b.life <= 0) continue; b.vy -= 9.8 * dt; b.vx *= 1 - 1.6 * dt; b.vz *= 1 - 1.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const y = b.vy < 0 ? h(b.x, b.z) : -1e9; if (b.y < y) continue; b.spin += 7 * dt; const k = b.size * Math.min(1, b.life * 3); bitMesh.setMatrixAt(n, m4.compose(p.set(b.x, b.y, b.z), q.setFromEuler(e.set(b.spin, b.spin * 0.6, 0)), sc.set(k, k, k))); bits[n++] = b; }
      bits.length = bitMesh.count = n; bitMesh.visible = n > 0; if (n) bitMesh.instanceMatrix.needsUpdate = true;
      n = 0;
      for (const b of puffs) { b.t += dt; if (b.t >= b.long) continue; const d = 1 - 2.2 * dt; b.vx *= d; b.vy *= d; b.vz *= d; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const t = b.t / b.long, k = b.size * (0.5 + 1.8 * t) * Math.min(1, (1 - t) * 2.2); puffMesh.setMatrixAt(n, m4.compose(p.set(b.x, b.y, b.z), q.identity(), sc.set(k, k * 0.8, k))); puffs[n++] = b; }
      puffs.length = puffMesh.count = n; puffMesh.visible = n > 0; if (n) puffMesh.instanceMatrix.needsUpdate = true;
      tracks.visible = true;
    },
    clear() { at.fill(0); geo.attributes.position.needsUpdate = true; bits.length = puffs.length = 0; bitMesh.visible = puffMesh.visible = tracks.visible = false; last[0] = last[1] = null; },
  };
}

// ---- The runs ----
// Combed snow down each one within reach, laid over the ground a piece at a time, and bamboo down both sides, with a disc in the run's own colour (America's: green,
// blue, black; orange tape on the bamboo so that a black one shows). There for everybody while snow lies (skiing.js): what has none is `off`.
const DISC = { green: 0x2f9e55, blue: 0x2f6fd0, black: 0x1c1f24, deep: 0xf2c232, park: 0xf07a1a, trees: 0xd65a9e }, PIECE = 36, SEEN = 190, FAR = 520, TIME = 1.5;   // m: how far off the combed snow and the rails are drawn, and what is built and marked; ms a frame for making them
export function createSkiRuns({ scene, world, land, pow, park, glades }) {
  const group = new THREE.Group(); scene.add(group);
  const c = document.createElement('canvas'); c.width = 64; c.height = 4; const g = c.getContext('2d');
  for (let x = 0; x < 64; x++) { const k = 0.5 + 0.5 * Math.sin(x / 64 * Math.PI * 2 * 8), v = Math.round(214 + 41 * k); g.fillStyle = `rgb(${v - 8},${v - 2},${Math.min(255, v + 4)})`; g.fillRect(x, 0, 1, 4); }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, opacity: 0.95, vertexColors: true, alphaTest: 0.03, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const soft = new THREE.MeshLambertMaterial({ vertexColors: true });
  // A piece of a powder line: the blanket and its pillows in one skin, half a metre to a step, white on top and blue in the hollows between.
  function* heap(p, from, to) {
    const D = 0.5, near = p.pts.filter((_, i) => p.s[i] > from - 9 && p.s[i] < to + 9), xs = near.map(q => q[0]), zs = near.map(q => q[1]), m = p.half + 3, x0 = Math.floor(Math.min(...xs) - m), z0 = Math.floor(Math.min(...zs) - m), nx = Math.ceil((Math.max(...xs) + m - x0) / D), nz = Math.ceil((Math.max(...zs) + m - z0) / D);
    const pos = [], col = [], idx = [], id = new Int32Array((nx + 1) * (nz + 1)).fill(-1), over = [], down = [];
    for (let j = 0; j <= nz; j++, yield) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * D, z = z0 + j * D, q = pow.on(x, z), y = land.height(x, z, false), h = pow.over(x, z, y);
      const s = q ? q.p === p ? q.s : -1 : p.pillows.find(o => Math.hypot(o.x - x, o.z - z) < o.r * 1.4)?.s ?? -1; if (s < from - 1.5 || s > to + 1.5) continue;
      const dip = h - (pow.over(x + 0.9, z, land.height(x + 0.9, z, false)) + pow.over(x - 0.9, z, land.height(x - 0.9, z, false)) + pow.over(x, z + 0.9, land.height(x, z + 0.9, false)) + pow.over(x, z - 0.9, land.height(x, z - 0.9, false))) / 4, shade = clamp(0.94 + 0.55 * dip, 0.7, 1);
      id[j * (nx + 1) + i] = pos.length / 3; pos.push(x, y + h - 0.14 * (1 - Math.min(1, h / 0.1)), z); col.push(shade * 0.97, shade * 0.985, Math.min(1, shade + 0.05)); over.push(h); down.push(s);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, a = id[k], b = id[k + nx + 1], c = id[k + nx + 2], d = id[k + 1]; if (a < 0 || b < 0 || c < 0 || d < 0 || down[a] < from || down[a] >= to || over[a] + over[b] + over[c] + over[d] <= 0) continue; idx.push(a, b, d, b, c, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, soft); mesh.receiveShadow = true;   // it throws no shadow: laid this close to the ground it striped itself
     group.add(mesh); return mesh;
  }
  // A jump or a side hit: its snow along its own lines, packed smooth, and across the lip of a jump the blue dye that is sprayed there so that it is seen.
  const packed = new THREE.MeshLambertMaterial({ vertexColors: true }), white = new THREE.Color(0xf3f7fb), dye = new THREE.Color(0x3f86dd), shadow = new THREE.Color(0xb9cbe0), hollow = new THREE.Color(0x9fb8d6);
  function shape(f, pos, col, idx) {
    const us = [], vs = [], m = f.w + 0.5 + 0.8 * f.h, up = [], first = pos.length / 3, c = new THREE.Color(), blue = f.kind === 'jump' || f.kind === 'side';
    for (let u = -f.up; u < f.deck + f.down + 0.01; u += u < -0.45 && u > -0.95 ? -0.4 - u : u > -0.45 && u < 0 ? -u : 0.5) us.push(u);
    for (let v = -m; v < m + 0.01; v += m / 9) vs.push(v);
    for (const u of us) for (const v of vs) {
      const x = f.x + f.ux * u - f.uz * v, z = f.z + f.uz * u + f.ux * v, h = rises(f, u, v), steep = Math.hypot(rises(f, u + 0.25, v) - rises(f, u - 0.25, v), rises(f, u, v + 0.25) - rises(f, u, v - 0.25)) * 2;
      c.copy(white).lerp(f.row ? hollow : shadow, Math.min(1, f.row ? (1 - h / f.h) ** 1.3 : steep * 0.75)); const low = f.row && u > 0 && u < f.deck && Math.abs(v) < f.w ? 0.05 : 0;   // the hollows between moguls in shadow, or white on white nobody sees them if (blue && u > -0.41 && u < 0.01 && Math.abs(v) < f.w + 0.15) c.copy(dye);
      pos.push(x, world.height(x, z, false) + (h + low > 0.03 ? h + 0.02 + low / 2 : -0.06), z); col.push(c.r, c.g, c.b); up.push(h + low);
    }
    const n = vs.length; for (let i = 1; i < us.length; i++) for (let j = 1; j < n; j++) { const a = (i - 1) * n + j - 1, b = a + 1, d = i * n + j - 1, e = d + 1; if (up[a] + up[b] + up[d] + up[e] > 0.03) idx.push(...[a, b, d, b, e, d].map(k => k + first)); }
  }
  // All that is built of snow on one run, in one mesh: it is seen from the lift and from town.
  function* built(list) {
    const pos = [], col = [], idx = []; for (const f of list) { shape(f, pos, col, idx); yield; }
    const flat = new THREE.BufferGeometry(); flat.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); flat.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); flat.setIndex(idx); flat.computeVertexNormals(); flat.computeBoundingSphere();
    const mesh = new THREE.Mesh(flat, packed); mesh.receiveShadow = true; group.add(mesh); return mesh;
  }
  // Its rail or box; a kinked one is two.
  function jib(f) {
    const g = f.rail, runs = g.pts.slice(1).map((q, i) => ready({ kind: g.kind, laid: true, snow: true, w: g.w, h: g.h, pts: [g.pts[i], q] })), o = buildGrinds(runs, (x, z) => world.height(x, z, false)); group.add(o); return o;
  }
  const pieces = [];
  const parts = [], marks = [], poles = {}, mid = p => { const i = p.s.findIndex(q => q >= p.len / 2); return { x: p.pts[Math.max(0, i)][0], z: p.pts[Math.max(0, i)][1] }; };
  // A stick of bamboo with orange tape round it and a disc, in one shape.
  const pole = color => { const g = new THREE.Group(), add = (geo, c) => g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c }))); add(new THREE.CylinderGeometry(0.018, 0.022, 1.7, 5).translate(0, 0.75, 0), 0xc9a45c); add(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 5).translate(0, 1.18, 0), 0xe8742c); add(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 12).rotateX(Math.PI / 2).translate(0, 1.45, 0), color); return bakeFlat(g).children[0].geometry; };
  const spot = (p, s) => { const q = spotOn(p, s); return [q.x, q.z, q.ux, q.uz, q.l, q.r]; };
  // One piece of combed snow, on the very points the near ground is drawn by (a metre apart, cut across the same corner: main.js nearSteps), so the two never cross.
  // Where the groomer has filled it (groom.js) it is a skin of its own over the ground, laid a little low so that a hollow's corners don't stand over the skis.
  // Every point knows how far down the run it is and how far to the side (the combing runs along it); it fades out at the edges and by the lifts' stations.
  function* make(p, from, to) {
    const near = []; for (let i = 1; i < p.pts.length; i++) if (p.s[i] > from - 8 && p.s[i - 1] < to + 8) near.push(i);
    const xs = near.flatMap(i => [p.pts[i - 1][0], p.pts[i][0]]), zs = near.flatMap(i => [p.pts[i - 1][1], p.pts[i][1]]), m = p.half + 1, x0 = Math.floor(Math.min(...xs) - m), z0 = Math.floor(Math.min(...zs) - m), nx = Math.ceil(Math.max(...xs) + m) - x0, nz = Math.ceil(Math.max(...zs) + m) - z0;
    const pos = [], uv = [], col = [], idx = [], id = new Int32Array((nx + 1) * (nz + 1)).fill(-1), down = [];
    for (let j = 0; j <= nz; j++, yield) for (let i = 0; i <= nx; i++) {
      const x = x0 + i, z = z0 + j; let d = m * m, s = 0, v = 0, k = 0, t = 0;
      for (const q of near) { const a = p.pts[q - 1], b = p.pts[q], ux = b[0] - a[0], uz = b[1] - a[1], l = ux * ux + uz * uz || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / l)), ex = x - a[0] - ux * u, ez = z - a[1] - uz * u, e = ex * ex + ez * ez;
        if (e < d) { d = e; k = q; t = u; s = p.s[q - 1] + (p.s[q] - p.s[q - 1]) * u; v = Math.sqrt(e) * (ez * ux - ex * uz > 0 ? 1 : -1); } }
      if (!k) continue;
      const side = v > 0 ? 1 : 0, wide = p.wide[k - 1][side] + (p.wide[k][side] - p.wide[k - 1][side]) * t, name = world.surfaceAt(x, z);
      const a = name === 'road' || name === 'water' || name === 'ice' ? 0 : Math.max(0, Math.min(1, (wide - Math.abs(v)) / 1.4 + 0.3, (s - 9) / 8, (p.len - s - 9) / 8));
      id[j * (nx + 1) + i] = pos.length / 3; const y = world.height(x, z, false); pos.push(x, y + 0.015 - Math.min(0.05, 0.3 * (y - land.height(x, z, false))), z); uv.push(v / 1.3, s / 1.3); col.push(1, 1, 1, a); down.push(s);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * (nx + 1) + i, a = id[k], b = id[k + nx + 1], c = id[k + nx + 2], d = id[k + 1]; if (a < 0 || b < 0 || c < 0 || d < 0 || down[a] < from || down[a] >= to) continue;
      if (col[a * 4 + 3] + col[b * 4 + 3] + col[c * 4 + 3] + col[d * 4 + 3] > 0) idx.push(a, b, d, b, c, d);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.renderOrder = -1; group.add(mesh); return mesh;
  }
  // Where the bamboo stands, and what there is to make when somebody comes near.
  function* laying(list) {
    const spots = new Map(), stand = (p, kind, X, Z, a) => { if (world.blocked(X, Z, 0.2, undefined, 0.3)) return; const k = `${kind} ${p.name}`; if (!spots.has(k)) spots.set(k, { p, kind, at: [] }); spots.get(k).at.push([X, world.height(X, Z), Z, a]); };
    for (const p of list) {
      yield;
      for (let s = 0; s < p.len; s += PIECE) { const to = Math.min(p.len, s + PIECE), [x, z] = spot(p, (s + to) / 2); pieces.push({ p, s, to, x, z, mesh: null, build: () => make(p, s, to) }); }
      for (let s = 6; s < p.len - 4; s += 24) for (const side of [-1, 1]) { const [x, z, ux, uz, l, r] = spot(p, s), v = side * ((side < 0 ? l : r) + 0.4), X = x - uz * v, Z = z + ux * v; if (world.surfaceAt(X, Z) !== 'road') stand(p, p.mark, X, Z, Math.atan2(ux, uz)); }
    }
    for (const p of pow.list) for (let s = 0; s < p.len; s += 24) { const to = Math.min(p.len, s + 24), i = p.s.findIndex(q => q >= (s + to) / 2), q = p.pts[Math.max(0, i)]; pieces.push({ p, s, to, x: q[0], z: q[1], mesh: null, build: () => heap(p, s, to) }); }
    // Yellow discs either side of the top of a powder line, and down its edges further apart.
    for (const p of pow.list) for (let s = 1.5; s < p.len - 4; s += 36) for (const side of [-1, 1]) { const q = spotOnLine(p, s), X = q.x - q.uz * side * (p.half - 0.6), Z = q.z + q.ux * side * (p.half - 0.6); stand(p, 'deep', X, Z, Math.atan2(q.ux, q.uz)); }
    yield;
    // What is built on the runs, and an orange disc, as a park is marked in America, either side of each lip.
    for (const f of park.list) {
      if (f.rail) pieces.push({ p: f.p, x: f.x, z: f.z, mesh: null, build: function* () { return jib(f); } });
      if (f.kind === 'jump') for (const side of [-1, 1]) { const v = side * (f.w + 0.9 * f.h + 0.5), X = f.x - f.uz * v, Z = f.z + f.ux * v; stand(f.p, 'park', X, Z, Math.atan2(f.ux, f.uz)); }
    }
    for (const p of list) { const mine = park.list.filter(f => f.p === p); if (mine.length) parts.push({ p, r: p.len / 2, ...mid(p), mesh: null, build: () => built(mine) }); }
    yield;
    // The way down through a tree run, in pink.
    for (const p of glades()) for (let s = 2; s < p.len - 4; s += 40) for (const side of [-1, 1]) { const q = spotOnLine(p, s), v = side * (s < 5 ? 3 : p.half - 2), X = q.x - q.uz * v, Z = q.z + q.ux * v; stand(p, 'trees', X, Z, Math.atan2(q.ux, q.uz)); }
    yield;
    const m4 = new THREE.Matrix4(), mats = new THREE.MeshLambertMaterial({ vertexColors: true });
    for (const { p, kind, at } of spots.values()) { const m = new THREE.InstancedMesh(poles[kind] ??= pole(DISC[kind]), mats, at.length); at.forEach(([x, y, z, a], i) => m.setMatrixAt(i, m4.makeRotationY(a).setPosition(x, y, z))); m.computeBoundingSphere(); m.visible = false; group.add(m); marks.push({ p, r: p.len / 2, ...mid(p), mesh: m }); }
  }
  const hide = q => { group.remove(q.mesh); q.mesh.traverse(m => m.geometry?.dispose()); q.mesh = null; };
  let job = null, one = null;
  return {
    laying,
    // Each frame, from where you are: what is not there yet is made, the nearest first, a few milliseconds a frame (more with nothing under your feet, just put down somewhere), and the far ones are let go.
    frame(x, z) {
      let best = null, most = SEEN;
      for (const q of pieces) { const d = q.p.off ? Infinity : Math.hypot(q.x - x, q.z - z); if (q.mesh) { q.mesh.visible = d < SEEN; if (d > SEEN * 2) hide(q); } else if (d < most) { most = d; best = q; } }
      const near = q => !q.p.off && Math.hypot(q.x - x, q.z - z) < FAR + q.r;
      for (const q of marks) q.mesh.visible = near(q);
      let whole = null; for (const q of parts) if (q.mesh) q.mesh.visible = near(q); else if (near(q)) whole ??= q;
      const next = () => { one = most < 60 || !whole ? best : whole; best = whole = null; job = one ? one.build() : null; };
      if (!job) next();
      for (const t = performance.now(), long = most < 40 ? TIME * 6 : TIME; job && performance.now() - t < long;) { const n = job.next(); if (n.done) { one.mesh = n.value; job = null; } }
    },
  };
}
