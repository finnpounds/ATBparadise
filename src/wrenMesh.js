// Wren by the water, drawn (wren.js has where and what is said; repairMesh.js makes this on chapter four's islands and gives it a frame): two
// folding chairs, her in one with a rod, a rod on a forked stick by the other, a flask, two cups, a bicycle on its stand, and by her chair a yellow
// glove that nobody mentions. While the cutscene is on (`show.wren`) you are drawn in the second chair, holding the second rod. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { still } from './partMesh.js';
import { box, rod, group, glove, foldingChair } from './repairMesh.js';
import { person, live } from './peopleMesh.js';
import { rodMesh, lureMesh } from './tackleMesh.js';
import { buildBike } from './bikeMesh.js';
import { PRESETS } from './catalogue.js';
import { pieceAt } from './fishing.js';
import { SPOT, HERS, YOURS, SEAT, here, off } from './wren.js';

const LOOK = [0x5b7f8c, 0x4d4638, 0xd8a27c, 0xa39a90, null];     // shirt, trousers, skin, hair, no cap
const OUT = 9, NEAR = 70, PITCH = 0.42, HOLD = [[-0.12, 0.74, 0.34], [-0.1, 0.83, 0.55]];    // metres out to the floats; how near before any of it moves; both hands on a rod

export function createWren({ scene, state }) {
  let all = null;
  const put = (g, x, z, yaw = 0, y = world.height(x, z)) => { g.position.set(x, y, z); g.rotation.y = yaw; all.add(g); return g; };
  // A rod, its line and its float: held(k) puts its grip in somebody's hands, or it lies on its stick.
  function tackle(id, seat, side) {
    const R = rodMesh(id), float = lureMesh('worm'), line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9 * 3), 3)), new THREE.LineBasicMaterial({ color: 0xe8ece8, transparent: true, opacity: 0.55 }));
    const [fx, fz] = off(side * (0.95 + 0.7), OUT), wy = pieceAt(fx, fz)?.y ?? world.height(fx, fz) + 0.3, tip = new THREE.Vector3(), P = line.geometry.attributes.position;
    if (float.userData.below) float.userData.below.visible = false;
    float.scale.setScalar(2.2);                                 // life size, it can't be made out from a chair
    line.frustumCulled = false;
    all.add(R.root, float, line);
    return (t, base, pitch, dip) => {
      R.root.position.copy(base); R.root.rotation.set(-pitch, seat.yaw + side * -0.06, 0, 'YXZ');
      R.joints.forEach((j, i) => { j.rotation.x = 0.012 * i + dip * 0.02 * i; });
      R.root.updateMatrixWorld(true); R.end.getWorldPosition(tip);
      float.position.set(fx + 0.05 * Math.sin(t * 0.5 + side), wy + 0.02 + 0.02 * Math.sin(t * 1.7 + side * 2) - dip * 0.05, fz + 0.05 * Math.cos(t * 0.4));
      float.rotation.set(0.12 * Math.sin(t * 1.3), 0, 0.12 * Math.cos(t * 1.1 + side));
      for (let i = 0; i < 9; i++) { const k = i / 8; P.setXYZ(i, tip.x + (float.position.x - tip.x) * k, tip.y + (float.position.y - tip.y) * k - 0.5 * k * (1 - k) * (1 - 0.8 * dip), tip.z + (float.position.z - tip.z) * k); }
      P.needsUpdate = true;
    };
  }
  let her, you, hers, hersTo, yoursTo, was = null;
  const grip = (seat, me) => { const s = Math.sin(seat.yaw), c = Math.cos(seat.yaw), k = me.userData.life.k, [x, y, z] = HOLD[0]; return new THREE.Vector3(seat.x + (c * x + s * z) * k, world.height(seat.x, seat.z) + y * k, seat.z + (c * z - s * x) * k); };   // where the right hand is
  function build() {
    all = new THREE.Group(); scene.add(all);
    put(foldingChair(0x2f5d46), HERS.x, HERS.z, HERS.yaw); put(foldingChair(0xc8553d), YOURS.x, YOURS.z, YOURS.yaw);
    const [mx, mz] = off(0, -1.35), [gx, gz] = off(-1.55, -1.25), [bx, bz] = off(-2.6, -3.3), [sx, sz] = off(1.05, -0.62);
    put(group(g => { rod(g, 0.045, 0.24, 0x3f6f58, -0.09, 0.12, 0); rod(g, 0.036, 0.06, 0xb9bec4, -0.09, 0.27, 0); for (const x of [0.06, 0.18]) { rod(g, 0.036, 0.07, 0xf0e6cc, x, 0.035, 0.05 * x); } box(g, 0.34, 0.012, 0.22, 0xb08a57, 0.04, 0.004, 0); }), mx, mz, SPOT.yaw + 0.3);
    put(glove(0xb8892a), gx, gz, SPOT.yaw + 0.9);
    put(group(g => { rod(g, 0.012, 0.62, 0x6a5038, 0, 0.31, 0); for (const s of [-1, 1]) rod(g, 0.01, 0.16, 0x6a5038, s * 0.045, 0.66, 0, 0, s * -0.6); }), sx, sz, SPOT.yaw);
    const bike = hers = buildBike(PRESETS['My Fuji Sundance'], { rider: false, lite: true });
    bike.rotation.order = 'YXZ'; put(bike, bx, bz, SPOT.yaw + 1.9); bike.rotation.z = -0.12; still(bike, true);
    her = person(LOOK); all.add(her);
    you = person({ kit: state.kit, look: state.look }); you.visible = false; all.add(you);
    hersTo = tackle('fenglass', HERS, -1); yoursTo = tackle('featherlight', YOURS, 1);
  }
  const sat = seat => ({ x: seat.x, y: world.height(seat.x, seat.z), z: seat.z, face: seat.yaw, sit: 1, seat: SEAT, feet: [0, 0.45] });
  return {
    // walker: you on foot, or null. on: the cutscene's own wishes: { bite: 0 to 1, look: she looks at you, talk } or null.
    frame(t, walker, cam, on) {
      if (!here(state)) return;
      if (!all) build();
      const far = Math.hypot(cam.x - SPOT.x, cam.z - SPOT.z), dt = Math.min(0.1, Math.max(0, t - (was ?? t)));
      all.visible = far < 260;
      hers.visible = far < 70;                               // (most of what this costs to draw)
      if (far > NEAR && was !== null) return;
      was = t;
      const p = walker?.position, d = p ? Math.hypot(p.x - HERS.x, p.z - HERS.z) : 99, water = off(-0.4, OUT);
      const eye = on ? (on.look ? [YOURS.x, world.height(YOURS.x, YOURS.z) + 1.2, YOURS.z] : null) : d < 7 && Math.sin(t * 0.35) > -0.2 ? [p.x, p.y + 1.4, p.z] : null;
      live(her, dt, { ...sat(HERS), hands: HOLD, look: eye ?? [water[0], SPOT_Y() - 1, water[1]] });
      hersTo(t, grip(HERS, her), PITCH, 0);
      you.visible = !!on;
      if (on) live(you, dt, { ...sat(YOURS), hands: HOLD, look: on.back ? [HERS.x, world.height(HERS.x, HERS.z) + 1.2, HERS.z] : [off(0.5, OUT)[0], SPOT_Y() - 1, off(0.5, OUT)[1]] });
      const [sx, sz] = off(1.05, -0.62), dip = on?.bite ?? 0;
      if (on) yoursTo(t, grip(YOURS, you), PITCH, dip); else yoursTo(t, new THREE.Vector3(...((q, h) => [q[0], h, q[1]])(off(1.05, -1.3), world.height(sx, sz) + 0.36)), 0.46, 0);
    },
  };
}
const SPOT_Y = () => world.height(SPOT.x, SPOT.z);
