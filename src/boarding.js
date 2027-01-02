// Downhill longboarding, the game (Finn, 2026-12-26: "prototype me a downhill longboarding mini game"; "I used to be sponsored and dedicated years of
// myself to this"): the hill drawn, the controller and keys read, the camera, the numbers on screen, the menu and its feel dials. The page opens straight
// into it with ?board in the address (index.html), with none of the islands loaded. board.js is how it rides, boardhill.js the road, boardlook.js the
// rider and board, boardsound.js what you hear. A prototype: one hill, two sets of wheels, no shop, no story. docs/longboard.md.
import './unspeckle.js';
import * as THREE from 'three';
import { makeHill, makeStreet, makeLand, HALF, SHOULDER, START } from './boardhill.js';
import { newBoard, step, speed, angle, switched, heelside, autopilot, shoulders, trigger, fitted, WHEELS, FEEL, BOARD, BOARDS } from './board.js';
import { buildBoard, buildRider, poseAll, buildLines, boardFrame, thaneOf } from './boardlook.js';
import { setupOf, part } from './boardparts.js';
const bestKey = () => (set.place === 'street' ? 'street ' : '') + (b?.W.part ?? b?.wheels ?? set.wheels);
import { createBoardSound } from './boardsound.js';
import { createBoardHand } from './boardhand.js';
import { createBoardFx } from './boardfx.js';
import { MPH, FT, MI } from './units.js';
import { seen as padSeen } from './pad.js';

const Q = new URLSearchParams(location.search), TEST = Q.has('test'), DEMO = Q.has('demo');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), D = Math.PI / 180;
const KEY = 'altbike.board' + (TEST ? '?test' : '');

// ---- What is kept: wheels, stance, the feel dials, best times. Its own, apart from the game's saves. ----
// [id, name, least, most, what it does]
const DIALS = [
  ['grip', 'Wheel grip', 0.7, 1.4, 'How hard you can carve before the wheels let go.'],
  ['slide', 'Slide bite', 0.6, 1.5, 'How fast a slide takes speed off. Low is icy and goes on for ever.'],
  ['back', 'Bring-back', 0.5, 2, 'How fast the board comes back straight when you let the slide stick go.'],
  ['catch', 'Staying on', 0.6, 1.8, 'How rough a hook-up you can ride out. Low throws you for less.'],
  ['quick', 'Lean quickness', 0.5, 2, 'How fast the board tips into a carve.'],
  ['loose', 'Truck stability', 0.6, 1.6, 'How fast you can go stood up before the wobbles start.'],
  ['drag', 'Air drag', 0.6, 1.5, 'Lower and the hill is faster.'],
  ['pop', 'Ollie height', 0.6, 1.6, 'How high the tail pops you. The cruiser and the park board only.'],
];
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } })();
const set = { wheels: WHEELS[saved.wheels] ? saved.wheels : 'freeride', goofy: !!saved.goofy, feel: { ...FEEL, ...saved.feel }, best: saved.best || {}, dial: 0, volume: saved.volume ?? 0.7, rumble: saved.rumble !== false, marks: saved.marks !== false, mine: saved.mine !== false, board: BOARDS[saved.board] ? saved.board : 'downhill', place: saved.place === 'street' ? 'street' : 'hill', front: saved.front >= 30 && saved.front <= 52 ? saved.front : 46, rear: saved.rear >= 20 && saved.rear <= 52 ? saved.rear : 46 };
const trucks = () => { BOARD.front = set.front * Math.PI / 180; BOARD.rear = set.rear * Math.PI / 180; };
trucks();
// Finn's dials of 2026-12-27 are the standard now (board.js), so a dial saved before then is turned back by as much, once: his own come out at 100%,
// and nobody's board changes under them twice. (As settleLegs in saves.js does for the bike's strength.)
const SETTLED = { grip: 1.4, slide: 1.3, back: 1.3, catch: 1.45, quick: 0.6, loose: 1.35 };
const settle = !saved.settled && !!saved.feel;
if (settle) for (const id in SETTLED) if (Number(saved.feel[id]) && Number(saved.feel[id]) !== 1) set.feel[id] = Math.round(Number(saved.feel[id]) / SETTLED[id] * 20) / 20;
for (const [id, , lo, hi] of DIALS) set.feel[id] = clamp(Number(set.feel[id]) || 1, lo, hi);
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ wheels: set.wheels, goofy: set.goofy, feel: set.feel, settled: 1, best: set.best, volume: set.volume, rumble: set.rumble, marks: set.marks, mine: set.mine, front: set.front, rear: set.rear, board: set.board, place: set.place })); } catch { /* private window */ } };
if (settle) keep();
const feelLine = () => { const off = DIALS.filter(([id]) => set.feel[id] !== 1); return `My longboard feel (${BOARDS[set.board].name}, ${b?.W.name ?? WHEELS[set.wheels].name} wheels, ${set.goofy ? 'goofy' : 'regular'}, trucks ${b ? Math.round(b.kit.front / D) : set.front}/${b ? Math.round(b.kit.rear / D) : set.rear}): ${off.length ? off.map(([id, name]) => `${name} ${Math.round(set.feel[id] * 100)}%`).join(', ') + '. The rest at 100%.' : 'everything at 100%, as it came.'}`; };
// The rider is the one you are in the game: clothes and looks from the save, read and never written. A helmet goes on whatever else: a full-face down the pass (2026-12-27), the skate lid on Easy Street.
// The parts on your boards in the game (boardparts.js), read from the same save: this page rides them too, unless the menu says as it came.
const parts = (() => { try { return { boardParts: JSON.parse(localStorage.getItem('altbike.rider' + (TEST ? '?test' : '')) || 'null')?.boardParts }; } catch { return {}; } })();
const setup = () => set.mine ? setupOf(parts, set.board) : {}, fittedOn = () => Object.values(setupOf(parts, set.board)).map(id => part(id)).map(p => `${p.brand} ${p.name}`);
const LID = set.place === 'street' ? 'pro-tec' : 'tsg-pass';
const who = (() => { try { const r = JSON.parse(localStorage.getItem('altbike.rider') || 'null'); return { kit: { ...r?.kit, head: LID, hands: r?.kit?.hands && r.kit.hands !== 'none' ? r.kit.hands : 'work-gloves' }, look: r?.look, now: r?.now };   /* and leather gloves under the pucks, if the hands are bare (2026-12-27) */ } catch { return { kit: { head: LID, hands: 'work-gloves' } }; } })();

// ---- The page ----
document.title = set.place === 'street' ? 'AltBike · Easy Street' : 'AltBike · Kingpin Pass';
document.body.replaceChildren();
document.body.className = 'boarding';
const css = document.createElement('style');
css.textContent = `
  body.boarding { margin: 0; overflow: hidden; background: #cfe3ee; font: 15px system-ui, -apple-system, sans-serif; color: #f7f1e3; cursor: default; user-select: none; -webkit-user-select: none; }
  body.boarding canvas { position: fixed; inset: 0; width: 100vw; height: 100vh; display: block; }
  .lb { position: fixed; text-shadow: 0 1px 3px #000a; pointer-events: none; z-index: 5; }
  #lb-speed { left: 50%; bottom: 26px; transform: translateX(-50%); text-align: center; font-weight: 700; font-size: 54px; line-height: 1; font-variant-numeric: tabular-nums; }
  #lb-speed small { display: block; font-size: 13px; font-weight: 600; letter-spacing: .16em; opacity: .85; }
  #lb-clock { left: 22px; top: 18px; font-size: 26px; font-weight: 700; font-variant-numeric: tabular-nums; }
  #lb-clock small { display: block; font-size: 13px; font-weight: 500; opacity: .9; margin-top: 2px; }
  #lb-slide { left: 50%; bottom: 112px; transform: translateX(-50%); text-align: center; font-size: 19px; font-weight: 650; white-space: nowrap; transition: opacity .25s; }
  #lb-slide b { font-size: 30px; font-variant-numeric: tabular-nums; }
  #lb-slide small { display: block; font-size: 13px; font-weight: 500; opacity: .9; }
  #lb-sign { left: 50%; top: 16%; transform: translateX(-50%); font-size: 30px; font-weight: 750; letter-spacing: .04em; transition: opacity .5s; opacity: 0; text-align: center; white-space: nowrap; }
  #lb-sign small { display: block; font-size: 15px; font-weight: 500; letter-spacing: 0; }
  #lb-keys { left: 22px; bottom: 18px; font-size: 12.5px; line-height: 1.55; opacity: .88; white-space: pre; }
  #lb-dial { right: 22px; top: 18px; text-align: right; font-size: 13px; line-height: 1.45; }
  #lb-dial b { font-size: 15px; }
  #lb-wobble { left: 50%; top: 30%; transform: translateX(-50%); font-size: 17px; font-weight: 650; opacity: 0; transition: opacity .2s; white-space: nowrap; }
  #lb-menu { position: fixed; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; background: #1418; }
  #lb-menu[hidden] { display: none; }
  #lb-menu .card { background: #f7f1e3; color: #3a2c1c; border-radius: 16px; padding: 20px 22px 16px; width: min(560px, calc(100vw - 28px)); max-height: calc(100vh - 28px); overflow-y: auto; box-shadow: 0 12px 40px #0006; }
  #lb-menu h2 { margin: 0 0 2px; font-size: 22px; } #lb-menu h3 { margin: 12px 0 4px; font-size: 11.5px; letter-spacing: .14em; text-transform: uppercase; color: #9a7a52; }
  #lb-menu p { margin: 0 0 8px; font-size: 13.5px; line-height: 1.4; color: #6b553a; }
  #lb-menu .row { display: flex; justify-content: space-between; gap: 12px; padding: 6px 10px; border-radius: 8px; font-size: 15px; cursor: pointer; }
  #lb-menu .row.on { background: #e9d9b8; } #lb-menu .row b { font-weight: 650; white-space: nowrap; } #lb-menu .row.set b { color: #b4532a; }
  #lb-menu .says { min-height: 2.6em; margin-top: 8px; font-size: 13px; color: #6b553a; }
  #lb-touch { position: fixed; inset: 0; z-index: 4; display: none; } body.touching #lb-touch { display: block; } body.touching #lb-keys { display: none; }
  #lb-touch i { position: absolute; bottom: 20px; width: 120px; height: 120px; border-radius: 50%; border: 2px solid #fff8; background: #fff2; }
  #lb-touch i.l { left: 24px; } #lb-touch i.r { right: 24px; }
  #lb-touch u { position: absolute; bottom: 160px; padding: 12px 16px; border-radius: 12px; background: #0006; text-decoration: none; font-weight: 650; }
`;
document.head.append(css);
const el = (id, html = '') => { const d = document.createElement('div'); d.id = id; d.className = 'lb'; d.innerHTML = html; document.body.append(d); return d; };

