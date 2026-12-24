// Pressed flowers (Finn, 2026-12-24, yes to "The first of each thing you pick goes flat between the pages of the Book, with where you found it and
// the month"). The page is in the Book (workshop.js), its pictures are drawn with the parts' (thumbs.js). What is on it is the field guide's own
// note of the first time: state.flora[key] = [metres ridden, map, month] (forage.js).
import * as THREE from 'three';
import { EDIBLE, keyOf, plantFor, entry } from './forage.js';
import { bakeNow } from './plants.js';
import { blooms } from './flowers.js';

const paper = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });   // the plants' own material sways in the world's wind (sky.js), and there is none here
const KINDS = Object.keys(EDIBLE).filter(id => !EDIBLE[id].as);
export const PRESSED = KINDS.length;                    // of things to pick; the wildflowers come on top
// What is between the pages, oldest first: { key, name, latin, map, month (from March; undefined if nobody wrote it down) }.
export function pressedOf(state) {
  const book = state.flora ?? {}, out = [];
  for (const id of KINDS) { const k = keyOf({ id }); if (state.foraged?.[id] && book[k]) out.push([k, EDIBLE[id].one, id]); }
  for (const k in book) if (k[0] === 'f' && entry(k)) out.push([k, entry(k).name]);
  return out.map(([key, name, id]) => ({ key, name, id, latin: entry(key)?.latin ?? '', at: book[key][0], map: book[key][1], month: book[key][2] })).sort((a, b) => a.at - b.at);
}
// One, flat: squashed front to back (what grows as a mat, top to bottom), in its fruit or its flower, the colour a little gone out of it.
export function pressing({ key, id }) {
  let mesh;
  if (key[0] === 'f') mesh = blooms([[0, 0, key.slice(2), 0.37, 0]]);
  else { const [a, b] = EDIBLE[id].when, t = (a + b) / 2; mesh = bakeNow([[0, 0, 1, key.slice(2), { kind: plantFor(id), y: 0 }]], { at: () => ({ leaves: 1, turn: 0, fresh: 0, snow: 0, t }) }); }
  if (!mesh) return null;
  mesh.material = paper;
  const c = mesh.geometry.attributes.color, one = new THREE.Color(), age = new THREE.Color(0xb09a70);
  for (let i = 0; i < c.count; i++) { one.fromBufferAttribute(c, i).lerp(age, 0.22); c.setXYZ(i, one.r, one.g, one.b); }
  mesh.geometry.computeBoundingBox();
  const { min, max } = mesh.geometry.boundingBox;
  if (max.x - min.x > 2.6 * (max.y - min.y)) { mesh.scale.y = 0.03; mesh.rotation.x = Math.PI / 2; }   // a mat, from above
  else { mesh.scale.z = 0.03; mesh.rotation.z = 0.16; }
  const g = new THREE.Group(); g.add(mesh);
  return g;
}
