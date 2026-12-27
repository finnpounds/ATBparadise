// The Thursday bus as drawn and ridden (bus.js says where it stops and why). Taken like a lift, and main.js runs it in the lifts' frame: it comes along the
// road, your bike goes on the rack at the back, the screen goes dark on the way, and it sets you down where you said. About 14 s, a third of it with ✕ or Space held.
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { boxes } from './lifts.js';
import { busAt, runIn, runOut, stops, SAYS, NAME } from './bus.js';

const BLUE = 0x2f6f9a, GLASS = 0xbfd3d8, CREAM = 0xf0e6cc, IRON = 0x2c3034;
const wheel = (x, z) => ({ geo: new THREE.CylinderGeometry(0.42, 0.42, 0.24, 14).rotateZ(Math.PI / 2).translate(x, 0.42, z), colour: 0x1d1f21 });
// The same bus the story's shelter waits for (longwayMesh.js), with a rack for a bike at its back.
const BUS = [[2.1, 1, 5.6, BLUE, 0, 1, 0], [2.04, 0.75, 5.4, GLASS, 0, 1.85, 0], [2.1, 0.2, 5.6, CREAM, 0, 2.3, 0], [2.12, 0.1, 5.62, CREAM, 0, 1.42, 0], ...[-2.1, -0.7, 0.7, 2.1].map(z => [2.12, 0.78, 0.12, BLUE, 0, 1.85, z]),
  ...[-1, 1].flatMap(x => [wheel(x * 0.98, -1.8), wheel(x * 0.98, 1.8), [0.3, 0.2, 0.05, 0xfff2c8, x * 0.7, 0.95, 2.82], [0.2, 0.2, 0.05, 0xc0362c, x * 0.8, 0.95, -2.82]]),
  [1.7, 0.06, 0.4, IRON, 0, 0.72, -3.05], ...[-0.5, 0.5].map(x => [0.05, 0.9, 0.05, IRON, x, 1.15, -2.88])];
