// The storm of the story Second Best Day Ever (chapters 9 to 11), and the way between its two worlds. The night of chapter ten there is one
// storm: his window at home and the game's sky are drawn by different code, so both read its numbers from here, and use the same flakes.
// Also here: the picture going from one world to the other without a cut (between), wind out of plain noise, a bolt of lightning, and snow
// lying on people who have stood still in it.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// hour and month; wind in mph and where it blows to (a heading); flakes: how many, how fast they come down (m/s); bolts: seconds between.
// left: how the street lies the morning after, for whoever comes next (month, sky, hour).
export const STORM = { hour: 20.73, month: 10.5, wind: 22, to: 1.1, flakes: 4200, falls: 2, bolts: [9, 17], left: { month: 10.5, sky: 'clear', hour: 8.2 } };
// The dark bank of cloud that stands over the hills the evening before, in both.
export const BANK = { color: 0x39415a, top: 0x6d6a86 };

const wrap = (v, half) => v - Math.floor((v + half) / (2 * half)) * 2 * half;
// Snow coming down on a slant. step(dt, eye, k): round the eye, k 0 to 1 how thick. box: half its width, height and depth; at: it stays there in place of going with the eye.
export function snowfall(scene, { n = STORM.flakes, box = [15, 8, 15], at = null, wind = STORM.wind, to = STORM.to, falls = STORM.falls, size = 0.1 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#fffc'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  const p = new Float32Array(n * 3), geo = new THREE.BufferGeometry(), mat = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: 0xf4f8ff, size, transparent: true, depthWrite: false, opacity: 0 }), m = new THREE.Points(geo, mat), last = V(0, 0, 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) p[i * 3 + j] = (Math.random() * 2 - 1) * box[j];
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); m.frustumCulled = false; scene.add(m);
  let t = 0, first = true;
  return { root: m, wind, step(dt, eye = at, k = 1) {
    t += dt; const w = this.wind / 2.237 * 0.8 * (1 + 0.35 * Math.sin(t * 0.7) + 0.2 * Math.sin(t * 1.9)), wx = Math.sin(to) * w, wz = Math.cos(to) * w, o = at ?? eye;
    const dx = first ? 0 : o.x - last.x, dy = first ? 0 : o.y - last.y, dz = first ? 0 : o.z - last.z; first = false; last.copy(o); m.position.copy(o); m.visible = k > 0.005; mat.opacity = 0.92 * Math.min(1, k * 2.2);
    const some = Math.round(n * clamp(k, 0, 1)); geo.setDrawRange(0, some);
    for (let i = 0; i < some; i++) { const j = i * 3, own = 0.75 + (i % 9) * 0.07; p[j] = wrap(p[j] + (wx * own + 0.5 * Math.sin(t * 1.3 + i)) * dt - dx, box[0]); p[j + 1] = wrap(p[j + 1] - falls * own * dt - dy, box[1]); p[j + 2] = wrap(p[j + 2] + (wz * own + 0.4 * Math.cos(t * 1.1 + i * 1.7)) * dt - dz, box[2]); }
    geo.attributes.position.needsUpdate = true;
  } };
}
// The wind: one breath of it over the end of another. Call it every frame; k is how hard it blows, low above 1 is heard from indoors.
export function howl(sound) { let due = 0; return (dt, k = 1, low = 1) => { if (k > 0.02 && (due -= dt) < 0) { due = 1.5 + 1.2 * Math.random(); sound.gust(k, low); } }; }
// A jagged line of light from a to b, with a few forks: a mesh to add. wide in meters; opacity on .material.
export function bolt(a, b, { wide = 0.22, wander = 0.55, color = 0xdfe4ff, forks = 4, steps = 60, rand = Math.random } = {}) {
  const pos = [], eye = b.clone().sub(a), side = V(-eye.z, 0, eye.x), len = eye.length(); if (side.lengthSq() < 1e-6 * len * len) side.set(1, 0, 0.3); side.normalize(); const other = side.clone().cross(eye).normalize();
  const run = (p, q, w, n, depth) => {
    let last = p.clone(), u1 = 0, u2 = 0; const o = wander * p.distanceTo(q) / n * 2;
    for (let i = 1; i <= n; i++) {
      const k = i / n, ends = Math.min(1, (n - i) / 5); u1 = u1 * 0.86 + (rand() - 0.5) * 2 * o; u2 = u2 * 0.86 + (rand() - 0.5) * 2 * o;
      const to = p.clone().lerp(q, k).addScaledVector(side, u1 * ends).addScaledVector(other, u2 * ends), h = w * (1 - 0.4 * k) / 2;
      for (const s of [side, other]) { const u = s.clone().multiplyScalar(h); pos.push(...last.clone().sub(u), ...last.clone().add(u), ...to.clone().add(u), ...last.clone().sub(u), ...to.clone().add(u), ...to.clone().sub(u)); }
      if (depth < forks && rand() < 0.15) { depth++; run(to, to.clone().lerp(q, 0.2 + 0.3 * rand()).addScaledVector(side, (rand() - 0.5) * len * 0.3), w * 0.45, 8, 99); }
      last = to;
    }
  };
  run(a, b, wide, steps, 0);
  const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  m.frustumCulled = false; return m;
}
// Snow on a head and two shoulders, for somebody who has stood in it a while: put on the figure, k how much. h: how tall they are, in meters.
const heap = new THREE.IcosahedronGeometry(1, 2), white = new THREE.MeshLambertMaterial({ color: 0xf6f9fd });
export function snowed(g, h = 1.76, k = 1, { head = 0.06 } = {}) {
  const at = (x, y, z, a, b, c) => { const m = new THREE.Mesh(heap, white); m.position.set(x, y, z); m.scale.set(a, b * k, c); m.castShadow = false; g.add(m); return m; }, s = h / 1.76;
  return [at(0, h + head - 0.055, 0.015, 0.1 * s, 0.05, 0.12 * s), at(0.17 * s, 1.475 * s, -0.01, 0.075, 0.03, 0.09), at(-0.17 * s, 1.475 * s, -0.01, 0.075, 0.03, 0.09)];
}

