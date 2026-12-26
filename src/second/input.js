// The controls of the story Second Best Day Ever (src/second/): controller, keys or fingers, read once a frame. Its small scenes ask for
// one press, a hold or the stick; riding and the kendama get the same inputs, with the same feel, as the game itself (main.js readPad).
// The Explore save's own controller settings are used, read only.
import { cruisePedal } from '../physics.js';

export function createInput({ settings = {}, touch = null } = {}) {
  const keys = {}, was = {}, now = {}, tapped = {};
  let pad = null, using = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys', finger = 0, fingerHit = false, cruise = false, crossAt = -1e9, keyLean = 0, legDownAt = 0, legUpWas = false, legHop = false;
  const on = (t, f, o) => { addEventListener(t, f, o); return () => removeEventListener(t, f, o); };
  const off = [
    on('keydown', e => { if (!e.repeat) { keys[e.code] = 1; tapped[e.code] = 1; if (e.isTrusted) using = 'keys'; } if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); }),
    on('keyup', e => { keys[e.code] = 0; }),
    on('blur', () => { for (const k in keys) keys[k] = 0; }),
    on('pointerdown', e => {
      if (e.target.closest?.('#choose, #touch button')) return;
      if (e.pointerType === 'touch') using = 'touch';
      finger = 1; fingerHit = true;
    }),
    on('pointerup', () => { finger = 0; }), on('pointercancel', () => { finger = 0; }),
  ];
  const B = i => pad?.buttons[i]?.value ?? 0, k = (...codes) => codes.some(c => keys[c]) ? 1 : 0;
  const hit = i => now[i] && !was[i] ? 1 : 0, key = (...codes) => codes.some(c => tapped[c]) ? 1 : 0;
  const dead = Math.max(0.02, Math.min(0.4, settings.stickDead ?? 0.12)), bend = Math.max(1, Math.min(3, settings.stickCurve ?? 1.6));
  const curve = v => Math.abs(v) < dead ? 0 : Math.sign(v) * ((Math.abs(v) - dead) / (1 - dead)) ** bend;
  const I = {
    mirror: false,                          // the picture is the wrong way round (Standing Water): left and right change places, so that right is still right on the screen
    press: 0, held: 0, stick: { x: 0, y: 0 }, look: { x: 0, y: 0 }, pause: 0, any: 0,
    get using() { return using; }, get pad() { return pad; },
    poll(playing = false) {                 // playing: the on-screen buttons are up, so a finger on the screen is not a press
      pad = [...(navigator.getGamepads?.() ?? [])].find(p => p?.connected && p.buttons.length > 9) ?? null;
      for (let i = 0; i < 18; i++) { was[i] = now[i]; now[i] = B(i) > 0.5; }
      if (pad && (Object.keys(now).some(i => now[i]) || Math.hypot(pad.axes[0], pad.axes[1]) > 0.5)) { using = 'pad'; touch?.padUsed(); }
      const f = !playing && using === 'touch';
      I.press = hit(0) || key('Space', 'Enter', 'NumpadEnter') || (f && fingerHit) ? 1 : 0;
      I.held = now[0] || k('Space', 'Enter', 'NumpadEnter') || (f && finger) ? 1 : 0;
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
        brakes: ['L2 and R2', 'C and X', 'Front and Rear'], rear: ['R2', 'X', 'Rear'], back: ['Stick back', 'S', 'Stick down'], fwd: ['Stick forward', 'W', 'Stick up'], stall: ['R1', 'E', 'Stall'], up: ['R1', 'E', ''], down: ['L1', 'Q', ''] }[what];
      return W[using === 'pad' ? 0 : using === 'touch' ? 2 : 1];
    },
    // Riding, as the game rides (main.js).
    ride(bike, dt) {
      const swap = settings.swapBrakes, front = B(swap ? 7 : 6), rear = B(swap ? 6 : 7), cross = hit(0), t = performance.now();
      const sx = pad?.axes[0] ?? 0, sy = pad?.axes[1] ?? 0, big = Math.max(Math.abs(sx), Math.abs(sy)), out = big > 0.05 ? Math.hypot(sx, sy) / big : 1;
      const ax = Math.max(-1, Math.min(1, sx * out)), ay = Math.max(-1, Math.min(1, sy * out));
      if (cross) { if (cruise) { cruise = false; crossAt = -1e9; } else if (settings.easyPedal !== false && t - crossAt < 300) cruise = true; else crossAt = t; }
      if (cruise && (bike.fakie || front > 0.04 || rear > 0.04 || now[3])) cruise = false;
      const side = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft');
      const quick = Math.abs(side) > Math.abs(keyLean) && Math.sign(side) !== -Math.sign(keyLean) ? 4 : 8;   // a held key eases the bars over in a quarter of a second, and let go it is twice as quick back (main.js keySteer)
      keyLean += Math.max(-quick * dt, Math.min(quick * dt, side - keyLean));
      if (hit(11) || key('KeyG')) bike.auto = true;                          // the gears back to automatic
      // Legs on the right stick, for who has it set so: down is the legs pushed, up from down within 0.22 s a hop.
      let legStand = 0, legPress = 0;
      if (settings.legStick && pad && (!bike.grounded || Math.hypot(bike.vx, bike.vz) > 1.5)) {
        const ly = pad.axes[3] || 0, up = ly < -0.45;
        if (ly > 0.45) { legStand = 1; legDownAt = t; }
        if (up && !legUpWas && t - legDownAt < 220) { legPress = 1; legHop = true; }
        if (!up) legHop = false;
        legUpWas = up; I.look.y = 0;
      } else { legUpWas = legHop = false; legDownAt = 0; }
      const brakes = touch?.brakes?.() ?? { front: 0, rear: 0 }, hopKey = key('Space');
      if (!cruise) bike.cruise = undefined;
      return {
        pedal: Math.max(k('KeyW', 'ArrowUp'), B(0), Math.min(1, Math.max(0, (-ay - 0.15) / 0.8)), touch?.pedal() ?? 0, cruise ? cruisePedal(bike, dt) : 0),
        brake: k('KeyS', 'ArrowDown'), front: Math.max(k('KeyC'), front, brakes.front), rear: Math.max(k('KeyX'), rear, brakes.rear),
        steer: (keyLean || touch?.steer() || curve(ax)) * (I.mirror ? -1 : 1), lean: k('KeyZ') || curve(ay), back: Math.max(0, (ay - 0.4) / 0.6),
        stand: k('ShiftLeft', 'ShiftRight') || +now[2] || legStand, hop: hopKey || hit(1) || legPress, hopHeld: k('Space') || +now[1] || +legHop, walk: k('KeyF') || +now[3],
        shift: key('KeyE') - key('KeyQ') || hit(5) - hit(4), shiftFront: key('Digit2') - key('Digit1') || hit(12) - hit(13), over: k('KeyW', 'ArrowUp') && !k('KeyZ'),
      };
    },
    // The kendama, as activities.js hands it to kendama.js.
    dama: () => ({ x: I.stick.x, y: I.stick.y, toss: !!(now[0] || now[7] || k('Space')), flip: !!(now[2] || k('KeyR')), alt: !!(now[3] || k('KeyF')), inward: !!(now[4] || k('KeyQ')), stall: !!(now[5] || k('KeyE')), down: !!now[6] }),
    rumble(strong, weak, ms) { if (settings.rumble !== false && using === 'pad') try { pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch { /* a pad with no motors */ } },
    dispose() { for (const f of off) f(); },
  };
  return I;
}
