// The pictures of Wheels, the videos on your phone (wheels.js has their words): each is a small scene of the game's own people, bikes and
// animals, played over and over while it is on the screen. Nothing here touches the world outside: a scene has its own light and ground, holds
// still when it isn't being watched, and is thrown away two swipes later. cell.js asks for one with `playReel` and draws it into the phone.
//
// A new video: a line in REELS (wheels.js) and a scene of the same name here. A scene is given the kit `k` below, sets itself up, and hands
// back play(t, dt): t runs 0 to the video's length and starts over. Everything it does must follow from t, or be put back when t is small.
import * as THREE from 'three';
import { person, live, act, keeper } from './peopleMesh.js';
import { buildBike, fuse, poseBike } from './bikeMesh.js';
import { partModel } from './itemMesh.js';
import { catProp, make, pose, buildCat, box, blob, stick } from './creature.js';
import { buildDog } from './dog.js';
import { buildRabbit } from './animals.js';
import { cow, horse } from './livestock.js';
import { bird } from './chickens.js';
import { someone } from './apparel.js';
import { PARTS, PRESETS } from './catalogue.js';

const { sin, cos, PI, min, max, abs, floor } = Math, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ramp = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const HELD = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, lean: 0, wheelie: 0, nose: 0, stand: 0, vx: 0, vz: 0, steer: 0, crank: 0, grounded: true, table: 0, drift: 0 };
const SKIES = { day: ['#5fa8dd', '#d8ecf2'], dusk: ['#3b3a6e', '#f08a4b', '#ffd27a'], grey: ['#8c98a3', '#cfd5d8'], pink: ['#f2b8c6', '#fbe9d7'], night: ['#0f1530', '#33406e'], studio: ['#e8e2d6', '#cfc6b4'], mint: ['#a8d8c0', '#eaf6ea'], hot: ['#ff5d73', '#ffc23d'] };
const skies = {}, dup = new Map();      // both kept: a few pictures and a copy of each material used, however many videos you watch
function sky(name) {
  if (skies[name]) return skies[name];
  const c = document.createElement('canvas'), g = c.getContext('2d'), list = SKIES[name];
  c.width = 4; c.height = 256;
  const f = g.createLinearGradient(0, 0, 0, 150);
  list.forEach((col, i) => f.addColorStop(i / (list.length - 1), col));
  g.fillStyle = f; g.fillRect(0, 0, 4, 256);
  const tex = skies[name] = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
// The world's own materials are lit by the world's lamps: a video uses copies, or both would be set up afresh every frame.
const copyOf = m => Object.hasOwn(m, 'onBeforeCompile') || m.isShaderMaterial ? m : dup.get(m) ?? dup.set(m, m.clone()).get(m);

function kit(ctx) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 0.5, 0.05, 400), own = [];
  const lamp = new THREE.HemisphereLight(0xffffff, 0x8a8a78, 1.9), sun = new THREE.DirectionalLight(0xfff4e0, 2.1);
  sun.position.set(-3, 6, 4); scene.add(lamp, sun);
  let was = -1, now = 0;
  const add = (o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const k = {
    ctx, scene, camera, sun, lamp, add,
    tick(t) { was = t < now ? -1 : now; now = t; },
    at: s => was < s && now >= s,                             // the one frame that second goes by in
    sfx: (name, s) => { if (was < s && now >= s) ctx.sfx(name); },
    cam(x, y, z, tx, ty, tz, fov = 50) { camera.position.set(x, y, z); camera.lookAt(tx, ty, tz); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } },
    sky(name) { scene.background = sky(name); },
    // Open ground, with a path across it if it has one, and trees standing about.
    land(name, green = 0x7fa35a, trees = 7, path = null) {
      k.sky(name);
      const g = new THREE.Mesh(new THREE.CircleGeometry(90, 28).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: green })); add(g);
      if (path != null) add(box(path, 0.02, 160, 0xb79a72), 0, 0.001, 0);
      for (let i = 0; i < trees; i++) { const s = i % 2 ? 1 : -1; k.tree(s * (4.5 + i * 1.7 % 5), -7 - i * 3.3, 1 + i * 0.37 % 0.7); }
    },
    tree(x, z, s = 1, c = 0x4f7d43) { const g = new THREE.Group(); g.add(stick(0.12, 0.2, 1.6, 0x6b4d35, 0, 0, 0), blob(1.15, 1, 1.25, 1, c, 0, 2.6, 0), blob(0.8, 1, 1, 1, c, 0.5, 3.4, 0.2)); g.scale.setScalar(s); return add(g, x, 0, z); },
    // A shop: a back wall, a floor, a bench along the wall at `bench` metres high.
    room(wall = 0xb9c4b1, floor_ = 0x8a6b4d, bench = 0) {
      k.sky('studio');
      add(box(14, 7, 0.1, wall), 0, 3.5, -1.6); add(box(14, 0.1, 9, floor_), 0, -0.05, 2.5);
      if (bench) { add(box(6, 0.08, 1.1, 0xa87c4f), 0, bench - 0.04, -0.4); add(box(6, 0.5, 0.05, 0x7c5a3a), 0, bench - 0.4, 0.05); }
    },
    folk(who, x = 0, z = 0, face = 0, y = 0) {
      const me = who?.isObject3D ? who : person(typeof who === 'number' ? someone(who) : who), w = { x, y, z, face };
      scene.add(me);
      return { me, w, do: (dt, more = {}) => { Object.assign(w, more); live(me, dt, w); w.look = w.hands = w.beat = null; w.talk = false; w.squat = 0; }, act: name => act(me, name) };
    },
    // A bike, somebody on it if there is a `who`. go(dt, { x, z, heading... }) works the speed out of where it is and where it was.
    bike(build = PRESETS['Basket bike'], who = null, x = 0, z = 0, heading = 0) {
      const b = buildBike(build, { rider: !!who, who, lite: true }); fuse(b, !!who);
      own.push(b); scene.add(b);
      const s = { ...HELD, x, z, heading };
      const bk = { b, s, go(dt, more = {}, pedalling = false) {
        const ox = s.x, oz = s.z; Object.assign(s, more);
        const far = Math.hypot(s.x - ox, s.z - oz), k_ = dt > 0 && far < 1.5 ? 1 / dt : 0; s.vx = (s.x - ox) * k_; s.vz = (s.z - oz) * k_;
        if (pedalling) s.crank += dt * 7;
        poseBike(b, s, pedalling, dt); return bk;
      } };
      for (let i = 0; i < 3; i++) poseBike(b, s, false, 1);
      return bk;
    },
    cat(coat = 'ginger', x = 0, y = 0, z = 0, ry = 0) { const a = make('cat-' + coat, () => buildCat(coat)); add(a.root, x, y, z, ry); return { root: a.root, pose: q => pose(a, q) }; },
    dog(x = 0, y = 0, z = 0, ry = 0) { const a = make('dog', buildDog); add(a.root, x, y, z, ry); return { root: a.root, pose: q => pose(a, q) }; },
    rabbit(x = 0, z = 0, ry = 0) { const a = make('rabbit', buildRabbit); add(a.root, x, 0, z, ry); return { root: a.root, pose: q => pose(a, q) }; },
    cow(x, z, ry, look = 'patch') { const c = cow(['cow', 0xf1ece2, 0x2a2522, look], 1, 5); add(c.g, x, 0, z, ry); c.head.rotation.x = c.up; return c; },
    horse(x, z, ry) { const h = horse(['horse', 0x8a5230, 0x2a1d16, 'blaze'], 1, 3); add(h.g, x, 0, z, ry); h.head.rotation.x = h.up; return h; },
    hen(color, x, z, ry, rooster = false) { return add(bird(color, rooster), x, 0, z, ry); },
    // A part out of the catalogue, its middle at the point and as big as asked (metres).
    part(slot, id, size, x = 0, y = 0, z = 0) {
      const p = PARTS[slot].find(q => q.id === id) ?? PARTS[slot].find(q => q.id !== 'none'), hold = new THREE.Group();
      let o;
      if (slot === 'frame') { o = buildBike({ ...PRESETS['My Hardrock'], frame: p.id, paint: 'factory' }, { rider: false }); for (const [s, gs] of Object.entries(o.userData.slots)) if (s !== 'frame' && s !== 'fork') for (const g of gs) g.visible = false; own.push(o); }
      else o = partModel(slot, p, true);
      const b = new THREE.Box3(); o.updateMatrixWorld(true);
      o.traverseVisible(q => { if (q.geometry) { q.geometry.computeBoundingBox(); b.union(q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld)); } });
      const s = size / (b.getSize(new THREE.Vector3()).length() || 1); b.getCenter(o.position).multiplyScalar(-1);
      hold.add(o); hold.scale.setScalar(s); return add(hold, x, y, z);
    },
    // A plain spoked wheel, standing up across the view.
    wheel(r = 0.34, x = 0, y = 0, z = 0) {
      const g = new THREE.Group(), put = (geo, c) => g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c })));
      put(new THREE.TorusGeometry(r, 0.02, 8, 36), 0x1d1d1f); put(new THREE.TorusGeometry(r - 0.03, 0.012, 6, 36), 0xc9ccd0); put(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 10).rotateX(PI / 2), 0xb0b4b8);
      for (let i = 0; i < 18; i++) { const s = box(0.004, r - 0.03, 0.004, 0xd4d7da), a = i / 18 * TAU; s.position.set(-sin(a) * r * 0.46, cos(a) * r * 0.46, i % 2 ? 0.015 : -0.015); s.rotation.z = a; g.add(s); }
      return add(g, x, y, z);
    },
    // Bits flying: fire(n, x, y, z, how hard); they fall and are gone by themselves.
    bits(n = 30, color = 0xf4f4ee, size = 0.05) {
      const cloud = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(size, 0), new THREE.MeshLambertMaterial({ color }), n), M = new THREE.Matrix4(), q = [];
      cloud.frustumCulled = false; scene.add(cloud);
      for (let i = 0; i < n; i++) q.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0 });
      return { mesh: cloud, fire(c, x, y, z, v = 3, up = 1) { for (const p of q) { if (c <= 0) break; if (p.life > 0) continue; c--; const a = Math.random() * TAU, s = v * (0.3 + Math.random() * 0.7); Object.assign(p, { x, y, z, vx: cos(a) * s, vy: s * up * Math.random() * 1.4, vz: sin(a) * s, life: 1.6 }); } },
        go(dt, g = 9) { q.forEach((p, i) => { p.life -= dt; p.vy -= g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < size && p.life > 0) { p.y = size; p.vx = p.vz = p.vy = 0; } cloud.setMatrixAt(i, M.makeTranslation(p.x, p.life > 0 ? p.y : -99, p.z)); }); cloud.instanceMatrix.needsUpdate = true; } };
    },
    finish() { scene.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material)) o.material = copyOf(o.material); }); },
    drop() { scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); }); scene.clear(); own.length = 0; },
  };
  return k;
}
const phone = () => { const g = new THREE.Group(); g.add(box(0.075, 0.15, 0.01, 0x15171b)); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.14), new THREE.MeshBasicMaterial({ color: 0xcfe6ff })); s.position.z = 0.006; g.add(s); return g; };
const say = (t, ...spans) => spans.some(([a, b]) => t >= a && t < b);

