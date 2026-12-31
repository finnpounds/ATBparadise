// The horses as drawn, in the herds (livestock.js) and under you (horseback.js): the same horse, so nothing changes as you get on. The body is the one the legends have
// (legendMesh.js), in the breed's own colours and with no glow, put together as one skin on its bones, so a horse is one draw call. How it goes: each foot is set down and
// carried back under it as fast as the ground goes by, in the order that gait has, and the legs are bent to reach (walk in four beats, trot in pairs, canter in three,
// gallop in four). The orders are a real horse's; how high, how far and how the rider sits are guesses from looking at stills.
import { armsRound } from './mountarms.js';
import { shown, shownBody } from './showing.js';
import * as THREE from 'three';
import { easyBones } from './bones.js';
import { horse, coatOf, shaper, clock } from './legendMesh.js';
import { LIGHT } from './sky.js';
import { HORSES } from './herds.js';
import { STRIDE, BODY } from './horse.js';
import { buildRagdoll, poseRagdoll } from './bikeMesh.js';
import { makeSide, layHand } from './handheld.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x)), mix = (a, b, t) => a + (b - a) * t, UP = V(0, 1, 0), AX = V(1, 0, 0), AZ = V(0, 0, 1);
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const shade = (hex, k) => { const c = new THREE.Color(hex).multiplyScalar(k); return c.getHex(); };

