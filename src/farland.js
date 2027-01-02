// Far views (Finn, 2026-12-21: "increase natural beauty and compelling landscape"). The haze used to go solid at about 390 m
// and nothing past it was drawn, so from a summit nine tenths of the land in view was missing. Now the whole map is also one
// coarse mesh (20 m cells, 5 m where there are cliffs, one draw call), seen past where the near ground tiles and trees stop, fading into blue with distance;
// the sea goes on to the horizon and the other islands stand on it. Looks only: nothing here is asked by the world.
//
// How it fits together: the camera's far end is FAR, but three only draws what is within CULL.reach (what the far end used to
// be), except things marked userData.far (this mesh, the big waters). The haze is a clear day's (sky.js wlFar), and closes in as
// it always did in rain, fog and deep night, when this mesh is not drawn at all.
import * as THREE from 'three';
import * as world from './world.js';
import { inRock } from './crags.js';
import { LAY } from './chart.js';
import { FACES, FACE } from './isleshapes.js';
import { MAP_ID, SECOND } from './maps.js';
import { LIGHT } from './sky.js';
import { PLATEAUS } from './plateaus.js';
import { SKY, float } from './skytown.js';

export const FAR = 8000;
// far: the world camera's far end while far views are on, else 0. eye: where that camera is. Something past 150 m that would be drawn
// under about two and a half dots across (SPECK, its radius over how far off it is, at the ordinary zoom) is left out: with the
// longer view (reach.js) there were hundreds of signposts and bottles nobody could see, each a draw call.
// scenic: how much of the scenic view is on (scenic.js): then what has a plain copy there stops at the reach by its middle (userData.home), where the copy starts.
export const CULL = { far: 0, reach: 448, eye: null, scenic: 0 };
export const LOW = 450;   // m: bushes, rocks and roots (userData.low) aren't drawn past this
const SPECK = 0.0012, ball = new THREE.Sphere();
{
  const P = THREE.Frustum.prototype, set = P.setFromProjectionMatrix, hits = P.intersectsObject;
  P.setFromProjectionMatrix = function (...a) {
    set.apply(this, a);
    this.back = 0;
    const e = a[0].elements;
    this.speck = SPECK * 1.73 / Math.hypot(e[1], e[5], e[9]);   // zoomed in, less is too small to see
    // The world's camera is known by its depth (the two planes face each other, so their constants add up to it).
    if (CULL.far && Math.abs(this.planes[4].constant + this.planes[5].constant - CULL.far) < 1) this.planes[4].constant -= this.back = CULL.far - CULL.reach;
    return this;
  };
  P.intersectsObject = function (o) {
    if (!this.back) return hits.call(this, o);
    if (!o.userData.far) {
      const home = CULL.scenic && CULL.eye && o.userData.home;
      if (home) { if (Math.hypot(home[0] - CULL.eye.x, home[1] - CULL.eye.z) > CULL.reach) return false; this.planes[4].constant += this.back; }
      const seen = hits.call(this, o);
      if (home) this.planes[4].constant -= this.back;
      if (!seen) return false;
      const own = o.boundingSphere ?? o.geometry.boundingSphere, m = o.matrixWorld.elements;   // three has just made sure there is one
      if (!CULL.eye || !own || Math.hypot(m[12] - CULL.eye.x, m[14] - CULL.eye.z) < 100 && own.center.lengthSq() < 2500) return true;
      ball.copy(own).applyMatrix4(o.matrixWorld);
      const d = ball.center.distanceTo(CULL.eye);
      return d < 150 || ball.radius > d * this.speck && !(o.userData.low && d - ball.radius > LOW);
    }
    this.planes[4].constant += this.back;
    const seen = hits.call(this, o);
    this.planes[4].constant -= this.back;
    return seen;
  };
}

const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const ramp = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
const areaOf = p => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a / 2); };
export const bigWater = w => areaOf(w.p) > 2500;   // seen from afar; a stream's pools are not

