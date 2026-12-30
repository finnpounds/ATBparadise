// Three runs through rings. Go through the gold one and the clock starts.
import * as THREE from 'three';
import { arches, nearer } from './planet.js';
const A = i => [arches[i].x, arches[i].y + arches[i].r * 0.55, arches[i].z];
const RUNS = [
  { name: 'Under the arches', by: 'plane', r: 9, best: 26, at: [[150, 16, 50], A(1), [282, 22, 44], A(2), A(5), [470, 30, 120], [440, 52, 200], [350, 56, 250], [250, 48, 270], [160, 40, 240], [100, 34, 200]] },
  { name: 'Garden to the camp', by: 'wing', r: 7, best: 15, at: [[-24, 108, -44], [22, 97, -4], [42, 84, 48], [30, 70, 104], [6, 56, 158], [14, 40, 208], [40, 24, 250]] },
  { name: 'Round the lagoon', by: 'plane', r: 9, best: 24, at: [[-190, 26, 170], [-232, 34, 210], [-290, 66, 250], [-340, 84, 300], [-400, 70, 250], [-390, 40, 170], [-330, 22, 120], [-260, 24, 120], A(4), [-120, 30, 60]] },
];
export function createRuns({ scene, sound, fx, tell, pay }) {
  const geo = new THREE.TorusGeometry(1, 0.045, 7, 32), gold = new THREE.MeshBasicMaterial({ color: 0xffc83c }), next = new THREE.MeshBasicMaterial({ color: 0xff7a3c }), later = new THREE.MeshBasicMaterial({ color: 0xffe3c0, transparent: true, opacity: 0.6 }); let run = null, clock = 0;
  const rings = RUNS.map(q => q.at.map((p, i) => { const m = new THREE.Mesh(geo, gold); m.scale.setScalar(q.r); m.frustumCulled = false; const a = q.at[Math.max(0, i - 1)], b = q.at[Math.min(q.at.length - 1, i + 1)]; m.userData.turn = Math.atan2(b[0] - a[0], b[2] - a[2]); m.visible = false; scene.add(m); return m; }));
  return { get run() { return run; }, starts: () => RUNS.map(q => ({ p: q.at[0], text: q.name })), goal: () => (run ? `${run.q.name}: ${run.i} of ${run.q.at.length - 1}, ${run.t.toFixed(1)} s` : null),
    update(dt, b, eye, flying) {
      clock += dt; const near = (p, r) => Math.hypot(nearer(p[0], b.x) - b.x, p[1] - b.y - 1, nearer(p[2], b.z) - b.z) < r;
      if (!run) { if (flying) RUNS.forEach((q, n) => { if (!run && near(q.at[0], q.r)) { run = { q, n, i: 1, t: 0, wait: 0 }; sound.play('ring'); tell.note(q.name, `Under ${q.best} seconds pays double`); } }); }
      else { run.t += dt; run.wait += dt; const p = run.q.at[run.i]; if (near(p, run.q.r + 1.5)) { sound.play('ring', null, 1 + run.i * 0.09); fx.glow(b.x, b.y + 1, b.z, 2, 0xffc83c, 0.2); run.wait = 0; if (++run.i >= run.q.at.length) { const fast = run.t < run.q.best; tell.big(`${run.t.toFixed(1)} seconds`, `${run.q.name}, ${fast ? 160 : 80} embers`); pay(fast ? 160 : 80); sound.play('level'); run = null; } } else if (run.wait > 11) { tell.note('Run over', 'The gold ring starts it again'); run = null; } }
      rings.forEach((L, n) => L.forEach((m, i) => { const p = RUNS[n].at[i], on = run ? run.n === n && i >= run.i && i < run.i + 3 : i === 0; m.visible = on; if (!on) return; m.position.set(nearer(p[0], eye.x), p[1], nearer(p[2], eye.z)); m.rotation.set(0, m.userData.turn, clock * 0.6); m.material = run ? (i === run.i ? next : later) : gold; }));
    } };
}
