// Shapes made into one, their corners' colours with them (all or none of them has each attribute).
import * as THREE from 'three';
export function mergeGeometries(list) {
  list = list.map(g => (g.index ? g.toNonIndexed() : g)); const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) {
    if (!list.every(g => g.attributes[name])) continue; const n = list.reduce((s, g) => s + g.attributes[name].array.length, 0), a = new Float32Array(n); let at = 0;
    for (const g of list) { a.set(g.attributes[name].array, at); at += g.attributes[name].array.length; } out.setAttribute(name, new THREE.BufferAttribute(a, 3));
  }
  return out;
}
