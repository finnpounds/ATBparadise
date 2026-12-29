// How a trail of your own looks (rules in ownTrail.js): your kickers and signs, a mesh or two each, and the branches hanging into the trails, two draw calls for all of them.
import * as THREE from 'three';
import { LIMBS, signs, kickers, KICKERS, WIDE } from './ownTrail.js';

const LEAVES = 7;
export function createOwnTrailMesh({ scene, state, height, cut }) {
  // ---- Signs ----
  const wood = new THREE.MeshLambertMaterial({ color: 0x8a6440, flatShading: true }), up = new THREE.Group(); scene.add(up);
  function board(o) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 160;
    x.fillStyle = '#d9bd8b'; x.fillRect(0, 0, 512, 160); x.strokeStyle = 'rgba(120,80,40,.25)'; x.lineWidth = 3;
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(0, 18 + i * 32); x.bezierCurveTo(160, 8 + i * 34, 330, 34 + i * 30, 512, 20 + i * 31); x.stroke(); }
    let size = 84; do { x.font = `800 ${size -= 4}px ui-rounded, "Avenir Next", system-ui, sans-serif`; } while (x.measureText(o.t).width > 460 && size > 24);
    x.fillStyle = '#1f3d36'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.t, 256, 84);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const g = new THREE.Group(), face = new THREE.MeshLambertMaterial({ map }), plank = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.32, 0.035), [wood, wood, wood, wood, face, face]), post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.25, 6), wood);
    plank.position.y = 1.18; plank.rotation.z = 0.025; post.position.set(0, 0.42, 0); plank.castShadow = post.castShadow = true;
    g.add(plank, post); g.position.set(o.x, height(o.x, o.z), o.z); g.rotation.y = o.a; g.userData.o = o;
    return g;
  }
  function showSigns() {
    for (const g of [...up.children]) if (!signs(state).includes(g.userData.o)) { up.remove(g); g.children.forEach(m => { m.geometry.dispose(); }); g.children[0].material[4].map.dispose(); g.children[0].material[4].dispose(); }
    for (const o of signs(state)) if (!up.children.some(g => g.userData.o === o)) up.add(board(o));
  }
  showSigns();
  // ---- Kickers: bare packed dirt over the shape the ground already has, a draw call each. ----
  const dirt = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), heaps = new THREE.Group(), dc = new THREE.Color(); scene.add(heaps);
  function heap(o) {
    const K = KICKERS[o.k], fx = Math.sin(o.a), fz = Math.cos(o.a), NU = 28, NV = 14, W = 2.75 * WIDE, L = K.len / 2 - 0.05, pos = [], col = [], idx = [];
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
      const rag = 0.94 + 0.045 * Math.sin(i * 1.1 + (j > NV / 2 ? 2 : 0)) + 0.025 * Math.sin(i * 2.7), u = (-L + 2 * L * i / NU) * (i === 0 || i === NU ? 0.9 + 0.1 * ((j * 3) % 5) / 4 : 1), v = (-W + 2 * W * j / NV) * rag * (0.82 + 0.18 * Math.sin(Math.PI * i / NU)), x = o.x + fx * u + fz * v, z = o.z + fz * u - fx * v, edge = Math.min(1, 2.6 * (1 - Math.abs(v) / W), 6 * (1 - Math.abs(u) / L)), n = ((i * 7 + j * 13) % 5) / 5;
      pos.push(x, height(x, z) + 0.1 * edge - 0.04 * (1 - edge), z);
      dc.setHSL(0.058, 0.58, (Math.abs(v) < 0.5 ? 0.25 : Math.abs(v) < 1.3 ? 0.2 : 0.15) + 0.03 * n); col.push(dc.r, dc.g, dc.b);      // paler down the middle, where it is packed
      if (i < NU && j < NV) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    if (geo.attributes.normal.getY((NU >> 1) * (NV + 1) + (NV >> 1)) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; geo.setIndex(idx); geo.computeVertexNormals(); }
    const m = new THREE.Mesh(geo, dirt); m.receiveShadow = true; m.userData.o = o; return m;
  }
  function showKickers() {
    for (const m of [...heaps.children]) if (!kickers(state).includes(m.userData.o)) { heaps.remove(m); m.geometry.dispose(); }
    for (const o of kickers(state)) if (KICKERS[o.k] && !heaps.children.some(m => m.userData.o === o)) heaps.add(heap(o));
  }
  showKickers();
  // ---- Branches ----
  const n = LIMBS.length, bark = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.034, 1, 5).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: 0x5f4a35 }), Math.max(1, n * 2));
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), Math.max(1, n * LEAVES)), q = new THREE.Object3D(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), tint = new THREE.Color();
  bark.castShadow = leaf.castShadow = true; bark.frustumCulled = leaf.frustumCulled = false; bark.count = n * 2; leaf.count = n * LEAVES;
  // Branch i from beside the trail out over it, sway: 0 still, to 1 just brushed.
  function limb(i, sway = 0) {
    const L = LIMBS[i], gone = cut(i), cx = Math.cos(L.a) * L.side, cz = -Math.sin(L.a) * L.side, ax = Math.sin(L.a), az = Math.cos(L.a), y0 = height(L.x + cx * (L.half + 1.7), L.z + cz * (L.half + 1.7));
    const at = u => [L.x + cx * (L.half + 1.7 - u * (L.half + 1.9)) + ax * (0.35 * u + 0.25 * sway * u), y0 + 0.2 + (L.y + 0.35) * Math.sin(Math.min(1, u * 1.5) * Math.PI / 2) - 0.4 * u * u - 0.12 * sway * u, L.z + cz * (L.half + 1.7 - u * (L.half + 1.9)) + az * (0.35 * u + 0.25 * sway * u)];
    [[0, 0.5], [0.5, 1]].forEach(([a, b], k) => {
      const p = at(a), r = at(gone ? a + 0.001 : b); V.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]);
      q.position.set(...p); q.quaternion.setFromUnitVectors(Y, V.clone().normalize()); q.scale.set(k ? 0.6 : 1, V.length(), k ? 0.6 : 1); if (gone) q.scale.set(k ? 0 : 1, k ? 0 : 0.35, k ? 0 : 1);      // cut back: a stub by the side
      q.updateMatrix(); bark.setMatrixAt(i * 2 + k, q.matrix);
    });
    for (let k = 0; k < LEAVES; k++) {
      const u = 0.42 + 0.58 * k / (LEAVES - 1), p = at(u), h = ((i * 31 + k * 17) % 11) / 11, s = gone ? 0 : 0.2 + 0.1 * h;
      q.position.set(p[0] + ax * (h - 0.5) * 0.5, p[1] - 0.05 - 0.1 * h, p[2] + az * (h - 0.5) * 0.5); q.rotation.set(h * 3, k, h); q.scale.set(s * 1.25, s * 0.6, s); q.updateMatrix(); leaf.setMatrixAt(i * LEAVES + k, q.matrix);
    }
  }
  for (let i = 0; i < n; i++) { limb(i); for (let k = 0; k < LEAVES; k++) leaf.setColorAt(i * LEAVES + k, tint.setHSL(0.24 + 0.05 * ((i + k) % 3) / 2, 0.42, 0.27 + 0.06 * (k % 2))); }
  if (n) scene.add(bark, leaf);
  const swaying = new Map();
  return {
    signs: showSigns, kickers: showKickers,
    limb(i) { limb(i); bark.instanceMatrix.needsUpdate = leaf.instanceMatrix.needsUpdate = true; },
    // Each frame, by whoever rides: true as a branch is brushed.
    tick(dt, x, z, moving) {
      let hit = false;
      for (let i = 0; i < n; i++) if (!cut(i) && !swaying.has(i) && moving && Math.abs(LIMBS[i].x - x) < 1.5 && Math.abs(LIMBS[i].z - z) < 1.5) { swaying.set(i, 0); hit = true; }
      for (const [i, t] of swaying) { const u = t + dt; if (u > 1.6 || cut(i)) { swaying.delete(i); this.limb(i); } else { swaying.set(i, u); limb(i, Math.exp(-2.4 * u) * Math.cos(u * 9)); bark.instanceMatrix.needsUpdate = leaf.instanceMatrix.needsUpdate = true; } }
      return hit;
    },
  };
}
