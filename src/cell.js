// Your phone, got out: Wheels (silly little videos), Long Tail Parts (parts by post) and the calls it always made (Finn, 2026-12-24: "when you
// pull out the phone in the game, you can scroll reels ... post up and sit at a sunset and scroll reels, or like order bike parts online and
// just like drink and smoke and chill"). It is held up at the side of the screen with the world still going on behind it, and only your
// thumb is busy: you can look round, sip and smoke with it out. activities.js opens it, hands it the buttons and draws it in your hand.
// The words and frame are HTML; the video is a scene of its own (wheelsMesh.js), drawn by the game's renderer into the glass after the world.
import * as THREE from 'three';
import { SONGS, createFeed, thing, watched, wordAt } from './wheels.js';
import { playReel } from './wheelsMesh.js';
import { MOST, listing, order, parcels } from './mailorder.js';
import { caps, label } from './pad.js';
import { drawSome, picture, want } from './thumbs.js';

const CSS = `
#cell { --w: min(300px, 45vh, max(26vw, 190px)); position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: 12px; width: var(--w); height: calc(var(--w) * 2.04); z-index: 5; box-sizing: border-box;
  border: calc(var(--w) * .04) solid #101114; border-radius: calc(var(--w) * .15); box-shadow: 0 0 0 1.5px #3c3e44, 0 14px 40px rgba(0,0,0,.45); transform: translateY(115%); transition: transform .28s cubic-bezier(.2,.8,.3,1); visibility: hidden;
  color: #fff; font: 600 calc(var(--w) * .047)/1.3 "Avenir Next", system-ui, sans-serif; touch-action: none; user-select: none; -webkit-user-select: none; cursor: pointer; }
#cell.up { transform: none; visibility: visible; }
body.touching #cell { right: auto; left: max(14px, env(safe-area-inset-left)); --w: min(300px, 46vh, 62vw); }
body.cell-up :is(#minimap, #credit, .foot-ui) { visibility: hidden; }
body.cell-up:not(.touching) #sipmeter { right: calc(min(300px, 45vh, max(26vw, 190px)) + 40px) !important; bottom: 130px !important; }
#cell .page.on:not(.home) ~ .bar { color: #1d1d1f; text-shadow: none; }
body.touching.cell-up :is(.stick, #info) { visibility: hidden; }
#cell .glass { position: absolute; inset: 0; overflow: hidden; border-radius: calc(var(--w) * .1); }
#cell .bar { position: absolute; left: 0; right: 0; top: 0; display: flex; justify-content: space-between; padding: .5em 1.3em 0; font-size: .82em; z-index: 3; text-shadow: 0 0 3px rgba(0,0,0,.5); }
#cell .reel { position: absolute; inset: 0; overflow: hidden; text-shadow: 0 1px 3px rgba(0,0,0,.75); }
#cell .reel::after { content: ''; position: absolute; inset: 62% 0 0; background: linear-gradient(transparent, rgba(0,0,0,.5)); z-index: -1; }
#cell .word { position: absolute; left: 7%; right: 7%; top: 13%; text-align: center; font-weight: 800; font-size: 1.32em; line-height: 1.2; }
#cell .word span { background: rgba(12,12,14,.72); border-radius: .35em; padding: .12em .45em; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
#cell .by { position: absolute; left: 5%; right: 21%; bottom: 5%; font-weight: 500; }
#cell .by b { display: block; font-weight: 800; }
#cell .by i { font-style: normal; opacity: .8; font-size: .85em; }
#cell .acts { position: absolute; right: 3%; bottom: 6%; width: 15%; text-align: center; font-size: .78em; }
#cell .acts u { display: block; text-decoration: none; font-size: 2.3em; line-height: 1.15; margin-top: .25em; }
#cell .acts .on { color: #ff4d6d; }
#cell .heart { position: absolute; left: 50%; top: 45%; font-size: 6em; transform: translate(-50%,-50%) scale(0); color: #ff4d6d; pointer-events: none; }
#cell .heart.go { animation: cellheart .7s; }
@keyframes cellheart { 25% { transform: translate(-50%,-50%) scale(1.15) rotate(-8deg); } 60% { transform: translate(-50%,-50%) scale(1); opacity: 1; } 100% { transform: translate(-50%,-90%) scale(1); opacity: 0; } }
#cell .says { position: absolute; left: 0; right: 0; bottom: 0; height: 52%; background: #1b1c20; border-radius: 1em 1em 0 0; padding: 1em; box-sizing: border-box; transform: translateY(102%); transition: transform .22s; text-shadow: none; font-weight: 500; }
#cell .says.on { transform: none; }
#cell .says p { margin: .8em 0 0; } #cell .says b { display: block; opacity: .6; font-size: .85em; }
#cell .page { position: absolute; inset: 0; background: #f1efe8; color: #1d1d1f; padding: 2.4em 0 0; display: none; flex-direction: column; }
#cell .page.on { display: flex; }
#cell .page.home { background: linear-gradient(#2f3a66, #c9736a 55%, #f0b56a); color: #fff; }
#cell .head { padding: .2em 1em .6em; font-weight: 800; font-size: 1.3em; line-height: 1.15; } #cell .head small { display: block; font-size: .62em; font-weight: 600; opacity: .65; }
#cell .home .head { font-size: 3em; text-align: center; font-weight: 300; padding: .5em 0 .4em; } #cell .home .head small { font-size: .32em; opacity: .9; }
#cell .rows { overflow: hidden auto; flex: 1; padding: 0 .6em 1.6em; scrollbar-width: none; }
#cell .home .rows { display: grid; grid-template-columns: 1fr 1fr; align-content: start; gap: .9em; padding: 0 1.4em; }
#cell .row { border-radius: .7em; padding: .5em; border: 2px solid transparent; display: flex; gap: .6em; align-items: center; background: #fff; margin-bottom: .45em; }
#cell .row.on { border-color: #e0702a; }
#cell .row img, #cell .row .pic { width: 3.6em; height: 3.6em; flex: none; border-radius: .4em; background: #e9e8e2; object-fit: cover; }
#cell .row small { display: block; font-weight: 500; opacity: .7; font-size: .85em; } #cell .row .no { color: #b3401f; opacity: 1; } #cell .row .yes { color: #2f7a3f; opacity: 1; }
#cell .row em { margin-left: auto; font-style: normal; font-weight: 800; white-space: nowrap; }
#cell .home .row { flex-direction: column; gap: .15em; background: rgba(255,255,255,.18); text-align: center; margin: 0; padding: .7em .2em; } #cell .home .row.on { border-color: #fff; background: rgba(255,255,255,.32); } #cell .home .row u { text-decoration: none; font-size: 2.4em; line-height: 1.15; }
#cell .page .big { width: 60%; aspect-ratio: 1; margin: 0 auto; display: block; border-radius: .8em; background: #e9e8e2; }
#cell .nav { position: absolute; left: 30%; right: 30%; bottom: 0; height: 1.5em; z-index: 4; } #cell .nav::after { content: ''; position: absolute; left: 0; right: 0; bottom: .45em; height: .25em; border-radius: 1em; background: currentColor; opacity: .7; mix-blend-mode: difference; }
#cellkeys { position: fixed; right: calc(min(300px, 45vh, max(26vw, 190px)) + 34px); bottom: 14px; z-index: 5; color: #fff; font: 600 13px/1.9 "Avenir Next", system-ui, sans-serif; text-align: right; text-shadow: 0 1px 3px #000; opacity: 0; transition: opacity .4s; pointer-events: none; }
#cellkeys.on { opacity: 1; } body.touching #cellkeys { display: none; }`;