// Every light on the island out: houses, porches, lamps, the lighthouse, the lanterns in the wood. As they were when the step ends. keep(house): not this one.
export function lightsOut(D, keep = () => false) {
  const T = window.ownTown, { S } = D; if (!T) return;
  const of = h => !keep(h), lamps = k => { for (const l of Object.values(T.pieces)) for (const g of l) g.userData.night?.(k); for (const h of T.houses.values()) if (of(h)) h.g.userData.night?.(k); }, shops = new Set();
  for (const h of T.houses.values()) if (of(h)) { T.hold(h); for (const w of h.windows) w.set('dark'); if (h.kind !== 'home') h.g.userData.light?.(0); }
  D.scene.traverse(o => { if (o.material?.emissive?.getHex() === 0xffb55a) shops.add(o.material); }); for (const m of shops) m.emissive.setHex(0);      // (the plainer buildings, townMesh.js)
  S.par((function* () { for (let i = 0; i < 3; i++) { yield; lamps(0); } })());      // (the town sets its own on its first frame)
  S.later(() => { lamps(1); for (const m of shops) m.emissive.setHex(0xffb55a); for (const h of T.houses.values()) if (of(h)) { T.hold(h, false); if (h.kind !== 'home') h.g.userData.light?.(null); } });
}

// While a scene in his room is on (H, home.js), the world can take the screen and give it back, as often as it likes and in one frame, and the game's
// picture can be on his laptop or in his window: G.world(true | false), G.step(dt) once a frame, and G.paint(ctx, x, y, w, h, camera).
export function between(D, H) {
  const { host, scene, camera } = D, R = host.renderer, el = H.set.renderer.domElement; let out = false;
  const G = {
    get out() { return out; },
    world(on) { out = on; el.style.visibility = on ? 'hidden' : ''; H.scene.visible = !on; },
    air(dt) { host.air(dt, 0); host.updateTiles(D.b.x, D.b.z); },
    // The world's own frame: its sky, weather and picture. The people in it are stepped by whoever put them there.
    step(dt) { if (!out) return; G.air(dt); R.render(scene, camera); },
    // The world as cam sees it, onto a canvas. shape: the picture's width over its height.
    paint(ctx, x, y, w, h, cam = camera) { const was = cam.aspect; cam.aspect = w / h; cam.updateProjectionMatrix(); R.render(scene, cam); ctx.drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, x, y, w, h); cam.aspect = was; cam.updateProjectionMatrix(); },
  };
  H.S.later(() => G.world(false));
  return G;
}
