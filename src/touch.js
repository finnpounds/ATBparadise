// Touch and phone play (2026-12-19, from the list of next adds: "On-screen controls, so people without a controller can try
// it"). Shown from the first touch on the screen, hidden again by a key on a real keyboard. A thumb stick on the left steers
// (and pushed up pedals, pulled down brakes); riding, two strips are the brake levers (how high the finger, how hard the pull) and
// Pump slid up is a hop (Finn picked these, 2026-12-21); the other buttons, and the grid in a game off the bike, are the keyboard's keys, sent as key presses, so every
// screen that reads the keys (riding, on foot, the start cards, the games) works the same: Hop is Space, Pump is Shift, and so
// on. The stick also sets W A S D past a third of the way, for walking and aiming. main.js reads steer() for a smooth steer.
import { BARE } from './maps.js';      // Story mode, where the parts and the bag are one screen
const STYLE = `
  #touch { position: fixed; inset: 0; z-index: 40; pointer-events: none; display: none; user-select: none; -webkit-user-select: none; }
  #touch.on { display: block; }
  #touch .stick { position: absolute; left: 18px; bottom: 18px; width: 150px; height: 150px; border-radius: 50%; background: rgba(255,255,255,.12);
    border: 2px solid rgba(255,255,255,.35); pointer-events: auto; touch-action: none; }
  #touch .knob { position: absolute; left: 50%; top: 50%; width: 62px; height: 62px; margin: -31px 0 0 -31px; border-radius: 50%; background: rgba(255,255,255,.45); }
  #touch .pad { position: absolute; right: 14px; bottom: 14px; display: grid; grid-template-columns: repeat(3, 64px); gap: 8px; pointer-events: auto; }
  /* Riding: two brake strips (how high the finger is, is how hard the lever is pulled), Pump (slid up: a hop), and the rest. */
  #touch .ride { position: absolute; right: 14px; bottom: 14px; display: grid; grid-template-columns: repeat(4, 64px); grid-template-rows: repeat(6, 28px); gap: 8px; pointer-events: auto; }
  body[data-pad] #touch .ride, body:not([data-pad]) #touch .pad { display: none; }
  #touch .ride button { height: auto; }
  #touch .strip { position: relative; grid-row: 1 / 7; border-radius: 14px; border: 2px solid rgba(255,255,255,.4); background: rgba(20,20,22,.55); color: #fff;
    font: 700 13px system-ui, sans-serif; touch-action: none; overflow: hidden; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 8px; box-sizing: border-box; }
  #touch .strip i { position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--pull, 0) * 100%); background: rgba(250,204,21,.7); }
  #touch .strip span { position: relative; }
  #touch .top { position: absolute; left: 50%; top: 8px; transform: translateX(-50%); display: flex; gap: 6px; pointer-events: auto; }
  #touch button { height: 64px; border-radius: 14px; border: 2px solid rgba(255,255,255,.4); background: rgba(20,20,22,.55); color: #fff;
    font: 700 13px system-ui, sans-serif; touch-action: none; padding: 0; }
  #touch .top button { height: 40px; padding: 0 12px; border-radius: 10px; font-size: 12px; }
  #touch button.held { background: rgba(250,204,21,.7); color: #111; }
  body:has(#settings:not([hidden])) #touch .top button:not(:last-child) { visibility: hidden; }   /* they lay over the pause card's title; Menu stays, to close it */
  body:has(#settings:not([hidden])) #touch :is(.stick, .pad, .ride) { display: none; }   /* the pause and settings cards are tapped themselves: the stick and buttons lay over them */
  body.touching { touch-action: none; }   /* a finger dragged over the view looks round on foot (activities.js); lists still scroll, being scrollers of their own */
  body.touching #offpanel { top: 56px !important; }   /* the line for what is going on off the bike, under the top row */
  body.touching.in-game #goal { display: none !important; }   /* in a game off the bike that line, two or three rows deep, lies where the objective was */
  body[data-pad]:not([data-pad="foot"], [data-pad="little"], [data-pad="seat"], [data-pad="glide"], [data-pad="horse"], [data-pad="motor"], [data-pad="ski"], [data-pad="skate"], [data-pad="aim"]) #touch .top button:not(:last-child) { visibility: hidden; }   /* a game off the bike: Menu (Esc) is the way out, the rest do nothing there */
  #touch .pad button.out { visibility: hidden; }
  body[data-pad] #touch .top button[data-code="KeyB"] { display: none; }   /* Story mode's Parts: on the bike only */
  body:not(.can-aim) #touch .top button[data-code="KeyG"] { display: none; }   /* on a mount, with something to shoot (mounted.js) */
  body.in-workshop #touch.on { display: none; }   /* the parts screen is tapped itself, and Ride it closes it: the buttons lay over its numbers */
  body:has(#bigmap:not([hidden])) #touch :is(.stick, .pad, .ride) { display: none; }   /* the map is tapped and dragged; Map, along the top, closes it */
  body.touching #minimap { top: 56px; bottom: auto; width: 120px; height: 120px; }
  body.touching #hud, body.touching #info { left: 190px; }
  body.touching #legs, body.touching #power, body.touching #shift { left: 190px; }
  body.touching #prompt { bottom: auto; top: max(60px, var(--cards, 0px) + 7px); }
  body.touching #goal { top: 104px; font-size: 13px; }
  body.touching #toast { top: max(146px, var(--cards, 0px) + 50px); bottom: auto; }
  body.touching #found { top: 54px; max-width: min(480px, (100vw - 300px) / var(--card, 1)); }   /* right under the top row, clear of the minimap; the prompt goes under it */
  body.touching.in-game #found { top: 140px; }
  /* A phone on its side is under 480 px tall: a game's buttons, from 293 px off the right, reach up beside the card, which is lower there. */
  @media (max-height: 480px) { body.touching #shift { left: 18px; bottom: 178px; width: 112px; } }   /* over the stick: beside it, it lay by the bike */
  @media (max-height: 480px) { body.touching.in-game #found { max-width: max(200px, calc((100vw - 596px) / var(--card, 1))); } }
  @media (max-width: 700px) { #touch .pad { grid-template-columns: repeat(3, 54px); } #touch .ride { grid-template-columns: repeat(4, 54px); grid-template-rows: repeat(6, 23px); } #touch button { height: 54px; } #touch .stick { width: 124px; height: 124px; } }
  /* A phone held upright (Finn, 2026-12-25): the stick and the buttons side by side along the bottom, words over them, and along the top the map at the right with everything else beside it. */
  @media (max-width: 600px) and (orientation: portrait) {
    #touch .pad { right: 8px; grid-template-columns: repeat(3, minmax(0, 56px)); gap: 6px; }
    #touch .ride { right: 8px; grid-template-columns: repeat(4, minmax(0, 52px)); grid-template-rows: repeat(6, 25px); gap: 6px; }
    #touch .pad, #touch .ride { width: calc(100vw - 154px); max-width: 226px; justify-content: end; }
    #touch .stick { left: 10px; bottom: 26px; }
    #touch .top { left: 8px; right: 8px; transform: none; gap: 5px; justify-content: flex-end; }
    #touch .top button { flex: 1 1 auto; max-width: 80px; padding: 0 2px; font-size: 11.5px; white-space: nowrap; }
    body.touching #minimap { top: 56px; }
    body.touching :is(#goal, #found) { top: 56px; }
    body.touching #found, body.touching.in-game #found { max-width: calc((100vw - 146px) / var(--card, 1)); }
    body.touching.in-game #found { top: 180px; }
    body.touching :is(#hud, #info) { display: none; }   /* the speed is under the little map */
    body.touching :is(#legs, #power, #shift) { left: 14px; }
    body.touching #legs { width: 116px; bottom: 164px; } body.touching #power { width: 116px; bottom: 175px; } body.touching #shift { width: 116px; bottom: 189px; }
    body.touching #prompt { top: max(186px, var(--cards, 0px) + 7px); }
    body.touching #toast { top: max(230px, var(--cards, 0px) + 50px); }
    body.touching.in-game #toast { top: max(256px, var(--cards, 0px) + 50px); }
    body.touching #dare { top: max(230px, var(--cards, 0px) + 50px); }
    body.touching #trailsign { top: max(230px, var(--cards, 0px) + 8px); }
    body.touching #subtitle { bottom: max(212px, var(--low, 0px) + 10px); }
    body.touching #offhelp { bottom: 216px !important; } body.touching.on-foot #offhelp { bottom: 252px !important; }
    body.touching .lowcue { bottom: 212px !important; }
    body.touching #offpanel { top: 56px !important; }
    body.touching #offpower { bottom: 195px !important; }
    body.touching #startcard { top: calc((100vh - 142px) / 2) !important; max-height: calc(100vh - 256px) !important; }   /* between the top row and the thumbs */
    body.touching #photoTitle { top: 56px; } body.touching #photoBar { bottom: 200px; font-size: 12px; }
    body.touching #sipmeter { bottom: 230px !important; right: 14px !important; }
  }`;
