// The skill tree close up: walk up to it at home, or Skill tree on the pause menu, and the tree itself is the menu. You go from apple to
// apple with the stick, the keys, or a tap, and the card says what the skill is, how it's done and who teaches it. "Go and learn it" is all
// it takes: the teacher heads there and the star goes with them (school.js). The world waits while it's open. At home by day you look at the
// real one in the yard; anywhere else, or after dark, at the same tree in front of the place you stopped, out of focus.
import * as THREE from 'three';
import { BOUGHS, PAY, howTo, TEACHER, looks, count, tree, eaten, learning } from './skills.js';
import { along, appleAt, side, WIDE } from './skilltree.js';
import { legend, label, caps } from './pad.js';
import { MAP_ID, MAPS } from './maps.js';
import * as US from './units.js';
import { thingName } from './treethings.js';
import { openTrees, story } from './thingtrees.js';
import { createThingView } from './thingview.js';
import { createOrchard } from './orchard.js';

const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FOV = 48, EYE = [0, 1.42, 5.3], LOOK = [0, 0.84, 0], VEIL = 0x141a18;

// tree(): the drawn tree in the yard, or null when it isn't built; fresh(): another just like it, to look at from afar; still(): the place
// you stopped, blurred (a canvas or an address); day(): is there light to see it by; pay attention to `go` { learn, drop, eat, why, where }.
export function createTreeView({ state, scene, renderer, camera, tree: yard, fresh, still, day, go }) {
  document.head.appendChild(document.createElement('style')).textContent = `
    #tree { --foot: 54px; position: fixed; inset: 0; z-index: 6; color: #f3efe4; font: 14px/1.4 "Avenir Next", "Nunito Sans", "Helvetica Neue", Arial, sans-serif; background: linear-gradient(transparent 52%, rgba(20, 26, 24, .7) 66%); cursor: pointer; user-select: none; -webkit-user-select: none; }
    #tree[hidden] { display: none; }
    #tree .b { position: absolute; white-space: nowrap; text-shadow: 0 1px 3px rgba(0, 0, 0, .75), 0 0 10px rgba(0, 0, 0, .45); transform: translateY(-50%); }
    #tree .b.l { text-align: right; transform: translate(-100%, -50%); }
    #tree .b b { display: block; font: 800 16px/1.1 "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif; letter-spacing: .05em; text-transform: uppercase; color: #fff; }
    #tree .b.on b { color: var(--gold); }
    #tree .b span { font-size: 13px; }
    #tree .ring { position: absolute; left: 0; top: 0; width: 40px; height: 40px; margin: -20px 0 0 -20px; box-sizing: border-box; border: 3px solid var(--gold); border-radius: 50%; box-shadow: 0 0 0 1.5px rgba(20, 20, 20, .5), inset 0 0 0 1.5px rgba(20, 20, 20, .5); }
    #tree .tag { position: absolute; left: 0; top: 0; padding: 3px 10px; border-radius: 6px; background: rgba(19, 22, 21, .92); font-weight: 700; white-space: nowrap; }
    #tree .now { position: absolute; left: 0; top: 0; width: 15px; height: 15px; margin: -34px 0 0 -7px; color: var(--gold); font-size: 15px; line-height: 1; text-shadow: 0 1px 2px #000; }
    #tree .card { position: absolute; left: 50%; bottom: calc(var(--foot) + 12px); transform: translateX(-50%); width: min(1040px, calc(100vw - 32px)); box-sizing: border-box; display: flex; gap: 28px; padding: 15px 24px 16px; border-radius: 12px; background: rgba(19, 22, 21, .93); box-shadow: 0 6px 24px rgba(0, 0, 0, .3); cursor: default; }
    #tree .card > div { flex: 1 1 0; min-width: 0; }
    #tree .over { color: var(--gold); font: 800 13px/1.2 "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif; letter-spacing: .08em; text-transform: uppercase; }
    #tree h2 { margin: 3px 0; font-size: 26px; line-height: 1.1; font-weight: 750; }
    #tree p { margin: 0; font-size: 15px; color: #d5d3c9; }
    #tree p.how { margin-top: 7px; font-size: 14.5px; color: #f3efe4; }
    #tree blockquote { margin: 0; padding-left: 14px; border-left: 3px solid var(--orange); font-size: 16px; line-height: 1.42; }
    #tree cite { display: block; margin-top: 2px; font-style: normal; font-size: 13.5px; color: #b3b6ae; }
    #tree .facts { display: flex; flex-wrap: wrap; gap: 3px 20px; margin-top: 9px; color: #b3b6ae; font-size: 14.5px; }
    #tree .facts b { color: #fff; font-weight: 650; }
    #tree .legend { position: absolute; }
    #tree .ways { position: absolute; z-index: 2; top: calc(12px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 4px; padding: 4px; border-radius: 14px; background: rgba(19, 22, 21, .9); box-shadow: 0 3px 14px rgba(0, 0, 0, .3); white-space: nowrap; cursor: default; }
    #tree .ways[hidden] { display: none; }
    #tree .ways button { font: inherit; font-size: 16px; font-weight: 700; color: #cfcdc3; background: none; border: 0; border-radius: 10px; padding: 7px 16px; cursor: pointer; }
    #tree .ways button.on { background: #f3efe4; color: #1b201d; }
    #tree .ways i { font-style: normal; margin-left: 9px; letter-spacing: 1px; }
    @media (max-width: 640px) { #tree .ways i { display: none; } }
    #tree .ways .key { padding: 0 2px 0 8px; display: flex; }
    body:has(#tree:not([hidden])) :is(#touch, #goal, #prompt, #found, #subtitle, #dare, #trailsign, #toast, .hud, #legs, #power, #shift, #minimap, #credit) { visibility: hidden; }
    @media (max-width: 900px) { #tree .card { gap: 18px; padding: 12px 16px; } #tree h2 { font-size: 21px; } #tree blockquote, #tree p { font-size: 14px; } #tree .b b { font-size: 13px; } #tree .b span { font-size: 11px; } }
    @media (max-width: 640px) { #tree .card { flex-direction: column; gap: 10px; } #tree .b { display: none; } #tree .b.on { display: block; left: 50% !important; top: 66px !important; transform: translate(-50%, 0); text-align: center; } }
    @media (max-height: 480px) and (orientation: landscape) { #tree { --foot: 38px; } #tree .card { bottom: calc(var(--foot) + 5px); padding: 7px 14px 8px; gap: 16px; } #tree h2 { font-size: 17px; margin: 1px 0; } #tree .over { font-size: 11px; }
      #tree p, #tree p.how, #tree blockquote { font-size: 12.5px; line-height: 1.3; margin-top: 2px; } #tree p.state { display: none; } #tree .facts { font-size: 12px; margin-top: 4px; } #tree cite { display: none; } #tree .ways { top: 5px; padding: 2px; } #tree .ways button { font-size: 13px; padding: 4px 11px; } body #tree .b b { font-size: 15px; } body #tree .b span { font-size: 11px; line-height: 1; } }`;
  const el = document.body.appendChild(document.createElement('div'));
  el.id = 'tree'; el.hidden = true;
  el.innerHTML = `${BOUGHS.map((b, k) => `<div class="b ${side(k) < 0 ? 'l' : 'r'}" data-k="${k}"></div>`).join('')}<i class="now" style="font-style:normal">★</i><div class="ring"></div><div class="tag"></div><div class="card"><div></div><div></div></div><nav class="legend"></nav>`;
  const waysEl = el.appendChild(document.createElement('div')); waysEl.className = 'ways';
  const pages = go.trees ? createThingView({ state, into: el, back: () => api.all(), shut: () => leave(), save: go.save, bought: go.bought }) : null;   // a small tree for each thing you use
  const hill = pages && createOrchard({ state, into: el, enter: id => { via = true; hill.close(); if (id === 'apple') toApple(); else { pages.open(id); ways(); } }, shut: () => api.close() });      // all of them side by side
  let via = false;                                                          // you came in from there, so back goes out to it again
  const leave = () => via ? api.all() : api.close();
  const names = [...el.querySelectorAll('.b')], [nowEl, ring, tag, card, foot] = [...el.children].slice(8, 13), [left, right] = card.children;

  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 6000), veil = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: VEIL, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  veil.position.set(0, 1, -0.5);
  let K = 0, I = 0, pad = false, closed = 0, t = 0, mine = null, stage = null, back = null, moved = true, size = '', bitten = 0, beside = false;
  const from = { p: new THREE.Vector3(), q: new THREE.Quaternion(), f: 58 }, to = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, v = new THREE.Vector3();
  const on = () => mine ?? yard();
  const touch = () => document.body.classList.contains('touching');
  const skill = () => BOUGHS[K].skills[I];

  // Away from it, or in the dark: the tree by itself, lit from over your shoulder, before a blur of where you are.
  function setStage() {
    stage = new THREE.Scene();
    back = new THREE.CanvasTexture(still()); back.colorSpace = THREE.SRGBColorSpace;
    stage.background = back;
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.6); sun.position.set(-3, 5, 6);
    stage.add(sun, new THREE.HemisphereLight(0xdfe8f2, 0x6a6048, 1.5), mine = fresh());
  }
  function drop() {
    veil.removeFromParent();
    if (stage) { mine?.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); back?.dispose(); }
    stage = mine = back = null;
  }
  const apple = on => { if (mine) mine.visible = on; };                    // the apple tree out of the picture while another page is up
  function aim() {                                                          // back far enough that both posts show, the names beside them on a wide screen, and every string along the top (rise)
    const w = innerWidth, h = innerHeight, asp = w / h, g = on(), rise = g.userData.rise ?? 0, far = Math.max(EYE[2] * (1 + rise * 0.3), (WIDE + (w > 640 ? 0.75 : 0.35)) / (Math.tan(FOV / 2 * Math.PI / 180) * asp));
    cam.aspect = asp;
    g.updateMatrixWorld(true);
    to.p.set(EYE[0], EYE[1] + (far - EYE[2]) * 0.05, far).applyMatrix4(g.matrixWorld);
    const m = new THREE.Matrix4().lookAt(to.p, v.set(LOOK[0], LOOK[1] + rise * 0.12 - (h < 480 ? 0.12 : 0), LOOK[2]).applyMatrix4(g.matrixWorld), new THREE.Vector3(0, 1, 0));
    to.q.setFromRotationMatrix(m);
    size = `${w}x${h}`; moved = true;
  }
  const px = p => { v.set(...p).applyMatrix4(on().matrixWorld).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };

  const one = () => story.small && openTrees(state).length < 2;
  const toApple = () => { pages.close(); size = ''; apple(true); words(); };
  // The way out to all of them, along the top of every page (Finn, 2026-12-29: "when you select the skill tree, you see the apple tree, but then where's the other skill tree?").
  function ways() {
    waysEl.hidden = !pages || !openTrees(state).length || one() || hill.isOpen(); if (waysEl.hidden) return;
    waysEl.innerHTML = `${touch() ? '' : `<span class="key">${caps(pad ? '△' : 'T')}</span>`}<button type="button" tabindex="-1" data-do="all">All the trees<i>${openTrees(state).slice(0, 3).map(t => t.icon).join(' ')}</i></button>`;
  }
  function words() {
    ways();
    const q = skill(), b = BOUGHS[K], T = tree(state), at = looks(state, q), n = T.n[q.id] ?? 0, lesson = learning(state), mineNow = lesson?.id === q.id, why = go.why(q), where = !why && go.where(q);
    const says = at === 2 ? 'You’ve got this down.' : at === 1 ? `You’ve done it ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`}. Get it down and it ${go.things ? 'gets its colors' : 'turns red'}.` : 'Not done yet.';
    left.innerHTML = `<div class="over">${esc(b.name)}${go.things ? '' : at === 2 ? ' · red' : at === 1 ? ' · green' : ''}</div><h2>${esc(q.name)}</h2><p class="state">${esc(says)}</p><p class="how">${esc(label(howTo(q, pad, touch(), state)))}</p>`;
    const facts = [];
    if (mineNow) facts.push(`<b>★ ${esc(label(lesson.step === 'try' ? `${q.task[1]}${q.task[0] > 1 ? `, ${lesson.got} so far` : ''}` : `${TEACHER[b.who]} is waiting for you${lesson.from && lesson.from[0] !== MAP_ID ? ` on ${MAPS[lesson.from[0]].name}` : ''}`))}</b>`); else facts.push(`<b>${esc(q.task[1])}</b>`);
    if (!(T.taught ?? []).includes(q.id)) facts.push(`<b>${PAY}</b> caps`);
    const mute = go.told?.why(q); if (why && !mute) facts.push(esc(why)); else if (where) facts.push(where.d > 40 ? `<b>${US.far(where.d)}</b> ${where.dir}` : 'Right here');
    right.innerHTML = `<blockquote>${mute ? esc(why) : `${esc(at === 2 ? q.keep : q.ask)}<cite>${TEACHER[b.who]}</cite>`}</blockquote><div class="facts">${facts.map(f => `<span>${f}</span>`).join('')}</div>`;
    names.forEach((e, k) => { const c = count(state, BOUGHS[k]), r = count(state, BOUGHS[k], 2); e.classList.toggle('on', k === K); e.innerHTML = `<b>${esc(BOUGHS[k].name)}</b><span>${go.told?.why(BOUGHS[k].skills[0]) ? `${TEACHER[BOUGHS[k].who]} · not yet` : `${TEACHER[BOUGHS[k].who]} · ${r === 8 ? go.things ? 'all 8' : 'all 8 red' : `${c} of 8`}`}</span>`; });
    tag.textContent = go.things && at ? `${q.name}: ${thingName(q.id)}` : q.name;
    const G = (p, k) => touch() ? '' : pad ? p : k, near = beside;
    foot.innerHTML = legend([mineNow ? { k: G('✕', 'Enter'), what: 'Leave the lesson', act: 'go', main: true } : { k: G('✕', 'Enter'), what: at === 2 ? 'Go over it again' : 'Go and learn it', act: 'go', main: true, off: !!why }, !touch() && { k: G('L stick', '← →'), what: 'Look round the tree' },
      at === 2 && near && !go.things && { k: G('□', 'E'), what: eaten(state, q.id) ? 'Picked. Back tomorrow' : 'Pick it and eat it', act: 'eat', off: eaten(state, q.id) }, pages && openTrees(state).length > 0 && { k: G('△', 'T'), what: 'All the trees', act: 'all' }, '|', { k: G('◯', 'Esc'), what: 'Back', act: 'close', go: true }]);
    moved = true;
  }
  function marks() {
    const p = px(appleAt(K, I)), low = card.getBoundingClientRect().top;
    ring.style.transform = `translate(${p[0]}px, ${p[1]}px)`;
    tag.style.transform = `translate(${p[0]}px, ${Math.min(p[1] + 26, low - 30)}px) translateX(-50%)`;
    const l = learning(state);
    nowEl.hidden = !l;
    if (l) { const a = px(appleAt(l.skill.k, l.skill.i)); nowEl.style.transform = `translate(${a[0]}px, ${a[1]}px)`; }
    names.forEach((e, k) => { const s = side(k), a = px([s * (WIDE + 0.32), along(k, 0.6)[1], 0]); e.style.left = `${s < 0 ? Math.max(a[0], e.offsetWidth + 8) : Math.min(a[0], innerWidth - e.offsetWidth - 8)}px`; e.style.top = `${a[1]}px`; });
    moved = false;
  }
  function step(dx, dy) {
    const s = side(K);
    if (dy) { const n = K + dy * 2; if (n >= 0 && n < 8) K = n; }
    if (dx) { if (I === 0 && dx !== s) K ^= 1; else I = Math.max(0, Math.min(7, I + dx * s)); }
    words();
  }
  function act(what) {
    const q = skill();
    if (what === 'close') return leave();
    if (what === 'all') return api.all();
    if (what === 'eat') { if (beside && !go.things && looks(state, q) === 2 && !eaten(state, q.id)) { go.eat(q); bitten = 1; words(); } return; }
    if (what !== 'go') return;
    if (learning(state)?.id === q.id) { go.drop(q); return words(); }
    if (go.why(q)) return;
    api.close(); go.learn(q);
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-do]');
    if (b) return act(b.dataset.do);
    if (e.target.closest('.card, .legend, .ways') || pages?.isOpen() || hill?.isOpen()) return;
    const n = e.target.closest('.b');
    if (n) { K = +n.dataset.k; return words(); }
    let best = null, d = 60;
    for (let k = 0; k < 8; k++) for (let i = 0; i < 8; i++) { const [x, y] = px(appleAt(k, i)), r = Math.hypot(x - e.clientX, y - e.clientY); if (r < d) { d = r; best = [k, i]; } }
    if (best) { [K, I] = best; words(); }
  });

  // Another page is over the tree: the picture of where you are behind it, and the apple tree put aside.
  function aside() {
    if (el.hidden) api.open(false, undefined, true);
    if (!stage) { const g = yard(); veil.removeFromParent(); setStage(); stage.add(veil); if (g) { mine.position.copy(g.position); mine.quaternion.copy(g.quaternion); } t = 1; aim(); }
    apple(false); el.style.opacity = 1;
  }
  const api = {
    // All the trees, on their hill (orchard.js): what Skill tree opens on once you have a small one. By itself it is only the apple tree.
    all() {
      if (!hill || !openTrees(state).length) return; if (one()) return void (pages.isOpen() || api.things(openTrees(state)[0].id));      // one tree is no hill
      const at = el.hidden ? undefined : pages.isOpen() ? pages.at() : hill.isOpen() ? undefined : 'apple'; aside(); pages.close(); hill.open(at); ways();
    },
    // The small trees: over the same blurred picture of where you are, with the apple tree put aside.
    things(id, skill) {
      if (!pages || !openTrees(state).length) return;
      via = false; aside(); hill.close(); pages.open(id, skill); ways();
    },
    isOpen: () => !el.hidden, atHome: () => !stage,
    justClosed: () => performance.now() - closed < 700,
    // near: you are standing by it. id: a skill to open on, or the lesson you are on, or the first on it still to do.
    open(near, id = learning(state)?.id, bare = false) {
      via = false;
      const q = BOUGHS.flatMap(b => b.skills).find(q => q.id === id) ?? (moved && K === 0 && I === 0 ? BOUGHS.flatMap(b => b.skills).find(q => !looks(state, q) && !go.told?.why(q)) : null);
      if (q) { K = q.k; I = q.i; }
      beside = !!near; el.hidden = false; go.aside?.(true);
      if (!(near && yard() && day() && innerWidth > innerHeight * 1.2)) setStage();
      (stage ?? scene).add(veil); veil.position.set(0, 1, -0.5);
      const g = on(); g.updateMatrixWorld(true);
      veil.quaternion.copy(g.quaternion); veil.position.applyMatrix4(g.matrixWorld);
      from.p.copy(camera.position); from.q.copy(camera.quaternion); from.f = camera.fov;
      t = stage ? 1 : 0;
      aim(); words(); if (!near && !bare) api.all();
    },
    close() { if (el.hidden) return; pages?.close(); hill?.close(); el.hidden = true; go.aside?.(false); closed = performance.now(); drop(); },
    frame(nav, dt) {
      const page = [hill, pages].find(p => p?.isOpen()); if (page) { page.frame(nav); if (el.hidden) return; nav = nav && {}; }
      if (!!nav !== pad) { pad = !!nav; words(); }
      if (nav) {
        if (nav.close) return leave();
        if (nav.left) step(-1, 0); if (nav.right) step(1, 0); if (nav.up) step(0, 1); if (nav.down) step(0, -1);
        if (nav.square) act('eat');
        if (nav.triangle && pages) return api.all();
        if (nav.cross) { act('go'); if (el.hidden) return; }
      }
      if (bitten && on()) { bitten = 0; moved = true; if (stage) { stage.remove(mine); mine.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); stage.add(mine = fresh()); } }
      if (size !== `${innerWidth}x${innerHeight}`) aim();
      if (t < 1) { t = Math.min(1, t + dt / 0.7); moved = true; }
      const k = t * t * (3 - 2 * t);
      cam.position.lerpVectors(from.p, to.p, stage ? 1 : k); cam.quaternion.slerpQuaternions(from.q, to.q, stage ? 1 : k); cam.fov = stage ? FOV : from.f + (FOV - from.f) * k;
      cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      veil.material.opacity = (stage ? 0.6 : 0.64) * k;
      el.style.opacity = Math.max(0, (t - 0.5) * 2);
      if (moved) marks();
      renderer.render(stage ?? scene, cam);
    },
    key(e) {
      const c = e.code;
      const page = [hill, pages].find(p => p?.isOpen()); if (page) { if (!e.repeat || c.startsWith('Arrow')) page.key(c); return; }
      if (c === 'KeyT' && !e.repeat && pages) return api.all();
      if (c === 'ArrowLeft' || c === 'KeyA') step(-1, 0);
      else if (c === 'ArrowRight' || c === 'KeyD') step(1, 0);
      else if (c === 'ArrowUp' || c === 'KeyW') step(0, 1);
      else if (c === 'ArrowDown' || c === 'KeyS') step(0, -1);
      else if (e.repeat) return;
      else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') act('go');
      else if (c === 'KeyE' || c === 'KeyX') act('eat');
      else if (c === 'Escape' || c === 'Backspace') leave();
    },
  };
  return api;
}
