// Half Step Square put to work (halfstep.js has the places and what is said, halfstepMesh.js the looks): the papers, the two halves of a story, Ottoline's mate in one, and four buskers who each start for a cap
// and turn out to be playing the same tune. main.js runs it beside Slack Line (slackfolk.js), through the same hooks: world() every frame, here() for what there is to do where you stand.
import * as THREE from 'three';
import { HALF, FOLK, BUSKERS, STROLLS, SHOPS, KIOSK, BENCHES, TOWER, FIRSTS, SECONDS, MATES, BPM, BEATS, PARTS, caseOf } from './halfstep.js';
import { halfStepMesh } from './halfstepMesh.js';
import { put, box, tube, rod, group } from './slacklineMesh.js';
import { bakeFlat } from './partMesh.js';
import { person, liveFar, act } from './peopleMesh.js';
import { DOORS, HALFSTEPS } from './mainstreet.js';
import { MAPS } from './maps.js';
import { quest } from './pay.js';

const PI = Math.PI, NEAR = 70, MID = [KIOSK.x, KIOSK.z], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'docs', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
// Names, clothes and words are made up.
export const WHO = {
  nell: { n: 'Hester', kit: kit({ head: 'mill-cap', top: 'thermal', over: 'cardigan', bottoms: 'work-pants' }), look: look({ skin: 4, hair: 'bun', hairColor: 'grey', height: 160 }) },
  fern: { n: 'Fern', kit: kit({ top: 'fair-isle', bottoms: 'jeans-rolled', eyes: 'wire-specs' }), look: look({ skin: 3, hair: 'curly', hairColor: 'auburn', height: 170 }), say: ['How does it end? Ask next door.'] },
  vern: { n: 'Vern', kit: kit({ top: 'breton', bottoms: 'jeans-rolled', eyes: 'wire-specs' }), look: look({ skin: 3, hair: 'curly', hairColor: 'auburn', beard: 'moustache', height: 170 }), say: ['How did it start? Don’t tell me.'] },
  ottoline: { n: 'Ottoline', kit: kit({ head: 'beret', top: 'wool-sweater', bottoms: 'work-pants' }), look: look({ skin: 1, hair: 'long', hairColor: 'white', height: 163 }), sit: true },
  black: { n: 'Abel', kit: kit({ top: 'tee-rust', over: 'chore-coat', bottoms: 'jeans-rolled' }), look: look({ skin: 5, hair: 'short', hairColor: 'grey', beard: 'full', height: 181 }), sit: true, say: ['Shh. Tuesday’s game.'] },
  white: { n: 'Lev', kit: kit({ head: 'beanie', top: 'hoodie-grey', bottoms: 'work-pants' }), look: look({ skin: 2, hair: 'shaggy', hairColor: 'dark', height: 176 }), sit: true, say: ['I’m winning.', 'I was winning.'] },
  perrin: { n: 'Perrin', kit: kit({ top: 'tee-cream', over: 'chore-coat', bottoms: 'jeans-rolled' }), look: look({ skin: 4, hair: 'afro', hairColor: 'black', height: 178 }), sign: 'The Long Move', under: 'cafe', say: ['Third refill. Same move.'] },
  olive: { n: 'Olive', kit: kit({ head: 'bandana', top: 'tee-mustard', bottoms: 'overalls' }), look: look({ skin: 2, hair: 'ponytail', hairColor: 'auburn', height: 166 }), sign: 'Half a Sandwich', under: 'sandwich', say: ['Yesterday’s half is behind you.'] },
  tub: { n: 'Dov', kit: kit({ head: 'straw-hat', top: 'flannel-green', bottoms: 'jeans-rolled' }), look: look({ skin: 1, hair: 'short', hairColor: 'black', beard: 'big', height: 187 }), what: 'the washtub', say: ['Two notes. Good ones.'] },
  banjo: { n: 'Juno', kit: kit({ top: 'tee-faded-black', bottoms: 'shortalls' }), look: look({ skin: 5, hair: 'curly', hairColor: 'black', height: 168 }), what: 'the banjo', say: ['Always feels like something’s missing.'] },
  squeeze: { n: 'Mirela', kit: kit({ top: 'thermal', over: 'fishing-vest', bottoms: 'work-pants' }), look: look({ skin: 3, hair: 'long', hairColor: 'dark', height: 171 }), what: 'the squeezebox', say: ['I only know the in-between bits.'] },
  saw: { n: 'Hob', kit: kit({ head: 'bucket', top: 'wool-sweater', bottoms: 'work-pants' }), look: look({ skin: 2, hair: 'buzz', hairColor: 'grey', beard: 'full', height: 174 }), sit: true, what: 'the saw', say: ['I built that shop. Well. Then I cut it.'] },
};
const PASSING = [
  [kit({ top: 'hoodie-grey', bottoms: 'jeans-rolled' }), look({ skin: 4, hair: 'curly', hairColor: 'black', height: 169 })], [kit({ head: 'pom-beanie', top: 'fair-isle', bottoms: 'work-pants' }), look({ skin: 1, hair: 'long', hairColor: 'auburn', height: 165 })],
  [kit({ top: 'tee-cream', over: 'transit-coat', bottoms: 'work-pants' }), look({ skin: 3, hair: 'short', hairColor: 'grey', beard: 'moustache', height: 180 })], [kit({ top: 'tee-rust', bottoms: 'shortalls' }), look({ skin: 5, hair: 'bun', hairColor: 'black', height: 172 })],
  [kit({ head: 'mill-cap', top: 'breton', bottoms: 'jeans-rolled', eyes: 'wire-specs' }), look({ skin: 2, hair: 'shaggy', hairColor: 'brown', height: 176 })],
];

