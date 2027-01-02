// Another rider's bike, rider and all, as one mesh. A bike is some 65 pieces after fuse() (bikeMesh.js), because each thing that
// moves by itself (wheels, cranks, a shin, a thumb) has a mesh for each kind of material, and three draws every piece by itself,
// and again into the sun's shadow. Here all of the plain coloured ones go into one skinned mesh: each corner says which moving
// thing it belongs to, and that thing's place this frame is a row in a small picture the shader looks up. The things themselves
// stay where they were with nothing to draw, so poseBike and the rest move, stretch and hide them as they always did.
// Left as they are: cloth with a print, lettering and tyre knobs. With a crowd in view (CROWD, coarse.js) the last two are only
// drawn from near enough to be seen (`fine`). Otherwise a bike looks the same as it did, to the pixel. Looks only.
import * as THREE from 'three';
import { sendBones } from './bones.js';
import { lightenOne } from './coarse.js';
import { wholly } from './bits.js';

const NOTHING = new THREE.BufferGeometry();
const KNOBS = 9;        // m: tyre knobs are drawn from nearer than this
const WORDS = 130;      // lettering from nearer than this many times its own reach: a frame's name about 15 m, a derailleur's 2

// How it shines, by number (skinIndex.y): 0 not at all (Lambert), else a row of [the highlight's colour, how tight].
const SHINE = [[0, 1]], MAX = 8;
const shineOf = m => {
  if (!m.isMeshPhongMaterial) return 0;
  const s = m.specular.r;
  let i = SHINE.findIndex(q => q[0] === s && q[1] === m.shininess);
  if (i < 0) { if (SHINE.length === MAX) return 1; i = SHINE.push([s, m.shininess]) - 1; shine.value[i].set(s, m.shininess); }
  return i;
};
const shine = { value: Array.from({ length: MAX }, () => new THREE.Vector2(0, 1)) };

// Every corner belongs to one thing only (a triangle's three may belong to different ones, as at a hip or an elbow), so one matrix does (three's own way reads four). A limb is a bone stretched along
// itself, and what faces out of it has to be turned the other way about, hence the division.
const skin = shader => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <skinbase_vertex>', 'mat4 one = getBoneMatrix( skinIndex.x );')
    .replace('#include <skinnormal_vertex>', 'objectNormal = mat3( one ) * ( objectNormal / max( vec3( dot( one[ 0 ].xyz, one[ 0 ].xyz ), dot( one[ 1 ].xyz, one[ 1 ].xyz ), dot( one[ 2 ].xyz, one[ 2 ].xyz ) ), vec3( 1e-12 ) ) );')
    .replace('#include <skinning_vertex>', 'transformed = ( one * vec4( transformed, 1.0 ) ).xyz;');
};
const ours = (m, key, more = () => {}) => {
  m.onBeforeCompile = function (shader, renderer) { THREE.Material.prototype.onBeforeCompile.call(this, shader, renderer); skin(shader); more(shader); };   // sky.js gives every material the light there
  m.customProgramCacheKey = () => key;
  m.dispose = () => {};                     // shared by every bike: one going away must not take it from the others
  return m;
};
let paint, depth;
const materials = () => {
  paint ??= ours(new THREE.MeshPhongMaterial({ vertexColors: true }), 'one bike', shader => {
    shader.uniforms.shine = shine;
    shader.vertexShader = shader.vertexShader.replace('void main() {', `uniform vec2 shine[ ${MAX} ];\nflat varying vec2 vShine;\nvoid main() {\n\tvShine = shine[ int( skinIndex.y ) ];`);
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'flat varying vec2 vShine;\nvoid main() {')
      .replace('#include <lights_phong_fragment>', '#include <lights_phong_fragment>\n\tmaterial.specularColor = vec3( vShine.x );\n\tmaterial.specularShininess = vShine.y;\n\tmaterial.specularStrength = step( 0.0001, vShine.x );');
  });
  depth ??= ours(new THREE.MeshDepthMaterial(), 'one bike depth');
};

const plain = o => {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return false;
  const m = o.material, a = o.geometry.attributes;
  return a.position && a.normal && (m.isMeshLambertMaterial || m.isMeshPhongMaterial)
    && !m.map && !m.transparent && m.opacity === 1 && !m.wireframe && !m.flatShading && m.side === THREE.FrontSide && m.emissive.getHex() === 0
    && !Object.hasOwn(m, 'onBeforeCompile') && !m.userData.tailLens;
};

