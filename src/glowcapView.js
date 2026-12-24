// What the glowcap does, drawn (glowcap.js has the rules): the clump in the woods, the colours in the sky, and the bending of the picture.
// Nothing here costs anything until it is on: the sky's sheet is hidden and the finished picture is left alone.
import * as THREE from 'three';
import { createTrip, findGlowcap, restock, BEND, BESIDE, CLUMP } from './glowcap.js';
import { dressProp, propMesh } from './handheld.js';
import { addTo } from './snacks.js';

// The same bending as warp() in glowcap.js.
const n = v => v.toFixed(4), WARP = /* glsl */`
  float ease(float v) { v = clamp(v, 0., 1.); return v * v * (3. - 2. * v); }
  vec2 warp(vec2 uv, vec3 d) {
    vec2 p = (uv - .5) * vec2(aspect, 1.);
    float A = bend * ${n(BEND.breathe)} * ease(min(uv.x, 1. - uv.x) / .14) * ease(min(uv.y, 1. - uv.y) / .14);
    vec2 o = A * vec2(sin(d.y * 11. + d.x * 5. - d.z * 4. + t * .7) + .6 * sin(d.x * 13. + d.y * 6. + d.z * 9. - t * .45),
      sin(d.x * 9. - d.z * 10. + t * .55) + .6 * sin(d.z * 14. + d.x * 8. - d.y * 7. + t * .38));
    float b = ease(1. - length(p) / (.5 * min(aspect, 1.))), a = bend * ${n(BEND.swirl)} * sin(t * .31) * b, s = 1. + bend * ${n(BEND.swell)} * sin(t * .47) * b;
    p = mat2(cos(a), sin(a), -sin(a), cos(a)) * p * s + o;
    return p / vec2(aspect, 1.) + .5;
  }`;
const SHEET = () => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));   // one triangle over the whole screen

