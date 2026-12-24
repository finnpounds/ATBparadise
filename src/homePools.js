// The slickrock pools (Homespoke's desert): rain fills the hollows in the bare rock (world.POOLS), and they stand for the better part of a day after it. By day they hold the
// sky and the mesas; on a clear night the stars, each where your eye would really find it. Ride through one and it is a puddle, only better placed.
//
// The water is a flat sheet in each hollow, so the rock itself draws the shore. It is the puddles' own material (sky.js), and the nearest one gets their mirror (looks.js).
// The stars are the sky's own points (sky.js), drawn once more for each of the two nearest pools: put on the water where the ray from your eye to the star's mirror image goes through it.
import * as THREE from 'three';
import { poolsNow } from './homeWeather.js';

const NEAR = 260;            // m

export function createHomePools({ scene, camera, world, state, water, toast }) {
  const list = (world.POOLS ?? []).filter(p => p.y != null), D = () => state.homeDays ??= {}, N = 22;
  if (!list.length) return { frame() {}, list: [], wet: () => false };
  const geo = new THREE.BufferGeometry(), pos = [], rim = [], idx = [];
  for (const p of list) {
    const base = pos.length / 3, at = (u, v, k) => { pos.push(p.x + p.s * u + p.c * v, p.y, p.z + p.c * u - p.s * v); rim.push(k); };
    at(0, 0, 0); for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2; at(Math.cos(t) * p.a * 0.9, Math.sin(t) * p.b * 0.9, 0.45); }
    for (let i = 0; i < N; i++) idx.push(base, base + 1 + (i + 1) % N, base + 1 + i);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('rim', new THREE.Float32BufferAttribute(rim, 1)); geo.setAttribute('wood', new THREE.Float32BufferAttribute(rim.map(() => 0), 1)); geo.setIndex(idx);
  const sheet = new THREE.Mesh(geo, water); sheet.name = 'slickrock pools'; sheet.visible = false; scene.add(sheet);

  function wetten() { sheet.material = new THREE.ShaderMaterial({ uniforms: { ...water.uniforms, fill: { value: 1 } }, defines: { ...water.defines }, vertexShader: water.vertexShader, fragmentShader: water.fragmentShader, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }); }      // late, when the mirror has put its own things in it
  let sky = null, skies = [], laid = -1, told = false;
  function stars() {
    scene.traverse(o => { if (!sky && o.isPoints && o.geometry.attributes.kind && o.material.uniforms?.amount) sky = o; });
    if (!sky) return;
    skies = [0, 1].map(() => {
      const at = { value: new THREE.Vector4() }, lie = { value: new THREE.Vector4() }, level = { value: 0 }, u = sky.material.uniforms;
      const m = new THREE.Points(sky.geometry, new THREE.ShaderMaterial({ uniforms: { amount: u.amount, time: u.time, px: u.px, at, lie, level }, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
        vertexShader: `attribute vec4 kind; uniform float amount, time, px, level; uniform vec4 at, lie; varying vec3 vStar;
          void main() {
            float up = position.y / 300.0, high = cameraPosition.y - level;
            vec2 on = cameraPosition.xz + position.xz * ( high / max( position.y, 1.0 ) );                // where on the water
            on += 0.012 * vec2( sin( time * 1.3 + on.y * 9.0 ), cos( time * 1.1 + on.x * 8.0 ) );           // it is never quite still
            vec2 d = on - at.xy; float r = length( vec2( dot( d, lie.xy ) / at.z, dot( d, vec2( lie.y, - lie.x ) ) / at.w ) );
            float glancing = 0.7 + 0.3 * pow( 1.0 - up, 2.0 ), twinkle = 1.0 + 0.45 * kind.a * sin( time * ( 2.0 + 5.0 * fract( position.x * 0.37 ) ) + position.z );
            vStar = kind.rgb * min( 1.2, 0.5 + 1.3 * kind.a ) * twinkle * amount * glancing * smoothstep( 0.1, 0.3, up ) * step( r, 0.88 ) * step( 0.05, high );
            gl_PointSize = px * ( 1.7 + 2.8 * kind.a );
            gl_Position = r > 1.0 ? vec4( 2.0, 2.0, 2.0, 1.0 ) : projectionMatrix * viewMatrix * vec4( on.x, level - 0.07, on.y, 1.0 );                 // just under the water, which lets it through, so the rock at the shore hides it
          }`,
        fragmentShader: `varying vec3 vStar; void main() { gl_FragColor = vec4( vStar * ( 1.0 - smoothstep( 0.3, 1.0, 2.0 * length( gl_PointCoord - 0.5 ) ) ), 1.0 );
          #include <colorspace_fragment>
          }` }));
      m.frustumCulled = false; m.visible = false; m.renderOrder = 3; m.userData = { at, lie, level }; scene.add(m); return m;
    });
  }
  const seen = list.map(p => ({ ...p, y: 1e6 }));           // for the mirror (main.js): out of sight while dry
  return {
    list: seen, wet: () => laid > 0.03,
    // raining: how hard, 0 to 1; day 0 to 1; near: where you are. full: hold them there (the pictures and the story).
    frame(dt, { raining = 0, day = 1, p, free = false, full = null }) {
      const f = full ?? (D().pools = poolsNow(D().pools ?? 0, raining, day, dt)), e = camera.position; world.fillPools?.(f);
      if (Math.abs(f - laid) > 0.004) {
        laid = f; const P = geo.attributes.position;
        list.forEach((q, i) => { const y = q.y - q.deep * (1 - 0.93 * f) + 0.004; for (let j = 0; j <= N; j++) P.setY(i * (N + 1) + j, y); seen[i].y = f > 0.03 ? y : 1e6; }); P.needsUpdate = true; geo.computeBoundingSphere();
      }
      const by = f > 0.03 ? list.map((q, i) => [Math.hypot(q.x - e.x, q.z - e.z), i]).sort((a, b) => a[0] - b[0]) : [];
      sheet.visible = by.length > 0 && by[0][0] < NEAR;
      if (sheet.visible && sheet.material === water) wetten();
      const dark = 1 - day; if (sheet.visible && dark > 0.4 && !skies.length) stars();
      skies.forEach((m, n) => { const [d, i] = by[n] ?? [1e9]; m.visible = d < 45 && dark > 0.4; if (!m.visible) return; const q = list[i]; m.userData.at.value.set(q.x, q.z, q.a, q.b); m.userData.lie.value.set(q.s, q.c, 0, 0); m.userData.level.value = seen[i].y; });
      if (free && !told && f > 0.6 && raining < 0.05 && Math.hypot(list[0].x - p.x, list[0].z - p.z) < 60) { told = true; toast('The rock kept the rain.', 4); } if (f < 0.1) told = false;
    },
  };
}
