// The rafts, ziplines, baskets and the launch of carriers.js as drawn and ridden. Taken like a lift, in the lifts' frame (main.js): it comes over to you if it lies at the far end, you roll on, it
// carries you across with the camera free to look round, and you roll off. ✕ or Space held hurries it. You stay on the bike the whole way.
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { boxes } from './lifts.js';
import { CARRIERS, layCarriers } from './carriers.js';

const LOG = 0x8d7350, LIGHT = 0xb59a72, DARK = 0x5e4a34, IRON = 0x2f3438, ROPE = 0xd8c7a0, RED = 0xb43a2c, CREAM = 0xf0e6cc, OVER = 3.1;   // OVER: the wire over the wheels
const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const tube = (r, h, x, y, z, colour, r2 = r) => ({ geo: new THREE.CylinderGeometry(r2, r, h, 9).translate(x, y, z), colour });
const log = (x, r, L, colour) => ({ geo: new THREE.CylinderGeometry(r, r, L, 7).rotateX(Math.PI / 2).translate(x, -r + 0.02, 0), colour });
// Each stands on y 0, where the wheels are, its nose along +z.
const SHAPES = {
  raft: [...[-1, -0.6, -0.2, 0.2, 0.6, 1].map((x, i) => log(x, 0.21, 4.2 + (i % 3) * 0.15, i % 2 ? LOG : LIGHT)), ...[-1.5, 1.5].map(z => [2.5, 0.09, 0.2, DARK, 0, 0, z]), ...[-1.7, 1.7].map(z => [0.1, 1.5, 0.1, DARK, 1.15, 0.7, z]), [0.09, 0.09, 3.4, DARK, 1.15, 1.42, 0]],
  zip: [[0.5, 0.1, 0.16, IRON, 0, OVER - 0.12, 0], ...[-0.17, 0.17].map(z => ({ geo: new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12).rotateZ(Math.PI / 2).translate(0, OVER + 0.08, z), colour: RED })), [0.04, 1.1, 0.04, ROPE, 0, OVER - 0.7, 0], [0.62, 0.05, 0.05, IRON, 0, OVER - 1.24, 0],
    ...[-1, 1].map(s => [0.03, 1.15, 0.03, ROPE, s * 0.29, OVER - 1.8, 0])],
  basket: [[1.5, 0.08, 2.5, LIGHT, 0, -0.05, 0], ...[-1, 1].flatMap(s => [[0.06, 0.62, 2.5, LOG, s * 0.75, 0.28, 0], [0.09, 0.08, 2.6, DARK, s * 0.75, 0.62, 0], ...[-1, 1].map(e => [0.05, OVER - 0.55, 0.05, IRON, s * 0.72, (OVER + 0.55) / 2, e * 1.1])]), ...[-1, 1].map(e => [1.5, 0.07, 0.07, IRON, 0, OVER, e * 1.1]),
    { geo: new THREE.CylinderGeometry(0.24, 0.24, 0.07, 14).rotateZ(Math.PI / 2).translate(0.6, 1.25, 0.9), colour: RED }],
  steamer: [[2.5, 0.75, 6.2, CREAM, 0, -0.42, 0], [2.52, 0.16, 6.22, RED, 0, -0.1, 0], { geo: new THREE.CylinderGeometry(0.02, 1.77, 1.7, 4, 1).rotateY(Math.PI / 4).rotateX(Math.PI / 2).scale(1, 0.3, 1).translate(0, -0.42, 3.95), colour: CREAM }, [2.3, 0.06, 6.1, LIGHT, 0, -0.03, 0],
    tube(0.42, 1.1, 0, 0.55, -1.7, IRON), tube(0.17, 2.3, 0, 2.1, -1.7, RED, 0.2), tube(0.23, 0.22, 0, 3.2, -1.7, IRON), ...[-1, 1].flatMap(s => [[0.07, 2, 0.07, DARK, s * 1.1, 1, -2.8], [0.07, 2, 0.07, DARK, s * 1.1, 1, 0.1], [0.08, 0.42, 5.6, CREAM, s * 1.2, 0.2, 0]]), [2.6, 0.09, 1.9, CREAM, 0, 2.05, -0.75 + 0.1], [2.6, 0.09, 0.7, CREAM, 0, 2.05, -2.6]],
};
// A board with its name at each end.
function board(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 56; const g = c.getContext('2d'); g.fillStyle = '#3f5a4a'; g.fillRect(0, 0, 256, 56); g.fillStyle = '#f4efe0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.min(32, 440 / text.length)}px system-ui`; g.fillText(text, 128, 30);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.37), new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }));
}

