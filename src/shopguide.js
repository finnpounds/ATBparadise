// The bike shops, looked over from wherever you are (No Hurry): off the map's Shops tab or a shop's mark on it. Every shop on the island down the left; the one picked has a page on the right: what it's good for, in whose words, how far, and a picture
// of everything it has out today with its price, what goes on your bike first. Only for looking: you buy at the counter (workshop.js). hurry/guide.js has the words and the lists. docs/no-hurry.md.
import { shopsHere, lookOver, shelfName, sayer, hello } from './hurry/guide.js';
import { title } from './catalogue.js';
import { picture, want, drawSome } from './thumbs.js';
import { legend, glide, inView } from './pad.js';
import * as US from './units.js';

const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const compass = (dx, dz) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(Math.atan2(dx, -dz) / (Math.PI / 4) + 8) % 8];

// state; here() -> { x, z }; canGo(i): whether you can be there at once; go(i) does it; point(i) marks the way; shut(): what is open again after it.
export function createShopGuide({ state, here, canGo, go, point, shut = () => {} }) {
  document.head.appendChild(document.createElement('style')).textContent = `
    #shops { --foot: 54px; --list: 400px; position: fixed; inset: 0; z-index: 6; background: var(--paper); color: var(--ink); font: 600 16px/1.35 var(--print); }
    #shops[hidden] { display: none; }
    #shops .list, #shops .page { position: absolute; top: 0; bottom: var(--foot); box-sizing: border-box; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(43, 29, 20, .35) transparent; }
    #shops .list { left: 0; width: var(--list); margin: 0; padding: 8px 16px 24px; list-style: none; background: var(--tile); border-right: 1px solid var(--rule); }
    #shops .head { margin: 0 0 4px; padding: 14px 4px 4px; border-bottom: 2px solid var(--ink); font: 900 italic 21px/1 var(--decal); }
    #shops .shop { display: grid; grid-template-columns: 1fr auto; gap: 1px 8px; padding: 9px 12px 9px 8px; margin-bottom: 1px; border-radius: 4px; box-shadow: 0 1px 0 var(--rule); cursor: pointer; }
    #shops .shop.sel { background: var(--lit); box-shadow: 0 0 0 2.5px var(--ink); }
    #shops .shop b { font-size: 17px; font-weight: 700; } #shops .shop em, #shops .shop span { font-style: normal; font-size: 14px; color: var(--soft); } #shops .shop em { white-space: nowrap; } #shops .shop span { grid-column: 1 / -1; }
    #shops .page { left: var(--list); right: 0; padding: 20px 28px 30px; }
    #shops h2 { margin: 0 0 6px; font: 900 italic 44px/.95 var(--decal); text-transform: uppercase; }
    #shops .line { margin: 0; font-size: 20px; font-weight: 700; } #shops .facts { display: flex; flex-wrap: wrap; gap: 2px 18px; margin: 4px 0 0; color: var(--soft); } #shops .facts b { color: var(--ink); }
    #shops .tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 8px; margin: 10px 0 8px; }
    #shops .tile { display: flex; flex-direction: column; min-width: 0; padding: 7px 9px 8px; background: var(--tile); border-radius: 3px; font-size: 13.5px; line-height: 1.22; }
    #shops .tile img { width: 100%; aspect-ratio: 1.45; object-fit: contain; } #shops .tile img:not([src]) { visibility: hidden; } #shops .tile small { color: var(--soft); font-size: 12.5px; } #shops .tile small + b { margin-bottom: 3px; } #shops .tile i { margin-top: auto; font-style: normal; font-weight: 800; }
    #shops .tile .no { margin-bottom: 3px; color: var(--red); }
    #shops .legend { position: absolute; }
    body:has(#shops:not([hidden])) :is(#touch, #goal, #prompt, #found, #subtitle, #dare, #trailsign, #toast, .hud, #hud, #info, #howto, #legs, #power, #shift, #minimap) { visibility: hidden; }
    @media (max-width: 1000px) { #shops { --list: 38vw; } #shops .page { padding: 14px 16px 24px; } #shops h2 { font-size: 30px; } }
    @media (max-width: 640px) { #shops .list { width: 100%; bottom: 62%; border: 0; border-bottom: 2px solid var(--ink); } #shops .page { left: 0; top: 38%; } #shops .tiles { grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); } }
    @media (max-height: 480px) { #shops { --foot: 38px; } #shops .shop { padding: 5px 7px; } #shops .shop b { font-size: 14px; } #shops .shop :is(em, span) { font-size: 12px; } #shops .head { font-size: 17px; padding-top: 8px; } #shops h2 { font-size: 24px; } #shops .line { font-size: 15px; } #shops .facts { font-size: 13px; } #shops .tiles { grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); } }`;
  const el = document.body.appendChild(document.createElement('div'));
  el.id = 'shops'; el.hidden = true;
  el.innerHTML = '<ul class="list"></ul><div class="page"></div><nav class="legend"></nav>';
  const [listEl, pageEl, footEl] = el.children, touch = () => document.body.classList.contains('touching');
  let rows = [], at = 0, pad = false, closed = 0, reading = 0;
  const far = q => { const H = here(); return US.far(Math.hypot(q.at.x - H.x, q.at.z - H.z)); };

  function show() {
    let group = '';
    listEl.innerHTML = rows.map((q, i) => (q.group !== group ? `<li class="head">${group = q.group}</li>` : '') + `<li class="shop${i === at ? ' sel' : ''}" data-i="${i}"><b>${esc(q.name)}</b><em>${q.at ? far(q) : ''}</em><span>${esc(q.line)}</span></li>`).join('');
    if (at) listEl.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }); else listEl.scrollTop = 0;
    page(); foot();
  }
  function page() {
    const q = rows[at], H = here(); clearTimeout(reading); pageEl.scrollTop = 0; if (!q) return;
    const who = q.at && sayer(q.shop), says = q.at && hello(q.shop);
    pageEl.innerHTML = `<h2>${esc(q.name)}</h2><p class="line">${esc(q.line)}</p><div class="facts">${q.at ? `<span><b>${far(q)}</b> ${compass(q.at.x - H.x, q.at.z - H.z)}</span>` : '<span>Somewhere on this island. It isn’t on the map until you find it.</span>'}<span class="n"></span></div>${says ? `<p class="facts">${who ? `${esc(who)}: ` : ''}“${esc(says)}”</p>` : ''}<div class="shelves"></div>`;
    if (q.at) reading = setTimeout(() => shelves(q), 70);        // once the highlight rests on it
  }
  function shelves(q) {
    const all = lookOver(q.shop, state), frames = all.filter(o => o.slot === 'frame'), parts = all.filter(o => o.slot !== 'frame'), fits = parts.filter(o => !o.no), rest = parts.filter(o => o.no);
    const tile = o => { const key = `${o.slot}|${o.id}`, src = picture(key); return `<div class="tile"><img data-thumb="${key}" alt=""${src ? ` src="${src}"` : ''}><small>${esc(shelfName(o.slot))}</small><b>${esc(title(o.part))}</b>${o.no ? `<small class="no">${esc(o.no[0].toUpperCase() + o.no.slice(1))}</small>` : ''}<i>${o.price} cap${o.price === 1 ? '' : 's'}</i></div>`; };
    const part = (name, l) => l.length ? `<h3 class="head">${name} · ${l.length}</h3><div class="tiles">${l.map(tile).join('')}</div>` : '';
    pageEl.querySelector('.n').innerHTML = `<b>${all.length}</b> things out today`;
    pageEl.querySelector('.shelves').innerHTML = part('Goes on your bike', fits) + part('Frames', frames) + part('For some other bike', rest);
    want([...fits, ...frames, ...rest].map(o => `${o.slot}|${o.id}`));
  }
  function foot() {
    const q = rows[at], K = (p, k) => touch() ? '' : pad ? p : k;
    footEl.innerHTML = legend([{ k: K('✕', 'Enter'), what: 'Show the way', act: 'point', main: true, off: !q?.at }, { k: K('□', 'X'), what: 'Travel there', act: 'go', off: !q?.at || !canGo(q.shop) }, '|',
      !touch() && { k: K('L stick', '↑ ↓'), what: 'Shops' }, !touch() && { k: K('R stick', '← →'), what: 'Scroll' }, { k: K('◯', 'Esc'), what: 'Close', act: 'close', go: true }]);
  }
  function move(d) { const to = Math.max(0, Math.min(rows.length - 1, inView(listEl, [...listEl.querySelectorAll('.shop')], at) + d)); if (to !== at) { at = to; show(); } }
  function act(what) {
    const q = rows[at];
    if (what === 'close') { api.close(); shut(); }
    else if (what === 'point' && q?.at) { api.close(); point(q.shop); }
    else if (what === 'go' && q?.at && canGo(q.shop)) { api.close(); go(q.shop); }
  }
  const api = {
    isOpen: () => !el.hidden,
    open(shop) { rows = shopsHere(state, here()); at = Math.max(0, rows.findIndex(q => q.shop === shop)); el.hidden = false; show(); },
    close() { if (!el.hidden) { el.hidden = true; clearTimeout(reading); want([]); closed = performance.now(); } },
    justClosed: () => performance.now() - closed < 700,
    frame(nav, dt = 1 / 60) {
      if (!!nav !== pad) { pad = !!nav; foot(); }
      if (drawSome().length) for (const img of pageEl.querySelectorAll('img[data-thumb]:not([src])')) { const src = picture(img.dataset.thumb); if (src) img.src = src; }
      if (!nav) return;
      glide(pageEl, nav.scroll, dt);
      if (nav.up) move(-1); if (nav.down) move(1);
      if (nav.close) act('close'); else if (nav.cross) act('point'); else if (nav.square) act('go');
    },
    key(e) {
      const c = e.code;
      if (c === 'ArrowUp' || c === 'KeyW') move(-1);
      else if (c === 'ArrowDown' || c === 'KeyS') move(1);
      else if (c === 'ArrowRight' || c === 'KeyD' || c === 'PageDown') pageEl.scrollBy(0, pageEl.clientHeight * 0.6);
      else if (c === 'ArrowLeft' || c === 'KeyA' || c === 'PageUp') pageEl.scrollBy(0, -pageEl.clientHeight * 0.6);
      else if (e.repeat) return;
      else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') act('point');
      else if (c === 'KeyX') act('go');
      else if (c === 'Escape' || c === 'KeyM') act('close');
    },
  };
  el.addEventListener('click', e => { const i = e.target.closest('[data-i]')?.dataset.i, a = e.target.closest('[data-do]')?.dataset.do; if (a) act(a); else if (i !== undefined && +i !== at) { at = +i; show(); } });
  addEventListener('resize', () => { if (!el.hidden) foot(); });
  return api;
}
