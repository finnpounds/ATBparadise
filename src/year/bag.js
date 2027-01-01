// Story mode's one screen for everything you have (docs/story-mode.md): the tool roll undone in front of you, and under it a row for each kind of thing, each there only once there is something in it.
// Finn, 2026-12-26: "a much better inventory", and of the whole game's screens "just a little too complicated and like huge". No tabs, nothing to sort. What there is comes from tools.js and from whoever opens it.
import { TOOLS, loop, give, tool } from './tools.js';
import { legend, label, glide } from '../pad.js';

const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Each tool as it stands in its loop, 100 wide and 200 high, the bottom of it hidden by the pocket. A worn place is the same drawing, all shadow.
const steel = '#b9c0c6', dark = '#59626a', lit = '#e3e8ea', wood = '#a5713f', red = '#b8442f', blue = '#3c6f9c';
const line = (d, w, c = steel, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const spanner = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-7 190V48C-20 42-25 30-23 16-22 7-17 0-11-4V18L0 26 11 18V-4C17 0 22 7 23 16 25 30 20 42 7 48V190Z" fill="${c}"/><path d="M-3 180V56" stroke="${lit}" stroke-width="2.5" opacity=".6"/></g>`;
const ART = {
  hex: line('M22 196V58H4', 6) + line('M50 196V38H26', 9) + line('M80 196V20H50', 12) + line('M78 190V24', 2.5, lit, 'opacity=".7"'),
  pump: `<rect x="22" y="58" width="22" height="140" rx="4" fill="${red}"/><rect x="25" y="62" width="5" height="130" fill="#fff" opacity=".25"/><rect x="29" y="24" width="8" height="36" fill="${steel}"/><rect x="8" y="14" width="50" height="13" rx="6" fill="${dark}"/>`
    + `<path d="M66 196V50c0-12 16-14 17-2l-6 8V196Z" fill="${blue}"/><path d="M82 196V74c0-12 14-13 15-2l-5 8V196Z" fill="#d9a441"/>`,
  wrench: spanner(30, 14, 0.92, steel) + spanner(72, 46, 0.76, '#98a1a8'),
  splice: `<circle cx="38" cy="62" r="30" fill="none" stroke="${dark}" stroke-width="13"/><circle cx="38" cy="62" r="30" fill="none" stroke="${steel}" stroke-width="13" stroke-dasharray="3 5"/>` + line('M54 88C62 120 52 150 56 196', 9, dark) + line('M84 60 72 196', 11, red) + line('M70 60 92 196', 11, red) + `<path d="M84 62 74 20C68 34 66 48 70 62ZM70 62 82 22c6 12 8 26 4 40Z" fill="${steel}"/>`,
  welder: `<path d="M12 60C12 22 30 10 50 10S88 22 88 60V112C88 140 70 154 50 154S12 140 12 112Z" fill="#3d4a44"/><rect x="24" y="50" width="52" height="28" rx="4" fill="#1c211f"/><rect x="28" y="54" width="44" height="20" rx="2" fill="#e2a43a"/><path d="M34 72 46 56h8L42 72Z" fill="#fff" opacity=".45"/><path d="M20 58C20 30 32 18 46 16" fill="none" stroke="#fff" stroke-width="3" opacity=".22"/><rect x="34" y="150" width="32" height="50" fill="${dark}"/>`,
  press: `<rect x="44" y="30" width="12" height="170" fill="${steel}"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M44 ${84 + i * 14}l12-5" stroke="${dark}" stroke-width="2"/>`).join('') + `<rect x="10" y="18" width="80" height="14" rx="7" fill="${dark}"/><rect x="22" y="44" width="56" height="13" rx="3" fill="#d9a441"/><rect x="28" y="57" width="44" height="13" rx="3" fill="${steel}"/>`,
  winch: line('M62 196 74 26', 12, red) + line('M74 30 75 14', 15, dark) + `<circle cx="46" cy="92" r="25" fill="${dark}"/><circle cx="46" cy="92" r="17" fill="${steel}"/><circle cx="46" cy="92" r="6" fill="${dark}"/>` + line('M34 72 30 46C30 28 10 28 12 44c1 7 8 8 11 3', 7) + line('M40 116 34 196', 5),
  bender: `<path d="M14 66A44 44 0 0 1 58 22L58 66Z" fill="${blue}"/><path d="M22 62A34 34 0 0 1 54 30" fill="none" stroke="#fff" stroke-width="3" opacity=".35"/>` + line('M7 196V68A51 51 0 0 1 58 15H94', 9) + line('M56 64 80 196', 12, dark) + line('M50 64 48 196', 12, wood) + `<circle cx="54" cy="64" r="8" fill="${lit}"/>`,
};
const art = id => `<svg viewBox="0 0 100 200" aria-hidden="true">${ART[id]}</svg>`;