export const SCENES = {
  dogstand(k) {
    k.room(0xa9bdb4, 0x7d6248, 0.85);
    k.add(box(0.34, 0.05, 0.3, 0x2b4a63), 0.32, 0.875, -0.15);
    for (const s of [-1, 1]) k.add(box(0.03, 0.5, 0.03, 0x2b4a63), 0.32, 1.12, -0.15 + s * 0.07);
    const w = k.wheel(0.34, 0.32, 1.36, -0.15), d = k.dog(-0.28, 0.85, -0.2, 1.05);
    k.add(box(0.12, 0.09, 0.1, 0xc8443a), -0.62, 0.9, -0.05); k.add(stick(0.012, 0.012, 0.2, 0xd2c14a, 0.02, 0.86, 0.1, 0, 1.45));
    return (t, dt) => {
      const wake = ramp(t, 8, 8.4) * (1 - ramp(t, 10.6, 11.4));
      w.rotation.z -= dt * (0.7 + 2 * wake);
      d.pose({ lie: 1, headDown: mix(0.55 + sin(t * 1.7) * 0.05, -0.25, wake), headYaw: wake * -0.7, tail: sin(t * 14) * 0.3 * wake - 0.4 });
      k.sfx('snore', 1); k.sfx('snore', 4.6); k.sfx('woof', 8.4);
      k.cam(-0.1 + sin(t * 0.3) * 0.08, 1.45, 1.55, 0.02, 1.12, -0.2);
    };
  },
  bottle(k) {
    k.room(0x3c4650, 0x4d4038);
    const p = k.folk({ kit: { head: 'none', top: 'thermal', bottoms: 'work-pants', socks: 'crew-black', shoes: 'boots' }, look: { skin: 2, hair: 'short', hairColor: 'grey', beard: 'full', height: 180 } }, 0, -0.5, 0);
    const b = new THREE.Group(); b.add(stick(0.036, 0.036, 0.15, 0xe8593c, 0, 0, 0), stick(0.02, 0.035, 0.03, 0x222222, 0, 0.15, 0), stick(0.011, 0.011, 0.025, 0xf2f2f2, 0, 0.18, 0)); k.scene.add(b);
    const drops = k.bits(16, 0x9fd4ee, 0.012);
    return (t, dt) => {
      const pour = ramp(t, 5, 5.5) * (1 - ramp(t, 7.4, 7.9)), near = ramp(t, 7.8, 8.2) * (1 - ramp(t, 10.2, 10.8)), x = -0.12, y = 1.24 + pour * 0.12, z = -0.12;
      p.do(dt, { talk: false, look: near > 0.5 ? [0, 1.55, 3] : [x, y + 0.1, z], hands: [[x, y, 0.36], [0.1, 1.12, 0.3]] });
      b.position.set(x, y - 0.03, z + 0.03); b.rotation.set(0, 0, pour * 2.4);
      if (pour > 0.9 && Math.random() < dt * 20) drops.fire(1, x - 0.13, y - 0.12, z, 0.1, 0);
      drops.go(dt); k.sfx('drip', 5.6); k.sfx('drip', 6.1); k.sfx('drip', 6.8); k.sfx('boom', 7.9);
      k.cam(0, 1.42, 1.5 - near * 0.75, 0, 1.36 + near * 0.12, -0.5, 46);
    };
  },
  cat41(k) {
    k.room(0xd6b98c, 0x8c6a48);
    const b = k.bike(PRESETS['Basket bike'], null, 0, 0, PI / 2 + 0.25), c = k.cat('ginger', -0.25, 0.86, 0.07, 0.9), p = k.folk(41, 1.0, -0.6, -0.9);
    return (t, dt) => {
      b.go(dt, { onStand: true, lean: 0.03 });
      p.do(dt, { look: [-0.27, 1.05, 0], hands: say(t, [2, 4.6]) ? [[-0.12, 1.12, 0.42], [0.18, 1.15, 0.42]] : null });
      if (k.at(8.4)) p.act('shrug');
      const stare = ramp(t, 5, 5.3) * (1 - ramp(t, 8, 8.5));
      c.pose({ sit: 0.95, headYaw: mix(sin(t * 0.8) * 0.4, -0.75, stare), headDown: -0.1, tail: sin(t * 2.2) * 0.5 });
      k.sfx('meow', 6);
      if (stare > 0.4) k.cam(0.12, 1.2, 0.75, -0.24, 1.13, 0.05, 40); else k.cam(0.15, 1.35, 3.1, 0.15, 0.95, 0);
    };
  },
  spoke(k) {
    k.room(0x514a44, 0x3a312b, 0.85);
    const s = k.add(new THREE.Group(), 0, 0.9, -0.1), n = 7, p = k.folk(6, 0, -0.95, 0), rag = k.add(box(0.07, 0.035, 0.05, 0xf0e8d6), 0, 0.905, -0.1), glint = k.add(blob(0.006, 1, 1, 1, 0xffffff), 0, 0.915, -0.08);
    const old = [], fresh = [];
    for (let i = 0; i < n; i++) { const a = box(0.052, 0.007, 0.007, 0x7b5a40, (i - 3) * 0.052), f = box(0.052, 0.007, 0.007, 0xe6eaee, (i - 3) * 0.052); s.add(a, f); old.push(a); fresh.push(f); }
    return (t, dt) => {
      const u = clamp((t - 0.5) / 9), x = mix(-0.17, 0.17, u) + sin(t * 9) * 0.018;
      old.forEach((o, i) => { const done = (i - 3) * 0.052 < mix(-0.2, 0.2, u); o.visible = !done; fresh[i].visible = done; });
      rag.position.x = x; glint.visible = t > 8 && t < 9.6; glint.scale.setScalar(0.4 + sin((t - 8) / 1.6 * PI)); glint.position.x = 0.12;
      p.do(dt, { look: [x, 0.9, -0.1], hands: [[x, 0.95, 0.84], [0.24, 0.94, 0.78]] });
      k.sfx('ding', 8.1);
      if (t < 4) k.cam(0.1, 1.25, 0.85, 0, 1.05, -0.3); else k.cam(mix(-0.12, 0.12, u), 1.05, 0.24, x * 0.6, 0.9, -0.1, 42);
    };
  },
  unbox(k) {
    k.room(0xc9b7d8, 0x7a5a45);
    const cols = [0xc49a62, 0xb98d55, 0xcaa46f, 0xa97e4a], size = [1.0, 0.7, 0.46, 0.26], boxes = size.map((s, i) => { const g = k.add(new THREE.Group(), 0, 0, -0.1); g.add(box(s, s * 0.8, s, cols[i], 0, s * 0.4), box(s * 0.12, s * 0.805, s * 1.005, 0xe8dcc0, 0, s * 0.4)); return g; });
    const p = k.folk(88, 0, -0.95, 0), f = k.add(stick(0.012, 0.012, 0.03, 0xe6eaee, 0, 0, 0), 0, 0.5, 0.05), conf = k.bits(40, 0xffc23d, 0.02);
    return (t, dt) => {
      boxes.forEach((g, i) => { const a = i ? [2.5, 4.5, 6.5][i - 1] : 0, z = [2.5, 4.5, 6.5, 8.5][i], up = ramp(t, a, a + 0.3), off = ramp(t, z - 0.25, z + 0.25); g.visible = t >= a && off < 1; g.scale.setScalar(max(0.01, up)); g.position.set(off * 1.6, off * 1.2, -0.1); g.rotation.z = -off * 2.5; });
      for (const z of [2.5, 4.5, 6.5, 8.4]) k.sfx('pop', z);
      f.visible = t > 8.5; f.position.y = 1.05 + sin(t * 2) * 0.02; f.rotation.y = t * 2;
      if (k.at(8.5)) { conf.fire(40, 0, 1, 0, 2.5); p.act('cheer'); }
      conf.go(dt, 5); k.sfx('sad', 10.6);
      p.do(dt, { look: [0, t > 8.5 ? 1.05 : 0.5, 0.05], hands: t < 8.5 ? [[-0.25, 0.95 + sin(t * 8) * 0.05, 0.4], [0.25, 0.95 - sin(t * 8) * 0.05, 0.4]] : null });
      if (t > 10.4) k.cam(0.02, 1.08, 0.3, 0, 1.06, 0.05, 26); else k.cam(0.3, 1.5, 2.7, 0, 0.9, -0.3);
    };
  },
  curb(k) {
    k.land('day', 0x8a8f94, 0); k.add(box(3, 0.1, 40, 0xc6c3ba), 0, 0.05, -20.5); for (let i = 0; i < 5; i++) k.tree(-4 + i * 2, -14 - i, 0.9);
    const b = k.bike(PRESETS['Modern 1×12 ripper'], someone(12)), crowd = [3, 9, 27].map((n, i) => k.folk(n, i % 2 ? 1.25 : -1.25, 0.1 - i * 0.8, i % 2 ? -PI / 2 : PI / 2, i ? 0.1 : 0));
    // One run at it: s seconds round the edge at 0, slower the nearer.
    const run = (dt, s) => { const z = s * 2.2, air = s > 0 && s < 0.35; b.go(dt, { z, y: s <= 0 ? 0.1 : air ? 0.1 * (1 - (s / 0.35) ** 2) : 0, grounded: !air, stand: 1, pitch: air ? -0.05 : 0 }); };
    return (t, dt) => {
      if (t < 3) { run(dt, -3.4 + t * 0.45); k.cam(0.4, 1.5, 2.6, 0, 0.9, -4 + t * 0.6); }
      else if (t < 6) { run(dt, -0.5 + (t - 3) * 0.33); k.cam(1.9, 0.25, 0.8, 0, 0.5, 0.2, 55); }
      else if (t < 9) { run(dt, -0.35 + (t - 6) * 0.25); k.cam(-1.2, 0.12, 2.1, 0, 0.55, 0.2, 55); }
      else { run(dt, 0.2 + (t - 9) * 0.45); k.cam(0.3, 1.4, 5.2, 0, 0.9, 0.8); }
      crowd.forEach((p, i) => { p.do(dt, { look: [0, 1, b.s.z] }); for (const s of [5.1, 8, 9.2, 10.8]) if (k.at(s + i * 0.15)) p.act('cheer'); });
      k.sfx('whoosh', 3.2); k.sfx('boom', 5.2); k.sfx('boom', 8); k.sfx('crowd', 9.1);
    };
  },
  trackstand(k) {
    k.land('day', 0x86a95c, 6, 2.2);
    const b = k.bike(PRESETS['Track fixie'], someone(17), 0, 0, PI / 2 - 0.5), c = k.cow(-1.5, -1.4, 0.8), lights = [[1.9, 2.1], [1.2, 1.4], [2, 2], [1.4, 1.2], [1.9, 2.1]];
    return (t, dt) => {
      const i = min(4, floor(t / 3)), fall = t > 12.3 ? clamp((t - 12.3) / 0.6) ** 2 : 0;
      k.lamp.intensity = lights[i][0]; k.sun.intensity = lights[i][1]; if (k.at(0)) k.sky('day'); if (k.at(3)) k.sky('dusk'); if (k.at(6)) k.sky('day'); if (k.at(9)) k.sky('pink'); if (k.at(12)) k.sky('day');
      b.go(dt, { stand: 1, steer: 0.45 + sin(t * 5) * 0.12, lean: sin(t * 3.3) * 0.05 + fall * 1.35, x: sin(t * 2.3) * 0.02 });
      c.g.position.set(-1.5 + i * 0.13, 0, -1.4 + i * 0.12); c.head.rotation.x = c.up + 0.25 + sin(t * 1.1) * 0.05; c.head.rotation.y = 0.35 * sin(t * 0.9);
      k.sfx('tick', 3); k.sfx('tick', 6); k.sfx('tick', 9); k.sfx('bonk', 12.8); k.sfx('moo', 13.4);
      k.cam(0.7, 1.35, 3.9, -0.1, 0.95, -0.3);
    };
  },
  cowtv(k) {
    k.land('mint', 0x7aa757, 8, 3);
    const c = k.cow(-0.75, 1.7, 1.95), rs = [5, 21].map((n, i) => k.bike(PRESETS[['Drop-bar tourer', 'My Crust Romanceür'][i]], someone(n), 0, 0, PI));
    for (let i = -4; i < 5; i++) k.add(box(0.1, 0.9, 0.1, 0x8f7a5c), i * 1.6, 0.45, 0.4); k.add(box(16, 0.07, 0.04, 0x8f7a5c), 0, 0.75, 0.4); k.add(box(16, 0.07, 0.04, 0x8f7a5c), 0, 0.42, 0.4);
    return (t, dt) => {
      rs.forEach((r, i) => { const u = (t * 1.5 + i * 2.6) % 18; r.go(dt, { x: 9 - u, z: -1.6 - i * 0.35, heading: -PI / 2 }, true); });
      const u = (t * 1.5 % 18), look = clamp((9 - u) * 0.12, -0.6, 0.6);
      c.head.rotation.set(c.up + 0.25, t < 4.5 || t > 8.5 ? look : sin(t * 5) * 0.3, 0);
      k.sfx('moo', 4.6); k.sfx('moo', 8.7);
      if (t > 8.5) k.cam(2.6, 1.55, 0.35, 0.5, 1.3, 1.2, 40); else k.cam(-1.2, 2.2, 5.2, 0.1, 1.0, -1);
    };
  },
  peloton(k) {
    k.land('day', 0x90b060, 6, 2.6);
    k.add(box(0.12, 2.2, 0.12, 0xd6473a), -1.3, 1.1, -6); k.add(box(0.12, 2.2, 0.12, 0xd6473a), 1.3, 1.1, -6); k.add(box(2.8, 0.4, 0.1, 0xf4f1ea), 0, 2.2, -6);
    const hens = [0x8a3b1e, 0xd9a55a, 0xf2efe6, 0x4a4a4a, 0x9a6a3a, 0xf2efe6, 0x8a3b1e].map((c, i) => ({ g: k.hen(c, 0, 0, PI, i === 3), x: ((i * 0.37) % 1 - 0.5) * 1.5, z: (i * 0.61) % 1.7, i }));
    const star = hens[4], worm = k.add(stick(0.008, 0.008, 0.09, 0xd98a86, 0, 0, 0, 0, 1.4), 0.15, 0.02, -2.95);
    return (t, dt) => {
      let lead = 0;
      for (const h of hens) {
        const mine = h === star, out = mine ? ramp(t, 3, 8) * 2.4 : 0, stop = mine ? min(t, 8.6) : t, z = 4.5 + h.z - stop * 0.62 - out * 0.9, run = mine && t > 8.6 ? 0 : 1, wob = sin(t * 17 + h.i * 2);
        h.g.position.set(mix(h.x, mine ? 0.15 : h.x, ramp(t, 3, 5)), abs(wob) * 0.035 * run, z); h.g.rotation.set(run ? 0.1 : abs(sin(t * 6)) * 0.7, PI, wob * 0.16 * run);
        if (mine) lead = z;
      }
      worm.visible = t < 9.6; worm.position.z = 4.5 + star.z - 8.6 * 0.62 - 2.16 - 0.24;
      k.sfx('cluck', 3.1); k.sfx('cluck', 6.2); k.sfx('crowd', 6.4); k.sfx('cluck', 9.2); k.sfx('sad', 11);
      if (t < 3) k.cam(0.2, 0.5, 2.2, 0, 0.25, 5, 55); else k.cam(1.1, 0.5, lead - 1.2, 0.1, 0.25, lead + 0.2, 55);
    };
  },
  asmr(k) {
    k.room(0x2e3338, 0x2a2624);
    const links = k.add(new THREE.Group()), n = 14;
    for (let i = 0; i < n; i++) { const g = new THREE.Group(), out = i % 2 ? 0.014 : 0.02; for (const s of [-1, 1]) g.add(box(0.062, 0.028, 0.006, i % 2 ? 0x9aa0a6 : 0xc5cad0, 0, 0, s * out)); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 10).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: 0xd9dde0 })); r.position.x = 0.026; g.add(r); g.position.x = (i - n / 2) * 0.052; links.add(g); }
    const nib = k.add(new THREE.Group(), 0, 1.17, 0); nib.add(stick(0.005, 0.016, 0.07, 0xf2c230, 0, 0, 0), stick(0.035, 0.035, 0.14, 0xe8b820, 0, 0.07, 0)); nib.rotation.z = 0.35;
    const drop = k.add(blob(0.008, 1, 1.3, 1, 0xf4c95a, 0, 0, 0, 1)); links.position.set(0, 1.08, 0);
    return (t, dt) => {
      const c = t % 3, u = clamp((c - 1) / 0.45), step = ramp(c, 2.1, 2.9);
      links.position.x = -step * 0.052; drop.visible = c > 0.35 && c < 1.75; drop.scale.setScalar(clamp((c - 0.35) * 1.8, 0.1, 1) * (1 - ramp(c, 1.45, 1.75))); drop.scale.y *= 1.2; drop.position.set(0, mix(1.162, 1.1, u * u), 0);
      nib.position.y = 1.17 + sin(c / 3 * TAU) * 0.004;
      for (const s of [1.4, 4.4, 7.4, 10.4]) k.sfx('drip', s);
      k.cam(0.05, 1.2, 0.36, 0, 1.12, 0, 42);
    };
  },
  golden(k) {
    k.land('dusk', 0x4b5a3a, 0); k.sun.color.set(0xffa860); k.sun.position.set(-3, 3, 4); k.sun.intensity = 1.2; k.lamp.intensity = 1.9;
    const sun = k.add(new THREE.Mesh(new THREE.CircleGeometry(9, 28), new THREE.MeshBasicMaterial({ color: 0xfff0b8, fog: false })), 8, 12, -80), hills = [0x5a5a78, 0x4a4a62];
    hills.forEach((c, i) => { for (let j = 0; j < 5; j++) k.add(blob(12, 1.6, 0.55 - i * 0.1, 1, c, 0, 0, 0, 1), (j - 2) * 17 + i * 8, -1, -62 + i * 14); });
    k.add(stick(0.17, 0.17, 1.5, 0x6b4d35, 0, 0, 0, 0, PI / 2), 0.75, 0.3, -0.05); k.tree(-3.4, -5, 1.2, 0x3c5a38);
    const p = k.folk(k.ctx.who(), 0, 0, PI), ph = k.add(phone()), b = k.bike(k.ctx.build(), null, 1.7, -1.1, 2.2);
    return (t, dt) => {
      const flick = max(0, sin(t * 3.2)) ** 8 * 0.05; b.go(0, { lean: 0.12 });
      p.do(dt, { squat: 0.95, look: [0.05, 0.4, -0.6], hands: [[-0.06, 0.86 + flick, 0.42], [0.08, 0.84, 0.4]] });
      ph.position.set(-0.08, 0.9, -0.43); ph.rotation.set(-0.5, 0.25, 0);
      const cl = say(t, [8, 11]);
      sun.position.y = 12 - t * 0.12;
      if (cl) k.cam(-0.45, 1.35, 0.5, -0.05, 0.85, -0.6, 45); else k.cam(-0.7, 1.5, 3.6 - t * 0.05, 0.3, 1.45, -4);
    };
  },
  rig(k) {
    k.room(0x9e4b3c, 0x8f8d86); const b = k.bike(k.ctx.build(), null, 0, 0, PI / 2), p = k.folk(64, 0.55, -0.95, -0.3);
    return (t, dt) => {
      b.go(dt, { lean: 0.05, onStand: true }); p.do(dt, { look: [0, 0.6, 0], talk: say(t, [2.6, 5]) }); k.me = p;
      if (k.at(10.8)) p.act('laugh'); if (k.at(5.4)) p.act('nod');
      k.sfx('ding', 10.8);
      if (t < 5.4) k.cam(0.2 + sin(t * 0.5) * 0.3, 1.15, 3.7, 0.05, 0.75, -0.2, 46);
      else if (t < 8) k.cam(1.5, 0.95, 1.0 + (t - 5.4) * 0.1, 0.55, 0.75, 0, 42);
      else if (t < 10.8) k.cam(-0.9 + (t - 8) * 0.1, 0.45, 1.3, -0.3, 0.4, 0, 45);
      else k.cam(0.2, 1.25, 3.4, 0.2, 0.9, -0.3, 46);
    };
  },
  hanger(k) {
    k.room(0x6f7f8c, 0x574a40);
    const arm = k.add(new THREE.Group(), 0, 1.15, 0), h = new THREE.Group(), broke = new THREE.Group();
    k.add(box(0.5, 0.06, 0.04, 0x2f8f6a, 0, 0, 0), -0.28, 1.17, 0); k.add(blob(0.05, 1, 1, 0.6, 0x2f8f6a), -0.02, 1.17, 0);
    h.add(box(0.045, 0.12, 0.015, 0xc9ccd0, 0, -0.06)); broke.add(box(0.05, 0.08, 0.05, 0x25272a, 0, -0.15), box(0.03, 0.2, 0.03, 0x36393d, 0.02, -0.27), blob(0.035, 1, 1, 0.4, 0x15171a, 0.03, -0.36)); arm.add(h, broke);
    const p = k.folk(15, 0.1, -0.65, 0), bits = k.bits(8, 0xc9ccd0, 0.012);
    return (t, dt) => {
      const push = [0, 2.5, 5].reduce((a, s) => a + ramp(t, s + 0.8, s + 1.6) * 0.27, 0), off = t > 7 ? t - 7 : 0;
      h.rotation.x = push; h.scale.y = off ? 0.5 : 1; broke.rotation.set(push + off * 3, 0, off * 2); broke.position.set(off * 0.25, max(-0.85, off * 0.5 - off * off * 5), off * 0.3); broke.visible = off < 2;
      if (k.at(7)) bits.fire(8, 0, 1.05, 0.05, 1); bits.go(dt);
      for (const s of [1, 3.5, 6]) k.sfx('creak', s); k.sfx('snap', 7); k.sfx('bonk', 7.5);
      p.do(dt, { look: off ? [0, 1.5, 2] : [0, 1.05, 0], hands: [[0.0, off ? 1.0 : 0.95, 0.62 + push * 0.12], [0.3, 1.12, 0.56]] }); if (k.at(9)) p.act('shrug');
      if (t > 8.6) k.cam(0.1, 1.4, 1.9, 0.05, 1.25, -0.4); else k.cam(0.38, 1.18, 0.75, 0.02, 1.08, 0, 42);
    };
  },
  bells(k) {
    k.room(0xf0c987, 0x8c6a48);
    k.add(stick(0.014, 0.014, 0.9, 0xc9ccd0, 0, 0, 0, 0, PI / 2), 0.45, 1.05, 0); 
    const bells = Array.from({ length: 12 }, (_, i) => { const g = k.add(new THREE.Group(), (i < 7 ? (i - 3) * 0.105 : (i - 9) * 0.105), i < 7 ? 1.075 : 1.15, i < 7 ? 0 : 0.02); const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 8, 0, TAU, 0, PI / 2), new THREE.MeshPhongMaterial({ color: [0xd4a93a, 0xd8dbde, 0xb5603a, 0x2a2c30][i % 4], shininess: 80, specular: 0x888888 })); g.add(m, blob(0.007, 1, 1, 1, 0x222222, 0, 0.05)); return g; }), c = k.cat('tuxedo', 0, 0.98, -0.45, 0), order = [3, 2, 4, 1, 5, 0, 6, 9, 8, 10, 7, 11], when = [0, 1.5, 3, 3.2, 4.5, 4.7, 4.9, 6, 6.15, 6.3, 6.45, 6.6];
    k.add(box(0.9, 0.98, 0.6, 0xa87c4f), 0, 0.49, -0.5);
    const hat = k.add(bells[1].clone(), 0, 1.0, -0.35);
    return (t, dt) => {
      order.forEach((b, i) => { const s = clamp((t - when[i]) * 6), ring = clamp(1 - (t - when[i])); bells[b].scale.setScalar(max(0.001, s) * (1 + sin(t * 60) * 0.06 * ring * (s >= 1 ? 1 : 0))); k.sfx('ding', when[i] + 0.05); });
      const on = t > 8 && t < 10.5, up = ramp(t, 7.2, 8);
      c.pose({ sit: 1, headYaw: t > 10.3 ? sin((t - 10.3) * 22) * 0.7 * max(0, 1 - (t - 10.3) * 1.3) : sin(t) * 0.25, headDown: -0.15, tail: sin(t * 3) * 0.4 });
      hat.visible = t > 7.6; hat.scale.setScalar(1.1); const f = max(0, t - 10.4); hat.position.set(f * 0.7, on || !f ? mix(2.1, 1.435, up) : 1.435 + f * 1.6 - f * f * 5, -0.27); hat.rotation.z = -f * 6;
      k.sfx('ding', 8); k.sfx('meow', 9.2); k.sfx('ding', 11);
      k.cam(0, 1.32, t > 7.4 ? 1.05 : 1.3, 0, 1.2, -0.2, 46);
    };
  },
  lean(k) {
    k.land('pink', 0xb9a98a, 0); k.add(box(12, 3.4, 0.2, 0xd8a48a), 0, 1.7, -1.4); k.add(box(1.1, 1.9, 0.1, 0x7fa3a0), 2.2, 0.95, -1.27);
    const a = k.bike(PRESETS['My Fuji Sundance'], null, 0.05, 0.28, PI / 2), b = k.bike(PRESETS['Basket bike'], null, -0.05, -0.28, PI / 2), hearts = k.bits(10, 0xff5d73, 0.03);
    return (t, dt) => {
      const f = clamp((t - 7) / 0.8) ** 2;
      a.go(0, { lean: mix(-0.16, 1.45, f), z: 0.28 }); b.go(0, { lean: mix(0.16, -1.42, f), z: -0.28 });
      if (t < 6 && Math.random() < dt * 2) hearts.fire(1, (Math.random() - 0.5) * 0.8, 1.0, 0, 0.3, 3); hearts.go(dt, -0.4);
      k.sfx('creak', 6.9); k.sfx('bonk', 7.7); k.sfx('ding', 8.1);
      k.cam(0.5 + sin(t * 0.25) * 0.4, 1.0, 3.8 - min(t, 7) * 0.1, 0, 0.6, 0, 46);
    };
  },
  baskets(k) {
    k.land('mint', 0x8fb26a, 5, 3);
    const b = k.bike(PRESETS['Basket bike'], null, 0, 0, PI / 2 - 0.45), c = k.cat('calico', 0, 0, 0, 0.6), wick = 0xc79a5a, stack = [];
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(), w = 0.3, h = 0.17; for (const s of [-1, 1]) g.add(box(w, h, 0.012, wick, 0, h / 2, s * 0.12), box(0.012, h, 0.24, wick, s * w / 2, h / 2)); g.add(box(w, 0.012, 0.24, 0x9a7238), box(w + 0.02, 0.02, 0.26, 0x9a7238, 0, h)); stack.push(k.add(g)); }
    const when = [0, 2, 4, 4.2, 4.4, 6.5, 6.7, 6.9, 7.1], bx = cos(-0.45 + 0.02) * 0.62, bz = 0.27;
    return (t, dt) => {
      b.go(0, { onStand: true, lean: sin(t * 1.4) * 0.01 });
      let top = 0.83;
      stack.forEach((g, i) => { const s = clamp((t - when[i]) * 5), sway = sin(t * 1.6) * 0.004 * i * i; g.visible = t >= when[i]; g.position.set(bx + sway, 0.83 + i * 0.185 + (1 - s) * 0.5, bz); g.rotation.set(0, 0.45 + (i % 3 - 1) * 0.12, -sway); if (t >= when[i]) top = 0.83 + i * 0.185; k.sfx('pop', when[i] + 0.15); });
      c.root.visible = t > 9; c.root.position.set(bx + sin(t * 1.6) * 0.26, top + 0.04 + max(0, 1 - (t - 9) * 4) * 0.4, bz); c.pose({ sit: 0.9, headYaw: sin(t * 1.3) * 0.6, tail: 0.6 }); k.sfx('meow', 9.6);
      const up = ramp(t, 4, 9.4); k.cam(1.0, 1.3 + up * 0.8, 3.0 + up * 1.2, 0.35, 1.0 + up * 0.75, 0, 48);
    };
  },
  dance(k) {
    k.room(0x3a2f52, 0x2c2838, 0); k.sun.color.set(0xffd0f0);
    const ps = [k.folk(keeper(0x3f6b4f, false), 0, 0.15, 0), k.folk(53, -0.68, -0.5, 0.15), k.folk(70, 0.68, -0.5, -0.15)], ws = [-1, 1].map(s => k.wheel(0.34, s * 0.62, 2.35, -1.45)), cs = [0xffd0f0, 0xc8f0ff, 0xfff2b0];
    return (t, dt) => {
      const beat = t * 122 / 60, coast = t > 6, p = beat * PI;
      ps.forEach((q, i) => { const s = i ? 0.6 : 1, a = sin(p) * 0.14 * s, up = say(t, [3, 6], [9, 12]);
        q.do(dt, { beat, face: coast && i === 0 ? sin(min(1, (t % 3) / 1.2) * PI / 2) * TAU : 0, hands: up ? [[-0.3 + a, 1.45 + sin(p) * 0.15, 0.25], [0.3 + a, 1.45 - sin(p) * 0.15, 0.25]] : [[-0.2 + a, 1.1, 0.36], [0.2 + a, 1.1 + cos(p) * 0.06, 0.36]] }); });
      ws.forEach(w => { w.rotation.z -= dt * (coast ? 3 : 9 * max(0, sin(p))); });
      k.sun.color.setHex(cs[floor(beat / 4) % 3]);
      k.cam(sin(t * 0.8) * 0.35, 1.25, 3.5, 0, 1.2, -0.2, 48);
    };
  },
  onleft(k) {
    k.land('day', 0x84a860, 10, 2.4);
    const p = k.folk([0x5b8fb0, 0x54606a, 0xd9a07a, 0x5a4632, null], 0, -2.6, PI), hands = [-0.24, 0.24].map(() => k.add(box(0.09, 0.07, 0.13, 0x33302c))), bar = k.add(stick(0.014, 0.014, 0.62, 0xc9ccd0, 0, 0, 0, 0, PI / 2)), bell = k.add(blob(0.03, 1, 0.7, 1, 0xd4a93a, 0, 0, 0, 1));
    return (t, dt) => {
      const key = [[2.2, -0.7], [4.5, -0.7], [6.3, 0.75], [8.2, -0.75], [10, 0]], side = key.reduce((x, [s, to]) => mix(x, to, ramp(t, s, s + 0.7)), 0), me = -[[3, -0.7], [5, -0.7], [6.8, 0.75], [8.8, -0.75], [10.4, 0]].reduce((x, [s, to]) => mix(x, to, ramp(t, s, s + 0.7)), 0) * -0.95, y = 1.02 + sin(t * 9) * 0.008, z = -t * 1.3 % 30;
      k.scene.children.forEach(o => { if (o.isGroup && o.position.z < -5 && o !== p.me) o.userData.z0 ??= o.position.z; });
      p.do(dt, { x: side, z: -2.6 + (t > 10 ? 0.5 : 0) + 0.12 * sin(t * 2), face: t > 10 ? 0 : PI + (side * 0.3), look: say(t, [0.4, 1.6], [5, 6], [7.4, 8], [10, 12]) ? [me, 1.5, 1] : null });
      if (k.at(10.3)) p.act('shrug');
      hands.forEach((h, i) => h.position.set(me + (i ? 0.25 : -0.25), y + 0.03, 0.02)); bar.position.set(me + 0.31, y, 0); bell.position.set(me - 0.12, y + 0.03, 0);
      for (const s of [0.2, 4.4, 8]) k.sfx('ding', s); k.sfx('whoosh', 2.4); k.sfx('whoosh', 6.4); void z;
      k.cam(me, 1.62, 0.75, mix(me, side, 0.4), 1.12, -2.4, 58);
    };
  },
  rabbit(k) {
    k.land('day', 0x7fa35a, 0, 2.4); for (let i = 0; i < 26; i++) k.tree((i % 2 ? 1 : -1) * (2.6 + i * 0.73 % 2), 4 - i * 2.4, 0.8 + i * 0.31 % 0.5);
    const b = k.bike(PRESETS['XTR race bike'], someone(88), 0.25, 0, PI), r = k.rabbit(0.95, 0, PI), sweat = k.bits(12, 0xbfe3f5, 0.018);
    return (t, dt) => {
      const z = -min(t, 10.5) * 1.5 - max(0, t - 10.5) * 0.3, on = ramp(t, 8, 10.4), rz = max(-10.5 * 1.5 - 1.5, z + mix(4.2, -1.5, on)), hop = t > 8 && t < 10.5, ph = t * 15;
      b.go(dt, { z, stand: 1, lean: sin(t * 7) * 0.05, y: 0 }, true);
      r.root.position.set(0.95 - on * 0.2, hop ? abs(sin(ph * 0.5)) * 0.14 : 0, rz); r.root.rotation.y = t > 10.6 ? 2.7 : PI; r.root.scale.setScalar(1.6);
      r.pose(hop ? { swing: 0.9, phase: ph, bound: 1 } : { sit: 0.8, headDown: -0.3, headYaw: sin(t * 2) * 0.2 });
      if (Math.random() < dt * 5) sweat.fire(1, 0.25, 1.5, z - 0.3, 0.8); sweat.go(dt); k.sfx('whoosh', 8.6); k.sfx('pop', 10.7);
      if (t < 5.5) k.cam(-0.9, 0.9, z - 2.6, 0.15, 1.05, z, 50); else k.cam(1.5, 0.75, z - 3.3, 0, 0.7, z - 0.4, 55);
    };
  },
  tubeless(k) {
    k.room(0x4f8088, 0x5c4c40);
    const p = k.folk(29, 0.12, -0.75, 0), w = k.wheel(0.36, 0, 0.4, 0.05), pump = k.add(new THREE.Group(), 0.45, 0, -0.2), goo = k.bits(70, 0xf4f6ec, 0.035), rod = stick(0.012, 0.012, 0.35, 0xc9ccd0, 0, 0.5, 0), bar = box(0.3, 0.035, 0.035, 0x222222); pump.add(stick(0.035, 0.035, 0.55, 0xd6473a, 0, 0, 0), rod, bar, box(0.26, 0.03, 0.1, 0x222222));
    const blobs = Array.from({ length: 26 }, (_, i) => { const m = blob(0.06 + i % 3 * 0.02, 1, 1, 0.5, 0xf4f6ec); return k.add(m, (i * 0.377 % 1 - 0.5) * 1.3, 0.5 + (i * 0.613 % 1) * 1.6, i % 2 ? -1.53 : -0.54 + 0.0); });
    return (t, dt) => {
      const go = t < 7, u = go ? sin(t * (t > 3 ? 9 : 6)) * 0.5 + 0.5 : 0; rod.position.y = 0.4 + u * 0.2; bar.position.y = 0.76 + u * 0.2;
      p.do(dt, { look: go ? [0, 0.5, 0] : [0, 1.5, 3], squat: 0.15, hands: go ? [[0.18, 0.8 + u * 0.2, 0.5], [0.44, 0.8 + u * 0.2, 0.5]] : [[-0.3, 0.95, 0.15], [0.3, 0.95, 0.15]] });
      const grow = 1 + ramp(t, 3, 7) * 0.12 + (go && t > 5.5 ? sin(t * 70) * 0.01 : 0); w.scale.set(grow, grow, go ? 1 + ramp(t, 3, 7) * 1.6 : 1); w.rotation.z = go ? 0 : 0.4;
      if (k.at(7)) goo.fire(70, 0, 0.6, 0.1, 4.5, 1.6); goo.go(dt);
      blobs.forEach((b, i) => { b.visible = t > 7.05 + i % 4 * 0.05; b.position.y -= dt * 0.03; if (t < 1) b.position.y = 0.5 + (i * 0.613 % 1) * 1.6; });
      for (let s = 0.7; s < 6.5; s += 0.9) k.sfx('puff', s); k.sfx('boom', 7); k.sfx('splat', 7.1); if (k.at(8)) p.act('nod');
      k.cam(t > 7 && t < 7.4 ? (Math.random() - 0.5) * 0.12 : 0.05, 1.2, 2.8, 0.05, 0.95, -0.3, 46);
    };
  },
  weather(k) {
    k.land('day', 0x93b868, 6);
    const p = k.folk({ kit: { head: 'none', top: 'flannel-red', bottoms: 'work-pants', socks: 'crew-black', shoes: 'boots' }, look: { skin: 1, hair: 'short', hairColor: 'black', beard: 'none', height: 176 } }, 0, 0, 0), cloud = k.add(new THREE.Group(), 0, 2.35, 0), mic = k.add(new THREE.Group());
    for (const [x, y, s] of [[-0.3, 0, 0.22], [0, 0.08, 0.3], [0.3, 0, 0.24], [0.1, -0.04, 0.24]]) cloud.add(blob(s, 1.2, 0.8, 1, 0x767e88, x, y, 0, 1)); mic.add(stick(0.014, 0.014, 0.14, 0x222222, 0, -0.14, 0), blob(0.035, 1, 1, 1, 0x3b3f45, 0, 0, 0, 1));
    const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.09, 0.006), new THREE.MeshLambertMaterial({ color: 0xa9d3ec }), 60), M = new THREE.Matrix4(); rain.frustumCulled = false; k.scene.add(rain);
    return (t, dt) => {
      for (let i = 0; i < 60; i++) rain.setMatrixAt(i, M.makeTranslation((i * 0.377 % 1 - 0.5) * 0.9, 2.2 - (t * 3.4 + i * 0.619) % 2.2, (i * 0.733 % 1 - 0.5) * 0.6)); rain.instanceMatrix.needsUpdate = true;
      cloud.position.x = sin(t * 0.8) * 0.05; p.do(dt, { look: [0, 1.6, 3], hands: [[-0.08, 1.32, 0.24], say(t, [4.5, 6.6]) ? [0.55, 1.25, 0.25] : [0.2, 0.95, 0.1]] }); mic.position.set(-0.07, 1.42, 0.3);
      k.sfx('puff', 0.2); k.sfx('drip', 2.4); k.sfx('drip', 5); k.sfx('boom', 7.2); k.sfx('drip', 9);
      k.cam(0.05, 1.5, 3.1 - ramp(t, 7, 7.5) * 0.9, 0, 1.45, 0, 48);
    };
  },
  tiny(k) {
    k.land('day', 0x8bb064, 7, 2.6);
    const b = k.bike(PRESETS['Neutrino mini velo'], null), p = k.folk({ kit: { head: 'none', top: 'tee-rust', bottoms: 'carhartt-shorts', socks: 'crew-white', shoes: 'vans-old-skool' }, look: { skin: 2, hair: 'shaggy', hairColor: 'red', beard: 'full', height: 195 } });
    b.b.scale.setScalar(0.42); p.me.scale.setScalar(1.12);
    return (t, dt) => {
      const z = -5 + t * 0.55, x = sin(t * 2.1) * 0.28, knee = sin(t * 13);
      b.go(dt, { x, z, heading: cos(t * 2.1) * 0.35, lean: sin(t * 6) * 0.08 }, true);
      p.do(dt, { x, z: z - 0.18, y: -0.02, face: cos(t * 2.1) * 0.35, squat: 0.8 + knee * 0.12, look: [x, 1.3, z + 4], hands: [[-0.12, 0.62, 0.42], [0.12, 0.62, 0.42]] }); p.me.rotation.z = sin(t * 6) * 0.08;
      if (k.at(3.2)) k.ctx.sfx('ding'); k.sfx('creak', 6.2); k.sfx('ding', 9.2);
      if (t < 6) k.cam(1.0, 0.8, z + 3, 0, 0.65, z, 48); else k.cam(2.4, 0.7, z + 0.3, x, 0.6, z, 50);
    };
  },
  framebag(k) {
    k.room(0xb8d0d8, 0x8c6a48);
    const b = k.bike(PRESETS['My Crust Romanceür'], null, 0, -0.5, PI / 2), p = k.folk(77, -1.05, -0.35, 0.9), bag = k.add(box(0.36, 0.22, 0.08, 0x46553c), 0.03, 0.68, -0.5), out = [];
    const ban = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = box(0.05, 0.035, 0.035, 0xf2cf3a, (i - 2) * 0.045, abs(i - 2) ** 2 * 0.012); s.rotation.z = (i - 2) * 0.22; ban.add(s); } out.push([2, ban, -0.35, 0.05, 0.45]);
    const lampG = new THREE.Group(); lampG.add(stick(0.08, 0.1, 0.03, 0x54483c, 0, 0, 0), stick(0.012, 0.012, 0.5, 0xc9a23a, 0, 0.02, 0), stick(0.09, 0.15, 0.2, 0xf6e2b0, 0, 0.45, 0)); out.push([4, lampG, 0.75, 0, 0.2]);
    const cool = new THREE.Group(); cool.add(box(0.5, 0.3, 0.32, 0xd6473a, 0, 0.15), box(0.52, 0.07, 0.34, 0xf4f1ea, 0, 0.33)); out.push([6, cool, 0.45, 0, 0.75]);
    const chair = new THREE.Group(); chair.add(box(0.5, 0.05, 0.45, 0x3d78a8, 0, 0.32), box(0.5, 0.5, 0.05, 0x3d78a8, 0, 0.58, -0.22)); for (const x of [-1, 1]) for (const z of [-1, 1]) chair.add(box(0.03, 0.32, 0.03, 0xc9ccd0, x * 0.22, 0.16, z * 0.18)); out.push([8, chair, -0.45, 0, 0.95]);
    const b2 = k.bike(PRESETS['Singlespeed 1x1'], null, 0.35, 0.15, PI / 2 + 0.3);
    for (const q of out) k.scene.add(q[1]);
    return (t, dt) => {
      b.go(0, { lean: 0.03 }); const spare = clamp((t - 10) * 2.5); b2.b.visible = t > 10; b2.go(0, { onStand: true, y: (1 - spare) * 0.6 }); b2.b.scale.setScalar(max(0.05, spare));
      for (const [s, o, x, y, z] of out) { const u = clamp((t - s) * 2); o.visible = t > s; o.position.set(mix(0.03, x, u), mix(0.68, y, u) + sin(u * PI) * 0.5, mix(-0.4, z, u)); o.scale.setScalar(max(0.05, u)); o.rotation.y = 0.3 + (1 - u) * 4; k.sfx('pop', s); }
      k.sfx('pop', 10); k.sfx('ding', 12); bag.scale.setScalar(1 + max(0, sin(t * PI)) ** 6 * 0.05);
      p.do(dt, { look: [0.1, 0.6, 0], hands: say(t, [1.6, 11]) ? [[-0.1, 0.9 + sin(t * PI) * 0.1, 0.45], null] : null, talk: t < 1.6 }); if (k.at(12)) p.act('cheer');
      k.cam(0.05, 1.7, 4.6, -0.12, 0.75, -0.1, 47);
    };
  },
  horse(k) {
    k.land('mint', 0x86ab5c, 7);
    const h = k.horse(0.75, -0.5, -0.9), p = k.folk(32, -0.65, 0.35, 1.9), board = k.add(new THREE.Group(), 0.0, 0, -1.7, 0.1), ring = r => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 20), new THREE.MeshLambertMaterial({ color: 0xf4f4ee })); return m; };
    board.add(box(0.95, 0.75, 0.04, 0x2f4a3c, 0, 1.35), box(0.04, 1.4, 0.04, 0x8f6a45, -0.4, 0.7, -0.03), box(0.04, 1.4, 0.04, 0x8f6a45, 0.4, 0.7, -0.03)); const a = ring(0.17), c = ring(0.09); a.position.set(-0.2, 1.38, 0.025); c.position.set(0.24, 1.38, 0.025); board.add(a, c, box(0.44, 0.01, 0.01, 0xf4f4ee, 0.02, 1.5, 0.025), box(0.44, 0.01, 0.01, 0xf4f4ee, 0.02, 1.25, 0.025));
    return (t, dt) => {
      const go = max(0, t - 8), u = min(1, go);
      h.g.position.set(0.75 + go * 0.55, abs(sin(go * 7)) * 0.02 * u, -0.5 - go * 0.35); h.g.rotation.y = mix(-0.9, 2.1, ramp(t, 7.4, 8.6));
      h.head.rotation.x = t < 8 ? mix(h.up, 0.35, ramp(t, 3.4, 4.4)) + sin(t * 1.3) * 0.06 : h.up; h.head.rotation.y = t < 3 ? 0.25 : 0;
      p.do(dt, { look: t > 8 ? [0.75 + go, 1.5, -0.5] : [0.75, 1.6, 0.2], talk: t < 8, hands: say(t, [8.5, 11.5]) ? [[-0.2, 1.3, 0.45], [0.2, 1.3, 0.45]] : null }); if (k.at(11.6)) p.act('shrug');
      k.sfx('puff', 4); k.sfx('neigh', 7.4);
      k.cam(-0.1, 1.55, 4.7, 0.05 + max(0, t - 8.5) * 0.04, 1.25, -0.4, 48);
    };
  },
  wheelie(k) {
    k.land('day', 0x8a9a6a, 8, 3);
    const b = k.bike(PRESETS['Stock \'92 Karakoram'], someone(4));
    // The same 0.4 of a second, slower every time.
    const run = (dt, s) => b.go(dt, { z: s * 2.4, wheelie: max(0, sin(clamp(s / 0.4) * PI)) * 0.09, stand: 0.6 });
    return (t, dt) => {
      const cut = [[0, 1, 1.9, 0.9, 1.5, 48], [2.4, 0.42, 1.8, 0.35, 1.2, 48], [4.6, 0.35, -2.1, 0.7, 0.8, 48], [6.8, 0.3, 0.05, 3.4, 0.9, 55], [9, 0.16, 0.7, 0.2, 1.5, 30], [11.4, 0.6, 0.6, 1.1, 3.8, 48]], c = cut.findLast(q => t >= q[0]);
      run(dt, -0.45 * (c[1] < 0.9 ? 0.5 : 1.6) + (t - c[0]) * c[1]);
      const zf = 0.55 + b.s.z; if (c[0] === 9) k.cam(0.8, 0.12, zf + 0.3, 0, 0.1, zf, 26 - (t - 9) * 4); else k.cam(c[2], c[3], b.s.z * 0.6 + c[4], 0, 0.75, b.s.z * 0.8, c[5]);
      for (const q of cut) if (q[0]) k.sfx('whoosh', q[0]); k.sfx('boom', 9);
    };
  },
  burrito(k) {
    k.room(0xdccfae, 0x8c6a48, 0.85);
    const p = k.folk(56, 0, -0.95, 0), collar = k.add(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 20).rotateX(0.4), new THREE.MeshPhongMaterial({ color: 0xc9ccd0, shininess: 80 })), 0, 1.0, 0.0), bu = k.add(new THREE.Group()), dust = k.bits(24, 0xd9dde0, 0.006);
    const wrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 5, 12).rotateZ(PI / 2), new THREE.MeshLambertMaterial({ color: 0xe8cf9c })), foil = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.15, 12).rotateZ(PI / 2), new THREE.MeshPhongMaterial({ color: 0xc9ccd0, shininess: 90 })); foil.position.x = -0.08; bu.add(wrap, foil);
    const holes = Array.from({ length: 5 }, (_, i) => { const a = i / 4 * PI; return k.add(blob(0.006, 1, 1, 0.4, 0x15171a), cos(a) * 0.035, 0.992 + sin(-a) * 0.012, 0.012 + sin(a) * 0.034); });
    return (t, dt) => {
      const eat = t > 7, bite = eat ? max(0, sin((t - 7) * 2.2)) : 0, lift = eat ? ramp(t, 7, 7.6) : 0, y = 1.12 + bite * 0.3, z = 0.45 - bite * 0.17;
      collar.visible = !eat; holes.forEach((h, i) => { h.visible = !eat && t > 0.6 + i * 0.8; if (k.at(0.6 + i * 0.8)) dust.fire(5, h.position.x, 1.0, 0.04, 0.3); }); dust.go(dt, 3);
      bu.visible = eat; bu.position.set(0, y + 0.03 + (1 - lift) * -0.3, -0.95 + z + 0.05); wrap.scale.x = foil.scale.x = 1; bu.scale.setScalar(1.5);
      p.do(dt, { look: eat ? [0, 1.4, 2] : [0, 1.0, 0], hands: eat ? [[-0.17, y, z], [0.17, y, z]] : [[-0.1, 1.02, 0.78 + sin(t * 30) * 0.004], [0.13, 1.0, 0.8]] });
      for (let i = 0; i < 5; i++) k.sfx('buzz', 0.6 + i * 0.8); for (const s of [7.7, 10.5]) k.sfx('bite', s); k.sfx('boom', 7);
      if (eat) k.cam(0, 1.45, 0.95, 0, 1.38, -0.7, 46); else if (t < 2.5) k.cam(0.05, 1.1, 0.24, 0, 1.0, 0, 40); else k.cam(0.1, 1.4, 1.15, 0, 1.15, -0.4, 46);
    };
  },
  ad(k, reel) {
    k.sky('hot'); const it = reel.item, o = k.part(it.slot, it.id, 1.15, 0, 1.15, 0), sad = k.bits(30, 0xfff2b0, 0.025), ps = k.folk(100, -0.55, -0.9, 0.3);
    k.add(stick(0.55, 0.6, 0.3, 0xf4f1ea, 0, 0, 0), 0, 0, 0); k.add(new THREE.Mesh(new THREE.CircleGeometry(30, 24).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0xd9484f })));
    return (t, dt) => {
      const b = 1 + max(0, sin(t * 138 / 60 * PI)) ** 6 * 0.05; o.visible = t > 2.5; o.rotation.y = t * 1.3; o.scale.setScalar((o.userData.s ??= o.scale.x) * b * ramp(t, 2.5, 2.9));
      if (k.at(2.6)) sad.fire(30, 0, 1.2, 0, 3); sad.go(dt, 4); for (const s of [0.4, 2.7, 8.1]) if (k.at(s)) ps.act('cheer'); ps.do(dt, { look: t < 2.5 ? [0, 1.5, 3] : [0, 1.1, 0], talk: true });
      k.sfx('boom', 2.6); k.sfx('ding', 8);
      k.cam(0, 1.35, 3.0, 0, 1.1, 0, 46);
    };
  },
  lookup(k) {
    k.land('dusk', 0x3f4a34, 0); k.lamp.intensity = 1.1; k.sun.color.set(0xffa860); k.sun.position.set(0, 2, -5);
    const sun = k.add(new THREE.Mesh(new THREE.CircleGeometry(8, 28), new THREE.MeshBasicMaterial({ color: 0xffe9a8 })), 0, 13, -80), d = k.dog(0.3, 0, -0.4, PI); for (let j = 0; j < 6; j++) k.add(blob(12, 1.6, 0.5, 1, 0x55527a, 0, 0, 0, 1), (j - 2.5) * 17, -1, -60);
    return t => { sun.position.y = 13 - t * 0.3; d.pose({ sit: 1, tail: sin(t * 5) * 0.35, headYaw: t > 8 && t < 10.5 ? 2.2 * ramp(t, 8, 8.4) : 0, headDown: -0.1 }); k.sfx('woof', 8.2); k.cam(-0.3, 0.75, 2.6, 0, 1.05, -2, 50); };
  },
};

// One video, ready to play. ctx: { who, build, sfx } (the player's look and bike, and a noise through the phone's speaker).
export function playReel(reel, ctx) {
  const k = kit({ ...ctx, sfx: name => out.on && ctx.sfx(name) }), out = { reel, t: 0, on: false, scene: k.scene, camera: k.camera };
  const play = SCENES[reel.id](k, reel);
  k.finish();
  out.step = dt => { out.t = (out.t + dt) % reel.T; k.tick(out.t); play(out.t, dt); };
  out.drop = () => k.drop();
  for (let i = 0; i < 4; i++) { k.tick(0); play(0, i ? 0.4 : 0.001); }        // everyone in their places before it is seen
  k.tick(reel.T);                                                             // so that the first frame counts as passing 0
  return out;
}
export { phone as slab };
