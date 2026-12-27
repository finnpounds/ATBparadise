// What your friends see you do (Finn, 2026-12-26: "you can't see the other player doing anything, like playing kendama or, shooting things or any
// of that in real time"). Nothing here knows any one activity. Whatever is drawn for you to use, hold, wear, throw or ride in is named once, where it
// is made:
//
//   shown(mesh)                       your friends see it whenever you do: where it is, and what it looks like
//   shown(line, { line: true })       a string or a fishing line, whose points move (or line: () => [points, in the world])
//   shown(mesh, { game: false })      not in a game with friends (friendgames.js), which draws it itself
//   shownBody(() => figure)           a figure of peopleMesh.js person() that is you, for something with one of its own (the glider, the sauna)
//                                     or one of bikeMesh.js buildRagdoll() (thrown off the bike, skiing)
//   shown(mesh, { when: () => ... })  only then: a sailboat while you have the tiller. { riding: true }: on the bike too (the rail cart, a T-bar)
//   group.userData.nudge = 0.5        drawn that many metres too far ahead for an arm to reach (a bow, for your own eyes)
//   grown(group, 2)                   things drawn half size, half as far (paintgame.js), are sent at their real size
//   mesh.userData.mine = true         hidden only from your own eyes (your head and chest in a canoe): sent all the same
//   handAt(object, s)                 where a hand is, for a thing drawn with no hand of makeOwnHand's on it (s: 1 the left, -1 the right)
//
// A part that moves by itself (a gun's lever, a pouch, a paddle on a boat) is shown() too; whatever is in a shown thing and isn't, is taken to be stiff.
// What a thing looks like goes once, over the sure channel, as one mesh in its colours; then only where it is, twenty times a second, over the quick
// one. So a new activity, or a new kind of disc or gun, needs nothing on the friends' side. party.js sends and draws; net.js carries.
import * as THREE from '../vendor/three.module.js';

export const HZ = 20;                 // times a second it is sent, only while there is something to see
export const BEHIND = 130;            // ms a friend is drawn behind what has come, so it runs smoothly over what comes late or not at all
const QUIET = 700;                    // ms with nothing heard before what was shown is put away
const MOST = 40, FAR = 400;           // things at a time; metres from you
const VERTS = 24000, PIECE = 16000;   // the most corners a thing may have; characters of a shape in one message
const MM = 1000, QU = 2000;           // places go in millimetres, turns in 2000ths

// ---- What is named ----
const known = new WeakMap(), refs = new Set(), hands = new Set(), bodies = [];
let count = 0;
export function shown(o, { line = false, game = true, riding = false, when = null } = {}) {
  if (!known.has(o)) { known.set(o, { n: ++count, line, game, riding, when, sig: 0, key: null, at: -1e9 }); refs.add(new WeakRef(o)); }
  return o;
}
export const shownBody = get => { bodies.push(get); };
export const grown = (o, by) => { o.userData.grow = by; return o; };
const marks = new WeakMap();
export function handAt(o, s = 0) { marks.set(o, s); hands.add(new WeakRef(o)); return o; }
// The same, made for you: a hand in a group carried before the camera (ahead is -z), the thumb up; or the left one flat under what it bears.
export function handMark(group, s, x, y, z, under = false) {
  const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(0, Math.PI, under ? Math.PI : -s * Math.PI / 2); group.add(o); return handAt(o, s);
}

// Whether it is seen, up through all it hangs on to the scene itself; and what stands for a different size on the way (grown).
function seen(o, scene) {
  let g = null;
  for (let q = o; ; q = q.parent) {
    if (!q.visible && !q.userData.mine) return null;
    if (q.userData.grow || q.userData.nudge) g = q;
    if (!q.parent) return q === scene ? { g } : null;
  }
}
const each = function* (set) { for (const r of set) { const o = r.deref(); if (o) yield o; else set.delete(r); } };

