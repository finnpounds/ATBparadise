// The controls of the story Second Best Day Ever (src/second/): controller, keys or fingers, read once a frame. Its small scenes ask for
// one press, a hold or the stick; riding and the kendama get the same inputs, with the same feel, as the game itself (main.js readPad).
// The controller settings are your own save's (prefs.js).
import { createRideHands, createRumble } from '../ridehands.js';

// hands and rumble: the game's own, where a story is told in its world.
export function createInput({ settings = {}, touch = null, hands = createRideHands(() => settings), rumble = createRumble(() => settings) } = {}) {
  const keys = {}, was = {}, now = {}, tapped = {};
  let pad = null, using = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys', finger = 0, fingerHit = false, keyed = false;
  const on = (t, f, o) => { addEventListener(t, f, o); return () => removeEventListener(t, f, o); };
  const off = [
    on('keydown', e => { if (!e.repeat) { keys[e.code] = 1; tapped[e.code] = 1; if (e.isTrusted) { using = 'keys'; keyed = true; } } if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); }),
    on('keyup', e => { keys[e.code] = 0; }),
    on('blur', () => { for (const k in keys) keys[k] = 0; }),
    on('pointerdown', e => {
      if (e.target.closest?.('#choose, #roll, #touch button')) return;
      if (e.pointerType === 'touch') using = 'touch';
      finger = 1; fingerHit = true;
    }),
    on('pointerup', () => { finger = 0; }), on('pointercancel', () => { finger = 0; }),
  ];
  const B = i => pad?.buttons[i]?.value ?? 0, k = (...codes) => codes.some(c => keys[c]) ? 1 : 0;
  const hit = i => now[i] && !was[i] ? 1 : 0, key = (...codes) => codes.some(c => tapped[c]) ? 1 : 0;
  const curve = hands.curve;
  const I = {
    mirror: false,                          // the picture is the wrong way round (Standing Water): left and right change places, so that right is still right on the screen
    press: 0, held: 0, alt: 0, stick: { x: 0, y: 0 }, look: { x: 0, y: 0 }, pause: 0, any: 0,
    get using() { return using; }, get pad() { return pad; }, keys: k,   // keys(...codes): is one of them down
   
    poll(playing = false) {                 // playing: the on-screen buttons are up, so a finger on the screen is not a press
      pad = [...(navigator.getGamepads?.() ?? [])].find(p => p?.connected && p.buttons.length > 9) ?? null;
      if (pad && using === 'keys' && !keyed) { using = 'pad'; touch?.padUsed(); }   // a controller plugged in is what the game's own words go by (readPad), till a key says otherwise
      for (let i = 0; i < 18; i++) { was[i] = now[i]; now[i] = B(i) > 0.5; }
      if (pad && (Object.keys(now).some(i => now[i]) || Math.hypot(pad.axes[0], pad.axes[1]) > 0.5)) { using = 'pad'; touch?.padUsed(); }
      const f = !playing && using === 'touch';
      I.press = hit(0) || key('Space', 'Enter', 'NumpadEnter') || (f && fingerHit) ? 1 : 0;
      I.held = now[0] || k('Space', 'Enter', 'NumpadEnter') || (f && finger) ? 1 : 0;
      I.alt = hit(3) || key('KeyF') ? 1 : 0;
      I.pause = hit(9) || key('Escape') ? 1 : 0;
      I.stick.x = curve(pad?.axes[0] ?? 0) || (B(15) > 0.5) - (B(14) > 0.5) || k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') || touch?.steer() || 0;
      I.stick.y = -curve(pad?.axes[1] ?? 0) || (B(12) > 0.5) - (B(13) > 0.5) || k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') || (touch?.pedal() ?? 0);
      I.look.x = curve(pad?.axes[2] ?? 0) || k('KeyL') - k('KeyJ'); I.look.y = curve(pad?.axes[3] ?? 0) || k('KeyK') - k('KeyI');
      if (I.mirror) { I.stick.x = -I.stick.x; I.look.x = -I.look.x; }
    },
    done() { for (const c in tapped) delete tapped[c]; fingerHit = false; },   // the end of the frame: presses are each read once
    // What a button is called on what is in the hands: k is 'go' (✕), 'alt' (△), 'flip' (□), 'hop' (◯)...
    word(what) {
      const W = { go: ['✕', 'Space', 'Tap'], alt: ['△', 'F', 'Grip'], flip: ['□', 'R', 'Kenflip'], hop: ['◯', 'Space', 'Hop'], stand: ['□', 'Shift', 'Pump'], pedal: ['✕', 'W', 'Stick up'], stick: ['Left stick', 'A D', 'Stick'], walk: ['Left stick', 'W A S D', 'Stick'],
        brakes: ['L2 and R2', 'C and X', 'Front and Rear'], rear: [settings.swapBrakes ? 'L2' : 'R2', 'X', 'Rear'], front: [settings.swapBrakes ? 'R2' : 'L2', 'C', 'Front'], back: ['Stick back', 'S', 'Stick down'], fwd: ['Stick forward', 'W', 'Stick up'], stall: ['R1', 'E', 'Stall'], up: ['R1', 'E', ''], down: ['L1', 'Q', ''], rings: ['D-pad up and down', '1 and 2', ''] }[what];
      return W[using === 'pad' ? 0 : using === 'touch' ? 2 : 1];
    },
    // Riding, as the game rides (ridehands.js, the one place it is read).
    ride(bike, dt) {
      if (hit(11) || key('KeyG')) bike.auto = true;                          // the gears back to automatic
      hands.crossed(was[0]);
      const p = pad && hands.pad(pad, bike, { hop: hit(1), shift: hit(5) - hit(4), shiftFront: hit(12) - hit(13), walk: +now[3] });
      const i = hands.ride(bike, dt, { held: k, touch, pad: p, tap: { hop: key('Space'), shift: key('KeyE') - key('KeyQ'), shiftFront: key('Digit2') - key('Digit1') } });
      if (p) I.look.y = p.lookY || k('KeyK') - k('KeyI');                    // (legs on the right stick: its up and down are the legs')
      if (I.mirror) i.steer = -i.steer;
      return i;
    },
    // The kendama, as activities.js hands it to kendama.js.
    dama: () => ({ x: I.stick.x, y: I.stick.y, toss: !!(now[0] || now[7] || k('Space')), flip: !!(now[2] || k('KeyR')), alt: !!(now[3] || k('KeyF')), inward: !!(now[4] || k('KeyQ')), stall: !!(now[5] || k('KeyE')), down: !!now[6] }),
    rumble(...a) { if (using === 'pad') rumble(pad, ...a); },
    dispose() { for (const f of off) f(); },
  };
  return I;
}
