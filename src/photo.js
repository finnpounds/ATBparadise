// Photo mode, the replay and the camera (Finn, 2026-12-19: "photo mode and replay is great. You should be able to have a camera
// also and like set your bike up and take pictures and stuff. Like take pictures of like animals"; and "put up the pictures that
// you take with the camera in the garage").
//
// Photo mode (P or L3 while riding) stops the world where it is, mid-air too, and lets a free camera fly round the bike: frame it,
// zoom, pick a film look, move the sun, and take the picture. The replay keeps the last half minute of riding (lens.js) and plays
// it back from a filmer by the trail, a chase camera or one that circles the bike, slowed down, paused or scrubbed, and any frame of
// it can go to photo mode. The camera is gear (gear.js's CAMERAS): stopped, you get off, walk about in first person, set the bike
// down and take pictures through the viewfinder while the world goes on; animals in the frame go in the field guide (lens.js), the
// first good picture of each paying caps. Every picture goes in the album (kept in the browser's IndexedDB, not the save), which
// saves it to the computer, deletes it or hangs it in the garage: an entry in state.wall (the garage's photo wall, shared with the
// garage tab) carrying a small copy of the picture, and the newest WALL of those framed on the wall by the garage door.
import { legend } from './pad.js';
import * as THREE from 'three';
import { SLOT } from './maps.js';
import { CAMERAS, camerasOf, cameraOf, glassOf } from './gear.js';
import { WALL as GARAGE_WALL } from './garage.js';
import { SPECIES } from './birds.js';
import { fovFor, framed, lineClear, caption, newEntries, createReplay, GUIDE, GOOD_FILL } from './lens.js';
import { hasKit, newStand, inPicture, standStep, FARTHEST, SHOTS } from './fieldkit.js';
import { FILMS, filmLeft, loaded, nextFilm, wound, mixed } from './film.js';
import * as US from './units.js';
import { context, speakers } from './soundwake.js';

const WALL = 8;                       // camera pictures framed on the garage's front wall
const WAIST = 1.05;                   // m: a camera you look down into
const EYE = 1.62, WALK = 1.8;         // m: eye height on foot; m/s walking
const LOOKS = {                       // film looks: a CSS filter (the screen and the saved picture), vignette, grain, date stamp
  none: { name: 'No film look', filter: '', vignette: 0.15, grain: 0 },
  portra: { name: 'Soft Evening: soft and warm', filter: 'saturate(0.88) sepia(0.14) contrast(0.94) brightness(1.05)', vignette: 0.25, grain: 0.04 },
  disposable: { name: 'Disposable: punchy, a date in the corner', filter: 'saturate(1.25) contrast(1.15) sepia(0.12) brightness(1.06)', vignette: 0.5, grain: 0.07, stamp: true },
  trix: { name: 'Coal Smoke: black and white', filter: 'grayscale(1) contrast(1.3) brightness(1.03)', vignette: 0.35, grain: 0.09 },
  velvia: { name: 'Parade: deep colour', filter: 'saturate(1.5) contrast(1.12) brightness(0.98)', vignette: 0.3, grain: 0.03 },
  instant: { name: 'Instant print', filter: 'saturate(0.82) contrast(0.9) brightness(1.1) sepia(0.18) hue-rotate(-8deg)', vignette: 0.3, grain: 0.035, camera: true },   // camera: only in the camera it belongs to, not one of photo mode's
  pinhole: { name: 'Pinhole', filter: 'grayscale(1) sepia(0.3) contrast(1.12) blur(0.9px)', vignette: 0.75, grain: 0.05, camera: true },
  faded: { name: 'Faded print', filter: 'saturate(0.7) contrast(0.85) brightness(1.1) sepia(0.25)', vignette: 0.3, grain: 0.05 },
};
const LOOK_IDS = Object.keys(LOOKS).filter(id => !LOOKS[id].camera);
// The films with colours of their own (film.js mix), only from a roll of it: on the screen through a filter of the page's, on the picture pixel by pixel.
for (const [id, f] of Object.entries(FILMS)) if (f.mix) LOOKS[id] = { name: f.name, filter: `url(#film-${id})`, mix: f.mix, vignette: f.vignette, grain: f.grain, leak: f.leak };
const CAMS = ['trailside', 'chase', 'circle'], CAM_NAMES = { trailside: 'by the trail', chase: 'chasing', circle: 'circling' };
const SPEEDS = [0.25, 0.5, 1, 2];

