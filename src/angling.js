// Fishing in first person: you stand on the bank with the rod in your hands. fishing.js holds the rules; this file
// finds the bank, draws the rod, line, lure and fish, reads the buttons and runs a day's fishing. activities.js starts
// it (the start card by the water) and hands it each frame while it is going.
//
// Buttons: aim with the stick (A D); hold Cross / Space to load the rod and let go to cast (a fly rod false-casts while
// held: let go on the forward stroke). Then hold Cross / Space to reel (tap it to strip a fly in). Square / R sets the
// hook when a fish takes, and otherwise twitches the lure. In a fight, reel while the fish rests, ease off when it runs
// (the drag sings), and lean the rod (stick) against the way it swims. Triangle / 2 changes lure, L1 R1 / Q E rod.
// Circle / Esc reels in, and from the bank packs up.
// Fish you can see (Finn, 2026-12-20): a school cruises in front of you (fishing.js createSchool). Bring the right lure,
// fished right, across in front of one and it follows and takes; with polarized glasses on (apparel.js) you can watch.
import * as THREE from 'three';
import * as world from './world.js';
import * as F from './fishing.js';
import { LUNKER, pieceAt, fromBank, bankNear } from './fishing.js';
import { sunHour } from './climate.js';
import { polarOf, CLOTH, SKIN } from './apparel.js';
import { CREEL } from './snacks.js';
import * as US from './units.js';
const wet = (x, z) => world.surfaceAt(x, z) === 'water';

// ---- Fish as they look: a low-poly body shaded back to belly, a forked tail, fins, and the marks that tell them apart. ----
const SHAPE = { bluegill: [0.5, 0.36], pumpkinseed: [0.5, 0.36], crappie: [0.45, 0.34], rockbass: [0.42, 0.4], largemouth: [0.3, 0.45], smallmouth: [0.28, 0.45],
  perch: [0.25, 0.5], pickerel: [0.15, 0.55], bullhead: [0.22, 0.75], carp: [0.32, 0.5], fallfish: [0.22, 0.5], brook: [0.22, 0.5], brown: [0.22, 0.5], rainbow: [0.22, 0.5] };
export function fishMesh(id, inches) {
  const f = F.FISH[id], L = inches * 0.0254, [deep, wide] = SHAPE[id], g = new THREE.Group();
  const body = new THREE.SphereGeometry(1, 14, 9), pos = body.attributes.position, col = [];
  const [back, side, belly] = f.color.map(c => new THREE.Color(c));
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), z = pos.getZ(i);
    pos.setY(i, y * (z < 0 ? 1 - 0.35 * z * z : 1));             // taper toward the tail
    const c = y > 0.2 ? back.clone().lerp(side, 1 - (y - 0.2) / 0.8) : side.clone().lerp(belly, Math.min(1, (0.2 - y) / 0.8));
    col.push(c.r, c.g, c.b);
  }
  body.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  body.scale(L * deep * wide * 0.5, L * deep * 0.5, L * 0.42);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const skin = new THREE.Mesh(body, mat); skin.castShadow = true; g.add(skin);
  const fin = (color, pts, at, turn = [0, 0, 0]) => {
    const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a * L, b * L)));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(...at.map(v => v * L)); m.rotation.set(...turn, 'YXZ'); g.add(m); return m;
  };
  const finC = new THREE.Color(f.color[0]).lerp(new THREE.Color(f.color[1]), 0.4).getHex();
  // Tail (in the body's own plane: z is nose-to-tail, so the shapes are drawn in z-y and turned onto it).
  fin(finC, [[0, 0], [-0.13, 0.11], [-0.09, 0], [-0.13, -0.11]], [0, 0, -0.38], [0, Math.PI / 2, 0]);
  fin(finC, [[0.12, 0], [-0.08, deep * 0.55], [-0.14, 0]], [0, deep * 0.38, 0], [0, Math.PI / 2, 0]);        // dorsal
  if (id === 'pickerel') fin(finC, [[0, 0], [-0.06, 0.06], [-0.1, 0]], [0, deep * 0.4, -0.25], [0, Math.PI / 2, 0]);
  const eye = new THREE.SphereGeometry(L * 0.025, 6, 5);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(eye, new THREE.MeshLambertMaterial({ color: 0x111111 })); e.position.set(s * L * deep * wide * 0.4, L * deep * 0.08, L * 0.33); g.add(e); }
  if (id === 'bullhead') for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(L * 0.006, L * 0.003, L * 0.12, 4), new THREE.MeshLambertMaterial({ color: 0x222222 })); b.position.set(s * L * 0.05, -L * 0.03, L * 0.44); b.rotation.x = 1.2; g.add(b); }
  // Markings, just proud of the skin.
  const mark = (color, w, h, at) => { const m = new THREE.Mesh(new THREE.BoxGeometry(L * deep * wide * 1.04, h * L, w * L), new THREE.MeshLambertMaterial({ color })); m.position.set(0, at[1] * L, at[0] * L); g.add(m); return m; };
  const dot = (color, r, z, y) => { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r * L, 5, 4), new THREE.MeshLambertMaterial({ color })); m.position.set(s * L * deep * wide * 0.42, y * L, z * L); m.scale.x = 0.4; g.add(m); } };
  const rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(Math.round(inches * 97) + id.length);
  if (f.pattern === 'bars') for (let k = 0; k < 6; k++) mark(id === 'perch' ? 0x2a3a10 : 0x22301c, 0.025, deep * 0.6, [0.2 - k * 0.075, 0.02]);
  if (f.pattern === 'stripe') mark(0x1e2e14, 0.62, 0.03, [0, -0.01]);
  if (f.pattern === 'rainbow') mark(0xd8708a, 0.6, 0.04, [0, 0]);
  if (f.pattern === 'chain') for (let k = 0; k < 9; k++) mark(0x1a2a10, 0.05, 0.01, [0.25 - k * 0.06, (k % 2 ? 0.02 : -0.02)]);
  if (['spots', 'brookie', 'brownie', 'rainbow'].includes(f.pattern)) for (let k = 0; k < 14; k++)
    dot(f.pattern === 'brookie' ? (k % 4 ? 0xe8e0a0 : 0xd83020) : f.pattern === 'brownie' ? (k % 3 ? 0x1a1208 : 0xc83a20) : f.pattern === 'rainbow' ? 0x1a1a1a : 0x2a3020, 0.012, 0.3 - rnd() * 0.6, (rnd() - 0.3) * deep * 0.4);
  if (id === 'pumpkinseed' || id === 'bluegill') dot(id === 'pumpkinseed' ? 0xd83020 : 0x101828, 0.022, 0.24, 0.04);   // the ear flap
  return g;
}

// ---- Rods as they look: a cork grip, the reel (a spincast's nose cone, a spinning reel, a fly reel, or none) and the
// blank in eight joints that bend under load. ----
const ROD_LOOK = { zebco33: [1.83, 0x1a1a1a, 'spincast'], featherlight: [1.68, 0x8a5a2a, 'spinning'], uglystik: [2.1, 0x1c1c1c, 'spinning', 0xf2f2f2], redington: [2.6, 0x2a3a2a, 'fly'],
  fenglass: [2.6, 0xc89a3a, 'fly'], tenkara: [3.3, 0x111111, 'none'] };
export function rodMesh(id) {
  const [len, color, reel, tip] = ROD_LOOK[id], root = new THREE.Group(), joints = [], N = 8;
  const m = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.012, 0.32, 8).rotateX(Math.PI / 2), m(0xc8a070)); grip.position.z = -0.02; root.add(grip);
  if (reel === 'spincast') { const c = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 10).rotateX(Math.PI / 2), m(0x8a8f96)); c.position.set(0, 0.035, 0.12); root.add(c); }
  if (reel === 'spinning') { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.035, 10).rotateX(Math.PI / 2), m(0x2a2a2e)); s.position.set(0, -0.07, 0.07); root.add(s);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.06, 0.01), m(0x2a2a2e)); st.position.set(0, -0.035, 0.07); root.add(st); }
  if (reel === 'fly') { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.025, 14).rotateZ(Math.PI / 2), m(0x3a3a40)); s.position.set(0, -0.045, -0.12); root.add(s); }
  let parent = root, z = 0.14;
  for (let k = 0; k < N; k++) {
    const seg = len / N, r0 = 0.007 * (1 - k / N) + 0.0015, r1 = 0.007 * (1 - (k + 1) / N) + 0.0015;
    const j = new THREE.Group(); j.position.z = k ? seg : z; parent.add(j);
    const blank = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, seg, 5).rotateX(Math.PI / 2).translate(0, 0, seg / 2), m(tip && k === N - 1 ? tip : color));
    j.add(blank); joints.push(j); parent = j;
  }
  const end = new THREE.Object3D(); end.position.z = len / N; parent.add(end);
  return { root, joints, end, len };
}
// ---- Lures as they look, at the end of the line. Scaled up a little so they can be seen out on the water. ----
export function lureMesh(id) {
  const L = F.LURES[id], g = new THREE.Group(), m = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const add = (geo, c, at = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m(c)); o.position.set(...at); g.add(o); return o; };
  if (L.look === 'bobber') { add(new THREE.SphereGeometry(0.035, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xd8261c); add(new THREE.SphereGeometry(0.035, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0xf4f4f4); add(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 4), 0xf4f4f4, [0, 0.05, 0]); }
  else if (L.look === 'dry' || L.look === 'spider') { add(new THREE.BoxGeometry(0.02, 0.008, 0.04), L.color); add(new THREE.CylinderGeometry(0.003, 0.003, 0.04, 4), 0xffffff, [0, 0.02, 0.005]); if (L.look === 'spider') for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.002, 0.002), 0xf4f4f4, [s * 0.01, 0, 0]); }
  else if (L.look === 'frog') { const b = add(new THREE.SphereGeometry(0.02, 8, 5), L.color); b.scale.set(1, 0.6, 1.3); for (const x of [-1, 1]) add(new THREE.BoxGeometry(0.003, 0.002, 0.04), 0xf2d22e, [x * 0.012, 0, -0.035]); add(new THREE.SphereGeometry(0.006, 5, 4), 0x111111, [0.008, 0.01, 0.018]); add(new THREE.SphereGeometry(0.006, 5, 4), 0x111111, [-0.008, 0.01, 0.018]); }
  else if (L.look === 'popper') { add(new THREE.CylinderGeometry(0.018, 0.012, 0.05, 8).rotateX(Math.PI / 2), L.color); add(new THREE.ConeGeometry(0.014, 0.04, 6).rotateX(-Math.PI / 2), 0x30c040, [0, 0, -0.045]); }
  else if (L.look === 'minnow') { const b = add(new THREE.SphereGeometry(0.02, 8, 5), L.color); b.scale.set(0.55, 0.7, 2); add(new THREE.BoxGeometry(0.014, 0.002, 0.014), 0xdddddd, [0, -0.008, 0.04]); }
  else if (L.look === 'spoon') { const b = add(new THREE.SphereGeometry(0.022, 8, 4), L.color); b.scale.set(1, 0.25, 1.8); }
  else if (L.look === 'spinner') { add(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 4).rotateX(Math.PI / 2), 0xcccccc); const b = add(new THREE.SphereGeometry(0.014, 6, 3), 0xe8e8e8, [0, 0.008, 0.01]); b.scale.set(1, 0.2, 1.6); }
  else { const b = add(new THREE.SphereGeometry(0.012, 6, 4), L.color); b.scale.set(1, 1, 3.2); }
  g.scale.setScalar(2.2);
  return g;
}

