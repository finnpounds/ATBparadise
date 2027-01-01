// Good Catch's park (Finn, 2026-12-31: "pull up to your friend's little sesh in a beautiful park"; "make the world like much more beautifully rendered"): a lawn down to
// a lake, a path, trees with real leaves, flowers, hills and the sky, drawn far richer than the islands because it is one small place. Nothing here is shared with them.
//
//   const P = createPark(scene)          P.y(x, z) the ground; P.free(x, z) may you stand there
//   P.frame(dt, camera, day)             wind, water, petals, which grass is drawn; day: 0 mid afternoon to 1 the sun going down
//
// What it costs: grass is drawn by the cell, fewer blades further off (NEAR); leaves cast their shadow by a third as many, bigger ones.
import * as THREE from 'three';
import { createTreehouse, TRUNK } from './treehouse.js';
import { createDock } from './dock.js';
import { createJam } from './jam.js';
import { createBox } from './box.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h);
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const LAKE = -3.1, CELL = 6, DENSE = 52;           // DENSE: clumps of grass a square metre, close by
const NEAR = [[9, 1], [16, 0.42], [26, 0.2], [40, 0.09]];
export const pathX = z => 2.6 + 3.2 * Math.sin(z * 0.075 - 0.3) - 0.02 * z;
const land = (x, z) => 0.22 * Math.sin(x * 0.17 + 1) * Math.sin(z * 0.13) + 0.10 * Math.sin(x * 0.5 + z * 0.3) * sm(3, 9, Math.hypot(x, z)) - 4.2 * sm(12, 46 + 5 * Math.sin(x * 0.07), z) + 1.6 * sm(14, 45, Math.abs(x + 2)) * (1 - sm(20, 45, z));
const G0 = land(0, 0), y = (x, z) => land(x, z) - G0;
// [x, z, height, color, how leafy, lean]
const GREEN = 0x7f9a35, LIME = 0x98a83c, GOLD = 0xc79a35, DEEP = 0x5f8238, PINK = 0xe7a3b2;
const TREES = [[-6.2, 11, 11, GREEN, 1.3, 0.12], [12.5, 15, 10, PINK, 1.2, -0.1], [-15, 21, 13, LIME], [-12, 6, 10, DEEP], [19, 24, 12, GREEN], [15, 6.5, 9, LIME], [-22, 32, 13, GOLD], [27, 33, 13, DEEP], [-9.5, 31, 9, LIME, 0.8],
  [-30, 22, 14, GREEN, 0.8], [33, 20, 14, LIME, 0.8], [-6, -9, 12, GREEN], [9, -10, 12, LIME], [-14, -20, 13, DEEP, 0.8], [13, -26, 13, GOLD, 0.8]];

// The stall lord's, last and with dice of its own (the tenth number), so that nothing else in the park moves: finer leaves, and more of them, since you stand among them.
const HOME = [TRUNK[0], TRUNK[1], TRUNK[2], GREEN, 1.2, 0.06, 4711];

const SKY = `
uniform vec3 uS, uLow, uMid, uHigh, uTop, uGlow, uCloud, uShade; uniform float uT;
vec3 skyAt(vec3 d){ float h=max(d.y,0.), s=max(dot(d,uS),0.); vec3 c=mix(uLow,uMid,smoothstep(0.,.14,h)); c=mix(c,uHigh,smoothstep(.07,.34,h)); c=mix(c,uTop,smoothstep(.35,1.,h)); return c+uGlow*(.30*pow(s,9.)+.55*pow(s,70.)); }
float hsh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<OCT;i++){ s+=a*ns(p); p=p*2.03+7.1; a*=.5; } return s; }`;

