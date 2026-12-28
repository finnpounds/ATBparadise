// The water on the bridge, on the last night of the year, with last summer in it (docs/story-mode.md): it stands on the half nobody has walked on since the bridge broke, and shows the fireworks that went up over it
// in July, and Wren there watching them. All of it is on the mirror's layer alone (looks.js), so the water shows it and the eye never sees it over the water. Heights and distances are guesses, made to fit one picture.
import * as THREE from 'three';
import { SOMEBODY } from '../water/kit.js';
import { BELOW, MIRROR } from '../looks.js';

const PI = Math.PI, N = 150, TAIL = 4, BIG = 1.9, COLORS = [0xffb347, 0xff5a4a, 0x7fd0ff, 0xffe08a, 0xd98cff, 0x8cf0a8];
// The water standing on the half of the bridge that was broken: along the deck, 2a by 2b, at p. dry(): the deck is mended, and it goes.
export function standing(D, p, turn, a, b, grade = 0) {
  const { S } = D, PW = D.host.pools, mat = PW.water.clone(), g = new THREE.PlaneGeometry(2 * b, 2 * a, 12, 36).rotateX(-PI / 2), q = g.attributes.position, rim = new Float32Array(q.count);
  mat.uniforms = { ...PW.water.uniforms, fill: { value: 1 }, ripple: { value: 0.1 }, rain: { value: 0 } }; mat.defines = { ...PW.water.defines };      // (full, and still, whatever the weather)
  // Its edge wanders a little, as a puddle's does on boards.
  for (let i = 0; i < q.count; i++) { const u = q.getX(i) / b, v = q.getZ(i) / a, r = Math.pow(Math.abs(u) ** 5 + Math.abs(v) ** 5, 0.2); rim[i] = Math.min(1, r); const k = 1 - 0.07 * r * (0.5 + 0.5 * Math.sin(v * 11 + u * 4)); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); }
  g.setAttribute('rim', new THREE.Float32BufferAttribute(rim, 1)); g.setAttribute('wood', new THREE.Float32BufferAttribute(new Float32Array(q.count), 1));
  // (Laid twice, so that it is dark enough to mirror well.)
  const m = S.add(new THREE.Mesh(g, mat)), under = new THREE.Mesh(g, mat), pd = { x: p.x, z: p.z, heading: turn, a, b, y: p.y, fine: true, always: true, sky: true }; m.position.copy(p); m.add(under); under.position.y = -0.006; m.rotation.set(grade, turn, 0, 'YXZ'); PW.list.push(pd);
  const off = () => { const i = PW.list.indexOf(pd); if (i >= 0) PW.list.splice(i, 1); m.visible = false; }; S.later(() => { off(); g.dispose(); mat.dispose(); });
  return { m, *dry() { for (let t = 0; t < 2.4;) { t += yield; const k = Math.max(0.001, 1 - t / 2.4); m.scale.set(k, 1, k); } off(); } };
}
// mid: the middle of the water; out: which way you look over it (face). her: how far past the middle she stands.
export function summer(D, { mid, out, her = 5 }) {
  const { S, V, sound, rand, b } = D, s = Math.sin(out), c = Math.cos(out), at = (f, side, up = 0) => V(mid.x + s * f - c * side, mid.y + up, mid.z + c * f + s * side), only = o => { o.traverse(m => m.layers.set(MIRROR)); return o; };
  // The sky of that night, over the water only: what the harbor mirrors while it lasts.
  const sky = only(new THREE.Mesh(new THREE.SphereGeometry(130, 24, 12, 0, PI * 2, 0, PI / 2), new THREE.MeshBasicMaterial({ color: 0x0b1230, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false }))); S.add(sky); sky.position.copy(mid); sky.renderOrder = -1;
  // Who stood there to watch them, with a lamp.
  const g = at(her, 0.35), wren = D.folk(SOMEBODY, g.x, g.z, out + PI, { rest: 0, glide: true }); wren.y = mid.y; wren.see(V(b.x, mid.y + 1.5, b.z)); only(wren.g); const lamp = only(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd58a }))); S.add(lamp); lamp.position.copy(at(her, 1.1, 1.0));
  const glow = S.add(new THREE.PointLight(0xffe9c4, 0, 7, 1)); glow.position.copy(at(her - 1.6, 0.4, 2)); glow.layers.enable(MIRROR);
  // The fireworks: each a ball of sparks with a short tail, going up, open and out.
  const c0 = document.createElement('canvas'), x0 = c0.getContext('2d'); c0.width = c0.height = 32; const soft = x0.createRadialGradient(16, 16, 0, 16, 16, 16); soft.addColorStop(0, '#fff'); soft.addColorStop(0.45, '#fffc'); soft.addColorStop(1, '#fff0'); x0.fillStyle = soft; x0.fillRect(0, 0, 32, 32); const round = new THREE.CanvasTexture(c0); S.later(() => round.dispose());
  const stars = Array.from({ length: 7 }, () => { const m = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: round, size: 1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, vertexColors: true })), way = Array.from({ length: N }, () => { const u = rand() * 2 - 1, a = rand() * PI * 2, r = Math.sqrt(1 - u * u), k = 12 + 2.5 * rand(); return [Math.cos(a) * r * k, u * k, Math.sin(a) * r * k]; }); m.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * TAIL * 3), 3)); m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(N * TAIL * 3), 3)); m.geometry.boundingSphere = new THREE.Sphere(V(0, 0, 0), 1e5); m.frustumCulled = false; m.layers.set(MIRROR); m.visible = false; S.add(m); S.later(() => { m.geometry.dispose(); m.material.dispose(); }); return { m, way, t: 9, at: V(0, 0, 0), color: new THREE.Color() }; });
  let n = 0, next = 0.4, going = true, k = 0; const RISE = 0.9, LIFE = 2.6;
  const draw = f => { const P = f.m.geometry.attributes.position.array, Q = f.m.geometry.attributes.color.array; f.m.visible = f.t < RISE + LIFE; if (!f.m.visible) return; for (let i = 0; i < N; i++) for (let j = 0; j < TAIL; j++) { const o = (i * TAIL + j) * 3, t = f.t - j * 0.05, q = t - RISE; if (q < 0) { const up = Math.max(0, t) / RISE; P[o] = f.at.x; P[o + 1] = mid.y + (f.at.y - mid.y) * (1 - (1 - up) ** 2); P[o + 2] = f.at.z; Q[o] = Q[o + 1] = Q[o + 2] = i < 3 ? 0.8 - 0.2 * j : 0; continue; } const e = (1 - Math.exp(-2.1 * q)) / 1.5, fade = Math.max(0, 1 - q / LIFE) ** 1.3 * (1 - 0.22 * j); P[o] = f.at.x + f.way[i][0] * e; P[o + 1] = f.at.y + f.way[i][1] * e - 0.9 * q * q; P[o + 2] = f.at.z + f.way[i][2] * e; Q[o] = f.color.r * fade * 3; Q[o + 1] = f.color.g * fade * 3; Q[o + 2] = f.color.b * fade * 3; } f.m.geometry.attributes.position.needsUpdate = f.m.geometry.attributes.color.needsUpdate = true; };
  S.par((function* () { for (;;) { const dt = yield; k = Math.max(0, Math.min(1, k + (going ? dt : -dt) / 1.6)); sky.material.opacity = 0.95 * k; glow.intensity = 9 * k; if (going && (next -= dt) < 0) { const f = stars[n % stars.length]; next = 0.42 + 0.4 * rand(); f.t = 0; f.at.copy(at(42 + 8 * rand(), (n % 2 ? 1 : -1) * (3 + 8 * rand()), 19 + 7 * rand())); f.color.setHex(COLORS[n++ % COLORS.length]); } for (const f of stars) { const before = f.t; f.t += dt; if (before < RISE && f.t >= RISE) sound.tone({ noise: true, freq: 130, len: 0.7, vol: 0.09 }); draw(f); } } })());      // (heard as if from under the water: low, and no crackle)
  // Only the water on the deck has it: the sea's own picture is drawn without.
  const all = [sky, wren.g, lamp, ...stars.map(f => f.m)]; let was = []; BELOW.turn = (on, pool) => { if (pool) return; if (on) was = all.map(o => o.visible); all.forEach((o, i) => { o.visible = !on && was[i]; }); }; S.later(() => { BELOW.turn = null; });
  return { wren, at: V(g.x, mid.y, g.z), *stop() { going = false; yield* S.wait(1.7); sky.visible = wren.g.visible = lamp.visible = false; } };
}
