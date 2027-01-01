// The board bench (Finn, 2026-12-28: "have boards and wheels and stuff you can buy"): one screen to buy parts for the boards and put them on. Opened at a counter
// it has everything there is; opened anywhere else, what is yours. The board turns in front of you with the part you are looking at already on it, and the bars say
// what that changes against what is on it now. The parts and what they do are in boardparts.js; the world waits while it is open. docs/board-parts.md.
// The ski shop is the same screen with skis in it (skishop.js, docs/skiing.md): what the screen needs to know of either is a `line`, BOARD_LINE or SKI_LINE.
import * as THREE from 'three';
import { SLOTS, STOCK, partsFor, owns, setupOf, fit, buy } from './boardparts.js';
import { fitted, BOARDS } from './board.js';
import { buildBoard, WHEEL_COLOR } from './boardlook.js';
import { SKIS, FIRST, pair, ownsPair, onNow, wearPair, buyPair } from './skishop.js';
import { SKI } from './ski.js';
import { buildPair } from './skiMesh.js';
import { legend, inView } from './pad.js';
import { MPH } from './units.js';

const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const KINDS = Object.keys(BOARDS).filter(k => !BOARDS[k].fat), D = Math.PI / 180;
const steady = k => k.loose * Math.sqrt(Math.tan(k.rear0) / Math.tan(k.rear)) * MPH, inches = k => k.pop * 39.4;
// What the bars show, by slot: [name, how much of it a board has, how far a doubling moves the bar, the number beside it].
const GRIP = ['Grip', f => f.W.grip, 0.9], FAR = ['Slides far', f => 1 / f.W.slide, 0.9], SOFT = ['Gentle hook-ups', f => f.W.ease / (f.W.grip - f.W.slide), 0.3], ROLLS = ['Keeps rolling', f => 1 / (f.W.roll ?? f.kit.roll), 0.7];
const TURNS = ['Turns when slow', f => f.kit.round, 1.6], STEADY = ['Steady to, stood up', f => steady(f.kit), 0.9, f => `${Math.round(steady(f.kit))} mph`], SNAP = ['Quick into a slide', f => f.kit.snap ?? 1, 0.6], POP = ['Best ollie', f => f.kit.pop || 1, 1.6, f => `${Math.round(inches(f.kit))} in`];
const BARS = { deck: [SNAP, TURNS, STEADY, POP], front: [TURNS, STEADY, POP], rear: [TURNS, STEADY, POP], wheels: [GRIP, FAR, SOFT, ROLLS], bearings: [ROLLS] };

const BOARD_LINE = {
  kinds: KINDS, slots: SLOTS, bars: BARS, owns, buy, fit, fitted, stock: (kind, id) => ({ name: STOCK[kind][id][0], says: STOCK[kind][id][1] }), partsFor, setupOf, same: 'Came with the board',
  build(kind, s) { const F = fitted(kind, s), m = buildBoard(kind, s); m.userData.thane.color.setHex(m.userData.look.thane ?? WHEEL_COLOR[F.id]); return m; },
  sub: (p, kind) => p.slot === 'wheels' ? `${p.mm[0]} mm, ${p.duro}` : p.slot === 'deck' ? `${p.size[0]} x ${p.size[1]} in, ${p.wb} in wheelbase` : p.slot === 'truck' ? `${p.hanger[kind]} mm, a pair` : 'A set of eight',
  hue: p => p.color ?? p.belly ?? p.hue, none: 'Parts for this', kindWord: 'Board', slotWord: 'Part', done: 'Set up. It rides that way from here on, on every island.',
  tip: spin => [-0.95 + 0.25 * Math.sin(spin * 0.9), Math.PI / 2 + 0.55 * Math.sin(spin), 0], size: 1, on: 'On it',      // on its edge enough to see the wheels and the belly
};
const PLAIN = { cut: 1, hold: 1, float: 1, pop: 1, spin: 1 };
const SKI_LINE = {
  kinds: ['ski'], slots: [{ id: 'skis', name: 'Skis' }], owns: ownsPair, buy: buyPair, fit: (state, kind, slot, id) => wearPair(state, id), fitted: (kind, s) => pair(s?.skis) ?? PLAIN, stock: () => FIRST, partsFor: () => SKIS,
  setupOf: state => { const p = onNow(state); return p ? { skis: p.id } : {}; }, same: `${Math.round(FIRST.long * 100)} cm, ${FIRST.wide[1]} mm at the waist`,
  bars: { skis: [['Tight carves', f => 1 / f.cut, 0.45], ['Edge hold', f => f.hold, 0.9], ['Floats in powder', f => f.float, 0.5], ['Best hop', f => f.pop, 1.6, f => `${Math.round((f.pop * SKI.pop[1]) ** 2 / 19.62 * 39.4)} in`], ['Spins on a butter', f => f.spin, 1.4]] },
  build: (kind, s) => buildPair(pair(s.skis)), sub: p => `${Math.round(p.long * 100)} cm, ${p.wide[1]} mm at the waist`, hue: p => p.top, none: 'Skis', kindWord: '', slotWord: '', done: 'Those are the skis in your bag from here on, on every island.',
  tip: spin => [0.75 + 0.15 * Math.sin(spin * 0.9), Math.PI / 2 + 0.45 * Math.sin(spin), 0], size: 0.55, on: 'In your bag',      // the top sheets to you
};

