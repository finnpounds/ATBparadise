// The dominoes screen at the café table: the line, your hand, the other player's go. Loaded only when you
// sit down (activities.js imports it then), so it costs nothing until it is played.
//
// Controls: left/right (A D, arrows, the left stick or d-pad) picks a tile; Space or Cross lays it. A tile
// that goes on either end asks which: left/right picks the end, Space or Cross lays it, Esc or Circle
// picks again. With nothing to play, the one choice is to draw (or pass, once the boneyard is empty).
// The mouse works too: click a tile, then an end. Esc or Circle otherwise gets up from the table.
import * as D from './dominoes.js';

const THINK = 0.8;              // seconds the other player takes over a move
const SIMS = 50;                // random games it plays out per move, as BoneSim's does

const css = `
.dom { position: fixed; left: 50%; bottom: 150px; transform: translateX(-50%); width: min(880px, 94vw); padding: 12px 16px 14px;
  border-radius: 12px; background: rgba(30,30,32,.88); color: #fff; font: 600 14px system-ui, sans-serif; user-select: none; }
.dom .row { display: flex; justify-content: space-between; align-items: center; gap: 12px; color: #cbd5e1; }
.dom .say { color: #fff; min-height: 1.3em; text-align: center; margin: 4px 0 8px; }
.dom .line { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 3px; min-height: 64px; padding: 8px;
  border-radius: 8px; background: #2f5d3a; box-shadow: inset 0 0 0 2px #24482d; }
.dom .hand { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 10px; min-height: 66px; align-items: flex-end; }
.dom .t { display: inline-flex; background: #f4efe2; border-radius: 4px; box-shadow: 0 1px 0 #b9b09a, 0 2px 3px rgba(0,0,0,.4); }
.dom .t .h { display: grid; grid-template: repeat(3, 1fr) / repeat(3, 1fr); width: 24px; height: 24px; padding: 3px; box-sizing: border-box; }
.dom .t .h i { width: 4px; height: 4px; border-radius: 50%; background: #1c1c1c; place-self: center; visibility: hidden; }
.dom .t .h i.on { visibility: visible; }
.dom .t.across { flex-direction: row; } .dom .t.down { flex-direction: column; }
.dom .t.across .h + .h { border-left: 1px solid #a89f88; } .dom .t.down .h + .h { border-top: 1px solid #a89f88; }
.dom .hand .t { cursor: pointer; transition: transform .1s; }
.dom .hand .t.dim { opacity: .4; cursor: default; }
.dom .hand .t.sel { transform: translateY(-8px); box-shadow: 0 0 0 3px #facc15, 0 6px 8px rgba(0,0,0,.5); }
.dom .line .t.new { box-shadow: 0 0 0 3px #38bdf8; }
.dom .end { min-width: 22px; height: 46px; border-radius: 6px; border: 2px dashed transparent; display: flex; align-items: center; justify-content: center; color: #facc15; cursor: pointer; }
.dom .end.on { border-color: #facc1588; } .dom .end.sel { border-color: #facc15; background: #facc1533; }
.dom .btn { padding: 8px 18px; border-radius: 8px; background: #475569; cursor: pointer; }
.dom .btn.sel { background: #facc15; color: #1c1c1c; }
.dom .backs { display: inline-flex; gap: 2px; vertical-align: middle; } .dom .backs b { width: 7px; height: 13px; border-radius: 2px; background: #f4efe2; display: inline-block; }
`;

// Where the pips go on a 3 by 3 grid for 0 to 6.
const SPOTS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
function tile([a, b], down = false, cls = '') {
  const half = n => `<span class="h">${[...Array(9)].map((_, k) => `<i class="${SPOTS[n].includes(k) ? 'on' : ''}"></i>`).join('')}</span>`;
  return `<span class="t ${down ? 'down' : 'across'} ${cls}">${half(a)}${half(b)}</span>`;
}

