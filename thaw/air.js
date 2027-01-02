// Each country has air of its own: a tint to the sky and the haze, and something coming down, or going up, in it. One draw for all of it, and none where the air is clear.
import * as THREE from 'three';
import * as I from './planet.js';
import { BENT, NIGHT } from './scenery.js';

const { smooth, KETTLE, SALT, SUN, UPSTAIRS, HUSH, REEDS } = I, C = h => new THREE.Color(h), near = (o, a, b) => (x, z) => smooth(a, b, Math.hypot(x - o.x, z - o.z));
// at: how much of it there is at a place; sky, much: what the sky goes toward and how far; then the motes: color, size (m), fall (m/s, under 0 goes up), drift (m/s), sway (m), many (0 to 1), glow: whether they shine at night
const AIRS = [
  { id: 'snow', at: (x, y, z) => smooth(-270, -330, z) * smooth(40, 62, y) * smooth(190, 120, y), sky: C(0xdfeaf6), much: 0.5, color: C(0xffffff), size: 0.13, fall: 2.6, drift: 2.4, sway: 0.8, many: 1, glow: 0 },
  { id: 'blossom', at: (x, y, z) => smooth(-190, -260, x) * smooth(110, 50, z) * smooth(-90, -50, z) * smooth(120, 80, y), sky: C(0xf3c3d6), much: 0.3, color: C(0xf9b6cc), size: 0.17, fall: 1.0, drift: 1.6, sway: 1.8, many: 0.5, glow: 0 },
  { id: 'seed', at: (x, y, z) => near(REEDS, 100, 66)(x, z) * smooth(110, 70, y), sky: C(0xf0dc8e), much: 0.42, color: C(0xfff0a0), size: 0.1, fall: -0.35, drift: 1.2, sway: 1.4, many: 0.7, glow: 0.8 },
  { id: 'dust', at: (x, y, z) => near(HUSH, 104, 74)(x, z) * smooth(165, 120, y), sky: C(0xa892d8), much: 0.5, color: C(0xc9b4ff), size: 0.08, fall: -1.3, drift: 0, sway: 0.3, many: 0.8, glow: 1 },
  { id: 'steam', at: (x, y, z) => near(KETTLE, 98, 62)(x, z) * smooth(125, 75, y), sky: C(0xfbd9c0), much: 0.45, color: C(0xffffff), size: 2.6, fall: -2.2, drift: 0.7, sway: 1.2, many: 0.16, glow: 0, soft: 0.13 },
  { id: 'glitter', at: (x, y, z) => near(SALT, 112, 84)(x, z) * smooth(70, 35, y), sky: C(0xf8bccb), much: 0.55, color: C(0xfff2f4), size: 0.06, fall: 0.15, drift: 2.2, sway: 0.3, many: 0.6, glow: 1 },
  { id: 'sparks', at: (x, y, z) => near(SUN, 95, 60)(x, z) * smooth(140, 105, y), sky: C(0xf4c987), much: 0.3, color: C(0xffcf6a), size: 0.09, fall: -0.9, drift: 0.5, sway: 1.0, many: 0.5, glow: 1 },
  { id: 'letters', at: (x, y, z) => near(UPSTAIRS, 150, 100)(x, z) * smooth(105, 135, y), sky: C(0xe6d3f2), much: 0.4, color: C(0xfffaf0), size: 0.15, fall: 0.5, drift: 2.6, sway: 2.4, many: 0.3, glow: 0.3 },
];
export function createAir(scene, small) {
  const N = small ? 260 : 800, SPAN = 44, q = new Float32Array(N * 3), rnd = I.dice(8); for (let i = 0; i < q.length; i++) q[i] = rnd(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(q, 3));
  const u = { off: { value: new THREE.Vector3() }, eye: { value: new THREE.Vector3() }, t: { value: 0 }, tall: { value: 800 }, color: { value: C(0xffffff) }, k: { value: 0 }, size: { value: 0.1 }, sway: { value: 1 }, many: { value: 1 }, soft: { value: 1 }, lum: { value: 1 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `uniform vec3 off, eye; uniform float t, tall, size, sway, many, k; varying float a; ${BENT} void main() { vec3 p = position * ${SPAN.toFixed(1)} + off; p.xz += sway * vec2( sin( t * 0.9 + position.y * 40.0 ), cos( t * 0.7 + position.x * 40.0 ) ); p = eye + mod( p - eye, ${SPAN.toFixed(1)} ) - ${(SPAN / 2).toFixed(1)}; vec4 v = bent( viewMatrix * vec4( p, 1.0 ) ); float d = length( v.xyz ); a = k * step( fract( position.x * 77.7 + position.z * 13.3 ), many ) * smoothstep( ${(SPAN / 2).toFixed(1)}, ${(SPAN * 0.36).toFixed(1)}, d ) * smoothstep( size * 2.0, size * 2.0 + 2.0, d ); gl_PointSize = a > 0.01 ? clamp( size * ( 0.6 + 0.8 * position.y ) * tall / d, 1.5, 260.0 ) : 0.0; gl_Position = projectionMatrix * v; }`,
    fragmentShader: 'uniform vec3 color; uniform float soft, lum; varying float a; void main() { float d = length( gl_PointCoord - 0.5 ) * 2.0; if ( a < 0.01 || d > 1.0 ) discard; gl_FragColor = vec4( color * lum, a * ( soft < 0.9 ? soft * ( 1.0 - d ) * ( 1.0 - d ) * 2.0 : smoothstep( 1.0, 0.55, d ) ) );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
  let now = null, k = 0; const tint = C(0xffffff); let much = 0, seen = null;
  // The strongest air where you are. At another one the motes of the last thin out before the next come.
  return { mesh: m, get id() { return k > 0.3 ? now?.id : null; },
    sense(dt, x, y, z) { let best = null, top = 0.02; for (const A of AIRS) { const v = A.at(x, y, z); if (v > top) { top = v; best = A; } } if (!best) top = 0; seen = best; const f = 1 - Math.exp(-1.6 * dt); if (best) { if (much < 0.01) tint.copy(best.sky); else tint.lerp(best.sky, f); } much += ((best ? best.much * top : 0) - much) * f; if (best !== now) { k = Math.max(0, k - 1.6 * dt); if (!k) now = best; } else k += (top - k) * f; },
    // The sky's color, toward this country's. By night there is less to see it by.
    color(sky) { if (much > 0.003) sky.lerp(tint, much * (1 - 0.82 * NIGHT.value)); },
    update(dt, eye, t, tall, lum) { m.visible = !!now && k > 0.01; if (!m.visible) return; const o = u.off.value; o.y = (o.y - now.fall * dt) % SPAN; o.x = (o.x + now.drift * 0.8 * dt) % SPAN; o.z = (o.z + now.drift * 0.6 * dt) % SPAN; u.eye.value.copy(eye); u.t.value = t % 6283; u.tall.value = tall; u.color.value.copy(now.color); u.k.value = k; u.size.value = now.size; u.sway.value = now.sway; u.many.value = now.many; u.soft.value = now.soft ?? 1; u.lum.value = I.mix(lum, 1, now.glow); } };
}
