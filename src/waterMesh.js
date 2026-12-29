// Moving water drawn (Finn, 2026-12-21, of the pitched "waterfalls and shorelines"): each fall's sheet of water, the foam where it lands
// (falls.js says where), and the edges of the lakes and the sea: pale shallows and, on the sea, foam running in and
// drawing back. One mesh for each fall and for each 250 m square of a water's shore, three materials for all of them. Looks only.
import * as THREE from 'three';
import * as world from './world.js';
import { LIGHT } from './sky.js';
import { BODIES } from './fishing.js';
import { isSea } from './shore.js';
import { falls } from './falls.js';

const SQUARE = 250, WIDE = 500;       // m: a lake's edge is cut into meshes this big, and the sea's (Old Chainstay's shores were 73 of them at 250)
const U = { wlClock: { value: 0 } };
// A lit, fogged, see-through material whose colour and thinness `code` works out from `wat` (four numbers a corner).
function watery(code, more = {}, ice = 0) {
  const m = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, ...more });
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, LIGHT, U, { wlIce: { value: ice } });
    shader.vertexShader = 'attribute vec4 wat;\nvarying vec4 vWat;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvWat = wat;');
    shader.fragmentShader = 'uniform float wlClock, wlIce;\nvarying vec4 vWat;\n' + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${code}`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;');   // lit the same from both sides
  };
  m.customProgramCacheKey = () => code;                // or three takes the two for one shader: it tells them apart by the function above
  return m;
}
// wat of a fall: x (metres across), seconds fallen, 0 at an edge to 1 in the middle, and what it is (0 the sheet, 1 foam on the
// pool). Falling water stretches as it speeds up, which reading the streaks by time and not by distance gives by itself.
const FALL = `	{
		float t = wlClock * ( 1.0 - wlIce );
		if ( vWat.w < 0.5 ) {
			float n = 0.4 * wlNoise( vec2( vWat.x * 1.7, ( vWat.y - t ) * 5.0 ) ) + 0.35 * wlNoise( vec2( vWat.x * 5.0 + 7.0, ( vWat.y - t ) * 10.0 ) ) + 0.25 * wlNoise( vec2( vWat.x * 12.0 + 3.0, ( vWat.y - t ) * 16.0 ) );
			diffuseColor.rgb = mix( vec3( 0.36, 0.55, 0.62 ), vec3( 0.97, 0.99, 1.0 ), max( smoothstep( 0.36, 0.62, n + 0.1 * min( 1.0, vWat.y ) ), 0.75 * wlIce ) );
			diffuseColor.a = smoothstep( 0.0, 0.45, vWat.z + 0.35 * ( n - 0.5 ) ) * min( 1.0, 0.72 + 0.5 * n ) * smoothstep( -0.65, -0.25, vWat.y );
		} else {
			float n = 0.6 * wlNoise( vWorldLight.xz * 1.6 + vWat.xy * t * -0.9 ) + 0.4 * wlNoise( vWorldLight.xz * 3.9 + vWat.xy * t * -1.6 );
			diffuseColor.rgb = vec3( 0.95, 0.98, 1.0 );
			diffuseColor.a = ( 1.0 - wlIce ) * ( 1.0 - smoothstep( 0.2, 0.75, 1.0 - 2.1 * vWat.z + 1.8 * ( 0.5 - n ) ) ) * 0.9;
		}
	}`;
// wat of a shore: metres out from the water's edge, metres along it, 1 for the sea, 1 on the edge to 0 where the band ends.
const SHORE = `	{
		float d = vWat.x, t = wlClock, fade = 1.0 - smoothstep( 170.0, 260.0, length( vWorldLight - cameraPosition ) );
		float n = wlNoise( vWorldLight.xz * 0.09 ), fine = wlNoise( vWorldLight.xz * 1.1 + vec2( t * 0.12, 0.0 ) );
		float foam = 0.0, pale = vWat.w * mix( vWat.w, 1.0, 0.35 ) * ( vWat.z > 0.5 ? 0.62 : 0.6 );
		if ( vWat.z > 0.5 ) {
			float s = t * 0.13 + n * 2.5, run = fract( s ), in1 = 8.0 * ( 1.0 - run ), up = 1.1 + 0.9 * sin( s * 6.283 );   // a wave runs in; the wash goes up and back
			float line = ( 1.0 - smoothstep( 0.05, 0.3 + 0.9 * run, abs( d - in1 + 1.2 * ( fine - 0.5 ) ) ) ) * smoothstep( 0.1, 0.45, run ) * smoothstep( 0.38, 0.62, wlNoise( vWorldLight.xz * 0.23 + 9.0 ) * 0.6 + fine * 0.5 );
			float wash = ( 1.0 - smoothstep( up - 0.5, up + 0.3, d + 0.9 * ( fine - 0.5 ) ) ) * ( 0.35 + 0.65 * smoothstep( 0.4, 0.62, fine ) );
			foam = max( 0.9 * line, 0.85 * wash );
		} else foam = 0.65 * ( 1.0 - smoothstep( 0.0, 0.6 + 0.3 * sin( t * 0.9 + n * 9.0 ), d ) ) * smoothstep( 0.4, 0.65, fine );
		foam *= fade;
		diffuseColor.rgb = mix( vWat.z > 0.5 ? vec3( 0.42, 0.72, 0.70 ) : vec3( 0.42, 0.60, 0.46 ), vec3( 0.96, 0.99, 1.0 ), foam );
		diffuseColor.a = max( pale, foam * 0.92 );
	}`;

const build = (pos, wat, index, up) => {
  const g = new THREE.BufferGeometry(), nor = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) { nor[i] = up[0]; nor[i + 1] = up[1]; nor[i + 2] = up[2]; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('wat', new THREE.Float32BufferAttribute(wat, 4)); g.setIndex(index);
  return g;
};

function fallMesh(f, mat) {
  const pos = [], wat = [], index = [], rows = 10 + Math.ceil(f.drop / 3), px = -f.dz, pz = f.dx, half = f.width / 2 + 0.35, midU = (f.threads[0][0] + f.threads.at(-1)[0]) / 2;
  const put = (x, y, z, ...w) => { pos.push(x, y, z); wat.push(...w); return pos.length / 3 - 1; };
  const quad = (a, b, c, d) => index.push(a, b, c, b, d, c);
  // The sheet: every thread cut into as many even steps, so its neighbours join up.
  const first = pos.length / 3;
  f.threads.forEach(([u, pts], i) => {
    const at = [0];
    for (let k = 1; k < pts.length; k++) at.push(at[k - 1] + Math.hypot(...pts[k].map((v, j) => v - pts[k - 1][j])));
    const mid = 1 - Math.abs(u - midU) / half;
    for (let r = 0, k = 1; r < rows; r++) {
      const s = at.at(-1) * r / (rows - 1);
      while (k < at.length - 1 && at[k] < s) k++;
      const e = (s - at[k - 1]) / Math.max(1e-6, at[k] - at[k - 1]), [x, y, z] = pts[k].map((v, j) => pts[k - 1][j] + (v - pts[k - 1][j]) * e), down = f.top - y;
      const v = put(x, y, z, u, down > 0.02 ? Math.sqrt(down / 4.9) : (s - at[1]) * 0.45, mid, 0);
      if (i && r) { const w = rows; quad(v - w - 1, v - 1, v - w, v); }
    }
  });
  // Foam where it lands, thinning out down the pool. (No spray: soft curtains of it cost 3 to 6 ms a frame
  // up close on Finn's Mac at 2048 x 1536, for little to see. The falling sheet itself costs next to nothing.)
  const feet = f.threads.map(t => t[1].at(-1)), fx = feet.reduce((s, p) => s + p[0], 0) / feet.length, fz = feet.reduce((s, p) => s + p[2], 0) / feet.length;
  const wide = half + 0.8, out = 2 + Math.min(5, f.drop * 0.35), c = put(fx + f.dx * out * 0.25, f.foot + 0.05, fz + f.dz * out * 0.25, f.dx, f.dz, 1, 1);
  for (let k = 0; k <= 18; k++) {
    const a = k / 18 * Math.PI * 2, w = Math.sin(a) * wide, l = Math.cos(a) * out * (Math.cos(a) > 0 ? 1 : 0.35);
    const v = put(fx + px * w + f.dx * (l + out * 0.25), f.foot + 0.05, fz + pz * w + f.dz * (l + out * 0.25), f.dx, f.dz, 0, 1);
    if (k) index.push(c, v - 1, v);
  }
  const mesh = new THREE.Mesh(build(pos, wat, index, [f.dx * 0.35, 0.94, f.dz * 0.35]), mat);
  mesh.renderOrder = 2; mesh.matrixAutoUpdate = false;
  return mesh;
}

// The water's edge: a band laid just over the water, as wide as there is water for, up to 12 m on the sea and 6.5 on a lake.
function shores(scene, mat) {
  const wet = (x, z) => world.surfaceAt(x, z) === 'water' || world.surfaceAt(x, z) === 'ice', squares = new Map(), H = world.HALF - 4;
  for (const body of BODIES) {
    if (body.kind === 'brook' || body.kind === 'river') continue;
    const sea = isSea(body), steps = sea ? [-4, 0, 1.5, 4, 8, 12] : [-0.6, 0, 0.8, 2.8, 6.5];
    for (const { p, y, i: nth } of body.pieces) {
      const tidal = !!world.WATERS[nth].tidal;
      // Corners every 5 m or so round the shore, each with its way out over the water and how far it can go.
      const ring = [];
      let along = 0;
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length, len = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]), n = Math.max(1, Math.round(len / 5));
        for (let k = 0; k < n; k++) ring.push([p[i] + (p[j] - p[i]) * k / n, p[i + 1] + (p[j + 1] - p[i + 1]) * k / n, along + len * k / n]);
        along += len;
      }
      const N = ring.length, edge = ring.map(([x, z, s], i) => {
        const a = ring[(i + N - 1) % N], b = ring[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
        const one = wet(x + nx * 1.2, z + nz * 1.2), two = wet(x - nx * 1.2, z - nz * 1.2);
        if (one === two || Math.abs(x) > H || Math.abs(z) > H || falls().some(f => Math.hypot(f.x - x, f.z - z) < f.width / 2 + 3)) return null;   // two pieces of one water, the map's edge, or a fall
        if (two) { nx = -nx; nz = -nz; }
        let far = 0;
        for (const q of steps) if (q > 0 && wet(x + nx * q * 1.6, z + nz * q * 1.6)) far = q; else if (q > 0) break;
        return far ? { x, z, s, nx, nz, far } : null;
      });
      for (let i = 0; i < N; i++) {
        const a = edge[i], b = edge[(i + 1) % N];
        if (!a || !b) continue;
        const cut = sea ? WIDE : SQUARE, key = `${Math.floor(a.x / cut)},${Math.floor(a.z / cut)},${nth}`, sq = squares.get(key) ?? squares.set(key, { pos: [], wat: [], index: [], tidal, nth }).get(key), first = sq.pos.length / 3;
        for (const q of [a, b]) for (const d of steps) {
          const e = d > 0 ? d / steps.at(-1) * q.far : d;   // and in under the bank: the ground hides what is not wanted
          sq.pos.push(q.x + q.nx * e, y - 0.06, q.z + q.nz * e); sq.wat.push(e, q === b && b.s < a.s ? along : q.s, sea ? 1 : 0, 1 - Math.max(0, d) / steps.at(-1));
        }
        const n = steps.length;
        for (let k = 0; k + 1 < n; k++) sq.index.push(first + k, first + k + 1, first + n + k, first + k + 1, first + n + k + 1, first + n + k);
      }
    }
  }
  return [...squares.values()].map(q => {
    const mesh = new THREE.Mesh(build(q.pos, q.wat, q.index, [0, 1, 0]), mat);
    mesh.renderOrder = 1; mesh.matrixAutoUpdate = false; mesh.userData.tidal = q.tidal; mesh.userData.water = q.nth;
    scene.add(mesh);
    return mesh;
  });
}

export function createMovingWater(scene) {
  const fallMat = watery(FALL), fallIce = watery(FALL, {}, 1), shoreMat = watery(SHORE, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
  const sheets = falls().map(f => { const mesh = fallMesh(f, fallMat); mesh.userData.water = f.water; scene.add(mesh); return mesh; });
  const edge = shores(scene, shoreMat);
  return {
    // Each frame: the clock on (it starts again now and then, long before the numbers get coarse).
    frame(dt) {
      U.wlClock.value = (U.wlClock.value + Math.min(dt, 0.1)) % 3600;
    },
    // The waters have frozen or opened (world.js setFrozen).
    freeze() {
      for (const m of sheets) m.material = world.iced(m.userData.water) ? fallIce : fallMat;
      for (const m of edge) m.visible = !world.iced(m.userData.water);
    },
    // One lake's own edge, with the lake (world.js setLake).
    sink(water, drop) { for (const m of edge) if (m.userData.water === water) { m.visible = drop < 0.05; m.position.y = -drop; m.updateMatrix(); } },
    // The tide's surf goes down with it, and out of sight under the sand once the water has drawn back past it.
    ebb(drop) {
      for (const m of edge) if (m.userData.tidal) { m.position.y = -drop; m.updateMatrix(); }
    },
  };
}
// How loud the nearest falls are at (x, z), 0 to 1: a tall one is heard farther.
export function roarAt(x, z) {
  let most = 0;
  for (const f of falls()) { const d = Math.hypot(f.end[0] - x, f.end[2] - z), far = 25 + 5 * Math.min(20, f.drop); if (d < far) most = Math.max(most, (1 - d / far) ** 1.5 * Math.min(1, 0.45 + f.drop / 14)); }
  return most;
}