// ---- The scene ----
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.15;      // as the game's own
document.body.append(renderer.domElement);
const scene = new THREE.Scene(), HAZE = new THREE.Color(0xf3d9b4);
scene.fog = new THREE.Fog(HAZE, 110, 720);
const camera = new THREE.PerspectiveCamera(64, 1, 0.15, 760);
// A late, low sun: long shadows across the road, warm on the banks.
const SUN = new THREE.Vector3(-0.55, 0.42, -0.72).normalize();
const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x7a6a4a, 1.25), sun = new THREE.DirectionalLight(0xffd9a0, 2.9);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 });
sun.shadow.camera.updateProjectionMatrix();
scene.add(hemi, sun, sun.target);

const cones = new Map();
const STREET = set.place === 'street', hill = STREET ? makeStreet() : makeHill(), land = makeLand(hill, 5, 120);
const rnd = (() => { let s = 20261226; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();
const lambert = (o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
// Several plain shapes as one, each a colour: what a tree or a sign is made of.
function fuse(parts) {
  const pos = [], nor = [], col = [];
  for (const [geo, color, m] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (m) g.applyMatrix4(m);
    g.computeVertexNormals();
    const c = new THREE.Color(color);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
const at = (x, y, z, sx = 1, sy = sx, sz = sx, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));

// The sky: a dome, pale and warm low down, blue overhead, bright round the sun.
{
  const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN }, low: { value: HAZE }, high: { value: new THREE.Color(0x4f8fd0) } },
    vertexShader: 'varying vec3 d; void main() { d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 sun, low, high; varying vec3 d; void main() { vec3 n = normalize(d); float h = clamp(n.y, 0.0, 1.0); vec3 c = mix(low, high, pow(h, 0.55)); float s = max(dot(n, sun), 0.0); c += vec3(1.0, 0.72, 0.4) * (pow(s, 6.0) * 0.35 + pow(s, 400.0) * 3.0); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}',
  }));
  sky.renderOrder = -10; sky.frustumCulled = false;
  scene.add(sky);
  renderer.domElement.sky = sky;
}
// The land: one mesh, flat faces, green on the banks, bare rock where it is steep, dry by the road. And the sea the road comes down to.
{
  const { nx, nz, cell, x0, z0, y, near } = land, pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3);
  const c = new THREE.Color(), grass = new THREE.Color(0x7e9a4c), dry = new THREE.Color(0xc2b074), rock = new THREE.Color(0x9a8f80), wood = new THREE.Color(0x5f7f3e), sand = new THREE.Color(0xd9c79a);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i;
    pos[k * 3] = x0 + i * cell; pos[k * 3 + 1] = y[k]; pos[k * 3 + 2] = z0 + j * cell;
    const sx = (y[Math.min(k + 1, nx * nz - 1)] - y[Math.max(k - 1, 0)]) / (2 * cell), sz = (y[Math.min(k + nx, nx * nz - 1)] - y[Math.max(k - nx, 0)]) / (2 * cell), steep = Math.hypot(sx, sz);
    const patch = 0.5 + 0.5 * Math.sin(pos[k * 3] * 0.05) * Math.cos(pos[k * 3 + 2] * 0.043);
    c.copy(grass).lerp(wood, patch * 0.7).lerp(dry, clamp(1 - (near[k] - HALF) / 9, 0, 1) * 0.8).lerp(rock, clamp((steep - 0.55) / 0.35, 0, 1)).lerp(sand, clamp((2.5 - y[k]) / 2, 0, 1));
    c.offsetHSL(0, 0, (rnd() - 0.5) * 0.04);
    col.set([c.r, c.g, c.b], k * 3);
  }
  // In tiles, so what is behind you or off to the side is never drawn.
  const posA = new THREE.BufferAttribute(pos, 3), colA = new THREE.BufferAttribute(col, 3), mat = lambert({ flatShading: true }), T = 28;
  for (let tj = 0; tj < nz - 1; tj += T) for (let ti = 0; ti < nx - 1; ti += T) {
    const idx = [], box = new THREE.Box3();
    for (let j = tj; j < Math.min(tj + T, nz - 1); j++) for (let i = ti; i < Math.min(ti + T, nx - 1); i++) { const a = j * nx + i; idx.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); for (const q of [a, a + nx + 1]) box.expandByPoint(new THREE.Vector3(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2])); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', posA); geo.setAttribute('color', colA); geo.setIndex(idx);
    geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); geo.boundingSphere.radius += 30;
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; scene.add(m);
  }
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshLambertMaterial({ color: 0x5f9fc0 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set((land.x0 * 2 + nx * cell) / 2, 0.6, (land.z0 * 2 + nz * cell) / 2); scene.add(sea);
}
// The road: asphalt with worn and patched stretches, a skirt down each side into the bank, white edge lines and a broken yellow one down the middle.
{
  const P = hill.P, E = HALF + SHOULDER, across = [-E - 0.6, -E, -HALF * 0.5, 0, HALF * 0.5, E, E + 0.6], pos = [], col = [], idx = [], c = new THREE.Color();
  const paint = { pos: [], col: [], idx: [] };
  const strip = (i, from, to, color, o = paint) => {         // a painted strip between two samples, from and to metres left of the middle
    const a = P[i], b = P[i + 1], n = o.pos.length / 3;
    for (const [p, s] of [[a, from], [a, to], [b, from], [b, to]]) { o.pos.push(p.x + Math.cos(p.h) * s, p.y - p.bank * s + 0.012, p.z - Math.sin(p.h) * s); o.col.push(color.r, color.g, color.b); }
    o.idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
  };
  const white = new THREE.Color(0xe9e6dc), yellow = new THREE.Color(0xe3b83a), check = new THREE.Color(0x202022);
  P.forEach((p, i) => {
    const worn = 0.5 + 0.5 * Math.sin(p.s * 0.021) * Math.sin(p.s * 0.0057 + 1), fresh = Math.sin(p.s * 0.013 + 2) > 0.82;
    across.forEach((s, k) => {
      const edge = k === 0 || k === 6;
      pos.push(p.x + Math.cos(p.h) * s, p.y - p.bank * clamp(s, -E, E) - (edge ? 1.3 : 0), p.z - Math.sin(p.h) * s);
      c.setHex(fresh ? 0x333438 : 0x55565a).lerp(new THREE.Color(0x77736c), worn * 0.5 * (k === 2 || k === 4 ? 1 : 0.55)); c.offsetHSL(0, 0, (rnd() - 0.5) * 0.02);
      if (edge) c.setHex(0x8f8266);
      col.push(c.r, c.g, c.b);
    });
    if (i < P.length - 1) {
      for (let k = 0; k < 6; k++) { const a = i * 7 + k; idx.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); }
      strip(i, HALF - 0.14, HALF, white); strip(i, -HALF, -HALF + 0.14, white);
      if (Math.floor(p.s / 3) % 3 === 0) strip(i, -0.06, 0.06, yellow);
      for (const line of [START, hill.finish]) if (Math.abs(p.s - line) < 1) for (let q = 0; q < 14; q++) if ((q + (p.s < line ? 0 : 1)) % 2) strip(i, -HALF + q * 0.5, -HALF + q * 0.5 + 0.5, line === START ? white : check); else if (line !== START) strip(i, -HALF + q * 0.5, -HALF + q * 0.5 + 0.5, white);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const road = new THREE.Mesh(geo, lambert()); road.receiveShadow = true; scene.add(road);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(paint.pos, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(paint.col, 3)); pg.setIndex(paint.idx); pg.computeVertexNormals();
  const lines = new THREE.Mesh(pg, lambert({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); lines.receiveShadow = true; scene.add(lines);
}
// Beside the road: marker posts, hay bales and arrow boards on the outside of the tight bends, an arch at the start and a banner at the finish.
{
  // Many of one thing, as few draws as can be: in patches of ground 90 m square, so a patch out of view (or out of the sun's shadow box) is not drawn.
  const many = (geo, mat, list, shadow = true) => {
    const by = new Map(), v = new THREE.Vector3();
    for (const mx of list) { v.setFromMatrixPosition(mx); const k = `${Math.floor(v.x / 90)},${Math.floor(v.z / 90)}`; if (!by.has(k)) by.set(k, []); by.get(k).push(mx); }
    for (const some of by.values()) { const m = new THREE.InstancedMesh(geo, mat, some.length); some.forEach((mx, i) => m.setMatrixAt(i, mx)); m.computeBoundingSphere(); m.castShadow = shadow; m.receiveShadow = true; scene.add(m); }
  };
  const edge = (s, side, out = 0) => { const p = hill.at(s), d = side * (HALF + SHOULDER + out); return [p.x + Math.cos(p.h) * d, p.y - p.bank * side * (HALF + SHOULDER), p.z - Math.sin(p.h) * d, p.h]; };
  const posts = [], bales = [], boards = [];
  for (let s = 6; s < hill.length; s += 14) for (const side of [1, -1]) if (hill.haySide(s) !== side) { const [x, y, z, h] = edge(s, side, 0.7); posts.push(at(x, y - 0.3, z, 1, 1, 1, h)); }
  for (const [from, to, side] of hill.hay) {
    for (let s = from; s < to; s += 1.15) { const [x, y, z, h] = edge(s, side, 0.95 + (rnd() - 0.5) * 0.1); bales.push(at(x, y + 0.2, z, 1, 1, 1, h + (rnd() - 0.5) * 0.14)); if (rnd() < 0.3) bales.push(at(x, y + 0.66, z, 1, 1, 1, h + (rnd() - 0.5) * 0.3)); }
    for (let s = from + 8; s < to - 6; s += 7) { const [x, y, z, h] = edge(s, side, 2.3); boards.push(at(x, y + 1.25, z, -side, 1, 1, h + side * Math.PI / 2)); }
  }
  many(fuse([[new THREE.BoxGeometry(0.1, 1.5, 0.05), 0xf0eee6], [new THREE.BoxGeometry(0.105, 0.18, 0.055), 0x26262a, at(0, 0.5, 0)]]), lambert(), posts);
  many(fuse([[new THREE.BoxGeometry(0.55, 0.46, 1.08), 0xd9b45a], [new THREE.BoxGeometry(0.57, 0.03, 0.03), 0x8a6a2a, at(0, 0, 0.3)], [new THREE.BoxGeometry(0.57, 0.03, 0.03), 0x8a6a2a, at(0, 0, -0.3)]]), lambert(), bales);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d'); g.fillStyle = '#f1c21b'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#1a1a1c'; g.lineWidth = 11; g.lineJoin = 'miter';
  for (const x of [8, 34]) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x + 22, 32); g.lineTo(x, 58); g.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  many(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }), boards, false);
  for (const [s, color] of [[START, 0xd9482b], [hill.finish, 0x2a2a2e]]) {
    const p = hill.at(s), parts = [];
    for (const side of [1, -1]) parts.push([new THREE.BoxGeometry(0.16, 4.2, 0.16), 0xeeeae0, at(side * (HALF + 1.1), 2.1, 0)]);
    parts.push([new THREE.BoxGeometry(HALF * 2 + 2.4, 0.75, 0.08), color, at(0, 4.1, 0)]);
    const arch = new THREE.Mesh(fuse(parts), lambert()); arch.position.set(p.x, p.y - 0.1, p.z); arch.rotation.y = p.h; arch.castShadow = true; scene.add(arch);
  }
  // What is built on the street: concrete boxes with a painted edge, and cones (each a mesh of its own, so it can go over).
  if (hill.things) {
    const boxes = [], coneGeo = fuse([[new THREE.ConeGeometry(0.11, 0.3, 8), 0xf0641e, at(0, 0.16, 0)], [new THREE.BoxGeometry(0.26, 0.02, 0.26), 0xf0641e, at(0, 0.01, 0)], [new THREE.CylinderGeometry(0.062, 0.078, 0.06, 8), 0xf4f1e8, at(0, 0.17, 0)]]);
    hill.things.forEach((t, n) => {
      if (t.cone) { const p = hill.at(t.s), m = new THREE.Mesh(coneGeo, lambert()); m.position.set(p.x + Math.cos(p.h) * t.side, p.y, p.z - Math.sin(p.h) * t.side); m.castShadow = true; scene.add(m); cones.set(n, m); return; }
      const p = hill.at((t.s0 + t.s1) / 2), mid = (t.a + t.b) / 2, long = t.s1 - t.s0, wide = t.b - t.a;
      const m = new THREE.Mesh(fuse([[new THREE.BoxGeometry(wide, t.h, long), 0xb9b6ae, at(0, t.h / 2, 0)], [new THREE.BoxGeometry(wide + 0.01, 0.035, 0.06), 0xe8b923, at(0, t.h - 0.016, -long / 2)], [new THREE.BoxGeometry(wide + 0.01, 0.035, 0.06), 0xe8b923, at(0, t.h - 0.016, long / 2)]]), lambert());
      m.position.set(p.x + Math.cos(p.h) * mid, p.y - 0.01, p.z - Math.sin(p.h) * mid); m.rotation.y = p.h; m.rotation.x = Math.atan(p.g); m.castShadow = m.receiveShadow = true; scene.add(m); boxes.push(m);
    });
  }
  // Trees and rocks, off the road: firs and round-headed ones, in drifts.
  const firs = [], rounds = [], rocks = [];
  for (let n = 0; n < 5200; n++) {
    const x = land.x0 + rnd() * (land.nx - 1) * land.cell, z = land.z0 + rnd() * (land.nz - 1) * land.cell, i = Math.round((x - land.x0) / land.cell), j = Math.round((z - land.z0) / land.cell), d = land.near[j * land.nx + i], y = land.height(x, z);
    const drift = Math.sin(x * 0.021 + 3) * Math.cos(z * 0.017) + 0.6 * Math.sin(x * 0.06 - z * 0.05);
    if (d < HALF + 5 || y < 2.2) continue;
    if (rnd() < 0.045) { rocks.push(at(x, y, z, 0.5 + rnd() * 1.6, 0.4 + rnd() * 1.1, 0.5 + rnd() * 1.6, rnd() * 6)); continue; }
    if (drift < -0.25 + (d < 26 ? 0.35 : 0)) continue;
    const sc = 0.75 + rnd() * 0.7;
    (drift > 0.5 || rnd() < 0.3 ? firs : rounds).push(at(x, y - 0.2, z, sc, sc * (0.9 + rnd() * 0.35), sc, rnd() * 6));
  }
  const cone = (r, h, y, color) => [new THREE.ConeGeometry(r, h, 6), color, at(0, y, 0)];
  const firGeo = fuse([[new THREE.CylinderGeometry(0.16, 0.24, 2.4, 5), 0x6b4a32, at(0, 1.2, 0)], cone(2.1, 3.6, 3.4, 0x3f6b3c), cone(1.6, 3.2, 5.4, 0x477544), cone(1.05, 2.8, 7.3, 0x4f7f4a)]);
  many(firGeo, lambert({ flatShading: true }), firs);
  const roundGeo = fuse([[new THREE.CylinderGeometry(0.2, 0.3, 3, 5), 0x6e5238, at(0, 1.5, 0)], [new THREE.IcosahedronGeometry(2.3, 0), 0x86a34a, at(0, 4.6, 0, 1, 0.9, 1)], [new THREE.IcosahedronGeometry(1.5, 0), 0x97b455, at(0.9, 6.0, 0.4)]]);
  many(roundGeo, lambert({ flatShading: true }), rounds);
  many(fuse([[new THREE.DodecahedronGeometry(0.8, 0), 0x9c9488]]), lambert({ flatShading: true }), rocks);
  // Close to the road (Finn approved the list, 2026-12-27: "things rushing past"): guardrail round the outside of the bends the hay does not line, trees a
  // few feet off the white line, and rock where the hill stands over the road. Dice of their own, so nothing above moves. Looks only: nothing here is hit.
  {
    const dice = (() => { let q = 20261227; return () => (q = (q * 1664525 + 1013904223) >>> 0) / 4294967296; })();
    const rails = [], stakes = [], nearFirs = [], nearRounds = [], walls = [];
    for (let q = 10; q < hill.length - 4; q += 2) {
      const p = hill.at(q), out = Math.abs(p.k) > 1 / 110 ? -Math.sign(p.k) : 0, hay = hill.haySide(q);
      if (out && hay !== out) { const [x, y, z, h] = edge(q, out, 0.55); rails.push(at(x, y + 0.55, z, 1, 1, 1, h)); if (q % 4 === 0) stakes.push(at(x, y + 0.3, z, 1, 1, 1, h)); }
      for (const side of [1, -1]) {
        if (side === out || side === hay) continue;
        const [x, , z, h] = edge(q, side, 1.7 + dice() * 2.6), y = land.height(x, z), over = land.height(...edge(q, side, 7).filter((_, i) => i !== 1 && i !== 3)) - p.y;
        if (over > 1.6 && Math.sin(q * 0.021 + side) > -0.1) { if (dice() < 0.55) walls.push(at(x, y + 0.5, z, 1.3 + dice() * 1.5, 1.2 + dice() * 1.8, 1.3 + dice() * 1.5, dice() * 6)); continue; }
        if (Math.sin(q * 0.013 + side * 2) + 0.5 * Math.sin(q * 0.051) < 0.15 || dice() > 0.3 || y < 2.2) continue;
        const sc = 0.7 + dice() * 0.55;
        (dice() < 0.6 ? nearFirs : nearRounds).push(at(x, y - 0.2, z, sc, sc * (0.9 + dice() * 0.35), sc, dice() * 6));
      }
    }
    many(fuse([[new THREE.BoxGeometry(0.05, 0.3, 2.04), 0xb9bdc2]]), lambert(), rails);
    many(fuse([[new THREE.BoxGeometry(0.09, 0.75, 0.09), 0x8d9197]]), lambert(), stakes);
    many(firGeo, lambert({ flatShading: true }), nearFirs); many(roundGeo, lambert({ flatShading: true }), nearRounds);
    many(fuse([[new THREE.DodecahedronGeometry(0.8, 0), 0x8f887d]]), lambert({ flatShading: true }), walls);
  }
}

let board = buildBoard(set.board, setup()), boardIs = '';
const rider = buildRider(who), sip = createBoardHand(scene, who.now), lines = buildLines(), fx = createBoardFx(scene);
// Wet patches (boardhill.js): darker, with a little of the sky in them. One mesh for them all.
if (hill.wet?.length) {
  const pos = [], idx = [];
  for (const w of hill.wet) for (let s = w.s0; s < w.s1; s += 2) {
    const o = pos.length / 3;
    for (const at of [s, Math.min(w.s1, s + 2)]) { const p = hill.at(at), ragged = 0.25 * Math.sin(at * 1.7); for (const d of [w.a - ragged, w.b + ragged]) pos.push(p.x + Math.cos(p.h) * d, p.y - p.bank * d + 0.02, p.z - Math.sin(p.h) * d); }
    idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xaebccb, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2.5, polygonOffsetUnits: -2.5 }));
  m.renderOrder = 1; scene.add(m);
}
// Corner entry (Finn, 2026-12-27: "corner entry please"): a bar across the road where, at the speed you are doing, the slowing down for the next tight
// bend has to start. It moves toward the bend as you slow, and goes when you are slow enough. `set.marks` turns it off. (Its numbers: guesses, unfelt.)
const brakeBar = new THREE.Mesh(new THREE.BoxGeometry(2 * HALF, 0.02, 0.9), new THREE.MeshBasicMaterial({ color: 0xffc940, transparent: true, opacity: 0.85, depthWrite: false }));
brakeBar.visible = false; brakeBar.renderOrder = 1; scene.add(brakeBar); brakeBar.name = 'brakeBar';
for (const side of [-1, 1]) { const board = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.4, 0.08), brakeBar.material); board.position.set(side * (HALF + 0.9), 1.2, 0); brakeBar.add(board); }     // and a board each side that shows over a crest, as at a race track
function cornerEntry(b, v) {
  brakeBar.visible = false;
  if (!set.marks || STREET || b.fall || v < 6) return;
  let s0 = 0, kmax = 0;
  for (let s = b.s + 4; s < b.s + 170; s += 4) { const k = Math.abs(hill.at(s).k); if (!s0 && k > 1 / 45) s0 = s; if (s0) { if (s > s0 + 50) break; kmax = Math.max(kmax, k); } }
  if (!s0) return;
  const W = b.W, vc = Math.sqrt(0.62 * W.grip * set.feel.grip * 9.81 / kmax), far = (v * v - vc * vc) / (2 * 4.2);     // a slide takes off about 0.43 g
  if (far <= 0) return;
  const at = s0 - far, late = at < b.s + 3, p = hill.at(late ? b.s + 6 : at);
  brakeBar.position.set(p.x, p.y + 0.03, p.z); brakeBar.rotation.set(0, p.h, 0); brakeBar.visible = true;
  brakeBar.material.color.setHex(late ? 0xff5a3c : at - b.s < v * 0.8 ? 0xff9a3c : 0xffc940);
}
scene.add(board, rider, lines.mesh);
// A soft dark patch under the board keeps it on the road when the sun's shadow is somewhere else.
const sound = createBoardSound();
sound.volume(set.volume);

