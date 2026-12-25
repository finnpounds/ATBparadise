// Light that falls out of windows and doors onto the ground in front of them, painted on (Finn, 2026-12-24: "make light from the various
// establishments like stream out onto streets", if it is cheap): flat shapes laid on the land, a mesh for each 160 m of map. No lights, shadows or beams.
//
// A thing of our own (ownBuildings.js) hands over `g.userData.spill`, a list of shapes in its own frame:
//   { at: [x, z], w, d, turn, spread, y, color, gain, on, cols, rows }
// at: the middle of its edge at the wall. w: how wide it is there; d: how far it reaches; turn: the heading it runs out on (0 is +z); spread: how
// much wider its far end is (1.5). y: the boards it lies on, in the building's frame, or it lies on whatever is there to stand on.
// color: hex, or linear [r, g, b] from 0 to 1, or null for dark. gain: how bright (1). on: 0 to 1, how lit it is just now. cols, rows: the panes of its window, whose bars throw a faint shadow.
// { at, r } instead of w and d is a round pool, for a lamp or a lantern.
// Change `on` or `color` whenever you like, then add one to the list's `stamp`: only then is that list sent to the card again.
import * as THREE from 'three';

const TILE = 160, FAR = 210;
const uniforms = { spillK: { value: 0 } };
let mat = null;
const material = () => mat ??= new THREE.ShaderMaterial({
  uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute vec2 at; attribute vec3 tone; attribute vec3 kind;
    varying vec2 vAt; varying vec3 vTone; varying vec3 vKind; varying float vFar;
    void main() {
      vec4 p = modelViewMatrix * vec4( position, 1.0 );
      vFar = length( p.xyz ); vAt = at; vTone = tone; vKind = kind;
      p.xyz *= 1.0 - min( 0.3, 0.12 + vFar * 0.004 ) / max( vFar, 1.0 );      // a touch nearer the eye than the ground, which is drawn coarser than it is
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: `
    uniform float spillK;
    varying vec2 vAt; varying vec3 vTone; varying vec3 vKind; varying float vFar;
    float bars( float x, float n, float soft ) {
      if ( n < 1.5 ) return 1.0;
      float f = abs( fract( x * n + 0.5 ) - 0.5 ) / n;
      float ends = step( 0.5 / n, x ) * step( x, 1.0 - 0.5 / n );
      return 1.0 - 0.45 * ends * ( 1.0 - smoothstep( 0.0, soft, f ) );
    }
    void main() {
      float a;
      if ( vKind.z > 0.5 ) { a = max( 0.0, 1.0 - dot( vAt, vAt ) ); a *= a * a; }
      else {
        float v = vAt.y, soft = 0.1 + 0.5 * v;
        a = 1.0 - smoothstep( 1.0 - soft, 1.0, abs( vAt.x ) ); a *= a * smoothstep( 0.0, 0.03, v ) * pow( 1.0 - v, 3.2 ) * 1.35;      // (squares and cubes, for the screen lifts what is faint: 1.35 there ended in a line across a dark road)
        a *= bars( vAt.x * 0.5 + 0.5, vKind.x, 0.02 + 0.05 * v ) * bars( sqrt( v ), vKind.y, 0.02 + 0.05 * v );
      }
      a *= spillK * ( 1.0 - smoothstep( ${(FAR * 0.55).toFixed(1)}, ${FAR.toFixed(1)}, vFar ) );
      if ( a < 0.0006 ) discard;
      gl_FragColor = vec4( vTone * a, 1.0 );
      #include <colorspace_fragment>
    }`,
});

// groups: what may have shapes, standing where they will stand. top(x, z, base): the top of whatever is there to stand on, for a thing whose foot is at `base`.
export function createSpill({ groups, top }) {
  const g3 = new THREE.Group(), lists = [], tiles = new Map(), v = new THREE.Vector3(), c = new THREE.Color();
  g3.name = 'spill'; g3.visible = false;
  for (const g of groups) {
    const list = g.userData.spill;
    if (!list?.length) continue;
    list.stamp ??= 0;
    const key = `${Math.floor(g.position.x / TILE)},${Math.floor(g.position.z / TILE)}`;
    if (!tiles.has(key)) tiles.set(key, { pos: [], at: [], kind: [], index: [] });
    const T = tiles.get(key), from = [];
    for (const s of list) {
      const round = !!s.r, w = round ? s.r * 2 : s.w, d = round ? s.r * 2 : s.d, wide = round ? 1 : s.spread ?? 1.5, turn = s.turn ?? 0, sn = Math.sin(turn), cs = Math.cos(turn);
      const nu = Math.min(10, Math.max(2, Math.ceil(w * (1 + wide) / 2 / 0.9))), nv = Math.min(12, Math.max(3, Math.ceil(d / 0.7))), base = T.pos.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i / nu * 2 - 1, q = j / nv, out = round ? (q * 2 - 1) * s.r : q * d, side = u * w / 2 * (1 + (wide - 1) * q);
        v.set(s.at[0] + sn * out + cs * side, s.y ?? 0, s.at[1] + cs * out - sn * side); g.localToWorld(v);
        T.pos.push(v.x, s.y == null ? top(v.x, v.z, g.position.y) + 0.02 : v.y + 0.02, v.z);
        T.at.push(u, round ? q * 2 - 1 : q); T.kind.push(s.cols ?? 0, s.rows ?? 0, round ? 1 : 0);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + nu + 1; T.index.push(a, b, a + 1, a + 1, b, b + 1); }
      from.push([base, T.pos.length / 3]);
    }
    lists.push({ list, T, from, stamp: NaN });
  }
  for (const T of tiles.values()) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(T.pos, 3));
    geo.setAttribute('at', new THREE.Float32BufferAttribute(T.at, 2));
    geo.setAttribute('kind', new THREE.Float32BufferAttribute(T.kind, 3));
    T.tone = new THREE.BufferAttribute(new Float32Array(T.pos.length), 3); T.tone.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('tone', T.tone); geo.setIndex(T.index); geo.computeBoundingSphere();
    T.mesh = new THREE.Mesh(geo, material()); T.mesh.renderOrder = 1; T.mesh.matrixAutoUpdate = false; T.mesh.visible = false;
    g3.add(T.mesh);
  }
  return {
    group: g3, tiles: tiles.size,
    // night: 0 to 1. snow, wet: 0 to 1, how much lies where you are. eye: the camera's place.
    frame(night, snow, wet, eye) {
      const k = THREE.MathUtils.smoothstep(night, 0.12, 0.5);
      g3.visible = k > 0 && lists.length > 0;
      if (!g3.visible) return;
      uniforms.spillK.value = k * (0.62 + 0.38 * Math.min(1, snow) + 0.22 * Math.min(1, wet));      // snow gives most of it back, wet ground some
      for (const L of lists) {
        if (L.stamp === L.list.stamp) continue;
        L.stamp = L.list.stamp;
        L.list.forEach((s, n) => { const { color = 0xffb45e } = s; (Array.isArray(color) ? c.setRGB(...color) : c.setHex(color ?? 0)).multiplyScalar((s.on ?? 0) * (s.gain ?? 1)); const [a, b] = L.from[n]; for (let i = a; i < b; i++) c.toArray(L.T.tone.array, i * 3); });
        L.T.tone.needsUpdate = true; L.T.dirty = true;
      }
      for (const T of tiles.values()) {
        if (T.dirty) { T.dirty = false; T.any = T.tone.array.some(n => n > 0); }
        T.mesh.visible = !!T.any && T.mesh.geometry.boundingSphere.distanceToPoint(eye) < FAR;
      }
    },
  };
}
