// The full map: the whole world north-up, opened with M. Click a marker to travel to it, click
// elsewhere to drop a waypoint, and point at a trail to see its name. On a controller a cursor does the pointing.
// It zooms (Finn, 2026-12-19: "add zoom on the map"): the mouse wheel or + and - zoom about the pointer, dragging pans,
// and on a controller R2 and L2 zoom about the cursor, the view following the cursor to the edges.
// Like an RPG's map (Finn, 2026-12-19: "a lot of things are overlapping ... make like a key on the side ... pop up in full
// fidelity when you ... zoom into the map"): a key down the side names each kind of mark with how many there are, and a click
// on it hides or shows that kind (state.settings.mapHide). Marks that would sit on top of a more important one shrink to a
// small dot until you zoom in enough to part them; names show once zoomed in (most important first, none overlapping), and
// whatever is under the pointer or cursor always gets a card with its whole name.
import * as world from './world.js';
import { drawIcon, drawLifts, drawShape, drawWay, LIFT_COLOR, shapePicture, SHAPES } from './minimap.js';
import { careWord } from './plows.js';
import { legend } from './pad.js';
import * as US from './units.js';
import { MAPS, MAP_ID, mayTravel } from './maps.js';
import { FIVE, LAY, PICTURE, REACH, SHEET, STORY_SHEET, apart, isleAt as isleOn, onSheet as placeOn } from './chart.js';

// The kinds of mark, most important first (drawn on top, named first). Goals (the waypoint, the story, races) can't be hidden.
export const KINDS = [
  ['goal', 'Goals', '#facc15', null, 'star'], ['orders', 'Work orders', '#7c3f16', null, 'order'], ['missions', 'Other missions', '#e5e7eb', null, 'diamond'], ['grow', 'Where your trees grow', '#5f9150', '🌱', 'sapling'], ['lifts', 'Lifts', LIFT_COLOR, '🚡'], ['places', 'Home, boats and the train', '#84cc16'], ['shop', 'Workshops', '#e8742c'], ['games', 'Games', '#16a34a', '🥏'],
  ['woods', 'Woods challenges', '#b45309', '🎯'], ['camp', 'Campsites', '#a16207', '⛺'], ['hangouts', 'Hangouts', '#7c2d12', '🔥'], ['sprint', 'Sprints', '#3b82f6'], ['people', 'People', '#f9fafb'],
  ['dares', 'Dares', '#c026d3', '🚩'], ['friends', 'Friends', '#22d3ee'], ['riders', 'Riders', '#a3e635'], ['stash', 'Boxes', '#e6b422', null, 'tip'], ['summit', 'Summits', '#6b7280'], ['work', 'Trail work', '#ea580c', '⛏'],
  ['geese', 'Geese', '#a8a29e'],
];
const RANK = Object.fromEntries(KINDS.map(([k], i) => [k, i]));

