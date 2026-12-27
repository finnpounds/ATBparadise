// The settings card on the stories' pause card (Finn, 2026-12-26: "there should be settings menu. So you can adjust yo controls"): the controller, the view,
// the sound and what every button does. The game's own settings screen (settings.js) needs the game loaded, which his room and the little worlds don't
// have, so this is a card of its own, and the same one everywhere a scene is paused. What it changes works at once and is kept in your own save (prefs.js).
import { createTriggers } from '../triggers.js';
import { glide, inView } from '../pad.js';
import { rideFirst, footFirst } from '../views.js';
import { CARD } from '../cloud.js';
import { sayAt } from '../subtitles.js';
import { talkFrom } from '../voices.js';
import { KEYS, PAD, VIEWS, EYES, SHARPS, FOLLOWS, table } from '../settinglists.js';

const pct = v => `${Math.round(v * 100)}%`;
// [setting, name, what it is, its note, and for a slider how its value reads]. What it is: the value of a tick box as it came, the choices, or { min, max, step, was }.
const ROWS = [
  'Controller',
  ['rumble', 'Controller rumble', true],
  ['leverFeel', 'Brake lever feel (DualSense)', false, 'L2 and R2 push back like brake levers. Tick it with the mouse: the browser asks once which controller to allow. Chrome and Edge only.'],
  ['easyPedal', 'Easy pedalling (Cross twice)', true, 'Tap Cross twice and the pedals keep turning. Cross again or a brake stops them.'],
  ['legStick', 'Legs on the right stick', false, 'Down pushes into a dip, letting it up goes light over a crest, and a flick from down to up is a hop.'],
  ['swapBrakes', 'Swap brake levers', false, 'Front brake on R2 and rear on L2.'],
  ['stickDead', 'Stick dead zone', { min: 0.04, max: 0.3, step: 0.02, was: 0.12 }, 'How far the stick moves before anything answers. Raise it if the bike drifts with your thumb off it.', pct],
  ['stickCurve', 'Stick response', { min: 1, max: 2.4, step: 0.2, was: 1.6 }, 'Linear steers in step with the stick. Gentler is finer near the middle.', v => v <= 1 ? 'linear' : v < 1.5 ? 'a little gentle' : v < 1.9 ? 'gentle' : 'very gentle'],
  'View',
  ['viewRide', 'View on the bike', EYES],
  ['viewFoot', 'View off the bike', EYES],
  ['follow', 'Camera follow', FOLLOWS, 'How hard the camera swings back behind you.'],
  ['speedCam', 'Speed camera', true, 'It drops in close and the view opens out as you go faster.'],
  ['view', 'View distance', VIEWS],
  ['sharp', 'Sharpness', SHARPS, 'Balanced and Fast are softer and easier to draw.'],
  'Words and sound',
  ['saySize', 'Subtitle size', { min: 0.7, max: 1.6, step: 0.1, was: 1 }, '', pct],
  ['voices', 'Voices', true, 'People say a few words of nonsense, each in a voice of their own.'],
  ['volume', 'Volume', { min: 0, max: 1, step: 0.05, was: 0.6 }, '', pct],
];
const CAME = { voices: false, follow: 'soft', view: 'normal', sharp: 'full' };