// ---- On screen ----
const hud = { speed: el('lb-speed'), clock: el('lb-clock'), slide: el('lb-slide'), sign: el('lb-sign'), keys: el('lb-keys'), dial: el('lb-dial'), wobble: el('lb-wobble', 'Speed wobbles. Tuck, or carve it out.') };
const touchLayer = document.createElement('div'); touchLayer.id = 'lb-touch'; touchLayer.innerHTML = '<i class="l"></i><i class="r"></i><u style="left:24px">Foot</u><u style="right:24px">Tuck</u><u style="left:24px;bottom:220px" data-sip="beer">Sip</u><u style="right:24px;bottom:220px" data-sip="smoke">Drag</u>'; document.body.append(touchLayer);
const clockText = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
let signUntil = 0, slideShown = null, slideUntil = 0, usingPad = false, tipsLeft = { slide: true, wobble: true, start: true };
function sign(text, small = '', secs = 2.6) { hud.sign.innerHTML = `${text}${small ? `<small>${small}</small>` : ''}`; hud.sign.style.opacity = 1; signUntil = performance.now() + secs * 1000; }

// ---- The run ----
let gate = 0, b, ghostTop = 0, paused = false, acc = 0;
const flickState = { back: 0, since: 9, scoop: 0, key: false };
// The menu's wheels and truck angles, on the board you are on. A truck of your own keeps its own angle.
const refit = () => { const F = fitted(b.kind, b.setup, set.wheels); Object.assign(b, { wheels: F.id, W: F.W, kit: F.kit }); board.userData.thane.color.setHex(thaneOf(b)); };
const own = slot => b.kind === 'downhill' && !!b.setup?.[slot];
function restart(g = gate) {
  gate = (g + hill.gates.length) % hill.gates.length;
  const G = hill.gates[gate];
  b = newBoard(hill, G.s, G.v, { wheels: set.wheels, goofy: set.goofy, board: set.board, setup: setup() });
  const is = set.board + JSON.stringify(b.setup); if (boardIs !== is) { boardIs = is; scene.remove(board); board = buildBoard(set.board, b.setup); scene.add(board); }
  for (const m of cones.values()) m.rotation.set(0, 0, 0);
  if (gate) b.clock = null;
  lines.clear(); fx.clear(); tape.ring.length = 0; tape.cur = tape.best = null; tape.due = 0; replay = null; rider.userData.look.slide = rider.userData.look.down = 0; cam.fresh = true;
  board.userData.thane.color.setHex(thaneOf(b));
  if (STREET) sign(G.name === 'The top' ? 'Easy Street' : G.name, G.name === 'The top' ? `Things to pop onto and over. ${usingPad ? '✕' : 'Space'} to push${b.kit.pop ? `, ${usingPad ? 'right stick back, then flick it forward' : 'hold K and let go'} to ollie` : '. This board has no tail: pick the cruiser or the park board in the menu'}.` : `A push away. ${usingPad ? '△' : 'R'} for another go.`, 4.2);
  else sign(G.name === 'The top' ? 'Kingpin Pass' : G.name, G.name === 'The top' ? `${((hill.finish - START) / MI).toFixed(1)} miles, ${Math.round(hill.drop * FT)} ft down. ${usingPad ? '✕' : 'Space'} to push off.` : 'A run-up, then the bend. △ or R for another go.', 3.4);
  window.boarding.b = b;
}

