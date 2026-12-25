// Small scenes of Homespoke's weather adventures (homeTide.js, homeLake.js, homeSnow.js): you off the bike for half a minute, pulling a boat along its rope, at
// Ida's table, in a fishing hut, on a sled. A scene is a generator: it says where everybody is and yields once a frame; the stage draws them, eases the
// camera, fades, and puts the bike back under you at the end. main.js gives it whole frames while one is on (homeFrame).
//
//   stage.play(function* (S) { S.me.want = {...}; S.cam([x, y, z], [x, y, z]); yield* S.wait(2); ... return { x, z, heading } })    where the bike is left
//
// S.input: { fwd, steer, back, press (the action button), leave (hop), lookX, lookY }. S.cast(who, extra) is somebody else: { want } like you (peopleMesh.js live), pitch and roll besides.
import * as THREE from 'three';
import { person, live, act } from './peopleMesh.js';

const lerp = (a, b, k) => a + (b - a) * k;

// A towel round the shoulders, in stripes: extra for person(). The chest is bone 1 (peopleMesh.js).
export function towel(add, a = 0xe9e2d0, b = 0xc2493d) {
  const lam = c => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17 + 0.017 * i, 0.187 + 0.017 * i, 0.075, 14, 1, true, 0.55, Math.PI * 2 - 1.1), lam(i % 3 === 1 ? b : a)); m.scale.set(1.35, 1, 0.92); m.position.set(0, 1.45 - 0.074 * i, -0.01); add(m, 1); }
  const roll = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.04, 6, 14, 4.7), lam(a)); roll.rotation.set(Math.PI / 2, 0, -0.78 - Math.PI / 2 + Math.PI); roll.position.set(0, 1.49, -0.01); roll.scale.set(1.25, 1, 1); add(roll, 1);
}

