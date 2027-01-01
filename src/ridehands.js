// What your hands and legs ask of the bike, read off the keys, the controller and the glass, for every bike a player rides: Explore's (main.js) and the stories'
// (second/input.js). One place, so that a change to how the bike is steered or pedalled is the same in all of them (riding.js says why). What a button does besides
// riding (menus, the action button, walking about) is not here. No rendering.
import { barsFree, cruisePedal } from './physics.js';

const APPLE = typeof navigator !== 'undefined' && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && typeof document !== 'undefined' && 'ontouchend' in document;

// Rumble, kept gentle on the controller's link: one effect at a time and no closer than 0.12 s apart (the slide and the
// trail's chatter used to ask up to 14 a second), a faint buzz dropped on Apple's browsers (each effect there starts
// a haptics player over the wire), and given up for the visit if the pad refuses three in a row.
export function createRumble(settings) {
  let until = 0, fails = 0;
  return (pad, strong, weak, ms, brief = false) => {
    const act = pad?.vibrationActuator, now = performance.now();
    if (settings().rumble === false || !act?.playEffect || fails >= 3 || now < until) return;
    if (APPLE && Math.max(strong, weak) < 0.3) return;
    until = now + (brief && !APPLE ? ms : Math.max(120, ms));   // brief (a shift's tick): over at once, so a landing or a rock just after it is still felt
    try {
      act.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })
        ?.then?.(r => { if (r !== 'preempted') fails = 0; }, () => { fails++; });
    } catch { fails++; }
  };
}

const SPRINT_TAP = 300;                        // ms, press to press, as easy pedalling's