// [label, key code, key] for the buttons, in rows of three, bottom right; and along the top.
const PAD = [['Gear −', 'KeyQ', 'q'], ['Gear +', 'KeyE', 'e'], ['Act', 'Enter', 'Enter'], ['Front', 'KeyC', 'c'], ['Rear', 'KeyX', 'x'], ['Lean', 'KeyZ', 'z'],
  ['Walk', 'KeyF', 'f'], ['Pump', 'ShiftLeft', 'Shift'], ['Hop', 'Space', ' ']];
// In a game off the bike the grid is that game's own buttons (main.js calls layout() with the game's name): the same nine
// places, each sent as the key the game reads, or left out. Sip and Drag are V and N, which no button had.
const SIP = ['Sip', 'KeyV', 'v'], DRAG = ['Drag', 'KeyN', 'n'];
const GAMES = {
  foot: [SIP, DRAG, ['Bite', 'KeyY', 'y'], ['Sit', 'KeyC', 'c'], ['Swap', 'KeyX', 'x'], ['Act', 'Enter', 'Enter'], ['Use', 'KeyF', 'f'], ['Run', 'ShiftLeft', 'Shift'], ['Hop', 'Space', ' ']],   // walking about: the top row stays
  glide: [SIP, DRAG, ['Bite', 'KeyY', 'y'], null, null, null, null, null, ['Fold / open', 'Space', ' ']],   // under the hang glider, or falling with it folded
  heli: [SIP, DRAG, ['Bite', 'KeyY', 'y'], null, null, ['Act', 'Enter', 'Enter'], ['Seeds', 'KeyF', 'f'], ['Down', 'ShiftLeft', 'Shift'], ['Up', 'Space', ' ']],   // at the helicopter's stick; Seeds is held
  para: [SIP, DRAG, null, null, ['Use', 'KeyF', 'f'], ['Roll', 'Space', ' '], null, ['On foot', 'KeyE', 'e'], ['On bike', 'KeyB', 'b']],   // under the paraglider: Roll with the stick over or back (acro.js), and which way to land
  plane: [SIP, DRAG, ['Bite', 'KeyY', 'y'], ['Switch', 'KeyX', 'x'], null, ['Act', 'Enter', 'Enter'], ['Free', 'KeyF', 'f'], ['Slow', 'ShiftLeft', 'Shift'], ['Power', 'Space', ' ']],   // flying a plane
  seat: [SIP, DRAG, ['Bite', 'KeyY', 'y'], ['View', 'KeyC', 'c'], null, ['Act', 'Enter', 'Enter'], ['Wait', 'KeyF', 'f'], null, ['Get up', 'Space', ' ']],   // sat down: Wait lets the evening go by, on the couch
  horse: [SIP, DRAG, ['Bite', 'KeyY', 'y'], ['Rear / 360', 'KeyF', 'f'], ['Drift', 'KeyQ', 'q'], ['Act', 'Enter', 'Enter'], ['Stomp', 'KeyC', 'c'], ['Gallop', 'ShiftLeft', 'Shift'], ['Jump', 'Space', ' ']],   // on a horse; Jump again in the air flips
  motor: [SIP, DRAG, ['Bite', 'KeyY', 'y'], null, null, ['Act', 'Enter', 'Enter'], ['Fish', 'ShiftLeft', 'Shift'], null, ['Hop', 'Space', ' ']],   // driving a boat with an engine: the stick is its throttle and its tiller
  ski: [SIP, DRAG, ['Bite', 'KeyY', 'y'], ['Tail', 'KeyQ', 'q'], ['Nose', 'KeyE', 'e'], ['Act', 'Enter', 'Enter'], ['Stop', 'KeyX', 'x'], ['Legs', 'ShiftLeft', 'Shift'], ['Jump', 'Space', ' ']],
  skate: [SIP, DRAG, ['Bite', 'KeyY', 'y'], ['Slide ◀', 'KeyJ', 'j'], ['Slide ▶', 'KeyL', 'l'], ['Act', 'Enter', 'Enter'], ['Foot', 'KeyS', 's'], ['Ollie', 'KeyK', 'k'], ['Push', 'Space', ' ']],
  aim: [null, null, ['Jump', 'Space', ' '], ['Change', 'Digit2', '2'], ['Steady', 'KeyQ', 'q'], ['Act', 'Enter', 'Enter'], ['Lower', 'KeyG', 'g'], ['Gallop', 'ShiftLeft', 'Shift'], ['Fire', 'KeyF', 'f']],   // something to shoot with up on a mount (mounted.js): a finger on the view aims, the stick still steers
  disc: [['Tilt ◀', 'KeyQ', 'q'], ['Tilt ▶', 'KeyE', 'e'], ['Fore / back', 'KeyR', 'r'], ['Step ◀', 'KeyZ', 'z'], ['Step ▶', 'KeyX', 'x'], ['Disc', 'KeyF', 'f'], SIP, DRAG, ['Throw', 'Space', ' ']],
  golf: [['Fine', 'KeyQ', 'q'], ['Preview', 'KeyF', 'f'], ['Center', 'KeyC', 'c'], null, null, null, SIP, DRAG, ['Hit', 'Space', ' ']],
  kendama: [null, null, ['Turn over', 'KeyI', 'i'], ['Inward', 'KeyQ', 'q'], ['Stall', 'KeyE', 'e'], ['Grip', 'KeyF', 'f'], ['Regrip', 'KeyX', 'x'], ['Kenflip', 'KeyR', 'r'], ['Toss', 'Space', ' ']],   // Grip and Kenflip touch Toss: a juggle is Toss, Grip, Grip in half a second
  film: [['Wide', 'KeyQ', 'q'], ['Long', 'KeyE', 'e'], ['Lens', 'KeyR', 'r'], ['Focus ◀', 'KeyZ', 'z'], ['Focus ▶', 'KeyX', 'x'], ['Auto', 'KeyF', 'f'], ['Lower', 'KeyU', 'u'], ['Higher', 'KeyO', 'o'], ['Rec', 'Space', ' ']],   // filming a rider on the kendama; watching, Rec stops it
  shoot: [null, null, null, ['Change', 'KeyF', 'f'], null, null, SIP, DRAG, ['Fire', 'Space', ' ']],
  club: [null, null, null, ['Change', 'KeyF', 'f'], ['Zoom', 'KeyR', 'r'], null, SIP, DRAG, ['Fire', 'Space', ' ']],   // the shooting club's ranges
  paint: [SIP, DRAG, null, ['Gun', 'KeyF', 'f'], ['Load', 'KeyR', 'r'], null, ['Duck', 'KeyC', 'c'], ['Hop', 'Space', ' '], ['Fire', 'Enter', 'Enter']],   // paintball
  fish: [['Rod ◀', 'KeyQ', 'q'], ['Rod ▶', 'KeyE', 'e'], null, ['Lure', 'KeyF', 'f'], ['Set', 'KeyR', 'r'], null, SIP, DRAG, ['Cast', 'Space', ' ']],
  dominoes: [null, null, null, null, null, null, SIP, DRAG, ['Lay', 'Space', ' ']],
  work: [null, null, null, null, null, null, null, null, ['Work', 'Space', ' ']],
  little: [null, null, null, null, null, null, null, ['Bike', 'KeyB', 'b'], ['Work', 'Space', ' ']],   // on foot beside a bike, in the second story's small worlds
  rail: [SIP, DRAG, ['Bite', 'KeyY', 'y'], null, null, null, null, ['Be there', 'KeyQ', 'q'], ['Hurry', 'Space', ' ']],   // on the train or the metro
  night: [null, null, null, null, null, null, null, ['Lamps', 'KeyF', 'f'], ['Act', 'Space', ' ']],   // aboard the night train: the stick walks, a finger on the view looks
  break: [null, null, null, null, null, null, null, ['Another', 'KeyF', 'f'], ['Sip', 'Space', ' ']],
  pitch: [['◀ Turn', 'KeyZ', 'z'], ['Turn ▶', 'KeyX', 'x'], null, null, null, null, ['Move', 'KeyE', 'e'], ['Done', 'Escape', 'Escape'], ['Put', 'KeyF', 'f']],   // setting up camp by hand (pitching.js)
  camp: [null, null, null, ['View', 'KeyC', 'c'], null, null, ['Beer', 'KeyR', 'r'], ['Wait', 'KeyF', 'f'], ['Sleep', 'Space', ' ']],
};
const TOP = [['Map', 'KeyM', 'm'], ...BARE ? [['Parts', 'KeyB', 'b'], ['Bag', 'KeyI', 'i']] : [['Parts', 'KeyI', 'i']], ['Off bike', 'KeyH', 'h'], ...BARE ? [['Switch', 'Tab', 'Tab']] : [['Bag', 'Tab', 'Tab'], ['Aim', 'KeyG', 'g']], ['Unstick', 'KeyR', 'r'], ['Menu', 'Escape', 'Escape']];