export function createStage({ scene, camera, bike, world, who, setRider, bikeMesh, poseBike, speak, ended }) {
  const shade = document.createElement('div'), cue = document.createElement('div');
  shade.style.cssText = 'position:fixed;inset:0;background:#0d1016;opacity:0;pointer-events:none;z-index:4;display:none';
  cue.className = 'lowcue'; cue.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);font:600 15px/1.45 system-ui,sans-serif;color:#fff;text-align:center;white-space:pre-line;text-shadow:0 1px 4px #000a;pointer-events:none;z-index:3;display:none';
  document.body.append(shade, cue);
  const plain = document.createElement('style'); plain.textContent = 'body.home-scene :is(#goal, #info, #minimap, #dare) { visibility: hidden !important; }'; document.head.append(plain);      // nothing about caps and gears over somebody's dinner
  let run = null, S = null, folk = [], things = [], dark = 0, fov0 = 60, want = null, eye = new THREE.Vector3(), look = new THREE.Vector3(), rate = 3, sway = 0, tilt = 0;
  const v = new THREE.Vector3();
  function cast(w, extra = null) {
    const me = person(w, { extra }), one = { me, want: { x: bike.x, y: bike.y, z: bike.z, face: 0 }, pitch: 0, roll: 0, act: name => act(me, name), hide(yes = true) { me.visible = !yes; } };
    me.rotation.order = 'YXZ'; scene.add(me); folk.push(one); return one;
  }
  function drop(one) { one.me.removeFromParent(); one.me.geometry?.dispose(); one.me.skeleton?.dispose?.(); folk = folk.filter(f => f !== one); }
  function clear() {
    for (const f of [...folk]) drop(f);
    for (const o of things) { o.removeFromParent(); o.traverse?.(q => q.geometry?.dispose()); }
    things = []; cue.style.display = 'none';
  }
  // The bike laid on its side in a boat: its middle over (x, z), its lowest point at y.
  let laid = null;
  function layBike(x, z, y, heading) {
    const m = bikeMesh(), flat = { lean: -1.45, pitch: 0, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, onStand: false, foot: 0, table: 0, steer: 0 };
    if (laid?.m !== m) {
      Object.assign(bike, flat, { x: 0, y: 0, z: 0, heading: 0 }); poseBike(m, bike); m.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(m), c = box.getCenter(v); laid = { m, x: c.x, z: c.z, y: box.min.y };
    }
    const s = Math.sin(heading), c = Math.cos(heading);
    Object.assign(bike, flat, { heading, x: x - (laid.x * c + laid.z * s), z: z - (laid.z * c - laid.x * s), y: y - laid.y }); poseBike(m, bike);
  }
  return {
    on: () => !!run, time: () => S?.t ?? -1,
    play(gen, extra = null) {
      if (run) return;
      setRider(false); document.body.classList.add('home-scene'); laid = null; fov0 = camera.fov; dark = 0; sway = tilt = 0;
      eye.copy(camera.position); camera.getWorldDirection(look); look.multiplyScalar(6).add(eye); want = null; rate = 3;
      const from = { x: bike.x, z: bike.z, heading: bike.heading };
      S = {
        dt: 0, t: 0, input: {}, from, cast, drop, layBike,
        add(o) { scene.add(o); things.push(o); return o; }, remove(o) { o.removeFromParent(); things = things.filter(q => q !== o); },
        // A lamp or a fire that really lights people, for as long as the scene is on. Put it in while the screen is dark: the first one takes a moment.
        lamp(at, color, power, reach) { const l = new THREE.PointLight(color, power, reach, 1.4); l.position.set(...at); return S.add(l); },
        // The bike put somewhere, leaning or on its side; null takes it out of sight.
        bike(p) { bikeMesh().visible = !!p; if (p) { Object.assign(bike, { lean: 0, pitch: 0, vx: 0, vz: 0, vy: 0, wheelie: 0, nose: 0, onStand: false, foot: 0, steer: 0, y: world.height(p.x ?? bike.x, p.z ?? bike.z) }, p); poseBike(bikeMesh(), bike); } },
        cam(at, to, { fov = fov0, ease = 3, cut = false } = {}) { want = { at, to, fov }; rate = ease; if (cut) { eye.set(...at); look.set(...to); camera.fov = fov; camera.updateProjectionMatrix(); } },
        cue(text) { cue.textContent = text ?? ''; cue.style.display = text ? 'block' : 'none'; },
        say(name, text, seconds = 5, at = null) { speak(name, '', `“${text}”`, seconds, at); },
        * wait(s) { for (let t = 0; t < s; t += S.dt) yield; },
        * until(f, most = 60) { for (let t = 0; t < most && !f(); t += S.dt) yield; },
        * out(s = 0.7) { while (dark < 1) { dark = Math.min(1, dark + S.dt / s); yield; } yield; },
        * in(s = 0.9) { yield; while (dark > 0) { dark = Math.max(0, dark - S.dt / s); yield; } },
      };
      S.me = cast(who(), extra);
      S.wear = f => { const was = S.me; S.me = cast(who(), f); Object.assign(S.me.want, was.want); drop(was); };      // dressed again: with a towel on, or off
      run = gen(S);
    },
    // One frame. Returns false on the frame the scene ends: the bike is yours again.
    frame(dt, input) {
      S.dt = dt; S.t += dt; S.input = input;
      const r = run.next();
      if (r.done) { this.end(r.value); return false; }
      for (const f of folk) if (f.me.visible) { live(f.me, dt, f.want); f.me.rotation.x = f.pitch; f.me.rotation.z = f.roll; }
      const k = 1 - Math.exp(-rate * dt);
      if (want) { eye.lerp(v.set(...want.at), k); look.lerp(v.set(...want.to), k); if (Math.abs(camera.fov - want.fov) > 0.05) { camera.fov = lerp(camera.fov, want.fov, k); camera.updateProjectionMatrix(); } }
      // The right stick (or the mouse) leans you round for a look, and lets go again.
      sway = lerp(sway, input.lookX || 0, 1 - Math.exp(-4 * dt)); tilt = lerp(tilt, input.lookY || 0, 1 - Math.exp(-4 * dt));
      camera.position.copy(eye); v.copy(look).sub(eye); const d = v.length(), a = Math.atan2(v.x, v.z) - sway * 0.8, p = Math.max(-1.3, Math.min(1.3, Math.asin(v.y / (d || 1)) - tilt * 0.45));
      camera.lookAt(eye.x + Math.sin(a) * Math.cos(p) * d, eye.y + Math.sin(p) * d, eye.z + Math.cos(a) * Math.cos(p) * d);
      shade.style.display = dark > 0 ? 'block' : 'none'; shade.style.opacity = dark;
      return true;
    },
    end(at) {
      if (!run) return;
      const back = at ?? S.from; run = null; clear(); document.body.classList.remove('home-scene');
      camera.fov = fov0; camera.updateProjectionMatrix();
      Object.assign(bike, { x: back.x, z: back.z, y: world.height(back.x, back.z), heading: back.heading ?? bike.heading, lean: 0, pitch: 0, wheelie: 0, wheelieRate: 0, nose: 0, vx: 0, vz: 0, vy: 0, steer: 0, onStand: false, grounded: true, walking: false });
      setRider(true); dark = 0; shade.style.display = 'none';
      const S1 = S; S = null; ended(); S1.after?.();
    },
  };
}