const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), O = new THREE.Vector3(), N3 = new THREE.Matrix3(), C = new THREE.Color();
const int = (v, k) => Math.round(v * k) || 0;
const vec = (out, v) => { out.push(int(v.x, MM), int(v.y, MM), int(v.z, MM)); };
const quat = (out, q) => { out.push(int(q.x, QU), int(q.y, QU), int(q.z, QU), int(q.w, QU)); };
// Its place in the world, at its real size.
function placed(o, g) {
  M.copy(o.matrixWorld);
  if (g?.userData.nudge) { O.setFromMatrixColumn(g.matrixWorld, 2).multiplyScalar(g.userData.nudge); M.premultiply(M2.makeTranslation(O.x, O.y, O.z)); }
  if (g?.userData.grow) { O.setFromMatrixPosition(g.matrixWorld); const k = g.userData.grow; M.premultiply(M2.makeTranslation(-O.x, -O.y, -O.z)).premultiply(M2.makeScale(k, k, k)).premultiply(M2.makeTranslation(O.x, O.y, O.z)); }
  return M;
}

// ---- What a thing looks like ----
// Glows, shadows and the like are left out; a flame named by itself (glow) is not.
const solid = (m, glow) => m && m.visible !== false && !(m.transparent && m.opacity < 0.35) && m.depthTest !== false && m.colorWrite !== false && (glow || m.blending !== THREE.AdditiveBlending);
const paintOf = o => Array.isArray(o.material) ? o.material[0] : o.material;
function pieces(o, list = [], first = true) {
  if (!first && (!o.visible && !o.userData.mine || known.has(o))) return list;
  if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry.attributes.position?.count && solid(paintOf(o), first)) list.push(o);
  for (const c of o.children) pieces(c, list, false);
  return list;
}
// A number for how it looks now: other pieces, or other colours, and it is another shape.
const mixIn = (h, v) => Math.imul(h ^ v, 16777619) >>> 0;
function signature(list) {
  let h = 2166136261;
  for (const o of list) { const c = paintOf(o).color; h = mixIn(h, o.geometry.id); h = mixIn(h, o.geometry.attributes.color?.version ?? 0); if (c) h = mixIn(h, (c.r * 31 | 0) << 10 | (c.g * 31 | 0) << 5 | c.b * 31 | 0); }
  return h;
}
// The one colour that stands for a picture (a kendama's maple).
const means = new WeakMap();
function meanOf(map) {
  const img = map.image;
  if (!img) return null;
  if (means.has(img)) return means.get(img);
  let d = img.data;
  try {
    if (!d) { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 8, 8); d = g.getImageData(0, 0, 8, 8).data; }
  } catch { /* a picture from elsewhere can't be read */ }
  const sum = [0, 0, 0]; let n = 0;
  if (d) for (let i = 0, step = Math.max(1, d.length >> 13) * 4; i + 2 < d.length; i += step, n++) for (let k = 0; k < 3; k++) sum[k] += d[i + k];
  const c = n ? new THREE.Color().setRGB(sum[0] / n / 255, sum[1] / n / 255, sum[2] / n / 255, THREE.SRGBColorSpace) : null;
  means.set(img, c);
  return c;
}
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
const from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const byte = v => Math.round(255 * Math.sqrt(Math.max(0, Math.min(1, v))));
// All its pieces as one: corners (16 bits an axis), which way each faces, its colour, and the triangles. Null if there is nothing, or far too much.
export function packShape(o, list = pieces(o)) {
  let nv = 0, ni = 0, most = 1e-6;
  for (const { geometry: g } of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  if (!nv || nv > VERTS || ni > VERTS * 6) return null;
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 3), col = new Uint8Array(nv * 3), idx = new Uint16Array(ni);
  o.updateWorldMatrix(true, true);
  let v = 0, t = 0;
  for (const m of list) {
    const g = m.geometry, { position: p, normal: n, color: c } = g.attributes, mat = paintOf(m), pic = mat.map && meanOf(mat.map), count = g.index ? g.index.count : p.count;
    M2.identity(); for (let q = m; q !== o; q = q.parent) M2.premultiply(q.matrix);       // up to o itself, never through the world: a flame just lit has no size yet
    N3.getNormalMatrix(M2);
    const over = M2.determinant() < 0;                       // a mirrored piece: its triangles the other way round
    for (let i = 0; i < p.count; i++) {
      const w = (v + i) * 3;
      P.fromBufferAttribute(p, i).applyMatrix4(M2); pos[w] = P.x; pos[w + 1] = P.y; pos[w + 2] = P.z;
      most = Math.max(most, Math.abs(P.x), Math.abs(P.y), Math.abs(P.z));
      if (n) { P.fromBufferAttribute(n, i).applyMatrix3(N3).normalize(); nor[w] = P.x * 127; nor[w + 1] = P.y * 127; nor[w + 2] = P.z * 127; }
      C.copy(mat.color ?? WHITE); if (pic) C.multiply(pic);
      if (c && mat.vertexColors) { C.r *= c.getX(i); C.g *= c.getY(i); C.b *= c.getZ(i); }
      col[w] = byte(C.r); col[w + 1] = byte(C.g); col[w + 2] = byte(C.b);
    }
    for (let i = 0; i < count; i++) { const e = i % 3, j = over && e ? i + (e === 1 ? 1 : -1) : i; idx[t + i] = v + (g.index ? g.index.getX(j) : j); }
    v += p.count; t += count;
  }
  const at = new Int16Array(nv * 3); for (let i = 0; i < at.length; i++) at[i] = Math.round(pos[i] / most * 32767);
  const head = new Uint8Array(12), D = new DataView(head.buffer); D.setUint32(0, nv, true); D.setUint32(4, ni, true); D.setFloat32(8, paintOf(list[0]).isMeshBasicMaterial ? -most : most, true);
  const all = [head, at, idx, nor, col].map(a => new Uint8Array(a.buffer, a.byteOffset, a.byteLength)), out = new Uint8Array(all.reduce((s, a) => s + a.length, 0));
  let k = 0; for (const a of all) { out.set(a, k); k += a.length; }
  let h1 = 2166136261, h2 = 5381; for (const x of out) { h1 = mixIn(h1, x); h2 = (Math.imul(h2, 33) + x) >>> 0; }
  return { key: h1.toString(36) + h2.toString(36), data: b64(out) };
}
const WHITE = new THREE.Color(1, 1, 1);
// And back, from somebody else's page: nothing in it is taken on trust.
export function openShape(data) {
  const b = from64(data), D = new DataView(b.buffer), nv = D.getUint32(0, true), ni = D.getUint32(4, true), size = D.getFloat32(8, true), most = Math.abs(size);
  if (!nv || nv > VERTS || ni > VERTS * 6 || !(most > 0 && most < 60) || b.length !== 12 + nv * 12 + ni * 2) return null;
  let k = 12;
  const cut = (T, n) => { const a = new T(b.slice(k, k + n * T.BYTES_PER_ELEMENT).buffer); k += n * T.BYTES_PER_ELEMENT; return a; };
  const at = cut(Int16Array, nv * 3), idx = cut(Uint16Array, ni), nor = cut(Int8Array, nv * 3), col = cut(Uint8Array, nv * 3);
  if (idx.some(i => i >= nv)) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(at, v => v / 32767 * most), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(col, v => (v / 255) ** 2), 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  g.userData.bright = size < 0;                                // it has a light of its own: a flame, a tracer
  return g;
}

