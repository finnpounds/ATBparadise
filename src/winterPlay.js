// You on your own sled, on ice skates and in snowshoes (winterKit.js has the rules). The first two run as the small places do (activities.js startSmall): play(kit) => { name, stop(), frame(kit, dt, aim) }.
// The snowshoes and the skates are strapped to your shoes by `strap`, and marks (grooves, lines, prints) lie on the snow or the ice behind you till you go far from them: one mesh each, one draw call.
import * as THREE from 'three';
import * as world from './world.js';
import * as US from './units.js';
import { merge, box, shade } from './handheld.js';
import { SLED, SKATE, newSled, stepSled, newSkate, stepSkate, hasWinter } from './winterKit.js';

const V = (...a) => new THREE.Vector3(...a), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), turn = a => Math.atan2(Math.sin(a), Math.cos(a)), WOOD = 0xb5803f, PALE = 0xd9b57a, RED = 0xb03a2a, STEEL = 0xaeb6bd;
const beam = (a, b, w, h) => { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new THREE.BoxGeometry(w, h, d.length()); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize())); return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
const CLOTH = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), solid = parts => { const m = new THREE.Mesh(merge(parts), CLOTH); m.castShadow = true; return m; };

// A wooden runner sled, 4 ft long: two runners turned up in front, a red deck of slats, a rope. +z ahead, the snow at 0.
const sledMesh = () => { const p = []; for (const e of [-1, 1]) { p.push([beam([e * 0.2, 0.03, -0.6], [e * 0.2, 0.03, 0.42], 0.025, 0.05), WOOD], [beam([e * 0.2, 0.03, 0.42], [e * 0.2, 0.13, 0.62], 0.025, 0.045), WOOD], [beam([e * 0.2, 0.13, 0.62], [e * 0.2, 0.27, 0.6], 0.025, 0.04), WOOD], [beam([e * 0.2, 0.004, -0.6], [e * 0.2, 0.004, 0.42], 0.012, 0.01), STEEL]); for (const z of [-0.45, 0, 0.36]) p.push([box(0.03, 0.14, 0.05), shade(WOOD, 0.85), e * 0.2, 0.1, z]); }
  for (let i = 0; i < 5; i++) p.push([box(0.082, 0.018, 1.02), i % 2 ? PALE : RED, (i - 2) * 0.094, 0.185, -0.06]); p.push([box(0.46, 0.03, 0.045), WOOD, 0, 0.165, -0.45], [box(0.46, 0.03, 0.045), WOOD, 0, 0.165, 0.36], [box(0.54, 0.03, 0.04), shade(WOOD, 0.8), 0, 0.27, 0.6]); return solid(p); };
const shoeParts = { shoes: s => { const p = [], N = 14, at = i => { const a = i / N * Math.PI * 2, z = Math.cos(a); return [Math.sin(a) * 0.125 * (1 - 0.25 * Math.max(0, -z)), -0.03 + 0.05 * Math.max(0, z - 0.5), 0.04 + z * 0.33]; };      // bent ash, laced
    for (let i = 0; i < N; i++) p.push([beam(at(i), at(i + 1), 0.018, 0.018), WOOD]); for (const z of [-0.12, 0.2]) p.push([box(0.22, 0.012, 0.022), shade(WOOD, 0.8), 0, -0.028, z]); for (let i = 0; i < 5; i++) for (const e of [-1, 1]) p.push([beam([-0.1, -0.03, -0.16 + i * 0.1], [0.1, -0.03, -0.16 + i * 0.1 + e * 0.09], 0.005, 0.004), 0xe9dcc0]); p.push([box(0.115, 0.05, 0.03), 0x3a2a20, 0, 0.03, 0.06]); return p; },
  skates: () => [[box(0.012, 0.045, 0.3), STEEL, 0, -0.05, 0.02], [box(0.05, 0.02, 0.09), 0x2a2523, 0, -0.025, 0.09], [box(0.05, 0.02, 0.07), 0x2a2523, 0, -0.025, -0.07], [box(0.1, 0.12, 0.1), 0x2a2523, 0, 0.08, -0.03]] };
