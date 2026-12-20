// Cheap looks (Finn, 2026-12-19: "frame rate is crucial. implement the 5 that are close to free but worth having",
// after the graphics experiments): detail drawn into the ground, lumpy rocks, ponds that mirror their shores, and
// the tone mapping set in main.js. (The fifth, Poisson-disc spacing, is in world.js's plants.) ?fps puts a
// frame-rate readout in the corner, for judging any of it on a real GPU.
import * as THREE from 'three';

const base = THREE.Material.prototype.onBeforeCompile;   // sky.js's: the shared light uniforms

// Ground: value noise at two scales lightens and darkens each fragment, so a 1 m cell is no longer one flat
// colour. The vertex colour stands in for splat weights: green ground gets grass-blade streaks, brown ground
// speckled leaf litter. Broad patches make meadows drier here and lusher there. The detail fades with distance so
// it doesn't shimmer. wlNoise and vWorldLight come from sky.js's fog chunk.
export function groundDetail(mat) {
  mat.customProgramCacheKey = () => 'ground-detail';
  mat.onBeforeCompile = function (shader, r) {
    base.call(this, shader, r);
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
	#ifdef USE_FOG
	{
		vec2 q = vWorldLight.xz;
		float amp = 1.0 / ( 1.0 + length( vWorldLight - cameraPosition ) * 0.035 );
		float d = 0.6 * wlNoise( q * 1.7 ) + 0.4 * wlNoise( q * 5.3 + 7.1 );
		float green = clamp( ( diffuseColor.g - max( diffuseColor.r, diffuseColor.b ) ) * 8.0, 0.0, 1.0 );
		float blades = wlNoise( q * vec2( 31.0, 7.0 ) );
		float litter = step( 0.72, wlNoise( q * 9.0 + 11.0 ) );
		float k = mix( d + 0.25 * litter - 0.12, 0.6 * d + 0.55 * blades - 0.1, green );
		diffuseColor.rgb *= 1.0 + amp * 0.9 * ( k - 0.45 );
		diffuseColor.rgb *= mix( vec3( 1.05, 1.0, 0.9 ), vec3( 0.94, 1.03, 1.0 ), wlNoise( q * 0.06 ) );
	}
	#endif`);
  };
}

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

// Ponds mirror their shores (a setting, on by default: state.settings.reflections). Before each frame, if a pond is
// on screen and near, the land is drawn again from a camera mirrored in its surface into a picture a third the
// screen's size, and the water shader (sky.js) shows it, rippled, where it would show the sky. To keep it cheap the
// mirror draws only what is on layer MIRROR (the ground tiles and the trees' trunks and crowns: main.js), only REACH metres out (past
// that the picture is left clear and the water shows its own sky), and uses this frame's shadows rather than
// drawing them again. The picture is drawn every other frame (EVERY): the water looks it up through the mirror
// camera it was drawn from (reflMat), so a frame-old picture still lines up with the shore; only moving things lag.
export const MIRROR = 3;
const NEAR = 160, REACH = 220, SCALE = 1 / 3, EVERY = 2, CLEAR = new THREE.Color();
export function reflections(renderer, scene, camera, sheets, waterMat, on) {
  const size = new THREE.Vector2(), target = new THREE.WebGLRenderTarget(1, 1);
  const mirror = new THREE.PerspectiveCamera(), normal = new THREE.Vector3(0, 1, 0), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
  const frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), at = new THREE.Vector3(), look = new THREE.Vector3(), tm = new THREE.Matrix4();
  const spheres = sheets.map(s => { s.geometry.computeBoundingSphere(); return s.geometry.boundingSphere.clone(); });
  Object.assign(waterMat.uniforms, { reflTex: { value: target.texture }, reflMat: { value: tm }, reflOn: { value: 0 } });
  waterMat.defines = { ...waterMat.defines, REFLECT: '' };
  waterMat.needsUpdate = true;
  mirror.layers.set(MIRROR);
  const render = renderer.render.bind(renderer);
  let last = null, age = 0;
  renderer.render = (s, cam) => {
    waterMat.uniforms.reflOn.value = 0;
    if (s === scene && on()) {
      let best = null, dist = NEAR;
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));   // only a pond in view
      sheets.forEach((sh, i) => { spheres[i].center.y = sh.position.y; const d = spheres[i].distanceToPoint(cam.position); if (sh.visible && d < dist && frustum.intersectsSphere(spheres[i])) { dist = d; best = sh; } });
      if (best && cam.position.y > best.position.y && best === last && ++age < EVERY) waterMat.uniforms.reflOn.value = 1;   // last frame's picture
      else if (best && cam.position.y > best.position.y) {
        last = best; age = 0;
        renderer.getDrawingBufferSize(size).multiplyScalar(SCALE).floor();
        if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
        const y0 = best.position.y;
        at.set(cam.position.x, y0, cam.position.z);
        cam.getWorldDirection(look); look.add(cam.position);
        mirror.position.set(cam.position.x, 2 * y0 - cam.position.y, cam.position.z);   // the camera and what it looks at, mirrored in the water
        mirror.up.set(0, 1, 0).applyQuaternion(cam.quaternion).reflect(normal);
        mirror.lookAt(look.x, 2 * y0 - look.y, look.z);
        mirror.near = cam.near; mirror.far = Math.min(cam.far, REACH); mirror.projectionMatrix.copy(cam.projectionMatrix);
        mirror.updateMatrixWorld(); mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
        tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
        // Cut off everything under the water with an oblique near plane (as three's Reflector does).
        plane.setFromNormalAndCoplanarPoint(normal, at).applyMatrix4(mirror.matrixWorldInverse);
        clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
        const e = mirror.projectionMatrix.elements;
        q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
        clip.multiplyScalar(2 / clip.dot(q));
        e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
        const auto = renderer.shadowMap.autoUpdate, was = renderer.getRenderTarget(), bg = s.background, alpha = renderer.getClearAlpha();
        renderer.getClearColor(CLEAR);
        for (const sh of sheets) sh.userData.was = sh.visible, sh.visible = false;
        renderer.shadowMap.autoUpdate = false;
        s.background = null; renderer.setClearColor(CLEAR, 0);   // clear where nothing is drawn: the water's own sky shows there
        renderer.setRenderTarget(target); render(s, mirror); renderer.setRenderTarget(was);
        s.background = bg; renderer.setClearColor(CLEAR, alpha);
        renderer.shadowMap.autoUpdate = auto;
        for (const sh of sheets) sh.visible = sh.userData.was;
        waterMat.uniforms.reflOn.value = 1;
      } else last = null;
    } else if (s === scene) last = null;
    return render(s, cam);
  };
}

// ?fps: frames a second and milliseconds a frame, averaged over the last second, top left.
if (typeof location !== 'undefined' && /[?&]fps/.test(location.search)) {
  const el = Object.assign(document.createElement('div'), { style: 'position:fixed;left:8px;top:8px;z-index:99;font:600 14px monospace;color:#fff;background:#0008;padding:3px 6px;border-radius:4px;pointer-events:none' });
  document.body.appendChild(el);
  let n = 0, t0 = performance.now();
  const tick = now => { n++; if (now - t0 > 1000) { el.textContent = `${(n * 1000 / (now - t0)).toFixed(0)} fps · ${((now - t0) / n).toFixed(1)} ms`; n = 0; t0 = now; } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
