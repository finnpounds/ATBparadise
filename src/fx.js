// Graphics experiments (thread "Test graphics techniques", 2026-12-19). None is on unless named in the address:
// ?fx=soft,tone,ground,trees,leaves,rocks,reflect,mist (any of them, comma separated). Without ?fx the game draws
// exactly as before. Each one is a prototype for judging looks against frame time, not a finished feature.
//   soft    soft shadow edges (three's PCFSoftShadowMap)       vsm     variance shadow maps, blurred
//   tone    Khronos Neutral tone mapping (soft highlights, keeps the colours)               ground  procedural detail on the ground, by surface
//   trees   branching (fractal) broadleaf trees, tiered pines  leaves  alpha-masked leaf cards for broadleaf crowns
//   rocks   displaced rocks (subdivided, pushed by noise)      reflect planar reflection of the nearest pond
//   mist    height mist in the hollows (cheap "volumetric")
import * as THREE from 'three';
import { LIGHT } from './sky.js';

export const FX = new Set((/[?&]fx=([\w,]+)/.exec(location.search)?.[1] ?? '').split(',').filter(Boolean));
const base = THREE.Material.prototype.onBeforeCompile;

// Mist: the fog thickens low down, so hollows and pond basins fill with haze at a distance. Patched into the
// fog chunk sky.js already changed, before any material compiles. wlMist: (level, depth, strength, unused).
export const MIST = { wlMist: { value: new THREE.Vector4(0, 6, 0, 0) } };
if (FX.has('mist')) {
  const C = THREE.ShaderChunk;
  C.fog_pars_fragment += '\n#ifdef USE_FOG\n\tuniform vec4 wlMist;\n#endif';
  C.fog_fragment = C.fog_fragment.replace('gl_FragColor.rgb = mix(',
    `{ float wlLow = exp( - max( vWorldLight.y - wlMist.x, 0.0 ) / wlMist.y ), wlFar = 1.0 - exp( - length( vWorldLight - cameraPosition ) / 140.0 );
	fogFactor = max( fogFactor, wlMist.z * wlLow * wlFar ); }
	gl_FragColor.rgb = mix(`);
  THREE.Material.prototype.onBeforeCompile = function (shader, r) { base.call(this, shader, r); Object.assign(shader.uniforms, MIST); };
}

export function setupRenderer(renderer, sun) {
  window.fxRenderer = renderer;   // for the frame-time bench
  if (FX.has('mist')) {           // the mist lies about 9 m under the eye: hollows below you fill, the trail you're on stays clear
    const render = renderer.render.bind(renderer);
    renderer.render = (s, cam) => { MIST.wlMist.value.set(cam.position.y - 9, 5, 0.6, 0); return render(s, cam); };
  }
  if (FX.has('soft')) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (FX.has('vsm')) { renderer.shadowMap.type = THREE.VSMShadowMap; sun.shadow.radius = 6; sun.shadow.blurSamples = 12; }
  if (FX.has('tone')) { renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.15; }
}

