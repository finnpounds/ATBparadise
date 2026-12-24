// The tiny radio as seen and heard (radio.js is its programme, radiomusic.js its songs): small sets left playing on crates by a few doors, one that
// can be borrowed for the bars of your bike, and the attic it all comes from, with a lamp on. Only a map with a library that has an attic asks for it.
//
//   const radio = createRadio({ scene, world, town, state, say })
//   radio.frame(dt, w)         each frame. w: radio.js's see(), and { eye, you: {x, z}, bike, bikeMesh, night, sound, busy }
//   radio.on(true | 'dark' | false)   true: on the air. 'dark': the sets stand there and say nothing (a power cut). false: there is no such thing (real life)
//   radio.offered(x, z)        beside the box on the library steps: { words, go }
//
// All of them play the one programme, so there is one source, as loud as the nearest set. Nothing is made until a set is first heard: then a song is
// played into numbers by a worker, one at a time, and the last two are kept.
import * as THREE from 'three';
import { Kit, rgb, WOOD, IRON, MODES } from './homeMesh.js';
import { createStation, near, NAME } from './radio.js';
import { SR } from './radiomusic.js';

const LOUD = 0.33;                // a set you stand beside: about -41 dBFS measured at the usual volume, where riding on dirt is -55 (not heard by ear)
const ONBIKE = 0.19;              // and the one on the bars, about -46: it is with you all day
const FAR = 90;                   // metres past which a set is not drawn
// Where they stand: a building by its sign or its kind, then metres to the right of its middle and out from its front, facing out, turned a little, and how high its deck is where the land falls
// away under it.
const SPOTS = [
  ['The Second Cup', 3.3, 0.45, 0.25], ['Homespoke Bike Co-op', 3.4, 0.45, -0.2], ['Short Back & Sides', 3.4, 0.45, 0.2], ['station', -9.5, 0.6, 0.15],
  ['landing', 2.9, 0.6, -0.3], ['tophut', 5.2, 0.6, 0.2, 0.55], ['sunshack', -1.9, 0.6, 0.25], ['chandlery', 3.0, 0.6, 0.2],
];

