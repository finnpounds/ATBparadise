// The trick guide's page: each trick is played once by the game's rules (kendama.js) and posed by the game's own drawing (kenMesh.js), kept frame by
// frame, and shown from there, so it can be stopped, slowed and turned. Nothing here decides how a trick looks.
import * as THREE from 'three';
import * as KD from '../../src/kendama.js';
import { HAND, kenModel, kenPose, kenEvent, poseKen, hangString, springTo } from '../../src/kenMesh.js';
import { drawCord } from '../../src/kenModel.js';
import { layHand } from '../../src/handheld.js';
import { makeOwnHand } from '../../src/riderMesh.js';
import { makeArmParts, bend, SHOULDER, PAST } from '../../src/ownarm.js';
import { play as doStep, GO } from '../kenways.mjs';
import { TREE, BRANCHES } from './tree.js';

const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), FPS = 120;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ---- The stage ----
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, preserveDrawingBuffer: true });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.02, 30);
scene.background = new THREE.Color(0x8fcbe0);
scene.add(new THREE.HemisphereLight(0xeaf6ff, 0xb39a78, 2.1));
const sun = new THREE.DirectionalLight(0xfff1d8, 2.6); sun.position.set(-1.2, 4, 1.4); scene.add(sun);
const model = kenModel(0xc8281f, true); scene.add(model.g);
const lam = color => new THREE.MeshLambertMaterial({ color }), skin = lam(0xd9a47c), cloth = lam(0x35507a);
const fist = makeOwnHand(1, skin, skin), arm = makeArmParts(scene, { skin, cloth, sleeve: 0.35 }); scene.add(fist);
// Whoever is playing, faintly, so you can tell which way round it all is.
const who = new THREE.Group(), faint = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false });
const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 18), faint), nose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 10).rotateX(Math.PI / 2), faint), trunk = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.36, 6, 20), faint);
head.position.set(0, 1.64, -0.03); head.scale.y = 1.2; nose.position.set(0, 1.62, 0.09); trunk.position.set(0, 1.17, -0.08); trunk.scale.z = 0.7; who.add(head, nose, trunk); scene.add(who);
// Where the tama and the tip of the spike have been.
const path = color => { const l = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color })); l.frustumCulled = false; scene.add(l); return l; };
const tamaPath = path(0xc8281f), tipPath = path(0x17191d);

// ---- A trick, played once ----
const WAS = { t: '✕', f: '□', g: '△', H: '△', K: '△', s: 'R1', d: 'L2', p: '◯', P: '◯', Q: '◯', W: '◯', b: 'R ◀', r: 'R ▶' };
const kept = new Map();
function film(t) {
  if (kept.has(t.id)) return kept.get(t.id);
  const k = KD.createKendama({ rand: () => 0.5 }), S = kenPose(), dt = 1 / FPS, feet = V(), F = { frames: [], presses: [], lands: [], steps: [] };
  Object.assign(k, { state: `${t.grip}_grip`, y: KD.HANG[t.grip], swing: 0, swingV: 0 });
  let up = 0, upV = 0, keep = false;
  const go = i => {
    const input = { x: 0, y: 0, toss: false, flip: false, alt: false, ...i }, events = k.step(dt, input), at = F.frames.length;
    for (const e of events) {
      kenEvent(e, k, S);
      if (keep && (e.type === 'land' || e.type === 'miss' || e.type === 'line')) F.lands.push({ at, name: e.type === 'miss' ? `Missed: ${e.why}` : e.name });
    }
    const K = poseKen(k, S, feet, 0, dt, { x: input.x }), { hf, H0 } = K;
    [up, upV] = springTo(up, upV, K.look, 9, dt);
    hangString(model.string, model.rope, K.tie, K.tamaAt, dt, S, K);
    if (!keep) return;
    const mine = hf(feet, [0, 1.62 + S.eye, 0]), heel = K.palm.at.clone().addScaledVector(K.palm.z, -0.052), shoulder = hf(mine, SHOULDER), pole = hf(heel, [0.2, -0.24, -0.3]).sub(shoulder);
    const elbow = bend(shoulder, heel, pole).clone();
    if (i.button && F.presses.at(-1)?.b !== i.button || i.button && at - F.presses.at(-1).to > 1) F.presses.push({ at, to: at, b: i.button, inward: !!i.inward }); else if (i.button) F.presses.at(-1).to = at;
    F.frames.push({ ken: K.kenAt.clone(), kq: K.kenQ.clone(), tama: K.tamaAt.clone(), tq: K.tamaQ.clone(), rope: model.rope.map(r => r.p.clone()), palm: { at: K.palm.at.clone(), x: K.palm.x.clone(), y: K.palm.y.clone(), z: K.palm.z.clone(), curl: K.palm.curl, ends: K.palm.ends, thumb: K.palm.thumb, over: K.palm.over },
      from: hf(mine, SHOULDER.map((v, j) => v + PAST[j])), elbow, heel, eye: mine, focus: hf(H0, [-0.04, 0.1 + up + S.eye, 0.05]), x: input.x, y: input.y, inward: !!i.inward, say: k.phase === 'fly' ? 'In the air' : k.phase === 'swing' ? 'Swinging out' : KD.STATES[k.state].name });
  };
  model.rope.forEach(r => { r.p.set(0, 0, 0); r.o.set(0, 0, 0); });
  for (let i = 0; i < 1.5 * FPS; i++) go({});
  const steps = t.how ? t.how.split('|') : [];
  steps.forEach((s, i) => {
    if (i === Math.max(0, steps.length - 1) || t.branch === 'lines' || t.how.includes('!')) keep = true;
    if (keep) { if (!steps[i - 1]?.endsWith('!')) for (let j = 0; j < 0.35 * FPS; j++) go({}); F.steps.push(F.frames.length); }
    doStep(s, k, go, dt, i < steps.length - 1 ? 0.45 : 0.9);
  });
  if (!steps.length) { keep = true; for (let i = 0; i < FPS; i++) go({}); }
  kept.set(t.id, F);
  return F;
}