const CSS = `${CARD}
#choose.options button:not(.lit) { border-color: #c9a46a; background: #fffaf0; }
#choose.options { z-index: 63; }
#choose.options .card { width: min(560px, 92vw); box-sizing: border-box; }
#choose.options h3 { margin: 16px 0 6px; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: #9a4a1a; }
#choose.options label { display: grid; grid-template-columns: 1fr auto; gap: 2px 14px; align-items: center; padding: 8px 12px; margin: 0 0 6px; border-radius: 10px; border: 2px solid #dcc296; background: #fffaf0; font-size: 15px; font-weight: 600; cursor: pointer; }
#choose.options label.off { opacity: .55; }
#choose.options .lit { border-color: #b5541c; background: #fff1dc; }
#choose.options label small { grid-column: 1 / -1; font-weight: 400; font-size: 12.5px; line-height: 1.35; color: #7a5a3a; }
#choose.options label > span { display: flex; align-items: center; gap: 8px; }
#choose.options b { font-size: 13px; min-width: 3em; text-align: right; }
#choose.options input { accent-color: #b5541c; margin: 0; }
#choose.options input[type=checkbox] { width: 20px; height: 20px; }
#choose.options input[type=range] { width: min(170px, 30vw); }
#choose.options select { font: inherit; font-weight: 400; color: inherit; background: #f6ead2; border: 1px solid #c9a46a; border-radius: 6px; padding: 3px 6px; }
#choose.options .sample { margin: 0 0 6px; padding: .3em .7em; border-radius: 10px; background: #14161a; color: #f7f1e3; text-align: center; font: 600 var(--words)/1.26 "Avenir Next", "Helvetica Neue", Arial, sans-serif; }
#choose.options table { width: 100%; border-collapse: collapse; font-size: 13px; line-height: 1.35; }
#choose.options caption { display: none; }
#choose.options th { text-align: left; vertical-align: top; padding: 4px 12px 4px 0; width: 28%; }
#choose.options td { padding: 4px 0; }`;