// ---- The set: a wooden one the size of a loaf, a dial that glows, a coat hanger for an aerial ----
function set(k, body = 0xb5533c) {
  const cream = 0xeadfc6, dark = 0x2c2622;
  k.box(0.27, 0.155, 0.075, body, 0, 0.0875, 0); k.box(0.255, 0.14, 0.012, cream, 0, 0.0875, 0.0425, 'k');
  for (let i = 0; i < 6; i++) k.box(0.105, 0.007, 0.004, dark, -0.062, 0.045 + i * 0.0165, 0.05, 'k');           // the cloth over the speaker, as slots
  const from = k.P.length / 3; k.quad([0.012, 0.1, 0.0495], [0.116, 0.1, 0.0495], [0.116, 0.142, 0.0495], [0.012, 0.142, 0.0495], 0xf0c777);
  (k.lamps ??= []).push({ from, to: k.P.length / 3, weigh: Array(k.P.length / 3 - from).fill(0.9), at: k.where(0.062, 0.12, 0.2), dir: null, reach: 0.7, power: 0.35, color: MODES.lit, id: 'dial', on: 1 });
  k.box(0.003, 0.036, 0.002, 0xa03020, 0.082, 0.121, 0.051, 'k');
  for (const x of [0.035, 0.093]) k.rod([x, 0.062, 0.046], [x, 0.062, 0.062], 0.017, 0.015, 8, dark);
  for (const e of [-1, 1]) { k.box(0.014, 0.05, 0.03, IRON, e * 0.128, 0.185, 0, 'd'); k.box(0.03, 0.012, 0.05, dark, e * 0.1, 0.006, 0); }
  k.box(0.27, 0.016, 0.034, 0x6b4630, 0, 0.212, 0);
  k.bar([0.12, 0.165, -0.02], [0.2, 0.47, -0.05], 0.006, 0xb9bcbd); k.box(0.012, 0.012, 0.012, 0xb9bcbd, 0.2, 0.47, -0.05);
}
function crate(k, w = 0.46, h = 0.34, d = 0.34, slats = 3) {
  for (let i = 0; i < slats; i++) { const y = (i + 0.5) * h / slats, t = h / slats - 0.02; for (const e of [-1, 1]) { k.box(w, t, 0.018, rgb(0xb28a58, 0.86 + k.r() * 0.26), 0, y, e * (d / 2 - 0.009)); k.box(0.018, t, d - 0.04, rgb(0xb28a58, 0.8 + k.r() * 0.24), e * (w / 2 - 0.009), y, 0); } }
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.03, h, 0.03, WOOD, a * (w / 2 - 0.035), h / 2, b * (d / 2 - 0.035));
}
function onCrate(seed) {
  const k = new Kit(seed); crate(k); for (let i = 0; i < 4; i++) k.box(0.108, 0.016, 0.34, rgb(0xb28a58, 0.9 + k.r() * 0.2), -0.171 + i * 0.114, 0.348, 0);
  k.at(0.02, 0.356, 0.03, 0.16, () => set(k, [0xb5533c, 0x4f7a72, 0xc99a3e][seed % 3])); k.drift(0.44, 0.32, 0, 0.356, 0, 0.05);
  return k.build();
}
// The box on the library steps: open, three small ones left in it, and a card.
function lending() {
  const k = new Kit(5); crate(k, 0.62, 0.3, 0.4);
  k.box(0.56, 0.02, 0.34, 0x6a5236, 0, 0.09, 0);
  [[-0.17, 0xb5533c, 0.2], [0.02, 0x4f7a72, -0.1], [0.19, 0xc99a3e, 0.12]].forEach(([x, c, y]) => k.at(x, 0.1, -0.01, 1.35 + y, () => set(k, c), -0.12));
  k.bar([-0.33, 0, 0.16], [-0.33, 0.78, 0.13], 0.025, WOOD, true);
  k.at(-0.33, 0.7, 0.155, 0.12, () => { k.box(0.36, 0.22, 0.012, 0xf2ead6, 0, 0, 0); k.box(0.385, 0.245, 0.006, 0x4f6f5c, 0, 0, -0.008); }, -0.12);
  return k.build();
}
const card = () => {                                      // what is written on it, by hand
  const c = document.createElement('canvas'); c.width = 256; c.height = 156; const g = c.getContext('2d');
  g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 256, 156); g.fillStyle = '#3a4c40'; g.textAlign = 'center'; g.font = '600 46px Georgia, serif'; g.fillText('Radios', 128, 56); g.font = 'italic 25px Georgia, serif'; g.fillText('Take one.', 128, 96); g.fillText('Bring it back whenever.', 128, 130);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.213), new THREE.MeshLambertMaterial({ map: t })); m.position.set(-0.33, 0.701, 0.1635); m.rotation.set(-0.12, 0.12, 0, 'YXZ'); return m;
};
// The attic: a dormer let into the library's front slope, right of the pediment, a round-topped window with a lamp behind it, and an aerial that a
// person without much money put up. Metres in the library's own frame (publicMesh.js library).
function attic() {
  const k = new Kit(8), X = 5.35, Z = 3.0, y0 = 6.95, y1 = 8.05, W = 0.72, slate = 0x59646a, trim = 0xeee8d8;
  k.at(X, 0, Z, 0, () => {
    k.box(W * 2, y1 - y0 + 0.5, 2.6, 0xd9cfb8, 0, (y0 + y1) / 2 - 0.25, -1.3, 'dk');
    k.poly([[-W, y1, 0.001], [W, y1, 0.001], [0, y1 + 0.52, 0.001]], 0xd9cfb8);
    k.at(W, y1, -1.3, Math.PI / 2, () => k.slope(-1.42, 1.3, W, 0.52, 0.16, slate, { trim, step: 0.2, rakes: 'lr', thick: 0.07 }));
    k.at(-W, y1, -1.3, -Math.PI / 2, () => k.slope(-1.3, 1.42, W, 0.52, 0.16, slate, { trim, step: 0.2, rakes: 'lr', thick: 0.07 }));
    k.window('attic', 0, 7.5, 0.78, 0.86, { trim, over: 1, spill: 2.2, curtain: 0xc9774e, plant: true });
    k.box(0.5, 0.03, 0.2, trim, 0, 7.02, 0.12);
  });
  const M = [6.6, 7.6, 0.2], top = 11.6;                   // the mast stands on the roof behind it, held by three wires
  k.rod([M[0], M[1] - 0.6, M[2]], [M[0], top, M[2]], 0.035, 0.022, 5, 0x8d9294);
  for (const [y, w] of [[top - 0.35, 0.55], [top - 0.75, 0.75], [top - 1.15, 0.95]]) k.bar([M[0] - w, y, M[2]], [M[0] + w, y, M[2]], 0.02, 0x9aa0a2, true);
  for (const [x, y, z] of [[4.6, 7.6, 1.4], [7.6, 6.7, 1.6], [6.6, 7.0, -3.2]]) k.bar([M[0], top - 1.5, M[2]], [x, y, z], 0.01, 0x6f7678);
  k.bar([M[0], top - 0.2, M[2]], [X + 0.3, 8.1, Z - 0.6], 0.014, 0x2a2a2a);
  k.lamp(M[0], top + 0.07, M[2], { size: 0.09, tall: 0.1, reach: 1.2, power: 0.5, color: [1, 0.07, 0.03], hang: false, id: 'mast' });
  return k.build();
}