// ---- Cover in the water (fishing.js coverFor), drawn while you fish: lily pads (with the odd flower), weed beds (a dark bed
// under the surface and blades poking out), a fallen tree with its branches, boulders breaking the surface. One group, made
// at the start of a day out and thrown away at the end. y: the water's level. ----
function coverMesh(cover, y) {
  const g = new THREE.Group(), m = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const pad = m(0x3f6b2a), padDark = m(0x2f5520), flower = m(0xf4f0f2), heart = m(0xf2c531), blade = m(0x4a7a30), bark = m(0x5a4632), stone = m(0x7d7a72);
  const bed = new THREE.MeshBasicMaterial({ color: 0x1f3a1a, transparent: true, opacity: 0.45, depthWrite: false });
  const padGeo = new THREE.CircleGeometry(0.22, 9, 0.35, Math.PI * 2 - 0.35).rotateX(-Math.PI / 2);   // a lily pad: a disc with its notch
  const bladeGeo = new THREE.ConeGeometry(0.012, 0.35, 3).translate(0, 0.17, 0);
  for (const p of cover) {
    const rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(Math.round(Math.abs(p.x * 131 + p.z * 17)) % 2147483646 + 1);
    if (p.kind === 'pads') {
      const n = Math.round(p.r * p.r * 7);
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * p.r, s = 0.7 + rnd() * 0.8;
        const o = new THREE.Mesh(padGeo, rnd() < 0.3 ? padDark : pad); o.position.set(p.x + Math.sin(a) * d, y + 0.012 + rnd() * 0.004, p.z + Math.cos(a) * d); o.rotation.y = rnd() * 6.3; o.scale.setScalar(s); g.add(o);
        if (rnd() < 0.12) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.05, 6, 1, true), flower); f.rotation.x = Math.PI; f.position.copy(o.position).add(new THREE.Vector3(0.05, 0.035, 0)); g.add(f);
          const c = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 4), heart); c.position.copy(f.position).add(new THREE.Vector3(0, 0.01, 0)); g.add(c); }
      }
    } else if (p.kind === 'weeds') {
      const under = new THREE.Mesh(new THREE.CircleGeometry(p.r, 14).rotateX(-Math.PI / 2), bed); under.position.set(p.x, y - 0.06, p.z); under.renderOrder = 1; g.add(under);
      const n = Math.round(p.r * p.r * 9);
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * p.r;
        const o = new THREE.Mesh(bladeGeo, blade); o.position.set(p.x + Math.sin(a) * d, y - 0.1, p.z + Math.cos(a) * d); o.rotation.set((rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.6); o.scale.y = 0.6 + rnd() * 0.9; g.add(o);
      }
    } else if (p.kind === 'log') {
      // The trunk, its root end up on the bank side and sloping under; a few dead branches sticking up out of the water.
      const dx = Math.sin(p.yaw), dz = Math.cos(p.yaw), len = p.len + 1.5, r = 0.14 + rnd() * 0.06;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r, len, 7).rotateX(Math.PI / 2), bark);
      trunk.position.set(p.x + dx * (p.len / 2 - 0.75), y - 0.04, p.z + dz * (p.len / 2 - 0.75)); trunk.rotation.set(-0.06, p.yaw, 0, 'YXZ'); g.add(trunk);
      for (let i = 0; i < 5; i++) {
        const u = 0.8 + rnd() * (p.len - 0.5), side = rnd() < 0.5 ? -1 : 1, b = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.9 + rnd() * 0.8, 5).translate(0, 0.45, 0), bark);
        b.position.set(p.x + dx * u + dz * side * 0.1, y - 0.15, p.z + dz * u - dx * side * 0.1); b.rotation.set(0.3 + rnd() * 0.5, p.yaw + side * (1 + rnd() * 0.6), 0, 'YXZ'); g.add(b);
      }
    } else {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(p.r, 0), stone); rock.position.set(p.x, y - p.r * 0.45, p.z); rock.scale.set(1, 0.75, 0.9); rock.rotation.set(rnd(), rnd() * 6, rnd()); g.add(rock);
    }
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
  return g;
}

// ---- Your hands, in first person: a fist on the rod's grip, the other on the reel's handle (turning as you reel) or holding the
// fly line, and both under a fish held up. Skin, or the gloves you wear. ----
function handMesh(color) {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color, flatShading: true });
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.05, 0.095), m); g.add(palm);
  const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.04), m); fingers.position.set(0, -0.03, 0.03); g.add(fingers);
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.022, 0.06), m); thumb.position.set(-0.045, 0.012, 0.03); thumb.rotation.y = 0.3; g.add(thumb);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.033, 0.07, 7).rotateX(Math.PI / 2), m); wrist.position.z = -0.08; g.add(wrist);
  g.traverse(o => { o.castShadow = false; });
  return g;
}

