// Draws the season puddles (seasonPuddles.js) and takes you through. The water is a puddle's own (sky.js), with a fill and a sky of its own: full in any weather.
import * as THREE from 'three';
import { SPOTS, SIZE, across, seen, inside } from './seasonPuddles.js';

// cross(to): turn the year to it (main.js). may(): whether you can go through now. spots: others than the map's own (year/snowjobs.js).
export function createSeasonPools({ scene, world, id, spots = SPOTS[id] ?? [], state, water, list, sound, cross, rumble, may }) {
  const beyond = { value: new THREE.Vector4() }, mat = water.clone(); mat.uniforms = { ...water.uniforms, fill: { value: 1 }, beyond }; mat.defines = { ...water.defines };
  const all = spots.map(([x, z], i) => {
    const p = { x, z, heading: i * 1.9 + x, ...SIZE, y: world.height(x, z) + 0.03, always: true, shows: 0 }, s = Math.sin(p.heading), c = Math.cos(p.heading), N = 28, rings = [0.35, 0.7, 1], pos = [], rim = [], idx = [];
    const put = (u, v, k) => { const dx = s * u + c * v, dz = c * u - s * v; pos.push(dx, world.height(x + dx, z + dz) + 0.035 - p.y, dz); rim.push(k); };
    put(0, 0, 0); for (const k of rings) for (let j = 0; j < N; j++) { const t = j / N * Math.PI * 2, w = k === 1 ? 1 + 0.06 * Math.sin(t * 3 + x) + 0.04 * Math.sin(t * 5 + z) : 1; put(Math.cos(t) * p.a * k * w, Math.sin(t) * p.b * k * w, k); }
    for (let j = 0; j < N; j++) { const n = (j + 1) % N; idx.push(0, 1 + n, 1 + j); for (let r = 0; r < 2; r++) { const a = 1 + r * N; idx.push(a + j, a + n, a + N + n, a + j, a + N + n, a + N + j); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('rim', new THREE.Float32BufferAttribute(rim, 1)); g.setAttribute('wood', new THREE.Float32BufferAttribute(new Float32Array(rim.length), 1)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.position.set(x, p.y, z); m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); list.push(p); p.was = false; p.mesh = m; return p;
  });
  let sheet = null, left = 0;
  // One that has dried up, or that goes with the scene it was in.
  const dry = p => { const i = list.indexOf(p); if (i >= 0) list.splice(i, 1); all.splice(all.indexOf(p), 1); p.mesh.removeFromParent(); p.mesh.geometry.dispose(); };
  return { all, dry, frame(dt, me) {
    const there = seen(across(state.year).year); beyond.value.set(...there.air);
    for (const p of all) {
      p.shows = there.look; const k = Math.abs((me.y ?? p.y) - p.y) > 1.5 ? -1 : inside(p, me.x, me.z);
      if (k < 0) { p.was = false; continue; }
      if (k < 0.3 || p.was || !may()) continue;
      p.was = true; const to = across(state.year, state.settings.seasons); left = 0.7;       // out of it again before it takes you back
      sound.dip(0, 1, 1); sound.tone({ type: 'sine', freq: 180, to: 60, len: 0.5, vol: 0.07 }); sound.footstep('water'); rumble(0.6, 0.9, 160);
      if (!sheet) { sheet = document.createElement('div'); sheet.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;background:radial-gradient(circle at 50% 78%,#f4fafb,#c9dde4 45%,#8fb2c0)'; document.body.append(sheet); }
      cross(to);
    }
    if (left > 0) { left -= dt; sheet.style.opacity = 0.95 * Math.max(0, left / 0.7) ** 1.5; if (left <= 0) { sheet.remove(); sheet = null; } }
  } };
}
