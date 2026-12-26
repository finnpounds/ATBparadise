// What every chapter of Standing Water stands on (docs/water-story.md): two sides, and holes full of water that each show you the other.
//   here    the town you were hired by: the month the scene says, rain, everything the right way round
//   there   the water's side, half a year behind: the leaves turned, dry and sunny, the picture the other way round (signs, chain and all)
// Nothing is built twice. The far side is the same land with its colors turned (sky.js wlOther), another sky, and the canvas flipped; a hole shows whichever side you are not on
// (looks.js BELOW). So going through one costs no more than a changed number, and can be done at any speed.
import { handy } from '../owners/scene.js';
import { LIGHT } from '../sky.js';
import { BELOW, MIRROR } from '../looks.js';
import { lendPuddle } from '../world.js';
import { kit as dressed } from '../owners/bike.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { pin, BONE } from '../second/statues.js';
import { nameTag } from '../study/things.js';
import * as T from './things.js';

const { THREE } = T, PI = Math.PI;
const wear = (kit, look) => ({ kit: dressed(kit), look: { skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 174, ...look } });
const ME = { skin: 3, hair: 'curly', hairColor: 'black', height: 172 };
export const YOU = wear({ top: 'thermal', over: 'slicker', bottoms: 'work-pants', shoes: 'boots' }, ME);
export const NOT_YET = wear({ top: 'thermal', bottoms: 'work-pants', shoes: 'boots' }, ME);
export const SOMEBODY = wear({ head: 'bucket', top: 'thermal', over: 'slicker', bottoms: 'work-pants', shoes: 'boots' }, ME);   // the same jacket. There is only the one.
export const DEE = wear({ head: 'none', top: 'flannel-red', bottoms: 'overalls', shoes: 'boots' }, { skin: 1, hair: 'ponytail', hairColor: 'ginger', height: 169 });
export const WALT = wear({ head: 'mill-cap', top: 'fair-isle', over: 'detroit-jacket', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { skin: 1, hair: 'short', hairColor: 'white', beard: 'moustache', height: 178 });
export const BEA = wear({ top: 'thermal', over: 'chore-coat', bottoms: 'jeans-rolled', shoes: 'boots', carry: 'scarf' }, { skin: 4, hair: 'bun', hairColor: 'white', height: 160 });
export const BIKE = normalise({ ...buildFor('antelope') });

// The sky a hole has on each side: r, g, b as light, and how much of it.
const SKY = { there: [0.12, 0.3, 0.72, 0.92], here: [0.36, 0.4, 0.44, 0.85] };

export function water(D, { month = 1.9 } = {}) {
  const { S, V, lerp, clamp, ease, height, b, sound, input, state, rand } = D, K = handy(D), canvas = S.renderer.domElement, PW = D.host.pools, U = PW.water.uniforms, W = state.weather;
  state.settings.reflections = true;   // the story is in them, whatever the picture setting says
  const both = [];
  const Q = {
    ...K, there: false, holes: [],
    // The scene: the hour, which side it is on. Everything is put right again when the step ends.
    set({ hour = 15, side = 'here', as = YOU, more = null } = {}) {
      b.auto = true; D.dress(BIKE, { who: as, mark: g => { tools(g); more?.(g); } }); D.host.month(month); D.clock(hour); Q.hour = hour; both.length = 0; Q.holes = []; Q.side(side === 'there', true);
      S.later(() => { LIGHT.wlOther.value = 0; BELOW.shows = null; U.beyond.value.set(0, 0, 0, 0); U.beyondGold.value = 0; canvas.style.transform = ''; input.mirror = false; });
      S.par((function* () { for (;;) { yield; full(); } })()); full();
    },
    // Houses, fences and the like round a hole: in its picture too, as long as the scene lasts. (In the game itself a puddle leaves them out.)
    mirrored(p, r = 34) {
      const mine = new Set([D.m, D.bare]), got = [];
      for (const o of S.scene.children) if (o.isGroup && ['windows', 'floors', 'solids', 'snow'].some(k => k in o.userData) && !mine.has(o) && !o.layers.isEnabled(MIRROR) && o.layers.isEnabled(0) && Math.hypot(o.position.x - p.x, o.position.z - p.z) < r) o.traverse(m => { if (!m.layers.isEnabled(MIRROR)) { m.layers.enable(MIRROR); got.push(m); } });
      S.later(() => got.forEach(m => m.layers.disable(MIRROR)));
    },
    side(there) {
      Q.there = there; LIGHT.wlOther.value = there ? 1 : 0; BELOW.shows = there ? 0 : 1; U.beyond.value.set(...SKY[there ? 'here' : 'there']); U.beyondGold.value = there ? 0 : 1;
      canvas.style.transform = there ? 'scaleX(-1)' : ''; input.mirror = there; D.drag.x = 0;
      D.sky(there ? 'clear' : 'rain', { wind: there ? 3 : 7 }); W.wet = there ? 0.15 : 1; for (const f of both) f();
    },
    // Somebody or something that is only on one side, or on both: seen by the eye on its own side, and by the water from the other.
    on(o, { here = false, there = false }) { const g = o.g ?? o, f = () => { const now = Q.there ? there : here, below = Q.there ? here : there; g.traverse(m => { m.layers.set(0); if (!now) m.layers.disable(0); if (below) m.layers.enable(MIRROR); }); }; both.push(f); f(); return o; },
    // A hole full of water. p: places.js. size(k): how much of it is left.
    hole(p) {
      const s = Math.sin(p.heading), c = Math.cos(p.heading), pos = [], rim = [], wood = [], idx = [], N = 24, rings = [0.35, 0.7, 1], y = height(p.x, p.z) + 0.02;
      const at = (u, v, k) => { const x = s * u + c * v, z = c * u - s * v; pos.push(x, height(p.x + x, p.z + z) + 0.025 - y, z); rim.push(k); wood.push(0); };
      at(0, 0, 0); for (const k of rings) for (let i = 0; i < N; i++) { const t = i / N * PI * 2, w = k === 1 ? 1 + 0.05 * Math.sin(t * 3 + p.x) + 0.04 * Math.sin(t * 5 + p.z) : 1; at(Math.cos(t) * p.a * k * w, Math.sin(t) * p.b * k * w, k); }
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; idx.push(0, 1 + j, 1 + i); for (let r = 0; r < rings.length - 1; r++) { const a = 1 + r * N; idx.push(a + i, a + j, a + N + j, a + i, a + N + j, a + N + i); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('rim', new THREE.Float32BufferAttribute(rim, 1)); geo.setAttribute('wood', new THREE.Float32BufferAttribute(wood, 1)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = S.add(new THREE.Mesh(geo, PW.water)), pd = { ...p, y }, off = lendPuddle(pd); m.position.set(p.x, y, p.z); m.receiveShadow = true; PW.list.push(pd);
      const H = { m, pd, was: true, over: false, size(k) { m.visible = k > 0.02; m.scale.set(k, 1, k); pd.a = Math.max(0.01, p.a * k); pd.b = Math.max(0.01, p.b * k); if (k <= 0.02) H.dry(); }, dry() { if (H.over) return; H.over = true; off(); const i = PW.list.indexOf(pd); if (i >= 0) PW.list.splice(i, 1); Q.holes = Q.holes.filter(h => h !== H); m.visible = false; } };
      S.later(() => { H.dry(); geo.dispose(); }); Q.holes.push(H); return H;
    },
    // Riding through one, near enough its middle and not at a crawl: over to the other side. Gives back the hole. For a ride's during().
    through() {
      const v = Math.hypot(b.vx, b.vz); let got = null;
      for (const H of Q.holes) { const { x, z, heading, a, b: w } = H.pd, dx = b.x - x, dz = b.z - z, s = Math.sin(heading), c = Math.cos(heading), r = Math.hypot((dx * s + dz * c) / a, (dx * c - dz * s) / w); if (r > 1.5) H.was = false; else if (r < 0.8 && !H.was && v > 2) { H.was = true; got = H; } }
      if (got) { Q.wash(clamp(v / 8, 0.5, 1)); Q.side(!Q.there); input.rumble(0.6, 0.9, 160); } return got;
    },
    // A sheet of water over everything for a moment, and what runs down after it.
    wash(k = 1, secs = 0.55) {
      sound.dip(0, 1, 1); sound.tone({ type: 'sine', freq: 180, to: 60, len: 0.5, vol: 0.09 * k }); sound.footstep('water');
      const o = document.createElement('div'); o.style.cssText = 'position:absolute;inset:0;overflow:hidden'; o.innerHTML = '<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 78%,#f4fafb,#c9dde4 45%,#8fb2c0)"></div>' + Array.from({ length: 16 }, () => { const w = 6 + rand() * 16; return `<i style="position:absolute;left:${(rand() * 100).toFixed(1)}%;top:${(rand() * 62).toFixed(1)}%;width:${w.toFixed(0)}px;height:${(w * (1.6 + rand() * 3)).toFixed(0)}px;border-radius:50% 50% 50% 50%/30% 30% 70% 70%;background:linear-gradient(#ffffff22,#ffffff99);opacity:.8"></i>`; }).join('');
      S.root.insertBefore(o, S.el.black); const sheet = o.firstChild, drops = [...o.querySelectorAll('i')].map(e => [e, 20 + rand() * 60]); sheet.style.opacity = 0.97 * k;
      S.par((function* () { for (let t = 0; t < 2.4;) { t += yield; sheet.style.opacity = 0.97 * k * Math.max(0, 1 - ease(t / secs)); for (const [e, v] of drops) { e.style.transform = `translateY(${(v * t * t * 1.5).toFixed(0)}px)`; e.style.opacity = 0.8 * Math.max(0, 1 - t / 2.3); } } o.remove(); })()); S.later(() => o.remove());
    },
    // A sheet of it thrown up from a point, over whoever is that way.
    sheet(from, way, n = 170, v = 6) {
      const g = S.add(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xc4d6dc, transparent: true, opacity: 0.8, depthWrite: false }), n)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), up = V(0, 1, 0), d = V(0, 0, 0); g.frustumCulled = false;
      const L = Array.from({ length: n }, () => ({ p: V(from.x + (rand() - 0.5) * 0.9, from.y, from.z + (rand() - 0.5) * 0.9), v: V(way.x * v * (0.3 + rand()) + (rand() - 0.5) * 3, 2 + rand() * 3.6, way.z * v * (0.3 + rand()) + (rand() - 0.5) * 3), r: 0.012 + 0.03 * rand() ** 2 }));
      S.par((function* () { for (let t = 0; t < 1.6;) { const dt = yield; t += dt; L.forEach((o, i) => { o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); const on = o.p.y > from.y - 0.1 ? o.r : 0; m.compose(o.p, q.setFromUnitVectors(up, d.copy(o.v).normalize()), s.set(on, on * 2.6, on)); g.setMatrixAt(i, m); }); g.instanceMatrix.needsUpdate = true; } S.drop(g); })());
    },
    // A ring on the water, with a drip.
    drip(x, z, hard = 0.6) { const w = U.wakes.value; w[Math.floor(rand() * w.length)].set(x, z, 0, hard); sound.dip(0, 2, 0); },
    // The radio on your collar.
    *gail(...all) { for (const l of all) { if (typeof l === 'number') { yield* S.wait(l); continue; } hiss(); yield* S.line(`Gail: ${l}`); } },
    says(l) { hiss(); S.say(`Gail: ${l}`); },
    *lines(...all) { for (const l of all) typeof l === 'number' ? yield* S.wait(l) : yield* S.line(l); },
    hiss: () => hiss(),
    eyes(E, slow) { return K.eyes(E, slow); },
    // The eyes go somewhere else, and look at a point as they do.
    *move(E, { x = E.at.x, y = E.at.y, z = E.at.z } = {}, look = null, secs = 1.2, fov = E.fov) { const a = E.at.clone(), c = V(x, y, z), y0 = E.yaw, p0 = E.pitch, f0 = E.fov, was = E.slow; E.slow = 0; const dx = look ? look.x - x : 0, dz = look ? look.z - z : 0, y1 = look ? y0 + D.wrap(Math.atan2(dx, dz) - y0) : y0, p1 = look ? Math.atan2(look.y - y, Math.hypot(dx, dz)) : p0;
      for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs); E.at.lerpVectors(a, c, k); E.yaw = lerp(y0, y1, k); E.pitch = lerp(p0, p1, k); E.fov = lerp(f0, fov, k); } E.slow = was; },
    // Held up and read, till the button (as the student's problem sets are, study/kit.js).
    *read(E, arm, o, words = 'Put it away', { far = 0.32, x = 0.02, y = -0.02, half = 0.09, turn = 0 } = {}) {
      S.add(o); let k = 0, down = false, on = true; const hold = dt => { k = clamp(k + (down ? -dt : dt) * 2.4, 0, 1); const e = ease(k); o.position.copy(E.p(x, lerp(-0.5, y, e), far)); o.quaternion.copy(D.camera.quaternion); o.rotateX(lerp(-0.9, -0.05, e)); o.rotateZ(turn); arm.grip(E.p(x + half, lerp(-0.5, y, e) - 0.09, far - 0.004), E.p(0.42, -0.62, 0.02), E.r.clone().multiplyScalar(-0.4).addScaledVector(E.u, 1), 0.006, 0.7); };
      S.par((function* () { while (on) { const dt = yield; if (on) hold(dt); } })()); yield* S.wait(0.7); yield* S.press(words); down = true; yield* S.wait(0.45); on = false; arm.hide(); o.visible = false;
    },
    // Up and down by the stick, the keys or a finger: -1 to 1.
    pull() { const y = D.drag.y; D.drag.y = 0; return input.using === 'touch' ? clamp(-y * 0.09, -3, 3) : input.stick.y; },
    tell(down, words) { S.hint(input.using === 'touch' ? `<b>Swipe ${down ? 'down' : 'up'}</b>${words}` : `<b>${{ pad: ['Stick back', 'Stick forward'], keys: ['S', 'W'] }[input.using][down ? 0 : 1]}</b>${words}`); },
    // Something long held in somebody's two hands, as they hold it: from the lower hand up through the other.
    held(F, o, along = 0.4, dir = 1) { const p = V(0, 0, 0), q = V(0, 0, 0), up = V(0, 1, 0); S.par((function* () { for (;;) { yield; F.hand(0, p); F.hand(1, q); const d = q.clone().sub(p).multiplyScalar(dir).normalize(); o.quaternion.setFromUnitVectors(up, d); o.position.copy(dir > 0 ? p : q).addScaledVector(d, -along); } })()); return o; },
    face(F, p) { F.want.face = D.toward(F.want.x, F.want.z, p.x, p.z); F.see(p); },
    head: F => V(F.want.x, (F.y ?? height(F.want.x, F.want.z)) + (F.want.sit ? 1.2 : 1.5), F.want.z),
    tag(F, words) { return pin(F, BONE.chest, nameTag(words), [-0.07, 0.36, 0.2], [-0.08, 0, 0]); },
  };
  const full = () => { W.puddles = b.puddles = 1; b.wet = W.wet; };
  const hiss = () => { sound.tone({ type: 'sawtooth', freq: 2600, to: 2300, len: 0.09, vol: 0.02, noise: 1 }); sound.tone({ type: 'square', freq: 1180, len: 0.03, vol: 0.006, at: 0.09 }); };
  // Shovel and tamper, strapped along the frame.
  const tools = g => { const q = g.userData.body; if (!q) return; const a = T.shovel(), c = T.tamper(); a.position.set(0.1, 0.62, -0.78); a.rotation.set(PI / 2 - 0.08, 0, 0); c.position.set(-0.1, 0.62, -0.72); c.rotation.set(PI / 2 - 0.08, 0, 0); q.add(a, c); };
  return Q;
}