export function createPark(scene) {
  let seed = 7;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, R = (a, b) => a + (b - a) * rnd();
  const U = { uS: { value: V(0, 1, 0) }, uT: { value: 0 }, uLow: { value: C(0) }, uMid: { value: C(0) }, uHigh: { value: C(0) }, uTop: { value: C(0) }, uGlow: { value: C(0) }, uCloud: { value: C(0) }, uShade: { value: C(0) }, uHaze: { value: C(0) }, uLit: { value: 1 } };
  scene.fog = new THREE.FogExp2(0xffffff, 0.0018);
  const sky2 = new THREE.HemisphereLight(0xffffff, 0xa8935c, 2.3), sun = new THREE.DirectionalLight(0xffffff, 5);
  scene.add(sky2, sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.target.position.set(0, 0, 13);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 26, bottom: -26, near: 1, far: 170 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;

  // Lit through as well as on top: the way it faces is told (toward the sun by `to`), never turned by which side you see. sway: how it moves in the wind.
  const through = (o, to, flat, sway) => {
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true, ...o });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uS: U.uS, uT: U.uT });
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
      s.vertexShader = 'uniform vec3 uS; uniform float uT;\n' + s.vertexShader.replace('#include <defaultnormal_vertex>', `vec3 transformedNormal = mat3(viewMatrix) * normalize(mix(${flat ? 'vec3(0.,1.,0.)' : 'objectNormal'}, uS, ${to.toFixed(2)}));`);
      if (sway === 'grass') s.vertexShader = s.vertexShader.replace('#include <project_vertex>', THREE.ShaderChunk.project_vertex.replace('mvPosition = instanceMatrix * mvPosition;',
        `mvPosition = instanceMatrix * mvPosition; { vec2 g = instanceMatrix[3].xz; float up = position.y * position.y, a = uT * 1.5 + g.x * .45 + g.y * .3; mvPosition.xz += up * (vec2(.045, .02) * (sin(a) + .5 * sin(a * 2.3 + g.x)) + vec2(.012) * sin(uT * 5. + g.x * 9. + g.y * 7.)); }`));
      if (sway === 'leaf') s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; { float a = uT * 1.1 + position.x * .5 + position.z * .4; transformed += vec3(.05, .025, .04) * (sin(a) + .6 * sin(uT * 3.1 + position.y * 3. + position.x * 5.)); }`);
    };
    m.customProgramCacheKey = () => `gc ${to} ${flat} ${sway}`;
    return m;
  };
  const geo = (p, n, c, i, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (n) g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); if (c) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(i); return g; };

  // ---- The ground ----
  { const g = new THREE.PlaneGeometry(240, 150, 300, 220).rotateX(-Math.PI / 2); g.translate(0, 0, 10);
    const p = g.attributes.position, c = new Float32Array(p.count * 3), a = C(0x47602a), b = C(0x5d6f33), d = C(0xc9a877), k = C();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, y(x, z)); k.copy(a).lerp(b, 0.5 + 0.5 * Math.sin(x * 0.3) * Math.cos(z * 0.23)); k.lerp(d, 1 - sm(0.75, 1.15, Math.abs(x - pathX(z)))); k.lerp(d, sm(LAKE + 0.35, LAKE + 0.1, p.getY(i))); k.toArray(c, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; scene.add(m); }

  // ---- Grass and flowers ----
  const cells = [];
  { const pos = [], col = [], idx = [];
    for (let b = 0; b < 5; b++) { const a = b * 2.4, w = 0.007, h = 0.75 + 0.25 * ((b * 7) % 5) / 4, ox = Math.cos(a * 3) * 0.045, oz = Math.sin(a * 5) * 0.045, dx = Math.cos(a), dz = Math.sin(a), n = pos.length / 3;
      for (let j = 0; j < 2; j++) { const t = j / 2, l = 0.35 * t * t; for (const s of [-1, 1]) { pos.push(ox + dx * w * s * (1 - t * 0.4) - dz * l * 0.3, h * t, oz + dz * w * s * (1 - t * 0.4) + dx * l * 0.3); const k = 0.38 + 0.62 * t; col.push(k, k, k); } }
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); pos.push(ox - dz * 0.11, h * 0.97, oz + dx * 0.11); col.push(1.15, 1.12, 1); idx.push(n + 2, n + 3, n + 4); }
    const blade = geo(pos, pos.map(() => 0), col, idx), mat = through({}, 0.55, true, 'grass'), m = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V(0, 1, 0), k = C(), a = C(0x66853a), b = C(0xa9a95a), d = C(0x3f6a3c);
    const pet = new THREE.CircleGeometry(0.02, 6).rotateX(-1.1), petal = through({ vertexColors: false }, 0.6, true, null), hues = [0xfff4dc, 0xffffff, 0xf6c945, 0xe98bb0, 0xb79be8];
    const drifts = Array.from({ length: 34 }, (_, i) => [-22 + 44 * rnd(), -14 + 34 * rnd(), i % 5]);
    for (let cx = -24; cx < 24; cx += CELL) for (let cz = -18; cz < 36; cz += CELL) {
      const at = [], fl = [];
      for (let i = 0, n = DENSE * CELL * CELL; i < n; i++) { const x = cx + rnd() * CELL, z = cz + rnd() * CELL, off = Math.abs(x - pathX(z)); if (y(x, z) < LAKE + 0.3 || off < 0.95 + R(-0.15, 0.15)) continue; at.push([x, z, off]); }
      if (!at.length) continue;
      const g = new THREE.InstancedMesh(blade, mat, at.length), mid = V(cx + CELL / 2, y(cx + CELL / 2, cz + CELL / 2), cz + CELL / 2);
      at.forEach(([x, z, off], i) => { const patch = 0.5 + 0.5 * Math.sin(x * 0.7 + 2) * Math.sin(z * 0.6);
        m.compose(V(x, y(x, z) - 0.01, z), Q.setFromAxisAngle(UP, R(0, 6.28)), V(1, R(0.075, 0.15) * (off < 1.6 ? 0.8 : 1) * (1 + 0.5 * patch), 1)); g.setMatrixAt(i, m);
        g.setColorAt(i, k.copy(a).lerp(b, patch * 0.55 + R(0, 0.25)).lerp(d, R(0.05, 0.5)).multiplyScalar(0.62)); });
      g.receiveShadow = true; g.boundingSphere = new THREE.Sphere(mid, CELL * 0.85); scene.add(g);
      for (const [dx, dz, hue] of drifts) for (let i = 0; i < 260; i++) { const x = dx + (rnd() + rnd() - 1) * 3, z = dz + (rnd() + rnd() - 1) * 3; if (x < cx || x >= cx + CELL || z < cz || z >= cz + CELL || y(x, z) < LAKE + 0.3 || Math.abs(x - pathX(z)) < 1.2 || Math.hypot(x, z) < 1.3) continue; fl.push([x, z, hue]); }
      let f = null;
      if (fl.length) { f = new THREE.InstancedMesh(pet, petal, fl.length); fl.forEach(([x, z, hue], i) => { m.compose(V(x, y(x, z) + R(0.1, 0.2), z), Q.setFromAxisAngle(UP, R(0, 6.28)), V(1, 1, 1).multiplyScalar(R(0.7, 1.3))); f.setMatrixAt(i, m); f.setColorAt(i, k.set(hues[hue])); }); f.boundingSphere = g.boundingSphere; scene.add(f); }
      cells.push({ g, n: at.length, mid });
    } }

  // ---- Trees: limbs that fork, and leaves on cards ----
  { const c = document.createElement('canvas'); c.width = c.height = 256; const x2 = c.getContext('2d');
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, r = 104 * Math.sqrt(rnd()), l = R(20, 32), s = 200 + Math.floor(R(-30, 55)); x2.save(); x2.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x2.rotate(rnd() * 6.28); x2.fillStyle = `rgb(${s},${s},${s})`; x2.beginPath(); x2.moveTo(-l / 2, 0); x2.quadraticCurveTo(0, -l * 0.42, l / 2, 0); x2.quadraticCurveTo(0, l * 0.42, -l / 2, 0); x2.fill(); x2.restore(); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const bark = new THREE.MeshLambertMaterial({ vertexColors: true }), leaf = through({ map: tex, alphaTest: 0.42 }, 0.42, false, 'leaf'), ghost = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, colorWrite: false, depthWrite: false });
    const DAY = V(0.42, 0.4, 0.82).normalize();
    for (const [x, z, size, hue, dense = 1, lean = 0, own] of [...TREES, HOME]) {
      const dice = seed; if (own) seed = own;
      const bp = [], bn = [], bc = [], bi = [], lp = [], ln = [], luv = [], lc = [], li = [], sp = [], suv = [], si = [], ends = [], base = V(x, y(x, z) - 0.15, z), b0 = C(0x6a5240), b1 = C(0x8d745a);
      const limb = (a, b, r0, r1) => { const d = b.clone().sub(a).normalize(), u = V(0.31, 0.2, 0.93).cross(d).normalize(), v = d.clone().cross(u), n = bp.length / 3, S = 9;
        for (const [p, r] of [[a, r0], [b, r1]]) for (let i = 0; i <= S; i++) { const t = i / S * 6.283, o = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t)), at = p.clone().addScaledVector(o, r); bp.push(at.x, at.y, at.z); bn.push(o.x, o.y, o.z); const k = b0.clone().lerp(b1, 0.5 + 0.5 * Math.sin(i * 7.3 + p.y)); bc.push(k.r, k.g, k.b); }
        for (let i = 0; i < S; i++) bi.push(n + i, n + i + 1, n + S + 1 + i, n + i + 1, n + S + 2 + i, n + S + 1 + i); };
      const grow = (p, d, len, r, lvl) => { let a = p; for (let s = 0; s < 3; s++) { d = d.clone().add(V(R(-1, 1), R(-0.4, 0.8), R(-1, 1)).multiplyScalar(0.16)).normalize(); const b = a.clone().addScaledVector(d, len / 3); limb(a.clone().addScaledVector(d, -r * 0.7), b, r * (1 - s * 0.1), r * (1 - (s + 1) * 0.1)); if (lvl <= 1) ends.push(b); a = b; }
        if (!lvl) return; const n = lvl > 2 ? 4 : 3, t0 = R(0, 6.28); for (let i = 0; i < n; i++) { const t = t0 + i / n * 6.283 + R(-0.4, 0.4); grow(a, d.clone().multiplyScalar(lvl > 2 ? 0.75 : 0.7).add(V(Math.cos(t), 0, Math.sin(t)).multiplyScalar(R(0.6, 0.95))).normalize(), len * R(0.62, 0.8), r * 0.62, lvl - 1); } };
      limb(base, base.clone().add(V(0, 0.5, 0)), size * 0.062, size * 0.042); grow(base.clone().add(V(0, 0.4, 0)), V(lean, 1, 0).normalize(), size * 0.3, size * 0.04, 3);
      const mid = V(); ends.forEach(e => mid.add(e)); mid.divideScalar(ends.length); mid.y -= size * 0.12;
      const c0 = C(hue), k = C(), far = !own && Math.hypot(x, z) > 24; let nth = 0;
      for (const e of ends) for (let i = 0, m = Math.round((far ? 7 : own ? 34 : 13) * dense); i < m; i++) {
        const p = e.clone().add(V(R(-1, 1), R(-0.8, 0.8), R(-1, 1)).multiplyScalar(size * 0.085)), s = size * R(0.040, 0.062) * (far ? 1.35 : own ? 0.5 : 1), N = p.clone().sub(mid).normalize(), u = V(R(-1, 1), R(-1, 1), R(-1, 1)).normalize(), v = V(R(-1, 1), R(-1, 1), R(-1, 1)).cross(u).normalize(), n = lp.length / 3;
        k.copy(c0).offsetHSL(R(-0.018, 0.018), R(-0.05, 0.05), R(-0.03, 0.04)).multiplyScalar(0.5 + 0.6 * Math.min(1, p.distanceTo(mid) / (size * 0.38)));
        const casts = nth++ % 3 === 0, sn = sp.length / 3;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          lp.push(p.x + u.x * a * s + v.x * b * s, p.y + u.y * a * s + v.y * b * s, p.z + u.z * a * s + v.z * b * s); ln.push(N.x, N.y, N.z); luv.push((a + 1) / 2, (b + 1) / 2); lc.push(k.r, k.g, k.b);
          if (casts) { const q = s * 1.65; sp.push(p.x + u.x * a * q + v.x * b * q, p.y + u.y * a * q + v.y * b * q, p.z + u.z * a * q + v.z * b * q); suv.push((a + 1) / 2, (b + 1) / 2); }
        }
        li.push(n, n + 1, n + 2, n, n + 2, n + 3); if (casts) si.push(sn, sn + 1, sn + 2, sn, sn + 2, sn + 3);
      }
      const t = new THREE.Mesh(geo(bp, bn, bc, bi), bark), l = new THREE.Mesh(geo(lp, ln, lc, li, luv), leaf), s = new THREE.Mesh(geo(sp, null, null, si, suv), ghost);
      t.castShadow = t.receiveShadow = l.receiveShadow = s.castShadow = true; scene.add(t, l, s); if (own) seed = dice;
    } }

  // ---- The sky, the hills over the water, the lake ----
  const shared = u => ({ ...U, ...u }), out3 = 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }';
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3000, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, defines: { OCT: 5 }, uniforms: shared(), vertexShader: out3, fragmentShader: `varying vec3 w; ${SKY}
    void main(){ vec3 d=normalize(w-cameraPosition), c=skyAt(d); if(d.y>.01){ vec2 p=d.xz/(d.y+.14)*1.1+vec2(3.1,1.7)+uT*vec2(.0016,.0006); float n=fb(p), m=smoothstep(.40,.62,n), e=fb(p+uS.xz*.16), lit=clamp(.55+(n-e)*3.2,0.,1.), s=pow(max(dot(d,uS),0.),4.); c=mix(c,mix(uShade,uCloud+s*uGlow*.7,lit),m*.9*smoothstep(.01,.12,d.y)); } c+=vec3(9.,6.2,3.4)*smoothstep(.99965,.9999,dot(d,uS)); gl_FragColor=vec4(c,1.); }` }));
  dome.renderOrder = -1; dome.frustumCulled = false; scene.add(dome);
  for (const [far, high, col, s] of [[1500, 210, 0x9c8fa6, 1], [980, 130, 0x76708a, 2], [560, 62, 0x565a5c, 3], [300, 24, 0x3d4a32, 4]]) { const n = 300, p = [], ix = [];
    for (let i = 0; i <= n; i++) { const a = -1.7 + 3.4 * i / n, e = 0.5 + 0.28 * Math.sin(a * 3.1 * s ** 0.5 + s * 2.1) + 0.16 * Math.sin(a * 7.7 + s) + 0.05 * Math.sin(a * 23 + s * 3) + (s > 2 ? 0.05 * Math.abs(Math.sin(a * 150)) + 0.05 * rnd() : 0.012 * rnd()); p.push(Math.sin(a) * far, LAKE - 1, Math.cos(a) * far, Math.sin(a) * far, LAKE + high * e, Math.cos(a) * far); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    scene.add(new THREE.Mesh(geo(p, null, null, ix), new THREE.ShaderMaterial({ side: THREE.DoubleSide, defines: { OCT: 2 }, uniforms: shared({ c: { value: C(col) }, top: { value: LAKE + high } }), vertexShader: out3, fragmentShader: `varying vec3 w; uniform vec3 c,uHaze; uniform float top; ${SKY}
      void main(){ vec3 d=normalize(w-cameraPosition); float s=pow(max(dot(d,uS),0.),6.), mist=1.-smoothstep(${LAKE.toFixed(1)},top*.75,w.y); gl_FragColor=vec4(mix(c,uHaze,.38*mist+.30*s),1.); }` }))); }
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(3400, 1700).rotateX(-Math.PI / 2).translate(0, LAKE, 868), new THREE.ShaderMaterial({ defines: { OCT: 3 }, uniforms: shared(), vertexShader: out3, fragmentShader: `varying vec3 w; uniform vec3 uHaze; ${SKY}
    void main(){ vec3 v=w-cameraPosition; float D=length(v); v/=D; vec2 a=w.xz*vec2(.5,1.4)+uT*vec2(.10,.32), b=w.xz*vec2(.4,1.7)+9.-uT*vec2(.14,.22); float k=1./(1.+D*.012); vec2 g=vec2(fb(a)-fb(a+.35),fb(b)-fb(b+.35))*(.25*k+.07);
      vec3 n=normalize(vec3(g.x,1.,g.y)), r=reflect(v,n); r.y=abs(r.y); vec3 c=skyAt(normalize(vec3(r.x,r.y+.16,r.z)))*vec3(.62,.74,.86); float hill=smoothstep(.10,.03,r.y+.03*sin(atan(r.x,r.z)*9.)); c=mix(c,vec3(.62,.50,.38),hill*.5);
      float F=.10+.80*pow(1.-max(dot(-v,n),0.),3.); c=mix(vec3(.10,.22,.24),c,F); c+=vec3(5.,3.,1.4)*pow(max(dot(normalize(r),uS),0.),220.); c=mix(c,uHaze,1.-exp(-D*.0003)); gl_FragColor=vec4(c,1.); }` })));

  // ---- A bench under the big tree, and petals coming down ----
  { const g = new THREE.Group(), box = (w, h, d, c, X, Y, Z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c })); m.position.set(X, Y, Z); m.castShadow = m.receiveShadow = true; g.add(m); };
    for (let i = 0; i < 4; i++) box(1.9, 0.035, 0.095, 0xa8743f, 0, 0.45, i * 0.105); for (let i = 0; i < 3; i++) box(1.9, 0.1, 0.03, 0xa8743f, 0, 0.6 + i * 0.13, 0.46);
    for (const s of [-0.75, 0.75]) { box(0.05, 0.45, 0.05, 0x4c3d30, s, 0.22, 0.02); box(0.05, 0.92, 0.05, 0x4c3d30, s, 0.46, 0.44); box(0.05, 0.05, 0.44, 0x4c3d30, s, 0.42, 0.22); }
    g.position.set(-4.1, y(-4.1, 7.4), 7.4); g.rotation.y = 0.55; scene.add(g); }
  const petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.035, 0.05), new THREE.MeshLambertMaterial({ color: 0xf2b6c4, side: THREE.DoubleSide, emissive: 0x4a2028 }), 70), falling = Array.from({ length: 70 }, () => ({ x: R(5, 17), z: R(7, 21), h: R(0, 7), s: R(0.35, 0.7), a: R(0, 6) }));
  petals.frustumCulled = false; scene.add(petals);

  const house = createTreehouse(scene, y), dock = createDock(scene, LAKE), jam = createJam(scene, y, LAKE), box = createBox(scene, y);

  // ---- The hours ----
  // Each a color at mid afternoon, late afternoon, and as the sun goes down.
  const HOURS = { uLow: [0xcfe0ea, 0xf0dcc0, 0xfccb9c], uMid: [0xb4d2ea, 0xe0d2c6, 0xefcfbf], uHigh: [0x7fb2e0, 0x88b0d8, 0xa2bfdf], uTop: [0x3f7fc8, 0x4378b8, 0x6d99ce], uGlow: [0x5a5040, 0xa8764a, 0xffcf90], uCloud: [0xffffff, 0xfff0dc, 0xffdcc2], uShade: [0xb4c0d0, 0xb8b0bc, 0xbcb3c8], uHaze: [0xc4d6e2, 0xecd2b0, 0xffd3a8] };
  const LIGHT = [0xfff4e2, 0xffdcae, 0xffcf9a].map(C), AIR = [0xd8e6f4, 0xd0dcec, 0xc9d8ee].map(C), hours = Object.entries(HOURS).map(([id, list]) => [id, list.map(C)]);
  const at = (list, d, to) => d < 0.5 ? to.copy(list[0]).lerp(list[1], d * 2) : to.copy(list[1]).lerp(list[2], d * 2 - 1);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  let T = 0;
  function frame(dt, camera, day) {
    T += dt; U.uT.value = T; dock.frame(T); jam.frame(T); house.frame(T, frame.on ?? 0);
    const up = (38 - 24.5 * day) * Math.PI / 180, round = 0.95 - 0.505 * day;                     // it comes down over the water, a little to the left of your friends
    U.uS.value.set(Math.sin(round) * Math.cos(up), Math.sin(up), Math.cos(round) * Math.cos(up));
    for (const [id, list] of hours) at(list, day, U[id].value);
    scene.fog.color.copy(U.uHaze.value); at(LIGHT, day, sun.color); at(AIR, day, sky2.color); sun.intensity = 4.2 + day;
    sun.position.copy(U.uS.value).multiplyScalar(75).add(sun.target.position); dome.position.copy(camera.position);
    for (const c of cells) { const d = Math.max(0, camera.position.distanceTo(c.mid) - CELL * 0.6), i = NEAR.findIndex(n => d < n[0]); let k = 0; if (i >= 0) { const a = i ? NEAR[i - 1] : [0, 1]; k = a[1] + (NEAR[i][1] - a[1]) * (d - a[0]) / (NEAR[i][0] - a[0]); } c.g.count = Math.ceil(c.n * k); c.g.visible = k > 0; }
    falling.forEach((p, i) => { p.h -= p.s * dt; if (p.h < 0) p.h = 7; const x = p.x - (7 - p.h) * 0.9 + 0.3 * Math.sin(T + p.a), z = p.z - (7 - p.h) * 0.5 + 0.3 * Math.cos(T * 0.8 + p.a); M.compose(V(x, y(x, z) + 0.02 + p.h, z), Q.setFromEuler(E.set(T * 1.7 + p.a, p.a, T + p.a)), V(1, 1, 1)); petals.setMatrixAt(i, M); }); petals.instanceMatrix.needsUpdate = true;
  }
  // Shadows are only drawn round one place at a time: the lawn, or the treehouse.
  const lit = p => { sun.target.position.set(...(p ?? [0, 0, 13])); };
  const free = (x, z) => Math.abs(x) < 21 && z > -15 && y(x, z) > LAKE + 0.35 && ![...TREES, HOME].some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] * 0.06 + 0.4) && Math.hypot(x + 4.3, z - 7.7) > 1.2;
  return { y, free: (x, z) => free(x, z) && box.free(x, z), frame, sun, house, dock, jam, box, lit, stand: on => { frame.on = on; } };
}
