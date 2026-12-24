// Chapter seven's two small jobs, for whoever stops by: a name with no face in Ida's book, and a bag nobody has claimed at the station. Neither has a marker till
// you say yes, there is one at a time, and each ends sitting down (docs/second.md, "Small jobs"). They live in the players' day (ch7days.js), which gives them
// its free play and, when one is over, a held moment of its own: J.scene.
import * as THREE from 'three';
import { statue, put, pin, BONE } from './statues.js';
import { mine } from './ch7kit.js';
import { MADE, PLAYERS } from './cast.js';
import { GUESTS } from './ch7town.js';
import { solid, dice, B, C } from './props.js';
import { note, noted } from './save.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// A page of Ida's book: everybody who has stood still, in pen, as they were, and what was hung on them. The last is yours. k: how much of the last there is.
function page() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = 900, H = c.height = 1160, map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const who = [['Guest 4', 'waving', 0], ['hedge', 'had a sandwich', 1], ['Guest 9', 'crouching', 2], ['kenlord9000', 'halfway', 3], ['onTime_44', 'checking', 4], ['Guest 12', 'found them', 5], ['quiet_please', 'shrugging', 6], ['', '', 7]];
  const line = (r, pts) => { x.beginPath(); pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + (r() - 0.5) * 3, b + (r() - 0.5) * 3)); x.stroke(); };
  const head = (r, a, b, i) => {
    x.beginPath(); for (let t = 0; t <= 6.6; t += 0.3) x[t ? 'lineTo' : 'moveTo'](a + (44 + 2 * r()) * Math.cos(t), b + (52 + 2 * r()) * Math.sin(t)); x.stroke(); x.beginPath(); x.arc(a - 15, b - 2, 4, 0, 7); x.arc(a + 17, b - 2, 4, 0, 7); x.fill(); line(r, [[a - 12, b + 24], [a, b + 26 + (i % 3) * 2], [a + 13, b + 23]]);
    line(r, [[a - 18, b + 52], [a - 22, b + 66], [a - 70, b + 88], [a - 78, b + 112]]); line(r, [[a + 18, b + 52], [a + 22, b + 66], [a + 70, b + 88], [a + 78, b + 112]]);
    if (i === 0) line(r, [[a - 34, b - 34], [a, b - 58], [a + 36, b - 34]]); if (i === 1) { line(r, [[a - 68, b - 28], [a + 68, b - 28]]); line(r, [[a - 40, b - 30], [a - 28, b - 66], [a + 28, b - 66], [a + 40, b - 30]]); } if (i === 2) { line(r, [[a - 42, b - 20], [a - 58, b + 66]]); line(r, [[a + 42, b - 20], [a + 58, b + 66]]); }
    if (i === 3) { line(r, [[a - 46, b - 22], [a + 46, b - 22]]); line(r, [[a - 42, b - 24], [a - 20, b - 62], [a + 20, b - 62], [a + 42, b - 24]]); x.beginPath(); x.arc(a, b - 74, 12, 0, 7); x.stroke(); } if (i === 4) line(r, [[a - 16, b + 14], [a, b + 9], [a + 17, b + 14]]); if (i === 5) { line(r, [[a - 60, b + 74], [a - 24, b + 112]]); line(r, [[a + 60, b + 74], [a + 24, b + 112]]); }
    if (i === 6) { for (let j = 0; j < 14; j++) { x.beginPath(); x.arc(a + 50 * Math.cos(3.3 + j * 0.2), b - 8 + 56 * Math.sin(3.3 + j * 0.2), 9, 0, 7); x.stroke(); } x.strokeRect(a - 30, b - 13, 26, 20); x.strokeRect(a + 5, b - 13, 26, 20); }
    if (i === 7) { line(r, [[a - 60, b - 40], [a + 60, b - 40], [a + 56, b - 52], [a - 56, b - 52], [a - 60, b - 40]]); line(r, [[a - 40, b - 52], [a - 9, b - 158], [a + 9, b - 158], [a + 40, b - 52]]); line(r, [[a - 30, b - 86], [a + 30, b - 86]]); line(r, [[a - 21, b - 116], [a + 21, b - 116]]); line(r, [[a - 30, b + 58], [a, b + 72], [a + 30, b + 58], [a + 24, b + 76], [a - 24, b + 76], [a - 30, b + 58]]); }
  };
  return { map, draw(k) {
    x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, W, H); x.strokeStyle = '#d9cdb0'; x.lineWidth = 2; for (let i = 1; i < 14; i++) { x.beginPath(); x.moveTo(40, i * 82); x.lineTo(W - 40, i * 82); x.stroke(); }
    who.forEach(([n, how], i) => { const a = 200 + (i % 2) * 460, b = 130 + Math.floor(i / 2) * 285 + (i > 5 ? 20 : 0); x.save(); x.strokeStyle = x.fillStyle = '#2b3350'; x.lineWidth = 4.5; x.lineCap = x.lineJoin = 'round'; if (i === 7) { x.beginPath(); x.rect(a - 200, b - 180, 400, 330 * k); x.clip(); } head(dice(11 + i), a, b, i); x.font = 'italic 34px Georgia, serif'; x.textAlign = 'center'; x.fillText(n, a, b + 146); x.globalAlpha = 0.6; x.font = 'italic 25px Georgia, serif'; x.fillText(how, a, b + 176); x.restore(); });
    map.needsUpdate = true;
  } };
}
const BAG = () => solid([[C(0.15, 0.15, 0.46, 14).rotateZ(Math.PI / 2).scale(1, 0.92, 1), 0x6e4a2c, 0, 0.14, 0], ...[-1, 1].map(s => [C(0.153, 0.153, 0.02, 14).rotateZ(Math.PI / 2).scale(1, 0.92, 1), 0x4a3120, s * 0.13, 0.14, 0]), [B(0.4, 0.012, 0.02), 0x3a2a1c, 0, 0.279, 0], [new THREE.TorusGeometry(0.09, 0.011, 6, 14, Math.PI), 0x4a3120, 0, 0.26, 0.03], [new THREE.TorusGeometry(0.09, 0.011, 6, 14, Math.PI), 0x4a3120, 0, 0.26, -0.03], [B(0.07, 0.002, 0.045), 0xefe6d0, 0.12, 0.2, 0.145, 1.1, 0, 0.2]]);