// ---- A body ----
// The same numbers for the figure you walk about as (activities.js) and for one of peopleMesh.js: where it stands, then in its own space the chest, the
// hips' and the head's turn, and for each limb, the right first, the knee, the foot, the elbow and the hand, and how shut that is.
const LIMBS = [22, 43], QUATS = [3, 10, 14, 18, ...LIMBS.flatMap(i => [i + 6, i + 16])];     // where each limb starts, and where the turns are
export const BODY = 64, RIDE = 24;            // and how many numbers a horse is (livestock.js `pack`)
function straight(m, q) {                                    // a hand's turn; the left one's axes are the right's mirrored
  M2.copy(m); if (M2.determinant() < 0) { const e = M2.elements; e[0] *= -1; e[1] *= -1; e[2] *= -1; }
  return q.setFromRotationMatrix(M2);
}
const shut = near => Math.max(0, Math.min(100, Math.round((near - 0.1) / 1.25 * 100)));
function root(m) { const out = []; m.decompose(P, Q, S); vec(out, P); quat(out, Q); return out; }
export function packFigure(d) {                               // d: activities.js dressMe()
  const out = root(d.group.matrixWorld), at = O.set(0, 0.94 * d.k, 0).applyMatrix4(d.body.matrix);
  vec(out, at); Q.setFromRotationMatrix(d.body.matrix); quat(out, Q); quat(out, Q); quat(out, Q.multiply(d.face.quaternion));
  for (const L of d.limbs) {
    vec(out, L.knee.position); vec(out, L.shoe.position); quat(out, L.shoe.quaternion);
    vec(out, L.elbow.position); vec(out, P.setFromMatrixPosition(L.fist.matrix)); quat(out, straight(L.fist.matrix, Q)); out.push(shut(L.fist.userData.near.rotation.x));
  }
  return out;
}
export function packPerson(me) {                              // me: peopleMesh.js person(), however it was posed
  const out = root(me.matrixWorld), B = me.skeleton.boneMatrices, bone = i => M.fromArray(B, i * 16);
  bone(1); vec(out, P.setFromMatrixPosition(M)); quat(out, Q.setFromRotationMatrix(M)); quat(out, Q.setFromRotationMatrix(bone(0))); quat(out, Q.setFromRotationMatrix(bone(2)));
  for (let i = 0; i < 2; i++) {
    const b = 3 + i * 9;
    vec(out, P.setFromMatrixPosition(bone(b + 1))); bone(b + 2); vec(out, P.setFromMatrixPosition(M)); quat(out, Q.setFromRotationMatrix(M));
    vec(out, P.setFromMatrixPosition(bone(b + 4))); bone(b + 5); vec(out, P.setFromMatrixPosition(M));
    if (Math.abs(M.determinant()) < 0.01) { out.push(0, 0, 0, 0, 0); continue; }      // that arm is drawn by itself (a drink on the glider)
    quat(out, straight(M, Q));
    const z = S.setFromMatrixColumn(M, 2), n = O.setFromMatrixColumn(bone(b + 6), 2); out.push(shut(Math.acos(Math.max(-1, Math.min(1, z.dot(n))))));
  }
  return out;
}

