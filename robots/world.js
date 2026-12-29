// What there is to do besides the mixers: animals the robots have locked up, rings to race through, mushrooms to bounce on. Each stands on a spot that was free already, so nothing had to move for it.
import * as THREE from 'three';
import * as I from './isle.js';
import { painted as P, merged } from './scenery.js';

const { clamp } = I, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), basic = (color, more) => new THREE.MeshBasicMaterial({ color, ...more });
// The nearest place to (x, z) that is level and clear for r metres round.
function clear(x, z, r) {
  const y = I.groundAt(x, z, 200); if (y === I.NONE || I.inPond(x, z) || I.toTrack(x, z)[0] < 3 + r * 0.4) return null;
  for (let a = 0; a < TAU; a += 0.52) for (const k of [r * 0.5, r]) if (Math.abs(I.groundAt(x + Math.cos(a) * k, z + Math.sin(a) * k, y + 1, 1) - y) > 0.4 + 0.2 * r) return null;
  return I.solids.some(s => s.k !== 'isle' && s.y1 > y + 0.2 && s.y0 < y + 5 && Math.hypot(s.x - x, s.z - z) < r + s.reach) ? null : y;
}
export function spot(x, z, r) { for (let d = 0; d < 40; d += 1.5) for (let a = 0; a < TAU; a += 0.4) { const X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, y = clear(X, Z, r); if (y !== null) return { x: X, z: Z, y }; } return null; }

export const SHROOMS = [[22, 106], [51, 110], [-10, 32], [-80, 34], [-56, -10], [64, 84], [-30, 66], [100, 56], [-112, -8], [62, -44], [122, -20], [-22, 112], [-66, 106], [132, 50], [-104, 84], [-20, -60]].map(([x, z]) => spot(x, z, 1.6)).filter(Boolean);
export const CAMPS = [
  { id: 'a', x: -58, z: 130, who: 'sheep', name: 'Biscuit the sheep', guards: ['paver', 'paver', 'hopper'] },
  { id: 'b', x: -120, z: 60, who: 'goat', name: 'Gravy the goat', guards: ['paver', 'flagger', 'buzzer', 'buzzer'] },
  { id: 'c', x: -105, z: -29, who: 'cow', name: 'Marigold the cow', guards: ['flagger', 'flagger', 'hopper', 'buzzer'] },
  { id: 'd', x: 140, z: -60, who: 'pig', name: 'Turnip the pig', guards: ['hopper', 'hopper', 'hopper', 'buzzer'] },
  { id: 'e', x: -46, z: -98, who: 'goat', name: 'Pebble the goat', guards: ['flagger', 'flagger', 'buzzer', 'buzzer'] },
  { id: 'f', x: 222, z: 36, who: 'sheep', name: 'Button the sheep', guards: ['hopper', 'hopper', 'flagger', 'buzzer', 'buzzer'] },
  { id: 'g', x: 98, z: -196, who: 'cow', name: 'Duchess the cow', guards: ['flagger', 'flagger', 'hopper', 'buzzer', 'buzzer'] },
].map(c => ({ ...c, ...spot(c.x, c.z, 3) }));
for (const c of CAMPS) c.solid = I.addSolid({ k: 'cyl', x: c.x, z: c.z, r: 1.5, y0: c.y - 1, y1: c.y + 2.5 });
const over = (x, z, up = 2) => [x, I.groundAt(x, z, 200) + up, z];
export const RUNS = [
  { id: 'horse', name: 'Horse run', r: 3, par: 18, at: [over(8, 92), over(-2, 76), over(-18, 56), over(-30, 36, 3.6), over(-38, 18), over(-38, 0), over(-35, -19, 3.6), over(-10, -34), over(16, -25), over(40, -14, 3.6), over(64, -21), over(86, -28)] },
  { id: 'wings', name: 'Wing run', r: 4.2, par: 11, at: [[-20, 44, 84], [-50, 38, 80], [-80, 32.5, 75], [-108, 27, 66], [-132, 21.5, 52], [-150, 16.5, 32], [-158, 13, 8]] },
  { id: 'skiff', name: 'Skiff run', r: 4.6, par: 42, at: [[-24, 15, 146], [-90, 12, 172], [-160, 8, 140], [-206, 4, 92], [-212, 6, 40], [-196, 12, 2], [-192, 22, -60], [-160, 38, -120], [-100, 54, -160], [-36, 66, -178], [36, 72, -190], [98, 80, -196], [150, 68, -140], [180, 54, -70], [196, 42, -10], [186, 28, 60], [140, 18, 120], [70, 14, 150], [14, 13, 152]] },
];

