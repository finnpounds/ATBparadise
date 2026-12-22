// The day book, drawn (daybook.js has the rules): each day's page as one picture, 1600 x 1000, the map of where you rode on the
// left with the line on it, the day's name, words, numbers and photos on the right. The same picture is what the screen shows and
// what is saved or shared, so there is only one to get right. Opened by itself in the morning, and from the pause menu.
import { nameOf, words, deeds, medals, read } from './daybook.js';
import * as US from './units.js';

const W = 1600, H = 1000, PAPER = '#f6f0e1', INK = '#2b2925', SOFT = '#7a7264', LINE = '#e2571e';
const HEAD = '"Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", sans-serif', BODY = 'system-ui, sans-serif';

// ---- Charts: a picture of each island's map, kept in this browser so a page can show an island you aren't on ----
const CHART = 1200;                       // pixels across
const db = globalThis.indexedDB ? new Promise((ok, no) => {
  const r = indexedDB.open('altbike.charts', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('charts');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
}) : Promise.reject(new Error('no IndexedDB'));
db.catch(() => {});
const ask = async (mode, f) => { const s = (await db).transaction('charts', mode).objectStore('charts'), q = f(s); return new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
async function keepChart(id, map) {
  if (await ask('readonly', s => s.count(id))) return;
  const c = document.createElement('canvas'); c.width = c.height = CHART;
  c.getContext('2d').drawImage(map, 0, 0, CHART, CHART);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.7));
  if (blob) await ask('readwrite', s => s.put({ blob, size: map.width }, id));
}
// An island's map: { img, size (metres across) }, the live one for the island you're on.
async function chart(id, here) {
  if (id === here.id) return { img: here.map, size: here.map.width };
  try { const c = await ask('readonly', s => s.get(id)); return c ? { img: await createImageBitmap(c.blob), size: c.size } : null; } catch { return null; }
}