// ---- One horse ----
function looks([, coat, second, look], seed) {
  const dark = shade(coat, 0.8), blot = (x, y, z) => Math.sin(x * 3 + z * 4.1 + seed) + Math.sin(y * 4.7 - z * 2.3 + seed * 1.7) > 0.55, white = 0xf1ece0, points = look === 'blaze' && second < 0x303030;
  if (look === 'fire') return { fire: true, mane: [second, 0xffc24a], nose: 0x0e0a09, coat: (x, y, z) => (y < 1.02 ? coat : dark), low: () => coat };
  return { mane: look === 'paint' ? [0x2b1a12, 0xe9e2d4] : [second, shade(second, 0.82)], nose: look === 'plain' ? shade(coat, 0.45) : 0x6b5148, blaze: look !== 'plain',
    coat: (x, y, z) => (look === 'paint' && blot(x, y, z) ? second : y < 1.02 ? coat : dark),
    low: (x, y) => (look !== 'plain' && y < -0.24 + 0.1 * (seed % 3) ? white : points || look === 'plain' ? shade(coat, 0.55) : coat) };
}
// The flaming steed's (Finn, 2026-12-28: "with enough horse progression you should unlock like a flaming steed"): black, with embers in its legs, and every lock of hair is fire, coloured by how far along it is and
// eaten away at the tips. All in the one material, so it is still one draw call and casts no light of its own (steedfire.js lights the ground). heat: 0 to 1, low in water.
export const heat = { value: 1 }; let F = null;
function fireCoat() {
  const m = coatOf(0xff4a08), was = m.onBeforeCompile; m.userData.strong.value = 0.7;
  m.onBeforeCompile = (s, r) => {
    was(s, r); Object.assign(s.uniforms, LIGHT, { fireHeat: heat });
    s.vertexShader = 'varying float vFlow; varying vec3 vOn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvFlow = flow; vOn = position;\n\ttransformed += flow * vec3( 0.07 * sin( auraClock * 11.0 + position.z * 9.0 + position.y * 5.0 ), 0.05 * sin( auraClock * 13.0 + position.z * 7.0 ), 0.05 * sin( auraClock * 9.0 + position.y * 8.0 ) );');
    s.fragmentShader = 'uniform float fireHeat; varying float vFlow; varying vec3 vOn;\n' + s.fragmentShader.replace('float edge =', `if ( vFlow > 0.001 ) {
		float lick = sin( vOn.y * 23.0 - auraClock * 15.0 + vOn.x * 17.0 ) * sin( vOn.z * 19.0 + auraClock * 11.0 + vOn.y * 7.0 ), at = vFlow + 0.24 * lick + 0.55 * ( 1.0 - fireHeat );
		if ( at > 0.86 ) discard;
		diffuseColor.rgb = vec3( 0.0 );
		totalEmissiveRadiance += mix( mix( vec3( 1.0, 0.78, 0.3 ), vec3( 1.0, 0.33, 0.03 ), smoothstep( 0.02, 0.42, at ) ), vec3( 0.62, 0.05, 0.01 ), smoothstep( 0.45, 0.86, at ) );
	} else {
		float crack = abs( sin( vOn.y * 13.0 + 2.2 * sin( vOn.z * 9.0 + vOn.x * 15.0 ) ) + 0.6 * sin( vOn.z * 17.0 + vOn.y * 6.0 ) );
		totalEmissiveRadiance += vec3( 1.0, 0.24, 0.02 ) * fireHeat * ( 1.0 - smoothstep( 0.0, 0.16, crack ) ) * ( 1.0 - smoothstep( 0.25, 1.1, vOn.y ) ) * ( 0.7 + 0.3 * sin( auraClock * 3.0 + vOn.y * 5.0 ) );
	}
	float edge = ( vFlow > 0.001 ? 0.0 : 1.0 ) *`);
  };
  m.customProgramCacheKey = () => 'flamingsteed';
  return m;
}
const skins = new Map(); let M = null;
// Every part's skin moved into one, each corner held by the part (bone) it was on.
function oneSkin(a, key) {
  a.root.updateMatrixWorld(true);
  const parts = []; a.root.traverse(o => { if (o.isMesh) parts.push(o); });
  const bones = parts.map(m => m.parent).filter((b, i, l) => l.indexOf(b) === i);
  let g = skins.get(key);
  if (!g) {
    g = new THREE.BufferGeometry(); const P = [], N = [], C = [], F = [], I = [], B = [], W = [], n3 = new THREE.Matrix3();
    for (const m of parts) {
      const q = m.geometry, first = P.length / 3, p = V(), b = bones.indexOf(m.parent); n3.getNormalMatrix(m.matrixWorld);
      for (let i = 0; i < q.attributes.position.count; i++) {
        p.fromBufferAttribute(q.attributes.position, i).applyMatrix4(m.matrixWorld); P.push(p.x, p.y, p.z);
        p.fromBufferAttribute(q.attributes.normal, i).applyMatrix3(n3).normalize(); N.push(p.x, p.y, p.z);
        C.push(q.attributes.color.getX(i), q.attributes.color.getY(i), q.attributes.color.getZ(i)); F.push(q.attributes.flow.getX(i)); B.push(b, 0, 0, 0); W.push(1, 0, 0, 0);
      }
      for (let i = 0; i < q.index.count; i++) I.push(first + q.index.getX(i));
    }
    for (const [k, l, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['flow', F, 1], ['skinWeight', W, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, n));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(B, 4)); g.setIndex(I); skins.set(key, g);
  }
  for (const m of parts) { m.parent.remove(m); m.geometry.dispose(); }
  const skin = new THREE.SkinnedMesh(g, parts[0].material); a.root.add(skin); skin.updateMatrixWorld(true); skin.bind(easyBones(new THREE.Skeleton(bones))); skin.castShadow = true;
  skin.boundingSphere = new THREE.Sphere(V(0, 1.2, 0), 2.3); skin.boundingBox = new THREE.Box3(V(-1.6, -0.5, -2.2), V(1.6, 3.2, 2.2));
  return skin;
}
export function buildHorse(breed, seed = 0, k = 1) {
  if (!M) { M = coatOf(0); M.userData.strong.value = 0; }
  const kind = seed % 3, a = horse(breed === 'flame' ? F ??= fireCoat() : M, looks(HORSES[breed] ?? HORSES.bay, kind), breed === 'garron' || breed === 'haflinger');
  a.skin = oneSkin(a, `${breed}${kind}`); a.k = (a.scale === 1.16 ? 1.0 : 1.04) * k; a.root.scale.setScalar(a.k);
  // Each leg's two bones as they stand, for bending them: how long, and which way they point (in the plane it walks in).
  const hoof = 0.085; a.legs.forEach((l, i) => {
    const y = l.knee.position.y, z = l.knee.position.z, low = -(l.hip.position.y + y) + 0.01, fz = l.front ? 0.055 : 0.1;
    Object.assign(l, { u: Math.hypot(y, z), ua: Math.atan2(z, y), l: Math.hypot(low, fz), la: Math.atan2(fz, low), restZ: z + fz, left: i % 2 === 1, at: [0, 0], was: null });
  });
  a.mix = { stand: 1, walk: 0, trot: 0, canter: 0, gallop: 0 }; a.air = 0; a.tuck = 0; a.rail = 0; a.skid = 0; a.stomp = 0; a.rear = 0; a.t = seed; a.hoof = hoof;
  return a;
}