const FUR = { sheep: [0xfff4e0, 0x4a3b38], goat: [0xc9966b, 0xf4e3c0], cow: [0xfff1e2, 0x9a5a3a], pig: [0xf3a9a2, 0xe58a86] };
function animal(who) {                                            // four legs, looking along +z, all in one piece
  const [a, b] = FUR[who], B = (w, h, d) => new THREE.BoxGeometry(w, h, d), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), L = [], k = who === 'cow' ? 1.3 : 1;
  L.push(P(who === 'sheep' ? ball(0.5).scale(1, 0.9, 1.3) : ball(0.45).scale(0.9, 0.85, 1.5), a, 0, 0.8)); if (who === 'sheep') for (const [x, y, z] of [[0.2, 1.1, 0.2], [-0.2, 1.1, -0.1], [0.1, 1.08, -0.4]]) L.push(P(ball(0.24, 0), a, x, y, z));
  L.push(P(B(0.36, 0.38, 0.46), who === 'cow' || who === 'goat' ? a : b, 0, 1.15, 0.75, 0, 0.15), P(B(0.28, 0.2, 0.18), who === 'pig' ? 0xe58a86 : who === 'cow' ? 0xf0b8a4 : b, 0, 1.03, 1.0, 0, 0.15));
  for (const s of [-1, 1]) { L.push(P(B(0.2, 0.09, 0.12), b, s * 0.26, 1.25, 0.62, 0, 0, s * -0.4), P(B(0.05, 0.08, 0.05), 0x1f1a1a, s * 0.19, 1.2, 0.86)); if (who === 'goat' || who === 'cow') L.push(P(new THREE.ConeGeometry(0.05, 0.28, 5), 0xf0e2c4, s * 0.12, 1.45, 0.66, 0, -0.4, s * -0.3)); for (const z of [-0.4, 0.4]) L.push(P(B(0.13, 0.5, 0.13), b, s * 0.24, 0.25, z)); }
  if (who === 'cow') L.push(P(ball(0.3, 0).scale(0.5, 1, 1.2), b, 0.3, 0.92, -0.1), P(ball(0.26, 0).scale(0.5, 1, 1), b, -0.32, 0.85, -0.35)); L.push(P(B(0.06, 0.3, 0.06), b, 0, 0.9, -0.72, 0, 0.5));
  const m = merged(L); m.scale.setScalar(k); return m;
}
function cageShape() { const C = n => new THREE.CylinderGeometry(...n), L = [P(C([1.55, 1.65, 0.22, 10]), 0x3a3f49, 0, 0.11), P(C([1.6, 1.5, 0.18, 10]), 0xf2952b, 0, 2.4), P(C([0.2, 1.2, 0.3, 8]), 0x3a3f49, 0, 2.62), P(new THREE.BoxGeometry(0.4, 0.45, 0.18), 0xf6c04a, 0, 1.1, 1.5)]; for (let i = 0; i < 12; i++) L.push(P(C([0.045, 0.045, 2.2, 5]), 0x8d949e, Math.sin(i * TAU / 12) * 1.42, 1.25, Math.cos(i * TAU / 12) * 1.42)); return merged(L); }
function shroomShape() { const L = [P(new THREE.CylinderGeometry(0.34, 0.46, 0.8, 8), 0xfff1dc, 0, 0.35), P(new THREE.CylinderGeometry(0.72, 1.28, 0.34, 11), 0xd8412f, 0, 0.84), P(new THREE.CylinderGeometry(0.3, 0.72, 0.18, 11), 0xe2523c, 0, 1.1), P(new THREE.CylinderGeometry(1.24, 0.5, 0.12, 11), 0xf7dcc0, 0, 0.62)]; for (let i = 0; i < 6; i++) L.push(P(new THREE.IcosahedronGeometry(0.17, 0).scale(1, 0.45, 1), 0xfff6e2, Math.sin(i * 1.05 + 0.3) * 0.86, 0.96, Math.cos(i * 1.05 + 0.3) * 0.86, 0, 0)); L.push(P(new THREE.IcosahedronGeometry(0.2, 0).scale(1, 0.4, 1), 0xfff6e2, 0, 1.19)); return L; }