// ---- Controller, keys, touch ----
const keys = new Set(), tap = new Set(), heldPad = {};
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey) return; if (!keys.has(e.code)) tap.add(e.code); keys.add(e.code); if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); sound.start(); });
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
addEventListener('pointerdown', () => sound.start());
const touch = { lean: 0, slide: 0, tuck: 0, foot: 0, ids: {} };
touchLayer.addEventListener('touchstart', e => { document.body.classList.add('touching'); sound.start(); e.preventDefault(); for (const t of e.changedTouches) { const have = document.elementFromPoint(t.clientX, t.clientY)?.dataset?.sip; if (have) { touch.sip = have; touch.ids[t.identifier] = { kind: 'sip', x: t.clientX }; continue; } const low = t.clientY > innerHeight - 150, left = t.clientX < innerWidth / 2; touch.ids[t.identifier] = { kind: low ? (left ? 'lean' : 'slide') : (left ? 'foot' : 'tuck'), x: t.clientX }; if (!low) touch[left ? 'foot' : 'tuck'] = 1; if (!low && !left && speed(b) < 3) tap.add('Space'); } }, { passive: false });
touchLayer.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { const o = touch.ids[t.identifier]; if (o && (o.kind === 'lean' || o.kind === 'slide')) touch[o.kind] = clamp((t.clientX - o.x) / 55, -1, 1); } }, { passive: false });
const touchEnd = e => { for (const t of e.changedTouches) { const o = touch.ids[t.identifier]; if (o) touch[o.kind] = 0; delete touch.ids[t.identifier]; } };
touchLayer.addEventListener('touchend', touchEnd); touchLayer.addEventListener('touchcancel', touchEnd);
if ('ontouchstart' in window && !matchMedia('(pointer: fine)').matches) document.body.classList.add('touching');

