// The settings screen: whether a controller is connected, both sets of controls, and a few options.
// Keyboard and controller both work all the time; there is nothing to switch between.
import { state, save } from './game.js';
import { MAPS, MAP_ID, chooseMap } from './maps.js';

const KEYS = [['W / ↑', 'Pedal'], ['S / ↓', 'Both brakes; held when stopped, back up'], ['C · X', 'Front brake · rear brake (held hard: skid)'], ['A D / ← →', 'Steer'], ['Enter', 'Talk to a shopkeeper; at a tee, the range or stopped with a stove: play, shoot, brew'],
  ['Shift', 'Stand'], ['Z', 'Lean back (wheelie)'], ['Space', 'Hop (hold for a full one, tap for a small one)'], ['F', 'Walk the bike'],
  ['Q E · 1 2', 'Rear gears · front gears'], ['G', 'Automatic gears'], ['Off the bike', 'A D aim · W S aim up and down · hold Space to throw · Esc back on the bike'], ['I · M · Esc', 'Parts · map · settings']];
const PAD = [['Cross', 'Pedal (or push the left stick forward)'], ['L2 · R2', 'Front brake · rear brake (all the way: skid)'], ['Left stick', 'Steer; forward to pedal; back to lean back, or to back up when stopped'],
  ['Right stick', 'Camera'], ['Square', 'Stand'], ['Circle', 'Hop (hold for a full one, tap for a small one)'], ['Triangle', 'Walk the bike'], ['D-pad left · right', 'Talk to a shopkeeper; play, shoot, brew'],
  ['L1 R1 · D-pad ↑ ↓', 'Rear gears · front gears'], ['R3', 'Automatic gears'], ['Off the bike', 'Left stick aim · hold Cross to throw · Circle back on the bike'], ['Create · Touchpad · Options', 'Parts · map · settings']];
const table = (title, rows) => `<table><caption>${title}</caption>${rows.map(([k, what]) => `<tr><th>${k}</th><td>${what}</td></tr>`).join('')}</table>`;

// bike is the physics bike (for its automatic gears); sound has setVolume(). Returns
// { isOpen, open, close, frame(pad) }: frame is called every frame while open, with the controller's
// state (or null), so the screen can be worked from the controller.
export function createSettings({ bike, sound }) {
  const el = document.getElementById('settings');
  el.innerHTML = `<div>
    <h2>Settings</h2>
    <p class="pad"></p>
    <label><input type="checkbox" data-opt="auto"> Automatic gears</label>
    <label><input type="checkbox" data-opt="rumble"> Controller rumble</label>
    <label>Volume <input type="range" min="0" max="1" step="0.05" data-opt="volume"></label>
    <label>Map <select data-opt="map">${Object.entries(MAPS).map(([id, m]) => `<option value="${id}"${id === MAP_ID ? ' selected' : ''}>${m.name}</option>`).join('')}</select>
      <small>${MAPS[MAP_ID].blurb} Each map keeps its own progress; switching starts the game again there.</small></label>
    <button>Back to riding</button>
    <div class="cols">${table('Keyboard', KEYS)}${table('Controller (PlayStation)', PAD)}</div>
    <small>On the controller: D-pad up and down to move, Cross to switch, left and right for volume, Options to close.</small>
  </div>`;
  const status = el.querySelector('.pad'), rows = [...el.querySelectorAll('[data-opt], button')];
  const opt = name => el.querySelector(`[data-opt=${name}]`);
  let open = false, focus = 0;

  const show = () => {
    opt('auto').checked = bike.auto;
    opt('rumble').checked = state.settings.rumble;
    opt('volume').value = state.settings.volume;
    rows.forEach((r, i) => (r.closest('label') || r).classList.toggle('focus', i === focus));
  };
  const set = (name, value) => {
    if (name === 'auto') bike.auto = value;
    else state.settings[name] = value;
    if (name === 'volume') sound.setVolume(value);
    save();
    show();
  };
  el.addEventListener('input', e => {
    const name = e.target.dataset.opt;
    if (name === 'map') chooseMap(e.target.value);
    else if (name) set(name, name === 'volume' ? Number(e.target.value) : e.target.checked);
  });

  const api = {
    isOpen: () => open,
    open() { open = true; el.hidden = false; focus = 0; show(); },
    close() { open = false; el.hidden = true; },
    frame(pad) {
      status.textContent = pad ? `Controller connected: ${pad.pad.id.replace(/\s*\(.*\)/, '')}.`
        : 'No controller seen. Pair it in System Settings › Bluetooth (on a DualSense, hold Create and the PS button until the light flashes), then press any button on it with this window in front.';
      if (!pad) return;
      const n = pad.nav, row = rows[focus], name = row.dataset.opt;
      if (n.up || n.down) { focus = (focus + (n.down ? 1 : -1) + rows.length) % rows.length; show(); }
      if (n.cross && !name) api.close();
      if (n.cross && name === 'map') { const ids = Object.keys(MAPS); chooseMap(ids[(ids.indexOf(MAP_ID) + 1) % ids.length]); }
      else if (n.cross && name && name !== 'volume') set(name, !row.checked);
      if ((n.left || n.right) && name === 'volume') set('volume', Math.max(0, Math.min(1, state.settings.volume + (n.right ? 0.1 : -0.1))));
    },
  };
  el.querySelector('button').addEventListener('click', api.close);
  return api;
}
