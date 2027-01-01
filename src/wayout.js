// The way out, on screen all the time you play kendama (Finn, 2026-12-31: "there's no way to get out", then "just like make the way out obvious"): ◯ held on a controller,
// filling as it is held, Esc on the keys, a tap on a touch screen. It was one of eight tips that came by twice and never again (whisper.js).
import { capped } from './pad.js';

// ◯ is a trick on the kendama as well, so only holding it puts it away, and only a press that began with the kendama in your hand. Hanging still, 1.2 s. With a line going it also
// means something held (three turns take 0.8 s), so it starts to fill after that and takes 2 s (a guess). Gives how full it is, 0 to 1; at 1 it goes away. now: seconds.
export const HANGING = [0.2, 1.2], PLAYING = [0.9, 2];
export function createHold() {
  let ready = false, since = null, span = HANGING;
  return (down, hangs, now) => {
    if (down === null) { ready = false; since = null; return 0; }      // not playing
    if (!down) { ready = true; since = null; return 0; }
    if (!ready) return 0;
    if (since === null) { since = now; span = hangs ? HANGING : PLAYING; }
    const full = Math.max(0, Math.min(1, (now - since - span[0]) / (span[1] - span[0])));
    if (full === 1) { ready = false; since = null; }
    return full;
  };
}

export function createWayOut(leave) {
  const css = document.createElement('style');
  css.textContent = `
  #wayout { position: fixed; left: 16px; bottom: 50px; z-index: 6; display: flex; align-items: center; gap: 8px; margin: 0; padding: 8px 14px 8px 10px; border: 0; border-radius: 10px; overflow: hidden; cursor: pointer;
    background: rgba(20, 24, 22, .72); color: #fff; font: 600 17px/1 var(--print); white-space: nowrap; }
  #wayout[hidden], body.away #wayout, body.watching #wayout, body.in-workshop #wayout { display: none; }
  #wayout i { position: absolute; inset: 0; background: #e8742c; transform-origin: 0 50%; transform: scaleX(0); }
  #wayout span { position: relative; display: flex; align-items: center; gap: 8px; }
  body.touching #wayout { left: 10px; top: 56px; bottom: auto; }`;
  const el = Object.assign(document.createElement('button'), { id: 'wayout', type: 'button', tabIndex: -1, hidden: true, innerHTML: '<i></i><span></span>', onclick: leave });
  document.head.append(css); document.body.append(el);
  const [bar, says] = el.children; let was = '', full = 0;
  // kind: 'pad', 'keys' or 'touch'; null: not playing. friends: others are in the game, so it is the game you leave.
  return (kind, to, friends) => {
    const what = !kind ? '' : `${{ pad: 'Hold [◯] to ', keys: '[Esc] ', touch: '✕ ' }[kind]}${friends ? 'leave the game' : 'put it away'}`;
    if (what !== was) { was = what; el.hidden = !what; says.innerHTML = capped(kind === 'pad' ? what : what.replace(/(l|p)/, c => c.toUpperCase())); }
    if (to !== full) { full = to; bar.style.transform = `scaleX(${to})`; }
  };
}
