// Things to do off the bike: disc golf, the biathlon range, and coffee outside. While one is going the
// bike waits (main.js stops riding it) and this file moves the camera, reads the aim and draws the HUD.
//
// Aiming is the same everywhere: left/right (A D, or the left stick) turns, up/down (W S, or the stick)
// raises and lowers the aim, and holding Space or Cross draws up the power, which rises to full and
// falls back, so let go near the top. Esc or Circle gives up and gets back on the bike.
import * as THREE from 'three';
import * as world from './world.js';
import { HOLES, COURSE_PAR, RANGE, KENDAMA, CAFE, LOST, viewAt } from './venues.js';
import { DISCS, SLINGS, LOST_DISCS, PRIZE_SLING, freshGear } from './gear.js';
import { launch, step, passBy } from './throws.js';
import { COFFEE_LASTS } from './economy.js';
import * as KD from './kendama.js';

const MISS = 10;              // seconds added in the biathlon for each can left standing
const TAP_IN = 2.5;           // a disc this close to the basket is tapped in for one more throw
const TURN = 7, FAR = 500;    // metres: round the flag post; how far from the range the biathlon is given up
const BREW = 7;               // seconds to brew a pot
// Kendama goals, in the order to learn them (kendama.js), as [id, name]. Each pays the first time.
export const TRICKS = KD.GOALS;
// The goals done: state.kendamaDone, made from the first kendama game's count of tricks in order for old saves.
export function kendamaDone(state) {
  if (!Array.isArray(state.kendamaDone)) state.kendamaDone = KD.OLD_TRICKS.slice(0, state.kendama ?? 0).filter(Boolean);
  state.kendama = state.kendamaDone.length;
  return state.kendamaDone;
}
const RIVAL = 'Dot';         // the café regular who plays dominoes

