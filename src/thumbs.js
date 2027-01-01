// Small pictures of parts for the parts screen's tiles. Each part is drawn once, the way the parts
// gallery (parts.html) draws it, and kept as an image. Pictures are drawn a few a frame, in the order
// asked for, so opening a long list never stalls. They are drawn by the game's own renderer, in a corner
// of its canvas that the next frame covers, and copied out at once (`useRenderer`): a second WebGL
// context of their own was one too many for an iPhone, whose tiles came up empty (Finn, 2026-12-21).
import * as THREE from 'three';
import { partModel, buildItem } from './itemMesh.js';
import { PARTS, PRESETS } from './catalogue.js';
import { CLOTH } from './apparel.js';
import { buildBike, disposeBike, poseBike } from './bikeMesh.js';

const SIZE = 240;
const VIEW = { pressed: [0, 0, 2.9], fork: [-1.35, 0.25, 1.3], frame: [-1.9, 0.25, 0.35], bars: [-0.35, 0.9, 1.6], kit: [-0.35, 1.6, 0.75] };   // clothes from above, as they lie   // frames nearly side on, bars from in front and above
const SEEN = [-1.5, 0.6, 1.25];   // any other part: from the drive side, a little above
const FAR = { frame: 0.95, fork: 0.82, bars: 0.95, kit: 1.05, cargo: 0.85, rack: 0.85 };   // how far back, by the part's size: long thin parts need more room
const done = new Map();      // 'slot|id' -> image URL (a short blob: URL, so lists of them stay small)
let wanted = [], ready = [], gl = null, own = false, scene, camera;
// Draw with this renderer (the game's) instead of a context of the pictures' own.
export function useRenderer(r) { gl = r; }
const worn = new Map();    // the same keys -> who is riding, where somebody is
const empty = new Map();   // the same keys -> the places with nothing on them, on a bike not finished
const other = new Map();   // the same keys -> a function that builds what to draw, for what is no part (a pressed flower, pressed.js)
const whole = new Map();   // 'wall|photo id' -> the build in that photo on the garage wall: drawn whole, side on

function setup() {
  if (!gl) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    gl.setSize(SIZE, SIZE, false);
    own = true;
  }
  scene = new THREE.Scene();
  {                               // the tile's own backdrop, light in the middle: the picture is solid, not see-through
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d'), fade = g.createRadialGradient(32, 29, 2, 32, 32, 46);
    fade.addColorStop(0, '#ffffff');
    fade.addColorStop(1, '#e4e5e0');
    g.fillStyle = fade;
    g.fillRect(0, 0, 64, 64);
    scene.background = new THREE.CanvasTexture(c);
    scene.background.colorSpace = THREE.SRGBColorSpace;
  }
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a80, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(2, 3, 2);
  scene.add(sun);
  camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
}