const made = {};
// On your shoes, or off them: kind 'shoes', 'skates' or null. legs: [{ shoe }], as poseMe draws them.
export function strap(shoe, kind) {
  const was = shoe.userData.strap; if ((was?.userData.kind ?? null) === (kind ?? null)) return; was?.removeFromParent(); shoe.userData.strap = null; if (!kind) return;
  const m = new THREE.Mesh(made[kind] ??= merge(shoeParts[kind]()), CLOTH); m.userData.kind = kind; m.castShadow = true; shoe.add(m); shoe.userData.strap = m;
}
// Marks on the ground: strips and prints, the oldest going when there are too many.
function marks(scene, n, color, opacity) {
  const pos = new Float32Array(n * 18), geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.frustumCulled = false; m.name = 'marks'; let i = 0, last = null, up = false; scene.add(m);
  const quad = (a, b, c, d) => { const o = (i++ % n) * 18; [a, b, c, a, c, d].forEach((p, k) => pos.set(p, o + k * 3)); geo.attributes.position.needsUpdate = true; geo.setDrawRange(0, Math.min(i, n) * 6); };
  geo.setDrawRange(0, 0);
  return { get last() { return last; }, get n() { return Math.min(i, n); },
    // From where the last one ended to here, w wide; to null: lifted.
    line(x, y, z, w) { if (up || last && Math.hypot(x - last[0], z - last[2]) > 3) last = null; up = false; if (!last) { last = [x, y, z]; return; } const dx = x - last[0], dz = z - last[2], l = Math.hypot(dx, dz); if (l < 0.12) return; const sx = -dz / l * w / 2, sz = dx / l * w / 2, L = last; quad([L[0] - sx, L[1], L[2] - sz], [x - sx, y, z - sz], [x + sx, y, z + sz], [L[0] + sx, L[1], L[2] + sz]); last = [x, y, z]; },
    lift() { up = true; },
    print(x, y, z, f, w, l) { const s = Math.sin(f), c = Math.cos(f), P = (u, v) => { const X = x + u * c + v * s, Z = z - u * s + v * c, g = world.height(X, Z); return [X, Math.abs(g - y) < 0.5 ? g + 0.03 : y, Z]; }; quad(P(-w * 0.35, -l), P(-w, l * 0.5), P(w, l * 0.5), P(w * 0.35, -l)); },
    clear() { i = 0; last = null; geo.setDrawRange(0, 0); }, away(x, z, r) { if (i && last && Math.hypot(x - last[0], z - last[2]) > r) this.clear(); }, mesh: m };
}