let levers = null;
// settings: the ones in use, changed as you go. bike: whose gears Automatic gears are, if there is one. using: 'pad', 'keys' or 'touch', for which list of
// buttons to show. set(name): after each change, once settings has it. Resolves when it is shut.
export function openOptions({ settings, bike = null, using = 'pad', set = () => {} }) {
  return new Promise(done => {
    const card = document.createElement('div'); card.id = 'choose'; card.className = 'options';
    const rows = bike ? [ROWS[0], ['auto', 'Automatic gears', true], ...ROWS.slice(1)] : ROWS;
    const control = ([id, , kind]) => typeof kind === 'boolean' ? `<input type="checkbox" data-opt="${id}">` : 'min' in kind ? `<input type="range" min="${kind.min}" max="${kind.max}" step="${kind.step}" data-opt="${id}">`
      : `<select data-opt="${id}">${Object.entries(kind).map(([k, name]) => `<option value="${k}">${name}</option>`).join('')}</select>`;
    card.innerHTML = `<div class="card"><h2>Settings</h2><button data-back>Back</button>${rows.map(r => typeof r === 'string' ? `<h3>${r}</h3>`
      : `<label>${r[1]}<span>${r[4] ? '<b></b>' : ''}${control(r)}</span>${r[3] ? `<small>${r[3]}</small>` : ''}</label>${r[0] === 'saySize' ? '<p class="sample">Nice bike. Is that the original paint?</p>' : ''}`).join('')}
      ${using === 'touch' ? '' : `<h3>What every button does</h3>${using === 'pad' ? table('', PAD) : table('', KEYS)}`}<p class="foot">These are your settings everywhere: in this story, the others and Explore.</p><button data-back>Back</button></div>`;
    const style = document.createElement('style'); style.textContent = CSS; card.append(style);
    document.body.append(card);
    const box = card.firstElementChild, items = [...box.querySelectorAll('[data-opt], [data-back]')], of = Object.fromEntries(rows.filter(Array.isArray).map(r => [r[0], r])), frame = i => items[i].closest('label') ?? items[i];
    let at = 0, live = true;

    const value = id => id === 'auto' ? bike.auto : id === 'viewRide' ? rideFirst(settings) ? 'first' : 'third' : id === 'viewFoot' ? footFirst(settings) ? 'first' : 'third' : settings[id] ?? of[id][2].was ?? CAME[id] ?? of[id][2];
    const show = () => {
      items.forEach((el, i) => {
        frame(i).classList.toggle('lit', i === at);
        const id = el.dataset.opt; if (!id) return;
        const v = value(id); if (el.type === 'checkbox') el.checked = !!v; else el.value = v;
        if (id === 'leverFeel') { el.disabled = !(levers ??= createTriggers()).supported; frame(i).classList.toggle('off', el.disabled); }
        if (of[id][4]) frame(i).querySelector('b').textContent = of[id][4](v);
      });
      sayAt(settings); talkFrom(settings);
    };
    const change = (id, v) => {
      if (id === 'auto') bike.auto = v; else settings[id] = v;
      if (id === 'leverFeel' && v) levers.start().then(ok => ok || levers.ask());
      if (id !== 'auto') set(id);
      show();
    };
    const shut = () => { if (!live) return; live = false; card.remove(); removeEventListener('keydown', key, true); done(); };
    const move = by => {
      const from = inView(box, items.map((_, i) => frame(i)), at), to = (from !== at ? from : at + by + items.length) % items.length, b = box.getBoundingClientRect(), r = frame(to).getBoundingClientRect();
      // The list of buttons has nothing to stop on: going past it, it is read a stretch at a time.
      const gap = by > 0 ? r.top - b.bottom : b.top - r.bottom;
      if ((to - at) * by > 0 && gap > b.height * 0.3) return box.scrollBy({ top: by * Math.min(gap + r.height, b.height * 0.6) });
      at = to; show(); frame(at).scrollIntoView({ block: at === 0 ? 'end' : 'nearest' });
    };
    // Left and right (way: -1, 1) and Cross (way: 0).
    const turn = way => {
      const el = items[at], id = el.dataset.opt;
      if (!id) return way ? undefined : shut();
      if (el.disabled) return;
      const kind = of[id][2], v = value(id);
      if (typeof kind === 'boolean') { if (!way || (way > 0) !== !!v) change(id, !v); }
      else if ('min' in kind) { if (way) change(id, Math.round(Math.max(kind.min, Math.min(kind.max, v + way * kind.step)) * 100) / 100); }
      else { const ids = Object.keys(kind); change(id, ids[(ids.indexOf(v) + (way || 1) + ids.length) % ids.length]); }
    };
    box.addEventListener('input', e => { const id = e.target.dataset.opt; if (id) { at = items.indexOf(e.target); change(id, e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.value); } });
    for (const b of box.querySelectorAll('[data-back]')) b.addEventListener('click', shut);
    const key = e => {
      const f = { ArrowDown: () => move(1), KeyS: () => move(1), ArrowUp: () => move(-1), KeyW: () => move(-1), ArrowLeft: () => turn(-1), KeyA: () => turn(-1), ArrowRight: () => turn(1), KeyD: () => turn(1),
        Enter: () => turn(0), NumpadEnter: () => turn(0), Space: () => turn(0), Escape: shut }[e.code];
      e.stopPropagation();
      if (!f) return;
      e.preventDefault(); if (!e.repeat || e.code.startsWith('Arrow')) f();
    };
    addEventListener('keydown', key, true);

    // The controller: d-pad or left stick, held to go on; Cross; Circle or Options shuts it; the right stick scrolls. What is down as it opens is not a press.
    let was = null, way = '', next = 0, last = performance.now();
    const poll = now => {
      if (!live) return;
      requestAnimationFrame(poll);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      const p = [...(navigator.getGamepads?.() ?? [])].find(q => q?.connected && q.buttons.length > 9);
      if (!p) { was = null; return; }
      const d = i => p.buttons[i]?.pressed, [x, y] = p.axes, go = d(13) || y > 0.6 ? 'down' : d(12) || y < -0.6 ? 'up' : d(14) || x < -0.6 ? 'left' : d(15) || x > 0.6 ? 'right' : '';
      const down = { cross: d(0), shut: d(1) || d(9) };
      glide(box, p.axes[3] || 0, dt);
      if (!was) { was = down; way = go; next = now + 400; return; }
      if (go && (go !== way || now > next)) { next = now + (go !== way ? 400 : 110); ({ down: () => move(1), up: () => move(-1), left: () => turn(-1), right: () => turn(1) })[go](); }
      way = go;
      const pressed = k => down[k] && !was[k], cross = pressed('cross'), out = pressed('shut'); was = down;
      if (out) shut(); else if (cross) turn(0);
    };
    requestAnimationFrame(poll);
    document.activeElement?.blur?.(); show();
  });
}