export function packLoose(g) {                                // g: bikeMesh.js buildRagdoll(), its joints out in the world: thrown off, or on skis
  const d = g.userData, B = d.body, out = [], at = B.position.clone(), q = B.quaternion.clone(), local = v => vec(out, P.copy(v).sub(at)), dir = new THREE.Vector3();
  at.y -= 0.94 * d.k;
  vec(out, at); out.push(0, 0, 0, QU);
  local(B.position); quat(out, q); quat(out, q); quat(out, Q.copy(q).multiply(d.head.quaternion));
  for (const L of d.limbs) {
    local(L.knee.position); local(L.shoe.position); quat(out, L.shoe.quaternion);
    local(L.elbow.position); local(L.hand.position); quat(out, Q.setFromUnitVectors(AHEAD, dir.copy(L.hand.position).sub(L.elbow.position).normalize())); out.push(60);
  }
  return out;
}
const AHEAD = new THREE.Vector3(0, 0, 1);

// ---- Sending ----
// spot: where you are to the rest of the game, when no figure says. scene: the game's. Everything it reads is where it was last drawn.
export function createShowing(scene) {
  const sent = new Set(), shapes = new Map(), waiting = [];
  return {
    // A friend has just come: they have seen none of it.
    again() { sent.clear(); waiting.length = 0; for (const o of each(refs)) known.get(o).sig = 0; },
    // Pieces of shapes still to go, a few at a time so nothing else waits behind them.
    next: (n = 3) => waiting.splice(0, n),
    // One look at it all. body: activities.js showBody(); game: in a game with friends; bike: its mesh, when you are off it.
    look(now, { body = null, bike = null, spot = null, game = false, riding = false, more = null }) {
      const out = { m: Math.round(now), ...more }, own = body?.eyes ? null : body;
      let mine = null;
      for (const get of bodies) { const f = get(); if ((f?.isSkinnedMesh || f?.userData.limbs) && seen(f, scene)) { mine = f; break; } }
      if (mine && !riding) out.b = mine.isSkinnedMesh ? packPerson(mine) : packLoose(mine);
      else if (own?.figure) out.b = packFigure(own.figure);
      const from = out.b ? P.set(...out.b).divideScalar(MM).clone() : body?.at ? new THREE.Vector3(...body.at) : spot ? new THREE.Vector3(spot.x, spot.y, spot.z) : bike?.position;
      const list = [], lines = [];
      if (from) for (const o of each(refs)) {
        const K = known.get(o);
        if (!K.game && game || riding && !K.riding || K.when && !K.when()) continue;
        const s = seen(o, scene);
        if (!s) continue;
        if (K.line) { const l = lineOf(o, K, s.g); if (l && from.distanceTo(P.set(l[2], l[3], l[4]).divideScalar(MM)) < FAR) lines.push(l); continue; }
        placed(o, s.g).decompose(P, Q, S);
        if (from.distanceTo(P) > FAR || list.length >= MOST || Math.abs(S.x) < 0.002) continue;
        const parts = pieces(o), sig = signature(parts);
        if (sig !== K.sig && (K.key === null || !K.sig || now - K.at > 400)) {      // a colour that flickers isn't a new thing each time
          K.sig = sig; K.at = now;
          const keep = shapes.get(sig), made = keep ?? packShape(o, parts);
          if (!keep) { shapes.set(sig, made); if (shapes.size > 80) shapes.delete(shapes.keys().next().value); }
          K.key = made?.key ?? null;
          if (made && !sent.has(made.key)) { sent.add(made.key); const n = Math.ceil(made.data.length / PIECE); for (let i = 0; i < n; i++) waiting.push({ k: made.key, i, n, d: made.data.slice(i * PIECE, (i + 1) * PIECE) }); }
        }
        if (!K.key) continue;
        const row = [K.n, K.key]; vec(row, P); quat(row, Q);
        if (Math.abs(S.x - 1) + Math.abs(S.y - 1) + Math.abs(S.z - 1) > 0.01) row.push(int(S.x, 100), int(S.y, 100), int(S.z, 100));
        list.push(row);
      }
      if (list.length) out.t = list;
      if (lines.length) out.l = lines;
      if (!out.b && body?.eyes) {                             // seen from your own eyes there is no figure: where you are, which way you look, and your hands
        out.e = [int(body.at[0], MM), int(body.at[1], MM), int(body.at[2], MM), int(body.yaw, 1000), int(body.pitch, 1000), int(body.seat || 0, MM)];
        const near = body.all ? null : list.map(r => new THREE.Vector3(r[2], r[3], r[4]).divideScalar(MM)), h = [0, 0];
        for (const o of each(hands)) {
          const s = seen(o, scene);
          if (!s) continue;
          const m = placed(o, s.g).clone(), side = marks.get(o) || (m.determinant() < 0 ? 1 : -1);
          P.setFromMatrixPosition(m);
          if (P.distanceTo(O.set(...body.at)) > 3.5 || (near && !near.some(q => q.distanceTo(P) < 0.35))) continue;     // walking about, a hand with nothing in it swings by itself
          const row = []; vec(row, P); m.scale(S.setFromMatrixScale(m).set(1 / S.x, 1 / S.y, 1 / S.z)); quat(row, straight(m, Q)); row.push(o.userData.near ? shut(o.userData.near.rotation.x) : 85);
          h[side > 0 ? 1 : 0] = row;
        }
        if (h[0] || h[1]) out.h = h;
      }
      if (bike && !riding) out.k = bike.visible && bike.parent === scene ? root(bike.matrixWorld) : 0;
      return out;
    },
  };
}
// A line's points in the world: the first, then each from it.
function lineOf(o, K, g) {
  let pts;
  if (typeof K.line === 'function') pts = K.line();
  else {
    const p = o.geometry.attributes.position, d = o.geometry.drawRange, n = Math.min(p.count, d.count), want = Math.min(n, 13);
    placed(o, g);
    pts = Array.from({ length: want }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, Math.round(i * (n - 1) / Math.max(1, want - 1))).applyMatrix4(M));
  }
  if (!pts || pts.length < 2 || pts.some(p => !Number.isFinite(p.x + p.y + p.z))) return null;
  const row = [K.n, paintOf(o)?.color?.getHex() ?? 0xffffff], a = pts[0]; vec(row, a);
  for (const p of pts.slice(1, 16)) vec(row, P.copy(p).sub(a));
  return row;
}