export function createFishing({ scene, camera, state, save, earn, toast, sound, panel, setLook }) {
  const rnd = Math.random;
  const fishing = () => state.fishing ??= F.freshFishing();
  // HUD: a cue in the middle, the power or tension meter on the right.
  const cue = document.createElement('div');
  Object.assign(cue.style, { position: 'fixed', left: '50%', top: '38%', transform: 'translate(-50%, -50%)', color: '#fff', font: '800 30px system-ui, sans-serif', textShadow: '0 2px 8px #000', pointerEvents: 'none', display: 'none', textAlign: 'center', whiteSpace: 'pre-line' });
  const meter = document.createElement('div'), meterFill = document.createElement('div'), meterMark = document.createElement('div'), meterLabel = document.createElement('div');
  Object.assign(meter.style, { position: 'fixed', right: '28px', top: '30%', width: '16px', height: '40%', background: 'rgba(0,0,0,.45)', border: '2px solid rgba(255,255,255,.7)', borderRadius: '8px', display: 'none', overflow: 'visible' });
  Object.assign(meterFill.style, { position: 'absolute', left: 0, right: 0, bottom: 0, height: '0%', borderRadius: '6px', background: '#22c55e' });
  Object.assign(meterMark.style, { position: 'absolute', left: '-6px', right: '-6px', height: '2px', background: '#facc15', display: 'none' });
  Object.assign(meterLabel.style, { position: 'absolute', right: '24px', bottom: '-4px', color: '#fff', font: '700 13px system-ui', whiteSpace: 'nowrap', textShadow: '0 1px 4px #000', textAlign: 'right' });
  meter.append(meterFill, meterMark, meterLabel);
  // The prompt to set the hook: the button itself, big, in the middle, for as long as a press will do it.
  const hookCue = document.createElement('div'), hookKey = document.createElement('div'), hookSay = document.createElement('div');
  Object.assign(hookCue.style, { position: 'fixed', left: '50%', top: '47%', transform: 'translate(-50%, -50%)', display: 'none', pointerEvents: 'none', textAlign: 'center' });
  Object.assign(hookKey.style, { width: '92px', height: '92px', margin: '0 auto', borderRadius: '50%', boxSizing: 'border-box', border: '5px solid #f9a8d4', background: 'rgba(15,23,42,.85)', color: '#f9a8d4', font: '800 50px/80px system-ui, sans-serif', boxShadow: '0 4px 18px rgba(0,0,0,.5)' });
  Object.assign(hookSay.style, { marginTop: '8px', color: '#fff', font: '800 22px system-ui, sans-serif', textShadow: '0 2px 8px #000' });
  hookSay.textContent = 'Set the hook!';
  hookCue.append(hookKey, hookSay);
  document.body.append(cue, meter, hookCue);

  // The things in the world: the rod in your hands, the line, the lure, the hooked fish, rings on the water, a target.
  let rod = null, lure = null, lureId = null, fishShown = null;
  const seen = new Map();          // the school's fish, drawn under the water (seen through polarized glasses)
  const unsee = f => { const g = seen.get(f); g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); seen.delete(f); };
  const lineGeo = new THREE.BufferGeometry(), LINE_N = 40;
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(LINE_N * 3), 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0xe8f0e0, transparent: true, opacity: 0.85 });
  const line = new THREE.Line(lineGeo, lineMat); line.frustumCulled = false; line.visible = false; scene.add(line);
  const rings = Array.from({ length: 10 }, () => {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    r.visible = false; r.userData = { t: 1, grow: 1 }; scene.add(r); return r;
  });
  const ring = (x, y, z, size = 0.3, grow = 1.2) => { const r = rings.reduce((a, b) => (b.userData.t > a.userData.t ? b : a)); r.position.set(x, y + 0.01, z); r.userData = { t: 0, size, grow }; r.visible = true; };
  const target = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.6, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.7, depthWrite: false }));
  target.visible = false; scene.add(target);

  // On the ice: the hole you drilled (dark water in a ring of slush) and, fishing bait, a tip-up beside it whose
  // orange flag springs up when a fish takes the line.
  const hole = new THREE.Group();
  { const slush = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xf2f6f8 }));
    const dark = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1b2a30 }));
    slush.position.y = 0.008; dark.position.y = 0.014; hole.add(slush, dark); }
  hole.visible = false; scene.add(hole);
  const tipUp = new THREE.Group(), flag = new THREE.Group();
  { const wood = new THREE.MeshLambertMaterial({ color: 0x8a6a3a });
    tipUp.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.03), wood), new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.6), wood));
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.45, 4), new THREE.MeshLambertMaterial({ color: 0x9aa0a6 }));
    staff.position.y = 0.22;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.004), new THREE.MeshLambertMaterial({ color: 0xff6a00 }));
    cloth.position.set(0.06, 0.41, 0);
    flag.add(staff, cloth); tipUp.add(flag); }
  tipUp.visible = false; scene.add(tipUp);
  const holes = [];             // holes drilled this time out, so going back to one needs no drilling

  // The cover in front of you, your hands, the bugs of a hatch over the water, and a fish swimming off after it is let go.
  let coverG = null, hands = null, handsColor = null, loose = null;
  const bugGeo = new THREE.BufferGeometry(), BUGS = 70;
  bugGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(BUGS * 3), 3));
  const bugs = new THREE.Points(bugGeo, new THREE.PointsMaterial({ color: 0xe8dcb0, size: 0.07, transparent: true, opacity: 0.9, depthWrite: false }));
  bugs.frustumCulled = false; bugs.visible = false; scene.add(bugs);
  const bugAt = Array.from({ length: BUGS }, () => ({ x: 0, z: 0, y: 0, ph: Math.random() * 6.3 }));
  // Rumble: the take knocking on the rod, the fish pulling and shaking its head, a jump, the line parting.
  let rumbleOn = false;
  const buzz = (strong, weak, ms) => {
    if (!rumbleOn || state.settings?.rumble === false) return;
    for (const p of navigator.getGamepads?.() ?? []) if (p?.vibrationActuator?.playEffect) { p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) })?.catch?.(() => {}); break; }
  };
  const month = () => state.year ?? 7.5;
  const dragOf = () => F.DRAGS.includes(fishing().drag) ? fishing().drag : 0.7;

  let m = null;                 // the outing: where, what is in hand, and what is happening (null when not fishing)
  const hour = () => state.settings?.daynight ? sunHour(state.clock, state.year) : 12.5;   // by the sun, not the clock: sunrise is 6, sunset 18
  const eyeAt = () => new THREE.Vector3(m.x, m.seat ?? world.height(m.x, m.z) + 1.62, m.z);   // seat: the eye's height sitting in a boat
  const dirOf = yaw => new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const rightOf = yaw => new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const owned = () => fishing().rods.filter(r => F.RODS[r]);
  const luresFor = r => Object.keys(F.LURES).filter(l => F.fits(r, l) && (fishing().lures[l] ?? 0) > 0);
  const say = (text, long = 2.2, color = '#fff') => { m.said = text; m.saidT = long; cue.style.color = color; };

  function wear() {                                // put the rod in hand and the lure on the line
    const fs = fishing();
    if (rod) rod.root.removeFromParent();
    rod = rodMesh(fs.rod); scene.add(rod.root);
    if (!F.fits(fs.rod, fs.lure) || !(fs.lures[fs.lure] > 0)) fs.lure = luresFor(fs.rod)[0] ?? null;
    if (lure) lure.removeFromParent();
    lure = fs.lure ? lureMesh(fs.lure) : null; lureId = fs.lure;
    if (lure) { lure.visible = false; scene.add(lure); }
    lineMat.color.setHex(F.RODS[fs.rod].kind === 'fly' ? 0xd8e86a : 0xe8f0e0);
  }

  // ---- Start, stop ----
  function start(spot) {
    const fs = fishing();
    if (!F.RODS[fs.rod]) fs.rod = F.START_ROD;
    m = { x: spot.x, z: spot.z, yaw: spot.yaw, look: spot.yaw, pitch: -0.12, piece: spot.piece, body: spot.body, kind: spot.body.kind,
      seat: spot.seat ?? null, phase: 'ready', charge: 0, said: '', saidT: 0, spooked: 0, t: 0, was: { a: true, b: true, style: true, tilt: 0, held: true }, hand: 0, bend: 0 };
    wear();
    line.visible = true; cue.style.display = 'block';
    const W = F.WATER[m.kind], name = spot.body.name || `the ${W.name}`;
    if (spot.ice) {               // on the ice: the hole goes in a step ahead of you, and there is no casting
      m.ice = true; m.pitch = -0.55;
      const ahead = 0.55 + rod.len * 0.8;   // under the rod tip; facing out over the ice, not back at the shore
      for (const turn of [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.14]) {
        const y = spot.yaw + turn, hx = m.x + Math.sin(y) * ahead, hz = m.z + Math.cos(y) * ahead;
        if (world.surfaceAt(hx, hz) === 'ice' && pieceAt(hx, hz)) { m.yaw = m.look = y; break; }
      }
      m.hx = m.x + Math.sin(m.yaw) * ahead; m.hz = m.z + Math.cos(m.yaw) * ahead; m.wy = world.height(m.hx, m.hz);
      m.bank = F.fromBank(m.hx, m.hz); m.depth = F.depthAt(m.kind, m.bank);
      const old = holes.find(h => Math.hypot(h.x - m.hx, h.z - m.hz) < 1.5);
      if (old) { m.hx = old.x; m.hz = old.z; m.wy = world.height(old.x, old.z); }
      m.phase = old ? 'ready' : 'drill'; m.drill = 0; m.thick = 20 + Math.round(rnd() * 20);
      hole.position.set(m.hx, m.wy, m.hz); hole.visible = !!old;
      say(`${name}, frozen over. ${old ? 'Your hole is still open.' : 'Drill a hole.'} ${US.feet(m.depth)} of water under you.`, 3);
      if (!lureId) say('Nothing to tie on: buy a jig, shiners or worms at a tackle shop', 4, '#fca5a5');
      return;
    }
    m.sy = spot.piece.y;
    m.cover = F.coverFor(spot, F.RODS[fs.rod].reach);
    coverG = coverMesh(m.cover, m.sy); scene.add(coverG);
    m.school = F.createSchool(spot, F.RODS[fs.rod].reach, rnd, m.cover);
    m.hatch = null; m.hatchRoll = 0; rollHatch(true);
    const polar = polarOf(state), coverWords = { pads: 'lily pads', weeds: 'a weed bed', log: 'a fallen tree', rock: 'boulders' };
    const covers = [...new Set(m.cover.map(p => coverWords[p.kind]))];
    say(`${name}: a ${W.name}${m.kind === 'quarry' ? ', deep and clear' : m.kind === 'marsh' ? ', weedy' : W.flow ? ', running' : ''}. ${F.seasonWord(m.kind, month()).replace(/^./, c => c.toUpperCase())}.`
      + `${covers.length ? `\n${covers.join(', ').replace(/^./, c => c.toUpperCase())} out there: fish hold by cover.` : ''}${m.hatch ? `\nA hatch is coming off: ${m.hatch.name}.` : ''}${polar ? `\nThrough the polarized glasses: ${m.school.fish.length} fish in front of you` : ''}`, 4.5);
    if (!lureId) say(F.RODS[fs.rod].kind === 'spin' ? 'Nothing to tie on: buy lures or worms at a tackle shop' : 'No flies for this rod: tackle shops sell them', 4, '#fca5a5');
  }
  function stop() {
    m = null;
    if (coverG) { coverG.removeFromParent(); coverG.traverse(o => o.geometry?.dispose()); coverG = null; }
    if (hands) { hands.removeFromParent(); hands = null; }
    if (loose) { loose.g.removeFromParent(); loose = null; }
    bugs.visible = false;
    if (rod) { rod.root.removeFromParent(); rod = null; }
    if (lure) { lure.removeFromParent(); lure = null; }
    if (fishShown) { fishShown.removeFromParent(); fishShown = null; }
    for (const f of seen.keys()) unsee(f);
    line.visible = target.visible = hole.visible = tipUp.visible = false;
    cue.style.display = meter.style.display = hookCue.style.display = 'none';
    camera.fov = 58; camera.updateProjectionMatrix();
    save();
  }
  // Circle / Esc: reel in, give up a fish, let one go, or (on the bank) pack up. False when there is nothing left to stop.
  function back() {
    if (!m) return false;
    if (m.phase === 'ready' || m.phase === 'load' || m.phase === 'drill') return false;
    if (m.phase === 'fight') { say('You let it go: the line slack, the hook out.', 2.5); }
    if (m.phase === 'snag' || m.phase === 'weeded') { lose(); say(m.phase === 'weeded' ? 'Broke it off, fish and all.' : 'Broke it off.', 2); }
    if (m.phase === 'landed') release();
    toReady();
    return true;
  }
  const toReady = () => { flag.rotation.z = 0; if (m.ice) tipUp.visible = false; m.phase = 'ready'; m.tree = false; m.under = false; m.fight = null; m.fish = null; m.take = null; if (fishShown) fishShown.visible = false; if (lure) lure.visible = false; m.charge = 0; };
  function lose() {                                 // the lure is gone with the line
    const fs = fishing(), id = fs.lure;
    if (!id) return;
    fs.lures[id] = Math.max(0, (fs.lures[id] ?? 0) - 1);
    if (!fs.lures[id]) { const next = luresFor(fs.rod)[0]; toast(`That was your last ${F.LURES[id].name}.${next ? ` On goes a ${F.LURES[next].name}.` : ''}`, 4); fs.lure = next ?? null; wear(); }
  }

  // ---- The cast: where it will land, and the lure flying there. ----
  const castReach = () => { const R = F.RODS[fishing().rod]; return R.kind === 'fly' ? m.flyLen : R.reach * (0.3 + 0.7 * m.charge); };
  function cast(dist, piled = false) {
    const fs = fishing(), R = F.RODS[fs.rod], yaw = m.yaw + (rnd() - 0.5) * 0.05;
    const tx = m.x + Math.sin(yaw) * dist, tz = m.z + Math.cos(yaw) * dist;
    m.phase = 'fly'; m.t = 0; m.flight = 0.35 + dist / (R.kind === 'spin' ? 26 : 16);
    m.from = rod.end.getWorldPosition(new THREE.Vector3()); m.to = new THREE.Vector3(tx, 0, tz); m.out = dist;
    m.piled = piled;
    sound.whoosh?.();
  }
  function splashDown() {
    const { x, z } = m.to, piece = wet(x, z) ? pieceAt(x, z) : null;
    if (!piece) {                                    // over the water: on the far bank, or short of it, up a tree
      const tree = world.blocked(x, z, 1) || world.woodsAt(x, z);
      if (tree && rnd() < 0.6) { m.phase = 'snag'; m.snagTries = 0; m.tree = true; say('Up a tree. □ tugs it free, ◯ breaks it off.', 3, '#fca5a5'); }
      else { m.phase = 'bank'; m.t = 0; say('On the bank. Reeling back.', 1.6); }
      m.lp = new THREE.Vector3(x, world.height(x, z) + 0.05, z);
      return;
    }
    m.piece = piece; m.wy = piece.y;
    m.lp = new THREE.Vector3(x, piece.y, z);
    m.phase = 'fish'; m.t = 0; m.sink = 0; m.twitched = 9; m.settled = 0; m.bankT = 0; m.v = 0; m.bank = fromBank(x, z);
    m.depth = F.depthAt(piece.body.kind, m.bank);
    ring(x, piece.y, z, m.piled ? 0.5 : 0.2, m.piled ? 1.8 : 1);
    sound.plop?.(m.piled ? 1 : 0.4);
    if (m.school) F.spook(m.school, x, z, m.piled ? 4 : 1.2);
    if (m.piled) { m.spooked = 0.6; say('Piled it up: the line slapped down. Let them settle.', 2.2, '#fca5a5'); }
    if (F.LURES[lureId].bait) say('Bobber\'s out. Watch it.', 1.6);
    // A dry fly put down near a fish that has just risen: it comes up for it.
    if (m.hatch && F.isDry(lureId) && m.school && !m.piled) {
      const riser = m.school.fish.find(f => m.clock - f.rose < 6 && Math.hypot(f.x - x, f.z - z) < 2);
      if (riser) { riser.mode = 'follow'; riser.want = 1.3; riser.cool = 0; }
    }
  }

  // ---- A bite: what fish, and the take to watch for. ----
  function bite() {
    const fs = fishing(), L = F.LURES[lureId], flow = F.WATER[m.piece.body.kind].flow;
    const list = F.biters({ kind: m.piece.body.kind, lure: lureId, depth: m.depth, how: F.presentation(lureId, m.v, { flow: m.ice ? 0 : flow, twitched: m.twitched, settled: m.settled, ice: m.ice }), hour: hour(), rain: state.weather?.raining ? 1 : 0, spooked: m.spooked, ice: m.ice, month: month(), hatch: m.hatch?.h ?? 0 });
    const boost = !m.ice && m.cover && m.lp ? F.coverBoost(m.cover, m.lp.x, m.lp.z) : 1;   // fish hold by cover
    return boost === 1 ? list : list.map(([id, r]) => [id, r * boost]);
  }
  function startTake(list, given = null) {
    const fs = fishing();
    const bigger = !m.ice && m.cover && m.lp ? 0.35 * (F.coverBoost(m.cover, m.lp.x, m.lp.z) - 1) / 0.8 : 0;   // and the bigger ones hold tightest to it
    let fish = given ? { id: given.id, inches: given.inches, lb: given.lb } : F.pickFish(list, lureId, rnd, bigger);
    if (LUNKER && m.piece.body.name === LUNKER.body && fish.id === LUNKER.id && !fs.lunkers.includes(LUNKER.name) && rnd() < F.LUNKER_ODDS)
      fish = { id: LUNKER.id, inches: Math.round(LUNKER.inches * 4) / 4, lb: F.weightOf(LUNKER.id, LUNKER.inches), lunker: LUNKER.name };
    m.fish = fish; m.take = F.take(lureId, fish.id, rnd, m.ice); m.phase = 'take'; m.t = 0; m.nib = 0;
    const L = F.LURES[lureId];
    if (m.ice) { m.knock = L.bait ? 0 : 0.25; if (!L.bait) { sound.tick?.(); buzz(0.5, 0.3, 90); } }
    else if (m.take.rise) { ring(m.lp.x, m.wy, m.lp.z, 0.15, 1.4); sound.rise?.(); if (lure) lure.visible = false; buzz(0.1, 0.3, 60); }
    else if (!L.bait) { m.knock = 0.25; sound.tick?.(); buzz(0.6, 0.35, 90); }
  }
  function hookUp(self) {
    const fs = fishing(), R = F.RODS[fs.rod];
    m.phase = 'fight'; m.t = 0; m.side = 0; m.jumpT = 0;
    m.forCover = null;
    m.fight = F.createFight(m.fish, fs.rod, m.ice ? m.depth + 2.5 : Math.hypot(m.lp.x - m.x, m.lp.z - m.z), rnd, { drag: dragOf() });
    m.bury = 0;
    buzz(0.9, 0.5, 160);
    m.fishAng = Math.atan2(m.lp.x - m.x, m.lp.z - m.z);
    say(self ? 'It hooked itself. Fish on!' : 'Fish on!', 1.4, '#facc15');
    if (m.ice) tipUp.visible = false;
    sound.go?.();
    if (lure) lure.visible = false;
    fishShown?.removeFromParent();
    fishShown = fishMesh(m.fish.id, m.fish.inches); fishShown.visible = false; scene.add(fishShown);
    void R;
  }
  function land() {
    const fs = fishing(), f = F.FISH[m.fish.id], where = m.piece.body.name || `a ${F.WATER[m.piece.body.kind].name}`;
    const { caps, said } = F.record(fs, m.fish, where);
    if (F.LURES[lureId]?.bait) { fs.lures[lureId]--; if (!fs.lures[lureId]) { fs.lure = luresFor(fs.rod)[0] ?? null; wear(); } }
    m.phase = 'landed'; m.t = 0;
    fishShown.visible = true;
    const head = `${m.fish.lunker ? m.fish.lunker + ', a ' + f.name.toLowerCase() : f.name} · ${F.sayLen(m.fish.inches)} · ${F.sayWeight(m.fish.lb)}`;
    say(head, 999, m.fish.lunker ? '#c084fc' : m.fish.inches >= f.trophy ? '#facc15' : '#fff');
    const msg = `${head}${said.length ? ': ' + said.join(', ') : ''}.`;
    if (caps) earn(caps, msg); else toast(msg, 4);
    sound.pickup?.();
    save();
  }
  // Kept for the fire (Finn, 2026-12-21: "Maybe even like cook some fish that you find"): △ on a landed fish puts it in the bag
  // as camp food (snacks.js SNACKS.fish), up to CREEL at once. A lunker always goes back.
  function keep() {
    if (!m.fish) return false;
    const meal = (state.pantry ??= {}).meal ??= {};
    if (m.fish.lunker) { toast(`${m.fish.lunker} goes back: a fish like that is for catching again.`, 3); return false; }
    if ((meal.fish || 0) >= CREEL) { toast(`The bag holds ${CREEL} fish already: cook one over a fire first.`, 3); return false; }
    meal.fish = (meal.fish || 0) + 1;
    sound.pickup?.();
    toast(`Kept: ${F.FISH[m.fish.id].name.toLowerCase()}, ${F.sayLen(m.fish.inches)}. ${meal.fish} in the bag: sit by any fire that's going to cook ${meal.fish > 1 ? 'them' : 'it'}.`, 4);
    save();
    return true;
  }
  function release() {
    if (!m.fish) return;
    if (fishShown && !m.ice) {                       // out of your hands, back into the water, and away with a flick of the tail
      loose?.g.removeFromParent();
      loose = { g: fishShown, t: 0, from: fishShown.position.clone(), h: m.look + (rnd() - 0.5) * 0.8, wy: m.wy ?? m.sy ?? world.height(m.x, m.z) };
      fishShown = null;
    }
    if (!m.ice) ring(m.x + Math.sin(m.look) * 1.2, m.wy ?? (m.seat != null ? m.sy : world.height(m.x, m.z)), m.z + Math.cos(m.look) * 1.2, 0.3, 1.5);
    sound.plop?.(0.8);
    toast(`Back it goes. ${fishing().total} caught all told.`, 2);
  }

  // A hatch, maybe: how likely by the water, month and hour (fishing.js hatchOdds); the first roll when you get there.
  function rollHatch(first = false) {
    if (m.hatch || m.ice) return;
    const { odds, hatch } = F.hatchOdds(m.kind, month(), hour());
    if (!hatch || rnd() >= (first ? odds : odds * 0.5)) return;
    m.hatch = { name: hatch.name, look: hatch.look, h: first ? 0.8 : 0, t: 150 + rnd() * 150 };
    bugs.material.color.setHex(hatch.look);
    if (!first) say(`A hatch is coming off: ${hatch.name}. Watch for rises, and cast a dry fly to them.`, 3.5, '#fde68a');
  }

  // ---- Every frame ----
  function frame(dt, aim) {
    if (!m) return;
    const fs = fishing(), R = F.RODS[fs.rod], L = lureId ? F.LURES[lureId] : null;
    const edge = k => { const on = !!aim[k], was = m.was[k]; m.was[k] = on; return on && !was; };
    const pressA = edge('a'), pressStyle = edge('style'), pressB = edge('b');
    const tiltNow = aim.tilt || 0, tilt = tiltNow && tiltNow !== m.was.tilt ? tiltNow : 0; m.was.tilt = tiltNow;
    m.t += dt; m.saidT -= dt; m.spooked = Math.max(0, m.spooked - dt / 8); m.clock = (m.clock ?? 0) + dt;
    rumbleOn = !!aim.pad;
    // A hatch: rolled for now and then, building over twenty seconds, fading at the end.
    if (!m.ice) {
      if ((m.hatchRoll += dt) > 90) { m.hatchRoll = 0; rollHatch(); }
      if (m.hatch) {
        m.hatch.t -= dt;
        m.hatch.h = Math.max(0, Math.min(1, m.hatch.h + dt / 20, m.hatch.t / 20));
        if (m.hatch.t <= 0) { m.hatch = null; if (m.phase !== 'fight') say('The hatch is over.', 2); }
      }
    }
    // The drag, in a fight: ▲ tighter, ▼ lighter (the stick, the d-pad, W S).
    const yNow = Math.abs(aim.y || 0) > 0.6 ? Math.sign(aim.y) : 0, yEdge = yNow && yNow !== m.was.y ? yNow : 0; m.was.y = yNow;
    if (yEdge && (m.phase === 'fight' || m.phase === 'weeded')) {
      if (R.kind === 'tenkara') say('A tenkara rod has no reel, and no drag: only the rod\'s bend.', 2);
      else {
        const i = Math.max(0, Math.min(F.DRAGS.length - 1, F.DRAGS.indexOf(dragOf()) + yEdge));
        fs.drag = F.DRAGS[i]; if (m.fight) m.fight.dragAt = fs.drag;
        say(`Drag ${Math.round(fs.drag * 100)}%: ${fs.drag >= 0.8 ? 'tight. It turns them, but a head shake can part the line' : fs.drag <= 0.5 ? 'light. Safe, but it takes line, and they reach the weeds' : 'middling'}`, 2.2, '#93c5fd');
      }
    }
    const held = !!aim.held, heldEdge = held && !m.was.held; m.was.held = held;
    let tension = 0, bendTo = 0, raise = 0.5, lean = 0;

    if (m.phase === 'drill') {
      // A hand auger: hold to turn it. About three seconds through the ice.
      if (held) {
        m.drill += dt / 3.2; raise = -0.1; bendTo = 0.1 * Math.sin(m.t * 20);
        m.chip = (m.chip ?? 0) - dt; if (m.chip <= 0) { m.chip = 0.22; sound.tick?.(); }
        if (m.drill >= 1) {
          holes.push({ x: m.hx, z: m.hz }); hole.visible = true; m.phase = 'ready';
          sound.plop?.(0.5);
          say(`Through ${US.inches(m.thick)} inches of ice. ${US.feet(m.depth)} down to the bottom.`, 2.8, '#86efac');
        }
      }
      return draw(dt, aim, 0, bendTo, raise, 0);
    }
    if (m.phase === 'ready' && m.ice) {
      if (tilt && owned().length > 1) { const list = owned(); fs.rod = list[(list.indexOf(fs.rod) + (tilt > 0 ? 1 : list.length - 1)) % list.length]; wear(); say(`${F.RODS[fs.rod].name}: ${F.RODS[fs.rod].note}`, 3); }
      if (pressB) { const list = luresFor(fs.rod); if (list.length > 1) { fs.lure = list[(list.indexOf(fs.lure) + 1) % list.length]; wear(); say(`${F.LURES[fs.lure].name} (${fs.lures[fs.lure]}): ${F.LURES[fs.lure].note}`, 3.5); } else say(list.length ? 'That is the only one that goes on this rod.' : 'Nothing for this rod.', 2); }
      if (pressA && lureId) {      // down the hole: bait goes on a tip-up beside it, anything else is jigged on the rod
        const bait = F.LURES[lureId].bait;
        m.phase = 'fish'; m.t = 0; m.sink = 0; m.twitched = 9; m.settled = 0; m.v = 0; m.out = m.depth + 1; m.tip = bait;
        m.lp = new THREE.Vector3(m.hx, m.wy - 0.4, m.hz);
        sound.plop?.(0.3);
        if (bait) { tipUp.position.set(m.hx + 0.35, m.wy, m.hz); tipUp.rotation.y = m.yaw; tipUp.visible = true; flag.rotation.z = 0; say('Tip-up set. Watch for the flag.', 2); }
        else say('Down to the bottom. Lift it and let it flutter.', 2);
      }
      return draw(dt, aim, 0, 0, 0.3, 0);
    }
    if ((m.phase === 'fish' || m.phase === 'take') && m.ice) {
      // Through the ice: the jig hangs under the rod tip; □ lifts it and it flutters back down. Bait sits under the tip-up.
      m.sink = Math.min(1, m.sink + dt / 2);
      if (!m.tip && m.phase === 'fish' && pressStyle) { m.twitched = 0; m.hop = 0.3; }
      if (m.hop > 0) { m.hop -= dt; raise = 0.9; }
      m.v = m.hop > 0 ? 0.6 : 0; m.twitched += dt; m.settled = m.v < 0.12 ? m.settled + dt : 0;
      if (held && m.phase === 'fish') { m.reelUp = (m.reelUp ?? 0) + dt; if (m.reelUp > 1) { m.reelUp = 0; tipUp.visible = false; toReady(); say('Reeled up.', 1); return draw(dt, aim, 0, 0, 0.3, 0); } } else m.reelUp = 0;
      if (m.phase === 'fish') {
        if (m.sink > 0.5) { const list = bite(), rate = list.reduce((s, [, r]) => s + r, 0); if (rate > 0 && rnd() < 1 - Math.exp(-rate * dt)) startTake(list); }
      } else {
        const T = m.take, t = m.t;
        while (m.nib < T.nibbles.length && t >= T.nibbles[m.nib]) { m.nib++; m.dip = 0.15; sound.tick?.(); }
        if (T.under && t >= T.under && !m.under) { m.under = true; sound.rise?.(); }
        if (pressStyle && t >= T.window[0]) hookUp(false);   // before the prompt a press does nothing
        else if (t > T.window[1]) {
          if (rnd() < T.self) hookUp(true);
          else { say(m.tip ? 'The flag\'s up but it dropped the bait.' : 'It let go.', 1.8); m.phase = 'fish'; m.under = false; flag.rotation.z = 0; }
        }
        if (m.knock > 0) { m.knock -= dt; bendTo = 0.5 * Math.sin(m.knock * 50); }
      }
      // The flag: a twitch on each nibble, then up.
      flag.rotation.z = m.under ? Math.max(-1.45, flag.rotation.z - dt * 12) : m.dip > 0 ? -0.15 : 0;
      if (m.dip > 0) m.dip -= dt;
      return draw(dt, aim, 0.1, bendTo, m.tip ? 0.3 : raise, 0);
    }
    if (m.phase === 'ready') {
      m.yaw -= aim.x * dt * 0.9;
      m.look = m.yaw;
      if (tilt && owned().length > 1) { const list = owned(); fs.rod = list[(list.indexOf(fs.rod) + (tilt > 0 ? 1 : list.length - 1)) % list.length]; wear(); say(`${F.RODS[fs.rod].name}: ${F.RODS[fs.rod].note}`, 3); }
      if (pressB) { const list = luresFor(fs.rod); if (list.length > 1) { fs.lure = list[(list.indexOf(fs.lure) + 1) % list.length]; wear(); say(`${F.LURES[fs.lure].name} (${fs.lures[fs.lure]}): ${F.LURES[fs.lure].note}`, 3.5); } else say(list.length ? 'That is the only one that goes on this rod.' : 'Nothing for this rod.', 2); }
      if (heldEdge && L) { m.phase = 'load'; m.charge = 0; m.flyLen = R.kind === 'tenkara' ? R.reach : 4; m.stroke = 0; }
    } else if (m.phase === 'load') {
      m.yaw -= aim.x * dt * 0.9; m.look = m.yaw;
      if (R.kind === 'fly') {
        // False casting: one stroke a second, back then forward; each forward stroke shoots more line.
        const was = m.stroke % 1;
        m.stroke += dt / 1.0;
        if (m.stroke % 1 < was) { m.flyLen = Math.min(R.reach, m.flyLen + 3.2); sound.whoosh?.(); }
        m.charge = Math.min(1, m.flyLen / R.reach);
        raise = 0.5 + 0.9 * Math.sin((m.stroke % 1) * Math.PI * 2);
        if (!held) { const fwd = (m.stroke % 1) >= 0.5; cast(fwd ? m.flyLen : m.flyLen * 0.5, !fwd); }
      } else {
        m.charge = Math.min(1, m.charge + dt / 0.9);
        raise = 0.5 + 1.1 * m.charge;               // the rod goes back over the shoulder
        if (!held) cast(castReach());
      }
    } else if (m.phase === 'fly') {
      const k = Math.min(1, m.t / m.flight), to = m.to, ty = wet(to.x, to.z) ? (pieceAt(to.x, to.z)?.y ?? world.height(to.x, to.z)) : world.height(to.x, to.z);
      m.lp = new THREE.Vector3(m.from.x + (to.x - m.from.x) * k, m.from.y + (ty - m.from.y) * k + Math.sin(k * Math.PI) * (2 + m.out * 0.12), m.from.z + (to.z - m.from.z) * k);
      raise = 0.5 - 0.3 * Math.sin(k * Math.PI);
      if (k >= 1) splashDown();
    } else if (m.phase === 'bank') {
      if (m.t > 1.2) toReady();
    } else if (m.phase === 'fish' || m.phase === 'take') {
      // The lure in the water: reeled, stripped, drifted or left.
      const flow = m.piece.flow ? F.WATER[m.piece.body.kind].flow : 0, toMe = new THREE.Vector3(m.x - m.lp.x, 0, m.z - m.lp.z), dist = toMe.length();
      toMe.normalize();
      let vx = 0, vz = 0;
      if (flow) { vx += m.piece.flow[0] * flow; vz += m.piece.flow[1] * flow; }
      const strip = L.how === 'strip' || L.how === 'drift';
      if (m.phase === 'fish') {
        if (strip) { if (pressA) { m.pull = 0.25; } }
        if (m.pull > 0) { m.pull -= dt; vx += toMe.x * 1.4; vz += toMe.z * 1.4; m.twitched = 0; }
        if (!strip && held) { vx += toMe.x * R.reel * (L.how === 'still' ? 0.8 : 1); vz += toMe.z * R.reel * (L.how === 'still' ? 0.8 : 1); }
        if (pressStyle) { m.twitched = 0; m.hop = 0.18; if (L.at === 'top') { ring(m.lp.x, m.wy, m.lp.z, 0.08, 0.6); sound.plop?.(0.15); } }
        if (m.hop > 0) { m.hop -= dt; vx += toMe.x * 1.6; vz += toMe.z * 1.6; }
      }
      // A tight line holds the lure: it can't drift farther than the line that is out.
      const nx = m.lp.x + vx * dt, nz = m.lp.z + vz * dt, nd = Math.hypot(nx - m.x, nz - m.z);
      if (nd > m.out) { const k = m.out / nd; vx = (m.x + (nx - m.x) * k - m.lp.x) / dt; vz = (m.z + (nz - m.z) * k - m.lp.z) / dt; }
      m.lp.x += vx * dt; m.lp.z += vz * dt; m.out = Math.min(m.out, Math.hypot(m.lp.x - m.x, m.lp.z - m.z) + 0.05);
      const water = vx - (flow ? m.piece.flow[0] * flow : 0), waterZ = vz - (flow ? m.piece.flow[1] * flow : 0);
      m.v = flow && (L.how === 'drift') ? Math.hypot(vx, vz) : Math.hypot(water, waterZ);
      m.twitched += dt; m.settled = m.v < 0.12 ? m.settled + dt : 0;
      m.bankT -= dt;
      if (m.bankT <= 0) { m.bankT = 0.3; m.bank = fromBank(m.lp.x, m.lp.z); m.depth = F.depthAt(m.piece.body.kind, m.bank); const p = pieceAt(m.lp.x, m.lp.z); if (p) { m.piece = p; m.wy = p.y; } }
      m.sink = Math.min(1, m.sink + dt / (L.at === 'deep' ? 2.5 : 1.2));
      tension = held ? 0.25 : 0.05;
      if (m.phase === 'fish') {
        // Back to the bank: reeled in.
        if (dist < 2.2 || !wet(m.lp.x, m.lp.z)) { toReady(); return draw(dt, aim, 0, 0, 0.5, 0); }
        // Snags: a deep lure dragged through shallow water, anything but a top lure through the weeds.
        const inCover = m.cover && m.v > 0.05 ? F.coverSnag(m.cover, m.lp.x, m.lp.z, lureId) : 0;
        const snag = (L.at === 'deep' && m.depth < 0.9 && m.v > 0.1 ? 0.06 : 0) + (F.WATER[m.piece.body.kind].weedy && L.at !== 'top' && !L.weedless && m.v > 0.1 ? 0.03 : 0) + inCover;
        if (rnd() < snag * dt) {
          const where = inCover ? { pads: ' in the lily pads', weeds: ' in the weeds', log: ' in the branches of that log', rock: ' on a boulder' }[F.coverNear(m.cover, m.lp.x, m.lp.z).patch.kind] : m.depth < 0.9 ? ' on the bottom' : ' in the weeds';
          m.phase = 'snag'; m.snagTries = 0; m.tree = false; buzz(0.4, 0.2, 120); say(`Snagged${where}. □ tugs, ◯ breaks off.`, 3, '#fca5a5');
        }
        else {
          // The fish in front of you come to it (fishing.js stepSchool); ones farther off still take now and then, a third
          // as often. Until it has sunk to where it swims, a lure draws nothing (and a fish already following waits).
          const ready = m.sink > 0.3 || L.at === 'top', list = ready ? bite() : [], rate = list.reduce((s, [, r]) => s + r, 0) * (m.school ? 0.35 : 1);
          const came = m.school && F.stepSchool(m.school, dt, m.lp, ready ? F.keenness(list, m.piece.body.kind) : null, rnd);
          m.schooled = true;
          if (came && ready) { F.restock(m.school, came, rnd); startTake(list, came); }
          else if (rate > 0 && rnd() < 1 - Math.exp(-rate * dt)) startTake(list);
        }
      } else {
        // The take: nibbles on a bobber, then it goes under; a knock on the rod; a rise to a dry fly.
        const T = m.take, t = m.t;
        while (m.nib < T.nibbles.length && t >= T.nibbles[m.nib]) { m.nib++; m.dip = 0.12; ring(m.lp.x, m.wy, m.lp.z, 0.05, 0.4); sound.tick?.(); }
        if (T.under && t >= T.under && !m.under) { m.under = true; ring(m.lp.x, m.wy, m.lp.z, 0.08, 0.8); sound.plop?.(0.3); }
        if (pressStyle && t >= T.window[0]) hookUp(false);   // before the prompt a press does nothing
        else if (t > T.window[1]) {
          if (rnd() < T.self) hookUp(true);
          else {
            say(T.rise ? 'It came up and went down again.' : 'It let go.', 1.8);
            m.phase = 'fish'; m.under = false;
            if (lure && L.at === 'top') lure.visible = true;
          }
        }
        if (m.knock > 0) { m.knock -= dt; bendTo = 0.5 * Math.sin(m.knock * 50); }
      }
      if (m.dip > 0) m.dip -= dt;
    } else if (m.phase === 'snag') {
      tension = 0.7; bendTo = 0.6;
      if (pressStyle) {
        if (rnd() < 0.5) { say('Free!', 1.2, '#86efac'); toReady(); }
        else if (++m.snagTries >= 2 && rnd() < 0.5) { lose(); say('Snap. Lost it.', 2, '#fca5a5'); toReady(); }
        else { m.knock = 0.3; say('Still stuck.', 1); }
      }
    } else if (m.phase === 'fight') {
      const s = m.fight;
      lean = aim.x;
      for (const e of s.step(dt, { reel: held, lean })) {
        if (e.type === 'run' && !m.ice && m.cover?.length) {   // a fish hooked near cover heads back into it
          const [fx, , fz] = fishAt(0), { patch, d } = F.coverNear(m.cover, fx, fz);
          if (patch && patch.kind !== 'rock' && d < 7 && rnd() < 0.65) { const ca = Math.atan2(patch.x - m.x, patch.z - m.z); s.side = ca < m.fishAng ? 1 : -1; m.forCover = patch; }
          else m.forCover = null;
        }
        if (e.type === 'run' && m.fish.lb > 0.75) { sound.drag?.(); if (s.t < 2) say(m.forCover ? { pads: 'It\'s heading for the pads!', weeds: 'It\'s heading for the weeds!', log: 'It\'s heading for the log!' }[m.forCover.kind] : 'It\'s running!', 1.2); }
        if (e.type === 'run') buzz(0.35 + 0.1 * Math.min(4, m.fish.lb), 0.4, 220);
        if (e.type === 'jump') buzz(1, 0.6, 220);
        if (e.type === 'snapped') buzz(1, 1, 260);
        if (e.type === 'jump' && m.ice) say('Head shakes under the ice. Ease off.', 1.2, '#facc15');
        else if (e.type === 'jump') { m.jumpT = 0.8; ring(...fishAt(0), 0.3, 1.6); sound.splash?.(); say('It jumped! Ease off.', 1.2, '#facc15'); }
        if (e.type === 'snapped') { lose(); say('Snap! The line parted.', 2.5, '#fca5a5'); toReady(); return draw(dt, aim, 0, 0, 0.5, 0); }
        if (e.type === 'unhooked') { say(e.why === 'jump' ? 'It threw the hook on the jump.' : 'Slack line: it shook free.', 2.5, '#fca5a5'); toReady(); return draw(dt, aim, 0, 0, 0.5, 0); }
        if (e.type === 'landed') { land(); }
      }
      if (m.phase === 'fight') {
        if ((m.felt = (m.felt ?? 0) - dt) <= 0) { m.felt = 0.12; buzz(s.run > 0 ? s.tension * 0.55 : 0.05, Math.min(0.7, s.tension * 0.35 + (s.giving ? 0.25 : 0)), 140); }
        // Into the cover: a fish that gets into the pads, the weeds or a log's branches while you let it run (no rod leaned
        // against it) wraps the line round them.
        if (!m.ice && m.cover?.length) {
          const [fx, , fz] = fishAt(0), { patch, d } = F.coverNear(m.cover, fx, fz), against = lean * s.side < -0.3;
          if (patch && patch.kind !== 'rock' && d < 0.3 && s.run > 0 && !against) m.bury += dt; else m.bury = Math.max(0, m.bury - dt * 0.5);
          if (m.bury > 0.9) {
            m.phase = 'weeded'; m.bury = 0; m.weedTries = 0; m.weedT = 0; m.weedPatch = patch; buzz(0.8, 0.5, 250);
            say(`${{ pads: 'It\'s buried in the lily pads', weeds: 'It\'s wrapped you in the weeds', log: 'It\'s wrapped round the log' }[patch.kind]}! □ pulls it out, ◯ breaks off.`, 3, '#fca5a5');
          }
        }
      }
      if (m.phase === 'fight') {
        if (m.ice) {
          // Under the ice: the line goes straight down the hole; the fish shows only as it comes up it.
          tension = s.tension; bendTo = Math.min(1.4, s.tension * 1.3); raise = 0.7;
          if (s.giving) { m.zip = (m.zip ?? 0) - dt; if (m.zip <= 0) { m.zip = 0.05; sound.drag?.(); } }
          if (held) { m.crank = (m.crank ?? 0) - dt; if (m.crank <= 0) { m.crank = 0.09; sound.reel?.(); } }
          const up = s.d < 2.4;
          m.lp = new THREE.Vector3(m.hx, m.wy - (up ? 0.05 : 0.6), m.hz);
          fishShown.visible = up;
          fishShown.position.set(m.hx, m.wy + 0.05, m.hz); fishShown.rotation.set(-1.2, m.yaw + Math.sin(m.t * 9) * 0.3, 0, 'YXZ');
          return draw(dt, aim, tension, bendTo, raise, lean);
        }
        // Where the fish is: out along the line, moving off to one side on its runs.
        m.fishAng += (s.run > 0 ? -s.side * 0.07 : -Math.sign(m.fishAng - m.yaw) * 0.02) * dt * (lean * s.side < -0.3 ? 0.4 : 1);
        m.fishAng = m.yaw + Math.max(-0.6, Math.min(0.6, m.fishAng - m.yaw));
        m.look += (m.yaw + (m.fishAng - m.yaw) * 0.6 - m.look) * Math.min(1, dt * 2);
        tension = s.tension; bendTo = Math.min(1.4, s.tension * 1.3); raise = 1.0;
        if (s.giving) { m.zip = (m.zip ?? 0) - dt; if (m.zip <= 0) { m.zip = 0.05; sound.drag?.(); } }
        if (held) { m.crank = (m.crank ?? 0) - dt; if (m.crank <= 0) { m.crank = 0.09; sound.reel?.(); } }
        if (m.jumpT > 0) m.jumpT -= dt;
        const close = s.d < 4.5, [fx, fy, fz] = fishAt(m.jumpT > 0 ? Math.sin((0.8 - m.jumpT) / 0.8 * Math.PI) * (0.4 + m.fish.lb * 0.05) : close ? 0.0 : -0.15);
        m.lp = new THREE.Vector3(fx, fy, fz);
        const under = !close && m.jumpT <= 0 && polarOf(state) > 0;   // through polarized glasses you watch it fight, down in the water
        if (under) { m.lp.y = (m.wy ?? 0) - 0.35; }
        fishShown.visible = m.jumpT > 0 || close || under;   // it shows when it jumps, and thrashing on top once it is close
        fishShown.position.copy(m.lp); fishShown.rotation.set(-0.6 * Math.cos((0.8 - m.jumpT) / 0.8 * Math.PI), m.fishAng + Math.PI / 2 * s.side, s.side * 0.4, 'YXZ');
        if (rnd() < dt * 3) ring(fx, m.wy, fz, 0.1 + m.fish.lb * 0.03, 0.9);
      }
    } else if (m.phase === 'weeded') {
      // In the cover: the line's stuck fast and the fish is somewhere in there. Tug it out (better with a tired fish), or it
      // breaks you off, or after a while works the hook loose by itself.
      const s = m.fight;
      tension = 0.75; bendTo = 0.8 + 0.1 * Math.sin(m.t * 17); raise = 1;
      m.weedT += dt; if (fishShown) fishShown.visible = false;
      if ((m.felt = (m.felt ?? 0) - dt) <= 0) { m.felt = 0.25; buzz(0.15, 0.3, 120); }
      if (rnd() < dt * 2) ring(m.weedPatch.x + (rnd() - 0.5) * 1.5, m.wy, m.weedPatch.z + (rnd() - 0.5) * 1.5, 0.1, 0.8);
      if (pressStyle) {
        if (rnd() < 0.4 + 0.3 * (1 - s.stamina)) {
          m.phase = 'fight'; s.run = 0; s.rest = 1.2; s.stamina = Math.max(0, s.stamina - 0.1); m.fishAng += (m.fishAng - Math.atan2(m.weedPatch.x - m.x, m.weedPatch.z - m.z)) > 0 ? 0.15 : -0.15;
          buzz(0.6, 0.4, 150); say('Out of there! Keep it coming.', 1.6, '#86efac');
        } else if (++m.weedTries >= 3 && rnd() < 0.5) { buzz(1, 1, 250); lose(); say('It broke you off in there.', 2.5, '#fca5a5'); toReady(); }
        else { m.knock = 0.3; buzz(0.5, 0.3, 120); say('Still stuck in there.', 1.2); }
      } else if (m.weedT > 9) { say('Gone: it worked the hook loose in there.', 2.5, '#fca5a5'); if (rnd() < 0.5) lose(); toReady(); }
      if (m.knock > 0) { m.knock -= dt; bendTo = 0.5 * Math.sin(m.knock * 50); }
    } else if (m.phase === 'landed') {
      // Held up in front of you, turning a little in the hand.
      const eye = eyeAt(), f = dirOf(m.look), r = rightOf(m.look);
      const L2 = m.fish.inches * 0.0254, at = eye.clone().addScaledVector(f, 0.42 + L2 * 0.4).addScaledVector(r, 0.02).add(new THREE.Vector3(0, -0.18, 0));
      fishShown.position.copy(at);
      fishShown.rotation.set(0.1 * Math.sin(m.t * 1.4), m.look + Math.PI / 2 + 0.25 * Math.sin(m.t * 0.7), 0.15, 'YXZ');
      m.lp = at.clone();
      raise = -0.2;
      if (m.t > 0.6 && pressB && keep()) toReady();
      else if (m.t > 0.6 && (pressA || pressStyle)) { release(); toReady(); }
    }
    return draw(dt, aim, tension, bendTo, raise, lean);
  }
  const fishAt = (up) => { const d = m.fight.d; return [m.x + Math.sin(m.fishAng) * d, (m.wy ?? 0) + up, m.z + Math.cos(m.fishAng) * d]; };

  // Your hands: on the rod, or holding up the fish you landed (the rod tucked away then).
  function drawHands(dt, aim) {
    const color = CLOTH[state.kit?.hands]?.color ?? SKIN[state.look?.skin ?? 2] ?? SKIN[2];
    if (!hands || handsColor !== color) {
      if (hands) hands.removeFromParent();
      hands = new THREE.Group(); hands.add(handMesh(color), handMesh(color)); handsColor = color; scene.add(hands);
    }
    const [rh, lh] = hands.children, R = F.RODS[fishing().rod], look = ROD_LOOK[fishing().rod][2];
    rod.root.visible = m.phase !== 'landed';
    if (m.phase === 'landed' && fishShown) {
      // One hand under the belly behind the head, the other round the tail: held out flat to look at.
      const L = m.fish.inches * 0.0254;
      fishShown.updateMatrixWorld(true);
      rh.position.copy(fishShown.localToWorld(new THREE.Vector3(0, -L * 0.1, L * 0.12)));
      lh.position.copy(fishShown.localToWorld(new THREE.Vector3(0, -L * 0.02, -L * 0.3)));
      for (const h of [rh, lh]) h.rotation.set(-0.5, m.look, 0, 'YXZ');
      return;
    }
    // Right hand round the grip; the left on the reel's handle, turning while you reel, or holding the fly line (back on a strip),
    // or a tenkara rod's grip lower down.
    rh.position.copy(rod.root.localToWorld(new THREE.Vector3(0, -0.012, 0.02)));
    rh.quaternion.copy(rod.root.quaternion);
    const reeling = !!aim.held && ['fish', 'take', 'fight'].includes(m.phase) && R.kind !== 'tenkara' && !(R.kind === 'fly' && m.phase !== 'fight');
    m.crankA = (m.crankA ?? 0) + (reeling ? dt * 9 : 0);
    let at;
    if (R.kind === 'tenkara') at = new THREE.Vector3(0, -0.012, -0.12);
    else if (R.kind === 'fly' && m.phase !== 'fight') at = new THREE.Vector3(0.06, -0.2, -0.08 - (m.pull > 0 ? 0.18 : 0));
    else if (look === 'spincast') at = new THREE.Vector3(0.07 + 0.025 * Math.cos(m.crankA), 0.03 + 0.025 * Math.sin(m.crankA), 0.12);
    else if (look === 'fly') at = new THREE.Vector3(0.05, -0.045 + 0.03 * Math.sin(m.crankA), -0.12 + 0.03 * Math.cos(m.crankA));
    else at = new THREE.Vector3(0.06, -0.07 + 0.03 * Math.sin(m.crankA), 0.07 + 0.03 * Math.cos(m.crankA));
    lh.position.copy(rod.root.localToWorld(at));
    lh.quaternion.copy(rod.root.quaternion);
  }
  // The water's life: a hatch's bugs dancing over it and fish rising to them, and a fish let go swimming off.
  function drawWater(dt) {
    const wy = m.wy ?? m.sy;
    const h = m.hatch?.h ?? 0;
    bugs.visible = h > 0.02 && wy != null;
    if (bugs.visible) {
      const pos = bugGeo.attributes.position.array;
      for (let i = 0; i < BUGS; i++) {
        const b = bugAt[i];
        if (!b.on || Math.hypot(b.x - m.x, b.z - m.z) > 22) {      // a new bug over the water somewhere in front of you
          const a = m.yaw + (rnd() - 0.5) * 1.6, d = 2.5 + rnd() * 16; b.x = m.x + Math.sin(a) * d; b.z = m.z + Math.cos(a) * d; b.y = 0.15 + rnd() * 1.4; b.on = wet(b.x, b.z);
        }
        b.ph += dt * (3 + (i % 5)); b.x += Math.sin(b.ph * 0.7 + i) * dt * 0.4; b.z += Math.cos(b.ph * 0.5 + i) * dt * 0.4;
        pos[i * 3] = b.x; pos[i * 3 + 1] = wy + b.y + Math.sin(b.ph) * 0.15 * (i < BUGS * h ? 1 : 0) + (i < BUGS * h ? 0 : -9); pos[i * 3 + 2] = b.z;
      }
      bugGeo.attributes.position.needsUpdate = true;
      // Rises: the fish that look up come up for the bugs.
      if (m.school) for (const f of m.school.fish) if (F.FISH[f.id].top >= 0.55 && f.mode !== 'follow' && rnd() < dt * 0.22 * h) {
        f.rose = m.clock; ring(f.x, wy, f.z, 0.06, 0.9); if (Math.hypot(f.x - m.x, f.z - m.z) < 14) sound.plop?.(0.06);
      }
    }
    if (loose) {
      const L = loose, t = (L.t += dt), g = L.g;
      if (t < 0.35) { const k = t / 0.35; g.position.lerpVectors(L.from, new THREE.Vector3(L.from.x + Math.sin(L.h) * 0.4, L.wy - 0.05, L.from.z + Math.cos(L.h) * 0.4), k); g.rotation.set(0.6 * k, L.h + Math.PI / 2 * (1 - k), 0, 'YXZ'); }
      else { const sp = 1.2 + t; g.position.x += Math.sin(L.h) * sp * dt; g.position.z += Math.cos(L.h) * sp * dt; g.position.y = Math.max(L.wy - 0.6, g.position.y - dt * 0.35); g.rotation.set(0.1, L.h + Math.sin(t * 18) * 0.25, 0, 'YXZ'); }
      if (t > 2.2) { g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); loose = null; }
    }
  }

  // ---- Drawing: the camera at your eyes, the rod in your hands, the line from its tip, rings, HUD. ----
  function draw(dt, aim, tension, bendTo, raise, lean) {
    const fs = fishing(), R = F.RODS[fs.rod], eye = eyeAt();
    // The school: cruising when no lure is fished (frame() stepped it if one was), drawn under the water when polarized
    // glasses cut the glare; a fish that is following comes up toward the lure.
    if (m.school) {
      if (!m.schooled) F.stepSchool(m.school, dt, null, {}, rnd);
      m.schooled = false;
      const see = polarOf(state) > 0, wy = m.wy ?? m.sy;
      for (const f of seen.keys()) if (!see || !m.school.fish.includes(f)) unsee(f);
      if (see) for (const f of m.school.fish) {
        let g = seen.get(f);
        if (!g) { g = fishMesh(f.id, f.inches); g.scale.setScalar(1.4); g.traverse(o => { o.castShadow = false; }); scene.add(g); seen.set(f, g); }   // drawn a little big, to read through the water
        const floor = world.height(f.x, f.z) + 0.04 * f.inches * 0.0254 * 10;   // the drawn bed is shallower than the fishing's depth: keep above it
        g.position.set(f.x, Math.max(Math.min(floor, wy - 0.08), wy - f.down), f.z);
        g.rotation.set(0, f.h, Math.sin(m.t * 6 + f.x) * 0.05);
      }
    }
    // The view: looking where the rod points, down at the water; a fish held up pulls the eyes down to it.
    const lookPitch = m.phase === 'landed' ? -0.32 : m.phase === 'fight' ? Math.max(-0.5, Math.atan2((m.lp?.y ?? eye.y) - eye.y, Math.max(1, m.fight.d)) * 0.7 - 0.05) : m.pitch + Math.max(-0.3, Math.min(0.3, (aim.y || 0) * 0.3));
    m.cp = (m.cp ?? lookPitch) + (lookPitch - (m.cp ?? lookPitch)) * Math.min(1, dt * 4);
    const L = new THREE.Vector3(Math.sin(m.look) * Math.cos(m.cp), Math.sin(m.cp), Math.cos(m.look) * Math.cos(m.cp));
    camera.position.copy(eye); camera.lookAt(eye.clone().add(L));
    if (camera.fov !== 62) { camera.fov = 62; camera.updateProjectionMatrix(); }
    // The rod: from your right hand, pointing out over the water, raised as asked, bent by the line.
    m.raise = (m.raise ?? raise) + (raise - (m.raise ?? raise)) * Math.min(1, dt * (m.phase === 'load' ? 14 : 6));
    m.lean = (m.lean ?? 0) + (lean * 0.5 - (m.lean ?? 0)) * Math.min(1, dt * 5);
    m.bend += (bendTo - m.bend) * Math.min(1, dt * 8);
    const r = rightOf(m.look), hand = eye.clone().addScaledVector(r, -0.3).add(new THREE.Vector3(0, -0.5, 0)).addScaledVector(dirOf(m.look), 0.55);   // rightOf is screen left here (three.js looks down -z)
    rod.root.position.copy(hand);
    rod.root.rotation.set(-(0.35 + m.raise * 0.55), m.look - m.lean, m.lean * 0.6, 'YXZ');   // lean + is the rod to the right
    for (const j of rod.joints) j.rotation.x = m.bend * 0.09 + (m.raise > 1 ? 0.02 : 0);
    rod.root.updateMatrixWorld(true);
    const tip = rod.end.getWorldPosition(new THREE.Vector3());
    drawHands(dt, aim);
    drawWater(dt);
    // The lure: in the air, on the water (a bobber, a dry fly, a popper sit on top; the rest are under), or out of sight.
    const Lr = lureId && F.LURES[lureId];
    if (lure) {
      const show = !m.ice && ['fly', 'fish', 'take', 'snag', 'bank'].includes(m.phase) && m.lp;
      lure.visible = !!show && (m.phase === 'fly' || m.phase === 'bank' || m.tree || Lr.at === 'top' || Lr.bait) && !(m.phase === 'take' && (m.take?.rise || (m.under && Lr.bait)));
      if (show) {
        lure.position.copy(m.lp);
        if (m.phase !== 'fly' && m.phase !== 'bank' && !m.tree) lure.position.y = m.wy + (Lr.bait ? 0.02 - (m.dip > 0 ? 0.04 : 0) : 0.005);
        lure.rotation.y = Math.atan2(m.x - m.lp.x, m.z - m.lp.z);
      }
    }
    // The line: from the tip to the lure (or fish), sagging when slack. In the load, a fly line rolls out behind and in front.
    const pos = lineGeo.attributes.position.array;
    let end = m.lp && ['fly', 'fish', 'take', 'snag', 'fight', 'bank', 'weeded'].includes(m.phase) ? m.lp.clone() : null;
    if (m.ice && end && m.tip && m.phase !== 'fight') end = null;   // the bait's line is on the tip-up, not the rod
    if (end && !m.ice && ['fish', 'take', 'fight'].includes(m.phase) && !(Lr?.at === 'top' || Lr?.bait) && m.phase !== 'fight') end.y = (m.wy ?? end.y) - 0.15 * (m.sink ?? 1);
    if (!end) {
      const fly = R.kind !== 'spin' && m.phase === 'load', back = fly ? Math.cos((m.stroke % 1) * Math.PI * 2) : 0;
      end = tip.clone().add(fly ? dirOf(m.look).multiplyScalar(-back * m.flyLen * 0.6).add(new THREE.Vector3(0, 0.3 + 0.2 * Math.abs(back), 0)) : new THREE.Vector3(0, -0.35, 0));
    }
    const sag = Math.max(0, 1 - tension * 1.6) * Math.min(1.5, tip.distanceTo(end) * 0.08) * (m.phase === 'fly' ? 0.2 : 1);
    for (let i = 0; i < LINE_N; i++) {
      const k = i / (LINE_N - 1), p = tip.clone().lerp(end, k);
      p.y -= Math.sin(k * Math.PI) * sag;
      if (m.wy != null && !m.ice && k > 0.3 && p.y < m.wy && m.phase !== 'fly') p.y = m.wy + 0.004;   // slack line lies on the water
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
    }
    lineGeo.attributes.position.needsUpdate = true;
    // Where a cast will land, while loading.
    target.visible = !m.ice && (m.phase === 'load' || m.phase === 'ready');
    if (target.visible) {
      const d = m.phase === 'load' ? castReach() : R.kind === 'fly' ? 4 : R.reach * 0.3, tx = m.x + Math.sin(m.yaw) * d, tz = m.z + Math.cos(m.yaw) * d;
      const p = pieceAt(tx, tz);
      target.position.set(tx, (p ? p.y : world.height(tx, tz)) + 0.03, tz);
      target.material.color.setHex(p ? 0xfacc15 : 0xf87171);
      target.material.opacity = m.phase === 'load' ? 0.75 : 0.25;
    }
    // Rings on the water: from the lure, a fish, and the odd rise at dawn and dusk.
    for (const g of rings) if (g.visible) {
      const u = g.userData; u.t += dt / 1.6;
      g.scale.setScalar(u.size + u.t * u.grow); g.material.opacity = Math.max(0, 0.6 * (1 - u.t));
      if (u.t >= 1) g.visible = false;
    }
    const h = hour(), evening = Math.exp(-((h - 19.5) ** 2) / 2) + Math.exp(-((h - 6.5) ** 2) / 2);
    if (!m.ice && rnd() < dt * (0.06 + 0.5 * evening) && m.piece) {
      const a = m.look + (rnd() - 0.5) * 1.4, d = 4 + rnd() * 22, x = m.x + Math.sin(a) * d, z = m.z + Math.cos(a) * d, p = pieceAt(x, z);
      if (p) ring(x, p.y, z, 0.05, 0.7);
    }
    // The meter: cast power while loading, line tension while fishing or fighting.
    const showMeter = m.phase === 'load' || m.phase === 'fight' || m.phase === 'drill' || m.phase === 'weeded';
    meter.style.display = showMeter ? 'block' : 'none';
    if (m.phase === 'drill') {
      meterFill.style.height = `${Math.round(Math.min(1, m.drill) * 100)}%`; meterFill.style.background = '#93c5fd'; meterMark.style.display = 'none';
      meterLabel.textContent = `${US.inches(Math.min(1, m.drill) * m.thick)} of ${US.inches(m.thick)} inches`;
    } else if (m.phase === 'load') {
      const d = castReach();
      meterFill.style.height = `${Math.round(m.charge * 100)}%`; meterFill.style.background = '#facc15'; meterMark.style.display = 'none';
      meterLabel.textContent = R.kind === 'fly' ? `${US.feet(d)} of line${(m.stroke % 1) >= 0.5 ? ' · forward: let go' : ' · back cast'}` : US.feet(d);
    } else if (m.phase === 'fight' || m.phase === 'weeded') {
      const t = Math.min(1.1, tension);
      meterFill.style.height = `${Math.round(t / 1.1 * 100)}%`;
      meterFill.style.background = t > 0.92 ? '#ef4444' : t > 0.7 ? '#f59e0b' : '#22c55e';
      meterMark.style.display = R.kind === 'tenkara' ? 'none' : 'block'; meterMark.style.bottom = `${m.fight.dragAt / 1.1 * 100}%`;
      meterLabel.textContent = `${m.fight.giving ? 'drag singing · ' : ''}${US.feet(m.fight.d)} out${R.kind === 'tenkara' ? '' : ` · drag ${Math.round(m.fight.dragAt * 100)}%`}`;
    }
    // Words: the cue in the middle, and the panel with what is in hand, where, and how it is going.
    const pad = aim.pad;
    let c = '';
    const canSet = m.phase === 'take' && m.t >= m.take.window[0];
    hookCue.style.display = canSet ? 'block' : 'none';
    if (canSet) {
      const key = pad ? '□' : document.body.classList.contains('touching') ? 'Set' : 'R';
      if (hookCue.dataset.key !== key) { hookCue.dataset.key = hookKey.textContent = key; hookKey.style.fontSize = key.length > 1 ? '34px' : '50px'; }
      hookKey.style.transform = `scale(${1 + 0.08 * Math.sin(m.t * 12)})`;
    }
    else if (m.saidT > 0) c = m.said;
    else if (m.phase === 'take') { c = 'A nibble…'; cue.style.color = '#fff'; }
    else if (m.phase === 'fight') { c = m.fight.run > 0 && m.fight.tension > 0.45 ? (m.fight.giving ? 'Running: ease off' : 'Running') : ''; cue.style.color = '#fff'; }
    cue.textContent = c;
    const out = m.ice ? ` · on the ice, ${US.feet(m.depth)} deep` : m.phase === 'fish' || m.phase === 'take' ? ` · ${US.feet(Math.hypot(m.lp.x - m.x, m.lp.z - m.z))} out, ${US.feet(m.depth)} deep` : '';
    const caught = Object.keys(fs.caught).length;
    panel.textContent = [`Fishing ${m.piece?.body.name || `a ${F.WATER[m.kind].name}`} · ${R.name}${Lr ? ` · ${Lr.name}${Lr.bait || fs.lures[lureId] < 10 ? ` (${fs.lures[lureId]})` : ''}` : ' · nothing tied on'}${out}`,
      m.phase === 'fight' ? `${F.FISH[m.fish.id] && m.fish.lb > 3 ? 'A big one' : 'A fish'} on · line ${Math.round(Math.min(1.2, tension) * 100)}% of what it holds`
        : `${fs.total} caught · ${caught}/${Object.keys(F.FISH).length} kinds${LUNKER ? ` · ${LUNKER.name} lives in ${LUNKER.body}` : ''}`].join('\n');
  }

  // What the controls are just now, for the line along the bottom.
  function help(pad) {
    if (!m) return '';
    const R = F.RODS[fishing().rod], Lr = lureId && F.LURES[lureId], k = pad ? { a: '✕', s: '□', t: '△', lr: 'L1 R1', o: '◯', st: 'Stick' } : document.body.classList.contains('touching') ? { a: 'Cast', s: 'Set', t: 'Lure', lr: 'Rod ◀ ▶', o: 'Menu', st: 'Stick' } : { a: 'Space', s: 'R', t: '2', lr: 'Q E', o: 'Esc', st: 'A D' };
    if (m.phase === 'drill') return `Hold ${k.a} to drill · ${k.o} pack up`;
    if (m.ice && m.phase === 'ready') return `${k.a} ${Lr?.bait ? 'sets a tip-up' : 'drops it down the hole'} · ${k.t} lure · ${k.lr} rod · ${k.o} pack up`;
    if (m.ice && (m.phase === 'fish' || m.phase === 'take')) return Lr.bait ? `Watch the flag: ${k.s} when the button comes up · hold ${k.a} to pull it up` : `${k.s} lifts it, then let it flutter · ${k.s} sets the hook on a knock · hold ${k.a} to reel up`;
    if (m.phase === 'ready') return `${k.st} aim · hold ${k.a} to ${R.kind === 'fly' ? 'false-cast, let go on the forward stroke' : 'load the rod, let go to cast'} · ${k.t} lure · ${k.lr} rod · ${k.o} pack up`;
    if (m.phase === 'load') return R.kind === 'fly' ? `Let go of ${k.a} on the forward stroke · each stroke shoots more line` : `Let go of ${k.a} to cast · the gold ring is where it lands`;
    if (m.phase === 'fish' || m.phase === 'take') return Lr.how === 'strip' ? `Tap ${k.a} to strip it in · ${k.s} sets the hook · ${k.o} reel in`
      : Lr.how === 'drift' ? `Let it drift · tap ${k.a} to strip line · ${k.s} sets the hook when it's taken · ${k.o} reel in`
      : Lr.bait ? `Watch the bobber: ${k.s} when the button comes up · hold ${k.a} to reel in`
      : `Hold ${k.a} to reel${Lr.how === 'twitch' ? `, ${k.s} to twitch it` : ''} · ${k.s} sets the hook on a hit · ${k.o} reel in`;
    if (m.phase === 'fight') return `Hold ${k.a} to reel while it rests · let go when it runs · ${k.st} leans the rod against the run, away from cover · let go of ${k.a} on a jump${R.kind === 'tenkara' ? '' : ` · ${pad ? 'D-pad ▲ ▼' : 'W S'} drag`}`;
    if (m.phase === 'weeded') return `${k.s} pulls it out of the cover · ${k.o} breaks off`;
    if (m.phase === 'snag') return `${k.s} tugs · ${k.o} breaks it off`;
    if (m.phase === 'landed') return `${k.a} lets it go · ${k.t} keeps it to cook over a fire`;
    return '';
  }

  // The start card's words for here, if a rod and water are both to hand.
  let near = { x: NaN, z: NaN, spot: null };
  function offer(x, z, yaw) {
    if (!fishing().rods.length) return null;
    if (!(Math.hypot(near.x - x, near.z - z) <= 0.4)) near = { x, z, spot: F.iceAt(x, z) ?? bankNear(x, z) };   // looked for again only once the bike moves
    const spot = near.spot;
    if (!spot) return null;
    const fs = fishing(), R = F.RODS[fs.rod] ?? F.RODS[F.START_ROD];
    if (spot.ice) spot.yaw = yaw ?? 0;
    if (spot.ice && spot.depth < 0.7) return null;                         // the edge: thin ice over a few inches of water
    return { spot, where: `${spot.ice ? 'on the ice of ' : ''}${spot.body.name || `a ${F.WATER[spot.body.kind].name}`}`, note: `${R.name}${fs.lure ? ` · ${F.LURES[fs.lure].name}` : ''} · ${fs.total} caught so far` };
  }
  return { start, stop, back, frame, help, offer, busy: () => !!m, get phase() { return m?.phase; }, get now() { return m; } };   // now: the outing, for poking at from the console
}
