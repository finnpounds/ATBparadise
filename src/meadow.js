// Meadow grass (Finn, 2026-12-21: "I like the idea of meadow grass too"). Looks only. Within REACH of the camera the open grass stands
// up in thick patches with short turf between, a few wide blades a tuft, in the colour of the ground they grow on, all leaning and
// rocking with the wind's gusts (WL_SWAY, sky.js). It is made in 12 m squares, one a frame, nearest first, and each blade sinks
// into the ground over the last third of the way out, so none ever pops up. Where it grows is worked out from the place, with no
// dice, and it keeps off the trails, whatever is built and whatever there is to find.
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { onGolf } from './venues.js';
import { onPlot } from './homePlots.js';

const REACH = 42, SIDE = 12, TUFTS = 5.5, HIGH = 45;       // metres out; metres a square; tufts a square metre where thick; none drawn from this high up
const STRAW = new THREE.Color(0xe0cd84);
const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), u = x - xi, v = z - zi, fu = u * u * (3 - 2 * u), fv = v * v * (3 - 2 * v);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * fu + (c - a) * fv + (a - b - c + d) * fu * fv;
}
const ramp = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);

// How tall the grass stands at (x, z), 0 to 1, by its patches: thick stands some 15 m across, bare turf between.
export const thickAt = (x, z) => ramp((0.68 * noise(x / 15 + 71, z / 15 - 23) + 0.32 * noise(x / 4.3 - 9, z / 4.3 + 40) - 0.42) / 0.14);

