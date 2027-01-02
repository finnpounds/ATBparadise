// Cheap looks (Finn, 2026-12-19: "frame rate is crucial. implement the 5 that are close to free but worth having",
// after the graphics experiments): lumpy rocks, ponds that mirror their shores, and the tone mapping set in
// main.js. Poisson-disc spacing is in world.js's plants. Procedural ground detail was tried and taken out (Finn,
// 2026-12-20: "they just look a little weird"). ?fps puts a frame-rate readout in the corner, for judging any of
// it on a real GPU.
import * as THREE from 'three';
import { LIGHT } from './sky.js';
import { some, wholly } from './bits.js';

// Rocks: a dodecahedron (36 triangles, against the old icosahedron's 20) with each corner pushed in or out a little
// and the underside flattened, so a rock is a lumpy boulder rather than a die. (Split icosahedra, 80 triangles,
// looked a little rounder but cost too much in a rock garden.) Looks only: the rock's size in the world is unchanged.
export function rockShape() {
  const g = new THREE.DodecahedronGeometry(1, 0), p = g.attributes.position, v = new THREE.Vector3();
  const n = (x, y, z) => Math.sin(x * 3.1 + y * 1.7) * 0.5 + Math.sin(y * 2.3 + z * 3.7) * 0.3 + Math.sin(z * 4.1 + x * 2.9) * 0.2;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.18 * n(v.x, v.y, v.z)); v.y *= v.y < 0 ? 0.6 : 0.85; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  return g;
}

