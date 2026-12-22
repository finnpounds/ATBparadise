// What stands at Wrenchberg's machines (machines.js), as drawn: a breaker box with a red or a green lamp, a gear case, the pumps, the
// brewery's chain, the ironworks' bellows and hammer, a board that says a lift is not running, smoke from a chimney that is lit, the
// lighthouse's lamp. What works, moves; what doesn't, stands. Looks only: nothing here is solid.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { MACHINES, works } from './machines.js';

const GREY = 0x8d9698, DARK = 0x33393c, IRON = 0x4a5054, RUST = 0x8a4f33, WOOD = 0x7a5636, BRASS = 0xc79a4a, TEAL = 0x2f5d62, CREAM = 0xf3ead6, HIDE = 0x6e3f2a;
const NEAR = 170, SMOKE = 230;                             // metres within which a machine's things are made and moved, and its smoke is seen
const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });

export function createMachineMesh({ scene, world }) {
  if (!MACHINES.length) return { frame() {}, all: [] };
  const lampOn = new THREE.MeshBasicMaterial({ color: 0x5fd07a }), lampOff = new THREE.MeshBasicMaterial({ color: 0xd8483a });
  const puffG = new THREE.IcosahedronGeometry(1, 0), puffM = new THREE.MeshLambertMaterial({ color: 0xe9e6df, transparent: true, opacity: 0.55, depthWrite: false });
  const box = (to, w, h, d, color, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); to.add(m); return m; };
  const cyl = (to, r, h, color, x, y, z, rx = 0, rz = 0, n = 10, r2 = r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, n), flat(color)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); to.add(m); return m; };
  const cog = (to, r, color, x, y, z, teeth = 10) => {       // a toothed wheel, face on
    const g = new THREE.Group();
    cyl(g, r, 0.09, color, 0, 0, 0, Math.PI / 2, 0, 14); cyl(g, r * 0.3, 0.14, DARK, 0, 0, 0, Math.PI / 2, 0, 8);
    for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2; box(g, r * 0.26, r * 0.26, 0.09, color, Math.cos(a) * r, Math.sin(a) * r, 0, 0, a); }
    g.position.set(x, y, z); to.add(g); bakeFlat(g);
    return g;
  };
  // Each part: still(g) puts up what never moves (baked), and returns nothing or what moves: (t, run) a frame, t its own clock.
  const PARTS = {
    breaker(g, live) {
      box(g, 0.12, 1.3, 0.12, DARK, 0, 0.65, -0.08); box(g, 0.6, 0.85, 0.26, GREY, 0, 1.25, 0.02); box(g, 0.68, 0.06, 0.36, DARK, 0, 1.7, 0.02);
      box(g, 0.02, 0.7, 0.02, DARK, 0.2, 1.24, 0.16); box(g, 0.2, 0.2, 0.02, BRASS, -0.1, 1.12, 0.16); box(g, 0.06, 0.5, 0.06, IRON, 0.18, 0.28, -0.02);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), lampOn); lamp.position.set(-0.1, 1.45, 0.17); live.add(lamp);
      const arm = box(live, 0.06, 0.3, 0.06, 0xb8392e, 0.36, 1.25, 0.06);
      return (t, run) => { lamp.material = run > 0.5 ? lampOn : lampOff; arm.rotation.x = run > 0.5 ? 0 : 2.4; };
    },
    gearcase(g, live) {
      box(g, 1.0, 0.16, 0.7, WOOD, 0, 0.08, 0); box(g, 0.12, 1.1, 0.5, IRON, -0.46, 0.6, -0.05); box(g, 0.12, 1.1, 0.5, IRON, 0.46, 0.6, -0.05);
      const a = cog(live, 0.36, BRASS, -0.13, 0.78, 0.1), b = cog(live, 0.2, GREY, 0.31, 0.52, 0.1, 6);
      return t => { a.rotation.z = t * 0.8; b.rotation.z = -t * 0.8 * 10 / 6 + 0.3; };
    },
    pump(g, live) {
      box(g, 1.3, 0.14, 0.9, 0xa7a39a, 0, 0.07, 0); cyl(g, 0.26, 0.9, TEAL, -0.28, 0.58, 0); cyl(g, 0.3, 0.08, DARK, -0.28, 1.04, 0);
      cyl(g, 0.07, 1.1, IRON, 0.36, 0.55, -0.15); cyl(g, 0.05, 0.7, BRASS, 0.05, 0.3, 0.2, 0, Math.PI / 2); cyl(g, 0.12, 0.05, CREAM, -0.28, 0.75, 0.27, Math.PI / 2);
      const beam = box(live, 1.0, 0.09, 0.1, RUST, 0.1, 1.28, -0.15), rod = cyl(live, 0.03, 0.4, GREY, -0.28, 1.2, 0);
      return t => { const s = Math.sin(t * 2.6); beam.rotation.z = s * 0.2; rod.position.y = 1.16 - s * 0.08; };
    },
    chain(g, live) {                                         // two sprockets and the kegs' chain between them
      box(g, 3.0, 0.12, 0.6, 0xa7a39a, 0, 0.06, 0);
      for (const x of [-1.1, 1.1]) box(g, 0.14, 1.0, 0.3, IRON, x, 0.55, -0.12);
      const a = cog(live, 0.34, BRASS, -1.1, 0.95, 0.1), b = cog(live, 0.34, BRASS, 1.1, 0.95, 0.1), links = [];
      const L = 2.2 * 2 + Math.PI * 2 * 0.38, N = 22;
      for (let i = 0; i < N; i++) links.push(box(live, 0.17, 0.05, 0.07, DARK, 0, 0, 0.1));
      const at = d => { d = (d % L + L) % L; const h = Math.PI * 0.38;
        if (d < 2.2) return [-1.1 + d, 1.33, 0]; if (d < 2.2 + h) { const q = (d - 2.2) / 0.38; return [1.1 + Math.sin(q) * 0.38, 0.95 + Math.cos(q) * 0.38, -q]; }
        if (d < 4.4 + h) return [1.1 - (d - 2.2 - h), 0.57, 0]; const q = (d - 4.4 - h) / 0.38; return [-1.1 - Math.sin(q) * 0.38, 0.95 - Math.cos(q) * 0.38, -q]; };
      const keg = cyl(g, 0.24, 0.62, GREY, 1.75, 0.37, 0.1); void keg; cyl(g, 0.24, 0.62, GREY, 2.25, 0.37, -0.1); cyl(g, 0.24, 0.62, GREY, 2.02, 0.99, 0);
      return t => { a.rotation.z = b.rotation.z = -t * 1.4; links.forEach((m, i) => { const [x, y, r] = at(t * 0.53 + i * L / N); m.position.set(x, y, 0.1); m.rotation.z = r; }); };
    },
    bellows(g, live) {
      box(g, 1.7, 0.12, 0.9, WOOD, 0, 0.5, 0); for (const [x, z] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) box(g, 0.12, 0.5, 0.12, WOOD, x, 0.25, z);
      cyl(g, 0.09, 0.7, IRON, 1.1, 0.62, 0, 0, Math.PI / 2);
      const hide = box(live, 1.4, 0.6, 0.76, HIDE, 0, 0.86, 0), lid = box(live, 1.6, 0.1, 0.86, WOOD, -0.05, 1.2, 0), arm = box(live, 0.08, 0.9, 0.08, RUST, -0.85, 1.55, 0);
      return t => { const k = 0.65 + 0.35 * Math.sin(t * 1.7); hide.scale.y = k; hide.position.y = 0.56 + 0.3 * k; lid.position.y = 0.61 + 0.6 * k; arm.position.y = 1.0 + 0.6 * k; };
    },
    hammer(g, live) {
      box(g, 0.9, 0.5, 0.7, 0x86837b, 0, 0.25, 0); box(g, 0.6, 0.24, 0.36, IRON, 0, 0.62, 0);
      for (const x of [-0.52, 0.52]) box(g, 0.14, 2.5, 0.2, IRON, x, 1.25, 0); box(g, 1.3, 0.24, 0.32, RUST, 0, 2.55, 0);
      const hot = box(live, 0.5, 0.08, 0.1, RUST, 0.1, 0.78, 0), head = box(live, 0.62, 0.55, 0.4, DARK, 0, 1.6, 0), rod = cyl(live, 0.06, 0.9, GREY, 0, 2.2, 0);
      return (t, run) => {                                   // up slowly, down all at once
        const q = t * 0.55 % 1, y = q < 0.8 ? 1.12 + 0.75 * (q / 0.8) ** 1.4 : 1.87 - 0.75 * ((q - 0.8) / 0.2) ** 2;
        head.position.y = y; rod.position.y = y + 0.6; hot.material.color.setHex(run > 0.5 ? 0xff8a3a : RUST); hot.material.emissive.setHex(run > 0.5 ? 0xb0400a : 0);
      };
    },
    lamp: null,
  };
  PARTS.lamp = PARTS.breaker;
  const USE = { lift: { breaker: 'breaker' }, mill: { gear: 'gearcase' }, station: { breaker: 'breaker' }, clock: { gear: 'gearcase' }, brewery: { chain: 'chain', pump: 'pump' },
    ironworks: { bellows: 'bellows', hammer: 'hammer' }, farm: { pump: 'pump' }, lighthouse: { lamp: 'breaker' } };
  const all = MACHINES.map(m => ({ m, group: null, moves: [], t: 0, run: works(m.id) ? 1 : 0, board: null, puffs: null, beacon: null }));

  function make(o) {
    const { m } = o, g = o.group = new THREE.Group();
    for (const [spot, kind] of Object.entries(USE[m.kind])) {
      const s = m.spots[spot];
      if (!s) continue;
      const at = new THREE.Group(), still = new THREE.Group(), live = new THREE.Group(), y = Math.min(world.height(s.x, s.z), world.height(...s.at) + 0.15);
      // A mill's gear is worked at its door: the case stands beside the way in, not in it.
      const aside = m.kind === 'mill' ? 1.5 : 0;
      at.position.set(s.x + Math.cos(s.yaw) * aside, y, s.z - Math.sin(s.yaw) * aside); at.rotation.y = s.yaw;
      const step = PARTS[kind](still, live);
      bakeFlat(still); at.add(still, live); g.add(at);
      o.moves.push(step);
      if (spot === 'breaker' && m.kind === 'lift') {         // the board that stands out while it is stopped
        const b = o.board = new THREE.Group();
        for (const x of [-0.4, 0.4]) box(b, 0.07, 1.1, 0.07, WOOD, x, 0.5, 0, -0.18);
        box(b, 1.0, 0.62, 0.05, 0xb8392e, 0, 0.78, -0.02, -0.18); box(b, 0.7, 0.08, 0.06, CREAM, 0, 0.88, -0.01, -0.18); box(b, 0.5, 0.08, 0.06, CREAM, 0, 0.7, 0.02, -0.18);
        bakeFlat(b); b.position.set(1.15, 0, 0.35); b.rotation.y = -0.25; at.add(b);
      }
    }
    g.traverse(c => { if (c.isMesh) c.castShadow = c.receiveShadow = true; });
    scene.add(g);
  }
  // Smoke off the brewery and the ironworks, and the lighthouse's lamp, seen from farther off than the rest.
  for (const o of all) {
    if (o.m.kind === 'brewery' || o.m.kind === 'ironworks') {
      const b = world.BUILDINGS.find(q => q.x === o.m.x && q.z === o.m.z), y = world.height(o.m.x, o.m.z) + (b?.h ?? 5);
      const x = o.m.x + (b?.w ?? 8) * 0.28, z = o.m.z + (b?.d ?? 8) * 0.12, stack = new THREE.Group();
      cyl(stack, 0.55, 4.2, o.m.kind === 'brewery' ? 0x9a5540 : IRON, 0, 1.6, 0, 0, 0, 10, 0.42); cyl(stack, 0.52, 0.25, DARK, 0, 3.7, 0);
      bakeFlat(stack); stack.position.set(x, y, z); scene.add(stack);
      o.puffs = Array.from({ length: 6 }, (_, i) => { const p = new THREE.Mesh(puffG, puffM); p.userData.at = i / 6; p.rotation.set(i, i * 2, 0); p.visible = false; scene.add(p); return p; });
      o.smoke = [x, y + 3.8, z];
    }
    if (o.m.kind === 'lighthouse') {
      o.beacon = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0, fog: false, depthWrite: false }));
      o.beacon.position.set(o.m.x, world.height(o.m.x, o.m.z) + 11.95, o.m.z); o.beacon.userData.far = true; scene.add(o.beacon);
    }
  }
  return {
    all,
    // Each frame: the eye, how dark it is (0 to 1), and the wind [x, z] for the smoke.
    frame(dt, eye, night = 0, wind = [1, 0]) {
      for (const o of all) {
        const d = Math.hypot(o.m.x - eye.x, o.m.z - eye.z), on = works(o.m.id);
        o.run += ((on ? 1 : 0) - o.run) * Math.min(1, dt / 1.5);
        o.t += dt * o.run;
        if (d < NEAR && !o.group) make(o);
        if (o.group) {
          o.group.visible = d < NEAR + 15;
          if (o.group.visible) { for (const f of o.moves) f(o.t, o.run); if (o.board) o.board.visible = !on; }
        }
        if (o.puffs) for (const p of o.puffs) {
          const k = (p.userData.at + o.t * 0.09) % 1;
          p.visible = d < SMOKE && o.run > 0.05;
          if (!p.visible) continue;
          p.position.set(o.smoke[0] + wind[0] * k * 2.6, o.smoke[1] + k * 7, o.smoke[2] + wind[1] * k * 2.6);
          p.scale.setScalar((0.35 + k * 1.1) * Math.min(1, (1 - k) * 4) * o.run);
        }
        if (o.beacon) {                                      // on for two seconds in six, coming up and dying away: no beam
          const q = o.t % 6, glow = q < 2 ? Math.sin(q / 2 * Math.PI) : 0;
          o.beacon.material.opacity = o.run * Math.min(1, Math.max(0, (night - 0.2) / 0.3)) * (0.25 + 0.75 * glow);
          o.beacon.visible = o.beacon.material.opacity > 0.01;
          o.beacon.scale.setScalar(1 + glow * 0.8 + glow * Math.min(3, d / 250));
        }
      }
    },
  };
}
