// The feel card: feel.js's dials on a small card at the side while you ride, so a change is felt in the next corner. The d-pad works it (↑ ↓ picks,
// ← → changes), [ ] and - = on the keys, or the mouse. It is opened on the pause menu, is only there while riding,
// and Esc, Options or its × puts it away. Whether it is open is never saved: it was, and came up by itself every time the game did (Finn, 2026-12-26: "stuck on my screen when I open the app").
import * as RIDING from './feel.js';

// save() keeps the game; pad() says whether a controller is in use, for the hint. of: whose dials: the bike's (feel.js), or the kendama's (KEN_CARD in kenfeel.js).
export function createFeelCard({ state, save, pad, of = RIDING }) {
  const { FEELS, PLAIN, dialsOf, feelOf, key = 'feel', step = RIDING.STEP, words = { with: 'Riding with', back: 'Settings brings this back.', pad: 'D-pad ↑ ↓ picks, ← → changes. Options puts this away.', keys: '[ ] picks, - = changes, or drag. Esc puts this away.' } } = of;
  const el = document.createElement('div');
  el.id = of.id ?? 'feelcard'; el.hidden = true;
  delete state.settings.feelCard;                     // (kept in saves from before then)
  el.innerHTML = '<button type="button" tabindex="-1" class="shut" aria-label="Put the sliders away">×</button>' + FEELS.map(([id, name, least, most, , head]) => `${head ? `<h4>${head}</h4>` : ''}<label data-row="${id}"><span>${name}</span><input type="range" tabindex="-1" min="${least}" max="${most}" step="${step}"><b></b></label>`).join('')
    + '<h4></h4><button type="button" tabindex="-1" data-row="compare"><span>' + words.with + '</span><b></b></button><button type="button" tabindex="-1" data-row="away"><span>Put this away</span><b>→</b></button><p></p><small></small>';
  document.body.append(el);
  const rows = [...el.querySelectorAll('[data-row]')], says = el.querySelector('p'), hint = el.querySelector('small');
  let at = 0, plain = false, shown = false, live = false, rode = false, feel = feelOf(state.settings), hinted = null;

  function show() {
    const d = dialsOf(state.settings);
    feel = plain ? PLAIN : feelOf(state.settings);
    el.classList.toggle('plain', plain);
    rows.forEach((r, i) => {
      r.classList.toggle('on', i === at);
      const id = r.dataset.row, came = FEELS[i]?.[6] ?? 1, v = plain ? came : d[id];
      if (id === 'compare') r.querySelector('b').textContent = plain ? '◂ How it came ▸' : '◂ My settings ▸';
      else if (id !== 'away') { r.querySelector('input').value = v; r.querySelector('b').textContent = `${Math.round(v * 100)}%`; r.classList.toggle('set', v !== came); }
    });
    const id = rows[at].dataset.row;
    says.textContent = id === 'compare' ? 'Flip between your settings and how it came, to feel the difference.' : id === 'away' ? `Your settings stay on. ${words.back}` : FEELS.find(f => f[0] === id)[4];
  }
  function set(id, v) {
    const [, , least, most] = FEELS.find(f => f[0] === id);
    plain = false;
    state.settings[key] = { ...state.settings[key], [id]: Math.round(Math.max(least, Math.min(most, v)) * 100) / 100 };
    if (id === 'near' || id === 'wide' || id === 'soon') state.settings.speedCam = true;   // turning it is asking for it
    save(); show();
  }
  function open(on) { shown = on; if (!on) { plain = false; live = false; el.hidden = true; } show(); }
  function press(n) {
    const id = rows[at].dataset.row, way = (n.right ? 1 : 0) - (n.left ? 1 : 0);
    if (n.up || n.down) { at = (at + (n.down ? 1 : -1) + rows.length) % rows.length; return show(); }
    if (!way) return;
    if (id === 'compare') { plain = !plain; show(); }
    else if (id === 'away') { if (way > 0) open(false); }
    else set(id, dialsOf(state.settings)[id] + way * step);
  }
  rows.forEach((r, i) => {
    r.addEventListener('input', e => { at = i; set(r.dataset.row, Number(e.target.value)); });
    r.addEventListener('change', e => e.target.blur());        // let go of, the arrow keys are the bike's again
    if (r.tagName === 'BUTTON') r.addEventListener('click', () => { at = i; r.blur(); press({ right: true }); });
  });
  el.querySelector('.shut').addEventListener('click', () => open(false));
  addEventListener('keydown', e => {
    const n = { BracketLeft: 'up', BracketRight: 'down', Minus: 'left', Equal: 'right' }[e.code];
    if (!n || !live || e.metaKey || e.ctrlKey || e.altKey) return;   // (the browser's own zoom is Cmd and these)
    e.preventDefault(); press({ [n]: true });
  });
  show();
  return {
    on: () => shown,
    live: () => live,                                 // showing, and so the d-pad is its
    feel: () => feel,
    open, press,
    reset() { delete state.settings[key]; plain = false; save(); show(); },
    // Every frame, first: it shows if the last one was ridden. riding() is called from a frame that is.
    tick() {
      live = rode && shown; rode = false;
      if (el.hidden === live) el.hidden = !live;
      if (live && hinted !== pad()) { hinted = pad(); hint.textContent = hinted ? words.pad : words.keys; }
    },
    riding() { rode = true; },
  };
}
