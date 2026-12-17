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
import { launch, step, sightIn, passBy, basket, BASKET } from './throws.js';
import { COFFEE_LASTS } from './economy.js';
import * as KD from './kendama.js';

const MISS = 10;              // seconds added in the biathlon for each can left standing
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
    for (const [x, cy, z] of RANGE.cans) cans.push(put(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), 0xd8312b, x, cy + 0.06, z));   // a bit fatter than a real can, to be seen at 18 m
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
  const setCans = up => cans.forEach((c, i) => { const [x, y, z] = RANGE.cans[i]; c.position.set(x, y + 0.06, z); c.rotation.set(0, 0, 0); c.userData.down = !up; c.userData.fall = 0; c.userData.v = null; c.userData.rest = false; });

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
    disc: ['A D aim · W S aim up, down · drag the mouse down to pull back, sideways to curve, let go to throw (or hold Space) · Q E release angle · R backhand or forehand · 2 changes disc · Esc back on the bike',
      'Left stick or d-pad aim, up and down · right stick: pull down for power, tip left or right to curve, flick back to throw · L1 R1 release angle · □ backhand or forehand · △ changes disc · ◯ back on the bike'],
    shoot: ['A D W S or the mouse aim · hold Space or a mouse button to draw all the way, let go with the reticle on the can · Esc gives up', 'Left stick aim · hold ✕ or R2, or pull the right stick down, to draw all the way; let go with the reticle on the can · ◯ gives up'],
    kendama: ['Hold Space to bend, let go to pull · A D W S pick the cup or spike · Space again to catch · F or 2 swaps grip, or puts it down · Esc back on the bike',
      'Hold ✕ to bend, let go to pull · stick picks the cup or spike · ✕ again to catch · △ swaps grip, or puts it down · ◯ back on the bike'],
    brew: ['Esc packs up the stove', '◯ packs up the stove'],
    dominoes: ['A D pick a tile · Space lays it (then A D picks the end) · Esc gets up from the table', 'Left stick or d-pad picks a tile · ✕ lays it (then pick the end) · ◯ gets up from the table'],
  };
  document.body.append(panel, bar, cross, kbar, help);

  let mode = null;      // what is going on off the bike: { kind: 'disc' | 'shoot' | 'brew', ... }
  let run = null;       // a biathlon being ridden: { t, turned }
  let charge = 0, rising = true, wasHeld = false, swing = 0;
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
    if (mode?.kind === 'shoot') endShooting();
    me.visible = discMesh.visible = stoneMesh.visible = beam.visible = stove.visible = kd.visible = false;
    hideDisc();
    cue.style.display = 'none';
    menuEl.style.display = 'none';
    panel.style.display = bar.style.display = cross.style.display = kbar.style.display = help.style.display = 'none';
    mode = null;
    setRider(true);
    save();
  }

  // ---- Disc golf ----
  // A throw: pick a disc, a line (aim and loft), a release angle (hyzer or anhyzer) and backhand or forehand.
  // The gold line shows how that disc flies on that line in still air. Then the throw, Disc Golf Valley's way:
  // pull back (right stick down, or drag the mouse down) as far as the power you want, tip it left or right to
  // curve the throw that way (hyzer or anhyzer, on top of the release angle), and flick it back to throw. Easing
  // the stick back slowly, or dragging back to where you started, puts the throw away. Holding Space or Cross
  // also draws the power, straight. Within PUTT metres the throw is a putt, with a finer power range. Wind is
  // new each hole. The basket catches a disc in the chains, spits out one that comes in fast and off the
  // middle, and knocks back one that hits the band, cage or pole.
  const PUTT = 20, PUTT_POWER = 0.85, OVER = 1;     // m; a putt's full power; the power bar's top
  const TIP = 0.6, SCATTER = 0.012;                 // radians of release angle with the pull tipped all the way; aim scatter at full power
  const FLICK = 0.25;                               // s: a pull let go faster than this throws; slower puts it away
  // The mouse pull: press anywhere on the game, drag down for power and sideways to tip, let go to throw.
  const drag = { on: false, x: 0, y: 0, dx: 0, dy: 0 };
  addEventListener('pointerdown', e => { if (mode?.kind === 'disc' && e.button === 0 && !e.target.closest?.('button, input, select')) Object.assign(drag, { on: true, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); });
  addEventListener('pointermove', e => { if (drag.on) { drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; } });
  addEventListener('pointerup', () => { drag.on = false; });
  const TAP_IN = 1.5;                               // a disc this close to the basket is tapped in for one more throw
  function line(n, color, opacity, dashed) {
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const l = new THREE.Line(g, dashed ? new THREE.LineDashedMaterial({ color, dashSize: 0.7, gapSize: 0.45, transparent: true, opacity }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
    l.visible = false; l.frustumCulled = false; l.userData.n = 0;
    scene.add(l);
    return l;
  }
  const setLine = (l, pts) => {
    const pos = l.geometry.attributes.position, n = Math.min(pts.length, pos.count);
    for (let i = 0; i < n; i++) pos.setXYZ(i, ...pts[i]);
    pos.needsUpdate = true; l.geometry.setDrawRange(0, n); l.userData.n = n;
    if (l.material.isLineDashedMaterial) l.computeLineDistances();
  };
  const trail = line(200, 0xffffff, 0.75), path = line(160, 0xfacc15, 0.95, true);
  // The tip gauge over the power bar: where the pull is tipped, hyzer one side, anhyzer the other. On the power bar,
  // red past it, and for short throws a gold reach at the power that reaches the basket in still air.
  const acc = document.createElement('div'), sweet = document.createElement('div'), needle = document.createElement('div');
  Object.assign(acc.style, { position: 'fixed', left: '50%', bottom: '202px', width: '260px', height: '12px', transform: 'translateX(-50%)', borderRadius: '6px',
    background: 'linear-gradient(90deg, #60a5fa, rgba(30,30,32,.7) 45%, rgba(30,30,32,.7) 55%, #f472b6)', border: '2px solid #fff', display: 'none' });
  Object.assign(sweet.style, { position: 'absolute', left: '50%', width: '2px', marginLeft: '-1px', top: 0, bottom: 0, background: '#fff' });
  Object.assign(needle.style, { position: 'absolute', left: '50%', top: '-5px', bottom: '-5px', width: '4px', marginLeft: '-2px', background: '#fff', boxShadow: '0 0 3px #000' });
  acc.append(sweet, needle);
  const reach = document.createElement('div');
  Object.assign(reach.style, { position: 'absolute', top: 0, bottom: 0, width: '4px', marginLeft: '-2px', background: '#fde047', boxShadow: '0 0 0 1px #000', display: 'none' });
  // The scorecard, shown after each hole and at the end of the round.
  const card = document.createElement('div');
  Object.assign(card.style, { position: 'fixed', left: '50%', top: '96px', transform: 'translateX(-50%)', padding: '10px 14px', borderRadius: '10px',
    background: 'rgba(30,30,32,.92)', color: '#fff', font: '600 14px system-ui, sans-serif', display: 'none' });
  document.body.append(acc, card);
  let cardTimer = 0;
  const discBar = on => { acc.style.display = on ? 'block' : 'none'; if (!on) reach.style.display = 'none'; bar.style.bottom = on ? '180px' : '140px'; };
  bar.append(reach);
  const hideDisc = () => { trail.visible = path.visible = false; discBar(false); };

  function startRound(first) {
    const h = HOLES[first];
    park(h.tee[0] + 2, h.tee[1]);
    getOff('disc', { first, hole: first, strokes: [], throws: 0, lie: [...h.tee], disc: null, wait: 0, hand: 1, bank: 0, wind: [0, 0], said: '', pull: null, tip: 0, pullPower: 0 });
    toHole(true);
    toast(`Disc golf: ${HOLES.length - first} hole${HOLES.length - first > 1 ? 's' : ''}${first ? ` from hole ${first + 1}` : `, par ${COURSE_PAR}`}. Pull back to throw: right stick down or drag the mouse down, tip it to curve, flick it back.`, 6);
  }
  // Stands at the lie, facing the basket. A new hole brings new wind: mostly light, now and then a fair breeze.
  function toHole(fresh) {
    const h = HOLES[mode.hole];
    if (fresh) { const w = Math.random() ** 1.5 * 4.5, a = Math.random() * Math.PI * 2; mode.wind = [Math.sin(a) * w, Math.cos(a) * w]; }
    mode.yaw = Math.atan2(h.basket[0] - mode.lie[0], h.basket[1] - mode.lie[1]);
    const putt = Math.hypot(h.basket[0] - mode.lie[0], h.basket[1] - mode.lie[1]) <= PUTT;
    // A putt starts aimed a little above the line from your hand to the middle of the chains, so uphill and downhill putts start right.
    const rise = ground(...h.basket) + 1.05 - (ground(...mode.lie) + 1.25), dist = Math.hypot(h.basket[0] - mode.lie[0], h.basket[1] - mode.lie[1]);
    mode.pitch = putt ? Math.atan2(rise, Math.max(dist, 1)) + 0.1 : 0.15;
    if (putt) mode.bank = 0;
    mode.key = null;
    mode.puttThrow = false;
    stand(...mode.lie, mode.yaw);
    beam.position.set(h.basket[0], ground(...h.basket) + 20, h.basket[1]);
    beam.visible = true;
    trail.visible = false;
    if (!cardTimer) card.style.display = 'none';
  }
  const word = (n, par) => n === 1 ? 'Ace' : ['Albatross', 'Eagle', 'Birdie', 'Par', 'Bogey', 'Double bogey'][n - par + 3] ?? `${n - par} over`;
  function holed(extra, how) {
    const h = HOLES[mode.hole], n = mode.throws + extra, diff = n - h.par;
    mode.strokes.push(n);
    (state.discHoles ??= {})[mode.hole] = Math.min(state.discHoles[mode.hole] ?? Infinity, n);
    if (how !== 'tap') sound.chains();
    toast(`${how === 'tap' ? 'Tapped in. ' : how ? `${how} ` : ''}Hole ${mode.hole + 1}: ${n} throw${n > 1 ? 's' : ''}. ${word(n, h.par)}${diff <= 0 ? '!' : '.'}`);
    if (diff < 0) earn(n === 1 ? 10 : 1 - diff, n === 1 ? 'An ace!' : 'Under par.');
    mode.wait = 2.6;
    mode.next = mode.hole + 1 < HOLES.length ? 'hole' : 'done';
    showCard(false);
  }
  function showCard(final) {
    const holes = HOLES.map((h, i) => i).slice(mode.first), cell = 'padding:3px 7px;text-align:center;min-width:18px;';
    const colour = (n, par) => n == null ? '' : n === 1 ? 'background:#ca8a04;' : n < par ? 'background:#15803d;border-radius:50%;' : n === par ? '' : n === par + 1 ? 'background:#c2410c;' : 'background:#991b1b;';
    const row = (name, f, total) => `<tr><td style="${cell}text-align:left;opacity:.8">${name}</td>${holes.map(i => f(i)).join('')}<td style="${cell}border-left:1px solid #666">${total}</td></tr>`;
    const mine = mode.strokes, total = mine.reduce((a, b) => a + b, 0), par = holes.slice(0, mine.length).reduce((n, i) => n + HOLES[i].par, 0), vs = total - par;
    card.innerHTML = `<table style="border-collapse:collapse">`
      + row('Hole', i => `<td style="${cell}opacity:.8">${i + 1}</td>`, 'Tot')
      + row('Par', i => `<td style="${cell}opacity:.8">${HOLES[i].par}</td>`, holes.reduce((n, i) => n + HOLES[i].par, 0))
      + row('You', i => { const n = mine[i - mode.first]; return `<td style="${cell}${colour(n, HOLES[i].par)}">${n ?? '·'}</td>`; }, `${total} <span style="opacity:.75">(${vs === 0 ? 'E' : vs > 0 ? '+' + vs : vs})</span>`)
      + row('Best', i => `<td style="${cell}opacity:.6">${state.discHoles?.[i] ?? '·'}</td>`, state.discBest ?? '·')
      + `</table>${final ? `<div style="text-align:center;margin-top:6px">${final}</div>` : ''}`;
    card.style.display = 'block';
    clearTimeout(cardTimer);
    cardTimer = final ? setTimeout(() => { card.style.display = 'none'; cardTimer = 0; }, 7000) : 0;
  }
  function finishRound() {
    const total = mode.strokes.reduce((a, b) => a + b, 0), par = HOLES.slice(mode.first).reduce((n, h) => n + h.par, 0), vs = total - par;
    const full = mode.first === 0, best = state.discBest;
    const said = `${total} throws, ${vs === 0 ? 'level par' : vs > 0 ? `${vs} over par` : `${-vs} under par`}`;
    if (full) {
      state.discBest = Math.min(best ?? Infinity, total);
      earn(best == null ? 5 : total < best ? 3 : 1, `Round done: ${said}.${best == null ? '' : total < best ? ' A new best.' : ` Your best is ${best}.`}`);
    } else toast(`Done: ${said}. Start from hole 1 for a round that counts.`, 6);
    showCard(full ? (best == null || total < best ? 'A new best round!' : `Round done. Best ${state.discBest}.`) : 'Start from hole 1 for a round that counts.');
    park(mode.lie[0] + 1.5, mode.lie[1]);
    getOn();
  }
  // How a throw with the current line would fly in still air: the points of its flight, and, for short throws,
  // the power (0..1 of the bar) at which it reaches the basket's distance at the height of the middle of the chains.
  function preview(putt, left) {
    const p = me.position, h = HOLES[mode.hole], scale = putt ? PUTT_POWER : 1, o = { bank: mode.bank + -mode.tip * TIP * mode.hand, hand: mode.hand };
    const chains = ground(...h.basket) + 1.05;
    const go = (power, pts) => {
      const d = launch('disc', p.x, p.y + 1.25, p.z, mode.yaw, mode.pitch, power * scale, disc(), o);
      let at = -Infinity;
      for (let k = 0; !step(d, 1 / 120, world) && k < 1500; k++) {
        if (pts && k % 6 === 0) pts.push([d.x, d.y, d.z]);
        if (at === -Infinity && !d.slide && Math.hypot(d.x - p.x, d.z - p.z) >= left) { at = d.y; if (!pts) break; }
      }
      pts?.push([d.x, d.y, d.z]);
      return at;                                    // its height as it passes the basket's distance
    };
    let need = null;
    if (left <= 40 && go(1) >= chains) {
      let lo = 0, hi = 1;
      for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (go(mid) < chains) lo = mid; else hi = mid; }
      need = hi;
    }
    const pts = [];
    go(mode.pull ? Math.max(0.02, mode.pullPower) : need ?? 1, pts);
    return { pts, need };
  }
  function discFrame(dt, aim) {
    const h = HOLES[mode.hole], by = ground(...h.basket);
    if (aim.b && !mode.wasB && !mode.disc && gear.discs.length > 1) {   // △ or 2: the next disc in the bag
      gear.disc = gear.discs[(gear.discs.indexOf(gear.disc) + 1) % gear.discs.length];
      toast(`${disc().name}: ${disc().kind} (${disc().flight})`, 3);
    }
    mode.wasB = aim.b;
    const left = Math.hypot(mode.lie[0] - h.basket[0], mode.lie[1] - h.basket[1]), putt = left <= PUTT;
    if (mode.wait > 0) {                          // a pause to see where it went
      discBar(false);
      if ((mode.wait -= dt) <= 0) {
        if (mode.next === 'done') return finishRound();
        const fresh = mode.next === 'hole';
        if (fresh) { mode.hole++; mode.throws = 0; mode.lie = [...HOLES[mode.hole].tee]; }
        mode.next = null;
        discMesh.visible = false;
        toHole(fresh);
      }
    } else if (mode.disc) {
      const d = mode.disc;
      for (let k = 0; k < 4 && !d.done; k++) {
        const was = [d.x, d.y, d.z];
        step(d, dt / 4, world);
        const hit = d.done || d.slide ? null : basket(d, was, h.basket[0], by, h.basket[1]);
        if (hit === 'chains') {
          mode.disc = null;
          discMesh.position.set(h.basket[0] + (d.x - h.basket[0]) * 0.5, by + BASKET.tray + 0.05, h.basket[1] + (d.z - h.basket[1]) * 0.5);
          discMesh.rotation.set(0, 0, 0);
          const far = Math.hypot(h.basket[0] - mode.from[0], h.basket[1] - mode.from[1]);
          return holed(0, far > PUTT ? `Chains from ${far.toFixed(0)} m!` : far > 8 ? 'Chains!' : '');
        }
        if (hit) {
          sound.clank();
          if (hit === 'spit' || hit === 'through') sound.chains();
          toast({ spit: 'Spit out of the chains!', through: 'Straight through the chains!', band: 'Off the top band.', cage: 'Off the cage.', pole: 'Off the pole.' }[hit], 2);
        }
      }
      discMesh.position.set(d.x, d.y + 0.02, d.z);
      discMesh.rotation.set(0, Math.atan2(d.vx, d.vz), d.slide ? 0 : -d.bank * d.hand, 'YXZ');
      const n = trail.userData.n, pos = trail.geometry.attributes.position;
      if (!d.slide && n < pos.count) { pos.setXYZ(n, d.x, d.y, d.z); pos.needsUpdate = true; trail.geometry.setDrawRange(0, n + 1); trail.userData.n = n + 1; }
      if (d.done) {
        mode.disc = null;
        const far = Math.hypot(d.x - mode.from[0], d.z - mode.from[1]);
        if (d.done === 'water' || d.done === 'gone') {
          if (d.done === 'water') sound.splash();
          mode.throws++;
          mode.said = `${d.done === 'water' ? 'In the water' : 'Out of bounds'}: one throw penalty`;
          toast(d.done === 'water' ? 'In the water: one throw penalty. Throw again from where you were.' : 'Out of bounds: one throw penalty.');
        } else {
          mode.lie = [d.x, d.z];
          mode.said = `${far.toFixed(0)} m${d.landed ? `, skidded ${Math.hypot(d.x - d.landed[0], d.z - d.landed[1]).toFixed(0)} m` : ''} · ${mode.release}`;
          if (Math.hypot(d.x - h.basket[0], d.z - h.basket[1]) < TAP_IN) return holed(1, 'tap');
        }
        mode.wait = 1.3;
      }
    } else if (discThrow(dt, aim, putt)) {
      const { power: pull, tip } = mode.threw, p = me.position, bank = mode.bank - tip * TIP * mode.hand;
      const deg = Math.round(Math.abs(bank) * 57.3);
      mode.release = `${Math.round(pull * 100)}% power, ${deg < 2 ? 'flat' : `${bank > 0 ? 'hyzer' : 'anhyzer'} ${deg}°`}`;
      mode.throws++;
      mode.from = [p.x, p.z];
      mode.puttThrow = putt;
      // A little scatter off the aim, more the harder you throw.
      const off = (Math.random() + Math.random() - 1) * SCATTER * pull * (putt ? 0.5 : 1);
      mode.disc = launch('disc', p.x, p.y + 1.25, p.z, mode.yaw + off, mode.pitch, pull * (putt ? PUTT_POWER : 1), disc(),
        { bank, hand: mode.hand, wind: mode.wind });
      discMesh.visible = trail.visible = true;
      setLine(trail, [[p.x, p.y + 1.25, p.z]]);
      path.visible = false;
      sound.whoosh();
    }
    // The flight line for the current aim, worked out again when the aim changes (at most ten times a second).
    if (!mode.disc && mode.wait <= 0) {
      const key = [mode.yaw, mode.pitch, mode.bank, mode.hand, gear.disc, putt, Math.round(mode.tip * 25), mode.pull ? Math.round(mode.pullPower * 40) : -1].map(v => typeof v === 'number' ? v.toFixed(3) : v).join();
      mode.since = (mode.since ?? 0) + dt;
      if (key !== mode.key && mode.since > 0.1) {
        mode.key = key; mode.since = 0;
        const { pts, need } = preview(putt, left);
        setLine(path, pts);
        mode.need = need;
      }
      path.visible = true;
      reach.style.display = mode.need != null ? 'block' : 'none';
      reach.style.left = `${(mode.need ?? 0) / OVER * 100}%`;
    } else path.visible = false;
    // The camera: behind your shoulder while you aim, then after the disc. Putting, it drops to your eyes and
    // zooms in on the basket (the basket about a quarter of the screen high), and stays there while the putt flies.
    const fx = Math.sin(mode.yaw), fz = Math.cos(mode.yaw), p = me.position;
    const view = putt && (!mode.disc || mode.puttThrow) && mode.next !== 'hole' && mode.next !== 'done' || mode.puttThrow && mode.wait > 0;
    me.visible = !view;
    const fov = view ? Math.max(16, Math.min(58, 4 * Math.atan(1.5 / Math.max(1, left)) * 57.3)) : 58;
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
    if (view) {
      const at = Math.max(3, left);
      follow(p.x - fx * 0.3, p.y + 1.6, p.z - fz * 0.3, new THREE.Vector3(p.x + fx * at, p.y + 1.25 + Math.tan(mode.pitch) * at, p.z + fz * at), dt);
    } else if (mode.disc) follow(mode.disc.x - Math.sin(mode.yaw) * 6, mode.disc.y + 3, mode.disc.z - Math.cos(mode.yaw) * 6, discMesh.position, dt);
    else follow(p.x - fx * 3.6 + fz * 0.6, p.y + 2.1, p.z - fz * 3.6 - fx * 0.6, new THREE.Vector3(p.x + fx * 12, p.y + 1 + mode.pitch * 14, p.z + fz * 12), dt);
    const sofar = mode.strokes.reduce((a, b) => a + b, 0) - HOLES.slice(mode.first, mode.first + mode.strokes.length).reduce((n, q) => n + q.par, 0);
    const [wx, wz] = mode.wind, ws = Math.hypot(wx, wz), rel = Math.atan2(wx, wz) - mode.yaw;
    const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][((Math.round(-rel / (Math.PI / 4)) % 8) + 8) % 8];
    const bank = mode.bank - mode.tip * TIP * mode.hand, deg = Math.round(Math.abs(bank) * 57.3), angle = deg < 2 ? 'flat' : `${bank > 0 ? 'hyzer' : 'anhyzer'} ${deg}°`;
    panel.textContent = `Hole ${mode.hole + 1} of ${HOLES.length} · par ${h.par} · ${left.toFixed(0)} m to the basket · ${ws < 0.5 ? 'calm' : `wind ${ws.toFixed(1)} m/s ${arrow}`}`
      + `\n${mode.next ? 'Holed' : `Throw ${mode.throws + 1}`} · round ${sofar === 0 ? 'level' : sofar > 0 ? '+' + sofar : sofar} · ${putt ? 'putt' : mode.hand > 0 ? 'backhand' : 'forehand'}, ${angle}, aim ${(mode.pitch * 57.3).toFixed(0)}° ${mode.pitch >= 0 ? 'up' : 'down'}`
      + `\n${disc().name} (${disc().kind}, ${disc().flight})${gear.discs.length > 1 ? ` · ${aim.pad ? '△' : '2'} changes` : ''}${mode.said ? ` · last: ${mode.said}` : ''}`;
  }
  // Aims, sets the release, and draws the power while the button is held; true on the frame it is let go.
  function discThrow(dt, aim, putt) {
    const slow = putt ? 0.4 : 1, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    mode.yaw -= aim.x * dt * 0.9 * slow;
    mode.pitch = clamp(mode.pitch + aim.y * dt * 0.45 * slow, -0.2, 0.75);   // up and down: W S, the stick or the d-pad
    mode.bank = clamp(mode.bank + (aim.tilt || 0) * dt * 0.6, -0.7, 0.7);
    if (aim.style && !mode.wasStyle && !putt) mode.hand = -mode.hand;
    mode.wasStyle = aim.style;
    me.rotation.y = mode.yaw;
    bar.style.display = 'block';
    discBar(true);
    // The pull this frame: the right stick pulled down, a mouse drag, or Space or Cross held (power only).
    let pull = null;
    if ((aim.ry || 0) > 0.2) pull = { power: clamp((aim.ry - 0.2) / 0.75, 0, 1), tip: clamp(aim.rx || 0, -1, 1), how: 'stick' };
    else if (drag.on) pull = drag.dy > 6 ? { power: clamp(drag.dy / 220, 0, 1), tip: clamp(drag.dx / 160, -1, 1), how: 'mouse' } : null;
    else if (aim.held && (mode.pull?.how === 'button' || !wasHeld)) {
      charge = mode.pull?.how === 'button' ? Math.min(1, charge + dt) : 0;   // a second to full
      pull = { power: charge, tip: 0, how: 'button' };
    }
    let threw = false;
    if (pull) {
      const now = performance.now();
      mode.hist = (mode.hist ?? []).filter(h => now - h.t < 300).concat({ ...pull, t: now });
      mode.pull = pull;
    } else if (mode.pull) {
      // Let go. Thrown with the strongest pull of the last 80 ms (the stick passes through weaker ones on its
      // way back); a stick eased back from its peak over more than FLICK seconds, or a drag back to the start,
      // puts the throw away instead.
      const now = performance.now(), hist = mode.hist ?? [], top = Math.max(0, ...hist.map(h => h.power));
      const recent = hist.filter(h => now - h.t < 80).reduce((a, h) => (h.power >= a.power ? h : a), mode.pull);
      const lastFull = hist.filter(h => h.power >= top * 0.8).pop();   // the last moment the pull was near its strongest
      const eased = mode.pull.how === 'stick' && (!lastFull || now - lastFull.t > FLICK * 1000);
      const back = mode.pull.how === 'mouse' && !drag.on && drag.dy <= 6;
      if (!eased && !back && recent.power > 0.03) { threw = true; swing = 0.25; mode.threw = recent; }
      else toast('Throw put away.', 1.5);
      mode.pull = null; mode.hist = [];
    }
    mode.pullPower = mode.pull?.power ?? 0;
    mode.tip = mode.pull?.tip ?? 0;
    wasHeld = aim.held;
    if (mode.pull) arm.rotation.x = mode.pullPower * 1.2;            // drawn back
    else if (swing > 0) { swing -= dt; arm.rotation.x = -1.4 * (1 - swing / 0.25); } else arm.rotation.x *= 0.9;
    held.visible = !mode.disc;
    fill.style.width = `${(threw ? mode.threw.power : mode.pullPower) * 100}%`;
    needle.style.left = `${50 + mode.tip * 50}%`;
    return threw;
  }

  // ---- The biathlon: ride round the flag and back, then five stones at five cans. ----
  function startRun() {
    run = { t: 0, turned: false };
    sound.go();
    toast(`Biathlon: ride round the red flag on ${RANGE.trail} and back, then knock down five cans. Each one left standing adds ${MISS} s. Enter or d-pad ◀ ▶ gives up.`, 7);
  }
  // Shooting, first person. The slingshot is sighted in for the cans: at full draw a stone crosses the
  // middle of the reticle at the rail. Hold to draw (DRAW s to full; the view closes in as you draw), let
  // go to shoot. The aim drifts a little all the time, less with a better slingshot and least just after
  // full draw; held at full past HOLD s the arm starts to shake. Half drawn, the stone falls short and low.
  // Mouse: click the view to aim with the mouse (Esc frees it), hold a button to draw. Controller: left
  // stick aims; ✕, R2 or the right stick pulled down draws.
  const SIGHT = RANGE ? Math.hypot(RANGE.rail[0] - RANGE.mat[0], RANGE.rail[1] - RANGE.mat[1]) : 18;
  const DRAW = 0.7, HOLD = 1.5, EYE = 1.55;
  const zero = (pitch, g) => sightIn(pitch, g, SIGHT);
  // The slingshot in your hands, in front of the camera: fork, bands and the pouch that comes back as you draw.
  const sightGroup = new THREE.Group();
  const forkMat = flat(0x6b4423);
  [[0, -0.125, 0.008, 0.07], [-0.017, -0.075, 0.005, 0.045], [0.017, -0.075, 0.005, 0.045]].forEach(([x, y, r, h], k) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6), forkMat);
    m.position.set(x, y, -0.5); m.rotation.z = k ? -Math.sign(x) * 0.35 : 0; sightGroup.add(m);
  });
  const bandGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  const bands = new THREE.Line(bandGeo, new THREE.LineBasicMaterial({ color: 0xd9a441 }));
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.006, 0.008), flat(0x3b2a1a));
  sightGroup.add(bands, pouch);
  sightGroup.visible = false;
  scene.add(sightGroup);
  // A stoneTrail behind the stone in flight, so you can see where it went.
  const TRAIL = 24, trailGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3));
  const stoneTrail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
  stoneTrail.frustumCulled = false; stoneTrail.visible = false; scene.add(stoneTrail);
  // Where a missed stone hit the bank or the ground: a puff of dust.
  const missPuff = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xc8b089, transparent: true, opacity: 0 }));
  scene.add(missPuff);
  // The reticle: a drawRing with a dot, and a drawRing that closes in as you draw. Five can marks under it.
  Object.assign(cross.style, { width: '44px', height: '44px', background: 'none', filter: 'none' });
  cross.innerHTML = '<div style="position:absolute;inset:0;border:2px solid rgba(255,255,255,.9);border-radius:50%;box-shadow:0 0 3px #000"></div>'
    + '<div data-r style="position:absolute;left:50%;top:50%;width:100%;height:100%;transform:translate(-50%,-50%);border:2px solid #facc15;border-radius:50%"></div>'
    + '<div style="position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;background:#fff;border-radius:50%;box-shadow:0 0 2px #000"></div>';
  const drawRing = cross.querySelector('[data-r]');
  const shotNote = document.createElement('div');
  Object.assign(shotNote.style, { position: 'fixed', left: '50%', top: 'calc(50% + 40px)', transform: 'translateX(-50%)', color: '#fff', font: '700 16px system-ui, sans-serif',
    textShadow: '0 0 4px #000', display: 'none', whiteSpace: 'nowrap' });
  document.body.append(shotNote);
  const note = (text, color = '#fff') => { shotNote.textContent = text; shotNote.style.color = color; shotNote.style.display = 'block'; mode.noteT = 1.8; };
  // The mouse: once the view is clicked it aims (pointer lock), and a held button draws.
  let mouseDX = 0, mouseDY = 0, mouseHeld = false;
  addEventListener('mousemove', e => {   // a jump of hundreds of pixels comes with taking the lock in some browsers: not a real move
    if (mode?.kind === 'shoot' && document.pointerLockElement && Math.abs(e.movementX) + Math.abs(e.movementY) < 200) { mouseDX += e.movementX; mouseDY += e.movementY; }
  });
  addEventListener('mousedown', e => {
    if (mode?.kind !== 'shoot' || e.target.closest?.('button, input, select')) return;
    if (!document.pointerLockElement) document.body.requestPointerLock?.();
    else mouseHeld = true;
  });
  addEventListener('mouseup', () => { mouseHeld = false; });

  function startShooting(practice = false) {
    park(...RANGE.mat);
    setCans(true);
    const mid = RANGE.cans[2], eyeY = ground(...RANGE.mat) + EYE, d = Math.hypot(mid[0] - RANGE.mat[0], mid[2] - RANGE.mat[1]);
    getOff('shoot', { yaw: Math.atan2(mid[0] - RANGE.mat[0], mid[2] - RANGE.mat[1]), pitch: Math.atan2(mid[1] + 0.06 - eyeY, d), stones: [], left: 5, wait: 0, practice, t: Math.random() * 9, draw: 0, full: 0, armed: false, slow: 0, noteT: 0 });
    stand(...RANGE.mat, mode.yaw);
    me.visible = false;                            // first person
    cross.style.display = 'block';
    bar.style.display = 'block';
    sightGroup.visible = true;
    mouseDX = mouseDY = 0;
  }
  function endShooting() {
    sightGroup.visible = stoneTrail.visible = false;
    shotNote.style.display = 'none';
    if (document.pointerLockElement) document.exitPointerLock?.();
  }
  // Each can: on the rail until hit, then it flies off with the stone's push, tumbles and bounces to rest.
  function knock(i, s) {
    const c = cans[i], u = c.userData;
    u.down = true;
    u.v = [s.vx * 0.12 + (Math.random() - 0.5), 2.2 + Math.random(), s.vz * 0.12 + (Math.random() - 0.5)];
    u.spin = [8 + Math.random() * 10, Math.random() * 6, (Math.random() - 0.5) * 10];
    u.rest = false;
    sound.clank();
  }
  function tumble(dt) {
    cans.forEach(c => {
      const u = c.userData;
      if (!u.down || u.rest || !u.v) return;
      u.v[1] -= 9.81 * dt;
      c.position.x += u.v[0] * dt; c.position.y += u.v[1] * dt; c.position.z += u.v[2] * dt;
      c.rotation.x += u.spin[0] * dt; c.rotation.y += u.spin[1] * dt; c.rotation.z += u.spin[2] * dt;
      // The earth bank behind the rail stops a can flying back into it.
      const back = (c.position.x - RANGE.rail[0]) * Math.sin(RANGE.facing) + (c.position.z - RANGE.rail[1]) * Math.cos(RANGE.facing);
      if (back > 3.3 && c.position.y < ground(...RANGE.rail) + 1.5 && u.v[0] * Math.sin(RANGE.facing) + u.v[2] * Math.cos(RANGE.facing) > 0) {
        u.v[0] *= -0.3; u.v[2] *= -0.3; sound.clank();
      }
      const floor = ground(c.position.x, c.position.z) + 0.04;
      if (c.position.y < floor) {
        c.position.y = floor;
        if (Math.abs(u.v[1]) > 0.7) sound.clank();      // the tin rattling on the ground
        u.v = [u.v[0] * 0.55, -u.v[1] * 0.35, u.v[2] * 0.55];
        u.spin = u.spin.map(w => w * 0.5);
        if (Math.hypot(...u.v) < 0.25) { u.rest = true; c.rotation.x = Math.PI / 2; }   // lying on its side
      }
    });
  }
  function shootFrame(realDt, aim) {
    if (run) run.t += realDt;                      // the race clock never slows
    const dt = mode.slow > 0 ? realDt * 0.25 : realDt;
    mode.slow -= realDt;
    const g = sling(), dir = RANGE.facing;
    // Stones in flight: cans, and where a miss went.
    for (const s of mode.stones) if (!s.done) {
      for (let k = 0; k < 4 && !s.done; k++) {
        const a = [s.x, s.y, s.z];
        step(s, dt / 4, world);
        cans.forEach((c, i) => {
          if (s.done || c.userData.down || passBy(a, [s.x, s.y, s.z], RANGE.cans[i].map((v, j) => j === 1 ? v + 0.06 : v)) > 0.11) return;
          knock(i, s);
          s.done = 'can';
          const standing = cans.filter(q => !q.userData.down).length;
          if (!standing) { mode.slow = 1.2; mode.lastCan = c; }   // the last can goes in slow motion
          note(standing ? 'Hit!' : 'All five!', '#4ade80');
        });
        // Crossing the rail without a hit: say how far off the nearest standing can it was.
        const along = q => (q[0] - RANGE.mat[0]) * Math.sin(dir) + (q[2] - RANGE.mat[1]) * Math.cos(dir);
        if (!s.done && !s.crossed && along([s.x, s.y, s.z]) >= SIGHT) {
          s.crossed = true;
          const side = (s.x - RANGE.mat[0]) * Math.cos(dir) - (s.z - RANGE.mat[1]) * Math.sin(dir);
          const near = RANGE.cans.map((c, i) => [c, i]).filter(([, i]) => !cans[i].userData.down)
            .map(([c]) => [(c[0] - RANGE.mat[0]) * Math.cos(dir) - (c[2] - RANGE.mat[1]) * Math.sin(dir), c[1] + 0.06])
            .sort((p, q) => Math.abs(p[0] - side) - Math.abs(q[0] - side))[0];
          if (near) {
            const up = s.y - near[1], across = near[0] - side, cm = v => `${Math.round(Math.abs(v) * 100)} cm`;
            const parts = [Math.abs(up) > 0.05 && `${cm(up)} ${up > 0 ? 'high' : 'low'}`, Math.abs(across) > 0.05 && `${cm(across)} ${across > 0 ? 'right' : 'left'}`].filter(Boolean);
            note(`Miss: ${parts.join(', ') || 'just past it'}`, '#fca5a5');
          }
        }
      }
      if (s.done && s.done !== 'can') {            // a missPuff where it landed
        missPuff.position.set(s.x, s.y + 0.05, s.z); missPuff.material.opacity = 0.8; missPuff.scale.setScalar(0.5);
        if (!s.crossed) note(s.drawn < 0.9 ? 'Short: draw it all the way back' : 'Way off: it never reached the rail', '#fca5a5');
      }
    }
    if (missPuff.material.opacity > 0) { missPuff.material.opacity = Math.max(0, missPuff.material.opacity - dt * 1.2); missPuff.scale.multiplyScalar(1 + dt * 2); }
    tumble(dt);
    const live = mode.stones.find(s => !s.done);
    stoneMesh.visible = stoneTrail.visible = !!live;
    if (live) {
      stoneMesh.position.set(live.x, live.y, live.z);
      stoneMesh.scale.setScalar(1.6);
      const pts = live.stoneTrail ??= [];
      pts.unshift(live.x, live.y, live.z); pts.length = Math.min(pts.length, TRAIL * 3);
      const arr = trailGeo.attributes.position.array;
      for (let k = 0; k < TRAIL * 3; k++) arr[k] = pts[Math.min(k, pts.length - 3 + (k % 3))] ?? pts[k % 3];
      trailGeo.attributes.position.needsUpdate = true;
    }

    // Aim: stick or keys, fine aim on the right stick, the mouse once the view is clicked.
    mode.yaw -= aim.x * 0.35 * realDt + mouseDX * 0.0011;
    mode.pitch = Math.max(-0.25, Math.min(0.35, mode.pitch + aim.y * 0.25 * realDt - mouseDY * 0.0011));
    mouseDX = mouseDY = 0;
    // Draw: a fresh press of Space, ✕, R2 or a mouse button; let go to shoot.
    const pull = !!(aim.held || aim.r2 || mouseHeld || (aim.ry || 0) > 0.5);   // as in disc golf, pulling the right stick down draws
    if (pull && !wasHeld && mode.left > 0 && !live) mode.armed = true;
    if (pull && mode.armed) { mode.draw = Math.min(DRAW, mode.draw + realDt); if (mode.draw >= DRAW) mode.full += realDt; }
    const drawn = mode.draw / DRAW;
    // The drift: always a little, less with a better slingshot, least just after full draw; it grows as the arm tires.
    mode.t += realDt;
    const amp = g.spread * (mode.armed ? (drawn < 1 ? 1.4 : 0.8) : 1.2) + Math.max(0, mode.full - HOLD) * 0.007;
    const swayY = amp * (Math.sin(mode.t * 2.3) * 0.7 + Math.sin(mode.t * 3.7 + 1.3) * 0.3);
    const swayP = amp * (Math.sin(mode.t * 1.9 + 0.7) * 0.7 + Math.sin(mode.t * 4.1) * 0.3);
    const yaw = mode.yaw + swayY, pitch = mode.pitch + swayP;
    if (!pull && wasHeld && mode.armed) {
      if (drawn > 0.15) {
        mode.left--;
        sound.snap();
        const e = [me.position.x, me.position.y + EYE, me.position.z];
        mode.stones.push(Object.assign(launch('stone', ...e, yaw, zero(pitch, g), drawn, g), { drawn }));
      }
      mode.armed = false; mode.draw = 0; mode.full = 0;
    }
    wasHeld = pull;
    fill.style.width = `${drawn * 100}%`;
    drawRing.style.width = drawRing.style.height = `${(1.9 - 0.9 * drawn) * 100}%`;
    drawRing.style.borderColor = mode.full > HOLD ? '#ef4444' : drawn >= 1 ? '#4ade80' : '#facc15';
    if ((mode.noteT -= realDt) <= 0) shotNote.style.display = 'none';

    // Done: a moment to watch the last stone and cans, then the result.
    const settled = !live && cans.every(c => !c.userData.down || c.userData.rest || c.position.y < -50) && mode.slow <= 0;
    if (mode.left === 0 && !live && mode.wait === 0 && cans.every(c => c.userData.down) && !gear.slings.includes(PRIZE_SLING)) {
      gear.slings.push(PRIZE_SLING);            // the prize for the first clean five
      setTimeout(() => toast(`Five for five! The range keeper hands you a ${SLINGS[PRIZE_SLING].name}: faster stones, straighter shots.`, 7), 3000);
    }
    if (mode.left === 0 && !live && (mode.wait += realDt) > (settled ? 1 : 3)) {
      const hit = cans.filter(c => c.userData.down).length, missed = 5 - hit;
      endShooting();
      if (mode.practice) {
        getOn();
        toast(`${hit}/5 cans down.${hit < 5 ? ' Draw all the way and let go while the reticle sits on the can.' : ' Clean!'} Ready for the race? Press again at the mat.`, 6);
        return;
      }
      const time = run.t + missed * MISS, best = state.biathlonBest;
      state.biathlonBest = Math.min(best ?? Infinity, time);
      run = null;
      getOn();
      earn((best == null ? 5 : time < best ? 3 : 0) + hit + (hit === 5 ? 3 : 0),
        `Biathlon: ${clock(time)} (${hit}/5 cans${missed ? `, +${missed * MISS} s` : ', clean!'}).${best == null ? '' : time < best ? ' A new best.' : ` Your best is ${clock(best)}.`}`);
      return;
    }

    // First person, down the slingshot; the view closes in as you draw. In slow motion it watches the last can.
    const p = me.position, cp = Math.cos(pitch), ey = p.y + EYE;
    camera.position.set(p.x, ey, p.z);
    if (mode.slow > 0 && mode.lastCan) camera.lookAt(mode.lastCan.position);
    else camera.lookAt(p.x + Math.sin(yaw) * cp * 10, ey + Math.sin(pitch) * 10, p.z + Math.cos(yaw) * cp * 10);
    const fov = mode.slow > 0 ? 16 : 42 - 14 * drawn;   // narrower than riding, to see the cans; closer still at full draw
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, realDt * 8); camera.updateProjectionMatrix(); }
    me.rotation.y = mode.yaw;
    // The slingshot in front of the camera: bands from the prong tips back to the pouch.
    sightGroup.position.copy(camera.position); sightGroup.quaternion.copy(camera.quaternion);
    sightGroup.visible = mode.slow <= 0;
    const pz = -0.5 + 0.28 * drawn, b = bandGeo.attributes.position.array;
    const py = -0.05 - 0.05 * drawn;            // drawn back to the cheek, below the line of sight
    b.set([-0.026, -0.055, -0.5, 0, py, pz, 0.026, -0.055, -0.5]);
    bandGeo.attributes.position.needsUpdate = true;
    pouch.position.set(0, py, pz);
    pouch.visible = mode.left > 0 && !live;
    const marks = cans.map(c => c.userData.down ? '●' : '○').join(' ');
    panel.textContent = `${run ? `Biathlon ${clock(run.t)}` : 'Practice'} · ${marks} · stones left ${mode.left}\n${g.name}${document.pointerLockElement ? '' : aim.pad ? '' : ' · click the view to aim with the mouse'}`;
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
          { label: t ? `Play from hole ${t + 1}` : `Play the course (par ${COURSE_PAR})`, note: state.discBest ? `Best round ${state.discBest}` : 'Pull back, tip to curve, flick to throw', go: () => startRound(t) },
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