// When in a stride each foot comes down (left hind, right hind, left fore, right fore), how much of the stride it is down for, and how high it is lifted.
const GAITS = {
  walk: { down: [0, 0.5, 0.25, 0.75], duty: 0.62, lift: 0.13, bob: 0.018, beats: 2, rock: 0.012, nod: 0.09 }, trot: { down: [0, 0.5, 0.5, 0], duty: 0.44, lift: 0.2, bob: 0.05, beats: 2, rock: 0, nod: 0.02 },
  canter: { down: [0.3, 0, 0.58, 0.3], duty: 0.34, lift: 0.3, bob: 0.075, beats: 1, rock: 0.085, nod: 0.13 }, gallop: { down: [0.12, 0, 0.55, 0.42], duty: 0.23, lift: 0.36, bob: 0.085, beats: 1, rock: 0.1, nod: 0.17 },
};
// The feet that came down between two moments of the stride: [[which (0, 1 hind; 2, 3 fore), how hard], ...] (horseback.js: the hoofbeats).
export const beats = (gait, from, to) => GAITS[gait] ? GAITS[gait].down.flatMap((d, i) => Math.floor(to - d) > Math.floor(from - d) ? [[i, { walk: 0.35, trot: 0.5, canter: 0.7, gallop: 0.85 }[gait]]] : []) : [];
const part = x => x - Math.floor(x);
function footAt(G, name, l, phase) {                              // [how far on from under its hip, how high]
  const p = part(phase - G.down[(l.front ? 2 : 0) + (l.left ? 0 : 1)]), reach = G.duty * STRIDE[name] / 2;
  if (p < G.duty) return [reach * (1 - 2 * p / G.duty), 0];
  const q = (p - G.duty) / (1 - G.duty); return [-reach * Math.cos(Math.PI * q), G.lift * Math.sin(Math.PI * Math.min(1, q * 1.08)) ** 1.3 * (l.front ? 1 : 0.8)];
}
function bend(l, z, y) {                                          // the foot to z on from where it stands and y up: the hip and the knee to suit
  const tz = l.restZ + z, ty = -l.hip.position.y + 0.01 + y; let d = Math.hypot(tz, ty); const most = (l.u + l.l) * 0.998, a = Math.atan2(tz, ty); d = clamp(d, Math.abs(l.u - l.l) + 0.05, most);
  const in1 = Math.acos(clamp((l.u * l.u + d * d - l.l * l.l) / (2 * l.u * d), -1, 1)) * (l.front ? -1 : 1);                 // a foreleg's knee goes on, a hind's hock back
  const u = a + in1, kz = l.u * Math.sin(u), ky = l.u * Math.cos(u), low = Math.atan2(Math.sin(a) * d - kz, Math.cos(a) * d - ky);
  l.hip.rotation.x = u - l.ua; l.knee.rotation.x = low - l.la - l.hip.rotation.x;
}
// s: { gait, stride (whole strides gone), speed, nod (0 up, 1 grazing), look, air (off the ground), rise (m/s up), tuck (0 to 1: in a flip), rail, push (0 to 1: on a rail, how far through a push), skid (rad it goes sideways, drifting), rear (0 to 1, up on its hind legs), stomp, sit (0 to 1: sat up on a chairlift as a person sits) }. Only the horse's own shape: whoever calls puts it somewhere.
export function poseHorse(a, s, dt) {
  a.t += dt; const soft = r => 1 - Math.exp(-r * dt), t = a.t; let bob = 0, rock = 0, nodding = 0;
  a.air += ((s.air ? 1 : 0) - a.air) * soft(s.air ? 16 : 22); a.tuck += ((s.tuck ? 1 : 0) - a.tuck) * soft(14);
  a.rail += ((s.rail ? 1 : 0) - a.rail) * soft(16); a.skid += (clamp(s.skid ?? 0, -1.3, 1.3) - a.skid) * soft(14); a.stomp += ((s.stomp ? 1 : 0) - a.stomp) * soft(20); a.rear = s.rear ?? 0;
  const brace = Math.min(1, Math.abs(a.skid) / 0.6), rearing = ease(a.rear), tall = rearing * REARED, sit = 0.9;
  for (const k in a.mix) a.mix[k] += ((s.gait === k ? 1 : 0) - a.mix[k]) * soft(9);
  const sum = Object.values(a.mix).reduce((n, v) => n + v, 0), feet = a.legs.map(() => [0, 0]);
  for (const k in GAITS) {
    const w = a.mix[k] / sum, G = GAITS[k]; if (w < 0.004) continue;
    a.legs.forEach((l, i) => { const f = footAt(G, k, l, s.stride); feet[i][0] += f[0] * w; feet[i][1] += f[1] * w; });
    const p = s.stride * Math.PI * 2; bob += w * G.bob * Math.cos(p * G.beats - 0.6); rock += w * G.rock * Math.sin(p - 0.5); nodding += w * G.nod * Math.sin(p * (k === 'walk' ? 2 : 1) - 0.9);
  }
  const rise = clamp((s.rise ?? 0) / 8, -1, 1), up = Math.max(0, rise), dn = Math.max(0, -rise);
  const sat = ease(s.sit ?? 0), put = (to, up1, l, f, u, k) => { const c = Math.cos(SAT), q = Math.sin(SAT); return [mix(to, f * c + u * q - l.restZ, k), mix(up1, u * c - f * q + l.hip.position.y - 0.01, k)]; };
  a.legs.forEach((l, i) => {
    const o = l.left ? 0.06 : -0.06, fly = l.front ? [mix(0.12, 0.5, dn) + 0.1 * up + o, mix(0.52, 0.16, dn)] : [mix(-0.12, -0.62, up) + 0.4 * dn + o, mix(0.3, 0.22, up)], ball = l.front ? [0.1 + o, 0.62] : [0.28 + o, 0.55];
    const line = l.front ? [0.3 + (l.left ? 0.2 : -0.06), 0.2] : [0.06 + (l.left ? -0.06 : 0.2), 0.2];           // on a rail: low, one foot before the other, all in a line
    if (s.push && i === 1) { const q = Math.min(1, s.push), on = Math.sin(Math.PI * q); line[0] = mix(line[0], 0.34 - 1.15 * q, on); line[1] = mix(line[1], 0.2 * Math.abs(2 * q - 1), on); }      // one hind leg down beside it and back, as you push a skateboard
    const z = mix(mix(mix(feet[i][0], fly[0], a.air), ball[0], a.tuck), line[0], a.rail), y = mix(mix(mix(feet[i][1], fly[1], a.air), ball[1], a.tuck), line[1], a.rail); let to = z, up1 = y - bob * (1 - a.air);
    if (brace > 0.01) { to = mix(to, (l.front ? 0.34 : 0.3) + (l.left ? 0.08 : -0.08) + 0.25 * feet[i][0], 0.8 * brace); up1 = mix(up1, 0.12 + 0.25 * feet[i][1], 0.8 * brace); }     // drifting: all four set out before it, scrabbling
    if (a.stomp > 0.01) { to = mix(to, l.front ? 0.12 : -0.04, a.stomp); up1 = mix(up1, 0.02, a.stomp); }
    if (rearing > 0.001) {
      if (l.front) { const paw = Math.sin(t * 7 + (l.left ? 0 : 2.4)); to = mix(to, 0.36 + 0.14 * paw, rearing); up1 = mix(up1, 0.62 + 0.13 * paw, rearing); }     // the forelegs paw the air
      else {                                                                                  // the hind ones stay under it, stepping: straight down in the world, which is well back to a body stood on end
        const h = l.hip.position.y, step = feet[i][0] * 0.8, lift = -h * sit + feet[i][1] * 0.7, c = Math.cos(tall), q = Math.sin(tall); to = mix(to, step * c + lift * q - l.restZ, rearing); up1 = mix(up1, lift * c - step * q + h - 0.01, rearing);
      }
    }
    // Sat: hind legs out over the edge and dangling, forelegs on the safety bar.
    if (sat > 0.001) { const swing = 0.07 * Math.sin(t * 1.9 + (l.left ? 0 : 1.7)); [to, up1] = l.front ? put(to, up1, l, 0.62, -0.62, sat) : put(to, up1, l, 0.62 + swing, -0.5 - 0.3 * Math.abs(swing), sat); }
    bend(l, to, up1);
    l.hip.rotation.z = -a.rail * l.hip.position.x * 1.1 - 0.22 * a.skid * (1 - rearing);
  });
  const nod = s.nod ?? 0, breathe = 1 + 0.01 * Math.sin(t * 1.7), go = a.mix.canter + a.mix.gallop;
  a.inner.position.y = bob * (1 - a.air) - 0.2 * a.rail - 0.12 * brace; a.tip.rotation.x = -rock * (1 - a.air); a.tip.rotation.z = 0.07 * a.rail * Math.sin(t * 5.3); a.body.scale.set(breathe, breathe, 1);
  const stretch = 0.12 * a.mix.canter + 0.34 * a.mix.gallop;
  a.neck.rotation.set(mix(a.up[0] + stretch, 1.62, nod) + nodding * (1 - a.air) + 0.1 * a.air * dn - 0.12 * a.air * up + 0.3 * a.tuck + 0.35 * rearing + 0.62 * sat - 0.12 * brace, (s.look ?? 0) * 0.55 + 0.3 * a.skid, 0);
  a.head.rotation.set(a.up[1] - stretch * 0.75 + 0.1 * nod - nodding * 0.5 + 0.3 * a.tuck, (s.look ?? 0) * 0.45, 0);
  a.tail.rotation.set(-0.5 + 0.12 * a.mix.trot + 0.5 * go + 0.45 * a.air + 0.3 * brace, 0.2 * Math.sin(t * 1.3) * (1 - go) + 0.07 * Math.sin(s.stride * 6.283), 0);
}
const REARED = 0.98, SAT = 1.12;                                              // rad it stands up to
export const topline = a => 1.5 * a.k;                            // how high its back is