export function createTouch() {
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);
  const root = document.createElement('div');
  root.id = 'touch';
  root.innerHTML = `<div class="top">${TOP.map(([l, c, k]) => `<button data-code="${c}" data-key="${k}">${l}</button>`).join('')}</div>
    <div class="stick"><div class="knob"></div></div>
    <div class="ride">
      <button data-code="KeyZ" data-key="z" style="grid-area: 1 / 1 / 3 / 2">Lean</button>
      <button data-code="KeyE" data-key="e" style="grid-area: 3 / 1 / 4 / 2">Gear +</button>
      <button data-code="KeyQ" data-key="q" style="grid-area: 4 / 1 / 5 / 2">Gear −</button>
      <button data-code="KeyF" data-key="f" style="grid-area: 5 / 1 / 7 / 2">Walk</button>
      <div class="strip" data-brake="front" style="grid-column: 2"><i></i><span>Front</span></div>
      <div class="strip" data-brake="rear" style="grid-column: 3"><i></i><span>Rear</span></div>
      <button data-code="Enter" data-key="Enter" style="grid-area: 1 / 4 / 3 / 5">Act</button>
      <button class="pump" style="grid-area: 3 / 4 / 7 / 5">Hop ↑<br><br>Pump</button>
    </div>
    <div class="pad">${PAD.map(([l, c, k]) => `<button data-code="${c}" data-key="${k}">${l}</button>`).join('')}</div>`;
  document.body.append(root);
  const send = (type, code, key) => dispatchEvent(new KeyboardEvent(type, { code, key, bubbles: true }));
  for (const b of root.querySelectorAll('button[data-code]')) {
    const up = e => { e.preventDefault(); if (!b.classList.contains('held')) return; b.classList.remove('held'); send('keyup', b.dataset.code, b.dataset.key); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture?.(e.pointerId); } catch {}   /* refused while the mouse is locked to the view (the range) */
      b.classList.add('held'); send('keydown', b.dataset.code, b.dataset.key); });
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
  }
  // The brake strips: a finger on one pulls that lever, a light squeeze at the bottom and all of it by four fifths of the way
  // up, and sliding changes it. main.js reads brakes().
  const pull = { front: 0, rear: 0 };
  for (const el of root.querySelectorAll('.strip')) {
    const which = el.dataset.brake;
    let id = null;
    const set = e => {
      const r = el.getBoundingClientRect();
      pull[which] = Math.max(0.08, Math.min(1, (r.bottom - e.clientY) / (r.height * 0.8)));
      el.style.setProperty('--pull', pull[which]);
    };
    const off = e => { if (e.pointerId !== id) return; id = null; pull[which] = 0; el.style.setProperty('--pull', 0); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { el.setPointerCapture?.(e.pointerId); } catch {} set(e); });
    el.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off);
  }
  // Pump: held it is Shift (stand, a push of the legs); slid up 26 px or more it is Space as well (a hop, bigger while held).
  {
    const b = root.querySelector('.pump');
    let id = null, y0 = 0, hopped = false;
    const off = e => {
      if (e.pointerId !== id) return;
      id = null; b.classList.remove('held'); send('keyup', 'ShiftLeft', 'Shift');
      if (hopped) { hopped = false; send('keyup', 'Space', ' '); }
    };
    b.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; y0 = e.clientY; try { b.setPointerCapture?.(e.pointerId); } catch {}
      b.classList.add('held'); send('keydown', 'ShiftLeft', 'Shift'); });
    b.addEventListener('pointermove', e => { if (e.pointerId === id && !hopped && y0 - e.clientY > 26) { hopped = true; send('keydown', 'Space', ' '); } });
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off);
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
    layout, root,      // root: these buttons, where the world and one of the second story's rooms each have some
    get active() { return root.classList.contains('on'); },
    padUsed() { if (!padSeen || root.classList.contains('on')) pad(); },   // main.js: a controller button pressed
    // A smooth steer from the stick, or null when it isn't being used (the keys' steer then stands).
    steer: () => finger != null && Math.abs(at.x) > 0.08 ? Math.sign(at.x) * ((Math.abs(at.x) - 0.08) / 0.92) ** 1.4 : null,
    stick: () => [at.x, at.y],   // both ways, x to the right and y up, -1 to 1 (on a horse)
    brakes: () => pull,   // { front, rear }, 0 to 1
    pedal: () => finger != null ? Math.max(0, Math.min(1, (at.y - 0.15) / 0.5)) : null,
  };
}
