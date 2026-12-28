// What people do at the places on their round (routinebook.js), drawn: how the body goes and what they have in their hands. Looks only.
//
// before(me, act, t, want, o) lays the act over what live() is about to be given (peopleMesh.js); after(me, dt) puts what they hold where their hands came to. t: seconds they have
// been at it. o: { busy: talking with you or watching you come, so the hands are down; seed; arms: which hands are free (a shopkeeper has one, the other is through a tyre) }.
// Each thing held is one mesh, made the first time it is wanted and shared by nobody.
import * as THREE from 'three';
import { act as gesture, doing } from './peopleMesh.js';
import { solid, B, C } from './second/solid.js';
import { sip } from './sesh.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), q = new THREE.Quaternion(), d = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0);
const wood = 0xa8794a, iron = 0x4a4f55;
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// Every one with its handle's foot at the origin and the handle up +y, or, held in one hand, the hand at the origin.
const MAKE = {
  broom: () => solid([[C(0.013, 0.013, 1.25, 6), wood, 0, 0.8, 0], [C(0.03, 0.05, 0.1, 6), 0x7a4a2a, 0, 0.24, 0], [B(0.3, 0.22, 0.06), 0xd8b45a, 0, 0.11, 0]], false),
  mcleod: () => solid([[C(0.016, 0.016, 1.3, 6), wood, 0, 0.68, 0], [B(0.24, 0.02, 0.2), iron, 0, 0.02, 0], ...[-0.1, -0.05, 0, 0.05, 0.1].map(x => [B(0.014, 0.09, 0.014), iron, x, -0.02, -0.1])], false),
  can: () => solid([[C(0.09, 0.1, 0.2, 10), 0x4d8a6a, 0, -0.19, 0], [C(0.012, 0.018, 0.3, 6), 0x4d8a6a, 0, -0.17, 0.2, 0.9], [C(0.04, 0.02, 0.03, 8), 0x3b6b52, 0, -0.07, 0.325, 0.9], [B(0.02, 0.02, 0.16), 0x3b6b52, 0, 0, 0]], false),
  bag: () => solid([[C(0.07, 0.085, 0.17, 8), 0xcbb387, 0, -0.03, 0.05], [C(0.075, 0.07, 0.03, 8), 0xb89c6c, 0, 0.065, 0.05]], false),
  book: () => solid([[B(0.13, 0.19, 0.008), 0x8c2f2a, -0.066, 0, 0, 0, 0.25], [B(0.13, 0.19, 0.008), 0x8c2f2a, 0.066, 0, 0, 0, -0.25], [B(0.12, 0.175, 0.012), 0xf4ecd8, -0.064, 0, 0.01, 0, 0.25], [B(0.12, 0.175, 0.012), 0xf4ecd8, 0.064, 0, 0.01, 0, -0.25]], false),
  pad: () => solid([[B(0.13, 0.18, 0.014), 0x33424f, 0, 0, 0], [B(0.115, 0.165, 0.004), 0xf6f1e2, 0, 0, 0.009]], false),
  glasses: () => solid([[C(0.026, 0.034, 0.13, 8), 0x23282c, -0.035, 0, 0.03, 1.571], [C(0.026, 0.034, 0.13, 8), 0x23282c, 0.035, 0, 0.03, 1.571], [B(0.05, 0.02, 0.05), 0x23282c, 0, 0.005, 0.01]], false),
  camera: () => solid([[B(0.14, 0.085, 0.045), 0x2b2b2e, 0, 0, 0], [C(0.034, 0.034, 0.06, 10), 0x17181a, 0, 0, 0.045, 1.571], [B(0.14, 0.025, 0.046), 0xc9ccd0, 0, 0.045, 0]], false),
  rod: () => solid([[C(0.005, 0.013, 2.2, 5), 0x2a2a2a, 0, 1.1, 0], [C(0.017, 0.017, 0.28, 6), 0xb08a5a, 0, 0.12, 0]], false),
  brush: () => solid([[C(0.004, 0.006, 0.2, 5), 0xc28a4a, 0, 0, 0.08, 1.571], [C(0.009, 0.004, 0.035, 5), 0x3b5d8a, 0, 0, 0.19, 1.571]], false),
  palette: () => solid([[C(0.13, 0.13, 0.008, 14), 0xb98a55, 0, 0.01, 0.06], ...[[0xd2493a, 0.06, 0.1], [0xe8b53c, 0.0, 0.15], [0x3f7fae, -0.07, 0.11], [0x5a8a4a, 0.08, 0.03], [0xf4f0e4, -0.06, 0.02]].map(([c, x, z]) => [C(0.018, 0.02, 0.012, 7), c, x, 0.02, z])], false),
  stone: () => solid([[new THREE.SphereGeometry(0.03, 6, 4).scale(1.3, 0.5, 1), 0x8a8c8e]], false),
  easel: () => solid([[C(0.014, 0.014, 1.62, 5), wood, -0.24, 0.79, 0, 0.12, 0, -0.16], [C(0.014, 0.014, 1.62, 5), wood, 0.24, 0.79, 0, 0.12, 0, 0.16], [C(0.014, 0.014, 1.5, 5), wood, 0, 0.72, 0.36, -0.4], [B(0.5, 0.03, 0.06), wood, 0, 0.88, -0.03], [B(0.56, 0.42, 0.02), 0xf7f2e6, 0, 1.11, -0.02, 0.12]]),
  folded: () => solid([[C(0.016, 0.016, 1.1, 5), wood, -0.03, 0, 0, 1.571], [C(0.016, 0.016, 1.1, 5), wood, 0.03, 0, 0, 1.571], [B(0.025, 0.42, 0.56), 0xf7f2e6, 0.02, 0, 0]], false),
};
// A picture coming along: bits of it are there from one hour to the next. Hills, sky, sun, water, whatever it is of. On the side of the canvas toward the painter (-z).
function picture(seed) {
  const g = new THREE.Group(), r = n => Math.abs(Math.sin(seed * 12.9 + n * 78.2) * 437.58) % 1, put = (w, h, c, x, y, z) => g.add(solid([[B(w, h, 0.004), c, x, y, -z]], false));
  put(0.52, 0.2, [0xf2b27a, 0x9cc6de, 0xe9a08c][Math.floor(r(1) * 3)], 0, 0.09, 0.004); put(0.09, 0.09, 0xfbe7a2, (r(2) - 0.5) * 0.36, 0.11, 0.006);
  put(0.52, 0.12, 0x6f8fa0, 0, -0.03, 0.007); put(0.3, 0.1, 0x55745a, -0.11, -0.05, 0.009); put(0.28, 0.13, 0x3f5f49, 0.12, -0.075, 0.011); put(0.52, 0.09, 0x4f86a6, 0, -0.155, 0.013); put(0.02, 0.09, 0xd2493a, (r(3) - 0.5) * 0.3, -0.12, 0.016);
  g.position.set(0, 1.11, -0.032); g.rotation.x = 0.12;
  return g;
}
const HOLDS = { sweep: 'broom', dig: 'mcleod', water: 'can', feed: 'bag', read: 'book', write: 'pad', birds: 'glasses', photo: 'camera', fish: 'rod', paint: 'brush' };
export const ACTS = ['look', 'sit', 'coffee', 'sweep', 'dig', 'paint', 'read', 'write', 'birds', 'stretch', 'taichi', 'dance', 'water', 'feed', 'fish', 'listen', 'photo', 'pick', 'skim', 'wave', 'nap', 'cheer'];