export function createRadio({ scene, world, town, state, say }) {
  const lib = town?.of('library')[0]; if (!lib) return null;
  const station = createStation(state), all = new THREE.Group(), sets = [];
  const put = (g, h, right, out, yaw = 0, up) => {
    const b = h.b, a = Math.atan2(b.face[0], b.face[1]), z = (Math.abs(b.face[0]) > 0.5 ? b.w : b.d) / 2 + out, c = Math.cos(a), s = Math.sin(a), x = b.x + right * c + z * s, zz = b.z - right * s + z * c;
    g.position.set(x, up ? h.g.position.y + up : world.height(x, zz), zz); g.rotation.y = a + yaw; all.add(g); g.updateMatrixWorld(true); return { g, x, z: zz };
  };
  SPOTS.forEach(([who, right, out, yaw, up], i) => { const h = [...town.houses.values()].find(q => q.b.sign === who || q.kind === who); if (h) sets.push(put(onCrate(i + 1), h, right, out, yaw, up)); });
  const box = put(lending(), lib, 6.1, 0.35, -0.12); box.g.add(card());
  const top = attic(), window_ = top.userData.windows[0], mast = top.userData.lamps.find(l => l.id === 'mast');
  top.position.copy(lib.g.position); top.rotation.copy(lib.g.rotation); top.updateMatrixWorld(true); all.add(top);
  scene.add(all);
  // The one on the bars, made when first borrowed.
  let small = null, held = null;
  const mount = mesh => {
    if (held === mesh) return; held = mesh; small ??= (() => { const k = new Kit(3); set(k, 0xb5533c); k.bar([0, -0.02, -0.03], [0, 0.03, -0.03], 0.02, IRON, true); const g = k.build({ cast: false }); g.scale.setScalar(0.54); return g; })();
    small.removeFromParent();
    const u = mesh?.userData, at = u?.L?.clamp; if (!u?.steer || !at) return;
    const c = new THREE.Vector3(...(Array.isArray(at) ? at : [at.x, at.y, at.z])).sub(u.steer.position); small.position.set(0, c.y + 0.022, c.z + 0.012); small.rotation.set(-0.35, Math.PI, 0, 'YXZ'); u.steer.add(small);   // its face to whoever is riding
    small.updateMatrixWorld(true);
  };

  // ---- Sound ----
  let ear = null, worker = null, src = null, asked = null, air = true, level = 0, t = 0, blink = -1, lit = null, shine = -1;
  const kept = new Map(), onAir = () => air === true;
  const wire = sound => {                                 // a small speaker in a small box: nothing low, nothing high, and a little nose
    const line = sound.line?.(); if (!line) return null; const { ctx, to } = line, lo = ctx.createBiquadFilter(), mid = ctx.createBiquadFilter(), gain = ctx.createGain(), pan = ctx.createStereoPanner();
    lo.type = 'highpass'; lo.frequency.value = 210; mid.type = 'peaking'; mid.frequency.value = 900; mid.Q.value = 0.8; mid.gain.value = 3.5; gain.gain.value = 0;
    lo.connect(mid).connect(gain).connect(pan).connect(to); return { ctx, in: lo, gain, pan };
  };
  const fetchSong = (id, done) => {
    if (kept.has(id)) return done(kept.get(id));
    worker ??= new Worker(new URL('./radiowork.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { const b = ear.ctx.createBuffer(1, data.x.length, SR); b.copyToChannel(data.x, 0); kept.set(data.id, b); while (kept.size > 3) kept.delete(kept.keys().next().value); if (asked?.id === data.id) { const a = asked; asked = null; a.done(b); } };
    asked = { id, done }; worker.postMessage(id);
  };
  const stop = (fade = 0.25) => { asked = null; if (!src) return; const s = src; src = null; try { s.g.gain.setTargetAtTime(0, ear.ctx.currentTime, fade / 3); s.stop(ear.ctx.currentTime + fade * 2); } catch { /* it had ended */ } };
  const start = (id, at = 0) => { if (!ear) return; stop(); const from = ear.ctx.currentTime; fetchSong(id, b => { const s = ear.ctx.createBufferSource(), g = ear.ctx.createGain(), off = at + ear.ctx.currentTime - from; s.buffer = b; s.g = g; s.connect(g).connect(ear.in); g.gain.setValueAtTime(0, ear.ctx.currentTime); g.gain.linearRampToValueAtTime(1, ear.ctx.currentTime + (at ? 0.8 : 0.03)); s.start(0, Math.min(off, b.duration - 0.05)); src = s; }); };

  const mode = () => state.settings?.radio ?? 'bike';
  const dark = () => { const on = onAir(); if (lit === on) return; lit = on; window_.set(on ? 'lit' : 'dark'); for (const s of [...sets, ...(small ? [{ g: small }] : [])]) { for (const l of s.g.userData.lamps) l.force = on ? undefined : 0; s.g.userData.apply(); } };
  function frame(dt, w) {
    if (air === false) return;
    t += dt; mount(state.radio?.borrowed && mode() === 'bike' ? w.bikeMesh : null); dark();
    let best = 0, from = null;
    const { eye, you } = w;
    for (const s of sets) {
      const d = Math.hypot(s.x - you.x, s.z - you.z); s.g.visible = Math.hypot(s.x - eye.x, s.z - eye.z) < FAR;
      const n = near(d) * LOUD; if (n > best) { best = n; from = s; }
    }
    box.g.visible = Math.hypot(box.x - eye.x, box.z - eye.z) < FAR;
    if (held && w.bike) { const n = near(Math.hypot(w.bike.x - you.x, w.bike.z - you.z)) * ONBIKE; if (n > best) { best = n; from = null; } }
    if (mode() === 'off' || !onAir()) best = 0;
    best *= Math.max(0, 1 - 2.5 * (w.duck ?? 0));          // nobody has a radio on at the pictures
    // The dials come up with the dark; the mast blinks slowly; the lamp in the attic is on whenever they are.
    const n = Math.round(Math.min(1, 0.35 + (w.night ?? 0)) * 16) / 16; if (n !== shine) { shine = n; for (const s of sets) s.g.userData.night(n); small?.userData.night(n); }
    const b = onAir() && Math.hypot(eye.x - top.position.x, eye.z - top.position.z) < 260 ? (t % 2.6 < 1.1 ? 1 : 0.12) : onAir() ? 0.6 : 0; if (b !== blink) { blink = b; mast.force = b; top.userData.apply(); }
    station.see(w, dt);
    if (best > 0.004 && !ear && w.sound) ear = wire(w.sound);
    const heard = best > 0.004 && !!ear, e = station.step(dt, heard, w.busy);
    if (e?.song) start(e.song, e.at); else if (e?.chime) start('chime'); else if (e?.say) say(NAME, e.say, e.secs); else if (e?.quiet) stop();
    if (!ear) return;
    level += (best - level) * (1 - Math.exp(-dt * 5)); ear.gain.gain.value = level;
    if (from && w.dir) { const dx = from.x - eye.x, dz = from.z - eye.z, d = Math.hypot(dx, dz) || 1; ear.pan.pan.value += (Math.max(-0.6, Math.min(0.6, (dx * -w.dir.z + dz * w.dir.x) / d * Math.min(1, d / 6))) - ear.pan.pan.value) * 0.1; } else ear.pan.pan.value *= 0.9;
  }
  return {
    frame, station, sets, box,
    on(yes = true) { air = yes; all.visible = yes !== false; if (yes === false) { lit = null; mount(null); } if (yes !== true) stop(0.05); },
    onAir,
    offered(x, z) {
      if (!onAir() || Math.hypot(x - box.x, z - box.z) > 2.2) return null;
      const has = !!state.radio?.borrowed;
      return { words: has ? 'put the radio back' : 'borrow a radio for the bike', go: () => { (state.radio ??= {}).borrowed = !has; if (!has && mode() !== 'bike') state.settings.radio = 'bike'; } };
    },
    heard: () => level, playing: () => !!src,
  };
}