// A noise in a video, out of a small speaker: plain tones (sound.js tone). None has been heard by the one who wrote them.
const FX = {
  ding: [{ type: 'sine', freq: 2100, len: 0.5, vol: 0.05 }, { type: 'sine', freq: 3150, len: 0.3, vol: 0.02 }], pop: [{ type: 'sine', freq: 300, to: 900, len: 0.07, vol: 0.07 }], tick: [{ type: 'square', freq: 1800, len: 0.02, vol: 0.03 }],
  drip: [{ type: 'sine', freq: 700, to: 1500, len: 0.06, vol: 0.06 }], boom: [{ type: 'sine', freq: 150, to: 50, len: 0.6, vol: 0.13 }, { type: 'triangle', freq: 75, len: 0.7, vol: 0.07 }], whoosh: [{ noise: true, freq: 900, len: 0.35, vol: 0.06 }],
  snap: [{ noise: true, freq: 2600, len: 0.06, vol: 0.12 }, { type: 'square', freq: 900, to: 200, len: 0.05, vol: 0.06 }], bonk: [{ type: 'triangle', freq: 320, to: 170, len: 0.14, vol: 0.12 }, { noise: true, freq: 500, len: 0.08, vol: 0.06 }], creak: [{ type: 'sawtooth', freq: 180, to: 330, len: 0.5, vol: 0.025 }],
  sad: [[392, 0], [370, 0.28], [349, 0.56], [330, 0.84]].map(([freq, at]) => ({ type: 'sawtooth', freq, at, len: at > 0.8 ? 0.6 : 0.24, vol: 0.03 })), crowd: [0, 0.12, 0.25, 0.4].map((at, i) => ({ noise: true, freq: 1100 + i * 260, at, len: 0.7, vol: 0.04 })),
  snore: [{ type: 'sawtooth', freq: 85, to: 65, len: 0.8, vol: 0.03 }, { noise: true, freq: 420, at: 1, len: 0.7, vol: 0.02 }], moo: [{ type: 'sawtooth', freq: 150, to: 185, len: 0.35, vol: 0.05 }, { type: 'sawtooth', at: 0.33, freq: 185, to: 120, len: 0.7, vol: 0.05 }],
  neigh: [900, 1000, 820, 900, 640].map((freq, i) => ({ type: 'sawtooth', freq, to: freq * 0.85, at: i * 0.11, len: 0.12, vol: 0.025 })), cluck: [0, 0.12, 0.3].map((at, i) => ({ type: 'square', freq: i > 1 ? 900 : 620, to: i > 1 ? 1200 : 480, at, len: 0.07, vol: 0.025 })),
  puff: [{ noise: true, freq: 1500, len: 0.2, vol: 0.04 }], splat: [{ noise: true, freq: 700, len: 0.4, vol: 0.12 }, { type: 'sine', freq: 420, to: 90, len: 0.25, vol: 0.08 }], buzz: [{ type: 'sawtooth', freq: 210, to: 240, len: 0.5, vol: 0.025 }], bite: [0, 0.09].map(at => ({ noise: true, freq: 2000, at, len: 0.05, vol: 0.08 })),
};

