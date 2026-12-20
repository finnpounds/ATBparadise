// Touch and phone play (2026-12-19, from the list of next adds: "On-screen controls, so people without a controller can try
// it"). Shown from the first touch on the screen, hidden again by a key on a real keyboard. A thumb stick on the left steers
// (and pushed up pedals, pulled down brakes); buttons on the right are the keyboard's keys, sent as key presses, so every
// screen that reads the keys (riding, on foot, the start cards, the games) works the same: Hop is Space, Pump is Shift, and so
// on. The stick also sets W A S D past a third of the way, for walking and aiming. main.js reads steer() for a smooth steer.
const STYLE = `
  #touch { position: fixed; inset: 0; z-index: 40; pointer-events: none; display: none; user-select: none; -webkit-user-select: none; }
  #touch.on { display: block; }
  #touch .stick { position: absolute; left: 18px; bottom: 18px; width: 150px; height: 150px; border-radius: 50%; background: rgba(255,255,255,.12);
    border: 2px solid rgba(255,255,255,.35); pointer-events: auto; touch-action: none; }
  #touch .knob { position: absolute; left: 50%; top: 50%; width: 62px; height: 62px; margin: -31px 0 0 -31px; border-radius: 50%; background: rgba(255,255,255,.45); }
  #touch .pad { position: absolute; right: 14px; bottom: 14px; display: grid; grid-template-columns: repeat(3, 64px); gap: 8px; pointer-events: auto; }
  #touch .top { position: absolute; left: 50%; top: 8px; transform: translateX(-50%); display: flex; gap: 6px; pointer-events: auto; }
  #touch button { height: 64px; border-radius: 14px; border: 2px solid rgba(255,255,255,.4); background: rgba(20,20,22,.55); color: #fff;
    font: 700 13px system-ui, sans-serif; touch-action: none; padding: 0; }
  #touch .top button { height: 40px; padding: 0 12px; border-radius: 10px; font-size: 12px; }
  #touch button.held { background: rgba(250,204,21,.7); color: #111; }
  body:has(#settings:not([hidden])) #touch .top button:not(:last-child) { visibility: hidden; }   /* they lay over the pause card's title; Menu stays, to close it */
  body:has(#settings:not([hidden])) #touch :is(.stick, .pad) { display: none; }   /* the pause and settings cards are tapped themselves: the stick and buttons lay over them */
  body.touching { touch-action: none; }   /* a finger dragged over the view looks round on foot (activities.js); lists still scroll, being scrollers of their own */
  body.touching #offpanel { top: 56px !important; }   /* the line for what is going on off the bike, under the top row */
  body.touching.in-game #goal { display: none !important; }   /* in a game off the bike that line, two or three rows deep, lies where the objective was */
  body[data-pad]:not([data-pad="foot"]) #touch .top button:not(:last-child) { visibility: hidden; }   /* a game off the bike: Menu (Esc) is the way out, the rest do nothing there */
  #touch .pad button.out { visibility: hidden; }
  body.in-workshop #touch.on { display: none; }   /* the parts screen is tapped itself, and Ride it closes it: the buttons lay over its numbers */
  body:has(#bigmap:not([hidden])) #touch :is(.stick, .pad) { display: none; }   /* the map is tapped and dragged; Map, along the top, closes it */
  body.touching #help, body.padTouch #help { display: none; }   /* a controller on a phone or tablet: no keyboard help */
  body.touching #minimap { top: 56px; bottom: auto; width: 120px; height: 120px; }
  body.touching #hud, body.touching #info { left: 190px; }
  body.touching #legs, body.touching #power, body.touching #shift { left: 190px; }
  body.touching #credit { bottom: auto; top: 182px; right: 10px; font-size: 9px; }
  body.touching #prompt { bottom: auto; top: 60px; }
  body.touching #goal { top: 104px; font-size: 13px; }
  body.touching #toast { top: 146px; }
  /* A phone on its side is under 480 px tall: the button grid reaches up under the minimap, where the map credit was (it
     has to stay readable), and the yellow card ran under the grid's left column. */
  @media (max-height: 480px) {
    body.touching #credit { top: 6px; left: 8px; right: auto; max-width: 190px; text-align: left; }
    body.touching #found { top: 140px; max-width: calc(100vw - 480px); padding: 9px 16px 11px; }
    body.touching #found b { font-size: 19px; }
    body.touching #found span { font-size: 13px; }
  }
  @media (max-width: 700px) { #touch .pad { grid-template-columns: repeat(3, 54px); } #touch button { height: 54px; } #touch .stick { width: 124px; height: 124px; } }`;