// ---- Drawing ----
function wrap(g, text, x, y, w, lh, most = 99) {
  let line = '', n = 0;
  for (const word of text.split(' ')) {
    if (line && g.measureText(`${line} ${word}`).width > w) {
      if (n === most - 1) { g.fillText(`${line}…`, x, y); return y + lh; }
      g.fillText(line, x, y); y += lh; n++; line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  g.fillText(line, x, y);
  return y + lh;
}
// One island's piece of the map in a box: cropped to the ride, the line over it, photos numbered.
function drawMap(g, x, y, w, h, map, pieces, pins, name) {
  let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
  for (const p of pieces) for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); d = Math.max(d, p[i + 1]); }
  const size = map?.size ?? 2000;
  if (a > b) { a = c = -size / 2; b = d = size / 2; }
  const span = Math.min(size * Math.max(1, w / h), Math.max(500, (b - a) * 1.3, (d - c) * 1.3 * w / h)), k = w / span;   // metres across the box
  const hold = (mid, half) => half * 2 >= size ? 0 : Math.max(-size / 2 + half, Math.min(size / 2 - half, mid));   // the box stays on the map where it can
  const cx = hold((a + b) / 2, span / 2), cz = hold((c + d) / 2, h / k / 2), X = m => x + w / 2 + (m - cx) * k, Y = m => y + h / 2 + (m - cz) * k;
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = '#cfd8c4'; g.fillRect(x, y, w, h);
  if (map) { g.imageSmoothingQuality = 'high'; g.drawImage(map.img, X(-size / 2), Y(-size / 2), size * k, size * k); g.fillStyle = 'rgba(246,240,225,.28)'; g.fillRect(x, y, w, h); }
  g.lineJoin = g.lineCap = 'round';
  for (const [color, width] of [['rgba(255,255,255,.9)', 11], [LINE, 5.5]]) {
    g.strokeStyle = color; g.lineWidth = width;
    for (const p of pieces) { g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](X(p[i]), Y(p[i + 1])); g.stroke(); }
  }
  const dot = (px, py, r, fill, text) => {
    g.beginPath(); g.arc(px, py, r, 0, 7); g.fillStyle = fill; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
    if (text) { g.fillStyle = '#fff'; g.font = `700 17px ${BODY}`; g.textAlign = 'center'; g.fillText(text, px, py + 6); g.textAlign = 'left'; }
  };
  const first = pieces[0], last = pieces[pieces.length - 1];
  if (first) { dot(X(first[0]), Y(first[1]), 9, '#2f7d4f'); dot(X(last[last.length - 2]), Y(last[last.length - 1]), 9, INK); }
  for (const p of pins) dot(X(p.x), Y(p.z), 14, '#7c3f98', String(p.n));
  // Its name, north, and a scale.
  g.font = `800 24px ${HEAD}`;
  const label = name.toUpperCase(), lw = g.measureText(label).width;
  g.fillStyle = 'rgba(246,240,225,.92)'; g.fillRect(x, y, lw + 28, 40); g.fillStyle = INK; g.fillText(label, x + 14, y + 29);
  const [bar, long] = [[300 / US.FT, '300 ft'], [500 / US.FT, '500 ft'], [1000 / US.FT, '1,000 ft'], [US.MI / 4, '¼ mile'], [US.MI / 2, '½ mile'], [US.MI, '1 mile']].filter(([m]) => m * k < w * 0.3).pop() ?? [300 / US.FT, '300 ft'];
  g.fillStyle = 'rgba(246,240,225,.92)'; g.fillRect(x + w - bar * k - 32, y + h - 44, bar * k + 32, 44);
  g.fillStyle = INK; g.fillRect(x + w - bar * k - 16, y + h - 13, bar * k, 4); g.font = `600 17px ${BODY}`; g.textAlign = 'right'; g.fillText(long, x + w - 16, y + h - 20);
  g.fillText('N ↑', x + w - 14, y + 28); g.textAlign = 'left';
  g.restore();
  g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(x, y, w, h);
}
async function draw(page, { here, mapName, partName, creditOf, picture }) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(120,100,60,.05)'; for (let i = 0; i < 900; i++) g.fillRect((i * 733.3) % W, (i * 389.7) % H, 2, 2);   // the paper's flecks
  // Photos that are still in the album, spread over the day, four at most.
  const found = [];
  for (const [id, caption, map, x, z] of page.photos) { const img = await picture(id); if (img) found.push({ img, caption, map, x, z }); }
  const pick = found.length <= 4 ? found : [0, 1, 2, 3].map(i => found[Math.round(i * (found.length - 1) / 3)]);
  pick.forEach((p, i) => { p.n = i + 1; });
  // The islands ridden: the one ridden most big, any others in a row under it.
  const legs = page.legs.length ? page.legs.slice(0, 3) : [[page.map, '']], small = legs.slice(1), big = small.length ? 600 : 900;
  for (let i = 0; i < legs.length; i++) {
    const [id, line] = legs[i], box = i ? [50 + (i - 1) * (770 / small.length), 680, 770 / small.length - (i < small.length ? 20 : 0), 270] : [50, 50, 770, big];
    drawMap(g, ...box, await chart(id, here), read(line), pick.filter(p => p.map === id), mapName(id));
  }
  // The day.
  const x = 870, w = W - x - 50;
  let y = 84;
  g.fillStyle = SOFT; g.font = `700 24px ${HEAD}`;
  g.fillText([`DAY ${page.k}`, page.month.toUpperCase()].filter(Boolean).join('  ·  '), x, y);
  g.textAlign = 'right'; g.fillText(page.date, x + w, y); g.textAlign = 'left';
  const name = nameOf(page);
  let size = 74; do g.font = `800 ${size}px ${HEAD}`; while (g.measureText(name).width > w && (size -= 4) > 40);
  g.fillStyle = INK; g.fillText(name, x, y += 76);
  y += 16;
  const won = medals(page);
  if (won.length) { g.font = `700 22px ${BODY}`; g.fillStyle = '#9a5a12'; y = wrap(g, won.map(m => m.replaceAll(' ', '\u00a0')).join('   '), x, y + 24, w, 30, 2) - 24; }
  // Numbers.
  y += 22;
  const nums = [[US.miles(page.km * 1000), 'miles'], [US.ft(page.climb), 'ft climbed'], [US.kmhToMph(page.top), 'mph top'], [page.mins >= 60 ? `${Math.floor(page.mins / 60)}:${String(page.mins % 60).padStart(2, '0')}` : `${page.mins}`, page.mins >= 60 ? 'hours out' : 'min out']];
  nums.forEach(([n, what], i) => {
    const px = x + i * w / 4;
    g.fillStyle = INK; g.font = `800 46px ${HEAD}`; g.fillText(n, px, y + 40);
    g.fillStyle = SOFT; g.font = `600 18px ${BODY}`; g.fillText(what, px, y + 66);
  });
  y += 112;
  // Words.
  g.fillStyle = INK; g.font = `500 23px ${BODY}`;
  y = wrap(g, words(page, { mapName, partName }).join(' '), x, y, w, 33, 7);
  // What was done, two or three across.
  const list = deeds(page), room = pick.length ? 190 : 0, rows = Math.max(1, Math.floor((H - 60 - room - y - 14) / 32)), cols = list.length > rows * 2 ? 3 : 2;
  y += 14; g.font = `500 ${cols === 3 ? 18 : 20}px ${BODY}`;
  if (list.length > rows * cols) list.splice(rows * cols - 1, Infinity, ['＋', `${list.length - rows * cols + 1} more`]);
  list.forEach(([icon, text], i) => {
    const px = x + (i % cols) * w / cols, py = y + Math.floor(i / cols) * 32 + 18;
    g.fillStyle = INK; g.fillText(icon, px, py); g.fillText(text, px + 34, py, w / cols - 40);
  });
  // Photos, taped in a row.
  const pw = (w - 36) / 4, ph = pw * 2 / 3;
  pick.forEach((p, i) => {
    g.save();
    g.translate(x + i * (pw + 12) + pw / 2, H - 170); g.rotate([-0.025, 0.018, -0.012, 0.028][i]);
    g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
    g.fillStyle = '#fff'; g.fillRect(-pw / 2, -ph / 2 - 8, pw, ph + 50); g.shadowColor = 'transparent';
    const r = Math.max((pw - 14) / p.img.width, (ph - 4) / p.img.height), sw = (pw - 14) / r, sh = (ph - 4) / r;
    g.drawImage(p.img, (p.img.width - sw) / 2, (p.img.height - sh) / 2, sw, sh, -pw / 2 + 7, -ph / 2 - 1, pw - 14, ph - 4);
    g.fillStyle = '#7c3f98'; g.font = `700 15px ${BODY}`; g.fillText(String(p.n), -pw / 2 + 9, ph / 2 + 22);
    g.fillStyle = INK; g.font = `500 13px ${BODY}`; wrap(g, p.caption, -pw / 2 + 24, ph / 2 + 15, pw - 32, 15, 2);
    g.restore();
  });
  // The foot: the game, and whose map it is.
  g.fillStyle = SOFT; g.font = `600 15px ${BODY}`; g.fillText('AltBike · Best Day Ever', x, H - 26);
  g.textAlign = 'right'; g.fillText([...new Set(legs.map(l => creditOf(l[0])).filter(Boolean))].join(' · '), x + w, H - 26, w * 0.68); g.textAlign = 'left';
  return c;
}