// clock: the time as shown; dusk: is the sun going down; calls: the rows for who can be rung ({ label, note, go }).
export function createCell({ renderer, sound, state, save, toast, who, calls, clock, dusk }) {
  const el = document.createElement('div'), keysEl = document.createElement('div'), style = document.createElement('style');
  style.textContent = CSS; el.id = 'cell'; keysEl.id = 'cellkeys';
  el.innerHTML = '<div class="glass"><div class="feed"></div><div class="page"><div class="head"></div><div class="rows"></div></div><div class="bar"><span></span><span>▂▄▆ 41%</span></div><div class="nav"></div></div>';
  document.head.append(style); document.body.append(el, keysEl);
  const $ = q => el.querySelector(q), glass = $('.glass'), feedEl = $('.feed'), pageEl = $('.page'), headEl = $('.head'), rowsEl = $('.rows'), clockEl = $('.bar span');
  const fx = name => {
    if (watched(state).mute) return;
    if (name === 'woof') sound.woof?.(0.4, 6); else if (name === 'meow') sound.meow?.(); else for (const o of FX[name] ?? []) sound.tone?.(o);
  };
  let up = false, page = 'home', back = [], sel = 0, html = '', rows = [], item = null, feed = null, pos = 0, drag = null, saying = false, was = {}, rep = 0, idle = 0, told = 0, step16 = -1, spun = 0, flick = 0;
  const cards = new Map();                // the place in the feed -> { reel, play, el }: the one on now, and one either side

  // ---- Wheels ----
  const card = i => {
    if (cards.has(i) || i < 0) return cards.get(i);
    const reel = feed.get(i), d = document.createElement('div'), it = reel.id === 'ad';
    d.className = 'reel';
    d.innerHTML = `<div class="word"><span></span></div><div class="acts"><u class="like">♥</u>${reel.likes}<u class="talk">💬</u>${reel.comments.length}${it ? '<u class="buy">🛒</u>buy' : ''}</div><div class="by"><b>@${reel.by}</b>${reel.say}<br><i>♪ ${reel.song === 'none' ? 'original sound' : reel.song} · ${reel.by}</i></div>`
      + `<div class="heart">♥</div><div class="says"><b>${reel.comments.length} comments</b>${reel.comments.map(([n, s]) => `<p><b>${n}</b>${s}</p>`).join('')}</div>`;
    feedEl.append(d);
    const c = { reel, el: d, word: null, play: playReel(reel, { who, build: () => state.build, sfx: fx }) };
    c.span = d.querySelector('.word span'); c.like = d.querySelector('.like'); c.says = d.querySelector('.says'); c.heart = d.querySelector('.heart');
    cards.set(i, c); liked(c);
    renderer.compile(c.play.scene, c.play.camera);      // its materials ready now, not as it comes up
    return c;
  };
  const liked = c => c.like.classList.toggle('on', feed.liked(c.reel));
  const drop = i => { const c = cards.get(i); c.play.drop(); c.el.remove(); cards.delete(i); };
  function scroll(by) {
    if (by < 0 && feed.at() <= 0) return;
    saying = false; idle = 0; flick = 1; step16 = -1;
    if (by > 0) feed.next(); else feed.back();
    card(feed.at());
  }
  function like(only = false) {
    const c = card(feed.at());
    if (only && feed.liked(c.reel)) { c.heart.classList.remove('go'); void c.heart.offsetWidth; c.heart.classList.add('go'); return; }
    if (feed.like()) { c.heart.classList.remove('go'); void c.heart.offsetWidth; c.heart.classList.add('go'); fx('pop'); }
    liked(c);
  }
  function tune(c) {                      // the song under it, sixteen steps to a bar, as far as the video has got
    const S = SONGS[c.reel.song];
    if (!S || watched(state).mute) return;
    const n = Math.floor(c.play.t * S.bpm / 15);
    if (n === step16) return;
    step16 = n;
    const i = n % 16, hz = s => 220 * 2 ** (s / 12);
    if (S.lead[i] != null) sound.tone?.({ type: S.wave, freq: hz(S.lead[i]), len: 0.16, vol: S.wave === 'sine' || S.wave === 'triangle' ? 0.03 : 0.012 });
    if (S.bass[i] != null) sound.tone?.({ type: 'triangle', freq: hz(S.bass[i] - 12), len: 0.2, vol: 0.035 });
    if (S.drum[i]) sound.tone?.(S.drum[i] === 'x' ? { type: 'sine', freq: 140, to: 60, len: 0.09, vol: 0.05 } : { noise: true, freq: 6000, len: 0.03, vol: 0.012 });
  }
  function watch(dt) {
    const at = feed.at(), H = glass.clientHeight || 1;
    if (!drag) { pos += (at - pos) * (1 - Math.exp(-15 * dt)); if (Math.abs(at - pos) < 0.002) pos = at; }
    if (pos === at && (idle += dt) > 0.35) { if (!cards.has(at + 1)) card(at + 1); for (const i of cards.keys()) if (i < at - 1 || i > at + 1) drop(i); }
    if (drag) card(at + (pos > at ? 1 : -1));
    for (const [i, c] of cards) {
      const off = i - pos;
      c.on = Math.abs(off) < 1; c.el.style.display = c.on ? '' : 'none'; c.play.on = i === at;
      if (!c.on) continue;
      if (c.off !== off) c.el.style.transform = `translateY(${(c.off = off) * H}px)`;
      if (i === at) { c.play.step(Math.min(dt, 0.1)); tune(c); }
      const w = wordAt(c.reel, c.play.t);
      if (w !== c.word) { c.span.textContent = c.word = w; c.span.style.display = w ? '' : 'none'; }
      c.says.classList.toggle('on', saying && i === at);
    }
  }

  // ---- The other pages: a heading and rows; ✕ on a row does what it says. ----
  const img = o => { const src = picture(`${o.slot}|${o.id}`); return src ? `<img src="${src}" alt="">` : '<span class="pic"></span>'; };
  const cond = c => c === 1 ? 'new' : 'used';
  const PAGES = {
    home: () => ({ head: `${clock()}<small>${dusk() ? 'golden hour' : 'no plans'}</small>`, rows: [
      { html: '<u>🎞️</u>Wheels', go: () => go('wheels') }, { html: '<u>📦</u>Long Tail Parts', go: () => go('shop') },
      { html: '<u>📞</u>Calls', go: () => go('calls') }, { html: watched(state).mute ? '<u>🔕</u>Sound off' : '<u>🔔</u>Sound on', go() { const W = watched(state); W.mute = !W.mute; save(); fx('ding'); } }] }),
    calls: () => ({ head: 'Calls', rows: (calls().length ? calls() : [{ label: 'Nobody to call', note: 'They all said they’d rather see you in person', dead: true }]).map(r => ({ html: `<span>${r.label}<small>${r.note ?? ''}</small></span>`, go() { if (r.dead) { toast(r.note, 4); return; } hide(); r.go(); } })) }),
    shop: () => {
      const on = parcels(state), list = listing(state);
      return { head: `Long Tail Parts<small>${state.caps} caps · new things most days · Larry’s in most days</small>`, pics: list, rows: [
        ...on.map(o => ({ html: `${img(o)}<span>${o.name}<small class="yes">${o.says}</small></span>`, go: () => toast(`${o.name}: ${o.says}. It goes with your parts when it comes.`, 3.5) })),
        ...list.map(o => ({ html: `${img(o)}<span>${o.name}<small>${thing(o.slot)}, ${cond(o.condition)}</small></span><em>${o.price}</em>`, go() { item = o; go('item'); } }))] };
    },
    item: () => ({ head: `${item.name}<small>${thing(item.slot)}, ${cond(item.condition)}</small>`, pics: [item], big: item, rows: [
      { html: `<span>“${item.blurb}”<small class="${item.fits ? 'no' : 'yes'}">${item.fits ? `Won’t go on the bike you have here: ${item.fits}` : 'Fits the bike you have here'}</small></span>`, go() {} },
      { html: `<span>Order it<small>To your door in about four minutes, or by morning</small></span><em>${item.price} caps</em>`, go() {
        const ok = order(state, item);
        if (ok !== true) { toast(ok, 3); fx('sad'); return; }
        fx('ding'); save(); toast(`Ordered: ${item.name}. Larry has been told.`, 3); go('shop', true);
      } }], first: 1 }),
  };
  function go(to, instead = false) {
    if (!instead) back.push([page, sel]);
    if (instead) while (back.length && back.at(-1)[0] !== 'home' && back.at(-1)[0] !== 'wheels') back.pop();
    page = to; html = ''; sel = PAGES[to]?.().first ?? 0; rep = 0.3; saying = false; told = 0;
    if (to === 'wheels') { feed ??= createFeed(state, { dusk, ad: () => { const l = listing(state); return l.length ? l[Math.floor(Math.random() * l.length)] : null; } }); if (feed.at() < 0) { scroll(1); pos = 0; } }
    rowsEl.scrollTop = 0;
  }
  function goBack() {
    if (page === 'wheels' && saying) { saying = false; return; }
    if (page === 'wheels') save();
    const b = back.pop();
    if (!b) { hide(); return; }
    [page, sel] = b; html = ''; told = 0;
  }
  function pages() {
    const P = PAGES[page](); rows = P.rows; sel = Math.max(0, Math.min(rows.length - 1, sel));
    if (P.pics) { const missing = P.pics.map(o => `${o.slot}|${o.id}`).filter(k => !picture(k)); if (missing.length) { want(missing); drawSome(3); } }
    const now = page + P.head + (P.big ? img(P.big) : '') + rows.map(r => r.html).join('|');
    if (now !== html) {
      html = now; headEl.innerHTML = P.head;
      rowsEl.innerHTML = (P.big ? img(P.big).replace(/<(img|span class="pic")/, '<$1 data-big') : '') + rows.map((r, i) => `<div class="row" data-r="${i}">${r.html}</div>`).join('');
      rowsEl.querySelector('[data-big]')?.classList.add('big'); spun = -1;
    }
    if (spun !== sel) { spun = sel; rowsEl.querySelectorAll('.row').forEach((r, i) => { r.classList.toggle('on', i === sel); if (i === sel) r.scrollIntoView({ block: 'nearest' }); }); }
  }

  // ---- By finger or mouse: swipe or the wheel for the next, twice on the video for a like, the bar at the foot to go back. ----
  let tapT = -9;
  const stop = e => e.stopPropagation();
  for (const t of ['mousedown', 'mouseup', 'click', 'touchstart']) el.addEventListener(t, stop, { passive: true });
  el.addEventListener('pointerdown', e => { stop(e); e.preventDefault(); el.setPointerCapture(e.pointerId); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos, top: rowsEl.scrollTop, far: 0, on: e.target }; });
  el.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.abs(dy));
    if (page === 'wheels') { const at = feed.at(); pos = Math.max(at > 0 ? at - 0.98 : at - 0.12, Math.min(at + 0.98, drag.from - dy / glass.clientHeight)); } else rowsEl.scrollTop = drag.top - dy;
  });
  const lift = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag, dy = e.clientY - d.y, at = feed?.at(); drag = null;
    if (d.on.closest?.('.nav') && dy < 12) { goBack(); return; }
    if (page === 'wheels') {
      if (d.far > 12) { if (pos > at + 0.15) scroll(1); else if (pos < at - 0.15) scroll(-1); return; }
      if (saying) { saying = false; return; }
      if (d.on.closest?.('.like')) return like();
      if (d.on.closest?.('.talk')) { saying = true; return; }
      if (d.on.closest?.('.buy')) return buy();
      const now = performance.now(); if (now - tapT < 350) like(true); tapT = now;
    } else if (d.far < 10) { const r = d.on.closest?.('.row'); if (r) { sel = +r.dataset.r; rows[sel]?.go(); } }
  };
  el.addEventListener('pointerup', lift); el.addEventListener('pointercancel', e => { if (drag?.id === e.pointerId) drag = null; });
  let wheelT = 0;
  addEventListener('wheel', e => {
    if (!up || Math.abs(e.deltaY) < 4) return;
    if (page !== 'wheels') { rowsEl.scrollTop += e.deltaY; return; }
    const now = performance.now(); if (now - wheelT > 380) { wheelT = now; scroll(Math.sign(e.deltaY)); }
  }, { passive: true });
  const buy = () => { const r = feed.now(); if (r.id !== 'ad') return like(); item = r.item; go('item'); };

  function show(to = 'home') {
    if (!up) { back = []; page = 'home'; sel = 0; html = ''; was = { a: true, b: true, x: 1, y: 1 }; told = 0; }
    up = true; el.classList.add('up'); document.body.classList.add('cell-up');
    document.exitPointerLock?.();
    if (to !== page) go(to);
    sound.click?.();
  }
  function hide() {
    if (!up) return;
    up = false; drag = null; saying = false; el.classList.remove('up'); document.body.classList.remove('cell-up'); keysEl.classList.remove('on');
    for (const i of [...cards.keys()]) if (i !== feed.at()) drop(i);     // the one you were on is still there next time
    save();
  }
  const sizes = new THREE.Vector2(), vp = new THREE.Vector4(), sc = new THREE.Vector4();
  return {
    get up() { return up; }, show, hide, back: goBack, feed: () => feed, page: () => page, cards,
    // Off scrolling: 1 as the thumb goes, dying away (the hand in activities.js).
    flick: () => flick,
    // The colour the screen throws on you, roughly.
    glow: () => page === 'wheels' ? 0xbfd4ee : 0xf1efe8,
    // Every frame it is out, with the buttons; hands back what the rest of you may still use: looking round, and what is in your hands.
    frame(dt, aim) {
      flick = Math.max(0, flick - dt * 4); told += dt;
      const y = Math.abs(aim.y || 0) > 0.5 ? Math.sign(aim.y) : 0, x = Math.abs(aim.x || 0) > 0.5 ? Math.sign(aim.x) : 0, a = !!(aim.a || aim.act && !aim.b && !aim.pad), b = !!aim.b;
      const press = (y || x) && (y !== was.y || x !== was.x) ? 1 : (y || x) && (rep -= dt) < 0 ? 2 : 0;
      if (press) rep = press === 1 ? 0.45 : page === 'wheels' ? 0.5 : 0.14;
      if (a && !was.a && !aim.pad && document.body.classList.contains('touching')) hide();     // Get up or Jump tapped: the phone goes away first
      else if (page === 'wheels') {
        if (press && y && !drag) { if (saying) saying = false; scroll(-y); }
        if (a && !was.a) { if (feed.now().id === 'ad') buy(); else like(); }
        if (b && !was.b) saying = !saying;
      } else {
        if (press) { const n = rows.length; if (page === 'home') { const to = sel + (x || -y * 2); if (to >= 0 && to < n) sel = to; } else if (y) sel = Math.max(0, Math.min(n - 1, sel - y)); }
        if (a && !was.a) rows[sel]?.go();
      }
      was = { a, b, x, y };
      if (!up) return aim;
      if (page === 'wheels') watch(dt); else { for (const c of cards.values()) { c.el.style.display = 'none'; c.on = false; } pages(); }
      pageEl.className = `page ${page}${page === 'wheels' ? '' : ' on'}`;
      const c = clock(); if (clockEl.textContent !== c) clockEl.textContent = c;
      const k = (p, q) => caps(label(aim.pad ? p : q)), keys = page === 'wheels' ? `${k('↑ ↓', '↑ ↓')} next, back<br>${k('✕', 'Space')} ${feed.now().id === 'ad' ? 'buy it' : 'like'}<br>${k('△', 'F')} comments<br>${k('◯', 'Esc')} back` : `${k('✕', 'Space')} pick<br>${k('◯', 'Esc')} ${back.length ? 'back' : 'put it away'}`;
      if (keysEl.innerHTML !== keys && keysEl.said !== keys) keysEl.innerHTML = keysEl.said = keys;
      keysEl.classList.toggle('on', told < 7);
      return { ...aim, x: 0, y: 0, sy: 0, side: 0, held: false, jump: false, act: false, use: false, a: false, b: false, bag: false, run: false, tilt: 0, leaf: 0, dpx: 0, dpy: 0, r2: false, l2: false, r1: false, put: false };
    },
    // After the world is drawn: the video, straight into the glass.
    draw() {
      if (!up || page !== 'wheels') return;
      const r = glass.getBoundingClientRect(), S = renderer.getSize(sizes), W = S.x / innerWidth, H = S.y / innerHeight;
      if (r.top >= innerHeight) return;
      renderer.getViewport(vp); renderer.getScissor(sc); const cut = renderer.getScissorTest(), x = r.left * W, y = S.y - r.bottom * H, w = r.width * W, h = r.height * H;
      renderer.setScissorTest(true);
      for (const [i, c] of cards) {
        if (!c.on) continue;
        const top = y - (i - pos) * h, lo = Math.max(y, top), hi = Math.min(y + h, top + h);
        if (hi - lo < 1) continue;
        renderer.setViewport(x, top, w, h); renderer.setScissor(x, Math.max(0, lo), w, hi - Math.max(0, lo));
        const as = w / h, cam = c.play.camera; if (Math.abs(cam.aspect - as) > 0.001) { cam.aspect = as; cam.updateProjectionMatrix(); }
        renderer.render(c.play.scene, cam);
      }
      renderer.setViewport(vp); renderer.setScissor(sc); renderer.setScissorTest(cut);
    },
  };
}