function draw(key) {
  const [slot, id] = key.split('|'), part = slot === 'kit' ? CLOTH[id] : PARTS[slot]?.find(q => q.id === id), photo = whole.get(key), made = other.get(key)?.();
  if ((!part && !photo && !made) || id === 'none') return done.set(key, '');   // "No rotors", "Nothing": an empty tile
  done.set(key, '');          // drawn; its image URL follows
  if (!scene) setup();
  // A frame is drawn as the bike draws it, side on, with everything bolted to it hidden.
  const frame = slot === 'frame' || !!photo, who = worn.get(key), model = made ?? (photo ? buildBike(photo, { rider: !!who, who, lite: !!who }) : slot === 'kit' ? buildItem('cloth', part) : modelOf(slot, part)), obj = frame || model.children.length ? model : buildItem(slot, part);
  for (const s of empty.get(key) ?? []) for (const g of model.userData.slots[s] ?? []) g.visible = false;
  if (who) for (let i = 0; i < 3; i++) poseBike(model, { x: 0, y: 0, z: 0, heading: 0, pitch: 0, lean: 0, wheelie: 0, nose: 0, stand: 0, vx: 0, vz: 0, steer: 0, crank: 0, grounded: true, table: 0, drift: 0 }, false, 1);   // sat on it, hands on the bars
  const box = boxOf(obj);
  const size = box.getSize(new THREE.Vector3()).length() || 0.3, centre = box.getCenter(new THREE.Vector3());
  if (who) centre.y += size * 0.1;      // the clothes more than the wheels
  obj.position.sub(centre);
  scene.add(obj);
  camera.near = size / 20; camera.far = size * 20;
  const close = obj.userData.thumb;    // a part can ask for a close look at one spot (a tyre: its tread and name)
  if (close) {
    const at = new THREE.Vector3(...close.at).sub(centre);
    camera.position.copy(at).add(new THREE.Vector3(...close.from));
    camera.lookAt(at);
  } else {
    const view = VIEW[photo && !who ? 'frame' : slot] ?? SEEN;
    camera.position.set(...view.map(k => k * size * (who ? 0.72 : FAR[photo ? 'frame' : slot] ?? 0.62)));
    camera.lookAt(0, 0, 0);
  }
  camera.updateProjectionMatrix();
  let out = gl.domElement;
  if (own) gl.render(scene, camera);
  else {                                // the game's canvas: its bottom left corner, SIZE pixels square, then put back
    const pr = gl.getPixelRatio(), side = SIZE / pr, vp = gl.getViewport(new THREE.Vector4()), sc = gl.getScissor(new THREE.Vector4());
    const cut = gl.getScissorTest(), tone = gl.toneMapping;
    gl.setViewport(0, 0, side, side); gl.setScissor(0, 0, side, side); gl.setScissorTest(true);
    gl.toneMapping = THREE.NoToneMapping;   // lit as the gallery lights them
    gl.render(scene, camera);
    out = document.createElement('canvas');
    out.width = out.height = SIZE;
    out.getContext('2d').drawImage(gl.domElement, 0, gl.domElement.height - SIZE, SIZE, SIZE, 0, 0, SIZE, SIZE);
    gl.toneMapping = tone;
    gl.setViewport(vp); gl.setScissor(sc); gl.setScissorTest(cut);
  }
  out.toBlob(blob => { done.set(key, URL.createObjectURL(blob)); ready.push(key); });
  scene.remove(obj);
  discard(obj, frame);
}
// A frame is drawn as the bike draws it, with everything bolted to it hidden; any other part by itself.
const modelOf = (slot, part) => slot === 'frame' ? bare(part.id) : partModel(slot, part, true);
function boxOf(obj) {                   // round what is shown only (a frame's hidden parts don't count)
  const box = new THREE.Box3();
  obj.updateMatrixWorld(true);
  obj.traverseVisible(o => { if (o.geometry) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  return box;
}
function discard(obj, bike) {
  if (bike) disposeBike(obj);
  else obj.traverse(o => o.geometry?.dispose());   // materials are shared with the rest of the game
}
// A part by itself to look at close up (workshop.js): the model its picture was taken of, its middle at the origin and made `across` metres over
// its longest way, whatever its size. { obj, yaw, tip (where its picture was taken from), free() }, or null for nothing to see ("No rotors").
export function alone(slot, id, across = 1) {
  const part = PARTS[slot]?.find(q => q.id === id);
  if (!part || id === 'none') return null;
  let model = modelOf(slot, part);
  if (!model.children.length) model = buildItem(slot, part);
  // Measured by its points, not by the boxes round its pieces: a tire lies at a slant, and the box round its box made it half the size.
  const box = new THREE.Box3(), all = [], v = new THREE.Vector3();
  model.updateMatrixWorld(true);
  model.traverseVisible(o => {
    const p = o.geometry?.attributes.position, each = new THREE.Matrix4();
    for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {      // a tire's knobs are one knob, many times over
      if (o.isInstancedMesh) o.getMatrixAt(k, each);
      for (let i = 0; i < (p?.count ?? 0); i++) { v.fromBufferAttribute(p, i).applyMatrix4(each).applyMatrix4(o.matrixWorld); box.expandByPoint(v); all.push(v.x, v.y, v.z); }
    }
  });
  if (box.isEmpty()) { discard(model, slot === 'frame'); return null; }
  const mid = box.getCenter(new THREE.Vector3());
  let far = 0;
  for (let i = 0; i < all.length; i += 3) far = Math.max(far, mid.distanceTo(v.set(all[i], all[i + 1], all[i + 2])));
  const obj = new THREE.Group(), [x, y, z] = VIEW[slot] ?? SEEN;
  model.position.sub(mid);
  obj.add(model);
  obj.scale.setScalar(across / (2 * far));
  return { obj, yaw: Math.atan2(z, -x), tip: Math.atan2(y, Math.hypot(x, z)), free: () => discard(model, slot === 'frame') };
}
function bare(id) {
  const bike = buildBike({ ...Object.values(PRESETS)[0], frame: id, paint: 'factory' }, { rider: false });
  for (const [slot, groups] of Object.entries(bike.userData.slots)) if (slot !== 'frame' && slot !== 'fork') for (const g of groups) g.visible = false;
  return bike;
}

// A photo on the garage wall is drawn as its whole bike: say which build goes with the key before asking for it.
// With `who` ({ kit, look }) it is somebody on it, for an outfit in the dresser (workshop.js).
// `off` (a set of slots) is what an unfinished bike hasn't got yet.
export const pictureOf = (key, build) => other.set(key, build);
export const photoOf = (key, build, who, off) => { whole.set(key, build); if (who) worn.set(key, who); if (off) empty.set(key, off); };
// The picture for 'slot|id', if it has been drawn.
export const picture = key => done.get(key);
// Ask for pictures, in order, in place of any asked for before and not drawn yet.
export function want(keys) { wanted = keys.filter(k => !done.has(k)); }
// Draw pictures for up to ms milliseconds (at least one); returns the keys whose pictures have come
// in since the last call, for their images to be filled in.
export function drawSome(ms = 6) {
  const until = performance.now() + ms;
  let one = false;
  while (wanted.length && (performance.now() < until || !one)) {
    const key = wanted.shift();
    if (done.has(key)) continue;
    draw(key);
    one = true;
  }
  const out = ready;
  ready = [];
  return out;
}

// Any thing at all by itself on nothing, seen from above and a little in front, its top away from you (the wheel, pickwheel.js). A long thin thing lies at a slant, to be bigger. Drawn aside, not on the game's canvas, so it can be see-through. Its shaders are made ready off to the side first, so nothing stops for it. Gives its URL, or null.
let cut = null;
export async function cutOut(obj, side = 200) {
  if (!gl) return null;
  if (!cut) {
    const s = new THREE.Scene(), sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-1.5, 3, -1); s.add(new THREE.HemisphereLight(0xffffff, 0x9a8f80, 2.3), sun);
    cut = { s, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 40), at: new THREE.WebGLRenderTarget(side, side, { samples: 4 }), ramp: Uint8ClampedArray.from({ length: 256 }, (_, i) => { const v = i / 255; return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055); }) };
  }
  const { s, cam, at, ramp } = cut, box = new THREE.Box3(), v = new THREE.Vector3(); obj.updateMatrixWorld(true);
  const old = gl.getRenderTarget(); gl.setRenderTarget(at); const ready = gl.compileAsync(obj, cam, s); gl.setRenderTarget(old); await ready;
  s.add(obj); cam.position.set(0, 3, 1.5);
  for (const roll of [0, 0.75]) {
    cam.up.set(Math.sin(-roll), 0, -Math.cos(roll)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); box.makeEmpty();
    obj.traverseVisible(o => { const p = o.geometry?.attributes.position; if (p) for (let i = 0, step = Math.max(1, Math.floor(p.count / 400)); i < p.count; i += step) box.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse)); });
    const w = box.max.x - box.min.x, h = box.max.y - box.min.y; if (Math.max(w, h) < 2.6 * Math.min(w, h)) break;
  }
  if (box.isEmpty()) { s.remove(obj); return null; }
  const c = box.getCenter(new THREE.Vector3()), r = Math.max(box.max.x - box.min.x, box.max.y - box.min.y) / 2 * 1.06; Object.assign(cam, { left: c.x - r, right: c.x + r, top: c.y + r, bottom: c.y - r, near: 0.01, far: 40 }); cam.updateProjectionMatrix();
  const was = gl.getRenderTarget(), col = gl.getClearColor(new THREE.Color()), a = gl.getClearAlpha(), auto = gl.autoClear, px = new Uint8Array(side * side * 4);
  gl.autoClear = true; gl.setRenderTarget(at); gl.setClearColor(0, 0); gl.render(s, cam);
  const got = gl.readRenderTargetPixelsAsync(at, 0, 0, side, side, px); gl.setRenderTarget(was); gl.setClearColor(col, a); gl.autoClear = auto; s.remove(obj); obj.traverse(o => o.geometry?.dispose());
  await got; return new Promise(done => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), im = g.createImageData(side, side), d = im.data; cv.width = cv.height = side;
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const i = ((side - 1 - y) * side + x) * 4, o = (y * side + x) * 4, al = px[i + 3]; if (al) { for (let k = 0; k < 3; k++) d[o + k] = ramp[Math.min(255, Math.round(px[i + k] * 255 / al))]; d[o + 3] = al; } }
    g.putImageData(im, 0, 0); cv.toBlob(b => done(b && URL.createObjectURL(b)));
  });
}