export function createCarriers({ scene, camera, bike, toast, bikeMesh, poseBike, save, done = () => {} }) {
  layCarriers();
  const E = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  for (const c of CARRIERS) {
    const [ox, oy, oz] = c.P[0], list = [], bar = (p, q, r, colour) => {      // a rope or a wire from p to q
      const d = E.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length(), geo = new THREE.CylinderGeometry(r, r, L, 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate((p[0] + q[0]) / 2 - ox, (p[1] + q[1]) / 2 - oy, (p[2] + q[2]) / 2 - oz); list.push({ geo, colour }); };
    c.g = new THREE.Group(); c.g.position.set(ox, oy, oz);
    for (const end of [0, 1]) {
      const p = c.at(end ? c.len : 0), e = c.ends[end], side = p.heading + Math.PI / 2, off = (s, back) => [e.x + Math.sin(side) * s + Math.sin(p.heading) * back * (end ? 1 : -1), e.z + Math.cos(side) * s + Math.cos(p.heading) * back * (end ? 1 : -1)], post = (x, z, h, r) => { const y = world.height(x, z); list.push(tube(r, h + 0.6, x - ox, y + h / 2 - 0.3 - oy, z - oz, DARK)); return [x, y + h, z]; };
      const top = c.wire ? p.y + OVER - e.y : 1.7;
      if (c.wire) { const a = post(...off(1.5, 0.6), top + 0.35, 0.13), b = post(...off(-1.5, 0.6), top + 0.35, 0.13); bar(a, b, 0.09, DARK); bar([(a[0] + b[0]) / 2, p.y + OVER + 0.2, (a[2] + b[2]) / 2], [p.x, p.y + OVER + 0.2, p.z], 0.022, IRON); }
      else c[end ? 'ropeB' : 'ropeA'] = post(...off(1.15, 0), 1.7, 0.11);
      const s = board(c.n), [sx, sz] = off(-1.9, 0.4), foot = post(sx, sz, 1.7, 0.05); s.position.set(sx - ox + Math.sin(p.heading) * 0.07, foot[1] - 0.15 - oy, sz - oz + Math.cos(p.heading) * 0.07); s.rotation.y = p.heading + (end ? 0 : Math.PI); c.g.add(s);
    }
    if (c.wire) { const n = Math.max(3, Math.ceil(c.len / 14)); for (let i = 0; i < n; i++) { const p = c.at(c.len * i / n), q = c.at(c.len * (i + 1) / n); bar([p.x, p.y + OVER + 0.2, p.z], [q.x, q.y + OVER + 0.2, q.z], 0.022, IRON); } }
    if (c.kind === 'raft') { const a = c.ropeA, b = c.ropeB, n = 8, at = t => [mix(a[0], b[0], t), Math.min(mix(a[1], b[1], t), c.P[0][1] + 1.42 + 3 * (0.5 - t) ** 2 * 4), mix(a[2], b[2], t)]; for (let i = 0; i < n; i++) bar(at(i / n), at((i + 1) / n), 0.02, ROPE); }
    const still = new THREE.Mesh(boxes(list), mat); still.castShadow = true; c.g.add(still); scene.add(c.g);
    c.m = new THREE.Mesh(boxes(SHAPES[c.kind]), mat); c.m.castShadow = true; scene.add(c.m); c.s = 0;
  }
  let r = null, camYaw = 0, camPitch = 0.25, drag = null, t = 0;
  const cue = document.createElement('div'); cue.className = 'lowcue'; cue.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);color:#fff;font:600 14px var(--print);text-shadow:0 1px 3px #000;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5'; document.body.appendChild(cue);
  addEventListener('pointerdown', e => { if (r && e.target.tagName === 'CANVAS') drag = [e.clientX, e.clientY]; });
  addEventListener('pointermove', e => { if (!r || !drag) return; camYaw -= (e.clientX - drag[0]) * 0.006; camPitch = Math.max(-0.15, Math.min(1.2, camPitch + (e.clientY - drag[1]) * 0.004)); drag = [e.clientX, e.clientY]; });
  addEventListener('pointerup', () => { drag = null; });
  // The thing itself, `s` along, `down` let down to the ground at a wire's end; it bobs on water and swings on a wire.
  function put(c, s, down = 0, lively = 1) {
    const p = c.at(s), sway = (c.wire ? 0.045 : 0.018) * Math.sin(t * (c.wire ? 2.1 : 1.3)) * lively, y = p.y - down * c.up + (c.wire ? 0 : 0.03 * Math.sin(t * 1.6));
    c.m.position.set(p.x, y, p.z); c.m.rotation.set(c.wire ? 0 : 0.01 * Math.sin(t * 1.1), p.heading, sway, 'YXZ'); return { ...p, y, sway };
  }
  function sit(x, y, z, heading, sway = 0, v = 0) {
    Object.assign(bike, { x, y, z, heading, vx: Math.sin(heading) * v, vz: Math.cos(heading) * v, vy: 0, lean: 0, pitch: 0, wheelie: 0, nose: 0, steer: 0, foot: 0, stand: 0, grounded: true, walking: false, carry: false, onStand: false });
    const m = bikeMesh(); poseBike(m, bike); m.position.y = y; m.rotation.z += sway;
  }
  // How long rolling on or off takes: from (x, z) to where it waits at that end, at a rolling pace.
  const roll = (c, end, [x, z]) => { const p = c.at(end ? c.len : 0); return Math.max(1, Math.hypot(p.x - x, p.z - z) / 5); };
  const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  function start(c, end) {
    const far = Math.abs((end ? c.len : 0) - c.s) > 1;
    r = { c, end, phase: far ? 'come' : 'on', k: 0, from: [bike.x, bike.y, bike.z, bike.heading], s0: c.s, hurry: 0, dir: end ? -1 : 1 };
    camYaw = c.at(end ? c.len : 0).heading + (end ? Math.PI : 0) + 0.45; camPitch = 0.24; cue.style.display = 'block';
  }
  function finish(quiet = false) {
    if (!r) return;
    const { c, end } = r, e = c.ends[1 - end], h = c.at(end ? 0 : c.len).heading + (end ? Math.PI : 0); c.s = end ? 0 : c.len; put(c, c.s, 0);
    r = null; cue.style.display = 'none'; sit(e.x, world.height(e.x, e.z), e.z, h, 0, 2.5); done(); if (!quiet) toast(`${c.n}. Over, and dry.`, 3); save();
  }
  function frame(dt, input) {
    const { c, end, dir } = r, home = end ? c.len : 0, facing = s => c.at(s).heading + (end ? Math.PI : 0); t += dt; r.k += dt;
    camYaw -= (input.lookX || 0) * dt * 2.2; camPitch = Math.max(-0.15, Math.min(1.2, camPitch - (input.lookY || 0) * dt * 1.5)); r.hurry += ((input.hurry ? 1 : 0) - r.hurry) * Math.min(1, dt * 4);
    const [fx, fy, fz, fh] = r.from; let p;
    if (r.phase === 'come') { const T = Math.min(3, 0.8 + c.len / 60); c.s = mix(r.s0, home, ease(r.k / T)); put(c, c.s); sit(fx, fy, fz, fh); if (r.k > T) { r.phase = 'on'; r.k = 0; } }
    else if (r.phase === 'on') {                                        // rolled on; off a wire, taken up
      const T = roll(c, end, [fx, fz]), go = ease(r.k / T), hoist = c.wire ? ease((r.k - T) / 1.1) : 1; c.s = home; p = put(c, home, 1 - hoist, hoist);
      if (go < 1) { const x = mix(fx, p.x, go), z = mix(fz, p.z, go); sit(x, c.wire ? world.height(x, z) : mix(fy, p.y, ease((go - 0.4) / 0.6)), z, turn(fh, facing(home), go), 0, 2); } else sit(p.x, p.y, p.z, facing(home), p.sway * dir);
      if (r.k > T + (c.wire ? 1.1 : 0.2)) { r.phase = 'go'; r.k = 0; r.gone = 0; }
    } else if (r.phase === 'go') {
      const v = c.pace * (1 + 1.6 * r.hurry) * Math.min(1, 0.15 + r.k / 2) * Math.min(1, 0.12 + (c.len - r.gone) / (c.pace * 1.1)); r.gone = Math.min(c.len, r.gone + v * dt); c.s = home + dir * r.gone; p = put(c, c.s); sit(p.x, p.y, p.z, facing(c.s), p.sway * dir);
      if (r.gone >= c.len - 0.05) { r.phase = 'off'; r.k = 0; }
    } else {                                                            // set down, and rolled off
      const s = end ? 0 : c.len, low = c.wire ? ease(r.k / 0.9) : 1, e = c.ends[1 - end], out = ease((r.k - (c.wire ? 0.9 : 0)) / roll(c, 1 - end, [e.x, e.z])); p = put(c, s, c.wire ? low * (1 - out) : 0, 1 - low);
      const x = mix(p.x, e.x, out), z = mix(p.z, e.z, out); sit(x, c.wire ? Math.max(p.y * (1 - out) + out * e.y, world.height(x, z)) : mix(p.y, e.y, ease(out / 0.6)), z, facing(s), 0, 2); if (out >= 1) return finish();
    }
    const dist = c.wire ? 8 : 8.5, fy2 = bike.y + 1.1, cx = bike.x - Math.sin(camYaw) * Math.cos(camPitch) * dist, cz = bike.z - Math.cos(camYaw) * Math.cos(camPitch) * dist;
    camera.position.lerp(E.set(cx, Math.max(fy2 + Math.sin(camPitch) * dist, world.height(cx, cz) + 1), cz), 1 - Math.exp(-6 * dt)); camera.lookAt(bike.x, fy2, bike.z);
    cue.textContent = `${c.n}\n${input.pad ? 'Right stick: look round · hold ✕ to hurry' : 'Drag or J L I K: look round · hold Space to hurry'}`;
  }
  return {
    on: () => !!r, riding: () => r, start, frame, abandon: () => finish(true),
    // Every frame: what floats bobs, what is far off isn't drawn.
    idle(dt) { t += dt; for (const c of CARRIERS) { const p = c.at(c.s), near = Math.hypot(camera.position.x - p.x, camera.position.z - p.z) < 420 + c.len; c.g.visible = c.m.visible = near; if (near && r?.c !== c) put(c, c.s, 0, 0.5); } },
  };
}