// Where each island lies from The Big Ring, [east, south]: as on the chart (chart.js). WAS: where they stood before there was one, which the told stories keep to, so their skies are as they were.
const WAS = {
  fourwinds: [0, 0], ridgegap: [0, -1], paradise: [-1, 0], bridges: [1, 0], tutorial: [0, 1], driftless: [-0.7071, -0.7071],
  fellsisland: [-1.2897, 0.399], highland: [-0.399, -1.2897], redwood: [-1.2897, -0.399], volcano: [1.2897, -0.399], strade: [-0.7071, 0.7071], wheelhouse: [0.6299, 1.1941],
  fattire: [0.7071, 0.7071], homespoke: [1.1941, 0.6299], harvard: [0.399, 1.2897], dropout: [0.7071, -0.7071], highflange: [-0.6299, 1.1941],
};
const OFF = [7.2, 3.4];                       // where an island that is on no chart lies (Earth Turn, the kendama mode's): out east, so that the rest are where its sun goes down
const place = id => (SECOND ? WAS : LAY)[id] ?? OFF;
// sets: main.js's trees ({ kind, list, crowns }: a list of trees and the instanced mesh whose colours they wear), landTint(x, z,
// y, out, steep): the ground's colour now, true where it is a wall of layered rock. palette: the ice's colour. water: the pond's material.
export function createFarLand(scene, { sets, landTint, water, ice }) {
  const H = world.HALF, wet = (x, z) => { const s = world.surfaceAt(x, z); return s === 'water' || s === 'ice'; };
  // The sea's level: the big water that reaches the map's edge, or just under the lowest edge of a map with none.
  let sea = null, low = Infinity, dry = 0;
  for (let t = -H + 5; t < H; t += 20) for (const [x, z] of [[t, 5 - H], [t, H - 5], [5 - H, t], [H - 5, t]]) { if (!wet(x, z)) { dry++; low = Math.min(low, world.height(x, z, false)); } }
  for (const w of world.WATERS) if (areaOf(w.p) > Math.min(4e5, H * H) && w.p.some(v => Math.abs(v) > H - 20)) sea = Math.min(sea ?? Infinity, w.y);
  sea ??= low - 2;

  // The grid's lines: every 20 m over the map, and where the map ends on land, wider and wider past its edge, where the land
  // goes on (the map's own, mirrored) and comes down to a shore.
  const lines = [], beyond = [];
  for (let t = -H; t <= H + 1; t += 20) lines.push(t);
  if (dry > 1) for (let t = 0, d = 25; t < 1300; d = Math.min(110, d * 1.15)) beyond.push(t += d);
  // Where the map's own water is the sea, its floor goes on to the horizon: you see into the water, and its edge showed as a line from the air.
  const floor = world.WATERS.some(w => w.y === sea), bare = !beyond.length; if (floor) { if (bare) beyond.push(20); beyond.push(FAR - H); }
  const L = [...beyond.map(d => -H - d).reverse(), ...lines, ...beyond.map(d => H + d)], N = L.length;
  const fold = v => v > H ? 2 * H - v - 1 : v < -H ? -2 * H - v + 1 : Math.max(1 - H, Math.min(H - 1, v));
  const pos = [], raise = [], inn = [], src = [], big = world.WATERS.filter(bigWater);
  const bed = [];                                      // the vertices under big water: they lie well down, so a far water's sheet never fights them
  const trees = new Float32Array(N * N), size = new Float32Array(N * N), one = new Array(N * N);
  const O = beyond.length;
  for (const set of sets) {
    if (!['pines', 'leafy', 'parasols', 'joshuas', 'cypress', 'palms'].includes(set.kind)) continue;
    set.list.forEach((t, i) => {
      const v = (Math.round((t[1] + H) / 20) + O) * N + Math.round((t[0] + H) / 20) + O;
      trees[v]++; size[v] += t[2];
      if (!one[v] || hash(t[0], t[1]) < 0.4) one[v] = [set, i];
    });
  }
  const within = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
  const at = (i, j) => j * N + i, mirrored = i => i < O ? 2 * O - i : i > N - 1 - O ? 2 * (N - 1 - O) - i : i;
  // One corner of it: x, z, the corner it takes its trees from, how much they stand up (or worked out here).
  const real = [];                                     // the land there itself, before what lies under water is put well down
  const put = (x, z, from, v, rise) => {
    const mx = fold(x), mz = fold(z), out = Math.max(0, Math.abs(x) - H, Math.abs(z) - H);
    let y = world.height(mx, mz, false), up = rise ?? 0;
    const pool = wet(mx, mz) && big.find(w => within(mx, mz, w.p));
    real.push(y);
    if (pool) up = 0; else if (rise === undefined && trees[from]) up = Math.min(1, trees[from] / 2.5) * (6.4 + 2.2 * hash(x, z)) * size[from] / trees[from];
    if (!out && inRock(x, z)) { y -= 30; up = 0; }
    if (world.CITY && !out && world.CITY.edge(x, z) > 0) { y -= 1.5; up = 0; }   // a real city's houses stand here from afar too (squareMesh.js)
    if (pool) { if (!out) bed.push([v, y, pool.y, world.WATERS.indexOf(pool)]); y = Math.min(y, pool.y) - 25; }
    if (out && world.wasSea(mx, mz)) { y = sea - 30; up = 0; }   // rock raised out of the sea (plateaus.js) isn't mirrored: past it is the sea
    if (out) {
      const k = bare ? 1 : ramp((out - 120 - 260 * hash(Math.floor(x / 300), Math.floor(z / 300))) / 800);
      y = y * (1 - k) + (sea - 30) * k; up *= 1 - k;
      if (y < sea) up = 0;
    }
    pos.push(x, y, z); raise.push(up); inn.push(out ? 0 : 1); src.push([bare && out ? 5 - H : mx, bare && out ? 5 - H : mz, one[from], pool || y < sea ? 0 : Math.min(1, trees[from] / 3) ** 1.5]);
  };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = L[i], z = L[j], out = Math.max(0, Math.abs(x) - H, Math.abs(z) - H), v = at(i, j);
    put(x, z, out ? at(Math.max(O, Math.min(N - 1 - O, mirrored(i))), Math.max(O, Math.min(N - 1 - O, mirrored(j)))) : v, v);      // past the edge the trees are the mirrored cell's as well
  }
  // Where the land is cliffs (The Big Ring's canyon and sea inlet), 20 m from corner to corner turned the walls into cones that stood in the river: those cells are drawn by 5 m ones.
  const grid = N * N, SUB = 4, CLIFF = 6, split = new Uint8Array(grid), cells = new Map(), lean = [];
  for (let j = O; j < N - 1 - O; j++) for (let i = O; i < N - 1 - O; i++) {
    const v = at(i, j), c = [v, v + 1, v + N, v + N + 1], h = c.map(q => real[q]), tall = Math.max(...h) - Math.min(...h); if (tall < 14) continue;
    if (tall > 34 || c.some(q => pos[q * 3 + 1] < real[q] - 20) && tall > 20) { split[v] = 1; continue; }      // (a wall right down into water)
    for (const [a, b] of [[0.5, 0.5], [0.25, 0.75], [0.75, 0.25], [0.25, 0.25], [0.75, 0.75]]) if (Math.abs(world.height(L[i] + 20 * a, L[j] + 20 * b, false) - (h[0] * (1 - a) + h[1] * a) * (1 - b) - (h[2] * (1 - a) + h[3] * a) * b) > CLIFF) { split[v] = 1; break; }
  }
  for (let v = 0; v < grid; v++) if (split[v]) {
    const i = v % N, j = (v - i) / N, c = [v, v + 1, v + N, v + N + 1], own = [];
    for (let q = 0; q <= SUB; q++) for (let p = 0; p <= SUB; p++) {
      const a = p / SUB, b = q / SUB, mix = f => (f(c[0]) * (1 - a) + f(c[1]) * a) * (1 - b) + (f(c[2]) * (1 - a) + f(c[3]) * a) * b;
      if (p % SUB === 0 && q % SUB === 0) { own.push(c[(q ? 2 : 0) + (p ? 1 : 0)]); continue; }
      const w = pos.length / 3, by = c[(b >= 0.5 ? 2 : 0) + (a >= 0.5 ? 1 : 0)];
      put(L[i] + 20 * a, L[j] + 20 * b, by, w, mix(o => raise[o])); own.push(w);
      // Beside a cell drawn whole its edge is that cell's edge, or there would be a crack.
      if (p === 0 && !split[v - 1] || p === SUB && !split[v + 1] || q === 0 && !split[v - N] || q === SUB && !split[v + N]) { pos[w * 3 + 1] = mix(o => pos[o * 3 + 1]); if (bed.at(-1)?.[0] === w) bed.pop(); }
    }
    for (let q = 0; q <= SUB; q++) for (let p = 0; p <= SUB; p++) { const w = own[q * (SUB + 1) + p]; lean[w] = Math.max(lean[w] ?? 0, Math.abs(pos[own[q * (SUB + 1) + (p < SUB ? p + 1 : p - 1)] * 3 + 1] - pos[w * 3 + 1]), Math.abs(pos[own[(q < SUB ? q + 1 : q - 1) * (SUB + 1) + p] * 3 + 1] - pos[w * 3 + 1])) / (20 / SUB); }
    cells.set(v, own);
  }
  // On land this steep (plateaus.js) 22 m under is not enough everywhere: between two of its points the mesh is straight, and stood out
  // of the hillside. Each point near a drop lies as far under as it must (`far.y`, in 22s) while the near land is there; from afar nothing changes.
  if (PLATEAUS.laid) for (let j = O + 1; j < N - 1 - O; j++) for (let i = O + 1; i < N - 1 - O; i++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const v = at(i, j), w = at(i + a, j + b), y = pos[v * 3 + 1], y1 = pos[w * 3 + 1];
    let over = 0;
    for (let t = 0.125; t < 1; t += 0.125) over = Math.max(over, y + (y1 - y) * t - world.height(L[i] + 20 * a * t, L[j] + 20 * b * t, false) + 4);
    for (const q of [v, w]) if (inn[q]) inn[q] = Math.max(inn[q], over / 22);
  }
  const index = [];
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    const a = at(i, j), b = a + 1, c = a + N, d = c + 1, own = cells.get(a);
    if (own) { for (let q = 0; q < SUB; q++) for (let p = 0; p < SUB; p++) { const a = own[q * (SUB + 1) + p], b = own[q * (SUB + 1) + p + 1], c = own[(q + 1) * (SUB + 1) + p], d = own[(q + 1) * (SUB + 1) + p + 1]; (p + q) % 2 ? index.push(a, c, b, b, c, d) : index.push(a, c, d, a, d, b); } continue; }
    if (!floor && !inn[a] && !inn[b] && !inn[c] && !inn[d] && [a, b, c, d].every(v => pos[v * 3 + 1] < sea - 1)) continue;   // sea floor off the map
    (i + j) % 2 ? index.push(a, c, b, b, c, d) : index.push(a, c, d, a, d, b);
  }
  if (SKY) { const kept = float(index, pos); index.length = 0; for (const i of kept) index.push(i); }   // Topcap hangs in the air (skytown.js)
  const land = pos.length / 3;

  // The other islands, out on the horizon: about where they lie from here.
  const [hx, hz] = place(MAP_ID), tints = [];
  for (const id of Object.keys(WAS)) {
    if (id === MAP_ID) continue;
    const [px, pz] = place(id), dx = px - hx, dz = pz - hz, l = Math.hypot(dx, dz) || 1, d = SECOND ? H + 2500 + 900 * Math.min(1.6, l) + 300 * hash(l, px) : H + 2000 + 2800 * Math.min(1, l / 9);   // the chart's are km: a near neighbour in front of a far one
    const [R, tall, colour, face] = FACES[id] ?? FACE, cx = dx / l * d, cz = dz / l * d, base = pos.length / 3, RINGS = 9, SPOKES = 30, seed = d % 7;
    for (let r = 0; r <= RINGS; r++) for (let s = 0; s < SPOKES; s++) {
      const a = s / SPOKES * Math.PI * 2, u = r / RINGS, wob = 1 + 0.16 * Math.sin(a * 3 + seed) + 0.09 * Math.sin(a * 5 + seed * 2);
      pos.push(cx + Math.cos(a) * u * R * wob, sea - 6 + (r === RINGS ? -12 : 10 + tall * face(u, a) * (0.8 + 0.4 * hash(r + seed, r && s))), cz + Math.sin(a) * u * R * wob);
      raise.push(0); inn.push(0); tints.push([colour, 0.88 + 0.24 * hash(s, r + seed)]);
      if (r < RINGS) { const p = base + r * SPOKES + s, q = base + r * SPOKES + (s + 1) % SPOKES; index.push(p, q, p + SPOKES, q, q + SPOKES, p + SPOKES); }
    }
  }

  const geo = new THREE.BufferGeometry(), P = new THREE.Float32BufferAttribute(pos, 3), C = new THREE.BufferAttribute(new Float32Array(pos.length), 3);
  geo.setAttribute('position', P); geo.setAttribute('color', C);
  geo.setAttribute('far', new THREE.Float32BufferAttribute(raise.flatMap((r, i) => [r, inn[i], src[i]?.[3] ?? 0]), 3));
  geo.setIndex(index);
  // Near the camera the mesh lies 22 m down, out of the way of the near tiles; it comes up to the land's height where they stop,
  // and the woods on it rise as the real trees shrink away (sky.js WL_TREE).
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const leaf = { value: 1 }, ways = { value: null }, wayHue = { value: [0x55565a, 0x9c917d, 0x8a6b4a].map(c => new THREE.Color(c)) };   // paved, gravel, dirt
  mat.onBeforeCompile = function (shader) {
    Object.assign(shader.uniforms, LIGHT, { leafed: leaf, ways, wayHue });
    shader.vertexShader = 'attribute vec3 far;\nuniform float leafed;\nvarying vec3 wlWood;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
	float wlOff = distance( position.xz, cameraPosition.xz ) / wlFar.z;
	transformed.y += far.x * leafed * ( 1.0 - wlFar.w ) * smoothstep( 0.72, 0.95, wlOff ) - 22.0 * far.y * ( 1.0 - smoothstep( 0.85, 1.0, wlOff ) );
	wlWood = vec3( position.xz, far.z );`);
    // The woods from afar are crowns, not a green hill: a round of light each, dark between them, no two the same green. Gone where a crown is under about a dot and a half across.
    shader.fragmentShader = 'varying vec3 wlWood;\nuniform sampler2D ways;\nuniform vec3 wayHue[ 3 ];\n' + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
	if ( wlWood.z > 0.04 ) {
		vec2 p = wlWood.xy / 6.5, c = floor( p ), f = p - c; float near = 9.0, own = 0.0;
		for ( int i = -1; i <= 1; i ++ ) for ( int j = -1; j <= 1; j ++ ) {
			vec2 o = vec2( i, j ), h = fract( sin( vec2( dot( c + o, vec2( 127.1, 311.7 ) ), dot( c + o, vec2( 269.5, 183.3 ) ) ) ) * 43758.5453 ), d = o + 0.15 + 0.7 * h - f; float l = dot( d, d ) * ( 0.75 + 0.5 * h.y );
			if ( l < near ) { near = l; own = h.x; }
		}
		float seen = 1.0 - smoothstep( 0.25, 0.8, max( length( dFdx( p ) ), length( dFdy( p ) ) ) );
		diffuseColor.rgb *= mix( 1.0, ( 1.16 - 0.5 * smoothstep( 0.0, 0.62, near ) ) * ( 0.8 + 0.4 * own ), seen * wlWood.z * ( 1.0 - wlFar.w ) );
	}
	// The scenic view has the trees themselves (scenic.js): the ground under them is their shade. And the roads and trails are on it.
	if ( wlFar.w > 0.0 ) {
		diffuseColor.rgb *= 1.0 - 0.5 * wlFar.w * wlWood.z;
		vec2 at = wlWood.xy / ${(2 * H).toFixed(1)} + 0.5;
		if ( at == clamp( at, 0.0, 1.0 ) ) {
			vec3 on = texture2D( ways, at ).rgb * wlFar.w;
			diffuseColor.rgb = mix( mix( mix( diffuseColor.rgb, wayHue[ 2 ], on.b ), wayHue[ 1 ], on.g ), wayHue[ 0 ], on.r );
		}
	}`);
  };
  // The roads and trails as the scenic view shows them, drawn once into a picture of the whole map: paved in its red, gravel in its green, dirt in its blue.
  // ways: [{ kind: 0, 1 or 2, wide, pts: [x, z, ...] }]. Thin ones are drawn a little wider than they are, or from up there they'd be nothing.
  const paint = list => {
    const px = 2048, k = px / (2 * H), board = document.createElement('canvas'); board.width = board.height = px;
    const g = board.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, px, px); g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    for (const { kind, wide, pts } of list) {
      g.strokeStyle = ['#f00', '#0f0', '#00f'][kind]; g.lineWidth = Math.max(2.4, wide) * k; g.beginPath();
      for (let i = 0; i < pts.length; i += 2) g.lineTo((pts[i] + H) * k, (pts[i + 1] + H) * k);
      g.stroke();
    }
    ways.value?.dispose(); ways.value = new THREE.CanvasTexture(board); ways.value.flipY = false; ways.value.anisotropy = 4;
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 5;   // after the near land, before the sky, so hidden parts are never shaded
  scene.add(mesh);

  // The open sea past the map's edge, a square ring out to the horizon; ice in winter, as the map's own water is.
  const ring = new THREE.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => new THREE.Vector2(x * FAR, z * FAR)));
  ring.holes.push(new THREE.Path([[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([x, z]) => new THREE.Vector2(x * H, z * H))));
  const ocean = new THREE.Mesh(new THREE.ShapeGeometry(ring).rotateX(Math.PI / 2), water), frozenMat = new THREE.MeshLambertMaterial({ color: ice, side: THREE.DoubleSide });
  ocean.position.y = sea - 0.1; ocean.frustumCulled = false;
  scene.add(ocean);
  const level = drop => { ocean.position.y = sea - 0.1 - drop; };   // the tide (world.js setTide)

  const c = new THREE.Color(), t = new THREE.Color(), TWIGS = new THREE.Color(0x6e5d4b), ROCK = new THREE.Color(0x8c8e89), WHITE = new THREE.Color(0xe2e8ef);
  const seaIs = world.WATERS.findIndex(w => w.y === sea);   // the water that is the sea, or -1
  let was = null;
  // The colours for a time of year: the land's own, and where there are woods, a tree's that stands there.
  // A piece at a time: `for (const _ of dress(look));` does it all.
  function* dress(look) {
    const ices = world.WATERS.map((w, i) => world.iced(i)).join();
    if (ices !== was) {
      was = ices;
      for (const [v, y, top, i] of bed) P.setY(v, world.iced(i) ? top - 0.1 : Math.min(y, top) - 25);
      P.needsUpdate = true;
      ocean.material = (seaIs < 0 ? look.frozen : world.iced(seaIs)) ? frozenMat : water;
    }
    for (let v = 0; v < land; v++) {
      if (v % 1500 === 1499) yield;
      const [x, z, tree, wood] = src[v], y = pos[v * 3 + 1];
      const i = v % N, down = v + N < grid ? Math.abs(pos[(v + N) * 3 + 1] - y) : 0, side = i < N - 1 ? Math.abs(pos[v * 3 + 4] - y) : 0;
      const steep = lean[v] ?? Math.max(down, side) / 20, layered = landTint(x, z, y, c, steep);
      if (inn[v] && !layered && steep > 0.5 && (steep < 1.6 || lean[v])) c.lerp(ROCK, Math.min(0.8, (steep - 0.5) * 3));
      if (wood && tree) {
        const [set, k] = tree;
        t.fromArray(set.crowns.instanceColor.array, k * 3); t.r %= 2;   // the rest of its red is its snow (main.js `dress`)
        if (set.kind === 'leafy' && !set.bios[k]?.evergreen) t.lerp(TWIGS, 1 - look.at(x, z).leaves);
        c.lerp(t, 0.88 * wood);
      }
      const rough = 0.12 + 0.16 * wood;   // the woods are lumpier than the grass
      c.multiplyScalar(1 - rough + 2 * rough * hash(z, x)).toArray(C.array, v * 3);
    }
    // Bright trees down a steep wall drew as long stripes: there each point takes most of its colour from those round it.
    if (PLATEAUS.laid) {
      const own = C.array.slice(0, land * 3);
      for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
        const v = at(i, j), k = Math.min(0.85, 1.4 * Math.max(Math.abs(pos[(v + 1) * 3 + 1] - pos[(v - 1) * 3 + 1]), Math.abs(pos[(v + N) * 3 + 1] - pos[(v - N) * 3 + 1])) / 40);
        for (let q = 0; q < 3; q++) {
          let sum = 0;
          for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) sum += own[(v + b * N + a) * 3 + q];
          C.array[v * 3 + q] = own[v * 3 + q] * (1 - k) + sum / 9 * k;
        }
      }
    }
    tints.forEach(([hex, k], i) => c.setHex(hex).lerp(WHITE, 0.6 * look.snow).multiplyScalar(k).toArray(C.array, (land + i) * 3));
    C.needsUpdate = true;
  }
  // clear: 0 when the haze has closed in (then none of this is drawn) to 1 on a clear day.
  return { mesh, ocean, sea, dress, level, paint, show(clear) { mesh.visible = ocean.visible = clear > 0.02; } };
}