// still(): the place you stopped, blurred; changed(kind): something on that board is different now; where: the shop's name, for the way there.
export function createBoardBench({ state, renderer, still, sound, toast, save, changed, shopAt }) {
  document.head.appendChild(document.createElement('style')).textContent = `
    #bench { position: fixed; inset: 0; z-index: 6; color: #f3efe4; font: 14px/1.4 "Avenir Next", "Nunito Sans", "Helvetica Neue", Arial, sans-serif; user-select: none; -webkit-user-select: none; }
    #bench[hidden], #bench [hidden] { display: none !important; }
    #bench .panel { position: absolute; left: 24px; top: 22px; bottom: 68px; width: min(470px, 46vw); box-sizing: border-box; display: flex; flex-direction: column; border-radius: 12px; background: rgba(19, 22, 21, .9); overflow: hidden; }
    #bench .tabs { display: flex; gap: 4px; padding: 10px 12px 0; }
    #bench .tabs button { flex: 1 1 auto; padding: 6px 4px; border: 0; border-radius: 7px; background: none; color: #b3b6ae; font: 700 14px/1.2 inherit; font-family: inherit; cursor: pointer; white-space: nowrap; }
    #bench .tabs button.on { background: var(--gold); color: #1c1e1c; }
    #bench .tabs.kinds button { font-size: 16px; } #bench .tabs.kinds button.on { background: rgba(255, 255, 255, .14); color: #fff; }
    #bench .rows { flex: 1; overflow-y: auto; margin: 10px 0 0; padding: 0 12px 12px; scrollbar-width: thin; }
    #bench .row { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 8px; cursor: pointer; }
    #bench .row.at { background: rgba(255, 255, 255, .12); box-shadow: inset 0 0 0 2px var(--gold); }
    #bench .row i { flex: none; width: 16px; height: 16px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, .35); }
    #bench .row b { flex: 1; font-size: 16px; font-weight: 650; } #bench .row b small { display: block; font-size: 13px; font-weight: 500; color: #b3b6ae; }
    #bench .row span { font-weight: 700; white-space: nowrap; } #bench .row span.on { color: var(--gold); } #bench .row span.short { color: #9a9d96; }
    #bench .none { margin: 10px 12px; color: #d5d3c9; font-size: 15px; }
    #bench .purse { position: absolute; right: 26px; top: 22px; padding: 6px 14px; border-radius: 8px; background: rgba(19, 22, 21, .85); font-weight: 750; font-size: 17px; }
    #bench .card { position: absolute; right: 24px; bottom: 68px; width: min(560px, calc(54vw - 72px)); box-sizing: border-box; padding: 14px 20px 16px; border-radius: 12px; background: rgba(19, 22, 21, .9); }
    #bench h2 { margin: 0; font-size: 23px; line-height: 1.15; font-weight: 750; } #bench p { margin: 4px 0 10px; font-size: 15px; color: #e4e1d6; }
    #bench .bar { display: grid; grid-template-columns: 148px 1fr 62px; align-items: center; gap: 10px; margin-top: 5px; font-size: 14px; }
    #bench .bar u { position: relative; height: 9px; border-radius: 5px; background: rgba(255, 255, 255, .15); text-decoration: none; overflow: hidden; }
    #bench .bar u i { position: absolute; left: 0; top: 0; bottom: 0; background: #e9e4d4; } #bench .bar u em { position: absolute; top: 0; bottom: 0; }
    #bench .bar u em.up { background: #8fc46a; } #bench .bar u em.down { background: #d9764a; }
    #bench .bar span { text-align: right; font-weight: 700; white-space: nowrap; }
    #bench .legend { position: absolute; }
    body:has(#bench:not([hidden])) > :is(div:not(#bench, #toast), #minimap) { visibility: hidden !important; }
    body:has(#bench:not([hidden])) > #toast { left: 74%; max-width: 44vw; top: 74px; }
    @media (max-width: 900px) { #bench .panel { left: 10px; top: 10px; bottom: 58px; } #bench .card { right: 10px; bottom: 58px; width: calc(54vw - 30px); padding: 10px 14px; } #bench h2 { font-size: 18px; } #bench p { font-size: 13px; margin-bottom: 6px; } #bench .bar { grid-template-columns: 112px 1fr 48px; font-size: 12px; } #bench .purse { right: 12px; top: 10px; } #bench .tabs button { font-size: 12px; } #bench .tabs.kinds button { font-size: 13px; } #bench .row { padding: 6px 8px; } #bench .row b { font-size: 14px; } }
    @media (max-width: 640px) { #bench .panel { width: auto; right: 10px; top: 24vh; bottom: calc(58px + 34vh); } #bench .card { left: 10px; width: auto; } #bench .tabs.slots { flex-wrap: wrap; } }
    @media (max-height: 480px) and (orientation: landscape) { #bench .panel { bottom: 44px; } #bench .card { bottom: 44px; } #bench .card p { font-size: 12px; line-height: 1.25; } #bench .row b small { display: none; } #bench .rows { margin-top: 5px; } }`;
  const el = document.body.appendChild(document.createElement('div'));
  el.id = 'bench'; el.hidden = true;
  el.innerHTML = '<div class="panel"><div class="tabs kinds"></div><div class="tabs slots"></div><div class="rows"></div></div><div class="purse"></div><div class="card"></div><nav class="legend"></nav>';
  const [panel, purse, card, foot] = el.children, [kindsEl, slotsEl, rowsEl] = panel.children;
  const touch = () => document.body.classList.contains('touching');

  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50), stand = new THREE.Group();
  let shop = null, kind = 'downhill', slot = 0, at = 0, list = [], pad = false, closed = 0, line = BOARD_LINE, stage = null, back = null, mesh = null, spin = 0, touched = false;

  const slotId = () => line.slots[slot].id, sold = () => line === SKI_LINE ? 'Berit’s ski shop in Last Chair, on Wrenchberg' : shopAt;
  const looked = () => { const s = { ...line.setupOf(state, kind) }, p = list[at]; if (p?.id) s[slotId()] = p.id; else delete s[slotId()]; return s; };      // the board with what you are looking at on it
  function fill(keep = false) {
    const id = slotId(), on = line.setupOf(state, kind)[id] ?? null, was = list[at]?.id ?? null;
    list = [{ id: null, ...line.stock(kind, id) }, ...line.partsFor(kind, id).filter(p => shop || line.owns(state, p.id))];
    at = Math.max(0, list.findIndex(p => p.id === (keep ? was : on)));
    draw();
  }
  function clear(o) { o?.traverse(m => { m.geometry?.dispose(); for (const q of [m.material].flat()) q?.dispose?.(); }); o?.removeFromParent(); }
  function build() {
    clear(mesh); mesh = line.build(kind, looked()); mesh.scale.setScalar(line.size); stand.add(mesh);
  }
  const bar = ([name, of, gain, says], now, then) => {
    const base = of(line.fitted(kind, null)), w = f => Math.max(0.04, Math.min(1, 0.5 + Math.log2(of(f) / base) * gain)) * 100, a = w(now), b = w(then), up = b > a + 0.4, down = b < a - 0.4;
    return `<div class="bar">${name}<u><i style="width:${Math.min(a, b)}%"></i>${up || down ? `<em class="${up ? 'up' : 'down'}" style="left:${Math.min(a, b)}%;width:${Math.abs(b - a)}%"></em>` : ''}</u><span>${says ? says(then) : ''}</span></div>`;
  };
  const sub = p => p.id ? line.sub(p, kind) : line.same, dot = p => p.id ? line.hue(p) : '';
  function draw() {
    const id = slotId(), on = line.setupOf(state, kind)[id] ?? null, p = list[at], mine = !p.id || line.owns(state, p.id), short = !mine && (state.caps ?? 0) < p.price;
    kindsEl.hidden = line.kinds.length < 2; slotsEl.hidden = line.slots.length < 2;
    kindsEl.innerHTML = line.kinds.map(k => `<button data-kind="${k}" class="${k === kind ? 'on' : ''}">${esc(k === 'downhill' ? 'Downhill' : k === 'cruiser' ? 'Cruiser' : 'Park')}</button>`).join('');
    slotsEl.innerHTML = line.slots.map((s, i) => `<button data-slot="${i}" class="${i === slot ? 'on' : ''}">${s.name}</button>`).join('');
    rowsEl.innerHTML = list.map((q, i) => { const c = dot(q); return `<div class="row${i === at ? ' at' : ''}" data-i="${i}">${c === '' ? '<i></i>' : `<i style="background:#${c.toString(16).padStart(6, '0')}"></i>`}<b>${q.brand ? `${esc(q.brand)} ` : ''}${esc(q.name)}<small>${esc(sub(q))}</small></b>${q.id === on ? `<span class="on">${line.on}</span>` : !q.id || line.owns(state, q.id) ? '<span>Yours</span>' : `<span class="${(state.caps ?? 0) < q.price ? 'short' : ''}">${q.price} caps</span>`}</div>`; }).join('')
      + (shop ? '' : `<div class="none">${list.length > 1 ? 'More' : line.none} at ${esc(sold())}.</div>`);
    purse.textContent = `${state.caps ?? 0} caps`;
    const now = line.fitted(kind, line.setupOf(state, kind)), then = line.fitted(kind, looked());
    card.innerHTML = `<h2>${p.brand ? `${esc(p.brand)} ` : ''}${esc(p.name)}</h2><p>${esc(p.says)}</p>${line.bars[id].filter(q => q !== POP || now.kit.pop).map(q => bar(q, now, then)).join('')}`;
    const G = (a, k) => touch() ? '' : pad ? a : k, what = p.id === on ? line.on : mine ? 'Put it on' : short ? `${p.price - (state.caps ?? 0)} caps short` : `Buy it for ${p.price} and put it on`;
    foot.innerHTML = legend([line.kindWord && !touch() && { k: G('L1 R1', 'Q E'), what: line.kindWord }, line.slotWord && !touch() && { k: G('L stick', '← →'), what: line.slotWord }, line.kindWord && '|', { k: G('◯', 'Esc'), what: 'Back', act: 'close' }, { k: G('✕', 'Enter'), what, act: 'go', main: true, go: true, off: p.id === on || short }]);
    inView(rowsEl, rowsEl.querySelectorAll('.row'), at);
    build();
  }
  const move = d => { at = (at + d + list.length) % list.length; draw(); };
  const side = d => { slot = (slot + d + line.slots.length) % line.slots.length; fill(); };
  const turn = d => { const K = line.kinds; kind = K[(K.indexOf(kind) + d + K.length) % K.length]; fill(); };
  function go() {
    const p = list[at], id = slotId(), on = line.setupOf(state, kind);
    if ((on[id] ?? null) === p.id) return;
    if (p.id && !line.owns(state, p.id)) {
      if (line.buy(state, p.id) !== 'got') return;
      sound.pickup();
      if (p.slot === 'truck') { const other = id === 'front' ? 'rear' : 'front'; if (!on[other]) fit(state, kind, other, p.id); }      // you bought two: the other end gets one as well, unless you have put something there yourself
    } else sound.coin();
    line.fit(state, kind, id, p.id); touched = true;
    save(); changed(kind); fill(true);
  }
  const act = what => what === 'close' ? api.close() : what === 'go' ? go() : undefined;
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-do], [data-kind], [data-slot], [data-i]'); if (!t) return;
    if (t.dataset.do) return act(t.dataset.do);
    if (t.dataset.kind) { kind = t.dataset.kind; return fill(); }
    if (t.dataset.slot) { slot = +t.dataset.slot; return fill(); }
    if (+t.dataset.i === at && !touch()) return go();      // a click on the one you are looking at
    at = +t.dataset.i; draw();
  });

  const api = {
    isOpen: () => !el.hidden,
    justClosed: () => performance.now() - closed < 700,
    // counter: at a shop, or only what is yours; k: the board to open on, or 'ski'.
    open(counter = false, k = state.skate?.board) {
      shop = counter; const was = line; line = k === 'ski' ? SKI_LINE : BOARD_LINE; if (line !== was) slot = 0;
      if (line.kinds.includes(k)) kind = k; else if (!line.kinds.includes(kind)) kind = line.kinds[0];
      stage = new THREE.Scene(); back = new THREE.CanvasTexture(still()); back.colorSpace = THREE.SRGBColorSpace; stage.background = back; stage.backgroundIntensity = 0.45;
      const sun = new THREE.DirectionalLight(0xfff0d8, 2.8); sun.position.set(-2, 4, 5);
      stage.add(sun, new THREE.HemisphereLight(0xe8eef2, 0xe0d2b8, 2.6), stand);
      touched = false; el.hidden = false; spin = 0; fill();
    },
    close() {
      if (el.hidden) return;
      el.hidden = true; closed = performance.now(); clear(mesh); mesh = null; back?.dispose(); stage = back = null;
      if (touched) toast(line.done, 3);
    },
    frame(nav, dt) {
      if (!!nav !== pad) { pad = !!nav; draw(); }
      if (nav) {
        if (nav.close) return api.close();
        if (nav.up) move(-1); if (nav.down) move(1); if (nav.left) side(-1); if (nav.right) side(1); if (nav.l1) turn(-1); if (nav.r1) turn(1);
        if (nav.cross) go();
      }
      spin += dt * 0.35;
      const w = innerWidth, h = innerHeight, tall = w <= 640;
      cam.aspect = w / h; cam.setViewOffset(w, h, tall ? 0 : -w * 0.235, tall ? h * 0.36 : h * 0.13, w, h);      // the board stands in the part of the screen nothing covers
      const far = Math.max(2.1, 3.1 / cam.aspect * (tall ? 0.62 : 1)); cam.position.set(0, 0.28 * far, far); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
      stand.rotation.set(...line.tip(spin), 'XYZ');      // tipped up, and turning
      renderer.render(stage, cam);
    },
    key(e) {
      const c = e.code;
      if (c === 'ArrowUp' || c === 'KeyW') move(-1);
      else if (c === 'ArrowDown' || c === 'KeyS') move(1);
      else if (c === 'ArrowLeft' || c === 'KeyA') side(-1);
      else if (c === 'ArrowRight' || c === 'KeyD') side(1);
      else if (e.repeat) return;
      else if (c === 'KeyQ' || c === 'BracketLeft') turn(-1);
      else if (c === 'KeyE' || c === 'BracketRight') turn(1);
      else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') go();
      else if (c === 'Escape' || c === 'Backspace') api.close();
    },
  };
  return api;
}
