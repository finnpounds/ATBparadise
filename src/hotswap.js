// Changing what you ride while you ride it (Finn, 2026-12-31: "maybe like be able to like hot switch between them somehow. Like there's a button that you press while you're like on one of them ... sort of like slows down
// time pretty slow, and you can like switch to the other mediums of transit"). D-pad right held (Tab held on the keys; Bag or Switch on a touch screen): time nearly stops and the wheel of R1 comes up (pickwheel.js) with the
// bike, your boards, your skis and, in the air, the paraglider. The right stick points, let go takes it. Tapped, the button is what it was. docs/getting-about.md.
//
// Here: when it opens, what it points at, how slow time goes, what is kept from the ride meanwhile, and what each thing can be got on over. main.js has what is yours and the getting on. No drawing, so check.mjs runs it.
import { slotAt } from './quickhands.js';
import { OFF, BOARDS } from './board.js';

export const TAP = 0.2, SLOW = 0.1, IN = 0.12, OUT = 0.3;      // s it is held before it opens; how fast time goes then; s it takes to slow, and to come back (guesses)
export const KEY = 15;                                          // d-pad right
const LET_GO = { pressed: false, touched: false, value: 0 }, DOWN = { pressed: true, touched: true, value: 1 };

export function createHotSwap() {
  let t = -1, pulse = false, mute = false, shut = false, rate = 1;      // t: s it has been down, -1 when it went down while nothing could open; mute: the right stick is nobody's till it is home again; shut: ◯ nobody's till it is up
  const S = {
    open: false, at: 0, sticky: false, get rate() { return rate; },
    // Every frame, in real time. i: { down, live, n: how many slots, x, y: where the stick or the mouse points (or null), cancel, sticky: it stays up when let go, till a slot is tapped }.
    // Gives 'open', 'take' (S.at is the one), 'cancel', 'tap' (the keys' tap; a controller's is given on through pad()), or null.
    frame(dt, i) {
      let out = null;
      if (!i.live) { if (S.open) { out = 'cancel'; S.open = S.sticky = false; mute = true; } t = i.down ? -1 : 0; }
      else if (S.open) {
        const k = i.x == null ? -1 : slotAt(i.n, i.x, i.y); if (k >= 0) S.at = k;
        if (i.cancel) { out = 'cancel'; shut = true; t = -1; } else if (!i.down && !S.sticky) { out = 'take'; t = 0; }
        if (out) { S.open = S.sticky = false; mute = true; }
      } else if (!i.down) { if (t > 0) { out = 'tap'; pulse = true; } t = 0; }
      else if (t >= 0 && (t += dt) >= TAP) { S.open = true; S.sticky = !!i.sticky; out = 'open'; t = -1; }
      rate = S.open ? Math.max(SLOW, rate - (1 - SLOW) * dt / IN) : Math.min(1, rate + (1 - SLOW) * dt / OUT);
      return out;
    },
    take() { S.open = S.sticky = false; t = -1; },             // a slot tapped on a touch screen
    step(by, n) { S.at = ((S.at + by) % n + n) % n; },
    // The controller as the ride may see it: the button itself never, but for one frame after a tap; the right stick and ◯ not while the wheel has them, nor till they are let go.
    pad(pad, live) {
      if (!pad) { pulse = false; return pad; }
      const far = Math.hypot(pad.axes[2] || 0, pad.axes[3] || 0) > 0.25, round = (pad.buttons[1]?.value ?? 0) > 0.5;
      if (!S.open) { if (!far) mute = false; if (!round) shut = false; }
      if (!live && !S.open && !mute && !shut && !pulse) return pad;
      const give = pulse; pulse = false;
      return { id: pad.id, mapping: pad.mapping, connected: true, index: pad.index, vibrationActuator: pad.vibrationActuator, axes: S.open || mute ? [pad.axes[0], pad.axes[1], 0, 0] : pad.axes,
        buttons: pad.buttons.map((b, i) => i === KEY ? give ? DOWN : live || S.open ? LET_GO : b : i === 1 && (S.open || shut) ? LET_GO : b) };
    },
  };
  return S;
}

// Where you will come down, near enough: { x, z } after falling from `up` m over the ground (flat from there on).
export function landing({ x, z, vx, vy, vz }, up) {
  const t = up > 0.1 ? (vy + Math.sqrt(Math.max(0, vy * vy + 19.62 * up))) / 9.81 : 0;
  return { x: x + vx * t, z: z + vz * t };
}
// Why a board can't be got on over this ground at this speed (m/s), or ''. hover: it floats (the board's tree).
export function boardStops(kind, surface, v, hover = false) {
  if (hover) return '';
  if (surface === 'water') return 'Water under you';
  if (surface === 'road' || BOARDS[kind].fat) return '';
  const off = OFF[surface] ?? OFF.grass;
  return off[3] < 5 ? 'Too soft for small wheels here' : v > off[3] - 0.5 ? 'Too fast for small wheels off the pavement' : '';
}