// Ground: value noise at three scales darkens and lightens each fragment (so a 1 m cell is no longer one flat
// colour), and, read off the vertex colour as a stand-in for splat weights, green ground gets grass-blade
// streaks and brown ground speckled litter. The detail fades out with distance so it doesn't shimmer.
export function groundDetail(mat) {
  if (!FX.has('ground')) return;
  mat.customProgramCacheKey = () => 'fx-ground';
  mat.onBeforeCompile = function (shader, r) {
    base.call(this, shader, r);
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
	{
		vec2 q = vWorldLight.xz;
		float far = length( vWorldLight - cameraPosition ), amp = 1.0 / ( 1.0 + far * 0.035 );
		float d = 0.5 * wlNoise( q * 1.7 ) + 0.3 * wlNoise( q * 5.3 + 7.1 ) + 0.2 * wlNoise( q * 13.0 + 3.3 );
		float green = clamp( ( diffuseColor.g - max( diffuseColor.r, diffuseColor.b ) ) * 8.0, 0.0, 1.0 );
		float blades = wlNoise( q * vec2( 31.0, 7.0 ) ) * wlNoise( q * vec2( 6.0, 29.0 ) + 1.7 );
		float litter = step( 0.72, wlNoise( q * 9.0 + 11.0 ) );
		float k = mix( d + 0.25 * litter - 0.12, 0.6 * d + 0.9 * blades - 0.1, green );
		diffuseColor.rgb *= 1.0 + amp * 0.9 * ( k - 0.45 );
		float big = wlNoise( q * 0.06 );                           // broad patches: drier, then lusher
		diffuseColor.rgb *= mix( vec3( 1.05, 1.0, 0.9 ), vec3( 0.94, 1.03, 1.0 ), big );
	}`);
  };
}

// Geometry helpers: everything is flat shaded, so pieces are merged as plain non-indexed triangles.
const merge = list => {
  const g = new THREE.BufferGeometry();
  for (const name of ['position', 'normal']) g.setAttribute(name, new THREE.Float32BufferAttribute(list.flatMap(x => [...x.toNonIndexed().attributes[name].array]), 3));
  return g;
};
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

const DEPTH = +(/[?&]depth=(\d)/.exec(location.search)?.[1] ?? 2);   // 3 is bushier and dearer
// A branching broadleaf: a trunk that forks three ways, each limb forking again (depth 3), and a clump of leaves
// on every tip. Returns [trunk and limbs, crown], the crown centred on 7.7 m like the old crown so it shrinks the same.
function fractalTree(seed = 7) {
  const r = rnd(seed), wood = [], tips = [], up = new THREE.Vector3(0, 1, 0);
  const limb = (from, dir, len, rad, depth) => {
    const to = from.clone().addScaledVector(dir, len);
    const g = new THREE.CylinderGeometry(rad * 0.7, rad, len, depth > 1 ? 5 : 4, 1, true).translate(0, len / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir)).translate(from.x, from.y, from.z);
    wood.push(g);
    if (depth === 0) { tips.push(to); return; }
    const n = depth === DEPTH ? 3 : 2 + (r() < 0.5 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const a = (k / n + r() * 0.3) * Math.PI * 2, tilt = 0.45 + r() * 0.4;
      const d = new THREE.Vector3(Math.sin(a) * Math.sin(tilt), Math.cos(tilt), Math.cos(a) * Math.sin(tilt)).lerp(dir, 0.35).normalize();
      limb(to, d, len * (0.62 + r() * 0.12), rad * 0.62, depth - 1);
    }
  };
  limb(new THREE.Vector3(0, 0, 0), up, 4.4, 0.2, DEPTH);
  const crown = merge(tips.map((t, i) => new THREE.IcosahedronGeometry((DEPTH < 3 ? 1.35 : 0.95) + 0.35 * r(), 0).scale(1, 0.75, 1).rotateY(i).translate(t.x, t.y + 0.3, t.z)));
  // Fit the canopy to the old crown's box (about 5 m wide, 7.7 m to its middle).
  crown.computeBoundingBox(); const bb = crown.boundingBox, mid = (bb.min.y + bb.max.y) / 2, s = 7.7 / (mid || 1);
  for (const g of [...wood, crown]) g.scale(1, s, 1);
  return [merge(wood), crown, tips.map(t => t.setY((t.y + 0.3) * s))];
}

// A pine in three tiers of cone, each a little twisted, instead of one cone.
const tieredPine = () => merge([0, 1, 2].map(k => new THREE.ConeGeometry(1.6 - 0.4 * k, 3.2 - 0.4 * k, 7).rotateY(k * 0.7).translate(0, 4.0 + 1.7 * k, 0)));

// Leaf cards: a crown made of crossed square cards with a painted clump of leaves, cut out by alpha test.
// Normals point out from the crown's middle (the usual foliage trick), so the clump shades like a ball.
let leafTex;
function leafTexture() {
  if (leafTex) return leafTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = rnd(3);
  for (let i = 0; i < 140; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 50, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d;
    const v = 150 + r() * 105 | 0;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.beginPath(); g.ellipse(x, y, 5 + r() * 4, 2.5 + r() * 2, r() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  leafTex = new THREE.CanvasTexture(c); leafTex.colorSpace = THREE.SRGBColorSpace;
  return leafTex;
}
function leafCards(centres) {
  const r = rnd(11), pos = [], nor = [], uv = [], up = new THREE.Vector3();
  const q = new THREE.Quaternion(), e = new THREE.Euler(), corner = new THREE.Vector3();
  for (const c of centres) for (let k = 0; k < 3; k++) {
    const ctr = c.clone().add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.2)), size = 1.7 + r() * 0.6;
    q.setFromEuler(e.set(r() * Math.PI, r() * Math.PI, r() * Math.PI));
    const quad = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, -1, 0, 0], [1, 1, 1, 1], [-1, 1, 0, 1]];
    for (const [x, y, u, v] of quad) {
      corner.set(x * size / 2, y * size / 2, 0).applyQuaternion(q).add(ctr);
      pos.push(corner.x, corner.y, corner.z);
      up.copy(corner).sub(new THREE.Vector3(0, 7.7, 0)).normalize();
      nor.push(up.x, up.y, up.z); uv.push(u, v);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

// Swaps the tree shapes main.js uses (shapes[kind] = [trunk, crown], and the broadleaf branches) and, for leaf
// cards, the crown material. Returns { branchShape, crownMat } overrides or nothing.
export function treeShapes(shapes) {
  const out = {};
  if (!FX.has('trees') && !FX.has('leaves')) return out;
  const [wood, crown, tips] = fractalTree();
  if (FX.has('trees')) { out.branchShape = wood; shapes.leafy[0] = null; shapes.leafy[1] = crown; shapes.pines[1] = tieredPine(); }
  if (FX.has('leaves')) {
    shapes.leafy[1] = leafCards(FX.has('trees') ? tips.map(t => t) : [0, 1, 2, 3, 4, 5].map(k => new THREE.Vector3(Math.sin(k) * 1.4, 7.7 + (k % 3 - 1) * 0.8, Math.cos(k) * 1.4)));
    out.crownMat = Object.assign(new THREE.MeshLambertMaterial({ color: 0xffffff, map: leafTexture(), alphaTest: 0.5, side: THREE.DoubleSide }), { defines: { LEAFY: '' } });
  }
  return out;
}

// Rocks: an icosahedron split once and each corner pushed in or out by noise, so rocks are lumpy, not twenty-sided.
export function rockShape(fallback) {
  if (!FX.has('rocks')) return fallback;
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, v = new THREE.Vector3();
  const n = (x, y, z) => Math.sin(x * 3.1 + y * 1.7) * 0.5 + Math.sin(y * 2.3 + z * 3.7) * 0.3 + Math.sin(z * 4.1 + x * 2.9) * 0.2;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.16 * n(v.x, v.y, v.z)); v.y *= v.y < 0 ? 0.6 : 0.85; p.setXYZ(i, v.x, v.y, v.z); }
  return merge([g]);
}

// Planar reflection: before each frame, the scene is drawn again from a camera mirrored in the nearest pond's
// surface into a half-size picture, and the water shader shows it (rippled) where it would show the sky.
export function reflections(renderer, scene, camera, sheets, waterMat) {
  if (!FX.has('reflect') || !sheets.length) return;
  const half = new THREE.Vector2(), target = new THREE.WebGLRenderTarget(1, 1, { samples: 0 });
  const mirror = new THREE.PerspectiveCamera(), normal = new THREE.Vector3(0, 1, 0), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
  const frustum = new THREE.Frustum(), pv = new THREE.Matrix4();
  const at = new THREE.Vector3(), look = new THREE.Vector3(), tm = new THREE.Matrix4();
  const spheres = sheets.map(s => { s.geometry.computeBoundingSphere(); return s.geometry.boundingSphere.clone().applyMatrix4(s.matrixWorld); });
  Object.assign(waterMat.uniforms, { reflTex: { value: target.texture }, reflMat: { value: tm }, reflOn: { value: 0 } });
  waterMat.defines = { ...waterMat.defines, FX_REFLECT: '' };
  waterMat.needsUpdate = true;
  const render = renderer.render.bind(renderer);
  window.fxReflect = { target, on: true };
  renderer.render = (s, cam) => {
    if (s === scene && window.fxReflect.on) {
      let best = null, dist = Infinity;
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));   // only a pond in view is worth mirroring
      sheets.forEach((sh, i) => { spheres[i].center.y = sh.position.y; const d = spheres[i].distanceToPoint(cam.position); if (sh.visible && d < dist && frustum.intersectsSphere(spheres[i])) { dist = d; best = sh; } });
      waterMat.uniforms.reflOn.value = 0;
      if (best && dist < cam.far * 0.8 && cam.position.y > best.position.y) {
        renderer.getDrawingBufferSize(half).multiplyScalar(0.5);
        if (target.width !== half.x || target.height !== half.y) target.setSize(half.x, half.y);
        const y0 = best.position.y;
        at.set(cam.position.x, y0, cam.position.z);
        cam.getWorldDirection(look); look.add(cam.position);
        mirror.position.set(cam.position.x, 2 * y0 - cam.position.y, cam.position.z);   // the camera and what it looks at, mirrored in the water
        mirror.up.set(0, 1, 0).applyQuaternion(cam.quaternion).reflect(normal);
        mirror.lookAt(look.x, 2 * y0 - look.y, look.z);
        mirror.near = cam.near; mirror.far = cam.far; mirror.projectionMatrix.copy(cam.projectionMatrix);
        mirror.updateMatrixWorld(); mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
        tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
        // Cut off everything under the water with an oblique near plane (as three's Reflector does).
        plane.setFromNormalAndCoplanarPoint(normal, at).applyMatrix4(mirror.matrixWorldInverse);
        clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
        const e = mirror.projectionMatrix.elements;
        q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
        clip.multiplyScalar(2 / clip.dot(q));
        e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
        const wasAuto = renderer.shadowMap.autoUpdate, wasTarget = renderer.getRenderTarget();
        for (const sh of sheets) sh.userData.was = sh.visible, sh.visible = false;
        renderer.shadowMap.autoUpdate = false;   // this frame's shadows are drawn once, for the real camera
        renderer.setRenderTarget(target); render(s, mirror); renderer.setRenderTarget(wasTarget);
        renderer.shadowMap.autoUpdate = wasAuto;
        for (const sh of sheets) sh.visible = sh.userData.was;
        waterMat.uniforms.reflOn.value = 1;
      }
    }
    return render(s, cam);
  };
}

export const has = n => FX.has(n);
export { LIGHT };

// fps: a frame-rate readout in the top left (average over the last second), for comparing flags on a real GPU.
if (FX.has('fps')) {
  const el = Object.assign(document.createElement('div'), { style: 'position:fixed;left:8px;top:8px;z-index:99;font:600 14px monospace;color:#fff;background:#0008;padding:3px 6px;border-radius:4px' });
  document.body.appendChild(el);
  let n = 0, t0 = performance.now();
  const tick = now => { n++; if (now - t0 > 1000) { el.textContent = `${(n * 1000 / (now - t0)).toFixed(0)} fps · ${((now - t0) / n).toFixed(1)} ms · fx: ${[...FX].join(',')}`; n = 0; t0 = now; } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
