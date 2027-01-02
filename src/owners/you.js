// Chapter seven of Seven Owners: you, October 2026, Old Chainstay. In your own clothes, on your own bike from Explore (only ever read from that save),
// you find it, undo what the tree has not kept, rub the black off it and build it up as you like. Then somebody stops to look at it.
// You never speak: what you say is what you pick. Everything in it is Claude's (docs/owners.md).
import * as THREE from 'three';
import { normalise, options, frontOf, PARTS, STOCK } from '../catalogue.js';
import { START, START_LOOK, SKIN } from '../apparel.js';
import { buildBike, fuse } from '../bikeMesh.js';
import { fine } from '../partMesh.js';
import { TEST, SLOT, slotTag } from '../maps.js';
import { riderKey } from '../saves.js';
import { note, noted } from '../second/save.js';
import { createArm, sandwich, solid, sign, B, C } from '../second/props.js';
import { BIKES, NEW } from './bike.js';
import { mark, blacked, oneBrake, ORDER, TOLD } from './marks.js';
import { orchard } from './orchard.js';
import { nest, robin } from './robinMesh.js';
import { JO, STRANGER } from './jo.js';
import * as T from './things.js';

// Who you are in Explore, and what you ride there.
const yours = (() => {
  let r = null; try { r = JSON.parse(localStorage.getItem(riderKey(TEST ? '' : slotTag(SLOT))) || 'null'); } catch { /* none, or damaged */ }
  return { who: { kit: { ...START, ...r?.kit }, look: { ...START_LOOK, ...r?.look } }, bike: normalise(r?.build ?? STOCK) };
})();
const GREEN = { ...NEW, paint: 'factory' }, ALL = [...ORDER], OCTOBER = 7.6;
// As it goes on the stand: what Arlo left on it, a front wheel to match, and the green.
const FOUND = normalise({ ...BIKES.arlo, paint: 'factory' });
const built = () => geared(normalise({ ...(noted('built') ?? FOUND), frame: GREEN.frame, paint: 'factory' }));
// It was found with one gear and nothing to shift with. A derailleur put on it and no shifter would hang there with no cable or housing, so it gets one that goes with it: the maker's
// own if the bars take it, or else one that shifts by friction, which pulls any of them.
const geared = b => {
  const part = (of, id = b[of]) => PARTS[of].find(q => q.id === id), rd = part('rearMech');
  if (b.shifters !== 'none' || rd.id === 'none' || rd.kind === 'tensioner') return b;
  const n = part('cassette').cogs.length, good = p => (p.pull && p.pull === rd.pull && p.speeds === n ? 5 : p.friction && !p.speeds ? 3 : p.pull && p.pull === rd.pull ? 2 : 0);
  const [s] = options('shifters', b).filter(p => p.id !== 'none').sort((p, q) => good(q) - good(p));
  return s ? normalise({ ...b, shifters: s.id, frontShifter: b.frontMech === 'none' ? 'none' : frontOf(s.id) }) : b;
};
export const rider = { who: yours.who, bike: yours.bike, mark: null };
export const start = D => D.P.tree;