// rival: the other player's name. state: the save (state.dominoes keeps { won, lost, drawn }). earn(caps, words), toast(words), sound.
export function openTable({ rival: RIVAL = 'Dot', state, earn, toast, sound }) {
  if (!document.getElementById('dom-css')) { const s = document.createElement('style'); s.id = 'dom-css'; s.textContent = css; document.head.append(s); }
  const el = document.createElement('div');
  el.className = 'dom';
  document.body.append(el);
  const rec = (state.dominoes ??= { won: 0, lost: 0, drawn: 0 });

  let g, pick = 0, side = null, think = 0, said = '', fresh = null, lastX = 0, repeat = 0, wasHeld = true, done = false;
  function newGame() {
    g = D.deal();
    pick = 0; side = null; fresh = null;
    said = g.opened === 'you' ? `You lead with ${g.line[0].join('|')}. ${RIVAL}'s go.` : `${RIVAL} leads with ${g.line[0].join('|')}. Your go.`;
    think = THINK;
    sound?.clack?.();
    draw();
  }
  const legal = () => (g.turn === 0 && !g.over ? D.moves(g.you, g.line) : []);
  // What can be picked: the playable tiles in the hand (by index), or the one button.
  const choices = () => { const ms = legal(); return ms.length ? [...new Set(ms.map(m => m.index))] : g.turn === 0 && !g.over ? ['draw'] : []; };

  function play(move) {
    D.yourMove(g, move);
    fresh = move.side;
    side = null; pick = 0; think = THINK;
    said = `You lay ${move.tile.join('|')} on the ${move.side}.`;
    sound?.clack?.();
    finish();
  }
  // Space or Cross, or a click.
  function press() {
    if (g.over) return newGame();
    const cs = choices();
    if (!cs.length) return;
    const c = cs[Math.min(pick, cs.length - 1)];
    if (c === 'draw') {
      const t = D.yourDraw(g);
      said = t ? `You draw ${t.join('|')}.` : `The boneyard is empty: you pass.`;
      if (!t) { think = THINK; finish(); }
      draw();
      return;
    }
    const ms = legal().filter(m => m.index === c);
    if (side) return play(ms.find(m => m.side === side));
    if (ms.length === 1) return play(ms[0]);
    side = 'left';                     // goes on either end: which?
    draw();
  }
  function step(d) {
    if (g.over) return;
    if (side) side = d < 0 ? 'left' : 'right';
    else { const n = choices().length; if (n) pick = (pick + d + n) % n; }
    draw();
  }
  function finish() {
    if (!g.over || done) return draw();
    const how = { out: 'played every tile', closed: 'closed the line', blocked: `had fewer pips when nobody could go (${Math.min(D.pips(g.you), D.pips(g.them))} to ${Math.max(D.pips(g.you), D.pips(g.them))})` }[g.why];
    if (g.winner === 'you') {
      rec.won++;
      said = `You win: you ${how}.`;
      earn(rec.won === 1 ? 5 : 2, `Dominoes: you beat ${RIVAL}. ${rec.won} won, ${rec.lost} lost.`);
    } else if (g.winner === 'them') { rec.lost++; said = `${RIVAL} wins: ${how}.`; }
    else { rec.drawn++; said = `A draw: ${D.pips(g.you)} pips each.`; }
    draw();
  }

  function draw() {
    const cs = choices(), cur = cs[Math.min(pick, cs.length - 1)];
    const ends = D.ends(g.line), choosing = side != null;
    const line = g.line.map((t, i) => tile(t, t[0] === t[1], (fresh === 'left' && i === 0) || (fresh === 'right' && i === g.line.length - 1) ? 'new' : '')).join('');
    const end = s => `<span class="end ${choosing ? 'on' : ''} ${side === s ? 'sel' : ''}" data-end="${s}">${choosing ? (s === 'left' ? '◀' : '▶') : ''}</span>`;
    const hand = g.you.map((t, i) => `<span data-i="${i}">${tile(t, true, `${cs.includes(i) ? '' : 'dim'} ${cur === i ? 'sel' : ''}`)}</span>`).join('');
    const button = cur === 'draw' ? `<span class="btn sel" data-draw="1">${g.yard.length ? 'Draw a tile' : 'Pass'}</span>` : '';
    const whose = g.over ? (g.winner === 'you' ? 'You win!' : g.winner === 'them' ? `${RIVAL} wins` : 'A draw')
      : g.turn === 1 ? `${RIVAL} is thinking…` : choosing ? `Which end? ${ends[0]} or ${ends[1]}` : cur === 'draw' ? 'Nothing goes: draw' : 'Your go';
    el.innerHTML = `<div class="row"><span>${RIVAL}: <span class="backs">${'<b></b>'.repeat(g.them.length)}</span> ${g.them.length}</span>`
      + `<span style="color:#fff">${whose}</span><span>Boneyard ${g.yard.length} · won ${rec.won}, lost ${rec.lost}</span></div>`
      + `<div class="say">${said}</div>`
      + `<div class="line">${end('left')}${line}${end('right')}</div>`
      + `<div class="hand">${hand}${button}</div>`
      + (g.over ? `<div class="say" style="margin:10px 0 0">Again? Space or ✕ deals a new game.</div>` : '');
  }
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-i],[data-end],[data-draw]');
    if (!t || g.over || g.turn !== 0) { if (g.over) newGame(); return; }
    if (t.dataset.draw) { pick = 0; return press(); }
    if (t.dataset.end) { if (side) { side = t.dataset.end; press(); } return; }
    const i = +t.dataset.i, cs = choices();
    if (!cs.includes(i)) return;
    if (side && cs[pick] === i) return;
    side = null; pick = cs.indexOf(i); press();
  });

  newGame();
  return {
    // Every frame: aim { x: -1..1, held }. Left/right steps (repeating when held), held lays a tile.
    frame(dt, aim) {
      const x = aim.x > 0.5 ? 1 : aim.x < -0.5 ? -1 : 0;
      if (x && (x !== lastX || (repeat -= dt) <= 0)) { if (g.turn === 0 || g.over) step(x); repeat = x !== lastX ? 0.4 : 0.14; }
      lastX = x;
      if (aim.held && !wasHeld && (g.turn === 0 || g.over)) press();
      wasHeld = aim.held;
      if (g.turn === 1 && !g.over && (think -= dt) <= 0) {
        const { drew, move } = D.theirTurn(g, SIMS);
        fresh = move ? move.side : null;
        said = `${RIVAL} ${drew ? `draws ${drew}${move ? ' and ' : ', then '}` : ''}${move ? `lays ${move.tile.join('|')} on the ${move.side}` : 'passes'}.`;
        if (move) sound?.clack?.();
        pick = 0;
        finish();
      }
      return { mid: !g.over && g.line.length > 1 };
    },
    // Esc or Circle: true if it only stepped back (out of choosing an end), false to get up from the table.
    back() { if (side) { side = null; draw(); return true; } return false; },
    playing: () => !g.over,
    close() { el.remove(); },
  };
}