// ---- Between what has come ----
const nums = (a, n) => Array.isArray(a) && (n == null || a.length === n) && a.length < 80 && a.every(Number.isFinite);
// Whether a message is what it says it is.
export function sane(p) {
  return !!p && typeof p === 'object' && Number.isFinite(p.m) && (p.b === undefined || nums(p.b, BODY)) && (p.o === undefined || nums(p.o, RIDE)) && (p.e === undefined || nums(p.e, 6))
    && (p.h === undefined || Array.isArray(p.h) && p.h.length === 2 && p.h.every(h => h === 0 || nums(h, 8))) && (!p.k || nums(p.k, 7)) && (p.s === undefined || nums(p.s, 3))
    && (p.t === undefined || Array.isArray(p.t) && p.t.length <= MOST && p.t.every(r => Array.isArray(r) && (r.length === 9 || r.length === 12) && typeof r[1] === 'string' && r.every((v, i) => i === 1 || Number.isFinite(v))))
    && (p.l === undefined || Array.isArray(p.l) && p.l.length <= 8 && p.l.every(r => nums(r) && r.length >= 8 && r.length % 3 === 2));
}
// Numbers part way from one message to the next; the turns (four at a time from each of qs) the short way round.
export function blend(a, b, u, qs = []) {
  if (!a || !b || a.length !== b.length || u >= 1) return b ?? a;
  const out = a.map((v, i) => typeof v === 'number' ? v + (b[i] - v) * u : b[i]);
  for (const i of qs) if (a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3] < 0) for (let j = i; j < i + 4; j++) out[j] = a[j] + (-b[j] - a[j]) * u;
  return out;
}
const near = (a, b, i, far) => Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2]) < far * MM;
// What came, played BEHIND ms late by the sender's own clock: at(now) is { ...what it was then }, or null when there is nothing (more) to see.
export function createTrack() {
  let list = [], ahead = null, heard = -1e9;
  return {
    push(p, now) {
      if (list.length && Math.abs(p.m - list.at(-1).m) > 5000) { list = []; ahead = null; }         // their page started again
      const gap = now - p.m;
      ahead = ahead === null || gap < ahead ? gap : ahead + Math.min(1, gap - ahead) * 0.5;       // how far their clock is from ours, by the quickest to come lately
      heard = now;
      let i = list.length; while (i && list[i - 1].m > p.m) i--;                                   // a late one goes in its place
      list.splice(i, 0, p);
      if (list.length > 60) list.shift();
    },
    at(now) {
      if (!list.length || now - heard > QUIET) return null;
      const t = now - ahead - BEHIND;
      while (list.length > 1 && list[1].m <= t) list.shift();
      const a = list[0], b = list[1];
      if (a.m > t || a.z) return null;
      if (!b || b.z) return a;
      const u = Math.max(0, Math.min(1, (t - a.m) / (b.m - a.m || 1))), now1 = u < 0.5 ? a : b;    // what can't be part way is as the nearer one has it
      const part = (k, far, qs) => a[k] && b[k] ? near(a[k], b[k], 0, far) ? blend(a[k], b[k], u, qs) : now1[k] : now1[k];
      const rows = (k, i, qs) => now1[k]?.map(r => { const same = o => o[0] === r[0] && o[1] === r[1] && o.length === r.length, x = a[k]?.find(same), y = b[k]?.find(same); return x && y && near(x, y, i, 12) ? blend(x, y, u, qs) : r; });
      const e = part('e', 4);
      if (e && e !== now1.e) { const d = (b.e[3] - a.e[3]) / 1000; e[3] = a.e[3] + Math.atan2(Math.sin(d), Math.cos(d)) * 1000 * u; }
      // The horse: where it is and how it leans part way, turns the short way round; which one, its gait and the like as the nearer one has them.
      let o = now1.o; if (a.o && b.o && a.o[0] === b.o[0] && a.o[1] === b.o[1] && near(a.o, b.o, 2, 6)) { o = [...o]; for (const i of [2, 3, 4, 6, 7, 14, 15, 16, 17, 20, 21, 23]) o[i] = a.o[i] + (b.o[i] - a.o[i]) * u; for (const i of [5, 8, 22]) { const d = (b.o[i] - a.o[i]) / 1000; o[i] = a.o[i] + Math.atan2(Math.sin(d), Math.cos(d)) * 1000 * u; } }
      return { ...now1, ...(o && { o }), b: part('b', 4, QUATS), e, k: part('k', 6, [3]), s: part('s', 4), t: rows('t', 2, [5]), l: rows('l', 2),
        h: now1.h && [0, 1].map(i => a.h?.[i] && b.h?.[i] ? blend(a.h[i], b.h[i], u, [3]) : now1.h[i]) };
    },
  };
}