export function createActivities({ scene, camera, bike, state, save, earn, toast, sound, setRider, park }) {
  const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const put = (geo, color, x, y, z, parent = scene) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  const ground = (x, z) => world.height(x, z);

  // ---- The disc golf course: a concrete tee pad and a numbered post at each tee, a basket at each hole. ----
  HOLES.forEach((h, i) => {
    const [tx, tz] = h.tee, [bx, bz] = h.basket, toward = Math.atan2(bx - tx, bz - tz);
    put(new THREE.BoxGeometry(1.3, 0.1, 2.6), 0xb9b4a8, tx, ground(tx, tz) + 0.03, tz).rotation.y = toward;
    const sign = put(new THREE.BoxGeometry(0.5, 0.35, 0.05), 0x2e7d4f, tx + Math.cos(toward) * 1.3, ground(tx, tz) + 1.1, tz - Math.sin(toward) * 1.3);
    sign.rotation.y = toward;
    put(new THREE.BoxGeometry(0.06, 1, 0.06), 0x6b4f33, sign.position.x, ground(tx, tz) + 0.5, sign.position.z);
    // Little white pips on the sign say which hole it is.
    for (let k = 0; k <= i; k++) put(new THREE.BoxGeometry(0.05, 0.05, 0.06), 0xffffff, sign.position.x + Math.cos(toward) * (k - i / 2) * 0.08, ground(tx, tz) + 1.12, sign.position.z - Math.sin(toward) * (k - i / 2) * 0.08);
    const y = ground(bx, bz);
    put(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), 0x9aa0a6, bx, y + 0.75, bz);
    put(new THREE.CylinderGeometry(0.32, 0.28, 0.2, 12, 1, true), 0xc9ced4, bx, y + 0.62, bz).material.side = THREE.DoubleSide;
    put(new THREE.CylinderGeometry(0.29, 0.29, 0.02, 12), 0xc9ced4, bx, y + 0.53, bz);
    put(new THREE.CylinderGeometry(0.3, 0.12, 0.5, 10, 1, true), 0xdfe3e7, bx, y + 1.05, bz).material.wireframe = true;   // the chains
    put(new THREE.TorusGeometry(0.31, 0.03, 5, 14).rotateX(Math.PI / 2), 0xf2c531, bx, y + 1.32, bz);
  });

  // ---- The biathlon range: a mat, a rail with five cans, and a flag post round the trail. ----
  const cans = [];
  if (RANGE) {
    const { mat, rail, facing, turn } = RANGE, cx = Math.cos(facing), cz = -Math.sin(facing);
    put(new THREE.BoxGeometry(1.6, 0.05, 2.2), 0x3f7a4a, mat[0], ground(...mat) + 0.03, mat[1]).rotation.y = facing;
    const y = ground(...rail);
    for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.1, 1, 0.1), 0x6b4f33, rail[0] + cx * s * 1.9, y + 0.5, rail[1] + cz * s * 1.9);
    put(new THREE.BoxGeometry(4, 0.08, 0.16), 0x7a5a3a, rail[0], y + 0.99, rail[1]).rotation.y = facing;
    // A bank of earth behind the cans stops the stones.
    put(new THREE.BoxGeometry(6, 1.8, 1.2), 0x6e5a3e, rail[0] + Math.sin(facing) * 4, y + 0.6, rail[1] + Math.cos(facing) * 4).rotation.y = facing;
    for (const [x, cy, z] of RANGE.cans) cans.push(put(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 8), 0xc23a3a, x, cy + 0.06, z));
    const ty = ground(...turn);
    put(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), 0xdddddd, turn[0], ty + 1.6, turn[1]);
    put(new THREE.BoxGeometry(0.03, 0.5, 0.8), 0xdc2626, turn[0], ty + 2.9, turn[1] + 0.4);
  }
  // ---- Kendama by the lake: a bench at the water's edge. ----
  if (KENDAMA) {
    const { x, z, facing } = KENDAMA, y = ground(x, z), cx = Math.cos(facing), cz = -Math.sin(facing);
    put(new THREE.BoxGeometry(1.6, 0.06, 0.4), 0x8a6a45, x - Math.sin(facing) * 0.6, y + 0.45, z - Math.cos(facing) * 0.6).rotation.y = facing;
    for (const k of [-0.65, 0.65]) put(new THREE.BoxGeometry(0.08, 0.45, 0.36), 0x6b4f33, x - Math.sin(facing) * 0.6 + cx * k, y + 0.22, z - Math.cos(facing) * 0.6 + cz * k).rotation.y = facing;
  }
  // ---- Dominoes outside the café: a round table, a chair each end, and Dot in the far one. ----
  const fwdX = Math.sin(CAFE.facing), fwdZ = Math.cos(CAFE.facing), cafeY = ground(CAFE.x, CAFE.z);
  {
    const { x, z, facing } = CAFE, y = cafeY;
    put(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 16), 0xf2efe6, x, y + 0.74, z);
    put(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 6), 0x3b3b3b, x, y + 0.36, z);
    put(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 10), 0x3b3b3b, x, y + 0.015, z);
    for (const s of [-1, 1]) {                    // the chairs, backs away from the table
      const cx = x + fwdX * s * 0.8, cz = z + fwdZ * s * 0.8;
      put(new THREE.BoxGeometry(0.42, 0.04, 0.42), 0x2e5e8c, cx, y + 0.45, cz).rotation.y = facing;
      put(new THREE.BoxGeometry(0.42, 0.45, 0.04), 0x2e5e8c, cx + fwdX * s * 0.2, y + 0.7, cz + fwdZ * s * 0.2).rotation.y = facing;
      for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(new THREE.BoxGeometry(0.03, 0.45, 0.03), 0x3b3b3b, cx + fwdX * a * 0.18 + fwdZ * b * 0.18, y + 0.22, cz + fwdZ * a * 0.18 - fwdX * b * 0.18);
    }
    // Dot: sat in the far chair, facing you, cardigan, grey bun.
    const dot = new THREE.Group();
    put(new THREE.CylinderGeometry(0.17, 0.19, 0.55, 8), 0xa0522d, 0, 0.75, 0, dot);
    put(new THREE.SphereGeometry(0.115, 10, 8), 0xe0b48f, 0, 1.15, 0, dot);
    put(new THREE.SphereGeometry(0.12, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xb8b8b8, 0, 1.18, -0.01, dot);
    put(new THREE.SphereGeometry(0.06, 8, 6), 0xb8b8b8, 0, 1.22, -0.11, dot);
    for (const k of [-1, 1]) put(new THREE.SphereGeometry(0.014, 6, 4), 0x1c1c1c, k * 0.04, 1.16, 0.105, dot);   // eyes, so you can tell she faces you
    for (const k of [-1, 1]) {
      put(new THREE.BoxGeometry(0.11, 0.1, 0.4), 0x3b4252, k * 0.09, 0.5, 0.2, dot);           // thighs, forward
      put(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 6), 0x3b4252, k * 0.09, 0.25, 0.38, dot); // shins
      put(new THREE.CylinderGeometry(0.045, 0.04, 0.38, 6).rotateX(-1.1), 0xa0522d, k * 0.2, 0.86, 0.13, dot);   // forearms to the table
    }
    dot.position.set(x + fwdX * 0.85, y, z + fwdZ * 0.85);
    dot.rotation.y = facing + Math.PI;
    scene.add(dot);
    // A few tiles left face down on the table, and a short line of them.
    for (let k = 0; k < 6; k++) put(new THREE.BoxGeometry(0.05, 0.012, 0.1), 0xf4efe2, x - fwdX * 0.05 + fwdZ * (k - 2.5) * 0.06, y + 0.766, z - fwdZ * 0.05 - fwdX * (k - 2.5) * 0.06).rotation.y = facing;
  }
  const setCans = up => cans.forEach((c, i) => { const [x, y, z] = RANGE.cans[i]; c.position.set(x, y + 0.06, z); c.rotation.set(0, 0, 0); c.userData.down = !up; c.userData.fall = 0; });

  // A beam of light over the basket being played, so it can be found from the tee.
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 40, 6), new THREE.MeshBasicMaterial({ color: 0xf2c531, transparent: true, opacity: 0.45, fog: false }));
  beam.visible = false;
  scene.add(beam);

  // ---- You, on foot: boots, legs, a jersey, a helmet, and a right arm that throws. ----
  const me = new THREE.Group(), arm = new THREE.Group();
  for (const s of [-1, 1]) { put(new THREE.CylinderGeometry(0.07, 0.06, 0.85, 6), 0x3b4252, s * 0.1, 0.45, 0, me); put(new THREE.BoxGeometry(0.11, 0.08, 0.26), 0x2b2b2b, s * 0.1, 0.04, 0.04, me); }
  put(new THREE.CylinderGeometry(0.19, 0.17, 0.6, 8), 0x2f6fa8, 0, 1.15, 0, me);
  put(new THREE.SphereGeometry(0.12, 10, 8), 0xd9a47a, 0, 1.58, 0, me);
  put(new THREE.SphereGeometry(0.14, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xe8742c, 0, 1.62, 0, me);
  put(new THREE.CylinderGeometry(0.045, 0.04, 0.6, 6).translate(0, -0.3, 0), 0x2f6fa8, -0.24, 0, 0, me).position.y = 1.4;   // left arm hangs
  arm.position.set(0.24, 1.4, 0);
  put(new THREE.CylinderGeometry(0.045, 0.04, 0.6, 6).translate(0, -0.3, 0), 0x2f6fa8, 0, 0, 0, arm);
  const held = put(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 14), 0xf2c531, 0, -0.62, 0.05, arm);   // a disc, or the slingshot's pouch
  me.add(arm);
  // The kendama, at real size, in the hand's frame (kendama.js): the ken spike up with the hand at 0, the
  // sarado across it 5 cm up (big cup to the left), the base cup at the bottom; the tama with its hole.
  const kd = new THREE.Group(), kenG = new THREE.Group(), tamaG = new THREE.Group();
  const WOOD = 0xd8b98a, INSIDE = 0x6b4f33;
  put(new THREE.CylinderGeometry(0.013, 0.012, 0.13, 10), WOOD, 0, -0.015, 0, kenG);                          // handle
  put(new THREE.CylinderGeometry(0.017, 0.017, 0.095, 10).rotateZ(Math.PI / 2), WOOD, -0.0025, KD.SPOTS.big.local[1], 0, kenG);   // sarado
  put(new THREE.CylinderGeometry(0.025, 0.019, 0.018, 12).rotateZ(Math.PI / 2), WOOD, -0.052, 0.05, 0, kenG);  // big cup
  put(new THREE.CircleGeometry(0.02, 12).rotateY(-Math.PI / 2), INSIDE, -0.0615, 0.05, 0, kenG);
  put(new THREE.CylinderGeometry(0.019, 0.021, 0.016, 12).rotateZ(-Math.PI / 2), WOOD, 0.046, 0.05, 0, kenG);   // small cup
  put(new THREE.CircleGeometry(0.015, 12).rotateY(Math.PI / 2), INSIDE, 0.0545, 0.05, 0, kenG);
  put(new THREE.ConeGeometry(0.011, 0.1, 10), WOOD, 0, 0.115, 0, kenG);                                        // spike
  put(new THREE.CylinderGeometry(0.016, 0.022, 0.02, 12), WOOD, 0, -0.088, 0, kenG);                           // base cup
  put(new THREE.CircleGeometry(0.013, 12).rotateX(Math.PI / 2), INSIDE, 0, -0.0985, 0, kenG);
  put(new THREE.SphereGeometry(0.03, 16, 12), 0xc23a3a, 0, 0, 0, tamaG);
  put(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 10), 0x1b1b1b, 0, -0.0285, 0, tamaG);                    // the hole, down when it is not turned
  const stringLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(14)].map(() => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: 0xf1efe8 }));
  stringLine.frustumCulled = false;
  // A ring round the cup or spike being aimed at: faint while it is picked, bright green once the tama can be met.
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.034, 0.042, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthTest: false, side: THREE.DoubleSide }));
  ring.renderOrder = 5;
  // Wood dust thrown up by a catch.
  const dust = [...Array(10)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.006, 5, 4), new THREE.MeshBasicMaterial({ color: 0xe9dcc0, transparent: true })); m.visible = false; m.userData.v = new THREE.Vector3(); return m; });
  const rope = [...Array(14)].map(() => ({ p: new THREE.Vector3(), o: new THREE.Vector3() }));   // the string, as points that fall and are held apart
  kd.add(kenG, tamaG, stringLine, ring, ...dust);
  kd.visible = false;
  scene.add(kd);
  me.visible = false;
  scene.add(me);

  // A disc or a stone in the air.
  const discMesh = put(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 14), 0xf2c531, 0, 0, 0);
  const stoneMesh = put(new THREE.IcosahedronGeometry(0.03, 0), 0x777777, 0, 0, 0);
  discMesh.visible = stoneMesh.visible = false;
  // Your discs and slingshots (gear.js): what you own and what is in your hand.
  state.gear ??= freshGear();
  const gear = state.gear, disc = () => DISCS[gear.disc] ?? DISCS.aviar, sling = () => SLINGS[Object.keys(SLINGS).filter(k => gear.slings.includes(k)).pop() ?? 'fork'];   // the best one you own
  // Lost discs lying in the rough by the course, each a different colour from the stock yellow.
  const lostMesh = LOST.map((l, i) => {
    const m = put(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 14), [0xe0399a, 0x22b8cf][i % 2], l.x, ground(l.x, l.z) + 0.03, l.z);
    m.rotation.set(0.25, 0, 0.2);
    m.visible = !gear.lost.includes(i);
    return m;
  });
  // The camp stove and pot, with steam.
  const stove = new THREE.Group();
  put(new THREE.CylinderGeometry(0.09, 0.1, 0.1, 10), 0x888c90, 0, 0.05, 0, stove);
  put(new THREE.CylinderGeometry(0.08, 0.08, 0.13, 10), 0x5b6066, 0, 0.17, 0, stove);
  const steam = [...Array(8)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); stove.add(m); return m; });
  stove.visible = false;
  scene.add(stove);

  // The HUD for off the bike: what is going on, a power bar and, for the slingshot, a crosshair.
  const panel = document.createElement('div'), bar = document.createElement('div'), fill = document.createElement('div'), cross = document.createElement('div');
  Object.assign(panel.style, { position: 'fixed', left: '50%', top: '16px', transform: 'translateX(-50%)', padding: '8px 16px', borderRadius: '10px',
    background: 'rgba(30,30,32,.85)', color: '#fff', font: '600 15px system-ui, sans-serif', display: 'none', textAlign: 'center', whiteSpace: 'pre-line' });
  Object.assign(bar.style, { position: 'fixed', left: '50%', bottom: '140px', width: '260px', height: '14px', transform: 'translateX(-50%)', borderRadius: '7px',
    background: 'rgba(30,30,32,.7)', border: '2px solid #fff', display: 'none', overflow: 'hidden' });
  Object.assign(fill.style, { height: '100%', width: '0%', background: 'linear-gradient(90deg, #4ade80, #facc15 70%, #ef4444)' });
  Object.assign(cross.style, { position: 'fixed', left: '50%', top: '50%', width: '22px', height: '22px', transform: 'translate(-50%, -50%)', display: 'none',
    background: 'linear-gradient(#fff,#fff) center/2px 100% no-repeat, linear-gradient(#fff,#fff) center/100% 2px no-repeat', filter: 'drop-shadow(0 0 2px #000)' });
  bar.appendChild(fill);
  // The kendama knee gauge, upright beside the kendama: how far the knees are bent, and in green the bends
  // whose pull can be caught.
  const kbar = document.createElement('div'), tick = document.createElement('div');
  Object.assign(kbar.style, { position: 'fixed', left: 'calc(50% + 190px)', top: '50%', width: '16px', height: '220px', transform: 'translateY(-50%)', borderRadius: '6px',
    background: 'rgba(30,30,32,.6)', border: '2px solid #fff', display: 'none', overflow: 'hidden' });
  Object.assign(tick.style, { position: 'absolute', left: '-4px', right: '-4px', height: '4px', marginTop: '-2px', background: '#fff', boxShadow: '0 0 3px #000' });
  kbar.append(tick);
  const zones = [];
  const cue = document.createElement('div');
  Object.assign(cue.style, { position: 'fixed', left: '50%', top: '30%', transform: 'translate(-50%, -50%)', color: '#fff', font: '800 30px system-ui, sans-serif',
    textShadow: '0 2px 6px rgba(0,0,0,.7)', display: 'none', pointerEvents: 'none', textAlign: 'center', transition: 'transform .12s' });
  document.body.append(cue);
  // The controls for whatever is being played, keyboard or controller, along the bottom.
  const help = document.createElement('div');
  Object.assign(help.style, { position: 'fixed', left: '50%', bottom: '96px', transform: 'translateX(-50%)', padding: '7px 14px', borderRadius: '9px',
    background: 'rgba(30,30,32,.85)', color: '#fff', font: '600 14px system-ui, sans-serif', display: 'none', maxWidth: 'min(640px, 62vw)', textAlign: 'center' });
  const CONTROLS = {
    disc: ['A D aim · W S higher, lower · hold Space, let go near full · 2 changes disc · Esc back on the bike', 'Left stick aim · hold ✕, let go near full · △ changes disc · ◯ back on the bike'],
    shoot: ['A D aim · W S up, down · hold Space to draw, let go near full · aim a hair above the can · Esc gives up', 'Left stick aim · hold ✕ to draw, let go near full · aim a hair above the can · ◯ gives up'],
    kendama: ['Hold Space to bend, let go to pull · A D W S pick the cup or spike · Space again to catch · F or 2 swaps grip, or puts it down · Esc back on the bike',
      'Hold ✕ to bend, let go to pull · stick picks the cup or spike · ✕ again to catch · △ swaps grip, or puts it down · ◯ back on the bike'],
    brew: ['Esc packs up the stove', '◯ packs up the stove'],
    dominoes: ['A D pick a tile · Space lays it (then A D picks the end) · Esc gets up from the table', 'Left stick or d-pad picks a tile · ✕ lays it (then pick the end) · ◯ gets up from the table'],
  };
  document.body.append(panel, bar, cross, kbar, help);

  let mode = null;      // what is going on off the bike: { kind: 'disc' | 'shoot' | 'brew', ... }
  let run = null;       // a biathlon being ridden: { t, turned }
  let charge = 0, rising = true, wasHeld = false, swing = 0;
  const aimLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(16)].map(() => new THREE.Vector3())), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.6, gapSize: 0.4 }));
  aimLine.visible = false;
  scene.add(aimLine);
  const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
  const speed = () => Math.hypot(bike.vx, bike.vz);
  const near = ([x, z], r) => Math.hypot(x - bike.x, z - bike.z) < r;
  const teeHere = () => HOLES.findIndex(h => near(h.tee, 4));

  // Gets off the bike and stands at (x, z) facing yaw.
  function stand(x, z, yaw) {
    me.position.set(x, ground(x, z), z);
    me.rotation.y = yaw;
    me.visible = true;
    snap = true;                                  // the camera cuts straight to the new spot
  }
  function getOff(kind, extra) {
    Object.assign(bike, { vx: 0, vz: 0, vy: 0 });  // off the bike, it stays where it is left
    setRider(false);
    charge = 0; rising = true; wasHeld = true;   // a button still held from getting off does not throw
    mode = { kind, ...extra };
    panel.style.display = 'block';
  }
  function getOn() {
    me.visible = discMesh.visible = stoneMesh.visible = aimLine.visible = beam.visible = stove.visible = kd.visible = false;
    cue.style.display = 'none';
    menuEl.style.display = 'none';
    panel.style.display = bar.style.display = cross.style.display = kbar.style.display = help.style.display = 'none';
    mode = null;
    setRider(true);
    save();
  }

  // ---- Disc golf ----
  function startRound(first) {
    const h = HOLES[first];
    park(h.tee[0] + 2, h.tee[1]);
    getOff('disc', { first, hole: first, strokes: [], throws: 0, lie: [...h.tee], last: [...h.tee], disc: null, wait: 0 });
    toHole();
    toast(`Disc golf: ${HOLES.length - first} hole${HOLES.length - first > 1 ? 's' : ''}${first ? ` from hole ${first + 1}` : `, par ${COURSE_PAR}`}. Hold Space or Cross to throw, let go near full.`, 6);
  }
  function toHole() {
    const h = HOLES[mode.hole];
    mode.yaw = Math.atan2(h.basket[0] - mode.lie[0], h.basket[1] - mode.lie[1]);
    mode.pitch = 0.15;
    stand(...mode.lie, mode.yaw);
    beam.position.set(h.basket[0], ground(...h.basket) + 20, h.basket[1]);
    beam.visible = true;
  }
  function holed(extra) {
    const h = HOLES[mode.hole], n = mode.throws + extra, diff = n - h.par;
    mode.strokes.push(n);
    sound.chains();
    const word = n === 1 ? 'An ace!' : ['Albatross!', 'Eagle!', 'Birdie!', 'Par.', 'Bogey.', 'Double bogey.'][diff + 3] ?? `${diff} over.`;
    toast(`Hole ${mode.hole + 1}: ${n} throw${n > 1 ? 's' : ''}. ${word}`);
    if (diff < 0) earn(n === 1 ? 10 : 1 - diff, n === 1 ? 'An ace!' : 'Under par.');
    mode.wait = 1.6;
    mode.next = mode.hole + 1 < HOLES.length ? 'hole' : 'done';
  }
  function finishRound() {
    const total = mode.strokes.reduce((a, b) => a + b, 0), par = HOLES.slice(mode.first).reduce((n, h) => n + h.par, 0), vs = total - par;
    const full = mode.first === 0, best = state.discBest;
    const said = `${total} throws, ${vs === 0 ? 'level par' : vs > 0 ? `${vs} over par` : `${-vs} under par`}`;
    if (full) {
      state.discBest = Math.min(best ?? Infinity, total);
      earn(best == null ? 5 : total < best ? 3 : 1, `Round done: ${said}.${best == null ? '' : total < best ? ' A new best.' : ` Your best is ${best}.`}`);
    } else toast(`Done: ${said}. Start from hole 1 for a round that counts.`, 6);
    park(mode.lie[0] + 1.5, mode.lie[1]);
    getOn();
  }
  function discFrame(dt, aim) {
    const h = HOLES[mode.hole];
    if (aim.b && !mode.wasB && !mode.disc && gear.discs.length > 1) {   // △ or 2: the next disc in the bag
      gear.disc = gear.discs[(gear.discs.indexOf(gear.disc) + 1) % gear.discs.length];
      toast(`${disc().name}: ${disc().kind} (${disc().flight})`, 3);
    }
    mode.wasB = aim.b;
    if (mode.wait > 0) {                          // a pause to see where it went
      if ((mode.wait -= dt) <= 0) {
        if (mode.next === 'done') return finishRound();
        if (mode.next === 'hole') { mode.hole++; mode.throws = 0; mode.lie = [...HOLES[mode.hole].tee]; }
        mode.next = null;
        discMesh.visible = false;
        toHole();
      }
    } else if (mode.disc) {
      const d = mode.disc;
      for (let k = 0; k < 4 && !d.done; k++) {
        step(d, dt / 4, world);
        const up = d.y - ground(...h.basket);
        if (Math.hypot(d.x - h.basket[0], d.z - h.basket[1]) < 0.5 && up > 0.35 && up < 1.4) { mode.disc = null; discMesh.position.set(h.basket[0], ground(...h.basket) + 0.6, h.basket[1]); return holed(0); }
      }
      discMesh.position.set(d.x, d.y + 0.02, d.z);
      discMesh.rotation.set(0.15, d.t * 30, 0);
      if (d.done) {
        mode.disc = null;
        if (d.done === 'water' || d.done === 'gone') {
          if (d.done === 'water') sound.splash();
          mode.throws++;
          toast(d.done === 'water' ? 'In the water: one throw penalty. Throw again from where you were.' : 'Out of bounds: one throw penalty.');
        } else {
          mode.lie = [d.x, d.z];
          if (Math.hypot(d.x - h.basket[0], d.z - h.basket[1]) < TAP_IN) return holed(1);
        }
        mode.wait = 1.1;
      }
    } else if (aimAndThrow(dt, aim)) {
      mode.throws++;
      mode.disc = launch('disc', me.position.x, me.position.y + 1.25, me.position.z, mode.yaw, mode.pitch, charge, disc());
      discMesh.visible = true;
      sound.whoosh();
    }
    // The camera: behind your shoulder while you aim, then after the disc.
    const fx = Math.sin(mode.yaw), fz = Math.cos(mode.yaw), p = me.position;
    if (mode.disc) follow(mode.disc.x - Math.sin(mode.yaw) * 6, mode.disc.y + 3, mode.disc.z - Math.cos(mode.yaw) * 6, discMesh.position, dt);
    else follow(p.x - fx * 3.6 + fz * 0.6, p.y + 2.1, p.z - fz * 3.6 - fx * 0.6, new THREE.Vector3(p.x + fx * 12, p.y + 1 + mode.pitch * 14, p.z + fz * 12), dt);
    aimLine.visible = !mode.disc && mode.wait <= 0;
    if (aimLine.visible) drawAim(p.x, p.z, mode.yaw, 15);
    const left = Math.hypot(mode.lie[0] - h.basket[0], mode.lie[1] - h.basket[1]);
    const sofar = mode.strokes.reduce((a, b) => a + b, 0) - HOLES.slice(mode.first, mode.hole).reduce((n, q) => n + q.par, 0);
    panel.textContent = `Hole ${mode.hole + 1} of ${HOLES.length} · par ${h.par} · ${left.toFixed(0)} m to the basket\nThrow ${mode.throws + 1} · round ${sofar === 0 ? 'level' : sofar > 0 ? '+' + sofar : sofar} · aim ${(mode.pitch * 57.3).toFixed(0)}° up · ${disc().name}${gear.discs.length > 1 ? ` (${aim.pad ? '△' : '2'} changes)` : ''}`;
  }

  // ---- The biathlon: ride round the flag and back, then five stones at five cans. ----
  function startRun() {
    run = { t: 0, turned: false };
    sound.go();
    toast(`Biathlon: ride round the red flag on ${RANGE.trail} and back, then knock down five cans. Each one left standing adds ${MISS} s. Enter or d-pad ◀ ▶ gives up.`, 7);
  }
  function startShooting(practice = false) {
    park(...RANGE.mat);
    setCans(true);
    getOff('shoot', { yaw: RANGE.facing, pitch: 0.05, stones: [], left: 5, wait: 0, practice });
    stand(...RANGE.mat, RANGE.facing);
    cross.style.display = 'block';
  }
  function shootFrame(dt, aim) {
    if (run) run.t += dt;
    for (const s of mode.stones) if (!s.done) {
      for (let k = 0; k < 4 && !s.done; k++) {
        const a = [s.x, s.y, s.z];
        step(s, dt / 4, world);
        cans.forEach((c, i) => {
          if (c.userData.down || passBy(a, [s.x, s.y, s.z], RANGE.cans[i].map((v, j) => j === 1 ? v + 0.06 : v)) > 0.11) return;
          c.userData.down = true;
          s.done = 'can';
          sound.clank();
        });
      }
    }
    cans.forEach(c => {                            // a hit can flies back off the rail
      if (!c.userData.down || c.userData.fall > 1) return;
      c.userData.fall += dt * 2.5;
      c.position.x += Math.sin(RANGE.facing) * dt * 2; c.position.z += Math.cos(RANGE.facing) * dt * 2;
      c.position.y -= dt * 2 * c.userData.fall; c.rotation.x += dt * 9;
    });
    const live = mode.stones.find(s => !s.done);
    stoneMesh.visible = !!live;
    if (live) stoneMesh.position.set(live.x, live.y, live.z);
    if (mode.left > 0 && aimAndThrow(dt, aim, 0.35)) {
      mode.left--;
      sound.snap();
      const ey = me.position.y + 1.55;
      const s = sling(), wander = () => (Math.random() * 2 - 1) * s.spread;   // a shot can wander off the aim, less with a better slingshot
      mode.stones.push(launch('stone', me.position.x + Math.sin(mode.yaw) * 0.3, ey, me.position.z + Math.cos(mode.yaw) * 0.3, mode.yaw + wander(), mode.pitch + wander(), charge, s));
    }
    if (mode.left === 0 && !live && mode.wait === 0 && cans.every(c => c.userData.down) && !gear.slings.includes(PRIZE_SLING)) {
      gear.slings.push(PRIZE_SLING);            // the prize for the first clean five
      setTimeout(() => toast(`Five for five! The range keeper hands you a ${SLINGS[PRIZE_SLING].name}: faster stones, straighter shots.`, 7), 2500);
    }
    if (mode.left === 0 && !live && (mode.wait += dt) > 0.8 && mode.practice) {
      const hit = cans.filter(c => c.userData.down).length;
      getOn();
      toast(`${hit}/5 cans down.${hit < 5 ? ' Aim a hair above the can.' : ' Clean!'} Ready for the race? Press again at the mat.`, 6);
      return;
    }
    if (mode.left === 0 && !live && mode.wait > 0.8) {
      const hit = cans.filter(c => c.userData.down).length, missed = 5 - hit, time = run.t + missed * MISS, best = state.biathlonBest;
      state.biathlonBest = Math.min(best ?? Infinity, time);
      run = null;
      getOn();
      earn((best == null ? 5 : time < best ? 3 : 0) + hit + (hit === 5 ? 3 : 0),
        `Biathlon: ${clock(time)} (${hit}/5 cans${missed ? `, +${missed * MISS} s` : ', clean!'}).${best == null ? '' : time < best ? ' A new best.' : ` Your best is ${clock(best)}.`}`);
      return;
    }
    // First person, down the slingshot.
    const p = me.position, cp = Math.cos(mode.pitch);
    camera.position.set(p.x, p.y + 1.55, p.z);
    camera.lookAt(p.x + Math.sin(mode.yaw) * cp * 10, p.y + 1.55 + Math.sin(mode.pitch) * 10, p.z + Math.cos(mode.yaw) * cp * 10);
    me.rotation.y = mode.yaw;
    panel.textContent = `${run ? `Biathlon ${clock(run.t)}` : 'Practice'} · stones left ${mode.left} · cans down ${cans.filter(c => c.userData.down).length}/5 · ${sling().name}`;
  }

  // ---- Coffee outside ----
  function startBrew() {
    const view = viewAt(bike.x, bike.z), side = bike.heading + Math.PI / 2;
    const sx = bike.x + Math.sin(side) * 1.1, sz = bike.z + Math.cos(side) * 1.1;
    stove.position.set(sx, ground(sx, sz), sz);
    stove.visible = true;
    getOff('brew', { t: 0, view });
    stand(sx + Math.sin(side) * 0.6, sz + Math.cos(side) * 0.6, side + Math.PI);
    state.beans--;
    sound.stove();
    toast(view ? `Coffee outside, at ${view.name}.` : 'Brewing a pot by the trail.');
  }
  function brewFrame(dt) {
    mode.t += dt;
    steam.forEach((s, i) => {
      const k = (mode.t * 0.6 + i / steam.length) % 1;
      s.position.set(Math.sin(i * 2.1 + mode.t) * 0.05 * k * 4, 0.25 + k * 0.9, Math.cos(i * 1.7) * 0.04);
      s.material.opacity = Math.min(1, mode.t / 2) * 0.5 * (1 - k);
      s.scale.setScalar(1 + k * 2);
    });
    const a = mode.t * 0.25 + bike.heading, p = stove.position;
    follow(p.x + Math.sin(a) * 4, p.y + 1.8, p.z + Math.cos(a) * 4, new THREE.Vector3(p.x, p.y + 0.6, p.z), dt);
    panel.textContent = `Brewing… ${Math.max(0, BREW - mode.t).toFixed(0)} s`;
    if (mode.t < BREW) return;
    const view = mode.view, first = view?.summit != null && !(state.brewedAt ??= []).includes(view.summit);
    state.boost = COFFEE_LASTS * (view ? 2 : 1.25);
    getOn();
    if (first) { state.brewedAt.push(view.summit); earn(3, `Coffee outside at ${view.name}. Good for ${Math.round(state.boost / 60)} minutes.`); }
    else toast(`Coffee's good. ${Math.round(state.boost / 60)} minutes of it${view ? ', with a view' : ''}.`);
  }

  // ---- Kendama: the rules are in kendama.js; this draws them, reads the buttons and keeps the score. ----
  let kdm = null;
  function startKendama() {
    const { x, z, facing } = KENDAMA;
    kendamaDone(state);
    state.kendamaBest ??= { line: 0, mosh: 0 };
    kdm = window.kendama = KD.createKendama();   // window: for poking at from the browser console
    getOff('kendama', { hx: 0, turn: 0, said: '', saidT: 0, sink: 0, pause: 0, shake: 0, pop: '', popT: 0, rope: false });
    stand(x, z, facing);
    kd.visible = true;
    held.visible = false;
    kbar.style.display = 'block';
    cue.style.display = 'block';
    if ((state.kendamaTut ?? 0) >= 3) toast('Kendama: hold to bend, let go to pull, press again as it comes down. The stick picks the cup or the spike.', 5);
  }
  const kSay = (what, long = 1.6) => { mode.said = what; mode.saidT = long; };
  function goal(id, name) {
    const done = kendamaDone(state);
    if (done.includes(id) || !KD.GOALS.some(g => g[0] === id)) return;
    done.push(id);
    state.kendama = done.length;
    const next = KD.GOALS.find(g => !done.includes(g[0]));
    earn(done.length === KD.GOALS.length ? 8 : 2, `Kendama: ${name} for the first time.${next ? ` Next: ${next[1]}.` : ' That is every one.'}`);
  }
  const pop = (text, long, color = '#fff') => { mode.pop = text; mode.popT = long; cue.style.color = color; cue.style.transform = 'translate(-50%, -50%) scale(1.25)'; };
  function kendamaFrame(dt, aim) {
    const k = kdm, best = state.kendamaBest;
    let puff = false;
    // A catch holds everything still for a moment (the input is still read, so a press is not lost).
    const stepDt = mode.pause > 0 ? 0 : dt;
    mode.pause -= dt;
    for (const e of k.step(stepDt, { x: aim.x, y: aim.y, held: !!aim.held, alt: !!aim.b })) {
      if (e.type === 'land') {
        const spot = KD.MOVES[e.move]?.spot ?? KD.STATES[k.state].spot;
        if (spot === 'spike' || spot === 'airplane') sound.tock(); else sound.clack({ big: 0.85, small: 1.25, base: 1, lighthouse: 0.9 }[spot] ?? 1);
        mode.pause = 0.07; mode.sink = 1; puff = true;
        if (k.line.length > 1) pop(`${e.name} ×${k.line.length}`, 0.9);
        if (k.state === 'on_big' && !kendamaDone(state).includes('small_cup')) state.kendamaTut = (state.kendamaTut ?? 0) + 1;
        kSay(e.turns > 1 ? `${e.turns === 2 ? 'Double' : `${e.turns}×`} ${e.name.toLowerCase()}!` : e.name);
        goal(e.goal, e.name);
        if (e.turns > 1) goal('earth_turn', e.name);
      } else if (e.type === 'miss') { sound.bonk(); kSay(`Missed: ${e.why}`, 1.4); mode.shake = 0.25; }
      else if (e.type === 'taut') { sound.whip(); mode.shake = 0.2; }
      else if (e.type === 'line') { sound.go(); kSay(`${e.name}!`, 2.2); pop(`${e.name}!`, 1.8, '#facc15'); goal(e.id, e.name); }
      else if (e.type === 'mosh') {
        if (e.n >= 10) goal('mosh10', 'Moshikame ×10');
        if (e.n > best.mosh) { best.mosh = e.n; if (e.n % 10 === 0) kSay(`Moshikame ${e.n}, a new best`); }
      } else if (e.type === 'lineEnd' && e.clean && e.moves > best.line) {
        if (e.moves >= 3) toast(`Kendama: a ${e.moves}-move line, your longest.`);
        best.line = e.moves;
      } else if (e.type === 'grip') kSay(e.state === 'tama_grip' ? 'Tama grip: up for lighthouse, sideways for airplane' : 'Ken grip');
    }

    // Where everything is: the hand in front of the chest, dipping as the knees bend.
    const f = KENDAMA.facing, R = new THREE.Vector3(Math.cos(f), 0, -Math.sin(f)), F = new THREE.Vector3(Math.sin(f), 0, Math.cos(f)), U = new THREE.Vector3(0, 1, 0);
    me.position.y = ground(me.position.x, me.position.z) - 0.1 * k.knee;
    // (The right arm, 0.6 m from the shoulder, reaches forward and down to it.)
    const H0 = me.position.clone().addScaledVector(U, 1.1 + 0.1 * k.knee).addScaledVector(F, 0.5).addScaledVector(R, 0.24);
    mode.sink = Math.max(0, mode.sink - dt / 0.3);
    const H = H0.clone().addScaledVector(U, -0.1 * k.knee - 0.035 * Math.sin(Math.PI * (1 - mode.sink)) * (mode.sink > 0));   // knees soak up a catch
    const at = (base, x, y) => base.clone().addScaledVector(R, x).addScaledVector(U, y);
    const st = KD.STATES[k.state], flying = k.phase === 'fly', target = flying ? k.move.spot : st.spot, tamaHeld = st.grip === 'tama';
    const spinTo = (a, b, rate) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, rate * dt);
    let tie, tamaAt;
    if (!tamaHeld) {
      // Ken grip: the ken slides and turns to bring the cup or spike under the tama.
      mode.hx += ((target ? -KD.spotAt(target)[0] : 0) - mode.hx) * Math.min(1, 10 * dt);
      mode.turn = spinTo(mode.turn, target ? KD.SPOTS[target].turn : 0, 12);
      const hand = at(H, mode.hx, 0);
      kenG.position.copy(hand);
      kenG.rotation.set(0, f, mode.turn, 'YXZ');
      tie = at(hand, -Math.sin(mode.turn) * 0.05, Math.cos(mode.turn) * 0.05);
      if (flying) tamaAt = at(H, 0, k.y);
      else if (st.spot) { const [sx, sy] = KD.spotAt(st.spot); tamaAt = at(H, mode.hx + sx, sy); }
      else tamaAt = at(tie, Math.sin(k.swing) * KD.STRING, -Math.cos(k.swing) * KD.STRING);
      tamaG.position.copy(tamaAt);
      tamaG.rotation.set(0, f, st.spot === 'spike' && !flying ? mode.turn : -k.tilt * Math.PI * 2, 'YXZ');
    } else {
      // Tama grip: the tama is held hole up, and the ken flies.
      mode.hx += -mode.hx * Math.min(1, 10 * dt);
      tamaAt = H;
      tamaG.position.copy(H);
      tamaG.rotation.set(0, f, Math.PI, 'YXZ');
      let turn, base;
      if (flying) { turn = -k.tilt * Math.PI * 2; base = at(H, 0, k.y); }
      else if (k.state === 'lh_st') { turn = -k.lean; base = at(H, -Math.sin(turn) * 0.1, 0.03 + Math.cos(turn) * 0.1); }
      else if (k.state === 'planed') { turn = Math.PI; base = at(H, 0, KD.SPOTS.airplane.local[1]); }
      else { turn = k.swing; base = at(H, Math.sin(k.swing) * KD.STRING, -Math.cos(k.swing) * KD.STRING - 0.05); }
      mode.turn = turn;
      kenG.position.copy(base);
      kenG.rotation.set(0, f, turn, 'YXZ');
      tie = at(base, -Math.sin(turn) * 0.05, Math.cos(turn) * 0.05);
    }
    // The string: points that fall and swing, held no further apart than their share of its length.
    const pts = stringLine.geometry.attributes.position, seg = KD.STRING / (rope.length - 1), h = Math.min(dt, 1 / 30);
    if (!mode.rope) { rope.forEach((r, i) => { r.p.copy(tie).lerp(tamaAt, i / (rope.length - 1)); r.o.copy(r.p); }); mode.rope = true; }
    for (const r of rope) { const v = r.p.clone().sub(r.o).multiplyScalar(0.985); r.o.copy(r.p); r.p.add(v); r.p.y -= 9.8 * h * h; }
    for (let it = 0; it < 12; it++) {
      rope[0].p.copy(tie); rope.at(-1).p.copy(tamaAt);
      for (let i = 1; i < rope.length; i++) {
        const a = rope[i - 1].p, b = rope[i].p, d = b.clone().sub(a), len = d.length();
        if (len <= seg) continue;                 // slack: a string pushes nothing apart
        const fix = d.multiplyScalar((len - seg) / len / 2);
        if (i > 1) a.add(fix); if (i < rope.length - 1) b.sub(fix); else a.add(fix);
      }
    }
    rope[0].p.copy(tie); rope.at(-1).p.copy(tamaAt);
    rope.forEach((r, i) => pts.setXYZ(i, r.p.x, r.p.y, r.p.z));
    pts.needsUpdate = true;
    stringLine.geometry.computeBoundingSphere();
    me.rotation.y = f;
    arm.rotation.x = -1.03;

    // The knee gauge: where the bend is, and in green what can be caught from here.
    const id = k.phase === 'bend' || k.phase === 'rest' ? KD.pick(k.state, aim.x, aim.y) : null;
    const key = `${k.state}:${id}`;
    if (mode.gaugeKey !== key) {
      mode.gaugeKey = key;
      zones.forEach(z => z.remove());
      zones.length = 0;
      if (id) for (const [a, b] of KD.windows(k.state, id, k.y)) {
        const z = document.createElement('div');
        Object.assign(z.style, { position: 'absolute', left: '0', right: '0', bottom: `${a * 100}%`, height: `${(b - a) * 100}%`, background: '#4ade80', opacity: '.75' });
        kbar.insertBefore(z, tick);
        zones.push(z);
      }
    }
    tick.style.top = `${(1 - k.knee) * 100}%`;
    tick.style.display = k.phase === 'bend' ? 'block' : 'none';

    // The ring round what is aimed at, lit when the tama (or the ken) can be met now.
    const aimSpot = flying ? k.move.spot : id ? KD.MOVES[id].spot : null;
    let canMeet = null;
    if (flying && !k.fate) for (let e = 0; e <= 0.12 && !canMeet?.ok; e += 0.02) { const r = KD.meet(k.move, k.f, k.t + e); if (r && (r.ok || !canMeet)) canMeet = r; }
    ring.visible = !!aimSpot;
    if (aimSpot) {
      const s = KD.SPOTS[aimSpot], [sx, sy] = KD.spotAt(aimSpot);
      ring.position.copy(s.ken ? at(H, 0, sy) : at(H, mode.hx + sx, sy));
      ring.quaternion.copy(camera.quaternion);
      ring.material.color.set(canMeet?.ok ? 0x4ade80 : canMeet ? 0xf59e0b : 0xffffff);
      ring.material.opacity = canMeet ? 0.95 : flying ? 0.55 : 0.3;
      ring.scale.setScalar(canMeet?.ok ? 1.25 : 1);
    }
    // Dust off a catch.
    if (puff) dust.forEach(d => { d.visible = true; d.position.copy(tamaAt); d.userData.v.set((Math.random() - 0.5) * 0.6, Math.random() * 0.5 + 0.1, (Math.random() - 0.5) * 0.6); d.userData.life = 0.45; });
    for (const d of dust) if (d.visible) {
      d.userData.life -= dt;
      d.position.addScaledVector(d.userData.v, dt); d.userData.v.y -= 1.5 * dt;
      d.material.opacity = Math.max(0, d.userData.life / 0.45);
      if (d.userData.life <= 0) d.visible = false;
    }

    // The camera: in front of you, close in on the kendama, rising a little to follow what flies.
    const up = flying ? Math.max(0, k.y - 0.05) * 0.7 : 0;
    mode.camUp = (mode.camUp ?? 0) + (up - (mode.camUp ?? 0)) * Math.min(1, 5 * dt);
    const focus = at(H0, 0, 0.02 + mode.camUp);
    const eye = focus.clone().addScaledVector(F, 0.75).addScaledVector(R, 0.2).addScaledVector(U, 0.06);
    if (mode.shake > 0) { mode.shake -= dt; eye.addScaledVector(R, (Math.random() - 0.5) * 0.02).addScaledVector(U, (Math.random() - 0.5) * 0.02); }
    follow(eye.x, eye.y, eye.z, focus, dt);

    // The big cue: on the first visit, what to do now; after that, combo counts and called lines.
    const tut = (state.kendamaTut ?? 0) < 3 && k.state !== 'tama_grip' && !tamaHeld;
    const win = id && k.phase === 'bend' ? KD.windows(k.state, id, k.y).some(([a, b]) => k.knee >= a && k.knee <= b) : false;
    const btn = aim.pad ? '✕' : 'Space';
    mode.popT -= dt;
    cue.style.transform = 'translate(-50%, -50%) scale(1)';
    if (mode.popT > 0) cue.textContent = mode.pop;
    else if (tut) {
      cue.style.color = '#fff';
      cue.textContent = k.phase === 'rest' ? (st.spot ? `Nice! ${btn} again: pass it on, or ${aim.pad ? '△' : 'F'} to put it down` : `Hold ${btn}…`)
        : k.phase === 'bend' ? (win ? 'Let go!' : 'Hold…') : flying ? (canMeet?.ok ? `Now! ${btn}` : 'Watch it…') : '';
      if (k.phase === 'bend' && win) cue.style.color = '#4ade80';
      if (flying && canMeet?.ok) cue.style.color = '#4ade80';
    } else cue.textContent = '';

    mode.saidT -= dt;
    const done = kendamaDone(state), next = KD.GOALS.find(g => !done.includes(g[0]));
    const lineNames = k.line.map(m => KD.MOVES[m].name);
    const doing = st.balance && k.steady < 2 ? `Hold it up: ${aim.pad ? 'stick' : 'A D'} toward the way it leans`
      : k.phase === 'bend' || k.phase === 'rest' ? (id ? `${st.name} → ${KD.MOVES[id].name}` : st.name) : flying ? `${KD.MOVES[k.move.id].name}…` : st.name;
    panel.textContent = [mode.saidT > 0 ? mode.said : doing,
      lineNames.length ? `Line: ${lineNames.join(' › ')}${k.mosh > 1 ? ` · moshikame ${k.mosh}` : ''}` : `Best line ${best.line} · best moshikame ${best.mosh}`,
      next ? `Next to learn: ${next[1]} (${done.length}/${KD.GOALS.length})` : `All ${KD.GOALS.length} learned`].join('\n');
  }

  // ---- Dominoes: sat at the café table across from Dot. The game itself (dominoTable.js) loads when you sit. ----
  function startDominoes() {
    getOff('dominoes', { table: null });
    panel.style.display = 'none';
    snap = true;
    const m = mode;
    import('./dominoTable.js').then(({ openTable }) => {
      if (mode !== m) return;                     // got up before it loaded
      m.table = openTable({ rival: RIVAL, state, earn, toast, sound });
    }, () => { if (mode === m) { toast('The dominoes would not load.'); getOn(); } });
  }
  function dominoesFrame(dt, aim) {
    // From your chair, looking across the table at Dot.
    const eye = new THREE.Vector3(CAFE.x - fwdX * 1.2, cafeY + 1.45, CAFE.z - fwdZ * 1.2);
    if (snap) { camera.position.copy(eye); snap = false; } else camera.position.lerp(eye, 1 - Math.exp(-4 * dt));
    camera.lookAt(CAFE.x + fwdX * 0.5, cafeY + 0.85, CAFE.z + fwdZ * 0.5);
    mode.table?.frame(dt, { x: aim.x, held: aim.a });
  }

  // ---- The start card: what can be done at this spot, one button each, or back on the bike. ----
  const menuEl = document.createElement('div');
  Object.assign(menuEl.style, { position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', padding: '16px 22px', borderRadius: '14px',
    background: 'rgba(30,30,32,.92)', color: '#fff', font: '600 16px system-ui, sans-serif', display: 'none', minWidth: '320px', maxWidth: 'min(560px, 86vw)', border: '2px solid #facc15' });
  document.body.append(menuEl);
  function openMenu(title, options) {
    getOff('menu', { options, wait: 0.25 });
    me.visible = false;
    setRider(true);                               // still on the bike while choosing
    panel.style.display = 'none';
    menuEl.style.display = 'block';
    mode.title = title;
  }
  function menuFrame(dt, aim) {
    const glyph = aim.pad ? ['✕', '△'] : ['Space or 1', '2'], back = aim.pad ? '◯' : 'Esc';
    menuEl.innerHTML = `<div style="font-size:20px;margin-bottom:10px">${mode.title}</div>`
      + mode.options.map((o, i) => `<div style="margin:6px 0"><b style="display:inline-block;min-width:96px;color:#facc15">${glyph[i]}</b>${o.label}<div style="font:500 13px system-ui;opacity:.75;margin-left:100px">${o.note || ''}</div></div>`).join('')
      + `<div style="margin-top:10px;opacity:.8"><b style="display:inline-block;min-width:96px">${back}</b>Not now</div>`;
    if ((mode.wait -= dt) > 0) { wasA = aim.a; wasB = aim.b; return; }   // a button still held from opening this does not pick
    const pick = aim.a && !wasA ? 0 : aim.b && !wasB ? 1 : -1;
    wasA = aim.a; wasB = aim.b;
    const o = mode.options[pick];
    if (!o) return;
    menuEl.style.display = 'none';
    mode = null;
    o.go();
  }
  let wasA = true, wasB = true;

  // ---- Shared ----
  // Turns and raises the aim, and draws the power while the button is held; true on the frame it is let go.
  function aimAndThrow(dt, aim, slow = 1) {
    mode.yaw -= aim.x * dt * 0.9 * slow;          // right on the stick turns right, which is a smaller heading
    mode.pitch = Math.max(-0.2, Math.min(0.7, mode.pitch + aim.y * dt * 0.45 * slow));
    me.rotation.y = mode.yaw;
    bar.style.display = 'block';
    let threw = false;
    if (aim.held) {
      if (!wasHeld) { charge = 0; rising = true; }
      charge += (rising ? 1 : -1) * dt / 1.1;
      if (charge >= 1) { charge = 1; rising = false; }
      if (charge <= 0) { charge = 0; rising = true; }
      arm.rotation.x = charge * 1.2;              // drawn back
    } else if (wasHeld && charge > 0.02) { threw = true; swing = 0.25; }
    if (!aim.held && swing > 0) { swing -= dt; arm.rotation.x = -1.4 * (1 - swing / 0.25); } else if (!aim.held) arm.rotation.x *= 0.9;
    held.visible = mode.kind !== 'disc' || !mode.disc;
    wasHeld = aim.held;
    fill.style.width = `${(threw ? charge : aim.held ? charge : 0) * 100}%`;
    return threw;
  }
  const look = new THREE.Vector3();
  let snap = false;
  function follow(x, y, z, at, dt) {
    camera.position.lerp(new THREE.Vector3(x, Math.max(y, ground(x, z) + 1), z), snap ? 1 : 1 - Math.exp(-4 * dt));
    look.lerp(at, snap ? 1 : 1 - Math.exp(-6 * dt));
    snap = false;
    camera.lookAt(look);
  }
  function drawAim(x, z, yaw, len) {
    const pos = aimLine.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const d = 1 + (len - 1) * i / (pos.count - 1), px = x + Math.sin(yaw) * d, pz = z + Math.cos(yaw) * d;
      pos.setXYZ(i, px, ground(px, pz) + 0.08, pz);
    }
    pos.needsUpdate = true;
    aimLine.computeLineDistances();
  }

  return {
    busy: () => !!mode,
    // What the action button (Enter, or d-pad left/right) would do here, as words for the prompt, or ''.
    // What the action button would offer here, as words for the prompt, or ''. The spots answer at
    // up to 6 m/s (pressing stops the bike); the stove only when stopped.
    prompt() {
      if (mode || run || speed() > 6) return '';
      const t = teeHere();
      if (t >= 0) return 'disc golf';
      if (KENDAMA && near([KENDAMA.x, KENDAMA.z], 5)) return 'kendama';
      if (RANGE && near(RANGE.mat, 5)) return 'slingshot range';
      if (near([CAFE.x, CAFE.z], 5)) return 'dominoes';
      if (state.stove && state.beans > 0 && speed() < 1) return `brew coffee (${state.beans} left)`;
      return '';
    },
    // The action button: a start card for the spot, saying what can be done and with which button.
    action() {
      if (mode || run || speed() > 6) return false;
      const t = teeHere();
      if (t >= 0) {
        openMenu(`Disc golf · hole ${t + 1} of ${HOLES.length}`, [
          { label: t ? `Play from hole ${t + 1}` : `Play the course (par ${COURSE_PAR})`, note: state.discBest ? `Best round ${state.discBest}` : 'Aim, hold to throw, let go near full', go: () => startRound(t) },
          ...(t ? [{ label: 'Play the whole course from hole 1', note: 'Only a full round counts as a best', go: () => { const h = HOLES[0]; park(h.tee[0] + 1, h.tee[1]); startRound(0); } }] : [])]);
        return true;
      }
      if (KENDAMA && near([KENDAMA.x, KENDAMA.z], 5)) {
        openMenu('Kendama by the water', [{ label: 'Play', note: `${kendamaDone(state).length}/${TRICKS.length} learned · best line ${state.kendamaBest?.line ?? 0} · best moshikame ${state.kendamaBest?.mosh ?? 0}`, go: startKendama }]);
        return true;
      }
      if (RANGE && near(RANGE.mat, 5)) {
        openMenu('Slingshot range', [
          { label: 'Shoot five cans now', note: 'Practice, no clock', go: () => startShooting(true) },
          { label: 'Biathlon race', note: `Ride round the red flag and back, then shoot. Each can left standing adds ${MISS} s.${state.biathlonBest != null ? ` Best ${clock(state.biathlonBest)}` : ''}`, go: startRun }]);
        return true;
      }
      if (near([CAFE.x, CAFE.z], 5)) {
        const r = state.dominoes;
        openMenu('Dominoes at the café', [{ label: `Play ${RIVAL}`, note: r ? `Won ${r.won}, lost ${r.lost}${r.drawn ? `, drawn ${r.drawn}` : ''}` : `Draw seven tiles each. First out wins, or close the line.`, go: startDominoes }]);
        return true;
      }
      if (state.stove && state.beans > 0 && speed() < 1) {
        openMenu('Coffee outside', [{ label: 'Brew a pot', note: `${state.beans} left in the bag${viewAt(bike.x, bike.z) ? ' · a view: it lasts twice as long' : ''}`, go: startBrew }]);
        return true;
      }
      return false;
    },
    // The biathlon being ridden, if any: give it up (the action button does this mid-race).
    racing: () => !!run,
    giveUp() { if (!run) return false; run = null; toast('Biathlon given up.'); return true; },
    // Esc or Circle: back on the bike. A round of disc golf or a biathlon is given up.
    quit() {
      if (!mode) return false;
      if (mode.kind === 'brew') state.beans++;     // the beans were not used
      if (mode.kind === 'menu') { getOn(); return true; }
      if (mode.kind === 'dominoes') {
        if (mode.table?.back()) return true;      // only stepped back from choosing an end
        if (mode.table?.playing()) toast(`Left the game. ${RIVAL} shuffles the tiles back.`);
        mode.table?.close();
        getOn();
        return true;
      }
      if (mode.kind === 'shoot') run = null;
      if (mode.kind === 'disc') park(me.position.x + 1.5, me.position.z);
      toast(mode.kind === 'disc' ? 'Round given up.' : mode.kind === 'shoot' ? (run ? 'Biathlon given up.' : 'Practice over.') : mode.kind === 'kendama' ? 'Kendama back in the bag.' : 'Packed up the stove.');
      getOn();
      return true;
    },
    // Every frame while riding: the biathlon clock and the flag. Returns words for the HUD, or ''.
    ride(dt) {
      LOST.forEach((l, i) => {                     // a lost disc in the rough: ride over it to pick it up
        if (gear.lost.includes(i) || !near([l.x, l.z], 1.8)) return;
        const id = LOST_DISCS[i];
        gear.lost.push(i);
        if (!gear.discs.includes(id)) gear.discs.push(id);
        lostMesh[i].visible = false;
        sound.pickup?.();
        toast(`Found a lost disc: ${DISCS[id].name}, a ${DISCS[id].kind} (${DISCS[id].flight}). In disc golf, ${'△ or 2'} changes disc.`, 7);
        save();
      });
      if (!run) return '';
      run.t += dt;
      if (!run.turned && near(RANGE.turn, TURN)) { run.turned = true; sound.go(); toast('Round the flag. Back to the range!'); }
      if (run.turned && near(RANGE.mat, 3.5) && speed() < 4) { startShooting(); return ''; }
      if (!near(RANGE.mat, FAR)) { run = null; toast('Biathlon given up: too far from the range.'); return ''; }
      return `biathlon ${clock(run.t)}${run.turned ? ' · back to the range' : ' · to the red flag'}`;
    },
    // Every frame while off the bike, with the aim: { x, y: -1..1, held: throw button }.
    frame(dt, aim) {
      if (!mode) return false;
      help.textContent = CONTROLS[mode.kind]?.[aim.pad ? 1 : 0] ?? '';
      help.style.display = help.textContent ? 'block' : 'none';
      if (mode.kind === 'menu') menuFrame(dt, aim);
      else if (mode.kind === 'disc') discFrame(dt, aim);
      else if (mode.kind === 'shoot') shootFrame(dt, aim);
      else if (mode.kind === 'kendama') kendamaFrame(dt, aim);
      else if (mode.kind === 'dominoes') dominoesFrame(dt, aim);
      else brewFrame(dt);
      return true;
    },
    // Markers for the maps, and places to travel to.
    marks(full) {
      const out = [];
      HOLES.forEach((h, i) => { if (i === 0) out.push({ x: h.tee[0], z: h.tee[1], color: '#16a34a', icon: '🥏', label: full && `Disc golf, ${HOLES.length} holes${state.discBest ? ` (best ${state.discBest})` : ''}` }); });
      if (RANGE) out.push({ x: RANGE.mat[0], z: RANGE.mat[1], color: '#dc2626', icon: '🎯', label: full && `Slingshot range: practice or biathlon${state.biathlonBest != null ? ` (best ${clock(state.biathlonBest)})` : ''}` });
      if (KENDAMA) out.push({ x: KENDAMA.x, z: KENDAMA.z, color: '#d97706', icon: '🪀', label: full && `Kendama by the water (${kendamaDone(state).length}/${TRICKS.length})` });
      out.push({ x: CAFE.x, z: CAFE.z, color: '#7c3aed', icon: '🎲', label: full && `Dominoes at the café${state.dominoes ? ` (won ${state.dominoes.won}, lost ${state.dominoes.lost})` : ''}` });
      if (RANGE && run && !run.turned) out.push({ x: RANGE.turn[0], z: RANGE.turn[1], color: '#dc2626', guide: true, label: full && 'Flag' });
      return out;
    },
    spots() {
      const out = [];
      if (HOLES.length) { const h = HOLES[0]; out.push({ x: h.tee[0] - 2, z: h.tee[1], heading: Math.atan2(h.basket[0] - h.tee[0], h.basket[1] - h.tee[1]), name: 'the disc golf course' }); }
      if (RANGE) out.push({ x: RANGE.mat[0], z: RANGE.mat[1], heading: RANGE.facing + Math.PI / 2, name: 'the biathlon range' });
      out.push({ x: CAFE.x - fwdX * 2.5, z: CAFE.z - fwdZ * 2.5, heading: CAFE.facing, name: 'the café dominoes table' });
      if (KENDAMA) out.push({ x: KENDAMA.x - Math.sin(KENDAMA.facing) * 2, z: KENDAMA.z - Math.cos(KENDAMA.facing) * 2, heading: KENDAMA.facing, name: 'the kendama bench' });
      return out;
    },
    cancelRun() { run = null; },
    // A line to light up on the minimap: the way to the flag and back in the biathlon, the line to the basket in disc golf.
    route() {
      if (run && !mode) return { pts: RANGE.route, color: '#ef4444' };
      if (mode?.kind === 'disc') return { pts: [...mode.lie, ...HOLES[mode.hole].basket], color: '#facc15' };
      return null;
    },
  };
}