// ---- You, on one ----
const THIGH = 0.44, SHIN = 0.47, UPPER = 0.31, FORE = 0.34, SPINE = 0.48;       // m, as the thrown rider's (bikeMesh.js)
function joint2(a, c, l1, l2, toward) {
  const d = c.clone().sub(a), most = (l1 + l2) * 0.995; let l = d.length(); if (l > most) { d.multiplyScalar(most / l); l = most; }
  const u = d.clone().normalize(), along = (l1 * l1 - l2 * l2 + l * l) / (2 * l), out = Math.sqrt(Math.max(0, l1 * l1 - along * along)), side = toward.clone().addScaledVector(u, -toward.dot(u)).normalize();
  return [a.clone().addScaledVector(u, along).addScaledVector(side, out), a.clone().add(d)];
}
// The striped blanket, over its back and down both sides; and the rope: halter and reins.
const STRIPES = [0xb5402f, 0xf0e2c0, 0x2f6f7a, 0xf0e2c0, 0xb5402f, 0xe0a33a, 0xb5402f];
function blanket() {
  const pos = [], col = [], c = new THREE.Color(), n = 14, m = 14, at = (i, j) => { const t = (i / n - 0.5) * 3, z = mix(-0.34, 0.36, j / m), top = 1.21 + 0.015 * Math.sin(j); return [Math.sin(t) * 0.302, top + Math.cos(t) * 0.345, z]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { c.set(STRIPES[Math.floor(i / 2)]); if (j === 0 || j === m - 1) c.set(0xf0e2c0); const [a, b, d, e] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; for (const p of [a, d, b, a, e, d]) { pos.push(...p); col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
export function createRiderOn({ scene, who, behind = 0 }) {     // behind: m back from where a rider sits, somebody riding along: no reins, hands on the one in front, and s.sleep, 0 to 1
 
  let body = null, key = '', on = null; const at = {}, eye = V(), look = V(), cloth = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), rug = new THREE.Mesh(blanket(), cloth), rope = new THREE.MeshLambertMaterial({ color: 0x3f7fa6 }), group = new THREE.Group();
  rug.receiveShadow = true; scene.add(group); group.visible = false;
  const S = shaper(), blue = 0x3f7fa6; for (const [z, y, w, h] of [[0.31, -0.2, 0.079, 0.105], [0.07, -0.035, 0.112, 0.152]]) S.tube([[0, y, z - 0.012, w, h], [0, y - 0.004, z + 0.012, w, h]], blue, 12);
  for (const s of [-1, 1]) S.rod([[s * 0.1, -0.07, 0.07], [s * 0.095, -0.14, 0.2], [s * 0.078, -0.22, 0.31]], 0.012, 0.012, blue, 5);
  const halter = S.mesh(cloth), reins = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 5).translate(0, 0.5, 0), rope); group.add(shown(m)); return m; });
  shown(rug); shown(halter); shownBody(() => on && body);      // for the friends you ride with; the horse itself goes as numbers (livestock.js `sent`), since they have the same one
  // The left hand lets the rope go for a sip, a drag or a bite (Finn, 2026-12-26: "you can drink and smoke on the horse"), as it does the bars on a bike (handheld.js makeSide). `space` is the horse's own.
  const space = new THREE.Group(), side = behind ? null : makeSide(space), mouth = V(), pocket = V(); let smokeAt = null; space.matrixAutoUpdate = false; group.add(space); if (side) shown(side.held.mesh);
  const L = { fold: 0.1, stand: 0, t: 0 }, m4 = new THREE.Matrix4(), dn = V();
  const dress = () => { const w = who(), k = JSON.stringify(w ?? null); if (body && k === key) return; if (body) { group.remove(body); body.userData.limbs[1].fist?.removeFromParent(); } key = k; body = buildRagdoll(w); body.traverse(o => { if (o.isMesh) o.castShadow = true; }); group.add(body); };
  return {
    group, joints: at, smokeAt: () => smokeAt,
    hold(H) { if (!body) return; armsRound(body, at, H); if (H) for (const r of reins) r.visible = false; },   // something to shoot with in both hands (mounted.js), the reins let go
    up(a) { dress(); on = a; group.visible = true; if (behind) return; a.body.add(rug); a.head.add(halter); },
    off() { group.visible = false; rug.removeFromParent(); halter.removeFromParent(); side?.held.clear(); smokeAt = null; on = null; },
    // s as poseHorse's, and { mount: 0 to 1, getting on; slack; hand: what rideSmoke says is in it (activities.js), or null }. The horse has been put where it is and posed.
    pose(s, dt, { firstPerson = false } = {}) {
      dress(); const a = on, k = body.userData.k, soft = r => 1 - Math.exp(-r * dt); L.t += dt; a.root.updateMatrixWorld(true);
      const go = a.mix.gallop, can = a.mix.canter, trot = a.mix.trot, p = s.stride * Math.PI * 2, air = a.air * (1 - a.tuck);
      // Up out of the seat for a gallop and a jump, folded over the neck; tucked in tight when it goes over.
      L.fold += (0.06 + 0.1 * trot + 0.22 * can + 0.72 * go + 0.55 * air * (s.rise > 0 ? 1 : 0.35) + 0.8 * a.tuck + 0.55 * a.rear * (1 - a.air) + 0.2 * a.stomp - L.fold) * soft(10); L.stand += (0.1 * go + 0.03 * can + 0.09 * air + 0.05 * trot * Math.max(0, Math.cos(p)) - L.stand) * soft(12);
      const seat = V(0, 1.6 + L.stand - 0.03 * can * Math.cos(p), -0.02 - 0.1 * L.fold), give = 0.03 * Math.sin(p - 0.8) * (can + go);
      const nod = behind ? s.sleep ?? 0 : 0; if (behind) { seat.z -= behind; L.fold += (0.08 + 0.2 * nod - L.fold) * 0.5; }
      const spine = V(0.02 * Math.sin(p * 0.5) * a.mix.walk + nod * (0.16 + 0.03 * Math.sin(L.t * 1.3)) + 0.16 * a.skid, Math.cos(L.fold + give), Math.sin(L.fold + give)).normalize(), chest = V(1, 0, 0), front = chest.clone().cross(spine).normalize();
      const pelvis = seat, neck = pelvis.clone().addScaledVector(spine, SPINE * k), sight = V(0.25 * nod, -0.1 - 0.08 * L.fold - 0.75 * nod, 1).normalize(), head = neck.clone().addScaledVector(spine.clone().lerp(UP, 0.65).normalize(), 0.2 * k).addScaledVector(sight, 0.05);
      Object.assign(at, { pelvis, neck, head });
      for (const q of [1, -1]) {                                  // q 1: its own left, which is +x
        const K = q > 0 ? 'L' : 'R', hip = pelvis.clone().add(V(0.1 * k * q, -0.02, 0)), foot = V(0.36 * q, 0.86 + 0.1 * L.stand + 0.16 * a.tuck, 0.02 - 0.24 * L.fold - behind * 0.8);
        const [knee, end] = joint2(hip, foot, THIGH * k, SHIN * k, V(0.75 * q, 0.1, 0.75)); at['hip' + K] = hip; at['knee' + K] = knee; at['foot' + K] = end;
        const sh = neck.clone().add(V(0.19 * k * q, 0, 0)).addScaledVector(spine, -0.06 * k), hand = V(0.1 * q, 1.7 + 0.04 * L.fold, 0.36 + 0.3 * L.fold + 0.05 * Math.sin(p - 0.9) * (can + go + a.mix.walk));
        if (behind) hand.set(0.15 * q, 1.86 - 0.12 * nod, 0.24 - behind);
        if (s.wave) hand.lerp(sh.clone().add(V(0.35 * q, 0.42, 0.1)), q < 0 ? s.wave : 0);
        const [elbow, he] = joint2(sh, hand, UPPER * k, FORE * k, V(0.55 * q, -0.7, -0.5)); at['shoulder' + K] = sh; at['elbow' + K] = elbow; at['hand' + K] = he;
      }
      let up = null; smokeAt = null;
      if (side) {
        const lift = s.hand?.lift ?? 0; mouth.copy(head).addScaledVector(sight, 0.1 * k); mouth.y -= 0.05 * k; pocket.copy(neck).addScaledVector(spine, -0.32 * k).addScaledVector(front, 0.1 * k); pocket.x += 0.17 * k;
        up = side.step(s.mount < 1 ? null : s.hand ?? null, dt, { s: 1, k, shoulder: at.shoulderL, rest: at.handL.clone(), pocket, mouth, lift, eyes: firstPerson, upper: UPPER * k, fore: FORE * k, away: [0.35, 0.5, 1] });
        if (up) { at.handL = at.handL.clone().lerp(up.wrist, up.raise); at.elbowL = at.elbowL.clone().lerp(up.elbow, up.raise); }
      }
      // Getting on: up from its near side, a leg over its back.
      const m = s.mount ?? 1; if (m < 1) { const e = ease(m), away = 1 - e, arc = Math.sin(Math.PI * m); for (const j in at) at[j].add(V(0.85 * away, -0.72 * away + 0.34 * arc, 0.12 * away)); for (const j of ['kneeR', 'footR']) at[j].add(V(0.35 * arc, 0.55 * arc, -0.4 * arc)); }
      m4.copy(a.inner.matrixWorld); for (const j in at) at[j].applyMatrix4(m4); space.matrix.copy(m4); space.matrixWorldNeedsUpdate = true;
      poseRagdoll(body, j => { const q = at[j]; return [q.x, q.y, q.z]; }); body.userData.head.visible = !firstPerson;
      if (side) {                                                 // a hand with fingers for as long as there is something in it
        const l = body.userData.limbs[1], out = !!up && up.raise > 0.05; if (out && !l.fist) { l.makeFist(); space.add(l.fist); } if (l.fist) { l.fist.visible = out; if (out) layHand(l.fist, up); } l.hand.scale.setScalar(out ? 0.62 : 1);
        if (up && side.held.k > 0.9 && side.held.smoking) { space.updateMatrixWorld(true); smokeAt = { tip: space.localToWorld(side.held.tip()), mouth: space.localToWorld(mouth.clone().addScaledVector(sight, 0.05)) }; }
      }
      look.copy(sight).transformDirection(m4); eye.copy(at.head).addScaledVector(look, 0.1).addScaledVector(dn.set(0, 1, 0).transformDirection(m4), 0.05);
      armsRound(body, at, null); reins.forEach((r, i) => { const q = i ? -1 : 1, from = at[i || up?.raise > 0.2 ? 'handR' : 'handL'], to = V(q * 0.08, -0.22, 0.31).applyMatrix4(a.head.matrixWorld), d = to.sub(from), l = d.length(); r.visible = m >= 1 && !behind; r.position.copy(from); r.scale.set(1, l, 1); r.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); });
    },
    eyes: { updateMatrixWorld() {}, userData: { eye: { getWorldPosition: v => v.copy(eye) } } },
  };
}