export function jobs(D, { A, G }) {
  const { S, off, sound, ground } = D, J = { scene: null }, cloth = () => { for (let i = 0; i < 3; i++) sound.tone({ type: 'triangle', freq: 150 - 20 * i, at: i * 0.13, len: 0.12, vol: 0.035, noise: 1 }); };
  const stands = (who, q, face, more) => { const F = D.folk(who, q.x, q.z, face, { rest: 0, ...more }); let near = 0; S.par((function* () { for (;;) { yield; const y = D.me(), d = Math.hypot(y.x - F.want.x, y.z - F.want.z); if (F.own) continue; if (d < 9) { near = 1; F.want.face = D.toward(F.want.x, F.want.z, y.x, y.z); F.see(V(y.x, y.y + 1.5, y.z)); } else if (near) { near = 0; F.want.face = face; F.see(null); } } })()); return F; };
  // Asked, and yes: what they say, then whatever is to be done. Two at once is one too many.
  const asks = (F, what, first, go) => { const un = D.offer(() => (G.busy ? null : F.want), what, () => { un(); S.par((function* () { yield* D.talk(F, first); yield* go(); })()); }, 4.5); };
  const lines = function* (F, l) { yield* D.talk(F, l); };

  // ---- The name with no face ----
  if (noted('ida') !== true) {      // true once this is done; before it, the note is what ch7.js's `three` wrote, that she has the first three in her book
    const L = A.light, h = off(L, 2.4, -1.6), ida = stands(MADE.ida, h, L.face); pin(ida, BONE.handL, solid([[B(0.17, 0.03, 0.24), 0x2f4f6f, 0, 0, 0], [B(0.155, 0.022, 0.23), 0xf4efe2, 0.004, 0.006, 0]]), [0, -0.03, 0.09], [0.5, 0, 0]); ida.want.hands = [null, [0.1, 1.08, 0.3]];
    asks(ida, 'talk to Ida', ['I have a name here with no face.', 'I wrote down the coat, and not who was in it.', 'They’ll be in Lantern Wood. They haven’t moved.'], function* () {
      const at = off(A.lanterns, 15, 5.5), F = statue(D, GUESTS[2], at.x, at.z, A.lanterns.face + 2.4, { pose: 'crouch' }); void at; cloth(); G.job('Find who is standing still in Lantern Wood', at); yield* D.taken(at, 'give them their coat back', 5);
      cloth(); put(F, 'coat', { color: 0x35506b }); F.fresh = true; F.step(0.01); yield* S.wait(1.6); G.job('Tell Ida it is Guest 12', ida.want); yield* D.taken(() => ida.want, 'tell Ida', 4.5); G.job(null); note('ida'); J.scene = () => book(L, ida);
    });
  }
  function* book(L, ida) {
    S.dark = 1; ida.own = true; ida.g.visible = false; const q = off(L, 4.2, -2.2), f = L.face, g = q.y, r = off(L, 4.2, -1.35), I = D.folk(MADE.ida, q.x, q.z, f, { sit: 0.95, seat: 0.45 }), me = D.folk({ ...mine(D), name: null }, r.x, r.z, f, { sit: 0.95, seat: 0.45 }), seat = off(L, 4.02, -1.78), plank = S.add(solid([[B(2, 0.06, 0.38), 0x8a6a48, 0, 0.42, 0], [B(0.08, 0.4, 0.3), 0x6b4c33, -0.8, 0.2, 0], [B(0.08, 0.4, 0.3), 0x6b4c33, 0.8, 0.2, 0]])); plank.position.copy(seat); plank.rotation.y = f; D.place(off(L, 9, 6).x, off(L, 9, 6).z, f); D.show('stand');
    const p = page(), s = Math.sin(f), c = Math.cos(f), lap = V(q.x + s * 0.4, g + 0.72, q.z + c * 0.4), open = new THREE.Group(), leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.27), new THREE.MeshLambertMaterial({ map: p.map })), blank = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.27), new THREE.MeshLambertMaterial({ color: 0xf4ecd8 }));
    leaf.position.set(0.107, 0.003, 0); blank.position.set(-0.107, 0.003, 0); for (const m of [leaf, blank]) m.rotation.x = -Math.PI / 2; const cover = solid([[B(0.45, 0.012, 0.29), 0x2f4f6f, 0, -0.006, 0]]); open.add(leaf, blank, cover); S.add(open).position.copy(lap); open.rotation.set(0, f + Math.PI, 0, 'YXZ'); open.rotation.x = 0.28; I.want.hands = [[-0.17, 0.72, 0.36], [0.2, 0.7, 0.36]]; I.see(lap); me.see(lap); p.draw(0);
    const e = off(L, 4.12, -1.8).setY(g + 1.4); S.wide(true); S.par(S.fade(0, 1.2)); yield* S.shot([off(L, 6.9, -0.9, 1.3), off(L, 4.2, -1.8, 0.95), 42], [off(L, 6.6, -1.0, 1.25), off(L, 4.2, -1.8, 0.95), 42], 3.4); S.look(e, lap, 30);
    // She draws the last of it while you watch.
    for (let t = 0, w = 0; t < 4.5;) { const dt = yield; t += dt; p.draw(Math.min(1, t / 3.6)); I.want.hands = [[-0.1 + 0.02 * Math.sin(t * 9), 0.76, 0.42 + 0.02 * Math.cos(t * 7)], [0.2, 0.7, 0.36]]; if ((w -= dt) < 0 && t < 3.6) { w = 0.19; sound.tone({ type: 'triangle', freq: 1700, len: 0.07, vol: 0.008, noise: 1 }); } }
    I.want.hands = [[-0.17, 0.72, 0.36], [0.2, 0.7, 0.36]]; yield* S.wait(1.6); S.look(off(L, 6.4, -1.1, 1.2), off(L, 4.2, -1.8, 0.98), 38); I.see(me.at().setY(g + 1.2)); yield* S.wait(0.6); yield* S.line('You hold still very well.', 2.4); me.see(I.at().setY(g + 1.15)); yield* S.wait(1.6); yield* S.fade(1, 1); S.wide(false); for (const F of [I, me]) F.g.visible = false; for (const o of [open, plank]) o.removeFromParent(); ida.g.visible = true; ida.own = false;
  }

  // ---- The bag nobody has claimed ----
  if (!noted('bag')) {
    const T = A.station, h = off(T, 3, -2.2), clerk = stands(MADE.clerk, h, T.face), bag = S.add(BAG()); bag.position.copy(off(T, 3.2, -1.5)); bag.rotation.y = T.face + 0.3;
    asks(clerk, 'talk to the clerk', ['This one has been here since before the station.', 'Somebody must be missing it. Would you ask?'], function* () {
      cloth(); bag.visible = false; const pell = stands(MADE.pell, off(A.mill, 3, 2), A.mill.face), cap = stands(MADE.captain, off(A.quay, -3.4, -5.5), A.quay.face), left = [[pell, 'ask Pell', ['Not mine. Mine’s heavier than that.']], [cap, 'ask the Captain', ['Not mine. Mine’s lighter than that.']]];
      while (left.length) { const y = D.me(); left.sort((a, b) => Math.hypot(a[0].want.x - y.x, a[0].want.z - y.z) - Math.hypot(b[0].want.x - y.x, b[0].want.z - y.z)); const [F, w, l] = left.shift(); G.job('Ask whose bag it is', F.want, `${1 - left.length} of 2`); yield* D.taken(() => F.want, w, 4.5); yield* lines(F, l); }
      const b = A.bench, q = off(b, 1.6, 1.4), murph = stands(MADE.murph, q, b.face); G.job('Murph is by the bench', murph.want); yield* D.taken(() => murph.want, 'ask Murph', 4.5); yield* lines(murph, ['Oh, there it is.']); G.job(null); note('bag'); J.scene = () => bench(b, murph);
    });
  }
  function* bench(b, murph) {
    S.dark = 1; murph.own = true; murph.g.visible = false; const f = b.face, a = off(b, 1.4, 0.75), c = off(b, 1.4, -0.75), M = D.folk(MADE.murph, a.x, a.z, f, { sit: 0.95, seat: 0.47 }), me = D.folk({ ...mine(D), name: null }, c.x, c.z, f, { sit: 0.95, seat: 0.45 }), seat = S.add(solid([[B(2.3, 0.05, 0.42), 0x9b6b3d, 0, 0.42, 0], [B(2.3, 0.16, 0.04), 0x9b6b3d, 0, 0.72, -0.24, -0.12, 0, 0], ...[-0.95, 0.95].flatMap(x => [[B(0.06, 0.42, 0.36), 0x3a3f42, x, 0.2, 0], [B(0.05, 0.45, 0.05), 0x3a3f42, x, 0.62, -0.23, -0.12, 0, 0]])])), bag = S.add(BAG());
    const s0 = off(b, 1.22, 0); seat.position.copy(s0); seat.rotation.y = f; bag.position.copy(off(b, 1.3, 0)).y = s0.y + 0.445; bag.rotation.y = f; const flap = new THREE.Group(); flap.add(solid([[B(0.38, 0.012, 0.13), 0x7d5633, 0, 0, 0.065]])); bag.add(flap); flap.position.set(0, 0.284, -0.06);
    const eye = [off(b, 5.4, -1.1, 1.35), off(b, 1.3, 0.05, 0.92), 40], in1 = [off(b, 4.7, -0.7, 1.25), off(b, 1.3, 0.1, 0.95), 38]; D.place(off(b, 6, 7).x, off(b, 6, 7).z, f); D.show('stand'); me.see(off(b, 30, 4, 3)); M.see(bag.position.clone()); S.wide(true); S.par(S.fade(0, 1.2)); S.par(S.shot(eye, in1, 9)); yield* S.wait(1.6);
    // He looks for some time.
    M.want.hands = [[-0.42, 0.78, 0.3], null]; yield* S.wait(0.7); sound.tone({ type: 'triangle', freq: 900, to: 1500, len: 0.22, vol: 0.03, noise: 0.6 }); for (let t = 0; t < 0.5;) { t += yield; flap.rotation.x = -1.7 * Math.min(1, t / 0.5); } M.want.look = [bag.position.x, bag.position.y + 0.1, bag.position.z]; yield* S.wait(1); me.see(bag.position.clone()); yield* S.wait(2.6);
    for (let t = 0; t < 0.35;) { t += yield; flap.rotation.x = -1.7 * (1 - Math.min(1, t / 0.35)); } cloth(); M.want.hands = null; me.see(M.at().setY(s0.y + 1.3)); yield* S.wait(0.8); yield* S.line('All there.', 1.8); M.see(off(b, 30, -4, 3)); yield* S.wait(1.4); me.see(off(b, 30, 4, 3)); yield* S.wait(2.6); yield* S.fade(1, 1); S.wide(false); for (const F of [M, me, murph]) F.g.visible = false; murph.step = () => {}; seat.removeFromParent(); bag.removeFromParent();
  }
  return J;
}