export function createWinterPlay({ scene, state, sound, toast, earn, save, snowAt }) {
  const keys = (aim, kit) => aim.pad ? { x: '✕', b: '△', y: '□', go: 'The stick' } : kit.fingers() ? { x: 'Hop', b: 'Act', y: 'Use', go: 'The stick' } : { x: 'Space', b: 'E', y: 'R', go: 'W A S D' };
  const once = (key, caps, words) => { const S = ((state.pantry ??= {}).funPaid ??= {}); if (S[key]) return false; S[key] = 1; earn(caps, words); return true; };
  const buttons = () => { let a = true, b = true, y = true; return aim => { const A = !!(aim.a || aim.jump) && !aim.act, B = !!aim.act, Y = !!(aim.style || aim.use), r = { hit: A && !a, held: A, out: B && !b, alt: Y && !y, use: Y }; a = A; b = B; y = Y; return r; }; };
  const blocked = (x, z) => !!world.blocked(x, z) || Math.abs(x) > world.HALF - 4 || Math.abs(z) > world.HALF - 4, H = (x, z) => world.height(x, z), BARE = /rock|slick|road|sand/, LAND = { height: H, rough: (x, z) => BARE.test(world.surfaceAt(x, z)) ? 1 : 0, blocked: (x, z) => blocked(x, z) || world.surfaceAt(x, z) === 'water' };
  const bare = m => Object.assign(m, { hands: null, kick: null, moving: 0, speed: 0, tip: 0, tipAt: 0, sit: false, sitK: undefined, seatY: undefined, air: 0, thud: 0, feet: null });
  const winter = { groove: null, line: null, prints: null };

  // ---- The sled ----
  let sledG = null, rope = null;
  function sled(kit) {
    const { me, meDo } = kit, press = buttons(); kit.fromHere(true);
    sledG ??= sledMesh(); rope ??= new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), new THREE.LineBasicMaterial({ color: 0x4a3b2c })); rope.frustumCulled = false; scene.add(sledG, rope); sledG.rotation.order = 'YXZ';
    const G = winter.groove ??= [marks(scene, 700, 0x9fb4c9, 0.5), marks(scene, 700, 0x9fb4c9, 0.5)];
    let b = newSled(me.position.x, me.position.z, me.rotation.y, H(me.position.x, me.position.z)), on = true, cam = me.rotation.y, tilt = 0, roll = 0, run = 0, said = '', told = 0, walk = 0, thud = 0, best = state.pantry?.funBest?.sled ?? 0;
    const rest = () => { sledG.removeFromParent(); rope.removeFromParent(); bare(meDo); me.position.y = H(me.position.x, me.position.z); save(); };
    const over = () => { if (b.far > 25 && b.down > 3) { const n = Math.round(b.far); said = `${US.feet(b.far)} long, ${US.mph(b.top)} mph${n > best ? ', your longest' : ''}`; told = 5; if (n > best) { best = n; ((state.pantry ??= {}).funBest ??= {}).sled = n; } once('sled', 3, 'All the way down, sat down.'); } run = 0; };
    return {
      name: 'sled', stop: rest, get b() { return b; }, get on() { return on; },
      frame(kit, dt, aim) {
        const K = keys(aim, kit), k = press(aim), p = me.position; told -= dt; thud = Math.max(0, thud - dt * 3);
        if (k.out) { rest(); toast('On your back again, by its rope.', 2); return false; }
        if (on) {
          if (k.hit && Math.abs(b.v) < 1.2) { b.v = SLED.push; run = 1; b.far = b.top = b.down = 0; b.y0 = b.y; sound.whoosh(); }
          if (k.alt && Math.abs(b.v) < 1.5) { on = false; over(); }
          const was = b.v; let e = null; for (let n = Math.ceil(dt / 0.017), i = 0; i < n; i++) { const q = stepSled(b, { steer: aim.x || 0, brake: clamp(-(aim.y || 0)) }, dt / n, LAND); if (q) e = q; }
          if (e === 'bump') { sound.bonk?.(); thud = 1; if (was > 3) { said = 'Oof'; told = 2; } } if (e === 'land' && b.hit > 1.5) { sound.rustle(); thud = Math.min(1, b.hit / 5); }
          if (run && Math.abs(b.v) < 0.05 && b.far > 2) over();
          sound.hull?.(b.air ? 0 : b.v * 0.35);
          const s = Math.sin(b.h), c = Math.cos(b.h), e2 = 0.5, up = b.air ? tilt : Math.atan2(H(b.x + s * e2, b.z + c * e2) - H(b.x - s * e2, b.z - c * e2), 2 * e2), lean = b.air ? roll * 0.98 : Math.atan2(H(b.x + c * 0.4, b.z - s * 0.4) - H(b.x - c * 0.4, b.z + s * 0.4), 0.8);
          tilt += (up - tilt) * Math.min(1, dt * 10); roll += (lean - (aim.x || 0) * 0.1 * Math.min(1, b.v / 5) - roll) * Math.min(1, dt * 8);
          sledG.position.set(b.x, b.y, b.z); sledG.rotation.set(-tilt, b.h, roll); p.set(b.x - s * 0.12, b.y - 0.02, b.z - c * 0.12); me.rotation.y = b.h;
          Object.assign(meDo, { sit: true, sitK: 1, seatY: 0.23, moving: 0, speed: 0, air: 0, thud: 0, tipAt: 0.2, tip: -tilt - 0.12 * clamp(-(aim.y || 0)) - 0.06 * clamp(b.v / 8), what: null, left: null, feet: null, hands: [[-0.2, 0.42 + 0.03 * thud, 0.5], [0.2, 0.42 + 0.03 * thud, 0.5]] });
          if (!b.air && !LAND.rough(b.x, b.z)) [-1, 1].forEach((e, i) => { const x = b.x + c * e * 0.2 - s * 0.5, z = b.z - s * e * 0.2 - c * 0.5; G[i].line(x, H(x, z) + 0.025, z, 0.07); }); else G.forEach(g => g.lift());
          rope.visible = false; cam += turn(b.h - cam) * Math.min(1, dt * 3.2);
        } else {
          // Up the hill with it: you walk, it follows on its rope.
          const x = aim.x || 0, y = aim.y || 0, l = Math.min(1, Math.hypot(x, y)); let v = 0;
          if (l > 0.12) { const s = Math.sin(cam), c = Math.cos(cam), dx = (s * y - c * x) / Math.max(1e-3, Math.hypot(x, y)), dz = (c * y + s * x) / Math.max(1e-3, Math.hypot(x, y)); v = SLED.pull * l; const nx = p.x + dx * v * dt, nz = p.z + dz * v * dt; if (!LAND.blocked(nx, nz)) { p.x = nx; p.z = nz; } else v = 0; me.rotation.y += turn(Math.atan2(dx, dz) - me.rotation.y) * Math.min(1, dt * 9); cam += turn(me.rotation.y - cam) * Math.min(1, dt * 1.4 * (y > -0.3 ? 1 : 0)); }
          p.y = H(p.x, p.z); walk += v * dt * 2.1; Object.assign(meDo, { sit: false, sitK: undefined, seatY: undefined, moving: clamp(v / 1.6), speed: v, step: (meDo.step || 0) + v * dt * 2.1, way: [0, 1], tipAt: 0, tip: 0.1 * clamp(v), hands: [null, [0.14, 0.95, -0.2]], feet: hasWinter(state, 'shoes') ? 'shoes' : null });
          if (Math.floor(walk / Math.PI) !== Math.floor((walk - v * dt * 2.1) / Math.PI)) sound.footstep?.('snow', false);
          const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 1; if (d > 1.7) { b.x += dx / d * (d - 1.7); b.z += dz / d * (d - 1.7); } if (v) b.h += turn(Math.atan2(dx, dz) - b.h) * Math.min(1, dt * 5); b.y = H(b.x, b.z);
          const s = Math.sin(b.h), c = Math.cos(b.h); tilt = Math.atan2(H(b.x + s * 0.5, b.z + c * 0.5) - H(b.x - s * 0.5, b.z - c * 0.5), 1); sledG.position.set(b.x, b.y, b.z); sledG.rotation.set(-tilt, b.h, 0);
          me.updateMatrixWorld(); const h = me.localToWorld(V(0.14, 0.95, -0.2)), a = rope.geometry.attributes.position; for (const [i, e] of [[0, -1], [2, 1]]) a.setXYZ(i, b.x + s * 0.6 + c * 0.2 * e, b.y + 0.27, b.z + c * 0.6 - s * 0.2 * e); a.setXYZ(1, h.x, h.y, h.z); a.needsUpdate = true; rope.visible = true; G.forEach(g => g.lift());
          if (k.hit) { on = true; b = newSled(p.x, p.z, me.rotation.y, p.y); b.v = SLED.push; run = 1; sound.whoosh(); }
        }
        const x = p.x, z = p.z, s = Math.sin(cam), c = Math.cos(cam), back = on ? 4.6 + 0.12 * b.v : 5;
        if (snowAt(x, z) < 0.05 && !(told > 0)) said = 'Hardly any snow here'; else if (told <= 0) said = on && Math.abs(b.v) > 0.3 ? `${US.mph(Math.abs(b.v))} mph` : '';
        kit.say(`${said ? `${said}\n` : ''}${on ? Math.abs(b.v) > 1.2 ? 'Lean to steer, back to brake' : `${K.x} pushes off · ${K.y} gets up and pulls it` : `${K.go} to walk · ${K.x} runs and jumps on`} · ${K.b} puts it away`);
        kit.follow(x - s * back, p.y + 2.2, z - c * back, V(x + s * 4, p.y + 0.6 + 2.6 * Math.sin(on ? tilt : 0), z + c * 4), dt);
        return true;
      },
    };
  }

  // ---- The skates ----
  function skates(kit) {
    const { me, meDo } = kit, press = buttons(), ice = (x, z) => world.surfaceAt(x, z) === 'ice' && !world.blocked(x, z); kit.fromHere(true);
    // Onto it: from the bank, the nearest ice there is.
    let at = null; const p0 = me.position; for (let r = 0; r <= 14 && !at; r += 0.75) for (let a = 0; a < 16 && !at; a++) { const x = p0.x + Math.sin(a / 8 * Math.PI) * r, z = p0.z + Math.cos(a / 8 * Math.PI) * r; if (ice(x, z) && ice(x + Math.sin(a / 8 * Math.PI) * 0.8, z + Math.cos(a / 8 * Math.PI) * 0.8)) at = [x, z, r ? a / 8 * Math.PI : me.rotation.y]; }
    if (!at) { toast('They want ice: a pond or a lake that has frozen hard.', 3.5); return null; }
    const L = winter.line ??= [marks(scene, 1500, 0xf4fbff, 0.85), marks(scene, 1500, 0xf4fbff, 0.85)], b = newSkate(...at); let cam = at[2], said = '', told = 0, eights = 0, stroke = 0, spun = 0, stopped = false;
    const rest = () => { const e = b.hop; bare(meDo); L.forEach(l => l.lift()); me.position.set(b.x, H(b.x, b.z), b.z); if (e || eights) save(); };
    return {
      name: 'skates', stop: rest, b, marks: L,
      frame(kit, dt, aim) {
        const K = keys(aim, kit), k = press(aim), p = me.position; told -= dt;
        if (k.out) { rest(); toast('Unlaced. Your ankles are your own again.', 2.5); return false; }
        const s0 = Math.sin(cam), c0 = Math.cos(cam), x = aim.x || 0, y = aim.y || 0, stop = y < -0.55 && b.v > 1.4 && Math.cos(b.f - cam) > 0.3, want = { x: s0 * y - c0 * x, z: c0 * y + s0 * x, brake: stop, spin: k.use };
        if (k.hit && !b.hop) { b.hop = SKATE.hop; sound.whoosh(); L.forEach(l => l.lift()); }
        const was = Math.floor(b.beat), e = stepSkate(b, want, dt, ice);
        if (Math.floor(b.beat) !== was && b.v > 0.3 && !b.hop) { stroke = 1; b.foot = -b.foot; sound.skateCut(clamp(b.v / 6)); } stroke = Math.max(0, stroke - dt * 1.7);
        if (stop && !stopped) sound.skateCut(1); stopped = stop; if (e === 'land') sound.skateCut(1); if (e === 'edge' && b.v > 1) sound.rustle();
        if (e === 'eight') { eights++; said = eights > 1 ? `${eights} figure eights` : 'A figure eight'; told = 3; sound.go(); once('eight', 3, 'A figure eight, cut in the ice.'); }
        if (b.spun > 6.28) spun = Math.floor(b.spun / 6.283); else if (spun) { if (spun > 1) { said = `Round ${spun} times`; told = 2.5; } spun = 0; }
        const g = H(b.x, b.z), up = b.hop ? Math.sin(Math.PI * (1 - b.hop / SKATE.hop)) * 0.42 : 0; p.set(b.x, g + 0.05 + up, b.z); me.rotation.y = b.f;
        const bend = Math.sin(b.f) * b.vz - Math.cos(b.f) * b.vx, glide = clamp(b.v / 3), out = 0.34 * stroke, sway = b.foot * 0.12 * stroke;
        Object.assign(meDo, { moving: 0, speed: 0, air: 0, what: null, left: null, sit: false, feet: 'skates', tipAt: 0.05, tip: k.use ? 0 : stop ? -0.12 : 0.05 + 0.13 * glide, kick: k.use ? { s: 1, at: [0.12, 0.34, 0.1], w: 0.8 } : up ? { s: 1, at: [0.12, 0.3, -0.12], w: 0.8 } : stroke > 0.02 && b.v > 0.2 ? { s: b.foot, at: [b.foot * (0.12 + out), 0.09 + 0.1 * Math.sin(stroke * Math.PI), -0.12 - out], w: Math.min(1, stroke * 2.5) } : null,
          hands: k.use ? [[-0.1, 1.32, 0.24], [0.1, 1.28, 0.24]] : [[-0.42 - 0.1 * glide, 1.05 + sway, -0.05 + sway * 2], [0.42 + 0.1 * glide, 1.05 - sway, -0.05 - sway * 2]] });
        if (!b.hop && (b.v > 0.15 || k.use)) { const s = Math.sin(b.f), c = Math.cos(b.f), one = b.foot; L[0].line(b.x - c * one * 0.04, g + 0.02, b.z + s * one * 0.04, 0.022); if (stop) L[1].line(b.x + c * one * 0.04, g + 0.02, b.z - s * one * 0.04, 0.2); else L[1].lift(); }
        const way = b.v > 1.2 ? Math.atan2(b.vx, b.vz) : cam; if (Math.abs(aim.rx || 0) > 0.1) cam -= aim.rx * 2.2 * dt; else cam += turn(way - cam) * Math.min(1, dt * 0.55 * (y > -0.2 ? 1 : 0));
        if (told <= 0) said = b.v > 0.5 ? `${US.mph(b.v)} mph` : 'Push off, any way you like';
        kit.say(`${said}\n${K.go} to skate · ${K.x} hops · hold ${K.y} to spin · ${K.b} takes them off`);
        const s = Math.sin(cam), c = Math.cos(cam); kit.follow(b.x - s * 5.2, g + 3.1, b.z - c * 5.2, V(b.x + s * 1.6, g + 0.75, b.z + c * 1.6), dt);
        return true;
      },
    };
  }

  // ---- Every frame on foot, in snowshoes: prints behind you. step: the walker's own count of steps. ----
  let stepAt = 0;
  function tread(x, y, z, face, step, on) { if (!on) return; const n = Math.floor(step / Math.PI); if (n === stepAt) return; stepAt = n; const e = n % 2 ? 1 : -1, M = winter.prints ??= marks(scene, 260, 0x9fb4c9, 0.55); M.print(x + Math.cos(face) * e * 0.14, y + 0.03, z - Math.sin(face) * e * 0.14, face, 0.12, 0.3); }
  // What was left behind goes when you are far from it.
  const world$ = (x, z) => { for (const m of winter.groove ?? []) if (m.n) { m.away(x, z, 260); if (m.last && snowAt(m.last[0], m.last[2]) < 0.05) m.clear(); } for (const m of winter.line ?? []) if (m.n) { m.away(x, z, 260); if (m.last && world.surfaceAt(m.last[0], m.last[2]) !== 'ice') m.clear(); } if (winter.prints?.n && snowAt(x, z) < 0.05) winter.prints.clear(); };
  return { sled, skates, tread, world: world$, marks: winter };
}
