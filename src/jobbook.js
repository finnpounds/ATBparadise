// The mission book (Finn, 2026-12-22: "a better mission UI like think like, you know, Red Dead Redemption or something like that"): O, R3
// on the map, or Missions on the pause menu. Everything open is listed down the left, a kind to a tab; the one picked out has a page on the
// right: who wants it and in their own words, what it takes and how far along it is, what it pays, and a pencil map of the way there.
// One can be followed, and it is what the objective line, the minimap's star and the pin show. What is done has a tab of its own.
// On the story's first page is the island with its broken things on it (repairs.js): in pencil until mended, then inked in, the people who
// have come out since standing where they went, and a line from each repair to who it brought. jobs.js has the words. Same dark glass,
// gold and legend as the parts screen.
import * as world from './world.js';
import { legend, glide, inView } from './pad.js';
import { TABS } from './jobs.js';
import * as US from './units.js';
import { BARE } from './maps.js';

const PAPER = '#e9e0c8', PENCIL = 'rgba(70, 62, 50, .55)', INK = '#2b2a26', WATER = '#a9c3c6', GOLD = '#d9971c', RED = '#b4432e';
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const far = d => d == null ? '' : US.far(d);
// A hand that isn't quite steady: the same wobble every time for the same spot.
const shake = (x, z, k) => (Math.sin(x * 0.31 + z * 0.17 + k * 9.1) + Math.sin(x * 0.11 - z * 0.23 + k * 4.7)) * 0.5;
const dice = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

// The land as a pencil map: canvas 2D, `half` metres from the middle to the nearer edges, dots a metre by `k`.
function drawLand(ctx, w, h, cx, cz, half) {
  const k = Math.min(w, h) / (2 * half), X = x => (x - cx) * k + w / 2, Z = z => (z - cz) * k + h / 2, step = Math.max(5, Math.min(w, h) / 70);
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h);
  const wet = (px, pz) => { const x = cx + (px - w / 2) / k, z = cz + (pz - h / 2) / k; return Math.abs(x) >= world.HALF || Math.abs(z) >= world.HALF || /water|ice/.test(world.surfaceAt(x, z)); };
  const cols = Math.ceil(w / step) + 1, rows = Math.ceil(h / step) + 1, W = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) W.push(wet(i * step, j * step));
  const at = (i, j) => W[j * (cols + 1) + i];
  ctx.fillStyle = WATER;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {          // each square by which of its corners are wet, so shores slant
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], pts = [];
    for (let q = 0; q < 4; q++) {
      const a = c[q], b = c[(q + 1) % 4];
      if (at(...a)) pts.push(a);
      if (at(...a) !== at(...b)) pts.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    }
    if (pts.length < 3) continue;
    ctx.beginPath(); pts.forEach(([a, b], n) => ctx[n ? 'lineTo' : 'moveTo'](a * step, b * step)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = WATER; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(82, 96, 66, .5)'; ctx.lineWidth = Math.max(1, step / 7);      // trees: little ticks, thinly
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const px = (i + dice(i, j, 1)) * step, pz = (j + dice(i, j, 2)) * step;
    if (dice(i, j, 3) > 0.3 || at(i, j) || !world.woodsAt(cx + (px - w / 2) / k, cz + (pz - h / 2) / k)) continue;
    ctx.beginPath(); ctx.moveTo(px - step * 0.3, pz + step * 0.3); ctx.lineTo(px, pz - step * 0.4); ctx.lineTo(px + step * 0.3, pz + step * 0.3); ctx.stroke();
  }
  ctx.lineJoin = ctx.lineCap = 'round';
  for (const p of [...world.PATHS].sort((a, b) => a.half - b.half)) {
    const main = /pavement|road|gravel/.test(p.surface);
    ctx.beginPath();
    let on = false, any = false;
    for (let i = 0; i < p.pts.length; i += 2) {
      const x = X(p.pts[i]) + shake(p.pts[i], p.pts[i + 1], 3) * 1.2, z = Z(p.pts[i + 1]) + shake(p.pts[i], p.pts[i + 1], 4) * 1.2, near = x > -200 && z > -200 && x < w + 200 && z < h + 200;
      if (near) { ctx[on ? 'lineTo' : 'moveTo'](x, z); any = true; }
      on = near;
    }
    if (!any) continue;
    ctx.setLineDash(main ? [] : [step * 0.9, step * 0.6]);
    ctx.strokeStyle = main ? 'rgba(74, 64, 48, .8)' : 'rgba(94, 78, 54, .75)'; ctx.lineWidth = Math.max(1.4, step / (main ? 3 : 5)); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(74, 64, 48, .55)';
  for (const b of world.BUILDINGS) {
    const x = X(b.x), z = Z(b.z), bw = Math.max(5, (b.w ?? 8) * k), bd = Math.max(5, (b.d ?? 8) * k);
    if (x > -20 && z > -20 && x < w + 20 && z < h + 20) ctx.fillRect(x - bw / 2, z - bd / 2, bw, bd);
  }
  return { X, Z, k };
}
const star = (ctx, x, y, r, fill = GOLD) => {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = r / 7; ctx.fill(); ctx.stroke();
};
function you(ctx, x, y, heading, r) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI - heading);
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.7, r * 0.8); ctx.lineTo(0, r * 0.4); ctx.lineTo(-r * 0.7, r * 0.8); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = r / 5; ctx.fill(); ctx.stroke(); ctx.restore();
}
const width = (ctx, text, px) => { ctx.font = `700 ${px}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`; return ctx.measureText(text).width; };
function word(ctx, text, x, y, px, w, color = INK) {                        // a name by a mark, turned back in at the paper's edge
  const l = width(ctx, text, px), left = x + l + px > w ? x - l - px * 2 : x;
  ctx.lineWidth = px / 3.5; ctx.strokeStyle = PAPER; ctx.strokeText(text, left, y); ctx.fillStyle = color; ctx.fillText(text, left, y);
  return [left, y - px, left + l, y];
}

