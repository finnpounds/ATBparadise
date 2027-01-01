// The people behind the newest things at work (newfolk.js has who they are, their words and the rules): their jobs run, and what the jobs need drawn. They are walked and drawn by goingabout.js like the others who
// go round the island, and talking to one (main.js talk) comes here first. No cards: they speak, the goal is on the goal line, and a job is over where it is done. Nothing is made until a job is on and near.
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import * as F from './newfolk.js';
import { bakeFlat } from './partMesh.js';
import { person, live, act } from './peopleMesh.js';
import { flagRing, junk } from './skyjobsMesh.js';
import { CARRIERS } from './carriers.js';

const hyp = Math.hypot, GROUP = 'Side jobs', lam = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const put = (g, geo, c, x, y, z) => { const o = new THREE.Mesh(geo, lam(c)); o.position.set(x, y, z); g.add(o); return o; }, box = (g, w, h, d, c, x, y, z) => put(g, new THREE.BoxGeometry(w, h, d), c, x, y, z);
function bagMesh() {
  const g = new THREE.Group(), b = put(g, new THREE.SphereGeometry(0.42, 9, 7), 0xd9c08a, 0, 0.4, 0); b.scale.set(1, 1.15, 1); put(g, new THREE.CylinderGeometry(0.1, 0.2, 0.24, 8), 0xd9c08a, 0, 0.95, 0); put(g, new THREE.TorusGeometry(0.13, 0.035, 5, 9).rotateX(Math.PI / 2), 0xb43a2c, 0, 0.9, 0);
  put(g, new THREE.SphereGeometry(1.15, 12, 5, 0, 6.283, 0, 1.25), 0xf4efe0, 0, 2.2, 0); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4, o = put(g, new THREE.CylinderGeometry(0.012, 0.012, 1.95, 3), 0xe8e6e0, 0.52 * Math.sin(a), 1.75, 0.52 * Math.cos(a)); o.rotation.set(0.52 * Math.cos(a), 0, -0.52 * Math.sin(a)); }
  return bakeFlat(g);
}
// What a pilot looks for: a pole well over the treetops with long bright flags on it.
function mastMesh() {
  const g = new THREE.Group(); put(g, new THREE.CylinderGeometry(0.07, 0.13, 19, 6), 0xf4efe0, 0, 9.5, 0); for (const [y, c] of [[18.2, 0xe0522f], [16.2, 0xf4efe0], [14.2, 0xe0522f]]) { const o = put(g, new THREE.ConeGeometry(0.85, 4.4, 4), c, 2.25, y, 0); o.scale.z = 0.12; o.rotation.set(0, 0, -Math.PI / 2); } return bakeFlat(g);
}
function pumpkinMesh(k) {
  const g = new THREE.Group(), r = 0.42 + 0.09 * (k % 3); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, o = put(g, new THREE.SphereGeometry(r * 0.62, 7, 6), i % 2 ? 0xe07a1f : 0xd56c18, Math.sin(a) * r * 0.55, r * 0.42, Math.cos(a) * r * 0.55); o.scale.set(1, 1.15, 1); }
  const s = put(g, new THREE.CylinderGeometry(0.045, 0.075, 0.24, 5), 0x5d7a3a, 0, r * 1.2, 0); s.rotation.z = 0.35; return bakeFlat(g);
}
function signMesh() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#2f5a45'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#d9b45a'; g.lineWidth = 8; g.strokeRect(10, 10, 236, 140); g.fillStyle = '#f4efe0'; g.textAlign = 'center'; g.font = '700 46px Georgia, serif'; g.fillText('The', 128, 62); g.fillText('Dry Dog', 128, 118);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const o = new THREE.Group(); box(o, 1.3, 0.84, 0.07, 0x5e4a34, 0, 0, 0); for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.78), new THREE.MeshLambertMaterial({ map })); f.position.z = s * 0.04; f.rotation.y = s > 0 ? 0 : Math.PI; o.add(f); } return o;
}
// Number four's door, the one that sticks, stood up in its frame in the water.
function doorMesh() {
  const g = new THREE.Group(); for (const s of [-1, 1]) box(g, 0.14, 3.2, 0.2, 0xe9e4d6, s * 0.56, 0.45, 0); box(g, 1.4, 0.16, 0.24, 0xe9e4d6, 0, 2.1, 0); box(g, 1, 2.6, 0.08, 0xb43a2c, 0, 0.75, 0); for (const y of [0.75, 1.5]) for (const s of [1, -1]) box(g, 0.7, 0.5, 0.03, 0x96301f, 0, y, s * 0.05);
  for (const s of [1, -1]) { put(g, new THREE.SphereGeometry(0.06, 7, 6), 0xe0b84e, 0.38, 1.05, s * 0.1); box(g, 0.05, 0.3, 0.03, 0xe0b84e, s * 0.05, 1.8, s * 0.065); box(g, 0.24, 0.05, 0.03, 0xe0b84e, 0, 1.78, s * 0.065); const four = box(g, 0.05, 0.2, 0.03, 0xe0b84e, -s * 0.06, 1.87, s * 0.065); four.rotation.z = -s * 0.45; } return bakeFlat(g);
}
// The gauge on the boiler: a dial with its green, and the bread beside it getting browner.
function gauge() {
  const el = document.createElement('canvas'); el.width = 320; el.height = 200; el.style.cssText = 'position:fixed;left:50%;top:70px;width:160px;height:100px;transform:translateX(-50%);display:none;pointer-events:none;z-index:5'; document.body.appendChild(el); const g = el.getContext('2d'), A = p => Math.PI * (1 + p);
  return { el, draw(S) {
    g.clearRect(0, 0, 320, 200); g.lineCap = 'butt'; g.beginPath(); g.arc(110, 130, 98, Math.PI, 0); g.closePath(); g.fillStyle = 'rgba(247,243,230,.95)'; g.fill();
    for (const [a, b, c] of [[0.03, F.STEAM.low, '#9db4c0'], [F.STEAM.low, F.STEAM.high, '#4f9a4a'], [F.STEAM.high, 0.97, '#c4412f']]) { g.beginPath(); g.strokeStyle = c; g.lineWidth = 20; g.arc(110, 130, 82, A(a), A(b)); g.stroke(); }
    const a = A(S.p) + (S.p > F.STEAM.high ? 0.03 * Math.sin(S.t * 60) : 0); g.beginPath(); g.strokeStyle = '#2f3438'; g.lineWidth = 7; g.lineCap = 'round'; g.moveTo(110, 126); g.lineTo(110 + 76 * Math.cos(a), 126 + 76 * Math.sin(a)); g.stroke(); g.beginPath(); g.fillStyle = '#2f3438'; g.arc(110, 126, 11, 0, 7); g.fill();
    const good = Math.min(1, S.good / Math.max(5, S.t * F.STEAM.share)), hot = Math.min(1, S.hot / F.STEAM.burnt), mix = (p, q, k) => Math.round(p + (q - p) * k), base = [mix(250, 214, good), mix(238, 150, good), mix(205, 70, good)], c = base.map((v, i) => mix(v, [52, 38, 30][i], hot * hot));
    g.fillStyle = `rgb(${c})`; g.strokeStyle = '#7d5530'; g.lineWidth = 6; g.beginPath(); g.roundRect(236, 60, 68, 72, 8); g.fill(); g.stroke(); g.beginPath(); g.ellipse(270, 58, 38, 18, 0, Math.PI, 0); g.fill(); g.stroke();
  } };
}