export function createRideHands(settings) {
  let keySteered = 0, crossAt = 0, crossWas = false, crossKept = false;   // easy pedalling: when Cross was last tapped
  let standWas = false, standAt = 0;                                      // the sprint: when standing up was last pressed
  let legDownAt = 0, legUpWas = false, legHop = false;                    // legs on the right stick: when it was last down, and a hop flicked from there
  const H = {
    cruise: false,                             // easy pedalling is on
    letGo() { crossWas = false; crossAt = 0; H.cruise = false; legUpWas = legHop = false; },
    crossed(down) { crossWas = down; },        // Cross pressed for something else: not a tap of the pedals

    // Dead middle, gentle near it: both are settings (Stick dead zone, Stick response; 12% and 1.6 as they came).
    curve(v) {
      const dead = Math.max(0.02, Math.min(0.4, settings().stickDead ?? 0.12)), bend = Math.max(1, Math.min(3, settings().stickCurve ?? 1.6));
      return Math.abs(v) < dead ? 0 : Math.sign(v) * ((Math.abs(v) - dead) / (1 - dead)) ** bend;
    },
    // A held key turns the bars over in a quarter of a second, and back twice as quick, as a thumb does a stick.
    keySteer(want, dt) {
      const rate = Math.abs(want) > Math.abs(keySteered) && Math.sign(want) !== -Math.sign(keySteered) ? 4 : 8;
      keySteered += Math.max(-rate * dt, Math.min(rate * dt, want - keySteered));
      return keySteered;
    },

    // The controller. hop, shift, shiftFront: presses this frame; walk: a foot down or walking. busy: a screen is open. off: off the bike, or at a job.
    pad(pad, bike, { hop = 0, shift = 0, shiftFront = 0, walk = 0, busy = false, off = false } = {}) {
      const B = i => pad.buttons[i]?.value ?? 0, S = settings(), curve = H.curve;
      // Left stick: forward pedals, back leans back (wheelie) or, stopped, backs the bike up. A stick
      // moves in a circle, so pushed diagonally it reads only 0.7 each way: stretch that out to a square,
      // so steering hard does not let off the pedals. How far forward is how hard the legs push (Finn, 2026-12-20: "pushing the
      // stick forward should modulate how much power is applied"): none in the first 15%, all of it at the rim. Cross held is full power.
      const rx = pad.axes[0] || 0, ry = pad.axes[1] || 0, big = Math.max(Math.abs(rx), Math.abs(ry));
      const stretch = big > 0.05 ? Math.hypot(rx, ry) / big : 1, ax = Math.max(-1, Math.min(1, rx * stretch)), ay = Math.max(-1, Math.min(1, ry * stretch));
      // Settings: swapped brake levers (front on the right, as bikes are set up outside North America), and easy pedalling:
      // Cross tapped twice within 0.3 s keeps the pedals turning until a brake is touched at all (or a walk), or Cross is
      // pressed once more (Finn, 2026-12-21: "pressing X again cancels it"): held, that press pedals as Cross always does, and
      // let go, the legs stop. Landing a 180 ends it too (Finn, 2026-12-22): the legs do nothing rolling backwards, and must not
      // start again by themselves, driving the bike back the way it came, once it stops or swings round.
      const front = B(S.swapBrakes ? 7 : 6), rear = B(S.swapBrakes ? 6 : 7), cross = B(0) > 0.5;
      if (cross && !crossWas) {
        const t = performance.now();
        if (H.cruise) { H.cruise = false; crossAt = 0; }
        else if (S.easyPedal !== false && !busy && t - crossAt < 300) H.cruise = true;
        else crossAt = t;
      }
      crossWas = cross;
      if (!cross || off) crossKept = cross;                     // still held from a job's last stroke or a card: not the pedals till it is let go
      if (H.cruise && (bike.fakie || S.easyPedal === false || front > 0.04 || rear > 0.04 || walk && !barsFree(bike) || busy)) H.cruise = false;
      // Legs on the right stick (a setting, off by default): while the bike is rolling or in the air, the stick down is the legs
      // pushed (Square held), let up is the legs sucked up (Square let go), and flicked from down to up within 0.22 s it is a hop
      // (Circle pressed, and held for as long as the stick stays up). Left and right still swing the camera; its tilt waits
      // until the bike is stopped. It only feeds the inputs the buttons feed, so every move works from either.
      let legStand = 0, legPress = 0, legs = false;
      if (S.legStick && !busy && !bike.walking && (!bike.grounded || Math.hypot(bike.vx, bike.vz) > 1.5)) {
        const ly = pad.axes[3] || 0, t = performance.now(), upNow = ly < -0.45;
        legs = true;
        if (ly > 0.45) { legStand = 1; legDownAt = t; }
        if (upNow && !legUpWas && t - legDownAt < 220) { legPress = 1; legHop = true; }
        if (!upNow) legHop = false;
        legUpWas = upNow;
      } else { legUpWas = legHop = false; legDownAt = 0; }
      return { cruise: H.cruise, pedal: Math.max(crossKept ? 0 : B(0), Math.min(1, (-ay - 0.15) / 0.8)), back: Math.max(0, (ay - 0.4) / 0.6), front, rear, steer: curve(ax), lean: curve(ay),
        hop: hop || legPress ? 1 : 0, hopHeld: B(1) > 0.5 || legHop ? 1 : 0, stand: B(2) > 0.5 || legStand ? 1 : 0, walk, shift, shiftFront, shiftHeld: Math.sign(B(5) - B(4)),   // held on, a friction lever keeps going (physics.js byFeel)
        lookX: curve(pad.axes[2] || 0), lookY: legs ? 0 : curve(pad.axes[3] || 0) };
    },

    // All of it together: what physics.js is given. held(...codes): 1 with any of those keys down; tap: what was pressed since the last frame; touch: the glass
    // (touch.js); pad: what pad() above gave, or null.
    ride(bike, dt, { held, tap = {}, touch = null, pad = null }) {
      const glass = touch?.brakes?.() ?? { front: 0, rear: 0 };
      const i = {
        pedal: held('KeyW', 'ArrowUp'),
        brake: held('KeyS', 'ArrowDown'),
        steer: H.keySteer(held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'), dt),
        front: Math.max(held('KeyC'), glass.front), rear: Math.max(held('KeyX'), glass.rear),          // each brake on its own; X pulled hard is the skid
        stand: held('ShiftLeft', 'ShiftRight'), lean: held('KeyZ'), walk: held('KeyF'), hopHeld: held('Space'), shiftHeld: held('KeyE') - held('KeyQ'), ...tap,
        over: held('KeyW', 'ArrowUp') && !held('KeyZ'),                   // in the air, the hop held: a front flip (physics.js)
      };
      if (touch?.steer() != null) i.steer = touch.steer();            // the on-screen stick steers smoothly, not as a key
      if (touch?.pedal() != null) i.pedal = Math.max(i.pedal, touch.pedal());
      if (pad) {                                          // whichever of keyboard and controller asks for more wins
        for (const k of ['pedal', 'front', 'rear', 'stand', 'walk']) i[k] = Math.max(i[k], pad[k]);
        if (pad.cruise) i.pedal = Math.max(i.pedal, cruisePedal(bike, dt));   // easy pedalling holds an easy pace (physics.js)
        else bike.cruise = undefined;
        i.back = pad.back;
        for (const k of ['steer', 'lean', 'hop', 'hopHeld', 'shift', 'shiftFront', 'shiftHeld', 'drag']) i[k] = i[k] || pad[k];
      }
      // Standing up pressed twice within SPRINT_TAP: a sprint, for whoever has it (bikemagic.js). The first press stands and pumps the moment it is
      // made, as ever, and so does the second: nothing waits to see whether another one comes.
      const t = performance.now(), down = i.stand > 0.5;
      if (down && !standWas) { i.sprint = t - standAt < SPRINT_TAP ? 1 : 0; standAt = i.sprint ? 0 : t; }
      standWas = down;
      return i;
    },
  };
  return H;
}
