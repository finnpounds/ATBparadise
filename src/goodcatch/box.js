// Day five's box (Finn, 2026-12-31: "you should just like have probably like a bunch of kendamas ... you just like give bro a freshie"): twelve of them, stood up in it on a stump in the park. What is done with them: games.js, gift().
//
//   const B = createBox(scene, y)        B.show(on); B.fill(); B.take(i): that one is gone; B.frame(dt, G): as the gift's game stands; B.look(camera): where you look from while you choose
import * as THREE from 'three';
import * as KD from '../kendama.js';
import { kenModel, dress } from '../kenMesh.js';
import { FRESH } from './games.js';

const AT = [-0.95, 1.55], HIGH = 0.44, W = 0.64, D = 0.46, H = 0.16;      // where, how high the stump is, the box

export function createBox(scene, y) {
  const all = new THREE.Group(), card = new THREE.MeshLambertMaterial({ color: 0xc69a63, side: THREE.DoubleSide }), inside = new THREE.MeshLambertMaterial({ color: 0xa57c4c }), add = (g, m, x, Y, z, into = all) => { const o = new THREE.Mesh(g, m); o.position.set(x, Y, z); o.castShadow = o.receiveShadow = true; into.add(o); return o; };
  all.position.set(AT[0], y(...AT), AT[1]); all.rotation.y = -0.35; scene.add(all); all.visible = false;
  add(new THREE.CylinderGeometry(0.4, 0.47, HIGH + 0.2, 11), new THREE.MeshLambertMaterial({ color: 0x6f5138, flatShading: true }), 0, HIGH / 2 - 0.1, 0); add(new THREE.CylinderGeometry(0.385, 0.385, 0.01, 11), new THREE.MeshLambertMaterial({ color: 0xd3ac77 }), 0, HIGH, 0);
  const box = new THREE.Group(); box.position.y = HIGH + 0.008; all.add(box);
  add(new THREE.BoxGeometry(W, 0.012, D), inside, 0, 0.006, 0, box);
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.012, H, D), card, s * W / 2, H / 2, 0, box); add(new THREE.BoxGeometry(W, H, 0.012), card, 0, H / 2, s * D / 2, box); }
  // Four flaps, each on its own edge.
  const flaps = [[0, D / 2, W, D / 2, 0], [0, -D / 2, W, D / 2, Math.PI], [W / 2, 0, D, 0.16, Math.PI / 2], [-W / 2, 0, D, 0.16, -Math.PI / 2]].map(([x, z, w, d, turn], i) => { const g = new THREE.Group(), lid = new THREE.Group(); g.position.set(x, H + (i > 1 ? 0 : 0.004), z); g.rotation.y = turn; add(new THREE.BoxGeometry(w - 0.01, 0.006, d), card, 0, 0, -d / 2, lid); g.add(lid); box.add(g); return lid; });
  // Who it is from, on the side you see.
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fbf3e2'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#d2482a'; g.fillRect(0, 0, 256, 16); g.fillStyle = '#33261a'; g.font = '700 42px "Avenir Next", system-ui, sans-serif'; g.fillText('For you', 20, 70); g.font = '500 28px "Avenir Next", system-ui, sans-serif'; g.fillText('from Mako', 20, 106);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; const label = add(new THREE.PlaneGeometry(0.22, 0.11), new THREE.MeshLambertMaterial({ map: tex }), 0.12, H * 0.52, -D / 2 - 0.008, box); label.rotation.y = Math.PI; label.castShadow = false;
  const kens = FRESH.map(([, look], i) => {
    const m = kenModel(look.c), stand = new THREE.Group(); dress(m, look); m.ken.add(m.tama); m.tama.position.set(...KD.SEATS.spike); m.ken.position.y = 0.012; stand.add(m.ken);
    stand.userData.home = [(W - 0.08) / 2 - (0.5 + i % 4) / 4 * (W - 0.08), 0, (0.5 + Math.floor(i / 4)) / 3 * (D - 0.06) - (D - 0.06) / 2]; stand.rotation.y = i * 2.1; box.add(stand); return stand;
  });
  let open = 0, t = 0;
  const up = FRESH.map(() => 0), eye = new THREE.Vector3(), on = new THREE.Vector3();
  function fill() { open = 0; up.fill(0); for (const k of kens) k.visible = true; }
  function frame(dt, G) {
    if (!all.visible) return;
    t += dt; open += ((!G || G.at !== 'shut' ? 1 : 0) - open) * Math.min(1, 4.5 * dt);
    flaps.forEach((f, i) => { f.rotation.x = -(i > 1 ? 2.3 : 2.05) * Math.min(1, Math.max(0, open * 1.35 - (i > 1 ? 0.35 : 0))); });
    kens.forEach((k, i) => {
      if (G) k.visible = !G.taken.has(i);
      up[i] += ((G?.picking && G.on === i ? 1 : 0) - up[i]) * Math.min(1, 11 * dt); const [x, , z] = k.userData.home, u = up[i];
      k.position.set(x * (1 - 0.5 * u), 0.34 * u, z * (1 - u) - 0.16 * u); if (u > 0.02) k.rotation.y += 1.4 * u * dt;
    });
  }
  function look(camera, u) { box.localToWorld(eye.set(0, 0.8, -0.72)); box.localToWorld(on.set(0, 0.2, 0.04)); camera.position.lerp(eye, u); return on; }
  return { show: v => { all.visible = v; }, fill, frame, look, at: AT, free: (x, z) => !all.visible || Math.hypot(x - AT[0], z - AT[1]) > 0.85 };
}
