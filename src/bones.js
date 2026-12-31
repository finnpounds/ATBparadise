// Handing the graphics card where a figure's bones are, without waiting for it.
// People, bikes and horses are drawn in one piece each and bent by a small picture of numbers, written anew every frame. Written over the picture the last frame was drawn
// with, the browser may first have to wait for the card to be done with it, and WebGL on a Mac does (ANGLE's Metal side, `ensureResourceReadyForCPU`): a stop for each figure in view.
// So each has a few of them and writes the next one. One that hasn't moved since it was last sent (the same frame drawn again, for a mirror or a shadow) isn't sent again.
import * as THREE from '../vendor/three.module.js';

const N = 3;                                       // one being written, one the card may be drawing with, one to spare
const made = (image) => { const t = new THREE.DataTexture(image.data, image.width, image.height, THREE.RGBAFormat, THREE.FloatType); t.onUpdate = () => { t.sent = true; }; return t; };

// Call once skeleton.boneMatrices are what they should be, in place of skeleton.boneTexture.needsUpdate = true.
export function sendBones(s) {
  if (!s.ring) {
    if (!s.boneTexture) s.computeBoneTexture();
    const image = s.boneTexture.image; s.boneTexture.dispose();
    s.ring = [made(image)]; s.at = 0; s.boneTexture = s.ring[0]; s.last = new Float32Array(s.boneMatrices);
    s.dispose = () => { for (const t of s.ring) t?.dispose(); };
    s.boneTexture.needsUpdate = true; return;
  }
  const now = s.boneMatrices, last = s.last; let i = 0;
  while (i < now.length && now[i] === last[i]) i++;
  if (i === now.length) return;
  last.set(now);
  if (s.boneTexture.sent) { s.at = (s.at + 1) % N; s.boneTexture = s.ring[s.at] ??= made(s.ring[0].image); s.boneTexture.sent = false; }
  s.boneTexture.needsUpdate = true;
}

// For a skeleton three works out itself (animals), whose own update writes over the picture: sk.update, as above.
export function easyBones(s) {
  const work = s.update;
  s.update = () => { const t = s.boneTexture; s.boneTexture = null; work.call(s); s.boneTexture = t; sendBones(s); };
  return s;
}