const hand = (me, name) => { const H = me.userData.has ??= {}; if (!H[name]) { H[name] = MAKE[name](); me.add(H[name]); } return H[name]; };
// A handle from low to high, in the figure's own space.
const lean = (o, lo, hi) => { o.position.copy(lo); o.quaternion.copy(q.setFromUnitVectors(UP, d.copy(hi).sub(lo).normalize())); };
const HANDLE = { sweep: 1, dig: 1 };

export function before(me, act, t, want, { busy = false, seed = 0, tyre = false } = {}) {
  const D = me.userData.does = { act, t, busy, tyre, hands: null, a: 0 }, sits = act === 'sit' || act === 'nap' || act === 'read', way = ['knees', 'cross', 'side'][seed % 3];
  if (tyre && !['coffee', 'look', 'wave'].includes(act)) return want;                 // an arm through a tyre
  if (sits) want.sit = act === 'nap' ? 'out' : act === 'read' ? 'cross' : way;
  if (act === 'coffee' || (act === 'sit' && seed % 4 === 1)) {                        // a cup, all the time they're at it; another when it is gone
    const c = me.userData.cup ??= { hold: 'coffee', id: 'stove', left: 1 };
    c.lift = busy ? 0 : sip(c, want.dt ?? 0.016); if (c.left <= 0.05) c.left = 1;
    want.sesh ??= c; want.lift ??= c.lift;
    return want;
  }
  const s = Math.sin, side = tyre ? [null, me.userData.arms?.[1]] : null, set = (r, l) => { want.hands = side ? [r, side[1]] : [r, l]; };
  if (busy) {                                                                         // the tool stood beside them, the rest held low
    if (HANDLE[act]) set([-0.3, 1.12, 0.16], null); else if (act === 'fish') set([-0.2, 1.0, 0.25], [-0.17, 1.1, 0.42]);
    else if (HOLDS[act] && !sits) set([-0.2, 0.98, 0.24], act === 'paint' ? [0.2, 1.0, 0.26] : null);
    return want;
  }
  const turn = (by, slow) => { want.face += by * s(t / slow); }, step = (x, z = 0) => { const c = Math.cos(want.face), k = s(want.face); want.x += c * x + k * z; want.z += -k * x + c * z; };
  if (act === 'sweep' || act === 'dig') {
    const dig = act === 'dig', u = (t * (dig ? 0.55 : 0.8)) % 1, rest = (t % 34) > 27;      // and a lean on the handle, every half minute
    if (!rest) step(0.55 * s(t / 7));
    D.rest = rest;
    if (rest) set([-0.06, 1.18, 0.34], [0.08, 1.24, 0.34]); else if (dig) { const lift = u < 0.4 ? ease(u / 0.4) : 1 - ease((u - 0.4) / 0.18), back = u > 0.58 ? ease((u - 0.58) / 0.42) : 0; D.a = [lift, back]; want.squat = 0.12 + 0.16 * (1 - lift); set([-0.1, 1.08 + 0.2 * lift, 0.24 - 0.06 * back], [0.1, 0.82 + 0.25 * lift, 0.5 - 0.16 * back]); }
    else { D.a = s(t * 2.5); set([-0.08 + 0.05 * D.a, 1.16, 0.26], [0.12 + 0.12 * D.a, 0.84, 0.36]); }
    if (!rest) want.look = null;
  } else if (act === 'paint') {
    D.back = ease(Math.min(((t % 26) - 19) / 1.2, (26 - (t % 26)) / 1.2));              // back a step to see, and forward again
    step(0, -0.55 * D.back);
    set(D.back > 0.5 ? [-0.2, 1.02, 0.26] : [-0.03 + 0.12 * s(t * 0.9), 1.2 + 0.1 * s(t * 1.7), 0.46 + 0.03 * s(t * 7)], [0.24, 1.04, 0.28]);
  } else if (act === 'read') { set([-0.12, 0.44, 0.34], [0.12, 0.44, 0.34]); if (t % 21 < 15) want.look = low(want, 0.7, 0.3); else want.look = null; }
  else if (act === 'write') { const up = t % 14 > 9; set(up ? [-0.1, 1.08, 0.3] : [-0.02 + 0.03 * s(t * 5), 1.17 + 0.015 * s(t * 9), 0.36], [0.08, 1.12, 0.33]); want.look = up ? null : low(want, 0.8, 0.95); }
  else if (act === 'birds') { const up = t % 15 < 10; turn(0.55, 6.5); if (up) { set([-0.07, 1.6, 0.17], [0.07, 1.6, 0.17]); want.look = null; } else set([-0.1, 1.2, 0.24], [0.1, 1.2, 0.24]); D.up = up; }
  else if (act === 'photo') { const u = t % 13; if (u > 6) step(0.8 * ease(Math.min((u - 6) / 2, (13 - u) / 2))); D.up = u < 5; want.squat = u < 5 && Math.floor(t / 13) % 2 ? 0.7 : 0; set(D.up ? [-0.09, 1.56 - 0.44 * (want.squat || 0), 0.22] : [-0.12, 1.2, 0.26], D.up ? [0.07, 1.55 - 0.44 * (want.squat || 0), 0.24] : null); }
  else if (act === 'fish') { set([-0.2, 1.0, 0.25], [-0.17, 1.1, 0.42]); D.a = t % 23 < 1.6 ? s((t % 23) / 1.6 * Math.PI) : 0; }
  else if (act === 'stretch') { const u = Math.floor(t / 5) % 4, k = ease(Math.min(t % 5, 5 - t % 5) / 1.2); if (u === 0) set([-0.12, 1.2 + 0.82 * k, 0.02], [0.12, 1.2 + 0.82 * k, 0.02]); else if (u === 1) { want.squat = 0.75 * k; set([-0.2, 1.3 - 0.35 * k, 0.5], [0.2, 1.3 - 0.35 * k, 0.5]); } else if (u === 2) { set([-0.7 * k - 0.15, 1.38, 0.05], [0.7 * k + 0.15, 1.38, 0.05]); want.face += 0.6 * s(t * 1.2) * k; } }
  else if (act === 'taichi') { const u = t * 0.42; want.squat = 0.24 + 0.1 * s(u); want.face += 0.5 * s(u / 2); set([-0.22 + 0.26 * s(u), 1.16 + 0.24 * Math.cos(u), 0.42 + 0.12 * s(u)], [0.22 + 0.26 * s(u + 0.6), 1.16 - 0.24 * Math.cos(u), 0.42 - 0.12 * s(u)]); want.look = null; }
  else if (act === 'dance') { want.beat = t * 1.75; want.dance = seed % 3; want.look = null; step(0.25 * s(t / 3)); want.face += 0.7 * s(t / 4.4); }
  else if (act === 'water') { step(0.7 * s(t / 6)); D.a = ease(Math.min(t % 9, 9 - t % 9)); set([-0.18, 1.0 + 0.05 * D.a, 0.42], null); want.look = low(want, 1, 0.2); }
  else if (act === 'feed') { const u = t % 2.6, k = u < 0.5 ? u / 0.5 : u < 0.8 ? 1 - (u - 0.5) / 0.3 : 0; set([-0.12 - 0.3 * k, 1.02 + 0.12 * k, 0.28 + 0.34 * k], [0.16, 1.05, 0.28]); turn(0.5, 5); want.look = low(want, 2, 0); }
  else if (act === 'listen') { if (t % 17 < 11) { set([-0.17, 1.6, 0.06], null); want.face += 0.12 * s(t / 3); } want.look = null; want.rest = 0; }
  else if (act === 'pick') { const u = t % 9, r = Math.floor(t / 9), f = r * 1.9 + seed; want.squat = ease(Math.min(u - 2, 8.6 - u)); step(0.7 * s(f) + (0.7 * s(f + 1.9) - 0.7 * s(f)) * ease(u - 8), 0.5 * Math.cos(f) + (0.5 * Math.cos(f + 1.9) - 0.5 * Math.cos(f)) * ease(u - 8)); want.look = low(want, 0.6, 0.1); }
  else if (act === 'skim') { const u = t % 8; D.a = u; if (u > 4.6 && u < 5.6) { const k = u < 5.2 ? ease((u - 4.6) / 0.6) : 1 - ease((u - 5.2) / 0.16); set([-0.2 - 0.38 * k + (u > 5.2 ? 0.3 * (1 - k) : 0), 1.0 - 0.1 * k, 0.2 - 0.38 * k + (u > 5.2 ? 0.4 * (1 - k) : 0)], null); want.face -= 0.5 * k; } want.look = u > 5.2 && u < 7.4 ? ahead(want, 12) : null; if (u > 6.9 && u < 7 && Math.floor(t / 8) % 3 === seed % 3) gesture(me, 'cheer'); }
  else if (act === 'look' && t % 24 > 15) { set([-0.09, 1.66, 0.17], null); want.look = null; turn(0.4, 5); }      // a hand over the eyes
  else if (act === 'look' && !tyre) want.rest = 1;
  else if (act === 'wave' && t % 9 < 0.1) gesture(me, 'wave');
  else if (act === 'cheer') { if (t % 8 < 0.1) gesture(me, 'cheer'); }
  // Something has pleased them. It does, every minute or so.
  if (!want.hands && !doing(me) && (t + seed * 7) % 47 < 0.06) gesture(me, 'laugh');
  D.hands = want.hands;
  return want;
}
const low = (w, r, y) => [w.x + Math.sin(w.face) * r, w.y + y, w.z + Math.cos(w.face) * r], ahead = (w, r) => [w.x + Math.sin(w.face) * r, w.y - 0.5, w.z + Math.cos(w.face) * r];

