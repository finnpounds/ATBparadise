// Fishing in first person: you stand on the bank with the rod in your hands. fishing.js holds the rules; this file
// finds the bank, moves the rod, your arms, line, lure and fish (tackleMesh.js makes them), reads the buttons and runs a day's fishing. activities.js starts
// it (the start card by the water) and hands it each frame while it is going.
//
// Buttons: aim with the stick (A D); hold Cross / Space to load the rod and let go to cast (a fly rod false-casts while
// held: let go on the forward stroke). Then hold Cross / Space to reel (tap it to strip a fly in). Square / R sets the
// hook when a fish takes, and otherwise twitches the lure. In a fight, reel while the fish rests, ease off when it runs
// (the drag sings), and lean the rod (stick) against the way it swims. Triangle / 2 changes lure, L1 R1 / Q E rod.
// Circle / Esc with the rod back calls the cast off; else it reels in, and from the bank packs up.
// Fish you can see (Finn, 2026-12-20): a school cruises in front of you (fishing.js createSchool). Bring the right lure,
// fished right, across in front of one and it follows and takes; with polarized glasses on (apparel.js) you can watch.
import { shown } from './showing.js';
import * as THREE from 'three';
import { hit as skill } from './skills.js';
import * as world from './world.js';
import * as F from './fishing.js';
import { LUNKER, pieceAt, fromBank, bankNear } from './fishing.js';
import { sunHour } from './climate.js';
import { polarOf } from './apparel.js';
import { fishMesh, rodMesh, lureMesh, makeArms, augerMesh } from './tackleMesh.js';
import { CREEL } from './snacks.js';
import * as US from './units.js';
import { music } from './music.js';
import { uses } from './thingtrees.js';
import { DARK, FALL, EVERY, STAR, glow, starMesh, fallingStar } from './starfish.js';
const wet = (x, z) => world.surfaceAt(x, z) === 'water';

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
  // The lesson: what to do now, a step at a time, for your first few fish (fishing.js LESSONS).
  const coach = document.createElement('div'), coachKey = document.createElement('div'), coachSay = document.createElement('div'), coachMore = document.createElement('div');
  Object.assign(coach.style, { position: 'fixed', left: '26%', top: '56%', transform: 'translate(-50%, -50%)', display: 'none', pointerEvents: 'none', textAlign: 'center', padding: '12px 24px 14px', borderRadius: '16px', background: 'rgba(15,23,42,.72)', color: '#fff', maxWidth: '44vw' });
  Object.assign(coachKey.style, { minWidth: '54px', height: '54px', padding: '0 12px', margin: '0 auto 6px', borderRadius: '27px', boxSizing: 'border-box', border: '4px solid #93c5fd', color: '#93c5fd', font: '800 28px/46px system-ui, sans-serif', width: 'fit-content' });
  Object.assign(coachSay.style, { font: '800 24px system-ui, sans-serif' });
  Object.assign(coachMore.style, { font: '600 16px system-ui, sans-serif', opacity: 0.85, marginTop: '3px' });
  coach.append(coachKey, coachSay, coachMore);
  coach.id = 'fishcoach';
  document.body.append(cue, meter, hookCue, coach);

  // The things in the world: the rod in your hands, the line, the lure, the hooked fish, rings on the water, a target.
  let rod = null, lure = null, lureId = null, fishShown = null;
  const seen = new Map();          // the school's fish, drawn under the water (seen through polarized glasses)
  const bin = g => { g.removeFromParent(); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); };   // a fish: its mesh and its skin are its own
  const unsee = f => { bin(seen.get(f)); seen.delete(f); };
  const lineGeo = new THREE.BufferGeometry(), GUIDES = 9, SPAN = 46, LINE_N = GUIDES + SPAN;   // off the reel, up through the guides, then out from the tip
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(LINE_N * 3), 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0xe8f0e0, transparent: true, opacity: 0.85 });
  const line = new THREE.Line(lineGeo, lineMat); line.frustumCulled = false; line.visible = false; scene.add(shown(line, { line: true }));
  const rings = Array.from({ length: 14 }, () => {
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
  hole.visible = false; scene.add(shown(hole));
  const tipUp = new THREE.Group(), flag = new THREE.Group();
  { const wood = new THREE.MeshLambertMaterial({ color: 0x8a6a3a });
    tipUp.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.03), wood), new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.6), wood));
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.45, 4), new THREE.MeshLambertMaterial({ color: 0x9aa0a6 }));
    staff.position.y = 0.22;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.004), new THREE.MeshLambertMaterial({ color: 0xff6a00 }));
    cloth.position.set(0.06, 0.41, 0);
    flag.add(staff, cloth); tipUp.add(flag); }
  tipUp.visible = false; scene.add(shown(tipUp)); shown(flag);
  const holes = [];             // holes drilled this time out, so going back to one needs no drilling

  // The cover in front of you, the bugs of a hatch over the water, and a fish swimming off after it is let go.
  let coverG = null, loose = null, lamp = null, falling = null;   // lamp: the glow on your lure and round a star; falling: a star on its way down (starfish.js)
  const dark = () => !m.ice && (m.starry || !lesson() && DARK(hour()));      // starry: a night in a story when the fish are asleep, and the first thing to take is a star (activities.js fishAt)
  function stars(dt) {
    const near = m.phase === 'fish' || m.phase === 'take' || m.phase === 'fight', star = !!m.fish?.star && m.phase !== 'landed';
    const lit = m.lp && near && !m.ice && (star || uses(state, 'rod', 'lamp') && dark());
    if (lit && !lamp) { scene.add(lamp = glow(1)); lamp.material.depthTest = false; }
    if (lamp) { lamp.visible = !!lit; if (lit) { lamp.material.color.setHex(star ? STAR.hue : 0x8affc8); lamp.scale.setScalar((star ? 2.6 : 1.5) * (1 + 0.12 * Math.sin(m.clock * 3)) * farOff(Math.hypot(m.lp.x - m.x, m.lp.z - m.z))); lamp.position.set(m.lp.x, Math.max(m.lp.y, m.wy) + 0.08, m.lp.z); } }
    if (!falling) {
      if (m.phase !== 'fish' || !uses(state, 'rod', 'star') || !dark()) return;
      if ((m.starIn = (m.starIn ?? (m.starry ? 4 : EVERY[0] + rnd() * (EVERY[1] - EVERY[0]))) - dt) > 0) return;
      m.starIn = undefined; const h = m.look, side = rnd() < 0.5 ? 1 : -1;
      scene.add(falling = fallingStar()); Object.assign(falling, { t: 0, away: [Math.sin(h), Math.cos(h)], side: [Math.cos(h) * side, -Math.sin(h) * side] }); sound.aura?.();
    }
    if (m.phase !== 'fish' && falling.t < FALL * 0.95) { bin(falling); falling = null; return; }   // the line came in, or a fish got there first
    falling.t += dt; const to = V(m.lp.x + falling.side[0] * 0.8, m.wy, m.lp.z + falling.side[1] * 0.8);
    falling.at(Math.min(1, falling.t / FALL), to, falling.away, falling.side);
    if (falling.t < FALL) return;
    bin(falling); falling = null; ring(to.x, m.wy, to.z, 0.5, 2.6); splashUp(to.x, m.wy, to.z, 1); sound.fishIn(Math.hypot(to.x - m.x, to.z - m.z));
    const like = bite()[0]?.[0] ?? 'bluegill';       // it takes and fights as one of the fish here would
    startTake([], { id: like, inches: STAR.inches, lb: STAR.lb }); m.fish.star = true;
    say('A star! It’s on your lure.', 2, '#ffe9a3');
  }
  const bugGeo = new THREE.BufferGeometry(), BUGS = 70;
  bugGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(BUGS * 3), 3));
  const bugs = new THREE.Points(bugGeo, new THREE.PointsMaterial({ color: 0xe8dcb0, size: 0.07, transparent: true, opacity: 0.9, depthWrite: false }));
  bugs.frustumCulled = false; bugs.visible = false; scene.add(bugs);
  const bugAt = Array.from({ length: BUGS }, () => ({ x: 0, z: 0, y: 0, ph: Math.random() * 6.3 }));
  // You: a group at your eyes with the rod and your arms in it, the auger on the ice, and how it all stands (see How it all moves, below).
  const body = new THREE.Group(); body.rotation.order = 'YXZ';
  let arms = null, auger = null, P = null;
  const smooth = k => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k));
  const pose = () => ({ a: 0.42, av: 0, bend: 0, bv: 0, lean: 0, side: 0, pump: 0, strike: 0, full: 0, aug: 0, fwd: 0, augSpin: 0, rise: 1, spin: 0, turn: 0, line: 1, strip: 0, idle: 0,
    fy: null, fyaw: null, fp: 0, fr: 0, hang: { p: null, v: null, len: 0.45 }, out: 0.4, stroke: 0, by: 0, bobV: 0, nose: 0, wake: 0, wetAt: false });
  const cleared = g => { g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); };
  const dropRod = () => { if (rod) cleared(rod.root); rod = null; }, dropLure = () => { if (lure) cleared(lure); lure = null; };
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
  const tideHour = () => state.settings?.daynight ? state.clock ?? 12.5 : 12.5;   // the tide goes by the clock, as main.js moves the water
  const eyeAt = () => { const f = (m.ahead ?? 0) * smooth(P.fwd); return new THREE.Vector3(m.x + Math.sin(m.look) * f, m.seat ?? world.height(m.x, m.z) + 1.62, m.z + Math.cos(m.look) * f); };   // seat: the eye's height sitting in a boat
  const turn = a => Math.atan2(Math.sin(a), Math.cos(a)), bearing = (x, z) => m.yaw + turn(Math.atan2(x - m.x, z - m.z) - m.yaw);   // the way to a place, as an angle near where you face, so the two can be compared whichever way that is
  const dirOf = yaw => new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const rightOf = yaw => new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const owned = () => fishing().rods.filter(r => F.RODS[r]);
  const luresFor = r => Object.keys(F.LURES).filter(l => F.fits(r, l) && (fishing().lures[l] ?? 0) > 0);
  const say = (text, long = 2.2, color = '#fff') => { m.said = text; m.saidT = long; cue.style.color = color; };

  // Lessons: your first few fish, and again when the story asks (teach). 2: this one is certain; 1: it bites, and you are told how; 0: you know.
  let again = 0;
  const lesson = () => { const n = fishing().total; return n === 0 || again === F.LESSONS ? 2 : n < F.LESSONS || again > 0 ? 1 : 0; };
  function teach() {
    const fs = fishing(); again = F.LESSONS;
    if (!F.RODS[fs.rod]) { fs.rod = F.START_ROD; if (!fs.rods.includes(fs.rod)) fs.rods.push(fs.rod); }
    if (!luresFor(fs.rod).length) { fs.rod = F.START_ROD; if (!fs.rods.includes(fs.rod)) fs.rods.push(fs.rod); fs.lures.worm = Math.max(12, fs.lures.worm ?? 0); fs.lure = 'worm'; }
  }

  function wear() {                                // put the rod in hand and the lure on the line
    const fs = fishing();
    if (rod?.id !== fs.rod) {                      // another rod comes up into your hands
      dropRod(); rod = rodMesh(fs.rod); rod.id = fs.rod; body.add(shown(rod.root)); rod.joints.forEach(j => shown(j)); if (rod.crank) shown(rod.crank.group); P.rise = 1;
    }
    if (!F.fits(fs.rod, fs.lure) || !(fs.lures[fs.lure] > 0)) fs.lure = luresFor(fs.rod)[0] ?? null;
    if (lureId !== fs.lure || !lure) {
      dropLure();
      lure = fs.lure ? lureMesh(fs.lure) : null; lureId = fs.lure;
      if (lure) { lure.visible = false; scene.add(shown(lure)); }
    }
    lineMat.color.setHex(F.RODS[fs.rod].kind === 'fly' ? 0xd8e86a : 0xe8f0e0);
  }

  // ---- Start, stop ----
  function start(spot) {
    const fs = fishing();
    if (!F.RODS[fs.rod]) fs.rod = F.START_ROD;
    if (!spot.ice && spot.seat == null) spot = F.faceWater(spot, F.RODS[fs.rod].reach);
    m = { x: spot.x, z: spot.z, yaw: turn(spot.yaw), look: turn(spot.yaw), pitch: -0.12, piece: spot.piece, body: spot.body, kind: spot.body.fish,
      seat: spot.seat ?? null, phase: 'ready', charge: 0, said: '', saidT: 0, spooked: 0, t: 0, was: { a: true, b: true, style: true, tilt: 0, held: true }, hand: 0, };
    P = pose(); arms = makeArms(state); body.add(arms.group); scene.add(body);
    wear(); sound.tackle();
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
      m.phase = old ? 'ready' : 'drill'; m.drill = 0; m.ahead = ahead - 0.52; P.fwd = P.aug = old ? 0 : 1; m.thick = 20 + Math.round(rnd() * 20);
      hole.position.set(m.hx, m.wy, m.hz); hole.visible = !!old;
      say(`${name}, frozen over. ${old ? 'Your hole is still open.' : 'Drill a hole.'} ${US.feet(m.depth)} of water under you.`, 3);
      if (!lureId) say('Nothing to tie on: buy a jig, shiners or worms at a tackle shop', 4, '#fca5a5');
      return;
    }
    m.sy = spot.piece.y;
    m.cover = F.coverFor(spot, F.RODS[fs.rod].reach);
    coverG = coverMesh(m.cover, m.sy); scene.add(coverG);
    m.school = F.createSchool(spot, F.RODS[fs.rod].reach, rnd, m.cover, month());
    m.hatch = null; m.hatchRoll = 0; rollHatch(true);
    const polar = polarOf(state), coverWords = { pads: 'lily pads', weeds: 'a weed bed', log: 'a fallen tree', rock: 'boulders' };
    const covers = [...new Set(m.cover.map(p => coverWords[p.kind]))];
    say(`${name}: ${m.kind === 'sea' ? 'salt water' : `a ${W.name}`}${m.kind === 'quarry' ? ', deep and clear' : m.kind === 'marsh' ? ', weedy' : W.flow ? ', running' : ''}. ${F.seasonWord(m.kind, month()).replace(/^./, c => c.toUpperCase())}.${m.kind === 'sea' ? ` ${F.tideWord(tideHour()).replace(/^./, c => c.toUpperCase())}.` : ''}`
      + `${covers.length ? `\n${covers.join(', ').replace(/^./, c => c.toUpperCase())} out there: fish hold by cover.` : ''}${m.hatch ? `\nA hatch is coming off: ${m.hatch.name}.` : ''}${polar ? `\nThrough the polarized glasses: ${m.school.fish.length} fish in front of you` : ''}`, 4.5);
    if (lesson()) m.saidT = 0;                       // the lesson says what matters now
    if (!lureId) say(F.RODS[fs.rod].kind === 'spin' ? 'Nothing to tie on: buy lures or worms at a tackle shop' : 'No flies for this rod: tackle shops sell them', 4, '#fca5a5');
  }
  function stop() {
    m = null;
    if (coverG) { coverG.removeFromParent(); coverG.traverse(o => o.geometry?.dispose()); coverG = null; }
    if (loose) { bin(loose.g); loose = null; }
    if (lamp) lamp.visible = false;
    if (falling) { bin(falling); falling = null; }
    bugs.visible = drops.visible = false;
    dropRod(); dropLure(); arms.dispose(); arms = null; body.removeFromParent();
    if (auger) { cleared(auger); auger = null; }
    if (fishShown) { bin(fishShown); fishShown = null; }
    for (const f of seen.keys()) unsee(f);
    line.visible = target.visible = hole.visible = tipUp.visible = false;
    cue.style.display = meter.style.display = hookCue.style.display = coach.style.display = 'none';
    camera.fov = 58; camera.updateProjectionMatrix();
    save();
  }
  // Circle / Esc: call off a cast, reel in, give up a fish, let one go, or (on the bank) pack up. False when there is nothing left to stop.
  function back() {
    if (!m) return false;
    // The rod back, or the cast only just let go (a thumb rolling from Cross to Circle lets go first): not thrown after all. The same press
    // landing twice doesn't pack up, as in golf.
    if (m.phase === 'load' || (m.phase === 'fly' && m.t < 0.4)) { toReady(); m.offAt = m.clock; m.off = 2; say('Cast called off.', 1.4); return true; }
    if (m.phase === 'ready' && m.clock - m.offAt < 0.6) return true;
    if (m.phase === 'ready' || m.phase === 'drill') return false;
    if (m.phase === 'fight') { say('You let it go: the line slack, the hook out.', 2.5); }
    if (m.phase === 'snag' || m.phase === 'weeded') { lose(); say(m.phase === 'weeded' ? 'Broke it off, fish and all.' : 'Broke it off.', 2); }
    if (m.phase === 'landed') release();
    toReady();
    return true;
  }
  const toReady = () => { if (m.learnt) { m.learnt = false; say('You\'ve got it. From here on, they bite when they feel like it.', 4.5); } flag.rotation.z = 0; if (m.ice) tipUp.visible = false; m.phase = 'ready'; m.tree = false; m.under = false; m.fight = null; m.fish = null; m.take = null; if (fishShown) fishShown.visible = false; m.charge = 0; };
  function lose() {                                 // the lure is gone with the line
    const fs = fishing(), id = fs.lure;
    if (!id) return;
    fs.lures[id] = Math.max(0, (fs.lures[id] ?? 0) - 1);
    if (!fs.lures[id]) { const next = luresFor(fs.rod)[0]; toast(`That was your last ${F.LURES[id].name}.${next ? ` On goes a ${F.LURES[next].name}.` : ''}`, 4); fs.lure = next ?? null; wear(); }
  }

  // ---- The cast: where it will land, and the lure flying there. ----
  const castReach = () => { const R = F.RODS[fishing().rod]; return R.kind === 'fly' ? m.flyLen : R.reach * (0.3 + 0.7 * m.charge) * (F.LURES[lureId]?.cast ?? 1); };
  function cast(dist, piled = false) {
    const fs = fishing(), R = F.RODS[fs.rod]; let yaw = m.yaw + (rnd() - 0.5) * 0.05;
    if (lesson()) {                                  // a learner's cast finds the water: the nearest to where it was going
      piled = false; dist = Math.max(dist, Math.min(7, R.reach));   // a tap, or a fly rod's first stroke, would drop it at your feet
      const over = (a, d) => F.castable(m.x + Math.sin(a) * d, m.z + Math.cos(a) * d); let near = null;
      if (!over(yaw, dist)) for (let t = -0.9; t <= 0.9; t += 0.1) for (let d = 5; d <= R.reach; d++) if (over(m.yaw + t, d)) { const off = Math.abs(d - dist) + Math.abs(t) * 12; if (!near || off < near.off) near = { off, yaw: m.yaw + t, d }; }
      if (near) { yaw = near.yaw; dist = near.d; }
    }
    const tx = m.x + Math.sin(yaw) * dist, tz = m.z + Math.cos(yaw) * dist;
    m.phase = 'fly'; m.t = 0; m.flight = 0.35 + dist / (R.kind === 'spin' ? 26 : 16);
    m.from = lure.position.clone(); m.lp = m.from.clone(); m.to = new THREE.Vector3(tx, 0, tz); m.out = dist;
    m.piled = piled;
    sound.castLine();
  }
  function splashDown() {
    const { x, z } = m.to, piece = F.castable(x, z);
    if (!piece) {                                    // over the water: on the far bank, or short of it, up a tree
      const tree = !wet(x, z) && (world.blocked(x, z, 1) || world.woodsAt(x, z));
      if (tree && rnd() < 0.6) { m.phase = 'snag'; m.snagTries = 0; m.tree = true; say('Up a tree. □ tugs it free, ◯ breaks it off.', 3, '#fca5a5'); }
      else { m.phase = 'bank'; m.t = 0; say('On the bank. Reeling back.', 1.6); }
      m.lp = new THREE.Vector3(x, world.height(x, z) + 0.05, z);
      return;
    }
    m.piece = piece; m.wy = piece.y;
    m.lp = new THREE.Vector3(x, piece.y, z);
    m.phase = 'fish'; m.t = 0; m.sink = 0; m.twitched = 9; m.settled = 0; m.bankT = 0; m.v = 0; m.bank = fromBank(x, z);
    m.depth = F.depthAt(piece.body.fish, m.bank);
    ring(x, piece.y, z, m.piled ? 0.5 : 0.2, m.piled ? 1.8 : 1);
    splashUp(x, piece.y, z, m.piled ? 0.5 : F.LURES[lureId].bait ? 0.35 : 0.15); sound.lureIn(m.piled ? 0.5 : 0.1, m.out);
    if (m.school) F.spook(m.school, x, z, m.piled ? 4 : 1.2);
    if (m.piled) { m.spooked = 0.6; say('Piled it up: the line slapped down. Let them settle.', 2.2, '#fca5a5'); }
    if (F.LURES[lureId].bait && !lesson()) say('Bobber\'s out. Watch it.', 1.6);
    // A dry fly put down near a fish that has just risen: it comes up for it.
    if (m.hatch && F.isDry(lureId) && m.school && !m.piled) {
      const riser = m.school.fish.find(f => m.clock - f.rose < 6 && Math.hypot(f.x - x, f.z - z) < 2);
      if (riser) { riser.mode = 'follow'; riser.want = 1.3; riser.cool = 0; }
    }
  }

  // ---- A bite: what fish, and the take to watch for. ----
  function bite() {
    const fs = fishing(), L = F.LURES[lureId], flow = F.WATER[m.piece.body.fish].flow;
    const by = !m.ice && m.cover && m.lp ? F.coverNear(m.cover, m.lp.x, m.lp.z) : null;
    const at = { kind: m.piece.body.fish, hour: hour(), rain: state.weather?.raining ? 1 : 0, ice: m.ice, month: month(), hatch: m.hatch?.h ?? 0, near: by?.patch && by.d < 1.5 ? by.patch.kind : null };
    if (m.dayFor !== lureId && !lesson() && F.ownDay(lureId, at)) { m.dayFor = lureId; say(`The ${L.name.replace(/ #\d+|,.*$/g, '')} is made for this.`, 2.6, '#ffe08a'); }      // its own day (DAYS): said once
    const list = F.biters({ ...at, lure: lureId, depth: m.depth, how: F.presentation(lureId, m.v, { flow: m.ice ? 0 : flow, twitched: m.twitched, settled: m.settled, ice: m.ice }), spooked: m.spooked, tide: F.tideAt(tideHour()) });
    if (m.pack?.t > 0) for (const e of list) if (e[0] === m.pack.id) e[1] *= 4;      // the rest of the pack is still out there
    const boost = !m.ice && m.cover && m.lp ? F.coverBoost(m.cover, m.lp.x, m.lp.z) : 1;   // fish hold by cover
    return boost === 1 ? list : list.map(([id, r]) => [id, r * boost]);
  }
  function startTake(list, given = null) {
    const fs = fishing();
    const bigger = !m.ice && m.cover && m.lp ? 0.35 * (F.coverBoost(m.cover, m.lp.x, m.lp.z) - 1) / 0.8 : 0;   // and the bigger ones hold tightest to it
    let fish = given ? { id: given.id, inches: given.inches, lb: given.lb } : F.pickFish(list, lureId, rnd, bigger);
    if (LUNKER && !lesson() && m.piece.body.name === LUNKER.body && fish.id === LUNKER.id && !fs.lunkers.includes(LUNKER.name) && rnd() < F.LUNKER_ODDS)
      fish = { id: LUNKER.id, inches: Math.round(LUNKER.inches * 4) / 4, lb: F.weightOf(LUNKER.id, LUNKER.inches), lunker: LUNKER.name };
    m.fish = fish; m.take = F.take(lureId, fish.id, rnd, m.ice); m.phase = 'take'; m.t = 0; m.nib = 0;
    const L = F.LURES[lureId];
    if (m.ice) { m.knock = L.bait ? 0 : 0.25; if (!L.bait) { sound.tick?.(); buzz(0.5, 0.3, 90); } }
    else if (m.take.rise) { const d = Math.hypot(m.lp.x - m.x, m.lp.z - m.z); ring(m.lp.x, m.wy, m.lp.z, 0.3 * farOff(d), 2); sound.fishRise(d); splashUp(m.lp.x, m.wy, m.lp.z, 0.7); showFish(); buzz(0.1, 0.3, 60); }
    else if (!L.bait) { m.knock = 0.25; sound.tick?.(); buzz(0.6, 0.35, 90); }
  }
  function hookUp(self) {
    const fs = fishing(), f = F.FISH[m.fish.id];
    if (f?.teeth && !F.LURES[lureId]?.metal && !lesson() && !m.fish.lunker && rnd() < f.teeth) {      // a bluefish, on anything but metal
      lose(); toReady(); buzz(0.8, 0.6, 120); say(`Bitten clean through: ${f.name.toLowerCase()} teeth. They can't bite through metal.`, 3.5, '#fca5a5'); return;
    }
    m.phase = 'fight'; m.t = 0; m.side = 0; m.jumpT = 0; P.strike = 0.28;
    m.forCover = null;
    m.fight = F.createFight(m.fish, fs.rod, m.ice ? m.depth + 2.5 : Math.hypot(m.lp.x - m.x, m.lp.z - m.z), rnd, { drag: dragOf(), sure: lesson() === 2 });
    m.bury = 0;
    buzz(0.9, 0.5, 160);
    m.fishAng = bearing(m.lp.x, m.lp.z);
    say(self ? 'It hooked itself. Fish on!' : 'Fish on!', 1.4, '#facc15');
    if (m.ice) tipUp.visible = false;
    sound.go?.();
    showFish(); fishShown.visible = false; P.fy = null;
  }
  function land() {
    const fs = fishing(), f = F.FISH[m.fish.id], where = m.piece.body.name || `a ${F.WATER[m.piece.body.fish].name}`;
    if (dark()) fs.night = (fs.night ?? 0) + 1;
    const star = m.fish.star, learning = lesson(), { caps, said } = star ? { caps: fs.stars ? 2 : 10, said: [] } : F.record(fs, m.fish, where);
    if (star) { fs.stars = (fs.stars ?? 0) + 1; m.starry = false; }
    if (again > 0) again--;
    m.learnt = !!learning && !lesson();
    if (f?.pack && !m.ice) m.pack = { id: m.fish.id, t: 45 };      // where there is one there are more, for a while
    if (F.RODS[fs.rod].kind !== 'spin') skill('fly');
    if (F.LURES[lureId]?.bait) { fs.lures[lureId]--; if (!fs.lures[lureId]) { fs.lure = luresFor(fs.rod)[0] ?? null; wear(); } }
    m.phase = 'landed'; m.t = 0;
    // Up out of the water on the line and into your hands (holdFish), from wherever it was.
    if (!fishShown.visible) fishShown.position.copy(m.lp);
    m.landFrom = fishShown.position.clone(); m.landQ = fishShown.quaternion.clone(); fishShown.visible = true;
    splashUp(m.landFrom.x, m.wy, m.landFrom.z, 0.5); sound.fishOut(); music.cue('fish');
    const head = star ? `A star${fs.stars > 1 ? `, your ${fs.stars}${fs.stars % 10 === 2 && fs.stars % 100 !== 12 ? 'nd' : fs.stars % 10 === 3 && fs.stars % 100 !== 13 ? 'rd' : fs.stars % 10 === 1 && fs.stars % 100 !== 11 ? 'st' : 'th'}` : ''}` : `${m.fish.lunker ? m.fish.lunker + ', a ' + f.name.toLowerCase() : f.name} · ${F.sayLen(m.fish.inches)} · ${F.sayWeight(m.fish.lb)}`;
    say(head, 999, star ? '#ffe9a3' : m.fish.lunker ? '#c084fc' : m.fish.inches >= f.trophy ? '#facc15' : '#fff');
    const msg = `${head}${said.length ? ': ' + said.join(', ') : ''}.`;
    if (caps) earn(caps, msg); else toast(msg, 4);
    sound.pickup?.();
    save();
  }
  // Kept for the fire (Finn, 2026-12-21: "Maybe even like cook some fish that you find"): △ on a landed fish puts it in the bag
  // as camp food (snacks.js SNACKS.fish), up to CREEL at once. A lunker always goes back.
  function keep() {
    if (!m.fish) return false;
    if (m.fish.star) { toast('It’s warm, and it hums. It wants to go back up.', 3); return false; }
    const meal = (state.pantry ??= {}).meal ??= {};
    if (m.fish.lunker) { toast(`${m.fish.lunker} goes back: a fish like that is for catching again.`, 3); return false; }
    if ((meal.fish || 0) >= CREEL) { toast(`The bag holds ${CREEL} fish already: cook one over a fire first.`, 3); return false; }
    meal.fish = (meal.fish || 0) + 1;
    sound.pickup?.();
    toast(`Kept: ${F.FISH[m.fish.id].name.toLowerCase()}, ${F.sayLen(m.fish.inches)}. ${meal.fish} in the bag: sit by any fire that's going to cook ${meal.fish > 1 ? 'them' : 'it'}.`, 4);
    save();
    letGo(true);
    return true;
  }
  function release() {
    if (!m.fish) return;
    const star = m.fish.star; letGo(false); if (star) return void toast('Back up it goes.', 2.5);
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
    if (m.pack?.t > 0) m.pack.t -= dt;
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
    // After a cast called off the button has to come up before it loads the rod again: for two frames, as the frame Circle is pressed on reads as no buttons at all.
    if (m.off) m.off = aim.held ? 2 : m.off - 1;
    const held = !!aim.held && !m.off, heldEdge = held && !m.was.held; m.was.held = held;
    let tension = 0, bendTo = 0, lean = 0;

    if (m.phase === 'drill') {
      // A hand auger: hold to turn it. About three seconds through the ice.
      if (held) {
        m.drill += dt / 3.2;
        m.chip = (m.chip ?? 0) - dt; if (m.chip <= 0) { m.chip = 0.22; sound.tick?.(); splashUp(m.hx, m.wy, m.hz, 0.12); }
        if (m.drill >= 1) {
          holes.push({ x: m.hx, z: m.hz }); hole.visible = true; m.phase = 'ready';
          sound.lureIn(0.5, 1);
          say(`Through ${US.inches(m.thick)} inches of ice. ${US.feet(m.depth)} down to the bottom.`, 2.8, '#86efac');
        }
      }
      return draw(dt, aim, 0, 0, 0);
    }
    if (m.phase === 'ready' && m.ice) {
      if (tilt && owned().length > 1) { const list = owned(); fs.rod = list[(list.indexOf(fs.rod) + (tilt > 0 ? 1 : list.length - 1)) % list.length]; wear(); say(`${F.RODS[fs.rod].name}: ${F.RODS[fs.rod].note}`, 3); }
      if (pressB) { const list = luresFor(fs.rod); if (list.length > 1) { fs.lure = list[(list.indexOf(fs.lure) + 1) % list.length]; wear(); say(`${F.LURES[fs.lure].name} (${fs.lures[fs.lure]}): ${F.LURES[fs.lure].note}`, 3.5); } else say(list.length ? 'That is the only one that goes on this rod.' : 'Nothing for this rod.', 2); }
      if (pressA && lureId) {      // down the hole: bait goes on a tip-up beside it, anything else is jigged on the rod
        const bait = F.LURES[lureId].bait;
        m.phase = 'fish'; m.t = 0; m.sink = 0; m.twitched = 9; m.settled = 0; m.v = 0; m.out = m.depth + 1; m.tip = bait;
        m.lp = new THREE.Vector3(m.hx, m.wy - 0.4, m.hz);
        sound.lureIn(0.1, 1);
        if (bait) { tipUp.position.set(m.hx + 0.35, m.wy, m.hz); tipUp.rotation.y = m.yaw; tipUp.visible = true; flag.rotation.z = 0; say('Tip-up set. Watch for the flag.', 2); }
        else say('Down to the bottom. Lift it and let it flutter.', 2);
      }
      return draw(dt, aim, 0, 0, 0);
    }
    if ((m.phase === 'fish' || m.phase === 'take') && m.ice) {
      // Through the ice: the jig hangs under the rod tip; □ lifts it and it flutters back down. Bait sits under the tip-up.
      m.sink = Math.min(1, m.sink + dt / 2);
      if (!m.tip && m.phase === 'fish' && pressStyle) { m.twitched = 0; m.hop = 0.3; }
      if (m.hop > 0) m.hop -= dt;
      m.v = m.hop > 0 ? 0.6 : 0; m.twitched += dt; m.settled = m.v < 0.12 ? m.settled + dt : 0;
      if (held && m.phase === 'fish') { m.reelUp = (m.reelUp ?? 0) + dt; if (m.reelUp > 1) { m.reelUp = 0; tipUp.visible = false; toReady(); say('Reeled up.', 1); return draw(dt, aim, 0, 0, 0); } } else m.reelUp = 0;
      if (m.phase === 'fish') {
        if (m.sink > 0.5) { const list = bite(), rate = list.reduce((s, [, r]) => s + r, 0); if (lesson()) { if (m.t > F.LESSON_WAIT) startTake(list, F.lessonFish(m.piece.body.fish, list, fs.rod, rnd)); } else if (rate > 0 && rnd() < 1 - Math.exp(-rate * dt)) startTake(list); }
      } else {
        const T = m.take, t = m.t;
        while (m.nib < T.nibbles.length && t >= T.nibbles[m.nib]) { m.nib++; m.dip = 0.15; sound.tick?.(); }
        if (T.under && t >= T.under && !m.under) { m.under = true; sound.gulp(1); }
        if (pressStyle && t >= T.window[0]) hookUp(false);   // before the prompt a press does nothing
        else if (t > T.window[1] && !lesson()) {   // learning, it stays on until you press
          if (rnd() < T.self) hookUp(true);
          else { say(m.tip ? 'The flag\'s up but it dropped the bait.' : 'It let go.', 1.8); m.phase = 'fish'; m.under = false; flag.rotation.z = 0; }
        }
        if (m.knock > 0) { m.knock -= dt; bendTo = 0.5 * Math.sin(m.knock * 50); }
      }
      // The flag: a twitch on each nibble, then up.
      flag.rotation.z = m.under ? Math.max(-1.45, flag.rotation.z - dt * 12) : m.dip > 0 ? -0.15 : 0;
      if (m.dip > 0) m.dip -= dt;
      return draw(dt, aim, 0.1, bendTo, 0);
    }
    if (m.phase === 'ready') {
      m.yaw -= aim.x * dt * 0.9;
      m.look = m.yaw;
      if (tilt && owned().length > 1) { const list = owned(); fs.rod = list[(list.indexOf(fs.rod) + (tilt > 0 ? 1 : list.length - 1)) % list.length]; wear(); say(`${F.RODS[fs.rod].name}: ${F.RODS[fs.rod].note}`, 3); }
      if (pressB) { const list = luresFor(fs.rod); if (list.length > 1) { fs.lure = list[(list.indexOf(fs.lure) + 1) % list.length]; wear(); say(`${F.LURES[fs.lure].name} (${fs.lures[fs.lure]}): ${F.LURES[fs.lure].note}`, 3.5); } else say(list.length ? 'That is the only one that goes on this rod.' : 'Nothing for this rod.', 2); }
      if (heldEdge && L) { m.phase = 'load'; m.t = 0; m.charge = 0; m.flyLen = R.kind === 'tenkara' ? R.reach : 4; m.stroke = 0; }
    } else if (m.phase === 'load') {
      m.yaw -= aim.x * dt * 0.9; m.look = m.yaw;
      if (R.kind === 'fly') {
        // False casting: one stroke a second, back then forward; each forward stroke shoots more line.
        const was = m.stroke % 1;
        m.stroke += dt / 1.0;
        if (m.stroke % 1 < was) { m.flyLen = Math.min(R.reach, m.flyLen + 3.2); sound.castLine(0.6); }
        m.charge = Math.min(1, m.flyLen / R.reach);
        if (!held) { const fwd = (m.stroke % 1) >= 0.5; cast(fwd ? m.flyLen : m.flyLen * 0.5, !fwd); }
      } else {
        m.charge = Math.min(1, m.charge + dt / 0.9);   // the rod goes back over the shoulder (rodWants)
        if (!held) cast(castReach());
      }
    } else if (m.phase === 'fly') {
      const k = Math.min(1, m.t / m.flight), to = m.to, ty = wet(to.x, to.z) ? (pieceAt(to.x, to.z)?.y ?? world.height(to.x, to.z)) : world.height(to.x, to.z);
      m.lp = new THREE.Vector3(m.from.x + (to.x - m.from.x) * k, m.from.y + (ty - m.from.y) * k + Math.sin(k * Math.PI) * (2 + m.out * 0.12), m.from.z + (to.z - m.from.z) * k);
      if (k >= 1) splashDown();
    } else if (m.phase === 'bank') {
      if (m.t > 1.2) toReady();
    } else if (m.phase === 'fish' || m.phase === 'take') {
      // The lure in the water: reeled, stripped, drifted or left.
      const flow = m.piece.flow ? F.WATER[m.piece.body.fish].flow : 0, toMe = new THREE.Vector3(m.x - m.lp.x, 0, m.z - m.lp.z), dist = toMe.length();
      toMe.normalize();
      let vx = 0, vz = 0;
      if (flow) { vx += m.piece.flow[0] * flow; vz += m.piece.flow[1] * flow; }
      const strip = L.how === 'strip' || L.how === 'drift';
      if (m.phase === 'fish') {
        if (strip) { if (pressA) { m.pull = 0.25; } }
        if (m.pull > 0) { m.pull -= dt; vx += toMe.x * 1.4; vz += toMe.z * 1.4; m.twitched = 0; }
        if (!strip && held) { vx += toMe.x * R.reel * (L.how === 'still' ? 0.8 : 1); vz += toMe.z * R.reel * (L.how === 'still' ? 0.8 : 1); }
        if (pressStyle) { m.twitched = 0; m.hop = 0.18; if (L.at === 'top') { ring(m.lp.x, m.wy, m.lp.z, 0.08, 0.6); splashUp(m.lp.x, m.wy, m.lp.z, 0.15); sound.lureIn(0.1, dist); } }
        if (m.hop > 0) { m.hop -= dt; vx += toMe.x * 1.6; vz += toMe.z * 1.6; }
      }
      // A tight line holds the lure: it can't drift farther than the line that is out.
      const nx = m.lp.x + vx * dt, nz = m.lp.z + vz * dt, nd = Math.hypot(nx - m.x, nz - m.z);
      if (nd > m.out) { const k = m.out / nd; vx = (m.x + (nx - m.x) * k - m.lp.x) / dt; vz = (m.z + (nz - m.z) * k - m.lp.z) / dt; }
      if (lesson() && m.phase === 'fish') { const to = Math.hypot(m.lp.x + vx * dt - m.x, m.lp.z + vz * dt - m.z); if ((to < 3.5 && to < dist) || !F.castable(m.lp.x + vx * dt, m.lp.z + vz * dt)) vx = vz = 0; }   // and stays in the water for the few seconds it takes
      m.lp.x += vx * dt; m.lp.z += vz * dt; m.out = Math.min(m.out, Math.hypot(m.lp.x - m.x, m.lp.z - m.z) + 0.05);
      const water = vx - (flow ? m.piece.flow[0] * flow : 0), waterZ = vz - (flow ? m.piece.flow[1] * flow : 0);
      m.v = flow && (L.how === 'drift') ? Math.hypot(vx, vz) : Math.hypot(water, waterZ);
      m.twitched += dt; m.settled = m.v < 0.12 ? m.settled + dt : 0;
      m.bankT -= dt;
      if (m.bankT <= 0) { m.bankT = 0.3; m.bank = fromBank(m.lp.x, m.lp.z); m.depth = F.depthAt(m.piece.body.fish, m.bank); const p = pieceAt(m.lp.x, m.lp.z); if (p) { m.piece = p; m.wy = p.y; } }
      m.sink = Math.min(1, m.sink + dt / (L.at === 'deep' ? 2.5 : 1.2));
      tension = held ? 0.25 : 0.05;
      if (m.phase === 'fish') {
        // Back to the bank: reeled in.
        if (dist < 2.2 || !wet(m.lp.x, m.lp.z)) { toReady(); return draw(dt, aim, 0, 0, 0); }
        // Snags: a deep lure dragged through shallow water, anything but a top lure through the weeds.
        const inCover = m.cover && m.v > 0.05 ? F.coverSnag(m.cover, m.lp.x, m.lp.z, lureId) : 0;
        const snag = lesson() ? 0 : (L.at === 'deep' && m.depth < 0.9 && m.v > 0.1 ? 0.06 : 0) + (F.WATER[m.piece.body.fish].weedy && L.at !== 'top' && !L.weedless && m.v > 0.1 ? 0.03 : 0) + inCover;
        if (rnd() < snag * dt) {
          const where = inCover ? { pads: ' in the lily pads', weeds: ' in the weeds', log: ' in the branches of that log', rock: ' on a boulder' }[F.coverNear(m.cover, m.lp.x, m.lp.z).patch.kind] : m.depth < 0.9 ? ' on the bottom' : ' in the weeds';
          m.phase = 'snag'; m.snagTries = 0; m.tree = false; buzz(0.4, 0.2, 120); say(`Snagged${where}. □ tugs, ◯ breaks off.`, 3, '#fca5a5');
        }
        else {
          // The fish in front of you come to it (fishing.js stepSchool); ones farther off still take now and then, a third
          // as often. Until it has sunk to where it swims, a lure draws nothing (and a fish already following waits).
          const ready = m.sink > 0.3 || L.at === 'top', list = ready && !m.starry ? bite() : [], rate = list.reduce((s, [, r]) => s + r, 0) * (m.school ? 0.35 : 1) * (dark() && uses(state, 'rod', 'lamp') ? 2 : 1);
          const learning = lesson(), came = m.school && F.stepSchool(m.school, dt, m.lp, ready && !learning ? F.keenness(list, m.piece.body.fish) : null, rnd);
          m.schooled = true;
          if (m.starry) { /* asleep */ } else if (learning) { if (ready && m.t > F.LESSON_WAIT) startTake(list, F.lessonFish(m.piece.body.fish, list, fs.rod, rnd)); }
          else if (came && ready) { F.restock(m.school, came, rnd); startTake(list, came); }
          else if (rate > 0 && rnd() < 1 - Math.exp(-rate * dt)) startTake(list);
        }
      } else {
        // The take: nibbles on a bobber, then it goes under; a knock on the rod; a rise to a dry fly.
        const T = m.take, t = m.t;
        while (m.nib < T.nibbles.length && t >= T.nibbles[m.nib]) { m.nib++; m.dip = 0.12; ring(m.lp.x, m.wy, m.lp.z, 0.05, 0.4); sound.tick?.(); }
        if (T.under && t >= T.under && !m.under) { m.under = true; ring(m.lp.x, m.wy, m.lp.z, 0.08, 0.8); sound.gulp(dist); }
        if (pressStyle && t >= T.window[0]) hookUp(false);   // before the prompt a press does nothing
        else if (t > T.window[1] && !lesson()) {   // learning, it stays on until you press
          if (rnd() < T.self) hookUp(true);
          else {
            say(T.rise ? 'It came up and went down again.' : 'It let go.', 1.8);
            m.phase = 'fish'; m.under = false;
            if (fishShown) fishShown.visible = false;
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
        if (e.type === 'run' && !m.ice && m.cover?.length && !lesson()) {   // a fish hooked near cover heads back into it
          const [fx, , fz] = fishAt(0), { patch, d } = F.coverNear(m.cover, fx, fz);
          if (patch && patch.kind !== 'rock' && d < 7 && rnd() < 0.65) { const ca = bearing(patch.x, patch.z); s.side = ca < m.fishAng ? 1 : -1; m.forCover = patch; }
          else m.forCover = null;
        }
        if (e.type === 'run' && m.fish.lb > 0.75) { sound.drag?.(); if (s.t < 2) say(m.forCover ? { pads: 'It\'s heading for the pads!', weeds: 'It\'s heading for the weeds!', log: 'It\'s heading for the log!' }[m.forCover.kind] : 'It\'s running!', 1.2); }
        if (e.type === 'run') buzz(0.35 + 0.1 * Math.min(4, m.fish.lb), 0.4, 220);
        if (e.type === 'jump') buzz(1, 0.6, 220);
        if (e.type === 'snapped') buzz(1, 1, 260);
        if (e.type === 'jump' && m.ice) say('Head shakes under the ice. Ease off.', 1.2, '#facc15');
        else if (e.type === 'jump') { m.jumpT = 0.8; ring(...fishAt(0), 0.3, 1.6); splashUp(...fishAt(0), 0.8); m.fell = false; sound.fishOut(m.fight.d); say('It jumped! Ease off.', 1.2, '#facc15'); }
        if (e.type === 'snapped') { lose(); say('Snap! The line parted.', 2.5, '#fca5a5'); toReady(); return draw(dt, aim, 0, 0, 0); }
        if (e.type === 'unhooked') { say(e.why === 'jump' ? 'It threw the hook on the jump.' : 'Slack line: it shook free.', 2.5, '#fca5a5'); toReady(); return draw(dt, aim, 0, 0, 0); }
        if (e.type === 'landed') { land(); }
      }
      if (m.phase === 'fight') {
        if ((m.felt = (m.felt ?? 0) - dt) <= 0) { m.felt = 0.12; buzz(s.run > 0 ? s.tension * 0.55 : 0.05, Math.min(0.7, s.tension * 0.35 + (s.giving ? 0.25 : 0)), 140); }
        // Into the cover: a fish that gets into the pads, the weeds or a log's branches while you let it run (no rod leaned
        // against it) wraps the line round them.
        if (!m.ice && m.cover?.length && !lesson()) {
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
          tension = s.tension; bendTo = Math.min(1.4, s.tension * 1.3);
          if (s.giving) { m.zip = (m.zip ?? 0) - dt; if (m.zip <= 0) { m.zip = 0.05; sound.drag?.(); } }
          if (held) { m.crank = (m.crank ?? 0) - dt; if (m.crank <= 0) { m.crank = 0.09; sound.reel?.(); } }
          const up = s.d < 2.4;
          m.lp = new THREE.Vector3(m.hx, m.wy - (up ? 0.05 : 0.6), m.hz);
          fishShown.visible = up;
          fishShown.position.set(m.hx, m.wy - fishShown.userData.long * 0.3 - 0.25 * Math.max(0, s.d - 1.2), m.hz); fishShown.rotation.set(-1.45, m.yaw + Math.sin(m.t * 9) * 0.3, 0, 'YXZ'); wag(fishShown, dt, 0.08, 16);
          return draw(dt, aim, tension, bendTo, lean);
        }
        // Where the fish is: out along the line, moving off to one side on its runs.
        m.fishAng += (s.run > 0 ? -s.side * 0.07 : -Math.sign(m.fishAng - m.yaw) * 0.02) * dt * (lean * s.side < -0.3 ? 0.4 : 1);
        m.fishAng = m.yaw + Math.max(-0.6, Math.min(0.6, m.fishAng - m.yaw));
        m.look += (m.yaw + (m.fishAng - m.yaw) * 0.6 - 0.14 - m.look) * Math.min(1, dt * 2);   // a little to the right of it, so it jumps clear of the rod
        tension = s.tension; bendTo = Math.min(1.4, s.tension * 1.3);
        if (s.giving) { m.zip = (m.zip ?? 0) - dt; if (m.zip <= 0) { m.zip = 0.05; sound.drag?.(); } }
        if (held) { m.crank = (m.crank ?? 0) - dt; if (m.crank <= 0) { m.crank = 0.09; sound.reel?.(); } }
        if (m.jumpT > 0) m.jumpT -= dt;
        const [fx, fz] = swimFish(dt, s);
        if (rnd() < dt * 3) ring(fx, m.wy, fz, 0.1 + m.fish.lb * 0.03, 0.9);
      }
    } else if (m.phase === 'weeded') {
      // In the cover: the line's stuck fast and the fish is somewhere in there. Tug it out (better with a tired fish), or it
      // breaks you off, or after a while works the hook loose by itself.
      const s = m.fight;
      tension = 0.75; bendTo = 0.8 + 0.1 * Math.sin(m.t * 17);
      m.weedT += dt; if (fishShown) fishShown.visible = false;
      if ((m.felt = (m.felt ?? 0) - dt) <= 0) { m.felt = 0.25; buzz(0.15, 0.3, 120); }
      if (rnd() < dt * 2) ring(m.weedPatch.x + (rnd() - 0.5) * 1.5, m.wy, m.weedPatch.z + (rnd() - 0.5) * 1.5, 0.1, 0.8);
      if (pressStyle) {
        if (rnd() < 0.4 + 0.3 * (1 - s.stamina)) {
          m.phase = 'fight'; s.run = 0; s.rest = 1.2; s.stamina = Math.max(0, s.stamina - 0.1); m.fishAng += (m.fishAng - bearing(m.weedPatch.x, m.weedPatch.z)) > 0 ? 0.15 : -0.15;
          buzz(0.6, 0.4, 150); say('Out of there! Keep it coming.', 1.6, '#86efac');
        } else if (++m.weedTries >= 3 && rnd() < 0.5) { buzz(1, 1, 250); lose(); say('It broke you off in there.', 2.5, '#fca5a5'); toReady(); }
        else { m.knock = 0.3; buzz(0.5, 0.3, 120); say('Still stuck in there.', 1.2); }
      } else if (m.weedT > 9) { say('Gone: it worked the hook loose in there.', 2.5, '#fca5a5'); if (rnd() < 0.5) lose(); toReady(); }
      if (m.knock > 0) { m.knock -= dt; bendTo = 0.5 * Math.sin(m.knock * 50); }
    } else if (m.phase === 'landed') {
      m.lp = fishShown.position.clone();               // in your hands (holdFish)
      if (m.t > 0.6 && pressB && keep()) toReady();
      else if (m.t > 0.6 && (pressA || pressStyle)) { release(); toReady(); }
    }
    return draw(dt, aim, tension, bendTo, lean);
  }
  const fishAt = (up) => { const d = m.fight.d; return [m.x + Math.sin(m.fishAng) * d, (m.wy ?? 0) + up, m.z + Math.cos(m.fishAng) * d]; };

  // ---- How it all moves (Finn, 2026-12-24: "just spend more time on asset and animation and good gameplay"). Looks only: fishing.js and
  // frame() above decide what happens. `body` stands at your eyes and turns with you: the rod, your arms and the auger are placed in it (+x your
  // left, +y up, +z ahead). P is where everything has got to; all of it is eased or on springs, so nothing jumps from one thing to the next. ----
  const wag = (g, dt, far, beat) => { const w = g.userData.wag.value; w.x += (far - w.x) * Math.min(1, dt * 8); w.y += dt * beat; };
  const turnOf = (y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
  const V = (x, y, z) => new THREE.Vector3(x, y, z), square = (y, z) => turnOf(y.normalize(), z.addScaledVector(y, -z.dot(y)).normalize());
  const GRIP = square(V(-0.76, -0.64, 0), V(0.39, -0.46, 0.8)), GRIP2 = square(V(0.76, -0.64, 0), V(-0.39, -0.46, 0.8));   // a fist round the rod, right and left
  const KNOB = square(V(1, 0.1, 0), V(-0.25, 0.15, 1)), CUP = square(V(0, -1, 0), V(0, 0.1, 1)), PALM = square(V(0, 1, -0.2), V(0, 0.2, 1)), CRANK = square(V(-1, 0, 0), V(0, 0, 1));
  const hand = [0, 1].map(() => ({ at: V(0, 0, 0), q: new THREE.Quaternion(), curl: 0.8, thumb: 0.8 })), NONE = V(0, 0, 0), tmp = V(0, 0, 0), tq = new THREE.Quaternion(), te = new THREE.Euler(0, 0, 0, 'YXZ');
  const lerpHand = (h, at, q, curl, k) => { if (k <= 0) return; h.at.lerp(at, k); h.q.slerp(q, k); h.curl += (curl - h.curl) * k; h.thumb += (curl - h.thumb) * k; };
  const inBody = (v, q) => { body.worldToLocal(v); if (q) q.premultiply(tq.copy(body.quaternion).invert()); return v; };

  // Where you want the rod: its angle over level, and how hard you pull it there.
  const back2 = s => Math.tanh(2.2 * Math.sin(s * Math.PI * 2)) / 0.976;      // a fly rod's strokes, one a second: back (+1), a stop, forward (-1), a stop
  function rodWants(aim, tension) {
    const kind = F.RODS[fishing().rod].kind, t = m.t, s = m.fight;
    if (P.strike > 0) return [1.45, 20];                                       // the hook set
    if (m.phase === 'load') return kind === 'fly' ? [1.12 + 0.6 * back2(m.stroke), 24] : [0.42 + 1.5 * (1 - (1 - m.charge) ** 2), 11];
    if (m.phase === 'fly') return t < 0.17 ? [0.22, 21] : t < 0.4 ? [0.3, 14] : [0.42, 5];
    if (m.phase === 'fight' && m.ice) return [0.7 + 0.18 * Math.sin(P.pump) - 0.2 * tension, 7];
    if (m.phase === 'fight') return [0.98 + 0.2 * Math.sin(P.pump) - (s.run > 0 ? 0.3 * tension : 0) + 0.035 * tension * Math.sin(t * 27), m.jumpT > 0 ? 9 : 7];
    if (m.phase === 'weeded' || m.phase === 'snag') return [(m.phase === 'snag' ? 0.6 : 0.95) + (m.knock > 0 ? 0.35 : 0), m.knock > 0 ? 20 : 7];
    if (m.phase === 'landed') return [1.3, 8];
    if (m.ice) return m.hop > 0 ? [0.8, 18] : [m.phase === 'ready' ? 0.2 : 0.28, 6];
    if (m.phase === 'fish' && m.hop > 0) return [0.72, 24];                    // a twitch
    if (m.phase === 'fish' && m.pull > 0) return [0.34, 14];                   // a strip
    if (m.phase === 'fish' && aim.held) return [0.36, 6];
    return [0.42 + 0.012 * Math.sin((m.clock ?? 0) * 1.7), 6];
  }
  function moveRod(dt, aim, tension, bendTo, lean) {
    P.strike -= dt;
    const [want, pull] = rodWants(aim, tension), n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    // The bend is the rod's own spring: the line's pull, and the tip lagging behind the hand.
    for (let i = 0; i < n; i++) {
      P.av += ((want - P.a) * pull * pull - 1.8 * pull * P.av) * h; P.a += P.av * h;
      const to = bendTo + Math.max(-1.1, Math.min(1.1, 0.11 * P.av));
      P.bv += ((to - P.bend) * 484 - 15.4 * P.bv) * h; P.bend += P.bv * h;
    }
    const reeling = aim.held && m.phase === 'fight' && !(m.fight.run > 0);
    P.pump = reeling ? P.pump + dt * 5.7 : P.pump + (Math.round(P.pump / (Math.PI * 2)) * Math.PI * 2 - P.pump) * Math.min(1, dt * 4);
    P.lean += (lean * 0.5 - P.lean) * Math.min(1, dt * 5);
    const toFish = m.phase === 'fight' && !m.ice ? Math.max(-0.6, Math.min(0.6, m.fishAng - (m.look - P.lean))) * Math.min(1, tension * 1.3) : 0;
    P.side += (toFish - P.side) * Math.min(1, dt * 6);
    // Tucked under the right arm while your hands are full of fish; down out of the way for the auger; up from below when it is another rod.
    const full = m.phase === 'landed' ? landT(inBody(m.landFrom.clone())) > 0.3 : !!loose && loose.t < loose.hold;
    P.full = Math.max(0, Math.min(1, P.full + (full ? dt / 0.45 : -dt / 0.35)));
    P.aug = Math.max(0, Math.min(1, P.aug + (m.phase === 'drill' ? dt / 0.4 : -dt / 0.5)));
    P.fwd = Math.max(0, Math.min(1, P.fwd + (m.phase === 'drill' ? dt / 0.7 : -dt / 0.7)));
    P.rise = Math.max(0, P.rise - dt / 0.35);
    const t = (P.a - 0.3) / 1.65, k = smooth(P.full), d = smooth(P.aug), mix = (a, b, c) => { a += (b - a) * k; return a + (c - a) * d; };
    rod.root.position.set(mix(-0.17 - 0.1 * t - 0.08 * P.lean, -0.3, -0.3), mix(-0.31 + 0.21 * t * t, -0.42, -0.95) - 0.55 * smooth(P.rise), mix(0.66 - 0.3 * t, 0.18, 0.1));
    rod.root.rotation.set(-mix(P.a, 0.1, 0.2), mix(-P.lean, -0.75, -0.4), P.lean * 0.5 * (1 - k), 'YXZ');
    for (let i = 0; i < rod.joints.length; i++) rod.joints[i].rotation.set(P.bend * 0.0225 * (i + 0.5) * (1 - k), P.side * 0.026 * (i + 0.5) * (1 - k), 0);
  }

  // Your hands: the right round the grip; the left turning the reel's handle, or on the fly line, or lower down a tenkara rod; both under a fish
  // you hold; both on the auger. P's shares say how far they have gone from one to the other.
  function moveHands(dt, aim) {
    const q = rod.root.quaternion, at = rod.root.position, [r, l] = hand, kind = F.RODS[fishing().rod].kind, c = rod.crank;
    const onRod = (h, x, y, z, turn, curl) => { h.at.set(x, y, z).applyQuaternion(q).add(at); h.q.copy(q).multiply(turn); h.curl = h.thumb = curl; };
    onRod(r, -0.021, -0.018, rod.gripZ, GRIP, 0.85);
    const reeling = !!aim.held && c && ['fish', 'take', 'fight'].includes(m.phase) && !(kind === 'fly' && m.phase !== 'fight');
    P.spin += ((reeling ? 10 : m.phase === 'bank' ? 14 : 0) - P.spin) * Math.min(1, dt * 9); P.turn += P.spin * dt;
    if (c) {
      c.group.rotation.x = P.turn; if (rod.rotor) rod.rotor.rotation.z = P.turn * 2.6;
      onRod(l, c.at.x + 0.004 + c.out * 0.7 + 0.045, c.at.y - c.r * Math.sin(P.turn), c.at.z + c.r * Math.cos(P.turn) - 0.03, KNOB, 0.75);
    } else onRod(l, 0.021, -0.018, -0.13, GRIP2, 0.85);
    if (kind === 'fly') {                            // the line hand: beside the grip, and down and back on a strip
      P.line += ((m.phase === 'fight' ? 0 : 1) - P.line) * Math.min(1, dt * 7); P.strip += ((m.pull > 0 ? 1 : 0) - P.strip) * Math.min(1, dt * (m.pull > 0 ? 16 : 7));
      lerpHand(l, tmp.copy(r.at).add(V(0.17 + 0.05 * P.strip, -0.08 - 0.13 * P.strip, -0.02 - 0.16 * P.strip)), tq.copy(KNOB), 0.8, P.line);
    }
    P.idle += ((m.ice && !reeling && m.phase !== 'fight' && m.phase !== 'landed' ? 1 : 0) - P.idle) * Math.min(1, dt * 6);
    lerpHand(l, V(0.34, -0.55, -0.42), PALM, 0.4, P.idle);   // over a hole one hand does it: the other is down by your side, clear of the hole
    const fish = m.phase === 'landed' ? fishShown : loose?.g;
    if (fish && P.full > 0) {                        // palms up under it: one behind the head, one at the wrist of the tail
      const k = smooth(P.full), long = fish.userData.long, off = m.phase !== 'landed' && loose.t > loose.hold ? loose : null;   // let go, the hands stay where they opened
      const spot = inBody((off?.low ?? fish.position).clone()), fq = tq.copy(body.quaternion).invert().multiply(off?.q ?? fish.quaternion).clone();
      for (const [h, z, curl, s] of [[l, Math.max(0.2 * long, 0.048), 0.42, 1], [r, -Math.max(0.26 * long, 0.05), 0.62, -1]])
        lerpHand(h, V(0, -fish.userData.deepAt(z) * 0.8 - 0.024, z).applyQuaternion(fq).add(spot).add(V(0, 0, -0.035)), CUP, curl, k);
    }
    if (P.aug > 0 && auger?.visible) {
      const k = smooth(P.aug * 1.3);
      auger.updateMatrixWorld(); lerpHand(l, inBody(auger.localToWorld(V(0, 1.165, -0.02))), PALM, 0.3, k); lerpHand(r, inBody(auger.localToWorld(V(0.13, 0.91, 0))).add(V(-0.028, 0, -0.02)), CRANK, 0.85, k);
    }
    for (const i of [0, 1]) arms.lay(i, hand[i].at, hand[i].q, hand[i].curl, hand[i].thumb, NONE);
  }
  // The auger: its point on the ice, going down as you turn it; lifted out and away to your right once you are through.
  function moveAuger(dt, aim) {
    if (P.aug <= 0) { if (auger) auger.visible = false; return; }
    if (!auger) { auger = augerMesh(); scene.add(shown(auger)); }
    P.augSpin += ((m.phase === 'drill' && aim.held ? 9 : 0) - P.augSpin) * Math.min(1, dt * 8);
    const gone = m.phase === 'drill' ? 0 : 1 - smooth(P.aug), r = rightOf(m.look);
    auger.visible = true; auger.rotation.y -= P.augSpin * dt;
    auger.position.set(m.hx - r.x * gone * 1.3, m.wy - 0.3 * Math.min(1, m.drill || 1) * (1 - gone) - gone * 0.5, m.hz - r.z * gone * 1.3);
  }

  // ---- The fish: coming up to a dry fly, fighting, up into your hands, and let go. ----
  function showFish() {                              // the one on the line, made once
    if (fishShown?.userData.fish === m.fish) return;
    if (fishShown) bin(fishShown);
    fishShown = m.fish.star ? starMesh() : fishMesh(m.fish.id, m.fish.inches); fishShown.userData.fish = m.fish; fishShown.visible = false; scene.add(shown(fishShown));
  }
  const farOff = d => 1 + Math.max(0, Math.min(1.6, (d - 3) * 0.14));          // a little big, farther off, to be seen
  function riseFish(dt) {                            // its back rolls over the fly and goes down
    if (m.phase !== 'take' || !m.take.rise || !fishShown) return;
    const k = m.t / 0.7, h = m.look + 1.9, L = fishShown.userData.long, s = 1.3 * farOff(Math.hypot(m.lp.x - m.x, m.lp.z - m.z));
    fishShown.visible = k < 1;
    if (k >= 1) return;
    const go = (k - 0.4) * L * s * 1.3;
    fishShown.scale.setScalar(s); fishShown.position.set(m.lp.x + Math.sin(h) * go, m.wy - L * s * 0.3 + L * s * 0.46 * Math.sin(k * Math.PI), m.lp.z + Math.cos(h) * go);
    fishShown.rotation.set(-0.8 * Math.cos(k * Math.PI), h, 0, 'YXZ'); wag(fishShown, dt, 0.1, 14);
  }
  function swimFish(dt, s) {                         // where it is in the fight, and how it swims, thrashes and jumps
    const close = s.d < 4.5, jump = m.jumpT > 0 ? 1 - m.jumpT / 0.8 : -1, under = !close && jump < 0 && polarOf(state) > 0, g = fishShown, long = g.userData.long;
    const low = close ? -long * 0.12 : under ? -0.35 : -0.2, [fx, , fz] = fishAt(0);
    P.fy = P.fy == null ? low : P.fy + (low - P.fy) * Math.min(1, dt * 5);
    const y = m.wy + P.fy + (jump >= 0 ? Math.sin(jump * Math.PI) * (0.6 + m.fish.lb * 0.05) * farOff(s.d) : 0);
    m.lp = new THREE.Vector3(fx, y, fz);
    g.visible = jump >= 0 || close || under;           // it shows when it jumps, and thrashing on top once it is close; through polarized glasses all along
    if (!m.fell && jump > 0.9) { m.fell = true; ring(fx, m.wy, fz, 0.4, 2); splashUp(fx, m.wy, fz, 1); sound.fishIn(s.d); }
    // Away on a run, off to the side it goes; else turned toward you on the line.
    const yaw = s.run > 0 ? m.fishAng - (s.side || 1) * 1.1 : m.fishAng + Math.PI - 0.5 * Math.sin(m.t * 1.9);
    if (P.fyaw == null || m.t < 0.05) P.fyaw = yaw;
    P.fyaw += Math.atan2(Math.sin(yaw - P.fyaw), Math.cos(yaw - P.fyaw)) * Math.min(1, dt * 5);
    const pitch = jump >= 0 ? -1.0 * Math.cos(jump * Math.PI) : close ? -0.18 : 0, roll = jump >= 0 ? 0.9 * Math.sin(jump * 9) : close ? 0.45 * Math.sin(m.t * 7) : 0;
    P.fp += (pitch - P.fp) * Math.min(1, dt * 14); P.fr += (roll - P.fr) * Math.min(1, dt * 14);
    g.scale.setScalar(farOff(s.d) * (jump >= 0 && !close ? 1 + 0.6 * Math.sin(jump * Math.PI) : 1)); g.position.copy(m.lp); g.rotation.set(P.fp, P.fyaw, P.fr, 'YXZ');
    wag(g, dt, jump >= 0 ? 0.2 : close || s.run > 0 ? 0.13 : 0.07, jump >= 0 ? 30 : close || s.run > 0 ? 20 : 9);
    if (close && jump < 0 && rnd() < dt * 5) splashUp(fx, m.wy, fz, 0.35);
    return [fx, fz];
  }
  const HOLD = new THREE.Quaternion(), UP = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.3, 0.25, 0, 'YXZ'));
  // The clock of that swing: 0.75 s from the water's edge, longer up onto a high bank, or it shoots up.
  const landT = a => { const up = Math.max(0.75, Math.min(1.3, 0.2 * Math.hypot(a.x, a.y, a.z))); return m.t < up ? m.t * 0.75 / up : m.t - up + 0.75; };
  function holdFish(dt) {                            // up on the line, nose first, and laid across your two hands
    if (m.phase !== 'landed') return;
    const a = inBody(m.landFrom.clone()), T = landT(a);
    const g = fishShown, L = g.userData.long, k = smooth(T / 0.75), fq = tq.copy(body.quaternion).invert().multiply(m.landQ).clone();
    const quiet = T < 0.75 ? 0 : 1, kick = quiet * ((T - 0.75) % 2.9 < 0.45 ? Math.sin(((T - 0.75) % 2.9) / 0.45 * Math.PI) : 0) * Math.max(0.25, 1 - T * 0.08);
    const x = 2 * k * (1 - k), i = (1 - k) ** 2, z = 0.4 + 0.42 * L;
    g.position.set(a.x * i + 0.05 * x, a.y * i - 0.12 * x - (0.2 + 0.012 * Math.sin(T * 1.6) - 0.02 * kick) * k * k, a.z * i + 0.95 * x + z * k * k);
    HOLD.setFromEuler(te.set(0.05 * Math.sin(T * 1.4), Math.PI / 2 + 0.16 * Math.sin(T * 0.8), 0.3 + 0.2 * kick * Math.sin(T * 31)));
    fq.slerp(UP, smooth(T / 0.3)).slerp(HOLD, smooth((T - 0.28) / 0.47));
    body.localToWorld(g.position); g.quaternion.copy(body.quaternion).multiply(fq); g.scale.setScalar(1);
    wag(g, dt, T < 0.8 ? 0.16 : 0.012 + 0.13 * kick, T < 0.8 ? 26 : 8 + 22 * kick);
    if (T < 1.4 && rnd() < dt * 40 * (1.4 - T)) { drops.material.size = 0.008; tmp.set(0, -L * 0.13, (rnd() - 0.6) * L * 0.7).applyQuaternion(g.quaternion).add(g.position); drip(tmp.x, tmp.y, tmp.z); }
  }
  // Out of your hands: down to the water ahead of you (or the hole, or the bag), in, and away with a flick of the tail.
  function letGo(kept) {
    if (!fishShown) return;
    if (loose) bin(loose.g);
    const g = fishShown, h = m.look + (rnd() - 0.5) * 0.7, wy = m.wy ?? m.sy ?? world.height(m.x, m.z); fishShown = null;
    let d = 1.1; while (!m.ice && d < 5.5 && !wet(m.x + Math.sin(m.look) * d, m.z + Math.cos(m.look) * d)) d += 0.4;
    d = Math.max(d + 0.3, 2.5);                      // far enough out to be seen going in
    loose = { g, t: 0, h, wy, kept, ice: !!m.ice, hold: kept ? 0.5 : 0.35, air: 0.45, from: g.position.clone(), q: g.quaternion.clone(),
      to: m.ice ? V(m.hx, m.wy - 0.1, m.hz) : V(m.x + Math.sin(m.look) * d, wy - 0.05, m.z + Math.cos(m.look) * d) };
  }
  function looseFish(dt) {
    if (!loose) return;
    const L = loose, t = (L.t += dt), g = L.g, f = dirOf(m.look);
    if (L.kept) {
      const k = smooth(t / L.hold), to = body.localToWorld(V(0.25, -0.8, 0.12));
      g.position.lerpVectors(L.from, to, k); if (t >= L.hold) { bin(g); loose = null; }
      return;
    }
    if (g.userData.star && t > L.hold) { const s = t - L.hold; g.position.y += (0.6 + 9 * s * s) * dt; g.position.x += f.x * 1.5 * dt; g.position.z += f.z * 1.5 * dt; g.rotation.set(0, t * 5, 0); g.scale.setScalar(1 + s * 1.6); if (s > 3.2) { bin(g); loose = null; } return; }   // a star goes home
    const low = L.low = V(L.from.x + f.x * 0.16, L.from.y - 0.14, L.from.z + f.z * 0.16);
    if (t < L.hold) { g.position.lerpVectors(L.from, low, smooth(t / L.hold)); wag(g, dt, 0.05, 10); return; }
    const u = (t - L.hold) / L.air, nose = L.ice ? 1.35 : 0.75;
    if (u < 1) {
      g.position.lerpVectors(low, L.to, u); g.position.y = low.y + (L.to.y - low.y) * u * u + 0.12 * Math.sin(u * Math.PI);
      g.quaternion.copy(L.q).slerp(tq.setFromEuler(te.set(nose, L.h, 0)), smooth(u)); wag(g, dt, 0.14, 24);
      return;
    }
    if (!L.in) { L.in = true; if (!L.ice) ring(L.to.x, L.wy, L.to.z, 0.3, 1.5); splashUp(L.to.x, L.wy, L.to.z, L.ice ? 0.15 : 0.5); sound.fishIn(1.5); if (L.ice) { bin(g); loose = null; return; } }
    const s = t - L.hold - L.air, sp = 2.2 * Math.exp(-s * 1.5) + 1.1 * Math.min(1, s * 2);
    g.position.x += Math.sin(L.h) * sp * dt; g.position.z += Math.cos(L.h) * sp * dt; g.position.y = Math.max(L.wy - 0.5, g.position.y - dt * (s < 0.7 ? 0.03 : 0.35));
    g.rotation.set(0.75 * Math.exp(-s * 4), L.h, 0, 'YXZ'); wag(g, dt, 0.13, 17);
    if (s > 2) { bin(g); loose = null; }
  }

  // ---- What is on the end of the line. Hanging off the rod tip it swings as it would; cast, it goes out in its arc; a bobber rides the water. ----
  const flyX = k => -back2(P.stroke - 0.05 - 0.2 * k) * k * P.out * 0.6, flyY = k => (0.3 * k + 0.5 * Math.sin(k * Math.PI)) * Math.min(1, P.out / 5) - 0.42 * k * Math.max(0, 1 - P.out / 2.5);
  function moveLure(dt, tip) {
    const Lr = lureId && F.LURES[lureId], fly = F.RODS[fishing().rod].kind === 'fly', H = P.hang, loading = m.phase === 'load';
    if (loading && fly) { P.stroke = m.stroke; P.out += (m.flyLen - P.out) * Math.min(1, dt * 5); } else if (m.phase !== 'fly') P.out = 0.4;
    if (!lure) return;
    const d = Math.hypot(lure.position.x - m.x, lure.position.z - m.z), s = Math.max(1.15, Math.min(6, d * (Lr.bait ? 0.27 : fly ? 0.4 : 0.14))), bob = !!Lr.bait;
    const free = m.phase === 'ready' || loading || (m.phase === 'fly' && m.t < 0.16);
    if (m.phase === 'landed' || m.phase === 'drill' || !H.p) { (H.p ??= V(0, 0, 0)).copy(tip).y -= 0.45; H.v = V(0, 0, 0); H.len = 0.45; }
    if (free) {
      const n = Math.max(1, Math.ceil(dt * 120)), h = Math.max(1e-4, dt / n);
      H.len = Math.max(0.45, H.len - (5 + H.len * 5) * dt);
      for (let i = 0; i < n; i++) {
        tmp.copy(H.p); H.v.y -= 9.8 * h; H.v.multiplyScalar(1 - 3.2 * h); H.p.addScaledVector(H.v, h);
        const o = H.p.clone().sub(tip), far = o.length();
        if (far > H.len) { H.p.copy(tip).addScaledVector(o, H.len / far); H.v.copy(H.p).sub(tmp).divideScalar(h).clampLength(0, 7); }
        if (m.sy != null && H.p.y < m.sy + 0.02 && wet(H.p.x, H.p.z)) H.p.y = m.sy + 0.02;
      }
      if (loading && fly) { const f = dirOf(m.look), k = smooth(m.t / 0.25); H.p.lerp(tmp.set(tip.x + f.x * flyX(1), tip.y + flyY(1), tip.z + f.z * flyX(1)), k); if (k >= 1) H.v.set(0, 0, 0); H.len = Math.max(0.45, H.p.distanceTo(tip)); }
    }
    let nose = bob ? 0 : -1.35, yaw = m.look;
    const at = lure.position, wet2 = m.phase === 'fish' || m.phase === 'take' || (m.phase === 'snag' && !m.tree);
    lure.visible = free;
    if (free && m.phase !== 'fly') at.copy(H.p);
    if (m.phase === 'fly') { at.lerpVectors(m.t < 0.16 ? H.p : m.lp, m.lp, smooth(m.t / 0.16)); lure.visible = true; nose = bob ? 0.6 * Math.sin(m.t * 9) : -0.3; }
    else if (m.phase === 'bank') {                     // off the ground and back to you
      const k = smooth((m.t - 0.25) / 0.95); at.lerpVectors(m.lp, tmp.copy(tip).setY(tip.y - 0.45), k); at.y += 1.2 * Math.sin(k * Math.PI); lure.visible = true;
    } else if (m.phase === 'snag' && m.tree) { at.copy(m.lp); lure.visible = true; }
    else if (wet2 && !m.ice) {
      const wave = 0.004 * Math.sin((m.clock ?? 0) * 2.3 + m.lp.x) * s, top = bob || Lr.at === 'top';
      const want = bob ? (m.under ? -0.16 * s : m.dip > 0 ? -0.034 * s : 0.004) + wave : top ? 0.006 + wave : -0.02 - 0.3 * m.sink;
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
      if (m.t < 0.05 && m.phase === 'fish' && !P.wetAt) { P.wetAt = true; P.by = bob ? -0.05 * s : 0; P.bobV = 0; }
      for (let i = 0; i < n; i++) { P.bobV += ((want - P.by) * 324 - 16 * P.bobV) * h; P.by += P.bobV * h; }
      at.set(m.lp.x, m.wy + (top ? P.by : want), m.lp.z);
      yaw = Math.atan2(m.x - m.lp.x, m.z - m.lp.z); nose = bob ? Math.min(0.7, m.v * 0.5) + (m.dip > 0 ? 0.35 : 0) + (m.under ? 0.5 : 0) + 0.05 * Math.sin((m.clock ?? 0) * 1.9) : m.hop > 0 ? -0.5 : 0;
      lure.visible = top ? !(m.phase === 'take' && (m.take?.rise || (m.under && P.by < -0.12 * s))) : m.sink < 0.45 || polarOf(state) > 0;
      if (top && m.v > 0.3 && m.phase === 'fish' && (P.wake -= dt) <= 0) { P.wake = 0.22; ring(m.lp.x, m.wy, m.lp.z, 0.05, 0.5); }
    }
    if (!wet2) P.wetAt = false;
    if (!free && m.phase !== 'landed' && m.phase !== 'drill') { H.p.copy(m.phase === 'fight' || m.phase === 'weeded' ? m.lp : at); H.v.set(0, 0, 0); H.len = Math.max(0.45, H.p.distanceTo(tip)); }
    if (m.ice && (m.phase === 'fish' || m.phase === 'take' || m.phase === 'fight')) { lure.visible = false; H.p.set(m.hx, m.wy + 0.05, m.hz); H.len = Math.max(0.45, H.p.distanceTo(tip)); }
    P.nose += (nose - P.nose) * Math.min(1, dt * 14);
    lure.scale.setScalar(s); lure.rotation.set(P.nose, yaw, 0, 'YXZ');
    if (lure.userData.below) lure.userData.below.visible = !wet2;
    if (lure.userData.blade) lure.userData.blade.rotation.z += dt * (free ? 3 : 6 + m.v * 26);
  }

  // The line: off the reel, through each guide, and from the tip out to the lure or the fish. How far each point stands off the straight way is
  // eased, so a slack line comes tight and a fly line's loop lies down, and never jumps.
  const offs = new Float32Array(SPAN * 3);
  function moveLine(dt, tip, tension) {
    const Lr = lureId && F.LURES[lureId], R = F.RODS[fishing().rod], pos = lineGeo.attributes.position.array, f = dirOf(m.look), fly = R.kind === 'fly';
    tmp.copy(rod.spool); rod.root.localToWorld(tmp); if (rod.reel === 'none') tmp.copy(tip); else if (fly && P.line > 0.5) body.localToWorld(tmp.copy(hand[1].at));   // a fly line comes out of your line hand
    pos[0] = tmp.x; pos[1] = tmp.y; pos[2] = tmp.z;
    for (let i = 0; i < 8; i++) { const j = rod.joints[i], g = j.userData.guide; if (g) j.localToWorld(tmp.copy(g)); else tmp.copy(tip); pos.set([tmp.x, tmp.y, tmp.z], (i + 1) * 3); }
    const a = tmp.clone(), end = V(0, 0, 0), fought = m.phase === 'fight' || m.phase === 'landed';
    if (fought && fishShown?.visible) { fishShown.updateMatrixWorld(); fishShown.localToWorld(end.copy(fishShown.userData.mouth)); }
    else if (m.ice && ['fish', 'take', 'fight'].includes(m.phase) && !(m.tip && m.phase !== 'fight')) end.set(m.hx, m.wy + 0.01, m.hz);
    else if (m.phase === 'fight' || m.phase === 'weeded' || (m.phase === 'take' && m.take.rise)) end.copy(m.lp);
    else if (lure && !(m.ice && m.phase !== 'ready')) { end.copy(lure.position); if (Lr.bait) end.y += 0.055 * lure.scale.x; }
    else end.copy(a).y -= 0.35;
    const cast = m.phase === 'fly' ? Math.min(1, m.t / m.flight) : 1, load = m.phase === 'load' && fly ? smooth(m.t / 0.25) : 0;
    const sag = ['ready', 'load', 'drill'].includes(m.phase) ? 0 : Math.max(0, 1 - tension * 1.6) * Math.min(1.5, a.distanceTo(end) * 0.06) * (cast < 1 ? (fly ? -0.9 : -0.25) * (1 - cast) : 1);
    const quick = Math.min(1, dt * (load ? 40 : 9)), low = m.wy != null && !m.ice && m.phase !== 'fly' && m.phase !== 'ready' && m.phase !== 'load' && m.phase !== 'landed';
    for (let i = 0; i < SPAN; i++) {
      const k = i / (SPAN - 1), o = i * 3, w = (GUIDES + i) * 3, dx = load * (flyX(k) - k * flyX(1));
      offs[o] += (dx * f.x - offs[o]) * quick; offs[o + 1] += (load * (flyY(k) - k * flyY(1)) - Math.sin(k * Math.PI) * sag - offs[o + 1]) * quick; offs[o + 2] += (dx * f.z - offs[o + 2]) * quick;
      pos[w] = a.x + (end.x - a.x) * k + offs[o]; pos[w + 2] = a.z + (end.z - a.z) * k + offs[o + 2];
      const y = a.y + (end.y - a.y) * k + offs[o + 1];
      pos[w + 1] = low && k > 0.3 && y < m.wy && k < 0.97 ? m.wy + 0.004 : y;   // slack line lies on the water
    }
    lineGeo.attributes.position.needsUpdate = true;
    line.visible = m.phase !== 'drill' && P.aug < 0.6;
  }

  // Water thrown up and dripping: one cloud of points for all of it.
  const DROPS = 90, dropAt = Array.from({ length: DROPS }, () => ({ t: 0, x: 0, y: -99, z: 0, u: 0, v: 0, w: 0 })), dropGeo = new THREE.BufferGeometry();
  dropGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(DROPS * 3).fill(-99), 3));
  const drops = new THREE.Points(dropGeo, new THREE.PointsMaterial({ color: 0xeaf4f8, size: 0.022, transparent: true, opacity: 0.85, depthWrite: false }));
  drops.frustumCulled = false; drops.visible = false; scene.add(drops);
  let dropN = 0;
  const drip = (x, y, z, u = 0, v = 0, w = 0) => { const d = dropAt[dropN = (dropN + 1) % DROPS]; Object.assign(d, { t: 1.1, x, y, z, u, v, w }); drops.visible = true; };
  function splashUp(x, y, z, big) {
    const d = Math.hypot(x - m.x, z - m.z); drops.material.size = 0.022 * farOff(d) * Math.min(1, 0.3 + d / 5); big *= 0.6 + 0.4 * farOff(d);
    for (let i = 0, n = Math.round(6 + 26 * big); i < n; i++) { const a = rnd() * Math.PI * 2, out = (0.25 + rnd() * 0.9) * (0.4 + big), r = 0.05 * big; drip(x + Math.sin(a) * r, y + 0.01, z + Math.cos(a) * r, Math.sin(a) * out, (1 + rnd() * 1.5) * (0.55 + big), Math.cos(a) * out); }
  }
  function moveDrops(dt) {
    if (!drops.visible) return;
    const p = dropGeo.attributes.position.array, floor = m.wy ?? m.sy ?? -99; let any = false;
    dropAt.forEach((d, i) => {
      if (d.t > 0) { d.t -= dt; d.v -= 9.8 * dt; d.x += d.u * dt; d.y += d.v * dt; d.z += d.w * dt; if (d.y < floor - 0.01) d.t = 0; any ||= d.t > 0; }
      p[i * 3] = d.x; p[i * 3 + 1] = d.t > 0 ? d.y : -99; p[i * 3 + 2] = d.z;
    });
    dropGeo.attributes.position.needsUpdate = true; drops.visible = any;
  }

  // The water's life: a hatch's bugs dancing over it and fish rising to them.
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
        f.rose = m.clock; ring(f.x, wy, f.z, 0.06, 0.9); if (Math.hypot(f.x - m.x, f.z - m.z) < 14) sound.lureIn(0.1, Math.hypot(f.x - m.x, f.z - m.z) + 6);
      }
    }
  }

  // ---- Drawing: the camera at your eyes, the rod in your hands, the line from its tip, rings, HUD. ----
  function draw(dt, aim, tension, bendTo, lean) {
    stars(dt);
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
        if (!g) { g = fishMesh(f.id, f.inches); g.scale.setScalar(1.4); g.children[0].castShadow = false; scene.add(g); seen.set(f, g); }   // drawn a little big, to read through the water
        const floor = world.height(f.x, f.z) + 0.04 * f.inches * 0.0254 * 10;   // the drawn bed is shallower than the fishing's depth: keep above it
        g.position.set(f.x, Math.max(Math.min(floor, wy - 0.08), wy - f.down), f.z);
        g.rotation.set(0, f.h, 0); wag(g, dt, f.mode === 'follow' ? 0.1 : 0.06, f.mode === 'follow' ? 14 : 7);
      }
    }
    // The view: looking where the rod points, down at the water; a fish held up pulls the eyes down to it.
    const lookPitch = m.phase === 'drill' ? -0.8 : m.phase === 'landed' ? -0.32 : loose?.g.userData.star ? Math.min(0.55, -0.35 + 0.55 * loose.t) : loose && !loose.kept ? -0.5 : m.phase === 'fight' ? Math.max(-0.5, Math.atan2((m.lp?.y ?? eye.y) - eye.y, Math.max(1, m.fight.d)) * 0.7 - 0.05) : m.pitch + Math.max(-0.3, Math.min(0.3, (aim.y || 0) * 0.3));
    m.cp = (m.cp ?? lookPitch) + (lookPitch - (m.cp ?? lookPitch)) * Math.min(1, dt * 4);
    const L = new THREE.Vector3(Math.sin(m.look) * Math.cos(m.cp), Math.sin(m.cp), Math.cos(m.look) * Math.cos(m.cp));
    camera.position.copy(eye); camera.lookAt(eye.clone().add(L));
    if (camera.fov !== 62) { camera.fov = 62; camera.updateProjectionMatrix(); }
    // Your body at your eyes, the rod in your hands, the fish, the lure and the line between them, each after what it hangs on.
    body.position.copy(eye); body.rotation.y = m.look;
    moveRod(dt, aim, tension, bendTo, lean);
    body.updateMatrixWorld(true);
    moveAuger(dt, aim); riseFish(dt); holdFish(dt); looseFish(dt);
    moveHands(dt, aim);
    const tip = rod.end.getWorldPosition(new THREE.Vector3()), Lr = lureId && F.LURES[lureId];
    drawWater(dt);
    moveLure(dt, tip); moveLine(dt, tip, tension); moveDrops(dt);
    // Where a cast will land, while loading.
    target.visible = !m.ice && (m.phase === 'load' || m.phase === 'ready');
    if (target.visible) {
      const d = m.phase === 'load' ? castReach() : R.kind === 'fly' ? 4 : R.reach * 0.3, tx = m.x + Math.sin(m.yaw) * d, tz = m.z + Math.cos(m.yaw) * d;
      const p = F.castable(tx, tz);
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
    else if (lesson()) c = '';                       // the lesson says it (teachNow)
    else if (m.phase === 'take') { c = 'A nibble…'; cue.style.color = '#fff'; }
    else if (m.phase === 'fight') { c = m.fight.run > 0 && m.fight.tension > 0.45 ? (m.fight.giving ? 'Running: ease off' : 'Running') : ''; cue.style.color = '#fff'; }
    cue.textContent = c;
    teachNow(pad, canSet);
    const out = m.ice ? ` · on the ice, ${US.feet(m.depth)} deep` : m.phase === 'fish' || m.phase === 'take' ? ` · ${US.feet(Math.hypot(m.lp.x - m.x, m.lp.z - m.z))} out, ${US.feet(m.depth)} deep` : '';
    const caught = F.EVERYWHERE.filter(id => fs.caught[id]).length;
    panel.textContent = [`Fishing ${m.piece?.body.name || `a ${F.WATER[m.kind].name}`} · ${R.name}${Lr ? ` · ${Lr.name}${Lr.bait || fs.lures[lureId] < 10 ? ` (${fs.lures[lureId]})` : ''}` : ' · nothing tied on'}${out}`,
      m.phase === 'fight' ? `${F.FISH[m.fish.id] && m.fish.lb > 3 ? 'A big one' : 'A fish'} on · line ${Math.round(Math.min(1.2, tension) * 100)}% of what it holds`
        : `${fs.total} caught · ${caught}/${F.EVERYWHERE.length} kinds${LUNKER ? ` · ${LUNKER.name} lives in ${LUNKER.body}` : ''}`].join('\n');
  }

  // The lesson's step just now: [button, what to do, a word more]. Nothing while the big button to set the hook is up.
  function step(k, on) {
    const R = F.RODS[fishing().rod], L = lureId && F.LURES[lureId], s = m.fight;
    if (!L) return null;
    if (m.phase === 'drill') return [k.a, 'Hold to drill', 'Down through the ice'];
    if (m.phase === 'ready') return m.ice ? [k.a, 'Drop it down the hole', ''] : [k.a, 'Hold to pull the rod back', `${k.st} turns you`];
    if (m.phase === 'load') {
      if (R.kind === 'fly') return m.stroke % 1 >= 0.5 ? [k.a, 'Let go now', 'As the rod comes forward'] : [k.a, 'Keep holding', 'Let go as the rod comes forward'];
      return m.charge < 0.4 ? [k.a, 'Keep holding', 'Farther back, farther out'] : [k.a, 'Let go to cast', 'The gold ring is where it lands'];
    }
    if (m.phase === 'fish') {
      const how = m.ice ? (L.bait ? 'still' : 'jig') : L.how;
      if (how === 'still') return ['', 'Wait for a bite', m.ice && L.bait ? 'Watch the flag' : L.bait ? 'Watch the bobber' : 'Let it sit'];
      if (how === 'drift') return ['', 'Let it drift', 'Something will come up for it'];
      if (how === 'jig') return [k.s, 'Lift it, and let it drop', 'They take it on the way down'];
      return [k.a, how === 'strip' ? 'Tap to pull it in' : 'Hold to reel it past them', 'Wait for the knock'];
    }
    if (m.phase === 'take') return on ? null : ['', 'A nibble. Not yet', m.ice ? 'Wait for the flag' : 'Wait for the bobber to go under'];
    if (m.phase === 'fight') {
      const far = `${US.feet(Math.max(0, s.d - 2))} to go`;
      if (s.jump > 0) return [k.a, 'Let go!', 'It\'s in the air'];
      return s.run > 0 ? [k.a, 'Let go!', 'It\'s running. Let it tire itself out'] : [k.a, 'Hold to reel it in', far];
    }
    if (m.phase === 'landed') return m.t > 0.6 ? [k.a, 'Let it go', `or ${k.t} keeps it, to cook over a fire`] : null;
    return null;
  }
  const keysOf = pad => pad ? { a: '✕', s: '□', t: '△', lr: 'L1 R1', o: '◯', st: 'Stick' } : document.body.classList.contains('touching') ? { a: 'Cast', s: 'Set', t: 'Lure', lr: 'Rod ◀ ▶', o: 'Menu', st: 'Stick' } : { a: 'Space', s: 'R', t: '2', lr: 'Q E', o: 'Esc', st: 'A D' };
  let told = '';
  function teachNow(pad, on) {
    const now = lesson() || (m.phase === 'landed' && m.learnt) ? step(keysOf(pad), on) : null, words = now ? now.join('|') : '';
    if (words === told) return;                      // written only when it changes
    told = words; coach.style.display = now ? 'block' : 'none';
    if (!now) return;
    const letGo = /^(Let go|A nibble)/.test(now[1]), color = letGo ? '#facc15' : '#93c5fd';
    coachKey.style.display = now[0] ? 'block' : 'none'; coachKey.textContent = now[0]; coachKey.style.color = coachKey.style.borderColor = color; coachKey.style.opacity = letGo ? 0.45 : 1;
    coachSay.textContent = now[1]; coachSay.style.color = letGo ? color : '#fff'; coachMore.textContent = now[2]; coachMore.style.display = now[2] ? 'block' : 'none';
  }

  // What the controls are just now, for the line along the bottom.
  function help(pad) {
    if (!m) return '';
    const R = F.RODS[fishing().rod], Lr = lureId && F.LURES[lureId], k = keysOf(pad);
    if (lesson() || m.learnt) return m.phase === 'ready' ? `${k.o} pack up` : m.phase === 'load' ? `${k.o} cancel cast` : '';   // the lesson has the rest of it (step)
    if (m.phase === 'drill') return `Hold ${k.a} to drill · ${k.o} pack up`;
    if (m.ice && m.phase === 'ready') return `${k.a} ${Lr?.bait ? 'sets a tip-up' : 'drops it down the hole'} · ${k.t} lure · ${k.lr} rod · ${k.o} pack up`;
    if (m.ice && (m.phase === 'fish' || m.phase === 'take')) return Lr.bait ? `Watch the flag: ${k.s} when the button comes up · hold ${k.a} to pull it up` : `${k.s} lifts it, then let it flutter · ${k.s} sets the hook on a knock · hold ${k.a} to reel up`;
    if (m.phase === 'ready') return `${k.st} aim · hold ${k.a} to ${R.kind === 'fly' ? 'false-cast, let go on the forward stroke' : 'load the rod, let go to cast'} · ${k.t} lure · ${k.lr} rod · ${k.o} pack up`;
    if (m.phase === 'load') return R.kind === 'fly' ? `Let go of ${k.a} on the forward stroke · each stroke shoots more line · ${k.o} cancel cast` : `Let go of ${k.a} to cast · the gold ring is where it lands · ${k.o} cancel cast`;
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
    return { spot, where: `${spot.ice ? 'on the ice of ' : ''}${spot.body.name || `a ${F.WATER[spot.body.fish].name}`}`, note: `${R.name}${fs.lure ? ` · ${F.LURES[fs.lure].name}` : ''} · ${fs.total} caught so far` };
  }
  return { start, stop, back, frame, help, offer, teach, busy: () => !!m, get phase() { return m?.phase; }, get now() { return m; }, get shown() { return { body, rod, arms, lure, fish: fishShown, loose }; } };   // now: the outing, for poking at from the console; shown: what is drawn
}
