// What you hold in both hands by the fire, sat down: a harmonica, a ukulele, a marshmallow on a stick, a knife and what it is carving (fireside.js
// has the rules). One group in your own frame: +x your left, +y up, +z ahead. Each frame, `play`, `toast` and `whittle` set the thing where it goes
// and say where your two hands are, as brewing.js does: out[1] the left and out[-1] the right, { at, w }, and out.lean.
import * as THREE from 'three';
import { merge, cyl, box, turned, shade } from './handheld.js';
import { BREADS, FILLS, TOPS, CORN } from './makings.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = x => Math.max(0, Math.min(1, x)), soft = x => { const u = clamp(x); return u * u * (3 - 2 * u); };
const PALE = 0xe3cda0, BARK = 0x6b4a2f, STEEL = 0xc3c8ce, UP = V(0, 1, 0);
const along = (g, a, b) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
const rod = (a, b, r, r2 = r, n = 7) => along(new THREE.CylinderGeometry(r2, r, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n), a, b);
const ball = (x, y, z, sx, sy = sx, sz = sx) => new THREE.SphereGeometry(1, 9, 7).scale(sx, sy, sz).translate(x, y, z);

// A soprano ukulele, 21 in long: its body at the origin, its neck along +x, the strings toward +z.
const ukulele = () => {
  const out = [], wood = 0xb9793a, dark = 0x3a241a;
  const body = new THREE.Shape(), pts = Array.from({ length: 40 }, (_, i) => { const t = i / 40 * Math.PI * 2, x = 0.115 * Math.cos(t), w = (x < 0 ? 0.083 : 0.064) - 0.016 * Math.exp(-((x - 0.012) ** 2) / 0.0008); return [x, Math.sin(t) * w * (1 + 0.12 * Math.abs(Math.sin(t)))]; });
  body.setFromPoints(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  out.push([new THREE.ExtrudeGeometry(body, { depth: 0.05, bevelEnabled: false }).translate(0, 0, -0.05), shade(wood, 0.72)], [new THREE.ExtrudeGeometry(body, { depth: 0.003, bevelEnabled: false }), wood]);
  out.push([cyl(0.024, 0.024, 0.002, 18).rotateX(Math.PI / 2), 0x17100c, 0.03, 0, 0.0035], [box(0.012, 0.055, 0.006), dark, -0.055, 0, 0.005], [box(0.21, 0.034, 0.014), shade(wood, 0.6), 0.2, 0, -0.002], [box(0.24, 0.035, 0.004), dark, 0.185, 0, 0.0065],
    [box(0.07, 0.05, 0.012), shade(wood, 0.6), 0.335, 0, -0.004], ...[-1, 1].flatMap(s => [0.32, 0.35].map(x => [cyl(0.004, 0.004, 0.022, 6), 0xf1eee6, x, s * 0.034, -0.004])));
  for (const y of [-0.0105, -0.0035, 0.0035, 0.0105]) out.push([rod([-0.055, y, 0.009], [0.32, y * 0.85, 0.0095], 0.0007, 0.0007, 4), 0xf4f1e8]);
  for (let i = 0; i < 9; i++) out.push([box(0.0015, 0.034, 0.0012), 0xd8dde2, 0.105 + 0.21 * (1 - 2 ** (-(9 - i) / 12)) * 1.9, 0, 0.009]);
  return merge(out);
};
const harmonica = () => merge([[box(0.1, 0.012, 0.026), 0x3a241a], [box(0.104, 0.007, 0.024), STEEL, 0, 0.0095], [box(0.104, 0.007, 0.024), shade(STEEL, 0.9), 0, -0.0095], ...Array.from({ length: 10 }, (_, i) => [box(0.0052, 0.0065, 0.003), 0x14100d, -0.0405 + i * 0.009, 0, -0.0125])]);
const knife = () => merge([[box(0.017, 0.088, 0.013), 0x8c2f22, 0, 0], [box(0.0175, 0.012, 0.0135), STEEL, 0, 0.04], [box(0.0175, 0.008, 0.0135), STEEL, 0, -0.041], [box(0.013, 0.062, 0.0022), STEEL, 0.001, 0.076], [new THREE.ConeGeometry(0.0075, 0.018, 4).scale(1, 1, 0.16), STEEL, 0.0005, 0.115]]);

// What is being carved, u of the way done: bark first, then pale wood, then its shape. Along +y, about a hand long.
export function carving(what, u) {
  const k = soft(u), bark = c => new THREE.Color(BARK).lerp(new THREE.Color(c), clamp(u * 2.2)).getHex(), m = (a, b) => a + (b - a) * k;
  if (what === 'fork') return merge([[rod([0, -0.16, 0], [0, 0.1, 0], m(0.012, 0.0075)), bark(0xb98f5c)], [rod([0, 0.1, 0], [-m(0.012, 0.03), 0.2, 0], m(0.01, 0.006), m(0.009, 0.0016)), bark(PALE)], [rod([0, 0.1, 0], [m(0.014, 0.03), 0.2, 0], m(0.01, 0.006), m(0.009, 0.0016)), bark(PALE)]]);
  if (what === 'spoon') return merge([[rod([0, -0.1, 0], [0, 0.05, 0], m(0.016, 0.0075), m(0.016, 0.006)), bark(PALE)], [ball(0, 0.075, 0, m(0.017, 0.024), m(0.045, 0.034), m(0.016, 0.0085)), bark(PALE)], ...(u > 0.55 ? [[ball(0, 0.077, m(0.002, 0.0055), 0.018 * k, 0.026 * k, 0.005), shade(PALE, 0.78)]] : [])]);
  // A bird sat on its tail: a block, then the breast, the head turned a little, a beak.
  return merge([[u < 0.35 ? rod([0, -0.045, 0], [0, 0.05, 0], 0.028, 0.026, 6) : ball(0, -0.002, 0.002, m(0.028, 0.025), m(0.045, 0.036), m(0.027, 0.028)), bark(PALE)], [ball(0.002, m(0.03, 0.04), m(0.004, 0.012), m(0.024, 0.0185)), bark(PALE)],
    [along(new THREE.BoxGeometry(m(0.03, 0.02), 0.06, m(0.025, 0.007)), [0, -0.012, -m(0.002, 0.014)], [0, -0.052, -m(0.006, 0.05)]), bark(shade(PALE, 0.92))], ...(u > 0.6 ? [[new THREE.ConeGeometry(0.0045, 0.018, 5).rotateX(Math.PI / 2), shade(PALE, 0.7), 0.004, 0.039, 0.036], ...[-1, 1].map(s => [ball(s * 0.0135 + 0.002, 0.045, 0.021, 0.0025), 0x2a1c16])] : [])]);
}
// How a marshmallow looks after t seconds over the coals: white, gold, brown, black.
const SHADES = [[0, 0xf8f4ea], [3, 0xf5e8cd], [6, 0xe6b469], [9.5, 0xb06a2c], [11.5, 0x5a3218], [15, 0x17110e]].map(([t, c]) => [t, new THREE.Color(c)]);
export function browned(t, to = new THREE.Color()) { let i = 0; while (i < SHADES.length - 2 && t > SHADES[i + 1][0]) i++; const [a, b] = [SHADES[i], SHADES[i + 1]]; return to.copy(a[1]).lerp(b[1], clamp((t - a[0]) / (b[0] - a[0]))); }

export function makeFireside(parent) {
  const all = new THREE.Group(), paint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), made = {};
  parent.add(all); all.visible = false;
  const part = (id, geo, mat = paint) => made[id] ??= (() => { const m = new THREE.Mesh(geo(), mat); m.castShadow = true; all.add(m); return m; })();
  const only = (...ids) => { all.visible = true; for (const id in made) made[id].visible = ids.includes(id); };
  const mallow = new THREE.MeshLambertMaterial({ color: 0xffffff }), fire = new THREE.MeshBasicMaterial({ color: 0xffa53a, transparent: true, opacity: 0.85, depthWrite: false });
  const out = { lean: 0, 1: { at: V(0, 0, 0), w: 0 }, [-1]: { at: V(0, 0, 0), w: 0 }, tip: V(0, 0, 0) };
  let cut = null, cutAt = -1, roll = 0, built = null;
  const YELLOW = new THREE.Color(0xf4cf4a);
  const q = V(0, 0, 0);
  const kit = {
    all, out,
    hide() { roll = 0; if (all.visible) { all.visible = false; out[1].w = out[-1].w = 0; } },
    // mouth: where your lips are; blown: 0 to 1, how hard a note is going; i: which of the eight; stroke: 1 as a strum begins, falling to 0. eyes: in first person.
    play(what, { mouth, blown = 0, i = 0, stroke = 0, down = true, w = 1, t = 0, eyes = false }) {
      out[1].w = out[-1].w = w; out.lean = 0;
      if (what === 'harp') {
        const m = part('harp', harmonica); only('harp');
        const x = (3.5 - i) * 0.011;                 // it slides along the lips to the note
        m.position.set(mouth.x + x, mouth.y - (eyes ? 0.1 : 0.004), mouth.z + (eyes ? 0.17 : 0.028)); m.rotation.set(eyes ? 0.5 : 0.05 * Math.sin(t * 5) * blown, 0, 0);
        out[1].at.set(m.position.x + 0.062, m.position.y - 0.028, m.position.z + 0.016); out[-1].at.set(m.position.x - 0.058, m.position.y - 0.026 + 0.01 * Math.sin(t * 9) * blown, m.position.z + 0.03 + 0.016 * Math.sin(t * 9) * blown);
        return out;
      }
      const m = part('uke', ukulele); only('uke');
      m.position.set(mouth.x - 0.09, mouth.y - (eyes ? 0.36 : 0.43), mouth.z + (eyes ? 0.34 : 0.155)); m.rotation.set(eyes ? -0.5 : -0.12, -0.18, 0.34);
      m.updateMatrix();
      const s = soft(stroke), y = (down ? 1 : -1) * 0.05 * Math.cos(Math.PI * s);
      out[-1].at.copy(q.set(0.02, y + 0.01, 0.045)).applyMatrix4(m.matrix); out[1].at.copy(q.set(0.27 - 0.022 * (i % 4), -0.022, 0.012)).applyMatrix4(m.matrix);
      return out;
    },
    // from: the hand's place, to: over the coals. The stick bends down a little to its end. t: how long it has been there; back: 0 out over the fire, 1 drawn in to you.
    toast({ from, to, t, lit, back = 0, w = 1, now = 0, fork = false }) {
      const stick = part('stick', () => merge([[rod([0, 0, 0], [0, 0, 1], 0.007, 0.004, 6), BARK]])), puff = part('mallow', () => new THREE.CylinderGeometry(0.021, 0.021, 0.036, 12), mallow), tail = part('tines', () => merge([[rod([0, 0, 0], [0.018, 0, 0.09], 0.004, 0.0015, 5), PALE], [rod([0, 0, 0], [-0.018, 0, 0.09], 0.004, 0.0015, 5), PALE]]));
      const flame = part('burn', () => new THREE.ConeGeometry(0.032, 0.11, 7).translate(0, 0.05, 0), fire); flame.castShadow = false;
      only('stick', 'mallow', ...(fork ? ['tines'] : []), ...(lit ? ['burn'] : []));
      const end = out.tip.copy(to).lerp(q.copy(from).add(V(0, 0.16, 0.42)), soft(back));
      stick.position.copy(from); stick.lookAt(stick.parent.localToWorld(q.copy(end))); stick.scale.set(1, 1, from.distanceTo(end));
      puff.position.copy(end); puff.quaternion.copy(stick.quaternion); puff.rotateZ(now * 0.7); puff.rotateX(Math.PI / 2);
      tail.position.copy(end); tail.quaternion.copy(stick.quaternion); tail.translateZ(-0.075);
      browned(t, mallow.color); const sag = 1 + 0.12 * soft((t - 5) / 6); puff.scale.set(sag, 1 / sag, sag).multiplyScalar(1.5);
      flame.position.copy(end); flame.scale.set(1, 0.9 + 0.25 * Math.sin(now * 17), 1);
      out[-1].at.copy(from); out[-1].w = w; out[1].w = 0; out.lean = 0.12;
      return out;
    },
    // An ear of corn on a stick laid over the coals (makings.js). corn: its sides, and which is down; it rolls to the next when turned.
    corn({ from, to, corn, w = 1, back = 0 }) {
      const stick = part('stick', () => merge([[rod([0, 0, 0], [0, 0, 1], 0.007, 0.004, 6), BARK]])), cob = made.cob ??= (() => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.2, 5, 4, false, i * Math.PI / 2 - Math.PI / 4, Math.PI / 2).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ flatShading: true })); m.castShadow = true; g.add(m); } all.add(g); return g; })();
      only('stick', 'cob');
      const end = out.tip.copy(to).lerp(q.copy(from).add(V(0, 0.16, 0.42)), soft(back));
      stick.position.copy(from); stick.lookAt(stick.parent.localToWorld(q.copy(end))); stick.scale.set(1, 1, from.distanceTo(end));
      roll += (corn.turns - roll) * 0.18; cob.position.copy(end); cob.quaternion.copy(stick.quaternion); cob.rotateZ(-roll * Math.PI / 2);
      // Side i lies underneath when i turns have been made: a cylinder's side i looks to angle i (0 is +y once laid along z), so the first is put opposite.
      cob.children.forEach((m, i) => { const t = corn.sides[(6 - i) % 4]; browned(t < CORN.gold ? 5 * t / CORN.gold : 6 + 9 * Math.min(1, (t - CORN.gold) / (CORN.black - CORN.gold)) ** 1.6, m.material.color); m.material.color.lerp(YELLOW, 0.55 * clamp(1 - (t - CORN.gold) / 4)); });
      out[-1].at.copy(from); out[-1].w = w; out[1].w = 0; out.lean = 0.12;
      return out;
    },
    // A sandwich being built on a board in your lap: b as makings.js has it, shut: the top slice on. Life and a half.
    build(b, { lap, w = 1, shut = 0 }) {
      const key = `${b.bread}${b.fill}${b.tops}`, m = part('bread', () => new THREE.BufferGeometry()), lid = part('lid', () => new THREE.BufferGeometry()), board = part('board', () => merge([[box(0.27, 0.012, 0.19), 0xa9743f], [box(0.05, 0.012, 0.05), 0xa9743f, 0.155, 0]]));
      only('board', ...(b.bread ? ['bread'] : []), ...(b.bread && shut > 0 ? ['lid'] : []));
      const [, crumb, crust] = BREADS[b.bread] ?? BREADS.white, round = b.bread === 'roll' || b.bread === 'bagel', slab = (h, y, c, k = 1) => round ? [cyl(0.052 * k, 0.052 * k, h, 14), c, 0, y] : [box(0.112 * k, h, 0.1 * k), c, 0, y];
      let y = 0.018;
      if (built !== key) {
        built = key; m.geometry.dispose(); lid.geometry.dispose();
        const parts = [slab(0.017, 0.0085, crust), slab(0.0172, 0.0088, crumb, 0.93)];
        const layer = (c, id) => { const thin = /cheddar|ham|turkey|tomato|onion/.test(id); parts.push(id === 'lettuce' ? [cyl(0.056, 0.05, 0.008, 7).scale(1, 1, 0.9), c, 0.002, y + 0.003] : id === 'cheddar' ? [box(0.1, 0.004, 0.092).rotateY(0.25), c, 0, y + 0.003] : [cyl(0.047, 0.05, thin ? 0.007 : 0.009, id === 'chips' ? 5 : 11), c, 0, y + 0.004]); if (id === 'egg') parts.push([new THREE.SphereGeometry(0.017, 9, 6).scale(1, 0.5, 1), 0xf2a81d, 0.008, y + 0.009], [cyl(0.05, 0.052, 0.004, 9), 0xfaf6ea, 0, y + 0.0045]); y += 0.009; };
        if (b.fill) layer(FILLS[b.fill][1], b.fill);
        for (const t of b.tops) layer(TOPS[t][1], t);
        m.geometry = merge(parts); lid.geometry = merge([slab(0.017, 0.0085, crust), slab(0.0172, 0.0082, crumb, 0.93)]); lid.userData.y = y;
      }
      board.position.set(lap.x, lap.y - 0.02, lap.z + 0.03); board.rotation.set(0.12, 0, 0);
      m.position.copy(board.position).y += 0.008; m.rotation.copy(board.rotation); m.scale.setScalar(1.45);
      lid.scale.copy(m.scale); lid.rotation.copy(m.rotation); lid.position.copy(m.position); lid.position.y += (lid.userData.y ?? 0.02) * 1.45 + 0.12 * (1 - soft(shut));
      out[1].at.set(board.position.x + 0.15, board.position.y - 0.005, board.position.z); out[-1].at.set(board.position.x - (shut > 0 ? 0.04 : 0.15), shut > 0 ? lid.position.y + 0.03 : board.position.y - 0.005, board.position.z);
      out[1].w = out[-1].w = w; out.lean = 0.3;
      return out;
    },
    // u: how far it has got, stroke: where the knife is in its pull, 0 to 1, going: is it being carved now.
    whittle(what, u, { lap, stroke = 0, going = false, w = 1, t = 0 }) {
      const step = `${what}${Math.round(clamp(u) * 24)}`, m = part('cut', () => carving(what, u)), k = part('knife', knife); m.scale.setScalar(1.3); k.scale.setScalar(1.2);      // a bit over life, as the coffee things are
      if (cutAt !== step) { if (cut) cut.dispose(); m.geometry = cut = carving(what, u); cutAt = step; }
      const done = u >= 1; only('cut', ...(done ? [] : ['knife']));
      const at = q.copy(lap); m.position.set(at.x + 0.035, at.y + 0.02 + (done ? 0.05 : 0), at.z); m.rotation.set(0.5, done ? 2.6 + 0.8 * Math.sin(t * 0.9) : 0.3 + Math.floor(t / 2.4) * 0.9, -0.55);
      const p = soft(stroke), s = going ? p : 0.3;
      k.position.set(at.x - 0.03 - 0.075 * s, at.y + 0.075 - 0.03 * s, at.z + 0.035); k.rotation.set(0.2, 0.2, -1.25 - 0.25 * s);
      out[1].at.set(at.x + 0.085, at.y - 0.035, at.z - 0.015); out[-1].at.set(k.position.x - 0.03, k.position.y - 0.012, k.position.z - 0.02);
      if (done) out[-1].at.set(at.x - 0.03, at.y - 0.03, at.z);
      out[1].w = out[-1].w = w; out.lean = going ? 0.35 : 0.25;
      return out;
    },
  };
  return kit;
}