export function createGlowcap({ state, renderer, scene, camera, world, map, still = () => false }) {
  const trip = createTrip(), U = { t: { value: 0 }, bend: { value: 0 }, aspect: { value: 1 }, shot: { value: null }, view: { value: new THREE.Matrix3() }, lens: { value: new THREE.Vector2() } };

  // The sky: soft bands of colour that fold into each other, and overhead a slow flower of eight petals. Drawn on the sky's own pixels only,
  // over the clouds and under anything see-through nearer by; it thins to nothing at the horizon, so the haze still meets the land.
  const skyU = { t: U.t, on: { value: 0 } };
  const sky = new THREE.Mesh(SHEET(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: skyU,
    vertexShader: /* glsl */`varying vec3 way;
      void main() { way = transpose(mat3(viewMatrix)) * vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.); gl_Position = vec4(position.xy, .99999, 1.); }`,
    fragmentShader: /* glsl */`uniform float t, on; varying vec3 way;
      void main() {
        vec3 d = normalize(way); float up = smoothstep(.03, .42, d.y);
        if (up <= 0.) discard;
        vec2 q = d.xz / (d.y + .45) * 1.7;
        q += .42 * sin(q.yx * 2.1 + vec2(t * .13, -t * .11)); q += .24 * sin(q.yx * 4.3 + vec2(-t * .17, t * .15));
        float v = .5 + .5 * sin(q.x * 3.4 + sin(q.y * 1.9 + t * .1) * 1.6 + t * .16), r = acos(clamp(d.y, -1., 1.)), a = atan(d.z, d.x) + t * .035;
        float petal = cos(a * 8. + 1.4 * sin(r * 5. - t * .3)), flower = (.5 + .5 * sin(r * 17. - t * .42 + petal * 1.5)) * smoothstep(1.35, .5, r);
        vec3 c = .64 + .3 * cos(6.2832 * (v * .55 + flower * .22 + t * .012 + vec3(0., .36, .68)));
        float k = on * up * (.1 + .24 * smoothstep(.2, 1., v) + .2 * flower * flower);
        gl_FragColor = vec4(c * c, k);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = -0.25; sky.visible = false; scene.add(sky);

  // The picture: the finished frame copied where it is, on the graphics card, and drawn again bent. The colours come apart a hair and turn slowly.
  const flat = new THREE.Scene(), eye = new THREE.Camera(), size = new THREE.Vector2(); let shot = null;
  flat.add(Object.assign(new THREE.Mesh(SHEET(), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: U,
    vertexShader: 'varying vec2 at; void main() { at = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */`uniform sampler2D shot; uniform float t, bend, aspect; uniform mat3 view; uniform vec2 lens; varying vec2 at; ${WARP}
      void main() {
        vec3 d = normalize(view * vec3((at * 2. - 1.) * lens, -1.)); vec2 off = warp(at, d) - at;
        vec3 c = vec3(texture2D(shot, at + off * 1.12).r, texture2D(shot, at + off).g, texture2D(shot, at + off * .88).b);
        float turn = bend * .36 * sin(d.x * 5. + d.y * 7. - d.z * 4. + t * .33), grey = dot(c, vec3(.299, .587, .114));
        vec3 axis = vec3(.57735), h = c * cos(turn) + cross(axis, c) * sin(turn) + axis * dot(axis, c) * (1. - cos(turn));
        h += grey - dot(h, vec3(.299, .587, .114));                  // as bright as it was: only its colour turns
        gl_FragColor = vec4(mix(vec3(grey), h, 1. + .22 * bend), 1.);
      }` })), { frustumCulled: false }));
  const draw = renderer.render.bind(renderer);
  renderer.render = (s, cam) => {
    draw(s, cam);
    if (s !== scene || cam !== camera || renderer.getRenderTarget() || !(U.bend.value > 0.01)) return;
    renderer.getDrawingBufferSize(size);
    if (!shot || shot.image.width !== size.x || shot.image.height !== size.y) {
      shot?.dispose();
      shot = new THREE.FramebufferTexture(size.x, size.y); shot.minFilter = shot.magFilter = THREE.LinearFilter;
      U.shot.value = shot;
    }
    U.aspect.value = size.x / size.y; U.view.value.setFromMatrix4(camera.matrixWorld);
    U.lens.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]);
    renderer.copyFramebufferToTexture(shot);
    const { autoReset } = renderer.info; renderer.info.autoReset = false;   // its one triangle is no reason to forget what the world cost
    draw(flat, eye);
    renderer.info.autoReset = autoReset;
  };

  // The clump: five of them, the biggest a hand high, lit from inside. They can be made out by day and seen from the trail at night.
  const spot = findGlowcap(world, BESIDE[map]), clump = new THREE.Group(); let near = 0;
  if (spot) {
    [[0, 0, 2.6], [0.19, 0.07, 1.8], [-0.14, 0.15, 2], [0.05, -0.2, 1.5], [-0.2, -0.09, 1.2]].forEach(([x, z, k], i) => {
      const m = dressProp(propMesh(), 'snack', 'glowcap');
      m.material = GLOW; m.scale.setScalar(k); m.position.set(x, world.height(spot.x + x, spot.z + z) - world.height(spot.x, spot.z) + 0.05 * k, z); m.rotation.set(0.12 * Math.sin(i * 2.1), i * 1.3, 0.12 * Math.cos(i * 1.7));
      clump.add(m);
    });
    clump.position.set(spot.x, world.height(spot.x, spot.z), spot.z); clump.visible = false; scene.add(clump);
  }

  return {
    trip, spot, sky,
    // Once a frame of the world, however it is being gone about.
    frame(dt) {
      trip.step(state, dt);
      const quiet = still() || !!scene.userData.lastSky;     // a cutscene, and the second story's last sky, keep the picture they were made with
      U.t.value = trip.t;
      skyU.on.value = quiet ? 0 : trip.sky; sky.visible = skyU.on.value > 0.004;
      U.bend.value = quiet || state.settings.bending === false ? 0 : trip.bend;
      if (!sky.visible && shot && !U.bend.value) { shot.dispose(); shot = U.shot.value = null; }
      if (spot) clump.visible = state.glowcapAt !== restock(state) && Math.hypot(camera.position.x - spot.x, camera.position.z - spot.z) < 90;
    },
    // Rode or walked up to it: picks what is there, and says so.
    pick(x, z, dt) {
      if (!spot || (near -= dt) > 0) return '';
      near = 0.25;
      if (state.glowcapAt === restock(state) || Math.hypot(spot.x - x, spot.z - z) > 1.8) return '';
      state.glowcapAt = restock(state); clump.visible = false;
      addTo(state, 'snack', 'glowcap', CLUMP);
      return `A glowcap. You take ${['', 'one', 'two', 'three'][CLUMP]} and leave the little ones. Good with a kendama, somebody told you once.`;
    },
  };
}
const GLOW = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2bd4c4, emissiveIntensity: 0.42 });