// ---- The album: pictures in IndexedDB, { id, t, map, caption, blob, thumb (data URL) } ----
const db = new Promise((ok, no) => {
  if (!globalThis.indexedDB) return no(new Error('no IndexedDB'));
  const r = indexedDB.open('altbike.photos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
const store = async mode => (await db).transaction('photos', mode).objectStore('photos');
const ask = req => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });
export const album = {
  put: async p => ask((await store('readwrite')).put({ ...p, slot: SLOT })),
  all: async () => (await ask((await store('readonly')).getAll())).filter(p => (p.slot ?? 1) === SLOT).sort((a, b) => b.t - a.t),
  get: async id => ask((await store('readonly')).get(id)),
  del: async id => ask((await store('readwrite')).delete(id)),
};

export function createPhoto({ scene, camera, renderer, world, state, bike, mesh, poseBike, setRider, toast, earn, save, subjects, live, lightAt, mapId, credit, menu, shot, spotted = () => {}, kept = () => {}, legends = () => false }) {
  let mode = null;                     // null, or { kind: 'photo' | 'replay' | 'camera' | 'album', ... }
  const replay = createReplay(30);

  // ---- What is drawn over the game ----
  const css = document.createElement('style');
  css.textContent = `
    #photoBar[hidden], #photoTitle[hidden], #photoVignette[hidden], #photoFrame[hidden], #photoSeen[hidden], #photoGlass[hidden], #album[hidden] { display: none !important; }
    #photoGlass { position: fixed; inset: 0; pointer-events: none; }
    body.photo .hud:not(#credit), body.photo #minimap, body.photo #power, body.photo #legs, body.photo #shift, body.photo #prompt, body.photo #found, body.photo #subtitle { visibility: hidden !important; }
    #photoBar { z-index: 6; pointer-events: none; }
    #photoTitle { position: fixed; left: 50%; top: 14px; transform: translateX(-50%); color: var(--page); font: 600 18px/1.3 var(--print); text-shadow: var(--shade); pointer-events: none; text-align: center; }
    #photoPrint { position: fixed; right: 18px; bottom: 18px; width: min(210px, 34vw); padding: 10px 10px 30px; background: #f6f3ea; box-shadow: 0 6px 24px rgba(0,0,0,.5); transform: translateY(calc(100% + 130px)) rotate(2deg); transition: transform .9s ease-out; pointer-events: none; z-index: 5; }
    #photoPrint:empty { display: none; }
    #photoPrint.out { transform: rotate(-2deg); }
    #photoPrint.gone { transform: translate(-60vw, -30vh) rotate(-14deg) scale(.5); opacity: 0; transition: transform 1.1s ease-in, opacity 1.1s ease-in; }
    #photoPrint.low { top: 64px; bottom: auto; width: min(180px, 30vw); transform: translateX(calc(100% + 60px)) rotate(5deg); }
    #photoPrint.low.out { transform: rotate(-2deg); }
    #photoPrint i { display: block; background: #4d5148; }
    #photoPrint img { display: block; width: 100%; opacity: 0; filter: brightness(1.7) saturate(.2) blur(2px); transition: opacity 5s ease-in, filter 7s ease-in; }
    #photoPrint.up img { opacity: 1; filter: none; }
    #photoPrint.quick img { transition: none; opacity: 1; filter: none; }
    #photoPrint span { position: absolute; left: 10px; right: 10px; bottom: 7px; color: #3b3a36; font: 600 12px system-ui, sans-serif; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #photoVignette { position: fixed; inset: 0; pointer-events: none; }
    #photoFrame { position: fixed; pointer-events: none; border: 1px solid rgba(255,255,255,.55); box-shadow: 0 0 0 100vmax rgba(0,0,0,.55); }
    #photoFrame i { position: absolute; width: 22px; height: 22px; border: 0 solid #fff; }
    #photoFlash { position: fixed; inset: 0; background: #fff; opacity: 0; pointer-events: none; transition: opacity .35s; }
    #photoSeen { position: fixed; left: 50%; bottom: 76px; transform: translateX(-50%); color: #a7f3d0; font: 600 14px system-ui; text-shadow: 0 1px 3px #000; pointer-events: none; }
    #album { position: fixed; inset: 0; bottom: var(--foot, 54px); z-index: 6; box-sizing: border-box; display: flex; flex-direction: column; padding: 26px 34px 0; background: var(--paper); color: var(--ink); font: 600 16px/1.35 var(--print); }
    #album h2 { margin: 0; font: 900 italic 46px/.95 var(--decal); text-transform: uppercase; }
    #album p { margin: 6px 0 12px; color: var(--soft); } #album .none { grid-column: 1 / -1; max-width: 24em; font-size: 19px; color: var(--ink); }
    #album .grid { flex: 1; min-height: 0; overflow: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; margin: 0 -8px; padding: 10px 8px 24px; align-content: start; border-top: 2px solid var(--ink); scrollbar-width: none; }
    #album figure { margin: 0; padding: 9px 9px 0; cursor: pointer; background: #fffdf6; position: relative; box-shadow: 0 2px 8px rgba(43, 29, 20, .25); transition: transform .12s; }
    #album figure.on { transform: scale(1.045) rotate(-.7deg); outline: 4px solid var(--red); box-shadow: 0 8px 22px rgba(43, 29, 20, .35); z-index: 1; }
    #album figure img { width: 100%; display: block; aspect-ratio: 3 / 2; object-fit: cover; }
    #album figcaption { font-size: 14px; line-height: 1.25; padding: 6px 2px 8px; min-height: 2.5em; }
    #album figure .pin { position: absolute; top: -8px; right: 4px; font-size: 22px; }
    #album .big { position: absolute; inset: 0; z-index: 2; background: rgba(31, 20, 13, .97); color: var(--page); display: flex; flex-direction: column; align-items: center; justify-content: center; }
    #album .big img { max-width: 94%; max-height: 84%; border: 10px solid #fffdf6; box-shadow: 0 8px 40px #000; } #album .big p { margin: 14px 0 0; color: var(--page); font-size: 18px; }`;
  document.head.append(css);
  const div = (id, parent = document.body) => { const d = document.createElement('div'); d.id = id; d.hidden = true; parent.append(d); return d; };
  const vignette = div('photoVignette'), glassEl = div('photoGlass'), frameEl = div('photoFrame'), flash = div('photoFlash'), titleEl = div('photoTitle'), seenEl = div('photoSeen'), bar = div('photoBar'), albumEl = div('album');
  flash.hidden = false; bar.className = 'legend';
  let footWas = '';
  const foot = items => { const h = legend(items); if (h !== footWas) bar.innerHTML = footWas = h; };
  frameEl.innerHTML = '<i style="left:-1px;top:-1px;border-width:3px 0 0 3px"></i><i style="right:-1px;top:-1px;border-width:3px 3px 0 0"></i><i style="left:-1px;bottom:-1px;border-width:0 0 3px 3px"></i><i style="right:-1px;bottom:-1px;border-width:0 3px 3px 0"></i>';
  // Binoculars: two round fields of view side by side, the rest dark.
  glassEl.innerHTML = '<svg width="100%" height="100%" preserveAspectRatio="none"><defs><mask id="glassHole"><rect width="100%" height="100%" fill="#fff"/>'
    + '<circle cx="42%" cy="50%" r="40%" fill="#000" filter="url(#glassSoft)"/><circle cx="58%" cy="50%" r="40%" fill="#000" filter="url(#glassSoft)"/></mask>'
    + '<filter id="glassSoft"><feGaussianBlur stdDeviation="6"/></filter></defs><rect width="100%" height="100%" fill="#050505" mask="url(#glassHole)"/></svg>';
  const glassR = () => innerWidth >= innerHeight ? innerHeight * 0.44 : innerWidth * 0.3;
  function glassShape() {             // circles as wide as the screen is tall, whatever its shape
    const svg = glassEl.firstChild, H = innerHeight, W = innerWidth, r = glassR(), gap = Math.min(r * 0.62, W * 0.2);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none');
    const [a, b] = svg.querySelectorAll('circle');
    const one = glassOf(state).one;           // a monocular or a scope: one round view
    for (const [c, x] of [[a, W / 2 - (one ? 0 : gap)], [b, W / 2 + (one ? 0 : gap)]]) { c.setAttribute('cx', x); c.setAttribute('cy', H / 2); c.setAttribute('r', r); }
  }
  let helpShown = true;
  // A print held up at the edge of the screen: it comes up grey and the picture arrives in it (instant), or it is just there (the tripod's). to: whoever it goes to in the end.
  const printEl = document.createElement('div'); printEl.id = 'photoPrint'; document.body.append(printEl);
  let printing = [];
  function showPrint(thumb, words, { slow = false, to = null, low = false } = {}) {
    printing.forEach(clearTimeout);
    printEl.className = `${low ? 'low ' : ''}${slow ? '' : 'quick'}`;
    printEl.innerHTML = `<i><img src="${thumb}"></i><span></span>`;
    void printEl.offsetWidth;                // from below again
    const late = (s, f) => setTimeout(f, s * 1000);
    printing = [late(0.05, () => printEl.classList.add('out')), late(0.9, () => printEl.classList.add('up')), late(slow ? 6 : 0.3, () => { printEl.querySelector('span').textContent = words; }),
      late(slow ? 9 : 5, () => { printEl.classList.remove('out'); if (to) { printEl.classList.add('gone'); toast(`${to} keeps the print. It’s in your album too.`, 3); } })];
  }

  // The filters on the page for the films that need one, made when a camera first comes out.
  function filters() {
    if (document.getElementById('films')) return;
    const at = document.createElement('div');
    at.innerHTML = `<svg id="films" width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(LOOKS).filter(([, L]) => L.mix).map(([id, { mix: m }]) => `<filter id="film-${id}" color-interpolation-filters="sRGB"><feColorMatrix values="${[0, 4, 8].map(i => `${m[i]} ${m[i + 1]} ${m[i + 2]} 0 ${m[i + 3]}`).join(' ')} 0 0 0 1 0"/></filter>`).join('')}</svg>`;
    document.body.append(at.firstChild);
  }
  const filmLook = () => { const id = loaded(state); return id ? FILMS[id].look ?? id : camOf().look; };
  function setLook(id) {
    const L = LOOKS[id] ?? LOOKS.none;
    renderer.domElement.style.filter = L.filter;
    vignette.style.background = `radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,${L.vignette}) 100%)`;
    vignette.hidden = false;
  }
  function chrome(on) {
    document.body.classList.toggle('photo', on);
    if (!on) {
      renderer.domElement.style.filter = '';
      for (const e of [vignette, glassEl, frameEl, titleEl, seenEl, bar]) e.hidden = true;
      if (document.pointerLockElement) document.exitPointerLock();
    }
  }
  // The film's frame on the screen (3:2, as on 35 mm film), for the camera's viewfinder: { x, y, w, h } in CSS pixels.
  function filmRect() {
    const W = innerWidth, H = innerHeight, k = ratio(), h = Math.min(H * 0.9, H - 116, W * 0.9 / k), w = h * k;
    return { x: (W - w) / 2, y: (H - h) / 2, w, h };
  }
  const ratio = (c = camOf()) => c.ratio ?? 1.5;

  // ---- Input: the controller read here (the game hands over the raw pad), keys by their codes ----
  const was = [], pressed = new Set();
  let mouse = { dx: 0, dy: 0, wheel: 0, drag: false };
  const button = (pad, i) => { const down = (pad?.buttons[i]?.value ?? 0) > 0.5, before = was[i]; was[i] = down; return down && !before; };
  const dead = v => Math.abs(v) < 0.12 ? 0 : Math.sign(v) * ((Math.abs(v) - 0.12) / 0.88) ** 1.5;
  function read(pad, keys) {
    const B = i => pad?.buttons[i]?.value ?? 0, k = c => keys[c] ? 1 : 0, ax = i => dead(pad?.axes[i] || 0);
    const hit = {};
    const names = ['shoot', 'back', 'square', 'triangle', 'l1', 'r1', 'l2', 'r2', null, null, 'l3', 'r3', 'up', 'down', 'left', 'right'];
    names.forEach((n, i) => { if (n && button(pad, i)) hit[n] = true; });
    for (const p of pressed) hit[p] = true;
    pressed.clear();
    const m = mouse;
    mouse = { dx: 0, dy: 0, wheel: 0, drag: m.drag };
    return { hit, pad: !!pad,
      mx: ax(0) + k('KeyD') - k('KeyA'), mz: -ax(1) + k('KeyW') - k('KeyS'),
      lx: ax(2) + k('ArrowRight') - k('ArrowLeft'), ly: -ax(3) + k('ArrowUp') - k('ArrowDown'),
      rise: B(7) - B(6) + k('KeyR') - k('KeyF'), zoom: B(5) - B(4) + k('KeyX') - k('KeyZ'),
      mouseX: m.dx, mouseY: m.dy, wheel: m.wheel };
  }
  const KEYS = { Space: 'shoot', Enter: 'shoot', Escape: 'back', KeyT: 'square', KeyC: 'triangle', KeyY: 'triangle', KeyQ: 'l1', KeyE: 'r1',
    BracketLeft: 'left', BracketRight: 'right', KeyH: 'up', KeyG: 'down', KeyL: 'square', KeyP: 'square', KeyR: 'tripod' };
  addEventListener('pointermove', e => { if (!mode) return; if (document.pointerLockElement || mouse.drag) { mouse.dx += e.movementX; mouse.dy += e.movementY; } });
  addEventListener('pointerdown', e => {
    if (!mode || mode.kind === 'album' || e.target.closest?.('#album, #settings, #workshop')) return;
    if (mode.kind === 'camera' && !mode.glass && document.pointerLockElement && e.button === 0) pressed.add('shoot');      // the first click holds the view, the next ones take the picture
    else if (mode.kind === 'camera' && !document.pointerLockElement) renderer.domElement.requestPointerLock?.();
    else mouse.drag = true;
  });
  addEventListener('pointerup', () => { mouse.drag = false; });
  addEventListener('wheel', e => { if (mode && mode.kind !== 'album') mouse.wheel += Math.sign(e.deltaY); }, { passive: true });

  // ---- Photo mode: the world stopped, a free camera ----
  function startPhoto(from) {
    const fwd = camera.getWorldDirection(new THREE.Vector3());
    const daynight = state.settings.daynight, clock = state.clock;
    mode = { kind: 'photo', from, pos: camera.position.clone(), yaw: Math.atan2(fwd.x, fwd.z), pitch: Math.asin(Math.max(-1, Math.min(1, fwd.y))),
      fov: camera.fov, look: state.photoLook ?? 'none', sky: { daynight, clock }, sun: daynight ? clock : 12.5, sunMoved: false };
    chrome(true);
    setLook(mode.look);
    titleEl.hidden = bar.hidden = false;
    bar.hidden = !helpShown;
  }
  function endPhoto() {
    const m = mode;
    Object.assign(state.settings, { daynight: m.sky.daynight });
    state.clock = m.sky.clock;
    live.sky?.();                         // the sky as it was
    state.photoLook = m.look;
    if (m.from?.kind === 'replay') { mode = m.from; chrome(true); setLook('none'); bar.hidden = titleEl.hidden = false; return; }
    if (m.from?.kind === 'camera') { mode = m.from; enterCamera(); return; }
    stopAll();
  }
  function photoFrame(dt, I) {
    const m = mode;
    // Turn with the right stick, the arrows or the mouse dragged; fly with the left stick or W A S D, up and down with R2 L2 or R F.
    const zoomK = m.fov / 60;
    m.yaw -= (I.lx * 1.6 * dt + I.mouseX * 0.004) * zoomK;
    m.pitch = Math.max(-1.45, Math.min(1.45, m.pitch + (I.ly * 1.2 * dt - I.mouseY * 0.004) * zoomK));
    m.fov = Math.max(8, Math.min(100, m.fov * Math.exp((I.zoom * 1.2 * dt) + I.wheel * 0.08)));
    const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), v = 6 * dt;
    m.pos.x += (fx * I.mz - fz * I.mx) * v;
    m.pos.z += (fz * I.mz + fx * I.mx) * v;
    m.pos.y += I.rise * v;
    // On a lead from the bike (25 m), and never under the ground.
    const c = m.center ?? bike, dx = m.pos.x - c.x, dz = m.pos.z - c.z, d = Math.hypot(dx, dz);
    if (d > 25) { m.pos.x = c.x + dx / d * 25; m.pos.z = c.z + dz / d * 25; }
    m.pos.y = Math.max(world.height(m.pos.x, m.pos.z) + 0.25, Math.min(c.y + 20, m.pos.y));
    if (I.hit.left || I.hit.right) {     // the sun: an hour earlier or later
      m.sun = ((m.sun + (I.hit.right ? 1 : -1)) % 24 + 24) % 24;
      state.settings.daynight = true; state.clock = m.sun; m.sunMoved = true;
      live.sky?.();
    }
    if (I.hit.square) { m.look = LOOK_IDS[(LOOK_IDS.indexOf(m.look) + 1) % LOOK_IDS.length]; setLook(m.look); toast(LOOKS[m.look].name, 1.5); }
    if (I.hit.up) { helpShown = !helpShown; bar.hidden = !helpShown; }
    camera.position.copy(m.pos);
    camera.fov = m.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(m.pos.x + Math.sin(m.yaw) * Math.cos(m.pitch), m.pos.y + Math.sin(m.pitch), m.pos.z + Math.cos(m.yaw) * Math.cos(m.pitch));
    const mm = Math.round(12 / Math.tan(m.fov * Math.PI / 360));
    titleEl.textContent = `Photo mode · ${mm} mm · ${LOOKS[m.look].name.split(':')[0]}${m.sunMoved ? ` · sun at ${String(Math.floor(m.sun)).padStart(2, '0')}:00` : ''}`;
    const g = I.pad ? ['✕', '◯', '□', '△', 'L1 R1', 'L2 R2', '◀ ▶', '▲', '▼', 'L stick', 'R stick'] : ['Space', 'Esc', 'T', 'Y', 'Z X', 'R F', '[ ]', 'H', 'G', 'WASD', 'Arrows'];
    foot([{ k: g[0], what: 'Take it', main: true }, { k: g[2], what: 'Film' }, { k: g[4], what: 'Zoom' }, { k: g[6], what: 'Sun' }, { k: g[9], what: 'Move' }, { k: g[5], what: 'Down, up' }, { k: g[10], what: 'Look' }, '|',
      !m.from && { k: g[3], what: 'Replay' }, { k: g[8], what: 'Album' }, { k: g[7], what: 'Hide this' }, { k: g[1], what: 'Back', go: true }]);
    if (I.hit.shoot) return shoot({ look: m.look, crop: null, kind: 'photo', seen: look(innerWidth / innerHeight) });
    if (I.hit.triangle && !m.from) { endPhoto(); return startReplay(); }
    if (I.hit.down) return openAlbum();
    if (I.hit.back) endPhoto();
  }

  // ---- The replay ----
  function startReplay() {
    if (replay.length() < 1) { toast('Nothing to replay yet: ride a little first.'); stopAll(); return; }
    mode = { kind: 'replay', s: Math.max(0, replay.length() - 30), speed: 2, paused: false, cam: 0, spot: null, spotFor: 0, orbit: 0, camPos: camera.position.clone(),
      look: new THREE.Vector3(bike.x, bike.y + 0.8, bike.z), stand: { ...bike }, center: null };
    mode.s = 0;
    chrome(true);
    setLook('none');
    titleEl.hidden = bar.hidden = false;
  }
  // A spot by the trail for a filmer: beside where the bike will be in ahead seconds, on dry, open ground.
  function trailSpot(s, ahead) {
    const f = replay.at(s + ahead), g = replay.at(s + ahead + 0.3);
    if (!f) return null;
    const h = Math.atan2(g.x - f.x, g.z - f.z) || f.heading;
    for (const [side, out] of [[1, 5], [-1, 5], [1, 8], [-1, 8], [1, 3], [-1, 3]]) {
      const a = h + side * (Math.PI / 2 - 0.35), x = f.x + Math.sin(a) * out, z = f.z + Math.cos(a) * out;
      if (world.blocked(x, z) || world.surfaceAt(x, z) === 'water') continue;
      const y = world.height(x, z) + 1.1 + Math.random() * 0.6, at = [f.x, f.y + 0.8, f.z];
      if (lineClear(world, [x, y, z], at)) return new THREE.Vector3(x, y, z);
    }
    return null;
  }
  function replayFrame(dt, I) {
    const m = mode, len = replay.length();
    if (I.hit.shoot) m.paused = !m.paused;
    if (I.hit.l1) m.speed = Math.max(0, m.speed - 1);
    if (I.hit.r1) m.speed = Math.min(SPEEDS.length - 1, m.speed + 1);
    if (I.hit.triangle) { m.cam = (m.cam + 1) % CAMS.length; m.spot = null; }
    // Paused, the stick or A D steps through it (a tap of ◀ ▶ or [ ] is a thirtieth of a second); playing, they run it fast or back.
    const tapped = I.hit.left ? -1 / 30 : I.hit.right ? 1 / 30 : 0;
    const step = m.paused ? tapped + I.mx * 2 * dt : I.mx < -0.3 ? -2 * dt : SPEEDS[m.speed] * dt * (I.mx > 0.3 ? 3 : 1);
    m.s = Math.max(0, Math.min(len, m.s + step));
    if (!m.paused && m.s >= len) m.s = 0, m.spot = null;   // round again
    const f = replay.at(m.s);
    Object.assign(m.stand, f);
    poseBike(mesh(), m.stand, f.pedalling, m.paused ? 0 : Math.abs(step));
    m.center = f;
    lightAt(f.x, f.y, f.z);
    const target = new THREE.Vector3(f.x, f.y + 0.75, f.z), kind = CAMS[m.cam];
    let goal, fov = 55;
    if (kind === 'trailside') {
      const far = m.spot ? m.spot.distanceTo(target) : Infinity;
      m.spotFor += dt;
      if (!m.spot || (far > 26 && m.spotFor > 1) || (m.spotFor > 0.8 && !lineClear(world, m.spot.toArray(), target.toArray()))) {
        m.spot = trailSpot(m.s, 1.8) ?? trailSpot(m.s, 0.6); m.spotFor = 0;
        if (m.spot) camera.position.copy(m.spot);
      }
      goal = m.spot;
      fov = Math.max(14, Math.min(50, 2 * Math.atan(1.6 / Math.max(1, far === Infinity ? 5 : far)) * 180 / Math.PI));   // the filmer zooms to keep the rider a size
    } else if (kind === 'chase') {
      const h = f.heading;
      goal = new THREE.Vector3(f.x - Math.sin(h) * 4.2, f.y + 1.7, f.z - Math.cos(h) * 4.2);
    } else {
      m.orbit += (I.lx * 1.5 + 0.25) * dt + I.mouseX * 0.005;
      goal = new THREE.Vector3(f.x + Math.sin(m.orbit) * 3.6, f.y + 1.2 - I.ly * 0.8, f.z + Math.cos(m.orbit) * 3.6);
    }
    if (goal) {
      if (kind === 'trailside') camera.position.copy(goal);
      else camera.position.lerp(goal, 1 - Math.exp(-6 * dt));
      camera.position.y = Math.max(camera.position.y, world.height(camera.position.x, camera.position.z) + 0.4);
    }
    m.look.lerp(target, kind === 'trailside' ? 1 - Math.exp(-10 * dt) : 1);
    camera.lookAt(m.look);
    camera.fov += (fov - camera.fov) * Math.min(1, dt * 4);
    camera.updateProjectionMatrix();
    titleEl.textContent = `Replay ${m.s.toFixed(1)} / ${len.toFixed(1)} s · ${m.paused ? 'paused' : `${SPEEDS[m.speed]}×`} · camera ${CAM_NAMES[kind]}`;
    const g = I.pad ? ['✕', '◯', '□', '△', 'L1 R1', '◀ ▶', 'R stick'] : ['Space', 'Esc', 'P', 'C', 'Q E', 'A D', 'Arrows'];
    foot([{ k: g[0], what: m.paused ? 'Play' : 'Pause', main: true }, { k: g[5], what: m.paused ? 'Step' : 'Back, on' }, { k: g[4], what: 'Slower, faster' }, { k: g[3], what: 'Camera' }, kind === 'circle' && { k: g[6], what: 'Swing round' }, '|',
      { k: g[2], what: 'Photo from here' }, { k: g[1], what: 'Back', go: true }]);
    if (I.hit.square) { const from = m; startPhoto(from); mode.center = f; return; }
    if (I.hit.back) stopAll();
  }

  // ---- The camera: on foot, first person, the world going on ----
  const said = o => o.shape ? o.name.toLowerCase() : o.name;   // a plain name in a sentence; a maker's keeps its capitals
  const camOf = () => cameraOf(state);
  // The camera, from where you stand on foot (at: { x, z, yaw }); back() is told where you put it away.
  let backTo = null;
  function takeCamera(at, back, { glass = false } = {}) {
    if (Math.hypot(bike.vx, bike.vz) > 1) { toast(`Stop first to get the ${glass ? 'binoculars' : 'camera'} out.`); return false; }
    Object.assign(bike, { vx: 0, vz: 0, vy: 0 });
    setRider(false);
    const side = bike.heading - Math.PI / 2, x = at?.x ?? bike.x + Math.sin(side) * 1.2 - Math.sin(bike.heading) * 1.5, z = at?.z ?? bike.z + Math.cos(side) * 1.2 - Math.cos(bike.heading) * 1.5;
    const c = camOf();
    backTo = back ?? null;
    if (!glass && stand) packStand();        // one camera at a time: it comes back off its legs
    was.fill(true, 0, was.length = 16);      // whatever is still held down got the camera out: it counts again once let go
    mode = { kind: 'camera', glass, x, z, yaw: at?.yaw ?? bike.heading + 0.5, pitch: glass ? 0.12 : -0.12, mm: c.mm[0], laid: false, steps: 0, hold: 0, sway: 0, zoom: 1, squeak: 0 };
    if (glass && glassOf(state).legs) { mode.pitch = 0.03; toast(`The ${said(glassOf(state))}, up on its legs. Hold a bird in the middle to name it.`, 4); }
    else toast(glass ? `The ${said(glassOf(state))}: hold a bird in the middle to name it.` : `The ${said(c)}: ${c.kind}. Frame a shot and take it.`, 4);
    enterCamera();
    return true;
  }
  function enterCamera() {
    chrome(true);
    filters(); setLook(mode.glass ? 'none' : filmLook());
    titleEl.hidden = bar.hidden = seenEl.hidden = false;
    frameEl.hidden = !!mode.glass;
    glassEl.hidden = !mode.glass;
    if (mode.glass) glassShape();
  }
  function putBike() {
    poseBike(mesh(), bike, false, 0.02);
    if (mode.laid) {                    // on its left side, the drive side up
      const b = mesh();
      b.rotation.z = b.rotation.z - 1.3;
      b.position.y += 0.14;
    }
  }
  function cameraFrame(dt, I) {
    const m = mode, c = camOf();
    if (m.glass) return glassFrame(dt, I);
    live.tick(dt, m.x, m.z);
    if ((m.squirrel = (m.squirrel ?? 10) - dt) <= 0) { m.squirrel = 15 + Math.random() * 25; live.scurry?.(m.x, m.z, m.yaw); }   // in the woods, now and then
    // Look: the mouse (click the view to hold it), the right stick or the arrows. Walk: the left stick or W A S D.
    if (m.open) { for (const k of ['lx', 'ly', 'mx', 'mz', 'mouseX', 'mouseY', 'zoom', 'wheel']) I[k] = 0; I.hit = I.hit.back ? { back: true } : {}; }   // the shutter is open: the box sits still
    const zoomK = fovFor(m.mm) / 45;
    m.yaw -= (I.lx * 1.7 * dt + I.mouseX * 0.0025) * zoomK;
    m.pitch = Math.max(-1.3, Math.min(1.3, m.pitch + (I.ly * 1.2 * dt - I.mouseY * 0.0025) * zoomK));
    if (c.mm.length > 1) m.mm = Math.max(c.mm[0], Math.min(c.mm[1], m.mm * Math.exp(I.zoom * 1.1 * dt - I.wheel * 0.06)));
    const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), mag = Math.min(1, Math.hypot(I.mx, I.mz)), s = WALK * dt;
    if (mag > 0.05) {
      const nx = m.x + (fx * I.mz - fz * I.mx) / Math.max(1, Math.hypot(I.mx, I.mz)) * s, nz = m.z + (fz * I.mz + fx * I.mx) / Math.max(1, Math.hypot(I.mx, I.mz)) * s;
      const tooFar = Math.hypot(nx - bike.x, nz - bike.z) > 150;
      if (!tooFar && !world.blocked(nx, nz) && world.surfaceAt(nx, nz) !== 'water') { m.x = nx; m.z = nz; m.steps += s * mag; }
      else if (tooFar && !m.warned) { toast('That is far enough from the bike.', 2); m.warned = true; }
    }
    const bob = Math.sin(m.steps * 5.5) * 0.025 * mag;
    const y = world.height(m.x, m.z) + (c.waist ? WAIST : EYE) + bob;
    camera.position.set(m.x, y, m.z);
    camera.fov = fovFor(m.mm); camera.frame = filmRect().h / 0.9 / innerHeight;   // on a tall screen (upright.js)
    camera.updateProjectionMatrix();
    camera.lookAt(m.x + fx * Math.cos(m.pitch), y + Math.sin(m.pitch), m.z + fz * Math.cos(m.pitch));
    if (I.hit.square && !backTo) { m.laid = !m.laid; putBike(); toast(m.laid ? 'Laid the bike down, drive side up.' : 'Stood the bike up.', 1.5); }
    // The film: the next roll you have, or the camera's own. (Off the bike □ lays the bike down, so d-pad ▲ does it everywhere.)
    if (I.hit.up || (I.hit.square && backTo)) {
      if (!Object.keys(FILMS).some(id => filmLeft(state, id) > 0)) toast('Only the film it came with. The corner stores sell others.', 2.5);
      else { const id = nextFilm(state); setLook(filmLook()); save(); toast(id ? `${FILMS[id].name} in the camera: ${filmLeft(state, id)} pictures. ${FILMS[id].note}.` : `Its own film again: ${c.kind}.`, 3); }
    }
    // The viewfinder: the film's frame, the lens, and what would be in the picture.
    const r = filmRect();
    Object.assign(frameEl.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    const seen = look(ratio(c));
    seenEl.textContent = seen.length ? caption(seen) : '';
    const roll = loaded(state);
    titleEl.textContent = `${c.name} · ${Math.round(m.mm)} mm${roll ? ` · ${FILMS[roll].name}, ${filmLeft(state, roll)} left` : ''}${document.pointerLockElement || I.pad ? '' : ' · click the view to look with the mouse'}`;
    const g = I.pad ? ['✕', '◯', '□', '△', 'L1 R1', 'L stick', 'R stick', '▲'] : ['Space', 'Esc', 'L', 'C', 'Z X', 'WASD', 'Mouse', 'H'];
    foot([{ k: I.pad ? 'R2 ✕' : document.pointerLockElement ? 'Click' : g[0], what: 'Take it', main: true }, { k: g[backTo ? 2 : 7], what: 'Film' }, c.mm.length > 1 && { k: g[4], what: 'Zoom' }, { k: g[5], what: 'Walk' }, { k: g[6], what: 'Look' }, '|',
      !backTo && { k: g[2], what: m.laid ? 'Stand the bike up' : 'Lay the bike down' }, hasKit(state, 'tripod') && !c.slow && { k: I.pad ? '▶' : 'R', what: 'Tripod' }, { k: g[3], what: 'Album' }, { k: g[1], what: backTo ? 'Put it away' : 'Back', go: true }]);
    if (I.hit.r2) I.hit.shoot = true;      // R2 raised the camera, so R2 takes the picture too (Finn, 2026-12-29: "it says R2 to take a picture, but it's actually X")
    if ((I.hit.tripod || I.pad && I.hit.right) && hasKit(state, 'tripod') && !c.slow) return putStand(m, y, c);
    const now = { look: filmLook(), crop: r, kind: 'camera', seen, camera: c, film: loaded(state) };
    if (m.open) {                       // no lens, so the light takes its time: many pictures laid over each other, and only what stays put is left in them
      m.open.t += dt;
      if (m.open.t >= m.open.n * c.slow / LAYERS) expose(m.open, r);
      titleEl.textContent = `${c.name} · the light is getting in · ${Math.max(0, Math.ceil(c.slow - m.open.t))}`;
      if (m.open.n >= LAYERS || (m.open.t > c.slow && m.open.n > 5)) { const from = m.open.to; m.open = null; return shoot({ ...now, seen: seen.filter(q => q.kind === 'bike'), from }); }
      if (I.hit.back) { m.open = null; toast('The lid is back on. No picture.', 2); }
      return;
    }
    if (I.hit.shoot && c.slow) { m.open = { t: 0, n: 0, to: null }; tickOf(); return; }
    if (I.hit.shoot) return shoot(now);
    if (I.hit.triangle || I.hit.down) return openAlbum();
    if (I.hit.back) stopAll();
  }
  const LAYERS = 24;
  function expose(o, r) {
    renderer.render(scene, camera);
    const src = renderer.domElement, k = src.width / innerWidth, w = Math.round(Math.min(r.w * k, 1600)), h = Math.round(w * r.h / r.w);
    if (!o.to) { o.to = document.createElement('canvas'); o.to.width = w; o.to.height = h; }
    const ctx = o.to.getContext('2d');
    ctx.globalAlpha = 1 / ++o.n; ctx.drawImage(src, r.x * k, r.y * k, r.w * k, r.h * k, 0, 0, o.to.width, o.to.height);
  }

  // ---- The tripod (fieldkit.js): the camera left standing, and you ride through its picture ----
  let stand = null;
  const legs = new THREE.Group(), dark = new THREE.MeshLambertMaterial({ color: 0x24262a }), ash = new THREE.MeshLambertMaterial({ color: 0xb98a52 });
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.009, 1.36, 6), ash); l.position.set(Math.sin(a) * 0.2, -0.72, Math.cos(a) * 0.2); l.rotation.set(-Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); legs.add(l); }
  { const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.05), dark), n = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.06, 12).rotateX(Math.PI / 2), dark); n.position.z = 0.05; legs.add(b, n); }
  legs.visible = false; scene.add(legs);
  const EYE_ON = 1.35;                       // m: how high it stands
  function putStand(m, y, c) {
    const g = world.height(m.x, m.z);
    stand = Object.assign(newStand({ x: m.x, y: g + EYE_ON, z: m.z, yaw: m.yaw, pitch: Math.max(-0.6, Math.min(0.6, m.pitch)) }), { mm: m.mm, cam: c });
    legs.position.set(stand.x, stand.y, stand.z); legs.rotation.set(0, stand.yaw, 0); legs.visible = true;
    toast(`On the tripod: ${SHOTS} pictures. Ride through the middle of it, or stand there.`, 4);
    stopAll();
  }
  function packStand(words) { stand = null; legs.visible = false; if (words) toast(words, 2.5); }
  // Every frame of being out and about, just before it is drawn. who: on foot, { x, z }, else null for the bike.
  function standFrame(dt, who) {
    if (!stand || mode) return;
    const o = who ?? bike, y = who ? world.height(who.x, who.z) : bike.y, v = who ? Math.hypot(who.x - (stand.px ?? who.x), who.z - (stand.pz ?? who.z)) / Math.max(dt, 1e-3) : Math.hypot(bike.vx, bike.vz);
    stand.px = o.x; stand.pz = o.z;
    if (Math.hypot(o.x - stand.x, o.z - stand.z) > FARTHEST) return packStand('The camera and the tripod are back in the bag.');
    const c = stand.cam, fov = fovFor(stand.mm);
    if (!standStep(stand, dt, inPicture(stand, [o.x, y + 0.9, o.z], 1.75, fov, ratio(c)), v)) return;
    const keep = { p: camera.position.clone(), q: camera.quaternion.clone(), fov: camera.fov, frame: camera.frame }, r = (() => { const W = innerWidth, H = innerHeight, h = Math.min(H * 0.9, W * 0.9 / ratio(c)), w = h * ratio(c); return { x: (W - w) / 2, y: (H - h) / 2, w, h }; })();
    camera.position.set(stand.x, stand.y, stand.z); camera.fov = fov; camera.frame = r.h / 0.9 / innerHeight; legs.visible = false;
    camera.updateProjectionMatrix();
    camera.lookAt(stand.x + Math.sin(stand.yaw) * Math.cos(stand.pitch), stand.y + Math.sin(stand.pitch), stand.z + Math.cos(stand.yaw) * Math.cos(stand.pitch));
    camera.updateMatrixWorld();
    const id = loaded(state);
    shoot({ look: id ? FILMS[id].look ?? id : c.look, crop: r, kind: 'camera', seen: look(ratio(c)), camera: c, film: id, tripod: true });
    camera.position.copy(keep.p); camera.quaternion.copy(keep.q); camera.fov = keep.fov; camera.frame = keep.frame; legs.visible = true;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    if (stand.left <= 0) packStand('That was the last one. The camera is back in the bag.');
  }

  // Binoculars: walk and look as with the camera; a bird held in the middle for a moment is named and goes on the life list.
  function glassFrame(dt, I) {
    const m = mode, g = glassOf(state);
    live.tick(dt, m.x, m.z);
    if (g.zoom) m.zoom = Math.max(g.zoom[0], Math.min(g.zoom[1], m.zoom * Math.exp(-I.zoom * 1.1 * dt + I.wheel * 0.06)));   // how much is seen across it: the scope's zoom
    if (g.legs) I.mx = I.mz = 0;              // on its legs: you look round, and don't walk with it
    const view = g.fov * m.zoom, zoomK = view / 45;
    m.yaw -= (I.lx * 1.7 * dt + I.mouseX * 0.0025) * zoomK;
    m.pitch = Math.max(-1.3, Math.min(1.3, m.pitch + (I.ly * 1.2 * dt - I.mouseY * 0.0025) * zoomK));
    const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), mag = Math.min(1, Math.hypot(I.mx, I.mz)), s = WALK * 0.6 * dt;
    if (mag > 0.05) {
      const nx = m.x + (fx * I.mz - fz * I.mx) / Math.max(1, Math.hypot(I.mx, I.mz)) * s, nz = m.z + (fz * I.mz + fx * I.mx) / Math.max(1, Math.hypot(I.mx, I.mz)) * s;
      if (Math.hypot(nx - bike.x, nz - bike.z) <= 150 && !world.blocked(nx, nz) && world.surfaceAt(nx, nz) !== 'water') { m.x = nx; m.z = nz; m.steps += s * mag; }
    }
    // Hand-held: the view sways a little (more walking), more with cheap glass.
    m.sway += dt;
    const k = g.shake * (1 + 2 * mag) * zoomK * 0.012, sy = Math.sin(m.sway * 1.3) * k + Math.sin(m.sway * 3.1) * k * 0.4, sp = Math.sin(m.sway * 1.7 + 1) * k * 0.8;
    const y = world.height(m.x, m.z) + EYE + Math.sin(m.steps * 5.5) * 0.02 * mag, yaw = m.yaw + sy, pitch = m.pitch + sp;
    camera.position.set(m.x, y, m.z);
    camera.fov = view; camera.frame = glassR() / 0.44 / innerHeight;
    camera.updateProjectionMatrix();
    camera.lookAt(m.x + Math.sin(yaw) * Math.cos(pitch), y + Math.sin(pitch), m.z + Math.cos(yaw) * Math.cos(pitch));
    // The bird nearest the middle, if it is big enough to make out and not behind a trunk.
    const birds = look(innerWidth / innerHeight).filter(q => q.kind === 'bird' && q.fill >= 0.02 && q.off < 0.4).sort((a, b) => a.off - b.off);
    const b = birds[0], list = state.birds ?? {};
    if (b && b.id === m.target) m.hold += dt; else { m.target = b?.id; m.hold = 0; }
    if (b && m.hold >= g.hold) {
      if (!m.named?.has(b.id)) { (m.named ??= new Set()).add(b.id); spotted(b.id); }
      seenEl.innerHTML = `<b>${b.name}</b> · ${US.feet(b.dist)}${list[b.id]?.seen ? ' · ✓ on your life list' : ''}<br><span style="color:#e5e7eb;font-weight:500">${SPECIES[b.id].marks}</span>`;
    } else seenEl.textContent = b ? `A bird${'.'.repeat(1 + Math.min(3, Math.floor(m.hold / g.hold * 4)))} hold it steady` : '';
    if ((m.squeak -= dt) <= 0 && I.hit.shoot && hasKit(state, 'squeaker')) {
      m.squeak = 6;
      const n = live.squeak?.(m.x, m.z) ?? 0;
      toast(n ? `${n === 1 ? 'Somebody comes' : 'A few come'} over to see who that is.` : 'Nobody near is that curious.', 2);
    }
    titleEl.textContent = `${g.name}${g.zoom ? ` · ${Math.round(48 / view)}x` : ''}${document.pointerLockElement || I.pad ? '' : ' · click the view to look with the mouse'}`;
    const keys = I.pad ? ['◯', 'L stick', 'R stick', '△'] : ['Esc', 'WASD', 'Mouse', 'C'];
    foot([g.legs ? { k: I.pad ? 'L1 R1' : 'Z X', what: 'Zoom' } : { k: keys[1], what: 'Walk' }, { k: keys[2], what: 'Look' }, { what: 'Hold a bird in the middle to name it' }, hasKit(state, 'squeaker') && { k: I.pad ? '✕' : 'Space', what: 'Squeak' }, '|', { k: keys[3], what: 'Album' }, { k: keys[0], what: 'Put away', go: true }]);
    if (I.hit.triangle || I.hit.down) return openAlbum();
    if (I.hit.back) stopAll();
  }
  // What the camera sees now, for the viewfinder and the field guide (lens.js).
  function look(aspect = 1.5) {
    const f = camera.getWorldDirection(new THREE.Vector3()), u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    return framed({ at: camera.position.toArray(), fwd: f.toArray(), up: u.toArray(), fov: camera.frame ? camera.fov : camera.getEffectiveFOV(), aspect }, subjects(), (a, b) => lineClear(world, a, b));
  }

  // ---- Taking the picture ----
  const tickOf = () => click();
  function click() {                    // a shutter: two short ticks of noise
    try {
      const ctx = context(), n = Math.floor(ctx.sampleRate * 0.12), buf = ctx.createBuffer(1, n, ctx.sampleRate), x = buf.getChannelData(0);
      for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; x[i] = (Math.random() * 2 - 1) * (Math.exp(-t * 300) + (t > 0.07 ? Math.exp(-(t - 0.07) * 260) * 0.7 : 0)); }
      const src = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = 0.25 * (state.settings.volume ?? 1) ** 2;
      src.buffer = buf; src.connect(g).connect(speakers()); src.start();
    } catch { /* no sound */ }
  }
  // tripod: it took this by itself, while you were out in front of it; from: a picture already made (the pinhole's), in place of what the camera sees.
  function shoot({ look: lookId, crop, kind, seen = [], camera: cam, film = null, tripod = false, from = null }) {
    if (!from) renderer.render(scene, camera);     // the picture is drawn now, while the frame is still in the canvas
    const src = from ?? renderer.domElement, k = src.width / innerWidth;
    const r = from ? { x: 0, y: 0, w: src.width, h: src.height } : crop ? { x: crop.x * k, y: crop.y * k, w: crop.w * k, h: crop.h * k } : { x: 0, y: 0, w: src.width, h: src.height };
    const scale = Math.min(1, 2400 / r.w), W = Math.round(r.w * scale), H = Math.round(r.h * scale);
    const out = document.createElement('canvas');
    out.width = W; out.height = H;
    const ctx = out.getContext('2d'), L = LOOKS[lookId] ?? LOOKS.none;
    if ('filter' in ctx) ctx.filter = !L.mix && L.filter || 'none';
    ctx.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, W, H);
    if ('filter' in ctx) ctx.filter = 'none';
    if (L.mix) { const img = ctx.getImageData(0, 0, W, H), d = img.data; for (let i = 0; i < d.length; i += 4) [d[i], d[i + 1], d[i + 2]] = mixed(L.mix, d[i], d[i + 1], d[i + 2]); ctx.putImageData(img, 0, 0); }
    if (L.leak) {                       // light got in: a glow off one side, somewhere else every time
      const s = Math.random() < 0.5, y = H * Math.random(), R = W * (0.25 + Math.random() * 0.35), lg = ctx.createRadialGradient(s ? 0 : W, y, 0, s ? 0 : W, y, R);
      lg.addColorStop(0, 'rgba(255,190,90,.85)'); lg.addColorStop(0.45, 'rgba(255,90,40,.45)'); lg.addColorStop(1, 'rgba(255,40,40,0)');
      ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    }
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) / 2);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${L.vignette})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    if (L.grain) {                      // film grain
      const img = ctx.getImageData(0, 0, W, H), d = img.data, a = L.grain * 255;
      for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * a; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
      ctx.putImageData(img, 0, 0);
    }
    const now = new Date();
    if (L.stamp) {                      // the orange date a disposable prints in the corner
      ctx.font = `bold ${Math.round(H * 0.04)}px "Courier New", monospace`;
      ctx.fillStyle = 'rgba(255,140,40,.92)'; ctx.shadowColor = 'rgba(255,90,0,.8)'; ctx.shadowBlur = H * 0.006;
      ctx.textAlign = 'right';
      ctx.fillText(`'${String(now.getFullYear()).slice(2)} ${now.getMonth() + 1} ${now.getDate()}`, W * 0.95, H * 0.93);
      ctx.shadowBlur = 0;
    }
    const cr = credit?.();
    if (cr) {                           // the map data's credit, small, as the screen carries it
      ctx.font = `${Math.max(9, Math.round(H * 0.014))}px system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fillText(cr, H * 0.015, H - H * 0.015);
    }
    if (!tripod) flash.style.transition = 'none', flash.style.opacity = 0.85;
    if (!tripod) requestAnimationFrame(() => { flash.style.transition = 'opacity .35s'; flash.style.opacity = 0; });
    click();
    let legend = false;                 // a legend in the picture (legends.js): main.js says so, and the photo is one to take home
    const words = caption(seen), entries = kind === 'camera' ? newEntries(seen, state.guide ?? {}) : [];
    const thumbC = document.createElement('canvas'), tw = 320;
    thumbC.width = tw; thumbC.height = Math.round(tw * H / W);
    thumbC.getContext('2d').drawImage(out, 0, 0, thumbC.width, thumbC.height);
    const thumb = thumbC.toDataURL('image/jpeg', 0.72);
    legend = legends(seen, thumb, `${now.getTime()}`);
    const face = cam?.print && !tripod && seen.find(q => q.kind === 'person' && q.dist < 7);   // whoever is in it, near enough to hand it to
    if (cam?.print) showPrint(thumb, words || 'Untitled', { slow: true, to: face?.name, low: tripod }); else if (tripod) showPrint(thumb, words, { low: true });
    out.toBlob(blob => {
      const p = { id: `${now.getTime()}`, t: now.getTime(), map: mapId, caption: (words || (kind === 'camera' ? `With the ${said(cam)}.` : 'Photo mode.')) + (film ? ` On ${FILMS[film].short}.` : ''), blob, thumb };
      album.put(p).then(() => { state.photos = (state.photos || 0) + 1; kept(p); save(); }).catch(() => toast('The picture could not be kept: this browser has no room for it.'));
    }, 'image/jpeg', 0.92);
    if (film && wound(state) <= 0) { setLook(filmLook()); setTimeout(() => toast(`That was the last of ${FILMS[film].name === FILMS.expired.name ? 'it' : `the ${FILMS[film].short}`}. The camera's own film is back in it.`, 3), 2600); }
    if (kind === 'camera') {
      shot?.(seen);                  // main.js: a photo someone asked for (quests.js)
      state.guide ??= {};
      for (const s of seen) { const key = s.kind === 'cat' ? `cat:${s.name}` : s.kind; if (s.fill >= GOOD_FILL) state.guide[key] = (state.guide[key] || 0) + 1; }
      if (entries.length) {
        const pay = entries.reduce((n, e) => n + e.pay, 0);
        earn(pay, `Field guide: ${entries.map(e => e.name).join(', ')}. ${guideCount()}.`);
      } else if (!legend && !tripod && !cam.print) toast(words ? `${words} In the album.` : 'In the album.', 2.5);
      for (const s of seen) if (s.kind === 'bird') spotted(s.id);   // a bird in a picture goes on the life list (birds.js)
    } else if (!legend) toast('In the album.', 1.5);
  }
  function guideCount() {
    const g = state.guide ?? {}, kinds = Object.keys(GUIDE).filter(k => g[k]).length, cat = Object.keys(g).filter(k => k.startsWith('cat:')).length;
    return `${kinds}/${Object.keys(GUIDE).length} animals, ${cat} cat${cat === 1 ? '' : 's'}`;
  }

  // ---- The album ----
  async function openAlbum() {
    const back = mode;
    if (document.pointerLockElement) document.exitPointerLock();
    mode = { kind: 'album', back, list: [], at: 0, big: false };
    document.body.classList.add('photo');
    albumEl.hidden = false;
    for (const e of [bar, titleEl, seenEl, frameEl]) e.hidden = true;
    albumEl.innerHTML = '<h2>Photo album</h2><div>Opening…</div>';
    try { mode.list = await album.all(); } catch { mode.list = []; }
    if (mode?.kind === 'album') drawAlbum();
  }
  function closeAlbum() {
    const back = mode.back;
    albumEl.hidden = true;
    if (!back) return stopAll();
    mode = back;
    if (mode.kind === 'camera') enterCamera();
    else { titleEl.hidden = false; bar.hidden = mode.kind === 'photo' && !helpShown; }
  }
  function drawAlbum(padUsed) {
    const m = mode, wall = (state.wall ?? []).filter(w => w.photo).map(w => w.photo);
    padUsed ??= m.pad; m.pad = !!padUsed;
    const g = padUsed ? ['✕', '◯', '△', '□', 'R1'] : ['Enter', 'Esc', 'H', 'S', 'Delete'];
    const here = m.list;                 // every map's: the rider carries one album (saves.js)
    m.shown = here;
    m.at = Math.max(0, Math.min(here.length - 1, m.at));
    const cur = here[m.at];
    const down = albumEl.querySelector('.grid')?.scrollTop ?? 0;
    albumEl.innerHTML = `<h2>Photo album</h2><p>${here.length} picture${here.length === 1 ? '' : 's'} · ${wall.length} of ${WALL} on the garage wall · field guide ${guideCount()}</p>`
      + `<div class="grid">${here.map((p, i) => `<figure data-i="${i}" class="${i === m.at ? 'on' : ''}"><img src="${p.thumb}">${wall.includes(p.id) ? '<span class="pin">📌</span>' : ''}<figcaption>${p.caption}</figcaption></figure>`).join('') || `<p class="none">Nothing in it yet. ${padUsed ? 'Press L3' : 'Press P'} while you ride to stop the world and take a picture.</p>`}</div>`
      + `<div class="legend">${legend([cur && { k: g[0], what: m.big ? 'Back to all' : 'Look closer', act: 'big', main: true }, cur && { k: g[2], what: wall.includes(cur.id) ? 'Take it off the wall' : 'Hang in the garage', act: 'hang' }, cur && { k: g[3], what: 'Save as a file', act: 'save' }, cur && { k: g[4], what: m.confirm === cur.id ? 'Delete it? Once more' : 'Delete', act: 'del', lit: m.confirm === cur.id }, '|', { k: g[1], what: m.big ? 'Back' : 'Close', act: 'close', go: true }])}</div>`;
    albumEl.querySelector('.grid').scrollTop = down;
    if (m.big && cur) {
      const big = document.createElement('div');
      big.className = 'big';
      big.innerHTML = `<img src="${cur.thumb}"><p>${cur.caption.replace(/\.$/, "")} · ${new Date(cur.t).toLocaleDateString()}</p>`;
      albumEl.append(big);
      const url = URL.createObjectURL(cur.blob);
      big.querySelector('img').src = url;
      big.querySelector('img').onload = () => URL.revokeObjectURL(url);
      big.onclick = () => { m.big = false; drawAlbum(); };
    }
    albumEl.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  }
  albumEl.addEventListener('click', e => {
    const m = mode;
    if (m?.kind !== 'album') return;
    const fig = e.target.closest('figure'), a = e.target.closest('[data-do]')?.dataset.do;
    if (fig) { const i = +fig.dataset.i; if (i === m.at) m.big = true; m.at = i; drawAlbum(); }
    if (a) albumDo(a);
  });
  function albumDo(a) {
    const m = mode, cur = m.shown?.[m.at];
    if (a === 'close') { if (!m.big) return closeAlbum(); m.big = false; return drawAlbum(); }
    if (a === 'big') { m.big = !m.big; return drawAlbum(); }
    if (!cur) return;
    if (a === 'hang') {
      const wall = state.wall ??= [], on = wall.findIndex(w => w.photo === cur.id);
      if (on >= 0) wall.splice(on, 1);
      else {
        if (wall.filter(w => w.photo).length >= WALL) { toast(`The garage wall holds ${WALL} pictures. Take one down first.`); return; }
        wall.push({ id: `photo-${cur.id}`, photo: cur.id, thumb: small(cur), name: cur.caption.replace(/[,.].*$/, ''), caption: cur.caption,
          date: new Date(cur.t).toISOString().slice(0, 10), at: Math.round(state.odo ?? 0) });
        wall.splice(0, Math.max(0, wall.length - GARAGE_WALL));   // the garage's wall holds 24 in all (garage.js); the oldest comes down
        toast('Hung on the garage wall, by the door.', 2.5);
      }
      save();
      hangWall();
    }
    if (a === 'save') {
      const url = URL.createObjectURL(cur.blob), link = document.createElement('a');
      link.href = url; link.download = `altbike-${new Date(cur.t).toISOString().slice(0, 19).replace(/[:T]/g, '-')}.jpg`;
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
    if (a === 'del') {
      if (!m.confirm || m.confirm !== cur.id) { m.confirm = cur.id; drawAlbum(); return; }
      album.del(cur.id).then(() => {
        m.list = m.list.filter(p => p.id !== cur.id);
        if (state.wall?.some(w => w.photo === cur.id)) { state.wall = state.wall.filter(w => w.photo !== cur.id); save(); hangWall(); }
        drawAlbum();
      });
      return;
    }
    drawAlbum();
  }
  function albumFrame(I) {
    const m = mode, n = m.shown?.length ?? 0, cols = Math.max(1, Math.floor((albumEl.querySelector('.grid')?.clientWidth || 800) / 210));
    if (I.pad && !m.pad) drawAlbum(true);
    let moved = 0;
    if (I.hit.left) moved = -1; if (I.hit.right) moved = 1; if (I.hit.up) moved = -cols; if (I.hit.down) moved = cols;
    if (moved && n) { m.at = Math.max(0, Math.min(n - 1, m.at + moved)); m.confirm = null; drawAlbum(I.pad); }
    if (I.hit.shoot) { m.big = !m.big; drawAlbum(I.pad); }
    if (I.hit.triangle || I.hit.hang) albumDo('hang');
    if (I.hit.square || I.hit.save) albumDo('save');
    if (I.hit.r1 || I.hit.del) albumDo('del');
    if (I.hit.back) { if (m.big) { m.big = false; drawAlbum(I.pad); } else closeAlbum(); }
  }

  // A small copy of a picture to hang (kept in the save, about 15 kB): the album's thumbnail.
  const small = p => p.thumb;
  // ---- The garage wall: pictures hung by the door ----
  const wallGroup = new THREE.Group();
  scene.add(wallGroup);
  const frameMat = new THREE.MeshLambertMaterial({ color: 0x3b2a1a });
  function hangWall() {
    for (const o of [...wallGroup.children]) { wallGroup.remove(o); o.traverse(q => { q.geometry?.dispose(); if (q.material !== frameMat) { q.material?.map?.dispose(); q.material?.dispose(); } }); }
    const hung = (state.wall ?? []).filter(w => w.photo && w.thumb).slice(-WALL), g = world.GARAGE, b = world.BUILDINGS[3];
    if (!hung.length || !g || !b) return;
    const [fx, fz] = g.face, half = (fx ? b.d : b.w) / 2, ax = -fz, az = fx;   // along the wall
    // Two rows of up to four, beside the door (a metre and a half either side of it is left clear).
    const spots = [];
    for (const row of [1.85, 1.2]) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) spots.push([s * Math.min(half - 0.55, 1.25 + k * 0.95), row]);
    const loader = new THREE.TextureLoader();
    for (let i = 0; i < hung.length && i < spots.length; i++) {
      const p = hung[i];
      const [along, up] = spots[i], x = g.door[0] + ax * along + fx * 0.04, z = g.door[1] + az * along + fz * 0.04, y = world.height(g.door[0], g.door[1]) + up;
      const tex = loader.load(p.thumb, t => { const a = t.image.width / t.image.height, w = Math.min(0.75, 0.5 * a); hold.scale.set(w / 0.75, w / a / 0.5, 1); });   // square and long pictures keep their shape
      tex.colorSpace = THREE.SRGBColorSpace;
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.5), new THREE.MeshLambertMaterial({ map: tex }));
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 0.03), frameMat);
      pic.position.z = 0.017;
      const hold = new THREE.Group();
      hold.add(back, pic);
      hold.position.set(x, y, z);
      hold.rotation.y = Math.atan2(fx, fz);
      wallGroup.add(hold);
    }
  }
  let wallNow = (state.wall ?? []).filter(w => w.photo).map(w => w.id).join();
  hangWall();

  function stopAll() {
    const was = mode;
    mode = null;
    chrome(false);
    albumEl.hidden = true;
    camera.fov = 58; camera.frame = 0;
    camera.updateProjectionMatrix();
    const cam = [was, was?.back, was?.from].find(m => m?.kind === 'camera');
    if (cam && backTo) { const f = backTo; backTo = null; f({ x: cam.x, z: cam.z, yaw: cam.yaw }); }   // back on foot, where you put it away
    else if (cam) setRider(true);
    poseBike(mesh(), bike, false, 0.02);
    lightAt(bike.x, bike.y, bike.z);
    live.sky?.();
    live.resume?.();
  }

  return {
    busy: () => !!mode,
    camerasOf: () => camerasOf(state),
    // Every frame of riding: keep it for the replay. A crash, fast travel or a chairlift cuts it.
    record(t, b, pedalling) {
      replay.push(t, b, pedalling);
      const hung = (state.wall ?? []).filter(w => w.photo).map(w => w.id).join();   // taken down in the garage tab, or come down off a full wall
      if (hung !== wallNow) { wallNow = hung; hangWall(); }
    },
    cut: () => replay.cut(),
    stand: standFrame, standing: () => stand, aim: (yaw, pitch) => { if (mode?.kind === 'camera') Object.assign(mode, { yaw, pitch }); },   // aim: for tests
    // P on foot, or the bag: photo mode, the world stopped where it is.
    photo: () => { if (!mode) startPhoto(null); },
    replay: () => { if (!mode) startReplay(); },
    camera: (at, back, opts) => !mode && takeCamera(at, back, opts),
    album: () => { if (!mode) openAlbum(); },
    // A key pressed while one of these is open (the game passes them all here then).
    key(e) {
      if (e.repeat) return;
      if (mode?.kind === 'album') {
        const a = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'shoot', Space: 'shoot', Escape: 'back', KeyH: 'hang', KeyS: 'save', Delete: 'del', Backspace: 'del' }[e.code];
        if (a) pressed.add(a);
        return;
      }
      const a = mode?.kind === 'replay' ? { ...KEYS, KeyP: 'square', BracketLeft: 'left', BracketRight: 'right' }[e.code] : KEYS[e.code];
      if (a) pressed.add(a);
    },
    // A frame while one of these is open: pad is the raw controller (or null), keys the keys held.
    frame(dt, pad, keys) {
      const I = read(pad, keys);
      if (mode.kind === 'photo') photoFrame(dt, I);
      else if (mode?.kind === 'replay') replayFrame(dt, I);
      else if (mode?.kind === 'camera') cameraFrame(dt, I);
      else if (mode?.kind === 'album') albumFrame(I);
      if (mode?.kind === 'album' && mode.back?.kind === 'camera') live.tick(dt, mode.back.x, mode.back.z);
      renderer.render(scene, camera);
    },
    hangWall,
  };
}
