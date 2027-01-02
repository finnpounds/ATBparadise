// The Tricks page and a go at any move on it (chapters.js has the moves, the words and the places). Finn, 2027-01-01: "something that you can just sort of speed run at any point if you want ... it should be obvious
// that you can just go there and do it". All seven chapters are on one screen; ✕ on a move and you are on your bike, rolling at the thing it wants, with the button drawn at the foot of the picture.
// While you are at it, d-pad left goes again, right is the next move, up is this page and down ends it, and you are back where you were. The story waits meanwhile (main.js).
import * as C from './chapters.js';
import { legend, capped } from './pad.js';

const SLOT = { again: ['◀', '1'], next: ['▶', '2'], list: ['▲', '3'], over: ['▼', '4'] };
// d: { state, save, world, using(): 'pad' | 'keys' | 'touch', can: trick ids there are, here(): { x, z, heading }, no(): why not just now, or '', ride(spot, v): on the bike there, rolling, roll(v): at least that fast, the way you face, back(at): where you were,
// front(): the bike has a front brake, tow(): a trailer is on, tip(): whose idea and which chapter now, or null, good(): a sound for having done it, retune(): the bike's numbers again, say(words), walking(): off the bike, opened() }.
export function createTrickBook(d) {
  const { state } = d;
  document.head.appendChild(document.createElement('style')).textContent = `
    #tricks { --line: rgba(255,255,255,.12); --foot: 54px; position: fixed; inset: 0; z-index: 6; display: grid; grid-template-columns: minmax(0, 1fr) min(36vw, 480px); background: rgba(19,22,21,.95); color: var(--cream); font: 14px/1.4 "Avenir Next", "Helvetica Neue", Arial, sans-serif; }
    #tricks[hidden] { display: none; }
    #tricks .rows { padding: 12px 12px calc(var(--foot) + 8px) 18px; overflow-y: auto; display: grid; grid-auto-rows: minmax(74px, 1fr); gap: 7px; scrollbar-width: thin; }
    #tricks .row { display: grid; grid-template-columns: 128px repeat(5, minmax(0, 1fr)); gap: 7px; }
    #tricks .ch { align-self: center; } #tricks .ch b { display: block; font: 800 17px/1.1 "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif; } #tricks .ch span { color: var(--dim); font-size: 12.5px; } #tricks .ch em { display: block; font-style: normal; color: var(--gold); font-size: 12px; line-height: 1.2; }
    #tricks .mv { position: relative; min-width: 0; padding: 0; border: 2px solid transparent; border-radius: 8px; overflow: hidden; background: #c9d6ba; color: #23261f; cursor: pointer; font: inherit; display: flex; flex-direction: column; }
    #tricks .mv img { flex: 1; min-height: 0; width: 100%; object-fit: contain; object-position: bottom; }
    #tricks .mv span { background: #2a302b; color: var(--cream); font-weight: 650; font-size: 13px; line-height: 1.2; padding: 3px 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #tricks .mv.done span { background: #47602f; } #tricks .mv.done span::before { content: '✓ '; color: var(--gold); }
    #tricks .mv.sel { border-color: var(--gold); box-shadow: 0 0 0 2px var(--gold); } #tricks .mv.no img { opacity: .4; }
    #tricks .one { padding: 20px 22px calc(var(--foot) + 12px); border-left: 1px solid var(--line); overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
    #tricks .one .over { color: var(--gold); font: 800 14px/1.2 "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif; letter-spacing: .05em; }
    #tricks .one h2 { margin: 0; font-size: 29px; line-height: 1.1; } #tricks .one img { width: 100%; height: 190px; object-fit: contain; background: #c9d6ba; border-radius: 8px; }
    #tricks .one .how { font-size: 19px; line-height: 1.7; } #tricks .one .why, #tricks .one .where { color: var(--dim); font-size: 15px; }
    #tricks .one .go { margin-top: 4px; padding: 13px; border: 0; border-radius: 9px; background: var(--gold); color: #23261f; font-family: inherit; font-size: 18px; font-weight: 750; cursor: pointer; } #tricks .one .go:disabled { background: #555; color: #ccc; }
    #tricks .one .go.all { margin: 0; background: #2a302b; color: var(--cream); }
    #tricks .legend { position: absolute; }
    body:has(#tricks:not([hidden])) :is(#touch, #goal, #prompt, #found, #subtitle, #dare, #trailsign, #toast, .hud, #hud, #legs, #power, #shift, #minimap, #howto, #trybar) { visibility: hidden; }
    @media (max-width: 900px) and (orientation: portrait) { #tricks { grid-template-columns: 1fr; grid-template-rows: 1fr auto; } #tricks .rows { padding: 10px; } #tricks .row { grid-template-columns: repeat(3, minmax(0, 1fr)); } #tricks .mv { height: 74px; } #tricks .ch { grid-column: 1 / -1; display: flex; gap: 8px; align-items: baseline; } #tricks .rows { grid-auto-rows: auto; }
      #tricks .one { border: 0; border-top: 1px solid var(--line); padding: 10px 14px calc(var(--foot) + 8px); gap: 5px; } #tricks .one img, #tricks .one .why { display: none; } #tricks .one h2 { font-size: 21px; } #tricks .one .how { font-size: 16px; } }
    @media (max-height: 480px) and (orientation: landscape) { #tricks { --foot: 38px; } #tricks .rows { padding-top: 6px; grid-auto-rows: 62px; } #tricks .row { grid-template-columns: 84px repeat(5, minmax(0, 1fr)); } #tricks .ch b { font-size: 14px; } #tricks .ch span { display: none; } #tricks .mv span { font-size: 11px; }
      #tricks .one { padding: 8px 12px calc(var(--foot) + 4px); gap: 4px; } #tricks .one img, #tricks .one .why { display: none; } #tricks .one h2 { font-size: 19px; } #tricks .one .how { font-size: 14px; } #tricks .one .go { padding: 9px; font-size: 15px; } }
    #trybar { position: fixed; top: 12px; left: 50%; transform: translateX(-50%); z-index: 4; display: flex; align-items: center; gap: 6px 14px; padding: 7px 14px; border-radius: 11px; background: rgba(19,22,21,.82); color: var(--cream); font: 650 14px/1.2 "Avenir Next", "Helvetica Neue", Arial, sans-serif; white-space: nowrap; }
    #trybar[hidden] { display: none; } #trybar b { font-size: 17px; } #trybar.done b { color: var(--gold); } #trybar small { color: var(--dim); font-size: 12.5px; }
    #trybar button { display: inline-flex; gap: 6px; align-items: center; padding: 4px 2px; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; } #trybar button.lit { color: var(--gold); }
    body.trying #goal { display: none; }
    @media (max-width: 700px) { #trybar { top: 158px; flex-wrap: wrap; justify-content: center; width: 92vw; box-sizing: border-box; gap: 2px 12px; } }
    #tryfade { position: fixed; inset: 0; z-index: 5; background: #131615; opacity: 0; pointer-events: none; transition: opacity .35s; } #tryfade.on { opacity: 1; transition: none; }`;
  const el = document.body.appendChild(document.createElement('div')), bar = document.body.appendChild(document.createElement('div')), fade = document.body.appendChild(document.createElement('div'));
  el.id = 'tricks'; el.hidden = true; bar.id = 'trybar'; bar.hidden = true; fade.id = 'tryfade'; el.innerHTML = '<div class="rows"></div><div class="one"></div><nav class="legend"></nav>';
  const [rowsEl, oneEl, footEl] = el.children, esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]), pic = m => new URL(`./trickpics/${m.pic}.webp`, import.meta.url).href;
  let r = 0, c = 0, hand = '', closed = 0, tip = null;
  let on = null, back = null, barWas = '';            // on: { p: the go (chapters.js), spot, t, miss, good } while you are at one; back: where you were before the first
  // Every one of them in order, against the clock (Finn: "you can do it all at one point whenever you want"): it goes on by itself once you have done one, and puts you back for another go when you miss.
  let run = null;      // { ms: the moves, i: which, t: s so far, wait: s till it goes on, whole: none passed over }
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, GO_ON = 1.3;
  const list = () => C.chapters(d.using(), d.can), now = () => { const l = list(); r = Math.min(r, l.length - 1); c = Math.min(c, l[r].moves.length - 1); return l[r].moves[c]; };
  const shut = m => m.tail && d.tow() ? 'Not with a trailer on.' : '';
  const where = m => m.at === 'open' ? 'Any level bit of trail.' : `${{ jump: 'A big jump', rail: 'A rail', log: 'A log' }[m.at]}. You’re put down just before it, rolling.`;

  function show() {
    const l = list(), m = now(), no = shut(m) || d.no(), using = hand = d.using();
    rowsEl.innerHTML = l.map((q, i) => `<div class="row"><div class="ch"><b>${q.n}. ${q.name}</b><span>${q.moves.filter(x => C.known(state, x)).length} of ${q.moves.length}</span>${tip?.ch === q.n ? `<em>${esc(tip.who)}</em>` : ''}</div>${q.moves.map((x, k) => `<button type="button" tabindex="-1" data-at="${i},${k}" class="mv${x === m ? ' sel' : ''}${C.known(state, x) ? ' done' : ''}${shut(x) ? ' no' : ''}"><img src="${pic(x)}" alt=""><span>${esc(x.name)}</span></button>`).join('')}</div>`).join('');
    oneEl.innerHTML = `<div class="over">${m.ch.n}. ${esc(m.ch.name)}: ${esc(m.ch.idea)}</div><h2>${esc(m.name)}</h2><img src="${pic(m)}" alt=""><div class="how">${capped(m.how[using])}</div><div class="why">${esc(m.why)}</div><div class="where">${esc(no || where(m))}${m.front && !d.front() ? ' Your bike has no front brake, so you get one on loan for this.' : ''}</div><button type="button" class="go" tabindex="-1" data-do="go" ${no ? 'disabled' : ''}>${C.known(state, m) ? 'Do it again' : 'Do it now'}</button><button type="button" class="go all" tabindex="-1" data-do="run" ${d.no() ? 'disabled' : ''}>${capped(using === 'pad' ? '[△] ' : using === 'keys' ? '[R] ' : '')}Run them all${state.arcRun ? `, best ${clock(state.arcRun)}` : ''}</button>`;
    const K = (a, b) => using === 'touch' ? '' : using === 'pad' ? a : b;
    footEl.innerHTML = legend([{ k: K('✕', 'Enter'), what: 'Do it now', act: 'go', main: true, off: !!no }, on && { k: K('□', 'X'), what: back ? 'Stop, and back to where you were' : 'Stop', act: 'over' }, '|', { k: K('◯', 'Esc'), what: 'Close', act: 'close', go: true }]);
    rowsEl.querySelector('.sel')?.scrollIntoView({ block: 'nearest' });
  }
  function move(dr, dc) { const l = list(); if (dr) r = (r + dr + l.length) % l.length; if (dc) { c += dc; if (c < 0) { r = (r - 1 + l.length) % l.length; c = l[r].moves.length - 1; } else if (c >= l[r].moves.length) { r = (r + 1) % l.length; c = 0; } } now(); show(); }

  // ---- At it ----
  // Put down where the move can be done. The bike is moved only for what isn't here; the first time, where you were is kept.
  function start(m, again = false) {
    const no = shut(m) || d.no(); if (no) return d.say(no);
    const h = d.here(), spot = again && on.spot.at === m.at && !on.spot.here ? on.spot : C.spotFor(d.world, m.at, again && on.spot ? on.spot : h);
    if (!spot) return d.say(`There’s nowhere for a ${m.name.toLowerCase()} on this island.`);
    if (!spot.here && !back) back = { ...h };
    on = { p: C.begin(m), spot, t: 0, miss: false, good: 0 }; document.body.classList.add('trying');
    const l = list(); l.forEach((q, i) => q.moves.forEach((x, k) => { if (x.id === m.id) { r = i; c = k; } }));
    if (!spot.here || again || d.walking()) { fade.classList.add('on'); d.ride(spot, m.v); requestAnimationFrame(() => requestAnimationFrame(() => fade.classList.remove('on'))); }
    else d.roll(m.v);      // where you are will do: only the speed for it
    d.retune(); api.close(); drawBar();
  }
  const runAll = () => { const no = d.no(); if (no) return d.say(no); run = { ms: list().flatMap(q => q.moves).filter(m => !shut(m)), i: -1, t: 0, wait: 0, whole: true }; onward(); };
  // The next of the run there is a place for, or the end of it.
  function onward() {
    for (run.i++; run.i < run.ms.length; run.i++) { run.wait = 0; const was = on; start(run.ms[run.i]); if (on !== was) return; run.whole = false; }
    const { t, whole } = run, best = whole && !(state.arcRun <= t); if (best) state.arcRun = t; run = null; over(); d.say(`${whole ? 'Every trick' : 'Through the list'}, in ${clock(t)}.${best ? ' Your best.' : whole ? ` Your best is ${clock(state.arcRun)}.` : ''}`);
  }
  function over() { run = null; if (!on) return; on = null; d.retune(); document.body.classList.remove('trying'); if (back) { fade.classList.add('on'); d.back(back); requestAnimationFrame(() => requestAnimationFrame(() => fade.classList.remove('on'))); } back = null; drawBar(); d.save(); }
  const next = () => { if (run) { if (!on.p.done) run.whole = false; return onward(); } const m = C.after(list(), state, on.p.m.id); if (m) start(m); };
  const act = what => { if (what === 'close') api.close(); else if (what === 'go') { run = null; start(now()); } else if (what === 'run') runAll(); else if (!on) return; else if (what === 'again') start(on.p.m, true); else if (what === 'next') next(); else if (what === 'list') api.open(); else if (what === 'over') { api.close(); over(); } };
  function drawBar() {
    bar.hidden = !on; if (!on) return void (barWas = ''); const u = d.using(), m = on.p.m, k = q => u === 'touch' ? '' : `[${SLOT[q][u === 'pad' ? 0 : 1]}]`, all = list().flatMap(q => q.moves), n = all.filter(x => C.known(state, x)).length;
    const to = run ? run.ms[run.i + 1] : C.after(list(), state, m.id), word = on.p.done ? n === all.length && !run ? 'That’s every one' : `✓ ${m.name}` : on.miss ? `Nearly. ${m.name}` : m.name;
    const html = `<b>${esc(word)}</b><small></small>` + [['again', 'Again', on.miss && !on.p.done], ['next', to ? `Next: ${esc(to.name)}` : 'Next', on.p.done], ['list', 'All'], ['over', back ? 'Done, go back' : 'Done']].map(([q, w, lit]) => `<button type="button" tabindex="-1" data-do="${q}" class="${lit ? 'lit' : ''}">${capped(k(q))}${w}</button>`).join('');
    if (html !== barWas) bar.innerHTML = barWas = html; const count = run ? `${run.i + 1} of ${run.ms.length} · ${clock(run.t)}` : `${n} of ${all.length}`, small = bar.querySelector('small'); if (small.textContent !== count) small.textContent = count; bar.classList.toggle('done', on.p.done);
  }

  const api = {
    isOpen: () => !el.hidden, justClosed: () => performance.now() - closed < 400, on: () => !!on, away: () => !!back, spot: () => on?.spot ?? null, move: () => on?.p.m ?? null, start: id => start(C.MOVE[id]), over, act,
    // at: a move's id, to open on. Else on the one you are at, or the first not done of the chapter that is suggested.
    open(at) {
      tip = d.tip(); const l = list(), id = at ?? on?.p.m.id ?? (l.find(q => q.n === tip?.ch)?.moves ?? []).concat(l.flatMap(q => q.moves)).find(m => !C.known(state, m))?.id; l.forEach((q, i) => q.moves.forEach((m, k) => { if (m.id === id) { r = i; c = k; } }));
      el.hidden = false; d.opened(); show();
    },
    close() { if (!el.hidden) { el.hidden = true; closed = performance.now(); } },
    frame(nav) {
      if (d.using() !== hand) show(); if (!nav) return; if (nav.close) return api.close();
      if (nav.up) move(-1, 0); if (nav.down) move(1, 0); if (nav.left) move(0, -1); if (nav.right) move(0, 1); if (nav.cross) act('go'); else if (nav.square) act('over'); else if (nav.triangle) act('run');
    },
    key(e) {
      const k = e.code, to = { ArrowUp: [-1, 0], KeyW: [-1, 0], ArrowDown: [1, 0], KeyS: [1, 0], ArrowLeft: [0, -1], KeyA: [0, -1], ArrowRight: [0, 1], KeyD: [0, 1] }[k];
      if (to) move(...to); else if (e.repeat) return; else if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space') act('go'); else if (k === 'KeyX') act('over'); else if (k === 'KeyR') act('run'); else if (k === 'Escape') api.close();
    },
    // The keys while you are at one. True: it was one of these.
    press(code) { const what = { Digit1: 'again', Digit2: 'next', Digit3: 'list', Digit4: 'over' }[code]; if (!on || !what) return false; act(what); return true; },
    // Every frame on the bike. m: the bike (chapters.js did). fell: thrown off.
    tick(dt, m, fell) {
      if (!on) return; on.t += dt;
      if (C.step(on.p, m, dt)) { C.learnt(state, on.p.m); on.miss = false; d.good(); d.save(); }
      if (!on.p.done && !on.miss && on.t > 0.5 && (fell || C.missed(on.spot, m.x, m.z))) on.miss = true;
      if (run) { run.t += dt; if ((on.p.done || on.miss) && !fell && m.grounded && (run.wait += dt) > GO_ON) { run.wait = 0; if (on.p.done) onward(); else start(on.p.m, true); if (!on) return; } }
      drawBar();
    },
    how: using => on ? { text: on.p.m.how[using] || on.p.m.how.keys || on.p.m.how.pad, done: on.p.done } : null,
    lends: () => !!on?.p.m.front,                      // a front brake, for as long as you are at a move that wants one
  };
  const click = e => { const t = e.target.closest('[data-at]')?.dataset.at, a = e.target.closest('[data-do]')?.dataset.do; if (a) act(a); else if (t) { const [i, k] = t.split(',').map(Number), same = i === r && k === c; r = i; c = k; if (same) act('go'); else show(); } };
  el.addEventListener('click', click); bar.addEventListener('click', click);
  return api;
}