// [label, key code, key] for the buttons, in rows of three, bottom right; and along the top.
const PAD = [['Gear −', 'KeyQ', 'q'], ['Gear +', 'KeyE', 'e'], ['Act', 'Enter', 'Enter'], ['Front', 'KeyC', 'c'], ['Rear', 'KeyX', 'x'], ['Lean', 'KeyZ', 'z'],
  ['Walk', 'KeyF', 'f'], ['Pump', 'ShiftLeft', 'Shift'], ['Hop', 'Space', ' ']];
// In a game off the bike the grid is that game's own buttons (main.js calls layout() with the game's name): the same nine
// places, each sent as the key the game reads, or left out. Sip and Drag are V and N, which no button had.
const SIP = ['Sip', 'KeyV', 'v'], DRAG = ['Drag', 'KeyN', 'n'];
const GAMES = {
  foot: [SIP, DRAG, ['Bite', 'KeyY', 'y'], ['Sit', 'KeyC', 'c'], ['Can', 'KeyX', 'x'], null, ['Use', 'KeyF', 'f'], ['Run', 'ShiftLeft', 'Shift'], ['Hop', 'Space', ' ']],   // walking about: the top row stays
  disc: [['Tilt ◀', 'KeyQ', 'q'], ['Tilt ▶', 'KeyE', 'e'], null, ['Fore / back', 'KeyR', 'r'], ['Disc', 'KeyF', 'f'], null, SIP, DRAG, ['Throw', 'Space', ' ']],
  golf: [['Fine', 'KeyQ', 'q'], ['Look', 'KeyF', 'f'], ['Guide', 'KeyR', 'r'], ['Behind', 'KeyC', 'c'], null, null, SIP, DRAG, ['Hit', 'Space', ' ']],
  kendama: [null, null, null, ['Grip', 'KeyF', 'f'], ['Kenflip', 'KeyR', 'r'], null, null, null, ['Toss', 'Space', ' ']],
  shoot: [null, null, null, ['Change', 'KeyF', 'f'], null, null, SIP, DRAG, ['Fire', 'Space', ' ']],
  dominoes: [null, null, null, null, null, null, SIP, DRAG, ['Lay', 'Space', ' ']],
  work: [null, null, null, null, null, null, null, null, ['Work', 'Space', ' ']],
  break: [null, null, null, null, null, null, null, ['Another', 'KeyF', 'f'], ['Sip', 'Space', ' ']],
  camp: [null, null, null, null, null, null, ['Beer', 'KeyR', 'r'], ['Wait', 'KeyF', 'f'], ['Sleep', 'Space', ' ']],
};
const TOP = [['Map', 'KeyM', 'm'], ['Parts', 'KeyI', 'i'], ['Off bike', 'KeyH', 'h'], ['Bag', 'Tab', 'Tab'], ['Unstick', 'KeyR', 'r'], ['Menu', 'Escape', 'Escape']];

