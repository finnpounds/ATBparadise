// Welding, wherever Story mode has something cracked (docs/story-mode.md): the crack and the bead laid over it, the sparks, and the torch that follows your stick. Used by wren.js and bridge.js.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { push } from '../momentStage.js';
import { motes } from '../momentThings.js';

const STEEL = 0xb9c0c6;
// A crack across the top of g, through these points of its own plane ([x, z]), y up it; and the bead, hidden until weld() lays it.
export function cracked(g, CRACK, y) {
  const seam = (from, to, color, w) => { const m = new THREE.Mesh(B(1, 0.004, w), new THREE.MeshBasicMaterial({ color })), [x, z] = from, [u, v] = to; m.position.set((x + u) / 2, y, (z + v) / 2); m.rotation.y = -Math.atan2(v - z, u - x); m.scale.x = Math.hypot(u - x, v - z) + w * 0.5; g.add(m); return m; };
  g.crack = CRACK.slice(1).map((p, i) => seam(CRACK[i], p, 0x120d08, 0.007)); g.bead = CRACK.slice(1).map((p, i) => { const m = seam(CRACK[i], p, 0xffd27a, 0.014); m.position.y = y + 0.0015; m.visible = false; return m; }); return g;
}
// Sparks, thrown from a place and falling; and the blue of the arc, where it is. step(dt, arc) every frame, arc null when it is out.
export function sparks(D, n = 18, size = 0.04) {
  const { S, V } = D, all = motes(n, 0xffb050, size), sp = Array.from({ length: n }, () => ({ p: V(0, 0, 0), v: V(0, 0, 0), k: 0, die: 1.5 })), glow = S.add(motes(1, 0xcfe6ff, 0.16).root), blue = glow.children[0]; blue.material.opacity = 0; S.add(all.root);
  return {
    spray(n, at, hard = 1, die = 1.5) { for (let i = 0; i < n; i++) { const s = sp.reduce((a, c) => c.k < a.k ? c : a); s.p.copy(at); s.v.set((Math.random() - 0.5) * 1.6 * hard, 0.9 + Math.random() * 1.4 * hard, (Math.random() - 0.5) * 1.6 * hard); s.k = 1; s.die = die; } },
    step(dt, arc) { blue.material.opacity = arc ? 0.7 + 0.3 * Math.random() : 0; if (arc) blue.position.copy(arc); sp.forEach((s, i) => { s.k = Math.max(0, s.k - dt * s.die); s.v.y -= 3.6 * dt; s.p.addScaledVector(s.v, dt); all.set(i, s.p, s.k); }); },
  };
}
// The torch goes where the stick does, and the crack closes behind it for as long as it is near. Left alone it finds its own way, slowly: nobody is kept here.
// Pushed right off the crack it spits, and somebody says so (miss, twice at most); nothing is lost by it.
// seam: CRACK in the world; light(p): where the arc is, or null; on(k): how far along, 0 to 1.
export function* weld(D, E, arm, g, CRACK, seam, light, spray, on = null, miss = null) {
  const { S, V, clamp, input, sound } = D;
  const lens = seam.slice(1).map((p, i) => p.distanceTo(seam[i])), all = lens.reduce((a, c) => a + c, 0), at = k => { let s = k * all; for (let i = 0; i < lens.length; i++) { if (s <= lens[i] || i === lens.length - 1) return seam[i].clone().lerp(seam[i + 1], clamp(s / lens[i], 0, 1)); s -= lens[i]; } }, tip = seam[0].clone().addScaledVector(E.r, 0.03), rod = S.add(solid([[C(0.004, 0.007, 0.2, 8), STEEL, 0, 0.1, 0], [C(0.014, 0.014, 0.12, 10), 0x22262a, 0, 0.25, 0]])), up = V(0, 1, 0), dir = V(0, 0, 0), px = V(0, 0, 0), py = V(0, 0, 0); let k = 0, idle = 0, fizz = 0, off = 0, missed = 0;
  S.hint(`<b>${input.using === 'touch' ? 'Drag' : input.word('stick')}</b>Follow the crack`); D.drag.x = D.drag.y = 0;
  while (k < 1) {
    const dt = yield, w = push(D, dt), aim = at(Math.min(1, k + 0.09)); px.copy(E.r).setY(0).normalize(); py.copy(E.f).setY(0).normalize(); D.torch = { x: aim.clone().sub(tip).dot(px), y: aim.clone().sub(tip).dot(py) };
    tip.addScaledVector(px, w.x * 0.11 * dt).addScaledVector(py, w.y * 0.11 * dt); idle = Math.hypot(w.x, w.y) > 0.3 ? 0 : idle + dt; const pull = aim.clone().sub(tip), d = pull.length(); tip.addScaledVector(pull, Math.min(1, dt * (idle > 5 ? 0.9 : 0.5))); if (tip.distanceTo(aim) > 0.12) tip.addScaledVector(pull, 1 - 0.12 / d);
    const near = at(k).distanceTo(tip) < 0.03; if (near) k = Math.min(1, k + dt * 0.2); light(near ? tip.clone().add(V(0, 0.01, 0)) : null); off = !near && k > 0.04 && idle === 0 && at(k).distanceTo(tip) > 0.05 ? off + dt : 0; if (off > 0.35 && missed < 2) { off = -1.5; missed++; spray(9, tip, 1.1); sound.hiss(); input.rumble(0.5, 0.3, 120); miss?.(missed - 1); } if (near && (fizz -= dt) < 0) { fizz = 0.09; sound.tone({ noise: true, freq: 3200 + 1500 * D.rand(), len: 0.09, vol: 0.035 }); spray(2, tip, 0.7); input.rumble(0.12, 0.2, 60); }
    const done = k * all; let s = 0; lens.forEach((n, i) => { const q = clamp((done - s) / n, 0, 1), bead = g.bead[i], [x, z] = CRACK[i], [u, v] = CRACK[i + 1]; bead.visible = q > 0.02; bead.scale.x = n * q + 0.006; bead.position.x = x + (u - x) * q / 2; bead.position.z = z + (v - z) * q / 2; s += n; });
    dir.copy(E.r).multiplyScalar(0.55).addScaledVector(up, 0.8).addScaledVector(E.f, -0.25).normalize(); rod.position.copy(tip).addScaledVector(dir, 0.012); rod.quaternion.setFromUnitVectors(up, dir); rod.updateMatrixWorld(); arm.grip(rod.localToWorld(V(0, 0.25, 0)), E.p(0.42, -0.5, 0.02), dir, 0.014, 0.75); S.fill(k); on?.(k);
  }
  S.hint(); light(null); sound.hiss(); rod.visible = false; arm.hide(); D.torch = null; S.par((function* () { for (let s = 0; s < 3;) { s += yield; for (const m of g.bead) m.material.color.setHex(0xffd27a).lerp(new THREE.Color(0xa8783a), clamp(s / 3, 0, 1)); } })());
}