export function createHalfStep(d) {
  const { state, scene, camera, sound } = d, S = state.halfstep ??= { mates: [], heard: 0, papers: 0 }, M = halfStepMesh(), Y = HALF.y; let t = 0, shownAt = '';
  scene.add(M.root); if (d.mirror !== undefined) M.root.traverse(o => { if (o.isMesh) o.layers.enable(d.mirror); });
  for (const [x, z, a] of BENCHES) d.activities.seat({ x, z, a, n: 'Half Step Square' });
  const you = () => d.activities.walker()?.position ?? d.bike, far = (x, z, q = you()) => Math.hypot(x - q.x, z - q.z);
  const folk = Object.entries(FOLK).map(([id, F]) => ({ id, F, ...WHO[id], me: null, i: 0, talk: 0 })), by = id => folk.find(w => w.id === id);
  for (const w of folk) if (w.sign) { const h = SHOPS.find(s => s.id === w.under), x = h.x + Math.sin(h.a) * (h.d / 2 + 1.2), z = h.z + Math.cos(h.a) * (h.d / 2 + 1.2); DOORS.push({ sign: w.sign, folk: true, x, z, b: { x, z }, shop: { ...HALFSTEPS[w.sign], who: { name: w.n, at: { walk: [w.F[0], w.F[1]] } } } }); }
  const say = (w, words) => { d.speak(w.n, words); w.talk = 1.4 + words.length * 0.05; }, chat = w => say(w, w.say[w.i++ % w.say.length]);

  // ---- The papers ----
  const island = id => MAPS[id].name;
  const PAPERS = [
    () => `${island('wheelhouse')} Echo: ECHO ASKS FOR QUIET`, () => `${island('highflange')} Times: ONE MAN CLAPS`, () => `${island('homespoke')} Almanac: RAIN, THEN CATS`, () => `${island('fourwinds')} Courier: RIDER GOES ALL THE WAY ROUND, ENDS UP WHERE THEY STARTED`,
    () => `${island('tutorial')} Bell: BRIDGE GOES UP. TOWN WAITS. BRIDGE GOES DOWN`, () => `${island('bridges')} Bee: TOWER CLOCK CORRECT AGAIN, BRIEFLY`,
    // And you, if you have done anything.
    () => S.mates.length ? `${island('bridges')} Bee: STRANGER BEATS OTTOLINE${S.mates.length > 1 ? `. ${S.mates.length} TIMES` : ''}` : null, () => { const n = Object.keys(state.ways ?? {}).length; return n > 1 ? `${island('bridges')} Bee: SOMEBODY HAS FOUND ${n} SHORT CUTS. TELLS NOBODY` : null; }, () => S.heard ? `${island('bridges')} Bee: FOUR BUSKERS HAD ONE SONG ALL ALONG` : null,
  ];
  function paper() { let w = null; for (let i = 0; i < PAPERS.length && !w; i++) w = PAPERS[S.papers++ % PAPERS.length](); d.toast(w, 5); sound.pickup?.(); const n = by('nell'); if (n.me) act(n.me, 'give'); if (S.papers < 3) say(n, 'Yesterday’s. It’s quieter that way.'); d.save(); }

  // ---- The two halves ----
  function first() { const i = Math.floor(Math.random() * FIRSTS.length); S.first = i === S.first ? (i + 1) % FIRSTS.length : i; d.toast(`“${FIRSTS[S.first]} …”`, 5); if (!S.told) say(by('fern'), 'How does it end? Ask next door.'); d.save(); }
  function second() { const i = Math.floor(Math.random() * SECONDS.length); S.second = i === S.second ? (i + 1) % SECONDS.length : i; const end = SECONDS[S.second]; if (S.first == null) { d.toast(`“… ${end}”`, 5); say(by('vern'), 'How did it start? Don’t tell me.'); return d.save(); }
    d.toast(`“${FIRSTS[S.first]} ${end}”`, 7); act(by('vern').me, 'laugh'); if (!S.told) { S.told = 1; d.earn(quest(1), 'A whole book.'); } S.first = null; d.save(); }

  // ---- Mate in one ----
  const SIGN = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  function picture(fen) {
    const c = document.createElement('canvas'), q = c.getContext('2d'), n = 34, e = 16; c.width = n * 8 + e; c.height = n * 8 + e; q.fillStyle = '#1e1e20'; q.fillRect(0, 0, c.width, c.height); q.textAlign = 'center'; q.textBaseline = 'middle';
    for (let i = 0; i < 8; i++) { for (let j = 0; j < 8; j++) { q.fillStyle = (i + j) % 2 ? '#a3765a' : '#ead9b8'; q.fillRect(e + i * n, j * n, n, n); } q.fillStyle = '#c9c4b8'; q.font = '600 11px system-ui'; q.fillText('abcdefgh'[i], e + (i + 0.5) * n, 8 * n + e / 2); q.fillText(String(8 - i), e / 2, (i + 0.5) * n); }
    q.font = '29px "Segoe UI Symbol", "Apple Symbols", "DejaVu Sans", serif'; q.lineWidth = 2.5; q.lineJoin = 'round'; let r = 0;
    for (const row of fen.split('/')) { let x = 0; for (const p of row) if (+p) x += +p; else { const w = p === p.toUpperCase(), g = SIGN[p.toLowerCase()] + '\uFE0E', X = e + (x + 0.5) * n, Z = (r + 0.54) * n; q.strokeStyle = w ? '#2a201a' : '#efe4cc'; q.fillStyle = w ? '#fffaf0' : '#231a15'; q.strokeText(g, X, Z); q.fillText(g, X, Z); x++; } r++; }
    return c.toDataURL();
  }
  let at = 0; const order = n => [[1, 0, 2], [2, 1, 0], [0, 2, 1]][n % 3];
  function chess() {
    const w = by('ottoline'), left = MATES.map((_, i) => i).filter(i => !S.mates.includes(i)), list = left.length ? left : MATES.map((_, i) => i), n = list[at % list.length], P = MATES[n];
    d.activities.menu(`Mate in one. You’re white.<img alt="" src="${picture(P.board)}" style="display:block;margin:10px auto 4px;border-radius:6px;max-width:100%">`, order(n).map(i => ({ label: P.moves[i][2], go: () => {
      if (i) { at++; sound.tock?.(0.5); if (w.me) act(w.me, 'shrug'); return say(w, ['He walks away.', 'Close. No.', 'Look again.'][n % 3]); }
      sound.tock?.(1); if (w.me) act(w.me, 'nod'); if (S.mates.includes(n)) { at++; return say(w, 'Still mate.'); }
      S.mates.push(n); say(w, S.mates.length === MATES.length ? 'You sit here now.' : ['Hm.', 'Oh, very good.', 'Rude.', 'Again.'][S.mates.length % 4]); d.earn(quest(S.mates.length === MATES.length ? 4 : 1), `Mate. ${S.mates.length} of ${MATES.length}.`); d.save();
    } })), { back: 'Think about it' });
  }

  // ---- The four, and the tune ----
  const on = {}, stage = {}, props = {}; let ear = null, beat = 0, begun = 0, up = {};
  const all = () => BUSKERS.every(id => on[id]);
  for (const id of BUSKERS) {
    const [x, z, a] = FOLK[id], g = group(scene, x, Y, z, a), q = props[id] = group(g); stage[id] = g;
    if (id === 'tub') { tube(g, 0.27, 0.33, 0.34, 0xa9b0b3, -0.42, 0.17, 0.32, 12); rod(g, [-0.2, 0.05, 0.3], [-0.1, 1.55, 0.34], 0.018, 0x9a744c); rod(g, [-0.42, 0.34, 0.32], [-0.1, 1.52, 0.34], 0.006, 0xeee6d0, 3); }
    if (id === 'banjo') { const b = group(q, 0.02, 1.02, 0.24); b.rotation.set(0.1, 0, -1.15); put(b, new THREE.CylinderGeometry(0.16, 0.16, 0.07, 14).rotateX(PI / 2), 0xf1e6cf); put(b, new THREE.TorusGeometry(0.16, 0.022, 5, 14), 0xc99a3a); box(b, 0.045, 0.6, 0.03, 0x5a3a22, 0, 0.42, 0.02); box(b, 0.07, 0.14, 0.03, 0x33241c, 0, 0.76, 0.02); }
    if (id === 'squeeze') for (const s of [-1, 1]) { const b = group(q, s * 0.2, 1.08, 0.3); box(b, 0.1, 0.34, 0.2, 0xb8432f, 0, 0, 0); for (let i = 0; i < 3; i++) box(b, 0.035, 0.32 - i * 0.02, 0.18, i % 2 ? 0x2a2422 : 0xf1e6cf, -s * (0.07 + i * 0.035), 0, 0); }
    if (id === 'saw') { const b = group(q, 0, 0.62, 0.36); box(b, 0.14, 0.62, 0.008, 0xc9d1d4, 0, 0.3, 0); box(b, 0.17, 0.13, 0.04, 0x8a5a34, 0, -0.04, 0); tube(g, 0.2, 0.2, 0.44, 0x9a744c, 0, 0.22, 0, 10); }
    for (const c of [...g.children]) if (c === q && id === 'squeeze') q.children.forEach(b => bakeFlat(b)); else if (c === q) bakeFlat(q);
  }
  function cap(w) {
    if (on[w.id]) return chat(w); if (state.caps < 1) return d.toast('One cap, and you have none.', 3);
    state.caps--; on[w.id] = true; sound.coin?.(); if (w.me) act(w.me, 'nod');
    if (BUSKERS.filter(id => on[id]).length === 1) { beat = 0; begun = 0; up = {}; }
    if (all() && !S.heard) { S.heard = 1; d.earn(quest(2), 'It was one song all along.'); } d.save();
  }
  // Each has a line of its own, louder as you come near; the notes are written a quarter of a second ahead.
  function voice(id, hz, when, long, vol, out) {
    const { ctx } = ear, g = ctx.createGain(), o = ctx.createOscillator(), end = when + long; let last = o; o.frequency.value = hz; g.connect(out);
    if (id === 'banjo') { o.type = 'sawtooth'; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(5200, when); f.frequency.exponentialRampToValueAtTime(700, when + 0.22); o.connect(f); last = f; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + 0.004); g.gain.exponentialRampToValueAtTime(vol * 0.004, when + 0.42); }
    else if (id === 'tub') { o.type = 'triangle'; o.frequency.setValueAtTime(hz * 1.12, when); o.frequency.exponentialRampToValueAtTime(hz, when + 0.06); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + 0.012); g.gain.exponentialRampToValueAtTime(vol * 0.01, end); }
    else if (id === 'squeeze') { o.type = 'sawtooth'; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1700; o.connect(f); last = f; const b = ctx.createOscillator(); b.type = 'sawtooth'; b.frequency.value = hz * 1.006; b.connect(f); b.start(when); b.stop(end + 0.1); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + 0.05); g.gain.setTargetAtTime(0, end - 0.08, 0.04); }
    else { o.type = 'sine'; const v = ctx.createOscillator(), k = ctx.createGain(); v.frequency.value = 5.6; k.gain.value = hz * 0.011; v.connect(k).connect(o.frequency); v.start(when); v.stop(end + 0.4); o.frequency.setValueAtTime(hz * 0.955, when); o.frequency.exponentialRampToValueAtTime(hz, when + 0.13); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + 0.16); g.gain.setTargetAtTime(0, end - 0.1, 0.12); }
    last.connect(g); o.start(when); o.stop(end + 0.5); o.onended = () => g.disconnect();
  }
  const VOL = { tub: 0.34, banjo: 0.13, squeeze: 0.035, saw: 0.13 };
  function play(dt, away) {
    const any = BUSKERS.some(id => on[id]); if (any && away > 95) { for (const id of BUSKERS) on[id] = false; }
    if (any) beat += dt * BPM / 60;
    if (any && !ear) { const l = sound.line?.(); if (l) { ear = { ...l, out: {} }; for (const id of BUSKERS) { const g = l.ctx.createGain(), p = l.ctx.createStereoPanner(); g.gain.value = 0; g.connect(p).connect(l.to); ear.out[id] = { g, p }; } } }
    if (!ear) return; const now = ear.ctx.currentTime, yaw = Math.atan2(...(e => [e.x, e.z])(camera.getWorldDirection(new THREE.Vector3())));
    for (const id of BUSKERS) { const [x, z] = FOLK[id], f = far(x, z), o = ear.out[id], a = Math.atan2(x - you().x, z - you().z) - yaw; o.g.gain.setTargetAtTime(on[id] ? Math.min(1, 7 / (f + 3)) * clamp(1.5 - f / 60) : 0, now, 0.25); o.p.pan.setTargetAtTime(clamp(-Math.sin(a) * Math.min(1, f / 6) * 0.7, -0.7, 0.7), now, 0.1); }
    if (!any || dt <= 0) { begun = 0; return; }
    // Where the tune stands by the sound's own clock, begun with whoever was first.
    const spb = 60 / BPM; if (!begun) { begun = now + 0.12; beat = -0.12 / spb; for (const id of BUSKERS) up[id] = 0; } const real = (now - begun) / spb; if (Math.abs(real - beat) > 0.6) beat = real; const to = real + 0.3 / spb;
    for (const id of BUSKERS) { let k = up[id] ?? 0; const L = PARTS[id], when = i => Math.floor(i / L.length) * BEATS + L[i % L.length][0]; while (when(k) < real - 0.05) k++; for (; when(k) < to; k++) if (on[id]) { const [, midi, long] = L[k % L.length]; voice(id, 440 * 2 ** ((midi - 69) / 12), Math.max(now, begun + when(k) * spb), long * spb, VOL[id], ear.out[id].g); } up[id] = k; }
  }
  // Hands to what they hold, in time with it.
  function hands(w) { const k = on[w.id] ? 1 : 0, b = Math.max(0, beat), tap = Math.abs(Math.sin(b * PI)) * k, sway = Math.sin(b * PI / 2) * k;
    if (w.id === 'banjo') return [[-0.1, 1.0 + 0.05 * Math.sin(b * PI * 4) * k, 0.33], [0.46, 1.28 + 0.02 * sway, 0.28]]; if (w.id === 'tub') return [[-0.3, 0.92 + 0.08 * Math.max(0, Math.sin(b * PI)) * k, 0.36], [-0.1, 1.5, 0.36]];
    if (w.id === 'squeeze') { const s = 0.05 * Math.sin(b * PI) * k; props.squeeze.children.forEach((q, i) => { q.position.x = (i ? 1 : -1) * (0.19 + s); }); return [[-0.26 - s, 1.08, 0.3], [0.26 + s, 1.08, 0.3]]; }
    props.saw.children[0].rotation.x = 0.1 + 0.14 * sway; return [[0.02 + 0.03 * sway, 1.2, 0.4], [0.16 + 0.12 * Math.sin(b * PI / 2) * k, 0.92, 0.46]]; }

  // ---- Who is about ----
  const strolls = PASSING.map(([k, l], i) => { const P = STROLLS[i % STROLLS.length], L = [0]; for (let j = 1; j < P.length; j++) L.push(L.at(-1) + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1])); return { k, l, P, L, s: i < 4 ? i * 4 : L.at(-1) * 0.7, dir: i % 2 ? 1 : -1, wait: 0, me: null }; });
  const leave = w => { if (w.me) { w.me.removeFromParent(); w.me.geometry?.dispose?.(); w.me = null; } };
  const gone = new Set();       // out of the way of a story that has them somewhere else
  function people(dt, p, open) {
    const eye = [p.x, p.y + 1.55, p.z]; let made = 0;
    for (const w of folk) {
      const [x, z, a] = w.F, f = Math.hypot(x - p.x, z - p.z), want = f < NEAR && open && !gone.has(w.id); if (stage[w.id]) stage[w.id].visible = want;
      if (!want) { if (f > NEAR + 15 || !open || gone.has(w.id)) leave(w); else if (w.me) w.me.visible = false; continue; }
      if (!w.me) { if (made++) continue; w.me = person({ kit: w.kit, look: w.look }); scene.add(w.me); } w.me.visible = true; w.talk = Math.max(0, w.talk - dt);
      const near = f < 5, busk = stage[w.id], pair = w.id === 'black' ? 0 : w.id === 'white' ? 1 : -1, mine = pair >= 0 && Math.floor(t / 7) % 2 === pair, r = mine ? clamp(Math.sin((t % 7 - 4.6) / 1.6 * PI)) * (t % 7 > 4.6 && t % 7 < 6.2 ? 1 : 0) : 0;
      if (near && !w.met && !w.sit && !busk) { w.met = true; act(w.me, 'wave'); } if (f > 25) w.met = false;
      const face = [x + Math.sin(a), Y + 0.8, z + Math.cos(a)];
      liveFar(w.me, dt, { x, y: Y, z, face: a, look: near && pair < 0 ? eye : pair >= 0 || w.id === 'ottoline' ? face : null, talk: w.talk > 0, ...(w.sit ? { sit: 1, seat: 0.46 } : null), ...(busk ? { hands: hands(w) } : pair >= 0 ? { hands: [r > 0 ? [-0.05, 0.86 + 0.12 * Math.sin(r * PI), 0.35 + 0.35 * r] : [-0.14, 0.72, 0.3], [0.16, 0.98, 0.3]] } : null) }, f);
    }
    for (const w of strolls) {
      let j = 1; while (j < w.L.length - 1 && w.L[j] < w.s) j++; const k = (w.s - w.L[j - 1]) / (w.L[j] - w.L[j - 1]), [ax, az] = w.P[j - 1], [bx, bz] = w.P[j], x = ax + (bx - ax) * k, z = az + (bz - az) * k, f = Math.hypot(x - p.x, z - p.z), listen = all() && far(...MID, { x, z }) < 15, stop = listen || f < 1.7 || w.wait > 0;
      if (f > NEAR || !open) { if (f > NEAR + 15 || !open) leave(w); else if (w.me) w.me.visible = false; } else { if (!w.me) { if (made++) continue; w.me = person({ kit: w.k, look: w.l }); scene.add(w.me); } w.me.visible = true;
        if (listen && Math.random() < dt * 0.25) act(w.me, Math.random() < 0.5 ? 'cheer' : 'nod');
        liveFar(w.me, dt, { x, y: Y, z, face: listen ? Math.atan2(MID[0] - x, MID[1] - z) : Math.atan2((bx - ax) * w.dir, (bz - az) * w.dir), look: f < 4 ? eye : null }, f); }
      w.wait -= dt; if (!stop) { w.s += w.dir * 1.15 * dt; if (w.s <= 0 || w.s >= w.L.at(-1)) { w.s = clamp(w.s, 0, w.L.at(-1)); w.dir = -w.dir; w.wait = 3 + Math.random() * 6; } }
    }
  }

  return {
    marks: () => [{ x: MID[0], z: MID[1], color: '#9e4a38', icon: '♟️', kind: 'places', label: 'Half Step Square' }],
    here(x, z) {
      if (Math.hypot(x - MID[0], z - MID[1]) > 32) return []; const out = [], add = (w, reach, name, say, label, go, more) => { const q = Math.hypot(w.F[0] - x, w.F[1] - z); if (w.me?.visible && q < reach) out.push({ q, name, say, label, go, ...more }); }, busy = id => on[id];
      add(by('nell'), 3, 'Hester', 'reads a paper', 'read a paper', paper); add(by('fern'), 2.6, 'First Half', 'opens a book', 'open a book', first); add(by('vern'), 2.6, 'Second Half', 'opens a book', 'open a book', second); add(by('ottoline'), 3.3, 'Ottoline', 'sits down to play', 'mate in one', chess);
      for (const id of BUSKERS) { const w = by(id); add(w, 3.4, w.n, busy(id) ? `talks to ${w.n}` : `drops 1 cap for ${w.what}`, busy(id) ? `talk to ${w.n}` : `${w.what}, 1 cap`, () => cap(w)); }
      for (const id of ['black', 'white']) add(by(id), 1.9, by(id).n, `talks to ${by(id).n}`, `talk to ${by(id).n}`, () => chat(by(id)));
      for (const id of ['perrin', 'olive']) { const w = by(id); add(w, 3.3, w.n, `talks to ${w.n}`, `talk to ${w.n}`, () => chat(w), { shop: () => d.activities.openShop(w.sign) }); }
      return out.sort((a, b) => a.q - b.q);
    },
    near() {      // (as slackfolk.js, and dressed here, for the scenes)
      if (!(M.root.visible = far(...MID, camera.position) < 520)) return false;
      const sky = d.day(), h = state.clock ?? 12, snow = clamp(d.snowLies()), key = `${Math.floor(h * 60)} ${snow.toFixed(1)}`; M.look(1 - sky.day, sky.day); if (key !== shownAt) { shownAt = key; M.clock(h); M.snow(snow); } return true;
    },
    world(dt) {
      t += dt; const away = far(...MID, camera.position), close = this.near(); if (!close) { for (const id of BUSKERS) stage[id].visible = false; return play(dt, away); }
      const h = state.clock ?? 12;
      people(dt, you(), !state.settings?.daynight || h > 6.5 && h < 23); play(dt, away);
    },
    // For a story, and for tests.
    hide(id, yes = true) { gone[yes ? 'add' : 'delete'](id); }, folk, on, cap: id => cap(by(id)), chess, paper, first, second, mesh: M, who: id => by(id)?.me ?? null, heard: () => all(), TOWER,
  };
}