const inv = new THREE.Matrix4(), rel = new THREE.Matrix4(), nm = new THREE.Matrix3();
// bike: baked by fuse(). movers: everything in it that may be moved, stretched or hidden.
export const oneMesh = (bike, movers) => wholly(oneMeshSteps(bike, movers));
export function* oneMeshSteps(bike, movers) {
  materials();
  bike.updateMatrixWorld(true);
  const things = [bike], number = new Map([[bike, 0]]), list = [];
  bike.traverse(o => { if (plain(o)) list.push(o); });
  // Those that throw a shadow first, so the shadow's list is of the front of the mesh.
  list.sort((a, b) => b.castShadow - a.castShadow);
  const whose = list.map(o => {
    let k = o;
    while (k !== bike && !movers.has(k)) k = k.parent;
    const know = q => { if (!number.has(q)) { number.set(q, things.length); things.push(q); } };
    const soft = o.userData.bend ?? o.userData.weld;
    if (soft && movers.has(o)) soft.levels.forEach(know); else know(k);   // shorts, elbows and knees: a corner goes with its own level (riderMesh.js bends, weld)
    return k;
  });
  if (things.length > 256) return null;
  let n = 0;
  const runs = list.map(o => { const G = o.geometry, count = G.index ? G.index.count : G.attributes.position.count, run = { start: n, count, cast: o.castShadow }; n += count; return run; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), of = new Uint8Array(n * 4);
  const box = new THREE.Box3(), at = new THREE.Vector3();
  for (const [j, o] of list.entries()) {
    yield;                                                      // (only here: rel and nm are everybody's)
    const G = o.geometry, bend = movers.has(o) && (o.userData.bend ?? o.userData.weld), P = bend ? bend.rest : G.attributes.position.array, N = bend ? bend.was : G.attributes.normal.array, C = o.material.vertexColors && G.attributes.color?.array, I = G.index?.array, c = o.material.color, s = shineOf(o.material), b = number.get(whose[j]);
    const flip = o.matrixWorld.determinant() < 0 !== bike.matrixWorld.determinant() < 0;
    const e = (bend ? rel.identity() : rel.copy(whose[j].matrixWorld).invert().multiply(o.matrixWorld)).elements, q = nm.getNormalMatrix(rel).elements;
    for (let i = 0, w = runs[j].start; i < runs[j].count; i++, w++) {
      const r = i % 3, v0 = flip && r ? i + (r === 1 ? 1 : -1) : i, v = (I ? I[v0] : v0) * 3, x = P[v], y = P[v + 1], z = P[v + 2], a = N[v], d = N[v + 1], f = N[v + 2];
      pos[w * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[w * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[w * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const nx = q[0] * a + q[3] * d + q[6] * f, ny = q[1] * a + q[4] * d + q[7] * f, nz = q[2] * a + q[5] * d + q[8] * f, l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      nor[w * 3] = nx * l; nor[w * 3 + 1] = ny * l; nor[w * 3 + 2] = nz * l;
      col[w * 3] = c.r * (C ? C[v] : 1); col[w * 3 + 1] = c.g * (C ? C[v + 1] : 1); col[w * 3 + 2] = c.b * (C ? C[v + 2] : 1);
      of[w * 4] = bend ? number.get(bend.levels[bend.level[v / 3]]) : b; of[w * 4 + 1] = s;
    }
    if (!G.boundingBox) G.computeBoundingBox();
    box.union(G.boundingBox.clone().applyMatrix4(rel.copy(bike.matrixWorld).invert().multiply(o.matrixWorld)));
  }
  yield;
  for (const o of list) {
    o.geometry.dispose();
    if (movers.has(o) || o.children.length) { o.geometry = NOTHING; o.layers.mask = 0; o.castShadow = false; }   // still there to be moved, nothing to draw
    else o.removeFromParent();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('skinIndex', new THREE.BufferAttribute(of, 4));
  const me = new THREE.SkinnedMesh(geo, paint), skeleton = new THREE.Skeleton(things.map(() => new THREE.Bone()), things.map(() => new THREE.Matrix4()));
  skeleton.computeBoneTexture();
  // Called by three once a frame, when it is about to be drawn: where each thing is, in the bike's own space; nothing at all where it is hidden.
  skeleton.update = () => {
    const out = skeleton.boneMatrices;
    inv.copy(bike.matrixWorld).invert();
    things.forEach((o, i) => {
      let shown = true;
      for (let k = o; k !== bike; k = k.parent) if (!k || !k.visible) { shown = false; break; }
      if (shown) rel.multiplyMatrices(inv, o.matrixWorld).toArray(out, i * 16); else out.fill(0, i * 16, i * 16 + 16);
    });
    sendBones(skeleton);
  };
  me.bindMode = 'detached';
  me.bind(skeleton, new THREE.Matrix4());
  me.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
  me.boundingSphere.radius += 0.3;                              // an arm out, a foot down, the bike on a shoulder
  me.castShadow = true;
  me.customDepthMaterial = depth;
  geo.addEventListener('dispose', () => skeleton.dispose());
  bike.add(me);
  // Lettering and knobs, in a crowd only from near enough.
  const fine = [];
  bike.traverse(o => {
    if (o.isInstancedMesh) fine.push({ o, count: o.count, reach: KNOBS });
    else if (o.isMesh && o.material.map && o.material.transparent) { o.geometry.computeBoundingSphere(); fine.push({ o, mask: o.layers.mask, reach: o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() * WORDS }); }
  });
  lightenOne(bike, me, runs, d => {
    for (const q of fine) if (q.count !== undefined) q.o.count = d < q.reach ? q.count : 0; else q.o.layers.mask = d < q.reach ? q.mask : 0;
  });
  return bike;
}