// ---- Showing it ----
let now = TREE[1], F = null, at = 0, playing = true, speed = 0.5, view = 'eyes', turn = { a: 0.6, up: 0.25, far: 1.15 }, trail = false, last = 0;
function show(i) {
  const f = F.frames[Math.max(0, Math.min(F.frames.length - 1, Math.floor(i)))];
  model.ken.position.copy(f.ken); model.ken.quaternion.copy(f.kq); model.tama.position.copy(f.tama); model.tama.quaternion.copy(f.tq);
  f.rope.forEach((p, j) => model.rope[j].p.copy(p)); drawCord(model.string, model.rope, f.tama);
  layHand(fist, f.palm); arm.lay(f.from, f.elbow, f.heel, f.palm.x);
  who.visible = view !== 'eyes';
  if (view === 'eyes') { camera.fov = 55; camera.position.copy(f.eye); camera.lookAt(f.focus); }
  else {
    const c = V(-HAND[0] + 0.03, HAND[1] + 0.05, HAND[2] + 0.02), r = turn.far * Math.max(1, 0.95 / camera.aspect);
    camera.fov = 38; camera.position.set(c.x + Math.sin(turn.a) * Math.cos(turn.up) * r, c.y + Math.sin(turn.up) * r, c.z + Math.cos(turn.a) * Math.cos(turn.up) * r); camera.lookAt(c);
  }
  camera.updateProjectionMatrix();
  tamaPath.visible = tipPath.visible = trail;
  renderer.render(scene, camera);
  const p = F.presses.find(p => i >= p.at && i < Math.max(p.to, p.at + 0.13 * FPS));
  $('press').textContent = p ? (p.inward ? 'L1 + ' : '') + WAS[p.b] : f.inward ? 'L1' : '';
  $('stick').style.setProperty('--x', `${f.x * 15}px`); $('stick').style.setProperty('--y', `${-f.y * 15}px`);
  const l = F.lands.filter(l => i >= l.at && i < l.at + 0.8 * FPS).at(-1);
  $('say').textContent = l?.name ?? f.say;
  $('at').value = Math.floor(i);
}
const VIEWS = { eyes: 'Your eyes', front: 'Front', left: 'Left', right: 'Right', above: 'Above' }, FROM = { front: [0, 0.12], left: [Math.PI / 2, 0.1], right: [-Math.PI / 2, 0.1], above: [Math.PI, 1.35] };
const press = (box, items, on, go) => { box.replaceChildren(...items.map(([id, name, label]) => { const b = el('button', { textContent: name, title: label ?? '' }); if (label) b.ariaLabel = label; b.ariaPressed = String(on(id)); b.onclick = () => go(id); return b; })); };
const drawViews = () => press($('views'), [...Object.entries(VIEWS), ['path', 'Path', 'Draw where the tama and the spike go']], id => id === 'path' ? trail : id === view, id => { if (id === 'path') { trail = !trail; } else { view = id; if (FROM[id]) [turn.a, turn.up] = FROM[id]; } drawViews(); show(at); });
const drawPlay = () => press($('play'), [['play', playing ? 'Pause' : 'Play'], ['back', '‹', 'One frame back'], ['on', '›', 'One frame on'], [1, 'Full speed'], [0.5, '½'], [0.25, '¼'], [0.1, '⅒']], id => id === speed, id => {
  if (id === 'play') playing = !playing; else if (id === 'back' || id === 'on') { playing = false; at = Math.max(0, Math.min(F.frames.length - 1, Math.floor(at) + (id === 'on' ? 2 : -2))); } else { speed = id; playing = true; }
  drawPlay(); show(at); });