export function steps(D) {
  const { S, P, V, lerp, ease: smooth, height, input, sound, b, clock, off, scene, drag, rand } = D, PI = Math.PI, clamp = (v, a = 0, c = 1) => v < a ? a : v > c ? c : v;
  const sleeve = 0x55606e, skin = SKIN[yours.who.look.skin] ?? SKIN[2];
  const day = (hour, sky = 'fair', wind = 4) => { D.host.month(OCTOBER); clock(hour); D.sky(sky, { wind }); };
  const mine = () => noted('mine') ? [noted('mine').map(pts => ({ side: 'under', w: 1.5, color: 0xc9c3b2, pts }))] : [];
  const yoursNow = (who = yours.who, own = false) => D.dress(built(), { who, mark: g => mark(g, own ? [...ALL, ...mine()] : ALL) });
  // Who and when, in the corner of the picture. Call what it gives back to take it away.
  const corner = (who, what = '') => {
    const card = document.createElement('div'); card.style.cssText = 'position:absolute;left:6vw;top:13vh;max-width:min(30em,46vw);text-align:left;opacity:0;transition:opacity .4s;text-shadow:0 1px 4px #000c,0 0 18px #0009'; S.root.append(card); S.later(() => card.remove());
    card.innerHTML = `<div style="font-size:clamp(22px,4.6vh,48px);font-weight:700">${who}</div><div style="font-size:clamp(15px,2.5vh,26px);line-height:1.35">${what}</div>`; card.offsetWidth; card.style.opacity = 1; return () => { card.style.opacity = 0; };
  };
  // The bike with nobody on it: where its middle stands, which way it points, how far over (+ to its left).
  const lean = (p, heading, roll, up = 0) => { D.show('stand'); b.x = p.x; b.z = p.z; b.heading = heading; b.vx = b.vz = 0; b.y = height(p.x, p.z); D.pose(false, 0.02); const g = D.bare; g.rotation.order = 'YXZ'; g.position.set(p.x, height(p.x, p.z) + up, p.z); g.rotation.set(0, heading, roll); g.updateMatrixWorld(true); return g; };
  // Stood on its saddle and bars.
  const upside = (p, heading) => { const g = lean(p, heading, PI); g.position.y += height(p.x, p.z) - new THREE.Box3().setFromObject(g).min.y; g.updateMatrixWorld(true); return g; };
  const hand = (cloth = sleeve, tone = skin, more = {}) => { const a = createArm(scene, { s: -1, sleeve: cloth, skin: tone, ...more }); S.add(a.root); a.root.traverse(o => { o.frustumCulled = false; }); a.hide(); return a; };
  const eyes = (E, slow = 0.6) => S.par((function* () { while (!E.shut) { E.aim(yield, slow); if (!E.shut) E.see(); } })());
  const quiet = () => { D.show('none'); D.near(false); };
  const tick = (freq = 1900, vol = 0.03) => sound.tone({ type: 'triangle', freq, to: freq * 0.7, len: 0.03, vol });
  const move = function* (secs, f) { for (let t = 0; t < secs;) { t += yield; f(smooth(t / secs)); } };

  // ---- What you say: three things, up and down and a press. right: which one it was. A wrong one is crossed out, and you pick again. ----
  const pick = function* (words, right) {
    const box = document.createElement('div'), gone = new Set(); let at = 0, was = 0, hit = -1;
    box.style.cssText = 'position:absolute;left:50%;bottom:6vh;transform:translateX(-50%);pointer-events:auto;text-align:left;font-size:clamp(16px,2.4vh,24px);max-width:92vw'; S.root.append(box); S.later(() => box.remove());
    const draw = () => { box.innerHTML = words.map((w, i) => `<div data-i="${i}" style="margin:.35em 0;padding:.55em 1em;border-radius:10px;background:${i === at && !gone.has(i) ? '#f7f1e3' : '#14161acc'};color:${i === at && !gone.has(i) ? '#17181b' : '#f7f1e3'};${gone.has(i) ? 'text-decoration:line-through;opacity:.45' : ''}">${w}</div>`).join(''); };
    const step = d => { for (let n = 0; n < 3; n++) { at = (at + d + 3) % 3; if (!gone.has(at)) break; } tick(2300, 0.015); draw(); };
    box.addEventListener('pointerdown', e => { const i = +e.target.closest('[data-i]')?.dataset.i; if (i >= 0 && !gone.has(i)) { at = hit = i; draw(); } });
    draw(); yield;
    for (;;) {
      yield; const y = input.stick.y, way = Math.abs(y) > 0.5 ? -Math.sign(y) : 0; if (way && way !== was) step(way); was = way;
      if (!(hit >= 0 || input.press && input.using !== 'touch')) continue;
      hit = -1; sound.click(); if (right === null || at === right) break;
      gone.add(at); yield* S.line('No. Try again.', 1.3); step(1);
    }
    box.remove(); return at;
  };

  // ---- October. Your own bike, a trail, and something under a tree. ----
  function* find() {
    D.dress(yours.bike, { who: yours.who, mark: null }); day(15.2);
    const O = S.add(orchard({ year: 2026, month: OCTOBER })); O.updateMatrixWorld(true); const p = P.tree;
    // It, and the wheel the tree has by now: two bikes built alike, one without the wheel, and only the wheel of the other.
    const make = () => fine(true, () => buildBike(BIKES.arlo, { rider: false })), stand = o => { o.rotation.order = 'YXZ'; o.position.set(p.x, height(p.x, p.z) - 0.02, p.z); o.rotation.set(Math.atan2(height(p.x - 0.5, p.z) - height(p.x + 0.5, p.z), 1), p.face, -0.1); o.updateMatrixWorld(true); };
    const g = make(), other = make(); blacked(g, 'foot'); g.userData.frontWheel.removeFromParent(); g.userData.frontWheel = null; fuse(g); S.add(g); stand(g); stand(other);
    const wheel = other.userData.frontWheel, M = wheel.matrixWorld.clone(); wheel.removeFromParent(); M.decompose(wheel.position, wheel.quaternion, wheel.scale); S.add(wheel);
    const n = S.add(nest()); n.position.copy(g.localToWorld(V(0.02, 0.99, 0.485))); n.grow(0.35); n.mud(1); n.tape(true);
    const c = S.add(T.paper(0.15, 0.1, { px: 300, bg: '#b9a27c', ink: '#5a4a3a' })); c.draw([['FREE', 150, 128, 92, { align: 'center', weight: 700 }]]); const blank = T.paper(0.15, 0.1, { px: 30, bg: '#a8926e' }); blank.draw([]); blank.rotation.y = PI; blank.position.z = -0.001; c.add(blank); c.position.copy(g.localToWorld(V(0.07, 0.7, 0.08))); c.rotation.order = 'YXZ'; c.rotation.set(0, PI, 0.09);
    S.dark = 1; S.par(S.fade(0, 1.2)); S.title('October 2026'); S.par((function* () { yield* S.wait(4); S.title(''); })());
    yield* D.rideTo({ way: D.spread(P.find.route), name: 'Wild Branch Trail', within: 6 });
    // From behind the tree: somebody has stopped, and got off.
    yield* S.fade(1, 0.5); const at = P.find.route.at(-1), you = D.folk(yours.who, at[0] + 0.6, at[1] + 1.2, 0.1, { rest: 3 }); lean({ x: at[0], z: at[1] }, -PI / 2, 0.12); b.x = p.x; b.z = p.z; you.see(V(p.x, height(p.x, p.z) + 0.6, p.z)); S.wide(true);
    const eye = V(p.x - 1.3, height(p.x, p.z) + 0.95, p.z + 2.6), see = V(p.x + 0.4, height(p.x, p.z) + 0.75, p.z - 4); S.look(eye, see, 46); yield* S.fade(0, 0.8); yield* S.wait(1); S.par(you.walk(p.x - 0.3, p.z - 3.4, 2)); yield* S.shot([eye, see, 46], [eye.clone().add(V(0.15, -0.05, -0.3)), see, 46], 7); yield* S.fade(1, 0.6); S.wide(false); you.leave(); D.show('none');
    // Yours now. Its left side, the card, the tree.
    const E = D.eyes({ x: p.x + 0.05, z: p.z - 1.25, face: 0, h: 1.42, pitch: -0.5, turn: [0.7, 0.45], fov: 60 }), arm = hand(); eyes(E); yield* S.fade(0, 0.8); yield* S.wait(1);
    yield* S.press('Take the card'); const c0 = c.position.clone(), q0 = c.quaternion.clone(), near = E.p(0.02, -0.13, 0.42), q1 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(E.r, E.u, E.f.clone().multiplyScalar(-1)));
    const with1 = (o, to, k) => { arm.grip(to.clone().addScaledVector(E.r, 0.075).addScaledVector(E.u, -0.03), E.p(0.42, -0.55, 0.05), E.u, 0.008, 0.7); };
    yield* move(0.7, k => { arm.grip(E.p(0.3, -0.6, 0.35).lerp(c0.clone().addScaledVector(E.r, 0.075), k), E.p(0.42, -0.55, 0.05), E.u, 0.008, 0.7); }); sound.click();
    yield* move(0.9, k => { c.position.lerpVectors(c0, near, k); c.quaternion.copy(q0).slerp(q1, k); with1(c, c.position, k); }); yield* S.wait(1.8);
    yield* move(0.6, k => { c.position.copy(near).lerp(E.p(0.3, -0.7, 0.2), k); with1(c, c.position, k); }); c.visible = false; arm.hide();
    // It doesn't come.
    const g0 = g.position.clone(), grip = () => g.localToWorld(V(0.02, 0.74, -0.1)), hold = () => arm.grip(grip(), E.p(0.4, -0.5, 0.05), V(1, 0, 0), 0.016, 0.8);
    const leaves = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.03, 5), new THREE.MeshLambertMaterial({ color: [0xd8862c, 0xc65a28, 0xe0b040][i % 3], side: THREE.DoubleSide })); m.position.set(p.x + (rand() - 0.2) * 2.6, height(p.x, p.z) + 2.6 + rand() * 1.6, p.z + (rand() - 0.5) * 2.2); m.a = rand() * 6; m.visible = false; S.add(m); return m; });
    const fall = () => S.par((function* () { leaves.forEach(m => { m.visible = true; }); for (let t = 0; t < 9;) { const dt = yield; t += dt; for (const m of leaves) { const g1 = height(m.position.x, m.position.z) + 0.02; if (m.position.y > g1) { m.position.y -= dt * 0.75; m.position.x += Math.sin(t * 2 + m.a) * dt * 0.4; m.rotation.set(t * 1.6 + m.a, m.a, t); } else m.rotation.set(PI / 2, 0, m.a); } } })());
    yield* S.press('Lift it'); yield* move(0.5, k => { arm.grip(E.p(0.3, -0.6, 0.35).lerp(grip(), k), E.p(0.4, -0.5, 0.05), V(1, 0, 0), 0.016, 0.8); });
    fall(); sound.skid?.(0.1); for (let i = 0; i < 2; i++) { yield* move(0.35, k => { g.position.set(g0.x - 0.012 * Math.sin(k * PI * 3), g0.y + 0.03 * Math.sin(k * PI), g0.z); g.updateMatrixWorld(true); hold(); }); sound.tone({ type: 'triangle', freq: 120, to: 70, len: 0.12, vol: 0.08 }); yield* S.wait(0.3); }
    arm.hide(); const axle = g.localToWorld(V(0.05, 0.345, 0.52)), y0 = E.yaw, p0 = E.pitch, a0 = E.at.clone(); E.shut = true;
    yield* move(1.1, k => { E.at.set(lerp(a0.x, axle.x + 0.05, k), lerp(a0.y, axle.y + 0.36, k), lerp(a0.z, axle.z - 0.62, k)); const d = axle.clone().sub(E.at); E.yaw = lerp(y0, Math.atan2(d.x, d.z), k); E.pitch = lerp(p0, Math.atan2(d.y, Math.hypot(d.x, d.z)), k); E.see(); });
    yield* S.wait(0.7); let turned = 0; yield* S.hold('Undo the front axle', 2.6, k => { const a = k * 5 * PI; arm.grip(axle.clone().add(V(0.045 * Math.cos(a), 0.045 * Math.sin(a), -0.02)), E.p(0.34, -0.42, 0.05), V(0, 0.4, 1), 0.01, 0.8); if (Math.floor(k * 13) > turned) { turned = Math.floor(k * 13); tick(1500 + 40 * turned, 0.04); } });
    arm.hide(); yield* S.wait(0.3); yield* S.press('Now lift');
    const e0 = E.at.clone(), f0 = E.pitch, w0 = E.yaw; sound.click(); yield* move(2.1, k => { g.position.set(g0.x - 0.75 * k, g0.y + 0.34 * Math.sin(Math.min(1, k * 1.4) * PI / 2), g0.z - 0.12 * k); g.updateMatrixWorld(true); E.at.lerpVectors(e0, a0.clone().add(V(0.35, 0, -0.35)), k); E.pitch = lerp(f0, -0.42, k); E.yaw = lerp(w0, 0.15, k); E.see(); arm.grip(grip(), E.p(0.42, -0.5, 0.05), V(1, 0, 0), 0.016, 0.8); });
    yield* S.wait(0.6); yield* S.fade(1, 0.7); arm.hide(); g.visible = false; D.near(false); S.wide(true);
    // The tree keeps the wheel.
    const w = wheel.position; yield* S.wait(0.3); S.par(S.fade(0, 1)); yield* S.shot([V(w.x - 0.3, w.y + 0.75, w.z - 1.7), V(w.x, w.y + 0.25, w.z), 40], [V(w.x + 0.1, w.y + 0.9, w.z - 2.5), V(w.x, w.y + 0.45, w.z), 40], 6); yield* S.fade(1, 1); quiet();
  }

  // ---- A stand, a rag, and a coat of flat black. ----
  // The yard: a stand, a crate with rags on it, a lamp. at: where the bike's middle is, how high.
  const yard = up => {
    const p = P.yard, y = height(p.x, p.z), g = S.add(solid([[C(0.03, 0.03, 1.42, 10), 0x2f3338, 0, 0.71, 0], [C(0.022, 0.022, 0.34, 10).rotateX(PI / 2), 0x2f3338, 0.02, 1.37, -0.17], [B(0.07, 0.08, 0.09), 0xc23b2e, 0.02, 1.37, -0.35], [C(0.028, 0.028, 0.75, 8).rotateX(PI / 2 - 0.25), 0x2f3338, -0.18, 0.1, 0.2, 0, 0.7], [C(0.028, 0.028, 0.75, 8).rotateX(PI / 2 - 0.25), 0x2f3338, 0.18, 0.1, 0.2, 0, -0.7]]));
    g.position.set(p.x - 0.33, y, p.z + 0.36); const crate = S.add(solid([[B(0.46, 0.36, 0.36), 0x2f6fa8, 0, 0.18, 0], [B(0.2, 0.05, 0.16), 0xb8b2a2, -0.06, 0.385, 0.02, 0, 0.4], [C(0.04, 0.04, 0.13, 12), 0xd9d3c0, 0.13, 0.425, -0.04], [B(0.24, 0.03, 0.05), 0x8b949c, 0.02, 0.37, -0.13, 0, 0.2]])); crate.position.set(p.x + 1.15, y, p.z + 0.5);
    // On the wall behind it: a board of tools, a shelf with cans on it, a wheel on a hook.
    const wall = S.add(solid([[B(1.5, 0.75, 0.03), 0xb58d5a, -1.75, 1.6, 0], ...Array.from({ length: 6 }, (_, i) => [B(0.035, 0.2 + (i % 3) * 0.08, 0.03), [0xc23b2e, 0x8f979e, 0x2f5d8a, 0xe0ad38][i % 4], -2.3 + i * 0.22, 1.6, -0.03]), [B(1.3, 0.04, 0.24), 0x8a6a40, 1.75, 1.75, -0.12], ...[0x2f6fa8, 0xe0c25a, 0x7a3a2c, 0xe8e2d2].map((q, i) => [C(0.06, 0.06, 0.17, 12), q, 1.3 + i * 0.27, 1.855, -0.12]), [new THREE.TorusGeometry(0.31, 0.017, 8, 32), 0x26272a, 1.55, 1.2, -0.05], [new THREE.TorusGeometry(0.295, 0.008, 6, 32), 0xb9bec4, 1.55, 1.2, -0.05], [C(0.02, 0.02, 0.06, 10).rotateX(PI / 2), 0xb9bec4, 1.55, 1.2, -0.05]])); wall.position.set(p.x, y, D.world.GARAGE.door[1] - 0.07);
    return { p, y: y + up };
  };
  const SIZE = 512, Z0 = -0.75, WIDE = 1.5, MANY = 60, CELL = WIDE / MANY;
  function* stand() {
    day(14.6, 'fair', 2); D.show('none'); const { p, y } = yard(0.52), g = fine(true, () => buildBike(FOUND, { rider: false })), U = g.userData; oneBrake(g); U.frontWheel.removeFromParent();
    const strips = Object.fromEntries(ALL.map(id => [id, mark(g, [id])])), middle = id => { const c = V(0, 0, 0); strips[id].forEach(s => c.add(g.worldToLocal(s.getWorldPosition(V(0, 0, 0))))); return c.divideScalar(strips[id].length || 1); }, spots = ALL.map(id => ({ id, p: middle(id) })).filter(q => q.p.y > U.L.bb[1] + 0.05), under = ALL.filter(id => !spots.some(q => q.id === id));
    // The black: over everything the frame is made of, wherever the rag has not been. What was scratched before it went on shows as a groove; the rest, as metal.
    const cv = document.createElement('canvas'); cv.width = cv.height = SIZE; const x = cv.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, SIZE, SIZE); const map = new THREE.CanvasTexture(cv);
    const un = { uInv: { value: new THREE.Matrix4() }, uMask: { value: map }, uShell: { value: -0.05 }, uAll: { value: 0 }, uBB: { value: new THREE.Vector2(U.L.bb[2], U.L.bb[1]) } }, dirty = new Map(), after = new Set([...(strips.A ?? []), ...(strips.foot ?? [])]), grooves = new Set(Object.values(strips).flat()), painted = [];
    const black = (m, shade) => {
      const key = m.uuid + shade; if (dirty.has(key)) return dirty.get(key); const c = m.clone(); dirty.set(key, c);
      c.onBeforeCompile = (s, r) => { THREE.Material.prototype.onBeforeCompile.call(c, s, r); Object.assign(s.uniforms, un, { uBlack: { value: new THREE.Color(shade) } });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv; varying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = (uInv * modelMatrix * vec4(transformed, 1.0)).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uMask; uniform float uShell, uAll; uniform vec2 uBB; uniform vec3 uBlack; varying vec3 vB; float clean;')
          .replace('#include <color_fragment>', `#include <color_fragment>\nfloat grit = 0.5 + 0.25 * sin(vB.z * 410.0 + 3.0 * sin(vB.y * 230.0)) + 0.25 * sin(vB.y * 530.0 + vB.x * 300.0); clean = smoothstep(0.25, 0.6, texture2D(uMask, vec2((vB.z - ${Z0.toFixed(2)}) / ${WIDE.toFixed(1)}, vB.y / ${WIDE.toFixed(1)})).r + 0.22 * (grit - 0.5));
clean = max(clean, uAll); clean = mix(smoothstep(-0.006, 0.006, uShell - vB.x + 0.008 * (grit - 0.5)), clean, smoothstep(0.036, 0.05, distance(vB.zy, uBB))); diffuseColor.rgb = mix(uBlack, diffuseColor.rgb, clean);`)
          .replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\nspecularStrength *= 0.12 + 0.88 * clean;'); };
      c.customProgramCacheKey = () => 'black' + m.type; return c;
    };
    for (const f of U.slots.frame) f.traverse(o => { if (!o.isMesh || after.has(o)) return; const shade = grooves.has(o) ? 0x35363a : 0x111214; o.material = Array.isArray(o.material) ? o.material.map(m => black(m, shade)) : black(o.material, shade); if (!grooves.has(o)) painted.push(o); });
    // Where there is paint to rub: points of it as seen from its left, the shell under the cranks left for last.
    g.updateMatrixWorld(true); const cells = new Float32Array(MANY * MANY), todo = [], ray = new THREE.Raycaster();
    for (let j = 8; j < MANY; j++) for (let i = 0; i < MANY; i++) { const z = Z0 + (i + 0.5) * CELL, yy = (j + 0.5) * CELL; if (Math.hypot(z - U.L.bb[2], yy - U.L.bb[1]) < 0.055) continue; ray.set(V(0.5, yy, z), V(-1, 0, 0)); if (ray.intersectObjects(painted, false).length) todo.push(j * MANY + i); }
    g.rotation.order = 'YXZ'; const pose = (roll = 0) => { const c = V(0, U.L.bb[1], 0).applyEuler(new THREE.Euler(0, p.face, roll, 'YXZ')); g.rotation.set(0, p.face, roll); g.position.set(p.x - c.x, y + U.L.bb[1] - c.y, p.z - c.z); g.updateMatrixWorld(true); un.uInv.value.copy(g.matrixWorld).invert(); }; S.add(g); pose(); b.x = p.x; b.z = p.z; D.near(true);
    const eye = V(p.x - 0.05, y + 0.66, p.z - 1.62), to = V(p.x - 0.05, y + 0.55, p.z), wide = [eye.clone().add(V(0.5, 0.35, -0.9)), to, 46], close = [V(p.x - 0.05, y + 0.78, p.z - 0.84), V(p.x - 0.05, y + 0.52, p.z), 72]; S.dark = 1; S.look(...wide); yield* S.fade(0, 1); yield* S.wait(0.8); yield* S.press('Take a rag'); yield* S.shot(wide, close, 1.6);   // near enough for a real arm to reach all of it
    // The rag goes where the stick or the finger does, over the paint.
    // What a mark tells (TOLD in marks.js): lit, with who it was and what they did beside it, and what was said.
    let telling = false;
    const tell = function* (id) {
      while (telling) yield; telling = true; const [who, what, said] = TOLD[id], lit = strips[id].map(o => [o.material, o.material.color.getHex()]); lit.forEach(([m]) => m.color.set(0xffc24a));
      const card = corner(who, what); if (id === 'foot') sound.song('robin', 0.1, 6);
      if (said) S.say(said, 3); yield* S.wait(3.4); card(); lit.forEach(([m, c]) => m.color.setHex(c)); yield* S.wait(0.4); telling = false;
    };
    const rag = S.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.066, 2), new THREE.MeshLambertMaterial({ color: 0xd8d2c0, flatShading: true }))), rp = rag.geometry.attributes.position; for (let i = 0; i < rp.count; i++) { const k = 0.8 + 0.35 * Math.abs(Math.sin(rp.getX(i) * 190 + rp.getY(i) * 150 + rp.getZ(i) * 170)); rp.setXYZ(i, rp.getX(i) * k * 1.15, rp.getY(i) * k * 0.9, rp.getZ(i) * k * 0.3); } rag.geometry.computeVertexNormals();
    const arm = hand(undefined, undefined, { stay: true }), soot = new THREE.Color(0x3a3733), linen = new THREE.Color(0xd8d2c0), r = { z: 0.05, y: U.L.cluster[1] + 0.05, vz: 0, vy: 0 }; let done = 0, rubbed = 0, hiss = 0, side = 0; const seen = new Set();
    const brush = (z, yy) => {
      const px = (z - Z0) / WIDE * SIZE, py = SIZE - yy / WIDE * SIZE, R = 0.052 / WIDE * SIZE, f = x.createRadialGradient(px, py, 0, px, py, R); f.addColorStop(0, 'rgba(255,255,255,.2)'); f.addColorStop(0.55, 'rgba(255,255,255,.16)'); f.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = f; x.fillRect(px - R, py - R, 2 * R, 2 * R); map.needsUpdate = true;
      const n = Math.ceil(0.045 / CELL), ci = Math.floor((z - Z0) / CELL), cj = Math.floor(yy / CELL); for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) if (i >= 0 && j >= 0 && i < MANY && j < MANY && Math.hypot(Z0 + (i + 0.5) * CELL - z, (j + 0.5) * CELL - yy) < 0.045) cells[j * MANY + i] = Math.min(1, cells[j * MANY + i] + 0.15);
    };
    const show = () => { rag.position.copy(g.localToWorld(V(0.045, r.y, r.z))); rag.rotation.set(0, 0, r.z * 5 + r.y * 4); rag.material.color.copy(linen).lerp(soot, clamp(rubbed / 9)); arm.grip(rag.position.clone().add(V(-0.03, -0.03, -0.03)), rag.position.clone().add(V(-0.26, -0.36, -0.42)), V(1, -0.15, 0), 0.03, 0.5); };
    const words = () => input.using === 'touch' ? 'Rub the black off' : S.btn('walk', 'Rub the black off'); let using = input.using; S.hint(words()); drag.x = drag.y = 0;
    D.rag = { r, todo, cells, MANY, CELL, Z0, get done() { return done; } };
    while (done < 0.9) {
      const dt = yield; if (using !== input.using) { using = input.using; S.hint(words()); }
      const k = 1 - Math.exp(-dt * 12); r.vz += (-input.stick.x * 0.65 - r.vz) * k; r.vy += (input.stick.y * 0.65 - r.vy) * k; let dz = using === 'touch' ? 0 : r.vz * dt, dy = using === 'touch' ? 0 : r.vy * dt;
      const m = 2 * 0.84 * Math.tan(36 * PI / 180) / innerHeight; dz -= drag.x * m; dy -= drag.y * m; drag.x = drag.y = 0;
      const go = Math.hypot(dz, dy), z0 = r.z, y0 = r.y; r.z = clamp(r.z + dz, -0.62, 0.62); r.y = clamp(r.y + dy, 0.2, 1.02); for (let n = Math.ceil(go / 0.012), i = 1; i <= n; i++) brush(lerp(z0, r.z, i / n), lerp(y0, r.y, i / n));
      rubbed += go; if ((hiss -= go) < 0 && go > 0) { hiss = 0.09; sound.tone({ type: 'sawtooth', freq: 900 + 500 * rand(), to: 700, len: 0.09, vol: 0.012, noise: 1 }); }
      side += ((rag.position.x - p.x) * 0.55 - side) * (1 - Math.exp(-dt * 3)); S.look(V(close[0].x + side, close[0].y, close[0].z), V(close[1].x + side * 0.8, close[1].y, close[1].z), close[2]);   // you shift along with it
      show(); done = todo.reduce((q, i) => q + (cells[i] > 0.6), 0) / todo.length; S.fill(done / 0.9);
      for (const q of spots) if (!seen.has(q.id) && cells[Math.floor(q.p.y / CELL) * MANY + Math.floor((q.p.z - Z0) / CELL)] > 0.6) { seen.add(q.id); S.par(tell(q.id)); }
    }
    S.hint(); yield* move(1.2, k => { un.uAll.value = k; arm.grip(rag.position.clone(), rag.position.clone().add(V(-0.26, -0.36, -0.42)), V(1, -0.15, 0), 0.03, 0.5); }); arm.hide(); rag.visible = false; S.wide(true);
    yield* S.shot([V(close[0].x + side, close[0].y, close[0].z), V(close[1].x + side * 0.8, close[1].y, close[1].z), close[2]], [eye.clone().add(V(0.35, 0.1, -0.35)), to, 46], 3.2); for (const q of spots) if (!seen.has(q.id)) yield* tell(q.id); while (telling) yield;
    // Over, to where nobody looks.
    S.wide(false); yield* S.press('Turn it over'); const from = [eye.clone().add(V(0.35, 0.1, -0.35)), to, 46], bbz = U.L.bb[2];
    const shell = () => g.localToWorld(V(0, U.L.bb[1] - 0.02, bbz)); yield* move(1.5, k => { pose(1.75 * k); const c = shell(); S.look(from[0].clone().lerp(V(c.x, c.y + 0.1, c.z - 0.46), k), from[1].clone().lerp(c, k), lerp(46, 40, k)); });
    const c = shell(); rag.visible = true; rag.scale.setScalar(0.62); const letters = under.map(id => ({ id, x: middle2(strips[id], g).x })).sort((q, w) => q.x - w.x);
    const wipe = k => { const at = lerp(-0.045, 0.045, k), q = g.localToWorld(V(at + 0.022, U.L.bb[1] - 0.034, bbz + 0.012 * Math.sin(k * 40))); un.uShell.value = at; rag.position.copy(q); arm.grip(q.clone(), q.clone().add(V(-0.24, -0.26, -0.3)), V(1, -0.2, 0), 0.02, 0.6); }; wipe(0);
    yield* S.hold('Rub the last of it', 3.4, k => { wipe(k); if ((hiss -= 0.02) < 0) { hiss = 0.12; sound.tone({ type: 'sawtooth', freq: 1200, to: 800, len: 0.08, vol: 0.01, noise: 1 }); } });
    un.uShell.value = 0.2; yield* move(0.5, k => { const q = rag.position; q.y -= 0.02 * k; arm.grip(q.clone(), q.clone().add(V(-0.24, -0.26, -0.3)), V(1, -0.2, 0), 0.02, 0.6); }); arm.hide(); rag.visible = false;
    const a = [V(c.x, c.y + 0.1, c.z - 0.46), c, 40], z = [V(c.x, c.y + 0.03, c.z - 0.17), c, 40]; S.par((function* () { for (let t = 0; ;) { const k = smooth(t / 5); S.look(a[0].clone().lerp(z[0], k), c, 40); D.camera.rotateZ(PI / 2 * smooth(t / 2.2)); t += yield; } })());   // your head goes over, and they are letters
    yield* S.wait(1.6); for (const id of ORDER) if (letters.some(q => q.id === id)) yield* tell(id);   // one at a time, each lit while it tells
    yield* S.wait(1.2); yield* S.fade(1, 1); quiet();
  }
  const middle2 = (list, g) => { const c = V(0, 0, 0); list.forEach(s => c.add(g.worldToLocal(s.getWorldPosition(V(0, 0, 0))))); return c.divideScalar(list.length || 1); };

  // ---- The game's own parts screen, and everything in it. ----
  function* build() {
    day(10.5, 'fair', 2); const { p, y } = yard(0.52); D.dress(FOUND, { who: yours.who, mark: g => { oneBrake(g); mark(g, ALL); const w = g.userData.frontWheel; w.removeFromParent(); } });
    const g = lean(p, p.face, 0); g.position.y = y; g.updateMatrixWorld(true); const eye = V(p.x + 0.55, y + 0.95, p.z - 2.5), to = V(p.x, y + 0.5, p.z); S.dark = 1; S.look(eye, to, 46); yield* S.fade(0, 0.9); S.par(S.shot([eye, to, 46], [eye.clone().add(V(-0.7, 0, 0.2)), to, 46], 9));
    yield* S.wait(1.2); S.top('The frame stays. The rest is up to you.'); yield* S.wait(1); yield* S.press('Build it up'); S.top(); yield* S.fade(1, 0.5);
    const st = D.state, had = { free: st.free, kit: st.kit, look: st.look }, back = () => { Object.assign(st, had); }; S.later(back); Object.assign(st, { free: true, kit: yours.who.kit, look: yours.who.look });
    yield* D.free(function* () { yield* S.until(() => !D.host.building()); }, { hour: 10.5, month: OCTOBER, bike: { ...built() }, begin: () => { D.host.month(OCTOBER); const G = D.world.GARAGE; D.host.putHome?.(); b.x = G.x; b.z = G.z; D.host.parts(); } });
    note('built', { ...st.build, frame: GREEN.frame, paint: 'factory' }); back();
  }

  // ---- The first ride on it, back through the bridge where it began. ----
  function* rail() {
    yoursNow(); day(11, 'broken', 5); S.dark = 1; S.par(S.fade(0, 0.8)); yield* D.rideTo({ way: D.spread(P.back.route), name: 'Hartwell Bridge', within: 4 });
    // Leaned where it was leaned in chapter one, the picture that was, and the scratch. This time it stays up.
    yield* S.fade(1, 0.4); const p = P.rail, at = V(p.x + 2.55, 0, p.z), g = lean(at, 0, -0.13), y = g.position.y, you = D.folk(yours.who, p.x + 1.2, p.z + 2.2, PI / 2 + 0.4, { rest: 3 }), c = g.localToWorld(V(0.015, 0.782, 0.02)); you.see(c); S.wide(true); S.look(V(p.x - 1.3, y + 1.25, p.z - 2.6), V(p.x + 2.25, y + 0.75, p.z + 0.5), 48);
    yield* S.fade(0, 0.8); yield* S.wait(3.2); yield* S.fade(1, 0.4); D.near(true); const e = V(c.x + 0.24, c.y + 0.42, c.z - 0.3); S.look(e, c, 40); yield* S.fade(0, 0.5); yield* S.shot([e, c, 40], [V(c.x + 0.2, c.y + 0.27, c.z - 0.08), c, 36], 3.6); yield* S.wait(0.8); yield* S.fade(1, 0.6); you.leave(); S.wide(false); D.near(false);
    S.par(S.fade(0, 0.7)); yield* D.rideTo({ way: D.spread(P.town.route), name: 'The Bike Barn', within: 5 }); yield* S.fade(1, 0.6); quiet();
  }

  // ---- Somebody stops to look at it. She turns it over before she says hello. ----
  const front = (x, z) => { const g = new THREE.Group(), name = sign('BIKE BARN', 5.2, 0.8, { fg: '#23303a', bg: '#d8cdb4', font: '700 {}px Georgia, serif', lit: false }); name.position.set(0, 3.55, 0.05); g.add(name, solid([[B(1.7, 0.06, 0.42), 0x8a5c30, -3.1, 0.46, 0.5], [B(0.08, 0.44, 0.36), 0x6b4a2c, -3.8, 0.22, 0.5], [B(0.08, 0.44, 0.36), 0x6b4a2c, -2.4, 0.22, 0.5]])); g.position.set(x, height(x, z + 0.5) - 0.02, z); return g; };
  // What she points at, and what you know: [mark, her words, what you might say, which it was, what she says to that], and those last three again if she asks on.
  const ASKS = [
    ['rail', ['What did that?'], ['A car door', 'The rail of a covered bridge', 'A dog'], 1, ['Hm.', 'On its first day, I bet.']],
    [null, ['There’s sand in here. Nobody gets sand in there.'], ['It went off the end of a dock', 'It crossed a desert', 'It was a wet winter'], 0, ['On purpose?', 'Good.']],
    ['D', ['And who’s D?'], ['Dan. He sold insurance', 'Dot. She raced', 'Dez. A birthday cake went right across town on it'], 2, ['On this?', 'Did it get there?']],
    ['drip', ['That’s house paint.'], ['Len, painting the house. He was going to ride it soon, for eleven years', 'It was a school bus', 'Somebody missed a wall'], 0, ['And did he?'], ['Every Sunday', 'Once, round the block', 'No'], 1, ['Once is good.']],
    ['T', ['T.'], ['Tom. He kept it indoors', 'Tess. She gave it knobby tires and took it in the woods', 'Nobody knows'], 1, ['Did she.', 'I like her.']],
    ['A', ['Somebody painted it black.'], ['The army did', 'It was always black', 'Arlo. Eighty dollars, and no questions'], 2, ['I sold it for sixty.']],
    ['foot', ['And that isn’t a letter.'], ['A robin was born here', 'It fell on a rake', 'It’s a maker’s mark'], 0, ['Well.', 'That’s the best of them.']],
  ];
  function* jo() {
    yoursNow(); day(12.6, 'fair', 3); const p = P.shop, wall = -69.55; S.add(front(p.x, -69.97)); const at = D.ground(p.x + 1.9, wall + 1.5), g0 = lean(D.ground(p.x + 2.4, wall), PI / 2, 0.1); void g0;
    const her = D.folk(STRANGER, p.x + 7.5, wall + 2.6, -PI / 2, { rest: 0 }), eye = V(p.x - 2.6, at.y + 1.45, wall + 4.4), to = V(p.x + 2.2, at.y + 0.85, wall + 0.6); S.dark = 1; S.wide(true); S.look(eye, to, 42); yield* S.fade(0, 1);
    // She walks past. She comes back.
    yield* her.walk(p.x + 2.1, wall + 2.1, 1.25); yield* S.wait(0.4); yield* her.walk(p.x + 0.9, wall + 2.2, 0.9); her.see(D.bare.position.clone().setY(at.y + 0.6)); yield* S.wait(1.5); yield* her.walk(p.x + 1.9, wall + 1.25, 0.9); her.want.face = PI; yield* S.wait(1.1);
    yield* S.fade(1, 0.45); S.wide(false); const g = upside(at, PI / 2), shell = () => g.localToWorld(V(0, 0.27, -0.08)); her.want.x = at.x + 0.85; her.want.z = at.z - 0.5; her.want.y = 0; her.want.face = -PI / 2 - 0.2; her.want.squat = 0.55; sound.click();
    const you = { x: at.x - 0.25, z: at.z + 1.35 }, E = D.eyes({ ...you, face: D.toward(you.x, you.z, at.x + 0.25, at.z), h: 1.42, pitch: -0.42, turn: [0.6, 0.4], fov: 56 }); eyes(E, 0.5); const c = shell(); her.see(c);
    const part = [g.localToWorld(V(0, 0.75, 0.0)), c]; yield* S.fade(0, 0.8); yield* S.wait(2);
    // A finger toward it, as far as her arm goes.
    const point = q => { const l = her.g.worldToLocal(q.clone()), o = V(0.17, 0.95, 0.05), d = l.sub(o), far = d.length(); her.want.hands = [o.add(d.multiplyScalar(Math.min(1, 0.5 / far))).toArray(), null]; };
    for (const [id, says, ...rest] of ASKS) {
      if (id && !ALL.includes(id)) continue;
      const spot = id === 'rail' || id === 'A' ? part[0] : c; her.see(spot); point(spot); yield* S.wait(0.5); for (const l of says) yield* S.line(l);
      for (; rest.length;) { const [words, right, then] = rest.splice(0, 3); yield* pick(words, right); her.want.hands = null; her.see(E.at); yield* S.wait(0.5); for (const l of then) { yield* S.line(l); yield* S.wait(0.25); } }
      yield* S.wait(0.4);
    }
    // How you know: the marks told you (stand). Any of the three will do.
    her.want.hands = null; her.see(E.at); yield* S.line('How do you know all that?', 2.4); yield* pick(['It’s all on the bike', 'I cleaned it, and I looked', 'It told me'], null); yield* S.wait(0.5); her.see(c); yield* S.line('Nobody ever looks under there.', 2.4); yield* S.wait(0.6);
    // The first one.
    her.see(c); point(c); yield* S.wait(1.4); yield* S.line('You haven’t said who J is.', 2.4); yield* pick(['You are', 'You are', 'You are'], null); her.want.hands = null; her.see(E.at); yield* S.wait(2.6);
    yield* S.line('Forty-seven years.', 2.2); yield* S.wait(1); yield* S.line('I wondered, you know. Not every day.', 2.8); yield* S.wait(0.8); her.see(part[0]); yield* S.line('That’s a fine green.', 2); yield* S.wait(1.6); her.see(E.at);
    yield* S.line('Could I borrow it? There’s somewhere I have to be.', 3); yield* S.press('Of course'); yield* S.wait(0.4); yield* S.line('It’ll rain, I think.', 1.9);
    yield* S.fade(1, 0.6); her.leave(); E.shut = true; D.near(false); S.wide(true); yoursNow(STRANGER); const w = off(p, 0); D.place(p.x + 2, -60, -PI / 2); D.show('ride'); Object.assign(b, { vx: -3.2, vz: 0 }); void w;
    S.look(V(p.x + 5, height(p.x, -60) + 1.5, -63.5), V(b.x, b.y + 0.9, b.z), 44); const old = corner('Jo, 68', 'October 2026'); S.par(S.fade(0, 0.6)); for (let t = 0; t < 5.5;) { const dt = yield; t += dt; D.ride(dt, { change: i => { Object.assign(i, { pedal: 0.55, steer: 0, front: 0, rear: 0, hop: 0, stand: 0, lean: 0, back: 0, shift: 0, shiftFront: 0 }); b.heading = -PI / 2; } }); S.look(V(p.x + 5, height(p.x, -60) + 1.5, -63.5), V(b.x, b.y + 0.9, b.z), 44); }
    old(); yield* S.fade(1, 1); D.hush(); quiet();
  }

  // ---- Mirror Brook Bridge, the dark end of it. The words are chapter one's, and this time you have the others (jo.js, rain). ----
  function* bridge() {
    yoursNow(STRANGER); day(14, 'grey', 9); let wet = false; const way = D.spread(P.rain.route); S.dark = 1; S.par(S.fade(0, 0.8));
    yield* D.rideTo({ way, name: 'Mirror Brook Bridge', within: 5, during: (dt, i, k) => { if (!wet && k / way.length > 0.45) { wet = true; D.sky('shower', { wind: 11, ease: true }); sound.thunder(1.4, 0.3); } } });
    yield* S.fade(1, 0.6); D.sky('shower', { wind: 10 }); const p = P.notch, my = off(p, 4.6, 2.0), sp = off(p, 6.6, 2.3), kidAt = off(p, 2.5, 1.35), stop = off(p, -1.2, -1.2), hers = off(p, 0.9, -2.45);
    const crate = S.add(solid([[B(0.5, 0.45, 0.4), 0x4a3a2b, 0, 0.225, 0]])); crate.position.copy(my); crate.rotation.y = p.face; const g = lean(sp, p.face + 0.05, 0.12), sheet = S.add(T.covered()); sheet.visible = false; sheet.position.copy(sp); sheet.rotation.set(0, p.face + 0.05, 0.12); void g;
    const E = D.eyes({ x: my.x, z: my.z, face: D.toward(my.x, my.z, sp.x, sp.z), h: 1.45, pitch: -0.3, turn: [0.8, 0.4], fov: 54 }), arm = hand(0x2c322c, SKIN[1]); eyes(E, 0.6); yield* S.fade(0, 0.9); yield* S.wait(0.6);
    yield* S.press('Cover it up'); const cl = sp.clone().add(V(0, 0.75, 0)); yield* move(0.8, k => { arm.grip(E.p(0.3, -0.6, 0.3).lerp(cl.clone().lerp(E.at, 0.45), k), E.p(0.4, -0.5, 0.05), E.r, 0.03, 0.5); }); sheet.visible = true; D.show('none'); sound.footstep('leaves'); arm.hide(); yield* S.wait(0.9);
    yield* S.press('Hood up, and sit'); const y0 = E.yaw, f = D.toward(my.x, my.z, stop.x, stop.z), h0 = E.at.y, hood = S.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.13, 10, 40), new THREE.MeshBasicMaterial({ color: 0x0c0e0c }))); hood.scale.set(1.25, 1, 1); E.shut = true;
    const rimOf = e => { hood.position.copy(e.p(0, 0.02, 0.3)); hood.quaternion.copy(D.camera.quaternion); }, rim = up => { hood.position.copy(E.p(0, 0.02 + 0.5 * (1 - up), 0.3)); hood.quaternion.copy(D.camera.quaternion); }; yield* move(1.6, k => { E.yaw = y0 + D.wrap(f - y0) * k; E.pitch = lerp(E.pitch, -0.04, k); E.at.y = lerp(h0, my.y + 1.17, k); E.see(); rim(k); });
    const F = D.eyes({ x: my.x, z: my.z, face: f, h: 1.17, pitch: -0.02, turn: [0.9, 0.35], fov: 54 }); eyes(F, 0.5); S.par((function* () { while (!F.shut) { yield; if (!F.shut) rimOf(F); } })()); yield* S.wait(2.4);
    // In out of it, on a new green bike.
    const inn = off(p, -15, -1.5), kid = D.cyclist(JO, BIKES.jo); { const end = off(p, 0.6, -1.7); kid.go([[inn.x, inn.z], [end.x, end.z]], { v: 4.2 }); kid.v = 4; } yield* S.until(() => kid.stopped, 9); yield* S.wait(0.5); yield* S.fade(1, 0.35); D.host.month(3.3); const young = corner('Jo, 16', 'June 1974');   // it is June out there now, and the kid is who she was (Finn: "no, make it clearer")
    kid.g.visible = false; const new1 = S.add(fine(true, () => buildBike(BIKES.jo, { rider: false }))); mark(new1, ['rail']); fuse(new1); new1.position.copy(hers); new1.rotation.order = 'YXZ'; new1.rotation.set(0, p.face, -0.12); const girl = D.folk(JO, stop.x, stop.z, D.toward(stop.x, stop.z, my.x, my.z), { rest: 2 }); girl.see(F.at); yield* S.fade(0, 0.5); yield* S.wait(3); young(); yield* S.wait(0.5);
    yield* S.press('“Plenty of dry in here.”'); yield* S.line('Plenty of dry in here.', 2); yield* S.wait(0.6); yield* S.line('I’m not stopping. I’m only waiting.', 2.3); yield* S.press('“That’s what I said.”'); yield* S.line('That’s what I said.', 1.8); yield* S.wait(2.4);
    girl.want.hands = [[0.12, 1.05, 0.34], null]; const half = S.add(new THREE.Group()), bread = sandwich().halves[0]; half.add(bread); bread.position.set(0, 0, 0); new THREE.Box3().setFromObject(bread).getCenter(bread.position).multiplyScalar(-1); const from = V(0, 0, 0); let given = false; S.par((function* () { while (!given) { girl.hand(0, from); from.y += 0.03; half.position.copy(from); half.rotation.y = girl.want.face; yield; } })()); yield* girl.walk(kidAt.x, kidAt.z, 1.35); yield* S.wait(0.5);
    yield* S.press('Take it'); given = true; yield* move(0.6, k => { arm.grip(F.p(0.3, -0.6, 0.3).lerp(from.clone().addScaledVector(F.r, 0.05), k), F.p(0.42, -0.5, 0.05), F.r.clone().multiplyScalar(-1).addScaledVector(F.f, 0.5), 0.012, 0.7); }); girl.want.hands = null; girl.want.rest = 0; let eat = 0; const keep = S.par((function* () { for (let t = 0; !eat;) { t += yield; half.position.lerpVectors(from, F.p(0.06, -0.15, 0.44), smooth(t / 0.7)); half.rotation.y = F.yaw + 0.5; arm.grip(half.position.clone().addScaledVector(F.r, 0.05), F.p(0.42, -0.5, 0.05), F.r.clone().multiplyScalar(-1).addScaledVector(F.f, 0.5), 0.012, 0.7); } })()); yield* S.wait(1);
    yield* S.press('“What’s in it?”'); yield* S.line('What’s in it?', 1.4); yield* S.line('Jam and cheese. I packed it myself.', 2.3); yield* S.press('Eat it'); eat = 1; yield* S.join(keep); const hp = half.position.clone(); yield* move(0.6, k => { half.position.copy(hp).lerp(F.p(0, -0.1, 0.16), k); arm.grip(half.position.clone().addScaledVector(F.r, 0.05), F.p(0.42, -0.5, 0.05), F.r.clone().multiplyScalar(-1).addScaledVector(F.f, 0.5), 0.012, 0.7); }); half.visible = false; arm.hide(); yield* S.wait(1.4);
    yield* S.line('Jam and cheese. I’d forgotten that.', 2.6); yield* S.wait(1); girl.see(new1.position.clone().add(V(0, 0.7, 0))); yield* S.press('Look at the bike'); F.shut = true; const G = D.eyes({ x: my.x, z: my.z, face: F.yaw, h: 1.17, pitch: F.pitch, turn: [1.2, 0.5], fov: 54 }), ty = D.toward(my.x, my.z, hers.x, hers.z), turnTo = function* (a, pitch, secs) { const s0 = E1.yaw, s1 = E1.pitch; yield* move(secs, k => { E1.yaw = s0 + D.wrap(a - s0) * k; E1.pitch = lerp(s1, pitch, k); E1.see(); }); }, E1 = G;
    rim2(); function rim2() { S.par((function* () { for (;;) { yield; hood.position.copy(G.p(0, 0.02, 0.3)); hood.quaternion.copy(D.camera.quaternion); } })()); }
    yield* turnTo(ty, -0.2, 0.9); yield* S.press('“That’s a fine green.”'); yield* S.line('That’s a fine green.', 1.8); yield* S.line('It’s got a scratch already.', 2); yield* S.press('“Good.”'); yield* S.line('Good. Now you can stop waiting for it.', 2.6); yield* S.wait(1);
    const back = D.toward(my.x, my.z, kidAt.x, kidAt.z); girl.see(sp.clone().add(V(0, 0.7, 0))); yield* turnTo(back, 0.06, 0.8); yield* S.wait(0.9); yield* S.line('What happened to yours?', 2); yield* turnTo(D.toward(my.x, my.z, sp.x, sp.z), -0.2, 1.2); yield* S.wait(2.4); girl.see(G.at); yield* turnTo(back, 0.06, 0.9);
    yield* S.press('“How long have you got?”'); yield* S.line('How long have you got?', 2.2); yield* S.wait(1); D.sky('broken', { wind: 5, ease: true }); yield* S.wait(2.4); yield* S.line('It’s letting up.', 1.6); yield* S.line('I’m Jo, by the way.', 1.9); yield* S.press('“So am I.”'); yield* S.line('So am I.', 2); yield* S.wait(1.4); yield* S.line('It does that. Go on. You’ll want the light for the hill.', 3.2); yield* S.wait(0.4);
    // On she goes, by the far end. She has it all to come.
    yield* S.fade(1, 0.5); girl.leave(); new1.visible = false; kid.g.visible = true; const out = off(p, 16, -1), a = off(p, 1.2, -2); kid.go([[a.x, a.z], [out.x, out.z]], { v: 3.6 }); G.yaw = back; G.see(); S.par(S.fade(0, 0.6)); S.par((function* () { for (;;) { const dt = yield, q = D.toward(my.x, my.z, kid.x, kid.z); if (G.shut) return; G.yaw += D.wrap(q - G.yaw) * (1 - Math.exp(-dt * 4)); G.pitch += (-0.06 - G.pitch) * (1 - Math.exp(-dt * 3)); G.see(); } })()); yield* S.until(() => kid.s > kid.len * 0.86, 9); yield* S.wait(0.8); yield* S.fade(1, 0.9);
    // And there she is, hood down, by the same bike, and it is October again.
    G.shut = true; hood.visible = kid.g.visible = sheet.visible = crate.visible = false; D.host.month(OCTOBER); D.show('stand'); const o = off(p, 5.5, 1.1), eye = off(p, 8.9, -0.9), self = D.folk(STRANGER, o.x, o.z, D.toward(o.x, o.z, out.x, out.z), { rest: 0 }); self.see(V(out.x, out.y + 1.4, out.z));
    S.look(V(eye.x, o.y + 1.35, eye.z), V(o.x, o.y + 1.0, o.z), 46); yield* S.fade(0, 0.9); yield* S.wait(1.4); yield* S.line('Go on, Jo.', 2.2); yield* S.wait(1.6); yield* S.fade(1, 1.4); self.leave(); quiet();
  }

  // ---- She brings it back. The last mark is yours. ----
  function* sign7() {
    yoursNow(); day(14.8, 'fair', 2); const p = P.shop, wall = -69.55; S.add(front(p.x, -69.97)); const at = D.ground(p.x + 1.9, wall + 1.9); lean(at, PI / 2, 0.06);
    const her = D.folk(STRANGER, at.x + 0.15, at.z - 0.62, 0, { rest: 0 }), E = D.eyes({ x: at.x - 0.1, z: at.z + 1.55, face: PI, h: 1.5, pitch: -0.16, turn: [0.7, 0.4], fov: 56 }); her.see(E.at); eyes(E, 0.5); S.dark = 1; yield* S.fade(0, 1); yield* S.wait(1);
    yield* S.line('It doesn’t ride anything like I remember.', 2.8); yield* S.wait(0.5); yield* S.line('It’s the same bike.', 2); yield* S.wait(1); yield* S.line('You’ve not signed it.', 2); yield* S.press('Turn it over'); yield* S.fade(1, 0.5); E.shut = true; her.want.x = at.x + 1.3; her.want.z = at.z - 0.2; her.want.face = -PI / 2;
    // Underneath, a nail, and whatever you like.
    const g = upside(at, PI / 2), L = g.userData.L, mid = g.localToWorld(V(0, L.bb[1] - 0.02, L.bb[2])), up = V(0, 1, 0).transformDirection(g.matrixWorld).multiplyScalar(-1); D.near(true); const eye = mid.clone().addScaledVector(up, 0.36).addScaledVector(V(0, 0, 1).transformDirection(g.matrixWorld), -0.05); S.look(eye, mid, 22);
    const arm = hand(), nail = S.add(solid([[C(0.0024, 0.0005, 0.1, 8), 0x9aa0a6, 0, 0.05, 0], [C(0.0026, 0.0024, 0.07, 8), 0x9aa0a6, 0, 0.134, 0], [C(0.005, 0.005, 0.0015, 10), 0x9aa0a6, 0, 0.17, 0]])), lines = [], q = { x: -23, z: 13 }; let line = null, far = 0, idle = 0, grit = 0;
    const top = V(0, 0, 0), ray = new THREE.Raycaster(), solidOn = []; g.traverse(o => { if (o.isMesh) solidOn.push(o); }); const land = (x, z) => { const o = g.localToWorld(V(x / 1000, L.bb[1] - 0.12, L.bb[2] + z / 1000)); ray.set(o, up.clone().multiplyScalar(-1)); return ray.intersectObjects(solidOn, false)[0]?.point; };
    const draw = (a, c) => { const m = land(...a), n = land(...c); if (!m || !n || m.distanceTo(n) > 0.02) return; const s = S.add(new THREE.Mesh(new THREE.BoxGeometry(0.0015, 0.0006, m.distanceTo(n) * 1.3), new THREE.MeshLambertMaterial({ color: 0xc9c3b2 }))); s.position.copy(m).lerp(n, 0.5); s.up.copy(up); s.lookAt(n); };
    yield* S.fade(0, 0.7); const words = () => input.using === 'touch' ? 'Draw your mark' : `${S.btn('walk', 'Move the nail')} &nbsp; ${S.btn('go', 'Hold to scratch')}`; let using = null; D.nail = { q, lines };
    // Over once there is something there and the nail has been up for a little while.
    drag.x = drag.y = 0; while (!(far > 9 && idle > 1.6)) {
      const dt = yield; if (using !== input.using) { using = input.using; S.hint(words()); } const was = [q.x, q.z], touch = using === 'touch', mm = 1000 * 2 * 0.36 * Math.tan(11 * PI / 180) / innerHeight;
      // Seen from right over the shell, its front up, as they all scratched theirs.
      const vx = touch ? drag.x * mm : input.stick.x * 26 * dt, vy = touch ? -drag.y * mm : input.stick.y * 26 * dt; drag.x = drag.y = 0; const r = V(1, 0, 0).applyQuaternion(D.camera.quaternion), u = V(0, 1, 0).applyQuaternion(D.camera.quaternion), ax = V(1, 0, 0).transformDirection(g.matrixWorld), az = V(0, 0, 1).transformDirection(g.matrixWorld);
      q.x = clamp(q.x + vx * r.dot(ax) + vy * u.dot(ax), -31, 31); q.z = clamp(q.z + vx * r.dot(az) + vy * u.dot(az), -18, 18); const down = touch ? drag.on : input.held, h = land(q.x, q.z) ?? top; top.copy(h);
      if (down) { idle = 0; if (!line) { line = [[+q.x.toFixed(1), +q.z.toFixed(1)]]; lines.push(line); } const l = line.at(-1), d = Math.hypot(q.x - l[0], q.z - l[1]); if (d > 1.2) { const now = [+q.x.toFixed(1), +q.z.toFixed(1)]; draw(l, now); line.push(now); far += d; if ((grit -= d) < 0) { grit = 3; sound.tone({ type: 'sawtooth', freq: 2600 + 700 * rand(), to: 2000, len: 0.05, vol: 0.012, noise: 1 }); } } } else { line = null; idle = Math.hypot(q.x - was[0], q.z - was[1]) > 0.01 ? Math.max(0, idle - dt) : idle + dt; }
      nail.position.copy(h).addScaledVector(up, down ? 0 : 0.006); const tilt = up.clone().multiplyScalar(0.4).addScaledVector(r, 0.7).addScaledVector(u, -0.6).normalize(); nail.quaternion.setFromUnitVectors(V(0, 1, 0), tilt); const e = nail.localToWorld(V(0, 0.15, 0)); arm.grip(e, e.clone().addScaledVector(r, 0.24).addScaledVector(u, -0.2).add(V(0, 0, 0.1)), tilt, 0.006, 0.85);
    }
    S.hint(); note('mine', lines.filter(l => l.length > 1).slice(0, 40).map(l => l.length > 60 ? l.filter((_, i) => i % Math.ceil(l.length / 60) === 0) : l)); yield* move(0.5, k => { nail.position.addScaledVector(up, 0.004 * k); }); arm.hide(); nail.visible = false;
    yield* S.shot([eye, mid, 22], [eye.clone().addScaledVector(up, 0.06), mid, 25], 4); yield* S.line('There.', 1.4); yield* S.fade(1, 0.6);
    // And off she goes, on foot.
    D.near(false); S.wide(true); lean(at, PI / 2, 0.06); her.want.x = p.x; her.want.z = -61.6; her.see(null); S.look(V(p.x + 5, height(p.x, -60) + 1.5, -63.5), V(p.x - 6, at.y + 1, -61), 42); S.par(her.walk(p.x - 30, -61.6, 1.3)); yield* S.fade(0, 0.7); yield* S.wait(1.6); yield* S.line('Don’t take sixty dollars for it.', 2.6); yield* S.wait(3.4); yield* S.fade(1, 1.2); quiet();
  }

  // ---- The long way home, and everybody who had it. ----
  const HAD = [['Jo', '1974 to 1979'], ['Dez', '1983'], ['Len', '1986 to 1997'], ['Tess', '1999'], ['Arlo', '2007'], ['A robin', '2015'], ['You', '2026']];
  function* home() {
    yoursNow(yours.who, true); day(16, 'fair', 2); D.sunset('gold'); S.later(() => D.sunset()); const way = D.spread(P.home.route); S.dark = 1; S.par(S.fade(0, 1.4)); let n = 0;
    const card = document.createElement('div'); card.style.cssText = 'position:absolute;left:7vw;bottom:16vh;text-align:left;opacity:0;transition:opacity 1.1s;text-shadow:0 1px 4px #000a,0 0 18px #0006'; S.root.append(card); S.later(() => card.remove());
    S.par((function* () { for (;;) { yield; const k = D.gone ?? 0; if (n < HAD.length && k > 0.07 + n * 0.118) { const [who, when] = HAD[n++]; card.innerHTML = `<div style="font-size:clamp(26px,5.4vh,58px);font-weight:700">${who}</div><div style="font-size:clamp(15px,2.4vh,25px)">${when}</div>`; card.style.opacity = 1; yield* S.wait(4.6); card.style.opacity = 0; yield* S.wait(1.2); } } })());
    yield* D.rideTo({ way, name: 'Home', within: 6, during: (dt, i, k) => { D.gone = k / way.length; } }); yield* S.fade(1, 1.2);
    // Leaned on your mailbox, the last of the sun behind it. Somebody comes to see about the saddle.
    const q = P.box, at = D.ground(q.x, q.z), post = S.add(T.mailbox('')); post.position.copy(D.ground(q.x - 0.3, q.z + 0.12)); post.rotation.y = PI / 2; const g = lean(at, 0, 0.1), L = g.userData.L, ray = new THREE.Raycaster(g.localToWorld(V(0, 0.98, L.cluster[2] - 0.09)).add(V(0, 0.6, 0)), V(0, -1, 0)), on = (ray.intersectObject(g, true)[0]?.point ?? g.localToWorld(V(0, 1, L.cluster[2] - 0.09)));
    clock(16.2); D.near(true); S.wide(true); const eye = V(at.x + 3.3, at.y + 0.5, at.z + 0.7), to = V(at.x, at.y + 0.86, at.z - 0.1), R = robin(), r0 = V(on.x + 1.8, on.y + 2.2, on.z - 2.6); S.add(R.root); R.root.visible = false; S.look(eye, to, 38); S.par(S.fade(0, 1.4)); S.par(S.shot([eye, to, 38], [V(at.x + 1.75, at.y + 0.68, at.z + 0.25), V(at.x, at.y + 1.06, at.z - 0.12), 38], 9)); yield* S.wait(4.4);
    R.root.visible = true; let t = 0; for (; t < 1.7;) { const dt = yield; t += dt; const k = smooth(t / 1.7), q = r0.clone().lerp(on, k); q.y += 0.25 * Math.sin(k * PI); const d = on.clone().sub(r0); R.root.position.copy(q); R.root.rotation.y = Math.atan2(d.x, d.z); R.pose({ fly: 1 - clamp((k - 0.9) * 10), beat: t * 9, spread: 1 }, dt); } R.root.position.copy(on);
    S.par((function* () { let a = 0; for (;;) { const dt = yield; a += dt; R.pose({ fly: 0, turn: 0.6 * Math.sin(a * 0.9), nod: 0.15 * Math.max(0, Math.sin(a * 2.3)), open: a > 1.6 && a < 3.2 ? 0.5 + 0.5 * Math.sin(a * 14) : 0 }, dt); } })()); yield* S.wait(1.5); sound.song('robin', 0.14, 3); yield* S.wait(2.2);
    S.title('Seven Owners'); yield* S.wait(6); S.title(''); yield* S.fade(1, 2.4); quiet();
  }

  return [{ id: 'find', run: find }, { id: 'stand', run: stand }, { id: 'build', run: build }, { id: 'lean', run: rail }, { id: 'jo', run: jo }, { id: 'bridge', run: bridge }, { id: 'sign', run: sign7 }, { id: 'home', run: home }];
}