// Puts a horse where its rules (horse.js) have it: leaned into its turns, feet to the wall when it runs along one, over and over in a flip, round in a spin, and stood on its hind legs.
const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), mid = V(0, 1.15, 0), mid2 = V(), basis = new THREE.Matrix4(), fw = V(), upw = V(), sidew = V();
export function placeHorse(a, h, dt) {
  const soft = r => 1 - Math.exp(-r * dt), w = h.wall; a.onWall = (a.onWall ?? 0) + ((w ? 1 : 0) - (a.onWall ?? 0)) * soft(w ? 18 : 12); if (w) a.wall = [w.nx, w.nz];
  a.nose = (a.nose ?? 0) + ((h.grounded || h.rail ? h.pitch : w ? 0 : clamp(h.vy * 0.045, -0.42, 0.4)) - (a.nose ?? 0)) * soft(9);
  fw.set(Math.sin(h.heading), 0, Math.cos(h.heading)); upw.copy(UP);
  if (a.onWall > 0.01) { upw.set(a.wall[0], 0, a.wall[1]).multiplyScalar(Math.sin(1.12 * a.onWall)).addScaledVector(UP, Math.cos(1.12 * a.onWall)); }
  fw.addScaledVector(upw, -fw.dot(upw)).normalize(); sidew.copy(upw).cross(fw); basis.makeBasis(sidew, upw, fw); q0.setFromRotationMatrix(basis);
  q0.multiply(q1.setFromAxisAngle(AZ, h.lean)).multiply(q1.setFromAxisAngle(AX, -a.nose));
  const p = a.root.position.set(h.x, h.y - 0.02 - 0.1 * h.land, h.z);
  if (a.onWall > 0.01) { p.x -= a.wall[0] * (BODY - 0.04) * a.onWall; p.z -= a.wall[1] * (BODY - 0.04) * a.onWall; p.y += 0.75 * a.onWall; }
  if (h.flip) {
    const [f, side] = h.flipWay; q1.setFromAxisAngle(side ? AZ : AX, side ? -side * h.flip : f * h.flip);
    const c = mid.clone().multiplyScalar(a.k), d = c.clone().sub(c.clone().applyQuaternion(q1)).applyQuaternion(q0); p.add(d); q0.multiply(q1);
  }
  if (h.spin) q0.multiply(q1.setFromAxisAngle(UP, h.spin));
  if (h.rear) {                                                    // about its hips, which come down to where the hind legs hold them
    const l = a.legs.find(l => !l.front).hip.position, c = mid2.set(0, l.y, l.z).multiplyScalar(a.k); q1.setFromAxisAngle(AX, -REARED * ease(h.rear));
    p.add(c.clone().sub(c.clone().applyQuaternion(q1)).applyQuaternion(q0)); p.y -= 0.1 * l.y * a.k * ease(h.rear); q0.multiply(q1);
  }
  if (h.sit > 0) {                                                 // sat on something at (h.x, h.y, h.z), stood on end about its hips
    const l = a.legs.find(l => !l.front).hip.position, e = ease(h.sit), c = mid2.set(0, l.y, l.z).multiplyScalar(a.k); q1.setFromAxisAngle(AX, -SAT * e); q0.multiply(q1);
    p.sub(c.clone().applyQuaternion(q0).multiplyScalar(e)); p.y += 0.02 * e;
  }
  a.root.quaternion.copy(q0);
}