const dead = (x, d = 0.12) => Math.abs(x) < d ? 0 : Math.sign(x) * (Math.abs(x) - d) / (1 - d);
let keySlide = 0, keyLean = 0;
function readInput(dt) {
  const pad = [...(navigator.getGamepads?.() ?? [])].find(p => p?.connected && p.mapping === 'standard') ?? [...(navigator.getGamepads?.() ?? [])].find(p => p?.connected) ?? null;
  padSeen(pad);
  const press = {}, B = i => pad?.buttons[i]?.value ?? 0;
  for (const [name, i] of [['cross', 0], ['circle', 1], ['triangle', 3], ['l1', 4], ['r1', 5], ['create', 8], ['options', 9], ['up', 12], ['down', 13], ['left', 14], ['right', 15]]) { const on = B(i) > 0.5; press[name] = on && !heldPad[name]; heldPad[name] = on; }
  const k = c => keys.has(c), t = c => tap.has(c);
  // Keys are on or off, so they are eased: a slide key held takes the board most of the way round, Shift with it right round; let go and it comes back gently.
  const wantSlide = ((k('KeyJ') || k('KeyQ') ? 1 : 0) - (k('KeyL') || k('KeyE') ? 1 : 0)) * (k('ShiftLeft') || k('ShiftRight') ? 1 : 0.74), wantLean = (k('KeyA') || k('ArrowLeft') ? 1 : 0) - (k('KeyD') || k('ArrowRight') ? 1 : 0);
  keySlide += clamp(wantSlide - keySlide, -2.6 * dt, 7 * dt); keyLean += clamp(wantLean - keyLean, -6 * dt, 5 * dt);
  if (pad && (Math.abs(pad.axes[0]) > 0.3 || B(7) > 0.3 || press.cross)) usingPad = true; else if (keys.size) usingPad = false;
  // The right stick's other way: pulled back is a crouch, flicked forward from there is the pop. Where it was pulled back to (scoop) and where it is
  // flicked to (flick) are what the board does in the air. Keys: K held and let go; J or L held with it flips, Shift scoops.
  const ry = pad?.axes[3] ?? 0, rx = -(pad?.axes[2] ?? 0), S = flickState, keyK = k('KeyK');
  let pop = false, flick = 0, scoop = 0;
  if (ry > 0.45) { S.back = Math.max(S.back, ry); S.since = 0; if (Math.abs(rx) > 0.35) S.scoop = Math.sign(rx); }
  else { S.since += dt; if (S.back && ry < -0.3 && S.since < 0.3) { pop = true; flick = Math.abs(rx) > 0.4 ? Math.sign(rx) : 0; scoop = S.scoop; } if (pop || S.since > 0.3) S.back = S.scoop = 0; }
  if (S.key && !keyK) { pop = true; flick = (k('KeyJ') ? 1 : 0) - (k('KeyL') ? 1 : 0); scoop = k('ShiftLeft') || k('ShiftRight') ? (flick || 1) : 0; if (scoop && flick) flick = 0; }
  S.key = keyK;
  if (press.circle && !pop) { pop = true; S.full = true; } else if (!pop) S.full = false;   // ○ is a full pop, no stick needed
  const popping = ry > 0.3 || S.back > 0 || keyK || pop || b?.air;
  const i = {
    crouch: Math.max(clamp((ry - 0.2) / 0.7, 0, 1), keyK || (pop && S.full) ? 1 : 0), pop, flick, scoop,
    press: (B(5) > 0.5 || k('KeyX') ? 1 : 0) - (B(4) > 0.5 || k('KeyZ') ? 1 : 0),     // R1 the nose, L1 the tail
    lean: clamp(-dead(pad?.axes[0] ?? 0) + keyLean - touch.lean, -1, 1),
    ...(popping ? { slide: 0 } : (({ slide, round, shoulder }) => ({ slide: clamp(slide + keySlide - touch.slide, -1, 1), round, shoulder }))(shoulders(S, -dead(pad?.axes[2] ?? 0, 0.14), trigger(S, B(7), -dead(pad?.axes[0] ?? 0) + keyLean, b)))),     // R2 slides (or the keys, or touch); the right stick is the shoulders (board.js shoulders)
    tuck: Math.max(B(6), k('KeyW') || k('ArrowUp') ? 1 : 0, touch.tuck),        // L2 (it was R2 until R2 became the slide)
    brake: Math.max(b?.air ? 0 : B(2), k('KeyS') || k('ArrowDown') ? 1 : 0, touch.foot),    // □ on the ground is a foot down
    push: B(0) > 0.5 || k('Space') || t('Space'),
    sip: k('KeyV') || t('KeyV') ? 'beer' : k('KeyN') || t('KeyN') ? 'smoke' : B(10) > 0.5 ? 'last' : touch.sip || null,      // a sip or a drag (boardhand.js)
  };
  const ui = {
    again: press.triangle || t('KeyR'), menu: press.options || t('Escape') || t('KeyP'), prev: (press.l1 && b && speed(b) < 0.8) || t('BracketLeft'), next: (press.r1 && b && speed(b) < 0.8) || t('BracketRight'),   // (rolling, L1 and R1 are the presses)
    up: press.up || (paused && (t('ArrowUp') || t('KeyW'))), down: press.down || (paused && (t('ArrowDown') || t('KeyS'))), left: press.left || t('Minus') || (paused && (t('ArrowLeft') || t('KeyA'))), right: press.right || t('Equal') || (paused && (t('ArrowRight') || t('KeyD'))),
    ok: (paused && (press.cross || t('Enter') || t('Space'))), back: paused && press.circle,
  };
  tap.clear();
  return { i, ui, pad };
}