// ---- Drawing a friend's ----
const v3 = (a, i, k = MM) => new THREE.Vector3(a[i], a[i + 1], a[i + 2]).divideScalar(k);
const turn = (a, i) => { const q = new THREE.Quaternion(a[i], a[i + 1], a[i + 2], a[i + 3]); return q.lengthSq() < 1000 ? null : q.normalize(); };
// The body, and the hands seen from their own eyes, as peopleMesh.js takes them (posed, and live's want.grips); the bike's place.
export const openBody = b => ({ at: v3(b, 0), turn: turn(b, 3), chest: v3(b, 7), chestQ: turn(b, 10), hipsQ: turn(b, 14), headQ: turn(b, 18),
  limbs: LIMBS.map(i => ({ knee: v3(b, i), foot: v3(b, i + 3), footQ: turn(b, i + 6), elbow: v3(b, i + 10), hand: v3(b, i + 13), handQ: turn(b, i + 16), curl: b[i + 20] / 100 })) });
export const openHand = h => h ? { at: v3(h, 0), q: turn(h, 3), curl: h[7] / 100 } : null;
export const openPlace = k => ({ at: v3(k, 0), q: turn(k, 3) });
export const openEyes = e => ({ x: e[0] / MM, y: e[1] / MM, z: e[2] / MM, yaw: e[3] / 1000, pitch: e[4] / 1000, seat: e[5] / MM });