const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
// Words on a board.
function board(text, w, h, back, ink) {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w);
  const g = c.getContext('2d'); g.fillStyle = back; g.fillRect(0, 0, c.width, c.height); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 ${Math.min(c.height * 0.7, 230 / text.length * 1.6)}px system-ui`; g.fillText(text, 128, c.height / 2 + 2);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map }));
}

export function createBus({ scene, camera, bike, state, sound, toast, setRider, bikeMesh, poseBike, save, runs, storyBus = () => {}, done = () => {} }) {
  // The signs: a post with a yellow board, at every stop, up while the bus runs.
  const signs = new THREE.Group(), posts = [], face = board('BUS', 0.62, 0.42, '#f2c531', '#1d2422');
  for (const q of stops()) {
    const y = world.height(q.x, q.z);
    posts.push([0.07, 2.4, 0.07, IRON, q.x, y + 1.2, q.z], [0.34, 0.44, 0.03, 0xf4f1e6, q.x, y + 1.35, q.z, q.heading]);   // the post, and the timetable on it, which is one line long
    for (const side of [0, Math.PI]) { const b = new THREE.Mesh(face.geometry, face.material); b.position.set(q.x + Math.sin(q.heading + side) * 0.045, y + 2.4, q.z + Math.cos(q.heading + side) * 0.045); b.rotation.y = q.heading + side; signs.add(b); }
  }
  const pole = new THREE.Mesh(boxes(posts), mat); pole.castShadow = true; signs.add(pole);
  signs.visible = false; scene.add(signs);
  const bus = new THREE.Mesh(boxes(BUS), mat), front = board(NAME.replace(/ bus$/i, '').toUpperCase(), 1.3, 0.24, '#1d2422', '#f2c531');
  front.position.set(0, 2.3, 2.83); bus.add(front); bus.castShadow = true; bus.visible = false; scene.add(bus);
  const dark = document.createElement('div');
  dark.style.cssText = 'position:fixed;inset:0;background:#0b0f14;opacity:0;pointer-events:none;z-index:4;display:none;align-items:center;justify-content:center;color:#f4f1e6;font:600 22px system-ui;text-align:center;padding:0 12vw';
  document.body.appendChild(dark);
  let r = null, seen = false, told = Math.floor(Math.random() * SAYS.length);
  const E = new THREE.Vector3(), L = new THREE.Vector3(), ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const place = (stop, m) => { const p = busAt(stop, m); bus.visible = true; bus.position.set(p.x, p.y, p.z); bus.rotation.set(p.pitch, p.heading, 0, 'YXZ'); return p; };
  // The bike stood across the back, on the rack; or on its wheels at the stop.
  function rack(p) {
    const m = bikeMesh(); Object.assign(bike, { lean: 0, pitch: 0, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, steer: 0, foot: 0, stand: 0, heading: p.heading + Math.PI / 2 });
    poseBike(m, bike);
    m.position.copy(E.set(0, 0.76, -3.08).applyEuler(bus.rotation).add(bus.position)); m.position.x -= Math.sin(bike.heading) * 0.5; m.position.z -= Math.cos(bike.heading) * 0.5;
    m.rotation.set(0, bike.heading, 0);
  }
  function stand(stop, on = true) {
    const [x, z] = stop.wait;
    Object.assign(bike, { x, z, y: world.height(x, z), heading: stop.heading, vx: 0, vz: 0, vy: 0, lean: 0, pitch: 0, wheelie: 0, nose: 0, steer: 0, stand: 0, grounded: true, walking: false, carry: false });
    poseBike(bikeMesh(), bike); if (on !== r.shown) { r.shown = on; setRider(on); }
  }
  // Watched from across the road, turning to follow it.
  function look(stop, at, cut) {
    const h = stop.heading, x = stop.x + Math.sin(h) * 7 - Math.cos(h) * 9.5, z = stop.z + Math.cos(h) * 7 + Math.sin(h) * 9.5;
    camera.position.set(x, Math.max(world.height(x, z), world.height(stop.x, stop.z)) + 2.6, z);
    if (cut) L.copy(at); else L.lerp(at, 0.12);
    camera.lookAt(L);
  }
  function start(from, to) {
    r = { from, to, phase: 'come', k: 0, shown: true, in: runIn(from) };
    stand(from); storyBus(false); toast(`The ${NAME} to ${to.name}`, 3);
    look(from, E.set(from.x, world.height(from.x, from.z) + 1.2, from.z), true);
  }
  function finish() {
    if (!r) return;
    stand(r.to); r = null; bus.visible = false; dark.style.display = 'none'; storyBus(true); done(); save();
  }
  const next = (phase, over = 0) => { r.phase = phase; r.k = over; };
  function frame(dt, input) {
    r.k += dt * (input.hurry ? 3 : 1);
    const k = r.k, { from, to } = r, person = L2 => L2.set(bike.x, bike.y + 1, bike.z);
    let shade = 0;
    if (r.phase === 'come') { place(from, r.in * (1 - ease(k / 3.4)) ** 1.5); stand(from); look(from, person(E).lerp(bus.position, 0.6)); if (k > 3.6) next('on'); }
    else if (r.phase === 'on') { const p = place(from, 0); stand(from, false); rack(p); look(from, E.copy(bus.position).setY(bus.position.y + 1.2)); if (k > 0.9) next('go'); }
    else if (r.phase === 'go') { const p = place(from, -runOut(from) * Math.min(1, (k / 4) ** 2)); rack(p); look(from, E.copy(bus.position).setY(bus.position.y + 1.2)); shade = ease((k - 2.2) / 1.2); if (k > 3.5) { next('dark'); told = (told + 1) % SAYS.length; state.clock = ((state.clock ?? 12) + 0.25) % 24; } }
    else if (r.phase === 'dark') { shade = 1; const p = place(to, runIn(to)); [bike.x, bike.z] = to.wait; rack(p); look(to, E.copy(bus.position), true); if (k > 2.4) next('in'); }
    else if (r.phase === 'in') { const p = place(to, runIn(to) * (1 - ease(k / 3.2)) ** 1.5); rack(p); look(to, E.copy(bus.position).setY(bus.position.y + 1)); shade = 1 - ease(k / 0.9); if (k > 3.5) next('off'); }
    else { place(to, -runOut(to) * Math.min(1, (Math.max(0, k - 0.5) / 4) ** 2)); stand(to); look(to, person(E)); if (k > 2.2) return finish(); }
    dark.style.display = shade > 0 ? 'flex' : 'none'; dark.style.opacity = shade; dark.textContent = r.phase === 'dark' ? SAYS[told] : '';
  }
  return {
    on: () => !!r, start, frame, abandon: finish,
    signs() { const up = runs(); if (up !== seen) signs.visible = seen = up; },
    hum: () => !!r && r.phase !== 'dark',
  };
}
