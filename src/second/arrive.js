// He is put into the game at a place, in Second Best Day Ever's chapter 6: the line he typed hangs in the air there, its letters come loose, go round and
// into him, and he is there from the feet up. Finn, 2026-12-24: "you just, like, materialize into the world or something with a cool little animation."
// A held scene of about four seconds, seen from where the game's own view on foot will be, so the game takes over with nothing to find again.
//   yield* arrive(D, { x, z, face, words, y })      y: how high his feet are, where that isn't the ground. It begins in the black and leaves him standing in the light.
import * as THREE from 'three';
import { ease } from './stage.js';

const HANG = 1.15, FLY = 0.75, BUILD = 1.5, COPIES = 5, CELL = 96, ROW = 30, WIDE = 6.4;   // s the line hangs, a letter flies, he takes to build; how often a letter splits; the atlas; letters to a line, m across

// The letters of the line on one picture, one cell each.
function atlas(chars) {
  const c = document.createElement('canvas'), n = Math.ceil(Math.sqrt(chars.length)); c.width = c.height = n * CELL;
  const g = c.getContext('2d'); g.font = `600 ${CELL * 0.7}px ui-monospace, Menlo, Consolas, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  chars.forEach((ch, i) => { const x = (i % n + 0.5) * CELL, y = (Math.floor(i / n) + 0.5) * CELL; g.strokeStyle = 'rgba(40,28,16,.75)'; g.lineWidth = 10; g.strokeText(ch, x, y); g.fillStyle = '#fff4d6'; g.fillText(ch, x, y); });
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return { map, n };
}
// The line broken where a word ends, and each letter's place in it, in letters from its middle.
function lay(words) {
  const rows = ['']; for (const w of words.split(' ')) { const r = rows.at(-1); if (r && r.length + w.length + 1 > ROW) rows.push(w); else rows[rows.length - 1] = r ? `${r} ${w}` : w; }
  const wide = Math.max(...rows.map(r => r.length)); return { wide, list: rows.flatMap((r, j) => [...r].map((ch, i) => ({ ch, x: i - (r.length - 1) / 2, y: (rows.length - 1) / 2 - j, i: i / wide })).filter(q => q.ch !== ' ')) };
}

export function* arrive(D, { x, z, face, words, y = D.height(x, z), who = D.HIS }) {
  const { S, V, lerp, sound } = D, s = Math.sin(face), c = Math.cos(face), ahead = V(s, 0, c), right = V(-c, 0, s), up = V(0, 1, 0), foot = V(x, y, z);
  const at = (r, u, f) => foot.clone().addScaledVector(right, r).addScaledVector(up, u).addScaledVector(ahead, f);
  // Him, and as much of him as there is so far: everything of his is cut off at a height that goes up.
  const F = D.folk(who, x, z, face, { rest: 0 }), tall = (who.look?.height ?? 178) / 100 + 0.16, cut = new THREE.Plane(V(0, -1, 0), y - 0.01), was = S.renderer.localClippingEnabled; F.y = F.want.y = y;
  F.g.traverse(o => { if (!o.material) return; const own = m => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.clippingPlanes = [cut]; S.later(() => q.dispose()); return q; }; o.material = Array.isArray(o.material) ? o.material.map(own) : own(o.material); });
  S.renderer.localClippingEnabled = true; S.later(() => { S.renderer.localClippingEnabled = was; }); F.see(at(0, tall, 9));

  // The letters: five of each, the others hidden behind the first until they come loose.
  const { wide, list } = lay(words), chars = [...new Set(list.map(q => q.ch))], { map, n } = atlas(chars), step = Math.min(0.24, WIDE / wide), N = list.length * COPIES, pos = new Float32Array(N * 12), uv = new Float32Array(N * 8), idx = [];
  const bits = list.flatMap((q, i) => Array.from({ length: COPIES }, (_, k) => {
    const h = (i * COPIES + k * 7.3) % N / N, a = i * 2.4 + k * 1.9, girth = 0.12 + 0.1 * Math.sin(Math.PI * Math.min(1, h * 1.2)), from = at(q.x * step, tall + 1 + q.y * step * 1.9, 2);
    const to = foot.clone().add(V(Math.sin(a) * girth, h * (tall - 0.1), Math.cos(a) * girth)), b = a + 2.2, way = foot.clone().add(V(Math.sin(b) * 1.5, lerp(tall + 0.5, h * tall, 0.55), Math.cos(b) * 1.5));
    return { k, from, way, to, go: HANG + h * BUILD, shown: 0.1 + q.i * 0.45, h, heard: false };
  }));
  bits.forEach((q, i) => { const g = chars.indexOf(list[Math.floor(i / COPIES)].ch), u = g % n / n, v = 1 - (Math.floor(g / n) + 1) / n, d = 1 / n; uv.set([u, v, u + d, v, u + d, v + d, u, v + d], i * 8); const o = i * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }), mesh = S.add(new THREE.Mesh(geo, mat)); mesh.frustumCulled = false; mesh.renderOrder = 9; S.later(() => { geo.dispose(); mat.dispose(); map.dispose(); });
  const p = V(0, 0, 0), r = V(0, 0, 0), u = V(0, 0, 0), all = HANG + BUILD + FLY;
  const draw = t => {
    r.setFromMatrixColumn(D.camera.matrixWorld, 0); u.setFromMatrixColumn(D.camera.matrixWorld, 1);
    bits.forEach((q, i) => {
      const k = Math.max(0, Math.min(1, (t - q.go) / FLY)), e = k * k * (3 - 2 * k), a = (1 - e) ** 2, b = 2 * e * (1 - e), size = step * 0.95 * (k ? lerp(1, 0.3, e) * (k >= 1 ? 0 : 1) : q.k ? 0 : ease((t - q.shown) / 0.12));
      p.set(0, 0, 0).addScaledVector(q.from, a).addScaledVector(q.way, b).addScaledVector(q.to, e * e); if (!k) p.y += 0.012 * Math.sin(t * 2.4 + q.from.x * 3 + q.from.z * 3);
      const turn = k * 5 * (i % 2 ? 1 : -1), cs = Math.cos(turn) * size, sn = Math.sin(turn) * size;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([X, Y], j) => { const rx = X * cs - Y * sn, ry = X * sn + Y * cs, o = i * 12 + j * 3; pos[o] = p.x + r.x * rx + u.x * ry; pos[o + 1] = p.y + r.y * rx + u.y * ry; pos[o + 2] = p.z + r.z * rx + u.z * ry; });
      if (k >= 1 && !q.heard) { q.heard = true; if (i % 5 === 0) sound.tone({ type: 'sine', freq: 420 + 900 * q.h, to: 460 + 980 * q.h, len: 0.07, vol: 0.016 }); }
    });
    geo.attributes.position.needsUpdate = true;
    cut.constant = y + (t >= all ? 9 : Math.max(-0.01, (t - HANG - FLY) / BUILD * tall));
  };
  // Behind him, a little farther than the game's own view on foot, and up to just that. Never under the ground.
  const eye = (r, u, f) => { const q = at(r, u, f); q.y = Math.max(q.y, D.height(q.x, q.z) + 0.6); return q; }, shot = [[eye(0.3, 2.35, -5), at(0, 2.05, 2), 56], [eye(0.42, 2.06, -3.46), at(0.42, 1.1, 2.5), 60]];
  D.show('none'); D.cat.on = 'away'; S.look(...shot[0]); draw(0); S.dark = 1; yield* S.fade(0, 0.5);
  for (let t = 0, m = shot; t < all + 0.35;) {
    t += yield; const k = ease((t - 0.3) / all); S.look(m[0][0].clone().lerp(m[1][0], k), m[0][1].clone().lerp(m[1][1], k), lerp(56, 60, k)); D.camera.updateMatrixWorld(); draw(t);
    if (t > all - 0.5 && !mesh.userData.down) { mesh.userData.down = true; F.see(at(0.1, 0.4, 0.7)); }   // he has a look at himself
  }
  F.see(at(0, 1.6, 9)); yield* S.wait(0.35);
  return F;                                                                    // the caller puts the game's own in his place: F.leave()
}
