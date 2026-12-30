// Something to shoot with up while you ride, ski, paddle or fly (mountaim.js has the sums and Finn's words): R3 or G brings it up and puts it away, on every
// mount alike. While it is up the right stick or the mouse aims, R2 or a click fires, L2 or the right button steadies, △ or 2 goes to the next thing you own,
// and the mount goes on being ridden with the rest. The trigger, what is in the air and what it hits are activities.js's quick hands. main.js calls before() at
// the top of a frame, pad() on the controller, and after() last thing, just before the picture is drawn.
import * as THREE from 'three';
import { SEATS, LOOK, PITCH, mountGun, mountPick, mountGuns, overShoulder, holdOf, dirOf, twistOf, without, GUN_KEYS } from './mountaim.js';
import { gunShape, tipsOf } from './gunshapes.js';
import { paintGun } from './paintball.js';
import { bakeFlat } from './partMesh.js';
import { shown } from './showing.js';

const ON = { horse: 'the horse', ski: 'skis', board: 'the board', boat: 'the boat', motor: 'the boat', glider: 'the glider', para: 'the glider', heli: 'the helicopter' };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// mount(): what you are on, or null: { kind (SEATS), eye(v), facing, speed, sliding (a horse drifting), hold(H) draws your arms round it (H null: let go), look(yaw) as it is put away }.
export function createMounted({ scene, camera, world, state, activities, sound, toast, rumble, firstPerson, touching, mount, busy, save }) {
  let up = 0, on = false, yaw = 0, pitch = 0, fov = LOOK.fov, was = null, gunId = '', tellT = 0, sat = null, told = 0, last = null, marks = null, forced = null, swapper = null, soft = null, hand = null, shownOn = false, hintT = 0, hintOn = '';
  const keys = {}, btn = { pull: false, steady: false, swap: false }, eye = new THREE.Vector3(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), T = new THREE.Vector3(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
  const group = new THREE.Group(), built = {}; group.visible = false; scene.add(group);
  const cordMat = new THREE.MeshLambertMaterial({ color: 0xe9e2cf }), cords = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 5), cordMat); m.visible = false; scene.add(m); return m; });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.72, 5).rotateX(Math.PI / 2).translate(0, 0, 0.3), new THREE.MeshLambertMaterial({ color: 0xcdb58a })); shaft.visible = false; scene.add(shaft);
  const card = document.createElement('div'); card.className = 'plainwords';
  card.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);text-align:center;white-space:pre-line;display:none;pointer-events:none;z-index:6';
  document.body.append(card);

  const id = () => forced ?? mountPick(state), look = () => paintGun(id())?.look ?? 'sling';
  function build() {
    if (gunId === id()) return; gunId = id();
    const l = look(); if (!built[l]) { const g = built[l] = new THREE.Group(); gunShape(g, l, 0x2a2b2e, false); bakeFlat(g); group.add(shown(g)); }
    for (const k in built) built[k].visible = k === l;
  }
  function tell(pad) {
    if (soft?.quiet) return;
    const g = mountGun(id()), many = !forced && mountGuns(state).length > 1, hold = g.type === 'sling' || g.type === 'bow' || g.type === 'blow' || g.type === 'pump';
    const how = touching() ? 'Drag to aim · Fire' + (hold ? ', held then let go' : '') + ' · Lower puts it away' : pad ? `Right stick aims · R2 ${hold ? 'held draws, let go shoots' : 'fires'} · L2 steadies${many ? ' · △ changes' : ''} · R3 puts it away`
      : `Mouse aims · ${hold ? 'click held draws, let go shoots' : 'click or F fires'} · right click or Q steadies${many ? ' · 2 changes' : ''} · G puts it away`;
    card.textContent = `${g.name}\n${how}${pad && sat === 'heli' ? '\nR1 climbs · L1 comes down' : ''}${sat === 'horse' ? `\n${touching() ? 'Steady' : pad ? 'L2' : 'Q'} in a turn drifts${touching() ? '' : ` · ${pad ? 'L1' : 'Shift'} gallops`}` : ''}`; card.style.display = 'block'; document.body.classList.add('aim-says'); tellT = told++ < 4 ? 7 : 2.2;
  }
  const hush = () => { card.style.display = 'none'; document.body.classList.remove('aim-says'); };
  const free = (x, y, z) => y - world.height(x, z) > 0.35 && !world.blocked(x, z, Infinity, y, 0.2) && !world.inTowerSolid(x, y, z);

  function raise(pad) {
    const m = mount(); if (!m || on || busy()) return false;
    on = true; sat = m.kind; camera.getWorldDirection(P); yaw = m.kind === 'heli' ? m.facing : Math.atan2(P.x, P.z); pitch = clamp(Math.asin(clamp(P.y, -1, 1)), -0.35, 0.3);
    if (!pad && !touching()) document.body.requestPointerLock?.()?.catch?.(() => {});
    sound.click?.(); tell(pad); return true;
  }
  // In a match on the move (`soft`, horsering.js) the aim helps a thumb: somebody close to the crosshair is half followed as they cross, for as long as they are in it; and with nobody there and
  // the stick let go a while, the view comes round by itself to the way your horse is going. A mouse is left alone.
  let held = null, idleT = 0;
  function stay(dt, stick, mouse, steady, m) {
    idleT = stick || mouse || steady || btn.pull || keys.KeyF ? 0 : idleT + dt; let best = null, near = 0.13; if (dt <= 0) return;
    for (const o of marks?.() ?? []) { const dx = o.x - eye.x, dz = o.z - eye.z, d = Math.hypot(dx, dz), b = Math.atan2(dx, dz), t = Math.atan2(o.y - eye.y, d), off = Math.hypot(wrap(b - yaw), t - pitch); if (d < 50 && off < near + (held?.of === o.of ? 0.05 : 0)) { near = off; best = { of: o.of, b, t }; } }
    if (best && held?.of === best.of && !mouse && (stick || btn.pull || steady) && Math.abs(wrap(best.b - held.b)) < 3 * dt) { const k = steady ? 0.7 : 0.55; yaw = wrap(yaw + wrap(best.b - held.b) * k); pitch = clamp(pitch + (best.t - held.t) * k, ...PITCH); }
    held = best; if (!best && idleT > 0.9 && m.speed > 3 && !document.pointerLockElement) { const d = wrap(m.facing - yaw); yaw = wrap(yaw + clamp(d * 1.4, -1.5, 1.5) * Math.min(1, idleT - 0.9) * dt); pitch += (-0.04 - pitch) * Math.min(1, dt * 0.8); }
  }
  function lower() {
    if (!on) return; on = false; btn.pull = btn.steady = false; for (const k in keys) keys[k] = false;
    mount()?.look?.(yaw); if (document.pointerLockElement) document.exitPointerLock?.();
    hush(); sound.click?.();
  }
  function next(pad, by = 1) { if (swapper?.(by)) return; if (forced || mountGuns(state).length < 2) return; state.gear.mount = mountPick(state, by); sound.click?.(); tell(pad); save(); }

  return {
    up: () => on, fired: () => on ? hand?.shotT ?? 9 : 9, steadying: () => on && !!(btn.steady || keys.KeyQ), yaw: () => yaw, pitch: () => pitch, eye: () => last, raise, lower, toggle: pad => on ? (lower(), true) : raise(pad), mountGun: () => mountGun(id()),
    // For a run or a match: a function that says what there is to hit, [{ x, y, z, r, name, hit(shot) }], a thing to shoot with that everybody gets (null: your own), and swap(by), which has △ and 2 for as long as it says so.
    set(o) { soft = o?.soft ?? null; if (soft?.quiet) hush(); marks = o?.marks ?? null; forced = o?.gun ?? null; swapper = o?.swap ?? null; },
    // What the buttons and keys are to the gun, and the rest of them for the mount.
    pad(pad) {
      const b = i => (pad?.pad?.buttons[i]?.value ?? 0) > 0.5, r = b(3);
      if (!on || !pad?.pad) { btn.swap = r; btn.pull = btn.steady = false; btn.x = btn.y = 0; return pad; }
      const c = v => Math.abs(v) < 0.1 ? 0 : Math.sign(v) * ((Math.abs(v) - 0.1) / 0.9) ** 1.6;
      btn.pull = b(7); btn.steady = b(6); btn.x = c(pad.pad.axes[2] || 0); btn.y = -c(pad.pad.axes[3] || 0);
      if (r && !btn.swap) next(true); btn.swap = r;
      if (pad.shiftFront) next(true, pad.shiftFront > 0 ? -1 : 1);
      return without(pad);
    },
    // A key pressed or let go: true if it is the gun's.
    key(e, down) {
      if (!on || !GUN_KEYS.includes(e.code) && !(down && e.code === 'Escape')) return false;
      if (!down) { keys[e.code] = false; return true; }
      if (e.repeat) return true;
      if (e.code === 'KeyG' || e.code === 'Escape') lower(); else if (e.code === 'Digit2') next(false); else keys[e.code] = true;
      return true;
    },
    // The mount's own camera goes on from where it left it, not from over your shoulder.
    before() { if (!was) return; camera.position.copy(was.p); camera.quaternion.copy(was.q); if (camera.fov !== was.fov || camera.near !== was.near) { camera.fov = was.fov; camera.near = was.near; camera.updateProjectionMatrix(); } was = null; },
    after(dt, pad = null) {
      const m = mount(); if (on !== shownOn) document.body.classList.toggle('aiming', shownOn = on);
      if (on && (!m || m.kind !== sat || busy())) lower();
      if ((tellT -= dt) <= 0 && card.style.display !== 'none') hush();
      // Said now and then, a while into a ride, until you have done it (not with the town's water on the horse: carry.js).
      if (!on && m && m.kind !== 'bike' && !(m.kind === 'horse' && window.horseback?.horse()?.laden) && (state.gear.mountTold ?? 0) < 4 && hintOn !== m.kind && (hintT += dt) > 25 && !busy()) { hintOn = m.kind; hintT = 0; state.gear.mountTold = (state.gear.mountTold ?? 0) + 1; toast(`You can shoot from ${ON[m.kind]}: ${touching() ? 'Aim' : pad?.pad ? 'R3' : 'G'} brings up ${mountGun(id()).name === 'Forked stick and band' ? 'your slingshot' : `the ${mountGun(id()).name}`}.`, 6); }
      if (on) state.gear.mountTold = 9;
      up = clamp(up + (on ? dt / 0.22 : -dt / 0.25), 0, 1);
      if (!m || up <= 0) { if (group.visible || last) { group.visible = shaft.visible = cords[0].visible = cords[1].visible = false; last = null; m?.hold?.(null); } activities.mountHands(dt, null); return; }
      build();
      const steady = (btn.steady || keys.KeyQ) && !m.sliding;         // a horse drifting has that button (horse.js driftAiming), and the view stays wide
      const S = SEATS[m.kind], first = firstPerson() || m.kind === 'heli', g = mountGun(id()), e = [0, 0, 0], k = up * up * (3 - 2 * up);
      m.eye(eye).toArray(e); last = e;
      if (on) {
        const [mx, my] = activities.mountMouse(), slow = hand?.slow ?? [1, 1], f = v => keys[v] ? 1 : 0, x = (btn.x || 0) + f('KeyL') - f('KeyJ'), y = (btn.y || 0) + f('KeyI') - f('KeyK');
        if (soft) stay(dt, x || y, mx || my, steady, m);
        yaw = wrap(yaw - x * LOOK.x * slow[0] * dt - mx * LOOK.mouse[0] * slow[1]); pitch = clamp(pitch + y * LOOK.y * slow[0] * dt - my * LOOK.mouse[1] * slow[1], ...PITCH);
      }
      was = { p: camera.position.clone(), q: camera.quaternion.clone(), fov: camera.fov, near: camera.near };
      const sway = hand?.sway ?? [0, 0], Y = yaw + sway[0], X = pitch + sway[1], at = first ? e : overShoulder(e, Y, X, S, free), d = dirOf(Y, X);
      P.set(...at); T.set(at[0] + d[0], at[1] + d[1], at[2] + d[2]); M.lookAt(P, T, UP); Q.setFromRotationMatrix(M);
      camera.position.lerp(P, k); camera.quaternion.slerp(Q, k);
      fov += ((steady || hand?.scoped && !m.sliding ? LOOK.steady : LOOK.fov) - fov) * (1 - Math.exp(-12 * dt));
      camera.fov = was.fov + (fov - was.fov) * k; if (first) camera.near = 0.1; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      hand = activities.mountHands(dt, on ? { at: e, id: id(), g, pull: btn.pull || keys.KeyF, steady, speed: m.speed, first, marks } : null);
      if (hand && hand.shotT < dt * 1.5) rumble(pad?.pad, 0.25 * (g.kick ?? 0.6), 0.5, 70);
      // In your hands, as anybody else sees it.
      const L = look(), H = holdOf(L, e, yaw, pitch, { drawn: hand?.drawn ?? 0, up: k }), D = dirOf(yaw, pitch), seen = !first;
      group.visible = seen; group.position.set(...H.grip); M.lookAt(T.set(...D), P.set(0, 0, 0), UP); group.quaternion.setFromRotationMatrix(M); group.updateMatrixWorld();
      const tips = seen && tipsOf(L);
      cords.forEach((c, i) => { c.visible = !!tips; if (!tips) return; const a = T.set(...tips[i]).applyMatrix4(group.matrixWorld), b = P.set(...H.hands[0]), l = a.distanceTo(b); c.position.copy(a).add(b).multiplyScalar(0.5); c.scale.set(1, l, 1); c.quaternion.setFromUnitVectors(UP, b.sub(a).divideScalar(l)); });
      shaft.visible = L === 'bow' && seen && (hand?.shotT ?? 9) > 0.35; if (shaft.visible) { shaft.position.set(...H.hands[0]); shaft.quaternion.copy(group.quaternion); }
      m.hold?.({ ...H, yaw, pitch, dir: D, twist: twistOf(yaw, m.facing), k, first });
    },
  };
}