// map is the minimap's picture of the world (one pixel per metre). onClick is called with the
// { x, z } clicked. Returns { isOpen, open, close, draw(bike, marks, waypoint, summary, cursor) }: cursor,
// when a controller is in use, is { x, z, label }, label saying what Cross would do there.
// ridden(name) adds your times on a trail to its name.
// quests: { list() -> [{ id, group, title, note, at }], pick(mission), tracked() -> id }, the Missions tab (main.js missions()).
// shops() -> the same rows for No Hurry's Shops tab, look(row) opens that shop's page (shopguide.js); without them there is no such tab.
// chart: { on() -> whether zooming out past the whole island shows all of them (chart.js), go(id): flies there, five: Story mode's, its five islands to look at and no flying }.
export function createBigMap(map, onClick, prefs = () => ({}), quests = { list: () => [], pick() {}, tracked: () => null }, veil = null, ridden = () => '', chart = { on: () => false, go() {} }) {
  const el = document.getElementById('bigmap');
  el.innerHTML = `<div class="row"><canvas></canvas><div class="side"><nav><button data-tab="missions">Missions</button>${quests.shops ? '<button data-tab="shops">Shops</button>' : ''}<button data-tab="key">Key</button></nav><ul class="quests"></ul><ul class="key"></ul></div></div><p></p><nav class="legend"></nav>`;
  const keyEl = el.querySelector('.key'), questEl = el.querySelector('.quests'), sideEl = el.querySelector('.side'), hidden = () => new Set(prefs().mapHide ?? []);
  // What you are in the middle of comes first, whatever order main.js lists them in.
  const FIRST = ['Racing now', 'Story', 'Side quests'], place = m => (FIRST.indexOf(m.group) + 1) || 9, missions = () => { if (tab === 'shops') return quests.shops(); const l = quests.list(), groups = [...new Set(l.map(m => m.group))]; return l.slice().sort((a, b) => place(a) - place(b) || groups.indexOf(a.group) - groups.indexOf(b.group)); };
  let tab = 'missions', questsWere = '', sel = -1;   // sel: the mission highlighted from the controller or the arrow keys
  const showTab = t => { if (t !== tab) { sel = -1; questsWere = ''; } tab = t; for (const b of sideEl.querySelectorAll('[data-tab]')) b.classList.toggle('on', b.dataset.tab === t); questEl.hidden = t === 'key'; keyEl.hidden = t !== 'key'; };
  showTab(tab);
  sideEl.querySelector('nav').addEventListener('click', e => { const t = e.target.closest('[data-tab]')?.dataset.tab; if (t) showTab(t); });
  questEl.addEventListener('click', e => {
    const id = e.target.closest('[data-quest]')?.dataset.quest, m = missions().find(q => q.id === id);
    if (!m) return;
    if (tab === 'shops') return quests.look(m);
    quests.pick(m);
    if (m.at && quests.tracked() === m.id) {          // and the map goes to it
      view.x = m.at.x; view.z = m.at.z; view.zoom = Math.max(view.zoom, 2.5); hold();
    }
    questsWere = '';
  });
  const toggleKind = k => {
    const p = prefs(), h = hidden();
    if (!k || k === 'goal') return;
    if (h.has(k)) h.delete(k); else h.add(k);
    p.mapHide = [...h];
  };
  keyEl.addEventListener('click', e => toggleKind(e.target.closest('[data-kind]')?.dataset.kind));
  let ksel = null;                                    // the kind highlighted in the key from the controller or the arrow keys
  let keyWas = '', pointer = null;                    // the key as last written; the pointer's place on the canvas, in its pixels
  const canvas = el.querySelector('canvas'), caption = el.querySelector('p'), help = el.querySelector('.legend'), ctx = canvas.getContext('2d');
  let open = false, size = 0, hover = '', barWas = '';
  // A trail's name as its sign has it: its grade mark first, its length after (world.trailInfo).
  const signed = name => { const t = name && world.trailInfo(name); return t ? `${t.mark} ${name}, ${US.far(t.length)}${t.jumps ? `, ${t.jumps} jumps` : ''}${careWord(t) && `, ${careWord(t)}`}${ridden(name)}` : name; };
  // What is in view: its middle in world metres, and the zoom (1 is the whole world, up to 8 times closer).
  const view = { x: 0, z: 0, zoom: 1 }, MOST = 8;
  let seen = view;                                    // the bike, as last drawn: + and - zoom about it
  const span = () => world.HALF / view.zoom;          // half the width of the view, in metres
  const hold = () => {                                // keep the view on the world
    const m = world.HALF - span();
    view.x = Math.max(-m, Math.min(m, view.x)); view.z = Math.max(-m, Math.min(m, view.z));
  };
  // The chart of every island: open, the picture (fetched the first time), the island picked, and when the wheel last turned (it takes a fresh turn to go over the edge or back).
  let wide = false, sheet = null, chosen = null, wheeled = 0;
  const SEA = chart.five ? STORY_SHEET : SHEET, ISLES = chart.five ? FIVE : Object.keys(LAY), onSheet = (id, x, z) => placeOn(id, x, z, SEA), isleAt = (u, v) => isleOn(u, v, SEA, ISLES);
  let five = null;                                    // the picture with only the story's islands in it, made once
  const picture = () => {
    if (!sheet) { sheet = new Image(); sheet.src = PICTURE; }
    if (!sheet.complete || !sheet.naturalWidth) return null;
    if (!chart.five) return sheet;
    if (!five) {                                       // each island's own round of the picture, its edge let go into the sea
      const k = sheet.naturalWidth / SHEET.w, n = Math.round(SEA.w * k), bit = document.createElement('canvas'), b = bit.getContext('2d'); five = document.createElement('canvas'); five.width = five.height = n;
      const f = five.getContext('2d'); f.fillStyle = '#3a8098'; f.fillRect(0, 0, n, n);
      for (const id of ISLES) {
        const r = (LAY[id][2] + REACH) * k, [x, y] = LAY[id]; bit.width = bit.height = Math.ceil(r * 2);
        b.drawImage(sheet, (SHEET.x - x) * k + r, (SHEET.y - y) * k + r);
        const g = b.createRadialGradient(r, r, r - 0.3 * k, r, r, r); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); b.globalCompositeOperation = 'destination-in'; b.fillStyle = g; b.fillRect(0, 0, r * 2 + 1, r * 2 + 1);
        f.drawImage(bit, (x - SEA.x) * k - r, (y - SEA.y) * k - r);
      }
    }
    return five;
  };
  function overEdge(out) {
    picture(); if (out) chart.opened?.();
    wide = out; chosen = null; barWas = '';
    view.x = view.z = 0; view.zoom = 1;
  }
  // Zoom by a factor, keeping the world point p where it is on screen. Out from the whole island is the chart, in from there the island again.
  function zoomBy(f, p = view) {
    if (wide) { if (f > 1) overEdge(false); return; }
    if (f < 1 && view.zoom <= 1 && chart.on()) return overEdge(true);
    const before = view.zoom;
    view.zoom = Math.max(1, Math.min(MOST, view.zoom * f));
    const r = before / view.zoom;
    view.x = p.x + (view.x - p.x) * r; view.z = p.z + (view.z - p.z) * r;
    hold();
  }

  // The way onto the chart that is always in sight (Finn, 2026-12-29, on Loch Ring: "I literally can't get off"): all the islands, small, in a corner of the island's own map, on the
  // left when you are under the right one. Pressed, it is the chart.
  const SMALL = 0.21, EDGE = 0.012;
  let corner = 1;                                     // 1 the bottom right, 0 the bottom left
  const inSmall = (u, v) => !wide && chart.on() && v > 1 - SMALL - EDGE && (corner ? u > 1 - SMALL - EDGE : u < SMALL + EDGE);
  const onSmall = p => inSmall((p.x - view.x) / span() / 2 + 0.5, (p.z - view.z) / span() / 2 + 0.5);
  function drawSmall(px, bike, lit) {
    const w = px * SMALL, u = (bike.x - view.x) / span() / 2 + 0.5, v = (bike.z - view.z) / span() / 2 + 0.5, over = 1 - SMALL - EDGE * 3;
    if (v > over) { if (u > over) corner = 0; else if (u < 1 - over) corner = 1; }
    const x = corner ? px - w - px * EDGE : px * EDGE, y = px - w - px * EDGE, pic = picture(), [hx, hy] = onSheet(MAP_ID, bike.x, bike.z), fs = Math.max(px / 58, 9 * Math.min(devicePixelRatio, 2));
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, w, w * 0.05); ctx.fillStyle = '#3a8098'; ctx.fill(); ctx.clip();
    if (pic) { ctx.imageSmoothingEnabled = true; ctx.drawImage(pic, x, y, w, w); }
    ctx.fillStyle = 'rgba(16, 44, 56, .72)'; ctx.fillRect(x, y + w - fs * 1.7, w, fs * 1.7); ctx.restore();
    ctx.beginPath(); ctx.roundRect(x, y, w, w, w * 0.05); ctx.strokeStyle = lit ? '#ffd23a' : '#fff'; ctx.lineWidth = px / (lit ? 170 : 300); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + hx * w, y + hy * w, px / 130, 0, 6.283); ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#1d1d1f'; ctx.lineWidth = px / 500; ctx.fill(); ctx.stroke();
    ctx.font = `700 ${Math.round(fs)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(chart.five ? 'The islands' : 'Every island', x + w / 2, y + w - fs * 0.82);
    ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
  }

  // Where on the world a mouse event points.
  const at = e => {
    const box = canvas.getBoundingClientRect();
    return { x: view.x + ((e.clientX - box.left) / box.width * 2 - 1) * span(), z: view.z + ((e.clientY - box.top) / box.height * 2 - 1) * span() };
  };
  let drag = null;                                    // a press that moves more than a few pixels pans instead of clicking
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', () => { setTimeout(() => { drag = null; }); });
  canvas.addEventListener('click', e => { if (drag?.moved) return; const p = at(e); if (wide) api.pick(p); else if (onSmall(p)) overEdge(true); else onClick(p); });
  canvas.addEventListener('pointermove', e => {
    if (drag && (drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6)) {
      const per = 2 * span() / canvas.getBoundingClientRect().width;
      view.x -= (e.clientX - drag.x) * per; view.z -= (e.clientY - drag.y) * per;
      hold();
      drag = { x: e.clientX, y: e.clientY, moved: true };
    }
    const p = at(e), box = canvas.getBoundingClientRect();
    hover = onSmall(p) ? '' : world.trailAt(p.x, p.z, 25);
    canvas.style.cursor = onSmall(p) ? 'pointer' : '';
    pointer = { x: (e.clientX - box.left) / box.width * size, y: (e.clientY - box.top) / box.height * size };
  });
  canvas.addEventListener('pointerleave', () => { pointer = null; });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const fresh = e.timeStamp - wheeled > 250, edge = wide || (e.deltaY > 0 && view.zoom <= 1);
    wheeled = e.timeStamp;
    if (!edge || fresh) zoomBy(Math.exp(-e.deltaY * 0.0025), at(e));
  }, { passive: false });

  help.addEventListener('click', e => {
    const what = e.target.closest('[data-do]')?.dataset.do;
    if (what === 'choose') api.choose(); else if (what === 'side') api.show(); else if (what === 'book') { api.close(); quests.book(); } else if (what === 'close') api.close(); else if (what === 'fly') chart.go(chosen); else if (what === 'chart') overEdge(true);
    else if (what) api.zoom(what === 'in' ? 1 : -1);
  });

  const unit = p => [p.x / world.HALF / 2 + 0.5, p.z / world.HALF / 2 + 0.5];
  // The controller's cursor: a ring with a cross through it, x and z metres from the view's corner, k pixels a metre.
  function drawCursor(mx, mz, k, dot) {
    const x = mx * k, y = mz * k;
    for (const [color, w] of [['#1d1d1f', 1.8], ['#fff', 1]]) {
      ctx.strokeStyle = color; ctx.lineWidth = dot / 2.5 * w;
      ctx.beginPath();
      ctx.arc(x, y, dot * 2.2, 0, 6.283);
      ctx.moveTo(x - dot * 3.4, y); ctx.lineTo(x - dot * 1.2, y); ctx.moveTo(x + dot * 1.2, y); ctx.lineTo(x + dot * 3.4, y);
      ctx.moveTo(x, y - dot * 3.4); ctx.lineTo(x, y - dot * 1.2); ctx.moveTo(x, y + dot * 1.2); ctx.lineTo(x, y + dot * 3.4);
      ctx.stroke();
    }
  }
  // The chart: the picture, each island's name, where you are, and the way over to the one pointed at or picked. aim: the pointer or the cursor, 0 to 1 across and down.
  function drawChart(px, bike, aim) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = '#3a8098'; ctx.fillRect(0, 0, px, px);
    const pic = picture(); if (pic) ctx.drawImage(pic, 0, 0, px, px);
    const here = onSheet(MAP_ID, bike.x, bike.z).map(v => v * px), over = aim && isleAt(...aim), to = [chosen, over].find(id => id && id !== MAP_ID), fs = Math.max(px / 52, 10 * Math.min(devicePixelRatio, 2));
    if (to && !chart.five) {                           // over the sea, a little round
      const [x, y] = onSheet(to).map(v => v * px), mx = (x + here[0]) / 2 + (y - here[1]) * 0.12, my = (y + here[1]) / 2 - (x - here[0]) * 0.12;
      ctx.beginPath(); ctx.moveTo(...here); ctx.quadraticCurveTo(mx, my, x, y);
      ctx.setLineDash([px / 90, px / 110]); ctx.lineWidth = px / 260; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]);
      drawIcon(ctx, '🚁', (here[0] + 2 * mx + x) / 4, (here[1] + 2 * my + y) / 4, Math.round(px / 26));
    }
    ctx.font = `700 ${Math.round(fs)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round';
    for (const id of ISLES) {
      const [x, y] = onSheet(id).map(v => v * px), name = MAPS[id].name, half = ctx.measureText(name).width / 2 + 4, lit = id === chosen || id === over;
      const tx = Math.max(half, Math.min(px - half, x)), ty = Math.min(px - fs * 1.3, y + LAY[id][2] / SEA.w * px);
      ctx.lineWidth = fs / 3.2; ctx.strokeStyle = 'rgba(16, 44, 56, .85)'; ctx.strokeText(name, tx, ty);
      ctx.fillStyle = id === MAP_ID ? '#ffd23a' : lit ? '#fff' : '#f3ead2'; ctx.fillText(name, tx, ty);
    }
    ctx.beginPath(); ctx.arc(...here, px / 110, 0, 6.283); ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#1d1d1f'; ctx.lineWidth = px / 400; ctx.fill(); ctx.stroke();
    ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
    const id = chosen ?? over;
    if (chart.five) return !id ? 'The islands' : id === MAP_ID ? `${MAPS[id].name}: you are here` : `${MAPS[id].name}, ${US.far(apart(MAP_ID, id))} away`;
    return !id ? 'Every island. Pick one to fly there.' : id === MAP_ID ? `${MAPS[id].name}: you are here` : `${MAPS[id].name}, ${US.far(apart(MAP_ID, id))} · ${MAPS[id].blurb}`;
  }

  const api = {
    isOpen: () => open,
    open(bike) {                                      // opens on the bike, at the zoom it was left at
      open = true; el.hidden = false; quests.opened?.(); if (wide) overEdge(false);
      if (bike) { view.x = bike.x; view.z = bike.z; hold(); }
    },
    chart() { if (chart.on()) overEdge(!wide); },    // every island, or back to this one
    onSmall,                                         // whether a point on the map is on the small picture of them
    wide: () => wide,                                // the chart is up, not the island's own map
    here: b => { const [u, v] = onSheet(MAP_ID, b.x, b.z); return { x: (u - 0.5) * 2 * world.HALF, z: (v - 0.5) * 2 * world.HALF }; },   // where you are on the chart, as a point on the map's square
    // An island pressed on the chart, p as a point on the map's square: the first press picks it, a second flies there. This island is the way back to its own map.
    pick(p) {
      const id = isleAt(...unit(p));
      if (id === MAP_ID) return overEdge(false);
      if (chart.five) { chosen = id; return; }         // to look at: the trains go there
      if (id && id === chosen) return chart.go(id);
      chosen = id;
    },
    label(p) { const id = isleAt(...unit(p)); return !id ? '' : id === MAP_ID ? 'Back to this island' : chart.five ? '' : id === chosen ? `Fly to ${MAPS[id].name}` : `Pick ${MAPS[id].name}`; },
    // Through the missions from the controller or keys: step(1) or step(-1) moves the highlight (scrolling the list to it),
    // choose() tracks the highlighted one, as a click would.
    step(dir) {
      if (tab === 'key') {                           // the key open: through its kinds instead
        const kinds = [...keyEl.querySelectorAll('[data-kind]:not(.fixed)')].map(li => li.dataset.kind), i = kinds.indexOf(ksel);
        if (!kinds.length) return;
        ksel = kinds[i < 0 ? (dir > 0 ? 0 : kinds.length - 1) : Math.max(0, Math.min(kinds.length - 1, i + dir))];
        keyWas = '';
        requestAnimationFrame(() => keyEl.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }));
        return;
      }
      const list = missions();
      if (!list.length) return;
      if (tab === 'key') showTab('missions');
      sel = sel < 0 ? (dir > 0 ? 0 : list.length - 1) : Math.max(0, Math.min(list.length - 1, sel + dir));
      questsWere = '';
      requestAnimationFrame(() => questEl.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }));
    },
    choose() {
      if (tab === 'key') { if (ksel) toggleKind(ksel); else this.step(1); return true; }   // hide or show the highlighted kind
      const m = missions()[sel];
      if (!m) { if (tab === 'shops') this.step(1); return tab === 'shops'; }
      questEl.querySelector('.sel')?.click();
      return true;
    },
    side: () => tab,                               // which side tab shows: 'missions', 'shops' or 'key'
    show(t) { showTab(t ?? (tab === 'key' ? 'missions' : tab === 'missions' && quests.shops ? 'shops' : 'key')); },   // a side tab, or the next one
    zoom(step, about = seen) { zoomBy(step > 0 ? 1.5 : 1 / 1.5, about); },   // a step in (1) or out (-1), about a world point, or the bike
    look(x, z) { if (wide) overEdge(false); view.zoom = Math.max(view.zoom, 3); view.x = x; view.z = z; hold(); },   // that place, close in
    close() { open = false; el.hidden = true; },
    // routes: as the minimap's.
    draw(bike, marks, waypoint, summary, cursor, routes = []) {
      seen = bike;
      const phone = innerHeight <= 480, beside = innerWidth > 640, under = !beside && innerHeight > 600;   // the missions and the key go beside the map, or under it on a phone held upright
      const css = Math.min(innerWidth - 32 - (beside ? 270 : 0), innerHeight - (phone ? 78 : 122) - (under ? 150 : 0)), px = Math.round(css * Math.min(devicePixelRatio, 2));
      if (px !== size) { size = canvas.width = canvas.height = px; canvas.style.width = canvas.style.height = css + 'px'; }
      // The controller's cursor pulls the view along once it nears an edge.
      if (cursor && view.zoom > 1) {
        const room = span() * 0.8;
        view.x += Math.max(0, Math.abs(cursor.x - view.x) - room) * Math.sign(cursor.x - view.x);
        view.z += Math.max(0, Math.abs(cursor.z - view.z) - room) * Math.sign(cursor.z - view.z);
        hold();
      }
      // A marker's size grows a little as you zoom in, so close in they read as icons, not specks.
      const k = px / (2 * span()), dot = px / 110 * Math.min(1.45, 0.8 + 0.13 * (view.zoom - 1)), left = view.x - span(), top = view.z - span();   // pixels per metre; the size of a marker
      const per = map.width / (2 * world.HALF);         // the map picture's pixels per metre
      if (wide) {
        const aim = cursor ? unit(cursor) : pointer && [pointer.x / px, pointer.y / px], touch = document.body.classList.contains('touching'), pad = cursor && !touch;
        sideEl.hidden = true;                          // what is to be done is all on this island
        caption.textContent = drawChart(px, bike, aim);
        if (cursor) drawCursor(cursor.x + world.HALF, cursor.z + world.HALF, px / (2 * world.HALF), px / 110);
        const bar = legend([
          pad ? cursor.label && { k: '✕', what: cursor.label, main: true } : !chart.five && { what: chosen ? `${touch ? 'Tap' : 'Click'} it again, or` : `${touch ? 'Tap' : 'Click'} an island to pick it` },
          !pad && chosen && !chart.five && { what: `Fly to ${MAPS[chosen].name}`, act: 'fly', main: true },
          '|',
          { k: touch ? '' : pad ? 'L3' : 'E', what: 'This island', act: 'in' },
          { k: touch ? '' : pad ? '◯' : 'M', what: 'Close', act: 'close', go: true },
        ]);
        if (bar !== barWas) help.innerHTML = barWas = bar;
        return;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = view.zoom < 3;        // close in, the map's pixels stay crisp
      ctx.drawImage(map, (left + world.HALF) * per, (top + world.HALF) * per, 2 * span() * per, 2 * span() * per, 0, 0, px, px);
      const fog = veil?.();                            // places not yet been near: a soft haze (fog.js), under every mark
      if (fog) {
        const pf = fog.width / (2 * world.HALF);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(fog, (left + world.HALF) * pf, (top + world.HALF) * pf, 2 * span() * pf, 2 * span() * pf, 0, 0, px, px);
      }
      ctx.lineJoin = 'round';                          // outlined text without spikes
      const font = `600 ${Math.round(px / 62)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
      ctx.font = font;
      // The key: each kind there is, its count, and whether it is shown. Rewritten only when something in it changes.
      const off = hidden(), count = {};
      for (const m of marks) if (m.tag !== '') count[m.kind ?? 'goal'] = (count[m.kind ?? 'goal'] ?? 0) + 1;
      const keyNow = KINDS.filter(([kd]) => count[kd]).map(([kd]) => `${kd}${count[kd]}${off.has(kd)}`).join() + innerWidth + ksel;
      sideEl.hidden = !beside && !under;
      sideEl.style.maxHeight = under ? '' : `${css + 6}px`;
      sideEl.style.height = under ? `${Math.min(360, innerHeight - css - (document.body.classList.contains('touching') ? 160 : 110))}px` : '';
      // The missions: grouped, each with how far off it is; the one tracked lit. Rewritten when any of that changes.
      const list = missions(), on = quests.tracked(), far = m => m.at ? Math.hypot(m.at.x - bike.x, m.at.z - bike.z) : null;
      const sayFar = d => d == null ? '' : US.far(d);
      const questsNow = list.map(m => `${m.id}${m.title}${m.note}${sayFar(far(m))}`).join() + on + sel;
      if (questsNow !== questsWere) {
        questsWere = questsNow;
        let group = '';
        questEl.innerHTML = list.map(m => (m.group !== group ? `<li class="group">${(group = m.group)}</li>` : '')
          + `<li data-quest="${m.id}" class="${m.id === on ? 'on' : ''}${m.at ? '' : ' nowhere'}${list.indexOf(m) === sel ? ' sel' : ''}"><b>${m.at ? (m.mark ? `<img class="glyph tree" src="${shapePicture(m.mark)}" alt="">` : m.repair ? `<img class="glyph" src="${shapePicture({ shape: 'order', now: m.id === on || (!on && m.id === 'story') })}" alt="">` : m.id === on || (!on && m.id === 'story') ? '<i class="glyph now">★</i>' : `<i class="glyph${m.id === 'story' ? ' story' : ''}">◆</i>`) : ''}${m.title}</b><span>${m.note}</span>${m.at ? `<em>${sayFar(far(m))}</em>` : ''}</li>`).join('')
          + `<li class="note">${tab === 'shops' ? 'Pick one to look over its parts.' : list.length ? 'Follow one and the ★ goes to it.' : 'Nothing to do for anyone right now.'}</li>`;
      }
      if (keyNow !== keyWas) {
        keyWas = keyNow;
        keyEl.innerHTML = KINDS.filter(([kd]) => count[kd]).map(([kd, name, color, icon, shape]) =>
          `<li data-kind="${kd}" class="${off.has(kd) ? 'off' : ''}${kd === 'goal' ? ' fixed' : ''}${kd === ksel ? ' sel' : ''}"><i style="${shape === 'order' || shape === 'sapling' ? `background:url(${shapePicture({ shape, color, icon })}) center / 20px no-repeat;box-shadow:none;border:0` : shape ? `background:none;box-shadow:none;border:0;color:${shape === 'tip' ? '#1d1d1f' : color};-webkit-text-stroke:.6px #333;font-size:15px` : icon ? `border-color:${color}` : `background:${color}`}">${shape ? SHAPES[shape] ?? '' : icon ?? ''}</i>${name}<b>${count[kd]}</b></li>`).join('');
      }
      if (!off.has('lifts')) drawLifts(ctx, dot * 0.34, (x, z) => [(x - left) * k, (z - top) * k]);   // over the fog, under every mark
      for (const r of routes) drawWay(ctx, r, dot * (r.thin ? 0.5 : 0.62), (x, z) => [(x - left) * k, (z - top) * k]);
      // Most important first: each mark is drawn whole unless it would sit on one already placed, when it is a small dot
      // under them until a closer zoom parts them. Then names, again most important first, none on top of another.
      const shown = marks.filter(m => !off.has(m.kind) || m.kind === 'goal' || !m.kind)
        .map(m => ({ m, x: (m.x - left) * k, y: (m.z - top) * k, r: m.shape === 'sapling' ? dot * 3.1 : m.big ? dot * 2.4 : m.icon ? dot * 1.9 : m.shape === 'star' ? dot * 2 : m.shape === 'order' ? dot * (m.now ? 2.3 : 1.9) : m.shape ? dot * 1.5 : dot, rank: RANK[m.kind ?? 'goal'] ?? 99 }))
        .map(q => q.m.shape === 'sapling' ? { ...q, y: q.y - q.r * 0.9 } : q)      // a small tree stands on its spot
        .filter(q => q.x > -40 && q.y > -40 && q.x < px + 40 && q.y < px + 40)
        .sort((a, b) => a.rank - b.rank);
      const placed = [];
      for (const q of shown) {
        const tree = q.m.shape === 'sapling';        // (gives way only to another tree)
        q.small = !q.m.guide && placed.some(p => (!tree || p.m.shape === 'sapling') && Math.hypot(p.x - q.x, p.y - q.y) < (p.r + q.r) * (tree ? 0.5 : 0.8));
        if (!q.small) placed.push(q);
      }
      // The one under the pointer, or the controller's cursor, gets a card; any mark, even a small one.
      const aim = cursor ? { x: (cursor.x - left) * k, y: (cursor.z - top) * k } : pointer;
      let pick = null;
      if (aim) for (const q of shown) { const d = Math.hypot(q.x - aim.x, q.y - aim.y); if (d < Math.max(q.r, dot) * 1.6 && (!pick || d < pick.d)) pick = { q, d }; }
      ctx.lineWidth = dot / 4;
      for (const q of shown.filter(q => q.small)) {   // the small ones first, under the rest
        ctx.beginPath(); ctx.arc(q.x, q.y, dot * 0.45, 0, 6.283);
        ctx.fillStyle = q.m.color; ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
      }
      for (const q of [...placed].reverse()) {      // then the whole ones, the most important last, on top
        const { m, x, y } = q;
        if (m.shape) {                        // an objective, another mission or a stash tip: its own shape
          ctx.save(); ctx.translate(x, y); drawShape(ctx, m, q.r, m.pulse ? performance.now() : 0); ctx.restore();
          ctx.font = font;
          continue;
        }
        ctx.beginPath();
        ctx.arc(x, y, q.r, 0, 6.283);
        ctx.fillStyle = m.icon ? '#fff' : m.color; ctx.strokeStyle = m.icon ? m.color : '#fff';
        ctx.lineWidth = m.icon ? dot / 2.5 : dot / 4;
        ctx.fill(); ctx.stroke();
        if (m.icon) {                         // a place to play: its icon in a ringed white disc
          drawIcon(ctx, m.icon, x, y + dot * 0.1, Math.round(dot * 2.2));
        }
      }
      // Names: the workshops and goals from the start, everything once zoomed in to 2.5x; a name that would cover another is left
      // off (point at the mark to read it).
      const boxes = [], fs = Math.round(px / 62);
      for (const q of placed) {
        const m = q.m;
        const name = m.tag ?? m.label;                 // a mark with a longer label may have a short name of its own ('': none, and it isn't counted in the key)
        if (!name || (view.zoom < 2.5 && q.rank > RANK.shop) || q.x < 0 || q.y < 0 || q.x > px || q.y > px) continue;
        const w = ctx.measureText(name).width, by = q.y - fs * 0.6, right = q.x + q.r + dot * 0.5;
        const bx = (m.tag ? [right, q.x - q.r - dot * 0.5 - w] : [right]).find(x => x >= 0 && x + w <= px   // a lift's may go on its left instead
          && !boxes.some(o => o[0] < x + w && x < o[2] && o[1] < by + fs * 1.2 && by < o[3])
          && !placed.some(o => o !== q && o.x + o.r > x && o.x - o.r < x + w && o.y + o.r > by && o.y - o.r < by + fs * 1.2));
        if (bx === undefined) continue;
        boxes.push([bx, by, bx + w, by + fs * 1.2]);
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = dot / 1.6;
        ctx.strokeText(name, bx, q.y + fs * 0.35);
        ctx.fillStyle = '#1d1d1f';
        ctx.fillText(name, bx, q.y + fs * 0.35);
      }
      ctx.lineWidth = dot / 4;
      if (pick?.q.m.label) {                  // the card for what is pointed at: a ring round it and its whole name
        const { q } = pick, text = pick.q.m.label, w = ctx.measureText(text).width, pad = fs * 0.5;
        ctx.beginPath(); ctx.arc(q.x, q.y, (q.small ? dot : q.r) + dot * 0.6, 0, 6.283);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = dot / 2.5; ctx.stroke();
        let bx = q.x + (q.small ? dot : q.r) + dot, by = q.y - fs;
        if (bx + w + pad * 2 > px) bx = q.x - (q.small ? dot : q.r) - dot - w - pad * 2;
        bx = Math.max(4, Math.min(px - w - pad * 2 - 4, bx));
        by = Math.max(4, Math.min(px - fs * 2 - 4, by));
        ctx.fillStyle = 'rgba(20, 24, 22, .92)';
        ctx.beginPath(); ctx.roundRect(bx, by, w + pad * 2, fs * 2, fs * 0.4); ctx.fill();
        ctx.fillStyle = q.m.color; ctx.fillRect(bx, by + fs * 0.4, fs * 0.22, fs * 1.2);
        ctx.fillStyle = '#fff'; ctx.fillText(text, bx + pad, by + fs * 1.35);
        ctx.lineWidth = dot / 4;
      }
      ctx.translate((bike.x - left) * k, (bike.z - top) * k);   // the bike: an arrow pointing where it faces
      ctx.rotate(Math.PI - bike.heading);
      ctx.beginPath();
      ctx.moveTo(0, -dot * 2.2); ctx.lineTo(dot * 1.5, dot * 1.7); ctx.lineTo(0, dot * 0.8); ctx.lineTo(-dot * 1.5, dot * 1.7);
      ctx.closePath();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#222';
      ctx.fill(); ctx.stroke();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // The compass: north is up. A letter in the middle of each edge, north in red.
      ctx.font = `800 ${Math.round(px / 34)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = px / 160; ctx.strokeStyle = 'rgba(20, 24, 22, .8)';
      const edge = px / 30;
      for (const [letter, x, y] of [['N', px / 2, edge], ['E', px - edge, px / 2], ['S', px / 2, px - edge], ['W', edge, px / 2]]) {
        ctx.fillStyle = letter === 'N' ? '#ff5a4a' : '#fff';
        ctx.strokeText(letter, x, y);
        ctx.fillText(letter, x, y);
      }
      ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
      if (chart.on()) drawSmall(px, bike, aim && inSmall(aim.x / px, aim.y / px));
      if (cursor) drawCursor(cursor.x - left, cursor.z - top, k, dot);
      caption.textContent = [signed(cursor ? world.trailAt(cursor.x, cursor.z, 25) : hover), !phone && summary, view.zoom > 1.01 && `${view.zoom.toFixed(1)}×`].filter(Boolean).join(' · ');
      // The legend along the foot, as on the parts screen (pad.js): for the controller, the keys or a finger.
      const touch = document.body.classList.contains('touching'), pad = cursor && !touch, k2 = (p, key) => touch ? '' : pad ? p : key;
      const lit = tab !== 'key' ? missions()[sel] : null, off2 = tab === 'key' && ksel && hidden().has(ksel);
      const barNow = legend([
        pad && { k: '✕', what: cursor.label ?? '', main: true },
        !pad && { what: mayTravel(prefs()) ? `${touch ? 'Tap' : 'Click'} a ${quests.shops ? 'shop to look in, another ' : ''}mark to travel, anywhere else for a waypoint` : `${touch ? 'Tap' : 'Click'} for a waypoint` },
        beside && !touch && { k: k2('□', 'Enter'), what: tab === 'key' ? (off2 ? 'Show it' : 'Hide it') : tab === 'shops' ? 'See its parts' : lit && lit.id === on ? 'Stop following' : 'Follow', act: 'choose', main: true, off: tab === 'key' ? !ksel : !lit && !pad },
        '|',
        { k: k2('R3', 'O'), what: 'Missions', act: 'book' },
        beside && !touch && { k: k2('R stick', '↑ ↓'), what: 'List' },
        beside && pad && { k: '△', what: tab === 'key' ? 'List of missions' : tab === 'missions' && quests.shops ? 'Shops' : 'Key', act: 'side' },
        pad && mayTravel(prefs()) && { k: 'L1 R1', what: 'Next place', wide: true },
        { k: k2('L2 R2', '− +'), what: touch ? 'Closer' : 'Zoom', act: 'in' }, touch && { what: 'Farther', act: 'out' }, chart.on() && { k: k2('L3', 'E'), what: chart.five ? 'The islands' : 'Every island', act: 'chart' },
        { k: k2('◯', 'M'), what: 'Close', act: 'close', go: true },
      ]);
      if (barNow !== barWas) help.innerHTML = barWas = barNow;
    },
  };
  return api;
}