const material = Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { defines: { LEAFY: '', WL_SWAY: '' } });
{
  const patch = material.onBeforeCompile;                  // sky.js's, which hands every material the light
  material.onBeforeCompile = function (shader, renderer) {
    patch.call(this, shader, renderer);
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
	transformed.y -= swayUp * smoothstep( ${(REACH * 0.62).toFixed(1)}, ${(REACH * 0.97).toFixed(1)}, distance( cameraPosition.xz, position.xz ) ) * 1.05;`);
    // Lit as the ground it stands on is, from both sides: blades lit each by its own facing look like litter.
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;');
  };
  material.customProgramCacheKey = () => 'meadow';
}

// keep: [x, z, metres] to stay clear of. gap(x, z): metres to the nearest road or trail's edge. tint(x, z, y, out): the ground's colour.
export function createMeadow(scene, { keep, gap, tint }) {
  const near = new Map(), squares = new Map(), K = 16;
  const short = k => {
    for (let i = Math.floor((k[0] - k[2]) / K); i <= Math.floor((k[0] + k[2]) / K); i++) for (let j = Math.floor((k[1] - k[2]) / K); j <= Math.floor((k[1] + k[2]) / K); j++) {
      const key = i + ',' + j; near.has(key) ? near.get(key).push(k) : near.set(key, [k]);
    }
  };
  keep.forEach(short);
  const clear = (x, z) => !near.get(Math.floor(x / K) + ',' + Math.floor(z / K))?.some(k => (x - k[0]) ** 2 + (z - k[1]) ** 2 < k[2] * k[2]);
  const c = new THREE.Color();

  function make(sx, sz) {
    const N = SIDE + 1, ys = new Float32Array(N * N), rgb = new Float32Array(N * N * 3), tall = new Float32Array(N * N);
    let any = false;
    // The ground on the near tiles' own 1 m corners, so the blades stand on what is drawn.
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = sx + i, z = sz + j, k = j * N + i;
      if (!world.openAt(x, z) || world.capAt(x, z) > 0.2 || world.surfaceAt(x, z) !== 'grass' || world.underFloor(x, z) || onGolf(x, z, 3) || onPlot(x, z, 0.5) || !clear(x, z)) continue;   // the mini golf courses are mown, 3 m round
      const g = gap(x, z), t = ramp((g - 0.5) / 2.2);
      if (t <= 0) continue;
      any = true; tall[k] = t; ys[k] = world.height(x, z, false);
      tint(x, z, ys[k], c); c.toArray(rgb, k * 3);
    }
    if (!any) return null;
    const pos = [], col = [], up = [], tries = Math.round(TUFTS * SIDE * SIDE);
    for (let n = 0; n < tries; n++) {
      const u = hash(sx + n * 0.371, sz - n * 0.113) * SIDE, v = hash(sz + n * 0.237, sx + n * 0.531) * SIDE, i = Math.min(SIDE - 1, Math.floor(u)), j = Math.min(SIDE - 1, Math.floor(v)), k = j * N + i;
      if (!tall[k] || !tall[k + 1] || !tall[k + N] || !tall[k + N + 1]) continue;
      const x = sx + u, z = sz + v, own = hash(x, z), thick = thickAt(x, z);
      if (own > 0.06 + 0.94 * thick) continue;
      const fu = u - i, fv = v - j, mix = a => fu + fv < 1 ? a[k] + (a[k + 1] - a[k]) * fu + (a[k + N] - a[k]) * fv : a[k + N + 1] + (a[k + N] - a[k + N + 1]) * (1 - fu) + (a[k + 1] - a[k + N + 1]) * (1 - fv);
      const y = mix(ys), h = mix(tall) * (0.17 + 0.5 * thick * (0.6 + 0.6 * (own * 7 % 1))), r = rgb[k * 3], g = rgb[k * 3 + 1], b = rgb[k * 3 + 2];
      if (h < 0.06) continue;
      for (let q = 0; q < 3; q++) {
        const a = (own * 13 + q * 0.37) % 1 * 6.283, w = 0.025 + 0.05 * h, out = 0.05 + h * (0.18 + 0.3 * (own * 19 + q * 0.43) % 0.3), sx1 = Math.sin(a), cz1 = Math.cos(a);
        const bx = x + sx1 * 0.05, bz = z + cz1 * 0.05, hh = h * (0.75 + 0.45 * ((own * 23 + q * 0.61) % 1)), light = 1.1 + 0.3 * ((own * 29 + q * 0.7) % 1), dry = 0.1 + 0.3 * thick * ((own * 31 + q * 0.3) % 1);   // some tips have gone to straw
        pos.push(bx - cz1 * w, y - 0.03, bz + sx1 * w, bx + cz1 * w, y - 0.03, bz - sx1 * w, bx + sx1 * out, y + hh, bz + cz1 * out);
        up.push(0, 0, hh + 0.03);
        for (let e = 0; e < 2; e++) col.push(r * 0.72, g * 0.76, b * 0.72);
        col.push(r * light + (STRAW.r - r) * dry, g * light + (STRAW.g - g) * dry, b * light + (STRAW.b - b) * dry);
      }
    }
    if (!pos.length) return null;
    const geo = new THREE.BufferGeometry(), nor = new Float32Array(pos.length);
    for (let i = 1; i < nor.length; i += 3) nor[i] = 1;
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('swayUp', new THREE.Float32BufferAttribute(up, 1));
    const mesh = new THREE.Mesh(geo, material);
    mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    return mesh;
  }
  const drop = (key, m) => { if (m) { scene.remove(m); m.geometry.dispose(); } squares.delete(key); };
  let was = null;
  return {
    squares,
    // Kept down from now on round something put there since (a story's tub of grapes): what stands there already is made again.
    mow(x, z, r) { short([x, z, r]); for (const [k, m] of squares) { const [i, j] = k.split(','); if (Math.hypot((+i + 0.5) * SIDE - x, (+j + 0.5) * SIDE - z) < r + SIDE) drop(k, m); } },
    // Each frame: the square nearest the eye still to be made, and those left behind let go. season: seasons.js's look and its key.
    frame({ x, y, z }, look, key) {
      const on = look.snow < 0.25 && y - world.height(x, z) < HIGH;
      if (was !== key || !on) { for (const [k, m] of squares) drop(k, m); was = key; }
      if (!on) return;
      let best = null, least = REACH;
      const reach = Math.ceil(REACH / SIDE), ci = Math.floor(x / SIDE), cj = Math.floor(z / SIDE);
      for (let j = cj - reach; j <= cj + reach; j++) for (let i = ci - reach; i <= ci + reach; i++) {
        const k = i + ',' + j;
        if (squares.has(k)) continue;
        const dx = Math.max(0, i * SIDE - x, x - (i + 1) * SIDE), dz = Math.max(0, j * SIDE - z, z - (j + 1) * SIDE), d = Math.hypot(dx, dz);
        if (d < least) { least = d; best = [k, i, j]; }
      }
      if (best) squares.set(best[0], make(best[1] * SIDE, best[2] * SIDE));
      for (const [k, m] of squares) { const [i, j] = k.split(','); if (Math.hypot((+i + 0.5) * SIDE - x, (+j + 0.5) * SIDE - z) > REACH + SIDE * 2) drop(k, m); }
    },
  };
}