// ---- The menu: where to start, wheels, stance, the feel dials ----
const menuEl = document.createElement('div'); menuEl.id = 'lb-menu'; menuEl.hidden = true; document.body.append(menuEl);
let menuAt = 0, menuRows = [];
const pct = v => `${Math.round(v * 100)}%`;
function buildMenu() {
  const turn = (id, way) => { const [, , lo, hi] = DIALS.find(d => d[0] === id); set.feel[id] = Math.round(clamp(set.feel[id] + way * 0.05, lo, hi) * 100) / 100; keep(); };
  menuRows = [
    { name: 'Ride', value: () => '', go: () => openMenu(false), says: 'Back to the hill.' },
    { head: 'The run' },
    { name: 'Start from', value: () => `◂ ${hill.gates[gate].name} ▸`, turn: way => { gate = (gate + way + hill.gates.length) % hill.gates.length; }, go: () => { restart(gate); openMenu(false); }, says: 'The top, or a run-up to one bend, to take it again and again. L1 and R1 do this while you ride; △ starts the same one again.' },
    { name: 'Where', value: () => `◂ ${STREET ? 'Easy Street' : 'Kingpin Pass'} ▸`, turn: () => { set.place = STREET ? 'hill' : 'street'; keep(); location.reload(); }, says: 'Kingpin Pass is the hill. Easy Street is a gentle straight with pads, blocks and cones to ollie.' },
    { name: 'Board', value: () => `◂ ${BOARDS[set.board].name} ▸`, turn: way => { const ids = Object.keys(BOARDS); set.board = ids[(ids.indexOf(set.board) + way + ids.length) % ids.length]; keep(); restart(gate); }, says: () => BOARDS[set.board].says },
    { name: 'Your parts', value: () => fittedOn().length ? `◂ ${set.mine ? 'On' : 'Off, as it came'} ▸` : 'None yet', turn: () => { if (!fittedOn().length) return; set.mine = !set.mine; keep(); restart(gate); }, says: () => fittedOn().length ? `${[...new Set(fittedOn())].join(', ')}. From your set-up in the game.` : 'Buy decks, trucks and wheels at the wall of wheels in Topmount, on High Flange. What you put on this board there is on it here.' },
    { name: 'Wheels', value: () => BOARDS[set.board].wheels.length > 1 && !b.W.part ? `◂ ${b.W.name} ▸` : b.W.name, turn: () => { if (BOARDS[set.board].wheels.length < 2 || b.W.part) return; set.wheels = set.wheels === 'freeride' ? 'race' : 'freeride'; keep(); refit(); }, says: () => b.W.says },
    { name: 'Stance', value: () => `◂ ${set.goofy ? 'Goofy' : 'Regular'} ▸`, turn: () => { set.goofy = !set.goofy; keep(); b.goofy = set.goofy; }, says: 'Regular is left foot forward. It decides which slides are heelside.' },
    { name: 'Front truck', value: () => own('front') ? `${Math.round(b.kit.front / D)}°, your own` : `◂ ${set.front}° ▸`, isSet: () => set.front !== 46, turn: way => { if (own('front')) return; set.front = clamp(set.front + way * 2, 30, 52); trucks(); refit(); keep(); }, says: 'Its pivot angle. More turns more for the same tip of the deck.' },
    { name: 'Rear truck', value: () => own('rear') ? `${Math.round(b.kit.rear / D)}°, your own` : `◂ ${set.rear}° ▸`, isSet: () => set.rear !== 46, turn: way => { if (own('rear')) return; set.rear = clamp(set.rear + way * 2, 20, 52); trucks(); refit(); keep(); }, says: 'Lower than the front is a split: the back follows more calmly, and the wobbles come later.' },
    { head: 'How it feels (100% is how it came)' },
    ...DIALS.map(([id, name, , , says]) => ({ name, value: () => `◂ ${pct(set.feel[id])} ▸`, isSet: () => set.feel[id] !== 1, turn: way => turn(id, way), says: says + ' The d-pad turns these while you ride.' })),
    { name: 'All back to 100%', value: () => '', go: () => { for (const [id] of DIALS) set.feel[id] = 1; keep(); }, says: 'How it came.' },
    { name: 'Copy my settings as text', value: () => '', go: () => { navigator.clipboard?.writeText(feelLine()).catch(() => {}); menuNote = 'Copied: ' + feelLine(); }, says: 'To paste into a message, so they can become the standard.' },
    { head: 'The rest' },
    { name: 'Sound', value: () => `◂ ${pct(set.volume)} ▸`, turn: way => { set.volume = clamp(Math.round((set.volume + way * 0.1) * 10) / 10, 0, 1); sound.volume(set.volume); keep(); }, says: '' },
    { name: 'Controller rumble', value: () => `◂ ${set.rumble ? 'On' : 'Off'} ▸`, turn: () => { set.rumble = !set.rumble; keep(); }, says: 'The slide in your hands: the wheels letting go, the hook-up, the wobbles.' },
    { name: 'Braking marks', value: () => `◂ ${set.marks ? 'On' : 'Off'} ▸`, turn: () => { set.marks = !set.marks; keep(); }, says: 'A bar across the road where, at your speed, slowing for the next tight bend has to start. Orange is soon, red is late.' },
    { name: 'Back to AltBike', value: () => '', go: () => { location.search = TEST ? '?test' : ''; }, says: 'The bike game.' },
  ];
}
let menuNote = '';
function drawMenu() {
  const rows = menuRows.filter(r => !r.head), on = rows[menuAt];
  menuEl.innerHTML = `<div class="card"><h2>${STREET ? 'Easy Street' : 'Kingpin Pass'}</h2><p>${b.kit.tricks === false ? 'Pull the right stick back to crouch and flick it forward for a low ollie. ' : b.kit.pop ? 'Pull the right stick back to crouch and flick it forward to ollie: flicked off to one side the board flips, pulled back to one side first it turns round under you, and the left stick spins you in the air. ' : ''}Lean with the left stick. Hold L2 to tuck: a little of it is low. Low or fast, hold ✕ to put a glove down in the turn: you corner harder, and a little R2 kicks out from there. Squeeze R2 to slide the way you are leaning: a little squeeze is a small slide, and with L2 held it is hands down. Or push the right stick the way you want the nose to go to slide, hold it there, and ease it back to hook up; let it snap back and the board comes back on its own, rougher. Let go while you steer the way the nose points and the wheels bite: you leave along the nose. Right over and let go for a 180. L1 presses the tail and R1 the nose: hold one over any edge and it springs you into the air. ○ is a quick full pop. In a tuck a slide is glove down; stood up it is hands up. L3 is a sip on the house, twice quickly a drag (V and N on the keyboard).</p>${menuRows.map(r => r.head ? `<h3>${r.head}</h3>` : `<div class="row${r === on ? ' on' : ''}${r.isSet?.() ? ' set' : ''}" data-i="${rows.indexOf(r)}"><span>${r.name}</span><b>${r.value()}</b></div>`).join('')}<div class="says">${menuNote || (typeof on.says === 'function' ? on.says() : on.says)}</div></div>`;
  menuEl.querySelector('.row.on')?.scrollIntoView({ block: 'nearest' });
}
menuEl.addEventListener('click', e => { const r = e.target.closest('.row'); if (!r) { if (e.target === menuEl) openMenu(false); return; } menuAt = Number(r.dataset.i); const row = menuRows.filter(q => !q.head)[menuAt]; menuNote = ''; if (row.go) row.go(); else row.turn?.(e.clientX < r.getBoundingClientRect().right - 60 ? -1 : 1); if (paused) drawMenu(); });
function openMenu(on) { paused = on; menuEl.hidden = !on; menuNote = ''; if (on) { buildMenu(); drawMenu(); } }
function menuInput(ui) {
  const rows = menuRows.filter(r => !r.head), row = rows[menuAt];
  if (ui.up || ui.down) { menuAt = (menuAt + (ui.down ? 1 : -1) + rows.length) % rows.length; menuNote = ''; }
  else if (ui.left || ui.right) { row.turn?.(ui.right ? 1 : -1); menuNote = ''; }
  else if (ui.ok) { if (row.go) row.go(); else row.turn?.(1); }
  else if (ui.menu || ui.back) return openMenu(false);
  else return;
  if (paused) drawMenu();
}

// ---- The camera: behind the way you are going, not the way the board points, so a slide is seen from behind as it is. Lower and closer as it gets fast. ----
const cam = { h: 0, fresh: true, pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 64, roll: 0, shake: 0, slide: 0, low: 0, round: 0, lead: 0 }, WHITE = new THREE.Color(0xffffff);
function moveCamera(dt) {
  const v = speed(b), fast = clamp(v / 20, 0, 1), F = boardFrame(b, hill, 0), want = v > 1.5 ? b.chi : b.h + (switched(b) && v > 0.3 ? Math.PI : 0);
  if (cam.fresh) cam.h = want;
  cam.h += wrap(want - cam.h) * (1 - Math.exp(-(2.4 + 2.6 * fast) * dt));
  const orbit = window.boarding.orbit || 0, zoom = window.boarding.zoom || 1;                 // for photographs
  // Finn, 2026-12-27: "The longboarding is just kind of not looking awesome." The camera was level, centred and far back: 45 mph looked like 15. Now it is
  // close and low (8 ft back and 3 ft up at speed, it was 11.5 and 4), leans with the carve, looks into it, and comes down beside you for a slide
  // on the side your chest faces. (All guesses, unfelt.)
  const sideG = (b.ax * Math.cos(cam.h) - b.az * Math.sin(cam.h)) / 9.81, ang = angle(b), sliding = b.out && !b.fall ? clamp(Math.abs(ang) / 0.9, 0, 1) : 0, ease = (k, to, r) => { cam[k] += (to - cam[k]) * (1 - Math.exp(-r * dt)); };
  ease('low', sliding, sliding > cam.low ? 5 : 1.6); ease('round', sliding ? Math.sign(ang) * 0.7 * sliding : 0, sliding ? 4 : 1.4); ease('lead', clamp(-sideG * 0.9, -0.8, 0.8), 2.5);
  const back = (3.4 - 1.0 * fast - 0.5 * cam.low) * zoom, up = (1.7 - 0.8 * fast - 0.3 * cam.low) * (orbit ? 0.6 : 1), round = cam.h + orbit + (orbit ? 0 : cam.round);
  const to = new THREE.Vector3(b.x - Math.sin(round) * back, b.y + up, b.z - Math.cos(round) * back);
  to.y = Math.max(to.y, land.height(to.x, to.z) + 0.45);
  const ahead = (2 + 3 * fast) * (1 - 0.7 * cam.low), look = F.o.clone().add(new THREE.Vector3(Math.sin(cam.h) * ahead + Math.cos(cam.h) * cam.lead, 0.75 - 0.25 * b.tuck - 0.15 * cam.low, Math.cos(cam.h) * ahead - Math.sin(cam.h) * cam.lead));
  if (orbit) { look.copy(F.o).y += 0.6; cam.fresh = true; }
  if (cam.fresh) { cam.pos.copy(to); cam.look.copy(look); cam.fresh = false; }
  cam.pos.lerp(to, 1 - Math.exp(-9 * dt)); cam.look.lerp(look, 1 - Math.exp(-12 * dt));
  cam.roll += (clamp(-sideG * 0.13, -0.17, 0.17) - cam.roll) * (1 - Math.exp(-4 * dt));
  cam.fov += (60 + 15 * fast * fast - cam.fov) * (1 - Math.exp(-3 * dt));
  camera.position.copy(cam.pos);
  // the wobbles, and rough hook-ups, reach the picture too
  cam.shake = Math.max(cam.shake * (1 - 9 * dt), Math.min(1, b.shake * 1.1), 0.3 * cam.slide);     // and the wheels chattering in a slide
  camera.position.x += Math.sin(performance.now() * 0.045) * 0.035 * cam.shake; camera.position.y += Math.cos(performance.now() * 0.057) * 0.02 * cam.shake;
  camera.lookAt(cam.look); camera.rotateZ(cam.roll);
  if (Math.abs(camera.fov - cam.fov) > 0.05) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
  sun.target.position.set(b.x, b.y, b.z); sun.position.copy(sun.target.position).addScaledVector(SUN, 130);
  renderer.domElement.sky.position.copy(camera.position);
}