// pages(): every page, the oldest first, today's so far last (or none). here: { id, map } the island you're on and its map canvas.
export function createDayPage({ pages, here, mapName, partName, creditOf, picture, toast }) {
  const css = document.createElement('style');
  css.textContent = `
    #daypage { position: fixed; inset: 0; z-index: 7; background: rgba(24,22,18,.94); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 12px; box-sizing: border-box; }
    #daypage[hidden] { display: none; }
    #daypage .sheet { flex: 0 1 auto; min-height: 0; display: flex; justify-content: center; }
    #daypage canvas { max-width: min(96vw, 1400px); max-height: calc(100vh - 82px); max-height: calc(100dvh - 82px); border-radius: 4px; box-shadow: 0 10px 50px rgba(0,0,0,.6); }
    #daypage p { color: #fff; font: 600 17px system-ui, sans-serif; }
    #daypage .bar { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px; color: #fff; font: 600 14px system-ui, sans-serif; }
    #daypage button { font: inherit; padding: 8px 14px; border-radius: 8px; border: 0; background: #3f3c36; color: #fff; cursor: pointer; }
    #daypage button:disabled { opacity: .35; cursor: default; }
    #daypage button b { color: #facc15; font-weight: 700; }
    body:has(#daypage:not([hidden])) #touch { visibility: hidden; }`;
  document.head.append(css);
  const el = document.createElement('div');
  el.id = 'daypage'; el.hidden = true;
  el.innerHTML = '<div class="sheet"></div><div class="bar"><button data-a="back"></button><span></span><button data-a="on"></button><button data-a="save"></button><button data-a="close"></button></div>';
  document.body.append(el);
  const sheet = el.querySelector('.sheet'), count = el.querySelector('span'), btn = a => el.querySelector(`[data-a="${a}"]`);
  let list = [], at = 0, canvas = null, turn = 0, padOn = false, closed = 0;
  const label = () => {
    const k = padOn ? ['◀', '▶', '□', '◯'] : ['←', '→', 'S', 'Esc'];
    btn('back').innerHTML = `<b>${k[0]}</b> Day before`; btn('on').innerHTML = `Day after <b>${k[1]}</b>`;
    btn('save').innerHTML = `<b>${k[2]}</b> Save as a picture`; btn('close').innerHTML = `<b>${k[3]}</b> Close`;
    btn('back').disabled = at <= 0; btn('on').disabled = at >= list.length - 1; btn('save').disabled = !list.length;
    count.textContent = list.length ? `${list[at].soFar ? 'Today so far' : `Day ${list[at].k}`} · page ${at + 1} of ${list.length}` : '';
  };
  async function show() {
    const mine = ++turn;                  // a page still being drawn when the next is asked for is dropped
    canvas = null; label();
    if (!list.length) { sheet.innerHTML = '<p>No pages yet. Each day you ride gets one when you go to sleep.</p>'; return; }
    try {
      const c = await draw(list[at], { here, mapName, partName, creditOf, picture });
      if (mine !== turn) return;
      canvas = c; sheet.replaceChildren(c);
    } catch (e) { if (mine === turn) sheet.innerHTML = '<p>This page could not be drawn.</p>'; console.error(e); }
  }
  function go(by) { const to = Math.max(0, Math.min(list.length - 1, at + by)); if (to !== at) { at = to; show(); } }
  function savePicture() {
    if (!canvas) return;
    const name = `best-day-ever-day-${list[at].k}.png`;
    canvas.toBlob(async blob => {
      if (!blob) return toast('The picture could not be made.', 3);
      const file = new File([blob], name, { type: 'image/png' });
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {   // a phone's share sheet
        try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
      }
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast(`Saved ${name} to your downloads.`, 3);
    }, 'image/png');
  }
  const api = {
    isOpen: () => !el.hidden,
    // Opens on the last finished day (in the morning) or on today so far.
    open(last = false) {
      list = pages(); at = list.length - 1;
      if (last && list[at]?.soFar && at > 0) at--;
      if (document.pointerLockElement) document.exitPointerLock();
      el.hidden = false; show();
    },
    close() { if (el.hidden) return; el.hidden = true; turn++; closed = performance.now(); sheet.replaceChildren(); canvas = null; },
    justClosed: () => performance.now() - closed < 700,   // so a key still held from closing it does nothing in the game
    frame(nav) {
      if (!!nav !== padOn) { padOn = !!nav; label(); }
      if (!nav) return;
      if (nav.left) go(-1); if (nav.right) go(1);
      if (nav.save) savePicture();
      if (nav.close) api.close();
    },
    key(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') go(-1);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') go(1);
      else if (e.repeat) return;
      else if (e.code === 'KeyS') savePicture();
      else if (['Escape', 'Enter', 'NumpadEnter', 'Space'].includes(e.code)) api.close();
    },
    keepChart: () => keepChart(here.id, here.map).catch(() => {}),
  };
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'back') go(-1); if (a === 'on') go(1); if (a === 'save') savePicture(); if (a === 'close') api.close();
  });
  return api;
}
