// "Click to start", before a page's first scene (Finn, 2026-12-26: the press that turned the sound on skipped the opening cutscene). A browser keeps a
// freshly loaded page silent until a click or a key (soundwake.js), so a scene that begins by itself begins silent. This asks for that press first and keeps
// it to itself. Only where the sound really is held back: otherwise it is never seen. Called by main.js and second/boot.js before anything moves.
import { TEST, HURRY } from './maps.js';
import { context, awake } from './soundwake.js';

const PATIENCE = 600;   // ms: how long a browser that means to allow the sound may take over starting it
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Looked at in small steps, for a page busy with the world gets the news late.
async function wakes() { for (let t = 0; t < PATIENCE && !awake(); t += 50) await sleep(50); return awake(); }

// volume 0: nothing to be heard, so nothing to ask. A test tab has no gate, or every test that plays a scene would wait at it; &gate gives it one. No Hurry has an address of its own, as a test tab has, but people play it: only a driven browser goes without there.
export async function soundGate(volume = 1) {
  if (!(volume > 0) || typeof AudioContext === 'undefined' || TEST && (!HURRY || navigator.webdriver) && !new URLSearchParams(location.search).has('gate')) return;
  context();
  if (await wakes()) return;
  const card = document.createElement('div'), big = document.createElement('b'), small = document.createElement('span');
  card.id = 'soundgate';
  card.style.cssText = 'position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;cursor:pointer;transition:opacity .3s;background:radial-gradient(ellipse at 50% 38%,#fff7e2 0,#f6e7c4 48%,#e9cf9c 100%);color:#3a2a1c;font:600 clamp(17px,2.4vh,24px)/1.4 "Avenir Next","Helvetica Neue",Arial,sans-serif';
  big.style.fontSize = 'clamp(34px,7vh,64px)';
  big.textContent = matchMedia('(pointer: coarse)').matches ? 'Tap to start' : 'Click to start';
  const pads = () => [...(navigator.getGamepads?.() ?? [])].filter(p => p?.connected), down = () => pads().some(p => p.buttons.some(b => b.pressed));
  const say = () => { small.textContent = pads().length ? 'Or press any key on the keyboard. The browser won’t turn the sound on for a controller.' : 'Or press any key. It turns the sound on.'; };
  say(); card.append(big, small); document.body.append(card);

  await new Promise(done => {
    let over = false, was = true, tries = 0;   // was: a button still down from the scene before is not a press
    const kinds = ['pointerdown', 'pointerup', 'click', 'keydown', 'keyup'];
    const end = () => { if (over) return; over = true; clearInterval(look); for (const k of kinds) removeEventListener(k, on, true); done(); };
    // soundwake.js has had each of these already, and has asked for the sound. Whatever comes of that, one press is enough: a computer with nothing to play on never says yes.
    const on = e => {
      const key = e.type === 'keydown';
      if (key && (e.metaKey || e.ctrlKey || e.altKey || /^(F\d+|Escape|Shift|CapsLock)$/.test(e.key))) return;   // the browser's own keys, and those it doesn't count
      e.stopImmediatePropagation(); if (key) e.preventDefault();
      if (e.type === 'click' || key && !e.repeat) wakes().then(end);
    };
    for (const k of kinds) addEventListener(k, on, true);
    // A controller's button: tried, for some browsers may take it. If not, that is said, and a second one starts without the sound. Let go first, or it would skip the scene.
    const look = setInterval(async () => {
      if (awake()) return down() ? 0 : end();
      const now = down(), pressed = now && !was, freed = was && !now; was = now;
      if (!tries && !pressed) say();
      if (pressed) { tries++; context().resume().catch(() => {}); }
      if (freed && tries === 1) { if (!await wakes() && !over) small.textContent = 'The browser won’t turn the sound on for a controller. Click or press a key, or press the button again to start without sound.'; }
      if (freed && tries > 1) end();
    }, 50);
  });
  card.style.opacity = 0; card.style.pointerEvents = 'none';
  setTimeout(() => card.remove(), 400);
}