// What is held goes where the hands are. far: too far off to make out, so it is not drawn. spot: { x, y, z, face } where they stand, for what stands on the ground by itself.
export function after(me, far, scene = null, spot = null) {
  const D = me.userData.does, H = me.userData.has, on = D && !(D.tyre) && far < 45, want = on ? HOLDS[D.act] : null, life = me.userData.life, [r, l] = life.hands, k = life.k;
  if (H) for (const n in H) if (n !== want && !(D?.act === 'paint' && n === 'palette') && !(D?.act === 'skim' && n === 'stone')) H[n].visible = false;
  const E = me.userData.easel;
  if (E && !(on && D.act === 'paint')) E.visible = false;
  if (!on || !r) { me.userData.does = null; return; }
  if (D.act === 'skim') {
    const u = D.a - 5.24, n = u / 1.5, o = hand(me, 'stone');
    o.visible = far < 30 && n > 0 && n < 1;
    if (o.visible) { const z = 0.5 + 13 * n, hop = Math.abs(Math.sin(n * Math.PI * 4)) * 0.45 * (1 - n); o.position.set(0.1, (spot?.wet ?? 0) + (n < 0.12 ? 0.9 * (1 - n / 0.12) : 0) + hop + 0.03, z); }
    return;
  }
  if (!want) return;
  const o = hand(me, want); o.visible = true;
  if (HANDLE[D.act]) {
    if (D.busy) { a.set(r.x, 0.02, r.z + 0.05); b.set(r.x, 1.3, r.z); }
    else if (D.rest) { a.set(0, 0.02, 0.46); b.copy(r).lerp(l ?? r, 0.5); }
    else if (D.act === 'dig') { const [up, back] = D.a || [0, 0]; b.copy(r); a.copy(l ?? r).sub(r).setLength(1.24).add(r); a.y = Math.max(0.03 + 0.5 * up, a.y); a.z -= 0.22 * back; }
    else { b.copy(r); a.set(0.1 + 0.34 * D.a, 0.02, 0.72); }
    lean(o, a, b);
    return;
  }
  if (want === 'rod') { o.position.copy(r); o.rotation.set(D.busy ? 0.7 : 1.05 - 0.9 * D.a, 0, 0); return; }
  if (want === 'brush') {
    o.position.copy(r); o.rotation.set(0, 0, 0);
    if (l) { const p = hand(me, 'palette'); p.visible = true; p.position.copy(l); }
    if (scene && spot) {
      const e = E ?? (me.userData.easel = MAKE.easel()); if (!e.parent) scene.add(e);
      if (e.at !== spot.key) { e.at = spot.key; if (e.art) e.remove(e.art); e.add(e.art = picture(spot.x + spot.z)); }
      const s = Math.sin(spot.face), c = Math.cos(spot.face); e.visible = true; e.position.set(spot.x + s * 0.92 + c * 0.05, spot.ground(spot.x + s * 0.92, spot.z + c * 0.92), spot.z + c * 0.92 - s * 0.05); e.rotation.y = spot.face;
      e.art.children.forEach((m, i) => { m.visible = D.t > i * 22; });
    }
    return;
  }
  if (want === 'book' || want === 'glasses' || want === 'camera') { if (D.busy || !l || (want === 'camera' && !D.up)) o.position.set(r.x + 0.03, r.y + 0.02, r.z + 0.03); else o.position.copy(r).lerp(l, 0.5); o.rotation.set(want === 'book' ? -0.9 : 0, want === 'book' ? Math.PI : 0, 0); if (want === 'book') o.position.y += 0.05; return; }
  if (want === 'pad') { o.position.copy(D.busy || !l ? r : l); o.position.y += 0.05; o.rotation.set(-0.9, Math.PI, 0); return; }
  if (want === 'can') { o.position.copy(r); o.rotation.set(0.5 * (D.a || 0), 0, 0); return; }
  o.position.copy(D.act === 'feed' && l ? l : r);
}
// On the way somewhere with what they work with: the tool over the shoulder, the easel under the arm.
export function carrying(me, what, far, want) {
  const on = far < 45;
  if (want && on) want.hands = what === 'mcleod' ? [[-0.2, 1.2, 0.2], null] : [null, [0.24, 0.98, 0.08]];
  if (!want) {
    const H = me.userData.has; if (H) for (const n in H) if (n !== what) H[n].visible = false;
    if (me.userData.easel) me.userData.easel.visible = false;
    if (!on) { if (H?.[what]) H[what].visible = false; return; }
    const o = hand(me, what), [r, l] = me.userData.life.hands; o.visible = !!r && !!l; if (!r || !l) return;
    if (what === 'mcleod') { a.set(-0.17, 1.52, -0.75); b.copy(r).add(d.set(0, -0.1, 0.12)); lean(o, a, b); } else { o.position.copy(l); o.position.x += 0.06; o.rotation.set(0.12, 0, 0); }
  }
}
export function putDown(me) { const H = me.userData.has; if (H) for (const n in H) H[n].visible = false; if (me.userData.easel) me.userData.easel.visible = false; me.userData.does = null; }
