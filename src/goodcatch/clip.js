// Your phone, stood up to film you (Finn, 2026-12-31: "filming clips"). What it saw is not a video: where everything was, frame by frame, drawn again from where the phone stood, with you in it.
//
//   const C = createClip({...})          C.take(dt), C.see(K, at, events, k): while you play, the last few seconds are kept
//   C.play(name)                         watched back, over and over; ask() is called for the choice. C.post(name): it goes up, and people answer. done(): over with
//   C.watch(dt, any)                     a frame of either; C.on: is it up
import * as THREE from 'three';
import { person, outfit, live } from '../peopleMesh.js';
import { fromFeet, hangString, kenModel, kenPose } from '../kenMesh.js';

const KEEP = 7, LEAD = 0.7, TAIL = 0.95;            // seconds kept; how much of before it goes up is shown, and how long it is held at the end
// What people say under it. Never the same as each other, and Desta last.
const SAID = [['dario', 'WHAT'], ['percy', 'i was THERE'], ['ione', 'ok wait. again. slower'], ['gilda', 'Good.'], ['desta', 'who is this. park. today.']];

export function createClip({ scene, camera, mine, rider, spot, high, hands, heard, buzz, sound, zoom, ask, done }) {
  const css = document.createElement('style');
  css.textContent = `
    #gc-phone { position: fixed; z-index: 7; left: 50%; top: 50%; height: 88vh; width: 47vh; transform: translate(-50%, -50%); border-radius: 5vh; border: 1.1vh solid #17120e; box-shadow: 0 0 0 200vmax #1c120de8, inset 0 -26vh 16vh -12vh #000a; pointer-events: none; text-shadow: 0 1px 3px #000a; }
    #gc-phone[hidden] { display: none; }
    #gc-phone header { position: absolute; top: 2.4vh; left: 3vh; right: 3vh; display: flex; justify-content: space-between; font-size: max(2.3vh, 11px); font-weight: 750; }
    #gc-phone footer { position: absolute; left: 3vh; right: 3vh; bottom: 3vh; font-size: max(2.3vh, 11px); line-height: 1.35; } #gc-phone h3 { margin: 0 0 .8vh; font-size: max(3.6vh, 15px); line-height: 1.1; }
    #gc-phone p { margin: .5vh 0 0; animation: gc-in .3s; } #gc-phone p b { color: #ffdf9a; } @keyframes gc-in { from { opacity: 0; transform: translateY(1.4vh); } }`;
  document.head.append(css);
  const ui = document.createElement('div'); ui.id = 'gc-phone'; ui.hidden = true; document.body.append(ui);
  const head = document.createElement('header'), foot = document.createElement('footer'), name = document.createElement('h3'), talk = document.createElement('div'); foot.append(name, talk); ui.append(head, foot);
  const line = (...parts) => { const p = document.createElement('p'); for (const [tag, text] of parts) { const e = document.createElement(tag); e.textContent = text; p.append(e, ' '); } return p; };
  // The phone itself, on the crate: a dark slab with its screen lit, leaning back a little.
  const phone = new THREE.Group(), slab = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.16, 0.009), new THREE.MeshLambertMaterial({ color: 0x1b1a1d })), glass = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.148), new THREE.MeshBasicMaterial({ color: 0x7ea6c4 })), dot = new THREE.Mesh(new THREE.CircleGeometry(0.007, 12), new THREE.MeshBasicMaterial({ color: 0xff3b2f }));
  glass.position.z = 0.005; dot.position.set(0, -0.058, 0.006); phone.add(slab, glass, dot); phone.position.set(spot[0], spot[1] + high, spot[2]); slab.castShadow = true; scene.add(phone);
  let me = null;
  const you = () => me ??= (() => { const g = person(rider.kit ? { kit: rider.kit, look: rider.look } : outfit([0xd8c7a0, 0x4a5568, 0xd9a47c, 0x3b2a1e, null])); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); scene.add(g); return g; })();
  const C = { on: false, take, see, play, post, watch, shut };
  let took = 0, shots = [], from = 0, t = 0, clock = 0, S = null, posted = 0, said = 0, last = null, asked = false;
  function take(dt) { took = dt; }
  function see(K, at, events, k) {
    phone.lookAt(at.x, phone.position.y + 0.25, at.z);
    if (!took || C.on) return;
    clock += took; took = 0;
    // Where the go began: the last time it left the hand with nothing on it.
    if (events.some(e => (e.type === 'pop' || e.type === 'swap') && /_grip$/.test(e.from ?? ''))) from = clock;
    shots.push({ t: clock, kp: K.kenAt.clone(), kq: K.kenQ.clone(), tp: K.tamaAt.clone(), tq: K.tamaQ.clone(), tie: K.tie.clone(), fist: K.fist.clone(), at: at.clone(), face: Math.atan2(phone.position.x - at.x, phone.position.z - at.z), ev: events.filter(e => /land|tap|swap/.test(e.type)).map(e => [e, k.state]) });
    while (shots[0].t < clock - KEEP) shots.shift();
  }
  function play(what) {
    C.on = true; asked = false; posted = said = 0; S = kenPose(); shots = shots.filter(s => s.t >= from - LEAD); t = 0; last = null; you().visible = true; hands(false); mine.g.visible = true;
    head.replaceChildren(...['Clack', ''].map(x => { const s = document.createElement('span'); s.textContent = x; return s; })); name.textContent = what; talk.replaceChildren(); ui.hidden = false; zoom(43); sound.tock(1);
  }
  const lasts = () => shots.at(-1).t - shots[0].t;
  function draw(dt) {
    const was = t; t += dt; if (t > lasts() + TAIL) { t = 0; S = kenPose(); last = null; }
    const now = shots[0].t + t, i = Math.max(0, shots.findIndex(s => s.t >= now)), s = now >= shots.at(-1).t ? shots.at(-1) : shots[i];
    if (t > was) for (const q of shots) if (q.t > shots[0].t + was && q.t <= now) for (const [e, state] of q.ev) heard(e, state, 0.7);
    mine.ken.position.copy(s.kp); mine.ken.quaternion.copy(s.kq); mine.tama.position.copy(s.tp); mine.tama.quaternion.copy(s.tq); hangString(mine.string, mine.rope, s.tie, s.tp, dt, S, { kenQ: s.kq, tamaQ: s.tq });
    const g = you(), k = g.userData.life.k; live(g, last ? dt : 0.5, { x: s.at.x, y: s.at.y, z: s.at.z, face: s.face, hands: [fromFeet(s.fist, s.at, s.face, k), null], look: s.tp.toArray(), squat: 0.12 }); last = s;
    // The picture: up at you from the crate, with what is in the air kept in it.
    camera.position.copy(phone.position); camera.position.y += 0.1; camera.lookAt(s.at.x, s.at.y + 1.2, s.at.z);
  }
  function post() { posted = 0.001; asked = true; buzz(0.2, 0.3, 80); sound.tock(1); }
  function watch(dt, any) {
    draw(dt); phone.visible = false;
    if (!posted) { if (!asked && (t + dt > lasts() + TAIL * 0.8)) { asked = true; ask(); } return; }
    posted += dt; head.lastChild.textContent = `♥ ${Math.round(412 * (1 - Math.exp(-posted / 3)))}`;
    while (said < SAID.length && posted > 0.9 + said * 1.25) { const [who, text] = SAID[said++]; talk.append(line(['b', who], ['span', text])); if (talk.children.length > 4) talk.firstChild.remove(); sound.tock(0.4); }
    if (posted > 0.9 + SAID.length * 1.25 + 2.6 || (any && posted > 1)) done();
  }
  function shut() { if (C.on) zoom(0); C.on = false; ui.hidden = true; phone.visible = true; if (me) me.visible = false; shots = []; took = 0; }
  return C;
}