export function createTouch() {
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);
  const root = document.createElement('div');
  root.id = 'touch';
  root.innerHTML = `<div class="top">${TOP.map(([l, c, k]) => `<button data-code="${c}" data-key="${k}">${l}</button>`).join('')}</div>
    <div class="stick"><div class="knob"></div></div>
    <div class="pad">${PAD.map(([l, c, k]) => `<button data-code="${c}" data-key="${k}">${l}</button>`).join('')}</div>`;
  document.body.append(root);
  const send = (type, code, key) => dispatchEvent(new KeyboardEvent(type, { code, key, bubbles: true }));
  for (const b of root.querySelectorAll('button')) {
    const up = e => { e.preventDefault(); if (!b.classList.contains('held')) return; b.classList.remove('held'); send('keyup', b.dataset.code, b.dataset.key); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture?.(e.pointerId); } catch {}   /* refused while the mouse is locked to the view (the range) */
      b.classList.add('held'); send('keydown', b.dataset.code, b.dataset.key); });
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
  }
  // The stick: x and y from -1 to 1 (y up positive), and W A S D held past a third of the way.
  const stick = root.querySelector('.stick'), knob = root.querySelector('.knob'), at = { x: 0, y: 0 }, down = {};
  let finger = null;
  const keysFor = () => {
    for (const [code, key, on] of [['KeyW', 'w', at.y > 0.33], ['KeyS', 's', at.y < -0.45], ['KeyA', 'a', at.x < -0.33], ['KeyD', 'd', at.x > 0.33]]) {
      if (on !== !!down[code]) { down[code] = on; send(on ? 'keydown' : 'keyup', code, key); }
    }
  };
  const move = e => {
    const r = stick.getBoundingClientRect(), R = r.width / 2;
    let x = (e.clientX - r.left - R) / R, y = -(e.clientY - r.top - R) / R;
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    at.x = x; at.y = y;
    knob.style.transform = `translate(${x * R * 0.6}px, ${-y * R * 0.6}px)`;
    keysFor();
  };
  stick.addEventListener('pointerdown', e => { e.preventDefault(); finger = e.pointerId; try { stick.setPointerCapture?.(e.pointerId); } catch {} move(e); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === finger) move(e); });
  const let_go = e => { if (e.pointerId !== finger) return; finger = null; at.x = at.y = 0; knob.style.transform = ''; keysFor(); };
  stick.addEventListener('pointerup', let_go); stick.addEventListener('pointercancel', let_go);
  // Shown from the first touch; a key on a real keyboard (not one of ours: those are not trusted) hides it.
  const show = on => { root.classList.toggle('on', on); document.body.classList.toggle('touching', on); };
  addEventListener('touchstart', () => show(true), { passive: true });
  addEventListener('keydown', e => { if (e.isTrusted) show(false); });
  // A controller does the same (Finn, 2026-12-20: a DualShock on a phone or an iPad "would really fix the UI problem"): iOS and
  // iPadOS Safari read a Bluetooth DualShock 4 or DualSense through the Gamepad API, and it says so on the first button press.
  let padSeen = false;
  const pad = () => { padSeen = true; show(false); if (navigator.maxTouchPoints > 0) document.body.classList.add('padTouch'); };
  addEventListener('gamepadconnected', pad);
  if (/[?&]touch\b/.test(location.search)) show(true);
  // The grid's buttons for a game off the bike (GAMES), or the riding ones again. A button held as it changes is let go first.
  const pads = [...root.querySelectorAll('.pad button')];
  let laid = null;
  const layout = name => {
    const to = GAMES[name] ? name : null;
    if (to === laid) return;
    laid = to;
    if (to) document.body.dataset.pad = to; else delete document.body.dataset.pad;
    pads.forEach((b, i) => {
      if (b.classList.contains('held')) { b.classList.remove('held'); send('keyup', b.dataset.code, b.dataset.key); }
      const [l, c, k] = (to ? GAMES[to][i] : PAD[i]) ?? [];
      b.classList.toggle('out', !l);
      if (l) { b.textContent = l; b.dataset.code = c; b.dataset.key = k; }
    });
  };
  return {
    layout,
    get active() { return root.classList.contains('on'); },
    padUsed() { if (!padSeen || root.classList.contains('on')) pad(); },   // main.js: a controller button pressed
    // A smooth steer from the stick, or null when it isn't being used (the keys' steer then stands).
    steer: () => finger != null && Math.abs(at.x) > 0.08 ? Math.sign(at.x) * ((Math.abs(at.x) - 0.08) / 0.92) ** 1.4 : null,
    pedal: () => finger != null ? Math.max(0, Math.min(1, (at.y - 0.15) / 0.5)) : null,
  };
}