const PAINT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), BRIGHT = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
// Every friend's things: the shapes that have come, and the meshes that show them.
export function createProps(scene) {
  const shapes = new Map(), coming = new Map(), friends = new Map();
  const of = id => friends.get(id) ?? friends.set(id, new Map()).get(id);
  const drop = (mine, n) => { const o = mine.get(n); o.removeFromParent(); if (o.isLine) { o.geometry.dispose(); o.material.dispose(); } mine.delete(n); };
  return {
    // A piece of a shape: { k, i, n, d }. The last one makes it.
    piece(id, p) {
      if (!p || typeof p.k !== 'string' || p.k.length > 20 || typeof p.d !== 'string' || p.d.length > PIECE || !(p.n > 0 && p.n < 100) || !(p.i >= 0 && p.i < p.n) || shapes.has(p.k)) return;
      const key = id + p.k, got = coming.get(key) ?? coming.set(key, []).get(key);
      got[p.i] = p.d;
      if (Array.from({ length: p.n }, (_, i) => got[i] !== undefined).includes(false)) return;
      coming.delete(key);
      let g = null;
      try { g = openShape(got.join('')); } catch { /* not a shape */ }
      if (g) shapes.set(p.k, g);
    },
    // things and lines as createTrack's at() has them.
    draw(id, things = [], lines = []) {
      const mine = of(id), here = new Set();
      for (const r of things) {
        const g = shapes.get(r[1]);
        if (!g) continue;                                      // still on its way
        const n = 't' + r[0];
        let o = mine.get(n);
        if (!o) { mine.set(n, o = new THREE.Mesh(g, PAINT)); scene.add(o); }
        if (o.geometry !== g) o.geometry = g;
        o.material = g.userData.bright ? BRIGHT : PAINT;
        o.castShadow = !g.userData.bright && g.boundingSphere.radius > 0.05;
        o.position.copy(v3(r, 2)); o.quaternion.copy(turn(r, 5) ?? o.quaternion);
        if (r.length === 12) o.scale.copy(v3(r, 9, 100)); else o.scale.set(1, 1, 1);
        here.add(n);
      }
      for (const r of lines) {
        const n = 'l' + r[0], count = (r.length - 2) / 3;
        let o = mine.get(n);
        if (o && o.userData.count !== count) { drop(mine, n); o = null; }
        if (!o) {
          o = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3)), new THREE.LineBasicMaterial());
          o.userData.count = count; o.frustumCulled = false; mine.set(n, o); scene.add(o);
        }
        o.material.color.setHex(r[1] & 0xffffff); o.position.copy(v3(r, 2));
        const at = o.geometry.attributes.position;
        for (let i = 1; i < count; i++) at.setXYZ(i, r[2 + i * 3] / MM, r[3 + i * 3] / MM, r[4 + i * 3] / MM);
        at.needsUpdate = true;
        here.add(n);
      }
      for (const n of [...mine.keys()]) if (!here.has(n)) drop(mine, n);
    },
    gone(id) { this.draw(id); friends.delete(id); for (const k of [...coming.keys()]) if (k.startsWith(id)) coming.delete(k); },
    end() { for (const id of [...friends.keys()]) this.gone(id); for (const g of shapes.values()) g.dispose(); shapes.clear(); coming.clear(); },
    shapes,
  };
}