// rows(): what else you have, [{ name, things: [{ icon, name, note, go, use, off, stay, carry, on }] }]: go is what the button does (the screen closes first, unless `stay`), use its words; look() gives sheets to read instead, a canvas each, shown over all this. still(): the place you stopped, blurred.
export function createBag({ state, rows, still, toBike = null, sound = null, pad = () => false, save = () => {} }) {
  document.head.appendChild(document.createElement('style')).textContent = `
    #roll { --foot: 54px; position: fixed; inset: 0; z-index: 6; color: #f3efe4; font: 15px/1.4 "Avenir Next", "Nunito Sans", "Helvetica Neue", Arial, sans-serif; background: #2b2f2a; display: flex; flex-direction: column; padding: 3vh 0 calc(var(--foot) + 10px); box-sizing: border-box; user-select: none; -webkit-user-select: none; }
    #roll[hidden] { display: none; }
    #roll > canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .62; }
    #roll .all { position: relative; flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; width: min(1130px, 100vw); padding: 0 min(25px, 3vw); box-sizing: border-box; margin: 0 auto; display: flex; flex-direction: column; }
    #roll .all::before, #roll .all::after { content: ''; margin: auto; }
    #roll .cloth { position: relative; flex: none; display: grid; grid-template-columns: repeat(8, 1fr); gap: 0; padding: 16px 26px 20px; border-radius: 5px; margin: 6px 8px 0 0;
      background: repeating-linear-gradient(0deg, #0000 0 2px, #0000000d 2px 3px), repeating-linear-gradient(90deg, #0000 0 2px, #ffffff0a 2px 3px), linear-gradient(#8d8156, #7a6f48); box-shadow: 0 12px 34px #0009, inset 0 0 0 5px #7a6f48, inset 0 0 0 6.5px #cfc08a88; }
    #roll .cloth::after { content: ''; position: absolute; right: -9px; top: 12%; bottom: 12%; width: 13px; border-radius: 4px; background: #5a3a22; box-shadow: 0 2px 6px #0007; }
    #roll [data-at] { cursor: pointer; }
    #roll .loop { position: relative; height: clamp(120px, 30vh, 236px); }
    #roll .loop svg { position: absolute; left: 12%; width: 76%; bottom: 10%; height: 86%; overflow: visible; filter: drop-shadow(1px 3px 2px #0006); }
    #roll .loop.gone svg { filter: brightness(0); opacity: .17; }
    #roll .loop.asked svg { opacity: .34; }
    #roll .loop i { position: absolute; left: 4%; right: 4%; bottom: 0; height: 34%; border-radius: 2px 2px 5px 5px; background: linear-gradient(#94885c, #857a50); box-shadow: 0 -2px 4px #0003, inset 0 0 0 3px #857a50, inset 0 0 0 4px #cfc08a77; }
    #roll .loop.asked i::after { content: ''; position: absolute; left: 50%; top: 32%; width: 26%; aspect-ratio: 1.5; transform: translateX(-50%) rotate(-6deg); background: #f3ecd8; border-bottom: 3px solid #b8442f; box-shadow: 0 1px 3px #0005; }
    #roll .sel { outline: 3px solid var(--gold); outline-offset: 1px; border-radius: 7px; }
    #roll .loop.new svg { animation: rolldrop .55s cubic-bezier(.3, .1, .3, 1.25) .35s both; }
    @keyframes rolldrop { from { transform: translateY(-70%); opacity: 0; } 50% { opacity: 1; } to { transform: none; opacity: 1; } }
    #roll .row { flex: none; display: flex; align-items: center; gap: 14px; margin: 14px 6px 0; }
    #roll .row > b { flex: none; width: 104px; text-align: right; font: 800 14px/1.1 "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif; letter-spacing: .06em; text-transform: uppercase; color: var(--gold); text-shadow: 0 1px 3px #000a; }
    #roll .row > div { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; gap: 8px; }
    #roll .thing { display: flex; align-items: center; gap: 8px; padding: 9px 14px 9px 11px; border-radius: 9px; background: rgba(16, 19, 18, .82); font-weight: 650; font-size: 16px; white-space: nowrap; }
    #roll .thing span { font-size: 21px; line-height: 1; }
    #roll .thing.on { box-shadow: inset 0 0 0 2px #ff9a62; }
    #roll .thing.off { color: #b3b6ae; }
    #roll .words { position: relative; flex: none; width: min(1080px, 94vw); min-height: 74px; margin: 10px auto 0; padding: 11px 20px 12px; box-sizing: border-box; border-radius: 10px; background: rgba(16, 19, 18, .9); }
    #roll .words b { display: block; font-size: 21px; line-height: 1.2; }
    #roll .words em { font-style: normal; font-weight: 750; color: #ff9a62; }
    #roll .words p { margin: 2px 0 0; font-size: 17px; line-height: 1.35; white-space: pre-line; }
    #roll .legend { position: absolute; }
    #roll > canvas.read { opacity: 1; width: auto; height: auto; max-width: 94vw; max-height: calc(94vh - var(--foot)); inset: auto; left: 50%; top: calc(50% - var(--foot) / 2); position: fixed; transform: translate(-50%, -50%) rotate(-.6deg); border-radius: 3px; box-shadow: 0 0 0 100vmax #000a, 0 14px 40px #000a; z-index: 1; }
    #roll:has(> canvas.read) .legend { z-index: 2; }
    body:has(#roll:not([hidden])) :is(#second, #touch, #goal, #prompt, #found, #subtitle, #dare, #trailsign, #discsign, #toast, .hud, #legs, #power, #shift, #minimap, #credit) { visibility: hidden; }
    @media (max-height: 480px) { #roll { --foot: 38px; padding-top: 6px; padding-bottom: 42px; } #roll .cloth { padding: 8px 16px 10px; } #roll .loop { height: 31vh; } #roll .row { margin-top: 7px; } #roll .thing { padding: 5px 10px; font-size: 14px; } #roll .thing span { font-size: 17px; } #roll .words { min-height: 52px; margin-top: 6px; padding: 6px 14px; } #roll .words b { font-size: 16px; } #roll .words p { font-size: 14px; } }
    @media (max-width: 640px) { #roll .cloth { grid-template-columns: repeat(4, 1fr); row-gap: 12px; padding: 14px 14px 16px; } #roll .loop { height: 17vh; } #roll .row { flex-direction: column; align-items: stretch; gap: 5px; } #roll .row > b { width: auto; text-align: left; } #roll .thing { font-size: 15px; } }`;
  const el = document.body.appendChild(document.createElement('div'));
  el.id = 'roll'; el.hidden = true;
  el.innerHTML = '<div class="all"></div><div class="words"></div><nav class="legend"></nav>';
  const [all, words, foot] = el.children;
  let list = [], at = [0, 0], fresh = null, closed = 0, sheets = [], turned = 0, last = null, back = null, first = false;
  const touch = () => document.body.classList.contains('touching') && !pad();
  const wide = () => innerWidth > 640 ? 8 : 4;
  // Everything the highlight can be on, line by line: the loops, then each row of things.
  const lines = () => [...Array.from({ length: TOOLS.length / wide() }, (_, i) => TOOLS.slice(i * wide(), (i + 1) * wide()).map(t => ({ tool: t }))), ...list.map(r => r.things)];
  const now = () => lines()[at[0]]?.[at[1]];

  function draw() {
    const L = lines(); at[0] = Math.max(0, Math.min(L.length - 1, at[0])); at[1] = Math.max(0, Math.min(L[at[0]].length - 1, at[1]));
    const n = L.length - list.length, on = (r, c) => `data-at="${r},${c}"`, sel = (r, c) => r === at[0] && c === at[1] ? ' sel' : '';
    all.innerHTML = `<div class="cloth">${L.slice(0, n).flatMap((line, r) => line.map(({ tool: t }, c) => { const q = loop(state, t); return `<div class="loop${q.have ? '' : q.asked ? ' gone asked' : ' gone'}${fresh === t.id ? ' new' : ''}${sel(r, c)}" ${on(r, c)}>${art(t.id)}<i></i></div>`; })).join('')}</div>`
      + list.map((r, i) => `<div class="row"><b>${esc(r.name)}</b><div>${r.things.map((o, c) => `<div class="thing${o.off ? ' off' : ''}${o.on ? ' on' : ''}${sel(n + i, c)}" ${on(n + i, c)}><span>${o.icon}</span>${esc(o.name)}</div>`).join('')}</div></div>`).join('');
    say();
  }
  function say() {
    const o = now(), K = (p, k) => touch() ? '' : pad() ? p : k; let act = null, hand = null;
    if (sheets.length) { foot.innerHTML = legend([sheets.length > 1 && { k: K('✕', 'Space'), what: 'Turn it over', act: 'use', main: true }, '|', { k: K('◯', 'Esc'), what: 'Close', act: 'close', go: true }]); return; }
    if (o.tool) { const q = loop(state, o.tool), opens = fresh === o.tool.id ? give(state, o.tool.id) : []; words.innerHTML = `<b>${esc(q.name)}</b><p>${q.needs ? `<em>${esc(q.needs)}</em> ` : ''}${esc(q.words)}${opens.length ? `\n<em>You can mend this now:</em> ${esc(opens.join(', '))}.` : ''}</p>`; }
    else { words.innerHTML = `<b>${esc(o.name)}</b><p>${esc(label(o.note ?? ''))}</p>`; act = (o.go || o.look) && !o.off && (o.use ?? 'Use it'); hand = o.carry && !o.off && (o.on ? 'Put it away' : 'Carry it'); }
    foot.innerHTML = legend([act && { k: K('✕', 'Space'), what: act, act: 'use', main: true }, hand && { k: K('△', 'F'), what: hand, act: 'carry' }, !touch() && { k: K('D-pad', 'Arrows'), what: 'Look through it' }, '|', list.length && toBike && { k: K('L1 R1', 'B'), what: 'Your bike', act: 'bike' }, { k: K('◯', 'Esc'), what: 'Roll it up', act: 'close', go: true }]);
  }
  // Something to read, over the rest of it: the next sheet, or none.
  function read(list, n = 0) { el.querySelector('.read')?.remove(); sheets = list; turned = n; if (list.length) { list[n].className = 'read'; el.insertBefore(list[n], foot); } sound?.page?.(); say(); }
  const bike = () => { if (!toBike || !list.length || sheets.length) return; api.close(); toBike(); };      // not while a tool is being handed over
  const shut = () => sheets.length ? read([]) : api.close();
  function move(dx, dy) {
    if (sheets.length) return;
    const L = lines(), was = `${at}`;
    if (dy) { const r = at[0] + dy; if (r >= 0 && r < L.length) { const boxes = r2 => [...all.querySelectorAll(`[data-at^="${r2},"]`)].map(e => e.getBoundingClientRect()), a = boxes(at[0])[at[1]], mid = a.left + a.width / 2, to = boxes(r).map(q => Math.abs(q.left + q.width / 2 - mid)); at = [r, to.indexOf(Math.min(...to))]; } }
    if (dx) at[1] = (at[1] + dx + L[at[0]].length) % L[at[0]].length;
    if (`${at}` !== was) pick();
  }
  function pick() {
    all.querySelector('.sel')?.classList.remove('sel');
    const e = all.querySelector(`[data-at="${at}"]`); e?.classList.add('sel'); e?.scrollIntoView({ block: 'nearest' }); sound?.tock?.(0.2); say();
  }
  function use() { if (sheets.length) return void (sheets.length > 1 && read(sheets, (turned + 1) % sheets.length)); if (!list.length) return api.close(); const o = now(); if (o?.look) return read(o.look()); if (!o?.go || o.off) return; if (!o.stay) { api.close(); return o.go(); } o.go(); list = rows().filter(r => r.things.length); save(); draw(); }
  function carry() { const o = now(); if (sheets.length || !o?.carry || o.off) return; if (o.on) delete state.gear.hand; else o.carry(); sound?.tock?.(0.3); list = rows().filter(r => r.things.length); save(); draw(); }   // in your hand, or put away again
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-do]'); if (b) return { close: shut, carry, bike }[b.dataset.do]?.() ?? (b.dataset.do === 'use' && use());
    if (sheets.length) return shut();
    const o = e.target.closest('[data-at]'); if (!o) return;
    const to = o.dataset.at.split(',').map(Number), same = `${to}` === `${at}`; at = to; if (same) use(); else pick();
  });

  const api = {
    isOpen: () => !el.hidden, justClosed: () => performance.now() - closed < 700,
    // show: the loop to begin on. given: a tool just handed to you. It drops into its loop, with nothing else on the screen, and the words say what it opens. done(): when it is rolled up.
    open({ given = null, show = null, done = null } = {}) {
      if (given) give(state, given); el.querySelector('.read')?.remove(); sheets = [];
      fresh = given; back = done; first = true; list = given ? [] : rows().filter(r => r.things.length); at = [0, 0];
      const i = TOOLS.indexOf(tool(given ?? show)); if (i >= 0) at = [Math.floor(i / wide()), i % wide()];
      else { const L = lines(), r = L.findIndex(l => l.some(o => o.here)); if (r >= 0) at = [r, L[r].findIndex(o => o.here)]; }      // something to do right where you stand: on that, a press away
      el.querySelector(':scope > canvas')?.remove(); const c = still?.(); if (c) el.prepend(c);
      el.hidden = false; last = pad(); draw(); all.scrollTop = 0; sound?.page?.();
      if (given) setTimeout(() => sound?.tock?.(0.7), 700);
    },
    close() { if (el.hidden) return; el.hidden = true; closed = performance.now(); sound?.page?.(); save(); const f = back; back = null; f?.(); },
    // keys: { left, right, up, down, cross, triangle, close, scroll }, each true on its press; or null. What was held as it opened is not a press.
    frame(keys, dt) {
      if (el.hidden) return;
      if (last !== pad()) { last = pad(); say(); }
      if (!keys) return;
      if (first) { first = false; return; }
      if (keys.left || keys.right) move(keys.right ? 1 : -1, 0);
      if (keys.up || keys.down) move(0, keys.down ? 1 : -1);
      glide(all, keys.scroll, dt);
      if (keys.close) shut(); else if (keys.bike) bike(); else if (keys.cross) use(); else if (keys.triangle) carry();
    },
    key(e) {
      const k = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code];
      if (k) return move(...k);
      if (e.repeat) return;
      if (['Escape', 'Tab', 'KeyI'].includes(e.code)) shut(); else if (['Space', 'Enter', 'KeyE'].includes(e.code)) use(); else if (e.code === 'KeyF') carry(); else if (e.code === 'KeyB') bike();
    },
  };
  return api;
}
