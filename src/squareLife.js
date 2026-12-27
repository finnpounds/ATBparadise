// What goes on in Harvard Square besides students walking about (Finn, 2026-12-26: "just go absolutely crazy and make it awesome"): a trio playing in the Pit, eights
// rowing on the river, wild turkeys who think they own the Yard (Cambridge really has them), two people with a flying disc, a tour at the statue,
// chess at the tables by the bank, the church's bell striking the hours; in winter skaters on the river and snowmen in the Yard. Looks and sound only:
// nothing here is solid and nothing of it is saved. Everybody is made when you first come near. students.off (main.js) hides all of it for a scene.
import * as THREE from 'three';
import { person, live, act } from './peopleMesh.js';
import { solid, B, C } from './second/solid.js';
import { PIT, LAWN, BRICK, CONCRETE, PATH, ROAD, CHESS, STEPS } from './city.js';
import { SR } from './radiomusic.js';

const PI = Math.PI, NEAR = 75, V = (x, y, z) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const kit = (top, over, bottoms, shoes, head = 'none', carry = null, eyes = 'none') => ({ top, over, bottoms, socks: 'crew-black', shoes, head, carry, eyes });
const look = (skin, hair, hairColor, height, beard = 'none') => ({ skin, hair, hairColor, height, beard });
const FOLK = {
  band: [{ kit: kit('flannel-red', null, 'jeans-rolled', 'docs', 'beret'), look: look(3, 'curly', 'black', 176, 'stubble') }, { kit: kit('breton', 'cardigan', 'cords', 'boston-clogs'), look: look(1, 'bun', 'red', 168) }, { kit: kit('tee-faded-black', null, 'work-pants', 'chucks-red', 'beanie'), look: look(5, 'short', 'black', 181, 'full') }],
  disc: [{ kit: kit('tee-cream', null, 'sweatpants', 'samba'), look: look(4, 'ponytail', 'black', 171) }, { kit: kit('rugby', null, 'dickies-khaki', 'vans-old-skool', 'cap-red'), look: look(0, 'shaggy', 'blond', 183) }],
  chess: [{ kit: kit('thermal', 'chore-coat', 'cords', 'bean-boots', 'beret', null, 'wire-specs'), look: look(1, 'short', 'grey', 172, 'full') }, { kit: kit('tee-cream', 'hoodie-grey', 'jeans-rolled', 'chucks-red'), look: look(5, 'curly', 'black', 164) }, { kit: kit('breton', null, 'work-pants', 'docs', 'beanie'), look: look(2, 'long', 'black', 169) }, { kit: kit('wool-sweater', null, 'dickies-khaki', 'samba', 'none', null, 'wire-specs'), look: look(4, 'short', 'grey', 180, 'stubble') }, { kit: kit('flannel-green', null, 'jeans-rolled', 'vans-old-skool', 'cap-red', 'daypack'), look: look(0, 'shaggy', 'brown', 178) }],
  skate: [['sherpa-trucker', 'jeans-rolled', 'pom-beanie'], ['chore-coat', 'cords', 'beanie'], ['hoodie-grey', 'sweatpants', 'none'], ['cardigan', 'dickies-khaki', 'beret'], ['detroit-jacket', 'work-pants', 'beanie'], ['hoodie-navy', 'jeans-rolled', 'none']].map((w, i) => ({ kit: kit('thermal', w[0], w[1], 'docs', w[2], i % 2 ? 'scarf' : null), look: look((i * 5 + 2) % 6, ['long', 'short', 'curly', 'bun', 'shaggy', 'ponytail'][i], ['black', 'brown', 'red', 'black', 'blond', 'brown'][i], 160 + (i * 7) % 26) })),
  tour: [{ kit: kit('tee-heather', 'trucker-jacket', 'dickies-khaki', 'samba', 'none', 'scarf'), look: look(2, 'long', 'brown', 170) }, ...[['flannel-green', 'detroit-jacket', 'jeans-rolled', 'bean-boots', 'pom-beanie'], ['thermal', 'chore-coat', 'cords', 'docs', 'none'], ['pocket-tee-navy', 'hoodie-grey', 'dickies-khaki', 'vans-old-skool', 'cap-red'], ['wool-sweater', null, 'work-pants', 'boston-clogs', 'beret']].map((w, i) => ({ kit: kit(w[0], w[1], w[2], w[3], w[4], i % 2 ? 'daypack' : null, i === 1 ? 'wire-specs' : 'none'), look: look((i * 2 + 1) % 6, ['short', 'long', 'curly', 'shaggy'][i], ['brown', 'black', 'blond', 'black'][i], 158 + i * 8) }))],
};