// tell: how the game talks: note, big, say. fine(): something went well: the gun in hand learns from it.
export function createWorld({ scene, fx, sound, robots, pave, tell, fine }) {
  const o = new THREE.Object3D(), caps = merged(shroomShape()), shrooms = new THREE.InstancedMesh(caps.geometry, caps.material, SHROOMS.length); shrooms.castShadow = shrooms.receiveShadow = true; shrooms.frustumCulled = false; scene.add(shrooms);
  const set = (s, i, up = 1) => { o.position.set(s.x, s.y - 0.05, s.z); o.rotation.set(0, i * 1.7, 0); o.scale.set(1.15 * (2 - up), 1.15 * up, 1.15 * (2 - up)); o.updateMatrix(); shrooms.setMatrixAt(i, o.matrix); shrooms.instanceMatrix.needsUpdate = true; }; SHROOMS.forEach((s, i) => { s.t = 9; set(s, i); });
  const cage = cageShape(); let home = 0;
  for (const c of CAMPS) {
    c.cage = new THREE.Mesh(cage.geometry, cage.material); c.cage.castShadow = c.cage.receiveShadow = true; c.cage.position.set(c.x, c.y, c.z); c.beast = animal(c.who); scene.add(c.cage, c.beast); Object.assign(c, { state: 'shut', bx: c.x, by: c.y + 0.2, bz: c.z, t: rnd(0, 9), heading: rnd(-3, 3), go: 0, wait: 0, up: 0, vy: 0 });
    c.band = c.guards.map((kind, i) => { const a = i / c.guards.length * TAU + 0.5, r = 4.6, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, y = I.groundAt(x, z, c.y + 2, 1); return robots.add(kind, x, (y === I.NONE ? c.y : y) + (kind === 'buzzer' ? 5 : 0), z, { x0: i * 2, way: i % 2 ? 1 : -1, post: [c.x, c.z] }); });
  }
  const PEN = spot(I.CAMP.x + 14, I.CAMP.z + 2, 3) ?? { x: I.CAMP.x + 8, z: I.CAMP.z, y: 6 };
  function goHome(c, quiet) { c.state = 'home'; const a = home * 2.4, r = 1.5 + home * 0.5; c.bx = PEN.x + Math.sin(a) * r; c.bz = PEN.z + Math.cos(a) * r; c.by = I.groundAt(c.bx, c.bz, PEN.y + 3, 1); c.vy = 0; home++; if (!quiet) fx.puff(c.bx, c.by + 0.6, c.bz, 8, 0.5); }
  function free(c, quiet) {
    c.cage.visible = false; c.solid.off = true; if (quiet) { goHome(c, true); return; }
    c.state = 'joy'; c.t = 0; sound.play('clang', c); sound.play(c.who, c); fx.scrap(c.x, c.y + 1.4, c.z, 22, 8, [0x8d949e, 0xf2952b, 0x3a3f49]); fx.petals(c.x, c.y + 1, c.z, 40, 9); fx.ring(c.x, c.y + 0.3, c.z, 12, 0xdff58a, 0.8); fx.bolts(c.x, c.y + 1, c.z, 14); pave.bloom(c.x, c.z, 24, 16);
    const n = CAMPS.filter(q => q.state !== 'shut').length; tell.big(`${c.name} is free`, n < CAMPS.length ? `${n} of ${CAMPS.length} animals out` : 'That is all of them'); fine(n < CAMPS.length ? 150 : 0, n === CAMPS.length);
  }
  // ---- The rings ----
  const hoop = new THREE.TorusGeometry(1, 0.075, 6, 22), rings = [0, 1, 2].map(i => { const m = new THREE.Mesh(hoop, basic([0xff8a3c, 0xffd36b, 0xfff1d6][i], { transparent: true, opacity: [1, 0.75, 0.45][i] })); m.visible = false; scene.add(m); return m; }), gates = RUNS.map(() => { const m = new THREE.Mesh(hoop, basic(0xf6c04a)); m.add(new THREE.Mesh(hoop, basic(0xfff1d6))); m.children[0].scale.setScalar(0.82); scene.add(m); return m; }), turn = new THREE.Vector3(), best = {}; let run = null, rest = 0;
  const facing = (m, at, i) => { const a = at[Math.max(0, i - 1)], b = at[Math.min(at.length - 1, i + 1)]; m.position.set(...at[i]); m.lookAt(turn.set(at[i][0] + b[0] - a[0], at[i][1] + b[1] - a[1], at[i][2] + b[2] - a[2])); };
  RUNS.forEach((r, i) => { facing(gates[i], r.at, 0); gates[i].scale.setScalar(r.r); });
  function racing(dt, b) {
    rest -= dt; const mid = b.y + 0.9, hit = (p, r) => Math.hypot(b.x - p[0], mid - p[1], b.z - p[2]) < r;
    if (!run) { for (const r of RUNS) if (rest < 0 && hit(r.at[0], r.r)) { run = { r, i: 1, t: 0, since: 0 }; sound.play('ring', null, 1); tell.note(r.name, best[r.id] ? `Best ${best[r.id].toFixed(1)} s, gold ${r.par} s` : `Gold is ${r.par} s`); } }
    else {
      run.t += dt; run.since += dt; const p = run.r.at[run.i];
      if (hit(p, run.r.r + 0.6)) { fx.ring(p[0], p[1], p[2], run.r.r * 1.6, 0xffe9a8, 0.35, false); fx.petals(p[0], p[1], p[2], 8, 6); sound.play('ring', null, 1 + run.i * 0.06); run.since = 0; if (++run.i === run.r.at.length) { const { r, t } = run, was = best[r.id], gold = t <= r.par; if (!was || t < was) best[r.id] = t; tell.big(`${t.toFixed(1)} seconds`, gold ? `Gold on the ${r.name.toLowerCase()}` : was && t < was ? 'Your best yet' : `Gold is ${r.par} s`); sound.play(gold ? 'win' : 'level'); fx.petals(p[0], p[1], p[2], 50, 12); fine(gold ? 200 : 80); run = null; rest = 4; } }
      else if (run.since > (run.r.id === 'horse' ? 9 : 12)) { tell.note(run.r.name, 'Run over. The gold ring starts it again'); run = null; rest = 2; }
    }
    rings.forEach((m, k) => { const i = run ? run.i + k : -1; m.visible = !!run && i < run.r.at.length; if (m.visible) { facing(m, run.r.at, i); m.scale.setScalar(run.r.r * (k ? 1 : 1 + 0.05 * Math.sin(run.t * 9))); } }); gates.forEach((m, i) => { m.visible = !run; m.children[0].rotation.z += dt; m.scale.setScalar(RUNS[i].r * (1 + 0.03 * Math.sin(clock * 3))); });
  }
  let clock = 0;
  return {
    camps: CAMPS, shrooms: SHROOMS, best, get run() { return run; }, get home() { return home; }, freed: () => CAMPS.filter(c => c.state !== 'shut').map(c => c.id), back(ids) { for (const c of CAMPS) if (ids.includes(c.id)) { for (const r of c.band) if (r.alive) robots.drop(r); free(c, true); } },
    // What to point at: the next ring; else a cage or a gate that is near.
    signs(b) {
      if (run) { const p = run.r.at[run.i]; return [{ p, text: 'Next ring', kind: 'gold' }]; } const out = []; let c = null, d = 130; for (const q of CAMPS) if (q.state === 'shut') { const l = Math.hypot(q.x - b.x, q.y - b.y, q.z - b.z); if (l < d) { d = l; c = q; } } if (c) { const n = c.band.filter(r => r.alive).length; out.push({ p: [c.x, c.y + 4, c.z], text: `${n} guard${n === 1 ? '' : 's'}`, kind: 'green', near: 9 }); }
      let g = null; d = 90; for (const r of RUNS) { const l = Math.hypot(r.at[0][0] - b.x, r.at[0][1] - b.y, r.at[0][2] - b.z); if (l < d) { d = l; g = r; } } if (g) out.push({ p: [g.at[0][0], g.at[0][1] + g.r + 1, g.at[0][2]], text: g.name, kind: 'gold', near: 7 }); return out;
    },
    goal: () => (run ? `${run.r.name}: ${run.i}\u00a0of\u00a0${run.r.at.length - 1}, ${run.t.toFixed(1)}\u00a0s` : null),
    // b: what you are on, or you; spring(): throw it up
    update(dt, b, mode, spring) {
      clock += dt; racing(dt, b);
      SHROOMS.forEach((s, i) => { const was = s.t; s.t += dt; if (mode !== 'skiff' && s.t > 0.35 && b.vy <= 2 && Math.hypot(b.x - s.x, b.z - s.z) < 1.55 && b.y > s.y - 0.6 && b.y < s.y + 1.7) { s.t = 0; spring(); sound.play('boing'); fx.ring(s.x, s.y + 1.1, s.z, 2.6, 0xffc2a8, 0.35); fx.petals(s.x, s.y + 1.1, s.z, 6, 4); } if (was < 1.3) set(s, i, 1 - 0.55 * Math.exp(-4.5 * s.t) * Math.cos(s.t * 17)); });
      for (const c of CAMPS) {
        const far = Math.hypot(b.x - c.bx, b.z - c.bz); if (c.state === 'shut' && !c.band.some(r => r.alive)) free(c); if (far > 170) { c.beast.visible = false; if (c.state === 'joy') goHome(c, true); continue; } c.beast.visible = true; c.t += dt; c.wait -= dt;
        if (c.state === 'shut') { c.heading += 0.4 * dt * Math.sin(c.t * 0.7); if (far < 26 && c.wait < 0) { c.wait = rnd(4, 9); sound.play(c.who, c, 0.7); } c.beast.position.set(c.x, c.y + 0.2 + 0.12 * Math.max(0, Math.sin(c.t * 7)) * (far < 26 ? 1 : 0), c.z); c.beast.rotation.set(0, c.heading, 0); continue; }
        // Out: round and round for joy, then off home to Juniper's camp, where it potters about.
        const joy = c.state === 'joy'; if (joy && c.t > 7) { fx.puff(c.bx, c.by + 0.6, c.bz, 10, 0.6); goHome(c); tell.note(c.name, 'Gone home to the camp'); continue; }
        if (c.wait < 0) { c.wait = joy ? 1.2 : rnd(2, 5); c.go = joy ? 5.5 : Math.random() < 0.4 ? 1.1 : 0; if (!joy) c.heading = Math.hypot(c.bx - PEN.x, c.bz - PEN.z) > 5 ? Math.atan2(PEN.x - c.bx, PEN.z - c.bz) : c.heading + rnd(-1.5, 1.5); if (joy || far < 9 && Math.random() < 0.3) sound.play(c.who, c, 0.6); }
        if (joy) c.heading += 1.5 * dt; const x = c.bx + Math.sin(c.heading) * c.go * dt, z = c.bz + Math.cos(c.heading) * c.go * dt, g = I.groundAt(x, z, c.by, 1); if (g < c.by - 1.4 || I.blocked(x, z, c.by + 0.4, c.by + 1, 0.4)) c.heading += 2; else { c.bx = x; c.bz = z; c.by = Math.max(g, c.by - 6 * dt); if (g > c.by) c.by = g; }
        const hop = c.go ? Math.abs(Math.sin(c.t * (joy ? 9 : 6))) : 0; c.beast.position.set(c.bx, c.by + hop * (joy ? 0.6 : 0.06), c.bz); c.beast.rotation.set(joy ? 0.25 * Math.cos(c.t * 9) : c.go ? 0 : 0.2 * Math.max(0, Math.sin(c.t * 0.8)), c.heading, 0, 'YXZ');
      }
    },
  };
}