$('at').oninput = e => { playing = false; at = +e.target.value; drawPlay(); show(at); };
{ const c = $('c'), fingers = new Map(); let gap = 0;
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; };
  c.onpointermove = e => {
    const was = fingers.get(e.pointerId); if (!was) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size > 1) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) turn.far = Math.max(0.35, Math.min(3, turn.far * gap / d)); gap = d; }
    else { if (view === 'eyes') { turn.a = Math.PI; turn.up = 0.5; } view = 'free'; turn.a -= (e.clientX - was[0]) * 0.009; turn.up = Math.max(-1.4, Math.min(1.5, turn.up + (e.clientY - was[1]) * 0.009)); drawViews(); }
    show(at);
  };
  c.onpointerup = c.onpointercancel = e => fingers.delete(e.pointerId);
  c.addEventListener('wheel', e => { if (view === 'eyes') return; e.preventDefault(); turn.far = Math.max(0.35, Math.min(3, turn.far * Math.exp(e.deltaY * 0.001))); show(at); }, { passive: false }); }
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return; const i = { ' ': 0, ArrowLeft: 1, ArrowRight: 2 }[e.key]; if (i === undefined || (e.key === ' ' && e.target.tagName === 'BUTTON')) return; e.preventDefault(); $('play').children[i].click(); });
const fit = new ResizeObserver(() => { const b = $('stage').getBoundingClientRect(); if (!b.width || !b.height) return; renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(b.width, b.height, false); camera.aspect = b.width / b.height; if (F) show(at); });
fit.observe($('stage'));
function tick(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (playing && F) { at += dt * speed * FPS; if (at >= F.frames.length) at = 0; show(at); }
  requestAnimationFrame(tick);
}

// ---- How it is done, from the same presses that play it ----
const WAY = { L: 'stick ◀', R: 'stick ▶', F: 'stick ▲', B: 'stick ▼', RF: 'stick ▶▲', RB: 'stick ▶▼' }, KEY = { ...WAS, b: 'right stick ◀', r: 'right stick ▶', H: '△ held a moment', K: '△ kept held' };
function sayStep(s, name) {
  const [what, way] = s.split(' '), out = [], keys = [...what]; let inward = false;
  for (let i = 0; i < keys.length; i++) {
    if (keys[i] === 'I') { inward = true; out.push('hold L1'); continue; }
    let n = 1; while (keys[i + 1] === keys[i]) { i++; n++; }
    out.push(KEY[keys[i]] + (n > 1 ? ` ×${n}` : ''));
  }
  if (WAY[way]) out.push(WAY[way]);
  const row = el('div', {}); if (name) row.append(name + ': '); out.forEach((o, i) => row.append(...(i ? ['then '] : []), el('kbd', { textContent: o }))); if (WAY[way]) row.lastChild.previousSibling.textContent = 'with ';
  return row;
}
const GRIPS = { ken: 'ken grip', sara: 'sara grip', tama: 'tama grip', stunt: 'stuntplane grip' };

