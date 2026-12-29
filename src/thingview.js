// The small trees of the things you use (thingtrees.js), drawn: the second page of the skill tree screen (treeview.js), one thing at a time.
// A sapling with a round for each skill: a bud till it is lit, the thing's own color after, and at the top or on the way the ones that give
// you something, bigger, with a ring of light. The stick goes from one to the next, L1 and R1 from thing to thing. All of it is one SVG, drawn
// again only when something changes, so it costs a frame nothing.
import { TREES, openTrees, treeOf, lit, litCount, nextIn, soFar, placed, unlocked, isOn, flick, price, cantBuy, buy } from './thingtrees.js';
import { legend, caps } from './pad.js';

const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const W = 1000, TOP = 74, SPREAD = 300, RISE = 125, high = rows => Math.max(560, 184 + RISE * (rows - 1));      // a tall tree is drawn on a taller sheet

// One tree as SVG. at: the skill picked out, or null. Also what a picture of all of them side by side is made with.
export function drawTree(state, t, at = null) {
  const { at: spots, rows, most } = placed(t), H = high(rows), FOOT = H - 40, rise = (FOOT - 70 - TOP) / Math.max(1, rows - 1);
  const px = id => [W / 2 + spots[id][0] * SPREAD * (most > 3 ? 1.2 : 1), FOOT - 70 - spots[id][1] * rise], on = id => lit(state, t, id);
  const bark = '#7a5a3c', dead = '#6d6a60', limb = (a, b, w, live) => {
    const [x0, y0] = a, [x1, y1] = b, m = (y0 + y1) / 2;
    return `<path d="M${x0} ${y0} C${x0} ${m} ${x1} ${m} ${x1} ${y1}" fill="none" stroke="${live ? bark : dead}" stroke-width="${w}" stroke-linecap="round" opacity="${live ? 1 : 0.55}"${live ? '' : ' stroke-dasharray="2 13"'}/>`;
  };
  const leaf = (x, y, a, s) => `<path d="M0 0 C${s * 0.5} ${-s * 0.5} ${s} ${-s * 0.35} ${s * 1.25} 0 C${s} ${s * 0.35} ${s * 0.5} ${s * 0.5} 0 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="${a % 2 ? '#7fae5a' : '#5f9150'}"/>`;
  let limbs = '', leaves = '', rounds = '';
  const root = px(t.skills[0].id);
  limbs += limb([W / 2, FOOT], root, 17, true);
  for (const q of t.skills) for (const n of q.needs) limbs += limb(px(n), px(q.id), q.gives ? 10 : 8, on(q.id));
  for (const q of t.skills) {
    const [x, y] = px(q.id), live = on(q.id), rest = live && q.flick && !isOn(state, t.id, q.id), open = !live && q.needs.every(on), r = q.gives ? 37 : 25, big = q.gives, cost = price(state, t, q);
    if (live) leaves += [-155, -28, 152, 27].map((a, i) => leaf(x + Math.cos(a * Math.PI / 180) * r * 0.8, y + Math.sin(a * Math.PI / 180) * r * 0.8, a, 24 + (i % 2) * 6)).join('');
    rounds += `<g data-q="${q.id}" style="cursor:pointer">${big ? `<circle cx="${x}" cy="${y}" r="${r + 15}" fill="${t.color}" opacity="${live ? 0.32 : 0.1}"/>` : ''}
      <circle cx="${x}" cy="${y}" r="${r}" fill="${rest ? '#3b403d' : live ? t.color : '#232826'}" stroke="${live ? '#fff' : open ? t.color : '#7c7f78'}" stroke-width="${open ? 4 : 3}"/>
      <text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${rest || cost ? 23 : big ? 33 : 21}"${rest || cost ? ' font-weight="800"' : ''} fill="${live || cost ? '#fff' : open ? '#f3efe4' : '#8d9089'}">${rest ? 'off' : cost ? cost : big ? '✦' : live ? '✓' : '•'}</text>
      ${at === q.id ? `<circle cx="${x}" cy="${y}" r="${r + 9}" fill="none" stroke="var(--gold, #f2c531)" stroke-width="4"/>` : ''}
      <text x="${x}" y="${y + r + (big ? 33 : 27)}" text-anchor="middle" class="nm" font-size="${big ? 24 : 20}" font-weight="${big ? 800 : 650}" fill="${big ? '#fff' : '#eceade'}">${esc(q.name)}</text></g>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="overflow:visible"><ellipse cx="${W / 2}" cy="${FOOT + 8}" rx="120" ry="15" fill="#4a3a2a"/>${limbs}${leaves}${rounds}</svg>`;
}

// into: the screen it is a page of. back(): to the apple tree; shut(): all of it closed.
export function createThingView({ state, into, back, shut, save = () => {}, bought = () => {} }) {
  document.head.appendChild(document.createElement('style')).textContent = `
    #things { position: absolute; inset: 0; cursor: default; background: rgba(16, 21, 19, .5); }
    #things[hidden] { display: none; }
    #things .tabs { position: absolute; top: calc(66px + env(safe-area-inset-top)); left: 0; right: 0; display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
    #things .tabs button { font: inherit; font-size: 15px; font-weight: 700; color: #e8e6dc; background: rgba(19, 22, 21, .82); border: 2px solid transparent; border-radius: 10px; padding: 6px 14px; cursor: pointer; }
    #things .tabs button.on { border-color: var(--gold); color: #fff; }
    #things .tabs small { color: #b3b6ae; font-weight: 600; margin-left: 6px; }
    #things .tabs button.at { box-shadow: 0 0 0 3px var(--gold, #f2c531); }
    #things .tabs i { width: 30px; height: 30px; box-sizing: border-box; align-self: center; border: 2px dashed #8d9089; border-radius: 50%; opacity: .6; }
    #things .tabs .way { align-self: center; }
    #things .tabs p { flex-basis: 100%; margin: 0; text-align: center; font-size: 14px; font-weight: 600; color: #c9ccc3; text-shadow: 0 1px 3px #000; }
    #things .caps { position: absolute; top: calc(16px + env(safe-area-inset-top)); right: calc(18px + env(safe-area-inset-right)); font-weight: 800; font-size: 17px; color: var(--gold, #f2c531); background: rgba(19, 22, 21, .82); border-radius: 10px; padding: 5px 12px; z-index: 1; }
    #things .caps[hidden] { display: none; }
    #things .plot { position: absolute; top: 126px; left: 0; right: 0; bottom: calc(var(--foot) + 142px); }
    #things svg { width: 100%; height: 100%; display: block; }
    #things .nm { paint-order: stroke; stroke: rgba(10, 14, 12, .8); stroke-width: 5px; stroke-linejoin: round; }
    #things .card { width: min(680px, calc(100vw - 32px)); display: block; }
    #things .gives { color: #fff; font-weight: 650; margin-top: 6px; }
    #things .bar { height: 8px; border-radius: 4px; background: #3a403d; margin-top: 10px; overflow: hidden; }
    #things .bar i { display: block; height: 100%; }
    #tree.things > :not(#things, .ways) { visibility: hidden; }
    @media (max-width: 640px) { #things .tabs i, #things .tabs .way { display: none; } #things .plot { top: 190px; } }
    @media (max-height: 480px) and (orientation: landscape) { #things .plot { top: 72px; bottom: calc(var(--foot) + 104px); } #things .tabs { top: 40px; } #things .caps { top: 5px; font-size: 14px; } #things .tabs button { padding: 3px 10px; font-size: 13px; } #things .tabs i { width: 22px; height: 22px; } #things .tabs p { display: none; } }`;
  const el = into.appendChild(document.createElement('div'));
  el.id = 'things'; el.hidden = true;
  el.innerHTML = '<div class="tabs"></div><div class="plot"></div><div class="card"></div><nav class="legend"></nav><div class="caps"></div>';
  const [tabs, plot, card, foot, purse] = el.children;
  let T = TREES[0], at = null, pad = false, sure = '', up = false;      // sure: the ability asked about once already: pressed again, it is bought. up: the stick is on the row of trees
  const touch = () => document.body.classList.contains('touching'), skill = () => T.skills.find(q => q.id === at);

  function draw() {
    const q = skill(), live = lit(state, T, q.id), open = q.needs.every(n => lit(state, T, n)), [have, need] = q.got(state), far = soFar(state, q), all = openTrees(state), can = q.flick && unlocked(state, T.id, q.id), going = isOn(state, T.id, q.id), cost = price(state, T, q), no = cost ? cantBuy(state, T, q) : '';
    if (sure !== q.id) sure = ''; purse.hidden = !all.some(t => t.skills.some(o => price(state, t, o))); purse.textContent = `${(state.caps ?? 0).toLocaleString('en-US')} caps`;
    // Every tree has its place in the row: the open ones by name, the ones the story hasn't opened an empty round, so nothing is given away.
    const many = all.length > 1, way = (p, k) => many && !touch() ? `<span class="way">${caps(pad ? p : k)}</span>` : '';
    tabs.innerHTML = way('L1', 'Q') + TREES.map(t => all.includes(t) ? `<button data-t="${t.id}" title="${esc(t.name)}" class="${t === T ? `on${up ? ' at' : ''}` : ''}">${t.icon}${all.length < 7 || t === T ? ` ${esc(t.name)}` : ''}<small>${litCount(state, t)}/${t.skills.length}</small></button>` : '<i></i>').join('') + way('R1', 'E')
      + (all.length < TREES.length ? `<p>${all.length} of ${TREES.length} open. The rest open as you go.</p>` : '');
    plot.innerHTML = drawTree(state, T, up ? null : at);
    const under = q.needs.filter(n => !lit(state, T, n)).map(n => T.skills.find(o => o.id === n).name);
    card.innerHTML = `<div class="over">${esc(T.name)} · ${live ? q.gives ? can && !going ? 'switched off' : 'unlocked' : 'done' : open ? 'next' : 'later'}</div><h2>${esc(q.name)}</h2><p>${esc(q.say)}${!live && !open ? `. First: ${esc(under.join(', '))}` : ''}</p>`
      + (q.gives ? `<p class="gives">✦ ${esc(q.gives)}${live && q.how ? `. ${esc(q.how(pad, touch()))}` : ''}</p>` : '') + (!live && far ? `<div class="bar"><i style="width:${Math.min(100, have / need * 100)}%;background:${T.color}"></i></div><p>${esc(far)}</p>` : '')
      + (cost ? `<p class="gives" style="color:var(--gold, #f2c531)">Or buy it for ${cost} caps${no ? `. ${esc(no)}` : ''}</p>` : '');
    const G = (p, k) => touch() ? '' : pad ? p : k;
    foot.innerHTML = legend([!touch() && { k: G('L stick', '← →'), what: up ? 'Another tree' : 'Look round it' }, all.length > 1 && !touch() && { k: G('L1 R1', 'Q E'), what: 'Another tree' }, '|',
      { k: G('◯', 'Esc'), what: 'Back', act: 'close' }, back && { k: G('△', 'T'), what: 'The apple tree', act: 'apple', main: !can && !(cost && !no) }, can && { k: G('✕', 'Enter'), what: going ? 'Switch it off' : 'Switch it on', act: 'flick', main: true }, cost && !no && { k: G('✕', 'Enter'), what: sure ? `Yes, buy it for ${cost} caps` : `Buy it for ${cost} caps`, act: 'flick', main: true }]);
  }
  function pick(t, id = null) { T = t; at = id ?? (nextIn(state, t) ?? t.skills.find(q => q.id === t.magic)).id; draw(); }
  const turn = d => { const all = openTrees(state); pick(all[(all.indexOf(T) + d + all.length) % all.length]); };
  // Up past the top of the tree is the row of trees: there left and right go from one to the next, and down goes back in.
  // The nearest skill that way: near across counts for more than near along.
  function step(dx, dy) {
    if (up) { if (dx) turn(dx); else if (dy < 0) { up = false; draw(); } return; }
    const { at: S } = placed(T), [x, r] = S[at];
    let best = null, d = Infinity;
    for (const q of T.skills) {
      const ux = (S[q.id][0] - x) * 1.6, uy = S[q.id][1] - r, on = ux * dx + uy * dy, off = Math.abs(ux * dy) + Math.abs(uy * dx);
      if (on > 0.2 && on + 2 * off < d) { d = on + 2 * off; best = q.id; }
    }
    if (best) { at = best; draw(); } else if (dy > 0 && openTrees(state).length > 1) { up = true; draw(); }
  }
  function press() {
    if (up) { up = false; return draw(); }
    const q = skill();
    if (q.flick && unlocked(state, T.id, at)) flick(state, T.id, at);
    else if (price(state, T, q) && !cantBuy(state, T, q)) { if (sure !== at) { sure = at; return draw(); } sure = ''; if (!buy(state, T.id, at)) return; bought(); }
    else return;
    draw(); save();
  }
  function act(what) { if (what === 'close') shut(); else if (what === 'apple') back?.(); else if (what === 'flick') press(); }
  el.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('[data-do]'), t = e.target.closest('[data-t]'), q = e.target.closest('[data-q]');
    if (b) act(b.dataset.do); else if (t) up = false, pick(treeOf(t.dataset.t)); else if (q) { up = false; at = q.dataset.q; draw(); }
  });
  return {
    isOpen: () => !el.hidden,
    open(id, skill = null) { up = false; el.hidden = false; into.classList.add('things'); const all = openTrees(state), t = treeOf(id); pick(all.includes(t) ? t : all.includes(T) ? T : all[0], skill); },
    close() { el.hidden = true; into.classList.remove('things'); },
    frame(nav) {
      if (!!nav !== pad) { pad = !!nav; draw(); }
      if (!nav) return;
      if (nav.left) step(-1, 0); if (nav.right) step(1, 0); if (nav.up) step(0, 1); if (nav.down) step(0, -1);
      if (nav.l1) turn(-1); if (nav.r1) turn(1);
      if (nav.close) act('close'); else if (nav.triangle) act('apple'); else if (nav.cross) act('flick');
    },
    key(c) {
      if (c === 'ArrowLeft' || c === 'KeyA') step(-1, 0); else if (c === 'ArrowRight' || c === 'KeyD') step(1, 0);
      else if (c === 'ArrowUp' || c === 'KeyW') step(0, 1); else if (c === 'ArrowDown' || c === 'KeyS') step(0, -1);
      else if (c === 'KeyQ') turn(-1); else if (c === 'KeyE') turn(1); else if (c === 'KeyT') act('apple'); else if (c === 'Enter' || c === 'Space') act('flick');
      else if (c === 'Escape' || c === 'Backspace') act('close');
    },
  };
}
