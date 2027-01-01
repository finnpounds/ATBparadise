// Every tree you have, side by side on one hill: what Skill tree opens on (Finn, 2026-12-29: "just make sure you can scroll around the skill tree and then click into the trees, and then there's the thing. Or just have that be
// obvious"; docs/skill-tree.md, "The hill"). The apple tree in the middle, a small tree for each thing you use round it, each as big as it has grown. The stick goes from one to the next and the picture goes with it; a mouse
// or a finger drags it about, and a wheel takes you nearer. Pick one and you go into it (treeview.js, thingview.js), and back comes out here. One SVG, drawn again only when something changes; moving about only moves its frame.
import { TREES, openTrees, litCount, nextIn, soFar, freshIn, high, placesOf, beside, SMALL, story } from './thingtrees.js';
import { BOUGHS, looks } from './skills.js';
import { along, appleAt, TOP } from './skilltree.js';
import { drawTree } from './thingview.js';
import { legend } from './pad.js';

const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const M = 185, WIDE = 520;                              // px a metre of the apple tree is, and px each small tree has to itself (guesses)
const NEAR = 1.15, FAR = 0.34, EASE = 7, DIVE = 0.34;   // px of screen to one of the hill, nearest and farthest; how fast the picture follows; s going into a tree

function appleTree(state) {
  const px = ([x, y]) => [x * M, -y * M], line = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${px(p).map(n => n.toFixed(1)).join(' ')}`).join('');
  let wood = `<path d="${line([[0, -0.05], [0.01, 0.6], [-0.01, 1.4], [0, TOP + 0.1]])}" stroke-width="20"/>`, leaves = '', apples = '';
  BOUGHS.forEach((b, k) => {
    wood += `<path d="${line(Array.from({ length: 11 }, (_, i) => along(k, i / 10)))}" stroke-width="9"/>`;
    for (let i = 0; i < 17; i++) { const [x, y] = px(along(k, 0.1 + i * 0.054)); leaves += `<ellipse cx="${x.toFixed(1)}" cy="${(y - 9 + (i % 3) * 5).toFixed(1)}" rx="17" ry="8.5" transform="rotate(${(i * 67 + k * 31) % 70 - 35} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${['#5f9150', '#7fae5a', '#4f7d45'][(i + k) % 3]}"/>`; }
    b.skills.forEach((q, i) => { const at = looks(state, q), [x, y] = px(appleAt(k, i)); apples += `<circle cx="${x.toFixed(1)}" cy="${(y + 4).toFixed(1)}" r="${[5, 9, 13][at]}" fill="${['#6b5138', '#b9cf6a', '#d8432f'][at]}"/>`; });
  });
  return `<g fill="none" stroke="#7a5a3c" stroke-linecap="round" stroke-linejoin="round">${wood}</g>${leaves}${apples}`;
}

// The whole hill, inside of an <svg>. at: the one picked out. Also what a picture of it is made with.
export function drawHill(state, at) {
  const all = openTrees(state), PLACE = placesOf(state), front = PLACE.disc[1];
  const ground = [[0, 60, 3400, 520, '#5a6a3c'], [-900, front + 40, 2300, 470, '#4c5c36'], [1000, front + 60, 2300, 470, '#526239'], [0, front + 420, 3600, 560, '#40502f']].map(([x, y, rx, ry, c]) => `<ellipse cx="${x}" cy="${y + ry - 60}" rx="${rx}" ry="${ry}" fill="${c}"/>`).join('');
  const one = (id, name, sub, draw, wide, fresh) => {
    const [x, y] = PLACE[id], on = id === at, w = Math.max(name.length * 19 + 76, sub.length * 13 + 40);
    return `<g data-tree="${id}" class="one${on ? ' on' : ''}" transform="translate(${x} ${y})"><ellipse cy="4" rx="${wide * 0.42}" ry="26" fill="${on ? '#a9b566' : '#4a3a24'}" opacity="${on ? 0.95 : 0.7}"/><rect x="${-wide / 2}" y="-430" width="${wide}" height="540" fill="transparent"/>${draw}
      <g transform="translate(0 66)"><rect x="${-w / 2}" y="-32" width="${w}" height="84" rx="4" fill="${on ? '#f4e9cd' : 'rgba(31,20,13,.9)'}"${on ? ' stroke="#c2412a" stroke-width="6"' : ''}/><text y="2" class="n" fill="${on ? '#2b1d14' : '#fdf3da'}">${esc(name)}</text><text y="35" class="s" fill="${on ? '#6b5641' : 'rgba(253,243,218,.72)'}">${esc(sub)}</text>${fresh ? `<circle class="new" cx="${w / 2 - 6}" cy="-28" r="13" fill="#f2c531"/>` : ''}</g></g>`;
  };
  const done = BOUGHS.flatMap(b => b.skills).filter(q => looks(state, q)).length;
  const draw = story.small ? {} : { apple: () => one('apple', '🍎 The apple tree', `${done} of 64`, appleTree(state), 1060, false) };
  for (const t of all) draw[t.id] = () => { const h = high(t); return one(t.id, `${t.icon} ${t.name}`, story.ahead ? litCount(state, t) ? `${litCount(state, t)} so far` : 'Just come up' : `${litCount(state, t)} of ${t.skills.length}`, drawTree(state, t).replace('<svg ', `<svg x="${-500 * SMALL}" y="${-(h - 32) * SMALL}" width="${1000 * SMALL}" height="${h * SMALL}" `).replace(/viewBox="0 [\d.-]+ 1000 [\d.]+"/, `viewBox="0 0 1000 ${h}"`), WIDE, freshIn(state, t).length > 0); };
  // Where one will come, in Story mode: turned earth, and nothing said.
  const bare = story.ahead ? TREES.filter(t => !all.includes(t)).map(t => { const [x, y] = PLACE[t.id]; return `<ellipse cx="${x}" cy="${y + 4}" rx="96" ry="17" fill="#4a3a24" opacity=".6"/>`; }).join('') : '';
  return ground + bare + Object.keys(draw).sort((a, b) => PLACE[a][1] - PLACE[b][1]).map(id => draw[id]()).join('');
}

// into: the screen it is a page of. enter(id): into one, 'apple' or a small tree's id; shut(): all of it closed.
export function createOrchard({ state, into, enter, shut }) {
  document.head.appendChild(document.createElement('style')).textContent = `
    #orchard { position: absolute; inset: 0; cursor: grab; touch-action: none; background: linear-gradient(#3a2f3a 0, #a8674a 47%, #3f4a2c 100%); overflow: hidden; }
    #orchard[hidden] { display: none; } #orchard.drag { cursor: grabbing; }
    #orchard > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    #orchard .one { cursor: pointer; } #orchard .nm { display: none; } #orchard path[stroke="#7a5a3c"], #orchard g[stroke="#7a5a3c"] { stroke: #54361d; } #orchard path[stroke="#6d6a60"] { stroke: #2b1d14; } #orchard svg svg [data-q] { cursor: pointer !important; }
    #orchard .one:not(.on) > svg { opacity: .82; } #orchard .one:hover > svg { opacity: 1; }
    #orchard text.n, #orchard text.s { text-anchor: middle; font: 900 italic 35px var(--decal, sans-serif); } #orchard text.s { font: 600 23px var(--print, sans-serif); }
    #orchard .new { animation: tree-new 1.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; } @keyframes tree-new { 50% { transform: scale(1.35); } }
    #orchard .card { width: min(410px, calc(100vw - 32px)); left: 20px; transform: none; display: block; } #orchard .card h2 { font-size: 27px; }
    @media (max-width: 640px) { #orchard .card { left: 16px; } }
    #orchard .bar { height: 8px; background: var(--rule, #3a403d); margin-top: 10px; overflow: hidden; } #orchard .bar i { display: block; height: 100%; }
    #tree.orchard > :not(#orchard) { visibility: hidden; }
    @media (max-height: 480px) and (orientation: landscape) { body #orchard .card { width: 290px; } body #orchard .card h2 { font-size: 19px; } #orchard .card .over { display: none; } #orchard .card p { line-height: 1.25; } #orchard .bar { margin-top: 5px; height: 6px; } }
    @media (prefers-reduced-motion: reduce) { #orchard .new { animation: none; } }`;
  const el = into.appendChild(document.createElement('div')); el.id = 'orchard'; el.hidden = true;
  el.innerHTML = '<svg preserveAspectRatio="xMidYMid slice"></svg><div class="card"></div><nav class="legend"></nav>';
  const [svg, card, foot] = el.children, cam = { x: 0, y: 0, s: 0.6 }, to = { x: 0, y: 0, s: 0.6 };
  let at = story.small ? 'bike' : 'apple', PLACE = placesOf(state), pad = false, last = 0, dive = null, drag = null, moved = 0;
  const touch = () => document.body.classList.contains('touching'), ids = () => [...story.small ? [] : ['apple'], ...openTrees(state).map(t => t.id)]      /* No Hurry has no apple tree */;
  // Near enough to see it well, and far enough to see who is next to it; with only a few trees there is less hill to show.
  const box = () => { const p = ids().map(id => PLACE[id]), xs = p.map(q => q[0]), ys = p.map(q => q[1]); return [Math.min(...xs) - 540, Math.max(...xs) + 540, Math.min(...ys) - 500, Math.max(...ys) + 460]; };
  const fit = () => { const [a, b, c, d] = box(); return Math.max(innerHeight < 480 ? 0.29 : innerWidth < 700 ? 0.36 : 0.46, Math.min(0.72, innerWidth / (b - a), innerHeight / (d - c))); };
  function within() { const [a, b, c, d] = box(), w = innerWidth / to.s / 2, h = innerHeight / to.s / 2, hold = (v, lo, hi, r) => hi - lo < 2 * r ? (lo + hi) / 2 : Math.max(lo + r, Math.min(hi - r, v)); to.x = hold(to.x, a - 160, b + 160, w); to.y = hold(to.y, c, d, h); }
  const look = () => { [to.x, to.y] = PLACE[at]; to.y += innerHeight * (innerHeight < 480 ? 0.06 : 0.02) / to.s; within(); };
  const frameIt = () => { const w = innerWidth / cam.s, h = innerHeight / cam.s; svg.setAttribute('viewBox', `${(cam.x - w / 2).toFixed(1)} ${(cam.y - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`); };
  function draw() {
    PLACE = placesOf(state); svg.innerHTML = drawHill(state, at); const t = TREES.find(o => o.id === at), next = t && nextIn(state, t), [have, need] = next ? next.got(state) : [0, 0], far = next && soFar(state, next), many = ids().length > 1;
    card.innerHTML = !t ? `<div class="over">The apple tree</div><h2>What people here can teach you</h2><p>${BOUGHS.map(b => esc(b.name)).join(' · ')}</p>`
      : `<div class="over">${esc(t.name)}${next ? ' · next' : ''}</div><h2>${esc(next?.name ?? (litCount(state, t) === t.skills.length ? 'All of it' : 'That’s all for now'))}</h2><p>${esc(next?.say ?? (litCount(state, t) === t.skills.length ? 'Every one of them is lit.' : 'More comes a little further along.'))}</p>` + (next?.gives ? `<p style="color:var(--ink);font-weight:700;margin-top:6px">✦ ${esc(next.gives)}</p>` : '') + (far ? `<div class="bar"><i style="width:${Math.min(100, have / need * 100)}%;background:${t.color}"></i></div><p>${esc(far)}</p>` : '');
    const G = (p, k) => touch() ? '' : pad ? p : k;
    foot.innerHTML = legend([{ k: G('✕', 'Enter'), what: 'Go to this tree', act: 'in', main: true }, many && { k: G('L stick', 'Arrows'), what: touch() ? 'Drag to look around' : 'From tree to tree' }, '|', { k: G('◯', 'Esc'), what: 'Back', act: 'close', go: true }]);
  }
  const pick = id => { if (id === at) return; at = id; look(); draw(); };
  function go(id) { if (dive) return; if (id !== at) { at = id; draw(); } dive = { t: 0, x: cam.x, y: cam.y, s: cam.s }; }
  const step = (dx, dy) => { const id = beside(PLACE, ids(), at, dx, dy); if (id) pick(id); };
  const act = what => { if (what === 'close') shut(); else if (what === 'in') go(at); };
  el.addEventListener('pointerdown', e => { if (e.target.closest('.card, .legend')) return; drag = { x: e.clientX, y: e.clientY }; moved = 0; });
  addEventListener('pointermove', e => { if (!drag || el.hidden) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.hypot(dx, dy); if (moved < 6) return; el.classList.add('drag'); drag = { x: e.clientX, y: e.clientY }; to.x -= dx / to.s; to.y -= dy / to.s; within(); cam.x = to.x; cam.y = to.y; });
  for (const w of ['pointerup', 'pointercancel']) addEventListener(w, () => { drag = null; el.classList.remove('drag'); });
  el.addEventListener('wheel', e => { e.preventDefault(); const s = to.s; to.s = Math.max(FAR, Math.min(NEAR, s * Math.exp(-e.deltaY * 0.0012))); const k = 1 / s - 1 / to.s; to.x += (e.clientX - innerWidth / 2) * k; to.y += (e.clientY - innerHeight / 2) * k; within(); }, { passive: false });
  el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-do]'), t = e.target.closest('[data-tree]'); if (b) return act(b.dataset.do); if (moved < 6 && t) go(t.dataset.tree); });
  return {
    isOpen: () => !el.hidden, at: () => at,
    open(id = at) { at = ids().includes(id) ? id : ids()[0]; PLACE = placesOf(state); dive = drag = null; moved = 0; el.hidden = false; into.classList.add('orchard'); to.s = fit(); look(); Object.assign(cam, to); last = performance.now(); draw(); frameIt(); },
    close() { el.hidden = true; into.classList.remove('orchard'); },
    frame(nav) {
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!!nav !== pad) { pad = !!nav; draw(); }
      if (dive) { dive.t += dt / DIVE; const k = Math.min(1, dive.t), u = k * k * (3 - 2 * k), [x, y] = PLACE[at]; cam.x = dive.x + (x - dive.x) * u; cam.y = dive.y + (y - 150 - dive.y) * u; cam.s = dive.s + (NEAR * 1.25 - dive.s) * u; frameIt(); if (k >= 1) { dive = null; enter(at); } return; }
      if (nav) { if (nav.left) step(-1, 0); if (nav.right) step(1, 0); if (nav.up) step(0, -1); if (nav.down) step(0, 1); if (nav.close) return act('close'); if (nav.cross) return act('in'); }
      const k = 1 - Math.exp(-EASE * dt), d = Math.abs(to.x - cam.x) + Math.abs(to.y - cam.y) + Math.abs(to.s - cam.s) * 900; if (d > 0.3) for (const a of ['x', 'y', 's']) cam[a] += (to[a] - cam[a]) * k; frameIt();
    },
    key(c) {
      if (c === 'ArrowLeft' || c === 'KeyA') step(-1, 0); else if (c === 'ArrowRight' || c === 'KeyD') step(1, 0); else if (c === 'ArrowUp' || c === 'KeyW') step(0, -1); else if (c === 'ArrowDown' || c === 'KeyS') step(0, 1);
      else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') act('in'); else if (c === 'Escape' || c === 'Backspace') act('close');
    },
  };
}