// Ponds mirror their shores (a setting, on by default: state.settings.reflections). Before each frame, if water is on
// screen and near, the land is drawn again from a camera mirrored in its surface into a picture a third the screen's
// size, and the water shader (sky.js) shows it, rippled, where it would show the sky. To keep it cheap the mirror draws
// only what is on layer MIRROR (ground tiles, trees, buildings, bridges, the far land: main.js), only so far out, and uses
// this frame's shadows rather than drawing them again. On a clear day that is WOODS metres, where the far land takes over
// as it does in the view itself (farland.js; any nearer, a lake's far woods showed as a smooth band); closed in by fog or
// rain it is REACH metres, where the shore fades into the water's own sky (wlMirror in sky.js).
// There is one picture for all the water in view, drawn every frame. The shader looks it up by which way the reflection
// leaves the water, not by where on the water it is, so it also sits right on water at another level than the one it was
// drawn for (a river's next pool, a lake by its outlet). (Finn, 2026-12-21: "still a little strange sometimes": it used
// to be drawn every other frame, sliding back and forth as you rode, and to be wrong on all but the nearest water. What
// is past the reach used to be drawn as well, unseen: leaving it out pays for a picture every frame.)
// A puddle within POOL metres gets a small picture of its own, the nearest one only (Finn, 2026-12-22: "water reflections in the
// puddles"): cropped to the piece of the view it takes up, things within POOL_REACH, and you and your bike as well. The other puddles mirror the sky alone (`puddle` in sky.js).
// What makes it beautiful is the shore's outline, its colours, the sky and the ripples, so those are kept whole, and the
// mirror saves on what ripples hide: near ground in 2 m squares instead of 1 m, tree trunks without their end caps (`plainer`).
// What the water shows when it isn't the land as it is (Standing Water): shows is what LIGHT.wlOther is while its picture is drawn, null for the usual.
export const BELOW = { shows: null, alone: false, turn: null };       // alone: not you, nor your bike, in a puddle; turn(true, pool), turn(false, pool), no pool for the sea: called before its picture is drawn and after, for a story whose other side has lights and an hour of its own (year/thaw.js)
export const MIRROR = 3;
const NEAR = 160, REACH = 220, WOODS = 340, SCALE = 1 / 3, MARGIN = 1.1, CLEAR = new THREE.Color(), POOL = 16, POOL_REACH = 80;
export function reflections(renderer, scene, camera, sheets, waterMat, on, farLand, lights, land, houses) {
  const gl = renderer.extensions, fine = gl.has('EXT_color_buffer_float') || gl.has('EXT_color_buffer_half_float');   // 8 bits band in the dark woods
  const size = new THREE.Vector2(), target = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: fine ? THREE.HalfFloatType : THREE.UnsignedByteType });
  const mirror = new THREE.PerspectiveCamera(), normal = new THREE.Vector3(0, 1, 0), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
  const frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), at = new THREE.Vector3(), look = new THREE.Vector3(), tm = new THREE.Matrix4();
  const shores = sheets.map(sh => {
    sh.geometry.computeBoundingBox();
    const box = sh.geometry.boundingBox.clone(), p = sh.geometry.attributes.position;
    return { sh, box, size: Math.min(150, Math.max(box.max.x - box.min.x, box.max.z - box.min.z)), pts: Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getZ(i)]) };
  });
  // How far (x, z) is from a piece of water: 0 over it, else to its shoreline. The shoreline is kept in runs of RUN sides, each with a box round it: one that is farther off than what has been
  // found, and can't change whether you are inside, is passed over (the Seven Eyelets have 2,251 corners, and this is asked every frame).
  const RUN = 32, runsOf = pts => Array.from({ length: Math.ceil(pts.length / RUN) }, (_, k) => {
    const from = k * RUN, to = Math.min(pts.length, from + RUN), a = pts[(from || pts.length) - 1], r = { from, to, z0: a[1], z1: pts[to - 1][1], ax: a[0], bx: a[0], az: a[1], bz: a[1] };
    for (let i = from; i < to; i++) { const [x, z] = pts[i]; r.ax = Math.min(r.ax, x); r.bx = Math.max(r.bx, x); r.az = Math.min(r.az, z); r.bz = Math.max(r.bz, z); }
    return r;
  });
  const gap = (w, x, z) => {
    const { pts } = w; let inside = false, d2 = Infinity;
    for (const r of w.runs ??= runsOf(pts)) {
      const ox = Math.max(r.ax - x, 0, x - r.bx), oz = Math.max(r.az - z, 0, z - r.bz);
      if (ox * ox + oz * oz >= d2 && (oz > 0 || ox > 0)) { if (x < r.ax && (r.z0 > z) !== (r.z1 > z)) inside = !inside; continue; }      // wholly to one side: a ray toward +x crosses it an odd number of times or not
      for (let i = r.from, j = (i || pts.length) - 1; i < r.to; j = i++) {
        const [ax, az] = pts[j], [bx, bz] = pts[i], dx = bx - ax, dz = bz - az;
        if ((az > z) !== (bz > z) && x < ax + dx * (z - az) / dz) inside = !inside;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        d2 = Math.min(d2, (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2);
      }
    }
    return inside ? 0 : Math.sqrt(d2);
  };
  // How much of a piece of water in the view is really to be seen, not behind land or houses: with next to none, no picture is made for it. (The sea is one sheet that runs on
  // under an island, so in the middle of one it was always near and in view: all the land was drawn twice for water nobody could see.)
  // Looked at again every HOP metres, from EYE above the camera, so that what it says holds till the next look. A house counts as the round post
  // that fits in it. From FEW metres off, one glimpse of it between two houses is not worth drawing the land again for: it shows the sky alone.
  const HOP = 6, EYE = 2, FEW = 60, drop = new THREE.Sphere(new THREE.Vector3(), 5);
  const spots = w => {
    if (w.spots) return w.spots;
    const { min, max } = w.box, n = 14; w.spots = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = min.x + (i + 0.5) / n * (max.x - min.x), z = min.z + (j + 0.5) / n * (max.z - min.z); if (gap(w, x, z) === 0 && land(x, z) < w.sh.position.y) w.spots.push([x, z]); }
    return w.spots;
  };
  const look0 = function* (w, eye) {
    const y0 = w.sh.position.y, y = eye.y + EYE, shore = w.pts.filter(([a, b]) => Math.hypot(a - eye.x, b - eye.z) < 400), step = Math.max(1, Math.floor(shore.length / 60));
    const posts = houses.filter(b => Math.hypot(b.x - eye.x, b.z - eye.z) < NEAR).map(b => [b.x - eye.x, b.z - eye.z, Math.min(b.w, b.d) * 0.45, land(b.x, b.z) + b.h * 0.6]);
    const clear = ([a, b]) => {
      const dx = a - eye.x, dz = b - eye.z, d = Math.hypot(dx, dz);
      for (const [px, pz, r, top] of posts) { const s = (px * dx + pz * dz) / d; if (s > r && s < d - 3 && Math.abs(px * dz - pz * dx) / d < r && top > y + (y0 - y) * s / d) return false; }
      for (let s = HOP; s < d - 5; s += 5) if (land(eye.x + dx * s / d, eye.z + dz * s / d) > y + (y0 - y) * s / d + 0.5) return false;
      return true;
    };
    const all = [...shore.filter((p, i) => i % step === 0), ...spots(w)], found = [];
    for (const [i, p] of all.entries()) { if (i % 8 === 0) yield; if (clear(p)) found.push(p); }
    w.seen = found;
  };
  const seen = (w, eye, d) => {
    // (Looking is some tens of ms, every HOP metres by any water, so it is done a little a frame, bits.js, and the last look holds till then. All at once when you turn up somewhere new.)
    const off = w.from ? Math.hypot(eye.x - w.from[0], eye.y - w.from[1], eye.z - w.from[2]) : Infinity;
    if (off > HOP * 5) { w.from = [eye.x, eye.y, eye.z]; w.looking = null; wholly(look0(w, eye)); }
    else if (off > HOP && !w.looking) { w.from = [eye.x, eye.y, eye.z]; w.looking = look0(w, eye.clone()); }
    if (w.looking && some(w.looking)) w.looking = null;
    let n = d > FEW ? 3 : 1;
    for (const [a, b] of w.seen) { drop.center.set(a, w.sh.position.y, b); if (frustum.intersectsSphere(drop) && --n <= 0) return true; }
    return d < HOP * 2;                       // by the water's edge its own corners may all be out of the view
  };
  const U = Object.assign(waterMat.uniforms, { reflTex: { value: target.texture }, reflMat: { value: tm }, reflOn: { value: 0 }, reflY: { value: 0 } });
  waterMat.defines = { ...waterMat.defines, REFLECT: '' };
  waterMat.needsUpdate = true;
  // Puddles: a small picture of its own for the nearest one (main.js hands them over with `puddles`).
  const poolTarget = new THREE.WebGLRenderTarget(640, 320, { samples: 4, type: target.texture.type }), poolMat = new THREE.Matrix4(), ball = new THREE.Sphere();
  const PU = { reflTex: { value: poolTarget.texture }, reflMat: { value: poolMat }, reflOn: { value: 0 }, reflAt: { value: new THREE.Vector3() } };
  let pools = null, shown = null, poolK = 0, poolAt = 0;
  const render = renderer.render.bind(renderer);
  let last = null;
  renderer.render = (s, cam) => {
    U.reflOn.value = PU.reflOn.value = 0;
    if (s !== scene || !on()) { if (s === scene) last = null; return render(s, cam); }
    cam.updateMatrixWorld();
    const { x, y, z } = cam.position;
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    // The picture is made for the water that fills most of the view (big and near); the one it was made for keeps it
    // until another is clearly bigger. It comes in and goes out gently with the distance to the nearest water. How far down
    // it is counts too: on a lake up on a cliff the sea under it was as near, on the map, as the lake, and got the picture.
    const m = cam.matrixWorld.elements, pr = cam.projectionMatrix.elements;
    const down = -m[9] - Math.abs(m[5]) / pr[5] - Math.abs(m[1]) / pr[0] < 0;   // looking wholly up, there is no water to see
    let best = null, most = 0, near = NEAR;
    if (down) for (const w of shores) {
      w.box.min.y = w.box.max.y = w.sh.position.y;
      if (!w.sh.visible || y <= w.sh.position.y + 0.05 || w.box.distanceToPoint(cam.position) > NEAR || !frustum.intersectsBox(w.box)) continue;
      const d = Math.hypot(gap(w, x, z), y - w.sh.position.y), score = w.size / (10 + d) * (w === last ? 1.4 : 1);
      if (d >= NEAR || !seen(w, cam.position, d)) continue;
      near = Math.min(near, d);
      if (score > most) { most = score; best = w; }
    }
    U.reflOn.value = best ? Math.min(1, (NEAR - near) / 40) : 0;
    last = best;
    if (best) {
      renderer.getDrawingBufferSize(size).multiplyScalar(SCALE).floor();
      if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
    }
    const pool = pools && nearestPool(cam);
    if (pool && BELOW.alone) { best = last = null; U.reflOn.value = 0; }      // a flooded street (year/flood.js) fills the view: the sea behind it shows the sky alone, or the town would be drawn a third time for a strip of it
    if (!best && !pool) return render(s, cam);
    // Everything is placed here, once, for both pictures: the first is handed only some of it, and what it leaves out (you, the
    // riders, whatever has just been put up) would else be drawn where it last was.
    s.updateMatrixWorld(); s.matrixWorldAutoUpdate = false;
    if (best) picture(s, cam, target, tm, U.reflY.value = best.sh.position.y, null);
    { const w = pool?.fine ? 1280 : 640; if (pool && poolTarget.width !== w) poolTarget.setSize(w, w / 2); }     // (fine: one that fills the view gets four times the picture)
    if (pool) picture(s, cam, poolTarget, poolMat, pool.y, pool);
    render(s, cam);
    s.matrixWorldAutoUpdate = true;
  };
  return { puddles: p => { pools = p; Object.assign(p.uniforms, PU); p.material.defines = { ...p.material.defines, REFLECT: '' }; p.material.needsUpdate = true; } };

  // The nearest puddle in view, and how much of its picture shows: it comes in as you near it and is let go before another takes over.
  function nearestPool(cam) {
    const now = performance.now(), dt = Math.min(0.1, (now - poolAt) / 1000); poolAt = now;
    let next = null, d0 = POOL;
    const wet = pools.on(); if (wet || pools.always?.()) for (const p of pools.list) {
      if (!wet && !p.always) continue;
      const dx = p.x - cam.position.x, dz = p.z - cam.position.z;
      if (Math.abs(dx) > POOL + 4 || Math.abs(dz) > POOL + 4) continue;
      const d = Math.max(0, Math.hypot(dx, dz) - p.a) * (p === shown ? 0.7 : 1);
      if (d >= d0 || cam.position.y < p.y + 0.05) continue;
      ball.center.set(p.x, p.y, p.z); ball.radius = Math.max(p.a, p.b);
      if (frustum.intersectsSphere(ball)) { d0 = d; next = p; }
    }
    if (next !== shown && poolK <= 0) shown = next;
    poolK = Math.max(0, Math.min(1, poolK + (shown && next === shown ? dt : -dt) * 4));
    PU.reflOn.value = 0;
    if (!shown || !frustum.intersectsSphere(ball.set(at.set(shown.x, shown.y, shown.z), Math.max(shown.a, shown.b)))) { if (next !== shown) poolK = 0; return null; }
    const d = Math.max(0, Math.hypot(shown.x - cam.position.x, shown.z - cam.position.z) - shown.a);
    PU.reflOn.value = poolK * Math.min(1, (POOL - d) / 6);
    PU.reflAt.value.set(shown.x, shown.z, Math.max(shown.a, shown.b) + 0.3);
    return PU.reflOn.value > 0 ? shown : null;
  }

  // The land drawn from under the water at height y0. For a puddle, only the piece of the view it takes up, near things only, and you as well.
  function picture(s, cam, target, tm, y0, pool) {
    const { x, y, z } = cam.position;
    at.set(x, y0, z);
    cam.getWorldDirection(look); look.add(cam.position);
    mirror.position.set(x, 2 * y0 - y, z);   // the camera and what it looks at, mirrored in the water
    mirror.up.set(0, 1, 0).applyQuaternion(cam.quaternion).reflect(normal);
    mirror.lookAt(look.x, 2 * y0 - look.y, look.z);
    const F = LIGHT.wlFar.value, near0 = F.z, open = F.x > 0.5 && !pool, reach = Math.min(pool ? POOL_REACH : open ? WOODS : REACH, cam.far, near0);   // open: the far land shows
    mirror.near = cam.near; mirror.far = open || pool?.sky ? cam.far : reach; mirror.projectionMatrix.copy(cam.projectionMatrix);
    const e = mirror.projectionMatrix.elements;
    e[0] /= MARGIN; e[5] /= MARGIN;           // a little wider than the view: ripples look past its edges
    e[10] = -(mirror.far + mirror.near) / (mirror.far - mirror.near); e[14] = -2 * mirror.far * mirror.near / (mirror.far - mirror.near);
    mirror.updateMatrixWorld(); mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
    if (pool) crop(pool, e);
    // From a place in the world to where it is in the picture, 0 to 1.
    tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
    // Cut off everything under the water with an oblique near plane (as three's Reflector does).
    plane.setFromNormalAndCoplanarPoint(normal, at).applyMatrix4(mirror.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    clip.multiplyScalar(2 / clip.dot(q));
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    const other = LIGHT.wlOther.value; const shows = pool?.shows ?? BELOW.shows; if (shows !== null) LIGHT.wlOther.value = shows;
    const auto = renderer.shadowMap.autoUpdate, was = renderer.getRenderTarget(), bg = s.background, alpha = renderer.getClearAlpha();
    renderer.getClearColor(CLEAR);
    renderer.shadowMap.autoUpdate = false;
    s.background = null; renderer.setClearColor(0x000000, 0);   // clear where nothing is drawn: the water's own sky shows there
    F.z = reach; if (!open) LIGHT.wlMirror.value = reach;
    // The mirror is handed only what it shows (and what holds a light), not the whole scene to look through. The slanted near
    // plane pushes the far one out, so the near land past the reach is left out here too.
    const mine = pool && !BELOW.alone ? pools.bodies() : [];
    mirror.layers.set(MIRROR); if (pool) mirror.layers.enable(0);
    const far = farLand()?.mesh, all = s.children, lit = new Set(lights.map(l => { while (l.parent && l.parent !== s) l = l.parent; return l; }));
    const cast = all.filter(o => {
      if (lit.has(o)) return true;
      if (!o.visible) return false;
      if (mine.includes(o)) return true;
      if (!o.layers.isEnabled(MIRROR) || (pool && o === far)) return false;
      if (pool && o.material?.defines?.WL_LOD && !('WL_NEAR' in o.material.defines)) return false;   // the plain trees past 75 m, a whole 250 m square at a time: the full ones near by do (trees.js)
      if (!o.geometry || o === far) return true;
      if (o.boundingSphere === null) o.computeBoundingSphere(); else if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const b = o.boundingSphere ?? o.geometry.boundingSphere;
      return at.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(cam.position) - b.radius <= reach;
    });
    const full = cast.map(o => o.geometry);
    for (const o of cast) if (o.geometry?.userData.mirror) o.geometry = o.geometry.userData.mirror;   // its plainer shape (plainer, below)
    const light = [];                         // your bike by the coarser triangles its shadow is drawn with (coarse.js)
    for (const b of mine) b.traverse(o => { const g = o.geometry; if (g?.userData.shade && !g.index) { g.index = g.userData.shade; light.push(g); } });
    s.children = cast;
    BELOW.turn?.(true, pool); renderer.setRenderTarget(target); render(s, mirror); renderer.setRenderTarget(was); BELOW.turn?.(false, pool);
    for (const g of light) g.index = null;
    s.children = all;
    cast.forEach((o, i) => { if (full[i]) o.geometry = full[i]; });
    F.z = near0; LIGHT.wlMirror.value = 0; LIGHT.wlOther.value = other;
    s.background = bg; renderer.setClearColor(CLEAR, alpha);
    renderer.shadowMap.autoUpdate = auto;
  }

  // Narrows the mirror's view to where the puddle lies on the screen, a little wider for the ripples.
  function crop(p, e) {
    let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
    const sn = Math.sin(p.heading), cs = Math.cos(p.heading);
    for (let i = 0; i < 12; i++) {
      const u = Math.cos(i * Math.PI / 6) * p.a * 1.1, v = Math.sin(i * Math.PI / 6) * p.b * 1.1;
      q.set(p.x + sn * u + cs * v, p.y, p.z + cs * u - sn * v, 1).applyMatrix4(mirror.matrixWorldInverse);
      const w = Math.max(0.3, -q.z), px = q.x * e[0] / w, py = q.y * e[5] / w;   // right under the camera: as if a little ahead of it
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    x0 = Math.max(-1, x0 - 0.08); x1 = Math.min(1, x1 + 0.08); y0 = Math.max(-1, y0 - 0.08); y1 = Math.min(1, y1 + 0.08);
    if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return;
    const kx = 2 / (x1 - x0), ky = 2 / (y1 - y0);
    e[0] *= kx; e[5] *= ky; e[8] = kx * (x0 + x1) / 2; e[9] = ky * (y0 + y1) / 2;
  }
}

// A shape's plainer stand-in for the mirror: the same corners (shared, so no more memory for them), fewer triangles.
export function plainer(geo, index) {
  const g = geo.userData.mirror = new THREE.BufferGeometry();
  for (const name in geo.attributes) g.setAttribute(name, geo.attributes[name]);
  g.setIndex(index);
  geo.addEventListener('dispose', () => g.dispose());
  return geo;
}
// The ground in 2 m squares where the view has 1 m ones (n of them along a side): the same shoreline to the eye under the ripples.
const COARSE = new Map();
export function coarseIndex(n) {
  if (!COARSE.has(n)) {
    const at = [], w = n + 1;
    for (let j = 0; j < n; j += 2) for (let i = 0; i < n; i += 2) {
      const a = j * w + i, b = a + 2 * w, c = b + 2, d = a + 2;
      at.push(a, b, d, b, c, d);
    }
    COARSE.set(n, new THREE.BufferAttribute(new Uint16Array(at), 1));
  }
  return COARSE.get(n);
}

// ?fps: frames a second and milliseconds a frame, averaged over the last second, and the last frame's draw calls and
// triangles, top left.
if (typeof location !== 'undefined' && /[?&]fps/.test(location.search)) {
  const el = Object.assign(document.createElement('div'), { style: 'position:fixed;left:8px;top:8px;z-index:99;font:600 14px monospace;color:#fff;background:#0008;padding:3px 6px;border-radius:4px;pointer-events:none' });
  document.body.appendChild(el);
  let n = 0, t0 = performance.now();
  const tick = now => { n++; if (now - t0 > 1000) { const r = window.renderer?.info.render; el.textContent = `${(n * 1000 / (now - t0)).toFixed(0)} fps · ${((now - t0) / n).toFixed(1)} ms` + (r ? ` · ${r.calls} draw calls · ${(r.triangles / 1e6).toFixed(2)} M triangles` : ''); n = 0; t0 = now; } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