export function createSquareLife({ scene, world, sound }) {
  const { CITY } = world, study = CITY.C.study, ground = (x, z) => world.height(x, z);
  // A few people made one a frame, the first time you are near, and out of the way when you are not.
  const cast = (who, x, z) => { const me = []; return { me, ready: (px, pz, on) => { const near = on && Math.hypot(px - x, pz - z) < NEAR; if (near && me.length < who.length) { const p = person(who[me.length]); scene.add(p); me.push(p); } for (const p of me) p.visible = near; return near && me.length === who.length; } }; };

  // ---- The trio in the Pit: a guitar, a double bass, and a box that is sat on and drummed ----
  const band = cast(FOLK.band, PIT.x, PIT.z), props = new THREE.Group(); props.visible = false; scene.add(props);
  const G = solid([[C(0.17, 0.17, 0.09, 14).rotateX(PI / 2), 0xc98a4a, 0, -0.02, 0], [C(0.13, 0.13, 0.09, 14).rotateX(PI / 2), 0xc98a4a, 0, 0.2, 0], [C(0.045, 0.045, 0.094, 10).rotateX(PI / 2), 0x2a1c12, 0, 0.1, 0], [B(0.045, 0.48, 0.025), 0x5a3a22, 0, 0.52, 0.03], [B(0.07, 0.13, 0.02), 0x3a2416, 0, 0.8, 0.028]]);
  const BASS = solid([[C(0.34, 0.34, 0.2, 14).rotateX(PI / 2), 0x8a4a26, 0, 0.42, 0], [C(0.26, 0.26, 0.2, 14).rotateX(PI / 2), 0x8a4a26, 0, 0.88, 0], [B(0.32, 0.4, 0.19), 0x8a4a26, 0, 0.66, 0], [B(0.055, 0.95, 0.05), 0x2a1c14, 0, 1.4, 0.07], [B(0.09, 0.2, 0.07), 0x5a3018, 0, 1.92, 0.04], [B(0.16, 0.05, 0.03), 0xd8c49a, 0, 0.6, 0.12], [B(0.03, 0.1, 0.03), 0x2a2a2a, 0, 0.04, 0]]);
  const BOX = solid([[B(0.34, 0.46, 0.34), 0xb07a42, 0, 0.23, 0], [B(0.3, 0.42, 0.01), 0xd0a066, 0, 0.23, 0.172], [C(0.05, 0.05, 0.012, 10).rotateX(PI / 2), 0x2a1c12, 0, 0.3, 0.176]]);
  const CASE = solid([[B(0.5, 0.09, 1.15), 0x24201e, 0, 0.045, 0], [B(0.44, 0.012, 1.08), 0x8a2f35, 0, 0.094, 0], [B(0.5, 0.05, 1.15), 0x24201e, 0.35, 0.28, 0, 0, 0, 1.25], ...[[0.08, 0.1], [-0.1, 0.25], [0.12, -0.3], [-0.05, -0.1], [0.02, 0.4]].map(([x, z], i) => [i % 2 ? C(0.03, 0.03, 0.01, 8) : B(0.07, 0.006, 0.13), i % 2 ? 0xd9b04a : 0x7f9a6a, x, 0.106, z, 0, i, 0])]);
  props.add(G, BASS, BOX, CASE);
  const face = 0.55, sf = Math.sin(face), cf = Math.cos(face), spot = (u, v) => [PIT.x + u * cf + v * sf, PIT.z - u * sf + v * cf];   // u to their left, v out toward who listens
  let beat = 0, ear = null, src = null, worker = null, songs = [], next = 0, asked = false, rest = 0, playing = false, bpm = 118;
  // One line for them, low and wide open: no walls down there, so nothing of the radio's box.
  const hear = (vol, side, dt) => {
    if (vol > 0.002 && !ear) { const line = sound.line?.(); if (line) { const { ctx, to } = line, g = ctx.createGain(), p = ctx.createStereoPanner(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; g.gain.value = 0; f.connect(g).connect(p).connect(to); ear = { ctx, in: f, g, p, f }; } }
    if (!ear) return;
    ear.g.gain.setTargetAtTime(vol, ear.ctx.currentTime, 0.2); ear.p.pan.setTargetAtTime(side, ear.ctx.currentTime, 0.1); ear.f.frequency.setTargetAtTime(700 + 9000 * Math.min(1, vol / 0.3), ear.ctx.currentTime, 0.2);
    if (vol < 0.002 || src || (rest -= dt) > 0) return;
    const go = s => { const q = src = ear.ctx.createBufferSource(); q.buffer = s.b; q.connect(ear.in); q.start(); bpm = s.bpm; beat = 0; playing = true; q.onended = () => { if (src === q) { src = null; playing = false; rest = 7; next++; for (const p of band.me) act(p, 'nod'); } }; };
    const have = songs[next % 2]; if (have) return go(have);
    if (asked) return; asked = true;
    worker ??= new Worker(new URL('./radiowork.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { const b = ear.ctx.createBuffer(1, data.x.length, SR); b.copyToChannel(data.x, 0); songs.push({ b, bpm: data.id === 'pit-one' ? 126 : 112 }); asked = false; };
    worker.postMessage(songs.length ? 'pit-two' : 'pit-one');
  };
  const q0 = new THREE.Quaternion(), e0 = new THREE.Euler();
  function trio(dt, px, pz, on, yaw) {
    const there = band.ready(px, pz, on), d = Math.hypot(px - PIT.x, pz - PIT.z); props.visible = there;
    hear(there ? 0.34 * Math.min(1, 5 / (d + 2)) * Math.max(0, 1 - d / 70) : 0, Math.max(-0.8, Math.min(0.8, -Math.sin(wrap(Math.atan2(PIT.x - px, PIT.z - pz) - yaw)) * Math.min(1, d / 8))), dt);
    if (!there) return;
    beat += dt * bpm / 60; const on1 = playing ? 1 : 0, tap = Math.abs(Math.sin(beat * PI)) * on1, sway = Math.sin(beat * PI / 2) * on1, you = [px, ground(px, pz) + 1.4, pz], y = ground(PIT.x, PIT.z), at = (o, u, v, up, rx, ry, rz) => { const [x, z] = spot(u, v); o.position.set(x, y + up, z); o.quaternion.setFromEuler(e0.set(rx, face + ry, rz, 'YXZ')); };
    const [a, b, c] = band.me, A = spot(0.1, -0.5), Bs = spot(1.35, -1.0), D = spot(-1.35, -0.75), near = d < 9;
    // Strumming at the hip; up the neck with the left. Plucking the bass; the box struck by turns.
    live(a, dt, { x: A[0], y, z: A[1], face, rest: 0, look: near ? you : null, hands: [[-0.12, 1.06 + 0.07 * Math.sin(beat * PI * 2) * on1, 0.25], [0.44, 1.24 + 0.02 * sway, 0.24]] }); at(G, 0.16, -0.34, 1.02, 0.12, 0, -1.12);
    live(b, dt, { x: Bs[0], y, z: Bs[1], face: face - 0.25, rest: 1, look: null, hands: [[-0.02 + 0.05 * tap, 1.02, 0.36], [0.2, 1.5 + 0.06 * sway, 0.3]] }); at(BASS, 1.42, -0.62, 0, -0.14, -0.25, 0.1);
    live(c, dt, { x: D[0], y, z: D[1], face: face + 0.25, sit: 1, seat: 0.46, look: near ? you : null, hands: [[-0.13, 0.62 + 0.12 * Math.max(0, Math.sin(beat * PI)) * on1, 0.2], [0.13, 0.62 + 0.12 * Math.max(0, -Math.sin(beat * PI)) * on1, 0.2]] }); at(BOX, -1.35, -0.75, 0, 0, 0.25, 0);
    at(CASE, 0.1, 1.1, 0, 0, PI / 2 + 0.15, 0);
  }

  // ---- Two eights on the river, up it and back, a coach's length apart ----
  const river = study.rowing.route, wy = world.WATERS.filter(w => /Charles/.test(w.n ?? w.name)).map(w => w.y)[0], along = [0]; for (let i = 1; i < river.length; i++) along.push(along[i - 1] + Math.hypot(river[i][0] - river[i - 1][0], river[i][1] - river[i - 1][1]));
  const LONG = along.at(-1), on = s => { let i = 1; while (i < river.length - 1 && along[i] < s) i++; const t = Math.max(0, Math.min(1, (s - along[i - 1]) / (along[i] - along[i - 1]))), a = river[i - 1], b = river[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const SKINS = [0xb97a56, 0xe0b090, 0x7a4a30, 0xd8a480, 0xc98a62, 0x5a3422, 0xe8c0a0, 0x9a6242], HAIR = [0x2a1c14, 0x8a5a30, 0x17120f, 0xc9a060, 0x3a2418, 0x120e0c, 0x9a4a24, 0x241a14];
  const crew = color => {
    const g = new THREE.Group(), M = c => new THREE.MeshLambertMaterial({ color: c }), seat = i => -3.9 + i * 1.3, side = i => i % 2 ? 1 : -1, torso = () => C(0.2, 0.14, 0.52, 8).scale(1, 1, 0.62);
    const hull = solid([[C(0.3, 0.3, 11, 8).rotateX(PI / 2).scale(1, 0.62, 1), 0xf1ead8, 0, 0.02, 0], [new THREE.ConeGeometry(0.3, 3.6, 8).rotateX(PI / 2).scale(1, 0.62, 1), 0xf1ead8, 0, 0.02, 7.3], [new THREE.ConeGeometry(0.3, 3.6, 8).rotateX(-PI / 2).scale(1, 0.62, 1), color, 0, 0.02, -7.3], [B(0.42, 0.03, 11), 0x5a3a26, 0, 0.18, 0],
      ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [[B(0.56, 0.025, 0.03), 0xa8acb0, side(i) * 0.5, 0.33, seat(i) - 0.5, 0, side(i) * 0.3, side(i) * 0.2], [B(0.56, 0.025, 0.03), 0xa8acb0, side(i) * 0.5, 0.33, seat(i) - 0.18, 0, side(i) * -0.3, side(i) * 0.2]]),   // the riggers the oars turn on
      [torso(), color, 0, 0.5, -5.4], [new THREE.IcosahedronGeometry(0.12, 1), 0xb97a56, 0, 0.9, -5.4], [C(0.13, 0.13, 0.08, 10), 0xf1ead8, 0, 0.98, -5.4], [B(0.18, 0.02, 0.12), 0xf1ead8, 0, 0.95, -5.25]]);   // the cox in the stern, looking ahead
    g.add(hull);
    const inst = (geo, m, n) => { const o = new THREE.InstancedMesh(geo, m, n); o.frustumCulled = false; o.castShadow = false; g.add(o); return o; }, bone = r => C(r * 0.85, r, 1, 6);
    const body = inst(torso().translate(0, 0.3, 0), M(color), 8), head = inst(new THREE.IcosahedronGeometry(0.115, 1), M(0xffffff), 8), hair = inst(new THREE.SphereGeometry(0.128, 8, 5, 0, 2 * PI, 0, PI * 0.52).rotateX(0.45), M(0xffffff), 8), arms = inst(bone(0.042), M(0xffffff), 32), thighs = inst(bone(0.075), M(0x24272c), 16), shins = inst(bone(0.05), M(0xffffff), 16);
    const oar = inst(B(3.8, 0.045, 0.045).translate(1, 0, 0), M(0xe9dcc0), 8), blade = inst(B(0.55, 0.2, 0.03).translate(3.1, 0, 0), M(color), 8), all = [body, head, hair, arms, thighs, shins, oar, blade];
    SKINS.forEach((h, i) => { const c = new THREE.Color(h); head.setColorAt(i, c); hair.setColorAt(i, new THREE.Color(HAIR[i])); for (let k = 0; k < 4; k++) arms.setColorAt(i * 4 + k, c); for (let k = 0; k < 2; k++) shins.setColorAt(i * 2 + k, c); });
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1), UP = V(0, 1, 0), put = (o, i, x, y, z, rx, ry, rz) => o.setMatrixAt(i, m.compose(V(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), one));
    const rod = (o, i, a, b) => { const d = b.clone().sub(a), L = d.length() || 1e-3; o.setMatrixAt(i, m.compose(a.clone().add(b).multiplyScalar(0.5), q.setFromUnitVectors(UP, d.multiplyScalar(1 / L)), V(1, L, 1))); };
    // Two bones from a to b, their joint out toward `to`.
    const joint = (a, b, l, to) => { const d = b.clone().sub(a), L = Math.min(d.length(), l * 1.98); d.normalize(); const n = to.clone().addScaledVector(d, -to.dot(d)).normalize(); return a.clone().addScaledVector(d, L / 2).addScaledVector(n, Math.sqrt(Math.max(0, l * l - L * L / 4))); };
    scene.add(g); g.visible = false;
    // k, 0 to 1, through a stroke: the first four tenths in the water, the blade going from the bow (+z) to the stern as the legs push, then forward again. They sit looking back at the cox.
    return { g, pose(k) {
      const pull = k < 0.4, u = pull ? k / 0.4 : 1 - (k - 0.4) / 0.6, s = u * u * (3 - 2 * u), slide = (s - 0.5) * 0.6, tilt = -0.42 + s * 0.78, sweep = -0.66 + s * 1.2, dip = pull ? -0.145 : -0.07;
      for (let i = 0; i < 8; i++) {
        const z = seat(i), w = side(i), hz = z + slide, ry = w > 0 ? sweep : PI - sweep, px = w * 0.75, pz = z - 0.34;
        put(body, i, 0, 0.24, hz, tilt, 0, 0); const top = V(0, 0.24 + 0.71 * Math.cos(tilt), hz + 0.71 * Math.sin(tilt)); put(head, i, top.x, top.y, top.z, 0, 0, 0); put(hair, i, top.x, top.y + 0.015, top.z + 0.01, 0, 0, 0);
        put(oar, i, px, 0.42, pz, 0, ry, dip); put(blade, i, px, 0.42, pz, 0, ry, dip);
        for (const e of [0, 1]) {
          const o = e ? 1 : -1, grip = -0.86 + (o * w > 0 ? 0.26 : 0), hand = V(px + grip * Math.cos(ry) * Math.cos(dip), 0.42 + grip * Math.sin(dip), pz - grip * Math.sin(ry) * Math.cos(dip)), sh = V(o * 0.18, 0.24 + 0.5 * Math.cos(tilt), hz + 0.5 * Math.sin(tilt)), el = joint(sh, hand, 0.31, V(o * 0.7, -0.6, 0.5));
          rod(arms, i * 4 + e * 2, sh, el); rod(arms, i * 4 + e * 2 + 1, el, hand);
          const hip = V(o * 0.09, 0.27, hz), foot = V(o * 0.09, 0.24, z - 0.52), knee = joint(hip, foot, 0.42, UP); rod(thighs, i * 2 + e, hip, knee); rod(shins, i * 2 + e, knee, foot);
        }
      }
      for (const o of all) o.instanceMatrix.needsUpdate = true;
    } };
  };
  const eights = river.length ? [{ c: null, color: 0x8a2433, s: LONG * 0.2, way: 1, t: 0, lane: 0, turn: 0 }, { c: null, color: 0x2f5a7a, s: LONG * 0.75, way: -1, t: 0.4, lane: 7, turn: 0 }] : [];
  function rows(dt, px, pz, can) {
    for (const b of eights) {
      // Up to the end of the reach, round on the spot, and back.
      if (b.turn > 0) { b.turn = Math.max(0, b.turn - dt / 14); if (!b.turn) b.way *= -1; } else { b.s += b.way * (3.5 + 0.7 * Math.sin((b.t - 0.15) * 2 * PI)) * dt; if (b.s < 10 && b.way < 0 || b.s > LONG - 10 && b.way > 0) b.turn = 1; }
      b.t = (b.t + dt * (b.turn ? 0.25 : 0.42)) % 1;
      const [x0, z0] = on(b.s), show = can && Math.hypot(x0 - px, z0 - pz) < 330; if (b.c) b.c.g.visible = show; if (!show) continue;
      b.c ??= crew(b.color); b.c.g.visible = true;
      const p = on(b.s - 9), n = on(b.s + 9), h = Math.atan2(n[0] - p[0], n[1] - p[1]) + (b.way < 0 ? PI : 0) + (b.turn ? (1 - b.turn) * PI : 0), a = Math.atan2(n[0] - p[0], n[1] - p[1]);
      const x = x0 + Math.cos(a) * b.lane, z = z0 - Math.sin(a) * b.lane; b.c.g.position.set(x, wy + 0.05 + 0.02 * Math.sin(b.t * 2 * PI), z); b.c.g.rotation.set(0, h, 0.012 * Math.sin(b.t * 2 * PI)); b.c.pose(b.t);
    }
  }

  // ---- Wild turkeys: seven, in no hurry; they come round the nearest of a few lawns, stand in the road, and run when they are run at ----
  const HOMES = [[62, -148], [128, -150], [20, 440], [-150, -190], [250, -90]], turkeys = [], flock = { home: null, x: 0, z: 0, wait: 0 };
  const okay = (x, z) => [LAWN, BRICK, CONCRETE, PATH, ROAD].includes(CITY.kindAt(x, z)) && !world.blocked(x, z, 0.4);
  const turkey = tom => { const dark = 0x4a3426, g = new THREE.Group(), body = solid([[new THREE.IcosahedronGeometry(0.24, 1).scale(0.9, 0.85, 1.3), dark, 0, 0.55, 0], [new THREE.IcosahedronGeometry(0.17, 0).scale(1.55, 0.7, 1.4), 0x6a4a34, 0, 0.58, -0.06], [C(0.03, 0.06, 0.3, 6), 0x8a7a80, 0, 0.82, 0.3, 0.35], [new THREE.IcosahedronGeometry(0.055, 0), 0x9ab0c0, 0, 0.99, 0.37], [new THREE.ConeGeometry(0.02, 0.07, 4).rotateX(PI / 2), 0xd8c08a, 0, 0.985, 0.44], [B(0.02, 0.11, 0.03), 0xb4303a, 0, 0.91, 0.41],
      ...(tom ? Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.3; return [B(0.13, 0.42, 0.015), i % 2 ? 0x6a4a34 : 0x4a3426, Math.sin(a) * 0.3, 0.62 + Math.cos(a) * 0.3, -0.27, -0.2, 0, -a]; }) : [[B(0.2, 0.05, 0.36), 0x5a4030, 0, 0.56, -0.42, 0.35]]), ...(tom ? Array.from({ length: 5 }, (_, i) => { const a = (i - 2) * 0.54; return [B(0.16, 0.05, 0.02), 0xc99a6a, Math.sin(a) * 0.49, 0.62 + Math.cos(a) * 0.49, -0.3, -0.2, 0, -a]; }) : [])]);
    const legs = [-1, 1].map(s => { const l = solid([[C(0.016, 0.016, 0.36, 5), 0xb0705a, 0, -0.18, 0], [B(0.07, 0.015, 0.11), 0xb0705a, 0, -0.355, 0.03]], false); l.position.set(s * 0.09, 0.37, 0); g.add(l); return l; });
    g.add(body); g.scale.setScalar(tom ? 1.12 : 0.92); scene.add(g); return { g, legs }; };
  function strut(dt, px, pz, v, can) {
    let best = null, far = 95; for (const h of HOMES) { const d = Math.hypot(h[0] - px, h[1] - pz); if (d < far) { far = d; best = h; } }
    if (best && best !== flock.home && (!flock.home || Math.hypot(flock.x - px, flock.z - pz) > 80)) { flock.home = best; [flock.x, flock.z] = best; for (const t of turkeys) t.at = null; }
    const show = can && flock.home && Math.hypot(flock.x - px, flock.z - pz) < 110; if (show && turkeys.length < 7) turkeys.push({ ...turkey(turkeys.length < 2), i: turkeys.length, at: null, face: 0, step: 0, run: 0, wait: 0, to: null });
    if (show && (flock.wait -= dt) < 0) { flock.wait = 14 + Math.random() * 16; for (let k = 0; k < 8; k++) { const a = Math.random() * 2 * PI, x = flock.home[0] + Math.sin(a) * 26 * Math.random(), z = flock.home[1] + Math.cos(a) * 26 * Math.random(); if (okay(x, z)) { flock.x = x; flock.z = z; break; } } }
    for (const t of turkeys) {
      t.g.visible = show; if (!show) continue;
      const a = t.i * 2.4, R = 1.1 + (t.i % 3) * 0.9; t.at ??= [flock.x + Math.sin(a) * R, flock.z + Math.cos(a) * R];
      const dx = t.at[0] - px, dz = t.at[1] - pz, d = Math.hypot(dx, dz) || 1; if (d < 4.5 && v > 1.6 && !(t.run > 0)) { t.run = 2.2; t.to = [t.at[0] + dx / d * 9 + (Math.random() - 0.5) * 6, t.at[1] + dz / d * 9 + (Math.random() - 0.5) * 6]; if (!t.i || t.i === 3) sound.honk?.(); }
      t.run -= dt; if (t.run <= 0 && (!t.to || (t.wait -= dt) < 0)) { t.wait = 3 + Math.random() * 7; const b = a + Math.random(); t.to = [flock.x + Math.sin(b) * R, flock.z + Math.cos(b) * R]; }
      const ex = t.to[0] - t.at[0], ez = t.to[1] - t.at[1], L = Math.hypot(ex, ez), go = L > 0.25 ? (t.run > 0 ? 4.2 : 0.55) : 0;
      if (go) { t.face += Math.max(-6 * dt, Math.min(6 * dt, wrap(Math.atan2(ex, ez) - t.face))); const x = t.at[0] + Math.sin(t.face) * go * dt, z = t.at[1] + Math.cos(t.face) * go * dt; if (okay(x, z)) t.at = [x, z]; else { t.to = [flock.home[0], flock.home[1]]; t.run = 0; t.wait = 2; } }
      t.step += go * dt * 7; t.g.position.set(t.at[0], ground(...t.at) + Math.abs(Math.sin(t.step)) * 0.02, t.at[1]); t.g.rotation.set(go ? 0.03 * Math.sin(t.step * 2) : 0.28 * Math.max(0, Math.sin(performance.now() / 1300 + t.i * 1.7)) ** 6, t.face, 0); t.legs[0].rotation.x = Math.sin(t.step) * 0.6 * (go ? 1 : 0); t.legs[1].rotation.x = -t.legs[0].rotation.x;
    }
  }

  // ---- The disc: two people on the lawn by the Yard's north side, fourteen metres apart ----
  const clearing = () => { for (const [x, z] of [[96, -140], [80, -130], [112, -132], [70, -110], [250, -110], [230, -120], [30, 452]]) for (let k = 0; k < 8; k++) { const a = k * PI / 8, s = Math.sin(a), c = Math.cos(a); let ok = true; for (let d = -8; d <= 8 && ok; d += 0.5) ok = CITY.kindAt(x + s * d, z + c * d) === LAWN && !world.blocked(x + s * d, z + c * d, 1.2); if (ok) return { x, z, s, c }; } return null; };
  const field = clearing(), pair = field && cast(FOLK.disc, field.x, field.z), DISC = solid([[C(0.135, 0.12, 0.028, 16), 0xf2efe6, 0, 0, 0], [C(0.07, 0.07, 0.03, 12), 0xd0603a, 0, 0.001, 0]]); DISC.visible = false; scene.add(DISC);
  const toss = { t: 0, from: 0, curve: 0, wait: 1 };
  function throwing(dt, px, pz, can) {
    if (!pair) return; const there = pair.ready(px, pz, can); DISC.visible = there; if (!there) return;
    const F = 2.1, P = i => [field.x + field.s * 7 * (i ? 1 : -1), field.z + field.c * 7 * (i ? 1 : -1)]; toss.t += dt;
    const flying = toss.t > toss.wait && toss.t < toss.wait + F, u = Math.max(0, Math.min(1, (toss.t - toss.wait) / F)), a = P(toss.from), b = P(1 - toss.from), wind = Math.max(0, 1 - Math.abs(toss.t - toss.wait + 0.3) / 0.45), reach = Math.max(0, 1 - Math.abs(toss.t - toss.wait - F) / 0.5);
    const bow = Math.sin(u * PI), x = a[0] + (b[0] - a[0]) * u + field.c * bow * toss.curve, z = a[1] + (b[1] - a[1]) * u - field.s * bow * toss.curve, y = ground(x, z) + 1.12 + bow * 1.5;
    pair.me.forEach((p, i) => { const [qx, qz] = P(i), me = i === toss.from, face0 = Math.atan2(field.s * (i ? -1 : 1), field.c * (i ? -1 : 1)), hold = me && !flying && u < 1; live(p, dt, { x: qx, y: ground(qx, qz), z: qz, face: face0 + (me ? 0.9 * wind : 0), rest: 0, look: [x, y, z], hands: me ? hold ? [[-0.2 + 0.45 * wind, 1.08, 0.34 - 0.1 * wind], null] : null : reach > 0 ? [[-0.12, 1.0 + 0.16 * reach, 0.3 + 0.16 * reach], [0.12, 1.0 + 0.16 * reach, 0.3 + 0.16 * reach]] : null });
      if (hold) { const f = p.rotation.y; DISC.position.set(qx + Math.sin(f) * 0.42 - Math.cos(f) * (0.2 - 0.45 * wind), ground(qx, qz) + 1.08, qz + Math.cos(f) * 0.42 + Math.sin(f) * (0.2 - 0.45 * wind)); } });
    if (flying) { DISC.position.set(x, y, z); DISC.rotation.set(0.1, toss.t * 14, toss.curve * 0.1); }
    if (toss.t > toss.wait + F) { toss.from = 1 - toss.from; toss.t = 0; toss.wait = 1.1 + Math.random() * 1.4; toss.curve = (Math.random() - 0.5) * 4; }
  }

  // ---- A tour at the statue: the guide talks with both hands, four listen, one of them leaves the shoe a bit shinier ----
  const S = study.statue, tx = S.x + Math.sin(S.face + PI) * -1.4, tz = S.z + Math.cos(S.face + PI) * -1.4, tour = cast(FOLK.tour, tx, tz); let told = 0;
  function guide(dt, px, pz, can) {
    if (!tour.ready(px, pz, can)) return; told += dt; const f = S.face, s = Math.sin(f), c = Math.cos(f), at = (u, v) => [S.x + u * c + v * s, S.z - u * s + v * c], g = at(1.9, 1.7), laugh = told % 19;
    if (laugh > 14 && laugh - dt <= 14) for (const p of tour.me.slice(1)) act(p, Math.random() < 0.6 ? 'laugh' : 'nod');
    tour.me.forEach((p, i) => { const [x, z] = i ? at(-1.8 + i * 0.95, -0.7 + 0.5 * Math.abs(i - 2.5)) : g, to = i ? g : at(0, -0.6); live(p, dt, { x, y: ground(x, z), z, face: Math.atan2(to[0] - x, to[1] - z), look: i ? (told + i * 5) % 11 < 3 ? [142.3, ground(x, z) + 3.4, -101.8] : [g[0], ground(...g) + 1.5, g[1]] : null, talk: !i && laugh < 14 }); });
  }

  // ---- Chess at two of the tables: one thinks while the other waits; a hand goes out, moves, and it is the other's turn. Somebody always stands and knows better. ----
  const games = [CHESS[0], CHESS[2]].map(([x, z, a], g) => ({ x, z, a, t: g * 3, turn: 0, wait: 5 + g * 3 })), chess = cast(FOLK.chess, CHESS[1][0], CHESS[1][1]);
  function plays(dt, px, pz, can) {
    if (!chess.ready(px, pz, can)) return;
    games.forEach((q, g) => {
      const s = Math.sin(q.a), c = Math.cos(q.a), y = ground(q.x, q.z), board = [q.x, y + 0.75, q.z]; q.t += dt;
      if (q.t > q.wait + 1.4) { q.t = 0; q.turn = 1 - q.turn; q.wait = 3 + Math.random() * 9; if (Math.random() < 0.3) act(chess.me[g * 2 + q.turn], Math.random() < 0.5 ? 'nod' : 'laugh'); }
      const reach = Math.sin(PI * Math.max(0, Math.min(1, (q.t - q.wait) / 1.4)));
      for (const i of [0, 1]) { const e = i ? -1 : 1, mine = q.turn === i, u = mine ? reach : 0; live(chess.me[g * 2 + i], dt, { x: q.x + s * e * 0.88, y, z: q.z + c * e * 0.88, face: q.a + (i ? 0 : PI), sit: 1, seat: 0.44, look: board, hands: [[-0.12 + 0.1 * u, 0.86 + 0.08 * u, 0.34 + 0.3 * u], [0.1, mine ? 1.08 : 0.84, mine ? 0.2 : 0.36]] }); }
    });
    const q = games[0], x = q.x + Math.cos(q.a) * 1.5, z = q.z - Math.sin(q.a) * 1.5; live(chess.me[4], dt, { x, y: ground(x, z), z, face: q.a - PI / 2, rest: 1, look: [q.x, ground(q.x, q.z) + 0.8, q.z] });
  }

  // ---- When the river is frozen: six people skating round and round off the lawn at the bend, one of them backwards, and some not very well ----
  const ICE = { x: 0, z: 500, a: 21, b: 6.5 }, skaters = cast(FOLK.skate, ICE.x, ICE.z), laps = FOLK.skate.map((_, i) => ({ t: i * 1.05, v: 2.6 + (i * 1.7) % 2.1, r: 0.55 + (i % 3) * 0.2, f: 0, slip: 0 }));
  function skating(dt, px, pz, can) {
    if (!skaters.ready(px, pz, can)) return;
    const y = Math.max(wy ?? 0, ground(ICE.x, ICE.z)) + 0.02;
    skaters.me.forEach((p, i) => {
      const L = laps[i], a = ICE.a * L.r, b = ICE.b * L.r, dx = -Math.sin(L.t) * a, dz = Math.cos(L.t) * b, D = Math.hypot(dx, dz) || 1; L.f += dt * 0.75; L.t += dt * L.v * (0.85 + 0.15 * Math.sin(L.f * 2 * PI)) / D;
      const wave = Math.sin(L.f * PI), wild = i === 2 ? 1 : 0, go = Math.atan2(dx, dz), x = ICE.x + Math.cos(L.t) * a, z = ICE.z + Math.sin(L.t) * b;   // from foot to foot, the shoulders with it
      live(p, dt, { x: x + Math.cos(go) * wave * 0.14, y, z: z - Math.sin(go) * wave * 0.14, face: go + wave * 0.22 + (i === 3 ? PI : 0), glide: true, rest: 0, look: null, hands: wild ? [[-0.62, 1.2 + 0.25 * Math.sin(L.f * 9), 0.15], [0.62, 1.2 - 0.25 * Math.sin(L.f * 9), 0.15]] : [[-0.3 - 0.08 * wave, 0.95, 0.16 + 0.2 * wave], [0.3 - 0.08 * wave, 0.95, 0.16 - 0.2 * wave]] });
    });
  }
  // Snowmen, while snow lies: one with a mortarboard, one half his size, one in the Pit's best seat with a coffee.
  const ball = (r, y) => [new THREE.IcosahedronGeometry(r, 1), 0xf4f7fa, 0, y, 0], man = k => [ball(0.46 * k, 0.4 * k), ball(0.33 * k, 1.0 * k), ball(0.23 * k, 1.46 * k), [new THREE.ConeGeometry(0.035 * k, 0.22 * k, 6).rotateX(PI / 2), 0xe07a2c, 0, 1.46 * k, 0.3 * k], ...[-1, 1].flatMap(e => [[B(0.035 * k, 0.035 * k, 0.03 * k), 0x1c1c1e, e * 0.08 * k, 1.54 * k, 0.21 * k], [B(0.55 * k, 0.03 * k, 0.03 * k), 0x5a4030, e * 0.52 * k, 1.12 * k, 0, 0, 0, e * 0.5]]), ...[0.9, 1.05].map(y => [B(0.04 * k, 0.04 * k, 0.03 * k), 0x1c1c1e, 0, y * k, 0.33 * k])];
  const snowmen = [[118, -92, 0.4, [...man(1), [B(0.44, 0.03, 0.44), 0x1c1c22, 0, 1.72, 0, 0, 0.4, 0], [C(0.17, 0.17, 0.1, 10), 0x1c1c22, 0, 1.66, 0], [B(0.02, 0.2, 0.02), 0xc79a3c, 0.2, 1.62, 0.12], [B(0.5, 0.09, 0.5), 0x8f2433, 0, 1.24, 0, 0, 0.2, 0]]], [119.3, -92.5, 0.1, man(0.55)], [PIT.x + 3.6, PIT.z - 3.4, -0.8, [...man(0.8), [C(0.05, 0.035, 0.12, 8), 0xf1ead8, 0.62, 1.12, 0]]]].map(([x, z, yaw, bits]) => { const m = solid(bits); m.position.set(x, ground(x, z) - 0.03, z); m.rotation.y = yaw; m.visible = false; scene.add(m); return m; });

  // ---- The bell of the white church strikes the hours, from eight in the morning to ten at night ----
  let struck = null, left = 0, soon = 0;
  function strike(dt, px, pz, hour) {
    const h = Math.floor(hour); if (struck !== null && h === (struck + 1) % 24 && h >= 8 && h <= 22) { left = h % 12 || 12; soon = 0; } struck = h;
    if (!left || (soon -= dt) > 0) return; left--; soon = 2.1;
    const d = Math.hypot(px - STEPS[1].x, pz - STEPS[1].z); if (d < 700) sound.townBell(0, d);
  }

  return {
    // hour, 0 to 24; fair: dry and no snow lying; ice: the river is frozen; snow: how deep it lies, 0 to 1. yaw: which way the camera looks. hide: a scene wants the place to itself.
    frame(dt, { x, z, v, hour, fair, ice, snow, yaw, hide }) {
      for (const m of snowmen) m.visible = !hide && snow > 0.4 && Math.hypot(m.position.x - x, m.position.z - z) < 160;
      skating(dt, x, z, !hide && ice && hour > 8 && hour < 21.5);
      const day = hour > 7 && hour < 19.5;
      trio(dt, x, z, !hide && fair && hour > 10.5 && hour < 23.5, yaw); rows(dt, x, z, !hide && !ice && hour > 5.5 && hour < 20); strut(dt, x, z, v, !hide && hour > 6 && hour < 20); throwing(dt, x, z, !hide && fair && day); guide(dt, x, z, !hide && hour > 9 && hour < 18); plays(dt, x, z, !hide && fair && hour > 9 && hour < 21); if (!hide) strike(dt, x, z, hour);
    },
    band, eights, turkeys, flock, tour, pair, field, chess, skaters, snowmen,
  };
}