// ---- Rumble: the slide in your hands ----
let rumbleAt = 0;
function rumble(pad, strong, weak) {
  const now = performance.now();
  if (!set.rumble || !pad?.vibrationActuator?.playEffect || now < rumbleAt || (strong < 0.02 && weak < 0.02)) return;
  rumbleAt = now + 70;
  try { pad.vibrationActuator.playEffect('dual-rumble', { duration: 110, strongMagnitude: clamp(strong, 0, 1), weakMagnitude: clamp(weak, 0, 1) })?.catch?.(() => {}); } catch { /* no motors */ }
}

// ---- A frame ----
const lineColor = new THREE.Color();
let kick = 0, lastSlide = null, drawing = true;
// Where each wheel is on the road, and how hard it is being dragged (0 to 1).
function marksOf(b, F) {
  const W = b.W, marks = []; let drag = 0, slip = 0;
  b.axle.forEach((A, k) => {
    const hard = b.fall ? 0 : clamp((A.a - W.peak * 1.15) / 0.25, 0, 1) * clamp(Math.abs(A.slip) / 3, 0, 1);
    drag = Math.max(drag, hard); slip = Math.max(slip, Math.abs(A.slip));
    const z = (k ? -0.5 : 0.5) * b.kit.wheelbase, L = board.userData.look;
    for (const side of [1, -1]) { const p = F.o.clone().addScaledVector(F.f, z).addScaledVector(F.l, side * L.track).addScaledVector(F.up, -L.deck + 0.006); marks.push([p.x, p.y, p.z, b.air ? 0 : hard]); }
  });
  return { marks, drag, slip };
}
// The replay (Finn approved the list, 2026-12-27: "a slow motion replay of your best slide of the run"). Every frame of each slide is kept as it was, with
// most of a second each side; the best of the run (longest, more for a glove down and for how far round) plays after the finish at three tenths speed from
// a camera stood beside the road. ✕ or Space skips it. Nothing is ridden again: the board's own numbers are shown again, so it is what happened.
const tape = { ring: [], cur: null, best: null, due: 0 };
let replay = null;
const snap = b => ({ ...b, axle: b.axle.map(a => ({ ...a })), events: [], skid: b.skid ? { ...b.skid } : null });
function record(dt) {
  tape.ring.push({ b: snap(b), dt }); if (tape.ring.length > 45) tape.ring.shift();
  if (b.out && !b.fall && !tape.cur) tape.cur = { frames: tape.ring.slice(0, -1), after: 0, score: 0 };
  const c = tape.cur; if (!c) return;
  c.frames.push(tape.ring[tape.ring.length - 1]);
  if (!b.out) c.after += dt;
  if (c.after > 0.9 || c.frames.length > 420 || b.fall) { if (c.score > (tape.best?.score ?? 0)) tape.best = c; tape.cur = null; }
}
function playReplay(dt, skip) {
  const r = replay, slow = dt * 0.3; r.t += slow;
  while (r.k < r.clip.frames.length && r.t >= r.clip.frames[r.k].dt) { r.t -= r.clip.frames[r.k].dt; r.k++; }
  if (skip || r.k >= r.clip.frames.length) { replay = null; cam.fresh = true; signUntil = 0; fx.clear(); return; }
  const f = r.clip.frames[r.k].b, out = poseAll(rider, board, f, hill, slow), { marks } = marksOf(f, out.frame);
  fx.frame(slow, marks, out.gloveDown > 0.6 ? out.hands[0] : null, f.vx, f.vz, lineColor);
  camera.position.copy(r.eye); cam.fov = camera.fov = clamp(2 * Math.atan(1.9 / Math.hypot(f.x - r.eye.x, f.z - r.eye.z)) * 180 / Math.PI, 12, 50); camera.updateProjectionMatrix(); camera.lookAt(f.x, f.y + 0.55, f.z);     // a long lens that keeps you the same size as you come past
  sun.target.position.set(f.x, f.y, f.z); sun.position.copy(sun.target.position).addScaledVector(SUN, 130);
  renderer.domElement.sky.position.copy(camera.position);
  hud.speed.innerHTML = `${Math.round(speed(f) * MPH)}<small>MPH</small>`;
  if (drawing) renderer.render(scene, camera);
}
function startReplay() {
  const clip = tape.best, mid = clip.frames[Math.floor(clip.frames.length * 0.55)].b, side = Math.sign(angle(mid)) || 1;
  // stood at the edge of the road a little past the middle of the slide, on the side the board's nose swings to if there is room: nothing grows there
  const lim = HALF + SHOULDER - 0.1, want = clamp(mid.side + side * 4.5, -lim, lim), at = Math.abs(want - mid.side) > 2.4 ? want : clamp(mid.side - side * 4.5, -lim, lim), p = hill.at(mid.s + 4);
  const eye = new THREE.Vector3(p.x + Math.cos(p.h) * at, p.y - p.bank * at + 0.75, p.z - Math.sin(p.h) * at);
  let k = 0; while (k < clip.frames.length - 60 && Math.hypot(clip.frames[k].b.x - eye.x, clip.frames[k].b.z - eye.z) > 32 && !clip.frames[k].b.out) k++;    // not the long roll up to it
  replay = { clip, k, t: 0, eye }; fx.clear();
  sign('Replay', `Your best slide of the run · ${usingPad ? '✕' : 'Space'} skips`, 60);
}
function frame(dt, pad, i, ui) {
  if (ui.menu && !paused) { openMenu(true); return; }
  if (ui.again) restart(gate);
  if (ui.next) restart(gate + 1);
  if (ui.prev) restart(gate - 1);
  // The feel dials, on the d-pad as you ride.
  if (ui.up || ui.down) set.dial = (set.dial + (ui.down ? 1 : -1) + DIALS.length) % DIALS.length;
  if (ui.left || ui.right) { const [id, , lo, hi] = DIALS[set.dial]; set.feel[id] = Math.round(clamp(set.feel[id] + (ui.right ? 0.05 : -0.05), lo, hi) * 100) / 100; keep(); }
  if (DEMO) i = autopilot(b, hill, 0.6);
  if (replay) { playReplay(dt, i.push || ui.again || ui.next || ui.prev); return; }
  if (drawing && !DEMO && tape.due > 0 && (tape.due -= dt) <= 0 && tape.best) { startReplay(); return; }

  acc = Math.min(acc + dt, 0.1);
  while (acc >= 1 / 120) {
    acc -= 1 / 120;
    step(b, i, 1 / 120, hill, set.feel);
    for (const e of b.events) {
      if (e.kick) sound.kick();
      if (e.pop) { sound.kick(); kick = Math.max(kick, 0.35); }
      if (e.cone !== undefined) { sound.push(); const m = cones.get(e.cone); if (m) { m.rotation.x = Math.PI / 2 * 0.94; m.rotation.y = b.chi; m.rotation.order = 'YXZ'; } }
      if (e.land) {
        const l = e.land;
        sound.hook(clamp(l.down / 5, 0.15, 1)); kick = Math.max(kick, clamp(l.down / 4, 0.2, 0.9));
        if (l.popped) { lastSlide = `${l.name[0].toUpperCase()}${l.name.slice(1)}<small>${Math.round(l.high)} inches up${l.drop > 0.6 ? ` · down ${(l.drop * FT).toFixed(1)} ft` : ''}</small>`; slideUntil = performance.now() + 2200; }
      }
      if (e.push) sound.push();
      if (e.go) sound.line();
      if (e.fall) { sound[e.fall === 'hay' ? 'hay' : 'fall'](); kick = 1; sign({ hay: 'Into the hay', grass: 'Grass', wobble: 'Speed wobbles', hook: 'Hooked up', slip: 'Slipped out', kerb: 'Caught the edge', flip: 'Not round yet', slam: 'Too far down' }[e.fall], { hook: 'It gripped before you were ready for it. Ease the slide stick home, or put a glove down.', wobble: 'Stood up too fast for the trucks. Tuck, or carve, before it builds.', grass: 'Wheels this small stop dead in it.', slip: 'More than the wheels would hold.', kerb: 'Not enough height: the wheels met it.', flip: 'The board was still turning when you came down. Pop higher, or flick sooner.', slam: 'That is a long way down for knees.' }[e.fall] || '', 2.2); }
      if (e.hooked) {
        const h = e.hooked, name = h.kind === '180' ? `180 ${h.glove ? 'glove down' : 'slide'}` : h.kind === 'pendy' ? `${h.heel ? 'Heelside' : 'Toeside'} pendy` : h.kind === 'check' ? `${h.heel ? 'Heelside' : 'Toeside'} check` : `${h.heel ? 'Heelside' : 'Toeside'} ${h.blunt ? h.blunt === 'nose' ? 'noseblunt slide' : 'bluntslide' : h.glove ? 'glove down' : 'stand-up'}`;
        if (tape.cur) tape.cur.score = h.feet * (h.glove ? 1.3 : 1) * (0.5 + h.steep / 90);
        lastSlide = `${name}<small>${Math.round(h.feet)} ft · ${Math.round(h.steep)}° · took off ${Math.max(0, Math.round(h.shed))} mph</small>`; slideUntil = performance.now() + 2600;
        sound.hook(clamp(b.off / 0.4, 0, 1)); kick = Math.max(kick, clamp(b.off / 0.35, 0.2, 1));
      }
      if (e.bump) sound.hay();
      if (e.finish) {
        const best = set.best[bestKey()], isBest = gate === 0 && (!best || e.finish < best);
        if (isBest) { set.best[bestKey()] = e.finish; keep(); }
        sound.done(); tape.due = 2.4;
        sign(clockText(e.finish), `${isBest ? 'Your best yet. ' : best ? `Best ${clockText(best)}. ` : ''}Top speed ${Math.round(b.top * MPH)} mph · ${b.slides} slide${b.slides === 1 ? '' : 's'}, the longest ${Math.round(b.longest)} ft${b.spins ? ` · ${b.spins} 180${b.spins > 1 ? 's' : ''}` : ''} · ${b.falls ? `down ${b.falls} time${b.falls > 1 ? 's' : ''}` : 'never down'}<br>${usingPad ? '△' : 'R'} to go again`, 12);
      }
    }
  }

  record(dt);
  const v = speed(b), out = poseAll(rider, board, b, hill, dt), F = out.frame;
  sip.frame(dt, i.sip ?? null, rider, b, out);
  window.boarding.feet = out.feet.map(p => { const d = p.clone().sub(F.o); return [d.dot(F.f), d.dot(F.l), d.dot(F.u)]; });
  window.boarding.hands = out.hands.map(p => { const d = p.clone().sub(F.o); return [d.dot(F.f), d.dot(F.l), d.dot(F.u)]; });   // and each hand, the leading one first   // for tests: each foot along, across and over the deck
  // What the wheels leave on the road, and how hard they are being dragged.
  const { marks, drag, slip } = marksOf(b, F);
  lines.lay(marks, lineColor.setHex(thaneOf(b)).lerp(WHITE, 0.35));
  fx.frame(dt, marks, out.gloveDown > 0.6 && v > 3 ? out.hands[0] : null, b.vx, b.vz, lineColor);
  cam.slide = drag;
  sound.update({ v: b.air ? 0 : v, tuck: b.tuck, slide: drag, slip, race: b.wheels === 'race', glove: out.gloveDown, wet: b.wet || 0, foot: b.foot, wobble: b.shake, down: !!b.fall });
  kick = Math.max(0, kick - 5 * dt);
  rumble(pad, Math.max(kick, b.shake > 0.25 ? 0.25 + 0.6 * b.shake : 0, b.fall ? 0.35 * Math.min(1, v / 6) : 0), Math.max(drag * (0.3 + 0.5 * Math.min(1, slip / 10)), 0.12 * b.foot * Math.min(1, v / 4), 0.5 * kick));
  moveCamera(dt);
  fx.wind(dt, camera, speed(b), b.vx, b.vz); cornerEntry(b, speed(b));

  // The numbers.
  const now = performance.now(), a = angle(b), sliding = (b.out || b.skid) && Math.abs(a) > 0.14 && !b.fall;
  hud.speed.innerHTML = `${Math.round(v * MPH)}<small>MPH</small>`;
  const here = hill.names.filter(n => n.s <= b.s + 30).pop();
  hud.clock.innerHTML = `${b.clock === null ? (gate ? hill.gates[gate].name : '0:00.0') : clockText(b.done ?? b.clock)}<small>${gate || !here ? `${b.W.name} wheels` : here.name}${set.best[bestKey()] && !gate ? ` · best ${clockText(set.best[bestKey()])}` : ''}</small>`;
  if (sliding) { slideShown = `<b>${Math.round(Math.abs(a) / D)}°</b><small>${heelside(b) ? 'heelside' : 'toeside'}${b.glove > 0.5 ? ', glove down' : ', hands up'}</small>`; hud.slide.innerHTML = slideShown; hud.slide.style.opacity = 1; }
  else if (lastSlide && now < slideUntil) { hud.slide.innerHTML = lastSlide; hud.slide.style.opacity = 1; }
  else hud.slide.style.opacity = 0;
  if (now > signUntil) hud.sign.style.opacity = 0;
  hud.wobble.style.opacity = b.shake > 0.3 && !b.fall ? 1 : 0;
  const [id, name] = DIALS[set.dial];
  hud.dial.innerHTML = `${name} <b>${pct(set.feel[id])}</b><br><span style="opacity:.8">${usingPad ? 'D-pad ↑ ↓ picks, ← → turns' : '- = turns it, more in the menu'}</span>`;
  const keysText = usingPad ? 'L stick  lean      L2  tuck, a little is low      R2  slide: a little is a little      □  foot down      L3  a sip, or a drag\nR stick  shoulders: into a carve turns harder; in a slide, round to a 180 or back; thrown right over alone, a 180\n✕  push; with L2, or fast: glove down, to corner harder      △  again      L1 R1  another bend      Options  menu' + (b.kit.pop ? '\nR stick back, then flick forward  ollie      flick off to a side  flip      back to a side first  shove-it      L stick in the air  spin' : '')
    : 'A D  lean      W  tuck      S  foot down      V  a sip      N  a drag\nJ L  slide (hold; Shift for right round)      Space  push\nR  again      [ ]  another bend      Esc  menu' + (b.kit.pop ? '\nK  ollie (hold, let go)' + (b.kit.tricks === false ? '' : '      K with J or L  flip      K with Shift  shove-it      A D in the air  spin') : '');
  if (hud.keys.textContent !== keysText) hud.keys.textContent = keysText;
  if (drawing) renderer.render(scene, camera);
}

function size() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size();

window.boarding = { hill, land, set, restart, sound, scene, camera, renderer, level: () => sound.level(), feelLine, frames: 0, input: null, sip };
restart(0);
// For tests: ride on for some seconds with these controls (or what a function of the board gives), sixty frames to the second, without drawing them.
window.boarding.advance = (secs, input) => { drawing = false; for (let t = 0; t < secs; t += 1 / 60) frame(1 / 60, null, typeof input === 'function' ? input(b, t) : { lean: 0, tuck: 0, slide: 0, brake: 0, push: false, ...input }, {}); drawing = true; return { s: b.s, mph: speed(b) * MPH, angle: angle(b) / D, fall: b.fall?.kind ?? null, falls: b.falls, slides: b.slides }; };
window.boarding.autopilot = skill => bb => autopilot(bb, hill, skill);
let last = performance.now();
function loop(now) {
  const dt = clamp((now - last) / 1000, 0.001, 0.05); last = now;
  const { i, ui, pad } = readInput(dt);
  if (paused) menuInput(ui); else frame(dt, pad, window.boarding.input ?? i, ui);
  window.boarding.frames++;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
