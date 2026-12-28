// One of Wren's drawings (sides.js): the place you are standing, looked at from there and put on paper in pencil. Nothing is stored: it is the world itself, drawn once, its edges found and its darks hatched.
import * as THREE from 'three';
import { HAND } from './kit.js';

const W = 480, H = 300;
export function sketch({ renderer, scene, height }, [x, z, face], [head, words]) {
  const cam = new THREE.PerspectiveCamera(52, W / H, 0.3, 3000), rt = new THREE.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), was = renderer.getRenderTarget(), up = height(x, z) + 1.7;
  const s = Math.sin(face), c = Math.cos(face); cam.position.set(x + s * 1.2, up, z + c * 1.2); cam.lookAt(x + s * 40, up - 2.5, z + c * 40); cam.updateMatrixWorld(true);
  try { renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); } finally { renderer.setRenderTarget(was); rt.dispose(); }
  const L = new Float32Array(W * H); for (let i = 0; i < L.length; i++) L[i] = Math.pow((px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255, 0.45);
  const by = [...L].filter((v, i) => i % 7 === 0).sort((p, q) => p - q), dark = by[Math.floor(by.length * 0.3)], black = by[Math.floor(by.length * 0.1)];      // shaded by what is dark here, at any hour
  const el = document.createElement('canvas'), k = el.getContext('2d'); el.width = W + 60; el.height = H + 150; k.fillStyle = '#f3ecd8'; k.fillRect(0, 0, el.width, el.height);
  const img = k.getImageData(30, 30, W, H), at = (i, j) => L[(H - 1 - Math.max(0, Math.min(H - 1, j))) * W + Math.max(0, Math.min(W - 1, i))];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const gx = at(i + 1, j) - at(i - 1, j), gy = at(i, j + 1) - at(i, j - 1), edge = Math.min(1, Math.max(0, Math.hypot(gx, gy) * 6 - 0.16)), v = at(i, j), grain = 0.75 + 0.25 * Math.sin(i * 12.9898 + j * 78.233);
    const hatch = (v < dark && (i + j) % 6 < 2 ? 0.22 : 0) + (v < black && (i - j + 600) % 6 < 2 ? 0.24 : 0), rim = Math.min(1, Math.min(i, j, W - 1 - i, H - 1 - j) / 22), a = Math.min(0.9, (edge * 0.85 + hatch) * grain) * rim, o = (j * W + i) * 4;
    img.data[o] = 243 + (52 - 243) * a; img.data[o + 1] = 236 + (54 - 236) * a; img.data[o + 2] = 216 + (66 - 216) * a; img.data[o + 3] = 255;
  }
  k.putImageData(img, 30, 30); k.fillStyle = '#24355e'; k.font = `700 30px ${HAND}`; k.fillText(head, 34, H + 72); k.font = `28px ${HAND}`; k.fillText(words, 34, H + 112); return el;
}