// ---- Finn's verdicts: kept in the page's database, which Claude reads ----
let marks = {}, db = null, waiting = 0;
try { marks = JSON.parse(localStorage.getItem('kenguide.marks') ?? '{}'); } catch { /* no storage */ }
const keepMarks = () => { try { localStorage.setItem('kenguide.marks', JSON.stringify(marks)); } catch { /* no storage */ } };
async function mark(t, by) {
  const m = marks[t.id] = { v: '', note: '', ...marks[t.id], ...by, name: t.name, n: t.n, at: Date.now() };
  keepMarks(); badge(t); drawMarks();
  if (!db) { $('saved').textContent = 'Kept in this browser only'; return; }
  $('saved').textContent = 'Saving…';
  try { await db.doc(`marks/${t.id}`).set(m); $('saved').textContent = 'Saved for Claude'; } catch { $('saved').textContent = 'Could not save: use Copy all my notes'; }
}
const badge = t => { const b = $(`t-${t.id}`), v = marks[t.id]?.v; b.classList.toggle('right', v === 'right'); b.classList.toggle('wrong', v === 'wrong'); b.classList.toggle('doubt', !v && !!t.unsure); };
const drawMarks = () => press($('marks'), [['right', 'Looks right'], ['wrong', 'Something is wrong']], id => marks[now.id]?.v === id, id => mark(now, { v: marks[now.id]?.v === id ? '' : id }));
$('note').oninput = e => { const t = now, note = e.target.value; clearTimeout(waiting); waiting = setTimeout(() => mark(t, { note, v: note ? marks[t.id]?.v || 'wrong' : marks[t.id]?.v ?? '' }), 700); };
$('copy').onclick = async () => {
  const text = Object.values(marks).filter(m => m.v || m.note).sort((a, b) => a.n - b.n).map(m => `${m.n} ${m.name}: ${m.v || 'note'}${m.note ? `, ${m.note}` : ''}`).join('\n') || 'No notes yet';
  try { await navigator.clipboard.writeText(text); $('saved').textContent = 'Copied'; } catch { $('saved').textContent = 'The browser would not copy'; }
};