// jobs() the open ones and done() the finished, as jobs.js words them; orders() the story's repairs or []; followed() the id followed;
// follow(job), map(job) shows it on the full map, here() where you are { x, z, heading }.
export function createJobBook({ opened = () => {}, jobs, done, orders = () => [], followed, follow, map, here }) {
  document.head.appendChild(document.createElement('style')).textContent = `
    #jobs { --line: rgba(255, 255, 255, .12); --well: rgba(255, 255, 255, .07); --top: 50px; --foot: 54px; --list: 400px;
      position: fixed; inset: 0; z-index: 6; background: rgba(19, 22, 21, .93); color: #f3efe4; font: 14px/1.4 "Avenir Next", "Helvetica Neue", Arial, sans-serif; }
    #jobs[hidden] { display: none; }
    #jobs .tabs { position: absolute; inset: 0 0 auto 0; height: var(--top); box-sizing: border-box; padding: 0 16px; display: flex; align-items: center; justify-content: center; gap: 6px; background: rgba(12, 14, 13, .95); border-bottom: 1px solid var(--line); }
    #jobs .tabs button { flex: none; height: 100%; padding: 0 14px; border: 0; border-block: 3px solid transparent; background: none; color: var(--dim); font: 700 16px/1 "Avenir Next Condensed", "Arial Narrow", "Avenir Next", Arial, sans-serif; letter-spacing: .04em; text-transform: uppercase; cursor: pointer; }
    #jobs .tabs button i { font-style: normal; font-size: 12px; opacity: .7; margin-left: 5px; }
    #jobs .tabs button.on { color: #fff; border-bottom-color: var(--gold); }
    #jobs .list { position: absolute; left: 0; top: var(--top); bottom: var(--foot); width: var(--list); box-sizing: border-box; margin: 0; padding: 10px 12px 24px; overflow-y: auto; list-style: none; border-right: 1px solid var(--line); scrollbar-width: thin; scrollbar-color: rgba(255,255,255,.3) transparent; }
    #jobs .list .head { padding: 12px 6px 5px; color: var(--gold); font: 800 14px/1.2 "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif; letter-spacing: .06em; text-transform: uppercase; }
    #jobs .list .job { display: grid; grid-template-columns: 22px 1fr auto; gap: 2px 6px; align-items: baseline; padding: 9px 10px 9px 6px; margin-bottom: 3px; border-radius: 7px; border: 2px solid transparent; background: var(--well); cursor: pointer; }
    #jobs .list .job.sel { border-color: var(--gold); background: rgba(255, 210, 58, .13); }
    #jobs .list .job b { font-weight: 650; font-size: 15px; line-height: 1.25; }
    #jobs .list .job i { font-style: normal; color: var(--gold); text-align: center; }
    #jobs .list .job span { color: var(--dim); font-size: 12.5px; white-space: nowrap; }
    #jobs .list .none { padding: 24px 10px; color: var(--dim); font-size: 15px; }
    #jobs .page { position: absolute; left: var(--list); right: 0; top: var(--top); bottom: var(--foot); box-sizing: border-box; padding: 22px 30px 30px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,.3) transparent; }
    #jobs .page > div { max-width: 820px; margin: 0 auto; }
    #jobs .page .over { color: var(--gold); font: 800 13px/1.2 "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif; letter-spacing: .08em; text-transform: uppercase; }
    #jobs .page h2 { margin: 5px 0 4px; font-size: 29px; line-height: 1.15; font-weight: 750; }
    #jobs .page .facts { display: flex; flex-wrap: wrap; gap: 4px 18px; color: var(--dim); font-size: 15px; }
    #jobs .page .facts b { color: #fff; font-weight: 650; }
    #jobs .page blockquote { margin: 16px 0 0; padding: 2px 0 2px 14px; border-left: 3px solid var(--orange); font-size: 16.5px; line-height: 1.45; }
    #jobs .page blockquote cite { display: block; margin-top: 3px; font-style: normal; font-size: 13.5px; color: var(--dim); }
    #jobs .page canvas { display: block; width: 100%; margin-top: 18px; border-radius: 4px; box-shadow: 0 6px 24px rgba(0, 0, 0, .45); background: ${PAPER}; }
    #jobs .page .bar { height: 9px; margin: 14px 0 0; border-radius: 5px; background: rgba(255, 255, 255, .14); overflow: hidden; }
    #jobs .page .bar i { display: block; height: 100%; background: var(--gold); }
    #jobs .page ol { margin: 16px 0 0; padding: 0; list-style: none; font-size: 15px; }
    #jobs .page ol li { padding: 3px 0 3px 24px; position: relative; }
    #jobs .page ol li::before { position: absolute; left: 2px; content: '○'; }
    #jobs .page ol .done { color: var(--dim); } #jobs .page ol .done::before { content: '✓'; color: var(--gold); }
    #jobs .page ol .now { font-weight: 650; } #jobs .page ol .now::before { content: '★'; color: var(--gold); }
    #jobs .page ol .later { color: rgba(243, 239, 228, .45); }
    #jobs .legend { position: absolute; }
    body:has(#jobs:not([hidden])) :is(#touch, #goal, #prompt, #found, #subtitle, #dare, #trailsign, #toast, .hud, #legs, #power, #shift, #minimap) { visibility: hidden; }
    @media (max-width: 1000px) { #jobs { --list: 42vw; } #jobs .page { padding: 16px 18px 24px; } #jobs .page h2 { font-size: 23px; } }
    @media (max-width: 640px) { #jobs .tabs { justify-content: flex-start; overflow-x: auto; padding: 0 6px; gap: 0; } #jobs .tabs .cap { display: none; } #jobs .tabs button { padding: 0 9px; font-size: 14px; }
      #jobs .list { width: 100%; bottom: 56%; border: 0; border-bottom: 1px solid var(--line); } #jobs .page { left: 0; top: 44%; } }
    @media (max-height: 480px) and (orientation: landscape) { #jobs { --top: 34px; --foot: 38px; --list: 40vw; } #jobs .tabs button { font-size: 13px; padding: 0 10px; } #jobs .list { padding: 4px 6px 16px; }
      #jobs .list .head { padding: 8px 4px 3px; font-size: 12px; } #jobs .list .job { padding: 6px 7px 6px 3px; } #jobs .list .job b { font-size: 13px; } #jobs .list .job span { font-size: 11px; }
      #jobs .page { padding: 10px 14px 18px; } #jobs .page h2 { font-size: 19px; } #jobs .page .facts { font-size: 13px; } #jobs .page blockquote { font-size: 14px; margin-top: 9px; } #jobs .page canvas { margin-top: 10px; } #jobs .page ol { font-size: 13px; margin-top: 9px; } }`;
  const el = document.body.appendChild(document.createElement('div'));
  el.id = 'jobs'; el.hidden = true;
  el.innerHTML = '<div class="tabs"></div><ul class="list"></ul><div class="page"><div></div></div><nav class="legend"></nav>';
  const [tabsEl, listEl, pageEl, footEl] = el.children, sheet = pageEl.firstChild;
  let tab = 'story', at = {}, rows = [], all = [], pad = false, closed = 0, drawing = 0;

  const picked = () => rows[Math.min(at[tab] ?? 0, rows.length - 1)] ?? null;
  // The first page of the Story tab, when there are repairs: the island and all its orders.
  const island = list => list.length ? [{ id: 'island', tab: 'story', group: 'Work orders', title: 'The order book', note: `${list.filter(o => o.done).length} of ${list.length} mended`, at: null, island: list,
    steps: list.map(o => [o.done && o.on ? `${o.name}: ${o.on[0].toLowerCase()}${o.on.slice(1)}` : o.name, o.done ? 'done' : o.state === 'open' ? 'now' : 'later']) }] : [];
  const tabs = () => TABS.filter(t => t[0] === 'story' || t[0] === tab || all.some(m => m.tab === t[0]));      // a tab is there once there is something in it (Finn, 2026-12-29: a "menu that comes together")
  function read() {
    const book = orders(), open = jobs();
    all = [...island(book), ...open, ...done()];
    const groups = TABS.find(t => t[0] === tab)[2], rank = m => groups.indexOf(m.group);
    rows = all.filter(m => m.tab === tab);
    if (tab !== 'done') rows.sort((a, b) => rank(a) - rank(b));
  }
  function show(redraw = true) {
    read();
    const on = followed(), H = here(), now = picked();
    tabsEl.innerHTML = `${pad && tabs().length > 1 ? '<kbd class="cap">L1</kbd>' : ''}${tabs().map(([id, name]) => `<button type="button" tabindex="-1" data-tab="${id}" class="${id === tab ? 'on' : ''}">${BARE ? { story: 'Missions', challenges: 'Skills' }[id] ?? name : name}<i>${all.filter(m => m.tab === id && !m.island).length || ''}</i></button>`).join('')}${pad && tabs().length > 1 ? '<kbd class="cap">R1</kbd>' : ''}`;
    let group = null;
    listEl.innerHTML = rows.map((m, i) => (m.group !== group ? `<li class="head">${esc(group = m.group)}</li>` : '')
      + `<li class="job${m === now ? ' sel' : ''}" data-i="${i}"><i>${m.done ? '✓' : m.id === on ? '★' : m.island ? '▤' : ''}</i><b>${esc(m.title)}</b><span>${m.at ? far(Math.hypot(m.at.x - H.x, m.at.z - H.z)) : m.count ? `${m.count[0]} / ${m.count[1]}${m.count[2] ? ` ${m.count[2]}` : ''}` : ''}</span></li>`).join('')
      || `<li class="none">${tab === 'done' ? 'Nothing yet. What you finish is kept here.' : 'Nothing open here just now.'}</li>`;
    if (redraw) page(now);
    foot(now);
    listEl.querySelector('.sel')?.scrollIntoView({ block: 'nearest' });
    if (!(at[tab] > 0)) listEl.scrollTop = 0;                               // the first one with its heading over it
  }
  function page(m) {
    clearTimeout(drawing);
    pageEl.scrollTop = 0;
    if (!m) { sheet.innerHTML = ''; return; }
    const H = here(), facts = [], n = m.count;
    if (m.at) facts.push(`<b>${far(Math.hypot(m.at.x - H.x, m.at.z - H.z))}</b> ${compass(m.at.x - H.x, m.at.z - H.z)}`);
    if (n) facts.push(`<b>${n[0]}</b> of ${n[1]}${n[2] ? ` ${n[2]}` : ''}`);
    if (m.pay) facts.push(`<b>${m.pay}</b> cap${m.pay === 1 ? '' : 's'}`);
    if (m.note && !(m.id === 'story' && m.along)) facts.push(esc(m.note));
    sheet.innerHTML = `<div class="over">${esc([m.group === m.where ? '' : m.group, m.where, m.along].filter(Boolean).join(' · '))}</div><h2>${esc(m.title)}</h2><div class="facts">${facts.map(f => `<span>${f}</span>`).join('')}</div>`
      + (n && !m.done ? `<div class="bar"><i style="width:${Math.min(100, n[0] / n[1] * 100)}%"></i></div>` : '')
      + (m.say ? `<blockquote>${esc(m.say)}${m.who ? `<cite>${esc(m.who)}</cite>` : ''}</blockquote>` : '')
      + (m.opens ? `<div class="facts" style="margin-top:14px"><span>Mended, it brings back: <b>${esc(m.opens)}</b></span></div>` : '')
      + (m.at || m.island ? '<canvas></canvas>' : '')
      + (m.steps.length > 1 || (m.done && m.steps.length) ? `<ol>${m.steps.map(([t, how]) => `<li class="${how}">${esc(t)}</li>`).join('')}</ol>` : '');
    const canvas = sheet.querySelector('canvas');
    if (!canvas) return;
    const dots = Math.min(devicePixelRatio || 1, 2), w = Math.round(sheet.clientWidth * dots), h = Math.round(m.island ? Math.max(w * 0.5, Math.min(w * 0.86, (pageEl.clientHeight - 150) * dots)) : w * 0.5);   // the island whole on the page
    canvas.width = w; canvas.height = h;
    drawing = setTimeout(() => m.island ? drawIsland(canvas, m.island, dots) : drawWay(canvas, m, dots), 90);   // once the highlight rests on it
  }
  // The way there: you, the place and the paths between.
  function drawWay(canvas, m, dots) {
    const ctx = canvas.getContext('2d'), { width: w, height: h } = canvas, H = here(), dx = m.at.x - H.x, dz = m.at.z - H.z, near = Math.hypot(dx, dz) < 1100;
    const cx = near ? H.x + dx / 2 : m.at.x, cz = near ? H.z + dz / 2 : m.at.z, half = near ? Math.max(90, Math.abs(dz) * 0.68, Math.abs(dx) * 0.68 * h / w) : 300;
    const { X, Z } = drawLand(ctx, w, h, cx, cz, half), r = 11 * dots;
    if (near && Math.hypot(dx, dz) > 30) {
      ctx.setLineDash([5 * dots, 6 * dots]); ctx.strokeStyle = RED; ctx.lineWidth = 2 * dots;
      ctx.beginPath(); ctx.moveTo(X(H.x), Z(H.z)); ctx.lineTo(X(m.at.x), Z(m.at.z)); ctx.stroke(); ctx.setLineDash([]);
    }
    if (near) you(ctx, X(H.x), Z(H.z), H.heading, 12 * dots);
    star(ctx, X(m.at.x), Z(m.at.z), r);
    let named = m.named ? { d: 0, name: m.named } : null;                   // the trail or shop it is by
    if (!named) for (const s of world.WORKSHOPS) { const d = Math.hypot(s.x - m.at.x, s.z - m.at.z); if (d < 40 && !s.hidden && (!named || d < named.d)) named = { d, name: s.name }; }
    if (!named) for (const p of world.PATHS) if (p.name) for (let i = 0; i < p.pts.length; i += 2) { const d = Math.hypot(p.pts[i] - m.at.x, p.pts[i + 1] - m.at.z); if (d < 60 && (!named || d < named.d)) named = { d, name: p.name }; }
    if (named) word(ctx, named.name, X(m.at.x) + r * 1.5, Z(m.at.z) + 5 * dots, 14 * dots, w);
  }
  // The island and its orders. Broken: a dashed ring, with no number, since they are mended in any order. Mended: an inked disc, ticked. Whoever a repair brought out stands where
  // they went, on a dotted line from it.
  function drawIsland(canvas, list, dots) {
    const ctx = canvas.getContext('2d'), { width: w, height: h } = canvas, H = here(), pts = [H, ...list.filter(o => o.at).map(o => o.at), ...list.filter(o => o.opened?.came).map(o => ({ x: o.opened.came[0], z: o.opened.came[1] }))];
    const x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x)), z0 = Math.min(...pts.map(p => p.z)), z1 = Math.max(...pts.map(p => p.z));
    const { X, Z } = drawLand(ctx, w, h, (x0 + x1) / 2, (z0 + z1) / 2, Math.max(120, (z1 - z0) * 0.6, (x1 - x0) * 0.6 * h / w)), r = 12 * dots;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const spots = list.filter(o => o.at).map(o => ({ o, x: X(o.at.x), z: Z(o.at.z) }));      // two jobs at one door are drawn side by side
    for (let n = 0; n < 60; n++) for (const a of spots) for (const b of spots) if (a !== b) {
      const dx = b.x - a.x || 0.1, dz = b.z - a.z || (spots.indexOf(b) - spots.indexOf(a)) * 0.1, d = Math.hypot(dx, dz), push = (r * 2.4 - d) / 2;
      const level = Math.abs(dz) < r * 1.7 && Math.abs(dx) < r * 13 ? (r * 1.7 - Math.abs(dz)) / 4 * Math.sign(dz) : 0;   // and one under the other, so their names are clear
      if (push > 0) { a.x -= dx / d * push; b.x += dx / d * push; }
      a.z -= level; b.z += level;
    }
    // those who moved: a figure kept off the discs, its line under them, and the name on whichever side of it is clear
    const moved = list.filter(o => o.opened?.came && o.at).map(o => {
      let x = X(o.opened.came[0]), z = Z(o.opened.came[1]);
      for (const q of spots) { const d = Math.hypot(x - q.x, z - q.z) || 0.1, off = r * 1.8 - d; if (off > 0) { x += (x - q.x) / d * off; z += (z - q.z) / d * off; } }
      for (const q of spots) if (x > q.x && x < q.x + r * 2 + width(ctx, q.o.name, 13 * dots) && Math.abs(z - q.z) < r * 1.5) z = q.z + (z < q.z ? -1.5 : 1.5) * r;   // nor on a name
      const ax = X(o.at.x), az = Z(o.at.z);
      ctx.setLineDash([2 * dots, 5 * dots]); ctx.strokeStyle = RED; ctx.lineWidth = 2.2 * dots;
      ctx.beginPath(); ctx.moveTo(ax, az); ctx.quadraticCurveTo((ax + x) / 2 + 14 * dots, (az + z) / 2 - 22 * dots, x, z); ctx.stroke(); ctx.setLineDash([]);
      return { who: o.opened.who, x, z };
    });
    const taken = [];                                                         // [x0, y0, x1, y1] of what is written and drawn so far
    for (const { o, x, z } of spots) {
      ctx.beginPath(); ctx.arc(x, z, r, 0, 7);
      ctx.setLineDash(o.done ? [] : [4 * dots, 3 * dots]);
      ctx.fillStyle = o.done ? INK : PAPER; ctx.strokeStyle = o.done ? INK : o.state === 'open' ? RED : PENCIL; ctx.lineWidth = 2.2 * dots; ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = `800 ${13 * dots}px "Avenir Next", Arial, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = PAPER;
      if (o.done) ctx.fillText('✓', x, z + 4.6 * dots); ctx.textAlign = 'left';
      taken.push([x - r, z - r, x + r, z + r], word(ctx, o.name, x + r * 1.4, z + 4.5 * dots, 13 * dots, w, o.done || o.state === 'open' ? INK : 'rgba(70, 62, 50, .75)'));
    }
    for (const { who, x, z } of moved) {
      ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * dots;
      ctx.beginPath(); ctx.arc(x, z - 7 * dots, 3.6 * dots, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, z + 4 * dots, 6 * dots, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      const px = 12 * dots, l = width(ctx, who, px), hits = ([a, b]) => taken.reduce((n, q) => n + Math.max(0, Math.min(a + l, q[2]) - Math.max(a, q[0])) * Math.max(0, Math.min(b, q[3]) - Math.max(b - px, q[1])), a < 0 || a + l > w ? 1e9 : 0);
      const [left, y] = [[x + 9 * dots, z + 3 * dots], [x - 9 * dots - l, z + 3 * dots], [x - l / 2, z + 17 * dots], [x - l / 2, z - 14 * dots]].reduce((best, q) => hits(q) < hits(best) ? q : best);
      taken.push(word(ctx, who, left, y, px, w, RED));
    }
    you(ctx, X(H.x), Z(H.z), H.heading, 11 * dots);
  }
  const compass = (dx, dz) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(Math.atan2(dx, -dz) / (Math.PI / 4) + 8) % 8];
  function foot(m) {
    const can = m && !m.done && !m.island, on = m && m.id === followed(), K = (p, k) => touch() ? '' : pad ? p : k;
    footEl.innerHTML = legend([{ k: K('✕', 'Enter'), what: on ? m.id === 'story' ? 'Following' : 'Stop following' : 'Follow', act: 'follow', main: true, off: !can || (on && m.id === 'story') }, { k: K('□', 'X'), what: 'Show on the map', act: 'map', off: !m?.at },
      '|', !touch() && tabs().length > 1 && { k: K('L1 R1', 'Q E'), what: 'Tabs' }, !touch() && { k: K('R stick', ''), what: pad ? 'Scroll' : '' }, { k: K('◯', 'Esc'), what: 'Close', act: 'close', go: true }]);
  }
  const touch = () => document.body.classList.contains('touching');
  function turn(d) { const l = tabs(), i = l.findIndex(t => t[0] === tab); tab = l[(i + d + l.length) % l.length][0]; show(); }
  function move(d) {
    if (!rows.length) return;
    const from = inView(listEl, [...listEl.querySelectorAll('.job')], at[tab] ?? 0);
    at[tab] = Math.max(0, Math.min(rows.length - 1, from + d)); show();
  }
  function jump(d) {                                                        // to the next heading, or the one before
    const i = Math.min(at[tab] ?? 0, rows.length - 1), heads = rows.map((m, k) => k).filter(k => !k || rows[k].group !== rows[k - 1].group);
    const to = d > 0 ? heads.find(k => k > i) : heads.findLast(k => k < i);
    if (to !== undefined) { at[tab] = to; show(); }
  }
  function act(what) {
    const m = picked();
    if (what === 'close') return api.close();
    if (!m || m.done || m.island) return;
    if (what === 'follow') { follow(m); show(false); }
    if (what === 'map' && m.at) { api.close(); map(m); }
  }
  const api = {
    isOpen: () => !el.hidden,
    // Opens on what is followed, or on the story; or on the first of a group.
    open(group) {
      const on = followed();
      el.hidden = false; tab = 'story'; at = {}; opened();
      read();
      const m = group ? all.find(q => q.group === group && !q.done && q.id === on) ?? all.find(q => q.group === group && !q.done) : all.find(q => q.id === on);
      if (m) { tab = m.tab; read(); at[tab] = rows.indexOf(m) >= 0 ? rows.indexOf(m) : rows.findIndex(q => q.id === m.id); }
      show();
      if (group && m) listEl.querySelector('.sel')?.scrollIntoView({ block: 'center' });      // with the rest of its group under it
    },
    close() { if (!el.hidden) { el.hidden = true; clearTimeout(drawing); closed = performance.now(); } },
    justClosed: () => performance.now() - closed < 700,   // so a key still held from closing it does nothing in the game
    frame(nav, dt = 1 / 60) {
      if (!!nav !== pad) { pad = !!nav; show(false); }
      if (!nav) return;
      if (nav.close) return api.close();
      glide(pageEl, nav.scroll, dt);
      if (nav.l1) turn(-1); if (nav.r1) turn(1);
      if (nav.l2) jump(-1); if (nav.r2) jump(1);
      if (nav.up) move(-1); if (nav.down) move(1);
      if (nav.cross) act('follow'); else if (nav.square) act('map');
    },
    key(e) {
      const c = e.code;
      if (c === 'ArrowUp' || c === 'KeyW') move(-1);
      else if (c === 'ArrowDown' || c === 'KeyS') move(1);
      else if (c === 'PageUp' || c === 'KeyZ') jump(-1);
      else if (c === 'PageDown' || c === 'KeyC') jump(1);
      else if (e.repeat) return;
      else if (c === 'ArrowLeft' || c === 'KeyA' || c === 'KeyQ') turn(-1);
      else if (c === 'ArrowRight' || c === 'KeyD' || c === 'KeyE' || c === 'Tab') turn(1);
      else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') act('follow');
      else if (c === 'KeyX') act('map');
      else if (c === 'Escape' || c === 'KeyO') api.close();
    },
  };
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-tab]')?.dataset.tab, i = e.target.closest('[data-i]')?.dataset.i, a = e.target.closest('[data-do]')?.dataset.do;
    if (t) { tab = t; show(); } else if (a) act(a); else if (i !== undefined) { if (+i === (at[tab] ?? 0)) act('follow'); else { at[tab] = +i; show(); } }
  });
  addEventListener('resize', () => { if (!el.hidden) show(); });
  return api;
}