// from: what main.js lends. you() { x, y, z }, by(id) their place on their round, toast, sound, pay(caps, words), save, changed(), track(id), planes, carriers (or null), quiet touch().
export function createNewFolk(from) {
  const { scene, state, sound, toast } = from, here = F.folkHere(), J = Object.fromEntries(here.map(p => [p.job.id, p])), say = (p, t, s = 6) => toast(`${p.name}: “${t}”`, s), is = id => !!J[id] && F.on(state, J[id]), K = id => F.kept(state, J[id].id);
  const near = (q, r) => { const u = from.you(); return hyp(q.x - u.x, q.z - u.z) < r; }, show = (o, want, make) => { if (o && !want) { junk(o); return null; } return o ?? (want ? make() : null); }, set = (o, x, y, z, a = 0) => { o.position.set(x, y, z); o.rotation.y = a; scene.add(o); return o; };
  let T = 0, glow = 0;
  function done(id, words, note) { const p = J[id], pay = F.finish(state, p); from.pay(pay, note); say(p, words, 7); sound.caps(); from.changed(); from.save(); }

  // ---- The mail ----
  const flags = [], bags = []; let wasHeld = false, wait = 0, told = false;
  function drop(hold, at) {
    if (!is('mail') || !from.planes.on()) { wasHeld = hold; told &&= from.planes.on(); return; }
    if (!told) { told = true; toast('□ or G drops a mailbag. Go low, over the flags.', 6); }
    const b = F.nearestBox(at.x, at.z, K('mail').got), up = at.y - world.height(at.x, at.z), auto = from.touch() && b && b.d < 45 && up < 60;     // (a phone has no button for it: over the box it goes by itself)
    if ((hold && !wasHeld || auto) && wait <= 0 && up > F.MAIL.high) { wait = 0.7; bags.push({ ...at, y: at.y - 1.2, vy: Math.min(0, at.vy ?? 0), o: set(bagMesh(), at.x, at.y, at.z), t: 0 }); sound.whoosh?.(); }
    wasHeld = hold;
  }
  const WELL = ['That’s one. They’ll say it came early. It didn’t.', 'Two. I’d have circled.', 'That’s the post. Sit down, have a biscuit.'];
  function delivered(i, by) {
    const k = K('mail'); k.got |= 1 << i; const n = F.boxes().filter((_, q) => k.got & 1 << q).length; sound.ting(880, 0.12); from.changed();
    if (n === F.boxes().length) return done('mail', WELL[2], 'All three mailboxes full');
    say(J.mail, by ? 'By bike? It counts. Don’t tell the plane.' : WELL[n - 1], 5); from.save();
  }
  function mailNow(dt) {
    wait -= dt; const go = is('mail'), got = go ? K('mail').got : 0;
    if (go || flags.length) F.boxes().forEach((m, i) => { flags[i] = show(flags[i], go && !(got & 1 << i) && near(m, 900), () => { const o = flagRing(m, 7, 8, world.height), pole = mastMesh(); pole.position.set(1.4, 0, 0); o.add(pole); return set(o, m.x, world.height(m.x, m.z), m.z); }); });
    if (go && !from.planes.on()) { const u = from.you(), q = F.nearestBox(u.x, u.z, got); if (q && q.d < F.MAIL.hand && Math.abs(u.y - world.height(q.m.x, q.m.z)) < 4) delivered(q.i, true); }
    for (let i = bags.length - 1; i >= 0; i--) {
      const b = bags[i]; b.t += dt;
      if (!b.down) { const v = b.vy; if (F.fall(b, dt)) { b.down = true; b.t = 0; v < -3 && (b.wet ? sound.splash?.() : sound.land?.(0.3)); const q = is('mail') && F.nearestBox(b.x, b.z, K('mail').got); if (q && q.d < F.MAIL.near) delivered(q.i); else if (q) say(J.mail, b.wet ? 'In the water. That’s sea mail.' : q.d < 70 ? 'Close. Somebody’s hedge has post.' : 'That’s a field. The field says thanks.', 4); } b.o.rotation.set(0.25 * Math.sin(b.t * 3), 0, 0.25 * Math.cos(b.t * 2.6)); }
      else if (b.t > 12) { junk(b.o); bags.splice(i, 1); continue; }
      b.o.position.set(b.x, b.y, b.z);
    }
  }

  // ---- The pumpkins ----
  const gourds = [], ROUND = ['One. That’s Doris.', 'Two! That one bites. It doesn’t, it’s a pumpkin.', 'Three. Halfway, if you round up.', 'Four. The last one’s the clever one.'];
  function pumpkinsNow() {
    const go = is('pumpkins'); if (!go && !gourds.length) return;
    const got = go ? K('pumpkins').got : 0;
    F.pumpkins().forEach((q, i) => {
      gourds[i] = show(gourds[i], go && !(got & 1 << i) && near(q, 260), () => set(pumpkinMesh(i), q.x, q.y, q.z, i));
      if (!gourds[i]) return; gourds[i].position.y = q.y - 0.12 + 0.05 * Math.sin(T * 1.7 + i * 2); gourds[i].rotation.set(0.12 * Math.sin(T * 1.3 + i), i + T * 0.12, 0.12 * Math.cos(T * 1.1 + i));
      if (!near(q, F.PUMPKIN.near)) return;
      junk(gourds[i]); gourds[i] = null; const k = K('pumpkins'); k.got |= 1 << i; sound.dip(0, 3, 1); sound.ting(520 + 90 * i, 0.1); from.changed();
      const n = F.pumpkins().filter((_, j) => k.got & 1 << j).length; if (n >= F.pumpkins().length) done('pumpkins', 'That’s all five! They look taller. Do they look taller?', 'All the pumpkins home'); else { say(J.pumpkins, ROUND[n - 1], 4); from.save(); }
    });
  }

  // ---- The Kettle: Cornelia aboard whenever you cross, and toast if it is on. She is a person on her round again once you have left her ----
  const kettle = CARRIERS.find(c => c.kind === 'steamer'), captain = here.find(p => p.id === 'cornelia'); let cap = null, steam = null, dial = null;
  function kettleNow(dt) {
    if (!captain || !kettle) return;
    const p = from.by('cornelia'), r = from.carriers?.riding(), riding = r?.c === kettle; if (!p) return;
    if (riding && !p.aboard && !p.gone) { p.aboard = p.held = true; if (!cap) { cap = person(captain); kettle.m.add(cap); } cap.visible = true; }
    if (p.aboard) {
      const m = kettle.m.position, u = from.you(); Object.assign(p, { x: m.x, z: m.z });
      live(cap, dt, { x: 0.78, y: 0, z: -2.35, face: 0, hands: [null, null] });
      if (!riding && hyp(m.x - u.x, m.z - u.z) > 70) { p.aboard = p.held = false; cap.visible = false; const s = p.stops.find(q => q.ref === 'thing') ?? p.stops[0]; Object.assign(p, { i: p.stops.indexOf(s), way: null, to: null, t: 0, x: s.x, z: s.z, face: s.face }); if (kettle.s > 1) kettle.s = 0; }
    }
    if (riding && r.phase === 'go' && is('toast') && cap?.visible) {
      if (!steam) { steam = F.createSteam(); dial ??= gauge(); dial.el.style.display = 'block'; }
      const was = steam.whistles; steam.step(dt, r.hurry > 0.5); dial.draw(steam); if (steam.whistles > was) { sound.kettle?.(1.6); if (steam.whistles === 1) say(captain, 'That’s the whistle. That’s her saying ease off.', 3); }
    } else if (steam) {
      const how = steam.toast(); steam = null; dial.el.style.display = 'none'; if (!r && !near(kettle.ends[1], 25) && !near(kettle.ends[0], 25)) return;
      act(cap, how === 'golden' ? 'cheer' : 'shrug');
      if (how === 'golden') done('toast', 'Golden. Look at that. You can have the corner.', 'Toast, golden'); else say(captain, how === 'burnt' ? 'That’s charcoal. We’ll call it the first one. Back the other way?' : 'That’s bread. It’s warm, but it’s bread. Stoke her a bit more going back.', 7);
    }
  }

  // ---- The drone's flips ----
  let had = null;
  function flipsNow() {
    if (!is('flips')) { had = null; return; }
    const p = from.planes.plane(), n = state.glides?.plane?.flips ?? 0; if (!p || p.kind !== 'flatpedal') { had = null; return; }
    if (had !== null && n > had) { const k = K('flips'); k.got = Math.min(F.FLIPS, (k.got || 0) + n - had); from.changed(); if (k.got >= F.FLIPS) done('flips', 'Two! Did you see its little lights? It’s going to be unbearable.', 'The drone can flip'); else { say(J.flips, 'There! Now it wants another. Don’t you? It does.', 5); from.save(); } }
    had = n;
  }

  // ---- The village: the sign on its chimney, the door at number four, the rope in the steeple ----
  const V = F.village(), bits = { sign: null, door: null }; let bubbles = null;
  function villageNow(dt) {
    if (!V || !J.sign) return;
    const close = near(V.bell, 380);
    bits.sign = show(bits.sign, close && !state.newfolk?.euphemia?.done, () => { const o = set(signMesh(), V.sign.x, V.sign.y + V.sign.up + 0.55, V.sign.z, V.sign.turn); o.rotation.z = 0.16; return o; });
    bits.door = show(bits.door, close, () => set(doorMesh(), V.door.x, V.door.y - 0.35, V.door.z, V.door.turn + 0.3)); if (bits.door) { bits.door.position.y = V.door.y - 0.35 + 0.04 * Math.sin(T * 1.2); bits.door.rotation.z = 0.05 + 0.025 * Math.sin(T * 0.9); }
    if (is('sign') && near(V.sign, F.REACH)) { sound.dip(0, 3, 1); done('sign', 'The Dry Dog! Would you look at that. Well, that’s the new place named.', 'The pub sign, up out of the lake'); }
    if (is('door') && near(V.door, F.REACH)) { for (let i = 0; i < 3; i++) setTimeout(() => sound.tone?.({ type: 'triangle', freq: 130, to: 90, len: 0.09, vol: 0.3 }), 260 * i); setTimeout(() => { for (let i = 0; i < 2; i++) setTimeout(() => sound.tone?.({ type: 'triangle', freq: 95, to: 70, len: 0.11, vol: 0.2 }), 300 * i); }, 1500); glow = 25; bubbles = 6; done('door', 'Did something knock back? I heard that from here. Come away. No, stay. No.', 'Knocked at number four'); }
    if (is('bell') && near(V.bell, F.REACH + 1.5)) { for (let i = 0; i < 6; i++) setTimeout(() => sound.farBell?.(294, 0, 8), 1700 * i); glow = 60; done('bell', 'That’s her! She’s flat. She was always flat. Oh, look, the lamps have come on.', 'The drowned bell, rung'); }
    if (bubbles > 0 && (bubbles -= dt) % 0.4 < dt) sound.dip(0, 6, 0);
    glow = Math.max(0, glow - dt);
  }

  const count = (id, of) => { let n = 0; for (let g = K(id).got || 0; g; g >>= 1) n += g & 1; return `${n} of ${of}`; };
  const next = p => { const id = p.job.id, u = from.you(); if (id === 'mail') return F.nearestBox(u.x, u.z, K('mail').got)?.m; if (id === 'pumpkins') return F.pumpkins().filter((_, i) => !(K('pumpkins').got & 1 << i)).sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0];
    if (id === 'toast') return kettle ? kettle.ends.slice().sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0] : null; if (id === 'flips') return p.here(); return V?.[id]; };
  const notes = { mail: () => from.planes.on() ? `${count('mail', 3)} · □ or G drops a bag` : `${count('mail', 3)} · by any plane, or by bike if you like`, pumpkins: () => `${count('pumpkins', F.pumpkins().length)} · take an airboat, and bump into them`, toast: () => 'Cross on the Kettle, the needle in the green', flips: () => `${K('flips').got || 0} of ${F.FLIPS} · up high on the drone, hold ✕ or F and lean`, sign: () => 'On the chimney of the biggest roof in the lake', door: () => 'The red door in the lake', bell: () => 'The steeple in the lake' };
  return {
    here, talk(id) { const p = here.find(q => q.id === id), r = p && F.talk(state, p); if (!r) return null; if (r.start) { from.changed(); from.track(`folk:${p.job.id}`); } from.save(); return r.say; },
    drop, light: () => Math.min(1, glow / 4), steam: () => steam, bags,
    missions: () => here.flatMap(p => { const k = state.newfolk?.[p.id], at = from.by(p.id); if (F.on(state, p)) { const q = next(p); return [{ id: `folk:${p.job.id}`, group: GROUP, title: p.job.title, note: notes[p.job.id](), at: q ? { x: q.x, z: q.z } : null }]; } return k?.done || !at?.ready || at.gone ? [] : [{ id: `folk:${p.job.id}`, group: GROUP, title: `Meet ${p.name}`, note: p.does, at: { x: at.x, z: at.z }, later: true }]; }),
    frame(dt) { if (!here.length) return; T += dt; if (J.mail) mailNow(dt); if (J.pumpkins) pumpkinsNow(); kettleNow(dt); if (J.flips) flipsNow(); villageNow(dt); },
  };
}