// ---- The tree ----
const W = 190, ROW = 56, PAD = 4, by = new Map(TREE.map(t => [t.name, t]));
for (const [id, title, about] of BRANCHES) {
  const all = TREE.filter(t => t.branch === id), roots = all.filter(t => by.get(t.from)?.branch !== id), NS = 'http://www.w3.org/2000/svg';
  let row = 0, deep = 0;
  const lay = (t, d) => { const kids = all.filter(k => k.from === t.name); deep = Math.max(deep, d); t.d = d; if (!kids.length) t.r = row++; else { kids.forEach(k => lay(k, d + 1)); t.r = kids[0].r; } };
  roots.forEach(t => { if (t.from) row += 0.35; lay(t, 0); });
  const svg = document.createElementNS(NS, 'svg'), box = el('div', { className: 'branch' }), w = deep * W + 172, h = row * ROW + 8;
  Object.assign(box.style, { width: `${w}px`, height: `${h}px` }); svg.setAttribute('width', w); svg.setAttribute('height', h); box.append(svg);
  for (const t of all) {
    const x = t.d * W + PAD, y = t.r * ROW + PAD, p = by.get(t.from);
    if (p?.branch === id) { const a = document.createElementNS(NS, 'path'), x0 = p.d * W + PAD + 166, y0 = p.r * ROW + PAD + 23; a.setAttribute('d', `M${x0} ${y0}C${x0 + 13} ${y0} ${x - 13} ${y + 23} ${x} ${y + 23}`); a.dataset.to = t.id; svg.append(a); }
    else if (p) box.append(Object.assign(el('span', { className: 'from', textContent: `from ${p.name}` }), { style: `left:${x + 4}px;top:${y - 20}px` }));
    const b = el('button', { className: `node${t.how ? '' : ' grip'}`, id: `t-${t.id}` }, el('i', { textContent: t.n }), t.name); b.style.cssText = `left:${x}px;top:${y}px`; b.onclick = () => { history.replaceState(null, '', `#${t.id}`); pick(t); };
    box.append(b);
  }
  $('branches').append(el('h2', { textContent: title }), el('p', { className: 'soft', textContent: about }), el('div', { className: 'scroll' }, box));
}
let sift = 'all';
const SIFT = [['all', 'All'], ['doubt', 'Claude is unsure'], ['wrong', 'Marked wrong'], ['new', 'Not judged']];
function drawSift() {
  press($('sift'), SIFT, id => id === sift, id => { sift = id; drawSift(); });
  const q = $('find').value.trim().toLowerCase(), hit = TREE.filter(t => (!q || t.name.toLowerCase().includes(q) || String(t.n) === q) && (sift === 'all' || (sift === 'doubt' ? t.unsure : sift === 'wrong' ? marks[t.id]?.v === 'wrong' : !marks[t.id]?.v)));
  for (const t of TREE) $(`t-${t.id}`).classList.toggle('dim', !hit.includes(t));
  const n = v => Object.values(marks).filter(m => m.v === v).length;
  $('count').textContent = `${hit.length} of ${TREE.length} shown. ${n('right')} marked right, ${n('wrong')} wrong. A question mark is one Claude is unsure of.`;
  if (q && hit.length) $(`t-${hit[0].id}`).scrollIntoView({ block: 'center', inline: 'nearest' });
}
$('find').oninput = drawSift;
function pick(t) {
  now = t; F = film(t); at = 0; playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.node.on,path.on').forEach(e => e.classList.remove('on'));
  $(`t-${t.id}`).classList.add('on');
  for (let p = t; p; p = by.get(p.from)) document.querySelector(`path[data-to="${p.id}"]`)?.classList.add('on');
  $('name').textContent = `${t.n} · ${t.name}`;
  const steps = t.how ? t.how.split('|') : [], names = steps.map((s, i) => i < steps.length - 1 || t.branch === 'lines' ? s : null), many = t.branch === 'lines';
  $('how').replaceChildren(el('div', { className: 'ago', textContent: steps.length ? `Start in ${GRIPS[t.grip]}.` : `While it hangs, △ or L2 goes round the grips. With the stick held over it goes straight there: ▲ ken, ▼ sara, ▶ tama, ◀ stuntplane.` }), ...steps.map((s, i) => { const r = sayStep(s, many ? `${i + 1}` : i < steps.length - 1 ? 'First' : steps.length > 1 ? 'Now' : ''); if (names[i] && !many) r.className = 'ago'; return r; }));
  $('unsure').hidden = !t.unsure; $('unsure').textContent = t.unsure ? `Claude is unsure: ${t.unsure}` : '';
  $('note').value = marks[t.id]?.note ?? ''; $('saved').textContent = '';
  $('at').max = F.frames.length - 1;
  document.querySelectorAll('#bar span').forEach(e => e.remove());
  const put = (i, text, cls) => { const s = el('span', { textContent: text, className: cls }); s.style.left = `${100 * i / F.frames.length}%`; $('bar').prepend(s); };
  if (F.presses.length <= 9) F.presses.forEach(p => put(p.at, WAS[p.b], '')); F.lands.filter((l, i, a) => !i || a[i - 1].at !== l.at).forEach(l => put(l.at, '', 'land'));
  const line = (l, of) => l.geometry.setFromPoints(F.frames.filter((_, i) => i % 2 === 0).map(of));
  line(tamaPath, f => f.tama); line(tipPath, f => V(0, 0.11, 0).applyQuaternion(f.kq).add(f.ken));
  drawMarks(); drawPlay(); show(0);
}
TREE.forEach(badge); drawViews(); drawSift();
const asked = () => TREE.find(t => t.id === location.hash.slice(1));
pick(asked() ?? TREE.find(t => t.name === 'Juggle spike')); $(`t-${now.id}`).scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (!asked() || innerWidth <= 900) { $('tree').scrollTop = 0; scrollTo(0, 0); }
addEventListener('hashchange', () => { const t = asked(); if (t && t !== now) pick(t); });
requestAnimationFrame(tick);
window.guide = { TREE, film, pick, show, set: o => { if (o.view) { view = o.view; if (FROM[view]) [turn.a, turn.up] = FROM[view]; } playing = false; }, get F() { return F; } };   // for looking at from a script
(async () => {
  db = await window.claude?.use?.('db').catch(() => null) ?? null;
  if (!db) return;
  db.collection('marks').onSnapshot(s => { for (const d of s.docs) { const m = d.data(); if (!(marks[d.id]?.at > m.at)) marks[d.id] = { ...m }; } keepMarks(); TREE.forEach(badge); drawSift(); drawMarks(); if (document.activeElement !== $('note')) $('note').value = marks[now.id]?.note ?? ''; });
})();
